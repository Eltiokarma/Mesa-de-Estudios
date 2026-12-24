/*
 * Motor de «Biomoléculas y productos naturales» (biomoleculas-practica). Práctica por idea de
 * quimica.biomoleculas-y-productos-naturales (docs/tanda-b3/propuesta-biomoleculas-y-productos-naturales.md). Lo usan el
 * generador de la práctica y la teoría («Así se resuelve» con el banco 'resuelve' y «Ahora tú» con 'ahoraTu').
 * Las masas salen de las fórmulas con C 12, H 1, O 16 y N 14; los enlaces y las aguas, de contar uniones.
 * Errores: docs/investigacion/biomoleculas-ideas-erroneas.md (BM, BMH). Los QM- son hipótesis.
 * Ampliación del 24 dic 2026 (docs/etapa20/propuesta-quimica.biomoleculas-ampliacion.md): clasificación de monosacáridos
 * y saponificación (solo en la práctica: SOLO_PRACTICA), niveles de estructura de una proteína y ácidos nucleicos. Las
 * masas de la saponificación usan además Na 23: la sal de sodio de un ácido pesa lo del ácido − 1 + 23, y NaOH, 40.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorBiomPractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'biomoleculas-practica', UNIDAD = 'quimica.biomoleculas-y-productos-naturales';
  const VARS = {};
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  // De los errores posibles, los que no dejan a la correcta como la más parecida a todas (se adivinaría sin resolver).
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const lista = [correcta, ...subc.map(e => e.texto)], sc = lista.map(a => lista.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }

  // ---------- Números y fórmulas ----------
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sb = n => String(n).split('').map(d => SUB[d]).join('');
  const num = (x, d = 0) => {   // coma decimal; espacio desde cinco cifras
    const r = Math.round(x * 10 ** d) / 10 ** d, [e, dec] = String(r).split('.');
    return (e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, ' ') : e) + (dec ? `,${dec}` : '');
  };
  const pl = (k, uno, varios) => `${num(k)} ${k === 1 ? uno : varios}`;
  const PESO = { C: 12, H: 1, O: 16, N: 14 };
  // Masa molecular desde la fórmula escrita con subíndices: «C₆H₁₂O₆» → 180.
  const masa = f => [...f.matchAll(/([CHON])([₀-₉]*)/g)].reduce((s, [, el, k]) => s + PESO[el] * (k ? Number([...k].map(c => SUB.indexOf(c)).join('')) : 1), 0);
  const AGUA = masa('H₂O'), GLICEROL = masa('C₃H₈O₃');

  // ---------- Datos ----------
  const AZUCAR = {
    glucosa: { uno: 'glucosa', varios: 'glucosas', f: 'C₆H₁₂O₆' }, fructosa: { uno: 'fructosa', varios: 'fructosas', f: 'C₆H₁₂O₆' },
    galactosa: { uno: 'galactosa', varios: 'galactosas', f: 'C₆H₁₂O₆' }, xilosa: { uno: 'xilosa', varios: 'xilosas', f: 'C₅H₁₀O₅' },
    arabinosa: { uno: 'arabinosa', varios: 'arabinosas', f: 'C₅H₁₀O₅' }, manosa: { uno: 'manosa', varios: 'manosas', f: 'C₆H₁₂O₆' },
  };
  for (const a of Object.values(AZUCAR)) a.M = masa(a.f);
  // Ácidos grasos: C y H de la fórmula CₙH…O₂; dobles = dobles enlaces C=C.
  const GRASO = {
    caprilico: ['caprílico', 8, 0], caprico: ['cáprico', 10, 0], laurico: ['láurico', 12, 0], miristico: ['mirístico', 14, 0], palmitico: ['palmítico', 16, 0],
    estearico: ['esteárico', 18, 0], araquidico: ['araquídico', 20, 0], behenico: ['behénico', 22, 0], palmitoleico: ['palmitoleico', 16, 1], oleico: ['oleico', 18, 1],
    linoleico: ['linoleico', 18, 2], linolenico: ['linolénico', 18, 3],
  };
  for (const [k, [nombre, c, d]] of Object.entries(GRASO)) { const f = `C${sb(c)}H${sb(2 * c - 2 * d)}O₂`; GRASO[k] = { nombre, c, d, f, M: masa(f) }; }
  const AMINO = {
    Gly: ['glicina', 'C₂H₅NO₂'], Ala: ['alanina', 'C₃H₇NO₂'], Ser: ['serina', 'C₃H₇NO₃'], Pro: ['prolina', 'C₅H₉NO₂'], Val: ['valina', 'C₅H₁₁NO₂'],
    Thr: ['treonina', 'C₄H₉NO₃'], Leu: ['leucina', 'C₆H₁₃NO₂'], Asp: ['ácido aspártico', 'C₄H₇NO₄'], Phe: ['fenilalanina', 'C₉H₁₁NO₂'], Tyr: ['tirosina', 'C₉H₁₁NO₃'],
  };
  for (const [k, [nombre, f]] of Object.entries(AMINO)) AMINO[k] = { nombre, f, M: masa(f) };
  // Grupos OH de cada vitamina, contados en su estructura.
  const VITAMINA = {
    A: { nombre: 'retinol', letra: 'A', c: 20, oh: 1, en: 'grasa' }, D: { nombre: 'colecalciferol', letra: 'D₃', c: 27, oh: 1, en: 'grasa' },
    E: { nombre: 'α-tocoferol', letra: 'E', c: 29, oh: 1, en: 'grasa' }, C: { nombre: 'ácido ascórbico', letra: 'C', c: 6, oh: 4, en: 'agua' },
    B6: { nombre: 'piridoxina', letra: 'B₆', c: 8, oh: 3, en: 'agua' }, B2: { nombre: 'riboflavina', letra: 'B₂', c: 17, oh: 4, en: 'agua' },
  };
  const ENERGIA = { ch: 17, pr: 17, gr: 37 };   // kJ por gramo (Codex CXG 2-1985)
  // Monosacáridos: carbonos y posición del C=O en la cadena abierta (1: aldehído, en la punta; 2: cetona, en el interior).
  const MONO = [['gliceraldehído', 3, 1, 'El'], ['dihidroxiacetona', 3, 2], ['eritrosa', 4, 1], ['treosa', 4, 1], ['eritrulosa', 4, 2], ['ribosa', 5, 1], ['arabinosa', 5, 1], ['xilosa', 5, 1],
    ['ribulosa', 5, 2], ['xilulosa', 5, 2], ['glucosa', 6, 1], ['galactosa', 6, 1], ['manosa', 6, 1], ['fructosa', 6, 2], ['sorbosa', 6, 2], ['tagatosa', 6, 2]]
    .map(([nombre, c, pos, art]) => ({ nombre, c, pos, art: art || 'La', f: `C${sb(c)}H${sb(2 * c)}O${sb(c)}` }));
  const PORC = { 3: 'triosa', 4: 'tetrosa', 5: 'pentosa', 6: 'hexosa' };
  const claseMono = (c, pos) => `${pos === 1 ? 'Aldo' : 'Ceto'}${PORC[c]}`;
  // Saponificación: grasa + 3 NaOH → glicerol + 3 sales de sodio (jabón). Na 23, O 16, H 1.
  const NAOH = 23 + 16 + 1;
  const salDe = a => ({ M: a.M - 1 + 23, f: `C${sb(a.c)}H${sb(2 * a.c - 2 * a.d - 1)}O₂Na` });
  // Ácidos nucleicos: la pareja de cada base y sus puentes de hidrógeno.
  const PAREJA = { A: 'T', T: 'A', G: 'C', C: 'G' }, PUENTES = { A: 2, T: 2, G: 3, C: 3 };
  const complementaria = (sec, arn = false) => sec.map(b => (arn && PAREJA[b] === 'T' ? 'U' : PAREJA[b]));
  const puentesDe = sec => sec.reduce((s, b) => s + PUENTES[b], 0);
  const puentesHelice = n => Math.max(0, n - 4);   // cada C=O con el N–H del cuarto aminoácido que le sigue

  // ---------- Reglas ----------
  const uniones = (n, cadenas = 1) => n - cadenas;
  const masaCadena = (M, n) => n * M - AGUA * uniones(n);
  const masaGlicerido = ms => GLICEROL + ms.reduce((s, m) => s + m, 0) - AGUA * ms.length;
  const energia = (ch, pr, gr) => ENERGIA.ch * ch + ENERGIA.pr * pr + ENERGIA.gr * gr;
  // Una cadena de C con tramos de dobles alternados separados por un CH₂: [2, 1] → CH₂=CH–CH=CH–CH₂–CH=CH₂.
  function polieno(tramos) {
    const t = [], u = [];
    tramos.forEach((k, q) => {
      if (q) { u.push('–'); t.push('CH₂'); u.push('–'); }
      for (let i = 0; i < k; i++) { if (i) u.push('–'); t.push('CH'); u.push('='); t.push('CH'); }
    });
    t[0] = 'CH₂'; t[t.length - 1] = 'CH₂';
    return t.map((x, i) => x + (u[i] || '')).join('');
  }

  // ---------- Líneas de «Datos» ----------
  const D = {
    agua: `Agua, H₂O: ${AGUA} u`,
    glicerol: `Glicerol, C₃H₈O₃: ${GLICEROL} u; tiene tres grupos OH`,
    abierta: 'Cadena abierta: las unidades van en fila y las dos de los extremos no se unen entre sí',
    enlGluc: 'Enlace glucosídico: el que une dos azúcares',
    enlEster: 'Éster: la unión de un OH del glicerol con el COOH de un ácido graso',
    enlPep: 'Enlace peptídico: el que une dos aminoácidos vecinos',
    procesos: 'Desnaturalizar: la proteína pierde su forma. Hidrolizar: el agua corta enlaces peptídicos',
    solub: 'Liposoluble: se disuelve en grasa. Hidrosoluble: se disuelve en agua',
    polar: 'Los grupos OH atraen al agua; los carbonos con solo H se mezclan mejor con la grasa',
    energia: `Energía por gramo: carbohidratos, ${ENERGIA.ch} kJ; proteínas, ${ENERGIA.pr} kJ; grasas, ${ENERGIA.gr} kJ`,
    familias: 'Familias posibles: alcaloide, polifenol y carotenoide',
    visible: 'Luz visible: longitudes de onda de 400 a 700 nm. Ultravioleta: menos de 400 nm',
    alternados: 'Dobles alternados: doble, simple, doble, simple… Un CH₂ entre dos dobles corta la serie',
    carbonilo: 'Aldosa: su grupo C=O está en un extremo de la cadena. Cetosa: está en un carbono interior',
    carbonos: 'Por sus carbonos: triosa, 3; tetrosa, 4; pentosa, 5; hexosa, 6',
    sapon: 'Saponificación: grasa + 3 NaOH → glicerol + 3 sales de sodio del ácido graso (jabón)',
    niveles: 'Niveles posibles: estructura primaria, secundaria, terciaria y cuaternaria',
    nivelesQue: 'Primaria: el orden de los aminoácidos. Secundaria y terciaria: el plegado. Cuaternaria: varias cadenas juntas',
    helice: 'Hélice α: cada C=O se une por un puente de hidrógeno con el N–H del cuarto aminoácido siguiente',
    bases: 'A: adenina; T: timina; G: guanina; C: citosina; U: uracilo',
    parejas: 'En la doble hebra, A queda frente a T y G queda frente a C',
    parejasArn: 'Frente a A del ADN, el ARN pone U; frente a T pone A; G y C van juntas',
    puentes: 'Par A–T: 2 puentes de hidrógeno. Par G–C: 3 puentes de hidrógeno',
    acidos: 'Respuestas posibles: solo el ADN, solo el ARN, los dos o ninguno de los dos',
  };
  const DAzucar = a => `${a.uno[0].toUpperCase()}${a.uno.slice(1)}, ${a.f}: ${a.M} u`;
  const DGraso = a => `Ácido ${a.nombre}, ${a.f}: ${a.M} u`;

  const DOC = { BM1: 'parcial', BM9: 'parcial', BMH1: 'parcial', BMH5: 'hipotesis', BMH6: 'hipotesis', BMH7: 'hipotesis', BMH8: 'hipotesis', BMH11: 'hipotesis', BMH14: 'hipotesis', BM6: 'parcial', BM7: 'parcial' };
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? 'docs/investigacion/biomoleculas-ideas-erroneas.md' : '' } : null);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion: [ecuacion] } : { tipo, texto });
  const caso = (o, tipo) => Object.assign({ clave: o.correcta }, o, { _datos: Object.assign({ tipo }, o._datos) });
  const u = x => `${num(x, 1)} u`;
  const parte = (lista, banco, cada = 3) => lista.filter((_, i) => (i % cada === 0) === (banco === 'resuelve'));

  const CONSTRUIR = {
    // ---------- Idea 1 ----------
    'uniones-azucares'(rng, banco) {
      const a = AZUCAR[rng.elegir(Object.keys(AZUCAR))], n = banco === 'resuelve' ? rng.entero(13, 24) : rng.entero(4, 12), k = uniones(n);
      const t = (e, h) => `${pl(e, 'enlace', 'enlaces')} y ${pl(h, 'agua', 'aguas')}`;
      return caso({ enunciado: [`Se unen ${n} ${a.varios} en una cadena abierta.`], pregunta: ['¿Cuántos enlaces glucosídicos se forman y cuántas moléculas de agua salen?'],
        datos: [D.enlGluc, D.abierta], correcta: t(k, k),
        errores: [err('BMH6', t(n, n), `Contaste un enlace por azúcar. El último de la fila no tiene otro a quien unirse, así que hay ${k}.`),
          err('BMH6', t(k, 1), `Los enlaces están bien. El agua sale en cada unión y no una sola vez: son ${k}.`),
          err('BMH6', t(k, n), 'Los enlaces están bien. El agua sale de las uniones, no de cada azúcar: hay tantas aguas como enlaces.'),
          err('QM-AGUA', t(k, 0), 'Los enlaces están bien, pero al formar cada uno sale una molécula de agua.'),
          err('BMH6', t(n + 1, n + 1), 'Contaste los extremos como si fueran uniones. Un extremo es justo donde no hay otra unidad.')],
        solucion: [`Entre ${n} azúcares en fila hay una unión menos que azúcares, y cada unión suelta un agua.`, `${n} − 1 = ${k}`],
        pasos: [paso('pide', `Piden dos números: los enlaces que se forman entre las ${n} ${a.varios} y las aguas que salen.`),
          paso('datos', `Las ${n} ${a.varios} quedan en fila, y la primera no se une con la última.`),
          paso('regla', 'En una cadena abierta hay una unión menos que unidades. Por cada enlace glucosídico sale una molécula de agua.'),
          paso('cuentas', 'Resto uno al número de azúcares; ese resultado vale para los enlaces y para las aguas.', `${n} − 1 = ${k}`),
          paso('sentido', 'Con 3 azúcares se ve a simple vista: 2 uniones y 2 aguas. Siempre falta una para igualar a los azúcares.')],
        respuesta: t(k, k), _datos: { n, azucar: a.uno } }, 'uniones-azucares');
    },
    'masa-cadena'(rng, banco) {
      const a = AZUCAR[rng.elegir(Object.keys(AZUCAR))], n = banco === 'resuelve' ? rng.entero(9, 15) : rng.entero(3, 8), k = uniones(n), m = masaCadena(a.M, n);
      return caso({ enunciado: [`Una cadena abierta se forma con ${n} ${a.varios}.`], pregunta: ['¿Cuál es la masa molecular M de la cadena?'],
        datos: [DAzucar(a), D.agua], correcta: u(m),
        errores: [err('BMH8', u(n * a.M), `Sumaste bien las ${a.varios}, pero falta restar el agua que sale en cada una de las ${k} uniones.`),
          err('BMH6', u(n * a.M - AGUA * n), `Restaste ${n} aguas. Con ${n} unidades en fila hay ${k} uniones, y salen ${k} aguas.`),
          err('BM9', u(n * a.M + AGUA * k), 'Contaste bien las aguas, pero salen de la cadena: su masa se resta.'),
          err('BMH6', u(n * a.M - AGUA), `Restaste una sola agua. Sale una por cada unión, y hay ${k}.`)],
        solucion: [`Hay ${k} uniones, así que salen ${k} aguas de ${AGUA} u.`, `M = ${n} · ${a.M} − ${k} · ${AGUA} = ${num(m)} u`],
        pasos: [paso('pide', `Piden la masa molecular M de una cadena de ${n} ${a.varios}.`),
          paso('datos', `Cada ${a.uno} tiene ${a.M} u y cada molécula de agua, ${AGUA} u.`),
          paso('regla', `La masa de la cadena es la suma de sus azúcares menos el agua que sale. En una cadena abierta de ${n} hay ${k} uniones.`),
          paso('cuentas', `Sumo las ${n} ${a.varios} y resto ${k} aguas.`, `M = ${n} · ${a.M} − ${k} · ${AGUA} = ${num(m)} u`),
          paso('sentido', `Cada ${a.uno} después de la primera suma ${a.M} − ${AGUA} = ${a.M - AGUA} u. Por ese camino, ${a.M} + ${k} · ${a.M - AGUA} también da ${num(m)}.`)],
        respuesta: `M = ${u(m)}`, _datos: { n, f: a.f } }, 'masa-cadena');
    },
    'azucares-desde-masa'(rng, banco) {
      const a = AZUCAR[rng.elegir(Object.keys(AZUCAR))], n = banco === 'resuelve' ? rng.entero(21, 40) : rng.entero(5, 20), m = masaCadena(a.M, n), cada = a.M - AGUA;
      const t = x => pl(x, a.uno, a.varios), dir = Math.round(m / a.M);
      return caso({ enunciado: [`Una cadena abierta hecha solo de ${a.varios} tiene masa molecular M = ${u(m)}.`], pregunta: [`¿Cuántas ${a.varios} tiene?`],
        datos: [DAzucar(a), D.agua, D.abierta], correcta: t(n),
        errores: [err('BMH8', t(dir === n ? n - 2 : dir), `Dividiste entre ${a.M} u. Dentro de la cadena cada ${a.uno} pesa menos, porque ya soltó agua.`),
          err('BMH6', t(n - 1), `Ese es el número de uniones. Hay una ${a.uno} más que uniones.`),
          err('BMH6', t(n + 1), `Le sumaste una ${a.uno} de más. Compruébalo: con ${n + 1} la masa sería ${num(masaCadena(a.M, n + 1))} u.`),
          err('BMH8', t(n + 3), `Con ${n + 3} la masa llegaría a ${num(masaCadena(a.M, n + 3))} u, más de lo que dice el enunciado.`)],
        solucion: [`Quito el agua de los extremos, ${AGUA} u. Lo que queda son partes iguales de ${a.M} − ${AGUA} = ${cada} u.`, `(${num(m)} − ${AGUA}) ÷ ${cada} = ${n}`],
        pasos: [paso('pide', `Piden cuántas ${a.varios} hay en una cadena de ${num(m)} u.`),
          paso('datos', `Cada ${a.uno} suelta tiene ${a.M} u; cada agua, ${AGUA} u.`),
          paso('regla', `La primera ${a.uno} aporta ${a.M} u. Cada una de las demás agrega ${a.M} − ${AGUA} = ${cada} u, porque al unirse sale un agua. Entonces M es ${cada} por el número de ${a.varios}, más ${AGUA}.`),
          paso('cuentas', `Resto ${AGUA} y divido entre ${cada}.`, `(${num(m)} − ${AGUA}) ÷ ${cada} = ${n}`),
          paso('sentido', `Lo compruebo hacia adelante: ${n} · ${a.M} − ${n - 1} · ${AGUA} = ${num(m)} u. Coincide con el enunciado.`)],
        respuesta: t(n), _datos: { M: m, f: a.f } }, 'azucares-desde-masa');
    },
    // ---------- Idea 2 ----------
    'esteres-glicerol'(rng, banco) {
      const a = GRASO[rng.elegir(parte(Object.keys(GRASO), banco))], k = rng.entero(1, 3), libres = 3 - k;
      const t = (e, h, o) => `${pl(e, 'éster', 'ésteres')}, ${pl(h, 'agua', 'aguas')} y ${pl(o, 'OH libre', 'OH libres')}`;
      const ac = k === 1 ? `una molécula de ácido ${a.nombre}` : `${['', '', 'dos', 'tres'][k]} moléculas de ácido ${a.nombre}`;
      return caso({ enunciado: [`Una molécula de glicerol se une con ${ac}.`], pregunta: ['¿Cuántos ésteres se forman, cuántas aguas salen y cuántos OH del glicerol quedan libres?'],
        datos: ['El glicerol tiene tres grupos OH; cada ácido graso, un COOH', D.enlEster], correcta: t(k, k, libres),
        errores: [k < 3 && err('BMH6', t(3, 3, 0), `El glicerol puede unirse con tres ácidos, pero aquí solo llega${k > 1 ? 'n' : ''} ${k === 1 ? 'uno' : 'dos'}.`),
          k > 1 && err('BMH6', t(k, 1, libres), 'Los ésteres están bien. Sale un agua por cada unión, no una por toda la molécula.'),
          err('QM-AGUA', t(k, 0, libres), 'Los ésteres están bien, pero cada uno se forma soltando una molécula de agua.'),
          err('BMH6', t(k, 3, libres), 'Los ésteres están bien. El agua sale solo de los OH que se unieron, no de los tres.'),
          err('BMH6', t(k, k, 3), 'Cada unión gasta un OH del glicerol, así que ya no quedan los tres.'),
          k < 3 && err('BMH6', t(3 - k, 3 - k, k), 'Cambiaste los OH que se unieron por los que quedaron libres.'),
          k === 3 && err('BMH6', t(1, 3, 0), 'Las aguas están bien. Cada ácido forma su propio éster con el glicerol, así que hay tres.'),
          k === 3 && err('BMH6', t(1, 1, 2), 'Así queda si llega un solo ácido. Aquí llegan tres, uno para cada OH.')],
        solucion: ['Cada ácido graso ocupa un OH del glicerol, forma un éster y suelta un agua.', `OH libres: 3 − ${k} = ${libres}`],
        pasos: [paso('pide', 'Piden tres cuentas: los ésteres, las aguas que salen y los OH que sobran.'),
          paso('datos', `El glicerol trae tres OH y llega${k > 1 ? 'n' : ''} ${ac}.`),
          paso('regla', 'Un OH del glicerol y el COOH de un ácido forman un éster. En esa unión sale una molécula de agua.'),
          paso('cuentas', `${k === 1 ? 'Con un ácido se forma un éster y sale un agua' : `Con ${k} ácidos se forman ${k} ésteres y salen ${k} aguas`}. Los OH que no se usaron quedan libres.`, `OH libres: 3 − ${k} = ${libres}`),
          paso('sentido', libres ? 'Los ésteres y los OH libres suman tres, los tres OH que tenía el glicerol.' : 'No queda ningún OH libre: el glicerol ya no puede unirse a otro ácido.')],
        respuesta: t(k, k, libres), _datos: { k, acido: a.nombre } }, 'esteres-glicerol');
    },
    'masa-grasa'(rng, banco) {
      const ks = Object.keys(GRASO), pares = parte(ks.flatMap(a => ks.map(b => [a, b])), banco), [x, y] = rng.elegir(pares).map(k => GRASO[k]);
      const ms = [x.M, x.M, y.M], iguales = x === y, m = masaGlicerido(ms), suma = GLICEROL + 2 * x.M + y.M;
      const quienes = iguales ? `tres moléculas de ácido ${x.nombre}` : `dos moléculas de ácido ${x.nombre} y una de ácido ${y.nombre}`;
      const cuenta = iguales ? `3 · ${x.M}` : `2 · ${x.M} + ${y.M}`;
      return caso({ enunciado: [`Una grasa se forma con glicerol${iguales ? ' y' : ','} ${quienes}.`], pregunta: ['¿Cuál es su masa molecular M?'],
        datos: [`Glicerol, C₃H₈O₃: ${GLICEROL} u`, DGraso(x), ...(iguales ? [] : [DGraso(y)]), D.agua], correcta: u(m),
        errores: [err('BMH7', u(suma), 'Sumaste bien las cuatro piezas, pero falta restar las tres aguas que salen.'),
          err('BMH6', u(suma - AGUA), 'Restaste una sola agua. El glicerol forma tres ésteres, y cada uno suelta la suya.'),
          err('BM9', u(suma + 3 * AGUA), 'Contaste bien las tres aguas, pero salen de la molécula: su masa se resta.'),
          err('QM-GLICEROL', u(m - GLICEROL), 'Sumaste los tres ácidos y restaste el agua, pero falta la masa del glicerol.'),
          err('BMH6', u(suma - 4 * AGUA), 'Contaste una unión por cada pieza. Son cuatro piezas y tres uniones.')],
        solucion: ['Tres uniones éster sueltan tres aguas: se suman las cuatro piezas y se restan 54 u.', `M = ${GLICEROL} + ${cuenta} − 3 · ${AGUA} = ${num(m)} u`],
        pasos: [paso('pide', 'Piden la masa molecular M de la grasa ya formada.'),
          paso('datos', iguales ? `Glicerol: ${GLICEROL} u. Cada ácido ${x.nombre}: ${x.M} u. Agua: ${AGUA} u.` : `Glicerol: ${GLICEROL} u. Ácido ${x.nombre}: ${x.M} u, dos veces. Ácido ${y.nombre}: ${y.M} u. Agua: ${AGUA} u.`),
          paso('regla', 'La masa de la grasa es la del glicerol más la de sus tres ácidos, menos la de las tres aguas que salen al formar los ésteres.'),
          paso('cuentas', `Las piezas suman ${num(suma)} u. Las tres aguas son 54 u.`, `M = ${GLICEROL} + ${cuenta} − 54 = ${num(m)} u`),
          paso('sentido', `La grasa pesa un poco menos que sus piezas juntas: ${num(suma)} − ${num(m)} = 54 u, justo tres aguas.`)],
        respuesta: `M = ${u(m)}`, _datos: { fs: [x.f, x.f, y.f] } }, 'masa-grasa');
    },
    'acido-desde-grasa'(rng, banco) {
      const a = GRASO[rng.elegir(parte(Object.keys(GRASO), banco, 4))], m = masaGlicerido([a.M, a.M, a.M]);
      return caso({ enunciado: [`Una grasa se formó con glicerol y tres moléculas del mismo ácido graso. Su masa molecular es M = ${u(m)}.`], pregunta: ['¿Cuál es la masa de cada molécula del ácido?'],
        datos: [`Glicerol, C₃H₈O₃: ${GLICEROL} u`, D.agua], correcta: u(a.M),
        errores: [err('BMH7', u((m - GLICEROL) / 3), 'Quitaste el glicerol y dividiste entre tres. Falta devolver a cada ácido el agua que soltó al unirse.'),
          err('BM9', u((m - GLICEROL - 3 * AGUA) / 3), 'Restaste las aguas otra vez. La grasa ya las había perdido: para volver a los ácidos se suman.'),
          err('BMH6', u((m - GLICEROL + AGUA) / 3), 'Devolviste una sola agua. Fueron tres uniones y salieron tres aguas.'),
          err('QM-TRES-ACIDOS', u(3 * a.M / 2), 'Repartiste entre dos. El glicerol tiene tres OH y lleva tres ácidos.')],
        solucion: ['Devuelvo las tres aguas, quito el glicerol y reparto entre los tres ácidos.', `(${num(m)} + 54 − ${GLICEROL}) ÷ 3 = ${a.M} u`],
        pasos: [paso('pide', 'Piden la masa de una molécula del ácido antes de unirse al glicerol.'),
          paso('datos', `La grasa tiene ${num(m)} u, el glicerol ${GLICEROL} u y cada agua ${AGUA} u. Los tres ácidos son iguales.`),
          paso('regla', 'Glicerol más tres ácidos menos tres aguas da la masa de la grasa. Para volver atrás, se suman las aguas y se resta el glicerol.'),
          paso('cuentas', `Las tres aguas son 54 u. Los tres ácidos juntos tienen ${num(m + 54 - GLICEROL)} u.`, `(${num(m)} + 54 − ${GLICEROL}) ÷ 3 = ${a.M} u`),
          paso('sentido', `Lo compruebo hacia adelante: ${GLICEROL} + 3 · ${a.M} − 54 = ${num(m)} u, la masa del enunciado.`)],
        respuesta: u(a.M), _datos: { M: m } }, 'acido-desde-grasa');
    },
    // ---------- Idea 3 ----------
    'enlaces-peptido'(rng, banco) {
      const n = banco === 'resuelve' ? rng.entero(61, 99) : rng.entero(5, 60), k = uniones(n);
      const t = (e, h) => `${pl(e, 'enlace', 'enlaces')} y ${pl(h, 'agua', 'aguas')}`;
      return caso({ enunciado: [`Un péptido es una sola cadena abierta de ${n} aminoácidos.`], pregunta: ['¿Cuántos enlaces peptídicos tiene y cuántas aguas salieron al formarlo?'],
        datos: [D.enlPep, D.abierta], correcta: t(k, k),
        errores: [err('BMH6', t(n, n), 'Habría tantos enlaces como aminoácidos si la cadena se cerrara en anillo. Está abierta, así que falta uno.'),
          err('BMH6', t(k, 1), 'Los enlaces están bien. Sale un agua por cada enlace, no una por todo el péptido.'),
          err('BMH6', t(k, n), 'Los enlaces están bien. El agua sale de las uniones: hay tantas aguas como enlaces.'),
          err('QM-DOS-AGUAS', t(k, 2 * k), 'Los enlaces están bien. En cada unión un aminoácido pone el OH y el otro el H: es una sola agua.'),
          err('BMH6', t(n + 1, n + 1), 'Contaste los dos extremos como uniones. En los extremos no hay otro aminoácido.')],
        solucion: [`${n} aminoácidos en fila tienen una unión menos que aminoácidos; cada una suelta un agua.`, `${n} − 1 = ${k}`],
        pasos: [paso('pide', 'Piden los enlaces peptídicos del péptido y las aguas que salieron.'),
          paso('datos', `Es una sola cadena, abierta, con ${n} aminoácidos.`),
          paso('regla', 'Cada enlace peptídico une dos aminoácidos vecinos y suelta un agua. En una fila abierta hay una unión menos que unidades.'),
          paso('cuentas', 'Resto uno al número de aminoácidos.', `${n} − 1 = ${k}`),
          paso('sentido', `Si se hidrolizara todo el péptido, entrarían esas mismas ${k} aguas para separar los ${n} aminoácidos.`)],
        respuesta: t(k, k), _datos: { n } }, 'enlaces-peptido');
    },
    'antes-y-despues'(rng, banco) {
      const n = 10 * (banco === 'resuelve' ? rng.entero(16, 25) : rng.entero(5, 15)), antes = uniones(n), corta = rng.moneda(), x = rng.entero(4, 30), queda = corta ? antes - x : antes;
      const como = corta ? rng.elegir(['Se trata con agua y ácido', 'Se trata con agua y una enzima']) : rng.elegir(['Se calienta', 'Se mezcla con alcohol', 'Se agita con fuerza']);
      const sa = corta ? x : antes, H = 'Hidrólisis', N = 'Desnaturalización';
      const bien = corta ? `${H}: entraron ${x} aguas` : `${N}: no entró agua`;
      return caso({ enunciado: [`Una proteína es una sola cadena abierta de ${n} aminoácidos. ${como} y pierde su forma. Al final se cuentan ${queda} enlaces peptídicos.`], pregunta: ['¿Qué le pasó a la proteína?'],
        datos: [D.procesos, D.enlPep], correcta: bien,
        errores: corta ? [err('BMH1', `${N}: no entró agua`, `Perdió su forma, es cierto, pero también perdió enlaces: tenía ${antes} y quedan ${queda}.`),
            err('BM9', `${H}: salieron ${x} aguas`, 'El proceso está bien. Al cortar un enlace el agua entra; sale cuando el enlace se forma.'),
            err('BMH6', `${H}: entraron ${queda} aguas`, `El proceso está bien. Entra un agua por enlace cortado, y se cortaron ${x}, no los que quedan.`),
            err('BMH1', `${N}: entraron ${x} aguas`, 'Las aguas están bien. Desnaturalizar es perder solo la forma; aquí se cortaron enlaces.'),
            err('BMH6', `${H}: entraron ${x + 1} aguas`, `Partiste de ${n} enlaces. Con ${n} aminoácidos en fila había ${antes}.`)]
          : [err('BMH1', `${H}: entraron ${sa} aguas`, `Perdió su forma, pero los ${antes} enlaces que tenía siguen ahí. No se cortó ninguno.`),
            err('BMH6', `${H}: entró 1 agua`, `Con ${n} aminoácidos en una fila abierta hay ${antes} enlaces desde el inicio. No falta ninguno.`),
            err('BMH1', `${N}: entraron ${sa} aguas`, 'El proceso está bien, pero el agua solo entra cuando corta un enlace, y aquí no se cortó ninguno.'),
            err('BM9', `${N}: salieron ${sa} aguas`, 'El proceso está bien, pero el agua sale cuando se forma un enlace, y aquí no se formó ninguno.')],
        solucion: corta ? [`Al inicio había ${n} − 1 = ${antes} enlaces y quedan ${queda}: el agua cortó la diferencia, una molécula por enlace.`, `${antes} − ${queda} = ${x}`]
          : [`Al inicio había tantos enlaces como al final, así que solo cambió la forma.`, `${n} − 1 = ${antes}`],
        pasos: [paso('pide', 'Piden decidir si solo cambió la forma o si también se cortó la cadena.'),
          paso('datos', `La cadena tiene ${n} aminoácidos. Después del tratamiento quedan ${queda} enlaces peptídicos.`),
          paso('regla', 'Desnaturalizar cambia la forma y deja todos los enlaces peptídicos. Hidrolizar los corta, y por cada enlace cortado entra un agua.'),
          paso('cuentas', `Al inicio había ${antes} enlaces. ${corta ? 'Comparo con los que quedan.' : 'Son los mismos que quedan.'}`, corta ? `${antes} − ${queda} = ${x}` : `${antes} − ${queda} = 0`),
          paso('sentido', corta ? `Faltan ${x} enlaces, y ninguno se corta sin agua. La cadena quedó en ${x + 1} trozos.` : 'No falta ningún enlace. La cadena sigue entera, aunque ya no tenga su forma.')],
        respuesta: `${bien}.`, _datos: { n, queda } }, 'antes-y-despues');
    },
    'masa-peptido'(rng, banco) {
      const n = banco === 'resuelve' ? 4 : 3, sec = rng.barajar(Object.keys(AMINO)).slice(0, n), ms = sec.map(k => AMINO[k].M), suma = ms.reduce((a, b) => a + b, 0), k = uniones(n), m = suma - AGUA * k;
      const nombre = n === 4 ? 'tetrapéptido' : 'tripéptido', cuantos = n === 4 ? 'cuatro' : 'tres';
      return caso({ enunciado: [`El ${nombre} ${sec.join('–')} es una cadena abierta de ${cuantos} aminoácidos.`], pregunta: ['¿Cuál es su masa molecular M?'],
        datos: [sec.map(q => `${q}: ${AMINO[q].M} u`).join('; '), D.agua], correcta: u(m),
        errores: [err('BMH7', u(suma), `Sumaste bien los aminoácidos, pero falta restar el agua de cada enlace: son ${k}.`),
          err('BMH6', u(suma - n * AGUA), `Restaste ${n} aguas. ${n === 4 ? 'Cuatro' : 'Tres'} aminoácidos en fila forman ${k} enlaces.`),
          err('BMH6', u(suma - (k - 1) * AGUA), `Te faltó restar un agua: la cadena tiene ${k} enlaces.`),
          err('BM9', u(suma + k * AGUA), 'Contaste bien las aguas, pero salen del péptido: su masa se resta.')],
        solucion: [`Son ${k} enlaces peptídicos y salen ${k} aguas.`, `M = ${suma} − ${k} · ${AGUA} = ${num(m)} u`],
        pasos: [paso('pide', `Piden la masa molecular M del ${nombre} ${sec.join('–')}.`),
          paso('datos', `Las masas de los aminoácidos, en orden, son ${ms.slice(0, -1).join(', ')} y ${ms[n - 1]} u.`),
          paso('regla', `La masa del péptido es la suma de sus aminoácidos menos un agua por enlace. Con ${cuantos} en fila hay ${k} enlaces.`),
          paso('cuentas', `La suma da ${suma} u. Resto ${k} aguas.`, `M = ${suma} − ${k} · ${AGUA} = ${num(m)} u`),
          paso('sentido', `Si se hidroliza entero, recupera ${k * AGUA} u de agua y vuelve a ${suma} u, la suma de los aminoácidos sueltos.`)],
        respuesta: `M = ${u(m)}`, _datos: { sec } }, 'masa-peptido');
    },
    'varias-cadenas'(rng, banco) {
      const c = rng.entero(2, 4), n = banco === 'resuelve' ? rng.entero(151, 260) : rng.entero(40, 150), k = uniones(n, c), t = x => `${num(x)} enlaces`;
      return caso({ enunciado: [`Una proteína tiene ${n} aminoácidos repartidos en ${c} cadenas abiertas.`], pregunta: ['¿Cuántos enlaces peptídicos tiene en total?'],
        datos: [D.enlPep, 'Las cadenas no se unen entre sí con enlaces peptídicos'], correcta: t(k),
        errores: [err('BMH6', t(n - 1), `Eso valdría si fuera una sola cadena. Son ${c}, y en cada una hay un enlace menos que aminoácidos.`),
          err('BMH6', t(n), 'Contaste un enlace por aminoácido. El último de cada cadena no se une a otro.'),
          err('BMH6', t(n - c - 1), 'Restaste uno de más. Se resta uno por cada cadena y nada más.'),
          err('BMH6', t(n + c), 'Sumaste las cadenas. Cada cadena quita un enlace, porque tiene un final sin unir.'),
          c > 2 && err('BMH6', t(n - c + 1), 'Contaste las separaciones entre cadenas. Se resta uno por cada cadena.')],
        solucion: ['En cada cadena hay un enlace menos que aminoácidos, así que se resta uno por cadena.', `${n} − ${c} = ${k}`],
        pasos: [paso('pide', `Piden los enlaces peptídicos de las ${c} cadenas juntas.`),
          paso('datos', `Hay ${n} aminoácidos en total y ${c} cadenas abiertas.`),
          paso('regla', 'Una cadena abierta tiene un enlace menos que aminoácidos. Con varias cadenas, ese «uno menos» se repite en cada una.'),
          paso('cuentas', `Resto ${c} al total de aminoácidos.`, `${n} − ${c} = ${k}`),
          paso('sentido', `Pruébalo en chico: 6 aminoácidos en 2 cadenas de 3 tienen 2 enlaces en cada una, 4 en total, y 6 − 2 = 4.`)],
        respuesta: t(k), _datos: { n, c } }, 'varias-cadenas');
    },
    // ---------- Idea 4 ----------
    'vitamina-grupo'(rng, banco) {
      const L = ['A', 'D', 'E', 'K'], H = ['C', 'B₁', 'B₂', 'B₃', 'B₆', 'B₉', 'B₁₂'], agua = rng.moneda();
      const bien = rng.elegir(agua ? H : L), otras = rng.barajar(agua ? L : H).slice(0, 4);
      const v = x => `La vitamina ${x}`;
      return caso({ enunciado: [banco === 'resuelve' ? 'Se agita una mezcla de cinco vitaminas con aceite y agua, y se deja reposar.' : 'Un laboratorio separa cinco vitaminas según el líquido que las disuelve.'],
        pregunta: [`¿Cuál de las cinco ${banco === 'resuelve' ? `queda en la capa de ${agua ? 'agua' : 'aceite'}` : `es ${agua ? 'hidrosoluble' : 'liposoluble'}`}?`],
        datos: [D.solub], correcta: v(bien),
        errores: otras.map(x => err('QM-VITAMINA', v(x), agua ? `La ${x} es una de las cuatro liposolubles: tiene muchos carbonos con solo H y se disuelve en grasa.` : `La ${x} es hidrosoluble: tiene varios grupos polares y se disuelve en agua.`)),
        solucion: [agua ? 'A, D, E y K se disuelven en grasa; la C y las del grupo B, en agua.' : 'Solo cuatro vitaminas se disuelven en grasa: A, D, E y K. La C y las del grupo B, en agua.', `vitamina ${bien}: ${agua ? 'hidrosoluble' : 'liposoluble'}`],
        pasos: [paso('pide', `Piden la vitamina que se disuelve en ${agua ? 'agua' : 'aceite'}.`),
          paso('datos', `Las cinco son ${rng.barajar([bien, ...otras]).join(', ').replace(/, ([^,]+)$/, ' y $1')}.`),
          paso('regla', 'Las liposolubles son cuatro: A, D, E y K. La C y todas las del grupo B son hidrosolubles.'),
          paso('aplica', agua ? `Las otras cuatro son justo A, D, E y K, así que se van al aceite. Queda la ${bien}.` : `La ${bien} está entre las cuatro liposolubles. Las demás son la C o del grupo B.`),
          paso('sentido', agua ? 'Cuadra con la estructura: tiene varios grupos polares, que atraen al agua.' : 'Cuadra con la estructura: es casi toda carbonos con H, y eso se mezcla con el aceite.')],
        respuesta: `${v(bien)}.`, lista: [bien, ...otras], _datos: { agua, bien, otras } }, 'vitamina-grupo');
    },
    'por-estructura'(rng, banco) {
      const pares = parte(['A', 'D', 'E'].flatMap(l => ['C', 'B6', 'B2'].flatMap(h => [[l, h, true], [l, h, false]])), banco), [l, h, aceite] = rng.elegir(pares);
      const G = VITAMINA[l], H = VITAMINA[h], [x, y] = rng.moneda() ? [G, H] : [H, G], g = aceite ? G : H, o = aceite ? H : G;
      const r = v => `${v.c * 100 % v.oh ? '≈' : '='} ${num(v.c / v.oh, 2)}`, art = v => (/^(piridoxina|riboflavina)/.test(v.nombre) ? 'la' : 'el'), Art = v => (art(v) === 'la' ? 'La' : 'El');
      const oh = v => pl(v.oh, 'grupo OH', 'grupos OH');
      return caso({ enunciado: [`${Art(x)} ${x.nombre} (vitamina ${x.letra}) tiene ${x.c} carbonos y ${oh(x)}; ${art(y)} ${y.nombre} (vitamina ${y.letra}), ${y.c} carbonos y ${oh(y)}.`],
        pregunta: [`¿Cuál se disuelve mejor en ${aceite ? 'aceite' : 'agua'}, y por qué?`],
        datos: [D.polar], correcta: `${Art(g)} ${g.nombre}: tiene ${aceite ? 'más' : 'menos'} carbonos por cada OH`,
        errores: [err('QM-SOLUBLE', `${Art(o)} ${o.nombre}: tiene ${aceite ? 'menos' : 'más'} carbonos por cada OH`, `La cuenta está bien, pero apunta al otro lado: ${aceite ? 'muchos OH para pocos carbonos la llevan al agua' : 'un OH para tantos carbonos la deja en el aceite'}.`),
          err('QM-SOLUBLE', 'Las dos igual: ambas tienen grupos OH', 'Las dos tienen OH, es cierto. Lo que decide es cuántos carbonos le tocan a cada OH.'),
          err('QM-SOLUBLE', 'Las dos igual: ambas son vitaminas', 'Que sean vitaminas dice para qué las usa el cuerpo. La solubilidad depende de la estructura.'),
          err('QM-SOLUBLE', `${Art(o)} ${o.nombre}: tiene ${o.c > g.c ? 'más' : 'menos'} carbonos en total`, 'El total de carbonos solo no alcanza para decidir: hay que compararlo con los OH.')],
        solucion: [`Comparo los carbonos por cada OH. ${aceite ? 'Donde hay más, manda la parte que se mezcla con la grasa.' : 'Donde hay menos, mandan los OH, que atraen al agua.'}`, `${g.c} ÷ ${g.oh} ${r(g)}   ·   ${o.c} ÷ ${o.oh} ${r(o)}`],
        pasos: [paso('pide', `Piden cuál de las dos vitaminas se disuelve mejor en ${aceite ? 'aceite' : 'agua'}.`),
          paso('datos', `${Art(x)} ${x.nombre}: ${x.c} carbonos y ${oh(x)}. ${Art(y)} ${y.nombre}: ${y.c} carbonos y ${oh(y)}.`),
          paso('regla', 'Los OH atraen al agua y los carbonos con H se mezclan con la grasa. Decide cuál de las dos partes es más grande.'),
          paso('cuentas', `Divido los carbonos entre los OH, primero en ${art(g)} ${g.nombre} y después en ${art(o)} ${o.nombre}.`, `${g.c} ÷ ${g.oh} ${r(g)}   ·   ${o.c} ÷ ${o.oh} ${r(o)}`),
          paso('sentido', `Coincide con su grupo: la vitamina ${g.letra} es ${aceite ? 'liposoluble' : 'hidrosoluble'} y la ${o.letra}, ${aceite ? 'hidrosoluble' : 'liposoluble'}.`)],
        respuesta: `${Art(g)} ${g.nombre}, vitamina ${g.letra}.`, _datos: { x: [x.c, x.oh, x.nombre], y: [y.c, y.oh, y.nombre], aceite } }, 'por-estructura');
    },
    'energia-alimento'(rng, banco) {
      const ch = rng.entero(5, 60), pr = rng.entero(2, 20), gr = rng.entero(2, 20), mg = 10 * rng.entero(1, 9), e = energia(ch, pr, gr), t = x => `${num(x)} kJ`, res = banco === 'resuelve';
      return caso({ enunciado: [`${res ? 'Cien gramos de un alimento' : 'Una porción de un alimento'} ${res ? 'traen' : 'trae'} ${ch} g de carbohidratos, ${pr} g de proteínas, ${gr} g de grasas y ${mg} mg de vitamina C.`], pregunta: ['¿Cuánta energía aporta?'],
        datos: [D.energia], correcta: t(e),
        errores: [err('QM-FACTOR', t(17 * (ch + pr + gr)), 'Usaste 17 kJ para los tres. Cada gramo de grasa aporta 37 kJ.'),
          err('BM1', t(e + 17 * mg), 'Contaste la vitamina como si se quemara. Una vitamina no es fuente de energía: suma cero.'),
          err('QM-FACTOR', t(37 * (ch + pr + gr)), 'Usaste 37 kJ para los tres. Ese valor es solo de las grasas.'),
          err('QM-FACTOR', t(17 * (ch + pr)), 'Dejaste fuera las grasas, que son las que más energía dan por gramo.'),
          err('QM-FACTOR', t(37 * ch + 17 * pr + 17 * gr), 'Cambiaste los valores: 37 kJ por gramo es de las grasas, no de los carbohidratos.')],
        solucion: ['Cada nutriente aporta sus gramos por su energía por gramo; la vitamina C no suma.', `17 · ${ch} + 17 · ${pr} + 37 · ${gr} = ${num(e)} kJ`],
        pasos: [paso('pide', 'Piden la energía total que aporta el alimento, en kilojulios.'),
          paso('datos', `Trae ${ch} g de carbohidratos, ${pr} g de proteínas, ${gr} g de grasas y ${mg} mg de vitamina C.`),
          paso('regla', 'La energía viene de carbohidratos, proteínas y grasas: 17, 17 y 37 kJ por gramo. Las vitaminas no son fuente de energía.'),
          paso('cuentas', `Por separado son ${num(17 * ch)}, ${num(17 * pr)} y ${num(37 * gr)} kJ.`, `${num(17 * ch)} + ${num(17 * pr)} + ${num(37 * gr)} = ${num(e)} kJ`),
          paso('sentido', `Los ${gr} g de grasa dan ${num(37 * gr)} kJ. Los mismos gramos de carbohidratos darían ${num(17 * gr)} kJ, menos de la mitad.`)],
        respuesta: t(e), _datos: { ch, pr, gr } }, 'energia-alimento');
    },
    // ---------- Idea 5 ----------
    'familia-por-rasgo'(rng, banco) {
      const [txt, f] = rng.elegir(RASGOS[banco]), si = {
        alcaloide: 'Un alcaloide es básico y tiene N, casi siempre en un anillo. Ese rasgo no está aquí.',
        polifenol: 'Un polifenol tiene varios OH sobre anillos aromáticos. Ese rasgo no está aquí.',
        carotenoide: 'Un carotenoide tiene una cadena larga de dobles alternados. Ese rasgo no está aquí.',
        ninguna: `Sí cumple el rasgo de una familia: ${RASGO_DE[f]}.` };
      return caso({ enunciado: [txt], pregunta: ['¿A qué familia pertenece?'], datos: [D.familias], correcta: FAMILIA[f],
        errores: Object.keys(FAMILIA).filter(k => k !== f).map(k => err(k === 'ninguna' ? 'QM-FAMILIA' : 'BMH14', FAMILIA[k], si[k])),
        solucion: [f === 'ninguna' ? 'Le falta el rasgo completo de las tres familias.' : `Tiene el rasgo de la familia: ${RASGO_DE[f]}.`, FAMILIA[f].toLowerCase()],
        pasos: [paso('pide', 'Piden la familia, o decir que no es de ninguna de las tres.'),
          paso('datos', 'Del enunciado importa la estructura, no la planta de donde sale.'),
          paso('regla', 'Alcaloide: básico y con N, casi siempre en un anillo. Polifenol: varios OH sobre anillos aromáticos. Carotenoide: cadena larga de dobles alternados.'),
          paso('aplica', f === 'ninguna' ? 'Reviso las tres: a esta sustancia le falta una parte del rasgo en cada una.' : `Lo que describe el enunciado es ${RASGO_DE[f]}.`),
          paso('sentido', f === 'ninguna' ? 'No toda sustancia natural cae en estas tres familias. Hay azúcares, aminoácidos, grasas y muchas más.' : 'Los otros dos rasgos no aparecen, así que no hay duda entre familias.')],
        respuesta: `${FAMILIA[f]}.`, _datos: { txt, f } }, 'familia-por-rasgo');
    },
    'visible-o-no'(rng, banco) {
      const vis = rng.moneda(), l = banco === 'resuelve' ? 10 * (vis ? rng.entero(43, 64) : rng.entero(19, 36)) + 5 : 10 * (vis ? rng.entero(43, 64) : rng.entero(19, 36));
      const t = (a, b) => `Absorbe luz ${a}: ${b}`, V = 'visible', UV = 'ultravioleta', SI = 'tiene color', NO = 'es incolora';
      return caso({ enunciado: [`La mayor longitud de onda que absorbe una sustancia es λ = ${l} nm.`], pregunta: ['¿Qué luz es esa y cómo se ve la sustancia?'], datos: [D.visible],
        correcta: vis ? t(V, SI) : t(UV, NO),
        errores: [err('QM-COLOR', t(V, NO), vis ? 'La luz está bien. Si la sustancia quita una parte de la luz visible, lo que llega al ojo tiene color.' : `${l} nm es menos que 400 nm: esa luz no se ve.`),
          err('QM-COLOR', t(UV, SI), vis ? `${l} nm está entre 400 y 700 nm: es luz visible.` : 'La luz está bien. Como solo absorbe luz que no vemos, la visible llega completa al ojo.'),
          vis ? err('QM-COLOR', t(UV, NO), `${l} nm está entre 400 y 700 nm: es luz visible, y al absorberla la sustancia toma color.`) : err('QM-COLOR', t(V, SI), `${l} nm es menos que 400 nm: es ultravioleta, y quitarla no cambia lo que vemos.`)],
        solucion: [vis ? 'Cae dentro de la luz visible. Al faltar esa parte, el resto de la luz se ve de color.' : 'Queda por debajo de la luz visible. El ojo recibe toda la luz visible y no ve color.', vis ? `400 nm < ${l} nm < 700 nm` : `${l} nm < 400 nm`],
        pasos: [paso('pide', 'Piden decir qué clase de luz absorbe la sustancia y si se ve de color.'),
          paso('datos', `La mayor longitud de onda que absorbe es λ = ${l} nm.`),
          paso('regla', 'La luz visible va de 400 a 700 nm. Una sustancia tiene color si absorbe parte de esa luz.'),
          paso('aplica', `Comparo ${l} nm con esos límites.`, vis ? `400 nm < ${l} nm < 700 nm` : `${l} nm < 400 nm`),
          paso('sentido', vis ? 'Lo que el ojo recibe es la luz visible que la sustancia no absorbió. Por eso la ve de color.' : 'Con luz visible completa, la sustancia se ve blanca o transparente.')],
        respuesta: `${vis ? t(V, SI) : t(UV, NO)}.`, _datos: { l } }, 'visible-o-no');
    },
    'mayor-lambda'(rng, banco) {
      const bien = rng.elegir(banco === 'resuelve' ? [[4], [3, 1]] : [[3], [2], [2, 1]]), max = Math.max(...bien);
      const TODOS = [[1], [2], [3], [1, 1], [2, 1], [1, 2], [1, 1, 1], [2, 1, 1], [1, 2, 1], [2, 2], [1, 1, 1, 1]];
      const peores = TODOS.filter(t => Math.max(...t) < max && t.reduce((a, b) => a + b, 0) <= 4), total = t => t.reduce((a, b) => a + b, 0);
      const nDe = k => ['cero', 'uno', 'dos', 'tres', 'cuatro'][k];
      const trampa = peores.filter(t => total(t) >= total(bien)), resto = peores.filter(t => total(t) < total(bien));
      const lista = [...rng.barajar(trampa).slice(0, 3), ...rng.barajar(resto).slice(0, 3)];
      return caso({ enunciado: ['Se comparan varias moléculas formadas solo por C e H.'], pregunta: ['¿Cuál absorbe luz de mayor longitud de onda λ?'], datos: [D.alternados],
        correcta: polieno(bien),
        errores: lista.map(t => err('QM-ALTERNADOS', polieno(t), total(t) === 1 ? 'Tiene un solo doble enlace: no hay con qué alternarlo.' : Math.max(...t) === 1 ? `Tiene ${nDe(total(t))} dobles, pero un CH₂ los separa: ninguno alterna con otro.` : Math.max(...t) === total(t) ? `Tiene ${nDe(total(t))} dobles alternados seguidos, y otra de las fórmulas tiene más.` : `Tiene ${nDe(total(t))} dobles, pero solo ${nDe(Math.max(...t))} van alternados y seguidos.`)),
        solucion: ['Cuento en cada molécula los dobles alternados seguidos, sin pasar por un CH₂ del medio. Gana la serie más larga.', `${max} dobles alternados seguidos`],
        pasos: [paso('pide', 'Piden la molécula que absorbe la luz de mayor longitud de onda λ.'),
          paso('datos', 'Las fórmulas muestran cada doble enlace con el signo = y cada simple con un guion.'),
          paso('regla', 'La longitud de onda crece con los dobles alternados seguidos. Un CH₂ entre dos dobles corta la serie.'),
          paso('aplica', `Busco la serie más larga de cada fórmula. En la elegida van ${nDe(max)} dobles seguidos.`, `${max} dobles alternados seguidos`),
          paso('sentido', 'Contar todos los dobles engaña: una molécula puede tener más dobles y absorber una λ menor si están separados.')],
        respuesta: polieno(bien), _datos: { bien: polieno(bien) } }, 'mayor-lambda');
    },

    // ---------- Ampliación (24 dic 2026) ----------
    // Idea 1, solo en la práctica: aldosas y cetosas, de triosas a hexosas.
    'clase-monosacarido'(rng, banco) {
      const a = rng.elegir(parte(MONO, banco)), bien = claseMono(a.c, a.pos), otra = a.pos === 1 ? 2 : 1, cs = [a.c - 1, a.c + 1].filter(c => PORC[c]);
      const donde = a.pos === 1 ? 'en el carbono 1, un extremo de la cadena' : 'en el carbono 2, que no es un extremo';
      return caso({ enunciado: [`${a.art} ${a.nombre} es un azúcar simple de fórmula ${a.f}. En su forma en fila, sin anillo, el grupo C=O está ${donde}.`], pregunta: ['¿Cómo se clasifica?'],
        datos: [D.carbonilo, D.carbonos], correcta: bien,
        errores: [err('QM-CARBONILO', claseMono(a.c, otra), `Contaste bien los ${a.c} carbonos. Pero el C=O está ${a.pos === 1 ? 'en un extremo, y eso la hace aldosa' : 'en un carbono interior, y eso la hace cetosa'}.`),
          ...cs.map(c => err('QM-CARBONOS', claseMono(c, a.pos), `El grupo está bien. Pero la fórmula tiene ${a.c} carbonos, y con ${a.c} es una ${PORC[a.c]}.`)),
          err('QM-CARBONILO', claseMono(cs[cs.length - 1], otra), `La fórmula tiene ${a.c} carbonos, así que es una ${PORC[a.c]}, y su C=O ${a.pos === 1 ? 'está en un extremo' : 'está en un carbono interior'}.`)],
        solucion: [`Tiene ${a.c} carbonos, así que es una ${PORC[a.c]}. Su C=O está ${a.pos === 1 ? 'en un extremo: es una aldosa' : 'en un carbono interior: es una cetosa'}.`, bien.toLowerCase()],
        pasos: [paso('pide', `Piden el nombre de la clase de azúcar a la que pertenece ${a.art.toLowerCase()} ${a.nombre}.`),
          paso('datos', `Su fórmula es ${a.f} y su grupo C=O está ${donde}.`),
          paso('regla', 'El nombre junta dos cosas: el grupo (aldo, si el C=O está en un extremo; ceto, si está en el interior) y el número de carbonos.'),
          paso('aplica', `Con ${a.c} carbonos es una ${PORC[a.c]}, y por su C=O es una ${a.pos === 1 ? 'aldosa' : 'cetosa'}.`, bien.toLowerCase()),
          paso('sentido', 'Dos azúcares pueden tener la misma fórmula y ser de clases distintas, como la glucosa y la fructosa: cambia dónde está el C=O.')],
        respuesta: `${bien}.`, _datos: { nombre: a.nombre, c: a.c, pos: a.pos } }, 'clase-monosacarido');
    },
    // Idea 2, solo en la práctica: saponificación.
    'saponificacion-moles'(rng, banco) {
      const k = banco === 'resuelve' ? rng.entero(13, 24) : rng.entero(2, 12), t = (a, b) => `${num(a)} mol de NaOH y ${b === 0 ? 'nada' : `${num(b)} mol`} de glicerol`;
      return caso({ enunciado: [`Para hacer jabón se saponifican por completo ${k} mol de una grasa con hidróxido de sodio, NaOH.`], pregunta: ['¿Cuántos moles de NaOH se gastan y cuántos moles de glicerol se forman?'],
        datos: [D.sapon, 'Una grasa tiene tres ésteres y un solo glicerol'], correcta: t(3 * k, k),
        errores: [err('BMH6', t(k, k), 'El glicerol está bien. Pero cada grasa tiene tres ésteres, y cada éster gasta su propio NaOH.'),
          err('BMH6', t(3 * k, 3 * k), 'El NaOH está bien. Pero cada grasa lleva un solo glicerol, aunque tenga tres ésteres.'),
          err('BMH6', t(k, 3 * k), 'Cambiaste los dos números: el tres es del NaOH, uno por éster, y el glicerol es uno por grasa.'),
          err('QM-GLICEROL', t(3 * k, 0), 'El NaOH está bien. Pero el glicerol no se queda en el jabón: se separa cuando se cortan los tres ésteres.')],
        solucion: ['Cada molécula de grasa tiene tres ésteres y un glicerol: gasta tres NaOH y suelta un glicerol.', `3 · ${k} = ${3 * k} mol de NaOH`],
        pasos: [paso('pide', 'Piden dos cantidades en moles: el NaOH que se gasta y el glicerol que se forma.'),
          paso('datos', `Se saponifican ${k} mol de grasa, y sobra NaOH para que reaccione toda.`),
          paso('regla', 'En la saponificación, cada éster de la grasa reacciona con un NaOH. La grasa tiene tres ésteres y un glicerol.'),
          paso('cuentas', `Multiplico por tres para el NaOH; el glicerol sale uno por cada grasa, ${k} mol.`, `3 · ${k} = ${3 * k} mol de NaOH`),
          paso('sentido', `También se forman ${3 * k} mol de jabón, una sal por cada éster que se cortó.`)],
        respuesta: `${t(3 * k, k)}.`, _datos: { k } }, 'saponificacion-moles');
    },
    'jabon-desde-grasa'(rng, banco) {
      const a = GRASO[rng.elegir(parte(Object.keys(GRASO), banco))], q = rng.elegir(banco === 'resuelve' ? [0.25, 4, 5] : [0.1, 0.2, 0.5, 2, 3]);
      const Mg = masaGlicerido([a.M, a.M, a.M]), sal = salDe(a), m = Math.round(q * Mg * 10) / 10, g = x => `${num(x, 1)} g`, bien = 3 * q * sal.M;
      return caso({ enunciado: [`Se saponifican ${g(m)} de una grasa formada por glicerol y tres moléculas de ácido ${a.nombre}, con NaOH de sobra.`], pregunta: ['¿Qué masa de jabón se obtiene?'],
        datos: [D.sapon, `Masas molares: la grasa, ${Mg} g/mol; el jabón, ${sal.f}, ${sal.M} g/mol`], correcta: g(bien),
        errores: [err('BMH6', g(q * sal.M), 'Calculaste bien los moles de grasa. Pero cada molécula de grasa da tres sales, una por cada éster.'),
          err('QM-SAL', g(3 * q * a.M), 'Contaste bien las tres piezas, pero con la masa del ácido. El jabón es su sal de sodio, que pesa 22 g/mol más.'),
          err('BMH11', g(m), 'La masa se conserva, es cierto, pero entre todos: la grasa y el NaOH de un lado, el glicerol y el jabón del otro.'),
          err('BMH11', g(m + 3 * q * NAOH), 'Sumaste bien la grasa y el NaOH. De ese total hay que quitar el glicerol, que no es jabón.')],
        solucion: [`Son ${num(m, 1)} ÷ ${Mg} = ${num(q, 2)} mol de grasa, y cada mol da 3 mol de jabón.`, `3 · ${num(q, 2)} · ${sal.M} = ${g(bien)}`],
        pasos: [paso('pide', 'Piden la masa de jabón, que es la sal de sodio del ácido graso.'),
          paso('datos', `Hay ${g(m)} de grasa, de ${Mg} g/mol. El jabón tiene ${sal.M} g/mol.`),
          paso('regla', 'Cada mol de grasa reacciona con 3 mol de NaOH y da 1 mol de glicerol y 3 mol de jabón.'),
          paso('cuentas', `Paso la grasa a moles: ${num(m, 1)} ÷ ${Mg} = ${num(q, 2)} mol. El jabón es el triple, por su masa molar.`, `3 · ${num(q, 2)} · ${sal.M} = ${g(bien)}`),
          paso('sentido', `La masa se conserva: ${num(m, 1)} + ${num(3 * q * NAOH, 1)} de NaOH = ${num(q * GLICEROL, 1)} de glicerol + ${num(bien, 1)} de jabón.`)],
        respuesta: g(bien), _datos: { m, Mg, Ms: sal.M, acido: a.nombre } }, 'jabon-desde-grasa');
    },
    // Idea «estructura-de-proteinas».
    'nivel-estructura'(rng, banco) {
      const [txt, k] = rng.elegir(NIVELES[banco]), si = {
        primaria: 'La primaria es solo el orden de los aminoácidos, unidos por enlaces peptídicos. Aquí se describe una forma.',
        secundaria: 'La secundaria es el plegado de un tramo, en hélice α o en lámina β, con puentes de hidrógeno. No es lo que se describe.',
        terciaria: 'La terciaria es la forma completa de una sola cadena. No es lo que se describe aquí.',
        cuaternaria: 'La cuaternaria necesita dos cadenas o más que encajan entre sí. Aquí se habla de una sola.' };
      if (k === 'primaria') si.secundaria = 'La secundaria ya es una forma: un tramo en hélice o en lámina. Aquí solo se da el orden de las piezas.';
      if (k === 'cuaternaria') { si.terciaria = 'La terciaria es la forma de una sola cadena. Aquí se juntan varias.'; si.primaria = 'La primaria es el orden de los aminoácidos de una cadena. Aquí se describe cómo se juntan varias.'; }
      return caso({ enunciado: [txt], pregunta: ['¿De qué nivel de estructura de una proteína se trata?'], datos: [D.niveles], correcta: NOMBRE_NIVEL[k],
        errores: Object.keys(NOMBRE_NIVEL).filter(x => x !== k).map(x => err(x === 'primaria' ? 'BM6' : 'BM7', NOMBRE_NIVEL[x], si[x])),
        solucion: [`Lo que se describe es ${QUE_NIVEL[k]}.`, NOMBRE_NIVEL[k].toLowerCase()],
        pasos: [paso('pide', 'Piden el nivel de estructura que corresponde a la descripción.'),
          paso('datos', 'Del enunciado importa de qué se habla: del orden, de un tramo, de una cadena entera o de varias cadenas.'),
          paso('regla', 'Primaria: el orden de los aminoácidos. Secundaria: un tramo en hélice α o lámina β. Terciaria: la forma de toda una cadena. Cuaternaria: varias cadenas juntas.'),
          paso('aplica', `Aquí se describe ${QUE_NIVEL[k]}.`, NOMBRE_NIVEL[k].toLowerCase()),
          paso('sentido', k === 'primaria' ? 'Es el único nivel que no habla de forma: se puede escribir en una línea, con guiones.' : 'Los niveles van de lo chico a lo grande: orden, tramo, cadena entera y conjunto de cadenas.')],
        respuesta: `${NOMBRE_NIVEL[k]}.`, _datos: { txt, k } }, 'nivel-estructura');
    },
    'puentes-helice'(rng, banco) {
      const n = banco === 'resuelve' ? rng.entero(41, 60) : rng.entero(8, 40), k = puentesHelice(n), t = x => `${num(x)} puentes`;
      return caso({ enunciado: [`Un tramo de ${n} aminoácidos de una proteína está enrollado en hélice α, de punta a punta.`], pregunta: ['¿Cuántos puentes de hidrógeno de la hélice se forman dentro del tramo?'],
        datos: [D.helice], correcta: t(k),
        errores: [err('BMH6', t(n - 1), `Así se cuentan los enlaces peptídicos, uno entre cada par de vecinos. El puente de la hélice salta al cuarto aminoácido.`),
          err('BMH6', t(n), 'Contaste un puente por aminoácido. Los cuatro últimos no tienen un cuarto aminoácido adelante con quien formarlo.'),
          err('QM-HELICE', t(n - 3), 'Casi: el puente va al cuarto aminoácido siguiente, no al tercero. Los que se quedan sin pareja son cuatro.'),
          n % 4 === 0 && err('QM-HELICE', t(n / 4), 'Dividiste entre cuatro, como si hubiera un puente por cada grupo de cuatro. Cada aminoácido forma el suyo.'),
          err('QM-HELICE', t(n + 4), 'El cuatro se resta: son los aminoácidos del final, que no tienen un cuarto siguiente.')],
        solucion: [`El aminoácido 1 se une con el 5, el 2 con el 6, y así hasta el ${n - 4}, que se une con el ${n}.`, `${n} − 4 = ${k}`],
        pasos: [paso('pide', 'Piden cuántos puentes de hidrógeno sostienen la hélice dentro del tramo.'),
          paso('datos', `El tramo tiene ${n} aminoácidos, todos dentro de la hélice.`),
          paso('regla', 'En la hélice α, el C=O de cada aminoácido forma un puente de hidrógeno con el N–H del cuarto aminoácido que le sigue.'),
          paso('cuentas', `El 1 se une con el 5 y el último que encuentra pareja es el ${n - 4}. Los cuatro finales no la tienen.`, `${n} − 4 = ${k}`),
          paso('sentido', `Son menos que los ${n - 1} enlaces peptídicos del tramo, y mucho más débiles: por eso el calor deshace la hélice y no la cadena.`)],
        respuesta: t(k), _datos: { n } }, 'puentes-helice');
    },
    'que-se-pierde'(rng, banco) {
      const c = rng.entero(2, 4), n = 10 * (banco === 'resuelve' ? rng.entero(31, 60) : rng.entero(8, 30)), k = uniones(n, c), corta = rng.moneda();
      const como = corta ? rng.elegir(['Se hidroliza por completo con agua y ácido', 'Se hidroliza por completo con agua y enzimas']) : rng.elegir(['Se calienta hasta desnaturalizarla por completo', 'Se desnaturaliza por completo con alcohol']);
      const F = 'Secundaria, terciaria y cuaternaria', T = 'Las cuatro, también la primaria', q = x => `quedan ${num(x)} enlaces`;
      const bien = corta ? `${T}: ${q(0)}` : `${F}: ${q(k)}`;
      return caso({ enunciado: [`Una proteína tiene ${n} aminoácidos repartidos en ${c} cadenas abiertas. ${como}.`], pregunta: ['¿Qué niveles de estructura pierde y cuántos enlaces peptídicos le quedan?'],
        datos: [D.nivelesQue, D.procesos], correcta: bien,
        errores: corta ? [err('BMH1', `${F}: ${q(k)}`, `Eso pasa al desnaturalizar, que solo deshace la forma. La hidrólisis completa corta además los ${k} enlaces peptídicos.`),
            err('BMH6', `${T}: ${q(c)}`, 'Los niveles están bien. Pero «por completo» quiere decir que se cortan todos los enlaces, sin dejar uno por cadena.'),
            err('BMH1', `${T}: ${q(k)}`, 'Los niveles están bien. Pero la primaria se pierde justo porque se cortan sus enlaces: no puede quedar ninguno.'),
            err('QM-NIVEL', `Solo la primaria: ${q(0)}`, 'Los enlaces están bien. Pero sin cadena tampoco hay hélices, ni plegado, ni cadenas que encajen.')]
          : [err('BMH1', `${T}: ${q(0)}`, 'Pierde su forma, es cierto. Pero desnaturalizar no corta la cadena: el orden de los aminoácidos sigue igual.'),
            err('BMH6', `${F}: ${q(n - 1)}`, `Los niveles están bien. Pero son ${c} cadenas, y en cada una hay un enlace menos que aminoácidos.`),
            err('QM-NIVEL', `Solo la cuaternaria: ${q(k)}`, 'Los enlaces están bien. Pero al desnaturalizar por completo cada cadena también se despliega por dentro.'),
            err('BMH6', `${F}: ${q(n)}`, 'Los niveles están bien. Pero contaste un enlace por aminoácido: el último de cada cadena no se une a otro.')],
        solucion: corta ? ['La hidrólisis completa corta todos los enlaces peptídicos: se pierde la primaria y, con ella, los otros tres niveles.', `${n} − ${c} = ${k} enlaces cortados`]
          : ['Desnaturalizar deshace la forma (secundaria, terciaria y cuaternaria) y deja la primaria, con todos sus enlaces.', `${n} − ${c} = ${k}`],
        pasos: [paso('pide', 'Piden dos cosas: los niveles de estructura que se pierden y los enlaces peptídicos que quedan.'),
          paso('datos', `Son ${n} aminoácidos en ${c} cadenas abiertas. ${como}.`),
          paso('regla', 'Desnaturalizar deshace la forma y deja la estructura primaria. Hidrolizar corta los enlaces peptídicos, que son la primaria.'),
          paso('cuentas', `Antes del tratamiento había un enlace menos que aminoácidos en cada cadena.`, `${n} − ${c} = ${k}`),
          paso('sentido', corta ? `Se cortan los ${k}: quedan ${n} aminoácidos sueltos, sin orden ni forma.` : `Siguen los ${k}: las ${c} cadenas están enteras, solo que separadas y desplegadas.`)],
        respuesta: `${bien}.`, _datos: { n, c, corta } }, 'que-se-pierde');
    },
    // Idea «acidos-nucleicos».
    'chargaff'(rng, banco) {
      const x = rng.elegir(['A', 'T', 'G', 'C']), y = rng.elegir(['A', 'T', 'G', 'C'].filter(b => b !== x)), junta = PAREJA[x] === y;
      let p = banco === 'resuelve' ? rng.entero(11, 38) + 0.5 : rng.entero(11, 39); if (p === 25) p = 24; if (p === 37.5) p = 36.5;
      const NOM = { A: 'adenina', T: 'timina', G: 'guanina', C: 'citosina' }, t = v => `${num(v, 1)} %`, bien = junta ? p : 50 - p;
      return caso({ enunciado: [`En un ADN de doble hebra, el ${t(p)} de las bases es ${NOM[x]} (${x}).`], pregunta: [`¿Qué porcentaje de las bases es ${NOM[y]} (${y})?`],
        datos: [D.bases, D.parejas], correcta: t(bien),
        errores: [err('QM-CHARGAFF', t(junta ? 50 - p : p), junta ? `Repartiste lo que sobra, y eso vale para las otras dos bases. ${y} es la pareja de ${x}: hay tantas de una como de la otra.` : `Eso vale para ${PAREJA[x]}, que es la pareja de ${x}. ${y} se aparea con ${PAREJA[y]}, y entre las dos se reparten lo que sobra.`),
          err('QM-CHARGAFF', t(100 - p), `Restaste solo ${x}. Lo que queda se reparte entre las otras tres bases, no va todo a ${y}.`),
          err('QM-CHARGAFF', t(25), 'Repartiste las cuatro bases por igual. Solo son iguales las que forman pareja: A con T y G con C.'),
          err('QM-CHARGAFF', t(100 - 2 * p), junta ? `Ese es el total de las otras dos bases juntas. ${y} es la pareja de ${x} y tiene su mismo porcentaje.` : `Quitaste bien ${x} y su pareja. Ese resto es de ${y} y ${PAREJA[y]} juntas: falta partirlo en dos.`)],
        solucion: junta ? [`Cada ${x} de una hebra tiene una ${y} enfrente, así que hay tantas ${y} como ${x}.`, `${y} = ${x} = ${t(p)}`]
          : [`${x} y su pareja ${PAREJA[x]} suman ${t(2 * p)}. El resto se reparte por igual entre ${y} y ${PAREJA[y]}.`, `(100 − ${num(2 * p, 1)}) ÷ 2 = ${t(bien)}`],
        pasos: [paso('pide', `Piden el porcentaje de ${NOM[y]} (${y}) entre todas las bases del ADN.`),
          paso('datos', `El ${t(p)} de las bases es ${NOM[x]} (${x}), y el ADN es de doble hebra.`),
          paso('regla', 'En la doble hebra, cada A tiene una T enfrente y cada G, una C. Por eso hay tanta A como T y tanta G como C.'),
          junta ? paso('aplica', `${y} es la pareja de ${x}: tienen el mismo porcentaje.`, `${y} = ${x} = ${t(p)}`)
            : paso('cuentas', `${x} y ${PAREJA[x]} suman ${t(2 * p)}. Lo que queda es de ${y} y ${PAREJA[y]}, mitad para cada una.`, `(100 − ${num(2 * p, 1)}) ÷ 2 = ${t(bien)}`),
          paso('sentido', `Las cuatro suman 100 %: ${num(p, 1)} + ${num(p, 1)} + ${num(50 - p, 1)} + ${num(50 - p, 1)} = 100.`)],
        respuesta: t(bien), _datos: { x, y, p } }, 'chargaff');
    },
    'adn-o-arn'(rng, banco) {
      const [txt, k] = rng.elegir(RASGOS_AN[banco]), si = {
        adn: 'El ADN lleva desoxirribosa y timina, y sus dos hebras forman una doble hélice. Revisa si el rasgo es solo suyo.',
        arn: 'El ARN lleva ribosa y uracilo, y suele ser de una sola hebra. Revisa si el rasgo es solo suyo.',
        dos: 'Los dos comparten el fosfato, el azúcar de cinco carbonos y las bases A, G y C. Este rasgo no está en esa lista.',
        ninguno: 'Sí es un rasgo de los ácidos nucleicos: revisa cuál de los dos lo tiene.' };
      return caso({ enunciado: [txt], pregunta: ['¿De cuál de los dos ácidos nucleicos es ese rasgo?'], datos: [D.acidos], correcta: CUAL_AN[k],
        errores: Object.keys(CUAL_AN).filter(x => x !== k).map(x => err('QM-ADN-ARN', CUAL_AN[x], si[x])),
        solucion: [PORQUE_AN[k], CUAL_AN[k]],
        pasos: [paso('pide', 'Piden decir si el rasgo es del ADN, del ARN, de los dos o de ninguno.'),
          paso('datos', 'El enunciado da un solo rasgo: hay que ver si lo tiene cada ácido nucleico.'),
          paso('regla', 'El ADN lleva desoxirribosa y timina, y es de doble hebra. El ARN lleva ribosa y uracilo, y suele tener una sola hebra. Los dos tienen fosfato, A, G y C.'),
          paso('aplica', PORQUE_AN[k], CUAL_AN[k]),
          paso('sentido', k === 'ninguno' ? 'No todo polímero de los seres vivos es un ácido nucleico: las proteínas y el almidón tienen otras piezas.' : 'Las diferencias son tres: el azúcar, una base y el número de hebras. Lo demás es común.')],
        respuesta: `${CUAL_AN[k]}.`, _datos: { txt, k } }, 'adn-o-arn');
    },
    'complementaria'(rng, banco) {
      const largo = banco === 'resuelve' ? 8 : 6, arn = rng.moneda(); let sec;
      do sec = Array.from({ length: largo }, () => rng.elegir(['A', 'T', 'G', 'C'])); while (!(sec.includes('A') && sec.includes('T') && (sec.includes('G') || sec.includes('C')) && new Set(sec).size >= 3));
      const e = l => l.join('–'), bien = complementaria(sec, arn), cruz = { A: 'G', G: 'A', T: 'C', C: 'T' };
      return caso({ enunciado: [`Un tramo de una hebra de ADN tiene las bases ${e(sec)}.`], pregunta: [`¿Qué bases tiene, una frente a cada una y en ese mismo orden, la hebra complementaria de ${arn ? 'ARN' : 'ADN'}?`],
        datos: [D.bases, arn ? D.parejasArn : D.parejas], correcta: e(bien),
        errores: [err('QM-COPIA', e(arn ? sec.map(b => (b === 'T' ? 'U' : b)) : sec), arn ? 'Cambiaste T por U, que es lo propio del ARN. Pero copiaste la hebra: la complementaria lleva la pareja de cada base.' : 'Copiaste la hebra. La complementaria no repite cada base: lleva su pareja.'),
          err('QM-PAREJA', e(sec.map(b => (arn && cruz[b] === 'T' ? 'U' : cruz[b]))), 'Cambiaste todas las bases, pero con otra pareja. A va con T (o con U en el ARN) y G va con C.'),
          arn ? err('QM-URACILO', e(complementaria(sec)), 'Emparejaste bien cada base. Pero el ARN no lleva timina: frente a cada A pone un uracilo, U.')
            : err('QM-URACILO', e(complementaria(sec, true)), 'Emparejaste bien G y C. Pero el uracilo es del ARN: en el ADN, frente a cada A va una T.'),
          err('QM-PAREJA', e(sec.map(b => (b === 'A' ? (arn ? 'U' : 'T') : b === 'T' ? 'A' : b))), 'Emparejaste bien A y T. Faltan G y C, que también se cambian una por la otra.')],
        solucion: [`Escribo la pareja de cada base, de izquierda a derecha: ${arn ? 'frente a A va U, frente a T va A' : 'A con T'} y G con C.`, e(bien)],
        pasos: [paso('pide', `Piden las bases de la hebra de ${arn ? 'ARN' : 'ADN'} que queda frente al tramo dado.`),
          paso('datos', `El tramo de ADN es ${e(sec)}, con ${largo} bases.`),
          paso('regla', arn ? 'Frente a una hebra de ADN, el ARN pone U frente a A, A frente a T, C frente a G y G frente a C.' : 'En el ADN, A queda frente a T y G queda frente a C.'),
          paso('aplica', 'Recorro el tramo y escribo debajo de cada base su pareja.', e(bien)),
          paso('sentido', `Lo compruebo con los puentes de hidrógeno: los ${largo} pares suman ${puentesDe(sec)}, dos por cada par con A y tres por cada par con G.`)],
        respuesta: e(bien), _datos: { sec, arn } }, 'complementaria');
    },
    'puentes-tramo'(rng, banco) {
      let N, a; do { N = banco === 'resuelve' ? 10 * rng.entero(10, 20) : rng.entero(10, 60); a = rng.entero(Math.ceil(N / 10), N - 3); } while (2 * a === N);
      const g = N - a, bien = 2 * a + 3 * g, t = x => `${num(x)} puentes`;
      return caso({ enunciado: [`Un tramo de ADN de doble hebra tiene ${N} pares de bases. Entre sus dos hebras suma ${a} adeninas.`], pregunta: ['¿Cuántos puentes de hidrógeno unen las dos hebras?'],
        datos: [D.parejas, D.puentes], correcta: t(bien),
        errores: [err('QM-PUENTES', t(3 * a + 2 * g), 'Separaste bien los pares. Pero los de A–T tienen dos puentes y los de G–C, tres: están cambiados.'),
          err('QM-PUENTES', t(2 * N), 'Contaste dos puentes en todos los pares. Los que no tienen adenina son G–C, y esos llevan tres.'),
          err('QM-PUENTES', t(3 * N), `Contaste tres puentes en todos los pares. Los ${a} pares con adenina son A–T, y esos llevan dos.`),
          err('QM-PUENTES', t(N), 'Contaste un puente por par. Un par A–T se une con dos puentes y un par G–C, con tres.')],
        solucion: [`Cada adenina forma un par A–T: son ${a}. Los demás pares, ${N} − ${a} = ${g}, son G–C.`, `2 · ${a} + 3 · ${g} = ${num(bien)}`],
        pasos: [paso('pide', 'Piden el total de puentes de hidrógeno entre las dos hebras del tramo.'),
          paso('datos', `Hay ${N} pares de bases y ${a} adeninas contando las dos hebras.`),
          paso('regla', 'Cada adenina está en un par A–T, que tiene 2 puentes. Los demás pares son G–C, con 3 puentes cada uno.'),
          paso('cuentas', `Pares A–T: ${a}. Pares G–C: ${N} − ${a} = ${g}.`, `2 · ${a} + 3 · ${g} = ${num(bien)}`),
          paso('sentido', `El total queda entre ${num(2 * N)}, si todos los pares fueran A–T, y ${num(3 * N)}, si todos fueran G–C.`)],
        respuesta: t(bien), _datos: { N, a } }, 'puentes-tramo');
    },
  };
  const NOMBRE_NIVEL = { primaria: 'Estructura primaria', secundaria: 'Estructura secundaria', terciaria: 'Estructura terciaria', cuaternaria: 'Estructura cuaternaria' };
  const QUE_NIVEL = { primaria: 'el orden en que están unidos los aminoácidos', secundaria: 'el plegado de un tramo de la cadena, sostenido por puentes de hidrógeno', terciaria: 'la forma completa de una sola cadena', cuaternaria: 'la unión de varias cadenas ya plegadas' };
  const NIVELES = {
    ahoraTu: [
      ['Un péptido se escribe Gly–Ala–Ser–Val: ese es el orden en que están unidos sus aminoácidos.', 'primaria'],
      ['Un informe da la lista de los 120 aminoácidos de una cadena, en el orden en que van unidos.', 'primaria'],
      ['Dos proteínas tienen los mismos aminoácidos, pero unidos en distinto orden.', 'primaria'],
      ['Un tramo de la cadena se enrolla en hélice α y lo sostienen puentes de hidrógeno.', 'secundaria'],
      ['Dos tramos de una cadena quedan lado a lado y forman una lámina β.', 'secundaria'],
      ['El C=O de un aminoácido forma un puente de hidrógeno con el N–H del cuarto aminoácido siguiente.', 'secundaria'],
      ['Una cadena entera, con sus hélices y sus láminas, se dobla hasta tomar una forma compacta.', 'terciaria'],
      ['Dos partes alejadas de una misma cadena quedan unidas por un puente entre dos átomos de azufre.', 'terciaria'],
      ['Las partes de una cadena que rechazan el agua quedan juntas en el interior de su forma plegada.', 'terciaria'],
      ['Cuatro cadenas, cada una ya plegada, encajan entre sí para formar la hemoglobina.', 'cuaternaria'],
      ['Dos cadenas plegadas se mantienen juntas por atracciones entre una y otra.', 'cuaternaria'],
    ],
    resuelve: [
      ['Al cambiar un solo aminoácido por otro en una cadena, cambia el orden en que se leen sus piezas.', 'primaria'],
      ['En la seda, muchos tramos de cadena quedan lado a lado en láminas β, unidos por puentes de hidrógeno.', 'secundaria'],
      ['Una enzima de una sola cadena tiene un hueco con la forma justa para la molécula que transforma.', 'terciaria'],
      ['Una proteína deja de funcionar cuando sus tres cadenas plegadas se separan, sin desplegarse.', 'cuaternaria'],
    ],
  };
  const CUAL_AN = { adn: 'Solo del ADN', arn: 'Solo del ARN', dos: 'De los dos', ninguno: 'De ninguno de los dos' };
  const PORQUE_AN = { adn: 'Es uno de los tres rasgos propios del ADN: desoxirribosa, timina y doble hebra.', arn: 'Es uno de los tres rasgos propios del ARN: ribosa, uracilo y una sola hebra.',
    dos: 'Es parte de lo que el ADN y el ARN tienen en común: nucleótidos con fosfato, un azúcar de cinco carbonos y las bases A, G y C.', ninguno: 'Ese rasgo es de otra clase de molécula: ni el ADN ni el ARN lo tienen.' };
  const RASGOS_AN = {
    ahoraTu: [
      ['El azúcar de sus nucleótidos es la desoxirribosa, que no tiene OH en el carbono 2′.', 'adn'], ['Entre sus bases está la timina.', 'adn'], ['Sus dos hebras se enrollan en una doble hélice.', 'adn'],
      ['El azúcar de sus nucleótidos es la ribosa, con un OH en el carbono 2′.', 'arn'], ['Entre sus bases está el uracilo.', 'arn'], ['Por lo general es una sola hebra.', 'arn'],
      ['Cada uno de sus nucleótidos lleva un grupo fosfato.', 'dos'], ['Entre sus bases están la guanina y la citosina.', 'dos'], ['Es un polímero de nucleótidos.', 'dos'],
      ['Sus unidades son aminoácidos unidos por enlaces peptídicos.', 'ninguno'], ['Sus unidades son glucosas unidas por enlaces glucosídicos.', 'ninguno'],
    ],
    resuelve: [
      ['Frente a cada adenina de una hebra hay una timina en la otra hebra.', 'adn'], ['Donde el otro ácido nucleico lleva timina, este lleva uracilo.', 'arn'],
      ['Entre sus bases está la adenina.', 'dos'], ['Se arma con glicerol y tres ácidos grasos.', 'ninguno'],
    ],
  };
  const FAMILIA = { alcaloide: 'Alcaloide', polifenol: 'Polifenol', carotenoide: 'Carotenoide', ninguna: 'Ninguna de las tres' };
  const RASGO_DE = { alcaloide: 'N en un anillo, en una sustancia básica', polifenol: 'varios OH sobre anillos aromáticos', carotenoide: 'una cadena larga de dobles alternados' };
  const RASGOS = {
    ahoraTu: [
      ['La cafeína del café es una base débil y tiene cuatro N dentro de sus dos anillos.', 'alcaloide'], ['La nicotina del tabaco es básica y tiene un N en cada uno de sus dos anillos.', 'alcaloide'],
      ['La quinina de la quina es básica y tiene un N en cada uno de sus dos sistemas de anillos.', 'alcaloide'],
      ['La catequina del té tiene cinco OH; cuatro están sobre anillos aromáticos. No tiene N.', 'polifenol'], ['La quercetina de la cebolla no tiene N. Lleva cuatro OH sobre sus dos anillos de benceno.', 'polifenol'],
      ['El licopeno del tomate está hecho solo de C e H, con once dobles alternados seguidos.', 'carotenoide'], ['La luteína de la yema de huevo tiene una cadena con diez dobles alternados y ningún N.', 'carotenoide'],
      ['La glicina es un aminoácido: tiene un NH₂ y un COOH, sin ningún anillo.', 'ninguna'], ['El mentol de la menta tiene un solo OH, sobre un anillo que no es aromático.', 'ninguna'],
      ['La glucosa de las frutas tiene cinco OH, pero ningún anillo aromático ni N.', 'ninguna'],
    ],
    resuelve: [
      ['La teobromina del cacao es una base débil y tiene cuatro N dentro de sus dos anillos.', 'alcaloide'],
      ['El resveratrol de la uva tiene tres OH sobre dos anillos aromáticos y ningún N.', 'polifenol'],
      ['La zeaxantina del maíz amarillo tiene una cadena con once dobles alternados.', 'carotenoide'],
      ['El limoneno de la cáscara de naranja tiene solo C e H, con dos dobles separados entre sí.', 'ninguna'],
    ],
  };
  const TIPOS_POR_IDEA = {
    'unir-azucares': ['uniones-azucares', 'masa-cadena', 'azucares-desde-masa', 'clase-monosacarido'],
    'grasas-trigliceridos': ['esteres-glicerol', 'masa-grasa', 'acido-desde-grasa', 'saponificacion-moles', 'jabon-desde-grasa'],
    'peptidos-plegado': ['enlaces-peptido', 'antes-y-despues', 'masa-peptido', 'varias-cadenas'],
    'estructura-de-proteinas': ['nivel-estructura', 'puentes-helice', 'que-se-pierde'],
    'acidos-nucleicos': ['chargaff', 'adn-o-arn', 'complementaria', 'puentes-tramo'],
    'vitaminas-solubilidad': ['vitamina-grupo', 'por-estructura', 'energia-alimento'],
    'productos-naturales': ['familia-por-rasgo', 'visible-o-no', 'mayor-lambda'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) tipos.forEach((t, i) => { IDEA_DE[t] = idea; NIVEL[t] = Math.min(3, i + 1); });
  Object.assign(NIVEL, { 'masa-peptido': 2, 'varias-cadenas': 3, 'clase-monosacarido': 1, 'saponificacion-moles': 2, 'adn-o-arn': 1, 'complementaria': 2 });
  // Tipos que la práctica pregunta y la teoría no lleva a «Ahora tú» ni a «Así se resuelve»: la regla de su idea no los
  // enuncia (no cabe en su tope), así que viven en «Mira», el glosario, los ejemplos y la práctica, con sus datos.
  const SOLO_PRACTICA = new Set(['clase-monosacarido', 'saponificacion-moles', 'jabon-desde-grasa']);
  const TIPOS_TEORIA = Object.fromEntries(Object.entries(TIPOS_POR_IDEA).map(([i, ts]) => [i, ts.filter(t => !SOLO_PRACTICA.has(t))]));
  // «Así se resuelve» no muestra alternativas: en los tipos «¿cuál es?», la lista va en el enunciado.
  const LISTA = new Set(['vitamina-grupo', 'mayor-lambda']);
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 300; k++) {
      const o = CONSTRUIR[tipo](rng, banco), vistos = new Set([o.correcta]), pool = [];
      for (const e of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(e.texto)) { vistos.add(e.texto); pool.push(e); }
      const sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (!sub) continue;
      o.errores = sub;
      if (tipo === 'vitamina-grupo') o.lista = rng.barajar(o.lista);
      else if (LISTA.has(tipo)) o.lista = rng.barajar([o.correcta, ...pool.slice(0, 2).map(e => e.texto)]);
      return o;
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, sb, num, masa, AGUA, GLICEROL, AZUCAR, GRASO, AMINO, VITAMINA, ENERGIA, uniones, masaCadena, masaGlicerido, energia, polieno, D, DAzucar, DGraso,
    CONSTRUIR, construir, TIPOS_POR_IDEA, TIPOS_TEORIA, SOLO_PRACTICA, NIVEL, IDEA_DE, FAMILIA, RASGOS,
    MONO, claseMono, NAOH, salDe, PAREJA, PUENTES, complementaria, puentesDe, puentesHelice, NIVELES, NOMBRE_NIVEL, RASGOS_AN, CUAL_AN };
});
