/*
 * Teoría de «Tabla periódica» (quimica.tabla-periodica). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/estructura-atomica.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 3). Errores: docs/investigacion/atomo-enlace-ideas-erroneas.md
 * (TP4, TP7, TP8 y la sección «Tabla periódica (19 nov)»); los QM- son hipótesis nuevas (ninguno medido).
 *
 * Etapa 5 del plan de calidad (19 nov 2026). Propuesta: docs/etapa5/propuesta-quimica.md (Gerson delegó el criterio y
 * revisa después; las decisiones están en su §12). La unidad se partió en dos, como Magnitudes/Vectores y MRU/MRUV:
 *   - «Tabla periódica» (esta, conserva el id): lo que se ubica. Cuatro ideas, en este orden y con estos id (el avance se
 *     guarda con ellos): 1 «Ley periódica: periodos y grupos» (`periodos-grupos-bloques`), 2 «Ubicación y notación de
 *     Lewis» (`ubicacion-lewis`), 3 «Bloques y metales de transición» (`bloques-transicion`, nueva) y 4 «Metales, no
 *     metales y semimetales» (`metales-no-metales`, nueva).
 *   - «Propiedades periódicas» (quimica.propiedades-periodicas, nueva): lo que se compara (radio, ionización, afinidad y
 *     electronegatividad), con las dos mesas del laboratorio. El avance se migra con la partición `partidoTP`
 *     (nucleo/avance.js).
 * Fases 2 y 3 del método (docs/metodo/unidad/LEEME.md): las cuatro ideas están rehechas contra el contrato, con sus 15
 * ejemplos cada una. La práctica por idea es plantillas/tabla-ubicacion (TIPOS_POR_IDEA). No declara calidad: 2 (la
 * sesión la marca después del lector en frío y el auditor); su prueba simula la marca.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1
 *   Promesa: decir en qué periodo y en qué familia está un elemento contando desde su gas noble, y predecir cómo se
 *     porta por sus compañeros de columna.
 *   Persona y condiciones: 5.º de secundaria o preuniversitario, celular de gama baja a 360 px, sin audio, a veces sin
 *     conexión.
 *   Resultado observable: da el periodo de un Z, el elemento de abajo, la familia (alcalinos, alcalinotérreos, anfígenos,
 *     halógenos, gases nobles), cuántos elementos tiene un periodo y qué par es de una misma familia.
 *   Orden de atención: 1.º la tarjeta bajo el litio · 2.º las tres columnas que se arman con filas de 8 · 3.º el periodo
 *     de 18.
 *   Estados: juego sin tocar · misión cumplida · predicción abierta · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿por qué la tabla tiene esa forma?, ¿los parecidos van en la fila o en la columna?
 *
 * Datos del mundo (idea 1): globos con helio, letreros de neón y focos de filamento con argón (hechos de todos los días,
 * sin cifra); Mendeléiev, 1869; galio, 1875; germanio, 1886; orden por número atómico desde 1913 (Moseley); 118
 * elementos, el oganesón cierra el periodo 7 (IUPAC). Una fecha por hecho (lo revisa tabla-periodica.test.js).
 * Fuentes (no van al alumno): OpenStax Chemistry 2e §2.5 y §6.5; tabla periódica IUPAC; NIST, «Henry Moseley and the
 * Periodic Table»; Mendeléiev (1869).
 */
(function (root, fabrica) {
  // nucleo/periodica3d.js calcula la mesa «La tabla en columnas»; en el navegador llega por `requiere` (window.Periodica3D).
  const def = typeof module === 'object' && module.exports ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/periodica3d.js')) : fabrica(root.Kit, null);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, PT0) {
  'use strict';
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  const NOMBRE = ['', 'hidrógeno', 'helio', 'litio', 'berilio', 'boro', 'carbono', 'nitrógeno', 'oxígeno', 'flúor', 'neón', 'sodio', 'magnesio', 'aluminio',
    'silicio', 'fósforo', 'azufre', 'cloro', 'argón', 'potasio', 'calcio', 'escandio', 'titanio', 'vanadio', 'cromo', 'manganeso', 'hierro', 'cobalto',
    'níquel', 'cobre', 'cinc', 'galio', 'germanio', 'arsénico', 'selenio', 'bromo', 'kriptón'];

  // ---------- Idea 1 (rehecha, 19 nov): ley periódica, periodos y grupos ----------
  // Propuesta: docs/etapa5/propuesta-quimica.md (§3 a §8, idea A1). Objeto de la primera pantalla: un globo con helio, un
  // letrero de neón y un foco con argón, cada uno con la tarjeta de su elemento (pieza quim-tira, dibujo de prueba).
  // Cambia: de cuántas tarjetas es cada fila de la tira · Permanece: las 20 tarjetas en orden de Z, con el hidrógeno y el
  // helio en una primera fila corta · Progresa: de «bajo el litio cae cualquier cosa» a «con filas de 8, los parecidos
  // quedan en columna» · Se reserva: el periodo de 18 y el rubidio (es lo que se predice) · Debe verse: qué tarjeta queda
  // bajo el litio con cada corte.
  // Esta idea no usa la configuración electrónica (la causa llega en la idea 2): enseña a contar desde el gas noble.
  // Errores (todos hipótesis; la trampa fila/columna la anotan los solucionarios de San Marcos 2019-I y 2019-II):
  // QM-FILA-COLUMNA (le da a la fila lo que es de la columna), QM-PROPIEDAD-Z (cree que cuántos protones hay decide cómo se
  // porta), QM-SIN-LEY (no cree que la tabla sirva para predecir), QM-FAMILIA-LADO (cuenta desde el otro lado del gas
  // noble), QM-CUENTA-GRUPO (se corre un lugar), QM-SIEMPRE-OCHO (todos los periodos de 8), QM-LARGO-PERIODO (usa el largo
  // de otro periodo), QM-PERIODO-GAS (da el periodo del gas noble anterior), QM-PERIODO-CUENTA (cuenta un gas noble de
  // más), QM-LARGO-TOTAL (da el Z del gas noble por el largo), QM-CUENTA-EXTREMOS (suma 1 de más), QM-VF-NIEGA y
  // QM-VF-ACEPTA (una afirmación juzgada al revés) y QM-CUENTA (se equivoca en la cuenta).
  // Colores (molde §5b; propuesta §8): Z naranja c-o, el periodo turquesa c-i, el grupo carmín c-h, los electrones de
  // valencia violeta c-f (ideas 2 y 3); símbolos, familias y marcas ●▲■ en tinta; sin verde. Las ideas 2 a 4 todavía
  // llevan los colores viejos (se rehacen en la fase 3). La letra de una alternativa, en negrita y en tinta.
  const COLORES = { z: 'o', periodo: 'i', grupo: 'h', valencia: 'f' };
  const ficha = m => t => ({ v: `c-${COLORES[m]}`, t: String(t), m });
  const Pz = ficha('z'), Pe = ficha('periodo'), Gr = ficha('grupo');
  const Z = Pz('Z');
  const letra = L => ({ negrita: [L] });
  const SEP = '   ·   ';
  const S118 = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe '
    + 'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn '
    + 'Nh Fl Mc Lv Ts Og').split(' ');
  const SIMBOLOS118 = Object.fromEntries(S118.map((s, i) => [i + 1, s]));
  const NOMBRE2 = Object.assign({ 37: 'rubidio', 38: 'estroncio', 49: 'indio', 50: 'estaño', 51: 'antimonio', 52: 'telurio', 53: 'yodo', 54: 'xenón', 55: 'cesio', 56: 'bario',
    81: 'talio', 82: 'plomo', 83: 'bismuto', 84: 'polonio', 85: 'astato', 86: 'radón', 87: 'francio', 88: 'radio' }, Object.fromEntries(NOMBRE.map((x, z) => [z, x]).filter(([z]) => z > 0)));
  const nom = z => NOMBRE2[z];
  // La tabla contada desde los gases nobles (sin configuración): cada periodo termina en uno.
  const NOBLES = [0, 2, 10, 18, 36, 54, 86, 118];
  const periodoDe = z => NOBLES.findIndex(g => z <= g);
  // Grupo de un elemento de los grupos 1, 2 y 13 a 18 (null en los grupos 3 a 12).
  const grupoDe = z => { const p = periodoDe(z), d = z - NOBLES[p - 1], b = NOBLES[p] - z; return z === 1 ? 1 : b <= 5 ? 18 - b : d <= 2 ? d : null; };
  const abajo = z => { const p = periodoDe(z), g = grupoDe(z); return p >= 7 || g === null ? null : g <= 2 ? NOBLES[p] + g : NOBLES[p + 1] - (18 - g); };
  const arriba = z => { for (let x = 1; x < z; x++) if (abajo(x) === z) return x; return null; };
  const ROM = { 1: 'IA', 2: 'IIA', 13: 'IIIA', 14: 'IVA', 15: 'VA', 16: 'VIA', 17: 'VIIA', 18: 'VIIIA' };
  const grupoTxt = g => `${g} (${ROM[g]})`;
  const FAMILIAS = { 1: 'Alcalinos', 2: 'Alcalinotérreos', 16: 'Anfígenos', 17: 'Halógenos', 18: 'Gases nobles' };
  const FAMILIA_UN = { 1: 'un metal alcalino', 2: 'un alcalinotérreo', 16: 'un anfígeno', 17: 'un halógeno', 18: 'un gas noble' };
  // Marcas de las tarjetas (hasta el radón): ● gas que casi no reacciona, ▲ metal blando que reacciona con el agua,
  // ■ no metal que forma sales con los metales. Salen del lugar: el gas noble, el que le sigue y el que va antes.
  const MARCAS = {};
  for (const g of NOBLES.slice(1, 7)) { MARCAS[g] = 'inerte'; if (g + 1 < 86) MARCAS[g + 1] = 'blando'; if (g > 2) MARCAS[g - 1] = 'sal'; }
  const TIRA = (o, estado) => ({ pieza: 'quim-tira', datos: Object.assign({ vista: 'tira', simbolos: SIMBOLOS118, marcas: MARCAS }, o), estado: estado || {} });
  const TABLA = (o, estado) => ({ pieza: 'quim-tira', datos: Object.assign({ vista: 'tabla', simbolos: SIMBOLOS118, marcas: MARCAS }, o), estado: estado || {} });
  // Los datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DT = {
    nobles: ['Gases nobles (cada uno cierra un periodo): ', Z, ' = 2, 10, 18, 36, 54, 86 y 118'],
    filas: 'Periodo: una fila de la tabla. Grupo: una columna',
    largos: 'Elementos por periodo: 2, 8, 8, 18, 18, 32, 32',
    familias: 'Familias: alcalinos, grupo 1 (IA); alcalinotérreos, 2 (IIA); anfígenos, 16 (VIA); halógenos, 17 (VIIA); gases nobles, 18 (VIIIA)',
    despues: ['Después de un gas noble (grupos 1 y 2): grupo = ', Z, ' − ', Z, ' del gas noble'],
    antes: ['Antes de un gas noble (grupos 13 a 17): grupo = 18 − (', Z, ' del gas noble − ', Z, ')'],
    periodo: 'periodo = cantidad de gases nobles con Z menor + 1',
    debajo: 'Justo debajo: mismo grupo, en el periodo siguiente',
    orden: 'Desde 1913, los elementos se ordenan por su número atómico',
  };
  // Con respuesta numérica: la correcta y los errores que dan otro número; si coinciden, se completa con cuentas vecinas.
  function opcionesN(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!Number.isFinite(d.valor) || d.valor < 1) continue;
      const t = fmt(d.valor); if (vistos.has(t)) continue;
      vistos.add(t); ops.push({ id: d.id, texto: t, error: d.error, siFuera: d.siFuera });
    }
    for (const dx of [2, 3, -2, 4]) {
      if (ops.length >= 4 || correcta + dx < 1) continue;
      const t = fmt(correcta + dx); if (vistos.has(t)) continue;
      vistos.add(t); ops.push({ id: `cuenta${dx}`, texto: t, error: 'QM-CUENTA', siFuera: 'El camino puede estar bien, pero alguna cuenta se corrió: ese número no sale de los datos de este caso. Rehaz la cuenta paso por paso y compara cada resultado con los datos.' });
    }
    return ops.slice(0, 4);
  }
  const lug = k => (k === 1 ? '1 lugar' : `${k} lugares`);
  // Cómo se llega al grupo de z contando desde su gas noble: { g, d (lugares después), b (lugares antes), gas (Z del gas noble) }.
  function cuenta(z) {
    const p = periodoDe(z), g = grupoDe(z), despues = g <= 2;
    return { p, g, despues, k: despues ? z - NOBLES[p - 1] : NOBLES[p] - z, gas: despues ? NOBLES[p - 1] : NOBLES[p],
      ecuacion: despues ? ['grupo = ', Pz(z), ' − ', Pz(NOBLES[p - 1]), ' = ', Gr(g)] : ['grupo = 18 − (', Pz(NOBLES[p]), ' − ', Pz(z), ') = ', Gr(g)] };
  }

  // Ahora tú (seis tipos, del más simple al de examen). Cada uno da sus datos.
  const Z_FAMILIA = [3, 4, 11, 12, 19, 20, 37, 38, 8, 9, 16, 17, 34, 35];
  const ESPEJO = { 1: 17, 2: 16, 16: 2, 17: 1 }, VECINA = { 1: 2, 2: 1, 16: 17, 17: 16 };
  function casoFamilia(r) {
    const z = r.de(Z_FAMILIA), c = cuenta(z), g = c.g;
    return {
      pregunta: ['¿A qué familia pertenece el elemento de ', Z, ` = ${z}?`],
      datos: [DT.nobles, DT.despues, DT.antes, DT.familias],
      opciones: [
        { id: 'c', texto: FAMILIAS[g], correcta: true },
        { id: 'lado', texto: FAMILIAS[ESPEJO[g]], error: 'QM-FAMILIA-LADO', siFuera: `Contaste bien ${lug(c.k)}, pero hacia el lado equivocado. El Z = ${z} es ${c.despues ? 'mayor' : 'menor'} que el del ${nom(c.gas)}, ${c.gas}, así que va ${c.despues ? 'después' : 'antes'} de él; a esa distancia, del otro lado, queda otra familia.` },
        { id: 'vecina', texto: FAMILIAS[VECINA[g]], error: 'QM-CUENTA-GRUPO', siFuera: `Elegiste bien el lado del gas noble, pero te corriste un lugar: entre el ${z} y el ${c.gas} hay ${lug(c.k)}, no ${lug(3 - c.k)}. Restar los dos Z evita ese error, y cada lugar de más cambia de grupo.` },
        { id: 'noble', texto: FAMILIAS[18], error: 'QM-FILA-COLUMNA', siFuera: `Está cerca de un gas noble, cierto, pero estar cerca no lo vuelve gas noble: el Z = ${z} queda ${lug(c.k)} ${c.despues ? 'después' : 'antes'} del ${nom(c.gas)}. La familia la da su columna, y esa distancia dice cuál es.` },
      ],
      solucion: { texto: `El gas noble más cercano es el ${nom(c.gas)} (Z = ${c.gas}), y el elemento está ${lug(c.k)} ${c.despues ? 'después' : 'antes'} de él. ${c.despues ? 'Contando desde el grupo 1' : 'Contando hacia atrás desde el grupo 18'}, va en el grupo ${grupoTxt(g)}, que es el de los ${FAMILIAS[g].toLowerCase()}.`, ecuacion: c.ecuacion },
    };
  }
  const Z_ABAJO = [3, 4, 11, 12, 19, 20, 37, 38, 8, 9, 10, 16, 17, 18, 34, 35, 36, 5, 13, 31];
  function casoAbajo(r) {
    const z = r.de(Z_ABAJO), c = cuenta(z), zb = abajo(z), salto = zb - z, gas2 = c.despues ? NOBLES[c.p] : NOBLES[c.p + 1];
    const otros = [8, 18, 32].filter(j => j !== salto);
    const SALTO = { 8: ['QM-SIEMPRE-OCHO', 'Bajar un periodo es la idea, pero sumar 8 solo sirve entre filas de 8, como del sodio al potasio. Aquí se cruza una fila más larga, así que cuenta los lugares desde el gas noble.'],
      18: ['QM-LARGO-PERIODO', 'Bajar un periodo es la idea, pero sumar 18 solo sirve entre filas de 18, como del potasio al rubidio. Aquí la fila que se cruza tiene otro largo: cuenta los lugares desde el gas noble.'],
      32: ['QM-LARGO-32', 'Bajar un periodo es la idea, pero sumar 32 solo sirve en los periodos 6 y 7, que tienen 32 elementos. Aquí la fila que se cruza es más corta: cuenta los lugares desde el gas noble.'] };
    return {
      pregunta: ['El elemento X está justo debajo del ', nom(z), ' (', Z, ` = ${z}) en la tabla periódica. ¿Cuál es el número atómico de X?`],
      datos: [DT.nobles, DT.despues, DT.antes, DT.debajo],
      opciones: opcionesN(zb, [
        { id: 'fila', valor: z + 1, error: 'QM-FILA-COLUMNA', siFuera: 'Sumar 1 da el que le sigue en número, que está a su lado en la misma fila. Debajo va el que ocupa su mismo lugar en el periodo siguiente, a la misma distancia de su gas noble.' },
        ...otros.map(j => ({ id: `mas${j}`, valor: z + j, error: SALTO[j][0], siFuera: SALTO[j][1] })),
      ], x => `${x}`),
      solucion: c.k === 0 ? { texto: `El ${nom(z)} es un gas noble y cierra su fila. Los gases nobles forman la última columna, así que debajo de él está el gas noble siguiente, el que cierra la fila de abajo.`, ecuacion: [Z, ' = ', Pz(zb)] }
        : { texto: `El ${nom(z)} está ${lug(c.k)} ${c.despues ? 'después' : 'antes'} del ${nom(c.gas)} (Z = ${c.gas}). En una columna, todos quedan a la misma distancia de su gas noble, así que X está ${lug(c.k)} ${c.despues ? 'después' : 'antes'} del gas noble de Z = ${gas2}.`,
          ecuacion: [Pz(gas2), ` ${c.despues ? '+' : '−'} ${c.k} = `, Pz(zb)] },
    };
  }
  const Z_PERIODO = [5, 7, 13, 15, 21, 26, 29, 33, 40, 47, 50, 51, 49, 79, 82, 12, 20, 38];
  function casoPeriodo(r) {
    const z = r.de(Z_PERIODO), p = periodoDe(z), menores = NOBLES.slice(1).filter(g => g < z);
    return {
      pregunta: ['¿En qué periodo está el elemento de ', Z, ` = ${z}?`],
      datos: [DT.nobles, DT.periodo],
      opciones: opcionesN(p, [
        { id: 'gas', valor: p - 1, error: 'QM-PERIODO-GAS', siFuera: `Ese es el periodo que cierra el gas noble anterior, el de Z = ${NOBLES[p - 1]}. El Z = ${z} viene después de ese gas, y cada gas noble termina una fila: el que le sigue ya está en la fila de abajo.` },
        { id: 'mas', valor: p + 1, error: 'QM-PERIODO-CUENTA', siFuera: `Contar gases nobles es el camino, pero solo cuentan los de Z menor que ${z}. El de Z = ${NOBLES[p]} viene después del elemento: es el que cierra su fila, no una fila que ya pasó.` },
        { id: 'lista', valor: p >= 4 ? p - 2 : p + 2, error: 'QM-CUENTA', siFuera: `Contar gases nobles es el camino, pero la cuenta salió corrida en dos. Marca en la lista, uno por uno, los gases nobles con Z menor que ${z} y súmale 1 al total.` },
      ], x => `Periodo ${x}`),
      solucion: { texto: `Antes del Z = ${z} ${menores.length === 1 ? 'hay un gas noble, el' : `hay ${menores.length} gases nobles, los`} de Z = ${menores.length > 1 ? `${menores.slice(0, -1).join(', ')} y ${menores[menores.length - 1]}` : menores[0]}. Cada gas noble cierra una fila, así que el elemento está en la fila que sigue: el periodo es uno más.`, ecuacion: ['periodo = ', `${menores.length} + 1 = `, Pe(p)] },
    };
  }
  function casoLargo(r) {
    const p = r.de([2, 3, 4, 5, 6]), a = NOBLES[p - 1], b = NOBLES[p], largo = b - a;
    return {
      pregunta: `¿Cuántos elementos tiene el periodo ${p} de la tabla periódica?`,
      datos: [DT.nobles, 'Un periodo empieza en el elemento que sigue a un gas noble y termina en el gas noble siguiente'],
      opciones: opcionesN(largo, [
        { id: 'total', valor: b, error: 'QM-LARGO-TOTAL', siFuera: 'Ese es el Z del gas noble que lo cierra. Ese número cuenta todos los elementos desde el hidrógeno, también los de los periodos de arriba; para quedarte con este, réstale el Z del gas noble anterior.' },
        { id: 'extremos', valor: largo + 1, error: 'QM-CUENTA-EXTREMOS', siFuera: 'Restar los dos gases nobles es el camino, pero no se suma 1. El gas noble de antes cierra el periodo anterior y no es de este, y la resta ya cuenta desde el que le sigue hasta el último.' },
        { id: 'otro', valor: largo === 8 ? 18 : 8, error: largo === 8 ? 'QM-LARGO-PERIODO' : 'QM-SIEMPRE-OCHO', siFuera: 'Ese es el largo de otros periodos: no todos miden lo mismo, porque las filas de abajo son más largas. Para este, resta el Z de su gas noble anterior al del siguiente.' },
        { id: 'anterior', valor: a, error: 'QM-LARGO-ANTERIOR', siFuera: 'Ese es el Z del gas noble anterior, y cuenta los elementos de los periodos de arriba. Este periodo empieza recién después de él y termina en el gas noble siguiente: resta los dos Z.' },
      ], x => `${x}`),
      solucion: { texto: `El periodo ${p} empieza justo después del gas noble de Z = ${a} y termina en el de Z = ${b}: va del Z = ${a + 1} al Z = ${b}. Por eso su largo es la resta de los dos Z, sin sumar 1.`, ecuacion: [Pz(b), ' − ', Pz(a), ' = ', Pe(largo)] },
    };
  }
  const Z_PAR = [3, 4, 9, 11, 12, 16, 17, 19, 20, 35, 37, 8];
  function casoPar(r) {
    const a = r.de(Z_PAR), b = abajo(a), c = cuenta(a), fila = r.de([5, 13, 14, 31, 32]), ocho = r.de([19, 20, 31, 33]), dieciocho = r.de([5, 6, 7]);
    const par = (x, y) => `Z = ${x} y Z = ${y}`;
    return {
      pregunta: '¿Cuál de estos pares de elementos pertenece a una misma familia?',
      datos: [DT.nobles, DT.despues, DT.antes],
      opciones: [
        { id: 'c', texto: par(a, b), correcta: true },
        { id: 'fila', texto: par(fila, fila + 1), error: 'QM-FILA-COLUMNA', siFuera: 'Son vecinos de fila, y los vecinos de fila no se parecen: el sodio es un metal y el cloro, no. Una familia es una columna, donde todos ocupan el mismo lugar desde su gas noble.' },
        { id: 'ocho', texto: par(ocho, ocho + 8), error: 'QM-SIEMPRE-OCHO', siFuera: 'Sumar 8 sirve para bajar solo en los periodos 2 y 3, que tienen 8 elementos. Desde el periodo 4, cada fila tiene 18 o más: debajo del potasio (19) no va el 27, sino el 37.' },
        { id: 'dieciocho', texto: par(dieciocho, dieciocho + 18), error: 'QM-LARGO-PERIODO', siFuera: 'Sumar 18 sirve para bajar desde el periodo 4, donde las filas tienen 18. En los periodos 2 y 3, cada fila tiene solo 8: debajo del carbono (6) no va el 24, sino el 14.' },
      ],
      solucion: { texto: `Los dos están ${lug(c.k)} ${c.despues ? 'después' : 'antes'} de su gas noble, así que ocupan el mismo lugar en filas distintas. Están uno debajo del otro y comparten el grupo ${grupoTxt(c.g)}.`,
        ecuacion: c.despues ? [Pz(a), ` − ${c.gas} = ${c.k}`, SEP, Pz(b), ` − ${NOBLES[c.p]} = ${c.k}`] : [`${c.gas} − `, Pz(a), ` = ${c.k}`, SEP, `${NOBLES[c.p + 1]} − `, Pz(b), ` = ${c.k}`] },
    };
  }
  // Afirmaciones para el verdadero o falso (nivel examen: San Marcos 2019-I pregunta qué comparten los de un grupo).
  // [texto (≤ 9 palabras), es verdad, por qué (≤ 20: cabe en el siFuera y en la solución)], en parejas del mismo asunto.
  const AFIRMA = [
    ['La tabla actual ordena los elementos por número atómico.', true, 'así se ordenan desde 1913, porque el número atómico, la cantidad de protones, distingue a cada elemento'],
    ['La tabla actual ordena los elementos por masa atómica.', false, 'el orden es por número atómico, no por masa; por masa, el argón quedaría entre el potasio y el calcio, dos metales'],
    ['Los elementos de un mismo grupo tienen propiedades parecidas.', true, 'es lo que dice la ley periódica, como el sodio y el potasio, que reaccionan con el agua casi igual'],
    ['Los elementos de un mismo periodo tienen propiedades parecidas.', false, 'los parecidos van en un grupo; en el periodo 3 hay un metal como el sodio y un gas como el argón'],
    ['La tabla periódica tiene 7 periodos y 18 grupos.', true, 'la tabla tiene 7 filas, que son los periodos, y 18 columnas, que son los grupos'],
    ['Todos los periodos tienen la misma cantidad de elementos.', false, 'tienen 2, 8, 8, 18, 18, 32 y 32 elementos: las filas de abajo son más largas'],
    ['Cada periodo termina en un gas noble.', true, 'cada fila se cierra con un gas noble: el helio, el neón, el argón y así hasta el oganesón'],
    ['Cada periodo empieza en un gas noble.', false, 'empieza en el grupo 1; el gas noble cierra la fila, no la abre'],
    ['Los halógenos están en el grupo 17 (VIIA).', true, 'en la lista de familias, el grupo 17 es el de los halógenos, como el flúor y el cloro'],
    ['Los gases nobles están en el grupo 17 (VIIA).', false, 'los gases nobles cierran cada fila, en el grupo 18 (VIIIA); el 17 es el de los halógenos'],
  ];
  const ROMANO = ['I', 'II', 'III'];
  const vf = l => l.map(x => (x ? 'V' : 'F')).join('');
  function casoVF(r) {
    const idx = [0, 1, 2, 3, 4];
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const tres = idx.slice(0, 3).sort((a, b) => a - b).map(k => AFIRMA[2 * k + (r() < 0.5 ? 0 : 1)]), bien = tres.map(x => x[1]);
    const ops = [{ id: 'c', texto: vf(bien), correcta: true }];
    tres.forEach((x, i) => {
      const otra = bien.slice(); otra[i] = !otra[i];
      ops.push({ id: `vf${i}`, texto: vf(otra), error: x[1] ? 'QM-VF-NIEGA' : 'QM-VF-ACEPTA', siFuera: `Bien las otras dos. La ${ROMANO[i]} es ${x[1] ? 'verdadera' : 'falsa'}: ${x[2]}.` });
    });
    const clave = tres.find(x => !x[1]) || tres[0];
    return {
      pregunta: ['Indica verdadero (V) o falso (F). ', ...tres.map((x, i) => `${ROMANO[i]}. ${x[0]} `)],
      datos: [DT.nobles, DT.filas],
      opciones: ops,
      solucion: { texto: `${tres.map((x, i) => `${ROMANO[i]} ${x[1] ? 'V' : 'F'}`).join(', ')}. La ${ROMANO[tres.indexOf(clave)]} es ${clave[1] ? 'verdadera' : 'falsa'}: ${clave[2]}.` },
    };
  }
  // Así se resuelve: periodo, grupo y familia de un elemento (Ahora tú nunca pide las tres cosas juntas).
  // Ningún Z de esta lista sale en «Ahora tú» (lector en frío, 19 nov: el mismo caso en los dos momentos).
  const Z_RESUELVE = [52, 53, 55, 56, 84, 85, 87, 88];

  // Ejemplos resueltos (pestaña «Ejemplos», docs/teoria.md 4h; molde §3: el dibujo muestra el planteamiento, nunca la
  // respuesta). Cuentas rehechas aparte, sin el código de la unidad (scratchpad, e5-quimica/cuentas-idea1.py): 10 + 1 = 11 ·
  // 18 − 11 + 1 = 8 · grupo 17 = halógenos · tras el argón, periodo 4 · halógeno del periodo 3: 18 − 1 = 17 · calcio:
  // 3 gases nobles antes → periodo 4; 20 − 18 = 2 · 4, 12 y 20: 2 después de 2, 10 y 18 · 2 + 8 + 8 + 18 + 18 = 54 ·
  // bajo el aluminio: 18 − 13 = 5; 36 − 5 = 31 · pares: 17 y 35 a 1 de 18 y 36 (errores: 10–11 vecinos; 19 + 8 = 27, debajo
  // va el 37; 12 + 18 = 30, debajo va el 20; 16 a 2 de 18 y 33 a 3 de 36) · FVF · 35, 36, 37: halógeno, gas noble, alcalino
  // del periodo 5 · 119: periodo 8, grupo 1 · anfígeno del periodo 5: 54 − 2 = 52 (errores 34, 56, 38, 70).
  const EJEMPLOS_LEY = [
    { nivel: 1, titulo: 'El que sigue al neón',
      enunciado: 'El neón de los letreros (Z = 10) cierra el periodo 2. ¿Qué número atómico tiene el elemento que abre el periodo 3?',
      datos: ['En la tabla, los elementos van en orden de número atómico, uno tras otro'],
      figura: TIRA({ desde: 3, hasta: 11, porFila: 8, cabeza: true, incognitas: [11], columnas: false, resaltar: [{ Z: 11 }], marcas: {} }),
      solucion: [{ texto: 'Los elementos van en orden de Z, uno tras otro, así que después del neón viene el Z siguiente. Como el neón cierra el periodo 2, ese elemento ya no cabe en su fila y abre el periodo 3.', ecuacion: [Pz(10), ' + 1 = ', Pz(11)] }],
      respuesta: [Z, ' = ', Pz(11), ': el sodio'] },
    { nivel: 1, titulo: '¿Fila o columna?',
      enunciado: 'El sodio y el potasio reaccionan con el agua casi igual. En la tabla periódica, ¿están en el mismo periodo o en el mismo grupo?',
      datos: ['Periodo: una fila de la tabla. Grupo: una columna', 'Ley periódica: los elementos de propiedades parecidas quedan en una misma columna'],
      solucion: [{ texto: 'Como se portan parecido, la ley periódica los pone uno debajo del otro, en una misma columna, y una columna es un grupo. Una fila, en cambio, junta elementos muy distintos: el periodo 3 va del sodio, un metal, al argón, un gas.' }],
      respuesta: ['En el mismo ', Gr('grupo'), ', el ', Gr('1 (IA)')] },
    { nivel: 1, titulo: 'Los elementos del periodo 3',
      enunciado: 'El periodo 3 empieza en el sodio (Z = 11) y termina en el argón (Z = 18). ¿Cuántos elementos tiene?',
      datos: ['Del primero al último, contando los dos: último − primero + 1'],
      figura: TIRA({ desde: 11, hasta: 18, porFila: 8, columnas: false, marcas: {} }),
      solucion: [{ texto: 'Cuento los elementos del 11 al 18, con el primero y el último incluidos. Restar 18 − 11 daría 7, porque deja fuera al sodio; por eso se suma 1.', ecuacion: [Pz(18), ' − ', Pz(11), ' + 1 = ', Pe(8)] }],
      respuesta: [Pe('8 elementos')] },
    { nivel: 1, titulo: 'La familia del cloro',
      enunciado: 'El cloro de la lejía está en el grupo 17 de la tabla periódica. ¿Cómo se llama su familia?',
      datos: [DT.familias],
      solucion: [{ texto: 'En la lista de familias, el grupo 17, que el examen escribe VIIA, es el de los halógenos. El nombre quiere decir «que forma sal»: el cloro, junto con el sodio, forma la sal de mesa.' }],
      respuesta: ['Halógenos: ', Gr('grupo 17 (VIIA)')] },
    { nivel: 1, titulo: 'El periodo del potasio',
      enunciado: 'El argón (Z = 18) es el gas noble que cierra el periodo 3. ¿En qué periodo está el potasio (Z = 19)?',
      datos: ['Cada periodo termina en un gas noble; el elemento siguiente abre el periodo que sigue'],
      solucion: [{ texto: 'El argón cierra el periodo 3, y el potasio es el elemento que le sigue, así que ya no cabe en esa fila: con él empieza el periodo 4.', ecuacion: ['3 + 1 = ', Pe(4)] }],
      respuesta: [Pe('Periodo 4')] },
    { nivel: 2, titulo: 'El halógeno del periodo 3',
      enunciado: 'El flúor (Z = 9) es un halógeno: está justo antes del neón (Z = 10). ¿Qué número atómico tiene el halógeno del periodo 3?',
      datos: [DT.nobles, DT.antes, DT.familias],
      figura: TABLA({ periodos: 3, incognitas: [17], resaltar: [{ Z: 9 }, { Z: 17 }], marcas: {} }),
      solucion: [
        { texto: 'El periodo 3 termina en el tercer gas noble, que es el argón.', ecuacion: [Z, ' = ', Pz(18)] },
        { texto: 'Los halógenos están en el grupo 17, un lugar antes del gas noble que cierra su periodo.', ecuacion: ['18 − 17 = 1', SEP, Pz(18), ' − 1 = ', Pz(17)] },
      ],
      respuesta: [Z, ' = ', Pz(17), ': el cloro'] },
    { nivel: 2, titulo: 'Dónde está el calcio',
      enunciado: 'El calcio de los huesos tiene Z = 20. ¿En qué periodo y en qué grupo de la tabla periódica está?',
      datos: [DT.nobles, DT.periodo, DT.despues],
      solucion: [
        { texto: 'Antes del 20 hay tres gases nobles, los de Z = 2, 10 y 18, así que el calcio está en el periodo siguiente.', ecuacion: ['periodo = 3 + 1 = ', Pe(4)] },
        { texto: 'El calcio está dos lugares después del argón, su gas noble anterior, así que ocupa el segundo lugar de su fila: el grupo 2, el de los alcalinotérreos.', ecuacion: ['grupo = ', Pz(20), ' − ', Pz(18), ' = ', Gr(2)] },
      ],
      respuesta: [Pe('Periodo 4'), ', ', Gr('grupo 2 (IIA)')] },
    { nivel: 2, titulo: '¿Son de la misma familia?',
      enunciado: 'Tres elementos tienen Z = 4, 12 y 20. ¿Pertenecen a una misma familia?',
      datos: [DT.nobles, DT.despues, DT.familias],
      solucion: [
        { texto: 'Para cada uno busco el gas noble anterior y cuento cuántos lugares lo separan de él.', ecuacion: [Pz(4), ' − ', Pz(2), ' = ', Gr(2), SEP, Pz(12), ' − ', Pz(10), ' = ', Gr(2), SEP, Pz(20), ' − ', Pz(18), ' = ', Gr(2)] },
        { texto: 'Los tres quedan a 2 lugares de su gas noble, en el grupo 2 (IIA): están en una misma columna y son de una misma familia.' },
      ],
      respuesta: ['Sí: ', Gr('grupo 2 (IIA)'), ', alcalinotérreos'] },
    { nivel: 2, titulo: 'Hasta el xenón',
      enunciado: 'El xenón es el gas noble que cierra el periodo 5. ¿Cuál es su número atómico?',
      datos: [DT.largos],
      solucion: [
        { texto: 'Su Z cuenta todos los elementos desde el hidrógeno, así que sumo los de los cinco primeros periodos.', ecuacion: ['2 + 8 + 8 + 18 + 18 = ', Pz(54)] },
        { texto: 'Para comprobar, le quito los 18 elementos del periodo 5 y llego al kriptón, el gas noble que cierra el periodo 4.', ecuacion: [Pz(54), ' − 18 = ', Pz(36)] },
      ],
      respuesta: [Z, ' = ', Pz(54)] },
    { nivel: 2, titulo: 'El hueco bajo el aluminio',
      enunciado: 'En 1869, Mendeléiev dejó un hueco debajo del aluminio (Z = 13). En la tabla de hoy, ¿qué número atómico tiene el elemento que lo llenó?',
      datos: [DT.nobles, DT.antes, DT.debajo],
      figura: TABLA({ periodos: 4, incognitas: [31], resaltar: [{ Z: 13 }, { Z: 31 }], marcas: {} }),
      solucion: [
        { texto: 'El aluminio está 5 lugares antes de su gas noble, el argón, que cierra el periodo 3.', ecuacion: [Pz(18), ' − ', Pz(13), ' = 5'] },
        { texto: 'En una columna, todos quedan a la misma distancia de su gas noble. Por eso el elemento de abajo está 5 lugares antes del kriptón, que cierra el periodo 4.', ecuacion: [Pz(36), ' − 5 = ', Pz(31)] },
      ],
      respuesta: [Z, ' = ', Pz(31), ': el galio'],
      fuente: 'OpenStax, Chemistry 2e, §2.5 (Mendeléiev, 1869; el galio se halló en 1875)' },
    { nivel: 3, titulo: 'El par de la misma familia',
      enunciado: '¿Cuál de estos pares de elementos pertenece a una misma familia?',
      alternativas: ['Z = 10 y Z = 11', 'Z = 17 y Z = 35', 'Z = 19 y Z = 27', 'Z = 12 y Z = 30', 'Z = 16 y Z = 33'],
      datos: [DT.nobles, DT.despues, DT.antes],
      solucion: [
        { texto: 'Cuento desde el gas noble más cercano. El 17 está justo antes del argón y el 35, justo antes del kriptón.', ecuacion: [Pz(18), ' − ', Pz(17), ' = 1', SEP, Pz(36), ' − ', Pz(35), ' = 1'] },
        { texto: 'Los dos están en el grupo 17 (VIIA): son halógenos.', ecuacion: ['grupo = 18 − 1 = ', Gr(17)] },
        { texto: ['La ', letra('A'), ' junta dos vecinos de número: el 10 es un gas noble que cierra un periodo y el 11, un metal que abre el siguiente. La ', letra('C'), ' suma 8 al potasio, pero el periodo 4 tiene 18 y debajo del potasio va el 37.'] },
        { texto: ['La ', letra('D'), ' suma 18 al magnesio, pero el periodo 3 tiene solo 8 elementos y debajo del magnesio va el 20. En la ', letra('E'), ', el 16 está a 2 lugares del argón y el 33, a 3 del kriptón: no ocupan el mismo lugar.'] },
      ],
      respuesta: [letra('B'), ', Z = 17 y Z = 35: ', Gr('grupo 17 (VIIA)')] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F). I. La tabla actual ordena los elementos por su masa atómica. II. Los elementos de un grupo tienen propiedades químicas parecidas. III. Todos los periodos tienen igual cantidad de elementos.',
      alternativas: ['FVF', 'VVF', 'FFV', 'VFV', 'FVV'],
      datos: [DT.nobles, DT.filas],
      solucion: [
        { texto: 'I es falsa: el orden es por número atómico. II es verdadera: es la ley periódica.' },
        { texto: 'III es falsa: el periodo 1 va del 1 al 2 (2 elementos) y el periodo 2, del 3 al 10 (8).', ecuacion: ['2 − 0 = 2', SEP, '10 − 2 = 8'] },
        { texto: ['La ', letra('B'), ' acepta el orden por masa, que se usó antes pero no es el de la tabla actual. La ', letra('C'), ' y la ', letra('D'), ' niegan la ley periódica, que es justo lo que junta a los parecidos en un grupo. La ', letra('E'), ' cree que todos los periodos miden lo mismo.'] },
      ],
      respuesta: [letra('A'), ', FVF'] },
    { nivel: 3, titulo: 'Tres vecinos',
      enunciado: 'Los elementos X, Q y R tienen números atómicos 35, 36 y 37, en ese orden. ¿Qué afirmación es correcta?',
      alternativas: ['Los tres están en el mismo periodo.', 'X y R se parecen, por ser vecinos del mismo gas noble.', 'R abre un periodo nuevo y es un metal alcalino.', 'X es un metal alcalino y R, un halógeno.', 'Q es un halógeno, porque está entre X y R.'],
      datos: [DT.nobles, DT.despues, DT.antes, DT.familias],
      solucion: [
        { texto: 'Q, el 36, es un gas noble y cierra el periodo 4. X, el 35, va justo antes que Q, así que es un halógeno.', ecuacion: ['grupo = 18 − (', Pz(36), ' − ', Pz(35), ') = ', Gr(17)] },
        { texto: 'R, el 37, va justo después de Q: abre el periodo 5, en el grupo 1.', ecuacion: ['grupo = ', Pz(37), ' − ', Pz(36), ' = ', Gr(1)] },
        { texto: ['La ', letra('A'), ' olvida que el periodo 4 termina en el 36: el 37 ya abre otra fila. La ', letra('B'), ' confunde estar junto al mismo gas noble con ser familia, pero X va antes del gas y R, después, en columnas opuestas.'] },
        { texto: ['La ', letra('D'), ' les cambia el lado: el halógeno es X, que va antes del gas noble, y el alcalino es R, que va después. La ', letra('E'), ' olvida que Q, el 36, es el gas noble; estar entre dos elementos no lo vuelve halógeno.'] },
      ],
      respuesta: [letra('C'), ', R abre el ', Pe('periodo 5'), ': ', Gr('grupo 1 (IA)')] },
    { nivel: 3, titulo: 'El elemento 119',
      enunciado: 'El oganesón (Z = 118) es el último elemento conocido y cierra el periodo 7, en el grupo 18. Si algún día se obtiene el elemento 119, ¿dónde iría?',
      alternativas: ['Periodo 7, grupo 1', 'Periodo 8, grupo 18', 'Periodo 7, grupo 18', 'Periodo 8, grupo 1', 'Periodo 8, grupo 2'],
      datos: [DT.despues, 'El elemento que sigue al último de un periodo abre el periodo siguiente'],
      solucion: [
        { texto: 'El 119 sigue al último elemento del periodo 7, así que abre un periodo nuevo.', ecuacion: ['7 + 1 = ', Pe(8)] },
        { texto: 'Va un lugar después del oganesón, que es del grupo 18, y por eso abre la fila nueva en el grupo 1.', ecuacion: ['grupo = ', Pz(119), ' − ', Pz(118), ' = ', Gr(1)] },
        { texto: ['La ', letra('A'), ' y la ', letra('C'), ' lo dejan en el periodo 7, que ya terminó con el oganesón. La ', letra('B'), ' lo deja en el grupo 18, como si fuera otro gas noble pegado al oganesón.'] },
        { texto: ['La ', letra('E'), ' cuenta dos lugares después del 118, pero el 119 está a uno solo; el que iría en el grupo 2 sería el 120.'] },
      ],
      respuesta: [letra('D'), ', ', Pe('periodo 8'), ', ', Gr('grupo 1')],
      fuente: 'IUPAC, tabla periódica de los elementos: 118 elementos; el oganesón (Z = 118) es el último' },
    { nivel: 3, titulo: 'El anfígeno del periodo 5',
      enunciado: 'Un elemento está en el periodo 5 y es un anfígeno. ¿Cuál es su número atómico?',
      alternativas: ['34', '56', '38', '70', '52'],
      datos: [DT.nobles, DT.antes, DT.familias],
      solucion: [
        { texto: 'El periodo 5 termina en el quinto gas noble, que es el xenón.', ecuacion: [Z, ' = ', Pz(54)] },
        { texto: 'Los anfígenos están en el grupo 16, dos lugares antes del gas noble que cierra su periodo.', ecuacion: ['18 − 16 = 2', SEP, Pz(54), ' − 2 = ', Pz(52)] },
        { texto: ['La ', letra('A'), ' usa el kriptón (36), que cierra el periodo 4, y da el anfígeno de una fila más arriba. La ', letra('B'), ' suma los 2 lugares en vez de restarlos y cae en el periodo 6.'] },
        { texto: ['La ', letra('C'), ' cuenta 2 lugares después del kriptón, como si fuera del grupo 2. La ', letra('D'), ' suma el número del grupo al xenón (54 + 16), pero el número del grupo no se suma al Z.'] },
      ],
      respuesta: [letra('E'), ', ', Z, ' = ', Pz(52), ': el telurio'] },
  ];

  // «Mira»: la tira ya cortada en filas de 8 y, después, la tabla hasta el periodo 5 (una sola figura con escenas).
  // «En el mundo» de la idea 1 (29 nov; docs/teoria.md, 4k): el arsénico de los pozos de Juliaca. El arsénico está debajo
  // del fósforo, en el grupo 15, y su arseniato se porta como el fosfato: las células lo toman por error. La pregunta pasa
  // al calcio de los huesos y al estroncio, debajo de él. Fuentes: Mamani (2019), revista de la UNAJ (20 pozos entubados
  // de Juliaca, media de 73,5 µg/L de arsénico; límite de la OMS, 10 µg/L); Finnegan y Chen (2012), Frontiers in
  // Physiology 3:182 (el arseniato entra por los transportadores de fosfato y lo reemplaza al formar ATP); estroncio en el
  // hueso: ATSDR, «Toxicological Profile for Strontium». No usa números del juego ni de Predice.
  // Revisión del Escribidor Escribano (28 nov): no se pudo abrir el artículo de la UNAJ con los 73,5 µg/L de 20 pozos
  // (core.ac.uk y el repositorio no respondían desde la sesión). Lo que sí se encontró: la OPS/CEPIS halló arsénico alto en
  // los pozos tubulares de Juliaca, y una tesis de la UPeU (2019) midió hasta 0,05 mg/L (50 µg/L, cinco veces el límite).
  // Por eso el párrafo dice «varias veces ese límite» sin la media ni el número de pozos. Si Gerson confirma el artículo,
  // la cifra puede volver con su cita.
  const MUNDO_LEY = {
    hecho: 'El arsénico del agua se cuela donde va el fósforo',
    parrafos: [
      // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): se identifica el estudio (Huillca y Apaza, UPeU,
      // 2019: 0,108 y 0,106 mg/L en dos de diez pozos de Nueva Jerusalén) sin mezclarlo con otros, y se distingue arsenito
      // de arseniato: el parecido con el fosfato es del arseniato y es uno de sus modos de dañar, no toda la toxicidad.
      'En la Asociación Nueva Jerusalén, en Juliaca, una tesis de la Universidad Peruana Unión (2019) halló arsénico en el agua de pozo. En dos de los diez pozos midió 106 y 108 µg/L, más de diez veces el límite de 10 µg/L que fija la Organización Mundial de la Salud, aunque el agua se vea limpia.',
      ['Tus células guardan la energía de los alimentos con ayuda del fosfato, que lleva fósforo. El arsénico está en la columna del fósforo, justo debajo de él:',
        { linea: [Z, ' (P) = ', Pz(15), SEP, Z, ' (As) = ', Pz(33), SEP, Gr('grupo 15'), ': los dos'] },
        'En el agua, el arsénico forma arsenito o arseniato, y el arseniato se parece tanto al fosfato que las células lo toman en su lugar: así guardan mal la energía.'],
    ],
    figura: TABLA({ marcas: {}, periodos: 4, columna: { grupo: 15, color: 'h' }, resaltar: [{ Z: 15 }, { Z: 33 }], rotulo: 'P (15) y, debajo, As (33)' }),
    pregunta: {
      texto: ['Tus huesos se arman con calcio, que tiene ', Z, ' = 20. ¿Qué elemento esperas que el cuerpo guarde en los huesos como si fuera calcio?'],
      opciones: [
        { id: 'c', texto: 'El estroncio, de Z = 38, que está debajo del calcio', correcta: true },
        { id: 'vecino', texto: 'El potasio, de Z = 19, su vecino de número', error: 'QM-FILA-COLUMNA',
          siFuera: 'El potasio va justo antes que el calcio, cierto, pero los vecinos de fila no se portan igual: uno es alcalino y el otro, alcalinotérreo. El parecido está en la columna, y debajo del calcio está el estroncio.' },
        { id: 'metal', texto: 'El hierro, de Z = 26, porque también es un metal', error: 'QM-METAL-BASTA',
          siFuera: 'Es cierto que los dos son metales, pero eso no basta para portarse igual: el sodio y el oro también lo son. Lo que se repite es el lugar en la columna, y debajo del calcio está el estroncio.' },
      ],
      porque: 'El estroncio está en la columna del calcio, el grupo 2, y los elementos de una misma columna se portan parecido. Por eso el cuerpo lo lleva a los huesos como si fuera calcio.',
    },
    fuente: 'Arsénico en Nueva Jerusalén, Juliaca: Huillca y Apaza, UPeU (2019); límite: OMS; arseniato: Finnegan y Chen (2012); estroncio: ATSDR.',
  };
  const TIRA8 = { vista: 'tira', desde: 3, hasta: 20, porFila: 8, cabeza: true };
  const ley = {
    id: 'periodos-grupos-bloques',
    titulo: 'Ley periódica: periodos y grupos',
    pregunta: '¿Por qué la tabla periódica tiene filas y columnas justo de ese largo?',
    temas: ['Ley periódica', 'Periodos, grupos y bloques'],
    pieza: 'quim-tira',
    aprendizaje: 'Ordenados por Z, los elementos repiten sus propiedades cada cierto número: cada fila es un periodo y cada columna, un grupo de elementos parecidos.',
    actividad: 'Cortar una tira de tarjetas de elementos en filas y mirar qué queda en cada columna.',
    // Lee: los tres gases, la tarjeta y el orden por Z. No dice que los de una columna se parecen ni nombra al rubidio.
    lee: {
      tarjetas: [
        { titulo: 'Tres gases tranquilos', texto: 'El helio de los globos, el neón de los letreros luminosos y el argón de los focos de filamento son gases que casi no reaccionan con nada. Por eso sirven ahí: el argón, por ejemplo, rodea el filamento caliente sin quemarlo. Sus números atómicos son 2, 10 y 18. ¿Será casualidad?',
          pieza: 'quim-tira', dibujo: { datos: { vista: 'objetos', simbolos: SIMBOLOS118, marcas: MARCAS, objetos: [{ que: 'globo', Z: 2, nombre: 'helio' }, { que: 'letrero', Z: 10, nombre: 'neón' }, { que: 'foco', Z: 18, nombre: 'argón' }] }, estado: {} } },
        { titulo: 'Una tarjeta por elemento', texto: ['Cada elemento tiene su tarjeta. Arriba va su número atómico ', Z, ', que cuenta los protones de su núcleo y distingue a un elemento de otro; al centro, su símbolo, y abajo, una marca con su manera de portarse. ● es un gas que casi no reacciona; ▲, un metal blando que reacciona con el agua.'],
          pieza: 'quim-tira', dibujo: TIRA({ desde: 2, hasta: 4, porFila: 3, columnas: false }) },
        { titulo: 'En orden de Z', texto: 'Desde 1913, los elementos se ordenan por su número atómico, de menor a mayor: hidrógeno 1, helio 2, litio 3… Puestas así, en una sola tira, las marcas ●, ▲ y ■ aparecen salteadas. La marca ■ es la de un no metal que forma sales con los metales, como el cloro con el sodio en la sal de mesa.',
          pieza: 'quim-tira', dibujo: TIRA({ desde: 1, hasta: 12, porFila: 6, columnas: false }) },
        { titulo: 'Qué mirar', texto: 'En el juego cortas la tira del litio al calcio en filas iguales. El hidrógeno y el helio van aparte, arriba, y el helio queda siempre en la punta derecha. En cada corte, mira qué tarjeta queda debajo del litio.' },
      ],
    },
    ejemplos: EJEMPLOS_LEY,
    juega: {
      pieza: 'quim-tira',
      consigna: 'Están los primeros 20 elementos, en orden de Z. Corta la tira del litio al calcio en filas iguales, del largo que tú elijas.',
      mision: {
        texto: 'Corta la tira para que el litio, el sodio y el potasio queden en una columna.',
        logrado: v => abajo(3) === 3 + v.k && abajo(11) === 11 + v.k,
        bien: 'Con ese corte, también el helio, el neón y el argón quedan en columna.',
      },
      voz: 'Prueba un corte y mira qué cae bajo el litio.',
      leyenda: [
        { s: Z, t: 'número atómico: los protones del núcleo' },
        { s: '▲', t: 'metal blando que reacciona con el agua' },
        { s: '●', t: 'gas que casi no reacciona' },
        { s: '■', t: 'no metal que forma sales con metales' },
        { s: 'Li, Na, K', t: 'litio, sodio y potasio' },
        { s: 'He, Ne, Ar', t: 'helio, neón y argón' },
        { s: 'F, Cl', t: 'flúor y cloro' },
      ],
      controles: [{ id: 'k', etiqueta: 'Tarjetas por fila', min: 5, max: 10, paso: 1, inicio: 10, decimales: 0 }],
      dibujo: v => TIRA(Object.assign({}, TIRA8, { porFila: v.k, resaltar: abajo(3) === 3 + v.k ? [] : [{ Z: 3 }, { Z: 3 + v.k }] })),
      // La relación: qué queda bajo el litio con ese corte, y si se le parece.
      lectura: v => {
        const z = 3 + v.k, m = { inerte: ' ●', blando: ' ▲', sal: ' ■' }[MARCAS[z]];
        if (abajo(3) === z) return [`Filas de ${v.k}: Li, Na y K, metales blandos, en una columna.`];
        return [`Filas de ${v.k}: bajo el litio ▲ queda el ${nom(z)}${m ? `${m}.` : ', sin marca.'}`];
      },
      minimo: 3,
    },
    predice: {
      pieza: 'quim-tira',
      pregunta: ['Bajo el potasio, en su misma columna, está el rubidio (', Z, ' = 37). Casi nadie lo ha tenido en la mano. ¿Cómo esperas que sea?'],
      datos: ['Potasio (Z = 19): un metal blando que reacciona con el agua', 'Kriptón (Z = 36): un gas que casi no reacciona', 'Hierro (Z = 26): un metal duro'],
      voz: 'Mira dónde está su tarjeta antes de decidir.',
      opciones: [
        { id: 'c', texto: 'Como el potasio, que está encima: blando y muy reactivo', correcta: true },
        { id: 'fila', texto: 'Como el kriptón, su vecino de número: un gas poco reactivo', error: 'QM-FILA-COLUMNA', siFuera: 'El kriptón va justo antes en número, cierto, pero es el gas que cierra el periodo 4. El rubidio abre la fila siguiente, y los parecidos no van uno al lado del otro: van uno debajo del otro.' },
        { id: 'protones', texto: 'Como el hierro, que también tiene muchos protones: duro', error: 'QM-PROPIEDAD-Z', siFuera: 'Tener muchos protones no basta para parecerse: el kriptón, con 36, es un gas, y el hierro, con 26, un metal duro. Lo que se repite es el lugar en la columna, y encima del rubidio está el potasio.' },
        { id: 'nada', texto: 'No se puede saber sin tenerlo en la mano', error: 'QM-SIN-LEY', siFuera: 'Verlo ayuda, pero la tabla sirve justo para saber sin verlo: así se anunciaron elementos que nadie conocía. El rubidio está bajo el potasio, en su columna, y se espera que se porte como él.' },
      ],
      dibujo: TABLA({ periodos: 5, hasta: 38, ocultos: [37], resaltar: [{ Z: 37 }] }),
      revelar: TABLA({ periodos: 5, hasta: 38, columna: { grupo: 1, color: 'h' } }),
      coincide: 'Coincide: el rubidio es un metal blando que reacciona con el agua, como el potasio.',
      noCoincide: 'El rubidio está bajo el potasio, en su columna: es otro metal blando que reacciona con el agua.',
    },
    mira: {
      pieza: 'quim-tira',
      datos: { simbolos: SIMBOLOS118, marcas: MARCAS, escenas: [
        Object.assign({ desde: 0, columnas: false, resaltar: [...[2, 10, 18].map(x => ({ Z: x, desde: 1 })), ...[3, 11, 19].map(x => ({ Z: x, desde: 2 }))] }, TIRA8),
        Object.assign({ desde: 3 }, TIRA8),
        { desde: 4, vista: 'tabla', periodos: 5, hasta: 38, fila: { periodo: 4, color: 'i', desde: 4 }, columna: { grupo: 1, color: 'h', desde: 5 },
          resaltar: [{ Z: 31, desde: 6 }, { Z: 32, desde: 6 }] },
      ] },
      voz: 'Miremos primero la tira; después, la tabla más abajo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Los tres gases que casi no reaccionan tienen Z = 2, 10 y 18: de uno al siguiente hay 8 lugares, así que esa manera de portarse vuelve cada 8 elementos.', ecuacion: [Pz(2), ' + 8 = ', Pz(10), SEP, Pz(10), ' + 8 = ', Pz(18)] },
        { estado: { corte: 2 }, texto: 'Justo después de cada uno de esos gases viene un metal blando, con Z = 3, 11 y 19. También ellos se repiten cada 8 lugares.', ecuacion: [Pz(2), ' + 1 = ', Pz(3), SEP, Pz(10), ' + 1 = ', Pz(11), SEP, Pz(18), ' + 1 = ', Pz(19)] },
        { estado: { corte: 3 }, texto: 'Por eso la tira se corta justo después de cada gas: cada fila termina en un gas y la siguiente empieza en un metal blando. Cada fila es un periodo, y cada columna, un grupo.', ecuacion: [Pe('periodo'), ': fila', SEP, Gr('grupo'), ': columna'] },
        { estado: { corte: 4 }, texto: 'En la tabla completa, el periodo 4 es más largo: del potasio al kriptón hay 18 elementos, porque en el medio aparecen 10 metales que los periodos 2 y 3 no tienen.', ecuacion: [Pz(36), ' − ', Pz(18), ' = ', Pe(18)] },
        { estado: { corte: 5 }, texto: 'Por eso el rubidio, con Z = 37, abre el periodo 5 y cae justo bajo el potasio, en el grupo 1. Sumar 8 al potasio no sirve: daría 27.', ecuacion: [Pz(36), ' + 1 = ', Pz(37), SEP, Gr('grupo 1 (IA)')] },
        { estado: { corte: 6 }, texto: 'En 1869, Mendeléiev dejó huecos en su tabla para elementos que nadie conocía; el galio y el germanio, hallados después, los llenaron. La ley sirvió así para anunciar elementos antes de verlos.', ecuacion: ['galio: 1875', SEP, 'germanio: 1886'] },
      ],
    },
    regla: {
      texto: 'Si los elementos se ordenan por Z, sus propiedades se repiten cada cierto número de lugares: es la ley periódica. Cada una de las 7 filas es un periodo y termina en un gas noble. Cada una de las 18 columnas es un grupo o familia, y sus elementos se portan parecido, como el sodio y el potasio.',
      ecuacion: [{ llave: ['2, 8, 8, 18, 18, 32, 32'], nota: 'elementos por periodo', color: 'c-i' }, SEP, Z, ' = ', { llave: ['2, 10, 18, 36, 54, 86, 118'], nota: 'gases nobles', color: 'c-o' }, SEP,
        Gr('grupo 1 (IA)'), ': alcalinos', SEP, Gr('grupo 2 (IIA)'), ': alcalinotérreos', SEP, Gr('grupo 16 (VIA)'), ': anfígenos', SEP, Gr('grupo 17 (VIIA)'), ': halógenos', SEP,
        Gr('grupo 18 (VIIIA)'), ': gases nobles'],
      condicion: 'los elementos se ordenan por número atómico, no por masa; por masa, el argón quedaría entre el potasio y el calcio, y un gas caería en la columna del litio y el sodio, que son metales.',
      voz: 'Busca primero el gas noble más cercano.',
      // Dibujo propio: la tabla entera (7 periodos), con las tres familias marcadas hasta el radón.
      dibujo: TABLA({ periodos: 7 }),
    },
    mundo: MUNDO_LEY,
    resuelve: {
      pieza: 'quim-tira',
      generar(s) {
        const z = azar(s + 900).de(Z_RESUELVE), c = cuenta(z), menores = NOBLES.slice(1).filter(g => g < z), P = Math.max(4, c.p), up = arriba(z);
        const junto = up ? `justo encima, está el ${nom(up)}` : `justo debajo, está el ${nom(abajo(z))}`;
        return {
          enunciado: ['¿En qué periodo y en qué grupo está el elemento de ', Z, ` = ${z}? ¿Cómo se llama su familia?`],
          datos: [DT.nobles, DT.periodo, DT.despues, DT.antes, DT.familias],
          dibujo: TABLA({ periodos: P, marcas: {} }),
          pasos: [
            { tipo: 'pide', texto: 'Piden tres cosas: la fila donde está (el periodo), la columna (el grupo) y el nombre de la familia, que sale del grupo.' },
            { tipo: 'datos', texto: `Con Z = ${z}, tiene antes ${menores.length === 1 ? 'un gas noble' : `${menores.length} gases nobles`} (Z = ${menores.join(', ')}). El gas noble más cercano, antes o después, es el ${nom(c.gas)}, Z = ${c.gas}: desde él se cuenta el grupo.` },
            { tipo: 'regla', texto: 'El periodo es uno más que la cantidad de gases nobles con Z menor, porque cada uno cierra una fila. El grupo sale de contar los lugares hasta el gas noble más cercano: justo después van los grupos 1 y 2, y justo antes, los grupos 13 a 17.' },
            { tipo: 'cuentas', texto: `Como hay ${menores.length} gases nobles antes, el elemento está en el periodo ${c.p}. Está ${lug(c.k)} ${c.despues ? 'después' : 'antes'} del ${nom(c.gas)}, ${c.despues ? 'que cierra la fila de arriba, así que se cuenta desde el grupo 1' : 'que ocupa el grupo 18, así que se cuenta hacia atrás desde 18'}.`,
              ecuacion: ['periodo = ', `${menores.length} + 1 = `, Pe(c.p), SEP, ...c.ecuacion],
              dibujo: TABLA({ periodos: P, marcas: {}, resaltar: [{ Z: z }], fila: { periodo: c.p, color: 'i' }, columna: { grupo: c.g, color: 'h' } }) },
            { tipo: 'sentido', texto: `En la lista de familias, el grupo ${grupoTxt(c.g)} es el de los ${FAMILIAS[c.g].toLowerCase()}, así que se porta como ellos. Para comprobar el lugar, mira su columna: ${junto}.` },
          ],
          respuesta: [Pe(`Periodo ${c.p}`), ', ', Gr(`grupo ${grupoTxt(c.g)}`), `: ${FAMILIA_UN[c.g]}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-tira',
      voz: 'Ubica primero el gas noble más cercano.',
      generar(sem) {
        const r = azar(sem * 101 + 17), tipo = sem % 6;
        return [casoFamilia, casoAbajo, casoPeriodo, casoLargo, casoPar, casoVF][tipo](r);
      },
    },
  };

  // ---------- Configuraciones para ubicar (ideas 2 y 3, fase 3, 19 nov) ----------
  // La configuración abreviada de un elemento, escrita como en Estructura atómica ([Ar] 4s² 3d⁶): el gas noble anterior y,
  // en orden de llenado, ns, (n − 2)f, (n − 1)d y np. Vale para los grupos 1, 2 y 13 a 18 hasta el radón y para los grupos
  // 3 a 12 de los periodos 4 y 5 (y del 72 al 80 en el periodo 6). Excepciones que la unidad nombra: Cr, Cu, Ag y Au (un
  // electrón del s pasa al d); las otras de la quinta fila (Nb, Mo, Ru, Rh, Pd) solo se dibujan, no se preguntan.
  const Ee = ficha('valencia');
  const SUPS = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const su = x => String(x).split('').map(c => SUPS[c]).join('');
  const ANOMALOS = { 24: [1, 5], 29: [1, 10], 41: [1, 4], 42: [1, 5], 44: [1, 7], 45: [1, 8], 46: [0, 10], 47: [1, 10], 78: [1, 9], 79: [1, 10] };
  Object.assign(NOMBRE2, { 39: 'itrio', 40: 'circonio', 41: 'niobio', 42: 'molibdeno', 43: 'tecnecio', 44: 'rutenio', 45: 'rodio', 46: 'paladio', 47: 'plata', 48: 'cadmio',
    74: 'wolframio', 78: 'platino', 79: 'oro', 80: 'mercurio' });
  // partes(z) → [[subnivel, electrones]…] después del gas noble.
  function partes(z) {
    const p = periodoDe(z), k = z - NOBLES[p - 1];
    if (p === 1) return [['1s', z]];
    if (p <= 3) return [[`${p}s`, Math.min(k, 2)], [`${p}p`, Math.max(k - 2, 0)]].filter(x => x[1] > 0);
    const f = p >= 6 ? 14 : 0, kk = k > 2 ? k - f : k;                     // en el periodo 6, tras el 6s² van los 14 del 4f
    let s = Math.min(kk, 2), d = Math.min(Math.max(kk - 2, 0), 10);
    if (ANOMALOS[z]) [s, d] = ANOMALOS[z];
    return [[`${p}s`, s], ...(k > 2 && f ? [[`${p - 2}f`, 14]] : []), [`${p - 1}d`, d], [`${p}p`, Math.max(kk - 12, 0)]].filter(x => x[1] > 0);
  }
  const gasDe = z => (periodoDe(z) > 1 ? S118[NOBLES[periodoDe(z) - 1] - 1] : '');
  const confTxt = z => `${gasDe(z) ? `[${gasDe(z)}] ` : ''}${partes(z).map(([n, e]) => `${n}${su(e)}`).join(' ')}`;
  // Lo que queda en el nivel más alto (los electrones de valencia de un representativo).
  const ultimoNivelTxt = z => partes(z).filter(([n]) => +n[0] === periodoDe(z)).map(([n, e]) => `${n}${su(e)}`).join(' ');
  const valenciaDe = z => partes(z).filter(([n]) => +n[0] === periodoDe(z)).reduce((a, [, e]) => a + e, 0);
  // El grupo de 1 a 18 con su romano: grupos A (1, 2, 13 a 18) y B (3 a 12).
  const ROMB = { 3: 'IIIB', 4: 'IVB', 5: 'VB', 6: 'VIB', 7: 'VIIB', 8: 'VIIIB', 9: 'VIIIB', 10: 'VIIIB', 11: 'IB', 12: 'IIB' };
  const grupoAB = g => `${g} (${ROM[g] || ROMB[g]})`;
  const grupoA = v => grupoAB(v <= 2 ? v : v + 10);                            // de los electrones de valencia al grupo A
  const ubTxt = (p, g) => `Periodo ${p}, grupo ${g}`;
  const nE = v => (v === 1 ? '1 electrón' : `${v} electrones`);
  const LLENADO = 'Orden de llenado: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p';
  const DU = {
    llenado: LLENADO,
    caben: 'Caben: 2 en un s, 6 en un p, 10 en un d, 14 en un f',
    periodo: 'periodo = el nivel más alto (el mayor n) que tiene electrones',
    grupoA: ['Grupos A: los electrones del nivel más alto dan el número romano (IA a VIIIA)'],
    numeros: 'Del romano al número: IA y IIA son 1 y 2; de IIIA a VIIIA, 10 más (13 a 18)',
    lewis: 'Símbolo de Lewis: un punto por cada electrón del nivel más alto',
    neutro: 'Átomo neutro: Z = número de electrones',
    gas: z => `[${gasDe(z)}]: los ${NOBLES[periodoDe(z) - 1]} electrones del ${nom(NOBLES[periodoDe(z) - 1])}`,
  };
  // Símbolo de Lewis de un átomo (quim-molecula): un punto por electrón de valencia, en violeta; primero uno por lado.
  function lewis(z, sim) {
    const v = z === 2 ? 2 : valenciaDe(z), c = [0, 0, 0, 0];
    if (z === 2) c[0] = 2; else for (let k = 0; k < v; k++) c[k % 4]++;
    const LADOS = [-90, 0, 90, 180];
    const cargas = c.map((n, i) => (n ? { en: 'a', t: n === 1 ? '•' : i % 2 ? ':' : '••', ang: LADOS[i], color: 'f' } : null)).filter(Boolean);
    return { pieza: 'quim-molecula', datos: { atomos: [{ id: 'a', t: sim || S118[z - 1], x: 0, y: 0 }], cargas, escala: 40, alto: 120,
      alt: `Símbolo de Lewis: ${sim || S118[z - 1]} rodeado de ${v} ${v === 1 ? 'punto' : 'puntos'}.` }, estado: {} };
  }
  const OBJ = (objetos, o) => ({ pieza: 'quim-tira', datos: Object.assign({ vista: 'objetos', simbolos: SIMBOLOS118, marcas: {}, objetos }, o), estado: {} });
  const TABLA0 = (o, estado) => TABLA(Object.assign({ marcas: {} }, o), estado);    // la tabla sin las marcas ●▲■ de la idea 1

  // ---------- Idea 2 (rehecha, 19 nov): ubicación de un representativo y notación de Lewis ----------
  // Propuesta §3 a §6, idea A2. Objeto de la primera pantalla: la bolsa de sal yodada de la cocina (quim-tira, de prueba).
  // Cambia: el elemento (Z de 1 a 20) · Permanece: la tabla y, abajo, su configuración · Progresa: del nivel más alto al
  // periodo y de sus electrones al grupo · Se reserva: un elemento con electrones d por dentro (el yodo) · Debe verse: la
  // fila (turquesa) y la columna (carmín) que salen de la configuración.
  // Errores (hipótesis; los AQ- equivalentes están en configuracion-ubicacion): QM-PERIODO-ANTERIOR (toma el periodo del
  // gas noble o del d de adentro), QM-SOLO-P (cuenta solo los p), QM-PERIODO-GRUPO (los intercambia; trampa de San Marcos
  // 2026-I), QM-GRUPO-B (suma 10 a un grupo que termina en s), QM-LEWIS-NIVEL, QM-LEWIS-GRUPO, QM-LEWIS-TODOS (puntos por
  // el nivel, por el número del grupo o por todos los electrones), QM-D-VALENCIA (cuenta los d de adentro), QM-CUENTA-GRUPO,
  // QM-FILA-COLUMNA y QM-HELIO (le da al helio el grupo 2).
  const REP20 = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20];
  const REP36 = [...REP20, 31, 32, 33, 34, 35];
  const REP86 = [37, 38, 49, 50, 51, 52, 53, 55, 56, 81, 82, 83, 84, 85];
  // Los de «Así se resuelve» no salen en «Ahora tú» (lector en frío, 19 nov: el silicio en los dos momentos).
  const RES_UBICA = [5, 6, 8, 14, 16, 32, 34], REP_AT = REP36.filter(z => !RES_UBICA.includes(z));
  // Las opciones de «periodo y grupo» de un representativo, con el error de cada una.
  function opcionesUbicar(z) {
    const p = periodoDe(z), g = grupoDe(z), v = valenciaDe(z), ops = [{ id: 'c', texto: ubTxt(p, grupoAB(g)), correcta: true }], vistos = new Set([ops[0].texto]);
    const mas = (id, texto, error, siFuera) => { if (ops.length < 4 && !vistos.has(texto)) { vistos.add(texto); ops.push({ id, texto, error, siFuera }); } };
    if (v !== p && v <= 7) mas('cambio', ubTxt(v, grupoA(p)), 'QM-PERIODO-GRUPO', `Hallaste bien los números ${p} y ${v}, pero van al revés. El nivel más alto, el ${p}, dice en qué fila está; ${v === 1 ? 'el electrón de ese nivel dice' : `los ${v} electrones de ese nivel dicen`} en qué columna.`);
    if (g >= 13) mas('solo-p', ubTxt(p, grupoA(v - 2)), 'QM-SOLO-P', `Bien el periodo, pero contaste solo los p. El nivel ${p} tiene también sus dos electrones s, y todos los de ese nivel son de valencia: son ${v}, no ${v - 2}.`);
    else mas('grupo-b', ubTxt(p, `${g + 10} (${g === 1 ? 'IB' : 'IIB'})`), 'QM-GRUPO-B', 'Bien el periodo, pero el 10 se suma solo cuando la configuración termina en p, porque antes de esas columnas quedan las 10 columnas del medio. Esta termina en s: el grupo es su número de electrones s.');
    mas('anterior', ubTxt(p - 1, grupoAB(g)), 'QM-PERIODO-ANTERIOR', `Bien el grupo, pero el periodo es el nivel más alto que tiene electrones, el ${p}. El gas noble de los corchetes cierra la fila de arriba, y el elemento ya empezó a llenar el nivel siguiente.`);
    mas('siguiente', ubTxt(p + 1, grupoAB(g)), 'QM-PERIODO-CUENTA', `Bien el grupo, pero ningún electrón llega al nivel ${p + 1}. El nivel más alto que aparece en la configuración es el ${p}, y ese número es el periodo.`);
    return ops;
  }
  const cuentaValencia = z => { const u = partes(z).filter(([n]) => +n[0] === periodoDe(z)); return u.length > 1 ? [`${u.map(x => x[1]).join(' + ')} = `, Ee(valenciaDe(z))] : [Ee(valenciaDe(z))]; };
  const ecuacionUbicar = z => { const p = periodoDe(z), g = grupoDe(z), v = valenciaDe(z);
    return [Pe(`periodo ${p}`), SEP, ...(g >= 13 ? ['grupo = 10 + ', Ee(v), ' = ', Gr(grupoAB(g))] : ['grupo = ', Ee(v), ' → ', Gr(grupoAB(g))])]; };
  function casoUbicar(r) {
    const z = r.de(REP_AT);
    return {
      pregunta: ['El ', nom(z), ' (', Z, ` = ${z}) tiene la configuración ${confTxt(z)}. ¿En qué periodo y en qué grupo está?`],
      datos: [DU.periodo, DU.grupoA, DU.numeros, DU.gas(z)],
      opciones: opcionesUbicar(z),
      solucion: { texto: `El nivel más alto es el ${periodoDe(z)}, así que ese es el periodo. Ahí hay ${nE(valenciaDe(z))} (${ultimoNivelTxt(z)}), ${valenciaDe(z) === 1 ? 'el de valencia' : 'los de valencia'}, y ${grupoDe(z) >= 13 ? 'como termina en p, el grupo es 10 más' : 'como termina en s, ese número es el grupo'}.`, ecuacion: ecuacionUbicar(z) },
    };
  }
  function casoLewis(r) {
    const z = r.de(REP_AT.filter(x => grupoDe(x) >= 13)), p = periodoDe(z), g = grupoDe(z), v = valenciaDe(z);
    return {
      pregunta: `La configuración de un elemento termina en ${ultimoNivelTxt(z)}. ¿Cuántos puntos lleva su símbolo de Lewis?`,
      datos: [DU.lewis],
      opciones: opcionesN(v, [
        { id: 'solo-p', valor: v - 2, error: 'QM-SOLO-P', siFuera: `Contaste bien ${v - 2 === 1 ? 'el electrón p' : `los ${v - 2} electrones p`}, pero el nivel ${p} tiene también sus dos electrones s. Los puntos de Lewis cuentan todos los electrones del nivel más alto, los s y los p.` },
        { id: 'grupo', valor: g, error: 'QM-LEWIS-GRUPO', siFuera: `Ese es su grupo, bien hallado, pero los puntos son los electrones del nivel ${p}. En los grupos 13 a 18, esos electrones son 10 menos que el número del grupo, porque el 10 cuenta las columnas del medio.` },
        { id: 'nivel', valor: p === v ? NaN : p, error: 'QM-LEWIS-NIVEL', siFuera: `Mirar el nivel más alto es el camino, pero los puntos cuentan cuántos electrones hay en ese nivel, no qué número tiene. El ${p} dice el periodo; los puntos salen de sumar los exponentes de ${ultimoNivelTxt(z)}.` },
      ], x => `${x}`),
      solucion: { texto: `El símbolo lleva un punto por cada electrón del nivel ${p}, el más alto, contando los s y los p. Esos son los electrones de valencia, los que el átomo usa para unirse con otros.`, ecuacion: cuentaValencia(z), dibujo: lewis(z, 'X') },
    };
  }
  function casoZ(r) {
    const z = r.de(REP_AT), p = periodoDe(z), g = grupoDe(z), v = valenciaDe(z);
    return {
      pregunta: ['Un elemento está en el periodo ', `${p} y en el grupo ${ROM[g]} de la tabla periódica. ¿Cuál es su número atómico?`],
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.neutro],
      opciones: opcionesN(z, [
        { id: 'arriba', valor: arriba(z) || z - 8, error: 'QM-PERIODO-ANTERIOR', siFuera: arriba(z) ? `Bien el grupo, pero ese elemento llega solo hasta el nivel ${p - 1}: es el de arriba, en el periodo ${p - 1}. Para estar en el periodo ${p}, falta llenar un nivel más.`
          : `Restaste 8, como para subir una fila, pero el Z = ${z - 8} es el ${nom(z - 8)}, del periodo ${p - 1}, que no está en este grupo. Para estar en el periodo ${p}, el nivel más alto tiene que ser el ${p}.` },
        { id: 'abajo', valor: abajo(z), error: 'QM-PERIODO-CUENTA', siFuera: `Bien el grupo, pero ese elemento ya tiene electrones en el nivel ${p + 1}: es el de abajo, en el periodo ${p + 1}. El periodo ${p} pide que el nivel más alto sea el ${p}.` },
        { id: 'vecino', valor: g >= 13 && v > 3 ? z + 2 : z + 1, error: g >= 13 && v > 3 ? 'QM-SOLO-P' : 'QM-CUENTA-GRUPO', siFuera: g >= 13 && v > 3 ? `Bien el periodo, pero ${ROM[g]} no quiere decir ${v} electrones p: son ${v} entre los s y los p. Si pones ${v} en el p, sumas los dos s de más.` : 'Bien el periodo, pero ahí sobra un electrón en el nivel más alto, y con uno de más el elemento pasa a la columna siguiente. Cuenta de nuevo cuántos pide el grupo.' },
      ], x => `${x}`),
      solucion: { texto: `Su nivel más alto es el ${p}, con ${nE(v)}: ${confTxt(z)}. En el átomo neutro hay tantos electrones como protones, así que Z es la suma: los del gas noble más los que siguen.`, ecuacion: [`${NOBLES[p - 1]} + ${z - NOBLES[p - 1]} = `, Pz(z)] },
    };
  }
  function casoPesado(r) {
    const z = r.de(REP86), p = periodoDe(z);
    return {
      pregunta: ['¿En qué periodo y en qué grupo de la tabla periódica está el elemento de ', Z, ` = ${z}?`],
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.numeros],
      opciones: opcionesUbicar(z),
      solucion: { texto: `${confTxt(z)}: el nivel más alto es el ${p}, con ${nE(valenciaDe(z))}, así que está en el periodo ${p}.${partes(z).length > 2 ? ' Los electrones d y f van por dentro, en niveles más bajos, y no cuentan para el grupo.' : ''}`, ecuacion: ecuacionUbicar(z) },
    };
  }
  function casoFamilia2(r) {
    // Del aluminio al cloro: el de abajo está en el periodo 4, donde hay metales de transición con los mismos electrones tras el argón.
    const z = r.de([13, 15, 17]), b = abajo(z), g = grupoDe(z), otro = g >= 17 ? b - 2 : b + 1, fila = g >= 17 ? z - 1 : z + 1;
    return {
      pregunta: `¿Cuál de estas configuraciones es de un elemento de la misma familia que el ${nom(z)} (${confTxt(z)})?`,
      datos: [DU.grupoA, DU.gas(b), DU.gas(z)].filter((x, i, l) => l.indexOf(x) === i),
      opciones: [
        { id: 'c', texto: confTxt(b), correcta: true },
        { id: 'fila', texto: confTxt(fila), error: 'QM-FILA-COLUMNA', siFuera: 'Ese está en su mismo periodo, cierto, pero una familia es una columna, no una fila. Los de una familia tienen la misma cantidad de electrones en el último nivel, y este tiene otra.' },
        { id: 'cuenta', texto: confTxt(otro), error: 'QM-CUENTA-GRUPO', siFuera: `Buscar en el periodo siguiente es el camino, pero su último nivel tiene ${valenciaDe(otro)} electrones, no ${valenciaDe(z)}, y eso lo deja en otra columna. Suma los exponentes del nivel más alto para comparar.` },
        { id: 'd', texto: confTxt(NOBLES[periodoDe(b) - 1] + 2 + valenciaDe(z)), error: 'QM-D-VALENCIA', siFuera: `Tiene ${valenciaDe(z)} electrones d, como los de valencia del ${nom(z)}, cierto, pero los d van por dentro, en el nivel ${periodoDe(b) - 1}. Como termina en d, va en las columnas del medio y no en un grupo A.` },
      ],
      solucion: { texto: `El ${nom(z)} tiene ${valenciaDe(z)} electrones en su último nivel (${ultimoNivelTxt(z)}), y el elemento de abajo también: ${ultimoNivelTxt(b)}. Por eso están en la misma columna, aunque el de abajo tenga además 10 electrones d por dentro.`, ecuacion: [Gr(`grupo ${grupoAB(g)}`)] },
    };
  }

  // Ejemplos de la idea 2. Cuentas rehechas aparte (scratchpad, e5-quimica/cuentas-a.py): Na 3s¹ → periodo 3 · Cl 3s² 3p⁵
  // → 2 + 5 = 7 · Mg [Ne] 3s² → grupo 2 (IIA) · N 2s² 2p³ → 5 puntos · VIA → 16 · P (15): 1s² 2s² 2p⁶ 3s² 3p³ → periodo 3,
  // grupo 15 (VA) · 4s² 4p⁵ → periodo 4, grupo 17, Z = 18 + 2 + 10 + 5 = 35 · periodo 3, IIIA → 10 + 3 = 13 · He: 2 e⁻,
  // grupo 18 · 6 puntos en el periodo 3 → azufre, 16 · At (85): [Xe] 6s² 4f¹⁴ 5d¹⁰ 6p⁵ → periodo 6, grupo 17 · 3 niveles y 5
  // de valencia → 2 + 8 + 5 = 15 (errores 13, 33, 7, 23) · Se (34): [Ar] 4s² 3d¹⁰ 4p⁴ → periodo 4, grupo 16, 6 puntos ·
  // 3s² 3p⁴ y 4s² 3d¹⁰ 4p⁴: misma familia (VIA), periodos 3 y 4 · Sr (38): [Kr] 5s² → periodo 5, grupo 2.
  const EJEMPLOS_UBICACION = [
    { nivel: 1, titulo: 'El periodo del sodio',
      enunciado: 'El sodio de la sal tiene la configuración 1s² 2s² 2p⁶ 3s¹. ¿En qué periodo de la tabla periódica está?',
      datos: [DU.periodo],
      solucion: [{ texto: 'El nivel más alto que tiene electrones es el 3, por el 3s¹, y ese número es su periodo. Los niveles 1 y 2 están llenos por dentro; el sodio abre la fila 3 estrenando el nivel 3.', ecuacion: [Pe('periodo 3')] }],
      respuesta: [Pe('Periodo 3')] },
    { nivel: 1, titulo: 'Los de valencia del cloro',
      enunciado: 'La configuración del cloro termina en 3s² 3p⁵. ¿Cuántos electrones tiene en su nivel más alto?',
      datos: ['Electrones de valencia: los del nivel más alto'],
      solucion: [{ texto: 'En el nivel 3 hay electrones s y electrones p. Los dos están en el nivel de más afuera, así que los de valencia son la suma de los dos.', ecuacion: ['2 + 5 = ', Ee(7)] }],
      respuesta: [Ee('7 electrones'), ' de valencia'] },
    { nivel: 1, titulo: 'El grupo del magnesio',
      enunciado: 'El magnesio tiene la configuración [Ne] 3s². ¿En qué grupo de la tabla periódica está?',
      datos: [DU.grupoA, '[Ne]: los 10 electrones del neón'],
      solucion: [{ texto: 'En su nivel más alto, el 3, hay 2 electrones, así que el romano es II; como termina en s, la letra es A y el número del grupo es el mismo 2, sin sumar 10.', ecuacion: [Ee(2), ' → ', Gr('grupo 2 (IIA)')] }],
      respuesta: [Gr('Grupo 2 (IIA)')] },
    { nivel: 1, titulo: 'Los puntos del nitrógeno',
      enunciado: 'La configuración del nitrógeno termina en 2s² 2p³. ¿Cuántos puntos lleva su símbolo de Lewis?',
      datos: [DU.lewis],
      figura: lewis(7, 'N').datos.cargas && { pieza: 'quim-molecula', datos: { atomos: [{ id: 'a', t: 'N', x: 0, y: 0 }], escala: 40, alto: 120, alt: 'El símbolo del nitrógeno, todavía sin puntos.' }, estado: {} },
      solucion: [{ texto: 'Va un punto por cada electrón del nivel 2: los dos s y los tres p. El 1s² no se dibuja, porque está por dentro y no participa en las uniones.', ecuacion: ['2 + 3 = ', Ee(5)] }],
      respuesta: [Ee('5 puntos')] },
    { nivel: 1, titulo: 'Del romano al número',
      enunciado: 'Un examen dice que el oxígeno está en el grupo VIA. ¿Qué número de grupo, del 1 al 18, es ese?',
      datos: [DU.numeros],
      solucion: [{ texto: 'De IIIA a VIIIA, el número del grupo es 10 más que el romano, porque entre la columna 2 y la 13 quedan las 10 columnas del medio. VI es 6.', ecuacion: ['6 + 10 = ', Gr(16)] }],
      respuesta: [Gr('Grupo 16')] },
    { nivel: 2, titulo: 'Dónde está el fósforo',
      enunciado: 'El fósforo de las cerillas tiene Z = 15. ¿En qué periodo y en qué grupo está?',
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.numeros],
      solucion: [
        { texto: 'Reparto sus 15 electrones en el orden de llenado.', ecuacion: ['1s² 2s² 2p⁶ 3s² 3p³'] },
        { texto: 'El nivel más alto es el 3, con 2 + 3 = 5 electrones: el grupo es VA, que es la columna 10 + 5.', ecuacion: [Pe('periodo 3'), SEP, 'grupo = 10 + ', Ee(5), ' = ', Gr('15 (VA)')] },
      ],
      respuesta: [Pe('Periodo 3'), ', ', Gr('grupo 15 (VA)')] },
    { nivel: 2, titulo: 'De la terminación al elemento',
      enunciado: 'La configuración de un elemento es [Ar] 4s² 3d¹⁰ 4p⁵. ¿Cuál es su número atómico y en qué grupo está?',
      datos: [DU.grupoA, DU.numeros, '[Ar]: los 18 electrones del argón'],
      solucion: [
        { texto: 'Sumo todos sus electrones: los del argón y los que siguen.', ecuacion: ['18 + 2 + 10 + 5 = ', Pz(35)] },
        { texto: 'En el nivel 4 hay 2 + 5 = 7 electrones. Los 3d¹⁰ no cuentan, porque son del nivel 3.', ecuacion: ['grupo = 10 + ', Ee(7), ' = ', Gr('17 (VIIA)')] },
      ],
      respuesta: [Z, ' = ', Pz(35), ', ', Gr('grupo 17 (VIIA)'), ': el bromo'] },
    { nivel: 2, titulo: 'Del lugar al número atómico',
      enunciado: 'Un elemento está en el periodo 3 y en el grupo IIIA. ¿Cuál es su número atómico?',
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.neutro],
      solucion: [
        { texto: 'Periodo 3 y grupo IIIA quieren decir tres electrones en el nivel 3, con los niveles 1 y 2 llenos.', ecuacion: ['1s² 2s² 2p⁶ 3s² 3p¹'] },
        { texto: 'En el átomo neutro, Z es el total de electrones: sumo los exponentes.', ecuacion: ['2 + 2 + 6 + 2 + 1 = ', Pz(13)] },
      ],
      respuesta: [Z, ' = ', Pz(13), ': el aluminio'] },
    { nivel: 2, titulo: 'El helio, la excepción',
      enunciado: 'El helio de los globos tiene la configuración 1s². ¿Cuántos puntos lleva su símbolo de Lewis y por qué no está en el grupo IIA?',
      datos: [DU.lewis, 'Con 2 electrones, el nivel 1 ya está lleno', 'Gases nobles: grupo 18 (VIIIA); casi no reaccionan'],
      solucion: [
        { texto: 'Tiene 2 electrones en su nivel más alto: dos puntos.', ecuacion: [Ee('2 puntos')] },
        { texto: 'Pero con esos 2 su nivel está lleno y casi no reacciona: se porta como un gas noble y va con ellos.', ecuacion: [Gr('grupo 18 (VIIIA)')] },
      ],
      respuesta: [Ee('2 puntos'), '; va en el ', Gr('grupo 18'), ' por su nivel lleno'] },
    { nivel: 2, titulo: 'Seis puntos en el periodo 3',
      enunciado: 'El símbolo de Lewis de un elemento del periodo 3 lleva 6 puntos. ¿En qué grupo está y cuál es su número atómico?',
      datos: [DU.lewis, DU.grupoA, DU.numeros, DU.llenado, DU.caben],
      figura: lewis(16, 'X'),
      solucion: [
        { texto: 'Seis puntos son 6 electrones en el nivel 3, así que el grupo es VIA, la columna 10 + 6.', ecuacion: ['grupo = 10 + ', Ee(6), ' = ', Gr('16 (VIA)')] },
        { texto: 'Su configuración llena los niveles 1 y 2 y pone 6 electrones en el nivel 3.', ecuacion: ['1s² 2s² 2p⁶ 3s² 3p⁴', SEP, '2 + 8 + 6 = ', Pz(16)] },
      ],
      respuesta: [Gr('Grupo 16 (VIA)'), ', ', Z, ' = ', Pz(16), ': el azufre'] },
    { nivel: 3, titulo: 'Un halógeno pesado',
      enunciado: 'El astato tiene Z = 85 y su configuración es [Xe] 6s² 4f¹⁴ 5d¹⁰ 6p⁵. ¿En qué periodo y en qué grupo está?',
      alternativas: ['Periodo 5, grupo 17 (VIIA)', 'Periodo 6, grupo 15 (VA)', 'Periodo 6, grupo 17 (VIIA)', 'Periodo 7, grupo 6 (VIB)', 'Periodo 4, grupo 17 (VIIA)'],
      datos: [DU.periodo, DU.grupoA, DU.numeros, '[Xe]: los 54 electrones del xenón'],
      solucion: [
        { texto: 'El nivel más alto que tiene electrones es el 6; el 4f y el 5d son de niveles de más adentro.', ecuacion: [Pe('periodo 6')] },
        { texto: 'En el nivel 6 hay 2 + 5 = 7 electrones, así que el grupo es VIIA.', ecuacion: ['grupo = 10 + ', Ee(7), ' = ', Gr(17)] },
        { texto: ['La ', letra('A'), ' toma el periodo del 5d y la ', letra('E'), ', el del 4f, pero esos subniveles van por dentro. La ', letra('B'), ' cuenta solo los 6p y olvida los dos 6s.'] },
        { texto: ['La ', letra('D'), ' intercambia los dos números: usa los 7 de valencia como periodo y el nivel 6 como grupo.'] },
      ],
      respuesta: [letra('C'), ', ', Pe('periodo 6'), ', ', Gr('grupo 17 (VIIA)')] },
    { nivel: 3, titulo: 'Tres niveles y cinco de valencia',
      enunciado: 'Un átomo neutro tiene electrones en tres niveles y 5 electrones de valencia. ¿Cuál es su número atómico?',
      alternativas: ['13', '33', '7', '23', '15'],
      datos: [DU.llenado, DU.caben, 'Electrones de valencia: los del nivel más alto'],
      solucion: [
        { texto: 'Con tres niveles, el más alto es el 3, y con 5 electrones en él, la configuración termina en 3s² 3p³.', ecuacion: ['1s² 2s² 2p⁶ 3s² 3p³'] },
        { texto: 'Sumo los electrones de los tres niveles.', ecuacion: ['2 + 8 + 5 = ', Pz(15)] },
        { texto: ['La ', letra('A'), ' pone 3 electrones en el nivel 3 (2 + 8 + 3), pero el enunciado pide 5. La ', letra('C'), ' usa solo dos niveles: 2 + 5 es el nitrógeno, de la fila de arriba.'] },
        { texto: ['La ', letra('B'), ' llega al nivel 4: es el elemento de abajo, 15 + 18. La ', letra('D'), ' pone los 5 electrones en un d (18 + 5), pero ese elemento tiene cuatro niveles y solo 2 electrones en el más alto.'] },
      ],
      respuesta: [letra('E'), ', ', Z, ' = ', Pz(15), ': el fósforo'] },
    { nivel: 3, titulo: 'El selenio, completo',
      enunciado: 'Para el selenio (Z = 34), ¿qué afirmación es correcta?',
      alternativas: ['Está en el periodo 4 y su símbolo de Lewis lleva 6 puntos.', 'Está en el periodo 3, porque termina en 3d¹⁰.', 'Está en el grupo IVA, porque termina en 4p⁴.', 'Su símbolo de Lewis lleva 16 puntos.', 'Tiene 4 electrones de valencia.'],
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.lewis],
      solucion: [
        { texto: 'Reparto sus 34 electrones en el orden de llenado.', ecuacion: ['[Ar] 4s² 3d¹⁰ 4p⁴'] },
        { texto: 'El nivel más alto es el 4, con 2 + 4 = 6 electrones: el grupo es VIA y el símbolo lleva 6 puntos.', ecuacion: [Pe('periodo 4'), SEP, Ee(6), ' → ', Gr('grupo 16 (VIA)')] },
        { texto: ['La ', letra('B'), ' toma el periodo del 3d, que va por dentro. La ', letra('C'), ' y la ', letra('E'), ' cuentan solo los 4p y olvidan los dos 4s.'] },
        { texto: ['La ', letra('D'), ' pone tantos puntos como el número del grupo, 16, pero los puntos son solo los 6 de valencia: el 10 de más cuenta columnas, no electrones.'] },
      ],
      respuesta: [letra('A'), ', ', Pe('periodo 4'), ' y ', Ee('6 puntos')] },
    { nivel: 3, titulo: 'Dos terminaciones',
      enunciado: 'El elemento X termina su configuración en 3s² 3p⁴ y el elemento Q, en 4s² 3d¹⁰ 4p⁴. ¿Qué afirmación es correcta?',
      alternativas: ['Están en el mismo periodo.', 'Q tiene 16 electrones de valencia.', 'X está en el grupo IVA.', 'Están en el mismo grupo, en periodos seguidos.', 'Q está en el grupo VIB, porque tiene electrones d.'],
      datos: [DU.periodo, DU.grupoA, DU.numeros, 'Electrones de valencia: los del nivel más alto'],
      solucion: [
        { texto: 'El nivel más alto de X es el 3, con 2 + 4 = 6 electrones; el de Q es el 4, también con 2 + 4 = 6.', ecuacion: [Pe('periodos 3 y 4'), SEP, Ee(6), ' en los dos → ', Gr('grupo 16 (VIA)')] },
        { texto: ['La ', letra('A'), ' los pone en una misma fila, pero sus niveles más altos son el 3 y el 4. La ', letra('B'), ' suma los 3d¹⁰, que van por dentro, en el nivel 3.'] },
        { texto: ['La ', letra('C'), ' cuenta solo los 3p y olvida los dos 3s. La ', letra('E'), ' cree que tener electrones d lo vuelve grupo B, pero Q termina en p, así que está en un grupo A.'] },
      ],
      respuesta: [letra('D'), ', los dos en el ', Gr('grupo 16 (VIA)')] },
    { nivel: 3, titulo: 'El estroncio de los fuegos',
      enunciado: 'El estroncio da el rojo de los fuegos artificiales. Tiene Z = 38. ¿En qué periodo y en qué grupo está?',
      alternativas: ['Periodo 4, grupo 2 (IIA)', 'Periodo 5, grupo 2 (IIA)', 'Periodo 5, grupo 12 (IIB)', 'Periodo 2, grupo 15 (VA)', 'Periodo 5, grupo 1 (IA)'],
      datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA],
      solucion: [
        { texto: 'Reparto sus 38 electrones: después del 4p, que cierra en el kriptón, viene el 5s.', ecuacion: ['[Kr] 5s²', SEP, '36 + 2 = ', Pz(38)] },
        { texto: 'El nivel más alto es el 5, con 2 electrones, y como termina en s, el grupo es IIA.', ecuacion: [Pe('periodo 5'), SEP, Ee(2), ' → ', Gr('grupo 2 (IIA)')] },
        { texto: ['La ', letra('A'), ' toma el periodo del kriptón, el gas noble de los corchetes. La ', letra('C'), ' suma 10, aunque la configuración termina en s y no llega a las columnas del medio.'] },
        { texto: ['La ', letra('D'), ' intercambia los números: usa los 2 electrones como periodo y el nivel 5 como grupo. La ', letra('E'), ' cuenta un solo electrón, pero el 5s² tiene dos.'] },
      ],
      respuesta: [letra('B'), ', ', Pe('periodo 5'), ', ', Gr('grupo 2 (IIA)')] },
  ];

  // «En el mundo» de la idea 2 (29 nov; docs/teoria.md, 4k): las baterías de sodio. El litio de la batería suelta su único
  // electrón de valencia; el sodio, con la configuración terminada en 3s¹, también tiene uno y va en el mismo grupo IA, así
  // que puede hacer el mismo trabajo. Fuentes: CATL presentó en abril de 2025 su marca Naxtra de baterías de sodio para
  // autos (SCMP; S&P Global Mobility); abundancia del sodio y del litio en la corteza: USGS. La pregunta pasa al potasio,
  // que también se ensaya en baterías (baterías de ion potasio: revisiones en Chemical Reviews). Sin números de Predice.
  const SVG_LITIO_SODIO = (() => {
    const caja = (x, s, conf, per) => `<rect x="${x}" y="40" width="130" height="150" rx="12" fill="none" stroke="currentColor" stroke-width="2.5"/>
    <text x="${x + 65}" y="118" text-anchor="middle" font-size="44" font-weight="800" fill="currentColor">${s}</text>
    <circle cx="${x + 65}" cy="66" r="7" style="fill:var(--c-f)"/>
    <text x="${x + 65}" y="160" text-anchor="middle" font-size="17" fill="currentColor">${conf}</text>
    <text x="${x + 65}" y="216" text-anchor="middle" font-size="17" font-weight="700" style="fill:var(--c-i)">${per}</text>`;
    return `<svg viewBox="0 0 320 250" width="320" height="250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <text x="160" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">Un punto de Lewis cada uno</text>
    ${caja(20, 'Li', '1s² 2s¹', 'periodo 2')}${caja(170, 'Na', '[Ne] 3s¹', 'periodo 3')}
    <text x="160" y="242" text-anchor="middle" font-size="15" style="fill:var(--c-h)">los dos en el grupo IA</text>
  </svg>`;
  })();
  // Revisión del Escribidor Escribano (28 nov): «el sodio sale de la sal común» pasó a «el mismo de la sal común» (el sodio
  // de las baterías se obtiene sobre todo de carbonato de sodio, no necesariamente de la sal), y la opción «Está en el
  // grupo IVA» no respondía a «¿por qué podría hacer el mismo trabajo?»: ahora es el error de creer que un nivel más da
  // más electrones de valencia, con el mismo código.
  const MUNDO_UBICACION = {
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): la batería del celular es de ion-litio, no de litio
    // metálico: el litio viaja como Li⁺ entre los electrodos y por el circuito pasa un electrón por cada ion (Argonne).
    // Las baterías de sodio de CATL no ponen sal en la misma celda: son otra batería, de ion-sodio.
    hecho: 'El sodio de la sal también sirve para baterías',
    parrafos: [
      'En la batería de ion-litio del celular, el litio viaja como ion Li⁺ de un lado al otro, y por el circuito pasa un electrón por cada ion. En 2025, la empresa china CATL presentó baterías de ion-sodio para autos eléctricos, porque el sodio, el mismo de la sal común, abunda mucho más que el litio.',
      ['El sodio puede hacer el trabajo del litio porque su configuración termina igual, con un electrón en el nivel más alto:',
        { linea: ['Li: 1s² ', Ee('2s¹'), SEP, 'Na: [Ne] ', Ee('3s¹')] },
        'Los dos tienen un electrón de valencia y un solo punto de Lewis, así que van en el grupo IA y los dos forman un ion +1. El sodio está un periodo más abajo porque tiene un nivel más.'],
    ],
    figura: { svg: SVG_LITIO_SODIO, alt: 'Las casillas del litio (1s² 2s¹, periodo 2) y del sodio ([Ne] 3s¹, periodo 3), cada una con un solo punto de Lewis arriba; abajo dice que los dos van en el grupo IA.' },
    pregunta: {
      texto: 'También se ensayan baterías de potasio, cuya configuración es [Ar] 4s¹. ¿Por qué el potasio podría hacer el mismo trabajo que el litio?',
      opciones: [
        { id: 'c', texto: 'Tiene un solo electrón de valencia, como el litio', correcta: true },
        { id: 'todos', texto: 'Tiene 19 electrones, y todos le sirven para unirse', error: 'QM-TODOS-VALENCIA',
          siFuera: 'Es cierto que el potasio tiene 19 electrones, pero 18 son los del argón, en niveles de adentro. Solo el 4s¹ está en el nivel más alto, y ese único electrón es el que suelta, como el litio.' },
        { id: 'nivel', texto: 'Tiene un nivel más que el sodio, así que suelta más electrones', error: 'QM-NIVEL-GRUPO',
          siFuera: 'Es cierto que el potasio tiene un nivel más que el sodio, y por eso va un periodo más abajo. Pero en su nivel más alto tiene un solo electrón, el 4s¹, el único que suelta, como el litio.' },
      ],
      porque: 'En la batería, el litio viaja como Li⁺, sin su único electrón de valencia. El potasio, [Ar] 4s¹, también tiene uno solo en su nivel más alto: forma K⁺ y va en el grupo IA.',
    },
    fuente: 'Baterías de ion-litio: Argonne National Laboratory; baterías de sodio Naxtra: CATL (21 de abril de 2025); abundancias: USGS.',
  };
  const yodo = 53;
  const ubicacion = {
    id: 'ubicacion-lewis',
    titulo: 'Ubicación y notación de Lewis',
    pregunta: '¿Cómo se sabe dónde va un elemento con solo su configuración?',
    temas: ['Ubicación de un elemento', 'Notación de Lewis'],
    pieza: 'quim-tira',
    aprendizaje: 'El periodo es el nivel más alto con electrones. En los grupos A, sus electrones dan el grupo y los puntos de Lewis.',
    actividad: 'Recorrer los primeros 20 elementos y comparar su configuración con su fila y su columna.',
    lee: {
      tarjetas: [
        { titulo: 'La sal yodada', texto: 'La sal de la cocina lleva un poco de yodo, el elemento de Z = 53. ¿En qué fila y en qué columna de la tabla está? No hace falta buscarlo: su configuración electrónica lo dice.',
          pieza: 'quim-tira', dibujo: OBJ([{ que: 'sal', Z: yodo, nombre: 'yodo' }]) },
        { titulo: 'Lo que ya sabes', texto: 'En Estructura atómica viste que los electrones llenan los subniveles en orden (1s, 2s, 2p, 3s…). El nivel con el mayor número n que tiene electrones es la capa de valencia: es la de más afuera, y sus electrones, los electrones de valencia, son los que el átomo usa para unirse con otros.',
          ecuacion: ['S: 1s² 2s² 2p⁶ 3s² 3p⁴ = [Ne] 3s² 3p⁴'] },
        { titulo: 'Dos maneras de nombrar un grupo', texto: 'La tabla numera las columnas del 1 al 18. El examen usa además romanos con letra: IA y IIA son las columnas 1 y 2; de IIIA a VIIIA, las columnas 13 a 18. Los elementos de esos grupos A se llaman representativos. Las columnas 3 a 12 son grupos B y llegan en la idea siguiente.' },
        { titulo: 'Qué mirar', texto: 'En el juego eliges un elemento y abajo sale su configuración. Compara el nivel más alto con la fila marcada, y los electrones de ese nivel con la columna.' },
      ],
    },
    ejemplos: EJEMPLOS_UBICACION,
    juega: {
      pieza: 'quim-tira',
      consigna: 'Elige un elemento y abajo aparece su configuración. En la tabla, la fila marcada es su periodo y la columna marcada, su grupo.',
      mision: {
        texto: 'Encuentra el elemento del periodo 3 que tiene 6 electrones en su nivel más alto.',
        logrado: v => periodoDe(v.z) === 3 && valenciaDe(v.z) === 6,
        bien: 'Es el azufre: tiene 2 + 4 electrones en el nivel 3. Mira su fila y columna.',
      },
      voz: 'Compara el último nivel con la fila marcada.',
      leyenda: [
        { s: Z, t: 'número atómico: los electrones del átomo neutro' },
        { s: Ee('e⁻'), t: 'electrones del nivel más alto (de valencia)' },
        { s: '[He], [Ne], [Ar]', t: 'los electrones del helio, del neón, del argón' },
        { s: 'IA … VIIIA', t: 'el grupo, como lo escribe el examen' },
      ],
      controles: [{ id: 'z', etiqueta: 'Elemento (Z)', color: 'c-o', min: 1, max: 20, paso: 1, inicio: 11, decimales: 0 }],
      dibujo: v => TABLA0({ periodos: 4, hasta: 20, resaltar: [{ Z: v.z }], fila: { periodo: periodoDe(v.z), color: 'i' }, columna: { grupo: grupoDe(v.z), color: 'h' }, rotulo: `${S118[v.z - 1]}: ${confTxt(v.z)}` }),
      lectura: v => {
        const p = periodoDe(v.z), g = grupoDe(v.z), val = valenciaDe(v.z);
        if (v.z === 2) return ['Helio: ', Ee('2 e⁻'), ', pero va con los gases nobles: ', Gr('grupo 18 (VIIIA)'), '.'];
        return [`Nivel más alto: ${p}, con `, Ee(`${val} e⁻`), ': ', Pe(`periodo ${p}`), ', ', Gr(`grupo ${grupoAB(g)}`), '.'];
      },
      minimo: 4,
    },
    predice: {
      pieza: 'quim-tira',
      pregunta: ['El yodo de la sal yodada tiene ', Z, ' = 53 y su configuración es [Kr] 5s² 4d¹⁰ 5p⁵. ¿En qué periodo está y cuántos electrones de valencia tiene?'],
      datos: ['[Kr]: los 36 electrones del kriptón', 'Kriptón: periodo 4'],
      voz: 'Mira qué electrones están en el nivel más alto.',
      opciones: [
        { id: 'c', texto: 'Periodo 5, con 7 electrones de valencia', correcta: true },
        { id: 'anterior', texto: 'Periodo 4, con 7 electrones de valencia', error: 'QM-PERIODO-ANTERIOR', siFuera: 'Bien los 7 de valencia, pero el periodo 4 es el del kriptón, el gas noble de los corchetes. El yodo ya puso electrones en el nivel 5, así que está una fila más abajo.' },
        { id: 'solo-p', texto: 'Periodo 5, con 5 electrones de valencia', error: 'QM-SOLO-P', siFuera: 'Contaste bien los cinco 5p, pero el nivel 5 tiene también los dos 5s. Los de valencia son todos los del nivel más alto, los s y los p juntos.' },
        { id: 'con-d', texto: 'Periodo 5, con 17 electrones de valencia', error: 'QM-D-VALENCIA', siFuera: 'Bien el periodo, pero los 4d¹⁰ son del nivel 4, que quedó por dentro del nivel 5. Se escriben al final porque se llenan tarde, pero no son de valencia.' },
      ],
      dibujo: OBJ([{ que: 'sal', Z: yodo, nombre: 'yodo' }], { rotulo: '[Kr] 5s² 4d¹⁰ 5p⁵' }),
      revelar: TABLA0({ periodos: 5, resaltar: [{ Z: yodo }], fila: { periodo: 5, color: 'i' }, columna: { grupo: 17, color: 'h' }, rotulo: 'I: [Kr] 5s² 4d¹⁰ 5p⁵' }),
      coincide: 'Coincide: el nivel más alto es el 5, y en él hay 2 + 5 = 7 electrones. Los 4d¹⁰ son del nivel 4.',
      noCoincide: 'El nivel más alto es el 5: periodo 5. En él hay 2 + 5 = 7 electrones; los 4d¹⁰ son del nivel 4 y no cuentan.',
    },
    mira: {
      pieza: 'quim-tira',
      datos: { simbolos: SIMBOLOS118, marcas: {}, vista: 'tabla', periodos: 5, resaltar: [{ Z: yodo, desde: 1 }, { Z: 2, desde: 6 }], fila: { periodo: 5, color: 'i', desde: 1 }, columna: { grupo: 17, color: 'h', desde: 3 },
        rotulo: 'I: [Kr] 5s² 4d¹⁰ 5p⁵' },
      voz: 'Sigamos al yodo, del nivel más alto a su lugar.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El nivel más alto del yodo es el 5. Cada periodo empieza a llenar un nivel nuevo, así que el 5 es su periodo.', ecuacion: ['5s² … 5p⁵', SEP, Pe('periodo 5')] },
        { estado: { corte: 2 }, texto: 'En el nivel 5 hay 2 electrones s y 5 electrones p. Son los de más afuera, los de valencia, y se suman.', ecuacion: ['2 + 5 = ', Ee(7)] },
        { estado: { corte: 3 }, texto: 'Siete electrones dan el romano VII y, como termina en p, el grupo es VIIA. En números es la columna 10 + 7, porque antes quedan las 10 columnas del medio.', ecuacion: ['grupo = 10 + ', Ee(7), ' = ', Gr('17 (VIIA)')] },
        { estado: { corte: 4 }, texto: 'Los 4d¹⁰ no cuentan: aunque se llenan después del 5s, son del nivel 4, que quedó por dentro del nivel 5.', ecuacion: ['4d¹⁰: nivel 4'] },
        { estado: { corte: 5 }, texto: 'El símbolo de Lewis del yodo lleva un punto por cada electrón de valencia: muestra de un vistazo los electrones que usa para unirse.', ecuacion: [Ee('7 puntos'), ' alrededor de I'] },
        { estado: { corte: 6 }, texto: 'El helio es la excepción: tiene 2 electrones de valencia, pero con ellos su nivel 1 ya está lleno y casi no reacciona. Por eso va en el grupo 18, con los gases nobles.', ecuacion: ['He: 1s²', SEP, Gr('grupo 18 (VIIIA)')] },
      ],
    },
    regla: {
      texto: 'El periodo es el número del nivel más alto que tiene electrones, porque cada fila empieza a llenar un nivel nuevo. En los grupos A, los electrones de ese nivel, que son los de valencia, dan el número romano del grupo y los puntos de Lewis: el cloro, 3s² 3p⁵, tiene 7 y está en el VIIA.',
      ecuacion: [Pe('periodo'), ' = mayor n', SEP, { llave: [Gr('grupo'), ' = ', Ee('e⁻ de valencia')], nota: 'termina en s: IA, IIA' }, SEP, { llave: [Gr('grupo'), ' = 10 + ', Ee('e⁻ de valencia')], nota: 'termina en p: IIIA a VIIIA' }],
      condicion: 'el elemento es representativo, es decir, su configuración termina en s o en p; si termina en d, el grupo se cuenta de otro modo, y el helio, aunque termina en s, va en el grupo 18.',
      voz: 'Primero el nivel más alto; después, cuenta.',
      dibujo: lewis(16),
    },
    mundo: MUNDO_UBICACION,
    resuelve: {
      pieza: 'quim-tira',
      generar(s) {
        const z = azar(s + 900).de(RES_UBICA), p = periodoDe(z), g = grupoDe(z), v = valenciaDe(z);
        return {
          enunciado: ['Un elemento tiene ', Z, ` = ${z}. ¿En qué periodo y grupo está, y cuántos puntos lleva su símbolo de Lewis?`],
          datos: [DU.llenado, DU.caben, DU.periodo, DU.grupoA, DU.numeros, DU.lewis],
          dibujo: TABLA0({ periodos: 4 }),
          pasos: [
            { tipo: 'pide', texto: 'Piden tres cosas: el periodo, el grupo y los puntos del símbolo de Lewis. Las tres salen de la configuración, así que primero hay que escribirla.' },
            { tipo: 'datos', texto: `El átomo neutro tiene tantos electrones como protones: ${z}. Los reparto en el orden de llenado, sin pasar de lo que cabe en cada subnivel.`, ecuacion: [confTxt(z).replace(/^\[\w+\] /, z > 18 ? '1s² 2s² 2p⁶ 3s² 3p⁶ ' : z > 10 ? '1s² 2s² 2p⁶ ' : '1s² ')] },
            { tipo: 'regla', texto: 'El número del nivel más alto es el periodo, y los electrones de ese nivel, los de valencia, dan el romano del grupo A y los puntos de Lewis. Los de niveles más bajos no cuentan.' },
            { tipo: 'cuentas', texto: `El nivel más alto es el ${p}, con ${ultimoNivelTxt(z)}. Como termina en p, el número del grupo es 10 más que sus electrones: antes de los grupos 13 a 18 quedan las 10 columnas del medio.`,
              ecuacion: [...cuentaValencia(z), SEP, ...ecuacionUbicar(z)],
              dibujo: TABLA0({ periodos: 4, resaltar: [{ Z: z }], fila: { periodo: p, color: 'i' }, columna: { grupo: g, color: 'h' } }) },
            { tipo: 'sentido', texto: `Es el ${nom(z)}. Para comprobar, los exponentes suman ${z}, que es su Z. Sus ${v} puntos son los electrones del nivel ${p}, y por eso está en el grupo ${ROM[g]}.` },
          ],
          respuesta: [Pe(`Periodo ${p}`), ', ', Gr(`grupo ${grupoAB(g)}`), '; ', Ee(`${v} puntos`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-tira',
      voz: 'Busca el nivel más alto y cuenta sus electrones.',
      generar(sem) {
        const r = azar(sem * 101 + 23), tipo = sem % 5;
        return [casoUbicar, casoLewis, casoZ, casoPesado, casoFamilia2][tipo](r);
      },
    },
  };

  // ---------- Idea 3 (nueva, 19 nov): bloques y metales de transición ----------
  // Propuesta §3 a §6, idea A3. Objeto de la primera pantalla: un clavo de hierro, un cable de cobre y un anillo de plata
  // (quim-tira, de prueba). No se afirma de qué es ninguna moneda (no hay fuente).
  // Cambia: el metal del periodo 4 (del escandio al cinc) · Permanece: los grupos 3 a 12 abiertos, con su romano · Progresa:
  // de la configuración al grupo, sumando los ns y los (n − 1)d · Se reserva: el periodo 5 (la plata es lo que se predice)
  // · Debe verse: que el periodo es el nivel de afuera, aunque el d se llene después.
  // Errores (hipótesis; el primero es la trampa que anota San Marcos 2024-I): QM-PERIODO-D (toma el periodo del d),
  // QM-GRUPO-SOLO-D, QM-GRUPO-SOLO-S (cuenta solo los d o solo los s), QM-GRUPO-A-B (suma 10 o le pone la letra A),
  // QM-BLOQUE-AFUERA (el bloque por el nivel de afuera), QM-BLOQUE-P, QM-BLOQUE-F, QM-TRANSICION-INTERNA (llama transición
  // interna a un metal del bloque d; San Marcos 2025-I), QM-PERIODO-CUENTA y QM-VF-*.
  const TRANS = (o, estado) => ({ pieza: 'quim-tira', datos: Object.assign({ vista: 'transicion', simbolos: SIMBOLOS118, marcas: {} }, o), estado: estado || {} });
  const sd = z => { const p = periodoDe(z), x = partes(z); return { p, s: (x.find(([n]) => n === `${p}s`) || [0, 0])[1], d: (x.find(([n]) => n === `${p - 1}d`) || [0, 0])[1] }; };
  const grupoD = z => { const { s, d } = sd(z); return s + d; };
  const losDel = (k, sub) => (k === 1 ? `el electrón del ${sub}` : `los ${k} del ${sub}`);
  const EXCEPCION = [24, 29, 47, 79];
  const elNom = z => `${z === 47 ? 'la' : 'el'} ${nom(z)}`;                        // la plata; los demás metales, con «el»
  const excepcionTxt = z => { const p = periodoDe(z); return `es una excepción: un electrón del ${p}s pasó al ${p - 1}d`; };
  const DB = {
    bloque: 'Bloque: el subnivel (s, p, d o f) donde cae el último electrón',
    grupoB: ['Bloque d: grupo = electrones ns + electrones (n − 1)d'],
    romanos: 'Grupos B: 3 a 7 son IIIB a VIIB; 8, 9 y 10, VIIIB; 11, IB; 12, IIB',
    interna: 'Transición interna: los elementos del bloque f',
  };
  function opcionesD(z) {
    const { p, s, d } = sd(z), g = s + d, ops = [{ id: 'c', texto: ubTxt(p, grupoAB(g)), correcta: true }], vistos = new Set([ops[0].texto]);
    const mas = (id, texto, error, siFuera) => { if (ops.length < 4 && !vistos.has(texto)) { vistos.add(texto); ops.push({ id, texto, error, siFuera }); } };
    mas('periodo-d', ubTxt(p - 1, grupoAB(g)), 'QM-PERIODO-D', `Bien el grupo, pero el periodo es el nivel más alto, el ${p}. El ${p - 1}d se escribe al final porque se llena después del ${p}s, pero es del nivel ${p - 1}, que va por dentro.`);
    mas('solo-d', ubTxt(p, grupoAB(d)), 'QM-GRUPO-SOLO-D', `Contaste bien ${d === 1 ? 'el electrón d' : `los ${d} electrones d`}, pero en el bloque d el grupo también cuenta ${s === 1 ? 'el electrón' : 'los dos electrones'} del ${p}s, el nivel de afuera. Sin ${s === 1 ? 'él' : 'ellos'}, te quedas ${s === 1 ? 'una columna' : 'dos columnas'} a la izquierda.`);
    mas('solo-s', ubTxt(p, grupoAB(s)), 'QM-GRUPO-SOLO-S', 'Así sería si la configuración terminara en s, como la del calcio. Pero termina en d, y en el bloque d el grupo suma los electrones s del nivel de afuera y también los d.');
    if (g <= 8 || g >= 11) mas('a-b', ubTxt(p, g <= 8 ? `${g + 10} (${ROM[g + 10]})` : `${g - 10} (${ROM[g - 10]})`), 'QM-GRUPO-A-B', 'Bien el periodo, pero como termina en d, está en un grupo B, y su número es justo la suma de los s y los d. El 10 se suma solo en los grupos A que terminan en p.');
    return ops;
  }
  const ecuacionD = z => { const { p, s, d } = sd(z); return [Pe(`periodo ${p}`), SEP, 'grupo = ', Ee(s), ' + ', Ee(d), ' = ', Gr(grupoAB(s + d))]; };
  // Sin los de «Así se resuelve» (21, 24, 29, 39 y 47): el oro queda como la excepción de «Ahora tú».
  const Z_D = [22, 23, 25, 26, 27, 28, 30, 40, 48, 79, 80];
  function casoUbicarD(r) {
    const z = r.de(Z_D), { p, s, d } = sd(z);
    return {
      pregunta: ['El ', nom(z), ' (', Z, ` = ${z}) tiene la configuración ${EXCEPCION.includes(z) ? `real ${confTxt(z)} (${excepcionTxt(z)})` : confTxt(z)}. ¿En qué periodo y en qué grupo está?`],
      datos: [DU.periodo, DB.grupoB, DB.romanos, DU.gas(z)],
      opciones: opcionesD(z),
      solucion: { texto: `El nivel más alto es el ${p}, así que ese es el periodo, aunque el ${p - 1}d se llene después. Como termina en d, el grupo suma ${losDel(s, `${p}s`)} y ${losDel(d, `${p - 1}d`)}.`, ecuacion: ecuacionD(z) },
    };
  }
  // [Z, bloque]: la terminación dice el bloque.
  const Z_BLOQUE = [[11, 's'], [20, 's'], [38, 's'], [13, 'p'], [16, 'p'], [35, 'p'], [53, 'p'], [22, 'd'], [26, 'd'], [28, 'd'], [30, 'd'], [40, 'd']];
  function casoBloque(r) {
    const [z, b] = r.de(Z_BLOQUE), p = periodoDe(z), ult = partes(z).slice(-1)[0][0];
    const NO = {
      s: ['QM-BLOQUE-AFUERA', b === 'd' ? `El ${p}s es su nivel de afuera, cierto, pero el bloque no lo da el nivel de afuera. Lo da el último subnivel que se llenó, y ese es el ${ult}.` : `Tiene electrones s, cierto, pero el bloque lo da el último subnivel que se llenó, no el primero. Ese último es el ${ult}.`],
      p: ['QM-BLOQUE-P', `Así sería si su último electrón cayera en un p, como el del cloro, que termina en 3p⁵. Este cayó en el ${ult}, y la letra de ese subnivel es la del bloque.`],
      d: ['QM-BLOQUE-D', b === 'p' && p >= 4 ? `Tiene electrones d por dentro, cierto, pero después de ellos se llenó el ${ult}. El bloque lo da el último subnivel que se llenó, no uno de en medio.` : `Así sería si su último electrón cayera en un d, como el del hierro, que termina en 3d⁶. Este cayó en el ${ult}, y la letra de ese subnivel es la del bloque.`],
      f: ['QM-BLOQUE-F', `Así sería si su último electrón cayera en un f; esos elementos van en las dos filas de abajo. Este cayó en el ${ult}, y la letra de ese subnivel es la del bloque.`],
    };
    return {
      pregunta: `La configuración de un elemento es ${confTxt(z)}. ¿A qué bloque de la tabla periódica pertenece?`,
      datos: [DB.bloque, DU.llenado, DU.gas(z)],
      opciones: ['s', 'p', 'd', 'f'].map(k => (k === b ? { id: 'c', texto: `Bloque ${k}`, correcta: true } : { id: k, texto: `Bloque ${k}`, error: NO[k][0], siFuera: NO[k][1] })),
      solucion: { texto: `En el orden de llenado, el último subnivel con electrones es el ${ult}. El bloque lleva la letra de ese subnivel, así que es del bloque ${b}, aunque tenga otros subniveles llenos antes.` },
    };
  }
  function casoZD(r) {
    const z = r.de([21, 22, 23, 25, 26, 27, 28, 30]), g = grupoD(z);
    return {
      pregunta: `Un metal de transición está en el periodo 4 y en el grupo ${g} (${ROMB[g]}). ¿Cuál es su número atómico?`,
      datos: [DU.llenado, DU.caben, DB.grupoB, 'Argón: Z = 18, el gas noble que cierra el periodo 3'],
      opciones: opcionesN(z, [
        { id: 'solo-d', valor: z + 2, error: 'QM-GRUPO-SOLO-D', siFuera: `Partir del argón es el camino, pero el número del grupo ya incluye los dos 4s. No hay ${g} electrones d, sino ${g - 2}, y al poner ${g} sumas dos electrones de más.` },
        { id: 'a-b', valor: g <= 8 ? 18 + 10 + g : null, error: 'QM-GRUPO-A-B', siFuera: 'Bien el periodo, pero ese es el elemento del grupo A con el mismo romano, que termina en p y no en d. Un grupo B no suma 10: su número es la suma de los s y los d.' },
        { id: 'periodo', valor: z + 18, error: 'QM-PERIODO-CUENTA', siFuera: 'Bien el grupo, pero ese elemento ya tiene electrones en el nivel 5, así que está un periodo más abajo. En el periodo 4, después del argón se llenan el 4s y el 3d.' },
      ], x => `${x}`),
      solucion: { texto: `En el bloque d, el grupo ${g} quiere decir ${g} electrones entre el 4s y el 3d, después de los 18 del argón. Z es el total de electrones del átomo neutro: es el ${nom(z)}, ${confTxt(z)}.`, ecuacion: ['18 + ', Ee(g), ' = ', Pz(z)] },
    };
  }
  function casoSoloZ(r) {
    const z = r.de([22, 23, 25, 26, 27, 28, 30, 40, 48]), { p, s, d } = sd(z);
    return {
      pregunta: ['¿En qué periodo y en qué grupo de la tabla periódica está el elemento de ', Z, ` = ${z}?`],
      datos: [DU.llenado, DU.caben, DU.periodo, DB.grupoB, DB.romanos],
      opciones: opcionesD(z),
      solucion: { texto: `Su configuración es ${confTxt(z)}. Termina en d, así que es un metal del bloque d: el nivel más alto, el ${p}, da el periodo, y el grupo suma ${losDel(s, `${p}s`)} y ${losDel(d, `${p - 1}d`)}.`, ecuacion: ecuacionD(z) },
    };
  }
  // Verdadero o falso de bloques (San Marcos 2025-I anota «llamar transición interna a un metal del bloque d»).
  const AFIRMA_B = [
    ['El bloque d tiene diez columnas.', true, 'en un subnivel d caben 10 electrones, y hay una columna por cada uno'],
    ['El bloque d tiene ocho columnas.', false, 'tiene diez, porque en un subnivel d caben 10 electrones y hay una columna por cada uno'],
    ['Los representativos son los de los bloques s y p.', true, 'son los grupos A, los que terminan en s o en p, como el sodio o el cloro'],
    ['Los representativos son los del bloque d.', false, 'los representativos son los grupos A, de los bloques s y p; los del bloque d son los grupos B'],
    ['El grupo VIIIB ocupa tres columnas.', true, 'la 8, la 9 y la 10, del hierro, el cobalto y el níquel, llevan ese mismo romano'],
    ['El grupo VIIIB ocupa una sola columna.', false, 'ocupa tres, la 8, la 9 y la 10, que llevan el mismo romano'],
    ['Los elementos de transición interna terminan en f.', true, 'son los del bloque f, las dos filas que van aparte, abajo'],
    ['Los elementos de transición interna terminan en d.', false, 'los que terminan en d son metales de transición; los de transición interna terminan en f'],
    ['El cinc, [Ar] 4s² 3d¹⁰, está en el grupo IIB.', true, 'termina en d, así que suma 2 + 10 = 12, y la columna 12 es IIB'],
    ['El cinc, [Ar] 4s² 3d¹⁰, está en el grupo IIA.', false, 'termina en d, así que suma 2 + 10 = 12, y la columna 12 es IIB'],
  ];
  // Un verdadero o falso de tres afirmaciones de un banco de parejas (la misma forma del de la idea 1).
  function vfDe(r, banco, datos) {
    const idx = banco.map((_, i) => i).filter(i => i % 2 === 0).map(i => i / 2);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const tres = idx.slice(0, 3).sort((a, b) => a - b).map(k => banco[2 * k + (r() < 0.5 ? 0 : 1)]), bien = tres.map(x => x[1]);
    const ops = [{ id: 'c', texto: vf(bien), correcta: true }];
    tres.forEach((x, i) => {
      const otra = bien.slice(); otra[i] = !otra[i];
      ops.push({ id: `vf${i}`, texto: vf(otra), error: x[1] ? 'QM-VF-NIEGA' : 'QM-VF-ACEPTA', siFuera: `Bien las otras dos. La ${ROMANO[i]} es ${x[1] ? 'verdadera' : 'falsa'}: ${x[2]}.` });
    });
    const clave = tres.find(x => !x[1]) || tres[0];
    return { pregunta: ['Indica verdadero (V) o falso (F). ', ...tres.map((x, i) => `${ROMANO[i]}. ${x[0]} `)], datos, opciones: ops,
      solucion: { texto: `${tres.map((x, i) => `${ROMANO[i]} ${x[1] ? 'V' : 'F'}`).join(', ')}. La ${ROMANO[tres.indexOf(clave)]} es ${clave[1] ? 'verdadera' : 'falsa'}: ${clave[2]}.` } };
  }

  // Ejemplos de la idea 3. Cuentas rehechas aparte (scratchpad, e5-quimica/cuentas-a.py): Fe 4s² 3d⁶ → bloque d, periodo 4
  // · Ti 2 + 2 = 4 (IVB) · d: 10 columnas · Ca 4s² → bloque s · Mn (25): [Ar] 4s² 3d⁵ → periodo 4, 2 + 5 = 7 (VIIB) · Cu
  // 4s¹ 3d¹⁰ → 1 + 10 = 11 (IB) · Fe, Co, Ni: 8, 9, 10 → VIIIB · Mg (2, IIA) y Zn (2 + 10 = 12, IIB) · periodo 4, VB:
  // 18 + 5 = 23 · Ag y Au: 1 + 10 = 11, periodos 5 y 6 · Co (27): 2 + 7 = 9, periodo 4 · FVF · Cr 4s¹ 3d⁵: 1 + 5 = 6 (VIB)
  // · Ga (IIIA, 13), Sc (IIIB, 3) y Al (IIIA, 13).
  const EJEMPLOS_BLOQUES = [
    { nivel: 1, titulo: 'El bloque del hierro',
      enunciado: 'El hierro de un clavo tiene la configuración [Ar] 4s² 3d⁶. ¿A qué bloque de la tabla periódica pertenece?',
      datos: [DB.bloque, DU.llenado, '[Ar]: los 18 electrones del argón'],
      solucion: [{ texto: 'En el orden de llenado, después del 4s viene el 3d, y ahí cayó su último electrón. El bloque lleva la letra de ese último subnivel, aunque el 4s sea el nivel de afuera.' }],
      respuesta: 'Al bloque d' },
    { nivel: 1, titulo: 'El periodo del hierro',
      enunciado: 'El hierro tiene la configuración [Ar] 4s² 3d⁶. ¿En qué periodo está?',
      datos: [DU.periodo, '[Ar]: los 18 electrones del argón'],
      solucion: [{ texto: 'El nivel más alto que tiene electrones es el 4, por el 4s². El 3d, aunque se llena después, es del nivel 3.', ecuacion: [Pe('periodo 4')] }],
      respuesta: [Pe('Periodo 4')] },
    { nivel: 1, titulo: 'El grupo del titanio',
      enunciado: 'El titanio tiene la configuración [Ar] 4s² 3d². ¿En qué grupo está?',
      datos: [DB.grupoB, DB.romanos, '[Ar]: los 18 electrones del argón'],
      solucion: [{ texto: 'Como su configuración termina en d, sumo los electrones del 4s y los del 3d.', ecuacion: ['grupo = ', Ee(2), ' + ', Ee(2), ' = ', Gr('4 (IVB)')] }],
      respuesta: [Gr('Grupo 4 (IVB)')] },
    { nivel: 1, titulo: 'Las columnas del bloque d',
      enunciado: 'En cada periodo, el bloque d tiene una columna por cada electrón que cabe en un subnivel d. ¿Cuántas columnas tiene?',
      datos: [DU.caben],
      solucion: [{ texto: 'En un subnivel d caben 10 electrones, así que el bloque d tiene diez columnas: los grupos 3 a 12.', ecuacion: ['12 − 3 + 1 = ', Gr(10)] }],
      respuesta: ['10 columnas: los ', Gr('grupos 3 a 12')] },
    { nivel: 1, titulo: 'El bloque del calcio',
      enunciado: 'El calcio de los huesos tiene la configuración [Ar] 4s². ¿A qué bloque pertenece?',
      datos: [DB.bloque, '[Ar]: los 18 electrones del argón'],
      solucion: [{ texto: 'Su último electrón cayó en el 4s, así que es del bloque s, como todos los de los grupos 1 y 2. No tiene electrones d: el 3d se empieza a llenar recién en el elemento siguiente.' }],
      respuesta: 'Al bloque s' },
    { nivel: 2, titulo: 'Dónde está el manganeso',
      enunciado: 'El manganeso de las pilas tiene Z = 25. ¿En qué periodo y en qué grupo está?',
      datos: [DU.llenado, DU.caben, DU.periodo, DB.grupoB, DB.romanos],
      solucion: [
        { texto: 'Reparto sus 25 electrones: después de los 18 del argón, 2 van al 4s y 5 al 3d.', ecuacion: ['[Ar] 4s² 3d⁵'] },
        { texto: 'El nivel más alto es el 4, y como termina en d, el grupo suma los s y los d.', ecuacion: [Pe('periodo 4'), SEP, 'grupo = ', Ee(2), ' + ', Ee(5), ' = ', Gr('7 (VIIB)')] },
      ],
      respuesta: [Pe('Periodo 4'), ', ', Gr('grupo 7 (VIIB)')] },
    { nivel: 2, titulo: 'El cobre de los cables',
      enunciado: 'El cobre es una excepción al orden de llenado: un electrón del 4s pasa al 3d, y su configuración real es [Ar] 4s¹ 3d¹⁰ (no 4s² 3d⁹). ¿En qué periodo y en qué grupo está?',
      datos: [DU.periodo, DB.grupoB, DB.romanos, '[Ar]: los 18 electrones del argón'],
      figura: OBJ([{ que: 'cable', Z: 29, nombre: 'cobre' }]),
      solucion: [
        { texto: 'El nivel más alto es el 4, por el 4s¹.', ecuacion: [Pe('periodo 4')] },
        { texto: 'La suma se hace con la configuración real, que tiene un electrón s y diez electrones d.', ecuacion: ['grupo = ', Ee(1), ' + ', Ee(10), ' = ', Gr('11 (IB)')] },
      ],
      respuesta: [Pe('Periodo 4'), ', ', Gr('grupo 11 (IB)')] },
    { nivel: 2, titulo: 'Hierro, cobalto y níquel',
      enunciado: 'El hierro, el cobalto y el níquel terminan en 4s² 3d⁶, 4s² 3d⁷ y 4s² 3d⁸. ¿En qué grupos están y qué romano llevan?',
      datos: [DB.grupoB, DB.romanos],
      solucion: [
        { texto: 'Sumo los electrones s y los d de cada uno.', ecuacion: [Ee(2), ' + ', Ee(6), ' = ', Gr(8), SEP, Ee(2), ' + ', Ee(7), ' = ', Gr(9), SEP, Ee(2), ' + ', Ee(8), ' = ', Gr(10)] },
        { texto: 'Las columnas 8, 9 y 10 son tres grupos distintos, pero llevan el mismo romano, VIIIB. Por eso el examen puede decir «grupo VIIIB» y referirse a cualquiera de los tres.' },
      ],
      respuesta: [Gr('Grupos 8, 9 y 10'), ': los tres son ', Gr('VIIIB')] },
    { nivel: 2, titulo: 'Magnesio y cinc',
      enunciado: 'El magnesio es [Ne] 3s² y el cinc, [Ar] 4s² 3d¹⁰. Los dos llevan el romano II. ¿Son de la misma familia?',
      datos: [DU.grupoA, DB.grupoB, DB.romanos],
      solucion: [
        { texto: 'El magnesio termina en s, así que está en un grupo A, con 2 electrones en su nivel más alto.', ecuacion: [Ee(2), ' → ', Gr('2 (IIA)')] },
        { texto: 'El cinc termina en d, así que está en un grupo B, y su grupo suma los s y los d. El mismo romano con otra letra es otra columna, así que no son de la misma familia.', ecuacion: [Ee(2), ' + ', Ee(10), ' = ', Gr('12 (IIB)')] },
      ],
      respuesta: ['No: ', Gr('grupo 2 (IIA)'), ' y ', Gr('grupo 12 (IIB)')] },
    { nivel: 2, titulo: 'Del lugar al número atómico',
      enunciado: 'Un metal de transición está en el periodo 4 y en el grupo VB. ¿Cuál es su número atómico?',
      datos: [DU.llenado, DU.caben, DB.grupoB, DB.romanos, 'Argón: Z = 18, el gas noble que cierra el periodo 3'],
      solucion: [
        { texto: 'VB es el grupo 5, que quiere decir cinco electrones entre el 4s y el 3d, después del argón.', ecuacion: ['[Ar] 4s² 3d³'] },
        { texto: 'Sumo los 18 electrones del argón y los 5 que siguen.', ecuacion: ['18 + ', Ee(5), ' = ', Pz(23)] },
      ],
      respuesta: [Z, ' = ', Pz(23), ': el vanadio'] },
    { nivel: 3, titulo: 'La plata y el oro',
      enunciado: 'La plata y el oro son excepciones al orden de llenado (un electrón del s pasa al d): la plata es [Kr] 5s¹ 4d¹⁰ y el oro, [Xe] 6s¹ 4f¹⁴ 5d¹⁰. ¿Qué afirmación es correcta?',
      alternativas: ['Son de transición interna, porque el oro tiene electrones f.', 'La plata está en el periodo 4 y el oro, en el 5.', 'Están en el grupo IA, porque terminan en s¹.', 'Están en el grupo 11 (IB), en los periodos 5 y 6.', 'Están en el grupo 10 (VIIIB): tienen diez electrones d.'],
      datos: [DU.periodo, DB.bloque, DB.grupoB, DB.romanos, DB.interna, DU.llenado],
      solucion: [
        { texto: 'En los dos, el último electrón cayó en un subnivel d: son del bloque d, y el grupo suma los s y los d.', ecuacion: ['grupo = ', Ee(1), ' + ', Ee(10), ' = ', Gr('11 (IB)')] },
        { texto: 'El nivel más alto es el 5 en la plata y el 6 en el oro.', ecuacion: [Pe('periodos 5 y 6')] },
        { texto: ['La ', letra('A'), ' olvida que el 4f del oro ya está lleno y que su último electrón es d. La ', letra('B'), ' toma el periodo del d, que va por dentro del nivel de afuera.'] },
        { texto: ['La ', letra('C'), ' cuenta solo el s, como en un grupo A, pero terminan en d. La ', letra('E'), ' cuenta solo los diez d y olvida el electrón s de afuera.'] },
      ],
      respuesta: [letra('D'), ', ', Gr('grupo 11 (IB)'), ', ', Pe('periodos 5 y 6')] },
    { nivel: 3, titulo: 'Un metal de Z = 27',
      enunciado: 'El cobalto da el azul de algunos vidrios. Tiene Z = 27. ¿En qué periodo y en qué grupo está?',
      alternativas: ['Periodo 3, grupo 9 (VIIIB)', 'Periodo 4, grupo 9 (VIIIB)', 'Periodo 4, grupo 7 (VIIB)', 'Periodo 4, grupo 2 (IIA)', 'Periodo 4, grupo 17 (VIIA)'],
      datos: [DU.llenado, DU.caben, DU.periodo, DB.grupoB, DB.romanos],
      solucion: [
        { texto: 'Reparto sus 27 electrones: después de los 18 del argón, 2 van al 4s y 7 al 3d.', ecuacion: ['[Ar] 4s² 3d⁷'] },
        { texto: 'El nivel más alto es el 4, y como termina en d, sumo los s y los d.', ecuacion: [Pe('periodo 4'), SEP, 'grupo = ', Ee(2), ' + ', Ee(7), ' = ', Gr('9 (VIIIB)')] },
        { texto: ['La ', letra('A'), ' toma el periodo del 3d, que va por dentro. La ', letra('C'), ' cuenta solo los siete d. La ', letra('D'), ' cuenta solo los dos s, como si terminara en s.'] },
        { texto: ['La ', letra('E'), ' suma 10 a los siete d, como si la configuración terminara en p; ese 10 solo se suma en los grupos A.'] },
      ],
      respuesta: [letra('B'), ', ', Pe('periodo 4'), ', ', Gr('grupo 9 (VIIIB)')] },
    { nivel: 3, titulo: 'Verdadero o falso de bloques',
      enunciado: 'Indica verdadero (V) o falso (F). I. El escandio, [Ar] 4s² 3d¹, es del bloque s. II. El grupo VIIIB ocupa tres columnas. III. Los elementos de transición interna son del bloque d.',
      alternativas: ['VVF', 'FVV', 'VFV', 'FFF', 'FVF'],
      datos: [DB.bloque, DU.llenado, DU.caben],
      solucion: [
        { texto: 'I es falsa: el último electrón del escandio cayó en el 3d, así que es del bloque d. II es verdadera: son las columnas 8, 9 y 10.' },
        { texto: 'III es falsa: los elementos de transición interna son los del bloque f.' },
        { texto: ['La ', letra('A'), ' toma el bloque del nivel de afuera, el 4s, y no del último subnivel. La ', letra('B'), ' confunde transición con transición interna.'] },
        { texto: ['La ', letra('C'), ' y la ', letra('D'), ' niegan que VIIIB tenga tres columnas, y el hierro, el cobalto y el níquel llevan ese romano.'] },
      ],
      respuesta: [letra('E'), ', FVF'] },
    { nivel: 3, titulo: 'El cromo, una excepción',
      enunciado: 'El cromo tiene Z = 24. El orden de llenado daría [Ar] 4s² 3d⁴, pero es una excepción: un 4s pasa al 3d y queda [Ar] 4s¹ 3d⁵. ¿En qué periodo y en qué grupo está?',
      alternativas: ['Periodo 4, grupo 6 (VIB)', 'Periodo 4, grupo 5 (VB)', 'Periodo 3, grupo 6 (VIB)', 'Periodo 4, grupo 1 (IA)', 'Periodo 4, grupo 16 (VIA)'],
      datos: [DU.periodo, DB.grupoB, DB.romanos, '[Ar]: los 18 electrones del argón'],
      solucion: [
        { texto: 'El nivel más alto es el 4, por el 4s¹.', ecuacion: [Pe('periodo 4')] },
        { texto: 'Sumo con su configuración real, un s y cinco d; con 4s² 3d⁴, la suma daría lo mismo.', ecuacion: ['grupo = ', Ee(1), ' + ', Ee(5), ' = ', Gr('6 (VIB)')] },
        { texto: ['La ', letra('B'), ' cuenta solo los cinco d y olvida el 4s¹. La ', letra('C'), ' toma el periodo del 3d, que va por dentro. La ', letra('D'), ' cuenta solo el s.'] },
        { texto: ['La ', letra('E'), ' le suma 10 y le pone la letra A, como si la configuración terminara en p.'] },
      ],
      respuesta: [letra('A'), ', ', Pe('periodo 4'), ', ', Gr('grupo 6 (VIB)')] },
    { nivel: 3, titulo: 'Tres configuraciones',
      enunciado: 'X es [Ar] 4s² 3d¹⁰ 4p¹; Q es [Ar] 4s² 3d¹; R es [Ne] 3s² 3p¹. ¿Cuáles están en el mismo grupo?',
      alternativas: ['X y Q', 'Q y R', 'X y R', 'Los tres', 'Ninguno'],
      datos: [DU.grupoA, DU.numeros, DB.grupoB, DB.romanos],
      solucion: [
        { texto: 'X y R terminan en p, así que están en un grupo A, con 2 + 1 = 3 electrones en su nivel más alto.', ecuacion: ['grupo = 10 + ', Ee(3), ' = ', Gr('13 (IIIA)')] },
        { texto: 'Q termina en d, así que está en un grupo B, y su grupo suma los s y los d.', ecuacion: ['grupo = ', Ee(2), ' + ', Ee(1), ' = ', Gr('3 (IIIB)')] },
        { texto: ['La ', letra('A'), ' y la ', letra('B'), ' juntan un IIIA con un IIIB: tienen el mismo romano, pero con otra letra son otra columna. La ', letra('D'), ' comete el mismo error.'] },
        { texto: ['La ', letra('E'), ' cuenta los 3d¹⁰ de X como de valencia, pero van por dentro, en el nivel 3.'] },
      ],
      respuesta: [letra('C'), ', X y R: ', Gr('grupo 13 (IIIA)')] },
  ];

  // «En el mundo» de la idea 3 (29 nov; docs/teoria.md, 4k): el neodimio de los imanes y su vecino, el praseodimio. Los
  // dos son del bloque f: su último electrón cae en el 4f, dos niveles por dentro, y afuera los dos tienen el mismo 6s².
  // Por eso se portan casi igual y separarlos pide decenas de pasos. Fuentes: USGS (imanes de neodimio, hierro y boro, los
  // más fuertes; unos 300 kg de neodimio por el imán de un aerogenerador); Servicio Geológico de Wyoming (las tierras raras
  // son casi indistinguibles); separación Pr/Nd con 62 etapas de extracción (Mining, 2023, y Rare Metals, 2024).
  // Configuraciones de Pr, Nd y Eu: NIST. La pregunta pasa al europio. Sin números del juego ni de Predice.
  const SVG_PR_ND = (() => {
    const caja = (x, z, s, f) => `<rect x="${x}" y="44" width="130" height="150" rx="12" fill="none" stroke="currentColor" stroke-width="2.5"/>
    <text x="${x + 10}" y="66" font-size="16" font-weight="700" style="fill:var(--c-o)">${z}</text>
    <text x="${x + 65}" y="112" text-anchor="middle" font-size="42" font-weight="800" fill="currentColor">${s}</text>
    <text x="${x + 65}" y="150" text-anchor="middle" font-size="20" font-weight="800" style="fill:var(--c-f)">6s²</text>
    <text x="${x + 65}" y="178" text-anchor="middle" font-size="17" style="fill:var(--muted)">${f}</text>`;
    return `<svg viewBox="0 0 320 250" width="320" height="250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <text x="160" y="26" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">Dos vecinos del bloque f</text>
    ${caja(20, 59, 'Pr', '4f³ por dentro')}${caja(170, 60, 'Nd', '4f⁴ por dentro')}
    <text x="160" y="228" text-anchor="middle" font-size="15" fill="currentColor">Afuera, los mismos dos electrones</text>
  </svg>`;
  })();
  // Revisión del Escribidor Escribano (28 nov): el USGS dice que los imanes de un aerogenerador gigante llevan «hasta
  // 320 kg» de neodimio (pie de imagen «High-tech and green-tech uses rare metals»); no es «el imán de un solo
  // aerogenerador» cualquiera. Las 62 etapas no salen en el texto («decenas de veces» basta y es cierto). Configuraciones
  // de Pr (4f³ 6s²), Nd (4f⁴ 6s²) y Eu (4f⁷ 6s²): las de la tabla de NIST, de memoria y coincidentes con cualquier texto.
  // La pregunta decía «de esa misma fila aparte», que los párrafos no presentan; ahora dice que el europio sale de las
  // mismas rocas (bastnasita y monacita) que el neodimio.
  const MUNDO_BLOQUES = {
    hecho: 'El neodimio de los imanes cuesta separarlo de su vecino',
    parrafos: [
      // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): «imanes permanentes» (hay electroimanes más fuertes);
      // sin las «decenas» de etapas, que no se verificaron; y la separación Pr/Nd se explica con sus iones 3+ de tamaño casi
      // igual, no solo con los dos electrones 6s del átomo neutro.
      'Los imanes permanentes más fuertes que se fabrican son de neodimio, hierro y boro, y van en los celulares, en los motores de los autos eléctricos y en los aerogeneradores. Los imanes de un aerogenerador gigante pueden llevar hasta unos 300 kg de neodimio.',
      'El neodimio sale de la roca mezclado con el praseodimio, su vecino de número, y separar uno del otro es uno de los pasos más trabajosos de su refinación.',
      ['Los dos están en el bloque f, porque su último electrón cae en el 4f, y su nivel más alto es el 6:',
        { linea: ['Pr: [Xe] ', Ee('6s²'), ' 4f³', SEP, 'Nd: [Xe] ', Ee('6s²'), ' 4f⁴'] },
        'El electrón en que se diferencian queda dos niveles por dentro, en el nivel 4. Al reaccionar, los dos forman iones 3+ de tamaño casi igual, y por eso se portan casi igual.'],
    ],
    figura: { svg: SVG_PR_ND, alt: 'Las casillas del praseodimio (59) y del neodimio (60): las dos llevan afuera 6s² en violeta, y por dentro una tiene 4f³ y la otra 4f⁴.' },
    pregunta: {
      texto: 'El europio, que sale de las mismas rocas que el neodimio, tiene la configuración [Xe] 6s² 4f⁷. ¿En qué periodo y en qué bloque está?',
      opciones: [
        { id: 'c', texto: 'Periodo 6, bloque f', correcta: true },
        { id: 'periodo-f', texto: 'Periodo 4, bloque f', error: 'QM-PERIODO-D',
          siFuera: 'El 4f fue el último en llenarse, cierto, y por eso da el bloque. Pero el periodo es el nivel más alto con electrones, y el europio tiene dos en el 6s.' },
        { id: 'bloque-s', texto: 'Periodo 6, bloque s', error: 'QM-BLOQUE-AFUERA',
          siFuera: 'El 6s² es el nivel de afuera, cierto, y por eso da el periodo. Pero el bloque es el subnivel donde cae el último electrón, y en el europio ese electrón cae en el 4f.' },
      ],
      porque: 'El periodo es el nivel más alto con electrones, el 6, y el bloque es el subnivel donde cae el último electrón, el 4f. Por eso el europio va con el neodimio en el bloque f.',
    },
    fuente: 'Imanes de neodimio (hasta 320 kg en un aerogenerador gigante): USGS; configuraciones: NIST.',
  };
  const bloquesT = {
    id: 'bloques-transicion',
    titulo: 'Bloques y metales de transición',
    pregunta: '¿Cómo se ubica un metal cuya configuración termina en d?',
    temas: ['Periodos, grupos y bloques', 'Ubicación de un elemento'],
    pieza: 'quim-tira',
    aprendizaje: 'El bloque es el subnivel donde cae el último electrón. En el bloque d, el grupo suma los electrones ns y (n − 1)d.',
    actividad: 'Recorrer los metales del escandio al cinc y comparar su configuración con su columna.',
    lee: {
      tarjetas: [
        { titulo: 'Tres metales de todos los días', texto: 'El hierro de un clavo, el cobre de un cable y la plata de un anillo están en el centro de la tabla, en las columnas 3 a 12. Se llaman metales de transición porque quedan entre los dos lados, aunque la IUPAC deja fuera a la columna 12, la del cinc, que tiene su subnivel d lleno.',
          pieza: 'quim-tira', dibujo: OBJ([{ que: 'clavo', Z: 26, nombre: 'hierro' }, { que: 'cable', Z: 29, nombre: 'cobre' }, { que: 'anillo', Z: 47, nombre: 'plata' }]) },
        { titulo: 'Cuatro bloques', texto: 'La tabla se divide en bloques, según el subnivel donde cae el último electrón: s (columnas 1 y 2), p (13 a 18), d (3 a 12) y f (las dos filas que van aparte, abajo). Cada bloque es tan ancho como los electrones que caben en su subnivel: 2, 6, 10 y 14.' },
        { titulo: 'Los grupos B', texto: 'Las columnas del bloque d llevan romanos con la letra B: IIIB, IVB, VB, VIB, VIIB, VIIIB (que ocupa tres columnas), IB y IIB. En la figura van debajo del número de cada columna.' },
        { titulo: 'Qué mirar', texto: 'En el juego recorres los metales del periodo 4, del escandio al cinc. Abajo sale la configuración de cada uno: compárala con el número de su columna.' },
      ],
    },
    ejemplos: EJEMPLOS_BLOQUES,
    juega: {
      pieza: 'quim-tira',
      consigna: 'La figura abre los grupos 3 a 12. Recorre los metales del periodo 4 y mira la configuración de cada uno, que sale abajo.',
      mision: {
        texto: 'Encuentra el metal cuya configuración termina en 4s² 3d⁸.',
        logrado: v => sd(v.z).s === 2 && sd(v.z).d === 8,
        bien: 'El níquel: sus electrones s y d suman justo el número de su columna.',
      },
      voz: 'Suma los s y los d, y mira la columna.',
      leyenda: [
        { s: Z, t: 'número atómico' },
        { s: Ee('e⁻'), t: 'electrones que suman: los s y los d' },
        { s: '[Ar]', t: 'los 18 electrones del argón' },
        { s: 'IIIB … IIB', t: 'grupos 3 a 12, como en el examen' },
      ],
      controles: [{ id: 'z', etiqueta: 'Metal (Z)', color: 'c-o', min: 21, max: 30, paso: 1, inicio: 21, decimales: 0 }],
      dibujo: v => TRANS({ resaltar: [{ Z: v.z, color: 'h' }], rotulo: `${S118[v.z - 1]}: ${confTxt(v.z)}` }),
      lectura: v => { const { s, d } = sd(v.z); return [...(EXCEPCION.includes(v.z) ? ['Excepción: un 4s pasó al 3d. '] : []), Pe('Periodo 4'), '. Grupo: ', Ee(`${s} e⁻`), ' + ', Ee(`${d} e⁻`), ' = ', Gr(grupoAB(s + d)), '.']; },
      minimo: 4,
    },
    predice: {
      pieza: 'quim-tira',
      pregunta: ['La plata de un anillo tiene ', Z, ' = 47. Es una excepción al orden de llenado: un electrón del 5s pasa al 4d, y su configuración real es [Kr] 5s¹ 4d¹⁰. ¿En qué periodo y en qué grupo está?'],
      datos: ['[Kr]: los 36 electrones del kriptón', 'Kriptón: periodo 4'],
      voz: 'Mira cuál es el nivel de afuera y qué electrones suman.',
      opciones: [
        { id: 'c', texto: 'Periodo 5, grupo 11 (IB)', correcta: true },
        { id: 'periodo-d', texto: 'Periodo 4, grupo 11 (IB)', error: 'QM-PERIODO-D', siFuera: 'El 4d fue el último en llenarse, cierto, pero eso da el bloque, no el periodo. El periodo es el nivel más alto con electrones, y la plata tiene un electrón en el 5s.' },
        { id: 'solo-d', texto: 'Periodo 5, grupo 10 (VIIIB)', error: 'QM-GRUPO-SOLO-D', siFuera: 'Contaste bien los diez 4d, pero en el bloque d también cuenta el electrón del 5s, el de afuera. Sin él, te quedas una columna a la izquierda.' },
        { id: 'solo-s', texto: 'Periodo 5, grupo 1 (IA)', error: 'QM-GRUPO-SOLO-S', siFuera: 'Así sería si terminara en 5s¹, como el rubidio. Pero termina en d, y en el bloque d el grupo suma el electrón s y los diez electrones d.' },
      ],
      dibujo: OBJ([{ que: 'anillo', Z: 47, nombre: 'plata' }], { rotulo: '[Kr] 5s¹ 4d¹⁰' }),
      revelar: TRANS({ resaltar: [{ Z: 47, color: 'h' }], rotulo: 'Ag: [Kr] 5s¹ 4d¹⁰' }),
      coincide: 'Coincide: el nivel de afuera es el 5, y suman el electrón s y los diez d.',
      noCoincide: 'El nivel más alto es el 5: periodo 5. Suman el electrón 5s y los diez 4d: grupo 11 (IB).',
    },
    mira: {
      pieza: 'quim-tira',
      datos: { simbolos: SIMBOLOS118, marcas: {}, vista: 'transicion', resaltar: [{ Z: 47, color: 'h', desde: 1 }, { Z: 29, color: 'h', desde: 5 }], rotulo: 'Ag: [Kr] 5s¹ 4d¹⁰' },
      voz: 'Sigamos a la plata hasta su columna.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Aunque la plata es una excepción, su configuración termina en un subnivel d, así que es del bloque d, como el hierro y el cobre.', ecuacion: ['[Kr] 5s¹ 4d¹⁰'] },
        { estado: { corte: 2 }, texto: 'El nivel más alto es el 5, aunque el 4d se llenó después. El 4d es del nivel 4 y queda por dentro, así que el periodo es el 5.', ecuacion: [Pe('periodo 5')] },
        { estado: { corte: 3 }, texto: 'En el bloque d, el grupo suma los electrones s del nivel de afuera y los electrones d: cada electrón de más corre al elemento una columna a la derecha.', ecuacion: ['grupo = ', Ee(1), ' + ', Ee(10), ' = ', Gr(11)] },
        { estado: { corte: 4 }, texto: 'La columna 11 se escribe IB en el examen. Los romanos de los grupos B no siguen el número de la columna.', ecuacion: [Gr('grupo 11 (IB)')] },
        { estado: { corte: 5 }, texto: 'El cobre, justo arriba, también suma 11 con su configuración real: son de la misma familia, y los dos conducen muy bien la electricidad.', ecuacion: ['Cu: [Ar] 4s¹ 3d¹⁰'] },
        { estado: { corte: 6 }, texto: 'Los elementos que terminan en f van aparte, en las dos filas de abajo, para que la tabla no sea demasiado ancha: son los de transición interna.', ecuacion: ['bloque f: transición interna'] },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q27): el helio es del bloque s pero va en el grupo 18; el Pd, [Kr] 4d¹⁰, va en el periodo 5
      // (condición), y la columna 12 es del bloque d, aunque la IUPAC no la cuenta como de transición (lee).
      texto: 'El bloque es el subnivel donde cae el último electrón; el helio, 1s², es del bloque s, pero va en el grupo 18. En el bloque d, el periodo es el nivel más alto, n, y el grupo suma los electrones del ns y los del (n − 1)d. El hierro, 4s² 3d⁶, va en el periodo 4, grupo 8.',
      ecuacion: ['bloque s: columnas 1 y 2', SEP, 'p: 13 a 18', SEP, 'd: 3 a 12', SEP, 'f: las dos filas de abajo', SEP, Pe('periodo'), ' = mayor n', SEP, Gr('grupo'), ' = ', Ee('e⁻ ns'), ' + ', Ee('e⁻ (n − 1)d'), SEP, Gr('3 a 7'), ': IIIB a VIIB', SEP, Gr('8, 9 y 10'), ': VIIIB', SEP, Gr('11 y 12'), ': IB y IIB'],
      condicion: 'el elemento termina en d; si termina en s o en p, el grupo se cuenta como en los grupos A. En las excepciones (Cr, Cu, Ag, Au y Pd), se usa su configuración real, y el Pd, [Kr] 4d¹⁰, sigue en el periodo 5.',
      voz: 'El periodo, por el nivel de afuera; el grupo, sumando.',
      dibujo: TRANS({}),
    },
    mundo: MUNDO_BLOQUES,
    resuelve: {
      pieza: 'quim-tira',
      generar(s) {
        const z = azar(s + 900).de([21, 24, 29, 39, 47]), { p, s: es, d } = sd(z), g = es + d;
        return {
          enunciado: [z === 47 ? 'La ' : 'El ', nom(z), ' tiene ', Z, ` = ${z} y su configuración es ${confTxt(z)}. ¿A qué bloque pertenece y dónde está?`],
          datos: [DB.bloque, DU.llenado, DU.periodo, DB.grupoB, DB.romanos, DU.gas(z)],
          dibujo: TRANS({}),
          pasos: [
            { tipo: 'pide', texto: 'Piden tres cosas: el bloque, el periodo y el grupo. Las tres salen de la configuración que da el enunciado.' },
            { tipo: 'datos', texto: `Después del gas noble tiene ${es} ${es === 1 ? 'electrón' : 'electrones'} en el ${p}s y ${d} en el ${p - 1}d.${EXCEPCION.includes(z) ? ` ${elNom(z).replace(/^./, c => c.toUpperCase())} ${excepcionTxt(z)}, y se cuenta con esa configuración real.` : ''}` },
            { tipo: 'regla', texto: 'El bloque lo da el último subnivel que se llena, y el periodo, el nivel más alto, que no siempre es el último en llenarse. En el bloque d, el grupo suma los electrones s del nivel de afuera y los d.' },
            { tipo: 'cuentas', texto: `En el orden de llenado, el ${p - 1}d va después del ${p}s, así que el último electrón cae en un d: bloque d. El nivel más alto es el ${p}, el del ${p}s, y ese es el periodo.`, ecuacion: ecuacionD(z),
              dibujo: TRANS({ resaltar: [{ Z: z, color: 'h' }], rotulo: `${S118[z - 1]}: ${confTxt(z)}` }) },
            { tipo: 'sentido', texto: `En la figura, ${elNom(z)} está en la columna ${g}, que lleva el romano ${ROMB[g]}, y en la fila del periodo ${p}. La suma de los s y los d coincide con el número de la columna.` },
          ],
          respuesta: ['Bloque d; ', Pe(`periodo ${p}`), ', ', Gr(`grupo ${grupoAB(g)}`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-tira',
      voz: 'Nivel de afuera para el periodo; s más d para el grupo.',
      generar(sem) {
        const r = azar(sem * 101 + 29), tipo = sem % 5;
        return tipo === 4 ? vfDe(r, AFIRMA_B, [DB.bloque, DU.llenado, DU.caben]) : [casoUbicarD, casoBloque, casoZD, casoSoloZ][tipo](r);
      },
    },
  };

  // ---------- Idea 4 (nueva, 19 nov): metales, no metales y semimetales ----------
  // Propuesta §3 a §6, idea A4. Objeto de la primera pantalla: un probador casero (pila, foquito y dos cables; quim-tira,
  // de prueba). En el juego se prueban elementos de los grupos A, que tienen su casilla en la tabla de la figura.
  // Cambia: el material que cierra el probador · Permanece: la tabla con la escalera · Progresa: de «prende o no prende»
  // a «de qué lado de la escalera está» · Se reserva: el silicio, pegado a la escalera (es lo que se predice) · Debe verse:
  // la casilla del elemento respecto de la línea gruesa.
  // Clases (convención de las academias): semimetales B, Si, Ge, As, Sb y Te; no metales H, C, N, O, P, S, Se, los
  // halógenos y los gases nobles; el resto, metales. El grafito es un no metal que conduce (se dice como excepción).
  // Errores (hipótesis; la inversión de la tendencia la anota San Marcos 2027-I): QM-METAL-BRILLO, QM-DOS-CLASES, QM-CHIP,
  // QM-CARACTER-INVERTIDO, QM-CARACTER-IGUAL, QM-CARACTER-MEDIO, QM-CLASE-METAL, QM-CLASE-NO-METAL, QM-CLASE-SEMIMETAL,
  // QM-CLASE-TRANSICION, QM-METAL-GANA, QM-ION-PROTONES, QM-METAL-COMPARTE y QM-VF-*.
  const SEMIMETALES = [5, 14, 32, 33, 51, 52], NO_METALES = [1, 6, 7, 8, 15, 16, 34, 9, 17, 35, 53, 85, 2, 10, 18, 36, 54, 86];
  const claseDe = z => (SEMIMETALES.includes(z) ? 'semimetal' : NO_METALES.includes(z) ? 'no metal' : 'metal');
  // Carácter metálico de un representativo: más a la izquierda (grupo menor) y más abajo (periodo mayor), más metálico.
  // Solo se comparan elementos de una misma fila o de una misma columna.
  const masMetalico = (a, b) => (periodoDe(a) === periodoDe(b) ? (grupoDe(a) < grupoDe(b) ? a : b) : (periodoDe(a) > periodoDe(b) ? a : b));
  // Lo que se prueba en el juego: [id, texto del control, Z, cómo prende (0, 1 o 2)].
  const MATERIALES = [['aluminio', 'Papel de aluminio', 13, 2], ['estano', 'Soldadura de estaño', 50, 2], ['plomo', 'Plomada de plomo', 82, 2], ['azufre', 'Barra de azufre', 16, 0],
    ['yodo', 'Cristales de yodo', 53, 0], ['grafito', 'Mina de lápiz (grafito)', 6, 2]];
  const material = id => MATERIALES.find(m => m[0] === id);
  const DM = {
    lados: 'Escalera: a su izquierda, los metales; a su derecha, los no metales',
    semi: 'Semimetales (pegados a la escalera): B, Si, Ge, As, Sb y Te',
    caracter: 'Carácter metálico: crece hacia la izquierda en un periodo y hacia abajo en un grupo',
    iones: 'Catión: ion positivo (perdió electrones). Anión: ion negativo (los ganó)',
    maleable: 'Maleable: se deja laminar. Dúctil: se deja hilar',
    toca: 'Semimetal: su casilla está a la derecha de la escalera y la toca',
    semiProp: 'Semimetal: brilla, pero conduce poco la corriente y se quiebra al golpearlo',
    clases: 'Metal: brilla, conduce bien y se deja laminar. No metal: no brilla y casi no conduce',
  };
  const lugarTxt = z => `periodo ${periodoDe(z)}, grupo ${grupoDe(z)}`;
  const Nom = z => nom(z).charAt(0).toUpperCase() + nom(z).slice(1);
  // Tríos de una misma fila o una misma columna, para comparar el carácter metálico.
  // Sin tríos donde la EI del NIST contradiga el orden (Al–Ga, As–Se): la unidad siguiente trae esas EI.
  const TRIOS = [[11, 13, 16], [12, 14, 17], [19, 31, 35], [3, 11, 19], [4, 12, 20], [9, 17, 35], [12, 20, 38], [37, 50, 53], [7, 15, 33], [6, 14, 50]];
  function casoCaracter(r) {
    const trio = r.de(TRIOS), fila = periodoDe(trio[0]) === periodoDe(trio[1]), mas = trio.reduce(masMetalico), menos = trio.find(z => trio.every(w => w === z || masMetalico(z, w) === w)), medio = trio.find(z => z !== mas && z !== menos);
    return {
      pregunta: `¿Cuál de estos elementos tiene mayor carácter metálico: ${trio.map(z => `${nom(z)} (${lugarTxt(z)})`).join(', ')}?`,
      datos: [DM.caracter],
      opciones: [
        { id: 'c', texto: `El ${nom(mas)}`, correcta: true },
        { id: 'invertido', texto: `El ${nom(menos)}`, error: 'QM-CARACTER-INVERTIDO', siFuera: `Bien mirar ${fila ? 'la fila' : 'la columna'}, pero el carácter metálico crece hacia ${fila ? 'la izquierda' : 'abajo'}, no al revés. El ${nom(menos)} está en el otro extremo: es el menos metálico de los tres.` },
        { id: 'medio', texto: `El ${nom(medio)}`, error: 'QM-CARACTER-MEDIO', siFuera: `Descartaste bien un extremo, pero el ${nom(medio)} queda en el medio. La tendencia sigue hasta el otro extremo: el más metálico es el de más ${fila ? 'a la izquierda' : 'abajo'}.` },
        { id: 'igual', texto: 'Los tres por igual', error: 'QM-CARACTER-IGUAL', siFuera: `Comparten ${fila ? 'el periodo' : 'el grupo'}, cierto, pero eso no los iguala: el carácter metálico cambia al recorrer ${fila ? 'la fila' : 'la columna'}. ${fila ? 'El sodio y el cloro, del mismo periodo, son un metal y un no metal.' : 'El cesio, abajo en el grupo 1, suelta electrones más fácil que el litio.'}` },
      ],
      solucion: { texto: fila ? `Los tres están en el periodo ${periodoDe(mas)}, y en una fila el carácter metálico crece hacia la izquierda. El más metálico es el de grupo menor, el ${nom(mas)}.` : `Los tres están en el grupo ${grupoDe(mas)}, y en una columna el carácter metálico crece hacia abajo. El más metálico es el de periodo mayor, el ${nom(mas)}.`,
        ecuacion: [fila ? Gr(`grupo ${grupoDe(mas)}`) : Pe(`periodo ${periodoDe(mas)}`), `: ${nom(mas)}`] },
    };
  }
  // Propiedades y la clase que describen.
  const PERFILES = [
    ['brilla, conduce bien la corriente y se deja laminar sin romperse', 'metal'], ['es opaco, no conduce la corriente y se quiebra al golpearlo', 'no metal'],
    ['brilla, conduce poco la corriente y se quiebra al golpearlo', 'semimetal'], ['conduce bien el calor, se deja hilar en alambres y pierde electrones con facilidad', 'metal'],
    ['es un gas a temperatura ambiente y gana electrones al reaccionar con el sodio', 'no metal'], ['conduce poco, pero conduce mejor al calentarse, y se usa en los chips', 'semimetal'],
  ];
  const SI_CLASE = { metal: ['QM-CLASE-METAL', 'Así sería si brillara, condujera bien la corriente y se dejara laminar, como el cobre. Compara todas las propiedades del caso, no solo una.'], 'no metal': ['QM-CLASE-NO-METAL', 'Así sería si no condujera y no brillara, como el azufre. Compara todas las propiedades del caso, no solo una.'],
    semimetal: ['QM-CLASE-SEMIMETAL', 'Así sería si brillara, pero condujera poco y fuera quebradizo, como el germanio. Compara todas las propiedades del caso, no solo una.'], 'metal de transición': ['QM-CLASE-TRANSICION', 'Ese sería un metal de los grupos 3 a 12, en el centro de la tabla. Primero mira de qué lado de la escalera está la casilla: eso dice si es metal.'] };
  const opcionesClase = (c, extra) => ['metal', 'no metal', 'semimetal', extra].map(k => (k === c ? { id: 'c', texto: `Un ${k}`, correcta: true } : { id: k.replace(/ /g, '-'), texto: `Un ${k}`, error: SI_CLASE[k][0], siFuera: SI_CLASE[k][1] }));
  function casoPerfil(r) {
    const [txt, c] = r.de(PERFILES);
    return { pregunta: `Un elemento ${txt}. ¿Qué clase de elemento es?`, datos: [DM.maleable, DM.iones],
      opciones: opcionesClase(c, 'metal de transición').map(o => (o.id === 'metal-de-transición' ? Object.assign(o, { texto: 'Un gas noble', error: 'QM-CLASE-NOBLE', siFuera: 'Un gas noble casi no reacciona con nada: no gana ni pierde electrones. Compara todas las propiedades del caso, no solo una.' }) : o)),
      solucion: { texto: c === 'metal' ? 'Conducir bien y dejarse trabajar sin romperse son propiedades de un metal, como el cobre de los cables o el aluminio.' : c === 'no metal' ? 'Esas son propiedades de un no metal, como el azufre o el cloro: no conduce la corriente y, al reaccionar con un metal, gana electrones.' : 'Conducir poco, a medio camino entre un metal y un no metal, es propio de un semimetal. Por eso el silicio sirve en los chips: su corriente se puede controlar.' } };
  }
  const Z_LUGAR = [3, 12, 13, 20, 31, 50, 82, 5, 14, 32, 33, 51, 6, 15, 16, 34, 17, 53];
  function casoLugar(r) {
    const z = r.de(Z_LUGAR), c = claseDe(z);
    return {
      pregunta: 'En la tabla hay una casilla marcada con «?». El elemento de esa casilla, ¿es un metal, un no metal o un semimetal?',
      datos: [DM.lados, DM.semi],
      dibujo: TABLA0({ periodos: 6, escalera: true, ocultos: [z], resaltar: [{ Z: z }] }),
      opciones: opcionesClase(c, 'metal de transición'),
      solucion: { texto: `Es el ${nom(z)} (${lugarTxt(z)}): ${c === 'metal' ? 'queda a la izquierda de la escalera, la zona de los metales' : c === 'no metal' ? 'queda a la derecha de la escalera, sin tocarla, la zona de los no metales' : 'está pegado a la escalera, en la lista de semimetales'}. El lado de la escalera decide la clase.`,
        dibujo: TABLA0({ periodos: 6, escalera: true, resaltar: [{ Z: z }] }) },
    };
  }
  function casoIon(r) {
    const z = r.de([11, 12, 19, 20, 13, 9, 17, 16, 8, 35]), metal = claseDe(z) === 'metal';
    return {
      pregunta: `El ${nom(z)} es un ${claseDe(z)}. Cuando reacciona con un ${metal ? 'no metal' : 'metal'}, ¿qué le pasa a cada uno de sus átomos?`,
      datos: [DM.iones],
      opciones: [
        { id: 'c', texto: metal ? 'Pierde electrones y queda como catión' : 'Gana electrones y queda como anión', correcta: true },
        { id: 'gana', texto: metal ? 'Gana electrones y queda como anión' : 'Pierde electrones y queda como catión', error: 'QM-METAL-GANA', siFuera: `Se forma un ion, cierto, pero ${metal ? 'un metal suelta electrones; el que los recibe es el no metal' : 'un no metal recibe electrones; el que los suelta es el metal'}. Así, en la sal, el sodio queda como Na⁺ y el cloro, como Cl⁻.` },
        { id: 'protones', texto: metal ? 'Pierde protones y queda como catión' : 'Gana protones y queda como anión', error: 'QM-ION-PROTONES', siFuera: 'Bien el nombre del ion, pero en una reacción química el núcleo no cambia: si cambiaran los protones, sería otro elemento. Lo que pasa de un átomo a otro son los electrones.' },
        { id: 'nada', texto: 'Nada: solo se mezcla con el otro', error: 'QM-METAL-COMPARTE', siFuera: 'Se juntan, cierto, pero no solo se mezclan: al reaccionar pasan electrones del metal al no metal. Así se forma la sal de mesa a partir del sodio y el cloro.' },
      ],
      solucion: { texto: metal ? 'Un metal pierde electrones. Como los protones no cambian, le quedan más protones que electrones, su carga es positiva y es un catión.' : 'Un no metal gana electrones. Como los protones no cambian, le quedan más electrones que protones, su carga es negativa y es un anión.' },
    };
  }
  const AFIRMA_M = [
    ['La mayoría de los elementos son metales.', true, 'los metales ocupan la izquierda de la escalera y todo el centro, casi toda la tabla'],
    ['La mayoría de los elementos son no metales.', false, 'los no metales son pocos: solo los de la derecha de la escalera, como el oxígeno'],
    ['El mercurio es un metal líquido a temperatura ambiente.', true, 'a temperatura ambiente es el único metal líquido'],
    ['Todos los metales son sólidos a temperatura ambiente.', false, 'el mercurio es un metal y es líquido a temperatura ambiente'],
    ['Los no metales tienden a ganar electrones.', true, 'ganan electrones y quedan como aniones, como el cloro, que pasa a Cl⁻'],
    ['Los metales tienden a ganar electrones.', false, 'los metales pierden electrones y quedan como cationes, como el sodio, que pasa a Na⁺'],
    ['El silicio y el germanio son semimetales.', true, 'están pegados a la escalera, y por eso son semimetales'],
    ['El aluminio y el estaño son semimetales.', false, 'el aluminio y el estaño quedan a la izquierda de la escalera, así que son metales'],
    ['En un grupo, el carácter metálico crece hacia abajo.', true, 'por eso el cesio, más abajo en el grupo 1, es más metálico que el sodio'],
    ['En un periodo, el carácter metálico crece hacia la derecha.', false, 'crece hacia la izquierda: el sodio es más metálico que el cloro'],
  ];

  // Ejemplos de la idea 4. Comprobado aparte (scratchpad, e5-quimica/cuentas-a.py), con la tabla escrita a mano: Cu metal ·
  // S a la derecha → no metal · Si pegado → semimetal · Na → Na⁺ · Hg metal, Br no metal · Na (grupo 1) más metálico que Al
  // (13) · K (periodo 4) más que Li (2) · Mg, Si, S: metal, semimetal, no metal · grafito: no metal · B, Si, Ge: 3 de 6 ·
  // K > Ca > Ge > Br en carácter metálico · VFV · Mg < Na < K < Cs · Si: semimetal del periodo 3 · X (grupo 1), R (14), Q (17).
  const EJEMPLOS_METALES = [
    { nivel: 1, titulo: 'El cobre de un cable',
      enunciado: 'El cobre brilla, conduce la corriente y se deja estirar en alambres. ¿Es un metal, un no metal o un semimetal?',
      datos: [DM.maleable],
      figura: OBJ([{ que: 'cable', Z: 29, nombre: 'cobre' }]),
      solucion: [{ texto: 'Brillar, conducir la corriente y dejarse hilar sin romperse son las propiedades de un metal. Por eso los cables de la casa se hacen de cobre.' }],
      respuesta: 'Un metal' },
    { nivel: 1, titulo: 'De qué lado está el azufre',
      enunciado: 'El azufre (periodo 3, grupo 16) queda a la derecha de la escalera de la tabla, sin tocarla. ¿Qué clase de elemento es?',
      datos: [DM.lados, DM.semi],
      figura: TABLA0({ periodos: 4, escalera: true, resaltar: [{ Z: 16 }] }),
      solucion: [{ texto: 'A la derecha de la escalera, y fuera de la lista de semimetales, están los no metales. El azufre, además, es amarillo, opaco y quebradizo, como se espera de un no metal.' }],
      respuesta: 'Un no metal' },
    { nivel: 1, titulo: 'El germanio',
      enunciado: 'Un trozo de germanio brilla como un metal, pero conduce poco la corriente y se quiebra al golpearlo. ¿Qué clase de elemento es?',
      datos: [DM.semiProp, DM.clases],
      solucion: [{ texto: 'Brilla como un metal, pero conduce poco y se quiebra como un no metal: tiene propiedades de los dos lados, así que es un semimetal.' }],
      respuesta: 'Un semimetal' },
    { nivel: 1, titulo: 'El sodio pierde un electrón',
      enunciado: 'El sodio es un metal. Al reaccionar con el cloro, cada átomo de sodio pierde un electrón. ¿Qué clase de ion queda?',
      datos: [DM.iones],
      solucion: [{ texto: 'Al perder un electrón, le queda un protón más que electrones, así que es un ion positivo: un catión.', ecuacion: ['Na → Na⁺ + e⁻'] }],
      respuesta: ['Un catión: Na⁺'] },
    { nivel: 1, titulo: 'Dos líquidos',
      enunciado: 'A temperatura ambiente solo dos elementos son líquidos: el mercurio, que brilla y conduce, y el bromo, que no conduce. ¿Cuál de los dos es un metal?',
      datos: [DM.lados],
      solucion: [{ texto: 'Brillar y conducir la corriente son propiedades de un metal, así que el metal es el mercurio. El bromo es un no metal.' }],
      respuesta: ['El mercurio'] },
    { nivel: 2, titulo: 'Sodio o aluminio',
      enunciado: 'El sodio (grupo 1) y el aluminio (grupo 13) están en el periodo 3. ¿Cuál tiene mayor carácter metálico?',
      datos: [DM.caracter],
      solucion: [
        { texto: 'Como están en la misma fila, lo que decide es la columna.', ecuacion: [Pe('periodo 3'), ' los dos'] },
        { texto: 'En un periodo, el carácter metálico crece hacia la izquierda, así que gana el del grupo menor: el sodio, del grupo 1, está mucho más a la izquierda que el aluminio.', ecuacion: [Gr('grupo 1'), ' antes que ', Gr('grupo 13')] },
      ],
      respuesta: ['El sodio: ', Gr('grupo 1')] },
    { nivel: 2, titulo: 'Litio o potasio',
      enunciado: 'El litio (periodo 2) y el potasio (periodo 4) están en el grupo 1. ¿Cuál pierde electrones con más facilidad?',
      datos: [DM.caracter, 'Mayor carácter metálico: pierde electrones con más facilidad'],
      solucion: [
        { texto: 'Como están en la misma columna, lo que decide es la fila.', ecuacion: [Gr('grupo 1'), ' los dos'] },
        { texto: 'En un grupo, el carácter metálico crece hacia abajo, así que gana el del periodo mayor. Por eso el potasio reacciona con el agua más fuerte que el litio.', ecuacion: [Pe('periodo 4'), ' después de ', Pe('periodo 2')] },
      ],
      respuesta: ['El potasio: ', Pe('periodo 4')] },
    { nivel: 2, titulo: 'Tres del periodo 3',
      enunciado: 'El magnesio (grupo 2), el silicio (grupo 14) y el azufre (grupo 16) están en el periodo 3. ¿Qué clase de elemento es cada uno?',
      datos: [DM.lados, DM.toca],
      figura: TABLA0({ periodos: 3, escalera: true, resaltar: [{ Z: 12 }, { Z: 14 }, { Z: 16 }] }),
      solucion: [
        { texto: 'El silicio está a la derecha de la escalera y la toca: es un semimetal.' },
        { texto: 'El magnesio queda a la izquierda de la escalera, así que es un metal. El azufre está a la derecha y no la toca: es un no metal.' },
      ],
      respuesta: 'Metal, semimetal y no metal, en ese orden' },
    { nivel: 2, titulo: 'La mina del lápiz',
      enunciado: 'El grafito de un lápiz es carbono (periodo 2, grupo 14). Conduce la corriente, pero es opaco y se quiebra. ¿Es un metal?',
      datos: [DM.lados, DM.semi, DM.maleable],
      solucion: [
        { texto: 'El carbono queda a la derecha de la escalera y no está entre los semimetales: es un no metal.' },
        { texto: 'Que el grafito conduzca es una excepción, y no lo vuelve metal: un metal, además de conducir, brilla y se deja laminar.' },
      ],
      respuesta: 'No: es un no metal que conduce' },
    { nivel: 2, titulo: 'Cuántos semimetales',
      enunciado: 'De esta lista, ¿cuántos son semimetales: litio, boro, silicio, fósforo, germanio y bromo?',
      datos: [DM.semi, 'Símbolos: litio Li, boro B, silicio Si, fósforo P, germanio Ge, bromo Br'],
      solucion: [
        { texto: 'Busco cada símbolo en la lista de semimetales: están B, Si y Ge.' },
        { texto: 'Los otros tres no son semimetales: el litio es un metal, y el fósforo y el bromo son no metales.', ecuacion: ['6 − 3 = 3'] },
      ],
      respuesta: 'Tres: boro, silicio y germanio' },
    { nivel: 3, titulo: 'Cinco del periodo 4',
      enunciado: 'El potasio (grupo 1), el calcio (2), el germanio (14), el bromo (17) y el kriptón (18) están en el periodo 4. ¿Qué afirmación es correcta?',
      alternativas: ['El bromo es el de mayor carácter metálico.', 'El germanio es un metal alcalino.', 'El potasio es un no metal, porque está en el grupo 1.', 'El kriptón es un metal líquido.', 'El carácter metálico baja del potasio al bromo.'],
      datos: [DM.caracter, DM.lados, DM.semi, 'Alcalinos: grupo 1. Gases nobles: grupo 18'],
      solucion: [
        { texto: 'En un periodo, el carácter metálico crece hacia la izquierda: es máximo en el potasio y baja hacia el bromo.', ecuacion: [Gr('grupo 1'), ' → ', Gr('grupo 17')] },
        { texto: ['La ', letra('A'), ' invierte la tendencia: el bromo, a la derecha, es el menos metálico. La ', letra('B'), ' olvida que los alcalinos son del grupo 1; el germanio, del grupo 14, es un semimetal.'] },
        { texto: ['La ', letra('C'), ' olvida que el grupo 1 queda a la izquierda de la escalera, con los metales. La ', letra('D'), ' olvida que el kriptón es un gas noble: no es metal ni líquido.'] },
      ],
      respuesta: [letra('E'), ', baja del ', Gr('grupo 1'), ' al ', Gr('grupo 17')] },
    { nivel: 3, titulo: 'Verdadero o falso de metales',
      enunciado: 'Indica verdadero (V) o falso (F). I. La mayoría de los elementos son metales. II. Todos los metales son sólidos a temperatura ambiente. III. Los no metales tienden a ganar electrones.',
      alternativas: ['VVV', 'FFV', 'VFV', 'VVF', 'FFF'],
      datos: [DM.lados, DM.iones],
      solucion: [
        { texto: 'I es verdadera: a la izquierda de la escalera queda casi toda la tabla. II es falsa, porque el mercurio es un metal líquido.' },
        { texto: 'III es verdadera: los no metales ganan electrones y quedan como aniones.' },
        { texto: ['La ', letra('A'), ' y la ', letra('D'), ' olvidan el mercurio, que es un metal líquido. La ', letra('B'), ' y la ', letra('E'), ' creen que hay más no metales que metales, pero los metales ocupan casi toda la tabla.'] },
      ],
      respuesta: [letra('C'), ', VFV'] },
    { nivel: 3, titulo: 'Cuatro metales en orden',
      enunciado: 'El sodio, el potasio y el cesio están en el grupo 1 (periodos 3, 4 y 6); el magnesio, en el grupo 2 del periodo 3. Ordénalos de menor a mayor carácter metálico.',
      alternativas: ['Cs < K < Na < Mg', 'Mg < Na < K < Cs', 'Na < Mg < K < Cs', 'Mg < Cs < K < Na', 'Na < K < Cs < Mg'],
      datos: [DM.caracter, 'Símbolos: sodio Na, potasio K, cesio Cs, magnesio Mg'],
      solucion: [
        { texto: 'En el periodo 3, el magnesio está a la derecha del sodio, así que es menos metálico.', ecuacion: ['Mg < Na'] },
        { texto: 'En el grupo 1, el carácter metálico crece hacia abajo: del sodio al potasio y del potasio al cesio.', ecuacion: ['Na < K < Cs'] },
        { texto: ['La ', letra('A'), ' da el orden al revés, de mayor a menor. La ', letra('C'), ' y la ', letra('E'), ' ponen al magnesio como más metálico que el sodio, aunque está a su derecha en la misma fila.'] },
        { texto: ['La ', letra('D'), ' invierte el grupo 1: pone al sodio como el más metálico, aunque está más arriba que el potasio y el cesio.'] },
      ],
      respuesta: [letra('B'), ', Mg < Na < K < Cs'] },
    { nivel: 3, titulo: 'Un elemento del periodo 3',
      enunciado: 'Un elemento del periodo 3 brilla, conduce poco la corriente y se quiebra al golpearlo. ¿Cuál es?',
      alternativas: ['Silicio (grupo 14)', 'Sodio (grupo 1)', 'Azufre (grupo 16)', 'Aluminio (grupo 13)', 'Argón (grupo 18)'],
      datos: [DM.semiProp, DM.clases, DM.semi],
      solucion: [
        { texto: 'Brilla como un metal, pero conduce poco y es quebradizo: tiene propiedades intermedias, que son las de un semimetal.' },
        { texto: 'En el periodo 3, el único semimetal de la lista es el silicio, Si.' },
        { texto: ['La ', letra('B'), ' y la ', letra('D'), ' son metales: conducen bien y se dejan laminar. La ', letra('C'), ', el azufre, no brilla ni conduce: es un no metal.'] },
        { texto: ['La ', letra('E'), ' es un gas noble: a temperatura ambiente ni siquiera es sólido, así que no puede brillar ni quebrarse.'] },
      ],
      respuesta: [letra('A'), ', el silicio: un semimetal'] },
    { nivel: 3, titulo: 'Tres casillas del periodo 4',
      enunciado: 'En el periodo 4, X está en el grupo 1, Q en el grupo 17 y R en el grupo 14, pegado a la escalera. ¿Qué afirmación es correcta?',
      alternativas: ['X gana electrones con facilidad.', 'Q es un metal.', 'R es un gas.', 'X es el de mayor carácter metálico de los tres.', 'Q conduce la corriente mejor que X.'],
      datos: [DM.caracter, DM.lados, DM.iones],
      solucion: [
        { texto: 'X es el de más a la izquierda de la fila, así que es el más metálico: pierde electrones con facilidad y conduce bien.', ecuacion: [Gr('grupo 1'), ' antes que ', Gr('14'), ' y ', Gr('17')] },
        { texto: ['La ', letra('A'), ' le da a un metal lo que hace un no metal: X pierde electrones, no los gana. La ', letra('B'), ' y la ', letra('E'), ' olvidan que Q queda a la derecha de la escalera: es un no metal y casi no conduce.'] },
        { texto: ['La ', letra('C'), ' olvida que R, pegado a la escalera, es un semimetal sólido, como el germanio.'] },
      ],
      respuesta: [letra('D'), ', X: ', Gr('grupo 1')] },
  ];

  // «En el mundo» de la idea 4 (29 nov; docs/teoria.md, 4k): la pila de zinc y aire de los audífonos. El zinc, metal (a
  // la izquierda de la escalera), pierde electrones; el oxígeno del aire, no metal (a la derecha), los gana. La pila viene
  // con una lengüeta que tapa los agujeros del aire: mientras está puesta no da corriente; al quitarla entra el oxígeno y
  // en cerca de un minuto la pila funciona. Fuentes: Energizer, «Zinc Air Prismatic Handbook / Application Manual»
  // (la lengüeta da la vida en estante; airearla unos 30 s a 1 min antes de usarla); preguntas frecuentes de Costco y
  // Beltone sobre pilas de audífonos. La pregunta pasa al aluminio de las pilas de aluminio y aire, que se ensayan.
  // Revisión del Escribidor Escribano (28 nov): antes eran las sales de rehidratación oral y los iones Na⁺, K⁺ y Cl⁻ en la
  // sangre, pero «Mol y composición» (idea 2) cuenta el mismo suero en moles, con un hecho mejor amarrado a su regla: un
  // hecho, una vez (4k, criterio 10). Se buscó un objeto que no esté en la app (grep de «audífono» y «zinc y aire» en
  // contenido/: nada; la pila de zinc y cobre de «Electroquímica» es otra). Sin el silicio ni el foquito de Predice.
  const MUNDO_METALES = {
    hecho: 'La pila del audífono funciona recién cuando entra aire',
    parrafos: [
      'Las pilas chatas y redondas de los audífonos vienen con una lengüeta de plástico pegada encima. Mientras la lengüeta está puesta, la pila no da corriente; cuando la quitas, el aire entra por unos agujeritos y en cerca de un minuto la pila ya puede hacer funcionar el audífono.',
      ['Adentro hay polvo de zinc, un metal de la izquierda de la escalera, y del aire entra oxígeno, un no metal de la derecha. El zinc pierde electrones y el oxígeno los gana:',
        { linea: ['Zn: pierde 2 e⁻', SEP, 'O: gana 2 e⁻'] },
        'Esos electrones van del zinc al oxígeno por el circuito del audífono, y ese paso es la corriente; sin aire, el zinc no tiene a quién dárselos.'],
    ],
    figura: TABLA0({ periodos: 4, escalera: true, columna: { grupo: '3–12', color: 'h' }, resaltar: [{ Z: 8 }], rotulo: 'Zn (en «Sc a Zn») pierde; O gana' }),
    pregunta: {
      texto: 'También se ensayan pilas de aluminio y aire. ¿Qué hace el aluminio en esa pila?',
      opciones: [
        { id: 'c', texto: 'Pierde electrones, porque es un metal, como el zinc', correcta: true },
        { id: 'gana', texto: 'Gana electrones, porque se los quita al oxígeno', error: 'QM-METAL-GANA',
          siFuera: 'Es cierto que en la pila el aluminio y el oxígeno se pasan electrones. Pero ganarlos es lo que hace el oxígeno, un no metal; el aluminio está a la izquierda de la escalera, con los metales, y los pierde.' },
        { id: 'semi', texto: 'Ninguna de las dos cosas, porque es un semimetal pegado a la escalera', error: 'QM-ESCALERA-SEMIMETAL',
          siFuera: 'Es cierto que el aluminio está pegado a la escalera, pero del lado izquierdo: brilla, conduce y es un metal. Los semimetales, como el boro o el germanio, son los que bordean la escalera sin ser metales.' },
      ],
      porque: 'El aluminio está a la izquierda de la escalera, con los metales, y los metales pierden electrones. En la pila se los da al oxígeno del aire, que es un no metal y los gana, como con el zinc.',
    },
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): fuente del fabricante (Panasonic: esperar unos 60 s).
    fuente: 'Pilas de zinc y aire de los audífonos: Panasonic Energy, «Zinc Air Technologies»; Energizer, manual de aplicación.',
  };
  const metales = {
    id: 'metales-no-metales',
    titulo: 'Metales, no metales y semimetales',
    pregunta: '¿Qué dice el lugar de un elemento sobre cómo conduce la corriente?',
    temas: ['Metales, no metales y semimetales'],
    pieza: 'quim-tira',
    aprendizaje: 'Los metales, a la izquierda de la escalera, conducen y pierden electrones; los no metales, a la derecha, los ganan; los semimetales la bordean.',
    actividad: 'Cerrar un probador de foquito con distintos elementos y ubicarlos en la tabla.',
    lee: {
      tarjetas: [
        { titulo: 'Un probador casero', texto: 'Con una pila, un foquito y dos cables se arma un probador. Si lo que pones entre los dos cables deja pasar la corriente, el foquito prende.',
          pieza: 'quim-tira', dibujo: OBJ([{ que: 'probador', prende: 0, nombre: 'apagado' }, { que: 'probador', prende: 2, nombre: 'prendido' }]) },
        { titulo: 'Dos maneras de portarse', texto: 'Un metal brilla, conduce la corriente y el calor, y se deja laminar sin romperse. Un no metal no brilla, casi nunca conduce y, si es sólido, se quiebra. Por eso los cables se hacen de cobre y no de azufre.' },
        { titulo: 'La escalera', texto: 'En la tabla hay una línea gruesa en forma de escalera, que baja en zigzag por el lado derecho y separa dos zonas. En el juego, cada elemento que pruebes queda marcado en la tabla: mira de qué lado de la línea cae.' },
      ],
    },
    ejemplos: EJEMPLOS_METALES,
    juega: {
      pieza: 'quim-tira',
      consigna: 'Cierra el probador con un trozo de cada elemento. Su casilla queda marcada en la tabla, donde también está dibujada la escalera.',
      mision: {
        texto: 'Prende el foquito con un elemento que esté a la derecha de la escalera.',
        logrado: v => material(v.m)[3] > 0 && claseDe(material(v.m)[2]) !== 'metal',
        bien: 'El grafito es carbono, un no metal: que conduzca es una excepción.',
      },
      voz: 'Mira de qué lado cae cada casilla.',
      leyenda: [
        { s: 'línea gruesa', t: 'la escalera de la tabla' },
        { s: 'Al, Sn, Pb', t: 'aluminio, estaño y plomo' },
        { s: 'C, S, I', t: 'carbono (grafito), azufre y yodo' },
      ],
      controles: [{ id: 'm', etiqueta: 'Material', opciones: MATERIALES.map(m => ({ valor: m[0], texto: m[1] })) }],
      dibujo: v => { const [, , z, p] = material(v.m); return TABLA0({ periodos: 6, escalera: true, probador: { prende: p }, resaltar: [{ Z: z, color: 'h' }], rotulo: `${S118[z - 1]}: el foquito ${p ? 'prende' : 'no prende'}` }); },
      lectura: v => { const [, , z, p] = material(v.m), izq = claseDe(z) === 'metal'; return [`${Nom(z)}: a la ${izq ? 'izquierda' : 'derecha'} de la escalera. El foquito ${p ? 'prende' : 'no prende'}.`]; },
      minimo: 4,
    },
    predice: {
      pieza: 'quim-tira',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q28): el brillo del foquito depende de la pureza, la temperatura y el circuito; se pregunta
      // por la corriente comparada, y el foquito queda como dibujo del modelo.
      pregunta: 'El silicio de los chips está pegado a la escalera de la tabla. Si cierras el probador con un trozo de silicio, ¿cuánta corriente pasa, comparada con el aluminio y el azufre?',
      datos: ['Con aluminio pasa mucha corriente y el foquito prende fuerte', 'Con azufre casi no pasa corriente y el foquito no prende'],
      voz: 'Piensa entre qué dos zonas está su casilla.',
      opciones: [
        { id: 'c', texto: 'Poca: más que con azufre, mucho menos que con aluminio', correcta: true },
        { id: 'brillo', texto: 'Tanta como con aluminio: el silicio brilla', error: 'QM-METAL-BRILLO', siFuera: 'El silicio brilla, cierto, pero el brillo solo no lo hace metal. Junto a la escalera hay elementos que brillan como un metal y conducen mucho menos, y el silicio es uno de ellos.' },
        { id: 'dos', texto: 'Casi nada, como con azufre: no es un metal', error: 'QM-DOS-CLASES', siFuera: 'No es un metal, cierto, pero está pegado a la escalera, con los semimetales, que conducen un poco. Cuánto depende de su pureza y su temperatura, pero pasa mucho más que con azufre.' },
        { id: 'chip', texto: 'Más que con aluminio: por eso va en los chips', error: 'QM-CHIP', siFuera: 'Se usa en los chips, cierto, pero ahí sirve justo porque conduce poco y esa corriente se puede controlar. Un buen conductor, como el aluminio, la dejaría pasar sin control.' },
      ],
      dibujo: TABLA0({ periodos: 4, escalera: true, resaltar: [{ Z: 14, color: 'h' }] }),
      revelar: OBJ([{ que: 'probador', prende: 1, Z: 14, nombre: 'silicio' }]),
      coincide: 'Coincide: el silicio es un semimetal y conduce poco.',
      noCoincide: 'El silicio es un semimetal: conduce poco, más que un no metal y mucho menos que un metal.',
    },
    mira: {
      pieza: 'quim-tira',
      datos: { simbolos: SIMBOLOS118, marcas: {}, vista: 'tabla', periodos: 6, escalera: true,
        resaltar: [...[11, 13, 50, 82].map(x => ({ Z: x, color: 'h', desde: 1, hasta: 1 })), ...[6, 16, 53, 10].map(x => ({ Z: x, color: 'i', desde: 2, hasta: 2 })), ...SEMIMETALES.map(x => ({ Z: x, desde: 3 }))] },
      voz: 'Miremos un lado de la escalera, el otro y su borde.',
      pasos: [
        { estado: { corte: 1 }, texto: 'A la izquierda de la escalera están los metales, que ocupan casi toda la tabla: de cada cinco elementos, unos cuatro son metales.', ecuacion: ['Na, Al, Sn, Pb y todos los de transición'] },
        { estado: { corte: 2 }, texto: 'A la derecha están los no metales, que son pocos; varios de ellos, como el oxígeno y el cloro, son gases a temperatura ambiente.', ecuacion: ['C, S, I, Ne… y el hidrógeno'] },
        { estado: { corte: 3 }, texto: 'Pegados a la escalera están los semimetales, que conducen la corriente, pero poco: tienen algo de cada lado.', ecuacion: ['B, Si, Ge, As, Sb y Te'] },
        { estado: { corte: 4 }, texto: 'Un metal pierde electrones y queda como catión, un ion positivo; un no metal los gana y queda como anión. Así se unen el sodio y el cloro en la sal.', ecuacion: ['Na → Na⁺ + e⁻', SEP, 'Cl + e⁻ → Cl⁻'] },
        { estado: { corte: 5 }, texto: 'El carácter metálico crece hacia la izquierda y hacia abajo: los más metálicos, como el cesio, están en la esquina de abajo a la izquierda.', ecuacion: [Gr('grupo'), ' menor', SEP, Pe('periodo'), ' mayor'] },
        { estado: { corte: 6 }, texto: 'A temperatura ambiente, solo el mercurio y el bromo son líquidos: el mercurio es un metal y el bromo, un no metal.', ecuacion: ['Hg: metal', SEP, 'Br: no metal'] },
      ],
    },
    regla: {
      texto: 'Los metales están a la izquierda de la escalera: brillan, conducen y pierden electrones, como el sodio. Los no metales están a la derecha: casi no conducen y ganan electrones, como el cloro. Los semimetales están junto a la escalera y conducen poco, porque tienen propiedades de los dos lados.',
      ecuacion: ['semimetales: B, Si, Ge, As, Sb, Te', SEP, 'carácter metálico: crece hacia la izquierda y hacia abajo', SEP, 'líquidos: Hg (metal) y Br (no metal)', SEP, 'excepciones: el hidrógeno es no metal; el grafito conduce'],
      condicion: 'las propiedades se comparan a temperatura ambiente; al calentar o enfriar, un elemento puede cambiar de estado, y un semimetal como el silicio conduce más cuando se calienta.',
      voz: 'Ubica la casilla respecto de la escalera.',
      dibujo: TABLA0({ periodos: 6, escalera: true, resaltar: SEMIMETALES.map(x => ({ Z: x })) }),
    },
    mundo: MUNDO_METALES,
    resuelve: {
      pieza: 'quim-tira',
      generar(s) {
        // Tres elementos en L: dos de una fila y uno más abajo, en la columna del más metálico de la fila.
        const [a, b] = azar(s + 900).de([[11, 13], [12, 15], [3, 6], [19, 33], [20, 34], [11, 16]]), c = abajo(a);
        return {
          enunciado: `Ordena de menor a mayor carácter metálico: ${nom(b)} (${lugarTxt(b)}), ${nom(a)} (${lugarTxt(a)}) y ${nom(c)} (${lugarTxt(c)}).`,
          datos: [DM.caracter, `Símbolos: ${[b, a, c].map(z => `${nom(z)} ${S118[z - 1]}`).join(', ')}`],
          dibujo: TABLA0({ periodos: 6, escalera: true, resaltar: [{ Z: a }, { Z: b }, { Z: c }] }),
          pasos: [
            { tipo: 'pide', texto: 'Piden ordenar tres elementos por su carácter metálico, del menor al mayor, es decir, del que menos tiende a perder electrones al que más.' },
            { tipo: 'datos', texto: `El ${nom(a)} y el ${nom(b)} están en el periodo ${periodoDe(a)}. El ${nom(a)} y el ${nom(c)}, en el grupo ${grupoDe(a)}.` },
            { tipo: 'regla', texto: 'El carácter metálico crece hacia la izquierda en un periodo y hacia abajo en un grupo. La regla compara dentro de una fila o de una columna, así que comparo de dos en dos.' },
            { tipo: 'cuentas', texto: `En la fila, el ${nom(a)} está más a la izquierda que el ${nom(b)}, así que es más metálico. En la columna, el ${nom(c)} está más abajo que el ${nom(a)}, así que lo supera.`,
              ecuacion: [`${S118[b - 1]} < ${S118[a - 1]}`, SEP, `${S118[a - 1]} < ${S118[c - 1]}`] },
            { tipo: 'sentido', texto: `El ${nom(c)} queda abajo y a la izquierda de los otros dos, donde están los metales que pierden electrones con más facilidad. El ${nom(b)}, más a la derecha, es el menos metálico.` },
          ],
          respuesta: `${S118[b - 1]} < ${S118[a - 1]} < ${S118[c - 1]}`,
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-tira',
      voz: 'Ubica cada casilla: su lado de la escalera, su fila y su columna.',
      generar(sem) {
        const r = azar(sem * 101 + 31), tipo = sem % 5;
        return tipo === 4 ? vfDe(r, AFIRMA_M, [DM.lados, DM.iones]) : [casoCaracter, casoPerfil, casoLugar, casoIon][tipo](r);
      },
    },
  };

  // ====================================================================================================================
  // ---------- Laboratorio: «La tabla en columnas» (Mesa 5, 17 dic 2026; docs/3d.md) ----------
  // La tabla del H al Kr en 3D (quim-tabla-3d): sobre cada casilla, una columna tan alta como la propiedad elegida (cinco
  // casos: radio, ionización, electronegatividad, afinidad y carácter metálico), flechas que dicen hacia dónde crece y
  // anillos en las excepciones; sobre el hueco de la tabla, el átomo del elemento marcado con sus capas (tantas como su
  // periodo) y sus electrones de valencia. La marca recorre la tabla sola (z en auto); tocar una casilla la marca. Todo lo
  // calcula nucleo/periodica3d.js (con los datos del motor del átomo, plantillas/atomo-y-tabla/motor.js); la pieza dibuja.
  // Colores: los de la unidad (Z naranja, periodo turquesa, grupo carmín, valencia violeta), sin verde; la propiedad, que
  // no es una de esas magnitudes, en tinta (las columnas y las flechas, en tinta suave). Las demás mesas son los juegos de las cuatro ideas con el id de la idea (laboratorioJuegos):
  // la unidad no tenía laboratorio y así no se pierde nada de lo guardado.
  const PT = () => PT0 || (typeof self !== 'undefined' ? self : globalThis).Periodica3D;
  const zr = v => Math.max(1, Math.min(36, Math.round(v.z)));
  const mesaColumnas = {
    id: 'tabla-en-columnas', titulo: 'La tabla en columnas', pieza: 'quim-tabla-3d',
    consigna: 'Elige una propiedad y gira la tabla: las flechas del suelo dicen hacia dónde crece. Toca una casilla para ver su átomo.',
    controles: [
      { id: 'p', etiqueta: 'Propiedad', inicio: 'radio', opciones: [
        { valor: 'radio', texto: 'Radio atómico' }, { valor: 'ei', texto: 'Ionización' }, { valor: 'en', texto: 'Electronegatividad' },
        { valor: 'ae', texto: 'Afinidad electrónica' }, { valor: 'metal', texto: 'Carácter metálico' }] },
      { id: 'z', etiqueta: 'Elemento (Z)', color: 'c-o', min: 1, max: 36, paso: 1, inicio: 1, decimales: 0, auto: { velocidad: 1, modo: 'repite' } },
    ],
    // Tocar una casilla (o una columna): el motor da el elemento bajo el punto tocado; fuera de la tabla, el mismo.
    arrastres3d: [{ id: 'casilla', etiqueta: 'Casilla de un elemento: tócala para marcarlo', mover: (pt, v) => ({ z: PT().zEn(pt.x, pt.z) || zr(v) }) }],
    dibujo: v => ({ pieza: 'quim-tabla-3d', datos: PT().escena({ p: v.p, z: zr(v) }).datos, estado: {} }),
    lectura: v => {
      const z = zr(v), L = PT().lugar(z);
      // El grupo va en la figura (su rótulo y su franja carmín): en la lectura, a 360 px, no cabía junto al valor.
      return [`${L.s} · `, Pe(`periodo ${L.periodo}`), ' · ', PT().texto(v.p, z)];
    },
    invitaciones: [
      { texto: 'Con el radio, busca el átomo más grande de la mesa.',
        logrado: v => v.p === 'radio' && zr(v) === PT().extremo('radio', true),
        bien: 'El potasio, abajo a la izquierda: 4 capas, y su electrón de afuera queda lejos.',
        pista: 'Sigue las flechas del suelo: el radio crece hacia la izquierda y hacia abajo.' },
      { texto: 'Con la ionización, toca una casilla del periodo 2 con anillo negro.',
        logrado: v => v.p === 'ei' && PT().lugar(zr(v)).periodo === 2 && PT().esExcepcion('ei', zr(v)),
        bien: 'Rompe la tendencia: su electrón de afuera estrena el subnivel p o comparte orbital.',
        pista: 'El anillo negro al pie de una columna marca una excepción a la tendencia.' },
      { texto: 'Con la electronegatividad, encuentra el átomo que más jala los electrones.',
        logrado: v => v.p === 'en' && zr(v) === PT().extremo('en', true),
        bien: 'El flúor, arriba a la derecha: pocas capas y muchos protones jalando.',
        pista: 'Crece hacia arriba y hacia la derecha; los gases nobles no tienen valor.' },
      { texto: 'Con la afinidad, guarda el flúor y el cloro y compara sus columnas.',
        logrado: (v, guardados) => [9, 17].every(z => (guardados || []).some(g => g.p === 'ae' && Math.round(g.z) === z)),
        bien: 'El cloro libera más: el flúor es tan pequeño que sus electrones se estorban.',
        pista: 'Toca el flúor (Z = 9) y guárdalo; después, el cloro (Z = 17).',
        testigo: [{ p: 'ae', z: 9 }, { p: 'ae', z: 17 }] },
      { texto: 'Con el carácter metálico, toca un semimetal, junto a la escalera.',
        logrado: v => v.p === 'metal' && PT().clase(zr(v)) === 'semimetal',
        bien: 'Está pegado a la escalera: a un lado, los metales; al otro, los no metales.',
        pista: 'La escalera es la línea negra en escalones, a la derecha de la tabla.' },
      { texto: 'Encuentra un elemento con 4 capas y 7 electrones de valencia.',
        logrado: v => { const c = PT().capas(zr(v)); return c.niveles.length === 4 && c.valencia === 7; },
        bien: 'El bromo: periodo 4 por sus 4 capas; grupo 17 por sus 7 de valencia.',
        pista: 'Cuatro capas: la fila de adelante. Siete de valencia: a un paso del gas noble.' },
    ],
  };

  // ---------- Laboratorio: «De las tríadas a la tabla» (22 dic 2026; pedido de Karma) ----------
  // Las mismas 16 cartas en las cuatro clasificaciones de la historia (Döbereiner, Chancourtois, Mendeléiev y la de hoy):
  // cada una con su criterio (placa) y su límite. Todo lo calcula nucleo/clasificaciones3d.js; la pieza
  // quim-clasificaciones-3d dibuja. Exploración libre: sin predicciones. Colores de la unidad: Z naranja, grupo carmín.
  const CL = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/clasificaciones3d.js') : self.Clasificaciones3D);
  const clLec = v => CL().lectura(v.modo, v.foco).map(p => (typeof p === 'string' ? p : p.var === 'z' ? Pz(p.t) : Gr(p.t)));
  const mesaHistoria = {
    id: 'de-las-triadas-a-la-tabla', titulo: 'De las tríadas a la tabla', pieza: 'quim-clasificaciones-3d',
    consigna: 'Cambia de clasificación y mira cómo se reacomodan las mismas dieciséis cartas. La placa dice el criterio; el fondo, su límite.',
    controles: [
      { id: 'modo', etiqueta: 'Clasificación', inicio: 'triadas', opciones: [{ valor: 'triadas', texto: 'Tríadas (1829)' }, { valor: 'helice', texto: 'Hélice (1862)' },
        { valor: 'mendeleiev', texto: 'Mendeléiev (1871)' }, { valor: 'actual', texto: 'Hoy, por Z' }] },
      { id: 'foco', etiqueta: 'Mirar', inicio: 'halogenos', opciones: [{ valor: 'alcalinos', texto: 'Alcalinos' }, { valor: 'alcalinoterreos', texto: 'Alcalinotérreos' },
        { valor: 'anfigenos', texto: 'Anfígenos' }, { valor: 'halogenos', texto: 'Halógenos' }, { valor: 'huecos', texto: 'Ga y Ge' }, { valor: 'te-i', texto: 'Te e I' }] },
      { id: 'giro', etiqueta: 'Giro', min: -10, max: 10, paso: 5, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 2, modo: 'rebota' } },
    ],
    dibujo: v => ({ pieza: 'quim-clasificaciones-3d', datos: CL().escena({ modo: v.modo, foco: v.foco, giro: v.giro || 0 }), estado: {} }),
    lectura: clLec,
    invitaciones: [
      { texto: 'Con las tríadas, busca la familia cuyo promedio acierta mejor la masa del medio.',
        logrado: v => v.modo === 'triadas' && v.foco === CL().mejorTriada(),
        bien: `Li, Na y K: el promedio da ${CL().num(CL().triada('alcalinos').promedio, 2)} y el sodio pesa ${CL().num(CL().triada('alcalinos').real, 2)}.`,
        pista: 'Prueba cada familia: compara la flecha del promedio con la carta del medio.' },
      { texto: 'En la hélice, busca la familia que más se sale de su vertical.',
        logrado: v => v.modo === 'helice' && v.foco === CL().peorVertical(),
        bien: `Los halógenos: el yodo queda a ${Math.round(CL().desvio('halogenos').grados)}° de la vertical del cloro.`,
        pista: 'Elige «Hélice» y prueba las familias: mira la varilla de metal.' },
      { texto: 'En la hélice, busca la familia que mejor cae en una sola vertical.',
        logrado: v => v.modo === 'helice' && v.foco === CL().mejorVertical(),
        bien: `Los alcalinos: el potasio se corre apenas ${Math.round(CL().desvio('alcalinos').grados)}°. Con masas chicas, la hélice funciona.`,
        pista: 'Las masas chicas fallan menos: prueba la familia del litio.' },
      { texto: 'Busca la clasificación que dejó huecos y mira qué predijo para el galio.',
        logrado: v => v.foco === 'huecos' && CL().escena(v).cartas.some(c => c.fantasma),
        bien: `Predijo masa ${CL().PREDICCIONES.Ga.masa} para el eka-aluminio; el galio, hallado en 1875, tiene ${CL().masaTxt('Ga')}.`,
        pista: 'Elige «Ga y Ge» y recorre las clasificaciones hasta ver cartas translúcidas.' },
      { texto: 'Guarda «Te e I» con Mendeléiev y otra vez con la tabla de hoy.',
        logrado: (v, g) => (g || []).some(a => a.foco === 'te-i' && CL().excepcionTeI(a.modo)) && (g || []).some(a => a.foco === 'te-i' && CL().criterio(a.modo) === 'Z'),
        bien: 'Por masa, el Te iba antes como excepción; con Z (52 y 53), va en orden.',
        pista: 'Elige «Te e I»: guarda con Mendeléiev y otra vez con «Hoy, por Z».' },
    ],
  };

  return {
    unidad: 'quimica.tabla-periodica',
    version: '0.4.0',
    // Pasó el lector en frío y el auditor (19 nov): calidad 2, y el validador común lo exige.
    calidad: 2,
    colores: COLORES,
    // «en orden de Z» no es el «orden de reacción» de Cinética: aquí no se marca.
    glosarioSin: ['orden de reacción'],
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/quim-tira.js', '/nucleo/kit/piezas/quim-molecula.js', '/plantillas/atomo-y-tabla/motor.js', '/nucleo/periodica3d.js', '/nucleo/kit/piezas/quim-tabla-3d.js',
      '/nucleo/clasificaciones3d.js', '/nucleo/kit/piezas/quim-clasificaciones-3d.js'],
    // Tabla de letras (propuesta §7; regla letras-datos): lo que significa cada letra de los Datos.
    letras: { Z: 'número atómico', n: 'número del nivel', X: 'un elemento sin nombre', Q: 'un elemento sin nombre', R: 'un elemento sin nombre' },
    historia: {
      texto: 'En 1869, Mendeléiev ordenó los elementos conocidos buscando regularidades y dejó casillas vacías para elementos que aún no se conocían; Lothar Meyer trabajaba en clasificaciones parecidas. El orden por masa tenía anomalías que se resolvieron después, al ordenar por número atómico. La tabla de hoy resume configuraciones y propiedades, con sus excepciones.',
      pregunta: '¿Cómo predices algo que todavía nadie ha visto?',
      fuente: { titulo: 'OpenStax, Chemistry 2e, §2.5', url: 'https://openstax.org/books/chemistry-2e/pages/2-5-the-periodic-table' },
    },
    // Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso de química.
    glosario: [
      // Idea 1 (rehecha, 19 nov): cada término con 3 ejemplos; los cuatro que el Resumen muestra llevan `simple`. Ningún
      // `simple`, definición ni ejemplo dice cómo es el rubidio ni que los de una columna se parecen (es la predicción).
      { termino: 'ley periódica', formas: ['ley periódica'], def: 'Regularidad que ordena a los elementos en la tabla, según su número atómico y sus propiedades.',
        simple: 'En orden de Z, las maneras de portarse vuelven cada cierto número de elementos.',
        ejemplos: ['Por ella la tabla tiene 7 filas y 18 columnas.', 'Mendeléiev la usó en 1869 para dejar huecos en su tabla.', 'Desde 1913 se enuncia con el número atómico.'], ver: ['periodo', 'grupo'] },
      { termino: 'periodo', formas: ['periodo', 'periodos'], def: 'Fila de la tabla periódica. Hay siete, y cada una termina en un gas noble.',
        simple: 'Una fila de la tabla, que siempre termina en un gas como el helio.',
        ejemplos: ['El periodo 2 va del litio al neón: 8 elementos.', 'El sodio y el cloro están en el periodo 3.', 'El periodo 1 tiene solo dos: hidrógeno y helio.'], ver: ['grupo', 'gas noble'] },
      { termino: 'grupo', formas: ['grupo', 'grupos'], def: 'Columna de la tabla periódica, también llamada familia. Hay 18; el examen las escribe además con números romanos.',
        simple: 'Una columna de la tabla, como la del litio, el sodio y el potasio.',
        ejemplos: ['El litio, el sodio y el potasio están en el grupo 1 (IA).', 'El grupo 18 (VIIIA) es el de los gases nobles.', 'El flúor y el cloro están en el grupo 17 (VIIA).'], ver: ['periodo'] },
      { termino: 'gas noble', formas: ['gas noble', 'gases nobles'], def: 'Elemento del grupo 18 (VIIIA): un gas que casi no reacciona. Con cada uno termina un periodo.',
        simple: 'Un gas que casi no reacciona con nada, como el helio de los globos.',
        ejemplos: ['El helio de los globos (Z = 2).', 'El neón de los letreros luminosos (Z = 10).', 'El argón de los focos de filamento (Z = 18).'], ver: ['grupo', 'periodo'] },
      { termino: 'metal alcalino', formas: ['metal alcalino', 'metales alcalinos', 'alcalino', 'alcalinos'], def: 'Elemento de la familia del litio, el sodio y el potasio: el grupo 1 (IA), sin el hidrógeno.',
        ejemplos: ['El litio (Z = 3), el de las baterías.', 'El sodio (Z = 11): está, como ion, en la sal.', 'El potasio (Z = 19).'], ver: ['grupo', 'gas noble'] },
      { termino: 'alcalinotérreo', formas: ['alcalinotérreo', 'alcalinotérreos'], def: 'Elemento de la familia del berilio, el magnesio y el calcio: el grupo 2 (IIA).',
        ejemplos: ['El magnesio (Z = 12).', 'El calcio de los huesos (Z = 20).', 'El berilio (Z = 4).'], ver: ['grupo', 'metal alcalino'] },
      { termino: 'anfígeno', formas: ['anfígeno', 'anfígenos', 'calcógeno', 'calcógenos'], def: 'Elemento de la familia del oxígeno y el azufre: el grupo 16 (VIA).',
        ejemplos: ['El oxígeno del aire (Z = 8).', 'El azufre (Z = 16).', 'El selenio (Z = 34): en otros libros, un calcógeno.'], ver: ['grupo', 'halógeno'] },
      { termino: 'halógeno', formas: ['halógeno', 'halógenos'], def: 'Elemento de la familia del flúor y el cloro: el grupo 17 (VIIA).',
        ejemplos: ['El flúor (Z = 9), el de la pasta dental.', 'El cloro (Z = 17), el de la lejía.', 'El bromo (Z = 35), un líquido rojizo.'], ver: ['grupo', 'gas noble'] },
      { termino: 'metal', formas: ['metal', 'metales'], def: 'Elemento brillante que conduce la corriente y el calor y tiende a perder electrones. Ocupa la izquierda de la tabla.',
        ejemplos: ['El cobre de los cables.', 'El hierro de un clavo.', 'El sodio, un metal blando.'], ver: ['no metal', 'semimetal'] },
      { termino: 'no metal', formas: ['no metal', 'no metales'], def: 'Elemento que no conduce bien la corriente y tiende a ganar o compartir electrones. Ocupa la derecha de la tabla.',
        ejemplos: ['El azufre.', 'El cloro, un gas.', 'El oxígeno del aire.'], ver: ['metal'] },
      // Ideas 2 a 4 (fase 3, 19 nov): cada idea estrena tres palabras con `simple` y 3 ejemplos. Ningún ejemplo trae el lugar
      // del yodo ni el de la plata (lo que se predice en las ideas 2 y 3) ni dice cómo conduce el silicio (idea 4).
      { termino: 'electrones de valencia', formas: ['electrones de valencia', 'electrón de valencia', 'de valencia'],
        def: 'Los electrones del nivel más alto de un átomo: los que participan cuando se une con otros.',
        simple: 'Los electrones de más afuera del átomo, los que usa para unirse.',
        ejemplos: ['El azufre, 3s² 3p⁴, tiene 2 + 4 = 6.', 'El sodio, 3s¹, tiene 1.', 'El carbono, 2s² 2p², tiene 4.'], ver: ['grupo', 'símbolo de Lewis'] },
      { termino: 'símbolo de Lewis', formas: ['símbolo de Lewis', 'símbolos de Lewis', 'puntos de Lewis'],
        def: 'El símbolo del elemento rodeado de un punto por cada electrón de su nivel más alto.',
        simple: 'El símbolo del elemento con sus electrones de afuera dibujados como puntos.',
        ejemplos: ['El nitrógeno lleva 5 puntos.', 'El sodio lleva 1 punto.', 'El helio lleva 2 puntos.'], ver: ['electrones de valencia'] },
      { termino: 'elemento representativo', formas: ['elemento representativo', 'elementos representativos', 'representativo', 'representativos'],
        def: 'Elemento de los grupos A (columnas 1, 2 y 13 a 18): su configuración termina en s o en p.',
        simple: 'Un elemento de las columnas de los extremos, como el sodio o el cloro.',
        ejemplos: ['El sodio, que termina en 3s¹.', 'El azufre, que termina en 3s² 3p⁴.', 'El hierro no lo es: termina en 3d⁶.'], ver: ['grupo', 'bloque'] },
      { termino: 'bloque', formas: ['bloque', 'bloques'], def: 'Zona de la tabla según el subnivel donde cae el último electrón: s, p, d o f.',
        simple: 'Una zona de la tabla, según el subnivel donde cae el último electrón.',
        ejemplos: ['El calcio, [Ar] 4s², es del bloque s.', 'El cloro, que termina en 3p⁵, es del bloque p.', 'El hierro, [Ar] 4s² 3d⁶, es del bloque d.'], ver: ['metal de transición'] },
      { termino: 'metal de transición', formas: ['metal de transición', 'metales de transición', 'de transición'],
        def: 'Elemento del bloque d (grupos B, columnas 3 a 12): su configuración termina en d.',
        simple: 'Un metal del centro de la tabla, como el hierro o el cobre.',
        ejemplos: ['El hierro de un clavo.', 'El titanio, [Ar] 4s² 3d².', 'El cinc, [Ar] 4s² 3d¹⁰.'], ver: ['bloque', 'transición interna'] },
      { termino: 'transición interna', formas: ['transición interna'], def: 'Nombre de los elementos del bloque f: los que van en las dos filas de abajo de la tabla.',
        simple: 'Los elementos de las dos filas que van aparte, abajo, como el uranio.',
        ejemplos: ['Los lantánidos, que siguen al lantano.', 'El uranio, del bloque f.', 'El hierro no lo es: termina en d.'], ver: ['bloque'] },
      { termino: 'semimetal', formas: ['semimetal', 'semimetales'], def: 'Elemento cuya casilla está a la derecha de la escalera y la toca: boro, silicio, germanio, arsénico, antimonio, telurio.',
        simple: 'Un elemento de la orilla de la escalera, como el boro o el germanio.',
        ejemplos: ['El boro (B).', 'El germanio (Ge).', 'El arsénico (As).'], ver: ['metal', 'no metal'] },
      { termino: 'carácter metálico', formas: ['carácter metálico'], def: 'Con qué facilidad pierde electrones un elemento. En la tabla, crece hacia la izquierda y hacia abajo.',
        simple: 'Qué tan metal es un elemento: el sodio lo es más que el azufre.',
        ejemplos: ['El potasio tiene más que el litio: está más abajo.', 'El sodio tiene más que el aluminio: está más a la izquierda.', 'El cesio tiene más que el sodio.'], ver: ['metal'] },
      { termino: 'maleable', formas: ['maleable', 'maleables'], def: 'Dicho de un material que se deja laminar, es decir, aplastar en láminas, sin romperse.',
        simple: 'Que se puede aplastar en láminas sin romperse, como el papel de aluminio.',
        ejemplos: ['El papel de aluminio.', 'Una lámina de cobre.', 'El pan de oro de un retablo.'], ver: ['metal'] },
    ],
    ideas: [ley, ubicacion, bloquesT, metales],
    laboratorio: [mesaColumnas, mesaHistoria],
    laboratorioIdeas: { 'tabla-en-columnas': ['periodos-grupos-bloques', 'ubicacion-lewis', 'metales-no-metales'], 'de-las-triadas-a-la-tabla': ['periodos-grupos-bloques'] },
    laboratorioJuegos: 'id-de-idea',
  };
});
