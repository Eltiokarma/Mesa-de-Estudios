/*
 * Escena 3D de la tabla periódica (Mesa 5, 17 dic 2026; docs/3d.md): convierte los valores de la mesa «La tabla en
 * columnas» de quimica.tabla-periodica en lo que dibuja la pieza «quim-tabla-3d» y en lo que miden su lectura y sus
 * retos. Así la figura, la lectura y los retos usan el mismo número (regla 1). Sin DOM: funciona en el navegador
 * (window.Periodica3D, con plantillas/atomo-y-tabla/motor.js ya cargado por `requiere`) y en Node.
 *
 * Qué hay: los 36 elementos del H al Kr (periodos 1 a 4, los que tienen datos verificados en el motor del átomo), cada
 * uno como una casilla con una columna cuya altura es una propiedad, proporcional a su valor (el cero es la casilla).
 *   PROPS.radio   radio atómico, pm          crece hacia la izquierda y hacia abajo
 *   PROPS.ei      energía de ionización, kJ/mol   crece hacia la derecha y hacia arriba
 *   PROPS.en      electronegatividad (Pauling)    crece hacia la derecha y hacia arriba; los gases nobles, sin valor
 *   PROPS.ae      afinidad electrónica: energía que libera el átomo al ganar un electrón, kJ/mol; sin columna si no
 *                 forma un anión estable; la misma tendencia que la EN, con muchas excepciones
 *   PROPS.metal   carácter metálico: qué tan fácil pierde un electrón; se mide con la energía de ionización (columna
 *                 = (EI del helio − EI) / (EI del helio − EI del potasio)); crece hacia la izquierda y hacia abajo
 *
 * Datos (fuentes):
 *   - radio, EI y EN: los de plantillas/atomo-y-tabla/motor.js (radio calculado de Clementi, Raimondi y Reinhardt, 1967;
 *     EI del NIST Atomic Spectra Database; EN de Pauling revisada por Allred, 1961), los mismos de la unidad
 *     quimica.propiedades-periodicas. No se copian: se leen del motor.
 *   - configuración, capas, periodo, grupo y bloque: el mismo motor (Möller con las excepciones del Cr y el Cu).
 *   - afinidad electrónica (AE): Andersen, Haugen y Hotop, «Binding energies in atomic negative ions: III», J. Phys.
 *     Chem. Ref. Data 28, 1511 (1999), en eV × 96,485 kJ/mol, redondeadas a entero. Coinciden con las de
 *     quimica.propiedades-periodicas (H 73, Li 60, C 122, O 141, F 328, Na 53, Si 134, P 72, S 200, Cl 349, K 48,
 *     Br 325). null: el átomo no forma un anión estable (He, Be, N, Ne, Mg, Ar, Mn, Zn, Kr). La unidad escribe la AE
 *     negativa cuando se libera energía; aquí se guarda la energía liberada (positiva) y la lectura pone el signo.
 *     Cotejo (22 dic 2026; docs/investigacion/cotejo-datos-periodicos.md): el artículo de 1999 no se pudo abrir. Las 27
 *     coinciden, al redondear, con el CRC Handbook 2014 según el paquete mendeleev 1.4.0, y 23 de ellas también con
 *     pymatgen-core 2026.12.15, que trae medidas más nuevas. SIN RESOLVER: el Ga (41; el dato nuevo da 29). El Sc, el Ti
 *     y el Cr cambian en 1 kJ/mol con el dato nuevo.
 *   - clase (metal, semimetal, no metal, gas noble): la de la unidad (glosario «semimetal»: B, Si, Ge, As, Sb, Te).
 *
 * Excepciones: dos vecinos (Z seguidos en un periodo, o uno debajo del otro en un grupo) en los que la propiedad va
 * contra su tendencia. Se marcan en la casilla del segundo (el de la derecha o el de abajo). Solo cuentan los pares
 * cuyo segundo es de los bloques s o p (Zn → Ga sí; entre metales de transición los valores casi no cambian).
 *
 * escena({ p, z }) → { datos (para la pieza), prop, sel, ... }; además lo que usan la lectura y los retos.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/atomo-y-tabla/motor.js') : () => root.MotorAtomo;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Periodica3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const ZMAX = 36;
  const M = () => motor();
  const NOMBRES = ['', 'hidrógeno', 'helio', 'litio', 'berilio', 'boro', 'carbono', 'nitrógeno', 'oxígeno', 'flúor', 'neón', 'sodio', 'magnesio',
    'aluminio', 'silicio', 'fósforo', 'azufre', 'cloro', 'argón', 'potasio', 'calcio', 'escandio', 'titanio', 'vanadio', 'cromo', 'manganeso', 'hierro',
    'cobalto', 'níquel', 'cobre', 'cinc', 'galio', 'germanio', 'arsénico', 'selenio', 'bromo', 'kriptón'];
  // Energía liberada al ganar un electrón (kJ/mol), Andersen y otros (1999); null: no forma un anión estable.
  const AE = [null, 73, null, 60, null, 27, 122, null, 141, 328, null, 53, null, 42, 134, 72, 200, 349, null, 48, 2, 18, 8, 51, 64, null, 15,
    64, 112, 119, null, 41, 119, 78, 195, 325, null];
  const SEMIMETALES = [5, 14, 32, 33];
  const NO_METALES = [1, 6, 7, 8, 9, 15, 16, 17, 34, 35];
  const NOBLES = [2, 10, 18, 36];
  const clase = z => (NOBLES.includes(z) ? 'gas noble' : SEMIMETALES.includes(z) ? 'semimetal' : NO_METALES.includes(z) ? 'no metal' : 'metal');

  const coma = (x, d) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  const EI = z => M().EI[z], R = z => M().RADIO[z], EN = z => M().EN[z];
  const EIMAX = 2372, EIMIN = 419;              // helio y potasio (los extremos de la EI del H al Kr)
  const facilidad = z => (EIMAX - EI(z)) / (EIMAX - EIMIN);
  // Cada propiedad: su valor, su escala (la columna es valor / max: el cero está en la casilla), hacia dónde crece y
  // cómo se escribe. crece: periodo 'izquierda' | 'derecha', grupo 'abajo' | 'arriba'.
  const PROPS = {
    radio: { id: 'radio', nombre: 'Radio atómico', corto: 'radio', letra: 'r', unidad: 'pm', valor: R, max: 243, dec: 0, crece: { periodo: 'izquierda', grupo: 'abajo' } },
    ei: { id: 'ei', nombre: 'Energía de ionización', corto: 'ionización', letra: 'EI', unidad: 'kJ/mol', valor: EI, max: EIMAX, dec: 0, crece: { periodo: 'derecha', grupo: 'arriba' } },
    en: { id: 'en', nombre: 'Electronegatividad', corto: 'electronegatividad', letra: 'EN', unidad: '', valor: EN, max: 3.98, dec: 2, crece: { periodo: 'derecha', grupo: 'arriba' } },
    ae: { id: 'ae', nombre: 'Afinidad electrónica', corto: 'afinidad', letra: 'AE', unidad: 'kJ/mol', valor: z => AE[z], max: 349, dec: 0, crece: { periodo: 'derecha', grupo: 'arriba' } },
    metal: { id: 'metal', nombre: 'Carácter metálico', corto: 'carácter metálico', letra: 'EI', unidad: 'kJ/mol', valor: facilidad, max: 1, dec: 2, crece: { periodo: 'izquierda', grupo: 'abajo' } },
  };
  const IDS = Object.keys(PROPS);
  const prop = p => { const x = PROPS[p]; if (!x) throw new Error(`propiedad desconocida: ${p}`); return x; };
  const valor = (p, z) => { const v = prop(p).valor(z); return v === null || v === undefined ? null : v; };
  // Cómo se escribe el valor (con su signo y su unidad): la AE, negativa (se libera); el carácter metálico, por su EI.
  function texto(p, z) {
    const P = prop(p), v = valor(p, z);
    if (p === 'metal') return `EI = ${EI(z)} kJ/mol`;
    if (v === null) return p === 'ae' ? 'AE: sin anión estable' : `${P.letra}: sin valor`;
    if (p === 'ae') return `AE = −${v} kJ/mol`;
    return `${P.letra} = ${coma(v, P.dec)}${P.unidad ? ` ${P.unidad}` : ''}`;
  }

  const lugar = z => {
    if (!Number.isInteger(z) || z < 1 || z > ZMAX) throw new Error(`Z fuera de la mesa (1 a ${ZMAX}): ${z}`);
    const u = M().ubicacion(z);
    return { Z: z, s: u.simbolo, nombre: NOMBRES[z], periodo: u.periodo, grupo: u.grupo, grupoAB: u.grupoAB, bloque: u.bloque, clase: clase(z) };
  };
  const enCasilla = (periodo, grupo) => { for (let z = 1; z <= ZMAX; z++) { const u = M().ubicacion(z); if (u.periodo === periodo && u.grupo === grupo) return z; } return null; };
  // Capas: electrones por nivel; los del nivel más alto son los de valencia (glosario de la unidad).
  function capas(z) { const n = M().niveles(z); return { niveles: n, valencia: n[n.length - 1] }; }

  // ---------- Tendencias y excepciones ----------
  // Sube (true) o baja (false) la propiedad al ir hacia la derecha en un periodo y hacia abajo en un grupo.
  const subeDerecha = p => prop(p).crece.periodo === 'derecha';
  const subeAbajo = p => prop(p).crece.grupo === 'abajo';
  // Pares de vecinos que van contra la tendencia: { a, b, eje: 'periodo' | 'grupo' }; b es el de la derecha o el de abajo.
  function excepciones(p) {
    const out = [];
    const contra = (a, b, sube) => { const va = valor(p, a), vb = valor(p, b); return va !== null && vb !== null && (sube ? vb < va : vb > va); };
    for (let z = 1; z < ZMAX; z++) {
      const a = lugar(z), b = lugar(z + 1);
      if (a.periodo === b.periodo && (b.bloque === 's' || b.bloque === 'p') && contra(z, z + 1, subeDerecha(p))) out.push({ a: z, b: z + 1, eje: 'periodo' });
    }
    for (let z = 1; z <= ZMAX; z++) {
      const a = lugar(z), w = enCasilla(a.periodo + 1, a.grupo);
      if (w && (lugar(w).bloque === 's' || lugar(w).bloque === 'p') && contra(z, w, subeAbajo(p))) out.push({ a: z, b: w, eje: 'grupo' });
    }
    return out;
  }
  const esExcepcion = (p, z) => excepciones(p).some(e => e.b === z);
  const extremo = (p, mayor) => {
    let mejor = null;
    for (let z = 1; z <= ZMAX; z++) { const v = valor(p, z); if (v !== null && (mejor === null || (mayor ? v > valor(p, mejor) : v < valor(p, mejor)))) mejor = z; }
    return mejor;
  };

  // ---------- Geometría de la escena (unidades de three.js; y hacia arriba) ----------
  // S: ancho de una casilla; SZ: fondo de una fila (más largo, para que las filas de atrás se vean entre las columnas).
  const S = 1.1, SZ = 1.4, HMAX = 3.2;
  const xDe = g => (g - 9.5) * S, zDe = per => (per - 2.5) * SZ;
  // El elemento bajo un punto del plano de la tabla (coordenadas del grupo), o null.
  function zEn(x, zc) {
    const g = Math.round(x / S + 9.5), per = Math.round(zc / SZ + 2.5);
    if (g < 1 || g > 18 || per < 1 || per > 4) return null;
    return enCasilla(per, g);
  }
  // El átomo flota sobre el hueco de la tabla (grupos 3 a 12 de los periodos 1 a 3). Modelo de capas: el radio de la
  // capa de afuera es proporcional al radio atómico (lo único a escala); las capas de adentro se reparten parejo.
  function atomo(z) {
    const c = capas(z), P = c.niveles.length, rOut = 1.2 + 2.5 * R(z) / 243;
    const centro = [xDe(7.5), rOut + 1.6, zDe(1.5)];
    const anillos = c.niveles.map((k, i) => ({ n: i + 1, r: rOut * (i + 1) / P, electrones: k, valencia: i === P - 1 }));
    const electrones = [];
    for (const a of anillos) for (let j = 0; j < a.electrones; j++) {
      const ang = Math.PI / 2 + 2 * Math.PI * j / a.electrones + a.n * 0.35;
      electrones.push({ pos: [centro[0] + a.r * Math.cos(ang), centro[1] + a.r * Math.sin(ang), centro[2]], valencia: a.valencia, n: a.n });
    }
    return { centro, rOut, nucleo: 0.32 + 0.16 * Math.cbrt(z / ZMAX), anillos, electrones, Z: z };
  }
  // Escalera: bordes entre un metal y un vecino que no lo es (sin el hidrógeno), en el plano de la tabla.
  function escalera() {
    const seg = [], metal = z => clase(z) === 'metal';
    for (let z = 2; z <= ZMAX; z++) {
      // El vecino de la derecha es el Z siguiente del mismo periodo (después del grupo 2 de los periodos 2 y 3 viene el 13).
      const a = lugar(z), der = z < ZMAX && lugar(z + 1).periodo === a.periodo ? z + 1 : null, abj = enCasilla(a.periodo + 1, a.grupo);
      if (der && metal(z) !== metal(der)) { const x = xDe(lugar(der).grupo - 0.5); seg.push([[x, zDe(a.periodo - 0.5)], [x, zDe(a.periodo + 0.5)]]); }
      if (abj && metal(z) !== metal(abj)) { const zz = zDe(a.periodo + 0.5); seg.push([[xDe(a.grupo - 0.5), zz], [xDe(a.grupo + 0.5), zz]]); }
    }
    return seg;
  }

  function escena(v) {
    const p = v.p, P = prop(p), sel = Math.max(1, Math.min(ZMAX, Math.round(v.z))), L = lugar(sel), c = capas(sel);
    const exc = new Set(excepciones(p).map(e => e.b));
    const celdas = [];
    for (let z = 1; z <= ZMAX; z++) {
      const u = lugar(z), val = valor(p, z);
      celdas.push({ Z: z, s: u.s, periodo: u.periodo, grupo: u.grupo, clase: u.clase, x: xDe(u.grupo), z: zDe(u.periodo),
        alto: val === null ? 0 : Math.max(0.04, val / P.max) * HMAX, sinValor: val === null, excepcion: exc.has(z) });
    }
    const yo = celdas[sel - 1];
    const izq = xDe(1) - 0.85 * S, der = xDe(18) + 0.85 * S, atras = zDe(1) - 0.75 * SZ, frente = zDe(4) + 0.75 * SZ;
    // Flechas de la tendencia, en el suelo: la del periodo por delante de la tabla, la del grupo por su derecha.
    const fp = P.crece.periodo === 'derecha' ? [xDe(4), xDe(15)] : [xDe(15), xDe(4)];
    const fg = P.crece.grupo === 'abajo' ? [zDe(1), zDe(4)] : [zDe(4), zDe(1)];
    const flechas = [
      { eje: 'periodo', de: [fp[0], 0.05, frente + 0.1], a: [fp[1], 0.05, frente + 0.1] },
      { eje: 'grupo', de: [der + 0.25, 0.05, fg[0]], a: [der + 0.25, 0.05, fg[1]] },
    ];
    const at = atomo(sel), lado = at.centro[0] + (yo.x < at.centro[0] ? 1 : -1) * (at.rOut + 2.9);
    const datos = {
      prop: p, sel, celdas,
      franjas: { periodo: { de: [izq + 0.25, zDe(L.periodo)], a: [der - 0.25, zDe(L.periodo)] }, grupo: { de: [xDe(L.grupo), atras + 0.25], a: [xDe(L.grupo), frente - 0.25] } },
      flechas, escalera: p === 'metal' ? escalera() : [], atomo: at,
      rotulos: {
        valor: { pos: [yo.x, yo.alto + 0.55, yo.z], texto: `${L.s}: ${texto(p, sel)}` },
        // Los tres rótulos del átomo, en el plano de sus capas (la pieza los inclina con él). Ninguno comparte lugar, para
        // que no se pisen ni en el átomo más chico (22 dic 2026: «1 capa» pisaba a «2 de valencia» en el helio, y «Z»,
        // debajo del átomo, al valor de la columna marcada): los de valencia, arriba; Z y las capas, uno sobre otro al
        // costado contrario al del elemento marcado, lejos de su valor.
        z: { pos: [lado, at.centro[1] + 0.95, at.centro[2]], enAtomo: true, texto: `Z = ${sel}` },
        periodo: { pos: [lado, at.centro[1] - 0.95, at.centro[2]], enAtomo: true, texto: `${c.niveles.length} ${c.niveles.length === 1 ? 'capa' : 'capas'}` },
        grupo: { pos: [xDe(L.grupo), 0.1, frente + 0.75], texto: `grupo ${L.grupo}` },
        valencia: { pos: [at.centro[0], at.centro[1] + at.rOut + 1.5, at.centro[2]], enAtomo: true, texto: `${c.valencia} de valencia` },
      },
    };
    datos.alt = alt(p, sel);
    return { datos, prop: P, sel, lugar: L, capas: c, texto: texto(p, sel), excepcion: exc.has(sel) };
  }
  const DIR = { izquierda: 'hacia la izquierda', derecha: 'hacia la derecha', abajo: 'hacia abajo', arriba: 'hacia arriba' };
  function alt(p, z) {
    const P = prop(p), L = lugar(z), c = capas(z);
    return `Tabla periódica del hidrógeno al kriptón en 3D: cada casilla lleva una columna tan alta como su ${P.corto}, que crece `
      + `${DIR[P.crece.periodo]} en un periodo y ${DIR[P.crece.grupo]} en un grupo. Marcado: ${L.nombre} (${L.s}), periodo ${L.periodo}, grupo ${L.grupo}, `
      + `${texto(p, z)}. Sobre el hueco de la tabla, su átomo en el modelo de capas: ${c.niveles.join(', ')} electrones por capa, `
      + `${c.valencia} de valencia; solo el tamaño del átomo está a escala.`;
  }

  return { ZMAX, PROPS, IDS, NOMBRES, AE, S, SZ, HMAX, clase, valor, texto, lugar, enCasilla, capas, excepciones, esExcepcion, extremo, zEn, atomo, escalera, escena, alt, coma };
});
