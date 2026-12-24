/*
 * Motor de la práctica «Funciones orgánicas» (funciones-organicas-practica): arma cada caso de los 18 tipos de
 * quimica.funciones-organicas. Lo usan el generador (generador.js) y la teoría
 * (contenido/teoria/quimica/funciones-organicas.js: dibujos, «Ahora tú» y «Así se resuelve»). Sin DOM.
 * Las moléculas se escriben como fórmula semidesarrollada ('CH₃–CH(OH)–CH₃'); `dibujo` las convierte en átomos y
 * enlaces de la pieza quim-molecula, así que el dibujo no puede decir otra cosa que la fórmula. La prueba
 * (generador.test.js) rehace cada respuesta aparte, con otro lector de fórmulas y de nombres.
 * Nombres: IUPAC en español con el localizador delante del sufijo (propan-2-ol, pentan-2-ona); se omite cuando solo
 * cabe una posición (etanol, propanona, butanona) y en los grupos que van al final de la cadena (-al, -oico, -amida,
 * -nitrilo).
 *
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4), enunciado, pregunta, datos, solucion, pasos,
 *   respuesta, _datos }. La última línea de `solucion` es la ecuación. banco 'ahoraTu' (práctica y «Ahora tú») o
 *   'resuelve' (otras moléculas, para que «Así se resuelve» no repita un caso).
 * Errores: FO1 a FO4 y HC3 (documentados en docs/investigacion/), los demás QM- (hipótesis).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorOrgPractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'funciones-organicas-practica', UNIDAD = 'quimica.funciones-organicas';
  const VARS = {};
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,:·]+|(?=[−\-–=≡])|(?<=[−\-–=≡])/).filter(Boolean);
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

  // ---------- De la semidesarrollada al dibujo ----------
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sb = n => String(n).split('').map(d => SUB[d]).join('');
  const ORDEN = { '–': 1, '=': 2, '≡': 3 };
  // Parte por las uniones que están fuera de los paréntesis.
  function partir(s) {
    const t = [], u = []; let act = '', p = 0;
    for (const c of s) {
      if (c === '(') p++;
      if (c === ')') p--;
      if (!p && ORDEN[c]) { t.push(act); u.push(ORDEN[c]); act = ''; } else act += c;
    }
    t.push(act);
    return { t, u };
  }
  const ramasDe = tok => {
    const ramas = []; let base = '', act = '', p = 0;
    for (let i = 0; i < tok.length; i++) {
      const c = tok[i];
      if (c === '(') { if (!p++) continue; }
      if (c === ')' && !--p) { const k = SUB.indexOf(tok[i + 1] || 'x'); for (let q = 0; q < (k > 1 ? k : 1); q++) ramas.push(act); if (k > 1) i++; act = ''; continue; }
      if (p) act += c; else base += c;
    }
    return { base, ramas };
  };
  // Grupos que se escriben juntos y se dibujan con su C=O o su triple enlace a la vista.
  const GRUPOS = { CHO: [['CH', true]], CO: [['C', true]], COOH: [['C', true], ['OH']], COO: [['C', true], ['O']], CONH: [['C', true], ['NH']], 'CONH₂': [['C', true], ['NH₂']], CN: [['C'], ['N', false, 3]] };
  const colorDe = t => (/^(O|OH|HO)$/.test(t) ? 'h' : /^(N|NH|NH₂)$/.test(t) ? 'o' : null);
  // { n: [{ id, t, x, y, color }], e: [{ a, b, orden, color }] }: cadena en fila (cada 1,3), ramas abajo y arriba, O del
  // C=O arriba.
  function dibujo(s, dx = 1.3) {
    const n = [], e = [], { t, u } = partir(s);
    const pon = (id, txt, x, y) => { n.push({ id, t: txt, x, y, color: colorDe(txt) }); };
    const une = (a, b, orden, t1, t2) => e.push({ a, b, orden, color: orden > 1 ? colorDe(t2) || colorDe(t1) : null });
    let k = 0, previo = null;
    t.forEach((tok, i) => {
      const { base, ramas } = ramasDe(tok), partes = GRUPOS[base] || [[base]];
      partes.forEach(([txt, co, orden], j) => {
        const id = `f${k}`, x = k * dx;
        pon(id, txt, x, 0);
        if (previo) une(previo.id, id, j ? orden || 1 : u[i - 1], previo.t, txt);
        const libres = ramas.length ? [] : null;
        if (co) { pon(`a${k}`, 'O', x, -1.15); une(id, `a${k}`, 2, txt, 'O'); }
        if (j === 0 && libres) ramas.forEach((r, q) => {
          const dir = co ? 1 : q === 0 ? 1 : -1, seg = partir(r); let ant = id, antT = txt;
          seg.t.forEach((g, m) => {
            const nid = `${dir > 0 ? 'b' : 'a'}${k}_${m}`;
            pon(nid, g, x, dir * 1.15 * (m + 1)); une(ant, nid, m ? seg.u[m - 1] : 1, antT, g); ant = nid; antT = g;
          });
        });
        previo = { id, t: txt }; k++;
      });
    });
    return { n, e };
  }
  // Anillo de seis: 'benceno' (dobles alternados) o 'ciclohexano'; `sust` = { vértice: rótulo o [rótulo, rótulo] }, y
  // `oxo` = vértice con un C=O.
  function anillo(tipo, sust = {}, oxo = null) {
    const n = [], e = [], R = 1.2, aro = tipo === 'benceno';
    const ang = (g, r) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)];
    for (let i = 0; i < 6; i++) {
      const [x, y] = ang(-90 + 60 * i, R);
      n.push({ id: `r${i}`, t: sust[i] || oxo === i ? (aro || oxo === i ? 'C' : 'CH') : aro ? 'CH' : 'CH₂', x, y, color: null });
      e.push({ a: `r${i}`, b: `r${(i + 1) % 6}`, orden: aro && i % 2 === 0 ? 2 : 1, color: null });
    }
    const afuera = Object.assign({}, sust, oxo === null ? {} : { [oxo]: 'O' });
    for (const [i, v] of Object.entries(afuera)) {
      const g = -90 + 60 * i, [x, y] = ang(g, R + 1.15), partes = [].concat(v), doble = +i === oxo;
      n.push({ id: `s${i}`, t: partes[0], x, y, color: colorDe(partes[0]) });
      e.push({ a: `r${i}`, b: `s${i}`, orden: doble ? 2 : 1, color: doble ? 'h' : null });
      if (partes[1]) { n.push({ id: `t${i}`, t: partes[1], x: x + 1.15, y, color: colorDe(partes[1]) }); e.push({ a: `s${i}`, b: `t${i}`, orden: 1, color: null }); }
    }
    return { n, e };
  }

  // ---------- Nombres y fórmulas de cadenas ----------
  const RAIZ = ['', 'met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non'];
  const alcohol = n => (n === 1 ? 'metanol' : n === 2 ? 'etanol' : `propan-1-ol`);
  const fila = l => l.join('–');
  // Cadena de n carbonos con `grupo` en el carbono p (1 = izquierda): 'oh', 'co', 'nh2'.
  function cadena(n, p, grupo) {
    const g = [];
    for (let i = 1; i <= n; i++) {
      const fin = n === 1 || i === 1 || i === n, h = fin ? (n === 1 ? 4 : 3) : 2;
      if (i !== p) g.push(h === 3 ? 'CH₃' : 'CH₂');
      else if (grupo === 'oh') g.push(h === 3 ? (i === 1 ? 'HO–CH₂' : 'CH₂–OH') : 'CH(OH)');
      else if (grupo === 'nh2') g.push(h === 3 ? (i === 1 ? 'NH₂–CH₂' : 'CH₂–NH₂') : 'CH(NH₂)');
      else g.push(fin ? (i === 1 ? 'OHC' : 'CHO') : 'CO');
    }
    return fila(g);
  }
  const menor = (n, p) => Math.min(p, n + 1 - p);
  // Cetona de n carbonos (n ≥ 3) con el C=O en p (2 ≤ p ≤ n − 1).
  const cetona = (n, p) => ({ s: cadena(n, p, 'co'), nom: n <= 4 ? `${RAIZ[n]}anona` : `${RAIZ[n]}an-${menor(n, p)}-ona` });
  const aldehido = n => ({ s: n === 1 ? 'H–CHO' : fila(['CH₃', ...Array(n - 2).fill('CH₂'), 'CHO']), nom: `${RAIZ[n]}anal` });
  const acido = n => ({ s: n === 1 ? 'H–COOH' : fila(['CH₃', ...Array(n - 2).fill('CH₂'), 'COOH']), nom: `ácido ${RAIZ[n]}anoico` });
  const nomAlcohol = (n, p) => (n <= 2 ? `${RAIZ[n]}anol` : `${RAIZ[n]}an-${menor(n, p)}-ol`);
  const nomAmina = (n, p) => (n <= 2 ? `${RAIZ[n]}anamina` : `${RAIZ[n]}an-${menor(n, p)}-amina`);
  const ester = (n, m) => ({ s: fila([...(n === 1 ? ['H'] : ['CH₃', ...Array(n - 2).fill('CH₂')]), 'COO', ...Array(m - 1).fill('CH₂'), 'CH₃']),
    nom: `${RAIZ[n]}anoato de ${RAIZ[m]}ilo` });
  const alcoholLargo = m => (m <= 2 ? nomAlcohol(m, 1) : `${RAIZ[m]}an-1-ol`);
  const molecular = (c, h, o = 0, n = 0) => `C${c > 1 ? sb(c) : ''}H${h > 1 ? sb(h) : ''}${n ? `N${n > 1 ? sb(n) : ''}` : ''}${o ? `O${o > 1 ? sb(o) : ''}` : ''}`;

  // ---------- Armado de un caso ----------
  const DOC = { FO1: 'documentado', FO2: 'documentado', FO3: 'documentado', FO4: 'documentado', HC3: 'documentado' };
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? 'docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md' : '' } : null);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion: [ecuacion] } : { tipo, texto });
  const caso = (o, tipo) => Object.assign({ clave: o.correcta }, o, { _datos: Object.assign({ tipo }, o._datos) });
  const mayus = x => x[0].toUpperCase() + x.slice(1);

  // ---------- Líneas de Datos (definiciones, valores y fórmulas) ----------
  const D = {
    oxigeno: 'Alcohol: OH en carbono de solo enlaces simples. Fenol: OH en anillo aromático. Éter: O entre dos carbonos, ninguno con C=O',
    anillos: 'C₆H₅– es un anillo de benceno. C₆H₁₁– es un anillo de seis carbonos con solo enlaces simples',
    clase: 'Clase: primario, secundario o terciario, según el carbono del OH toque uno, dos o tres carbonos',
    carbonilo: 'Aldehído: el carbono del C=O lleva H. Cetona: ese carbono está entre dos carbonos',
    cho: 'CHO: carbono con H y doble enlace al O. CO: carbono con doble enlace al O',
    raices: 'met 1, et 2, prop 3, but 4, pent 5, hex 6, hept 7, oct 8, non 9 carbonos',
    sufCarb: 'Aldehído: termina en ‑al. Cetona: termina en ‑ona, con el número del carbono del C=O',
    acido: 'En un ácido carboxílico, el C=O lleva un OH (COOH). En un éster, lleva un O unido a otro carbono',
    ester: 'Éster: primera palabra, del ácido, con ‑ato; segunda, «de» y el alcohol con ‑ilo',
    nitrogeno: 'Amina: N unido a C sin C=O. Amida: N unido al carbono de un C=O. Nitrilo: C≡N',
    claseN: 'Clase: primaria, secundaria o terciaria, según el N esté unido a uno, dos o tres carbonos',
    isomeros: 'Isómeros: misma fórmula molecular y distintas uniones entre átomos',
    tiposIso: 'De función: otro grupo. De posición: mismo grupo en otro carbono. De cadena: otra cadena de carbonos',
    valencias: 'Cada C forma cuatro enlaces; cada O, dos; cada N, tres; cada H, uno',
    nombres: 'La cadena principal lleva el grupo; se numera para darle el número menor. Sufijo de alcohol: ‑ol',
    sufijos: 'Sufijos: ‑ol alcohol, ‑al aldehído, ‑ona cetona, ‑oico ácido, ‑amina, ‑amida, ‑nitrilo',
    ramas: 'Ramas: CH₃ es metil y CH₂–CH₃ es etil. Llevan el número del carbono donde cuelgan',
    loc: 'El número va antes del sufijo, como en but-2-eno; se omite si solo cabe una posición',
  };
  // «fórmula → resultado» en una línea; si no cabe en el celular, queda solo el resultado (la fórmula ya está arriba).
  const fl = (a, b) => (a.length + b.length <= 32 ? `${a} → ${b}` : `Resultado: ${b}`);
  const FAM = { alcohol: 'Alcohol', fenol: 'Fenol', eter: 'Éter', aldehido: 'Aldehído', cetona: 'Cetona', acido: 'Ácido carboxílico', ester: 'Éster', amina: 'Amina', amida: 'Amida', nitrilo: 'Nitrilo' };
  const UN = { alcohol: 'un alcohol', fenol: 'un fenol', eter: 'un éter', aldehido: 'un aldehído', cetona: 'una cetona', acido: 'un ácido carboxílico', ester: 'un éster', amina: 'una amina', amida: 'una amida', nitrilo: 'un nitrilo' };

  // ---------- Idea 1 ----------
  const OXI = {
    ahoraTu: [['CH₃–CH₂–OH', 'alcohol'], ['CH₃–O–CH₃', 'eter'], ['C₆H₅–OH', 'fenol'], ['CH₃–CH(OH)–CH₃', 'alcohol'], ['CH₃–O–CH₂–CH₃', 'eter'], ['C₆H₁₁–OH', 'alcohol'], ['CH₃–CH₂–CH₂–OH', 'alcohol'],
      ['C₆H₅–O–CH₃', 'eter'], ['HO–C₆H₄–CH₃', 'fenol'], ['CH₃–CH₂–O–CH₂–CH₃', 'eter'], ['C₆H₅–CH₂–OH', 'alcohol'], ['HO–C₆H₄–CH₂–CH₂–CH₃', 'fenol']],
    resuelve: [['CH₃–OH', 'alcohol'], ['CH₃–CH₂–CH(OH)–CH₃', 'alcohol'], ['CH₃–CH₂–O–CH₂–CH₂–CH₃', 'eter'], ['HO–C₆H₄–CH₂–CH₃', 'fenol'], ['C₆H₅–O–CH₂–CH₃', 'eter']],
  };
  const PORQUE_O = { alcohol: 'El OH está en un carbono que solo tiene enlaces simples, fuera de un anillo aromático.', fenol: 'El OH está unido directamente a un carbono del anillo aromático.', eter: 'El O está entre dos carbonos, ninguno con C=O.' };
  function familiaOxigeno(rng, banco) {
    const [s, f] = rng.elegir(OXI[banco]);
    const si = { alcohol: 'Sería alcohol si el OH estuviera en un carbono de solo enlaces simples.', fenol: 'Sería fenol si el OH estuviera unido a un carbono de anillo aromático.',
      eter: 'Sería éter si el O estuviera entre dos carbonos, ninguno con C=O.' };
    const errores = Object.keys(si).filter(x => x !== f).map(x => err(x === 'eter' ? 'FO4' : 'QM-FENOL', FAM[x], si[x]))
      .concat([err('QM-O-ALCOHOL', 'Alcohol y éter a la vez', 'Hay un solo oxígeno en la molécula, así que forma un solo grupo: se decide por lo que tiene al lado.'),
        err('QM-FENOL', 'Alcohol y fenol a la vez', 'Un mismo OH es de una sola familia: depende de si su carbono es de un anillo aromático.')]);
    return caso({ correcta: FAM[f], errores, enunciado: [`Esta es la fórmula de un compuesto: ${s}.`], pregunta: ['¿A qué familia pertenece?'], datos: [D.oxigeno, D.anillos],
      solucion: [PORQUE_O[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)],
      pasos: [paso('pide', 'Piden la familia. Para eso hay que mirar a qué está unido el oxígeno.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'OH en carbono de solo simples: alcohol. OH en anillo aromático: fenol. O entre dos carbonos, ninguno con C=O: éter.'),
        paso('aplica', PORQUE_O[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)), paso('sentido', `Solo hay un oxígeno, así que la familia sale de él: es ${UN[f]}.`)],
      respuesta: FAM[f], _datos: { s, f, dibuja: s } }, 'familia-oxigeno');
  }
  const CLASE = {
    ahoraTu: [['CH₃–CH₂–OH', 1], ['CH₃–CH(OH)–CH₃', 2], ['CH₃–C(CH₃)(OH)–CH₃', 3], ['CH₃–CH₂–CH(OH)–CH₃', 2], ['CH₃–CH(CH₃)–CH₂–OH', 1], ['CH₃–CH₂–C(CH₃)(OH)–CH₃', 3], ['CH₃–CH₂–CH₂–OH', 1], ['CH₃–CH₂–CH(OH)–CH₂–CH₃', 2]],
    resuelve: [['CH₃–CH₂–CH₂–CH₂–OH', 1], ['CH₃–CH(OH)–CH₂–CH₂–CH₃', 2], ['CH₃–C(CH₃)(OH)–CH₂–CH₂–CH₃', 3]],
  };
  const NOM_CLASE = { 1: 'primario', 2: 'secundario', 3: 'terciario' };
  function claseAlcohol(rng, banco) {
    const [s, k] = rng.elegir(CLASE[banco]), t = c => `Alcohol ${NOM_CLASE[c]}`, cuantos = c => (c === 1 ? 'un carbono' : `${c === 2 ? 'dos' : 'tres'} carbonos`);
    const errores = [1, 2, 3].filter(c => c !== k).map(c => err('QM-CLASE', t(c), `Sería ${NOM_CLASE[c]} si el carbono del OH tocara ${cuantos(c)}. Toca ${cuantos(k)}.`));
    errores.push(err('FO4', 'No es un alcohol: es un éter', 'Un éter tiene el O entre dos carbonos, ninguno con C=O. Aquí hay un OH.'), err('QM-FENOL', 'No es un alcohol: es un fenol', 'Un fenol lleva el OH en un anillo aromático. Aquí no hay anillo.'));
    return caso({ correcta: t(k), errores, enunciado: [`Este alcohol es ${s}.`], pregunta: ['¿De qué clase es?'], datos: [D.clase, D.valencias],
      solucion: [`El carbono que lleva el OH está unido a ${cuantos(k)}: es ${NOM_CLASE[k]}.`, fl(`${s}`, `alcohol ${NOM_CLASE[k]}`)],
      pasos: [paso('pide', 'Piden la clase: primario, secundario o terciario.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Busco el carbono del OH y cuento sus carbonos vecinos: uno, dos o tres.'),
        paso('cuentas', `El carbono del OH toca ${cuantos(k)}.`, fl(`${s}`, `alcohol ${NOM_CLASE[k]}`)), paso('sentido', 'No cuento los OH ni los carbonos totales: solo los vecinos de ese carbono.')],
      respuesta: t(k), _datos: { s, k, dibuja: s } }, 'clase-alcohol');
  }
  const VARIOS_O = {
    ahoraTu: [['HO–CH₂–CH₂–O–CH₃', 1, 0, 1], ['HO–C₆H₄–CH₂–OH', 1, 1, 0], ['CH₃–O–CH₂–CH(OH)–CH₂–OH', 2, 0, 1], ['HO–C₆H₄–O–CH₃', 0, 1, 1], ['CH₃–O–CH₂–O–CH₃', 0, 0, 2], ['HO–CH₂–CH(OH)–CH₂–OH', 3, 0, 0], ['CH₃–O–C₆H₄–CH₂–OH', 1, 0, 1],
      ['CH₃–CH₂–O–CH₂–CH(OH)–CH₃', 1, 0, 1], ['HO–CH₂–CH₂–O–CH₂–CH₂–OH', 2, 0, 1], ['CH₃–O–CH₂–CH₂–CH₂–OH', 1, 0, 1]],
    resuelve: [['HO–CH₂–CH₂–OH', 2, 0, 0], ['CH₃–CH₂–O–CH₂–CH₂–OH', 1, 0, 1], ['HO–C₆H₄–O–CH₂–CH₃', 0, 1, 1], ['HO–C₆H₄–CH₂–CH₂–OH', 1, 1, 0]],
  };
  const triple = (a, b, c) => `alcohol: ${a} · fenol: ${b} · éter: ${c}`;
  function cuentaO(rng, banco) {
    const [s, a, f, e] = rng.elegir(VARIOS_O[banco]), t = triple(a, f, e);
    const errores = [f && err('QM-FENOL', triple(a + f, 0, e), 'Contaste como alcohol el OH que está unido al anillo aromático: ese es un fenol.'),
      a && err('QM-FENOL', triple(0, f + a, e), 'Contaste como fenol un OH que no está unido al anillo aromático: ese es un alcohol.'),
      e && err('QM-O-ALCOHOL', triple(a + e, f, 0), 'Contaste como alcohol un O que está entre dos carbonos, ninguno con C=O: ese es un éter.'),
      err('QM-ETER-OH', triple(a, f, e + a + f), 'Contaste cada OH también como éter. Un éter no tiene H en su O.'),
      err('QM-GRUPO', triple(f, a, e), 'Cambiaste alcohol y fenol: fenol es el OH del anillo aromático.'), err('QM-GRUPO', triple(a + 1, f, e), 'Contaste un grupo de más.'), err('QM-GRUPO', triple(a, f, e + 1), 'Contaste un éter de más.')];
    return caso({ correcta: t, errores, enunciado: [`Este compuesto tiene varios oxígenos: ${s}.`], pregunta: ['¿Cuántos grupos de cada tipo tiene?'], datos: [D.oxigeno, 'C₆H₄ es un anillo de benceno con dos grupos unidos'],
      solucion: [`Reviso cada O por separado: ${a} en alcohol, ${f} en fenol y ${e} en éter.`, t],
      pasos: [paso('pide', 'Piden contar, por separado, los alcoholes, fenoles y éteres.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Cada oxígeno se mira con sus dos vecinos, uno por uno.'),
        paso('cuentas', 'Separo los O con H de los O entre carbonos; en los OH, miro si el carbono es del anillo.', t), paso('sentido', `La suma de los tres coincide con el número de oxígenos: ${a + f + e}.`)],
      respuesta: t, _datos: { s, a, f, e, dibuja: s } }, 'cuenta-o');
  }

  // ---------- Idea 2 ----------
  const CARB = {
    ahoraTu: [['CH₃–CHO', 'aldehido'], ['CH₃–CO–CH₃', 'cetona'], ['CH₃–CH₂–CH₂–CHO', 'aldehido'], ['CH₃–CO–CH₂–CH₃', 'cetona'], ['CH₃–CH₂–CO–CH₂–CH₃', 'cetona'], ['H–CHO', 'aldehido'], ['C₆H₅–CHO', 'aldehido'], ['CH₃–CH(CH₃)–CHO', 'aldehido'], ['CH₃–CO–CH(CH₃)–CH₃', 'cetona']],
    resuelve: [['CH₃–CH₂–CHO', 'aldehido'], ['CH₃–CO–CH₂–CH₂–CH₃', 'cetona'], ['C₆H₅–CO–CH₃', 'cetona'], ['CH₃–CH₂–CH₂–CH₂–CHO', 'aldehido']],
  };
  function cualCarbonilo(rng, banco) {
    const [s, f] = rng.elegir(CARB[banco]), por = f === 'aldehido' ? 'El carbono del C=O lleva un H: está al final de la cadena.' : 'El carbono del C=O está entre dos carbonos.';
    const si = { aldehido: 'Sería aldehído si el carbono del C=O llevara un H: se escribe CHO.', cetona: 'Sería cetona si el carbono del C=O estuviera entre dos carbonos.', alcohol: 'Sería alcohol con un OH y enlace simple. Aquí el enlace con el O es doble.', eter: 'Sería éter si el O estuviera entre dos carbonos, ninguno con C=O.' };
    const errores = Object.keys(si).filter(x => x !== f).map(x => err(x === 'alcohol' ? 'QM-O-ALCOHOL' : 'QM-CARBONILO', FAM[x], si[x]));
    return caso({ correcta: FAM[f], errores, enunciado: [`Un compuesto tiene la fórmula ${s}.`], pregunta: ['¿A qué familia pertenece?'], datos: [D.carbonilo, D.cho],
      solucion: [por, fl(`${s}`, `${FAM[f].toLowerCase()}`)],
      pasos: [paso('pide', 'Piden la familia de una molécula con un doble enlace al oxígeno.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Miro el carbono del C=O: con H es aldehído; entre dos carbonos, cetona.'),
        paso('aplica', por, fl(`${s}`, `${FAM[f].toLowerCase()}`)), paso('sentido', `Es ${UN[f]}: el grupo CHO va siempre al final y el CO, en medio.`)],
      respuesta: FAM[f], _datos: { s, f, dibuja: s } }, 'cual-carbonilo');
  }
  const PEDIR = { ahoraTu: [[5, 1], [4, 2], [5, 2], [4, 1], [5, 3], [6, 2], [3, 1], [3, 2], [6, 1]], resuelve: [[6, 3], [7, 1], [7, 4]] };
  const carb = (n, p) => (p === 1 ? aldehido(n) : cetona(n, p));
  function formulaDeNombre(rng, banco) {
    const [n, p] = rng.elegir(PEDIR[banco]), bien = carb(n, p), t = x => x;
    const errores = [p === 1 ? n >= 3 && err('QM-CARBONILO', cetona(n, 2).s, 'Ahí el C=O está en medio: es una cetona, con sufijo ‑ona.') : err('QM-CARBONILO', aldehido(n).s, 'Ahí el C=O está en el extremo: es un aldehído, con sufijo ‑al.'),
      p > 1 && n >= 5 && menor(n, p === 2 ? 3 : 2) !== menor(n, p) && err('QM-LOCANTE', cetona(n, p === 2 ? 3 : 2).s, 'El C=O está en otro carbono: no es el que dice el nombre.'),
      err('QM-CONTEO', carb(n + 1, p).s, `Esa fórmula tiene ${n + 1} carbonos, uno más de los que pide la raíz.`),
      err('QM-CONTEO', n > 3 && p <= n - 2 ? carb(n - 1, p).s : carb(n + 2, p).s, 'El número de carbonos de esa fórmula no es el que pide la raíz.'),
      err('QM-SUFIJO', cadena(n, Math.min(p, n), 'oh'), 'Ese compuesto tiene un OH: es un alcohol, con sufijo ‑ol.')];
    return caso({ correcta: t(bien.s), errores, enunciado: [`Se quiere escribir la semidesarrollada de ${bien.nom}.`], pregunta: ['¿Cuál es?'], datos: [D.raices, D.sufCarb, D.cho],
      solucion: [`La raíz pide ${n} carbonos; el sufijo y el número, dónde está el C=O.`, bien.s],
      pasos: [paso('pide', `Piden la fórmula de ${bien.nom}.`), paso('datos', `${mayus(bien.nom)}: raíz «${RAIZ[n]}», ${n} carbonos.`), paso('regla', 'El sufijo dice la familia; el número, el carbono del C=O.'),
        paso('aplica', p === 1 ? 'Es un aldehído: el C=O va al final, como CHO.' : `Es una cetona con el C=O en el carbono ${p}.`, bien.s), paso('sentido', 'Cuento los carbonos de la fórmula y coinciden con la raíz.')],
      respuesta: t(bien.s), _datos: { n, p, nom: bien.nom } }, 'formula-de-nombre');
  }
  const MOLEC = { ahoraTu: [[3, 1], [4, 2], [5, 1], [5, 2], [6, 3], [2, 1], [7, 1]], resuelve: [[6, 1], [8, 1], [7, 2]] };
  function molecularCarbonilo(rng, banco) {
    const [n, p] = rng.elegir(MOLEC[banco]), x = carb(n, p), bien = molecular(n, 2 * n, 1);
    const errores = [err('QM-H-CARBONILO', molecular(n, 2 * n + 2, 1), 'Contaste como si el enlace con el O fuera simple. El C=O quita dos H.'), err('QM-H-CARBONILO', molecular(n, 2 * n - 2, 1), 'Quitaste cuatro H: el C=O quita solo dos.'),
      n > 1 && err('QM-CONTEO', molecular(n - 1, 2 * n - 2, 1), 'No contaste el carbono del C=O: también es de la cadena.'), err('QM-OXIGENO', molecular(n, 2 * n, 2), 'Contaste dos oxígenos. El grupo tiene uno.'), err('QM-CONTEO', molecular(n + 1, 2 * n + 2, 1), `Pusiste un carbono de más: la raíz dice ${n}.`)];
    return caso({ correcta: bien, errores, enunciado: [`Se trata de ${x.nom}.`], pregunta: ['¿Cuál es su fórmula molecular?'], datos: [D.raices, D.sufCarb, D.valencias],
      solucion: [`Son ${n} carbonos; con solo enlaces simples llevarían ${2 * n + 2} H y el C=O quita 2.`, `2 · ${n} + 2 − 2 = ${2 * n}   →   ${bien}`],
      pasos: [paso('pide', `Piden la fórmula molecular de ${x.nom}.`), paso('datos', `La raíz es «${RAIZ[n]}»: ${n} carbonos, con un C=O.`, x.s), paso('regla', 'Una cadena de n carbonos con solo enlaces simples lleva 2n + 2 H. Resto 2 H por el doble enlace con el O.'),
        paso('cuentas', `Reemplazo n por ${n} y pongo un oxígeno.`, `2 · ${n} + 2 − 2 = ${2 * n}   →   ${bien}`), paso('sentido', 'Sumo los H de la semidesarrollada y me da lo mismo.')],
      respuesta: bien, _datos: { n, p, s: x.s } }, 'molecular-carbonilo');
  }

  // ---------- Idea 3 ----------
  const AE = {
    ahoraTu: [['CH₃–COOH', 'acido'], ['CH₃–COO–CH₃', 'ester'], ['CH₃–CH₂–COOH', 'acido'], ['H–COO–CH₂–CH₃', 'ester'], ['CH₃–CH₂–CH₂–COOH', 'acido'], ['CH₃–CH₂–COO–CH₃', 'ester'], ['H–COOH', 'acido'], ['C₆H₅–COOH', 'acido'], ['C₆H₅–COO–CH₃', 'ester'], ['CH₃–CO–CH₃', 'cetona']],
    resuelve: [['CH₃–COO–CH₂–CH₃', 'ester'], ['CH₃–CH₂–CH₂–CH₂–COOH', 'acido'], ['H–COO–CH₃', 'ester'], ['CH₃–CH(CH₃)–COOH', 'acido']],
  };
  const PORQUE_AE = { acido: 'El carbono del C=O lleva un OH: grupo COOH.', ester: 'El carbono del C=O tiene un O que sigue a otro carbono.', cetona: 'El carbono del C=O solo toca carbonos.' };
  function acidoOEster(rng, banco) {
    const [s, f] = rng.elegir(AE[banco]);
    const si = { acido: 'Sería ácido si el O de al lado del C=O llevara un H: COOH.', ester: 'Sería éster si ese O siguiera a otro carbono: COO–C.', aldehido: 'Sería aldehído si el carbono del C=O llevara un H y no tuviera otro O.',
      cetona: 'Sería cetona si el carbono del C=O solo tocara carbonos.', alcohol: 'Sería alcohol con un OH y sin C=O en ese carbono.', eter: 'Sería éter con el O entre dos carbonos, ninguno con C=O.' };
    const errores = Object.keys(si).filter(x => x !== f).map(x => err(x === 'alcohol' || x === 'eter' ? 'QM-FRAGMENTO' : 'QM-ACIDO-ESTER', FAM[x], si[x]));
    return caso({ correcta: FAM[f], errores, enunciado: [`Una etiqueta de laboratorio muestra ${s}.`], pregunta: ['¿A qué familia pertenece ese compuesto?'], datos: [D.acido, D.carbonilo],
      solucion: [PORQUE_AE[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)],
      pasos: [paso('pide', 'Piden la familia: mirar qué está unido al carbono del C=O.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'OH en el mismo carbono: ácido. O que sigue a otro carbono: éster.'),
        paso('aplica', PORQUE_AE[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)), paso('sentido', `El grupo se mira entero: el C=O y lo que lleva al lado forman una sola función, así que es ${UN[f]}.`)],
      respuesta: FAM[f], _datos: { s, f, dibuja: s } }, 'acido-o-ester');
  }
  const PARES_E = {
    ahoraTu: [[1, 1], [2, 1], [3, 1], [1, 2], [2, 3], [3, 2], [4, 1], [1, 3], [3, 3], [4, 2]],
    resuelve: [[2, 2], [5, 1], [4, 3], [1, 4]],
  };
  function nombreEster(rng, banco) {
    const [n, m] = rng.elegir(PARES_E[banco]), x = ester(n, m), ac = acido(n).nom, al = alcoholLargo(m), t = x.nom;
    const errores = [n !== m && err('QM-ESTER-NOMBRE', ester(m, n).nom, 'Cambiaste los papeles: la primera palabra sale del ácido y la segunda, del alcohol.'),
      err('QM-ESTER-NOMBRE', `${RAIZ[n]}anoato de ${al}`, 'El alcohol entra como grupo: se nombra con ‑ilo, no con su nombre de alcohol.'),
      err('QM-ESTER-NOMBRE', `${RAIZ[n]}anoico de ${RAIZ[m]}ilo`, 'En el éster, el nombre del ácido cambia «‑oico» por «‑oato».'),
      err('QM-CONTEO', ester(n + 1, m).nom, `La parte del ácido tiene ${n} ${n === 1 ? 'carbono' : 'carbonos'}, contando el del C=O, no ${n + 1}.`),
      err('QM-CONTEO', ester(n, m + 1).nom, `El alcohol tiene ${m} ${m === 1 ? 'carbono' : 'carbonos'}, no ${m + 1}.`)];
    return caso({ correcta: t, errores, enunciado: [`El ${ac} reacciona con ${al} en medio ácido y se forma un éster.`], pregunta: ['¿Cómo se llama el éster?'], datos: [D.ester, D.raices],
      solucion: [`El ácido da «${RAIZ[n]}anoato» y el alcohol, «de ${RAIZ[m]}ilo». Además sale agua.`, fl(`${acido(n).s} + ${al}`, `${t} + H₂O`)],
      pasos: [paso('pide', `Piden el nombre del éster de ${ac} y ${al}.`), paso('datos', `El ácido tiene ${n} ${n === 1 ? 'carbono' : 'carbonos'} y el alcohol, ${m}.`), paso('regla', 'Primera palabra: el ácido con ‑ato. Segunda: «de» y el alcohol con ‑ilo.'),
        paso('aplica', 'Se juntan en ese orden; el agua que sale no entra en el nombre.', fl(`${acido(n).s} + ${al}`, `${t} + H₂O`)), paso('sentido', `El éster queda con ${n + m} carbonos: la suma de los dos.`)],
      respuesta: t, _datos: { n, m, s: x.s } }, 'nombre-ester');
  }
  const PARTES = { ahoraTu: [[3, 1], [2, 1], [1, 2], [2, 3], [3, 2], [4, 1], [1, 3], [4, 2]], resuelve: [[2, 2], [5, 1], [3, 4], [4, 3]] };
  function partesEster(rng, banco) {
    const [n, m] = rng.elegir(PARTES[banco]), x = ester(n, m), t = (a, b) => `${acido(a).nom} y ${alcoholLargo(b)}`;
    const errores = [n !== m && err('QM-ESTER-NOMBRE', t(m, n), 'Cambiaste los papeles: el carbono del C=O es del ácido, y lo que sigue al O es del alcohol.'),
      n > 1 && err('QM-CONTEO', t(n - 1, m), 'No contaste el carbono del C=O: ese carbono es del ácido.'),
      err('QM-CONTEO', t(n + 1, m), 'La parte del ácido tiene menos carbonos: el que sigue al O es del alcohol.'),
      err('QM-CONTEO', t(n, m + 1), 'La parte del alcohol empieza después del O y tiene menos carbonos.'),
      err('QM-CONTEO', t(n + m, 1), 'Juntaste todos los carbonos en el ácido; el O del medio separa las dos partes.')];
    return caso({ correcta: t(n, m), errores, enunciado: [`Un éster tiene la fórmula ${x.s}.`], pregunta: ['¿De qué ácido y de qué alcohol se obtiene?'], datos: [D.ester, D.raices, D.acido],
      solucion: [`Corto en el O: el lado del C=O es del ácido (${n} C) y el otro, del alcohol (${m} C).`, fl(`${x.s}`, `${t(n, m)}`)],
      pasos: [paso('pide', 'Piden las dos sustancias de las que salió el éster.'), paso('datos', `La fórmula es ${x.s}.`), paso('regla', 'El carbono del C=O y los que están con él vienen del ácido; lo que sigue al O, del alcohol.'),
        paso('aplica', `A un lado quedan ${n} carbonos y al otro, ${m}.`, fl(`${x.s}`, `${t(n, m)}`)), paso('sentido', 'Si junto los dos nombres como éster, vuelvo a la fórmula.')],
      respuesta: t(n, m), _datos: { n, m, s: x.s } }, 'partes-ester');
  }

  // ---------- Idea 4 ----------
  const NIT = {
    ahoraTu: [['CH₃–NH₂', 'amina'], ['CH₃–CH₂–NH₂', 'amina'], ['CH₃–NH–CH₃', 'amina'], ['C₆H₅–NH₂', 'amina'], ['CH₃–CONH₂', 'amida'], ['CH₃–CH₂–CONH₂', 'amida'], ['CH₃–CONH–CH₃', 'amida'], ['CH₃–C≡N', 'nitrilo'], ['CH₃–CH₂–C≡N', 'nitrilo'], ['H–CONH₂', 'amida']],
    resuelve: [['CH₃–CH₂–CH₂–NH₂', 'amina'], ['CH₃–CH₂–CH₂–CONH₂', 'amida'], ['CH₃–CH₂–CH₂–C≡N', 'nitrilo'], ['CH₃–CH₂–NH–CH₂–CH₃', 'amina'], ['C₆H₅–CONH₂', 'amida']],
  };
  const PORQUE_N = { amina: 'El N está unido a carbonos que no llevan C=O.', amida: 'El N está unido al carbono de un C=O.', nitrilo: 'El N tiene triple enlace con su carbono: C≡N.' };
  function familiaNitrogeno(rng, banco) {
    const [s, f] = rng.elegir(NIT[banco]);
    const si = { amina: 'Sería amina si el carbono vecino del N no tuviera C=O ni triple enlace.', amida: 'Sería amida si el carbono vecino del N tuviera un C=O.', nitrilo: 'Sería nitrilo si el N tuviera triple enlace con su carbono.',
      cetona: 'Sería cetona si el C=O estuviera entre dos carbonos y no hubiera N.', aldehido: 'Sería aldehído si el carbono del C=O llevara un H y no hubiera N.' };
    const errores = Object.keys(si).filter(x => x !== f).map(x => err('QM-N-AMINA', FAM[x], si[x]));
    return caso({ correcta: FAM[f], errores, enunciado: [`Un compuesto con nitrógeno es ${s}.`], pregunta: ['¿A qué familia pertenece?'], datos: [D.nitrogeno, D.cho],
      solucion: [PORQUE_N[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)],
      pasos: [paso('pide', 'Piden la familia del compuesto nitrogenado.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Miro el carbono vecino del N: triple enlace, C=O o nada de eso.'),
        paso('aplica', PORQUE_N[f], fl(`${s}`, `${FAM[f].toLowerCase()}`)), paso('sentido', `Un NH₂ solo no decide: es ${UN[f]} por lo que tiene su carbono.`)],
      respuesta: FAM[f], _datos: { s, f, dibuja: s } }, 'familia-nitrogeno');
  }
  const AMINAS = {
    ahoraTu: [['CH₃–NH₂', 1], ['CH₃–NH–CH₃', 2], ['CH₃–N(CH₃)–CH₃', 3], ['CH₃–CH₂–NH₂', 1], ['CH₃–NH–CH₂–CH₃', 2], ['CH₃–CH₂–N(CH₃)–CH₂–CH₃', 3], ['CH₃–CH(NH₂)–CH₃', 1], ['CH₃–C(CH₃)(NH₂)–CH₃', 1]],
    resuelve: [['CH₃–CH₂–CH₂–NH₂', 1], ['CH₃–CH₂–NH–CH₂–CH₃', 2], ['CH₃–CH₂–CH₂–N(CH₃)–CH₃', 3], ['CH₃–CH₂–CH(NH₂)–CH₃', 1]],
  };
  function claseAmina(rng, banco) {
    const [s, k] = rng.elegir(AMINAS[banco]), t = c => `Amina ${NOM_CLASE[c].replace(/o$/, 'a')}`, cuantos = c => (c === 1 ? 'un carbono' : `${c === 2 ? 'dos' : 'tres'} carbonos`);
    const errores = [1, 2, 3].filter(c => c !== k).map(c => err('QM-CLASE', t(c), `Sería ${t(c).split(' ')[1]} si el N estuviera unido a ${cuantos(c)}. Está unido a ${cuantos(k)}.`));
    errores.push(err('QM-N-AMINA', 'No es una amina: es una amida', 'Una amida tiene un C=O junto al N. Aquí no hay ningún C=O.'), err('QM-N-AMINA', 'No es una amina: es un nitrilo', 'Un nitrilo tiene un triple enlace C≡N. Aquí no hay.'));
    return caso({ correcta: t(k), errores, enunciado: [`Una amina tiene la fórmula ${s}.`], pregunta: ['¿De qué clase es?'], datos: [D.claseN, D.valencias],
      solucion: [`El N está unido a ${cuantos(k)}, así que es ${t(k).split(' ')[1]}.`, fl(`${s}`, `${t(k).toLowerCase()}`)],
      pasos: [paso('pide', 'Piden la clase: primaria, secundaria o terciaria.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Cuento los carbonos unidos al N, no los carbonos de la cadena.'),
        paso('cuentas', `El N toca ${cuantos(k)}.`, fl(`${s}`, `${t(k).toLowerCase()}`)), paso('sentido', 'El NH₂ en un carbono del medio sigue siendo de una amina primaria: el N toca un solo carbono.')],
      respuesta: t(k), _datos: { s, k, dibuja: s } }, 'clase-amina');
  }
  const VARIOS_N = {
    ahoraTu: [['NH₂–CH₂–CONH₂', 1, 1, 0], ['NH₂–CH₂–C≡N', 1, 0, 1], ['NH₂–CO–CH₂–CH₂–C≡N', 0, 1, 1], ['NH₂–CH₂–CH₂–NH₂', 2, 0, 0], ['NH₂–CO–CH₂–NH–CH₃', 1, 1, 0], ['N≡C–CH₂–CONH–CH₃', 0, 1, 1],
      ['CH₃–NH–CH₂–CONH₂', 1, 1, 0], ['NH₂–CH₂–CH₂–C≡N', 1, 0, 1], ['CH₃–CONH–CH₂–C≡N', 0, 1, 1]],
    resuelve: [['NH₂–CH₂–CH₂–CONH₂', 1, 1, 0], ['CH₃–NH–CH₂–C≡N', 1, 0, 1], ['NH₂–CO–CH₂–CO–NH₂', 0, 2, 0], ['CH₃–CH(NH₂)–CONH₂', 1, 1, 0]],
  };
  const tripleN = (a, b, c) => `amina: ${a} · amida: ${b} · nitrilo: ${c}`;
  function cuentaN(rng, banco) {
    const [s, a, d, c] = rng.elegir(VARIOS_N[banco]), t = tripleN(a, d, c);
    const errores = [d && err('QM-N-AMINA', tripleN(a + d, 0, c), 'Contaste como amina el N que está unido a un C=O: ese es de una amida.'),
      a && err('QM-N-AMINA', tripleN(0, d + a, c), 'Contaste como amida un N sin C=O al lado: ese es de una amina.'),
      c && err('QM-N-AMINA', tripleN(a + c, d, 0), 'Contaste el N del triple enlace como amina: es un nitrilo.'),
      err('QM-N-AMINA', tripleN(d, a, c), 'Cambiaste amina y amida: la amida es la del C=O.'), err('QM-GRUPO', tripleN(a, d, c + 1), 'Contaste un nitrilo de más: el triple es solo C≡N.'), err('QM-GRUPO', tripleN(a + 1, d, c), 'Contaste un grupo de más.')];
    return caso({ correcta: t, errores, enunciado: [`Un compuesto con varios nitrógenos es ${s}.`], pregunta: ['¿Cuántos grupos de cada tipo tiene?'], datos: [D.nitrogeno, D.cho],
      solucion: [`Reviso cada N por separado: ${a} de amina, ${d} de amida y ${c} de nitrilo.`, t],
      pasos: [paso('pide', 'Piden contar, por separado, aminas, amidas y nitrilos.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'Para cada N, miro su carbono vecino: C=O, triple enlace o ninguno.'),
        paso('cuentas', 'Voy N por N, de izquierda a derecha.', t), paso('sentido', `La suma de los tres coincide con el número de nitrógenos: ${a + d + c}.`)],
      respuesta: t, _datos: { s, a, d, c, dibuja: s } }, 'cuenta-n');
  }

  // ---------- Idea 5 ----------
  const par = (a, b) => `${a}  y  ${b}`;
  const FUNC = {
    ahoraTu: [['CH₃–CH₂–OH', 'CH₃–O–CH₃'], ['CH₃–CH₂–CHO', 'CH₃–CO–CH₃'], ['CH₃–CH₂–COOH', 'CH₃–COO–CH₃'], ['CH₃–CH₂–CH₂–OH', 'CH₃–O–CH₂–CH₃'], ['CH₃–CH₂–CH₂–CHO', 'CH₃–CO–CH₂–CH₃'], ['CH₃–COOH', 'H–COO–CH₃'],
      ['CH₃–CH(CH₃)–CHO', 'CH₃–CO–CH₂–CH₃'], ['CH₃–CH(OH)–CH₃', 'CH₃–O–CH₂–CH₃'], ['CH₃–CH₂–COOH', 'H–COO–CH₂–CH₃'], ['CH₃–CH(CH₃)–COOH', 'CH₃–CH₂–COO–CH₃']],
    resuelve: [['CH₃–CH₂–CH₂–CH₂–OH', 'CH₃–CH₂–O–CH₂–CH₃'], ['CH₃–CH₂–CH₂–COOH', 'CH₃–CH₂–COO–CH₃'], ['CH₃–CH₂–CH₂–CH₂–CHO', 'CH₃–CO–CH₂–CH₂–CH₃']],
  };
  const POS = [['CH₃–CH₂–CH₂–OH', 'CH₃–CH(OH)–CH₃'], ['CH₃–CO–CH₂–CH₂–CH₃', 'CH₃–CH₂–CO–CH₂–CH₃'], ['CH₃–CH₂–CH₂–NH₂', 'CH₃–CH(NH₂)–CH₃'], ['CH₃–CH₂–CH₂–CH₂–OH', 'CH₃–CH₂–CH(OH)–CH₃']];
  const CAD = [['CH₃–CH₂–CH₂–CH₂–OH', 'CH₃–CH(CH₃)–CH₂–OH'], ['CH₃–CH₂–CH₂–CHO', 'CH₃–CH(CH₃)–CHO'], ['CH₃–CH₂–CH₂–COOH', 'CH₃–CH(CH₃)–COOH']];
  const NOISO = [['CH₃–CH₂–OH', 'CH₃–CHO'], ['CH₃–CH₂–CH₂–OH', 'CH₃–CH₂–CHO'], ['CH₃–COOH', 'CH₃–CH₂–OH'], ['CH₃–CO–CH₃', 'CH₃–CH(OH)–CH₃'], ['CH₃–CH₂–COOH', 'CH₃–COOH'], ['CH₃–O–CH₃', 'CH₃–CHO']];
  function parIsomeros(rng, banco) {
    const [a, b] = rng.elegir(FUNC[banco]), t = par(a, b);
    const otros = [...rng.barajar(POS).slice(0, 2).map(x => err('QM-ISO-POSICION', par(...x), 'Son isómeros, pero con el mismo grupo en otro carbono: de posición.')), ...rng.barajar(CAD).slice(0, 1).map(x => err('QM-ISO-POSICION', par(...x), 'Son isómeros de cadena: mismo grupo y distinta cadena de carbonos.')), ...rng.barajar(NOISO).slice(0, 3).map(x => err('FO3', par(...x), 'No tienen la misma fórmula molecular: no son isómeros.'))];
    return caso({ correcta: t, errores: otros, enunciado: ['Se comparan cuatro pares de compuestos.'], pregunta: ['¿Cuál par es de isómeros de función?'], datos: [D.isomeros, D.tiposIso],
      solucion: ['En ese par los átomos son los mismos y los grupos funcionales, distintos.', t],
      pasos: [paso('pide', 'Piden el par con igual fórmula molecular y distinta función.'), paso('datos', 'Hay que contar los átomos de los dos compuestos de cada par.'), paso('regla', 'Primero la fórmula molecular; si coincide, se comparan los grupos.'),
        paso('aplica', 'Solo un par tiene los mismos átomos y grupos distintos.', t), paso('sentido', 'En los otros, el grupo es el mismo o la fórmula cambia.')],
      respuesta: t, _datos: { a, b } }, 'par-isomeros');
  }
  const TIPOS_ISO = { función: 'Isómeros de función', posición: 'Isómeros de posición', cadena: 'Isómeros de cadena', no: 'No son isómeros', misma: 'Son el mismo compuesto' };
  function tipoIsomeria(rng, banco) {
    const L = banco === 'resuelve' ? { función: FUNC.resuelve, posición: [['CH₃–CH₂–CH₂–CH₂–NH₂', 'CH₃–CH₂–CH(NH₂)–CH₃']], cadena: [['CH₃–CH₂–CH₂–CH₂–COOH', 'CH₃–CH(CH₃)–CH₂–COOH']], no: [['CH₃–CH₂–CH₂–COOH', 'CH₃–CH₂–CH₂–OH']] }
      : { función: FUNC.ahoraTu, posición: POS, cadena: CAD, no: NOISO };
    const q = rng.elegir(Object.keys(L)), [a, b] = rng.elegir(L[q]), t = TIPOS_ISO[q];
    const si = { función: 'Serían de función si tuvieran la misma fórmula y distinto grupo funcional.', posición: 'Serían de posición con el mismo grupo en otro carbono y la misma cadena.', cadena: 'Serían de cadena con el mismo grupo y la cadena de carbonos armada de otra forma.', no: 'Si la fórmula molecular coincide, sí son isómeros.', misma: 'Serían el mismo compuesto si solo cambiara la forma de dibujarlo, con las mismas uniones.' };
    const errores = Object.keys(TIPOS_ISO).filter(x => x !== q).map(x => err(x === 'no' ? 'FO3' : 'QM-ISO-POSICION', TIPOS_ISO[x], si[x]));
    return caso({ correcta: t, errores, enunciado: [`Los compuestos son ${a} y ${b}.`], pregunta: ['¿Qué relación hay entre ellos?'], datos: [D.isomeros, D.tiposIso],
      solucion: [q === 'no' ? 'Sus fórmulas moleculares no coinciden.' : 'Tienen la misma fórmula molecular y uniones distintas.', fl(`${a}  y  ${b}`, `${t.toLowerCase()}`)],
      pasos: [paso('pide', 'Piden qué tipo de relación hay entre las dos.'), paso('datos', `Compuestos: ${a} y ${b}.`), paso('regla', 'Primero cuento los átomos; después comparo el grupo, su carbono y la cadena.'),
        paso('aplica', q === 'no' ? 'El conteo de átomos no coincide.' : 'El conteo coincide; cambia lo que dice la respuesta.', fl(`${a}  y  ${b}`, `${t.toLowerCase()}`)), paso('sentido', `Por eso la relación es: ${t.toLowerCase()}.`)],
      respuesta: t, _datos: { a, b, q } }, 'tipo-isomeria');
  }
  const DE = {
    ahoraTu: [['CH₃–CH₂–OH', 'CH₃–O–CH₃'], ['CH₃–CO–CH₃', 'CH₃–CH₂–CHO'], ['CH₃–COO–CH₃', 'CH₃–CH₂–COOH'], ['CH₃–O–CH₂–CH₃', 'CH₃–CH(OH)–CH₃'], ['CH₃–CH₂–CH₂–CHO', 'CH₃–CO–CH₂–CH₃'], ['H–COO–CH₃', 'CH₃–COOH'],
      ['CH₃–CH₂–CHO', 'CH₃–CO–CH₃'], ['CH₃–COOH', 'H–COO–CH₃'], ['CH₃–CH₂–COOH', 'CH₃–COO–CH₃'], ['CH₃–CH(OH)–CH₃', 'CH₃–O–CH₂–CH₃']],
    resuelve: [['CH₃–CH₂–O–CH₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–OH'], ['CH₃–CH₂–COO–CH₃', 'CH₃–CH₂–CH₂–COOH'], ['CH₃–CO–CH₂–CH₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–CHO']],
  };
  // Distractores de cada X: mismo grupo (posición o cadena) u otro número de átomos.
  const OTROS = {
    'CH₃–CH₂–OH': ['CH₃–OH', 'CH₃–CHO', 'CH₃–COOH', 'CH₃–CH₂–CH₂–OH'],
    'CH₃–CO–CH₃': ['CH₃–CHO', 'CH₃–CH(OH)–CH₃', 'CH₃–CO–CH₂–CH₃', 'CH₃–CH₂–COOH'],
    'CH₃–COO–CH₃': ['CH₃–COOH', 'CH₃–CH₂–CHO', 'CH₃–CH₂–CH₂–COOH', 'CH₃–O–CH₂–CH₃'],
    'CH₃–O–CH₂–CH₃': ['CH₃–O–CH₃', 'CH₃–CH₂–CHO', 'CH₃–CO–CH₃', 'CH₃–CH₂–CH₂–CH₂–OH'],
    'CH₃–CH₂–CH₂–CHO': ['CH₃–CH(CH₃)–CHO', 'CH₃–CH₂–CHO', 'CH₃–CH₂–CH₂–CH₂–OH', 'CH₃–CH₂–CH₂–COOH'],
    'H–COO–CH₃': ['H–COOH', 'CH₃–CH₂–OH', 'CH₃–CHO', 'CH₃–CH₂–COOH'],
    'CH₃–CH₂–CHO': ['CH₃–CHO', 'CH₃–CH₂–CH₂–CHO', 'CH₃–CH₂–CH₂–OH', 'CH₃–CH₂–COOH'],
    'CH₃–COOH': ['H–COOH', 'CH₃–CH₂–COOH', 'CH₃–CHO', 'CH₃–CH₂–OH'],
    'CH₃–CH₂–COOH': ['CH₃–COOH', 'CH₃–CH₂–CHO', 'CH₃–CH₂–CH₂–COOH', 'CH₃–CH₂–CH₂–OH'],
    'CH₃–CH(OH)–CH₃': ['CH₃–CH₂–CH₂–OH', 'CH₃–CO–CH₃', 'CH₃–O–CH₃', 'CH₃–CH₂–OH'],
    'CH₃–CH₂–O–CH₂–CH₃': ['CH₃–O–CH₂–CH₂–CH₃', 'CH₃–CH₂–CH₂–CHO', 'CH₃–CO–CH₂–CH₃', 'CH₃–CH₂–CH₂–OH'],
    'CH₃–CH₂–COO–CH₃': ['CH₃–COO–CH₂–CH₃', 'CH₃–CH₂–COOH', 'CH₃–CH₂–CH₂–CHO', 'CH₃–CH₂–O–CH₂–CH₃'],
    'CH₃–CO–CH₂–CH₂–CH₃': ['CH₃–CH₂–CO–CH₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–CH₂–OH', 'CH₃–CO–CH₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–COOH'],
  };
  const atomos = s => { const c = { C: 0, H: 0, O: 0, N: 0 }; const { n, e } = dibujo(s);
    for (const a of n) for (const [, el, d] of a.t.matchAll(/([CHON])([₀-₉]*)/g)) c[el] += d ? +[...d].map(x => SUB.indexOf(x)).join('') : 1; return c; };
  const molDe = s => { const c = atomos(s); return molecular(c.C, c.H, c.O, c.N); };
  const familiaSimple = s => (/COOH/.test(s) ? 'acido' : /COO/.test(s) ? 'ester' : /CHO/.test(s) ? 'aldehido' : /CO/.test(s) ? 'cetona' : /OH|HO/.test(s) ? 'alcohol' : 'eter');
  function isomeroDe(rng, banco) {
    const [x, y] = rng.elegir(DE[banco]), meta = molDe(x);
    const errores = OTROS[x].map(z => err(molDe(z) === meta ? 'QM-ISO-POSICION' : 'FO3', z, molDe(z) === meta ? `Es ${molDe(z)}, pero con el mismo grupo: no es de función.` : `Tiene ${molDe(z)}, no ${meta}: no es isómero.`));
    return caso({ correcta: y, errores, enunciado: [`Se busca un isómero de función de ${x}.`], pregunta: ['¿Cuál es?'], datos: [D.isomeros, D.tiposIso],
      solucion: [`Los dos son ${meta}; uno es ${UN[familiaSimple(x)]} y el otro, ${UN[familiaSimple(y)]}.`, `${x}  y  ${y}: ${meta}`],
      pasos: [paso('pide', `Piden otro compuesto ${meta} con un grupo funcional distinto al de ${x}.`), paso('datos', `${x} tiene la fórmula molecular ${meta}.`), paso('regla', 'Descarto los que cambian el conteo de átomos y los que repiten el grupo.'),
        paso('aplica', `El que queda es ${UN[familiaSimple(y)]} con los mismos átomos.`, `${x}  y  ${y}: ${meta}`), paso('sentido', 'Misma fórmula y otro grupo: isómeros de función.')],
      respuesta: y, _datos: { x, y, meta } }, 'isomero-de');
  }

  // ---------- Idea 6 ----------
  const ALC = { ahoraTu: [[3, 1], [3, 2], [4, 2], [5, 2], [5, 3], [4, 1], [6, 3], [6, 2]], resuelve: [[5, 4], [7, 2], [6, 5], [7, 5]] };
  function nombreAlcohol(rng, banco) {
    const [n, p] = rng.elegir(ALC[banco]), s = cadena(n, p, 'oh'), bien = nomAlcohol(n, p), otro = menor(n, p), otroLoc = otro === 1 ? n : n + 1 - otro;
    const errores = [err('QM-LOCANTE', `${RAIZ[n]}an-${otroLoc}-ol`, 'Ese número sale al numerar desde el otro extremo. Se elige el menor.'), err('QM-SUFIJO', `${RAIZ[n]}anal`, '«‑al» es de un aldehído, con C=O al final. Aquí hay un OH: «‑ol».'),
      err('QM-CONTEO', `${RAIZ[n + 1]}an-${otro}-ol`, `Ese nombre cuenta ${n + 1} carbonos. La cadena tiene ${n}.`), n > 3 && otro <= Math.ceil((n - 1) / 2) && err('QM-CONTEO', `${RAIZ[n - 1]}an-${otro}-ol`, `Ese nombre cuenta ${n - 1} carbonos. La cadena tiene ${n}.`), err('QM-CONTEO', `${RAIZ[n + 2]}an-${otro}-ol`, `Ese nombre cuenta ${n + 2} carbonos. La cadena tiene ${n}.`),
      err('QM-SUFIJO', `${RAIZ[n]}an-${otro}-ona`, '«‑ona» es de una cetona. Aquí hay un OH: «‑ol».')];
    return caso({ correcta: bien, errores, enunciado: [`Este alcohol es ${s}.`], pregunta: ['¿Cuál es su nombre IUPAC?'], datos: [D.raices, D.nombres, D.loc],
      solucion: [`Cadena de ${n} carbonos; el OH queda en el ${otro} contando desde el extremo más cercano.`, fl(`${s}`, `${bien}`)],
      pasos: [paso('pide', 'Piden el nombre: raíz, número del OH y sufijo.'), paso('datos', `La cadena es ${s}.`), paso('regla', 'Numero desde el extremo que le da al OH el número menor y termino en ‑ol.'),
        paso('cuentas', `Son ${n} carbonos: «${RAIZ[n]}». El OH queda en el ${otro}.`, fl(`${s}`, `${bien}`)), paso('sentido', `Desde el otro extremo sería el ${n + 1 - otro}: me quedo con el menor.`)],
      respuesta: bien, _datos: { n, p, s, dibuja: s } }, 'nombre-alcohol');
  }
  const FUN = { ahoraTu: [['ald', 4], ['ket', 5, 2], ['ac', 3], ['am', 3, 2], ['amd', 3], ['nit', 3], ['ald', 6], ['ket', 6, 3], ['ac', 5], ['am', 4, 2]], resuelve: [['ald', 7], ['ket', 7, 3], ['ac', 4], ['am', 5, 3], ['nit', 4]] };
  function compuesto(t, n, p) {
    if (t === 'ald') return { s: aldehido(n).s, nom: `${RAIZ[n]}anal`, fam: 'aldehido' };
    if (t === 'ket') return { s: cetona(n, p).s, nom: cetona(n, p).nom, fam: 'cetona' };
    if (t === 'ac') return { s: acido(n).s, nom: `ácido ${RAIZ[n]}anoico`, fam: 'acido' };
    if (t === 'am') return { s: cadena(n, p, 'nh2'), nom: nomAmina(n, p), fam: 'amina' };
    const base = fila(['CH₃', ...Array(n - 2).fill('CH₂')]);
    return t === 'amd' ? { s: `${base}–CONH₂`, nom: `${RAIZ[n]}anamida`, fam: 'amida' } : { s: `${base}–C≡N`, nom: `${RAIZ[n]}anonitrilo`, fam: 'nitrilo' };
  }
  const SUFIJOS = { aldehido: 'al', cetona: 'ona', acido: 'oico', amina: 'amina', amida: 'amida', nitrilo: 'onitrilo' };
  function nombreFuncion(rng, banco) {
    const [t, n, p] = rng.elegir(FUN[banco]), x = compuesto(t, n, p), bien = x.nom;
    const con = (f, k) => { const m = menor(k, p || 1); return f === 'aldehido' ? `${RAIZ[k]}anal` : f === 'cetona' ? (k < 3 ? null : k <= 4 ? `${RAIZ[k]}anona` : `${RAIZ[k]}an-${Math.max(2, m)}-ona`) : f === 'acido' ? `ácido ${RAIZ[k]}anoico` : f === 'amina' ? nomAmina(k, m) : f === 'amida' ? `${RAIZ[k]}anamida` : `${RAIZ[k]}anonitrilo`; };
    const errores = [...['aldehido', 'cetona', 'acido', 'amina', 'amida', 'nitrilo'].filter(f => f !== x.fam).map(f => err('QM-SUFIJO', con(f, n), `Ese sufijo es de ${f === 'cetona' ? 'una cetona' : f === 'acido' ? 'un ácido' : f === 'aldehido' ? 'un aldehído' : f === 'amina' ? 'una amina' : f === 'amida' ? 'una amida' : 'un nitrilo'}, y el grupo dibujado es otro.`)),
      n > 2 && err('QM-CONTEO', con(x.fam, n - 1), 'Ese nombre tiene un carbono menos: el carbono del grupo también se cuenta.'), err('QM-CONTEO', con(x.fam, n + 1), 'Ese nombre tiene un carbono más que la cadena.'),
      (t === 'ket' ? n >= 5 : t === 'am' && n >= 3) && err('QM-LOCANTE', t === 'ket' ? `${RAIZ[n]}an-${menor(n, p) === 2 ? 3 : 2}-ona` : nomAmina(n, menor(n, p) === 1 ? 2 : 1), 'El número no corresponde al carbono que lleva el grupo.')];
    return caso({ correcta: bien, errores: errores.filter(e => e && e.texto !== bien), enunciado: [`Este compuesto es ${x.s}.`], pregunta: ['¿Cuál es su nombre IUPAC?'], datos: [D.raices, D.sufijos, D.loc],
      solucion: [`Es ${UN[x.fam]} de ${n} carbonos, contando el del grupo.`, fl(`${x.s}`, `${bien}`)],
      pasos: [paso('pide', 'Piden el nombre: la raíz según los carbonos y el sufijo según la familia.'), paso('datos', `La fórmula es ${x.s}.`), paso('regla', 'Identifico el grupo, cuento la cadena (incluido su carbono) y pongo el número si hace falta.'),
        paso('cuentas', `Son ${n} carbonos: «${RAIZ[n]}», y el grupo es de ${UN[x.fam]}.`, fl(`${x.s}`, `${bien}`)), paso('sentido', `El sufijo «‑${SUFIJOS[x.fam]}» avisa la familia.`)],
      respuesta: bien, _datos: { t, n, p: p || 1, s: x.s, dibuja: x.s } }, 'nombre-funcion');
  }
  // Alcoholes ramificados: [fórmula, nombre, errores: [texto, explicación]].
  const RAMAS = {
    ahoraTu: [
      ['CH₃–CH₂–CH(CH₂–CH₃)–CH₂–OH', '2-etilbutan-1-ol', [['3-etilbutan-4-ol', 'Numeraste desde el extremo más lejano al OH.'], ['3-metilpentan-1-ol', 'Contaste la cadena más larga aunque no lleva el OH.'], ['2-metilbutan-1-ol', 'La rama tiene dos carbonos: es etil, no metil.'], ['hexan-1-ol', 'Ignoraste la rama: hay un carbono que cuelga.']]],
      ['CH₃–CH(CH₃)–CH₂–OH', '2-metilpropan-1-ol', [['2-metilpropan-3-ol', 'Numeraste desde el extremo más lejano al OH.'], ['butan-1-ol', 'Ignoraste la ramificación: la cadena principal tiene tres carbonos.'], ['1-metilpropan-1-ol', 'La rama está en el carbono 2, no en el 1.'], ['2-etilpropan-1-ol', 'La rama tiene un solo carbono: es metil.'], ['2-metilpropan-2-ol', 'El OH está en el extremo: carbono 1.']]],
      ['CH₃–CH(CH₃)–CH(OH)–CH₃', '3-metilbutan-2-ol', [['2-metilbutan-3-ol', 'Numeraste para la rama: manda el OH, que debe quedar en el número menor.'], ['pentan-2-ol', 'Ignoraste la rama.'], ['3-metilbutan-3-ol', 'El OH está en el carbono 2 de la cadena.'], ['2-metilbutan-2-ol', 'El OH y la rama no están en el mismo carbono.']]],
      ['CH₃–C(CH₃)(OH)–CH₂–CH₃', '2-metilbutan-2-ol', [['3-metilbutan-3-ol', 'Numeraste desde el extremo más lejano al OH.'], ['pentan-2-ol', 'Ignoraste la rama: la cadena principal tiene cuatro carbonos.'], ['2-metilbutan-1-ol', 'El OH está en el mismo carbono que la rama, el 2.'], ['2-etilpropan-2-ol', 'Hay una cadena de cuatro carbonos que pasa por el carbono del OH: es la principal.']]],
      ['CH₃–CH(CH₃)–CH₂–CH(OH)–CH₃', '4-metilpentan-2-ol', [['2-metilpentan-4-ol', 'Numeraste para la rama: el OH debe llevar el número menor.'], ['hexan-2-ol', 'Ignoraste la rama.'], ['4-metilpentan-4-ol', 'El OH está en el carbono 2.'], ['4-etilpentan-2-ol', 'La rama tiene un solo carbono: es metil.']]],
      ['CH₃–CH₂–CH(CH₃)–CH(OH)–CH₃', '3-metilpentan-2-ol', [['3-metilpentan-4-ol', 'Numeraste desde el extremo más lejano al OH.'], ['hexan-2-ol', 'Ignoraste la rama.'], ['2-metilpentan-3-ol', 'Cruzaste los números: el 2 es del OH y el 3, de la rama.'], ['3-etilpentan-2-ol', 'La rama tiene un solo carbono: es metil.']]],
      ['CH₃–C(CH₃)(OH)–CH₂–CH₂–CH₃', '2-metilpentan-2-ol', [['4-metilpentan-4-ol', 'Numeraste desde el extremo más lejano al OH.'], ['hexan-2-ol', 'Ignoraste la rama.'], ['2-metilpentan-1-ol', 'El OH está en el mismo carbono que la rama, el 2.'], ['2-etilpentan-2-ol', 'La rama tiene un solo carbono: es metil.']]],
      ['CH₃–CH(CH₃)–CH₂–CH₂–CH₂–OH', '4-metilpentan-1-ol', [['2-metilpentan-5-ol', 'Numeraste para la rama: el OH debe llevar el número menor.'], ['hexan-1-ol', 'Ignoraste la rama.'], ['4-metilpentan-2-ol', 'El OH está en el extremo: carbono 1.'], ['4-etilpentan-1-ol', 'La rama tiene un solo carbono: es metil.']]],
      ['CH₃–CH₂–CH₂–CH(CH₃)–CH₂–OH', '2-metilpentan-1-ol', [['4-metilpentan-5-ol', 'Numeraste desde el extremo más lejano al OH.'], ['hexan-1-ol', 'Ignoraste la rama.'], ['3-metilpentan-1-ol', 'La rama está en el carbono 2, no en el 3.'], ['2-etilpentan-1-ol', 'La rama tiene un solo carbono: es metil.']]],
    ],
    resuelve: [
      ['CH₃–CH₂–CH(CH₂–CH₃)–CH(OH)–CH₃', '3-etilpentan-2-ol', [['3-etilpentan-4-ol', 'Numeraste desde el extremo más lejano al OH.'], ['3-metilhexan-2-ol', 'La rama tiene dos carbonos: es etil.'], ['heptan-2-ol', 'Ignoraste la rama.'], ['3-etilpentan-1-ol', 'El OH está en el carbono 2, no en el extremo.']]],
      ['CH₃–CH(CH₃)–CH₂–CH₂–OH', '3-metilbutan-1-ol', [['2-metilbutan-4-ol', 'Numeraste para la rama: el OH debe llevar el número menor.'], ['pentan-1-ol', 'Ignoraste la rama.'], ['3-metilbutan-2-ol', 'El OH está en el extremo: carbono 1.']]],
      ['CH₃–CH₂–CH(CH₃)–CH₂–OH', '2-metilbutan-1-ol', [['3-metilbutan-4-ol', 'Numeraste desde el extremo más lejano al OH.'], ['pentan-1-ol', 'Ignoraste la rama.'], ['2-etilpropan-1-ol', 'La cadena más larga que lleva el OH tiene cuatro carbonos.'], ['2-metilbutan-2-ol', 'El OH está en el extremo: carbono 1.']]],
    ],
  };
  function nombreRamificado(rng, banco) {
    const [s, bien, malas] = rng.elegir(RAMAS[banco]), errores = malas.map(([t, por], i) => err(i ? 'QM-CADENA' : 'QM-LOCANTE', t, por));
    return caso({ correcta: bien, errores, enunciado: [`Nombra este alcohol ramificado: ${s}.`], pregunta: ['¿Cuál es su nombre IUPAC?'], datos: [D.raices, D.nombres, D.ramas],
      solucion: ['La cadena principal es la más larga que lleva el OH; el OH recibe el número menor y la rama, el suyo.', fl(`${s}`, `${bien}`)],
      pasos: [paso('pide', 'Piden el nombre: rama con su número, cadena principal y OH con su número.'), paso('datos', `La fórmula es ${s}.`), paso('regla', 'La cadena principal debe contener el carbono del OH. Se numera para darle el número menor.'),
        paso('aplica', 'Ubico la cadena, numero desde el lado del OH y ubico la rama.', fl(`${s}`, `${bien}`)), paso('sentido', 'El nombre cuenta todos los carbonos: cadena más rama.')],
      respuesta: bien, _datos: { s, nom: bien, dibuja: s } }, 'nombre-ramificado');
  }

  const CONSTRUIR = { 'familia-oxigeno': familiaOxigeno, 'clase-alcohol': claseAlcohol, 'cuenta-o': cuentaO, 'cual-carbonilo': cualCarbonilo, 'formula-de-nombre': formulaDeNombre, 'molecular-carbonilo': molecularCarbonilo,
    'acido-o-ester': acidoOEster, 'nombre-ester': nombreEster, 'partes-ester': partesEster, 'familia-nitrogeno': familiaNitrogeno, 'clase-amina': claseAmina, 'cuenta-n': cuentaN,
    'par-isomeros': parIsomeros, 'tipo-isomeria': tipoIsomeria, 'isomero-de': isomeroDe, 'nombre-alcohol': nombreAlcohol, 'nombre-funcion': nombreFuncion, 'nombre-ramificado': nombreRamificado };
  const TIPOS_POR_IDEA = {
    'alcohol-fenol-eter': ['familia-oxigeno', 'clase-alcohol', 'cuenta-o'],
    'aldehido-cetona': ['cual-carbonilo', 'formula-de-nombre', 'molecular-carbonilo'],
    'acido-ester': ['acido-o-ester', 'nombre-ester', 'partes-ester'],
    'amina-amida-nitrilo': ['familia-nitrogeno', 'clase-amina', 'cuenta-n'],
    'isomeria-funcion': ['par-isomeros', 'tipo-isomeria', 'isomero-de'],
    'nombrar-monofuncional': ['nombre-alcohol', 'nombre-funcion', 'nombre-ramificado'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) tipos.forEach((t, i) => { IDEA_DE[t] = idea; NIVEL[t] = i + 1; });
  // «Así se resuelve» no muestra alternativas: en los tipos «¿cuál es?», la lista de compuestos va en el enunciado.
  const LISTA = new Set(['formula-de-nombre', 'par-isomeros', 'isomero-de']);
  // Un caso completo de un tipo: con al menos tres errores distintos y sin que la correcta se adivine.
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 300; k++) {
      const o = CONSTRUIR[tipo](rng, banco), vistos = new Set([o.correcta]), pool = [];
      for (const e of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(e.texto)) { vistos.add(e.texto); pool.push(e); }
      const sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (sub) { o.errores = sub; if (LISTA.has(tipo)) o.lista = rng.barajar([o.correcta, ...pool.slice(0, 2).map(e => e.texto)]); return o; }
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, sb, D, FAM, CONSTRUIR, construir, TIPOS_POR_IDEA, NIVEL, IDEA_DE, partir, dibujo, anillo, cadena, cetona, aldehido, acido, ester, nomAlcohol, nomAmina, molDe, atomos, molecular, RAIZ, OXI, CLASE, VARIOS_O, CARB, AE, NIT, AMINAS, VARIOS_N, FUNC, DE, OTROS, ALC, FUN, RAMAS };
});
