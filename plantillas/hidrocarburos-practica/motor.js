/*
 * Motor de la práctica «Hidrocarburos» (hidrocarburos-practica): arma cada caso de los 19 tipos de quimica.hidrocarburos.
 * Lo usan el generador (generador.js) y la teoría (contenido/teoria/quimica/hidrocarburos.js: «Ahora tú» y «Así se
 * resuelve»). Sin DOM. Regla 1: fórmulas, enlaces, hibridación, nombres y cis/trans salen de
 * plantillas/hidrocarburos/motor.js, que lee la fórmula semidesarrollada; aquí solo se eligen los casos y se escriben.
 *
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4), enunciado, pregunta, datos, solucion, pasos,
 *   respuesta, _datos }. La última línea de `solucion` es la ecuación. banco 'ahoraTu' (práctica y «Ahora tú») o
 *   'resuelve' (otras moléculas, para que «Así se resuelve» no repita un caso).
 * Errores: HC1 a HC4 y EN6 (documentados en docs/investigacion/), los demás QM- (hipótesis).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../hidrocarburos/motor.js') : root.MotorHidrocarburos);
  if (nodo) module.exports = api;
  else root.MotorHidroPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MH) {
  'use strict';
  const ID = 'hidrocarburos-practica', UNIDAD = 'quimica.hidrocarburos';
  const VARS = { i: { nombre: 'número de carbonos', color: 'i' } };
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

  // ---------- Fórmulas ----------
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sb = n => String(n).split('').map(d => SUB[d]).join('');
  const el = (s, k) => (k ? `${s}${k > 1 ? sb(k) : ''}` : '');
  const CH = (c, h, resto = '') => `${el('C', c)}${el('H', h)}${resto}`;
  const inv = x => MH.formula(x);
  const fm = x => { const q = inv(x); return CH(q.C, q.H, el('Cl', q.Cl) + el('Br', q.Br)); };
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const HIB = { sp3: ['sp³', '109,5°'], sp2: ['sp²', '120°'], sp: ['sp', '180°'] };
  const FAMILIA = { alcano: { desc: 'solo enlaces simples', d: 2, f: 'CₙH₂ₙ₊₂' }, alqueno: { desc: 'un enlace doble y los demás simples', d: 0, f: 'CₙH₂ₙ' }, alquino: { desc: 'un enlace triple y los demás simples', d: -2, f: 'CₙH₂ₙ₋₂' } };
  const DOC = { HC1: 'documentado', HC2: 'documentado', HC3: 'documentado', HC4: 'documentado', EN6: 'documentado' };
  const FUENTE = { EN6: 'docs/investigacion/atomo-enlace-ideas-erroneas.md' };
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? FUENTE[id] || 'docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md' : null } : null);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion: [ecuacion] } : { tipo, texto });
  const caso = (o, tipo) => Object.assign({ clave: o.correcta }, o, { _datos: Object.assign({ tipo }, o._datos) });

  // ---------- Líneas de Datos (definiciones, valores y fórmulas) ----------
  const D = {
    cuatro: 'Cada carbono forma cuatro enlaces y cada hidrógeno, uno',
    hib: 'Carbono con solo enlaces simples: sp³. Con un enlace doble: sp². Con un triple: sp',
    ang: 'Ángulos entre enlaces: sp³, 109,5°; sp², 120°; sp, 180°',
    alcano: 'Cadena abierta con solo enlaces simples: CₙH₂ₙ₊₂, con n carbonos',
    pares: 'Cada enlace doble y cada anillo quitan 2 H; cada enlace triple quita 4 H',
    sigma: 'Enlace simple: 1 σ. Enlace doble: 1 σ y 1 π. Enlace triple: 1 σ y 2 π',
    parentesis: 'Un grupo entre paréntesis cuelga del carbono que está justo antes',
    fenil: 'C₆H₅– es el anillo del benceno, C₆H₆, con un H menos en el carbono donde se une',
    arom: 'Aromático, en estos casos: tiene un anillo de benceno, plano y con 6 electrones π repartidos',
    epi: 'Cada enlace π tiene 2 electrones',
    dobleE: 'Un enlace doble tiene 1 enlace π; uno triple, 2',
    iso: 'Isómeros: la misma fórmula molecular, con los átomos unidos de otra manera',
    raices: 'Cadena de 3 C: prop-; de 4: but-; de 5: pent-; de 6: hex-; de 7: hept-',
    ramas: 'Ramas: –CH₃ es metil y –CH₂–CH₃ es etil. Dos metil: dimetil',
    num: 'La cadena se numera desde el extremo que da a las ramas los números más bajos',
    cis: 'Hay dos isómeros, cis y trans, si cada carbono del doble enlace lleva dos grupos distintos',
    quiral: 'Carbono quiral: el que está unido a cuatro grupos distintos',
    grupo: 'Un grupo es todo lo que cuelga de ese enlace, no solo el primer átomo',
    adicion: 'Adición: el enlace doble se abre y cada parte de la otra molécula queda unida a un carbono',
    combu: 'Combustión completa: todo el C pasa a CO₂ y todo el H pasa a H₂O',
    tipos: 'Adición: se abre un doble o triple. Sustitución: un átomo ocupa el lugar de otro',
    tipos2: 'Eliminación: salen átomos de carbonos vecinos y se forma un doble. Combustión: arde con O₂',
    hid: 'Cada enlace π que se abre recibe 1 molécula de H₂',
    arCH: 'En el anillo del benceno los seis carbonos son sp²',
  };

  // =====================================================================================================================
  // Idea 1: cuatro enlaces por carbono
  // ---------- hibridacion-carbono (1) ----------
  const FILAS = {
    ahoraTu: ['CH₃–CH=CH–CH₃', 'CH₂=CH–CH₂–CH₃', 'CH≡C–CH₂–CH₃', 'CH₃–C≡C–CH₂–CH₃', 'CH₃–CH=CH–CH₂–CH₃', 'CH₂=CH–C≡CH', 'CH₃–CH₂–CH=CH–C≡CH'],
    resuelve: ['CH₃–C≡CH', 'CH₂=CH–CH₂–CH₂–CH₃', 'CH₃–CH=CH–C≡C–CH₃', 'CH₃–CH₂–C≡C–CH₂–CH₃'],
  };
  const ORD = ['', 'primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto'];
  const QUE_TIENE = { sp3: 'solo enlaces simples', sp2: 'un enlace doble', sp: 'un enlace triple' };
  function hibridacionCarbono(rng, banco) {
    const s = rng.elegir(FILAS[banco]), hibs = MH.hibridacion(s).hibs, pide = rng.elegir(['sp3', 'sp2', 'sp'].filter(h => hibs.includes(h)));
    const ks = hibs.map((h, i) => i).filter(i => hibs[i] === pide), k = rng.elegir(ks), tx = (h, a) => `${HIB[h][0]}, con ángulos de ${HIB[a][1]}`;
    const otras = ['sp3', 'sp2', 'sp'].filter(h => h !== pide), vecino = otras.filter(h => hibs.includes(h));
    const malo = h => (vecino.includes(h) ? `Esa es la hibridación de otro carbono de la cadena, el que tiene ${QUE_TIENE[h]}. El que se pide tiene ${QUE_TIENE[pide]}: cada carbono se mira por separado.`
      : `${HIB[h][0]} sería un carbono con ${QUE_TIENE[h]}. El que se pide tiene ${QUE_TIENE[pide]}.`);
    const errores = [...otras.map(h => err('QM-HIBRIDA-TODO', tx(h, h), malo(h))),
      ...otras.map(h => err('QM-ANGULO-CRUZADO', tx(pide, h), `Bien la hibridación. Pero ${HIB[h][1]} es el ángulo de un carbono ${HIB[h][0]}; alrededor de uno ${HIB[pide][0]} los enlaces se separan ${HIB[pide][1]}.`)),
      err('QM-ANGULO-CRUZADO', tx(otras[0], pide), `Bien el ángulo. Pero ese ángulo va con la hibridación ${HIB[pide][0]}, la de un carbono con ${QUE_TIENE[pide]}.`)];
    return caso({ correcta: tx(pide, pide), errores, enunciado: [`En ${s}, cuenta los carbonos de izquierda a derecha.`], pregunta: [`¿Qué hibridación y qué ángulos tiene el ${ORD[k + 1]} carbono?`], datos: [D.cuatro, D.hib, D.ang],
      solucion: [`El ${ORD[k + 1]} carbono tiene ${QUE_TIENE[pide]}. Lo que tengan sus vecinos no cambia su forma.`, `${QUE_TIENE[pide]} → ${HIB[pide][0]}, ${HIB[pide][1]}`],
      pasos: [paso('pide', `Piden la hibridación y los ángulos de un solo carbono: el ${ORD[k + 1]}, contando desde la izquierda.`),
        paso('datos', `Señalo ese carbono en la fórmula y miro sus líneas: tiene ${QUE_TIENE[pide]}.`, s),
        paso('regla', 'La hibridación depende de los enlaces de ese carbono, no de los de toda la molécula. Solo simples es sp³; con un doble, sp²; con un triple, sp.'),
        paso('aplica', `Con ${QUE_TIENE[pide]}, el carbono es ${HIB[pide][0]} y sus enlaces se separan ${HIB[pide][1]}.`, `${QUE_TIENE[pide]} → ${HIB[pide][0]}`),
        paso('sentido', `Cuento los vecinos de ese carbono: son ${{ sp3: 4, sp2: 3, sp: 2 }[pide]}. ${{ sp3: 'Cuatro vecinos se separan hacia las esquinas de un tetraedro', sp2: 'Tres vecinos se reparten en un plano', sp: 'Dos vecinos quedan en línea, uno a cada lado' }[pide]}, y ese es el ángulo.`)],
      respuesta: tx(pide, pide), _datos: { s, k, dibuja: s } }, 'hibridacion-carbono');
  }
  // ---------- familia-formula (2) ----------
  function familiaFormula(rng, banco) {
    const sub = rng.elegir(['directa', 'inversa']), tipo = rng.elegir(['alcano', 'alqueno', 'alquino']), F = FAMILIA[tipo];
    const n = rng.elegir(banco === 'resuelve' ? [6, 9, 12] : [5, 7, 8, 10, 11]), h = 2 * n + F.d, cuenta = `2 · ${n}${F.d > 0 ? ' + 2' : F.d < 0 ? ' − 2' : ''}`;
    if (sub === 'directa') {
      const errores = [tipo !== 'alcano' && err('QM-FORMULA-GENERAL', CH(n, 2 * n + 2), `${2 * n + 2} H lleva la cadena con solo enlaces simples. Aquí hay ${tipo === 'alqueno' ? 'un doble, que ocupa el lugar de 2 H' : 'un triple, que ocupa el lugar de 4 H'}.`),
        tipo !== 'alqueno' && err('QM-FORMULA-GENERAL', CH(n, 2 * n), `${2 * n} H corresponde a una cadena con un enlace doble. Aquí hay ${tipo === 'alcano' ? 'solo simples: no falta ningún H' : 'un triple, que quita 4 H y no 2'}.`),
        tipo !== 'alquino' && err('QM-FORMULA-GENERAL', CH(n, 2 * n - 2), `${2 * n - 2} H corresponde a una cadena con un enlace triple. Aquí hay ${tipo === 'alcano' ? 'solo simples' : 'un doble, que quita 2 H y no 4'}.`),
        err('QM-4H', CH(n, 4 * n), `Le diste 4 H a cada carbono: 4 · ${n} = ${4 * n}. Pero los carbonos también usan enlaces para unirse entre ellos.`),
        err('QM-H-IGUAL-C', CH(n, n), `Pusiste un H por carbono, ${n}. Así la mayoría de los carbonos no llegaría a cuatro enlaces.`)];
      return caso({ correcta: CH(n, h), errores, enunciado: [`Una cadena abierta de ${n} carbonos tiene ${F.desc}.`], pregunta: ['¿Cuál es su fórmula molecular?'], datos: [D.cuatro, D.alcano, D.pares],
        solucion: [`Con solo simples llevaría 2 · ${n} + 2 = ${2 * n + 2} H. ${tipo === 'alcano' ? 'No hay dobles ni triples, así que no se quita nada.' : tipo === 'alqueno' ? 'El doble quita 2 H.' : 'El triple quita 4 H.'}`, `${F.f} → ${CH(n, h)}`],
        pasos: [paso('pide', 'Piden la fórmula molecular: cuántos átomos de C y cuántos de H hay en una molécula.'),
          paso('datos', `Son ${n} carbonos en cadena abierta, con ${F.desc}: es un ${tipo}.`),
          paso('regla', 'Parto de la cadena con solo enlaces simples, que lleva 2n + 2 H, y quito los H que ocupan los enlaces extra: 2 por un doble y 4 por un triple.', F.f),
          paso('cuentas', `Reemplazo n por ${n} en la fórmula del ${tipo}.`, `H = ${cuenta} = ${h}`),
          paso('sentido', `Compruebo con los enlaces: los ${n} carbonos ofrecen ${4 * n}. Los ${h} H usan ${h}, y lo que queda, ${4 * n - h}, son las uniones entre carbonos contadas desde sus dos extremos.`)],
        respuesta: `${CH(n, h)}, un ${tipo}`, _datos: { sub, n, tipoH: tipo } }, 'familia-formula');
    }
    const c = k => pl(k, 'carbono', 'carbonos'), de = d => (h - d) / 2;
    const errores = [tipo !== 'alcano' && err('QM-FORMULA-GENERAL', c(de(2)), `Usaste 2n + 2 = ${h}, que es la fórmula del alcano, y da ${de(2)}. Un ${tipo} tiene menos H que ese alcano.`),
      tipo !== 'alqueno' && err('QM-FORMULA-GENERAL', c(de(0)), `Dividiste ${h} entre 2 y salió ${de(0)}, como en un alqueno. En un ${tipo} la fórmula es ${F.f}.`),
      tipo !== 'alquino' && err('QM-FORMULA-GENERAL', c(de(-2)), `Usaste 2n − 2 = ${h}, la fórmula del alquino, y da ${de(-2)}. Un ${tipo} sigue ${F.f}.`),
      err('QM-H-IGUAL-C', c(h), `Pusiste tantos carbonos como hidrógenos, ${h}. En un ${tipo} hay cerca de dos H por cada carbono.`),
      err('QM-4H', h % 4 === 0 ? c(h / 4) : c(h - 2), h % 4 === 0 ? `Dividiste ${h} entre 4, como si cada carbono llevara 4 H, y salió ${h / 4}. Solo el metano lleva 4 H en un carbono.` : `Restaste 2 a los ${h} H y no dividiste entre 2: ${h - 2}. Cada carbono suma dos H, no uno.`)];
    return caso({ correcta: c(n), errores, enunciado: [`Un ${tipo} de cadena abierta tiene ${F.desc}, y su molécula lleva ${h} átomos de hidrógeno.`], pregunta: ['¿Cuántos átomos de carbono tiene?'], datos: [D.alcano, D.pares],
      solucion: [`Un ${tipo} sigue la fórmula ${F.f}. Se iguala su número de H a ${h} y se despeja n.`, `${{ alcano: '2n + 2', alqueno: '2n', alquino: '2n − 2' }[tipo]} = ${h} → n = ${n}`],
      pasos: [paso('pide', 'Piden el número de carbonos, n, a partir del número de hidrógenos.'), paso('datos', `Es un ${tipo} de cadena abierta con ${h} H.`),
        paso('regla', `Un ${tipo} de n carbonos sigue la fórmula general que ya cuenta su enlace ${tipo === 'alcano' ? 'simple' : tipo === 'alqueno' ? 'doble' : 'triple'}.`, F.f),
        paso('cuentas', 'Igualo el número de H de la fórmula al del enunciado y despejo n.', `${{ alcano: '2n + 2', alqueno: '2n', alquino: '2n − 2' }[tipo]} = ${h}   →   n = ${n}`),
        paso('sentido', `Vuelvo a la fórmula con n = ${n}: da ${h} H, como dice el enunciado.`, `H = ${cuenta} = ${h}`)],
      respuesta: `${c(n)}: ${CH(n, h)}`, _datos: { sub, n, tipoH: tipo } }, 'familia-formula');
  }
  // ---------- sigma-pi (3) ----------
  const SIGMAPI = { ahoraTu: ['CH₂=CH–CH₃', 'CH≡C–CH₂–CH₃', 'CH₂=CH–CH=CH₂', 'CH₃–CH=CH–CH₂–CH₃', 'CH₂=CH–C≡CH', 'CH₂=C(CH₃)–CH=CH₂', 'CH₃–C≡C–CH₂–CH₃'],
    resuelve: ['CH₃–C≡CH', 'CH₂=CH–CH₂–CH=CH₂', 'CH₂=C(CH₃)–CH₃', 'CH₃–CH=CH–C≡CH'] };
  const sp = (a, b) => `${a} σ y ${b} π`;
  function sigmaPi(rng, banco) {
    const s = rng.elegir(SIGMAPI[banco]), e = MH.enlaces(s), t = MH.tipo(s), extra = e.pi, F = inv(s);
    const mult = [t.dobles && pl(t.dobles, 'enlace doble', 'enlaces dobles'), t.triples && pl(t.triples, 'enlace triple', 'enlaces triples')].filter(Boolean).join(' y ');
    const errores = [err('QM-SIGMA-SIN-CH', sp(e.sigmaCC, e.pi), `Contaste solo los σ entre carbonos, ${e.sigmaCC}. Cada C–H también es un enlace σ, y aquí hay ${e.sigmaCH}.`),
      err('QM-TODO-SIGMA', sp(e.sigma + extra, 0), `Contaste cada línea como σ y salieron ${e.sigma + extra}. En un doble o un triple solo una línea es σ; las demás son π.`),
      err('QM-PI-ELECTRONES', sp(e.sigma, 2 * e.pi), `Bien los σ. Pero ${2 * e.pi} son los electrones π: cada enlace π tiene dos. Enlaces π hay ${e.pi}.`),
      err('QM-DOBLE-TODO-PI', sp(e.sigma - t.dobles - t.triples, e.pi + t.dobles + t.triples), `Contaste como π todas las líneas de ${mult}. La primera línea de cada enlace múltiple es σ: faltan ${t.dobles + t.triples} en los σ y sobran en los π.`),
      err('QM-SIGMA-SOLO-CH', sp(e.sigmaCH, e.pi), `Contaste solo los C–H, ${e.sigmaCH}. Entre los carbonos hay además ${e.sigmaCC} enlaces σ, uno por cada unión.`)];
    return caso({ correcta: sp(e.sigma, e.pi), errores, enunciado: [`La fórmula semidesarrollada de un hidrocarburo es ${s}.`], pregunta: ['¿Cuántos enlaces σ y cuántos enlaces π tiene su molécula?'], datos: [D.sigma, D.cuatro],
      solucion: [`Hay ${e.sigmaCH} uniones C–H y ${e.sigmaCC} uniones entre carbonos: cada una tiene un σ. Los π salen de ${mult}.`, `σ: ${e.sigmaCH} + ${e.sigmaCC} = ${e.sigma};  π: ${e.pi}`],
      pasos: [paso('pide', 'Piden dos números: cuántos enlaces σ y cuántos enlaces π tiene toda la molécula.'),
        paso('datos', `Leo la fórmula: tiene ${F.C} carbonos, ${F.H} hidrógenos y ${mult}.`, s),
        paso('regla', 'Entre dos átomos unidos siempre hay un σ, y solo uno. La segunda y la tercera línea son π. Los C–H también son enlaces σ, aunque la fórmula no los dibuje.'),
        paso('cuentas', `Sumo las ${e.sigmaCH} uniones C–H y las ${e.sigmaCC} uniones entre carbonos. Después cuento las líneas extra.`, `σ: ${e.sigmaCH} + ${e.sigmaCC} = ${e.sigma}   ·   π: ${e.pi}`),
        paso('sentido', `Una cadena abierta de ${F.C + F.H} átomos necesita ${F.C + F.H - 1} uniones para quedar en una sola pieza, y ese es el número de σ.`, `${F.C} + ${F.H} − 1 = ${e.sigma}`)],
      respuesta: sp(e.sigma, e.pi), _datos: { s, dibuja: s } }, 'sigma-pi');
  }

  // =====================================================================================================================
  // Idea 2: una molécula, varias fórmulas
  // ---------- semi-molecular (1) ----------
  const SEMIS = { ahoraTu: ['CH₃–CH(CH₃)–CH₂–CH₃', 'CH₃–CH₂–CH(CH₃)–CH₂–CH₃', 'CH₃–C(CH₃)₂–CH₂–CH₃', 'CH₃–CH(CH₃)–CH(CH₃)–CH₃', 'CH₃–CH(CH₃)–CH₂–CH₂–CH₂–CH₃', 'CH₃–CH₂–CH(CH₂–CH₃)–CH₂–CH₃', 'CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃'],
    resuelve: ['CH₃–C(CH₃)₂–CH₃', 'CH₃–CH(CH₃)–CH₂–CH₂–CH₃', 'CH₃–CH₂–C(CH₃)₂–CH₂–CH₃', 'CH₃–CH(CH₃)–CH₂–CH(CH₃)–CH₃'] };
  // Los grupos de la fila, en orden, con los H de cada uno (las ramas, aparte).
  function grupos(s) {
    const m = MH.molecula(s), hs = m.at.filter(a => a.el === 'C').map(a => a.h);
    const ramas = [...s.matchAll(/\(([^)]*)\)([₀-₉]?)/g)], sin = s.replace(/\([^)]*\)[₀-₉]?/g, ''), nfila = sin.split(/[–=≡]/).length;
    const cr = ramas.reduce((t, r) => t + (r[1].match(/C/g) || []).length * (r[2] ? SUB.indexOf(r[2]) : 1), 0);
    const hr = ramas.reduce((t, r) => t + [...r[1].matchAll(/H([₀-₉]?)/g)].reduce((q, x) => q + (x[1] ? SUB.indexOf(x[1]) : 1), 0) * (r[2] ? SUB.indexOf(r[2]) : 1), 0);
    return { hs, nfila, cr, hr, nr: ramas.reduce((t, r) => t + (r[2] ? SUB.indexOf(r[2]) : 1), 0), doble2: ramas.some(r => r[2]) };
  }
  function semiMolecular(rng, banco) {
    const s = rng.elegir(SEMIS[banco]), { C, H } = inv(s), g = grupos(s), cuentaC = g.hs.reduce((a, h) => { a[h] = (a[h] || 0) + 1; return a; }, {});
    const suma = [3, 2, 1].filter(h => cuentaC[h]).map(h => `${cuentaC[h]} · ${h}`).join(' + ');
    const errores = [err('QM-RAMA-OLVIDADA', CH(C - g.cr, H - g.hr), `Contaste solo la fila y dejaste fuera lo que va entre paréntesis: faltan ${pl(g.cr, 'carbono', 'carbonos')} y ${g.hr} H. Las ramas también son parte de la molécula.`),
      err('QM-ANILLO', CH(C, 2 * C), `${2 * C} H sería con un anillo o un enlace doble. Aquí la cadena está abierta y solo hay enlaces simples.`),
      g.doble2 && err('QM-PARENTESIS-UNO', CH(C - 1, H - 3), 'El subíndice 2 después del paréntesis dice que ese grupo se repite. Contaste un solo CH₃ donde hay dos: falta un carbono y faltan 3 H.'),
      err('QM-RAMA-H', CH(C, H + g.nr), `Contaste la fila como si no tuviera ramas, con todos sus H, y luego sumaste las ramas: ${H + g.nr}. El carbono que recibe una rama pierde un H para unirse a ella.`),
      err('QM-4H', CH(C, 4 * C), `Diste 4 H a cada carbono: 4 · ${C} = ${4 * C}. Los enlaces entre carbonos también ocupan lugares.`),
      err('QM-FILA-SOLA', CH(C - g.cr, H), `Bien los H, pero contaste solo los carbonos de la fila, ${C - g.cr}. Cada carbono entre paréntesis también se cuenta.`)];
    return caso({ correcta: CH(C, H), errores, enunciado: [`La fórmula semidesarrollada de un alcano es ${s}.`], pregunta: ['¿Cuál es su fórmula molecular?'], datos: [D.parentesis, D.cuatro],
      solucion: [`Hay ${g.nfila} carbonos en la fila y ${g.cr} en las ramas. Los H se suman grupo por grupo.`, `H = ${suma} = ${H} → ${CH(C, H)}`],
      pasos: [paso('pide', 'Piden la fórmula molecular: el total de átomos de C y el total de átomos de H.'),
        paso('datos', `La fila tiene ${g.nfila} carbonos y lo que va entre paréntesis agrega ${g.cr}: son ${C} en total.`, s),
        paso('regla', 'Cada grupo trae escritos sus H: CH₃ tiene 3, CH₂ tiene 2, CH tiene 1 y C, ninguno. Un subíndice después del paréntesis repite todo el grupo.'),
        paso('cuentas', `Junto los grupos iguales y sumo sus H: ${[3, 2, 1].filter(h => cuentaC[h]).map(h => `${cuentaC[h]} de ${h === 1 ? 'CH' : `CH${sb(h)}`}`).join(', ')}.`, `H = ${suma} = ${H}`),
        paso('sentido', `Es una cadena abierta con solo simples, así que debe cumplir 2n + 2. Con n = ${C} da lo mismo, aunque tenga ramas.`, `2 · ${C} + 2 = ${2 * C + 2}`)],
      respuesta: CH(C, H), _datos: { s, dibuja: s } }, 'semi-molecular');
  }
  // ---------- anillo-formula (2) ----------
  const EXTRAS = [{ id: 'uno', t: 'un anillo y solo enlaces simples', q: 1, por: 'El anillo quita 2 H', min: 4 }, { id: 'dos', t: 'dos anillos y solo enlaces simples', q: 2, por: 'Los dos anillos quitan 4 H', min: 6 },
    { id: 'doble', t: 'un anillo con un enlace doble; los demás son simples', q: 2, por: 'El anillo quita 2 H y el doble, otros 2', min: 5 }, { id: 'dobles', t: 'un anillo con dos enlaces dobles; los demás son simples', q: 3, por: 'El anillo quita 2 H y los dos dobles, 4', min: 6 }];
  function anilloFormula(rng, banco) {
    const E = rng.elegir(EXTRAS), n = rng.elegir((banco === 'resuelve' ? [6, 9] : [5, 7, 8, 10]).filter(k => k >= E.min)), h = 2 * n + 2 - 2 * E.q, base = 2 * n + 2;
    const errores = [err('QM-ANILLO', CH(n, base), `${base} H lleva la cadena abierta con solo simples. ${E.por} respecto de ella: hay que restarlos.`),
      E.q > 1 && err('QM-ANILLO-UNO', CH(n, base - 2), `Quitaste solo 2 H y quedó ${base - 2}. Cada anillo y cada doble cuentan por separado: aquí son ${E.q}.`),
      err('QM-ANILLO-H', CH(n, base - E.q), `Quitaste 1 H por cada anillo o doble, y quedó ${base - E.q}. Para unirse, cada uno de los dos carbonos suelta un H: son 2 cada vez.`),
      err('QM-ANILLO-DE-MAS', CH(n, h - 2), `Quitaste ${2 * E.q + 2} H y quedó ${h - 2}. ${E.por}: son ${2 * E.q} en total.`),
      err('QM-BASE-2N', E.q > 1 ? CH(n, 2 * n + 2 * E.q) : CH(n, 2 * n + 4), E.q > 1 ? `Sumaste 2 H por cada anillo o doble a 2n, y salió ${2 * n + 2 * E.q}. Un anillo o un doble quita H, no los agrega.` : `Sumaste 2 H al cerrar el anillo y salió ${2 * n + 4}. Al cerrarlo se pierden 2 H.`)];
    return caso({ correcta: CH(n, h), errores, enunciado: [`Un hidrocarburo de ${n} carbonos tiene ${E.t}.`], pregunta: ['¿Cuál es su fórmula molecular?'], datos: [D.alcano, D.pares],
      solucion: [`La cadena abierta con solo simples llevaría 2 · ${n} + 2 = ${base} H. ${E.por}.`, `H = ${base} − ${2 * E.q} = ${h} → ${CH(n, h)}`],
      pasos: [paso('pide', 'Piden la fórmula molecular de una molécula que no está dibujada: hay que calcular sus H.'), paso('datos', `Son ${n} carbonos, y la molécula tiene ${E.t}.`),
        paso('regla', 'Comparo con la cadena abierta de los mismos carbonos. Cerrar un anillo o formar un doble pide un enlace nuevo entre dos carbonos, y cada uno suelta un H.', 'H = 2n + 2 − 2 · (anillos + dobles)'),
        paso('cuentas', `Aquí se ${E.q === 1 ? 'quita un par' : `quitan ${E.q} pares`} de H.`, `H = 2 · ${n} + 2 − 2 · ${E.q} = ${h}`),
        paso('sentido', `Salen ${2 * E.q} H menos que en la cadena abierta, ${CH(n, base)}, y el número de H es par, como en todo hidrocarburo.`)],
      respuesta: CH(n, h), _datos: { n, q: E.q, sub: E.id } }, 'anillo-formula');
  }
  // ---------- faltan-h (3) ----------
  function faltanH(rng, banco) {
    const [n, an, d] = rng.elegir(banco === 'resuelve' ? [[6, 1, 1], [8, 0, 3], [10, 1, 3]] : [[7, 1, 1], [9, 1, 2], [10, 2, 1], [6, 0, 2], [8, 1, 3], [10, 1, 2], [9, 2, 2], [11, 1, 1]]);
    const q = an + d, h = 2 * n + 2 - 2 * q, base = 2 * n + 2, t = k => (k === 0 ? 'Ninguno' : pl(k, 'doble', 'dobles')), txA = an === 0 ? 'no tiene anillos' : an === 1 ? 'tiene un anillo' : 'tiene dos anillos';
    const errores = [an > 0 && err('QM-SIN-ANILLO', t(q), `Con ${base - h} H menos hay ${q} pares, y los pusiste todos como dobles. Pero ${an === 1 ? 'el anillo explica uno de esos pares' : 'los dos anillos explican dos de esos pares'}.`),
      err('QM-H-NO-PARES', t(base - h - an), an > 0 ? `Contaste los ${base - h} H que faltan de uno en uno y quitaste ${an} por los anillos: ${base - h - an}. Cada doble quita 2 H, no uno.` : `Contaste los ${base - h} H que faltan de uno en uno. Cada doble quita 2 H: son la mitad.`),
      err('QM-BASE-2N', t(q - an - 1), `Comparaste con 2n y no con 2n + 2: así se pierde un par de H en la cuenta y sale un doble menos.`),
      err('QM-PAR-DE-MAS', t(q - an + (an > 0 ? 2 : 1)), an > 0 ? `${q - an + 2} dobles quitarían ${2 * (q - an + 2)} H, sin contar ${an === 1 ? 'el anillo' : 'los anillos'}. Solo faltan ${base - h} H en total.` : `${q + 1} dobles quitarían ${2 * (q + 1)} H, y aquí solo faltan ${base - h}.`),
      err('QM-H-ENTRE-DOS', t(h / 2), `Dividiste entre 2 los ${h} H que tiene la molécula, no los que le faltan: ${h / 2}. Los que faltan son ${base - h}.`)];
    return caso({ correcta: t(d), errores, enunciado: [`Un hidrocarburo tiene la fórmula ${CH(n, h)}, ${txA} y no lleva enlaces triples.`], pregunta: ['¿Cuántos enlaces dobles tiene su molécula?'], datos: [D.alcano, D.pares],
      solucion: [`Con ${n} carbonos en cadena abierta y solo simples habría ${base} H. Faltan ${base - h}, que son ${q} pares${an ? `; ${an === 1 ? 'uno es del anillo' : 'dos son de los anillos'}` : ''}.`, `(${base} − ${h}) / 2 = ${q};  ${q} − ${an} = ${d}`],
      pasos: [paso('pide', 'Piden cuántos enlaces dobles hay, sin ver la estructura: solo se tiene la fórmula.'), paso('datos', `La fórmula es ${CH(n, h)}, y la molécula ${txA}. No hay triples.`),
        paso('regla', 'Comparo con la cadena abierta de solo simples. Cada par de H que falta es un anillo o un doble, porque los dos piden un enlace más entre carbonos.'),
        paso('cuentas', `Faltan ${base - h} H, que son ${q} pares. Resto los pares que ya explican los anillos: ${an}.`, `(${base} − ${h}) / 2 = ${q}   →   ${q} − ${an} = ${d}`),
        paso('sentido', `Lo hago al revés: ${an ? pl(an, 'anillo', 'anillos') + ' y ' : ''}${pl(d, 'doble', 'dobles')} quitan ${2 * q} H.`, `${base} − ${2 * q} = ${h}`)],
      respuesta: `${pl(d, 'enlace doble', 'enlaces dobles')}`, _datos: { n, h, an, d } }, 'faltan-h');
  }

  // =====================================================================================================================
  // Idea 3: el benceno
  const NAFT = 'C1=CC=C2C=CC=CC2=C1', BIF = 'C1=CC=C(C=C1)C2=CC=CC=C2';
  const AROM = {
    tolueno: { n: 'El tolueno', f: 'C₆H₅–CH₃', smi: 'Cc1ccccc1', lat: 'un CH₃', dl: 0 }, etilbenceno: { n: 'El etilbenceno', f: 'C₆H₅–CH₂–CH₃', smi: 'CCc1ccccc1', lat: 'un grupo CH₂–CH₃', dl: 0 },
    estireno: { n: 'El estireno', f: 'C₆H₅–CH=CH₂', smi: 'C=Cc1ccccc1', lat: 'un grupo CH=CH₂', dl: 1 }, propilbenceno: { n: 'El propilbenceno', f: 'C₆H₅–CH₂–CH₂–CH₃', smi: 'CCCc1ccccc1', lat: 'una cadena de tres carbonos', dl: 0 },
    cumeno: { n: 'El cumeno', f: 'C₆H₅–CH(CH₃)₂', smi: 'CC(C)c1ccccc1', lat: 'un grupo CH(CH₃)₂', dl: 0 }, alilbenceno: { n: 'El alilbenceno', f: 'C₆H₅–CH₂–CH=CH₂', smi: 'C=CCc1ccccc1', lat: 'una cadena CH₂–CH=CH₂', dl: 1 },
  };
  // ---------- cual-aromatico (1) ----------
  const NO_AROM = [['El ciclohexano: seis CH₂ en anillo', 'Tiene un anillo de seis carbonos, pero solo con enlaces simples: no hay electrones π que repartir.'],
    ['El ciclohexeno: anillo de seis con un doble', 'Su único doble queda fijo entre dos carbonos: son 2 electrones π, y no dan la vuelta al anillo.'],
    ['El hexa-1,3,5-trieno: CH₂=CH–CH=CH–CH=CH₂', 'Alterna tres dobles, como el benceno, pero en cadena abierta. Sin anillo, los electrones π no pueden dar la vuelta.'],
    ['El ciclopentano: cinco CH₂ en anillo', 'Cerrar un anillo no basta: este tiene solo enlaces simples y ningún electrón π.'],
    ['El metilciclohexano: anillo de seis CH₂ con CH₃', 'Se parece al tolueno en el dibujo, pero su anillo tiene solo enlaces simples: no es un anillo de benceno.'],
    ['El hexano: CH₃–CH₂–CH₂–CH₂–CH₂–CH₃', 'Tiene seis carbonos, como el benceno, pero en cadena abierta y con solo enlaces simples.']];
  function cualAromatico(rng, banco) {
    const k = rng.elegir(banco === 'resuelve' ? ['cumeno', 'alilbenceno'] : ['tolueno', 'etilbenceno', 'estireno', 'propilbenceno']), A = AROM[k], malos = rng.barajar(NO_AROM).slice(0, 4), t = `${A.n}: ${A.f}`;
    return caso({ correcta: t, errores: malos.map(([a, b]) => err('QM-ANILLO-AROM', a, b)), enunciado: ['Estos hidrocarburos se parecen.'], pregunta: ['¿Cuál de ellos es aromático?'], datos: [D.arom, D.fenil, D.epi],
      solucion: [`Lleva C₆H₅–, un anillo de benceno. ${A.lat[0].toUpperCase()}${A.lat.slice(1)} cuelga afuera y no rompe el reparto de los 6 electrones π.`, `${A.f} → anillo de benceno`],
      pasos: [paso('pide', 'Piden el compuesto aromático, es decir, el que tiene un anillo como el del benceno.'), paso('datos', 'La palabra «aromático» no habla del olor ni de tener seis carbonos. Busco dos cosas: un anillo y electrones π en toda la vuelta.'),
        paso('regla', 'En el benceno hay tres dobles en un anillo plano de seis carbonos: 6 electrones π que se reparten entre los seis. Colgar otro grupo no cambia eso.'),
        paso('aplica', `En ${A.f}, la parte C₆H₅– es ese anillo; ${A.lat} ocupa el lugar de un H.`, `${A.f} → anillo de benceno`),
        paso('sentido', `Las demás fallan en algo: ${malos.slice(0, 2).map(m => m[0].split(':')[0].replace(/^El /, 'el ')).join(' y ')}, por ejemplo, no reparten 6 electrones π en un anillo.`)],
      respuesta: t, _datos: { k } }, 'cual-aromatico');
  }
  // ---------- electrones-pi (2) ----------
  const EPI = { ahoraTu: [['El naftaleno, C₁₀H₈,', 'dos anillos unidos por un lado y cinco enlaces dobles', NAFT], ['El estireno, C₆H₅–CH=CH₂,', 'un anillo de benceno, con tres dobles, y un doble en la cadena', 'C=Cc1ccccc1'], ['El bifenilo, C₆H₅–C₆H₅,', 'dos anillos de benceno, con tres dobles cada uno', BIF],
    ['El tolueno, C₆H₅–CH₃,', 'un anillo de benceno, con tres dobles, y un CH₃', 'Cc1ccccc1'], ['El fenilacetileno, C₆H₅–C≡CH,', 'un anillo de benceno, con tres dobles, y un triple en la cadena', 'C#Cc1ccccc1'], ['El antraceno, C₁₄H₁₀,', 'tres anillos unidos por sus lados y siete enlaces dobles', null, 7, 24]],
    resuelve: [['El alilbenceno, C₆H₅–CH₂–CH=CH₂,', 'un anillo de benceno, con tres dobles, y un doble en la cadena', 'C=CCc1ccccc1'], ['El divinilbenceno, C₁₀H₁₀,', 'un anillo de benceno, con tres dobles, y dos cadenas CH=CH₂', 'C=Cc1ccc(C=C)cc1'], ['El etilbenceno, C₆H₅–CH₂–CH₃,', 'un anillo de benceno, con tres dobles, y un grupo CH₂–CH₃', 'CCc1ccccc1']] };
  function electronesPi(rng, banco) {
    const [nom, desc, smi, pi0] = rng.elegir(EPI[banco]), pi = smi ? MH.enlaces(smi).pi : pi0, t = k => `${k} electrones π`, triple = /triple/.test(desc);
    const errores = [err('QM-PI-ENLACES', t(pi), `${pi} es el número de enlaces π. Cada enlace π lleva 2 electrones, así que hay el doble.`), err('QM-DOBLE-CUATRO', t(4 * pi), `Contaste 4 electrones por cada enlace π: ${4 * pi}. Un doble tiene 4 electrones, pero 2 son del enlace σ.`),
      pi !== 3 && err('QM-SOLO-UN-ANILLO', t(6), `6 son los de un solo anillo de benceno. Aquí hay ${pi} enlaces π en total: también cuentan los que están fuera de ese anillo.`),
      err('QM-PI-DE-MAS', t(2 * pi + 2), `${2 * pi + 2} serían ${pi + 1} enlaces π. ${triple ? 'El triple tiene 2 enlaces π, no 3: su primera línea es σ.' : `En la fórmula solo hay ${pi} dobles.`}`),
      err('QM-PI-DE-MENOS', t(2 * pi - 2), pi === 3 ? 'Faltan 2: el anillo tiene tres dobles, no dos. Cada doble aporta un enlace π.' : `Faltan 2 electrones: ${2 * pi - 2} salen de ${pi - 1} enlaces π. ${triple ? 'El triple aporta 2 enlaces π, no uno.' : 'Se te quedó un doble sin contar.'}`)];
    return caso({ correcta: t(2 * pi), errores, enunciado: [`${nom} se dibuja con ${desc}.`], pregunta: ['¿Cuántos electrones π tiene su molécula?'], datos: [D.dobleE, D.epi],
      solucion: [`La fórmula tiene ${pi} enlaces π, uno por cada doble${triple ? ' y dos por el triple' : ''}. Cada uno lleva 2 electrones.`, `2 · ${pi} = ${2 * pi}`],
      pasos: [paso('pide', 'Piden electrones π, no enlaces π. Son dos cuentas distintas.'), paso('datos', `La molécula tiene ${desc}.`),
        paso('regla', 'La primera línea de un doble o de un triple es un enlace σ; las otras son π. Cada enlace π es un par de electrones.'),
        paso('cuentas', `Hay ${pi} enlaces π. Multiplico por los 2 electrones de cada uno.`, `2 · ${pi} = ${2 * pi}`), paso('sentido', `El benceno solo, con sus tres dobles, tiene 6. ${pi === 3 ? 'Aquí el anillo es el mismo y el grupo de afuera no suma ninguno.' : `Aquí hay ${pl(pi - 3, 'enlace', 'enlaces')} π más, y por eso salen ${2 * pi - 6} electrones más.`}`)],
      respuesta: t(2 * pi), _datos: { smi, pi: smi ? null : pi, nom } }, 'electrones-pi');
  }
  // ---------- conteo-aromatico (3) ----------
  function conteoAromatico(rng, banco) {
    const k = rng.elegir(banco === 'resuelve' ? ['cumeno', 'alilbenceno'] : ['tolueno', 'etilbenceno', 'estireno', 'propilbenceno']), A = AROM[k], hb = MH.hibridacion(A.smi).hibs, sp2 = hb.filter(h => h === 'sp2').length, C = hb.length, H = inv(A.smi).H, lat = H - 5;
    const t = (a, b) => `${a} carbonos sp² y ${b} enlaces C–H`;
    const errores = [err('QM-ANILLO-6H', t(sp2, H + 1), `Bien los sp². Pero diste 6 H al anillo. El carbono donde se une ${A.lat} ya no tiene H: el anillo aporta 5.`), sp2 !== C && err('QM-TODO-SP2', t(C, H), `Bien los C–H. Pero contaste como sp² los ${C} carbonos: en ${A.lat} hay carbonos con solo enlaces simples, que son sp³.`),
      A.dl && err('QM-SP2-SOLO-ANILLO', t(6, H), 'Bien los C–H. Pero los dos carbonos del doble de la cadena también son sp², además de los seis del anillo.'), err('QM-SP2-DOBLES', t(3 + A.dl, H), `Contaste un carbono por cada doble: ${3 + A.dl}. Un doble une dos carbonos, y los dos son sp².`),
      err('QM-H-SOLO-ANILLO', t(sp2, 5), `Contaste solo los 5 C–H del anillo. ${A.lat[0].toUpperCase()}${A.lat.slice(1)} trae ${lat} más.`), err('QM-H-SOLO-CADENA', t(sp2, lat), `Contaste solo los ${lat} C–H de la cadena. C₆H₅– trae otros 5, aunque el dibujo del anillo no los muestre.`)];
    return caso({ correcta: t(sp2, H), errores, enunciado: [`${A.n} es ${A.f}.`], pregunta: ['¿Cuántos carbonos sp² y cuántos enlaces C–H tiene su molécula?'], datos: [D.fenil, D.arCH, D.hib],
      solucion: [`Los seis carbonos del anillo son sp²${A.dl ? ', y también los dos del doble de la cadena' : ''}. Los C–H son 5 del anillo y ${lat} de la cadena.`, `sp²: ${A.dl ? '6 + 2 = 8' : '6'};  C–H: 5 + ${lat} = ${H}`],
      pasos: [paso('pide', 'Piden dos conteos: los carbonos sp² y los enlaces C–H, que en el dibujo del anillo casi nunca se escriben.'), paso('datos', `La fórmula tiene dos partes: el anillo, C₆H₅–, y ${A.lat}.`, A.f),
        paso('regla', 'Un carbono es sp² si tiene un doble. En el anillo del benceno lo son los seis. Cada carbono del anillo lleva un H, menos el que se une a la cadena.'),
        paso('cuentas', 'Cuento primero el anillo y después la cadena.', `sp²: ${A.dl ? '6 + 2 = 8' : '6'}   ·   C–H: 5 + ${lat} = ${H}`), paso('sentido', `La fórmula molecular es ${CH(C, H)}. Hay un enlace C–H por cada H: tienen que ser ${H}.`)],
      respuesta: t(sp2, H), _datos: { k, smi: A.smi } }, 'conteo-aromatico');
  }

  // =====================================================================================================================
  // Idea 4: isómeros y nombres
  // ---------- cual-isomero (1) ---------- [de, isómeros, misma molécula escrita de otra forma, un C más, dos H menos]
  const ISO = { ahoraTu: [
    ['CH₃–CH₂–CH₂–CH₃', ['CH₃–CH(CH₃)–CH₃'], ['CH₃–(CH₂)₂–CH₃'], ['CH₃–CH(CH₃)–CH₂–CH₃', 'CH₃–CH₂–CH₃'], ['CH₂=CH–CH₂–CH₃']],
    ['CH₃–CH₂–CH₂–CH₂–CH₃', ['CH₃–C(CH₃)₂–CH₃', 'CH₃–CH(CH₃)–CH₂–CH₃'], ['CH₃–(CH₂)₃–CH₃'], ['CH₃–CH(CH₃)–CH₂–CH₂–CH₃', 'CH₃–CH(CH₃)–CH₃'], ['CH₃–CH=CH–CH₂–CH₃']],
    ['CH₃–CH(CH₃)–CH₂–CH₃', ['CH₃–C(CH₃)₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–CH₃'], ['CH₃–CH₂–CH(CH₃)–CH₃'], ['CH₃–CH(CH₃)–CH(CH₃)–CH₃', 'CH₃–CH(CH₃)–CH₃'], ['CH₃–C(CH₃)=CH–CH₃']],
    ['CH₂=CH–CH₂–CH₃', ['CH₃–CH=CH–CH₃', 'CH₂=C(CH₃)–CH₃'], ['CH₃–CH₂–CH=CH₂'], ['CH₂=CH–CH₂–CH₂–CH₃', 'CH₂=CH–CH₃'], ['CH≡C–CH₂–CH₃']]],
  resuelve: [
    ['CH₃–CH(CH₃)–CH₂–CH₂–CH₃', ['CH₃–CH₂–CH(CH₃)–CH₂–CH₃', 'CH₃–CH(CH₃)–CH(CH₃)–CH₃'], ['CH₃–CH₂–CH₂–CH(CH₃)–CH₃'], ['CH₃–CH(CH₃)–CH₂–CH₃', 'CH₃–CH(CH₃)–CH₂–CH₂–CH₂–CH₃'], ['CH₃–C(CH₃)=CH–CH₂–CH₃']],
    ['CH≡C–CH₂–CH₂–CH₃', ['CH₃–C≡C–CH₂–CH₃'], ['CH₃–CH₂–CH₂–C≡CH'], ['CH≡C–CH₂–CH₃', 'CH≡C–CH₂–CH₂–CH₂–CH₃'], ['CH₂=CH–CH₂–CH₂–CH₃']]] };
  const plana = s => s.replace(/\(CH₂\)([₀-₉])/g, (m, k) => Array(SUB.indexOf(k)).fill('CH₂').join('–'));
  function cualIsomero(rng, banco) {
    const [de, isos, igual, otroC, otroH] = rng.elegir(ISO[banco]), b = rng.elegir(isos), F = inv(plana(de)), f0 = fm(plana(de)), m = rng.elegir(igual);
    const errores = [err('QM-GIRO', m, `Es la misma molécula, escrita de otra forma o leída al revés: cada carbono sigue unido a los mismos vecinos. Un isómero tiene otras uniones.`),
      ...otroC.map(x => err('HC1', x, `Su fórmula es ${fm(x)}: tiene ${inv(x).C} carbonos y no ${F.C}. Un isómero lleva los mismos átomos, ${f0}.`)), ...otroH.map(x => err('QM-FORMULA-GENERAL', x, `Tiene ${F.C} carbonos, pero su fórmula es ${fm(x)}. Cambiar un enlace simple por uno múltiple, o al revés, cambia los H: no es ${f0}.`))];
    const la = fila(plana(de)), lb = fila(b), dif = la !== lb ? `la fila más larga pasa de ${la} a ${lb} carbonos` : /[=≡]/.test(de) ? 'el enlace múltiple está en otro lugar' : 'la rama está en otro carbono';
    return caso({ correcta: b, errores, enunciado: [`Un hidrocarburo es ${de}.`], pregunta: ['¿Cuál de estas estructuras es un isómero suyo?'], datos: [D.iso, D.parentesis],
      solucion: [`Las dos tienen la fórmula ${f0}, pero sus uniones son otras: ${dif}.`, `${de} → ${f0}`],
      pasos: [paso('pide', 'Piden un isómero: los mismos átomos con otras uniones. No vale la misma molécula escrita de otra forma.'), paso('datos', 'Cuento los átomos de la estructura dada.', `${de} → ${f0}`),
        paso('regla', 'Reviso en dos pasos. Primero la fórmula: si cambia, se descarta. Después las uniones: si son las mismas, es la misma molécula.'),
        paso('aplica', `La estructura elegida también es ${f0}, y ${dif}.`, `${b} → ${fm(b)}`), paso('sentido', `Descarto ${m}: tiene la misma fórmula, pero siguiendo sus uniones sale la molécula del enunciado.`)],
      respuesta: b, _datos: { de: plana(de), iso: b, dibuja: plana(de) } }, 'cual-isomero');
  }
  function fila(s) { const m = MH.molecula(s), v = m.at.map(() => []); m.en.forEach(e => { v[e.a].push(e.b); v[e.b].push(e.a); }); let mejor = []; const anda = c => { if (c.length > mejor.length) mejor = c; for (const o of v[c[c.length - 1]]) if (m.at[o].el === 'C' && !c.includes(o)) anda([...c, o]); }; m.at.forEach((a, i) => { if (a.el === 'C') anda([i]); }); return mejor.length; }
  // ---------- nombre-cadena (2) ---------- [estructura, nombre, largo, ramas en palabras, errores [código, nombre, por qué]]
  const NOMBRES = { ahoraTu: [
    ['CH₃–CH₂–CH₂–CH(CH₃)–CH₃', '2-metilpentano', 5, 'un metil en el 2', [['HC2', '4-metilpentano', 'Numeraste desde la izquierda y la rama quedó en el 4. Desde la derecha queda en el 2, y se elige el número más bajo.'], ['HC1', 'hexano', 'Contaste los seis carbonos como si fueran una fila. Uno de ellos cuelga: es una rama, no parte de la cadena.'], ['QM-NOMBRE-SIN-NUMERO', 'metilpentano', 'Falta decir de qué carbono cuelga el metil: en el 2 y en el 3 son moléculas distintas.'], ['QM-RAMA-ETIL', '2-etilpentano', 'La rama es CH₃, de un carbono: metil. Etil sería CH₂–CH₃.']]],
    ['CH₃–CH(CH₂–CH₃)–CH₂–CH₃', '3-metilpentano', 5, 'un metil en el 3', [['HC1', '2-etilbutano', 'Tomaste como cadena la fila escrita, de cuatro. Entrando por el CH₂–CH₃ que cuelga sale una de cinco, y la cadena principal es la más larga.'], ['HC1', 'hexano', 'Contaste los seis carbonos en una fila. Siguiendo uniones, la fila más larga tiene cinco.'], ['QM-NOMBRE-NUMERO', '2-metilpentano', 'La rama cuelga del carbono del medio de los cinco: es el 3 por los dos lados.'], ['QM-RAMA-ETIL', '3-etilpentano', 'Una vez elegida la cadena de cinco, lo que cuelga es un CH₃: metil, no etil.']]],
    ['CH₃–C(CH₃)₂–CH₂–CH₃', '2,2-dimetilbutano', 4, 'dos metil en el 2', [['HC2', '3,3-dimetilbutano', 'Numeraste desde el extremo más lejano a las ramas y quedaron en el 3. Desde el otro lado quedan en el 2.'], ['QM-NOMBRE-REPITE', '2-dimetilbutano', 'Hay dos metil y cada uno lleva su número, aunque se repita: 2,2.'], ['QM-RAMA-ETIL', '2-etilbutano', 'Del carbono 2 no cuelga un CH₂–CH₃: cuelgan dos CH₃ separados.'], ['HC1', 'hexano', 'Contaste los seis carbonos en una fila. La fila más larga tiene cuatro; los otros dos son ramas.']]],
    ['CH₃–CH(CH₃)–CH(CH₃)–CH₂–CH₃', '2,3-dimetilpentano', 5, 'dos metil, en el 2 y el 3', [['HC2', '3,4-dimetilpentano', 'Numeraste desde la derecha y salieron 3 y 4. Desde la izquierda salen 2 y 3, más bajos.'], ['QM-RAMAS-SUELTAS', '2-metil-3-metilpentano', 'Dos ramas iguales no se nombran por separado: se juntan con di-, después de sus dos números.'], ['HC1', 'heptano', 'Contaste los siete carbonos en una fila. La fila más larga tiene cinco.'], ['QM-NOMBRE-NUMERO', '2,2-dimetilpentano', 'Los dos CH₃ cuelgan de carbonos vecinos, no del mismo: van en el 2 y en el 3.']]],
    ['CH₃–CH₂–CH=CH–CH₃', 'pent-2-eno', 5, 'el doble entre el 2 y el 3', [['HC2', 'pent-3-eno', 'Numeraste desde la izquierda y el doble empezó en el 3. Desde la derecha empieza en el 2, que es menor.'], ['HC3', 'pentano', 'La terminación -ano dice que solo hay enlaces simples. El doble cambia la terminación a -eno, con su número.'], ['QM-NOMBRE-TERMINA', 'pent-2-ino', 'La terminación -ino es de un enlace triple. Aquí el enlace tiene dos líneas.'], ['QM-NOMBRE-NUMERO', 'pent-1-eno', 'El doble no está en el extremo: ningún carbono del doble es CH₂.']]],
    ['CH₂=CH–CH(CH₃)–CH₃', '3-metilbut-1-eno', 4, 'el doble en el 1 y un metil en el 3', [['HC2', '2-metilbut-3-eno', 'Numeraste para bajar el número de la rama. El doble tiene preferencia: su número va primero.'], ['HC3', '2-metilbutano', 'Ese nombre termina en -ano: dice que no hay dobles. Se perdió el doble enlace.'], ['HC1', 'pent-1-eno', 'Contaste los cinco carbonos en una fila. La cadena tiene cuatro y uno cuelga.'], ['QM-NOMBRE-NUMERO', '2-metilbut-1-eno', 'El carbono 2 es el segundo del doble y no tiene ramas: la rama cuelga del siguiente, el 3.']]]],
  resuelve: [
    ['CH₃–CH₂–CH(CH₃)–CH₂–CH₂–CH₃', '3-metilhexano', 6, 'un metil en el 3', [['HC2', '4-metilhexano', 'Numerando desde la derecha la rama queda en el 4. Desde la izquierda queda en el 3, que es menor.'], ['HC1', 'heptano', 'Contaste los siete carbonos en una fila. La fila más larga tiene seis.'], ['QM-NOMBRE-SIN-NUMERO', 'metilhexano', 'Falta el número: en el 2 y en el 3 son moléculas distintas.'], ['QM-RAMA-ETIL', '3-etilhexano', 'La rama es CH₃, de un solo carbono: metil.']]],
    ['CH₃–CH(CH₃)–CH₂–CH(CH₃)–CH₃', '2,4-dimetilpentano', 5, 'dos metil, en el 2 y el 4', [['HC1', 'heptano', 'Contaste los siete carbonos en una fila. La fila más larga tiene cinco.'], ['QM-NOMBRE-REPITE', '2-dimetilpentano', 'Cada rama lleva su número, y aquí son dos: 2 y 4.'], ['QM-RAMAS-SUELTAS', '2-metil-4-metilpentano', 'Dos ramas iguales se juntan con di- después de sus números.'], ['QM-NOMBRE-NUMERO', '2,3-dimetilpentano', 'Entre los dos carbonos con rama hay un CH₂: no son vecinos.']]],
    ['CH₃–CH₂–C≡C–CH₂–CH₂–CH₃', 'hept-3-ino', 7, 'el triple entre el 3 y el 4', [['HC2', 'hept-4-ino', 'Numeraste desde la derecha y el triple empezó en el 4. Desde la izquierda empieza en el 3, que es menor.'], ['QM-NOMBRE-TERMINA', 'hept-3-eno', 'La terminación -eno es de un enlace doble. Aquí hay tres líneas.'], ['HC3', 'heptano', 'La terminación -ano dice que solo hay enlaces simples. Se perdió el triple.'], ['QM-NOMBRE-NUMERO', 'hept-2-ino', 'El triple empieza después de CH₃–CH₂–, en el tercer carbono.']]]] };
  const TERM = s => (/=/.test(s) ? ['-eno', 'tiene un enlace doble'] : /≡/.test(s) ? ['-ino', 'tiene un enlace triple'] : ['-ano', 'solo tiene enlaces simples']);
  function nombreCadena(rng, banco) {
    const [s, nom, L, donde, malos] = rng.elegir(NOMBRES[banco]), T = TERM(s);
    return caso({ correcta: nom, errores: malos.map(m => err(...m)), enunciado: [`La fórmula semidesarrollada de un hidrocarburo es ${s}.`], pregunta: ['¿Cuál es su nombre?'], datos: [D.raices, D.ramas, T[0] === '-ano' ? D.num : 'La cadena se numera desde el extremo más cercano al enlace doble o triple; termina en -eno o en -ino'],
      solucion: [`La fila más larga tiene ${L} carbonos y ${T[1]}: termina en ${T[0]}. Con la numeración más baja, lleva ${donde}.`, `${s} → ${nom}`],
      pasos: [paso('pide', 'Piden el nombre: tiene que decir el largo de la cadena, qué enlaces lleva y dónde va cada rama.'), paso('datos', 'Sigo las uniones y busco la fila de carbonos más larga, aunque no esté escrita en línea recta.', s),
        paso('regla', `Con ${L} carbonos, la raíz es ${{ 4: 'but-', 5: 'pent-', 6: 'hex-', 7: 'hept-' }[L]}. Como ${T[1]}, termina en ${T[0]}. Después numero desde el extremo que da los números más bajos.`),
        paso('aplica', `Numerada así, la molécula lleva ${donde}.`, nom), paso('sentido', `Reconstruyo la molécula desde el nombre: sale la misma estructura, con fórmula ${fm(s)}.`)],
      respuesta: nom, _datos: { s, dibuja: s } }, 'nombre-cadena');
  }
  // ---------- isomero-por-nombre (3) ----------
  const TABLA = { hexano: [6, 0], heptano: [7, 0], octano: [8, 0], '2-metilpentano': [6, 0], '3-metilpentano': [6, 0], '2,2-dimetilbutano': [6, 0], '2,3-dimetilbutano': [6, 0], '2-metilhexano': [7, 0], '3-metilhexano': [7, 0], '2,3-dimetilpentano': [7, 0], '2,4-dimetilpentano': [7, 0], '3-etilpentano': [7, 0],
    '2,2,3-trimetilbutano': [7, 0], '2-metilbutano': [5, 0], '2,2-dimetilpropano': [5, 0], pentano: [5, 0], 'hex-1-eno': [6, 1], ciclohexano: [6, 1], '2-metilpent-1-eno': [6, 1], metilciclopentano: [6, 1], 'hept-1-eno': [7, 1], '2,2,4-trimetilpentano': [8, 0], '3-metilheptano': [8, 0], 'pent-1-eno': [5, 1], ciclopentano: [5, 1], '2-metilbut-2-eno': [5, 1] };
  const PARTES = { hexano: '6', heptano: '7', octano: '8', pentano: '5', 'hex-1-eno': '6', 'hept-1-eno': '7', 'pent-1-eno': '5', ciclohexano: '6', ciclopentano: '5', '2-metilpent-1-eno': '5 + 1', metilciclopentano: '5 + 1', '2-metilbut-2-eno': '4 + 1' };
  const partes = nom => { if (PARTES[nom]) return PARTES[nom]; const L = { prop: 3, but: 4, pent: 5, hex: 6, hept: 7 }[/(prop|but|pent|hex|hept)ano$/.exec(nom)[1]]; const m = /trimetil/.test(nom) ? '1 + 1 + 1' : /dimetil/.test(nom) ? '1 + 1' : /etil(?=pent)/.test(nom) && !/metil/.test(nom) ? '2' : '1'; return `${L} + ${m}`; };
  const fNom = nom => { const [c, q] = TABLA[nom]; return CH(c, 2 * c + 2 - 2 * q); };
  const NOMISO = { ahoraTu: ['2,2-dimetilbutano', '3-metilhexano', '2,4-dimetilpentano', '2-metilpentano', 'hex-1-eno', '3-etilpentano'], resuelve: ['2,3-dimetilbutano', '2-metilhexano', 'pent-1-eno'] };
  function isomeroPorNombre(rng, banco) {
    const de = rng.elegir(NOMISO[banco]), f0 = fNom(de), [c0, q0] = TABLA[de], bien = rng.elegir(Object.keys(TABLA).filter(x => x !== de && fNom(x) === f0)), cuantos = nom => { const p = partes(nom), t = TABLA[nom][0]; return p.includes('+') ? `${p} = ${t}` : `${t}`; };
    const malos = rng.barajar(Object.keys(TABLA).filter(x => fNom(x) !== f0 && Math.abs(TABLA[x][0] - c0) <= 1)).slice(0, 6);
    const errores = malos.map(x => { const [c] = TABLA[x]; return err(c === c0 ? 'QM-FORMULA-GENERAL' : 'HC1', x, c === c0 ? `Tiene ${cuantos(x)} carbonos, como el del enunciado, pero su fórmula es ${fNom(x)}. Un anillo o un doble quita 2 H, y ${q0 ? 'a este no le faltan' : 'el del enunciado no tiene ninguno de los dos'}.` : `Suma sus carbonos: ${cuantos(x)}. Su fórmula es ${fNom(x)}, y se busca una con ${c0} carbonos.`); });
    return caso({ correcta: bien, errores, enunciado: [`Se busca un isómero del ${de}.`], pregunta: ['¿Cuál de estos compuestos lo es?'], datos: [D.iso, D.raices, D.ramas, D.pares],
      solucion: [`El ${de} tiene ${cuantos(de)} carbonos y fórmula ${f0}. El ${bien} tiene ${cuantos(bien)}, con la misma fórmula y otras uniones.`, `${bien} → ${fNom(bien)}`],
      pasos: [paso('pide', 'Piden un isómero, y solo hay nombres. De cada nombre hay que sacar la fórmula molecular.'), paso('datos', `En ${de}, sumo los carbonos de la cadena y los de las ramas: ${cuantos(de)}.`, `${de} → ${f0}`),
        paso('regla', 'La raíz da los carbonos de la cadena, y cada metil suma 1 y cada etil, 2. Un anillo (ciclo-) o un doble (-eno) quita 2 H. Isómeros: misma fórmula, otro nombre.'),
        paso('aplica', `En ${bien} hay ${cuantos(bien)} carbonos, y la fórmula coincide.`, `${bien} → ${fNom(bien)}`), paso('sentido', `Dos nombres distintos con la misma fórmula ${f0} son dos moléculas con otras uniones: isómeros.`)],
      respuesta: bien, _datos: { de, bien } }, 'isomero-por-nombre');
  }

  // =====================================================================================================================
  // Idea 5: cis, trans y el espejo
  // [nombre, estructura, grupos del carbono izquierdo, grupos del derecho]
  const ALQ = { ahoraTu: [['but-2-eno', 'CH₃–CH=CH–CH₃', ['CH₃', 'H'], ['H', 'CH₃']], ['but-1-eno', 'CH₂=CH–CH₂–CH₃', ['H', 'H'], ['H', 'CH₂–CH₃']], ['pent-2-eno', 'CH₃–CH=CH–CH₂–CH₃', ['CH₃', 'H'], ['H', 'CH₂–CH₃']], ['2-metilbut-2-eno', 'CH₃–C(CH₃)=CH–CH₃', ['CH₃', 'CH₃'], ['H', 'CH₃']], ['1,2-dibromoeteno', 'CHBr=CHBr', ['H', 'Br'], ['H', 'Br']], ['1,1-dicloroeteno', 'CCl₂=CH₂', ['Cl', 'Cl'], ['H', 'H']], ['pent-1-eno', 'CH₂=CH–CH₂–CH₂–CH₃', ['H', 'H'], ['H', 'CH₂–CH₂–CH₃']]],
    resuelve: [['hex-3-eno', 'CH₃–CH₂–CH=CH–CH₂–CH₃', ['CH₃–CH₂', 'H'], ['H', 'CH₂–CH₃']], ['propeno', 'CH₂=CH–CH₃', ['H', 'H'], ['H', 'CH₃']], ['hex-2-eno', 'CH₃–CH=CH–CH₂–CH₂–CH₃', ['CH₃', 'H'], ['H', 'CH₂–CH₂–CH₃']], ['2-metilpropeno', 'CH₂=C(CH₃)–CH₃', ['H', 'H'], ['CH₃', 'CH₃']]] };
  // ---------- revisa-doble (1) ----------
  function revisaDoble(rng, banco) {
    const [nom, s, a, b] = rng.elegir(ALQ[banco]), ia = a[0] !== a[1], ib = b[0] !== b[1], si = ia && ib, rep = !ia ? a : b, lado = !ia ? 'izquierdo' : 'derecho';
    const T = { si: 'Sí: cada carbono del doble lleva dos grupos distintos', no: 'No: un carbono del doble lleva dos grupos iguales', todo: 'Sí: todo enlace doble los tiene', hal: 'No: solo los tienen los que llevan halógenos', largo: 'No: hace falta una cadena de seis carbonos o más' };
    const errores = [si ? err('HC4', T.no, `Revisa los dos: el izquierdo lleva ${a[0]} y ${a[1]}, y el derecho, ${b[0]} y ${b[1]}. En ninguno se repite el grupo.`) : err('HC4', T.si, `El carbono ${lado} lleva ${rep[0]} dos veces. Si los cambias de lugar, la molécula queda igual: no hay dos isómeros.`),
      err('HC4', T.todo, si ? 'La respuesta es sí, pero la razón es otra: el propeno tiene un doble y no tiene cis ni trans. Deciden los grupos de cada carbono.' : `El doble enlace no basta. Aquí el carbono ${lado} repite grupo, y al cambiarlos de lugar no sale otra molécula.`),
      err('HC4', T.hal, 'Los halógenos no deciden: el but-2-eno solo tiene C y H, y existe como cis y como trans. Se comparan los dos grupos de cada carbono.'), err('HC4', T.largo, 'El largo de la cadena no decide. El but-2-eno, con cuatro carbonos, tiene cis y trans. Se miran los grupos de cada carbono del doble.')];
    return caso({ correcta: si ? T.si : T.no, errores, enunciado: [`El ${nom} es ${s}.`], pregunta: ['¿Tiene isómeros cis y trans?'], datos: [D.cis, D.grupo],
      solucion: [si ? 'En los dos carbonos del doble los grupos son distintos, así que hay dos maneras de colocarlos.' : `El carbono ${lado} del doble lleva dos grupos iguales: cambiarlos de lugar deja la misma molécula.`, `${a[0]} ${ia ? '≠' : '='} ${a[1]};  ${b[0]} ${ib ? '≠' : '='} ${b[1]}`],
      pasos: [paso('pide', `Piden saber si el ${nom} puede existir de dos formas, cis y trans.`), paso('datos', `Busco el doble y anoto los grupos de cada carbono. El izquierdo lleva ${a[0]} y ${a[1]}; el derecho, ${b[0]} y ${b[1]}.`, s),
        paso('regla', 'El doble no gira, así que cada grupo se queda de su lado. Pero solo se nota la diferencia si los dos grupos de cada carbono son distintos.'),
        paso('aplica', si ? 'Los dos carbonos cumplen.' : `El carbono ${lado} no cumple, y con uno basta para que no haya.`, `${a[0]} ${ia ? '≠' : '='} ${a[1]}   ·   ${b[0]} ${ib ? '≠' : '='} ${b[1]}`),
        paso('sentido', si ? 'Cambio de lado los dos grupos de un carbono y sale otra molécula, que no se superpone con la primera.' : `Cambio de lado los dos grupos del carbono ${lado} y el dibujo queda igual: es la misma molécula.`)],
      respuesta: si ? `Sí: el ${nom} tiene cis y trans` : `No: el ${nom} no tiene cis ni trans`, _datos: { s, nom, a, b } }, 'revisa-doble');
  }
  // ---------- cual-cis-trans (2) ----------
  const CT = { ahoraTu: ['CH₃–CH=CH–CH₂–CH₃', 'CHCl=CHCl', 'CH₃–CH₂–CH=CH–CH₂–CH₃', 'CH₃–CH=CH–CH(CH₃)–CH₃'], resuelve: ['CH₃–CH=CHBr', 'CH₃–CH₂–CH=CH–CH₂–CH₂–CH₃'] };
  const SIN_CT = [['CH₂=CH–CH₂–CH₃', 'El carbono del extremo lleva dos H: al cambiarlos de lugar queda la misma molécula.'], ['CH₃–C(CH₃)=CH–CH₃', 'El carbono izquierdo del doble lleva dos CH₃: repite grupo.'], ['CH₂=C(CH₃)–CH₂–CH₃', 'El carbono del extremo lleva dos H. Con un carbono que repita grupo, no hay dos isómeros.'],
    ['CH₃–CH₂–CH₂–CH₃', 'No tiene enlace doble. Un enlace simple gira, así que no fija ningún grupo de un lado.'], ['CH₃–C≡C–CH₃', 'En un triple, cada carbono tiene un solo grupo más y todo queda en línea: no hay lados que comparar.'], ['CCl₂=CHCl', 'El carbono izquierdo lleva dos Cl: tener halógenos no basta si el grupo se repite.'], ['CH₂Cl–CH₂Cl', 'Lleva dos Cl, pero el enlace entre los carbonos es simple y gira: es una sola molécula.']];
  function cualCisTrans(rng, banco) {
    const s = rng.elegir(CT[banco]), malos = rng.barajar(SIN_CT).slice(0, 6), [iz, de] = s.split('='), gi = [iz.replace(/–?CH?(Cl|Br)?$/, m => (m.match(/Cl|Br/) || [''])[0]) || 'H', 'H'], gd = [de.replace(/^CH(–)?/, '') || 'H', 'H'];
    return caso({ correcta: s, errores: malos.map(([a, b]) => err('HC4', a, b)), enunciado: ['Entre estos compuestos, uno solo existe como cis y como trans.'], pregunta: ['¿Cuál es?'], datos: [D.cis, D.grupo],
      solucion: ['Tiene un enlace doble y en cada carbono del doble los dos grupos son distintos: un H y otro que no es H.', `${gi[0]} ≠ H;  ${gd[0]} ≠ H`],
      pasos: [paso('pide', 'Piden el compuesto que tiene dos isómeros, cis y trans.'), paso('datos', 'Miro las estructuras una por una. Descarto primero las que no tienen un enlace doble, porque un enlace simple gira.'),
        paso('regla', 'En las que quedan, miro los dos carbonos del doble. Cada uno debe llevar dos grupos distintos; si uno repite, se descarta.'), paso('aplica', `En ${s}, el carbono izquierdo lleva ${gi[0]} y H, y el derecho, ${gd[0]} y H.`, `${gi[0]} ≠ H   ·   ${gd[0]} ≠ H`),
        paso('sentido', `Con los dos H del mismo lado es el cis; con los H en lados opuestos, el trans. Son dos moléculas distintas de ${s}.`)],
      respuesta: s, _datos: { s, malos: malos.map(m => m[0]) } }, 'cual-cis-trans');
  }
  // ---------- carbono-quiral (3) ----------
  const QUI = { ahoraTu: [['CH₃–CHCl–CH₂–CH₃', 'H, Cl, CH₃ y CH₂–CH₃'], ['CH₃–CHBr–CH₂–CH₃', 'H, Br, CH₃ y CH₂–CH₃'], ['CH₃–CH₂–CH(CH₃)–CH₂–CH₂–CH₃', 'H, CH₃, CH₂–CH₃ y CH₂–CH₂–CH₃'], ['CH₃–CHCl–CH₂–CH₂–CH₃', 'H, Cl, CH₃ y CH₂–CH₂–CH₃']],
    resuelve: [['CH₂=CH–CH(CH₃)–CH₂–CH₃', 'H, CH₃, CH=CH₂ y CH₂–CH₃'], ['CH₃–CHBr–CH(CH₃)–CH₃', 'H, Br, CH₃ y CH(CH₃)–CH₃']] };
  const NO_QUI = [['CH₃–CHCl–CH₃', 'El carbono del medio lleva H y Cl, pero también dos CH₃ iguales: solo hay tres grupos distintos.'], ['CH₃–CH₂–CHCl–CH₂–CH₃', 'El carbono con Cl está unido a dos grupos CH₂–CH₃ iguales, uno a cada lado.'], ['CH₂Cl–CH₂–CH₂–CH₃', 'El carbono con Cl es CH₂Cl: lleva dos H iguales.'], ['CH₃–CCl₂–CH₂–CH₃', 'El segundo carbono lleva dos Cl iguales.'],
    ['CH₃–CH(CH₃)–CH₂–CH₃', 'El carbono con la rama lleva un H y un CH₂–CH₃, pero también dos CH₃ iguales.'], ['CH₃–CH₂–CH(CH₃)–CH₂–CH₃', 'El carbono del medio lleva dos grupos CH₂–CH₃ iguales, uno a cada lado.'], ['CH₃–C(CH₃)₂–CH₂–CH₃', 'El segundo carbono lleva tres CH₃ iguales.']];
  function carbonoQuiral(rng, banco) {
    const [s, g] = rng.elegir(QUI[banco]), malos = rng.barajar(NO_QUI).slice(0, 6);
    return caso({ correcta: s, errores: malos.map(([a, b]) => err('QM-QUIRAL', a, b)), enunciado: ['Entre estos compuestos, uno solo tiene un carbono quiral.'], pregunta: ['¿Cuál es?'], datos: [D.quiral, D.grupo],
      solucion: ['Tiene un carbono unido a cuatro grupos distintos. Por eso la molécula y su imagen en el espejo no encajan.', `Grupos: ${g}`],
      pasos: [paso('pide', 'Piden la molécula que tiene un carbono con cuatro grupos distintos.'), paso('datos', 'Descarto rápido los carbonos que no pueden serlo: CH₃ y CH₂ llevan H repetidos, y un carbono con doble enlace tiene solo tres vecinos.'),
        paso('regla', 'En los carbonos que quedan comparo el grupo entero, no el primer átomo: CH₃ y CH₂–CH₃ empiezan con C, pero son distintos.'), paso('aplica', `En ${s} hay un carbono con ${g}: los cuatro son distintos.`, g.replace(' y ', ', ')),
        paso('sentido', 'Las otras repiten algún grupo en cada carbono. Entonces la molécula encaja con su imagen en el espejo, y no hay isómeros ópticos.')],
      respuesta: s, _datos: { s, malos: malos.map(m => m[0]) } }, 'carbono-quiral');
  }

  // =====================================================================================================================
  // Idea 6: reacciones
  const REAC = { ahoraTu: [['CH₂=CH–CH₃ + Br₂ → CH₂Br–CHBr–CH₃', 'adicion'], ['C₂H₆ + Cl₂ → C₂H₅Cl + HCl', 'sustitucion'], ['CH₃–CH₂Br + KOH → CH₂=CH₂ + KBr + H₂O', 'eliminacion'], ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 'combustion'], ['HC≡CH + 2 H₂ → CH₃–CH₃', 'adicion'], ['C₆H₆ + Br₂ → C₆H₅Br + HBr', 'sustitucion'], ['CH₃–CH(OH)–CH₃ → CH₂=CH–CH₃ + H₂O', 'eliminacion'], ['2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O', 'combustion']],
    resuelve: [['CH₃–CH=CH–CH₃ + H₂ → CH₃–CH₂–CH₂–CH₃', 'adicion'], ['C₃H₈ + Br₂ → C₃H₇Br + HBr', 'sustitucion'], ['CH₃–CH₂–CH₂OH → CH₃–CH=CH₂ + H₂O', 'eliminacion'], ['C₅H₁₂ + 8 O₂ → 5 CO₂ + 6 H₂O', 'combustion']] };
  const NOMR = { adicion: 'Adición', sustitucion: 'Sustitución', eliminacion: 'Eliminación', combustion: 'Combustión' };
  const PORQ = { adicion: 'El enlace múltiple se abre y lo que llega queda unido a sus dos carbonos: sale una sola molécula.', sustitucion: 'Un H sale de la molécula y un halógeno ocupa su lugar. El H se va unido al otro halógeno.', eliminacion: 'Salen átomos de dos carbonos vecinos y entre esos carbonos aparece un enlace doble.', combustion: 'El hidrocarburo arde con O₂: su carbono termina en CO₂ y su hidrógeno, en agua.' };
  const NOES = { adicion: 'En una adición se abre un doble o un triple y todo queda en una molécula. Aquí eso no pasa.', sustitucion: 'En una sustitución un átomo ocupa el lugar de otro y los dobles no cambian. Aquí no hay ese cambio de un átomo por otro.', eliminacion: 'En una eliminación aparece un doble que antes no estaba. Aquí ningún producto gana un doble enlace entre carbonos.', combustion: 'En una combustión el reactivo que acompaña al hidrocarburo es O₂. Aquí no participa.' };
  function tipoReaccion(rng, banco) {
    const [ec, t] = rng.elegir(REAC[banco]);
    return caso({ correcta: NOMR[t], errores: Object.keys(NOMR).filter(k => k !== t).map(k => err('QM-REACCION', NOMR[k], NOES[k])), enunciado: [`Observa la reacción: ${ec}.`], pregunta: ['¿Qué tipo de reacción es?'], datos: [D.tipos, D.tipos2],
      solucion: [PORQ[t], `${ec.split(' → ')[0]} → ${NOMR[t].toLowerCase()}`],
      pasos: [paso('pide', 'Piden el tipo de reacción, que depende de lo que les pasa a los enlaces del hidrocarburo o de su derivado.'), paso('datos', 'Comparo los dos lados: qué enlaces múltiples hay antes y después, y cuántas sustancias salen.', ec),
        paso('regla', 'Doble que se abre, adición. Doble que aparece, eliminación. Un átomo por otro, sustitución. Con O₂ y productos CO₂ y agua, combustión.'), paso('aplica', PORQ[t]), paso('sentido', 'Reviso los átomos de cada elemento: hay los mismos a los dos lados. Cambian las uniones, no los átomos.')],
      respuesta: NOMR[t], _datos: { ec, t } }, 'tipo-reaccion');
  }
  // ---------- producto-adicion (2) ----------
  const ALKS = { ahoraTu: [['but-2-eno', 4], ['propeno', 3], ['pent-1-eno', 5], ['hex-3-eno', 6]], resuelve: [['eteno', 2], ['hept-1-eno', 7]] };
  const X2 = [{ t: 'Br₂', a: 'Br', dH: 0, R: 'Br₂', sus: ['Br', 'HBr'] }, { t: 'Cl₂', a: 'Cl', dH: 0, R: 'Cl₂', sus: ['Cl', 'HCl'] }, { t: 'HCl', a: 'Cl', dH: 1, R: 'Cl' }, { t: 'HBr', a: 'Br', dH: 1, R: 'Br' }, { t: 'H₂O', a: 'O', dH: 2, R: 'O' }];
  function productoAdicion(rng, banco) {
    const [nom, n] = rng.elegir(ALKS[banco]), X = rng.elegir(X2), h = 2 * n, bien = CH(n, h + X.dH, X.R), doble = X.dH === 0;
    const errores = [doble && err('QM-SUSTITUYE', CH(n, h - 1, X.sus[0]), `Cambiaste un H por un ${X.a}, y saldría ${X.sus[1]}. Eso es una sustitución. En la adición el doble se abre y no sale ningún átomo.`), doble && err('QM-ADICION-UNO', CH(n, h, X.a), `Pusiste un solo ${X.a}. La molécula ${X.t} trae dos, y cada carbono del doble recibe uno.`),
      err('QM-ADICION-H2', CH(n, h + 2), `${CH(n, h + 2)} sale si se agrega H₂. Aquí lo que entra es ${X.t}, y sus átomos quedan en el producto.`), err('QM-ADICION-MAS-H', CH(n, h + 2 + X.dH, X.R), `Sobran 2 H: entraron los átomos de ${X.t} y además H₂. Al abrirse, el doble solo recibe una molécula.`),
      !doble && err('QM-ADICION-PIERDE', X.a === 'O' ? CH(n, h, 'O') : CH(n, h - 1, X.a), X.a === 'O' ? 'Contaste el O, pero perdiste los 2 H del agua. En la adición el agua entra entera.' : `Pusiste el ${X.a} en lugar de un H. En la adición nada sale: entran el H y el ${X.a}.`), !doble && err('QM-ADICION-SIN-H', X.a === 'O' ? CH(n, h + 1, 'O') : CH(n, h, X.a), X.a === 'O' ? 'Contaste el OH y faltó el otro H del agua, que queda unido al otro carbono.' : `Contaste el ${X.a} y faltó el H que venía con él: queda unido al otro carbono del doble.`),
      doble && err('QM-ADICION-PIERDE-H', CH(n, h - 2, X.R), `Quitaste 2 H para poner los dos ${X.a}. Los lugares nuevos salen del doble que se abre: no hay que quitar ningún H.`)];
    return caso({ correcta: bien, errores, enunciado: [`El ${nom}, ${CH(n, h)}, tiene un enlace doble. Reacciona con ${X.t} por adición.`], pregunta: ['¿Cuál es la fórmula molecular del producto?'], datos: [D.adicion, `En esta reacción, cada molécula de ${CH(n, h)} recibe una de ${X.t}`],
      solucion: [`El doble se abre y deja un lugar libre en cada carbono. Los átomos de ${X.t} los ocupan y no sale nada: se suman las dos fórmulas.`, `${CH(n, h)} + ${X.t} → ${bien}`],
      pasos: [paso('pide', 'Piden la fórmula del producto, o sea, cuántos átomos de cada elemento tiene.'), paso('datos', `Entran una molécula de ${CH(n, h)} y una de ${X.t}.`), paso('regla', 'En una adición el enlace π se rompe y cada carbono gana un enlace nuevo. Todo lo que entra queda en una sola molécula.'),
        paso('cuentas', 'Sumo los átomos de las dos moléculas.', `${CH(n, h)} + ${X.t}   →   ${bien}`), paso('sentido', `El producto ya no tiene dobles: sus ${n} carbonos llevan ${2 * n + 2} átomos o grupos alrededor, como un alcano de ${n} carbonos.`)],
      respuesta: bien, _datos: { n, X: X.t } }, 'producto-adicion');
  }
  // ---------- moles-h2 (2) ----------
  const HIDRO = { ahoraTu: ['CH₂=CH–CH=CH₂', 'CH₃–C≡CH', 'CH₂=CH–C≡CH', 'CH₂=CH–CH₂–CH₃', 'CH≡C–C≡CH', 'CH₂=C(CH₃)–CH=CH₂'], resuelve: ['CH₃–C≡C–CH₃', 'CH₂=CH–CH₂–CH=CH₂', 'CH₃–CH=CH–C≡CH'] };
  function molesH2(rng, banco) {
    const s = rng.elegir(HIDRO[banco]), T = MH.tipo(s), pi = MH.enlaces(s).pi, m = rng.elegir([2, 3, 5]), t = k => `${k} mol de H₂`, mult = [T.dobles && pl(T.dobles, 'doble', 'dobles'), T.triples && pl(T.triples, 'triple', 'triples')].filter(Boolean).join(' y '), nm = T.dobles + T.triples;
    const fin = CH(inv(s).C, inv(s).H + 2 * pi);
    const errores = [err('QM-H2-UNO', t(m), `${m} mol alcanzaría si cada molécula recibiera una sola de H₂. Aquí cada una tiene ${pl(pi, 'enlace π', 'enlaces π')}.`), err('QM-H2-SIN-MOL', t(pi), `${pi} mol de H₂ es lo que pide 1 mol del hidrocarburo. Aquí hay ${m} mol.`), err('QM-H2-ATOMOS', t(2 * pi * m), `${2 * pi * m} son los moles de átomos de H que entran. Cada molécula de H₂ trae dos átomos: hace falta la mitad de moles.`),
      T.triples && err('QM-TRIPLE-UNO', t(nm * m), `Contaste el triple como si recibiera un solo H₂ y salió ${nm * m}. Un triple tiene dos enlaces π: recibe dos.`), err('QM-H2-LINEAS', t((pi + nm) * m), `Contaste todas las líneas de los enlaces múltiples: ${pi + nm} por molécula. La línea σ no se abre; solo reciben H₂ las π.`), err('QM-H2-UNO-MAS', t((pi + 1) * m), `Usaste ${pi + 1} H₂ por molécula: sobra uno. En la fórmula hay ${pl(pi, 'enlace π', 'enlaces π')}.`)];
    return caso({ correcta: t(pi * m), errores, enunciado: [`Se hidrogenan por completo ${m} mol de ${s}: todos sus enlaces entre carbonos quedan simples.`], pregunta: ['¿Cuántos moles de H₂ se consumen?'], datos: [D.hid, D.dobleE],
      solucion: [`Cada molécula tiene ${mult}: ${pl(pi, 'enlace π', 'enlaces π')}. Recibe ${pl(pi, 'molécula', 'moléculas')} de H₂, y hay ${m} mol.`, `${pi} · ${m} = ${pi * m} mol`],
      pasos: [paso('pide', 'Piden moles de H₂, no de átomos de H, para que no quede ningún enlace múltiple.'), paso('datos', `Hay ${m} mol de un hidrocarburo con ${mult}.`, s), paso('regla', 'Hidrogenar es una adición de H₂. Cada enlace π que se abre recibe una molécula: una en un doble y dos en un triple.'),
        paso('cuentas', `Son ${pi} H₂ por molécula, y lo mismo vale por mol.`, `${pi} · ${m} = ${pi * m} mol`), paso('sentido', `Al final queda el alcano ${fin}. Ganó ${2 * pi} H por molécula, que son ${pl(pi, 'molécula', 'moléculas')} de H₂.`)],
      respuesta: t(pi * m), _datos: { s, m, dibuja: s } }, 'moles-h2');
  }
  // ---------- combustion-o2 (3) ----------
  const QUEMA = { ahoraTu: [['El butano', 4, 10], ['El hexano', 6, 14], ['El eteno', 2, 4], ['El propeno', 3, 6], ['El octano', 8, 18], ['El etino', 2, 2], ['El benceno', 6, 6]], resuelve: [['El pentano', 5, 12], ['El etano', 2, 6], ['El tolueno', 7, 8]] };
  const co = x => String(x).replace('.', ',');
  function combustionO2(rng, banco) {
    const [nom, n, h] = rng.elegir(QUEMA[banco]), m = rng.elegir([1, 2, 4]), por = n + h / 4, v = por * m, t = x => `${co(x)} mol de O₂`;
    const errores = [err('QM-O2-AGUA', t((n + h / 2) * m), `Contaste un O₂ por cada H₂O, y salió ${co((n + h / 2) * m)}. El agua lleva un solo átomo de O: pide medio O₂.`), err('QM-O2-SOLO-C', t(n * m), `${co(n * m)} mol cubre solo el CO₂. Falta el oxígeno que termina en el agua.`), err('QM-O2-ATOMOS', t((2 * n + h / 2) * m), `${co((2 * n + h / 2) * m)} son moles de átomos de O. Cada O₂ trae dos átomos: hay que dividir entre 2.`),
      m > 1 && err('QM-O2-SIN-MOL', t(por), `${co(por)} mol de O₂ es lo que pide 1 mol. Aquí se queman ${m} mol.`), err('QM-O2-H-ENTERO', t((n + h) * m), `Contaste un O₂ por cada H: ${co((n + h) * m)}. Dos H forman un H₂O, que lleva un solo O: hacen falta cuatro H para usar un O₂.`), err('QM-O2-SOLO-H', t((h / 4) * m), `${co((h / 4) * m)} mol cubre solo el agua. Falta el oxígeno que termina en el CO₂.`)];
    return caso({ correcta: t(v), errores, enunciado: [`${nom}, ${CH(n, h)}, se quema por completo. Se tiene${m > 1 ? 'n' : ''} ${m} mol.`], pregunta: ['¿Cuántos moles de O₂ se consumen?'], datos: [D.combu, 'Cada CO₂ lleva 2 átomos de O; cada H₂O, 1; cada O₂, 2'],
      solucion: [`Por cada mol se forman ${n} CO₂ y ${co(h / 2)} H₂O, con ${2 * n} + ${co(h / 2)} = ${co(2 * n + h / 2)} átomos de O. Son ${co(por)} O₂.`, `${co(por)} · ${m} = ${co(v)} mol`],
      pasos: [paso('pide', `Piden los moles de O₂ que gastan ${m} mol de ${CH(n, h)}.`), paso('datos', `Cada molécula tiene ${n} C y ${h} H.`, CH(n, h)), paso('regla', `Balanceo primero el C y después el H. El O se deja para el final, porque está en los dos productos.`, `${CH(n, h)} → ${n} CO₂ + ${co(h / 2)} H₂O`),
        paso('cuentas', `Cuento los O de los productos, los paso a O₂ y multiplico por ${m} mol.`, `(2 · ${n} + ${co(h / 2)}) / 2 = ${co(por)}   →   ${co(por)} · ${m} = ${co(v)} mol`), paso('sentido', `${Number.isInteger(por) ? 'Sale un número entero, así que la ecuación queda con coeficientes enteros.' : 'Un coeficiente con decimales no es un error: habla de moles. Si se quieren enteros, se multiplica toda la ecuación.'} El O₂ sale mayor que ${co(n * m)}, lo que pide el carbono solo.`)],
      respuesta: t(v), _datos: { n, h, m } }, 'combustion-o2');
  }

  const CONSTRUIR = { 'hibridacion-carbono': hibridacionCarbono, 'familia-formula': familiaFormula, 'sigma-pi': sigmaPi, 'semi-molecular': semiMolecular, 'anillo-formula': anilloFormula, 'faltan-h': faltanH,
    'cual-aromatico': cualAromatico, 'electrones-pi': electronesPi, 'conteo-aromatico': conteoAromatico, 'cual-isomero': cualIsomero, 'nombre-cadena': nombreCadena, 'isomero-por-nombre': isomeroPorNombre,
    'revisa-doble': revisaDoble, 'cual-cis-trans': cualCisTrans, 'carbono-quiral': carbonoQuiral, 'tipo-reaccion': tipoReaccion, 'producto-adicion': productoAdicion, 'moles-h2': molesH2, 'combustion-o2': combustionO2 };
  const TIPOS_POR_IDEA = {
    'carbono-enlaces': ['hibridacion-carbono', 'familia-formula', 'sigma-pi'],
    'formulas-cadenas': ['semi-molecular', 'anillo-formula', 'faltan-h'],
    aromaticos: ['cual-aromatico', 'electrones-pi', 'conteo-aromatico'],
    'isomeros-estructurales': ['cual-isomero', 'nombre-cadena', 'isomero-por-nombre'],
    'cis-trans-optica': ['revisa-doble', 'cual-cis-trans', 'carbono-quiral'],
    'reacciones-organicas': ['tipo-reaccion', 'producto-adicion', 'moles-h2', 'combustion-o2'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) tipos.forEach((t, i) => { IDEA_DE[t] = idea; NIVEL[t] = i + 1; });
  Object.assign(NIVEL, { 'moles-h2': 2, 'combustion-o2': 3 });
  // «Así se resuelve» no muestra alternativas: en los tipos «¿cuál es?», la lista de compuestos va en el enunciado. Entran la
  // correcta y dos o tres de los otros, primero los que los pasos nombran al descartar.
  const LISTA = new Set(['cual-aromatico', 'cual-isomero', 'isomero-por-nombre', 'cual-cis-trans', 'carbono-quiral']);
  function listaDe(o, pool, rng) {
    const dice = o.pasos.map(p => p.texto).join(' '), corto = t => t.split(':')[0].replace(/^El /, 'el '), va = pool.filter(e => dice.includes(corto(e.texto)));
    return rng.barajar([o.correcta, ...[...va, ...pool.filter(e => !va.includes(e))].slice(0, /:/.test(o.correcta) || o._datos.iso ? 2 : 3).map(e => e.texto)]);
  }
  // Un caso completo de un tipo: con al menos tres errores distintos y sin que la correcta se adivine.
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 300; k++) {
      const o = CONSTRUIR[tipo](rng, banco), vistos = new Set([o.correcta]), pool = [];
      for (const e of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(e.texto)) { vistos.add(e.texto); pool.push(e); }
      const sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (sub) { o.errores = sub; if (LISTA.has(tipo)) o.lista = listaDe(o, pool, rng); return o; }
      if (tipo === 'tipo-reaccion' || tipo === 'revisa-doble') { o.errores = pool.slice(0, 4); return o; }
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, sb, CH, fm, inv, fila, D, CONSTRUIR, construir, TIPOS_POR_IDEA, NIVEL, IDEA_DE, TABLA, NOMBRES, ISO, CT, SIN_CT, QUI, NO_QUI, ALQ, EPI, AROM, partes, fNom };
});
