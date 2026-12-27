/*
 * Teoría de «Estado gaseoso» (quimica.gases). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/estequiometria.js. Compañera: Bruna (castora).
 *
 * Etapa 11 del plan de calidad (1 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md). Propuesta:
 * docs/etapa11/propuesta-quimica.md. Cuarta unidad de la rama «Cálculos químicos». Seis ideas, en este orden y con estos
 * id: 1 «La presión son choques» (`presion-temperatura`, nueva), 2 «Cambia una condición a la vez» (`una-condicion`, otra
 * Predice), 3 «Cuánto ocupa un mol» (`ecuacion-estado`, otra Predice), 4 «Cada gas empuja por su cuenta»
 * (`presiones-parciales`, conserva su Predice), 5 «El más liviano escapa primero» (`graham`, otra Predice) y 6 «El gas de
 * una reacción» (`gas-de-reaccion`, otra Predice).
 *
 * Regla 1: las presiones, volúmenes, moles, densidades, presiones parciales y razones de Graham salen del motor de la
 * escena (plantillas/gases/motor.js: estado, cambio, densidad, dalton, graham, encuentro) o de las cuentas de este archivo.
 * Nada se escribe a mano si sale de una cuenta. Cuentas rehechas aparte con fracciones exactas (scratchpad e11/quimica/verif/).
 * Auditoría conceptual (encargo 3): las leyes de los gases valen con la cantidad de gas fija; la condición de cada regla
 * lo dice primero («Vale si la cantidad de gas no cambia…»). Datos de examen: R = 0,082 atm·L/(mol·K), T = °C + 273,
 * 22,4 L/mol solo a 273 K y 1 atm, 1 atm = 760 mmHg.
 *
 * Tabla de letras (propuesta §7, también en `letras`): P presión absoluta, V volumen, T temperatura absoluta (K), n moles,
 * R constante de los gases, m masa, M masa molar, ρ densidad, P_man presión manométrica, P_atm presión atmosférica,
 * P_total presión total, X fracción molar, v rapidez de efusión, t tiempo de efusión, coef coeficiente (no ν: se confundía
 * con V). La temperatura en °C no lleva letra: se escribe «temperatura en °C» (t es el tiempo de Graham).
 * Mapa de colores (propuesta §8, un color fijo por magnitud): P naranja (c-o), V turquesa (c-i), T carmín (c-h), n violeta
 * (c-f, como en Mol y Estequiometría), v rapidez verde (c-d, solo en la idea 5, nunca junto a P ni a T). m, M, ρ, X, R,
 * coef y t en tinta: el kit tiene cinco tokens y aquí hay más magnitudes (como Q, W y η en Termodinámica). Las partículas
 * van con la paleta de elementos (nucleo/elementos.js) y nunca junto a un color de variable.
 * Colores entre unidades (auditoría, 1 dic; decidido por la sesión, Gerson revisa después): Mol y Estequiometría pintan
 * m naranja y M turquesa; aquí el naranja es P y el turquesa es V, como en Líquidos y sólidos (P naranja, T carmín),
 * Soluciones (V turquesa) y Termodinámica de física. Se queda así: P, V y T van juntas en casi toda fórmula, y el verde
 * no puede ir junto al naranja ni al carmín (docs/molde-unidad.md §5b), así que V no puede ser verde como en
 * Estequiometría. Para que el turquesa y el naranja no tengan dos papeles dentro de la unidad, m y M van en tinta
 * siempre (también los gramos de la cadena de la idea 6). La letra dice cuál es la variable (WCAG 1.4.1).
 * Objetos de la primera pantalla (quim-gases, de prueba): la llanta con su inflador (1), la jeringa tapada (2), la pelota
 * (3), el tanque de buceo (4), el globo de helio (5) y la botella con vinagre y bicarbonato (6).
 * Errores: gases-soluciones-ideas-erroneas.md (GQ2, GQ3, GQ4, GQ5, GQ8, GQ9, GQ10, GQ11, GQ13, GQ20), ES5 y ES8
 * (estequiometria-ideas-erroneas.md), QU3 y QU4 (unidades-ideas-erroneas.md); los QM- son hipótesis.
 * Seguridad: nada invita a calentar recipientes cerrados ni a jugar con balones de gas; los cambios de temperatura son
 * enfriar, dejar al sol o el calor de rodar.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, §9.1 a §9.4; atmósfera estándar OACI (Doc 7488) para la presión de
 * las ciudades: Lima 1, Tacna 0,94, Arequipa 0,75, Cajamarca 0,71, Huancayo 0,67, Cusco 0,66, Juliaca y Puno 0,62, La Rinconada 0,53 atm.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/gases/motor.js'), require('../../../nucleo/gases3d.js'))
    : fabrica(root.Kit, root.MotorGas, root.Gases3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MG, Cil3) {
  'use strict';
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  const idx = (s, n) => ((s % n) + n) % n;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  // «=» si el número escrito es exacto; «≈» si se redondeó (regla igualdad-falsa).
  const leido = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
  const ig = (exacto, d = 2) => (Math.abs(exacto - leido(f(exacto, d))) < 1e-9 ? ' = ' : ' ≈ ');
  // «=» si la cuenta hecha con los números que se ven da el resultado escrito (media unidad de su última cifra); si no, «≈».
  const decs = t => { const m = String(t).match(/,(\d+)/); return m ? m[1].length : 0; };
  const igv = (izq, der, d = 2) => { const t = f(der, d); return Math.abs(izq - leido(t)) <= 0.5 * 10 ** -decs(t) + 1e-9 ? ' = ' : ' ≈ '; };
  const vis = (x, d = 2) => leido(f(x, d));   // el número como se ve
  const R = MG.R, K0 = MG.K0;
  const K = c => c + K0;

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const Pp = t => ({ v: 'c-o', t: String(t), m: 'presión' }), Vv = t => ({ v: 'c-i', t: String(t), m: 'volumen' });
  const Tt = t => ({ v: 'c-h', t: String(t), m: 'temperatura' }), Nn = t => ({ v: 'c-f', t: String(t), m: 'moles' });
  const Rr = t => ({ v: 'c-d', t: String(t), m: 'rapidez' });
  const P_ = Pp('P'), V_ = Vv('V'), T_ = Tt('T'), n_ = Nn('n'), v_ = Rr('v');
  const sb = (x, s) => ({ sub: [x, s] });
  const PMAN = sb(Pp('P'), 'man'), PATM = sb(Pp('P'), 'atm'), PTOT = sb(Pp('P'), 'total');
  const atm = (x, d = 2) => Pp(`${f(x, d)} atm`), litros = (x, d = 2) => Vv(`${f(x, d)} L`), kel = x => Tt(`${f(x, 0)} K`), mol = (x, d = 2) => Nn(`${f(x, d)} mol`);
  const fAtm = x => `${f(x)} atm`, fL = x => `${f(x)} L`, fMol = x => `${f(x)} mol`, fG = x => `${f(x)} g`;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));

  // ---------- Datos (una línea por dato; herramientas, no el paso hecho) ----------
  const D_K = [T_, ' (en K) = temperatura en °C + 273'];
  const D_ABS = [P_, ' = ', PMAN, ' + ', PATM, ': la absoluta es el manómetro más la de afuera'];
  const D_R = 'R = 0,082 atm·L/(mol·K)';
  const D_PV = [P_, V_, ' = ', n_, 'R', T_, ' (ecuación de estado)'];
  const D_NM = [n_, ' = m / M: moles, masa entre masa molar'];
  const D_GEN = [{ frac: [[sb(P_, '1'), sb(V_, '1')], sb(T_, '1')] }, ' = ', { frac: [[sb(P_, '2'), sb(V_, '2')], sb(T_, '2')] }, ' (la misma cantidad de gas)'];
  const D_CN = 'Condiciones normales: 273 K y 1 atm';
  const D_MMHG = '1 atm = 760 mmHg';
  const D_M3 = '1 m³ = 1000 L';
  const D_RHO = ['ρ = m / V (densidad: masa entre volumen)'];
  const D_DAL = [PTOT, ' = ', sb(P_, 'A'), ' + ', sb(P_, 'B'), ' + … (ley de Dalton)'];
  const D_X = [sb('X', 'A'), ' = ', sb(n_, 'A'), ' / ', sb(n_, 'total'), ' (fracción molar)'];
  const D_PX = [sb(P_, 'A'), ' = ', sb('X', 'A'), ' · ', PTOT];
  const D_AMA = [sb(V_, 'A'), ' = ', sb('X', 'A'), ' · ', sb(V_, 'total'), ': volumen parcial (Amagat)'];
  const D_GRA = [{ frac: [sb(v_, '1'), sb(v_, '2')] }, ' = ', { raiz: { frac: ['M₂', 'M₁'] } }, ' (a igual P y T)'];
  const D_TGRA = 'Para el mismo volumen de gas, el tiempo de salida es inverso a la rapidez';
  const D_BAL = 'La ecuación está balanceada';
  const D_RAZ = ['Razón molar: ', sb(n_, 'B'), ' = ', sb(n_, 'A'), ' · ', { sub: ['coef', 'B'] }, ' / ', { sub: ['coef', 'A'] }, ' (A: lo que te dan; B: lo que buscas; coef: su coeficiente)'];
  const D_AVO = 'A igual P y T, volúmenes iguales de gases tienen el mismo número de moles';
  const dMasas = (...l) => `Masas molares (g/mol): ${l.map(([fo, M]) => `${bonita(fo)} ${f(M)}`).join('; ')}`;

  // Las alternativas de un ejemplo de nivel 3: la correcta en la letra pedida y las otras en orden; el resuelto nombra
  // cada incorrecta por su letra y dice qué error la produce.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmt, col) {
    const k = LETRAS.indexOf(L), lista = malas.slice(0, 4).map(x => ({ t: typeof x.v === 'string' ? x.v : fmt(x.v), por: x.por }));
    lista.splice(k, 0, { t: typeof bien === 'string' ? bien : fmt(bien), bien: true });
    const vistos = new Set(lista.map(x => x.t));
    if (vistos.size !== lista.length) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => { expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`); });
    expl.push('.');
    const t = lista[k].t;
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', col ? col(t) : t] };
  }
  const conColor = c => t => ({ v: c, t, m: { 'c-o': 'presión', 'c-i': 'volumen', 'c-h': 'temperatura', 'c-f': 'moles', 'c-d': 'rapidez' }[c] });
  // Opciones de «Ahora tú»: la correcta y los distractores con el valor que produce su error (sin repetir texto).
  function opciones(bien, malas, fmt) {
    const ops = [{ id: 'c', texto: fmt(bien), correcta: true }], vistos = new Set([fmt(bien)]);
    for (const d of malas) {
      if (typeof d.v === 'number' && (!Number.isFinite(d.v) || d.v <= 0)) continue;
      const t = typeof d.v === 'string' ? d.v : fmt(d.v);
      if (vistos.has(t)) continue;
      vistos.add(t); ops.push({ id: d.id, texto: t, error: d.error, siFuera: d.siFuera });
      if (ops.length === 4) break;
    }
    return ops;
  }

  // ---------- Figuras ----------
  // Partículas del aire con la paleta de elementos (nunca colores de variable).
  const AT = { N: { el: 'N', estilo: 'punto', r: 5 }, O: { el: 'O', estilo: 'lleno', r: 5 }, He: { el: 'He', estilo: 'hueco', r: 5 }, H: { el: 'H', estilo: 'hueco', r: 4 },
    C: { el: 'C', estilo: 'lleno', r: 5 }, S: { el: 'S', estilo: 'lleno', r: 6 } };
  const ESP = { N2: [['N', -5, 0], ['N', 5, 0]], O2: [['O', -5, 0], ['O', 5, 0]], He: [['He', 0, 0]], H2: [['H', -4, 0], ['H', 4, 0]],
    CO2: [['C', 0, 0], ['O', -9, 0], ['O', 9, 0]], CH4: [['C', 0, 0], ['H', -7, -5], ['H', 7, -5], ['H', -7, 5], ['H', 7, 5]] };
  // Las partículas de un gas se reparten parejas por toda la región (coordinador, 1 dic: amontonadas al azar dibujaban
  // justo el error «juntas abajo», GQ2). Cada caja se parte en filas según su forma; cada fila reparte las suyas a lo
  // ancho, y las especies se intercalan. La región es la de quim-particulas (W 320, margen 8, separación 12 o 30 con
  // flechas; caja: alto − 16; cilindro: (alto − 8) · nivel − 8); la prueba de la unidad lo compara con la pieza.
  function repartir(cajas, extra) {
    const n = cajas.length, gap = extra.flechas ? 30 : 12, alto = extra.alto || 140, ancho = (320 - 16 - gap * (n - 1)) / n;
    return cajas.map(c => {
      const sueltas = [], grupos = (c.particulas || []).map(g => Array.from({ length: Math.max(0, Math.round(g.n === undefined ? 1 : g.n)) }, () => g));
      for (let i = 0; grupos.some(g => g.length); i++) for (const g of grupos) if (g.length) sueltas.push(g.shift());
      const k = sueltas.length;
      if (!k) return Object.assign({}, c, { particulas: [] });
      const nivel = c.forma === 'cilindro' || c.forma === 'vaso' ? Math.max(0.05, Math.min(1, c.nivel === undefined ? 0.8 : c.nivel)) : 1;
      const w = ancho - 12, h = Math.max(8, (alto - 8) * nivel - 8), filas = Math.max(k >= 4 && h > 60 ? 2 : 1, Math.ceil(k / Math.max(1, Math.floor(w / 24))), Math.min(k, Math.round(Math.sqrt(k * h / w))));
      const out = [];
      let q = 0;
      for (let j = 0; j < filas; j++) {
        const cuantas = Math.floor(k / filas) + (j < k % filas ? 1 : 0);
        for (let i = 0; i < cuantas; i++, q++) {
          const g = sueltas[q], corr = filas > 1 ? (j % 2 ? 0.12 : -0.12) / cuantas : 0;
          out.push(Object.assign({}, g, { n: 1, x: (i + 0.5) / cuantas + corr, y: (j + 0.5) / filas }));
        }
      }
      return Object.assign({}, c, { particulas: out });
    });
  }
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: AT, especies: ESP, alto: 140, separacion: 26 }, extra, { cajas: repartir(cajas, extra) }), estado: {} });
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-gases', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  // El aire de la lupa: cuatro N₂ por cada O₂ (el aire tiene unos 78 % de N₂ y 21 % de O₂).
  // Lector en frío (1 dic): siempre hay al menos un O₂, para que la leyenda («bolitas llenas») calce con la caja desde el inicio.
  const nO2 = k => (k >= 2 ? Math.max(1, Math.round(k / 5)) : 0);
  const aire = (k, extra = {}) => [Object.assign({ e: 'N2', n: k - nO2(k) }, extra), Object.assign({ e: 'O2', n: nO2(k) }, extra)];
  // Gesto directo: la manija del émbolo va en el centro de su placa, con la geometría de quim-particulas.
  const PZ = () => Kit.piezas['quim-particulas'];
  const embolo = dib => { const g = PZ().geometria(dib.datos), r = PZ().region(dib.datos.cajas[0], g, 0); return { x: g.x(0) + g.ancho / 2, y: r.y - 6 }; };
  const nivelEn = (dib, y) => { const g = PZ().geometria(dib.datos); return (g.y1 - (y + 2)) / (g.alto - 8); };

  // =====================================================================================================================
  // ---------- Idea 1 (nueva): la presión son choques ----------
  // Objeto: la llanta de bicicleta con su inflador y su manómetro (quim-gases). Juego: el aire de la llanta en la lupa;
  // cada bombeo mete más partículas en el mismo espacio; el lugar cambia solo la presión de afuera.
  // Cambia: cuántas partículas hay y el aire de afuera · Permanece: el tamaño de la llanta y la temperatura · Debe verse:
  // que la presión de adentro es la absoluta y que el manómetro marca solo lo que pasa a la de afuera.
  // Errores: GQ2 (al enfriar se juntan en el fondo), GQ4 (se encogen), GQ5 (cambia el número de partículas), GQ8 (el
  // manómetro como presión de adentro), QU3 (°C en vez de K).
  const LUGAR = { lima: ['Lima', 1], juliaca: ['Juliaca', 0.62] };
  const pLlanta = k => 1 + 0.5 * k;   // atm absolutas: la llanta se cerró en Lima a 1 atm; cada bombeo suma 0,5 atm
  const llanta = (k, lugar, extra = {}) => {
    const P = pLlanta(k), [nom, pa] = LUGAR[lugar];
    return lupa([{ titulo: `Aire de la llanta, en ${nom}`, forma: 'caja', particulas: aire(4 + 2 * k), rotulo: `${f(P)} atm adentro · manómetro: ${f(P - pa)} atm` }],
      Object.assign({ alt: `Lupa (un modelo): ${4 + 2 * k} partículas de aire en la llanta, ${f(P)} atm adentro; en ${nom}, con ${f(pa)} atm afuera, el manómetro marca ${f(P - pa)} atm.` }, extra));
  };
  const P1 = { c1: 17, c2: -8 };
  const menos = x => String(x).replace('-', '−');   // el signo menos tipográfico, no el guion (auditoría, 1 dic)
  const frio = (ver, extra = {}) => lupa([
    { titulo: `A ${K(P1.c1)} K`, forma: 'caja', particulas: aire(10), rotulo: 'antes' },
    // En «Mira» la caja fría se llena desde el paso 1: su rótulo no puede adelantar «más lentas» con la caja vacía (lector en frío, 1 dic).
    { titulo: `A ${K(P1.c2)} K`, forma: 'caja', particulas: ver ? aire(10, extra.desde ? { desde: extra.desde } : {}) : [], rotulo: ver ? (extra.desde ? 'después' : 'más lentas') : '?' },
  ], { flechas: true, alt: ver ? `Lupa (un modelo): las mismas 10 partículas a ${K(P1.c1)} K y a ${K(P1.c2)} K, repartidas en toda la llanta; más frías, se mueven más lento.`
    : `Lupa (un modelo): 10 partículas de aire a ${K(P1.c1)} K; la caja de ${K(P1.c2)} K tiene un «?».` });

  // Ejemplos de la idea 1. Revisado aparte (verif/ejemplos.py): cada conversión y cada suma se rehacen.
  // Letras correctas de nivel 3: B, D, C, A, E.
  const kK = c => kel(K(c)), cC = x => Tt(`${f(x, 0)} °C`);
  const EJEMPLOS_PT = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'De Celsius a kelvin', enunciado: 'El agua del caño, una mañana en Juliaca, está a 12 °C. ¿A cuántos kelvin equivale esa temperatura?', datos: [D_K],
      solucion: [{ texto: 'Se suma 273 a la temperatura en °C.', ecuacion: [T_, ' = 12 + 273 = ', kK(12)] }], respuesta: [kK(12)] });
    E.push({ nivel: 1, titulo: 'Una helada en kelvin', enunciado: 'Una noche de helada en Puno el aire llega a −10 °C. ¿Cuántos kelvin son?', datos: [D_K],
      solucion: [{ texto: 'Con un número negativo también se suma 273.', ecuacion: [T_, ' = −10 + 273 = ', kK(-10)] }], respuesta: [kK(-10)] });
    E.push({ nivel: 1, titulo: 'De kelvin a Celsius', enunciado: 'El nitrógeno líquido hierve a 77 K. ¿A cuántos grados Celsius es eso?', datos: [D_K],
      solucion: [{ texto: 'Ahora se hace la cuenta al revés: a los kelvin se les resta 273.', ecuacion: ['77 − 273 = ', cC(77 - K0)] }], respuesta: [cC(77 - K0)] });
    E.push({ nivel: 1, titulo: 'Lo que marca el manómetro', enunciado: 'En Lima, con 1 atm afuera, el manómetro de una pelota marca 0,6 atm. ¿Cuál es la presión absoluta del aire de adentro?', datos: [D_ABS],
      solucion: [{ texto: 'El manómetro marca solo lo que la presión de adentro pasa a la de afuera; se le suma la de afuera.', ecuacion: [P_, ' = 0,6 + 1 = ', atm(1.6)] }], respuesta: [atm(1.6)] });
    E.push({ nivel: 1, titulo: 'Una llanta sin inflar', enunciado: 'En Arequipa, con unos 0,75 atm afuera, una llanta tiene la válvula abierta y no se ha inflado. ¿Qué presión absoluta tiene el aire de adentro?', datos: [D_ABS],
      solucion: [{ texto: 'Con la válvula abierta, el manómetro marca 0: adentro hay la misma presión que afuera, no un vacío.', ecuacion: [P_, ' = 0 + 0,75 = ', atm(0.75)] }], respuesta: [atm(0.75)] });
    E.push({ nivel: 2, titulo: 'Mismo aire, otra ciudad', enunciado: 'Una llanta tiene 3 atm absolutas. ¿Qué marca su manómetro en Lima (1 atm afuera) y qué marca en Cusco (unos 0,66 atm afuera)?', datos: [D_ABS],
      solucion: [{ texto: 'Se despeja lo que marca el manómetro: la absoluta menos la de afuera, en cada ciudad.', ecuacion: [PMAN, ' = 3 − 1 = ', atm(2), SEP, PMAN, ' = 3 − 0,66 = ', atm(2.34)] },
        { texto: 'El aire de adentro es el mismo; en Cusco el manómetro marca más porque afuera hay menos presión.' }], respuesta: [atm(2), ' en Lima y ', atm(2.34), ' en Cusco'] });
    E.push({ nivel: 2, titulo: 'Un manómetro en mmHg', enunciado: 'En Lima, con 760 mmHg afuera, el manómetro de un tanque marca 380 mmHg. ¿Cuál es la presión absoluta del gas, en atmósferas?', datos: [D_ABS, D_MMHG],
      solucion: [{ texto: 'Primero la suma en mmHg; después se pasa a atmósferas.', ecuacion: [P_, ' = 380 + 760 = 1140 mmHg', SEP, { frac: ['1140', '760'] }, ' = ', atm(1.5)] }], respuesta: [atm(1.5)] });
    E.push({ nivel: 2, titulo: 'Cuántas veces en kelvin', enunciado: 'Un gas pasa de 27 °C a 127 °C. ¿Por cuánto se multiplica su temperatura absoluta?', datos: [D_K],
      solucion: [{ texto: 'Las dos temperaturas se pasan a kelvin y se dividen.', ecuacion: [T_, ' = 27 + 273 = ', kK(27), SEP, T_, ' = 127 + 273 = ', kK(127)] },
        { texto: 'El cociente de las dos, en kelvin.', ecuacion: [{ frac: ['400', '300'] }, ' ≈ 1,33 veces'] }], respuesta: ['Por unas 1,33: la final es unas 1,33 veces la inicial'] });
    E.push({ nivel: 2, titulo: 'El doble en kelvin', enunciado: 'Un gas está a 7 °C. ¿A qué temperatura en °C hay que llevarlo para que su temperatura absoluta sea el doble?', datos: [D_K],
      solucion: [{ texto: 'Se pasa a kelvin, se duplica y se vuelve a °C.', ecuacion: ['7 + 273 = ', kK(7), SEP, '2 · 280 = ', kel(560), SEP, '560 − 273 = ', cC(287)] }], respuesta: [cC(287)] });
    E.push({ nivel: 2, titulo: 'Por qué sube al bombear', enunciado: 'Al bombear aire a una llanta que no cambia de tamaño ni de temperatura, la presión sube. ¿Qué pasa con las partículas?', datos: ['La presión de un gas viene de los choques de sus partículas contra las paredes'],
      solucion: [{ texto: 'Cada bombeo mete más partículas en el mismo espacio. Se mueven igual de rápido, pero como son más, chocan más veces contra la pared por segundo.' }],
      respuesta: ['Hay más partículas y chocan más veces contra la pared'] });
    {
      const bien = K(54) / K(27);
      const al = alternativas(f(bien) + ' veces', [{ v: '2 veces', por: 'divide 54 entre 27, en °C' }, { v: '0,92 veces', por: 'divide al revés, 300 entre 327' }, { v: '27 veces', por: 'da la diferencia de grados' }, { v: '0,5 veces', por: 'divide 27 entre 54, en °C y al revés' }], 'B');
      E.push({ nivel: 3, titulo: 'La trampa de los grados', enunciado: 'Un gas a 27 °C se calienta hasta 54 °C. ¿Por cuánto se multiplicó su temperatura absoluta?', datos: [D_K], alternativas: al.alternativas,
        solucion: [{ texto: 'En kelvin, 27 °C son 300 K y 54 °C son 327 K: no se duplicó.', ecuacion: [{ frac: ['327', '300'] }, ig(bien), `${f(bien)} veces`] }, al.explica], respuesta: al.respuesta });
    }
    {
      const abs = 0.8 + 1, man = abs - 0.62;
      const al = alternativas(man, [{ v: 0.8, por: 'cree que el manómetro marca lo de adentro, que no cambió' }, { v: 1.8, por: 'da la absoluta, no lo que marca el manómetro' }, { v: 0.5, por: 'multiplica 0,8 por 0,62' }, { v: 0.42, por: 'le resta al 0,8 lo que bajó la presión de afuera' }], 'D', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'De Lima a Juliaca', enunciado: 'Una pelota inflada en Lima (1 atm afuera) marca 0,8 atm en el manómetro. Sin perder aire ni cambiar de tamaño ni de temperatura, se lleva a Juliaca (unos 0,62 atm afuera). ¿Qué marca ahí?', datos: [D_ABS], alternativas: al.alternativas,
        solucion: [{ texto: 'Adentro hay la misma presión absoluta en las dos ciudades.', ecuacion: [P_, ' = 0,8 + 1 = ', atm(abs)] }, { texto: 'En Juliaca se le resta la presión de afuera de Juliaca.', ecuacion: [PMAN, ' = 1,8 − 0,62 = ', atm(man)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Cada partícula se achica para caber', 'Algunas partículas desaparecen', 'Las mismas partículas quedan más juntas y chocan más seguido', 'Se amontonan junto al émbolo y atrás queda vacío', 'Se mueven más rápido aunque la temperatura no cambie'];
      E.push({ nivel: 3, titulo: 'La jeringa que se empuja', enunciado: 'Se empuja el émbolo de una jeringa tapada sin que cambie la temperatura. ¿Qué afirmación es correcta?', datos: ['La presión de un gas viene de los choques de sus partículas contra las paredes'], alternativas: ops,
        solucion: [{ texto: 'No entra ni sale aire y la temperatura no cambia: son las mismas partículas, del mismo tamaño y con la misma rapidez, en menos espacio. Por eso chocan más veces contra las paredes.' },
          { texto: ['La ', letra('A'), ' cree que las partículas cambian de tamaño; la ', letra('B'), ' pierde partículas que no salieron; la ', letra('D'), ' olvida que un gas ocupa todo el espacio que tiene, y la ', letra('E'), ' cambia la rapidez, que solo depende de la temperatura.'] }],
        respuesta: [letra('C')] });
    }
    {
      const bien = 1.5 + 500 / 760;
      const al = alternativas(bien, [{ v: 501.5, por: 'suma 1,5 atm con 500 mmHg sin pasarlos a la misma unidad' }, { v: 1.5, por: 'da lo que marca el manómetro' }, { v: 2.5, por: 'suma 1 atm, la presión de Lima' }, { v: 1.5 - 500 / 760, por: 'resta la presión de afuera en vez de sumarla' }], 'A', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'Un tanque en Cusco', enunciado: 'En Cusco, con unos 500 mmHg afuera, el manómetro de un tanque marca 1,5 atm. ¿Cuál es la presión absoluta del gas?', datos: [D_ABS, D_MMHG], alternativas: al.alternativas,
        solucion: [{ texto: 'La presión de afuera se pasa a atmósferas y se suma.', ecuacion: [{ frac: ['500', '760'] }, ' ≈ 0,66 atm', SEP, P_, ' ≈ 1,5 + 0,66 = ', atm(1.5 + vis(500 / 760))] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Lo que marca el manómetro', 'La presión del aire de afuera', 'La presión absoluta del aire de adentro', 'Ninguna presión: todo cambia con la ciudad', 'Que el manómetro de Juliaca marca menos'];
      const orden = [0, 1, 3, 4, 2];
      E.push({ nivel: 3, titulo: 'Qué es igual en dos ciudades', enunciado: 'Dos llantas iguales, con la misma cantidad de aire y a la misma temperatura, están una en Lima y otra en Juliaca. ¿Qué tienen igual?', datos: [D_ABS], alternativas: orden.map(i => ops[i]),
        solucion: [{ texto: 'El mismo aire, en el mismo espacio y a la misma temperatura, choca igual contra las paredes: la presión absoluta es la misma. Lo que cambia es la presión de afuera.' },
          { texto: ['La ', letra('A'), ' olvida que el manómetro depende de la presión de afuera; la ', letra('B'), ' compara el aire de las ciudades; la ', letra('C'), ' cree que nada se conserva, y la ', letra('D'), ' lo dice al revés: en Juliaca el manómetro marca más.'] }],
        respuesta: [letra('E')] });
    }
    return E;
  })();

  const presion = {
    id: 'presion-temperatura',
    titulo: 'La presión son choques',
    pregunta: '¿De dónde sale la presión de un gas y cómo se mide?',
    temas: ['Presión y temperatura'],
    pieza: 'quim-particulas',
    aprendizaje: 'La presión son choques de partículas: sube con más partículas o más temperatura, en kelvin; el manómetro marca el exceso sobre la de afuera.',
    actividad: 'Inflar una llanta en Lima y en Juliaca y leer su manómetro.',
    lee: {
      tarjetas: [
        { titulo: 'Inflar una llanta', texto: 'Con cada bombeo, el inflador mete más aire en la llanta, que casi no cambia de tamaño. El manómetro del inflador marca cada vez más: el aire de adentro empuja más fuerte contra la llanta.',
          pieza: 'quim-gases', dibujo: OBJ('llanta', 'La llanta, el inflador y su manómetro') },
        { titulo: 'Un gas son partículas', texto: 'El aire está hecho de partículas diminutas que se mueven sin parar, en todas las direcciones, y chocan contra las paredes. Entre ellas no hay nada. La presión es el empuje de todos esos choques sobre cada pedazo de pared.' },
        { titulo: 'Dos maneras de medir', texto: 'El aire de afuera también empuja. Un manómetro marca solo cuánto pasa la presión de adentro a la de afuera; la presión absoluta, la de verdad, es esa lectura más la de afuera. En Juliaca, afuera hay menos presión que en Lima.' },
        { titulo: 'Qué mirar', texto: 'En el juego, cada bolita es una partícula de aire (un modelo, no a escala). Bombea, cambia de ciudad y compara la presión de adentro con lo que marca el manómetro.' },
      ],
    },
    ejemplos: EJEMPLOS_PT,
    juega: {
      consigna: 'La llanta se cerró en Lima con 1 atm adentro. Cada bombeo mete más aire. Elige la ciudad y lee la presión y el manómetro.',
      mision: { texto: 'En Lima, bombea hasta que el manómetro marque 2 atm.', logrado: v => v.lugar === 'lima' && Math.round(v.k) === 4,
        bien: 'Listo: el manómetro marca 2 atm, y adentro hay 3 atm, porque afuera empuja 1 atm.' },
      voz: 'Bombea y cuenta cuántas bolitas quedan en el mismo espacio.',
      leyenda: [{ s: P_, t: 'presión de adentro, la absoluta' }, { s: 'manómetro', t: 'cuánto pasa P a la de afuera' }, { s: 'bolitas con punto', t: 'una molécula de nitrógeno' }, { s: 'bolitas llenas', t: 'una molécula de oxígeno' }],
      controles: [{ id: 'k', etiqueta: 'bombeos', min: 0, max: 6, paso: 1, inicio: 0, unidad: '', decimales: 0 },
        { id: 'lugar', etiqueta: 'Lugar', opciones: [{ valor: 'lima', texto: 'Lima: 1 atm afuera' }, { valor: 'juliaca', texto: 'Juliaca: 0,62 atm afuera' }] }],
      dibujo: v => llanta(Math.round(v.k), v.lugar),
      lectura: v => { const P = pLlanta(Math.round(v.k)), pa = LUGAR[v.lugar][1]; return [P_, ` = ${f(P)} atm: ${f(P - pa)} del manómetro + ${f(pa)} de afuera`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Una llanta queda de noche en Juliaca y el aire de adentro se enfría de ${P1.c1} °C a ${menos(P1.c2)} °C, sin dejar de ser gas. ¿Cómo quedan sus partículas?`,
      datos: [`${P1.c1} °C equivalen a ${K(P1.c1)} K, y ${menos(P1.c2)} °C, a ${K(P1.c2)} K`],
      voz: 'Piensa en las partículas, no en el frío que sientes.',
      opciones: [
        { id: 'c', texto: 'Repartidas por toda la llanta, pero más lentas', correcta: true },
        { id: 'fondo', texto: 'Juntas en la parte de abajo de la llanta', error: 'GQ2', siFuera: 'Es cierto que con frío algo cambia en las partículas. Pero mientras sea gas, el aire llena toda la llanta: solo un líquido se junta abajo.' },
        { id: 'chicas', texto: 'Repartidas, pero cada una más pequeña', error: 'GQ4', siFuera: 'Bien que siguen repartidas. Pero una partícula no cambia de tamaño con la temperatura: lo que cambia es su rapidez.' },
        { id: 'menos', texto: 'Repartidas, pero quedan menos partículas', error: 'GQ5', siFuera: 'Es cierto que la presión baja de noche. Pero no sale aire de la llanta: son las mismas partículas, que chocan menos porque van más lento.' },
      ],
      dibujo: frio(false),
      revelar: frio(true),
      coincide: 'Coincide: son las mismas partículas, en toda la llanta, solo que más lentas.',
      noCoincide: 'Al enfriarse, las partículas se mueven más lento, pero siguen siendo las mismas y llenan toda la llanta.',
    },
    mira: {
      haz: ['Deja la llanta en el frío', 'Mira qué cambió adentro', 'Pasa a kelvin'],
      datos: frio(true, { desde: 1 }).datos,
      voz: 'Mira qué cambia y qué no cuando el aire se enfría.',
      pasos: [
        { estado: { corte: 0 }, texto: `A ${K(P1.c1)} K, las partículas llenan toda la llanta y chocan contra sus paredes. Ese empuje de los choques es la presión.` },
        { estado: { corte: 1 }, texto: 'Al enfriarse son las mismas partículas, del mismo tamaño, y siguen llenando toda la llanta: un gas ocupa todo su recipiente.' },
        { estado: { corte: 1 }, texto: 'Lo que cambia es su rapidez. Más lentas, chocan menos seguido y más suave, y la presión de adentro baja.' },
        { estado: { corte: 1 }, texto: 'Para comparar temperaturas de gases se usa kelvin, que empieza en el cero absoluto: no hay kelvin negativos. Los exámenes suman 273 (el valor exacto es 273,15).', ecuacion: [T_, ` = ${P1.c1} + 273 = `, kK(P1.c1), SEP, T_, ` = −8 + 273 = `, kK(P1.c2)] },
      ],
    },
    regla: {
      texto: 'La presión de un gas es el empuje de los choques de sus partículas contra las paredes. Crece si hay más partículas en el mismo espacio o si se mueven más rápido, porque subió la temperatura; su tamaño no cambia. La temperatura va en kelvin, y la presión es la absoluta: lo que marca el manómetro más la de afuera.',
      ecuacion: [T_, ' = temperatura en °C + 273', SEP, P_, ' = ', PMAN, ' + ', PATM],
      condicion: 'la cantidad de gas no cambia y el gas sigue siendo gas: no se vuelve líquido.',
      voz: 'Kelvin para la temperatura; absoluta para la presión.',
      dibujo: llanta(4, 'lima', { alt: 'Lupa (un modelo): 12 partículas de aire en la llanta, en Lima; 3 atm adentro: el manómetro marca 2 atm y afuera hay 1 atm.' }),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k): la presión de las llantas se mide en frío. NHTSA: una llanta está
  // «fría» si no rodó en tres horas; al rodar se calienta y su presión sube (unos 4 a 6 psi, manual de Kia). La pregunta:
  // sacar aire de una llanta caliente la deja corta al enfriarse. Sin el número de partículas ni la noche de Predice.
  presion.mundo = {
    hecho: 'La presión de las llantas se mide en frío',
    parrafos: [
      'Los fabricantes de autos y la agencia de seguridad vial de Estados Unidos piden revisar la presión de las llantas en frío, es decir, cuando el vehículo no ha rodado en al menos tres horas. Al rodar, la llanta se calienta con el roce y su presión sube.',
      'El aire de una llanta caliente es el mismo, pero sus partículas van más rápido y chocan más fuerte contra la goma. Por eso el manómetro marca más que la presión recomendada, sin que nadie haya agregado aire.',
    ],
    pregunta: {
      texto: 'Un chofer llega de un viaje largo, mide sus llantas calientes y les saca aire hasta la presión recomendada. ¿Cómo estarán al día siguiente, ya frías?',
      opciones: [
        { id: 'c', texto: 'Por debajo de la presión recomendada', correcta: true },
        { id: 'igual', texto: 'Justo en la presión recomendada', error: 'QM-P-FIJA', siFuera: 'Es cierto que ya no entra ni sale aire. Pero al enfriarse, ese mismo aire choca menos fuerte, y la presión baja de la que se dejó en caliente.' },
        { id: 'encima', texto: 'Por encima, porque el aire frío se junta y empuja más', error: 'GQ2', siFuera: 'Bien que piensas en cómo se mueve el aire. Pero un gas frío no se junta en un lado: sigue en toda la llanta y empuja menos.' },
      ],
      porque: 'Se dejó la presión justa con el aire caliente. Al enfriarse, sus partículas chocan menos fuerte y la presión baja: la llanta queda por debajo de lo recomendado, con menos aire del que necesita.',
    },
    fuente: 'NHTSA, «Tire Safety: Everything Rides On It»: medir la presión en frío, tras tres horas sin rodar.',
  };

  // Así se resuelve y Ahora tú de la idea 1: listas distintas (las ciudades de «Así se resuelve» no están en «Ahora tú»),
  // sin la llanta de la misión ni la noche de Predice.
  const CIUDAD_AT = [['Tacna', 0.94], ['Arequipa', 0.75], ['Cusco', 0.66], ['Juliaca', 0.62]];
  const CIUDAD_RES = [['Huancayo', 0.67], ['Cajamarca', 0.71], ['La Rinconada', 0.53]];
  // Objetos que aguantan de 0,3 a 3 atm de manómetro (punto 10: una pelota de fútbol lleva menos de 1 atm y un balde no
  // aguanta presión; auditoría, 1 dic).
  const OBJ_P = ['una llanta de auto', 'una llanta de moto', 'un tanque de aire', 'una llanta de bicicleta', 'una llanta de camioneta'];
  presion.resuelve = {
    generar(s) {
      const [ciu, pa] = CIUDAD_RES[idx(s, CIUDAD_RES.length)], r = azar(s + 900), man = r.ent(3, 24) / 10, P = man + pa, ob = OBJ_P[idx(s + 1, 3)];
      return { enunciado: `En ${ciu}, con unos ${f(pa)} atm afuera, el manómetro de ${ob} marca ${f(man)} atm. ¿Cuál es la presión absoluta del aire de adentro?`, datos: [D_ABS],
        pasos: [
          { tipo: 'pide', texto: 'Se pide la presión absoluta, la que tiene de verdad el aire de adentro.' },
          { tipo: 'datos', texto: `El manómetro marca ${f(man)} atm y afuera hay ${f(pa)} atm.` },
          { tipo: 'regla', texto: 'El manómetro marca solo lo que la presión de adentro pasa a la de afuera; la absoluta es esa lectura más la de afuera.', ecuacion: [P_, ' = ', PMAN, ' + ', PATM] },
          { tipo: 'cuentas', texto: 'Se reemplazan los números.', ecuacion: [P_, ` = ${f(man)} + ${f(pa)}`, igv(vis(man) + vis(pa), P), atm(P)] },
          { tipo: 'sentido', texto: 'La absoluta sale mayor que lo que marca el manómetro, como debe ser: el aire de afuera también empuja.' },
        ],
        respuesta: [atm(P), ' adentro'] };
    },
  };
  const PAR_K = [[27, 327], [27, 127], [7, 287], [77, 427], [47, 367], [27, 54], [17, 307], [-23, 227], [127, 327], [-73, 127]];
  const CONCEPTO = [
    { sit: 'Una pelota bien cerrada se deja al sol y se calienta, sin cambiar de tamaño. ¿Qué pasa con sus partículas de aire?', bien: 'Siguen en toda la pelota, más rápidas, y chocan más',
      malas: [['GQ3', 'Suben y se juntan en la parte de arriba', 'Es cierto que el calor cambia algo en las partículas. Pero dentro de la pelota no suben: el gas sigue llenándola toda, solo que más rápido.'],
        ['GQ4', 'Cada partícula crece y empuja la pared', 'Bien que la presión sube. Pero no porque las partículas crezcan: tienen el mismo tamaño y chocan más fuerte y más seguido.'],
        ['GQ5', 'Aparecen más partículas de aire', 'Bien que hay más choques. Pero no entra aire: las mismas partículas se mueven más rápido.']] },
    { sit: 'Se empuja el émbolo de una jeringa tapada, sin que cambie la temperatura. ¿Qué pasa con sus partículas de aire?', bien: 'Las mismas quedan más juntas y chocan más seguido',
      malas: [['GQ4', 'Cada partícula se achica', 'Es cierto que el aire ocupa menos. Pero las partículas no se achican: se acercan entre ellas.'],
        ['GQ5', 'Algunas partículas desaparecen', 'Bien que el volumen baja. Pero la jeringa está tapada: no sale ni desaparece ninguna partícula.'],
        ['GQ3', 'Se amontonan junto al émbolo', 'Bien que quedan más juntas. Pero se reparten en todo el espacio que queda, no en un rincón.']] },
    { sit: 'Se bombea más aire a una llanta que no cambia de tamaño ni de temperatura. ¿Por qué sube su presión?', bien: 'Hay más partículas en el mismo espacio y chocan más',
      malas: [['QM-RAPIDEZ', 'Las partículas se mueven más rápido', 'Bien que hay más choques. Pero la rapidez depende de la temperatura, que no cambió: lo que aumenta es el número de partículas.'],
        ['GQ4', 'Las partículas crecen para llenar la llanta', 'Es cierto que la llanta queda más dura. Pero las partículas no crecen: hay más de ellas.'],
        ['GQ3', 'El aire nuevo se queda junto a la válvula', 'Bien que entra aire nuevo. Pero un gas se reparte solo por todo el espacio que tiene.']] },
  ];
  presion.ahoraTu = {
    voz: 'Kelvin si comparas temperaturas; si es presión, afuera también empuja.',
    generar(s) {
      const tipo = ['kelvin', 'absoluta', 'particulas'][idx(s, 3)], k = Math.floor(s / 3), r = azar(s);
      if (tipo === 'kelvin') {
        const [a, b] = PAR_K[idx(k, PAR_K.length)], x = K(b) / K(a), fv = y => `${f(y)} veces`;
        return { pregunta: `Un gas pasa de ${f(a, 0)} °C a ${f(b, 0)} °C. ¿Por cuánto se multiplica su temperatura absoluta?`, datos: [D_K],
          opciones: opciones(x, [
            { id: 'celsius', v: b / a, error: 'QU3', siFuera: `Dividiste las temperaturas, bien, pero en °C. Para un gas se comparan en kelvin: ${K(b)} K entre ${K(a)} K.` },
            { id: 'inv', v: K(a) / K(b), error: 'QM-INVERSA', siFuera: `Pasaste bien a kelvin, pero dividiste al revés: la temperatura final, ${K(b)} K, va arriba.` },
            { id: 'resta', v: b - a, error: 'QU3', siFuera: `${f(b - a, 0)} es cuánto subió, en grados; la pregunta pide cuántas veces: se dividen las temperaturas en kelvin.` },
          ], fv),
          solucion: { texto: `En kelvin: ${K(a)} K y ${K(b)} K.`, ecuacion: [{ frac: [String(K(b)), String(K(a))] }, ig(x), fv(x)] } };
      }
      if (tipo === 'absoluta') {
        const [ciu, pa] = CIUDAD_AT[idx(k, CIUDAD_AT.length)], man = r.ent(4, 30) / 10, P = man + pa, ob = OBJ_P[idx(k + 2, OBJ_P.length)];
        if (r() < 0.5) return { pregunta: `En ${ciu}, con ${pa === 1 ? '' : 'unos '}${f(pa)} atm afuera, el manómetro de ${ob} marca ${f(man)} atm. ¿Cuál es la presión absoluta adentro?`, datos: [D_ABS],
          opciones: opciones(P, [
            { id: 'man', v: man, error: 'GQ8', siFuera: 'Leíste bien el manómetro, pero marca solo lo que pasa a la de afuera. Falta sumar la presión del aire de afuera.' },
            { id: 'resta', v: man - pa, error: 'GQ8', siFuera: 'Bien que usas la presión de afuera, pero se suma: adentro hay lo que marca el manómetro y además lo de afuera.' },
            { id: 'lima', v: man + 1, error: 'GQ8', siFuera: `Sumar la de afuera está bien, pero en ${ciu} afuera hay ${f(pa)} atm, no la de Lima.` },
          ], fAtm),
          solucion: { texto: 'La absoluta es el manómetro más la de afuera.', ecuacion: [P_, ` = ${f(man)} + ${f(pa)}`, igv(vis(man) + vis(pa), P), atm(P)] } };
        const Pa = r.ent(15, 40) / 10, m2 = Pa - pa;
        return { pregunta: `El aire de ${ob} tiene ${f(Pa)} atm de presión absoluta. En ${ciu}, con ${pa === 1 ? '' : 'unos '}${f(pa)} atm afuera, ¿cuánto marca su manómetro?`, datos: [D_ABS],
          opciones: opciones(m2, [
            { id: 'abs', v: Pa, error: 'GQ8', siFuera: 'Bien que adentro hay esa presión. Pero el manómetro no marca la absoluta: marca solo lo que pasa a la de afuera.' },
            { id: 'suma', v: Pa + pa, error: 'GQ8', siFuera: 'Usaste bien la presión de afuera, pero para el manómetro se resta: marca la absoluta menos la de afuera.' },
            { id: 'lima', v: Pa - 1, error: 'GQ8', siFuera: `Restar la de afuera está bien, pero en ${ciu} afuera hay ${f(pa)} atm, no la de Lima.` },
          ], fAtm),
          solucion: { texto: 'El manómetro marca la absoluta menos la de afuera.', ecuacion: [PMAN, ` = ${f(Pa)} − ${f(pa)}`, igv(vis(Pa) - vis(pa), m2), atm(m2)] } };
      }
      const c = CONCEPTO[idx(k, CONCEPTO.length)];
      return { pregunta: c.sit, datos: ['La presión de un gas viene de los choques de sus partículas contra las paredes'],
        opciones: [{ id: 'c', texto: c.bien, correcta: true }, ...c.malas.map(([e, t, sf], i) => ({ id: `m${i}`, texto: t, error: e, siFuera: sf }))],
        solucion: { texto: 'Las partículas no cambian de tamaño ni de número si no entra ni sale gas; un gas siempre ocupa todo su recipiente. La temperatura cambia su rapidez.' } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 2: cambia una condición a la vez (Boyle, Charles, Gay-Lussac y la ley general; otra Predice) ----------
  // Objeto: la jeringa tapada (quim-gases). Juego: el cilindro con la misma cantidad de gas; se mueve el émbolo (V) y se
  // elige la temperatura; la lectura da P y el producto P·V.
  // Cambia: V y T · Permanece: la cantidad de gas · Se reserva: el émbolo libre (P fija), que es la Predice · Debe verse:
  // que a T fija P·V no cambia.
  // Errores: GQ20 y GQ7 (aplicar la ley que no corresponde: con el émbolo libre, «solo baja la presión»), QU3 (°C),
  // QM-INVERSA (la razón al revés), GQ8 (la manométrica en la ley), QM-BOYLE-DIRECTA (P y V en el mismo sentido).
  const CTE = 0.008;   // P·V/T del gas del juego, en atm·L/K (unos 0,098 mol): a 300 K, P·V = 2,4 atm·L
  const pCil = v => CTE * v.t / v.v;
  const cilindro = v => lupa([{ titulo: `${f(v.t, 0)} K`, forma: 'cilindro', nivel: v.v / 4, particulas: aire(8), rotulo: `${f(v.v, 1)} L · ${f(pCil(v))} atm` }],
    { alt: `Lupa (un modelo): el mismo gas en un cilindro de ${f(v.v, 1)} L a ${f(v.t, 0)} K; su presión es ${f(pCil(v))} atm.` });
  const P2 = { v1: 60, c1: 27, c2: 7 };
  P2.v2 = P2.v1 * K(P2.c2) / K(P2.c1);
  const jer = (ver, extra = {}) => lupa([
    { titulo: `A ${K(P2.c1)} K`, forma: 'cilindro', nivel: P2.v1 / 80, particulas: aire(8), rotulo: `${P2.v1} mL` },
  ].concat(ver ? [{ titulo: `A ${K(P2.c2)} K`, forma: 'cilindro', nivel: P2.v2 / 80, particulas: aire(8, extra.desde ? { desde: extra.desde } : {}), rotulo: `${f(P2.v2)} mL` }] : []),
  { flechas: ver, alt: ver ? `Lupa (un modelo): ${P2.v1} mL de aire a ${K(P2.c1)} K; con el émbolo libre, a ${K(P2.c2)} K ocupa ${f(P2.v2)} mL.` : `Lupa (un modelo): ${P2.v1} mL de aire a ${K(P2.c1)} K, con el émbolo libre.` });
  const ejesCharles = extra => Object.assign({
    x: { min: 0, max: 320, paso: 80, nombre: 'T', unidad: 'K', decimales: 0, color: 'h' },
    y: { min: 0, max: 70, paso: 10, nombre: 'V', unidad: 'mL', decimales: 0, color: 'i' },
    curvas: [{ puntos: [[0, 0], [320, 64]], color: 'i', desde: 3, discontinua: true }],
    // Lector en frío (1 dic): el segundo punto lleva su número. Los dos rótulos juntos se pisan (los puntos quedan a 20 K y
    // 4 mL); desde el paso 2, el de 60 mL se lee en su guía y en el eje, y el rótulo pasa al punto nuevo.
    puntos: [{ x: 300, y: P2.v1, color: 'i', rotulo: `${P2.v1} mL`, guias: true, desde: 1, hasta: 1 }, { x: 300, y: P2.v1, color: 'i', guias: true, desde: 2 },
      { x: 280, y: P2.v2, color: 'i', rotulo: `${f(P2.v2)} mL`, guias: true, desde: 2 }],
    alt: `Volumen contra temperatura con el émbolo libre: ${P2.v1} mL a 300 K y ${f(P2.v2)} mL a 280 K; la recta que los une pasa por 0 K.`,
  }, extra);

  // Ejemplos de la idea 2. Revisado aparte (verif/ejemplos.py): cada ley se rehace con fracciones exactas.
  // Letras correctas de nivel 3: C, A, E, B, D.
  const mL = (x, d = 2) => Vv(`${f(x, d)} mL`);
  const ley = (nombre, texto, ec) => ({ texto: `${nombre}: ${texto}`, ecuacion: ec });
  const EJEMPLOS_LC = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Apretar el aire', enunciado: 'Un émbolo comprime 6 L de aire que están a 1 atm hasta dejarlos en 2 L, sin cambiar la temperatura. ¿Qué presión tiene ahora el aire?', datos: [D_GEN],
      solucion: [ley('Boyle', 'con T fija, P·V no cambia.', [sb(P_, '2'), ' = ', { frac: ['1 · 6', '2'] }, ' = ', atm(3)])], respuesta: [atm(3)] });
    E.push({ nivel: 1, titulo: 'Tirar del émbolo', enunciado: 'Una jeringa tapada tiene 40 mL de aire a 1 atm. Se tira del émbolo hasta 50 mL sin cambiar la temperatura. ¿Qué presión queda adentro?', datos: [D_GEN],
      solucion: [ley('Boyle', 'más volumen, menos presión, en la misma proporción.', [sb(P_, '2'), ' = ', { frac: ['1 · 40', '50'] }, ' = ', atm(0.8)])], respuesta: [atm(0.8)] });
    E.push({ nivel: 1, titulo: 'Un globo que se enfría', enunciado: 'Un globo tiene 3 L de aire a 300 K. Se enfría hasta 250 K y su presión no cambia. ¿Qué volumen tiene ahora?', datos: [D_GEN],
      solucion: [ley('Charles', 'con P fija, V/T no cambia.', [sb(V_, '2'), ' = 3 · ', { frac: ['250', '300'] }, ' = ', litros(2.5)])], respuesta: [litros(2.5)] });
    E.push({ nivel: 1, titulo: 'Un tanque al sol', enunciado: 'Un tanque rígido tiene gas a 2 atm y 280 K. Al dejarlo al sol, el gas llega a 315 K. ¿Qué presión absoluta tiene ahora?', datos: [D_GEN],
      solucion: [ley('Gay-Lussac', 'con V fijo, P/T no cambia.', [sb(P_, '2'), ' = 2 · ', { frac: ['315', '280'] }, ' = ', atm(2.25)])], respuesta: [atm(2.25)] });
    E.push({ nivel: 1, titulo: 'Qué queda fijo', enunciado: 'Una lata rígida y cerrada con aire se pone al sol. ¿Qué condición no cambia y qué ley describe lo que pasa?', datos: [D_GEN],
      solucion: [{ texto: 'La lata no se estira: el volumen queda fijo y no sale aire. Cambian la temperatura y la presión, así que se tacha V en la ley general.', ecuacion: [{ frac: [sb(P_, '1'), sb(T_, '1')] }, ' = ', { frac: [sb(P_, '2'), sb(T_, '2')] }] }],
      respuesta: ['El volumen; es la ley de Gay-Lussac'] });
    E.push({ nivel: 2, titulo: 'Presión en mmHg', enunciado: 'Un gas ocupa 380 mL a 760 mmHg. ¿Qué volumen ocupa a 950 mmHg, a la misma temperatura?', datos: [D_GEN, D_MMHG],
      solucion: [{ texto: 'Boyle. Las dos presiones están en la misma unidad, así que no hace falta pasarlas a atmósferas.', ecuacion: [sb(V_, '2'), ' = 380 · ', { frac: ['760', '950'] }, ' = ', mL(304)] }], respuesta: [mL(304)] });
    E.push({ nivel: 2, titulo: 'La temperatura que falta', enunciado: 'Un globo de 2 L a 27 °C llega a 2,2 L con la presión fija. ¿A qué temperatura, en °C, está ahora?', datos: [D_GEN, D_K],
      solucion: [{ texto: 'Charles, en kelvin: 27 °C son 300 K. El volumen creció 1,1 veces (2,2 L entre 2 L); la temperatura absoluta, también.', ecuacion: [sb(T_, '2'), ' = 300 · ', { frac: ['2,2', '2'] }, ' = ', kel(330)] },
        { texto: 'Se vuelve a °C.', ecuacion: ['330 − 273 = ', cC(57)] }], respuesta: [cC(57)] });
    E.push({ nivel: 2, titulo: 'Hasta dónde enfriar', enunciado: 'Un tanque rígido tiene 4 atm absolutas a 17 °C. ¿A qué temperatura, en °C, hay que enfriarlo para que baje a 3,6 atm?', datos: [D_GEN, D_K],
      solucion: [{ texto: 'Gay-Lussac, en kelvin: 17 °C son 290 K.', ecuacion: [sb(T_, '2'), ' = 290 · ', { frac: ['3,6', '4'] }, ' = ', kel(261)] }, { texto: 'Se vuelve a °C.', ecuacion: ['261 − 273 = ', cC(-12)] }], respuesta: [cC(-12)] });
    E.push({ nivel: 2, titulo: 'Cambian dos a la vez', enunciado: 'La misma cantidad de gas pasa de 10 L, 1 atm y 300 K a 2 atm y 360 K. ¿Qué volumen ocupa?', datos: [D_GEN],
      solucion: [{ texto: 'Cambian la presión y la temperatura: se usa la ley general y se despeja el volumen final.', ecuacion: [sb(V_, '2'), ' = 10 · ', { frac: ['1', '2'] }, ' · ', { frac: ['360', '300'] }, ' = ', litros(6)] }], respuesta: [litros(6)] });
    E.push({ nivel: 2, titulo: 'Un porcentaje que engaña', enunciado: 'A temperatura fija, el volumen de un gas baja 20 %. ¿En qué porcentaje sube su presión?', datos: [D_GEN],
      solucion: [{ texto: 'El volumen queda en 0,8 del inicial; como P·V no cambia, la presión se divide entre 0,8.', ecuacion: [sb(P_, '2'), ' = ', { frac: [sb(P_, '1'), '0,8'] }, ' = 1,25 · ', sb(P_, '1')] },
        { texto: 'Sube 25 %, no 20 %: Boyle es una proporción inversa, no una resta.' }], respuesta: [Pp('25 %'), ' más'] });
    {
      const bien = 8.2 * (1 / 3) * (450 / 300);
      const al = alternativas(bien, [{ v: 8.2 / 3 * 177 / 27, por: 'usa las temperaturas en °C' }, { v: 8.2 * 3 * 1.5, por: 'pone la razón de presiones al revés' }, { v: 8.2 * 1.5, por: 'solo corrige la temperatura' }, { v: 8.2 / 3, por: 'solo corrige la presión' }], 'C', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'La ley general', enunciado: 'Un gas ocupa 8,2 L a 1 atm y 27 °C. ¿Qué volumen ocupa la misma cantidad de gas a 3 atm y 177 °C?', datos: [D_GEN, D_K], alternativas: al.alternativas,
        solucion: [{ texto: 'En kelvin: 300 K y 450 K. Cambian P y T, así que va la ley general.', ecuacion: [sb(V_, '2'), ' = 8,2 · ', { frac: ['1', '3'] }, ' · ', { frac: ['450', '300'] }, ' = ', litros(bien)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const bien = 5 * K(20) / K(10);
      const al = alternativas(bien, [{ v: 10, por: 'duplica el volumen porque los °C se duplicaron' }, { v: 5, por: 'cree que el volumen no cambia con la presión fija' }, { v: 5 * K(10) / K(20), por: 'pone las temperaturas al revés' }, { v: 5 * (20 - 273) / (10 - 273), por: 'resta 273 en vez de sumarlo' }], 'A', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'El doble que no es doble', enunciado: 'Un gas con la presión fija ocupa 5 L a 10 °C. Se calienta hasta 20 °C. ¿Qué volumen ocupa ahora?', datos: [D_GEN, D_K], alternativas: al.alternativas,
        solucion: [{ texto: 'En kelvin: 283 K y 293 K. La temperatura absoluta sube muy poco, y el volumen también.', ecuacion: [sb(V_, '2'), ' = 5 · ', { frac: ['293', '283'] }, ig(bien), litros(bien)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas(20, [{ v: 10, por: 'usa lo que marca el manómetro, 1 atm, como si fuera la presión' }, { v: 5, por: 'pone la razón de presiones al revés' }, { v: 30, por: 'suma la presión de afuera dos veces' }, { v: 11, por: 'suma 1 L por cada atmósfera' }], 'E', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'El manómetro engaña', enunciado: 'En Lima, el manómetro de un tanque de 10 L marca 1 atm. Todo su gas pasa a un globo, a la misma temperatura, donde queda a 1 atm absoluta. ¿Qué volumen ocupa?', datos: [D_GEN, D_ABS], alternativas: al.alternativas,
        solucion: [{ texto: 'En la ley va la presión absoluta: en el tanque, 1 atm del manómetro más 1 atm de afuera: 2 atm. Con T fija, Boyle.', ecuacion: [sb(V_, '2'), ' = 10 · ', { frac: ['2', '1'] }, ' = ', litros(20)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Sube 50 %', 'Sube unos 33 %', 'Baja 25 %', 'Se triplica', 'No cambia'];
      E.push({ nivel: 3, titulo: 'Dos cambios en porcentaje', enunciado: 'La presión absoluta de un gas sube 50 % y su temperatura en kelvin se duplica, sin que entre ni salga gas. ¿Qué pasa con su volumen?', datos: [D_GEN], alternativas: ops,
        solucion: [{ texto: 'Con la ley general: el volumen va por la temperatura y entre la presión.', ecuacion: [sb(V_, '2'), ' = ', sb(V_, '1'), ' · ', { frac: ['2', '1,5'] }, ' ≈ 1,33 · ', sb(V_, '1')] },
          { texto: ['La ', letra('A'), ' resta 2 − 1,5 y lo lee como 50 %; la ', letra('C'), ' divide al revés; la ', letra('D'), ' multiplica 2 por 1,5, y la ', letra('E'), ' cree que los dos cambios se anulan.'] }],
        respuesta: [letra('B')] });
    }
    {
      const ops = ['Baja su volumen: ley de Charles', 'No cambia nada, porque está cerrada', 'Sube su presión, porque el frío la comprime', 'Baja su presión: ley de Gay-Lussac', 'Baja su volumen: ley de Boyle'];
      E.push({ nivel: 3, titulo: 'La lata en el congelador', enunciado: 'Una lata rígida y bien cerrada, con aire, se mete al congelador. ¿Qué cambia en el aire de adentro y qué ley lo describe?', datos: [D_GEN], alternativas: ops,
        solucion: [{ texto: 'La lata no se encoge y no sale aire: el volumen y la cantidad quedan fijos. Al bajar la temperatura, baja la presión, en la proporción de Gay-Lussac.' },
          { texto: ['La ', letra('A'), ' usa Charles, que pide un émbolo libre; la ', letra('B'), ' olvida que la temperatura sí cambia; la ', letra('C'), ' lo dice al revés, y la ', letra('E'), ' usa Boyle, que pide la temperatura fija.'] }],
        respuesta: [letra('D')] });
    }
    return E;
  })();

  const condicion = {
    id: 'una-condicion',
    titulo: 'Cambia una condición a la vez',
    pregunta: '¿Cómo cambia un gas si se cambia su presión, su volumen o su temperatura?',
    temas: ['Leyes de Boyle, Charles y Gay-Lussac'],
    pieza: 'quim-particulas',
    aprendizaje: 'Con la misma cantidad de gas, P·V/T no cambia; lo que queda fijo se tacha, y la temperatura va en kelvin.',
    actividad: 'Mover el émbolo y la temperatura de un cilindro y leer su presión.',
    lee: {
      tarjetas: [
        { titulo: 'La jeringa tapada', texto: 'Tapa la punta de una jeringa con aire y empuja el émbolo: cuesta cada vez más, porque el aire de adentro empuja de vuelta. No entra ni sale aire: es siempre la misma cantidad de gas.',
          pieza: 'quim-gases', dibujo: OBJ('jeringa', 'La jeringa con la punta tapada') },
        { titulo: 'Tres condiciones', texto: 'Un gas encerrado tiene tres condiciones que se pueden medir: su presión, su volumen y su temperatura. Si cambia una, cambia al menos otra. Para entender cómo, conviene dejar una fija y mirar las otras dos.' },
        { titulo: 'Qué mirar', texto: 'En el juego hay siempre el mismo gas en el cilindro. Mueve el émbolo con la temperatura quieta y mira qué pasa con la presión; después cambia la temperatura con el émbolo quieto.' },
      ],
    },
    ejemplos: EJEMPLOS_LC,
    juega: {
      consigna: 'El cilindro tiene siempre la misma cantidad de gas. Mueve el émbolo para cambiar su volumen y elige la temperatura; lee la presión.',
      mision: { texto: 'Sin cambiar la temperatura, deja la presión en el doble del inicio.', logrado: v => v.t === 300 && Math.abs(pCil(v) - 1.2) < 1e-9,
        bien: 'Listo: con la mitad del volumen, la presión se duplicó.' },
      voz: 'Cambia una cosa a la vez y mira la presión.',
      leyenda: [{ s: P_, t: 'presión del gas' }, { s: V_, t: 'volumen, lo que deja el émbolo' }, { s: T_, t: 'temperatura, en kelvin' }, { s: 'N₂ y O₂', t: 'bolitas con punto y llenas: el aire' }],
      controles: [
        { id: 'v', etiqueta: 'V', color: 'c-i', min: 1, max: 4, paso: 0.5, inicio: 4, unidad: 'L', decimales: 1 },
        { id: 't', etiqueta: 'T', color: 'c-h', min: 200, max: 400, paso: 50, inicio: 300, unidad: 'K', decimales: 0 },
      ],
      dibujo: v => cilindro(v),
      lectura: v => { const P = pCil(v); return [P_, ' · ', V_, ` = ${f(P)} · ${f(v.v, 1)}`, igv(vis(P) * v.v, P * v.v), `${f(P * v.v)} atm·L a ${f(v.t, 0)} K`]; },
      minimo: 3,
      arrastres: [{ id: 'embolo', etiqueta: 'émbolo del cilindro', color: 'c-i', donde: v => embolo(cilindro(v)),
        mover: (pt, v) => ({ v: Math.max(1, Math.min(4, Math.round(nivelEn(cilindro(v), pt.y) * 4 * 2) / 2)) }) }],
    },
    predice: {
      pregunta: `Un cilindro tapado, con un émbolo que corre libre como el de una jeringa, tiene ${P2.v1} mL de aire a ${P2.c1} °C. Se mete a la refrigeradora hasta ${P2.c2} °C. ¿Qué volumen tiene ahora el aire?`,
      datos: [`${P2.c1} °C equivalen a ${K(P2.c1)} K, y ${P2.c2} °C, a ${K(P2.c2)} K`, 'Con el émbolo libre, la presión de adentro queda igual a la de afuera'],
      voz: 'Piensa qué queda fijo con el émbolo libre.',
      opciones: [
        { id: 'c', texto: `${f(P2.v2)} mL`, correcta: true },
        { id: 'igual', texto: `${P2.v1} mL: solo baja la presión`, error: 'GQ20', siFuera: 'Así pasaría en un tanque rígido. Aquí el émbolo corre libre: la presión se queda igual a la de afuera y lo que baja es el volumen.' },
        { id: 'celsius', texto: `${f(P2.v1 * P2.c2 / P2.c1, 1)} mL`, error: 'QU3', siFuera: `Bien que el volumen baja con la temperatura. Pero la proporción va en kelvin, ${K(P2.c2)} K entre ${K(P2.c1)} K, no ${P2.c2} entre ${P2.c1}.` },
        { id: 'inv', texto: `${f(P2.v1 * K(P2.c1) / K(P2.c2), 1)} mL`, error: 'QM-INVERSA', siFuera: 'Usaste bien los kelvin, pero la razón al revés: con menos temperatura, el aire ocupa menos, no más.' },
      ],
      dibujo: jer(false),
      revelar: jer(true),
      coincide: `Coincide: el volumen baja en la misma proporción que los kelvin, de ${K(P2.c1)} a ${K(P2.c2)}: ${f(P2.v2)} mL.`,
      noCoincide: `Con el émbolo libre, el volumen sigue a la temperatura en kelvin: ${f(P2.v2)} mL.`,
    },
    mira: {
      haz: ['Mete la jeringa al frío', 'Sigue la recta hasta 0 K', 'Junta las tres leyes'],
      pieza: 'ejes',
      datos: ejesCharles({}),
      voz: 'Sigue el volumen mientras baja la temperatura.',
      pasos: [
        { estado: { corte: 1 }, texto: `Al empezar: ${P2.v1} mL a ${K(P2.c1)} K. Con el émbolo libre, la presión de adentro es siempre la de afuera.`, ecuacion: [{ frac: [V_, T_] }, ' = ', { frac: [`${P2.v1}`, `${K(P2.c1)}`] }, ' = 0,2 mL/K'] },
        { estado: { corte: 2 }, texto: 'Al enfriarse, las partículas empujan menos y el émbolo baja hasta que la presión vuelve a ser la de afuera. V/T no cambia.', ecuacion: [sb(V_, '2'), ` = 0,2 · ${K(P2.c2)} = `, mL(P2.v2)] },
        { estado: { corte: 3 }, texto: 'La recta pasa por 0 K: por eso la proporción va en kelvin. Con °C, el aire quedaría en 15,6 mL, y eso no pasa.' },
        { estado: { corte: 3 }, texto: 'Las tres leyes caben en una: con la misma cantidad de gas, P·V/T no cambia. Lo que queda fijo se tacha.', ecuacion: [{ frac: [[sb(P_, '1'), sb(V_, '1')], sb(T_, '1')] }, ' = ', { frac: [[sb(P_, '2'), sb(V_, '2')], sb(T_, '2')] }] },
      ],
    },
    regla: {
      texto: 'Con la misma cantidad de gas, P·V/T no cambia; si cambian dos condiciones, se usa así, entera. Con la temperatura fija, P·V es constante (Boyle); con la presión fija, V/T (Charles); con el volumen fijo, P/T (Gay-Lussac).',
      ecuacion: [{ frac: [[sb(P_, '1'), sb(V_, '1')], sb(T_, '1')] }, ' = ', { frac: [[sb(P_, '2'), sb(V_, '2')], sb(T_, '2')] }, SEP, sb(P_, '1'), sb(V_, '1'), ' = ', sb(P_, '2'), sb(V_, '2'), SEP,
        { frac: [sb(V_, '1'), sb(T_, '1')] }, ' = ', { frac: [sb(V_, '2'), sb(T_, '2')] }, SEP, { frac: [sb(P_, '1'), sb(T_, '1')] }, ' = ', { frac: [sb(P_, '2'), sb(T_, '2')] }],
      condicion: 'la cantidad de gas no cambia (no entra, no sale y no reacciona), el gas se comporta como ideal, T va en kelvin y P es la absoluta.',
      voz: 'Primero anota qué queda fijo. Después elige la ley.',
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 2: las bolsas de papitas selladas en la costa se inflan en la sierra (Boyle). Museum of
  // Science, Boston. La pregunta: 500 mL de aire sellado en Lima (1 atm) ocuparían 500/0,62 ≈ 806 mL en Juliaca.
  const BOL = { v1: 500, p2: 0.62 };
  BOL.v2 = BOL.v1 / BOL.p2;
  condicion.mundo = {
    hecho: 'Las bolsas de papitas se inflan en la sierra',
    parrafos: [
      'Las bolsas de papitas y de galletas se sellan en fábricas de la costa, con aire adentro a la presión de allí. Cuando un bus las lleva a Puno o a Cusco, llegan tan infladas que parecen a punto de reventar, aunque nadie les metió aire.',
      'Adentro hay la misma cantidad de gas, a una temperatura parecida. Lo que cambió es la presión de afuera, que en la sierra es mucho menor: el aire de la bolsa empuja más que el de afuera y la estira hasta ocupar más volumen.',
    ],
    pregunta: {
      texto: `Una bolsa sellada en Lima (1 atm) tiene ${BOL.v1} mL de aire. En Juliaca, con ${f(BOL.p2)} atm afuera y la misma temperatura, ¿qué volumen ocuparía ese aire si la bolsa se pudiera estirar?`,
      opciones: [
        { id: 'c', texto: `Unos ${f(BOL.v2, 0)} mL`, correcta: true },
        { id: 'directa', texto: `Unos ${f(BOL.v1 * BOL.p2, 0)} mL`, error: 'QM-BOYLE-DIRECTA', siFuera: 'Usaste bien la presión de Juliaca, pero multiplicaste: con menos presión el aire ocupa más, así que se divide entre 0,62.' },
        { id: 'igual', texto: `${BOL.v1} mL, porque está sellada`, error: 'QM-P-FIJA', siFuera: 'Es cierto que no entra ni sale aire. Pero con menos presión afuera, ese mismo aire empuja la bolsa y ocupa más volumen.' },
      ],
      porque: `Con la temperatura fija, P·V no cambia: si la presión baja a 0,62 de la de Lima, el volumen crece en la proporción inversa. ${BOL.v1} mL entre 0,62 dan unos ${f(BOL.v2, 0)} mL: por eso la bolsa llega tan tensa.`,
    },
    fuente: 'Museum of Science, Boston: «Why do chip bags puff up on planes?»; OpenStax, Chemistry 2e, §9.2 (ley de Boyle).',
  };

  // Así se resuelve (ley general) y Ahora tú (Boyle, Charles, Gay-Lussac y general): listas distintas, sin la jeringa de
  // Predice, el cilindro de la misión ni los casos de los ejemplos.
  const RES2 = [[5, 2, 27, 3, 127], [12, 1, 7, 1.5, 77], [3, 4, 47, 2, 7], [6, 0.8, 17, 1.2, 157], [9, 2, -3, 3, 87]];
  condicion.resuelve = {
    generar(s) {
      const [v1, p1, c1, p2, c2] = RES2[idx(s, RES2.length)], T1 = K(c1), T2 = K(c2), v2 = MG.cambio({ P: p1, V: v1, T: T1 }, { P: p2, T: T2 }, 'V').V;
      return { enunciado: `Un gas ocupa ${f(v1)} L a ${f(p1)} atm y ${f(c1, 0)} °C. ¿Qué volumen ocupa la misma cantidad de gas a ${f(p2)} atm y ${f(c2, 0)} °C?`, datos: [D_GEN, D_K],
        pasos: [
          { tipo: 'pide', texto: 'Se pide el volumen final de la misma cantidad de gas.' },
          { tipo: 'datos', texto: `Cambian la presión, de ${f(p1)} a ${f(p2)} atm, y la temperatura: ${f(c1, 0)} °C son ${T1} K y ${f(c2, 0)} °C son ${T2} K.` },
          { tipo: 'regla', texto: 'Cambian dos condiciones y la cantidad de gas no: va la ley general, en kelvin.', ecuacion: [{ frac: [[sb(P_, '1'), sb(V_, '1')], sb(T_, '1')] }, ' = ', { frac: [[sb(P_, '2'), sb(V_, '2')], sb(T_, '2')] }] },
          { tipo: 'cuentas', texto: 'Se despeja el volumen final: el volumen inicial, por la razón de presiones y por la razón de temperaturas.', ecuacion: [sb(V_, '2'), ` = ${f(v1)} · `, { frac: [f(p1), f(p2)] }, ' · ', { frac: [String(T2), String(T1)] }, ig(v2), litros(v2)] },
          { tipo: 'sentido', texto: `${p2 > p1 ? 'Más presión achica el volumen' : 'Menos presión agranda el volumen'} y ${T2 > T1 ? 'más temperatura lo agranda' : 'menos temperatura lo achica'}: el resultado combina los dos efectos.` },
        ],
        respuesta: [litros(v2)] };
    },
  };
  const P_BOY = [[2, 3, 6], [1.5, 8, 4], [0.8, 5, 2], [3, 2, 6], [1.2, 10, 4], [2.5, 4, 5]], C_CHA = [[4, 27, 87], [6, 17, 77], [3, 7, 147], [8, 127, 27], [5, -23, 127]];
  const C_GAY = [[3, 7, 37], [2, 27, 87], [5, -13, 27], [4, 47, 7], [6, 17, -13]], GEN = [[4, 1, 27, 2, 87], [10, 2, 7, 4, 147], [2, 3, 127, 1, 27], [8, 1.5, -23, 1, 27]];
  condicion.ahoraTu = {
    voz: 'Anota qué queda fijo antes de calcular.',
    generar(s) {
      const tipo = ['boyle', 'charles', 'gay', 'general'][idx(s, 4)], k = Math.floor(s / 4), r = azar(s);
      if (tipo === 'boyle') {
        const [p1, v1, v2] = P_BOY[idx(k, P_BOY.length)], p2 = MG.cambio({ P: p1, V: v1, T: 1 }, { V: v2 }, 'P').P;
        return { pregunta: `Un gas a temperatura fija pasa de ${f(v1)} L a ${f(v2)} L. Si estaba a ${f(p1)} atm, ¿qué presión tiene ahora?`, datos: [D_GEN],
          opciones: opciones(p2, [
            { id: 'directa', v: p1 * v2 / v1, error: 'QM-BOYLE-DIRECTA', siFuera: 'Usaste bien la razón de volúmenes, pero al revés: con T fija, si el volumen baja la presión sube, y al revés.' },
            { id: 'igual', v: p1, error: 'QM-P-FIJA', siFuera: 'Es cierto que la temperatura no cambia. Pero con otro volumen, las mismas partículas chocan más o menos seguido: la presión cambia.' },
            { id: 'resta', v: p1 + v1 - v2, error: 'QM-RESTA', siFuera: 'Bien que la presión cambia cuando cambia el volumen. Pero no se suman ni se restan litros: lo que no cambia es el producto P·V.' },
          ], fAtm),
          solucion: { texto: 'Boyle: con T fija, P·V no cambia.', ecuacion: [sb(P_, '2'), ` = ${f(p1)} · `, { frac: [f(v1), f(v2)] }, ig(p2), atm(p2)] } };
      }
      if (tipo === 'charles' || tipo === 'gay') {
        const [x1, c1, c2] = (tipo === 'charles' ? C_CHA : C_GAY)[idx(k, 5)], x2 = x1 * K(c2) / K(c1), ch = tipo === 'charles';
        const fx = ch ? fL : fAtm, col = ch ? litros : atm;
        return { pregunta: ch ? `Un globo con la presión fija tiene ${f(x1)} L a ${f(c1, 0)} °C. ¿Qué volumen tiene a ${f(c2, 0)} °C?` : `Un tanque rígido tiene gas a ${f(x1)} atm y ${f(c1, 0)} °C. ¿Qué presión absoluta tiene a ${f(c2, 0)} °C?`, datos: [D_GEN, D_K],
          opciones: opciones(x2, [
            { id: 'celsius', v: x1 * c2 / c1, error: 'QU3', siFuera: `Bien que ${ch ? 'la presión está fija' : 'el volumen está fijo'} y usas la razón de temperaturas. Pero va en kelvin: ${K(c2)}/${K(c1)}.` },
            { id: 'inv', v: x1 * K(c1) / K(c2), error: 'QM-INVERSA', siFuera: `Pasaste bien a kelvin, pero la razón va al revés: ${K(c2) > K(c1) ? 'al subir' : 'al bajar'} la temperatura, ${ch ? 'el volumen' : 'la presión'} ${K(c2) > K(c1) ? 'sube' : 'baja'}.` },
            { id: 'otra', v: x1, error: ch ? 'GQ20' : 'GQ7', siFuera: ch ? 'Así sería en un recipiente rígido. El globo puede estirarse: con la presión fija, lo que cambia es su volumen.' : 'Así sería con un émbolo libre. El tanque es rígido: no cambia su volumen, cambia su presión.' },
          ], fx),
          solucion: { texto: `${ch ? 'Charles' : 'Gay-Lussac'}, en kelvin: ${K(c1)} K y ${K(c2)} K.`, ecuacion: [sb(ch ? V_ : P_, '2'), ` = ${f(x1)} · `, { frac: [String(K(c2)), String(K(c1))] }, ig(x2), col(x2)] } };
      }
      const [v1, p1, c1, p2, c2] = GEN[idx(k, GEN.length)], v2 = v1 * p1 / p2 * K(c2) / K(c1);
      return { pregunta: `Un gas ocupa ${f(v1)} L a ${f(p1)} atm y ${f(c1, 0)} °C. ¿Qué volumen ocupa a ${f(p2)} atm y ${f(c2, 0)} °C?`, datos: [D_GEN, D_K],
        opciones: opciones(v2, [
          { id: 'celsius', v: v1 * p1 / p2 * c2 / c1, error: 'QU3', siFuera: 'La ley general está bien elegida, pero las temperaturas van en kelvin, no en °C.' },
          { id: 'pinv', v: v1 * p2 / p1 * K(c2) / K(c1), error: 'QM-INVERSA', siFuera: 'La temperatura está bien usada, pero la razón de presiones va al revés: con más presión, el volumen baja.' },
          { id: 'solo-t', v: v1 * K(c2) / K(c1), error: 'QM-UNA-SOLA', siFuera: 'Corregiste bien la temperatura, pero también cambió la presión: hay que usar las dos razones.' },
        ], fL),
        solucion: { texto: `En kelvin: ${K(c1)} K y ${K(c2)} K.`, ecuacion: [sb(V_, '2'), ` = ${f(v1)} · `, { frac: [f(p1), f(p2)] }, ' · ', { frac: [String(K(c2)), String(K(c1))] }, ig(v2), litros(v2)] } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 3: cuánto ocupa un mol (PV = nRT, volumen molar, condiciones normales, densidad; otra Predice) ----------
  // Objeto: la pelota de fútbol (quim-gases). Juego: 1 mol de gas en el cilindro; se eligen P y T y el émbolo queda donde
  // PV = nRT. Misión: el volumen de 22,4 L, que solo sale a 273 K y 1 atm.
  // Cambia: P y T · Permanece: 1 mol · Se reserva: dos gases distintos con los mismos moles (la Predice) · Debe verse: que
  // el volumen de un mol depende de las condiciones.
  // Errores: ES5 (22,4 L en cualquier condición), QU3 (°C), QU4 (mmHg con R en atm), QU2 (m³ como L), GQ13 (masa
  // atómica del O₂), GQ10 (masa en vez de moles), GQ8 (manométrica).
  const VMAX = 62;
  const unMol = v => { const V = R * v.t / v.p; return lupa([{ titulo: `1 mol a ${f(v.t, 0)} K`, forma: 'cilindro', nivel: V / VMAX, particulas: aire(6), rotulo: `${f(v.p)} atm · ${f(V, 1)} L` }],
    { alt: `Lupa (un modelo): 1 mol de gas a ${f(v.p)} atm y ${f(v.t, 0)} K ocupa ${f(V, 1)} L.` }); };
  const P3 = { mA: 8, MA: 16, mB: 22, MB: 44 };
  P3.n = P3.mA / P3.MA;
  P3.V = MG.estado({ n: P3.n, T: 300, P: 1 }).V;
  const globos = (ver, extra = {}) => lupa([
    { titulo: '8 g de CH₄', forma: 'caja', particulas: ver ? [{ e: 'CH4', n: 4, desde: extra.desde || 0 }] : [], rotulo: ver ? `${f(P3.n)} mol` : '¿V?' },
    { titulo: '22 g de CO₂', forma: 'caja', particulas: ver ? [{ e: 'CO2', n: 4, desde: extra.desde || 0 }] : [], rotulo: ver ? `${f(P3.n)} mol` : '¿V?' },
  ], { separacion: 26, alt: ver ? `Lupa (un modelo): 8 g de metano y 22 g de dióxido de carbono son ${f(P3.n)} mol cada uno; a igual P y T ocupan el mismo volumen.`
    : 'Dos recipientes: 8 g de metano y 22 g de dióxido de carbono, a la misma presión y temperatura; sus volúmenes, con «?».' });

  // Ejemplos de la idea 3. Revisado aparte (verif/ejemplos.py): cada PV = nRT se rehace con fracciones exactas.
  // Letras correctas de nivel 3: E, B, D, A, C.
  const gL = (x, d = 2) => `${f(x, d)} g/L`, gmol = x => `${f(x)} g/mol`;
  const D_R2 = 'R = 62,4 mmHg·L/(mol·K)';
  const EJEMPLOS_EE = (() => {
    const E = [];
    { const V = MG.estado({ n: 2, T: 350, P: 1.4 }).V;
      E.push({ nivel: 1, titulo: 'El volumen de dos moles', enunciado: '¿Qué volumen ocupan 2 mol de gas a 1,4 atm y 350 K?', datos: [D_PV, D_R],
        solucion: [{ texto: 'Se despeja V de la ecuación de estado.', ecuacion: [V_, ' = ', { frac: ['2 · 0,082 · 350', '1,4'] }, ig(V), litros(V)] }], respuesta: [litros(V)] }); }
    { const n = MG.estado({ V: 8.2, T: 300, P: 3 }).n;
      E.push({ nivel: 1, titulo: 'Cuántos moles hay', enunciado: 'Un recipiente de 8,2 L tiene gas a 3 atm y 300 K. ¿Cuántos moles de gas contiene?', datos: [D_PV, D_R],
        solucion: [{ texto: 'Se despeja n.', ecuacion: [n_, ' = ', { frac: ['3 · 8,2', '0,082 · 300'] }, ig(n), mol(n)] }], respuesta: [mol(n)] }); }
    E.push({ nivel: 1, titulo: 'Medio mol en condiciones normales', enunciado: '¿Qué volumen ocupa medio mol de gas en condiciones normales?', datos: [D_CN, 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L'],
      solucion: [{ texto: 'En condiciones normales, cada mol ocupa 22,4 L.', ecuacion: ['0,5 · 22,4 = ', litros(11.2)] }], respuesta: [litros(11.2)] });
    { const P = MG.estado({ n: 0.5, V: 4.1, T: 400 }).P;
      E.push({ nivel: 1, titulo: 'La presión de un frasco', enunciado: 'Un frasco de 4,1 L tiene 0,5 mol de gas a 400 K. ¿Qué presión tiene?', datos: [D_PV, D_R],
        solucion: [{ texto: 'Se despeja P.', ecuacion: [P_, ' = ', { frac: ['0,5 · 0,082 · 400', '4,1'] }, ig(P), atm(P)] }], respuesta: [atm(P)] }); }
    E.push({ nivel: 1, titulo: 'La densidad del nitrógeno', enunciado: '¿Cuál es la densidad del nitrógeno, N₂, en condiciones normales?', datos: [D_CN, 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L', dMasas(['N2', 28]), D_RHO],
      solucion: [{ texto: 'Un mol pesa 28 g y ocupa 22,4 L: se divide.', ecuacion: ['ρ = ', { frac: ['28', '22,4'] }, ' = 1,25 g/L'] }], respuesta: ['1,25 g/L'] });
    { const n = MG.estado({ V: 24.6, T: 300, P: 5 }).n, m = n * 16;
      E.push({ nivel: 2, titulo: 'La masa de un tanque', enunciado: 'Un tanque de 24,6 L tiene metano, CH₄, a 5 atm y 27 °C. ¿Qué masa de metano contiene?', datos: [D_PV, D_R, D_K, D_NM, dMasas(['CH4', 16])],
        solucion: [{ texto: 'En kelvin, 300 K. Primero los moles.', ecuacion: [n_, ' = ', { frac: ['5 · 24,6', '0,082 · 300'] }, ig(n), mol(n)] }, { texto: 'Después la masa: moles por masa molar.', ecuacion: [`m = 5 · 16 = ${f(m)} g`] }], respuesta: [`${f(m)} g de CH₄`] }); }
    { const d = MG.densidad({ P: 2, M: 44, T: 300 });
      E.push({ nivel: 2, titulo: 'La densidad del CO₂', enunciado: '¿Cuál es la densidad del dióxido de carbono, CO₂, a 2 atm y 300 K?', datos: [D_PV, D_R, D_NM, D_RHO, dMasas(['CO2', 44])],
        solucion: [{ texto: 'Con n = m/M en PV = nRT sale la densidad.', ecuacion: ['ρ = ', { frac: [[P_, 'M'], ['R', T_]] }] },
          { texto: 'Se reemplazan los números.', ecuacion: ['ρ = ', { frac: ['2 · 44', '0,082 · 300'] }, ig(d), gL(d)] }], respuesta: [gL(d)] }); }
    E.push({ nivel: 2, titulo: 'Qué gas es', enunciado: 'Un gas tiene una densidad de 1,25 g/L en condiciones normales. ¿Cuál es su masa molar?', datos: [D_CN, 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L', D_RHO],
      solucion: [{ texto: 'Cada litro pesa 1,25 g y un mol ocupa 22,4 L: un mol pesa 22,4 veces eso.', ecuacion: ['M = 1,25 · 22,4 = 28 g/mol'] }, { texto: 'Puede ser N₂ o CO, que tienen 28 g/mol.' }], respuesta: ['28 g/mol'] });
    { const V = 0.5 * 62.4 * 300 / 624;
      E.push({ nivel: 2, titulo: 'R en mmHg', enunciado: '¿Qué volumen ocupan 0,5 mol de gas a 624 mmHg y 27 °C?', datos: [D_PV, D_R2, D_K],
        solucion: [{ texto: 'Con la presión en mmHg se usa R en mmHg; en kelvin, 300 K.', ecuacion: [V_, ' = ', { frac: ['0,5 · 62,4 · 300', '624'] }, ' = ', litros(V)] }], respuesta: [litros(V)] }); }
    E.push({ nivel: 2, titulo: 'Metros cúbicos', enunciado: '¿Qué masa de hidrógeno, H₂, hay en 0,112 m³ de ese gas en condiciones normales?', datos: [D_CN, 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L', D_M3, D_NM, dMasas(['H2', 2])],
      solucion: [{ texto: 'Primero los litros y los moles.', ecuacion: ['0,112 · 1000 = 112 L', SEP, { frac: ['112', '22,4'] }, ' = ', mol(5)] }, { texto: 'Después la masa.', ecuacion: ['m = 5 · 2 = 10 g'] }], respuesta: ['10 g de H₂'] });
    { const d = MG.densidad({ P: 1, M: 32, T: K(37) });
      const al = alternativas(gL(d), [{ v: gL(MG.densidad({ P: 1, M: 16, T: K(37) })), por: 'usa 16 g/mol, la masa de un átomo de O' }, { v: gL(32 / (R * 37)), por: 'usa la temperatura en °C' }, { v: gL(32 / 22.4), por: 'usa 22,4 L/mol, que vale a 273 K' }, { v: gL(R * K(37) / 32), por: 'pone la fórmula al revés' }], 'E');
      E.push({ nivel: 3, titulo: 'El oxígeno en los pulmones', enunciado: '¿Cuál es la densidad del oxígeno, O₂, a 1 atm y 37 °C, la temperatura del cuerpo?', datos: [D_PV, D_R, D_K, D_RHO, dMasas(['O2', 32])], alternativas: al.alternativas,
        solucion: [{ texto: 'El O₂ tiene dos átomos: 32 g/mol. En kelvin, 310 K.', ecuacion: ['ρ = ', { frac: ['1 · 32', '0,082 · 310'] }, ig(d), gL(d)] }, al.explica], respuesta: al.respuesta }); }
    { const n = MG.estado({ P: 3, V: 8.2, T: 300 }).n, m = n * 28;
      const al = alternativas(fG(m), [{ v: fG(MG.estado({ P: 2, V: 8.2, T: 300 }).n * 28), por: 'usa lo que marca el manómetro como si fuera la presión' }, { v: fG(m * 300 / 27), por: 'usa la temperatura en °C' }, { v: fG(n * 14), por: 'usa 14 g/mol, la masa de un átomo de N' }, { v: fG(8.2 / 22.4 * 28), por: 'usa 22,4 L/mol, que vale a 273 K y 1 atm' }], 'B');
      E.push({ nivel: 3, titulo: 'El manómetro del tanque', enunciado: 'En Lima, el manómetro de un tanque de 8,2 L con nitrógeno, N₂, marca 2 atm a 27 °C. ¿Qué masa de nitrógeno contiene?', datos: [D_PV, D_R, D_K, D_ABS, D_NM, dMasas(['N2', 28])], alternativas: al.alternativas,
        solucion: [{ texto: 'En la ecuación va la presión absoluta: 2 atm del manómetro más 1 atm de afuera, 3 atm. En kelvin, 300 K.', ecuacion: [n_, ' = ', { frac: ['3 · 8,2', '0,082 · 300'] }, ' = ', mol(n), SEP, `m = 1 · 28 = ${f(m)} g`] }, al.explica], respuesta: al.respuesta }); }
    { // Auditoría (1 dic): cada distractor sale de su cuenta; antes la E («4 g») decía «usa 16 g/mol para el O₂», que da 22 g (la C).
      const nO = 8 / 32, al = alternativas(fG(nO * 44), [{ v: fG(8), por: 'cree que volúmenes iguales tienen la misma masa' }, { v: fG(8 * 32 / 44), por: 'pone la razón de masas molares al revés' },
        { v: fG(8 / 16 * 44), por: 'usa 16 g/mol, la masa de un átomo de O' }, { v: fG(6 / 22.4 * 44), por: 'usa 22,4 L por mol, de las condiciones normales' }], 'D');
      E.push({ nivel: 3, titulo: 'Mismo volumen, otro gas', enunciado: 'A cierta presión y temperatura, 6 L de oxígeno, O₂, pesan 8 g. ¿Cuánto pesan 6 L de dióxido de carbono, CO₂, en las mismas condiciones?', datos: [D_AVO, D_NM, dMasas(['O2', 32], ['CO2', 44])], alternativas: al.alternativas,
        solucion: [{ texto: 'Volúmenes iguales a igual P y T tienen los mismos moles: los del O₂.', ecuacion: [{ frac: ['8', '32'] }, ' = ', mol(0.25)] }, { texto: 'Esos moles de CO₂ pesan:', ecuacion: ['0,25 · 44 = 11 g'] }, al.explica], respuesta: al.respuesta }); }
    { const V = MG.estado({ n: 0.25, T: 300, P: 1 }).V;
      const al = alternativas(V, [{ v: 0.25 * 22.4, por: 'usa 22,4 L/mol fuera de las condiciones normales' }, { v: 0.25 * R * 27, por: 'usa la temperatura en °C' }, { v: 11 * R * 300, por: 'pone la masa en lugar de los moles' }, { v: 11 / 12 * R * 300, por: 'usa 12 g/mol, la masa del carbono solo' }], 'A', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Fuera de las normales', enunciado: '¿Qué volumen ocupan 11 g de dióxido de carbono, CO₂, a 27 °C y 1 atm?', datos: [D_PV, D_R, D_K, D_NM, dMasas(['CO2', 44])], alternativas: al.alternativas,
        solucion: [{ texto: 'Primero los moles; después PV = nRT a 300 K, porque no son condiciones normales.', ecuacion: [{ frac: ['11', '44'] }, ' = ', mol(0.25), SEP, V_, ' = 0,25 · 0,082 · 300 = ', litros(V)] }, al.explica], respuesta: al.respuesta }); }
    { const n = MG.estado({ P: 1, V: 2.46, T: 300 }).n, M = 1.6 / n;
      const al = alternativas(gmol(M), [{ v: gmol(1.6 / MG.estado({ P: 1, V: 2.46, T: 27 }).n), por: 'usa la temperatura en °C' }, { v: gmol(1.6 * 22.4 / 2.46), por: 'usa 22,4 L/mol, que vale a 273 K' }, { v: gmol(n / 1.6), por: 'divide los moles entre la masa, al revés' }, { v: gmol(1.6 * n), por: 'multiplica la masa por los moles en vez de dividir' }], 'C');
      E.push({ nivel: 3, titulo: 'Un gas desconocido', enunciado: 'Una muestra de 1,6 g de un gas ocupa 2,46 L a 1 atm y 27 °C. ¿Cuál es su masa molar?', datos: [D_PV, D_R, D_K, D_NM], alternativas: al.alternativas,
        solucion: [{ texto: 'Primero los moles, a 300 K.', ecuacion: [n_, ' = ', { frac: ['1 · 2,46', '0,082 · 300'] }, ' = ', mol(n)] }, { texto: 'La masa molar es masa entre moles: puede ser metano, CH₄.', ecuacion: [`M = ${f(1.6)} / ${f(n)} = ${gmol(M)}`] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const estado = {
    id: 'ecuacion-estado',
    titulo: 'Cuánto ocupa un mol',
    pregunta: '¿Cómo se juntan presión, volumen, temperatura y moles en una sola ecuación?',
    temas: ['Ecuación de estado', 'Densidad y masa molar de un gas', 'Volumen molar y condiciones normales'],
    pieza: 'quim-particulas',
    aprendizaje: 'PV = nRT: a igual P y T, volúmenes iguales tienen iguales moles, y un mol ocupa 22,4 L solo a 273 K y 1 atm.',
    actividad: 'Cambiar la presión y la temperatura de un mol de gas y ver cuánto ocupa.',
    lee: {
      tarjetas: [
        { titulo: 'El aire de una pelota', texto: 'Una pelota de fútbol bien inflada guarda unos pocos litros de aire, un poco más apretado que el de afuera. ¿Cuánto aire es eso? Para contarlo, en química se usan moles.',
          pieza: 'quim-gases', dibujo: OBJ('pelota', 'Una pelota de fútbol') },
        { titulo: 'Una sola ecuación', texto: 'Las leyes de la idea anterior caben en una sola ecuación, que además dice cuántos moles hay. Junta la presión, el volumen, los moles y la temperatura con un número fijo, R.', ecuacion: [P_, V_, ' = ', n_, 'R', T_] },
        { titulo: 'Qué mirar', texto: 'En el juego hay 1 mol de gas. Cambia la presión y la temperatura y mira cuánto ocupa ese mismo mol: no siempre lo mismo.' },
      ],
    },
    ejemplos: EJEMPLOS_EE,
    juega: {
      consigna: 'Debajo del émbolo hay 1 mol de gas. Elige la presión y la temperatura; el émbolo se mueve hasta que se cumple PV = nRT.',
      mision: { texto: 'Busca unas condiciones en que el mol ocupe 22,4 L.', logrado: v => Math.abs(R * v.t / v.p - 22.4) < 0.05,
        bien: 'Listo: a 273 K y 1 atm, un mol ocupa 22,4 L. Son las condiciones normales.' },
      voz: 'Mira cuánto ocupa el mismo mol en cada caso.',
      leyenda: [{ s: P_, t: 'presión del gas' }, { s: T_, t: 'temperatura, en kelvin' }, { s: V_, t: 'volumen que ocupa el mol' }, { s: '0,082', t: 'la constante R, en atm·L/(mol·K)' }, { s: 'N₂ y O₂', t: 'bolitas con punto y llenas: el aire' }],
      controles: [
        { id: 'p', etiqueta: 'P', color: 'c-o', min: 0.5, max: 2, paso: 0.25, inicio: 1, unidad: 'atm', decimales: 2 },
        { id: 't', etiqueta: 'T', color: 'c-h', min: 273, max: 373, paso: 25, inicio: 298, unidad: 'K', decimales: 0 },
      ],
      dibujo: v => unMol(v),
      lectura: v => { const V = R * v.t / v.p; return [V_, ` = 0,082 · ${f(v.t, 0)} / ${f(v.p)}`, igv(0.082 * v.t / v.p, V, 1), `${f(V, 1)} L por mol`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos globos, a la misma presión y temperatura: uno tiene 8 g de metano, CH₄, y el otro 22 g de dióxido de carbono, CO₂. ¿Cuál ocupa más volumen?',
      datos: [dMasas(['CH4', 16], ['CO2', 44])],
      voz: 'Antes de comparar gramos, piensa en qué cuenta la ecuación.',
      opciones: [
        { id: 'c', texto: 'Los dos ocupan el mismo volumen', correcta: true },
        { id: 'masa', texto: 'El de CO₂, porque tiene más masa', error: 'GQ10', siFuera: 'Es cierto que 22 g es casi el triple de 8 g. Pero el volumen de un gas no va con los gramos: va con los moles, y los dos tienen 0,5 mol.' },
        { id: 'liviano', texto: 'El de metano, porque sus moléculas son livianas y rápidas', error: 'GQ9', siFuera: 'Bien que el metano es más liviano. Pero a la misma temperatura, cada molécula empuja igual, sea liviana o pesada: cuenta cuántas hay.' },
        { id: 'grande', texto: 'El de CO₂, porque sus moléculas son más grandes', error: 'QM-TAMANO', siFuera: 'Es cierto que la molécula de CO₂ es algo más grande. Pero en un gas las moléculas ocupan casi nada: el volumen es el espacio entre ellas.' },
      ],
      dibujo: globos(false),
      revelar: globos(true),
      coincide: 'Coincide: los dos tienen 0,5 mol, y a igual P y T ocupan lo mismo.',
      noCoincide: '8 g de metano entre 16 g/mol y 22 g de CO₂ entre 44 g/mol dan 0,5 mol en los dos: a igual P y T, el mismo volumen.',
    },
    mira: {
      haz: ['Calcula el volumen', 'Mide un mol entero', 'Suéltalos en el aire'],
      datos: globos(true, { desde: 1 }).datos,
      voz: 'Primero los moles; después la ecuación.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Se cuentan los moles de cada gas: masa entre masa molar. Los dos tienen lo mismo.', ecuacion: [{ frac: ['8', '16'] }, ' = ', mol(0.5), SEP, { frac: ['22', '44'] }, ' = ', mol(0.5)] },
        { estado: { corte: 1 }, texto: 'En PV = nRT no aparece qué gas es: con el mismo n, la misma P y la misma T, el volumen es el mismo. A 1 atm y 300 K, por ejemplo:', ecuacion: [V_, ' = 0,5 · 0,082 · 300 / 1 = ', litros(P3.V)] },
        { estado: { corte: 1 }, texto: 'Un mol ocupa RT/P, su volumen molar. Solo a 273 K y 1 atm, las condiciones normales, eso da 22,4 L; a 300 K y 1 atm da más.', ecuacion: [V_, ' = 0,082 · 273 ≈ ', litros(22.4, 1), SEP, V_, ' = 0,082 · 300 = ', litros(24.6, 1)] },
        { estado: { corte: 1 }, texto: 'Lo que sí cambia es la densidad: el mismo volumen pesa distinto. Con n = m/M en la ecuación:', ecuacion: ['ρ = ', { frac: [[P_, 'M'], ['R', T_]] }] },
      ],
    },
    regla: {
      texto: 'PV = nRT junta la presión, el volumen, los moles y la temperatura de un gas. A igual P y T, volúmenes iguales tienen los mismos moles, sea cual sea el gas. Un mol ocupa RT/P: 22,4 L solo a 273 K y 1 atm. Con n = m/M sale la densidad.',
      ecuacion: [P_, V_, ' = ', n_, 'R', T_, SEP, n_, ' = ', { frac: ['m', 'M'] }, SEP, 'ρ = ', { frac: [[P_, 'M'], ['R', T_]] }],
      condicion: 'el gas se comporta como ideal (presión no muy alta, lejos de volverse líquido), T va en kelvin, P es la absoluta y R = 0,082 atm·L/(mol·K); 22,4 L por mol, solo a 273 K y 1 atm.',
      voz: 'El 22,4 trae sus condiciones pegadas. Revísalas.',
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 3: el hielo seco (CO₂ sólido) se envía en cajas que dejan salir el gas (IATA, instrucción
  // de embalaje 954). La pregunta: 154 g de hielo seco, ya gas a 27 °C y 1 atm, son 3,5 mol y ocupan 86,1 L.
  // Lector en frío (1 dic): con 88 g daba 49,2 L, la misma respuesta que la semilla 0 de «Ahora tú»; ahora 154 g, 3,5 mol.
  const HS = { m: 154, M: 44, c: 27 };
  HS.n = HS.m / HS.M;
  HS.V = MG.estado({ n: HS.n, T: K(HS.c), P: 1 }).V;
  estado.mundo = {
    hecho: 'El hielo seco nunca viaja en una caja hermética',
    parrafos: [
      'El hielo seco es dióxido de carbono sólido, a unos −78 °C. Sirve para mantener fríos helados y muestras, y, con el calor del ambiente, pasa directo a gas. Por eso las reglas del transporte aéreo exigen que su caja deje salir el gas: nunca se encierra en un recipiente hermético.',
      'Un trozo pequeño de sólido se convierte en muchos litros de gas, porque en el gas las moléculas quedan muy separadas. Encerrado, ese gas subiría la presión hasta romper el recipiente.',
    ],
    pregunta: {
      texto: `¿Qué volumen ocupan ${HS.m} g de hielo seco, CO₂ (44 g/mol), cuando ya son gas a ${HS.c} °C y 1 atm?`,
      opciones: [
        { id: 'c', texto: `${f(HS.V, 1)} L`, correcta: true },
        { id: 'cn', texto: `${f(HS.n * 22.4, 1)} L`, error: 'ES5', siFuera: `Bien que son ${f(HS.n, 1)} mol. Pero 22,4 L por mol vale a 273 K, y aquí el gas está a 300 K: ocupa algo más.` },
        { id: 'celsius', texto: `${f(MG.estado({ n: HS.n, T: HS.c, P: 1 }).V, 1)} L`, error: 'QU3', siFuera: `Los moles y la ecuación están bien, pero la temperatura va en kelvin: ${HS.c} °C son ${K(HS.c)} K.` },
        { id: 'un-mol', texto: `${f(MG.estado({ n: 1, T: K(HS.c), P: 1 }).V, 1)} L`, error: 'GQ10', siFuera: `Ese es el volumen de 1 mol. Pero ${HS.m} g de CO₂ son ${f(HS.n, 1)} mol, no 1.` },
      ],
      porque: `${HS.m} g entre 44 g/mol son ${f(HS.n, 1)} mol. A ${K(HS.c)} K y 1 atm, esos ${f(HS.n, 1)} mol por 0,082 y por ${K(HS.c)} dan ${f(HS.V, 1)} L: un puñado de sólido llena casi noventa litros.`,
    },
    fuente: 'IATA, Dangerous Goods Regulations, instrucción de embalaje 954: el embalaje del hielo seco debe dejar salir el CO₂.',
  };

  // Así se resuelve (la masa de gas de un tanque) y Ahora tú (volumen, masa, densidad, masa molar y condiciones normales):
  // listas distintas, sin los globos de Predice ni los casos de los ejemplos.
  const RES3 = [['O2', 32, 16.4, 4, 47], ['N2', 28, 8.2, 6, 27], ['CO2', 44, 12.3, 3, 27], ['He', 4, 20.5, 2, 227], ['CH4', 16, 4.1, 9, 27]];
  estado.resuelve = {
    generar(s) {
      const [g, M, V, P, c] = RES3[idx(s, RES3.length)], T = K(c), n = MG.estado({ P, V, T }).n, m = n * M;
      return { enunciado: `Un tanque de ${f(V)} L tiene ${bonita(g)} a ${f(P)} atm y ${c} °C. ¿Qué masa de gas contiene?`, datos: [D_PV, D_R, D_K, D_NM, dMasas([g, M])],
        pasos: [
          { tipo: 'pide', texto: `Se pide la masa de ${bonita(g)} del tanque.` },
          { tipo: 'datos', texto: `V = ${f(V)} L, P = ${f(P)} atm y ${c} °C, que son ${T} K. La masa molar es ${M} g/mol.` },
          { tipo: 'regla', texto: 'La ecuación de estado da los moles; los moles por la masa molar dan la masa.', ecuacion: [P_, V_, ' = ', n_, 'R', T_, SEP, 'm = ', n_, ' · M'] },
          { tipo: 'cuentas', texto: 'Primero los moles; después la masa.', ecuacion: [n_, ' = ', { frac: [`${f(P)} · ${f(V)}`, `0,082 · ${T}`] }, ig(n), mol(n), SEP, `m = ${f(n)} · ${M}`, igv(vis(n) * M, m), fG(m)] },
          { tipo: 'sentido', texto: 'Se usó la temperatura en kelvin y PV = nRT, no 22,4 L por mol: el tanque no está a 273 K y 1 atm.' },
        ],
        respuesta: [fG(m), ` de ${bonita(g)}`] };
    },
  };
  const G3 = [['O2', 32, 'O', 16], ['N2', 28, 'N', 14], ['CO2', 44, null, 0], ['CH4', 16, null, 0], ['SO2', 64, null, 0], ['NH3', 17, null, 0]];
  const PT3 = [[1, 300], [2, 400], [0.5, 250], [3, 300], [1.5, 350], [4, 500], [0.82, 410], [1.64, 328]];
  estado.ahoraTu = {
    voz: 'Revisa las condiciones antes de usar el 22,4.',
    generar(s) {
      const tipo = ['volumen', 'masa', 'densidad', 'masa-molar', 'normales'][idx(s, 5)], k = Math.floor(s / 5), r = azar(s);
      const [g, M, at, Ma] = G3[idx(k + s, G3.length)], [P, T] = PT3[idx(k * 3 + 1, PT3.length)];
      if (tipo === 'volumen') {
        const m = M * r.ent(1, 6) / 2, n = m / M, V = MG.estado({ n, T, P }).V;
        return { pregunta: `¿Qué volumen ocupan ${f(m)} g de ${bonita(g)} a ${f(P)} atm y ${f(T - K0, 0)} °C?`, datos: [D_PV, D_R, D_K, D_NM, dMasas([g, M])],
          opciones: opciones(V, [
            { id: 'cn', v: n * 22.4, error: 'ES5', siFuera: `Bien los ${f(n)} mol. Pero 22,4 L por mol vale a 273 K y 1 atm; aquí las condiciones son otras: va PV = nRT.` },
            { id: 'celsius', v: T - K0 > 0 ? MG.estado({ n, T: T - K0, P }).V : -1, error: 'QU3', siFuera: 'Los moles y la ecuación están bien, pero la temperatura va en kelvin, no en °C.' },
            { id: 'masa', v: MG.estado({ n: m, T, P }).V, error: 'GQ10', siFuera: 'La ecuación está bien despejada, pero en ella va n, los moles: primero se dividen los gramos entre la masa molar.' },
            { id: 'por', v: n * R * T * P, error: 'QM-PV-DESPEJE', siFuera: 'Los moles y los kelvin están bien. Al despejar V, la presión divide: V = nRT/P.' },
          ], fL),
          solucion: { texto: `${f(m)} g son ${f(n)} mol; en kelvin, ${T} K.`, ecuacion: [V_, ` = ${f(n)} · 0,082 · ${T} / ${f(P)}`, ig(V), litros(V)] } };
      }
      if (tipo === 'masa') {
        const V = r.ent(2, 12) * 4.1 / 2, n = MG.estado({ P, V, T }).n, m = n * M;
        return { pregunta: `Un tanque de ${f(V)} L tiene ${bonita(g)} a ${f(P)} atm y ${f(T - K0, 0)} °C. ¿Qué masa de gas contiene?`, datos: [D_PV, D_R, D_K, D_NM, dMasas([g, M])],
          opciones: opciones(m, [
            { id: 'cn', v: V / 22.4 * M, error: 'ES5', siFuera: 'Bien que se pasa a moles y después a gramos. Pero 22,4 L por mol vale solo a 273 K y 1 atm: aquí va PV = nRT.' },
            { id: 'celsius', v: T - K0 > 0 ? MG.estado({ P, V, T: T - K0 }).n * M : -1, error: 'QU3', siFuera: 'El camino está bien, pero la temperatura va en kelvin, no en °C.' },
            { id: 'moles', v: n, error: 'QM-SIN-M', siFuera: `Esos son los moles, bien calculados; falta multiplicarlos por ${M} g/mol para tener la masa.` },
            { id: 'atomo', v: at ? n * Ma : -1, error: 'GQ13', siFuera: `Los moles están bien, pero el ${bonita(g)} tiene dos átomos: ${M} g/mol, no ${Ma}.` },
          ], fG),
          solucion: { texto: `En kelvin, ${T} K.`, ecuacion: [n_, ` = ${f(P)} · ${f(V)} / (0,082 · ${T})`, ig(n), mol(n), SEP, `m = ${f(n)} · ${M}`, igv(vis(n) * M, m), fG(m)] } };
      }
      if (tipo === 'densidad') {
        const d = MG.densidad({ P, M, T });
        return { pregunta: `¿Cuál es la densidad del ${bonita(g)} a ${f(P)} atm y ${f(T - K0, 0)} °C?`, datos: [D_PV, D_R, D_K, D_NM, D_RHO, dMasas([g, M])],
          opciones: opciones(d, [
            { id: 'cn', v: M / 22.4, error: 'ES5', siFuera: 'Masa molar entre volumen de un mol está bien pensado, pero 22,4 L vale solo a 273 K y 1 atm.' },
            { id: 'atomo', v: at ? MG.densidad({ P, M: Ma, T }) : -1, error: 'GQ13', siFuera: `La fórmula está bien, pero el ${bonita(g)} tiene dos átomos: ${M} g/mol, no ${Ma}.` },
            { id: 'inv', v: R * T / (P * M), error: 'QM-PV-DESPEJE', siFuera: 'Usaste los números correctos, pero la fórmula al revés: la densidad crece con la presión y con la masa molar.' },
            { id: 'sin-p', v: P !== 1 ? M / (R * T) : -1, error: 'QM-SIN-P', siFuera: 'La masa molar y los kelvin están bien, pero falta la presión, que multiplica.' },
          ], x => gL(x)),
          solucion: { texto: `En kelvin, ${T} K.`, ecuacion: [`ρ = ${f(P)} · ${M} / (0,082 · ${T})`, ig(MG.densidad({ P, M, T })), gL(d)] } };
      }
      if (tipo === 'masa-molar') {
        const d = MG.densidad({ P, M, T }), dv = vis(d, 3), Mx = MG.masaMolarDesdeDensidad(dv, P, T);
        return { pregunta: `Un gas tiene una densidad de ${f(dv, 3)} g/L a ${f(P)} atm y ${f(T - K0, 0)} °C. ¿Cuál es su masa molar?`, datos: [D_PV, D_R, D_K, D_NM, D_RHO],
          opciones: opciones(Mx, [
            { id: 'cn', v: dv * 22.4, error: 'ES5', siFuera: 'Multiplicar la densidad por el volumen de un mol está bien pensado, pero 22,4 L es solo a 273 K y 1 atm.' },
            { id: 'inv', v: P / (dv * R * T), error: 'QM-PV-DESPEJE', siFuera: 'Los datos son los correctos, pero el despeje va al revés: M = ρRT/P.' },
            { id: 'sin-p', v: P !== 1 ? dv * R * T : -1, error: 'QM-SIN-P', siFuera: 'Bien el producto ρRT, pero falta dividir entre la presión.' },
            { id: 'celsius', v: dv * R * (T - K0) / P, error: 'QU3', siFuera: 'El despeje está bien, pero la temperatura va en kelvin.' },
          ], gmol),
          solucion: { texto: 'Se despeja M de ρ = PM/RT.', ecuacion: [`M = ${f(dv, 3)} · 0,082 · ${T} / ${f(P)}`, ig(Mx), gmol(Mx)] } };
      }
      const nm = r.ent(1, 8), V3 = nm * 22.4 / 1000, m = nm * M;
      return { pregunta: `¿Qué masa de ${bonita(g)} hay en ${f(V3, 4)} m³ de ese gas en condiciones normales?`, datos: [D_CN, 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L', D_M3, D_NM, dMasas([g, M])],
        opciones: opciones(m, [
          { id: 'm3', v: V3 / 22.4 * M, error: 'QU2', siFuera: 'El camino por los moles está bien, pero los m³ no son litros: 1 m³ = 1000 L.' },
          { id: 'moles', v: nm, error: 'QM-SIN-M', siFuera: `Esos son los moles, bien calculados; falta multiplicarlos por ${M} g/mol.` },
          { id: 'inv', v: 22.4 / (V3 * 1000) * M, error: 'QM-INVERSA', siFuera: 'Pasaste bien a litros, pero dividiste al revés: los moles son los litros entre 22,4.' },
        ], fG),
        solucion: { texto: `${f(V3, 4)} m³ son ${f(V3 * 1000, 1)} L, y ${f(nm, 0)} mol.`, ecuacion: [`m = ${nm} · ${M} = `, fG(m)] } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 4: cada gas empuja por su cuenta (Dalton y Amagat; conserva su Predice y los ids de sus opciones) ----------
  // Objeto: el tanque de buceo con aire (quim-gases). Juego: la caja rígida con N₂ y O₂; cada partícula aporta 0,1 atm.
  // Cambia: cuántas partículas de cada gas · Permanece: la caja y la temperatura · Se reserva: el He que se agrega (la
  // Predice) · Debe verse: que cada partícula aporta lo mismo, sea del gas que sea.
  // Errores: QM-DALTON-FRACCION (la parcial baja porque baja su fracción), QM-DALTON-EMPUJE (otro gas lo comprime),
  // GQ10 (la fracción con gramos), GQ13 (masa atómica), QM-DALTON-MITAD (partes iguales), QM-SUMA-P (sumar presiones de
  // recipientes distintos).
  const KP = 0.1;   // atm por partícula-modelo en esta caja y a esta temperatura
  const mezcla = (a, b, he = 0, extra = {}) => lupa([{ titulo: 'Caja rígida: presiones en atm', forma: 'caja', particulas: [{ e: 'N2', n: a }, { e: 'O2', n: b }, { e: 'He', n: he, desde: extra.heDesde || 0 }],
    // Cada cuenta dice su gas (lector en frío, 1 dic: el He hueco y sin nombre se confundía con el O₂). Con el gas y la
    // unidad, tres cuentas no caben en 390 px: la unidad sube al título de la caja.
    cuenta: [{ e: 'N2', texto: `N₂ ${f(a * KP, 1)}` }, { e: 'O2', texto: `O₂ ${f(b * KP, 1)}` }].concat(he ? [{ e: 'He', texto: `He ${f(he * KP, 1)}`, desde: extra.heDesde || 0 }] : []) }],
  { alt: `Lupa (un modelo): ${a} partículas de N₂ (${f(a * KP, 1)} atm) y ${b} de O₂ (${f(b * KP, 1)} atm)${he ? ` y ${he} de He (${f(he * KP, 1)} atm)` : ''} en una caja rígida.` });

  // Ejemplos de la idea 4. Revisado aparte (verif/ejemplos.py): moles, fracciones y parciales con fracciones exactas.
  // Letras correctas de nivel 3: A, C, B, E, D.
  const EJEMPLOS_DA = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Sumar las parciales', enunciado: 'En el aire seco de Lima, el N₂ aporta unos 0,78 atm, el O₂ unos 0,21 atm y el argón unos 0,01 atm. ¿Cuál es la presión total?', datos: [D_DAL],
      solucion: [{ texto: 'La presión total es la suma de las parciales.', ecuacion: [PTOT, ' = 0,78 + 0,21 + 0,01 = ', atm(1)] }], respuesta: [atm(1)] });
    E.push({ nivel: 1, titulo: 'La fracción molar', enunciado: 'Una mezcla tiene 3 mol de N₂ y 1 mol de O₂. ¿Cuál es la fracción molar del O₂?', datos: [D_X],
      solucion: [{ texto: 'Moles del O₂ entre los moles de toda la mezcla.', ecuacion: [sb('X', 'O₂'), ' = ', { frac: ['1', '3 + 1'] }, ' = 0,25'] }], respuesta: ['0,25'] });
    E.push({ nivel: 1, titulo: 'De la fracción a la parcial', enunciado: 'En una mezcla a 4 atm, la fracción molar del O₂ es 0,25. ¿Cuál es su presión parcial?', datos: [D_PX],
      solucion: [{ texto: 'La parcial es la fracción molar por la total.', ecuacion: [sb(P_, 'O₂'), ' = 0,25 · 4 = ', atm(1)] }], respuesta: [atm(1)] });
    E.push({ nivel: 1, titulo: 'Helio y argón', enunciado: 'Un tanque tiene 2 mol de helio y 3 mol de argón a 10 atm. ¿Cuál es la presión parcial del helio?', datos: [D_X, D_PX],
      solucion: [{ texto: 'El helio es 2 de cada 5 moles.', ecuacion: [sb(P_, 'He'), ' = ', { frac: ['2', '5'] }, ' · 10 = ', atm(4)] }], respuesta: [atm(4)] });
    E.push({ nivel: 1, titulo: 'El volumen parcial', enunciado: 'Una mezcla de 20 L tiene una fracción molar de N₂ de 0,8. ¿Qué volumen ocuparía el N₂ solo, a la misma presión y temperatura?', datos: [D_AMA],
      solucion: [{ texto: 'Ley de Amagat: el volumen parcial es la fracción molar por el volumen total.', ecuacion: [sb(V_, 'N₂'), ' = 0,8 · 20 = ', litros(16)] }], respuesta: [litros(16)] });
    { const d = MG.dalton([{ gas: 'O2', masa: 16 }, { gas: 'CH4', masa: 16 }], 3);
      E.push({ nivel: 2, titulo: 'Mismos gramos, otra parcial', enunciado: 'Una mezcla tiene 16 g de O₂ y 16 g de metano, CH₄, a 3 atm. ¿Cuál es la presión parcial del O₂?', datos: [D_NM, D_X, D_PX, dMasas(['O2', 32], ['CH4', 16])],
        solucion: [{ texto: 'La fracción va con moles, no con gramos.', ecuacion: [{ frac: ['16', '32'] }, ' = ', mol(0.5), ' de O₂', SEP, { frac: ['16', '16'] }, ' = ', mol(1), ' de CH₄'] },
          { texto: 'El O₂ es 0,5 de 1,5 moles.', ecuacion: [sb(P_, 'O₂'), ' = ', { frac: ['0,5', '1,5'] }, ' · 3', ig(d.gases.O2.P), atm(d.gases.O2.P)] }], respuesta: [atm(d.gases.O2.P)] }); }
    { const Pt = MG.estado({ n: 0.5, V: 8.2, T: 400 }).P, Po = 0.3 / 0.5 * Pt;
      E.push({ nivel: 2, titulo: 'La total desde los moles', enunciado: 'Un frasco de 8,2 L tiene 0,2 mol de N₂ y 0,3 mol de O₂ a 400 K. ¿Cuál es la presión total, y cuál la parcial del O₂?', datos: [D_PV, D_R, D_X, D_PX],
        solucion: [{ texto: 'Para la total cuentan todos los moles: 0,5 mol.', ecuacion: [PTOT, ' = ', { frac: ['0,5 · 0,082 · 400', '8,2'] }, ' = ', atm(Pt)] }, { texto: 'El O₂ es 0,3 de 0,5 moles.', ecuacion: [sb(P_, 'O₂'), ' = 0,6 · 2 = ', atm(Po)] }],
        respuesta: [atm(Pt), ' en total y ', atm(Po), ' del O₂'] }); }
    E.push({ nivel: 2, titulo: 'De la parcial a la fracción', enunciado: 'En una mezcla a 1,2 atm, el CO₂ aporta 0,3 atm. ¿Qué porcentaje de los moles de la mezcla es CO₂?', datos: [D_PX],
      solucion: [{ texto: 'Se despeja la fracción molar: la parcial entre la total.', ecuacion: [sb('X', 'CO₂'), ' = ', { frac: ['0,3', '1,2'] }, ' = 0,25'] }, { texto: 'En porcentaje, 25 % de los moles.' }], respuesta: ['25 %'] });
    E.push({ nivel: 2, titulo: 'Dos recipientes que se unen', enunciado: 'Un recipiente de 2 L con N₂ a 3 atm se une a otro de 3 L con O₂ a 2 atm, a la misma temperatura. Juntos ocupan 5 L. ¿Cuál es la presión total?', datos: [D_GEN, D_DAL],
      solucion: [{ texto: 'Cada gas se reparte en los 5 L: su parcial sale de Boyle.', ecuacion: [sb(P_, 'N₂'), ' = ', { frac: ['3 · 2', '5'] }, ' = ', atm(1.2), SEP, sb(P_, 'O₂'), ' = ', { frac: ['2 · 3', '5'] }, ' = ', atm(1.2)] },
        { texto: 'Se suman las parciales.', ecuacion: [PTOT, ' = 1,2 + 1,2 = ', atm(2.4)] }], respuesta: [atm(2.4)] });
    E.push({ nivel: 2, titulo: 'Porcentaje en volumen', enunciado: 'Un gas de chimenea tiene 40 % de CO₂ en volumen y está a 2 atm. ¿Cuál es la presión parcial del CO₂?', datos: [D_AMA, D_PX],
      solucion: [{ texto: 'Por Amagat, el porcentaje en volumen es el de los moles: la fracción molar es 0,4.', ecuacion: [sb(P_, 'CO₂'), ' = 0,4 · 2 = ', atm(0.8)] }], respuesta: [atm(0.8)] });
    { const d = MG.dalton([{ gas: 'He', masa: 8 }, { gas: 'O2', masa: 32 }, { gas: 'N2', masa: 28 }], 8);
      const al = alternativas(d.gases.O2.P, [{ v: 32 / 68 * 8, por: 'usa la fracción en masa, 32 de 68 g' }, { v: 8 / 3, por: 'reparte la presión en partes iguales' }, { v: d.gases.He.P, por: 'da la parcial del helio' }, { v: d.gases.O2.x, por: 'da la fracción molar, sin multiplicar por la total' }], 'A', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'Tres gases por su masa', enunciado: 'Una mezcla tiene 8 g de helio, 32 g de O₂ y 28 g de N₂, a 8 atm. ¿Cuál es la presión parcial del O₂?', datos: [D_NM, D_X, D_PX, dMasas(['He', 4], ['O2', 32], ['N2', 28])], alternativas: al.alternativas,
        solucion: [{ texto: 'Moles: 2 de helio, 1 de O₂ y 1 de N₂; en total, 4.', ecuacion: [sb(P_, 'O₂'), ' = ', { frac: ['1', '4'] }, ' · 8 = ', atm(d.gases.O2.P)] }, al.explica], respuesta: al.respuesta }); }
    { const P = MG.estado({ n: 2, V: 22.4, T: 273 }).P;
      const al = alternativas(P, [{ v: 4 / 20 * 2.5, por: 'usa la fracción en masa, 4 de 20 g' }, { v: 1.25, por: 'reparte la total en mitades' }, { v: 2.5, por: 'da la presión total' }, { v: MG.estado({ n: 4, V: 22.4, T: 273 }).P, por: 'usa 1 g/mol para el H₂, la masa de un átomo' }], 'C', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'Hidrógeno y oxígeno', enunciado: 'Un recipiente de 22,4 L tiene 4 g de H₂ y 16 g de O₂ a 273 K. ¿Cuál es la presión parcial del H₂?', datos: [D_PV, D_R, D_NM, dMasas(['H2', 2], ['O2', 32])], alternativas: al.alternativas,
        solucion: [{ texto: '4 g de H₂ entre 2 g/mol son 2 mol. Cada gas empuja como si estuviera solo en los 22,4 L.', ecuacion: [sb(P_, 'H₂'), ' = ', { frac: ['2 · 0,082 · 273', '22,4'] }, ig(P), atm(P)] }, al.explica], respuesta: al.respuesta }); }
    { const al = alternativas(2, [{ v: 5, por: 'cree que la presión no cambia al sacar un gas' }, { v: 3, por: 'da lo que aportaba B, el gas que se sacó' }, { v: 2.5, por: 'reparte la total en mitades' }, { v: 0.4, por: 'da la fracción molar de A' }], 'B', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'Al sacar un gas', enunciado: 'Una mezcla de 0,4 mol de A y 0,6 mol de B está a 5 atm. Se saca todo el gas B, sin cambiar el volumen ni la temperatura. ¿Qué presión queda?', datos: [D_X, D_PX], alternativas: al.alternativas,
        solucion: [{ texto: 'Lo que queda es A solo, y A ya empujaba como si estuviera solo: su parcial.', ecuacion: [sb(P_, 'A'), ' = ', { frac: ['0,4', '1'] }, ' · 5 = ', atm(2)] }, al.explica], respuesta: al.respuesta }); }
    { const al = alternativas(10, [{ v: 11 / 18 * 20, por: 'usa la fracción en masa, 11 de 18 g' }, { v: 20, por: 'cree que cada gas ocupa todo el volumen a esa presión' }, { v: 0.25 * 22.4, por: 'usa 22,4 L por mol sin saber las condiciones' }, { v: 7 / 18 * 20, por: 'usa la fracción en masa del N₂' }], 'E', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Volumen parcial con gramos', enunciado: 'Una mezcla de 7 g de N₂ y 11 g de CO₂ ocupa 20 L a cierta presión y temperatura. ¿Cuál es el volumen parcial del CO₂?', datos: [D_NM, D_X, D_AMA, dMasas(['N2', 28], ['CO2', 44])], alternativas: al.alternativas,
        solucion: [{ texto: 'Moles: 7 g entre 28 g/mol, 0,25 de N₂; 11 g entre 44 g/mol, 0,25 de CO₂. La fracción del CO₂ es 0,5.', ecuacion: [sb(V_, 'CO₂'), ' = 0,5 · 20 = ', litros(10)] }, al.explica], respuesta: al.respuesta }); }
    { const P = (5 * 4 + 2 * 6) / 10;
      const al = alternativas(P, [{ v: 7, por: 'suma las presiones de antes, de recipientes distintos' }, { v: 3.5, por: 'promedia las dos presiones sin mirar los volúmenes' }, { v: 2, por: 'da solo la parcial del O₂' }, { v: 32, por: 'suma P·V y no divide entre los 10 L' }], 'D', fAtm, conColor('c-o'));
      E.push({ nivel: 3, titulo: 'Dos tanques conectados', enunciado: 'Un tanque de 4 L con O₂ a 5 atm se conecta con otro de 6 L con N₂ a 2 atm, a la misma temperatura. ¿Qué presión total queda?', datos: [D_GEN, D_DAL], alternativas: al.alternativas,
        solucion: [{ texto: 'Cada gas se reparte en los 10 L (Boyle) y después se suman las parciales.', ecuacion: [{ frac: ['5 · 4', '10'] }, ' + ', { frac: ['2 · 6', '10'] }, ' = 2 + 1,2 = ', atm(P)] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const dalton = {
    id: 'presiones-parciales',
    titulo: 'Cada gas empuja por su cuenta',
    pregunta: '¿Cuánto aporta cada gas a la presión de una mezcla?',
    temas: ['Mezclas: Dalton y Amagat'],
    pieza: 'quim-particulas',
    aprendizaje: 'En una mezcla, cada gas empuja como si estuviera solo; la total es la suma, y cada parcial es su fracción molar por la total.',
    actividad: 'Armar una mezcla de N₂ y O₂ y leer cuánto aporta cada gas.',
    lee: {
      tarjetas: [
        { titulo: 'Un tanque de buceo', texto: 'Un tanque de buceo lleva aire apretado: una mezcla de nitrógeno y oxígeno, con un poco de argón. Los tres gases comparten el mismo tanque y la misma temperatura, y ninguno reacciona con los otros.',
          pieza: 'quim-gases', dibujo: OBJ('buceo', 'Tanque de buceo y su boquilla', { etiqueta: 'aire' }) },
        { titulo: 'Partes de una mezcla', texto: 'De cada 100 moléculas del aire, unas 78 son de nitrógeno y unas 21 de oxígeno. Esa parte que es de un gas, contada en moles, se llama fracción molar.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la caja es rígida y la temperatura no cambia. Agrega partículas de N₂ y de O₂ y compara cuánto aporta cada una a la presión.' },
      ],
    },
    ejemplos: EJEMPLOS_DA,
    juega: {
      consigna: 'En esta caja rígida, a temperatura fija, cada partícula aporta 0,1 atm. Elige cuántas hay de N₂ y de O₂ y lee la presión.',
      mision: { texto: 'Arma una mezcla de 1 atm en total en la que el O₂ aporte 0,2 atm.', logrado: v => Math.round(v.a) === 8 && Math.round(v.b) === 2,
        bien: 'Listo: 8 de N₂ y 2 de O₂. Es como el aire de Lima.' },
      voz: 'Compara lo que aporta una partícula de N₂ con una de O₂.',
      leyenda: [{ s: PTOT, t: 'la presión de toda la mezcla' }, { s: 'atm bajo cada gas', t: 'lo que aporta ese gas' }, { s: 'N₂', t: 'nitrógeno: dos bolitas con punto' }, { s: 'O₂', t: 'oxígeno: dos bolitas llenas' }],
      controles: [
        { id: 'a', etiqueta: 'N₂', min: 1, max: 9, paso: 1, inicio: 6, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'O₂', min: 1, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      ],
      dibujo: v => mezcla(Math.round(v.a), Math.round(v.b)),
      lectura: v => { const a = Math.round(v.a), b = Math.round(v.b); return [PTOT, ` = ${f(a * KP, 1)} + ${f(b * KP, 1)} = ${f((a + b) * KP, 1)} atm`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['La caja tiene 0,6 atm de N₂ y 0,2 atm de O₂. Se agregan 2 partículas de He, sin cambiar V ni T. ¿Qué pasa con la presión del N₂?'],
      datos: ['La caja es rígida: su volumen no cambia', 'La temperatura no cambia'],
      voz: 'Piensa en los choques del N₂ contra las paredes.',
      opciones: [
        { id: 'c', texto: 'Sigue en 0,6 atm; sube la presión total', correcta: true },
        { id: 'baja', texto: 'Baja, porque ahora es menor parte de la mezcla', error: 'QM-DALTON-FRACCION', siFuera: 'Es cierto que su fracción molar baja. Pero la total sube en la misma proporción, y la parte del N₂, fracción por total, queda igual.' },
        { id: 'sube', texto: 'Sube, porque el He lo comprime', error: 'QM-DALTON-EMPUJE', siFuera: 'Subiría si la caja se achicara. Pero es rígida: el N₂ tiene el mismo espacio y choca contra las paredes igual que antes.' },
        { id: 'lugar', texto: 'Baja a la mitad, porque el He le quita espacio', error: 'QM-DALTON-ESPACIO', siFuera: 'Bien que piensas en el espacio. Pero en un gas casi todo es vacío: cada gas sigue teniendo toda la caja para sí.' },
      ],
      dibujo: mezcla(6, 2),
      revelar: mezcla(6, 2, 2),
      coincide: 'Coincide: el N₂ choca igual; la total pasa de 0,8 a 1 atm.',
      noCoincide: 'El N₂ tiene las mismas partículas en el mismo volumen: sigue en 0,6 atm. El He suma su parte a la total.',
    },
    mira: {
      haz: ['Reparte la presión', 'Agrega el helio', 'Saca otra vez la fracción', 'Hazlo con volúmenes'],
      datos: mezcla(6, 2, 2, { heDesde: 3 }).datos,
      voz: 'Sumemos presiones gas por gas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El N₂ solo, en esta caja, empujaría 0,6 atm; el O₂ solo, 0,2 atm. Juntos, se suman.', ecuacion: [PTOT, ' = 0,6 + 0,2 = ', atm(0.8)] },
        { estado: { corte: 1 }, texto: 'Cada presión parcial es la fracción molar por la total: el N₂ es 6 de cada 8 partículas.', ecuacion: [sb(P_, 'N₂'), ' = ', { frac: ['6', '8'] }, ' · 0,8 = ', atm(0.6)] },
        { estado: { corte: 3 }, texto: 'El He agrega su propia parte; la del N₂ no cambia, porque tiene las mismas partículas en el mismo espacio.', ecuacion: [PTOT, ' = 0,6 + 0,2 + 0,2 = ', atm(1)] },
        { estado: { corte: 3 }, texto: 'Ahora el N₂ es 6 de 10 partículas: su fracción bajó, pero la total subió, y su parcial sigue igual.', ecuacion: [sb(P_, 'N₂'), ' = ', { frac: ['6', '10'] }, ' · 1 = ', atm(0.6)] },
        { estado: { corte: 3 }, texto: 'Con los volúmenes pasa lo mismo, a igual P y T: el volumen de cada gas solo es su fracción por el total (ley de Amagat).', ecuacion: [sb(V_, 'A'), ' = ', sb('X', 'A'), ' · ', sb(V_, 'total')] },
      ],
    },
    regla: {
      texto: 'En una mezcla, cada gas empuja como si estuviera solo en todo el recipiente: es su presión parcial. La total es la suma de las parciales (Dalton), y cada parcial es la fracción molar del gas por la total. A igual P y T, los volúmenes parciales siguen la misma fracción (Amagat).',
      ecuacion: [PTOT, ' = ', sb(P_, 'A'), ' + ', sb(P_, 'B'), ' + …', SEP, sb(P_, 'A'), ' = ', sb('X', 'A'), ' · ', PTOT, SEP, sb('X', 'A'), ' = ', { frac: [sb(n_, 'A'), sb(n_, 'total')] }, SEP, sb(V_, 'A'), ' = ', sb('X', 'A'), ' · ', sb(V_, 'total')],
      condicion: 'los gases no reaccionan entre sí, comparten el recipiente y la temperatura, y la fracción se cuenta con moles, no con gramos.',
      voz: 'Cada gas se cuenta por separado y después se suma.',
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 4: en la altura el aire tiene la misma fracción de O₂ (20,95 %, NOAA), pero menos presión
  // parcial. La pregunta: La Rinconada (Puno, unos 5100 m; 0,53 atm, atmósfera estándar) → 0,21 · 0,53 ≈ 0,11 atm.
  const RIN = { x: 0.21, P: 0.53 };
  RIN.pO2 = RIN.x * RIN.P;
  dalton.mundo = {
    hecho: 'En la altura, el aire trae menos oxígeno por respiro',
    parrafos: [
      'El aire de Juliaca tiene la misma proporción de oxígeno que el de Lima: unas 21 de cada 100 moléculas. Pero arriba la presión total es menor, unos 0,62 atm, y cada litro de aire trae menos moléculas.',
      ['Lo que cuenta para respirar es cuánto empuja el oxígeno, su presión parcial:', { linea: [sb(P_, 'O₂'), ' = 0,21 · 0,62 ≈ ', atm(0.13)] },
        'En Lima es 0,21 atm. Por eso al llegar a la sierra el cuerpo respira más rápido y, con las semanas, fabrica más glóbulos rojos.'],
    ],
    pregunta: {
      texto: `En La Rinconada, en Puno, a unos 5100 m, la presión del aire es unos ${f(RIN.P)} atm. ¿Cuál es la presión parcial del oxígeno?`,
      opciones: [
        { id: 'c', texto: `Unos ${f(RIN.pO2)} atm`, correcta: true },
        { id: 'igual', texto: '0,21 atm, como en Lima', error: 'QM-DALTON-FRACCION', siFuera: 'Es cierto que la fracción de oxígeno es la misma. Pero la parcial es esa fracción por la presión total, que en La Rinconada es casi la mitad.' },
        { id: 'total', texto: `${f(RIN.P)} atm`, error: 'QM-DALTON-TOTAL', siFuera: 'Esa es la presión de todo el aire. El oxígeno es solo 21 de cada 100 moléculas: aporta esa parte.' },
        { id: 'resta', texto: `${f(RIN.P - RIN.x)} atm`, error: 'QM-RESTA', siFuera: 'Usaste los dos números correctos, pero restados. La parcial es un producto: fracción por total.' },
      ],
      porque: `La parcial es la fracción molar por la total: 0,21 por ${f(RIN.P)} da unos ${f(RIN.pO2)} atm, casi la mitad de los 0,21 atm de Lima. Cada respiro lleva casi la mitad de oxígeno.`,
    },
    fuente: 'NOAA: el aire seco tiene 20,95 % de O₂ en volumen; presión de La Rinconada con la atmósfera estándar OACI.',
  };

  // Así se resuelve (la parcial desde las masas) y Ahora tú (desde moles, desde masas, la total con PV = nRT y el volumen
  // parcial): listas distintas, sin la caja de Predice ni los casos de los ejemplos.
  const GM = { H2: 2, He: 4, CH4: 16, N2: 28, O2: 32, Ar: 40, CO2: 44, SO2: 64 };
  const RES4 = [[['CH4', 32], ['O2', 64]], [['He', 4], ['N2', 56]], [['H2', 6], ['CO2', 44]], [['Ar', 80], ['He', 8]], [['SO2', 64], ['O2', 32]]];
  const PT4 = [2, 3, 4, 5, 6];
  dalton.resuelve = {
    generar(s) {
      const [[a, ma], [b, mb]] = RES4[idx(s, RES4.length)], Pt = PT4[idx(s + 2, PT4.length)], d = MG.dalton([{ gas: a, masa: ma }, { gas: b, masa: mb }], Pt), na = d.gases[a].n, nb = d.gases[b].n;
      return { enunciado: `Una mezcla tiene ${ma} g de ${bonita(a)} y ${mb} g de ${bonita(b)}, a ${Pt} atm. ¿Cuál es la presión parcial del ${bonita(a)}?`, datos: [D_NM, D_X, D_PX, dMasas([a, GM[a]], [b, GM[b]])],
        pasos: [
          { tipo: 'pide', texto: `Se pide la presión parcial del ${bonita(a)}: lo que empujaría solo en el recipiente.` },
          { tipo: 'datos', texto: `Las masas de los dos gases y la presión total, ${Pt} atm.` },
          { tipo: 'regla', texto: 'La parcial es la fracción molar por la total, y la fracción se cuenta con moles, no con gramos.', ecuacion: [sb(P_, 'A'), ' = ', sb('X', 'A'), ' · ', PTOT] },
          { tipo: 'cuentas', texto: 'Primero los moles de cada gas; después la fracción y la parcial.', ecuacion: [{ frac: [String(ma), String(GM[a])] }, ' = ', mol(na), SEP, { frac: [String(mb), String(GM[b])] }, ' = ', mol(nb), SEP,
            sb(P_, bonita(a)), ' = ', { frac: [f(na), f(na + nb)] }, ` · ${Pt}`, ig(d.gases[a].P), atm(d.gases[a].P)] },
          { tipo: 'sentido', texto: `Con gramos habría salido ${f(ma / (ma + mb) * Pt)} atm, otro número: la presión la deciden las moléculas, no su peso.` },
        ],
        respuesta: [atm(d.gases[a].P), ` de ${bonita(a)}`] };
    },
  };
  const MOL4 = [['N2', 'O2'], ['CH4', 'CO2'], ['He', 'Ar'], ['H2', 'N2'], ['O2', 'He'], ['SO2', 'N2']];
  const MAS4 = [[['O2', 16], ['He', 4]], [['CH4', 8], ['N2', 28]], [['CO2', 22], ['H2', 2]], [['N2', 14], ['O2', 48]], [['SO2', 32], ['CH4', 16]], [['Ar', 20], ['He', 6]]];
  dalton.ahoraTu = {
    voz: 'Primero los moles; la fracción va con moles.',
    generar(s) {
      const tipo = ['moles', 'masas', 'total', 'amagat'][idx(s, 4)], k = Math.floor(s / 4), r = azar(s);
      if (tipo === 'moles') {
        const [ga, gb] = MOL4[idx(k, MOL4.length)], a = r.ent(1, 6), b = 1 + (a + r.ent(0, 4)) % 6, Pt = r.de([1, 1.5, 2, 3, 4]), pa = a / (a + b) * Pt;
        return { pregunta: `Una mezcla tiene ${a} mol de ${bonita(ga)} y ${b} mol de ${bonita(gb)}, a ${f(Pt)} atm. ¿Cuál es la presión parcial del ${bonita(ga)}?`, datos: [D_X, D_PX],
          opciones: opciones(pa, [
            { id: 'otro', v: b / (a + b) * Pt, error: 'QM-DALTON-FRACCION', siFuera: `La fórmula está bien, pero con los moles del ${bonita(gb)}: esa es su parcial, no la del ${bonita(ga)}.` },
            { id: 'mitad', v: a !== b ? Pt / 2 : -1, error: 'QM-DALTON-MITAD', siFuera: 'Repartir la total está bien pensado, pero en partes iguales solo si hubiera los mismos moles de cada gas.' },
            { id: 'razon', v: a / b * Pt, error: 'QM-DALTON-FRACCION', siFuera: `Los moles del ${bonita(ga)} van arriba, bien; pero abajo va el total de moles, no solo los del otro gas.` },
          ], fAtm),
          solucion: { texto: `El ${bonita(ga)} es ${a} de ${a + b} moles.`, ecuacion: [sb(P_, bonita(ga)), ` = ${a}/${a + b} · ${f(Pt)}`, ig(pa), atm(pa)] } };
      }
      if (tipo === 'masas') {
        const [[a, ma], [b, mb]] = MAS4[idx(k, MAS4.length)], Pt = r.de([2, 3, 4, 6]), d = MG.dalton([{ gas: a, masa: ma }, { gas: b, masa: mb }], Pt), x = d.gases[a].P;
        return { pregunta: `Una mezcla tiene ${ma} g de ${bonita(a)} y ${mb} g de ${bonita(b)}, a ${Pt} atm. ¿Cuál es la presión parcial del ${bonita(a)}?`, datos: [D_NM, D_X, D_PX, dMasas([a, GM[a]], [b, GM[b]])],
          opciones: opciones(x, [
            { id: 'masa', v: ma / (ma + mb) * Pt, error: 'GQ10', siFuera: 'La parcial es una fracción de la total, bien. Pero la fracción se cuenta con moles: primero se dividen los gramos entre la masa molar.' },
            { id: 'otro', v: d.gases[b].P, error: 'QM-DALTON-FRACCION', siFuera: `El camino por los moles está bien, pero esa es la parcial del ${bonita(b)}.` },
            { id: 'mitad', v: Pt / 2, error: 'QM-DALTON-MITAD', siFuera: 'Repartir la total está bien pensado, pero en partes iguales solo si los dos gases tuvieran los mismos moles.' },
          ], fAtm),
          solucion: { texto: `Moles: ${f(d.gases[a].n)} de ${bonita(a)} y ${f(d.gases[b].n)} de ${bonita(b)}.`, ecuacion: [sb(P_, bonita(a)), ` = ${f(d.gases[a].n)}/${f(d.nTotal)} · ${Pt}`, ig(x), atm(x)] } };
      }
      if (tipo === 'total') {
        const [ga, gb] = MOL4[idx(k + 2, MOL4.length)], a = r.ent(1, 4) / 10, b = r.ent(1, 4) / 10, V = r.de([4.1, 8.2, 2.05]), T = r.de([300, 400, 250]), Pt = MG.estado({ n: a + b, V, T }).P;
        return { pregunta: `Un frasco de ${f(V)} L tiene ${f(a)} mol de ${bonita(ga)} y ${f(b)} mol de ${bonita(gb)} a ${T} K. ¿Cuál es la presión total?`, datos: [D_PV, D_R, D_DAL],
          opciones: opciones(Pt, [
            { id: 'uno', v: MG.estado({ n: a, V, T }).P, error: 'QM-DALTON-TOTAL', siFuera: `La ecuación está bien usada, pero solo con el ${bonita(ga)}: para la total cuentan los moles de los dos gases.` },
            { id: 'prom', v: Pt / 2, error: 'QM-DALTON-MITAD', siFuera: 'Los moles se suman bien, pero no se divide entre dos: cada gas suma su parte entera.' },
            { id: 'por', v: (a + b) * R * T * V, error: 'QM-PV-DESPEJE', siFuera: 'Sumaste bien los moles, pero al despejar P el volumen divide: P = nRT/V.' },
          ], fAtm),
          solucion: { texto: `Para la total cuentan ${f(a + b)} mol.`, ecuacion: [PTOT, ` = ${f(a + b)} · 0,082 · ${T} / ${f(V)}`, ig(Pt), atm(Pt)] } };
      }
      const [[a, ma], [b, mb]] = MAS4[idx(k + 3, MAS4.length)], Vt = r.de([10, 20, 30, 40]), d = MG.dalton([{ gas: a, masa: ma }, { gas: b, masa: mb }], 1), x = d.gases[a].x * Vt;
      return { pregunta: `Una mezcla de ${ma} g de ${bonita(a)} y ${mb} g de ${bonita(b)} ocupa ${Vt} L. ¿Cuál es el volumen parcial del ${bonita(a)}, a la misma P y T?`, datos: [D_NM, D_X, D_AMA, dMasas([a, GM[a]], [b, GM[b]])],
        opciones: opciones(x, [
          { id: 'masa', v: ma / (ma + mb) * Vt, error: 'GQ10', siFuera: 'El volumen parcial es una fracción del total, bien. Pero la fracción va con moles, no con gramos.' },
          { id: 'todo', v: Vt, error: 'QM-DALTON-TOTAL', siFuera: 'Es cierto que cada gas llena todo el recipiente. Pero el volumen parcial es el que ocuparía solo a la presión total: su fracción.' },
          { id: 'otro', v: d.gases[b].x * Vt, error: 'QM-DALTON-FRACCION', siFuera: `El camino por los moles está bien, pero ese es el volumen parcial del ${bonita(b)}.` },
        ], fL),
        solucion: { texto: `La fracción molar del ${bonita(a)} son sus ${f(d.gases[a].n)} mol entre los ${f(d.nTotal)} mol de la mezcla.`, ecuacion: [sb(V_, bonita(a)), ` = ${f(d.gases[a].x, 3)} · ${Vt}`, igv(vis(d.gases[a].x, 3) * Vt, x), litros(x)] } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 5: el más liviano escapa primero (Graham; otra Predice) ----------
  // Objeto: el globo de fiesta con helio (quim-gases). Juego: se eligen dos gases y se ven en la curva de su rapidez
  // (comparada con la del O₂); la lectura da la razón de rapideces. Misión: dos gases en que uno sea el doble de rápido.
  // Cambia: los gases · Permanece: P y T · Se reserva: el tubo con los dos gases que se encuentran (la Predice) · Debe
  // verse: que la rapidez baja como 1 entre la raíz de M, no como 1 entre M.
  // Errores: GQ11 (el más pesado va más rápido, o la razón al revés), QM-GRAHAM-SIN-RAIZ, GQ9 (misma rapidez porque
  // tienen la misma energía), QM-TIEMPO-INV (los tiempos van como las rapideces).
  const GAS5 = { H2: ['H₂', 2], He: ['He', 4], CH4: ['CH₄', 16], NH3: ['NH₃', 17], N2: ['N₂', 28], O2: ['O₂', 32], CO2: ['CO₂', 44], SO2: ['SO₂', 64] };
  const rap = M => Math.sqrt(32 / M);
  const curvaG = Array.from({ length: 69 }, (_, k) => { const M = 2 + k; return [M, rap(M)]; });
  const ejesG = extra => Object.assign({
    x: { min: 0, max: 70, paso: 10, nombre: 'M', unidad: 'g/mol', decimales: 0 },
    y: { min: 0, max: 4.5, paso: 1, nombre: 'v (O₂ = 1)', decimales: 0, color: 'd' },
    curvas: [{ puntos: curvaG, color: 'd' }],
  }, extra);
  const parG = (a, b) => { const [na, Ma] = GAS5[a], [nb, Mb] = GAS5[b];
    // Dos gases de masas cercanas comparten un solo rótulo (separados se pisaban: «N₂» y «O₂» se leían «NO₂»).
    const cerca = Math.abs(Ma - Mb) < 14, liv = Ma <= Mb;
    const rA = cerca ? (liv ? (a === b ? na : `${na} y ${nb}`) : undefined) : na, rB = cerca ? (liv ? undefined : `${nb} y ${na}`) : nb;
    return { datos: ejesG({ puntos: [{ x: Ma, y: rap(Ma), color: 'd', rotulo: rA, guias: true }, { x: Mb, y: rap(Mb), color: 'd', rotulo: rB, guias: true }],
      alt: `Rapidez de efusión contra masa molar (O₂ = 1): ${na}, de ${Ma} g/mol, va a ${f(rap(Ma))}; ${nb}, de ${Mb} g/mol, a ${f(rap(Mb))}. La curva baja como 1 entre la raíz de M.` }), estado: {} }; };
  const P5 = { L: 100, a: 'H₂', Ma: 2, b: 'O₂', Mb: 32 };
  P5.e = MG.encuentro(P5.L, P5.Ma, P5.Mb);
  const tubo = (ver, desde) => ({ pieza: 'quim-gases', datos: Object.assign({ vista: 'tubo', izq: P5.a, der: P5.b, largo: `${P5.L} cm` },
    ver ? { marca: P5.e.desde1 / P5.L, rotuloMarca: `${f(P5.e.desde1)} cm desde el ${P5.a}`, cotaMarca: true, desde } : {}), estado: {} });

  // Ejemplos de la idea 5. Revisado aparte (verif/ejemplos.py): cada raíz y cada reparto se rehacen.
  // Letras correctas de nivel 3: D, A, E, C, B.
  const vRaz = (a, b) => [{ frac: [sb(v_, a), sb(v_, b)] }];
  const veces = (x, d = 2) => Rr(`${f(x, d)} veces`), fv = x => `${f(x)} veces`, fs = x => `${f(x)} s`, fcm = x => `${f(x)} cm`;
  const EJEMPLOS_GR = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Helio contra oxígeno', enunciado: 'A igual presión y temperatura, ¿cuántas veces más rápido escapa el helio (4 g/mol) que el O₂ (32 g/mol) por el mismo agujero?', datos: [D_GRA],
      solucion: [{ texto: 'La masa molar del más lento va arriba en la raíz.', ecuacion: [...vRaz('He', 'O₂'), ' = ', { raiz: { frac: ['32', '4'] } }, ' = √8 ≈ ', veces(Math.sqrt(8))] }], respuesta: [veces(Math.sqrt(8))] });
    E.push({ nivel: 1, titulo: 'Metano contra SO₂', enunciado: 'A igual presión y temperatura, ¿cuántas veces más rápido se difunde el metano, CH₄ (16 g/mol), que el SO₂ (64 g/mol)?', datos: [D_GRA],
      solucion: [{ texto: 'Se dividen las masas molares, con la del SO₂ arriba, y se saca la raíz.', ecuacion: [...vRaz('CH₄', 'SO₂'), ' = ', { raiz: { frac: ['64', '16'] } }, ' = √4 = ', veces(2, 0)] }], respuesta: [veces(2, 0)] });
    E.push({ nivel: 1, titulo: 'Quién escapa primero', enunciado: 'Un recipiente con N₂ (28 g/mol) y CO₂ (44 g/mol) tiene un agujero muy pequeño. ¿Cuál de los dos gases escapa más rápido?', datos: [D_GRA],
      solucion: [{ texto: 'A igual P y T, el de menor masa molar va más rápido.', ecuacion: [...vRaz('N₂', 'CO₂'), ' = ', { raiz: { frac: ['44', '28'] } }, ' ≈ 1,25'] }], respuesta: ['El N₂, unas 1,25 veces más rápido'] });
    E.push({ nivel: 1, titulo: 'El tiempo del helio', enunciado: 'Un volumen de O₂ (32 g/mol) tarda 20 s en salir por un agujero. ¿Cuánto tarda el mismo volumen de helio (4 g/mol), a igual P y T?', datos: [D_GRA, D_TGRA],
      solucion: [{ texto: 'El helio va √8 veces más rápido: tarda √8 veces menos.', ecuacion: ['t = ', { frac: ['20', '√8'] }, ' ≈ ', fs(20 / Math.sqrt(8))] }], respuesta: [`Unos ${fs(20 / Math.sqrt(8))}`] });
    E.push({ nivel: 1, titulo: 'Más lento que el metano', enunciado: 'A igual presión y temperatura, ¿qué fracción de la rapidez del metano, CH₄ (16 g/mol), tiene el CO₂ (44 g/mol)?', datos: [D_GRA],
      solucion: [{ texto: 'El CO₂ es más pesado: su rapidez es una fracción de la del metano.', ecuacion: [...vRaz('CO₂', 'CH₄'), ' = ', { raiz: { frac: ['16', '44'] } }, ' ≈ ', veces(Math.sqrt(16 / 44))] }], respuesta: [veces(Math.sqrt(16 / 44))] });
    E.push({ nivel: 2, titulo: 'Un gas cuatro veces más rápido', enunciado: 'Un gas escapa 4 veces más rápido que el O₂ (32 g/mol), a igual P y T. ¿Cuál es su masa molar?', datos: [D_GRA],
      solucion: [{ texto: 'Se eleva al cuadrado la razón: 4 al cuadrado es 16, que es 32 entre M.', ecuacion: ['M = ', { frac: ['32', '16'] }, ' = 2 g/mol'] }, { texto: 'Es el hidrógeno, H₂.' }], respuesta: ['2 g/mol: H₂'] });
    E.push({ nivel: 2, titulo: 'Tres veces más lento', enunciado: 'Un gas X tarda 3 veces más que el helio (4 g/mol) en salir por el mismo agujero, el mismo volumen y a igual P y T. ¿Cuál es su masa molar?', datos: [D_GRA, D_TGRA],
      solucion: [{ texto: 'Si tarda 3 veces más, va 3 veces más lento: la razón de masas es 3 al cuadrado, 9.', ecuacion: ['M = 4 · 9 = 36 g/mol'] }], respuesta: ['36 g/mol'] });
    { const e = MG.encuentro(120, 17, 36.5);
      E.push({ nivel: 2, titulo: 'El anillo blanco', enunciado: 'En un tubo de 120 cm, entran NH₃ (17 g/mol) por un extremo y HCl (36,5 g/mol) por el otro, a la vez. Donde se encuentran se forma un anillo blanco. ¿A qué distancia del extremo del NH₃?', datos: [D_GRA, 'En el mismo tiempo, cada gas avanza en proporción a su rapidez'],
        solucion: [{ texto: 'El NH₃ va más rápido.', ecuacion: [...vRaz('NH₃', 'HCl'), ' = ', { raiz: { frac: ['36,5', '17'] } }, ` ≈ ${f(e.razon, 3)}`] },
          { texto: 'Por cada 1 cm que avanza el HCl, el NH₃ avanza 1,465 cm: juntos, 2,465 cm. De esos 2,465, el NH₃ recorre 1,465.', ecuacion: ['120 · ', { frac: ['1,465', '2,465'] }, ' ≈ ', fcm(e.desde1)] }], respuesta: [`A unos ${fcm(e.desde1)} del NH₃`] }); }
    E.push({ nivel: 2, titulo: 'Volúmenes en el mismo tiempo', enunciado: 'Por un agujero salen 30 mL de O₂ (32 g/mol) en un minuto. ¿Cuántos mL de helio (4 g/mol) salen en el mismo minuto, a igual P y T?', datos: [D_GRA, 'En el mismo tiempo, el volumen que sale es proporcional a la rapidez'],
      solucion: [{ texto: 'El helio va √8 veces más rápido: sale √8 veces más volumen.', ecuacion: ['30 · √8 ≈ ', mL(30 * Math.sqrt(8))] }], respuesta: [mL(30 * Math.sqrt(8))] });
    E.push({ nivel: 2, titulo: 'CO₂ contra el aire', enunciado: 'El aire se porta como un gas de 29 g/mol. ¿Qué fracción de la rapidez del aire tiene el CO₂ (44 g/mol) al difundirse?', datos: [D_GRA],
      solucion: [{ texto: 'El CO₂ es más pesado que el aire.', ecuacion: [...vRaz('CO₂', 'aire'), ' = ', { raiz: { frac: ['29', '44'] } }, ' ≈ ', veces(Math.sqrt(29 / 44))] }], respuesta: [veces(Math.sqrt(29 / 44))] });
    { const b = Math.sqrt(80 / 2);
      const al = alternativas(b, [{ v: 40, por: 'divide las masas y olvida la raíz' }, { v: 1 / b, por: 'pone la razón al revés' }, { v: 20, por: 'divide 40 entre 2 en vez de sacar la raíz' }, { v: Math.sqrt(78), por: 'saca la raíz de la diferencia de masas' }], 'D', fv, conColor('c-d'));
      E.push({ nivel: 3, titulo: 'Hidrógeno contra SO₃', enunciado: '¿Cuántas veces más rápido efunde el H₂ (2 g/mol) que el SO₃ (80 g/mol), a igual P y T?', datos: [D_GRA], alternativas: al.alternativas,
        solucion: [{ texto: 'La masa del más lento arriba, y la raíz.', ecuacion: [...vRaz('H₂', 'SO₃'), ' = ', { raiz: { frac: ['80', '2'] } }, ' = √40 ≈ ', veces(b)] }, al.explica], respuesta: al.respuesta }); }
    { const t = 50 / Math.sqrt(2);
      const al = alternativas(t, [{ v: 50 * Math.sqrt(2), por: 'cree que el gas más liviano tarda más' }, { v: 25, por: 'divide entre 2 sin la raíz' }, { v: 100, por: 'multiplica por 2 y lo pone al revés' }, { v: 50, por: 'cree que los dos tardan lo mismo' }], 'A', fs);
      E.push({ nivel: 3, titulo: 'Cuánto tarda el metano', enunciado: '100 mL de O₂ (32 g/mol) salen por un agujero en 50 s. ¿Cuánto tardan 100 mL de metano, CH₄ (16 g/mol), a igual P y T?', datos: [D_GRA, D_TGRA], alternativas: al.alternativas,
        solucion: [{ texto: 'El metano va √2 veces más rápido, así que tarda √2 veces menos.', ecuacion: ['t = ', { frac: ['50', '√2'] }, ' ≈ ', fs(t)] }, al.explica], respuesta: al.respuesta }); }
    { const al = alternativas('36 g/mol', [{ v: '12 g/mol', por: 'multiplica por 3 sin elevar al cuadrado' }, { v: '0,44 g/mol', por: 'pone la razón al revés' }, { v: '1,33 g/mol', por: 'divide 4 entre 3' }, { v: '108 g/mol', por: 'eleva al cubo en vez de al cuadrado' }], 'E');
      E.push({ nivel: 3, titulo: 'Un gas desconocido en el tubo', enunciado: 'En un tubo de 100 cm, el helio (4 g/mol) y un gas X entran a la vez por los extremos y se encuentran a 75 cm del extremo del helio. ¿Cuál es la masa molar de X?', datos: [D_GRA, 'En el mismo tiempo, cada gas avanza en proporción a su rapidez'], alternativas: al.alternativas,
        solucion: [{ texto: 'El helio avanzó 75 cm y X, 25 cm: el helio es 3 veces más rápido.', ecuacion: ['3 = ', { raiz: { frac: ['M', '4'] } }, SEP, 'M = 4 · 9 = 36 g/mol'] }, al.explica], respuesta: al.respuesta }); }
    { // Lector en frío (1 dic): el dato «misma energía cinética media» regalaba la C; ahora solo va la ley de Graham.
      const ops = ['Tienen la misma rapidez, porque están a la misma temperatura', 'El O₂ va más rápido, porque pesa más', 'El H₂ va 4 veces más rápido que el O₂', 'El H₂ va 8 veces más rápido que el O₂', 'El H₂ va 16 veces más rápido que el O₂'];
      E.push({ nivel: 3, titulo: 'Misma temperatura, otra rapidez', enunciado: 'Un recipiente tiene H₂ (2 g/mol) y O₂ (32 g/mol) a la misma temperatura. ¿Qué afirmación es correcta sobre sus moléculas?', datos: [D_GRA], alternativas: ops,
        solucion: [{ texto: 'A la misma temperatura, la molécula más liviana se mueve más rápido. La razón es la raíz de 32 entre 2: 4 veces.' },
          { texto: ['La ', letra('A'), ' cree que la misma temperatura da la misma rapidez; la ', letra('B'), ' lo dice al revés; la ', letra('D'), ' divide 16 entre 2 en vez de sacar la raíz, y la ', letra('E'), ' olvida la raíz.'] }],
        respuesta: [letra('C')] }); }
    { const Mx = 28 * (50 / 40) ** 2;
      const al = alternativas(`${f(Mx)} g/mol`, [{ v: `${f(28 * 1.25)} g/mol`, por: 'multiplica por 1,25 sin elevar al cuadrado' }, { v: `${f(28 / 1.5625)} g/mol`, por: 'pone la razón al revés' }, { v: `${f(28 / 1.25)} g/mol`, por: 'divide entre 1,25' }, { v: '28 g/mol', por: 'cree que salen igual de rápido' }], 'B');
      E.push({ nivel: 3, titulo: 'Qué gas sale más lento', enunciado: 'Por el mismo agujero, en un minuto salen 50 mL de N₂ (28 g/mol) y 40 mL de un gas X, a igual P y T. ¿Cuál es la masa molar de X?', datos: [D_GRA, 'En el mismo tiempo, el volumen que sale es proporcional a la rapidez'], alternativas: al.alternativas,
        solucion: [{ texto: 'Las rapideces van como los volúmenes: 50 mL entre 40 mL, 1,25. Se eleva al cuadrado.', ecuacion: ['M = 28 · 1,25² = 28 · 1,5625 = ', `${f(Mx)} g/mol`] }, { texto: 'Cerca de 44 g/mol: puede ser CO₂.' }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const graham = {
    id: 'graham',
    titulo: 'El más liviano escapa primero',
    pregunta: '¿Qué gas se escapa o se difunde más rápido, y cuánto?',
    temas: ['Difusión y efusión: Graham'],
    pieza: 'ejes',
    aprendizaje: 'A igual P y T, la rapidez de un gas es inversa a la raíz de su masa molar: el más liviano escapa antes.',
    actividad: 'Comparar dos gases en la curva de rapidez y buscar uno el doble de rápido.',
    lee: {
      tarjetas: [
        { titulo: 'El globo que se desinfla', texto: 'Un globo de fiesta inflado con helio flota unas horas y después se arruga, aunque nadie lo pinche. El látex tiene poros diminutos, y por ellos se escapa el gas, molécula por molécula.',
          pieza: 'quim-gases', dibujo: OBJ('globo', 'Un globo de fiesta con helio', { etiqueta: 'He' }) },
        { titulo: 'Efusión y difusión', texto: 'Salir por un agujero muy pequeño se llama efusión. Avanzar entre las moléculas de otro gas, como un olor que llega desde la cocina, se llama difusión. En las dos, unos gases van más rápido que otros.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la curva da la rapidez de cada gas comparada con la del O₂, que vale 1. Elige dos gases y compara sus masas molares con sus rapideces.' },
      ],
    },
    ejemplos: EJEMPLOS_GR,
    juega: {
      consigna: 'A igual presión y temperatura, cada gas escapa con su rapidez. Elige dos gases y compara sus rapideces.',
      mision: { texto: 'Elige dos gases en que uno escape el doble de rápido que el otro.', logrado: v => { const r = rap(GAS5[v.a][1]) / rap(GAS5[v.b][1]); return Math.abs(Math.max(r, 1 / r) - 2) < 1e-9; },
        bien: 'Listo: para ir el doble de rápido, el otro gas tiene cuatro veces su masa molar.' },
      voz: 'Compara cuánto cambia la masa con cuánto cambia la rapidez.',
      leyenda: [{ s: v_, t: 'rapidez de escape, con la del O₂ = 1' }, { s: 'M', t: 'masa molar del gas, en g/mol' }],
      controles: [
        { id: 'a', etiqueta: 'Gas A', inicio: 'N2', opciones: Object.keys(GAS5).map(k => ({ valor: k, texto: `${GAS5[k][0]} (${GAS5[k][1]})` })) },
        { id: 'b', etiqueta: 'Gas B', inicio: 'O2', opciones: Object.keys(GAS5).map(k => ({ valor: k, texto: `${GAS5[k][0]} (${GAS5[k][1]})` })) },
      ],
      dibujo: v => parG(v.a, v.b),
      lectura: v => { const [na, Ma] = GAS5[v.a], [nb, Mb] = GAS5[v.b], r = Math.sqrt(Mb / Ma); return [{ frac: [sb(v_, na), sb(v_, nb)] }, ' = ', { raiz: { frac: [String(Mb), String(Ma)] } }, ig(r), f(r)]; },
      minimo: 3,
    },
    predice: {
      pregunta: `En un tubo de ${P5.L} cm, entra ${P5.a} por un extremo y ${P5.b} por el otro, a la vez, a igual presión y temperatura. ¿A cuántos centímetros del extremo del ${P5.a} se encuentran?`,
      datos: [dMasas(['H2', P5.Ma], ['O2', P5.Mb])],
      voz: 'Piensa quién avanza más en el mismo tiempo.',
      opciones: [
        { id: 'c', texto: `A ${f(P5.e.desde1)} cm`, correcta: true },
        { id: 'inv', texto: `A ${f(P5.e.invertido)} cm`, error: 'GQ11', siFuera: `Bien que repartes el tubo según las rapideces. Pero al revés: el ${P5.a}, más liviano, es el que avanza más, así que el encuentro queda lejos de su extremo.` },
        { id: 'sin-raiz', texto: `A unos ${f(P5.e.sinRaiz, 0)} cm`, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que el H₂ avanza más. Pero no 16 veces más, como sus masas: la rapidez va con la raíz de la masa molar.' },
        { id: 'medio', texto: 'A 50 cm, en la mitad', error: 'GQ9', siFuera: 'Es cierto que salen a la vez y a la misma temperatura. Pero con menos masa, el H₂ se mueve más rápido y avanza más.' },
      ],
      dibujo: tubo(false),
      revelar: tubo(true),
      coincide: `Coincide: el ${P5.a} va 4 veces más rápido y recorre ${f(P5.e.desde1)} de los ${P5.L} cm.`,
      noCoincide: `El ${P5.a} va 4 veces más rápido, la raíz de 32 entre 2: en el mismo tiempo avanza 4 partes de 5, ${f(P5.e.desde1)} cm.`,
    },
    mira: {
      haz: ['Reparte el tubo', 'Busca dónde se encuentran', 'Compara los tiempos'],
      datos: tubo(true, 3).datos,
      pieza: 'quim-gases',
      voz: 'Primero la razón de rapideces; después se reparte el tubo.',
      pasos: [
        { estado: { corte: 1 }, texto: `La razón de rapideces es la raíz de la razón de masas molares, con la del más pesado arriba.`, ecuacion: [...vRaz('H₂', 'O₂'), ' = ', { raiz: { frac: ['32', '2'] } }, ' = √16 = ', Rr('4')] },
        { estado: { corte: 2 }, texto: 'En el mismo tiempo, el H₂ avanza 4 partes por cada 1 del O₂: el tubo se reparte en 5 partes de 20 cm.', ecuacion: [{ frac: ['100', '4 + 1'] }, ' = 20 cm'] },
        { estado: { corte: 3 }, texto: 'El H₂ recorre 4 partes, y el O₂, una. Se encuentran cerca del extremo del O₂.', ecuacion: ['4 · 20 = 80 cm', SEP, '1 · 20 = 20 cm'] },
        { estado: { corte: 3 }, texto: 'Si en vez de distancias se comparan tiempos para el mismo volumen de gas, la razón va al revés: el O₂ tarda 4 veces más.', ecuacion: [{ frac: [sb('t', 'O₂'), sb('t', 'H₂')] }, ' = ', { frac: [sb(v_, 'H₂'), sb(v_, 'O₂')] }, ' = 4'] },
      ],
    },
    regla: {
      texto: 'A igual presión y temperatura, la rapidez con que un gas escapa o se difunde es inversa a la raíz de su masa molar: el más liviano va más rápido. Para el mismo volumen de gas, los tiempos van al revés que las rapideces, y en un tubo cada gas avanza en proporción a su rapidez.',
      ecuacion: [{ frac: [sb(v_, '1'), sb(v_, '2')] }, ' = ', { raiz: { frac: [sb('M', '2'), sb('M', '1')] } }, SEP, { frac: [sb('t', '1'), sb('t', '2')] }, ' = ', { raiz: { frac: [sb('M', '1'), sb('M', '2')] } }],
      condicion: 'los dos gases están a la misma presión y temperatura; es exacta para la efusión por un agujero muy pequeño y aproximada para la difusión en el aire.',
      voz: 'La raíz no se olvida: masa cuatro veces, rapidez dos.',
      dibujo: tubo(true),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 5: el globo de helio se desinfla en horas; el de aire dura semanas (Qualatex, tiempos de
  // flotación; Hi-Float). La pregunta: helio contra el aire (29 g/mol), √(29/4) ≈ 2,69 veces. Sin el tubo de Predice.
  // Lector en frío (1 dic): contra el N₂ (28) daba 2,65, la respuesta de una semilla de «Ahora tú»; ahora contra el aire,
  // que se porta como un gas de 29 g/mol (el mismo valor del ejemplo «CO₂ contra el aire»).
  const GLO = { a: 4, b: 29 };
  GLO.r = Math.sqrt(GLO.b / GLO.a);
  graham.mundo = {
    hecho: 'Un globo de helio dura menos que uno de aire',
    parrafos: [
      'Un globo de látex de fiesta inflado con helio flota más o menos un día y después baja arrugado. El mismo globo inflado con aire, soplando, conserva su tamaño durante semanas.',
      'El látex tiene poros diminutos, y las moléculas salen por ellos de una en una. Las de helio son muy livianas comparadas con las del nitrógeno y el oxígeno del aire, así que escapan mucho más rápido.',
    ],
    pregunta: {
      texto: `Según la ley de Graham, ¿cuántas veces más rápido que el aire (se porta como un gas de ${GLO.b} g/mol) escapa el helio (${GLO.a} g/mol) por un mismo poro?`,
      opciones: [
        { id: 'c', texto: `Unas ${f(GLO.r)} veces`, correcta: true },
        { id: 'sin-raiz', texto: `${f(GLO.b / GLO.a)} veces`, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que divides las masas molares, con la del aire arriba. Falta la raíz: la rapidez va con la raíz de la masa molar.' },
        { id: 'inv', texto: `Unas ${f(1 / GLO.r)} veces`, error: 'GQ11', siFuera: 'Usaste bien la raíz, pero al revés: el helio, más liviano, es el más rápido, así que la razón pasa de 1.' },
        { id: 'igual', texto: 'Igual de rápido', error: 'GQ9', siFuera: 'Es cierto que los dos están a la misma temperatura. Pero con menos masa, el helio necesita más rapidez para tener la misma energía.' },
      ],
      porque: `La rapidez es inversa a la raíz de la masa molar: la raíz de ${GLO.b} entre ${GLO.a} da ${f(GLO.r)}. El helio escapa casi tres veces más rápido, y además el aire de afuera casi no entra.`,
    },
    fuente: 'Qualatex, tabla de flotación: globo de 11 pulgadas con helio, hasta 24 horas; OpenStax, Chemistry 2e, §9.4.',
  };

  // Así se resuelve (la masa molar desde la razón) y Ahora tú (razón, tiempo, masa molar y tubo): listas distintas, sin
  // el tubo del H₂ y el O₂ de Predice ni los casos de los ejemplos.
  const RES5 = [[2, 'CH₄', 16, 'He'], [3, 'He', 4, 'Ar'], [0.5, 'O₂', 32, 'H₂'], [4, 'H₂', 2, 'SO₂'], [2, 'He', 4, 'CH₄']];
  graham.resuelve = {
    generar(s) {
      const [r, gr, Mr, sol] = RES5[idx(s, RES5.length)], Mx = Mr * r * r, mas = r < 1;
      return { enunciado: `Un gas X se difunde ${mas ? `${f(1 / r)} veces más rápido que` : `${f(r)} veces más lento que`} el ${gr} (${Mr} g/mol), a igual P y T. ¿Cuál es la masa molar de X?`, datos: [D_GRA],
        pasos: [
          { tipo: 'pide', texto: 'Se pide la masa molar del gas X.' },
          { tipo: 'datos', texto: `La rapidez del ${gr} es ${f(mas ? 1 / r : r)} veces la de X, ${mas ? 'al revés: X es el más rápido' : 'porque X es el más lento'}.` },
          { tipo: 'regla', texto: 'Graham: la razón de rapideces es la raíz de la razón de masas molares, invertida. Se eleva al cuadrado para quitar la raíz.', ecuacion: [{ frac: [sb(v_, gr), sb(v_, 'X')] }, ' = ', { raiz: { frac: [sb('M', 'X'), sb('M', gr)] } }] },
          { tipo: 'cuentas', texto: 'La razón al cuadrado por la masa molar conocida.', ecuacion: [sb('M', 'X'), ` = ${Mr} · ${f(r)}²`, ' = ', `${f(Mx)} g/mol`] },
          { tipo: 'sentido', texto: `${mas ? 'X es más rápido, así que debe ser más liviano' : 'X es más lento, así que debe ser más pesado'}: sale ${f(Mx)} g/mol, que puede ser el ${sol}.` },
        ],
        respuesta: [`${f(Mx)} g/mol`] };
    },
  };
  const PAR5 = [['He', 4, 'CH₄', 16], ['H₂', 2, 'CH₄', 16], ['CH₄', 16, 'SO₂', 64], ['He', 4, 'SO₂', 64], ['H₂', 2, 'N₂', 28], ['N₂', 28, 'Cl₂', 71], ['O₂', 32, 'HI', 128], ['He', 4, 'N₂', 28]];
  graham.ahoraTu = {
    voz: 'Arma la razón con la raíz, y revisa quién es más rápido.',
    generar(s) {
      const tipo = ['razon', 'tiempo', 'masa', 'tubo'][idx(s, 4)], k = Math.floor(s / 4), r = azar(s);
      const [a, Ma, b, Mb] = PAR5[idx(k + s, PAR5.length)], raz = MG.graham(Ma, Mb);
      if (tipo === 'razon') return { pregunta: `A igual P y T, ¿cuántas veces más rápido escapa el ${a} (${Ma} g/mol) que el ${b} (${Mb} g/mol)?`, datos: [D_GRA],
        opciones: opciones(raz, [
          { id: 'sin-raiz', v: Mb / Ma, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: `Bien que divides ${Mb} entre ${Ma}, con la del más pesado arriba. Falta la raíz.` },
          { id: 'inv', v: 1 / raz, error: 'GQ11', siFuera: `La raíz está bien, pero al revés: el ${a}, más liviano, es el más rápido, así que la razón pasa de 1.` },
          { id: 'mitad', v: Mb / Ma / 2, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que divides las masas, pero dividir entre 2 no es sacar la raíz.' },
        ], fv),
        solucion: { texto: 'La masa del más lento va arriba, dentro de la raíz.', ecuacion: [{ frac: [sb(v_, a), sb(v_, b)] }, ' = ', { raiz: { frac: [String(Mb), String(Ma)] } }, ig(raz), veces(raz)] } };
      if (tipo === 'tiempo') {
        const tb = r.ent(3, 12) * 10, ta = tb / raz;
        return { pregunta: `Un volumen de ${b} (${Mb} g/mol) tarda ${tb} s en salir por un agujero. ¿Cuánto tarda el mismo volumen de ${a} (${Ma} g/mol), a igual P y T?`, datos: [D_GRA, D_TGRA],
          opciones: opciones(ta, [
            { id: 'inv', v: tb * raz, error: 'QM-TIEMPO-INV', siFuera: `La razón de rapideces está bien, pero el ${a} va más rápido: tarda menos, así que se divide.` },
            { id: 'sin-raiz', v: tb * Ma / Mb, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que el tiempo baja, pero con la raíz de la razón de masas, no con la razón entera.' },
            { id: 'igual', v: tb, error: 'GQ9', siFuera: 'Es cierto que están a la misma temperatura. Pero el gas más liviano se mueve más rápido y sale antes.' },
          ], fs),
          solucion: { texto: `El ${a} va ${f(raz)} veces más rápido: tarda ${f(raz)} veces menos.`, ecuacion: ['t = ', { frac: [String(tb), { raiz: { frac: [String(Mb), String(Ma)] } }] }, ig(ta), fs(ta)] } };
      }
      if (tipo === 'masa') {
        const q = r.de([2, 3, 4]), Mx = Ma * q * q;
        return { pregunta: `Un gas X escapa ${q} veces más lento que el ${a} (${Ma} g/mol), a igual P y T. ¿Cuál es la masa molar de X?`, datos: [D_GRA],
          opciones: opciones(Mx, [
            { id: 'sin-cuad', v: Ma * q, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: `Bien que X es más pesado, pero la razón de masas es la de rapideces al cuadrado: ${q}², no ${q}.` },
            { id: 'inv', v: Ma / (q * q), error: 'GQ11', siFuera: 'Elevaste bien al cuadrado, pero dividiste: si X es más lento, es más pesado.' },
            { id: 'cubo', v: Ma * q * q * q, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que se multiplica, pero la raíz es cuadrada: se eleva al cuadrado, no al cubo.' },
          ], gmol),
          solucion: { texto: `La razón de masas es la de rapideces al cuadrado: ${q} al cuadrado, ${q * q}.`, ecuacion: [sb('M', 'X'), ` = ${Ma} · ${q * q} = `, gmol(Mx)] } };
      }
      const L = r.de([60, 90, 120, 150]), e = MG.encuentro(L, Ma, Mb);
      return { pregunta: `En un tubo de ${L} cm entran ${a} (${Ma} g/mol) por un extremo y ${b} (${Mb} g/mol) por el otro, a la vez. ¿A qué distancia del extremo del ${a} se encuentran?`, datos: [D_GRA, 'En el mismo tiempo, cada gas avanza en proporción a su rapidez'],
        opciones: opciones(e.desde1, [
          { id: 'inv', v: e.invertido, error: 'GQ11', siFuera: `El reparto en proporción está bien, pero al revés: el ${a}, más liviano, avanza más, y el encuentro queda lejos de su extremo.` },
          { id: 'sin-raiz', v: e.sinRaiz, error: 'QM-GRAHAM-SIN-RAIZ', siFuera: 'Bien que el más liviano avanza más. Pero la proporción es la raíz de la razón de masas, no la razón entera.' },
          { id: 'medio', v: L / 2, error: 'GQ9', siFuera: 'Es cierto que salen a la vez. Pero no avanzan igual: el más liviano va más rápido.' },
        ], fcm),
        solucion: { texto: `El ${a} va ${f(e.razon)} veces más rápido: avanza ${f(e.razon)} partes de ${f(e.razon + 1)}.`, ecuacion: [`${L} · `, { frac: [f(e.razon), f(e.razon + 1)] }, ' ≈ ', fcm(e.desde1)] } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 6: el gas de una reacción (estequiometría con gases; otra Predice) ----------
  // Objeto: la botella con vinagre y el globo con bicarbonato (quim-gases). Juego: la cadena gramos → moles → moles de CO₂
  // → litros, con las condiciones elegidas. Misión: 2,24 L de CO₂ en condiciones normales.
  // Cambia: los gramos de bicarbonato y las condiciones · Permanece: la ecuación (1 : 1) · Se reserva: una razón que no
  // es 1 : 1 (la Predice) · Debe verse: que el último paso usa las condiciones en que se mide el gas.
  // Errores: ES5 (22,4 L fuera de las condiciones normales), ES8 y ES14 (los coeficientes o los moles del reactivo),
  // QM-RAZON-INV, QU3 (°C), QM-PV-DESPEJE, QM-AIRE (el aire como si fuera O₂ puro).
  const BIC = { M: 84 };
  const COND6 = { cn: ['condiciones normales', 273, 1], amb: ['27 °C y 1 atm', 300, 1], jul: ['Juliaca: 10 °C y 0,62 atm', 283, 0.62] };
  const cadenaB = (g, c, d) => {
    const [txt, T, P] = COND6[c], nB = g / BIC.M, V = MG.estado({ n: nB, T, P }).V;
    return { pieza: 'quim-cadena', datos: { columnas: [{ titulo: '1 NaHCO₃ da 1 CO₂ (con vinagre)', nodos: [
      { texto: `${f(g, 1)} g de NaHCO₃`, desde: d ? 1 : 0 },
      { texto: `÷ 84 g/mol = ${f(nB, 2)} mol de NaHCO₃`, color: 'f', desde: d ? 2 : 0 },
      { texto: `1 : 1 → ${f(nB, 2)} mol de CO₂`, color: 'f', desde: d ? 3 : 0 },
      { texto: `${txt}: ${f(V, 2)} L de CO₂`, color: 'i', desde: d ? 4 : 0 },
    ] }], alt: `Cadena: ${f(g, 1)} g de bicarbonato son ${f(nB, 2)} mol; la ecuación da los mismos moles de CO₂, que en ${txt} ocupan ${f(V, 2)} L.` }, estado: {} };
  };
  const P6 = { n: 2, cA: 2, cB: 3 };
  P6.nO = P6.n * P6.cB / P6.cA;
  P6.V = P6.nO * 22.4;
  const cadP6 = ver => ({ pieza: 'quim-cadena', datos: { columnas: [{ titulo: '2 KClO₃ → 2 KCl + 3 O₂', nodos: [
    { texto: `${P6.n} mol de KClO₃` }, { texto: ver ? `${f(P6.nO)} mol de O₂` : '? mol de O₂', color: 'f' }, { texto: ver ? `${f(P6.V, 1)} L en condiciones normales` : '? L en condiciones normales', color: 'i' },
  ] }], alt: ver ? `${P6.n} mol de KClO₃ dan ${f(P6.nO)} mol de O₂, que en condiciones normales ocupan ${f(P6.V, 1)} L.` : `${P6.n} mol de KClO₃; los moles y los litros de O₂, con «?».` }, estado: {} });

  // Ejemplos de la idea 6. Revisado aparte (verif/ejemplos.py): razón molar y PV = nRT con fracciones exactas.
  // Letras correctas de nivel 3: B, E, A, D, C.
  const D_VM = 'En condiciones normales, 1 mol de gas ideal ocupa 22,4 L';
  const D_PVR = [P_, V_, ' = ', n_, 'R', T_, ' (ecuación de estado), con R = 0,082 atm·L/(mol·K)'];
  const EJEMPLOS_GQ = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'El CO₂ de la caliza', enunciado: 'En CaCO₃ → CaO + CO₂, se descomponen 50 g de CaCO₃. ¿Qué volumen de CO₂ se forma, medido en condiciones normales?', datos: [D_BAL, D_NM, D_CN, D_VM, dMasas(['CaCO3', 100])],
      solucion: [{ texto: 'Los moles de CaCO₃ son los de CO₂ (1 : 1); cada mol, 22,4 L.', ecuacion: [{ frac: ['50', '100'] }, ' = ', mol(0.5), SEP, '0,5 · 22,4 = ', litros(11.2)] }], respuesta: [litros(11.2)] });
    E.push({ nivel: 1, titulo: 'El hidrógeno del zinc', enunciado: 'En Zn + 2 HCl → ZnCl₂ + H₂, reaccionan 2 mol de zinc. ¿Qué volumen de H₂ se forma en condiciones normales?', datos: [D_BAL, D_RAZ, D_CN, D_VM],
      solucion: [{ texto: 'Por cada Zn sale un H₂: 2 mol. En condiciones normales:', ecuacion: ['2 · 22,4 = ', litros(44.8)] }], respuesta: [litros(44.8)] });
    { const V = MG.estado({ n: 0.1, T: 300, P: 1 }).V;
      E.push({ nivel: 1, titulo: 'El hidrógeno a 27 °C', enunciado: 'Una reacción produce 0,1 mol de H₂, que se recoge a 27 °C y 1 atm. ¿Qué volumen ocupa?', datos: [D_PVR, D_K],
        solucion: [{ texto: 'No son condiciones normales: va PV = nRT, en kelvin.', ecuacion: [V_, ' = 0,1 · 0,082 · 300 / 1 = ', litros(V)] }], respuesta: [litros(V)] }); }
    E.push({ nivel: 1, titulo: 'Volúmenes del metano', enunciado: 'En CH₄ + 2 O₂ → CO₂ + 2 H₂O, todos medidos a la misma P y T, se queman 3 L de metano. ¿Cuántos litros de O₂ se gastan?', datos: [D_BAL, D_AVO],
      solucion: [{ texto: 'A la misma P y T, los litros siguen los coeficientes: 2 de O₂ por 1 de metano.', ecuacion: ['3 · 2 = ', litros(6)] }], respuesta: [litros(6)] });
    E.push({ nivel: 1, titulo: 'De litros a moles', enunciado: 'Se recogen 5,6 L de CO₂ en condiciones normales. ¿Cuántos moles son?', datos: [D_CN, D_VM],
      solucion: [{ texto: 'Cada mol ocupa 22,4 L.', ecuacion: [{ frac: ['5,6', '22,4'] }, ' = ', mol(0.25)] }], respuesta: [mol(0.25)] });
    { const V = MG.estado({ n: 0.5, T: 300, P: 1 }).V;
      E.push({ nivel: 2, titulo: 'Magnesio en ácido', enunciado: 'En Mg + 2 HCl → MgCl₂ + H₂, reaccionan 12 g de magnesio. ¿Qué volumen de H₂ se recoge a 27 °C y 1 atm?', datos: [D_BAL, D_NM, D_RAZ, D_PVR, D_K, dMasas(['Mg', 24])],
        solucion: [{ texto: '12 g son 0,5 mol de Mg, y salen 0,5 mol de H₂.', ecuacion: [{ frac: ['12', '24'] }, ' = ', mol(0.5)] }, { texto: 'A 300 K y 1 atm:', ecuacion: [V_, ' = 0,5 · 0,082 · 300 / 1 = ', litros(V)] }], respuesta: [litros(V)] }); }
    E.push({ nivel: 2, titulo: 'El aluminio y su hidrógeno', enunciado: 'En 2 Al + 6 HCl → 2 AlCl₃ + 3 H₂, reaccionan 5,4 g de aluminio. ¿Qué volumen de H₂ se forma en condiciones normales?', datos: [D_BAL, D_NM, D_RAZ, D_CN, D_VM, dMasas(['Al', 27])],
      solucion: [{ texto: '5,4 g son 0,2 mol de Al; la razón es 3 de H₂ por 2 de Al.', ecuacion: [{ frac: ['5,4', '27'] }, ' = ', mol(0.2), SEP, '0,2 · ', { frac: ['3', '2'] }, ' = ', mol(0.3)] },
        { texto: 'En condiciones normales:', ecuacion: ['0,3 · 22,4 = ', litros(6.72)] }], respuesta: [litros(6.72)] });
    E.push({ nivel: 2, titulo: 'Cuánta caliza hizo falta', enunciado: 'En CaCO₃ → CaO + CO₂ se recogieron 4,48 L de CO₂ en condiciones normales. ¿Qué masa de CaCO₃ se descompuso?', datos: [D_BAL, D_NM, D_CN, D_VM, dMasas(['CaCO3', 100])],
      solucion: [{ texto: 'Del volumen a moles, y de moles de CO₂ a moles de CaCO₃ (1 : 1).', ecuacion: [{ frac: ['4,48', '22,4'] }, ' = ', mol(0.2), SEP, 'm = 0,2 · 100 = 20 g'] }], respuesta: ['20 g de CaCO₃'] });
    { const V = MG.estado({ n: 1, T: 283, P: 0.62 }).V;
      E.push({ nivel: 2, titulo: 'Agua oxigenada en Juliaca', enunciado: 'En 2 H₂O₂ → 2 H₂O + O₂ se descomponen 68 g de H₂O₂ en Juliaca, a 10 °C y 0,62 atm. ¿Qué volumen de O₂ se recoge?', datos: [D_BAL, D_NM, D_RAZ, D_PVR, D_K, dMasas(['H2O2', 34])],
        solucion: [{ texto: '68 g son 2 mol de H₂O₂, y dan 1 mol de O₂.', ecuacion: [{ frac: ['68', '34'] }, ' = ', mol(2), SEP, '2 · ', { frac: ['1', '2'] }, ' = ', mol(1)] },
          { texto: 'A 283 K y 0,62 atm, no en condiciones normales:', ecuacion: [V_, ' = 1 · 0,082 · 283 / 0,62', ig(V), litros(V)] }], respuesta: [litros(V)] }); }
    E.push({ nivel: 2, titulo: 'Volúmenes del etano', enunciado: 'En 2 C₂H₆ + 7 O₂ → 4 CO₂ + 6 H₂O, todo medido a la misma P y T, se queman 4 L de etano. ¿Cuántos litros de O₂ se gastan y cuántos de CO₂ salen?', datos: [D_BAL, D_AVO],
      solucion: [{ texto: 'Los litros siguen los coeficientes, como los moles.', ecuacion: ['4 · ', { frac: ['7', '2'] }, ' = ', litros(14), SEP, '4 · ', { frac: ['4', '2'] }, ' = ', litros(8)] }], respuesta: [litros(14), ' de O₂ y ', litros(8), ' de CO₂'] });
    { const al = alternativas(6.72, [{ v: 0.2 * 22.4, por: 'da los mismos moles del KClO₃' }, { v: 0.2 * 2 / 3 * 22.4, por: 'pone la razón al revés, 2/3' }, { v: MG.estado({ n: 0.3, T: 300, P: 1 }).V, por: 'usa 300 K, que no son condiciones normales' }, { v: 0.3, por: 'da los moles, no los litros' }], 'B', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Oxígeno del clorato', enunciado: 'En 2 KClO₃ → 2 KCl + 3 O₂ se descomponen 24,5 g de KClO₃. ¿Qué volumen de O₂ se forma en condiciones normales?', datos: [D_BAL, D_NM, D_RAZ, D_CN, D_VM, dMasas(['KClO3', 122.5])], alternativas: al.alternativas,
        solucion: [{ texto: '24,5 g son 0,2 mol; la razón es 3 de O₂ por 2 de KClO₃.', ecuacion: [{ frac: ['24,5', '122,5'] }, ' = ', mol(0.2), SEP, '0,2 · ', { frac: ['3', '2'] }, ' · 22,4 = ', litros(6.72)] }, al.explica], respuesta: al.respuesta }); }
    { const al = alternativas(20 / 0.21, [{ v: 20, por: 'da el O₂ y no el aire' }, { v: 10 / 0.21, por: 'usa una razón 1 : 1 entre metano y O₂' }, { v: 20 * 0.21, por: 'multiplica por 0,21 en vez de dividir' }, { v: 30, por: 'suma el metano y el O₂' }], 'E', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Aire para quemar metano', enunciado: 'En CH₄ + 2 O₂ → CO₂ + 2 H₂O, todo a la misma P y T, se queman 10 L de metano con aire, que tiene 21 % de O₂ en volumen. ¿Cuántos litros de aire hacen falta?', datos: [D_BAL, D_AVO, D_AMA], alternativas: al.alternativas,
        solucion: [{ texto: 'El metano pide 2 L de O₂ por litro: 20 L de O₂. Cada litro de aire trae 0,21 L de O₂.', ecuacion: ['10 · 2 = 20 L de O₂', SEP, { frac: ['20', '0,21'] }, ' ≈ ', litros(20 / 0.21)] }, al.explica], respuesta: al.respuesta }); }
    { const al = alternativas(15, [{ v: 20, por: 'cree que el volumen de gas se conserva' }, { v: 10, por: 'cuenta solo el vapor y olvida el O₂ que sobra' }, { v: 25, por: 'suma el O₂ que sobra dos veces' }, { v: 5, por: 'da solo el O₂ que sobra' }], 'A', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Lo que queda en el reactor', enunciado: 'En 2 H₂ + O₂ → 2 H₂O, con todo en gas a la misma P y T, reaccionan 10 L de H₂ con 10 L de O₂. ¿Qué volumen de gas queda al final?', datos: [D_BAL, D_AVO], alternativas: al.alternativas,
        solucion: [{ texto: 'Los 10 L de H₂ piden 5 L de O₂: limita el H₂. Se forman 10 L de vapor y sobran 5 L de O₂.', ecuacion: ['10 + 5 = ', litros(15)] }, al.explica], respuesta: al.respuesta }); }
    { const V = MG.estado({ n: 0.25, T: 283, P: 0.62 }).V;
      const al = alternativas(V, [{ v: 0.25 * 22.4, por: 'usa 22,4 L por mol, que vale a 273 K y 1 atm' }, { v: MG.estado({ n: 0.25, T: 10, P: 0.62 }).V, por: 'usa la temperatura en °C' }, { v: 0.25 * R * 283 * 0.62, por: 'multiplica por la presión en vez de dividir' }, { v: MG.estado({ n: 0.25, T: 283, P: 1 }).V, por: 'usa 1 atm, la presión de Lima' }], 'D', fL, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'La cal de Juliaca', enunciado: 'En CaCO₃ → CaO + CO₂ se descomponen 25 g de CaCO₃, y el CO₂ se recoge en Juliaca, a 10 °C y 0,62 atm. ¿Qué volumen ocupa?', datos: [D_BAL, D_NM, D_PVR, D_K, dMasas(['CaCO3', 100])], alternativas: al.alternativas,
        solucion: [{ texto: '25 g son 0,25 mol de CaCO₃ y de CO₂. A 283 K y 0,62 atm:', ecuacion: [V_, ' = 0,25 · 0,082 · 283 / 0,62', ig(V), litros(V)] }, al.explica], respuesta: al.respuesta }); }
    { const n = MG.estado({ V: 12.3, T: 300, P: 1 }).n, m = n * 65;
      const al = alternativas(fG(m), [{ v: fG(12.3 / 22.4 * 65), por: 'usa 22,4 L por mol fuera de las condiciones normales' }, { v: fG(m / 2), por: 'divide entre el 2 del HCl' }, { v: fG(65), por: 'da la masa de 1 mol de zinc' }, { v: fG(MG.estado({ V: 12.3, T: 27, P: 1 }).n * 65), por: 'usa la temperatura en °C' }], 'C');
      E.push({ nivel: 3, titulo: 'Zinc para un volumen', enunciado: 'En Zn + 2 HCl → ZnCl₂ + H₂, ¿qué masa de zinc produce 12,3 L de H₂, medidos a 27 °C y 1 atm?', datos: [D_BAL, D_NM, D_RAZ, D_PVR, D_K, dMasas(['Zn', 65])], alternativas: al.alternativas,
        solucion: [{ texto: 'Primero los moles de H₂, a 300 K; son los mismos del zinc (1 : 1).', ecuacion: [n_, ' = ', { frac: ['1 · 12,3', '0,082 · 300'] }, ' = ', mol(n), SEP, `m = 0,5 · 65 = ${fG(m)}`] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const reaccion = {
    id: 'gas-de-reaccion',
    titulo: 'El gas de una reacción',
    pregunta: '¿Qué volumen ocupa el gas que se forma en una reacción?',
    temas: ['Estequiometría con gases'],
    pieza: 'quim-cadena',
    aprendizaje: 'La ecuación da los moles del gas; su volumen sale de PV = nRT en las condiciones en que se mide.',
    actividad: 'Seguir la cadena de gramos a litros del CO₂ del bicarbonato.',
    lee: {
      tarjetas: [
        { titulo: 'Un globo que se infla solo', texto: 'Pon vinagre en una botella y bicarbonato dentro de un globo; ajusta el globo en la boca y deja caer el polvo. La mezcla hace efervescencia: el gas desprendido, CO₂, infla el globo.',
          pieza: 'quim-gases', dibujo: OBJ('botella', 'Botella con vinagre; arriba, un globo') },
        { titulo: 'Dos pasos', texto: 'La ecuación balanceada dice cuántos moles de gas salen, como en Estequiometría. Lo nuevo es el último paso: cuántos litros ocupan esos moles, que depende de la presión y la temperatura.', ecuacion: ['NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂'] },
        { titulo: 'Qué mirar', texto: 'En el juego, elige los gramos de bicarbonato y dónde se mide el gas. Sigue la cadena paso a paso y mira cuál de los pasos cambia con las condiciones.' },
      ],
    },
    ejemplos: EJEMPLOS_GQ,
    juega: {
      consigna: 'El bicarbonato reacciona con el vinagre y suelta CO₂. Elige los gramos de bicarbonato y las condiciones en que se mide el gas.',
      mision: { texto: 'Consigue 2,24 L de CO₂ en condiciones normales.', logrado: v => v.c === 'cn' && Math.abs(v.g - 8.4) < 1e-9,
        bien: 'Listo: 8,4 g son 0,1 mol, y 0,1 mol ocupa 2,24 L en condiciones normales.' },
      voz: 'Gramos, moles, la ecuación y, al final, los litros.',
      leyenda: [{ s: 'g y mol', t: 'masa y moles de cada sustancia' }, { s: '1 : 1', t: 'la razón de la ecuación' }, { s: 'L', t: 'el volumen del CO₂ en esas condiciones' }],
      controles: [
        { id: 'g', etiqueta: 'NaHCO₃', min: 4.2, max: 25.2, paso: 4.2, inicio: 4.2, unidad: 'g', decimales: 1 },
        { id: 'c', etiqueta: 'Condiciones', opciones: Object.keys(COND6).map(k => ({ valor: k, texto: COND6[k][0] })), inicio: 'amb' },
      ],
      dibujo: v => cadenaB(v.g, v.c),
      lectura: v => { const [, T, P] = COND6[v.c], n = v.g / BIC.M, V = MG.estado({ n, T, P }).V; return [`${f(n, 2)} mol → `, V_, ` = ${f(V, 2)} L a ${T} K y ${f(P)} atm`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `En 2 KClO₃ → 2 KCl + 3 O₂ se descomponen ${P6.n} mol de KClO₃. ¿Qué volumen de O₂ se forma, medido en condiciones normales?`,
      datos: [D_BAL, D_CN, D_VM],
      voz: 'Primero los moles de O₂; después los litros.',
      opciones: [
        { id: 'c', texto: `${f(P6.V, 1)} L`, correcta: true },
        { id: 'igual', texto: `${f(P6.n * 22.4, 1)} L`, error: 'ES14', siFuera: `Bien el 22,4 L por mol en condiciones normales. Pero los moles de O₂ no son los ${P6.n} del KClO₃: la ecuación pone 3 de O₂ por cada 2.` },
        { id: 'inv', texto: `${f(P6.n * 2 / 3 * 22.4, 1)} L`, error: 'QM-RAZON-INV', siFuera: 'Usaste bien los coeficientes 2 y 3 y el 22,4, pero la razón va al revés: lo que buscas, el O₂, va arriba.' },
        { id: 'coef', texto: '3 L', error: 'ES8', siFuera: 'Es cierto que la ecuación pone 3 O₂. Pero ese 3 es una proporción en moles, no son litros: hay que escalarla y pasar a volumen.' },
      ],
      dibujo: cadP6(false),
      revelar: cadP6(true),
      coincide: `Coincide: ${P6.n} mol de KClO₃ dan ${f(P6.nO)} mol de O₂, y cada mol ocupa 22,4 L: ${f(P6.V, 1)} L.`,
      noCoincide: `La ecuación da ${f(P6.nO)} mol de O₂; en condiciones normales, cada mol ocupa 22,4 L: ${f(P6.V, 1)} L.`,
    },
    mira: {
      haz: ['Infla el globo a 0 °C', 'Mide el gas a 27 °C', 'Compara solo los volúmenes'],
      pieza: 'quim-cadena',
      datos: { columnas: [{ titulo: '2 KClO₃ → 2 KCl + 3 O₂', nodos: [
        { texto: `${P6.n} mol de KClO₃` }, { texto: `× 3/2 = ${f(P6.nO)} mol de O₂`, color: 'f', desde: 1 }, { texto: `condiciones normales: ${f(P6.V, 1)} L`, color: 'i', desde: 2 },
        { texto: `27 °C y 1 atm: ${f(MG.estado({ n: P6.nO, T: 300, P: 1 }).V, 1)} L`, color: 'i', desde: 3 },
      ] }], alt: `${P6.n} mol de KClO₃ dan ${f(P6.nO)} mol de O₂: ${f(P6.V, 1)} L en condiciones normales y ${f(MG.estado({ n: P6.nO, T: 300, P: 1 }).V, 1)} L a 27 °C y 1 atm.` },
      voz: 'Separa cuánto gas se forma del espacio que ocupa.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La razón molar da los moles de O₂: 3 por cada 2 de KClO₃.', ecuacion: [sb(n_, 'O₂'), ` = ${P6.n} · `, { frac: ['3', '2'] }, ' = ', mol(P6.nO)] },
        { estado: { corte: 2 }, texto: 'En condiciones normales, cada mol ocupa 22,4 L.', ecuacion: [V_, ` = ${f(P6.nO)} · 22,4 = `, litros(P6.V, 1)] },
        { estado: { corte: 3 }, texto: 'Si el mismo gas se midiera a 27 °C y 1 atm, ocuparía más: el último paso depende de las condiciones.', ecuacion: [V_, ` = ${f(P6.nO)} · 0,082 · 300 / 1 = `, litros(MG.estado({ n: P6.nO, T: 300, P: 1 }).V, 1)] },
        { estado: { corte: 3 }, texto: 'Y si todos los gases se miden a la misma P y T, sus volúmenes siguen los coeficientes, sin pasar por 22,4.' },
      ],
    },
    regla: {
      texto: 'La ecuación balanceada da los moles del gas que se forma o se gasta. Su volumen sale después de PV = nRT, en las condiciones en que se mide, o de 22,4 L por mol si son condiciones normales. Entre gases medidos a la misma P y T, los volúmenes siguen los coeficientes.',
      ecuacion: [sb(n_, 'B'), ' = ', sb(n_, 'A'), ' · ', { frac: [{ sub: ['coef', 'B'] }, { sub: ['coef', 'A'] }] }, SEP, V_, ' = ', { frac: [[n_, 'R', T_], P_] }],
      condicion: 'la ecuación está balanceada, el gas se comporta como ideal, T va en kelvin y P es la absoluta; los volúmenes siguen los coeficientes solo entre gases medidos a la misma P y T.',
      voz: 'Primero los moles de gas; después, el volumen.',
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 6: la vela de oxígeno de la Estación Espacial (perclorato de litio; NASA ASK). La pregunta:
  // 213 g de LiClO₄ (106,5 g/mol) son 2 mol y dan 4 mol de O₂: 89,6 L en condiciones normales.
  const VELA = { m: 213, M: 106.5 };
  VELA.n = VELA.m / VELA.M; VELA.nO = 2 * VELA.n; VELA.V = VELA.nO * 22.4;
  reaccion.mundo = {
    hecho: 'Una vela química da oxígeno en la Estación Espacial',
    parrafos: [
      'En la Estación Espacial Internacional, el oxígeno de cada día lo fabrica una máquina que separa el agua. Si falla, hay un respaldo: velas químicas de perclorato de litio que, al encenderse, sueltan oxígeno. Cada vela da el oxígeno que respira un tripulante en un día.',
      ['La reacción de la vela es esta:', { linea: ['LiClO₄ → LiCl + 2 O₂'] },
        'La ecuación dice cuántos moles de oxígeno salen por cada mol de perclorato; cuántos litros son depende de la presión y la temperatura de la cabina.'],
    ],
    pregunta: {
      // Sin recuadro de datos en «En el mundo»: el volumen molar va en la pregunta (lector en frío, 1 dic).
      texto: `¿Qué volumen de O₂, en condiciones normales (1 mol de gas ocupa 22,4 L), dan ${VELA.m} g de perclorato de litio, LiClO₄ (${f(VELA.M)} g/mol)?`,
      opciones: [
        { id: 'c', texto: `${f(VELA.V, 1)} L`, correcta: true },
        { id: 'uno', texto: `${f(VELA.n * 22.4, 1)} L`, error: 'ES14', siFuera: `Bien los ${f(VELA.n, 0)} mol de perclorato y el 22,4. Pero la ecuación da 2 O₂ por cada LiClO₄: el doble de moles de oxígeno.` },
        { id: 'inv', texto: `${f(VELA.n / 2 * 22.4, 1)} L`, error: 'QM-RAZON-INV', siFuera: 'Usaste bien la razón 1 a 2 y el 22,4, pero al revés: sale más oxígeno que perclorato, no menos.' },
        { id: 'amb', texto: `${f(MG.estado({ n: VELA.nO, T: 300, P: 1 }).V, 1)} L`, error: 'QM-T-AMBIENTE', siFuera: 'Los moles están bien, pero se pidió en condiciones normales, a 273 K, no a la temperatura de una habitación.' },
      ],
      porque: `${VELA.m} g entre ${f(VELA.M)} g/mol son ${f(VELA.n, 0)} mol de LiClO₄; la ecuación da el doble, ${f(VELA.nO, 0)} mol de O₂, y en condiciones normales, a 22,4 L cada mol, ${f(VELA.V, 1)} L.`,
    },
    fuente: 'NASA, ASK Magazine (APPEL): la vela de perclorato de litio da el oxígeno de un tripulante por un día.',
  };

  // Así se resuelve (masa → volumen fuera de las normales) y Ahora tú (normales, otras condiciones, masa del reactivo y
  // aire para una combustión): listas distintas, sin el KClO₃ de Predice, el bicarbonato del juego ni los ejemplos.
  const RX6 = [['Zn + 2 HCl → ZnCl₂ + H₂', 'Zn', 65, 'H₂', 1, 1], ['Mg + 2 HCl → MgCl₂ + H₂', 'Mg', 24, 'H₂', 1, 1], ['CaCO₃ → CaO + CO₂', 'CaCO₃', 100, 'CO₂', 1, 1],
    ['2 Al + 6 HCl → 2 AlCl₃ + 3 H₂', 'Al', 27, 'H₂', 2, 3], ['2 H₂O₂ → 2 H₂O + O₂', 'H₂O₂', 34, 'O₂', 2, 1], ['CaC₂ + 2 H₂O → C₂H₂ + Ca(OH)₂', 'CaC₂', 64, 'C₂H₂', 1, 1]];
  const RES6 = [['Fe + 2 HCl → FeCl₂ + H₂', 'Fe', 56, 'H₂', 1, 1, 28, 300, 0.75], ['MgCO₃ → MgO + CO₂', 'MgCO₃', 84, 'CO₂', 1, 1, 42, 283, 0.62], ['2 Na + 2 H₂O → 2 NaOH + H₂', 'Na', 23, 'H₂', 2, 1, 23, 300, 1.5]];
  const CMB = [['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 'CH₄', 1, 2], ['2 CO + O₂ → 2 CO₂', 'CO', 2, 1], ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 'C₃H₈', 1, 5], ['2 H₂ + O₂ → 2 H₂O', 'H₂', 2, 1]];
  reaccion.resuelve = {
    generar(s) {
      const [ec, A, MA, G, cA, cG, m, T, P] = RES6[idx(s, RES6.length)], nA = m / MA, nG = nA * cG / cA, V = MG.estado({ n: nG, T, P }).V;
      return { enunciado: `En ${ec}, reaccionan ${m} g de ${A}. El ${G} se recoge a ${f(T - K0, 0)} °C y ${f(P)} atm. ¿Qué volumen ocupa?`, datos: [D_BAL, D_NM, D_RAZ, D_PVR, D_K, dMasas([A.replace(/[₀-₉]/g, c => SUBS.indexOf(c)), MA])],
        pasos: [
          { tipo: 'pide', texto: `Se pide el volumen del ${G} en las condiciones en que se recoge.` },
          { tipo: 'datos', texto: `${m} g de ${A} (${MA} g/mol); la ecuación pone ${cG} ${G} por cada ${cA} ${A}; ${f(T - K0, 0)} °C son ${T} K.` },
          { tipo: 'regla', texto: 'La razón molar da los moles de gas; la ecuación de estado, su volumen en esas condiciones.', ecuacion: [sb(n_, 'B'), ' = ', sb(n_, 'A'), ' · ', { frac: [{ sub: ['coef', 'B'] }, { sub: ['coef', 'A'] }] }, SEP, V_, ' = ', { frac: [[n_, 'R', T_], P_] }] },
          { tipo: 'cuentas', texto: `Primero los moles de ${A} y de ${G}; después el volumen.`, ecuacion: [{ frac: [String(m), String(MA)] }, ' = ', mol(nA), SEP, sb(n_, G), ' = ', mol(nG), SEP, V_, ` = ${f(nG)} · 0,082 · ${T} / ${f(P)}`, ig(V), litros(V)] },
          { tipo: 'sentido', texto: 'No se usó 22,4 L por mol: el gas no se midió a 273 K y 1 atm.' },
        ],
        respuesta: [litros(V), ` de ${G}`] };
    },
  };
  const COND6B = [['condiciones normales', 273, 1], ['27 °C y 1 atm', 300, 1], ['Juliaca, a 10 °C y 0,62 atm', 283, 0.62], ['127 °C y 2 atm', 400, 2]];
  reaccion.ahoraTu = {
    voz: 'Primero los moles de gas; después el volumen, en sus condiciones.',
    generar(s) {
      const tipo = ['normales', 'condiciones', 'reactivo', 'aire'][idx(s, 4)], k = Math.floor(s / 4), r = azar(s);
      const [ec, A, MA, G, cA, cG] = RX6[idx(k + s, RX6.length)], dM = dMasas([A.replace(/[₀-₉]/g, c => SUBS.indexOf(c)), MA]);
      if (tipo === 'normales' || tipo === 'condiciones') {
        const nA = r.ent(1, 6) / (cA === 2 ? 2 : 4) * cA, m = nA * MA, nG = nA * cG / cA, [ct, T, P] = tipo === 'normales' ? COND6B[0] : COND6B[1 + idx(k, 3)];
        const V = tipo === 'normales' ? nG * 22.4 : MG.estado({ n: nG, T, P }).V;
        return { pregunta: `En ${ec}, reaccionan ${f(m)} g de ${A}. ¿Qué volumen de ${G} se forma, medido ${/^\d/.test(ct) ? 'a' : 'en'} ${ct}?`,
          datos: tipo === 'normales' ? [D_BAL, D_NM, D_RAZ, D_CN, D_VM, dM] : [D_BAL, D_NM, D_RAZ, D_PVR, D_K, dM],
          opciones: opciones(V, [
            { id: 'cn', v: tipo === 'normales' ? MG.estado({ n: nG, T: 300, P: 1 }).V : nG * 22.4, error: tipo === 'normales' ? 'QM-T-AMBIENTE' : 'ES5', siFuera: tipo === 'normales' ? 'Los moles están bien, pero en condiciones normales la temperatura es 273 K, no la de una habitación.' : `Los ${f(nG)} mol están bien, pero 22,4 L por mol es solo a 273 K y 1 atm: aquí va PV = nRT.` },
            { id: 'coef', v: cG !== cA ? nA * 22.4 * (tipo === 'normales' ? 1 : (R * T / P) / 22.4) : -1, error: 'ES14', siFuera: `El paso a volumen está bien, pero con los moles de ${A}: la ecuación pone ${cG} ${G} por cada ${cA} ${A}.` },
            { id: 'inv', v: cG !== cA ? nA * cA / cG * (tipo === 'normales' ? 22.4 : R * T / P) : -1, error: 'QM-RAZON-INV', siFuera: 'Usaste bien los coeficientes, pero la razón va al revés: el gas que buscas va arriba.' },
            { id: 'celsius', v: tipo !== 'normales' && T - K0 > 0 ? MG.estado({ n: nG, T: T - K0, P }).V : -1, error: 'QU3', siFuera: 'Los moles y la ecuación están bien, pero la temperatura va en kelvin.' },
            { id: 'masa', v: tipo === 'normales' ? m * 22.4 : -1, error: 'GQ10', siFuera: 'El 22,4 multiplica moles, no gramos: primero se dividen los gramos entre la masa molar.' },
            { id: 'por', v: tipo !== 'normales' && P !== 1 ? nG * R * T * P : -1, error: 'QM-PV-DESPEJE', siFuera: 'Los moles y los kelvin están bien; al despejar V, la presión divide.' },
          ], fL),
          solucion: { texto: `${f(m)} g son ${f(nA)} mol de ${A}, que dan ${f(nG)} mol de ${G}.`, ecuacion: tipo === 'normales' ? [V_, ` = ${f(nG)} · 22,4`, igv(vis(nG) * 22.4, V), litros(V)] : [V_, ` = ${f(nG)} · 0,082 · ${T} / ${f(P)}`, ig(V), litros(V)] } };
      }
      if (tipo === 'reactivo') {
        const nG = r.ent(1, 8) / 4 * cG, V = nG * 22.4, nA = nG * cA / cG, m = nA * MA;
        return { pregunta: `En ${ec}, se recogieron ${f(V)} L de ${G} en condiciones normales. ¿Qué masa de ${A} reaccionó?`, datos: [D_BAL, D_NM, D_RAZ, D_CN, D_VM, dM],
          opciones: opciones(m, [
            { id: 'moles', v: nA, error: 'QM-SIN-M', siFuera: `Esos son los moles de ${A}, bien calculados; falta multiplicarlos por ${MA} g/mol.` },
            { id: 'coef', v: cG !== cA ? nG * MA : -1, error: 'ES14', siFuera: `Bien el paso de litros a moles, pero los moles de ${A} no son los de ${G}: la ecuación pone ${cA} de ${A} por cada ${cG} de ${G}.` },
            { id: 'inv', v: cG !== cA ? nG * cG / cA * MA : -1, error: 'QM-RAZON-INV', siFuera: 'Usaste los coeficientes, pero al revés: lo que buscas va arriba.' },
            { id: 'litros', v: V * MA, error: 'GQ10', siFuera: 'Bien la masa molar, pero los litros no son moles: primero se dividen entre 22,4.' },
          ], fG),
          solucion: { texto: `${f(V)} L son ${f(nG)} mol de ${G}; la ecuación da ${f(nA)} mol de ${A}.`, ecuacion: [`m = ${f(nA)} · ${MA}`, igv(vis(nA) * MA, m), fG(m)] } };
      }
      const [ec2, C, cC2, cO] = CMB[idx(k, CMB.length)], VC = r.ent(2, 8) * 5, VO = VC * cO / cC2, Va = VO / 0.21;
      return { pregunta: `En ${ec2}, todo a la misma P y T, se queman ${VC} L de ${C} con aire, que tiene 21 % de O₂ en volumen. ¿Cuántos litros de aire hacen falta?`, datos: [D_BAL, D_AVO, D_AMA],
        opciones: opciones(Va, [
          { id: 'o2', v: VO, error: 'QM-AIRE', siFuera: `Los ${f(VO)} L de O₂ están bien, pero se pide aire: cada litro de aire trae solo 0,21 L de O₂.` },
          { id: 'por', v: VO * 0.21, error: 'QM-AIRE', siFuera: 'Bien los litros de O₂, pero el aire es más que su oxígeno: se divide entre 0,21, no se multiplica.' },
          { id: 'unoauno', v: cO !== cC2 ? VC / 0.21 : -1, error: 'ES14', siFuera: `Bien dividir entre 0,21, pero el O₂ no es litro por litro: la ecuación pone ${cO} O₂ por cada ${cC2} ${C}.` },
        ], fL),
        solucion: { texto: `Se gastan ${f(VO)} L de O₂; cada litro de aire trae 0,21 L.`, ecuacion: [{ frac: [f(VO), '0,21'] }, ig(Va), litros(Va)] } };
    },
  };

  // ---------- Laboratorio (docs/teoria.md §4b y 4g), sin preguntas ----------
  // Mesa 1: el cilindro con n, V y T en rangos más amplios que las ideas; una bolita cada 0,05 mol (hasta 12).
  const pCilL = v => v.n * R * v.t / v.v;
  const INI_CIL = { n: 0.2, v: 4, t: 300 }, INI_MEZ = { a: 6, b: 2, c: 0, v: 2 };
  const labCilindro = v => lupa([{ titulo: `${f(v.n)} mol a ${f(v.t, 0)} K`, forma: 'cilindro', nivel: v.v / 6, particulas: aire(Math.round(v.n / 0.05)), rotulo: `${f(v.v, 1)} L · ${f(pCilL(v))} atm` }]);
  // Mesa 2: cada partícula es 0,01 mol a 300 K, así que aporta 0,246 atm·L; la parcial es eso entre V.
  const KPL = 0.01 * R * 300;
  const pPar = (k, v) => k * KPL / v, pTot = v => pPar(v.a + v.b + v.c, v.v);
  let maxCil_ = null, maxMez_ = null;
  const maxCil = () => { if (maxCil_ === null) { maxCil_ = 0; for (let i = 1; i <= 12; i++) for (let j = 1; j <= 12; j++) for (let t = 100; t <= 600; t += 50) maxCil_ = Math.max(maxCil_, pCilL({ n: 0.05 * i, v: 0.5 * j, t })); } return maxCil_; };
  const maxMez = () => { if (maxMez_ === null) { maxMez_ = 0; for (let j = 3; j <= 8; j++) maxMez_ = Math.max(maxMez_, pTot({ a: 10, b: 6, c: 6, v: j / 2 })); } return maxMez_; };
  const labMezcla = v => lupa([{ titulo: `Mezcla en ${f(v.v, 1)} L`, forma: 'cilindro', nivel: v.v / 4, particulas: [{ e: 'N2', n: v.a }, { e: 'O2', n: v.b }, { e: 'He', n: v.c }],
    cuenta: [['N2', v.a], ['O2', v.b], ['He', v.c]].filter(([, k]) => k > 0).map(([e, k]) => ({ e, texto: `${f(k * KPL / v.v)} atm` })) }], { alto: 170 });
  // Mesa 3D (Mesa 2.0, 17 dic 2026, docs/3d.md): «El cilindro que respira». Cinco procesos que el tiempo hace ir y volver
  // en cámara lenta, a partir del estado que eligen los controles; la presión, el volumen, la temperatura y las moléculas
  // (con su rapidez) salen de nucleo/gases3d.js con el motor de Gases, y la figura, la lectura y los retos usan ese número.
  const e3 = v => Cil3.estado({ caso: v.caso, n: v.n, V: v.vol, T: v.temp, t: v.t });
  const porCil = x => `×${f(x)}`;
  const lecturaCil = v => {
    const e = e3(v), PV = e.P * e.V;
    if (e.caso === 'boyle') return [atm(e.P), ' · ', litros(e.V, 1), igv(vis(e.P) * vis(e.V, 1), PV), `${f(PV)} atm·L, como al inicio`];
    if (e.caso === 'charles') return [T_, ` ${porCil(e.razon.T)} → `, V_, ` ${porCil(e.razon.V)}: `, litros(e.V, 1), '; ', P_, ' igual'];
    if (e.caso === 'gay') return [T_, ` ${porCil(e.razon.T)} → `, P_, ` ${porCil(e.razon.P)}: `, atm(e.P)];
    if (e.caso === 'general') return [T_, ` ${porCil(e.razon.T)}, `, V_, ` ${porCil(e.razon.V)} → `, P_, ` ${porCil(e.razon.P)}: `, atm(e.P)];
    const [N, He] = e.gases;
    return ['N₂ ', atm(N.P), ' + He ', atm(He.P), igv(vis(N.P) + vis(He.P), e.P), atm(e.P)];
  };
  const LAB_CIL = {
    id: 'cilindro-3d', titulo: 'El cilindro que respira', pieza: 'quim-cilindro-3d',
    consigna: 'Elige un caso y el estado de partida. En cámara lenta, el gas cambia solo: gira el cilindro y toca el manómetro.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: Cil3.CASOS.map(valor => ({ valor, texto: Cil3.NOMBRES[valor] })) },
      { id: 'n', etiqueta: 'n', color: 'c-f', min: 0.1, max: 0.4, paso: 0.1, inicio: 0.2, unidad: 'mol', decimales: 1 },
      { id: 'vol', etiqueta: 'V₀', color: 'c-i', min: 2, max: 5, paso: 1, inicio: 4, unidad: 'L', decimales: 0 },
      { id: 'temp', etiqueta: 'T₀', color: 'c-h', min: 200, max: 500, paso: 100, inicio: 300, unidad: 'K', decimales: 0 },
      { id: 't', etiqueta: 'tiempo', min: 0, max: 12, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: Cil3.escena({ caso: v.caso, n: v.n, V: v.vol, T: v.temp, t: v.t }), estado: {} }),
    lectura: lecturaCil,
    invitaciones: [
      { texto: 'En «Se aprieta», pausa cuando la presión sea el doble de la del inicio.',
        logrado: v => v.caso === 'boyle' && Math.abs(e3(v).razon.P - 2) < 1e-9,
        pista: 'Toca Pausa y mueve el tiempo con − y +.', bien: 'Mitad de volumen, doble presión: P·V no cambió.' },
      { texto: 'Con el émbolo libre, haz que el gas llegue a 8 L o más.',
        logrado: v => v.caso === 'charles' && e3(v).V >= 8 - 1e-9, bien: 'Más caliente, empuja más: el émbolo sube hasta que la presión es la de antes.' },
      { texto: 'Con el émbolo trabado, haz que el manómetro marque más de 5 atm.',
        logrado: v => v.caso === 'gay' && e3(v).P > 5, bien: 'Mismo volumen, más calor: choques más rápidos y más fuertes.' },
      { texto: 'Calienta y aprieta a la vez hasta tener cuatro veces la presión del inicio.',
        logrado: v => v.caso === 'general' && Math.abs(e3(v).razon.P - 4) < 1e-9, bien: 'Doble de T y mitad de V: dos veces el doble.' },
      { texto: 'Haz que el helio empuje lo mismo que el N₂.',
        logrado: v => { const e = e3(v); return v.caso === 'dalton' && Math.abs(e.gases[1].P - e.gases[0].P) < 1e-9; },
        bien: 'Tantas partículas como de N₂, la misma presión, aunque el helio corra más.' },
      { texto: 'Guarda dos casos con la misma presión, uno con el doble de gas.',
        logrado: (v, g) => { const p = e3(v).P; return g.some(x => x.caso === v.caso && x.n === v.n && x.vol === v.vol && x.temp === v.temp && x.t === v.t)
          && g.some(x => Math.abs(e3(x).P - p) < 1e-9 && (Math.abs(x.n - 2 * v.n) < 1e-9 || Math.abs(v.n - 2 * x.n) < 1e-9)); },
        testigo: [{ caso: 'boyle', n: 0.2, vol: 2, temp: 300, t: 0 }, { caso: 'boyle', n: 0.4, vol: 4, temp: 300, t: 0 }],
        bien: 'El doble de moléculas en el doble de volumen: los choques por pared son los mismos.' },
    ],
  };
  const LAB = [
    LAB_CIL,
    {
      id: 'cilindro-completo', titulo: 'El cilindro con todo', pieza: 'quim-particulas',
      consigna: 'Cambia la cantidad de gas, el volumen y la temperatura; mira la presión. Empuja el émbolo para buscar extremos.',
      controles: [
        { id: 'n', etiqueta: 'n', color: 'c-f', min: 0.05, max: 0.6, paso: 0.05, inicio: INI_CIL.n, unidad: 'mol', decimales: 2 },
        { id: 'v', etiqueta: 'V', color: 'c-i', min: 0.5, max: 6, paso: 0.5, inicio: INI_CIL.v, unidad: 'L', decimales: 1, auto: { velocidad: 1, modo: 'rebota' } },
        { id: 't', etiqueta: 'T', color: 'c-h', min: 100, max: 600, paso: 50, inicio: INI_CIL.t, unidad: 'K', decimales: 0 },
      ],
      dibujo: v => labCilindro(v),
      lectura: v => [`${f(v.n)} mol · ${f(v.v, 1)} L · ${f(v.t, 0)} K → `, P_, ` = ${f(pCilL(v))} atm`],
      arrastres: [{ id: 'embolo', etiqueta: 'émbolo del cilindro', color: 'c-i', donde: v => embolo(labCilindro(v)),
        mover: (pt, v) => ({ v: Math.max(0.5, Math.min(6, Math.round(nivelEn(labCilindro(v), pt.y) * 6 * 2) / 2)) }) }],
      invitaciones: [
        { texto: 'Duplica la presión del inicio cambiando solo el volumen.', logrado: v => v.n === INI_CIL.n && v.t === INI_CIL.t && Math.abs(pCilL(v) - 2 * pCilL(INI_CIL)) < 1e-9,
          bien: 'Mitad de volumen, doble presión: ley de Boyle, con n y T quietos.' },
        { texto: 'Enfría el gas a 100 K y recupera la presión del inicio.', logrado: v => v.t === 100 && Math.abs(pCilL(v) - pCilL(INI_CIL)) < 1e-9,
          bien: 'Frío, cada choque pega más suave: hubo que apretar o agregar gas.' },
        { texto: 'Busca la presión más alta que permite la mesa.', logrado: v => Math.abs(pCilL(v) - maxCil()) < 1e-9, bien: 'Mucho gas, caliente y apretado: los tres empujan para arriba.' },
        { texto: 'Guarda dos casos con la misma presión, uno con el doble de gas.',
          logrado: (v, g) => g.some(x => Math.abs(pCilL(x) - pCilL(v)) < 1e-9 && (Math.abs(x.n - 2 * v.n) < 1e-9 || Math.abs(v.n - 2 * x.n) < 1e-9)) && g.some(x => x.n === v.n && x.v === v.v && x.t === v.t),
          bien: 'El doble de gas pide el doble de volumen, o la mitad de temperatura.' },
      ],
    },
    {
      id: 'mezcla-embolo', titulo: 'Tres gases bajo el émbolo', pieza: 'quim-particulas',
      consigna: 'A 300 K, cada partícula es 0,01 mol. Agrega N₂, O₂ y He y mueve el émbolo: mira la presión de cada gas.',
      controles: [
        { id: 'a', etiqueta: 'N₂', min: 0, max: 10, paso: 1, inicio: INI_MEZ.a, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'O₂', min: 0, max: 6, paso: 1, inicio: INI_MEZ.b, unidad: '', decimales: 0 },
        { id: 'c', etiqueta: 'He', min: 0, max: 6, paso: 1, inicio: INI_MEZ.c, unidad: '', decimales: 0 },
        { id: 'v', etiqueta: 'V', color: 'c-i', min: 1.5, max: 4, paso: 0.5, inicio: INI_MEZ.v, unidad: 'L', decimales: 1 },
      ],
      dibujo: v => labMezcla(v),
      lectura: v => [`${v.a} N₂ + ${v.b} O₂ + ${v.c} He en ${f(v.v, 1)} L → `, PTOT, ` = ${f(pTot(v))} atm`],
      arrastres: [{ id: 'embolo', etiqueta: 'émbolo del cilindro', color: 'c-i', donde: v => embolo(labMezcla(v)),
        mover: (pt, v) => ({ v: Math.max(1.5, Math.min(4, Math.round(nivelEn(labMezcla(v), pt.y) * 4 * 2) / 2)) }) }],
      invitaciones: [
        { texto: 'Agrega helio sin que cambie la presión del N₂ del inicio.', logrado: v => v.c > 0 && Math.abs(pPar(v.a, v.v) - pPar(INI_MEZ.a, INI_MEZ.v)) < 1e-9,
          bien: 'El helio suma su propia presión; el N₂ empuja igual que antes.' },
        { texto: 'Haz que el O₂ tenga justo la mitad de la presión total.', logrado: v => v.b > 0 && Math.abs(pPar(v.b, v.v) - pTot(v) / 2) < 1e-9,
          bien: 'La mitad de las partículas, la mitad de la presión: fracción molar 0,5.' },
        { texto: 'Busca la mayor presión total que permite la mesa.', logrado: v => Math.abs(pTot(v) - maxMez()) < 1e-9, bien: 'Todas las partículas y el menor volumen. ¿Qué gas empuja más?' },
        { texto: 'Guarda dos mezclas distintas con la misma presión total.',
          logrado: (v, g) => g.some(x => Math.abs(pTot(x) - pTot(v)) < 1e-9 && (x.a !== v.a || x.b !== v.b || x.c !== v.c)) && g.some(x => x.a === v.a && x.b === v.b && x.c === v.c && x.v === v.v),
          bien: 'La total solo cuenta partículas: no le importa de qué gas son.' },
      ],
    },
  ];
  const LAB_IDEAS = { 'cilindro-3d': ['una-condicion', 'presion-temperatura'], 'cilindro-completo': ['una-condicion', 'ecuacion-estado'], 'mezcla-embolo': ['presiones-parciales'] };
  const GLOS_1 = [
    { termino: 'presión', simbolo: 'P', medida: 'atm', formas: ['presión', 'presiones'], simple: 'Cuánto empuja el gas sobre cada pedazo de pared.',
      def: 'El empuje de los choques de las partículas de un gas sobre cada unidad de área de sus paredes.',
      ejemplos: ['El aire de Lima empuja con 1 atm.', 'Una llanta de bicicleta bien inflada tiene unas 3 o 4 atm adentro.', '1 atm es lo mismo que 760 mmHg.'], ver: ['presión absoluta'] },
    { termino: 'kelvin', simbolo: 'K', formas: ['kelvin', 'temperatura absoluta'], simple: 'La escala de temperatura que empieza en el frío más extremo posible.',
      def: 'Unidad de temperatura que cuenta desde −273 °C, el frío más extremo posible. De °C a K se suma 273.',
      ejemplos: ['0 °C son 273 K.', '27 °C son 300 K.', '−73 °C son 200 K.'], ver: ['presión absoluta'] },
    { termino: 'presión manométrica', formas: ['presión manométrica', 'manométrica', 'manómetro', 'manómetros'], simple: 'Lo que marca el reloj del inflador: cuánto pasa a la de afuera.',
      def: 'Lo que marca el medidor de un inflador o tanque: cuánto pasa la presión de adentro a la de afuera.',
      ejemplos: ['Una llanta abierta marca 0 en el manómetro.', 'Con 3 atm adentro, en Lima el manómetro marca 2 atm.', 'El mismo aire marca más en Cusco que en Lima.'], ver: ['presión absoluta'] },
    { termino: 'presión absoluta', formas: ['presión absoluta', 'absoluta'], simple: 'Toda la presión del gas, contando desde el vacío.',
      def: 'La presión de verdad del gas, contada desde el vacío: la manométrica más la atmosférica. Va en las leyes.',
      ejemplos: ['Manómetro 2 atm en Lima: 3 atm absolutas.', 'Una llanta abierta en Juliaca: 0,62 atm absolutas.', 'El vacío tiene 0 atm absolutas.'], ver: ['presión manométrica'] },
  ];
  const GLOS_2 = [
    { termino: 'ley de Boyle', formas: ['ley de Boyle', 'Boyle'], simple: 'Si aprietas un gas sin cambiar su temperatura, empuja más.',
      def: 'Con la cantidad de gas y la temperatura fijas, P·V no cambia: la presión y el volumen van al revés.',
      ejemplos: ['1 atm en 6 L pasa a 3 atm en 2 L.', 'Una jeringa tapada cuesta más de empujar cuanto más se hunde.', 'Con la mitad de volumen, el doble de presión.'], ver: ['ley general'] },
    { termino: 'ley de Charles', formas: ['ley de Charles', 'Charles'], simple: 'Un gas que puede estirarse crece al calentarse y se achica al enfriarse.',
      def: 'Con la cantidad de gas y la presión fijas, el volumen es proporcional a la temperatura en kelvin.',
      ejemplos: ['2 L a 300 K pasan a 4 L a 600 K.', 'Un globo al sol se agranda un poco.', '3 L a 300 K pasan a 2,5 L a 250 K.'], ver: ['kelvin'] },
    { termino: 'ley de Gay-Lussac', formas: ['ley de Gay-Lussac', 'Gay-Lussac'], simple: 'Un gas encerrado en algo rígido empuja más si se calienta.',
      def: 'Con la cantidad de gas y el volumen fijos, la presión es proporcional a la temperatura en kelvin.',
      ejemplos: ['1 atm a 300 K pasa a 2 atm a 600 K.', 'Una lata cerrada en el congelador queda con menos presión.', '2 atm a 280 K pasan a 2,25 atm a 315 K.'], ver: ['kelvin'] },
    { termino: 'ley general', formas: ['ley general', 'ley general de los gases'], simple: 'Las tres leyes juntas, para cuando cambian dos cosas a la vez.',
      def: 'Con la cantidad de gas fija, P·V/T no cambia: P₁V₁/T₁ = P₂V₂/T₂, con T en kelvin y P absoluta.',
      ejemplos: ['10 L a 1 atm y 300 K pasan a 6 L a 2 atm y 360 K.', 'Si T queda fija, se vuelve la ley de Boyle.', 'Si P queda fija, se vuelve la ley de Charles.'], ver: ['ley de Boyle'] },
  ];
  const GLOS_3 = [
    { termino: 'ecuación de estado', formas: ['ecuación de estado', 'ecuación de los gases'], simple: 'La fórmula que une presión, volumen, moles y temperatura de un gas.',
      def: 'PV = nRT: relaciona presión, volumen, moles y temperatura absoluta de un gas ideal, con R = 0,082 atm·L/(mol·K).',
      ejemplos: ['1 mol a 300 K y 1 atm ocupa 24,6 L.', '2 mol en 8,2 L a 300 K están a 6 atm.', 'Con m/M en lugar de n, da la masa de un tanque.'], ver: ['gas ideal'] },
    { termino: 'gas ideal', formas: ['gas ideal', 'gases ideales'], simple: 'Un gas imaginado con partículas que casi no ocupan lugar ni se atraen.',
      def: 'Modelo de gas cuyas partículas casi no ocupan volumen ni se atraen; los reales se le parecen a presión baja.',
      ejemplos: ['El aire de una habitación se porta casi como gas ideal.', 'El helio de un globo, también.', 'Un gas muy apretado y frío, a punto de volverse líquido, ya no.'] },
    { termino: 'volumen molar', medida: 'L/mol', formas: ['volumen molar', 'volúmenes molares'], simple: 'Lo que ocupa un mol de gas en ciertas condiciones.',
      def: 'El volumen que ocupa un mol de gas: RT/P. Depende de la presión y la temperatura, no del gas.',
      ejemplos: ['A 273 K y 1 atm: 22,4 L.', 'A 300 K y 1 atm: 24,6 L.', 'A 273 K y 2 atm: 11,2 L.'], ver: ['condiciones normales'] },
    { termino: 'condiciones normales', formas: ['condiciones normales', 'CN'], simple: 'Una temperatura y una presión de referencia: 0 °C y 1 atm.',
      def: '273 K y 1 atm. Solo en esas condiciones un mol de cualquier gas ideal ocupa 22,4 L.',
      ejemplos: ['0 °C y 760 mmHg.', 'Medio mol en condiciones normales ocupa 11,2 L.', 'A 27 °C ya no son condiciones normales.'], ver: ['volumen molar'] },
  ];
  const GLOS_4 = [
    { termino: 'presión parcial', medida: 'atm', formas: ['presión parcial', 'presiones parciales', 'parcial', 'parciales'], simple: 'Lo que empuja un solo gas de una mezcla.',
      def: 'La presión que tendría un gas de una mezcla si estuviera solo en todo el recipiente, a la misma temperatura.',
      ejemplos: ['El O₂ del aire de Lima: unos 0,21 atm.', 'En 4 atm de mezcla con 1 mol de O₂ por 3 de N₂, el O₂ aporta 1 atm.', 'El vapor de agua del aire también tiene la suya.'], ver: ['fracción molar', 'ley de Dalton'] },
    { termino: 'fracción molar', simbolo: 'X', formas: ['fracción molar', 'fracciones molares'], simple: 'Qué parte de las moléculas de una mezcla es de un gas.',
      def: 'Los moles de un gas entre los moles totales de la mezcla: un número entre 0 y 1, sin unidad.',
      ejemplos: ['1 mol de O₂ con 3 de N₂: 0,25.', 'El O₂ del aire: unos 0,21.', '2 mol de He con 3 de Ar: 0,4 para el He.'], ver: ['presión parcial'] },
    { termino: 'ley de Dalton', formas: ['ley de Dalton', 'Dalton'], simple: 'En una mezcla de gases, las presiones de cada uno se suman.',
      def: 'En una mezcla de gases que no reaccionan, la presión total es la suma de las presiones parciales.',
      ejemplos: ['0,78 + 0,21 + 0,01 = 1 atm en el aire seco de Lima.', '1,2 atm de N₂ y 1,2 atm de O₂ dan 2,4 atm.', '2 atm de O₂ y 1,2 atm de N₂ dan 3,2 atm.'], ver: ['presión parcial'] },
    { termino: 'volumen parcial', formas: ['volumen parcial', 'volúmenes parciales', 'ley de Amagat', 'Amagat'], simple: 'Lo que ocuparía un gas de la mezcla si se separara.',
      def: 'Lo que ocuparía un gas de la mezcla solo, a la misma presión y temperatura: su fracción por el total.',
      ejemplos: ['De 100 L de aire, unos 78 L serían de N₂.', 'Una fracción de 0,8 en 20 L: 16 L.', 'Con 40 % de CO₂ en volumen, la fracción molar es 0,4.'], ver: ['fracción molar'] },
  ];
  const GLOS_5 = [
    { termino: 'ley de Graham', formas: ['ley de Graham', 'Graham'], simple: 'El gas más liviano escapa más rápido, pero no en proporción a su masa.',
      def: 'A igual P y T, la rapidez de escape es inversa a la raíz de la masa molar del gas.',
      ejemplos: ['El helio sale √8 ≈ 2,83 veces más rápido que el O₂.', 'El metano, 2 veces más rápido que el SO₂.', 'El CO₂, unas 0,81 veces la rapidez del aire.'], ver: ['efusión'] },
    { termino: 'efusión', formas: ['efusión', 'efunde', 'efunden'], simple: 'Un gas que se escapa por un agujero muy pequeño.',
      def: 'La salida de un gas por un agujero muy pequeño, molécula por molécula, hacia donde hay menos presión.',
      ejemplos: ['El helio que sale por los poros de un globo.', 'Una llanta que pierde aire de a pocos por una válvula floja.', 'El gas de un tanque con una fuga diminuta.'], ver: ['difusión'] },
    { termino: 'difusión', formas: ['difusión', 'difunde', 'difunden', 'se difunde'], simple: 'Un gas que avanza entre las moléculas de otro, sin que nadie lo empuje.',
      def: 'El avance de un gas entre las moléculas de otro hasta mezclarse de manera pareja, sin corrientes que lo empujen.',
      ejemplos: ['El olor del pan que llega desde la cocina.', 'El NH₃ y el HCl que se encuentran en un tubo.', 'El perfume que se siente al otro lado del cuarto.'], ver: ['efusión'] },
  ];
  const GLOS_6 = [
    { termino: 'gas desprendido', formas: ['gas desprendido', 'gases desprendidos', 'se desprende', 'desprende'], simple: 'El gas que sale de una reacción y escapa de la mezcla.',
      def: 'El gas que se forma en una reacción y escapa del líquido o del sólido: se recoge y se mide.',
      ejemplos: ['El CO₂ del bicarbonato con vinagre.', 'El H₂ del zinc en ácido clorhídrico.', 'El O₂ del agua oxigenada que se descompone.'] },
    { termino: 'efervescencia', formas: ['efervescencia', 'efervescente'], simple: 'Las burbujas que salen solas de un líquido porque se forma un gas.',
      def: 'El burbujeo de un líquido por un gas que se forma dentro, en una reacción o al perder presión.',
      ejemplos: ['Una pastilla efervescente en agua.', 'El vinagre con bicarbonato.', 'La gaseosa al abrirla.'], ver: ['gas desprendido'] },
  ];

  // ---------- La unidad ----------
  const LETRAS_U = { P: 'presión absoluta', V: 'volumen', T: 'temperatura absoluta, en K', n: 'cantidad de gas, en mol', R: 'constante de los gases',
    m: 'masa, en g', M: 'masa molar, en g/mol', 'ρ': 'densidad del gas, en g/L', P_man: 'presión manométrica', P_atm: 'presión atmosférica', P_total: 'presión total de una mezcla',
    X: 'fracción molar', X_A: 'fracción molar del gas A', P_A: 'presión parcial del gas A', P_B: 'presión parcial del gas B', V_A: 'volumen parcial del gas A', V_total: 'volumen total de la mezcla',
    n_A: 'moles del gas A, o de la sustancia dato', n_B: 'moles de la sustancia buscada', n_total: 'moles totales de la mezcla', v: 'rapidez de efusión', t: 'tiempo de efusión',
    A: 'un gas de la mezcla, o la sustancia dato', B: 'otro gas, o la sustancia buscada', K: 'kelvin' };
  const HISTORIA = {
    texto: 'Comprimir aire permitió estudiar algo invisible con medidas que se repiten. Un manuscrito de Robert Boyle de 1661, guardado por la Royal Society, anota cuánto se comprimía el aire y la presión del mercurio. Esa relación todavía no era la ecuación de los gases. Otros trabajos sumaron después la temperatura y la cantidad. Siempre conviene preguntar qué se dejó fijo en cada ensayo.',
    pregunta: '¿Qué tendrías que dejar fijo para comparar dos medidas?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §9.2', url: 'https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law' },
  };
  const GLOSARIO = [...GLOS_1, ...GLOS_2, ...GLOS_3, ...GLOS_4, ...GLOS_5, ...GLOS_6];
  const IDEAS_U = [presion, condicion, estado, dalton, graham, reaccion];
  // Un caso de «Ahora tú» con menos de tres opciones distintas se cambia por el de otra semilla del mismo tipo (el
  // desplazamiento es múltiplo de 60, así que el tipo, s mod 3, 4 o 5, no cambia).
  for (const idea of IDEAS_U) {
    const base = idea.ahoraTu.generar;
    idea.ahoraTu.generar = s => { let c; for (let t = 0; t < 30; t++) { c = base(s + 60 * 997 * t); if (c.opciones.length >= 3) return c; } return c; };
  }
  const PROBAR = { P1, P2, P3, P5, P6, BOL, HS, RIN, GLO, VELA, pLlanta, pCil, CTE, KP, GAS5, COND6, LUGAR };
  return {
    unidad: 'quimica.gases',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/gases/motor.js', '/nucleo/gases3d.js', '/nucleo/elementos.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-gases.js', '/nucleo/kit/piezas/quim-cadena.js',
      '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-cilindro-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/gases.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS_U,
    _probar: PROBAR,
  };
});
