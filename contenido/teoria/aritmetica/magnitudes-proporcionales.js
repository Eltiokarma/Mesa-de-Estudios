/*
 * Teoría de «Magnitudes proporcionales y reparto» (aritmetica.magnitudes-proporcionales). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 13 del plan de calidad (docs/plan-calidad.md §7), segunda unidad de la rama de
 * proporcionalidad de aritmética, después de «Razones y proporciones».
 * Propuesta: docs/etapa13/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de calcular, decide qué se conserva: el cociente, el producto, o ninguno.
 *   1. directa «Magnitudes directamente proporcionales» (la balanza del mercado) · 2. inversa «Magnitudes inversamente
 *   proporcionales» (el tanque de la azotea) · 3. varias «Una magnitud que depende de varias» (la olla común) ·
 *   4. compuesta «Obreros, horas y días» (la cuadrilla que pinta las aulas) · 5. reparto «Reparto directamente
 *   proporcional» (el premio de la kermés) · 6. inverso-compuesto «Reparto inverso y compuesto» (la propina de la abuela).
 * compuesta y reparto conservan su id con otra Predice; directa, inversa, varias e inverso-compuesto son nuevas; se
 * fueron directa-inversa y compania. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionMP, estudiadaMP).
 * No repite Razones y proporciones (razón, proporción, partes de una razón, serie, medias, cambios) ni sus objetos.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-magnitudes fija sus papeles y
 * magnitudes-proporcionales.test.js lo comprueba):
 *   o naranja ... x, la magnitud que se elige (kilos, caudal, sacos), los obreros n y los índices a, b, c
 *   i turquesa .. y, la que responde (soles, tiempo, días que alcanzan), las horas al día h y el total T
 *   f violeta ... lo que se pide y su resultado (los días d de una obra, las partes A, B, C); en las figuras, al resolver
 *   h carmín .... k, la constante (como en Razones y proporciones); solo en las ecuaciones, nunca en las figuras
 *   tinta ....... z, la eficiencia e, la obra y los cargos fijos. Sin verde.
 * Letras (letras): x, y, z, k, n, h, d, e, T, A, B, C, a, b, c. «×» y «÷», nunca «·».
 * Errores: AR6 y AR7 (documentados), AR8, AR9, AR10 (hipótesis) y MP-* (hipótesis de esta unidad), en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Magnitudes proporcionales (3 dic)».
 * Laboratorio: la mesa 3D «Cuatro parejas que cambian juntas» (Mesa 7, 22 dic); las ideas sin mesa aportan su juego.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: reconocer que dos magnitudes son DP porque su cociente no cambia, y que un cargo fijo lo rompe.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla un valor que falta en una DP y el cobro de un caso con cargo fijo.
 *   Orden de atención: 1.º la balanza y su pantalla · 2.º la lectura (soles ÷ kilos) · 3.º los puntos de la gráfica.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿si una sube cuando la otra sube, ya son proporcionales?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-magnitudes';
  // Números con coma decimal; los de cuatro cifras sin espacio (1000, no «1 000»).
  const sinEsp = (v, t) => (Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t);
  const f0 = v => sinEsp(v, Kit.formatear(v, 0));
  const f1 = v => sinEsp(v, Kit.formatear(v, 1));
  const f2 = v => sinEsp(v, Kit.formatear(v, 2));
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Soles: entero sin decimales («S/ 20»), si no, con dos («S/ 10,50»). Espacio duro: «S/» no se separa de su número.
  const solT = v => (entero(v) ? f0(v) : sinEsp(v, Kit.formatear(Math.round(v * 100) / 100, 2).replace(/,(\d)$/, ',$10')));
  const sol = v => `S/ ${solT(v)}`;
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // x, n, a, b, c: lo que se elige o se da primero
  const I = t => ({ v: 'c-i', t: String(t) });   // y, h, T: lo que responde, el segundo dato
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const K = t => ({ v: 'c-h', t: String(t) });   // k, la constante
  const x = O('x'), y = I('y'), Kk = K('k');
  const fr = (p, q) => ({ frac: [p, q] });
  const mcd = (p, q) => (q ? mcd(q, p % q) : Math.abs(p));
  const mcm = (p, q) => p / mcd(p, q) * q;
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(z => z._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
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
      if (o.respuesta[0] && o.respuesta[0].negrita !== letra) throw new Error(`ejemplo «${o.titulo}»: la respuesta no dice la letra ${letra}`);
    }
    return z;
  }
  // Opciones: la correcta y los errores que dan un valor distinto y posible. Cada distractor guarda su valor (_v) para la
  // prueba que rehace la cuenta del error.
  function opciones(correcta, distractores, fmt, max = 4, o = {}) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }];
    for (const z of distractores) {
      if (!z || !Number.isFinite(z.valor) || z.valor <= 0 || (o.enteros && !entero(z.valor)) || vistos.has(fmt(z.valor)) || ops.length >= max) continue;
      if (Math.abs(z.valor - correcta) < 0.02 * Math.abs(correcta)) continue;   // ningún distractor a menos del 2 % (lección 15)
      vistos.add(fmt(z.valor)); ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor });
    }
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let c, o;
    for (let i = 0; i < 300; i++) { c = caso(); o = ops(c); if (o.length >= min) return { c, ops: o }; }
    return { c, ops: o };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);
  const SING = { horas: 'hora', galones: 'galón', copias: 'copia', panes: 'pan', días: 'día', obreros: 'obrero', personas: 'persona', sacos: 'saco', minutos: 'minuto', cuotas: 'cuota', galletas: 'galleta' };
  const cant = (n, u) => `${f2(n)} ${n === 1 && SING[u] ? SING[u] : u}`;

  // ====================================================================================================================
  // ---------- Idea 1: magnitudes directamente proporcionales ----------
  // Objeto de la primera pantalla: la balanza del mercado que pesa papas y cobra (arit-magnitudes, escenas «balanza» y
  // «grafica»). Cambia: los kilos. · Permanece: S/ 3 el kilo. · Progresa: los soles y el punto de la gráfica. · Se
  // reserva: el cargo fijo (Predice). · Debe verse: soles ÷ kilos da siempre 3 y los puntos caen en una recta que sale de 0.
  const PRECIO = 3, KGS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6];
  const D_DP = 'y es directamente proporcional (DP) a x: y ÷ x es siempre el mismo número, k.';
  const D_AFIN = 'Con un cargo fijo: total = cargo fijo + (lo que cuesta cada unidad) × unidades.';
  const balanzaFig = (kg, o = {}) => fig({ escenas: [
    { escena: 'balanza', kg, pantalla: [{ t: `${f1(kg)} kg`, papel: 'dato' }, { t: o.soles === '?' ? 'S/ ?' : sol(PRECIO * kg), papel: 'factor' }], pie: o.pie },
    o.grafica === false ? null : { escena: 'grafica', alto: 84, x: { max: 6, nombre: 'kilos', color: 'o' }, y: { max: 18, nombre: 'soles', color: 'i' },
      puntos: KGS.map(v => ({ x: v, y: PRECIO * v, hueco: v !== kg, papel: v === kg ? 'factor' : 'tenue' })) },
  ].filter(Boolean) });
  // Contextos de «el valor que falta» (DP): precio por unidad k; x1 y x2 con factor no entero.
  const CTX_DP = {
    tela: { u: 'm', cosa: 'de tela', ks: [4, 5, 6, 8], x1s: [2, 3, 4, 5], x2s: [3, 5, 6, 7, 9, 10, 15], frase: (a, b) => `${a} m de tela cuestan ${b}.`, pide: c => `¿Cuánto cuestan ${c} m de la misma tela?`, uno: 'un metro', mas: 'metros de tela' },
    fotocopias: { u: 'copias', cosa: 'fotocopias', ks: [0.1, 0.2], x1s: [20, 30, 40, 50], x2s: [25, 35, 45, 70, 90, 120], frase: (a, b) => `${a} fotocopias cuestan ${b}.`, pide: c => `¿Cuánto cuestan ${c} fotocopias iguales?`, uno: 'una copia', mas: 'fotocopias' },
    gasolina: { u: 'galones', cosa: 'de gasolina', ks: [15, 16, 17], x1s: [2, 4, 5], x2s: [3, 6, 7, 8, 9, 10], frase: (a, b) => `${a} galones de gasolina cuestan ${b}.`, pide: c => `Al mismo precio, ¿cuánto cuestan ${c} galones?`, uno: 'un galón', mas: 'galones de gasolina' },
    arroz: { u: 'kg', cosa: 'de arroz', ks: [4, 5, 6], x1s: [2, 3, 4, 5], x2s: [3, 5, 6, 7, 9, 10], frase: (a, b) => `${a} kg de arroz cuestan ${b}.`, pide: c => `Al mismo precio, ¿cuánto cuestan ${c} kg?`, uno: 'un kilo', mas: 'kilos de arroz' },
    pan: { u: 'panes', cosa: 'panes', ks: [0.2, 0.25, 0.4, 0.5], x1s: [8, 12, 16, 20], x2s: [10, 14, 18, 30, 36], frase: (a, b) => `${a} panes cuestan ${b}.`, pide: c => `¿Cuánto cuestan ${c} panes iguales?`, uno: 'un pan', mas: 'panes' },
  };
  function casoDP(r, ids, idea = 'directa') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_DP[id], k = r.elegir(cx.ks), x1 = r.elegir(cx.x1s), x2 = r.elegir(cx.x2s);
      if (x2 === x1 || entero(x2 / x1) || entero(x1 / x2) || usado(idea, `dp|${id}|${x1}|${x2}`)) continue;
      const y1 = Math.round(k * x1 * 100) / 100, y2 = Math.round(k * x2 * 100) / 100;
      return { id, cx, k, x1, x2, y1, y2 };
    }
    throw new Error('casoDP');
  }
  const enunDP = q => `${q.cx.frase(q.x1, sol(q.y1))} ${q.cx.pide(q.x2)}`;
  function opcionesDP(q) {
    return opciones(q.y2, [
      { id: 'adi', valor: q.y1 + (q.x2 - q.x1), error: 'AR6', siFuera: v => `Ver que hay ${cant(Math.abs(q.x2 - q.x1), q.cx.u)} ${q.x2 > q.x1 ? 'más' : 'menos'} está bien, pero ${q.x2 > q.x1 ? 'sumarlos' : 'restarlos'} a los soles da ${v}: conserva la resta, no el cociente.` },
      { id: 'mult', valor: q.y1 * q.x2, error: 'MP-REGLA', siFuera: v => `Multiplicar por ${q.x2} está bien, pero ${solT(q.y1)} es lo que cuestan ${cant(q.x1, q.cx.u)}, no ${q.cx.uno}: ${solT(q.y1)} × ${q.x2} da ${v}. Falta dividir entre ${q.x1}.` },
      { id: 'inv', valor: q.y1 * q.x1 / q.x2, error: 'AR8', siFuera: v => `Usar los tres datos está bien, pero ${solT(q.y1)} × ${q.x1} ÷ ${q.x2} da ${v}: eso trata la relación como inversa. Más ${q.cx.mas} cuestan más.` },
      { id: 'uno', valor: q.k, error: 'MP-UNO', siFuera: v => `Dividir ${solT(q.y1)} entre ${q.x1} está bien: ${v} es lo que cuesta ${q.cx.uno}. Falta multiplicarlo por ${q.x2}.` },
    ], sol, 4);
  }
  // La tabla de una DP: x1 → y1, x2 → m, n → y3. Se pide m + n.
  function casoTablaDP(r, idea = 'directa') {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([1.5, 2, 2.5, 3, 4, 5]), x1 = r.ent(2, 9), x2 = r.ent(3, 14), n = r.ent(4, 16);
      const y1 = k * x1, m = k * x2, y3 = k * n;
      if (new Set([x1, x2, n]).size < 3 || !entero(y1) || !entero(m) || !entero(y3) || usado(idea, `tabla|${x1}|${x2}|${n}|${k}`)) continue;
      return { k, x1, x2, n, y1, m, y3, suma: m + n };
    }
    throw new Error('casoTablaDP');
  }
  const enunTablaDP = q => ['y es DP a x. Cuando x = ', O(q.x1), ', y = ', I(q.y1), '; cuando x = ', O(q.x2), ', y = m; cuando x = n, y = ', I(q.y3), '. ¿Cuánto vale m + n?'];
  const tablaDPfig = q => fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [[String(q.x1), String(q.y1)], [String(q.x2), 'm'], ['n', String(q.y3)]] });
  function opcionesTablaDP(q) {
    const mi = q.x1 * q.y1 / q.x2, ni = q.x1 * q.y1 / q.y3, ma = q.y1 + (q.x2 - q.x1), na = q.x1 + (q.y3 - q.y1);
    return opciones(q.suma, [
      { id: 'inv', valor: mi + ni, error: 'AR8', siFuera: v => `Usar x = ${q.x1} e y = ${q.y1} está bien, pero con el producto fijo m = ${f2(mi)} y n = ${f2(ni)}: suman ${v}. En una DP lo fijo es el cociente.` },
      { id: 'adi', valor: ma + na, error: 'AR6', siFuera: v => `Comparar con la primera fila está bien, pero sumando la misma diferencia salen m = ${f2(ma)} y n = ${f2(na)}: suman ${v}. Lo fijo es y ÷ x = ${f2(q.k)}.` },
      { id: 'solo', valor: q.m, error: 'AT-CUAL', siFuera: v => `m = ${v} está bien hallado, pero piden m + n: falta sumar n = ${f0(q.n)}.` },
      { id: 'nmal', valor: q.m + q.y3 * q.k, error: 'MP-UNO', siFuera: v => `m = ${f0(q.m)} está bien, pero n se halla dividiendo ${q.y3} entre ${f2(q.k)}, no multiplicando: así suman ${v}.` },
    ], f2, 4);
  }
  // Cargo fijo: un servicio cobra un fijo F más p por unidad. Se dan dos cobros y se pide un tercero.
  const CTX_AF = {
    flete: { u: 'km', Fs: [20, 30, 40], ps: [3, 4, 5], xs: [5, 10, 15, 20, 25, 30], quien: 'Un flete cobra', cuanto: c => `¿cuánto cobrará por ${c} km?`, por: c => `por ${c} km` },
    plomero: { u: 'horas', Fs: [20, 30, 40], ps: [15, 20, 25], xs: [1, 2, 3, 4, 5, 6], quien: 'Un gasfitero cobra', cuanto: c => `¿cuánto cobrará por ${cant(c, 'horas')}?`, por: c => `por ${c} ${plural(c, 'hora', 'horas')}` },
    bicicleta: { u: 'horas', Fs: [2, 4, 5], ps: [3, 4, 5], xs: [1, 2, 3, 4, 5, 6, 8], quien: 'Un alquiler de bicicletas cobra', cuanto: c => `¿cuánto cobrará por ${cant(c, 'horas')}?`, por: c => `por ${c} ${plural(c, 'hora', 'horas')}` },
    lavanderia: { u: 'kg', Fs: [3, 5, 6], ps: [4, 5, 6], xs: [2, 3, 4, 5, 6, 8, 10], quien: 'Una lavandería cobra', cuanto: c => `¿cuánto cobrará por ${c} kg?`, por: c => `por ${c} kg` },
  };
  function casoAfin(r, ids, idea = 'directa') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_AF[id], F0 = r.elegir(cx.Fs), p = r.elegir(cx.ps);
      const xs = cx.xs.slice(); for (let j = xs.length - 1; j > 0; j--) { const t = Math.floor(r() * (j + 1)); [xs[j], xs[t]] = [xs[t], xs[j]]; }
      const [a1, a2, a3] = [Math.min(xs[0], xs[1]), Math.max(xs[0], xs[1]), xs[2]];
      if (a3 === a1 || a3 === a2 || usado(idea, `afin|${id}|${F0}|${p}|${a1}|${a2}|${a3}`)) continue;
      return { id, cx, F: F0, p, x1: a1, x2: a2, x3: a3, y1: F0 + p * a1, y2: F0 + p * a2, y3: F0 + p * a3 };
    }
    throw new Error('casoAfin');
  }
  const enunAfin = q => `${q.cx.quien} un cargo fijo más un monto ${q.cx.u === 'km' ? 'por cada km' : q.cx.u === 'kg' ? 'por cada kilo' : 'por cada hora'}. Cobró ${sol(q.y1)} ${q.cx.por(q.x1)} y ${sol(q.y2)} ${q.cx.por(q.x2)}. Con el mismo cobro, ${q.cx.cuanto(q.x3)}`;
  function opcionesAfin(q) {
    return opciones(q.y3, [
      { id: 'dp1', valor: q.y1 / q.x1 * q.x3, error: 'MP-AFIN', siFuera: v => `Usar un cobro conocido está bien, pero ${solT(q.y1)} ÷ ${q.x1} × ${q.x3} da ${v}: trata el cobro como DP y el cargo fijo no se repite.` },
      { id: 'dp2', valor: q.y2 / q.x2 * q.x3, error: 'MP-AFIN', siFuera: v => `Partir del segundo cobro está bien, pero ${solT(q.y2)} ÷ ${q.x2} × ${q.x3} da ${v}: el cobro no es DP, porque el cargo fijo se cobra una sola vez.` },
      { id: 'sinF', valor: q.p * q.x3, error: 'MP-FIJO', siFuera: v => `Hallar ${solT(q.p)} por cada ${q.cx.u === 'horas' ? 'hora' : q.cx.u === 'kg' ? 'kilo' : 'km'} está bien, pero ${solT(q.p)} × ${q.x3} da ${v}: falta sumar el cargo fijo de ${sol(q.F)}.` },
      { id: 'fijo1', valor: q.y1 + q.p * q.x3, error: 'MP-FIJO', siFuera: v => `${sol(q.p)} por unidad está bien, pero ${sol(q.y1)} no es el cargo fijo: sumarlo a ${solT(q.p)} × ${q.x3} da ${v}.` },
    ], sol, 4);
  }
  function solucionAfin(q) {
    return [
      { texto: `De ${q.x1} a ${cant(q.x2, q.cx.u)}, el cobro sube ${sol(q.y2 - q.y1)}: cada unidad cuesta ${sol(q.p)}.`, ecuacion: [`(${solT(q.y2)} − ${solT(q.y1)}) ÷ (${q.x2} − ${q.x1}) = ${solT(q.p)}`] },
      { texto: 'El cargo fijo es lo que queda del primer cobro.', ecuacion: [`${solT(q.y1)} − ${solT(q.p)} × ${q.x1} = ${solT(q.F)}`] },
      { texto: `Con ${cant(q.x3, q.cx.u)}:`, ecuacion: [`${solT(q.F)} + ${solT(q.p)} × ${q.x3} = `, F(sol(q.y3))] },
    ];
  }

  const directa = {
    id: 'directa',
    titulo: 'Magnitudes directamente proporcionales',
    pregunta: '¿Cuándo, al duplicar una cantidad, se duplica la otra?',
    temas: ['Magnitudes directa e inversamente proporcionales', 'Gráficas de proporcionalidad'],
    pieza: PZ,
    aprendizaje: 'Dos magnitudes son DP si su cociente no cambia; su gráfica es una recta por el origen. Con un cargo fijo no lo son.',
    actividad: 'Pesar papas en la balanza del mercado y ver cuánto se paga.',
    // Lee: la balanza, qué es una magnitud y qué mirar. No dice nada de cargos fijos (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La balanza del mercado', texto: 'En el mercado, la papa se vende por kilo. La balanza pesa la papa y su pantalla marca dos números: los kilos que pusiste y los soles que vas a pagar.',
          pieza: PZ, dibujo: balanzaFig(2, { grafica: false }) },
        { titulo: 'Magnitudes que cambian juntas', texto: 'Los kilos y los soles son magnitudes: cosas que se miden o se cuentan y que pueden cambiar. En la balanza cambian juntas: si pones más papa, pagas más.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los kilos y divide los soles entre los kilos. Mira si ese número cambia o se queda quieto, y mira dónde caen los puntos de la gráfica.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La balanza del mercado cobra la papa a S/ 3 el kilo. Pon distintas cantidades y compara kilos con soles.',
      mision: {
        texto: 'Pon papas hasta que la balanza cobre S/ 10,50.',
        logrado: v => Math.abs(v.kg - 3.5) < 1e-9,
        bien: ['Listo: 3,5 kg por S/ 10,50. Divide: otra vez sale S/ 3 por kilo.'],
        pista: 'Cada kilo cuesta S/ 3: busca cuántos kilos dan S/ 10,50.',
      },
      voz: 'Divide soles entre kilos. ¿Cambia el número?',
      leyenda: [
        { s: O('kg'), t: 'los kilos de papa en el plato' },
        { s: I('S/'), t: 'los soles que se pagan' },
        { s: K('3'), t: 'soles por kilo: el precio' },
      ],
      controles: [
        { id: 'kg', etiqueta: 'Kilos de papa', color: 'c-o', min: 0.5, max: 6, paso: 0.5, inicio: 2, unidad: 'kg', decimales: 1 },
      ],
      dibujo: v => balanzaFig(v.kg),
      lectura: v => [I(sol(PRECIO * v.kg)), ' ÷ ', O(`${f1(v.kg)} kg`), ' = ', K(sol(PRECIO)), ' por kilo'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un taxi cobró S/ 8 por una carrera de 2 km y S/ 12 por una de 4 km. Si cobra siempre de la misma manera, ¿cuánto cobrará por una carrera de 8 km?',
      datos: ['Carrera de 2 km: S/ 8.', 'Carrera de 4 km: S/ 12.'],
      voz: 'Ojo: no todo lo que sube junto es DP. Divide cada cobro entre sus km.',
      opciones: [
        { id: 'c', texto: 'S/ 20', correcta: true },
        { id: 'dobla', texto: 'S/ 24', error: 'AR7', siFuera: 'Ver que 8 km es el doble de 4 km está bien, pero el doble de S/ 12 es S/ 24 solo si el cobro fuera DP. De 2 a 4 km los km se duplicaron y el cobro no.' },
        { id: 'tres', texto: 'S/ 32', error: 'AR7', siFuera: 'Sacar S/ 8 ÷ 2 = S/ 4 por km está bien pensado, pero 4 × 8 da S/ 32 y con 4 km daría S/ 16: el taxi cobró S/ 12. No son S/ 4 por km.' },
        { id: 'suma', texto: 'S/ 16', error: 'AR6', siFuera: 'Ver que de 2 a 4 km subió S/ 4 está bien, pero de 4 a 8 km hay 4 km más, no 2: sumar solo S/ 4 da S/ 16. Cada 2 km suben S/ 4.' },
      ],
      dibujo: fig({ escena: 'tabla', icono: 'taxi', columnas: [{ t: 'km', papel: 'dato' }, { t: 'cobro (S/)', papel: 'factor' }], filas: [['2', '8'], ['4', '12'], ['8', '?']] }),
      revelar: fig({ escena: 'tabla', icono: 'taxi', columnas: [{ t: 'km', papel: 'dato' }, { t: 'cobro (S/)', papel: 'factor' }], filas: [['2', '8'], ['4', '12'], ['8', { t: '20', papel: 'seguro' }]], nota: [{ t: 'Fijo S/ 4 y S/ 2 por km: 4 + 2 × 8 = 20', papel: 'seguro' }] }),
      coincide: 'Coincide: cada km cuesta S/ 2 y hay S/ 4 fijos. Con 8 km, 4 + 2 × 8 = 20.',
      noCoincide: 'Revisemos: divide cada cobro entre sus km. ¿Sale el mismo número?',
    },
    mira: {
      haz: ['Busca el cargo fijo', 'Cobra solo los kilómetros', 'Mira la gráfica'],
      pieza: PZ,
      datos: { escenas: [
        { escena: 'tabla', icono: 'taxi', columnas: [{ t: 'km', papel: 'dato' }, { t: 'cobro (S/)', papel: 'factor' }], filas: [['2', '8'], ['4', '12'], { celdas: ['8', { t: '20', papel: 'seguro' }], desde: 2 }] },
        { escena: 'grafica', alto: 84, x: { max: 8, nombre: 'km', color: 'o' }, y: { max: 20, nombre: 'S/', color: 'i' },
          lineas: [{ puntos: [[0, 4], [8, 20]], papel: 'factor', desde: 3 }, { puntos: [[0, 0], [8, 16]], discontinua: true, desde: 3 }],
          puntos: [{ x: 2, y: 8, papel: 'factor' }, { x: 4, y: 12, papel: 'factor' }, { x: 8, y: 20, papel: 'seguro', desde: 2 }] },
      ] },
      voz: 'Primero el cociente; después, lo que sobra.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Divide cada cobro entre sus kilómetros. Los cocientes no son iguales: el cobro del taxi y los kilómetros no son directamente proporcionales.', ecuacion: [fr(I('8'), O('2')), ' = 4', SEP, fr(I('12'), O('4')), ' = 3'] },
        { estado: { corte: 1 }, texto: 'De 2 a 4 km, el cobro sube S/ 4: cada kilómetro cuesta S/ 2. Los 2 primeros km costaron S/ 4, y lo que sobra de los S/ 8 es un cargo fijo.', ecuacion: ['8 − 2 × 2 = 4'] },
        { estado: { corte: 2 }, texto: 'La parte que cambia sí es directamente proporcional: S/ 2 por km. Con 8 km se paga el cargo fijo más 8 veces 2.', ecuacion: ['4 + 2 × 8 = ', F('20')] },
        { estado: { corte: 3 }, texto: 'En la gráfica, el cobro es una recta que empieza en 4, no en 0. La punteada es solo lo que cuestan los km: sale del origen, como la balanza.' },
      ],
    },
    regla: {
      texto: 'Dos magnitudes x e y son directamente proporcionales (DP) si y ÷ x da siempre el mismo número, k: la constante de proporcionalidad. Si x se multiplica por un número, y se multiplica por el mismo. Su gráfica es una recta que pasa por el origen. Con un cargo fijo, el total no es DP; la parte que cambia, sí.',
      ecuacion: [fr(y, x), ' = ', Kk, SEP, fr(I('10,50'), O('3,5')), ' = ', K('3')],
      condicion: 'el cociente sale igual en todos los pares, no solo en uno, y con 0 de x hay 0 de y. Si hay un cargo fijo, primero se resta, y la regla vale para lo que queda.',
      voz: 'Lo que no cambia es el cociente.',
      dibujo: fig({ escenas: [
        { escena: 'balanza', kg: 3.5, pantalla: [{ t: '3,5 kg', papel: 'dato' }, { t: 'S/ 10,50', papel: 'factor' }] },
        { escena: 'grafica', alto: 84, x: { max: 6, nombre: 'kilos', color: 'o' }, y: { max: 18, nombre: 'soles', color: 'i' },
          lineas: [{ puntos: [[0, 0], [6, 18]], papel: 'factor' }], puntos: [{ x: 3.5, y: 10.5, papel: 'factor', rotulo: '(3,5; 10,50)', abajo: true }] },
      ] }),
    },
    // En el mundo (docs/teoria.md, 4k): cada moneda de S/ 1 pesa 7,32 g (BCRP), así que el peso de un montón es DP a
    // cuántas son; dentro de una bolsa, el peso de la bolsa es un peso fijo. Sin los números de la Predice (taxi).
    mundo: {
      hecho: 'Cada moneda de un sol pesa 7,32 gramos',
      parrafos: [
        'El Banco Central de Reserva del Perú fija las medidas de cada moneda que hace acuñar. La de un sol pesa 7,32 gramos, y todas las que salen de la fábrica pesan casi lo mismo.',
        ['Por eso el peso de un montón de monedas de un sol es directamente proporcional a cuántas monedas tiene, y una balanza sirve para contarlas sin tocarlas:',
          { linea: ['732 g ÷ 7,32 g = 100'] },
          'Si se pesan dentro de una bolsa, primero hay que restar lo que pesa la bolsa vacía, porque ese peso no cambia con las monedas.'],
      ],
      pregunta: {
        texto: 'Una bolsa con monedas de un sol pesa 383 g, y la bolsa vacía pesa 17 g. ¿Cuántas monedas hay?',
        opciones: [
          { id: 'c', texto: '50 monedas', correcta: true },
          { id: 'bolsa', texto: 'Unas 52 monedas', error: 'MP-AFIN', siFuera: 'Dividir entre 7,32 g está bien, pero 383 g incluye la bolsa: 383 ÷ 7,32 da unas 52. El peso de la bolsa es fijo y se resta antes.' },
          { id: 'gramos', texto: '366 monedas', error: 'MP-UNO', siFuera: 'Restar la bolsa está bien: quedan 366 g de monedas. Pero cada moneda pesa 7,32 g, no 1 g: falta dividir.' },
        ],
        porque: '383 − 17 = 366 g de monedas, y 366 ÷ 7,32 = 50. El peso de las monedas solas es DP a cuántas son; el de la bolsa no cambia.',
      },
      // Búsqueda web (3 dic): las fichas del BCRP de las monedas de S/ 1 en alpaca (Caral 2014, Vicús 2015 y 2025) dicen
      // «peso 7,32 g, diámetro 25,50 mm». No pude abrir bcrp.gob.pe desde la sesión: el dato viene de los resultados.
      fuente: 'BCRP, fichas técnicas de las monedas de S/ 1 en alpaca: peso 7,32 g, diámetro 25,50 mm.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoAfin(r, ['bicicleta', 'lavanderia']);
          return {
            enunciado: enunAfin(q),
            datos: [D_AFIN],
            pasos: [
              { tipo: 'pide', texto: `Piden el cobro por ${cant(q.x3, q.cx.u)}.` },
              { tipo: 'datos', texto: `Dos cobros: ${sol(q.y1)} ${q.cx.por(q.x1)} y ${sol(q.y2)} ${q.cx.por(q.x2)}. Hay un cargo fijo, así que el cobro no es DP.` },
              { tipo: 'regla', texto: `Lo que sube entre los dos cobros sale solo de ${q.cx.u === 'horas' ? 'las horas' : q.cx.u === 'kg' ? 'los kilos' : 'los km'} de más: esa parte sí es DP. Lo que queda es el cargo fijo.` },
              { tipo: 'cuentas', texto: 'Primero lo que cuesta cada unidad, después el fijo y al final el cobro pedido.', ecuacion: [`${solT(q.y2 - q.y1)} ÷ ${q.x2 - q.x1} = ${solT(q.p)}`, SEP, `${solT(q.y1)} − ${solT(q.p)} × ${q.x1} = ${solT(q.F)}`, SEP, `${solT(q.F)} + ${solT(q.p)} × ${q.x3} = `, F(sol(q.y3))] },
              { tipo: 'sentido', texto: `Comprueba con el segundo cobro: ${solT(q.F)} + ${solT(q.p)} × ${q.x2} = ${solT(q.y2)}. Cuadra.` },
            ],
            respuesta: [F(sol(q.y3))],
          };
        }
        if (tipo === 2) {
          const q = casoTablaDP(r);
          return {
            enunciado: enunTablaDP(q),
            datos: [D_DP],
            dibujo: tablaDPfig(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden m + n: los dos valores que faltan en la tabla, sumados.' },
              { tipo: 'datos', texto: ['La primera fila está completa: x = ', O(q.x1), ' e y = ', I(q.y1), '.'] },
              { tipo: 'regla', texto: 'En una DP, y ÷ x es siempre k. Con la fila completa se halla k.', ecuacion: [Kk, ` = ${q.y1} ÷ ${q.x1} = `, K(f2(q.k))] },
              { tipo: 'cuentas', texto: 'm es y cuando x vale lo dado: se multiplica por k. n es x cuando y vale lo dado: se divide entre k.', ecuacion: [`m = ${f2(q.k)} × ${q.x2} = ${f0(q.m)}`, SEP, `n = ${q.y3} ÷ ${f2(q.k)} = ${f0(q.n)}`, SEP, `m + n = `, F(f0(q.suma))] },
              { tipo: 'sentido', texto: `Comprueba: ${f0(q.m)} ÷ ${q.x2} y ${q.y3} ÷ ${f0(q.n)} dan ${f2(q.k)}, igual que la primera fila.` },
            ],
            respuesta: ['m + n = ', F(f0(q.suma))],
          };
        }
        const q = casoDP(r, ['tela', 'pan']);
        return {
          enunciado: enunDP(q),
          datos: [D_DP],
          pasos: [
            { tipo: 'pide', texto: `Piden cuánto cuestan ${cant(q.x2, q.cx.u)}.` },
            { tipo: 'datos', texto: `${cant(q.x1, q.cx.u)} cuestan ${sol(q.y1)}, y el precio de cada uno no cambia: el costo es DP a la cantidad.` },
            { tipo: 'regla', texto: `En una DP, costo ÷ cantidad es siempre el mismo número: lo que cuesta ${q.cx.uno}.`, ecuacion: [Kk, ` = ${solT(q.y1)} ÷ ${q.x1} = `, K(solT(q.k))] },
            { tipo: 'cuentas', texto: `Se multiplica ese precio por la nueva cantidad.`, ecuacion: [`${solT(q.k)} × ${q.x2} = `, F(sol(q.y2))] },
            { tipo: 'sentido', texto: `${q.x2 > q.x1 ? 'Hay más' : 'Hay menos'} ${q.cx.mas} que antes y el costo ${q.x2 > q.x1 ? 'subió' : 'bajó'}: tiene sentido en una DP.` },
          ],
          respuesta: [F(sol(q.y2))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el valor que falta (factor no entero) · 1 la tabla de una DP (m + n) · 2 un
    // cobro con cargo fijo, desde dos cobros (San Marcos 2025-I, nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero mira si el cociente es fijo.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoTablaDP(r), opcionesTablaDP);
          return { pregunta: enunTablaDP(q), datos: [D_DP], dibujo: tablaDPfig(q), opciones: ops,
            solucion: { texto: ['Con la fila completa, k = ', I(q.y1), ' ÷ ', O(q.x1), '. m se multiplica por k y n se divide entre k.'], ecuacion: [Kk, ` = ${f2(q.k)}`, SEP, `m = ${f0(q.m)}`, SEP, `n = ${f0(q.n)}`, SEP, 'm + n = ', F(f0(q.suma))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoAfin(r, ['flete', 'plomero']), opcionesAfin);
          const sl = solucionAfin(q);
          return { pregunta: enunAfin(q), datos: [D_AFIN], opciones: ops,
            solucion: { texto: `Lo que sube entre los dos cobros da ${sol(q.p)} por unidad; el cargo fijo es ${sol(q.F)}.`, ecuacion: sl.map(z => z.ecuacion).reduce((a, b) => a.concat([SEP], b)) } };
        }
        const { c: q, ops } = conOpciones(() => casoDP(r, ['gasolina', 'arroz', 'fotocopias']), opcionesDP);
        return { pregunta: enunDP(q), datos: [D_DP], opciones: ops,
          solucion: { texto: `El costo es DP a la cantidad: primero lo que cuesta ${q.cx.uno}, después por ${q.x2}.`, ecuacion: [`${solT(q.y1)} ÷ ${q.x1} = ${solT(q.k)}`, SEP, `${solT(q.k)} × ${q.x2} = `, F(sol(q.y2))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Magnitudes directamente proporcionales» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → S/ 4 · 2 → S/ 24 · 3 → 5 · 4 → 0 · 5 → S/ 14 · 6 → S/ 39 · 7 → S/ 9 · 8 → 35 · 9 → S/ 105 · 10 → 12,5 km ·
  // 11 → S/ 190 (C) · 12 → 39 (A) · 13 → sube S/ 2 por unidad (E) · 14 → S/ 16,50 (B) · 15 → las monedas (D).
  if (8 / 2 !== 20 / 5 || 12 / 3 * 6 !== 24 || 10 / 2 !== 5 || 35 / 10 * 4 !== 14 || 26 / 4 * 6 !== 39 || 27 / 1.5 * 0.5 !== 9 || 14 / 4 * 10 !== 35
    || 30 + 25 * 3 !== 105 || 100 / 8 !== 12.5 || (130 - 70) / 15 !== 4 || 70 - 4 * 10 !== 30 || 30 + 4 * 40 !== 190
    || 15 / 6 * 10 + 35 / (15 / 6) !== 39 || (25 - 5) / 10 !== 2 || 11 / 500 * 750 !== 16.5) throw new Error('ejemplos de la idea 1');
  const EJEMPLOS_DP = [
    ejemplo({ nivel: 1, titulo: 'El cociente que no cambia', caso: 'dp|azucar|2|5',
      enunciado: 'En la bodega, 2 kg de azúcar cuestan S/ 8 y 5 kg cuestan S/ 20. ¿Cuánto cuesta cada kilo?',
      datos: [D_DP],
      solucion: [{ texto: 'Se divide cada costo entre sus kilos: los dos cocientes son iguales.', ecuacion: [fr(I('8'), O('2')), ' = ', fr(I('20'), O('5')), ' = ', F('4')] }],
      respuesta: [F('S/ 4 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'El doble de kilos', caso: 'dp|arroz|3|6',
      enunciado: '3 kg de arroz cuestan S/ 12. Al mismo precio, ¿cuánto cuestan 6 kg?',
      datos: [D_DP],
      solucion: [{ texto: 'Los kilos se multiplican por 2; en una DP, el costo también.', ecuacion: ['12 × 2 = ', F('24')] }],
      respuesta: [F('S/ 24')] }),
    ejemplo({ nivel: 1, titulo: 'La constante de una tabla', caso: 'k|5',
      enunciado: 'En una tabla, cuando x vale 2, 4 y 6, y vale 10, 20 y 30. ¿Cuánto vale k, el cociente y ÷ x?',
      datos: [D_DP], figura: fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [['2', '10'], ['4', '20'], ['6', '30']] }),
      solucion: [{ texto: 'En las tres filas, y ÷ x da lo mismo.', ecuacion: [fr(I('10'), O('2')), ' = ', fr(I('20'), O('4')), ' = ', fr(I('30'), O('6')), ' = ', K('5')] }],
      respuesta: [Kk, ' = ', K('5')] }),
    ejemplo({ nivel: 1, titulo: 'Sin nada, cero', caso: 'cero|18|6',
      enunciado: 'y es DP a x, y y = 18 cuando x = 6. ¿Cuánto vale y cuando x = 0?',
      datos: [D_DP],
      solucion: [{ texto: 'El cociente es 18 ÷ 6 = 3, así que y es siempre 3 veces x. Con x = 0, y también es 0: la recta pasa por el origen.', ecuacion: ['y = 3 × 0 = ', F('0')] }],
      respuesta: ['y = ', F('0')] }),
    ejemplo({ nivel: 1, titulo: 'Menos cuadernos', caso: 'dp|cuadernos|10|4',
      enunciado: '10 cuadernos iguales cuestan S/ 35. ¿Cuánto cuestan 4 de esos cuadernos?',
      datos: [D_DP],
      solucion: [{ texto: 'Un cuaderno cuesta 35 ÷ 10 = 3,50 soles. Por 4 cuadernos:', ecuacion: ['3,50 × 4 = ', F('14')] }],
      respuesta: [F('S/ 14')] }),
    ejemplo({ nivel: 2, titulo: 'Un factor que no es entero', caso: 'dp|tela|4|6',
      enunciado: '4 m de tela cuestan S/ 26. ¿Cuánto cuestan 6 m de la misma tela?',
      datos: [D_DP],
      solucion: [{ texto: 'Un metro cuesta 26 ÷ 4 = 6,50.', ecuacion: [fr(I('26'), O('4')), ' = ', K('6,50')] },
        { texto: 'Por 6 metros:', ecuacion: ['6,50 × 6 = ', F('39')] }],
      respuesta: [F('S/ 39')] }),
    ejemplo({ nivel: 2, titulo: 'Kilos y gramos', caso: 'dp|queso|1,5|500',
      enunciado: '1,5 kg de queso cuestan S/ 27. ¿Cuánto cuestan 500 g del mismo queso?',
      datos: ['1 kg = 1000 g', D_DP],
      solucion: [{ texto: 'Primero en la misma unidad: 500 g = 0,5 kg. Un kilo cuesta 27 ÷ 1,5 = 18.', ecuacion: [fr(I('27'), O('1,5')), ' = ', K('18')] },
        { texto: 'Por medio kilo:', ecuacion: ['18 × 0,5 = ', F('9')] }],
      respuesta: [F('S/ 9')] }),
    ejemplo({ nivel: 2, titulo: 'Completar una fila', caso: 'fila|4|14|10',
      enunciado: 'y es DP a x. Cuando x = 4, y = 14. ¿Cuánto vale y cuando x = 10?',
      datos: [D_DP], figura: fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [['4', '14'], ['10', '?']] }),
      solucion: [{ texto: 'El cociente fijo es 14 ÷ 4 = 3,5.', ecuacion: [Kk, ' = ', fr(I('14'), O('4')), ' = ', K('3,5')] },
        { texto: 'Con x = 10:', ecuacion: ['y = 3,5 × 10 = ', F('35')] }],
      respuesta: ['y = ', F('35')] }),
    ejemplo({ nivel: 2, titulo: 'Cargo fijo y horas', caso: 'afin|plomero|30|25|3',
      enunciado: 'Un gasfitero cobra S/ 30 por ir a la casa y S/ 25 por cada hora de trabajo. ¿Cuánto cobra por 3 horas?',
      datos: [D_AFIN],
      solucion: [{ texto: 'Las horas son DP a su parte del cobro: 3 × 25 = 75. El cargo fijo se suma una sola vez.', ecuacion: ['30 + 25 × 3 = ', F('105')] }],
      respuesta: [F('S/ 105')] }),
    ejemplo({ nivel: 2, titulo: 'Por cada cien kilómetros', caso: 'cien|8',
      enunciado: 'Un auto gasta 8 L de gasolina por cada 100 km. Con el mismo gasto, ¿cuántos kilómetros recorre con 1 L?',
      datos: [D_DP],
      solucion: [{ texto: 'Los km son DP a los litros. Se piden km por litro: los km arriba.', ecuacion: [fr(O('100'), I('8')), ' = ', F('12,5')] }],
      respuesta: [F('12,5 km')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Dos cobros y el tercero', caso: 'afin|flete|30|4|10|25|40',
      enunciado: 'Un flete cobra un cargo fijo más un monto por cada km. Por 10 km cobró S/ 70 y por 25 km, S/ 130. ¿Cuánto cobrará por 40 km?',
      datos: [D_AFIN],
      alternativas: ['S/ 280', 'S/ 208', 'S/ 190', 'S/ 160', 'S/ 230'], correcta: 'S/ 190',
      errores: { 'S/ 280': 70 / 10 * 40, 'S/ 208': 130 / 25 * 40, 'S/ 160': 4 * 40, 'S/ 230': 70 + 4 * 40 },
      solucion: [{ texto: 'De 10 a 25 km, el cobro sube 60 por 15 km: 4 por km. El cargo fijo es lo que sobra del primer cobro.', ecuacion: ['60 ÷ 15 = 4', SEP, '70 − 4 × 10 = 30'] },
        { texto: 'Con 40 km:', ecuacion: ['30 + 4 × 40 = ', F('190')] }],
      explica: '**A** hace 70 ÷ 10 × 40 = 280, como si el cobro fuera DP; **B** hace 130 ÷ 25 × 40 = 208, el mismo error; **D** da 4 × 40 = 160, sin el cargo fijo, y **E** toma S/ 70 como cargo fijo: 70 + 160 = 230.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 190')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que falta en la tabla', caso: 'tabla|6|10|14|2.5',
      enunciado: 'y es DP a x. Cuando x = 6, y = 15; cuando x = 10, y = m; cuando x = n, y = 35. ¿Cuánto vale m + n?',
      datos: [D_DP], figura: fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [['6', '15'], ['10', 'm'], ['n', '35']] }),
      alternativas: ['39', '25', '45', '14', '112,5'], correcta: '39',
      errores: { 25: 15 / 6 * 10, 45: (15 + 4) + (6 + 20), 14: 35 / (15 / 6), '112,5': 25 + 35 * 2.5 },
      solucion: [{ texto: 'El cociente fijo es 15 ÷ 6 = 2,5.', ecuacion: [Kk, ' = ', fr(I('15'), O('6')), ' = ', K('2,5')] },
        { texto: 'm se multiplica por k y n se divide entre k.', ecuacion: ['m = 2,5 × 10 = 25', SEP, 'n = 35 ÷ 2,5 = 14', SEP, 'm + n = ', F('39')] }],
      explica: '**B** da solo m = 25; **C** suma la misma diferencia a cada fila: m = 19 y n = 26 suman 45; **D** da solo n = 14, y **E** multiplica 35 × 2,5 = 87,5 en vez de dividir: 25 + 87,5 = 112,5.',
      respuesta: [{ negrita: 'A' }, ', ', F('39')] }),
    ejemplo({ nivel: 3, titulo: 'Recta que no sale de cero', caso: 'grafica|5|25',
      enunciado: 'La gráfica del costo de un pedido contra la cantidad es una recta que pasa por (0; 5) y (10; 25). ¿Cuál afirmación es verdadera?',
      datos: [D_DP, 'Un punto (x; y): x es la cantidad e y el costo en soles.'],
      figura: fig({ escena: 'grafica', alto: 92, x: { max: 10, nombre: 'cantidad', color: 'o' }, y: { max: 25, nombre: 'costo (S/)', color: 'i' },
        lineas: [{ puntos: [[0, 5], [10, 25]], papel: 'factor' }], puntos: [{ x: 0, y: 5, papel: 'factor' }, { x: 10, y: 25, papel: 'factor' }] }),
      alternativas: ['El costo es DP a la cantidad', 'Con 20 unidades, el costo es S/ 50', 'El cociente costo ÷ cantidad es siempre 2,5', 'Sin unidades, el costo es S/ 0', 'Cada unidad más sube el costo en S/ 2'],
      correcta: 'Cada unidad más sube el costo en S/ 2',
      solucion: [{ texto: 'De 0 a 10 unidades, el costo sube de 5 a 25: son 20 soles en 10 unidades.', ecuacion: ['(25 − 5) ÷ 10 = ', F('2')] },
        { texto: 'La recta empieza en 5, no en 0: hay un cargo fijo de S/ 5 y el costo no es DP a la cantidad.' }],
      explica: '**A** es falsa: la recta no pasa por el origen; **B** dobla S/ 25, pero con 20 unidades son 5 + 2 × 20 = 45; **C** vale solo en el punto (10; 25), y **D** es falsa: con 0 unidades el costo es S/ 5.',
      respuesta: [{ negrita: 'E' }, ', ', F('sube S/ 2 por unidad')] }),
    ejemplo({ nivel: 3, titulo: 'Medio kilo y 750 gramos', caso: 'dp|paria|500|750',
      enunciado: 'Medio kilo de queso paria cuesta S/ 11. ¿Cuánto se paga por 750 g del mismo queso?',
      datos: ['1 kg = 1000 g', D_DP],
      alternativas: ['S/ 22', 'S/ 16,50', 'S/ 7,33', 'S/ 11,25', 'S/ 33'], correcta: 'S/ 16,50',
      errores: { 'S/ 22': 11 * 2, 'S/ 7,33': 11 * 500 / 750, 'S/ 11,25': 11 + 0.25, 'S/ 33': 11 / 250 * 750 },
      solucion: [{ texto: 'En gramos, medio kilo son 500 g. De 500 g a 750 g, el peso se multiplica por 1,5.', ecuacion: [fr(O('750'), O('500')), ' = 1,5'] },
        { texto: 'El costo se multiplica por lo mismo.', ecuacion: ['11 × 1,5 = ', F('16,50')] }],
      explica: '**A** da lo que cuesta un kilo, 11 × 2 = 22; **C** hace 11 × 500 ÷ 750 ≈ 7,33, como si fuera inversa; **D** suma 0,25 a 11, como si los 250 g de más fueran soles: 11,25, y **E** toma medio kilo como 250 g: 11 × 3 = 33.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 16,50')] }),
    ejemplo({ nivel: 3, titulo: 'Cuáles son DP', caso: 'cual|dp',
      enunciado: '¿En cuál de estos casos las dos magnitudes son directamente proporcionales?',
      datos: [D_DP],
      alternativas: ['La edad de una persona y su estatura', 'El cobro de un taxi con cargo fijo y los km', 'El lado de un cuadrado y su superficie', 'El peso de unas monedas iguales y cuántas son', 'El número de pintores y los días que tardan'],
      correcta: 'El peso de unas monedas iguales y cuántas son',
      solucion: [{ texto: 'Si las monedas son iguales, cada una pesa lo mismo: el peso ÷ número de monedas no cambia. Con 0 monedas, el peso es 0.' }],
      explica: '**A**: la estatura crece con la edad, pero no al mismo ritmo y se detiene; **B** tiene cargo fijo; **C**: con el lado doble, la superficie es 4 veces, no el doble, y **E**: más pintores tardan menos días.',
      respuesta: [{ negrita: 'D' }, ', ', F('las monedas iguales')] }),
  ];
  directa.ejemplos = EJEMPLOS_DP;
  juntar('directa', EJEMPLOS_DP, ['dp|tela|4|6', 'dp|arroz|3|6', 'afin|flete|30|4|10|25|40', 'afin|plomero|30|25|1|2|3']);

  // ====================================================================================================================
  // ---------- Idea 2: magnitudes inversamente proporcionales ----------
  // Objeto de la primera pantalla: el tanque de 600 L de la azotea con su caño (arit-magnitudes, «tanque» y «grafica»).
  // Cambia: el caudal. · Permanece: los 600 L. · Progresa: el tiempo y el punto de la gráfica. · Se reserva: cambiar a la
  // vez el tanque y el caudal (Predice). · Debe verse: caudal × tiempo = 600 siempre; la curva baja y no toca los ejes.
  const TANQUE = 600, CAUDALES = [10, 20, 30, 40, 50, 60];
  const D_IP = 'y es inversamente proporcional (IP) a x: x × y es siempre el mismo número, k.';
  const tanqueFig = (q, o = {}) => fig({ escenas: [
    { escena: 'tanque', capacidad: `${TANQUE} L`, lleno: o.lleno === undefined ? 0.55 : o.lleno, caudal: { t: `${q} L/min`, papel: 'dato' }, tiempo: { t: o.t === '?' ? '? min' : `${f0(TANQUE / q)} min`, papel: 'factor' } },
    o.grafica === false ? null : { escena: 'grafica', alto: 84, x: { max: 60, nombre: 'caudal (L/min)', color: 'o' }, y: { max: 60, nombre: 'tiempo (min)', color: 'i' },
      lineas: [{ puntos: [10, 12, 15, 20, 25, 30, 40, 50, 60].map(v => [v, TANQUE / v]), discontinua: true }],
      puntos: CAUDALES.map(v => ({ x: v, y: TANQUE / v, hueco: v !== q, papel: v === q ? 'factor' : 'tenue' })) },
  ].filter(Boolean) });
  // El valor que falta en una IP: x1 × y1 = x2 × y2.
  const CTX_IP = {
    canos: { x1s: [2, 3, 4, 6, 8], x2s: [3, 4, 5, 6, 8, 9, 10, 12], y1s: [6, 8, 9, 10, 12, 15], ux: 'caños', uy: 'horas',
      frase: (a, b) => `${a} caños iguales llenan una cisterna en ${b} horas.`, pide: c => `¿En cuántas horas la llenan ${c} caños iguales?`, fmt: v => `${f2(v)} h` },
    cuotas: { x1s: [100, 120, 150, 200], x2s: [80, 120, 150, 160, 240, 300], y1s: [6, 8, 9, 10, 12, 15, 18], ux: 'soles', uy: 'cuotas',
      frase: (a, b) => `Una deuda se paga en ${b} cuotas mensuales de S/ ${a}.`, pideR: c => `cuántas cuotas hacen falta si cada una es de S/ ${c}`, datosR: (a, b) => `Con cuotas de S/ ${a}, son ${b} cuotas. La deuda es la misma: lo que vale cada cuota y cuántas cuotas son IP.`, pide: c => `¿En cuántas cuotas de S/ ${c} se paga la misma deuda?`, fmt: v => cant(v, 'cuotas') },
    bus: { x1s: [40, 50, 60, 80], x2s: [48, 50, 60, 64, 75, 80, 100], y1s: [3, 4, 5, 6, 8], ux: 'km/h', uy: 'horas',
      frase: (a, b) => `Un bus va a ${a} km/h y tarda ${b} horas en un viaje.`, pide: c => `¿Cuántas horas tarda en el mismo viaje a ${c} km/h?`, fmt: v => `${f2(v)} h` },
    galletas: { x1s: [4, 5, 6, 8], x2s: [3, 5, 6, 10, 12, 15], y1s: [12, 15, 18, 20, 24, 30], ux: 'niños', uy: 'galletas',
      frase: (a, b) => `Unas galletas se reparten entre ${a} niños y a cada uno le tocan ${b}.`, pideR: c => `cuántas galletas le tocan a cada uno si son ${c} niños`, datosR: (a, b) => `Entre ${a} niños, a cada uno le tocan ${b}. Las galletas son las mismas: los niños y lo que le toca a cada uno son IP.`, pide: c => `Si se reparten las mismas galletas entre ${c} niños, ¿cuántas le tocan a cada uno?`, fmt: v => cant(v, 'galletas') },
  };
  function casoIP(r, ids, idea = 'inversa') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_IP[id], x1 = r.elegir(cx.x1s), y1 = r.elegir(cx.y1s), x2 = r.elegir(cx.x2s), y2 = x1 * y1 / x2;
      if (x2 === x1 || !entero(y2) || y2 < 2 || usado(idea, `ip|${id}|${x1}|${y1}|${x2}`)) continue;
      return { id, cx, x1, y1, x2, y2, k: x1 * y1 };
    }
    throw new Error('casoIP');
  }
  const enunIP = q => `${q.cx.frase(q.x1, q.y1)} ${q.cx.pide(q.x2)}`;
  function opcionesIP(q) {
    const adi = q.x2 > q.x1 ? q.y1 - (q.x2 - q.x1) : q.y1 + (q.x1 - q.x2);
    return opciones(q.y2, [
      { id: 'dir', valor: q.y1 * q.x2 / q.x1, error: 'AR8', siFuera: v => `Usar los tres datos está bien, pero ${q.y1} × ${q.x2} ÷ ${q.x1} da ${v}: eso trata la relación como directa. Aquí, si ${q.x2 > q.x1 ? 'sube una, baja la otra' : 'baja una, sube la otra'}.` },
      { id: 'adi', valor: adi, error: 'AR6', siFuera: v => `Ver que ${q.x2 > q.x1 ? 'sube una y baja la otra' : 'baja una y sube la otra'} está bien, pero ${q.x2 > q.x1 ? 'restar' : 'sumar'} la misma diferencia da ${v}: lo fijo es el producto, no la resta.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `${q.x1} × ${q.y1} = ${f0(q.k)} está bien: es lo que no cambia. Falta dividirlo entre ${q.x2}; ${v} no es la respuesta.` },
    ], q.cx.fmt, 4);
  }
  // La tabla de una IP: x1 → y1, x2 → m, n → y3. Se pide m + n.
  function casoTablaIP(r, idea = 'inversa') {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([24, 30, 36, 48, 60, 72, 90, 120]), x1 = r.ent(2, 12), x2 = r.ent(2, 15), n = r.ent(2, 20);
      const y1 = k / x1, m = k / x2, y3 = k / n;
      if (new Set([x1, x2, n]).size < 3 || ![y1, m, y3].every(entero) || usado(idea, `tablaip|${x1}|${x2}|${n}|${k}`)) continue;
      return { k, x1, x2, n, y1, m, y3, suma: m + n };
    }
    throw new Error('casoTablaIP');
  }
  const enunTablaIP = q => ['y es IP a x. Cuando x = ', O(q.x1), ', y = ', I(q.y1), '; cuando x = ', O(q.x2), ', y = m; cuando x = n, y = ', I(q.y3), '. ¿Cuánto vale m + n?'];
  const tablaIPfig = q => fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [[String(q.x1), String(q.y1)], [String(q.x2), 'm'], ['n', String(q.y3)]] });
  function opcionesTablaIP(q) {
    const md = q.y1 * q.x2 / q.x1, nd = q.x1 * q.y3 / q.y1;
    return opciones(q.suma, [
      { id: 'dir', valor: md + nd, error: 'AR8', siFuera: v => `Usar la fila completa está bien, pero con el cociente fijo salen m = ${f2(md)} y n = ${f2(nd)}: suman ${v}. En una IP lo fijo es el producto.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `${q.x1} × ${q.y1} = ${v} está bien: es k. Falta usarlo: m = k ÷ ${q.x2} y n = k ÷ ${q.y3}.` },
      { id: 'solo', valor: q.m, error: 'AT-CUAL', siFuera: v => `m = ${v} está bien hallado, pero piden m + n: falta sumar n = ${f0(q.n)}.` },
      { id: 'solon', valor: q.n, error: 'AT-CUAL', siFuera: v => `n = ${v} está bien hallado, pero piden m + n: falta sumar m = ${f0(q.m)}.` },
    ], f2, 4);
  }
  // Rapidez y tiempo con horas y minutos: el tiempo se pide en minutos.
  const CTX_VT = {
    bus: { quien: 'Un bus', vs: [40, 48, 50, 60, 72, 75, 80, 90, 100] },
    ciclista: { quien: 'Un ciclista', vs: [12, 15, 16, 18, 20, 24, 30] },
    tren: { quien: 'Un tren', vs: [30, 36, 40, 45, 48, 50, 60] },
  };
  function casoVT(r, ids, idea = 'inversa') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_VT[id], v1 = r.elegir(cx.vs), v2 = r.elegir(cx.vs), h = r.ent(1, 4), mi = r.elegir([10, 15, 20, 30, 40, 45, 50]);
      const T1 = 60 * h + mi, T2 = v1 * T1 / v2;
      if (v1 === v2 || !entero(T2) || usado(idea, `vt|${id}|${v1}|${h}|${mi}|${v2}`)) continue;
      return { id, cx, v1, v2, h, mi, T1, T2 };
    }
    throw new Error('casoVT');
  }
  const enunVT = q => `${q.cx.quien} va a ${q.v1} km/h y tarda ${q.h} h ${q.mi} min en un recorrido. ¿Cuántos minutos tarda en el mismo recorrido a ${q.v2} km/h?`;
  function opcionesVT(q) {
    const dec = q.v1 * (q.h + q.mi / 100) * 60 / q.v2;
    return opciones(q.T2, [
      { id: 'dir', valor: q.T1 * q.v2 / q.v1, error: 'AR8', siFuera: v => `Pasar a ${q.T1} min está bien, pero ${q.T1} × ${q.v2} ÷ ${q.v1} da ${v}: más rápido se tarda menos, no más.` },
      { id: 'dec', valor: dec, error: 'MP-UNI', siFuera: v => `La cuenta inversa está bien, pero ${q.h} h ${q.mi} min no son ${q.h},${q.mi} h: una hora tiene 60 minutos. Así da ${v}.` },
      { id: 'horas', valor: q.T2 / 60, error: 'MP-UNI', siFuera: v => `La cuenta está bien, pero ${v} es el tiempo en horas; piden minutos.` },
      { id: 'igual', valor: q.T1, error: 'MP-FIJ', siFuera: v => `${v} es el tiempo a ${q.v1} km/h. A otra rapidez, el mismo recorrido tarda otro tiempo.` },
    ], v => `${f2(v)} min`, 4);
  }

  const inversa = {
    id: 'inversa',
    titulo: 'Magnitudes inversamente proporcionales',
    pregunta: '¿Cuándo, al duplicar una cantidad, la otra queda en la mitad?',
    temas: ['Magnitudes directa e inversamente proporcionales', 'Gráficas de proporcionalidad', 'Regla de tres simple y compuesta'],
    pieza: PZ,
    aprendizaje: 'Dos magnitudes son IP si su producto no cambia: el doble de una, la mitad de la otra. Bajar mientras la otra sube no basta.',
    actividad: 'Llenar el tanque de la azotea con caños que echan más o menos agua.',
    // Lee: el tanque, el caudal y qué mirar. No dice qué pasa si cambian a la vez el tanque y el caudal (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El tanque de la azotea', texto: 'En muchas casas, el agua sube a un tanque en la azotea. Este tanque tiene 600 litros y un caño lo llena, siempre al mismo ritmo.',
          pieza: PZ, dibujo: tanqueFig(20, { grafica: false }) },
        { titulo: 'El caudal', texto: 'El caudal es cuántos litros echa el caño en un minuto: 20 L/min quiere decir 20 litros cada minuto. El tiempo es cuántos minutos tarda el tanque en llenarse.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el caudal y mira el tiempo. Multiplica los dos números y compara el resultado con los litros del tanque.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El tanque de 600 L de la azotea se llena con un caño. Elige cuántos litros echa por minuto y mira cuánto tarda.',
      mision: {
        texto: 'Elige el caudal con el que el tanque se llena en 20 minutos.',
        logrado: v => v.q === 30,
        bien: ['Listo: 30 L/min por 20 minutos llenan los 600 L del tanque.'],
        pista: 'Busca qué caudal, multiplicado por 20 minutos, da los 600 litros.',
      },
      voz: 'Multiplica caudal por tiempo. ¿Cambia el número?',
      leyenda: [
        { s: O('L/min'), t: 'el caudal: litros por minuto' },
        { s: I('min'), t: 'el tiempo hasta llenar el tanque' },
        { s: K('600 L'), t: 'lo que cabe en el tanque' },
      ],
      controles: [
        { id: 'q', etiqueta: 'Caudal del caño', color: 'c-o', min: 10, max: 60, paso: 10, inicio: 10, unidad: 'L/min', decimales: 0 },
      ],
      dibujo: v => tanqueFig(v.q),
      lectura: v => [O(`${v.q} L/min`), ' × ', I(`${f0(TANQUE / v.q)} min`), ' = ', K(`${TANQUE} L`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un caño llena un tanque de 600 L en 40 minutos. Otro caño echa el doble de agua por minuto y llena un tanque de 1200 L. ¿Cuántos minutos tarda?',
      datos: ['Cada caño echa siempre la misma cantidad de agua por minuto.'],
      voz: 'Cambian dos cosas a la vez. Mira las dos.',
      opciones: [
        { id: 'c', texto: '40 minutos', correcta: true },
        { id: 'caudal', texto: '20 minutos', error: 'MP-FIJ', siFuera: 'Con el doble de caudal, el tiempo baja a la mitad: 20 minutos, si el tanque fuera el mismo. Pero el tanque también es el doble.' },
        { id: 'tanque', texto: '80 minutos', error: 'MP-FIJ', siFuera: 'Con el doble de litros, el tiempo sube al doble: 80 minutos, si el caño fuera el mismo. Pero este caño echa el doble.' },
        { id: 'directa', texto: '160 minutos', error: 'AR8', siFuera: 'El tanque doble sí duplica el tiempo, pero el caudal doble no: lo reduce a la mitad. Duplicar dos veces da 160 minutos.' },
      ],
      dibujo: fig({ escena: 'tabla', columnas: [{ t: 'tanque' }, { t: 'caudal', papel: 'dato' }, { t: 'tiempo', papel: 'factor' }], filas: [['600 L', 'el de antes', '40 min'], ['1200 L', 'el doble', '?']] }),
      revelar: fig({ escena: 'tabla', columnas: [{ t: 'tanque' }, { t: 'caudal', papel: 'dato' }, { t: 'tiempo', papel: 'factor' }], filas: [['600 L', '15 L/min', '40 min'], ['1200 L', '30 L/min', { t: '40 min', papel: 'seguro' }]], nota: [{ t: '1200 ÷ 30 = 40', papel: 'seguro' }] }),
      coincide: 'Coincide: el doble de litros con el doble de caudal tarda lo mismo, 40 minutos.',
      noCoincide: 'Revisemos: ¿cuántos litros por minuto echa el primer caño?',
    },
    mira: {
      haz: ['Compara los dos tanques', 'Abre más el caño', 'Mira la gráfica', 'Mide lo que falta llenar'],
      pieza: PZ,
      datos: { escenas: [
        { escena: 'tabla', columnas: [{ t: 'tanque' }, { t: 'caudal', papel: 'dato' }, { t: 'tiempo', papel: 'factor' }],
          filas: [['600 L', '15 L/min', '40 min'], { celdas: ['1200 L', '30 L/min', { t: '40 min', papel: 'seguro' }], desde: 1 }, { celdas: ['600 L', '30 L/min', '20 min'], desde: 2 }] },
        { escena: 'grafica', alto: 84, x: { max: 60, nombre: 'caudal (L/min)', color: 'o' }, y: { max: 60, nombre: 'tiempo (min)', color: 'i' },
          lineas: [{ puntos: [10, 12, 15, 20, 25, 30, 40, 50, 60].map(v => [v, TANQUE / v]), papel: 'factor', desde: 3 }],
          puntos: [{ x: 15, y: 40, papel: 'factor', desde: 3 }, { x: 30, y: 20, papel: 'factor', desde: 3 }] },
      ] },
      voz: 'Mira qué se multiplica y qué queda fijo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El primer caño echa 600 litros en 40 minutos: 15 litros por minuto. El segundo echa el doble: 30 litros por minuto.', ecuacion: ['600 ÷ 40 = 15', SEP, '2 × 15 = 30'] },
        { estado: { corte: 1 }, texto: 'El tanque grande tiene el doble de litros, pero entra el doble cada minuto: tarda lo mismo.', ecuacion: ['1200 ÷ 30 = ', F('40')] },
        { estado: { corte: 2 }, texto: 'Con el mismo tanque de 600 L, el doble de caudal tarda la mitad. Caudal por tiempo da siempre los 600 litros.', ecuacion: [O('15'), ' × ', I('40'), ' = ', O('30'), ' × ', I('20'), ' = ', K('600')] },
        { estado: { corte: 3 }, texto: 'En la gráfica, para el tanque de 600 L, el tiempo contra el caudal es una curva que baja y nunca toca los ejes.' },
        { estado: { corte: 3 }, texto: 'Bajar no basta. A 30 L/min, a los 10 minutos faltan 300 L, y a los 15 minutos faltan 150 L: el producto cambia, así que no son IP.', ecuacion: ['10 × 300 = 3000', SEP, '15 × 150 = 2250'] },
      ],
    },
    regla: {
      texto: 'Dos magnitudes x e y son inversamente proporcionales (IP) si su producto x × y da siempre el mismo número, k. Si x se multiplica por un número, y se divide entre ese número. Su gráfica es una curva que baja y nunca toca los ejes. Que una baje cuando la otra sube no basta: el producto tiene que ser fijo.',
      ecuacion: [x, ' × ', y, ' = ', Kk, SEP, O('30'), ' × ', I('20'), ' = ', K('600')],
      condicion: 'lo demás no cambia: aquí, el mismo tanque. Si también cambia el tanque, el tiempo es DP a los litros e IP al caudal.',
      voz: 'Lo que no cambia es el producto.',
      dibujo: tanqueFig(30, { lleno: 1 }),
    },
    // En el mundo (4k): el modo noche de los celulares Pixel (Google, 2018) junta luz durante más tiempo cuando hay poca:
    // luz por segundo × segundos = luz juntada. Sin los números de la Predice (600 L, 40 min, el doble).
    mundo: {
      hecho: 'Con poca luz, el modo noche espera más',
      parrafos: [
        'Una foto se forma con la luz que junta el sensor de la cámara del celular. Con mucha luz basta una fracción de segundo, pero de noche la cámara tiene que juntar luz durante más tiempo.',
        ['En 2018, Google presentó el modo noche de sus celulares Pixel: con poca luz toma varias fotos seguidas y las suma, hasta unos 6 segundos en total. La luz que llega en cada segundo, por los segundos, da la luz que se junta:',
          { linea: ['luz por segundo × segundos = luz juntada'] },
          'Para la misma foto, con la mitad de luz por segundo hace falta el doble de tiempo.'],
      ],
      pregunta: {
        texto: 'Bajo un foco, una cámara junta la luz de una foto en 1/2 segundo. Con un foco que da la cuarta parte de luz, ¿cuánto tiempo necesita para la misma foto?',
        opciones: [
          { id: 'c', texto: '2 segundos', correcta: true },
          { id: 'directa', texto: '1/8 de segundo', error: 'AR8', siFuera: 'Ver que cambia el tiempo está bien, pero 1/2 ÷ 4 = 1/8 trata la luz y el tiempo como directas. Con menos luz hace falta más tiempo.' },
          { id: 'suma', texto: '4 segundos y medio', error: 'AR6', siFuera: 'Ver que el tiempo sube está bien, pero sumar 4 da 1/2 + 4 = 4 y medio. Lo fijo es el producto: el tiempo se multiplica por 4.' },
        ],
        porque: 'Luz por segundo × segundos es fijo para la misma foto. Con la cuarta parte de luz, el tiempo se multiplica por 4: 4 × 1/2 = 2 segundos.',
      },
      // Búsqueda web (3 dic): Google Research, «Night Sight: Seeing in the Dark on Pixel Phones» (14 nov 2018): junta hasta
      // 15 tomas de 1/60 a 1 s, con exposición total de hasta unos 6 s a mano. No pude abrir la página: viene de los
      // resultados que la citan (9to5google, Amateur Photographer).
      fuente: 'Google Research, «Night Sight: Seeing in the Dark on Pixel Phones» (2018): hasta 15 tomas y unos 6 s.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoTablaIP(r);
          return {
            enunciado: enunTablaIP(q),
            datos: [D_IP],
            dibujo: tablaIPfig(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden m + n: los dos valores que faltan en la tabla, sumados.' },
              { tipo: 'datos', texto: ['La primera fila está completa: x = ', O(q.x1), ' e y = ', I(q.y1), '.'] },
              { tipo: 'regla', texto: 'En una IP, x × y es siempre k. Con la fila completa se halla k.', ecuacion: [Kk, ` = ${q.x1} × ${q.y1} = `, K(f0(q.k))] },
              { tipo: 'cuentas', texto: 'En cada fila, lo que falta es k dividido entre lo que se conoce.', ecuacion: [`m = ${f0(q.k)} ÷ ${q.x2} = ${f0(q.m)}`, SEP, `n = ${f0(q.k)} ÷ ${q.y3} = ${f0(q.n)}`, SEP, 'm + n = ', F(f0(q.suma))] },
              { tipo: 'sentido', texto: `Comprueba: ${q.x2} × ${f0(q.m)} y ${f0(q.n)} × ${q.y3} dan ${f0(q.k)}, igual que la primera fila.` },
            ],
            respuesta: ['m + n = ', F(f0(q.suma))],
          };
        }
        if (tipo === 2) {
          const q = casoVT(r, ['ciclista']);
          return {
            enunciado: enunVT(q),
            datos: [D_IP, '1 h = 60 min'],
            pasos: [
              { tipo: 'pide', texto: `Piden el tiempo, en minutos, a ${q.v2} km/h.` },
              { tipo: 'datos', texto: `A ${q.v1} km/h tarda ${q.h} h ${q.mi} min. El recorrido es el mismo: rapidez y tiempo son IP.`, ecuacion: [`${q.h} × 60 + ${q.mi} = ${q.T1} min`] },
              { tipo: 'regla', texto: 'En una IP, el producto rapidez × tiempo no cambia.', ecuacion: [`${q.v1} × ${q.T1} = ${q.v2} × t`] },
              { tipo: 'cuentas', texto: `Se divide el producto entre la nueva rapidez.`, ecuacion: [`t = ${q.v1} × ${q.T1} ÷ ${q.v2} = `, F(`${f0(q.T2)} min`)] },
              { tipo: 'sentido', texto: `${q.v2 > q.v1 ? 'Va más rápido y tarda menos' : 'Va más lento y tarda más'} que ${q.T1} min: tiene sentido.` },
            ],
            respuesta: [F(`${f0(q.T2)} min`)],
          };
        }
        const q = casoIP(r, ['cuotas', 'galletas']);
        return {
          enunciado: enunIP(q),
          datos: [D_IP],
          pasos: [
            { tipo: 'pide', texto: `Piden ${q.cx.pideR(q.x2)}.` },
            { tipo: 'datos', texto: q.cx.datosR(q.x1, q.y1) },
            { tipo: 'regla', texto: 'En una IP, el producto no cambia.', ecuacion: [Kk, ` = ${q.x1} × ${q.y1} = `, K(f0(q.k))] },
            { tipo: 'cuentas', texto: `Se divide el producto entre ${q.x2}.`, ecuacion: [`${f0(q.k)} ÷ ${q.x2} = `, F(f0(q.y2))] },
            { tipo: 'sentido', texto: `${q.x2 > q.x1 ? 'Una subió y la otra bajó' : 'Una bajó y la otra subió'}, como debe pasar en una IP.` },
          ],
          respuesta: [F(q.cx.fmt(q.y2))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el valor que falta (caños, bus) · 1 la tabla de una IP (m + n) · 2 rapidez y
    // tiempo con horas y minutos (nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero mira si lo fijo es el producto.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoTablaIP(r), opcionesTablaIP);
          return { pregunta: enunTablaIP(q), datos: [D_IP], dibujo: tablaIPfig(q), opciones: ops,
            solucion: { texto: ['Con la fila completa, k = ', O(q.x1), ' × ', I(q.y1), '. En cada fila, lo que falta es k entre lo que se conoce.'], ecuacion: [Kk, ` = ${f0(q.k)}`, SEP, `m = ${f0(q.m)}`, SEP, `n = ${f0(q.n)}`, SEP, 'm + n = ', F(f0(q.suma))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoVT(r, ['bus', 'tren']), opcionesVT);
          return { pregunta: enunVT(q), datos: [D_IP, '1 h = 60 min'], opciones: ops,
            solucion: { texto: `Primero ${q.h} h ${q.mi} min en minutos; después, rapidez × tiempo no cambia.`, ecuacion: [`${q.T1} min`, SEP, `${q.v1} × ${q.T1} ÷ ${q.v2} = `, F(`${f0(q.T2)} min`)] } };
        }
        const { c: q, ops } = conOpciones(() => casoIP(r, ['canos', 'bus']), opcionesIP);
        return { pregunta: enunIP(q), datos: [D_IP], opciones: ops,
          solucion: { texto: 'Lo que se hace es lo mismo: el producto no cambia. Se divide entre el nuevo valor.', ecuacion: [`${q.x1} × ${q.y1} = ${f0(q.k)}`, SEP, `${f0(q.k)} ÷ ${q.x2} = `, F(f0(q.y2))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Magnitudes inversamente proporcionales» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → 3 h · 2 → 4 · 3 → 40 · 4 → 10 · 5 → 3 h · 6 → 12 h · 7 → 9 cuotas · 8 → 120 min · 9 → 6 · 10 → no son IP ·
  // 11 → 2 h (B) · 12 → 27 (D) · 13 → 120 min (A) · 14 → rapidez y tiempo (E) · 15 → disminuye en un tercio (C).
  if (2 * 6 / 4 !== 3 || 3 * 12 / 9 !== 4 || 2 * 20 !== 40 || 60 / 6 !== 10 || 60 * 5 / 100 !== 3 || 8 * 9 / 6 !== 12 || 12 * 150 / 200 !== 9
    || 80 * 90 / 60 !== 120 || 4 * 15 / 10 !== 6 || 10 * 450 === 20 * 300 || 1 / (1 / 6 + 1 / 3) !== 2 || 2 * 30 / 5 + 2 * 30 / 4 !== 27
    || 18 * 140 / 21 !== 120) throw new Error('ejemplos de la idea 2');
  const EJEMPLOS_IP = [
    ejemplo({ nivel: 1, titulo: 'El doble de caños', caso: 'ip|canos|2|6|4',
      enunciado: '2 caños iguales llenan un tanque en 6 horas. ¿En cuántas horas lo llenan 4 caños iguales?',
      datos: [D_IP],
      solucion: [{ texto: 'Los caños se duplican; en una IP, el tiempo queda en la mitad.', ecuacion: ['6 ÷ 2 = ', F('3')] }],
      respuesta: [F('3 horas')] }),
    ejemplo({ nivel: 1, titulo: 'El producto que no cambia', caso: 'ip|xy|3|12|9',
      enunciado: 'y es IP a x, y y = 12 cuando x = 3. ¿Cuánto vale y cuando x = 9?',
      datos: [D_IP],
      solucion: [{ texto: 'El producto fijo es 3 × 12 = 36. Con x = 9:', ecuacion: ['y = 36 ÷ 9 = ', F('4')] }],
      respuesta: ['y = ', F('4')] }),
    ejemplo({ nivel: 1, titulo: 'La constante de una tabla', caso: 'kip|40',
      enunciado: 'En una tabla, cuando x vale 2, 4 y 8, y vale 20, 10 y 5. ¿Cuánto vale k, el producto x × y?',
      datos: [D_IP], figura: fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [['2', '20'], ['4', '10'], ['8', '5']] }),
      solucion: [{ texto: 'En las tres filas, x × y da lo mismo.', ecuacion: [O('2'), ' × ', I('20'), ' = ', O('4'), ' × ', I('10'), ' = ', O('8'), ' × ', I('5'), ' = ', K('40')] }],
      respuesta: [Kk, ' = ', K('40')] }),
    ejemplo({ nivel: 1, titulo: 'Galletas para más niños', caso: 'ip|galletas|5|12|6',
      enunciado: 'Unas galletas se reparten entre 5 niños y a cada uno le tocan 12. Si se reparten entre 6 niños, ¿cuántas le tocan a cada uno?',
      datos: [D_IP],
      solucion: [{ texto: 'Las galletas son 5 × 12 = 60. Entre 6 niños:', ecuacion: ['60 ÷ 6 = ', F('10')] }],
      respuesta: [F('10 galletas')] }),
    ejemplo({ nivel: 1, titulo: 'Más rápido, menos tiempo', caso: 'ip|bus|60|5|100',
      enunciado: 'Un bus va a 60 km/h y tarda 5 horas en un viaje. ¿Cuántas horas tarda en el mismo viaje a 100 km/h?',
      datos: [D_IP],
      solucion: [{ texto: 'El viaje mide 60 × 5 = 300 km, y no cambia.', ecuacion: ['300 ÷ 100 = ', F('3')] }],
      respuesta: [F('3 horas')] }),
    ejemplo({ nivel: 2, titulo: 'Un factor que no es entero', caso: 'ip|canos|8|9|6',
      enunciado: '8 caños iguales llenan una cisterna en 9 horas. ¿En cuántas horas la llenan 6 caños iguales?',
      datos: [D_IP],
      solucion: [{ texto: 'El producto fijo es caños × horas.', ecuacion: ['8 × 9 = 72'] },
        { texto: 'Con 6 caños:', ecuacion: ['72 ÷ 6 = ', F('12')] }],
      respuesta: [F('12 horas')] }),
    ejemplo({ nivel: 2, titulo: 'Cuotas más grandes', caso: 'ip|cuotas|150|12|200',
      enunciado: 'Una deuda se paga en 12 cuotas mensuales de S/ 150. ¿En cuántas cuotas de S/ 200 se paga la misma deuda?',
      datos: [D_IP],
      solucion: [{ texto: 'La deuda es 12 × 150 = 1800 soles.', ecuacion: ['12 × 150 = 1800'] },
        { texto: 'Con cuotas de 200:', ecuacion: ['1800 ÷ 200 = ', F('9')] }],
      respuesta: [F('9 cuotas')] }),
    ejemplo({ nivel: 2, titulo: 'Horas y minutos', caso: 'vt|bus|80|1|30|60',
      enunciado: 'Un bus va a 80 km/h y tarda 1 h 30 min en un recorrido. ¿Cuántos minutos tarda a 60 km/h?',
      datos: [D_IP, '1 h = 60 min'],
      solucion: [{ texto: 'Primero en minutos: 1 h 30 min = 90 min.', ecuacion: ['60 + 30 = 90'] },
        { texto: 'Rapidez × tiempo no cambia.', ecuacion: ['80 × 90 ÷ 60 = ', F('120')] }],
      respuesta: [F('120 min')] }),
    ejemplo({ nivel: 2, titulo: 'Leer la gráfica', caso: 'graf|4|15|10',
      enunciado: 'La gráfica de y contra x es la de una IP y pasa por el punto (4; 15). ¿Cuánto vale y cuando x = 10?',
      datos: [D_IP],
      figura: fig({ escena: 'grafica', alto: 92, x: { max: 12, nombre: 'x', color: 'o' }, y: { max: 30, nombre: 'y', color: 'i' },
        lineas: [{ puntos: [2, 2.5, 3, 4, 5, 6, 8, 10, 12].map(v => [v, 60 / v]), papel: 'factor' }], puntos: [{ x: 4, y: 15, papel: 'factor', rotulo: '(4; 15)' }] }),
      solucion: [{ texto: 'Del punto, el producto fijo es 4 × 15 = 60.', ecuacion: [Kk, ' = 4 × 15 = ', K('60')] },
        { texto: 'Con x = 10:', ecuacion: ['y = 60 ÷ 10 = ', F('6')] }],
      respuesta: ['y = ', F('6')] }),
    ejemplo({ nivel: 2, titulo: 'Baja, pero no es IP', caso: 'baja|15',
      enunciado: 'Un caño llena un tanque de 600 L a 15 L/min. A los 10 minutos faltan 450 L, y a los 20 minutos faltan 300 L. ¿Son IP los minutos y lo que falta?',
      datos: [D_IP],
      solucion: [{ texto: 'Se multiplica cada par. Los productos no son iguales.', ecuacion: ['10 × 450 = 4500', SEP, '20 × 300 = 6000'] },
        { texto: 'Lo que falta baja, pero el producto cambia: no son IP.' }],
      respuesta: [F('No son IP')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Dos caños juntos', caso: 'juntos|6|3',
      enunciado: 'Un caño llena un tanque en 6 horas y otro, en 3 horas. Si se abren los dos a la vez, ¿en cuántas horas llenan el tanque?',
      datos: ['Un caño que llena el tanque en t horas llena 1/t del tanque en una hora.'],
      alternativas: ['4,5 h', '2 h', '9 h', '3 h', '1,5 h'], correcta: '2 h',
      errores: { '4,5 h': (6 + 3) / 2, '9 h': 6 + 3, '3 h': 3, '1,5 h': 3 / 2 },
      solucion: [{ texto: 'En una hora, los dos juntos llenan 1/6 + 1/3 = 1/2 del tanque.', ecuacion: [fr('1', '6'), ' + ', fr('1', '3'), ' = ', fr('1', '2')] },
        { texto: 'Si en una hora llenan la mitad, el tanque entero tarda el doble de una hora.', ecuacion: ['1 ÷ ', fr('1', '2'), ' = ', F('2')] }],
      explica: '**A** saca el promedio de 6 y 3, 4,5; **C** suma los tiempos, 9; **D** da solo el tiempo del caño rápido, 3, y **E** divide ese tiempo entre 2, 1,5, como si el lento echara igual.',
      respuesta: [{ negrita: 'B' }, ', ', F('2 horas')] }),
    ejemplo({ nivel: 3, titulo: 'Dos puntos de la curva', caso: 'graf2|2|30|5|4',
      enunciado: 'La gráfica de una IP pasa por los puntos (2; 30), (5; a) y (b; 4). ¿Cuánto vale a + b?',
      datos: [D_IP],
      figura: fig({ escena: 'grafica', alto: 92, x: { max: 15, nombre: 'x', color: 'o' }, y: { max: 30, nombre: 'y', color: 'i' },
        lineas: [{ puntos: [2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15].map(v => [v, 60 / v]), papel: 'factor' }], puntos: [{ x: 2, y: 30, papel: 'factor', rotulo: '(2; 30)' }] }),
      alternativas: ['75,27', '12', '60', '27', '15'], correcta: '27',
      errores: { '75,27': 30 * 5 / 2 + 2 * 4 / 30, 12: 60 / 5, 60: 2 * 30, 15: 60 / 4 },
      solucion: [{ texto: 'Del primer punto, el producto fijo es 2 × 30 = 60.', ecuacion: [Kk, ' = 2 × 30 = ', K('60')] },
        { texto: 'Con ese producto salen a y b.', ecuacion: ['a = 60 ÷ 5 = 12', SEP, 'b = 60 ÷ 4 = 15', SEP, 'a + b = ', F('27')] }],
      explica: '**A** usa el cociente fijo, como en una DP: a = 75 y b ≈ 0,27, que suman ≈ 75,27; **B** da solo a = 12; **C** da el producto, 60, y **E** da solo b = 15.',
      respuesta: [{ negrita: 'D' }, ', ', F('27')] }),
    ejemplo({ nivel: 3, titulo: 'Rapidez con horas y minutos', caso: 'vt|ciclista|18|2|20|21',
      enunciado: 'Un ciclista va a 18 km/h y tarda 2 h 20 min en un recorrido. ¿Cuántos minutos tarda en el mismo recorrido a 21 km/h?',
      datos: [D_IP, '1 h = 60 min'],
      alternativas: ['120 min', '163,33 min', '2 min', '113,14 min', '137 min'], correcta: '120 min',
      errores: { '163,33 min': 140 * 21 / 18, '2 min': 120 / 60, '113,14 min': 18 * 2.2 * 60 / 21, '137 min': 140 - 3 },
      solucion: [{ texto: 'En minutos: 2 h 20 min = 140 min.', ecuacion: ['2 × 60 + 20 = 140'] },
        { texto: 'Rapidez × tiempo no cambia.', ecuacion: ['18 × 140 ÷ 21 = ', F('120')] }],
      explica: '**B** hace 140 × 21 ÷ 18 ≈ 163,33, como si fuera directa; **C** da el tiempo en horas, 2; **D** toma 2 h 20 min como 2,2 h: 18 × 2,2 × 60 ÷ 21 ≈ 113,14, y **E** resta a 140 los 3 km/h de diferencia: 137.',
      respuesta: [{ negrita: 'A' }, ', ', F('120 min')] }),
    ejemplo({ nivel: 3, titulo: 'Cuáles son IP', caso: 'cual|ip',
      enunciado: '¿En cuál de estos casos las dos magnitudes son inversamente proporcionales?',
      datos: [D_IP],
      alternativas: ['El costo y los kilos, a un precio fijo', 'Los minutos que pasan y los litros que faltan para llenar un tanque', 'El lado de un cuadrado y su perímetro', 'La edad de un niño y su peso', 'La rapidez de un bus y el tiempo de un mismo viaje'],
      correcta: 'La rapidez de un bus y el tiempo de un mismo viaje',
      solucion: [{ texto: 'En un mismo viaje, rapidez × tiempo es el largo del camino: no cambia. Al doble de rapidez, la mitad del tiempo.' }],
      explica: '**A** y **C** son DP: el doble con el doble; **B** baja, pero minutos × litros que faltan cambia, y **D** no es ninguna de las dos.',
      respuesta: [{ negrita: 'E' }, ', ', F('la rapidez y el tiempo')] }),
    ejemplo({ nivel: 3, titulo: 'x crece en su mitad', caso: 'mitad|ip',
      enunciado: 'y es IP a x. Si x aumenta en su mitad, ¿qué le pasa a y?',
      datos: [D_IP],
      alternativas: ['Aumenta en su mitad', 'Disminuye en su mitad', 'Disminuye en un tercio', 'Disminuye en dos tercios', 'No cambia'], correcta: 'Disminuye en un tercio',
      solucion: [{ texto: 'x pasa a 3/2 de lo que era. Para que el producto no cambie, y pasa a 2/3 de lo que era.', ecuacion: [fr('3', '2'), ' × ', fr('2', '3'), ' = 1'] },
        { texto: 'Si queda 2/3, pierde 1/3: disminuye en un tercio.' }],
      explica: '**A** la trata como DP; **B** resta la misma mitad, pero el producto cambiaría; **D** confunde lo que queda, 2/3, con lo que pierde, y **E** olvida que y depende de x.',
      respuesta: [{ negrita: 'C' }, ', ', F('disminuye en un tercio')] }),
  ];
  inversa.ejemplos = EJEMPLOS_IP;
  juntar('inversa', EJEMPLOS_IP, ['ip|canos|2|6|4', 'ip|canos|8|9|6', 'ip|cuotas|150|12|200', 'ip|galletas|5|12|6', 'ip|bus|60|5|100', 'vt|bus|80|1|30|60', 'vt|ciclista|18|2|20|21']);

  // ====================================================================================================================
  // ---------- Idea 3: una magnitud que depende de varias ----------
  // Objeto de la primera pantalla: la olla común (arit-magnitudes, «olla»): sacos de víveres, personas y días. Cambia:
  // sacos y personas. · Permanece: 300 raciones por saco. · Progresa: los días. · Se reserva: el cuadrado y el cubo
  // (Predice, los quesos). · Debe verse: días × personas ÷ sacos = 300 siempre.
  const RACIONES = 300;
  const D_VAR = 'Si y es DP a x e IP a z: y × z ÷ x es siempre el mismo número, k.';
  const D_POT2 = ['y es DP al cuadrado de x: y ÷ x² es siempre el mismo número.', 'x² = x × x'];
  const ollaFig = (s, p, o = {}) => fig({ escena: 'olla', sacos: s, personas: p,
    rotuloSacos: { t: `Víveres: ${s} ${plural(s, 'saco', 'sacos')}`, papel: 'dato' }, rotuloPersonas: `Personas: ${p}`,
    rotuloDias: { t: o.dias === '?' ? 'Alcanzan para: ? días' : `Alcanzan para: ${f1(RACIONES * s / p)} días`, papel: 'factor' }, nota: o.nota });
  const Z = 'z';
  // Dos cambios a la vez: y DP a x e IP a z. Se pide y2.
  const CTX_VAR = {
    impresoras: { y: 'minutos', x: 'páginas', z: 'impresoras', ly: 'los', lx: 'las', lz: 'las', fr: (y, x, z) => `${z} impresoras iguales imprimen ${x} páginas en ${y} minutos.`, pide: (x, z) => `¿Cuántos minutos tardan ${z} impresoras iguales en imprimir ${x} páginas?`, fmt: v => `${f2(v)} min`,
      ys: [20, 24, 30, 36, 40, 45], xs: [300, 400, 600, 800, 900, 1200], zs: [2, 3, 4, 5, 6] },
    campamento: { y: 'días', x: 'kilos', z: 'personas', ly: 'los', lx: 'los', lz: 'las', fr: (y, x, z) => `En un campamento, ${x} kg de víveres alcanzan a ${z} personas para ${y} días.`, pide: (x, z) => `¿Para cuántos días alcanzan ${x} kg a ${z} personas?`, fmt: v => cant(v, 'días'),
      ys: [6, 8, 10, 12, 15], xs: [20, 30, 40, 45, 60], zs: [4, 5, 6, 8, 10, 12] },
    cisterna: { y: 'horas', x: 'litros', z: 'caños', ly: 'las', lx: 'los', lz: 'los', fr: (y, x, z) => `${z} caños iguales llenan una cisterna de ${x} L en ${y} horas.`, pide: (x, z) => `¿Cuántas horas tardan ${z} caños iguales en llenar una de ${x} L?`, fmt: v => `${f2(v)} h`,
      ys: [4, 5, 6, 8, 9, 10, 12], xs: [2000, 3000, 4000, 5000, 6000], zs: [2, 3, 4, 5, 6] },
  };
  function casoVar(r, ids, idea = 'varias') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_VAR[id], y1 = r.elegir(cx.ys), x1 = r.elegir(cx.xs), z1 = r.elegir(cx.zs), x2 = r.elegir(cx.xs), z2 = r.elegir(cx.zs);
      const y2 = y1 * (x2 / x1) * (z1 / z2);
      if (x2 === x1 || z2 === z1 || !entero(y2 * 10) || y2 < 1 || Math.abs(y2 - y1) < 1e-9 || usado(idea, `var|${id}|${y1}|${x1}|${z1}|${x2}|${z2}`)) continue;
      return { id, cx, y1, x1, z1, x2, z2, y2, k: y1 * z1 / x1 };
    }
    throw new Error('casoVar');
  }
  const enunVar = q => `${q.cx.fr(q.y1, q.x1, q.z1)} ${q.cx.pide(q.x2, q.z2)}`;
  const may = t => t[0].toUpperCase() + t.slice(1);
  const datosVar = q => [`${may(q.cx.ly)} ${q.cx.y} son DP a ${q.cx.lx} ${q.cx.x} e IP a ${q.cx.lz} ${q.cx.z}.`, D_VAR];
  function opcionesVar(q) {
    return opciones(q.y2, [
      { id: 'soloX', valor: q.y1 * q.x2 / q.x1, error: 'MP-SOLOUNO', siFuera: v => `Usar ${q.cx.x} como DP está bien, pero falta el cambio de ${q.cx.z}: ${q.y1} × ${q.x2} ÷ ${q.x1} da ${v}.` },
      { id: 'soloZ', valor: q.y1 * q.z1 / q.z2, error: 'MP-SOLOUNO', siFuera: v => `Usar ${q.cx.z} como IP está bien, pero falta el cambio de ${q.cx.x}: ${q.y1} × ${q.z1} ÷ ${q.z2} da ${v}.` },
      { id: 'dosDP', valor: q.y1 * (q.x2 / q.x1) * (q.z2 / q.z1), error: 'AR8', siFuera: v => `${may(q.cx.lx)} ${q.cx.x} sí son DP, pero ${q.cx.lz} ${q.cx.z} son IP: con más ${q.cx.z}, menos ${q.cx.y}. Tratar los dos como DP da ${v}.` },
      { id: 'dosIP', valor: q.y1 * (q.x1 / q.x2) * (q.z1 / q.z2), error: 'AR8', siFuera: v => `${may(q.cx.lz)} ${q.cx.z} sí son IP, pero ${q.cx.lx} ${q.cx.x} son DP: con más ${q.cx.x}, más ${q.cx.y}. Tratar los dos como IP da ${v}.` },
    ], q.cx.fmt, 4);
  }
  // Potencias: y DP a x² (o IP a x², o DP a x³). Se da y1, x1 y x2; se pide y2.
  const POTS = {
    dp2: { p: 2, inv: false, txt: 'y es DP al cuadrado de x', dato: ['y es DP al cuadrado de x: y ÷ x² es siempre el mismo número.', 'x² = x × x'] },
    ip2: { p: 2, inv: true, txt: 'y es IP al cuadrado de x', dato: ['y es IP al cuadrado de x: y × x² es siempre el mismo número.', 'x² = x × x'] },
    dp3: { p: 3, inv: false, txt: 'y es DP al cubo de x', dato: ['y es DP al cubo de x: y ÷ x³ es siempre el mismo número.', 'x³ = x × x × x'] },
  };
  function casoPot(r, tipos, idea = 'varias') {
    for (let i = 0; i < 400; i++) {
      const t = r.elegir(tipos), P = POTS[t], x1 = r.ent(1, 6), x2 = r.ent(2, 9), y1 = r.elegir([2, 3, 4, 5, 6, 8, 9, 12, 16, 18, 24, 27, 36, 45, 48, 54, 72, 100, 144]);
      if (x1 === x2) continue;
      const f = (x2 / x1) ** P.p, y2 = P.inv ? y1 / f : y1 * f;
      if (!entero(y2) || y2 < 1 || y2 > 5000 || usado(idea, `pot|${t}|${x1}|${y1}|${x2}`)) continue;
      return { t, P, x1, x2, y1, y2 };
    }
    throw new Error('casoPot');
  }
  const enunPot = q => [`${q.P.txt}. Cuando x = `, O(q.x1), ', y = ', I(q.y1), '. ¿Cuánto vale y cuando x = ', O(q.x2), '?'];
  function opcionesPot(q) {
    const lin = q.P.inv ? q.y1 * q.x1 / q.x2 : q.y1 * q.x2 / q.x1, otra = q.P.p === 2 ? 3 : 2;
    const fo = (q.x2 / q.x1) ** otra, potOtra = q.P.inv ? q.y1 / fo : q.y1 * fo, fp = (q.x2 / q.x1) ** q.P.p, alReves = q.P.inv ? q.y1 * fp : q.y1 / fp;
    return opciones(q.y2, [
      { id: 'lineal', valor: lin, error: 'AR7', siFuera: v => `La cuenta ${q.P.inv ? 'inversa' : 'directa'} está bien, pero sin ${q.P.p === 2 ? 'el cuadrado' : 'el cubo'}: con x sola sale ${v}. Hay que usar x${q.P.p === 2 ? '²' : '³'}.` },
      { id: 'otra', valor: potOtra, error: 'MP-POT', siFuera: v => `Usar una potencia está bien, pero ${otra === 3 ? 'el cubo' : 'el cuadrado'} no es la del enunciado: así da ${v}.` },
      { id: 'reves', valor: alReves, error: 'AR8', siFuera: v => `${q.P.p === 2 ? 'El cuadrado' : 'El cubo'} está bien, pero la relación es ${q.P.inv ? 'IP' : 'DP'}: tratarla al revés da ${v}.` },
    ], f2, 4);
  }
  // A DP a B e IP al cuadrado de C (San Marcos 2023-II).
  function casoABC(r, idea = 'varias') {
    for (let i = 0; i < 400; i++) {
      const A1 = r.elegir([6, 8, 9, 12, 16, 18, 20, 24, 36]), B1 = r.ent(2, 9), C1 = r.ent(1, 5), B2 = r.ent(2, 12), C2 = r.ent(1, 6);
      if (B1 === B2 || C1 === C2) continue;
      const A2 = A1 * (B2 / B1) * (C1 / C2) ** 2;
      if (!entero(A2) || A2 < 1 || !entero(A1 * C1 * C1 / B1 * 100) || usado(idea, `abc|${A1}|${B1}|${C1}|${B2}|${C2}`)) continue;
      return { A1, B1, C1, B2, C2, A2 };
    }
    throw new Error('casoABC');
  }
  const enunABC = q => `Una magnitud M es DP a N e IP al cuadrado de P. Cuando N = ${q.B1} y P = ${q.C1}, M = ${q.A1}. ¿Cuánto vale M cuando N = ${q.B2} y P = ${q.C2}?`;
  const D_ABC = ['M DP a N e IP al cuadrado de P: M × P² ÷ N es siempre el mismo número.', 'P² = P × P'];
  function opcionesABC(q) {
    return opciones(q.A2, [
      { id: 'sinCuad', valor: q.A1 * (q.B2 / q.B1) * (q.C1 / q.C2), error: 'MP-POT', siFuera: v => `Tratar N como DP y P como IP está bien, pero sin el cuadrado de P sale ${v}.` },
      { id: 'soloN', valor: q.A1 * q.B2 / q.B1, error: 'MP-SOLOUNO', siFuera: v => `El cambio de N está bien, pero falta el de P: ${q.A1} × ${q.B2} ÷ ${q.B1} da ${v}.` },
      { id: 'soloP', valor: q.A1 * (q.C1 / q.C2) ** 2, error: 'MP-SOLOUNO', siFuera: v => `El cambio de P al cuadrado está bien, pero falta el de N: así da ${v}.` },
      { id: 'pDP', valor: q.A1 * (q.B2 / q.B1) * (q.C2 / q.C1) ** 2, error: 'AR8', siFuera: v => `El cuadrado está bien, pero M es IP al cuadrado de P, no DP: tratarlo como DP da ${v}.` },
    ], f2, 4);
  }

  const varias = {
    id: 'varias',
    titulo: 'Una magnitud que depende de varias',
    pregunta: '¿Qué número no cambia cuando una magnitud depende de varias?',
    temas: ['Magnitud con varias otras y potencias', 'Regla de tres simple y compuesta'],
    pieza: PZ,
    aprendizaje: 'Si y es DP a x e IP a z, y × z ÷ x no cambia. Con cuadrados o cubos, se usa esa potencia.',
    actividad: 'Calcular para cuántos días alcanzan los víveres de la olla común.',
    // Lee: la olla común, las dos cosas que cambian los días y qué mirar. Nada de cuadrados ni de cubos (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La olla común', texto: 'En muchos barrios del Perú, los vecinos cocinan juntos en una olla común. Cada persona come una ración al día, y cada saco de víveres trae 300 raciones.',
          pieza: PZ, dibujo: ollaFig(2, 30) },
        { titulo: 'Dos cosas a la vez', texto: 'Si llegan más sacos, los víveres alcanzan para más días. Si vienen más personas a comer, alcanzan para menos días. Los días dependen de las dos cosas a la vez.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los sacos y las personas. Multiplica los días por las personas, divide entre los sacos y mira si ese número cambia.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En la olla común, cada persona come una ración al día y cada saco trae 300 raciones. Cambia sacos y personas.',
      mision: {
        texto: 'Con 40 personas, haz que los víveres alcancen para 15 días.',
        logrado: v => v.p === 40 && v.s === 2,
        bien: ['Listo: 2 sacos, 40 personas, 15 días. Ese número sigue en 300.'],
        pista: 'Con 40 personas, 15 días son 600 raciones. ¿Cuántos sacos son?',
      },
      voz: 'Días por personas, entre sacos. ¿Cambia?',
      leyenda: [
        { s: O('sacos'), t: 'los sacos de víveres' },
        { s: 'personas', t: 'cuántos comen cada día' },
        { s: I('días'), t: 'para cuántos días alcanzan' },
        { s: K('300'), t: 'raciones que trae cada saco' },
      ],
      controles: [
        { id: 's', etiqueta: 'Sacos de víveres', color: 'c-o', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0 },
        { id: 'p', etiqueta: 'Personas', min: 10, max: 60, paso: 10, inicio: 30, unidad: '', decimales: 0 },
      ],
      dibujo: v => ollaFig(v.s, v.p),
      lectura: v => [I(`${f1(RACIONES * v.s / v.p)} días`), ' × ', `${v.p} personas`, ' ÷ ', O(`${v.s} ${plural(v.s, 'saco', 'sacos')}`), ' = ', K(String(RACIONES))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un queso paria de 15 cm de ancho y 6 cm de alto pesa 1 kg. Otro queso de la misma forma mide 30 cm de ancho y 12 cm de alto. ¿Cuánto pesa?',
      datos: ['Los dos quesos son del mismo tipo: cada centímetro cúbico pesa lo mismo.'],
      voz: 'Mira cuántas medidas del queso crecen.',
      opciones: [
        { id: 'c', texto: '8 kg', correcta: true },
        { id: 'doble', texto: '2 kg', error: 'AR7', siFuera: 'Ver que el queso grande tiene el doble de ancho está bien, pero también tiene el doble de alto y el doble de fondo: no pesa solo el doble, 2 kg.' },
        { id: 'cuadrado', texto: '4 kg', error: 'MP-POT', siFuera: 'Contar el ancho y el alto, 2 × 2 = 4, está bien para una tapa plana. El queso tiene una tercera medida, el fondo (de adelante hacia atrás), que también se duplica porque es de la misma forma.' },
        { id: 'suma', texto: '6 kg', error: 'MP-POT', siFuera: 'Ver que crecen tres medidas está bien, pero sumar 2 + 2 + 2 da 6. Cada medida multiplica a las otras, no se suman.' },
      ],
      dibujo: fig({ escena: 'quesos', escala: 3, quesos: [{ ancho: 15, alto: 6, rotulo: '15 cm × 6 cm', pie: '1 kg' }, { ancho: 30, alto: 12, rotulo: '30 cm × 12 cm', pie: '? kg' }], nota: 'Los dos quesos están a la misma escala.' }),
      revelar: fig({ escena: 'quesos', escala: 3, quesos: [{ ancho: 15, alto: 6, rotulo: '15 cm × 6 cm', pie: '1 kg' }, { ancho: 30, alto: 12, rotulo: '30 cm × 12 cm', pie: { t: '8 kg', papel: 'seguro' } }], nota: [{ t: '2 × 2 × 2 = 8', papel: 'seguro' }] }),
      coincide: 'Coincide: el ancho, el fondo y el alto se duplican, y 2 × 2 × 2 = 8.',
      noCoincide: 'Revisemos: ¿cuántas medidas del queso se duplican?',
    },
    mira: {
      haz: ['Corta el queso grande', 'Divide entre el cubo', 'Vuelve a la olla común'],
      pieza: PZ,
      datos: { escena: 'quesos', escala: 3, quesos: [{ ancho: 15, alto: 6, rotulo: '15 cm × 6 cm', pie: '1 kg' }, { ancho: 30, alto: 12, rotulo: '30 cm × 12 cm', pie: { t: '8 kg', papel: 'seguro', desde: 1 } }] },
      voz: 'Cuenta cuántas medidas crecen y cuántas veces.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El queso grande tiene el doble de ancho, el doble de alto y, como es de la misma forma, el doble de fondo (de adelante hacia atrás). Cada medida multiplica por 2.', ecuacion: ['2 × 2 × 2 = 8'] },
        { estado: { corte: 1 }, texto: 'Por eso en el grande caben 8 quesos chicos. El peso es DP al volumen, y el volumen crece con el cubo del ancho.', ecuacion: [I('1 kg'), ' × 8 = ', F('8 kg')] },
        { estado: { corte: 1 }, texto: 'Si y es DP al cubo de x, lo fijo es y ÷ x³, con x³ = x × x × x. Una tapa de la misma forma crece con el cuadrado: x² = x × x.', ecuacion: [fr(I('1'), { sup: [O('15'), '3'] }), ' = ', fr(I('8'), { sup: [O('30'), '3'] })] },
        { estado: { corte: 1 }, texto: 'Con varias magnitudes pasa igual. En la olla común, los días son DP a los sacos e IP a las personas: días × personas ÷ sacos no cambia.', ecuacion: [I('15'), ' × 40 ÷ ', O('2'), ' = ', K('300')] },
      ],
    },
    regla: {
      texto: 'Si y (los días) es DP a x (los sacos) e IP a z (las personas), y × z ÷ x no cambia: es k. Si y es DP al cubo de x, se usa x³, como en el queso; con el cuadrado, x². Para comparar dos casos, se iguala ese número: lo de un caso, igual a lo del otro.',
      ecuacion: [fr([y, ' × ', Z], x), ' = ', Kk, SEP, fr([I('15'), ' × 40'], O('2')), ' = ', K('300')],
      condicion: 'cada relación se cumple con las demás fijas: los días son DP a los sacos con las mismas personas, e IP a las personas con los mismos sacos.',
      voz: 'Lo que no cambia junta a todas las magnitudes.',
      dibujo: ollaFig(2, 40, { nota: 'Cada saco: 300 raciones' }),
    },
    // En el mundo (4k): el Minsa recomienda 2 gotas de lejía comercial al 5 % por litro de agua; las gotas son DP a los
    // litros e IP a la concentración. Sin los números de la Predice (quesos, 8 kg).
    mundo: {
      hecho: 'Dos gotas de lejía por litro desinfectan el agua',
      parrafos: [
        'Cuando el agua no es segura para tomar, el Ministerio de Salud recomienda echarle dos gotas de lejía comercial al 5 % (el 5 % de la etiqueta dice cuánto cloro trae) por cada litro, taparla y esperar 30 minutos antes de tomarla. La lejía pura es peligrosa: la echa un adulto, y lo que se toma es el agua ya tratada.',
        ['Las gotas son directamente proporcionales a los litros: un balde de 10 litros necesita diez veces las gotas de un litro. Y son inversamente proporcionales a la concentración de la lejía, porque cada gota de una lejía más fuerte trae más cloro:',
          { linea: ['gotas × concentración ÷ litros = fijo'] },
          'Así, una lejía más diluida necesita más gotas para el mismo litro de agua.'],
      ],
      pregunta: {
        texto: 'Una lejía tiene la mitad de concentración que la lejía al 5 %. ¿Cuántas gotas de esa lejía necesita un balde de 10 litros de agua?',
        opciones: [
          { id: 'c', texto: '40 gotas', correcta: true },
          { id: 'sinConc', texto: '20 gotas', error: 'MP-SOLOUNO', siFuera: 'Multiplicar 2 gotas por 10 litros está bien: 20 gotas de la lejía al 5 %. Pero esta lejía tiene la mitad de cloro por gota.' },
          { id: 'directa', texto: '10 gotas', error: 'AR8', siFuera: 'Los 10 litros están bien contados, pero con menos concentración hacen falta más gotas, no menos: la mitad de 20 da 10.' },
        ],
        porque: 'Para 10 litros hacen falta 10 × 2 = 20 gotas de la lejía al 5 %. Con la mitad de concentración, el doble de gotas: 40.',
      },
      // Búsqueda web (3 dic): gob.pe, «¿Qué es la enfermedad diarreica aguda (EDA)?»: «dos gotas de lejía comercial al 5 %
      // por litro de agua, tápalo y déjalo reposar durante 30 minutos». Una cartilla de Digesa para ollas comunes dice lo
      // mismo; otro boletín de Digesa dice 1 gota por litro (no dice la concentración). No pude abrir gob.pe desde la sesión.
      fuente: 'Minsa, gob.pe, «¿Qué es la enfermedad diarreica aguda (EDA)?»: 2 gotas de lejía al 5 % por litro.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoPot(r, ['dp2', 'dp3']);
          const sup = q.P.p === 2 ? '²' : '³';
          return {
            enunciado: enunPot(q),
            datos: q.P.dato,
            pasos: [
              { tipo: 'pide', texto: ['Piden y cuando x = ', O(q.x2), '.'] },
              { tipo: 'datos', texto: ['Cuando x = ', O(q.x1), ', y = ', I(q.y1), `. La relación es con x${sup}, no con x.`] },
              { tipo: 'regla', texto: `Lo fijo es y ÷ x${sup}: se iguala el de un caso con el del otro.`, ecuacion: [fr(I(q.y1), `${q.x1}${sup}`), ' = ', fr('y', `${q.x2}${sup}`)] },
              { tipo: 'cuentas', texto: `x pasa de ${q.x1} a ${q.x2}; x${sup} pasa de ${f0(q.x1 ** q.P.p)} a ${f0(q.x2 ** q.P.p)}.`, ecuacion: [`y = ${q.y1} × ${f0(q.x2 ** q.P.p)} ÷ ${f0(q.x1 ** q.P.p)} = `, F(f0(q.y2))] },
              { tipo: 'sentido', texto: `x ${q.x2 > q.x1 ? 'creció' : 'bajó'} y y ${q.x2 > q.x1 ? 'creció' : 'bajó'} mucho más que x, por la potencia.` },
            ],
            respuesta: ['y = ', F(f0(q.y2))],
          };
        }
        if (tipo === 2) {
          const q = casoABC(r);
          return {
            enunciado: enunABC(q),
            datos: D_ABC,
            pasos: [
              { tipo: 'pide', texto: `Piden M cuando N = ${q.B2} y P = ${q.C2}.` },
              { tipo: 'datos', texto: `Un caso completo: M = ${q.A1}, N = ${q.B1} y P = ${q.C1}.` },
              { tipo: 'regla', texto: 'M × P² ÷ N no cambia. Con el caso completo se halla ese número.', ecuacion: [Kk, ` = ${q.A1} × ${f0(q.C1 * q.C1)} ÷ ${q.B1} = `, K(f2(q.A1 * q.C1 * q.C1 / q.B1))] },
              { tipo: 'cuentas', texto: 'En el otro caso, M es ese número por N, entre P².', ecuacion: [`M = ${f2(q.A1 * q.C1 * q.C1 / q.B1)} × ${q.B2} ÷ ${f0(q.C2 * q.C2)} = `, F(f0(q.A2))] },
              { tipo: 'sentido', texto: `Comprueba: ${f0(q.A2)} × ${f0(q.C2 * q.C2)} ÷ ${q.B2} da el mismo número.` },
            ],
            respuesta: ['M = ', F(f0(q.A2))],
          };
        }
        const q = casoVar(r, ['campamento']);
        return {
          enunciado: enunVar(q),
          datos: datosVar(q),
          pasos: [
            { tipo: 'pide', texto: `Piden ${q.cx.ly} ${q.cx.y} con ${q.x2} ${q.cx.x} y ${q.z2} ${q.cx.z}.` },
            { tipo: 'datos', texto: `Cambian dos cosas: ${q.cx.lx} ${q.cx.x} (DP) y ${q.cx.lz} ${q.cx.z} (IP).` },
            { tipo: 'regla', texto: `${q.cx.y} × ${q.cx.z} ÷ ${q.cx.x} no cambia: se iguala el de los dos casos, con y lo que se busca.`, ecuacion: [fr(`${q.y1} × ${q.z1}`, `${q.x1}`), ' = ', fr(['y × ', `${q.z2}`], `${q.x2}`)] },
            { tipo: 'cuentas', texto: 'Se despeja y: se multiplica por lo DP nuevo y lo IP viejo, y se divide entre los otros dos.', ecuacion: [`y = ${q.y1} × ${q.x2} × ${q.z1} ÷ (${q.x1} × ${q.z2}) = `, F(f2(q.y2))] },
            { tipo: 'sentido', texto: `${may(q.cx.lx)} ${q.cx.x} ${q.x2 > q.x1 ? 'subieron' : 'bajaron'} y ${q.cx.lz} ${q.cx.z} ${q.z2 > q.z1 ? 'subieron' : 'bajaron'}: cada cambio empuja ${q.cx.ly} ${q.cx.y} hacia su lado.` },
          ],
          respuesta: [F(q.cx.fmt(q.y2))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 dos cambios a la vez (DP a uno, IP a otro) · 1 DP o IP al cuadrado o al cubo
    // · 2 M DP a N e IP al cuadrado de P (San Marcos 2023-II, nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero decide qué crece en forma directa y qué en forma inversa.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoPot(r, ['dp2', 'ip2', 'dp3']), opcionesPot);
          const sup = q.P.p === 2 ? '²' : '³';
          return { pregunta: enunPot(q), datos: q.P.dato, opciones: ops,
            solucion: { texto: `Lo fijo es y ${q.P.inv ? '×' : '÷'} x${sup}. Se iguala el de los dos casos.`, ecuacion: [`y = ${q.y1} ${q.P.inv ? '×' : '÷'} ${f0(q.x1 ** q.P.p)} ${q.P.inv ? '÷' : '×'} ${f0(q.x2 ** q.P.p)} = `, F(f0(q.y2))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoABC(r), opcionesABC);
          return { pregunta: enunABC(q), datos: D_ABC, opciones: ops,
            solucion: { texto: 'M × P² ÷ N no cambia: se halla con el caso completo y se usa en el otro.', ecuacion: [Kk, ` = ${q.A1} × ${f0(q.C1 * q.C1)} ÷ ${q.B1}`, SEP, `M = ${f2(q.A1 * q.C1 * q.C1 / q.B1)} × ${q.B2} ÷ ${f0(q.C2 * q.C2)} = `, F(f0(q.A2))] } };
        }
        const { c: q, ops } = conOpciones(() => casoVar(r, ['impresoras', 'cisterna']), opcionesVar);
        return { pregunta: enunVar(q), datos: datosVar(q), opciones: ops,
          solucion: { texto: `${q.cx.y} × ${q.cx.z} ÷ ${q.cx.x} no cambia: se iguala el de los dos casos y se despeja.`, ecuacion: [`${q.y1} × ${q.x2} × ${q.z1} ÷ (${q.x1} × ${q.z2}) = `, F(f2(q.y2))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Una magnitud que depende de varias» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → 10 días · 2 → 45 · 3 → 4 · 4 → 3 · 5 → 27 L · 6 → 40 min · 7 → 9 días · 8 → S/ 180 · 9 → 8 · 10 → 8 ·
  // 11 → 12 (E) · 12 → 2250 (C) · 13 → S/ 13,50 (B) · 14 → 12 (D) · 15 → IP al cuadrado (A).
  if (10 * (6 / 3) * (30 / 60) !== 10 || 5 * 9 !== 45 || 36 / 9 !== 4 || 6 * 2 / 4 !== 3 || 27 !== 3 ** 3 || 30 * (1200 / 600) * (4 / 6) !== 40
    || 10 * (30 / 20) * (6 / 10) !== 9 || 80 * 9 / 4 !== 180 || 50 * 4 / 25 !== 8 || 12 * 4 / 3 * 5 / 10 !== 8 || 18 * 4 / 4 * 6 / 9 !== 12
    || 900 * (5 / 3) * (30 / 20) !== 2250 || Math.abs(0.5 * 27 - 13.5) > 1e-9 || 9 * 4 / 6 * 10 / 5 !== 12) throw new Error('ejemplos de la idea 3');
  const EJEMPLOS_VAR = [
    ejemplo({ nivel: 1, titulo: 'Más sacos y más gente', caso: 'var|olla|3|30|6|60',
      enunciado: 'En una olla común, 3 sacos de víveres alcanzan a 30 personas para 10 días. ¿Para cuántos días alcanzan 6 sacos a 60 personas?',
      datos: ['Los días son DP a los sacos e IP a las personas.', D_VAR],
      solucion: [{ texto: 'Los sacos se duplican (más días) y las personas también (menos días): un cambio deshace al otro.', ecuacion: ['10 × 2 ÷ 2 = ', F('10')] }],
      respuesta: [F('10 días')] }),
    ejemplo({ nivel: 1, titulo: 'DP al cuadrado', caso: 'pot|dp2|1|5|3',
      enunciado: 'y es DP al cuadrado de x. Cuando x = 1, y = 5. ¿Cuánto vale y cuando x = 3?',
      datos: D_POT2,
      solucion: [{ texto: 'x se multiplica por 3, así que x² se multiplica por 3 × 3 = 9.', ecuacion: ['y = 5 × 9 = ', F('45')] }],
      respuesta: ['y = ', F('45')] }),
    ejemplo({ nivel: 1, titulo: 'IP al cuadrado', caso: 'pot|ip2|1|36|3',
      enunciado: 'y es IP al cuadrado de x. Cuando x = 1, y = 36. ¿Cuánto vale y cuando x = 3?',
      datos: POTS.ip2.dato,
      solucion: [{ texto: 'x² pasa de 1 a 9: y se divide entre 9.', ecuacion: ['y = 36 ÷ 9 = ', F('4')] }],
      respuesta: ['y = ', F('4')] }),
    ejemplo({ nivel: 1, titulo: 'El número fijo', caso: 'k3|6|4|2',
      enunciado: 'y es DP a x e IP a z. Cuando y = 6, x = 4 y z = 2. ¿Cuánto vale k = y × z ÷ x?',
      datos: [D_VAR],
      solucion: [{ texto: 'Se reemplaza cada letra por su valor.', ecuacion: [Kk, ' = 6 × 2 ÷ 4 = ', K('3')] }],
      respuesta: [Kk, ' = ', K('3')] }),
    ejemplo({ nivel: 1, titulo: 'Una caja que crece', caso: 'cubo|10|30',
      enunciado: 'Una caja cúbica de 10 cm de arista guarda 1 L. ¿Cuántos litros guarda una caja cúbica de 30 cm de arista?',
      datos: ['Lo que guarda una caja cúbica es DP al cubo de su arista x.', 'x³ = x × x × x'],
      figura: fig({ escena: 'quesos', escala: 2, quesos: [{ ancho: 10, alto: 10, rotulo: '10 cm', pie: '1 L' }, { ancho: 30, alto: 30, rotulo: '30 cm', pie: '? L' }], nota: 'Las dos cajas están a la misma escala.' }),
      solucion: [{ texto: 'La arista se triplica: el largo, el ancho y el alto.', ecuacion: ['3 × 3 × 3 = 27'] },
        { texto: 'Guarda 27 veces lo de la chica.', ecuacion: ['1 × 27 = ', F('27')] }],
      respuesta: [F('27 L')] }),
    ejemplo({ nivel: 2, titulo: 'Impresoras y páginas', caso: 'var|impresoras|30|600|4|1200|6',
      enunciado: '4 impresoras iguales imprimen 600 páginas en 30 minutos. ¿Cuántos minutos tardan 6 impresoras iguales en imprimir 1200 páginas?',
      datos: ['Los minutos son DP a las páginas e IP a las impresoras.', D_VAR],
      solucion: [{ texto: 'minutos × impresoras ÷ páginas no cambia.', ecuacion: [Kk, ' = 30 × 4 ÷ 600 = ', K('0,2')] },
        { texto: 'Con 1200 páginas y 6 impresoras:', ecuacion: ['0,2 × 1200 ÷ 6 = ', F('40')] }],
      respuesta: [F('40 min')] }),
    ejemplo({ nivel: 2, titulo: 'El campamento', caso: 'var|campamento|10|20|6|30|10',
      enunciado: 'En un campamento, 20 kg de víveres alcanzan a 6 personas para 10 días. ¿Para cuántos días alcanzan 30 kg a 10 personas?',
      datos: ['Los días son DP a los kilos de víveres e IP a las personas.', D_VAR],
      solucion: [{ texto: 'días × personas ÷ kilos no cambia.', ecuacion: [Kk, ' = 10 × 6 ÷ 20 = ', K('3')] },
        { texto: 'Con 30 kg y 10 personas:', ecuacion: ['3 × 30 ÷ 10 = ', F('9')] }],
      respuesta: [F('9 días')] }),
    ejemplo({ nivel: 2, titulo: 'Precio y peso al cuadrado', caso: 'pot|piedra|2|80|3',
      enunciado: 'En una feria, el precio de unas piedras de colección es DP al cuadrado de su peso. Una de 2 g cuesta S/ 80. ¿Cuánto cuesta una de 3 g?',
      datos: ['El precio es DP al cuadrado del peso: precio ÷ peso² es fijo.', 'peso² = peso × peso'],
      solucion: [{ texto: 'El peso al cuadrado pasa de 4 a 9.', ecuacion: [fr(I('80'), '4'), ' = 20'] },
        { texto: 'El precio es 20 por cada unidad de peso al cuadrado.', ecuacion: ['20 × 9 = ', F('180')] }],
      respuesta: [F('S/ 180')] }),
    ejemplo({ nivel: 2, titulo: 'IP al cuadrado, otra vez', caso: 'pot|ip2|2|50|5',
      enunciado: 'A es IP al cuadrado de B. Cuando B = 2, A = 50. ¿Cuánto vale A cuando B = 5?',
      datos: ['A es IP al cuadrado de B: A × B² es siempre el mismo número.', 'B² = B × B'],
      solucion: [{ texto: 'El número fijo es A × B².', ecuacion: ['50 × 4 = 200'] },
        { texto: 'Con B = 5, B² = 25:', ecuacion: ['A = 200 ÷ 25 = ', F('8')] }],
      respuesta: ['A = ', F('8')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar la tercera', caso: 'z|12|3|4|5|10',
      enunciado: 'y es DP a x e IP a z. Cuando y = 12, x = 3 y z = 4. ¿Cuánto vale z cuando x = 5 e y = 10?',
      datos: [D_VAR],
      solucion: [{ texto: 'Con el caso completo:', ecuacion: [Kk, ' = 12 × 4 ÷ 3 = ', K('16')] },
        { texto: 'En el otro caso, y × z ÷ x también da 16: 10 × z ÷ 5 = 16.', ecuacion: ['z = 16 × 5 ÷ 10 = ', F('8')] }],
      respuesta: ['z = ', F('8')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, B, D, A.
    ejemplo({ nivel: 3, titulo: 'DP a uno, IP al cuadrado', caso: 'abc|18|4|2|6|3',
      enunciado: 'Una magnitud M es DP a N e IP al cuadrado de P. Cuando N = 4 y P = 2, M = 18. ¿Cuánto vale M cuando N = 6 y P = 3?',
      datos: D_ABC,
      alternativas: ['27', '18', '60,75', '8', '12'], correcta: '12',
      errores: { 27: 18 * 6 / 4, 18: 18 * (6 / 4) * (2 / 3), '60,75': 18 * (6 / 4) * (3 / 2) ** 2, 8: 18 * (2 / 3) ** 2 },
      solucion: [{ texto: 'M × P² ÷ N no cambia.', ecuacion: [Kk, ' = 18 × 4 ÷ 4 = ', K('18')] },
        { texto: 'Con N = 6 y P = 3, P² = 9:', ecuacion: ['M = 18 × 6 ÷ 9 = ', F('12')] }],
      explica: '**A** usa solo el cambio de N: 18 × 6 ÷ 4 = 27; **B** olvida el cuadrado de P: 18 × 6/4 × 2/3 = 18; **C** toma P como DP: 18 × 6/4 × 9/4 = 60,75, y **D** usa solo el cambio de P: 18 × 4 ÷ 9 = 8.',
      respuesta: [{ negrita: 'E' }, ', ', F('12')] }),
    ejemplo({ nivel: 3, titulo: 'Impresoras y minutos', caso: 'dosdp|900|3|20|5|30',
      enunciado: '3 impresoras iguales imprimen 900 hojas en 20 minutos. ¿Cuántas hojas imprimen 5 impresoras iguales en 30 minutos?',
      datos: ['Las hojas son DP a las impresoras y DP a los minutos.', 'Si y es DP a x y a z: y ÷ (x × z) es siempre el mismo número.'],
      alternativas: ['1500', '1350', '2250', '810', '360'], correcta: '2250',
      errores: { 1500: 900 * 5 / 3, 1350: 900 * 30 / 20, 810: 900 * (3 / 5) * (30 / 20), 360: 900 * (3 / 5) * (20 / 30) },
      solucion: [{ texto: 'Cada impresora imprime 900 ÷ 3 = 300 hojas en 20 minutos: 15 por minuto.', ecuacion: ['900 ÷ (3 × 20) = 15'] },
        { texto: 'Con 5 impresoras durante 30 minutos:', ecuacion: ['15 × 5 × 30 = ', F('2250')] }],
      explica: '**A** usa solo las impresoras: 900 × 5 ÷ 3 = 1500; **B** usa solo los minutos: 900 × 30 ÷ 20 = 1350; **D** toma las impresoras como IP: 900 × 3/5 × 30/20 = 810, y **E** toma las dos como IP: 900 × 3/5 × 20/30 = 360.',
      respuesta: [{ negrita: 'C' }, ', ', F('2250 hojas')] }),
    ejemplo({ nivel: 3, titulo: 'Un cubo de chocolate', caso: 'cubo|2|6|0.5',
      enunciado: 'Un cubo de chocolate de 2 cm de arista cuesta S/ 0,50. Con el mismo precio por centímetro cúbico, ¿cuánto cuesta un cubo de 6 cm de arista?',
      datos: ['El precio es DP al volumen.', 'El volumen de un cubo es DP al cubo de su arista x.', 'x³ = x × x × x'],
      alternativas: ['S/ 1,50', 'S/ 13,50', 'S/ 4,50', 'S/ 2,50', 'S/ 108'], correcta: 'S/ 13,50',
      errores: { 'S/ 1,50': 0.5 * 3, 'S/ 4,50': 0.5 * 9, 'S/ 2,50': 0.5 + 4 * 0.5, 'S/ 108': 0.5 * 216 },
      solucion: [{ texto: 'La arista se triplica, de 2 a 6 cm, así que el volumen se multiplica por 3 × 3 × 3.', ecuacion: ['3 × 3 × 3 = 27'] },
        { texto: 'El precio también:', ecuacion: ['0,50 × 27 = ', F('13,50')] }],
      explica: '**A** solo triplica: 0,50 × 3 = 1,50; **C** usa el cuadrado: 0,50 × 9 = 4,50; **D** suma 0,50 por cada uno de los 4 cm de más: 2,50, y **E** multiplica por 6³ = 216 sin dividir entre 2³: 108.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 13,50')] }),
    ejemplo({ nivel: 3, titulo: 'Despejar la tercera', caso: 'z|9|6|4|10|5',
      enunciado: 'y es DP a x e IP a z. Cuando x = 6 y z = 4, y = 9. ¿Cuánto vale z cuando x = 10 e y = 5?',
      datos: [D_VAR],
      alternativas: ['3', '6', '8,33', '12', '30'], correcta: '12',
      errores: { 3: 6 * 5 / 10, 6: 9 * 4 / 6, '8,33': 5 * 10 / 6, 30: 6 * 5 },
      solucion: [{ texto: 'Con el caso completo:', ecuacion: [Kk, ' = 9 × 4 ÷ 6 = ', K('6')] },
        { texto: 'En el otro caso, 5 × z ÷ 10 = 6.', ecuacion: ['z = 6 × 10 ÷ 5 = ', F('12')] }],
      explica: '**A** hace 6 × 5 ÷ 10 = 3, con x e y al revés; **B** da k, que es 6; **C** hace 5 × 10 ÷ 6 ≈ 8,33, y **E** hace 6 × 5 = 30.',
      respuesta: [{ negrita: 'D' }, ', ', F('12')] }),
    ejemplo({ nivel: 3, titulo: 'Qué relación hay', caso: 'tabla|ip2',
      enunciado: 'En una tabla, cuando x vale 1, 2 y 3, y vale 36, 9 y 4. ¿Qué relación hay entre y y x?',
      datos: ['DP: y ÷ x es fijo. IP: y × x es fijo. Con el cuadrado, se usa x² = x × x.'],
      figura: fig({ escena: 'tabla', columnas: [{ t: 'x', papel: 'dato' }, { t: 'y', papel: 'factor' }], filas: [['1', '36'], ['2', '9'], ['3', '4']] }),
      alternativas: ['y es IP al cuadrado de x', 'y es IP a x', 'y es DP a x', 'y es DP al cuadrado de x', 'No hay ninguna relación'], correcta: 'y es IP al cuadrado de x',
      solucion: [{ texto: 'y × x² da lo mismo en las tres filas.', ecuacion: ['36 × 1 = 9 × 4 = 4 × 9 = 36'] }],
      explica: '**B** no: y × x da 36, 18 y 12; **C** y **D** no, porque y baja cuando x sube; **E** no: y × x² es fijo.',
      respuesta: [{ negrita: 'A' }, ', ', F('IP al cuadrado de x')] }),
  ];
  varias.ejemplos = EJEMPLOS_VAR;
  juntar('varias', EJEMPLOS_VAR, ['var|impresoras|30|600|4|1200|6', 'var|campamento|10|20|6|30|10', 'pot|dp2|1|5|3', 'pot|ip2|1|36|3', 'pot|ip2|2|50|5', 'abc|18|4|2|6|3']);

  // ====================================================================================================================
  // ---------- Idea 4: obreros, horas y días (regla de tres compuesta) ----------
  // Objeto de la primera pantalla: la cuadrilla que pinta las 6 aulas del colegio (arit-magnitudes, «cuadrilla»). Cambia:
  // pintores y horas al día. · Permanece: 144 horas-pintor (24 por aula). · Progresa: los días; lo pintado el primer día.
  // · Se reserva: la gente que se va a mitad de la obra (Predice). · Debe verse: pintores × horas × días = 144 siempre.
  const OBRA = 144, AULAS = 6;
  const D_OBRA = 'Obra: n × h × d ÷ obra es siempre el mismo número (n obreros, h horas al día, d días).';
  const D_OBRA_D = 'Obra: n × d ÷ obra es siempre el mismo número (n obreros, d días).';
  const D_EF = 'Con eficiencia e: n × e × d ÷ obra es fijo. Una obra el doble de difícil cuenta como el doble de obra.';
  const n_ = O('n'), h_ = I('h'), d_ = F('d');
  const diasObra = v => OBRA / (v.n * v.h);
  const cuadrillaFig = (n, h, o = {}) => fig({ escena: 'cuadrilla', aulas: AULAS, pintadas: o.pintadas === undefined ? 1 / (OBRA / (n * h)) : o.pintadas, pintores: n,
    rotuloAulas: o.aulas ? `${AULAS} aulas ${o.aulas}` : `${AULAS} aulas: ${OBRA} horas-pintor`, rotuloPintores: { t: `${n} pintores`, papel: 'dato' }, rotuloHoras: { t: `${h} h al día`, papel: 'factor' },
    rotuloDias: o.dias === '?' ? 'Días: ?' : `Días: ${f1(OBRA / (n * h))}`, nota: o.nota });
  // Tipo 0: otra cuadrilla y otra obra (San Marcos 2026-II).
  const CTX_OB = {
    zanja: { obra: (L) => `una zanja de ${L} m`, Ls: [30, 40, 45, 60, 80, 90, 120] },
    vereda: { obra: (L) => `${L} m de vereda`, Ls: [50, 60, 75, 100, 120, 150, 200] },
    pared: { obra: (L) => `una pared de ${L} m²`, Ls: [20, 24, 30, 36, 40, 48, 60] },
  };
  function casoObra(r, ids, idea = 'compuesta') {
    for (let i = 0; i < 500; i++) {
      const id = r.elegir(ids), cx = CTX_OB[id], n1 = r.ent(4, 16), h1 = r.elegir([4, 5, 6, 8, 10]), d1 = r.ent(5, 20), L1 = r.elegir(cx.Ls);
      const n2 = r.ent(4, 18), h2 = r.elegir([4, 5, 6, 8, 10]), L2 = r.elegir(cx.Ls);
      const d2 = d1 * (n1 * h1) / (n2 * h2) * (L2 / L1);
      if (n2 === n1 || h2 === h1 || L2 === L1 || !entero(d2) || d2 < 2 || d2 > 60 || [n1, h1, d1, L1, n2, h2, L2].some(v => Math.abs(v - d2) < 1e-9) || usado(idea, `obra|${id}|${n1}|${h1}|${d1}|${L1}|${n2}|${h2}|${L2}`)) continue;
      return { id, cx, n1, h1, d1, L1, n2, h2, L2, d2 };
    }
    throw new Error('casoObra');
  }
  const enunObra = q => `${q.n1} obreros, trabajando ${q.h1} horas al día, hacen ${q.cx.obra(q.L1)} en ${q.d1} días. ¿En cuántos días harán ${q.cx.obra(q.L2)} ${q.n2} obreros que trabajen ${q.h2} horas al día?`;
  function opcionesObra(q) {
    return opciones(q.d2, [
      { id: 'horasDP', valor: q.d1 * (q.n1 / q.n2) * (q.h2 / q.h1) * (q.L2 / q.L1), error: 'AR9', siFuera: v => `Los obreros y la obra están bien usados, pero las horas al día son IP a los días: tratarlas como DP da ${v}.` },
      { id: 'sinHoras', valor: q.d1 * (q.n1 / q.n2) * (q.L2 / q.L1), error: 'AR9', siFuera: v => `Los obreros y la obra están bien usados, pero faltan las horas al día, que también cambiaron: así da ${v}.` },
      { id: 'sinObra', valor: q.d1 * (q.n1 * q.h1) / (q.n2 * q.h2), error: 'MP-SOLOUNO', siFuera: v => `Obreros y horas están bien usados, pero la obra también cambió, de ${q.L1} a ${q.L2}: sin ella da ${v}.` },
      { id: 'todoDP', valor: q.d1 * (q.n2 / q.n1) * (q.h2 / q.h1) * (q.L2 / q.L1), error: 'AR8', siFuera: v => `La obra sí es DP a los días, pero más obreros y más horas terminan antes: tratarlos como DP da ${v}.` },
    ], v => cant(v, 'días'), 4);
  }
  function solucionObra(q) {
    return { texto: 'n × h × d ÷ obra no cambia: se iguala el de los dos casos y se despeja d.',
      ecuacion: [fr(`${q.n1} × ${q.h1} × ${q.d1}`, `${q.L1}`), ' = ', fr([`${q.n2} × ${q.h2} × `, d_], `${q.L2}`), SEP, d_, ' = ', F(f0(q.d2))] };
  }
  // Tipo 1: la gente cambia a mitad de la obra (San Marcos 2022, 2025-I). Se pide el total de días.
  function casoMitad(r, idea = 'compuesta') {
    for (let i = 0; i < 500; i++) {
      const n = r.ent(8, 24), D = r.ent(12, 40), t = r.ent(3, D - 4), llegan = r() < 0.5, m = r.ent(2, Math.floor(n / 2));
      const n2 = llegan ? n + m : n - m, resto = n * (D - t) / n2;
      if (!entero(resto) || resto < 2 || usado(idea, `mitad|${n}|${D}|${t}|${llegan ? '+' : '-'}${m}`)) continue;
      return { n, D, t, llegan, m, n2, resto, total: t + resto };
    }
    throw new Error('casoMitad');
  }
  const enunMitad = q => `${q.n} obreros harían una obra en ${q.D} días. Al terminar el día ${q.t}, ${q.llegan ? `llegan ${q.m} obreros más` : `se van ${q.m} obreros`}. ¿En cuántos días, en total, se termina la obra?`;
  function opcionesMitad(q) {
    return opciones(q.total, [
      { id: 'resto', valor: q.resto, error: 'AT-CUAL', siFuera: v => `${v} sí es lo que tardan los ${q.n2} en lo que falta. Piden el total: falta sumar los ${q.t} días del inicio.` },
      { id: 'todo', valor: q.n * q.D / q.n2, error: 'MP-LOHECHO', siFuera: v => `Usar ${q.n2} obreros está bien, pero no para toda la obra: en ${q.t} días ya hicieron una parte. Toda la obra con ${q.n2} da ${v}.` },
      { id: 'igual', valor: q.D, error: 'MP-FIJ', siFuera: v => `${v} era el plan con ${q.n} obreros. Al ${q.llegan ? 'llegar' : 'irse'} gente, lo que falta se hace en otro tiempo.` },
      { id: 'dir', valor: q.t + q.n2 * (q.D - q.t) / q.n, error: 'AR8', siFuera: v => `Sumar los ${q.t} días está bien, pero con ${q.llegan ? 'más' : 'menos'} obreros se tarda ${q.llegan ? 'menos' : 'más'}: tratarlo como DP da ${v}.` },
    ], v => cant(v, 'días'), 4);
  }
  // Tipo 2: eficiencia (San Marcos 2024-I, 2025-II).
  const EFS = [{ e: 2, txt: 'el doble' }, { e: 3, txt: 'el triple' }, { e: 1.5, txt: 'la mitad más' }, { e: 4 / 3, txt: 'un tercio más' }];
  function casoEf(r, idea = 'compuesta') {
    for (let i = 0; i < 500; i++) {
      const E = r.elegir(EFS), n1 = r.ent(6, 20), d1 = r.ent(6, 30), n2 = r.ent(4, 20), W = r.elegir([1, 2, 3]);
      const d2 = d1 * n1 / (n2 * E.e) * W;
      if (n2 === n1 || !entero(d2) || d2 < 2 || [n1, d1, n2].some(v => Math.abs(v - d2) < 1e-9) || usado(idea, `ef|${n1}|${d1}|${n2}|${E.e}|${W}`)) continue;
      return { E, n1, d1, n2, W, d2 };
    }
    throw new Error('casoEf');
  }
  const OBRAW = { 1: 'la misma obra', 2: 'una obra del doble de tamaño', 3: 'una obra del triple de tamaño' };
  const enunEf = q => `${q.n1} obreros hacen una obra en ${q.d1} días. ¿En cuántos días harán ${OBRAW[q.W]} ${q.n2} obreros que rinden, cada uno, ${q.E.txt} que los primeros?`;
  function opcionesEf(q) {
    return opciones(q.d2, [
      { id: 'sinEf', valor: q.d1 * q.n1 / q.n2 * q.W, error: 'MP-EF', siFuera: v => `Los obreros${q.W > 1 ? ' y la obra' : ''} están bien usados, pero falta la eficiencia: quien rinde más termina antes. Sin ella da ${v}.` },
      { id: 'efDP', valor: q.d1 * q.n1 / q.n2 * q.E.e * q.W, error: 'MP-EF', siFuera: v => `Usar la eficiencia está bien, pero al revés: rendir más reduce los días. Multiplicar por ella da ${v}.` },
      { id: 'sinW', valor: q.d1 * q.n1 / (q.n2 * q.E.e), error: 'MP-SOLOUNO', siFuera: v => `Obreros y eficiencia están bien usados, pero la obra es ${q.W === 2 ? 'el doble' : 'el triple'}: sin eso da ${v}.` },
      { id: 'nDP', valor: q.d1 * q.n2 / (q.n1 * q.E.e) * q.W, error: 'AR8', siFuera: v => `La eficiencia está bien usada, pero más obreros terminan antes, no después: tratarlos como DP da ${v}.` },
    ], v => cant(v, 'días'), 4);
  }
  const efT = e => (entero(e) ? f0(e) : e === 1.5 ? '3/2' : '4/3');

  const compuesta = {
    id: 'compuesta',
    titulo: 'Obreros, horas y días',
    pregunta: '¿Cuántos días dura una obra si cambian los obreros y las horas?',
    temas: ['Regla de tres simple y compuesta'],
    pieza: PZ,
    aprendizaje: 'En una obra, obreros × horas al día × días ÷ obra no cambia. Si la gente cambia a mitad, se calcula lo que falta.',
    actividad: 'Organizar la cuadrilla que pinta las aulas del colegio.',
    // Lee: la cuadrilla, las horas-pintor y qué mirar. Nada de gente que se va a mitad (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La cuadrilla del colegio', texto: 'Una cuadrilla va a pintar las 6 aulas del colegio. Todos los pintores trabajan al mismo ritmo y, cada día, todos trabajan las mismas horas.',
          pieza: PZ, dibujo: cuadrillaFig(3, 4, { pintadas: 0, aulas: 'por pintar' }) },
        { titulo: 'Horas-pintor', texto: 'Si 3 pintores trabajan 4 horas, hicieron 12 horas-pintor: el trabajo de un pintor en 12 horas. Pintar las 6 aulas pide 144 horas-pintor.', ecuacion: ['3 × 4 = 12'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los pintores y las horas al día, y mira en cuántos días terminan. La parte pintada es lo que avanzan el primer día.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La cuadrilla pinta 6 aulas, que piden 144 horas-pintor. Elige cuántos pintores y cuántas horas trabajan al día.',
      mision: {
        texto: 'Termina de pintar las aulas en exactamente 3 días.',
        logrado: v => Math.abs(diasObra(v) - 3) < 1e-9,
        bien: ['Listo: 6 pintores, 8 horas al día, 3 días. Son las 144 horas-pintor.'],
        pista: 'En 3 días hay que hacer 48 horas-pintor cada día.',
      },
      voz: 'Multiplica pintores, horas y días.',
      leyenda: [
        { s: O('pintores'), t: 'cuántos pintan' },
        { s: I('h'), t: 'horas que trabajan al día' },
        { s: F('días'), t: 'días hasta terminar' },
        { s: '144', t: 'horas-pintor de las 6 aulas' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Pintores', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0 },
        { id: 'h', etiqueta: 'Horas al día', color: 'c-i', min: 4, max: 8, paso: 2, inicio: 4, unidad: 'h', decimales: 0 },
      ],
      dibujo: v => cuadrillaFig(v.n, v.h),
      lectura: v => [O(String(v.n)), ' × ', I(`${v.h} h`), ' × ', F(`${f1(diasObra(v))} días`), ` = ${OBRA} horas-pintor`],
      minimo: 3,
    },
    predice: {
      pregunta: '12 obreros harían un muro en 10 días. Al terminar el día 4, se van 4 obreros. ¿Cuántos días más necesitan los que quedan para terminar el muro?',
      datos: ['Todos los obreros trabajan al mismo ritmo y las mismas horas al día.'],
      voz: 'Una parte del muro ya está hecha.',
      opciones: [
        { id: 'c', texto: '9 días más', correcta: true },
        { id: 'igual', texto: '6 días más', error: 'MP-FIJ', siFuera: 'Quedaban 6 días del plan, sí, pero con 12 obreros. Con 4 obreros menos, lo que falta tarda más que 6 días.' },
        { id: 'todo', texto: '15 días más', error: 'MP-LOHECHO', siFuera: 'Contar con 8 obreros está bien, pero 12 × 10 ÷ 8 = 15 días es para el muro entero. En 4 días ya hicieron una parte.' },
        { id: 'dir', texto: '4 días más', error: 'AR8', siFuera: 'Lo que falta sí son 6 días del plan, pero con menos obreros se tarda más: 6 × 8 ÷ 12 = 4 lo trata como DP.' },
      ],
      dibujo: fig({ escena: 'tabla', columnas: [{ t: 'obreros', papel: 'dato' }, { t: 'días' }, { t: 'qué es' }], filas: [['12', '10', 'todo el muro'], ['12', '4', 'ya hechos'], ['8', '?', 'lo que falta']] }),
      revelar: fig({ escena: 'tabla', columnas: [{ t: 'obreros', papel: 'dato' }, { t: 'días' }, { t: 'qué es' }], filas: [['12', '10', 'todo el muro'], ['12', '4', 'ya hechos'], ['8', { t: '9', papel: 'seguro' }, 'lo que falta']], nota: [{ t: 'Faltan 12 × 6 = 72 = 8 × 9', papel: 'seguro' }] }),
      coincide: 'Coincide: faltaban 6 días de los 12 obreros, que son 72 días de trabajo de un obrero, y 8 obreros los hacen en 9 días.',
      noCoincide: 'Revisemos: ¿cuánto del muro ya estaba hecho al irse los 4?',
    },
    mira: {
      haz: ['Cuenta lo que ya hicieron', 'Termina con los que quedan', 'Cuenta por horas'],
      pieza: PZ,
      datos: { escena: 'tabla', columnas: [{ t: 'obreros', papel: 'dato' }, { t: 'días' }, { t: 'días-obrero' }],
        filas: [['12', '10', '120'], { celdas: ['12', '4', '48'], desde: 1 }, { celdas: ['8', { t: '9', papel: 'seguro' }, '72'], desde: 2 }] },
      voz: 'Primero cuánto vale la obra; después, cuánto falta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El muro entero vale 12 obreros por 10 días: 120 días-obrero. Un día-obrero es lo que hace un obrero en un día, como la hora-pintor de las aulas.', ecuacion: ['12 × 10 = 120'] },
        { estado: { corte: 1 }, texto: 'En 4 días, los 12 obreros hicieron 48 días-obrero. Faltan 72.', ecuacion: ['120 − 12 × 4 = 72'] },
        { estado: { corte: 2 }, texto: 'Lo que falta lo hacen los 8 que quedan.', ecuacion: ['72 ÷ 8 = ', F('9')] },
        { estado: { corte: 2 }, texto: 'Con horas al día, la obra se cuenta en horas-obrero (lo que hace un obrero en una hora). Quien rinde el doble cuenta doble (eficiencia 2); una obra más difícil, como más obra.', ecuacion: [fr([n_, ' × ', h_, ' × ', d_], 'obra'), ' = ', Kk] },
      ],
    },
    regla: {
      texto: 'n obreros que trabajan h horas al día durante d días hacen n × h × d horas-obrero. Para una obra, n × h × d ÷ obra no cambia: es k. Si un obrero rinde más, se multiplica por su eficiencia e; una obra más difícil cuenta como más obra. Si la gente cambia a mitad, se calcula lo que falta.',
      ecuacion: [fr([n_, ' × ', h_, ' × ', d_], 'obra'), ' = ', Kk, SEP, fr([O('4'), ' × ', I('6'), ' × ', F('6')], '6 aulas'), ' = ', K('24')],
      condicion: 'todos rinden igual, o se usa la eficiencia de cada uno; trabajan sin estorbarse, y la obra se puede repartir entre ellos.',
      voz: 'La obra se mide en horas-obrero.',
      dibujo: cuadrillaFig(4, 6, { pintadas: 1, nota: 'Obra: 6 aulas de 24 horas-pintor' }),
    },
    // En el mundo (4k): la jornada de 8 horas (15 de enero de 1919). Con menos horas al día, la misma obra con la misma
    // gente toma más días. Sin los números de la Predice (12 obreros, 10 días, se van 4).
    mundo: {
      hecho: 'En 1919, la jornada de trabajo bajó a 8 horas',
      parrafos: [
        'El 15 de enero de 1919, después de una huelga de los trabajadores de Lima y el Callao, un decreto del presidente José Pardo fijó la jornada de 8 horas. Según El Peruano, gremios como el de los panaderos pedían bajarla desde unas 16 horas al día.',
        ['Con menos horas al día, la misma obra hecha por la misma gente toma más días, porque las horas-obrero tienen que sumar lo mismo:',
          { linea: ['obreros × horas al día × días = obra'] },
          'Por eso, para terminar a tiempo con jornadas más cortas, hace falta más gente trabajando.'],
      ],
      pregunta: {
        texto: 'Un taller hacía un pedido en 10 días con jornadas de 12 horas. Con jornadas de 8 horas y la misma gente, ¿en cuántos días lo hace?',
        opciones: [
          { id: 'c', texto: '15 días', correcta: true },
          { id: 'directa', texto: 'Unos 6,7 días', error: 'AR9', siFuera: 'Ver que cambian las horas está bien, pero con menos horas al día se tarda más: 10 × 8 ÷ 12 ≈ 6,7 las trata como DP.' },
          { id: 'resta', texto: '14 días', error: 'AR6', siFuera: 'Ver que los días suben está bien, pero no se suma la diferencia de horas: 10 + 4 = 14. Lo fijo es el producto horas × días.' },
        ],
        porque: 'Horas al día × días no cambia: 12 × 10 = 120 horas. Con 8 horas al día, 120 ÷ 8 = 15 días.',
      },
      // Búsqueda web (3 dic): Andina, «100 años de las 8 horas» (galería, 2019) y El Peruano (2019, «El país que recibió
      // las 8 horas»): decreto del 15 de enero de 1919, firmado por José Pardo, publicado el 16; los panaderos pedían
      // bajar de 16 a 8 horas. Andina dice que el decreto valía para dependencias y talleres del Estado; por eso el texto
      // no dice «en todo el país». No pude abrir las páginas desde la sesión.
      fuente: 'Andina, «100 años de las 8 horas» (2019); El Peruano (2019): decreto del 15 de enero de 1919.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoMitad(r);
          return {
            enunciado: enunMitad(q),
            datos: [D_OBRA_D],
            pasos: [
              { tipo: 'pide', texto: 'Piden el total de días: los del inicio más los que faltan.' },
              { tipo: 'datos', texto: `La obra entera vale ${q.n} × ${q.D} días-obrero. En ${q.t} días se hizo una parte; desde ahí trabajan ${q.n2}.` },
              { tipo: 'regla', texto: 'Lo que falta se cuenta en días-obrero y se reparte entre los que trabajan ahora.', ecuacion: [`${q.n} × (${q.D} − ${q.t}) = ${q.n * (q.D - q.t)}`] },
              { tipo: 'cuentas', texto: `Los ${q.n2} hacen lo que falta en:`, ecuacion: [`${q.n * (q.D - q.t)} ÷ ${q.n2} = ${f0(q.resto)}`, SEP, `${q.t} + ${f0(q.resto)} = `, F(f0(q.total))] },
              { tipo: 'sentido', texto: `${q.llegan ? 'Llegó gente: terminan antes' : 'Se fue gente: terminan después'} de los ${q.D} días del plan.` },
            ],
            respuesta: [F(`${f0(q.total)} días`)],
          };
        }
        if (tipo === 2) {
          const q = casoEf(r);
          return {
            enunciado: enunEf(q),
            datos: [D_EF],
            pasos: [
              { tipo: 'pide', texto: 'Piden los días de la segunda cuadrilla.' },
              { tipo: 'datos', texto: `Cada obrero nuevo rinde ${q.E.txt}: su eficiencia es ${efT(q.E.e)} si la de los primeros es 1.${q.W > 1 ? ` La obra es ${q.W === 2 ? 'el doble' : 'el triple'}.` : ''}` },
              { tipo: 'regla', texto: 'n × e × d ÷ obra no cambia.', ecuacion: [fr(`${q.n1} × 1 × ${q.d1}`, '1'), ' = ', fr([`${q.n2} × ${efT(q.E.e)} × `, d_], String(q.W))] },
              { tipo: 'cuentas', texto: 'Se despeja d.', ecuacion: [d_, ` = ${q.n1} × ${q.d1} × ${q.W} ÷ (${q.n2} × ${efT(q.E.e)}) = `, F(f0(q.d2))] },
              { tipo: 'sentido', texto: 'Rinden más, así que cada uno vale por más de un obrero de los primeros.' },
            ],
            respuesta: [F(`${f0(q.d2)} días`)],
          };
        }
        const q = casoObra(r, ['pared']);
        const so = solucionObra(q);
        return {
          enunciado: enunObra(q),
          datos: [D_OBRA],
          pasos: [
            { tipo: 'pide', texto: 'Piden los días del segundo caso.' },
            { tipo: 'datos', texto: `Primer caso: ${q.n1} obreros, ${q.h1} h al día, ${q.d1} días, ${q.L1} m². Segundo: ${q.n2} obreros, ${q.h2} h al día, ${q.L2} m².` },
            { tipo: 'regla', texto: 'Más obreros o más horas, menos días; más obra, más días. Todo eso dice que n × h × d ÷ obra no cambia.', ecuacion: so.ecuacion.slice(0, 3) },
            { tipo: 'cuentas', texto: 'Se despeja d.', ecuacion: [d_, ` = ${q.n1} × ${q.h1} × ${q.d1} × ${q.L2} ÷ (${q.L1} × ${q.n2} × ${q.h2}) = `, F(f0(q.d2))] },
            { tipo: 'sentido', texto: `Comprueba: ${q.n2} × ${q.h2} × ${f0(q.d2)} ÷ ${q.L2} da lo mismo que ${q.n1} × ${q.h1} × ${q.d1} ÷ ${q.L1}.` },
          ],
          respuesta: [F(`${f0(q.d2)} días`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 otra cuadrilla y otra obra (San Marcos 2026-II) · 1 gente que llega o se va a
    // mitad (San Marcos 2022, 2025-I) · 2 eficiencia y tamaño de la obra (San Marcos 2024-I). Cada distractor da su valor.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero qué es DP y qué es IP con los días.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoMitad(r), opcionesMitad);
          return { pregunta: enunMitad(q), datos: [D_OBRA_D], opciones: ops,
            solucion: { texto: `Lo que falta vale ${q.n} × ${q.D - q.t} días-obrero; lo hacen ${q.n2}. Al final se suman los ${q.t} días del inicio.`, ecuacion: [`${q.n * (q.D - q.t)} ÷ ${q.n2} = ${f0(q.resto)}`, SEP, `${q.t} + ${f0(q.resto)} = `, F(f0(q.total))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoEf(r), opcionesEf);
          return { pregunta: enunEf(q), datos: [D_EF], opciones: ops,
            solucion: { texto: `Cada obrero nuevo vale por ${efT(q.E.e)} de los primeros: n × e × d ÷ obra no cambia.`, ecuacion: [d_, ` = ${q.n1} × ${q.d1} × ${q.W} ÷ (${q.n2} × ${efT(q.E.e)}) = `, F(f0(q.d2))] } };
        }
        const { c: q, ops } = conOpciones(() => casoObra(r, ['zanja', 'vereda']), opcionesObra);
        return { pregunta: enunObra(q), datos: [D_OBRA], opciones: ops, solucion: solucionObra(q) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Obreros, horas y días» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → 5 · 2 → 160 · 3 → 9 · 4 → 12 · 5 → 4 · 6 → 10 · 7 → 9 obreros · 8 → 17 · 9 → 4 · 10 → 12 ·
  // 11 → 16 (D) · 12 → 35 (B) · 13 → 5 (A) · 14 → 10 (C) · 15 → 24 (E).
  if (6 * 10 / 12 !== 5 || 4 * 8 * 5 !== 160 || 6 * 12 / 8 !== 9 || 6 * 80 / 40 !== 12 || 12 / 3 !== 4 || 10 * 6 * 12 / (8 * 9) !== 10
    || 8 * 15 / 200 * 300 / 20 !== 9 || 8 + 15 * 12 / 20 !== 17 || 1 / (1 / 12 + 1 / 6) !== 4 || 6 * 10 * 2 / 10 !== 12
    || 10 * (12 * 8) / (15 * 6) * (90 / 60) !== 16 || 10 + 20 * 20 / 16 !== 35 || (15 * 24 - 15 * 8) / 12 - 15 !== 5
    || 18 * 10 / (12 * 1.5) !== 10 || 12 * 8 / 6 * 30 / 40 * 2 !== 24) throw new Error('ejemplos de la idea 4');
  const EJEMPLOS_OB = [
    ejemplo({ nivel: 1, titulo: 'El doble de obreros', caso: 'ob|6|10|12',
      enunciado: '6 obreros hacen una pared en 10 días. ¿En cuántos días la hacen 12 obreros iguales?',
      datos: [D_OBRA_D],
      solucion: [{ texto: 'Los obreros se duplican: los días quedan en la mitad.', ecuacion: ['6 × 10 ÷ 12 = ', F('5')] }],
      respuesta: [F('5 días')] }),
    ejemplo({ nivel: 1, titulo: 'Contar horas-obrero', caso: 'ho|4|8|5',
      enunciado: '4 obreros trabajan 8 horas al día durante 5 días. ¿Cuántas horas-obrero trabajaron?',
      datos: ['Horas-obrero: obreros × horas al día × días.'],
      solucion: [{ texto: 'Se multiplican las tres cantidades.', ecuacion: [O('4'), ' × ', I('8'), ' × ', F('5'), ' = 160'] }],
      respuesta: [F('160 horas-obrero')] }),
    ejemplo({ nivel: 1, titulo: 'Más horas al día', caso: 'hd|6|12|8',
      enunciado: 'Una cuadrilla que trabaja 6 horas al día termina una obra en 12 días. ¿En cuántos días la termina la misma cuadrilla si trabaja 8 horas al día?',
      datos: [D_OBRA],
      solucion: [{ texto: 'Los obreros son los mismos, así que solo cambian las horas al día, que son IP a los días: horas × días no cambia.', ecuacion: ['6 × 12 ÷ 8 = ', F('9')] }],
      respuesta: [F('9 días')] }),
    ejemplo({ nivel: 1, titulo: 'El doble de zanja', caso: 'zj|5|40|6|80',
      enunciado: '5 obreros hacen 40 m de zanja en 6 días. ¿En cuántos días hacen 80 m de zanja?',
      datos: [D_OBRA_D],
      solucion: [{ texto: 'La obra se duplica con los mismos obreros: los días también.', ecuacion: ['6 × 80 ÷ 40 = ', F('12')] }],
      respuesta: [F('12 días')] }),
    ejemplo({ nivel: 1, titulo: 'Uno que rinde el triple', caso: 'ef1|12|3',
      enunciado: 'Un obrero hace una tarea en 12 días. ¿En cuántos días la hace otro que rinde el triple?',
      datos: [D_EF],
      solucion: [{ texto: 'Rinde el triple: hace en un día lo que el primero en tres.', ecuacion: ['12 ÷ 3 = ', F('4')] }],
      respuesta: [F('4 días')] }),
    ejemplo({ nivel: 2, titulo: 'Obreros y horas a la vez', caso: 'obh|10|6|12|8|9',
      enunciado: '10 obreros que trabajan 6 horas al día terminan una obra en 12 días. ¿En cuántos días terminan 8 obreros que trabajan 9 horas al día?',
      datos: [D_OBRA],
      solucion: [{ texto: 'La obra es la misma: obreros × horas × días no cambia.', ecuacion: ['10 × 6 × 12 = 720'] },
        { texto: 'Con 8 obreros y 9 horas:', ecuacion: ['720 ÷ (8 × 9) = ', F('10')] }],
      respuesta: [F('10 días')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántos obreros', caso: 'cuantos|8|200|15|300|20',
      enunciado: '8 obreros hacen 200 m de vereda en 15 días. ¿Cuántos obreros hacen 300 m de vereda en 20 días?',
      datos: [D_OBRA_D],
      solucion: [{ texto: 'n × d ÷ obra no cambia.', ecuacion: [fr('8 × 15', '200'), ' = ', fr([n_, ' × 20'], '300')] },
        { texto: 'Se despeja n.', ecuacion: [n_, ' = 8 × 15 × 300 ÷ (200 × 20) = ', F('9')] }],
      respuesta: [F('9 obreros')] }),
    ejemplo({ nivel: 2, titulo: 'Llegan refuerzos', caso: 'mitad|15|20|8|+5',
      enunciado: '15 obreros harían una obra en 20 días. Al terminar el día 8, llegan 5 obreros más. ¿En cuántos días, en total, se termina la obra?',
      datos: [D_OBRA_D],
      solucion: [{ texto: 'Faltaban 12 días de trabajo de los 15: 15 × 12 = 180 días-obrero.', ecuacion: ['15 × (20 − 8) = 180'] },
        { texto: 'Los hacen 20 obreros, y se suman los 8 días del inicio.', ecuacion: ['180 ÷ 20 = 9', SEP, '8 + 9 = ', F('17')] }],
      respuesta: [F('17 días')] }),
    ejemplo({ nivel: 2, titulo: 'Dos que trabajan juntas', caso: 'juntas|12|2',
      enunciado: 'Ana rinde el doble que Bea. Bea sola hace un pedido en 12 días. ¿En cuántos días lo hacen las dos juntas?',
      datos: ['Quien hace un trabajo en t días hace 1/t del trabajo en un día.'],
      solucion: [{ texto: 'Ana, que rinde el doble, lo haría en 6 días. En un día juntas hacen:', ecuacion: [fr('1', '12'), ' + ', fr('1', '6'), ' = ', fr('1', '4')] },
        { texto: 'Si en un día hacen 1/4 del pedido, tardan 4 días.' }],
      respuesta: [F('4 días')] }),
    ejemplo({ nivel: 2, titulo: 'Una obra más difícil', caso: 'dif|6|10|10',
      enunciado: '6 obreros hacen una obra en 10 días. ¿En cuántos días harán 10 obreros otra obra igual, pero el doble de difícil?',
      datos: [D_EF],
      solucion: [{ texto: 'El doble de difícil cuenta como el doble de obra: 6 × 10 × 2 = 120 días-obrero.', ecuacion: ['6 × 10 × 2 = 120'] },
        { texto: 'Con 10 obreros:', ecuacion: ['120 ÷ 10 = ', F('12')] }],
      respuesta: [F('12 días')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, A, C, E.
    ejemplo({ nivel: 3, titulo: 'Otra cuadrilla, otra zanja', caso: 'obra|zanja|12|8|10|60|15|6|90',
      enunciado: '12 obreros, trabajando 8 horas al día, hacen una zanja de 60 m en 10 días. ¿En cuántos días harán una zanja de 90 m 15 obreros que trabajen 6 horas al día?',
      datos: [D_OBRA],
      alternativas: ['12', '9', '10,67', '16', '14,06'], correcta: '16',
      errores: { 12: 10 * 12 / 15 * 1.5, 9: 10 * 12 / 15 * 6 / 8 * 1.5, '10,67': 10 * 96 / 90, '14,06': 10 * 15 / 12 * 6 / 8 * 1.5 },
      solucion: [{ texto: 'n × h × d ÷ obra no cambia.', ecuacion: [fr('12 × 8 × 10', '60'), ' = ', fr(['15 × 6 × ', d_], '90')] },
        { texto: 'Se despeja d.', ecuacion: [d_, ' = ', fr('12 × 8 × 10 × 90', '60 × 15 × 6'), ' = ', F('16')] }],
      explica: '**A** olvida las horas: 10 × 12/15 × 90/60 = 12; **B** toma las horas como DP: 9; **C** olvida la obra: 10 × 96 ÷ 90 ≈ 10,67, y **E** toma obreros y horas como DP: ≈ 14,06.',
      respuesta: [{ negrita: 'D' }, ', ', F('16 días')] }),
    ejemplo({ nivel: 3, titulo: 'Se retiran a mitad', caso: 'mitad|20|30|10|-4',
      enunciado: '20 obreros harían una obra en 30 días. Al terminar el día 10, se retiran 4 obreros. ¿En cuántos días, en total, se termina la obra?',
      datos: [D_OBRA_D],
      alternativas: ['25', '35', '37,5', '30', '26'], correcta: '35',
      errores: { 25: 20 * 20 / 16, '37,5': 20 * 30 / 16, 30: 30, 26: 10 + 16 * 20 / 20 },
      solucion: [{ texto: 'Lo que falta: 20 obreros por 20 días, 400 días-obrero. Lo hacen 16.', ecuacion: ['20 × 20 ÷ 16 = 25'] },
        { texto: 'Más los 10 días del inicio:', ecuacion: ['10 + 25 = ', F('35')] }],
      explica: '**A** da solo los 25 días que faltaban; **C** hace toda la obra con 16: 20 × 30 ÷ 16 = 37,5; **D** cree que no cambia, y **E** toma los obreros como DP: 10 + 16 × 20 ÷ 20 = 26.',
      respuesta: [{ negrita: 'B' }, ', ', F('35 días')] }),
    ejemplo({ nivel: 3, titulo: 'Terminar cuatro días antes', caso: 'antes|15|24|8|4',
      enunciado: '15 obreros harían una obra en 24 días. Después de 8 días, se decide terminar 4 días antes de lo previsto. ¿Cuántos obreros iguales hay que contratar?',
      datos: [D_OBRA_D],
      alternativas: ['5', '20', '3', '0', '4'], correcta: '5',
      errores: { 20: 240 / 12, 3: 360 / 20 - 15, 0: 240 / 16 - 15, 4: 4 },
      solucion: [{ texto: 'Faltan 15 × 16 = 240 días-obrero, y quedan 24 − 8 − 4 = 12 días.', ecuacion: ['15 × 16 = 240', SEP, '24 − 8 − 4 = 12'] },
        { texto: 'Hacen falta 240 ÷ 12 = 20 obreros; ya hay 15.', ecuacion: ['20 − 15 = ', F('5')] }],
      explica: '**B** da los 20 que deben trabajar, no los que se contratan; **C** reparte toda la obra en 20 días: 360 ÷ 20 − 15 = 3; **D** olvida los 4 días de adelanto: 240 ÷ 16 − 15 = 0, y **E** suma un obrero por cada día de adelanto: 4.',
      respuesta: [{ negrita: 'A' }, ', ', F('5 obreros')] }),
    ejemplo({ nivel: 3, titulo: 'Obreros más eficientes', caso: 'ef|10|18|12|1.5|1',
      enunciado: '10 obreros hacen una obra en 18 días. ¿En cuántos días harán la misma obra 12 obreros que rinden, cada uno, la mitad más que los primeros?',
      datos: ['Con eficiencia e: n × e × d ÷ obra es fijo.'],
      alternativas: ['15', '22,5', '10', '27', '7,5'], correcta: '10',
      errores: { 15: 18 * 10 / 12, '22,5': 18 * 10 / 12 * 1.5, 27: 18 * 1.5, '7,5': 18 * 10 / 24 },
      solucion: [{ texto: 'Rendir la mitad más es eficiencia 3/2. n × e × d no cambia.', ecuacion: ['10 × 1 × 18 = 12 × ', fr('3', '2'), ' × ', d_] },
        { texto: 'Se despeja d.', ecuacion: [d_, ' = 180 ÷ 18 = ', F('10')] }],
      explica: '**A** olvida la eficiencia: 18 × 10 ÷ 12 = 15; **B** usa la eficiencia al revés, como si rendir más alargara la obra: 15 × 1,5 = 22,5; **D** solo multiplica 18 × 1,5 = 27, y **E** toma «la mitad más» como el doble: 18 × 10 ÷ 24 = 7,5.',
      respuesta: [{ negrita: 'C' }, ', ', F('10 días')] }),
    ejemplo({ nivel: 3, titulo: 'Un terreno más duro', caso: 'dif|8|40|12|6|30|2',
      enunciado: '8 obreros hacen una zanja de 40 m en terreno blando en 12 días. ¿En cuántos días harán 6 obreros una zanja de 30 m en un terreno el doble de difícil?',
      datos: [D_OBRA_D, D_EF],
      alternativas: ['12', '6', '32', '13,5', '24'], correcta: '24',
      errores: { 12: 12 * 8 / 6 * 30 / 40, 6: 12 * 8 / 6 * 30 / 40 / 2, 32: 12 * 8 / 6 * 2, '13,5': 12 * 6 / 8 * 30 / 40 * 2 },
      solucion: [{ texto: 'La dificultad doble cuenta como el doble de obra: 30 m difíciles valen 60 m blandos.', ecuacion: [fr('8 × 12', '40'), ' = ', fr(['6 × ', d_], '30 × 2')] },
        { texto: 'Se despeja d.', ecuacion: [d_, ' = 8 × 12 × 60 ÷ (40 × 6) = ', F('24')] }],
      explica: '**A** olvida la dificultad: 12; **B** la toma como IP: 12 ÷ 2 = 6; **C** olvida que la zanja es más corta: 12 × 8/6 × 2 = 32, y **D** toma los obreros como DP: 13,5.',
      respuesta: [{ negrita: 'E' }, ', ', F('24 días')] }),
  ];
  compuesta.ejemplos = EJEMPLOS_OB;
  juntar('compuesta', EJEMPLOS_OB, ['obra|zanja|12|8|10|60|15|6|90', 'mitad|15|20|8|+5', 'mitad|20|30|10|-4', 'mitad|12|10|4|-4', 'ef|10|18|12|1.5|1']);

  // ====================================================================================================================
  // ---------- Idea 5: reparto directamente proporcional ----------
  // Objeto de la primera pantalla: el premio de S/ 1200 de la kermés en tres sobres (arit-magnitudes, «sobres»). Cambia:
  // las horas de cada grupo. · Permanece: el premio. · Progresa: lo de cada sobre y lo que vale una hora. · Se reserva:
  // contar las horas en minutos (Predice). · Debe verse: cada hora recibe lo mismo y los sobres suman el premio.
  const PREMIO = 1200;
  const D_REP = 'Reparto DP a a, b y c: A ÷ a = B ÷ b = C ÷ c = k, y A + B + C = T.';
  const A_ = F('A'), B_ = F('B'), C_ = F('C'), a_ = O('a'), b_ = O('b'), c_ = O('c'), T_ = I('T');
  const sobresFig = (hs, o = {}) => {
    const s = hs[0] + hs[1] + hs[2];
    return fig({ escena: 'sobres', total: { t: `Premio: ${sol(o.total || PREMIO)}`, papel: 'factor' },
      sobres: hs.map((h, i) => ({ titulo: `Grupo ${'ABC'[i]}`, icono: 'grupo', indice: { t: o.minutos ? `${h * 60} min` : `${h} h`, papel: 'dato' },
        monto: o.montos === false ? '?' : o.montos ? o.montos[i] : sol((o.total || PREMIO) * h / s) })), nota: o.nota });
  };
  const NOMBRES = [['Ana', 'Beto', 'Carla'], ['Rosa', 'Iván', 'Lucía'], ['Marta', 'Pedro', 'Sara'], ['Luis', 'Nora', 'Tito']];
  const listaY = xs => `${xs[0]}, ${xs[1]} y ${xs[2]}`;
  // Índices: enteros o fracciones (num/den). Con fracciones, se multiplican por el MCM de los denominadores.
  const FRACS = [[[1, 2], [1, 3], [1, 4]], [[1, 2], [1, 3], [1, 6]], [[2, 3], [3, 4], [5, 6]], [[1, 3], [1, 4], [1, 6]], [[3, 2], [5, 4], [1, 2]]];
  function casoRep(r, idea = 'reparto', frac = false) {
    for (let i = 0; i < 500; i++) {
      let ind, txt, ent;
      if (frac) {
        const fs = r.elegir(FRACS), m = fs.reduce((x, q) => mcm(x, q[1]), 1);
        ent = fs.map(q => q[0] * m / q[1]); txt = fs.map(q => `${q[0]}/${q[1]}`); ind = fs.map(q => q[0] / q[1]);
      } else {
        ent = [r.ent(1, 9), r.ent(1, 9), r.ent(1, 9)];
        if (new Set(ent).size < 3 || mcd(mcd(ent[0], ent[1]), ent[2]) !== 1) continue;
        txt = ent.map(String); ind = ent;
      }
      const S = ent[0] + ent[1] + ent[2], k = r.elegir([10, 20, 25, 30, 40, 50, 60, 80, 100]), T = S * k, j = r.ent(0, 2), nom = r.elegir(NOMBRES);
      if (!entero(T / 3) || usado(idea, `rep|${txt.join(',')}|${T}|${j}`)) continue;
      return { ent, txt, ind, S, k, T, j, nom, partes: ent.map(e => e * k), frac };
    }
    throw new Error('casoRep');
  }
  const enunRep = q => `Se reparten ${sol(q.T)} entre ${listaY(q.nom)}, en forma directamente proporcional a ${listaY(q.txt)}. ¿Cuánto recibe ${q.nom[q.j]}?`;
  function opcionesRep(q) {
    const inv = q.ent.map(e => 1 / e), si = inv[0] + inv[1] + inv[2];
    return opciones(q.partes[q.j], [
      { id: 'igual', valor: q.T / 3, error: 'MP-IGUAL', siFuera: v => `Repartir todo está bien, pero en partes iguales: ${solT(q.T)} ÷ 3 da ${v}. El reparto es según los índices.` },
      { id: 'inv', valor: q.T * inv[q.j] / si, error: 'AR10', siFuera: v => `Usar los índices está bien, pero al revés: así ${q.nom[q.j]} recibe ${v}, como en un reparto inverso. En el directo, más índice, más dinero.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `${v} sí es lo que vale cada parte, k. Falta multiplicarlo por ${q.ent[q.j]}${q.frac ? ', el índice ya sin fracción' : ''}.` },
      { id: 'otro', valor: q.partes[(q.j + 1) % 3], error: 'AT-CUAL', siFuera: v => `${v} está bien calculado, pero es lo que recibe ${q.nom[(q.j + 1) % 3]}, no ${q.nom[q.j]}.` },
    ], sol, 4);
  }
  // Desde la diferencia de la mayor y la menor parte: se pide el total.
  function casoDif(r, idea = 'reparto') {
    for (let i = 0; i < 500; i++) {
      const ent = [r.ent(1, 9), r.ent(1, 9), r.ent(1, 9)].sort((p, q) => p - q);
      if (new Set(ent).size < 3 || mcd(mcd(ent[0], ent[1]), ent[2]) !== 1) continue;
      const k = r.elegir([10, 15, 20, 25, 30, 40, 50]), D = (ent[2] - ent[0]) * k, S = ent[0] + ent[1] + ent[2];
      const orden = [ent[1], ent[0], ent[2]];
      if (usado(idea, `dif|${orden.join(',')}|${D}`)) continue;
      return { ent: orden, k, D, S, T: S * k, mayor: ent[2] * k, menor: ent[0] * k, dIdx: ent[2] - ent[0] };
    }
    throw new Error('casoDif');
  }
  const enunDif = q => `Una suma de dinero se reparte en forma directamente proporcional a ${listaY(q.ent)}. La parte mayor excede a la menor en ${sol(q.D)}. ¿Cuál es la suma repartida?`;
  function opcionesDif(q) {
    return opciones(q.T, [
      { id: 'sinDiv', valor: q.D * q.S, error: 'MP-UNO', siFuera: v => `Sumar los índices está bien, pero ${solT(q.D)} no vale una parte: vale ${q.dIdx} partes. Multiplicar ${solT(q.D)} por ${q.S} da ${v}.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `${v} sí es lo que vale una parte, k. Falta multiplicarlo por la suma de los índices, ${q.S}.` },
      { id: 'mayor', valor: q.mayor, error: 'AT-CUAL', siFuera: v => `${v} está bien: es la parte mayor. Pero piden toda la suma repartida.` },
      { id: 'tres', valor: q.D * 3, error: 'MP-IGUAL', siFuera: v => `Las partes no son iguales: tomar la diferencia como si fuera cada parte da 3 × ${solT(q.D)} = ${v}.` },
    ], sol, 4);
  }
  // Proporcional frente a partes iguales (San Marcos 2024-II): cuánto más recibe el de mayor índice.
  function casoEq(r, idea = 'reparto') {
    for (let i = 0; i < 500; i++) {
      const ent = [r.ent(2, 9), r.ent(2, 9), r.ent(2, 9)];
      if (new Set(ent).size < 3 || mcd(mcd(ent[0], ent[1]), ent[2]) !== 1) continue;
      const S = ent[0] + ent[1] + ent[2], k = r.elegir([20, 30, 40, 50, 60, 100]), T = S * k, M = Math.max(...ent), m = Math.min(...ent), nom = r.elegir(NOMBRES);
      if (!entero(T / 3) || M * k - T / 3 <= 0 || usado(idea, `eq|${ent.join(',')}|${T}`)) continue;
      const jM = ent.indexOf(M);
      return { ent, S, k, T, M, m, nom, jM, mayor: M * k, igual: T / 3, extra: M * k - T / 3 };
    }
    throw new Error('casoEq');
  }
  const enunEq = q => `${listaY(q.nom)} reparten ${sol(q.T)} en forma directamente proporcional a sus edades: ${listaY(q.ent)} años. ¿Cuánto más recibe ${q.nom[q.jM]} que si se repartiera en partes iguales?`;
  function opcionesEq(q) {
    return opciones(q.extra, [
      { id: 'mayor', valor: q.mayor, error: 'AT-CUAL', siFuera: v => `${v} sí es lo que recibe ${q.nom[q.jM]}. Pero piden cuánto más que en partes iguales: falta restar ${sol(q.igual)}.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `Dividir ${solT(q.T)} entre ${q.S} está bien: ${v} es lo que vale cada año de edad, k. Falta multiplicarlo por ${q.M} y comparar con lo de partes iguales.` },
      { id: 'igual', valor: q.igual, error: 'MP-IGUAL', siFuera: v => `${v} es lo que tocaría en partes iguales. Piden la diferencia entre eso y lo que recibe de verdad.` },
      { id: 'mm', valor: q.mayor - q.m * q.k, error: 'AT-CUAL', siFuera: v => `Restar está bien, pero ${v} es lo que le lleva al que recibe menos, no a lo que tocaría en partes iguales.` },
      { id: 'divM', valor: q.T / q.M, error: 'MP-UNO', siFuera: v => `${solT(q.T)} ÷ ${q.M} = ${v} divide el total entre una edad; el reparto divide entre la suma de las edades.` },
    ], sol, 4);
  }

  const reparto = {
    id: 'reparto',
    titulo: 'Reparto directamente proporcional',
    pregunta: '¿Cómo se reparte un premio según lo que aportó cada uno?',
    temas: ['Reparto proporcional'],
    pieza: PZ,
    aprendizaje: 'Repartir DP a unos índices: cada parte entre su índice da lo mismo, k = total ÷ suma de índices. Escalar todos los índices no cambia nada.',
    actividad: 'Repartir el premio de la kermés según las horas de cada grupo.',
    // Lee: el premio, qué es repartir en forma proporcional y qué mirar. No dice qué pasa al cambiar la unidad (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El premio de la kermés', texto: 'Tres grupos atendieron los puestos de la kermés y ganaron un premio de S/ 1200. Acordaron repartirlo según las horas que atendió cada grupo: más horas, más premio.',
          pieza: PZ, dibujo: sobresFig([3, 2, 1], { montos: false }) },
        { titulo: 'Repartir en partes proporcionales', texto: 'Repartir en forma directamente proporcional a las horas es que cada hora reciba lo mismo. Es como las partes de una razón, pero entre tres o más. Las horas son los índices del reparto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las horas de cada grupo. Mira cuánto le toca a cada hora y si los tres sobres suman siempre el premio.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Tres grupos reparten S/ 1200 según las horas que atendió cada uno en la kermés. Cambia las horas de cada grupo.',
      mision: {
        texto: 'Haz que el grupo A reciba S/ 600 y el grupo B, S/ 400.',
        logrado: v => Math.abs(PREMIO * v.a / (v.a + v.b + v.c) - 600) < 1e-9 && Math.abs(PREMIO * v.b / (v.a + v.b + v.c) - 400) < 1e-9,
        bien: ['Listo: 6, 4 y 2 horas, y cada hora vale S/ 100.'],
        pista: 'A debe tener la mitad de todas las horas.',
      },
      voz: 'Mira cuánto vale una hora.',
      leyenda: [
        { s: O('h'), t: 'las horas de cada grupo: los índices' },
        { s: I('S/ 1200'), t: 'el premio que se reparte' },
        { s: K('por hora'), t: 'lo que recibe cada hora' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Horas de A', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'h', decimales: 0 },
        { id: 'b', etiqueta: 'Horas de B', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'h', decimales: 0 },
        { id: 'c', etiqueta: 'Horas de C', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'h', decimales: 0 },
      ],
      dibujo: v => sobresFig([v.a, v.b, v.c]),
      lectura: v => [I(sol(PREMIO)), ' ÷ ', O(`${v.a + v.b + v.c} h en total`), ' = ', K(`${sol(PREMIO / (v.a + v.b + v.c))} por hora`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'Tres grupos atendieron 2, 3 y 5 horas y reparten S/ 1000 según sus horas. Si cuentan el tiempo en minutos, 120, 180 y 300, ¿qué pasa con lo que recibe cada grupo?',
      datos: ['1 h = 60 min'],
      voz: 'Piensa en qué parte del total es cada grupo.',
      opciones: [
        { id: 'c', texto: 'Cada grupo recibe lo mismo que antes', correcta: true },
        { id: 'tot', texto: 'Cada uno recibe 60 veces más', error: 'MP-TOT', siFuera: 'Los índices sí se multiplican por 60, pero el premio sigue en S/ 1000: los sobres no pueden sumar 60 veces más.' },
        { id: 'igual', texto: 'Los tres reciben lo mismo', error: 'MP-IGUAL', siFuera: 'Cambiar la unidad no iguala el trabajo: el grupo de 300 minutos sigue atendiendo más que el de 120.' },
        { id: 'adi', texto: 'El grupo de 5 horas recibe más que antes', error: 'AR6', siFuera: 'La diferencia en minutos, 300 − 120 = 180, parece más grande que 5 − 2 = 3, pero el reparto mira la razón, y 300/120 = 5/2.' },
      ],
      dibujo: fig({ escena: 'sobres', total: { t: 'Premio: S/ 1000', papel: 'factor' }, sobres: [2, 3, 5].map((h, i) => ({ titulo: `Grupo ${'ABC'[i]}`, icono: 'grupo', indice: { t: `${h * 60} min`, papel: 'dato' }, monto: '?' })) }),
      revelar: fig({ escena: 'sobres', total: { t: 'Premio: S/ 1000', papel: 'factor' }, sobres: [2, 3, 5].map((h, i) => ({ titulo: `Grupo ${'ABC'[i]}`, icono: 'grupo', indice: { t: `${h * 60} min`, papel: 'dato' }, monto: { t: sol(100 * h), papel: 'seguro' } })), nota: [{ t: '120/600 = 2/10: la misma fracción', papel: 'seguro' }] }),
      coincide: 'Coincide: en horas o en minutos, cada grupo es la misma fracción del total.',
      noCoincide: 'Revisemos: ¿qué fracción del tiempo total atendió cada grupo?',
    },
    mira: {
      haz: ['Llena los sobres', 'Pasa las horas a minutos', 'Quita las fracciones'],
      pieza: PZ,
      datos: { escena: 'sobres', total: { t: 'Premio: S/ 1000', papel: 'factor' }, sobres: [2, 3, 5].map((h, i) => ({ titulo: `Grupo ${'ABC'[i]}`, icono: 'grupo', indice: { t: `${h} h: ${h * 60} min`, papel: 'dato' }, monto: { t: sol(100 * h), papel: 'seguro', desde: 1 } })) },
      voz: 'Lo que importa es la fracción de cada uno.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En horas, los tres grupos suman 10 horas. A cada hora le toca el premio entre 10: 100 soles.', ecuacion: ['1000 ÷ 10 = ', K('100')] },
        { estado: { corte: 1 }, texto: 'Cada grupo recibe sus horas por 100: 200, 300 y 500 soles, que suman el premio.', ecuacion: ['200 + 300 + 500 = 1000'] },
        { estado: { corte: 1 }, texto: 'En minutos, los tres suman 600, y cada grupo es la misma fracción del total que antes. Los sobres no cambian.', ecuacion: [fr(O('120'), '600'), ' = ', fr(O('2'), '10')] },
        { estado: { corte: 1 }, texto: 'Por eso se pueden multiplicar o dividir todos los índices por un mismo número. Con 1/2, 1/3 y 1/4, por 12 quedan 6, 4 y 3, sin fracciones.', ecuacion: [fr('1', '2'), ' × 12 = 6'] },
      ],
    },
    regla: {
      texto: 'Repartir un total T en forma directamente proporcional a a, b y c es que cada parte entre su índice dé lo mismo: k, el total entre la suma de índices. Cada parte es su índice por k. Multiplicar o dividir todos los índices por un mismo número no cambia el reparto: así se quitan las fracciones.',
      ecuacion: [fr(A_, a_), ' = ', fr(B_, b_), ' = ', fr(C_, c_), ' = ', fr(T_, [a_, ' + ', b_, ' + ', c_]), ' = ', Kk, SEP, fr(I('1200'), [O('6'), ' + ', O('4'), ' + ', O('2')]), ' = ', K('100')],
      condicion: 'los índices son positivos y están en la misma unidad, todos en horas o todos en minutos, y se reparte todo el total, sin que sobre nada.',
      voz: 'Cada unidad de índice recibe lo mismo.',
      dibujo: sobresFig([6, 4, 2]),
    },
    // En el mundo (4k): la participación de los trabajadores en las utilidades (D. Leg. 892, art. 2): la mitad DP a los
    // días trabajados y la otra mitad DP al sueldo. Sin los números de la Predice (2, 3 y 5 horas; S/ 1000).
    mundo: {
      hecho: 'Las utilidades se reparten por días y por sueldo',
      parrafos: [
        'En el Perú, las empresas con más de 20 trabajadores reparten cada año una parte de sus ganancias entre su personal. La ley manda dividir ese monto en dos mitades iguales.',
        ['La primera mitad se reparte en forma directamente proporcional a los días que trabajó cada uno en el año, y la segunda, a lo que ganó cada uno. Para la primera mitad:',
          { linea: ['lo de cada uno = mitad × sus días ÷ días de todos'] },
          'Así, quien trabajó medio año recibe, de esa mitad, la mitad de lo que recibe un compañero que trabajó el año entero.'],
      ],
      pregunta: {
        texto: 'Imagina una empresa con solo dos trabajadores. La mitad que se reparte por días es S/ 9000. Ana trabajó 300 días y Beto, 150. ¿Cuánto recibe Ana de esa mitad?',
        opciones: [
          { id: 'c', texto: 'S/ 6000', correcta: true },
          { id: 'igual', texto: 'S/ 4500', error: 'MP-IGUAL', siFuera: 'Repartir toda la mitad está bien, pero en partes iguales da 9000 ÷ 2 = 4500. La ley la reparte según los días.' },
          { id: 'beto', texto: 'S/ 3000', error: 'AT-CUAL', siFuera: 'La cuenta de 150 × 20 = 3000 está bien, pero es lo de Beto, que trabajó la mitad de días que Ana.' },
        ],
        porque: '300 + 150 = 450 días; cada día vale 9000 ÷ 450 = 20 soles. Ana recibe 300 × 20 = 6000 soles.',
      },
      // Búsqueda web (3 dic): D. Leg. 892, art. 2, literales a) y b): «50 % será distribuido en función a los días
      // laborados» y «50 % se distribuirá en proporción a las remuneraciones» (LP Derecho, El Peruano, Fondoempleo).
      // Se aplica a empresas de rentas de tercera categoría con más de 20 trabajadores (art. 1). No pude abrir el texto
      // oficial desde la sesión.
      fuente: 'D. Leg. 892 (1996), art. 2: la mitad según los días trabajados y la mitad según las remuneraciones.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoDif(r);
          return {
            enunciado: enunDif(q),
            datos: [D_REP],
            pasos: [
              { tipo: 'pide', texto: 'Piden la suma entera que se repartió.' },
              { tipo: 'datos', texto: `Los índices son ${listaY(q.ent)}. La parte mayor le lleva ${sol(q.D)} a la menor.` },
              { tipo: 'regla', texto: `Cada parte es su índice por k. La mayor tiene ${q.dIdx} partes más que la menor, y esas partes valen ${sol(q.D)}.`, ecuacion: [Kk, ` = ${solT(q.D)} ÷ ${q.dIdx} = `, K(solT(q.k))] },
              { tipo: 'cuentas', texto: 'El total es la suma de los índices por k.', ecuacion: [`(${q.ent.join(' + ')}) × ${q.k} = `, F(sol(q.T))] },
              { tipo: 'sentido', texto: `Comprueba: la mayor recibe ${sol(q.mayor)} y la menor ${sol(q.menor)}; la diferencia es ${sol(q.D)}.` },
            ],
            respuesta: [F(sol(q.T))],
          };
        }
        if (tipo === 2) {
          const q = casoEq(r);
          return {
            enunciado: enunEq(q),
            datos: [D_REP],
            pasos: [
              { tipo: 'pide', texto: `Piden cuánto más recibe ${q.nom[q.jM]} en este reparto que en uno en partes iguales.` },
              { tipo: 'datos', texto: `Edades: ${listaY(q.ent)}; suman ${q.S}.` },
              { tipo: 'regla', texto: 'Cada año de edad recibe lo mismo, k = total ÷ suma de edades.', ecuacion: [Kk, ` = ${solT(q.T)} ÷ ${q.S} = `, K(solT(q.k))] },
              { tipo: 'cuentas', texto: `${q.nom[q.jM]} recibe ${q.M} × ${q.k}; en partes iguales recibiría el total entre 3.`, ecuacion: [`${q.M} × ${q.k} = ${solT(q.mayor)}`, SEP, `${solT(q.T)} ÷ 3 = ${solT(q.igual)}`, SEP, `${solT(q.mayor)} − ${solT(q.igual)} = `, F(sol(q.extra))] },
              { tipo: 'sentido', texto: 'Tiene la mayor edad: recibe más que la parte igual, como debía.' },
            ],
            respuesta: [F(sol(q.extra))],
          };
        }
        const q = casoRep(r, 'reparto', s % 2 === 0);
        return {
          enunciado: enunRep(q),
          datos: q.frac ? [D_REP, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'] : [D_REP],
          pasos: [
            { tipo: 'pide', texto: `Piden lo que recibe ${q.nom[q.j]}.` },
            { tipo: 'datos', texto: q.frac ? `Los índices son fracciones: ${listaY(q.txt)}. Por el MCM de los denominadores quedan ${listaY(q.ent)}.` : `Los índices son ${listaY(q.ent)}, y suman ${q.S}.` },
            { tipo: 'regla', texto: 'Cada unidad de índice recibe lo mismo: k = total ÷ suma de índices.', ecuacion: [Kk, ` = ${solT(q.T)} ÷ ${q.S} = `, K(solT(q.k))] },
            { tipo: 'cuentas', texto: `${q.nom[q.j]} tiene ${q.ent[q.j]} ${plural(q.ent[q.j], 'unidad', 'unidades')} de índice.`, ecuacion: [`${q.ent[q.j]} × ${q.k} = `, F(sol(q.partes[q.j]))] },
            { tipo: 'sentido', texto: `Comprueba: ${q.partes.map(solT).join(' + ')} = ${solT(q.T)}.` },
          ],
          respuesta: [F(sol(q.partes[q.j]))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 una parte (índices enteros o con fracciones) · 1 el total desde la diferencia de
    // dos partes (San Marcos 2019-II) · 2 frente al reparto en partes iguales (San Marcos 2024-II). Cada distractor da su valor.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero suma los índices.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoDif(r), opcionesDif);
          return { pregunta: enunDif(q), datos: [D_REP], opciones: ops,
            solucion: { texto: `La diferencia vale ${q.dIdx} partes; así sale k, y el total es la suma de índices por k.`, ecuacion: [Kk, ` = ${solT(q.D)} ÷ ${q.dIdx} = ${solT(q.k)}`, SEP, `${q.S} × ${q.k} = `, F(sol(q.T))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoEq(r), opcionesEq);
          return { pregunta: enunEq(q), datos: [D_REP], opciones: ops,
            solucion: { texto: `k = total ÷ ${q.S}; se compara la parte de ${q.nom[q.jM]} con el total entre 3.`, ecuacion: [`${q.M} × ${q.k} = ${solT(q.mayor)}`, SEP, `${solT(q.mayor)} − ${solT(q.igual)} = `, F(sol(q.extra))] } };
        }
        const { c: q, ops } = conOpciones(() => casoRep(r, 'reparto', s % 2 === 1), opcionesRep);
        return { pregunta: enunRep(q), datos: q.frac ? [D_REP, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'] : [D_REP], opciones: ops,
          solucion: { texto: q.frac ? `Sin fracciones, los índices son ${listaY(q.ent)}. k = total ÷ ${q.S}.` : `k = total ÷ ${q.S}, y se multiplica por el índice.`, ecuacion: [Kk, ` = ${solT(q.T)} ÷ ${q.S} = ${solT(q.k)}`, SEP, `${q.ent[q.j]} × ${q.k} = `, F(sol(q.partes[q.j]))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Reparto directamente proporcional» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → S/ 200 · 2 → S/ 400 · 3 → 5 · 4 → S/ 150 · 5 → S/ 280 · 6 → S/ 600 · 7 → S/ 400 · 8 → S/ 480 · 9 → 6 · 10 → S/ 100 ·
  // 11 → S/ 1000 (A) · 12 → S/ 400 (E) · 13 → 200 (D) · 14 → 9 (C) · 15 → multiplicar por 4 (B).
  if (300 / 3 * 2 !== 200 || 900 / 9 * 4 !== 400 || 60 / 12 !== 5 || 90 / 3 * 5 !== 150 || 40 / 2 * 14 !== 280 || 1300 / 13 * 6 !== 600
    || 1400 / 14 * 4 !== 400 || 150 / 5 * 16 !== 480 || 20 / 20 * 6 !== 6 || 900 / 9 * 4 - 300 !== 100 || 250 / 5 * 20 !== 1000
    || 3600 / 36 * 16 - 1200 !== 400 || 540 / 27 * 10 !== 200 || 30 / 10 * 3 !== 9) throw new Error('ejemplos de la idea 5');
  const EJEMPLOS_RE = [
    ejemplo({ nivel: 1, titulo: 'Repartir entre dos', caso: 'rep|1,2|300|1',
      enunciado: 'Se reparten S/ 300 en forma directamente proporcional a 1 y 2. ¿Cuánto recibe la parte del 2?',
      datos: [D_REP],
      solucion: [{ texto: 'Los índices suman 3: cada unidad vale 300 ÷ 3 = 100.', ecuacion: ['2 × 100 = ', F('200')] }],
      respuesta: [F('S/ 200')] }),
    ejemplo({ nivel: 1, titulo: 'Repartir entre tres', caso: 'rep|2,3,4|900|2',
      enunciado: 'Se reparten S/ 900 en forma directamente proporcional a 2, 3 y 4. ¿Cuánto recibe la parte del 4?',
      datos: [D_REP],
      solucion: [{ texto: 'Los índices suman 9, así que k = 900 ÷ 9 = 100.', ecuacion: ['4 × 100 = ', F('400')] }],
      respuesta: [F('S/ 400')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que vale cada unidad', caso: 'krep|3,4,5|60',
      enunciado: 'Se reparten 60 caramelos en forma directamente proporcional a 3, 4 y 5. ¿Cuánto vale k?',
      datos: [D_REP],
      solucion: [{ texto: 'k es el total entre la suma de los índices.', ecuacion: [Kk, ' = 60 ÷ (3 + 4 + 5) = ', K('5')] }],
      respuesta: [Kk, ' = ', K('5')] }),
    ejemplo({ nivel: 1, titulo: 'De una parte a otra', caso: 'parte|3|90|5',
      enunciado: 'En un reparto directamente proporcional, a la parte del índice 3 le tocan S/ 90. ¿Cuánto le toca a la parte del índice 5?',
      datos: [D_REP],
      solucion: [{ texto: 'Cada unidad de índice recibe 90 ÷ 3 = 30.', ecuacion: ['5 × 30 = ', F('150')] }],
      respuesta: [F('S/ 150')] }),
    ejemplo({ nivel: 1, titulo: 'Desde una parte, el total', caso: 'total|2,5,7|40',
      enunciado: 'Un reparto directamente proporcional a 2, 5 y 7 le da S/ 40 a la parte del 2. ¿Cuánto se repartió?',
      datos: [D_REP],
      solucion: [{ texto: 'k = 40 ÷ 2 = 20. El total son 2 + 5 + 7 = 14 unidades.', ecuacion: ['14 × 20 = ', F('280')] }],
      respuesta: [F('S/ 280')] }),
    ejemplo({ nivel: 2, titulo: 'Índices con fracciones', caso: 'rep|1/2,1/3,1/4|1300|0',
      enunciado: 'Se reparten S/ 1300 en forma directamente proporcional a 1/2, 1/3 y 1/4. ¿Cuánto recibe la parte de 1/2?',
      datos: [D_REP, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
      solucion: [{ texto: 'Por 12, el MCM de los denominadores, los índices quedan 6, 4 y 3. Suman 13.', ecuacion: [fr('1', '2'), ' × 12 = 6'] },
        { texto: 'k = 1300 ÷ 13 = 100.', ecuacion: ['6 × 100 = ', F('600')] }],
      respuesta: [F('S/ 600')] }),
    ejemplo({ nivel: 2, titulo: 'Índices con decimales', caso: 'rep|1,5|1400',
      enunciado: 'Tres grupos reparten S/ 1400 según sus horas: 1,5 h, 2 h y 3,5 h. ¿Cuánto recibe el grupo de 2 h?',
      datos: [D_REP, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
      solucion: [{ texto: 'Por 2, los índices quedan 3, 4 y 7. Suman 14 y k = 1400 ÷ 14 = 100.', ecuacion: ['3 + 4 + 7 = 14'] },
        { texto: 'El grupo de 2 h tiene ahora 4 unidades.', ecuacion: ['4 × 100 = ', F('400')] }],
      respuesta: [F('S/ 400')] }),
    ejemplo({ nivel: 2, titulo: 'Desde la diferencia', caso: 'dif|5,3,8|150',
      enunciado: 'Una suma se reparte en forma directamente proporcional a 3, 5 y 8. La parte mayor excede a la menor en S/ 150. ¿Cuál es la suma?',
      datos: [D_REP],
      solucion: [{ texto: 'La mayor tiene 8 − 3 = 5 unidades más que la menor, y valen 150.', ecuacion: [Kk, ' = 150 ÷ 5 = ', K('30')] },
        { texto: 'La suma tiene 3 + 5 + 8 = 16 unidades.', ecuacion: ['16 × 30 = ', F('480')] }],
      respuesta: [F('S/ 480')] }),
    ejemplo({ nivel: 2, titulo: 'Delegados según votos', caso: 'votos|1800|1200|1000',
      enunciado: 'Un consejo de 20 delegados se reparte en forma directamente proporcional a los votos de tres listas: 1800, 1200 y 1000. ¿Cuántos delegados tiene la segunda lista?',
      datos: [D_REP],
      solucion: [{ texto: 'Dividiendo entre 200, los índices quedan 9, 6 y 5. Suman 20, así que k = 20 ÷ 20 = 1.', ecuacion: ['9 + 6 + 5 = 20'] },
        { texto: 'La segunda lista tiene 6 unidades.', ecuacion: ['6 × 1 = ', F('6')] }],
      respuesta: [F('6 delegados')] }),
    ejemplo({ nivel: 2, titulo: 'Frente a partes iguales', caso: 'eq|2,3,4|900',
      enunciado: 'Ana, Beto y Carla reparten S/ 900 en forma directamente proporcional a 2, 3 y 4. ¿Cuánto más recibe Carla que si se repartiera en partes iguales?',
      datos: [D_REP],
      solucion: [{ texto: 'k = 900 ÷ 9 = 100: Carla recibe 4 × 100 = 400. En partes iguales recibiría 900 ÷ 3 = 300.', ecuacion: ['400 − 300 = ', F('100')] }],
      respuesta: [F('S/ 100 más')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, D, C, B.
    ejemplo({ nivel: 3, titulo: 'El total desde la diferencia', caso: 'dif|7,4,9|250',
      enunciado: 'Una suma se reparte en forma directamente proporcional a 4, 7 y 9. La parte mayor excede a la menor en S/ 250. ¿Cuál es la suma repartida?',
      datos: [D_REP],
      alternativas: ['S/ 1000', 'S/ 5000', 'S/ 50', 'S/ 450', 'S/ 200'], correcta: 'S/ 1000',
      errores: { 'S/ 5000': 250 * 20, 'S/ 50': 250 / 5, 'S/ 450': 9 * 50, 'S/ 200': 4 * 50 },
      solucion: [{ texto: 'La mayor tiene 9 − 4 = 5 unidades más que la menor.', ecuacion: [Kk, ' = 250 ÷ 5 = ', K('50')] },
        { texto: 'Los índices suman 20.', ecuacion: ['20 × 50 = ', F('1000')] }],
      explica: '**B** multiplica 250 × 20 = 5000 sin hallar k; **C** da k = 50; **D** da la parte mayor, 9 × 50 = 450, y **E** da la menor, 4 × 50 = 200.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 1000')] }),
    ejemplo({ nivel: 3, titulo: 'Más que en partes iguales', caso: 'eq|8,12,16|3600',
      enunciado: 'Tres hermanos reparten S/ 3600 en forma directamente proporcional a sus edades: 8, 12 y 16 años. ¿Cuánto más recibe el mayor que si se repartiera en partes iguales?',
      datos: [D_REP],
      alternativas: ['S/ 1600', 'S/ 1200', 'S/ 800', 'S/ 225', 'S/ 400'], correcta: 'S/ 400',
      errores: { 'S/ 1600': 16 * 100, 'S/ 1200': 3600 / 3, 'S/ 800': 1600 - 800, 'S/ 225': 3600 / 16 },
      solucion: [{ texto: 'Las edades suman 36: k = 3600 ÷ 36 = 100. El mayor recibe 16 × 100 = 1600.', ecuacion: ['16 × 100 = 1600'] },
        { texto: 'En partes iguales recibiría 3600 ÷ 3 = 1200.', ecuacion: ['1600 − 1200 = ', F('400')] }],
      explica: '**A** da lo que recibe el mayor, 1600; **B** da la parte igual, 3600 ÷ 3 = 1200; **C** resta lo del menor, 1600 − 800 = 800, y **D** divide el total entre la edad del mayor: 3600 ÷ 16 = 225.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 400')] }),
    ejemplo({ nivel: 3, titulo: 'Fracciones de tres en tres', caso: 'rep|2/3,3/4,5/6|540|2',
      enunciado: 'Se reparten 540 caramelos en forma directamente proporcional a 2/3, 3/4 y 5/6. ¿Cuántos recibe la tercera parte, la de 5/6?',
      datos: [D_REP, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
      alternativas: ['180', '270', '249,23', '200', '160'], correcta: '200',
      errores: { 180: 540 / 3, 270: 540 * 5 / 10, '249,23': 540 * 6 / 13, 160: 540 / 27 * 8 },
      solucion: [{ texto: 'Por 12, los índices quedan 8, 9 y 10. Suman 27 y k = 540 ÷ 27 = 20.', ecuacion: ['8 + 9 + 10 = 27'] },
        { texto: 'La tercera tiene 10 unidades.', ecuacion: ['10 × 20 = ', F('200')] }],
      explica: '**A** reparte en partes iguales: 180; **B** suma solo los numeradores, 2 + 3 + 5 = 10: 540 × 5 ÷ 10 = 270; **C** usa los denominadores, 540 × 6 ÷ 13 ≈ 249,23, y **E** da lo del primero, 8 × 20 = 160.',
      respuesta: [{ negrita: 'D' }, ', ', F('200 caramelos')] }),
    ejemplo({ nivel: 3, titulo: 'Delegados de una asamblea', caso: 'votos|5000|3000|2000',
      enunciado: 'Una asamblea de 30 delegados se reparte en forma directamente proporcional a los votos de tres listas: 5000, 3000 y 2000. ¿Cuántos delegados tiene la lista de 3000 votos?',
      datos: [D_REP],
      alternativas: ['15', '6', '9', '10'], correcta: '9',
      errores: { 15: 30 / 10 * 5, 6: 30 / 10 * 2, 10: 30 / 3 },
      solucion: [{ texto: 'Dividiendo entre 1000, los índices son 5, 3 y 2. Suman 10: k = 30 ÷ 10 = 3.', ecuacion: ['5 + 3 + 2 = 10'] },
        { texto: 'La lista de 3000 tiene 3 unidades.', ecuacion: ['3 × 3 = ', F('9')] }],
      explica: '**A** da los de la lista de 5000: 5 × 3 = 15; **B**, los de la lista de 2000: 2 × 3 = 6, y **D** reparte en partes iguales: 30 ÷ 3 = 10.',
      respuesta: [{ negrita: 'C' }, ', ', F('9 delegados')] }),
    ejemplo({ nivel: 3, titulo: 'Qué no cambia el reparto', caso: 'cambio|2,3,5',
      enunciado: 'Se reparten S/ 600 en forma directamente proporcional a 2, 3 y 5. ¿Cuál de estos cambios no altera lo que recibe cada uno?',
      datos: [D_REP],
      alternativas: ['Sumar 1 a cada índice', 'Multiplicar cada índice por 4', 'Cambiar el 5 por un 6', 'Restar 1 a cada índice', 'Repartir S/ 700'], correcta: 'Multiplicar cada índice por 4',
      solucion: [{ texto: 'Por 4, los índices son 8, 12 y 20, que suman 40: k = 600 ÷ 40 = 15, y las partes siguen en 120, 180 y 300.', ecuacion: ['8 × 15 = 120', SEP, '2 × 60 = 120'] }],
      explica: '**A** cambia las razones: con 3, 4 y 6, la primera recibe 600 × 3 ÷ 13 ≈ 138,46; **C** y **D** también las cambian; **E** cambia el total.',
      respuesta: [{ negrita: 'B' }, ', ', F('multiplicar por 4')] }),
  ];
  reparto.ejemplos = EJEMPLOS_RE;
  juntar('reparto', EJEMPLOS_RE, ['rep|2,3,4|900|2', 'rep|1/2,1/3,1/4|1300|0', 'dif|5,3,8|150', 'dif|7,4,9|250', 'eq|8,12,16|3600', 'eq|2,3,4|900']);

  // ====================================================================================================================
  // ---------- Idea 6: reparto inverso y compuesto ----------
  // Objeto de la primera pantalla: la propina de S/ 120 de la abuela para sus tres nietos (arit-magnitudes, «sobres»).
  // Cambia: las edades. · Permanece: S/ 120. · Progresa: lo de cada sobre. · Se reserva: juntar un criterio directo y uno
  // inverso (Predice). · Debe verse: el menor recibe más, y edad × propina da lo mismo para los tres.
  const PROPINA = 120, NIETOS = ['Ana', 'Beto', 'Ceci'];
  const D_INV = 'Reparto IP a a, b y c: es un reparto DP a sus inversos 1/a, 1/b y 1/c.';
  const D_COMP = 'Reparto DP a unos índices e IP a otros: peso = producto de los directos ÷ producto de los inversos.';
  const D_CIA = 'Regla de compañía: la ganancia se reparte DP a capital × tiempo de cada socio.';
  const propinas = es => { const w = es.map(e => 1 / e), s = w[0] + w[1] + w[2]; return w.map(z => PROPINA * z / s); };
  const nietosFig = (es, o = {}) => {
    const ps = propinas(es);
    return fig({ escena: 'sobres', total: { t: `Propina: ${sol(PROPINA)}`, papel: 'factor' },
      sobres: es.map((e, i) => ({ titulo: NIETOS[i], icono: 'nieto', alto: e, indice: { t: `${e} años`, papel: 'dato' }, monto: o.montos === false ? '?' : sol(ps[i]) })) });
  };
  // Tipo 0: inverso a tres números.
  const INVS = [[2, 3, 6], [1, 2, 3], [2, 3, 4], [3, 4, 6], [1, 3, 4], [2, 5, 10], [4, 6, 12], [3, 6, 9], [2, 4, 5], [1, 2, 4]];
  function casoInv(r, idea = 'inverso-compuesto') {
    for (let i = 0; i < 500; i++) {
      const ind = r.elegir(INVS).slice(), m = ind.reduce(mcm, 1), w = ind.map(e => m / e), S = w[0] + w[1] + w[2];
      const k = r.elegir([10, 20, 25, 30, 40, 50, 60, 100]), T = S * k, j = r.ent(0, 2), nom = r.elegir(NOMBRES);
      for (let t = 2; t > 0; t--) { const u = Math.floor(r() * (t + 1)); [ind[t], ind[u]] = [ind[u], ind[t]]; }
      const w2 = ind.map(e => m / e);
      if (usado(idea, `inv|${ind.join(',')}|${T}|${j}`)) continue;
      return { ind, m, w: w2, S, k, T, j, nom, partes: w2.map(z => z * k) };
    }
    throw new Error('casoInv');
  }
  const enunInv = q => `Se reparten ${sol(q.T)} entre ${listaY(q.nom)}, en forma inversamente proporcional a ${listaY(q.ind)}. ¿Cuánto recibe ${q.nom[q.j]}?`;
  function opcionesInv(q) {
    const sd = q.ind[0] + q.ind[1] + q.ind[2];
    return opciones(q.partes[q.j], [
      { id: 'dir', valor: q.T * q.ind[q.j] / sd, error: 'AR10', siFuera: v => `Sumar los índices y repartir está bien para un reparto directo. Este es inverso: hecho como directo, ${q.nom[q.j]} recibe ${v}.` },
      { id: 'igual', valor: q.T / 3, error: 'MP-IGUAL', siFuera: v => `Repartir todo está bien, pero en partes iguales da ${v}: el reparto depende de los índices.` },
      { id: 'k', valor: q.k, error: 'MP-UNO', siFuera: v => `${v} sí es lo que vale cada parte. Falta multiplicarlo por ${q.w[q.j]}, el inverso de ${q.ind[q.j]} sin fracción.` },
      { id: 'otro', valor: q.partes[(q.j + 1) % 3], error: 'AT-CUAL', siFuera: v => `${v} está bien calculado, pero es lo que recibe ${q.nom[(q.j + 1) % 3]}, no ${q.nom[q.j]}.` },
    ], sol, 4);
  }
  // Tipo 1: DP a los aciertos e IP a los errores (San Marcos 2027-I). Dos personas; se pide la parte de la primera.
  function casoComp(r, idea = 'inverso-compuesto') {
    for (let i = 0; i < 500; i++) {
      const a1 = r.ent(6, 20), e1 = r.ent(1, 8), a2 = r.ent(6, 20), e2 = r.ent(1, 8);
      const w1 = a1 / e1, w2 = a2 / e2, g = r.elegir([600, 900, 1200, 1500, 1800, 2000, 2400, 3000, 3600]);
      const p1 = g * w1 / (w1 + w2), nom = r.elegir(NOMBRES);
      if (a1 === a2 || e1 === e2 || Math.abs(w1 - w2) < 1e-9 || !entero(p1) || usado(idea, `comp|${a1}|${e1}|${a2}|${e2}|${g}`)) continue;
      return { a1, e1, a2, e2, w1, w2, g, p1, p2: g - p1, nom };
    }
    throw new Error('casoComp');
  }
  const enunComp = q => `Se reparten ${sol(q.g)} entre ${q.nom[0]} y ${q.nom[1]}, en forma DP a sus aciertos e IP a sus errores. ${q.nom[0]} tuvo ${q.a1} aciertos y ${q.e1} ${plural(q.e1, 'error', 'errores')}; ${q.nom[1]}, ${q.a2} aciertos y ${q.e2} ${plural(q.e2, 'error', 'errores')}. ¿Cuánto recibe ${q.nom[0]}?`;
  function opcionesComp(q) {
    return opciones(q.p1, [
      { id: 'soloA', valor: q.g * q.a1 / (q.a1 + q.a2), error: 'MP-SOLOUNO', siFuera: v => `Repartir según los aciertos está bien, pero faltan los errores: solo con aciertos, ${q.nom[0]} recibe ${v}.` },
      { id: 'soloE', valor: q.g * (1 / q.e1) / (1 / q.e1 + 1 / q.e2), error: 'MP-SOLOUNO', siFuera: v => `Usar los errores en forma inversa está bien, pero faltan los aciertos: así ${q.nom[0]} recibe ${v}.` },
      { id: 'mult', valor: q.g * q.a1 * q.e1 / (q.a1 * q.e1 + q.a2 * q.e2), error: 'AR10', siFuera: v => `Los aciertos están bien, pero los errores son IP: van dividiendo, no multiplicando. Multiplicados dan ${v}.` },
      { id: 'igual', valor: q.g / 2, error: 'MP-IGUAL', siFuera: v => `Repartir todo está bien, pero en partes iguales da ${v}: el reparto depende de aciertos y errores.` },
    ], sol, 4);
  }
  // Tipo 2: regla de compañía, capital × meses (San Marcos 2023-II).
  function casoCia(r, idea = 'inverso-compuesto') {
    for (let i = 0; i < 500; i++) {
      const c1 = r.elegir([2000, 3000, 4000, 5000, 6000, 8000]), m1 = r.ent(3, 12), c2 = r.elegir([2000, 3000, 4000, 5000, 6000, 8000]), m2 = r.ent(3, 12);
      const w1 = c1 * m1, w2 = c2 * m2, g = r.elegir([1800, 2400, 3000, 3500, 4200, 4500, 5000, 6000]), p1 = g * w1 / (w1 + w2), nom = r.elegir(NOMBRES);
      if (c1 === c2 || m1 === m2 || w1 === w2 || !entero(p1) || usado(idea, `cia|${c1}|${m1}|${c2}|${m2}|${g}`)) continue;
      return { c1, m1, c2, m2, w1, w2, g, p1, p2: g - p1, nom };
    }
    throw new Error('casoCia');
  }
  const enunCia = q => `${q.nom[0]} puso S/ ${q.c1} en un negocio durante ${q.m1} meses y ${q.nom[1]}, S/ ${q.c2} durante ${q.m2} meses. Ganaron ${sol(q.g)}. ¿Cuánto le toca a ${q.nom[0]}?`;
  function opcionesCia(q) {
    return opciones(q.p1, [
      { id: 'soloC', valor: q.g * q.c1 / (q.c1 + q.c2), error: 'MP-SOLOUNO', siFuera: v => `Repartir según el capital está bien, pero falta el tiempo: solo con capitales, ${q.nom[0]} recibe ${v}.` },
      { id: 'soloM', valor: q.g * q.m1 / (q.m1 + q.m2), error: 'MP-SOLOUNO', siFuera: v => `Repartir según los meses está bien, pero falta el capital: solo con meses, ${q.nom[0]} recibe ${v}.` },
      { id: 'igual', valor: q.g / 2, error: 'MP-IGUAL', siFuera: v => `Repartir toda la ganancia está bien, pero en partes iguales da ${v}: cuenta lo que puso cada uno y por cuánto tiempo.` },
      { id: 'otro', valor: q.p2, error: 'AT-CUAL', siFuera: v => `${v} está bien calculado, pero es lo que le toca a ${q.nom[1]}.` },
    ], sol, 4);
  }

  const inversoCompuesto = {
    id: 'inverso-compuesto',
    titulo: 'Reparto inverso y compuesto',
    pregunta: '¿Cómo se reparte si al número menor le debe tocar más?',
    temas: ['Reparto inverso y compuesto', 'Regla de compañía'],
    pieza: PZ,
    aprendizaje: 'El reparto inverso es directo a los inversos; el compuesto usa directos entre inversos; en compañía, capital × tiempo.',
    actividad: 'Repartir la propina de la abuela entre sus nietos según sus edades.',
    // Lee: la propina, qué es el inverso y qué mirar. No junta criterios directos e inversos (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La propina de la abuela', texto: 'La abuela reparte S/ 120 de propina entre sus tres nietos. Quiere que el más pequeño reciba más, así que reparte en forma inversamente proporcional a sus edades.',
          pieza: PZ, dibujo: nietosFig([3, 4, 6], { montos: false }) },
        { titulo: 'El inverso de un número', texto: 'El inverso de un número es 1 dividido entre ese número: el de 2 es 1/2 y el de 3 es 1/3. Cuanto mayor es el número, menor es su inverso.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las edades y mira quién recibe más. Multiplica la edad de cada nieto por lo que recibe y compara.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La abuela reparte S/ 120 entre sus nietos en forma inversa a sus edades. Cambia las edades y mira los sobres.',
      mision: {
        texto: 'Haz que los nietos reciban S/ 60, S/ 40 y S/ 20.',
        logrado: v => { const p = propinas([v.a, v.b, v.c]); return Math.abs(p[0] - 60) < 1e-9 && Math.abs(p[1] - 40) < 1e-9 && Math.abs(p[2] - 20) < 1e-9; },
        bien: ['Listo: 2, 3 y 6 años. Edad por lo que recibe da 120 en los tres.'],
        pista: 'Ana recibe el triple que Ceci: su edad debe ser la tercera parte.',
      },
      voz: 'Multiplica la edad por lo que recibe cada nieto.',
      leyenda: [
        { s: O('años'), t: 'la edad de cada nieto: el índice' },
        { s: I('S/'), t: 'lo que recibe cada uno' },
        { s: K('edad × lo que recibe'), t: 'igual para los tres' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Edad de Ana', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'años', decimales: 0 },
        { id: 'b', etiqueta: 'Edad de Beto', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 4, unidad: 'años', decimales: 0 },
        { id: 'c', etiqueta: 'Edad de Ceci', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 6, unidad: 'años', decimales: 0 },
      ],
      dibujo: v => nietosFig([v.a, v.b, v.c]),
      lectura: v => {
        const p = propinas([v.a, v.b, v.c]), exacto = [0, 1].every(i => entero(p[i] * 100));
        return [O(String(v.a)), ' × ', I(solT(p[0])), exacto ? ' = ' : ' ≈ ', O(String(v.b)), ' × ', I(solT(p[1])), ': ', K('edad × lo que recibe'), ' no cambia'];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un premio se reparte en forma directamente proporcional a los aciertos e inversamente proporcional a los errores. Rosa tuvo 9 aciertos y 3 errores; Iván, 4 aciertos y 1 error. ¿Quién recibe más?',
      datos: ['Rosa: 9 aciertos y 3 errores.', 'Iván: 4 aciertos y 1 error.'],
      voz: 'Mira los aciertos y los errores juntos.',
      opciones: [
        { id: 'c', texto: 'Recibe más Iván', correcta: true },
        { id: 'rosa', texto: 'Recibe más Rosa', error: 'MP-SOLOUNO', siFuera: 'Rosa acertó más, sí, pero también tuvo el triple de errores que Iván, y sus aciertos no llegan al triple de los de él.' },
        { id: 'igual', texto: 'Reciben lo mismo', error: 'MP-IGUAL', siFuera: 'Rosa tiene más aciertos e Iván menos errores, pero no se compensan: Rosa no llega al triple de aciertos de Iván y sí tiene el triple de errores.' },
        { id: 'falta', texto: 'No se sabe sin el monto del premio', error: 'AT-SUFICIENCIA', siFuera: 'El monto cambia cuánto recibe cada uno, pero no quién recibe más: eso lo deciden los aciertos y los errores.' },
      ],
      dibujo: fig({ escena: 'tabla', columnas: [{ t: '' }, { t: 'aciertos', papel: 'dato' }, { t: 'errores', papel: 'dato' }], filas: [['Rosa', '9', '3'], ['Iván', '4', '1']] }),
      revelar: fig({ escena: 'tabla', columnas: [{ t: '' }, { t: 'aciertos', papel: 'dato' }, { t: 'errores', papel: 'dato' }, { t: 'peso' }], filas: [['Rosa', '9', '3', '3'], ['Iván', '4', '1', { t: '4', papel: 'seguro' }]], nota: [{ t: 'Peso: aciertos ÷ errores', papel: 'seguro' }] }),
      coincide: 'Coincide: Rosa pesa 9 ÷ 3 = 3 e Iván, 4 ÷ 1 = 4. Iván recibe más.',
      noCoincide: 'Revisemos: lo directo multiplica y lo inverso divide. ¿Cuánto pesa cada uno?',
    },
    mira: {
      haz: ['Reparte según el peso', 'Dale la vuelta a los índices', 'Reparte entre socios'],
      pieza: PZ,
      datos: { escena: 'tabla', columnas: [{ t: '' }, { t: 'aciertos', papel: 'dato' }, { t: 'errores', papel: 'dato' }, { t: 'peso' }],
        filas: [['Rosa', '9', '3', '3'], ['Iván', '4', '1', { t: '4', papel: 'seguro' }]] },
      voz: 'Lo directo va arriba; lo inverso, abajo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Lo inverso a los errores pasa abajo: el peso de cada uno es sus aciertos entre sus errores.', ecuacion: [fr(O('9'), O('3')), ' = 3', SEP, fr(O('4'), O('1')), ' = 4'] },
        { estado: { corte: 0 }, texto: 'Iván pesa 4 y Rosa 3: Iván recibe más. Si el premio fuera S/ 700, los pesos suman 7 y cada unidad de peso valdría 100.', ecuacion: ['3 × 100 = 300', SEP, '4 × 100 = 400'] },
        { estado: { corte: 0 }, texto: 'Un reparto inverso es un reparto directo a los inversos. Inverso a 2, 3 y 6 es directo a 1/2, 1/3 y 1/6; por 6, a 3, 2 y 1.', ecuacion: [fr('1', '2'), ' × 6 = 3'] },
        { estado: { corte: 0 }, texto: 'En la regla de compañía, una ganancia se reparte entre socios en forma directa al capital y al tiempo: el peso es capital por meses.', ecuacion: ['3000 × 8 = 24000'] },
      ],
    },
    regla: {
      texto: 'Un reparto inverso a a, b y c es directo a sus inversos 1/a, 1/b y 1/c, multiplicados por un número que quite las fracciones. En un reparto compuesto, el peso es lo directo entre lo inverso. En la regla de compañía (una ganancia entre socios), el peso es capital × tiempo.',
      ecuacion: ['peso = ', fr('lo directo', 'lo inverso'), SEP, fr(O('9'), O('3')), ' = 3', SEP, fr(O('4'), O('1')), ' = 4'],
      condicion: 'las cantidades del criterio inverso (las edades, los errores) son distintas de 0, cada criterio está en una sola unidad, y se reparte todo el total entre los pesos.',
      voz: 'Primero los pesos; después, el reparto.',
      dibujo: fig({ escena: 'tabla', columnas: [{ t: '' }, { t: 'aciertos', papel: 'dato' }, { t: 'errores', papel: 'dato' }, { t: 'peso' }], filas: [['Rosa', '9', '3', '3'], ['Iván', '4', '1', '4']] }),
    },
    // En el mundo (4k): mapas de lluvia por distancia inversa (Shepard, 1968): cada estación pesa en forma inversa a su
    // distancia. Sin los números de la Predice (Rosa e Iván).
    mundo: {
      hecho: 'En un mapa de lluvia, la estación cercana pesa más',
      parrafos: [
        'Los mapas de lluvia se dibujan con los datos de unas pocas estaciones que miden cuánto llueve. Para estimar la lluvia de un lugar sin estación, un método muy usado, propuesto por Donald Shepard en 1968, mezcla los datos de las estaciones vecinas.',
        ['En su forma más simple, cada estación pesa en forma inversamente proporcional a su distancia al lugar: la cercana cuenta más que la lejana. Con dos estaciones a 2 km y a 6 km:',
          { linea: ['pesos 1/2 y 1/6; por 6: 3 y 1'] },
          'Así, la estación que está a 2 km cuenta tres veces más que la de 6 km en la estimación.'],
      ],
      pregunta: {
        texto: 'Dos estaciones están a 3 km y a 9 km de un pueblo. Con pesos inversamente proporcionales a la distancia, ¿qué fracción de la estimación aporta la estación de 3 km?',
        opciones: [
          { id: 'c', texto: '3/4', correcta: true },
          { id: 'dir', texto: '1/4', error: 'AR10', siFuera: 'Repartir según las distancias está bien para un reparto directo, pero aquí es inverso: 3 de 3 + 9 = 12 da 1/4, y la cercana pesaría menos.' },
          { id: 'igual', texto: '1/2', error: 'MP-IGUAL', siFuera: 'Repartir entre las dos está bien, pero no en mitades: la estación más cercana tiene que pesar más.' },
        ],
        porque: 'Los pesos son 1/3 y 1/9; por 9 quedan 3 y 1. La estación de 3 km aporta 3 de 4 partes: 3/4.',
      },
      // Búsqueda (3 dic): D. Shepard, «A two-dimensional interpolation function for irregularly-spaced data», Proceedings
      // of the 1968 ACM National Conference, 517–524. Shepard usó sobre todo pesos 1/d²; la forma con 1/d es la más simple
      // del mismo método, y así lo dice el texto («en su forma más simple»).
      fuente: 'D. Shepard, «A two-dimensional interpolation function for irregularly-spaced data», ACM (1968).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoComp(r);
          return {
            enunciado: enunComp(q),
            datos: [D_COMP],
            pasos: [
              { tipo: 'pide', texto: `Piden lo que recibe ${q.nom[0]}.` },
              { tipo: 'datos', texto: `Los aciertos son índices directos; los errores, inversos.` },
              { tipo: 'regla', texto: 'El peso de cada uno es aciertos entre errores.', ecuacion: [fr(O(q.a1), O(q.e1)), ` = ${f2(q.w1)}`, SEP, fr(O(q.a2), O(q.e2)), ` = ${f2(q.w2)}`] },
              { tipo: 'cuentas', texto: `${q.nom[0]} recibe su peso entre la suma de los pesos, por el total. Para no usar decimales, los dos pesos se multiplican por ${q.e1 * q.e2}: quedan ${q.a1 * q.e2} y ${q.a2 * q.e1}.`, ecuacion: [`${solT(q.g)} × ${q.a1 * q.e2} ÷ (${q.a1 * q.e2} + ${q.a2 * q.e1}) = `, F(sol(q.p1))] },
              { tipo: 'sentido', texto: `${q.w1 > q.w2 ? `${q.nom[0]} pesa más y recibe más` : `${q.nom[0]} pesa menos y recibe menos`} de la mitad de ${sol(q.g)}.` },
            ],
            respuesta: [F(sol(q.p1))],
          };
        }
        if (tipo === 2) {
          const q = casoCia(r);
          return {
            enunciado: enunCia(q),
            datos: [D_CIA],
            pasos: [
              { tipo: 'pide', texto: `Piden la parte de la ganancia que le toca a ${q.nom[0]}.` },
              { tipo: 'datos', texto: `${q.nom[0]}: S/ ${q.c1} por ${q.m1} meses. ${q.nom[1]}: S/ ${q.c2} por ${q.m2} meses.` },
              { tipo: 'regla', texto: 'El peso de cada socio es capital × meses.', ecuacion: [`${q.c1} × ${q.m1} = ${q.w1}`, SEP, `${q.c2} × ${q.m2} = ${q.w2}`] },
              { tipo: 'cuentas', texto: `${q.nom[0]} recibe su peso entre la suma de los pesos, por la ganancia.`, ecuacion: [`${solT(q.g)} × ${q.w1} ÷ ${q.w1 + q.w2} = `, F(sol(q.p1))] },
              { tipo: 'sentido', texto: `Comprueba: ${solT(q.p1)} + ${solT(q.p2)} = ${solT(q.g)}.` },
            ],
            respuesta: [F(sol(q.p1))],
          };
        }
        const q = casoInv(r);
        return {
          enunciado: enunInv(q),
          datos: [D_INV, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
          pasos: [
            { tipo: 'pide', texto: `Piden lo que recibe ${q.nom[q.j]}.` },
            { tipo: 'datos', texto: `Inverso a ${listaY(q.ind)} es directo a sus inversos. Por ${q.m}, quedan ${listaY(q.w)}.` },
            { tipo: 'regla', texto: 'Ya es un reparto directo: k = total ÷ suma de índices.', ecuacion: [Kk, ` = ${solT(q.T)} ÷ ${q.S} = `, K(solT(q.k))] },
            { tipo: 'cuentas', texto: `${q.nom[q.j]} tiene ${q.w[q.j]} ${plural(q.w[q.j], 'unidad', 'unidades')}.`, ecuacion: [`${q.w[q.j]} × ${q.k} = `, F(sol(q.partes[q.j]))] },
            { tipo: 'sentido', texto: 'Comprueba: índice × parte da lo mismo para los tres, como en una IP.' },
          ],
          respuesta: [F(sol(q.partes[q.j]))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 inverso a tres números · 1 DP a aciertos e IP a errores (San Marcos 2027-I) ·
    // 2 regla de compañía (San Marcos 2023-II). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero el peso de cada uno.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoComp(r), opcionesComp);
          return { pregunta: enunComp(q), datos: [D_COMP], opciones: ops,
            solucion: { texto: `Peso: aciertos entre errores. Para no usar decimales, los dos pesos se multiplican por ${q.e1 * q.e2}: quedan ${q.a1 * q.e2} y ${q.a2 * q.e1}. Se reparte el total según los pesos.`, ecuacion: [`${solT(q.g)} × ${q.a1 * q.e2} ÷ (${q.a1 * q.e2} + ${q.a2 * q.e1}) = `, F(sol(q.p1))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoCia(r), opcionesCia);
          return { pregunta: enunCia(q), datos: [D_CIA], opciones: ops,
            solucion: { texto: 'Peso de cada socio: capital × meses. Se reparte la ganancia según los pesos.', ecuacion: [`${q.c1} × ${q.m1} = ${q.w1}`, SEP, `${solT(q.g)} × ${q.w1} ÷ ${q.w1 + q.w2} = `, F(sol(q.p1))] } };
        }
        const { c: q, ops } = conOpciones(() => casoInv(r), opcionesInv);
        return { pregunta: enunInv(q), datos: [D_INV, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'], opciones: ops,
          solucion: { texto: `Directo a los inversos; por ${q.m}, a ${listaY(q.w)}.`, ecuacion: [Kk, ` = ${solT(q.T)} ÷ ${q.S} = ${solT(q.k)}`, SEP, `${q.w[q.j]} × ${q.k} = `, F(sol(q.partes[q.j]))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Reparto inverso y compuesto» ----------
  // Comprobados al cargar y aparte en scratchpad e13/aritmetica/cuentas.py:
  // 1 → S/ 200 · 2 → 1/4 y 3 · 3 → S/ 100 · 4 → 12000 · 5 → 3 · 6 → S/ 400 · 7 → S/ 2400 · 8 → S/ 840 · 9 → S/ 3200 · 10 → S/ 450 ·
  // 11 → S/ 1300 (C) · 12 → S/ 2400 (E) · 13 → S/ 600 (A) · 14 → S/ 2000 (D) · 15 → S/ 280 (B).
  if (300 * 2 / 3 !== 200 || 600 / 6 * 1 !== 100 || 2000 * 6 !== 12000 || 12 / 4 !== 3 || 900 / 9 * 4 !== 400 || 3600 * 24000 / 36000 !== 2400
    || 1400 / 5 * 3 !== 840 || 9200 * 32000 / 92000 !== 3200 || 1350 / 9 * 3 !== 450 || 3900 / 3 * 2 - 3900 / 3 !== 1300
    || 4000 * 6000 / 10000 !== 2400 || 2600 / 13 * 3 !== 600 || 5000 * 24 / 60 !== 2000 || 700 / 5 * 2 !== 280) throw new Error('ejemplos de la idea 6');
  const EJEMPLOS_IC = [
    ejemplo({ nivel: 1, titulo: 'Inverso a dos números', caso: 'inv|1,2|300|0',
      enunciado: 'Se reparten S/ 300 en forma inversamente proporcional a 1 y 2. ¿Cuánto recibe la parte del 1?',
      datos: [D_INV],
      solucion: [{ texto: 'Los inversos son 1 y 1/2; por 2, quedan 2 y 1. Suman 3: cada unidad vale 100.', ecuacion: ['2 × 100 = ', F('200')] }],
      respuesta: [F('S/ 200')] }),
    ejemplo({ nivel: 1, titulo: 'El inverso de un número', caso: 'inverso|4|1/3',
      enunciado: '¿Cuál es el inverso de 4? ¿Y el de 1/3?',
      datos: ['El inverso de un número distinto de 0 es 1 dividido entre él.'],
      solucion: [{ texto: '1 entre 4 es 1/4. 1 entre 1/3 es 3, porque 1/3 cabe 3 veces en 1.', ecuacion: ['4 × ', fr('1', '4'), ' = 1', SEP, fr('1', '3'), ' × 3 = 1'] }],
      respuesta: [F('1/4 y 3')] }),
    ejemplo({ nivel: 1, titulo: 'Inverso a tres números', caso: 'inv|2,3,6|600|2',
      enunciado: 'Se reparten S/ 600 en forma inversamente proporcional a 2, 3 y 6. ¿Cuánto recibe la parte del 6?',
      datos: [D_INV],
      solucion: [{ texto: 'Inversos: 1/2, 1/3 y 1/6; por 6, quedan 3, 2 y 1. Suman 6, y cada unidad vale 600 ÷ 6.', ecuacion: ['600 ÷ 6 = 100', SEP, '1 × 100 = ', F('100')] }],
      respuesta: [F('S/ 100')] }),
    ejemplo({ nivel: 1, titulo: 'Capital por tiempo', caso: 'peso|2000|6',
      enunciado: 'En una sociedad, Ana puso S/ 2000 durante 6 meses. ¿Cuál es su peso en la regla de compañía?',
      datos: [D_CIA],
      solucion: [{ texto: 'El peso es capital por meses.', ecuacion: ['2000 × 6 = ', F('12000')] }],
      respuesta: [F('12000')] }),
    ejemplo({ nivel: 1, titulo: 'Directo entre inverso', caso: 'pesoAE|12|4',
      enunciado: 'Un reparto es DP a los aciertos e IP a los errores. ¿Cuál es el peso de quien tuvo 12 aciertos y 4 errores?',
      datos: [D_COMP],
      solucion: [{ texto: 'Lo directo arriba, lo inverso abajo.', ecuacion: [fr(O('12'), O('4')), ' = ', F('3')] }],
      respuesta: [F('3')] }),
    ejemplo({ nivel: 2, titulo: 'Inverso a fracciones', caso: 'inv|frac|900',
      enunciado: 'Se reparten S/ 900 en forma inversamente proporcional a 1/2, 1/3 y 1/4. ¿Cuánto recibe la parte de 1/4?',
      datos: [D_INV],
      solucion: [{ texto: 'Los inversos de 1/2, 1/3 y 1/4 son 2, 3 y 4. Suman 9: k = 900 ÷ 9 = 100.', ecuacion: ['4 × 100 = ', F('400')] }],
      respuesta: [F('S/ 400')] }),
    ejemplo({ nivel: 2, titulo: 'Dos socios', caso: 'cia|3000|8|4000|3|3600',
      enunciado: 'Ana puso S/ 3000 en un negocio durante 8 meses y Beto, S/ 4000 durante 3 meses. Ganaron S/ 3600. ¿Cuánto le toca a Ana?',
      datos: [D_CIA],
      solucion: [{ texto: 'Pesos: capital por meses.', ecuacion: ['3000 × 8 = 24000', SEP, '4000 × 3 = 12000'] },
        { texto: 'Ana tiene 2 de cada 3 partes.', ecuacion: ['3600 × 24000 ÷ 36000 = ', F('2400')] }],
      respuesta: [F('S/ 2400')] }),
    ejemplo({ nivel: 2, titulo: 'Directo e inverso a la vez', caso: 'comp|2,3|4,9|1400',
      enunciado: 'Se reparten S/ 1400 entre dos, en forma DP a 2 y 3, e IP a 4 y 9. ¿Cuánto recibe el primero?',
      datos: [D_COMP],
      solucion: [{ texto: 'Pesos: 2/4 = 1/2 y 3/9 = 1/3. Por 6, quedan 3 y 2.', ecuacion: [fr('2', '4'), ' × 6 = 3', SEP, fr('3', '9'), ' × 6 = 2'] },
        { texto: 'Suman 5: k = 1400 ÷ 5 = 280.', ecuacion: ['3 × 280 = ', F('840')] }],
      respuesta: [F('S/ 840')] }),
    ejemplo({ nivel: 2, titulo: 'Un socio que entra después', caso: 'cia2|5000|4000|4|9200',
      enunciado: 'Ana abre un negocio con S/ 5000. A los 4 meses entra Beto con S/ 4000. Al cumplirse el año, ganan S/ 9200. ¿Cuánto le toca a Beto?',
      datos: [D_CIA, '1 año = 12 meses'],
      solucion: [{ texto: 'Ana estuvo 12 meses y Beto, 8.', ecuacion: ['5000 × 12 = 60000', SEP, '4000 × 8 = 32000'] },
        { texto: 'Beto tiene 32000 de 92000.', ecuacion: ['9200 × 32000 ÷ 92000 = ', F('3200')] }],
      respuesta: [F('S/ 3200')] }),
    ejemplo({ nivel: 2, titulo: 'Inverso a 3, 4 y 6', caso: 'inv|3,4,6|1350|1',
      enunciado: 'Se reparten S/ 1350 en forma inversamente proporcional a 3, 4 y 6. ¿Cuánto recibe la parte del 4?',
      datos: [D_INV, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
      solucion: [{ texto: 'Por 12, los inversos 1/3, 1/4 y 1/6 quedan 4, 3 y 2. Suman 9: k = 150.', ecuacion: ['4 + 3 + 2 = 9'] },
        { texto: 'La parte del 4 tiene 3 unidades.', ecuacion: ['3 × 150 = ', F('450')] }],
      respuesta: [F('S/ 450')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, E, A, D, B.
    ejemplo({ nivel: 3, titulo: 'Aciertos y errores', caso: 'comp|16|4|12|6|3900',
      enunciado: 'Se reparten S/ 3900 entre Ana y Beto, en forma DP a sus aciertos e IP a sus errores. Ana: 16 aciertos y 4 errores; Beto: 12 aciertos y 6 errores. ¿Cuánto más recibe Ana que Beto?',
      datos: [D_COMP],
      alternativas: ['S/ 2600', 'S/ 557,14', 'S/ 1300', 'S/ 780', 'S/ 229,41'], correcta: 'S/ 1300',
      errores: { 'S/ 2600': 3900 * 2 / 3, 'S/ 557,14': 3900 * 16 / 28 - 3900 * 12 / 28, 'S/ 780': 3900 * 0.6 - 3900 * 0.4, 'S/ 229,41': 3900 * 72 / 136 - 3900 * 64 / 136 },
      solucion: [{ texto: 'Pesos: 16 ÷ 4 = 4 y 12 ÷ 6 = 2. Ana tiene 2 de cada 3 partes.', ecuacion: ['3900 ÷ 3 = 1300'] },
        { texto: 'Ana recibe 2600 y Beto 1300.', ecuacion: ['2600 − 1300 = ', F('1300')] }],
      explica: '**A** da lo de Ana, 2600; **B** reparte solo por aciertos, 16 a 12, y da ≈ 557,14; **D** reparte solo por errores en forma inversa, 3 a 2: 2340 − 1560 = 780, y **E** multiplica aciertos por errores, 64 a 72: Beto recibiría ≈ 229,41 más.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 1300 más')] }),
    ejemplo({ nivel: 3, titulo: 'Capitales con diferencia', caso: 'cia|dif|2000|10000|4000',
      enunciado: 'Dos socios ponen entre los dos S/ 10000, y el capital de A excede al de B en S/ 2000. Están el mismo tiempo y ganan S/ 4000. ¿Cuánto gana A?',
      datos: [D_CIA],
      alternativas: ['S/ 2000', 'S/ 1600', 'S/ 2666,67', 'S/ 6000', 'S/ 2400'], correcta: 'S/ 2400',
      errores: { 'S/ 2000': 4000 / 2, 'S/ 1600': 4000 * 4000 / 10000, 'S/ 2666,67': 4000 * 4000 / 6000, 'S/ 6000': 6000 },
      solucion: [{ texto: 'A pone 6000 y B 4000: suman 10000 y la diferencia es 2000. Con el mismo tiempo, los pesos son los capitales.', ecuacion: ['6000 + 4000 = 10000'] },
        { texto: 'A tiene 6 de cada 10 partes.', ecuacion: ['4000 × 6000 ÷ 10000 = ', F('2400')] }],
      explica: '**A** reparte en partes iguales: 2000; **B** da lo de B: 4000 − 2400 = 1600; **C** toma B = 2000 y A = 4000: 4000 × 4000 ÷ 6000 ≈ 2666,67, y **D** da el capital de A, no su ganancia.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 2400')] }),
    ejemplo({ nivel: 3, titulo: 'Inverso a 2, 3 y 4', caso: 'inv|2,3,4|2600|2',
      enunciado: 'Se reparten S/ 2600 en forma inversamente proporcional a 2, 3 y 4. ¿Cuánto recibe la parte del 4?',
      datos: [D_INV, 'Multiplicar todos los índices por un mismo número no cambia el reparto.'],
      alternativas: ['S/ 600', 'S/ 1155,56', 'S/ 866,67', 'S/ 1200', 'S/ 200'], correcta: 'S/ 600',
      errores: { 'S/ 1155,56': 2600 * 4 / 9, 'S/ 866,67': 2600 / 3, 'S/ 1200': 2600 / 13 * 6, 'S/ 200': 2600 / 13 },
      solucion: [{ texto: 'Por 12, los inversos 1/2, 1/3 y 1/4 quedan 6, 4 y 3. Suman 13: k = 2600 ÷ 13 = 200.', ecuacion: ['6 + 4 + 3 = 13'] },
        { texto: 'La parte del 4 tiene 3 unidades.', ecuacion: ['3 × 200 = ', F('600')] }],
      explica: '**B** lo hace directo: 2600 × 4 ÷ 9 ≈ 1155,56; **C** reparte en partes iguales, ≈ 866,67; **D** da la parte del 2, 6 × 200 = 1200, y **E** da k = 200.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 600')] }),
    ejemplo({ nivel: 3, titulo: 'Más capital, menos tiempo', caso: 'cia|4000|6|3000|12|5000',
      enunciado: 'Ana puso S/ 4000 en un negocio durante 6 meses y Beto, S/ 3000 durante 12 meses. Ganaron S/ 5000. ¿Cuánto le toca a Ana?',
      datos: [D_CIA],
      alternativas: ['S/ 2857,14', 'S/ 2500', 'S/ 3000', 'S/ 2000', 'S/ 1666,67'], correcta: 'S/ 2000',
      errores: { 'S/ 2857,14': 5000 * 4 / 7, 'S/ 2500': 5000 / 2, 'S/ 3000': 5000 * 36 / 60, 'S/ 1666,67': 5000 * 6 / 18 },
      solucion: [{ texto: 'Pesos: capital por meses. 24000 y 36000 están en razón 2 a 3: de cada 5 partes, 2 son de Ana.', ecuacion: ['4000 × 6 = 24000', SEP, '3000 × 12 = 36000'] },
        { texto: 'Cada parte vale la ganancia entre 5, y Ana tiene 2.', ecuacion: ['5000 ÷ 5 = 1000', SEP, '2 × 1000 = ', F('2000')] }],
      explica: '**A** reparte solo por capital, 4 a 3: ≈ 2857,14; **B** en partes iguales: 2500; **C** da lo de Beto: 5000 − 2000 = 3000, y **E** reparte solo por meses, 6 a 12: ≈ 1666,67.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 2000')] }),
    ejemplo({ nivel: 3, titulo: 'Un índice inverso que se duplica', caso: 'inv|1,2,4|700|dup',
      enunciado: 'Se reparten S/ 700 en forma inversamente proporcional a 1, 2 y 4. Si el 1 se cambia por un 2, ¿cuánto recibe esa parte?',
      datos: [D_INV],
      alternativas: ['S/ 200', 'S/ 280', 'S/ 400', 'S/ 175', 'S/ 350'], correcta: 'S/ 280',
      errores: { 'S/ 200': 400 / 2, 'S/ 400': 700 * 4 / 7, 'S/ 175': 700 * 2 / 8, 'S/ 350': 700 / 2 },
      solucion: [{ texto: 'Ahora es inverso a 2, 2 y 4; por 4, quedan 2, 2 y 1. Suman 5: k = 700 ÷ 5 = 140.', ecuacion: ['2 + 2 + 1 = 5'] },
        { texto: 'Esa parte tiene 2 unidades.', ecuacion: ['2 × 140 = ', F('280')] }],
      explica: '**A** parte en dos los 400 de antes sin volver a repartir: 200; **C** deja los 400 de antes; **D** lo hace directo a 2, 2 y 4: 700 × 2 ÷ 8 = 175, y **E** da la mitad del total, 350.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 280')] }),
  ];
  inversoCompuesto.ejemplos = EJEMPLOS_IC;
  juntar('inverso-compuesto', EJEMPLOS_IC, ['inv|2,3,6|600|2', 'inv|3,4,6|1350|1', 'inv|2,3,4|2600|2', 'inv|1,2|300|0', 'cia|3000|8|4000|3|3600', 'cia|4000|6|3000|12|5000', 'comp|16|4|12|6|3900']);
  const IDEAS = [directa, inversa, varias, compuesta, reparto, inversoCompuesto];

  // ====================================================================================================================
  const GLOSARIO = [
    { termino: 'magnitud', formas: ['magnitudes', 'magnitud'], def: 'Lo que se puede medir o contar y puede cambiar de valor: kilos, soles, días, obreros.',
      simple: 'Algo que se mide o se cuenta y puede cambiar.',
      ejemplos: ['Los kilos de papa que pesa la balanza.', 'Los soles que se pagan.', 'Los días que tarda un trabajo.'] },
    { termino: 'directamente proporcional', simbolo: 'DP', formas: ['directamente proporcionales', 'directamente proporcional', 'DP'], def: 'Dos magnitudes lo son si una entre la otra da siempre el mismo número: el doble con el doble.',
      simple: 'Si una se duplica, la otra también; si una se triplica, la otra también.',
      ejemplos: ['El peso de unas monedas iguales y cuántas son.', 'Los litros de gasolina y lo que se paga, a un precio fijo.', 'Su gráfica es una recta que sale del origen.'] },
    { termino: 'constante de proporcionalidad', simbolo: 'k', formas: ['constante de proporcionalidad', 'constante'], def: 'El número que no cambia en una relación proporcional: el cociente en la DP, el producto en la IP.',
      simple: 'El número que se queda quieto mientras lo demás cambia.',
      ejemplos: ['A S/ 5 el kilo, soles ÷ kilos = 5.', 'Si y ÷ x = 7 en toda la tabla, k = 7.', 'Se halla con una fila completa.'] },
    { termino: 'cargo fijo', formas: ['cargo fijo', 'cargos fijos'], def: 'Monto que se cobra una sola vez, sea cual sea la cantidad. Con él, el total no es DP.',
      simple: 'Lo que se paga igual, uses poco o mucho.',
      ejemplos: ['Lo que cobra un gasfitero solo por ir.', 'El peso de la bolsa vacía al pesar monedas.', 'Se resta antes de usar la regla.'] },
    { termino: 'inversamente proporcional', simbolo: 'IP', formas: ['inversamente proporcionales', 'inversamente proporcional', 'IP'], def: 'Dos magnitudes lo son si su producto es siempre el mismo: el doble de una, la mitad de la otra.',
      simple: 'Si una se duplica, la otra queda en la mitad.',
      ejemplos: ['Más caños iguales llenan antes la misma cisterna.', 'Más rapidez, menos tiempo en el mismo camino.', 'Su gráfica es una curva que baja sin tocar los ejes.'] },
    { termino: 'caudal', formas: ['caudal', 'caudales'], def: 'Cantidad de líquido que pasa en cada unidad de tiempo, por ejemplo en litros por minuto.',
      simple: 'Cuánta agua echa un caño en cada minuto.',
      ejemplos: ['10 L/min: diez litros cada minuto.', 'Un caño abierto a medias tiene menos caudal.', 'Un río crecido tiene más caudal.'] },
    { termino: 'regla de tres', formas: ['regla de tres simple', 'regla de tres'], def: 'Manera de hallar el valor que falta entre dos magnitudes DP o IP, con tres valores conocidos.',
      simple: 'Hallar el cuarto número cuando ya sabes tres.',
      ejemplos: ['En una DP, se usa el cociente fijo.', 'En una IP, se usa el producto fijo.', 'Antes se decide cuál de las dos es.'] },
    { termino: 'ración', formas: ['raciones', 'ración'], def: 'La parte de comida que le toca a una persona en una comida o en un día.',
      simple: 'Lo que come una persona en una comida.',
      ejemplos: ['En la olla común, una ración por persona al día.', '20 personas comen 20 raciones al día.', 'Un saco trae muchas raciones.'] },
    { termino: 'proporcional al cuadrado', formas: ['proporcional al cuadrado', 'DP al cuadrado', 'IP al cuadrado'], def: 'Una magnitud lo es de otra si se compara con ella multiplicada por sí misma: con x², no con x.',
      simple: 'Se compara con el número multiplicado por sí mismo, no con el número solo.',
      ejemplos: ['Si y es DP a x², con x triple, y es 9 veces.', 'Una tapa de la misma forma crece con el cuadrado.', 'x² = x × x.'] },
    { termino: 'proporcional al cubo', formas: ['proporcional al cubo', 'DP al cubo'], def: 'Una magnitud lo es de otra si se compara con ella tres veces multiplicada: con x³ en vez de x.',
      simple: 'Se compara con el número puesto tres veces en una multiplicación.',
      ejemplos: ['Si y es DP a x³, con x triple, y es 27 veces.', 'Lo que cabe en una caja de la misma forma crece con el cubo.', 'x³ = x × x × x.'] },
    { termino: 'obra', formas: ['obras', 'obra'], def: 'En problemas de trabajo, todo lo que hay que hacer: un muro, una zanja, unas aulas por pintar.',
      simple: 'El trabajo entero que hay que terminar.',
      ejemplos: ['Pintar 6 aulas.', 'Una zanja de 40 m.', 'Una obra el doble de difícil cuenta como el doble de obra.'] },
    { termino: 'horas-obrero', formas: ['horas-obrero', 'horas-pintor', 'días-obrero'], def: 'Medida de trabajo: lo que hace un obrero en una hora; por días, lo que hace en un día.',
      simple: 'Lo que trabaja una persona en una hora.',
      ejemplos: ['3 pintores durante 4 horas: 12 horas-pintor.', '5 obreros durante 2 días: 10 días-obrero.', 'Con ella se mide toda la obra.'] },
    { termino: 'eficiencia', formas: ['eficiencia', 'eficiencias'], def: 'Cuánto rinde un obrero comparado con otro: si rinde 2, hace en una hora lo que el otro en dos.',
      simple: 'Cuánto rinde alguien comparado con otro.',
      ejemplos: ['Quien rinde el triple tiene eficiencia 3.', '«La mitad más» es eficiencia 3/2.', 'Más eficiencia, menos días.'] },
    { termino: 'reparto proporcional', formas: ['reparto proporcional', 'repartos proporcionales', 'reparto directo', 'reparto directamente proporcional'], def: 'Partir un total de modo que cada parte, entre su índice, dé siempre lo mismo.',
      simple: 'Repartir según lo que puso o hizo cada uno.',
      ejemplos: ['S/ 900 entre índices 2, 3 y 4: 200, 300 y 400.', 'Más índice, más parte.', 'Las partes suman el total.'] },
    { termino: 'índice', formas: ['índices', 'índice'], def: 'El número que dice cuánto pesa cada participante en un reparto.',
      simple: 'El número de cada uno que decide cuánto le toca.',
      ejemplos: ['Las horas que atendió cada grupo.', 'Las edades de unos hermanos.', 'Los votos de cada lista.'] },
    { termino: 'inverso', formas: ['inversos', 'inverso'], def: 'De un número distinto de 0, el resultado de dividir 1 entre él.',
      simple: 'Uno entre el número.',
      ejemplos: ['El de 2 es 1/2.', 'El de 1/5 es 5.', 'Un número por su inverso da 1.'] },
    { termino: 'reparto inverso', formas: ['reparto inverso', 'repartos inversos', 'reparto inversamente proporcional'], def: 'Partir un total en forma directa a los inversos de los índices: el índice menor recibe más.',
      simple: 'Repartir de modo que el número más chico reciba más.',
      ejemplos: ['Inverso a 2 y 3 es directo a 3 y 2.', 'La propina, en forma inversa a la edad.', 'Índice por parte da lo mismo para todos.'] },
    { termino: 'reparto compuesto', formas: ['reparto compuesto', 'repartos compuestos'], def: 'Reparto con varios criterios: el peso de cada uno multiplica los índices directos y divide entre los inversos.',
      simple: 'Repartir mirando dos cosas a la vez.',
      ejemplos: ['Directo a aciertos e inverso a errores.', '12 aciertos y 4 errores pesan 3.', 'Se reparte según esos pesos.'] },
    { termino: 'regla de compañía', formas: ['regla de compañía'], def: 'Reparto de una ganancia entre socios, en forma directa al capital que puso cada uno por el tiempo.',
      simple: 'Cómo se reparten la ganancia los socios de un negocio.',
      ejemplos: ['S/ 2000 por 6 meses pesan 12000.', 'Quien entra después pesa menos meses.', 'El capital es el dinero que pone cada socio.'] },
  ];

  // ======================= Laboratorio (juego libre, sin preguntas) =======================
  // Mesa 3D (Mesa 7, 22 dic 2026; docs/3d.md): todo sale de nucleo/proporcion3d.js (pieza ari-proporcion-3d); la figura,
  // la lectura y los retos usan el mismo número. El queso (proporcional al cubo) no va aquí: adelantaría la predicción de
  // la idea 3; por lo mismo, la obra es de 96 horas-obrero y no la del muro que se predice en la idea 4.
  const p3 = val => (typeof module === 'object' && module.exports ? require('../../../nucleo/proporcion3d.js') : self.Proporcion3D).escena(val);
  const LUGARES3 = [{ valor: 'tanque', texto: 'Tanque y caños' }, { valor: 'engranajes', texto: 'Engranajes' },
    { valor: 'muro', texto: 'Obreros y muro' }, { valor: 'linterna', texto: 'Linterna' }];
  const mesaParejas3d = {
    id: 'parejas-3d', titulo: 'Cuatro parejas que cambian juntas', pieza: 'ari-proporcion-3d',
    consigna: 'Elige una escena y cambia n: caños, grupos de 8 dientes, obreros o metros. Las horas solo cuentan en el muro. El tiempo va acelerado.',
    controles: [
      { id: 'caso', etiqueta: 'Escena', opciones: LUGARES3, inicio: 'tanque' },
      { id: 'n', etiqueta: 'n', color: 'c-o', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0 },
      { id: 'h', etiqueta: 'Horas al día', color: 'c-d', min: 4, max: 8, paso: 2, inicio: 8, unidad: 'h', decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.15, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: p3(val).datos, estado: {} }),
    lectura: val => {
      const r = p3(val), y = I(f2(r.y)), uno = Math.abs(r.y - 1) < 1e-9;
      if (r.caso === 'tanque') return [O(`${r.x} L/min`), ' × ', y, I(' min'), ' = ', K('600 L')];
      if (r.caso === 'engranajes') return [O(`${r.x} dientes`), ' × ', y, I(uno ? ' vuelta' : ' vueltas'), ' = ', K('48')];
      if (r.caso === 'muro') return [O(f0(r.x)), ' × ', { v: 'c-d', t: `${r.h} h` }, ' × ', y, I(' días'), entero(r.y * 100) ? ' = ' : ' ≈ ', K('96')];
      return [O(`${r.x}²`), ' × ', y, I(uno ? ' rayo' : ' rayos'), ' = ', K('36')];
    },
    invitaciones: [
      { texto: 'Llena el tanque en justo 15 minutos.',
        logrado: val => val.caso === 'tanque' && Math.abs(p3(val).y - 15) < 1e-9,
        bien: 'Con 4 caños entran 40 L por minuto, y 40 × 15 = 600.',
        pista: 'Busca cuántos litros por minuto, multiplicados por 15, dan 600.' },
      { texto: 'Guarda dos tanques: uno con el doble de caños que el otro.',
        logrado: (val, gs) => val.caso === 'tanque' && gs.some(q => q.caso === 'tanque' && q.n === val.n) && gs.some(q => q.caso === 'tanque' && (q.n === 2 * val.n || val.n === 2 * q.n)),
        bien: 'Con el doble de caños, el tiempo es la mitad: son magnitudes inversamente proporcionales.',
        pista: 'Guarda el tanque con 2 caños, cambia a 4 y guarda otra vez.' },
      // 6 vueltas y no 3: con n = 2, el valor de partida, la rueda ya da 3 y el reto se cumplía al entrar a la escena.
      { texto: 'Haz que la rueda dorada dé justo 6 vueltas.',
        logrado: val => val.caso === 'engranajes' && Math.abs(p3(val).y - 6) < 1e-9,
        bien: 'Por el contacto pasan 48 dientes: una rueda de 8 da 6 vueltas.',
        pista: 'Pasan 48 dientes. Busca la rueda cuyos dientes, por 6, dan 48.' },
      { texto: 'Termina el muro en 4 días, sin pasar de 6 horas diarias.',
        logrado: val => val.caso === 'muro' && val.h <= 6 && Math.abs(p3(val).y - 4) < 1e-9,
        bien: 'El bloque cambia de forma, pero siempre tiene 96 cubos: obreros × horas × días.',
        pista: 'Obreros por horas tiene que dar 24, porque 24 × 4 = 96.' },
      { texto: 'Aleja la linterna hasta que cada cuadro reciba 4 rayos.',
        logrado: val => val.caso === 'linterna' && Math.abs(p3(val).y - 4) < 1e-9,
        bien: 'A 3 m, los 36 rayos se reparten entre 3 × 3 = 9 cuadros.',
        pista: 'Los 36 rayos se reparten entre n × n cuadros.' },
    ],
  };

  return {
    unidad: 'aritmetica.magnitudes-proporcionales',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-magnitudes.js', '/nucleo/proporcion3d.js', '/nucleo/kit/piezas/ari-proporcion-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-feria.js', '/contenido/escenas/aritmetica/magnitudes-proporcionales.js'],
    letras: {
      x: 'la magnitud que se elige o se da primero',
      y: 'la magnitud que responde: la que se estudia',
      z: 'otra magnitud de la que depende y',
      k: 'la constante: el cociente, el producto o el número que no cambia; en el reparto, lo que toca a cada unidad de índice',
      h: 'las horas de trabajo por día',
      d: 'los días de trabajo',
      e: 'la eficiencia: lo que rinde un obrero comparado con otro',
      T: 'el total que se reparte',
      A: 'la parte del primero', B: 'la parte del segundo', C: 'la parte del tercero',
      a: 'el índice del primero', b: 'el índice del segundo', c: 'el índice del tercero',
      n: 'el número de obreros; en la mesa 3D, la cantidad que se elige',
      m: 'un valor que falta en una tabla',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'El Liber abaci de Fibonacci, de 1202, circuló por el Mediterráneo con métodos que su autor aprendió en el norte de África y en sus viajes. Tiene capítulos enteros de compras, cambios de moneda y compañías de comerciantes resueltos con la regla de tres: el cálculo al servicio de problemas concretos.',
      pregunta: '¿Cómo repartirías una ganancia entre socios que pusieron distinto?',
      fuente: { titulo: 'O’Connor y Robertson, Fibonacci — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Fibonacci/' },
    },
    ideas: IDEAS,
    laboratorio: [mesaParejas3d],
    laboratorioIdeas: { 'parejas-3d': ['inversa', 'varias', 'compuesta'] },
  };
});
