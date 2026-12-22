/*
 * La maqueta de las tendencias (Mesa 6, 17 dic 2026; docs/3d.md): el cálculo de la mesa 3D «La maqueta de las
 * tendencias» de quimica.propiedades-periodicas (pieza quim-relieve-3d). Sin DOM ni three.js (regla 1): la pieza solo
 * dibuja lo que este módulo calcula. Funciona en el navegador (window.Tendencias3D) y en Node.
 *
 * Qué hay: los 34 elementos representativos de los periodos 1 a 5 (grupos 1, 2 y 13 a 18), cada uno con una columna
 * sobre su casilla. La altura es proporcional al valor de la propiedad elegida (el cero es la casilla; la más alta de
 * las 34 mide HMAX). Sin los de transición: en esta unidad se comparan los grupos A (D.grupos de la unidad).
 *   radio   radio atómico, pm                                crece hacia la izquierda y hacia abajo
 *   ei      energía de ionización, kJ/mol                    crece hacia la derecha y hacia arriba
 *   ae      afinidad electrónica: energía que libera el átomo al ganar un electrón, kJ/mol; sin columna si no forma un
 *           anión estable (Be, N, Mg y los gases nobles); se escribe negativa, como en la unidad (AE = −349 kJ/mol)
 *   en      electronegatividad de Pauling; los gases nobles, sin valor (como en la unidad)
 *   metal   carácter metálico: qué tan fácil pierde un electrón (glosario de la unidad, idea 4); la columna es
 *           (EI del helio − EI) / (EI del helio − EI del rubidio), de 0 a 1; crece hacia la izquierda y hacia abajo.
 *           Es la misma medida que usa nucleo/periodica3d.js (Mesa 5, tabla periódica), con los extremos de esta mesa.
 *
 * Datos (fuentes; las pruebas comparan con los archivos del repo):
 *   - radio: calculado de Clementi, Raimondi y Reinhardt, J. Chem. Phys. 47, 1300 (1967), en pm. Del H al Kr, los
 *     mismos de plantillas/atomo-y-tabla/motor.js y de la unidad. Del Rb al Xe (periodo 5), de la misma tabla de
 *     Clementi y otros: Rb 265, Sr 219, In 156, Sn 145, Sb 133, Te 123, I 115, Xe 108. Cotejo (22 dic 2026;
 *     docs/investigacion/cotejo-datos-periodicos.md): el artículo no se pudo abrir; los ocho son iguales a los de
 *     pymatgen-core 2026.12.15 y elementy 0.0.18, y quedan a 1,5 pm o menos del radio que sale de los exponentes de
 *     ese mismo artículo que trae mendeleev 1.4.0 (n²·a₀ / (Z − σ)).
 *   - EI: NIST Atomic Spectra Database, redondeada a kJ/mol; la prueba la compara con nucleo/kit/tabla/datos.js (los 34)
 *     y con el motor del átomo (H a Kr).
 *   - EN: Pauling revisada por Allred (1961), tabla del CRC; la prueba la compara con nucleo/kit/tabla/datos.js y con
 *     el motor del átomo. Gases nobles sin valor, como en la unidad (datos.js trae Kr 3,00 y Xe 2,60 de PubChem).
 *   - AE: Andersen, Haugen y Hotop, «Binding energies in atomic negative ions: III», J. Phys. Chem. Ref. Data 28, 1511
 *     (1999), en eV × 96,485 kJ/mol, redondeadas a entero; las mismas de la unidad (H 73, Li 60, C 122, O 141, F 328,
 *     Na 53, Si 134, P 72, S 200, Cl 349, K 48, Br 325) y de nucleo/periodica3d.js (Mesa 5). El indio, 383,92(6)
 *     meV (37 kJ/mol), de Walter y otros, Phys. Rev. A 82, 032507 (2010), leído en Chen y otros, arXiv:2102.12705
 *     (tabla III); antes se medían 404(9) meV (1998) y el CRC 2014 aún da 0,3 eV. null: no forma un anión estable.
 *     Cotejo (22 dic 2026, mismo documento): el artículo de 1999 no se pudo abrir; todas coinciden, al redondear, con el
 *     CRC 2014 (según mendeleev 1.4.0), salvo el indio. SIN RESOLVER: el Ga (41; el dato nuevo de pymatgen-core da 29,
 *     y con él Ga → In pasaría a ser una excepción).
 *
 * Excepciones: dos vecinos en los que la propiedad va contra su tendencia. Vecinos: Z seguidos en un periodo (el Ca y el
 * Ga no lo son: entre ellos van los de transición) o uno debajo del otro en un grupo. Las de examen van primero
 * (DESTACADAS): EI de N > O y de Be > B; AE de Cl > F.
 *
 * Funciones:
 *   elemento(Z), ELEMENTOS, PROPS, valor(p, Z), texto(p, Z), alto(p, Z), extremo(p, mayor), crece(p)
 *   foco(caso) → [Z…]       los elementos que se resaltan en un caso (CASOS)
 *   excepciones(p) → [{ a, b, eje }]; destacadas(p) → las de examen primero, a lo más dos
 *   ola(p, Z) → 0 a 1       cuándo sube cada columna al cambiar de propiedad: primero las bajas, en el sentido en
 *                           que crece la propiedad (la ola recorre la tendencia)
 *   escena({ p, caso }) → lo que dibuja la pieza: columnas, rótulos, pares, campeón, flechas, placa y alt
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Tendencias3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // [Z, símbolo, nombre, periodo, grupo, radio (pm), EI (kJ/mol), EN, AE liberada (kJ/mol) o null]
  const FILAS = [
    [1, 'H', 'hidrógeno', 1, 1, 53, 1312, 2.20, 73], [2, 'He', 'helio', 1, 18, 31, 2372, null, null],
    [3, 'Li', 'litio', 2, 1, 167, 520, 0.98, 60], [4, 'Be', 'berilio', 2, 2, 112, 900, 1.57, null],
    [5, 'B', 'boro', 2, 13, 87, 801, 2.04, 27], [6, 'C', 'carbono', 2, 14, 67, 1086, 2.55, 122],
    [7, 'N', 'nitrógeno', 2, 15, 56, 1402, 3.04, null], [8, 'O', 'oxígeno', 2, 16, 48, 1314, 3.44, 141],
    [9, 'F', 'flúor', 2, 17, 42, 1681, 3.98, 328], [10, 'Ne', 'neón', 2, 18, 38, 2081, null, null],
    [11, 'Na', 'sodio', 3, 1, 190, 496, 0.93, 53], [12, 'Mg', 'magnesio', 3, 2, 145, 738, 1.31, null],
    [13, 'Al', 'aluminio', 3, 13, 118, 578, 1.61, 42], [14, 'Si', 'silicio', 3, 14, 111, 787, 1.90, 134],
    [15, 'P', 'fósforo', 3, 15, 98, 1012, 2.19, 72], [16, 'S', 'azufre', 3, 16, 88, 1000, 2.58, 200],
    [17, 'Cl', 'cloro', 3, 17, 79, 1251, 3.16, 349], [18, 'Ar', 'argón', 3, 18, 71, 1521, null, null],
    [19, 'K', 'potasio', 4, 1, 243, 419, 0.82, 48], [20, 'Ca', 'calcio', 4, 2, 194, 590, 1.00, 2],
    [31, 'Ga', 'galio', 4, 13, 136, 579, 1.81, 41], [32, 'Ge', 'germanio', 4, 14, 125, 762, 2.01, 119],
    [33, 'As', 'arsénico', 4, 15, 114, 944, 2.18, 78], [34, 'Se', 'selenio', 4, 16, 103, 941, 2.55, 195],
    [35, 'Br', 'bromo', 4, 17, 94, 1140, 2.96, 325], [36, 'Kr', 'kriptón', 4, 18, 88, 1351, null, null],
    [37, 'Rb', 'rubidio', 5, 1, 265, 403, 0.82, 47], [38, 'Sr', 'estroncio', 5, 2, 219, 549, 0.95, 5],
    [49, 'In', 'indio', 5, 13, 156, 558, 1.78, 37], [50, 'Sn', 'estaño', 5, 14, 145, 709, 1.96, 107],
    [51, 'Sb', 'antimonio', 5, 15, 133, 831, 2.05, 101], [52, 'Te', 'telurio', 5, 16, 123, 869, 2.10, 190],
    [53, 'I', 'yodo', 5, 17, 115, 1008, 2.66, 295], [54, 'Xe', 'xenón', 5, 18, 108, 1170, null, null],
  ];
  const GRUPOS = [1, 2, 13, 14, 15, 16, 17, 18];
  const ELEMENTOS = FILAS.map(([Z, s, nombre, periodo, grupo, radio, ei, en, ae]) => Object.freeze({ Z, s, nombre, periodo, grupo,
    col: GRUPOS.indexOf(grupo), radio, ei, en, ae, noble: grupo === 18 }));
  const POR_Z = new Map(ELEMENTOS.map(e => [e.Z, e]));
  const elemento = Z => { const e = POR_Z.get(Z); if (!e) throw new Error(`elemento fuera de la maqueta: ${Z}`); return e; };
  const ZS = ELEMENTOS.map(e => e.Z);

  const EI_MAX = elemento(2).ei, EI_MIN = Math.min(...ELEMENTOS.map(e => e.ei));     // helio 2372 y rubidio 403
  // Cada propiedad: su valor, hacia dónde crece y cómo se escribe. color: el de la unidad (radio c-i, energía c-h, EN c-f).
  const PROPS = {
    radio: { id: 'radio', nombre: 'Radio atómico', corto: 'radio', letra: 'r', unidad: 'pm', dec: 0, color: 'c-i',
      valor: e => e.radio, crece: { periodo: 'izquierda', grupo: 'abajo' } },
    ei: { id: 'ei', nombre: 'Energía de ionización', corto: 'ionización', letra: 'EI', unidad: 'kJ/mol', dec: 0, color: 'c-h',
      valor: e => e.ei, crece: { periodo: 'derecha', grupo: 'arriba' } },
    ae: { id: 'ae', nombre: 'Afinidad electrónica', corto: 'afinidad', letra: 'AE', unidad: 'kJ/mol', dec: 0, color: 'c-h',
      valor: e => e.ae, crece: { periodo: 'derecha', grupo: 'arriba' } },
    en: { id: 'en', nombre: 'Electronegatividad', corto: 'electronegatividad', letra: 'EN', unidad: '', dec: 2, color: 'c-f',
      valor: e => e.en, crece: { periodo: 'derecha', grupo: 'arriba' } },
    metal: { id: 'metal', nombre: 'Carácter metálico', corto: 'carácter metálico', letra: 'EI', unidad: 'kJ/mol', dec: 2, color: 'c-h',
      valor: e => (EI_MAX - e.ei) / (EI_MAX - EI_MIN), crece: { periodo: 'izquierda', grupo: 'abajo' } },
  };
  const IDS = Object.keys(PROPS);
  const prop = p => { const x = PROPS[p]; if (!x) throw new Error(`propiedad desconocida: ${p}`); return x; };
  const valor = (p, Z) => { const v = prop(p).valor(elemento(Z)); return v === null || v === undefined ? null : v; };
  const coma = (x, d) => x.toFixed(d).replace('.', ',');
  // El número que se lee sobre la columna («190 pm», «−349 kJ/mol», «3,98»); el carácter metálico, por su EI.
  function numero(p, Z) {
    const P = prop(p), v = valor(p, Z), e = elemento(Z);
    if (p === 'metal') return `EI ${e.ei}`;
    if (v === null) return p === 'ae' ? 'sin anión' : 'sin valor';
    if (p === 'ae') return `−${v} kJ/mol`;
    return `${coma(v, P.dec)}${P.unidad ? ` ${P.unidad}` : ''}`;
  }
  const texto = (p, Z) => `${elemento(Z).s} ${numero(p, Z)}`;
  const crece = p => prop(p).crece;

  // ---------- Alturas, extremos, tendencia y excepciones ----------
  const HMAX = 2.4;
  const maximo = p => Math.max(...ZS.map(z => valor(p, z)).filter(v => v !== null));
  const alto = (p, Z) => { const v = valor(p, Z); return v === null ? null : HMAX * v / maximo(p); };
  function extremo(p, mayor) {
    let mejor = null;
    // En un empate, el mayor se queda con el de Z menor y el menor con el de Z mayor (la EN del K y del Rb: 0,82).
    for (const z of ZS) { const v = valor(p, z); if (v !== null && (mejor === null || (mayor ? v > valor(p, mejor) : v <= valor(p, mejor)))) mejor = z; }
    return mejor;
  }
  const debajo = Z => { const e = elemento(Z); return ELEMENTOS.find(x => x.grupo === e.grupo && x.periodo === e.periodo + 1) || null; };
  function excepciones(p) {
    const out = [], sube = crece(p);
    const contra = (a, b, haciaB) => { const va = valor(p, a), vb = valor(p, b); return va !== null && vb !== null && (haciaB ? vb < va : vb > va); };
    for (const e of ELEMENTOS) {
      const der = POR_Z.get(e.Z + 1);
      if (der && der.periodo === e.periodo && contra(e.Z, der.Z, sube.periodo === 'derecha')) out.push({ a: e.Z, b: der.Z, eje: 'periodo' });
      const ab = debajo(e.Z);
      if (ab && contra(e.Z, ab.Z, sube.grupo === 'abajo')) out.push({ a: e.Z, b: ab.Z, eje: 'grupo' });
    }
    return out;
  }
  // Las de examen primero (N > O, Be > B, Cl > F); después, las demás en orden de Z. A lo más dos.
  const DESTACADAS = [[7, 8], [4, 5], [9, 17], [12, 13], [15, 16]];
  function destacadas(p) {
    const todas = excepciones(p), clave = x => DESTACADAS.findIndex(([a, b]) => a === x.a && b === x.b);
    return todas.slice().sort((x, y) => { const cx = clave(x), cy = clave(y); return (cx < 0 ? 99 : cx) - (cy < 0 ? 99 : cy) || x.a - y.a; }).slice(0, 2);
  }
  // La ola: cada columna sube cuando le toca según su lugar en el sentido en que crece la propiedad (de 0 a 1).
  function ola(p, Z) {
    const e = elemento(Z), c = crece(p);
    const x = c.periodo === 'derecha' ? e.col / 7 : 1 - e.col / 7;
    const y = c.grupo === 'abajo' ? (e.periodo - 1) / 4 : 1 - (e.periodo - 1) / 4;
    return (x + y) / 2;
  }

  // ---------- Casos de la mesa ----------
  const CASOS = {
    toda: { nombre: 'Toda la tabla', foco: () => ZS },
    alcalinos: { nombre: 'Alcalinos', foco: () => [3, 11, 19, 37] },
    halogenos: { nombre: 'Halógenos', foco: () => [9, 17, 35, 53] },
    periodo3: { nombre: 'Periodo 3', foco: () => [11, 12, 13, 14, 15, 16, 17, 18] },
    'na-cl': { nombre: 'Na y Cl', foco: () => [11, 17], par: [11, 17] },
    'f-i': { nombre: 'F y I', foco: () => [9, 53], par: [9, 53] },
    excepciones: { nombre: 'Excepciones', foco: p => [...new Set(destacadas(p).flatMap(x => [x.a, x.b]))] },
  };
  const ORDEN_CASOS = Object.keys(CASOS);
  const caso = k => { const c = CASOS[k]; if (!c) throw new Error(`caso desconocido: ${k}`); return c; };
  const foco = (k, p) => caso(k).foco(p || 'radio');
  // Los dos extremos (con valor) de una lista: [el menor, el mayor].
  function extremosDe(p, zs) {
    const con = zs.filter(z => valor(p, z) !== null).sort((a, b) => valor(p, a) - valor(p, b) || b - a);
    return con.length ? [con[0], con[con.length - 1]] : [];
  }
  // Quién gana en un par (el de mayor valor), o null si alguno no tiene valor.
  function ganador(p, a, b) { const va = valor(p, a), vb = valor(p, b); return va === null || vb === null ? null : va >= vb ? a : b; }

  // ---------- Geometría (unidades de three.js; y hacia arriba; el periodo 1 atrás, el 5 adelante) ----------
  const S = 1.0, SZ = 1.12;
  const xDe = col => (col - 3.5) * S, zDe = periodo => (periodo - 3) * SZ;

  // Qué columnas llevan rótulo con su número: el par, las excepciones, o los extremos del foco.
  function rotulados(p, k) {
    const c = caso(k);
    if (c.par) return c.par.slice();
    // Excepciones: el primer par (los dos vecinos de la cabeza de la lectura); el segundo se ve con su puente.
    if (k === 'excepciones') { const d = destacadas(p); return d.length ? [d[0].a, d[0].b] : []; }
    return extremosDe(p, foco(k, p)).reverse();
  }

  // Sobre qué columna cae el anillo: la más alta del foco (en toda la tabla, la más alta de las 34; en un par, la que gana).
  function campeon(p, k) { const e = extremosDe(p, foco(k, p)); return e.length ? e[1] : extremo(p, true); }

  function escena(o) {
    const p = o.p || 'radio', k = o.caso || 'toda', P = prop(p), f = new Set(foco(k, p));
    const columnas = ELEMENTOS.map(e => ({ Z: e.Z, s: e.s, x: xDe(e.col), z: zDe(e.periodo), col: e.col, periodo: e.periodo, grupo: e.grupo,
      h: alto(p, e.Z), texto: texto(p, e.Z), nombre: e.nombre, foco: f.has(e.Z), ola: ola(p, e.Z), noble: e.noble, bloque: e.grupo <= 2 ? 's' : 'p' }));
    // En las excepciones van cuatro rótulos juntos: sin unidad, para que quepan.
    const corto = z => `${elemento(z).s} ${numero(p, z).replace(/ (pm|kJ\/mol)$/, '')}`;
    const rot = rotulados(p, k).map(z => ({ Z: z, texto: k === 'excepciones' ? corto(z) : texto(p, z) }));
    const pares = k === 'excepciones' ? destacadas(p) : [];
    return {
      prop: { id: p, nombre: P.nombre, letra: P.letra, unidad: P.unidad, color: P.color },
      caso: k, columnas, rotulos: rot, pares, campeon: campeon(p, k), crece: crece(p), hmax: HMAX,
      placa: `${P.nombre}${P.unidad && p !== 'metal' ? ` (${P.unidad})` : ''}`,
      alt: alt(p, k),
    };
  }
  function alt(p, k) {
    const P = prop(p), c = crece(p), M = extremo(p, true), m = extremo(p, false);
    const base = `Maqueta de la tabla: 34 columnas, una por elemento representativo; la altura es ${P.nombre.toLowerCase()}. `
      + `Crece hacia ${c.periodo === 'derecha' ? 'la derecha' : 'la izquierda'} y hacia ${c.grupo === 'abajo' ? 'abajo' : 'arriba'}: `
      + `la más alta es ${elemento(M).nombre} (${numero(p, M)}) y la más baja, ${elemento(m).nombre} (${numero(p, m)}).`;
    if (k === 'toda') return base;
    const r = rotulados(p, k).map(z => texto(p, z)).join(', ');
    return `${base} Resaltados: ${caso(k).nombre.toLowerCase()}${r ? `, con ${r}` : ''}.`;
  }

  return { ELEMENTOS, ZS, GRUPOS, PROPS, IDS, CASOS, ORDEN_CASOS, HMAX, S, SZ, EI_MAX, EI_MIN, DESTACADAS,
    elemento, prop, valor, numero, texto, crece, alto, extremo, excepciones, destacadas, ola, foco, extremosDe, ganador,
    rotulados, campeon, escena, xDe, zDe };
});
