/*
 * Teoría de «Interés y descuento» (aritmetica.interes-y-descuento). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 15 del plan de calidad (docs/plan-calidad.md §7), cuarta unidad de la rama de proporcionalidad de aritmética,
 * después de «Tanto por ciento y operaciones comerciales».
 * Propuesta: docs/etapa15/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de calcular, pregunta sobre qué dinero se toma la tasa y por cuánto tiempo.
 *   1. interes-simple «Interés simple» (la libreta de ahorros) · 2. simple-compuesto «Interés compuesto» (el depósito a
 *   plazo fijo) · 3. tasas «Tasa nominal y tasa efectiva» (el aviso de la ventanilla) · 4. descuento «Descuento
 *   comercial» (la letra de cambio) · 5. descuento-racional «Descuento racional» (la letra en dos ventanillas) ·
 *   6. vencimiento-comun «Vencimiento común» (dos letras en la línea del tiempo).
 * simple-compuesto, tasas, descuento y vencimiento-comun conservan su id con otra Predice; interes-simple y
 * descuento-racional son nuevas; presente-futuro se fue (hallar el capital desde el monto vive en las ideas 1 y 2, y
 * traer una letra a hoy, en la 5). Se fue el laboratorio (tres-montos, descuento-largo, tres-letras): cada idea aporta su
 * juego. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionIDS, estudiadaIDS).
 * No repite Tanto por ciento (aula, mochila, casaca, chompa, boleta) ni Magnitudes proporcionales.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-interes fija sus papeles y interes-y-descuento.test.js lo
 * comprueba):
 *   o naranja ... el capital C y el valor nominal Vₙ de una letra (V₁, V₂ cuando son varias)
 *   i turquesa .. la tasa r % y su factor (1 + r/100)
 *   f violeta ... lo que se pide y su resultado; en las figuras, solo al resolver
 *   tinta ....... el tiempo t, los periodos n y m, el interés I, el monto M, los descuentos D_c y D_r y el valor actual
 *                 V_a cuando son datos. Sin verde ni carmín.
 * Letras (letras): C, r, t, I, M, n, m, V_n, V_a, D_c, D_r, V. «×» y «÷», nunca «·». La notación es la de los libros y
 * los exámenes del Perú (C, r %, t, I, M; Vn, Va, Dc, Dr); la de antes (P, i, n, F) era la de los libros de finanzas.
 * Errores: AR16 (parcial) y los ID-* de esta unidad (hipótesis; ID-LIN e ID-INV, documentados en Pournara 2013), en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Interés y descuento (10 dic)».
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: saber cuánto gana un dinero prestado o depositado cuando la tasa y el tiempo se leen en la misma unidad.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla el interés con el tiempo en meses o días, el capital desde el monto y el capital desde
 *     dos montos.
 *   Orden de atención: 1.º la libreta y sus filas de cada año · 2.º la lectura (interés por año → total) · 3.º el monto.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «si la tasa es anual y el dinero estuvo 6 meses, ¿cuánto gana?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-interes';
  // Números con coma decimal; los de cuatro cifras sin espacio (1000, no «1 000»); desde cinco, con espacio duro.
  const duro = t => t.replace(/ /g, ' ');
  const sinEsp = (v, t) => (Math.abs(v) < 10000 ? t.replace(/\s/g, '') : duro(t));
  const f0 = v => sinEsp(v, Kit.formatear(v, 0));
  const f2 = v => sinEsp(v, Kit.formatear(v, 2));
  // Un factor, con todos sus decimales (1,1025; 1,08243216): hasta ocho, los que piden las tasas de la unidad.
  const fx = v => String(+(+v).toFixed(8)).replace('.', ',');
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-7;
  const r2 = v => Math.round(v * 100 + 1e-7) / 100;
  // Soles: entero sin decimales («S/ 20»), si no, con dos («S/ 10,50»). El «S/» no se separa de su número.
  const solT = v => (entero(v) ? f0(Math.round(v)) : sinEsp(v, Kit.formatear(r2(v), 2).replace(/,(\d)$/, ',$10')));
  const sol = v => `S/ ${solT(v)}`;
  const pct = v => `${f2(v)} %`;
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // el capital, el valor nominal
  const I = t => ({ v: 'c-i', t: String(t) });   // la tasa y su factor
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const fr = (p, q) => ({ frac: [p, q] });
  const par = x => ({ par: x });
  const C_ = O('C'), R_ = I('r');
  const Vn = { sub: [O('V'), 'n'] }, Va = { sub: ['V', 'a'] }, Dc = { sub: ['D', 'c'] }, Dr = { sub: ['D', 'r'] };
  const R100 = fr(R_, '100');
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  // errores: el valor de cada alternativa incorrecta, por su letra, con la cuenta de su error (lo rehace la prueba propia).
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.fuente) z.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      z.alternativas = o.alternativas;
      z._errores = o.errores || null;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto: negritas(texto) })));
      const letra = 'ABCDE'[o.alternativas.indexOf(o.correcta)];
      if (!o.respuesta[0] || o.respuesta[0].negrita !== letra) throw new Error(`ejemplo «${o.titulo}»: la respuesta no dice la letra ${letra}`);
    }
    return z;
  }
  // Opciones: la correcta y los errores que dan un valor distinto y posible. Cada distractor guarda su valor (_v) para la
  // prueba que rehace la cuenta del error. Ninguno queda a menos del 2 % de la correcta (lección 15).
  // Auditoría (10 dic): antes se tomaban siempre los tres primeros errores de la lista, y en muchos tipos la correcta
  // nunca era la mayor ni la menor (quien descarta los extremos acertaba). Ahora se juntan todos los errores posibles y,
  // con una semilla del caso, se elige cuántos van debajo de la correcta entre los repartos que se pueden armar.
  function opciones(correcta, distractores, fmt, max = 4) {
    const vistos = new Set([fmt(correcta)]), cands = [];
    for (const z of distractores) {
      if (!z || !Number.isFinite(z.valor) || z.valor <= 0 || vistos.has(fmt(z.valor))) continue;
      if (Math.abs(z.valor - correcta) <= 0.02 * Math.abs(correcta) + 1e-9) continue;
      vistos.add(fmt(z.valor)); cands.push(z);
    }
    const n = Math.min(max - 1, cands.length), abajo = cands.filter(z => z.valor < correcta), arriba = cands.filter(z => z.valor > correcta);
    const posibles = [];
    for (let k = Math.max(0, n - arriba.length); k <= Math.min(n, abajo.length); k++) posibles.push(k);
    const r = azar(Math.round(correcta * 100) + 31 * cands.length + Math.round(cands.reduce((a, z) => a + z.valor, 0)));
    const mezcla = xs => xs.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), kb = r.elegir(posibles);
    const elegidos = new Set(mezcla(abajo).slice(0, kb).concat(mezcla(arriba).slice(0, n - kb)));
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }];
    for (const z of cands) if (elegidos.has(z)) ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor });
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let c, o;
    for (let i = 0; i < 400; i++) { c = caso(); o = ops(c); if (o.length >= min) return { c, ops: o }; }
    throw new Error('conOpciones: no salieron 4 opciones');
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (!(Math.abs(a - b) < 1e-6)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const d_ = (t, papel, desde) => { const z = { t }; if (papel) z.papel = papel; if (desde) z.desde = desde; return z; };
  // Periodos de una tasa: cuántos meses dura cada uno y cómo se nombra.
  const PER = {
    anual: { meses: 12, uno: 'año', un: 'un año', pl: 'años', cada: 'cada año' },
    semestral: { meses: 6, uno: 'semestre', un: 'un semestre', pl: 'semestres', cada: 'cada semestre' },
    cuatrimestral: { meses: 4, uno: 'cuatrimestre', un: 'un cuatrimestre', pl: 'cuatrimestres', cada: 'cada cuatrimestre' },
    trimestral: { meses: 3, uno: 'trimestre', un: 'un trimestre', pl: 'trimestres', cada: 'cada trimestre' },
    bimestral: { meses: 2, uno: 'bimestre', un: 'un bimestre', pl: 'bimestres', cada: 'cada bimestre' },
    mensual: { meses: 1, uno: 'mes', un: 'un mes', pl: 'meses', cada: 'cada mes' },
  };
  const mesesT = k => (k === 1 ? '1 mes' : `${f2(k)} meses`);
  const aniosT = k => (k === 1 ? '1 año' : `${f2(k)} años`);
  const cuantos = (k, per) => (k === 1 ? `1 ${PER[per].uno}` : `${f2(k)} ${PER[per].pl}`);
  // Un tiempo en años con medios: 2,5 → «2 años y 6 meses».
  const aniosMeses = t => { const a = Math.floor(t + 1e-9), m = Math.round((t - a) * 12); return m ? (a ? `${aniosT(a)} y ${mesesT(m)}` : mesesT(m)) : aniosT(a); };
  // El tiempo como fracción del periodo de la tasa: 6 meses con tasa anual → 6/12 (o el entero, si sale entero).
  const tiempoEc = (m, P) => (m % P === 0 ? String(m / P) : fr(String(m), String(P)));
  // Datos que se repiten (una línea cada uno; docs/teoria.md, punto 13 del contrato).
  const D_SIMPLE = ['I = ', C_, ' × ', R100, ' × t, con t en la unidad de la tasa'];
  const D_MONTO = ['M = ', C_, ' + I'];
  const D_PERIODOS = '1 año = 12 meses = 6 bimestres = 4 trimestres = 2 semestres';
  const D_DIAS = 'Año comercial: 360 días; mes comercial: 30 días.';

  // ====================================================================================================================
  // ---------- Idea 1: interés simple ----------
  // Objeto de la primera pantalla: la libreta de ahorros (arit-interes, escena «libreta»), con una fila por año. Cambia:
  // el capital, la tasa anual y los años. · Permanece: cada año gana lo mismo, porque la tasa se toma siempre del
  // capital. · Progresa: la lectura (interés por año → interés total). · Se reserva: un tiempo que no es un número
  // entero de años (Predice: 6 meses con tasa anual). · Debe verse: una fila igual por cada año.
  const libreta = (o) => fig({ escena: 'libreta', titulo: o.titulo || 'Libreta de ahorros', lineas: o.lineas, filas: o.filas || [], filasMax: o.filasMax, pie: o.pie });
  const libretaSimple = (C, tasa, t, o = {}) => libreta({
    lineas: [d_(`Capital: ${sol(C)}`, 'dato'), d_(`Tasa: ${f2(tasa)} % anual`, 'factor')],
    filas: Array.from({ length: t }, (_, k) => ({ t: `Año ${k + 1}`, monto: `+ ${sol(C * tasa / 100)}` })), filasMax: o.filasMax === undefined ? 5 : o.filasMax,
    pie: [{ t: 'Interés (I)', monto: sol(C * tasa / 100 * t) }, { t: 'Monto (M)', monto: sol(C + C * tasa / 100 * t) }] });
  // --- Tipo «interés»: la tasa en un periodo y el tiempo en meses (hay que ponerlos en la misma unidad).
  const CTX_S = {
    coop: { en: (q) => `Rosa deposita ${sol(q.C)} en una cooperativa al ${f2(q.tasa)} % ${q.per} de interés simple, durante ${mesesT(q.m)}.`, pide: '¿Cuánto interés gana?' },
    hermano: { en: (q) => `Luis le presta ${sol(q.C)} a su hermano al ${f2(q.tasa)} % ${q.per} de interés simple, por ${mesesT(q.m)}.`, pide: '¿Cuánto interés recibe Luis?' },
    tienda: { en: (q) => `Una tienda de Juliaca pide prestados ${sol(q.C)} al ${f2(q.tasa)} % ${q.per} de interés simple y los devuelve a los ${mesesT(q.m)}.`, pide: '¿Cuánto interés paga?' },
    caja: { en: (q) => `Una caja de ahorro paga el ${f2(q.tasa)} % ${q.per} de interés simple. Ana deposita ${sol(q.C)} y los retira a los ${mesesT(q.m)}.`, pide: '¿Cuánto interés gana Ana?' },
    taller: { en: (q) => `Un taller de costura recibe un préstamo de ${sol(q.C)} al ${f2(q.tasa)} % ${q.per} de interés simple, por ${mesesT(q.m)}.`, pide: '¿Cuánto interés paga el taller?' },
  };
  const TASAS_S = { anual: [6, 8, 9, 10, 12, 15, 18], semestral: [4, 5, 6], trimestral: [2, 3, 4], bimestral: [1, 1.5, 2] };
  // Tasas creíbles: un ahorro no paga más de 8 % anual; las tasas altas quedan para los préstamos (nota del 10 dic).
  const AHORRO_S = { coop: 1, caja: 1 }, MAX_AHORRO = { anual: 8, semestral: 4, trimestral: 2, bimestral: 1 };
  function casoS(r, ids) {
    for (let i = 0; i < 600; i++) {
      const per = r.elegir(['anual', 'anual', 'semestral', 'trimestral', 'bimestral']), P = PER[per].meses;
      const C = r.elegir([800, 1200, 1500, 1800, 2400, 3000, 3600, 4000, 4800, 6000]), tasa = r.elegir(TASAS_S[per]);
      const m = r.elegir([2, 3, 4, 5, 6, 8, 9, 10, 15, 18].filter(x => x !== P)), It = C * tasa / 100 * m / P;
      // No repite la Predice (S/ 1200 al 10 % anual, 6 meses) ni los ejemplos 6 y 15.
      if (!entero(It) || (C === 1200 && tasa === 8 && m === 6) || (C === 2400 && tasa === 10 && m === 9)) continue;
      const id = r.elegir(ids);
      if (AHORRO_S[id] && tasa > MAX_AHORRO[per]) continue;
      return { id, cx: CTX_S[id], per, P, C, tasa, m, I: It };
    }
    throw new Error('casoS');
  }
  const ecS = q => [O(f0(q.C)), ' × ', fr(I(f2(q.tasa)), '100'), ' × ', tiempoEc(q.m, q.P)];
  function opcionesS(q) {
    const p = PER[q.per], frT = q.m % q.P === 0 ? cuantos(q.m / q.P, q.per) : `${q.m}/${q.P} de ${p.uno}`;
    return opciones(q.I, [
      { id: 'meses', valor: q.C * q.tasa / 100 * q.m, error: 'ID-PER', siFuera: v => `Multiplicar capital, tasa y tiempo está bien, pero ${f0(q.C)} × ${f2(q.tasa)}/100 × ${q.m} da ${v}: así serían ${q.m} ${p.pl}. La tasa es ${q.per}, y ${mesesT(q.m)} son ${frT}.` },
      { id: 'uno', valor: q.C * q.tasa / 100, error: 'ID-PER', siFuera: v => `El ${f2(q.tasa)} % de ${f0(q.C)} da ${v}: ese es el interés de ${p.un} entero. El dinero estuvo ${mesesT(q.m)}, que son ${frT}.` },
      { id: 'monto', valor: q.C + q.I, error: 'ID-CAP', siFuera: v => `La cuenta del interés está bien, pero sumarle el capital da ${v}: eso es el monto. Piden solo el interés, lo que se gana de más.` },
      { id: 'mes', valor: q.C * q.tasa / 100 / q.P, error: 'ID-PER', siFuera: v => `Hallar lo que gana en un mes está bien: ${v}. Pero el dinero estuvo ${mesesT(q.m)}, no uno.` },
      q.P < 12 && { id: 'anual', valor: q.C * q.tasa / 100 * q.m / 12, error: 'ID-PER', siFuera: v => `Pasar ${mesesT(q.m)} a años está bien si la tasa es anual, y da ${v}. Pero aquí la tasa es ${q.per}: ${mesesT(q.m)} son ${frT}.` },
    ], sol);
  }
  // --- Tipo «capital»: el capital desde el monto (se divide entre 1 + r/100 × t).
  const CTX_M = {
    ahorro: (q) => `Un capital depositado al ${f2(q.tasa)} % anual de interés simple se convirtió en ${sol(q.M)} después de ${aniosMeses(q.t)}. ¿Cuál era el capital?`,
    prestamo: (q) => `Por un préstamo al ${f2(q.tasa)} % anual de interés simple, Carmen devolvió ${sol(q.M)} en total después de ${aniosMeses(q.t)}. ¿Cuánto le prestaron?`,
    fondo: (q) => `El fondo de una promoción creció con interés simple al ${f2(q.tasa)} % anual y llegó a ${sol(q.M)} en ${aniosMeses(q.t)}. ¿Con cuánto empezó?`,
    tio: (q) => `Un tío prestó dinero al ${f2(q.tasa)} % anual de interés simple y, después de ${aniosMeses(q.t)}, recibió ${sol(q.M)} en total. ¿Cuánto prestó?`,
  };
  function casoM(r, ids) {
    for (let i = 0; i < 600; i++) {
      const C = r.elegir([1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000]), tasa = r.elegir([5, 6, 8, 10, 12]), t = r.elegir([2, 2.5, 3, 4, 5]);
      const x = tasa * t / 100, M = C * (1 + x);
      // No repite el ejemplo 10 (10 % anual, 3 años, S/ 2600).
      if (x < 0.15 || x > 0.6 || !entero(M) || !entero(x * 100) || (tasa === 10 && t === 3 && C === 2000)) continue;
      return { id: r.elegir(ids), C, tasa, t, x, M, I: M - C };
    }
    throw new Error('casoM');
  }
  function opcionesM(q) {
    const px = f2(q.x * 100);
    return opciones(q.C, [
      { id: 'resta', valor: q.M * (1 - q.x), error: 'ID-INV', siFuera: v => `Hallar que el interés es el ${px} % está bien, pero quitarle el ${px} % a ${f0(q.M)} da ${v}: ese porcentaje se toma del capital, no del monto. Se divide entre ${f2(1 + q.x)}.` },
      { id: 'unanio', valor: q.M / (1 + q.tasa / 100), error: 'ID-PER', siFuera: v => `Dividir está bien, pero ${f0(q.M)} ÷ ${f2(1 + q.tasa / 100)} da ${v}: así el dinero habría estado un solo año. En ${aniosMeses(q.t)} gana el ${px} %.` },
      { id: 'interes', valor: q.I, error: 'ID-CAP', siFuera: v => `Las cuentas están bien, pero ${v} es el interés: lo que el monto pasa del capital. Piden el capital, el dinero del inicio.` },
      { id: 'monto', valor: q.M, error: 'ID-CAP', siFuera: v => `${v} es el monto: el capital ya junto con su interés. Piden el capital, lo que había al inicio.` },
      { id: 'meses', valor: q.M / (1 + q.tasa / 100 * q.t * 12), error: 'ID-PER', siFuera: v => `Dividir el monto está bien, pero contar ${f2(q.t * 12)} periodos de ${f2(q.tasa)} % da ${v}: la tasa es anual, y ${f2(q.t * 12)} meses son ${f2(q.t)} años.` },
    ], sol);
  }
  const D_FACTOR_S = ['M = ', C_, ' × ', par(['1 + ', R100, ' × t'])];
  // --- Tipo «dos montos»: el mismo capital visto en dos fechas (San Marcos 2027-I: nivel examen).
  const CTX_D = {
    cuenta: (q) => `Un capital a interés simple se convierte en ${sol(q.M1)} a los ${mesesT(q.t1)} y en ${sol(q.M2)} a los ${mesesT(q.t2)}. ¿Cuál es el capital?`,
    deuda: (q) => `Una deuda con interés simple sube a ${sol(q.M1)} a los ${mesesT(q.t1)} y a ${sol(q.M2)} a los ${mesesT(q.t2)}. ¿Cuánto se prestó al inicio?`,
    ahorro: (q) => `Un ahorro con interés simple vale ${sol(q.M1)} a los ${mesesT(q.t1)} y ${sol(q.M2)} a los ${mesesT(q.t2)}. ¿Cuánto se depositó?`,
    socio: (q) => `Lo que un socio le debe a su cooperativa, con interés simple, es ${sol(q.M1)} a los ${mesesT(q.t1)} y ${sol(q.M2)} a los ${mesesT(q.t2)}. ¿Cuánto pidió prestado?`,
  };
  function casoD(r, ids) {
    for (let i = 0; i < 600; i++) {
      const C = r.elegir([1000, 1200, 1500, 2000, 2400, 3000, 4000]), k = C * r.elegir([1, 1.5, 2, 2.5]) / 100;
      const t1 = r.elegir([2, 3, 4, 5, 6]), d = r.elegir([2, 3, 4, 5, 6]), t2 = t1 + d;
      if (!entero(k) || d === t1) continue;
      return { id: r.elegir(ids), C, k, t1, t2, d, M1: C + k * t1, M2: C + k * t2 };
    }
    throw new Error('casoD');
  }
  function opcionesD(q) {
    const dif = q.M2 - q.M1;
    return opciones(q.C, [
      { id: 'una', valor: q.M1 - dif, error: 'ID-PER', siFuera: v => `Restar los montos está bien: la diferencia es el interés de ${mesesT(q.d)}. Pero ${f0(q.M1)} − ${f0(dif)} da ${v}: hasta el primer monto pasaron ${mesesT(q.t1)}, no ${q.d}.` },
      { id: 'mes', valor: q.k, error: 'ID-CAP', siFuera: v => `Hallar lo que gana cada mes está bien, pero ${v} es ese interés mensual. El capital es el primer monto sin sus ${mesesT(q.t1)} de interés.` },
      { id: 'dif', valor: dif, error: 'ID-CAP', siFuera: v => `Restar los montos está bien, pero ${f0(q.M2)} − ${f0(q.M1)} da ${v}: ese es el interés de ${mesesT(q.d)}, no el capital.` },
      { id: 'medio', valor: (q.M1 + q.M2) / 2, error: 'ID-PROM', siFuera: v => `Promediar los montos da ${v}, pero el capital es menor que los dos: es lo que había antes de ganar interés.` },
      { id: 'primero', valor: q.M1, error: 'ID-CAP', siFuera: v => `${v} es el primer monto: ya trae ${mesesT(q.t1)} de interés. El capital es lo que había antes de todo interés.` },
      { id: 'suma', valor: q.M1 + q.t1 * q.k, error: 'ID-INV', siFuera: v => `Hallar lo que gana cada mes está bien, pero sumarle al primer monto sus ${mesesT(q.t1)} de interés da ${v}: para volver al inicio se resta.` },
    ], sol);
  }
  const D_IGUAL = 'En el interés simple, cada mes gana el mismo interés.';

  // ---------- Ejemplos resueltos de «Interés simple» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → S/ 120 · 2 → S/ 2240 · 3 → S/ 40 · 4 → S/ 210 · 5 → S/ 300 · 6 → S/ 180 · 7 → S/ 90 · 8 → 6 % · 9 → 2 años y 6 meses ·
  // 10 → S/ 2000 · 11 → S/ 2000 (A) · 12 → S/ 7000 (C) · 13 → S/ 6000 (E) · 14 → 12 años y 6 meses (B) · 15 → S/ 10 080 (D).
  comprobar('ejemplos de la idea 1', [[800 * 5 / 100 * 3, 120], [2000 * 6 / 100 * 2, 240], [500 * 2 / 100 * 4, 40], [3000 * 7 / 100, 210], [1500 - 1200, 300],
    [2400 * 10 / 100 * 9 / 12, 180], [6000 * 12 / 100 * 45 / 360, 90], [480 / 2, 240], [240 / 4000 * 100, 6], [1500 * 8 / 100, 120], [300 / 120, 2.5],
    [1 + 10 / 100 * 3, 1.3], [2600 / 1.3, 2000], [(2750 - 2300) / 3, 150], [2300 - 2 * 150, 2000], [2300 - 450, 1850], [(2300 + 2750) / 2, 2525],
    [1 + 12 / 100 * 5, 1.6], [1 + 8 / 100 * 5, 1.4], [15000 * 7 / 15, 7000], [1.6 * 7000, 1.4 * 8000], [r2(15000 * 3 / 7), 6428.57], [r2(15000 * 23 / 47), 7340.43],
    [0.5 * 10 + (1 / 6) * 12 + (1 / 3) * 15, 12], [720 / 0.12, 6000], [r2(720 / 0.37), 1945.95], [r2(720 / (0.37 / 3)), 5837.84], [r2(720 / 0.115), 6260.87], [720 / 0.10, 7200],
    [100 / 8, 12.5], [200 / 8, 25], [50 / 8, 6.25], [9000 * 1.5 / 100 * 8, 1080], [9000 + 1080, 10080], [9000 * 1.5 / 100, 135], [r2(9000 * 1.5 / 100 * 16 / 12), 180], [9000 * 1.5 / 100 * 16, 2160]]);
  const EJEMPLOS_SIMPLE = [
    ejemplo({ nivel: 1, titulo: 'El interés de tres años',
      enunciado: 'Se depositan S/ 800 al 5 % anual de interés simple. ¿Cuánto interés ganan en 3 años?',
      datos: [D_SIMPLE], figura: libreta({ lineas: [d_('Capital: S/ 800', 'dato'), d_('Tasa: 5 % anual', 'factor'), 'Tiempo: 3 años'], pie: [{ t: 'Interés', monto: '?' }] }),
      solucion: [{ texto: 'La tasa es anual y el tiempo está en años: se multiplica el capital por 5 centésimos y por 3.', ecuacion: [O('800'), ' × ', fr(I('5'), '100'), ' × 3 = ', F('120')] }],
      respuesta: [F('S/ 120')] }),
    ejemplo({ nivel: 1, titulo: 'El monto',
      enunciado: 'Marta deposita S/ 2000 al 6 % anual de interés simple. ¿Cuál es el monto después de 2 años?',
      datos: [D_SIMPLE, D_MONTO],
      solucion: [{ texto: 'Primero el interés de los 2 años.', ecuacion: [O('2000'), ' × ', fr(I('6'), '100'), ' × 2 = 240'] },
        { texto: 'El monto es el capital más ese interés.', ecuacion: [O('2000'), ' + 240 = ', F('2240')] }],
      respuesta: [F('S/ 2240')] }),
    ejemplo({ nivel: 1, titulo: 'Una tasa mensual',
      enunciado: 'Un amigo presta S/ 500 al 2 % mensual de interés simple. ¿Cuánto interés recibe en 4 meses?',
      datos: [D_SIMPLE],
      figura: libreta({ titulo: 'Préstamo', lineas: [d_('Capital: S/ 500', 'dato'), d_('Tasa: 2 % mensual', 'factor'), 'Tiempo: 4 meses'], pie: [{ t: 'Interés', monto: '?' }] }),
      solucion: [{ texto: 'La tasa es mensual y el tiempo está en meses: ya van en la misma unidad.', ecuacion: [O('500'), ' × ', fr(I('2'), '100'), ' × 4 = ', F('40')] }],
      respuesta: [F('S/ 40')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que gana cada año',
      enunciado: 'Un depósito de S/ 3000 gana interés simple al 7 % anual. ¿Cuánto gana cada año?',
      datos: [D_SIMPLE],
      solucion: [{ texto: 'Cada año gana el 7 % del capital, siempre el mismo capital.', ecuacion: [O('3000'), ' × ', fr(I('7'), '100'), ' = ', F('210')] }],
      respuesta: [F('S/ 210'), ' cada año'] }),
    ejemplo({ nivel: 1, titulo: 'Del monto al interés',
      enunciado: 'Pedro depositó S/ 1200 y, tiempo después, retiró S/ 1500 en total. ¿Cuánto interés ganó?',
      datos: [D_MONTO],
      solucion: [{ texto: 'El monto es capital más interés: el interés es lo que el monto pasa del capital.', ecuacion: ['1500 − ', O('1200'), ' = ', F('300')] }],
      respuesta: [F('S/ 300')] }),
    ejemplo({ nivel: 2, titulo: 'Meses con tasa anual',
      enunciado: 'Se depositan S/ 2400 al 10 % anual de interés simple durante 9 meses. ¿Cuánto interés ganan?',
      datos: [D_SIMPLE, '1 año = 12 meses'],
      solucion: [{ texto: 'La tasa es anual: el tiempo se pasa a años. 9 meses son 9/12 de año.', ecuacion: ['t = ', fr('9', '12')] },
        { texto: 'Con el tiempo en años, se aplica la fórmula.', ecuacion: [O('2400'), ' × ', fr(I('10'), '100'), ' × ', fr('9', '12'), ' = ', F('180')] }],
      respuesta: [F('S/ 180')] }),
    ejemplo({ nivel: 2, titulo: 'Un préstamo de 45 días',
      enunciado: 'Un comerciante pide S/ 6000 al 12 % anual de interés simple y los devuelve a los 45 días. ¿Cuánto interés paga?',
      datos: [D_SIMPLE, D_DIAS],
      solucion: [{ texto: 'La tasa es anual: 45 días son 45/360 de año comercial.', ecuacion: ['t = ', fr('45', '360')] },
        { texto: 'Se multiplica el capital por la tasa y por ese tiempo.', ecuacion: [O('6000'), ' × ', fr(I('12'), '100'), ' × ', fr('45', '360'), ' = ', F('90')] }],
      respuesta: [F('S/ 90')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar la tasa',
      enunciado: 'Un capital de S/ 4000 ganó S/ 480 de interés simple en 2 años. ¿Cuál fue la tasa anual?',
      datos: [D_SIMPLE],
      figura: libreta({ lineas: [d_('Capital: S/ 4000', 'dato'), 'Tasa: ? anual', 'Tiempo: 2 años'], pie: [{ t: 'Interés', monto: 'S/ 480' }] }),
      solucion: [{ texto: 'En el interés simple cada año gana lo mismo: la mitad de 480.', ecuacion: ['480 ÷ 2 = 240'] },
        { texto: 'La tasa anual es ese interés comparado con el capital, por 100.', ecuacion: ['240 ÷ ', O('4000'), ' × 100 = ', F('6')] }],
      respuesta: [F('6 % anual')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar el tiempo',
      enunciado: '¿En cuánto tiempo S/ 1500, al 8 % anual de interés simple, ganan S/ 300 de interés?',
      datos: [D_SIMPLE, '1 año = 12 meses'],
      solucion: [{ texto: 'Cada año gana el 8 % de 1500.', ecuacion: [O('1500'), ' × ', fr(I('8'), '100'), ' = 120'] },
        { texto: 'Para juntar 300 hacen falta 2,5 años: 2 años y la mitad de otro.', ecuacion: ['300 ÷ 120 = ', F('2,5')] }],
      respuesta: [F('2 años y 6 meses')] }),
    ejemplo({ nivel: 2, titulo: 'El capital desde el monto',
      enunciado: 'Un capital, al 10 % anual de interés simple, se convirtió en S/ 2600 después de 3 años. ¿Cuál era el capital?',
      datos: [D_FACTOR_S],
      solucion: [{ texto: 'En 3 años gana el 30 % del capital: el monto es el capital por 1,3.', ecuacion: ['1 + ', fr(I('10'), '100'), ' × 3 = 1,3'] },
        { texto: 'Para volver al capital se divide el monto entre 1,3.', ecuacion: ['2600 ÷ 1,3 = ', F('2000')] }],
      respuesta: [F('S/ 2000')] }),
    ejemplo({ nivel: 3, titulo: 'Dos montos del mismo capital',
      enunciado: 'Un capital a interés simple se convierte en S/ 2300 a los 2 años y en S/ 2750 a los 5 años. ¿Cuál es el capital?',
      datos: [D_MONTO, 'En el interés simple, cada año gana el mismo interés.'],
      alternativas: ['S/ 2000', 'S/ 1850', 'S/ 2150', 'S/ 150', 'S/ 2525'], correcta: 'S/ 2000',
      errores: { B: 2300 - 450, C: 2300 - 150, D: 150, E: (2300 + 2750) / 2 },
      solucion: [{ texto: 'Entre los dos montos pasan 3 años y solo cambia el interés: eso da el interés de cada año.', ecuacion: ['2750 − 2300 = 450', SEP, '450 ÷ 3 = 150'] },
        { texto: 'Al primer monto se le quitan sus 2 años de interés.', ecuacion: ['2300 − 2 × 150 = ', F('2000')] }],
      explica: ['**B** resta los 450 completos, que son el interés de 3 años y no de 2; **C** resta un solo año: 2300 − 150 = 2150.',
        '**D** da el interés de un año, no el capital; **E** promedia los dos montos, y el capital es menor que ambos.'],
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 2000')] }),
    ejemplo({ nivel: 3, titulo: 'Dos capitales, montos iguales',
      enunciado: 'Dos capitales suman S/ 15 000. El menor se presta al 3 % trimestral y el otro al 4 % semestral, con interés simple. A los 5 años los montos son iguales. ¿Cuánto es el menor?',
      datos: [D_FACTOR_S, D_PERIODOS],
      alternativas: ['S/ 6428,57', 'S/ 7340,43', 'S/ 7000', 'S/ 7500', 'S/ 8000'], correcta: 'S/ 7000',
      errores: { A: 15000 * 3 / 7, B: 15000 * 23 / 47, D: 15000 / 2, E: 8000 },
      solucion: [{ texto: 'Las tasas se pasan a años: 3 % trimestral es 12 % anual, y 4 % semestral, 8 % anual. En 5 años ganan 60 % y 40 %.', ecuacion: ['1,6 × ', O('A'), ' = 1,4 × ', O('B')] },
        { texto: 'Entonces A es a B como 7 es a 8: de 15 partes, 7 son de A.', ecuacion: ['15 000 × ', fr('7', '15'), ' = ', F('7000')] }],
      explica: ['**A** reparte los S/ 15 000 en razón de 3 a 4, las tasas sin su periodo; **B** usa 3 % y 4 % como si fueran anuales: 1,15 y 1,20.',
        '**D** da la mitad, pero con tasas distintas los capitales no pueden ser iguales; **E** es el capital mayor.'],
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 7000')] }),
    ejemplo({ nivel: 3, titulo: 'Un capital en tres partes',
      enunciado: 'La mitad de un capital se presta al 10 % anual; la tercera parte del resto, al 12 %, y lo que queda, al 15 %, con interés simple. En un año ganan S/ 720. ¿Cuál es el capital?',
      datos: [D_SIMPLE],
      alternativas: ['S/ 1945,95', 'S/ 5837,84', 'S/ 6260,87', 'S/ 7200', 'S/ 6000'], correcta: 'S/ 6000',
      errores: { A: 720 / 0.37, B: 720 / (0.37 / 3), C: 720 / 0.115, D: 720 / 0.10 },
      solucion: [{ texto: 'El resto es la otra mitad: su tercera parte es 1/6 del capital y queda 1/3. Cada parte gana su tasa: en total, el 12 % del capital.', ecuacion: [fr('1', '2'), ' × 10 + ', fr('1', '6'), ' × 12 + ', fr('1', '3'), ' × 15 = 12'] },
        { texto: 'Si el 12 % del capital es 720, el capital es 720 entre 0,12.', ecuacion: ['720 ÷ 0,12 = ', F('6000')] }],
      explica: ['**A** suma las tres tasas, 37 %, como si todo el capital ganara las tres; **B** promedia las tasas sin mirar el tamaño de cada parte.',
        '**C** toma la tercera parte de todo el capital y no del resto; **D** aplica el 10 % a todo: 720 ÷ 0,10 = 7200.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 6000')] }),
    ejemplo({ nivel: 3, titulo: '¿Cuándo se duplica?',
      enunciado: '¿En cuánto tiempo se duplica un capital depositado al 8 % anual de interés simple?',
      datos: [D_SIMPLE, D_MONTO, '1 año = 12 meses'],
      alternativas: ['8 años', '12 años y 6 meses', '25 años', '6 años y 3 meses', '12 años'], correcta: '12 años y 6 meses',
      errores: { A: 8, C: 200 / 8, D: 50 / 8, E: 12 },
      figura: libreta({ lineas: [d_('Capital: C', 'dato'), d_('Tasa: 8 % anual', 'factor'), 'Tiempo: ?'], pie: [{ t: 'Monto', monto: 'el doble de C' }] }),
      solucion: [{ texto: 'Duplicarse es que el interés iguale al capital: ganar el 100 % de C, a 8 % por año.', ecuacion: ['100 ÷ ', I('8'), ' = 12,5'] },
        { texto: 'Son 12,5 años: 12 años enteros y medio año más. La mitad de un año son 6 meses.', ecuacion: ['0,5 × 12 = 6'] }],
      explica: ['**A** toma el número de la tasa como años; **C** busca ganar el 200 %, que es triplicar; **D** busca ganar solo el 50 %: 50 ÷ 8 = 6,25.',
        '**E** corta los decimales: a los 12 años el interés es el 96 % del capital, todavía no el 100 %.'],
      respuesta: [{ negrita: 'B' }, ', ', F('12 años y 6 meses')] }),
    ejemplo({ nivel: 3, titulo: 'Una tasa bimestral',
      enunciado: 'Se prestan S/ 9000 al 1,5 % bimestral de interés simple durante 1 año y 4 meses. ¿Cuál es el monto?',
      datos: [D_SIMPLE, D_MONTO, '1 bimestre = 2 meses'],
      alternativas: ['S/ 1080', 'S/ 9135', 'S/ 9180', 'S/ 10 080', 'S/ 11 160'], correcta: 'S/ 10 080',
      errores: { A: 1080, B: 9000 + 135, C: 9000 + 180, E: 9000 + 2160 },
      solucion: [{ texto: 'La tasa es por bimestre: 1 año y 4 meses son 16 meses, es decir, 8 bimestres.', ecuacion: ['16 ÷ 2 = 8'] },
        { texto: 'El interés de 8 bimestres, y después el monto.', ecuacion: [O('9000'), ' × ', fr(I('1,5'), '100'), ' × 8 = 1080', SEP, O('9000'), ' + 1080 = ', F('10 080')] }],
      explica: ['**A** da el interés y piden el monto; **B** cuenta un solo bimestre: 9000 + 135; **C** usa el tiempo en años, 16/12, con una tasa que es bimestral.',
        '**E** usa los 16 meses como si fueran 16 bimestres: 9000 + 2160 = 11 160.'],
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 10 080')] }),
  ];

  const interesSimple = {
    id: 'interes-simple',
    titulo: 'Interés simple',
    pregunta: '¿Cuánto gana un dinero prestado si la tasa se toma siempre del capital?',
    temas: ['Interés simple'],
    pieza: PZ,
    aprendizaje: 'El interés simple es el r % del capital por periodo. Tasa y tiempo van en la misma unidad; el monto es capital más interés.',
    actividad: 'Elegir capital, tasa y años en una libreta de ahorros y ver cuánto gana.',
    // Lee: capital, interés, tasa y monto, y qué mirar. No dice qué pasa cuando el tiempo no es un número entero de
    // periodos (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Prestar tiene precio', texto: 'Si depositas tus ahorros en una cooperativa, ella usa ese dinero y te paga por eso. Lo que depositas es el capital. Lo que te pagan de más es el interés.' },
        { titulo: 'La tasa', texto: 'La tasa de interés dice qué porcentaje del capital se gana en cada periodo. «6 % anual» quiere decir que por cada año se gana el 6 % del capital.',
          pieza: PZ, dibujo: libreta({ lineas: [d_('Capital: S/ 1000', 'dato'), d_('Tasa: 6 % anual', 'factor')] }) },
        { titulo: 'Qué mirar al jugar', texto: 'La libreta anota el interés de cada año. Abajo suma el interés total y el monto, que es el capital más el interés. Cambia la tasa y los años, y mira si todos los años ganan lo mismo.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Esta libreta guarda un depósito con interés simple. Elige el capital, la tasa y los años: la libreta anota lo que gana.',
      mision: {
        texto: 'Deposita S/ 1500 por 2 años y busca la tasa que deja S/ 180 de interés.',
        logrado: v => v.C === 1500 && v.t === 2 && v.r === 6,
        bien: ['Listo: con 6 % anual gana S/ 90 cada año. En 2 años, S/ 180.'],
        pista: 'Cada año gana el r % de S/ 1500. ¿Cuánto debe ganar por año?',
      },
      voz: 'Mira las filas: ¿cada año gana lo mismo?',
      leyenda: [
        { s: C_, t: 'el capital: el dinero del inicio' },
        { s: I('r %'), t: 'la tasa: el porcentaje por cada año' },
        { s: 't', t: 'el tiempo, en años' },
        { s: 'I', t: 'el interés: lo que se gana' },
        { s: 'M', t: 'el monto: capital más interés' },
      ],
      controles: [
        { id: 'C', etiqueta: 'Capital en soles (C)', color: 'c-o', min: 500, max: 2000, paso: 500, inicio: 1000, unidad: '', decimales: 0 },
        { id: 'r', etiqueta: 'Tasa anual (r)', color: 'c-i', min: 2, max: 8, paso: 2, inicio: 4, unidad: '%', decimales: 0 },
        { id: 't', etiqueta: 'Años (t)', min: 1, max: 5, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      ],
      dibujo: v => libretaSimple(v.C, v.r, v.t),
      lectura: v => [`${sol(v.C * v.r / 100)} cada año; en ${aniosT(v.t)}, I = ${sol(v.C * v.r / 100 * v.t)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Se depositan S/ 1200 al 8 % anual de interés simple, pero solo durante 6 meses. ¿Cuánto interés ganan?',
      datos: ['Capital: S/ 1200.', 'Tasa: 8 % anual.', '1 año = 12 meses.'],
      voz: 'La tasa habla de años y el tiempo está en meses.',
      opciones: [
        { id: 'c', texto: 'S/ 48', correcta: true },
        { id: 'meses', texto: 'S/ 576', error: 'ID-PER', siFuera: 'Multiplicar capital, tasa y tiempo tiene sentido, pero 1200 × 8/100 × 6 da 576: así serían 6 años. La tasa es anual y el dinero estuvo solo 6 meses, medio año.' },
        { id: 'uno', texto: 'S/ 96', error: 'ID-PER', siFuera: 'El 8 % de 1200 da 96: ese es el interés de un año entero. El dinero estuvo solo 6 meses, la mitad de un año.' },
        { id: 'monto', texto: 'S/ 1248', error: 'ID-CAP', siFuera: 'Ese es el monto: el capital junto con su interés. La pregunta pide solo el interés, lo que el depósito gana de más.' },
      ],
      dibujo: libreta({ lineas: [d_('Capital: S/ 1200', 'dato'), d_('Tasa: 8 % anual', 'factor'), 'Tiempo: 6 meses'], pie: [{ t: 'Interés', monto: '?' }] }),
      revelar: libreta({ lineas: [d_('Capital: S/ 1200', 'dato'), d_('Tasa: 8 % anual', 'factor'), 'Tiempo: 6 meses'], pie: [{ t: 'Interés', monto: d_('S/ 48', 'seguro') }] }),
      coincide: 'Coincide: en medio año gana la mitad de lo que gana en un año.',
      noCoincide: 'Revisemos: la tasa es por año. ¿Qué parte de un año son 6 meses?',
    },
    mira: {
      haz: ['Cuenta los meses', 'Guarda medio año', 'Junta todo'],
      pieza: PZ,
      datos: { escena: 'libreta', titulo: 'Libreta de ahorros', lineas: [d_('Capital: S/ 1200', 'dato'), d_('Tasa: 8 % anual', 'factor'), 'Tiempo: 6 meses'],
        filas: [{ t: 'En 1 año (12 meses)', monto: 'S/ 96', desde: 0 }, { t: 'En 6 meses: medio año', monto: d_('S/ 48', 'seguro', 2), desde: 1 }], filasMax: 2 },
      voz: 'Tasa y tiempo, en la misma unidad.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La tasa es anual: en un año entero, el depósito gana el 8 % del capital.', ecuacion: [O('1200'), ' × ', fr(I('8'), '100'), ' = 96'] },
        { estado: { corte: 1 }, texto: 'Pero el dinero estuvo solo 6 meses. Como la tasa habla de años, el tiempo se pasa a años: 6 meses son 6/12 de año.', ecuacion: ['t = ', fr('6', '12'), ' = ', fr('1', '2')] },
        { estado: { corte: 2 }, texto: 'En medio año gana la mitad del interés de un año, porque el interés simple es proporcional al tiempo.', ecuacion: ['96 × ', fr('6', '12'), ' = ', F('48')] },
        { estado: { corte: 3 }, texto: 'Todo junto: el capital por la tasa y por el tiempo, con el tiempo en la unidad de la tasa.', ecuacion: [O('1200'), ' × ', fr(I('8'), '100'), ' × ', fr('6', '12'), ' = ', F('48')] },
      ],
    },
    regla: {
      texto: 'El interés simple se toma del capital: cada periodo gana el r % de C, y el doble de tiempo da el doble de interés. La tasa y el tiempo van en la misma unidad: con tasa anual, 6 meses son 6/12 de año. El monto es capital más interés; entre dos montos del mismo capital solo cambia el interés.',
      ecuacion: ['I = ', C_, ' × ', R100, ' × t', SEP, 'M = ', C_, ' + I', SEP, '180 = ', O('1500'), ' × ', fr(I('6'), '100'), ' × 2'],
      condicion: 'la tasa y el tiempo están en la misma unidad y el interés no se suma al capital; si se suma, cada periodo gana más que el anterior y la cuenta es otra.',
      voz: 'Primero iguala las unidades de la tasa y del tiempo.',
      dibujo: libretaSimple(1500, 6, 2, { filasMax: 2 }),
    },
    // En el mundo (docs/teoria.md, 4k): el interés moratorio de la SUNAT. Resolución de Superintendencia 044-2021/SUNAT:
    // TIM de 0,9 % mensual desde el 1 de abril de 2021; Código Tributario, art. 33: se aplica por día (TIM ÷ 30) y sin
    // capitalizar (interés simple). Búsqueda web del 10 dic 2026 (El Peruano y la tabla «Tasa de interés moratorio» de
    // sunat.gob.pe). Sin los números de la Predice.
    mundo: {
      hecho: 'La SUNAT cobra interés simple por cada día',
      parrafos: [
        'Quien paga un impuesto después de su fecha le debe a la SUNAT, además, un interés por la demora. Desde abril de 2021 esa tasa es de 0,9 % mensual, y se cobra por cada día de atraso.',
        ['Ese interés no se suma a la deuda para volver a ganar interés: es interés simple. Por eso cada día cuesta lo mismo, la tasa del mes repartida entre sus 30 días.',
          { linea: ['0,9 % ÷ 30 = 0,03 % por día'] },
          'Con esa cuenta, un atraso del doble de días cuesta exactamente el doble de interés.'],
      ],
      pregunta: {
        texto: 'Una deuda de S/ 1000 lleva 90 días de atraso con esa tasa. ¿Cuánto interés se ha juntado?',
        opciones: [
          { id: 'c', texto: 'S/ 27', correcta: true },
          { id: 'dias', texto: 'S/ 810', error: 'ID-PER', siFuera: 'Multiplicar deuda, tasa y tiempo tiene sentido, pero 1000 × 0,9/100 × 90 da 810: así serían 90 meses. La tasa es mensual y 90 días son 3 meses.' },
          { id: 'uno', texto: 'S/ 9', error: 'ID-PER', siFuera: 'El 0,9 % de 1000 da 9: ese es el interés de un solo mes. El atraso es de 90 días, que son 3 meses.' },
        ],
        porque: 'La tasa es por mes y 90 días son 3 meses: 1000 × 0,9/100 × 3 = 27. La tasa y el tiempo van en la misma unidad.',
      },
      fuente: 'SUNAT, Resolución de Superintendencia 044-2021 (tasa de 0,9 % mensual); Código Tributario, artículo 33.',
    },
    ejemplos: EJEMPLOS_SIMPLE,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoM(r, ['fondo', 'tio']);
          return {
            enunciado: CTX_M[q.id](q),
            datos: [D_FACTOR_S],
            pasos: [
              { tipo: 'pide', texto: 'Piden el capital: el dinero del inicio, antes de ganar interés.' },
              { tipo: 'datos', texto: ['El monto es ', sol(q.M), ', la tasa es ', I(`${f2(q.tasa)} %`), ` anual y el tiempo, ${aniosMeses(q.t)}. La tasa y el tiempo ya están en años.`] },
              { tipo: 'regla', texto: 'El monto es el capital más su interés: el capital multiplicado por 1 más la tasa por el tiempo. Para volver al capital se divide.', ecuacion: D_FACTOR_S },
              { tipo: 'cuentas', texto: `En ${aniosMeses(q.t)} el interés es el ${f2(q.x * 100)} % del capital: el monto es el capital por ${f2(1 + q.x)}.`, ecuacion: ['1 + ', fr(I(f2(q.tasa)), '100'), ` × ${f2(q.t)} = ${f2(1 + q.x)}`, SEP, `${f0(q.M)} ÷ ${f2(1 + q.x)} = `, F(f0(q.C))] },
              { tipo: 'sentido', texto: `Comprueba: el ${f2(q.x * 100)} % de ${f0(q.C)} es ${f0(q.I)}, y ${f0(q.C)} más ${f0(q.I)} da el monto. Quitarle el ${f2(q.x * 100)} % al monto daría otra cantidad, porque el porcentaje se toma del capital.` },
            ],
            respuesta: [F(sol(q.C))],
          };
        }
        if (tipo === 2) {
          const q = casoD(r, ['ahorro', 'socio']);
          return {
            enunciado: CTX_D[q.id](q),
            datos: [D_MONTO, D_IGUAL],
            pasos: [
              { tipo: 'pide', texto: 'Piden el capital: lo que había al inicio, sin ningún interés.' },
              { tipo: 'datos', texto: `Hay dos montos del mismo capital: ${sol(q.M1)} a los ${mesesT(q.t1)} y ${sol(q.M2)} a los ${mesesT(q.t2)}. No dan la tasa.` },
              { tipo: 'regla', texto: 'Entre un monto y el otro el capital es el mismo: solo cambia el interés. Su diferencia es el interés de los meses que los separan, y cada mes gana lo mismo.', ecuacion: D_MONTO },
              { tipo: 'cuentas', texto: `Entre los dos montos pasan ${mesesT(q.d)}. Con el interés de un mes, al primer monto se le quitan sus ${mesesT(q.t1)}.`, ecuacion: [`${f0(q.M2)} − ${f0(q.M1)} = ${f0(q.M2 - q.M1)}`, SEP, `${f0(q.M2 - q.M1)} ÷ ${q.d} = ${f0(q.k)}`, SEP, `${f0(q.M1)} − ${q.t1} × ${f0(q.k)} = `, F(f0(q.C))] },
              { tipo: 'sentido', texto: `Comprueba con el segundo monto: ${f0(q.C)} más ${q.t2} meses de ${f0(q.k)} da ${f0(q.M2)}. El capital es menor que los dos montos, como debe ser.` },
            ],
            respuesta: [F(sol(q.C))],
          };
        }
        const q = casoS(r, ['caja', 'taller']), p = PER[q.per];
        return {
          enunciado: `${q.cx.en(q)} ${q.cx.pide}`,
          datos: [D_SIMPLE, D_PERIODOS],
          pasos: [
            { tipo: 'pide', texto: 'Piden el interés: lo que el dinero gana de más, sin contar el capital.' },
            { tipo: 'datos', texto: ['El capital es ', O(sol(q.C)), ', la tasa es ', I(`${f2(q.tasa)} %`), ` ${q.per} y el tiempo, ${mesesT(q.m)}. La tasa habla de ${p.pl} y el tiempo está en meses.`] },
            { tipo: 'regla', texto: `El interés simple es el capital por la tasa y por el tiempo, con el tiempo en la unidad de la tasa. Aquí el tiempo se pasa a ${p.pl}: cada ${p.uno} tiene ${mesesT(p.meses)}.`, ecuacion: ['I = ', C_, ' × ', R100, ' × t'] },
            { tipo: 'cuentas', texto: q.m % q.P === 0 ? `${mesesT(q.m)} son ${cuantos(q.m / q.P, q.per)}.` : `${mesesT(q.m)} son ${q.m}/${q.P} de ${p.uno}.`, ecuacion: ecS(q).concat([' = ', F(solT(q.I))]) },
            { tipo: 'sentido', texto: `En ${p.un} entero ganaría ${sol(q.C * q.tasa / 100)}. En ${mesesT(q.m)}, que es ${q.m > q.P ? 'más' : 'menos'} tiempo, gana ${q.m > q.P ? 'más' : 'menos'}: ${sol(q.I)}.` },
          ],
          respuesta: [F(sol(q.I))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el interés con la tasa y el tiempo en unidades distintas · 1 el capital desde
    // el monto · 2 el capital desde dos montos (San Marcos 2027-I: nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿la tasa y el tiempo están en la misma unidad?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoM(r, ['ahorro', 'prestamo']), opcionesM);
          return { pregunta: CTX_M[q.id](q), datos: [D_FACTOR_S], opciones: ops,
            solucion: { texto: `En ${aniosMeses(q.t)} el interés es el ${f2(q.x * 100)} % del capital, así que el monto es el capital por ${f2(1 + q.x)}. Para volver al capital se divide.`, ecuacion: [`${f0(q.M)} ÷ ${f2(1 + q.x)} = `, F(sol(q.C))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoD(r, ['cuenta', 'deuda']), opcionesD);
          return { pregunta: CTX_D[q.id](q), datos: [D_MONTO, D_IGUAL], opciones: ops,
            solucion: { texto: `La diferencia de los montos es el interés de ${mesesT(q.d)}: cada mes gana ${f0(q.k)}. Al primer monto se le quitan sus ${mesesT(q.t1)} de interés.`, ecuacion: [`${f0(q.M2 - q.M1)} ÷ ${q.d} = ${f0(q.k)}`, SEP, `${f0(q.M1)} − ${q.t1} × ${f0(q.k)} = `, F(sol(q.C))] } };
        }
        const { c: q, ops } = conOpciones(() => casoS(r, ['coop', 'hermano', 'tienda']), opcionesS);
        return { pregunta: `${q.cx.en(q)} ${q.cx.pide}`, datos: [D_SIMPLE, D_PERIODOS], opciones: ops,
          solucion: { texto: `La tasa es ${q.per}: el tiempo se pasa a ${PER[q.per].pl}. Después se multiplica el capital por la tasa y por ese tiempo.`, ecuacion: ecS(q).concat([' = ', F(sol(q.I))]) } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 2: interés compuesto ----------
  // Objeto: la libreta de un depósito a plazo fijo, con el interés y el saldo de cada año. Cambia: la tasa y los años. ·
  // Permanece: el depósito de S/ 1000. · Progresa: el interés de cada año, que crece. · Se reserva: volver del monto al
  // capital (Predice). · Debe verse: cada año gana más que el anterior.
  const libretaComp = (C, tasa, n, o = {}) => {
    const filas = []; let s = C;
    for (let k = 1; k <= n; k++) { const g = s * tasa / 100; s += g; filas.push([String(k), sol(g), sol(s)]); }
    return fig({ escena: 'libreta', titulo: o.titulo || 'Depósito a plazo fijo', lineas: [d_(`Capital (C): ${sol(C)}`, 'dato'), d_(`Tasa: ${f2(tasa)} % anual`, 'factor')],
      columnas: ['Año', 'Interés', 'Saldo'], filas, filasMax: o.filasMax === undefined ? 4 : o.filasMax, pie: [{ t: 'Monto (M)', monto: sol(s) }] });
  };
  const D_COMP = ['M = ', C_, ' × ', { sup: [par(['1 + ', R100]), 'n'] }, ', con n periodos'];
  const D_POT = 'Potencias: 1,05² = 1,1025; 1,1² = 1,21; 1,1³ = 1,331; 1,2² = 1,44; 1,2³ = 1,728.';
  // Las potencias del factor de un caso (Ahora tú y Así se resuelve): la tabla trae varias, no solo la que se usa.
  const potencias = (fa, ns = [2, 3]) => 'Potencias: ' + ns.map(n => `${fx(fa)}${'⁰¹²³⁴⁵'[n]} = ${fx(Math.pow(fa, n))}`).join('; ') + '.';
  // Tasas creíbles del Perú (nota de la sesión, 10 dic): un depósito gana hasta 10 % al año; lo que pasa de eso es una
  // deuda o un préstamo, y el texto lo dice así.
  const DEUDA_C = { deuda: 1 }, TASAS_C = { ahorro: [5, 8, 10], deuda: [12, 15, 20] };
  const fac = tasa => 1 + tasa / 100;
  const CTX_C = {
    plazo: q => `Se depositan ${sol(q.C)} a plazo fijo, al ${q.tasa} % anual de interés compuesto, durante ${aniosT(q.n)}.`,
    coop: q => `Una cooperativa paga el ${q.tasa} % anual de interés compuesto. Julia deposita ${sol(q.C)} y no los toca en ${aniosT(q.n)}.`,
    fondo: q => `El fondo de una asociación, de ${sol(q.C)}, crece al ${q.tasa} % anual de interés compuesto durante ${aniosT(q.n)}.`,
    premio: q => `Diego guarda un premio de ${sol(q.C)} al ${q.tasa} % anual de interés compuesto, por ${aniosT(q.n)}.`,
  };
  function casoC(r, ids) {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), C = r.elegir([1000, 2000, 4000, 5000, 8000, 10000]), tasa = r.elegir(DEUDA_C[id] ? TASAS_C.deuda : TASAS_C.ahorro), n = r.elegir([2, 3]), M = C * Math.pow(fac(tasa), n);
      // No repite la misión (1000 al 10 %, 2 años), la Predice (2000 al 20 %, 2 años) ni los ejemplos.
      if (!entero(M * 100) || (C === 1000 && tasa === 10) || (C === 2000 && tasa === 20 && n === 2) || (C === 2000 && tasa === 5 && n === 2) || (C === 4000 && tasa === 10 && n === 2) || (C === 5000 && tasa === 20 && n === 2)) continue;
      return { id, C, tasa, n, f: fac(tasa), M: r2(M) };
    }
    throw new Error('casoC');
  }
  const opcionesC = q => opciones(q.M, [
    { id: 'simple', valor: q.C * (1 + q.n * q.tasa / 100), error: 'AR16', siFuera: v => `Sumar ${q.tasa} % por cada año está bien para el interés simple, y da ${v}. En el compuesto, cada año gana también sobre el interés ya sumado.` },
    { id: 'demas', valor: q.C * Math.pow(q.f, q.n + 1), error: 'ID-PER', siFuera: v => `Multiplicar por ${f2(q.f)} cada año está bien, pero hacerlo ${q.n + 1} veces da ${v}: son ${q.n} años, y el día del depósito todavía no se gana nada.` },
    { id: 'interes', valor: q.M - q.C, error: 'ID-CAP', siFuera: v => `Las cuentas están bien, pero ${v} es solo el interés. El monto es todo lo que hay al final: el capital con su interés.` },
    { id: 'uno', valor: q.C * q.f, error: 'ID-PER', siFuera: v => `Multiplicar por ${f2(q.f)} está bien, pero una sola vez da ${v}: ese es el saldo del primer año. Son ${q.n} años: se multiplica ${q.n} veces.` },
    { id: 'veces', valor: q.C * q.f * q.n, error: 'ID-LIN', siFuera: v => `Usar el factor ${f2(q.f)} está bien, pero multiplicarlo por ${q.n} años da ${v}: el factor se aplica una vez por año, es una potencia.` },
    { id: 'dos', valor: q.C + q.M, error: 'ID-CAP', siFuera: v => `El monto, ${sol(q.M)}, está bien hallado, pero sumarle otra vez el capital da ${v}: el monto ya lo trae.` },
  ], sol);
  const pideMonto = '¿Cuál es el monto?';
  const CTX_K = {
    meta: q => `Un depósito al ${q.tasa} % anual de interés compuesto llegó a ${sol(q.M)} en ${aniosT(q.n)}. ¿Cuánto se depositó?`,
    deuda: q => `Una deuda al ${q.tasa} % anual de interés compuesto subió a ${sol(q.M)} en ${aniosT(q.n)}. ¿Cuánto se pidió prestado?`,
    viaje: q => `Para un viaje hacen falta ${sol(q.M)} dentro de ${aniosT(q.n)}. ¿Cuánto hay que depositar hoy al ${q.tasa} % anual de interés compuesto?`,
    moto: q => `Una moto costará ${sol(q.M)} dentro de ${aniosT(q.n)}. ¿Cuánto hay que depositar hoy, al ${q.tasa} % anual de interés compuesto, para pagarla?`,
  };
  const opcionesK = q => opciones(q.C, [
    { id: 'baja', valor: q.M * Math.pow(1 - q.tasa / 100, q.n), error: 'ID-INV', siFuera: v => `Deshacer año por año está bien, pero bajar ${q.tasa} % cada vez da ${v}: bajar ${q.tasa} % no deshace una subida de ${q.tasa} %. Se divide entre ${f2(q.f)}.` },
    { id: 'quita', valor: q.M * (1 - q.n * q.tasa / 100), error: 'ID-INV', siFuera: v => `Quitarle ${q.n * q.tasa} % al monto da ${v}: ese porcentaje se sumó de otra manera, año por año y sobre saldos menores. Se divide entre ${fx(Math.pow(q.f, q.n))}.` },
    { id: 'simple', valor: q.M / (1 + q.n * q.tasa / 100), error: 'AR16', siFuera: v => `Dividir está bien, pero entre ${f2(1 + q.n * q.tasa / 100)} da ${v}: ese es el factor del interés simple. En el compuesto el factor es ${f2(q.f)} multiplicado ${q.n} veces.` },
    { id: 'uno', valor: q.M / q.f, error: 'ID-PER', siFuera: v => `Dividir entre ${f2(q.f)} está bien, pero una sola vez da ${v}: deshace un año, y son ${q.n}.` },
    { id: 'interes', valor: q.M - q.C, error: 'ID-CAP', siFuera: v => `Las cuentas están bien, pero ${v} es el interés que se juntó. Piden el capital, lo del inicio.` },
    { id: 'demas', valor: q.M / Math.pow(q.f, q.n + 1), error: 'ID-PER', siFuera: v => `Dividir entre ${f2(q.f)} una vez por año está bien, pero ${q.n + 1} veces da ${v}: son ${q.n} años.` },
  ], sol);
  const CTX_F = {
    a: q => `Un capital se deposita 2 años al ${q.tasa} % anual. Con interés compuesto gana ${sol(q.D)} más que con interés simple. ¿Cuál es el capital?`,
    b: q => `Al ${q.tasa} % anual, en 2 años, el interés compuesto de un préstamo supera al simple en ${sol(q.D)}. ¿De cuánto es el préstamo?`,
    c: q => `Dos hermanos depositan lo mismo por 2 años al ${q.tasa} % anual: una con interés compuesto y el otro con simple. Ella gana ${sol(q.D)} más. ¿Cuánto depositó cada uno?`,
    d: q => `En 2 años al ${q.tasa} % anual, un depósito con interés compuesto rinde ${sol(q.D)} más que uno igual con interés simple. ¿De cuánto es el depósito?`,
  };
  function casoF(r, ids) {
    for (let i = 0; i < 400; i++) {
      // Solo «b» no dice que es un depósito: ahí la tasa puede ser de un préstamo.
      const id = r.elegir(ids), C = r.elegir([2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 20000, 25000]), tasa = r.elegir(id === 'b' ? [10, 15, 20] : [5, 8, 10]), D = C * tasa * tasa / 10000;
      if (!entero(D) || D < 10 || (C === 5000 && tasa === 10)) continue;
      return { id, C, tasa, D };
    }
    throw new Error('casoF');
  }
  const opcionesF = q => opciones(q.C, [
    { id: 'una', valor: q.D * 100 / q.tasa, error: 'ID-BAS', siFuera: v => `Ver que la diferencia es un ${q.tasa} % está bien, pero ${f0(q.D)} ÷ ${f2(q.tasa / 100)} da ${v}: ese es el interés del primer año. La diferencia es el ${q.tasa} % de ese interés, no del capital.` },
    { id: 'dos', valor: 2 * q.D * 10000 / (q.tasa * q.tasa), error: 'ID-LIN', siFuera: v => `Dividir dos veces entre ${f2(q.tasa / 100)} está bien, pero duplicar además el resultado da ${v}: la diferencia aparece una sola vez, en el segundo año, no en cada año.` },
    { id: 'doble', valor: q.D * 100 / (2 * q.tasa), error: 'ID-LIN', siFuera: v => `Dividir entre ${f2(2 * q.tasa / 100)} da ${v}: ese ${2 * q.tasa} % es todo el interés simple, no la diferencia. La diferencia es el interés que ganó el interés del primer año.` },
    { id: 'mitad', valor: q.D * 10000 / (q.tasa * q.tasa) / 2, error: 'ID-BAS', siFuera: v => `Dividir dos veces entre ${f2(q.tasa / 100)} está bien, pero partirlo además en 2 da ${v}: la diferencia nace una sola vez, en el segundo año.` },
    { id: 'monto', valor: q.C * (1 + q.tasa / 100) * (1 + q.tasa / 100), error: 'ID-CAP', siFuera: v => `Las cuentas del capital están bien, pero multiplicarlo por ${fx((1 + q.tasa / 100) ** 2)} da ${v}: ese es el monto compuesto, no lo que se depositó.` },
  ], sol);

  // ---------- Ejemplos resueltos de «Interés compuesto» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → S/ 1210 · 2 → 1,728 · 3 → S/ 550 · 4 → S/ 2205 · 5 → S/ 840 · 6 → S/ 2000 · 7 → S/ 200 · 8 → 20 % · 9 → S/ 1820 · 10 → S/ 2640 ·
  // 11 → S/ 5000 (B) · 12 → 4 años (D) · 13 → S/ 2000 (A) · 14 → S/ 6000 (E) · 15 → S/ 2000 (C).
  comprobar('ejemplos de la idea 2', [[1000 * 1.1 * 1.1, 1210], [1.2 * 1.2 * 1.2, 1.728], [5000 * 1.1 * 0.1, 550], [2000 * 1.05 * 1.05, 2205], [4000 * 1.21, 4840], [4840 - 4000, 840],
    [2662 / 1.331, 2000], [5000 * 1.44, 7200], [5000 * 1.4, 7000], [1440 / 1000, 1.44], [1.2 * 1.2, 1.44], [2500 * 1.728, 4320], [4320 - 2500, 1820], [2000 * 1.1 * 1.2, 2640],
    [50 / 0.01, 5000], [50 / 0.1, 500], [50 / 0.2, 250], [50 / 0.02, 2500], [50 / 0.001, 50000], [Math.pow(1.2, 4), 2.0736], [242 / 0.1, 2420], [2420 / 1.21, 2000], [r2(242 / 0.3), 806.67], [r2(242 / 0.331), 731.12], [2420 / 1.1, 2200],
    [7986 / 1.331, 6000], [r2(7986 * 0.7), 5590.2], [r2(7986 * 0.729), 5821.79], [r2(7986 / 1.3), 6143.08], [7986 / 1.1, 7260], [2662 / 2420, 1.1], [2420 - 2 * 242, 1936], [2420 - 242, 2178]]);
  const EJEMPLOS_COMP = [
    ejemplo({ nivel: 1, titulo: 'Dos años al 10 %',
      enunciado: 'Se depositan S/ 1000 al 10 % anual de interés compuesto. ¿Cuál es el monto a los 2 años?',
      datos: [D_COMP], figura: fig({ escena: 'libreta', titulo: 'Depósito a plazo fijo', lineas: [d_('Capital: S/ 1000', 'dato'), d_('Tasa: 10 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', 'S/ 100', 'S/ 1100'], ['2', '?', '?']] }),
      solucion: [{ texto: 'Cada año el saldo se multiplica por 1,1: el 100 % que había más el 10 % que gana.', ecuacion: [O('1000'), ' × ', I('1,1'), ' × ', I('1,1'), ' = ', F('1210')] }],
      respuesta: [F('S/ 1210')] }),
    ejemplo({ nivel: 1, titulo: 'El factor de tres años',
      enunciado: 'Un préstamo cobra 20 % anual de interés compuesto. Si no se paga nada, ¿por qué número queda multiplicada la deuda a los 3 años?',
      datos: [D_COMP],
      solucion: [{ texto: 'Cada año multiplica por 1,2. En 3 años, tres veces.', ecuacion: [{ sup: [I('1,2'), '3'] }, ' = ', F('1,728')] }],
      respuesta: ['Por ', F('1,728')] }),
    ejemplo({ nivel: 1, titulo: 'El interés del segundo año',
      enunciado: 'Se depositan S/ 5000 al 10 % anual de interés compuesto. ¿Cuánto interés gana solo en el segundo año?',
      datos: ['En el interés compuesto, cada año gana el r % del saldo con que empieza ese año.'],
      figura: fig({ escena: 'libreta', titulo: 'Depósito a plazo fijo', lineas: [d_('Capital: S/ 5000', 'dato'), d_('Tasa: 10 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', '?', '?'], ['2', '?', '?']] }),
      solucion: [{ texto: 'El primer año gana 500 y el saldo sube a 5500. El segundo año gana el 10 % de ese saldo.', ecuacion: ['5500 × ', fr(I('10'), '100'), ' = ', F('550')] }],
      respuesta: [F('S/ 550')] }),
    ejemplo({ nivel: 1, titulo: 'Dos años al 5 %',
      enunciado: 'Un depósito de S/ 2000 gana 5 % anual de interés compuesto. ¿Cuánto hay a los 2 años?',
      datos: [D_COMP, D_POT],
      solucion: [{ texto: 'El factor de cada año es 1,05, y en dos años es 1,05 al cuadrado.', ecuacion: [O('2000'), ' × 1,1025 = ', F('2205')] }],
      respuesta: [F('S/ 2205')] }),
    ejemplo({ nivel: 1, titulo: 'Solo el interés',
      enunciado: 'Se depositan S/ 4000 al 10 % anual de interés compuesto, por 2 años. ¿Cuánto interés ganan en total?',
      datos: [D_COMP, D_POT],
      solucion: [{ texto: 'Primero el monto, y el interés es lo que el monto pasa del capital.', ecuacion: [O('4000'), ' × 1,21 = 4840', SEP, '4840 − ', O('4000'), ' = ', F('840')] }],
      respuesta: [F('S/ 840')] }),
    ejemplo({ nivel: 2, titulo: 'Del monto al capital',
      enunciado: 'Un depósito al 10 % anual de interés compuesto llegó a S/ 2662 en 3 años. ¿Cuánto se depositó?',
      datos: [D_COMP, D_POT],
      solucion: [{ texto: 'En 3 años el capital quedó multiplicado por 1,1 tres veces: por 1,331.', ecuacion: [{ sup: [I('1,1'), '3'] }, ' = 1,331'] },
        { texto: 'Para volver al capital se divide el monto entre ese factor.', ecuacion: ['2662 ÷ 1,331 = ', F('2000')] }],
      respuesta: [F('S/ 2000')] }),
    ejemplo({ nivel: 2, titulo: 'Compuesto contra simple',
      enunciado: 'Se prestan S/ 5000 por 2 años al 20 % anual. ¿Cuánto más se cobra con interés compuesto que con interés simple?',
      datos: [D_COMP, D_FACTOR_S, D_POT],
      solucion: [{ texto: 'Con compuesto el factor es 1,44; con simple, 1 más 40 centésimos.', ecuacion: [O('5000'), ' × 1,44 = 7200', SEP, O('5000'), ' × 1,4 = 7000'] },
        { texto: 'La diferencia es el interés que ganó el interés del primer año.', ecuacion: ['7200 − 7000 = ', F('200')] }],
      respuesta: [F('S/ 200'), ' más'] }),
    ejemplo({ nivel: 2, titulo: 'Hallar la tasa',
      enunciado: 'Una deuda de S/ 1000 con interés compuesto subió a S/ 1440 en 2 años, sin pagos. ¿Cuál fue la tasa anual?',
      datos: [D_COMP, D_POT],
      figura: fig({ escena: 'libreta', titulo: 'Préstamo', lineas: [d_('Capital: S/ 1000', 'dato'), 'Tasa: ? anual'], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', '?', '?'], ['2', '?', 'S/ 1440']] }),
      solucion: [{ texto: 'La deuda quedó multiplicada por 1,44 en dos años.', ecuacion: ['1440 ÷ ', O('1000'), ' = 1,44'] },
        { texto: 'El factor de un año, multiplicado por sí mismo, da 1,44: es 1,2. Cada año subió 20 %.', ecuacion: ['1,2 × 1,2 = 1,44'] }],
      respuesta: [F('20 % anual')] }),
    ejemplo({ nivel: 2, titulo: 'Tres años al 20 %',
      enunciado: 'Se prestan S/ 2500 al 20 % anual de interés compuesto por 3 años. ¿Cuánto interés se paga en total?',
      datos: [D_COMP, D_POT],
      solucion: [{ texto: 'El monto es el capital por 1,2 tres veces.', ecuacion: [O('2500'), ' × 1,728 = 4320'] },
        { texto: 'El interés es el monto menos el capital.', ecuacion: ['4320 − ', O('2500'), ' = ', F('1820')] }],
      respuesta: [F('S/ 1820')] }),
    ejemplo({ nivel: 2, titulo: 'Dos tasas seguidas',
      enunciado: 'Un préstamo de S/ 2000 cobra 10 % el primer año y 20 % el segundo, con interés compuesto. Si no se paga nada, ¿cuánto se debe al final?',
      datos: ['Cada año, el saldo se multiplica por 1 + r/100, con la tasa de ese año.'],
      solucion: [{ texto: 'Cada año tiene su factor: 1,1 el primero y 1,2 el segundo.', ecuacion: [O('2000'), ' × ', I('1,1'), ' = 2200'] },
        { texto: 'El segundo año gana sobre el saldo nuevo.', ecuacion: ['2200 × ', I('1,2'), ' = ', F('2640')] }],
      respuesta: [F('S/ 2640')] }),
    ejemplo({ nivel: 3, titulo: 'La diferencia con el simple',
      enunciado: 'En 2 años al 10 % anual, el interés compuesto de un capital supera al interés simple en S/ 50. ¿Cuál es el capital?',
      datos: [D_COMP, D_FACTOR_S, D_POT],
      alternativas: ['S/ 500', 'S/ 5000', 'S/ 250', 'S/ 2500', 'S/ 50 000'], correcta: 'S/ 5000',
      errores: { A: 50 / 0.1, C: 50 / 0.2, D: 50 / 0.02, E: 50 / 0.001 },
      solucion: [{ texto: 'Con compuesto el monto es 1,21 veces el capital; con simple, 1,2 veces. La diferencia es 0,01 del capital.', ecuacion: ['1,21 − 1,2 = 0,01'] },
        { texto: 'Si un centésimo del capital es 50, el capital es 50 entre 0,01.', ecuacion: ['50 ÷ 0,01 = ', F('5000')] }],
      explica: ['**A** divide una sola vez entre 0,1: eso da el interés del primer año; **C** divide entre 0,2, todo el interés simple.',
        '**D** divide entre 0,02, el doble de la diferencia; **E** corre mal la coma: 50 ÷ 0,001.'],
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 5000')] }),
    ejemplo({ nivel: 3, titulo: 'Más del doble',
      enunciado: 'Una deuda sin pagos crece al 20 % anual de interés compuesto. ¿Después de cuántos años completos pasa por primera vez del doble?',
      datos: [D_COMP, 'Potencias: 1,2² = 1,44; 1,2³ = 1,728; 1,2⁴ = 2,0736.'],
      alternativas: ['3 años', '5 años', '10 años', '4 años', '2 años'], correcta: '4 años',
      errores: { A: 3, B: 100 / 20, C: 2 / 0.2, E: 2 },
      solucion: [{ texto: 'Se busca el primer año en que el factor pasa de 2. A los 3 años es 1,728: todavía no.', ecuacion: [{ sup: [I('1,2'), '3'] }, ' = 1,728'] },
        { texto: 'A los 4 años el factor ya pasa de 2.', ecuacion: [{ sup: [I('1,2'), '4'] }, ' = 2,0736'] }],
      explica: ['**A** se queda en 1,728, que no llega al doble; **B** usa el interés simple: 100 ÷ 20 = 5, pero el compuesto llega antes.',
        '**C** divide 2 entre 0,2; **E** cree que duplicar es contar 2 periodos: a los 2 años el factor es 1,44.'],
      respuesta: [{ negrita: 'D' }, ', ', F('4 años')] }),
    ejemplo({ nivel: 3, titulo: 'El interés del tercer año',
      enunciado: 'Un depósito al 10 % anual de interés compuesto gana S/ 242 solo en su tercer año. ¿Cuánto se depositó?',
      datos: ['En el interés compuesto, cada año gana el r % del saldo con que empieza ese año.', D_COMP, D_POT],
      alternativas: ['S/ 2000', 'S/ 2420', 'S/ 806,67', 'S/ 731,12', 'S/ 2200'], correcta: 'S/ 2000',
      errores: { B: 242 / 0.1, C: 242 / 0.3, D: 242 / 0.331, E: 2420 / 1.1 },
      solucion: [{ texto: 'El tercer año gana el 10 % del saldo que había al terminar el segundo.', ecuacion: ['242 ÷ 0,1 = 2420'] },
        { texto: 'Ese saldo es el capital después de 2 años: se divide entre 1,21.', ecuacion: ['2420 ÷ 1,21 = ', F('2000')] }],
      explica: ['**B** da el saldo del segundo año, no el depósito; **C** reparte 242 como si fuera el 30 % del capital.',
        '**D** toma 242 como todo el interés de 3 años: 242 ÷ 0,331; **E** retrocede un solo año: 2420 ÷ 1,1.'],
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 2000')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánto depositar hoy',
      enunciado: 'Una familia necesita S/ 7986 dentro de 3 años. ¿Cuánto debe depositar hoy al 10 % anual de interés compuesto?',
      datos: [D_COMP, D_POT],
      alternativas: ['S/ 5590,20', 'S/ 5821,79', 'S/ 6143,08', 'S/ 7260', 'S/ 6000'], correcta: 'S/ 6000',
      errores: { A: 7986 * 0.7, B: 7986 * 0.9 * 0.9 * 0.9, C: 7986 / 1.3, D: 7986 / 1.1 },
      figura: fig({ escena: 'libreta', titulo: 'Depósito a plazo fijo', lineas: ['Capital: ?', d_('Tasa: 10 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', '?', '?'], ['2', '?', '?'], ['3', '?', 'S/ 7986']] }),
      solucion: [{ texto: 'El depósito de hoy, multiplicado por 1,1 tres veces, tiene que dar 7986.', ecuacion: [O('C'), ' × 1,331 = 7986'] },
        { texto: 'Se divide el monto entre el factor.', ecuacion: ['7986 ÷ 1,331 = ', F('6000')] }],
      explica: ['**A** le quita 30 % al monto y **B** le baja 10 % tres veces: bajar un porcentaje no deshace una subida.',
        '**C** divide entre 1,3, el factor del interés simple; **D** retrocede un solo año: 7986 ÷ 1,1.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 6000')] }),
    ejemplo({ nivel: 3, titulo: 'Dos saldos seguidos',
      enunciado: 'Un depósito con interés compuesto anual vale S/ 2420 a los 2 años y S/ 2662 a los 3 años. ¿Cuánto se depositó?',
      datos: [D_COMP, D_POT],
      alternativas: ['S/ 1936', 'S/ 2178', 'S/ 2000', 'S/ 2200', 'S/ 242'], correcta: 'S/ 2000',
      errores: { A: 2420 - 2 * 242, B: 2420 - 242, D: 2420 / 1.1, E: 2662 - 2420 },
      solucion: [{ texto: 'De un año al siguiente el saldo se multiplica por el factor: aquí, por 1,1. La tasa es 10 %.', ecuacion: ['2662 ÷ 2420 = 1,1'] },
        { texto: 'El saldo de los 2 años se divide entre 1,1 dos veces.', ecuacion: ['2420 ÷ 1,21 = ', F('2000')] }],
      explica: ['**A** y **B** restan 242 dos veces o una vez, como si cada año ganara lo mismo: eso pasa en el interés simple.',
        '**D** retrocede un solo año: 2420 ÷ 1,1; **E** da el interés del tercer año.'],
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 2000')] }),
  ];

  const compuesto = {
    id: 'simple-compuesto',
    titulo: 'Interés compuesto',
    pregunta: '¿Qué pasa cuando el interés ganado también gana interés?',
    temas: ['Interés compuesto y continuo', 'Valor presente y futuro'],
    pieza: PZ,
    aprendizaje: 'En el interés compuesto cada periodo multiplica el saldo por 1 + r/100. Para volver del monto al capital se divide entre ese factor.',
    actividad: 'Dejar S/ 1000 a plazo fijo y ver el interés de cada año.',
    lee: {
      tarjetas: [
        { titulo: 'Capitalizar', texto: 'En un depósito a plazo fijo no retiras el interés: al terminar cada año se suma a lo que ya tenías. A eso se le llama capitalizar el interés.' },
        { titulo: 'Interés compuesto', texto: 'Cuando el interés se capitaliza, el año siguiente empieza con un saldo mayor, y la tasa se aplica a ese saldo. Ese es el interés compuesto.',
          pieza: PZ, dibujo: fig({ escena: 'libreta', titulo: 'Depósito a plazo fijo', lineas: [d_('Capital: S/ 1000', 'dato'), d_('Tasa: 10 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', 'S/ 100', 'S/ 1100']], filasMax: 1 }) },
        { titulo: 'Qué mirar al jugar', texto: 'La libreta tiene una fila por año, con el interés de ese año y el saldo que deja. Sube los años y mira la columna del interés: ¿se repite, como en el interés simple?' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Este depósito a plazo fijo capitaliza su interés cada año. Elige la tasa y los años, y mira cuánto gana cada año.',
      mision: {
        texto: 'Haz que los S/ 1000 lleguen justo a S/ 1210.',
        logrado: v => v.r === 10 && v.n === 2,
        bien: ['Listo: 1000 → 1100 → 1210. El segundo año ganó S/ 110, no S/ 100.'],
        pista: 'Prueba con 10 % anual y mira el saldo de cada año.',
      },
      voz: 'Mira la columna del interés, año por año.',
      leyenda: [
        { s: C_, t: 'el capital: lo que se depositó' },
        { s: I('r %'), t: 'la tasa de cada año' },
        { s: 'n', t: 'cuántos periodos pasan: aquí, años' },
        { s: 'M', t: 'el monto: el saldo final' },
      ],
      controles: [
        { id: 'r', etiqueta: 'Tasa anual (r)', color: 'c-i', min: 4, max: 10, paso: 2, inicio: 8, unidad: '%', decimales: 0 },
        { id: 'n', etiqueta: 'Años (n)', min: 1, max: 4, paso: 1, inicio: 1, unidad: '', decimales: 0 },
      ],
      dibujo: v => libretaComp(1000, v.r, v.n),
      lectura: v => { const a = 1000 * v.r / 100, u = 1000 * Math.pow(fac(v.r), v.n - 1) * v.r / 100; return [v.n === 1 ? `Año 1: gana ${sol(a)} sobre el depósito` : `Año ${v.n}: gana ${sol(u)}; el año 1 ganó ${sol(a)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una deuda, al 20 % anual de interés compuesto, subió a S/ 2880 en 2 años. ¿Cuánto se pidió prestado?',
      datos: ['Monto a los 2 años: S/ 2880.', 'Tasa: 20 % anual; el interés se capitaliza cada año.'],
      voz: 'Ahora hay que ir hacia atrás.',
      opciones: [
        { id: 'c', texto: 'S/ 2000', correcta: true },
        { id: 'quita', texto: 'S/ 1728', error: 'ID-INV', siFuera: 'Quitarle 40 % al monto, 20 % por cada año, da 1728. Pero ese 40 % no se sumó así: cada año se ganó sobre un saldo distinto, y menor que el monto.' },
        { id: 'baja', texto: 'S/ 1843,20', error: 'ID-INV', siFuera: 'Deshacer año por año tiene sentido, pero bajar 20 % dos veces da 1843,20: bajar 20 % no deshace una subida de 20 %, porque se toma de un saldo mayor.' },
        { id: 'simple', texto: 'S/ 2057,14', error: 'AR16', siFuera: 'Dividir tiene sentido, pero 2880 ÷ 1,4 da 2057,14: ese 1,4 es el factor del interés simple. Aquí el segundo año ganó también sobre el interés del primero.' },
      ],
      dibujo: fig({ escena: 'libreta', titulo: 'Préstamo', lineas: ['Capital: ?', d_('Tasa: 20 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', '?', '?'], ['2', '?', 'S/ 2880']] }),
      revelar: fig({ escena: 'libreta', titulo: 'Préstamo', lineas: [d_('Capital: S/ 2000', 'seguro'), d_('Tasa: 20 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', 'S/ 400', 'S/ 2400'], ['2', 'S/ 480', 'S/ 2880']] }),
      coincide: 'Coincide: la deuda sube a S/ 2400 y después a S/ 2880.',
      noCoincide: 'Revisemos: cada año el saldo se multiplica por un mismo número. ¿Cómo se deshace una multiplicación?',
    },
    mira: {
      haz: ['Sigue un año más', 'Deshaz los dos años', 'Comprueba hacia adelante'],
      pieza: PZ,
      datos: { escena: 'libreta', titulo: 'Préstamo', lineas: [d_('Capital: ?', null, 0), d_('Tasa: 20 % anual', 'factor')], columnas: ['Año', 'Interés', 'Saldo'],
        filas: [['1', d_('S/ 400', null, 3), d_('S/ 2400', null, 3)], ['2', d_('S/ 480', null, 3), 'S/ 2880']] },
      voz: 'Lo que se multiplicó, se deshace dividiendo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada año el saldo queda multiplicado por 1,2: el 100 % que había más el 20 % que gana.', ecuacion: ['1 + ', fr(I('20'), '100'), ' = ', I('1,2')] },
        { estado: { corte: 1 }, texto: 'En 2 años la deuda se multiplicó por 1,2 dos veces, es decir, por 1,44.', ecuacion: [O('C'), ' × ', I('1,2'), ' × ', I('1,2'), ' = 2880'] },
        { estado: { corte: 2 }, texto: 'Una multiplicación se deshace dividiendo: el monto entre 1,44 da lo que se prestó.', ecuacion: ['2880 ÷ 1,44 = ', F('2000')] },
        { estado: { corte: 3 }, texto: 'Comprueba hacia adelante: el primer año gana 400 y el segundo, 480, porque gana sobre 2400.', ecuacion: ['2000 × 1,2 = 2400', SEP, '2400 × 1,2 = 2880'] },
      ],
    },
    regla: {
      texto: 'En el interés compuesto, el interés de cada periodo se suma al saldo, y el periodo siguiente gana sobre ese saldo mayor. Por eso cada periodo multiplica el saldo por el mismo factor, 1 + r/100, y en n periodos se multiplica n veces. Para volver del monto al capital se divide entre ese factor.',
      ecuacion: ['M = ', C_, ' × ', { sup: [par(['1 + ', R100]), 'n'] }, SEP, '1210 = ', O('1000'), ' × ', { sup: [I('1,1'), '2'] }],
      condicion: 'la tasa es la de cada periodo, n cuenta esos periodos y nadie deposita ni retira en medio; si el interés se retira cada año, el saldo no crece y el interés es simple.',
      voz: 'Cada periodo, el mismo factor.',
      dibujo: libretaComp(1000, 10, 2, { filasMax: 2 }),
    },
    // En el mundo: el legado de Benjamin Franklin. En 1790 dejó 1000 libras a Boston y 1000 a Filadelfia para prestar con
    // interés durante 200 años; en 1990 los dos fondos valían unos 6,5 millones de dólares (Britannica, «Which cities did
    // Ben Franklin start a savings account for?»; The Franklin Institute, «Benjamin Franklin's Donor Story»). Búsqueda web
    // del 10 dic 2026.
    mundo: {
      hecho: 'El regalo de Franklin creció durante 200 años',
      parrafos: [
        'Benjamin Franklin murió en 1790 y dejó 1000 libras a la ciudad de Boston y 1000 a Filadelfia. Pidió que ese dinero se prestara con interés a jóvenes artesanos y que nadie lo retirara antes de 200 años.',
        'Los intereses que pagaban los artesanos volvían al fondo y se prestaban otra vez, de modo que también ganaban interés. En 1990, contados ya en la moneda de Estados Unidos, los dos fondos juntos valían unos 6,5 millones de dólares.',
      ],
      pregunta: {
        texto: 'Un fondo con interés compuesto se duplica cada 15 años. ¿Por cuánto queda multiplicado en 60 años?',
        opciones: [
          { id: 'c', texto: 'Por 16', correcta: true },
          { id: 'suma', texto: 'Por 8', error: 'ID-LIN', siFuera: 'Contar 4 duplicaciones está bien, pero 2 × 4 da 8: así cada duplicación sumaría lo mismo. Cada una duplica lo que dejó la anterior.' },
          { id: 'veces', texto: 'Por 4', error: 'ID-LIN', siFuera: 'En 60 años hay 4 periodos de 15, pero el fondo no se multiplica por 4: se duplica 4 veces seguidas.' },
        ],
        porque: 'Cada 15 años el factor es 2, y en 60 años se aplica 4 veces: 2 × 2 × 2 × 2 = 16. El mismo factor, una vez por periodo.',
      },
      fuente: 'Britannica, «Which cities did Ben Franklin start a savings account for?»; The Franklin Institute.',
    },
    ejemplos: EJEMPLOS_COMP,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoC(r, ['viaje', 'moto']), fn = Math.pow(q.f, q.n);
          return { enunciado: CTX_K[q.id](q), datos: [D_COMP, potencias(q.f)],
            pasos: [
              { tipo: 'pide', texto: 'Piden el capital: lo que hay que depositar hoy para llegar a ese monto.' },
              { tipo: 'datos', texto: ['El monto es ', sol(q.M), ', la tasa es ', I(`${q.tasa} %`), ` anual y pasan ${aniosT(q.n)}. El interés se capitaliza cada año.`] },
              { tipo: 'regla', texto: 'Cada año el saldo se multiplica por 1 más la tasa. El monto es el capital por ese factor, una vez por año; para volver, se divide.', ecuacion: ['M = ', C_, ' × ', { sup: [par(['1 + ', R100]), 'n'] }] },
              { tipo: 'cuentas', texto: `El factor de un año es ${f2(q.f)}. En ${aniosT(q.n)} el capital queda multiplicado por ${fx(fn)}.`, ecuacion: [{ sup: [I(f2(q.f)), String(q.n)] }, ` = ${fx(fn)}`, SEP, `${f2(q.M)} ÷ ${fx(fn)} = `, F(f0(q.C))] },
              { tipo: 'sentido', texto: `El capital sale menor que el monto, como debe ser. Quitarle ${q.n * q.tasa} % al monto daría ${sol(q.M * (1 - q.n * q.tasa / 100))}, que es otra cantidad: ese porcentaje no se tomó del monto.` },
            ],
            respuesta: [F(sol(q.C))] };
        }
        if (tipo === 2) {
          const q = casoF(r, ['c', 'd']), t = q.tasa / 100;
          return { enunciado: CTX_F[q.id](q), datos: [D_COMP, D_FACTOR_S],
            pasos: [
              { tipo: 'pide', texto: 'Piden el capital, que es el mismo en los dos depósitos.' },
              { tipo: 'datos', texto: ['La tasa es ', I(`${q.tasa} %`), ` anual, pasan 2 años y el interés compuesto gana ${sol(q.D)} más que el simple.`] },
              { tipo: 'regla', texto: 'Con interés compuesto el capital se multiplica por el factor dos veces; con simple, por 1 más dos veces la tasa. La diferencia de esos números, por el capital, es lo que gana de más.' },
              { tipo: 'cuentas', texto: `El factor compuesto es ${f2(1 + t)} al cuadrado, y el simple, ${f2(1 + 2 * t)}. La diferencia es ${fx(t * t)} del capital.`, ecuacion: [`${fx((1 + t) * (1 + t))} − ${f2(1 + 2 * t)} = ${fx(t * t)}`, SEP, `${f0(q.D)} ÷ ${fx(t * t)} = `, F(f0(q.C))] },
              { tipo: 'sentido', texto: `Esa diferencia es el interés que ganó el interés del primer año: el ${q.tasa} % de ${sol(q.C * t)} es ${sol(q.D)}.` },
            ],
            respuesta: [F(sol(q.C))] };
        }
        const q = casoC(r, ['fondo', 'premio']);
        const saldos = Array.from({ length: q.n + 1 }, (_, k) => f2(q.C * Math.pow(q.f, k)));
        return { enunciado: `${CTX_C[q.id](q)} ${pideMonto}`, datos: [D_COMP, potencias(q.f)],
          pasos: [
            { tipo: 'pide', texto: 'Piden el monto: todo lo que hay al final, el capital con sus intereses.' },
            { tipo: 'datos', texto: ['El capital es ', O(sol(q.C)), ', la tasa es ', I(`${q.tasa} %`), ` anual y pasan ${aniosT(q.n)}. El interés es compuesto: se suma al saldo cada año.`] },
            { tipo: 'regla', texto: 'Cada año el saldo se multiplica por 1 más la tasa, porque el interés gana sobre todo lo que ya hay.', ecuacion: ['M = ', C_, ' × ', { sup: [par(['1 + ', R100]), 'n'] }] },
            { tipo: 'cuentas', texto: `El factor de cada año es ${f2(q.f)}. Año por año, el saldo pasa por ${saldos.join(', ')}.`, ecuacion: [O(f0(q.C)), ' × ', { sup: [I(f2(q.f)), String(q.n)] }, ' = ', F(f2(q.M))] },
            { tipo: 'sentido', texto: `Con interés simple serían ${sol(q.C * (1 + q.n * q.tasa / 100))}. El compuesto da más, porque el interés de cada año también gana interés.` },
          ],
          respuesta: [F(sol(q.M))] };
      },
    },
    // Ahora tú (semilla % 3): 0 el monto · 1 el capital desde el monto · 2 el capital desde la diferencia entre el
    // interés compuesto y el simple (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Qué factor multiplica al saldo cada año?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoC(r, ['meta', 'deuda']), opcionesK), fn = Math.pow(q.f, q.n);
          return { pregunta: CTX_K[q.id](q), datos: [D_COMP, potencias(q.f)], opciones: ops,
            solucion: { texto: `En ${aniosT(q.n)} el capital quedó multiplicado por ${f2(q.f)} una vez por año: por ${fx(fn)}. Para volver se divide el monto entre ese factor.`, ecuacion: [`${f2(q.M)} ÷ ${fx(fn)} = `, F(sol(q.C))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoF(r, ['a', 'b']), opcionesF), t = q.tasa / 100;
          return { pregunta: CTX_F[q.id](q), datos: [D_COMP, D_FACTOR_S], opciones: ops,
            solucion: { texto: `El factor compuesto de 2 años es ${fx((1 + t) * (1 + t))} y el simple, ${f2(1 + 2 * t)}: la diferencia es ${fx(t * t)} del capital.`, ecuacion: [`${f0(q.D)} ÷ ${fx(t * t)} = `, F(sol(q.C))] } };
        }
        const { c: q, ops } = conOpciones(() => casoC(r, ['plazo', 'coop']), opcionesC);
        return { pregunta: `${CTX_C[q.id](q)} ${pideMonto}`, datos: [D_COMP, potencias(q.f)], opciones: ops,
          solucion: { texto: `Cada año el saldo se multiplica por ${f2(q.f)}, porque gana sobre todo lo que ya hay. En ${aniosT(q.n)}, ${q.n} veces.`, ecuacion: [O(f0(q.C)), ' × ', { sup: [I(f2(q.f)), String(q.n)] }, ' = ', F(sol(q.M))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 3: tasa nominal y tasa efectiva ----------
  // Objeto: el aviso de la ventanilla («20 % anual, capitalizable cada semestre») y la libreta por periodos. Cambia: la
  // tasa nominal y cada cuánto se capitaliza. · Permanece: S/ 1000 durante un año. · Progresa: la lectura (tasa del
  // periodo → lo que crece al año). · Se reserva: más de un año (Predice: 2 años son 4 semestres). · Debe verse: al
  // capitalizar más seguido, el año deja más que la tasa anunciada.
  const M_DE = { 1: 'anual', 2: 'semestral', 3: 'cuatrimestral', 4: 'trimestral' };
  const avisoEsc = (r, per) => ({ escena: 'aviso', lineas: ['Préstamos', d_(`${f2(r)} % anual`, 'factor'), `capitalizable ${PER[per].cada}`] });
  const libretaPer = (C, r, m, n, o = {}) => {
    const per = M_DE[m], f = 1 + r / m / 100, filas = []; let s = C;
    for (let k = 1; k <= n; k++) { s *= f; filas.push({ celdas: [`${PER[per].uno} ${k}`, `${f2(r / m)} %`, sol(s)], desde: o.desde ? o.desde(k) : 0 }); }
    return { escena: 'libreta', titulo: 'Libreta', lineas: [d_(`Capital (C): ${sol(C)}`, 'dato')], columnas: ['Periodo', 'Tasa', 'Saldo'], filas, filasMax: o.filasMax === undefined ? 4 : o.filasMax, pie: o.pie };
  };
  const D_NOM = 'Tasa de cada periodo = tasa nominal anual ÷ m, con m capitalizaciones al año.';
  const D_POT3 = 'Potencias: 1,05² = 1,1025; 1,1² = 1,21; 1,1³ = 1,331; 1,1⁴ = 1,4641; 1,2² = 1,44; 1,2³ = 1,728.';
  const D_CUAD = 'Potencias: 1,03² = 1,0609; 1,04² = 1,0816; 1,05² = 1,1025.';
  const potN = q => (q.id === 'b' ? D_POT3 : D_CUAD);
  // «=» si la cuenta es exacta; «≈» si se redondeó (1,02⁴ − 1 = 0,08243216 → 8,24 %).
  const igual = (a, b) => (Math.abs(a - b) < 1e-9 ? ' = ' : ' ≈ ');
  // Tasas creíbles (nota del 10 dic): los depósitos, hasta 10 % nominal; las tasas altas, solo en deudas y préstamos.
  const CAPS_AH = [{ r: 10, per: 'semestral', f: 1.05 }, { r: 8, per: 'semestral', f: 1.04 }, { r: 6, per: 'semestral', f: 1.03 }, { r: 8, per: 'trimestral', f: 1.02 }];
  const CAPS_DE = [{ r: 20, per: 'semestral', f: 1.1 }, { r: 40, per: 'trimestral', f: 1.1 }, { r: 40, per: 'semestral', f: 1.2 }, { r: 30, per: 'cuatrimestral', f: 1.1 }];
  const CTX_P = {
    plazo: q => `Se depositan ${sol(q.C)} al ${q.r} % anual capitalizable ${PER[q.per].cada}, durante ${aniosMeses(q.meses / 12)}.`,
    caja: q => `Una caja paga ${q.r} % anual capitalizable ${PER[q.per].cada}. Elena deposita ${sol(q.C)} por ${aniosMeses(q.meses / 12)}.`,
    deuda: q => `Una deuda de ${sol(q.C)} crece al ${q.r} % anual capitalizable ${PER[q.per].cada}, durante ${aniosMeses(q.meses / 12)}.`,
    socio: q => `Un socio deja ${sol(q.C)} en su cooperativa, al ${q.r} % anual capitalizable ${PER[q.per].cada}, por ${aniosMeses(q.meses / 12)}.`,
  };
  function casoP(r, ids) {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), k = r.elegir(id === 'deuda' ? CAPS_DE : CAPS_AH), n = r.elegir(k.f === 1.1 ? [2, 3, 4] : [2, 3]), C = r.elegir([1000, 2000, 4000, 5000, 8000, 10000]);
      const P = PER[k.per].meses, m = 12 / P, M = C * Math.pow(k.f, n);
      // No repite la misión (1000 al 20 % semestral, un año) ni los ejemplos 4, 6, 9 y 12.
      if (!entero(M * 100) || (C === 1000 && k.r === 20) || (C === 2000 && k.r === 40 && k.per === 'trimestral' && n === 3) || (C === 10000 && k.r === 20 && n === 4)) continue;
      return { id, C, r: k.r, per: k.per, f: k.f, n, m, P, meses: n * P, tp: k.r / m, M: r2(M) };
    }
    throw new Error('casoP');
  }
  const opcionesP = q => { const p = PER[q.per], tiempo = aniosMeses(q.meses / 12); return opciones(q.M, [
    { id: 'simple', valor: q.C * (1 + q.r / 100 * q.meses / 12), error: 'AR16', siFuera: v => `Usar el ${q.r} % anual por ${tiempo} está bien para el interés simple, y da ${v}. Aquí el interés se capitaliza ${p.cada}: son ${q.n} ${p.pl} al ${f2(q.tp)} %.` },
    { id: 'uno', valor: q.C * q.f, error: 'ID-PER', siFuera: v => `Sacar la tasa de cada ${p.uno}, ${f2(q.tp)} %, está bien, pero aplicarla una sola vez da ${v}. En ${tiempo} hay ${q.n} ${p.pl}.` },
    { id: 'nominal', valor: q.C * Math.pow(1 + q.r / 100, q.n), error: 'ID-NOM', siFuera: v => `Contar ${q.n} periodos está bien, pero aplicar ${q.r} % en cada uno da ${v}: el ${q.r} % es de todo el año. A cada ${p.uno} le toca ${f2(q.tp)} %.` },
    { id: 'interes', valor: q.M - q.C, error: 'ID-CAP', siFuera: v => `Las cuentas están bien, pero ${v} es solo el interés. Piden todo lo que hay al final.` },
    { id: 'veces', valor: q.C * Math.pow(q.f, q.n * q.m), error: 'ID-PER', siFuera: v => `Usar ${f2(q.tp)} % por periodo está bien, pero contar ${q.n * q.m} periodos da ${v}: en ${tiempo} hay ${q.n} ${p.pl}.` },
    { id: 'dos', valor: q.C + q.M, error: 'ID-CAP', siFuera: v => `El saldo final, ${sol(q.M)}, está bien hallado, pero sumarle otra vez el capital da ${v}: el saldo ya lo trae.` },
    { id: 'ultimo', valor: q.C * Math.pow(q.f, q.n - 1) * q.tp / 100, error: 'ID-CAP', siFuera: v => `Aplicar ${f2(q.tp)} % por ${p.uno} está bien, pero ${v} es solo el interés del último ${p.uno}. Piden todo lo que hay al final.` },
  ], sol); };
  const TEAS_AH = [[10, 'semestral'], [8, 'semestral'], [6, 'semestral'], [8, 'trimestral']];
  const TEAS_DE = [[40, 'semestral'], [30, 'cuatrimestral'], [24, 'semestral'], [60, 'cuatrimestral'], [24, 'trimestral']];
  const CTX_T = {
    coop: q => `Una cooperativa anuncia ${q.r} % anual capitalizable ${PER[q.per].cada}. ¿Cuál es su tasa efectiva anual?`,
    banco: q => `Un préstamo cobra ${q.r} % anual capitalizable ${PER[q.per].cada}. ¿Qué tasa efectiva anual cobra en realidad?`,
    aviso: q => `Un aviso dice: «${q.r} % anual, capitalizable ${PER[q.per].cada}». ¿Cuánto crece un depósito en un año, en porcentaje?`,
    caja: q => `Una caja ofrece ${q.r} % anual capitalizable ${PER[q.per].cada}. ¿A qué tasa efectiva anual equivale?`,
  };
  function casoT(r, ids) {
    const id = r.elegir(ids), [rr, per] = r.elegir(id === 'banco' ? TEAS_DE : TEAS_AH), m = 12 / PER[per].meses, f = 1 + rr / m / 100;
    return { id, r: rr, per, m, f, tp: rr / m, fa: Math.pow(f, m), tea: r2((Math.pow(f, m) - 1) * 100) };
  }
  const opcionesT = q => { const p = PER[q.per]; return opciones(q.tea, [
    { id: 'doble', valor: q.r + q.tp * q.tp / 100 * q.m, error: 'ID-NOM', siFuera: v => `Sumarle a la nominal el interés que gana el interés está bien, pero contarlo ${q.m} veces da ${v}. Mejor multiplica el factor ${fx(q.f)} por sí mismo, ${q.m} veces.` },
    { id: 'nominal', valor: q.r, error: 'ID-NOM', siFuera: v => `${v} es la tasa nominal, la que se anuncia. Como el interés se capitaliza ${p.cada}, cada ${p.uno} gana sobre un saldo mayor y el año crece más.` },
    { id: 'periodo', valor: q.tp, error: 'ID-NOM', siFuera: v => `Dividir ${q.r} entre ${q.m} está bien, y da ${v}: esa es la tasa de un ${p.uno}. Piden lo que crece en el año entero: ${q.m} ${p.pl} seguidos.` },
    { id: 'veces', valor: q.r * q.m, error: 'ID-NOM', siFuera: v => `Multiplicar ${q.r} por ${q.m} da ${v}, pero el ${q.r} % ya es de todo el año. A cada ${p.uno} le toca ${f2(q.tp)} %, y eso se aplica ${q.m} veces.` },
    { id: 'demas', valor: r2((Math.pow(q.f, q.m + 1) - 1) * 100), error: 'ID-PER', siFuera: v => `Multiplicar el factor ${fx(q.f)} por sí mismo está bien, pero ${q.m + 1} veces da ${v}: en un año hay ${q.m} ${p.pl}.` },
    { id: 'menos', valor: r2((Math.pow(q.f, q.m - 1) - 1) * 100), error: 'ID-PER', siFuera: v => `Multiplicar el factor ${fx(q.f)} por sí mismo está bien, pero ${q.m - 1} ${q.m - 1 === 1 ? 'vez' : 'veces'} da ${v}: en un año hay ${q.m} ${p.pl}.` },
    { id: 'cada', valor: r2((Math.pow(1 + q.r / 100, q.m) - 1) * 100), error: 'ID-NOM', siFuera: v => `Capitalizar ${q.m} veces está bien, pero con ${q.r} % cada vez da ${v}: el ${q.r} % es de todo el año; a cada ${p.uno} le toca ${f2(q.tp)} %.` },
  ], pct); };
  const CTX_N = {
    a: q => `Un depósito de ${sol(q.C)}, a una tasa nominal anual capitalizable ${PER[q.per].cada}, se convirtió en ${sol(q.M)} en un año. ¿Cuál es la tasa nominal anual?`,
    b: q => `Una deuda de ${sol(q.C)} con capitalización ${q.per} subió a ${sol(q.M)} en un año. ¿Qué tasa nominal anual se cobró?`,
    c: q => `${sol(q.C)} puestos a plazo, con capitalización ${q.per}, llegaron a ${sol(q.M)} al año. ¿Qué tasa nominal anual anunciaba el aviso?`,
    d: q => `Un ahorro de ${sol(q.C)} que capitaliza ${PER[q.per].cada} vale ${sol(q.M)} un año después. ¿Cuál es su tasa nominal anual?`,
  };
  function casoN(r, ids) {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), [per, f] = r.elegir(id === 'b' ? [['semestral', 1.1], ['semestral', 1.2], ['cuatrimestral', 1.1]] : [['semestral', 1.03], ['semestral', 1.04], ['semestral', 1.05]]);
      const m = 12 / PER[per].meses, C = r.elegir([1000, 2000, 3000, 5000, 6000, 8000]), M = C * Math.pow(f, m);
      if (!entero(M * 100) || (C === 4000 && f === 1.1) || (C === 1000 && f === 1.1 && m === 2)) continue;
      return { id, per, m, f, C, M: r2(M), fa: Math.pow(f, m), tp: r2((f - 1) * 100), r: r2((f - 1) * 100 * m), tea: r2((Math.pow(f, m) - 1) * 100) };
    }
    throw new Error('casoN');
  }
  const opcionesN = q => { const p = PER[q.per]; return opciones(q.r, [
    { id: 'tea', valor: q.tea, error: 'ID-NOM', siFuera: v => `Ver cuánto creció el depósito está bien: ${v} es la tasa efectiva del año. La nominal es la de un ${p.uno}, ${f2(q.tp)} %, por los ${q.m} ${p.pl} del año.` },
    { id: 'periodo', valor: q.tp, error: 'ID-NOM', siFuera: v => `Hallar el factor de un ${p.uno} está bien, pero ${v} es la tasa de un solo ${p.uno}. La nominal anual junta los ${q.m} ${p.pl}: se multiplica por ${q.m}.` },
    { id: 'mitad', valor: q.tea / q.m, error: 'ID-NOM', siFuera: v => `Repartir lo que creció en el año entre ${q.m} da ${v}, pero los ${p.pl} no ganan lo mismo: cada uno gana sobre un saldo mayor. Se busca el factor que, repetido, da ${fx(q.fa)}.` },
    { id: 'divide', valor: q.tp / q.m, error: 'ID-NOM', siFuera: v => `Hallar la tasa de un ${p.uno}, ${f2(q.tp)} %, está bien, pero dividirla entre ${q.m} da ${v}: la nominal anual junta los ${q.m} ${p.pl}, se multiplica.` },
    { id: 'doble', valor: q.tea * q.m, error: 'ID-NOM', siFuera: v => `Ver que el año creció ${pct(q.tea)} está bien, pero multiplicarlo por ${q.m} da ${v}: ese crecimiento ya es de todo el año.` },
    { id: 'factor', valor: q.fa * 100, error: 'ID-CAP', siFuera: v => `Comparar el saldo con lo del inicio está bien: el saldo es el ${v} de lo que había. Pero eso es todo el saldo; la tasa es lo que crece cada ${p.uno}.` },
  ], pct); };

  // ---------- Ejemplos resueltos de «Tasa nominal y tasa efectiva» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → 2 % mensual · 2 → 12 periodos · 3 → S/ 1060 · 4 → S/ 1210 · 5 → 21 % · 6 → S/ 2662 · 7 → 46,41 % · 8 → la primera (10,25 %) ·
  // 9 → S/ 5618 · 10 → ≈ 6,12 % · 11 → 20 % (C) · 12 → S/ 14 641 (E) · 13 → ≈ S/ 1105,17 (B) · 14 → S/ 420 (D) · 15 → 16,64 % (A).
  comprobar('ejemplos de la idea 3', [[24 / 12, 2], [3 * 4, 12], [1000 * 1.06, 1060], [1000 * 1.1 * 1.1, 1210], [(1.1 * 1.1 - 1) * 100, 21], [2000 * 1.331, 2662], [(Math.pow(1.1, 4) - 1) * 100, 46.41],
    [(1.05 * 1.05 - 1) * 100, 10.25], [1.06 * 1.06, 1.1236], [5000 * 1.1236, 5618], [Math.pow(1.02, 3), 1.061208], [4840 / 4000, 1.21], [10 * 2, 20], [10000 * Math.pow(1.1, 4), 14641],
    [10000 * 1.21, 12100], [10000 * 1.4, 14000], [10000 * 1.44, 14400], [10000 * 1.331, 13310], [r2(1000 * 1.10517), 1105.17], [1000 * 1.05 * 1.05, 1102.5], [8000 * 0.05, 400], [8400 * 0.05, 420], [8820 * 0.05, 441], [400 + 420, 820],
    [(1.08 * 1.08 - 1) * 100, 16.64], [2 * 16.64, 33.28], [r2(1000 * Math.E * 0.1), 271.83], [r2(1000 * 0.10517), 105.17], [10000 * 1.4641 - 10000, 4641]]);
  const EJEMPLOS_TASAS = [
    ejemplo({ nivel: 1, titulo: 'La tasa de cada mes',
      enunciado: 'El aviso de un crédito dice «24 % anual, capitalizable cada mes». ¿Qué tasa se aplica en cada mes?',
      datos: [D_NOM, '1 año = 12 meses'], figura: fig(avisoEsc(24, 'mensual')),
      solucion: [{ texto: 'La tasa nominal anual se reparte entre los 12 meses del año.', ecuacion: [I('24 %'), ' ÷ 12 = ', F('2 %')] }],
      respuesta: [F('2 % mensual')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántos periodos',
      enunciado: 'Un depósito capitaliza cada trimestre. ¿Cuántos periodos de capitalización hay en 3 años?',
      datos: ['1 año = 4 trimestres'],
      solucion: [{ texto: 'Cada año tiene 4 trimestres, y son 3 años.', ecuacion: ['4 × 3 = ', F('12')] }],
      respuesta: [F('12 periodos')] }),
    ejemplo({ nivel: 1, titulo: 'Un solo semestre',
      enunciado: 'Se prestan S/ 1000 al 12 % anual capitalizable cada semestre. ¿Cuánto se debe al terminar el primer semestre?',
      datos: [D_NOM, '1 año = 2 semestres'],
      figura: fig(avisoEsc(12, 'semestral')),
      solucion: [{ texto: 'Al semestre le toca la mitad de la tasa nominal: 6 %. El saldo se multiplica por 1,06.', ecuacion: [O('1000'), ' × ', I('1,06'), ' = ', F('1060')] }],
      respuesta: [F('S/ 1060')] }),
    ejemplo({ nivel: 1, titulo: 'Un año, dos semestres',
      enunciado: 'Se prestan S/ 1000 al 20 % anual capitalizable cada semestre. Si no se paga nada, ¿cuánto se debe al año?',
      datos: [D_NOM, D_COMP],
      solucion: [{ texto: 'Cada semestre gana 10 %, y el año tiene 2 semestres.', ecuacion: [O('1000'), ' × ', { sup: [I('1,1'), '2'] }, ' = ', F('1210')] }],
      respuesta: [F('S/ 1210')] }),
    ejemplo({ nivel: 1, titulo: 'La tasa efectiva del año',
      enunciado: 'Un préstamo al 20 % anual capitalizable cada semestre multiplica la deuda por 1,21 en un año. ¿Cuál es su tasa efectiva anual?',
      datos: ['Tasa efectiva anual: lo que crece el saldo en un año, en porcentaje.'],
      solucion: [{ texto: 'Multiplicar por 1,21 es quedarse con el 100 % y ganar 21 % más.', ecuacion: ['1,21 − 1 = 0,21'] }],
      respuesta: [F('21 %')] }),
    ejemplo({ nivel: 2, titulo: 'Nueve meses por trimestres',
      enunciado: 'Se prestan S/ 2000 al 40 % anual capitalizable cada trimestre. Sin pagos, ¿cuánto se debe a los 9 meses?',
      datos: [D_NOM, D_COMP, D_POT3],
      solucion: [{ texto: 'A cada trimestre le toca 40 % entre 4: 10 %. En 9 meses hay 3 trimestres.', ecuacion: [I('40 %'), ' ÷ 4 = 10 %'] },
        { texto: 'El saldo se multiplica por 1,1 tres veces.', ecuacion: [O('2000'), ' × 1,331 = ', F('2662')] }],
      respuesta: [F('S/ 2662')] }),
    ejemplo({ nivel: 2, titulo: 'Efectiva de una trimestral',
      enunciado: 'Una financiera cobra 40 % anual capitalizable cada trimestre. ¿Cuál es la tasa efectiva anual de esa deuda?',
      datos: [D_NOM, D_POT3],
      solucion: [{ texto: 'Cada trimestre gana 10 %, y en el año hay 4 trimestres: el factor del año es 1,1 a la cuarta.', ecuacion: [{ sup: [I('1,1'), '4'] }, ' = 1,4641'] },
        { texto: 'El saldo crece 46,41 % en el año, más que el 40 % anunciado.', ecuacion: ['1,4641 − 1 = 0,4641'] }],
      respuesta: [F('46,41 %')] }),
    ejemplo({ nivel: 2, titulo: 'Dos ofertas',
      enunciado: 'Una caja ofrece 10 % anual capitalizable cada semestre; otra, 10,2 % anual capitalizable cada año. ¿Cuál hace crecer más un depósito en un año?',
      datos: [D_NOM, D_POT3],
      figura: fig({ escenas: [{ escena: 'aviso', lineas: ['Caja A', d_('10 % anual', 'factor'), 'capitalizable cada semestre'] }, { escena: 'aviso', lineas: ['Caja B', d_('10,2 % anual', 'factor'), 'capitalizable cada año'] }] }),
      solucion: [{ texto: 'La primera gana 5 % por semestre: su factor del año es 1,05 al cuadrado.', ecuacion: [{ sup: [I('1,05'), '2'] }, ' = 1,1025'] },
        { texto: 'Crece 10,25 % al año, y la segunda, 10,2 %: gana la primera por poco.', ecuacion: ['10,25 % > 10,2 %'] }],
      respuesta: [F('La primera'), ': crece 10,25 % al año'] }),
    ejemplo({ nivel: 2, titulo: 'Un año al 12 %',
      enunciado: 'Se prestan S/ 5000 al 12 % anual capitalizable cada semestre. ¿Cuánto se debe al año?',
      datos: [D_NOM, D_COMP],
      solucion: [{ texto: 'Cada semestre crece 6 %: el factor del año es 1,06 por 1,06.', ecuacion: ['1,06 × 1,06 = 1,1236'] },
        { texto: 'La deuda se multiplica por ese factor.', ecuacion: [O('5000'), ' × 1,1236 = ', F('5618')] }],
      respuesta: [F('S/ 5618')] }),
    ejemplo({ nivel: 2, titulo: 'De mensual a trimestral',
      enunciado: 'Una tasa efectiva de 2 % mensual, ¿a qué tasa efectiva trimestral equivale?',
      datos: ['Dos tasas son equivalentes si, en el mismo tiempo, multiplican el saldo por lo mismo.', 'Potencia: 1,02³ = 1,061208.'],
      solucion: [{ texto: 'Un trimestre son 3 meses: el saldo se multiplica por 1,02 tres veces.', ecuacion: [{ sup: [I('1,02'), '3'] }, ' = 1,061208'] },
        { texto: 'El trimestre crece un poco más de 6 %, que sería el triple de 2 %.', ecuacion: ['1,061208 − 1 ≈ 0,0612'] }],
      respuesta: [F('≈ 6,12 % trimestral')] }),
    ejemplo({ nivel: 3, titulo: 'La nominal desde el monto',
      enunciado: 'Una deuda de S/ 4000, con capitalización semestral, subió a S/ 4840 en un año, sin pagos. ¿Cuál es la tasa nominal anual?',
      datos: [D_NOM, D_COMP, D_POT3],
      alternativas: ['10 %', '10,5 %', '20 %', '21 %', '42 %'], correcta: '20 %',
      errores: { A: 10, B: 21 / 2, D: 21, E: 21 * 2 },
      solucion: [{ texto: 'El saldo quedó multiplicado por 1,21 en dos semestres: el factor de cada semestre es 1,1.', ecuacion: ['4840 ÷ ', O('4000'), ' = 1,21', SEP, '1,1 × 1,1 = 1,21'] },
        { texto: 'Cada semestre gana 10 %, y la nominal anual junta los dos semestres.', ecuacion: ['10 % × 2 = ', F('20 %')] }],
      explica: ['**A** da la tasa de un semestre; **B** parte en dos el 21 % que creció el año, pero los semestres no ganan lo mismo.',
        '**D** da la tasa efectiva, lo que creció de verdad, y no la nominal; **E** duplica esa efectiva.'],
      respuesta: [{ negrita: 'C' }, ', ', F('20 %')] }),
    ejemplo({ nivel: 3, titulo: 'Dos años por semestres',
      enunciado: 'Se prestan S/ 10 000 al 20 % anual capitalizable cada semestre. Si no se paga nada, ¿cuál es el monto a los 2 años?',
      datos: [D_NOM, D_COMP, D_POT3],
      alternativas: ['S/ 12 100', 'S/ 14 000', 'S/ 4641', 'S/ 13 310', 'S/ 14 641'], correcta: 'S/ 14 641',
      errores: { A: 10000 * 1.21, B: 10000 * 1.4, C: 10000 * 1.4641 - 10000, D: 10000 * 1.331 },
      solucion: [{ texto: 'Cada semestre gana 10 %, y en 2 años hay 4 semestres.', ecuacion: ['2 × 2 = 4'] },
        { texto: 'El saldo se multiplica por 1,1 cuatro veces.', ecuacion: [O('10 000'), ' × 1,4641 = ', F('14 641')] }],
      explica: ['**A** cuenta 2 periodos, los de un solo año; **B** usa interés simple: 40 % en 2 años; **C** da solo el interés, sin el capital.',
        '**D** cuenta 3 semestres en vez de 4.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 14 641')] }),
    ejemplo({ nivel: 3, titulo: 'Capitalización continua',
      enunciado: 'Se depositan S/ 1000 al 10 % anual con capitalización continua: el interés se suma a cada instante. ¿Cuánto hay al año?',
      datos: [['Capitalización continua: M = ', C_, ' × ', { sup: ['e', [R100, ' × t']] }, ', con t en años'], ['Valor: ', { sup: ['e', '0,1'] }, ' ≈ 1,10517']],
      alternativas: ['S/ 271,83', 'S/ 1105,17', 'S/ 105,17', 'S/ 2718,28', 'S/ 1010,05'], correcta: 'S/ 1105,17',
      errores: { A: 271.83, C: 105.17, D: 2718.28, E: 1010.05 },
      solucion: [{ texto: 'La tasa es 10 % y pasa 1 año: el exponente es 0,1. El factor es el valor que dan los datos.', ecuacion: [fr(I('10'), '100'), ' × 1 = 0,1'] },
        { texto: 'El depósito se multiplica por ese factor. Con una capitalización al año serían S/ 1100, y cada semestre, S/ 1102,50: la continua deja un poco más.', ecuacion: [O('1000'), ' × 1,10517 ≈ ', F('1105,17')] }],
      explica: ['**A** lee el exponente como un producto: 1000 × e × 0,1; **C** da solo el interés, sin el capital.',
        '**D** multiplica por el número e entero, sin el exponente; **E** usa 0,01 en el exponente en vez de 0,1.'],
      respuesta: [{ negrita: 'B' }, ', ', F('≈ S/ 1105,17')] }),
    ejemplo({ nivel: 3, titulo: 'El interés del segundo trimestre',
      enunciado: 'Una deuda de S/ 8000 crece al 20 % anual capitalizable cada trimestre. ¿Cuánto interés se le suma solo en el segundo trimestre?',
      datos: [D_NOM, 'Cada periodo gana su tasa sobre el saldo con que empieza.'],
      alternativas: ['S/ 400', 'S/ 800', 'S/ 441', 'S/ 420', 'S/ 820'], correcta: 'S/ 420',
      errores: { A: 400, B: 800, C: 441, E: 820 },
      figura: fig(avisoEsc(20, 'trimestral')),
      solucion: [{ texto: 'A cada trimestre le toca 5 %. El primero gana 400 y deja un saldo de 8400.', ecuacion: [O('8000'), ' × ', I('0,05'), ' = 400'] },
        { texto: 'El segundo trimestre gana el 5 % de ese saldo.', ecuacion: ['8400 × ', I('0,05'), ' = ', F('420')] }],
      explica: ['**A** repite el interés del primer trimestre; **B** aplica la mitad del 20 %, como si capitalizara cada semestre.',
        '**C** da el interés del tercer trimestre: 5 % de 8820; **E** suma los dos primeros trimestres.'],
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 420')] }),
    ejemplo({ nivel: 3, titulo: 'La misma ganancia',
      enunciado: 'Un banco cobra 16 % anual capitalizable cada semestre por un préstamo. ¿Qué tasa, capitalizable una vez al año, cobra lo mismo en un año?',
      datos: [D_NOM, 'Dos tasas son equivalentes si, en el mismo tiempo, multiplican el saldo por lo mismo.'],
      alternativas: ['16,64 %', '16 %', '8 %', '32 %', '33,28 %'], correcta: '16,64 %',
      errores: { B: 16, C: 8, D: 32, E: 2 * 16.64 },
      solucion: [{ texto: 'Cada semestre crece 8 %: el factor del año es 1,08 por 1,08.', ecuacion: ['1,08 × 1,08 = 1,1664'] },
        { texto: 'Una tasa que capitaliza una vez al año tiene que dar ese mismo factor: crecer 16,64 %.', ecuacion: ['1,1664 − 1 = 0,1664'] }],
      explica: ['**B** repite la nominal, que deja menos; **C** da la tasa de un semestre; **D** duplica la nominal.',
        '**E** halla bien el 16,64 % del año, pero lo duplica: ese crecimiento ya es de todo el año.'],
      respuesta: [{ negrita: 'A' }, ', ', F('16,64 %')] }),
  ];

  const pctA = v => (entero(v * 100) ? pct(v) : `≈ ${pct(r2(v))}`);
  const tasas = {
    id: 'tasas',
    titulo: 'Tasa nominal y tasa efectiva',
    pregunta: '¿Cuánto crece de verdad un depósito que capitaliza varias veces al año?',
    temas: ['Tasas nominal, efectiva y equivalentes', 'Interés compuesto y continuo'],
    pieza: PZ,
    aprendizaje: 'La tasa nominal anual se reparte entre los periodos del año; al capitalizar varias veces, el año crece más: esa es la tasa efectiva.',
    actividad: 'Cambiar cada cuánto capitaliza un préstamo y ver cuánto se debe al año.',
    lee: {
      tarjetas: [
        { titulo: 'Lo que dice el aviso', texto: 'Muchos avisos de préstamos dicen cosas como «20 % anual, capitalizable cada semestre». Ese 20 % es la tasa nominal: se anuncia por año, pero el interés se suma al saldo más seguido.',
          pieza: PZ, dibujo: fig(avisoEsc(20, 'semestral')) },
        { titulo: 'El periodo de capitalización', texto: 'El tiempo entre una suma de intereses y la siguiente es el periodo de capitalización. A cada periodo le toca una parte de la tasa nominal: si el año tiene 2 semestres, la mitad.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige la tasa del aviso y cada cuánto capitaliza. La libreta muestra el saldo al final de cada periodo. Mira cuánto hay al año y compáralo con lo que anuncia el aviso.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El aviso anuncia una tasa nominal anual. Elige cada cuánto se capitaliza y mira cuánto se debe por S/ 1000 en un año.',
      mision: {
        texto: 'Con una tasa nominal de 20 %, haz que el año termine en S/ 1210.',
        logrado: v => v.r === 20 && v.m === 2,
        bien: ['Listo: 10 % cada semestre. El año deja S/ 1210, no S/ 1200.'],
        pista: 'Prueba a capitalizar más seguido y mira el saldo del año.',
      },
      voz: 'Compara el saldo del año con lo que dice el aviso.',
      leyenda: [
        { s: C_, t: 'el capital: lo que se depositó' },
        { s: I('r %'), t: 'la tasa nominal anual: la del aviso' },
        { s: 'm', t: 'cuántas veces se capitaliza al año' },
      ],
      controles: [
        { id: 'r', etiqueta: 'Tasa nominal anual (r)', color: 'c-i', min: 10, max: 40, paso: 10, inicio: 20, unidad: '%', decimales: 0 },
        { id: 'm', etiqueta: 'Capitaliza m veces al año', opciones: [{ valor: 1, texto: '1: cada año' }, { valor: 2, texto: '2: cada semestre' }, { valor: 4, texto: '4: cada trimestre' }], inicio: 1 },
      ],
      dibujo: v => { const fin = 1000 * Math.pow(1 + v.r / v.m / 100, v.m); return fig({ escenas: [avisoEsc(v.r, M_DE[v.m]), libretaPer(1000, v.r, v.m, v.m, { pie: [{ t: 'Al año', monto: sol(fin) }] })] }); },
      lectura: v => { const tea = (Math.pow(1 + v.r / v.m / 100, v.m) - 1) * 100; return [v.m === 1 ? `Una sola capitalización: al año crece ${pct(v.r)}, lo anunciado` : `${pct(v.r)} ÷ ${v.m} = ${pct(v.r / v.m)} por ${PER[M_DE[v.m]].uno}; al año crece ${pctA(tea)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Se prestan S/ 5000 al 40 % anual capitalizable cada semestre, durante 2 años. ¿Cuánto se debe al final?',
      datos: ['1 año = 2 semestres.', 'Capitalizable cada semestre: el interés se suma al saldo al final de cada semestre.'],
      voz: 'Ahora son 2 años, no uno.',
      opciones: [
        { id: 'c', texto: 'S/ 10 368', correcta: true },
        { id: 'anual', texto: 'S/ 9800', error: 'ID-NOM', siFuera: 'Aplicar 40 % cada año da 9800, pero así el interés se sumaría una vez al año. El aviso dice cada semestre: a cada semestre le toca la mitad de la tasa.' },
        { id: 'simple', texto: 'S/ 9000', error: 'AR16', siFuera: 'Ganar 40 % cada año sobre los S/ 5000 da 9000: eso es interés simple. Aquí el interés se suma al saldo cada semestre y también gana interés.' },
        { id: 'uno', texto: 'S/ 7200', error: 'ID-PER', siFuera: 'Aplicar 20 % dos veces está bien para un año, y da 7200. Pero el depósito dura 2 años, que son 4 semestres.' },
      ],
      dibujo: fig({ escenas: [avisoEsc(40, 'semestral'), { escena: 'libreta', titulo: 'Libreta', lineas: [d_('Capital: S/ 5000', 'dato'), 'Tiempo: 2 años'], pie: [{ t: 'Al final', monto: '?' }] }] }),
      revelar: fig({ escenas: [avisoEsc(40, 'semestral'), libretaPer(5000, 40, 2, 4, { pie: [{ t: 'Al final', monto: d_('S/ 10 368', 'seguro') }] })] }),
      coincide: 'Coincide: son 4 semestres, cada uno con 20 % sobre el saldo anterior.',
      noCoincide: 'Revisemos: ¿cuántos semestres hay en 2 años, y qué tasa le toca a cada uno?',
    },
    mira: {
      haz: ['Cuenta los semestres', 'Pasa el primer año', 'Pasa el segundo año'],
      pieza: PZ,
      datos: { escenas: [avisoEsc(40, 'semestral'), libretaPer(5000, 40, 2, 4, { desde: k => (k <= 2 ? 2 : 3), pie: [{ t: 'Al final', monto: d_('S/ 10 368', 'seguro', 3) }] })] },
      voz: 'Tasa del periodo y número de periodos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La tasa nominal es de todo el año. A cada semestre le toca la mitad, porque el año tiene 2 semestres.', ecuacion: [I('40 %'), ' ÷ 2 = ', I('20 %')] },
        { estado: { corte: 1 }, texto: 'El depósito dura 2 años: son 4 semestres, y en cada uno se capitaliza el interés.', ecuacion: ['n = 2 × 2 = 4'] },
        { estado: { corte: 2 }, texto: 'Cada semestre multiplica el saldo por 1,2. En el primer año ya van dos veces: el factor es 1,44.', ecuacion: [O('5000'), ' × 1,2 × 1,2 = 7200'] },
        { estado: { corte: 3 }, texto: 'El segundo año repite esos dos semestres sobre el saldo nuevo. Capitalizando una vez al año habrían sido solo 9800.', ecuacion: ['7200 × 1,2 × 1,2 = ', F('10 368')] },
      ],
    },
    regla: {
      texto: 'La tasa nominal anual se reparte entre los m periodos de capitalización del año: a cada uno le toca r ÷ m. El número de periodos es m por los años. Como cada periodo gana sobre un saldo mayor, en un año el dinero crece más que la tasa nominal: ese crecimiento real es la tasa efectiva anual.',
      ecuacion: ['tasa del periodo = ', R_, ' ÷ m', SEP, 'n = m × t', SEP, '1210 = ', O('1000'), ' × ', { sup: [I('1,1'), '2'] }],
      condicion: 'la tasa es nominal anual y el tiempo se cuenta en periodos completos; si la tasa ya es la efectiva de cada periodo, no se divide entre m.',
      voz: 'Primero la tasa del periodo; después, cuántos periodos.',
      dibujo: fig({ escenas: [avisoEsc(20, 'semestral'), libretaPer(1000, 20, 2, 2, { filasMax: 2, pie: [{ t: 'Al año', monto: 'S/ 1210' }] })] }),
    },
    // En el mundo: la TEA, la TCEA y la TREA de la SBS. Auditoría (10 dic): la frase «se informan como efectivas» no se
    // pudo leer en el reglamento (Resolución SBS 3274-2017; los PDF no se abren desde esta sesión), así que se dice con
    // cautela: los avisos «suelen» dar la TEA, y la SBS, en su portal para usuarios («Aprende sobre créditos», «Compara y
    // elige»), explica la TCEA (crédito: intereses más comisiones y gastos) y la TREA (ahorro). 1,03¹² = 1,4258.
    mundo: {
      hecho: 'Para comparar, la tasa efectiva anual',
      parrafos: [
        'En el Perú, los avisos de bancos y cajas suelen dar la tasa efectiva anual, la TEA: lo que el dinero crece de verdad en un año, con sus capitalizaciones incluidas. Con esa tasa se pueden comparar dos ofertas que capitalizan de manera distinta.',
        'La Superintendencia de Banca, Seguros y AFP explica en su portal dos tasas más: la TCEA, el costo de un crédito con sus comisiones y gastos, y la TREA, lo que de verdad rinde un ahorro. Las dos se expresan también como lo que pasa en un año entero.',
      ],
      pregunta: {
        texto: 'Una deuda crece 3 % cada mes, y ese interés se capitaliza cada mes. ¿Cuánto crece en un año?',
        opciones: [
          { id: 'c', texto: 'Más de 36 %', correcta: true },
          { id: 'justo', texto: 'Justo 36 %', error: 'ID-NOM', siFuera: 'Multiplicar 3 % por 12 meses da 36 %, pero eso vale si el interés no se capitaliza. Aquí cada mes se gana también sobre el interés anterior.' },
          { id: 'menos', texto: 'Menos de 36 %', error: 'ID-NOM', siFuera: 'Capitalizar más seguido no baja lo que crece la deuda: cada mes el 3 % se toma de un saldo mayor que el del mes anterior.' },
        ],
        porque: 'El factor de cada mes es 1,03 y se aplica 12 veces: el saldo queda multiplicado por cerca de 1,43. La deuda crece unos 43 % al año.',
      },
      fuente: 'SBS, portal para usuarios: «Aprende sobre créditos» y «Compara y elige» (TEA, TCEA y TREA).',
    },
    ejemplos: EJEMPLOS_TASAS,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoT(r, ['aviso', 'caja']), p = PER[q.per];
          return { enunciado: CTX_T[q.id](q), datos: [D_NOM, D_COMP, potencias(q.f, [2, 3, 4])],
            pasos: [
              { tipo: 'pide', texto: 'Piden la tasa efectiva anual: cuánto crece de verdad el saldo en un año.' },
              { tipo: 'datos', texto: ['La tasa nominal es ', I(`${q.r} %`), ` anual y se capitaliza ${p.cada}: ${q.m} veces al año.`] },
              { tipo: 'regla', texto: `A cada ${p.uno} le toca la tasa nominal entre ${q.m}. El saldo se multiplica por su factor una vez por ${p.uno}, y lo que crece en el año es la tasa efectiva.`, ecuacion: ['tasa del periodo = ', R_, ' ÷ m'] },
              { tipo: 'cuentas', texto: `La tasa de cada ${p.uno} es ${f2(q.tp)} %, y su factor, ${fx(q.f)}. En el año se aplica ${q.m} veces.`, ecuacion: [{ sup: [I(fx(q.f)), String(q.m)] }, ` = ${fx(q.fa)}`, SEP, `${fx(q.fa)} − 1 = ${fx(q.fa - 1)}`] },
              { tipo: 'sentido', texto: `Sale ${pct(q.tea)}, más que el ${q.r} % nominal: la diferencia es el interés que ganaron los intereses ya sumados al saldo.` },
            ],
            respuesta: [F(pct(q.tea))] };
        }
        if (tipo === 2) {
          const q = casoN(r, ['c', 'd']), p = PER[q.per];
          return { enunciado: CTX_N[q.id](q), datos: [D_NOM, D_COMP, potN(q)],
            pasos: [
              { tipo: 'pide', texto: 'Piden la tasa nominal anual: la que anuncia el aviso, no lo que creció el saldo.' },
              { tipo: 'datos', texto: ['El depósito es ', O(sol(q.C)), `, al año hay ${sol(q.M)} y se capitaliza ${p.cada}: ${q.m} veces al año.`] },
              { tipo: 'regla', texto: `El saldo se multiplicó por el factor de un ${p.uno}, ${q.m} veces. Con ese factor se halla la tasa del ${p.uno}, y la nominal es esa tasa por ${q.m}.`, ecuacion: ['tasa del periodo = ', R_, ' ÷ m'] },
              { tipo: 'cuentas', texto: `El saldo quedó multiplicado por ${fx(q.fa)}. En la tabla de potencias, ese es el factor ${fx(q.f)} repetido ${q.m} veces: cada ${p.uno} gana ${f2(q.tp)} %.`, ecuacion: [`${f2(q.M)} ÷ ${f0(q.C)} = ${fx(q.fa)}`, SEP, `${f2(q.tp)} % × ${q.m} = `, F(pct(q.r))] },
              { tipo: 'sentido', texto: `El saldo creció ${pct(q.tea)} en el año: esa es la tasa efectiva. La nominal, ${pct(q.r)}, es menor, como debe ser.` },
            ],
            respuesta: [F(pct(q.r))] };
        }
        const q = casoP(r, ['deuda', 'socio']), p = PER[q.per];
        return { enunciado: `${CTX_P[q.id](q)} ${pideMonto}`, datos: [D_NOM, D_COMP, potencias(q.f, [2, 3, 4])],
          pasos: [
            { tipo: 'pide', texto: 'Piden el monto: lo que hay al final, con los intereses ya sumados.' },
            { tipo: 'datos', texto: ['El capital es ', O(sol(q.C)), ', la tasa nominal es ', I(`${q.r} %`), ` anual, se capitaliza ${p.cada} y pasan ${aniosMeses(q.meses / 12)}.`] },
            { tipo: 'regla', texto: `A cada ${p.uno} le toca la tasa nominal entre ${q.m}, y se cuentan los ${p.pl} que pasan. El saldo se multiplica por el factor una vez por ${p.uno}.`, ecuacion: ['tasa del periodo = ', R_, ' ÷ m', SEP, 'M = ', C_, ' × ', { sup: [par(['1 + ', fr('tasa del periodo', '100')]), 'n'] }] },
            { tipo: 'cuentas', texto: `La tasa de cada ${p.uno} es ${f2(q.tp)} %, y en ${aniosMeses(q.meses / 12)} hay ${q.n} ${p.pl}.`, ecuacion: [O(f0(q.C)), ' × ', { sup: [I(fx(q.f)), String(q.n)] }, ' = ', F(f2(q.M))] },
            { tipo: 'sentido', texto: `Con interés simple serían ${sol(q.C * (1 + q.r / 100 * q.meses / 12))}. Sale más, porque cada ${p.uno} gana también sobre el interés ya sumado.` },
          ],
          respuesta: [F(sol(q.M))] };
      },
    },
    // Ahora tú (semilla % 3): 0 el monto con capitalización semestral, cuatrimestral o trimestral · 1 la tasa efectiva
    // anual · 2 la tasa nominal desde el monto (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Qué tasa le toca a cada periodo, y cuántos periodos hay?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoT(r, ['coop', 'banco']), opcionesT), p = PER[q.per];
          return { pregunta: CTX_T[q.id](q), datos: [D_NOM, D_COMP, potencias(q.f, [2, 3, 4])], opciones: ops,
            solucion: { texto: `A cada ${p.uno} le toca ${f2(q.tp)} %. Su factor, ${fx(q.f)}, se aplica ${q.m} veces en el año, y lo que crece el saldo es la tasa efectiva.`, ecuacion: [{ sup: [I(fx(q.f)), String(q.m)] }, ` = ${fx(q.fa)}`, SEP, `${fx(q.fa)} − 1 = ${fx(q.fa - 1)}`, SEP, `${fx(q.fa - 1)} × 100`, igual((q.fa - 1) * 100, q.tea), F(pct(q.tea))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoN(r, ['a', 'b']), opcionesN), p = PER[q.per];
          return { pregunta: CTX_N[q.id](q), datos: [D_NOM, D_COMP, potN(q)], opciones: ops,
            solucion: { texto: `El saldo quedó multiplicado por ${fx(q.fa)}, que es ${fx(q.f)} repetido ${q.m} veces: cada ${p.uno} gana ${f2(q.tp)} %. La nominal junta los ${q.m} ${p.pl}.`, ecuacion: [`${f2(q.tp)} % × ${q.m} = `, F(pct(q.r))] } };
        }
        const { c: q, ops } = conOpciones(() => casoP(r, ['plazo', 'caja']), opcionesP), p = PER[q.per];
        return { pregunta: `${CTX_P[q.id](q)} ${pideMonto}`, datos: [D_NOM, D_COMP, potencias(q.f, [2, 3, 4])], opciones: ops,
          solucion: { texto: `A cada ${p.uno} le toca ${f2(q.tp)} %, y en ${aniosMeses(q.meses / 12)} hay ${q.n} ${p.pl}. El saldo se multiplica por ${fx(q.f)} una vez por ${p.uno}.`, ecuacion: [O(f0(q.C)), ' × ', { sup: [I(fx(q.f)), String(q.n)] }, ' = ', F(sol(q.M))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 4: descuento comercial ----------
  // Objeto: la letra de cambio y la línea del tiempo (hoy → vence). Cambia: la tasa y los meses que faltan. · Permanece:
  // la letra de S/ 2400. · Progresa: la lectura (descuento → lo que entrega el banco). · Se reserva: una letra con su
  // fecha de firma (Predice: el tiempo que ya pasó no cuenta). · Debe verse: el tramo que falta hasta el vencimiento.
  const letraEsc = (V, lineas) => ({ escena: 'letra', monto: d_(sol(V), 'dato'), lineas });
  const D_DC = [Dc, ' = ', Vn, ' × ', R100, ' × t, con t: lo que falta para el vencimiento'];
  const D_VA = [Va, ' = ', Vn, ' − ', Dc];
  // Lector en frío (10 dic): la tasa de descuento la pone el banco, no viene escrita en la letra.
  const bancoEsc = tasa => ({ escena: 'aviso', lineas: ['El banco descuenta', d_(tasa, 'factor')] });
  const figLetraJuego = (V, tasa, t) => { const D = V * tasa / 100 * t / 12; return fig({ escenas: [letraEsc(V, [`Vence en ${mesesT(t)}`]), bancoEsc(`${tasa} % anual`),
    { escena: 'tiempo', titulo: 'Meses desde hoy', min: 0, max: 6, marcas: [{ x: 0, t: 'hoy' }, { x: t, t: 'vence', t2: sol(V), papel: 'dato' }], tramo: { de: 0, a: t, t: `${t === 1 ? 'falta 1 mes' : `faltan ${t} meses`}: descuento ${sol(D)}` } }] }); };
  // --- Tipo «actual»: lo que se recibe hoy, con la tasa en un periodo y el tiempo que falta en meses.
  const CTX_A = {
    tienda: q => `Una tienda tiene una letra de ${sol(q.V)} y la lleva al banco cuando faltan ${mesesT(q.m)} para su vencimiento. El banco descuenta el ${f2(q.tasa)} % ${q.per}. ¿Cuánto recibe la tienda?`,
    taller: q => `Un taller cobra por adelantado una letra de ${sol(q.V)} a la que le faltan ${mesesT(q.m)} para vencer, con descuento comercial del ${f2(q.tasa)} % ${q.per}. ¿Cuánto recibe?`,
    ferreteria: q => `A una letra de ${sol(q.V)} le faltan ${mesesT(q.m)} para vencer. Una ferretería la descuenta en el banco al ${f2(q.tasa)} % ${q.per}. ¿Cuál es su valor actual?`,
    libreria: q => `Una librería lleva al banco una letra de ${sol(q.V)} cuando faltan ${mesesT(q.m)} para el vencimiento, y el banco se la descuenta al ${f2(q.tasa)} % ${q.per}. ¿Cuánto le entrega el banco?`,
  };
  const TASAS_A = { anual: [12, 15, 18, 24], trimestral: [3, 4.5, 6], mensual: [1, 1.5, 2] };
  function casoA(r, ids) {
    for (let i = 0; i < 600; i++) {
      const per = r.elegir(['anual', 'anual', 'trimestral', 'mensual']), P = PER[per].meses, V = r.elegir([1800, 2400, 3000, 3600, 4000, 4800, 6000, 7200, 8000]), tasa = r.elegir(TASAS_A[per]);
      const m = r.elegir([2, 3, 4, 5, 6, 8].filter(x => x !== P)), D = V * tasa / 100 * m / P;
      if (!entero(D) || (V === 2400 && per === 'anual') || (V === 6000 && tasa === 18 && m === 4)) continue;
      return { id: r.elegir(ids), per, P, V, tasa, m, D, A: V - D };
    }
    throw new Error('casoA');
  }
  const ecDc = q => [O(f0(q.V)), ' × ', fr(I(f2(q.tasa)), '100'), ' × ', tiempoEc(q.m, q.P), ` = ${f0(q.D)}`];
  const opcionesA = q => { const p = PER[q.per]; return opciones(q.A, [
    { id: 'desc', valor: q.D, error: 'ID-CAP', siFuera: v => `La cuenta del descuento está bien, pero ${v} es lo que se queda el banco. Lo que se recibe es el valor nominal menos ese descuento.` },
    { id: 'uno', valor: q.V * (1 - q.tasa / 100), error: 'ID-PER', siFuera: v => `Descontar el ${f2(q.tasa)} % entero da ${v}: así faltaría ${p.un} completo. Faltan ${mesesT(q.m)}, y la tasa es ${q.per}.` },
    { id: 'suma', valor: q.V + q.D, error: 'ID-CAP', siFuera: v => `La cuenta del descuento está bien, pero sumarlo da ${v}: por cobrar antes se recibe menos que el valor nominal, no más.` },
    q.P > 1 && { id: 'meses', valor: q.V * (1 - q.tasa / 100 * q.m), error: 'ID-PER', siFuera: v => `Restar el descuento está bien, pero tomar ${f2(q.tasa)} % por cada mes da ${v}: la tasa es ${q.per}, y faltan ${mesesT(q.m)}.` },
    { id: 'racional', valor: q.V / (1 + q.tasa / 100 * q.m / q.P), error: 'ID-DES', siFuera: v => `Usar la tasa por el tiempo está bien, pero dividir el nominal entre ${fx(1 + q.tasa / 100 * q.m / q.P)} da ${v}: eso es el descuento racional. El comercial resta el porcentaje del nominal.` },
    { id: 'nominal', valor: q.V, error: 'ID-CAP', siFuera: v => `${v} es el valor nominal: lo que la letra paga cuando vence. Si se cobra antes, el banco descuenta.` },
  ], sol); };
  // --- Tipo «tasa»: la tasa de descuento en un periodo distinto del que da el plazo (San Marcos 2025-I).
  const CTX_R = {
    a: q => `Una letra de ${sol(q.V)} se descontó cuando faltaban ${mesesT(q.m)} para su vencimiento, y se recibieron ${sol(q.A)}. ¿Cuál fue la tasa ${q.pq} de descuento comercial?`,
    b: q => `Por una letra de ${sol(q.V)} a la que le faltaban ${mesesT(q.m)} para vencer, el banco entregó ${sol(q.A)}. ¿Qué tasa ${q.pq} de descuento comercial aplicó?`,
    c: q => `El banco descontó ${sol(q.D)} a una letra de ${sol(q.V)} que vencía en ${mesesT(q.m)}. ¿Cuál fue la tasa ${q.pq} de descuento comercial?`,
    d: q => `Una letra de ${sol(q.V)} que vence en ${mesesT(q.m)} tiene un descuento comercial de ${sol(q.D)}. ¿Qué tasa ${q.pq} se aplicó?`,
  };
  function casoR(r, ids) {
    for (let i = 0; i < 600; i++) {
      const V = r.elegir([2000, 3000, 4000, 5000, 6000, 8000]), rm = r.elegir([1, 1.5, 2]), m = r.elegir([2, 3, 4, 5, 6]), pq = r.elegir(['trimestral', 'anual', 'bimestral', 'semestral']), Pq = PER[pq].meses;
      const D = V * rm / 100 * m;
      if (!entero(D) || Pq === m || (V === 5000 && m === 3)) continue;
      return { id: r.elegir(ids), V, rm, m, pq, Pq, D, A: V - D, resp: rm * Pq };
    }
    throw new Error('casoR');
  }
  const opcionesR = q => opciones(q.resp, [
    { id: 'mes', valor: q.rm, error: 'ID-PER', siFuera: v => `Repartir el descuento entre los ${q.m} meses está bien: ${v} es la tasa de un mes. Piden la tasa ${q.pq}: ${PER[q.pq].un} tiene ${mesesT(q.Pq)}.` },
    { id: 'total', valor: q.D / q.V * 100, error: 'ID-PER', siFuera: v => `Comparar el descuento con el valor nominal está bien, y da ${v}: ese es el descuento de los ${q.m} meses juntos. Falta llevarlo a ${PER[q.pq].un}.` },
    { id: 'actual', valor: q.D / q.A * 100 / q.m * q.Pq, error: 'ID-BAS', siFuera: v => `Llevar el descuento a ${PER[q.pq].un} está bien, pero compararlo con lo recibido da ${v}: el descuento comercial se toma del valor nominal, ${f0(q.V)}.` },
    q.pq !== 'anual' && { id: 'anual', valor: q.rm * 12, error: 'ID-PER', siFuera: v => `Hallar la tasa de un mes, ${f2(q.rm)} %, está bien, pero por 12 da ${v}: esa es la anual. Piden la ${q.pq}.` },
    { id: 'divide', valor: q.D / q.V * 100 / q.Pq, error: 'ID-PER', siFuera: v => `Comparar el descuento con el valor nominal está bien, pero dividir entre ${q.Pq} da ${v}: los meses que faltaban son ${q.m}.` },
  ], pctA);
  // --- Tipo «letras»: una deuda pagada con dos letras iguales (San Marcos 2025-II y 2027-I: nivel examen).
  const CTX_L = {
    a: q => `Una deuda de ${sol(q.S)} se paga con dos letras de igual valor nominal, que vencen a los ${q.t1} y a los ${q.t2} meses. El banco las descuenta al ${f2(q.r3)} % trimestral. ¿Cuál es el valor nominal de cada letra?`,
    b: q => `Una moto cuesta ${sol(q.S)} al contado. Se paga con dos letras iguales, a ${q.t1} y a ${q.t2} meses, que el banco descuenta al ${f2(q.r3)} % trimestral. ¿De cuánto es cada letra?`,
    c: q => `Un taller compra una máquina de ${sol(q.S)} con dos letras de igual valor nominal, a ${q.t1} y ${q.t2} meses. El descuento comercial es de ${f2(q.r3)} % trimestral. ¿Cuánto vale cada letra?`,
    d: q => `Hoy se deben ${sol(q.S)}. Se firman dos letras iguales que vencen en ${q.t1} y en ${q.t2} meses, con descuento comercial del ${f2(q.r3)} % trimestral. ¿Cuál es el valor nominal de cada una?`,
  };
  function casoL(r, ids) {
    for (let i = 0; i < 600; i++) {
      const V = r.elegir([1000, 1500, 2000, 2500, 4000, 5000]), rm = r.elegir([1, 2]), [t1, t2] = r.elegir([[1, 3], [2, 4], [3, 6], [2, 5], [1, 2], [2, 6]]);
      const k = 2 - rm * (t1 + t2) / 100, S = V * k;
      if (!entero(S) || (V === 3000 && rm === 1 && t1 === 2)) continue;
      return { id: r.elegir(ids), V, rm, r3: rm * 3, t1, t2, k, S };
    }
    throw new Error('casoL');
  }
  const opcionesL = q => opciones(q.V, [
    { id: 'mitad', valor: q.S / 2, error: 'ID-FEC', siFuera: v => `Partir la deuda en dos da ${v}, pero eso es dinero de hoy. Cada letra se cobra después y hoy vale menos que su nominal: el nominal tiene que ser mayor.` },
    { id: 'sinconv', valor: q.S / (2 - q.r3 * (q.t1 + q.t2) / 100), error: 'ID-PER', siFuera: v => `Plantear que los dos valores actuales suman la deuda está bien, pero usar ${f2(q.r3)} % por mes da ${v}: esa tasa es trimestral. Por mes es ${f2(q.rm)} %.` },
    { id: 'una', valor: q.S / (2 - 2 * q.rm * q.t2 / 100), error: 'ID-FEC', siFuera: v => `Plantear los valores actuales está bien, pero descontar las dos letras por ${q.t2} meses da ${v}: la primera vence antes, a los ${q.t1}.` },
    { id: 'primera', valor: q.S / (2 - 2 * q.rm * q.t1 / 100), error: 'ID-FEC', siFuera: v => `Plantear los valores actuales está bien, pero descontar las dos letras por ${mesesT(q.t1)} da ${v}: la segunda vence a los ${q.t2}.` },
    { id: 'plazos', valor: q.S / (2 - 2 * q.rm * (q.t1 + q.t2) / 100), error: 'ID-FEC', siFuera: v => `Plantear los valores actuales está bien, pero descontar cada letra por ${q.t1 + q.t2} meses, la suma de los plazos, da ${v}: cada una se descuenta por su propio plazo.` },
    { id: 'mitad-d', valor: q.S / 2 * (1 - q.rm * (q.t1 + q.t2) / 200), error: 'ID-CAP', siFuera: v => `Usar el descuento está bien, pero restárselo a la mitad de la deuda da ${v}: la mitad es dinero de hoy. El descuento se toma del nominal de cada letra.` },
  ], sol);

  // ---------- Ejemplos resueltos de «Descuento comercial» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → S/ 600 · 2 → S/ 1620 · 3 → S/ 120 · 4 → 3 meses · 5 → S/ 3000 · 6 → S/ 5640 · 7 → S/ 7020 · 8 → 12 % anual · 9 → 4 meses ·
  // 10 → S/ 3000 · 11 → 4,5 % (D) · 12 → 1,5 bimestres (A) · 13 → S/ 3000 (C) · 14 → S/ 11 760 (E) · 15 → S/ 1500 (B).
  comprobar('ejemplos de la idea 4', [[5000 * 12 / 100, 600], [1800 * 10 / 100, 180], [1800 - 180, 1620], [4000 * 1 / 100 * 3, 120], [2850 + 150, 3000], [6000 * 18 / 100 * 4 / 12, 360], [6000 - 360, 5640],
    [7200 * 15 / 100 * 60 / 360, 180], [7200 - 180, 7020], [5000 - 4850, 150], [150 / 5000 * 100 / 3, 1], [8000 * 9 / 100, 720], [240 / 720 * 12, 4], [1 - 20 / 100 * 6 / 12, 0.9], [2700 / 0.9, 3000],
    [270 / 4500 * 100, 6], [6 / 4, 1.5], [1.5 * 3, 4.5], [1.5 * 12, 18], [6 / 3, 2], [6000 * 2 / 100, 120], [360 / 120, 3], [3 / 2, 1.5], [3 * 2, 6], [360 / 360, 1],
    [2 - 0.04 - 0.08, 1.88], [5640 / 1.88, 3000], [5640 / 2, 2820], [r2(5640 / (2 - 0.24)), 3204.55], [r2(5640 / 1.84), 3065.22], [5640 / 1.92, 2937.5],
    [12000 * 2 / 100, 240], [12000 - 240, 11760], [12000 - 12000 * 0.02 * 7 / 3, 11440], [12000 - 12000 * 0.02 * 10 / 3, 11200], [12000 - 12000 * 0.02 * 3, 11280],
    [3 - 0.02 * 6, 2.88], [4320 / 2.88, 1500], [4320 / 3, 1440], [r2(4320 / 2.64), 1636.36], [r2(4320 / (3 * 0.94)), 1531.91], [r2(4320 / 2.94), 1469.39]]);
  const EJEMPLOS_DESC = [
    ejemplo({ nivel: 1, titulo: 'El descuento de un año',
      enunciado: 'A una letra de S/ 5000 le falta 1 año para vencer. El banco la descuenta al 12 % anual. ¿Cuánto es el descuento comercial?',
      datos: [D_DC], figura: fig(letraEsc(5000, ['Vence en 1 año', d_('Tasa de descuento: 12 % anual', 'factor')])),
      solucion: [{ texto: 'El descuento comercial es el 12 % del valor nominal, porque falta un año entero.', ecuacion: [O('5000'), ' × ', fr(I('12'), '100'), ' × 1 = ', F('600')] }],
      respuesta: [F('S/ 600')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que se recibe',
      enunciado: 'Una letra de S/ 1800 se descuenta al 10 % anual cuando falta 1 año para su vencimiento. ¿Cuál es su valor actual?',
      datos: [D_DC, D_VA],
      solucion: [{ texto: 'Primero el descuento: el 10 % del valor nominal. El valor actual es lo que queda.', ecuacion: [O('1800'), ' × ', fr(I('10'), '100'), ' = 180', SEP, O('1800'), ' − 180 = ', F('1620')] }],
      respuesta: [F('S/ 1620')] }),
    ejemplo({ nivel: 1, titulo: 'Una tasa mensual',
      enunciado: 'El banco descuenta al 1 % mensual una letra de S/ 4000 a la que le faltan 3 meses. ¿Cuánto es el descuento?',
      datos: [D_DC],
      figura: fig({ escenas: [letraEsc(4000, ['Vence en 3 meses']), bancoEsc('1 % mensual')] }),
      solucion: [{ texto: 'La tasa es mensual y el tiempo que falta está en meses.', ecuacion: [O('4000'), ' × ', fr(I('1'), '100'), ' × 3 = ', F('120')] }],
      respuesta: [F('S/ 120')] }),
    ejemplo({ nivel: 1, titulo: 'El tiempo que cuenta',
      enunciado: 'Una letra se firmó el 30 de mayo y vence el 30 de noviembre. Se lleva al banco el 30 de agosto. ¿Por cuántos meses se calcula el descuento?',
      datos: ['El descuento se calcula por el tiempo que falta para el vencimiento.'],
      figura: fig({ escena: 'tiempo', min: 0, max: 6, ticks: [{ x: 0, t: '30 may' }, { x: 3, t: '30 ago' }, { x: 6, t: '30 nov' }], marcas: [{ x: 0, t: 'se firma' }, { x: 3, t: 'va al banco' }, { x: 6, t: 'vence', papel: 'dato' }] }),
      solucion: [{ texto: 'Cuenta solo lo que falta: del 30 de agosto al 30 de noviembre. Los 3 meses que ya pasaron no entran.', ecuacion: ['11 − 8 = ', F('3')] }],
      respuesta: [F('3 meses')] }),
    ejemplo({ nivel: 1, titulo: 'El valor nominal',
      enunciado: 'Por una letra, el banco entregó S/ 2850 después de descontar S/ 150. ¿Cuál es el valor nominal de la letra?',
      datos: [D_VA],
      solucion: [{ texto: 'El valor actual es el nominal menos el descuento: el nominal es la suma de los dos.', ecuacion: ['2850 + 150 = ', F('3000')] }],
      respuesta: [F('S/ 3000')] }),
    ejemplo({ nivel: 2, titulo: 'Faltan cuatro meses',
      enunciado: 'Una letra de S/ 6000 se descuenta al 18 % anual cuando faltan 4 meses para su vencimiento. ¿Cuánto se recibe?',
      datos: [D_DC, D_VA, '1 año = 12 meses'],
      solucion: [{ texto: 'La tasa es anual: 4 meses son 4/12 de año.', ecuacion: [O('6000'), ' × ', fr(I('18'), '100'), ' × ', fr('4', '12'), ' = 360'] },
        { texto: 'Se recibe el valor nominal menos el descuento.', ecuacion: [O('6000'), ' − 360 = ', F('5640')] }],
      respuesta: [F('S/ 5640')] }),
    ejemplo({ nivel: 2, titulo: 'Faltan sesenta días',
      enunciado: 'A una letra de S/ 7200 le faltan 60 días para vencer. Se descuenta al 15 % anual. ¿Cuál es su valor actual?',
      datos: [D_DC, D_VA, D_DIAS],
      solucion: [{ texto: 'Con el año comercial, 60 días son 60/360 de año.', ecuacion: [O('7200'), ' × ', fr(I('15'), '100'), ' × ', fr('60', '360'), ' = 180'] },
        { texto: 'El valor actual es lo que queda del nominal.', ecuacion: [O('7200'), ' − 180 = ', F('7020')] }],
      respuesta: [F('S/ 7020')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar la tasa anual',
      enunciado: 'Por una letra de S/ 5000 a la que le faltaban 3 meses, el banco entregó S/ 4850. ¿Cuál fue la tasa anual de descuento?',
      datos: [D_DC, D_VA, '1 año = 12 meses'],
      figura: fig({ escenas: [letraEsc(5000, ['Vence en 3 meses']), { escena: 'tiempo', titulo: 'Meses desde hoy', min: 0, max: 4, marcas: [{ x: 0, t: 'hoy', t2: 'recibe S/ 4850' }, { x: 3, t: 'vence', t2: 'S/ 5000', papel: 'dato' }] }] }),
      solucion: [{ texto: 'El descuento fue de 150 en 3 meses: 50 por mes, que es el 1 % del nominal.', ecuacion: ['150 ÷ ', O('5000'), ' × 100 = 3', SEP, '3 ÷ 3 = 1'] },
        { texto: 'Una tasa de 1 % mensual es 12 % anual.', ecuacion: ['1 % × 12 = ', F('12 %')] }],
      respuesta: [F('12 % anual')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar el tiempo',
      enunciado: 'Una letra de S/ 8000 se descontó al 9 % anual y el descuento fue de S/ 240. ¿Cuántos meses faltaban para su vencimiento?',
      datos: [D_DC, '1 año = 12 meses'],
      solucion: [{ texto: 'En un año entero el descuento sería el 9 % de 8000.', ecuacion: [O('8000'), ' × ', fr(I('9'), '100'), ' = 720'] },
        { texto: 'El descuento fue la tercera parte de eso: faltaba la tercera parte de un año.', ecuacion: [fr('240', '720'), ' × 12 = ', F('4')] }],
      respuesta: [F('4 meses')] }),
    ejemplo({ nivel: 2, titulo: 'Del valor actual al nominal',
      enunciado: 'Una letra descontada al 20 % anual, 6 meses antes de vencer, dejó S/ 2700. ¿Cuál es su valor nominal?',
      datos: [D_DC, D_VA],
      solucion: [{ texto: 'En 6 meses el descuento es el 10 % del nominal: se recibe el 90 %.', ecuacion: ['1 − ', fr(I('20'), '100'), ' × ', fr('6', '12'), ' = 0,9'] },
        { texto: 'Si el 90 % del nominal es 2700, el nominal es 2700 entre 0,9.', ecuacion: ['2700 ÷ 0,9 = ', F('3000')] }],
      respuesta: [F('S/ 3000')] }),
    ejemplo({ nivel: 3, titulo: 'La tasa en otro periodo',
      enunciado: 'El descuento comercial de una letra de S/ 4500, a la que le faltan 4 meses, es S/ 270. ¿Cuál es la tasa trimestral de descuento?',
      datos: [D_DC, D_PERIODOS],
      alternativas: ['1,5 %', '6 %', '18 %', '4,5 %', '2 %'], correcta: '4,5 %',
      errores: { A: 1.5, B: 6, C: 18, E: 2 },
      solucion: [{ texto: 'El descuento es el 6 % del nominal en 4 meses: 1,5 % por mes.', ecuacion: ['270 ÷ ', O('4500'), ' × 100 = 6', SEP, '6 ÷ 4 = 1,5'] },
        { texto: 'Un trimestre tiene 3 meses.', ecuacion: ['1,5 % × 3 = ', F('4,5 %')] }],
      explica: ['**A** da la tasa de un mes; **B** da el descuento de los 4 meses juntos, sin llevarlo a un trimestre; **C** da la tasa anual.',
        '**E** divide el 6 % entre 3 en vez de pasar por la tasa de un mes.'],
      respuesta: [{ negrita: 'D' }, ', ', F('4,5 %')] }),
    ejemplo({ nivel: 3, titulo: 'El tiempo en bimestres',
      enunciado: 'Una letra de S/ 6000 se pagó antes de vencer, con un descuento de S/ 360 al 6 % trimestral. ¿Cuántos bimestres faltaban para su vencimiento?',
      datos: [D_DC, D_PERIODOS],
      alternativas: ['1,5 bimestres', '3 bimestres', '1 bimestre', '6 bimestres', '0,5 bimestres'], correcta: '1,5 bimestres',
      errores: { B: 3, C: 1, D: 6, E: 0.5 },
      solucion: [{ texto: 'La tasa de 6 % trimestral es 2 % mensual: cada mes descuenta 120.', ecuacion: [O('6000'), ' × ', fr(I('2'), '100'), ' = 120'] },
        { texto: 'El descuento de 360 corresponde a 3 meses, y un bimestre tiene 2 meses.', ecuacion: ['360 ÷ 120 = 3', SEP, '3 ÷ 2 = ', F('1,5')] }],
      explica: ['**B** da los 3 meses sin pasarlos a bimestres; **C** halla 1 trimestre y lo deja así; **D** multiplica por 2 en vez de dividir.',
        '**E** toma el 6 % como tasa mensual: sale 1 mes, que es medio bimestre.'],
      respuesta: [{ negrita: 'A' }, ', ', F('1,5 bimestres')] }),
    ejemplo({ nivel: 3, titulo: 'Dos letras iguales',
      enunciado: 'Una deuda de S/ 5640 se paga con dos letras de igual valor nominal, a 2 y a 4 meses, que el banco descuenta al 2 % mensual. ¿Cuál es el valor nominal de cada letra?',
      datos: [D_DC, D_VA],
      alternativas: ['S/ 2820', 'S/ 3204,55', 'S/ 3000', 'S/ 3065,22', 'S/ 2937,50'], correcta: 'S/ 3000',
      errores: { A: 5640 / 2, B: 5640 / (2 - 0.24), D: 5640 / 1.84, E: 5640 / 1.92 },
      solucion: [{ texto: 'Hoy, la primera letra vale el 96 % de su nominal y la segunda, el 92 %. Juntas valen la deuda.', ecuacion: ['0,96 × ', Vn, ' + 0,92 × ', Vn, ' = 5640'] },
        { texto: 'Son 1,88 veces el nominal.', ecuacion: ['5640 ÷ 1,88 = ', F('3000')] }],
      explica: ['**A** parte la deuda en dos, sin descuento; **B** descuenta cada letra por 6 meses, la suma de los plazos.',
        '**D** descuenta las dos letras por 4 meses, y **E**, las dos por 2 meses.'],
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 3000')] }),
    ejemplo({ nivel: 3, titulo: 'Pagar antes de la fecha',
      enunciado: 'Una deuda de S/ 12 000 se firmó a 10 meses. El deudor la paga a los 7 meses de firmada, con un descuento comercial del 2 % trimestral. ¿Cuánto paga?',
      datos: [D_DC, D_VA, D_PERIODOS],
      alternativas: ['S/ 11 440', 'S/ 11 200', 'S/ 11 280', 'S/ 240', 'S/ 11 760'], correcta: 'S/ 11 760',
      errores: { A: 11440, B: 11200, C: 11280, D: 240 },
      figura: fig({ escena: 'tiempo', titulo: 'Meses desde la firma', min: 0, max: 10, marcas: [{ x: 0, t: 'firma' }, { x: 7, t: 'paga' }, { x: 10, t: 'vence', papel: 'dato' }] }),
      solucion: [{ texto: 'Cuando paga faltan 3 meses para el vencimiento: 1 trimestre.', ecuacion: ['10 − 7 = 3'] },
        { texto: 'El descuento es el 2 % del nominal, una sola vez.', ecuacion: [O('12 000'), ' × ', fr(I('2'), '100'), ' × 1 = 240', SEP, O('12 000'), ' − 240 = ', F('11 760')] }],
      explica: ['**A** descuenta por los 7 meses que ya pasaron y **B**, por los 10 meses completos: solo cuenta lo que falta.',
        '**C** toma los 3 meses como 3 trimestres; **D** da el descuento, no lo que se paga.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 11 760')] }),
    ejemplo({ nivel: 3, titulo: 'Tres letras mensuales',
      enunciado: 'Un saldo de S/ 4320 se financia con tres letras mensuales de igual valor nominal: a 1, 2 y 3 meses. El descuento es de 6 % trimestral. ¿Cuánto vale cada letra?',
      datos: [D_DC, D_VA, D_PERIODOS],
      alternativas: ['S/ 1440', 'S/ 1500', 'S/ 1636,36', 'S/ 1531,91', 'S/ 1469,39'], correcta: 'S/ 1500',
      errores: { A: 4320 / 3, C: 4320 / 2.64, D: 4320 / (3 * 0.94), E: 4320 / 2.94 },
      solucion: [{ texto: 'La tasa es 2 % mensual. Hoy las letras valen 98 %, 96 % y 94 % de su nominal: en total, 2,88 veces.', ecuacion: ['0,98 + 0,96 + 0,94 = 2,88'] },
        { texto: 'Esa suma, por el nominal, es el saldo.', ecuacion: ['4320 ÷ 2,88 = ', F('1500')] }],
      explica: ['**A** parte el saldo en tres, sin descuento; **C** usa 6 % por mes, y esa tasa es trimestral; **D** descuenta a cada letra un trimestre entero, 6 %.',
        '**E** descuenta un solo mes a cada letra: 3 − 0,06 = 2,94.'],
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 1500')] }),
  ];

  const PRED4 = { letra: letraEsc(3000, ['Firmada: 1 de marzo', 'Vence: 1 de septiembre']), banco: bancoEsc('1 % mensual'),
    tiempo: (desde) => ({ escena: 'tiempo', min: 0, max: 6, ticks: [{ x: 0, t: '1 mar' }, { x: 4, t: '1 jul' }, { x: 6, t: '1 sep' }], marcas: [{ x: 0, t: 'se firma' }, { x: 4, t: 'va al banco' }, { x: 6, t: 'vence', papel: 'dato' }], tramo: { de: 4, a: 6, t: 'faltan 2 meses', desde } }) };
  const descuento = {
    id: 'descuento',
    titulo: 'Descuento comercial',
    pregunta: '¿Cuánto se recibe por cobrar una letra antes de su fecha?',
    temas: ['Descuento comercial y racional'],
    pieza: PZ,
    aprendizaje: 'El descuento comercial es el interés simple del valor nominal por el tiempo que falta; el valor actual es el nominal menos el descuento.',
    actividad: 'Llevar una letra al banco antes de su fecha y ver cuánto entrega.',
    lee: {
      tarjetas: [
        { titulo: 'La letra de cambio', texto: 'Cuando una tienda vende a plazos, el cliente firma una letra de cambio: un papel donde promete pagar una cantidad en una fecha. Esa cantidad es el valor nominal, y la fecha, el vencimiento.',
          pieza: PZ, dibujo: fig(letraEsc(2400, ['Páguese el 30 de octubre'])) },
        { titulo: 'Cobrar antes', texto: 'Si la tienda necesita el dinero antes, lleva la letra al banco. El banco le adelanta el dinero, pero se queda con una parte: el descuento. Lo que la tienda recibe hoy es el valor actual.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la tasa y los meses que faltan para el vencimiento. En la línea del tiempo, mira el tramo que falta y cuánto entrega el banco.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una tienda lleva al banco una letra de S/ 2400 antes de su vencimiento. Elige la tasa y cuántos meses faltan.',
      mision: {
        texto: 'Haz que el banco entregue justo S/ 2280 por la letra.',
        logrado: v => v.r === 12 && v.t === 5,
        bien: ['Listo: al 12 % anual, 5 meses de adelanto cuestan S/ 120.'],
        pista: 'El banco tiene que quedarse con S/ 120. Prueba con la tasa más baja.',
      },
      voz: 'Mira el tramo que falta hasta el vencimiento.',
      leyenda: [
        { s: Vn, t: 'el valor nominal: lo escrito en la letra' },
        { s: I('r %'), t: 'la tasa de descuento, por año' },
        { s: 't', t: 'el tiempo que falta para el vencimiento' },
        { s: Dc, t: 'el descuento comercial' },
        { s: Va, t: 'el valor actual: lo que se recibe hoy' },
      ],
      controles: [
        { id: 'r', etiqueta: 'Tasa anual (r)', color: 'c-i', min: 12, max: 24, paso: 6, inicio: 12, unidad: '%', decimales: 0 },
        { id: 't', etiqueta: 'Meses que faltan (t)', min: 1, max: 6, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      ],
      dibujo: v => figLetraJuego(2400, v.r, v.t),
      lectura: v => { const D = 2400 * v.r / 100 * v.t / 12; return [Dc, ` = ${sol(D)}; `, Va, ' = ', Vn, ' − ', Dc, ` = ${sol(2400 - D)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una letra de S/ 3000 se firmó el 1 de marzo y vence el 1 de septiembre. El 1 de julio se lleva al banco, que descuenta 1 % mensual. ¿Cuánto entrega el banco?',
      datos: ['Del 1 de marzo al 1 de julio: 4 meses.', 'Del 1 de julio al 1 de septiembre: 2 meses.'],
      voz: 'La letra ya tiene 4 meses de firmada.',
      opciones: [
        { id: 'c', texto: 'S/ 2940', correcta: true },
        { id: 'pasado', texto: 'S/ 2880', error: 'ID-ANT', siFuera: 'Descontar 1 % por mes tiene sentido, pero por los 4 meses que ya pasaron da 2880. El banco adelanta el dinero solo desde hoy hasta el vencimiento.' },
        { id: 'todo', texto: 'S/ 2820', error: 'ID-ANT', siFuera: 'Descontar 1 % por mes tiene sentido, pero por los 6 meses de la letra da 2820. El banco no adelantó nada durante los meses que ya pasaron.' },
        { id: 'desc', texto: 'S/ 60', error: 'ID-CAP', siFuera: 'Ese es el descuento: lo que se queda el banco. Lo que entrega es el valor de la letra menos ese descuento.' },
      ],
      dibujo: fig({ escenas: [PRED4.letra, PRED4.banco, PRED4.tiempo(9)], nota: ['El banco entrega: ?'] }),
      revelar: fig({ escenas: [PRED4.letra, PRED4.banco, PRED4.tiempo(0)], nota: [d_('El banco entrega: S/ 2940', 'seguro')] }),
      coincide: 'Coincide: el banco adelanta el dinero solo por los 2 meses que faltan.',
      noCoincide: 'Revisemos: ¿durante cuántos meses el banco se queda esperando para cobrar la letra?',
    },
    mira: {
      haz: ['Mira qué guarda por mes', 'Cobra los 2 meses', 'Entrega el resto'],
      pieza: PZ,
      datos: { escenas: [PRED4.letra, PRED4.banco, PRED4.tiempo(0)], nota: [d_('Descuento: S/ 60', null, 2), d_('El banco entrega: S/ 2940', 'seguro', 3)] },
      voz: 'Cuenta solo el tiempo que falta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El banco entrega el dinero el 1 de julio y recién lo cobra el 1 de septiembre: espera 2 meses. Lo que pasó antes no le costó nada.', ecuacion: ['t = 2 meses'] },
        { estado: { corte: 1 }, texto: 'Por cada mes de espera se queda con el 1 % del valor nominal de la letra.', ecuacion: [O('3000'), ' × ', fr(I('1'), '100'), ' = 30'] },
        { estado: { corte: 2 }, texto: 'Son 2 meses: el descuento es dos veces eso. Es un interés simple, calculado sobre el valor nominal.', ecuacion: [O('3000'), ' × ', fr(I('1'), '100'), ' × 2 = 60'] },
        { estado: { corte: 3 }, texto: 'El banco entrega el valor nominal menos el descuento: ese es el valor actual de la letra.', ecuacion: [O('3000'), ' − 60 = ', F('2940')] },
      ],
    },
    regla: {
      texto: 'El descuento comercial es el interés simple del valor nominal durante el tiempo que falta para el vencimiento; lo que ya pasó desde la firma no cuenta. El valor actual, lo que se recibe hoy, es el valor nominal menos el descuento. Como en el interés simple, la tasa y el tiempo van en la misma unidad.',
      ecuacion: [Dc, ' = ', Vn, ' × ', R100, ' × t', SEP, Va, ' = ', Vn, ' − ', Dc, SEP, '120 = ', O('2400'), ' × ', fr(I('12'), '100'), ' × ', fr('5', '12')],
      condicion: 't es el tiempo que falta para el vencimiento, en la unidad de la tasa; si se usa el tiempo desde la firma, el descuento sale mayor de lo que es.',
      voz: '¿Cuánto falta para el vencimiento?',
      dibujo: figLetraJuego(2400, 12, 5),
    },
    // En el mundo: las Letras del Tesoro Público del Perú. MEF, «¿Qué son las letras?»: valor facial de S/ 100, plazos
    // referenciales de 3, 6, 9 y 12 meses, se compran a un precio con descuento y pagan S/ 100 al vencer. Búsqueda web
    // del 10 dic 2026. La pregunta usa el descuento comercial como modelo sencillo (el MEF calcula el precio con una tasa
    // de rendimiento).
    mundo: {
      hecho: 'El Estado peruano también firma letras',
      parrafos: [
        'El Ministerio de Economía y Finanzas vende Letras del Tesoro Público: papeles con un valor de S/ 100 que el Estado paga en 3, 6, 9 o 12 meses, y que cualquier persona puede comprar.',
        'No pagan intereses aparte: se compran con descuento, por menos de S/ 100, y al vencimiento el Estado entrega los S/ 100 completos. La ganancia de quien compra es ese descuento, que es mayor cuanto más falta para el vencimiento.',
      ],
      pregunta: {
        texto: 'Imagina una letra de S/ 100 que vence en 6 meses y se vende con descuento comercial del 6 % anual. ¿Cuánto se paga por ella?',
        opciones: [
          { id: 'c', texto: 'S/ 97', correcta: true },
          { id: 'anio', texto: 'S/ 94', error: 'ID-PER', siFuera: 'Descontar el 6 % de 100 da 94, pero ese es el descuento de un año entero. A esta letra le faltan 6 meses: medio año.' },
          { id: 'desc', texto: 'S/ 3', error: 'ID-CAP', siFuera: 'Ese es el descuento, bien calculado. Lo que se paga por la letra es su valor menos ese descuento.' },
        ],
        porque: 'El descuento es el 6 % de 100 por medio año: 3 soles. Se pagan 100 − 3 = 97, y al vencimiento se reciben los 100.',
      },
      fuente: 'Ministerio de Economía y Finanzas del Perú, «Letras del Tesoro Público: ¿qué son las letras?».',
    },
    ejemplos: EJEMPLOS_DESC,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoR(r, ['c', 'd']);
          return { enunciado: CTX_R[q.id](q), datos: [D_DC, D_PERIODOS],
            pasos: [
              { tipo: 'pide', texto: `Piden la tasa ${q.pq} de descuento: qué porcentaje del valor nominal se descuenta por cada ${PER[q.pq].uno}.` },
              { tipo: 'datos', texto: ['El valor nominal es ', O(sol(q.V)), `, el descuento es ${sol(q.D)} y faltaban ${mesesT(q.m)}. El plazo está en meses y la tasa se pide por ${PER[q.pq].uno}.`] },
              { tipo: 'regla', texto: 'El descuento comercial es el valor nominal por la tasa y por el tiempo que falta. Conviene hallar primero la tasa de un mes y después llevarla al periodo pedido.', ecuacion: [Dc, ' = ', Vn, ' × ', R100, ' × t'] },
              { tipo: 'cuentas', texto: `El descuento es el ${fx(q.D / q.V * 100)} % del nominal en ${mesesT(q.m)}: por mes, ${fx(q.rm)} %. ${PER[q.pq].un[0].toUpperCase() + PER[q.pq].un.slice(1)} tiene ${mesesT(q.Pq)}.`, ecuacion: [`${f0(q.D)} ÷ ${f0(q.V)} × 100 = ${fx(q.D / q.V * 100)}`, SEP, `${fx(q.D / q.V * 100)} ÷ ${q.m} = ${fx(q.rm)}`, SEP, `${fx(q.rm)} % × ${q.Pq} = `, F(pct(q.resp))] },
              { tipo: 'sentido', texto: `Comprueba: al ${fx(q.rm)} % mensual, ${mesesT(q.m)} descuentan el ${fx(q.rm * q.m)} % de ${f0(q.V)}, que es ${f0(q.D)}.` },
            ],
            respuesta: [F(`${pct(q.resp)} ${q.pq}`)] };
        }
        if (tipo === 2) {
          const q = casoL(r, ['c', 'd']);
          return { enunciado: CTX_L[q.id](q), datos: [D_DC, D_VA, D_PERIODOS],
            pasos: [
              { tipo: 'pide', texto: 'Piden el valor nominal de cada letra: lo que se pagará en cada fecha.' },
              { tipo: 'datos', texto: [`La deuda de hoy es ${sol(q.S)}. Las dos letras tienen el mismo nominal y vencen a los ${q.t1} y a los ${q.t2} meses. La tasa es `, I(`${f2(q.r3)} %`), ' trimestral.'] },
              { tipo: 'regla', texto: 'Las dos letras, traídas a hoy con su descuento, tienen que valer la deuda. Cada una vale hoy su nominal menos el descuento del tiempo que le falta.', ecuacion: [Va, ' = ', Vn, ' − ', Dc] },
              { tipo: 'cuentas', texto: `La tasa es ${f2(q.rm)} % mensual. Hoy la primera letra vale el ${fx(100 - q.rm * q.t1)} % de su nominal y la segunda, el ${fx(100 - q.rm * q.t2)} %.`, ecuacion: [`${fx(1 - q.rm * q.t1 / 100)} + ${fx(1 - q.rm * q.t2 / 100)} = ${fx(q.k)}`, SEP, `${f0(q.S)} ÷ ${fx(q.k)} = `, F(f0(q.V))] },
              { tipo: 'sentido', texto: `Cada letra vale más que la mitad de la deuda, ${sol(q.S / 2)}, como debe ser: se paga después, y por esperar se paga más.` },
            ],
            respuesta: [F(sol(q.V))] };
        }
        const q = casoA(r, ['ferreteria', 'libreria']), p = PER[q.per];
        return { enunciado: CTX_A[q.id](q), datos: [D_DC, D_VA, D_PERIODOS],
          pasos: [
            { tipo: 'pide', texto: 'Piden el valor actual: lo que el banco entrega hoy por la letra.' },
            { tipo: 'datos', texto: ['El valor nominal es ', O(sol(q.V)), ', la tasa es ', I(`${f2(q.tasa)} %`), ` ${q.per} y faltan ${mesesT(q.m)} para el vencimiento.`] },
            { tipo: 'regla', texto: 'El descuento comercial es el interés simple del valor nominal por el tiempo que falta, con el tiempo en la unidad de la tasa. El valor actual es el nominal menos el descuento.', ecuacion: [Dc, ' = ', Vn, ' × ', R100, ' × t', SEP, Va, ' = ', Vn, ' − ', Dc] },
            { tipo: 'cuentas', texto: q.m % q.P === 0 ? `${mesesT(q.m)} son ${cuantos(q.m / q.P, q.per)}.` : `La tasa es ${q.per}: ${mesesT(q.m)} son ${q.m}/${q.P} de ${p.uno}.`, ecuacion: ecDc(q).concat([SEP, `${f0(q.V)} − ${f0(q.D)} = `, F(f0(q.A))]) },
            { tipo: 'sentido', texto: `Se recibe menos que el valor nominal, porque el banco adelanta el dinero. El descuento, ${sol(q.D)}, es lo que cobra por esperar ${mesesT(q.m)}.` },
          ],
          respuesta: [F(sol(q.A))] };
      },
    },
    // Ahora tú (semilla % 3): 0 el valor actual · 1 la tasa en otro periodo (San Marcos 2025-I) · 2 una deuda pagada con
    // dos letras iguales (San Marcos 2025-II y 2027-I: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Cuánto tiempo falta, y en qué unidad está la tasa?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoR(r, ['a', 'b']), opcionesR);
          return { pregunta: CTX_R[q.id](q), datos: [D_DC, D_VA, D_PERIODOS], opciones: ops,
            solucion: { texto: `El descuento, ${f0(q.D)}, es el ${fx(q.D / q.V * 100)} % del nominal en ${mesesT(q.m)}: ${fx(q.rm)} % por mes. Se lleva a ${PER[q.pq].un}, que tiene ${mesesT(q.Pq)}.`, ecuacion: [`${fx(q.rm)} % × ${q.Pq} = `, F(`${pct(q.resp)} ${q.pq}`)] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoL(r, ['a', 'b']), opcionesL);
          return { pregunta: CTX_L[q.id](q), datos: [D_DC, D_VA, D_PERIODOS], opciones: ops,
            solucion: { texto: `La tasa es ${f2(q.rm)} % mensual. Hoy las letras valen ${fx(1 - q.rm * q.t1 / 100)} y ${fx(1 - q.rm * q.t2 / 100)} de su nominal, y juntas valen la deuda.`, ecuacion: [`${f0(q.S)} ÷ ${fx(q.k)} = `, F(sol(q.V))] } };
        }
        const { c: q, ops } = conOpciones(() => casoA(r, ['tienda', 'taller']), opcionesA);
        return { pregunta: CTX_A[q.id](q), datos: [D_DC, D_VA, D_PERIODOS], opciones: ops,
          solucion: { texto: `El descuento es el interés simple del valor nominal por los ${mesesT(q.m)} que faltan, con el tiempo en la unidad de la tasa. Se resta del nominal.`, ecuacion: ecDc(q).concat([SEP, `${f0(q.V)} − ${f0(q.D)} = `, F(sol(q.A))]) } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 5: descuento racional ----------
  // Objeto: la misma letra, descontada de dos maneras (dos barras a la misma escala). Cambia: la tasa y los meses que
  // faltan. · Permanece: la letra de S/ 1200. · Progresa: la lectura (el racional descuenta menos). · Se reserva: un
  // plazo tan largo que el comercial se queda con toda la letra (Predice). · Debe verse: el racional siempre entrega más.
  const D_VAR = [Va, ' = ', Vn, ' ÷ ', par(['1 + ', R100, ' × t']), ', en el descuento racional'];
  const D_DR = [Dr, ' = ', Vn, ' − ', Va];
  const D_REL = [Dc, ' = ', Dr, ' × ', par(['1 + ', R100, ' × t']), ', con la misma tasa y el mismo plazo'];
  const D_DC0 = [Dc, ' = ', Vn, ' × ', R100, ' × t'];
  const dosBarras = (V, x, o = {}) => { const D = Math.min(V, V * x), A = V / (1 + x); return { escena: 'barras', max: V, barras: [
    { rotulo: 'Comercial: entrega', texto: sol(V - D), partes: [{ valor: V - D, papel: 'dato' }, { valor: D, tenue: true }] },
    { rotulo: 'Racional: entrega', texto: o.sinRacional ? '?' : sol(A), partes: o.sinRacional ? [{ valor: V, tenue: true }] : [{ valor: A, papel: 'dato' }, { valor: V - A, tenue: true }] }] }; };
  const RT = [{ tasa: 30, per: 'anual', m: 6, x: 0.15 }, { tasa: 24, per: 'anual', m: 10, x: 0.2 }, { tasa: 20, per: 'anual', m: 12, x: 0.2 }, { tasa: 30, per: 'anual', m: 8, x: 0.2 },
    { tasa: 25, per: 'anual', m: 12, x: 0.25 }, { tasa: 30, per: 'anual', m: 10, x: 0.25 }, { tasa: 20, per: 'anual', m: 15, x: 0.25 }, { tasa: 40, per: 'anual', m: 6, x: 0.2 },
    { tasa: 2, per: 'mensual', m: 10, x: 0.2 }, { tasa: 2.5, per: 'mensual', m: 6, x: 0.15 }, { tasa: 5, per: 'trimestral', m: 9, x: 0.15 }, { tasa: 5, per: 'trimestral', m: 12, x: 0.2 }];
  function casoQ(r, ids) {
    for (let i = 0; i < 600; i++) {
      const k = r.elegir(RT), A = r.elegir([1000, 2000, 3000, 4000, 5000, 6000, 8000]), V = A * (1 + k.x);
      // No repite la misión (S/ 1200, 24 % anual, 10 meses) ni los ejemplos 6, 7 y 9.
      if (!entero(V) || !entero(V * k.x) || (V === 1200) || (V === 3450) || (V === 2400 && k.x === 0.2)) continue;
      return Object.assign({ id: r.elegir(ids), A, V, P: PER[k.per].meses, Dr: V - A, Dc: V * k.x }, k);
    }
    throw new Error('casoQ');
  }
  const plazoQ = q => (q.m === 12 ? '1 año' : mesesT(q.m));
  const faltan = q => (q.m === 12 ? 'falta 1 año' : `faltan ${mesesT(q.m)}`);   // concordancia (lector en frío, 10 dic)
  const ecFactor = q => ['1 + ', fr(I(f2(q.tasa)), '100'), ' × ', tiempoEc(q.m, q.P), ` = ${fx(1 + q.x)}`];
  const CTX_Q = {
    a: q => `Una letra de ${sol(q.V)} se descuenta con descuento racional al ${f2(q.tasa)} % ${q.per}, cuando ${faltan(q)} para su vencimiento. ¿Cuánto se recibe?`,
    b: q => `A una letra de ${sol(q.V)} le ${faltan(q)} para vencer. ¿Cuál es su valor actual con descuento racional al ${f2(q.tasa)} % ${q.per}?`,
    c: q => `Un prestamista compra una letra de ${sol(q.V)} que vence en ${plazoQ(q)}, con descuento racional al ${f2(q.tasa)} % ${q.per}. ¿Cuánto paga por ella?`,
    d: q => `Una letra de ${sol(q.V)} vence en ${plazoQ(q)}. Se negocia hoy con descuento racional al ${f2(q.tasa)} % ${q.per}. ¿Cuál es su valor actual racional?`,
  };
  const opcionesQ = q => opciones(q.A, [
    { id: 'comercial', valor: q.V - q.Dc, error: 'ID-DES', siFuera: v => `Hallar que tasa por tiempo es ${fx(q.x * 100)} % está bien, pero quitarle ese porcentaje al nominal da ${v}: eso es el descuento comercial. El racional divide el nominal entre ${fx(1 + q.x)}.` },
    { id: 'suma', valor: q.V * (1 + q.x), error: 'ID-INV', siFuera: v => `Multiplicar por ${fx(1 + q.x)} da ${v}: eso lleva el dinero hacia adelante. Para traer la letra a hoy se divide entre ${fx(1 + q.x)}.` },
    { id: 'desc', valor: q.Dr, error: 'ID-CAP', siFuera: v => `La división está bien hecha, pero ${v} es el descuento racional: lo que se rebaja. Piden lo que se recibe, el valor actual.` },
    { id: 'uno', valor: q.V / (1 + q.tasa / 100), error: 'ID-PER', siFuera: v => `Dividir está bien, pero entre ${fx(1 + q.tasa / 100)} da ${v}: así faltaría ${PER[q.per].un} justo. Faltan ${plazoQ(q)}, y la tasa es ${q.per}.` },
    q.P > 1 && { id: 'meses', valor: q.V / (1 + q.tasa / 100 * q.m), error: 'ID-PER', siFuera: v => `Dividir está bien, pero tomar ${f2(q.tasa)} % por cada uno de los ${q.m} meses da ${v}: la tasa es ${q.per}.` },
    q.P < 12 && { id: 'anual', valor: q.V / (1 + q.tasa / 100 * q.m / 12), error: 'ID-PER', siFuera: v => `Dividir está bien, pero pasar ${mesesT(q.m)} a años da ${v}: la tasa es ${q.per}, no anual.` },
  ], sol);
  const CTX_X = {
    a: q => `El descuento racional de una letra es ${sol(q.Dr)}, al ${f2(q.tasa)} % ${q.per}, y ${faltan(q)} para su vencimiento. ¿Cuánto sería su descuento comercial, con la misma tasa?`,
    b: q => `A una letra le ${faltan(q)} y su descuento racional, al ${f2(q.tasa)} % ${q.per}, es ${sol(q.Dr)}. Con la misma tasa y el mismo plazo, ¿cuánto es su descuento comercial?`,
    c: q => `Un banco calcula ${sol(q.Dr)} de descuento racional para una letra que vence en ${plazoQ(q)}, al ${f2(q.tasa)} % ${q.per}. ¿Cuánto descontaría con descuento comercial?`,
    d: q => `Con ${f2(q.tasa)} % ${q.per} y ${plazoQ(q)} de plazo, el descuento racional de una letra es ${sol(q.Dr)}. ¿Cuál es el descuento comercial de esa misma letra?`,
  };
  const opcionesX = q => opciones(q.Dc, [
    { id: 'igual', valor: q.Dr, error: 'ID-DES', siFuera: v => `Con la misma tasa parece que los dos descuentos coinciden en ${v}. Pero el comercial toma el porcentaje del valor nominal, que es mayor que el valor actual.` },
    { id: 'actual', valor: q.A, error: 'ID-CAP', siFuera: v => `Hallar que tasa por tiempo es ${fx(q.x * 100)} % está bien, pero ${f0(q.Dr)} ÷ ${fx(q.x)} da ${v}: ese es el valor actual racional, no un descuento.` },
    { id: 'inverso', valor: q.Dr / (1 + q.x), error: 'ID-INV', siFuera: v => `Usar el número ${fx(1 + q.x)} está bien, pero dividir entre él da ${v}: el comercial es el mayor de los dos descuentos. Se multiplica.` },
    { id: 'nominal', valor: q.V, error: 'ID-CAP', siFuera: v => `Llegar al valor nominal, ${v}, está bien encaminado. Falta tomar de él el ${fx(q.x * 100)} %: ese es el descuento comercial.` },
    { id: 'tasa', valor: q.Dr * q.x, error: 'ID-BAS', siFuera: v => `Tomar el ${fx(q.x * 100)} % está bien, pero tomarlo del descuento racional da ${v}: el comercial es ese porcentaje del valor nominal.` },
  ], sol);
  const CTX_Z = {
    a: q => `Los descuentos comercial y racional de una letra, con la misma tasa y el mismo plazo, son ${sol(q.Dc)} y ${sol(q.Dr)}. ¿Cuál es el valor nominal de la letra?`,
    b: q => `Una letra tendría un descuento comercial de ${sol(q.Dc)} o un descuento racional de ${sol(q.Dr)}, a la misma tasa y en el mismo plazo. ¿Cuál es su valor nominal?`,
    c: q => `A la misma tasa y para el mismo plazo, el descuento comercial de una letra es ${sol(q.Dc)} y el racional, ${sol(q.Dr)}. ¿Cuánto vale la letra?`,
    d: q => `Para una misma letra, tasa y plazo, un banco calcula ${sol(q.Dc)} de descuento comercial y otro, ${sol(q.Dr)} de descuento racional. ¿Cuál es el valor nominal?`,
  };
  const opcionesZ = q => opciones(q.V, [
    { id: 'actual', valor: q.A, error: 'ID-CAP', siFuera: v => `Hallar que tasa por tiempo es ${fx(q.x * 100)} % está bien, pero ${f0(q.Dr)} ÷ ${fx(q.x)} da ${v}: ese es el valor actual racional. El nominal sale del descuento comercial.` },
    { id: 'demas', valor: q.V * (1 + q.x), error: 'ID-INV', siFuera: v => `Hallar el nominal con ${f0(q.Dc)} ÷ ${fx(q.x)} está bien, pero multiplicarlo además por ${fx(1 + q.x)} da ${v}: eso lo lleva más allá de su fecha.` },
    { id: 'suma', valor: q.Dc + q.Dr, error: 'ID-CAP', siFuera: v => `Sumar los dos descuentos da ${v}, pero son dos maneras de rebajar la misma letra, no dos partes de ella.` },
    { id: 'prod', valor: q.Dc * q.Dr / (q.Dc + q.Dr), error: 'ID-BAS', siFuera: v => `Multiplicar los dos descuentos tiene sentido, pero dividir entre su suma da ${v}. El comercial entre el racional da ${fx(1 + q.x)}: la tasa por el tiempo es ${fx(q.x * 100)} %.` },
    { id: 'sumax', valor: (q.Dc + q.Dr) / q.x, error: 'ID-CAP', siFuera: v => `Hallar que la tasa por el tiempo es ${fx(q.x * 100)} % está bien, pero dividir la suma de los descuentos entre ${fx(q.x)} da ${v}: se divide solo el comercial.` },
  ], sol);

  // ---------- Ejemplos resueltos de «Descuento racional» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → S/ 1000 · 2 → S/ 400 · 3 → S/ 5000 · 4 → S/ 300 · 5 → 1,06 · 6 → S/ 2000 y S/ 120 · 7 → S/ 40 · 8 → S/ 312,50 · 9 → S/ 3000 ·
  // 10 → 20 % anual · 11 → S/ 12 600 (E) · 12 → S/ 880 (B) · 13 → 10 meses (D) · 14 → S/ 3000 (A) · 15 → S/ 40 (C).
  comprobar('ejemplos de la idea 5', [[1100 / 1.1, 1000], [2400 - 2000, 400], [5000 * 1.2, 6000], [3000 * 2 / 100 * 5, 300], [1 + 18 / 100 * 4 / 12, 1.06], [2120 / 1.06, 2000], [2120 - 2000, 120],
    [1200 * 0.8, 960], [1200 / 1.2, 1000], [1000 - 960, 40], [250 * 1.25, 312.5], [1 + 5 / 100 * 3, 1.15], [3450 / 1.15, 3000], [1320 - 1200, 120], [120 / 1200 * 100, 10], [10 * 2, 20],
    [630 / 600, 1.05], [630 / 0.05, 12600], [630 + 600, 1230], [r2(630 * 600 / 1230), 307.32], [600 / 0.05, 12000], [8 / 0.01, 800], [800 * 1.1, 880], [800 * 0.1, 80], [880 * 0.1, 88], [8 / 0.001, 8000],
    [1 / (4 / 5) - 1, 0.25], [0.25 / 0.3 * 12, 10], [0.2 / 0.3 * 12, 8], [0.25 * 12, 3], [3600 * 5 / 6, 3000], [3600 / 6, 600], [3600 * 6 / 5, 4320], [3600 * 25 / 36, 2500], [r2(3600 * 5 / 11), 1636.36],
    [6200 * 0.8, 4960], [6200 / 1.24, 5000], [5000 - 4960, 40], [6200 * 0.76, 4712], [4960 - 4712, 248], [r2(6200 / 1.2 - 4960), 206.67], [6200 - 5000, 1200], [6200 * 0.2, 1240]]);
  const EJEMPLOS_RAC = [
    ejemplo({ nivel: 1, titulo: 'El valor actual racional',
      enunciado: 'Una letra de S/ 1100 vence en 1 año. Con descuento racional al 10 % anual, ¿cuánto se recibe hoy?',
      datos: [D_VAR],
      solucion: [{ texto: 'Se busca el dinero que, con su 10 % de interés, llega a 1100: el nominal entre 1,1.', ecuacion: [O('1100'), ' ÷ 1,1 = ', F('1000')] }],
      respuesta: [F('S/ 1000')] }),
    ejemplo({ nivel: 1, titulo: 'El descuento racional',
      enunciado: 'Una letra de S/ 2400 tiene un valor actual racional de S/ 2000. ¿Cuánto es su descuento racional?',
      datos: [D_DR],
      solucion: [{ texto: 'El descuento es lo que falta desde el valor actual hasta el nominal.', ecuacion: [O('2400'), ' − 2000 = ', F('400')] }],
      respuesta: [F('S/ 400')] }),
    ejemplo({ nivel: 1, titulo: 'Hacia adelante',
      enunciado: 'Una letra de S/ 6000 vence en un año. ¿Cuál es su valor actual racional al 20 % anual? Comprueba hacia adelante.',
      datos: ['Valor actual racional: el dinero que, a interés simple, llega al valor nominal en la fecha.'], figura: fig(letraEsc(6000, ['Vence en 1 año'])),
      solucion: [{ texto: 'Se busca el dinero de hoy que, con 20 % de interés en un año, llegue a 6000: se divide entre 1,2.', ecuacion: [O('6000'), ' ÷ ', I('1,2'), ' = ', F('5000')] },
        { texto: 'Hacia adelante: 5000 con su 20 % llegan justo al valor nominal.', ecuacion: ['5000 × 1,2 = ', O('6000')] }],
      respuesta: [F('S/ 5000')] }),
    ejemplo({ nivel: 1, titulo: 'El interés del valor actual',
      enunciado: 'El valor actual racional de una letra es S/ 3000, a 2 % mensual, y faltan 5 meses. ¿Cuánto es el descuento racional?',
      datos: ['El descuento racional es el interés simple del valor actual, por el tiempo que falta.'],
      solucion: [{ texto: 'Es el interés simple de 3000 durante 5 meses.', ecuacion: ['3000 × ', fr(I('2'), '100'), ' × 5 = ', F('300')] }],
      respuesta: [F('S/ 300')] }),
    ejemplo({ nivel: 1, titulo: 'El divisor',
      enunciado: 'Para traer a hoy una letra con descuento racional al 18 % anual, cuando faltan 4 meses, ¿entre qué número se divide el valor nominal?',
      datos: [D_VAR, '1 año = 12 meses'],
      solucion: [{ texto: 'Entre 1 más la tasa por el tiempo, con el tiempo en años.', ecuacion: ['1 + ', fr(I('18'), '100'), ' × ', fr('4', '12'), ' = ', F('1,06')] }],
      respuesta: ['Entre ', F('1,06')] }),
    ejemplo({ nivel: 2, titulo: 'Valor actual y descuento',
      enunciado: 'Una letra de S/ 2120 vence en 4 meses. Con descuento racional al 18 % anual, ¿cuánto se recibe y cuánto se descuenta?',
      datos: [D_VAR, D_DR],
      solucion: [{ texto: 'En 4 meses la tasa por el tiempo es 6 %: se divide entre 1,06.', ecuacion: [O('2120'), ' ÷ 1,06 = ', F('2000')] },
        { texto: 'El descuento es lo que falta hasta el nominal.', ecuacion: [O('2120'), ' − 2000 = ', F('120')] }],
      respuesta: ['Se recibe ', F('S/ 2000'), '; se descuenta ', F('S/ 120')] }),
    ejemplo({ nivel: 2, titulo: 'Las dos maneras',
      enunciado: 'Una letra de S/ 1200 vence en 1 año y la tasa es 20 % anual. ¿Cuánto más entrega el descuento racional que el comercial?',
      datos: [D_DC0, D_VAR],
      solucion: [{ texto: 'El comercial quita el 20 % del nominal; el racional divide entre 1,2.', ecuacion: [O('1200'), ' × 0,8 = 960', SEP, O('1200'), ' ÷ 1,2 = 1000'] },
        { texto: 'El racional entrega más.', ecuacion: ['1000 − 960 = ', F('40')] }],
      respuesta: [F('S/ 40'), ' más'] }),
    ejemplo({ nivel: 2, titulo: 'Del racional al comercial',
      enunciado: 'El descuento racional de una letra es S/ 250, y la tasa por el tiempo que falta da 25 %. ¿Cuánto sería su descuento comercial?',
      datos: [D_REL],
      solucion: [{ texto: 'Con la misma tasa y el mismo plazo, el comercial es el racional por 1,25.', ecuacion: ['250 × 1,25 = ', F('312,50')] }],
      respuesta: [F('S/ 312,50')] }),
    ejemplo({ nivel: 2, titulo: 'Con tasa trimestral',
      enunciado: 'A una letra de S/ 3450 le faltan 9 meses. ¿Cuál es su valor actual con descuento racional al 5 % trimestral?',
      datos: [D_VAR, D_PERIODOS],
      solucion: [{ texto: 'La tasa es trimestral: 9 meses son 3 trimestres.', ecuacion: ['1 + ', fr(I('5'), '100'), ' × 3 = 1,15'] },
        { texto: 'Se divide el nominal entre ese número.', ecuacion: [O('3450'), ' ÷ 1,15 = ', F('3000')] }],
      respuesta: [F('S/ 3000')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar la tasa',
      enunciado: 'Por una letra de S/ 1320 que vence en 6 meses se recibieron S/ 1200, con descuento racional. ¿Cuál fue la tasa anual?',
      datos: ['El descuento racional es el interés simple del valor actual, por el tiempo que falta.', D_DR],
      solucion: [{ texto: 'El descuento, 120, es el interés de los 1200 recibidos: el 10 % en 6 meses.', ecuacion: ['120 ÷ 1200 × 100 = 10'] },
        { texto: 'En un año, el doble.', ecuacion: ['10 % × 2 = ', F('20 %')] }],
      respuesta: [F('20 % anual')] }),
    ejemplo({ nivel: 3, titulo: 'El nominal desde los dos descuentos',
      enunciado: 'Con la misma tasa y el mismo plazo, el descuento comercial de una letra es S/ 630 y el racional, S/ 600. ¿Cuál es su valor nominal?',
      datos: [D_REL, D_DC0],
      alternativas: ['S/ 1230', 'S/ 307,32', 'S/ 30', 'S/ 12 000', 'S/ 12 600'], correcta: 'S/ 12 600',
      errores: { A: 630 + 600, B: 630 * 600 / 1230, C: 630 - 600, D: 600 / 0.05 },
      solucion: [{ texto: 'El comercial entre el racional da 1 más la tasa por el tiempo: esa tasa por tiempo es 5 %.', ecuacion: ['630 ÷ 600 = 1,05'] },
        { texto: 'El descuento comercial es el 5 % del nominal.', ecuacion: ['630 ÷ 0,05 = ', F('12 600')] }],
      explica: ['**A** suma los descuentos y **C** los resta: ninguno es el valor de la letra; **B** divide su producto entre su suma.',
        '**D** divide el racional entre 0,05: eso da el valor actual racional, no el nominal.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 12 600')] }),
    ejemplo({ nivel: 3, titulo: 'La diferencia de los descuentos',
      enunciado: 'El descuento comercial de una letra supera al racional en S/ 8. La tasa por el tiempo que falta da 10 %. ¿Cuál es el valor nominal?',
      datos: [D_REL, D_VAR, 'El descuento racional es el interés simple del valor actual, por el tiempo que falta.'],
      alternativas: ['S/ 800', 'S/ 880', 'S/ 80', 'S/ 88', 'S/ 8000'], correcta: 'S/ 880',
      errores: { A: 800, C: 80, D: 88, E: 8000 },
      solucion: [{ texto: 'La diferencia es el 10 % del descuento racional, y este es el 10 % del valor actual: 8 es un centésimo del valor actual.', ecuacion: ['8 ÷ 0,01 = 800'] },
        { texto: 'El nominal es el valor actual por 1,1.', ecuacion: ['800 × 1,1 = ', F('880')] }],
      explica: ['**A** da el valor actual racional y no el nominal; **C** da el descuento racional y **D**, el comercial.',
        '**E** corre mal la coma: 8 ÷ 0,001.'],
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 880')] }),
    ejemplo({ nivel: 3, titulo: 'El tiempo que falta',
      enunciado: 'El descuento racional de una letra es la quinta parte de su valor nominal, al 30 % anual. ¿Cuánto falta para su vencimiento?',
      datos: [D_VAR, D_DR, '1 año = 12 meses'],
      alternativas: ['8 meses', '3 meses', '1 año', '10 meses', '5 meses'], correcta: '10 meses',
      errores: { A: 8, B: 3, C: 1, E: 5 },
      solucion: [{ texto: 'Si el descuento es 1/5 del nominal, el valor actual es 4/5: el nominal es el valor actual por 1,25. La tasa por el tiempo da 25 %.', ecuacion: ['1 ÷ ', fr('4', '5'), ' = 1,25'] },
        { texto: 'Al 30 % anual, 25 % se junta en 25/30 de año.', ecuacion: [fr('25', '30'), ' × 12 = ', F('10')] }],
      explica: ['**A** trata el descuento como comercial: 20 % entre 30 % da 8 meses; **B** lee 0,25 como un cuarto de año.',
        '**C** redondea a un año entero; **E** toma la quinta parte como si fueran 5 meses.'],
      respuesta: [{ negrita: 'D' }, ', ', F('10 meses')] }),
    ejemplo({ nivel: 3, titulo: 'La razón de los descuentos',
      enunciado: 'El descuento racional y el comercial de una letra de S/ 3600, a la misma tasa y plazo, están en la razón de 5 a 6. ¿Cuál es su valor actual racional?',
      datos: [D_REL, D_VAR],
      alternativas: ['S/ 3000', 'S/ 600', 'S/ 4320', 'S/ 2500', 'S/ 1636,36'], correcta: 'S/ 3000',
      errores: { B: 600, C: 4320, D: 2500, E: 3600 * 5 / 11 },
      figura: fig(letraEsc(3600, ['Racional : comercial = 5 : 6'])),
      solucion: [{ texto: 'El comercial es el racional por 1 más la tasa por el tiempo: ese número es 6/5. Es el mismo que lleva del valor actual al nominal.', ecuacion: [fr('6', '5'), ' = 1,2'] },
        { texto: 'El valor actual racional es el nominal entre 1,2.', ecuacion: [O('3600'), ' ÷ 1,2 = ', F('3000')] }],
      explica: ['**B** da el descuento racional; **C** multiplica por 6/5 en vez de dividir; **D** aplica los 5/6 dos veces.',
        '**E** reparte los S/ 3600 en razón de 5 a 6, como si los descuentos sumaran la letra.'],
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 3000')] }),
    ejemplo({ nivel: 3, titulo: 'Dos bancos',
      enunciado: 'Una letra de S/ 6200 vence en 1 año. El banco A ofrece descuento comercial al 20 % anual y el banco B, descuento racional al 24 % anual. ¿Cuánto más entrega el banco B?',
      datos: [D_DC0, D_VA, D_VAR],
      alternativas: ['S/ 248', 'S/ 206,67', 'S/ 40', 'S/ 1200', 'S/ 1240'], correcta: 'S/ 40',
      errores: { A: 248, B: 6200 / 1.2 - 4960, D: 1200, E: 1240 },
      solucion: [{ texto: 'El banco A quita el 20 % del nominal; el banco B divide el nominal entre 1,24.', ecuacion: [O('6200'), ' × 0,8 = 4960', SEP, O('6200'), ' ÷ 1,24 = 5000'] },
        { texto: 'Aunque su tasa es más alta, el banco B entrega más.', ecuacion: ['5000 − 4960 = ', F('40')] }],
      explica: ['**A** trata al banco B como comercial: 6200 × 0,76 = 4712; **B** le pone al banco B la tasa del A.',
        '**D** da el descuento racional del banco B y **E**, el comercial del banco A.'],
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 40')] }),
  ];

  const racional = {
    id: 'descuento-racional',
    titulo: 'Descuento racional',
    pregunta: '¿Qué cambia si el descuento se calcula sobre lo que se recibe?',
    temas: ['Descuento comercial y racional', 'Valor presente y futuro'],
    pieza: PZ,
    aprendizaje: 'El valor actual racional es el dinero que, a interés simple, llega al nominal: el nominal entre 1 más tasa por tiempo.',
    actividad: 'Descontar la misma letra de dos maneras y comparar lo que entregan.',
    lee: {
      tarjetas: [
        { titulo: 'Un descuento sobre dinero futuro', texto: 'El descuento comercial toma su porcentaje del valor nominal, que es dinero del futuro: hoy todavía nadie lo tiene. Hay otra manera de descontar, que parte del dinero de hoy.' },
        { titulo: 'El descuento racional', texto: 'El descuento racional se pregunta qué cantidad, puesta hoy a interés simple, llegaría justo al valor nominal en la fecha. Esa cantidad es el valor actual racional, y lo que le falta para el nominal es el descuento.',
          pieza: PZ, dibujo: fig(letraEsc(1200, ['Vence en 10 meses'])) },
        { titulo: 'Qué mirar al jugar', texto: 'Las dos barras muestran lo que entrega el banco con cada descuento, a la misma tasa. Cambia la tasa y los meses, y mira cuál de las dos entrega más.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La misma letra de S/ 1200 se descuenta de dos maneras, con la misma tasa. Elige la tasa y los meses que faltan.',
      mision: {
        texto: 'Haz que con el descuento racional se reciban justo S/ 1000.',
        logrado: v => v.r === 24 && v.t === 10,
        bien: ['Listo: S/ 1000 al 24 % anual ganan S/ 200 en 10 meses.'],
        pista: 'Busca que la tasa por el tiempo dé 20 %.',
      },
      voz: 'Compara las dos barras: ¿cuál entrega más?',
      leyenda: [
        { s: I('r %'), t: 'la tasa, por año' },
        { s: 't', t: 'el tiempo que falta para el vencimiento' },
        { s: Dc, t: 'el descuento comercial' },
        { s: Dr, t: 'el descuento racional' },
      ],
      controles: [
        { id: 'r', etiqueta: 'Tasa anual (r)', color: 'c-i', min: 12, max: 36, paso: 12, inicio: 36, unidad: '%', decimales: 0 },
        { id: 't', etiqueta: 'Meses que faltan (t)', min: 2, max: 12, paso: 2, inicio: 12, unidad: '', decimales: 0 },
      ],
      dibujo: v => fig({ escenas: [letraEsc(1200, [`Vence en ${mesesT(v.t)}`, d_(`Tasa: ${v.r} % anual`, 'factor')]), dosBarras(1200, v.r / 100 * v.t / 12)] }),
      lectura: v => { const x = v.r / 100 * v.t / 12, a = 1200 / (1 + x); return [Dr, ` ${entero(a * 100) ? '=' : '≈'} ${sol(1200 - a)}, menos que `, Dc, ` = ${sol(1200 * x)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una letra de S/ 1200 vence en 4 años y la tasa es 25 % anual. Con el descuento comercial, el banco no entregaría nada. ¿Cuánto entregaría con el descuento racional?',
      datos: ['Valor nominal: S/ 1200.', 'Tasa: 25 % anual; faltan 4 años.', 'Descuento comercial de esta letra: S/ 1200, todo el valor nominal.'],
      voz: '¿Qué cantidad de hoy llegaría a S/ 1200?',
      opciones: [
        { id: 'c', texto: 'S/ 600', correcta: true },
        { id: 'cero', texto: 'S/ 0', error: 'ID-DES', siFuera: 'Con la misma tasa parece que los dos descuentos deberían coincidir. Pero el racional no toma el porcentaje del valor nominal, sino del dinero que se entrega hoy.' },
        { id: 'uno', texto: 'S/ 960', error: 'ID-PER', siFuera: 'Buscar el dinero que crece hasta 1200 está bien, pero 1200 ÷ 1,25 da 960: así faltaría un solo año. Faltan 4 años.' },
        { id: 'comp', texto: 'S/ 491,52', error: 'AR16', siFuera: 'Dividir entre 1,25 cuatro veces da 491,52: eso deshace un interés compuesto. El descuento racional deshace un interés simple, que en 4 años suma 100 %.' },
      ],
      dibujo: fig({ escenas: [letraEsc(1200, ['Vence en 4 años', d_('Tasa: 25 % anual', 'factor')]), dosBarras(1200, 1, { sinRacional: true })] }),
      revelar: fig({ escenas: [letraEsc(1200, ['Vence en 4 años', d_('Tasa: 25 % anual', 'factor')]), dosBarras(1200, 1)], nota: [d_('S/ 600 más su 100 % llegan a S/ 1200', 'seguro')] }),
      coincide: 'Coincide: S/ 600 de hoy, con su interés simple de 4 años, llegan a S/ 1200.',
      noCoincide: 'Revisemos: el racional busca un dinero de hoy que, con su interés, llegue a S/ 1200.',
    },
    mira: {
      haz: ['Súmale su interés', 'Junta las dos partes', 'Mira qué entrega el banco'],
      pieza: PZ,
      datos: { escenas: [letraEsc(1200, ['Vence en 4 años', d_('Tasa: 25 % anual', 'factor')]), { escena: 'barras', max: 1200, barras: [
        { rotulo: 'Hoy: valor actual racional', texto: d_('S/ 600', 'seguro', 3), partes: [{ valor: 600 }], desde: 2 },
        { rotulo: 'Su interés simple de 4 años', texto: d_('S/ 600', null, 3), partes: [{ valor: 600, tenue: true }], desde: 2 },
        { rotulo: 'En la fecha: valor nominal', texto: 'S/ 1200', partes: [{ valor: 1200, papel: 'dato' }] }] }] },
      voz: 'El racional parte del dinero de hoy.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El descuento racional busca el valor actual: un dinero de hoy que, con su interés simple, llegue justo al valor nominal.', ecuacion: [Va, ' + interés = ', O('1200')] },
        { estado: { corte: 1 }, texto: 'En 4 años al 25 % anual, el interés simple es el 100 % de ese dinero: gana tanto como vale.', ecuacion: [fr(I('25'), '100'), ' × 4 = 1'] },
        { estado: { corte: 2 }, texto: 'Entonces el valor nominal es el valor actual más otro tanto igual: el doble del valor actual.', ecuacion: [Va, ' × (1 + 1) = ', O('1200')] },
        { estado: { corte: 3 }, texto: 'El banco entregaría 600 y descontaría 600: la mitad de lo que descuenta el comercial.', ecuacion: [O('1200'), ' ÷ 2 = ', F('600')] },
      ],
    },
    regla: {
      texto: 'El descuento racional toma como capital el valor actual: la cantidad que, a interés simple durante el tiempo que falta, llega al valor nominal. Por eso se divide el nominal entre 1 más la tasa por el tiempo. El descuento racional es el interés de ese valor actual, y es menor que el comercial, que es el interés del nominal.',
      ecuacion: [Va, ' = ', Vn, ' ÷ ', par(['1 + ', R100, ' × t']), SEP, Dr, ' = ', Vn, ' − ', Va, SEP, Dc, ' = ', Dr, ' × ', par(['1 + ', R100, ' × t']), SEP, '1000 = ', O('1200'), ' ÷ 1,2'],
      condicion: 't es el tiempo que falta, en la unidad de la tasa, y el interés es simple; para comparar con el comercial, los dos usan la misma tasa y el mismo plazo.',
      voz: 'Racional: se divide. Comercial: se resta.',
      dibujo: fig({ escenas: [letraEsc(1200, ['Vence en 10 meses', d_('Tasa: 24 % anual', 'factor')]), dosBarras(1200, 0.2)] }),
    },
    // En el mundo: las letras del Tesoro de los Estados Unidos. TreasuryDirect, «Understanding pricing and interest rates»:
    // el precio es el valor facial × (1 − tasa de descuento × días ÷ 360); el Tesoro publica además el rendimiento
    // («coupon equivalent»), calculado sobre el precio de compra, que sale mayor. Búsqueda web del 10 dic 2026.
    mundo: {
      hecho: 'Una misma letra, dos tasas distintas',
      parrafos: [
        'El Tesoro de los Estados Unidos vende letras que no pagan intereses: se compran con descuento y al vencer devuelven su valor completo. Su tasa de descuento se calcula sobre ese valor final, como en el descuento comercial.',
        'El Tesoro publica también otra tasa de la misma letra: lo que gana quien la compra, comparado con lo que pagó. Esa segunda tasa siempre sale mayor, porque la misma ganancia se compara con una cantidad más chica.',
      ],
      pregunta: {
        texto: 'Un papel que pagará S/ 1000 dentro de un año se compra hoy en S/ 800. ¿Cuánto gana el comprador, en porcentaje de lo que pagó?',
        opciones: [
          { id: 'c', texto: '25 %', correcta: true },
          { id: 'nominal', texto: '20 %', error: 'ID-BAS', siFuera: 'Comparar los S/ 200 con los S/ 1000 da 20 %: esa es la tasa de descuento, sobre el valor final. El comprador puso S/ 800, y con eso se compara su ganancia.' },
          { id: 'paga', texto: '80 %', error: 'ID-CAP', siFuera: 'El 80 % es la parte del valor final que se paga hoy, no la ganancia. La ganancia son los S/ 200 de diferencia.' },
        ],
        porque: 'Gana S/ 200 sobre los S/ 800 que pagó: 200 ÷ 800 = 0,25. Sobre el dinero de hoy la tasa es mayor que sobre el valor final.',
      },
      fuente: 'TreasuryDirect (Tesoro de los Estados Unidos), «Understanding pricing and interest rates».',
    },
    ejemplos: EJEMPLOS_RAC,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoQ(r, ['c', 'd']);
          return { enunciado: CTX_X[q.id](q), datos: [D_REL, D_PERIODOS],
            pasos: [
              { tipo: 'pide', texto: 'Piden el descuento comercial de la misma letra, con la misma tasa y el mismo plazo.' },
              { tipo: 'datos', texto: [`El descuento racional es ${sol(q.Dr)}, la tasa es `, I(`${f2(q.tasa)} %`), ` ${q.per} y ${faltan(q)}. No dan el valor nominal.`] },
              { tipo: 'regla', texto: 'El racional es el interés del valor actual, y el comercial, el interés del nominal. Como el nominal es el valor actual por 1 más la tasa por el tiempo, los descuentos guardan esa misma relación.', ecuacion: [Dc, ' = ', Dr, ' × ', par(['1 + ', R100, ' × t'])] },
              { tipo: 'cuentas', texto: `Con el tiempo en la unidad de la tasa, la tasa por el tiempo da ${fx(q.x * 100)} %.`, ecuacion: ecFactor(q).concat([SEP, `${f0(q.Dr)} × ${fx(1 + q.x)} = `, F(f0(q.Dc))]) },
              { tipo: 'sentido', texto: `El comercial sale mayor que el racional, como debe ser. La letra vale ${sol(q.V)}: el ${fx(q.x * 100)} % de eso es ${f0(q.Dc)}.` },
            ],
            respuesta: [F(sol(q.Dc))] };
        }
        if (tipo === 2) {
          const q = casoQ(r, ['c', 'd']);
          return { enunciado: CTX_Z[q.id](q), datos: [D_REL, D_DC0],
            pasos: [
              { tipo: 'pide', texto: 'Piden el valor nominal: lo que está escrito en la letra.' },
              { tipo: 'datos', texto: [`El descuento comercial es ${sol(q.Dc)} y el racional, ${sol(q.Dr)}, con la misma tasa y el mismo plazo. No dan la tasa ni el tiempo.`] },
              { tipo: 'regla', texto: 'El comercial es el racional por 1 más la tasa por el tiempo. Al dividir uno entre otro sale ese número, y con él, la tasa por el tiempo.', ecuacion: [Dc, ' = ', Dr, ' × ', par(['1 + ', R100, ' × t'])] },
              { tipo: 'cuentas', texto: `La división da ${fx(1 + q.x)}: la tasa por el tiempo es ${fx(q.x * 100)} %. El descuento comercial es ese porcentaje del nominal.`, ecuacion: [`${f0(q.Dc)} ÷ ${f0(q.Dr)} = ${fx(1 + q.x)}`, SEP, `${f0(q.Dc)} ÷ ${fx(q.x)} = `, F(f0(q.V))] },
              { tipo: 'sentido', texto: `Comprueba: el valor actual racional es ${f0(q.V)} ÷ ${fx(1 + q.x)} = ${f0(q.A)}, y lo que falta hasta ${f0(q.V)} es ${f0(q.Dr)}, el descuento racional.` },
            ],
            respuesta: [F(sol(q.V))] };
        }
        const q = casoQ(r, ['c', 'd']);
        return { enunciado: CTX_Q[q.id](q), datos: [D_VAR, D_PERIODOS],
          pasos: [
            { tipo: 'pide', texto: 'Piden el valor actual racional: el dinero de hoy que, con su interés simple, llega al valor nominal.' },
            { tipo: 'datos', texto: ['El valor nominal es ', O(sol(q.V)), ', la tasa es ', I(`${f2(q.tasa)} %`), ` ${q.per} y ${faltan(q)}.`] },
            { tipo: 'regla', texto: 'El valor actual por 1 más la tasa por el tiempo da el nominal. Para volver al valor actual, el nominal se divide entre ese número.', ecuacion: [Va, ' = ', Vn, ' ÷ ', par(['1 + ', R100, ' × t'])] },
            { tipo: 'cuentas', texto: `Con el tiempo en la unidad de la tasa, la tasa por el tiempo da ${fx(q.x * 100)} %.`, ecuacion: ecFactor(q).concat([SEP, `${f0(q.V)} ÷ ${fx(1 + q.x)} = `, F(f0(q.A))]) },
            { tipo: 'sentido', texto: `Comprueba hacia adelante: ${f0(q.A)} más su ${fx(q.x * 100)} %, que es ${f0(q.Dr)}, da ${f0(q.V)}. El comercial habría dejado menos: ${sol(q.V - q.Dc)}.` },
          ],
          respuesta: [F(sol(q.A))] };
      },
    },
    // Ahora tú (semilla % 3): 0 el valor actual racional · 1 el descuento comercial desde el racional · 2 el valor nominal
    // desde los dos descuentos (UNI 2020-1: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿El porcentaje se toma del nominal o de lo que se recibe?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoQ(r, ['a', 'b']), opcionesX);
          return { pregunta: CTX_X[q.id](q), datos: [D_REL, D_PERIODOS], opciones: ops,
            solucion: { texto: `La tasa por el tiempo da ${fx(q.x * 100)} %. Con la misma tasa y el mismo plazo, el comercial es el racional por ${fx(1 + q.x)}.`, ecuacion: [`${f0(q.Dr)} × ${fx(1 + q.x)} = `, F(sol(q.Dc))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoQ(r, ['a', 'b']), opcionesZ);
          return { pregunta: CTX_Z[q.id](q), datos: [D_REL, D_DC0], opciones: ops,
            solucion: { texto: `El comercial entre el racional da ${fx(1 + q.x)}: la tasa por el tiempo es ${fx(q.x * 100)} %. El descuento comercial es ese porcentaje del valor nominal.`, ecuacion: [`${f0(q.Dc)} ÷ ${f0(q.Dr)} = ${fx(1 + q.x)}`, SEP, `${f0(q.Dc)} ÷ ${fx(q.x)} = `, F(sol(q.V))] } };
        }
        const { c: q, ops } = conOpciones(() => casoQ(r, ['a', 'b']), opcionesQ);
        return { pregunta: CTX_Q[q.id](q), datos: [D_VAR, D_PERIODOS], opciones: ops,
          solucion: { texto: `La tasa por el tiempo da ${fx(q.x * 100)} %: el nominal es el valor actual por ${fx(1 + q.x)}. Para traerlo a hoy se divide.`, ecuacion: [`${f0(q.V)} ÷ ${fx(1 + q.x)} = `, F(sol(q.A))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 6: vencimiento común ----------
  // Objeto: dos letras colocadas en la línea del tiempo, y la letra única que las reemplaza. Cambia: el valor y el plazo
  // de la segunda letra. · Permanece: la primera, de S/ 1000 a 2 meses. · Progresa: la lectura (dónde cae la letra
  // única). · Se reserva: tres letras (Predice). · Debe verse: la fecha común se corre hacia la letra que vale más.
  const V1 = O('V₁'), V2 = O('V₂');
  const D_VC = ['t = ', fr([V1, ' × t₁ + ', V2, ' × t₂'], [V1, ' + ', V2]), ', y así con más letras'];
  const D_EQ = 'Dos letras son equivalentes si hoy tienen el mismo valor actual.';
  const mesesF = v => (entero(v * 100) ? '' : '≈ ') + (Math.abs(v - 1) < 1e-9 ? '1 mes' : `${f2(r2(v))} meses`);
  const lineaLetras = (ls, o = {}) => ({ escena: 'tiempo', titulo: 'Meses desde hoy', min: 0, max: o.max || 12, cada: o.cada || 1,
    marcas: ls.map((l, k) => ({ x: l.t, t: sol(l.V), t2: `letra ${k + 1}`, papel: 'dato' })).concat(o.unica ? [{ x: o.unica.t, t: sol(o.unica.V), t2: 'letra única', hueco: true, desde: o.unica.desde, papel: o.unica.papel }] : []) });
  const comun = ls => ls.reduce((a, l) => a + l.V * l.t, 0) / ls.reduce((a, l) => a + l.V, 0);
  const total = ls => ls.reduce((a, l) => a + l.V, 0);
  const listaL = ls => ls.map(l => `${sol(l.V)} a ${mesesT(l.t)}`).join(ls.length > 2 ? ', ' : ' y ').replace(/, ([^,]*)$/, ' y $1');
  const CTX_V = {
    a: q => `Un comerciante debe dos letras: ${listaL(q.ls)}. Las cambia por una sola de ${sol(q.S)}. ¿A los cuántos meses vence la letra única?`,
    b: q => `Dos letras, de ${listaL(q.ls)}, se reemplazan por una sola que vale la suma. ¿Cuál es su vencimiento común?`,
    c: q => `Una bodega tiene dos letras por pagar: ${listaL(q.ls)}. Acuerda con el banco una sola letra de ${sol(q.S)}. ¿En cuántos meses vence?`,
    d: q => `Se juntan dos letras, de ${listaL(q.ls)}, en una sola de ${sol(q.S)}. ¿A cuántos meses de hoy vence?`,
  };
  function casoV(r, ids) {
    for (let i = 0; i < 600; i++) {
      const a = r.elegir([1000, 2000, 3000, 4000, 5000, 6000]), b = r.elegir([1000, 2000, 3000, 4000, 5000, 6000]), t1 = r.ent(1, 5), t2 = t1 + r.ent(2, 7);
      const ls = [{ V: a, t: t1 }, { V: b, t: t2 }], tc = comun(ls);
      // No repite la misión (1000 a 2 y 2000 a 8) ni los ejemplos 1 y 2.
      if (a === b || !entero(tc * 2) || (a === 1000 && t1 === 2 && b === 2000 && t2 === 8) || (a === 1000 && t1 === 3 && b === 3000 && t2 === 7)) continue;
      return { id: r.elegir(ids), ls, S: a + b, tc };
    }
    throw new Error('casoV');
  }
  const pesosEc = q => [fr(q.ls.map(l => `${f0(l.V)} × ${l.t}`).join(' + '), f0(q.S)), ' = ', fr(f0(q.ls.reduce((a, l) => a + l.V * l.t, 0)), f0(q.S))];
  const opcionesV = q => { const ts = q.ls.map(l => l.t), n = ts.length, mayor = q.ls.reduce((a, l) => (l.V > a.V ? l : a)); return opciones(q.tc, [
    { id: 'simple', valor: ts.reduce((a, b) => a + b, 0) / n, error: 'ID-PROM', siFuera: v => `Promediar los plazos, ${ts.join(', ').replace(/, (\d+)$/, ' y $1')}, da ${v}, pero así todas las letras pesarían igual. La letra de ${sol(mayor.V)} pesa más y jala la fecha hacia su plazo.` },
    { id: 'mayor', valor: mayor.t, error: 'ID-PROM', siFuera: v => `La letra que vale más vence a los ${v}, y sí jala la fecha hacia allá. Pero las otras también pesan: la fecha común queda entre los plazos.` },
    { id: 'suma', valor: ts.reduce((a, b) => a + b, 0), error: 'ID-FEC', siFuera: v => `Sumar los plazos da ${v}: más tarde que la última letra. La fecha común es un promedio y queda entre el primer plazo y el último.` },
    { id: 'extremos', valor: (ts[0] + ts[n - 1]) / 2, error: 'ID-PROM', siFuera: v => `El punto medio entre el primer plazo y el último da ${v}, pero no mira cuánto vale cada letra. Cada plazo se multiplica por su valor nominal.` },
    { id: 'primera', valor: Math.min(...ts), error: 'ID-FEC', siFuera: v => `La primera letra vence a los ${v}, pero las demás se pagan después: la fecha común queda entre el primer plazo y el último.` },
    n === 2 && { id: 'cruzado', valor: (q.ls[1].V * ts[0] + q.ls[0].V * ts[1]) / q.S, error: 'ID-PROM', siFuera: v => `Pesar cada plazo está bien, pero con el valor de la otra letra da ${v}: cada plazo va con su propio valor nominal.` },
  ], mesesF); };
  const CTX_W = {
    a: q => `Tres letras, de ${listaL(q.ls)}, se cambian por una sola de ${sol(q.S)}. ¿A los cuántos meses vence?`,
    b: q => `Una tienda debe tres letras: ${listaL(q.ls)}. Las reemplaza por una sola que vale la suma. ¿Cuál es el vencimiento común?`,
    c: q => `Se juntan tres letras, de ${listaL(q.ls)}, en una sola de ${sol(q.S)}. ¿A cuántos meses de hoy vence?`,
    d: q => `Un taller tiene tres letras por pagar: ${listaL(q.ls)}. El banco acepta una sola letra de ${sol(q.S)}. ¿En cuántos meses vence?`,
  };
  function casoW(r, ids) {
    for (let i = 0; i < 800; i++) {
      const vs = [0, 0, 0].map(() => r.elegir([1000, 2000, 3000, 4000])), t1 = r.ent(1, 3), t2 = t1 + r.ent(1, 3), t3 = t2 + r.ent(1, 5);
      const ls = [{ V: vs[0], t: t1 }, { V: vs[1], t: t2 }, { V: vs[2], t: t3 }], tc = comun(ls);
      // No repite la Predice (1000 a 2, 1000 a 4 y 2000 a 8) ni el ejemplo 6.
      if (new Set(vs).size < 2 || !entero(tc) || (t1 + t2 + t3) % 3 !== 0 || (t1 === 2 && t2 === 4 && t3 === 8) || (t1 === 2 && t2 === 5 && t3 === 9)) continue;
      return { id: r.elegir(ids), ls, S: total(ls), tc };
    }
    throw new Error('casoW');
  }
  const CTX_E = {
    a: q => `Una letra de ${sol(q.V)} vence en ${mesesT(q.t1)}. Se cambia por otra que vence en ${mesesT(q.t2)}, con descuento comercial del ${f2(q.rm)} % mensual. ¿Cuál es el valor nominal de la nueva letra?`,
    b: q => `Un deudor pide cambiar su letra de ${sol(q.V)} a ${mesesT(q.t1)} por otra a ${mesesT(q.t2)}. El banco usa descuento comercial al ${f2(q.rm)} % mensual. ¿De cuánto debe ser la nueva letra?`,
    c: q => `Para pagar más tarde, una letra de ${sol(q.V)} que vence en ${mesesT(q.t1)} se reemplaza por una equivalente a ${mesesT(q.t2)}, al ${f2(q.rm)} % mensual de descuento comercial. ¿Cuánto vale la nueva?`,
    d: q => `Al ${f2(q.rm)} % mensual de descuento comercial, ¿qué valor nominal debe tener una letra a ${mesesT(q.t2)} para ser equivalente a una de ${sol(q.V)} a ${mesesT(q.t1)}?`,
  };
  function casoE(r, ids) {
    for (let i = 0; i < 600; i++) {
      const [rm, t1, t2] = r.elegir([[2, 2, 10], [2, 4, 10], [2, 5, 10], [2.5, 4, 8], [2.5, 4, 10], [2.5, 2, 8], [4, 2, 5]]), V = r.elegir([1600, 2000, 2400, 3200, 4000, 8000]);
      const f1 = 1 - rm * t1 / 100, f2_ = 1 - rm * t2 / 100, W = V * f1 / f2_;
      if (!entero(W) || (V === 2000 && rm === 2 && t1 === 2)) continue;
      return { id: r.elegir(ids), rm, t1, t2, V, f1, f2: f2_, A: V * f1, W };
    }
    throw new Error('casoE');
  }
  const opcionesE = q => opciones(q.W, [
    { id: 'igual', valor: q.V, error: 'ID-FEC', siFuera: v => `Dejar el mismo valor, ${v}, no es justo para quien cobra: recibiría lo mismo ${q.t2 - q.t1} meses más tarde. Las dos letras deben valer lo mismo hoy.` },
    { id: 'directo', valor: q.V / q.f2, error: 'ID-FEC', siFuera: v => `Dividir entre ${fx(q.f2)} está bien para la letra nueva, pero ${f0(q.V)} ÷ ${fx(q.f2)} da ${v}: antes hay que traer la primera letra a hoy, donde vale ${f0(q.A)}.` },
    { id: 'suma', valor: q.V * (1 + q.rm * (q.t2 - q.t1) / 100), error: 'ID-INV', siFuera: v => `Cobrar por los ${q.t2 - q.t1} meses de más tiene sentido, pero sumar ese porcentaje al nominal da ${v}. Se igualan los valores actuales: ${fx(q.f1)} del primero y ${fx(q.f2)} del nuevo.` },
    { id: 'actual', valor: q.A, error: 'ID-CAP', siFuera: v => `Traer la primera letra a hoy está bien: vale ${v}. Falta hallar el nominal de la nueva letra, que hoy debe valer eso mismo.` },
    { id: 'inverso', valor: q.V * q.f2 / q.f1, error: 'ID-INV', siFuera: v => `Usar los dos factores está bien, pero al revés da ${v}: una letra que se paga más tarde tiene que valer más, no menos.` },
    { id: 'todo', valor: q.V * (1 + q.rm * q.t2 / 100), error: 'ID-INV', siFuera: v => `Cobrar por el tiempo tiene sentido, pero sumar ${f2(q.rm * q.t2)} %, el de los ${q.t2} meses, da ${v}. Se igualan los valores actuales de las dos letras.` },
  ], sol);

  // ---------- Ejemplos resueltos de «Vencimiento común» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → 4 meses · 2 → 6 meses · 3 → S/ 4000 · 4 → la de S/ 1000 a 8 meses · 5 → 60 días · 6 → 6 meses · 7 → 10 de abril · 8 → S/ 240 ·
  // 9 → 8 meses · 10 → 68 días · 11 → S/ 4000 (A) · 12 → S/ 2400 (D) · 13 → 2 meses y 15 días (B) · 14 → 4 meses (C) · 15 → S/ 5725 (E).
  comprobar('ejemplos de la idea 6', [[(2000 * 2 + 2000 * 6) / 4000, 4], [(1000 * 3 + 3000 * 7) / 4000, 6], [1500 + 2500, 4000], [(3000 * 2 + 1000 * 8) / 4000, 3.5], [(4000 * 30 + 4000 * 90) / 8000, 60],
    [(1000 * 2 + 2000 * 5 + 2000 * 9) / 5000, 6], [(3000 * 2 + 1000 * 6) / 4000, 3], [1000 * 0.01 * 3 + 3000 * 0.01 * 7, 240], [4000 * 0.01 * 6, 240], [(5000 * 6 - 2000 * 3) / 3000, 8],
    [(5000 * 40 + 3000 * 80 + 2000 * 120) / 10000, 68], [(2000 * 4 + 4000 * 10) / 6000, 8], [2000 * 0.96, 1920], [1920 / 0.8, 2400], [2000 * 1.16, 2320], [r2(2000 * 0.8 / 0.96), 1666.67],
    [(6000 * 1 + 4000 * 3 + 2000 * 6) / 12000, 2.5], [0.5 * 30, 15], [(2000 * 1 + 4000 * 4 + 3000 * 6) / 9000, 4], [r2(11 / 3), 3.67], [(1 + 6) / 2, 3.5],
    [2000 * 0.94 + 3000 * 0.9, 4580], [4580 / 0.8, 5725], [(2000 * 3 + 3000 * 5) / 5000, 4.2], [5000 * (1 + 0.02 * 5.8), 5580], [5000 / 0.8, 6250]]);
  const EJEMPLOS_VC = [
    ejemplo({ nivel: 1, titulo: 'Dos letras iguales',
      enunciado: 'Dos letras de S/ 2000 vencen a los 2 y a los 6 meses. Se cambian por una sola de S/ 4000. ¿A los cuántos meses vence?',
      datos: [D_VC], figura: fig(lineaLetras([{ V: 2000, t: 2 }, { V: 2000, t: 6 }], { max: 8 })),
      solucion: [{ texto: 'Cada plazo se multiplica por el valor de su letra, y se divide entre el valor total.', ecuacion: [fr('2000 × 2 + 2000 × 6', '4000'), ' = ', F('4')] }],
      respuesta: [F('4 meses')] }),
    ejemplo({ nivel: 1, titulo: 'Una letra pesa más',
      enunciado: 'Una letra de S/ 1000 vence a los 3 meses y otra de S/ 3000, a los 7 meses. ¿Cuál es el vencimiento común?',
      datos: [D_VC],
      solucion: [{ texto: 'La letra de 3000 pesa el triple: la fecha queda más cerca de los 7 meses.', ecuacion: [fr('1000 × 3 + 3000 × 7', '4000'), ' = ', F('6')] }],
      respuesta: [F('6 meses')] }),
    ejemplo({ nivel: 1, titulo: 'El valor de la letra única',
      enunciado: 'Dos letras, de S/ 1500 a 2 meses y S/ 2500 a 6 meses, se cambian por una sola con vencimiento común. ¿Cuánto vale la letra única y cuándo vence?',
      datos: [D_VC], figura: fig(lineaLetras([{ V: 1500, t: 2 }, { V: 2500, t: 6 }], { max: 8 })),
      solucion: [{ texto: 'La letra única reemplaza a las dos: vale la suma de sus valores nominales.', ecuacion: [O('1500'), ' + ', O('2500'), ' = ', F('4000')] },
        { texto: 'Su plazo es el promedio de los plazos, pesado por el valor de cada letra.', ecuacion: [fr('1500 × 2 + 2500 × 6', '4000'), ' = ', F('4,5')] }],
      respuesta: [F('S/ 4000'), ', a los ', F('4,5 meses')] }),
    ejemplo({ nivel: 1, titulo: 'Cuál pesa más',
      enunciado: 'Una letra de S/ 3000 vence a los 2 meses y otra de S/ 1000, a los 8 meses. ¿La fecha común queda más cerca de los 2 meses o de los 8?',
      datos: [D_VC],
      solucion: [{ texto: 'En el promedio, cada plazo pesa según el valor de su letra: la de 3000 pesa el triple y jala la fecha hacia los 2 meses.', ecuacion: [fr('3000 × 2 + 1000 × 8', '4000'), ' = 3,5'] }],
      respuesta: ['Más cerca de los ', F('2 meses'), ': a los 3,5 meses'] }),
    ejemplo({ nivel: 1, titulo: 'Plazos en días',
      enunciado: 'Dos letras de S/ 4000 vencen a los 30 y a los 90 días. ¿A los cuántos días vence la letra única de S/ 8000?',
      datos: [D_VC],
      solucion: [{ texto: 'Los plazos pueden ir en días, si todos van en días. Con valores iguales, sale el punto medio.', ecuacion: [fr('4000 × 30 + 4000 × 90', '8000'), ' = ', F('60')] }],
      respuesta: [F('60 días')] }),
    ejemplo({ nivel: 2, titulo: 'Tres letras',
      enunciado: 'Tres letras, de S/ 1000 a 2 meses, S/ 2000 a 5 meses y S/ 2000 a 9 meses, se cambian por una de S/ 5000. ¿Cuándo vence?',
      datos: [D_VC],
      solucion: [{ texto: 'Con tres letras es igual: cada plazo por su valor, sumados, y esa suma entre el valor total.', ecuacion: [fr('1000 × 2 + 2000 × 5 + 2000 × 9', '5000'), ' = ', F('6')] }],
      respuesta: [F('A los 6 meses')] }),
    ejemplo({ nivel: 2, titulo: 'Con fechas del calendario',
      enunciado: 'Hoy es 10 de enero. Una letra de S/ 3000 vence el 10 de marzo y otra de S/ 1000, el 10 de julio. ¿En qué fecha vence la letra única?',
      datos: [D_VC],
      solucion: [{ texto: 'Desde hoy, los plazos son 2 y 6 meses.', ecuacion: [fr('3000 × 2 + 1000 × 6', '4000'), ' = 3'] },
        { texto: 'Tres meses después del 10 de enero es el 10 de abril.' }],
      respuesta: [F('El 10 de abril')] }),
    ejemplo({ nivel: 2, titulo: 'Nadie pierde',
      enunciado: 'Letras de S/ 1000 a 3 meses y S/ 3000 a 7 meses se cambian por una de S/ 4000 a 6 meses. Al 1 % mensual, ¿cuánto es el descuento comercial total antes y después del cambio?',
      datos: [D_DC0],
      figura: fig(lineaLetras([{ V: 1000, t: 3 }, { V: 3000, t: 7 }], { max: 8, unica: { V: 4000, t: 6 } })),
      solucion: [{ texto: 'Antes: se suman los descuentos de las dos letras.', ecuacion: [O('1000'), ' × ', fr(I('1'), '100'), ' × 3 = 30', SEP, O('3000'), ' × ', fr(I('1'), '100'), ' × 7 = 210', SEP, '30 + 210 = 240'] },
        { texto: 'Después: el descuento de la letra única es el mismo. Por eso esa fecha es justa.', ecuacion: [O('4000'), ' × ', fr(I('1'), '100'), ' × 6 = ', F('240')] }],
      respuesta: [F('S/ 240'), ' en los dos casos'] }),
    ejemplo({ nivel: 2, titulo: 'El plazo que falta',
      enunciado: 'Una letra de S/ 2000 a 3 meses y otra de S/ 3000 se cambian por una de S/ 5000 a 6 meses. ¿A cuántos meses vencía la segunda?',
      datos: [D_VC],
      solucion: [{ texto: 'El valor total por el plazo común es la suma de los aportes, valor por plazo: 5000 por 6 es 30 000.', ecuacion: ['30 000 − 2000 × 3 = 24 000'] },
        { texto: 'Ese es el aporte de la segunda letra: su valor por su plazo.', ecuacion: ['24 000 ÷ 3000 = ', F('8')] }],
      respuesta: [F('8 meses')] }),
    ejemplo({ nivel: 2, titulo: 'Tres letras en días',
      enunciado: 'Se cambian por una sola tres letras: S/ 5000 a 40 días, S/ 3000 a 80 días y S/ 2000 a 120 días. ¿A los cuántos días vence?',
      datos: [D_VC],
      solucion: [{ texto: 'Los aportes: cada valor por sus días.', ecuacion: ['5000 × 40 = 200 000', SEP, '3000 × 80 = 240 000', SEP, '2000 × 120 = 240 000'] },
        { texto: 'Se suman y se dividen entre el valor total, S/ 10 000.', ecuacion: [fr('200 000 + 240 000 + 240 000', '10 000'), ' = ', F('68')] }],
      respuesta: [F('A los 68 días')] }),
    ejemplo({ nivel: 3, titulo: 'El valor de la otra letra',
      enunciado: 'Una letra de S/ 2000 vence a los 4 meses y otra, a los 10 meses. Su vencimiento común es a los 8 meses. ¿Cuánto vale la segunda letra?',
      datos: [D_VC],
      alternativas: ['S/ 4000', 'S/ 2000', 'S/ 1000', 'S/ 6000', 'S/ 3000'], correcta: 'S/ 4000',
      errores: { B: 2000, C: 1000, D: 6000, E: 3000 },
      solucion: [{ texto: 'La fecha común está a 4 meses de la primera letra y a 2 de la segunda: valor por distancia, a cada lado, se equilibra.', ecuacion: ['2000 × 4 = ', V2, ' × 2'] },
        { texto: 'La segunda letra vale el doble que la primera.', ecuacion: ['8000 ÷ 2 = ', F('4000')] }],
      explica: ['**B** supone letras iguales, y entonces la fecha sería a los 7 meses; **C** invierte las distancias: 2000 × 2 ÷ 4.',
        '**D** da el valor de la letra única, la suma; **E** promedia sin plantear el equilibrio.'],
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 4000')] }),
    ejemplo({ nivel: 3, titulo: 'Cambiar una letra por otra',
      enunciado: 'Una letra de S/ 2000 que vence en 2 meses se cambia por otra que vence en 10 meses, con descuento comercial del 2 % mensual. ¿Cuál es el valor nominal de la nueva?',
      datos: [D_DC0, D_VA, D_EQ],
      alternativas: ['S/ 2000', 'S/ 2320', 'S/ 1920', 'S/ 2400', 'S/ 1666,67'], correcta: 'S/ 2400',
      errores: { A: 2000, B: 2000 * 1.16, C: 1920, E: 2000 * 0.8 / 0.96 },
      solucion: [{ texto: 'Hoy la primera letra vale su nominal menos el 4 %: 1920.', ecuacion: [O('2000'), ' × 0,96 = 1920'] },
        { texto: 'La nueva pierde 20 % en 10 meses: hoy vale el 80 % de su nominal, y eso debe ser 1920.', ecuacion: ['1920 ÷ 0,8 = ', F('2400')] }],
      explica: ['**A** deja el mismo valor, aunque se pague 8 meses después; **B** le suma al nominal el 16 % de esos 8 meses.',
        '**C** da el valor actual, no el nominal de la nueva; **E** usa los factores al revés y la nueva letra sale menor.'],
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 2400')] }),
    ejemplo({ nivel: 3, titulo: 'Plazos en unidades distintas',
      enunciado: 'Tres letras, de S/ 6000 a 1 mes, S/ 4000 a 1 trimestre y S/ 2000 a 1 semestre, se cambian por una sola. ¿Cuál es el vencimiento común?',
      datos: [D_VC, D_PERIODOS, '1 mes comercial = 30 días'],
      alternativas: ['3 meses y 10 días', '2 meses y 15 días', '1 mes', '4 meses y 5 días', '10 meses'], correcta: '2 meses y 15 días',
      errores: { A: 10 / 3, C: 1, D: 50000 / 12000, E: 10 },
      solucion: [{ texto: 'Todos los plazos van a meses: 1, 3 y 6. Los aportes, valor por plazo, suman 30 000.', ecuacion: [fr('6000 × 1 + 4000 × 3 + 2000 × 6', '12 000'), ' = ', F('2,5')] },
        { texto: 'Salen 2,5 meses: 2 meses y medio, es decir, 2 meses y 15 días.' }],
      explica: ['**A** promedia 1, 3 y 6 sin mirar los valores; **C** no convierte: promedia «1, 1 y 1»; **E** suma los plazos.',
        '**D** cruza los pesos: le da el plazo más largo a la letra que vale más.'],
      respuesta: [{ negrita: 'B' }, ', ', F('2 meses y 15 días')] }),
    ejemplo({ nivel: 3, titulo: 'Una deuda en tres letras',
      enunciado: 'Una deuda de S/ 9000 se paga con tres letras: S/ 2000 a 1 mes, S/ 4000 a 4 meses y el resto a 6 meses. Se cambian por una sola de S/ 9000. ¿Cuándo vence?',
      datos: [D_VC],
      alternativas: ['≈ 3,67 meses', '3,5 meses', '4 meses', '11 meses', '6 meses'], correcta: '4 meses',
      errores: { A: 11 / 3, B: 3.5, D: 11, E: 6 },
      solucion: [{ texto: 'El resto es la tercera letra: 9000 menos 6000, S/ 3000 a 6 meses.', ecuacion: ['2000 × 1 = 2000', SEP, '4000 × 4 = 16 000', SEP, '3000 × 6 = 18 000'] },
        { texto: 'Los aportes se suman y se dividen entre el valor total.', ecuacion: [fr('2000 + 16 000 + 18 000', '9000'), ' = ', F('4')] }],
      explica: ['**A** promedia los tres plazos sin sus valores; **B** toma el punto medio entre 1 y 6; **D** suma los plazos.',
        '**E** se queda con el plazo más largo, como si solo contara la última letra.'],
      respuesta: [{ negrita: 'C' }, ', ', F('4 meses')] }),
    ejemplo({ nivel: 3, titulo: 'Una letra única más lejana',
      enunciado: 'Dos letras, de S/ 2000 a 3 meses y S/ 3000 a 5 meses, se reemplazan por una sola a 10 meses, con descuento comercial del 2 % mensual. ¿Cuál es su valor nominal?',
      datos: [D_DC0, D_VA, D_EQ],
      alternativas: ['S/ 5000', 'S/ 4580', 'S/ 5580', 'S/ 6250', 'S/ 5725'], correcta: 'S/ 5725',
      errores: { A: 5000, B: 4580, C: 5580, D: 6250 },
      solucion: [{ texto: 'La fecha no es la común: se igualan los valores actuales. Hoy las dos letras valen 94 % y 90 % de su nominal.', ecuacion: ['2000 × 0,94 + 3000 × 0,9 = 4580'] },
        { texto: 'La nueva vale hoy el 80 % de su nominal, y eso debe ser 4580.', ecuacion: ['4580 ÷ 0,8 = ', F('5725')] }],
      explica: ['**A** suma los nominales, y eso solo vale en la fecha común, a los 4,2 meses; **B** da el valor actual de hoy.',
        '**C** le suma a 5000 el interés de los meses de más; **D** divide 5000 entre 0,8 sin traer antes las letras a hoy.'],
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 5725')] }),
  ];

  const LS_P = [{ V: 1000, t: 2 }, { V: 1000, t: 4 }, { V: 2000, t: 8 }];
  const juego6 = v => { const ls = [{ V: 1000, t: 2 }, { V: v.V, t: v.t }]; return { ls, S: 1000 + v.V, tc: comun(ls) }; };
  const vencimiento = {
    id: 'vencimiento-comun',
    titulo: 'Vencimiento común',
    pregunta: '¿En qué fecha vence la letra que reemplaza a varias?',
    temas: ['Letras de cambio y vencimiento común'],
    pieza: PZ,
    aprendizaje: 'La letra única vale la suma de los nominales y vence en el promedio de los plazos, pesado por el valor de cada letra.',
    actividad: 'Juntar dos letras en una sola y ver dónde cae su fecha.',
    lee: {
      tarjetas: [
        { titulo: 'Juntar letras', texto: 'Un comerciante de Juliaca debe dos letras con fechas distintas. Para ordenarse, acuerda con el banco cambiarlas por una sola letra, que vale la suma de las dos.' },
        { titulo: 'Que nadie pierda', texto: 'La fecha de la letra única no se elige al gusto: con ella, el descuento comercial de hoy tiene que ser el mismo que el de las dos letras juntas. Esa fecha es el vencimiento común.',
          pieza: PZ, dibujo: fig(lineaLetras([{ V: 1000, t: 2 }, { V: 3000, t: 9 }])) },
        { titulo: 'Qué mirar al jugar', texto: 'La primera letra no se mueve. Cambia el valor y el plazo de la segunda, y mira en la línea del tiempo hacia dónde se corre la letra única.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Dos letras se cambian por una sola. La primera es de S/ 1000 y vence a los 2 meses. Elige la segunda.',
      mision: {
        texto: 'Haz que la letra única sea de S/ 3000 y venza a los 6 meses.',
        logrado: v => v.V === 2000 && v.t === 8,
        bien: ['Listo: la letra de S/ 2000 pesa el doble y jala la fecha hacia su plazo.'],
        pista: 'La segunda letra tiene que valer S/ 2000. Mueve su plazo y mira la letra única.',
      },
      voz: '¿Hacia qué letra se corre la letra única?',
      leyenda: [
        { s: V2, t: 'el valor nominal de la segunda letra' },
        { s: 't₂', t: 'el plazo de la segunda letra, en meses' },
        { s: 't', t: 'el plazo de la letra única' },
      ],
      controles: [
        { id: 'V', etiqueta: 'Valor de la letra 2, en soles (V₂)', color: 'c-o', min: 1000, max: 3000, paso: 1000, inicio: 1000, unidad: '', decimales: 0 },
        { id: 't', etiqueta: 'Plazo de la letra 2, en meses (t₂)', min: 4, max: 10, paso: 1, inicio: 6, unidad: '', decimales: 0 },
      ],
      dibujo: v => { const q = juego6(v); return fig(lineaLetras(q.ls, { unica: { V: q.S, t: q.tc } })); },
      lectura: v => { const q = juego6(v); return [`Letra única de ${sol(q.S)}: t ${entero(q.tc * 100) ? '=' : '≈'} ${f2(r2(q.tc))} meses`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora son tres letras: S/ 1000 a 2 meses, S/ 1000 a 4 meses y S/ 2000 a 8 meses. Se cambian por una sola de S/ 4000. ¿A los cuántos meses vence?',
      datos: ['Letras: S/ 1000 a 2 meses, S/ 1000 a 4 meses y S/ 2000 a 8 meses.', 'La letra única vale S/ 4000.'],
      voz: 'Tres letras, y una vale el doble.',
      opciones: [
        { id: 'c', texto: 'A los 5,5 meses', correcta: true },
        { id: 'simple', texto: 'A los 4,67 meses, más o menos', error: 'ID-PROM', siFuera: 'Promediar 2, 4 y 8 da cerca de 4,67, pero así las tres letras pesarían igual. La de S/ 2000 vale el doble y jala la fecha hacia sus 8 meses.' },
        { id: 'suma', texto: 'A los 14 meses', error: 'ID-FEC', siFuera: 'Sumar los plazos da 14: más tarde que la última letra. La fecha común queda entre el primer plazo y el último.' },
        { id: 'mayor', texto: 'A los 8 meses', error: 'ID-PROM', siFuera: 'La letra que vale más vence a los 8 meses y jala la fecha hacia allá. Pero las otras dos también pesan y la traen hacia antes.' },
      ],
      dibujo: fig({ escenas: [lineaLetras(LS_P)], nota: ['Letra única de S/ 4000: vence a los ? meses'] }),
      revelar: fig({ escenas: [lineaLetras(LS_P, { unica: { V: 4000, t: 5.5, papel: 'seguro' } })], nota: [d_('Letra única de S/ 4000: a los 5,5 meses', 'seguro')] }),
      coincide: 'Coincide: la fecha queda más cerca de la letra de S/ 2000, que pesa el doble.',
      noCoincide: 'Revisemos: en el juego, la fecha se corría hacia la letra que valía más. ¿Cuánto pesa aquí cada una?',
    },
    mira: {
      haz: ['Suma los tres aportes', 'Busca el plazo de la letra única', 'Comprueba al 1 %'],
      pieza: PZ,
      datos: { escenas: [lineaLetras(LS_P, { unica: { V: 4000, t: 5.5, papel: 'seguro', desde: 2 } })], nota: [d_('Aportes: 2000, 4000 y 16 000', null, 0), d_('Suma de los aportes: 22 000', null, 1), d_('Letra única: a los 5,5 meses', 'seguro', 2)] },
      voz: 'Cada plazo pesa según el valor de su letra.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con la misma tasa, el descuento de cada letra depende de su valor por su plazo. Ese producto es su aporte.', ecuacion: ['1000 × 2 = 2000', SEP, '1000 × 4 = 4000', SEP, '2000 × 8 = 16 000'] },
        { estado: { corte: 1 }, texto: 'La letra única tiene que aportar lo mismo que las tres juntas: se suman los aportes.', ecuacion: ['2000 + 4000 + 16 000 = 22 000'] },
        { estado: { corte: 2 }, texto: 'Su valor es S/ 4000. Su plazo es el que, multiplicado por 4000, da ese aporte total.', ecuacion: ['22 000 ÷ 4000 = ', F('5,5')] },
        { estado: { corte: 3 }, texto: 'Comprueba al 1 % mensual: las tres letras descuentan 20, 40 y 160 soles, y la única, lo mismo.', ecuacion: ['20 + 40 + 160 = 220', SEP, '4000 × 0,01 × 5,5 = 220'] },
      ],
    },
    regla: {
      texto: 'Varias letras se cambian por una sola que vale la suma de sus nominales, sin cambiar el descuento comercial total. Su plazo es el promedio de los plazos, pesado por el valor de cada letra. Para cambiar una letra por otra de distinto valor y fecha, se igualan sus valores actuales',
      ecuacion: ['t = ', fr([V1, ' × t₁ + ', V2, ' × t₂'], [V1, ' + ', V2]), SEP, '6 = ', fr([O('1000'), ' × 2 + ', O('2000'), ' × 8'], '3000')],
      condicion: 'todas las letras se descuentan con descuento comercial y a la misma tasa, y los plazos van en la misma unidad; con otra clase de descuento, el promedio ya no da la fecha justa.',
      voz: 'Valor por plazo, sumado, entre el valor total.',
      dibujo: fig(lineaLetras([{ V: 1000, t: 2 }, { V: 2000, t: 8 }], { unica: { V: 3000, t: 6 } })),
    },
    // En el mundo: la «duración» de Frederick Macaulay (1938, «Some Theoretical Problems Suggested by the Movements of
    // Interest Rates, Bond Yields and Stock Prices…», NBER): el promedio de las fechas de los pagos de un bono, pesado por
    // el valor (traído a hoy) de cada pago. Búsqueda web del 10 dic 2026 (NBER y Britannica Money, «Bond duration»).
    mundo: {
      hecho: 'Los bonos también tienen una fecha promedio',
      parrafos: [
        'Un bono es un préstamo que se devuelve en muchos pagos, con fechas distintas. En 1938, el economista Frederick Macaulay propuso resumir todos esos pagos en una sola fecha, a la que llamó duración.',
        'La duración es el promedio de las fechas de pago, pesado por lo que vale cada pago: los pagos grandes jalan la fecha hacia ellos. Los bancos todavía la usan para comparar bonos que pagan en fechas muy distintas.',
      ],
      pregunta: {
        texto: 'Un préstamo se devuelve con S/ 1000 al año 1 y S/ 3000 al año 5. Si cada fecha pesa según su pago, ¿dónde cae la fecha promedio?',
        opciones: [
          { id: 'c', texto: 'En el año 4', correcta: true },
          { id: 'simple', texto: 'En el año 3', error: 'ID-PROM', siFuera: 'El año 3 está justo en medio de 1 y 5, pero así los dos pagos pesarían igual. El pago del año 5 es el triple y jala la fecha hacia él.' },
          { id: 'ultimo', texto: 'En el año 5', error: 'ID-PROM', siFuera: 'El pago más grande es el del año 5 y jala la fecha hacia allá, pero el pago del año 1 también pesa y la trae hacia antes.' },
        ],
        porque: 'Cada fecha se multiplica por su pago: 1000 × 1 + 3000 × 5 = 16 000. Entre el total, 4000, da 4: más cerca del pago mayor.',
      },
      fuente: 'F. Macaulay (1938), estudio para el NBER sobre tasas de interés y bonos; Britannica Money, «Bond duration».',
    },
    ejemplos: EJEMPLOS_VC,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 2) {
          const q = casoE(r, ['c', 'd']);
          return { enunciado: CTX_E[q.id](q), datos: [D_DC0, D_VA, D_EQ],
            pasos: [
              { tipo: 'pide', texto: 'Piden el valor nominal de la letra nueva, que se paga más tarde.' },
              { tipo: 'datos', texto: ['La primera letra es de ', O(sol(q.V)), ` a ${mesesT(q.t1)}; la nueva vence a los ${mesesT(q.t2)}. La tasa es `, I(`${f2(q.rm)} %`), ' mensual, con descuento comercial.'] },
              { tipo: 'regla', texto: 'Aquí la letra nueva no vale la suma de otras: se usa la equivalencia. Las dos letras deben tener hoy el mismo valor actual, cada una con su descuento.', ecuacion: [Va, ' = ', Vn, ' − ', Dc] },
              { tipo: 'cuentas', texto: `La primera pierde ${fx(q.rm * q.t1)} % y hoy vale ${f0(q.A)}. La nueva pierde ${fx(q.rm * q.t2)} %: hoy vale ${fx(q.f2)} de su nominal.`, ecuacion: [`${f0(q.V)} × ${fx(q.f1)} = ${f0(q.A)}`, SEP, `${f0(q.A)} ÷ ${fx(q.f2)} = `, F(f0(q.W))] },
              { tipo: 'sentido', texto: `La letra nueva vale más que la primera, como debe ser: se paga ${q.t2 - q.t1} meses más tarde.` },
            ],
            respuesta: [F(sol(q.W))] };
        }
        const q = tipo === 1 ? casoW(r, ['c', 'd']) : casoV(r, ['c', 'd']), cx = tipo === 1 ? CTX_W : CTX_V, sp = q.ls.reduce((a, l) => a + l.V * l.t, 0);
        return { enunciado: cx[q.id](q), datos: [D_VC], dibujo: fig(lineaLetras(q.ls)),
          pasos: [
            { tipo: 'pide', texto: 'Piden el vencimiento común: el plazo de la letra única que reemplaza a las demás.' },
            { tipo: 'datos', texto: `Las letras son ${listaL(q.ls)}. La letra única vale la suma: ${sol(q.S)}.` },
            { tipo: 'regla', texto: 'El plazo común es el promedio de los plazos, pesado por el valor de cada letra: cada plazo se multiplica por su valor nominal, se suma y se divide entre el valor total.', ecuacion: D_VC.slice(0, 2) },
            { tipo: 'cuentas', texto: `Los aportes, valor por plazo, suman ${f0(sp)}. Se dividen entre ${f0(q.S)}.`, ecuacion: pesosEc(q).concat([' = ', F(f2(q.tc))]) },
            { tipo: 'sentido', texto: `Sale ${mesesF(q.tc)}: entre el primer plazo y el último, y más cerca de la letra que más pesa. El promedio simple de los plazos daría ${mesesF(q.ls.reduce((a, l) => a + l.t, 0) / q.ls.length)}.` },
          ],
          respuesta: [F(`A los ${mesesF(q.tc)}`)] };
      },
    },
    // Ahora tú (semilla % 3): 0 dos letras · 1 tres letras · 2 cambiar una letra por otra equivalente con otra fecha
    // (intercambio de letras, sílabo de la UNI: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Cuánto pesa cada letra?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoE(r, ['a', 'b']), opcionesE);
          return { pregunta: CTX_E[q.id](q), datos: [D_DC0, D_VA, D_EQ], opciones: ops,
            solucion: { texto: `Las dos letras deben valer lo mismo hoy. La primera vale ${fx(q.f1)} de su nominal, y la nueva, ${fx(q.f2)} del suyo.`, ecuacion: [`${f0(q.V)} × ${fx(q.f1)} = ${f0(q.A)}`, SEP, `${f0(q.A)} ÷ ${fx(q.f2)} = `, F(sol(q.W))] } };
        }
        const { c: q, ops } = conOpciones(() => (tipo === 1 ? casoW(r, ['a', 'b']) : casoV(r, ['a', 'b'])), opcionesV), cx = tipo === 1 ? CTX_W : CTX_V;
        return { pregunta: cx[q.id](q), datos: [D_VC], opciones: ops, dibujo: fig(lineaLetras(q.ls)),
          solucion: { texto: 'Cada plazo se multiplica por el valor de su letra. La suma de esos aportes se divide entre el valor de la letra única.', ecuacion: pesosEc(q).concat([' = ', F(mesesF(q.tc))]), dibujo: fig(lineaLetras(q.ls, { unica: { V: q.S, t: q.tc, papel: 'seguro' } })) } };
      },
    },
  };

  // ---------- Laboratorio ----------
  // Mesa «La deuda en cubitos» (Mesa 8, 22 dic 2026; docs/3d.md): S/ 1000 son un bloque de 10 × 10 × 10 cubitos de S/ 1, y
  // cada periodo de interés compuesto lo hace crecer por un lado nuevo. Las barras y la esquina (violeta) son el interés
  // sobre el interés: en el simple no están. Todo sale de nucleo/interes3d.js. Tasas de 6 en 6: se reparten exactas en 2 y
  // en 3 periodos, y ninguna es la de una Predice (20 % y 40 %).
  const motor3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/interes3d.js') : self.Interes3D);
  const cta3 = v => motor3().cuenta(v);
  const casi = (a, b) => Math.abs(a - b) < 1e-6;
  const lados3 = v => [0, 1, 2].map(k => f2(k < v.n ? 10 + v.r / 10 : 10)).join(' × ');
  const mesaDeuda3d = {
    id: 'deuda-3d', titulo: 'La deuda en cubitos', pieza: 'ari-interes-3d',
    consigna: 'Cada cubito vale S/ 1. Cambia la tasa y los periodos, y gira para mirar por detrás.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: [{ valor: 'prestamo', texto: 'Compuesto' }, { valor: 'contraste', texto: 'Comparar' }, { valor: 'seguido', texto: 'En un año' }, { valor: 'caja', texto: 'Simple' }], inicio: 'prestamo' },
      { id: 'r', etiqueta: 'Tasa (r)', color: 'c-i', min: 6, max: 30, paso: 6, inicio: 12, unidad: '%', decimales: 0 },
      { id: 'n', etiqueta: 'Periodos', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'Separar', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.12, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: motor3().escena(v).datos, estado: {} }),
    lectura: v => {
      const q = cta3(v);
      if (v.caso === 'prestamo') return [`Monto: ${lados3(v)} = ${sol(q.compuesto)}`];
      if (v.caso === 'contraste') return v.n === 1 ? [`Con un periodo, los dos montos son ${sol(q.simple)}`] : ['Con el compuesto se deben ', F(sol(q.extra)), ' más que con el simple'];
      if (v.caso === 'seguido') return v.n === 1 ? ['Los dos bloques capitalizan una sola vez al año'] : [`${v.n} veces al año: `, I(pct(v.r)), ` ÷ ${v.n} = `, I(pct(v.r / v.n)), ' cada vez'];
      return ['Interés simple: ', O('10'), ' × ', I(v.r), ` × ${v.n} = ${sol(q.interes)}`];
    },
    // El orden importa poco: cada reto pide una tasa y unos periodos que ningún otro pide, así que ninguno queda cumplido
    // al tocar su caso con lo que dejó otro (la prueba de la unidad lo barre).
    invitaciones: [
      { texto: 'En «Comparar», haz que con el compuesto se deban S/ 90 más que con el simple.',
        logrado: v => v.caso === 'contraste' && casi(cta3(v).extra, 90),
        bien: 'Es una sola barra de 10 × 3 × 3 cubitos: el interés que ganó el primer interés.',
        pista: 'Con dos periodos, la diferencia es una sola barra. ¿Qué grosor le da 90 cubitos?' },
      { texto: 'En «Simple», guarda dos cajas de forma distinta que den S/ 360 de interés.',
        logrado: (v, gs) => v.caso === 'caja' && casi(cta3(v).interes, 360) && gs.some(g => g.caso === 'caja' && casi(cta3(g).interes, 360) && g.r !== v.r),
        bien: 'Las dos cajas tienen 360 cubitos: a menor tasa, más periodos.',
        pista: 'Son 10 billetes, así que la tasa por los periodos tiene que dar 36.' },
      { texto: 'En «En un año», haz que la deuda termine en S/ 1254,40.',
        logrado: v => v.caso === 'seguido' && casi(cta3(v).compuesto, 1254.4),
        bien: 'Son 11,2 × 11,2 × 10 cubitos: 12 % dos veces, y no 24 % una sola vez.',
        pista: '1254,40 cubitos son 11,2 × 11,2 × 10: el bloque crece 1,2 por dos lados.' },
      { texto: 'En «Compuesto», consigue tres barras violetas de S/ 32,40 cada una.',
        logrado: v => v.caso === 'prestamo' && v.n === 3 && casi(v.r * v.r / 10, 32.4),
        bien: 'Cada barra mide 10 × 1,8 × 1,8 cubitos: el 18 % de una losa de S/ 180.',
        pista: 'Con tres periodos hay tres barras: cada una mide 10 por el grosor por el grosor.' },
      { texto: 'En «Compuesto», haz que la deuda pase del doble de lo prestado.',
        logrado: v => v.caso === 'prestamo' && cta3(v).compuesto > 2000,
        bien: 'El bloque mide 13 × 13 × 13 cubitos: S/ 2197. El capital es menos de la mitad.',
        pista: 'El bloque necesita más de 2000 cubitos. Prueba a crecer por los tres lados.' },
    ],
  };
  const laboratorio = [mesaDeuda3d];

  // ---------- Glosario ----------
  const GLOSARIO = [
    { termino: 'interés', formas: ['intereses', 'interés'], simbolo: 'I', def: 'Dinero que se paga por usar un dinero ajeno durante un tiempo: lo que se gana al prestar o depositar.',
      simple: 'Lo que te pagan de más por prestar tu dinero.',
      ejemplos: ['Depositas S/ 1000 y retiras S/ 1080: ganaste S/ 80.', 'Quien pide prestado lo paga; quien presta lo recibe.', 'Se halla restando: monto menos capital.'] },
    { termino: 'capital', formas: ['capitales', 'capital'], simbolo: 'C', def: 'El dinero que se presta o se deposita al inicio; sobre él se calcula el interés simple.',
      simple: 'El dinero con el que empieza el préstamo.',
      ejemplos: ['Depositas S/ 1000 en una cooperativa: eso es.', 'En el interés simple no cambia con el tiempo.', 'Es menor que el monto cuando hay ganancia.'] },
    { termino: 'tasa de interés', formas: ['tasas de interés', 'tasa de interés', 'tasa anual', 'tasa mensual'], simbolo: 'r', def: 'El porcentaje del dinero que se gana en cada periodo; siempre dice su periodo (anual, mensual…).',
      simple: 'Cuánto por ciento se gana en cada periodo.',
      ejemplos: ['8 % anual: por cada año, 8 de cada 100 soles.', '2 % mensual es lo mismo que 24 % anual, si es simple.', 'Sin su periodo, el número no dice nada.'] },
    { termino: 'monto', formas: ['montos', 'monto'], simbolo: 'M', def: 'Lo que hay al final de un préstamo o un depósito: el dinero del inicio más lo que ganó.',
      simple: 'Todo lo que retiras al final.',
      ejemplos: ['S/ 1000 que ganan S/ 80 dan S/ 1080.', 'Es lo que devuelve quien pidió prestado.', 'Siempre es mayor que lo depositado, si hubo ganancia.'] },
    { termino: 'interés compuesto', def: 'Interés que se suma al saldo en cada periodo: el periodo siguiente gana sobre un saldo mayor.',
      simple: 'El interés que también gana interés.',
      ejemplos: ['S/ 1000 al 10 % anual: S/ 1100 y después S/ 1210.', 'Cada año gana más soles que el anterior.', 'Con un solo periodo da lo mismo que el simple.'] },
    { termino: 'capitalizar', formas: ['capitalizar', 'capitaliza', 'capitalizan', 'capitalizable', 'capitalización', 'capitalizaciones'], def: 'Sumar al saldo el interés ganado en un periodo, para que desde entonces también gane interés.',
      simple: 'Sumar lo ganado a lo que ya tenías.',
      ejemplos: ['Un plazo fijo lo hace al final de cada año.', 'Si retiras el interés cada año, no ocurre.', 'Puede hacerse cada año, cada semestre o cada mes.'] },
    { termino: 'tasa nominal', formas: ['tasa nominal anual', 'tasas nominales', 'tasa nominal'], def: 'Tasa anual que se anuncia cuando el interés se capitaliza varias veces al año; se reparte entre esos periodos.',
      simple: 'La tasa del aviso, que se reparte en el año.',
      ejemplos: ['24 % anual capitalizable cada mes: 2 % por mes.', 'No dice cuánto crece el dinero en el año.', 'Siempre viene con su capitalización.'] },
    { termino: 'tasa efectiva', formas: ['tasa efectiva anual', 'tasas efectivas', 'tasa efectiva', 'TEA'], def: 'Lo que el dinero crece de verdad en un periodo, en porcentaje, contando el interés ganado por los intereses.',
      simple: 'Lo que tu dinero crece de verdad.',
      ejemplos: ['12 % anual capitalizable cada semestre: crece 12,36 % al año.', 'Si capitaliza una vez al año, es igual a la nominal.', 'Sirve para comparar dos ofertas distintas.'] },
    { termino: 'periodo de capitalización', formas: ['periodos de capitalización', 'periodo de capitalización'], def: 'El tiempo entre una suma de intereses al saldo y la siguiente: un mes, un trimestre o un año.',
      simple: 'Cada cuánto se suman los intereses.',
      ejemplos: ['«Capitalizable cada trimestre»: dura 3 meses.', 'En un año hay 12 si es mensual.', 'En 3 años hay 6 si es semestral.'] },
    { termino: 'letra de cambio', formas: ['letras de cambio', 'letra de cambio'], def: 'Papel firmado en el que alguien promete pagar una cantidad fija en una fecha dada.',
      simple: 'Un papel que promete un pago en una fecha.',
      ejemplos: ['La firma quien compra a plazos en una tienda.', 'Dice cuánto se paga y cuándo.', 'Se puede cobrar antes en un banco, con una rebaja.'] },
    { termino: 'valor nominal', formas: ['valores nominales', 'valor nominal'], simbolo: 'V_n', def: 'La cantidad escrita en una letra: lo que se cobra completo el día de su vencimiento.',
      simple: 'Lo que dice el papel que se pagará.',
      ejemplos: ['Una letra de S/ 2400: ese es.', 'Si esperas a la fecha, cobras eso completo.', 'Sobre él se calcula la rebaja del banco.'] },
    { termino: 'descuento comercial', formas: ['descuentos comerciales', 'descuento comercial'], simbolo: 'D_c', def: 'Rebaja por cobrar una letra antes de su fecha: el interés simple de lo escrito, por el tiempo que falta.',
      simple: 'Lo que se queda el banco por adelantarte el dinero.',
      ejemplos: ['Letra de S/ 1000, 12 % anual, falta un año: S/ 120.', 'Si falta menos tiempo, es menor.', 'Se resta de lo escrito en la letra.'] },
    { termino: 'valor actual', formas: ['valores actuales', 'valor actual'], simbolo: 'V_a', def: 'Lo que se recibe hoy por una letra que todavía no vence: la cantidad escrita menos la rebaja.',
      simple: 'Lo que vale hoy un pago futuro.',
      ejemplos: ['Letra de S/ 1000 con rebaja de S/ 120: S/ 880.', 'Es menor que lo escrito en la letra.', 'El día de la fecha, los dos coinciden.'] },
    { termino: 'descuento racional', formas: ['descuentos racionales', 'descuento racional'], simbolo: 'D_r', def: 'Rebaja por cobrar una letra antes de su fecha, igual al interés simple de lo que se recibe hoy.',
      simple: 'La rebaja calculada sobre lo que recibes hoy.',
      ejemplos: ['Letra de S/ 1100 a un año, al 10 %: S/ 100.', 'Es menor que la rebaja comercial.', 'También se llama descuento matemático.'] },
    { termino: 'valor actual racional', formas: ['valores actuales racionales', 'valor actual racional'], def: 'El dinero que, puesto hoy a interés simple, llega justo a lo escrito en la letra en su fecha.',
      simple: 'El dinero de hoy que crece hasta la letra.',
      ejemplos: ['S/ 1000 al 10 % anual llegan a S/ 1100 en un año.', 'Se halla dividiendo, no restando.', 'Es mayor que lo que entrega el otro descuento.'] },
    { termino: 'vencimiento común', formas: ['vencimientos comunes', 'vencimiento común'], def: 'La fecha de la letra que reemplaza a varias sin cambiar la rebaja total: el promedio pesado de los plazos.',
      simple: 'La fecha justa de la letra que junta a las demás.',
      ejemplos: ['S/ 1000 a 3 meses y S/ 3000 a 7 meses: 6 meses.', 'Queda más cerca de la letra que vale más.', 'Nunca cae antes de la primera ni después de la última.'] },
    { termino: 'letra única', formas: ['letras únicas', 'letra única'], def: 'La letra que reemplaza a varias; en el vencimiento común vale la suma de los valores de todas.',
      simple: 'Una sola letra en lugar de varias.',
      ejemplos: ['Dos letras de S/ 1500 y S/ 2500: una de S/ 4000.', 'Ordena los pagos en una sola fecha.', 'Su fecha no se elige al gusto.'] },
    { termino: 'letras equivalentes', formas: ['letras equivalentes', 'letra equivalente', 'equivalentes', 'equivalente', 'equivalencia'], def: 'Letras con valores y fechas distintos que hoy valen lo mismo, con la misma tasa de rebaja.',
      simple: 'Letras distintas que hoy valen lo mismo.',
      ejemplos: ['S/ 2000 a 2 meses y S/ 2400 a 10 meses, al 2 % mensual.', 'La que se paga más tarde vale más.', 'Se comparan trayéndolas a hoy.'] },
//GLOSARIO_MAS
  ];
  const IDEAS = [interesSimple, compuesto, tasas, descuento, racional, vencimiento];

  return {
    unidad: 'aritmetica.interes-y-descuento',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-interes.js', '/nucleo/interes3d.js', '/nucleo/kit/piezas/ari-interes-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-oficina.js', '/contenido/escenas/aritmetica/interes-y-descuento.js'],
    letras: {
      C: 'el capital: el dinero del inicio',
      r: 'el número de la tasa de interés o de descuento (r %)',
      t: 'el tiempo, en la unidad de la tasa',
      I: 'el interés: lo que se gana',
      M: 'el monto: capital más interés',
      n: 'el número de periodos de capitalización',
      m: 'cuántas veces se capitaliza en un año',
      V_n: 'el valor nominal: lo escrito en la letra',
      V_a: 'el valor actual: lo que se recibe hoy por la letra',
      D_c: 'el descuento comercial',
      D_r: 'el descuento racional',
      V: 'el valor nominal de cada letra, cuando son varias (V₁, V₂)',
      A: 'un capital que no se conoce', B: 'otro capital que no se conoce',
    },
    glosario: GLOSARIO,
    laboratorio,
    laboratorioIdeas: { 'deuda-3d': ['simple-compuesto'] },
    historia: {
      texto: 'En 1683, Jacob Bernoulli se preguntó qué pasa con un capital si el interés se suma cada vez más seguido. El monto crece, pero no sin límite: se acerca a un tope que hoy relacionamos con el número e. Él todavía no tenía la relación moderna entre exponenciales y logaritmos. La lección sigue viva: capital, tasa por periodo y número de periodos se fijan antes de calcular.',
      pregunta: '¿Ganarías más si te pagaran interés cada minuto?',
      fuente: { titulo: 'O’Connor y Robertson, The number e — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/e/' },
    },
    ideas: IDEAS,
  };
});
