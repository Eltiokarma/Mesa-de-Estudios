/*
 * Pieza «geo-objeto» (17 nov 2026): objetos de la vida real para la teoría de «Segmentos y ángulos» y de «Triángulos»
 * (contenido/teoria/geometria/segmentos-y-angulos.js). Dibujos de prueba (data-prueba): Gerson decide después cuáles
 * reemplaza (docs/plan-calidad.md, M4). Las ideas siguientes de la unidad agregan aquí sus objetos (la soga, la tranquera,
 * los rieles, el pasaje entre avenidas; docs/etapa3/propuesta-geometria.md §2).
 *
 * Afirmación de la figura: un segmento es un tramo de carretera entre dos paraderos, y su medida es lo que recorre la
 * combi. Cada tramo lleva su medida pegada (una cota encima de la pista o el camino mismo, si sale de la pista).
 *
 * Fidelidad: una sola escala para los dos ejes: los tramos, el desvío y la regla del mapa se dibujan a escala con sus
 * medidas (km o m). El ancho de la pista no está a escala: es el símbolo del mapa.
 *
 * Objetos de una recta (ideas 1 y 2, con el formato de abajo):
 *   carretera  una carretera recta vista desde arriba, como en un mapa: la pista con su línea discontinua, los paraderos
 *              al borde de abajo (puntos con su letra debajo) y, si se pide, la combi en el carril de arriba
 *   recta      la misma figura en versión de examen: una recta con sus puntos, sin pista ni combi
 *   soga       el tira y afloja del colegio: el patio, la soga entre sus puntas (soga: ['A', 'C']), el pañuelo atado en un
 *              punto (panuelo: 'M') y la raya pintada en otro (raya: 'B'); lo demás, como la carretera
 *
 * Escenas con ángulos (ideas 3 a 6, 17 nov): los trazos, los arcos y los puntos los dibuja geo-figura a escala (los
 * ángulos con su valor real); esta pieza arma la figura desde unos pocos datos, le pone el objeto debajo (data-prueba)
 * y escribe los rótulos de los ángulos donde no pisan los lados (geo-figura los deja a 58 px como máximo y en ángulos
 * chicos caen sobre un lado). escena(datos) devuelve los datos de geo-figura que se dibujan (las pruebas miden ahí cada
 * ángulo contra su rótulo). Estado: { corte } de geo-figura (se ve lo que tiene desde ≤ corte).
 *   reloj      { relojes: [{ hora: 0..11, tam: 'plaza' | 'pulsera', arco: { texto, color, desde } | null, alarga: corte,
 *              letras: ['A', 'B'] }] }: uno o dos relojes a una hora en punto; el arco va del minutero (en las 12) al horario, en el
 *              sentido del reloj (más de 180°: el ángulo no convexo). alarga: desde qué corte se ven las agujas alargadas
 *   tranquera  { alfa, O: true, pista, poste (poste.lejos: hasta dónde puede alejarse su rótulo antes de salir afuera), otro: { texto, color, desde } | null, bisectrices: corte, mitades: { texto1,
 *              texto2, color1, color2 }, entre: { texto, desde } }: la barra que sube desde el pie O del poste, junto a la
 *              pista; pista = ángulo de la barra con la pista, poste = con el poste, otro = con la pista del otro lado
 *   rieles     { theta, giro, calle: true, angulos: [{ cruce: 'P' | 'Q', cuad: 'ad' | 'ai' | 'bi' | 'bd', texto, color,
 *              desde }], letras: true }: los dos rieles del tren (L₁ arriba, en Q; L₂ abajo, en P) y la calle que los
 *              cruza con inclinación theta; giro: cuánto se abre el riel de arriba (0: paralelos). cuad: arriba o abajo
 *              del riel y a la derecha o izquierda de la calle
 *   pasaje     { a, b, aux: corte, auxHasta, examen, angulos: { a, b, x, a2, b2, afP, afQ: { texto, color, desde } } }: el pasaje
 *              P–V–Q entre dos avenidas paralelas; a y b, los ángulos de cada tramo con su avenida; x, el quiebre en V;
 *              a2 y b2, sus copias en V junto a la paralela auxiliar; afP y afQ, los ángulos del otro lado (180° − a y
 *              180° − b). examen: true lo dibuja como figura de examen (dos rectas y la línea quebrada, sin avenidas)
 *   (reloj: arco.corto pide el ángulo convexo aunque el horario pase de las 6)
 *   angulos    { figura: <datos de geo-figura>, ls: [{ p: [x, y], k: 1 }] }: una figura de examen (ls: rótulos L₁, L₂); los rótulos de sus ángulos los pone esta pieza.
 *              En un ángulo, sector: [desde°, hasta°] (antihorario, en el plano) dice dónde va su rótulo si no es en su
 *              propio arco; mide (opcional) es el valor que el rótulo representa cuando es una expresión (2x + 10°);
 *              centro: true pone el rótulo de un ángulo entero sobre su bisectriz, más afuera que sus partes (y corta el
 *              rayo punteado de su vértice que pase por debajo); arcoRecto: true dibuja un recto con arco y no con el cuadradito.
 *              Dos ángulos consecutivos del mismo color (sin rayitas) nunca quedan con el mismo radio: el segundo va
 *              8 px más afuera. angulosListos(datos) da los ángulos como se dibujan (radios y sectores finales).
 *              Un recto que se pide («?», una letra o una expresión como «9k») va con arco: el cuadradito diría su valor.
 *   En toda escena, manija: id del punto que arrastra el juego; su letra se aleja 8 px (la manija la tapaba).
 *   Triángulos (18 nov, fase 3), dibujos de prueba con el triángulo a escala de geo-figura (formato en cada función):
 *   plaza      la plaza triangular vista desde arriba y el mototaxi que la rodea; exteriores en A, B y C (∠BAE, ∠CBF,
 *              ∠ACD) con las calles prolongadas. examen: true, la misma figura sin calles (la figura de examen de las ideas 2 y 3)
 *   compas     el compás abierto sobre la hoja: patas iguales con su rayita sobre una llave, la raya BC con su medida
 *   tijeral    también el techo a dos aguas armado con sus tres lados (lados, letras, colores, medidas)
 *   lampara    la lámpara de escritorio de costado: brazos CB y BA, el codo, AC punteado y los dos extremos (cerrado y estirado)
 *   caserio    el caserío junto a la carretera con dos paraderos: altura, mediana, bisectriz y mediatriz, con sus marcas
 *   parque     el parque triangular: bisectrices de B y C que se cruzan en la pileta I; la exterior de C y su cruce E
 *   ejercicio: true (cartulina, plaza, compas, lampara, caserio y parque): un arco sin texto ni color va en tinta, no en
 *              carmín ni turquesa (en un ejercicio el carmín dice «dato»; auditoría de Triángulos, 18 nov). Sin la clave,
 *              como antes (Segmentos y ángulos no la usa).
 *   Congruencia (19 nov, etapa 5), dibujo de prueba sobre una figura de geo-figura que arma la teoría:
 *   armazon    un armado de vigas o varillas: el tijeral que se arma en el piso del taller sobre la silueta de tiza del
 *              modelo (tipo: 'taller') y la cometa de varillas y papel (tipo: 'cometa'); formato en su función
 *   Polígonos y cuadriláteros (19 nov, etapa 6; bloque propio), dibujo de prueba sobre una figura de geo-figura:
 *   parcela    el terreno con estacas, la plaza con su mototaxi, el geoplano con clavos y el corte del canal de riego
 *              (tipo: 'terreno' | 'plaza' | 'geoplano' | 'canal'); formato en su función
 *   Circunferencia (19 nov, etapa 7; bloque propio), dibujo de prueba sobre una figura de geo-figura:
 *   redondo    el tanque echado con agua, la bandeja con su plato, dos círculos de luz, la pileta con faroles y fotógrafo,
 *              la plaza redonda con veredas y la figura de examen (tipo: 'tanque' | 'bandeja' | 'luces' | 'pileta' |
 *              'veredas' | 'examen'); el contorno de sus circunferencias y arcos es obstáculo para los rótulos
 *   Proporcionalidad y semejanza (19 nov, etapa 8; bloque propio), dibujo de prueba sobre una figura de geo-figura:
 *   semejante  el plano de un barrio con jirones y avenidas, el poste y la persona al sol, la rampa con su puntal, la foto
 *              y su ampliación, y la figura de examen (tipo: 'calles' | 'sol' | 'rampa' | 'foto' | 'examen'); formato en su función
 *   Comunes a estas y a «angulos»: llaves (marca de igualdad sobre una llave que une las puntas del tramo), ladosRot (la
 *   medida de un lado), libres (un rótulo suelto junto a un punto) y masPuntos, masSegmentos, masAngulos. Lo que escriben
 *   y lo que trazan (llaves, objetos) es obstáculo para los rótulos de los ángulos, y escenaCabe lo revisa; las letras de
 *   los vértices van en el hueco más ancho entre los trazos de su punto (acomodarLetras).
 *
 * datos = {
 *   objeto: 'carretera' | 'recta',
 *   vista: [desde, hasta],          opcional: el tramo de la carretera que se ve, en km (o m); fija la escala (el juego,
 *                                   para que el paradero siga al dedo). Si no va, se ajusta a los puntos
 *   puntos: [{ id: 'A', km: 0 }, { id: 'B', km: 4, alto: 3 }],   alto: a cuánto queda de la carretera (fuera de ella,
 *                                   arriba), en la misma unidad; sin alto, en la carretera
 *   tramos: [{ de: 'A', a: 'B', papel: 'dato' | 'todo' | 'pide' | 'igual' | 'otro', texto, nivel, marcas, paso }],
 *            papel (decide el color; la unidad no lo elige a mano, regla de colores de la unidad):
 *              todo  el segmento de punta a punta, el viaje directo: en tinta
 *              pide  lo que se pide, con «?»: en tinta, para que el color no lo delate
 *              dato  un tramo que se junta con otro: el primero (de izquierda a derecha) naranja, el segundo turquesa
 *              igual una de las mitades iguales (con marcas: 1 o 2 rayitas): en tinta
 *              otro  una medida que se lee y no es dato del problema (la distancia del pañuelo a la raya): en tinta
 *            marcas: rayitas de «miden igual»; con nivel 0 van sin cota, sobre un arco que une las puntas del tramo,
 *            encima de la línea (así otro punto que parta el tramo no cambia qué tramo se lee)
 *            texto: la medida («4 km», «?», «2k») o [{ t, paso }] (se ve el último cuyo paso ya llegó; t: null lo oculta)
 *            nivel: 1, 2 o 3 (cotas encima de la pista, de abajo hacia arriba) o −1, −2 (debajo de las letras); si un
 *            extremo está fuera de la carretera, el tramo es un camino recto y nivel no se usa
 *            paso: desde qué paso de «Mira» se ve el tramo
 *   alturas: [{ punto: 'B', texto: '3 km', paso }],   la distancia de un punto de afuera a la carretera, punteada, con su medida sobre ella, justo encima de la pista
 *   reglas: [{ de: 'A', a: 'B', texto, marca: 4, paso }],   la regla del mapa apoyada en un tramo (sus km contados desde
 *                                   «de»), con su lectura; marca resalta un km de la regla con su número («4 km»)
 *   kmRotulo: [4],                  opcional: kilómetros rotulados debajo de la pista («km 4»), con su marca
 *   combi: 2,                       opcional: la combi en el carril de arriba, con su frente en ese km (solo carretera)
 *   hitos: 1,                       opcional: una marca en el borde de la pista cada tantos km
 *   nota: 'AB + BC > 10 km',        opcional: una línea arriba, al centro (un texto o [{ t, paso }]; sin cotas de nivel 3)
 * }
 * estado = { paso: 0..n, final }. Sin paso, se ve todo. Función pura de (datos, estado): sin ids, sin azar, sin reloj.
 * Lienzo de 320 de ancho. El alto se recorta a lo que la figura declara (cotas de nivel 1 a 3 arriba, −1 y −2 abajo, un
 * punto fuera de la carretera, la nota): sin franjas vacías arriba ni abajo. Como sale de la forma de los datos y no del
 * estado, un juego o un «Mira» no cambian de alto al moverse. Colores: currentColor (tinta) y var(--c-*).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  if (nodo) require('./geo-figura.js');   // las escenas con ángulos dibujan sus trazos con geo-figura
  const api = fabrica(Kit, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, H = 240, M = 4;
  const X0 = 22, X1 = 298;                        // dónde caben los puntos
  const TOP = 104, BOT = 140, CENTRO = 122;       // la pista; los paraderos van en su borde de abajo
  const LETRA = 162;                              // línea base de las letras de los paraderos
  const NIVEL = { 1: 88, 2: 58, 3: 28, '-1': 182, '-2': 212 };
  const CW = 30, CH = 15;                         // la combi
  const OBJETOS = ['carretera', 'recta', 'soga', 'reloj', 'tranquera', 'rieles', 'pasaje', 'cartulina', 'tijeral', 'angulos', 'plaza', 'compas', 'lampara', 'caserio', 'parque', 'armazon', 'parcela', 'redondo', 'semejante'];
  const COLORES_DATO = ['o', 'i', 'd'];
  const n = T.n;
  const f = x => Kit.formatear(x, 2);
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"`;

  // Lo que se ve de un texto con pasos: el último cuyo paso ya llegó (null si ninguno, o si ese dice t: null).
  const textoEn = (t, p) => {
    if (t === undefined || t === null || t === '') return null;
    if (!Array.isArray(t)) return String(t);
    let out = null;
    for (const x of t) if (x && (x.paso || 0) <= p) out = x.t === null || x.t === undefined ? null : String(x.t);
    return out;
  };
  const visible = (x, p) => !x || !(x.paso > p);
  // El color de un arco sin texto ni color: def (carmín o turquesa), o tinta en un ejercicio (datos.ejercicio).
  const colorSinDato = (d, x, def) => (x && (x.color !== undefined || x.texto !== undefined) ? x.color : d && d.ejercicio ? undefined : def);
  const pasoDe = estado => (estado && estado.final ? Infinity : estado && Number.isFinite(estado.paso) ? estado.paso : Infinity);

  // Escala y posiciones: una sola escala (px por km) para lo largo y lo alto.
  function geometria(d = {}) {
    const pts = d.puntos || [];
    const kms = pts.map(p => +p.km).filter(Number.isFinite);
    const lo = kms.length ? Math.min(...kms) : 0, hi = kms.length ? Math.max(...kms) : 10;
    let desde, hasta;
    if (Array.isArray(d.vista) && d.vista.length === 2 && d.vista[1] > d.vista[0]) [desde, hasta] = d.vista;
    else { const pad = Math.max(0.6, (hi - lo || 1) * 0.07); desde = lo - pad; hasta = hi + pad; }
    const altoMax = Math.max(0, ...pts.map(p => +p.alto || 0));
    let s = (X1 - X0) / (hasta - desde);
    if (altoMax > 0) s = Math.min(s, (BOT - 34) / altoMax);
    const cx = (X0 + X1) / 2, medio = (desde + hasta) / 2;
    const X = km => cx + (km - medio) * s;
    const Y = alto => BOT - (alto || 0) * s;
    const P = {};
    for (const p of pts) P[p.id] = [X(+p.km), Y(+p.alto)];
    const km = x => medio + (x - cx) / s;
    return { s, X, Y, km, P, desde, hasta, TOP, BOT, CENTRO };
  }

  const fuera = (d, id) => { const p = (d.puntos || []).find(x => x.id === id); return !!(p && +p.alto > 0); };
  const kmDe = (d, id) => { const p = (d.puntos || []).find(x => x.id === id); return p ? +p.km : NaN; };
  const nombre = t => `${t.de}${t.a}`;
  const clave = s => String(s).split('').sort().join('');

  // El color de cada tramo sale de su papel (regla de colores de la unidad): todo y pide en tinta; los datos, en el
  // orden de la carretera (de izquierda a derecha: primero el que empieza antes; si empiezan juntos, el que acaba antes),
  // naranja el primero y turquesa el segundo. Devuelve { AB: 'o', BC: 'i', AC: null }.
  function colores(d = {}) {
    const out = {}, ts = d.tramos || [];
    const datos = ts.filter(t => (t.papel || 'dato') === 'dato').map(t => {
      const a = kmDe(d, t.de), b = kmDe(d, t.a);
      return { t, lo: Math.min(a, b), hi: Math.max(a, b) };
    }).sort((x, y) => x.lo - y.lo || x.hi - y.hi);
    for (const t of ts) out[nombre(t)] = null;
    datos.forEach((x, k) => { out[nombre(x.t)] = COLORES_DATO[Math.min(k, COLORES_DATO.length - 1)]; });
    return out;
  }
  // Busca el color de un tramo por su nombre en cualquier orden de letras («BA» es «AB»).
  function colorDe(d, nom) {
    const cs = colores(d), k = clave(nom);
    for (const [t, c] of Object.entries(cs)) if (clave(t) === k) return c;
    return undefined;
  }

  // La combi (dibujo de prueba), con su frente en x, en el carril de arriba. Igual en espíritu a la de fis-combi.
  function combi(x) {
    const x0 = x - CW, y = CENTRO - 2;
    let s = `<path d="M${n(x0)} ${n(y - 3)}L${n(x0)} ${n(y - CH + 3)}Q${n(x0)} ${n(y - CH)} ${n(x0 + 3)} ${n(y - CH)}L${n(x - 8)} ${n(y - CH)}L${n(x)} ${n(y - 8)}L${n(x)} ${n(y - 3)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<rect x="${n(x0 + 4)}" y="${n(y - CH + 3)}" width="7" height="5" rx="1.2" fill="currentColor" fill-opacity="0.3"/>`
      + `<rect x="${n(x0 + 13)}" y="${n(y - CH + 3)}" width="7" height="5" rx="1.2" fill="currentColor" fill-opacity="0.3"/>`;
    for (const c of [x0 + 7, x - 7]) s += `<circle cx="${n(c)}" cy="${n(y - 1)}" r="3.2" fill="currentColor"/>`;
    return `<g class="kit-objeto" data-objeto="combi" data-prueba="si">${s}</g>`;
  }

  // Rayitas de «miden igual» (1 o 2), inclinadas, centradas en (x, y), de ±dy de alto.
  const rayitas = (x, y, k, dy, c = 'currentColor') => Array.from({ length: k }, (_, i) => {
    const cx = x + (i - (k - 1) / 2) * 6;
    return `<line x1="${n(cx - 3)}" y1="${n(y + dy)}" x2="${n(cx + 3)}" y2="${n(y - dy)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
  }).join('');
  // Una cota horizontal (tramo en la carretera) con su medida encima (nivel > 0) o debajo (nivel < 0). Con nivel 0, solo
  // las rayitas sobre el borde de la carretera.
  function cota(x1, x2, nivel, texto, color, marcas) {
    const a = Math.min(x1, x2), b = Math.max(x1, x2);
    if (nivel === 0) return marcas ? rayitas((a + b) / 2, BOT, marcas, 7) : '';
    const y = NIVEL[nivel] || NIVEL[1], c = T.color(color), g = color ? 3 : 2;
    let s = `<line x1="${n(a)}" y1="${n(y)}" x2="${n(b)}" y2="${n(y)}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`
      + `<line x1="${n(a)}" y1="${n(y - 4)}" x2="${n(a)}" y2="${n(y + 4)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`
      + `<line x1="${n(b)}" y1="${n(y - 4)}" x2="${n(b)}" y2="${n(y + 4)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
    if (marcas) s += rayitas((a + b) / 2, y, marcas, 4.5, c);
    if (texto) s += T.rotulo((a + b) / 2, nivel < 0 ? y + 19 : y - 10, texto, { ancla: 'middle', peso: 700, color, min: M, max: W - M });
    return s;
  }
  // Las rayitas de «miden igual» de los tramos sobre la carretera, la recta o la soga (nivel 0) van sobre un arco que
  // une las dos puntas de su tramo, por encima de la línea, nunca sobre la línea misma. Ronda 2 del lector en frío (18
  // nov): con la marca sobre la línea, si B partía el tramo MC, la rayita de MC caía entre B y C y se leía «AM = BC».
  // Con el arco se ve de qué punta a qué punta va cada tramo marcado, aunque otro punto lo parta.
  // Alto del arco: ALTO_ARCO px sobre la línea; un tramo que contiene a otro tramo marcado va PASO_ARCO px más arriba (AN sobre AM y
  // MB), y todo un grupo (mismo número de rayitas) va a la altura del más alto de los suyos.
  // Devuelve [{ tramo, x, y, hw, holgura, arco: { a, b, alto } }]: (x, y), centro de las rayitas (la cima del arco); hw,
  // medio ancho de las rayitas; holgura, la menor distancia de las rayitas a un punto, a las rayitas de otro grupo o a
  // otro arco. HOLGURA_MARCA es lo mínimo que se pide.
  const HOLGURA_MARCA = 10, ALTO_ARCO = 22, PASO_ARCO = 20, DY_MARCA = 5, R_PUNTO = 5.5;
  // El arco de un tramo: de (a, b) en x, por encima de BOT, con su lomo plano a «alto» px (una llave de esquinas
  // redondas: así un arco que contiene a otro le pasa por encima a la misma distancia en todo su largo). yEn(x) da la
  // altura del lomo en pantalla (null fuera del arco).
  function arcoMarca(a, b, alto) {
    const m = Math.min(4, (b - a) / 6), x0 = a + m, x1 = b - m, y0 = BOT - 6, cima = BOT - alto, r = Math.min(7, (x1 - x0) / 2, y0 - cima);
    const yEn = x => {
      if (x < x0 || x > x1) return null;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
      return cima + r - Math.sqrt(Math.max(0, r * r - dx * dx));
    };
    const d = `M${n(x0)} ${n(y0)}L${n(x0)} ${n(cima + r)}Q${n(x0)} ${n(cima)} ${n(x0 + r)} ${n(cima)}L${n(x1 - r)} ${n(cima)}Q${n(x1)} ${n(cima)} ${n(x1)} ${n(cima + r)}L${n(x1)} ${n(y0)}`;
    return { a, b, alto, x0, x1, y0, cima, yEn, d };
  }
  function marcas(d = {}, g = geometria(d)) {
    const ts = (d.tramos || []).filter(t => t.nivel === 0 && t.marcas > 0 && g.P[t.de] && g.P[t.a] && !fuera(d, t.de) && !fuera(d, t.a));
    if (!ts.length) return [];
    const xs = (d.puntos || []).filter(q => !(+q.alto > 0)).map(q => g.P[q.id][0]);
    const hwDe = t => (t.marcas - 1) * 3 + 4;
    const ext = t => [Math.min(g.P[t.de][0], g.P[t.a][0]), Math.max(g.P[t.de][0], g.P[t.a][0])];
    const dentro = (u, t) => { const [a, b] = ext(t), [c, e] = ext(u); return u !== t && c >= a - 0.5 && e <= b + 0.5 && e - c < b - a - 0.5; };
    const prof = new Map();
    const profDe = t => { if (!prof.has(t)) { prof.set(t, 0); prof.set(t, Math.max(0, ...ts.filter(u => dentro(u, t)).map(u => profDe(u) + 1))); } return prof.get(t); };
    const altoGrupo = k => ALTO_ARCO + PASO_ARCO * Math.max(...ts.filter(t => t.marcas === k).map(profDe));
    const puestas = ts.map(t => { const [a, b] = ext(t), arco = arcoMarca(a, b, altoGrupo(t.marcas)); return { tramo: t, x: (a + b) / 2, y: arco.cima, hw: hwDe(t), arco }; });
    for (const z of puestas) {
      let h = Infinity;
      // A los puntos (en la línea): lo que separa la caja de las rayitas del círculo del punto, de lado o hacia arriba.
      for (const x of xs) h = Math.min(h, Math.max(Math.abs(z.x - x) - z.hw - R_PUNTO, BOT - z.y - DY_MARCA - R_PUNTO));
      for (const w of puestas) {
        if (w === z) continue;
        if (w.tramo.marcas !== z.tramo.marcas) h = Math.min(h, Math.max(Math.abs(z.x - w.x) - z.hw - w.hw, Math.abs(z.y - w.y) - 2 * DY_MARCA));
        // A otro arco que pase por debajo o por encima de las rayitas.
        for (const x of [z.x - z.hw, z.x, z.x + z.hw]) { const y = w.arco.yEn(x); if (y !== null) h = Math.min(h, Math.abs(y - z.y) - DY_MARCA); }
      }
      z.holgura = h;
    }
    return puestas;
  }
  // ¿Caben las rayitas con su holgura? (la teoría y el generador arman otro caso si no).
  const marcasCaben = (d, min = HOLGURA_MARCA) => marcas(d).every(z => z.holgura >= min);

  // La soga del tira y afloja (dibujo de prueba): el patio, la soga trenzada entre sus puntas, la raya pintada y el
  // pañuelo atado. La soga va sobre el borde de abajo del patio, donde están los puntos.
  function soga(d, g) {
    let s = `<rect x="8" y="${TOP}" width="${W - 16}" height="${BOT - TOP}" fill="currentColor" fill-opacity="0.05"/>`;
    const raya = d.raya && g.P[d.raya];
    if (raya) s += `<line x1="${n(raya[0])}" y1="${TOP + 4}" x2="${n(raya[0])}" y2="${BOT + 6}" stroke="currentColor" stroke-width="4" stroke-opacity="0.45" stroke-dasharray="7 4"/>`;
    const ends = (d.soga || []).map(id => g.P[id]).filter(Boolean);
    if (ends.length === 2) {
      const a = Math.min(ends[0][0], ends[1][0]), b = Math.max(ends[0][0], ends[1][0]);
      s += `<line x1="${n(a)}" y1="${BOT}" x2="${n(b)}" y2="${BOT}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`;
      for (let x = a + 5; x < b - 3; x += 7) s += `<line x1="${n(x - 2)}" y1="${BOT + 2.5}" x2="${n(x + 2)}" y2="${BOT - 2.5}" stroke="var(--card)" stroke-width="1.4"/>`;
    }
    const pz = d.panuelo && g.P[d.panuelo];
    if (pz) s += `<path d="M${n(pz[0])} ${BOT - 4}L${n(pz[0] - 8)} ${BOT - 26}L${n(pz[0] + 8)} ${BOT - 26}Z" fill="currentColor" fill-opacity="0.55" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
    return `<g class="kit-objeto" data-objeto="soga" data-prueba="si">${s}</g>`;
  }
  // La normal de p→q que apunta hacia arriba (afuera de la carretera).
  const normalArriba = (p, q) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return [nx, ny];
  };
  // Un rótulo junto a un punto, del lado de la normal: el ancla sigue a la normal para no pisar la línea.
  function rotuloNormal(P, nv, texto, color, tam = 16) {
    const ancla = Math.abs(nv[0]) < 0.35 ? 'middle' : nv[0] > 0 ? 'start' : 'end';
    return T.rotulo(P[0], P[1] + (nv[1] > 0.35 ? 13 : nv[1] < -0.35 ? -3 : 5), texto, { ancla, peso: 700, tam, color, min: M, max: W - M });
  }

  // La regla del mapa apoyada en un tramo p→q: una tira con una marca por km (contadas desde p) y su lectura. marca: un
  // km de la regla que se resalta con su número (la marca larga), para comparar el camino con un tramo de carretera sin
  // calcular su largo (ronda 2 del lector, 18 nov: «5 km» y «≈ 6,7 km» salían de Pitágoras).
  function reglaEn(p, q, s, texto, marca) {
    const nv = normalArriba(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const off = (pt, k) => [pt[0] + nv[0] * k, pt[1] + nv[1] * k];
    const a = off(p, 9), b = off(q, 9), c = off(q, 19), e = off(p, 19);
    let out = `<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}L${n(c[0])} ${n(c[1])}L${n(e[0])} ${n(e[1])}Z" fill="currentColor" fill-opacity="0.1" ${tinta(1.5)}/>`;
    const km = L / s;
    for (let k = 0; k <= km + 1e-9; k++) {
      const t = [p[0] + u[0] * k * s, p[1] + u[1] * k * s], t1 = off(t, 9), t2 = off(t, 14);
      out += `<line x1="${n(t1[0])}" y1="${n(t1[1])}" x2="${n(t2[0])}" y2="${n(t2[1])}" ${tinta(1.2)}/>`;
    }
    if (Number.isFinite(marca) && marca <= km + 1e-9) {
      const t = [p[0] + u[0] * marca * s, p[1] + u[1] * marca * s], t1 = off(t, 4), t2 = off(t, 22);
      out += `<line x1="${n(t1[0])}" y1="${n(t1[1])}" x2="${n(t2[0])}" y2="${n(t2[1])}" ${tinta(2.5)}/>`;
      out += rotuloNormal(off(t, 25), nv, `${f(marca)} km`, undefined, 14);
    }
    if (texto) out += rotuloNormal(off([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 24), nv, texto);
    return `<g class="kit-objeto" data-objeto="regla" data-prueba="si">${out}</g>`;
  }

  function dibujar(d = {}, estado = {}) {
    if (ESCENAS[d.objeto]) return dibujarEscena(d, estado);
    const g = geometria(d), p = pasoDe(estado), cs = colores(d), carretera = d.objeto !== 'recta' && d.objeto !== 'soga';
    let s = '';
    // La pista (o la recta de examen, o el patio con la soga).
    if (d.objeto === 'soga') s += soga(d, g);
    else if (carretera) {
      let pista = `<rect x="8" y="${TOP}" width="${W - 16}" height="${BOT - TOP}" fill="currentColor" fill-opacity="0.09"/>`
        + `<line x1="8" y1="${TOP}" x2="${W - 8}" y2="${TOP}" ${tinta(2)}/>`
        + `<line x1="8" y1="${BOT}" x2="${W - 8}" y2="${BOT}" ${tinta(2)}/>`
        + `<line x1="12" y1="${CENTRO}" x2="${W - 12}" y2="${CENTRO}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="8 8" stroke-opacity="0.35"/>`;
      if (+d.hitos > 0) for (let k = Math.ceil(g.desde / d.hitos) * d.hitos; k <= g.hasta + 1e-9; k += +d.hitos) {
        const x = g.X(k);
        if (x > 10 && x < W - 10) pista += `<line x1="${n(x)}" y1="${TOP}" x2="${n(x)}" y2="${TOP - 5}" ${tinta(1.2)}/>`;
      }
      s += `<g class="kit-objeto" data-objeto="carretera" data-prueba="si">${pista}</g>`;
    } else s += `<line x1="8" y1="${BOT}" x2="${W - 8}" y2="${BOT}" ${tinta(2)}/>`;
    // Kilómetros rotulados debajo de la pista («km 4»): una marca en el borde de abajo y su número, para que «frente al
    // kilómetro 4» se vea en el dibujo (ronda 2 del lector, 18 nov).
    for (const k of d.kmRotulo || []) {
      const x = g.X(+k);
      s += `<line x1="${n(x)}" y1="${BOT - 6}" x2="${n(x)}" y2="${BOT + 6}" ${tinta(1.5)}/>` + T.rotulo(x, LETRA, `km ${f(+k)}`, { ancla: 'middle', peso: 600, tam: 13, min: M, max: W - M });
    }
    if (carretera && Number.isFinite(+d.combi) && d.combi !== null && d.combi !== '') s += combi(Math.max(8 + CW, Math.min(W - 8, g.X(+d.combi))));

    // Alturas: de un punto de afuera a la carretera, punteada, con su medida al lado.
    for (const al of d.alturas || []) {
      if (!visible(al, p)) continue;
      const q = g.P[al.punto];
      if (!q) continue;
      // La medida va sobre la punteada, justo encima de la pista, y la punteada se corta debajo del rótulo (auditoría, 17
      // nov: al pie, debajo de la pista, se leía como un tramo de la carretera; a media altura no cabe entre los caminos).
      const t = textoEn(al.texto, p), base = TOP - 6, alto = 16 * 0.8;
      const linea = (y1, y2) => (y2 - y1 > 2 ? `<line x1="${n(q[0])}" y1="${n(y1)}" x2="${n(q[0])}" y2="${n(y2)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>` : '');
      // El rótulo se corre a lo ancho (sin dejar la punteada) hasta quedar lo más lejos posible de los caminos.
      const w = T.ancho(t || '', 16, 700), y0 = base - alto, y1 = base + 4;
      const caminos = (d.tramos || []).filter(tt => fuera(d, tt.de) || fuera(d, tt.a)).map(tt => [g.P[tt.de], g.P[tt.a]]).filter(([u, v]) => u && v);
      const xEn = ([u, v], y) => (Math.abs(v[1] - u[1]) < 1e-9 ? null : u[0] + (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]));
      let cx = q[0], mejor = -Infinity;
      for (let dx = -w / 2 + 5; dx <= w / 2 - 5; dx += 1) {
        let h = Infinity;
        for (const c of caminos) for (const y of [y0, y1]) { const x = xEn(c, y); if (x !== null) h = Math.min(h, Math.max(q[0] + dx - w / 2 - x, x - (q[0] + dx + w / 2))); }
        if (h > mejor + 1e-9) { mejor = h; cx = q[0] + dx; }
      }
      if (t) s += linea(q[1] + 6, base - alto - 3) + linea(TOP, BOT) + T.rotulo(cx, base, t, { ancla: 'middle', peso: 700, min: M, max: W - M });
      else s += linea(q[1] + 6, BOT);
    }

    // Tramos: cota en la carretera o camino recto si sale de ella. Las rayitas de «miden igual» van sobre el arco de su
    // tramo (marcas).
    const marcasEn = marcas(d, g).filter(z => visible(z.tramo, p));
    for (const t of d.tramos || []) {
      if (!visible(t, p)) continue;
      const a = g.P[t.de], b = g.P[t.a];
      if (!a || !b) continue;
      const color = cs[nombre(t)] || undefined, texto = textoEn(t.texto, p);
      if (!fuera(d, t.de) && !fuera(d, t.a)) {
        if (t.nivel === 0) { const mk = marcasEn.find(z => z.tramo === t); if (mk) s += `<path d="${mk.arco.d}" fill="none" ${tinta(1.5)}/>` + rayitas(mk.x, mk.y, t.marcas, DY_MARCA); continue; }
        s += cota(a[0], b[0], t.nivel || 1, texto, color, t.marcas); continue;
      }
      s += `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${T.color(color)}" stroke-width="${color ? 3 : 2}" stroke-linecap="round"/>`;
      if (texto) {
        const nv = normalArriba(a, b), mid = [(a[0] + b[0]) / 2 + nv[0] * 10, (a[1] + b[1]) / 2 + nv[1] * 10];
        s += rotuloNormal(mid, nv, texto, color);
      }
    }
    // La regla del mapa.
    for (const r of d.reglas || []) {
      if (!visible(r, p)) continue;
      const a = g.P[r.de], b = g.P[r.a];
      if (a && b) s += reglaEn(a, b, g.s, textoEn(r.texto, p), +r.marca);
    }

    // Paraderos: los de la carretera, en su borde de abajo, con la letra debajo; los de afuera, con la letra encima.
    // Letras de puntos muy juntos (o en el mismo lugar) se reparten para no pisarse.
    const enPista = (d.puntos || []).filter(q => !(+q.alto > 0)).map((q, k) => ({ q, k, x: g.P[q.id][0] })).sort((u, v) => u.x - v.x || u.k - v.k);
    const grupos = [];
    for (const e of enPista) { const ult = grupos[grupos.length - 1]; if (ult && e.x - ult[ult.length - 1].x < 16) ult.push(e); else grupos.push([e]); }
    for (const q of d.puntos || []) {
      const [x, y] = g.P[q.id];
      s += d.objeto !== 'recta' || +q.alto > 0 ? `<circle cx="${n(x)}" cy="${n(y)}" r="5.5" fill="var(--card)" ${tinta(2.5)}/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="currentColor"/>`;
      // Si una regla del mapa llega a este punto, la letra sube para que la regla no la tape.
      const conRegla = (d.reglas || []).some(r => visible(r, p) && (r.de === q.id || r.a === q.id));
      if (+q.alto > 0) s += T.rotulo(x, y - (conRegla ? 30 : 11), q.id, { ancla: 'middle', peso: 700, min: M, max: W - M });
    }
    for (const gr of grupos) {
      const medio = gr.reduce((t, e) => t + e.x, 0) / gr.length, paso = 15;
      gr.forEach((e, k) => { s += T.rotulo(medio + (k - (gr.length - 1) / 2) * paso, LETRA, e.q.id, { ancla: 'middle', peso: 700, min: M, max: W - M }); });
    }
    const nota = textoEn(d.nota, p);
    if (nota) s += T.rotulo(W / 2, 20, nota, { ancla: 'middle', peso: 700, min: M, max: W - M });
    const { top, alto } = marco(d, g);
    return T.svg(W, alto, s, { alt: alt(d) }).replace(`viewBox="0 0 ${W} ${n(alto)}"`, `viewBox="0 ${n(top)} ${W} ${n(alto)}"`);
  }

  // El recorte vertical: desde lo más alto que la figura puede dibujar hasta lo más bajo, con su margen. Depende solo de
  // qué trae la figura (niveles, puntos de afuera, reglas, nota), nunca del paso ni de los valores del juego.
  function marco(d = {}, g = geometria(d)) {
    const carretera = d.objeto !== 'recta';
    let top = carretera ? TOP - 18 : BOT - 24, bot = LETRA + 10;
    const niveles = (d.tramos || []).filter(t => !fuera(d, t.de) && !fuera(d, t.a) && t.nivel !== 0).map(t => t.nivel || 1);
    for (const nv of niveles) {
      if (nv > 0) top = Math.min(top, NIVEL[nv] - 30);
      else bot = Math.max(bot, NIVEL[nv] + 28);
    }
    for (const q of d.puntos || []) if (+q.alto > 0) {
      const conRegla = (d.reglas || []).some(r => r.de === q.id || r.a === q.id);
      top = Math.min(top, g.P[q.id][1] - (conRegla ? 52 : 32));
    }
    for (const z of marcas(d, g)) top = Math.min(top, z.y - DY_MARCA - 6);
    if (d.nota) top = 0;
    top = Math.max(0, Math.min(top, H)); bot = Math.min(H, bot);
    return { top, alto: bot - top };
  }

  // ---------- Escenas con ángulos (ideas 3 a 6) ----------
  const GF = () => Kit.piezas['geo-figura'];
  const RAD = Math.PI / 180;
  const TAM = 16, ALTO_T = TAM * 1.05;
  const pol = (c, r, gr) => [c[0] + r * Math.cos(gr * RAD), c[1] + r * Math.sin(gr * RAD)];
  const mas = (p, w, k = 1) => [p[0] + w[0] * k, p[1] + w[1] * k];
  const dir = gr => [Math.cos(gr * RAD), Math.sin(gr * RAD)];
  const ve = (x, corte) => (x.desde || 0) <= corte && !(x.hasta < corte);
  const pt = (id, p, o) => Object.assign({ id, x: p[0], y: p[1] }, o || { sinPunto: true });
  // Un ángulo con 2 o 3 arcos (marcas, de geo-figura: cada arco 5 px más afuera; Triángulos, 18 nov) ocupa más: su rótulo
  // y los arcos vecinos cuentan desde el arco de afuera.
  const extraArcos = an => 5 * Math.max(0, Math.min(3, an.marcas || 1) - 1);

  // El sector de un ángulo en pantalla (radianes, y hacia abajo), igual que lo dibuja geo-figura: del lado «de» al lado
  // «a» por el camino corto, o por el largo si es mayor. sector: [a1, a2] en grados del plano (antihorario) lo reemplaza.
  function sectorEn(g, an) {
    const c = g.S(an.en);
    if (an._sec) return { c, t1: an._sec.t1, dt: an._sec.dt };
    if (an.sector) { const sw = ((an.sector[1] - an.sector[0]) % 360 + 360) % 360; return { c, t1: -an.sector[0] * RAD, dt: -sw * RAD }; }
    const p1 = g.S(an.de), p2 = g.S(an.a);
    const t1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]), t2 = Math.atan2(p2[1] - c[1], p2[0] - c[0]);
    let dt = t2 - t1; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
    if (an.mayor) dt = dt > 0 ? dt - 2 * Math.PI : dt + 2 * Math.PI;
    return { c, t1, dt };
  }
  // Dónde va el rótulo de un ángulo: sobre su bisectriz, a la distancia justa para que la caja del texto no toque ninguno
  // de los dos lados (con holgura) ni su arco. Si el ángulo es chico, el rótulo se aleja; afuera: lejos (en unidades del
  // plano) marca hasta dónde, y afuera (en unidades) lo saca más allá de esa distancia si adentro no cabe.
  function lugarRotulo(g, an) {
    const { c, t1, dt } = sectorEn(g, an), texto = String(an.texto);
    const w = T.ancho(texto, TAM, 700), h = ALTO_T, half = Math.abs(dt) / 2, bis = t1 + dt / 2;
    const r0 = (an.radio || 26) + extraArcos(an) + 4, hol = an.holgura === undefined ? 5 : an.holgura;
    const sop = t => (w / 2) * Math.abs(Math.cos(t)) + (h / 2) * Math.abs(Math.sin(t));
    let d = r0 + 3 + sop(bis);
    if (half < Math.PI / 2 - 1e-6) for (const t of [t1, t1 + dt]) d = Math.max(d, (sop(t + Math.PI / 2) + hol) / Math.sin(half));
    if (an.lejos !== undefined && d > an.lejos * g.s) d = an.afuera !== undefined ? an.afuera * g.s + 4 + sop(bis) : an.lejos * g.s;
    return { x: c[0] + d * Math.cos(bis), y: c[1] + d * Math.sin(bis), w, h, d, sb: sop(bis) };
  }
  // En un ángulo chico el rótulo se aleja; su arco crece hasta quedar junto al rótulo, para que se lea de quién es (no si
  // el rótulo va en otro sector, ni si es recto: geo-figura lo dibuja con un cuadradito).
  function conArco(g, an) {
    if (!an.texto || an.sector || an._sec || an.ajusta === false) return an;
    const { dt } = sectorEn(g, an);
    if (Math.abs(Math.abs(dt) - Math.PI / 2) < 1e-4) return an;
    const q = lugarRotulo(g, an), r = an.radio || 26, r2 = q.d - q.sb - 5 - extraArcos(an);
    return r2 > r + 6 ? Object.assign({}, an, { radio: Math.round(r2) }) : an;
  }
  function rotuloAngulo(g, an, q = lugarRotulo(g, an)) {
    return T.rotulo(q.x, q.y + TAM * 0.275, String(an.texto), { ancla: 'middle', peso: 700, color: an.color, min: M, max: W - M });
  }
  // Caja de un rótulo centrado en (x, y), ya encajado en el lienzo como lo hace T.rotulo.
  const cajaDe = (x, y, w, h) => { const xx = Math.min(Math.max(x, M + w / 2), W - M - w / 2); return { x0: xx - w / 2, x1: xx + w / 2, y0: y - h / 2, y1: y + h / 2 }; };
  const chocan = (a, b, e = 2) => a.x0 < b.x1 + e && b.x0 < a.x1 + e && a.y0 < b.y1 + e && b.y0 < a.y1 + e;
  // Las letras de los puntos (geo-figura las pone a 15 px, hacia «lado») y los rótulos L₁, L₂: obstáculos fijos.
  function letras(g, fig, corte, ls) {
    const out = [];
    for (const q of fig.puntos || []) {
      if (!q.rotulo || q.lado === undefined || !ve(q, corte)) continue;
      const [x, y] = g.S(q.id), w = T.ancho(q.rotulo, TAM, 600);
      const dl = 15 + (+q.lejos || 0);
      out.push(cajaDe(x + Math.cos(q.lado * RAD) * dl, y - Math.sin(q.lado * RAD) * dl + 1, w, ALTO_T));
    }
    for (const l of ls || []) out.push({ x0: l[0], x1: l[0] + 16, y0: l[1] - 13, y1: l[1] + 6 });
    return out;
  }
  // Si un rótulo choca con otro ya puesto (de otro vértice) o con una letra, se aleja por su bisectriz de a 4 px, sin
  // salir del lienzo; si no encuentra lugar, se queda donde estaba.
  // ¿El segmento p–q toca la caja b? (Liang-Barsky.)
  function tocaCaja(p, q, b) {
    let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [pp, qq] of [[-dx, p[0] - b.x0], [dx, b.x1 - p[0]], [-dy, p[1] - b.y0], [dy, b.y1 - p[1]]]) {
      if (pp === 0) { if (qq < 0) return false; continue; }
      const r = qq / pp; if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  }
  // Los trazos rectos de la figura, en pantalla (las rectas, alargadas a todo el lienzo).
  function trazos(g, fig, corte) {
    return (fig.segmentos || []).filter(l => ve(l, corte)).map(l => {
      const a = g.S(l.de), b = g.S(l.a);
      if (!a || !b) return null;
      if (!l.recta) return [a, b];
      const u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...u) || 1;
      return [[a[0] - u[0] / L * 900, a[1] - u[1] / L * 900], [a[0] + u[0] / L * 900, a[1] + u[1] / L * 900]];
    }).filter(Boolean);
  }
  function separar(g, an, puestos, lineas) {
    const q = lugarRotulo(g, an), { t1, dt } = sectorEn(g, an), bis = t1 + dt / 2, c = g.S(an.en);
    const en = (d, t = bis) => { const x = c[0] + d * Math.cos(t), y = c[1] + d * Math.sin(t); return { x, y, w: q.w, h: q.h, caja: cajaDe(x, y, q.w, q.h) }; };
    const cabe = z => z.caja.y0 >= M && z.caja.y1 <= g.alto - M && Math.abs(z.caja.x0 + z.w / 2 - z.x) < 0.5 && !lineas.some(([a, b]) => tocaCaja(a, b, z.caja));
    // Un rótulo «centro» (el ángulo entero, más afuera que sus partes) no va encima de la bisectriz punteada ni de la
    // paralela por su vértice (ronda 2 del lector, 18 nov: con la punteada cortada debajo, «76°», «70°», «x» y «84°» se
    // seguían leyendo sobre la línea). Se corre de a poco a un lado de su bisectriz, más allá de su arco, hasta que su caja
    // (con 3 px de aire) no toque ningún trazo recto; si no hay lugar, se queda sobre la bisectriz (y la punteada se corta).
    if (an.centro) {
      const aire = (b, e) => ({ x0: b.x0 - e, x1: b.x1 + e, y0: b.y0 - e, y1: b.y1 + e });
      const libre = z => z.caja.y0 >= M && z.caja.y1 <= g.alto - M && Math.abs(z.caja.x0 + z.w / 2 - z.x) < 0.5 && !lineas.some(([a, b]) => tocaCaja(a, b, aire(z.caja, 6))) && !puestos.some(b => chocan(z.caja, b, 6));
      const tope = Math.abs(dt) / 2 - 3 * RAD;
      let mejor = null;
      // El lugar más cercano al de la bisectriz: lo que se aleja hacia afuera más lo que se corre de lado (en px de arco).
      for (let k = 0; k * RAD <= tope; k++) for (const sg of k ? [1, -1] : [1]) for (let dd = 0; dd <= 32; dd += 4) {
        const costo = dd + (q.d + dd) * k * RAD;
        if (mejor && costo >= mejor.costo) continue;
        const z = en(q.d + dd, bis + sg * k * RAD);
        if (libre(z)) mejor = { z, costo };
      }
      if (mejor) return mejor.z;
    }
    let z = en(q.d);
    if (!puestos.some(b => chocan(z.caja, b))) return z;
    for (let k = 1; k <= 20; k++) { const w = en(q.d + 4 * k); if (!cabe(w)) break; if (!puestos.some(b => chocan(w.caja, b))) return w; }
    return z;
  }
  // L₁ con subíndice de verdad (tspan), en tinta.
  const rotuloL = (x, y, k) => `<text class="kit-txt" x="${n(x)}" y="${n(y)}" fill="currentColor" font-size="${TAM}" font-weight="700">L<tspan dy="4" font-size="14">${k}</tspan></text>`;
  // Un polígono (en pantalla) recortado al semiplano a·x + b·y ≤ c (Sutherland–Hodgman).
  function recorte(ps, a, b, c) {
    const out = [], f = p => a * p[0] + b * p[1] - c;
    ps.forEach((p, i) => {
      const q = ps[(i + 1) % ps.length], fp = f(p), fq = f(q);
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    return out;
  }
  // Una franja de ancho 2·hw (px) a lo largo de la recta por p con dirección u (pantalla), recortada al lienzo.
  function franja(p, u, hw, alto) {
    let ps = [[6, 6], [W - 6, 6], [W - 6, alto - 6], [6, alto - 6]];
    const nx = -u[1], ny = u[0], c = nx * p[0] + ny * p[1];
    ps = recorte(ps, nx, ny, c + hw); ps = recorte(ps, -nx, -ny, -c + hw);
    return ps.length ? `<path d="M${ps.map(q => `${n(q[0])} ${n(q[1])}`).join('L')}Z" fill="currentColor" fill-opacity="0.08"/>` : '';
  }
  // Marcas cortas de durmiente a lo largo de una recta de pantalla (de x = x0 en adelante), dentro del lienzo.
  function durmientes(p, u, alto, x0 = 44, lejosDe = []) {
    let s = '';
    const nx = -u[1], ny = u[0];
    for (let k = -40; k <= 40; k++) {
      const q = [p[0] + u[0] * (k * 15 + 7.5), p[1] + u[1] * (k * 15 + 7.5)];
      if (q[0] < x0 || q[0] > W - 10 || q[1] < 10 || q[1] > alto - 10 || lejosDe.some(c => Math.hypot(q[0] - c[0], q[1] - c[1]) < 30)) continue;
      s += `<line x1="${n(q[0] - nx * 5)}" y1="${n(q[1] - ny * 5)}" x2="${n(q[0] + nx * 5)}" y2="${n(q[1] + ny * 5)}" stroke="currentColor" stroke-width="2" stroke-opacity="0.55" stroke-linecap="round"/>`;
    }
    return s;
  }
  const ang = (en, de, a, o) => Object.assign({ en, de, a }, o);
  const conTexto = (an, x) => (x ? Object.assign(an, { texto: x.texto, color: x.color, desde: x.desde || 0 }, x.hasta !== undefined ? { hasta: x.hasta } : {}) : null);

  // Reloj de la plaza (en su torre) y reloj de pulsera (con su correa), a una hora en punto. Agujas en tinta.
  function reloj(d) {
    const rs = (d.relojes || []).slice(0, 2), dos = rs.length === 2;
    const puntos = [], segmentos = [], angulos = [], caras = [];
    rs.forEach((r, k) => {
      const R = r.tam === 'pulsera' && dos ? 0.62 : 1, c = dos ? (k ? [1.38, 0.08] : [-1.0, 0.08]) : [0, 0], h = ((r.hora % 12) + 12) % 12;
      const gH = 90 - 30 * h, Mi = [c[0], c[1] + 0.6 * R], Ho = pol(c, 0.4 * R, gH);
      const O = `O${k}`, Mk = `M${k}`, Hk = `H${k}`;
      // La O va lejos de las dos agujas: del lado libre si el arco marcado es convexo; si es el no convexo, adentro de su
      // arco (que entonces va más afuera), en su bisectriz.
      const mayor = h > 6 && !(r.arco && r.arco.corto), libre = !r.arco || !h ? 180 : mayor ? 15 * h : h > 6 ? 15 * h : (30 * h + 360) / 2;
      // letras: [A, B] nombra las puntas del minutero y del horario (para leer m∠AOB en «Lee»).
      const ls = r.letras || [];
      puntos.push(pt(O, c, r.O ? { rotulo: 'O', lado: 90 - libre, sinPunto: true } : undefined),
        pt(Mk, Mi, ls[0] ? { rotulo: ls[0], lado: 180, sinPunto: true } : undefined), pt(Hk, Ho, ls[1] ? { rotulo: ls[1], lado: gH, sinPunto: true } : undefined));
      segmentos.push({ de: O, a: Mk, grosor: 'variable' }, { de: O, a: Hk, grosor: 'variable' });
      if (r.alarga !== undefined) {
        puntos.push(pt(`m${k}`, [c[0], c[1] + 0.6]), pt(`h${k}`, pol(c, 0.4, gH)));
        segmentos.push({ de: Mk, a: `m${k}`, discontinua: true, desde: r.alarga }, { de: Hk, a: `h${k}`, discontinua: true, desde: r.alarga });
      }
      if (r.arco && h > 0) angulos.push(conTexto(ang(O, Mk, Hk, { mayor: h > 6 && !r.arco.corto, radio: h > 6 && !r.arco.corto ? 30 : h === 3 || h === 9 ? 12 : R < 1 ? 12 : 18, holgura: 4, lejos: 0.6 * R, afuera: 1.04 * R, ajusta: false, mide: h > 6 && !r.arco.corto ? 30 * h : Math.min(30 * h, 360 - 30 * h) }), r.arco));
      caras.push({ c, R, plaza: r.tam !== 'pulsera' });
    });
    const vista = dos ? { x: [-2.12, 2.12], y: [-1.6, 1.62] } : { x: [-1.42, 1.42], y: [-1.32, 1.42] };
    const alt = rs.map(r => `reloj ${r.tam === 'pulsera' ? 'de pulsera' : 'de la plaza'} a las ${((r.hora % 12) || 12)}:00${r.arco && r.arco.texto ? `, ángulo marcado ${r.arco.texto}` : ''}`).join('; ');
    const fig = { alt: `${alt.charAt(0).toUpperCase()}${alt.slice(1)}.`, vista, alto: dos ? 232 : 248, puntos, segmentos, angulos: angulos.filter(Boolean) };
    const deco = g => caras.map(({ c, R, plaza }) => {
      const C = g.S(c), r = R * g.s;
      let s = '';
      if (plaza) {
        const top = C[1] + r * 0.82, base = g.Y(g.y0) - 6;   // la torre, debajo de la esfera
        s += `<rect x="${n(C[0] - r * 0.5)}" y="${n(top)}" width="${n(r)}" height="${n(base - top)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2"/>`;
      } else {
        for (const sg of [-1, 1]) s += `<rect x="${n(C[0] - r * 0.33)}" y="${n(sg < 0 ? C[1] - r * 1.55 : C[1] + r * 0.9)}" width="${n(r * 0.66)}" height="${n(r * 0.65)}" rx="3" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>`;
        s += `<rect x="${n(C[0] + r * 0.98)}" y="${n(C[1] - 4)}" width="6" height="8" rx="1.5" fill="currentColor"/>`;
      }
      s += `<circle cx="${n(C[0])}" cy="${n(C[1])}" r="${n(r)}" fill="var(--card)" stroke="currentColor" stroke-width="2.5"/>`;
      const nums = plaza && r >= 60;
      for (let k = 0; k < 12; k++) {
        if (nums && k % 3 === 0) continue;   // ahí van los números
        const t = (k * 30 - 90) * RAD, l = k % 3 ? 0.08 : 0.14;
        s += `<line x1="${n(C[0] + Math.cos(t) * r * (0.97 - l))}" y1="${n(C[1] + Math.sin(t) * r * (0.97 - l))}" x2="${n(C[0] + Math.cos(t) * r * 0.97)}" y2="${n(C[1] + Math.sin(t) * r * 0.97)}" stroke="currentColor" stroke-width="${k % 3 ? 1.5 : 2.5}" stroke-linecap="round"/>`;
      }
      if (nums) for (const [k, t] of [[12, -90], [3, 0], [6, 90], [9, 180]]) s += T.rotulo(C[0] + Math.cos(t * RAD) * r * 0.82, C[1] + Math.sin(t * RAD) * r * 0.82 + 5, String(k), { ancla: 'middle', tam: 14, clase: 'kit-num' });
      return s + `<circle cx="${n(C[0])}" cy="${n(C[1])}" r="3.5" fill="currentColor"/>`;
    }).join('');
    return { fig, deco };
  }

  // La tranquera: el poste derecho en O, la pista (una recta) y la barra que sube desde O formando alfa con la pista.
  function tranquera(d) {
    const a = d.alfa, O = [0, 0], L = 2.5, B = pol(O, L, a), M1 = pol(O, 2.15, a / 2), M2 = pol(O, 2.15, 90 + a / 2);
    const puntos = [pt('O', O, { rotulo: d.O === false ? undefined : 'O', lado: -60, sinPunto: true }), pt('A', [2.8, 0]), pt('D', [-2.8, 0]), pt('T', [0, L + 0.05]), pt('B', B), pt('M1', M1), pt('M2', M2)];
    const segmentos = [{ de: 'D', a: 'A' }, { de: 'O', a: 'T' }, { de: 'O', a: 'B', grosor: 'variable' }];
    const angulos = [];
    const bis = d.bisectrices;
    if (bis !== undefined) segmentos.push({ de: 'O', a: 'M1', discontinua: true, desde: typeof bis === 'object' ? bis.primera : bis }, { de: 'O', a: 'M2', discontinua: true, desde: typeof bis === 'object' ? bis.segunda : bis });
    if (d.pista) angulos.push(conTexto(ang('O', 'A', 'B', { radio: 30, holgura: 8, lejos: 2.4, afuera: 2.62, mide: a, ajusta: false, centro: bis !== undefined }), d.pista));
    if (d.poste && a < 90) angulos.push(conTexto(ang('O', 'B', 'T', { radio: 36, holgura: 8, lejos: d.poste.lejos || 1.4, afuera: 2.62, mide: 90 - a, ajusta: false }), d.poste));
    if (d.otro) angulos.push(conTexto(ang('O', 'B', 'D', { radio: 84, holgura: 8, sector: a < 90 ? [96, 178] : undefined, mide: 180 - a }), d.otro));
    const mi = d.mitades;
    if (mi) {
      angulos.push(conTexto(ang('O', 'A', 'M1', { radio: 30, rayita: 1, holgura: 6, lejos: 2.4, mide: a / 2, ajusta: false }), { texto: mi.texto1, color: mi.color1, desde: mi.desde1 }));
      angulos.push(conTexto(ang('O', 'M1', 'B', { radio: 30, rayita: 1, mide: a / 2 }), { color: mi.color1, desde: mi.desde1 }));
      angulos.push(conTexto(ang('O', 'B', 'M2', { radio: 30, rayita: 2, mide: 90 - a / 2 }), { color: mi.color2, desde: mi.desde2 }));
      angulos.push(conTexto(ang('O', 'M2', 'D', { radio: 30, rayita: 2, holgura: 6, mide: 90 - a / 2 }), { texto: mi.texto2, color: mi.color2, desde: mi.desde2 }));
    }
    // El ángulo entre las bisectrices lleva su arco (no el cuadradito) y su rótulo sobre su propia bisectriz (auditoría,
    // 17 nov: el «?» sin arco, entre el poste y la barra, parecía pedir esos 40°).
    if (d.entre) angulos.push(conTexto(ang('O', 'M1', 'M2', { radio: 64, holgura: 6, mide: 90, ajusta: false, centro: true, arcoRecto: true }), d.entre));
    const fig = { alt: `Tranquera: la barra sube desde el pie O del poste y forma ${Kit.formatear(a, 1)}° con la pista${d.bisectrices !== undefined ? ', con las bisectrices de los dos ángulos que forma con la pista' : ''}.`,
      vista: { x: [-3.05, 3.05], y: [-0.62, 3.25] }, alto: 250, puntos, segmentos, angulos: angulos.filter(Boolean) };
    const deco = g => {
      const o = g.S(O), t = g.S([0, L]), b = g.S(B), y0 = o[1], u = [(b[0] - o[0]) / (L * g.s), (b[1] - o[1]) / (L * g.s)], nn = [-u[1], u[0]];
      let s = `<rect x="8" y="${n(y0)}" width="${W - 16}" height="${n(g.alto - 8 - y0)}" fill="currentColor" fill-opacity="0.09"/>`;
      s += `<rect x="${n(o[0] - 5)}" y="${n(t[1])}" width="10" height="${n(y0 - t[1])}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
      const q = (k, e) => [o[0] + u[0] * k + nn[0] * e, o[1] + u[1] * k + nn[1] * e], Lp = L * g.s;
      s += `<path d="M${q(6, -5).map(n).join(' ')}L${q(Lp, -5).map(n).join(' ')}L${q(Lp, 5).map(n).join(' ')}L${q(6, 5).map(n).join(' ')}Z" fill="var(--card)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
      for (let k = 0; k < 4; k++) { const k0 = 6 + (Lp - 6) * (2 * k + 1) / 8, k1 = 6 + (Lp - 6) * (2 * k + 2) / 8; s += `<path d="M${q(k0, -5).map(n).join(' ')}L${q(k1, -5).map(n).join(' ')}L${q(k1, 5).map(n).join(' ')}L${q(k0, 5).map(n).join(' ')}Z" fill="currentColor" fill-opacity="0.4"/>`; }
      return s;
    };
    return { fig, deco };
  }

  // Los rieles del tren (dos rectas con sus durmientes) y la calle que los cruza. P en el de abajo (L₂), Q en el de
  // arriba (L₁). Cuadrantes en cada cruce: ad (arriba del riel, a la derecha de la calle), ai, bi y bd.
  function rieles(d) {
    const th = d.theta, gi = d.giro || 0, hh = 2.4, tt = Math.tan(th * RAD), P = [-hh / 2 / tt, 0], Q = [hh / 2 / tt, hh];
    const u = dir(th), v = dir(gi), x = [1, 0];
    // Las letras P y Q van a 15 px del cruce, en el sector de 180° − θ (el más ancho si θ < 90°), adentro de los arcos.
    const ladoP = th <= 90 ? 270 + th / 2 : 90 + th / 2, ladoQ = th <= 90 ? (th + 180 + gi) / 2 : (th + gi) / 2 - 90;
    const puntos = [pt('P', P, d.letras ? { rotulo: 'P', lado: ladoP, sinPunto: true } : undefined), pt('Q', Q, d.letras ? { rotulo: 'Q', lado: ladoQ, sinPunto: true } : undefined),
      pt('Pd', mas(P, x)), pt('Pi', mas(P, x, -1)), pt('Pu', mas(P, u)), pt('Pb', mas(P, u, -1)),
      pt('Qd', mas(Q, v)), pt('Qi', mas(Q, v, -1)), pt('Qu', mas(Q, u)), pt('Qb', mas(Q, u, -1))];
    const segmentos = [{ de: 'Pi', a: 'Pd', recta: true, paralela: gi ? 0 : 1 }, { de: 'Qi', a: 'Qd', recta: true, paralela: gi ? 0 : 1 }, { de: 'Pb', a: 'Qu', recta: true }];
    const LADOS = { ad: ['d', 'u'], ai: ['u', 'i'], bi: ['i', 'b'], bd: ['b', 'd'] };
    const medida = (cruce, cuad) => { const e = th - (cruce === 'Q' ? gi : 0); return cuad === 'ad' || cuad === 'bi' ? e : 180 - e; };
    const angulos = (d.angulos || []).map(z => {
      const [l1, l2] = LADOS[z.cuad], m = medida(z.cruce, z.cuad);
      return conTexto(ang(z.cruce, z.cruce + l1, z.cruce + l2, { radio: z.radio || (d.letras ? 27 : 22), holgura: 8, mide: m }), z);
    }).filter(Boolean);
    const fig = { alt: `Dos rieles de tren${gi ? ' que ya no son paralelos: el de arriba se abre ' + Kit.formatear(gi, 1) + '°' : ' paralelos'} y una calle que los cruza formando ${Kit.formatear(th, 1)}° con el de abajo.`,
      vista: { x: [-3.3, 3.3], y: [-1.42, 3.82] }, alto: 262, puntos, segmentos, angulos };
    const deco = g => {
      const p = g.S(P), q = g.S(Q), uu = [Math.cos(th * RAD), -Math.sin(th * RAD)], vv = [Math.cos(gi * RAD), -Math.sin(gi * RAD)];
      return (d.calle === false ? '' : franja(p, uu, 13, g.alto)) + durmientes(p, [1, 0], g.alto, 44, [p]) + durmientes(q, vv, g.alto, 44, [q]);
    };
    const ls = g => { const p = g.S(P), q = g.S(Q), yq = q[1] + (14 - q[0]) * -Math.tan(gi * RAD); return [[10, p[1] - 8], [10, yq - 8]]; };
    const encima = g => { const [a2, a1] = ls(g); return rotuloL(a2[0], a2[1], 2) + rotuloL(a1[0], a1[1], 1); };
    return { fig, deco, encima, ls, medida };
  }

  // El pasaje P–V–Q entre dos avenidas paralelas (L₁ arriba, L₂ abajo), visto en el mapa.
  function pasaje(d) {
    const a = d.a, b = d.b, V = [2.9, 1.5], P = [V[0] - 1.5 / Math.tan(a * RAD), 3], Q = [V[0] - 1.5 / Math.tan(b * RAD), 0];
    const puntos = [pt('V', V, { rotulo: 'V', lado: 50, sinPunto: true }), pt('P', P, { rotulo: 'P', lado: 110, sinPunto: true }), pt('Q', Q, { rotulo: 'Q', lado: -110, sinPunto: true }),
      pt('Pd', [P[0] + 1, 3]), pt('Qd', [Q[0] + 1, 0]), pt('Pi', [P[0] - 1, 3]), pt('Qi', [Q[0] - 1, 0]), pt('Vi', [V[0] - 1, 1.5]), pt('Vd', [V[0] + 1, 1.5]),
      pt('Ti', [-3, 3]), pt('Td', [3, 3]), pt('Bi', [-3, 0]), pt('Bd', [3, 0])];
    const segmentos = [{ de: 'Ti', a: 'Td', recta: true, paralela: 1 }, { de: 'Bi', a: 'Bd', recta: true, paralela: 1 },
      { de: 'P', a: 'V', grosor: 'variable' }, { de: 'V', a: 'Q', grosor: 'variable' }];
    if (d.aux !== undefined) segmentos.push(Object.assign({ de: 'Vi', a: 'Vd', recta: true, discontinua: true, grosor: 'fino', desde: d.aux }, d.auxHasta !== undefined ? { hasta: d.auxHasta } : {}));
    const A = d.angulos || {}, angulos = [];
    if (A.a) angulos.push(conTexto(ang('P', 'Pd', 'V', { radio: 24, holgura: 8, mide: a }), A.a));
    if (A.b) angulos.push(conTexto(ang('Q', 'Qd', 'V', { radio: 24, holgura: 8, mide: b }), A.b));
    if (A.a2) angulos.push(conTexto(ang('V', 'P', 'Vi', { radio: 26, holgura: 6, mide: a }), A.a2));
    if (A.b2) angulos.push(conTexto(ang('V', 'Vi', 'Q', { radio: 26, holgura: 6, mide: b }), A.b2));
    // Con la paralela auxiliar a la vista, el rótulo de x va sobre su bisectriz y la paralela se corta debajo (en la parte
    // de arriba se leía como la copia de a); si ya están las copias de a y b, x lleva solo su arco mientras se vea.
    const conAux = d.aux !== undefined, copias = A.a2 || A.b2;
    if (A.x) angulos.push(conTexto(ang('V', 'P', 'Q', Object.assign({ radio: copias ? 18 : 30, holgura: 6, mide: a + b }, conAux && !copias ? { centro: true } : {})),
      conAux && copias && d.auxHasta === undefined ? Object.assign({}, A.x, { texto: undefined }) : A.x));
    if (A.afP) angulos.push(conTexto(ang('P', 'V', 'Pi', { radio: 24, holgura: 8, mide: 180 - a }), A.afP));
    if (A.afQ) angulos.push(conTexto(ang('Q', 'V', 'Qi', { radio: 24, holgura: 8, mide: 180 - b }), A.afQ));
    const fig = { alt: `Un pasaje sale de P en la avenida de arriba, dobla en V y llega a Q en la de abajo; las avenidas son paralelas. El tramo PV forma ${Kit.formatear(a, 1)}° con su avenida y el tramo VQ, ${Kit.formatear(b, 1)}°.`,
      vista: { x: [-2.05, 3.95], y: [-0.78, 3.78] }, alto: 240, puntos, segmentos, angulos: angulos.filter(Boolean) };
    if (d.examen) return { fig, ls: g => [[10, g.Y(3) - 8], [10, g.Y(0) - 8]], encima: g => rotuloL(10, g.Y(3) - 8, 1) + rotuloL(10, g.Y(0) - 8, 2) };
    const deco = g => {
      const yt = g.Y(3), yb = g.Y(0), sp = g.S(P), sv = g.S(V), sq = g.S(Q);
      let s = `<rect x="8" y="8" width="${W - 16}" height="${n(yt - 8)}" fill="currentColor" fill-opacity="0.09"/><rect x="8" y="${n(yb)}" width="${W - 16}" height="${n(g.alto - 8 - yb)}" fill="currentColor" fill-opacity="0.09"/>`;
      for (const y of [(8 + yt) / 2, (yb + g.alto - 8) / 2]) s += `<line x1="14" y1="${n(y)}" x2="${W - 14}" y2="${n(y)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="8 8" stroke-opacity="0.35"/>`;
      s += `<path d="M${n(sp[0])} ${n(sp[1])}L${n(sv[0])} ${n(sv[1])}L${n(sq[0])} ${n(sq[1])}" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="16" stroke-linejoin="round"/>`;
      return s;
    };
    const encima = g => rotuloL(10, g.Y(3) + 20, 1) + rotuloL(10, g.Y(0) - 8, 2);
    return { fig, deco, encima, ls: g => [[10, g.Y(3) + 20], [10, g.Y(0) - 8]] };
  }

  // ---------- Triángulos (geometria.triangulos, 18 nov): la cartulina y el tijeral (dibujos de prueba) ----------
  // Afirmación de la cartulina: los tres ángulos de un triángulo son las tres esquinas de una cartulina; recortadas y
  // juntas sobre el borde recto de una regla, no dejan hueco ni se montan. Fidelidad: la base BC mide 6 (horizontal, B a
  // la izquierda) y A sale de los ángulos b (en B) y c (en C), a escala (ley de senos); las esquinas recortadas son las
  // mismas de la cartulina (mismo tamaño R, mismos ángulos).
  const TRI_L = 6;
  // Arcos de cada vértice (regla de la unidad: 1 en A, 2 en B, 3 en C; sus copias y sus esquinas llevan los mismos).
  const ARCOS_V = { A: 1, B: 2, C: 3 };
  function vertices(b, c, L = TRI_L) {
    const ab = L * Math.sin(c * RAD) / Math.sin((b + c) * RAD);
    return { A: pol([0, 0], ab, b), B: [0, 0], C: [L, 0] };
  }
  // Lo que se ve en una ventana de cortes [desde, hasta]: la intersección con el desde/hasta propio (null si no se ve).
  function ventana(x, w) {
    const de = Math.max(x.desde || 0, w[0]), ha = Math.min(x.hasta === undefined ? Infinity : x.hasta, w[1]);
    if (de > ha) return null;
    const y = Object.assign({}, x, { desde: de });
    if (ha === Infinity) delete y.hasta; else y.hasta = ha;
    return y;
  }
  const ruta = (g, ps) => 'M' + ps.map(q => { const z = g.S(q); return `${n(z[0])} ${n(z[1])}`; }).join('L') + 'Z';
  const enCorte = (ws, corte) => ws.some(w => corte >= w[0] && corte <= w[1]);
  // La cartulina sobre la mesa, con la regla al lado.
  //   { b, c,                        ángulos en B y C (grados); sin triángulo: triangulo: false
  //     angulos: { A, B, C: { texto, color, desde, hasta } | null },   los tres ángulos interiores (null: sin arco)
  //     letras: true,                las letras A, B y C (letraA: la de A, tantas unidades más lejos)
  //     cortes: k,                   desde qué corte se ven las líneas punteadas por donde se cortan las esquinas
  //     recorte: k, restaura: k2,    de k a k2 − 1 las esquinas están recortadas y juntas sobre el borde de la regla;
  //                                  desde k2, la cartulina entera otra vez (las esquinas siguen en la regla)
  //     R: 2,                        cuánto se corta de cada lado en cada esquina (mientras se ven las líneas de corte,
  //                                  los ángulos de la cartulina quedan solo con sus arcos: el rótulo pisaría el corte)
  //     paralela: k, copias: k,      la paralela a BC por A (punteada) y las copias de B y C arriba (alternos internos)
  //     copiasTexto: { B, C },       sus rótulos (si no, los de B y C)
  //     piezas: [{ en: [x, y] | 'regla', dx, de, a, texto, color, marcas, desde, hasta }],   esquinas sueltas (grados del
  //                                  plano, antihorario); en: 'regla' las apoya en el borde de la regla (dx: corrimiento)
  //     regla: true | false, reglaY, vista: { x, y } (fija, para el juego), alto }
  function cartulina(d) {
    const tri = d.triangulo !== false, b = d.b, c = d.c, R = d.R || 2;
    const { A, B, C } = tri ? vertices(b, c) : { A: [TRI_L / 2, 2], B: [0, 0], C: [TRI_L, 0] };
    const K = d.recorte, K2 = d.restaura;
    const llena = K === undefined ? [[0, Infinity]] : [[0, K - 1], ...(K2 !== undefined ? [[K2, Infinity]] : [])];
    const cortada = K === undefined ? [] : [[K, K2 !== undefined ? K2 - 1 : Infinity]];
    const enV = (x, ws) => ws.map(w => ventana(x, w)).filter(Boolean);
    const AN = d.angulos || {}, medida = { A: 180 - b - c, B: b, C: c };
    // Las esquinas (sueltas o en la regla) y, con recorte, las tres de la cartulina sobre la regla: B a la izquierda, A en
    // medio y C a la derecha, en el mismo orden que la paralela por A.
    const piezas = (d.piezas || []).map(q => Object.assign({}, q));
    if (tri && K !== undefined) {
      const tx = v => (AN[v] && AN[v].texto !== undefined ? AN[v].texto : v);
      piezas.push({ en: 'regla', de: 180 - b, a: 180, texto: tx('B'), marcas: 2, desde: K, v: 'B' },
        { en: 'regla', de: c, a: 180 - b, texto: tx('A'), marcas: 1, desde: K, v: 'A' }, { en: 'regla', de: 0, a: c, texto: tx('C'), marcas: 3, desde: K, v: 'C' });
    }
    const enRegla = piezas.some(q => q.en === 'regla');
    const yR = d.reglaY !== undefined ? d.reglaY : enRegla ? (tri ? -(R + 2.3) : -(R + 1.6)) : -1.0, hR = 0.5, conRegla = d.regla !== false || enRegla;
    const xR = [-0.45, TRI_L + 0.45];
    piezas.forEach(q => { q.V = q.en === 'regla' ? [TRI_L / 2 + (q.dx || 0), yR] : q.en; });

    const puntos = [], segmentos = [], angulos = [];
    if (tri) {
      const L = d.letras !== false, ladoA = (b - c) / 2 + 90, ladoB = b / 2 + 180, ladoC = -c / 2;
      // letraA: cuántas unidades se aleja la letra A de su vértice (en el juego, la manija de A la tapaba).
      const lejosA = d.letraA || 0, Aq = pol(A, lejosA, ladoA);
      puntos.push(pt('A', A, L && !lejosA ? { rotulo: 'A', lado: ladoA, sinPunto: true } : undefined), pt('B', B, L ? { rotulo: 'B', lado: ladoB, sinPunto: true } : undefined),
        pt('C', C, L ? { rotulo: 'C', lado: ladoC, sinPunto: true } : undefined));
      if (L && lejosA) puntos.push(pt('Aletra', Aq, { rotulo: 'A', lado: ladoA, sinPunto: true }));
      const u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      const corte = (p, q, id) => puntos.push(pt(id, mas(p, u(p, q), R)));
      corte(A, B, 'aB'); corte(A, C, 'aC'); corte(B, A, 'bA'); corte(B, C, 'bC'); corte(C, A, 'cA'); corte(C, B, 'cB');
      for (const [p, q] of [['A', 'B'], ['B', 'C'], ['C', 'A']]) segmentos.push(...enV({ de: p, a: q }, llena));
      // Las líneas por donde se corta cada esquina: punteadas antes del recorte; recortadas, el borde de lo que queda.
      const cuerdas = [['aB', 'aC'], ['bA', 'bC'], ['cB', 'cA']];
      if (d.cortes !== undefined) for (const [p, q] of cuerdas) segmentos.push(...enV({ de: p, a: q, discontinua: true, desde: d.cortes }, [[0, K === undefined ? Infinity : K - 1]]));
      for (const [p, q] of [...cuerdas, ['aB', 'bA'], ['bC', 'cB'], ['cA', 'aC']]) segmentos.push(...enV({ de: p, a: q }, cortada));
      // Donde estaban las esquinas queda su contorno, fino y punteado.
      for (const [p, q] of [['A', 'aB'], ['A', 'aC'], ['B', 'bA'], ['B', 'bC'], ['C', 'cA'], ['C', 'cB']]) segmentos.push(...enV({ de: p, a: q, discontinua: true, grosor: 'fino' }, cortada));
      const LADOS = { A: ['B', 'C'], B: ['C', 'A'], C: ['A', 'B'] };
      for (const v of ['A', 'B', 'C']) {
        if (AN[v] === null) continue;
        const x = AN[v] || {};
        const an = ang(v, LADOS[v][0], LADOS[v][1], { radio: d.radio || 20, holgura: 6, marcas: x.marcas || ARCOS_V[v], mide: medida[v], color: colorSinDato(d, x, 'h'), texto: x.texto });
        if (x.desde !== undefined) an.desde = x.desde;
        if (x.hasta !== undefined) an.hasta = x.hasta;
        const conRotulo = d.cortes === undefined || K === undefined ? llena : [[0, d.cortes - 1], ...llena.slice(1)];
        angulos.push(...enV(an, conRotulo));
        if (conRotulo !== llena && an.texto !== undefined) angulos.push(...enV(Object.assign({}, an, { texto: undefined }), [[d.cortes, K - 1]]));
      }
      if (d.paralela !== undefined) {
        puntos.push(pt('Pi', [A[0] - 3, A[1]]), pt('Pd', [A[0] + 3, A[1]]));
        segmentos.push({ de: 'Pi', a: 'Pd', recta: true, discontinua: true, grosor: 'fino', desde: d.paralela });
        const ct = d.copiasTexto || {}, k = d.copias === undefined ? d.paralela : d.copias;
        const cp = (v, de, a) => ang('A', de, a, { radio: d.radio || 20, holgura: 6, marcas: ARCOS_V[v], mide: medida[v], color: 'h', texto: ct[v] !== undefined ? ct[v] : (AN[v] || {}).texto, desde: k });
        angulos.push(cp('B', 'Pi', 'B'), cp('C', 'C', 'Pd'));
      }
    }
    piezas.forEach((q, k) => {
      const id = `e${k}`, V = q.V;
      puntos.push(pt(`${id}v`, V), pt(`${id}1`, pol(V, R, q.de)), pt(`${id}2`, pol(V, R, q.a)));
      // Los bordes de la esquina son trazos de la figura: así ningún rótulo los pisa (la pieza los revisa).
      for (const [u, w] of [['v', '1'], ['1', '2'], ['2', 'v']]) segmentos.push(Object.assign({ de: `${id}${u}`, a: `${id}${w}`, grosor: 'fino' }, q.desde !== undefined ? { desde: q.desde } : {}, q.hasta !== undefined ? { hasta: q.hasta } : {}));
      // El rótulo de una esquina va afuera de su corte, en su bisectriz (adentro no cabe con sus arcos).
      const an = ang(`${id}v`, `${id}1`, `${id}2`, { radio: 17, holgura: 4, marcas: q.marcas || 1, mide: q.a - q.de, color: q.color === undefined ? (d.ejercicio && q.texto === undefined ? undefined : 'h') : q.color, texto: q.texto, lejos: 0, afuera: R, ajusta: false, fijo: true });
      if (q.desde !== undefined) an.desde = q.desde;
      if (q.hasta !== undefined) an.hasta = q.hasta;
      angulos.push(an);
    });

    let vista = d.vista;
    if (!vista) {
      const xs = [], ys = [];
      const mete = p => { xs.push(p[0]); ys.push(p[1]); };
      if (tri) { [A, B, C].forEach(mete); ys.push(A[1] + 0.8, -0.8); }
      if (d.paralela !== undefined) { xs.push(A[0] - 3, A[0] + 3); }
      for (const q of piezas) { mete(q.V); for (const t of [q.de, (q.de + q.a) / 2, q.a]) mete(pol(q.V, R + 1.0, t)); }
      if (conRegla) { mete([xR[0], yR - hR - 0.25]); mete([xR[1], yR]); }
      vista = { x: [Math.min(...xs) - 0.55, Math.max(...xs) + 0.55], y: [Math.min(...ys) - 0.1, Math.max(...ys) + 0.1] };
    }
    const qt = piezas.map(q => q.texto).filter(t => t !== undefined && t !== null && t !== '');
    const fig = {
      alt: tri ? `Un triángulo de cartulina sobre la mesa, con ángulos de ${Kit.formatear(180 - b - c, 1)}° en A, ${Kit.formatear(b, 1)}° en B y ${Kit.formatear(c, 1)}° en C, y una regla al lado${K !== undefined ? '; sus tres esquinas, recortadas, se juntan sobre el borde recto de la regla' : ''}${d.paralela !== undefined ? '; por A pasa una paralela a BC' : ''}.`
        : `Esquinas recortadas de cartulina${enRegla ? ', juntas sobre el borde de una regla' : ' sobre la mesa'}${qt.length ? `: ${qt.join(', ')}` : ''}.`,
      vista, alto: d.alto || 270, puntos, segmentos, angulos };
    const deco = (g, corte) => {
      // La mesa (y unas vetas), la regla y la cartulina con su sombra; las esquinas sueltas o en la regla.
      let s = `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.05"/>`;
      for (const y of [0.22, 0.47, 0.78]) s += `<path d="M14 ${n(g.alto * y)}Q${W / 2} ${n(g.alto * y + 7)} ${W - 14} ${n(g.alto * y - 3)}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="1.5"/>`;
      if (conRegla) {
        const p0 = g.S([xR[0], yR]), p1 = g.S([xR[1], yR - hR]);
        s += `<rect x="${n(p0[0])}" y="${n(p0[1])}" width="${n(p1[0] - p0[0])}" height="${n(p1[1] - p0[1])}" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
        for (let k = 0; k <= (xR[1] - xR[0] - 0.3) / 0.5; k++) {
          const x = g.S([xR[0] + 0.15 + k * 0.5, yR])[0], largo = k % 2 ? 4 : 8;
          s += `<line x1="${n(x)}" y1="${n(p0[1] + 1)}" x2="${n(x)}" y2="${n(p0[1] + 1 + largo)}" stroke="currentColor" stroke-width="1.2"/>`;
        }
      }
      if (tri) {
        const en = id => { const q = puntos.find(z => z.id === id); return [q.x, q.y]; };
        const forma = enCorte(cortada, corte) ? ['aB', 'bA', 'bC', 'cB', 'cA', 'aC'].map(en) : [A, B, C];
        if (enCorte(llena, corte) || enCorte(cortada, corte)) {
          const sombra = ruta(g, forma).replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => `${n(+x + 2.5)} ${n(+y + 2.5)}`);
          s += `<path d="${sombra}" fill="currentColor" fill-opacity="0.12"/><path d="${ruta(g, forma)}" fill="var(--card)"/>`;
        }
      }
      for (const q of piezas) {
        if (!ve(q, corte)) continue;
        const ps = [q.V, pol(q.V, R, q.de), pol(q.V, R, q.a)];
        const sombra = ruta(g, ps).replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => `${n(+x + 2)} ${n(+y + 2)}`);
        s += `<path d="${sombra}" fill="currentColor" fill-opacity="0.12"/><path d="${ruta(g, ps)}" fill="var(--card)" fill-opacity="0.72"/>`;
      }
      return s;
    };
    return { fig, deco };
  }
  // El tijeral de un techo: dos vigas inclinadas (los pares) y una horizontal (el tirante), clavadas en sus puntas, con la
  // calamina encima y la pared debajo. Mismo triángulo que la cartulina (base 6, ángulos b y c); sin letras.
  //   { b, c, angulos: { A, B, C: { texto, color } }, alto }
  // El techo a dos aguas (Triángulos, idea 3) es el mismo tijeral armado con sus tres lados (lados: [AB, AC, BC], en m),
  // con sus letras (letras: true), los lados en color (colores: { AB, AC, BC }) y su medida (medidas: { AB, AC, BC }).
  //   masPuntos, masSegmentos, masAngulos: lo que el texto de la teoría agrega (el punto D de «Mira»).
  function tijeral(d) {
    let b = d.b, c = d.c, A, B, C;
    if (Array.isArray(d.lados)) {
      const [ab, ac, bc] = d.lados, x = (ab * ab - ac * ac + bc * bc) / (2 * bc);
      A = [x, Math.sqrt(Math.max(0, ab * ab - x * x))]; B = [0, 0]; C = [bc, 0];
      b = GF().util.angulo(B, C, A); c = GF().util.angulo(C, A, B);
    } else ({ A, B, C } = vertices(b, c));
    const AN = d.angulos || {}, medida = { A: 180 - b - c, B: b, C: c };
    const LADOS = { A: ['B', 'C'], B: ['C', 'A'], C: ['A', 'B'] }, angulos = [];
    for (const v of ['A', 'B', 'C']) {
      const x = AN[v];
      if (!x) continue;
      angulos.push(ang(v, LADOS[v][0], LADOS[v][1], { radio: 24, holgura: 11, marcas: x.marcas || ARCOS_V[v], mide: medida[v], color: x.color, texto: x.texto, desde: x.desde || 0 }));
    }
    const ab = Math.hypot(A[0], A[1]), ac = Math.hypot(C[0] - A[0], C[1] - A[1]);
    const alero = 0.55, EB = mas(B, [-A[0] / ab, -A[1] / ab], alero), EC = mas(C, [(C[0] - A[0]) / ac, (C[1] - A[1]) / ac], alero);
    const L = !!d.letras, cl = d.colores || {};
    // Con letras (el techo), van como rótulos sueltos, más lejos que en geo-figura: la viga tiene ancho.
    const puntos = [pt('A', A), pt('B', B), pt('C', C)];
    if (L) for (const an of angulos) an.holgura = 7;
    const segmentos = d.colores ? [{ de: 'A', a: 'B', color: cl.AB, grosor: 'variable' }, { de: 'A', a: 'C', color: cl.AC, grosor: 'variable' }, { de: 'B', a: 'C', color: cl.BC }] : [];
    const fig = masFig(d, { alt: d.alt || (d.lados ? `Techo a dos aguas: un lado AB de ${Kit.formatear(d.lados[0], 1)} m y otro AC de ${Kit.formatear(d.lados[1], 1)} m sobre una viga BC de ${Kit.formatear(d.lados[2], 1)} m; encima va la calamina.`
      : `Tijeral de un techo: dos vigas inclinadas y una horizontal forman un triángulo, con ${Kit.formatear(b, 1)}° y ${Kit.formatear(c, 1)}° abajo y ${Kit.formatear(180 - b - c, 1)}° arriba; encima va la calamina.`),
      vista: d.vista || { x: [EB[0] - 0.3, EC[0] + 0.3], y: [-1.25, A[1] + 0.55 + (L ? 0.5 : 0)] }, alto: d.alto || 230,
      puntos, segmentos, angulos });
    const datos = Object.assign({}, d, { ladosRot: (d.ladosRot || []).concat(['AB', 'AC', 'BC'].filter(k => d.medidas && d.medidas[k]).map(k => ({ de: k[0], a: k[1], texto: d.medidas[k], color: cl[k], dist: k === 'BC' ? 22 : 13 }))),
      libres: (d.libres || []).concat(L ? [{ en: 'A', dir: 90, dist: 9, texto: 'A' }, { en: 'B', dir: 290, dist: 9, texto: 'B' }, { en: 'C', dir: 250, dist: 9, texto: 'C' }] : []) });
    const deco = g => {
      const HW = 4.5;
      const tabla = (p, q, e0, e1) => {
        const P = g.S(p), Q = g.S(q), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], nn = [-u[1], u[0]];
        const z = (o, k, e) => [o[0] + u[0] * k + nn[0] * e, o[1] + u[1] * k + nn[1] * e];
        const ps = [z(P, -e0, -HW), z(Q, e1, -HW), z(Q, e1, HW), z(P, -e0, HW)];
        return `<path d="M${ps.map(q => `${n(q[0])} ${n(q[1])}`).join('L')}Z" fill="var(--card)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`
          + `<path d="M${z(P, -e0 + 3, 0).map(n).join(' ')}L${z(Q, e1 - 3, 0).map(n).join(' ')}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>`;
      };
      // La calamina: una franja sobre cada par, del alero hasta cerca de la cumbrera.
      const calamina = (p, q, lado) => {
        const P = g.S(p), Q = g.S(q), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], nn = [-u[1] * lado, u[0] * lado];
        const z = (k, e) => [P[0] + u[0] * k + nn[0] * e, P[1] + u[1] * k + nn[1] * e];
        const ps = [z(-2, HW + 2), z(L * 0.9, HW + 2), z(L * 0.9, HW + 6), z(-2, HW + 6)];
        return `<path d="M${ps.map(q => `${n(q[0])} ${n(q[1])}`).join('L')}Z" fill="currentColor" fill-opacity="0.35"/>`;
      };
      const p0 = g.S([B[0] - 0.15, 0]), p1 = g.S([C[0] + 0.15, -1.15]);
      let s = `<rect x="${n(p0[0])}" y="${n(p0[1])}" width="${n(p1[0] - p0[0])}" height="${n(p1[1] - p0[1])}" fill="currentColor" fill-opacity="0.07"/>`;
      s += calamina(EB, A, -1) + calamina(EC, A, 1);
      s += tabla(EB, A, 0, 4) + tabla(EC, A, 0, 4) + tabla(B, C, 3, 3);
      return s;
    };
    return { fig, deco, datos };
  }

  // ---------- Triángulos, ideas 2 a 6 (18 nov, fase 3): plaza, compás, techo, lámpara, caserío y parque ----------
  // Dibujos de prueba (data-prueba), como la cartulina. Los trazos, los arcos y los puntos los dibuja geo-figura a escala;
  // estas escenas ponen el objeto debajo y, encima, lo que la pieza escribe por su cuenta. Lo que escriben y lo que
  // trazan (llaves, rótulos de lados, letras de los pies, el mototaxi, las casas, la pileta) también cuenta como
  // obstáculo para los rótulos de los ángulos: ningún rótulo lo pisa (escenaCabe lo revisa).
  // Comunes a estas escenas y a la figura de examen «angulos» (claves de los datos):
  //   llaves:   [{ de, a, marcas: 1..3, color, ref, dist, desde, hasta }]   la marca de «miden igual» sobre una llave que
  //             une las dos puntas del tramo, del lado contrario a ref (un id o [x, y]; si no va, el centro del
  //             triángulo). Nunca sobre la línea misma (molde §3, 18 nov).
  //   ladosRot: [{ de, a, texto, color, ref, dist, en, desde, hasta }]   la medida de un lado, junto a su mitad (en: otra
  //             fracción del lado), del lado contrario a ref, con dist px de aire entre el lado y la caja del texto
  //   libres:   [{ en, dir, dist, texto, color, desde, hasta }]   un rótulo suelto junto a un punto, hacia dir (grados del
  //             plano, antihorario), con dist px de aire entre el punto y la caja
  const mas2 = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
  const angU = (V, P, Q) => GF().util.angulo(V, P, Q);
  const unidad = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const soporte = (w, h, u) => (w / 2) * Math.abs(u[0]) + (h / 2) * Math.abs(u[1]);
  // Los lados de un polígono de pantalla, como obstáculos.
  const bordes = (ps, cerrado = true) => ps.slice(0, cerrado ? ps.length : ps.length - 1).map((p, i) => [p, ps[(i + 1) % ps.length]]);
  const circuloPs = (c, r, k = 12) => Array.from({ length: k }, (_, i) => [c[0] + r * Math.cos(2 * Math.PI * i / k), c[1] + r * Math.sin(2 * Math.PI * i / k)]);
  const rutaPx = (ps, cerrado = true) => 'M' + ps.map(q => `${n(q[0])} ${n(q[1])}`).join('L') + (cerrado ? 'Z' : '');
  function centroDe(g, fig) {
    const ids = ['A', 'B', 'C'].filter(id => (fig.puntos || []).some(q => q.id === id));
    const ps = (ids.length === 3 ? ids : (fig.puntos || []).map(q => q.id)).map(id => g.S(id)).filter(Boolean);
    return ps.length ? [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length] : [W / 2, g.alto / 2];
  }
  // La normal (en pantalla) del tramo p–q que se aleja de ref.
  function normalFuera(p, q, ref) {
    const u = unidad(p, q); let nx = -u[1], ny = u[0];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    if ((m[0] - ref[0]) * nx + (m[1] - ref[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return [nx, ny];
  }
  // Un rótulo centrado en (x, y): su caja (encajada en el lienzo) y su texto.
  const rotuloEn = (x, y, texto, color) => {
    const w = T.ancho(String(texto), TAM, 700), caja = cajaDe(x, y, w, ALTO_T);
    return { caja, svg: T.rotulo(x, y + TAM * 0.275, String(texto), { ancla: 'middle', peso: 700, color, min: M, max: W - M }) };
  };
  function comunes(d, g, corte, fig) {
    let svg = ''; const cajas = [], lineas = [];
    const cen = centroDe(g, fig), refDe = r => (r === undefined ? cen : g.S(r));
    for (const l of d.llaves || []) {
      if (!ve(l, corte)) continue;
      const p = g.S(l.de), q = g.S(l.a);
      if (!p || !q) continue;
      const nv = normalFuera(p, q, refDe(l.ref)), u = unidad(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      // Una punta que es un punto con letra deja más aire (hasta 20 px): la letra no toca la llave.
      const conLetra = id => (fig.puntos || []).some(x => x.id === id && x.rotulo && ve(x, corte));
      const o = l.dist || 11, e0 = conLetra(l.de) ? Math.min(20, L / 3) : Math.min(5, L / 6), e1 = conLetra(l.a) ? Math.min(20, L / 3) : Math.min(5, L / 6), c = T.color(l.color);
      const P = (base, k, s) => [base[0] + u[0] * k + nv[0] * s, base[1] + u[1] * k + nv[1] * s];
      const t0 = Math.max(4, o - 7), a0 = P(p, e0, t0), a1 = P(p, e0, o), b1 = P(q, -e1, o), b0 = P(q, -e1, t0);
      svg += `<path d="${rutaPx([a0, a1, b1, b0], false)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      lineas.push([a0, a1], [a1, b1], [b1, b0]);
      const k = Math.max(1, Math.min(3, l.marcas || 1)), mid = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];
      for (let i = 0; i < k; i++) {
        const cc = [mid[0] + u[0] * (i - (k - 1) / 2) * 5, mid[1] + u[1] * (i - (k - 1) / 2) * 5];
        const r0 = [cc[0] - nv[0] * 5 - u[0] * 1.5, cc[1] - nv[1] * 5 - u[1] * 1.5], r1 = [cc[0] + nv[0] * 5 + u[0] * 1.5, cc[1] + nv[1] * 5 + u[1] * 1.5];
        svg += `<line x1="${n(r0[0])}" y1="${n(r0[1])}" x2="${n(r1[0])}" y2="${n(r1[1])}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
        lineas.push([r0, r1]);
      }
    }
    for (const t of d.ladosRot || []) {
      if (!ve(t, corte) || t.texto === undefined || t.texto === null || t.texto === '') continue;
      const p = g.S(t.de), q = g.S(t.a);
      if (!p || !q) continue;
      const nv = normalFuera(p, q, refDe(t.ref)), w = T.ancho(String(t.texto), TAM, 700), en = t.en === undefined ? 0.5 : t.en;
      const dd = (t.dist === undefined ? 7 : t.dist) + soporte(w, ALTO_T, nv);
      const r = rotuloEn(p[0] + (q[0] - p[0]) * en + nv[0] * dd, p[1] + (q[1] - p[1]) * en + nv[1] * dd, t.texto, t.color);
      svg += r.svg; cajas.push(r.caja);
    }
    for (const t of d.libres || []) {
      if (!ve(t, corte)) continue;
      const p = g.S(t.en);
      if (!p) continue;
      const u = [Math.cos((t.dir || 0) * RAD), -Math.sin((t.dir || 0) * RAD)], w = T.ancho(String(t.texto), TAM, 700);
      const dd = (t.dist === undefined ? 6 : t.dist) + soporte(w, ALTO_T, u);
      const r = rotuloEn(p[0] + u[0] * dd, p[1] + u[1] * dd, t.texto, t.color);
      svg += r.svg; cajas.push(r.caja);
    }
    return { svg, cajas, lineas };
  }
  // Lo que una escena pone encima (y sus obstáculos): lo común de los datos más lo propio del objeto (extra).
  function extraDe(d, e, g, corte) {
    const c = comunes(d, g, corte, e.fig), o = e.extra ? e.extra(g, corte) : {};
    return { svg: (o.svg || '') + c.svg, cajas: (o.cajas || []).concat(c.cajas), lineas: (o.lineas || []).concat(c.lineas) };
  }
  // Ángulos interiores de un triángulo ABC, como los de la cartulina: AN = { A, B, C: { texto, color, marcas, desde,
  // hasta, radio } | null }; sin entrada, solo el arco en carmín; null, sin arco.
  function interiores(AN, medida, o = {}) {
    const LADOS = { A: ['B', 'C'], B: ['C', 'A'], C: ['A', 'B'] }, out = [];
    for (const v of ['A', 'B', 'C']) {
      if (AN[v] === null || (o.solo && AN[v] === undefined)) continue;
      const x = AN[v] || {};
      const an = ang(v, LADOS[v][0], LADOS[v][1], { radio: x.radio || o.radio || 20, holgura: x.holgura || 6, marcas: x.marcas || ARCOS_V[v], mide: medida[v],
        color: colorSinDato(o.d, x, 'h'), texto: x.texto });
      if (x.desde !== undefined) an.desde = x.desde;
      if (x.hasta !== undefined) an.hasta = x.hasta;
      if (x.arcoRecto) an.arcoRecto = true;   // un recto que es la respuesta («¿qué clase es?») va con arco
      out.push(an);
    }
    return out;
  }
  // Lo que el texto de la teoría puede agregar a cualquiera de estas escenas: puntos, segmentos y ángulos sueltos.
  const masFig = (d, fig) => { fig.puntos.push(...(d.masPuntos || [])); fig.segmentos.push(...(d.masSegmentos || [])); fig.angulos.push(...(d.masAngulos || [])); return fig; };
  const vistaDe = (ps, mx = 0.9, my = mx) => { const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]); return { x: [Math.min(...xs) - mx, Math.max(...xs) + mx], y: [Math.min(...ys) - my, Math.max(...ys) + my] }; };

  // Las letras de los vértices van en el hueco más ancho entre los trazos que llegan a su punto (los lados y las
  // prolongaciones): así ninguna letra cruza una línea, tampoco la punteada (molde §3, 18 nov). Cambia el «lado» de los
  // puntos ids que ya tienen rótulo; con evita: { id: [grados] }, también esquiva esas direcciones (un rótulo cercano).
  function acomodarLetras(fig, ids, evita = {}) {
    const P = {}; for (const q of fig.puntos) P[q.id] = [q.x, q.y];
    for (const q of fig.puntos) {
      if (!ids.includes(q.id) || !q.rotulo) continue;
      const dirs = [];
      for (const sg of fig.segmentos) {
        const o = sg.de === q.id ? sg.a : sg.a === q.id ? sg.de : null;
        if (o && P[o]) { const t = Math.atan2(P[o][1] - q.y, P[o][0] - q.x) / RAD; dirs.push(t); if (sg.recta) dirs.push(t + 180); }
      }
      dirs.push(...(evita[q.id] || []));
      if (!dirs.length) continue;
      const ds = dirs.map(t => ((t % 360) + 360) % 360).sort((x, y) => x - y);
      let mejor = 0, lado = q.lado;
      ds.forEach((t, i) => { const u = i + 1 < ds.length ? ds[i + 1] : ds[0] + 360, w = u - t; if (w > mejor + 1e-9) { mejor = w; lado = t + w / 2; } });
      q.lado = lado;
    }
    return fig;
  }

  // La plaza triangular y el mototaxi que la rodea (vista desde arriba, idea 2). Afirmación: cuando el mototaxi dobla en
  // una esquina, gira el ángulo exterior: el que forma la calle que toma con la prolongación de la que traía. Fidelidad:
  // la base BC mide 6 y A sale de los ángulos b y c, a escala; los giros miden 180° menos su ángulo de adentro.
  //   { b, c, angulos: { A, B, C }, exteriores: { A, B, C: { texto, color, marcas, desde, radio } },
  //     mototaxi: true | { t },   el mototaxi en la calle BC, a esa fracción del camino de B a C, rumbo a C
  //     letraD: false,            sin la letra D (los otros extremos, E y F, solo con letraE / letraF)
  //     letras: false, vista, alto, radio, masPuntos, masSegmentos, masAngulos }
  // Los extremos de las prolongaciones: D después de C (sobre BC), E después de A (sobre CA) y F después de B (sobre AB).
  // El exterior en C es ∠ACD; en A, ∠BAE; en B, ∠CBF.
  function plaza(d) {
    const b = d.b, c = d.c, a = 180 - b - c, { A, B, C } = vertices(b, c), AN = d.angulos || {}, EX = d.exteriores || {};
    const Lp = d.prolonga || 2.0, D = mas2(C, unidad(B, C), Lp), E = mas2(A, unidad(C, A), Lp), F = mas2(B, unidad(A, B), Lp);
    const L = d.letras !== false, gr = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, nom = Object.assign({ A: 'A', B: 'B', C: 'C' }, d.nombres || {});
    const puntos = [pt('A', A, L ? { rotulo: nom.A, lado: (b - c) / 2 + 90, sinPunto: true } : undefined), pt('B', B, L ? { rotulo: nom.B, lado: b / 2 + 180, sinPunto: true } : undefined),
      pt('C', C, L ? { rotulo: nom.C, lado: -c / 2, sinPunto: true } : undefined),
      ...(EX.C ? [pt('D', D, d.letraD !== false ? { rotulo: 'D', lado: 0, sinPunto: true } : undefined)] : []),
      ...(EX.A ? [pt('E', E, d.letraE ? { rotulo: 'E', lado: gr(C, A), sinPunto: true } : undefined)] : []),
      ...(EX.B ? [pt('F', F, d.letraF ? { rotulo: 'F', lado: gr(A, B), sinPunto: true } : undefined)] : [])];
    const segmentos = [{ de: 'A', a: 'B' }, { de: 'B', a: 'C' }, { de: 'C', a: 'A' }];
    const angs = interiores(AN, { A: a, B: b, C: c }, { radio: d.radio, d });
    const EXT = { C: ['D', 'A', 180 - c], A: ['E', 'B', 180 - a], B: ['F', 'C', 180 - b] }, PROL = { C: 'D', A: 'E', B: 'F' };
    for (const v of ['A', 'B', 'C']) {
      const x = EX[v];
      if (!x) continue;
      segmentos.push(Object.assign({ de: v, a: PROL[v], discontinua: true, grosor: 'fino' }, x.desde !== undefined ? { desde: x.desde } : {}));
      angs.push(ang(v, EXT[v][0], EXT[v][1], { radio: x.radio || 26, holgura: 6, marcas: x.marcas || 1, mide: EXT[v][2], color: colorSinDato(d, x, 'i'), texto: x.texto, desde: x.desde || 0 }));
    }
    const ps = [A, B, C, ...['A', 'B', 'C'].filter(v => EX[v]).map(v => ({ A: E, B: F, C: D })[v])];
    const fig = acomodarLetras(masFig(d, { alt: d.alt || `${d.examen ? 'Un triángulo' : 'Una plaza triangular vista desde arriba'}, con ángulos de ${Kit.formatear(a, 1)}° en A, ${Kit.formatear(b, 1)}° en B y ${Kit.formatear(c, 1)}° en C${EX.C ? `; la calle BC sigue de largo después de C, hasta D` : ''}${d.mototaxi ? '; un mototaxi la rodea' : ''}.`,
      vista: d.vista || vistaDe(ps, 1.0), alto: d.alto || 262, puntos, segmentos, angulos: angs }), ['A', 'B', 'C'].concat(EX.C ? ['D'] : [], EX.A ? ['E'] : [], EX.B ? ['F'] : []));
    // El mototaxi (dibujo de prueba), visto desde arriba, en el carril de la derecha de la calle BC, rumbo a C.
    const moto = g => {
      if (!d.mototaxi) return null;
      const t = d.mototaxi.t === undefined ? 0.55 : d.mototaxi.t, p = g.S(B), q = g.S(C), u = unidad(p, q), nv = [-u[1], u[0]];
      const c0 = [p[0] + (q[0] - p[0]) * t + nv[0] * 9, p[1] + (q[1] - p[1]) * t + nv[1] * 9];
      const z = (k, e) => [c0[0] + u[0] * k * 1.25 + nv[0] * e * 1.25, c0[1] + u[1] * k * 1.25 + nv[1] * e * 1.25];
      const cuerpo = [z(-13, -6), z(3, -6), z(12, -3), z(14, 0), z(12, 3), z(3, 6), z(-13, 6), z(-15, 4), z(-15, -4)];
      const techo = [z(-12, -4.2), z(1, -4.2), z(1, 4.2), z(-12, 4.2)];
      return { cuerpo, techo, rueda: [z(8, -1.6), z(12, -1.6), z(12, 1.6), z(8, 1.6)] };
    };
    const deco = g => {
      let s = `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.04"/>`;
      // Las calles: una franja a lo largo de cada lado, que sigue un poco más allá de las esquinas.
      for (const [p, q] of [[B, C], [C, A], [A, B]]) {
        const P0 = g.S(p), Q0 = g.S(q), u = unidad(P0, Q0), x0 = [P0[0] - u[0] * 18, P0[1] - u[1] * 18], x1 = [Q0[0] + u[0] * 18, Q0[1] + u[1] * 18];
        s += `<path d="${rutaPx([x0, x1], false)}" fill="none" stroke="currentColor" stroke-opacity="0.09" stroke-width="22"/>`;
      }
      s += `<path d="${rutaPx([A, B, C].map(x => g.S(x)))}" fill="currentColor" fill-opacity="0.07"/>`;
      const m = moto(g);
      if (m) s += `<g data-objeto="mototaxi" data-prueba="si"><path d="${rutaPx(m.cuerpo)}" fill="var(--card)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
        + `<path d="${rutaPx(m.techo)}" fill="currentColor" fill-opacity="0.3"/><path d="${rutaPx(m.rueda)}" fill="currentColor"/></g>`;
      return s;
    };
    const extra = g => { const m = moto(g); return { lineas: m ? bordes(m.cuerpo) : [] }; };
    if (d.examen) return { fig };
    return { fig, deco, extra };
  }

  // El compás abierto sobre la hoja (idea 3). Afirmación: las dos patas miden lo mismo, y los ángulos que forman con la
  // raya entre sus puntas también. Fidelidad: patas de L (cm) a escala y abertura t en la bisagra A.
  //   { t, L: 12, angulos: { A, B, C }, raya: { texto } | false, patas: { texto } (la medida, junto a AC), llaves: false,
  //     vista, alto }
  function compas(d) {
    const t = d.t, L = d.L || 12, A = [0, 0], B = pol(A, L, -90 - t / 2), C = pol(A, L, -90 + t / 2), al = (180 - t) / 2, AN = d.angulos || {};
    const puntos = [pt('A', A, { rotulo: 'A', lado: 150, sinPunto: true }), pt('B', B, { rotulo: 'B', lado: -90 - t / 2, sinPunto: true }), pt('C', C, { rotulo: 'C', lado: -90 + t / 2, sinPunto: true })];
    const segmentos = [{ de: 'A', a: 'B', color: 'o', grosor: 'variable' }, { de: 'A', a: 'C', color: 'o', grosor: 'variable' }];
    if (d.raya !== false) segmentos.push({ de: 'B', a: 'C' });
    const AN2 = { A: AN.A === null ? null : Object.assign({ radio: 30, marcas: 1 }, AN.A || {}), B: AN.B === null ? null : Object.assign({ marcas: 2 }, AN.B || {}), C: AN.C === null ? null : Object.assign({ marcas: 2 }, AN.C || {}) };
    const angs = interiores(AN2, { A: t, B: al, C: al }, { d });
    const fig = { alt: d.alt || `Un compás abierto ${Kit.formatear(t, 1)}° sobre la hoja: sus dos patas miden ${Kit.formatear(L, 1)} cm y la raya entre sus puntas mide ${Kit.formatear(2 * L * Math.sin(t / 2 * RAD), 1)} cm.`,
      vista: d.vista || { x: [-9.2, 9.2], y: [-13.5, 2.6] }, alto: d.alto || 262, puntos, segmentos, angulos: angs };
    const datos = Object.assign({}, d);
    // La raya y las patas: rótulos de lado (comunes); las marcas de igualdad de las patas, sobre llaves.
    const extraLados = [];
    if (d.raya && d.raya.texto) extraLados.push({ de: 'B', a: 'C', texto: d.raya.texto, ref: 'A', dist: 6 });
    if (d.patas && d.patas.texto) extraLados.push({ de: 'A', a: 'C', texto: d.patas.texto, color: 'o', dist: 20 });
    datos.ladosRot = (d.ladosRot || []).concat(extraLados);
    if (d.llaves !== false && !d.llaves) datos.llaves = [{ de: 'A', a: 'B', marcas: 1, color: 'o' }, { de: 'A', a: 'C', marcas: 1, color: 'o' }];
    const cabeza = g => {
      const s = g.s, a = g.S(A), x0 = a[0] - 0.42 * s, x1 = a[0] + 0.42 * s, y0 = a[1] - 2.2 * s, y1 = a[1] - 0.45 * s;
      return { mango: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], eje: circuloPs(a, 0.42 * s, 10) };
    };
    const deco = g => {
      const p0 = g.S([-9, -9.6]), p1 = g.S([9, -13.3]);
      let s = `<rect x="${n(p0[0])}" y="${n(p0[1])}" width="${n(p1[0] - p0[0])}" height="${n(p1[1] - p0[1])}" rx="3" fill="currentColor" fill-opacity="0.06"/>`;
      const k = cabeza(g);
      s += `<path d="${rutaPx(k.mango)}" fill="var(--card)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
      for (let i = 1; i < 5; i++) { const y = k.mango[0][1] + (k.mango[2][1] - k.mango[0][1]) * i / 5; s += `<line x1="${n(k.mango[0][0] + 1.5)}" y1="${n(y)}" x2="${n(k.mango[1][0] - 1.5)}" y2="${n(y)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.5"/>`; }
      // La aguja en B y la mina del lápiz en C: la punta de cada pata, más oscura.
      for (const [P, w] of [[B, 1.6], [C, 3]]) {
        const p = g.S(P), q = g.S(mas2(P, unidad(P, A), 1.1)), u = unidad(p, q), nv = [-u[1], u[0]];
        s += `<path d="${rutaPx([p, [q[0] + nv[0] * w, q[1] + nv[1] * w], [q[0] - nv[0] * w, q[1] - nv[1] * w]])}" fill="currentColor"/>`;
      }
      return s;
    };
    const encima = g => `<path d="${rutaPx(cabeza(g).eje)}" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/>`;
    const extra = g => { const k = cabeza(g); return { svg: encima(g), lineas: bordes(k.mango).concat(bordes(k.eje)) }; };
    return { fig: masFig(d, fig), deco, extra, datos };
  }

  // La lámpara de escritorio de brazo articulado, de costado (idea 4). Afirmación: la cabeza nunca llega más lejos de la
  // base que los dos brazos estirados en línea, ni más cerca que los dos doblados uno sobre otro. Fidelidad: brazos de
  // CB y BA (cm) a escala; el brazo de abajo sube con inclinación fija (inc) y el codo abre g.
  //   { g, CB: 40, BA: 25, inc: 65, angulos: { B }, lados: { CB, BA, AC: { texto, color, dist, en } }, ac: false,
  //     extremos: corte (desde ahí, la cabeza cerrada del todo y estirada del todo, punteadas, con su AC),
  //     textoExtremos: [texto cerrado, texto estirado], vista, alto }
  function lampara(d) {
    const g0 = d.g, CB = d.CB || 40, BA = d.BA || 25, inc = d.inc || 65;
    const C = [0, 0], B = pol(C, CB, inc), A = pol(B, BA, inc + 180 + g0), dirA = inc + 180 + g0;
    const cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const ladoA = [dirA + 90, dirA - 90].map(t => ({ t, k: Math.cos(t * RAD) * (A[0] - cen[0]) + Math.sin(t * RAD) * (A[1] - cen[1]) })).sort((x, y) => y.k - x.k)[0].t;
    // La letra A va a un costado de la cabeza, un poco más lejos que las otras: la pantalla sigue de largo después de A.
        const puntos = [pt('C', C, { rotulo: 'C', lado: 135, sinPunto: true }), pt('B', B, { rotulo: 'B', lado: inc + g0 / 2, sinPunto: true }), pt('A', A)];
    const segmentos = [{ de: 'C', a: 'B', color: 'o', grosor: 'variable' }, { de: 'B', a: 'A', color: 'i', grosor: 'variable' }];
    if (d.ac !== false) segmentos.push({ de: 'C', a: 'A', discontinua: true });
    const angs = [];
    const xb = (d.angulos || {}).B;
    if (xb !== null) angs.push(ang('B', 'C', 'A', { radio: (xb && xb.radio) || 20, holgura: 6, marcas: 1, mide: g0, color: colorSinDato(d, xb, 'h'), texto: xb && xb.texto, desde: (xb && xb.desde) || 0 }));
    const ps = [A, B, C];
    if (d.extremos !== undefined) {
      const A0 = pol(C, CB - BA, inc), A1 = pol(C, CB + BA, inc);
      puntos.push(pt('A0', A0, { hueco: true, color: 'i', desde: d.extremos }), pt('A1', A1, { hueco: true, color: 'i', desde: d.extremos }));
      segmentos.push({ de: 'B', a: 'A0', color: 'i', discontinua: true, grosor: 'fino', desde: d.extremos }, { de: 'B', a: 'A1', color: 'i', discontinua: true, grosor: 'fino', desde: d.extremos });
      ps.push(A1);
    }
    const fig = masFig(d, { alt: d.alt || `Una lámpara de escritorio de costado: el brazo de abajo, CB, mide ${Kit.formatear(CB, 1)} cm; el de arriba, BA, ${Kit.formatear(BA, 1)} cm; el codo B abre ${Kit.formatear(g0, 1)}° y AC une la base con la cabeza${d.extremos !== undefined ? '. Punteadas, la cabeza con el codo cerrado del todo y estirado del todo' : ''}.`,
      vista: d.vista || { x: [-9.5, 47.5], y: [-5.5, 67.5] }, alto: d.alto || 262, puntos, segmentos, angulos: angs });
    const datos = Object.assign({}, d), lados = d.lados || {}, lr = [];
    if (lados.CB) lr.push(Object.assign({ de: 'C', a: 'B', color: 'o', ref: 'A' }, lados.CB));
    if (lados.BA) lr.push(Object.assign({ de: 'B', a: 'A', color: 'i', ref: 'C' }, lados.BA));
    if (lados.AC) lr.push(Object.assign({ de: 'C', a: 'A', ref: 'B' }, lados.AC));
    datos.ladosRot = (d.ladosRot || []).concat(lr);
    datos.libres = (d.libres || []).concat([{ en: 'A', dir: ladoA, dist: 10, texto: 'A' }]);
    if (d.extremos !== undefined && d.textoExtremos) {
      // En turquesa, como el punto hueco y la línea punteada de la cabeza: en tinta, «AC = 15 cm» junto al brazo naranja
      // se leía como la medida del brazo (lector en frío de Triángulos, ronda 2).
      datos.libres = datos.libres.concat([{ en: 'A0', dir: d.ac === false ? inc - 90 : inc + 90, dist: 12, texto: d.textoExtremos[0], color: 'i', desde: d.extremos },
        { en: 'A1', dir: inc + 90, dist: 12, texto: d.textoExtremos[1], color: 'i', desde: d.extremos }]);
    }
    const piezas = g => {
      const s = g.s, cab = g.S(A), w = [Math.cos(dirA * RAD), -Math.sin(dirA * RAD)], nn = [-w[1], w[0]];
      const z = (k, e) => [cab[0] + w[0] * k * s + nn[0] * e * s, cab[1] + w[1] * k * s + nn[1] * e * s];
      const pantalla = [z(0.6, -1.3), z(0.6, 1.3), z(6.4, 4.4), z(6.4, -4.4)];
      const c = g.S(C), base = [[c[0] - 4.2 * s, c[1] + 2.4 * s], [c[0] - 2.2 * s, c[1]], [c[0] + 2.2 * s, c[1]], [c[0] + 4.2 * s, c[1] + 2.4 * s]];
      return { pantalla, base, codo: circuloPs(g.S(B), 4, 10), pie: circuloPs(c, 3.2, 10) };
    };
    const deco = g => {
      const c = g.S(C), y0 = c[1] + 2.4 * g.s;
      let s = `<rect x="8" y="${n(y0)}" width="${W - 16}" height="${n(Math.max(0, g.alto - 8 - y0))}" fill="currentColor" fill-opacity="0.08"/>`;
      const k = piezas(g);
      s += `<path d="${rutaPx(k.base)}" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
      return s;
    };
    const extra = g => {
      const k = piezas(g);
      const svg = `<g data-objeto="lampara" data-prueba="si"><path d="${rutaPx(k.pantalla)}" fill="var(--card)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`
        + `<path d="${rutaPx(k.codo)}" fill="var(--card)" stroke="currentColor" stroke-width="1.6"/><path d="${rutaPx(k.pie)}" fill="var(--card)" stroke="currentColor" stroke-width="1.6"/></g>`;
      return { svg, lineas: bordes(k.pantalla).concat(bordes(k.base, false), bordes(k.codo), bordes(k.pie)) };
    };
    return { fig, deco, extra, datos };
  }

  // El caserío junto a la carretera recta con dos paraderos (como mapa, idea 5). Afirmación: cada camino recto del
  // caserío a la carretera se reconoce por lo que cumple, no por cómo luce: la altura llega formando 90°, la mediana al
  // punto medio del tramo BC y la bisectriz parte el ángulo en A. Fidelidad: los km a escala; el pie de la bisectriz
  // parte BC en la razón de AB y AC (se calcula aquí; la teoría no lo enseña).
  //   { ax, ay, BC: 6, lineas: { h, m, b, z: { color, desde, hasta, solida } }, angulos (interiores: A, B, C),
  //     llavesMedia: false, letras: { A: 'A', B: 'B', C: 'C', H: 'H', M: 'M', F: 'F' }, vista, alto }
  function caserio(d) {
    const ax = d.ax, ay = d.ay, Lc = d.BC || 6, A = [ax, ay], B = [0, 0], C = [Lc, 0];
    const lb = Math.hypot(ax - Lc, ay), lc = Math.hypot(ax, ay), H = [ax, 0], Mm = [Lc / 2, 0], F = [Lc * lc / (lb + lc), 0];
    const Li = d.lineas || {}, nom = Object.assign({ A: 'A', B: 'B', C: 'C', H: 'H', M: 'M', F: 'F' }, d.letras || {});
    const Z = [Lc / 2, Math.max(ay, 1) + 0.7];
    const puntos = [pt('A', A, { rotulo: nom.A, lado: 0, sinPunto: true }), pt('B', B), pt('C', C), pt('H', H), pt('M', Mm), pt('F', F), pt('Z', Z), pt('Bi', [-50, 0]), pt('Bd', [50, 0])];
    const segmentos = [{ de: 'Bi', a: 'Bd', recta: true, grosor: 'fino' }, { de: 'A', a: 'B' }, { de: 'C', a: 'A' }, { de: 'B', a: 'C' }];
    const angs = interiores(d.angulos || {}, { A: angU(A, B, C), B: angU(B, C, A), C: angU(C, A, B) }, { solo: true, d });
    const cuadrito = (en, a2, de2, l) => ang(en, de2, a2, { radio: 12, mide: 90, color: l.color, desde: l.desde || 0, hasta: l.hasta });
    if (Li.h) {
      const l = Li.h, fuera = ax < -1e-9 || ax > Lc + 1e-9;
      segmentos.push(Object.assign({ de: 'A', a: 'H', color: l.color, grosor: 'variable', desde: l.desde || 0 }, l.hasta !== undefined ? { hasta: l.hasta } : {}));
      if (fuera) segmentos.push({ de: ax < 0 ? 'B' : 'C', a: 'H', discontinua: true, grosor: 'fino', desde: l.desde || 0 });
      if (Math.abs(ay) > 1e-9) angs.push(cuadrito('H', 'A', ax < Lc / 2 ? 'C' : 'B', l));
    }
    if (Li.m) segmentos.push(Object.assign({ de: 'A', a: 'M', color: Li.m.color, grosor: 'variable', desde: Li.m.desde || 0 }, Li.m.hasta !== undefined ? { hasta: Li.m.hasta } : {}));
    if (Li.b) {
      const l = Li.b;
      segmentos.push(Object.assign({ de: 'A', a: 'F', color: l.color, grosor: 'variable', desde: l.desde || 0 }, l.hasta !== undefined ? { hasta: l.hasta } : {}));
      const m = angU(A, B, C) / 2;
      // arcos: el color de los dos arcos (si no, el de la línea); texto1 y texto2, sus rótulos (las mitades con x).
      const ca = l.arcos !== undefined ? l.arcos : l.color;
      angs.push(ang('A', 'B', 'F', { radio: l.radio || 30, rayita: 1, mide: m, color: ca, texto: l.texto1, desde: l.desde || 0, hasta: l.hasta }), ang('A', 'F', 'C', { radio: l.radio || 30, rayita: 1, mide: m, color: ca, texto: l.texto2, desde: l.desde || 0, hasta: l.hasta }));
    }
    if (Li.z) {
      const l = Li.z;
      segmentos.push(Object.assign({ de: 'M', a: 'Z', color: l.color, discontinua: !l.solida, desde: l.desde || 0 }, l.hasta !== undefined ? { hasta: l.hasta } : {}));
      angs.push(cuadrito('M', 'Z', 'C', l));
    }
    const fig = acomodarLetras(masFig(d, { alt: d.alt || `${d.examen ? 'Un triángulo con el lado BC' : `Un caserío A junto a una carretera recta con los paraderos B y C, a ${Kit.formatear(Lc, 1)} km uno del otro`}${Li.h ? '; la altura llega a la carretera formando 90°' : ''}${Li.m ? '; la mediana llega al punto medio de BC' : ''}${Li.b ? '; la bisectriz parte el ángulo en A' : ''}${Li.z ? '; la mediatriz de BC pasa por su punto medio' : ''}.`,
      vista: d.vista || { x: [-3.1, 7.6], y: [-1.95, 5.0] }, alto: d.alto || 262, puntos, segmentos, angulos: angs }), ['A'], { A: d.examen ? [] : [150, 165] });
    const datos = Object.assign({}, d);
    // Las mitades de BC (mediana o mediatriz): la misma rayita sobre una llave, debajo de las letras.
    if (d.llavesMedia !== false && (Li.m || Li.z)) {
      const l = Li.m || Li.z, c = Li.m ? Li.m.color : undefined;
      datos.llaves = (d.llaves || []).concat([{ de: 'B', a: 'M', marcas: 1, color: c, ref: 'A', dist: 38, desde: l.desde || 0, hasta: l.hasta }, { de: 'M', a: 'C', marcas: 1, color: c, ref: 'A', dist: 38, desde: l.desde || 0, hasta: l.hasta }]);
    }
    // Las casas del caserío (dibujo de prueba), encima de A.
    const casas = g => {
      const a = g.S(A), out = [];
      for (const [dx, dy, k] of [[-26, -6, 1], [-16, -22, 0.9], [-38, -22, 0.8]]) {
        const x = a[0] + dx, y = a[1] + dy, w = 9 * k, h = 7 * k;
        out.push([[x - w, y], [x - w, y - h], [x, y - h - 6 * k], [x + w, y - h], [x + w, y]]);
      }
      return out;
    };
    // Las letras de los paraderos y de los pies, debajo de la carretera: las que caen juntas se reparten, y las que caen
    // en el mismo punto van juntas («H = M = F»).
    const letrasPie = (g, corte) => {
      const ids = ['B', 'C'].concat(Li.h && ve(Li.h, corte) ? ['H'] : [], (Li.m && ve(Li.m, corte)) || (Li.z && ve(Li.z, corte)) ? ['M'] : [], Li.b && ve(Li.b, corte) ? ['F'] : []);
      const es = ids.map(id => ({ id, x: g.S(id)[0] })).sort((p, q) => p.x - q.x || ids.indexOf(p.id) - ids.indexOf(q.id));
      const grupos = [];
      for (const e of es) { const u = grupos[grupos.length - 1]; if (u && Math.abs(e.x - u[u.length - 1].x) < 0.5) u.push(e); else grupos.push([e]); }
      const y = g.S(B)[1] + 15, out = [];
      for (const gr of grupos) { const ts = gr.map(e => nom[e.id]).filter(Boolean); if (ts.length) out.push({ x: gr[0].x, texto: ts.join(' = ') }); }
      // Repartir: si dos cajas se tocan, se separan desde el medio.
      for (let k = 0; k < 20; k++) {
        let movio = false;
        for (let i = 0; i + 1 < out.length; i++) {
          const wa = T.ancho(out[i].texto, TAM, 700), wb = T.ancho(out[i + 1].texto, TAM, 700), falta = (wa + wb) / 2 + 5 - (out[i + 1].x - out[i].x);
          if (falta > 0) { out[i].x -= falta / 2; out[i + 1].x += falta / 2; movio = true; }
        }
        if (!movio) break;
      }
      return out.map(o => rotuloEn(o.x, y + ALTO_T / 2 - 4, o.texto));
    };
    const deco = g => {
      const y0 = g.S(B)[1];
      let s = `<rect x="8" y="${n(y0)}" width="${W - 16}" height="22" fill="currentColor" fill-opacity="0.1"/>`;
      return s;
    };
    const extra = (g, corte) => {
      const cs = d.examen ? [] : casas(g), ls = letrasPie(g, corte);
      const svg = (cs.length ? `<g data-objeto="caserio" data-prueba="si">${cs.map(p => `<path d="${rutaPx(p)}" fill="var(--card)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`).join('')}</g>` : '') + ls.map(r => r.svg).join('');
      return { svg, cajas: ls.map(r => r.caja), lineas: cs.flatMap(p => bordes(p)) };
    };
    return { fig, deco: d.examen ? undefined : deco, extra, datos };
  }

  // El parque triangular con dos caminos que se cruzan en la pileta (idea 6). Afirmación: el ángulo donde se cruzan las
  // bisectrices de B y C solo depende del ángulo A. Fidelidad: base BC de 6 y A de los ángulos b y c, a escala; I es el
  // cruce de las bisectrices interiores; E, el de la interior de B con la exterior de C (la que parte ∠ACD).
  //   { b, c, angulos: { A, B, C }, I: corte | false, E: corte (desde ahí, la exterior de C, D y E), mitades: { B, C, Ce },
  //     BIC: { texto, color, desde }, BEC: { texto, color, desde }, ICE: { texto, color, desde }, pileta: false,
  //     Q: corte (desde ahí, las bisectrices exteriores de B y de C, en turquesa, que se cortan en Q debajo de BC, con la
  //     prolongación de AB más allá de B), BQC: { texto, color, desde }, vista, alto }
  function parque(d) {
    const b = d.b, c = d.c, a = 180 - b - c, { A, B, C } = vertices(b, c);
    const la = TRI_L, lb = Math.hypot(A[0] - C[0], A[1] - C[1]), lc = Math.hypot(A[0], A[1]), s = la + lb + lc;
    const I = [(la * A[0] + lb * B[0] + lc * C[0]) / s, (la * A[1] + lb * B[1] + lc * C[1]) / s];
    const conE = d.E !== undefined && d.E !== false, kE = conE ? d.E : 0, kI = d.I === undefined ? 0 : d.I;
    const D = [C[0] + 2.4, 0], dirE = pol([0, 0], 1, (180 - c) / 2);
    const E = conE ? GF().util.corte(B, I, C, mas2(C, dirE, 1)) : null;
    const MI = d.mitades || { B: true, C: true };
    const puntos = [pt('A', A, { rotulo: 'A', lado: (b - c) / 2 + 90, sinPunto: true }), pt('B', B, { rotulo: 'B', lado: b / 2 + 180, sinPunto: true }), pt('C', C, { rotulo: 'C', lado: conE ? -90 : -c / 2, sinPunto: true })];
    const vI = d.I !== false;
    // La letra I va junto al camino que llega de B, del lado de A (lejos de la línea AI, donde baja el rótulo de A).
    const dirIB = Math.atan2(B[1] - I[1], B[0] - I[0]) / RAD, dirIA = Math.atan2(A[1] - I[1], A[0] - I[0]) / RAD;
    if (vI) puntos.push(pt('I', I, { rotulo: 'I', lado: dirIB - 62, sinPunto: true, desde: kI }));
    const segmentos = [{ de: 'A', a: 'B' }, { de: 'B', a: 'C' }, { de: 'C', a: 'A' }];
    if (vI) segmentos.push({ de: 'B', a: 'I', color: 'h', desde: kI }, { de: 'C', a: 'I', color: 'h', desde: kI });
    const angs = interiores(d.angulos || { A: {} }, { A: a, B: b, C: c }, { solo: true, d });
    const k = (x, def) => (x && x.desde !== undefined ? x.desde : def);
    if (vI && MI.B) angs.push(ang('B', 'C', 'I', { radio: 32, rayita: 1, mide: b / 2, color: 'h', desde: kI }), ang('B', 'I', 'A', { radio: 32, rayita: 1, mide: b / 2, color: 'h', desde: kI }));
    if (vI && MI.C) angs.push(ang('C', 'I', 'B', { radio: 28, rayita: 2, mide: c / 2, color: 'h', desde: kI }), ang('C', 'A', 'I', { radio: 28, rayita: 2, mide: c / 2, color: 'h', desde: kI }));
    if (vI && d.BIC) angs.push(ang('I', 'B', 'C', { radio: 12, holgura: 4, mide: 90 + a / 2, color: d.BIC.color, texto: d.BIC.texto, desde: k(d.BIC, kI) }));
    if (conE) {
      puntos.push(pt('D', D, { rotulo: 'D', lado: -90, sinPunto: true, desde: kE }), pt('E', E, { rotulo: 'E', lado: 30, sinPunto: true, desde: kE }));
      segmentos.push({ de: 'C', a: 'D', discontinua: true, grosor: 'fino', desde: kE }, { de: 'I', a: 'E', color: 'h', desde: kE }, { de: 'C', a: 'E', color: 'i', desde: kE });
      if (!vI) segmentos.push({ de: 'B', a: 'E', color: 'h', desde: kE });
      if (MI.Ce) angs.push(ang('C', 'D', 'E', { radio: 30, rayita: 3, mide: (180 - c) / 2, color: 'i', desde: kE }), ang('C', 'E', 'A', { radio: 30, rayita: 3, mide: (180 - c) / 2, color: 'i', desde: kE }));
      if (!vI && MI.B) angs.push(ang('B', 'C', 'E', { radio: 32, rayita: 1, mide: b / 2, color: 'h', desde: kE }), ang('B', 'E', 'A', { radio: 32, rayita: 1, mide: b / 2, color: 'h', desde: kE }));
      if (d.BEC) angs.push(ang('E', 'B', 'C', { radio: 24, holgura: 6, mide: a / 2, color: d.BEC.color, texto: d.BEC.texto, desde: k(d.BEC, kE) }));
      if (d.ICE && vI) angs.push(ang('C', 'I', 'E', { radio: 14, mide: 90, color: d.ICE.color, texto: d.ICE.texto, desde: k(d.ICE, kE), arcoRecto: d.ICE.arcoRecto }));
    }
    // Q: el cruce de las dos bisectrices exteriores, de B y de C (la de C sigue la recta de CE, del otro lado de C).
    const conQ = d.Q !== undefined && d.Q !== false, kQ = conQ ? d.Q : 0;
    const Q = conQ ? GF().util.corte(B, pol(B, 1, b / 2 - 90), C, pol(C, 1, -90 - c / 2)) : null, Fq = conQ ? mas2(B, unidad(A, B), 2.0) : null;
    if (conQ) {
      puntos.push(pt('Q', Q, { rotulo: 'Q', lado: -90, sinPunto: true, desde: kQ }), pt('Fq', Fq, { sinPunto: true, desde: kQ }));
      segmentos.push({ de: 'B', a: 'Fq', discontinua: true, grosor: 'fino', desde: kQ }, { de: 'B', a: 'Q', color: 'i', desde: kQ }, { de: 'C', a: 'Q', color: 'i', desde: kQ });
      if (d.BQC) angs.push(ang('Q', 'B', 'C', { radio: 20, holgura: 6, mide: 90 - a / 2, color: d.BQC.color, texto: d.BQC.texto, desde: k(d.BQC, kQ) }));
    }
    const ps = [A, B, C].concat(conE ? [D, E] : [], conQ ? [Q, Fq] : []);
    const fig = acomodarLetras(masFig(d, { alt: d.alt || `${d.examen ? 'Un triángulo' : 'Un parque triangular'} con ${Kit.formatear(a, 1)}° en A, ${Kit.formatear(b, 1)}° en B y ${Kit.formatear(c, 1)}° en C; ${d.examen ? 'las bisectrices de B y C se cortan en I' : 'los caminos que parten B y C en mitades iguales se cruzan en la pileta I'}${conE ? `; ${d.examen ? 'la bisectriz' : 'el camino'} que parte el ángulo exterior en C cruza ${d.examen ? 'a la de B' : 'al de B'} en E` : ''}${conQ ? '; las bisectrices exteriores de B y de C se cortan en Q, debajo de BC' : ''}.`,
      vista: d.vista || vistaDe(ps, 1.0, 1.05), alto: d.alto || 262, puntos, segmentos, angulos: angs }), ['A', 'B', 'C'].concat(conE ? ['D', 'E'] : [], conQ ? ['Q'] : []));
    const pileta = g => (vI && d.pileta !== false ? circuloPs(g.S(I), 4.5, 12) : null);
    const deco = g => {
      let s = `<path d="${rutaPx([A, B, C].map(x => g.S(x)))}" fill="currentColor" fill-opacity="0.08"/>`;
      return s;
    };
    const extra = (g, corte) => {
      const p = pileta(g);
      if (!p || corte < kI) return {};
      const q = g.S(I);
      if (d.examen) return {};
      return { svg: `<g data-objeto="pileta" data-prueba="si"><path d="${rutaPx(p)}" fill="var(--card)" stroke="currentColor" stroke-width="1.6"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="1.6" fill="currentColor" fill-opacity="0.45"/></g>`, lineas: bordes(p) };
    };
    return { fig, deco: d.examen ? undefined : deco, extra };
  }

  // Los ángulos de una escena, listos para dibujar: (1) el rótulo de un ángulo que tiene otros rayos adentro (∠AOC con
  // OB en medio) va en el hueco más ancho entre esos rayos, no sobre OB; (2) un arco que contiene a otros ángulos del
  // mismo vértice pasa por fuera de sus rótulos; (3) en un ángulo chico, el arco crece hasta su rótulo (conArco). Se
  // trabaja del ángulo más chico al más grande.
  // ---------- Congruencia (19 nov, etapa 5): el armazón ----------
  // Un armado de vigas o de varillas, a escala (dibujo de prueba): el tijeral que se arma en el piso del taller sobre la
  // silueta del modelo marcada con tiza (Congruencia, idea 1) y la cometa de varillas y papel. Afirmación: copiar un
  // triángulo es armar otro que calce sobre el primero; con las tres medidas bien elegidas, las vigas caen en un solo
  // lugar. Fidelidad: la figura (puntos, trazos, arcos y ángulos) la arma la teoría con geo-figura, a escala; esta escena
  // solo pone el objeto debajo, y sus tablas son obstáculo para los rótulos.
  //   { objeto: 'armazon', tipo: 'taller' | 'cometa', figura: <datos de geo-figura>,
  //     vigas: [{ de, a, desde, hasta }],              una tabla bajo ese trazo (de y a: ids de la figura o [x, y])
  //     silueta: { puntos: [id | [x, y], …], desde, hasta } | [{…}, …],   la silueta del modelo: un relleno tenue, sin borde
  //     papel: [id, …],                                (cometa) el papel entre las varillas
  //     cola: id,                                      (cometa) la punta de donde cuelga la cola
  //     pernos: [id, …] }                              un perno en esas puntas
  //   y lo común: llaves, ladosRot, libres (comunes).
  //   Fase 3 de Congruencia (19 nov): más tipos sobre la misma figura. 'costura' (banderines de tela sobre la mesa de
  //   costura: papel con una lista de piezas), 'mapa' (casas: [id] en los caseríos y pozo: id), 'escalera' (muros:
  //   [{ de, a, lado: 1 | -1 }], la pared y el piso rayados de un lado, y escalera: { de, a }, dos largueros con
  //   peldaños) y 'escuadras' (escuadras: [{ puntos, desde, hasta }], la escuadra de plástico con su hueco). Los bordes
  //   de casas, pozo, muros y escalera son obstáculo para los rótulos de los ángulos.
  function armazon(d) {
    const f0 = d.figura || { puntos: [] }, cometa = d.tipo === 'cometa', HW = cometa ? 2.4 : 4.5;
    const fondo = !cometa && d.tipo !== 'escalera' && d.tipo !== 'escuadras';
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || (cometa ? 'Una cometa de varillas y papel, vista de frente.' : 'Las vigas de un tijeral sobre el piso del taller.') });
    const tabla = (g, v) => {
      const P0 = g.S(v.de), Q0 = g.S(v.a);
      if (!P0 || !Q0) return null;
      const u = unidad(P0, Q0), nn = [-u[1], u[0]], e = cometa ? 0 : 3;
      const z = (o, k, w) => [o[0] + u[0] * k + nn[0] * w, o[1] + u[1] * k + nn[1] * w];
      return { ps: [z(P0, -e, -HW), z(Q0, e, -HW), z(Q0, e, HW), z(P0, -e, HW)], veta: [z(P0, 2, 0), z(Q0, -2, 0)] };
    };
    const vigas = (g, corte) => (d.vigas || []).filter(v => ve(v, corte)).map(v => tabla(g, v)).filter(Boolean);
    const deco = (g, corte) => {
      let s = '';
      if (fondo) s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.04"/>`;
      for (const e of (d.escuadras || []).filter(x => ve(x, corte))) {
        const ps = e.puntos.map(q => g.S(q)), c = [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
        s += `<path d="${rutaPx(ps)}" fill="currentColor" fill-opacity="0.10"/>`;
        s += `<path d="${rutaPx(ps.map(p => [c[0] + (p[0] - c[0]) * 0.2, c[1] + (p[1] - c[1]) * 0.2]))}" fill="var(--card)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>`;
      }
      for (const m of d.muros || []) {
        const p = g.S(m.de), q = g.S(m.a);
        if (!p || !q) continue;
        const u = unidad(p, q), nn = [-u[1] * (m.lado || 1), u[0] * (m.lado || 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        let h = '';
        for (let k = 4; k < L - 2; k += 8) { const x0 = p[0] + u[0] * k, y0 = p[1] + u[1] * k; h += `M${n(x0)} ${n(y0)}L${n(x0 + (nn[0] - u[0]) * 5)} ${n(y0 + (nn[1] - u[1]) * 5)}`; }
        s += `<path d="${h}" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`;
      }
      for (const sl of [].concat(d.silueta || [])) {
        if (!ve(sl, corte)) continue;
        s += `<path d="${rutaPx(sl.puntos.map(q => g.S(q)))}" fill="currentColor" fill-opacity="0.15"/>`;
      }
      if (d.papel) for (const pz of Array.isArray(d.papel[0]) ? d.papel : [d.papel]) s += `<path d="${rutaPx(pz.map(q => g.S(q)))}" fill="currentColor" fill-opacity="${d.tipo === 'costura' ? 0.12 : 0.08}"/>`;
      if (d.cola !== undefined) {
        // La cola de la cometa: una cinta que cuelga en zigzag suave, con dos lazos.
        const c = g.S(d.cola), k = Math.min(1, (g.alto - 10 - c[1]) / 40), pts = [c, [c[0] + 7, c[1] + 10 * k], [c[0] - 4, c[1] + 20 * k], [c[0] + 6, c[1] + 30 * k], [c[0] + 1, c[1] + 38 * k]];
        s += `<path d="${rutaPx(pts, false)}" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      for (const t of vigas(g, corte)) {
        s += `<path d="${rutaPx(t.ps)}" fill="var(--card)" stroke="currentColor" stroke-width="${cometa ? 1 : 1.5}" stroke-linejoin="round"/>`;
        if (!cometa) s += `<path d="${rutaPx(t.veta, false)}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>`;
      }
      return s;
    };
    const extra = (g, corte) => {
      let svg = '';
      for (const id of d.pernos || []) {
        const q = (fig.puntos || []).find(x => x.id === id);
        if (!q || !ve(q, corte)) continue;
        const c = g.S(id);
        svg += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="2.6" fill="var(--card)" stroke="currentColor" stroke-width="1.4"/>`;
      }
      const lineas = vigas(g, corte).flatMap(t => bordes(t.ps));
      for (const m of d.muros || []) { const p = g.S(m.de), q = g.S(m.a); if (p && q) lineas.push([p, q]); }
      for (const id of d.casas || []) {
        const q = (fig.puntos || []).find(x => x.id === id);
        if (!q || !ve(q, corte)) continue;
        const c = g.S(id), ps = [[c[0] - 6, c[1] + 5], [c[0] + 6, c[1] + 5], [c[0] + 6, c[1] - 2], [c[0], c[1] - 7], [c[0] - 6, c[1] - 2]];
        svg += `<path d="${rutaPx(ps)}" fill="var(--card)" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
        lineas.push(...bordes(ps));
      }
      if (d.pozo !== undefined) {
        const q = (fig.puntos || []).find(x => x.id === d.pozo);
        if (q && ve(q, corte)) {
          const c = g.S(d.pozo);
          svg += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="6.5" fill="var(--card)" stroke="currentColor" stroke-width="1.4"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="3" fill="currentColor" fill-opacity="0.35"/>`;
          lineas.push([[c[0] - 6.5, c[1] - 6.5], [c[0] + 6.5, c[1] - 6.5]], [[c[0] + 6.5, c[1] - 6.5], [c[0] + 6.5, c[1] + 6.5]], [[c[0] + 6.5, c[1] + 6.5], [c[0] - 6.5, c[1] + 6.5]], [[c[0] - 6.5, c[1] + 6.5], [c[0] - 6.5, c[1] - 6.5]]);
        }
      }
      if (d.escalera && ve(d.escalera, corte)) {
        const p = g.S(d.escalera.de), q = g.S(d.escalera.a);
        if (p && q) {
          const u = unidad(p, q), nn = [-u[1], u[0]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), z = (k, w) => [p[0] + u[0] * k + nn[0] * w, p[1] + u[1] * k + nn[1] * w];
          let h = `M${n(z(0, -4)[0])} ${n(z(0, -4)[1])}L${n(z(L, -4)[0])} ${n(z(L, -4)[1])}M${n(z(0, 4)[0])} ${n(z(0, 4)[1])}L${n(z(L, 4)[0])} ${n(z(L, 4)[1])}`;
          for (let k = 10; k < L - 4; k += 13) h += `M${n(z(k, -4)[0])} ${n(z(k, -4)[1])}L${n(z(k, 4)[0])} ${n(z(k, 4)[1])}`;
          svg = `<path d="${h}" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round"/>` + svg;
          lineas.push([z(0, -4), z(L, -4)], [z(0, 4), z(L, 4)]);
        }
      }
      return { svg, lineas };
    };
    return { fig, deco, extra };
  }

  // ---------- Polígonos y cuadriláteros (19 nov, etapa 6; bloque propio) ----------
  // Dibujos de prueba bajo una figura de geo-figura que arma la teoría (contenido/teoria/geometria/
  // poligonos-y-cuadrilateros.js). Afirmación: cada objeto es el polígono que se estudia: las esquinas del terreno, la
  // plaza que rodea el mototaxi, los clavos del geoplano y el corte del canal son los vértices y los lados de la figura.
  // Fidelidad: la figura (puntos, lados, arcos) va a escala de geo-figura; el objeto solo se pone debajo, y lo que dibuja
  // (estacas, clavos, el mototaxi, las rayas del suelo) es obstáculo para los rótulos.
  //   { objeto: 'parcela', tipo: 'terreno' | 'plaza' | 'geoplano' | 'canal', figura: <datos de geo-figura>,
  //     borde: [id, …],          el contorno del objeto, en orden (el terreno, la plaza, el corte del canal)
  //     estacas: [id, …],        (terreno) una estaca en esas esquinas
  //     mototaxi: { de, a, t },  (plaza) el mototaxi en la calle de → a, a esa fracción del camino, rumbo a «a»
  //     clavos: [id, …],         (geoplano) un clavo en esos puntos; el tablero redondo los rodea
  //     agua: [id, …],           (canal) la región del agua, por sus puntos; el suelo se raya por fuera de las paredes
  //     suelo: [id, id] }        (canal) los dos bordes de arriba: el suelo sigue a los lados, horizontal
  //   y lo común: llaves, ladosRot, libres (comunes).
  function parcela(d) {
    const f0 = d.figura || { puntos: [] }, tipo = d.tipo || 'terreno';
    const ALT = { terreno: 'Un terreno visto desde arriba, con una estaca en cada esquina.', plaza: 'Una plaza vista desde arriba, rodeada de calles, y un mototaxi que da la vuelta.',
      geoplano: 'Un geoplano redondo: un tablero con clavos y ligas.', canal: 'El corte de un canal de riego, con el agua adentro.' };
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || ALT[tipo] });
    const ids = (fig.puntos || []).map(q => q.id);
    const S = (g, id) => g.S(id);
    const borde = g => (d.borde || []).map(id => S(g, id)).filter(Boolean);
    const centro = ps => (ps.length ? [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length] : [W / 2, 120]);
    const caja4 = (c, r) => [[[c[0] - r, c[1] - r], [c[0] + r, c[1] - r]], [[c[0] + r, c[1] - r], [c[0] + r, c[1] + r]], [[c[0] + r, c[1] + r], [c[0] - r, c[1] + r]], [[c[0] - r, c[1] + r], [c[0] - r, c[1] - r]]];
    // El mototaxi (como el de la plaza triangular), en la calle de → a, del lado de afuera de la plaza.
    const moto = g => {
      if (!d.mototaxi) return null;
      const m = d.mototaxi, p = S(g, m.de), q = S(g, m.a);
      if (!p || !q) return null;
      const t = m.t === undefined ? 0.5 : m.t, u = unidad(p, q), nv = normalFuera(p, q, centro(borde(g)));
      const c0 = [p[0] + (q[0] - p[0]) * t + nv[0] * 11, p[1] + (q[1] - p[1]) * t + nv[1] * 11];
      const z = (k, e) => [c0[0] + u[0] * k + nv[0] * e, c0[1] + u[1] * k + nv[1] * e];
      return { cuerpo: [z(-13, -6), z(3, -6), z(12, -3), z(14, 0), z(12, 3), z(3, 6), z(-13, 6), z(-15, 4), z(-15, -4)],
        techo: [z(-12, -4.2), z(1, -4.2), z(1, 4.2), z(-12, 4.2)], rueda: [z(8, -1.6), z(12, -1.6), z(12, 1.6), z(8, 1.6)] };
    };
    // Las rayas del suelo del canal: por fuera de cada pared y del fondo, y a los lados de la boca.
    const rayas = g => {
      if (tipo !== 'canal') return [];
      const b = borde(g), out = [], c = centro(b);
      // Solo las paredes (el primer y el último tramo del borde) y el suelo de los lados: el fondo lleva su medida debajo.
      for (let i = 0; i + 1 < b.length; i++) {
        if (i > 0 && i + 2 < b.length) continue;
        const p = b[i], q = b[i + 1], u = unidad(p, q), nv = normalFuera(p, q, c), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (let k = 5; k < L - 3; k += 9) { const x0 = [p[0] + u[0] * k, p[1] + u[1] * k]; out.push([x0, [x0[0] + (nv[0] - u[0]) * 6, x0[1] + (nv[1] - u[1]) * 6]]); }
      }
      if (b.length >= 2) {
        const A = b[0], D = b[b.length - 1];
        for (const [p, s] of [[A, -1], [D, 1]]) {
          const fin = s < 0 ? M + 4 : W - M - 4;
          out.push([p, [fin, p[1]]]);
          for (let x = p[0] + s * 6; s < 0 ? x > fin : x < fin; x += s * 9) out.push([[x, p[1]], [x - 5, p[1] + 6]]);
        }
      }
      // (Sin rayas bajo las letras de los puntos: una letra no cruza ningún trazo.)
      const cajas = letras(g, fig, Infinity, []).map(c => ({ x0: c.x0 - 6, x1: c.x1 + 6, y0: c.y0 - 6, y1: c.y1 + 6 }));
      return out.filter(([p, q]) => !cajas.some(c => tocaCaja(p, q, c)));
    };
    const deco = (g, corte) => {
      let s = '';
      const b = borde(g);
      if (tipo === 'terreno' || tipo === 'plaza') s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.04"/>`;
      if (tipo === 'plaza') for (let i = 0; i < b.length; i++) {
        const P0 = b[i], Q0 = b[(i + 1) % b.length], u = unidad(P0, Q0), x0 = [P0[0] - u[0] * 16, P0[1] - u[1] * 16], x1 = [Q0[0] + u[0] * 16, Q0[1] + u[1] * 16];
        s += `<path d="${rutaPx([x0, x1], false)}" fill="none" stroke="currentColor" stroke-opacity="0.08" stroke-width="20"/>`;
      }
      if (tipo === 'geoplano') {
        const cs = (d.clavos || []).map(id => S(g, id)).filter(Boolean), c = centro(cs), r = Math.max(...cs.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])), 20) + 16;
        s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.4"/>`;
      }
      if (b.length >= 3 && tipo !== 'canal') s += `<path d="${rutaPx(b)}" fill="currentColor" fill-opacity="${tipo === 'plaza' ? 0.08 : 0.07}"/>`;
      if (tipo === 'canal') {
        if (d.agua && d.agua.length >= 3) s += `<path d="${rutaPx(d.agua.map(id => S(g, id)).filter(Boolean))}" fill="currentColor" fill-opacity="0.12"/>`;
        s += rayas(g).map(([p, q]) => `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`).join('');
      }
      const m = moto(g);
      if (m) s += `<g data-objeto="mototaxi" data-prueba="si"><path d="${rutaPx(m.cuerpo)}" fill="var(--card)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
        + `<path d="${rutaPx(m.techo)}" fill="currentColor" fill-opacity="0.3"/><path d="${rutaPx(m.rueda)}" fill="currentColor"/></g>`;
      return s;
    };
    const extra = (g, corte) => {
      let svg = '';
      const lineas = [];
      for (const id of d.estacas || []) {
        const q = (fig.puntos || []).find(x => x.id === id);
        if (!q || !ve(q, corte)) continue;
        const c = S(g, id);
        svg += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="3.4" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
        lineas.push(...caja4(c, 3.4));
      }
      for (const id of d.clavos || []) {
        const q = (fig.puntos || []).find(x => x.id === id);
        if (!q || !ve(q, corte)) continue;
        const c = S(g, id);
        svg += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="3.2" fill="currentColor" fill-opacity="0.55"/>`;
        lineas.push(...caja4(c, 3.2));
      }
      const m = moto(g);
      if (m) lineas.push(...bordes(m.cuerpo));
      lineas.push(...rayas(g));
      return { svg, lineas };
    };
    return { fig: Object.assign(fig, { puntos: fig.puntos || [] }), deco, extra, ids };
  }

  // ---------- Circunferencia (19 nov, etapa 7; bloque propio) ----------
  // Objetos redondos (dibujos de prueba) bajo una figura de geo-figura que arma la teoría: el tanque echado con agua, la
  // bandeja con su plato, dos círculos de luz en el piso, la pileta de la plaza con sus faroles y su fotógrafo, la plaza
  // redonda con sus veredas, y «examen» (la figura sola). Afirmación: el borde del objeto es la circunferencia; la
  // superficie del agua, una vereda o un cordel son cuerdas; el piso y los bordes de la bandeja, tangentes. Fidelidad: la
  // figura (puntos, trazos, circunferencias, arcos y ángulos) va a escala de geo-figura; el objeto solo se pone debajo.
  //   { objeto: 'redondo', tipo: 'tanque' | 'bandeja' | 'luces' | 'pileta' | 'veredas' | 'examen', figura: <geo-figura>,
  //     piso: id,                   (tanque) el punto donde el tanque toca el piso: el piso se raya por debajo, de lado a lado
  //     cunas: [id, id],            (tanque) dos calzas en el piso, bajo esos puntos de la circunferencia
  //     bandeja: [id, …],           (bandeja) el contorno de la bandeja, en orden: un relleno tenue
  //     plato: { centro, r },       (bandeja) el plato: un relleno y su reborde (un anillo adentro del borde)
  //     luces: [{ centro, r }],     (luces) cada círculo de luz, relleno (donde se juntan, más claro)
  //     agua: { centro, r },        (pileta, veredas) el agua de la pileta o el pasto de la plaza: un relleno tenue
  //     faroles: [id, …],           (pileta) un farol en esos puntos
  //     persona: id,                (pileta) el fotógrafo en ese punto, del lado de afuera
  //     veredas: [[id, id], …] }    (veredas) una franja clara bajo esos tramos
  //   y lo común: llaves, ladosRot, libres (comunes). Lo nuevo de este bloque, solo en sus escenas: el contorno de cada
  //   circunferencia y de cada arco de la figura es obstáculo para los rótulos (las demás escenas no cambian).
  function redondo(d) {
    const f0 = d.figura || { puntos: [] }, tipo = d.tipo || 'examen';
    const ALT = { tanque: 'Un tanque de agua cilíndrico, echado en el piso y visto de frente.', bandeja: 'Una bandeja vista desde arriba, con un plato redondo adentro.',
      luces: 'Dos círculos de luz de linterna en el piso.', pileta: 'La pileta redonda de una plaza, vista desde arriba.', veredas: 'Una plaza redonda vista desde arriba, con veredas rectas.',
      examen: 'Una circunferencia con su figura.' };
    // La letra de un farol va un poco más lejos de su punto, para no tocar el disco del farol.
    const conFarol = new Set(d.faroles || []);
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || ALT[tipo] || ALT.examen,
      puntos: (f0.puntos || []).map(q => (conFarol.has(q.id) ? Object.assign({}, q, { lejos: Math.max(+q.lejos || 0, 4) }) : q)) });
    const ids = fig.puntos.map(q => q.id);
    const S = (g, id) => g.S(id);
    const caja4 = (c, r) => [[[c[0] - r, c[1] - r], [c[0] + r, c[1] - r]], [[c[0] + r, c[1] - r], [c[0] + r, c[1] + r]], [[c[0] + r, c[1] + r], [c[0] - r, c[1] + r]], [[c[0] - r, c[1] + r], [c[0] - r, c[1] - r]]];
    // Una circunferencia o un arco de la figura, como polígono de pantalla (de 48 lados la vuelta entera).
    const contorno = (g, c) => { const k = g.S(c.centro); if (!k) return []; const de = c.de === undefined ? 0 : c.de, a = c.a === undefined ? 360 : c.a, nn = Math.max(6, Math.ceil(Math.abs(a - de) / 7.5));
      return Array.from({ length: nn + 1 }, (_, i) => { const t = (de + (a - de) * i / nn) * RAD; return [k[0] + c.r * g.s * Math.cos(t), k[1] - c.r * g.s * Math.sin(t)]; }); };
    const circulo = (g, c, op, extra = '') => { const k = g.S(c.centro); return k ? `<circle cx="${n(k[0])}" cy="${n(k[1])}" r="${n(c.r * g.s)}" fill="currentColor" fill-opacity="${op}"${extra}/>` : ''; };
    // El farol (visto desde arriba): un disco con su pantalla; el fotógrafo: cabeza y hombros, del lado de afuera.
    const centroFig = g => { const cs = (fig.circulos || []).map(c => g.S(c.centro)).filter(Boolean); return cs.length ? cs[0] : [W / 2, g.alto / 2]; };
    const persona = g => {
      if (!d.persona) return null;
      const p = S(g, d.persona); if (!p) return null;
      const c = centroFig(g), L = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, u = [(p[0] - c[0]) / L, (p[1] - c[1]) / L], q = [p[0] + u[0] * 10 - u[1] * 21, p[1] + u[1] * 10 + u[0] * 21];   // afuera y de costado: la letra del punto va afuera
      return { q, u };
    };
    const deco = (g, corte) => {
      let s = '';
      if (tipo === 'pileta' || tipo === 'veredas') s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.04"/>`;
      if (d.agua) s += circulo(g, d.agua, tipo === 'pileta' ? 0.1 : 0.06);
      if (tipo === 'veredas') for (const [a, b] of d.veredas || []) {
        const p = S(g, a), q = S(g, b); if (!p || !q) continue;
        s += `<path d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="16" stroke-linecap="round"/>`;
      }
      if (tipo === 'luces') for (const l of d.luces || []) s += circulo(g, l, 0.1);
      if (tipo === 'bandeja') {
        const b = (d.bandeja || []).map(id => S(g, id)).filter(Boolean);
        if (b.length >= 3) s += `<path d="${rutaPx(b)}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.1" stroke-width="6" stroke-linejoin="round"/>`;
        if (d.plato) { s += circulo(g, d.plato, 0.08); const k = S(g, d.plato.centro); if (k) s += `<circle cx="${n(k[0])}" cy="${n(k[1])}" r="${n(d.plato.r * g.s * 0.72)}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="1.2"/>`; }
      }
      if (tipo === 'tanque') {
        const t = d.piso !== undefined ? S(g, d.piso) : null;
        if (t) {
          for (let x = M + 7; x < W - M - 6; x += 9) s += `<line x1="${n(x)}" y1="${n(t[1] + 2)}" x2="${n(x - 6)}" y2="${n(t[1] + 9)}" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`;
          for (const id of d.cunas || []) { const p = S(g, id); if (p) s += `<path d="${rutaPx([[p[0] - 9, t[1]], [p[0] - 5, p[1]], [p[0] + 5, p[1]], [p[0] + 9, t[1]]])}" fill="currentColor" fill-opacity="0.18"/>`; }
        }
      }
      const pr = persona(g);
      if (pr) s += `<g data-objeto="fotografo" data-prueba="si"><circle cx="${n(pr.q[0])}" cy="${n(pr.q[1])}" r="5" fill="var(--card)" stroke="currentColor" stroke-width="1.6"/>`
        + `<path d="${rutaPx([[pr.q[0] + pr.u[0] * 4 - pr.u[1] * 6, pr.q[1] + pr.u[1] * 4 + pr.u[0] * 6], [pr.q[0] + pr.u[0] * 8, pr.q[1] + pr.u[1] * 8], [pr.q[0] + pr.u[0] * 4 + pr.u[1] * 6, pr.q[1] + pr.u[1] * 4 - pr.u[0] * 6]], false)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></g>`;
      void corte;
      return s;
    };
    const extra = (g, corte) => {
      let svg = '';
      const lineas = [];
      for (const c of (fig.circulos || []).filter(x => ve(x, corte))) lineas.push(...bordes(contorno(g, c), false));
      for (const c of (fig.arcos || []).filter(x => ve(x, corte))) lineas.push(...bordes(contorno(g, c), false));
      for (const id of d.faroles || []) {
        const q = fig.puntos.find(x => x.id === id);
        if (!q || !ve(q, corte)) continue;
        const c = S(g, id);
        svg += `<g data-objeto="farol" data-prueba="si"><circle cx="${n(c[0])}" cy="${n(c[1])}" r="5.5" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="2.2" fill="currentColor"/></g>`;
        lineas.push(...caja4(c, 5.5));
      }
      const pr = persona(g);
      if (pr) lineas.push(...caja4(pr.q, 8));
      if (tipo === 'tanque' && d.piso !== undefined) { const t = S(g, d.piso); if (t) lineas.push([[M, t[1] + 2], [W - M, t[1] + 2]]); }
      return { svg, lineas };
    };
    return { fig, deco, extra, ids };
  }

  // ---------- Proporcionalidad y semejanza (19 nov, etapa 8; bloque propio) ----------
  // Objetos (dibujos de prueba) bajo una figura de geo-figura que arma la teoría: el plano de un barrio con jirones
  // paralelos y avenidas, el poste y la persona al sol con sus sombras, la rampa apoyada en la pared con su puntal, la foto
  // y su ampliación, y «examen» (la figura sola). Afirmación: los jirones son las paralelas y las avenidas las secantes; el
  // poste, la persona y sus sombras, los catetos de dos triángulos con el mismo ángulo de sol; la rampa, el piso y la pared,
  // un triángulo rectángulo con otro encajado; la foto chica cabe k · k veces en la grande. Fidelidad: la figura va a
  // escala de geo-figura; el objeto solo se pone debajo, y lo que dibuja (el poste, la persona, el sol, la pared, el piso)
  // es obstáculo para los rótulos.
  //   { objeto: 'semejante', tipo: 'calles' | 'sol' | 'rampa' | 'foto' | 'examen', figura: <geo-figura>,
  //     calles: [[id, id], …],        (calles) un jirón: una franja clara a lo largo de esa recta, de borde a borde
  //     avenidas: [[id, id], …],      (calles) una avenida: una franja más ancha
  //     suelo: id,                    (sol, rampa) el piso pasa por ese punto, horizontal, rayado por debajo
  //     sol: [x, y],                  (sol) el sol, en coordenadas del plano
  //     postes: [[pie, punta], …],    (sol) un poste de luz: la vara gruesa y su farol arriba
  //     personas: [[pie, cabeza], …], (sol) una persona de pie, de ese alto
  //     pared: [pie, tope],           (rampa) la pared: un muro a la derecha de ese tramo
  //     tablas: [[id, id], …],        (rampa) una tabla gruesa bajo ese tramo (la rampa, el puntal)
  //     fotos: [{ esquinas: [id × 4], copias }] }   (foto) una foto (abajo a la izquierda, abajo a la derecha, arriba a la
  //                                   derecha, arriba a la izquierda), con su paisaje; copias: k entero, la foto chica
  //                                   repetida k · k veces adentro (sus bordes en punteado tenue)
  //     cotas: [{ de, a, texto, color, ref, dist, en, desde, hasta }]   la medida de un lado entero, en el lomo de una llave
  //                                   que une sus puntas (para un lado con otro punto encima)
  //   y lo común: llaves, ladosRot, libres (comunes). Las demás escenas no cambian.
  function semejante(d) {
    const f0 = d.figura || { puntos: [] }, tipo = d.tipo || 'examen';
    const ALT = { calles: 'El plano de un barrio visto desde arriba, con jirones paralelos y avenidas.', sol: 'Un poste y una persona al sol, con sus sombras en el piso.',
      rampa: 'Una rampa apoyada en una pared, con un puntal.', foto: 'Una foto y su ampliación.', examen: 'Una figura de geometría.' };
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || ALT[tipo] || ALT.examen, puntos: f0.puntos || [] });
    const ids = fig.puntos.map(q => q.id);
    const S = (g, r) => (Array.isArray(r) ? g.S(r) : g.S(r));
    // Una recta p–q recortada al lienzo (con 6 px de borde).
    const deBorde = (p, q, alto) => {
      const u = [q[0] - p[0], q[1] - p[1]]; let t0 = -Infinity, t1 = Infinity;
      for (const [k, hi] of [[0, W], [1, alto]]) {
        if (Math.abs(u[k]) < 1e-12) continue;
        let a = (6 - p[k]) / u[k], b = (hi - 6 - p[k]) / u[k]; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      }
      return t0 < t1 ? [[p[0] + u[0] * t0, p[1] + u[1] * t0], [p[0] + u[0] * t1, p[1] + u[1] * t1]] : null;
    };
    const franja = (g, [a, b], ancho, op) => {
      const p = S(g, a), q = S(g, b); if (!p || !q) return '';
      const z = deBorde(p, q, g.alto); if (!z) return '';
      return `<path d="${rutaPx(z, false)}" fill="none" stroke="currentColor" stroke-opacity="${op}" stroke-width="${ancho}" stroke-linecap="butt"/>`;
    };
    const ySuelo = g => { const p = d.suelo !== undefined ? S(g, d.suelo) : null; return p ? p[1] : null; };
    // El poste: la vara (de pie a punta) y el farol, un brazo corto hacia la izquierda con su lámpara.
    const poste = (g, [a, b]) => { const p = S(g, a), q = S(g, b); return p && q ? { p, q, brazo: [q, [q[0] - 12, q[1] + 2]], lamp: [q[0] - 13, q[1] + 5] } : null; };
    // La persona: cabeza, cuerpo, brazos y piernas, del alto de pie a cabeza.
    const persona = (g, [a, b]) => {
      const p = S(g, a), q = S(g, b); if (!p || !q) return null;
      const h = p[1] - q[1], rc = Math.max(2.2, h * 0.11), cab = [q[0], q[1] + rc], cuello = [q[0], q[1] + 2 * rc], cad = [p[0], p[1] - h * 0.47];
      return { rc, cab, cuello, cad, pies: [[p[0] - h * 0.12, p[1]], [p[0] + h * 0.12, p[1]]], manos: [[q[0] - h * 0.17, q[1] + h * 0.5], [q[0] + h * 0.17, q[1] + h * 0.5]], hombro: [q[0], q[1] + h * 0.27], caja: { x0: p[0] - h * 0.18, x1: p[0] + h * 0.18, y0: q[1], y1: p[1] } };
    };
    const solEn = g => (d.sol ? g.S(d.sol) : null);
    const pared = g => { if (!d.pared) return null; const p = S(g, d.pared[0]), q = S(g, d.pared[1]); return p && q ? { p, q } : null; };
    const fotoDe = (g, ft) => { const c = (ft.esquinas || []).map(id => S(g, id)); return c.length === 4 && c.every(Boolean) ? c : null; };
    // El paisaje de una foto (en pantalla): un cerro y un sol chico, adentro del rectángulo c (abajo-izq, abajo-der, arriba-der, arriba-izq).
    const paisaje = c => {
      const x0 = c[0][0], x1 = c[1][0], y0 = c[2][1], y1 = c[0][1], w = x1 - x0, h = y1 - y0, P = (u, v) => [x0 + w * u, y1 - h * v];
      return `<path d="${rutaPx([P(0.06, 0.08), P(0.38, 0.62), P(0.56, 0.34), P(0.72, 0.52), P(0.94, 0.08)])}" fill="currentColor" fill-opacity="0.16"/>`
        + `<circle cx="${n(x0 + w * 0.8)}" cy="${n(y1 - h * 0.78)}" r="${n(Math.max(1.5, Math.min(w, h) * 0.08))}" fill="currentColor" fill-opacity="0.22"/>`;
    };
    const deco = (g, corte) => {
      let s = '';
      if (tipo === 'calles') {
        s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.04"/>`;
        for (const c of d.avenidas || []) s += franja(g, c, 22, 0.09);
        for (const c of d.calles || []) s += franja(g, c, 15, 0.07);
      }
      const ys = ySuelo(g);
      if (ys !== null && (tipo === 'sol' || tipo === 'rampa')) {
        // El piso y sus rayas no pasan bajo las letras de los puntos (una letra no cruza ningún trazo).
        const cajas = letras(g, fig, Infinity, []).map(c => ({ x0: c.x0 - 3, x1: c.x1 + 3, y0: c.y0 - 3, y1: c.y1 + 3 }));
        const libre = (p, q) => !cajas.some(c => tocaCaja(p, q, c));
        const cortes = cajas.filter(c => c.y0 <= ys && c.y1 >= ys).map(c => [c.x0, c.x1]).sort((u, w) => u[0] - w[0]);
        let x0 = M + 2;
        for (const [a0, a1] of cortes.concat([[W - M - 2, W - M - 2]])) { if (a0 > x0) s += `<line x1="${n(x0)}" y1="${n(ys)}" x2="${n(a0)}" y2="${n(ys)}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4"/>`; x0 = Math.max(x0, a1); }
        for (let x = M + 8; x < W - M - 4; x += 9) if (libre([x, ys + 2], [x - 6, ys + 8])) s += `<line x1="${n(x)}" y1="${n(ys + 2)}" x2="${n(x - 6)}" y2="${n(ys + 8)}" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>`;
      }
      if (tipo === 'sol') {
        const c = solEn(g);
        if (c) { s += `<g data-objeto="sol" data-prueba="si"><circle cx="${n(c[0])}" cy="${n(c[1])}" r="9" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>`;
          for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, a = [c[0] + 12 * Math.cos(t), c[1] + 12 * Math.sin(t)], b = [c[0] + 16 * Math.cos(t), c[1] + 16 * Math.sin(t)]; s += `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3" stroke-linecap="round"/>`; }
          s += '</g>'; }
        for (const pp of d.postes || []) { const z = poste(g, pp); if (!z) continue;
          s += `<g data-objeto="poste" data-prueba="si"><line x1="${n(z.p[0])}" y1="${n(z.p[1])}" x2="${n(z.q[0])}" y2="${n(z.q[1])}" stroke="currentColor" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round"/>`
            + `<path d="${rutaPx(z.brazo, false)}" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="2.4" stroke-linecap="round"/><circle cx="${n(z.lamp[0])}" cy="${n(z.lamp[1])}" r="3" fill="currentColor" fill-opacity="0.45"/></g>`; }
        for (const pp of d.personas || []) { const z = persona(g, pp); if (!z) continue;
          const lw = 'stroke="currentColor" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" fill="none"';
          s += `<g data-objeto="persona" data-prueba="si"><circle cx="${n(z.cab[0])}" cy="${n(z.cab[1])}" r="${n(z.rc)}" fill="var(--card)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>`
            + `<path d="${rutaPx([z.cuello, z.cad], false)}" ${lw}/><path d="${rutaPx([z.pies[0], z.cad, z.pies[1]], false)}" ${lw}/><path d="${rutaPx([z.manos[0], z.hombro, z.manos[1]], false)}" ${lw}/></g>`; }
      }
      if (tipo === 'rampa') {
        const pw = pared(g);
        if (pw) s += `<rect data-objeto="pared" data-prueba="si" x="${n(pw.p[0])}" y="${n(pw.q[1] - 8)}" width="${n(Math.min(16, W - M - pw.p[0]))}" height="${n(pw.p[1] - pw.q[1] + 8)}" fill="currentColor" fill-opacity="0.12"/>`;
        for (const [a, b] of d.tablas || []) { const p = S(g, a), q = S(g, b); if (p && q) s += `<path d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.13" stroke-width="9" stroke-linecap="round"/>`; }
      }
      if (tipo === 'foto') for (const ft of d.fotos || []) {
        const c = fotoDe(g, ft); if (!c) continue;
        s += `<g data-objeto="foto" data-prueba="si"><path d="${rutaPx(c)}" fill="var(--card)" stroke="currentColor" stroke-opacity="0.2" stroke-width="5" stroke-linejoin="round"/>`;
        const k = Math.max(1, Math.round(ft.copias || 1)), w = (c[1][0] - c[0][0]) / k, h = (c[0][1] - c[3][1]) / k;
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const x0 = c[0][0] + i * w, y1 = c[0][1] - j * h; s += paisaje([[x0, y1], [x0 + w, y1], [x0 + w, y1 - h], [x0, y1 - h]]); }
        for (let i = 1; i < k; i++) { const x = c[0][0] + i * w, y = c[0][1] - i * h;
          s += `<line x1="${n(x)}" y1="${n(c[0][1])}" x2="${n(x)}" y2="${n(c[3][1])}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 3"/>`
            + `<line x1="${n(c[0][0])}" y1="${n(y)}" x2="${n(c[1][0])}" y2="${n(y)}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 3"/>`; }
        s += '</g>';
      }
      void corte;
      return s;
    };
    // Cotas (cierre de la unidad, 20 nov): la medida de un lado entero sobre una llave que une sus dos puntas, con el texto
    // en el lomo. Para un lado que tiene otro punto encima (AB con D adentro, en los triángulos encajados): un rótulo suelto
    // quedaba junto a DB y se leía como su medida.
    //   cotas: [{ de, a, texto, color, ref, dist (px entre el lado y la llave; 14), en (dónde va el texto, de 0 a 1; 0,5),
    //            desde, hasta }]
    const cotas = (g, corte) => {
      let svg = ''; const lineas = [], cajas = [];
      for (const t of d.cotas || []) {
        if (!ve(t, corte)) continue;
        const p = g.S(t.de), q = g.S(t.a); if (!p || !q) continue;
        const nv = normalFuera(p, q, t.ref === undefined ? centroDe(g, fig) : g.S(t.ref)), u = unidad(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const conLetra = id => fig.puntos.some(x => x.id === id && x.rotulo && ve(x, corte));
        const o = t.dist || 14, e0 = conLetra(t.de) ? Math.min(14, L / 4) : 3, e1 = conLetra(t.a) ? Math.min(14, L / 4) : 3, c = T.color(t.color);
        const P = (base, k, sl) => [base[0] + u[0] * k + nv[0] * sl, base[1] + u[1] * k + nv[1] * sl];
        const a0 = P(p, e0, o - 6), a1 = P(p, e0, o), b1 = P(q, -e1, o), b0 = P(q, -e1, o - 6);
        svg += `<path data-cota="${t.de}${t.a}" d="${rutaPx([a0, a1, b1, b0], false)}" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
        lineas.push([a0, a1], [a1, b1], [b1, b0]);
        const w = T.ancho(String(t.texto), TAM, 700), dd = o + 4 + soporte(w, ALTO_T, nv), en = t.en === undefined ? 0.5 : t.en, m = [a1[0] + (b1[0] - a1[0]) * en, a1[1] + (b1[1] - a1[1]) * en];
        const r = rotuloEn(m[0] + nv[0] * (dd - o), m[1] + nv[1] * (dd - o), t.texto, t.color);
        svg += r.svg; cajas.push(r.caja);
      }
      return { svg, lineas, cajas };
    };
    const extra = (g, corte) => {
      const ct = cotas(g, corte), lineas = ct.lineas.slice();
      const ys = ySuelo(g);
      if (ys !== null && (tipo === 'sol' || tipo === 'rampa')) lineas.push([[M, ys + 2], [W - M, ys + 2]]);
      if (tipo === 'sol') {
        const c = solEn(g); if (c) lineas.push(...bordes([[c[0] - 16, c[1] - 16], [c[0] + 16, c[1] - 16], [c[0] + 16, c[1] + 16], [c[0] - 16, c[1] + 16]]));
        for (const pp of d.postes || []) { const z = poste(g, pp); if (z) lineas.push([z.p, z.q], [z.brazo[0], z.brazo[1]], ...bordes(circuloPs(z.lamp, 3, 6))); }
        for (const pp of d.personas || []) { const z = persona(g, pp); if (z) { const b = z.caja; lineas.push(...bordes([[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]])); } }
      }
      if (tipo === 'rampa') { const pw = pared(g); if (pw) lineas.push([[pw.p[0], pw.q[1] - 8], [pw.p[0], pw.p[1]]]); }
      return { svg: ct.svg, lineas, cajas: ct.cajas };
    };
    return { fig, deco, extra, ids };
  }

  const TAU = 2 * Math.PI, norm = t => ((t % TAU) + TAU) % TAU;
  function prepararAngulos(g, fig, corte = Infinity) {
    const angs = (fig.angulos || []).map(a => Object.assign({}, a));
    const iv = angs.map(a => { const { t1, dt } = sectorEn(g, a); return dt >= 0 ? [norm(t1), dt] : [norm(t1 + dt), -dt]; });
    const rayos = id => (fig.segmentos || []).filter(sg => ve(sg, corte)).flatMap(sg => (sg.de === id ? [sg.a] : sg.a === id ? [sg.de] : [])).map(o => { const c = g.S(id), q = g.S(o); return c && q ? Math.atan2(q[1] - c[1], q[0] - c[0]) : null; }).filter(t => t !== null);
    const dentro = (t, [lo, w], e = 1e-3) => { const x = norm(t - lo); return x > e && x < w - e; };
    const contiene = ([lo, w], [lo2, w2]) => { const x = norm(lo2 - lo); return w2 < w - 1e-6 && x <= w - w2 + 1e-6; };
    const orden = angs.map((_, i) => i).sort((i, j) => iv[i][1] - iv[j][1]);
    // Dos ángulos se estorban solo si se ven a la vez (sus intervalos desde–hasta se tocan).
    const juntos = (a, b) => Math.max(a.desde || 0, b.desde || 0) <= Math.min(a.hasta === undefined ? Infinity : a.hasta, b.hasta === undefined ? Infinity : b.hasta);
    // angR: medio ancho angular del rótulo de un ángulo «centro» (su rótulo cae sobre un lado de los vecinos: el arco de
    // un vecino que lo toca pasa por fuera).
    const lejos = {}, cerca = {}, dirR = {}, angR = {};
    for (const i of orden) {
      let a = angs[i];
      if (a.texto && !a.sector && !a.centro) {
        const ts = rayos(a.en).filter(t => dentro(t, iv[i])).map(t => norm(t - iv[i][0])).sort((x, y) => x - y);
        if (ts.length) {
          const cs = [0, ...ts, iv[i][1]]; let k = 0;
          for (let j = 1; j < cs.length - 1; j++) if (cs[j + 1] - cs[j] > cs[k + 1] - cs[k] + 1e-3) k = j;
          a._sec = { t1: iv[i][0] + cs[k], dt: cs[k + 1] - cs[k] };
        }
      }
      // Su arco pasa por fuera de los rótulos (y arcos) de los ángulos más chicos del mismo vértice que caen en su abertura.
      // (Un rótulo que queda más allá del arco no estorba: el arco pasa por dentro. Las franjas se recorren de adentro
      // hacia afuera, porque al crecer el arco puede tocar la siguiente.)
      // Si la franja es el rótulo de una parte («?» de la mitad), el arco del entero pasa 14 px más allá de ese rótulo: así
      // el rótulo queda claramente más cerca de su propio arco que del arco del entero (ronda 2 del lector, 18 nov: el «?»
      // quedaba a medio camino entre los dos arcos y no se sabía de cuál era).
      const franjas = orden.filter(j => j !== i && lejos[j] !== undefined && angs[j].en === a.en && juntos(a, angs[j]) && (contiene(iv[i], iv[j]) || (dirR[j] !== undefined && dentro(dirR[j], iv[i], angR[j] ? -angR[j] : 0.03))))
        .map(j => [cerca[j], lejos[j], cerca[j] > 0 && contiene(iv[i], iv[j]) ? 14 : 6]).sort((x, y) => x[0] - y[0]);
      // fijo: true (las esquinas recortadas de la cartulina, Triángulos): su arco no se mueve; cada esquina es otra pieza.
      if (!a.fijo) {
        let rr = a.radio || 26;
        for (const [c0, c1, aire] of franjas) if (rr + 5 > c0 && rr - aire < c1) rr = Math.ceil(c1 + aire);
        a.radio = rr;
        a = angs[i] = conArco(g, a);
      }
      if (a.texto) { const q = lugarRotulo(g, a), sc = sectorEn(g, a), md = Math.hypot(q.w, q.h) / 2; lejos[i] = q.d + md; cerca[i] = q.d - md; dirR[i] = norm(sc.t1 + sc.dt / 2); if (a.centro) angR[i] = Math.atan2(md, q.d); } else { lejos[i] = (a.radio || 26) + extraArcos(a) + (a.rayita ? 6 : 2); cerca[i] = 0; }
    }
    // El rótulo «centro» de un ángulo más grande puede caer sobre el lado de uno más chico (la bisectriz de ∠AOB es lado
    // de ∠DOE): el arco del más chico pasa por fuera de ese rótulo.
    orden.forEach((i, pos) => {
      const a = angs[i];
      if (a.fijo) return;
      for (const j of orden.slice(pos + 1)) {
        if (angR[j] === undefined || angs[j].en !== a.en || !juntos(a, angs[j]) || !dentro(dirR[j], iv[i], -angR[j])) continue;
        const rr = a.radio || 26;
        if (rr + 5 > cerca[j] && rr - 5 < lejos[j]) angs[i] = Object.assign(a, { radio: Math.ceil(lejos[j] + 6) });
      }
    });
    // Dos ángulos consecutivos (comparten un lado, ninguno contiene al otro) con el mismo radio se ven como un solo arco
    // (auditoría, 17 nov: 80° y 105°, o k y 2k; ronda 2 del lector, 18 nov: θ, «?» y θ en un cruce de las paralelas, de
    // colores distintos, se fundían en una S): el segundo va 8 px más afuera, sea del color que sea. Las mitades con rayitas
    // (bisectriz) quedan iguales a propósito: las rayitas ya marcan dónde termina cada una.
    const consecutivos = (i, j) => { const a = angs[i], b = angs[j]; return a.en === b.en && [a.de, a.a].some(x => x === b.de || x === b.a) && !contiene(iv[i], iv[j]) && !contiene(iv[j], iv[i]); };
    // (Al final, con los radios ya crecidos: el rótulo del que se aleja se aleja con él.)
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      let cambio = false;
      angs.forEach((a, i) => {
        if (a.rayita || a.fijo) return;
        const tope = angs.find((b, j) => j !== i && !b.rayita && !b.fijo && juntos(a, b) && consecutivos(i, j) && Math.abs((b.radio || 26) - (a.radio || 26)) < 6 && ((b.radio || 26) < (a.radio || 26) || ((b.radio || 26) === (a.radio || 26) && j < i)));
        if (tope) { a.radio = (tope.radio || 26) + 8; cambio = true; }
      });
      if (!cambio) break;
    }

    return angs;
  }

  // ---------- Puntos notables (26 nov, etapa 9; bloque propio) ----------
  // Objetos (dibujos de prueba) bajo una figura de geo-figura que arma la teoría: la cartulina sobre la punta de un lápiz,
  // las casas con su tanque, el parque con su pileta, los pueblos unidos por carreteras y las avenidas con su glorieta.
  // Afirmación: la cartulina, el parque y el terreno de los pueblos son el triángulo; las casas y los pueblos, sus
  // vértices; las carreteras y las avenidas, las rectas de sus lados (de borde a borde); la pileta y la glorieta, sus
  // circunferencias. Fidelidad: todo va a escala de geo-figura; el objeto solo se pone debajo, y lo que dibuja encima de
  // la figura (casas, tanque, lápiz) es obstáculo para los rótulos.
  //   { objeto: 'notable', tipo: 'carton' | 'casas' | 'parque' | 'pueblos' | 'avenidas' | 'examen', figura: <geo-figura>,
  //     lamina: [id, id, id],     (carton, parque) el contorno relleno (la cartulina o el pasto del parque)
  //     sombra: [dx, dy],         (carton) la sombra de la cartulina, corrida en px hacia donde se cae ([0, 0]: plana)
  //     lapiz: id,                (carton) la punta del lápiz bajo ese punto; el lápiz se ve inclinado hacia abajo
  //     casas: [id, …],           (casas, pueblos) una casita en cada punto (en pueblos, dos juntas)
  //     tanque: id,               (casas) el tanque de agua, visto desde arriba, en ese punto
  //     franjas: [[id, id], …],   (pueblos, avenidas, parque) una franja clara a lo largo de esa recta (de borde a borde en
  //                               pueblos y avenidas; solo el tramo en parque: la vereda)
  //     agua: [{ centro: id | [x, y], r }] }   (parque, avenidas) el agua de la pileta o de la glorieta: un relleno tenue
  //   y lo común: llaves, ladosRot, libres (comunes).
  function notable(d) {
    const f0 = d.figura || { puntos: [] }, tipo = d.tipo || 'examen';
    const ALT = { carton: 'Una cartulina triangular sobre la punta de un lápiz, vista desde arriba.', casas: 'Tres casas y un tanque de agua, vistos desde arriba.',
      parque: 'Un parque triangular con su pileta redonda.', pueblos: 'Tres pueblos unidos por tres carreteras rectas.', avenidas: 'Un parque entre tres avenidas largas, con una glorieta afuera.', examen: 'Una figura de geometría.' };
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || ALT[tipo] || ALT.examen, puntos: f0.puntos || [] });
    const S = (g, r) => g.S(r);
    const deBorde = (p, q, alto) => {
      const u = [q[0] - p[0], q[1] - p[1]]; let t0 = -Infinity, t1 = Infinity;
      for (const [k, hi] of [[0, W], [1, alto]]) {
        if (Math.abs(u[k]) < 1e-12) continue;
        let a = (6 - p[k]) / u[k], b = (hi - 6 - p[k]) / u[k]; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      }
      return t0 < t1 ? [[p[0] + u[0] * t0, p[1] + u[1] * t0], [p[0] + u[0] * t1, p[1] + u[1] * t1]] : null;
    };
    const franja = (g, [a, b], ancho, op, largo) => {
      const p = S(g, a), q = S(g, b); if (!p || !q) return '';
      const z = largo ? deBorde(p, q, g.alto) : [p, q]; if (!z) return '';
      return `<path d="${rutaPx(z, false)}" fill="none" stroke="currentColor" stroke-opacity="${op}" stroke-width="${ancho}" stroke-linecap="${largo ? 'butt' : 'round'}"/>`;
    };
    const centroPx = (g, c) => (typeof c === 'string' ? S(g, c) : g.S(c));
    const radioPx = (g, c, r) => { const p = centroPx(g, c), q = g.S(typeof c === 'string' ? [fig.puntos.find(x => x.id === c).x + r, fig.puntos.find(x => x.id === c).y] : [c[0] + r, c[1]]); return p && q ? Math.abs(q[0] - p[0]) : 0; };
    // Una casita vista desde arriba: el techo a dos aguas (un cuadrado con su cumbrera), de lado t px, junto al punto.
    const casa = (c, t) => `<g data-objeto="casa" data-prueba="si"><rect x="${n(c[0] - t / 2)}" y="${n(c[1] - t / 2)}" width="${n(t)}" height="${n(t)}" rx="1.5" fill="var(--card)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>`
      + `<line x1="${n(c[0] - t / 2)}" y1="${n(c[1])}" x2="${n(c[0] + t / 2)}" y2="${n(c[1])}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1"/></g>`;
    const cajaCasa = (c, t) => [[c[0] - t / 2, c[1] - t / 2], [c[0] + t / 2, c[1] - t / 2], [c[0] + t / 2, c[1] + t / 2], [c[0] - t / 2, c[1] + t / 2]];
    // Dónde va cada casita: sobre su vértice (la casa es el vértice; su letra va afuera). En pueblos, dos casitas juntas.
    const centroFig = g => { const ps = ['A', 'B', 'C'].map(id => S(g, id)).filter(Boolean); return ps.length ? [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length] : [W / 2, g.alto / 2]; };
    const lugarCasa = (g, id, k = 0) => { const p = S(g, id); if (!p) return null; const c = centroFig(g), u = [p[0] - c[0], p[1] - c[1]], L = Math.hypot(...u) || 1;
      const e = [u[0] / L, u[1] / L], o = [-e[1], e[0]]; return [p[0] + o[0] * k, p[1] + o[1] * k]; };
    const casasDe = g => (d.casas || []).flatMap(id => (tipo === 'pueblos' ? [lugarCasa(g, id, -6), lugarCasa(g, id, 6)] : [lugarCasa(g, id)])).filter(Boolean);
    const TC = tipo === 'pueblos' ? 8 : 11;
    // El lápiz: de la punta (bajo el punto) sale hacia abajo y a la derecha, como visto desde arriba y un poco de lado.
    const lapizDe = g => { const p = d.lapiz ? S(g, d.lapiz) : null; return p ? { p, cola: [p[0] + 30, p[1] + 34] } : null; };
    const deco = (g, corte) => {
      let s = '';
      if (tipo === 'parque' || tipo === 'avenidas' || tipo === 'pueblos' || tipo === 'casas') s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.035"/>`;
      for (const c of d.franjas || []) s += franja(g, c, tipo === 'parque' ? 9 : 16, tipo === 'parque' ? 0.1 : 0.08, tipo !== 'parque');
      const lam = (d.lamina || []).map(id => S(g, id));
      if (lam.length >= 3 && lam.every(Boolean)) {
        if (tipo === 'carton') {
          const [dx, dy] = d.sombra || [0, 0], k = Math.hypot(dx, dy) > 0.1 ? 1 : 0.6;
          s += `<path data-objeto="sombra" d="${rutaPx(lam.map(q => [q[0] + dx + 2, q[1] + dy + 2]))}" fill="currentColor" fill-opacity="${n(0.16 * k)}"/>`;
          s += `<path data-objeto="cartulina" data-prueba="si" d="${rutaPx(lam)}" fill="var(--card)" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" stroke-linejoin="round"/>`
            + `<path d="${rutaPx(lam)}" fill="currentColor" fill-opacity="0.07"/>`;
          // El lápiz queda debajo de la cartulina: se ve en punteado, como a través del papel.
          const z = lapizDe(g);
          if (z) s += `<g data-objeto="lapiz" data-prueba="si"><path d="${rutaPx([[z.p[0], z.p[1]], [z.cola[0] - 4, z.cola[1] + 4], [z.cola[0] + 4, z.cola[1] - 4]])}" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="3 2" stroke-linejoin="round"/></g>`;
        } else s += `<path data-objeto="${tipo === 'parque' ? 'pasto' : 'terreno'}" data-prueba="si" d="${rutaPx(lam)}" fill="currentColor" fill-opacity="0.08"/>`;
      }
      for (const a of d.agua || []) { const c = centroPx(g, a.centro), r = radioPx(g, a.centro, a.r); if (c && r > 0) s += `<circle data-objeto="agua" data-prueba="si" cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="currentColor" fill-opacity="0.12"/>`; }
      for (const c of casasDe(g)) s += casa(c, TC);
      if (d.tanque) { const p = S(g, d.tanque); if (p) s += `<g data-objeto="tanque" data-prueba="si"><circle cx="${n(p[0])}" cy="${n(p[1])}" r="8" fill="var(--card)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="4" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/></g>`; }
      void corte;
      return s;
    };
    const extra = () => ({ svg: '', lineas: [], cajas: [] });
    const extraCon = g => {
      const lineas = [];
      for (const c of casasDe(g)) lineas.push(...bordes(cajaCasa(c, TC)));
      if (d.tanque) { const p = S(g, d.tanque); if (p) lineas.push(...bordes(circuloPs(p, 8))); }
      const z = tipo === 'carton' ? lapizDe(g) : null; if (z) lineas.push([z.p, z.cola]);
      return { svg: '', lineas, cajas: [] };
    };
    void extra;
    return { fig, deco, extra: extraCon, ids: fig.puntos.map(q => q.id) };
  }

  const ESCENAS = { reloj, tranquera, rieles, pasaje, cartulina, tijeral, plaza, compas, lampara, caserio, parque, armazon, parcela, redondo, semejante,
    angulos: d => ({ fig: d.figura || { puntos: [] }, ls: g => (d.ls || []).map(l => g.S(l.p)), encima: g => (d.ls || []).map(l => { const q = g.S(l.p); return rotuloL(q[0], q[1], l.k); }).join('') }) };
  ESCENAS.notable = notable;   // Puntos notables (etapa 9, bloque propio)

  // ---------- Relaciones métricas (1 dic, etapa 10; bloque propio) ----------
  // Objetos (dibujos de prueba) bajo una figura de geo-figura que arma la teoría: el tijeral de un techo, la lámpara de
  // escritorio con codo, la chacra con su canal de riego, el terreno con una laguna, el jardín redondo con senderos y la
  // mesa redonda con sillas. Afirmación: los trazos de la figura son las piezas del objeto (vigas, brazos, cercos,
  // senderos); el objeto solo se pone debajo, a la escala de geo-figura. Las sillas y las estacas son obstáculo para los
  // rótulos.
  //   { objeto: 'metrica', tipo: 'techo' | 'lampara' | 'chacra' | 'terreno' | 'jardin' | 'tronco' | 'mesa' | 'examen', figura,
  //     vigas: [[id, id], …],    (techo, lampara) una viga o un brazo grueso bajo ese tramo
  //     pared: [id, id],         (techo) la pared de la casa bajo el tirante, de ese punto a ese otro
  //     mesa: id,                (lampara) la mesa: una línea con su borde bajo ese punto; la base de la lámpara en él
  //     foco: [id, id],          (lampara) la pantalla del foco en el primer punto, abierta lejos del segundo
  //     lamina: [id, …],         (chacra, terreno) el contorno relleno
  //     canal: [id, id],         (chacra) el canal de riego: una franja bajo ese tramo
  //     laguna: { centro: [x, y], rx, ry }   (terreno) la laguna, en coordenadas del plano
  //     estacas: [id, …],        (terreno) una estaca en cada punto
  //     redondo: { centro: id | [x, y], r }   (jardin, tronco, mesa) el pasto del jardín, el corte del tronco con sus
  //                               anillos o el tablero de la mesa
  //     senderos: [[id, id], …], (jardin) un sendero bajo ese tramo
  //     sillas: [id, …],         (mesa) una silla junto a cada punto, por fuera del borde
  //     cotas: [{ de, a, texto, color, ref, dist, en, desde, hasta }] }   la medida de un lado entero sobre una llave
  //   y lo común: llaves, ladosRot, libres (comunes).
  function metrica(d) {
    const f0 = d.figura || { puntos: [] }, tipo = d.tipo || 'examen';
    const ALT = { techo: 'El tijeral del techo de una casa.', lampara: 'Una lámpara de escritorio con su codo.', chacra: 'Una chacra triangular con su canal de riego.',
      terreno: 'Un terreno triangular con una laguna en medio.', jardin: 'El jardín redondo de una plaza con sus senderos.', mesa: 'Una mesa redonda con sus sillas.', examen: 'Una figura de geometría.' };
    const fig = Object.assign({}, f0, { alt: f0.alt || d.alt || ALT[tipo] || ALT.examen, puntos: f0.puntos || [] });
    const P = (g, r) => (typeof r === 'string' ? g.S(r) : g.S(r));
    const radioPx = (g, c, r) => { const p = typeof c === 'string' ? fig.puntos.find(x => x.id === c) : { x: c[0], y: c[1] }; if (!p) return 0; const a = g.S([p.x, p.y]), b = g.S([p.x + r, p.y]); return a && b ? Math.abs(b[0] - a[0]) : 0; };
    const centroDe = g => { const c = d.redondo && d.redondo.centro; return c === undefined ? null : P(g, c); };
    // Una silla: un cuadradito redondeado de 12 px, por fuera del borde de la mesa, en la recta del centro al punto.
    const silla = (g, id) => { const c = centroDe(g), p = P(g, id); if (!c || !p) return null; const u = [p[0] - c[0], p[1] - c[1]], L = Math.hypot(...u) || 1; return [p[0] + u[0] / L * 36, p[1] + u[1] / L * 36]; };
    const estaca = (g, id) => P(g, id);
    const deco = (g, corte) => {
      let s = '';
      if (tipo === 'jardin' || tipo === 'chacra' || tipo === 'terreno') s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.035"/>`;
      if (tipo === 'techo' && d.pared) {
        const a = P(g, d.pared[0]), b = P(g, d.pared[1]);
        if (a && b) { const x0 = Math.min(a[0], b[0]) + 4, x1 = Math.max(a[0], b[0]) - 4, y0 = Math.max(a[1], b[1]) + 3, y1 = g.alto - 10;
          if (y1 > y0 + 6) s += `<g data-objeto="casa" data-prueba="si"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.2"/>`
            + `<line x1="${n(M)}" y1="${n(y1)}" x2="${n(W - M)}" y2="${n(y1)}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.4"/></g>`; }
      }
      if (tipo === 'lampara' && d.mesa) {
        const c = P(g, d.mesa);
        if (c) s += `<g data-objeto="mesa" data-prueba="si"><line x1="${n(M)}" y1="${n(c[1] + 4)}" x2="${n(W - M)}" y2="${n(c[1] + 4)}" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.6"/>`
          + `<rect x="${n(M)}" y="${n(c[1] + 4)}" width="${n(W - 2 * M)}" height="6" fill="currentColor" fill-opacity="0.08"/>`
          + `<path d="${rutaPx([[c[0] - 14, c[1] + 4], [c[0] + 14, c[1] + 4], [c[0] + 8, c[1] - 3], [c[0] - 8, c[1] - 3]])}" fill="currentColor" fill-opacity="0.25"/></g>`;
      }
      for (const [a, b] of d.vigas || []) { const p = P(g, a), q = P(g, b); if (p && q) s += `<path data-objeto="${tipo === 'lampara' ? 'brazo' : 'viga'}" data-prueba="si" d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="${tipo === 'lampara' ? 7 : 9}" stroke-linecap="round"/>`; }
      if (tipo === 'lampara' && d.foco) {
        const p = P(g, d.foco[0]), q = P(g, d.foco[1]);
        if (p && q) { const u = [p[0] - q[0], p[1] - q[1]], L = Math.hypot(...u) || 1, e = [u[0] / L, u[1] / L], o = [-e[1], e[0]];
          const A1 = [p[0] + o[0] * 5, p[1] + o[1] * 5], A2 = [p[0] - o[0] * 5, p[1] - o[1] * 5], B1 = [p[0] + e[0] * 13 + o[0] * 11, p[1] + e[1] * 13 + o[1] * 11], B2 = [p[0] + e[0] * 13 - o[0] * 11, p[1] + e[1] * 13 - o[1] * 11];
          s += `<path data-objeto="foco" data-prueba="si" d="${rutaPx([A1, B1, B2, A2])}" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linejoin="round"/>`;
          // La luz (lector en frío, 1 dic: «el foco no se reconoce»): el foco redondo en la boca y tres rayos cortos.
          const bo = [p[0] + e[0] * 13, p[1] + e[1] * 13];
          s += `<g data-objeto="luz" data-prueba="si"><circle cx="${n(p[0] + e[0] * 9)}" cy="${n(p[1] + e[1] * 9)}" r="3.5" fill="currentColor" fill-opacity="0.35"/>`
            + [-0.5, 0, 0.5].map(k => { const c = Math.cos(k), sn = Math.sin(k), r = [e[0] * c - e[1] * sn, e[0] * sn + e[1] * c];
              return `<path d="${rutaPx([[bo[0] + r[0] * 4, bo[1] + r[1] * 4], [bo[0] + r[0] * 11, bo[1] + r[1] * 11]], false)}" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3" stroke-linecap="round"/>`; }).join('') + '</g>'; }
      }
      const lam = (d.lamina || []).map(id => P(g, id));
      if (lam.length >= 3 && lam.every(Boolean)) s += `<path data-objeto="${tipo === 'chacra' ? 'chacra' : 'terreno'}" data-prueba="si" d="${rutaPx(lam)}" fill="currentColor" fill-opacity="0.08"/>`;
      if (d.canal) { const p = P(g, d.canal[0]), q = P(g, d.canal[1]); if (p && q) s += `<path data-objeto="canal" data-prueba="si" d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="8" stroke-linecap="round"/>`; }
      if (d.laguna) { const c = g.S(d.laguna.centro), rx = radioPx(g, d.laguna.centro, d.laguna.rx), ry = radioPx(g, d.laguna.centro, d.laguna.ry || d.laguna.rx);
        if (c && rx > 0) s += `<ellipse data-objeto="laguna" data-prueba="si" cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="currentColor" fill-opacity="0.16"/>`
          // Dos ondas dentro, para que se lea como agua (lector en frío, 1 dic: «una mancha gris»).
          + [-0.3, 0.3].map(k => { const y = c[1] + k * ry, w = rx * 0.55, x0 = c[0] - w; return `<path d="M${n(x0)} ${n(y)} q${n(w / 4)} -3 ${n(w / 2)} 0 t${n(w / 2)} 0 t${n(w / 2)} 0 t${n(w / 2)} 0" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1"/>`; }).join(''); }
      if (d.redondo) { const c = centroDe(g), r = radioPx(g, d.redondo.centro, d.redondo.r);
        if (c && r > 0 && tipo === 'tronco') s += `<g data-objeto="tronco" data-prueba="si"><circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.35" stroke-width="3"/>`
          + [0.66, 0.33].map(k => `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r * k)}" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1"/>`).join('') + '</g>';
        else if (c && r > 0) s += tipo === 'mesa' ? `<circle data-objeto="mesa" data-prueba="si" cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.3" stroke-width="4"/>`
          : `<circle data-objeto="jardin" data-prueba="si" cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="currentColor" fill-opacity="0.1"/>`; }
      for (const [a, b] of d.senderos || []) { const p = P(g, a), q = P(g, b); if (p && q) s += `<path data-objeto="sendero" data-prueba="si" d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="10" stroke-linecap="round"/>`; }
      // Una silla vista desde arriba: el asiento y, del lado de afuera, el respaldo (lector en frío, 1 dic: «parecen corchetes»).
      for (const id of d.sillas || []) { const c = silla(g, id), o = centroDe(g); if (!c) continue;
        const ang = o ? Math.atan2(c[1] - o[1], c[0] - o[0]) * 180 / Math.PI : 0;
        s += `<g data-objeto="silla" data-prueba="si" transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(ang)})"><rect x="-8" y="-8" width="16" height="16" rx="3" fill="var(--card)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>`
          + '<rect x="7" y="-9.5" width="4.5" height="19" rx="2" fill="currentColor" fill-opacity="0.45"/></g>'; }
      for (const id of d.estacas || []) { const c = estaca(g, id); if (c) s += `<rect data-objeto="estaca" data-prueba="si" x="${n(c[0] - 2)}" y="${n(c[1] - 7)}" width="4" height="9" fill="currentColor" fill-opacity="0.45"/>`; }
      void corte;
      return s;
    };
    // cotas: [{ de, a, texto, color, ref, dist, en, desde, hasta }]: la medida de un lado entero sobre una llave que une sus
    // dos puntas, como en el bloque «semejante» (para un lado con otro punto encima, como AC con el pie H o con D).
    const cotas = (g, corte) => {
      let svg = ''; const lineas = [], cajas = [];
      for (const t of d.cotas || []) {
        if (!ve(t, corte)) continue;
        const p = g.S(t.de), q = g.S(t.a); if (!p || !q) continue;
        const nv = normalFuera(p, q, t.ref === undefined ? centroDe(g, fig) : g.S(t.ref)), u = unidad(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const conLetra = id => fig.puntos.some(x => x.id === id && x.rotulo && ve(x, corte));
        const o = t.dist || 14, e0 = conLetra(t.de) ? Math.min(14, L / 4) : 3, e1 = conLetra(t.a) ? Math.min(14, L / 4) : 3, c = T.color(t.color);
        const Pq = (base, k, sl) => [base[0] + u[0] * k + nv[0] * sl, base[1] + u[1] * k + nv[1] * sl];
        const a0 = Pq(p, e0, o - 6), a1 = Pq(p, e0, o), b1 = Pq(q, -e1, o), b0 = Pq(q, -e1, o - 6);
        svg += `<path data-cota="${t.de}${t.a}" d="${rutaPx([a0, a1, b1, b0], false)}" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
        lineas.push([a0, a1], [a1, b1], [b1, b0]);
        const w = T.ancho(String(t.texto), TAM, 700), dd = o + 4 + soporte(w, ALTO_T, nv), en = t.en === undefined ? 0.5 : t.en, m = [a1[0] + (b1[0] - a1[0]) * en, a1[1] + (b1[1] - a1[1]) * en];
        const r = rotuloEn(m[0] + nv[0] * (dd - o), m[1] + nv[1] * (dd - o), t.texto, t.color);
        svg += r.svg; cajas.push(r.caja);
      }
      return { svg, lineas, cajas };
    };
    const extra = (g, corte) => {
      const ct = cotas(g, corte), lineas = ct.lineas.slice();
      for (const id of d.sillas || []) { const c = silla(g, id); if (c) lineas.push(...bordes([[c[0] - 12, c[1] - 12], [c[0] + 12, c[1] - 12], [c[0] + 12, c[1] + 12], [c[0] - 12, c[1] + 12]])); }
      return { svg: ct.svg, lineas, cajas: ct.cajas };
    };
    return { fig, deco, extra, ids: fig.puntos.map(q => q.id) };
  }
  ESCENAS.metrica = metrica;   // Relaciones métricas (etapa 10, bloque propio)

  // ---------- Polígonos regulares (1 dic, etapa 11; bloque propio) ----------
  // Objetos (dibujos de prueba) bajo una figura de geo-figura que arma la teoría: la sombrilla vista desde arriba, la
  // pileta de una plaza, el reloj de pared, la wincha y la pelota de fútbol; el tablero redondo es el tronco de
  // «metrica». Afirmación: el polígono de la figura es el borde del objeto (las puntas de la sombrilla, el borde de la
  // pileta, las marcas del reloj, el parche de la pelota); el objeto solo se pone debajo, a la escala de geo-figura.
  //   { objeto: 'regular', tipo: 'sombrilla' | 'pileta' | 'reloj' | 'wincha' | 'pelota' | 'tablero' | 'examen', figura,
  //     borde: [id, …],         (sombrilla, pileta, pelota) los vértices del polígono, en orden
  //     centro: id,             (sombrilla, pileta) la punta de la sombrilla o el surtidor
  //     redondo: { centro, r }, (reloj, pelota, tablero) el borde redondo del objeto, en coordenadas del plano
  //     cinta: [id, id],        (wincha) la cinta, de un punto al otro (horizontal); la caja va antes del primero
  //     cotas, llaves, ladosRot, libres: como en «metrica» }
  function regular(d) {
    const tipo = d.tipo || 'examen';
    const e = metrica(Object.assign({}, d, { tipo: tipo === 'tablero' ? 'tronco' : 'examen', redondo: tipo === 'tablero' ? d.redondo : undefined }));
    const pts = e.fig.puntos || [];
    const xy = c => (typeof c === 'string' ? (q => (q ? [q.x, q.y] : null))(pts.find(q => q.id === c)) : c);
    const redondo = g => { const c = d.redondo && xy(d.redondo.centro); if (!c) return null; const a = g.S(c), b = g.S([c[0] + d.redondo.r, c[1]]); return a && b ? { c: a, r: Math.abs(b[0] - a[0]) } : null; };
    const base = e.deco;
    e.deco = (g, corte) => {
      let s = base(g, corte);
      const b = (d.borde || []).map(id => g.S(id)).filter(Boolean), c = d.centro ? g.S(d.centro) : null;
      if (tipo === 'sombrilla' && b.length >= 3 && c) {
        // La tela: entre dos puntas el borde se curva un poco hacia el centro; la punta de cada varilla y el remate.
        let dd = `M${n(b[0][0])} ${n(b[0][1])}`;
        for (let i = 0; i < b.length; i++) { const p = b[i], q = b[(i + 1) % b.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = [m[0] + (c[0] - m[0]) * 0.12, m[1] + (c[1] - m[1]) * 0.12]; dd += ` Q${n(k[0])} ${n(k[1])} ${n(q[0])} ${n(q[1])}`; }
        s += `<g data-objeto="sombrilla" data-prueba="si"><path d="${dd} Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.4"/>`
          + b.map(p => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.6" fill="currentColor" fill-opacity="0.5"/>`).join('')
          + `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="5" fill="currentColor" fill-opacity="0.4"/></g>`;
      }
      if (tipo === 'pileta' && b.length >= 3 && c) {
        // El pretil grueso, el agua con dos ondas y el surtidor con su chorro.
        s += `<g data-objeto="pileta" data-prueba="si"><path d="${rutaPx(b)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.2" stroke-width="7" stroke-linejoin="round"/>`
          + [-0.45, 0.45].map(k => { const y = c[1] + k * 30, x0 = c[0] - 36; return `<path d="M${n(x0)} ${n(y)} q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.1"/>`; }).join('')
          + `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="4" fill="currentColor" fill-opacity="0.45"/>`
          + [-1, 0, 1].map(k => `<path d="M${n(c[0])} ${n(c[1] - 3)} q${n(k * 5)} -12 ${n(k * 11)} -6" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>`).join('') + '</g>';
      }
      if (tipo === 'reloj') {
        const rr = redondo(g);
        if (rr) {
          // El marco del reloj, las doce marcas (más gruesas las de 12, 3, 6 y 9), cuatro números y el eje de las agujas.
          s += `<g data-objeto="reloj" data-prueba="si"><circle cx="${n(rr.c[0])}" cy="${n(rr.c[1])}" r="${n(rr.r + 5)}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.3" stroke-width="5"/>`;
          for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + Math.PI * i / 6, a = i % 3 === 0 ? 0.8 : 0.86;
            s += `<line x1="${n(rr.c[0] + rr.r * a * Math.cos(t))}" y1="${n(rr.c[1] + rr.r * a * Math.sin(t))}" x2="${n(rr.c[0] + rr.r * 0.95 * Math.cos(t))}" y2="${n(rr.c[1] + rr.r * 0.95 * Math.sin(t))}" stroke="currentColor" stroke-opacity="0.45" stroke-width="${i % 3 === 0 ? 2.4 : 1.4}"/>`; }
          s += ['12', '3', '6', '9'].map((t, i) => { const a = -Math.PI / 2 + Math.PI * i / 2; return `<text x="${n(rr.c[0] + rr.r * 0.64 * Math.cos(a))}" y="${n(rr.c[1] + rr.r * 0.64 * Math.sin(a) + 4)}" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity="0.5">${t}</text>`; }).join('')
            + `<circle cx="${n(rr.c[0])}" cy="${n(rr.c[1])}" r="3" fill="currentColor" fill-opacity="0.5"/></g>`;
        }
      }
      if (tipo === 'wincha' && d.cinta) {
        const p = g.S(d.cinta[0]), q = g.S(d.cinta[1]);
        if (p && q) {
          // La cinta con sus rayitas (una cada 5 de las 100 partes, más larga cada 10) y la caja redonda a la izquierda.
          const y0 = p[1] - 8, L = q[0] - p[0];
          s += `<g data-objeto="wincha" data-prueba="si"><rect x="${n(p[0])}" y="${n(y0)}" width="${n(L)}" height="16" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>`;
          for (let i = 1; i < 20; i++) { const x = p[0] + L * i / 20; s += `<line x1="${n(x)}" y1="${n(y0)}" x2="${n(x)}" y2="${n(y0 + (i % 2 ? 4 : 7))}" stroke="currentColor" stroke-opacity="0.4" stroke-width="1"/>`; }
          s += `<rect x="${n(p[0] - 30)}" y="${n(p[1] - 15)}" width="28" height="30" rx="7" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>`
            + `<circle cx="${n(p[0] - 16)}" cy="${n(p[1])}" r="6" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/></g>`;
        }
      }
      if (tipo === 'pelota') {
        const rr = redondo(g);
        if (rr && b.length === 5) {
          // La pelota: el parche del centro oscuro, una costura desde cada esquina y, en esa dirección, la punta de otro
          // parche oscuro cerca del borde (como en la pelota de 32 paños).
          s += `<g data-objeto="pelota" data-prueba="si"><circle cx="${n(rr.c[0])}" cy="${n(rr.c[1])}" r="${n(rr.r)}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.45" stroke-width="2"/>`
            + `<path d="${rutaPx(b)}" fill="currentColor" fill-opacity="0.22"/>`;
          for (const v of b) {
            const u = [v[0] - rr.c[0], v[1] - rr.c[1]], L = Math.hypot(...u) || 1, e1 = [u[0] / L, u[1] / L], f = rr.r * 0.7;
            s += `<line x1="${n(v[0])}" y1="${n(v[1])}" x2="${n(rr.c[0] + e1[0] * f)}" y2="${n(rr.c[1] + e1[1] * f)}" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>`;
            const m = [rr.c[0] + e1[0] * rr.r * 0.86, rr.c[1] + e1[1] * rr.r * 0.86], t0 = Math.atan2(e1[1], e1[0]);
            const pz = Array.from({ length: 5 }, (_, i) => [m[0] + rr.r * 0.15 * Math.cos(t0 + Math.PI + 2 * Math.PI * i / 5), m[1] + rr.r * 0.15 * Math.sin(t0 + Math.PI + 2 * Math.PI * i / 5)])
              .map(q => { const w = [q[0] - rr.c[0], q[1] - rr.c[1]], D = Math.hypot(...w); return D > rr.r * 0.98 ? [rr.c[0] + w[0] / D * rr.r * 0.98, rr.c[1] + w[1] / D * rr.r * 0.98] : q; });
            s += `<path d="${rutaPx(pz)}" fill="currentColor" fill-opacity="0.22"/>`;
          }
          s += '</g>';
        }
      }
      return s;
    };
    return e;
  }
  ESCENAS.regular = regular;   // Polígonos regulares (etapa 11, bloque propio)
  // ---------- Áreas de regiones triangulares y cuadrangulares (3 dic, etapa 12; bloque propio) ----------
  // Dibujos de prueba bajo una figura de geo-figura que arma la teoría (contenido/teoria/geometria/areas-poligonales.js).
  // Afirmación: cada objeto es la región cuya área se mide: la chacra junto al canal, el terreno partido por una cerca, el
  // lote entre dos avenidas, el marco de madera, la cometa de papel y la plaza con su pileta. Fidelidad: la figura va a
  // escala de geo-figura; el objeto solo se pone debajo (las avenidas y el camino, como bandas del mapa, no a escala).
  //   { objeto: 'area', tipo: 'chacra' | 'terreno' | 'lote' | 'marco' | 'cometa' | 'plaza' | 'examen', figura,
  //     lamina: [id, …], canal: [id, id], estacas: [id, …]   (como en «metrica»)
  //     caminos: [[id, id], …]   un camino o una avenida: banda clara con su raya discontinua al medio
  //     marco: [id, …]           (marco) el marco de madera, grueso, sobre el contorno
  //     papel: [id, …], cola: id (cometa) el papel de la cometa y la cola que cuelga de ese punto
  //     pileta: id               (plaza) la pileta redonda con dos ondas
  //     cotas, ladosRot, libres: como en «metrica» }
  function area(d) {
    const tipo = d.tipo || 'examen';
    const e = metrica(Object.assign({}, d, { tipo: tipo === 'chacra' || tipo === 'terreno' ? tipo : 'examen' }));
    const ALT = { chacra: 'Una chacra triangular junto a un canal recto.', terreno: 'Un terreno triangular partido por una cerca.',
      lote: 'Un lote entre dos avenidas paralelas.', marco: 'Un marco de madera.', cometa: 'Una cometa de papel con sus dos varillas.',
      plaza: 'Una plaza con una pileta y caminos a sus esquinas.' };
    if (!(d.figura && d.figura.alt) && !d.alt && ALT[tipo]) e.fig.alt = ALT[tipo];
    const base = e.deco;
    e.deco = (g, corte) => {
      let s = base(g, corte);
      if (tipo === 'lote' || tipo === 'plaza') s += `<rect x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="6" fill="currentColor" fill-opacity="0.035"/>`;
      for (const [a, b] of d.caminos || []) {
        const p = g.S(a), q = g.S(b); if (!p || !q) continue;
        s += `<g data-objeto="camino" data-prueba="si"><path d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.09" stroke-width="16" stroke-linecap="butt"/>`
          + `<path d="${rutaPx([p, q], false)}" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="6 6"/></g>`;
      }
      const mk = (d.marco || []).map(id => g.S(id));
      if (mk.length >= 3 && mk.every(Boolean)) s += `<g data-objeto="marco" data-prueba="si"><path d="${rutaPx(mk)}" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="11" stroke-linejoin="miter"/>`
        + `<path d="${rutaPx(mk)}" fill="currentColor" fill-opacity="0.03"/></g>`;
      const pp = (d.papel || []).map(id => g.S(id));
      if (pp.length >= 3 && pp.every(Boolean)) {
        s += `<path data-objeto="cometa" data-prueba="si" d="${rutaPx(pp)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>`;
        const c = d.cola && g.S(d.cola);
        if (c) {
          let dd = `M${n(c[0])} ${n(c[1])}`; const k = 5, L = Math.min(60, g.alto - 8 - c[1]);
          for (let i = 1; i <= k; i++) dd += ` Q${n(c[0] + (i % 2 ? 9 : -9))} ${n(c[1] + L * (i - 0.5) / k)} ${n(c[0])} ${n(c[1] + L * i / k)}`;
          if (L > 10) s += `<path data-objeto="cola" data-prueba="si" d="${dd}" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>`;
        }
      }
      // El agua del canal: olas a lo largo de la franja, para que se reconozca sin leer (lector del cierre, 3 dic).
      if ((tipo === 'chacra') && d.canal) {
        const p = g.S(d.canal[0]), q = g.S(d.canal[1]);
        if (p && q) {
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], k = Math.max(2, Math.floor((L - 16) / 14));
          let w = '';
          for (let i = 0; i < k; i++) { const x0 = 8 + i * 14, a0 = [p[0] + u[0] * x0, p[1] + u[1] * x0]; w += `M${n(a0[0])} ${n(a0[1] + 1)}q3.5 -3 7 0t7 0`; }
          s += `<path data-objeto="agua" data-prueba="si" d="${w}" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1" stroke-linecap="round"/>`;
        }
      }
      const pl = d.pileta && g.S(d.pileta);
      if (pl) s += `<g data-objeto="pileta" data-prueba="si"><circle cx="${n(pl[0])}" cy="${n(pl[1])}" r="11" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.3" stroke-width="3"/>`
        + `<path d="M${n(pl[0] - 6)} ${n(pl[1] - 2)} q3 -2 6 0 t6 0" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1"/>`
        + `<path d="M${n(pl[0] - 6)} ${n(pl[1] + 3)} q3 -2 6 0 t6 0" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1"/>`
        // El chorro del centro, con sus gotas a los lados: una pileta y no un círculo cualquiera (lector del cierre).
        + `<path d="M${n(pl[0])} ${n(pl[1] - 1)}v-9M${n(pl[0])} ${n(pl[1] - 10)}q-4 1 -6 6M${n(pl[0])} ${n(pl[1] - 10)}q4 1 6 6" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/></g>`;
      return s;
    };
    return e;
  }
  ESCENAS.area = area;   // Áreas de regiones triangulares y cuadrangulares (etapa 12, bloque propio)
  // ---------- Longitud de la circunferencia y áreas circulares (3 dic, etapa 13; bloque propio) ----------
  // Dibujos de prueba bajo una figura de geo-figura que arma la teoría (contenido/teoria/geometria/
  // longitud-y-areas-circulares.js). Afirmación: el borde redondo del objeto es la circunferencia de la figura y lo que
  // cubre por dentro es su región: la rueda de bicicleta con la vuelta desenrollada en el piso, la torta en su plato, el
  // jardín con su aspersor, la pileta con la vereda que la rodea, la ventana redonda con su marco, los andenes en anillo
  // y la caja con latas. Fidelidad: la figura va a escala de geo-figura; el objeto solo se pone debajo.
  //   { objeto: 'circular', tipo: 'rueda' | 'torta' | 'jardin' | 'pileta' | 'ventana' | 'andenes' | 'caja' | 'parabrisas' | 'examen', figura,
  //     rueda: { centro, r }     (rueda) la llanta gruesa, los rayos y el eje
  //     piso: y                  (rueda) el piso horizontal a esa altura del plano, rayado por debajo
  //     plato: { centro, r }     (torta) el plato bajo la torta
  //     aspersor: id             (jardin) el aspersor en ese punto
  //     agua: { centro, r }      (pileta) el agua con dos ondas
  //     marco: { centro, r }     (ventana) el marco grueso de la ventana redonda
  //     anillos: { centro, radios: [...] }   (andenes) los muros de piedra de cada andén
  //     caja: [id × 4]           (caja) el borde de la caja de cartón
  //     vidrio: [id | [x, y], …], eje: id   (parabrisas) el vidrio del auto y el eje del limpiaparabrisas
  //     brazo: { de, a, goma: [id, id] }      (parabrisas) el brazo de la plumilla y su goma (3 dic)
  //     carretilla: true         (rueda) la tolva, el mango y la pata de una carretilla sobre la primera rueda (3 dic)
  //     topes: [id, id]          (jardin) los dos topes del aspersor (3 dic)
  //     ojos: [{ centro, r }]    (ojo) el contorno de cada ojo alrededor de su iris de radio r (3 dic)
  //   rueda y plato aceptan también una lista (dos ruedas, dos tortas).
  //     cotas, ladosRot, libres: como en «metrica» }
  //   Lo nuevo de este bloque, solo en sus escenas: el contorno de cada circunferencia y arco de la figura, el piso y la
  //   llanta son obstáculo para los rótulos (como en «redondo»).
  function circular(d) {
    const tipo = d.tipo || 'examen';
    const e = metrica(Object.assign({}, d, { tipo: 'examen', redondo: undefined }));
    const ALT = { rueda: 'Una rueda de bicicleta sobre el piso.', torta: 'Una torta redonda sobre su plato.', jardin: 'Un jardín con un aspersor que gira.',
      pileta: 'Una pileta redonda con una vereda alrededor.', ventana: 'Una ventana redonda con su marco.', andenes: 'Andenes en anillo, vistos desde arriba.',
      caja: 'Latas redondas dentro de una caja.', parabrisas: 'El limpiaparabrisas sobre el vidrio de un auto.', ojo: 'Dos ojos de frente.' };
    if (!(d.figura && d.figura.alt) && !d.alt && ALT[tipo]) e.fig.alt = ALT[tipo];
    const fig = e.fig;
    const xy = c => (typeof c === 'string' ? (q => (q ? [q.x, q.y] : null))((fig.puntos || []).find(q => q.id === c)) : c);
    const disco = (g, c) => { const k = c && xy(c.centro); if (!k) return null; const a = g.S(k), b = g.S([k[0] + c.r, k[1]]); return a && b ? { c: a, r: Math.abs(b[0] - a[0]) } : null; };
    const contorno = (g, c) => { const k = g.S(c.centro); if (!k) return []; const de = c.de === undefined ? 0 : c.de, a = c.a === undefined ? 360 : c.a, nn = Math.max(6, Math.ceil(Math.abs(a - de) / 7.5));
      return Array.from({ length: nn + 1 }, (_, i) => { const t = (de + (a - de) * i / nn) * RAD; return [k[0] + c.r * g.s * Math.cos(t), k[1] - c.r * g.s * Math.sin(t)]; }); };
    // Las piezas de la carretilla, en píxeles, a la medida de la primera rueda (en radios de la rueda desde su eje).
    const carretilla = g => {
      const ru = tipo === 'rueda' && d.carretilla && disco(g, [].concat(d.rueda || [])[0]);
      if (!ru) return null;
      const P = (x, y) => [ru.c[0] + x * ru.r, ru.c[1] + y * ru.r];
      return { tolva: [P(0.35, -1.75), P(2.75, -1.75), P(2.3, -1.1), P(0.75, -1.1)], mango: [P(2.05, -1.2), P(3.6, -0.95)], pata: [P(2.15, -1.1), P(2.15, 1)], soporte: [P(0, 0), P(0.95, -1.1)] };
    };
    const fondo = () => `<rect x="8" y="8" width="${W - 16}" height="__H__" rx="6" fill="currentColor" fill-opacity="0.035"/>`;
    const base = e.deco, baseExtra = e.extra;
    e.deco = (g, corte) => {
      let s = base(g, corte);
      if (tipo === 'jardin' || tipo === 'pileta' || tipo === 'andenes') s += fondo().replace('__H__', n(g.alto - 16));
      if (tipo === 'ventana') s += `<rect data-objeto="pared" data-prueba="si" x="8" y="8" width="${W - 16}" height="${n(g.alto - 16)}" rx="4" fill="currentColor" fill-opacity="0.05"/>`;
      if (tipo === 'rueda' && d.piso !== undefined) {
        const t = g.S([0, d.piso]);
        if (t) { s += `<g data-objeto="piso" data-prueba="si"><line x1="${n(M)}" y1="${n(t[1])}" x2="${n(W - M)}" y2="${n(t[1])}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4"/>`;
          for (let x = M + 7; x < W - M - 6; x += 9) s += `<line x1="${n(x)}" y1="${n(t[1] + 2)}" x2="${n(x - 6)}" y2="${n(t[1] + 9)}" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>`;
          s += '</g>'; }
      }
      // La carretilla (auditoría del 3 dic): la tolva sobre la rueda, el mango hacia atrás y la pata hasta el piso.
      const ca = carretilla(g);
      if (ca) s += `<g data-objeto="carretilla" data-prueba="si"><path d="${rutaPx(ca.tolva)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.45" stroke-width="2" stroke-linejoin="round"/>`
        + [ca.mango, ca.pata, ca.soporte].map(l => `<line x1="${n(l[0][0])}" y1="${n(l[0][1])}" x2="${n(l[1][0])}" y2="${n(l[1][1])}" stroke="currentColor" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>`).join('') + '</g>';
      for (const ru of tipo === 'rueda' ? [].concat(d.rueda || []).map(c => disco(g, c)).filter(Boolean) : []) {
        s += `<g data-objeto="rueda" data-prueba="si"><circle cx="${n(ru.c[0])}" cy="${n(ru.c[1])}" r="${n(ru.r)}" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="7"/>`;
        for (let k = 0; k < 12; k++) { const t = k * 30 * RAD; s += `<line x1="${n(ru.c[0] + 4 * Math.cos(t))}" y1="${n(ru.c[1] + 4 * Math.sin(t))}" x2="${n(ru.c[0] + (ru.r - 4) * Math.cos(t))}" y2="${n(ru.c[1] + (ru.r - 4) * Math.sin(t))}" stroke="currentColor" stroke-opacity="0.18" stroke-width="0.9"/>`; }
        s += `<circle cx="${n(ru.c[0])}" cy="${n(ru.c[1])}" r="4" fill="currentColor" fill-opacity="0.35"/></g>`;
      }
      for (const pl of tipo === 'torta' ? [].concat(d.plato || []).map(c => disco(g, c)).filter(Boolean) : []) s += `<g data-objeto="plato" data-prueba="si"><circle cx="${n(pl.c[0])}" cy="${n(pl.c[1])}" r="${n(pl.r)}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>`
        + `<circle cx="${n(pl.c[0])}" cy="${n(pl.c[1])}" r="${n(pl.r * 0.93)}" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/></g>`;
      const ag = tipo === 'pileta' && disco(g, d.agua);
      if (ag) s += `<g data-objeto="agua" data-prueba="si"><circle cx="${n(ag.c[0])}" cy="${n(ag.c[1])}" r="${n(ag.r)}" fill="currentColor" fill-opacity="0.05"/>`
        + [-0.3, 0.25].map(k => { const y = ag.c[1] + k * ag.r, w = ag.r * 0.5, x0 = ag.c[0] - w; return `<path d="M${n(x0)} ${n(y)} q${n(w / 4)} -3 ${n(w / 2)} 0 t${n(w / 2)} 0 t${n(w / 2)} 0 t${n(w / 2)} 0" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1"/>`; }).join('') + '</g>';
      const mk = tipo === 'ventana' && disco(g, d.marco);
      if (mk) s += `<g data-objeto="marco" data-prueba="si"><circle cx="${n(mk.c[0])}" cy="${n(mk.c[1])}" r="${n(mk.r)}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.22" stroke-width="9"/></g>`;
      if (tipo === 'andenes' && d.anillos) {
        const k = xy(d.anillos.centro), c = k && g.S(k);
        if (c) s += `<g data-objeto="andenes" data-prueba="si">` + d.anillos.radios.map((r, i) => `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r * g.s)}" fill="currentColor" fill-opacity="${i % 2 ? 0.05 : 0.09}" stroke="currentColor" stroke-opacity="0.3" stroke-width="2.5"/>`).reverse().join('') + '</g>';
      }
      const cj = (d.caja || []).map(id => g.S(id));
      if (tipo === 'caja' && cj.length >= 3 && cj.every(Boolean)) s += `<path data-objeto="caja" data-prueba="si" d="${rutaPx(cj)}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.3" stroke-width="5" stroke-linejoin="round"/>`;
      const vd = (d.vidrio || []).map(c => g.S(c));
      if (tipo === 'parabrisas' && vd.length >= 3 && vd.every(Boolean)) s += `<path data-objeto="vidrio" data-prueba="si" d="${rutaPx(vd)}" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.3" stroke-width="2" stroke-linejoin="round"/>`;
      const ej = tipo === 'parabrisas' && d.eje && g.S(d.eje);
      if (ej) s += `<circle data-objeto="eje" data-prueba="si" cx="${n(ej[0])}" cy="${n(ej[1])}" r="5" fill="currentColor" fill-opacity="0.5"/>`;
      const as = tipo === 'jardin' && d.aspersor && g.S(d.aspersor);
      // El ojo (3 dic): el contorno de almendra alrededor de cada iris, con sus pestañas de arriba.
      for (const oj of tipo === 'ojo' ? (d.ojos || []).map(c => disco(g, c)).filter(Boolean) : []) {
        const [x, y] = oj.c, w = oj.r * 1.6, h = oj.r * 1.2;
        s += `<g data-objeto="ojo" data-prueba="si"><path d="M${n(x - w)} ${n(y)}Q${n(x)} ${n(y - 2 * h)} ${n(x + w)} ${n(y)}Q${n(x)} ${n(y + 2 * h)} ${n(x - w)} ${n(y)}Z" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.55" stroke-width="2"/>`
          + [-0.6, -0.3, 0, 0.3, 0.6].map(k => { const px = x + k * w, py = y - h * (1 - k * k) - 1; return `<line x1="${n(px)}" y1="${n(py)}" x2="${n(px + k * 4)}" y2="${n(py - 6)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4" stroke-linecap="round"/>`; }).join('') + '</g>';
      }
      // El aspersor: la cabeza con sus cuatro boquillas y, si se piden, los dos topes en el borde de lo que moja.
      if (as) s += `<g data-objeto="aspersor" data-prueba="si">` + [0, 90, 180, 270].map(k => { const t = (k + 45) * RAD; return `<line x1="${n(as[0] + 6 * Math.cos(t))}" y1="${n(as[1] + 6 * Math.sin(t))}" x2="${n(as[0] + 10 * Math.cos(t))}" y2="${n(as[1] + 10 * Math.sin(t))}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`; }).join('')
        + `<circle cx="${n(as[0])}" cy="${n(as[1])}" r="6.5" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/><circle cx="${n(as[0])}" cy="${n(as[1])}" r="2.4" fill="currentColor"/></g>`;
      for (const tp of tipo === 'jardin' ? (d.topes || []).map(id => g.S(id)).filter(Boolean) : []) s += `<rect data-objeto="tope" data-prueba="si" x="${n(tp[0] - 3.5)}" y="${n(tp[1] - 3.5)}" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.55"/>`;
      // La plumilla: el brazo del eje a la punta y la goma, más gruesa, en el borde donde está ahora.
      const br = tipo === 'parabrisas' && d.brazo && [d.brazo.de, d.brazo.a, ...(d.brazo.goma || [])].map(id => g.S(id));
      if (br && br.every(Boolean)) s += `<g data-objeto="plumilla" data-prueba="si"><line x1="${n(br[0][0])}" y1="${n(br[0][1])}" x2="${n(br[1][0])}" y2="${n(br[1][1])}" stroke="currentColor" stroke-opacity="0.5" stroke-width="3.5" stroke-linecap="round"/>`
        + (br.length >= 4 ? `<line x1="${n(br[2][0])}" y1="${n(br[2][1])}" x2="${n(br[3][0])}" y2="${n(br[3][1])}" stroke="currentColor" stroke-opacity="0.8" stroke-width="6.5" stroke-linecap="round"/>` : '') + '</g>';
      return s;
    };
    e.extra = (g, corte) => {
      const o = baseExtra ? baseExtra(g, corte) : { svg: '', lineas: [], cajas: [] };
      const lineas = (o.lineas || []).slice();
      for (const c of (fig.circulos || []).filter(x => ve(x, corte))) lineas.push(...bordes(contorno(g, c), false));
      for (const c of (fig.arcos || []).filter(x => ve(x, corte))) lineas.push(...bordes(contorno(g, c), false));
      // El rayado bajo el piso también es obstáculo: ningún rótulo va debajo del piso.
      if (tipo === 'rueda' && d.piso !== undefined) { const t = g.S([0, d.piso]); if (t) lineas.push([[M, t[1]], [W - M, t[1]]], ...[9, 18, 27, 36].map(k => [[M, t[1] + k], [W - M, t[1] + k]])); }
      const as = tipo === 'jardin' && d.aspersor && g.S(d.aspersor);
      if (as) lineas.push(...bordes([[as[0] - 10, as[1] - 10], [as[0] + 10, as[1] - 10], [as[0] + 10, as[1] + 10], [as[0] - 10, as[1] + 10]]));
      const ca = carretilla(g);
      if (ca) lineas.push(...bordes(ca.tolva), ca.mango, ca.pata, ca.soporte);
      return { svg: o.svg || '', lineas, cajas: o.cajas || [] };
    };
    return e;
  }
  ESCENAS.circular = circular;   // Longitud de la circunferencia y áreas circulares (etapa 13, bloque propio)
  // manija: el id del punto que el juego arrastra; su letra se aleja 8 px más (la manija, de radio 13, la tapaba).
  const escena = d => {
    const e = ESCENAS[d.objeto](d);
    if (d.manija && e.fig) e.fig = Object.assign({}, e.fig, { puntos: (e.fig.puntos || []).map(q => (q.id === d.manija && q.rotulo ? Object.assign({}, q, { lejos: 8 }) : q)) });
    return e;
  };
  // Un trazo punteado que pasa por el vértice de un rótulo «centro» (la bisectriz, o la paralela auxiliar por V) y cruza
  // su caja: dónde se corta. Devuelve { S, E, c0, c1, t0, t1 } en pantalla (S y E, sus puntas; la recta, hasta 4 px del
  // borde como la dibuja geo-figura) o null.
  function cortePunteado(g, l, centrados) {
    let S = g.S(l.de), E = g.S(l.a);
    if (!S || !E) return null;
    if (l.recta) {
      const d = [E[0] - S[0], E[1] - S[1]];
      let t0 = -Infinity, t1 = Infinity;
      for (const [k, hi] of [[0, W], [1, g.alto]]) {
        if (Math.abs(d[k]) < 1e-12) continue;
        let u = (4 - S[k]) / d[k], v = (hi - 4 - S[k]) / d[k]; if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u); t1 = Math.min(t1, v);
      }
      if (!(t0 < t1)) return null;
      [S, E] = [[S[0] + d[0] * t0, S[1] + d[1] * t0], [S[0] + d[0] * t1, S[1] + d[1] * t1]];
    }
    const u = [E[0] - S[0], E[1] - S[1]], L = Math.hypot(...u) || 1;
    for (const c of centrados) {
      const V = g.S(c.en), dist = Math.abs((V[0] - S[0]) * u[1] - (V[1] - S[1]) * u[0]) / L;
      if (dist > 1) continue;
      const b = { x0: c.caja.x0 - 3, x1: c.caja.x1 + 3, y0: c.caja.y0 - 3, y1: c.caja.y1 + 3 };
      let t0 = null, t1 = null;
      for (let k = 0; k <= 2 * L; k++) { const t = k / (2 * L), x = S[0] + u[0] * t, y = S[1] + u[1] * t; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) { if (t0 === null) t0 = t; t1 = t; } }
      if (t0 === null) continue;
      return { S, E, t0, t1, c0: [S[0] + u[0] * t0, S[1] + u[1] * t0], c1: [S[0] + u[0] * t1, S[1] + u[1] * t1] };
    }
    return null;
  }
  function dibujarEscena(d, estado = {}) {
    const G = GF(), e = escena(d), fig = e.fig, g = G.geometria(fig);
    const corte = Math.max(0, (estado && estado.corte) || 0);
    const angs = prepararAngulos(g, fig, corte);
    // Un ángulo recto que se pide («?» o una letra en tinta) se dibuja con arco, no con el cuadradito: el cuadradito
    // diría la respuesta. Su lado «de» se gira 0,02° (no se ve; la medida no cambia a la vista).
    const extra = [];
    const conArcoRecto = angs.map((a, k) => {
      // (arcoRecto: el recto entre dos bisectrices también va con arco, para que se vea de dónde a dónde va; auditoría.)
      // También un recto rotulado con una expresión («9k», «3x», «x + 30°»): el cuadradito diría cuánto vale x. Solo un
      // rótulo en grados («90°») o ninguno (el recto que da el enunciado) lleva el cuadradito.
      const tx = a.texto === undefined || a.texto === null ? '' : String(a.texto).trim();
      const pedido = a.arcoRecto || (tx !== '' && !/^\d+([.,]\d+)?°$/.test(tx));
      // (Con otro rayo adentro, su rótulo va en un hueco (_sec), pero el arco es el del ángulo entero: también se mira
      // el entero, o ∠BAD = 90° con AC adentro salía con el cuadradito.)
      const { dt } = sectorEn(g, Object.assign({}, a, { _sec: undefined, sector: undefined }));
      if (!pedido || Math.abs(Math.abs(dt) - Math.PI / 2) > 1e-3) return a;
      const V = g.P(a.en), D = g.P(a.de), t = Math.atan2(D[1] - V[1], D[0] - V[0]) + (dt < 0 ? 1 : -1) * 0.02 * RAD;
      extra.push({ id: `~${k}`, x: V[0] + Math.cos(t), y: V[1] + Math.sin(t), sinPunto: true });
      return Object.assign({}, a, { de: `~${k}` });
    });
    const ex = extraDe(e.datos || d, e, g, corte);
    let enc = ex.svg;
    const puestos = letras(g, fig, corte, e.ls ? e.ls(g) : []).concat(ex.cajas), lineas = trazos(g, fig, corte).concat(ex.lineas), centrados = [];
    for (const an of angs) if (an.texto !== undefined && an.texto !== null && an.texto !== '' && ve(an, corte)) {
      const z = separar(g, an, puestos, lineas); puestos.push(z.caja); enc += rotuloAngulo(g, an, z);
      if (an.centro) centrados.push({ en: an.en, caja: z.caja });
    }
    // El rótulo de un ángulo entero va sobre su bisectriz (centro: true), más afuera que sus partes (auditoría, 17 nov:
    // en el hueco de una mitad, «76°» se leía como la mitad). Si un rayo punteado de su vértice (la bisectriz) pasa por
    // debajo del rótulo, se corta ahí y sigue después.
    const segs = [], cortes = [];
    for (const l of fig.segmentos || []) {
      const cortar = l.discontinua && ve(l, corte) ? cortePunteado(g, l, centrados) : null;
      if (!cortar) { segs.push(l); continue; }
      const k = cortes.length / 4, pl = q => G.aPlano(fig, { x: q[0], y: q[1] });
      const ids = ['s', 'a', 'b', 'e'].map(x => `~c${k}${x}`);
      [cortar.S, cortar.c0, cortar.c1, cortar.E].forEach((q, i) => { const r = pl(q); cortes.push({ id: ids[i], x: r[0], y: r[1], sinPunto: true }); });
      const base = Object.assign({}, l); delete base.recta;
      if (cortar.t0 > 0.02) segs.push(Object.assign({}, base, { de: ids[0], a: ids[1] }));
      if (cortar.t1 < 0.98) segs.push(Object.assign({}, base, { de: ids[2], a: ids[3] }));
    }
    const sin = Object.assign({}, fig, { puntos: [...(fig.puntos || []), ...extra, ...cortes], segmentos: segs, angulos: conArcoRecto.map(a => Object.assign({}, a, { texto: undefined })) });
    const svg = G.dibujar(sin, { corte });
    if (e.encima) enc += e.encima(g, corte);
    const deco = e.deco ? `<g class="kit-objeto" data-objeto="${d.objeto}" data-prueba="si">${e.deco(g, corte)}</g>` : '';
    return svg.replace(/^(<svg[^>]*>)/, m => m + deco).replace(/<\/svg>$/, () => `${enc}</svg>`);
  }
  // ¿Caben los rótulos de una escena? Los pone como dibujarEscena y revisa que ninguno salga del lienzo ni pise otro
  // rótulo, una letra, un lado (salvo el rayo que se corta bajo un rótulo «centro») o un arco. La teoría arma otro caso si
  // no caben (como el generador con rotular).
  // Los rótulos de los ángulos de una escena, como se dibujan: [{ an, x, y, caja }] (en pantalla), con los ángulos ya
  // preparados (angs) y las letras (fijos). Lo usan escenaCabe y las pruebas («cada rótulo dentro de su ángulo»).
  function rotulos(d, corte = Infinity) {
    const G = GF(), e = escena(d), fig = e.fig, g = G.geometria(fig), angs = prepararAngulos(g, fig, corte);
    const ex = extraDe(e.datos || d, e, g, corte), letrasC = letras(g, fig, corte, e.ls ? e.ls(g) : []);
    const puestos = letrasC.concat(ex.cajas), fijos = puestos.slice(), lineas = trazos(g, fig, corte).concat(ex.lineas), rot = [];
    for (const an of angs) if (an.texto !== undefined && an.texto !== null && an.texto !== '' && ve(an, corte)) {
      const z = separar(g, an, puestos, lineas); puestos.push(z.caja); rot.push({ an, x: z.x, y: z.y, caja: z.caja });
    }
    return { g, fig, angs, fijos, rot, ex, letrasC, lineas, vertice: id => g.S(id) };
  }
  function escenaCabe(d, corte = Infinity) {
    const { g, fig, angs, fijos, rot, ex, letrasC, lineas } = rotulos(d, corte);
    // Lo que la escena escribe por su cuenta (medidas de lados, letras de los pies, rótulos sueltos): dentro del lienzo,
    // sin pisar letras ni otro rótulo suyo, sin tocar un trazo (también las llaves y los objetos) ni un arco.
    // Las rayitas de «ángulos iguales» sobre los arcos (geo-figura las pone a ±6 px del arco): también son trazos.
    const rayitas = [];
    for (const a of angs) {
      if (!ve(a, corte) || !a.rayita) continue;
      const { c, t1, dt } = sectorEn(g, Object.assign({}, a, { _sec: undefined, sector: undefined })), r = a.radio || 26;
      for (let k = 0; k < a.rayita; k++) { const t = t1 + dt / 2 + (k - (a.rayita - 1) / 2) * (7 / r); rayitas.push([[c[0] + (r - 6) * Math.cos(t), c[1] + (r - 6) * Math.sin(t)], [c[0] + (r + 6) * Math.cos(t), c[1] + (r + 6) * Math.sin(t)]]); }
    }
    const rayitaToca = b => rayitas.some(([p, q]) => tocaCaja(p, q, { x0: b.x0 - 1.5, x1: b.x1 + 1.5, y0: b.y0 - 1.5, y1: b.y1 + 1.5 }));
    const arcoToca = b => rayitaToca(b) || angs.some(a => {
      if (!ve(a, corte)) return false;
      const { c, t1, dt } = sectorEn(g, Object.assign({}, a, { _sec: undefined, sector: undefined }));
      for (let k = 0; k <= extraArcos(a); k += 5) {
        const r = (a.radio || 26) + k;
        for (let i = 0; i <= 24; i++) { const t = t1 + dt * i / 24, x = c[0] + r * Math.cos(t), y = c[1] + r * Math.sin(t); if (x > b.x0 - 1.5 && x < b.x1 + 1.5 && y > b.y0 - 1.5 && y < b.y1 + 1.5) return true; }
      }
      return false;
    });
    for (const [k, b] of ex.cajas.entries()) {
      if (b.x0 < M || b.x1 > W - M || b.y0 < M || b.y1 > g.alto - M) return false;
      if (letrasC.some(q => chocan(b, q, 0)) || ex.cajas.some((o, j) => j !== k && chocan(b, o, 0))) return false;
      if (lineas.some(([p, q]) => tocaCaja(p, q, { x0: b.x0 - 2, x1: b.x1 + 2, y0: b.y0 - 2, y1: b.y1 + 2 }))) return false;
      if (arcoToca(b)) return false;
    }
    for (const [k, { an, caja: b }] of rot.entries()) {
      if (b.x0 < M || b.x1 > W - M || b.y0 < M || b.y1 > g.alto - M) return false;
      if (fijos.some(q => chocan(b, q, 0)) || rot.some((o, j) => j !== k && chocan(b, o.caja, 0))) return false;
      // Ningún rótulo toca un trazo recto, tampoco la punteada que pasa por su vértice (ronda 2 del lector, 18 nov).
      for (const l of (fig.segmentos || []).filter(x => ve(x, corte))) {
        const [p, q] = trazos(g, { segmentos: [l] }, corte)[0] || [];
        if (p && tocaCaja(p, q, { x0: b.x0 - 2, x1: b.x1 + 2, y0: b.y0 - 2, y1: b.y1 + 2 })) return false;
      }
      if (ex.lineas.some(([p, q]) => tocaCaja(p, q, { x0: b.x0 - 2, x1: b.x1 + 2, y0: b.y0 - 2, y1: b.y1 + 2 }))) return false;
      if (rayitaToca(b)) return false;
      // El rótulo queda más cerca de su arco que del arco de un ángulo entero («centro») del mismo vértice que pase por ahí.
      if (!an.sector && !an._sec) {
        const c = g.S(an.en), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, dd = Math.hypot(cx - c[0], cy - c[1]), t = Math.atan2(cy - c[1], cx - c[0]), propio = Math.abs(dd - (an.radio || 26));
        for (const o of angs) {
          if (o === an || !o.centro || o.en !== an.en || !ve(o, corte)) continue;
          const sc = sectorEn(g, Object.assign({}, o, { _sec: undefined, sector: undefined })), lo = sc.dt >= 0 ? sc.t1 : sc.t1 + sc.dt, w = Math.abs(sc.dt), x = norm(t - lo);
          if (x > 0.02 && x < w - 0.02 && Math.abs(dd - (o.radio || 26)) < propio) return false;
        }
      }
      for (const a of angs) {
        if (!ve(a, corte)) continue;
        const { c, t1, dt } = sectorEn(g, Object.assign({}, a, { _sec: undefined, sector: undefined }));
        for (let k = 0; k <= extraArcos(a); k += 5) {
          const r = (a.radio || 26) + k;
          for (let i = 0; i <= 24; i++) { const t = t1 + dt * i / 24, x = c[0] + r * Math.cos(t), y = c[1] + r * Math.sin(t); if (x > b.x0 - 1.5 && x < b.x1 + 1.5 && y > b.y0 - 1.5 && y < b.y1 + 1.5) return false; }
        }
      }
    }
    return true;
  }

  // Gesto directo en una escena: del plano a la pantalla y de vuelta (las coordenadas de geo-figura).
  const aPantalla = (d, p) => GF().aPantalla(escena(d).fig, p);
  const aPlano = (d, q) => GF().aPlano(escena(d).fig, q);

  function alt(d = {}) {
    if (ESCENAS[d.objeto]) { const fg = escena(d).fig; return fg.alt || GF().alt(fg); }
    const que = d.objeto === 'recta' ? 'Una recta con los puntos' : d.objeto === 'soga' ? 'Una soga de tira y afloja en el patio, con los puntos' : 'Una carretera recta vista desde arriba, con los paraderos';
    const pts = (d.puntos || []).map(q => `${q.id}${+q.alto > 0 ? ` (fuera de la carretera, a ${f(+q.alto)} de ella)` : ''}`).join(', ');
    const ts = (d.tramos || []).map(t => `${nombre(t)}: ${textoEn(t.texto, Infinity) || 'sin medida'}`).join('; ');
    return `${que} ${pts || 'sin puntos'}${ts ? `. Tramos ${ts}` : ''}${d.combi !== undefined && d.objeto !== 'recta' ? '. Una combi en la pista' : ''}.`;
  }

  return { id: 'geo-objeto', dibujar, alt, geometria, marco, colores, colorDe, marcas, marcasCaben, HOLGURA_MARCA, ALTO_ARCO, PASO_ARCO, escenaCabe, rotulos, angulosListos: (d, corte = Infinity) => { const fg = escena(d).fig; return prepararAngulos(GF().geometria(fg), fg, corte); }, OBJETOS, ESCENAS: Object.keys(ESCENAS), escena, lugarRotulo, aPantalla, aPlano, acomodarLetras, constantes: { W, H, M, TOP, BOT, CENTRO, LETRA, NIVEL, X0, X1 } };
});
