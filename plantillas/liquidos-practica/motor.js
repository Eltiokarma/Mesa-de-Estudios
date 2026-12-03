/*
 * Motor de la práctica «Líquidos, sólidos y cambios de estado» (liquidos-practica): los constructores de cada tipo de
 * problema, con su correcta y el valor de cada error. Lo usan el generador (generador.js, que arma las alternativas) y la
 * teoría de la unidad (contenido/teoria/quimica/liquidos-y-solidos.js, «Ahora tú»), así los dos hacen las mismas cuentas
 * (regla 1). Sin DOM ni dependencias propias: solo el motor de la escena (plantillas/liquidos-y-solidos/motor.js). Funciona
 * en el navegador (window.MotorLiquidosPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng) → { correcta, errores (de 3 a 4, sin repetir ni fuga), enunciado, pregunta, datos, solucion, _datos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../liquidos-y-solidos/motor.js') : root.MotorLiquidos);
  if (nodo) module.exports = api;
  else root.MotorLiquidosPractica = api;
})(typeof self !== 'undefined' ? self : this, function (ML) {
  'use strict';
  const ID = 'liquidos-practica', UNIDAD = 'quimica.liquidos-y-solidos';
  const VARS = { o: { nombre: 'presión', color: 'o' }, h: { nombre: 'temperatura', color: 'h' }, i: { nombre: 'átomos de la celda', color: 'i' } };
  const v = (clave, texto) => ({ v: clave, t: String(texto) });
  // El azar con semilla de nucleo/azar.js, igual número a número.
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  const fmt = (x, d = 1) => { const r = Math.round(x * 10 ** d) / 10 ** d; return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ','); };
  const mmHg = x => `${fmt(x)} mmHg`, grados = x => `${fmt(x, 0)} °C`, mm = x => `${fmt(x)} mm`, pct = x => `${fmt(x, 0)} %`, atm = x => `${fmt(x)} atm`;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const sub = k => String(k).split('').map(c => SUBS[+c]).join('');
  // Presión de vapor del agua (motor) redondeada a 0,1 mmHg: el número que el alumno lee es el que se usa.
  const pvAgua = t => Math.round(ML.presionVapor('agua', t).mmHg * 10) / 10;

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { GQ16: 'documentado', GQ17: 'documentado', GQ18: 'documentado', GQ19: 'documentado', BQ01: 'documentado' };
  const fuenteDe = id => (/^BQ/.test(id) ? 'docs/investigacion/encargo-3/B-errores-quimica.md' : 'docs/investigacion/gases-soluciones-ideas-erroneas.md');
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  const errN = (id, x, f, explicacion) => (Number.isFinite(x) && x > 0 ? err(id, f(x), explicacion) : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }
  const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  // La lista de errores de un caso, sin vacíos ni repetidos, en escala (de 1/20 a 20 veces la correcta si son números).
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    const puro = t => /^[−\d,]+ (mmHg|mm|°C|%|átomos?)$/.test(t);
    // Un distractor numérico va de 1/20 a 20 veces la correcta y a más del 2 % de ella (lecciones e10-e11, 15).
    const enEscala = e => { const c = num(o.correcta), x = num(e.texto); return !(puro(o.correcta) && puro(e.texto) && c > 0 && x > 0) || (x / c <= 20 && c / x <= 20 && Math.abs(x - c) > 0.02 * c); };
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|Infinity|undefined/.test(e.texto) && !vistos.has(e.texto) && enEscala(e)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  // =====================================================================================================================
  // ---- Idea 1: sólido, líquido y gas ----
  const ESTADO = { solido: 'sólido', liquido: 'líquido', gas: 'gas' };
  const CAMBIO = {
    fusion: ['fusión', 'solido', 'liquido'], solidificacion: ['solidificación', 'liquido', 'solido'], vaporizacion: ['vaporización', 'liquido', 'gas'],
    condensacion: ['condensación', 'gas', 'liquido'], sublimacion: ['sublimación', 'solido', 'gas'], inversa: ['sublimación inversa', 'gas', 'solido'],
  };
  const D1 = {
    nombres: 'Fusión: sólido a líquido; vaporización: líquido a gas; sublimación: sólido a gas',
    inversos: 'Solidificación, condensación y sublimación inversa: los mismos cambios al revés',
  };
  // Por qué un nombre equivocado no calza, empezando por lo que sí se pensó bien.
  function porQueNo(malo, bien) {
    const [nm, dm, am] = CAMBIO[malo], [nb, db, ab] = CAMBIO[bien];
    const comun = dm === db ? `Bien que parte del ${ESTADO[db]}` : am === ab ? `Bien que termina en ${ESTADO[ab]}` : 'Es un cambio de estado, cierto';
    return `${comun}. Pero la ${nm} va de ${ESTADO[dm]} a ${ESTADO[am]}; aquí pasa de ${ESTADO[db]} a ${ESTADO[ab]}: ${nb}.`;
  }
  const porQueNoCorto = (malo, bien) => porQueNo(malo, bien).replace(/^[^.]*\. Pero /, 'Pero ');
  const codigoNombre = (malo, bien) => (CAMBIO[malo][1] === CAMBIO[bien][2] && CAMBIO[malo][2] === CAMBIO[bien][1] ? (/sublim|inversa/.test(malo) ? 'QM-SUBLIMA-INVERSA' : 'QM-CAMBIO-SENTIDO') : 'QM-CAMBIO-NOMBRE');
  const SITUACIONES = {
    ahoraTu: [
      ['La naftalina del ropero se achica con los meses sin dejar ningún líquido.', 'sublimacion'],
      ['En una helada, el vapor del aire forma escarcha sobre el pasto sin mojarlo antes.', 'inversa'],
      ['La cera derretida que cae de una vela se endurece sobre la mesa.', 'solidificacion'],
      ['Un charco de la pista se seca en una tarde de sol.', 'vaporizacion'],
      ['La mantequilla se derrite en la sartén caliente.', 'fusion'],
      ['Aparecen gotas en la cara de adentro de la tapa de una olla.', 'condensacion'],
      ['Un trozo de hielo seco suelta humo y se achica sin dejar charco.', 'sublimacion'],
      ['El agua de la cubeta se vuelve hielo en el congelador.', 'solidificacion'],
      ['El chocolate de un helado se derrite en la mano.', 'fusion'],
      ['En las paredes del congelador crece escarcha a partir del vapor del aire.', 'inversa'],
      ['La gasolina de un frasco destapado desaparece en unos días.', 'vaporizacion'],
      ['El vapor de la ducha forma gotitas en el espejo frío.', 'condensacion'],
    ],
  };
  function nombreCambio(rng, banco = 'ahoraTu') {
    const [sit, k] = rng.elegir(SITUACIONES[banco] || SITUACIONES.ahoraTu);
    return { correcta: CAMBIO[k][0], _datos: { cambio: k },
      enunciado: [sit], pregunta: ['¿Qué cambio de estado es?'], datos: [D1.nombres, D1.inversos],
      errores: Object.keys(CAMBIO).filter(x => x !== k).map(x => err(codigoNombre(x, k), CAMBIO[x][0], porQueNo(x, k))),
      solucion: [[`Pasa de ${ESTADO[CAMBIO[k][1]]} a ${ESTADO[CAMBIO[k][2]]}:`], [v('h', CAMBIO[k][0])]] };
  }
  const PARTICULAS = {
    solido: 'Juntas y fijas en su lugar', liquido: 'Juntas, pero se deslizan unas sobre otras', gas: 'Muy separadas y libres',
  };
  const DESCRIPCION = [
    ['Una sustancia toma la forma del frasco, no lo llena entero y casi no se deja apretar.', 'liquido'],
    ['Una muestra conserva su forma en cualquier recipiente y casi no se deja apretar.', 'solido'],
    ['Una muestra llena todo el frasco en que la pongas y se deja apretar en una jeringa.', 'gas'],
    ['El aceite de una botella pasa a un plato: cambia de forma, pero sigue ocupando lo mismo.', 'liquido'],
    ['El aire de una pelota se deja apretar con la mano y llena toda la pelota.', 'gas'],
    ['Un cubo de hielo pasa del vaso al plato y no cambia de forma.', 'solido'],
  ];
  function estadoParticulas(rng) {
    const [d, k] = rng.elegir(DESCRIPCION);
    const exp = { solido: 'Bien que piensas en las partículas. Pero si estuvieran fijas, la muestra tendría forma propia', liquido: 'Bien que piensas en las partículas. Pero si se deslizaran juntas, la muestra no llenaría todo ni se apretaría', gas: 'Bien que piensas en las partículas. Pero si estuvieran separadas, la muestra llenaría todo el recipiente y se apretaría' };
    return { correcta: PARTICULAS[k], _datos: { estado: k },
      enunciado: [d], pregunta: ['¿Cómo están sus partículas?'], datos: ['Las partículas son las mismas en los tres estados; cambia cuán juntas y libres están'],
      errores: [...Object.keys(PARTICULAS).filter(x => x !== k).map(x => err('QM-ESTADO', PARTICULAS[x], `${exp[x]}; aquí la muestra es ${ESTADO[k]}.`)),
        err('GQ16', 'Juntas, pero cada una más pequeña', 'Bien que importa cuán juntas están. Pero las partículas no cambian de tamaño: cambia la distancia entre ellas.'),
        err('GQ17', 'Pegadas unas a otras, sin espacio entre ellas', `Es cierto que en algunos estados están juntas. Pero si no hubiera espacio, nada se podría apretar; aquí la muestra es ${ESTADO[k]}.`)],
      solucion: [[`Es ${ESTADO[k]}:`], [PARTICULAS[k]]] };
  }
  const PARES = [
    ['El vapor de agua del aire toca una lata helada y forma gotas; en el congelador, ese mismo vapor forma escarcha.', ['condensacion', 'inversa']],
    ['Unas bolitas de naftalina pasan a vapor, y ese vapor forma cristalitos en la tapa fría del frasco.', ['sublimacion', 'inversa']],
    ['El agua de una olla hierve, y el vapor deja gotas en la tapa.', ['vaporizacion', 'condensacion']],
    ['Un cubo de hielo se derrite en un plato, y en la tarde el charquito se seca al sol.', ['fusion', 'vaporizacion']],
    ['El estaño de una soldadura se derrite con el cautín y luego se endurece al enfriarse.', ['fusion', 'solidificacion']],
  ];
  const VECINO = { fusion: 'sublimacion', solidificacion: 'inversa', vaporizacion: 'sublimacion', condensacion: 'fusion', sublimacion: 'vaporizacion', inversa: 'solidificacion' };
  const par = ks => `${cap(CAMBIO[ks[0]][0])} y ${CAMBIO[ks[1]][0]}`;
  const opuesto = { fusion: 'solidificacion', solidificacion: 'fusion', vaporizacion: 'condensacion', condensacion: 'vaporizacion', sublimacion: 'inversa', inversa: 'sublimacion' };
  function dosCambios(rng) {
    const [sit, ks] = rng.elegir(PARES);
    const errores = [];
    for (const i of [0, 1]) {
      const otro = ks.slice(); otro[i] = opuesto[ks[i]];
      if (otro[0] !== otro[1]) errores.push(err(codigoNombre(otro[i], ks[i]), par(otro), `${i === 0 ? 'El segundo' : 'El primero'} está bien. ${porQueNoCorto(otro[i], ks[i])}`));
    }
    for (const i of [0, 1]) {
      const otro = ks.slice(); otro[i] = VECINO[ks[i]];
      if (otro[0] !== otro[1]) errores.push(err('QM-CAMBIO-NOMBRE', par(otro), `${i === 0 ? 'El segundo' : 'El primero'} está bien. ${porQueNoCorto(otro[i], ks[i])}`));
    }
    // Sin pasar por líquido (escarcha, cristalitos): la confusión con la solidificación.
    if (ks.includes('inversa')) { const o = ks.map(k => (k === 'inversa' ? 'solidificacion' : k)); errores.push(err('QM-ESCARCHA-SOLIDIFICA', par(o), `Bien el otro cambio. Pero la escarcha sale del vapor sin pasar por agua líquida: es sublimación inversa, no solidificación, que parte de un líquido.`)); }
    if (ks.includes('condensacion') || ks.includes('inversa')) errores.push(err('BQ01', 'Una reacción: el frío une hidrógeno y oxígeno', 'Bien que algo nuevo aparece a la vista. Pero las moléculas de agua ya estaban en el vapor: solo cambian de estado, sin formar otra sustancia.'));
    if (!ks.includes('vaporizacion')) errores.push(err('QM-CAMBIO-NOMBRE', par(ks.map(k => (k === ks[0] ? 'vaporizacion' : k))), `El segundo está bien. ${porQueNoCorto('vaporizacion', ks[0])}`));
    return { correcta: par(ks), _datos: { cambios: ks },
      enunciado: [sit], pregunta: ['¿Qué dos cambios de estado ocurren, en orden?'], datos: [D1.nombres, D1.inversos],
      errores, solucion: [[`Primero de ${ESTADO[CAMBIO[ks[0]][1]]} a ${ESTADO[CAMBIO[ks[0]][2]]}; después de ${ESTADO[CAMBIO[ks[1]][1]]} a ${ESTADO[CAMBIO[ks[1]][2]]}:`], [v('h', par(ks))]] };
  }

  // =====================================================================================================================
  // ---- Idea 2: sólidos cristalinos y amorfos ----
  const D2 = {
    cuenta: 'A la celda le toca lo que queda dentro: esquina 1/8, arista 1/4, cara 1/2, centro 1',
    cristal: 'Cristalino: partículas en un orden que se repite; funde a una temperatura fija',
    amorfo: 'Amorfo: partículas fijas sin un orden que se repita; se ablanda poco a poco',
  };
  const SOLIDOS = [
    ['El cuarzo forma prismas de caras planas y funde a una temperatura fija.', 'cristal'],
    ['El vidrio de una ventana se rompe en bordes curvos, y en el horno del vidriero se ablanda poco a poco.', 'amorfo'],
    ['La cera de una vela se ablanda de a pocos, sin una temperatura de fusión fija.', 'amorfo'],
    ['Los granos de sal, vistos con lupa, son cubitos de caras planas.', 'cristal'],
    ['Un caramelo duro se rompe como vidrio, en curvas, y en la boca se ablanda de a pocos.', 'amorfo'],
    ['El hielo funde a 0 °C justos y sus copos de nieve tienen seis puntas iguales.', 'cristal'],
  ];
  const ORDEN = { cristal: 'Fijas, en un orden que se repite', amorfo: 'Fijas, sin un orden que se repita' };
  function tipoSolido(rng) {
    const [d, k] = rng.elegir(SOLIDOS), otro = k === 'cristal' ? 'amorfo' : 'cristal';
    return { correcta: ORDEN[k], _datos: { tipo2: k },
      enunciado: [d], pregunta: ['¿Cómo están sus partículas?'], datos: [D2.cristal, D2.amorfo],
      errores: [err('QM-CRISTAL-AMORFO', ORDEN[otro], `Bien que las partículas de un sólido están fijas. Pero ${k === 'cristal' ? 'las caras planas y la fusión a temperatura fija vienen de un orden que se repite' : 'romperse en curvas y ablandarse de a pocos es de un sólido sin orden'}.`),
        err('QM-VIDRIO-LIQUIDO', 'Libres, como en un líquido muy lento', 'Bien que hay algo distinto en su orden. Pero un sólido no fluye: sus partículas no cambian de lugar, solo vibran.'),
        err('QM-ESTADO', 'Separadas y libres, como en un gas', 'Es cierto que las partículas se mueven. Pero en un sólido no están separadas ni libres: tiene forma propia.'),
        err('GQ16', 'Fijas, pero más pequeñas que en un líquido', 'Bien que están fijas. Pero el tamaño de las partículas no cambia con el estado: cambia cómo se acomodan.')],
      solucion: [[k === 'cristal' ? 'Caras planas y fusión a temperatura fija: hay orden.' : 'Bordes curvos y se ablanda de a pocos: no hay orden.'], [v('h', ORDEN[k])]] };
  }
  // Una celda: cuántos átomos hay en esquinas, aristas, caras y centro.
  const CELDAS = [
    { txt: 'un átomo en cada una de sus 8 esquinas y uno en el centro', e: 8, a: 0, c: 0, m: 1 },
    { txt: 'un átomo en cada una de sus 8 esquinas y uno en el centro de cada una de sus 6 caras', e: 8, a: 0, c: 6, m: 0 },
    { txt: 'un átomo en cada una de sus 8 esquinas y uno en el centro de cada una de sus 12 aristas', e: 8, a: 12, c: 0, m: 0 },
    { txt: 'un átomo en cada una de sus 8 esquinas y uno en el centro de las 2 caras de arriba y de abajo', e: 8, a: 0, c: 2, m: 0 },
    { txt: 'un átomo en cada esquina, uno en el centro de cada cara y uno en el centro de la celda', e: 8, a: 0, c: 6, m: 1 },
    { txt: 'un átomo en cada esquina, uno en el centro de cada arista y uno en el centro de la celda', e: 8, a: 12, c: 0, m: 1 },
  ];
  const cuenta = c => c.e / 8 + c.a / 4 + c.c / 2 + c.m;
  const ats = x => `${fmt(x, 2)} ${x === 1 ? 'átomo' : 'átomos'}`;
  function atomosCelda(rng) {
    const c = rng.elegir(CELDAS), x = cuenta(c);
    return { correcta: ats(x), _datos: c,
      enunciado: [`Una celda cúbica tiene ${c.txt}.`], pregunta: ['¿Cuántos átomos le tocan a la celda?'], datos: [D2.cuenta],
      errores: [errN('QM-CELDA-ENTEROS', c.e + c.a + c.c + c.m, ats, `Bien que cuentas todos los sitios. Pero cada átomo de esquina, arista o cara se comparte con otras celdas: a esta le toca solo su parte, no el átomo entero.`),
        errN('QM-CELDA-CARA-ENTERA', c.e / 8 + c.a + c.c + c.m, ats, `Bien las esquinas en octavos. Pero un átomo de cara se comparte con otra celda (vale 1/2) y uno de arista con otras tres (vale 1/4).`),
        errN('QM-CELDA-OCTAVOS', (c.e + c.a + c.c) / 8 + c.m, ats, `Bien que se reparte. Pero solo el de esquina vale 1/8; el de cara vale 1/2 y el de arista, 1/4.`),
        errN('QM-CELDA-CENTRO', c.m ? cuenta(c) - c.m + c.m / 8 : c.e / 8 + c.a / 4 + c.c / 2 + 1, ats, c.m ? 'Bien esquinas y caras. Pero el átomo del centro queda entero dentro de la celda: vale 1, no 1/8.' : 'Bien la cuenta de los átomos compartidos. Pero esta celda no tiene un átomo en su centro: no se suma 1.')],
      solucion: [[`${c.e} · 1/8${c.a ? ` + ${c.a} · 1/4` : ''}${c.c ? ` + ${c.c} · 1/2` : ''}${c.m ? ' + 1' : ''} = `, v('i', ats(x))]] };
  }
  // Dos clases de átomos: la fórmula sale de cuántos de cada clase le tocan a la celda.
  const MIXTAS = [
    { txt: 'átomos A en las 8 esquinas y átomos B en el centro de las 6 caras', A: { e: 8 }, B: { c: 6 } },
    { txt: 'átomos A en las 8 esquinas y en el centro de las 2 bases, y un átomo B en el centro', A: { e: 8, c: 2 }, B: { m: 1 } },
    { txt: 'átomos A en las 8 esquinas y átomos B en el centro de las 12 aristas', A: { e: 8 }, B: { a: 12 } },
    { txt: 'átomos A en las 8 esquinas y en el centro, y átomos B en el centro de las 6 caras', A: { e: 8, m: 1 }, B: { c: 6 } },
    { txt: 'átomos A en el centro de las 6 caras y un átomo B en el centro', A: { c: 6 }, B: { m: 1 } },
  ];
  const parte = o => (o.e || 0) / 8 + (o.a || 0) / 4 + (o.c || 0) / 2 + (o.m || 0);
  const enteros = o => (o.e || 0) + (o.a || 0) + (o.c || 0) + (o.m || 0);
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  function formula(a, b) {
    const k = 8, x = Math.round(a * k), y = Math.round(b * k), g = mcd(x, y), p = x / g, q = y / g;
    return `A${p === 1 ? '' : sub(p)}B${q === 1 ? '' : sub(q)}`;
  }
  function celdaMixta(rng) {
    const c = rng.elegir(MIXTAS), a = parte(c.A), b = parte(c.B), F = formula(a, b);
    return { correcta: F, _datos: { A: c.A, B: c.B },
      enunciado: [`Una celda cúbica tiene ${c.txt}.`], pregunta: ['¿Cuál es la fórmula del sólido?'], datos: [D2.cuenta, 'La fórmula da la razón entre los átomos de cada clase, en números enteros pequeños'],
      errores: [err('QM-CELDA-ENTEROS', formula(enteros(c.A), enteros(c.B)), 'Bien que comparas las dos clases. Pero contaste cada sitio como un átomo entero; a la celda le toca solo la parte de adentro.'),
        err('QM-CELDA-CARA-ENTERA', formula((c.A.e || 0) / 8 + (c.A.a || 0) + (c.A.c || 0) + (c.A.m || 0), (c.B.e || 0) / 8 + (c.B.a || 0) + (c.B.c || 0) + (c.B.m || 0)), 'Bien las esquinas en octavos. Pero los átomos de cara y de arista también se comparten: valen 1/2 y 1/4.'),
        err('QM-FORMULA-INVERSA', formula(b, a), 'Bien las partes que le tocan a la celda. Pero las pusiste al revés: el subíndice de A va con lo que le toca a A.'),
        err('QM-FORMULA-IGUAL', 'AB', 'Es cierto que hay dos clases de átomos. Pero no le tocan las mismas partes a cada una: hay que contarlas.')],
      solucion: [[`A: ${fmt(a, 2)}; B: ${fmt(b, 2)} por celda.`], ['Razón en enteros: ', v('i', F)]] };
  }

  // =====================================================================================================================
  // ---- Idea 3: tensión superficial y viscosidad ----
  const D3 = { hr: 'Para un mismo líquido y un mismo vidrio, la subida por el radio no cambia: h · r es constante' };
  const RADIOS = [0.25, 0.5, 0.75, 1, 1.5, 2];
  function subidaRadio(rng) {
    let r1, r2;
    do { r1 = rng.elegir(RADIOS); r2 = rng.elegir(RADIOS); } while (r1 === r2);
    const h1 = 2 * rng.entero(3, 15), h2 = h1 * r1 / r2;
    return { correcta: mm(h2), _datos: { h1, r1, r2 },
      enunciado: [`Un líquido sube ${mm(h1)} en un tubo de vidrio de ${mm(r1)} de radio.`], pregunta: [`¿Cuánto sube el mismo líquido en un tubo de ${mm(r2)} de radio?`], datos: [D3.hr, 'h: lo que sube el líquido; r: el radio del tubo'],
      errores: [errN('QM-CAPILAR-MENOS', h1 * r2 / r1, mm, `Bien que la subida cambia con el tubo. Pero no en el mismo sentido que el radio: ${r2 > r1 ? 'en el tubo más ancho sube menos' : 'en el tubo más angosto sube más'}.`),
        errN('QM-CAPILAR-IGUAL', h1, mm, 'Es cierto que es el mismo líquido. Pero la subida depende del radio del tubo: h · r se mantiene, no h.'),
        errN('QM-CAPILAR-AREA', h1 * (r1 / r2) ** 2, mm, 'Bien que va al revés del radio. Pero no con su cuadrado: el producto h · r es el que no cambia.'),
        errN('QM-CAPILAR-RESTA', h1 + (r1 - r2) * 10, mm, 'Bien que la subida cambia. Pero no sumando o restando la diferencia de radios: se multiplica por la razón de radios.')],
      solucion: [[`h · r = ${fmt(h1)} · ${fmt(r1, 2)}; con ${fmt(r2, 2)} mm:`], [`h = ${fmt(h1 * r1, 2)} / ${fmt(r2, 2)} ≈ `, mm(h2)]] };
  }
  // Valores de tabla a 20 °C (CRC): tensión en mN/m, viscosidad en mPa·s. Solo tríos en que la regla vale sin excepción.
  const LIQ = {
    glicerina: { txt: 'glicerina', art: 'la', ft: 'tres grupos O–H: muchos puentes de hidrógeno', M: 92 },
    agua: { txt: 'agua', art: 'el', ft: 'un O con dos H: puentes de hidrógeno', M: 18 },
    etanol: { txt: 'etanol', art: 'el', ft: 'un grupo O–H: un puente de hidrógeno por molécula', M: 46 },
    acetona: { txt: 'acetona', art: 'la', ft: 'polar, sin H unido a O: dipolo-dipolo', M: 58 },
    hexano: { txt: 'hexano', art: 'el', ft: 'C₆H₁₄, apolar: solo fuerzas de London', M: 86 },
  };
  const TRIOS = [
    { l: ['glicerina', 'agua', 'hexano'], prop: 'viscosidad' }, { l: ['glicerina', 'etanol', 'acetona'], prop: 'viscosidad' },
    { l: ['agua', 'etanol', 'hexano'], prop: 'tensión' }, { l: ['agua', 'acetona', 'hexano'], prop: 'tensión' },
  ];
  function compararLiquidos(rng) {
    const t = rng.elegir(TRIOS), mas = rng.elegir([true, false]), lista = rng.barajar(t.l);
    const ok = mas ? t.l[0] : t.l[2], otro = mas ? t.l[2] : t.l[0], medio = t.l[1];
    const que = t.prop === 'viscosidad' ? (mas ? 'es más viscoso' : 'es menos viscoso') : (mas ? 'tiene mayor tensión superficial' : 'tiene menor tensión superficial');
    const errores = [err('QM-FUERZA-INVERSA', cap(LIQ[otro].txt), `Bien que comparas sus fuerzas. Pero ${mas ? 'más' : 'menos'} atracción entre moléculas da ${mas ? 'más' : 'menos'} ${t.prop === 'viscosidad' ? 'viscosidad' : 'tensión superficial'}; ${LIQ[otro].art} ${LIQ[otro].txt} está en el otro extremo.`),
      err('QM-FUERZA-MEDIO', cap(LIQ[medio].txt), `Bien que miras las fuerzas. Pero ${LIQ[medio].art} ${LIQ[medio].txt} queda en medio: se atrae ${mas ? 'menos' : 'más'} que ${LIQ[ok].art} ${LIQ[ok].txt}.`),
      err('QM-LIQUIDO-IGUAL', 'Los tres por igual, a la misma temperatura', 'Es cierto que están a la misma temperatura. Pero sus fuerzas entre moléculas son distintas, y de ellas dependen la tensión superficial y la viscosidad.')];
    return { correcta: cap(LIQ[ok].txt), _datos: { trio: t.l, prop: t.prop, mas },
      enunciado: [`A 20 °C se comparan tres líquidos: ${lista.map(k => LIQ[k].txt).join(', ')}.`], pregunta: [`¿Cuál ${que}?`],
      datos: [...lista.map(k => `${cap(LIQ[k].txt)}: ${LIQ[k].ft}`), 'Más atracción entre moléculas: más tensión superficial y más viscosidad'],
      errores, solucion: [[`El que ${mas ? 'más' : 'menos'} se atrae:`], [cap(LIQ[ok].txt)]] };
  }
  const MENISCOS = [
    { sit: 'Un tubo delgado de teflón, un plástico que el agua no moja, entra en un vaso de agua.', q: '¿Qué hace el agua dentro del tubo?', bien: 'Baja: queda bajo el nivel de afuera',
      porque: 'El agua se atrae a sí misma más que al teflón: no lo moja, así que en el tubo delgado baja en vez de subir.',
      malas: [['QM-CAPILAR-IGUAL', 'Sube como en un tubo de vidrio', 'Es cierto que es la misma agua. Pero sube en el vidrio porque lo moja; el teflón no se moja, y el agua baja.'],
        ['QM-CAPILAR-NADA', 'Queda justo al nivel de afuera', 'Bien que no sube. Pero tampoco se queda igual: atraída hacia sí misma, se hunde un poco en el tubo.'],
        ['QM-CAPILAR-MENOS', 'Sube, pero menos que en el vidrio', 'Bien que no se porta como en el vidrio. Pero un líquido que no moja la pared no sube nada: baja.']] },
    { sit: 'Un vaso de agua pasa de 20 °C a 60 °C.', q: '¿Qué pasa con su tensión superficial y su viscosidad?', bien: 'Bajan las dos',
      porque: 'Más calientes, las moléculas se mueven más rápido y su atracción pesa menos: la superficie jala menos y el líquido fluye más fácil.',
      malas: [['QM-T-SUBE', 'Suben las dos', 'Bien que las dos cambian juntas. Pero al calentar, las moléculas se mueven más y se sueltan más fácil: bajan.'],
        ['QM-T-MEDIA', 'Baja la viscosidad y sube la tensión', 'Bien lo de la viscosidad. Pero la tensión superficial también viene de la atracción entre moléculas, y también baja.'],
        ['QM-T-NADA', 'No cambian: es el mismo líquido', 'Es cierto que sigue siendo agua. Pero sus moléculas se mueven más rápido y se atraen con menos efecto: las dos bajan.']] },
    { sit: 'Un clip de acero, puesto con cuidado, flota sobre el agua de un vaso. Se agrega una gota de detergente, que baja la tensión superficial.', q: '¿Qué le pasa al clip?', bien: 'Se hunde',
      porque: 'El clip flotaba sostenido por la tensión superficial, como por una piel; con menos tensión, la piel ya no aguanta su peso.',
      malas: [['QM-DETERGENTE', 'Flota mejor, porque el agua queda más espesa', 'Bien que el detergente cambia el agua. Pero baja la tensión superficial: la «piel» del agua ya no aguanta el clip.'],
        ['QM-T-NADA', 'Nada: el agua sigue siendo la misma', 'Es cierto que casi toda es agua. Pero la tensión superficial es lo que sostenía al clip, y el detergente la baja.'],
        ['QM-ESTADO', 'Se disuelve en el agua', 'Bien que algo cambia. Pero el acero no se disuelve: lo que pasa es que la superficie del agua deja de sostenerlo.']] },
    { sit: 'Dos tubos de vidrio, uno de 1 mm y otro de 0,25 mm de radio, entran en el mismo vaso de agua.', q: '¿En cuál sube más el agua?', bien: 'En el de 0,25 mm, unas 4 veces más',
      porque: 'Para el mismo líquido, h · r no cambia: con la cuarta parte del radio, el agua sube unas 4 veces más.',
      malas: [['QM-CAPILAR-MENOS', 'En el de 1 mm, porque entra más agua', 'Es cierto que en el ancho cabe más agua. Pero la pared jala a menos agua por cada gota en el delgado: ahí sube más.'],
        ['QM-CAPILAR-IGUAL', 'Igual en los dos', 'Bien que es la misma agua. Pero h · r se mantiene: con la cuarta parte del radio, sube unas 4 veces más.'],
        ['QM-CAPILAR-AREA', 'En el de 0,25 mm, unas 16 veces más', 'Bien que sube más en el delgado. Pero se multiplica por la razón de radios, 4, no por su cuadrado.']] },
  ];
  function menisco(rng) {
    const c = rng.elegir(MENISCOS);
    return { correcta: c.bien, _datos: { sit: c.sit },
      enunciado: [c.sit], pregunta: [c.q], datos: ['Un líquido que moja la pared sube por un tubo delgado; uno que no la moja, baja', 'Al calentar un líquido, su tensión superficial y su viscosidad bajan', D3.hr],
      errores: c.malas.map(([id, t, e]) => err(id, t, e)), solucion: [[c.porque], [c.bien]] };
  }

  // =====================================================================================================================
  // ---- Idea 4: presión de vapor y ebullición ----
  const TABLA_T = [60, 70, 80, 90, 100, 110, 120];
  const filaAgua = (ts, cab = 'Presión de vapor del agua (mmHg)') => `${cab}: ${ts.map(t => `${t}\u00a0°C, ${fmt(Math.round(ML.presionVapor('agua', t).mmHg), 0)}`).join('; ')}`;
  // La tabla en dos líneas; la segunda no repite el encabezado (3 dic, lector en frío).
  const tablaAgua = () => [filaAgua(TABLA_T.slice(0, 4)), filaAgua(TABLA_T.slice(4), 'Más arriba')];
  const D4 = { hierve: 'Un líquido hierve cuando su presión de vapor iguala la presión de afuera', atm: '1 atm = 760 mmHg' };
  function ebullicionTabla(rng) {
    const t = rng.elegir(TABLA_T.filter(x => x !== 100)), Pe = Math.round(ML.presionVapor('agua', t).mmHg);
    const lugar = Pe < 760 ? 'En un pueblo alto' : 'En una olla a presión';
    return { correcta: grados(t), _datos: { Pe, t },
      enunciado: [`${lugar}, la superficie del agua soporta `, v('o', mmHg(Pe).replace(',0', '')), '.'], pregunta: ['¿A qué temperatura hierve el agua?'], datos: [D4.hierve, ...tablaAgua()],
      errores: [err('GQ19', grados(100), 'Es cierto que a nivel del mar hierve a 100 °C. Pero eso es con 760 mmHg afuera; aquí la presión de afuera es otra.'),
        errN('QM-PROPORCIONAL', 100 * Pe / 760, grados, 'Bien que la temperatura cambia con la presión. Pero no en proporción: hay que buscar en la tabla dónde la presión de vapor iguala la de afuera.'),
        errN('QM-EBULLICION-INVERSA', 200 - t, grados, `Bien que no es 100 °C. Pero al revés: con ${Pe < 760 ? 'menos' : 'más'} presión afuera, el agua hierve más ${Pe < 760 ? 'frío' : 'caliente'}.`),
        errN('QM-TABLA-VECINA', t + (Pe < 760 ? 10 : -10), grados, 'Bien que buscas en la tabla. Pero se toma la fila cuya presión de vapor es igual a la de afuera, no la de al lado.')],
      solucion: [['En la tabla, la presión de vapor llega a ', mmHg(Pe).replace(',0', ''), ' a:'], [v('h', grados(t))]] };
  }
  const FR = [[20, 1, 2], [25, 2, 1], [30, 1, 3], [22, 3, 1], [28, 2, 4]];
  function frascos(rng) {
    const [t, v1, v2] = rng.elegir(FR), pv = pvAgua(t);
    return { correcta: mmHg(pv), _datos: { t, pv },
      enunciado: [`Un frasco cerrado de ${v1} L, sin aire, tiene agua y su vapor a ${t} °C. Todo pasa a uno de ${v2} L, a la misma temperatura, y queda agua en el fondo.`],
      pregunta: ['¿Cuál es ahora la presión del vapor?'], datos: [`Presión de vapor del agua a ${t} °C: ${mmHg(pv)}`],
      errores: [errN('GQ18', pv * v1 / v2, mmHg, `Bien que el vapor tiene ${v2 > v1 ? 'más' : 'menos'} espacio. Pero queda líquido: ${v2 > v1 ? 'se evapora más agua' : 'se condensa una parte'} y la presión vuelve a la de vapor a ${t} °C.`),
        errN('GQ18', pv * v2 / v1, mmHg, 'Bien que algo cambia de cantidad. Pero la presión de vapor no crece con el frasco: depende solo de la temperatura.'),
        errN('QM-VAPOR-ATM', 760, mmHg, 'Es cierto que en la vida diaria hay 760 mmHg en Lima. Pero en el frasco no hay aire: solo empuja el vapor, con su presión de vapor.'),
        errN('QM-VAPOR-SUMA', pv * 2, mmHg, 'Bien que se usa la presión de vapor. Pero no se suma la del frasco viejo: en el nuevo hay un solo vapor, a la misma temperatura.')],
      solucion: [['Queda líquido y la temperatura es la misma: la presión de vapor no cambia.'], [v('o', mmHg(pv))]] };
  }
  const LIQ3 = ['agua', 'etanol', 'acetona'], NOM3 = { agua: 'agua', etanol: 'etanol', acetona: 'acetona' };
  function volatil(rng) {
    const t = rng.elegir([15, 20, 25, 30]), pv = Object.fromEntries(LIQ3.map(l => [l, Math.round(ML.presionVapor(l, t).mmHg * 10) / 10]));
    const orden = LIQ3.slice().sort((a, b) => pv[b] - pv[a]), mas = orden[0], menos = orden[2];
    const op = (a, b) => `Más volátil: ${NOM3[a]}; hierve más alto: ${NOM3[b]}`;
    return { correcta: op(mas, menos), _datos: { t, pv },
      enunciado: [`A ${t} °C se miden las presiones de vapor de tres líquidos: agua, ${mmHg(pv.agua)}; etanol, ${mmHg(pv.etanol)}; acetona, ${mmHg(pv.acetona)}.`],
      pregunta: ['¿Cuál es el más volátil y cuál hierve a mayor temperatura a 1 atm?'], datos: [D4.hierve, 'Volátil: que pasa a vapor con facilidad', 'Masas molares (g/mol): agua 18; etanol 46; acetona 58'],
      errores: [err('QM-PV-VOLATIL-INVERSA', op(menos, mas), 'Bien que comparas las presiones de vapor. Pero al revés: más presión de vapor quiere decir que se evapora más fácil, y que llega antes a la presión de afuera.'),
        err('QM-VOLATIL-HIERVE-ALTO', op(mas, mas), 'Bien el más volátil. Pero el que más se evapora llega antes a la presión de afuera: hierve más bajo, no más alto.'),
        err('QM-POR-MASA', op(mas, 'acetona') === op(mas, menos) ? null : op(mas, 'acetona'), 'Bien el más volátil. Pero hervir más alto no depende de la masa molar sino de cuánto se atraen: la acetona es la más pesada y hierve más bajo.'),
        err('QM-PV-VOLATIL-INVERSA', op(menos, menos), 'Bien el que hierve más alto. Pero el más volátil es el de mayor presión de vapor, no el de menor.')],
      solucion: [[`Mayor presión de vapor: ${NOM3[mas]}; menor: ${NOM3[menos]}.`], [op(mas, menos)]] };
  }

  // =====================================================================================================================
  // ---- Idea 5: diagrama de fases ----
  // Temperaturas de fusión y de ebullición a 1 atm (°C, CRC).
  const SUST = [['benceno', 5.5, 80.1], ['etanol', -114, 78], ['mercurio', -39, 357], ['ácido acético', 16.6, 118], ['agua', 0, 100], ['naftaleno', 80, 218]];
  const faseA1 = (s, t) => (t < s[1] ? 'sólido' : t < s[2] ? 'líquido' : 'gas');
  function region(rng) {
    const s = rng.elegir(SUST);
    const candidatos = [s[1] - 20, (s[1] + s[2]) / 2, s[2] + 25].map(x => Math.round(x));
    const t = rng.elegir(candidatos), ok = faseA1(s, t);
    const exp = { sólido: 'estuviera por debajo de su temperatura de fusión', líquido: 'estuviera entre su fusión y su ebullición', gas: 'estuviera por encima de su temperatura de ebullición' };
    return { correcta: cap(ok), _datos: { s: s[0], f: s[1], e: s[2], t },
      enunciado: [`A 1 atm, el ${s[0]} funde a ${fmt(s[1])} °C y hierve a ${fmt(s[2])} °C.`], pregunta: ['¿En qué estado está a ', v('h', grados(t)), ' y 1 atm?'], datos: ['A presión fija: bajo la fusión, sólido; entre la fusión y la ebullición, líquido; sobre la ebullición, gas'],
      errores: [...['sólido', 'líquido', 'gas'].filter(x => x !== ok).map(x => err('QM-FASE-LECTURA', cap(x), `Bien que comparas con las dos temperaturas. Pero sería ${x} si ${exp[x]}; ${fmt(t, 0)} °C no lo está.`)),
        err('QM-FASE-DOS', 'Sólido y líquido a la vez', 'Es cierto que a veces conviven dos estados. Pero solo justo en la temperatura de fusión, no a otra.')],
      solucion: [[`${fmt(t, 0)} °C ${t < s[1] ? 'está bajo la fusión' : t < s[2] ? 'está entre la fusión y la ebullición' : 'pasa la ebullición'}:`], [cap(ok)]] };
  }
  const PRES = [1, 2, 10, 20, 40, 60];
  const nombreRuta = c => c.map(x => CAMBIO[{ 'sólido>líquido': 'fusion', 'líquido>gas': 'vaporizacion', 'sólido>gas': 'sublimacion' }[`${x.de}>${x.a}`]][0]).join(' y después ');
  function recta(rng) {
    const Pa = rng.elegir(PRES), r = ML.calentarAPresion('co2', Pa, -100, 0), ok = r.cambios.length ? cap(nombreRuta(r.cambios)) : 'Ninguno';
    const bajoTriple = Pa < ML.FASES.co2.triple.P;
    const dato = bajoTriple ? `A ${Pa} atm, el CO₂ sólido sublima a ${fmt(ML.temperaturaCurva('co2', 'sublimacion', Pa))} °C`
      : `A ${Pa} atm, el CO₂ funde a ${fmt(ML.temperaturaCurva('co2', 'fusion', Pa))} °C y hierve a ${fmt(ML.temperaturaCurva('co2', 'vaporizacion', Pa))} °C`;
    const todos = ['Sublimación', 'Fusión', 'Fusión y después vaporización', 'Ninguno'];
    const exp = {
      'Sublimación': 'Bien que el sólido deja de ser sólido. Pero sobre el punto triple hay líquido: primero se funde.',
      'Fusión': 'Bien la fusión. Pero si la ebullición queda bajo 0 °C, el líquido también hierve antes de llegar a 0 °C.',
      'Fusión y después vaporización': 'Bien que piensas en el orden de los cambios. Pero mira las temperaturas: a esta presión no se cruzan esas dos curvas antes de 0 °C.',
      'Ninguno': 'Es cierto que la presión no cambia. Pero la temperatura sube de −100 °C a 0 °C, y cruza alguna curva del mapa.',
    };
    const code = { 'Sublimación': 'QM-SUBLIMA-SIEMPRE', 'Fusión': 'QM-RECTA-CORTA', 'Fusión y después vaporización': 'QM-SIEMPRE-LIQUIDO', 'Ninguno': 'QM-FASE-SOLO-P' };
    return { correcta: ok, _datos: { Pa, cambios: r.cambios.map(x => `${x.de}>${x.a}`) },
      enunciado: [`Se calienta CO₂ sólido desde −100 °C hasta 0 °C, a presión fija de `, v('o', `${Pa} atm`), '.'], pregunta: ['¿Qué cambios de estado ocurren?'],
      datos: [dato, 'Punto triple del CO₂: −56,6 °C y 5,1 atm'],
      errores: [...todos.filter(x => x !== ok).map(x => err(code[x], x, exp[x])), err('QM-SIEMPRE-LIQUIDO', 'Fusión, vaporización y sublimación', 'Bien que cuentas los cambios en orden. Pero una recta de presión fija cruza cada curva una sola vez: no puede fundirse, hervir y además sublimar.')],
      solucion: [[`La recta de ${Pa} atm va de −100 °C a 0 °C y cruza:`], [ok]] };
  }
  const AGUA_BIEN = [
    'Con más presión, el hielo funde un poco por debajo de 0 °C',
    'Por debajo de 0,006 atm, el hielo no se funde: sublima',
    'En el punto triple conviven hielo, agua líquida y vapor',
    'Con más presión afuera, el agua hierve a mayor temperatura',
  ];
  const AGUA_MAL = [
    ['QM-HIELO-DENSO', 'El hielo es más denso que el agua líquida', 'Bien que piensas en la densidad. Pero el hielo flota: ocupa más que el agua líquida, y por eso apretarlo lo funde.'],
    ['QM-TRIPLE-100', 'En el punto triple el agua hierve a 100 °C', 'Es cierto que en el punto triple hay vapor. Pero está a 0,01 °C y 0,006 atm; los 100 °C son la ebullición a 1 atm.'],
    ['QM-FASE-SOLO-T', 'El hielo se funde a 0 °C justos a cualquier presión', 'Bien que a 1 atm funde a 0 °C. Pero la curva de fusión se inclina: la temperatura de fusión cambia un poco con la presión.'],
    ['QM-CRITICO', 'Pasado el punto crítico, el agua es sólida', 'Bien que algo cambia en el punto crítico. Pero ahí desaparece la diferencia entre líquido y gas, no aparece un sólido.'],
    ['QM-EBULLICION-INVERSA', 'Con menos presión afuera, el agua hierve más caliente', 'Bien que la ebullición depende de la presión. Pero al revés: con menos presión afuera, hierve más frío, como en Juliaca.'],
  ];
  function aguaPresion(rng) {
    const ok = rng.elegir(AGUA_BIEN);
    return { correcta: ok, _datos: { ok },
      enunciado: ['En el diagrama de fases del agua, la curva entre el hielo y el agua líquida se inclina hacia la izquierda.'], pregunta: ['¿Qué afirmación es correcta?'],
      datos: ['Punto triple del agua: 0,01 °C y 0,006 atm', 'Punto crítico del agua: 374 °C y 218 atm', 'A 1 atm el agua funde a 0 °C y hierve a 100 °C'],
      errores: AGUA_MAL.map(([id, t, e]) => err(id, t, e)), solucion: [['La única que cumple el diagrama:'], [ok]] };
  }

  // =====================================================================================================================
  // ---- Idea 6: aire húmedo y gas sobre agua ----
  const TS = [15, 20, 25, 30];
  const D6 = { hr: 'HR = 100 · P_vapor / P_sat (humedad relativa)', seco: 'P_seco = P_total − P_vapor (el vapor suma su presión al gas)' };
  const dSat = (...ts) => `Presión de vapor del agua (P_sat): ${ts.map(t => `${t}\u00a0°C, ${mmHg(pvAgua(t))}`).join('; ')}`;
  function humedad(rng) {
    const t = rng.elegir(TS), ps = pvAgua(t), pv = Math.round(ps * rng.entero(25, 90) / 10) / 10, hr = 100 * pv / ps, otra = t === 30 ? 15 : 30;
    return { correcta: pct(hr), _datos: { t, pv, ps },
      enunciado: [`El aire de un cuarto, a ${t} °C, tiene vapor de agua con `, v('o', mmHg(pv)), ' de presión.'], pregunta: ['¿Cuál es su humedad relativa?'], datos: [D6.hr, dSat(t, otra)],
      errores: [errN('QM-HR-INVERTIDA', 100 * ps / pv, pct, 'Bien que se dividen las dos presiones. Pero al revés: el vapor que hay va arriba; la humedad relativa no pasa de 100 %.'),
        errN('QM-HR-OTRA-T', 100 * pv / pvAgua(otra), pct, `Bien la fórmula. Pero la presión de vapor de saturación es la de ${t} °C, la temperatura del aire, no la de ${otra} °C.`),
        errN('QM-HR-AIRE', 100 * pv / 760, pct, 'Bien que comparas el vapor con otra presión. Pero no con la del aire entero: con la presión de vapor del agua a esa temperatura.'),
        errN('QM-HR-SIN-DIVIDIR', pv * 10, pct, 'Bien la presión del vapor. Pero un porcentaje sale de dividir entre la de saturación, no de mover la coma.')],
      solucion: [[`HR = 100 · ${mmHg(pv)} / ${mmHg(ps)} ≈ `, pct(hr)]] };
  }
  function gasSeco(rng) {
    const t = rng.elegir([18, 20, 22, 25, 28, 30]), Pt = rng.entero(740, 770), gas = rng.elegir(['oxígeno', 'hidrógeno', 'nitrógeno']);
    const pv = pvAgua(t), seco = Pt - pv, m = ML.gasSobreAgua(Pt, t);
    return { correcta: mmHg(seco), _datos: { t, Pt, pv },
      enunciado: [`Se recoge ${gas} en una probeta sobre agua a ${t} °C. Con el agua de adentro al nivel de la de afuera, el gas está a `, v('o', mmHg(Pt).replace(',0', '')), '.'],
      pregunta: [`¿Cuál es la presión del ${gas} seco?`], datos: [D6.seco, `Presión de vapor del agua a ${t} °C: ${mmHg(pv)}`],
      errores: [errN('QM-GAS-HUMEDO', m.errores['no-resta'], mmHg, 'Leíste bien la presión del gas recogido. Pero lleva vapor de agua: la presión del gas seco es la total menos la del vapor.'),
        errN('QM-GAS-HUMEDO', Pt + pv, mmHg, 'Bien que el vapor cuenta. Pero ya está dentro de la presión total: se resta, no se suma.'),
        errN('QM-GAS-MITAD', m.errores['reparte-a-medias'], mmHg, 'Bien que el gas y el vapor se reparten la presión. Pero no a medias: el vapor tiene su presión de vapor, y el gas, el resto.'),
        errN('QM-GAS-VAPOR', pv, mmHg, `Esa es la presión del vapor de agua a ${t} °C, bien leída. Pero se pide la del ${gas}: lo que queda al restarla.`)],
      solucion: [[`P_seco = ${fmt(Pt, 0)} − ${fmt(pv)} = `, v('o', mmHg(seco))]] };
  }
  // [25, 85, 20] y no [25, 80, 20], [30, 35, 15] y no [30, 40, 15] (3 dic): daban «100 %» a secas junto al rocío (la
  // proporción en grados, 80 · 25/20; y un vapor que llenaba justo el aire a 15 °C): dos respuestas defendibles.
  const RO = [[30, 60, 20], [30, 35, 15], [25, 85, 20], [25, 50, 15], [30, 70, 25], [20, 90, 15], [30, 50, 20], [25, 60, 20]];
  function rocio(rng) {
    const [t1, hr1, t2] = rng.elegir(RO), ps1 = pvAgua(t1), ps2 = pvAgua(t2), pv = Math.round(ps1 * hr1 / 10) / 10, hr2 = 100 * pv / ps2;
    const sobra = pv > ps2, ok = sobra ? 'Se forma rocío: queda en 100 %' : pct(hr2);
    return { correcta: ok, _datos: { t1, hr1, t2, pv, ps2 },
      enunciado: [`Aire a ${t1} °C con ${hr1} % de humedad relativa (vapor a `, v('o', mmHg(pv)), `) se enfría a ${t2} °C sin ganar ni perder vapor y a presión fija.`],
      pregunta: [`¿Qué humedad relativa tiene a ${t2} °C?`], datos: [D6.hr, dSat(t1, t2)],
      errores: [err('QM-HR-FIJA', pct(hr1), 'Es cierto que el vapor es el mismo. Pero a menos temperatura cabe menos: se divide entre la presión de saturación nueva.'),
        errN('QM-HR-FRIO', hr1 * ps2 / ps1, pct, 'Bien que la humedad relativa cambia al enfriar. Pero sube, no baja: el mismo vapor se compara con una saturación menor.'),
        sobra ? errN('QM-HR-MAS-100', hr2, pct, 'Bien la cuenta. Pero la humedad relativa no pasa de 100 %: el vapor que sobra se condensa en rocío.') : err('QM-ROCIO-SIEMPRE', 'Se forma rocío: queda en 100 %', `Bien que al enfriar sube. Pero a ${t2} °C caben ${mmHg(ps2)}: el vapor todavía cabe y no se condensa.`),
        errN('QM-HR-T-PROPORCIONAL', hr1 * t1 / t2, pct, `Bien que la humedad relativa sube al enfriar. Pero no en proporción a los grados: se divide el vapor entre la presión de saturación a ${t2} °C.`)],
      solucion: [[`A ${t2} °C caben ${mmHg(ps2)}; hay ${mmHg(pv)}.`], [ok]] };
  }

  // =====================================================================================================================
  const TIPOS_POR_IDEA = {
    'orden-y-libertad': ['nombre-cambio', 'estado-particulas', 'dos-cambios'], cristales: ['tipo-solido', 'atomos-celda', 'celda-mixta'],
    capilaridad: ['subida-radio', 'comparar-liquidos', 'menisco'], 'presion-vapor': ['ebullicion-tabla', 'frascos', 'volatil'],
    'diagrama-fases': ['region', 'recta', 'agua-presion'], 'gas-humedo': ['humedad', 'gas-seco', 'rocio'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = { 'nombre-cambio': 1, 'estado-particulas': 2, 'dos-cambios': 3, 'tipo-solido': 1, 'atomos-celda': 2, 'celda-mixta': 3,
    'subida-radio': 1, 'comparar-liquidos': 2, menisco: 3, 'ebullicion-tabla': 1, frascos: 2, volatil: 3, region: 1, recta: 2, 'agua-presion': 3,
    humedad: 1, 'gas-seco': 2, rocio: 3 };
  const CONSTRUIR = { 'nombre-cambio': nombreCambio, 'estado-particulas': estadoParticulas, 'dos-cambios': dosCambios, 'tipo-solido': tipoSolido,
    'atomos-celda': atomosCelda, 'celda-mixta': celdaMixta, 'subida-radio': subidaRadio, 'comparar-liquidos': compararLiquidos, menisco,
    'ebullicion-tabla': ebullicionTabla, frascos, volatil, region, recta, 'agua-presion': aguaPresion, humedad, 'gas-seco': gasSeco, rocio };
  // Un caso con su correcta y sus errores listos (de 3 a 4, sin fuga), para la teoría y el generador.
  function construir(tipo, rng) {
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool);
      if (subc) return Object.assign({}, o, { errores: subc, _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) });
    }
    throw new Error(`${ID}: no se pudo armar ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga, pvAgua, CAMBIO };
});
