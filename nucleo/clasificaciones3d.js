/*
 * Las clasificaciones de la historia (22 dic 2026; docs/3d.md): el cálculo de la mesa 3D «De las tríadas a la tabla» de
 * quimica.tabla-periodica (pieza quim-clasificaciones-3d). Pedido de Karma: «mostrar las diferencias entre la tabla
 * periódica actual y las triadas de Dobereiner, la de Mendeleev, la helicoidal». Sin DOM ni three.js (regla 1): la pieza
 * solo dibuja lo que este módulo calcula. Funciona en el navegador (window.Clasificaciones3D) y en Node.
 *
 * Las MISMAS dieciséis cartas se reacomodan en cuatro clasificaciones:
 *   triadas     Döbereiner (1829): grupos de tres de propiedades parecidas; la masa del medio es casi el promedio de las
 *               otras dos. Cada tríada va sobre una regla que va de la masa menor a la mayor: la flecha marca el punto
 *               medio (el promedio) y la carta del medio cae en su masa real. Límite: solo halló unas pocas; el Al y el
 *               Si quedan sueltos.
 *   helice      Chancourtois (1862), el «tornillo telúrico»: por masa sobre una hélice que da una vuelta cada 16
 *               unidades de masa; los parecidos debían quedar en una misma vertical. Límite: con masas grandes, la
 *               familia se sale de su vertical (el desvío, en grados, lo calcula desvio()).
 *   mendeleiev  Mendeléiev (tabla de 1871): por masa, en columnas por valencia (I a VII), con huecos para lo que no se
 *               conocía (eka-aluminio y eka-silicio) y con el Te antes que el I aunque pese más.
 *   actual      Hoy (Moseley, 1913): por número atómico Z, en grupos y periodos. Ga y Ge llenan los huecos y el Te va
 *               antes que el I porque su Z es menor: deja de ser excepción.
 * Las masas son las de hoy en las cuatro (así se comparan con el mismo dato); los autores usaron las de su época.
 *
 * Datos de hoy: masas atómicas y Z de nucleo/kit/tabla/datos.js (CIAAW 2024, abreviadas); la prueba las compara.
 * Datos históricos (no están en el repo; DE MEMORIA, POR COTEJAR; van marcados así en la tarjeta de revisión):
 *   - Döbereiner, tríadas, 1829 (la primera, Ca–Sr–Ba, en 1817); Chancourtois, 1862, hélice de 16 unidades por vuelta;
 *     Mendeléiev, tabla de 1871 con eka-aluminio (masa 68) y eka-silicio (masa 72); galio hallado en 1875 y germanio en
 *     1886 (estas dos fechas ya están en la unidad); Moseley, 1913.
 *     Fuentes: OpenStax, Chemistry 2e, §2.5; E. Scerri, «The Periodic Table: Its Story and Its Significance» (Oxford,
 *     2.ª ed. 2020), caps. 2 a 5; D. Mendeléiev, «Die periodische Gesetzmässigkeit der chemischen Elemente», Annalen der
 *     Chemie, Supplementband 8 (1871).
 *   - Las filas de la tabla de 1871 (las «series»): las de esta mesa son las de sus series 2 a 8, sin los elementos que
 *     la mesa no trae (Be, Mg, P, Cu, Zn, As, Rb, Ag, Cd, In, Sn, Sb, Cs…).
 *
 * Funciones:
 *   ELEMENTOS, elemento(s), FAMILIAS, ORDEN_FAMILIAS, MODOS, ORDEN_MODOS, FOCOS, ORDEN_FOCOS, PREDICCIONES
 *   triada(fam) → { a, b, c, promedio, real, error, fraccion }; mejorTriada() → la familia de error menor
 *   vueltaHelice(m) → posición en la vuelta, de 0 a 16; desvio(fam) → { peor, grados } (respecto del más liviano)
 *   mejorVertical(), peorVertical()
 *   conocido(s, modo) → si el elemento ya se conocía en la época de esa clasificación
 *   criterio(modo) → 'masa' o 'Z'; excepcionTeI(modo) → true si el Te va antes que el I contra su criterio
 *   lectura(modo, foco) → partes de texto ({ var: 'z' | 'grupo', t } para lo que va de color)
 *   escena({ modo, foco, giro }) → lo que dibuja la pieza
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Clasificaciones3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // [símbolo, nombre, Z, masa de hoy, familia, grupo de hoy, periodo, grupo de Mendeléiev, fila (serie − 2) de 1871]
  const FILAS = [
    ['Li', 'litio', 3, 6.94, 'alcalinos', 1, 2, 'I', 0],
    ['Na', 'sodio', 11, 22.99, 'alcalinos', 1, 3, 'I', 1],
    ['K', 'potasio', 19, 39.098, 'alcalinos', 1, 4, 'I', 2],
    ['Ca', 'calcio', 20, 40.078, 'alcalinoterreos', 2, 4, 'II', 2],
    ['Sr', 'estroncio', 38, 87.62, 'alcalinoterreos', 2, 5, 'II', 4],
    ['Ba', 'bario', 56, 137.33, 'alcalinoterreos', 2, 6, 'II', 6],
    ['Al', 'aluminio', 13, 26.982, null, 13, 3, 'III', 1],
    ['Ga', 'galio', 31, 69.723, null, 13, 4, 'III', 3],
    ['Si', 'silicio', 14, 28.085, null, 14, 3, 'IV', 1],
    ['Ge', 'germanio', 32, 72.63, null, 14, 4, 'IV', 3],
    ['S', 'azufre', 16, 32.06, 'anfigenos', 16, 3, 'VI', 1],
    ['Se', 'selenio', 34, 78.971, 'anfigenos', 16, 4, 'VI', 3],
    ['Te', 'telurio', 52, 127.6, 'anfigenos', 16, 5, 'VI', 5],
    ['Cl', 'cloro', 17, 35.45, 'halogenos', 17, 3, 'VII', 1],
    ['Br', 'bromo', 35, 79.904, 'halogenos', 17, 4, 'VII', 3],
    ['I', 'yodo', 53, 126.9, 'halogenos', 17, 5, 'VII', 5],
  ];
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const GRUPOS = [1, 2, 13, 14, 15, 16, 17];
  const ELEMENTOS = FILAS.map(([s, nombre, Z, masa, familia, grupo, periodo, romano, serie], i) => Object.freeze({
    i, s, nombre, Z, masa, familia, grupo, periodo, romano, serie, col: GRUPOS.indexOf(grupo) }));
  const POR_S = new Map(ELEMENTOS.map(e => [e.s, e]));
  const elemento = s => { const e = POR_S.get(s); if (!e) throw new Error(`elemento fuera de la mesa: ${s}`); return e; };

  // Las dos predicciones de Mendeléiev que esta mesa muestra (de memoria, por cotejar: ver el encabezado).
  const PREDICCIONES = {
    Ga: { eka: 'eka-aluminio', corto: 'eka-Al', masa: 68, hallado: 1875 },
    Ge: { eka: 'eka-silicio', corto: 'eka-Si', masa: 72, hallado: 1886 },
  };
  const FAMILIAS = {
    alcalinos: { id: 'alcalinos', nombre: 'Alcalinos', s: ['Li', 'Na', 'K'] },
    alcalinoterreos: { id: 'alcalinoterreos', nombre: 'Alcalinotérreos', s: ['Ca', 'Sr', 'Ba'] },
    anfigenos: { id: 'anfigenos', nombre: 'Anfígenos', s: ['S', 'Se', 'Te'] },
    halogenos: { id: 'halogenos', nombre: 'Halógenos', s: ['Cl', 'Br', 'I'] },
  };
  const ORDEN_FAMILIAS = ['alcalinos', 'alcalinoterreos', 'anfigenos', 'halogenos'];
  const FOCOS = Object.assign({}, ...ORDEN_FAMILIAS.map(f => ({ [f]: { id: f, nombre: FAMILIAS[f].nombre, s: FAMILIAS[f].s } })), {
    huecos: { id: 'huecos', nombre: 'Ga y Ge', s: ['Ga', 'Ge'] },
    'te-i': { id: 'te-i', nombre: 'Te e I', s: ['Te', 'I'] },
  });
  const ORDEN_FOCOS = [...ORDEN_FAMILIAS, 'huecos', 'te-i'];
  // criterio: placa al frente; limite: lo que falla (o, en la de hoy, lo que corrige), al fondo de la mesa.
  const MODOS = {
    triadas: { id: 'triadas', nombre: 'Tríadas, 1829', autor: 'Döbereiner', anio: 1829, ordena: 'masa',
      criterio: 'Döbereiner, 1829: de a tres, por masa', limite: 'Límite: solo halló unas pocas tríadas' },
    helice: { id: 'helice', nombre: 'Hélice, 1862', autor: 'Chancourtois', anio: 1862, ordena: 'masa',
      criterio: 'Chancourtois, 1862: hélice por masa', limite: 'Límite: las masas grandes se salen de la vertical' },
    mendeleiev: { id: 'mendeleiev', nombre: 'Mendeléiev, 1871', autor: 'Mendeléiev', anio: 1871, ordena: 'masa',
      criterio: 'Mendeléiev, 1871: masa y valencia', limite: 'Límite: Te e I van contra su masa' },
    actual: { id: 'actual', nombre: 'Hoy, por Z', autor: 'Moseley', anio: 1913, ordena: 'Z',
      criterio: 'Hoy (Moseley, 1913): por número atómico', limite: 'Corrige: con Z, Te e I ya van en orden' },
  };
  const ORDEN_MODOS = ['triadas', 'helice', 'mendeleiev', 'actual'];

  const num = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  const masaTxt = s => num(elemento(s).masa);

  // ---------- Tríadas ----------
  function triada(fam) {
    const F = FAMILIAS[fam];
    if (!F) throw new Error(`familia desconocida: ${fam}`);
    const [a, b, c] = F.s.map(elemento);
    const promedio = (a.masa + c.masa) / 2;
    return { a: a.s, b: b.s, c: c.s, promedio, real: b.masa, error: Math.abs(b.masa - promedio), fraccion: (b.masa - a.masa) / (c.masa - a.masa) };
  }
  const mejorTriada = () => ORDEN_FAMILIAS.reduce((m, f) => (triada(f).error < triada(m).error ? f : m));

  // ---------- Hélice ----------
  const VUELTA = 16;   // unidades de masa por vuelta (Chancourtois)
  const vueltaHelice = m => ((m % VUELTA) + VUELTA) % VUELTA;
  // Desvío de cada miembro respecto de la vertical del más liviano de la familia: la menor distancia sobre la vuelta.
  function desvio(fam) {
    const F = FAMILIAS[fam];
    if (!F) throw new Error(`familia desconocida: ${fam}`);
    const base = vueltaHelice(elemento(F.s[0]).masa);
    let peor = null, g = -1;
    for (const s of F.s.slice(1)) {
      const d = Math.abs(vueltaHelice(elemento(s).masa) - base), u = Math.min(d, VUELTA - d), gr = u / VUELTA * 360;
      if (gr > g) { g = gr; peor = s; }
    }
    return { base: F.s[0], peor, grados: g };
  }
  // La hélice gira para dejar al frente lo que se mira: la vertical de la familia, o el par Te–I (en grados).
  const frenteHelice = foco => (FAMILIAS[foco] ? vueltaHelice(elemento(FAMILIAS[foco].s[0]).masa) : foco === 'te-i' ? vueltaHelice(elemento('I').masa) : 0) / VUELTA * 360;
  // Qué tramo de la hélice encuadra la cámara: el de la familia (o el par) en foco, con aire arriba para la placa del
  // límite. Así las cartas que importan salen grandes; con «Ga y Ge» (aún no están en la hélice), la hélice entera.
  function encuadreHelice(foco) {
    const ms = FAMILIAS[foco] ? FAMILIAS[foco].s.map(s => elemento(s).masa) : foco === 'te-i' ? ['Te', 'I'].map(s => elemento(s).masa) : [0, HEL.mMax];
    // Abajo, aire para la placa; arriba, para el límite.
    const lo = HEL.Y0 + Math.min(...ms) * HEL.K - 2.1, hi = HEL.Y0 + Math.max(...ms) * HEL.K + 0.8;
    const alto = Math.max(hi - lo, 4.5) + 1.4, centro = (lo + hi) / 2 + 0.35;
    return { pivoteY: -centro, dist: Math.max(10, alto * 1.62), limiteY: centro + alto / 2 - 0.35 };
  }
  const mejorVertical = () => ORDEN_FAMILIAS.reduce((m, f) => (desvio(f).grados < desvio(m).grados ? f : m));
  const peorVertical = () => ORDEN_FAMILIAS.reduce((m, f) => (desvio(f).grados > desvio(m).grados ? f : m));

  // ---------- Épocas, criterios y la excepción Te–I ----------
  const conocido = (s, modo) => !PREDICCIONES[s] || PREDICCIONES[s].hallado <= MODOS[modo].anio;
  const criterio = modo => MODOS[modo].ordena;
  // Te va antes que I (su grupo, VI o 16, va antes que el VII o 17). Es excepción si el criterio es la masa: Te pesa más.
  const excepcionTeI = modo => modo === 'mendeleiev' && elemento('Te').masa > elemento('I').masa;

  // ---------- Dónde va cada carta ----------
  // Unidades de la escena: la mesa está en y = 0; x a la derecha; z hacia el alumno.
  const DX = 1.1, DZ = 1.22, CARTA = { ancho: 1.0, fondo: 1.08 };
  const MESA = { ancho: 9.2, fondo: 10.2 };
  // Hélice: las cartas (escala 0,96) van sentadas sobre la línea; una vuelta sube 16·K = 1,06, más que una carta.
  const HEL = { R: 2.45, Y0: 0.75, K: 0.066, escala: 0.96, mMax: 140, pivote: -5.6, vuelta: 16 };
  // Las tríadas, en dos columnas y dos filas (alcalinos y alcalinotérreos arriba; anfígenos y halógenos abajo), cada una
  // sobre su regla y con aire debajo para el rótulo del promedio. Las sueltas (Al, Si) y el cofre, al fondo.
  const TRI = { cx: 2.3, medio: 1.55, z0: -1.25, dz: 3.05, regla: 0.8, suelto: -3.75 };
  const COFRE = { x: 3.0, z: -3.75 };
  const xCol = (col, hueco) => (col - 3) * DX + (hueco ? (col >= 2 ? 0.3 : -0.3) : 0);
  const zFila = (fila, filas) => (fila - (filas - 1) / 2) * DZ;
  const zTriada = k => TRI.z0 + Math.floor(k / 2) * TRI.dz;
  const xTriada = k => (k % 2 ? 1 : -1) * TRI.cx;

  function poseDe(e, modo) {
    const flat = (x, z) => ({ x, y: 0, z, yaw: 0, dePie: false, escala: 1 });
    if (modo === 'triadas') {
      if (e.familia) {
        const k = ORDEN_FAMILIAS.indexOf(e.familia), t = triada(e.familia), F = FAMILIAS[e.familia];
        const j = F.s.indexOf(e.s), fr = j === 0 ? 0 : j === 2 ? 1 : t.fraccion;
        return flat(xTriada(k) + TRI.medio * (2 * fr - 1), zTriada(k));
      }
      if (!conocido(e.s, modo)) return Object.assign(flat(COFRE.x, COFRE.z), { y: -0.2, escala: 0.3 });
      return flat(e.s === 'Al' ? -3.85 : -2.7, TRI.suelto);
    }
    if (modo === 'helice') {
      if (!conocido(e.s, modo)) return Object.assign(flat(COFRE.x, COFRE.z), { y: -0.2, escala: 0.3 });
      const th = vueltaHelice(e.masa) / VUELTA * 2 * Math.PI, r = HEL.R + 0.12;
      return { x: r * Math.sin(th), y: HEL.Y0 + e.masa * HEL.K, z: r * Math.cos(th), yaw: th, dePie: true, escala: HEL.escala };
    }
    if (modo === 'mendeleiev') return flat(xCol(ROMANOS.indexOf(e.romano), false), zFila(e.serie, 7));
    return flat(xCol(e.col, true), zFila(e.periodo - 2, 5));
  }
  // En qué orden llegan las cartas al cambiar de clasificación (0 a 1): por su criterio, así la llegada lo muestra.
  function llave(e, modo) {
    if (modo === 'triadas') return e.familia ? ORDEN_FAMILIAS.indexOf(e.familia) * 10 + FAMILIAS[e.familia].s.indexOf(e.s) : 50 + e.masa / 100;
    if (modo === 'actual') return e.Z;
    if (modo === 'mendeleiev') return e.serie * 10 + ROMANOS.indexOf(e.romano);
    return e.masa;
  }
  function orden(e, modo) {
    const llaves = ELEMENTOS.map(x => llave(x, modo)).sort((a, b) => a - b);
    return llaves.indexOf(llave(e, modo)) / (llaves.length - 1);
  }

  // Lo que dice cada carta: dos renglones (símbolo y número). En la de hoy, el número es Z (naranja, como en la unidad).
  function textoCarta(e, modo) {
    if (modo === 'mendeleiev' && PREDICCIONES[e.s]) return { arriba: '?', abajo: String(PREDICCIONES[e.s].masa), color: null };
    if (modo === 'actual') return { arriba: e.s, abajo: String(e.Z), color: 'c-o' };
    return { arriba: e.s, abajo: masaTxt(e.s), color: null };
  }

  // Lo que dice una carta al tocarla.
  function ficha(e, modo) {
    const P = PREDICCIONES[e.s];
    if (P && !conocido(e.s, modo)) {
      if (modo === 'mendeleiev') return `Hueco: el ${P.eka}. Mendeléiev predijo masa ${P.masa}; el ${e.nombre}, hallado en ${P.hallado}, tiene ${masaTxt(e.s)}.`;
      return `El ${e.nombre} aún no se conocía en ${MODOS[modo].anio}: se halló en ${P.hallado}.`;
    }
    const base = `${e.nombre[0].toUpperCase()}${e.nombre.slice(1)} (${e.s}): masa ${num(e.masa, 2)}; Z = ${e.Z}.`;
    if (modo === 'triadas') return `${base} ${e.familia ? `Tríada ${FAMILIAS[e.familia].s.join(', ')}.` : 'No entró en ninguna tríada.'}`;
    if (modo === 'helice') return `${base} En la hélice: ${num(vueltaHelice(e.masa))} de 16 en su vuelta.`;
    if (modo === 'mendeleiev') return `${base} Grupo ${e.romano} de Mendeléiev.`;
    return `${base} Grupo ${e.grupo}, periodo ${e.periodo}.`;
  }

  // ---------- Lectura (12 palabras o menos) ----------
  const lista = xs => `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`;
  function lectura(modo, foco) {
    if (!MODOS[modo] || !FOCOS[foco]) throw new Error(`caso desconocido: ${modo} ${foco}`);
    const F = FAMILIAS[foco];
    if (foco === 'huecos') {
      if (modo === 'mendeleiev') return [`Predijo ${PREDICCIONES.Ga.masa} y ${PREDICCIONES.Ge.masa}; hoy: Ga ${masaTxt('Ga')} y Ge ${masaTxt('Ge')}`];
      if (modo === 'actual') return ['Ga (', { var: 'z', t: `Z = ${elemento('Ga').Z}` }, ') y Ge (', { var: 'z', t: `Z = ${elemento('Ge').Z}` }, ') llenan los huecos'];
      return [`Ga y Ge: nadie los conocía en ${MODOS[modo].anio}`];
    }
    if (foco === 'te-i') {
      const te = masaTxt('Te'), yo = masaTxt('I');
      if (modo === 'triadas') return [`Te (${te}) e I (${yo}): cada uno en su tríada`];
      if (modo === 'helice') return [`Por masa, I (${yo}) va antes que Te (${te})`];
      if (modo === 'mendeleiev') return [`Te (${te}) pesa más que I (${yo}) y va antes`];
      return ['Te (', { var: 'z', t: `Z = ${elemento('Te').Z}` }, ') antes que I (', { var: 'z', t: `Z = ${elemento('I').Z}` }, '): sin excepción'];
    }
    if (modo === 'triadas') {
      const t = triada(foco);
      return [`${t.a}, ${t.b}, ${t.c}: promedio ${num(t.promedio)}; ${t.b} pesa ${num(t.real)}`];
    }
    if (modo === 'helice') {
      const d = desvio(foco);
      return [`${F.nombre}: ${d.peor} se corre ${Math.round(d.grados)}° de la vertical`];
    }
    if (modo === 'mendeleiev') return [`${F.nombre}: `, { var: 'grupo', t: `grupo ${elemento(F.s[0]).romano}` }, `; masas ${F.s.map(masaTxt).join(' · ')}`];
    return [`${F.nombre}: `, { var: 'grupo', t: `grupo ${elemento(F.s[0]).grupo}` }, '; ', { var: 'z', t: `Z = ${lista(F.s.map(s => elemento(s).Z))}` }];
  }
  const lecturaTexto = (modo, foco) => lectura(modo, foco).map(p => (typeof p === 'string' ? p : p.t)).join('');

  // ---------- La escena ----------
  function escena({ modo = 'triadas', foco = 'halogenos', giro = 0 } = {}) {
    if (!MODOS[modo]) throw new Error(`clasificación desconocida: ${modo}`);
    if (!FOCOS[foco]) throw new Error(`foco desconocido: ${foco}`);
    const enFoco = new Set(FOCOS[foco].s);
    const cartas = ELEMENTOS.map(e => {
      const p = poseDe(e, modo), tx = textoCarta(e, modo), con = conocido(e.s, modo);
      return Object.assign({ s: e.s, nombre: e.nombre, Z: e.Z, masa: e.masa, visible: con || modo === 'mendeleiev', fantasma: modo === 'mendeleiev' && !!PREDICCIONES[e.s],
        foco: enFoco.has(e.s), orden: orden(e, modo), ficha: ficha(e, modo) }, p, tx);
    });
    const porS = new Map(cartas.map(c => [c.s, c]));
    // Las reglas de las tríadas: de la masa menor a la mayor; la flecha, en el punto medio (el promedio).
    const reglas = modo !== 'triadas' ? [] : ORDEN_FAMILIAS.map((f, k) => {
      const t = triada(f), z = zTriada(k) + TRI.regla, de = xTriada(k) - TRI.medio, a = xTriada(k) + TRI.medio;
      return { familia: f, z, de, a, xMedia: (de + a) / 2, xReal: de + (a - de) * t.fraccion, foco: foco === f };
    });
    // La hélice: radio, altura por unidad de masa y, con una familia en foco, la vertical de su miembro más liviano.
    let helice = null;
    if (modo === 'helice') {
      helice = { R: HEL.R, Y0: HEL.Y0, K: HEL.K, mMax: HEL.mMax, vuelta: VUELTA, vertical: null };
      if (FAMILIAS[foco]) { const d = desvio(foco); helice.vertical = { s: d.base, grados: vueltaHelice(elemento(d.base).masa) / VUELTA * 360, peor: d.peor, desvio: d.grados }; }
    }
    // Encabezados de columna (grupos) y de fila (periodos).
    let encabezados = [], filas = [];
    if (modo === 'mendeleiev') encabezados = ROMANOS.map((r, k) => ({ x: xCol(k, false), z: zFila(0, 7) - 0.95, texto: r, foco: !!FAMILIAS[foco] && elemento(FAMILIAS[foco].s[0]).romano === r }));
    if (modo === 'actual') {
      encabezados = GRUPOS.map((g, k) => ({ x: xCol(k, true), z: zFila(0, 5) - 0.95, texto: String(g), foco: !!FAMILIAS[foco] && elemento(FAMILIAS[foco].s[0]).grupo === g }));
      filas = [2, 3, 4, 5, 6].map((p, k) => ({ x: xCol(0, true) - 0.8, z: zFila(k, 5), texto: String(p) }));
    }
    // El arco del Te al I: en la de Mendeléiev (va contra la masa) y en la hélice (por masa, el I queda antes).
    const arco = modo === 'mendeleiev' ? { de: 'Te', a: 'I' } : null;
    // Rótulos con su número sobre su objeto (pocos: a 360 px no caben más).
    const rotulos = [];
    // El promedio, justo debajo de su flecha en la regla (y de la carta del medio): así se comparan de un vistazo.
    if (modo === 'triadas' && FAMILIAS[foco]) { const r = reglas.find(x => x.foco); rotulos.push({ x: r.xMedia, y: 0.1, z: r.z + 0.6, texto: `↑ promedio ${num(triada(foco).promedio)}`, color: null }); }
    if ((modo === 'triadas' || modo === 'helice') && foco === 'huecos') rotulos.push({ x: COFRE.x - 1.6, y: 0.5, z: COFRE.z + 0.75, texto: 'Ga y Ge: aún sin descubrir', color: null });
    // En la hélice, el rótulo va al costado del cilindro, a la altura de su carta y del lado donde ella queda una vez
    // que el cilindro gira para dejar el foco al frente: así no tapa ninguna carta.
    const alCostado = (s, texto) => {
      const c = porS.get(s), a = (vueltaHelice(c.masa) / VUELTA * 360 - frenteHelice(foco)) * Math.PI / 180, lado = Math.sin(a) >= 0 ? 1 : -1;
      rotulos.push({ x: lado * (HEL.R + 1.9), y: c.y, z: 0.6, texto, color: null, tambor: false });
    };
    if (modo === 'helice' && helice && helice.vertical) alCostado(helice.vertical.peor, `${helice.vertical.peor}: ${Math.round(helice.vertical.desvio)}° fuera`);
    if (modo === 'helice' && foco === 'te-i') { const a = porS.get('I'), b = porS.get('Te'); rotulos.push({ x: (a.x + b.x) / 2, y: a.y - 0.95, z: (a.z + b.z) / 2, texto: 'por masa, I antes que Te', color: null, tambor: true }); }
    // En la fila del K y el Ca, que a la derecha está vacía: así no tapa ninguna carta.
    if (modo === 'mendeleiev' && foco === 'huecos') rotulos.push({ x: 1.5, y: 0.2, z: porS.get('Ga').z - DZ, texto: `hoy: Ga ${masaTxt('Ga')} · Ge ${masaTxt('Ge')}`, color: null });
    if (modo === 'mendeleiev' && foco === 'te-i') { const a = porS.get('Te'), b = porS.get('I'); rotulos.push({ x: (a.x + b.x) / 2, y: 0.1, z: a.z - 0.95, texto: 'Te pesa más y va antes', color: null }); }
    if (modo === 'actual' && foco === 'huecos') rotulos.push({ x: 0, y: 0.2, z: porS.get('Ga').z + DZ, texto: `Ga ${PREDICCIONES.Ga.hallado} · Ge ${PREDICCIONES.Ge.hallado}`, color: null });
    if (modo === 'actual' && foco === 'te-i') { const a = porS.get('Te'), b = porS.get('I'); rotulos.push({ x: (a.x + b.x) / 2, y: 0.25, z: a.z + 0.9, texto: `${a.Z} y ${b.Z}: en orden`, color: 'c-o' }); }
    const M = MODOS[modo];
    const enc = modo === 'helice' ? encuadreHelice(foco) : null;
    const limitePos = enc ? { x: 0, y: enc.limiteY, z: HEL.R + 1 } : { x: 0, y: 1.1, z: -MESA.fondo / 2 - 0.2 };
    const d = {
      modo, foco, giro, cartas, reglas, helice, encabezados, filas, arco, rotulos,
      cofre: modo === 'triadas' || modo === 'helice' ? { x: COFRE.x, z: COFRE.z } : null,
      // Con «Ga y Ge», el rótulo del cofre ocupa ese lugar: el de las sueltas se calla.
      suelto: modo === 'triadas' && foco !== 'huecos' ? { x: -0.75, z: TRI.suelto, texto: '← sin tríada' } : null,
      placa: M.criterio, limite: M.limite, limitePos,
      // Las tablas: la vitrina un poco más abajo y adelante en el cuadro, para que arriba se vea la pared del museo.
      pivoteY: enc ? enc.pivoteY : -0.5,
      pivoteZ: { triadas: 0.15, mendeleiev: 0, actual: 0.6 }[modo] || 0,
      vista: enc ? { giro: 0, inclinacion: 6, dist: enc.dist } : { giro: -8, inclinacion: modo === 'mendeleiev' ? 62 : 56, dist: { triadas: 15.2, mendeleiev: 16.2, actual: 14.8 }[modo] },
      frente: modo === 'helice' && helice ? -frenteHelice(foco) : 0,
      mesa: MESA, carta: CARTA, hel: HEL,
    };
    d.alt = alt(d);
    return d;
  }

  function alt(d) {
    const M = MODOS[d.modo], vis = d.cartas.filter(c => c.visible && !c.fantasma).map(c => c.s);
    let que;
    if (d.modo === 'triadas') que = `Cuatro tríadas sobre reglas: ${ORDEN_FAMILIAS.map(f => { const t = triada(f); return `${t.a}, ${t.b} y ${t.c} (promedio ${num(t.promedio)}, real ${num(t.real)})`; }).join('; ')}. Al y Si quedan sin tríada; Ga y Ge aún no se conocían.`;
    else if (d.modo === 'helice') que = `Las cartas suben por masa en una hélice de ${VUELTA} unidades por vuelta. Desvío de cada familia respecto de su vertical: ${ORDEN_FAMILIAS.map(f => `${FAMILIAS[f].nombre.toLowerCase()} ${Math.round(desvio(f).grados)}°`).join(', ')}.`;
    else if (d.modo === 'mendeleiev') que = `Columnas I a VII por valencia y filas por masa. Huecos: ${PREDICCIONES.Ga.eka} (predijo ${PREDICCIONES.Ga.masa}) y ${PREDICCIONES.Ge.eka} (predijo ${PREDICCIONES.Ge.masa}). Te (${masaTxt('Te')}) va antes que I (${masaTxt('I')}).`;
    else que = `Grupos 1, 2 y 13 a 17, periodos 2 a 6, por número atómico. Ga (Z = 31) y Ge (Z = 32) llenan los huecos; Te (Z = 52) va antes que I (Z = 53).`;
    return `${M.criterio}. ${que} En la mesa: ${vis.join(', ')}. ${lecturaTexto(d.modo, d.foco)}.`;
  }

  return { ELEMENTOS, elemento, FAMILIAS, ORDEN_FAMILIAS, FOCOS, ORDEN_FOCOS, MODOS, ORDEN_MODOS, PREDICCIONES, VUELTA, HEL, TRI, MESA, CARTA,
    triada, mejorTriada, vueltaHelice, frenteHelice, desvio, mejorVertical, peorVertical, conocido, criterio, excepcionTeI,
    lectura, lecturaTexto, escena, encuadreHelice, alt, ficha, num, masaTxt, poseDe, orden };
});
