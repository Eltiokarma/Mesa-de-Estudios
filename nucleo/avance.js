/*
 * Avance honesto por unidad (P0-A del recorrido, 14 nov 2026): abrir no es estudiar.
 * Cuatro niveles, cada uno con su evidencia (docs/pogil-v2-rive.md §0, «Medición»; docs/recorrido.md):
 *   0 · Visitada      la abrió, tocó un ejercicio o jugó en el laboratorio (est.vistas[unidad]: solo fecha de visita)
 *   1 · La estudié    terminó todas las ideas de su teoría, o la marcó él mismo («Ya la estudié»: est.marcadas)
 *   2 · Con ayuda     acertó 3 o más preguntas con retroalimentación (predicciones, práctica, «Ahora tú», previos)
 *   3 · Sin ayuda     sacó 4 de 5 o más en un simulacro de la unidad (sin pistas)
 *   4 · La recuerdo   acertó su repaso otro día (est.repaso[unidad]: aciertos en un día distinto al de entrada)
 * El nivel es el más alto alcanzado; cada nivel dice qué falta para el siguiente. Funciones puras: sirven en el
 * navegador (window.Avance) y en Node (pruebas). Nada de esto toca las respuestas ni los eventos guardados.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Avance = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const NIVELES = ['Visitada', 'La estudié', 'Con ayuda', 'Sin ayuda', 'La recuerdo'];
  const MIN_AYUDA = 3;          // aciertos con retroalimentación para «con ayuda»
  const MIN_SOLO = 0.8;         // proporción del simulacro para «sin ayuda» (4 de 5)
  const CON_AYUDA = new Set(['prediccion', 'previo', 'repaso-item']);

  // Índice por unidad de los eventos del alumno: aciertos con ayuda y mejor simulacro. Se arma una vez por pantalla.
  function indice(eventos, alumno) {
    const ix = {};
    const de = u => ix[u] || (ix[u] = { ayuda: 0, mejor: 0, toques: 0 });
    for (const e of eventos || []) {
      if (!e || !e.unidad || (alumno && e.alumno && e.alumno !== alumno)) continue;
      const f = de(e.unidad);
      f.toques++;
      if ((CON_AYUDA.has(e.tipo) || (e.tipo === 'teoria' && e.momento === 'ahora-tu')) && e.correcta) f.ayuda++;
      if (e.tipo === 'examen' && e.total) f.mejor = Math.max(f.mejor, e.aciertos / e.total);
    }
    return ix;
  }

  // Teoría completa: todas sus ideas terminadas (est.teoria[u].ideas[*].hecha), según cuántas ideas tiene la unidad.
  function teoriaCompleta(est, u) {
    const n = u && u.teoria && u.teoria.ideas;
    if (!n) return false;
    const st = ((est.teoria || {})[u.id] || {}).ideas || {};
    return Object.values(st).filter(i => i && i.hecha).length >= n;
  }

  // nivel(est, unidad, ix) → { nivel: -1..4, nombre, visita, estudio, ayuda, solo, recuerdo, falta }
  function nivel(est, u, ix) {
    const id = u.id, f = (ix || {})[id] || { ayuda: 0, mejor: 0, toques: 0 };
    const ex = (est.examenes || {})[id] || {};
    const mejorEx = Math.max(f.mejor, ex.mejor || 0, ex.ultimo && ex.ultimo.total ? ex.ultimo.aciertos / ex.ultimo.total : 0);
    const rp = (est.repaso || {})[id];
    const r = {
      visita: !!((est.vistas || {})[id] || f.toques || (est.teoria || {})[id] || ex.ultimo || rp || (est.marcadas || {})[id]),
      estudio: teoriaCompleta(est, u) || !!(est.marcadas || {})[id],
      ayuda: f.ayuda >= MIN_AYUDA,
      solo: mejorEx >= MIN_SOLO - 1e-9,
      recuerdo: !!(rp && rp.aciertos > 0 && rp.ultimo && rp.desde && rp.ultimo !== rp.desde),
    };
    r.nivel = r.recuerdo ? 4 : r.solo ? 3 : r.ayuda ? 2 : r.estudio ? 1 : r.visita ? 0 : -1;
    r.nombre = r.nivel >= 0 ? NIVELES[r.nivel] : 'Sin empezar';
    r.falta = r.nivel < 1 ? 'Termina su teoría o márcala como estudiada.'
      : r.nivel < 2 ? `Acierta ${MIN_AYUDA - Math.min(MIN_AYUDA, f.ayuda)} preguntas más en sus ejercicios.`
      : r.nivel < 3 ? 'Saca 4 de 5 en un simulacro de la unidad.'
      : r.nivel < 4 ? 'Acierta su repaso otro día.' : '';
    return r;
  }

  // Unidades estudiadas (nivel 1 o más) de una lista: lo que mide el porcentaje del temario.
  const estudiadas = (est, unidades, ix) => unidades.filter(u => nivel(est, u, ix).nivel >= 1).length;

  /*
   * Migración (una vez): hasta el 14 nov, est.vistas mezclaba «abrí algo» con «la marqué como estudiada». No se puede
   * separar después, así que todo queda como visita y el alumno vuelve a marcar lo que de verdad estudió. Las fechas,
   * las respuestas y los eventos no cambian. est.avanceV marca que ya se migró.
   */
  function migrar(est) {
    let cambio = false;
    if (!(est.avanceV >= 1)) {
      est.vistas = est.vistas && typeof est.vistas === 'object' ? est.vistas : {};
      est.marcadas = est.marcadas && typeof est.marcadas === 'object' ? est.marcadas : {};
      est.avanceV = 1;
      cambio = true;
    }
    for (const pt of PARTICIONES) {
      // Antes de mudar (la idea que se va todavía está en la unidad vieja), o después para quien ya mudó.
      if (pt.estudiada && conservaEstudio(est, pt)) cambio = true;
      if (partir(est, pt)) cambio = true;
      if (pt.sinHuella && sinHuella(est, pt.sinHuella.en || pt.de, pt.sinHuella)) cambio = true;
    }
    // 18 nov (auditoría de MRUV, A1): pendiente-aceleracion conservó su id con otra Predice en la unidad nueva; después de
    // la partición, una predicción suya sin huella es de la pregunta vieja (también la «c») y se vuelve a preguntar.
    if (sinHuella(est, 'fisica.mruv-y-caida-libre', { marca: 'reinicioVT', ideas: ['pendiente-aceleracion'] })) cambio = true;
    // 19 nov (etapa 5, fase 3): en Propiedades periódicas, `energia-ionizacion` conservó su id con otra Predice (fósforo y
    // azufre en vez de nitrógeno y oxígeno). Después de la partición partidoTP, una predicción suya sin huella es de la
    // pregunta vieja y se vuelve a preguntar, una vez. Las otras dos ideas que vinieron conservan su pregunta y sus ids.
    if (sinHuella(est, 'quimica.propiedades-periodicas', { marca: 'prediccionTP2', ideas: ['energia-ionizacion'] })) cambio = true;
    // 19 nov (etapa 6): en Geometría molecular, `forma-polaridad` conservó su id con otra Predice (el CH₂Cl₂ en vez del CO₂).
    // Después de la partición partidoEN, una predicción suya sin huella es de la pregunta vieja y se vuelve a preguntar, una vez.
    if (sinHuella(est, 'quimica.geometria-molecular', { marca: 'prediccionEN2', ideas: ['forma-polaridad'] })) cambio = true;
    // 19 nov (etapa 6, «Estática»): la unidad se rehizo con seis ideas. Cinco conservan su id con otra Predice: una
    // predicción suya sin huella es de la pregunta vieja y se vuelve a preguntar, una vez (prediccionES). La idea vieja
    // `polea-movil` se fue (su contenido pasó a las ideas 2 y 4) y entró `cuerpo-rigido`: quien había terminado las seis
    // de antes conserva «Ya la estudié» (estudiadaES), y la idea nueva le queda por hacer.
    if (sinHuella(est, 'fisica.estatica', { marca: 'prediccionES', ideas: ['diagrama-y-parejas', 'nudo-en-equilibrio', 'rozamiento-se-ajusta', 'resorte-proporcional', 'torque-y-brazo'] })) cambio = true;
    if (conservaEstudio(est, { de: 'fisica.estatica', a: 'fisica.estatica', estudiada: { marca: 'estudiadaES', fecha: '2026-11-19',
      ideas: ['diagrama-y-parejas', 'nudo-en-equilibrio', 'rozamiento-se-ajusta', 'resorte-proporcional', 'torque-y-brazo', 'polea-movil'] } })) cambio = true;
    // 19 nov (etapa 7, «Dinámica»): la unidad se rehizo con sus seis ids, todos con otra Predice. Una predicción suya sin
    // huella es de la pregunta vieja y se vuelve a preguntar, una vez (prediccionDN). No sumó ni quitó ideas: «Ya la
    // estudié» no se toca.
    if (sinHuella(est, 'fisica.dinamica', { marca: 'prediccionDN', ideas: ['fuerza-neta-acelera', 'masa-y-peso', 'rozamiento-en-movimiento', 'plano-y-polea', 'ascensor-y-marcos', 'centripeta-es-resultante'] })) cambio = true;
    // 19 nov (etapa 6): seis unidades más se rehicieron conservando los ids de sus ideas, con otra Predice. Una predicción
    // suya sin huella es de la pregunta vieja y se vuelve a preguntar, una vez (cada unidad con su marca). Las que sumaron
    // ideas (División, Polígonos, Verdades y mentiras, Analogías) le dejan «Ya la estudié» a quien había terminado todas
    // las de antes; las nuevas le quedan por hacer. Polígonos perdió `trapezoides` (pasó a la idea del trapecio).
    for (const r of REHECHAS_E6) {
      if (sinHuella(est, r.u, { marca: r.p, ideas: r.cambian })) cambio = true;
      if (r.e && conservaEstudio(est, { de: r.u, a: r.u, estudiada: { marca: r.e, fecha: '2026-11-19', ideas: r.antes } })) cambio = true;
    }
    // Etapa 9 (22 nov): Impulso y choques conserva cinco ids con otra Predice y añade cantidad-movimiento.
    // Quien terminó las cinco conserva «Ya la estudié»; la nueva idea queda pendiente.
    if (sinHuella(est, 'fisica.impulso-y-choques', { marca: 'prediccionIC9',
      ideas: ['impulso', 'conservacion', 'elastico-inelastico', 'restitucion', 'centro-masa'] })) cambio = true;
    if (conservaEstudio(est, { de: 'fisica.impulso-y-choques', a: 'fisica.impulso-y-choques',
      estudiada: { marca: 'estudiadaIC9', fecha: '2026-11-22',
        ideas: ['impulso', 'conservacion', 'elastico-inelastico', 'restitucion', 'centro-masa'] } })) cambio = true;
    // 22 nov (etapa 10, Gravitación): cambian las cuatro predicciones antiguas y se añaden energía y escape.
    // Se conserva el estudio de quien terminó las cuatro ideas anteriores; las dos nuevas quedan pendientes.
    if (sinHuella(est, 'fisica.gravitacion', { marca: 'prediccionGV',
      ideas: ['cuadrado-inverso', 'campo-gravitatorio', 'orbita-circular', 'leyes-de-kepler'] })) cambio = true;
    if (conservaEstudio(est, { de: 'fisica.gravitacion', a: 'fisica.gravitacion',
      estudiada: { marca: 'estudiadaGV', fecha: '2026-11-22',
        ideas: ['cuadrado-inverso', 'campo-gravitatorio', 'orbita-circular', 'leyes-de-kepler'] } })) cambio = true;
    // 22 dic 2026 (auditoría del laboratorio): en MCD y MCM salió la mesa `ladrillos-cubo`; su escena vive en la mesa
    // `caja-que-se-llena` (caso «ladrillos»). Los casos guardados se mudan con sus valores traducidos (L pasa a ser «Tu
    // medida»). Los logros de la mesa vieja se quedan guardados sin mostrarse: sus retos no pasaron a la mesa nueva.
    if (mesaRetirada(est, { marca: 'mesaLadrillosMCD', unidad: 'aritmetica.mcd-y-mcm', de: 'ladrillos-cubo', a: 'caja-que-se-llena',
      valores: v => ({ caso: 'ladrillos', a: v.a, b: v.b, c: v.c, m: v.L, t: 0 }) })) cambio = true;
    // Lo mismo en programación lineal: salió «El techo de Z» (`techo-z`); sus casos pasan a «Z que gira y se desliza»
    // (`nivel-libre`), que tiene la misma región y el mismo Z. Un p o un k negativo, que allá no existe, queda en 0.
    if (mesaRetirada(est, { marca: 'mesaTechoZPL', unidad: 'algebra.programacion-lineal', de: 'techo-z', a: 'nivel-libre',
      valores: v => ({ p: Math.max(0, Math.min(4, +v.p || 0)), q: Math.max(0, Math.min(4, +v.q || 0)), k: Math.max(0, Math.min(30, +v.k || 0)) }) })) cambio = true;
    // Y en textos discontinuos: salió «El gráfico de la cooperativa» (`clave`), que repetía el juego de la idea 2; sus casos
    // pasan a «El eje libre» con la venta de Juliaca de aquel gráfico (88 t). Pasan dos retos: el de las cuatro veces (eje
    // desde 80 t) ya cumple «al menos tres veces», y el del eje a medio camino es el mismo. El de guardar dos ejes pide más
    // allá: queda guardado sin mostrarse.
    if (mesaRetirada(est, { marca: 'mesaClaveTD', unidad: 'razonamiento-verbal.textos-discontinuos', de: 'clave', a: 'eje-libre',
      valores: v => ({ min: +v.min || 0, j: 88 }), retos: { 0: 0, 1: 4 } })) cambio = true;
    // Etapa 19 (23 dic): Lectura en inglés se rehizo (docs/etapa19/propuesta-verbal-ingles.md). Salen dos mesas. «Palabras
    // que engañan» (`palabras`) pasa a la mesa de la idea 1 (`palabras-que-enganan`), con otro aviso: «Actually» (a) e
    // «library» (b) siguen ahí; las demás palabras no, y quedan en «library». Sus retos no pasaron: se quedan guardados
    // sin mostrarse. «Stated or not stated» (`stated`) pasa a `stated-or-not` con los mismos controles y los mismos
    // cuatro retos, en el mismo orden.
    if (mesaRetirada(est, { marca: 'mesaPalabrasLEI', unidad: 'razonamiento-verbal.lectura-en-ingles', de: 'palabras', a: 'palabras-que-enganan',
      valores: v => ({ k: v.k === 'a' ? 2 : 1, s: 'par' }) })) cambio = true;
    if (mesaRetirada(est, { marca: 'mesaStatedLEI', unidad: 'razonamiento-verbal.lectura-en-ingles', de: 'stated', a: 'stated-or-not',
      valores: v => ({ k: ['stated', 'false', 'notstated'].includes(v.k) ? v.k : 'stated', f: ['o1', 'o2', 'o3'].includes(v.f) ? v.f : 'o3' }),
      retos: { 0: 0, 1: 1, 2: 2, 3: 3 } })) cambio = true;
    // Etapa 19 (23 dic): Textos filosóficos y científicos se rehizo (docs/etapa19/propuesta-verbal-filosoficos.md). Salen
    // dos mesas. «El informe» (`informe`) pasa a «Las lombrices del biohuerto» (`cuaderno`): la oración de la hipótesis
    // (k 3) pasa a la que propone (k 4) y las demás, a la 1; su reto de la hipótesis es el reto 1 de la mesa nueva, y los
    // otros se quedan guardados sin mostrarse. «El texto de la amistad» (`amistad`) pasa a «¿Quién es un amigo?» (`amigo`),
    // que juega con casos y no con oraciones: sus casos empiezan en el caso 1, y sus retos no pasan.
    if (mesaRetirada(est, { marca: 'mesaInformeTFC', unidad: 'razonamiento-verbal.textos-filosoficos-y-cientificos', de: 'informe', a: 'cuaderno',
      valores: v => ({ k: +v.k === 3 ? 4 : 1 }), retos: { 0: 1 } })) cambio = true;
    if (mesaRetirada(est, { marca: 'mesaAmistadTFC', unidad: 'razonamiento-verbal.textos-filosoficos-y-cientificos', de: 'amistad', a: 'amigo',
      valores: () => ({ k: 1 }) })) cambio = true;
    // Mesas 1 a 6 (22 dic 2026): en Rutas y visualización espacial salió «La caja que se estira» (`caja-que-crece`); sus
    // casos pasan a «La caja que gira» (`caja-que-gira`), que ahora llega a las mismas medidas (4 × 3 × 2): la caja
    // guardada es la misma caja, con la primera ruta (k = 1). Los retos son otros: no se pasa ninguno.
    if (mesaRetirada(est, { marca: 'mesaCajaRutasRM', unidad: 'razonamiento-matematico.rutas-y-visualizacion-espacial', de: 'caja-que-crece', a: 'caja-que-gira',
      valores: v => { const e = (x, max) => Math.max(1, Math.min(max, Math.round(+x) || 1)); return { a: e(v.a, 4), b: e(v.b, 3), c: e(v.c, 2), k: 1 }; } })) cambio = true;
    // 23 dic 2026 (etapa 18): Conjuntos se rehízo y su laboratorio dejó dos mesas. «Pares en los dos órdenes»
    // (`pares-orden`) era la mesa de la idea `cartesiano`; su escena, la tabla de platos por bebidas, es hoy el juego de esa
    // idea. Sus casos pasan a `juego-cartesiano` (vuelve solo para quien tiene casos: juegosGuardados) con cuántos platos y
    // cuántas bebidas, dentro de 1 a 4. El orden (A × B o B × A) no pasa: el juego solo arma A × B. Los juegos no traen
    // retos, así que los logros de la mesa vieja se quedan guardados sin mostrarse. La otra mesa que salió, «Tres conjuntos»
    // (`tres-conjuntos`), no tiene a dónde ir (una operación con tres conjuntos y una zona): sus casos no se tocan.
    if (mesaRetirada(est, { marca: 'mesaParesCJ', unidad: 'aritmetica.conjuntos', de: 'pares-orden', a: 'juego-cartesiano',
      valores: v => { const de1a4 = x => Math.max(1, Math.min(4, Math.round(+x) || 1)); return { p: de1a4(v.a), b: de1a4(v.b) }; } })) cambio = true;
    // 23 dic 2026 (etapa 19, tanda 2): en Inducción, dos retos de mesa conservan su posición y hoy piden otra cosa: el 4.º
    // de «espira-sombra-3d» (era dejar el flujo a la mitad; hoy, igual de grande y negativo) y el 3.º de «espira-gira» (era
    // lograr 0,15 Wb; hoy, 45° con el campo al máximo). Los logros se guardan por posición: quien logró el de antes
    // aparecería con el de hoy logrado. Ese logro, y la ayuda vista, salen de la lista y quedan en `retosAntes`.
    if (retoCambiado(est, { marca: 'retosIE19', unidad: 'fisica.induccion-electromagnetica', retos: { 'espira-sombra-3d': [3], 'espira-gira': [2] } })) cambio = true;
    if (juegosCambiados(est)) cambio = true;
    return cambio;
  }
  // 23 dic 2026: juegos de una idea que siguen con su id pero con otros controles (la unidad se rehízo). Un caso guardado
  // con los controles viejos dejaba de verse, o abría con un valor que ya no existe. Aquí cada idea dice cómo se lee un
  // caso viejo en el juego nuevo, o { mesa, valores } si solo una mesa libre lo muestra tal cual; devuelve null si el caso ya es del juego nuevo. Los
  // valores de antes quedan en `valoresAntes`: nada se borra. No lleva marca: aplicarla otra vez no cambia nada.
  const entre = (v, a, b, si) => { const n = v === undefined || v === null || v === '' ? NaN : +v; return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : si; };
  // Lo mismo, llevado además al paso del control nuevo (cuando el paso de antes no cae en la grilla de hoy).
  const enPaso = (v, a, b, p, si) => Math.round((a + Math.round((entre(v, a, b, si) - a) / p) * p) * 1e6) / 1e6;
  // ¿El caso se guardó con una versión de la unidad anterior a `hoy`? (cada caso lleva la versión de su unidad; sin ella es de antes).
  const versionMenor = (x, hoy) => { const a = String(x || '0').split('.').map(Number), b = hoy.split('.').map(Number);
    for (let k = 0; k < 3; k++) if ((a[k] || 0) !== (b[k] || 0)) return (a[k] || 0) < (b[k] || 0); return false; };
  const JUEGOS_CAMBIADOS = {
    // Etapa 20 (23 dic): Ruedas, poleas y engranajes. Los tres juegos de antes suman «Vueltas de A» (t, empieza en 0).
    // Los mismos dientes de B, en la grilla de hoy (8 a 48, de 4 en 4); el mismo radio de B y la misma faja; el mismo C.
    'razonamiento-matematico.ruedas-poleas-engranajes': {
      engranajes: v => (v.zb !== undefined ? null : { zb: enPaso(v.z, 8, 48, 4, 16), t: 0 }),
      faja: v => (v.t !== undefined ? null : { rb: enPaso(v.rb, 2, 12, 1, 4), c: v.c === 'cruzada' ? 'cruzada' : 'abierta', t: 0 }),
      'mismo-eje': v => (v.t !== undefined ? null : { rc: enPaso(v.rc, 2, 6, 1, 2), t: 0 }),
    },
    // Etapa 20 (23 dic): Rutas y visualización espacial. El plano suma la ruta k y llega a 4 × 3 cuadras (antes 5 × 4);
    // la caja de antes era el cubo de 1 con 6 rutas: hoy es el ancho a (1 a 3) y la ruta k (1 a 12). Las pilas de antes
    // (1 a 4) son las mismas cuatro de hoy, con letra: 1 → A, 2 → E, 3 → B, 4 → D.
    'razonamiento-matematico.rutas-y-visualizacion-espacial': {
      'rutas-en-el-plano': v => (v.k !== undefined ? null : { m: entre(v.m, 1, 4, 2), n: entre(v.n, 1, 3, 2), k: 1 }),
      'rutas-en-el-espacio': v => (v.a !== undefined ? null : { a: 1, k: entre(v.k, 1, 6, 1) }),
      vistas: v => (typeof v.p === 'string' ? null : { p: ['A', 'E', 'B', 'D'][entre(v.p, 1, 4, 1) - 1] }),
    },
    'aritmetica.estadistica': {
      graficos: v => (v.p !== undefined ? null : { mesa: 'cuatro-barras', valores: { f0: entre(v.c, 2, 14, 8), f1: 5, f2: 3, f3: 4 } }),   // las cuatro barras de antes
      centrales: v => (v.orden !== undefined ? null : v.u > 20 ? { mesa: 'cinco-datos', valores: { x1: 2, x2: 4, x3: 4, x4: 9, x5: entre(v.u, 1, 30, 5) } }
        : { u: entre(v.u, 1, 20, 5), orden: 'no' }),
      dispersion: v => (v.b !== undefined ? null : { a: entre(v.a, 0, 8, 6), b: entre(v.a, 0, 8, 6) / 2 }),   // los de adentro estaban a la mitad
    },
    'algebra.exponenciales-y-logaritmos': {
      // El punto rotulado era (b; 1). La base 1/2 salió: (1/2; 1) en ella es (1/2; −1) en base 2.
      logaritmica: v => (v.y !== undefined ? null : v.b === '1/2' ? { b: '2', y: -1 } : { b: v.b === '3' ? '3' : '2', y: 1 }),
      // Las bases eran los números 2 y 3; ahora son textos. Sin esto, «Abrir» devolvía la base 3 a la 2.
      inecuaciones: v => (typeof v.b !== 'number' ? null : { b: String(v.b), c: entre(v.c, -1, 2, 1) }),
    },
    'aritmetica.analisis-combinatorio': {
      variaciones: v => { const w = { n: entre(v.n, 4, 7, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null
        : { mesa: 'casilleros-libres', valores: { n: entre(v.n, 2, 10, 5), r: entre(v.r, 1, 6, 2), rep: 'no' } }; },
      circular: v => (v.orden !== undefined ? null : { orden: 'BCD', g: 1 }),   // la misma ronda, girada
      repeticion: v => (v.a !== undefined ? null
        : Object.assign({ num: 'no' }, { ANA: { a: 2, l: 1 }, OSO: { a: 2, l: 1 }, CASA: { a: 2, l: 1 }, PAPA: { a: 2, l: 2 }, LOLA: { a: 1, l: 2 } }[v.p] || { a: 1, l: 1 })),
      combinaciones: v => { const w = { n: entre(v.n, 4, 6, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null
        : { mesa: 'grupos-ordenes', valores: { n: entre(v.n, 1, 8, 4), r: entre(v.r, 0, 8, 2) } }; },
    },
    'geometria.geometria-analitica': {
      'distancia-y-division': v => (v.t !== undefined ? null : { mesa: 'reparto-libre', valores: { ax: -4, ay: -2, bx: 4, by: 4, m: +String(v.raz || '1:1').split(':')[0], k: +String(v.raz || '1:1').split(':')[1] } }),
      // Con bx = −2 la recta era vertical, por A(−2; −1); el juego nuevo ya no la permite.
      'pendiente-y-recta': v => (v.bx === undefined || v.bx >= -1 ? null : { mesa: 'recta-y-punto', valores: { ax: -2, ay: -1, bx: -2, by: +v.by === -1 ? 0 : entre(v.by, -4, 4, 3), px: -1, py: 3 } }),
      // La recta era 3x + 4y − 12 = 0, por (0; 3) y (4; 0), y lo que se guardaba era el punto P.
      'distancia-punto-recta': v => (v.q !== undefined ? null : { mesa: 'recta-y-punto', valores: { ax: 0, ay: 3, bx: 4, by: 0, px: entre(v.x, -5, 5, -2), py: entre(v.y, -4, 4, -2) } }),
      parabola: v => (v.p === undefined || v.p <= 1.5 ? null : { p: 1.5, t: entre(v.t, -4, 4, 2) }),
      elipse: v => (v.c !== undefined ? null : { mesa: 'elipse-libre', valores: { a: 5, b: 3, t: entre(v.t, 0, 345, 60) } }),   // c era 4
    },
    'quimica.ambiente-y-quimica-aplicada': {
      'filtrar-no-desinfecta': v => (v.c !== undefined ? null : { c: 'justa', e: entre(v.e, 1, 3, 1) }),   // la planta de antes coagulaba bien
      'polimeros-adicion': v => (v.m !== undefined ? null : { m: 'etileno', n: entre(v.n, 2, 4, 2) }),   // solo había etileno
    },
    'quimica.recursos-naturales': {
      octanaje: v => (v.m !== undefined ? null : { m: 'a', o: entre(v.o, 80, 100, 85) }),   // no había motor: abre en el A, con su octanaje
    },
    // Etapa 18 (23 dic 2026): ocho unidades más. Cada regla dice qué conserva. Donde el id de la idea es también el de
    // una mesa propia (deícticos y emisor-destinatario), la regla mira la mesa del caso: solo toca `juego-<idea>`.
    // Dos entradas son de mesas propias que redujeron sus controles con el mismo id (`lineas-sueltas` y `cosenos-libre`):
    // la búsqueda es por el id de la mesa del caso, así que valen igual.
    'algebra.numeros-reales': {
      // El factor c es hoy k (de −2 a 2: un −3 queda en −2, con el mismo signo y el mismo orden); no se sumaba nada: m = 0.
      orden: v => (v.k !== undefined ? null : { a: enPaso(v.a, -4, 4, 1, -2), b: enPaso(v.b, -4, 4, 1, 3), k: enPaso(v.c, -2, 2, 1, 2), m: 0 }),
      // S era [0; b] o [0; b⟩, con cotas desde b. Hoy S = [0; b] ∪ {c}: con c = 0 es el mismo tramo y las mismas cotas (el extremo abierto no pasa).
      acotados: v => (v.c !== undefined ? null : { b: enPaso(v.b, 1, 5, 1, 3), c: 0 }),
    },
    'aritmetica.conjuntos': {
      // U era del 1 al 9 con B fijo; hoy es una tómbola del 1 al 20. Solo «x es par» sigue; lo demás abre como empieza el juego.
      pertenencia: v => (v.x !== undefined ? null : { c: 'par', x: 7 }),
      // La misma operación, sin la sonda; la unión y la diferencia simétrica ya no están: abre en la primera.
      operaciones: v => (v.z === undefined ? null : { o: ['A ∩ B', 'A − B', 'B − A', 'A′'].includes(v.o) ? v.o : 'A ∩ B' }),
      // Mismos grupos (fútbol y vóley); «los dos» llega hoy hasta 4.
      conteo: v => (v.x > 4 ? { a: enPaso(v.a, 4, 20, 1, 14), b: enPaso(v.b, 4, 20, 1, 9), x: 4 } : null),
      // Cuántos elementos tiene A (el vacío ya no está: queda en 1), con la primera lonchera, la vacía.
      potencia: v => (v.i !== undefined ? null : { k: enPaso(v.k, 1, 3, 1, 2), i: 1 }),
      // n(A) filas y n(B) columnas: hoy platos y bebidas. Los casos mudados de `pares-orden` ya traen p: no se tocan.
      cartesiano: v => (v.p !== undefined ? null : { p: enPaso(v.a, 1, 4, 1, 2), b: enPaso(v.b, 1, 4, 1, 2) }),
    },
    'razonamiento-matematico.trazos-y-perimetros': {
      // Los mismos impares: el cuadrado (0) es el marco; una diagonal (2); dos diagonales (4) es la barra con la diagonal.
      // La figura en dos partes no tiene par: abre como empieza el juego.
      'un-solo-trazo': v => (v.dis !== undefined ? null : { dis: { cuadrado: 'marco', diagonal: 'diagonal', sobre: 'cruz' }[v.fig] || 'marco', ini: 'A' }),
      // La misma ventana de 6 × 4 cm y el mismo tramo repetido, con otro nombre.
      'recorrido-minimo': v => { const w = { tc: 'medio', tcu: 'vertical', lcr: 'horizontal' }[v.rep]; return w ? { rep: w } : null; },
      // Las mismas gradas en 10 × 6, con los tramos en su sitio.
      'deslizar-lados': v => (v.ver !== undefined ? null : { n: enPaso(v.n, 1, 6, 1, 2), ver: 'no' }),
      // El mismo listón de 12 cm; con 5 arcos el diámetro no era exacto y ya no se ofrece: pasa a 6.
      'arcos-que-suman': v => ([1, 2, 3, 4, 6].includes(v.n) ? null : { n: v.n >= 5 ? 6 : 2 }),
      // Mesa propia (no es un juego): las puntas ya no llegan a C. La punta que estaba en C pasa a B, el punto más cercano; si
      // la línea salía de B, pasa a D (el otro vecino de C) para que la línea no desaparezca. Una línea de C a C no existía:
      // sigue sin existir. La casa de hoy tiene además una diagonal menos (A–C), así que los impares pueden leerse distinto.
      'lineas-sueltas': v => { if (![v.a1, v.b1, v.a2, v.b2].includes('c')) return null;
        const punta = (x, otra) => (x !== 'c' ? (['a', 'b', 'd', 'e'].includes(x) ? x : 'a') : otra === 'b' ? 'd' : 'b');
        return { a1: punta(v.a1, v.b1), b1: punta(v.b1, v.a1), a2: punta(v.a2, v.b2), b2: punta(v.b2, v.a2) }; },
    },
    // Etapa 20 (23 dic): Movimiento y comparación de figuras conservó cuatro ids con otro juego
    // (docs/etapa20/propuesta-razonamiento-matematico.transformaciones-de-figuras.md, decisión 2). La semejanza sigue con
    // su control k (factor de escala) y sus valores de antes (1, 2 y 3) siguen en el control de hoy: no lleva regla.
    'razonamiento-matematico.transformaciones-de-figuras': {
      // Antes se elegía un movimiento de la ficha (m); hoy, el paso de la escuadra: abre sin mover, como empieza el juego.
      'mover-sin-deformar': v => (v.m === undefined ? null : { u: 0, v: 0 }),
      // Antes, vueltas de la rueda en lo recto (n); hoy, el camino y el radio: abre en el piso recto, como el de antes.
      rodamiento: v => (v.n === undefined ? null : { camino: 'recta', r: 0.5 }),
      // Antes, el giro del segmento (a, de 45° a 360°); hoy, cuánto se tumba la caja (t, de 0° a 90°): el mismo giro
      // hasta 90°, y 90° si era más.
      'area-barrida': v => (v.a === undefined ? null : { t: Math.min(90, Math.round(v.a / 15) * 15) }),
    },
    'trigonometria.triangulos-oblicuangulos': {
      // Los mismos ángulos A y B: el triángulo tiene la misma forma. El tamaño (R) ya no se elige.
      'ley-de-senos': v => (v.R === undefined ? null : { A: enPaso(v.A, 20, 110, 5, 50), B: enPaso(v.B, 20, 60, 5, 45) }),
      // El mismo lado a contra b = 6 (el ángulo pasó de 35° a 30°). Solo a = 1,5 queda fuera: pasa a 2, que tampoco alcanza la base.
      'caso-ambiguo': v => (v.a < 2 ? { a: 2 } : null),
      // La misma base de 6 con sus dos ángulos; A llega hoy hasta 50° y B empieza en 35°.
      'proyecciones-tangentes': v => { const w = { A: enPaso(v.A, 25, 50, 5, 40), B: enPaso(v.B, 35, 115, 5, 60) }; return w.A === v.A && w.B === v.B ? null : w; },
      // Mesa propia (no es un juego): b y c empiezan hoy en 4. Con un lado menor, los dos se duplican si caben (el triángulo
      // conserva su forma, con el mismo ángulo A); si no caben, el lado corto queda en 4.
      'cosenos-libre': v => { if (!(v.b < 4 || v.c < 4)) return null; const doble = 2 * v.b <= 8 && 2 * v.c <= 8, k = doble ? 2 : 1;
        return { A: enPaso(v.A, 10, 150, 5, 100), b: enPaso(k * v.b, 4, 8, 0.5, 4), c: enPaso(k * v.c, 4, 8, 0.5, 6) }; },
    },
    'fisica.ondas-mecanicas': {
      // La misma onda (la cresta va por 0,5 + 2t): el reloj pasa al paso de 0,05 s más cercano.
      'la-cresta-avanza': v => { const t = enPaso(v.t, 0, 1.75, 0.05, 0); return t === v.t ? null : { t }; },
      // La onda iba hacia +x a 2 m/s con frecuencia f: k = πf y ω = 2πf, con el signo −. Solo hay f = 1, 2 y 4 Hz: va la más cercana.
      'funcion-de-onda': v => { if (v.k !== undefined) return null; const k = v.f < 1.5 ? 1 : v.f < 3 ? 2 : 4; return { k, w: 2 * k, s: '−', t: v.t <= 0.25 ? enPaso(v.t, 0, 0.25, 0.025, 0) : 0 }; },
      // La misma rapidez √(T/μ): la soga de hoy es la delgada (0,01 kg/m), así que la gruesa pide la cuarta parte de la tensión.
      'rapidez-cuerda': v => (v.F !== undefined ? null : { F: enPaso(entre(v.T, 10, 90, 16) / (v.mu === 0.04 ? 4 : 1), 4, 100, 4, 16), g: 'suave' }),
      // El mismo modo: n vientres salen hoy con f = n · 100 Hz.
      'ondas-estacionarias': v => (v.f !== undefined ? null : { f: 100 * enPaso(v.n, 1, 4, 1, 1) }),
    },
    'razonamiento-verbal.texto-y-contexto': {
      // El juego de antes es hoy, tal cual, la mesa del mismo nombre: el caso de `juego-<idea>` se muda a ella sin cambiar nada.
      deicticos: (v, mesa) => (mesa !== 'juego-deicticos' || v.f !== undefined || v.k === undefined ? null
        : { mesa: 'deicticos', valores: { k: ['a', 'b', 'c'].includes(v.k) ? v.k : 'a', w: ['n', 'm', 'q'].includes(v.w) ? v.w : 'm' } }),
      'emisor-destinatario': (v, mesa) => (mesa !== 'juego-emisor-destinatario' || v.k === undefined ? null
        : { mesa: 'emisor-destinatario', valores: { k: ['directora', 'amiga', 'grupo'].includes(v.k) ? v.k : 'directora', p: ['s', 'p', 'x', 'f'].includes(v.p) ? v.p : 's' } }),
      // Otra frase, pero lo mismo que hace en cada situación: pedir, informar o advertir.
      'misma-frase': v => { const w = { clase: 'mama', llamada: 'amigo', viaje: 'guardian' }[v.k]; return w ? { k: w } : null; },
    },
    'razonamiento-verbal.textos-argumentativos-y-dialecticos': {
      // Otro debate, la misma mirada: la cuestión es hoy «c» (ahí se ve la postura de A y la de B); lo común conserva su valor.
      'cuestion-y-posturas': v => (['cuestion', 'a', 'b'].includes(v.k) ? { k: 'c' } : null),
      // El mismo debate del celular: «integra» y «repite» conservan su valor; juntar las dos sin resolver es hoy «pega».
      'tesis-antitesis-sintesis': v => (v.k === 'junta' ? { k: 'pega' } : null),
    },
    'trigonometria.areas-y-lineas-notables': {
      // Tres triángulos fijos (13-14-15, 5-5-6 y 4-5-6) y tres radios: ninguno cabe en lados de 6 a 10. Abre como empieza el juego.
      'area-y-radios': v => (v.tri === undefined ? null : { a: 7, b: 8, c: 9 }),
      // El pie D partía la base de 8 en m y 8 − m; hoy la base mide 7: D queda en la misma proporción (el punto medio sigue en el medio).
      cevianas: v => (v.d !== undefined ? null : { d: enPaso(7 * entre(v.m, 1, 7, 2) / 8, 0.5, 6.5, 0.5, 2) }),
    },
    // Etapa 19, tanda 2 (23 dic 2026): cuatro unidades más. Cada regla dice qué conserva.
    'fisica.optica-geometrica': {
      // El mismo rayo y el mismo material; el láser ya no apunta por la normal (0°): pasa a 10°, lo más cerca.
      snell: v => (v.a < 10 ? { a: 10, m: ['agua', 'vidrio', 'diamante'].includes(v.m) ? v.m : 'agua' } : null),
      // La luz salía del vidrio (1,5) o del diamante (2,42); hoy sale del agua (4/3). Se conserva el rayo que sale al aire: el
      // mismo θ₂, al medio grado más cercano. Si no salía (reflexión total), queda en 48°, casi rasante: hoy el juego no pasa de ahí.
      'reflexion-total': v => { if (v.m === undefined) return null; const s = (v.m === 'diamante' ? 2.42 : 1.5) * Math.sin(entre(v.a, 0, 40, 20) * Math.PI / 180);
        return { a: s >= 1 ? 48 : enPaso(Math.asin(0.75 * s) * 180 / Math.PI, 0, 48, 0.5, 20) }; },
      // El espejo era de f = 8 cm y hoy es de f = 10 cm, con el mismo control: el caso de antes se reconoce por la versión con
      // que se guardó. La vela queda a la misma distancia medida en focos (dₒ · 10/8): la imagen sale del mismo tipo y con
      // el mismo aumento (36 cm daría 45 y queda en 40, el tope).
      'espejo-concavo': (v, mesa, c) => (!versionMenor(c && c.version, '0.2.0') || (c && c.valoresAntes !== undefined) ? null : { d: enPaso(1.25 * entre(v.d, 12, 36, 24), 14, 40, 1, 32) }),
      // La misma lente de f = 10 cm; la vela llega hoy hasta 35 cm: la de 40 queda en 35.
      'lente-delgada': v => (v.d > 35 ? { d: 35 } : null),
    },
    'geometria.prisma-y-piramide': {
      // El prisma que se inclinaba es hoy el juego de la idea «prisma oblicuo», con el mismo ángulo θ (allá no cambia la
      // arista; aquí no cambiaba la altura). El juego de esta idea es ahora una caja recta: el caso se muda a aquel.
      prisma: v => (v.base !== undefined || v.th === undefined ? null : { mesa: 'juego-prisma-oblicuo', valores: { th: enPaso(v.th, 30, 90, 15, 60) } }),
      // La misma pirámide de lado 4 y altura 6: el lado menor b lo deja el corte a 6b/4 de la punta (al entero más cercano).
      'tronco-de-piramide': v => (v.h1 !== undefined ? null : { h1: enPaso(1.5 * entre(v.b, 1, 3.5, 2), 1, 6, 1, 4) }),
      // La idea salió; su juego (la razón k de alturas) es, tal cual, la mesa «Escala al cubo»: el caso se muda a ella.
      'semejanza-de-solidos': v => (v.t === undefined ? null : { mesa: 'escala', valores: { t: enPaso(v.t, 0.25, 1, 0.25, 0.75) } }),
    },
    'fisica.induccion-electromagnetica': {
      // El imán que se acercaba es hoy un campo que sube: el polo N es el campo que entra y el S, el que sale, con la corriente
      // que se opone al aumento (lo que mostraba la espira). El imán que se aleja o quieto no tiene par: abre como empieza el juego.
      lenz: v => (v.campo !== undefined ? null : v.mueve !== 'acerca' ? { campo: 'entra', corr: 'horaria' }
        : v.polo === 'S' ? { campo: 'sale', corr: 'horaria' } : { campo: 'entra', corr: 'antihoraria' }),
      // Los mismos giros por segundo y el mismo instante: la onda va por el mismo punto. El pico ya no se elige (sale de las
      // vueltas de alambre y hoy es de pocos voltios): N abre como empieza el juego.
      generador: v => (v.N !== undefined ? null : { N: 200, fr: enPaso(v.fr, 1, 4, 1, 1), t: enPaso(v.t, 0, 1, 0.01, 0) }),
      // El primario llega hoy a 400 vueltas y el secundario a 800. Con Np = 500 se conserva la razón Ns/Np (el mismo voltaje
      // de salida, o el más cercano); un secundario de 900 o 1000 queda en 800.
      transformador: v => { if (!(v.np > 400 || v.ns > 800)) return null; const np = enPaso(v.np, 100, 400, 100, 200);
        return { np, ns: enPaso(entre(v.ns, 100, 1000, 400) * np / entre(v.np, 100, 500, 200), 100, 800, 100, 400) }; },
    },
    'geometria.solidos-de-revolucion': {
      // El tronco de cilindro (radio 1,5) valía lo que un cilindro recto con la generatriz media: esa altura, en la misma
      // proporción con el radio de hoy (4 cm), al entero más cercano.
      cilindro: v => (v.h !== undefined ? null : { h: enPaso((entre(v.g1, 1, 3, 1.5) + entre(v.g2, 3, 4, 3.5)) / 2 * 4 / 1.5, 4, 12, 1, 6) }),
      // El mismo ángulo del sector, 360° · r/g, al múltiplo de 30° más cercano.
      desarrollo: v => (v.th !== undefined ? null : { th: enPaso(360 * entre(v.r, 1, 4, 3) / entre(v.g, 5, 8, 5), 30, 330, 30, 150) }),
      // La esfera dentro de su cilindro (radio R) no tiene par en la pelota que se corta: abre como empieza el juego.
      esfera: v => (v.d !== undefined ? null : { d: 1 }),
      // La franja medía siempre 2 de alto y su área (20π) no dependía de dónde estaba: hoy es la rodaja de grosor 2.
      'zona-y-casquete': v => (v.h !== undefined ? null : { h: 2 }),
      // La misma distancia de G al eje; las medias (1,5; 2,5; 3,5) pasan al entero de arriba.
      pappus: v => (v.d === undefined || Number.isInteger(v.d) ? null : { d: enPaso(v.d, 1, 7, 1, 2) }),
    },
    // Etapa 19, tanda 1 (23 dic 2026): tres unidades más (en Tipos de funciones e inversa todo caso viejo sigue valiendo).
    'razonamiento-verbal.textos-filosoficos-y-cientificos': {
      // El informe de los huertos es hoy el cuaderno de las lombrices, con el mismo control (oración 1 a 4): el caso de antes
      // se reconoce por la versión con que se guardó. Se conserva la oración que solo propone (la 3 es hoy la 4); las demás
      // (dato, método y límite) no tienen par y quedan en la 1, que es un dato observado. Igual que la mesa «informe».
      'texto-cientifico': (v, mesa, c) => (!versionMenor(c && c.version, '0.3.0') || (c && c.valoresAntes !== undefined) ? null : { k: +v.k === 3 ? 4 : 1 }),
      // Las cinco marcas del texto de la amistad (pregunta, término, tesis, objeción y respuesta) son hoy cuatro casos que
      // se prueban contra la definición: ninguna tiene par. Abre como empieza el juego (caso 1), igual que la mesa «amistad».
      'texto-filosofico': (v, mesa, c) => (!versionMenor(c && c.version, '0.3.0') || (c && c.valoresAntes !== undefined) ? null : { k: 1 }),
    },
    'razonamiento-verbal.lectura-en-ingles': {
      // La idea tiene hoy mesa propia con su id, y el juego es esa mesa: el caso queda en ella. «Actually» (a) y «library» (b)
      // siguen en el aviso; «used to» y «few» no, y quedan en «library». Leída como la palabra parecida, que es como abre.
      'palabras-que-enganan': (v, mesa) => { if (v.s !== undefined) return null; const w = { k: v.k === 'a' ? 2 : 1, s: 'par' };
        return mesa === 'palabras-que-enganan' ? w : { mesa: 'palabras-que-enganan', valores: w }; },
      // La misma pregunta (qué propuesta cubre las tres oraciones) en la mesa propia de la idea: la que cubre todo es A; el
      // detalle, B; la primera oración, C; la demasiado general, D. La oración que se miraba (f) ya no se elige.
      'main-idea': (v, mesa) => { if (v.p !== undefined) return null; const w = { p: { main: 'A', detalle: 'B', primera: 'C', general: 'D' }[v.k] || 'B' };
        return mesa === 'main-idea' ? w : { mesa: 'main-idea', valores: w }; },
    },
    'algebra.sucesiones-y-series': {
      // La misma sucesión, por sus tres primeros términos: a₁, a₁ + k, a₁ + 2k, o a₁, a₁ · k, a₁ · k². El juego llega a 16:
      // el tercer término de 2 · 3² = 18 y de 3 · 3² = 27 queda en 16 (esas dos ya no se leen como geométricas).
      progresiones: v => { if (v.tipo === undefined) return null; const a1 = enPaso(v.a1, 1, 3, 1, 1), k = enPaso(v.k, 2, 3, 1, 2);
        return v.tipo === 'multiplica' ? { a1, a2: a1 * k, a3: Math.min(16, a1 * k * k) } : { a1, a2: a1 + k, a3: a1 + 2 * k }; },
      // Dos términos iniciales que se sumaban (cada término, la suma de los dos anteriores) no tienen par en el tanque con
      // su bomba (aₙ₊₁ = aₙ/2 + β): abre como empieza el juego.
      recurrencia: v => (v.b !== undefined ? null : { a1: 1000, b: 400 }),
    },
    // Etapa 20 (23 dic): Probabilidades rehízo dos juegos con su id. «O, y, no» dejaba elegir un evento B con dos dados
    // (control b); ahora es un salón con tarjetas (pedido y x). «Saber algo achica el total» dejaba elegir lo que te dicen
    // de un dado (b); ahora es el mismo salón con una pista (dicen y x). Ningún caso de antes tiene par: abren como el juego.
    'aritmetica.probabilidades': {
      union: v => (v.b === undefined ? null : { pedido: 'ajedrez', x: 3 }),
      condicional: v => (v.b === undefined ? null : { dicen: 'nada', x: 3 }),
    },
    // Etapa 20 (23 dic): Cónicas cambió el juego de la tangente. Antes se movía la recta y = x + k junto a la parábola
    // (control k, de −2,8 a 2); hoy se sube y baja la regla y = (3/4)x + n junto a un aro (control n, de −8 a 8). Ningún
    // valor de antes tiene par: abre como empieza el juego (docs/etapa20/propuesta-trigonometria.conicas.md).
    'trigonometria.conicas': {
      'recta-tangente': v => (v.n !== undefined ? null : { n: 2 }),
    },
    // Tanda B3 (23 dic): el juego de la torre sumó «Momento». Un caso de antes trae solo los discos y se abre con la torre
    // entera en A, como se veía.
    'razonamiento-matematico.traslados-y-puntos-cardinales': {
      'torre-que-se-muda': v => (v.fase !== undefined ? null : { n: v.n, fase: 'inicio' }),
    },
  };
  function juegosCambiados(est) {
    let cambio = false;
    for (const c of Array.isArray(est.coleccion) ? est.coleccion : []) {
      const de = c && JUEGOS_CAMBIADOS[c.unidad], idea = de && String(c.mesa || '').replace(/^juego-/, '');
      if (!de || !Object.prototype.hasOwnProperty.call(de, idea) || !c.valores || typeof c.valores !== 'object') continue;
      const w = de[idea](c.valores, c.mesa, c);
      if (!w) continue;
      if (c.valoresAntes === undefined) c.valoresAntes = c.valores;
      // Si el juego nuevo no puede mostrar el caso y una mesa libre sí, el caso se muda a esa mesa.
      if (w.mesa) { c.mesaAntes = c.mesa; c.mesa = w.mesa; c.valores = w.valores; } else c.valores = w;
      cambio = true;
    }
    return cambio;
  }
  const REHECHAS_E6 = [
    // Tanda B3 (23 dic): Coordenadas polares y complejos conservó sus cinco ids; solo de-moivre tiene otra Predice, porque la
    // de antes ya salía en Álgebra (docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md). No suma ideas.
    { u: 'trigonometria.coordenadas-polares-y-complejos', p: 'prediccionCPC', cambian: ['de-moivre'] },
    // Tanda B3 (23 dic): Recta en el plano conservó sus seis ids; solo pendiente y paralelas-perpendiculares tienen otra
    // Predice (docs/tanda-b3/propuesta-recta-en-el-plano.md). No suma ideas: «Ya la estudié» no se toca.
    { u: 'trigonometria.recta-en-el-plano', p: 'prediccionRPL', cambian: ['pendiente', 'paralelas-perpendiculares'] },
    // Tanda B3 (23 dic): Ondas electromagnéticas conservó sus cuatro ids; solo todas-a-c cambió de Predice, porque el juego
    // ya mostraba rayos X y radio llegando juntos a la Luna (docs/tanda-b3/propuesta-ondas-electromagneticas.md).
    { u: 'fisica.ondas-electromagneticas', p: 'prediccionOEM', cambian: ['todas-a-c'] },
    // Tanda B3 (23 dic): Biomoléculas conservó sus cinco ids; tres tienen otra Predice, sin sumar ideas
    // (docs/tanda-b3/propuesta-biomoleculas-y-productos-naturales.md): «Ya la estudié» no se toca.
    // Ampliación (24 dic): la unidad suma estructura-de-proteinas y acidos-nucleicos, sin tocar las cinco de antes
    // (docs/etapa20/propuesta-quimica.biomoleculas-ampliacion.md). Quien terminó las cinco conserva «Ya la estudié»; las
    // dos nuevas le quedan por hacer. La marca de las predicciones (prediccionBM) es la del 23 dic y no se repite.
    { u: 'quimica.biomoleculas-y-productos-naturales', p: 'prediccionBM', e: 'estudiadaBM',
      cambian: ['unir-azucares', 'grasas-trigliceridos', 'vitaminas-solubilidad'],
      antes: ['unir-azucares', 'grasas-trigliceridos', 'peptidos-plegado', 'vitaminas-solubilidad', 'productos-naturales'] },
    // Tanda B1 (22 dic): Estadística conservó sus seis ids, los seis con otra Predice, sin sumar ideas
    // (docs/tanda-b1/propuesta-aritmetica.md): «Ya la estudié» no se toca.
    { u: 'aritmetica.estadistica', p: 'prediccionED',
      cambian: ['tabla-frecuencias', 'graficos', 'centrales', 'ponderada', 'cuartiles', 'dispersion'] },
    // Tanda B2 (23 dic): Análisis combinatorio conservó sus cinco ids, los cinco con otra Predice, y sumó restricciones
    // (docs/tanda-b2/propuesta-aritmetica.md). Quien terminó las cinco de antes conserva «Ya la estudié».
    { u: 'aritmetica.analisis-combinatorio', p: 'prediccionCB', e: 'estudiadaCB',
      cambian: ['principios', 'variaciones', 'circular', 'repeticion', 'combinaciones'],
      antes: ['principios', 'variaciones', 'circular', 'repeticion', 'combinaciones'] },
    // Etapa 14 (3 dic): Inferencias conservó necesaria-probable, implicito e intencion-global, los tres con otra
    // Predice, y sumó dicho-o-inferido (docs/etapa14/propuesta-razonamiento-verbal.md, decisión 1). Quien terminó las
    // tres de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'razonamiento-verbal.inferencias', p: 'prediccionINF', e: 'estudiadaINF',
      cambian: ['necesaria-probable', 'implicito', 'intencion-global'], antes: ['necesaria-probable', 'implicito', 'intencion-global'] },
    // Etapa 14 (3 dic): Razonamiento con figuras conservó cinco ids con otra Predice, perdió rutas (el tema lo cubre
    // Razonamiento matemático) y sumó conteo-de-cuadrilateros (docs/etapa14/propuesta-geometria.md, decisión 2). Quien
    // terminó las seis de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'geometria.razonamiento-con-figuras', p: 'prediccionRCF', e: 'estudiadaRCF',
      cambian: ['perimetro', 'series-y-analogias', 'distribucion', 'conteo-de-triangulos', 'cubos-ocultos'],
      antes: ['perimetro', 'series-y-analogias', 'distribucion', 'conteo-de-triangulos', 'rutas', 'cubos-ocultos'] },
    // Etapa 14 (3 dic): Relojes y calendarios conservó angulo-agujas, adelantos, dia-de-la-semana y bisiestos, los cuatro
    // con otra Predice; quitó campanadas (vive en Frecuencia de sucesos) y sumó que-hora-es y hora-por-angulo
    // (docs/etapa14/propuesta-razonamiento-matematico.md, decisión 1). Quien terminó las cinco de antes conserva «Ya la
    // estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.cronometria-y-calendarios', p: 'prediccionCC', e: 'estudiadaCC',
      cambian: ['angulo-agujas', 'adelantos', 'dia-de-la-semana', 'bisiestos'],
      antes: ['angulo-agujas', 'adelantos', 'campanadas', 'bisiestos', 'dia-de-la-semana'] },
    // Etapa 14 (3 dic): Matrices y determinantes conservó sus cinco ids, los cinco con otra Predice, y sumó casillas
    // (elementos y orden; docs/etapa14/propuesta-algebra.md). Quien terminó las cinco de antes conserva «Ya la estudié»;
    // la nueva le queda por hacer.
    { u: 'algebra.matrices-y-determinantes', p: 'prediccionMD', e: 'estudiadaMD',
      cambian: ['fila-por-columna', 'tipos-traza-transpuesta', 'determinante-area', 'inversa-adjunta', 'rango'],
      antes: ['fila-por-columna', 'tipos-traza-transpuesta', 'determinante-area', 'inversa-adjunta', 'rango'] },
    // Etapa 14 (3 dic): Identidades fundamentales conservó sus cuatro ids, los cuatro con otra Predice, y sumó
    // otras-pitagoricas (docs/etapa14/propuesta-trigonometria.md). Quien terminó las cuatro de antes conserva
    // «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.identidades-fundamentales', p: 'prediccionIF', e: 'estudiadaIF',
      cambian: ['pitagoricas', 'reciprocas-division', 'simplificar-demostrar', 'auxiliares'],
      antes: ['pitagoricas', 'reciprocas-division', 'auxiliares', 'simplificar-demostrar'] },
    // Etapa 14 (3 dic): Termodinámica conservó gas-ideal, trabajo-area, primera-ley, cuatro-procesos y maquina-termica;
    // gas-ideal, trabajo-area y maquina-termica tienen otra Predice (primera-ley y cuatro-procesos conservan la suya);
    // quitó cp-cv (pasó a cuatro-procesos) y sumó ciclo (docs/etapa14/propuesta-fisica.md). Quien terminó las seis de
    // antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'fisica.termodinamica', p: 'prediccionTD', e: 'estudiadaTD',
      cambian: ['gas-ideal', 'trabajo-area', 'maquina-termica'],
      antes: ['gas-ideal', 'primera-ley', 'trabajo-area', 'cuatro-procesos', 'cp-cv', 'maquina-termica'] },
    // Etapa 14 (3 dic): Cinética química conservó sus cinco ids, los cinco con otra Predice, y sumó catalizador-mecanismo
    // (docs/etapa14/propuesta-quimica.md). Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'quimica.cinetica-quimica', p: 'prediccionCQ', e: 'estudiadaCQ',
      cambian: ['rapidez-pendiente', 'perfil-energia', 'factores-velocidad', 'orden-reaccion', 'vida-media'],
      antes: ['rapidez-pendiente', 'perfil-energia', 'factores-velocidad', 'orden-reaccion', 'vida-media'] },
    // Etapa 14 (3 dic): Tanto por ciento conservó sus cinco ids (base, variacion, sucesivos, costo-venta, igv), los cinco
    // con otra Predice, y sumó grupos (docs/etapa14/propuesta-aritmetica.md). Quien terminó las cinco de antes conserva
    // «Ya la estudié»; la nueva le queda por hacer.
    { u: 'aritmetica.porcentajes', p: 'prediccionPJ', e: 'estudiadaPJ',
      cambian: ['base', 'variacion', 'sucesivos', 'costo-venta', 'igv'], antes: ['base', 'sucesivos', 'variacion', 'costo-venta', 'igv'] },
    // Etapa 13 (3 dic): Resumen y síntesis conservó alcance, parafrasis y sintesis, los tres con otra Predice, y sumó
    // suprimir y relaciones (docs/etapa13/propuesta-razonamiento-verbal.md, decisión 1). Quien terminó las tres de antes
    // conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-verbal.resumen-y-sintesis', p: 'prediccionRS', e: 'estudiadaRS',
      cambian: ['alcance', 'parafrasis', 'sintesis'], antes: ['alcance', 'parafrasis', 'sintesis'] },
    // Etapa 13 (3 dic): Longitud y áreas circulares conservó sus cinco ids, los cinco con otra Predice, sin sumar ideas
    // (docs/etapa13/propuesta-geometria.md): «Ya la estudié» no se toca.
    { u: 'geometria.longitud-y-areas-circulares', p: 'prediccionLAC',
      cambian: ['pi', 'area-del-circulo', 'arco-y-sector', 'segmento-y-corona', 'trapecio-circular-y-lunulas'] },
    // Etapa 13 (3 dic): Elementos recreativos conservó domino, dados y cerillas, las tres con otra Predice, y sumó
    // puntos, a-la-vista y dado-que-rueda (docs/etapa13/propuesta-razonamiento-matematico.md, decisión 1). Quien terminó
    // las tres de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.juegos-recreativos', p: 'prediccionJR', e: 'estudiadaJR',
      cambian: ['domino', 'dados', 'cerillas'], antes: ['domino', 'dados', 'cerillas'] },
    // Etapa 13 (3 dic): Sistemas de ecuaciones conservó sus cinco ids, los cinco con otra Predice, y sumó reduccion
    // (docs/etapa13/propuesta-algebra.md, decisión 4). Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva
    // le queda por hacer.
    { u: 'algebra.sistemas-de-ecuaciones', p: 'prediccionSE', e: 'estudiadaSE',
      cambian: ['dos-rectas', 'gauss', 'cramer', 'rouche', 'no-lineal'], antes: ['dos-rectas', 'gauss', 'cramer', 'rouche', 'no-lineal'] },
    // Etapa 13 (3 dic): Ecuaciones trigonométricas conservó cortes-recta, solucion-general, extremos y factorizar, los
    // cuatro con otra Predice; quitó sistemas (pasó al nivel de examen de las ideas 2 y 4) y sumó coseno-tangente y
    // argumento (docs/etapa13/propuesta-trigonometria.md, sección 0). Quien terminó las cinco de antes conserva
    // «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'trigonometria.ecuaciones-trigonometricas', p: 'prediccionET', e: 'estudiadaET',
      cambian: ['cortes-recta', 'solucion-general', 'extremos', 'factorizar'], antes: ['cortes-recta', 'solucion-general', 'extremos', 'factorizar', 'sistemas'] },
    // Etapa 13 (3 dic): Temperatura y calor conservó sus seis ids, en otro orden y los seis con otra Predice
    // (docs/etapa13/propuesta-fisica.md, decisión 6). No sumó ni quitó ideas: «Ya la estudié» no se toca.
    { u: 'fisica.temperatura-y-calor', p: 'prediccionTC',
      cambian: ['escalas', 'dilatacion', 'calor-especifico', 'cambio-de-fase', 'equilibrio-mezcla', 'transferencia'] },
    // Etapa 13 (3 dic): Magnitudes proporcionales y reparto conservó compuesta y reparto, las dos con otra Predice; quitó
    // directa-inversa (se partió en directa e inversa) y compania (pasó a inverso-compuesto), y sumó directa, inversa,
    // varias e inverso-compuesto (docs/etapa13/propuesta-aritmetica.md, decisión 4). Quien terminó las cuatro de antes
    // conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'aritmetica.magnitudes-proporcionales', p: 'prediccionMP', e: 'estudiadaMP',
      cambian: ['compuesta', 'reparto'], antes: ['directa-inversa', 'compuesta', 'reparto', 'compania'] },
    // Etapa 12 (3 dic): El texto y sus tipos conservó normas-textualidad, proposito y niveles, los tres con otra
    // Predice, y sumó explicar-o-defender y tipo-dominante (docs/etapa12/propuesta-verbal.md, decisión 8). Quien terminó
    // las tres de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-verbal.tipologia-textual', p: 'prediccionTT', e: 'estudiadaTT',
      cambian: ['normas-textualidad', 'proposito', 'niveles'], antes: ['proposito', 'normas-textualidad', 'niveles'] },
    // Etapa 12 (3 dic): Cortes, pesadas y balanzas conservó cortes, sustituir, pesas-en-dos-platillos y
    // minimo-de-pesadas, las cuatro con otra Predice, y sumó apilar y sacar-una-cantidad
    // (docs/etapa12/propuesta-razonamiento-matematico.md, decisión 2). Quien terminó las cuatro de antes conserva
    // «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.cortes-y-pesadas', p: 'prediccionCP', e: 'estudiadaCP',
      cambian: ['cortes', 'sustituir', 'pesas-en-dos-platillos', 'minimo-de-pesadas'], antes: ['cortes', 'sustituir', 'pesas-en-dos-platillos', 'minimo-de-pesadas'] },
    // Etapa 12 (3 dic): Fluidos conservó cinco ids, los cinco con otra Predice; quitó tension-superficial (el tema pasó a
    // Química) y sumó presion (docs/etapa12/propuesta-fisica.md, decisiones 1, 2 y 5). Quien terminó las seis de antes
    // conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'fisica.fluidos', p: 'prediccionFL', e: 'estudiadaFL',
      cambian: ['presion-profundidad', 'vasos-comunicantes', 'prensa-hidraulica', 'empuje', 'bernoulli'],
      antes: ['presion-profundidad', 'vasos-comunicantes', 'prensa-hidraulica', 'empuje', 'tension-superficial', 'bernoulli'] },
    // Etapa 12 (3 dic): Valor absoluto y radicales conservó sus cuatro ids; distancia y casos-absoluto cambiaron su Predice
    // (las de radicales se conservan) y sumó inecuacion-absoluto (docs/etapa12/propuesta-algebra.md, decisión 3). Quien
    // terminó las cuatro de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'algebra.valor-absoluto-y-radicales', p: 'prediccionVA', e: 'estudiadaVA',
      cambian: ['distancia', 'casos-absoluto'], antes: ['distancia', 'casos-absoluto', 'radical-ecuacion', 'radical-inecuacion'] },
    // Etapa 12 (3 dic): Líquidos y sólidos conservó sus cinco ids con otra Predice en cuatro (orden-y-libertad,
    // capilaridad, presion-vapor y diagrama-fases); gas-humedo conserva la pregunta y los ids de opción, con otros números,
    // y también se vuelve a preguntar. Sumó cristales (docs/etapa12/propuesta-quimica.md, decisión 7). Quien terminó las
    // cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    // Etapa 13 (3 dic): Soluciones y coloides conservó sus cinco ids con otra Predice en tres (sistemas-dispersos,
    // curva-solubilidad y concentracion); diluir-y-retirar y estequiometria-solucion conservan su pregunta con otros datos
    // u otra opción, y también se vuelven a preguntar. Sumó porcentajes (docs/etapa13/propuesta-quimica.md, decisión 6).
    // Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'quimica.soluciones', p: 'prediccionSL', e: 'estudiadaSL',
      cambian: ['sistemas-dispersos', 'curva-solubilidad', 'concentracion', 'diluir-y-retirar', 'estequiometria-solucion'],
      antes: ['sistemas-dispersos', 'curva-solubilidad', 'concentracion', 'diluir-y-retirar', 'estequiometria-solucion'] },
    { u: 'quimica.liquidos-y-solidos', p: 'prediccionLS', e: 'estudiadaLS',
      cambian: ['orden-y-libertad', 'capilaridad', 'presion-vapor', 'diagrama-fases', 'gas-humedo'],
      antes: ['orden-y-libertad', 'capilaridad', 'presion-vapor', 'diagrama-fases', 'gas-humedo'] },
    // Etapa 12 (3 dic): Razones y proporciones conservó restar-dividir, proporcion, medias y serie, las cuatro con otra
    // Predice, y sumó partes y cambios (docs/etapa12/propuesta-aritmetica.md, decisión 5). Quien terminó las cuatro de
    // antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'aritmetica.razones-y-proporciones', p: 'prediccionRZ', e: 'estudiadaRZ',
      cambian: ['restar-dividir', 'proporcion', 'medias', 'serie'], antes: ['restar-dividir', 'proporcion', 'medias', 'serie'] },
    // Etapa 12 (3 dic): Funciones trigonométricas inversas conservó sus cinco ids, los cinco con otra Predice, y sumó
    // arcotangente (docs/etapa12/propuesta-trigonometria.md, sección 0). Quien terminó las cinco de antes conserva
    // «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.funciones-trigonometricas-inversas', p: 'prediccionFI', e: 'estudiadaFI',
      cambian: ['rama-arcoseno', 'tres-ramas', 'componer', 'grafica-reflejo', 'otras-tres'],
      antes: ['rama-arcoseno', 'tres-ramas', 'componer', 'grafica-reflejo', 'otras-tres'] },
    // Etapa 11 (2 dic): Máximos y mínimos conservó precio-que-mas-recauda y reflejo con otra Predice, quitó
    // minimo-personas y regiones-con-rectas y sumó cota-y-caso, reparto-extremo, suma-fija y encaje
    // (docs/etapa11/propuesta-razonamiento-matematico.md, decisión 3). Quien terminó las cuatro de antes conserva
    // «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.maximos-y-minimos', p: 'prediccionMX', e: 'estudiadaMX',
      cambian: ['precio-que-mas-recauda', 'reflejo'], antes: ['minimo-personas', 'precio-que-mas-recauda', 'regiones-con-rectas', 'reflejo'] },
    // Etapa 11 (2 dic): Eliminación de oraciones conservó sus tres ids, los tres con otra Predice, y sumó
    // tapar-y-releer y sin-criterio (docs/etapa11/propuesta-verbal.md, decisión 8).
    { u: 'razonamiento-verbal.eliminacion-de-oraciones', p: 'prediccionEO', e: 'estudiadaEO',
      cambian: ['impertinencia', 'redundancia', 'incompatibilidad'], antes: ['redundancia', 'impertinencia', 'incompatibilidad'] },
    // Etapa 11 (1 dic): Inecuaciones conservó sus cuatro ids y sus Predice; en cuadraticas cambió el distractor `pm`
    // (repetía otro conjunto), así que esa predicción sin huella se vuelve a preguntar, y sumó `sistemas`
    // (docs/etapa11/propuesta-algebra.md, decisión 4). Quien terminó las cuatro de antes conserva «Ya la estudié».
    { u: 'algebra.inecuaciones', p: 'prediccionIN', e: 'estudiadaIN',
      cambian: ['cuadraticas'], antes: ['lineales', 'cuadraticas', 'puntos-criticos', 'fraccionarias'] },
    // Etapa 11 (1 dic): Movimiento armónico simple conservó sus cinco ids con otra Predice y sumó `resorte-vertical`
    // (docs/etapa11/propuesta-fisica.md). Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda.
    { u: 'fisica.oscilaciones', p: 'prediccionOS', e: 'estudiadaOS',
      cambian: ['aceleracion-al-centro', 'graficas-mas', 'periodo-resorte', 'pendulo', 'energia-mas'],
      antes: ['aceleracion-al-centro', 'graficas-mas', 'periodo-resorte', 'pendulo', 'energia-mas'] },
    // Etapa 18 (22 dic): Ondas mecánicas y sonido conservó sus cinco ids; la-cresta-avanza, funcion-de-onda y
    // ondas-estacionarias tienen otra Predice (rapidez-cuerda e intensidad-decibeles conservan la suya), y sumó
    // lambda-y-frecuencia (docs/etapa18/propuesta-fisica.ondas-mecanicas.md). Quien terminó las cinco de antes conserva
    // «Ya la estudié»; la nueva le queda por hacer.
    { u: 'fisica.ondas-mecanicas', p: 'prediccionOM', e: 'estudiadaOM',
      cambian: ['la-cresta-avanza', 'funcion-de-onda', 'ondas-estacionarias'],
      antes: ['la-cresta-avanza', 'funcion-de-onda', 'rapidez-cuerda', 'ondas-estacionarias', 'intensidad-decibeles'] },
    // Etapa 11 (1 dic): Razonamiento numérico conservó falsa-suposicion, regresivo, criptoaritmetica y suficiencia con otra
    // Predice, quitó edades y moviles (son de Planteo de ecuaciones) y sumó puntaje y rondas
    // (docs/etapa11/propuesta-aritmetica.md, decisión 6). Quien terminó las seis de antes conserva «Ya la estudié».
    { u: 'aritmetica.razonamiento-numerico', p: 'prediccionRN', e: 'estudiadaRN',
      cambian: ['falsa-suposicion', 'regresivo', 'criptoaritmetica', 'suficiencia'],
      antes: ['falsa-suposicion', 'regresivo', 'edades', 'moviles', 'criptoaritmetica', 'suficiencia'] },
    // Etapa 10 (1 dic): Planteo de ecuaciones conservó traducir, edades y cuadratica con otra Predice, quitó
    // cabezas-y-patas (la falsa suposición es de aritmetica.razonamiento-numerico) y sumó dos-repartos, trabajo y moviles
    // (docs/etapa10/propuesta-razonamiento-matematico.md, decisión 3). Quien terminó las cuatro de antes conserva
    // «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.planteo-de-ecuaciones', p: 'prediccionPE', e: 'estudiadaPE',
      cambian: ['traducir', 'edades', 'cuadratica'], antes: ['traducir', 'edades', 'cuadratica', 'cabezas-y-patas'] },
    // Etapa 10 (1 dic): Ecuaciones de primer y segundo grado conservó sus cinco ids con la misma Predice (pregunta, correcta
    // e ids de opción) y sumó `completar-cuadrado` (docs/etapa10/propuesta-algebra.md, decisión 3). Ninguna predicción se
    // borra; quien terminó las cinco de antes conserva «Ya la estudié».
    { u: 'algebra.ecuaciones-lineales-y-cuadraticas', p: 'prediccionLC', e: 'estudiadaLC',
      cambian: [], antes: ['balanza', 'dividir-entre-x', 'discriminante', 'suma-producto', 'planteo'] },
    // Etapa 9 (26 nov): Arreglos numéricos conservó reparto-parejo y suma-magica con la misma pregunta y los mismos ids
    // de opción; vertices-dos-veces cambió su Predice (la de antes pasó a mayor-suma) y sumó mayor-suma, producto-magico y
    // piramide-de-sumas (docs/etapa9/propuesta-razonamiento-matematico.md, decisión 3).
    { u: 'razonamiento-matematico.arreglos-numericos', p: 'prediccionAR2', e: 'estudiadaAR2',
      cambian: ['vertices-dos-veces'], antes: ['suma-magica', 'vertices-dos-veces', 'reparto-parejo'] },
    { u: 'aritmetica.numeros-primos-y-divisores', p: 'prediccionPD',
      cambian: ['rectangulos', 'criba', 'factorizacion', 'divisores', 'euler', 'fermat-wilson'] },
    { u: 'algebra.division-de-polinomios', p: 'prediccionDP', e: 'estudiadaDP',
      cambian: ['algoritmo', 'ruffini', 'divisor-k', 'teorema-resto', 'cocientes-notables'],
      antes: ['algoritmo', 'ruffini', 'divisor-k', 'teorema-resto', 'cocientes-notables'] },
    { u: 'geometria.poligonos-y-cuadrilateros', p: 'prediccionPC2', e: 'estudiadaPC2',
      cambian: ['suma-de-angulos', 'diagonales', 'paralelogramos', 'trapecios'],
      antes: ['suma-de-angulos', 'diagonales', 'paralelogramos', 'trapecios', 'trapezoides'] },
    { u: 'trigonometria.longitud-de-arco-y-sector', p: 'prediccionLA',
      cambian: ['arco', 'sector', 'trapecio-circular', 'faja-y-eje'] },
    { u: 'razonamiento-matematico.verdades-y-mentiras', p: 'prediccionVM', e: 'estudiadaVM',
      cambian: ['suposicion', 'negar-bien', 'contradictorias'], antes: ['suposicion', 'contradictorias', 'negar-bien'] },
    { u: 'razonamiento-verbal.analogias', p: 'prediccionAN', e: 'estudiadaAN',
      cambian: ['relacion-no-tema', 'clase-y-causa', 'sinonimo-antonimo'], antes: ['relacion-no-tema', 'clase-y-causa', 'sinonimo-antonimo'] },
    // Nomenclatura inorgánica (19 nov, etapa 7): tres ideas con otra Predice y una idea nueva (peroxidos-hidruros).
    { u: 'quimica.nomenclatura-inorganica', p: 'prediccionNI', e: 'estudiadaNI',
      cambian: ['estados-oxidacion', 'arbol-funciones', 'sales'],
      antes: ['estados-oxidacion', 'tres-nombres', 'arbol-funciones', 'sales', 'sales-acidas-basicas-hidratadas'] },
    // Etapa 7 (19 nov): Sentido contextual conservó sus cuatro ids con otra Predice y sumó `sentido-figurado`.
    { u: 'razonamiento-verbal.sentido-contextual', p: 'prediccionSC', e: 'estudiadaSC',
      cambian: ['acepcion', 'denota-connota', 'palabra-precisa', 'inferir-significado'], antes: ['acepcion', 'denota-connota', 'palabra-precisa', 'inferir-significado'] },
    // Etapa 7 (19 nov): Factorización conservó sus cinco ids; cuatro cambiaron su Predice (la de mcd-mcm es la misma, con
    // las mismas opciones) y sumó `identidades` (docs/etapa7/propuesta-algebra.md, decisión 10).
    { u: 'algebra.factorizacion', p: 'prediccionFZ', e: 'estudiadaFZ',
      cambian: ['factor-comun', 'aspa-simple', 'aspa-doble', 'teorema-factor'],
      antes: ['factor-comun', 'aspa-simple', 'aspa-doble', 'teorema-factor', 'mcd-mcm'] },
    // Etapa 7 (19 nov): Certezas conservó sus tres ids y sumó tres ideas (una-de-cada, condicion, parejas). palomar y
    // llaves cambiaron los ids de sus opciones (la pregunta es la misma); peor-caso conserva pregunta e ids.
    { u: 'razonamiento-matematico.certezas', p: 'prediccionCZ', e: 'estudiadaCZ',
      cambian: ['palomar', 'llaves'], antes: ['peor-caso', 'palomar', 'llaves'] },
    // Etapa 7 (19 nov): Resolución de triángulos rectángulos conservó sus tres ids; un-lado-un-angulo y elevacion-depresion
    // cambiaron su Predice (angulo-observacion conserva pregunta e ids) y sumó cateto-y-angulo y dos-angulos
    // (docs/etapa7/propuesta-trigonometria.md, §8).
    { u: 'trigonometria.triangulos-rectangulos', p: 'prediccionTR', e: 'estudiadaTR',
      cambian: ['un-lado-un-angulo', 'elevacion-depresion'], antes: ['un-lado-un-angulo', 'elevacion-depresion', 'angulo-observacion'] },
    // Etapa 7 (19 nov): MCD y MCM conservó cuatro ids con otra Predice, sumó `mismo-resto` y `multiplos-tramo`, y la idea
    // `fraccion-continua` entró en `euclides` (docs/etapa7/propuesta-aritmetica.md).
    { u: 'aritmetica.mcd-y-mcm', p: 'prediccionMM', e: 'estudiadaMM',
      cambian: ['mcd-cintas', 'mcm-coinciden', 'mcd-por-mcm', 'euclides'],
      antes: ['mcd-cintas', 'mcm-coinciden', 'euclides', 'mcd-por-mcm', 'fraccion-continua'] },
    // Etapa 7 (19 nov): Circunferencia conservó sus seis ids y no sumó ideas. Cinco cambiaron su Predice;
    // cuadrilatero-inscrito conserva la pregunta (B + D con D dentro) y los ids de sus opciones.
    { u: 'geometria.circunferencia', p: 'prediccionCI',
      cambian: ['tangentes', 'poncelet-pitot', 'posiciones', 'inscrito', 'interior-exterior'] },
    // Etapa 8 (19 nov): Conectores conservó sus tres ids, los tres con otra Predice, y sumó causa-consecuencia y
    // varios-espacios (docs/etapa8/propuesta-verbal.md, decisión 10).
    { u: 'razonamiento-verbal.conectores', p: 'prediccionCN', e: 'estudiadaCN',
      cambian: ['relacion-primero', 'clases', 'locuciones'], antes: ['relacion-primero', 'clases', 'locuciones'] },
    // Etapa 8 (19 nov): Ecuaciones polinomiales conservó sus seis ids, todos con otra Predice, y no sumó ideas
    // (docs/etapa8/propuesta-algebra.md, decisión 9).
    { u: 'algebra.ecuaciones-polinomiales', p: 'prediccionEP',
      cambian: ['grado-raices', 'viete', 'raices-racionales', 'conjugadas', 'cambio-de-variable', 'binomica'] },
    // Etapa 8 (20 nov): Mol y composición conservó sus cinco ids; masa-atomica-promedio y mol-masa-molar cambiaron su Predice
    // (las otras tres conservan pregunta e ids) y sumó `formula-empirica-molecular` (docs/etapa8/propuesta-quimica.md).
    { u: 'quimica.mol-y-composicion', p: 'prediccionMC', e: 'estudiadaMC',
      cambian: ['masa-atomica-promedio', 'mol-masa-molar'],
      antes: ['masa-atomica-promedio', 'mol-masa-molar', 'relaciones-en-formula', 'composicion-formula-empirica', 'leyes-ponderales'] },
    // Etapa 9 (26 nov): Reacciones y balance conservó sus cinco ids; indicios, clasificar e ion-electron cambiaron su Predice
    // (tanteo y oxida-reduce conservan pregunta e ids) y sumó `cambio-eo` (docs/etapa9/propuesta-quimica.md, decisión 3).
    { u: 'quimica.reacciones-y-balance', p: 'prediccionRQ', e: 'estudiadaRQ',
      cambian: ['indicios', 'clasificar', 'ion-electron'],
      antes: ['indicios', 'clasificar', 'tanteo', 'oxida-reduce', 'ion-electron'] },
    // Etapa 10 (1 dic): Estequiometría conservó sus cuatro ids; reactivo-limitante cambió su Predice (via-de-los-moles,
    // pureza-rendimiento y masa-equivalente conservan pregunta e ids de opción) y sumó razon-molar y exceso
    // (docs/etapa10/propuesta-quimica.md, decisión 4).
    { u: 'quimica.estequiometria', p: 'prediccionEQ', e: 'estudiadaEQ',
      cambian: ['reactivo-limitante'],
      antes: ['via-de-los-moles', 'reactivo-limitante', 'pureza-rendimiento', 'masa-equivalente'] },
    // Etapa 11 (1 dic): Estado gaseoso conservó sus cinco ids; una-condicion, ecuacion-estado, graham y gas-de-reaccion
    // cambiaron su Predice (presiones-parciales conserva la pregunta y los ids de sus opciones) y sumó presion-temperatura
    // (docs/etapa11/propuesta-quimica.md, decisión 4).
    { u: 'quimica.gases', p: 'prediccionGS', e: 'estudiadaGS',
      cambian: ['una-condicion', 'ecuacion-estado', 'graham', 'gas-de-reaccion'],
      antes: ['una-condicion', 'ecuacion-estado', 'presiones-parciales', 'graham', 'gas-de-reaccion'] },
    // Etapa 8 (19 nov): Números racionales conservó sus cinco ids y sumó del-resto. Cuatro cambiaron su Predice;
    // exacto-periodico conserva la pregunta y la correcta, pero cambió dos distractores (docs/etapa8/propuesta-aritmetica.md,
    // decisión 10): también se vuelve a preguntar.
    { u: 'aritmetica.numeros-racionales', p: 'prediccionNR', e: 'estudiadaNR',
      cambian: ['equivalentes', 'orden-recta', 'exacto-periodico', 'generatriz', 'otras-bases'],
      antes: ['equivalentes', 'orden-recta', 'exacto-periodico', 'generatriz', 'otras-bases'] },
    // Etapa 8 (19 nov): Razonamiento inductivo conservó figuras-que-crecen y tres-casos-no-prueban con la misma pregunta y
    // los mismos ids de opción (la torta reemplaza al círculo: 6 velitas dan 31, como 6 puntos), perdió impares-y-cuadrados
    // (es de Aritmética) y sumó cuatro ideas. Ninguna predicción se borra; quien terminó las tres de antes conserva «Ya la
    // estudié» (docs/etapa8/propuesta-razonamiento-matematico.md, decisión 8).
    { u: 'razonamiento-matematico.razonamiento-inductivo', p: 'prediccionRI', e: 'estudiadaRI',
      cambian: [], antes: ['figuras-que-crecen', 'tres-casos-no-prueban', 'impares-y-cuadrados'] },
    // Etapa 8 (19 nov): Ángulos en posición normal conservó sus cuatro ids y sumó giro-horario. razones-coordenadas,
    // cuadrantales y coterminales-negativos cambiaron su Predice; signos-cuadrante conserva la pregunta y los ids de sus
    // opciones (docs/etapa8/propuesta-trigonometria.md, §8).
    { u: 'trigonometria.angulos-en-posicion-normal', p: 'prediccionPN', e: 'estudiadaPN',
      cambian: ['razones-coordenadas', 'cuadrantales', 'coterminales-negativos'],
      antes: ['razones-coordenadas', 'signos-cuadrante', 'cuadrantales', 'coterminales-negativos'] },
    // Etapa 8 (19 nov): Trabajo, energía y potencia conservó sus cinco ids, los cinco con otra Predice, y sumó
    // energia-y-rozamiento (docs/etapa8/propuesta-fisica.md, decisión 9).
    { u: 'fisica.trabajo-y-energia', p: 'prediccionTE', e: 'estudiadaTE',
      cambian: ['trabajo-y-angulo', 'trabajo-energia-cinetica', 'energia-potencial', 'conservacion-energia', 'potencia-y-eficiencia'],
      antes: ['trabajo-y-angulo', 'trabajo-energia-cinetica', 'energia-potencial', 'conservacion-energia', 'potencia-y-eficiencia'] },
    // Etapa 8 (19 nov): Proporcionalidad y semejanza conservó sus cinco ids; cuatro cambiaron su Predice (ceva-menelao
    // conserva pregunta e ids) y sumó `encajados` (docs/etapa8/propuesta-geometria.md, decisión 2).
    { u: 'geometria.proporcionalidad-y-semejanza', p: 'prediccionPS', e: 'estudiadaPS',
      cambian: ['thales', 'bisectriz', 'semejanza', 'area-y-escala'],
      antes: ['thales', 'bisectriz', 'ceva-menelao', 'semejanza', 'area-y-escala'] },
    // Etapa 9 (26 nov): Potenciación y radicación conservó cuatro ids; perfectos, exclusion y raiz-entera cambiaron su
    // Predice (aproximadas conserva pregunta e ids) y sumó raiz-cubica y contar (docs/etapa9/propuesta-aritmetica.md,
    // decisión 9).
    { u: 'aritmetica.potenciacion-y-radicacion', p: 'prediccionPR', e: 'estudiadaPR',
      cambian: ['perfectos', 'exclusion', 'raiz-entera'], antes: ['perfectos', 'exclusion', 'raiz-entera', 'aproximadas'] },
    // Etapa 10 (1 dic): Sucesiones y series conservó sus cinco ids, los cinco con otra Predice, y sumó sumas-notables
    // (docs/etapa10/propuesta-aritmetica.md, decisión 8).
    { u: 'aritmetica.sucesiones-y-series', p: 'prediccionSS', e: 'estudiadaSS',
      cambian: ['progresion-aritmetica', 'suma-rectangulo', 'progresion-geometrica', 'diferencias', 'suma-infinita'],
      antes: ['progresion-aritmetica', 'suma-rectangulo', 'progresion-geometrica', 'diferencias', 'suma-infinita'] },
    // Etapa 9 (26 nov): Cohesión y coherencia conservó sus cuatro ids, los cuatro con otra Predice, y sumó incluir
    // (docs/etapa9/propuesta-verbal.md, decisión 8).
    { u: 'razonamiento-verbal.cohesion-y-coherencia', p: 'prediccionCH', e: 'estudiadaCH',
      cambian: ['no-contradiccion', 'referente', 'repetir-sustituir-callar', 'conocido-y-nuevo'],
      antes: ['referente', 'repetir-sustituir-callar', 'conocido-y-nuevo', 'no-contradiccion'] },
    // Etapa 10 (1 dic): Plan de redacción conservó sus tres ids, los tres con otra Predice, y sumó cierre y
    // descartar-ordenes (docs/etapa10/propuesta-verbal.md, decisión 9).
    { u: 'razonamiento-verbal.plan-de-redaccion', p: 'prediccionPL', e: 'estudiadaPL',
      cambian: ['abre-y-retoma', 'tiempo-y-causa', 'analizar-comparar'], antes: ['abre-y-retoma', 'tiempo-y-causa', 'analizar-comparar'] },
    // Etapa 9 (26 nov): Reducción al primer cuadrante conservó tres ids con otra Predice (angulo-referencia,
    // mayores-negativos, cofuncion), perdió suplementarios-vuelta (pasó a las ideas 1 y 2) y sumó misma-razon y opuestos
    // (docs/etapa9/propuesta-trigonometria.md, §8).
    { u: 'trigonometria.reduccion-al-primer-cuadrante', p: 'prediccionRP', e: 'estudiadaRP',
      cambian: ['angulo-referencia', 'mayores-negativos', 'cofuncion'],
      antes: ['angulo-referencia', 'cofuncion', 'mayores-negativos', 'suplementarios-vuelta'] },
    // Etapa 9 (26 nov): Binomio de Newton conservó sus cuatro ids, los cuatro con otra Predice, y sumó termino-buscado y
    // suma-coeficientes (docs/etapa9/propuesta-algebra.md, decisión 9).
    { u: 'algebra.binomio-de-newton', p: 'prediccionBN', e: 'estudiadaBN',
      cambian: ['pascal-elecciones', 'termino-general', 'exponente-no-natural', 'potencia-trinomio'],
      antes: ['pascal-elecciones', 'termino-general', 'exponente-no-natural', 'potencia-trinomio'] },
    // Etapa 9 (26 nov): Puntos notables conservó baricentro y euler con otra Predice, perdió centros (repartida en
    // circuncentro, incentro, ortocentro y excentro, nuevas) (docs/etapa9/propuesta-geometria.md, decisión 3).
    { u: 'geometria.puntos-notables', p: 'prediccionPNT', e: 'estudiadaPNT',
      cambian: ['baricentro', 'euler'], antes: ['baricentro', 'centros', 'euler'] },
    // Etapa 10 (1 dic): Relaciones métricas conservó sus seis ids, los seis con otra Predice, sin sumar ideas
    // (docs/etapa10/propuesta-geometria.md, decisión 3): «Ya la estudié» no se toca.
    { u: 'geometria.relaciones-metricas', p: 'prediccionRMT',
      cambian: ['triangulo-rectangulo', 'euclides', 'stewart', 'heron', 'potencia', 'ptolomeo'] },
    // Etapa 12 (3 dic): Áreas poligonales conservó sus cinco ids, los cinco con otra Predice, sin sumar ideas
    // (docs/etapa12/propuesta-geometria.md, decisión 3): «Ya la estudié» no se toca.
    { u: 'geometria.areas-poligonales', p: 'prediccionAPO',
      cambian: ['area-del-triangulo', 'razon-de-areas', 'paralelogramos-y-rombos', 'trapecios-y-trapezoides', 'relaciones-cuadrilateros'] },
    // Etapa 11 (2 dic): Polígonos regulares conservó sus cuatro ids, los cuatro con otra Predice, y sumó apotema-y-area
    // (docs/etapa11/propuesta-geometria.md, decisión 3). Quien terminó las cuatro de antes conserva «Ya la estudié».
    { u: 'geometria.poligonos-regulares', p: 'prediccionPRG', e: 'estudiadaPRG',
      cambian: ['central-y-apotema', 'inscritos-notables', 'dos-n-lados', 'seccion-aurea'],
      antes: ['central-y-apotema', 'inscritos-notables', 'dos-n-lados', 'seccion-aurea'] },
    // Etapa 10 (1 dic): Circunferencia trigonométrica conservó sus cinco ids con otro objeto y otras opciones en Predice
    // (la de la idea 1 sin las marcas que la delataban) y sumó areas-ct (docs/etapa10/propuesta-trigonometria.md, §9).
    { u: 'trigonometria.circunferencia-trigonometrica', p: 'prediccionCT', e: 'estudiadaCT',
      cambian: ['arcos-reales', 'lineas-seno-coseno', 'lineas-tangente-cotangente', 'lineas-secante-cosecante', 'variacion-cuadrantes'],
      antes: ['arcos-reales', 'lineas-seno-coseno', 'lineas-tangente-cotangente', 'lineas-secante-cosecante', 'variacion-cuadrantes'] },
    // Etapa 11 (1 dic): Funciones trigonométricas conservó sus cinco ids, los cinco con otra Predice (la del periodo de
    // 2 sen(x/2) pasó de amplitud-periodo a periodo-general), y sumó rango-tramo (docs/etapa11/propuesta-trigonometria.md,
    // decisión 2). Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.funciones-trigonometricas', p: 'prediccionFT', e: 'estudiadaFT',
      cambian: ['altura-desenrollada', 'amplitud-periodo', 'tangente-ramas', 'secante-copas', 'periodo-general'],
      antes: ['altura-desenrollada', 'amplitud-periodo', 'tangente-ramas', 'secante-copas', 'periodo-general'] },
    // Etapa 15 (10 dic): Compatibilidad conservó cuatro-casillas e idea-principal, las dos con otra Predice, y sumó
    // choque-implicito y alcance (docs/etapa15/propuesta-razonamiento-verbal.md). Quien terminó las dos de antes
    // conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-verbal.compatibilidad', p: 'prediccionCMP', e: 'estudiadaCMP',
      cambian: ['cuatro-casillas', 'idea-principal'], antes: ['cuatro-casillas', 'idea-principal'] },
    // Etapa 15 (10 dic): Programación lineal conservó sus cuatro ids, los cuatro con otra Predice, y sumó funcion-objetivo
    // (docs/etapa15/propuesta-algebra.md, decisión 4). Quien terminó las cuatro de antes conserva «Ya la estudié»; la
    // nueva le queda por hacer.
    { u: 'algebra.programacion-lineal', p: 'prediccionPLN', e: 'estudiadaPLN',
      cambian: ['semiplano', 'region-factible', 'recta-de-nivel', 'casos-especiales'],
      antes: ['semiplano', 'region-factible', 'recta-de-nivel', 'casos-especiales'] },
    // Etapa 15 (10 dic): Electrostática conservó electrizacion, coulomb, campo-potencial, serie-paralelo y
    // energia-condensador, las cinco con otra Predice; quitó campo-uniforme (pasó a campo y a campo-potencial) y sumó
    // campo (docs/etapa15/propuesta-fisica.md). Quien terminó las seis de antes conserva «Ya la estudié»; la nueva le
    // queda por hacer.
    { u: 'fisica.electrostatica', p: 'prediccionEST', e: 'estudiadaEST',
      cambian: ['electrizacion', 'coulomb', 'campo-potencial', 'serie-paralelo', 'energia-condensador'],
      antes: ['electrizacion', 'coulomb', 'campo-potencial', 'campo-uniforme', 'serie-paralelo', 'energia-condensador'] },
    // Etapa 15 (10 dic): Simetría conservó simetria-axial, simetria-central y simetria-plano, los tres con otra Predice,
    // y sumó dos-reflejos (docs/etapa15/propuesta-geometria.md, decisión 2). Quien terminó las tres de antes conserva
    // «Ya la estudié»; la nueva le queda por hacer.
    { u: 'geometria.simetria', p: 'prediccionSIM', e: 'estudiadaSIM',
      cambian: ['simetria-axial', 'simetria-central', 'simetria-plano'], antes: ['simetria-axial', 'simetria-central', 'simetria-plano'] },
    // Etapa 15 (10 dic): Frecuencia de sucesos conservó tomas-cada-t y turnos-mcm, los dos con otra Predice; quitó
    // campanadas-del-dia (era una suma de sucesiones) y sumó toques-e-intervalos y ciclos-y-residuo
    // (docs/etapa15/propuesta-razonamiento-matematico.md, decisiones 1 y 2). Quien terminó las tres de antes conserva
    // «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.frecuencia-de-sucesos', p: 'prediccionFS', e: 'estudiadaFS',
      cambian: ['tomas-cada-t', 'turnos-mcm'], antes: ['tomas-cada-t', 'turnos-mcm', 'campanadas-del-dia'] },
    // Etapa 15 (10 dic): Equilibrio químico conservó sus cuatro ids (equilibrio-dinamico, kc-kp, grado-reaccion y
    // le-chatelier), los cuatro con otra Predice, y sumó cociente-q y presiones-kp (docs/etapa15/propuesta-quimica.md,
    // decisión 5). Quien terminó las cuatro de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'quimica.equilibrio-quimico', p: 'prediccionEQQ', e: 'estudiadaEQQ',
      cambian: ['equilibrio-dinamico', 'kc-kp', 'grado-reaccion', 'le-chatelier'], antes: ['equilibrio-dinamico', 'kc-kp', 'grado-reaccion', 'le-chatelier'] },
    // Etapa 15 (10 dic): Suma y diferencia de ángulos conservó sus cuatro ids (seno-suma, tangente-suma, una-sola-onda y
    // tres-angulos), los cuatro con otra Predice, y sumó coseno-diferencia (docs/etapa15/propuesta-trigonometria.md,
    // decisión 10). Quien terminó las cuatro de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.arcos-compuestos', p: 'prediccionACO', e: 'estudiadaACO',
      cambian: ['seno-suma', 'tangente-suma', 'tres-angulos', 'una-sola-onda'], antes: ['seno-suma', 'tangente-suma', 'una-sola-onda', 'tres-angulos'] },
    // Etapa 15 (10 dic): Interés y descuento conservó simple-compuesto, tasas, descuento y vencimiento-comun, los cuatro
    // con otra Predice; quitó presente-futuro (su contenido pasó a las ideas 1, 2 y 5) y sumó interes-simple y
    // descuento-racional (docs/etapa15/propuesta-aritmetica.md). Quien terminó las cinco de antes conserva «Ya la
    // estudié»; las nuevas le quedan por hacer.
    { u: 'aritmetica.interes-y-descuento', p: 'prediccionIDS', e: 'estudiadaIDS',
      cambian: ['simple-compuesto', 'tasas', 'descuento', 'vencimiento-comun'],
      antes: ['simple-compuesto', 'tasas', 'presente-futuro', 'descuento', 'vencimiento-comun'] },
    // Etapa 16 (10 dic): Mezclas y aleaciones conservó precio-medio, aspa y quilates, los tres con otra Predice; quitó
    // alcohol y sumó concentracion, retirar-reponer y venta (docs/etapa16/propuesta-aritmetica.md, decisión 5). Quien
    // terminó las cuatro de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'aritmetica.mezclas-y-aleaciones', p: 'prediccionMZ', e: 'estudiadaMZ',
      cambian: ['precio-medio', 'aspa', 'quilates'], antes: ['precio-medio', 'aspa', 'alcohol', 'quilates'] },
    // Etapa 16 (10 dic): Extrapolación conservó caso-nuevo, condicional y mundos-posibles, los tres con otra Predice, y
    // sumó criterio-del-autor (docs/etapa16/propuesta-razonamiento-verbal.md, decisión 1). Quien terminó las tres de
    // antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'razonamiento-verbal.extrapolacion', p: 'prediccionEX', e: 'estudiadaEX',
      cambian: ['caso-nuevo', 'condicional', 'mundos-posibles'], antes: ['caso-nuevo', 'condicional', 'mundos-posibles'] },
    // Etapa 16 (10 dic): Tablas, gráficos y suficiencia de datos conservó suficiencia con otra Predice; leer-con-escala y
    // puntos-de-una-liga dejaron su lugar a cinco ideas nuevas (docs/etapa16/propuesta-razonamiento-matematico.md). Quien
    // terminó las tres de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.tablas-graficos-y-suficiencia', p: 'prediccionTG', e: 'estudiadaTG',
      cambian: ['suficiencia'], antes: ['leer-con-escala', 'puntos-de-una-liga', 'suficiencia'] },
    // Etapa 16 (10 dic): Corriente eléctrica y circuitos conservó sus seis ids, los seis con otra Predice y en otro orden
    // (serie-paralelo pasa antes de fem-y-medidores), sin sumar ideas (docs/etapa16/propuesta-fisica.md): «Ya la estudié»
    // no se toca.
    { u: 'fisica.corriente-y-circuitos', p: 'prediccionCIR',
      cambian: ['no-se-gasta', 'ohm-resistividad', 'serie-paralelo', 'fem-y-medidores', 'kirchhoff', 'potencia-joule'] },
    // Etapa 16 (10 dic): Números complejos conservó sus seis ids, en otro orden y los seis con otra Predice
    // (docs/etapa16/propuesta-algebra.md). Quien terminó las seis de antes conserva «Ya la estudié».
    { u: 'algebra.numeros-complejos', p: 'prediccionNC', e: 'estudiadaNC',
      cambian: ['forma-binomica', 'por-i-gira', 'conjugado-modulo', 'polar', 'raices', 'regiones'],
      antes: ['por-i-gira', 'forma-binomica', 'conjugado-modulo', 'polar', 'raices', 'regiones'] },
    // Etapa 16 (10 dic): Rectas y planos en el espacio conservó sus seis ids, los seis con otra Predice
    // (docs/etapa16/propuesta-geometria.md, decisión 2). No sumó ni quitó ideas: quien terminó las seis conserva
    // «Ya la estudié».
    { u: 'geometria.geometria-del-espacio', p: 'prediccionGE', e: 'estudiadaGE',
      cambian: ['recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro', 'rectas-cruzadas', 'triedro'],
      antes: ['recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro', 'rectas-cruzadas', 'triedro'] },
    // Etapa 16 (10 dic): Ácidos y bases conservó acido-da-proton, fuerte-no-es-concentrado, ph-al-diluir y neutralizacion;
    // acido-da-proton, ph-al-diluir y neutralizacion tienen otra Predice (fuerte-no-es-concentrado conserva la suya, con
    // los mismos ids de opción), y sumó constante-de-acidez y titulacion (docs/etapa16/propuesta-quimica.md). Quien
    // terminó las cuatro de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'quimica.acidos-y-bases', p: 'prediccionAB', e: 'estudiadaAB',
      cambian: ['acido-da-proton', 'ph-al-diluir', 'neutralizacion'],
      antes: ['acido-da-proton', 'fuerte-no-es-concentrado', 'ph-al-diluir', 'neutralizacion'] },
    // Etapa 16 (10 dic): Ángulo doble, mitad y triple conservó sus cuatro ids (angulo-doble, degradacion, angulo-mitad y
    // angulo-triple), los cuatro con otra Predice, y sumó tangente-doble (docs/etapa16/propuesta-trigonometria.md).
    // Quien terminó las cuatro de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.arcos-multiples', p: 'prediccionAM', e: 'estudiadaAM',
      cambian: ['angulo-doble', 'degradacion', 'angulo-mitad', 'angulo-triple'], antes: ['angulo-doble', 'degradacion', 'angulo-mitad', 'angulo-triple'] },
    // Etapa 17 (10 dic): Textos discontinuos conservó tabla, escala y texto-y-grafico, los tres con otra Predice, y
    // sumó conclusion (docs/etapa17/propuesta-razonamiento-verbal.md, decisión 1). Quien terminó las tres de antes
    // conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'razonamiento-verbal.textos-discontinuos', p: 'prediccionTXD', e: 'estudiadaTXD',
      cambian: ['tabla', 'escala', 'texto-y-grafico'], antes: ['tabla', 'escala', 'texto-y-grafico'] },
    // Etapa 18 (22 dic): Texto y contexto conservó emisor-destinatario, deicticos y misma-frase, los tres con otra
    // Predice, y sumó registro (docs/etapa18/propuesta-razonamiento-verbal.texto-y-contexto.md). Quien terminó las tres
    // de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'razonamiento-verbal.texto-y-contexto', p: 'prediccionTYC', e: 'estudiadaTYC',
      cambian: ['deicticos', 'emisor-destinatario', 'misma-frase'], antes: ['deicticos', 'emisor-destinatario', 'misma-frase'] },
    // Etapa 17 (10 dic): Transformaciones trigonométricas conservó sus cuatro ids, todos con otra Predice, y sumó
    // restas-producto y cocientes (docs/etapa17/propuesta-trigonometria.md, decisión 1). Quien terminó las cuatro de
    // antes conserva «Ya la estudié»; las dos nuevas le quedan por hacer.
    { u: 'trigonometria.transformaciones-trigonometricas', p: 'prediccionTRF', e: 'estudiadaTRF',
      cambian: ['flechas-rombo', 'producto-suma', 'cadena-flechas', 'doblar-y-doblar'], antes: ['flechas-rombo', 'producto-suma', 'cadena-flechas', 'doblar-y-doblar'] },
    // Etapa 17 (10 dic): Diagramas de flujo y operadores conservó seguir-un-bucle, contador-y-acumulador y operadores,
    // los tres con otra Predice, y sumó paso-a-paso, condicion y tabla-de-operacion
    // (docs/etapa17/propuesta-razonamiento-matematico.md, decisión 1). Quien terminó las tres de antes conserva «Ya la
    // estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.diagramas-de-flujo', p: 'prediccionDF', e: 'estudiadaDF',
      cambian: ['seguir-un-bucle', 'contador-y-acumulador', 'operadores'], antes: ['seguir-un-bucle', 'contador-y-acumulador', 'operadores'] },
    // Etapa 17 (10 dic): Electroquímica conservó pila-galvanica, espontaneidad, electrolisis-faraday y pourbaix, los
    // cuatro con otra Predice, y sumó potencial-fem y celda-electrolitica (docs/etapa17/propuesta-quimica.md, decisión 1).
    // Quien terminó las cuatro de antes conserva «Ya la estudié»; las dos nuevas le quedan por hacer.
    { u: 'quimica.electroquimica', p: 'prediccionEQM', e: 'estudiadaEQM',
      cambian: ['pila-galvanica', 'espontaneidad', 'electrolisis-faraday', 'pourbaix'], antes: ['pila-galvanica', 'espontaneidad', 'electrolisis-faraday', 'pourbaix'] },
    // Etapa 17 (10 dic): Poliedros conservó elementos, euler y regulares, los tres con otra Predice, y sumó medidas
    // (docs/etapa17/propuesta-geometria.md, decisión 2). Quien terminó las tres de antes conserva «Ya la estudié»; la
    // nueva le queda por hacer.
    { u: 'geometria.poliedros', p: 'prediccionPOL', e: 'estudiadaPOL',
      cambian: ['elementos', 'euler', 'regulares'], antes: ['elementos', 'euler', 'regulares'] },
    // Etapa 17 (10 dic): Campo y fuerza magnética conservó oersted, espira-solenoide, fuerza-carga y fuerza-cable, los
    // cuatro con otra Predice; sumó iman-brujula y orbita, y cables-paralelos pasó a fuerza-cable
    // (docs/etapa17/propuesta-fisica.md, decisiones 1 y 9). Quien terminó las cinco de antes conserva «Ya la estudié»;
    // las dos nuevas le quedan por hacer.
    { u: 'fisica.magnetismo', p: 'prediccionMG', e: 'estudiadaMG',
      cambian: ['oersted', 'espira-solenoide', 'fuerza-carga', 'fuerza-cable'], antes: ['oersted', 'espira-solenoide', 'fuerza-carga', 'fuerza-cable', 'cables-paralelos'] },
    // Etapa 17 (10 dic): Lógica, conjuntos y juegos lógicos conservó sus seis ids, los seis con otra Predice, sin sumar
    // ideas (docs/etapa17/propuesta-algebra.md). Las predicciones viejas sin huella se vuelven a preguntar, una vez;
    // quien terminó las seis conserva «Ya la estudié».
    { u: 'algebra.logica-y-conjuntos', p: 'prediccionLGC', e: 'estudiadaLGC',
      cambian: ['condicional', 'equivalencias', 'operaciones', 'potencia', 'cuantificadores', 'certezas'], antes: ['condicional', 'equivalencias', 'operaciones', 'potencia', 'cuantificadores', 'certezas'] },
    // Etapa 17 (10 dic): Lógica proposicional conservó sus cinco ids, los cinco con otra Predice, y sumó proposicion
    // (docs/etapa17/propuesta-aritmetica.md, decisión 1). Quien terminó las cinco de antes conserva «Ya la estudié»;
    // la nueva le queda por hacer.
    { u: 'aritmetica.logica-proposicional', p: 'prediccionLP', e: 'estudiadaLP',
      cambian: ['conectivos', 'condicional', 'tautologia', 'de-morgan', 'cuantificadores'], antes: ['conectivos', 'condicional', 'tautologia', 'de-morgan', 'cuantificadores'] },
    // Etapa 19 (23 dic): Lectura en inglés conservó palabras-que-enganan, main-idea y stated-or-not, los tres con otra
    // Predice, y sumó palabras-pequenas e infer (docs/etapa19/propuesta-verbal-ingles.md, decisión 1). Quien terminó las
    // tres de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-verbal.lectura-en-ingles', p: 'prediccionLEI', e: 'estudiadaLEI',
      cambian: ['palabras-que-enganan', 'main-idea', 'stated-or-not'], antes: ['palabras-que-enganan', 'main-idea', 'stated-or-not'] },
    // Etapa 19 (23 dic): Textos filosóficos y científicos conservó texto-cientifico y texto-filosofico, los dos con otra
    // Predice, y sumó metodo y contraejemplo (docs/etapa19/propuesta-verbal-filosoficos.md, decisión 1). Quien terminó
    // las dos de antes conserva «Ya la estudié»; las nuevas le quedan por hacer.
    { u: 'razonamiento-verbal.textos-filosoficos-y-cientificos', p: 'prediccionTFC', e: 'estudiadaTFC',
      cambian: ['texto-cientifico', 'texto-filosofico'], antes: ['texto-cientifico', 'texto-filosofico'] },
    // Etapa 19 (23 dic): Sucesiones y series (Álgebra) conservó progresiones, limite, recurrencia y telescopica con otra
    // Predice y serie-geometrica con la misma; salió gauss y entró suma-parcial (docs/etapa19/propuesta-algebra-sucesiones.md,
    // decisión 3). Quien terminó las seis de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'algebra.sucesiones-y-series', p: 'prediccionSYS', e: 'estudiadaSYS',
      cambian: ['progresiones', 'limite', 'recurrencia', 'telescopica'], antes: ['progresiones', 'limite', 'recurrencia', 'gauss', 'telescopica', 'serie-geometrica'] },
    // Etapa 19 (23 dic): Tipos de funciones e inversa (Álgebra) conservó sus cinco ids, los cinco con otra Predice
    // (docs/etapa19/propuesta-algebra-funciones-inversa.md). Quien terminó las cinco conserva «Ya la estudié».
    { u: 'algebra.tipos-de-funciones-e-inversa', p: 'prediccionTFI', e: 'estudiadaTFI',
      cambian: ['paridad', 'monotona', 'inyectiva', 'inversa', 'modelacion'], antes: ['paridad', 'monotona', 'inyectiva', 'inversa', 'modelacion'] },
    // Etapa 19 (23 dic): Prisma y pirámide conservó prisma, piramide, tronco-de-piramide y tronco-de-prisma; los tres
    // primeros con otra Predice (tronco-de-prisma pregunta lo mismo, con las mismas opciones). Salieron paralelepipedo y
    // semejanza-de-solidos; entraron prisma-oblicuo y volumen-piramide (docs/etapa19/propuesta-geometria.prisma-y-piramide.md,
    // decisiones 1 y 7). Quien terminó las seis de antes conserva «Ya la estudié»; las dos nuevas le quedan por hacer.
    { u: 'geometria.prisma-y-piramide', p: 'prediccionPPI', e: 'estudiadaPPI',
      cambian: ['prisma', 'piramide', 'tronco-de-piramide'], antes: ['prisma', 'paralelepipedo', 'piramide', 'tronco-de-piramide', 'tronco-de-prisma', 'semejanza-de-solidos'] },
    // Etapa 19 (23 dic): Óptica geométrica conservó sus seis ids, los seis con otra Predice, sin sumar ideas
    // (docs/etapa19/propuesta-fisica.optica-geometrica.md). Las predicciones viejas sin huella se vuelven a preguntar, una
    // vez; quien terminó las seis conserva «Ya la estudié».
    { u: 'fisica.optica-geometrica', p: 'prediccionOG', e: 'estudiadaOG',
      cambian: ['snell', 'reflexion-total', 'espejo-plano', 'espejo-concavo', 'lente-delgada', 'fabricante'], antes: ['snell', 'reflexion-total', 'espejo-plano', 'espejo-concavo', 'lente-delgada', 'fabricante'] },
    // Etapa 19 (23 dic): Inducción electromagnética conservó sus seis ids, sin sumar ideas; cinco con otra Predice (las de
    // las ideas 2, 3, 4 y 6 las adelantaba la mesa 3D «Donde nace la corriente»); generador pregunta lo mismo, con las
    // mismas opciones (docs/etapa19/propuesta-fisica.induccion-electromagnetica.md). Las predicciones viejas sin huella de
    // las cinco se vuelven a preguntar, una vez; quien terminó las seis conserva «Ya la estudié».
    { u: 'fisica.induccion-electromagnetica', p: 'prediccionIEM', e: 'estudiadaIEM',
      cambian: ['flujo', 'faraday', 'lenz', 'barra-movil', 'transformador'], antes: ['flujo', 'faraday', 'lenz', 'barra-movil', 'generador', 'transformador'] },
    // Etapa 19 (23 dic): Cilindro, cono y esfera conservó sus seis ids, los seis con otra Predice, sin sumar ideas
    // (zona-y-casquete pasó antes que esfera; la de esfera la adelantaba la mesa «El torno»;
    // docs/etapa19/propuesta-geometria.solidos-de-revolucion.md). Las predicciones viejas sin huella se vuelven a
    // preguntar, una vez; quien terminó las seis conserva «Ya la estudié».
    { u: 'geometria.solidos-de-revolucion', p: 'prediccionSR', e: 'estudiadaSR',
      cambian: ['cilindro', 'cono', 'desarrollo', 'zona-y-casquete', 'esfera', 'pappus'], antes: ['cilindro', 'cono', 'desarrollo', 'esfera', 'zona-y-casquete', 'pappus'] },
    // Etapa 18 (22 dic): Números reales conservó orden (con otra Predice), intervalos y acotados (misma pregunta y mismos
    // ids de opción, con la notación ⟨a; b⟩); perdió tabla-operacion (la enseña Diagramas de flujo) y sumó notacion y
    // acotar (docs/etapa18/propuesta-algebra.md). Quien terminó las cuatro de antes conserva «Ya la estudié».
    { u: 'algebra.numeros-reales', p: 'prediccionNRE', e: 'estudiadaNRE',
      cambian: ['orden'], antes: ['orden', 'intervalos', 'acotados', 'tabla-operacion'] },
    // Etapa 18 (22 dic): Conjuntos conservó sus cinco ids (pertenencia, operaciones, conteo, potencia y cartesiano), los
    // cinco con otra Predice, y sumó tres-grupos (docs/etapa18/propuesta-aritmetica.md). Quien terminó las cinco de antes
    // conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'aritmetica.conjuntos', p: 'prediccionCJ', e: 'estudiadaCJ',
      cambian: ['pertenencia', 'operaciones', 'conteo', 'potencia', 'cartesiano'], antes: ['pertenencia', 'operaciones', 'conteo', 'potencia', 'cartesiano'] },
    // Etapa 18 (22 dic): Trazos de figuras y perímetros conservó un-solo-trazo, recorrido-minimo, deslizar-lados y
    // arcos-que-suman, los cuatro con otra Predice, y sumó extremos-fijos y piezas-juntas
    // (docs/etapa18/propuesta-razonamiento-matematico.md, decisión 2). Quien terminó las cuatro de antes conserva «Ya la
    // estudié»; las dos nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.trazos-y-perimetros', p: 'prediccionTYP', e: 'estudiadaTYP',
      cambian: ['un-solo-trazo', 'recorrido-minimo', 'deslizar-lados', 'arcos-que-suman'], antes: ['un-solo-trazo', 'recorrido-minimo', 'deslizar-lados', 'arcos-que-suman'] },
    // Etapa 20 (23 dic): Movimiento y comparación de figuras conservó mover-sin-deformar, semejanza, rodamiento y
    // area-barrida, los cuatro con otra Predice, y sumó girar-alrededor y reflejar-en-eje
    // (docs/etapa20/propuesta-razonamiento-matematico.transformaciones-de-figuras.md, decisión 2). Quien terminó las
    // cuatro de antes conserva «Ya la estudié»; las dos nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.transformaciones-de-figuras', p: 'prediccionTDF', e: 'estudiadaTDF',
      cambian: ['mover-sin-deformar', 'semejanza', 'rodamiento', 'area-barrida'], antes: ['mover-sin-deformar', 'semejanza', 'rodamiento', 'area-barrida'] },
    // Etapa 20 (23 dic): Probabilidades conservó espacio, union, condicional, bayes y esperanza, y sumó reposicion
    // (docs/etapa20/propuesta-aritmetica.probabilidades.md). Cambian de Predice las cuatro primeras; esperanza conserva la
    // del dado. Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u:'aritmetica.probabilidades', p:'prediccionPRB', e:'estudiadaPRB', cambian:['espacio','union','condicional','bayes'], antes:['espacio','union','condicional','bayes','esperanza'] },
    // Etapa 20 (23 dic): Cónicas conservó lugar-parabola, elipse, hiperbola, recta-tangente y rotacion-ecuacion-general,
    // las cinco con otra Predice, y sumó lugar-geometrico (docs/etapa20/propuesta-trigonometria.conicas.md). Quien terminó
    // las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.conicas', p: 'prediccionCON', e: 'estudiadaCON',
      cambian: ['lugar-parabola', 'elipse', 'hiperbola', 'recta-tangente', 'rotacion-ecuacion-general'], antes: ['lugar-parabola', 'elipse', 'hiperbola', 'recta-tangente', 'rotacion-ecuacion-general'] },
    // Etapa 20 (23 dic): Ruedas, poleas y engranajes conservó engranajes, faja y mismo-eje, los tres con otra Predice, y
    // sumó cadena, cuerdas y marcas (docs/etapa20/propuesta-rm-ruedas.md). Quien terminó las tres de antes conserva «Ya
    // la estudié»; las tres nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.ruedas-poleas-engranajes', p: 'prediccionRPE', e: 'estudiadaRPE',
      cambian: ['engranajes', 'faja', 'mismo-eje'], antes: ['engranajes', 'faja', 'mismo-eje'] },
    // Etapa 20 (23 dic): Rutas y visualización espacial conservó rutas-en-el-plano, rutas-en-el-espacio y vistas, los
    // tres con otra Predice, y sumó paso-obligado, lectura-de-palabras y desarrollos (docs/etapa20/propuesta-rm-rutas.md).
    // Quien terminó las tres de antes conserva «Ya la estudié»; las tres nuevas le quedan por hacer.
    { u: 'razonamiento-matematico.rutas-y-visualizacion-espacial', p: 'prediccionRVE', e: 'estudiadaRVE',
      cambian: ['rutas-en-el-plano', 'rutas-en-el-espacio', 'vistas'], antes: ['rutas-en-el-plano', 'rutas-en-el-espacio', 'vistas'] },
    // Etapa 18 (23 dic): Triángulos oblicuángulos conservó sus cinco ids (ley-de-senos, caso-ambiguo, ley-de-cosenos,
    // proyecciones-tangentes y rumbos), los cinco con otra Predice, y sumó que-ley (docs/etapa18/propuesta-trigonometria.md).
    // Quien terminó las cinco de antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'trigonometria.triangulos-oblicuangulos', p: 'prediccionTOB', e: 'estudiadaTOB',
      cambian: ['ley-de-senos', 'caso-ambiguo', 'ley-de-cosenos', 'proyecciones-tangentes', 'rumbos'], antes: ['ley-de-senos', 'caso-ambiguo', 'ley-de-cosenos', 'proyecciones-tangentes', 'rumbos'] },
    // Etapa 18 (22 dic): Textos argumentativos y dialécticos conservó tesis-razones, cuestion-y-posturas y
    // tesis-antitesis-sintesis, los tres con otra Predice, y sumó objecion-y-respuesta
    // (docs/etapa18/propuesta-razonamiento-verbal.textos-argumentativos-y-dialecticos.md). Quien terminó las tres de
    // antes conserva «Ya la estudié»; la nueva le queda por hacer.
    { u: 'razonamiento-verbal.textos-argumentativos-y-dialecticos', p: 'prediccionTAD', e: 'estudiadaTAD',
      cambian: ['tesis-razones', 'cuestion-y-posturas', 'tesis-antitesis-sintesis'], antes: ['tesis-razones', 'cuestion-y-posturas', 'tesis-antitesis-sintesis'] },
    // Etapa 18 (22 dic): Áreas y líneas notables conservó sus cinco ids, todos con otra Predice
    // (docs/etapa18/propuesta-trigonometria.areas-y-lineas-notables.md). No sumó ideas: «Ya la estudié» se queda como está.
    { u: 'trigonometria.areas-y-lineas-notables', p: 'prediccionARL',
      cambian: ['area-dos-lados', 'heron-semiangulos', 'area-y-radios', 'cevianas', 'area-cuadrilatero'] },
    // Tanda B3 (23 dic): Traslados y puntos cardinales conservó sus tres ids. La torre y el número que pasa traen otra
    // Predice; la de lo caminado pregunta lo mismo y sigue valiendo (docs/tanda-b3/propuesta-traslados-y-puntos-cardinales.md).
    // No sumó ideas: «Ya la estudié» se queda como está.
    { u: 'razonamiento-matematico.traslados-y-puntos-cardinales', p: 'prediccionTRA',
      cambian: ['torre-que-se-muda', 'pasar-un-numero'] },
  ];
  // Borra, una sola vez (su marca), las predicciones guardadas sin huella de las ideas que se rehicieron con otra
  // predicción y conservaron su id. Las que traen huella (prediccionDe) las revisa la app al abrir la idea.
  // Una mesa del laboratorio que sale y cuya escena queda en otra mesa de la misma unidad. Muda los casos guardados
  // (est.coleccion) con `valores(viejos)`, y la mesa abierta. `retos` ({ posición vieja: posición nueva }) es opcional:
  // solo si los retos pasaron a la mesa nueva, lleva los logrados y los vistos con ayuda. Una sola vez (marca).
  function mesaRetirada(est, { marca, unidad, de, a, valores, retos }) {
    if (est[marca] >= 1) return false;
    const lab = est.teoria && est.teoria[unidad] && est.teoria[unidad].lab;
    const casos = (Array.isArray(est.coleccion) ? est.coleccion : []).filter(c => c && c.unidad === unidad && c.mesa === de);
    if (!casos.length && !(lab && (lab.mesa === de || (lab.logradas && lab.logradas[de])))) return false;   // nada que mudar: no se marca ni se guarda
    est[marca] = 1;
    if (lab) {
      if (lab.mesa === de) lab.mesa = a;
      const viejas = lab.logradas && lab.logradas[de], ay = lab.ayudas && lab.ayudas[de];
      if (retos && Array.isArray(viejas)) {
        const n = lab.logradas[a] = Array.isArray(lab.logradas[a]) ? lab.logradas[a] : [];
        for (const k of viejas) if (retos[k] !== undefined && !n.includes(retos[k])) n.push(retos[k]);
      }
      if (retos && ay && typeof ay === 'object') {
        const n = lab.ayudas[a] = lab.ayudas[a] || {};
        for (const k of Object.keys(ay)) if (retos[k] !== undefined) n[retos[k]] = Math.max(n[retos[k]] || 0, ay[k]);
      }
    }
    for (const c of casos) { c.mesa = a; c.valores = valores(c.valores || {}); }
    return true;
  }
  // Retos de mesa que cambiaron de contenido sin cambiar de posición (`retos`: mesa → posiciones). Lo logrado y lo visto con
  // ayuda se guardan por posición (lab.logradas y lab.ayudas), así que lo de antes contaría para un reto que el alumno no
  // ha hecho. Una sola vez (marca): saca esas posiciones y las deja en lab.retosAntes, para que nada se borre.
  function retoCambiado(est, { marca, unidad, retos }) {
    if (est[marca] >= 1) return false;
    est[marca] = 1;
    const lab = est.teoria && est.teoria[unidad] && est.teoria[unidad].lab;
    for (const [mesa, cuales] of Object.entries(lab ? retos : {})) {
      const l = lab.logradas && lab.logradas[mesa], ay = lab.ayudas && lab.ayudas[mesa], antes = { logradas: [], ayudas: {} };
      for (const k of cuales) {
        if (Array.isArray(l) && l.includes(k)) { l.splice(l.indexOf(k), 1); antes.logradas.push(k); }
        if (ay && typeof ay === 'object' && ay[k] !== undefined) { antes.ayudas[k] = ay[k]; delete ay[k]; }
      }
      if (antes.logradas.length || Object.keys(antes.ayudas).length) (lab.retosAntes = lab.retosAntes || {})[mesa] = antes;
    }
    return true;
  }
  // Regla general (22 dic 2026) para los juegos de las ideas en el laboratorio. El juego de una idea es una mesa con el id
  // de la idea o con `juego-<idea>`, según la unidad, y sale cuando una mesa nueva ocupa su idea. Aquí se dice, sin tocar lo
  // guardado: con qué otro id pudo guardarse cada juego que sigue (`tambien`, idea → ids) y qué juegos tienen casos pero ya
  // no tienen mesa (`vuelven`, ids de ideas): esos reaparecen solo para ese alumno (app/teoria.js). Un id que hoy es de una
  // mesa propia de la unidad es de esa mesa, y un caso sin los controles del juego no es suyo. Los juegos no traen retos:
  // nada que marcar ni que sumar.
  function esCasoDeJuego(caso, idea) {
    const v = caso && caso.valores;
    return !!v && typeof v === 'object' && ((idea.juega && idea.juega.controles) || []).every(c => v[c.id] !== undefined);
  }
  function juegosGuardados(est, def, mesas) {
    const propias = new Set((def.laboratorio || []).map(m => m.id)), hay = new Set(mesas.map(m => m.id));
    const casos = (Array.isArray(est.coleccion) ? est.coleccion : []).filter(c => c && c.unidad === def.unidad);
    const tambien = {}, vuelven = [];
    for (const i of def.ideas) {
      if (!i.juega) continue;
      const ids = [i.id, `juego-${i.id}`].filter(id => !propias.has(id));
      tambien[i.id] = ids;
      if (!ids.some(id => hay.has(id)) && casos.some(c => ids.includes(c.mesa) && esCasoDeJuego(c, i))) vuelven.push(i.id);
    }
    return { tambien, vuelven };
  }
  // Regla general (23 dic 2026) para un caso guardado cuya mesa ya no existe y no tiene mudanza (el primero: «Tres
  // conjuntos», de Conjuntos). El caso no se toca ni se borra: sigue en «Tu colección», pero la app no ofrece abrirlo ni
  // dice que «está como lo dejaste». `labDeUnidad(def)` resume lo que hace falta para saberlo sin cargar la unidad (va al
  // catálogo, en teoria.lab): los ids de las mesas de hoy, con el mismo criterio que mesasDe en app/teoria.js
  // (nucleo/casos-sin-mesa.test.js vigila que no se separen), y los controles del juego de cada idea.
  // `casoConMesa(caso, lab)` dice si el caso se puede abrir: su mesa existe, o es de un juego que sigue o que vuelve
  // (juegosGuardados). Sin resumen (un catálogo anterior) no se afirma nada: se trata como siempre. Las listas van como
  // texto separado por espacios (los ids no los llevan) para que el catálogo no crezca de más.
  function labDeUnidad(def) {
    const propias = def.laboratorio || [], ideas = def.ideas || [], mapa = def.laboratorioIdeas || {};
    let mesas = propias.map(m => m.id);
    if (!propias.length) mesas = ideas.map(i => i.id);
    else if (def.laboratorioJuegos === 'id-de-idea') mesas = mesas.concat(ideas.map(i => i.id));
    else for (const i of ideas) if (!propias.some(m => (mapa[m.id] || []).includes(i.id))) mesas.push(`juego-${i.id}`);
    return { mesas: mesas.join(' '), juegos: Object.fromEntries(ideas.filter(i => i.juega).map(i => [i.id, (i.juega.controles || []).map(c => c.id).join(' ')])) };
  }
  function casoConMesa(caso, lab) {
    if (!caso || !lab || typeof lab.mesas !== 'string') return true;
    if (lab.mesas.split(' ').includes(caso.mesa)) return true;
    return Object.entries(lab.juegos || {}).some(([id, controles]) => (caso.mesa === id || caso.mesa === `juego-${id}`) &&
      esCasoDeJuego(caso, { juega: { controles: controles.split(' ').filter(Boolean).map(c => ({ id: c })) } }));
  }
  const CASO_SIN_MESA = 'Esta mesa cambió. Tu caso sigue guardado aquí.';
  function sinHuella(est, de, { marca, ideas }) {
    if (est[marca] >= 1) return false;
    est[marca] = 1;
    const t = est.teoria && est.teoria[de];
    if (t && t.ideas) for (const id of ideas) {
      const i = t.ideas[id];
      if (i && i.prediccion !== undefined && !i.prediccionDe) delete i.prediccion;
    }
    return true;
  }
  // «La estudié» de una unidad que se queda con ideas nuevas (una mudanza que además agregó ideas): quien había terminado
  // todas las ideas de antes (estudiada.ideas) la tenía estudiada, y con las nuevas por hacer ya no la tendría completa.
  // Se le guarda como «Ya la estudié» (est.marcadas, con la fecha de su visita), una sola vez (estudiada.marca), para que
  // no pierda el nivel ni se le cierren las unidades que la piden; las ideas nuevas le quedan por hacer. Cuenta una idea
  // vieja como hecha si está hecha en la unidad, o en la de destino con su nombre nuevo (quien ya mudó, o quien la hizo
  // allá). Nada de esto toca la teoría ni las respuestas.
  function conservaEstudio(est, { de, a, renombrar, estudiada: { marca, ideas, fecha } }) {
    if (est[marca] >= 1) return false;
    est[marca] = 1;
    const t = ((est.teoria || {})[de] || {}).ideas || {}, n = ((est.teoria || {})[a] || {}).ideas || {};
    const hecha = id => !!((t[id] && t[id].hecha) || (renombrar && renombrar[id] && n[renombrar[id]] && n[renombrar[id]].hecha));
    if (ideas.every(hecha) && !(est.marcadas || {})[de]) {
      est.marcadas = est.marcadas && typeof est.marcadas === 'object' ? est.marcadas : {};
      const v = (est.vistas || {})[de];
      est.marcadas[de] = typeof v === 'string' && v ? v : fecha;
    }
    return true;
  }
  // Unidades que se partieron en dos (Gerson): las ideas que se fueron, sus mesas del laboratorio, las marcas del glosario
  // de sus palabras y la visita pasan a la unidad nueva; quien ya había empezado no pierde nada ni encuentra la unidad
  // nueva cerrada. Cada partición tiene su marca en est (una sola vez cada una). Una mudanza (mudanza: true) lleva ideas
  // a una unidad que ya existía: pueden cambiar de nombre (renombrar) y no copian la visita ni «Ya la estudié».
  const PARTICIONES = [
    // 16 nov: «Magnitudes y vectores» → «Magnitudes y unidades» (conserva el id) + fisica.vectores.
    { marca: 'partidoV', de: 'fisica.magnitudes-y-vectores', a: 'fisica.vectores',
      ideas: ['componentes', 'resultante', 'productos'], mesas: ['flechas-espacio', 'suma-libre', 'componentes', 'productos-libre'] },
    // 17 nov: «Exponentes, radicales y productos notables» → «Exponentes y radicales» (conserva el id) +
    // algebra.productos-notables (docs/etapa3/decisiones.md, «Segunda ronda»).
    { marca: 'partidoExp', de: 'algebra.exponentes-y-productos-notables', a: 'algebra.productos-notables',
      ideas: ['cuadrado-suma', 'radicales-dobles', 'racionalizar'], mesas: ['cubo-se-abre', 'rectangulo-x-p-q'],
      glosario: ['producto notable', 'diferencia de cuadrados', 'arista', 'volumen', 'identidad', 'distributiva', 'radical doble',
        'denominador', 'racionalizar', 'conjugado'] },
    // 18 nov: «MRU, MRUV y caída libre» → «Movimiento rectilíneo uniforme» (conserva el id) + fisica.mruv-y-caida-libre
    // (docs/etapa4/decisiones.md). Las mesas ida-vuelta (área bajo v–t) y recta-vt son de la gráfica v–t; la pista con
    // acelerador, de la aceleración. Las palabras van con su clave del glosario (sin tildes: Glosario.clave).
    { marca: 'partidoMRU', de: 'fisica.movimiento-rectilineo', a: 'fisica.mruv-y-caida-libre',
      ideas: ['pendiente-aceleracion', 'caida-libre'], mesas: ['pista-libre', 'ida-vuelta', 'recta-vt'],
      glosario: ['aceleracion', 'caida libre', 'gravedad'],
      // Las ideas que se quedaron (mru, desplazamiento-distancia y encuentro) conservan su id pero se rehicieron con
      // otra predicción (auditoría de MRU, 18 nov, A1). La app ya vuelve a preguntar si la opción no existe o si la
      // pregunta cambió desde que se respondió (huella prediccionDe). Una predicción guardada sin huella es de antes de
      // la huella, y pudo responder la pregunta vieja: se borra una vez, con su propia marca (partidoMRU ya corrió para
      // quien entró). Lo demás de la idea (hecha, momento, casos) se queda.
      sinHuella: { marca: 'prediccionMRU', ideas: ['mru', 'desplazamiento-distancia', 'encuentro'] } },
    // 19 nov: «Movimiento parabólico y circular» → «Movimiento parabólico» (conserva el id) + fisica.movimiento-circular
    // (docs/etapa5/propuesta-fisica.md §9, decisión 1). Se van las tres ideas del giro, sus dos mesas (la rueda y el giro)
    // y sus once palabras (con su clave del glosario, sin tildes). La idea que se queda, `un-reloj-dos-ejes`, conserva su
    // predicción (la soltada contra la lanzada) con los mismos ids de opción: lo guardado sigue valiendo y no se borra.
    // Quien había terminado las cuatro ideas de antes conserva «Ya la estudié» en las dos unidades (estudiada): con las
    // ideas nuevas por hacer perdería el nivel y se le cerrarían Gravitación, Oscilaciones y Magnetismo.
    { marca: 'partidoPC', de: 'fisica.movimiento-parabolico-y-circular', a: 'fisica.movimiento-circular',
      ideas: ['arco-y-radian', 'rapidez-constante-acelera', 'dos-aceleraciones'], mesas: ['rueda', 'giro'],
      // Las cuatro últimas son palabras nuevas de Movimiento circular (fase 3): la unidad vieja no las tenía, pero si
      // alguna quedó marcada con el id viejo (un glosario armado antes de la partición), también se va.
      glosario: ['radian', 'desplazamiento angular', 'velocidad angular', 'aceleracion angular', 'velocidad tangencial', 'periodo', 'frecuencia',
        'mcu', 'mcuv', 'aceleracion centripeta', 'aceleracion tangencial', 'arco', 'transmision', 'cambio de velocidad', 'aceleracion total'],
      estudiada: { marca: 'estudiadaPC', fecha: '2026-11-19',
        ideas: ['un-reloj-dos-ejes', 'arco-y-radian', 'rapidez-constante-acelera', 'dos-aceleraciones'] },
      // Fase 3 (19 nov): `arco-y-radian` y `dos-aceleraciones` conservan su id con otra Predice (la vuelta de la cabina y
      // el carrusel que ya gira parejo). Una predicción suya guardada sin huella es de la pregunta vieja y se borra una vez
      // (prediccionPC), en la unidad nueva (en: después de partir, las ideas ya están allá). `rapidez-constante-acelera`
      // conserva su pregunta con los mismos ids de opción: no se toca.
      sinHuella: { marca: 'prediccionPC', en: 'fisica.movimiento-circular', ideas: ['arco-y-radian', 'dos-aceleraciones'] } },
    // 18 nov: las sumatorias de «Las cuatro operaciones» se mudan a «Sucesiones y series», que ya existía y tenía la misma
    // idea con otro nombre (docs/etapa4/decisiones.md). Es una mudanza, no una partición:
    //   - la idea `sumatorias` pasa a ser `suma-rectangulo` (renombrar); si el alumno ya la tenía allá, se queda la suya;
    //   - su predicción no viaja (era otra pregunta, con otras opciones): se conserva lo demás (hecha, momento, casos);
    //   - la idea en curso de Sucesiones no se toca si ya tenía una;
    //   - «Ya la estudié» y la visita de Las cuatro operaciones no valen para Sucesiones (mudanza: true);
    //   - las ideas que se quedan y se rehicieron con otra predicción (mismo id, otras opciones) pierden la predicción
    //     guardada si era una opción que ya no existe (reiniciaPrediccion: idea → ids viejos): el lector la buscaría;
    //   - quien había terminado las 6 ideas de antes conserva «La estudié» (estudiada, con su propia marca, porque
    //     mudadoSum ya corrió para quien entró entre el 18 nov y esta corrección): con las 2 ideas nuevas (prestamo y
    //     cifras-ocultas) quedaba con 5 de 7, perdía el nivel y se le cerraban Divisibilidad, Combinatoria, Razonamiento
    //     numérico y Polinomios si no los había abierto (auditoría de Las cuatro operaciones, B9). Las nuevas quedan por hacer.
    { marca: 'mudadoSum', de: 'aritmetica.cuatro-operaciones', a: 'aritmetica.sucesiones-y-series',
      ideas: ['sumatorias'], renombrar: { sumatorias: 'suma-rectangulo' }, sinPrediccion: true, mudanza: true,
      reiniciaPrediccion: { complemento: ['nueves', 'cada10'], 'multiplicar-partes': ['tres', 'diez', 'triple'],
        'defecto-exceso': ['mismo', 'divisor'], 'cifras-producto': ['suma', 'menos'] },
      mesas: ['escaleras-a-z'], glosario: ['sumatoria'],
      estudiada: { marca: 'estudiadaSum', fecha: '2026-11-18',
        ideas: ['otras-bases', 'sumatorias', 'complemento', 'multiplicar-partes', 'defecto-exceso', 'cifras-producto'] } },
    // 19 nov: «Tabla periódica» → «Tabla periódica» (conserva el id: periodos, grupos, bloques y metales) +
    // quimica.propiedades-periodicas (radio, ionización y electronegatividad; docs/etapa5/propuesta-quimica.md §3 y §12).
    // Las dos mesas del laboratorio comparan propiedades: van con la unidad nueva. La idea `periodos-grupos-bloques`
    // conserva su id con otra Predice (el rubidio): una predicción suya guardada sin huella es de la pregunta vieja y se
    // borra una vez (prediccionTP). Quien había terminado las cinco ideas de antes conserva «Ya la estudié» en Tabla
    // periódica (estudiadaTP), que ahora tiene dos ideas nuevas (`bloques-transicion` y `metales-no-metales`).
    { marca: 'partidoTP', de: 'quimica.tabla-periodica', a: 'quimica.propiedades-periodicas',
      ideas: ['radio-atomico-ionico', 'energia-ionizacion', 'electronegatividad'], mesas: ['tres-propiedades', 'dos-elementos'],
      glosario: ['radio atomico', 'picometro', 'carga nuclear', 'energia de ionizacion', 'afinidad electronica', 'electronegatividad', 'tendencia periodica'],
      sinHuella: { marca: 'prediccionTP', ideas: ['periodos-grupos-bloques'] },
      estudiada: { marca: 'estudiadaTP', fecha: '2026-11-19',
        ideas: ['periodos-grupos-bloques', 'ubicacion-lewis', 'radio-atomico-ionico', 'energia-ionizacion', 'electronegatividad'] } },
    // 19 nov (etapa 6): «Enlace químico y fuerzas intermoleculares» → «Enlace químico» (conserva el id) +
    // quimica.geometria-molecular (forma, hibridación, polaridad de la molécula y fuerzas entre moléculas;
    // docs/etapa6/propuesta-quimica.md §3 y §12). Se van las ideas `forma-polaridad` y `fuerzas-intermoleculares`, las mesas
    // de la molécula en 3D y de los dos dipolos, y sus palabras (clave del glosario, sin tildes). `tres-enlaces` y
    // `lewis-octeto` conservan su id con otra Predice (el probador y el N₂): una predicción suya sin huella se borra una vez
    // (prediccionEN). Quien había terminado las cinco ideas de antes conserva «Ya la estudié» en las dos (estudiadaEN).
    { marca: 'partidoEN', de: 'quimica.enlace-quimico', a: 'quimica.geometria-molecular',
      ideas: ['forma-polaridad', 'fuerzas-intermoleculares'], mesas: ['molecula-gira', 'dos-dipolos'],
      glosario: ['dipolo', 'molecula polar', 'forma molecular', 'region de electrones', 'fuerzas intermoleculares', 'puente de hidrogeno', 'fuerzas de london', 'dipolo-dipolo'],
      sinHuella: { marca: 'prediccionEN', ideas: ['tres-enlaces', 'lewis-octeto'] },
      estudiada: { marca: 'estudiadaEN', fecha: '2026-11-19',
        ideas: ['tres-enlaces', 'lewis-octeto', 'resonancia', 'forma-polaridad', 'fuerzas-intermoleculares'] } },
  ];
  function partir(est, { marca, de, a, ideas, mesas, glosario, renombrar, sinPrediccion, mudanza, reiniciaPrediccion }) {
    if (est[marca] >= 1) return false;
    est[marca] = 1;
    const t = est.teoria && est.teoria[de];
    if (t && t.ideas) for (const [id, viejas] of Object.entries(reiniciaPrediccion || {})) if (t.ideas[id] && viejas.includes(t.ideas[id].prediccion)) delete t.ideas[id].prediccion;
    if (t && t.ideas) for (const id of ideas) if (t.ideas[id]) {
      const n = est.teoria[a] = est.teoria[a] || { ideas: {} };
      n.ideas = n.ideas || {};
      const destino = (renombrar && renombrar[id]) || id;
      const lleva = Object.assign({}, t.ideas[id]);
      if (sinPrediccion) delete lleva.prediccion;
      if (!n.ideas[destino]) n.ideas[destino] = sinPrediccion ? lleva : t.ideas[id];
      delete t.ideas[id];
      if (t.idea === id) { t.idea = undefined; if (!mudanza || !n.idea) n.idea = destino; }
    }
    for (const c of Array.isArray(est.coleccion) ? est.coleccion : []) {
      if (c && c.unidad === de && mesas.includes(c.mesa)) c.unidad = a;
    }
    // «Ya me la sé» de una palabra que ahora se define en la unidad nueva (est.glosario[unidad][término]).
    const g = est.glosario && est.glosario[de];
    if (g && glosario) for (const k of Object.keys(g)) if (glosario.includes(k)) {
      const n = est.glosario[a] = est.glosario[a] || {};
      if (n[k] === undefined) n[k] = g[k];
      delete g[k];
    }
    // «Ya la estudié» en la unidad vieja incluía lo que se fue: la marca y la visita también valen para la nueva.
    if (!mudanza) for (const k of ['vistas', 'marcadas']) if (est[k] && est[k][de] && !est[k][a]) est[k][a] = est[k][de];
    return true;
  }

  return { NIVELES, MIN_AYUDA, MIN_SOLO, indice, nivel, estudiadas, teoriaCompleta, migrar, juegosGuardados, esCasoDeJuego, JUEGOS_CAMBIADOS, labDeUnidad, casoConMesa, CASO_SIN_MESA };
});
