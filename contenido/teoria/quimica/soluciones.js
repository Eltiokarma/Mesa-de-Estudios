/*
 * Teoría de «Soluciones y coloides» (quimica.soluciones). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/liquidos-y-solidos.js. Compañera: Bruna (castora).
 *
 * Etapa 13 del plan de calidad (3 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa13/propuesta-quimica.md. Sexta y última unidad de la rama «Cálculos
 * químicos». Seis ideas, en este orden y con estos id: 1 «Solución, coloide o suspensión» (`sistemas-dispersos`, otra
 * Predice), 2 «Cuánto cabe en el agua» (`curva-solubilidad`, otra Predice), 3 «Porcentajes y partes por millón»
 * (`porcentajes`, nueva), 4 «Molaridad: moles por litro» (`concentracion`, otra Predice), 5 «Diluir, retirar y mezclar»
 * (`diluir-y-retirar`, la misma pregunta con otros datos) y 6 «Reaccionar en solución» (`estequiometria-solucion`, la
 * misma pregunta con sus Datos y otra opción).
 *
 * Regla 1: las masas molares y la tabla de solubilidad salen del motor de la escena (plantillas/soluciones/motor.js:
 * masaMolar, solubilidad); «Así se resuelve» y «Ahora tú» salen del motor de la práctica
 * (plantillas/soluciones-practica/motor.js: CONSTRUIR y construir), el mismo que usa su generador. Lo demás, de cuentas de
 * este archivo. Cuentas rehechas aparte (scratchpad e13/quimica/verif/) y en la prueba propia (soluciones.test.js).
 *
 * Tabla de letras (propuesta §7, también en `letras`): m masa (m_sto soluto, m_ste solvente, m_sol solución), V volumen
 * (V_sol, V_sto; V₁, V₂), n moles (n_sto), M masa molar (como en todo el curso), C molaridad (concentración molar; «0,5 M»
 * de los exámenes es la unidad, «0,5 molar», y se dice en Lee de la idea 4), b molalidad (muchos libros escriben
 * m), ρ densidad de la solución, S solubilidad (g en 100 g de agua), T temperatura en °C, N normalidad (eq/L), θ lo que
 * intercambia una unidad, X fracción molar, coef coeficiente.
 * Mapa de colores (propuesta §8, un color fijo por magnitud): toda concentración naranja (c-o: C, b, N, %m/m, %m/v,
 * %v/v, ppm), n violeta (c-f), V turquesa (c-i), T carmín (c-h, solo en la idea 2). m, M, S, ρ, θ y coef en tinta. Las
 * partículas van con la paleta de elementos (nucleo/elementos.js), nunca junto a un color de variable.
 * Objetos de la primera pantalla (quim-soluciones, de prueba): los tres vasos (1), el vaso con sal en el fondo (2), el
 * suero (3), el matraz aforado (4), el jarabe y la jarra (5) y la bureta (6).
 * Errores: SO1 a SO16 (gases-soluciones-ideas-erroneas.md), NUEV (Landau y otros 2014, en
 * docs/investigacion/etapa13/quimica.soluciones.md), QU1 y QU2 (unidades-ideas-erroneas.md); los QM- son hipótesis.
 * Seguridad: nada invita a mezclar ácidos ni bases en casa; las titulaciones son del laboratorio y de la planta lechera.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, §3.3, §3.4, §11.3 y §11.5; tablas de solubilidad del CRC Handbook.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de la mesa 3D «El banco del laboratorio» (Mesa 6) se pide al usarlo: en la app llega por `requiere`
  // (window.Disoluciones3D, después de window.MotorSolucion).
  const S3 = () => (nodo ? require('../../../nucleo/disoluciones3d.js') : root.Disoluciones3D);
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/soluciones/motor.js'),
    require('../../../plantillas/soluciones-practica/motor.js'), S3)
    : fabrica(root.Kit, root.MotorSolucion, root.MotorSolucionesPractica, S3);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MS, MP, S3) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const fS = x => MP.fmtS(x);                                         // tres cifras significativas, como la práctica
  const leido = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
  const ig = (exacto, texto) => (Math.abs(exacto - leido(texto)) < 1e-9 * Math.max(1, Math.abs(exacto)) ? ' = ' : ' ≈ ');

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const MAG = { 'c-o': 'concentración', 'c-i': 'volumen', 'c-f': 'moles', 'c-h': 'temperatura' };
  const col = c => t => ({ v: c, t: String(t), m: MAG[c] });
  const Co = col('c-o'), Vi = col('c-i'), Nf = col('c-f'), Th = col('c-h');
  const sb = (x, s) => ({ sub: [x, s] });
  const M_ = Co('C'), N_ = Co('N'), b_ = Co('b'), V_ = Vi('V'), n_ = Nf('n'), T_ = Th('T');
  const MSTO = sb('m', 'sto'), MSTE = sb('m', 'ste'), MSOL = sb('m', 'sol'), VSOL = sb(V_, 'sol'), NSTO = sb(n_, 'sto');
  const M1 = sb(M_, '1'), M2 = sb(M_, '2'), V1 = sb(V_, '1'), V2 = sb(V_, '2');
  const MBAR = 'M';
  const molL = x => Co(`${typeof x === 'string' ? x : f(x, 3)} mol/L`), mL = x => Vi(`${typeof x === 'string' ? x : f(x, 1)} mL`), mol = x => Nf(`${typeof x === 'string' ? x : f(x, 4)} mol`);
  const pct = x => Co(`${typeof x === 'string' ? x : f(x, 2)} %`), gC = x => Th(`${x} °C`);

  // Del motor de la práctica a la teoría: «m_sto» pasa a subíndice de verdad y cada letra toma su color (C, N y b
  // naranja; V turquesa; n violeta). Ningún «_» crudo queda a la vista.
  const COLOR_LETRA = { C: 'c-o', N: 'c-o', b: 'c-o', V: 'c-i', n: 'c-f' };
  const RE_LETRA = /(?<![A-Za-zÁ-úñ0-9°])(M̄|coef_[A-Za-zÁ-úñ]+|[CNVnbm](?:_[A-Za-zÁ-úñ]+|[₀-₉]+)?)(?![A-Za-zÁ-úñ0-9̄])/g;
  function pintar(s) {
    const out = [];
    let i = 0, m;
    RE_LETRA.lastIndex = 0;
    while ((m = RE_LETRA.exec(s))) {
      const tok = m[1];
      if (tok === 'M' || tok === 'm') continue;
      if (m.index > i) out.push(s.slice(i, m.index));
      if (tok.startsWith('coef_')) { out.push(sb('coef', tok.slice(5))); i = RE_LETRA.lastIndex; continue; }
      const base = tok[0], resto = tok.slice(1), letraC = COLOR_LETRA[base] ? col(COLOR_LETRA[base])(base) : base;
      out.push(resto.startsWith('_') ? sb(letraC, resto.slice(1)) : resto ? sb(letraC, String([...resto].map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join(''))) : letraC);
      i = RE_LETRA.lastIndex;
    }
    if (i < s.length) out.push(s.slice(i));
    return out;
  }
  const COLOR_G = { o: 'c-o', i: 'c-i', f: 'c-f', h: 'c-h' };
  const conv = linea => [].concat(...[].concat(linea).map(x => (typeof x === 'string' ? pintar(x) : x && x.v ? [col(COLOR_G[x.v] || x.v)(x.t)] : [x])));
  const planoG = linea => [].concat(linea).map(x => (typeof x === 'string' ? x : x.t)).join('');
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`soluciones-teoria|${tipo}|${s}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1);
    return {
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: antes.length ? antes.map(planoG).join(' ') : 'Se reemplazan los datos en la fórmula.', ecuacion: conv(ultima) },
    };
  }
  // «Así se resuelve» con las listas propias del motor (banco 'resuelve'): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.CONSTRUIR[tipo](MP.crear(`soluciones-resuelve|${tipo}|${s}`), 'resuelve');
    return {
      enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: conv(p.texto) }, p.ecuacion ? { ecuacion: conv(p.ecuacion) } : {})),
      respuesta: conv(o.respuesta),
    };
  }

  // ---------- Las alternativas de un ejemplo de nivel 3 ----------
  // Cada error lleva su valor: `por` dice qué hizo el alumno y la explicación termina con el valor exacto que eso da
  // («{v}» se reemplaza por el texto de la alternativa). La prueba propia rehace cada valor desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmt, colorear) {
    const k = LETRAS.indexOf(L), txt = x => (typeof x === 'string' ? x : fmt(x));
    const lista = malas.slice(0, 4).map(x => ({ t: txt(x.v), por: x.por }));
    lista.splice(k, 0, { t: txt(bien), bien: true });
    if (new Set(lista.map(x => x.t)).size !== lista.length) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => {
      const por = lista[i].por.includes('{v}') ? lista[i].por.replace('{v}', lista[i].t) : lista[i].por;
      expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${por}`);
    });
    expl.push('.');
    const t = lista[k].t;
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', colorear ? colorear(t) : t], malas: lista.filter(x => !x.bien).map(x => x.t) };
  }
  const fg = x => `${fS(x)} g`, fM = x => `${fS(x)} mol/L`, fmL = x => `${fS(x)} mL`, fP = x => `${fS(x)} %`, fb = x => `${fS(x)} mol/kg`, fN = x => `${fS(x)} eq/L`;

  // ---------- Figuras ----------
  // Partículas con la paleta de elementos (nunca colores de variable). La glucosa y el azúcar, una bolita de carbono
  // (un modelo: una molécula entera); la grasa de la leche, un grupito de tres; la tierra del río, un grumo de ocho.
  const AT = { Na: { el: 'Na', estilo: 'lleno', r: 5, carga: '+' }, Cl: { el: 'Cl', estilo: 'hueco', r: 6, carga: '-' }, C: { el: 'C', estilo: 'lleno', r: 5.5 },
    Si: { el: 'Si', estilo: 'lleno', r: 3.6 }, O: { el: 'O', estilo: 'lleno', r: 4 }, H: { el: 'H', estilo: 'hueco', r: 3 },
    Hp: { el: 'H', estilo: 'punto', r: 5, carga: '+' }, Oh: { el: 'O', estilo: 'lleno', r: 5.5, carga: '-' }, Ow: { el: 'O', estilo: 'lleno', r: 4.6 } };
  const ESP = { Na: [['Na', 0, 0]], Cl: [['Cl', 0, 0]], glu: [['C', 0, 0]], grasa: [['C', -4.5, -3], ['C', 4.5, -3], ['C', 0, 4.5]],
    grumo: [['Si', -6, -5], ['O', 0, -7], ['Si', 6, -5], ['O', -7, 1], ['Si', 0, 0], ['O', 7, 1], ['Si', -4, 6], ['O', 4, 6]],
    H: [['Hp', 0, 0]], OH: [['Oh', 0, 0], ['H', 6, -5]], H2O: [['Ow', 0, -1], ['H', -6, 4], ['H', 6, 4]] };
  // Reparto parejo por toda la región de la caja (como en liquidos-y-solidos.js: amontonadas dibujarían «juntas abajo»).
  function repartir(cajas, extra) {
    const k0 = cajas.length, gap = extra.flechas ? 30 : 12, alto = extra.alto || 140, ancho = (320 - 16 - gap * (k0 - 1)) / k0;
    return cajas.map(c => {
      if ((c.particulas || []).some(p => Number.isFinite(p.x))) return c;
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
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: AT, especies: ESP, alto: 140, separacion: 24 }, extra, { cajas: repartir(cajas, extra) }), estado: {} });
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-soluciones', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const QS = (datos, estado = {}) => ({ pieza: 'quim-soluciones', datos, estado });
  const EJ = d => Kit.piezas.ejes.geometria(d);
  const xyEn = (d, pt) => { const g = EJ(d); return { x: d.x.min + (pt.x - g.X(d.x.min)) * (d.x.max - d.x.min) / (g.X(d.x.max) - g.X(d.x.min)), y: d.y.min + (pt.y - g.Y(d.y.min)) * (d.y.max - d.y.min) / (g.Y(d.y.max) - g.Y(d.y.min)) }; };

  // Líneas de Datos que se repiten (definiciones, equivalencias y fórmulas; nunca el paso hecho).
  const D = {
    tam: 'Solución: lo disperso mide menos de 1 nm. Coloide: de 1 a 1000 nm. Suspensión: más de 1000 nm',
    um: '1 µm (micrómetro) = 1000 nm', mmA: '1 mm = 1000 µm',
    prop: 'Solución: transparente, pasa el filtro y no se separa. Coloide: desvía un haz de luz, pasa el filtro y no se separa',
    prop2: 'Suspensión: en reposo se separa, y el papel de filtro la retiene',
    masa: ['Masa de la solución, soluto más solvente: m_sol = m_sto + m_ste'],
    sto: 'Soluto: lo que se disuelve. Solvente: lo que lo disuelve, casi siempre lo que hay en más cantidad',
    S: 'Solubilidad S: la masa máxima que se disuelve en 100 g de agua a esa temperatura',
    sat: 'Saturada: tiene disuelto lo máximo a esa temperatura; insaturada: le cabe más',
    mm: '%m/m = m_sto / m_sol · 100', mv: '%m/v = gramos de soluto en 100 mL de solución', vv: '%v/v = V_sto / V_sol · 100',
    ppm: '1 ppm = 1 mg de soluto por kg de solución; en agua, 1 ppm = 1 mg/L', m3: '1 m³ = 1000 L', g: '1 g = 1000 mg', kg: '1 kg = 1000 g',
    rho: 'Densidad de la solución, en g/mL: ρ = m_sol / V_sol',
    M: 'Molaridad, moles de soluto entre litros de solución: C = n_sto / V_sol', n: 'Moles, masa entre masa molar: n = m / M', L: '1 L = 1000 mL',
    b: 'Molalidad, moles de soluto entre kilogramos de solvente: b = n_sto / m_ste', X: 'Fracción molar del soluto: X = n_sto / (n_sto + n_ste)',
    dil: 'Al diluir, los moles de soluto no cambian: C₁ · V₁ = C₂ · V₂', mez: 'Mezcla del mismo soluto: n = C₁ · V₁ + C₂ · V₂', ad: 'Los volúmenes se suman',
    nMV: 'Con V en mL, los moles salen en mmol: n = C · V', coef: 'Los coeficientes dicen en qué proporción reaccionan los moles',
    N: 'θ, los H⁺ u OH⁻ que intercambia una unidad: N = θ · C', eq: 'Equivalentes iguales: N_A · V_A = N_B · V_B', mmol: '1 mmol = 0,001 mol',
    meq: 'mEq de un ion = mmol del ion · su carga', pura: 'Pureza: masa de la sustancia pura entre masa de la muestra, por 100',
  };
  const dat = (...l) => l.map(x => (Array.isArray(x) ? conv(x) : conv(x)));

  // =====================================================================================================================
  // ---------- Idea 1: solución, coloide o suspensión (otra Predice: el frasco en la balanza) ----------
  // Objeto: los tres vasos (quim-soluciones). Juego: un vaso en reposo una hora (en 6 s), con tres mezclas; la lupa muestra
  // lo disperso. Cambia: la mezcla y el tiempo · Permanece: el vaso y el agua · Debe verse: qué se separa. Se reserva: la
  // masa (la Predice) y el filtro (Mira). Errores: SO1 (disolver es derretir), SO3 (lo disuelto no pesa), NUEV (la
  // solución como sustancia nueva), QM-DISPERSO, QM-TYNDALL, QM-TURBIO.
  const SISTEMAS = {
    solucion: { texto: 'Agua con sal', lee: 'los iones siguen repartidos' },
    coloide: { texto: 'Leche', lee: 'las gotitas de grasa siguen repartidas' },
    suspension: { texto: 'Agua de río', lee: '' },
  };
  // Una hora de reposo en 6 s. Los grumos de tierra caen a rapidez constante y tocan el fondo a los 30 min; lo disuelto y
  // la grasa solo tiemblan (agitación térmica), nunca bajan. Modelo cualitativo: los 30 min son ilustrativos, no un dato.
  const BAJA = 30, Y0 = [0.16, 0.4, 0.26, 0.52], FONDO = 0.86;
  const altura = (j, tt) => Math.min(FONDO, Y0[j] + (FONDO - Y0[j]) * tt / BAJA);
  const enFondo = (k, tt) => k === 'suspension' && tt >= BAJA;
  const vasoReposo = (k, tt) => {
    const S = SISTEMAS[k];
    const parts = k === 'suspension' ? Y0.map((y, j) => ({ e: 'grumo', n: 1, x: 0.14 + 0.72 * j / 3, y: altura(j, tt) }))
      : k === 'coloide' ? [{ e: 'grasa', n: 6 }] : [{ e: 'Na', n: 6 }, { e: 'Cl', n: 6 }];
    return lupa([{ titulo: `${S.texto}, ${f(tt, 0)} min quieto`, forma: 'vaso', nivel: 0.9, particulas: parts }],
      { separacion: 26, agita: enFondo(k, tt) ? undefined : tt / 10, agitaAmp: 2,
        alt: `Lupa (un modelo): ${S.texto.toLowerCase()} después de ${f(tt, 0)} min en reposo; ${k === 'suspension' ? (enFondo(k, tt) ? 'los grumos de tierra ya están en el fondo' : 'los grumos de tierra van bajando') : S.lee}.` });
  };
  const leeReposo = (k, tt) => (k === 'suspension' ? (enFondo(k, tt) ? 'los grumos ya están en el fondo' : 'los grumos van bajando al fondo') : SISTEMAS[k].lee);
  // La balanza de la Predice: 300 g del frasco con agua y 20 g de azúcar (la cuenta, aquí).
  const P1 = { frasco: 300, azucar: 20 };
  P1.total = P1.frasco + P1.azucar;

  // Ejemplos de la idea 1. Revisados aparte (verif/ejemplos.py): masas sumadas y tamaños pasados a nm.
  // Letras correctas de nivel 3: C, A, E, B, D.
  const EJEMPLOS_SD = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'La gelatina tibia', enunciado: 'Lo disperso en una gelatina tibia mide entre 10 y 100 nm. ¿Es una solución, un coloide o una suspensión?', datos: dat(D.tam),
      solucion: [{ texto: 'Entre 10 y 100 nm cae en el tramo de 1 a 1000 nm: es un coloide.' }], respuesta: ['Coloide'] });
    E.push({ nivel: 1, titulo: 'El agua de mar', enunciado: 'En el agua de mar, la sal está como iones sueltos de unos 0,3 nm. ¿Qué sistema disperso es?', datos: dat(D.tam),
      solucion: [{ texto: '0,3 nm es menos de 1 nm: son iones sueltos, y la mezcla es una solución.' }], respuesta: ['Solución'] });
    E.push({ nivel: 1, titulo: 'Arena en el balde', enunciado: 'En un balde con agua y arena recién agitada, los granos miden unos 0,2 mm. ¿Qué sistema disperso es?', datos: dat(D.tam, D.mmA, D.um),
      solucion: [{ texto: 'Paso a nanómetros: 0,2 mm son 200 µm, y cada µm son 1000 nm.', ecuacion: ['0,2 · 1000 · 1000 = 200 000 nm'] }, { texto: 'Es mucho más que 1000 nm: es una suspensión.' }], respuesta: ['Suspensión'] });
    E.push({ nivel: 1, titulo: 'La salmuera de aceitunas', enunciado: 'Una salmuera para aceitunas se prepara con sal y mucha agua. ¿Cuál es el soluto y cuál el solvente?', datos: dat(D.sto),
      solucion: [{ texto: 'La sal es lo que se disuelve: es el soluto. El agua la disuelve y está en más cantidad: es el solvente.' }], respuesta: ['Soluto: la sal; solvente: el agua'] });
    { const s = 30, a = 250;
      E.push({ nivel: 1, titulo: 'La masa de una salmuera', enunciado: `Disuelves ${s} g de sal en ${a} g de agua. ¿Cuánto pesa la solución?`, datos: dat(D.masa),
        solucion: [{ texto: 'La sal disuelta no se ve, pero sigue ahí: se suma.', ecuacion: [MSOL, ` = ${s} + ${a} = ${s + a} g`] }], respuesta: [`${s + a} g`] }); }
    { const tot = 150, sal = 6;
      E.push({ nivel: 2, titulo: 'El agua que se fue', enunciado: `Al evaporar toda el agua de ${tot} g de agua salada, en el plato quedan ${sal} g de sal. ¿Cuánta agua se evaporó?`, datos: dat(D.masa),
        solucion: [{ texto: 'La solución es la sal más el agua. Lo que se fue es el agua.', ecuacion: [MSTE, ` = ${tot} − ${sal} = ${tot - sal} g`] }, { texto: 'La sal se quedó en el plato: no se evapora con el agua.' }], respuesta: [`${tot - sal} g de agua`] }); }
    { const F = 180, A = 250, S = 35;
      E.push({ nivel: 2, titulo: 'El frasco en la balanza', enunciado: `Un frasco vacío pesa ${F} g; con agua, ${F + A} g. Le echas ${S} g de azúcar, lo tapas y agitas hasta que no se ve ningún grano. ¿Cuánto marca la balanza y cuánto pesa la solución?`, datos: dat(D.masa),
        figura: QS({ vista: 'balanza', lectura: `${F + A} g`, sobre: `${S} g`, contenido: 'agua' }),
        solucion: [{ texto: 'El azúcar disuelto sigue en el frasco y pesa.', ecuacion: [`${F + A} + ${S} = ${F + A + S} g`] }, { texto: 'Sin el frasco, la solución es el agua más el azúcar.', ecuacion: [MSOL, ` = ${A} + ${S} = ${A + S} g`] }],
        respuesta: [`${F + A + S} g en la balanza; la solución, ${A + S} g`] }); }
    E.push({ nivel: 2, titulo: 'Un haz de linterna', enunciado: 'Un haz de linterna cruza dos vasos: uno de agua con sal y otro de agua con unas gotas de leche. ¿En cuál se ve el camino de la luz, y por qué?', datos: dat(D.prop),
      solucion: [{ texto: 'En el agua con sal hay iones de menos de 1 nm: no desvían la luz, y el haz no se ve.' }, { texto: 'En la leche hay gotitas de grasa de 1 a 1000 nm: desvían la luz y el haz se ve como una franja. Es el efecto Tyndall de un coloide.' }],
      respuesta: ['En el de la leche: es un coloide'] });
    E.push({ nivel: 2, titulo: 'Filtrar el agua del río', enunciado: 'El agua turbia de un río, con tierra y algo de sal disuelta, pasa por un papel de filtro. ¿Qué se queda en el papel y qué pasa con el agua?', datos: dat(D.prop, D.prop2),
      solucion: [{ texto: 'La tierra está en granos de más de 1000 nm: es una suspensión, y el papel la retiene.' }, { texto: 'La sal está disuelta como iones de menos de 1 nm: pasa el papel junto con el agua.' }],
      respuesta: ['Queda la tierra; la sal pasa con el agua'] });
    E.push({ nivel: 2, titulo: 'Micras y nanómetros', enunciado: 'Las gotitas de una pintura miden unos 0,5 µm. ¿Qué sistema disperso es la pintura?', datos: dat(D.tam, D.um),
      solucion: [{ texto: 'Paso a nanómetros.', ecuacion: ['0,5 · 1000 = 500 nm'] }, { texto: '500 nm está entre 1 y 1000 nm: es un coloide.' }], respuesta: ['Coloide'] });
    {
      const al = alternativas('FVF', [{ v: 'VVF', por: 'cree que el soluto desaparece porque no se ve' }, { v: 'FFV', por: 'niega que el coloide desvíe la luz y deja pasar a la suspensión' },
        { v: 'FVV', por: 'cree que la suspensión atraviesa el filtro' }, { v: 'VFF', por: 'acepta que el soluto desaparece y niega la luz del coloide' }], 'C', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. En una solución, el soluto no se ve porque desaparece. II. Un coloide desvía un haz de luz que lo cruza. III. Una suspensión atraviesa el papel de filtro. ¿Cuál es la secuencia correcta?',
        datos: dat(D.prop, D.prop2), alternativas: al.alternativas,
        solucion: [{ texto: 'I es falsa: el soluto está repartido en iones o moléculas muy pequeñas, y sigue ahí. II es verdadera: es el efecto Tyndall. III es falsa: el filtro retiene los granos de una suspensión.' }, al.explica],
        respuesta: al.respuesta });
    }
    {
      const al = alternativas('Coloide', [{ v: 'Solución, porque pasa el filtro', por: 'mira solo el filtro, que también atraviesa un coloide' }, { v: 'Suspensión, porque es turbia', por: 'se guía por lo turbio, pero no se separa en reposo' },
        { v: 'Sustancia pura, porque se ve pareja', por: 'confunde lo parejo con una sola sustancia' }, { v: 'Suspensión, porque desvía la luz', por: 'le da a la suspensión lo que hace un coloide' }], 'A', x => x);
      E.push({ nivel: 3, titulo: 'La mezcla misteriosa', enunciado: 'Un líquido blanco y turbio no se separa en una semana, pasa entero por el papel de filtro y un haz de luz dibuja una franja al cruzarlo. ¿Qué es?',
        datos: dat(D.prop, D.prop2), alternativas: al.alternativas,
        solucion: [{ texto: 'No se separa y pasa el filtro: no es suspensión. Desvía la luz: no es solución. Las tres pruebas juntas dicen coloide.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const F = 200, A = 400, S = 50, tot = F + A + S;
      const al = alternativas(tot, [{ v: F + A, por: 'cree que la sal disuelta ya no pesa: {v}' }, { v: A + S, por: 'olvida el frasco: {v}' },
        { v: F + A + S / 2, por: 'cree que la sal se derrite y pierde la mitad: {v}' }, { v: 2 * F + A + S, por: 'suma el frasco dos veces: {v}' }], 'E', fg);
      E.push({ nivel: 3, titulo: 'El frasco sellado', enunciado: `Un frasco de vidrio de ${F} g tiene ${A} g de agua. Se le echan ${S} g de sal, se sella y se agita hasta que no queda ningún grano. ¿Cuánto pesa todo?`,
        datos: dat(D.masa), alternativas: al.alternativas,
        solucion: [{ texto: 'Nada sale del frasco sellado: la sal disuelta sigue ahí y pesa.', ecuacion: [`${F} + ${A} + ${S} = ${tot} g`] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Los tres dejan algo en el fondo', 'Solo el agua de río deja algo en el fondo', 'Solo el agua con sal queda transparente y sin sal', 'La leche se separa en agua y grasa', 'Ninguno cambia en una hora'];
      E.push({ nivel: 3, titulo: 'Tres vasos en reposo', enunciado: 'Un vaso de agua con sal, otro de leche y otro de agua de río recién agitada quedan una hora en reposo. ¿Qué es cierto después?',
        datos: dat(D.prop, D.prop2), alternativas: ops,
        solucion: [{ texto: 'Solo la suspensión se separa: los granos de tierra del agua de río bajan. La sal sigue disuelta y la grasa de la leche sigue repartida.' },
          { texto: ['La ', letra('A'), ' cree que todo se separa; la ', letra('C'), ' cree que la sal desaparece del agua; la ', letra('D'), ' le da a la leche lo de una suspensión, y la ', letra('E'), ' olvida que la tierra baja.'] }],
        respuesta: [letra('B'), ', solo el agua de río deja algo en el fondo'] });
    }
    {
      const msol = 520, ste = 480, sto = msol - ste, mitad = sto / 2;
      const al = alternativas(mitad, [{ v: sto, por: 'evapora toda la solución y no la mitad: {v}' }, { v: msol / 2, por: 'pesa la mitad de la solución, con su agua: {v}' },
        { v: ste / 2, por: 'pesa el agua de la mitad: {v}' }, { v: mitad / 2, por: 'parte la mitad dos veces: {v}' }], 'D', fg);
      E.push({ nivel: 3, titulo: 'El azúcar del plato', enunciado: `Se preparan ${msol} g de agua con azúcar usando ${ste} g de agua. Se toma la mitad de la solución, bien mezclada, y se evapora toda su agua. ¿Cuánto azúcar queda en el plato?`,
        datos: dat(D.masa), alternativas: al.alternativas,
        solucion: [{ texto: 'El azúcar de toda la solución es lo que no es agua.', ecuacion: [MSTO, ` = ${msol} − ${ste} = ${sto} g`] }, { texto: 'La mitad bien mezclada lleva la mitad del azúcar.', ecuacion: [`${sto} / 2 = ${mitad} g`] }, al.explica],
        respuesta: al.respuesta });
    }
    return E;
  })();

  const dispersos = {
    id: 'sistemas-dispersos',
    titulo: 'Solución, coloide o suspensión',
    pregunta: '¿Qué distingue una solución de un coloide y de una suspensión?',
    temas: ['Sistemas dispersos: soluciones, coloides y suspensiones'],
    pieza: 'quim-particulas',
    aprendizaje: 'Lo disperso se nombra por su tamaño: solución, coloide o suspensión. Solo la suspensión se separa en reposo. Lo disuelto sigue ahí y pesa.',
    actividad: 'Dejar en reposo tres mezclas y mirar cuál se separa.',
    // Lee: el sistema disperso, el nanómetro y el soluto. No dice nada de la masa (eso se predice) ni del filtro (Mira).
    lee: {
      tarjetas: [
        { titulo: 'Tres vasos en la mesa', texto: 'En la mesa hay tres vasos: agua con sal, leche y agua de un río después de la lluvia. Los tres son agua con algo repartido dentro. Una mezcla así se llama sistema disperso: el agua es el medio, y lo que está repartido, lo disperso.',
          pieza: 'quim-soluciones', dibujo: OBJ('vasos', 'Tres mezclas de todos los días') },
        { titulo: 'Tamaños muy pequeños', texto: 'Lo disperso puede ser tan pequeño como una molécula o tan grande como un grano de arena fina. Para medirlo se usa el nanómetro, nm: en un micrómetro, µm, caben mil nanómetros, y en un milímetro, un millón.',
          ecuacion: ['1 µm = 1000 nm'] },
        { titulo: 'Soluto y solvente', texto: 'Cuando lo disperso son moléculas o iones sueltos, como el azúcar en el agua, la mezcla se llama solución. Lo que se disuelve es el soluto; lo que lo disuelve, casi siempre el agua, es el solvente.' },
        { titulo: 'Qué mirar', texto: 'En el juego, un vaso se queda quieto una hora: el reloj t cuenta los minutos, y la hora entera pasa en pocos segundos. Elige cada mezcla y mira si lo disperso baja al fondo o sigue repartido.' },
      ],
    },
    ejemplos: EJEMPLOS_SD,
    juega: {
      consigna: 'El vaso queda en reposo; t cuenta los minutos, y una hora pasa en segundos. Elige la mezcla y mira qué hace lo repartido.',
      mision: { texto: 'Encuentra la mezcla en que lo disperso termina en el fondo.', logrado: v => enFondo(v.k, v.t),
        bien: 'Listo: los grumos de tierra cayeron al fondo. Son grandes, y por eso se separan.' },
      voz: 'Mira el tamaño de lo que está repartido.',
      leyenda: [{ s: 'Na⁺ y Cl⁻', t: 'iones de la sal, sueltos' }, { s: 'grupito de tres', t: 'gotita de grasa de la leche' }, { s: 'grumo', t: 'granito de tierra del río' }, { s: 't', t: 'minutos en reposo' }],
      controles: [
        { id: 'k', etiqueta: 'Mezcla', opciones: Object.keys(SISTEMAS).map(x => ({ valor: x, texto: SISTEMAS[x].texto })) },
        { id: 't', etiqueta: 't', min: 0, max: 60, paso: 5, inicio: 0, unidad: 'min', decimales: 0, auto: { velocidad: 10 } },
      ],
      dibujo: v => vasoReposo(v.k, v.t),
      lectura: v => [`${f(v.t, 0)} min en reposo: ${leeReposo(v.k, v.t)}`],
      minimo: 3,
    },
    predice: {
      pregunta: `Un frasco tapado con agua marca ${P1.frasco} g en una balanza. Le echas ${P1.azucar} g de azúcar, lo tapas y agitas hasta que no se ve ningún grano. ¿Cuánto marca la balanza ahora?`,
      datos: [`Frasco tapado con agua: ${P1.frasco} g`, `Azúcar que se echa: ${P1.azucar} g`],
      voz: 'Piensa en dónde está el azúcar que ya no ves.',
      opciones: [
        { id: 'c', texto: `${P1.total} g: el azúcar sigue ahí, repartido`, correcta: true },
        { id: 'no-pesa', texto: `${P1.frasco} g: lo disuelto ya no pesa`, error: 'SO3', siFuera: `Es cierto que el azúcar ya no se ve. Pero sigue dentro del frasco, repartido en moléculas sueltas, y cada una pesa: la balanza sube los ${P1.azucar} g.` },
        { id: 'derrite', texto: `Menos de ${P1.total} g: el azúcar se derrite y pesa menos`, error: 'SO1', siFuera: 'Bien que algo le pasa al azúcar. Pero no se derrite: sus moléculas se separan y se reparten en el agua, y no pierden masa.' },
        { id: 'nueva', texto: 'No se sabe: ahora es otra sustancia', error: 'NUEV', siFuera: 'Es cierto que la mezcla se ve pareja, como una sola cosa. Pero es agua con azúcar repartido, no una sustancia nueva, y su masa es la suma de las dos.' },
      ],
      dibujo: QS({ vista: 'balanza', lectura: `${P1.frasco} g`, sobre: `${P1.azucar} g`, contenido: 'agua' }),
      revelar: QS({ vista: 'balanza', lectura: `${P1.total} g`, contenido: 'disuelto', rotulo: 'Con el azúcar disuelto' }),
      coincide: `Coincide: el azúcar disuelto sigue en el frasco y pesa sus ${P1.azucar} g.`,
      noCoincide: `La balanza marca ${P1.total} g: el azúcar no se ve, pero sigue dentro y pesa.`,
    },
    mira: {
      haz: ['Mira la leche con la lupa', 'Mira el agua del río', 'Déjalos quietos una hora', 'Pesa el azúcar disuelto'],
      datos: lupa([
        { titulo: 'Agua con sal', forma: 'vaso', nivel: 0.9, particulas: [{ e: 'Na', n: 5, desde: 1 }, { e: 'Cl', n: 5, desde: 1 }], rotulo: '< 1 nm' },
        { titulo: 'Leche', forma: 'vaso', nivel: 0.9, particulas: [{ e: 'grasa', n: 4, desde: 2 }], rotulo: '1–1000 nm' },
        { titulo: 'Agua de río', forma: 'vaso', nivel: 0.9, particulas: [{ e: 'grumo', n: 1, x: 0.3, y: 0.3, desde: 3, hasta: 3 }, { e: 'grumo', n: 1, x: 0.7, y: 0.45, desde: 3, hasta: 3 },
          { e: 'grumo', n: 1, x: 0.3, y: 0.86, desde: 4 }, { e: 'grumo', n: 1, x: 0.7, y: 0.86, desde: 4 }], rotulo: '> 1000 nm' },
      ], { separacion: 26, alt: 'Lupa (un modelo): agua con sal, con sus iones sueltos; leche, con gotitas de grasa; y agua de río, con grumos de tierra que en reposo bajan al fondo.' }).datos,
      voz: 'Comparemos los tres vasos, de izquierda a derecha.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el agua con sal, la sal está como iones sueltos, de menos de 1 nm, repartidos entre las moléculas de agua. No se ven. Es una solución.' },
        { estado: { corte: 2 }, texto: 'En la leche, lo disperso son gotitas de grasa de 1 a 1000 nm. No se separan en reposo, pero desvían un haz de luz que las cruza: es el efecto Tyndall. Es un coloide.' },
        { estado: { corte: 3 }, texto: 'En el agua del río, los granos de tierra miden más de 1000 nm. Recién agitada, el agua se ve turbia: es una suspensión.' },
        { estado: { corte: 4 }, texto: 'En reposo, solo la suspensión se separa: sus granos bajan al fondo. Un papel de filtro también los retiene; la solución y el coloide lo atraviesan.' },
        { estado: { corte: 4 }, texto: `Lo disuelto no desaparece. En el frasco tapado, la balanza marca ${P1.total} g: los ${P1.frasco} g de antes más los ${P1.azucar} g del azúcar. La masa de la solución es soluto más solvente.`,
          ecuacion: [MSOL, ' = ', MSTO, ' + ', MSTE] },
      ],
    },
    regla: {
      texto: 'Lo disperso se nombra por su tamaño. En una solución son moléculas o iones sueltos, de menos de 1 nm; en un coloide, grupitos de 1 a 1000 nm que no se separan y desvían la luz; en una suspensión, granos mayores que se separan en reposo. Lo disuelto sigue ahí y pesa.',
      ecuacion: [MSOL, ' = ', MSTO, ' + ', MSTE],
      condicion: 'nada entra ni sale del recipiente: entonces la masa de la solución es la del soluto más la del solvente, se vea o no el soluto.',
      voz: 'Que no se vea no quiere decir que no esté.',
      dibujo: QS({ vista: 'balanza', lectura: `${P1.total} g`, contenido: 'disuelto', rotulo: 'Frasco con agua y azúcar disuelto' }),
    },
    mundo: {
      hecho: 'La sangre en reposo dice si hay una inflamación',
      parrafos: [
        'La sangre es un sistema disperso con tres partes a la vez: en su plasma hay sales y glucosa disueltas, proteínas que forman un coloide y glóbulos rojos de unos 7 µm. Si un tubo de sangre se deja quieto, los glóbulos rojos bajan poco a poco y arriba queda plasma claro.',
        'Esa bajada se mide en milímetros por hora y se llama velocidad de sedimentación, VSG. En un adulto sano menor de 50 años suele ser menor de 15 a 20 mm por hora. En una inflamación, los glóbulos rojos se pegan unos con otros en pilas, y la VSG sube.',
      ],
      pregunta: {
        texto: '¿Por qué bajan más rápido los glóbulos rojos cuando se pegan en pilas?',
        opciones: [
          { id: 'c', texto: 'Cada pila es un grumo más grande, y lo grande se separa antes', correcta: true },
          { id: 'disuelve', texto: 'Al pegarse se disuelven en el plasma, como el azúcar', error: 'QM-DISPERSO', siFuera: 'Bien que piensas en el tamaño de lo disperso. Pero pegarse los hace más grandes, no más chicos: lo disuelto mide menos de 1 nm y nunca baja.' },
          { id: 'livianos', texto: 'Al pegarse pesan menos y por eso caen', error: 'QM-PESO', siFuera: 'Es cierto que algo cambia al pegarse. Pero una pila de glóbulos pesa más que uno solo, no menos: es un grumo mayor, y por eso se separa antes.' },
        ],
        porque: 'El tamaño de lo disperso decide si se separa y cuán rápido: una pila de glóbulos rojos es un grumo mayor que un glóbulo suelto, así que baja más rápido en el tubo.',
      },
      fuente: 'MedlinePlus, «Erythrocyte sedimentation rate (ESR)»: método de Westergren y valores de adultos.',
    },
    resuelve: { generar: s => resolverDesde(['clasificar', 'masa-solucion', 'propiedades'], s) },
    ahoraTu: { voz: 'Mira el tamaño, o lo que se separa y lo que pasa el filtro.', generar: s => desdeGenerador(['clasificar', 'masa-solucion', 'propiedades'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 2: la curva de solubilidad (otra Predice: agitar no hace caber más) ----------
  // Objeto: el vaso con sal en el fondo (quim-soluciones). Juego: la curva del KNO₃ (y la de la sal común, punteada) con el
  // punto (temperatura, masa echada en 100 g de agua). Cambia: T y la masa · Permanece: 100 g de agua · Debe verse: de qué
  // lado de la curva queda el punto. Se reserva: agitar (la Predice) y otra masa de agua (Mira). Errores: QM-AGITAR,
  // SO1, SO13 (saturada = concentrada), QM-SOLUB, QM-POR-CIEN, QM-ENFRIAR.
  const S = (sal, T) => MS.solubilidad(sal, T);
  const TABLA_T = [0, 10, 20, 30, 40, 50, 60, 70, 80];
  const curvaDe = sal => TABLA_T.map(T => [T, S(sal, T)]);
  const fs1 = x => f(x, 1);
  const dS = (sal, Ts) => `Solubilidad del ${sal === 'NaCl' ? 'NaCl' : 'KNO₃'}, g en 100 g de agua: ${Ts.map(T => `${T} °C, ${fs1(S(sal, T))}`).join('; ')}`;
  const ejesSol = (extra = {}) => Object.assign({
    x: { min: 0, max: 80, paso: 10, cada: 2, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' },
    y: { min: 0, max: 180, paso: 30, nombre: 'm', unidad: 'g en 100 g de agua', decimales: 0 },
    curvas: [{ puntos: curvaDe('KNO3'), rotulo: 'KNO₃', en: [72, 150] }, { puntos: curvaDe('NaCl'), discontinua: true, rotulo: 'NaCl', en: [70, 52] }],
    alt: 'Curvas de solubilidad en 100 g de agua: la del nitrato de potasio sube mucho con la temperatura (de 13,3 g a 0 °C a 169 g a 80 °C); la de la sal común casi no cambia (de 35,7 a 38,4 g).',
  }, extra);
  const ejesBarrido = v => {
    const s = S('KNO3', v.T), sobra = v.m > s;
    return ejesSol({
      // Solo la curva del KNO₃: la del NaCl, también punteada, la cruzaba a 20 °C justo bajo el punto hueco (lector, 3 dic).
      curvas: [ejesSol().curvas[0], ...(sobra ? [{ puntos: [[v.T, s], [v.T, v.m]], discontinua: true }] : [])],
      puntos: [{ x: v.T, y: v.m, rotulo: `${f(v.m, 0)} g`, guias: true }, { x: v.T, y: s, abierto: true }],
      alt: `Curvas de solubilidad; a ${f(v.T, 0)} °C caben ${fs1(s)} g de KNO₃ en 100 g de agua y se echaron ${f(v.m, 0)} g${sobra ? `: sobran ${fs1(v.m - s)} g` : ''}.`,
    });
  };
  const P2 = { T: 20, agua: 100, sal: 50, cabe: S('NaCl', 20) };
  P2.sobra = P2.sal - P2.cabe;
  const MISION2 = 80;

  // Ejemplos de la idea 2. Revisados aparte (verif/ejemplos.py) con la tabla del CRC escrita allí.
  // Letras correctas de nivel 3: D, C, A, E, B.
  const EJEMPLOS_CS = (() => {
    const E = [], s = S;
    E.push({ nivel: 1, titulo: 'Cuánto cabe a 40 °C', enunciado: '¿Cuántos gramos de KNO₃ se disuelven como máximo en 100 g de agua a 40 °C?', datos: dat(D.S, dS('KNO3', [20, 40, 60])),
      solucion: [{ texto: 'Leo la fila de 40 °C: la tabla ya está dada para 100 g de agua.' }], respuesta: [`${fs1(s('KNO3', 40))} g`] });
    E.push({ nivel: 1, titulo: '¿Le cabe más?', enunciado: 'Un vaso tiene 25 g de KNO₃ disueltos en 100 g de agua a 20 °C. ¿Está saturado o le cabe más?', datos: dat(D.S, D.sat, dS('KNO3', [20, 40])),
      solucion: [{ texto: `A 20 °C caben ${fs1(s('KNO3', 20))} g; tiene 25 g.`, ecuacion: [`25 < ${fs1(s('KNO3', 20))}`] }, { texto: `Le caben ${fs1(s('KNO3', 20) - 25)} g más: está insaturada.` }], respuesta: ['Insaturada: le cabe más'] });
    E.push({ nivel: 1, titulo: 'Sal en el fondo', enunciado: 'Echas 45 g de sal común (NaCl) en 100 g de agua a 60 °C y agitas hasta que nada cambia. ¿Cuánta sal queda sin disolver?', datos: dat(D.S, dS('NaCl', [20, 60])),
      solucion: [{ texto: `A 60 °C caben ${fs1(s('NaCl', 60))} g; el resto queda en el fondo.`, ecuacion: [`45 − ${fs1(s('NaCl', 60))} = ${fs1(45 - s('NaCl', 60))} g`] }], respuesta: [`${fs1(45 - s('NaCl', 60))} g`] });
    E.push({ nivel: 1, titulo: 'Con 200 g de agua', enunciado: '¿Cuántos gramos de KNO₃ se disuelven como máximo en 200 g de agua a 30 °C?', datos: dat(D.S, dS('KNO3', [30])),
      solucion: [{ texto: 'La tabla es por 100 g de agua: con el doble de agua cabe el doble.', ecuacion: [`2 · ${fs1(s('KNO3', 30))} = ${fs1(2 * s('KNO3', 30))} g`] }], respuesta: [`${fs1(2 * s('KNO3', 30))} g`] });
    E.push({ nivel: 1, titulo: 'Calentar un poco', enunciado: 'Hay 60 g de KNO₃ en 100 g de agua a 30 °C, con sólido en el fondo. Se calienta a 40 °C. ¿Se disuelve todo?', datos: dat(D.S, dS('KNO3', [30, 40])),
      solucion: [{ texto: `A 40 °C caben ${fs1(s('KNO3', 40))} g, más que los 60 g echados: se disuelve todo.`, ecuacion: [`60 < ${fs1(s('KNO3', 40))}`] }], respuesta: ['Sí: a 40 °C se disuelve todo'] });
    { const x = s('KNO3', 50) - s('KNO3', 20);
      E.push({ nivel: 2, titulo: 'Enfriar una saturada', enunciado: 'Una solución con 100 g de agua está saturada de KNO₃ a 50 °C. Se enfría hasta 20 °C. ¿Cuánto KNO₃ se separa como sólido?', datos: dat(D.S, D.sat, dS('KNO3', [20, 50])),
        figura: { pieza: 'ejes', datos: ejesSol({ puntos: [{ x: 50, y: s('KNO3', 50), rotulo: 'saturada', guias: true }, { x: 20, y: s('KNO3', 50), abierto: true }] }), estado: {} },
        solucion: [{ texto: `A 50 °C tenía ${fs1(s('KNO3', 50))} g disueltos; a 20 °C solo caben ${fs1(s('KNO3', 20))} g.` }, { texto: 'Lo que ya no cabe sale como sólido.', ecuacion: [`${fs1(s('KNO3', 50))} − ${fs1(s('KNO3', 20))} = ${fs1(x)} g`] }],
        respuesta: [`${fs1(x)} g de KNO₃`] }); }
    E.push({ nivel: 2, titulo: 'En 50 g de agua', enunciado: '¿Cuántos gramos de KNO₃ se disuelven como máximo en 50 g de agua a 60 °C?', datos: dat(D.S, dS('KNO3', [60])),
      solucion: [{ texto: 'La tabla es por 100 g de agua; con la mitad de agua cabe la mitad.', ecuacion: [`${fs1(s('KNO3', 60))} · 50 / 100 = ${fs1(s('KNO3', 60) / 2)} g`] }], respuesta: [`${fs1(s('KNO3', 60) / 2)} g`] });
    E.push({ nivel: 2, titulo: 'Agitar una hora', enunciado: 'Un vaso con 100 g de agua y 40 g de sal común está a 20 °C, con sal en el fondo. Lo agitas una hora sin calentar. ¿Cuánta sal queda en el fondo?', datos: dat(D.S, dS('NaCl', [20, 60])),
      solucion: [{ texto: 'Agitar solo apura la disolución: no cambia el máximo a 20 °C.' }, { texto: 'Queda lo que pasa de ese máximo.', ecuacion: [`40 − ${fs1(s('NaCl', 20))} = ${fs1(40 - s('NaCl', 20))} g`] }], respuesta: [`${fs1(40 - s('NaCl', 20))} g`] });
    E.push({ nivel: 2, titulo: 'Qué temperatura basta', enunciado: '¿Cuál es la menor temperatura de la tabla a la que 70 g de KNO₃ se disuelven por completo en 100 g de agua?', datos: dat(D.S, dS('KNO3', [30, 40, 50, 60])),
      solucion: [{ texto: `A 40 °C caben ${fs1(s('KNO3', 40))} g: no alcanza para 70 g.` }, { texto: `A 50 °C caben ${fs1(s('KNO3', 50))} g: ya alcanza.` }], respuesta: ['50 °C'] });
    { const xk = s('KNO3', 80) - s('KNO3', 20), xn = s('NaCl', 80) - s('NaCl', 20);
      E.push({ nivel: 2, titulo: 'KNO₃ o sal común', enunciado: 'Dos vasos con 100 g de agua están saturados a 80 °C: uno de KNO₃ y otro de sal común. Se enfrían a 20 °C. ¿Cuánto sólido aparece en cada uno?', datos: dat(D.S, dS('KNO3', [20, 80]), dS('NaCl', [20, 80])),
        solucion: [{ texto: 'KNO₃: su curva baja mucho.', ecuacion: [`${fs1(s('KNO3', 80))} − ${fs1(s('KNO3', 20))} = ${fs1(xk)} g`] }, { texto: 'Sal común: su curva casi no baja.', ecuacion: [`${fs1(s('NaCl', 80))} − ${fs1(s('NaCl', 20))} = ${fs1(xn)} g`] }],
        respuesta: [`KNO₃: ${fs1(xk)} g; sal común: ${fs1(xn)} g`] }); }
    { const a = 250, x = (s('KNO3', 60) - s('KNO3', 30)) * a / 100;
      const al = alternativas(x, [{ v: s('KNO3', 60) - s('KNO3', 30), por: 'resta bien la tabla, pero no la lleva a 250 g de agua: {v}' }, { v: s('KNO3', 30) * a / 100, por: 'da lo que sigue disuelto a 30 °C: {v}' },
        { v: s('KNO3', 60) * a / 100, por: 'cree que al enfriar sale todo: {v}' }, { v: (s('KNO3', 60) + s('KNO3', 30)) * a / 100, por: 'suma las dos lecturas: {v}' }], 'D', x2 => `${f(x2, 1)} g`);
      E.push({ nivel: 3, titulo: 'Enfriar con 250 g de agua', enunciado: 'Una solución con 250 g de agua está saturada de KNO₃ a 60 °C y se enfría hasta 30 °C sin perder agua. ¿Cuánto KNO₃ cristaliza?', datos: dat(D.S, D.sat, dS('KNO3', [30, 60])),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Por cada 100 g de agua se separa la diferencia de la tabla; aquí hay 2,5 veces esa agua.', ecuacion: [`(${fs1(s('KNO3', 60))} − ${fs1(s('KNO3', 30))}) · 2,5 = ${f(x, 1)} g`] }, al.explica], respuesta: al.respuesta }); }
    { const cabe = s('KNO3', 20), x = 60 - cabe;
      const al = alternativas(x, [{ v: '0 g', por: 'olvida los 100 g de agua evaporada' }, { v: 60, por: 'cree que sale todo: {v}' },
        { v: cabe, por: 'da lo disuelto: {v}' }, { v: 2 * cabe, por: 'da lo que cabe en 200 g: {v}' }], 'C', fg);
      E.push({ nivel: 3, titulo: 'Evaporar y enfriar', enunciado: 'Una solución tiene 60 g de KNO₃ en 200 g de agua a 60 °C. Se evaporan 100 g de agua y después se enfría a 20 °C. ¿Cuánto KNO₃ cristaliza?', datos: dat(D.S, dS('KNO3', [20, 60])),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Después de evaporar quedan 100 g de agua. A 20 °C, en ellos caben 31,6 g; el resto se separa.', ecuacion: [`60 − ${fs1(cabe)} = ${fs1(x)} g`] }, al.explica], respuesta: al.respuesta }); }
    { const cabe = s('KNO3', 40) * 150 / 100, falta = cabe - 90;
      const ops = [`Insaturada: le caben ${f(falta, 2)} g más`, 'Saturada: 90 g es mucho soluto', `Sobran ${fs1(90 - s('KNO3', 40))} g sin disolver`, `Saturada: tiene justo ${f(cabe, 2)} g`, `Sobran ${f(falta, 2)} g sin disolver`];
      E.push({ nivel: 3, titulo: '¿Saturada o no?', enunciado: 'Hay 90 g de KNO₃ disueltos en 150 g de agua a 40 °C. ¿Cómo está la solución?', datos: dat(D.S, D.sat, dS('KNO3', [40])), alternativas: ops,
        solucion: [{ texto: 'Con 150 g de agua cabe 1,5 veces lo de la tabla.', ecuacion: [`${fs1(s('KNO3', 40))} · 1,5 = ${f(cabe, 2)} g`] }, { texto: `Tiene 90 g: le faltan ${f(falta, 2)} g para saturarse.` },
          { texto: ['La ', letra('B'), ' confunde mucho soluto con saturada; la ', letra('C'), ` compara con 100 g de agua y da ${fs1(90 - s('KNO3', 40))} g; la `, letra('D'), ' da lo que cabe como si ya estuviera, y la ', letra('E'), ' resta al revés.'] }],
        respuesta: [letra('A'), `, insaturada: le caben ${f(falta, 2)} g más`] }); }
    { const x = s('KNO3', 70) - s('KNO3', 30);
      const al = alternativas(x, [{ v: s('KNO3', 70), por: 'da todo lo que cabe a 70 °C, sin restar lo que ya tenía: {v}' }, { v: s('KNO3', 30), por: 'da lo que ya tenía: {v}' },
        { v: '0 g', por: 'cree que una solución saturada ya no acepta nada, a ninguna temperatura' }, { v: s('KNO3', 70) + s('KNO3', 30), por: 'suma las dos lecturas: {v}' }], 'E', fg);
      E.push({ nivel: 3, titulo: 'Calentar una saturada', enunciado: 'Una solución con 100 g de agua está saturada de KNO₃ a 30 °C. Se calienta a 70 °C. ¿Cuánto KNO₃ más se puede disolver?', datos: dat(D.S, D.sat, dS('KNO3', [30, 70])),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Saturada a 30 °C no quiere decir saturada siempre: al calentar, el máximo sube.', ecuacion: [`${fs1(s('KNO3', 70))} − ${fs1(s('KNO3', 30))} = ${fs1(x)} g`] }, al.explica], respuesta: al.respuesta }); }
    { const m = s('KNO3', 40) * 2.5, a = 100 * m / s('KNO3', 40);
      const al = alternativas(a, [{ v: m - s('KNO3', 40), por: 'resta en vez de usar la proporción: {v}' }, { v: 100 * s('KNO3', 40) / m, por: 'arma la proporción al revés: {v}' },
        { v: m, por: 'da la masa de KNO₃ como si fuera el agua: {v}' }, { v: m + s('KNO3', 40), por: 'suma las dos masas: {v}' }], 'B', x2 => `${f(x2, 2)} g`);
      E.push({ nivel: 3, titulo: '¿Cuánta agua había?', enunciado: `A 40 °C, un recipiente de agua disuelve como máximo ${f(m, 2)} g de KNO₃. ¿Cuánta agua tiene?`, datos: dat(D.S, dS('KNO3', [40])),
        alternativas: al.alternativas,
        solucion: [{ texto: `En 100 g de agua caben ${fs1(s('KNO3', 40))} g; para ${f(m, 2)} g hace falta más agua, en la misma proporción.`, ecuacion: [`100 · ${f(m, 2)} / ${fs1(s('KNO3', 40))} = ${f(a, 2)} g`] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const solubilidad = {
    id: 'curva-solubilidad',
    titulo: 'Cuánto cabe en el agua',
    pregunta: '¿Cuánto soluto se puede disolver en el agua, y qué lo cambia?',
    temas: ['Solubilidad y curvas de solubilidad'],
    pieza: 'ejes',
    aprendizaje: 'La solubilidad es lo máximo que se disuelve en 100 g de agua a cada temperatura; lo que pasa de ahí queda sólido.',
    actividad: 'Mover la temperatura y la masa, y ver de qué lado de la curva queda.',
    // Lee: la solubilidad, la gráfica y los nombres. No dice nada de agitar (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Un vaso que ya no acepta', texto: 'Si echas cucharadas de sal a un vaso de agua y revuelves, llega un momento en que ya no se disuelve: los granos se quedan en el fondo. Esa cantidad máxima, para 100 g de agua, se llama solubilidad, S.',
          pieza: 'quim-soluciones', dibujo: OBJ('saturado', 'Sal que ya no se disuelve') },
        { titulo: 'Cómo se lee la curva', texto: 'La solubilidad cambia con la temperatura, T. La gráfica pone T en el eje horizontal y, en el vertical, los gramos que caben en 100 g de agua. Cada sustancia tiene su curva: aquí, la del nitrato de potasio, KNO₃, un fertilizante, y la de la sal común.' },
        { titulo: 'Tres maneras de estar', texto: 'Una solución con menos soluto del que cabe está insaturada; con justo lo que cabe, saturada. Si se echa más, lo de más queda sólido en el fondo.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el punto lleno es la masa de KNO₃ que echas en 100 g de agua, y el hueco, lo que cabe a esa temperatura. Mira de qué lado de la curva queda el punto.' },
      ],
    },
    ejemplos: EJEMPLOS_CS,
    juega: {
      consigna: 'Echas KNO₃ en 100 g de agua y eliges la temperatura. La curva marca lo que cabe; la raya entre los puntos, lo que sobra.',
      mision: { texto: `Con ${MISION2} g de KNO₃, busca la temperatura más baja a la que se disuelve todo.`, logrado: v => v.m === MISION2 && v.T >= 10 && S('KNO3', v.T) >= MISION2 && S('KNO3', v.T - 10) < MISION2,
        bien: `Listo: a esa temperatura los ${MISION2} g caben; diez grados menos, ya sobraría sólido.` },
      voz: 'Bajo la curva cabe más; encima, sobra.',
      leyenda: [{ s: T_, t: 'temperatura del agua, en °C' }, { s: 'm', t: 'masa de KNO₃ echada, en g' }, { s: 'curva', t: 'lo máximo que cabe' }, { s: 'punto hueco', t: 'lo que cabe a esa temperatura' }, { s: 'raya entre los puntos', t: 'lo que sobra, sin disolver' }],
      controles: [
        { id: 'T', etiqueta: 'T', color: 'c-h', min: 0, max: 80, paso: 10, inicio: 20, unidad: '°C', decimales: 0 },
        { id: 'm', etiqueta: 'm', min: 10, max: 170, paso: 10, inicio: 60, unidad: 'g', decimales: 0 },
      ],
      dibujo: v => ({ datos: ejesBarrido(v), estado: {} }),
      lectura: v => { const s = S('KNO3', v.T); return v.m <= s ? [gC(f(v.T, 0)), `: caben ${fs1(s)} g; los ${f(v.m, 0)} g se disuelven`] : [gC(f(v.T, 0)), `: caben ${fs1(s)} g; sobran ${fs1(v.m - s)} g`]; },
      minimo: 3,
      arrastres: [{ id: 'punto', etiqueta: 'punto (temperatura, masa echada)',
        donde: v => { const g = EJ(ejesSol()); return { x: g.X(v.T), y: g.Y(v.m) }; },
        mover: pt => { const q = xyEn(ejesSol(), pt); return { T: q.x, m: q.y }; } }],
    },
    predice: {
      pregunta: `Un vaso tiene ${P2.agua} g de agua a ${P2.T} °C y ${P2.sal} g de sal común. Ya no cambia nada: hay sal en el fondo. Lo agitas 10 minutos más, sin calentar. ¿Qué pasa con la sal del fondo?`,
      datos: [`A ${P2.T} °C, en ${P2.agua} g de agua caben como máximo ${f(P2.cabe, 0)} g de sal común`, `En el vaso: ${P2.agua} g de agua y ${P2.sal} g de sal`],
      voz: 'Piensa en si agitar cambia cuánto cabe o solo lo rápido.',
      opciones: [
        { id: 'c', texto: `Siguen unos ${f(P2.sobra, 0)} g sin disolver`, correcta: true },
        { id: 'toda', texto: 'Se disuelve toda, si agitas el tiempo suficiente', error: 'QM-AGITAR', siFuera: `Es cierto que agitar ayuda a disolver más rápido. Pero el agua ya tiene lo máximo que cabe a ${P2.T} °C: los ${f(P2.sobra, 0)} g de más no tienen dónde ir, agites lo que agites.` },
        { id: 'poco', texto: 'Se disuelve un poco más: agitar sube el máximo', error: 'QM-AGITAR', siFuera: `Bien que piensas en el máximo. Pero el máximo depende de la temperatura, no de agitar: a ${P2.T} °C siguen cabiendo ${f(P2.cabe, 0)} g.` },
        { id: 'derrite', texto: 'Se derrite y pasa a líquido', error: 'SO1', siFuera: 'Bien que algo podría cambiar al moverla. Pero disolver no es derretir, y la sal no se funde a temperatura ambiente: sus granos siguen sólidos.' },
      ],
      dibujo: OBJ('saturado', `${P2.agua} g de agua y ${P2.sal} g de sal, a ${P2.T} °C`),
      revelar: OBJ('saturado', `Después de agitar: siguen ${f(P2.sobra, 0)} g en el fondo`),
      coincide: `Coincide: a ${P2.T} °C caben ${f(P2.cabe, 0)} g; los otros ${f(P2.sobra, 0)} g siguen en el fondo, aunque se agite.`,
      noCoincide: `Agitar solo apura: a ${P2.T} °C caben ${f(P2.cabe, 0)} g, y los ${f(P2.sobra, 0)} g que sobran siguen en el fondo.`,
    },
    mira: {
      haz: ['Agítalo con la cuchara', 'Calienta el vaso con KNO₃', 'Enfríalo a 20 °C', 'Cambia los gramos de agua'],
      datos: ejesSol({
        puntos: [{ x: 20, y: P2.sal, rotulo: `${P2.sal} g`, guias: true, desde: 1 }, { x: 20, y: P2.cabe, abierto: true, desde: 1 },
          { x: 60, y: S('KNO3', 60), rotulo: 'saturada', desde: 3 }, { x: 20, y: S('KNO3', 20), desde: 4 }],
        curvas: [...ejesSol().curvas, { puntos: [[20, S('KNO3', 20)], [20, S('KNO3', 60)]], discontinua: true, desde: 4 }],
      }),
      voz: 'Comparemos lo echado con la curva, en cada temperatura.',
      pasos: [
        { estado: { corte: 1 }, texto: `Lo que echas se compara con la curva. A ${P2.T} °C, la sal común llega a ${f(P2.cabe, 0)} g por cada 100 g de agua: de ${P2.sal} g, ${f(P2.sobra, 0)} g quedan sin disolver.`,
          ecuacion: [`${P2.sal} − ${f(P2.cabe, 0)} = ${f(P2.sobra, 0)} g`] },
        { estado: { corte: 2 }, texto: 'Agitar o moler hace que se disuelva más rápido, pero no cambia el máximo: el punto de la curva no se mueve. La solución ya está saturada.' },
        { estado: { corte: 3 }, texto: `Lo que sí cambia el máximo es la temperatura. El KNO₃ pasa de ${fs1(S('KNO3', 20))} g a 20 °C a ${f(S('KNO3', 60), 0)} g a 60 °C; la sal común casi no cambia.` },
        { estado: { corte: 4 }, texto: 'Si una solución saturada de KNO₃ a 60 °C se enfría a 20 °C, lo que ya no cabe se separa como sólido: cristaliza.',
          ecuacion: [`${f(S('KNO3', 60), 0)} − ${fs1(S('KNO3', 20))} = ${fs1(S('KNO3', 60) - S('KNO3', 20))} g`] },
        { estado: { corte: 4 }, texto: 'La tabla es por 100 g de agua. Con 200 g de agua cabe el doble; con 50 g, la mitad.', ecuacion: ['máximo = S · ', MSTE, ' / 100'] },
      ],
    },
    regla: {
      texto: 'La solubilidad S es la masa máxima que se disuelve en 100 g de agua a una temperatura. Lo que se eche por encima queda sólido, por más que se agite; al enfriar, se separa lo que ya no cabe. Con otra masa de agua, cabe en proporción.',
      ecuacion: ['máximo = S · ', MSTE, ' / 100'],
      condicion: 'S está dada en gramos por 100 g de agua a esa temperatura, y el agua no cambia; agitar o moler solo hace que se llegue antes al máximo.',
      voz: 'Agitar apura, pero no hace caber más.',
      dibujo: { pieza: 'ejes', datos: ejesSol({ puntos: [{ x: 60, y: S('KNO3', 60), rotulo: 'saturada', guias: true }, { x: 20, y: S('KNO3', 20), guias: true }],
        curvas: [...ejesSol().curvas, { puntos: [[20, S('KNO3', 20)], [20, S('KNO3', 60)]], discontinua: true, rotulo: 'se separa', en: [22, 74] }],
        alt: 'Curvas de solubilidad: una solución saturada de KNO₃ a 60 °C, con 110 g en 100 g de agua; al enfriarla a 20 °C, la curva baja a 31,6 g y la raya punteada marca lo que se separa.' }), estado: {} },
    },
    mundo: (() => {
      const glu = 31, agua = 17, sg = 90, cabe = sg * agua / 100;
      return {
        hecho: 'La miel se azucara y vuelve con agua tibia',
        parrafos: [
          [`La miel es una solución muy cargada: de cada 100 g, unos ${glu} g son glucosa y solo unos ${agua} g son agua. A 20 °C, en 100 g de agua caben unos ${sg} g de glucosa; en ${agua} g, caben:`,
            { linea: [`${sg} · ${agua} / 100`, ig(cabe, f(cabe, 1)), `${f(cabe, 1)} g de glucosa`] },
            `La miel tiene unos ${glu} g, el doble, y aun así sale líquida del panal: está sobresaturada.`],
          'Una solución sobresaturada tiene disuelto más de lo que le cabe a esa temperatura. No es estable: con las semanas, o con un grano que le cae, lo que sobra se separa como cristales, y así la miel se azucara.',
          'Si el frasco se pone en agua tibia, a unos 40 °C, y se revuelve, los cristales se disuelven, porque a más temperatura cabe más glucosa en la misma agua. Por eso los apicultores no botan la miel azucarada: no se malogró, solo cristalizó una parte de su glucosa.',
        ],
        pregunta: {
          texto: '¿Qué pasa si un frasco de miel que se volvió líquida en agua tibia vuelve a un estante frío?',
          opciones: [
            { id: 'c', texto: 'Con el tiempo vuelve a cristalizar, porque en frío cabe menos', correcta: true },
            { id: 'nunca', texto: 'Queda líquida para siempre: lo disuelto ya no sale', error: 'QM-ENFRIAR', siFuera: 'Bien que ahora todo está disuelto. Pero la solubilidad baja al enfriar: en frío vuelve a sobrar glucosa, y lo que sobra se separa otra vez.' },
            { id: 'separa', texto: 'Se separa en agua arriba y azúcar abajo, como el barro', error: 'QM-DISPERSO', siFuera: 'Es cierto que algo se separa. Pero no es una suspensión que se asienta: la glucosa que sobra forma cristales dentro de la misma miel.' },
          ],
          porque: 'La solubilidad depende de la temperatura: al enfriarse, en esos 17 g de agua vuelve a caber menos glucosa de la que hay. La miel queda otra vez sobresaturada, y lo que sobra termina por cristalizar.',
        },
        fuente: 'White y otros, USDA Tech. Bull. 1261 (1962): 31 % de glucosa y 17 % de agua; National Honey Board, «Honey crystallization».',
      };
    })(),
    resuelve: { pieza: 'ejes', generar: s => resolverDesde(['sobra', 'otra-agua', 'enfriar'], s) },
    ahoraTu: { voz: 'Lee la tabla y fíjate cuánta agua hay.', generar: s => desdeGenerador(['sobra', 'otra-agua', 'enfriar'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 3 (nueva): porcentajes y partes por millón ----------
  // Objeto: la bolsa de suero (quim-soluciones). Juego: la columna de la solución, con la sal abajo y el agua arriba (vista
  // barra), y su porcentaje en masa. Cambia: la sal y el agua · Debe verse: qué parte del total es sal. Se reserva: el volumen
  // y la densidad (la Predice). Errores: SO14 (%m/v como %m/m), SO16 (dividir entre el agua), QM-SIN-CIEN, QM-QUILATE.
  const RHO = { c: 'ρ' };
  const pctMasa = v => 100 * v.s / (v.s + v.a);
  const barra = v => QS({ vista: 'barra', sto: v.s, ste: v.a, nombre: 'sal' });
  const P3 = { sal: 10, V: 100, masa: 107 };
  P3.pct = 100 * P3.sal / P3.masa;
  P3.agua = P3.masa - P3.sal;
  const MISION3 = 20;

  // Ejemplos de la idea 3. Revisados aparte (verif/ejemplos.py): porcentajes, densidades y ppm con fracciones exactas.
  // Letras correctas de nivel 3: B, E, A, D, C.
  const EJEMPLOS_PC = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Agua con azúcar', enunciado: 'Disuelves 20 g de azúcar en 180 g de agua. ¿Cuál es el porcentaje en masa de azúcar?', datos: dat(D.mm, D.masa),
      figura: QS({ vista: 'barra', sto: 20, ste: 180, nombre: 'azúcar', oculto: true, alt: 'Una columna de 200 g de solución: abajo, 20 g de azúcar; arriba, 180 g de agua. El porcentaje no se marca.' }),
      solucion: [{ texto: 'La solución pesa 200 g: el azúcar más el agua.', ecuacion: ['20 + 180 = 200 g;   ', Co('%m/m'), ' = 20 / 200 · 100 = ', pct(10)] }], respuesta: [pct(10), ' de azúcar'] });
    E.push({ nivel: 1, titulo: 'Un litro de suero', enunciado: 'El suero de los hospitales tiene 0,9 % m/v de NaCl. ¿Cuántos gramos de NaCl hay en 1 L de suero?', datos: dat(D.mv, D.L),
      solucion: [{ texto: '0,9 g en cada 100 mL; 1 L son 1000 mL, diez veces 100 mL.', ecuacion: ['0,9 · 1000 / 100 = 9 g'] }], respuesta: ['9 g de NaCl'] });
    E.push({ nivel: 1, titulo: 'El ácido del vinagre', enunciado: 'Un vinagre tiene 5 % v/v de ácido acético. ¿Cuántos mililitros de ácido hay en 500 mL de vinagre?', datos: dat(D.vv),
      solucion: [{ texto: '5 mL de ácido en cada 100 mL de vinagre.', ecuacion: ['5 · 500 / 100 = ', mL(25)] }], respuesta: [mL(25), ' de ácido acético'] });
    E.push({ nivel: 1, titulo: 'Flúor en un bidón', enunciado: 'El agua de un bidón de 20 L tiene 0,7 ppm de flúor. ¿Cuántos miligramos de flúor tiene el bidón?', datos: dat(D.ppm),
      solucion: [{ texto: 'En agua, 0,7 ppm son 0,7 mg en cada litro.', ecuacion: ['0,7 · 20 = 14 mg'] }], respuesta: ['14 mg de flúor'] });
    E.push({ nivel: 1, titulo: 'Sal de una salmuera', enunciado: 'Tienes 300 g de una salmuera al 15 % en masa. ¿Cuántos gramos de sal tiene?', datos: dat(D.mm),
      solucion: [{ texto: '15 g de sal en cada 100 g de salmuera.', ecuacion: ['15 · 300 / 100 = 45 g'] }], respuesta: ['45 g de sal'] });
    E.push({ nivel: 2, titulo: 'Agua para un 25 %', enunciado: 'Quieres disolver 30 g de sal y que la solución quede al 25 % en masa. ¿Cuántos gramos de agua usas?', datos: dat(D.mm, D.masa),
      solucion: [{ texto: '30 g tienen que ser el 25 % de la solución entera.', ecuacion: [MSOL, ' = 30 · 100 / 25 = 120 g'] }, { texto: 'El agua es lo que falta para llegar a 120 g.', ecuacion: [MSTE, ' = 120 − 30 = 90 g'] }], respuesta: ['90 g de agua'] });
    { const x = 15 / 106 * 100;
      E.push({ nivel: 2, titulo: 'De m/v a m/m', enunciado: 'Una solución de azúcar tiene 15 % m/v y una densidad de 1,06 g/mL. ¿Cuál es su porcentaje en masa?', datos: dat(D.mv, D.rho, D.mm),
        solucion: [{ texto: 'Tomo 100 mL: llevan 15 g de azúcar, y con la densidad pesan 106 g.', ecuacion: ['1,06 · 100 = 106 g'] }, { texto: 'Divido el azúcar entre la solución.', ecuacion: [Co('%m/m'), ` = 15 / 106 · 100 ≈ `, pct(f(x, 1))] }], respuesta: [pct(f(x, 1)), ' en masa'] }); }
    E.push({ nivel: 2, titulo: 'Plomo en un reservorio', enunciado: 'El agua de un reservorio de 500 m³ tiene 0,02 ppm de plomo. ¿Cuántos gramos de plomo hay disueltos en ella?', datos: dat(D.ppm, D.m3, D.g),
      solucion: [{ texto: '500 m³ son 500 000 L; en cada litro hay 0,02 mg.', ecuacion: ['0,02 · 500 000 = 10 000 mg'] }, { texto: 'Paso a gramos.', ecuacion: ['10 000 / 1000 = 10 g'] }], respuesta: ['10 g de plomo'] });
    E.push({ nivel: 2, titulo: 'Soluto desde el volumen', enunciado: 'Tienes 250 mL de una solución al 20 % en masa, con una densidad de 1,2 g/mL. ¿Cuántos gramos de soluto tiene?', datos: dat(D.rho, D.mm),
      solucion: [{ texto: 'La densidad pasa el volumen a masa.', ecuacion: [MSOL, ' = 1,2 · 250 = 300 g'] }, { texto: 'El 20 % de esa masa es soluto.', ecuacion: ['300 · 20 / 100 = 60 g'] }], respuesta: ['60 g de soluto'] });
    E.push({ nivel: 2, titulo: 'Glucosa del suero', enunciado: 'Un suero tiene 5 % m/v de glucosa. ¿Qué volumen de suero lleva 12,5 g de glucosa?', datos: dat(D.mv),
      solucion: [{ texto: '5 g de glucosa en cada 100 mL: 12,5 g son 2,5 veces 5 g.', ecuacion: ['12,5 · 100 / 5 = ', mL(250)] }], respuesta: [mL(250), ' de suero'] });
    { const sal = 20 + 60, tot = 500, x = 100 * sal / tot;
      const al = alternativas(x, [{ v: 15, por: 'promedia 10 y 20 sin mirar cuánto pone cada una: {v}' }, { v: 30, por: 'suma los dos porcentajes: {v}' },
        { v: 100 * sal / (tot - sal), por: 'divide la sal entre el agua sola: {v}' }, { v: 100 * sal / (tot + sal), por: 'le suma otra vez la sal a la solución: {v}' }], 'B', fP, Co);
      E.push({ nivel: 3, titulo: 'Juntar dos salmueras', enunciado: 'Se juntan 200 g de una salmuera al 10 % en masa con 300 g de otra al 20 %. ¿Cuál es el porcentaje en masa de la mezcla?', datos: dat(D.mm, D.masa),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Los porcentajes no se suman: se suman los gramos de sal y los de solución.', ecuacion: ['20 + 60 = 80 g de sal en 500 g'] }, { texto: 'Divido.', ecuacion: [Co('%m/m'), ' = 80 / 500 · 100 = ', pct(16)] }, al.explica], respuesta: al.respuesta }); }
    { const msol = 1.18 * 500, x = msol * 0.36;
      const al = alternativas(x, [{ v: 500 * 0.36, por: 'toma 500 mL como si pesaran 500 g: {v}' }, { v: msol, por: 'da la masa de toda la solución: {v}' },
        { v: 500 / 1.18 * 0.36, por: 'divide entre la densidad en vez de multiplicar: {v}' }, { v: x / 10, por: 'divide de más entre 10: {v}' }], 'E', x2 => `${f(x2, 1)} g`);
      E.push({ nivel: 3, titulo: 'Ácido de frasco', enunciado: 'Un frasco de ácido clorhídrico dice «36 % en masa» y «densidad 1,18 g/mL». ¿Cuántos gramos de HCl hay en 500 mL?', datos: dat(D.rho, D.mm),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Primero la masa de los 500 mL; después, el 36 % de ella.', ecuacion: [MSOL, ` = 1,18 · 500 = ${f(msol, 0)} g;   ${f(msol, 0)} · 0,36 = ${f(x, 1)} g`] }, al.explica], respuesta: al.respuesta }); }
    { const mg = 2 * 1e6, L = mg / 1.3, m3 = L / 1000;
      const fm3 = x => `${fS(x)} m³`;
      const al = alternativas(m3, [{ v: 2000 / 1.3 / 1000, por: 'usa gramos y no miligramos: {v}' }, { v: L, por: 'deja los litros como m³: {v}' },
        { v: 2000 * 1.3, por: 'multiplica: {v}' }, { v: L / 100, por: 'divide los litros entre 100: {v}' }], 'A', fm3, Vi);
      E.push({ nivel: 3, titulo: 'Cobre en una cocha', enunciado: 'El agua de una cocha tiene 1,3 ppm de cobre disuelto, y en total hay 2 kg de cobre. ¿Cuántos metros cúbicos de agua tiene?', datos: dat(D.ppm, D.m3, D.kg, D.g),
        alternativas: al.alternativas,
        solucion: [{ texto: '2 kg son 2 000 000 mg; cada litro trae 1,3 mg.', ecuacion: [`2 000 000 / 1,3 ≈ ${f(L, 0)} L`] }, { texto: 'Paso a metros cúbicos.', ecuacion: [`${f(L, 0)} / 1000 ≈ ${fS(m3)} m³`] }, al.explica], respuesta: al.respuesta }); }
    { const x = 100 * 60 / 250;
      const al = alternativas(x, [{ v: 100 * 60 / 310, por: 'cree que se agregaron 250 mL de agua: {v}' }, { v: 100 * 60 / 190, por: 'divide entre el agua sola: {v}' },
        { v: 100 * 190 / 250, por: 'da el porcentaje de agua: {v}' }, { v: 60 / 250, por: 'no multiplica por 100: {v}' }], 'D', fP, Co);
      E.push({ nivel: 3, titulo: 'Acetona en agua', enunciado: 'Se miden 60 mL de acetona y se completa con agua hasta tener 250 mL de solución. ¿Cuál es su porcentaje en volumen?', datos: dat(D.vv),
        alternativas: al.alternativas,
        solucion: [{ texto: 'El volumen de la solución es 250 mL: no se suma nada, porque «se completa hasta».', ecuacion: [Co('%v/v'), ' = 60 / 250 · 100 = ', pct(24)] }, al.explica], respuesta: al.respuesta }); }
    {
      const al = alternativas('0,005 %', [{ v: '0,05 %', por: 'corre la coma un lugar de menos: {v}' }, { v: '0,5 %', por: 'divide 50 entre 100: {v}' }, { v: '5 %', por: 'divide 50 entre 10: {v}' }, { v: '50 %', por: 'toma ppm como porcentaje: {v}' }], 'C', x => x, Co);
      E.push({ nivel: 3, titulo: 'De ppm a porcentaje', enunciado: 'Un agua tiene 50 ppm de nitratos. ¿Cuánto es eso en porcentaje en masa?', datos: dat(D.ppm, D.mm, D.kg, D.g),
        alternativas: al.alternativas,
        solucion: [{ texto: '50 ppm son 50 mg en 1 kg, o sea 0,05 g en 1000 g de solución.' }, { texto: 'En 100 g, diez veces menos.', ecuacion: ['0,05 / 1000 · 100 = 0,005 %'] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const porcentajes = {
    id: 'porcentajes',
    titulo: 'Porcentajes y partes por millón',
    pregunta: '¿Qué quiere decir el porcentaje en la etiqueta de una solución?',
    temas: ['Concentración: porcentajes, molaridad, normalidad y molalidad'],
    pieza: 'quim-soluciones',
    aprendizaje: 'Un porcentaje compara soluto con solución, en masa, en masa por volumen o en volumen; las ppm son mg por kg.',
    actividad: 'Cambiar la sal y el agua, y mirar qué parte de la solución es sal.',
    // Lee: qué es una concentración y los nombres de los porcentajes. No habla de densidad (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'La etiqueta del suero', texto: 'En el hospital, el suero que va a la vena dice «NaCl 0,9 %». Ese número es una concentración: dice cuánto soluto hay en cada parte de la solución. Hay varias maneras de escribirla, y cada una compara cosas distintas.',
          pieza: 'quim-soluciones', dibujo: OBJ('suero', 'Suero de hospital') },
        { titulo: 'Siempre sobre la solución', texto: 'Un porcentaje compara el soluto con toda la solución, que es el soluto más el solvente. El porcentaje en masa, %m/m, dice cuántos gramos de soluto hay en cada 100 g de solución.' },
        { titulo: 'Otras etiquetas', texto: 'Muchas etiquetas hablan de volumen: «%m/v» son gramos de soluto en 100 mL de solución, y «%v/v», mililitros de soluto en 100 mL. Para cantidades muy chicas se usan las partes por millón, ppm.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la columna es toda la solución: abajo, la sal; arriba, el agua. Cambia los gramos de cada una y mira qué parte de la columna es sal.' },
      ],
    },
    ejemplos: EJEMPLOS_PC,
    juega: {
      consigna: 'Preparas agua con sal. La columna pesa lo que toda la solución; la raya naranja marca hasta dónde llega la sal.',
      mision: { texto: `Prepara una solución con ${MISION3} % de sal en masa.`, logrado: v => Math.abs(pctMasa(v) - MISION3) < 1e-9,
        bien: 'Listo: la sal es la quinta parte de la solución; el agua pesa cuatro veces más.' },
      voz: 'Compara la sal con toda la columna, no solo con el agua.',
      leyenda: [{ s: 'sal', t: 'el soluto, en gramos' }, { s: 'agua', t: 'el solvente, en gramos' }, { s: Co('%m/m'), t: 'gramos de sal en 100 g de solución' }, { s: 'raya naranja', t: 'hasta dónde llega la sal' }],
      controles: [
        // Toda pareja cabe: 40 g de sal en 120 g de agua es 33 g por 100 g, menos que los 36 g de la sal a 20 °C. El inicio
        // (10 g en 140 g) no es ningún caso de «Ahora tú» (lector en frío, 3 dic).
        { id: 's', etiqueta: 'sal', min: 5, max: 40, paso: 5, inicio: 10, unidad: 'g', decimales: 0 },
        { id: 'a', etiqueta: 'agua', min: 120, max: 300, paso: 20, inicio: 140, unidad: 'g', decimales: 0 },
      ],
      dibujo: v => barra(v),
      lectura: v => { const x = pctMasa(v); return [Co('%m/m'), ` = ${v.s} / ${v.s + v.a} · 100`, ig(x, f(x, 1)), pct(f(x, 1))]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Una salmuera tiene ${P3.sal} g de sal disueltos en cada ${P3.V} mL, y esos ${P3.V} mL pesan ${P3.masa} g en la balanza. ¿Cuál es su porcentaje de sal en masa?`,
      datos: [`${P3.sal} g de sal en ${P3.V} mL de salmuera`, `${P3.V} mL de salmuera pesan ${P3.masa} g`],
      voz: 'Piensa en cuánto pesa toda la solución.',
      opciones: [
        { id: 'c', texto: `Unos ${f(P3.pct, 1)} %: algo menos de 10 %`, correcta: true },
        { id: 'igual', texto: `${P3.sal} %: hay ${P3.sal} g en cada ${P3.V}`, error: 'SO14', siFuera: `Bien que hay ${P3.sal} g en cada ${P3.V} mL. Pero el porcentaje en masa compara con gramos, y esos ${P3.V} mL pesan ${P3.masa} g, no ${P3.V} g.` },
        { id: 'agua', texto: `Unos ${f(100 * P3.sal / P3.agua, 1)} %: la sal entre el agua`, error: 'SO16', siFuera: `Bien que pasas a gramos. Pero la sal se divide entre toda la solución, ${P3.masa} g, y no solo entre el agua, ${P3.agua} g.` },
      ],
      dibujo: QS({ vista: 'balanza', lectura: `${P3.masa} g`, contenido: 'agua', rotulo: `${P3.V} mL de salmuera`, nombre: 'Balanza de cocina' }),
      revelar: QS({ vista: 'barra', sto: P3.sal, ste: P3.agua, nombre: 'sal' }),
      coincide: `Coincide: los ${P3.sal} g de sal son una parte de ${P3.masa} g de solución, un poco menos de la décima.`,
      noCoincide: `Los ${P3.V} mL pesan ${P3.masa} g: ${P3.sal} / ${P3.masa} · 100 da unos ${f(P3.pct, 1)} %.`,
    },
    mira: {
      haz: ['Mídela en una probeta', 'Pesa cada mililitro', 'Prueba con vinagre', 'Busca una pizca en un kilo'],
      pieza: 'quim-soluciones',
      datos: { vista: 'barra', sto: P3.sal, ste: P3.agua, nombre: 'sal' },
      voz: 'Una misma salmuera, contada de varias maneras.',
      pasos: [
        { estado: {}, texto: `La salmuera de la predicción: sus ${P3.sal} g de sal son una parte de ${P3.masa} g de solución, no de 100 g.`, ecuacion: [Co('%m/m'), ` = ${P3.sal} / ${P3.masa} · 100 ≈ `, pct(f(P3.pct, 1))] },
        { estado: {}, texto: `«${P3.sal} g en ${P3.V} mL» es otra manera de decirlo: es un porcentaje en masa por volumen, gramos de soluto en 100 mL de solución.`, ecuacion: [Co('%m/v'), ` = ${P3.sal} / ${P3.V} · 100 = `, pct(10)] },
        { estado: {}, texto: `La densidad une las dos: cada mililitro de esta salmuera pesa ${f(P3.masa / P3.V, 2)} g.`, ecuacion: [RHO.c, ' = ', { frac: [MSOL, VSOL] }, ` = ${P3.masa} / ${P3.V} = ${f(P3.masa / P3.V, 2)} g/mL`] },
        { estado: {}, texto: 'En el porcentaje en volumen se comparan volúmenes: un vinagre con 5 mL de ácido acético en cada 100 mL tiene 5 % v/v.', ecuacion: [Co('%v/v'), ' = ', { frac: [sb(V_, 'sto'), VSOL] }, ' · 100'] },
        { estado: {}, texto: 'Para cantidades muy chicas están las partes por millón: 1 ppm es 1 mg de soluto en 1 kg de solución. En agua, casi lo mismo que 1 mg por litro.', ecuacion: ['1 ', Co('ppm'), ' = 1 mg/kg'] },
      ],
    },
    regla: {
      texto: 'Un porcentaje compara el soluto con toda la solución, soluto más solvente: %m/m en gramos por 100 g, %m/v en gramos por 100 mL y %v/v en mililitros por 100 mL. Las ppm son miligramos por kilogramo. La densidad pasa el volumen de la solución a masa.',
      ecuacion: [Co('%m/m'), ' = ', { frac: [MSTO, MSOL] }, ' · 100', SEP, RHO.c, ' = ', { frac: [MSOL, VSOL] }],
      condicion: 'el soluto se divide entre toda la solución y no entre el agua, con cada cantidad en la unidad que pide su porcentaje.',
      voz: 'Abajo va toda la solución, no solo el agua.',
      dibujo: QS({ vista: 'barra', sto: P3.sal, ste: P3.agua, nombre: 'sal' }),
    },
    mundo: (() => {
      const q = 18, x = 100 * q / 24;
      return {
        hecho: 'El oro de 18 quilates es una solución sólida',
        parrafos: [
          'Una solución no siempre es líquida, y una joya de oro es un buen ejemplo: en ella, otros metales como la plata y el cobre están disueltos en el oro, y la mezcla queda pareja. Su pureza se dice en quilates: 24 quilates es oro puro, y cada quilate es una parte de 24 en masa.',
          [`Por eso una joya de ${q} quilates tiene ${q} partes de oro de cada 24:`, { linea: [`${q} / 24 · 100 = `, pct(x), ' de oro en masa'] },
            'Se usa más que el oro puro porque el oro solo es tan blando que se raya y se dobla, y los otros metales disueltos lo endurecen.'],
        ],
        pregunta: {
          texto: '¿Qué porcentaje de oro, en masa, tiene una joya de 14 quilates?',
          opciones: [
            { id: 'c', texto: `Unos ${f(100 * 14 / 24, 1)} %`, correcta: true },
            { id: 'q', texto: '14 %: cada quilate es un por ciento', error: 'QM-QUILATE', siFuera: 'Bien que los quilates dicen cuánto oro hay. Pero cada quilate es una parte de 24, no de 100.' },
            { id: 'resto', texto: `Unos ${f(100 * 10 / 24, 1)} %: lo que falta para 24`, error: 'QM-INV', siFuera: `Bien la cuenta sobre 24. Pero ${f(100 * 10 / 24, 1)} % es la parte de los otros metales; el oro son 14 partes, no 10.` },
          ],
          porque: `Cada quilate es una parte de 24 en masa: 14 de 24 partes son unos ${f(100 * 14 / 24, 1)} % de oro, y el resto son otros metales disueltos.`,
        },
        fuente: 'World Gold Council, «Caratage»: 24 quilates es oro puro; 18 quilates, 75 % de oro en masa.',
      };
    })(),
    resuelve: { generar: s => resolverDesde(['pct-masa', 'pct-mv', 'ppm'], s) },
    ahoraTu: { voz: 'Primero, qué va arriba; después, toda la solución abajo.', generar: s => desdeGenerador(['pct-masa', 'pct-mv', 'ppm'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 4: molaridad (otra Predice: los mismos moles en dos frascos) ----------
  // Objeto: el matraz aforado y el sobre de glucosa (quim-soluciones). Juego: el matraz de 250 mL con glucosa; cada bolita
  // es 0,05 mol. Cambia: la masa de glucosa · Permanece: el volumen · Debe verse: más moles en el mismo litro. Se reserva:
  // los mismos moles en otro volumen (la Predice). Errores: SO7, SO9, SO14, QU1, QU2, QM-MOLAL-SOL.
  const GLU = MS.masaMolar('C6H12O6'), BOL4 = 0.05, V4 = 0.25;
  const matraz = g => { const nn = g / GLU; return lupa([{ titulo: 'Lupa del matraz', forma: 'vaso', nivel: 0.8, rotulo: '250 mL de solución', particulas: [{ e: 'glu', n: Math.round(nn / BOL4) }] }],
    { separacion: 26, alt: `Lupa (un modelo): lo que hay dentro del matraz: 250 mL de solución y ${f(nn, 2)} mol de glucosa; cada bolita es 0,05 mol.` }); };
  const P4 = { n: 0.2, Ma: 0.8, Mb: 0.4 };
  P4.Va = P4.n / P4.Ma; P4.Vb = P4.n / P4.Mb;
  const MISION4 = 1;
  const RHO4 = { p: 40, rho: 1.3, f: 'H2SO4' };
  RHO4.msol = 1000 * RHO4.rho; RHO4.msto = RHO4.msol * RHO4.p / 100; RHO4.M = RHO4.msto / MS.masaMolar(RHO4.f);
  const nivel4 = V => V / 0.625;
  const frascos4 = ver => ver
    ? lupa([{ titulo: 'A: 0,8 mol/L', forma: 'vaso', nivel: nivel4(P4.Va), rotulo: `${f(P4.Va, 2)} L`, particulas: [{ e: 'glu', n: 4 }] }, { titulo: 'B: 0,4 mol/L', forma: 'vaso', nivel: nivel4(P4.Vb), rotulo: `${f(P4.Vb, 2)} L`, particulas: [{ e: 'glu', n: 4 }] }],
      { separacion: 24, alt: `Lupa (un modelo): los dos frascos con las mismas 4 bolitas de glucosa (0,2 mol); A en ${f(P4.Va, 2)} L y B en ${f(P4.Vb, 2)} L.` })
    : QS({ vista: 'botellas', etiquetas: [{ titulo: 'A', lineas: [{ t: 'glucosa' }, { t: `${f(P4.n, 1)} mol`, c: 'f' }, { t: `${f(P4.Ma, 1)} mol/L`, c: 'o' }] }, { titulo: 'B', lineas: [{ t: 'glucosa' }, { t: `${f(P4.n, 1)} mol`, c: 'f' }, { t: `${f(P4.Mb, 1)} mol/L`, c: 'o' }] }] });

  // Ejemplos de la idea 4. Revisados aparte (verif/ejemplos.py): masas molares con las masas atómicas de academia.
  // Letras correctas de nivel 3: A, D, B, E, C.
  const EJEMPLOS_MO = (() => {
    const E = [], Mb = f2 => MS.masaMolar(f2);
    E.push({ nivel: 1, titulo: 'NaOH en 500 mL', enunciado: 'Disuelves 0,5 mol de NaOH en agua hasta tener 500 mL de solución. ¿Cuál es su molaridad?', datos: dat(D.M, D.L),
      solucion: [{ texto: '500 mL son 0,5 L.', ecuacion: [M_, ' = 0,5 / 0,5 = ', molL(1)] }], respuesta: [M_, ' = ', molL(1)] });
    E.push({ nivel: 1, titulo: 'Sal en un litro', enunciado: 'Se disuelven 11,7 g de NaCl en agua hasta 1 L de solución. ¿Cuál es su molaridad?', datos: dat(D.M, D.n, `Masa molar del NaCl: M = ${f(Mb('NaCl'), 1)} g/mol`),
      solucion: [{ texto: 'Primero los moles; el volumen ya está en litros.', ecuacion: [n_, ` = 11,7 / ${f(Mb('NaCl'), 1)} = `, mol(0.2), ';   ', M_, ' = 0,2 / 1 = ', molL(0.2)] }], respuesta: [M_, ' = ', molL(0.2)] });
    E.push({ nivel: 1, titulo: 'Moles en un vaso', enunciado: '¿Cuántos moles de HCl hay en 200 mL de una solución de 0,5 mol/L?', datos: dat(D.M, D.L),
      solucion: [{ texto: 'Despejo n y paso los mL a litros.', ecuacion: [n_, ' = ', M_, ' · ', V_, ' = 0,5 · 0,2 = ', mol(0.1)] }], respuesta: [mol(0.1), ' de HCl'] });
    E.push({ nivel: 1, titulo: 'Urea en dos kilos', enunciado: 'Disuelves 0,5 mol de urea en 2 kg de agua. ¿Cuál es la molalidad?', datos: dat(D.b),
      solucion: [{ texto: 'Moles de soluto entre kilogramos de solvente.', ecuacion: [b_, ' = 0,5 / 2 = ', Co('0,25 mol/kg')] }], respuesta: [b_, ' = ', Co('0,25 mol/kg')] });
    E.push({ nivel: 1, titulo: 'El volumen que hace falta', enunciado: '¿Qué volumen de una solución de 2 mol/L contiene 0,5 mol de soluto?', datos: dat(D.M, D.L),
      solucion: [{ texto: 'Despejo el volumen.', ecuacion: [V_, ' = ', { frac: [n_, M_] }, ' = 0,5 / 2 = 0,25 L'] }, { texto: '0,25 L son 250 mL.' }], respuesta: [mL(250)] });
    E.push({ nivel: 2, titulo: 'Glucosa en 400 mL', enunciado: 'Disuelves 36 g de glucosa en agua hasta 400 mL de solución. ¿Cuál es su molaridad?', datos: dat(D.M, D.n, `Masa molar de la glucosa: M = ${f(GLU, 0)} g/mol`, D.L),
      solucion: [{ texto: 'Gramos a moles.', ecuacion: [n_, ` = 36 / ${f(GLU, 0)} = `, mol(0.2)] }, { texto: 'Mililitros a litros, y divido.', ecuacion: [M_, ' = 0,2 / 0,4 = ', molL(0.5)] }], respuesta: [M_, ' = ', molL(0.5)] });
    E.push({ nivel: 2, titulo: 'Cuánto NaOH pesar', enunciado: '¿Cuántos gramos de NaOH hay que pesar para preparar 250 mL de una solución de 0,4 mol/L?', datos: dat(D.M, D.n, `Masa molar del NaOH: M = ${f(Mb('NaOH'), 0)} g/mol`, D.L),
      solucion: [{ texto: 'Moles que debe tener.', ecuacion: [n_, ' = 0,4 · 0,25 = ', mol(0.1)] }, { texto: 'Esos moles, en gramos.', ecuacion: [`m = 0,1 · ${f(Mb('NaOH'), 0)} = 4 g`] }], respuesta: ['4 g de NaOH'] });
    E.push({ nivel: 2, titulo: 'Un jarabe en mol/kg', enunciado: 'Un jarabe se prepara con 34,2 g de sacarosa en 250 g de agua. ¿Cuál es su molalidad?', datos: dat(D.b, D.n, 'Masa molar de la sacarosa: M = 342 g/mol', D.kg),
      solucion: [{ texto: 'Moles de sacarosa y kilogramos de agua.', ecuacion: [n_, ' = 34,2 / 342 = ', mol(0.1), ';   250 g = 0,25 kg'] }, { texto: 'Divido.', ecuacion: [b_, ' = 0,1 / 0,25 = ', Co('0,4 mol/kg')] }], respuesta: [b_, ' = ', Co('0,4 mol/kg')] });
    { const x = 9 / Mb('NaCl');
      E.push({ nivel: 2, titulo: 'El suero en mol/L', enunciado: 'El suero de los hospitales tiene 0,9 % m/v de NaCl. ¿Cuál es su molaridad?', datos: dat(D.mv, D.M, D.n, `Masa molar del NaCl: M = ${f(Mb('NaCl'), 1)} g/mol`),
        solucion: [{ texto: '0,9 g en cada 100 mL son 9 g en cada litro.' }, { texto: 'Esos 9 g, en moles, ya están en 1 L.', ecuacion: [M_, ` = 9 / ${f(Mb('NaCl'), 1)} ≈ `, molL(f(x, 3))] }], respuesta: [M_, ' ≈ ', molL(f(x, 3))] }); }
    E.push({ nivel: 2, titulo: 'Molalidad, no molaridad', enunciado: 'Se disuelven 0,4 mol de KCl en 1 kg de agua; la solución ocupa 1,02 L. ¿Cuál es la molalidad, y por qué no es igual a la molaridad?', datos: dat(D.b, D.M),
      solucion: [{ texto: 'La molalidad divide entre el kilogramo de agua.', ecuacion: [b_, ' = 0,4 / 1 = ', Co('0,4 mol/kg')] }, { texto: 'La molaridad dividiría entre 1,02 L de solución, que no es lo mismo que 1 kg de agua.', ecuacion: [M_, ' = 0,4 / 1,02 ≈ ', molL('0,392')] }],
      respuesta: [b_, ' = ', Co('0,4 mol/kg'), '; la molaridad usa otro volumen'] });
    { const Mh = Mb('HNO3'), x = 1390 * 0.65 / Mh;
      const al = alternativas(x, [{ v: 10 * 65 / Mh, por: 'olvida la densidad: {v}' }, { v: 65 * 1.39 / Mh, por: 'toma 100 mL y no 1 L: {v}' },
        { v: 10 * 65 / (1.39 * Mh), por: 'divide entre la densidad: {v}' }, { v: 1390 / Mh, por: 'toma el litro entero como ácido: {v}' }], 'A', fM, Co);
      E.push({ nivel: 3, titulo: 'El ácido nítrico del frasco', enunciado: 'La etiqueta de un ácido nítrico, HNO₃, dice «65 % en masa» y «densidad 1,39 g/mL». ¿Cuál es su molaridad?', datos: dat(D.M, D.n, `Masa molar del HNO₃: M = ${f(Mh, 0)} g/mol`, D.rho, D.mm),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Tomo 1 L: pesa 1390 g, y el 65 % es ácido.', ecuacion: ['1390 · 0,65 = 903,5 g'] }, { texto: 'En moles, en ese litro.', ecuacion: [M_, ` = 903,5 / ${f(Mh, 0)} ≈ `, molL(fS(x))] }, al.explica], respuesta: al.respuesta }); }
    { const Mcu = 249.5, x = 0.05 * Mcu;
      const al = alternativas(x, [{ v: 0.05 * 159.5, por: 'usa la masa molar sin el agua del cristal: {v}' }, { v: 0.2 * Mcu, por: 'calcula para 1 L y no para 250 mL: {v}' },
        { v: 0.05 * (159.5 + 18), por: 'cuenta una sola molécula de agua: {v}' }, { v: 0.05 * 90, por: 'pesa solo el agua del cristal: {v}' }], 'D', fg);
      E.push({ nivel: 3, titulo: 'Pesar un hidrato', enunciado: 'Se quiere preparar 250 mL de una solución de CuSO₄ de 0,2 mol/L, pesando el cristal azul CuSO₄·5H₂O. ¿Cuántos gramos del cristal hay que pesar?', datos: dat(D.M, D.n, 'Masa molar del CuSO₄: M = 159,5 g/mol; del H₂O = 18 g/mol', 'Cada CuSO₄·5H₂O trae un CuSO₄ y cinco H₂O'),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Moles de CuSO₄ que debe tener; cada unidad del cristal da uno.', ecuacion: [n_, ' = 0,2 · 0,25 = ', mol(0.05)] }, { texto: 'La masa molar del cristal incluye sus cinco aguas.', ecuacion: ['159,5 + 5 · 18 = 249,5 g/mol;   0,05 · 249,5 ≈ 12,5 g'] }, al.explica], respuesta: al.respuesta }); }
    { const n0 = 20 / GLU, x = n0 / 0.08;
      const al = alternativas(x, [{ v: n0 / 0.1, por: 'divide entre los 100 g de solución, no entre el agua: {v}' }, { v: n0, por: 'da los moles sin dividir: {v}' },
        { v: 20 / 80, por: 'divide gramos entre gramos: {v}' }, { v: n0 / 80, por: 'divide entre 80 g sin pasarlos a kilogramos: {v}' }], 'B', fb, x2 => Co(x2));
      E.push({ nivel: 3, titulo: 'Del porcentaje a la molalidad', enunciado: 'Una solución de glucosa tiene 20 % en masa. ¿Cuál es su molalidad?', datos: dat(D.b, D.n, `Masa molar de la glucosa: M = ${f(GLU, 0)} g/mol`, D.mm, D.kg),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Tomo 100 g de solución: 20 g de glucosa y 80 g de agua, que son 0,08 kg.' }, { texto: 'Moles de glucosa entre kilogramos de agua.', ecuacion: [`20 / ${f(GLU, 0)} ≈ ${fS(n0)} mol;   `, b_, ` = ${fS(n0)} / 0,08 ≈ `, Co(fb(x))] }, al.explica], respuesta: al.respuesta }); }
    {
      const ops = ['A, porque tiene más volumen', 'A, porque 4 g de NaOH son más moles', 'Iguales: los dos tienen 0,1 mol', 'No se comparan: son sustancias distintas', 'B: 1 mol/L contra 0,4 mol/L'];
      E.push({ nivel: 3, titulo: 'Dos frascos distintos', enunciado: 'El frasco A tiene 4 g de NaOH en 250 mL de solución; el B, 5,85 g de NaCl en 100 mL. ¿Cuál tiene mayor molaridad?', datos: dat(D.M, D.n, `Masas molares, M: NaOH = ${f(Mb('NaOH'), 0)} g/mol; NaCl = ${f(Mb('NaCl'), 1)} g/mol`, D.L),
        alternativas: ops,
        solucion: [{ texto: 'Los dos tienen 0,1 mol: 4 / 40 y 5,85 / 58,5.' }, { texto: 'A reparte 0,1 mol en 0,25 L; B, en 0,1 L.', ecuacion: ['A: 0,1 / 0,25 = 0,4 mol/L;   B: 0,1 / 0,1 = 1 mol/L'] },
          { texto: ['La ', letra('A'), ' cree que más volumen es más concentrado; la ', letra('B'), ' calcula mal los moles; la ', letra('C'), ' mira solo los moles, y la ', letra('D'), ' olvida que la molaridad compara moles de cualquier sustancia.'] }],
        respuesta: [letra('E'), ', B: ', molL(1), ' contra ', molL(0.4)] });
    }
    { const ng = 18 / GLU, na = 90 / 18, x = ng / (ng + na);
      const al = alternativas(x, [{ v: 18 / 108, por: 'usa masas en vez de moles: {v}' }, { v: 18 / 90, por: 'divide gramos de glucosa entre gramos de agua: {v}' },
        { v: na / (ng + na), por: 'da la fracción del agua: {v}' }, { v: ng, por: 'da los moles de glucosa: {v}' }], 'C', x2 => fS(x2));
      E.push({ nivel: 3, titulo: 'La fracción molar', enunciado: 'Se disuelven 18 g de glucosa en 90 g de agua. ¿Cuál es la fracción molar de la glucosa?', datos: dat(D.X, D.n, `Masas molares, M: glucosa = ${f(GLU, 0)} g/mol; agua = 18 g/mol`),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Moles de cada una.', ecuacion: [`18 / ${f(GLU, 0)} = 0,1 mol;   90 / 18 = 5 mol`] }, { texto: 'Glucosa entre el total.', ecuacion: [`X = 0,1 / 5,1 ≈ ${fS(x)}`] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const concentracion = {
    id: 'concentracion',
    titulo: 'Molaridad: moles por litro',
    pregunta: '¿Cuántos moles de soluto hay en cada litro de solución?',
    temas: ['Concentración: porcentajes, molaridad, normalidad y molalidad'],
    pieza: 'quim-particulas',
    aprendizaje: 'La molaridad cuenta moles de soluto por litro de solución; la molalidad, por kilogramo de solvente. Con los mismos moles, más volumen es menos molaridad.',
    actividad: 'Echar glucosa en un matraz de 250 mL y leer cuántos moles hay por litro.',
    // Lee: el matraz aforado, el mol y la letra de la masa molar. No compara dos volúmenes (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'El matraz aforado', texto: 'En el laboratorio, una solución se prepara en un matraz aforado: se disuelve el soluto en un poco de agua y se completa con agua hasta la raya del cuello. Así el volumen es el de la solución entera, no el del agua que echaste.',
          pieza: 'quim-soluciones', dibujo: OBJ('matraz', 'Matraz aforado y glucosa') },
        { titulo: 'Contar en moles', texto: 'El soluto se cuenta en moles, n: la masa entre la masa molar, M, como en Mol y composición. La molaridad se escribe C. En los exámenes verás «0,5 M»: se lee «0,5 molar» y quiere decir 0,5 mol/L.',
          ecuacion: [n_, ' = ', { frac: ['m', MBAR] }] },
        { titulo: 'Litros', texto: 'La molaridad usa litros de solución. Un litro tiene 1000 mL, así que 250 mL son la cuarta parte de un litro.', ecuacion: ['1 L = 1000 mL'] },
        { titulo: 'Qué mirar', texto: 'En el juego, el matraz siempre tiene 250 mL de solución. Cambia los gramos de glucosa y mira cuántos moles hay y qué le pasa a la molaridad.' },
      ],
    },
    ejemplos: EJEMPLOS_MO,
    juega: {
      consigna: `En un matraz de 250 mL preparas glucosa; la lupa muestra su interior. La glucosa pesa ${f(GLU, 0)} g por mol; cada bolita es 0,05 mol.`,
      mision: { texto: `Prepara una solución de glucosa de ${MISION4} mol/L.`, logrado: v => Math.abs(v.g / GLU / V4 - MISION4) < 1e-9,
        bien: 'Listo: esos moles, repartidos en un cuarto de litro, dan un mol por cada litro.' },
      voz: 'Cuenta los moles y divide entre los litros.',
      leyenda: [{ s: 'm', t: 'gramos de glucosa echados' }, { s: n_, t: 'moles de glucosa' }, { s: M_, t: 'molaridad, en mol/L' }, { s: 'bolita', t: '0,05 mol de glucosa (un modelo)' }],
      controles: [{ id: 'g', etiqueta: 'm', min: 9, max: 90, paso: 9, inicio: 18, unidad: 'g', decimales: 0 }],
      dibujo: v => matraz(v.g),
      lectura: v => { const nn = v.g / GLU; return [n_, ` = ${f(nn, 2)} mol en 0,25 L: `, M_, ` = ${f(nn / V4, 2)} mol/L`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Dos frascos tienen ${f(P4.n, 1)} mol de glucosa disuelta cada uno. La etiqueta de A dice ${f(P4.Ma, 1)} mol/L, y la de B, ${f(P4.Mb, 1)} mol/L. ¿Cuál tiene más volumen de solución?`,
      datos: [`Frasco A: ${f(P4.n, 1)} mol de glucosa, ${f(P4.Ma, 1)} mol/L`, `Frasco B: ${f(P4.n, 1)} mol de glucosa, ${f(P4.Mb, 1)} mol/L`],
      voz: 'Los mismos moles: ¿en cuánto volumen están repartidos?',
      opciones: [
        { id: 'c', texto: `B, el de ${f(P4.Mb, 1)} mol/L`, correcta: true },
        { id: 'a', texto: `A, el de ${f(P4.Ma, 1)} mol/L`, error: 'SO9', siFuera: `Bien que el volumen y la molaridad están ligados. Pero al revés: con los mismos moles, el más concentrado los tiene en menos volumen, ${f(P4.Va, 2)} L contra ${f(P4.Vb, 2)} L.` },
        { id: 'igual', texto: 'Los dos igual: tienen los mismos moles', error: 'SO7', siFuera: 'Es cierto que tienen los mismos moles. Pero la molaridad es moles por litro: si las molaridades son distintas, esos moles están en volúmenes distintos.' },
        { id: 'masa', texto: 'No se sabe sin la masa de la glucosa', error: 'SO14', siFuera: 'Bien que la masa sirve para sacar los moles. Pero aquí ya están los moles: con los moles y la molaridad basta para comparar los volúmenes.' },
      ],
      dibujo: frascos4(false),
      revelar: frascos4(true),
      coincide: `Coincide: con los mismos moles, la de menos molaridad está repartida en más volumen: ${f(P4.Vb, 2)} L contra ${f(P4.Va, 2)} L.`,
      noCoincide: `${f(P4.n, 1)} mol a ${f(P4.Mb, 1)} mol/L ocupan ${f(P4.Vb, 2)} L; a ${f(P4.Ma, 1)} mol/L, solo ${f(P4.Va, 2)} L.`,
    },
    mira: {
      haz: ['Reparte los moles en el agua', 'Llena los dos frascos', 'Cuenta por kilo de agua', 'Calcula desde el porcentaje'],
      datos: lupa([
        { titulo: 'Matraz', forma: 'vaso', nivel: nivel4(V4), rotulo: '0,25 L', particulas: [{ e: 'glu', n: 5, desde: 1 }] },
        { titulo: 'A', forma: 'vaso', nivel: nivel4(P4.Va), rotulo: `${f(P4.Va, 2)} L`, particulas: [{ e: 'glu', n: 4, desde: 3 }] },
        { titulo: 'B', forma: 'vaso', nivel: nivel4(P4.Vb), rotulo: `${f(P4.Vb, 2)} L`, particulas: [{ e: 'glu', n: 4, desde: 3 }] },
      ], { separacion: 22, alt: 'Lupa (un modelo): el matraz con 5 bolitas de glucosa en 0,25 L; los frascos A y B con 4 bolitas cada uno, A en 0,25 L y B en 0,5 L.' }).datos,
      voz: 'Los moles arriba, los litros abajo.',
      pasos: [
        { estado: { corte: 1 }, texto: `La misión pedía 45 g de glucosa en el matraz. En moles, la masa entre la masa molar.`, ecuacion: [n_, ` = 45 / ${f(GLU, 0)} = `, mol(0.25)] },
        { estado: { corte: 2 }, texto: 'Repartidos en 0,25 L de solución, dan un mol por cada litro: esa es la molaridad.', ecuacion: [M_, ' = ', { frac: [n_, V_] }, ' = 0,25 / 0,25 = ', molL(1)] },
        { estado: { corte: 3 }, texto: `Los frascos de la predicción tienen los mismos ${f(P4.n, 1)} mol. A ${f(P4.Mb, 1)} mol/L ocupan el doble que a ${f(P4.Ma, 1)} mol/L: más volumen, menos molaridad.`, ecuacion: [V_, ' = ', { frac: [n_, M_] }, ` = ${f(P4.n, 1)} / ${f(P4.Mb, 1)} = `, Vi(`${f(P4.Vb, 2)} L`)] },
        { estado: { corte: 3 }, texto: 'La molalidad, b, cuenta los moles por kilogramo de solvente, no por litro de solución: no usa el volumen.', ecuacion: [b_, ' = ', { frac: [NSTO, MSTE] }] },
        { estado: { corte: 3 }, texto: `Con un porcentaje en masa y la densidad también se llega a la molaridad. Un litro de H₂SO₄ al ${RHO4.p} %, de densidad ${f(RHO4.rho, 1)} g/mL, pesa ${f(RHO4.msol, 0)} g, y ${f(RHO4.msto, 0)} g son ácido.`,
          ecuacion: [M_, ` = ${f(RHO4.msto, 0)} / ${f(MS.masaMolar(RHO4.f), 0)} ≈ `, molL(f(RHO4.M, 2))] },
      ],
    },
    regla: {
      texto: 'La molaridad C es el número de moles de soluto en cada litro de solución, con V en litros de solución y no de agua. Con los mismos moles, a más volumen, menos molaridad. La molalidad b divide los moles entre los kilogramos de solvente.',
      ecuacion: [M_, ' = ', { frac: [NSTO, VSOL] }, SEP, b_, ' = ', { frac: [NSTO, MSTE] }],
      condicion: 'V está en litros y es el volumen final de la solución; la masa de solvente, en kilogramos. En muchos libros la molalidad se escribe m; aquí b, porque m es la masa.',
      voz: 'Los mismos moles en más litros: menos molaridad.',
      dibujo: frascos4(true),
    },
    mundo: (() => {
      const rho = 1.265, p = 36, Mh = MS.masaMolar('H2SO4'), x = 1000 * rho * p / 100 / Mh;
      return {
        hecho: 'El ácido de la batería dice cuánta carga tiene',
        parrafos: [
          [`La batería de un auto lleva ácido sulfúrico, H₂SO₄, disuelto en agua. Con la carga llena, esa solución tiene unos ${p} g de ácido en cada 100 g y una densidad de unos ${f(rho, 3)} g/mL. Su molaridad sale de tomar un litro de esa solución y contar sus moles:`,
            { linea: [`${f(1000 * rho, 0)} · ${f(p / 100, 2)} / ${f(Mh, 0)} ≈ `, molL(f(x, 1))] }],
          'Al descargarse, el ácido reacciona con las placas de plomo y se gasta, así que la solución queda menos densa. Por eso los mecánicos miden la densidad con un densímetro: si baja de unos 1,12 g/mL, la batería está descargada.',
        ],
        pregunta: {
          texto: '¿Qué le pasa a la molaridad del ácido mientras la batería se descarga?',
          opciones: [
            { id: 'c', texto: 'Baja: quedan menos moles de ácido en cada litro', correcta: true },
            { id: 'igual', texto: 'No cambia: el volumen de la batería es el mismo', error: 'SO7', siFuera: 'Es cierto que el volumen casi no cambia. Pero la molaridad son moles de ácido por litro, y el ácido se gasta en las placas: hay menos moles en el mismo volumen.' },
            { id: 'sube', texto: 'Sube: el ácido se concentra al trabajar', error: 'QM-CONCENTRA', siFuera: 'Bien que algo cambia en el ácido. Pero no se concentra: reacciona con el plomo y se gasta, así que quedan menos moles por litro.' },
          ],
          porque: 'La molaridad son moles de ácido por litro de solución: al descargarse, el ácido reacciona y se gasta, y en el mismo volumen quedan menos moles.',
        },
        fuente: 'US Army TM 5-3820-256-24-4: 1,265 g/mL y unos 36 % de H₂SO₄ con carga llena; descargada, bajo 1,12.',
      };
    })(),
    resuelve: { generar: s => resolverDesde(['molaridad', 'molalidad', 'pct-densidad'], s) },
    ahoraTu: { voz: 'Primero los moles; después, los litros o los kilogramos.', generar: s => desdeGenerador(['molaridad', 'molalidad', 'pct-densidad'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 5: diluir, retirar y mezclar (la misma pregunta de antes, con otros datos) ----------
  // Objeto: el jarabe y la jarra de agua (quim-soluciones). Juego: dos vasos; al segundo le entra agua y las 8 bolitas
  // (0,04 mol) se reparten. Cambia: el volumen · Permanece: los moles · Debe verse: las mismas bolitas, más separadas. Se
  // reserva: sacar una parte (la Predice) y mezclar (Mira). Errores: SO7, SO8, SO10, SO11, QM-AGUA, QM-INV, QM-SUMA-C.
  const BOL5 = 0.005, N5 = 0.04, nivel5 = V => V / 420;
  const vaso5 = (titulo, V, k, extra = {}) => Object.assign({ titulo, forma: 'vaso', nivel: nivel5(V), rotulo: `${f(V, 0)} mL`, particulas: [{ e: 'glu', n: k }] }, extra);
  const conAgua = V => lupa([vaso5('Inicio', 100, Math.round(N5 / BOL5)), vaso5('Con agua', V, Math.round(N5 / BOL5))], { flechas: true, alto: 210, separacion: 20,
    alt: `Lupa (un modelo): 100 mL con 8 bolitas de soluto y, después de agregar agua, las mismas 8 bolitas en ${f(V, 0)} mL.` });
  const P5 = { V: 250, M: 0.3, sirve: 50 };
  P5.queda = P5.V - P5.sirve; P5.n = P5.M * P5.V / 1000; P5.k = Math.round(P5.n / BOL5); P5.ks = Math.round(P5.M * P5.sirve / 1000 / BOL5);
  const MISION5 = 4;

  // Ejemplos de la idea 5. Revisados aparte (verif/ejemplos.py): moles antes y después de cada operación.
  // Letras correctas de nivel 3: E, B, D, A, C.
  const EJEMPLOS_DI = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Diluir al doble', enunciado: 'A 100 mL de una solución de 0,6 mol/L se le agrega agua hasta 200 mL. ¿Cuál es la nueva molaridad?', datos: dat(D.dil),
      solucion: [{ texto: 'Los moles no cambian; el volumen se duplica.', ecuacion: [M2, ' = 0,6 · 100 / 200 = ', molL(0.3)] }], respuesta: [M2, ' = ', molL(0.3)] });
    E.push({ nivel: 1, titulo: 'Un vaso servido', enunciado: 'De una jarra con 1 L de jugo con azúcar de 0,2 mol/L, bien mezclado, sirves 300 mL. ¿Qué molaridad de azúcar tiene el vaso?', datos: dat(D.M),
      solucion: [{ texto: 'Lo servido es una parte de una solución pareja: lleva soluto y volumen en la misma proporción. Su molaridad es la misma.' }], respuesta: [molL(0.2)] });
    E.push({ nivel: 1, titulo: 'Hasta qué volumen', enunciado: '¿Hasta qué volumen hay que diluir 50 mL de una solución de 2 mol/L para que quede de 0,5 mol/L?', datos: dat(D.dil),
      solucion: [{ texto: 'Despejo el volumen final.', ecuacion: [V2, ' = 2 · 50 / 0,5 = ', mL(200)] }], respuesta: [mL(200)] });
    E.push({ nivel: 1, titulo: 'Los moles después', enunciado: 'Se diluyen 250 mL de una solución de 0,4 mol/L hasta 1 L. ¿Cuántos moles de soluto tiene la solución diluida?', datos: dat(D.M, D.L),
      solucion: [{ texto: 'Al agregar agua, los moles no cambian: son los del inicio.', ecuacion: [n_, ' = 0,4 · 0,25 = ', mol(0.1)] }], respuesta: [mol(0.1)] });
    E.push({ nivel: 1, titulo: 'Evaporar agua', enunciado: 'Se calienta 500 mL de agua con sal de 0,1 mol/L hasta que se evapora agua y quedan 250 mL. ¿Cuál es la nueva molaridad?', datos: dat(D.dil),
      solucion: [{ texto: 'La sal no se evapora: los moles se quedan en menos volumen.', ecuacion: [M2, ' = 0,1 · 500 / 250 = ', molL(0.2)] }], respuesta: [M2, ' = ', molL(0.2)] });
    E.push({ nivel: 2, titulo: 'Mitad y mitad', enunciado: 'Mezclas 200 mL de NaCl de 0,3 mol/L con 200 mL de NaCl de 0,5 mol/L. ¿Cuál es la molaridad de la mezcla?', datos: dat(D.mez, D.ad, D.L),
      solucion: [{ texto: 'Moles de cada una.', ecuacion: ['0,3 · 0,2 + 0,5 · 0,2 = 0,16 mol'] }, { texto: 'Entre el volumen total, 0,4 L.', ecuacion: [M_, ' = 0,16 / 0,4 = ', molL(0.4)] }], respuesta: [M_, ' = ', molL(0.4)] });
    E.push({ nivel: 2, titulo: 'El agua que se agrega', enunciado: 'Tienes 40 mL de una solución de 1,5 mol/L y la necesitas de 0,5 mol/L. ¿Cuántos mililitros de agua agregas?', datos: dat(D.dil, 'El volumen final es lo que había más el agua'),
      solucion: [{ texto: 'Primero el volumen final.', ecuacion: [V2, ' = 1,5 · 40 / 0,5 = ', mL(120)] }, { texto: 'El agua es lo que falta.', ecuacion: ['120 − 40 = ', mL(80)] }], respuesta: [mL(80), ' de agua'] });
    E.push({ nivel: 2, titulo: 'Volúmenes distintos', enunciado: 'Mezclas 100 mL de una solución de 1 mol/L con 300 mL de otra de 0,2 mol/L, del mismo soluto. ¿Cuál es la molaridad de la mezcla?', datos: dat(D.mez, D.ad, D.L),
      solucion: [{ texto: 'Moles de cada una.', ecuacion: ['1 · 0,1 + 0,2 · 0,3 = 0,16 mol'] }, { texto: 'Entre 0,4 L.', ecuacion: [M_, ' = 0,16 / 0,4 = ', molL(0.4)] }], respuesta: [M_, ' = ', molL(0.4)] });
    E.push({ nivel: 2, titulo: 'Sacar y reponer', enunciado: 'De 500 mL de una solución de 0,4 mol/L sacas 100 mL, y repones esos 100 mL con agua. ¿Cuál es la molaridad final?', datos: dat(D.M, D.L),
      solucion: [{ texto: 'Al sacar 100 mL quedan 400 mL a 0,4 mol/L.', ecuacion: [n_, ' = 0,4 · 0,4 = ', mol(0.16)] }, { texto: 'Con el agua vuelve a 500 mL, con los mismos moles.', ecuacion: [M_, ' = 0,16 / 0,5 = ', molL(0.32)] }], respuesta: [M_, ' = ', molL(0.32)] });
    E.push({ nivel: 2, titulo: 'Mezclar y diluir', enunciado: 'Se mezclan 50 mL de una solución de 2 mol/L con 150 mL de otra de 1 mol/L, del mismo soluto, y se agrega agua hasta 500 mL. ¿Cuál es la molaridad final?', datos: dat(D.mez, D.L),
      solucion: [{ texto: 'Moles de las dos.', ecuacion: ['2 · 0,05 + 1 · 0,15 = 0,25 mol'] }, { texto: 'Repartidos en 0,5 L.', ecuacion: [M_, ' = 0,25 / 0,5 = ', molL(0.5)] }], respuesta: [M_, ' = ', molL(0.5)] });
    { const x = 0.3 * 500 / 12;
      const al = alternativas(x, [{ v: 0.3 * 1000 / 12, por: 'calcula para 1 L y no para 500 mL: {v}' }, { v: 500 - x, por: 'da el agua que se agrega: {v}' },
        { v: 500 / 12, por: 'olvida la molaridad final: {v}' }, { v: 0.3 * 12, por: 'multiplica las dos molaridades: {v}' }], 'E', x2 => `${f(x2, 1)} mL`, Vi);
      E.push({ nivel: 3, titulo: 'Ácido para el matraz', enunciado: '¿Qué volumen de HCl de 12 mol/L hace falta para preparar, en un matraz aforado, 500 mL de HCl de 0,3 mol/L?', datos: dat(D.dil),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Los moles que debe tener la solución final salen del ácido concentrado.', ecuacion: [V1, ' = 0,3 · 500 / 12 = ', mL(x)] }, al.explica], respuesta: al.respuesta }); }
    { const n0 = 0.5 * 0.15, x = n0 / 0.3;
      const al = alternativas(x, [{ v: 0.5 * 0.2 / 0.3, por: 'olvida el soluto que salió: {v}' }, { v: n0 / 0.35, por: 'suma el agua a los 200 mL: {v}' },
        { v: n0 / 0.15, por: 'olvida el agua: {v}' }, { v: n0 / 0.4, por: 'suma también los 50 mL sacados: {v}' }], 'B', fM, Co);
      E.push({ nivel: 3, titulo: 'Tres pasos', enunciado: 'De 200 mL de una solución de 0,5 mol/L se sacan 50 mL. A lo que queda se le agregan 150 mL de agua. ¿Cuál es la molaridad final?', datos: dat(D.M, D.L),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Quedan 150 mL a 0,5 mol/L.', ecuacion: [n_, ' = 0,5 · 0,15 = ', mol(n0)] }, { texto: 'Con el agua, 300 mL.', ecuacion: [M_, ' = 0,075 / 0,3 = ', molL(x)] }, al.explica], respuesta: al.respuesta }); }
    { const x = 150;
      const al = alternativas(x, [{ v: 300, por: 'cree que hay que poner lo mismo de las dos: {v}' }, { v: 75, por: 'iguala los moles de las dos soluciones: {v}' },
        { v: 600, por: 'arma la proporción al revés: {v}' }, { v: 450, por: 'da el volumen de toda la mezcla: {v}' }], 'D', fmL, Vi);
      E.push({ nivel: 3, titulo: 'Mezcla a pedido', enunciado: '¿Cuántos mililitros de una solución de 2 mol/L hay que mezclar con 300 mL de otra de 0,5 mol/L, del mismo soluto, para que la mezcla quede de 1 mol/L?', datos: dat(D.mez, D.ad),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Con x mL de la primera, los moles se suman y el volumen también.', ecuacion: ['2 · x + 0,5 · 300 = 1 · (x + 300)'] }, { texto: 'Despejo.', ecuacion: ['x = 150 mL'] }, al.explica], respuesta: al.respuesta }); }
    { const Mf = 1180 * 0.36 / 36.5, x = Mf * 10 / 500;
      const al = alternativas(x, [{ v: 10 * 36 / 36.5 * 10 / 500, por: 'olvida la densidad del ácido: {v}' }, { v: Mf, por: 'da la molaridad del ácido del frasco: {v}' },
        { v: 36 * 10 / 500, por: 'diluye el porcentaje como si fuera la molaridad: {v}' }, { v: Mf * 10 / 50, por: 'divide entre 50 mL y no entre 500 mL: {v}' }], 'A', fM, Co);
      E.push({ nivel: 3, titulo: 'Del frasco al matraz', enunciado: 'Se toman 10 mL de HCl concentrado, al 36 % en masa y de densidad 1,18 g/mL, y en un matraz aforado se diluyen con agua hasta 500 mL. ¿Cuál es la molaridad final?', datos: dat(D.M, D.n, 'Masa molar del HCl: M = 36,5 g/mol', D.rho, D.mm, D.dil),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Molaridad del ácido del frasco: tomo 1 L, que son 1000 mL; con la densidad, pesa 1180 g, y el 36 % es HCl.', ecuacion: [`1,18 · 1000 = 1180 g;   1180 · 0,36 / 36,5 ≈ ${f(Mf, 2)} mol/L`] }, { texto: 'Dilución de 10 mL a 500 mL.', ecuacion: [M2, ` ≈ ${f(Mf, 2)} · 10 / 500 ≈ `, molL(fS(x))] }, al.explica], respuesta: al.respuesta }); }
    { const Mm = (0.4 * 100 + 0.2 * 100) / 200, x = Mm * 0.05;
      const al = alternativas(x, [{ v: 0.4 * 0.1 + 0.2 * 0.1, por: 'da los moles de toda la mezcla: {v}' }, { v: 0.4 * 0.05, por: 'usa solo la molaridad de la primera: {v}' },
        { v: 0.2 * 0.05, por: 'usa solo la molaridad de la segunda: {v}' }, { v: (0.4 + 0.2) * 0.05, por: 'suma las molaridades: {v}' }], 'C', x2 => `${fS(x2)} mol`, Nf);
      E.push({ nivel: 3, titulo: 'Una parte de la mezcla', enunciado: 'Se mezclan 100 mL de una solución de 0,4 mol/L con 100 mL de otra de 0,2 mol/L, del mismo soluto. De la mezcla, bien agitada, se toman 50 mL. ¿Cuántos moles de soluto lleva esa parte?', datos: dat(D.mez, D.ad, D.M, D.L),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Molaridad de la mezcla.', ecuacion: [M_, ' = (0,04 + 0,02) / 0,2 = ', molL(Mm)] }, { texto: 'La parte tomada tiene esa misma molaridad.', ecuacion: [n_, ' = 0,3 · 0,05 = ', mol(x)] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const dilucion = {
    id: 'diluir-y-retirar',
    titulo: 'Diluir, retirar y mezclar',
    pregunta: '¿Qué cambia y qué se conserva al agregar agua, sacar una parte o mezclar?',
    temas: ['Dilución y mezcla de soluciones'],
    pieza: 'quim-particulas',
    aprendizaje: 'Al añadir agua, los moles se conservan y la molaridad baja; al retirar una parte, la molaridad no cambia; al mezclar se suman los moles.',
    actividad: 'Agregar agua a un vaso con soluto y contar sus bolitas.',
    // Lee: qué es diluir y las dos preguntas (n y M). No dice qué pasa al sacar una parte (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Jarabe y agua', texto: 'Un jarabe concentrado se prepara para tomar echándole agua: eso es diluir, añadir solvente sin añadir soluto. El vaso queda más suave, pero todo el azúcar del jarabe sigue ahí, repartido en más agua.',
          pieza: 'quim-soluciones', dibujo: OBJ('jarabe', 'Jarabe concentrado y agua') },
        { titulo: 'Dos preguntas', texto: ['De una solución se puede preguntar cuánto soluto tiene en total, ', n_, ' en moles, y qué tan concentrada está, ', M_, ' en mol/L. El volumen ', V_, ', en litros, las une.'],
          ecuacion: [n_, ' = ', M_, ' · ', V_] },
        { titulo: 'Qué mirar', texto: 'En el juego, el segundo vaso recibe agua. Cuenta las bolitas de los dos vasos y lee los moles y la molaridad en cada momento.' },
      ],
    },
    ejemplos: EJEMPLOS_DI,
    juega: {
      consigna: 'Tienes 100 mL de solución con 0,04 mol de soluto. Agrega agua al segundo vaso y cuenta las bolitas.',
      mision: { texto: 'Diluye hasta que la molaridad quede en la cuarta parte de la del inicio.', logrado: v => v.V === 100 * MISION5,
        bien: 'Listo: las mismas 8 bolitas en cuatro veces más volumen. La molaridad bajó igual.' },
      voz: 'Cuenta las bolitas antes y después de agregar agua.',
      leyenda: [{ s: n_, t: 'moles de soluto' }, { s: M_, t: 'molaridad, en mol/L' }, { s: V_, t: 'volumen de solución' }, { s: 'bolita', t: '0,005 mol de soluto (un modelo)' }],
      controles: [{ id: 'V', etiqueta: 'V', color: 'c-i', min: 100, max: 400, paso: 50, inicio: 100, unidad: 'mL', decimales: 0 }],
      dibujo: v => conAgua(v.V),
      lectura: v => { const x = N5 / (v.V / 1000); return [n_, ` = 0,04 mol en ${f(v.V / 1000, 2)} L: `, M_, ig(x, f(x, 3)), molL(f(x, 3))]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Una jarra tiene ${P5.V} mL de agua con azúcar de ${f(P5.M, 2)} mol/L, bien mezclada. Sirves ${P5.sirve} mL en un vaso. ¿Qué molaridad tiene lo que queda en la jarra?`,
      datos: [`Jarra: ${P5.V} mL a ${f(P5.M, 2)} mol/L`, `Se sirven ${P5.sirve} mL; quedan ${P5.queda} mL`, `En la lupa, cada bolita es ${f(BOL5, 3)} mol de azúcar`],
      voz: 'Aquí no se agrega agua: solo se saca una parte.',
      opciones: [
        { id: 'c', texto: `${f(P5.M, 2)} mol/L, la misma de antes`, correcta: true },
        { id: 'baja', texto: `${f(P5.M * P5.queda / P5.V, 2)} mol/L: con el vaso se fue soluto`, error: 'SO10', siFuera: `Es cierto que con el vaso se fue soluto. Pero también se fue volumen, en la misma proporción: quedan menos moles en menos volumen, a ${f(P5.M, 2)} mol/L.` },
        { id: 'sube', texto: `${f(P5.n / (P5.queda / 1000), 3)} mol/L: queda menos volumen`, error: 'SO10', siFuera: `Bien que queda menos volumen. Pero no queda todo el soluto: los ${P5.sirve} mL servidos se llevaron su parte, y la molaridad sigue en ${f(P5.M, 2)} mol/L.` },
      ],
      dibujo: lupa([vaso5('Jarra', P5.V, P5.k), vaso5('Queda', P5.queda, 0, { rotulo: `${P5.queda} mL: ?` })], { flechas: true, alto: 210, separacion: 20,
        alt: `Lupa (un modelo): la jarra con ${P5.V} mL y ${P5.k} bolitas de azúcar; a la derecha, lo que queda después de servir, por averiguar.` }),
      revelar: lupa([vaso5('Jarra', P5.V, P5.k), vaso5('Queda', P5.queda, P5.k - P5.ks), vaso5('Vaso', P5.sirve, P5.ks)], { alto: 210, separacion: 18,
        alt: `Lupa (un modelo): de ${P5.k} bolitas, ${P5.ks} se fueron en los ${P5.sirve} mL servidos y ${P5.k - P5.ks} quedan en ${P5.queda} mL: la misma proporción.` }),
      coincide: `Coincide: quedan ${P5.k - P5.ks} bolitas en ${P5.queda} mL, la misma proporción que ${P5.k} en ${P5.V} mL.`,
      noCoincide: `Quedan ${P5.k - P5.ks} bolitas en ${P5.queda} mL: la misma proporción que ${P5.k} en ${P5.V} mL, ${f(P5.M, 2)} mol/L.`,
    },
    mira: {
      haz: ['Échale agua', 'Compara molaridad y volumen', 'Saca una parte', 'Mezcla dos soluciones'],
      datos: lupa([
        vaso5('Inicio', 100, 8, { particulas: [{ e: 'glu', n: 8, desde: 1 }] }),
        vaso5('Con agua', 400, 8, { particulas: [{ e: 'glu', n: 8, desde: 2 }] }),
        vaso5('Lo que queda', P5.queda, P5.k - P5.ks, { particulas: [{ e: 'glu', n: P5.k - P5.ks, desde: 4 }] }),
      ], { alto: 210, separacion: 18, alt: 'Lupa (un modelo): 100 mL con 8 bolitas; los mismos 8 en 400 mL después de agregar agua; y lo que queda en la jarra de la predicción, 12 bolitas en 200 mL.' }).datos,
      voz: 'Llevemos la cuenta de los moles y de la molaridad, por separado.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Al inicio, 0,04 mol de soluto en 0,1 L de solución: 8 bolitas de 0,005 mol cada una.', ecuacion: [M_, ' = 0,04 / 0,1 = ', molL(0.4)] },
        { estado: { corte: 2 }, texto: 'Con agua hasta 400 mL: las mismas 8 bolitas, más repartidas. Los moles no cambian; la molaridad baja a la cuarta parte.', ecuacion: [M_, ' = 0,04 / 0,4 = ', molL(0.1)] },
        { estado: { corte: 3 }, texto: 'Como los moles no cambian al diluir, el producto de la molaridad por el volumen es el mismo antes y después.', ecuacion: [M1, ' · ', V1, ' = ', M2, ' · ', V2, ':   0,4 · 100 = 0,1 · 400'] },
        { estado: { corte: 4 }, texto: `Al sacar una alícuota, una parte de una solución bien mezclada, se van soluto y volumen en la misma proporción: lo que queda sigue a ${f(P5.M, 2)} mol/L.`, ecuacion: [n_, ` = ${f(P5.M, 2)} · 0,2 = `, mol(P5.M * 0.2), ';   ', M_, ` = 0,06 / 0,2 = `, molL(P5.M)] },
        { estado: { corte: 4 }, texto: 'Al mezclar dos soluciones del mismo soluto, se suman los moles y se divide entre el volumen total.', ecuacion: [M_, ' = ', { frac: [[M1, ' · ', V1, ' + ', M2, ' · ', V2], [V1, ' + ', V2]] }] },
      ],
    },
    regla: {
      texto: 'Al añadir agua, los moles de soluto no cambian y la molaridad baja, así que el producto de la molaridad por el volumen no cambia. Al retirar una parte bien mezclada, la molaridad no cambia; los moles bajan. Al mezclar dos soluciones del mismo soluto, se suman los moles.',
      ecuacion: [{ llave: [M1, ' · ', V1], nota: 'antes' }, ' = ', { llave: [M2, ' · ', V2], nota: 'después' }],
      condicion: 'no hay reacción, pérdidas ni evaporación, y el volumen después es el de toda la solución, no el agua añadida. Al mezclar, los volúmenes se suman solo si el problema lo dice.',
      voz: 'Dos preguntas distintas: cuánto soluto hay y qué tan junto está.',
      dibujo: lupa([vaso5('Antes', 100, 8), vaso5('Después', 400, 8)], { flechas: true, alto: 210, separacion: 20, alt: 'Lupa (un modelo): 100 mL con 8 bolitas de soluto y, después de agregar agua, las mismas 8 bolitas en 400 mL.' }),
    },
    mundo: {
      hecho: 'El Titicaca junta sus sales: pierde su agua al aire',
      parrafos: [
        'Los ríos y la lluvia le traen al lago Titicaca agua dulce, con un poco de sales disueltas. De toda el agua que el lago pierde, más de 90 de cada 100 litros se van por evaporación, y solo una parte pequeña sale por el río Desaguadero.',
        'El agua que se evapora no se lleva las sales: los moles de sal se quedan en el lago y el volumen de agua baja, así que la concentración sube. Por eso el agua del Titicaca tiene cerca de 1 g de sales por litro, más que la de los ríos que la llenan.',
      ],
      pregunta: {
        texto: '¿Qué le pasaría a la sal del lago si dejara de salir agua por el Desaguadero?',
        opciones: [
          { id: 'c', texto: 'Se iría juntando: el lago sería cada vez más salado', correcta: true },
          { id: 'nada', texto: 'Nada: el agua que se evapora se lleva la sal', error: 'QM-EVAPORA-SAL', siFuera: 'Bien que la evaporación saca agua del lago. Pero la sal no se evapora: se queda, y con menos agua y la misma sal, la concentración sube.' },
          { id: 'dulce', texto: 'Se volvería más dulce, por el agua de lluvia', error: 'SO11', siFuera: 'Es cierto que la lluvia y los ríos traen agua. Pero también traen algo de sal, y si el agua solo se va al aire, toda esa sal se queda y se junta.' },
        ],
        porque: 'Al evaporarse, el agua se va y la sal se queda: con los mismos moles en menos volumen, la concentración sube. Sin salida por el río, la sal que entra ya no se iría nunca.',
      },
      fuente: 'Pillco Zolá y otros, HESS 23, 657 (2019); Lima-Quispe y otros, HESS 29, 655 (2025): 93 % por evaporación. Sales: SDSU, 775 a 1030 mg/L.',
    },
    resuelve: { generar: s => resolverDesde(['diluir', 'mezclar', 'agua-para'], s) },
    ahoraTu: { voz: 'Decide primero qué se conserva: los moles o la molaridad.', generar: s => desdeGenerador(['diluir', 'mezclar', 'agua-para'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 6: reaccionar en solución (la misma pregunta de antes, con sus Datos y otra opción) ----------
  // Objeto: la bureta sobre el matraz (quim-soluciones). Juego: NaOH 0,10 mol/L entra en 20 mL de HCl 0,10 mol/L; cada
  // bolita es 0,5 mmol. Cambia: el volumen de base · Debe verse: que reacciona par por par. Se reserva: un ácido que da dos
  // H⁺ (la Predice) y la normalidad (Mira). Errores: QM-COEF, QM-COEF-INV, QM-C1V1, SO15, QU1.
  const BOL6 = 0.5;
  const neutra = vb => {
    const nH = 2, nOH = 0.1 * vb, quedaH = Math.max(0, nH - nOH), sobraOH = Math.max(0, nOH - nH), agua = Math.min(nH, nOH);
    const kH = Math.round(nH / BOL6), kAgua = Math.floor(agua / BOL6 + 1e-9), kOH = Math.floor(sobraOH / BOL6 + 1e-9);
    return { nOH, quedaH, sobraOH, agua, dib: lupa([{ titulo: 'Vaso', forma: 'vaso', nivel: (20 + vb) / 64, rotulo: `${f(20 + vb, 0)} mL`,
      particulas: [{ e: 'H', n: kH - kAgua }, { e: 'OH', n: kOH }, { e: 'H2O', n: kAgua }],
      cuenta: [{ e: 'H', texto: 'H⁺' }, { e: 'OH', texto: 'OH⁻' }, { e: 'H2O', texto: 'H₂O' }] }], { separacion: 26,
      alt: `Lupa (un modelo): 20 mL de HCl con ${f(vb, 0)} mL de NaOH; quedan ${f(quedaH, 1)} mmol de H⁺, sobran ${f(sobraOH, 1)} mmol de OH⁻ y se formaron ${f(agua, 1)} mmol de agua. No se dibujan el Na⁺ ni el Cl⁻.` }) };
  };
  const P6 = { Va: 25, Ma: 0.1, Mb: 0.2, ca: 1, cb: 2 };
  P6.na = P6.Ma * P6.Va; P6.nb = P6.na * P6.cb / P6.ca; P6.Vb = P6.nb / P6.Mb;
  const MISION6 = 20;

  // Ejemplos de la idea 6. Revisados aparte (verif/ejemplos.py): milimoles, coeficientes y equivalentes.
  // Letras correctas de nivel 3: C, E, A, D, B.
  const EJEMPLOS_RE = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Normalidad del sulfúrico', enunciado: 'Una solución de H₂SO₄ tiene 0,3 mol/L. En una neutralización completa, cada H₂SO₄ entrega 2 H⁺. ¿Cuál es su normalidad?', datos: dat(D.N),
      solucion: [{ texto: 'Aquí θ = 2.', ecuacion: [N_, ' = 2 · 0,3 = ', Co('0,6 eq/L')] }], respuesta: [N_, ' = ', Co('0,6 eq/L')] });
    E.push({ nivel: 1, titulo: 'Milimoles de ácido', enunciado: '¿Cuántos milimoles de HCl hay en 25 mL de HCl de 0,2 mol/L?', datos: dat(D.nMV),
      solucion: [{ texto: 'Con el volumen en mL, el producto da milimoles.', ecuacion: [n_, ' = 0,2 · 25 = ', Nf('5 mmol')] }], respuesta: [Nf('5 mmol'), ' de HCl'] });
    E.push({ nivel: 1, titulo: 'Uno a uno', enunciado: '¿Qué volumen de NaOH de 0,1 mol/L neutraliza 20 mL de HCl de 0,1 mol/L? La ecuación es HCl + NaOH → NaCl + H₂O.', datos: dat(D.nMV, D.coef),
      solucion: [{ texto: 'Milimoles de HCl; la ecuación va 1 a 1, así que hacen falta los mismos de NaOH.', ecuacion: ['0,1 · 20 = 2 mmol'] }, { texto: 'Volumen de base.', ecuacion: [V_, ' = 2 / 0,1 = ', mL(20)] }], respuesta: [mL(20), ' de NaOH'] });
    E.push({ nivel: 1, titulo: 'Calcio en un suero', enunciado: 'Un suero tiene CaCl₂ de 0,04 mol/L. ¿Cuántos miliequivalentes de Ca²⁺ hay en 250 mL?', datos: dat(D.nMV, D.meq, 'Cada CaCl₂ trae un Ca²⁺ y dos Cl⁻'),
      solucion: [{ texto: 'Milimoles de Ca²⁺: uno por cada CaCl₂.', ecuacion: ['0,04 · 250 = 10 mmol'] }, { texto: 'Cada Ca²⁺ tiene carga 2.', ecuacion: ['10 · 2 = 20 mEq'] }], respuesta: ['20 mEq de Ca²⁺'] });
    E.push({ nivel: 1, titulo: 'Equivalentes iguales', enunciado: '¿Qué volumen de una base de 0,1 eq/L neutraliza 30 mL de un ácido de 0,2 eq/L?', datos: dat(D.eq),
      solucion: [{ texto: 'Los equivalentes del ácido igualan a los de la base.', ecuacion: [sb(V_, 'B'), ' = 0,2 · 30 / 0,1 = ', mL(60)] }], respuesta: [mL(60), ' de base'] });
    E.push({ nivel: 2, titulo: 'Dos a uno', enunciado: '¿Qué volumen de Ca(OH)₂ de 0,01 mol/L neutraliza 50 mL de HCl de 0,02 mol/L? La ecuación es 2 HCl + Ca(OH)₂ → CaCl₂ + 2 H₂O.', datos: dat(D.nMV, D.coef),
      solucion: [{ texto: 'Milimoles de HCl; la ecuación pide 1 Ca(OH)₂ por cada 2 HCl.', ecuacion: ['0,02 · 50 = 1 mmol;   1 / 2 = 0,5 mmol de Ca(OH)₂'] }, { texto: 'Volumen de base.', ecuacion: [V_, ' = 0,5 / 0,01 = ', mL(50)] }], respuesta: [mL(50), ' de Ca(OH)₂'] });
    E.push({ nivel: 2, titulo: 'La molaridad de un ácido', enunciado: '20 mL de H₂SO₄ se neutralizan con 30 mL de NaOH de 0,2 mol/L. La ecuación es H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O. ¿Cuál es la molaridad del ácido?', datos: dat(D.nMV, D.coef),
      solucion: [{ texto: 'Milimoles de base; cada H₂SO₄ gasta dos NaOH.', ecuacion: ['0,2 · 30 = 6 mmol;   6 / 2 = 3 mmol de H₂SO₄'] }, { texto: 'En 20 mL.', ecuacion: [M_, ' = 3 / 20 = ', molL(0.15)] }], respuesta: [M_, ' = ', molL(0.15)] });
    E.push({ nivel: 2, titulo: 'Un antiácido', enunciado: '¿Qué masa de Mg(OH)₂ neutraliza 100 mL de HCl de 0,1 mol/L? La ecuación es Mg(OH)₂ + 2 HCl → MgCl₂ + 2 H₂O.', datos: dat(D.nMV, D.coef, 'Masa molar del Mg(OH)₂: M = 58 g/mol', D.mmol),
      solucion: [{ texto: 'Milimoles de ácido; la ecuación pide la mitad de Mg(OH)₂.', ecuacion: ['0,1 · 100 = 10 mmol;   10 / 2 = 5 mmol'] }, { texto: 'En gramos.', ecuacion: ['0,005 · 58 = 0,29 g'] }], respuesta: ['0,29 g de Mg(OH)₂'] });
    E.push({ nivel: 2, titulo: 'La normalidad de una base', enunciado: 'Una solución de Ba(OH)₂ tiene 0,05 mol/L y cada unidad aporta 2 OH⁻. ¿Cuál es su normalidad, y qué volumen de ella neutraliza 40 mL de HCl de 0,1 eq/L?', datos: dat(D.N, D.eq),
      solucion: [{ texto: 'Con θ = 2.', ecuacion: [N_, ' = 2 · 0,05 = ', Co('0,1 eq/L')] }, { texto: 'Equivalentes iguales: las dos tienen 0,1 eq/L.', ecuacion: [sb(V_, 'B'), ' = 0,1 · 40 / 0,1 = ', mL(40)] }], respuesta: [Co('0,1 eq/L'), ' y ', mL(40)] });
    E.push({ nivel: 2, titulo: 'Potasio en un suero', enunciado: 'Una solución de K₂SO₄ tiene 0,25 mol/L. ¿Qué volumen de ella contiene 30 mEq de K⁺?', datos: dat(D.nMV, D.meq, 'Cada K₂SO₄ trae dos K⁺'),
      solucion: [{ texto: 'Cada mL tiene 0,25 mmol de K₂SO₄, es decir, 0,5 mmol de K⁺, y cada K⁺ tiene carga 1: 0,5 mEq por mL.' }, { texto: 'Divido.', ecuacion: ['30 / 0,5 = ', mL(60)] }], respuesta: [mL(60)] });
    { const nh = 0.4 * 150, ns = nh / 2, x = ns * 100 / 1000;
      const al = alternativas(x, [{ v: nh * 100 / 1000, por: 'supone que va 1 a 1: {v}' }, { v: nh * 2 * 100 / 1000, por: 'multiplica por 2 en vez de dividir: {v}' },
        { v: ns * 36.5 / 1000, por: 'pesa los milimoles de CaCO₃ con la masa molar del HCl: {v}' }, { v: ns * 100, por: 'deja la masa en miligramos y la llama gramos: {v}' }], 'C', fg);
      E.push({ nivel: 3, titulo: 'Carbonato y ácido', enunciado: '¿Qué masa de CaCO₃ reacciona por completo con 150 mL de HCl de 0,4 mol/L? La ecuación es CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O.', datos: dat(D.nMV, D.coef, 'Masas molares, M: CaCO₃ = 100 g/mol; HCl = 36,5 g/mol', D.mmol),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Milimoles de ácido y, con los coeficientes, de carbonato.', ecuacion: ['0,4 · 150 = 60 mmol;   60 / 2 = 30 mmol'] }, { texto: 'En gramos.', ecuacion: ['0,03 · 100 = 3 g'] }, al.explica], respuesta: al.respuesta }); }
    { const x = 0.5 * 16 / 10;
      const al = alternativas(x, [{ v: x / 2, por: 'divide entre 2: {v}' }, { v: 0.5 * 10 / 16, por: 'invierte los volúmenes: {v}' },
        { v: 2 * x, por: 'multiplica por 2: {v}' }, { v: 0.5 * 16, por: 'da los milimoles como molaridad: {v}' }], 'E', fM, Co);
      E.push({ nivel: 3, titulo: 'Un vinagre titulado', enunciado: '10 mL de vinagre gastan 16 mL de NaOH de 0,5 mol/L hasta el punto de equivalencia. El ácido acético entrega un H⁺ por molécula. ¿Cuál es la molaridad del ácido en el vinagre?', datos: dat(D.nMV, 'CH₃COOH + NaOH → CH₃COONa + H₂O'),
        alternativas: al.alternativas,
        solucion: [{ texto: 'La base gastada da los milimoles de ácido, 1 a 1.', ecuacion: ['0,5 · 16 = 8 mmol'] }, { texto: 'En 10 mL de vinagre.', ecuacion: [M_, ' = 8 / 10 = ', molL(x)] }, al.explica], respuesta: al.respuesta }); }
    { const mNa = 20 * 40 / 1000, x = 100 * mNa / 1;
      const al = alternativas(x, [{ v: 20, por: 'da los milimoles como porcentaje: {v}' }, { v: 100 * 20 * 36.5 / 1000, por: 'pesa los milimoles con la masa molar del HCl: {v}' },
        { v: 100, por: 'cree que toda la muestra es NaOH: {v}' }, { v: x / 10, por: 'corre la coma al pasar a gramos: {v}' }], 'A', fP, Co);
      E.push({ nivel: 3, titulo: 'Una soda impura', enunciado: 'Una muestra de 1 g de NaOH con impurezas que no reaccionan se neutraliza con 20 mL de HCl de 1 mol/L. ¿Qué porcentaje de la muestra es NaOH?', datos: dat(D.nMV, 'HCl + NaOH → NaCl + H₂O', 'Masas molares, M: NaOH = 40 g/mol; HCl = 36,5 g/mol', D.pura),
        alternativas: al.alternativas,
        solucion: [{ texto: 'El ácido gastado da los milimoles de NaOH, 1 a 1.', ecuacion: ['1 · 20 = 20 mmol;   0,02 · 40 = 0,8 g'] }, { texto: 'Sobre 1 g de muestra.', ecuacion: ['0,8 / 1 · 100 = ', pct(80)] }, al.explica], respuesta: al.respuesta }); }
    { const k = 0.2 * 300, ca = 0.15 * 200, x = k + 2 * ca;
      const al = alternativas(x, [{ v: k + ca, por: 'cuenta un solo Cl⁻ en el CaCl₂: {v}' }, { v: k + 4 * ca, por: 'multiplica los Cl⁻ del CaCl₂ también por la carga del Ca²⁺: {v}' },
        { v: k, por: 'cuenta solo el KCl: {v}' }, { v: 2 * x, por: 'suma también los cationes: {v}' }], 'D', x2 => `${fS(x2)} mEq`);
      E.push({ nivel: 3, titulo: 'Cloruro de dos sales', enunciado: 'Se mezclan 300 mL de KCl de 0,2 mol/L con 200 mL de CaCl₂ de 0,15 mol/L. ¿Cuántos miliequivalentes de Cl⁻ tiene la mezcla?', datos: dat(D.nMV, D.meq, 'Cada KCl trae un Cl⁻; cada CaCl₂, dos'),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Milimoles de Cl⁻: uno por KCl y dos por CaCl₂.', ecuacion: ['KCl: 0,2 · 300 = 60 mmol;   CaCl₂: 0,15 · 200 · 2 = 60 mmol'] }, { texto: 'Cada Cl⁻ tiene carga 1: los mEq son los mmol.', ecuacion: ['60 + 60 = 120 mEq'] }, al.explica], respuesta: al.respuesta }); }
    { const nh = 0.2 * 50, nb = 0.2 * 30, x = (nh - nb) / 80;
      const al = alternativas(x, [{ v: (nh - nb) / 50, por: 'divide entre el ácido solo, sin la base: {v}' }, { v: (nh - nb) / 30, por: 'divide entre la base sola: {v}' },
        { v: 0.2, por: 'cree que nada reaccionó: {v}' }, { v: nh / 80, por: 'olvida restar lo que se gastó: {v}' }], 'B', fM, Co);
      E.push({ nivel: 3, titulo: 'El ácido que sobra', enunciado: 'Se mezclan 50 mL de HCl de 0,2 mol/L con 30 mL de NaOH de 0,2 mol/L. ¿Cuál es la molaridad del HCl que sobra en la mezcla?', datos: dat(D.nMV, 'HCl + NaOH → NaCl + H₂O', D.ad, D.M),
        alternativas: al.alternativas,
        solucion: [{ texto: 'Ácido: 10 mmol; base: 6 mmol. Van 1 a 1: sobran 4 mmol de HCl.' }, { texto: 'En 80 mL de mezcla.', ecuacion: [M_, ' = 4 / 80 = ', molL(x)] }, al.explica], respuesta: al.respuesta }); }
    return E;
  })();

  const esteq = {
    id: 'estequiometria-solucion',
    titulo: 'Reaccionar en solución',
    pregunta: '¿Cuánto volumen de una solución reacciona con otra?',
    temas: ['Estequiometría en soluciones', 'Concentración: porcentajes, molaridad, normalidad y molalidad'],
    pieza: 'quim-particulas',
    aprendizaje: 'En solución, los moles de cada reactivo son C · V y reaccionan según los coeficientes; con equivalentes, N · V se iguala.',
    actividad: 'Agregar base a un ácido y contar qué queda en el vaso.',
    // Lee: la bureta, la titulación y los milimoles. No dice cómo entran los coeficientes (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'La bureta', texto: 'Para saber cuánto ácido tiene una muestra, se le agrega poco a poco una base de molaridad conocida desde una bureta, un tubo con marcas y una llave. Cuando el ácido se acaba justo, se lee cuánta base se gastó: eso es una titulación.',
          pieza: 'quim-soluciones', dibujo: OBJ('bureta', 'Bureta sobre un matraz') },
        { titulo: 'Milimoles', texto: 'Con volúmenes chicos conviene contar en milimoles: un milimol, mmol, es la milésima parte de un mol. Si C está en mol/L y V en mL, el producto da milimoles.', ecuacion: ['1 mmol = 0,001 mol'] },
        { titulo: 'Qué mirar', texto: 'En el juego, una base entra en un vaso con ácido. Cada bolita es 0,5 mmol; el Na⁺ y el Cl⁻ no se dibujan. Mira cuántos H⁺ quedan y cuándo empieza a sobrar OH⁻.' },
      ],
    },
    ejemplos: EJEMPLOS_RE,
    juega: {
      consigna: 'Al vaso con 20 mL de HCl 0,10 mol/L le agregas NaOH 0,10 mol/L. Cada OH⁻ se lleva un H⁺ y forma agua.',
      mision: { texto: 'Agrega la base justa: que no quede H⁺ ni sobre OH⁻.', logrado: v => v.v === MISION6,
        bien: 'Listo: el ácido y la base se gastaron justo. Es el punto de equivalencia.' },
      voz: 'Cada OH⁻ se lleva un H⁺: mira cuántos H⁺ quedan.',
      leyenda: [{ s: 'H⁺', t: 'ion del ácido' }, { s: 'OH⁻', t: 'ion de la base: O y H' }, { s: 'H₂O', t: 'agua: O y dos H' }, { s: 'bolita', t: '0,5 mmol (un modelo)' }, { s: n_, t: 'milimoles' }],
      controles: [{ id: 'v', etiqueta: 'NaOH', color: 'c-i', min: 0, max: 40, paso: 5, inicio: 5, unidad: 'mL', decimales: 0 }],
      dibujo: v => neutra(v.v).dib,
      lectura: v => { const x = neutra(v.v); return x.sobraOH > 1e-9 ? [`${f(v.v, 0)} mL: sobran `, n_, ` = ${f(x.sobraOH, 1)} mmol de OH⁻`] : [`${f(v.v, 0)} mL: quedan `, n_, ` = ${f(x.quedaH, 1)} mmol de H⁺`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `¿Qué volumen de NaOH de ${f(P6.Mb, 2)} mol/L neutraliza ${P6.Va} mL de H₂SO₄ de ${f(P6.Ma, 2)} mol/L?`,
      datos: [`H₂SO₄: ${P6.Va} mL a ${f(P6.Ma, 2)} mol/L`, `NaOH: ${f(P6.Mb, 2)} mol/L`, 'Ecuación: H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O'],
      voz: 'Mira los coeficientes antes de igualar.',
      opciones: [
        { id: 'c', texto: `${f(P6.Vb, 1)} mL`, correcta: true },
        { id: 'sin-coef', texto: `${f(P6.na / P6.Mb, 1)} mL`, error: 'QM-COEF', siFuera: `Bien los ${f(P6.na, 1)} mmol de ácido y la base a ${f(P6.Mb, 2)} mol/L. Pero ${f(P6.na / P6.Mb, 1)} mL sería si fueran 1 a 1, y cada H₂SO₄ necesita dos NaOH.` },
        { id: 'c1v1', texto: `${f(P6.Mb * P6.Va / P6.Ma, 1)} mL`, error: 'QM-C1V1', siFuera: `Bien que relacionas volúmenes y molaridades. Pero ${f(P6.Mb * P6.Va / P6.Ma, 1)} mL sale de la fórmula de la dilución al revés, y aquí hay una reacción: se igualan moles con los coeficientes.` },
        { id: 'inv', texto: `${f(P6.na / 2 / P6.Mb, 2)} mL`, error: 'QM-COEF-INV', siFuera: `Bien que usas los coeficientes. Pero al revés: ${f(P6.na / 2 / P6.Mb, 2)} mL divide entre 2, y hacen falta dos NaOH por cada ácido.` },
      ],
      dibujo: OBJ('bureta', 'NaOH sobre H₂SO₄: ¿cuántos mL?'),
      revelar: lupa([{ titulo: `H₂SO₄ ${P6.Va} mL`, forma: 'vaso', nivel: 0.5, particulas: [{ e: 'H', n: 10 }], cuenta: [{ e: 'H', texto: `${f(P6.nb, 0)} mmol H⁺` }] },
        { titulo: `NaOH ${f(P6.Vb, 0)} mL`, forma: 'vaso', nivel: 0.5, particulas: [{ e: 'OH', n: 10 }], cuenta: [{ e: 'OH', texto: `${f(P6.nb, 0)} mmol OH⁻` }] }],
        { separacion: 22, alt: `Lupa (un modelo): el ácido trae ${f(P6.nb, 0)} mmol de H⁺ y la base, ${f(P6.nb, 0)} mmol de OH⁻; cada bolita es 0,5 mmol.` }),
      coincide: `Coincide: ${f(P6.na, 1)} mmol de H₂SO₄ piden ${f(P6.nb, 0)} mmol de NaOH, y a ${f(P6.Mb, 2)} mol/L son ${f(P6.Vb, 0)} mL.`,
      noCoincide: `${f(P6.na, 1)} mmol de H₂SO₄ piden el doble de NaOH, ${f(P6.nb, 0)} mmol: a ${f(P6.Mb, 2)} mol/L son ${f(P6.Vb, 0)} mL.`,
    },
    mira: {
      haz: ['Cuenta la base que hace falta', 'Mide cuánta base echar', 'Cuenta los H⁺ que entrega', 'Hazlo con normalidades'],
      datos: lupa([{ titulo: 'H₂SO₄', forma: 'vaso', nivel: 0.5, particulas: [{ e: 'H', n: 10, desde: 1 }], cuenta: [{ e: 'H', texto: `${f(P6.nb, 0)} mmol H⁺`, desde: 2 }] },
        { titulo: 'NaOH', forma: 'vaso', nivel: 0.5, particulas: [{ e: 'OH', n: 10, desde: 3 }], cuenta: [{ e: 'OH', texto: `${f(P6.nb, 0)} mmol OH⁻`, desde: 3 }] }],
        { separacion: 22, alt: 'Lupa (un modelo): el ácido sulfúrico con sus H⁺ y la base con sus OH⁻, en la misma cantidad.' }).datos,
      voz: 'De volumen a moles, de moles a moles, y de vuelta a volumen.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Moles de ácido: la molaridad por el volumen. Con el volumen en mL, salen milimoles.', ecuacion: [n_, ' = ', M_, ' · ', V_, ` = ${f(P6.Ma, 2)} · ${P6.Va} = `, Nf(`${f(P6.na, 1)} mmol`)] },
        { estado: { corte: 2 }, texto: 'La ecuación pide 2 NaOH por cada H₂SO₄: los coeficientes mandan sobre los volúmenes.', ecuacion: [n_, `(NaOH) = 2 · ${f(P6.na, 1)} = `, Nf(`${f(P6.nb, 0)} mmol`)] },
        { estado: { corte: 3 }, texto: 'Volumen de base: los moles entre la molaridad.', ecuacion: [V_, ' = ', { frac: [n_, M_] }, ` = ${f(P6.nb, 0)} / ${f(P6.Mb, 2)} = `, mL(P6.Vb)] },
        { estado: { corte: 3 }, texto: 'Otra forma de contar: cada H₂SO₄ intercambia θ = 2 H⁺. La normalidad multiplica la molaridad por θ, y en el punto de equivalencia los equivalentes de ácido y de base son iguales.', ecuacion: [N_, ` = 2 · ${f(P6.Ma, 2)} = `, Co(`${f(2 * P6.Ma, 2)} eq/L`)] },
        { estado: { corte: 3 }, texto: `Con normalidades: el NaOH entrega un OH⁻, así que su normalidad es ${f(P6.Mb, 2)} eq/L. Los dos caminos dan el mismo volumen.`, ecuacion: [sb(N_, 'A'), ' · ', sb(V_, 'A'), ' = ', sb(N_, 'B'), ' · ', sb(V_, 'B'), `:   ${f(2 * P6.Ma, 2)} · ${P6.Va} = ${f(P6.Mb, 2)} · ${f(P6.Vb, 0)}`] },
      ],
    },
    regla: {
      texto: 'En solución, los moles de cada reactivo son la molaridad por el volumen, y la ecuación balanceada dice en qué proporción reaccionan. Con equivalentes, la normalidad multiplica la molaridad por θ, y en el punto de equivalencia el ácido y la base aportan los mismos equivalentes.',
      ecuacion: [{ frac: [sb(n_, 'A'), sb('coef', 'A')] }, ' = ', { frac: [sb(n_, 'B'), sb('coef', 'B')] }, SEP, sb(N_, 'A'), ' · ', sb(V_, 'A'), ' = ', sb(N_, 'B'), ' · ', sb(V_, 'B')],
      condicion: 'la reacción es completa y sigue la ecuación escrita; V va en litros, o en mL si los moles van en mmol; θ es lo que intercambia una unidad en esa reacción.',
      voz: 'Los coeficientes mandan sobre los volúmenes.',
    },
    mundo: (() => {
      const mlb = 1.6, grados = mlb / 0.1, meq = mlb / 9;
      return {
        hecho: 'La acidez de la leche se mide con una base',
        parrafos: [
          'La leche fresca ya gasta un poco de base, por sus proteínas y sus sales; cuando se malogra, sus bacterias fabrican ácido láctico y gasta más. En las plantas lecheras, la acidez se mide titulando 10 mL de leche con una base de NaOH de normalidad N/9, una novena de equivalente por litro.',
          ['Cada 0,1 mL de esa base que se gasta es un grado Dornic, °D. Si 10 mL de leche gastan 1,6 mL de base, los equivalentes que reaccionaron son:',
            { linea: [N_, ' · ', V_, ` = 1/9 · ${f(mlb, 1)}`, ig(meq, f(meq, 3)), `${f(meq, 3)} mEq`] },
            `Eso es ${f(grados, 0)} °D, y una leche fresca tiene de 14 a 18 °D: si pasa de ahí, se está agriando y la planta la rechaza.`],
        ],
        pregunta: {
          texto: 'Una muestra de 10 mL de leche gasta 2,5 mL de NaOH N/9. ¿Qué dice eso de la leche?',
          opciones: [
            { id: 'c', texto: '25 °D: está más ácida que una leche fresca', correcta: true },
            { id: 'ml', texto: '2,5 °D: tiene muy poco ácido', error: 'QM-DORNIC', siFuera: 'Bien leídos los mililitros. Pero cada grado son 0,1 mL de base, no 1 mL: 2,5 mL son 25 grados.' },
            { id: 'fresca', texto: 'Es normal: toda leche gasta algo de base', error: 'QM-DORNIC-NORMAL', siFuera: 'Es cierto que toda leche tiene algo de ácido. Pero 2,5 mL son 25 °D, más que los 14 a 18 °D de una leche fresca.' },
          ],
          porque: 'Los equivalentes de base que se gastan son los de ácido que había: cada 0,1 mL de NaOH N/9 es un grado, y 2,5 mL son 25 °D, más que los 14 a 18 °D de la leche fresca.',
        },
        fuente: 'Método Dornic (manuales de control de leche): NaOH N/9 sobre 10 mL, 0,1 mL por grado; leche fresca, de unos 14 a 18 °D.',
      };
    })(),
    resuelve: { generar: s => resolverDesde(['normalidad', 'neutralizar', 'masa-solido'], s) },
    ahoraTu: { voz: 'Primero mira qué piden: normalidad, volumen o masa. Después, qué fórmula de los Datos lo da.', generar: s => desdeGenerador(['normalidad', 'neutralizar', 'masa-solido'], s) },
  };

  // ---------- Glosario (docs/teoria.md §4d y §4g): de 2 a 4 términos con `simple` por idea, 3 ejemplos o más ----------
  // Cada término cae en la primera idea que lo usa (Glosario.porIdea). Ninguno trae la respuesta de una Predice.
  const GLOSARIO = [
    // Idea 1
    { termino: 'sistema disperso', formas: ['sistema disperso', 'sistemas dispersos'], def: 'Mezcla en la que una sustancia está repartida dentro de otra, que hace de medio.',
      ejemplos: ['La leche: grasa repartida en agua.', 'El humo: hollín repartido en el aire.', 'El agua de mar: sales repartidas en agua.'], ver: ['solución', 'coloide', 'suspensión'] },
    { termino: 'solución', formas: ['solución', 'soluciones'], simple: 'Una mezcla pareja en la que lo disuelto no se ve ni se separa.',
      def: 'Mezcla homogénea en la que lo disperso son moléculas o iones sueltos, de menos de 1 nm.',
      ejemplos: ['El té con azúcar.', 'El agua de mar.', 'El aire, una solución de gases.'], ver: ['soluto', 'solvente'] },
    { termino: 'soluto', formas: ['soluto', 'solutos'], simple: 'Lo que se disuelve y queda repartido, como el azúcar en el té.',
      def: 'Componente de una solución que se disuelve en el solvente; suele estar en menor cantidad.',
      ejemplos: ['La sal en una salmuera.', 'El azúcar en una gaseosa.', 'El gas en el agua con gas.'], ver: ['solvente'] },
    { termino: 'solvente', formas: ['solvente', 'solventes'], def: 'Componente que disuelve al soluto; suele estar en mayor cantidad. En esta unidad, casi siempre el agua.',
      ejemplos: ['El agua de una salmuera.', 'El agua del té.', 'La acetona que quita el esmalte.'], ver: ['soluto'] },
    { termino: 'coloide', formas: ['coloide', 'coloides'], simple: 'Una mezcla con gotitas o grupitos que no se separan, como la leche.',
      def: 'Sistema disperso con partículas de 1 a 1000 nm, que no se separan en reposo y desvían la luz.',
      ejemplos: ['La leche.', 'La gelatina.', 'La niebla de una mañana de invierno.'], ver: ['efecto Tyndall'] },
    { termino: 'suspensión', formas: ['suspensión', 'suspensiones'], simple: 'Una mezcla con granos que en reposo se separan, como el agua con tierra.',
      def: 'Sistema disperso con partículas de más de 1000 nm: en reposo se separan y el papel de filtro las retiene.',
      ejemplos: ['El agua de un río después de la lluvia.', 'Un jarabe que dice «agítese antes de usar».', 'Arena recién agitada en agua.'], ver: ['coloide'] },
    { termino: 'efecto Tyndall', def: 'Un haz de luz se ve como una franja al cruzar un coloide, porque sus partículas desvían la luz.',
      ejemplos: ['Los faros de un auto en la niebla.', 'Una linterna que cruza un vaso con unas gotas de leche.', 'Un rayo de sol en un cuarto con polvo.'], ver: ['coloide'] },
    // Idea 2
    { termino: 'solubilidad', simbolo: 'S', simple: 'Lo máximo de una sustancia que cabe disuelto en 100 g de agua.',
      def: 'Masa máxima de una sustancia que se disuelve en 100 g de agua a cierta temperatura.',
      ejemplos: [`KNO₃ a 40 °C: ${fs1(S('KNO3', 40))} g en 100 g de agua.`, `Sal común a 60 °C: ${fs1(S('NaCl', 60))} g en 100 g de agua.`, 'El azúcar se disuelve mucho más en agua caliente.'], ver: ['solución saturada', 'curva de solubilidad'] },
    { termino: 'solución saturada', formas: ['solución saturada', 'soluciones saturadas', 'saturada', 'saturadas', 'saturado', 'saturados'], simple: 'La que ya tiene todo el soluto que le cabe.',
      def: 'Solución que tiene disuelta la máxima cantidad de soluto a esa temperatura; la que tiene menos está insaturada.',
      ejemplos: ['Agua con sal que deja granos en el fondo.', `KNO₃ a 30 °C con ${fs1(S('KNO3', 30))} g en 100 g de agua.`, 'Una miel que empieza a cristalizar.'], ver: ['solubilidad', 'solución sobresaturada'] },
    { termino: 'solución sobresaturada', formas: ['solución sobresaturada', 'soluciones sobresaturadas', 'sobresaturada', 'sobresaturadas'], simple: 'La que tiene disuelto más de lo que le cabe, por un tiempo.',
      def: 'Solución con más soluto que el máximo a esa temperatura. No es estable: con el tiempo, lo sobrante cristaliza.',
      ejemplos: ['La miel, que sale líquida del panal y con las semanas se azucara.', 'Un jarabe de azúcar muy cargado que se enfría sin moverlo.', 'Una solución de acetato de sodio que cristaliza de golpe al tocarla con un cristal.'], ver: ['solución saturada', 'cristalización'] },
    { termino: 'cristalización', formas: ['cristalización', 'cristaliza', 'cristalizar', 'cristalizó'], simple: 'Cuando lo disuelto que ya no cabe se separa como cristales.',
      def: 'Separación de un soluto como sólido ordenado, al enfriar o evaporar una solución que ya no puede tenerlo disuelto.',
      ejemplos: ['El KNO₃ que aparece al enfriar su solución.', 'La sal que queda al secarse el agua de mar.', 'Los granos de una miel azucarada.'], ver: ['solubilidad'] },
    { termino: 'curva de solubilidad', formas: ['curva de solubilidad', 'curvas de solubilidad', 'curva'], def: 'Gráfica de la solubilidad de una sustancia a cada temperatura.',
      ejemplos: [`La del KNO₃ sube de ${fs1(S('KNO3', 0))} g a 0 °C a ${f(S('KNO3', 80), 0)} g a 80 °C.`, 'La de la sal común es casi plana.', 'La de un gas baja al calentar.'], ver: ['solubilidad'] },
    // Idea 3
    { termino: 'concentración', formas: ['concentración', 'concentraciones'], simple: 'Cuánto soluto hay en cada parte de la solución.',
      def: 'Cantidad de soluto en una cantidad fija de solución (o de solvente); no depende de cuánta solución se tome.',
      ejemplos: ['Un suero de 0,9 %.', 'Un ácido de 2 mol/L.', 'Un agua con 1 ppm de flúor.'], ver: ['porcentaje en masa', 'molaridad'] },
    { termino: 'porcentaje en masa', simbolo: '%m/m', local: true, formas: ['porcentaje en masa', '%m/m'], simple: 'Gramos de soluto en cada 100 g de solución.',
      def: 'Masa de soluto entre masa de solución, por 100. La solución incluye el soluto y el solvente.',
      ejemplos: ['20 g de azúcar en 200 g de solución: 10 %.', 'Un ácido de frasco al 36 %.', 'Una salmuera al 15 %.'], ver: ['concentración'] },
    { termino: 'partes por millón', simbolo: 'ppm', formas: ['partes por millón', 'ppm'], simple: 'Miligramos de soluto en un kilo de solución, para cantidades muy chicas.',
      def: 'Masa de soluto, en mg, por kg de solución; en agua, casi lo mismo que mg por litro.',
      ejemplos: ['El flúor del agua potable, menos de 1,5 ppm.', 'Un agua con 50 ppm de nitratos.', 'El plomo, que se mide en centésimas de ppm.'], ver: ['concentración'] },
    { termino: 'porcentaje masa-volumen', simbolo: '%m/v', formas: ['porcentaje masa-volumen', '%m/v', 'm/v'], def: 'Gramos de soluto en cada 100 mL de solución.',
      ejemplos: ['El suero de 0,9 % m/v: 0,9 g de NaCl en 100 mL.', 'Un suero de glucosa de 5 % m/v.', 'Un agua oxigenada de 3 % m/v.'], ver: ['porcentaje en masa'] },
    { termino: 'porcentaje en volumen', simbolo: '%v/v', formas: ['porcentaje en volumen', '%v/v', 'v/v'], def: 'Mililitros de soluto líquido en cada 100 mL de solución.',
      ejemplos: ['Un vinagre de 5 % v/v de ácido acético.', '60 mL de acetona en 250 mL: 24 % v/v.', 'Un enjuague de 20 % v/v.'], ver: ['porcentaje en masa'] },
    // Idea 4
    { termino: 'molaridad', simbolo: 'C', medida: 'mol/L', formas: ['molaridad', 'molaridades'], simple: 'Cuántos moles de soluto hay en cada litro de solución.',
      def: 'Moles de soluto por litro de solución: C = n / V. En los exámenes, «0,5 M» es «0,5 molar».',
      ejemplos: ['0,5 mol en 0,5 L: 1 mol/L.', 'El suero de los hospitales, unos 0,15 mol/L de NaCl.', 'Un ácido de frasco de 12 mol/L.'], ver: ['molalidad', 'matraz aforado'] },
    { termino: 'molalidad', simbolo: 'b', medida: 'mol/kg', formas: ['molalidad'], simple: 'Cuántos moles de soluto hay por cada kilo de solvente.',
      def: 'Moles de soluto entre kilogramos de solvente (no de solución). Muchos libros la escriben m.',
      ejemplos: ['0,5 mol de urea en 2 kg de agua: 0,25 mol/kg.', '0,1 mol de sacarosa en 0,25 kg: 0,4 mol/kg.', 'No cambia si la solución se calienta y se dilata.'], ver: ['molaridad'] },
    { termino: 'matraz aforado', formas: ['matraz aforado', 'matraces aforados'], simple: 'Un frasco con una raya que marca un volumen exacto.',
      def: 'Frasco de vidrio de cuello largo con una marca: llenado hasta ella, tiene un volumen exacto de solución.',
      ejemplos: ['Uno de 250 mL para preparar glucosa.', 'Uno de 1 L para preparar un suero.', 'Uno de 100 mL en un laboratorio escolar.'], ver: ['molaridad'] },
    // Idea 5
    { termino: 'dilución', formas: ['dilución', 'diluciones', 'diluir', 'diluye', 'diluyen', 'diluyes', 'diluida', 'diluido'], simple: 'Echarle solvente a una solución, sin agregar soluto.',
      def: 'Agregar solvente a una solución: los moles de soluto se conservan y la concentración baja.',
      ejemplos: ['Echarle agua a un jarabe concentrado.', '100 mL de 0,6 mol/L llevados a 200 mL.', 'Preparar un ácido suave desde uno de frasco.'], ver: ['concentración', 'alícuota'] },
    { termino: 'alícuota', formas: ['alícuota', 'alícuotas'], simple: 'Una parte que se saca de una solución bien mezclada.',
      def: 'Porción medida de una solución pareja: tiene la misma concentración que el resto, y menos soluto.',
      ejemplos: ['Los 10 mL de leche que se titulan.', 'Un vaso servido de una jarra de jugo.', 'Una muestra de sangre de un análisis.'], ver: ['dilución'] },
    // Idea 6
    { termino: 'milimol', simbolo: 'mmol', formas: ['milimol', 'milimoles', 'mmol'], simple: 'La milésima parte de un mol.',
      def: 'Una milésima de mol. Con la molaridad en mol/L y el volumen en mL, C · V da esa unidad.',
      ejemplos: ['0,2 mol/L por 25 mL: 5 mmol.', '1 mmol = 0,001 mol.', '0,5 mmol en cada bolita del juego.'], ver: ['molaridad'] },
    { termino: 'normalidad', simbolo: 'N', medida: 'eq/L', formas: ['normalidad', 'normalidades'], simple: 'Cuántos equivalentes de un ácido o una base hay en cada litro.',
      def: 'Equivalentes por litro de solución: N = θ · C, con θ lo que intercambia una unidad en la reacción.',
      ejemplos: ['H₂SO₄ de 0,3 mol/L: 0,6 eq/L.', 'NaOH de 0,1 mol/L: 0,1 eq/L.', 'La base N/9 del método Dornic.'], ver: ['miliequivalente', 'punto de equivalencia'] },
    { termino: 'miliequivalente', simbolo: 'mEq', formas: ['miliequivalente', 'miliequivalentes', 'mEq'], simple: 'La milésima parte de un equivalente, para volúmenes chicos.',
      def: 'La milésima parte de un equivalente. En un ion, sus milimoles por su carga.',
      ejemplos: ['10 mmol de Ca²⁺ son 20 mEq.', '60 mmol de Cl⁻ son 60 mEq.', 'Un suero rotulado en mEq/L de sodio.'], ver: ['normalidad'] },
    // De la mesa 3D «El banco del laboratorio» (ninguna idea los estrena).
    { termino: 'enrasar', formas: ['enrasar', 'enrasa', 'enrasada', 'enrasado', 'enrasas'], simple: 'Llenar con agua justo hasta la raya del cuello.',
      def: 'Completar con solvente un matraz aforado hasta que el líquido toque la marca del cuello: ahí el volumen es exacto.',
      ejemplos: ['Las últimas gotas con la piseta, mirando la raya a la altura de los ojos.', 'Un matraz de 250 mL enrasado tiene 250 mL de solución.', 'Si te pasas de la raya, hay que empezar de nuevo.'], ver: ['matraz aforado'] },
    { termino: 'punto de equivalencia', local: true, simple: 'El momento en que el ácido y la base se gastaron justo.',
      def: 'Punto de una titulación en que los equivalentes de base agregados igualan a los del ácido.',
      ejemplos: ['20 mL de NaOH 0,1 mol/L en 20 mL de HCl 0,1 mol/L.', 'El final de la titulación del vinagre.', 'Cuando ya no queda H⁺ ni sobra OH⁻.'], ver: ['normalidad'] },
  ];

  // ---------- Laboratorio (docs/teoria.md §4b): mesas sin preguntas ----------
  // Mezcla: los tres vasos usan la misma escala (600 mL llenan el vaso), para que los niveles se comparen a simple vista.
  const BOL_LAB = 0.01;
  const cMezcla = v => (v.ca * v.va + v.cb * v.vb) / (v.va + v.vb);
  // Las bolitas de A empiezan en su lado y las de B en el otro; se mezclan solas siguiendo 1 − e^(−t/1,2) (modelo
  // cualitativo de difusión). La molaridad final vale cuando ya está pareja.
  const mezclado = v => (v.t === undefined ? 1 : 1 - Math.exp(-v.t / 1.2));
  const h01 = (a, b) => { let x = (Math.imul(a + 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D); x ^= x >>> 12; return (x >>> 0) / 4294967296; };
  const enMezcla = (v, ka, kb) => {
    const fa = v.va / (v.va + v.vb), p = mezclado(v), out = [];
    const sitio = (j, lo, hi) => [lo + (hi - lo) * h01(j, ka * 31 + kb * 97 + 3), 0.08 + 0.84 * h01(j + 1000, ka * 31 + kb * 97 + 5)];
    for (let j = 0; j < ka + kb; j++) {
      const [x0, y0] = j < ka ? sitio(j, 0.06, 0.06 + 0.88 * fa) : sitio(j, 0.06 + 0.88 * fa, 0.94), [x1, y1] = sitio(j + 500, 0.06, 0.94);
      out.push({ e: 'glu', n: 1, x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p });
    }
    return out;
  };
  const mezclaLab = v => {
    const ka = Math.round(v.ca * v.va / 1000 / BOL_LAB), kb = Math.round(v.cb * v.vb / 1000 / BOL_LAB);
    return lupa([
      { titulo: 'A', forma: 'vaso', nivel: v.va / 600, rotulo: `${f(v.ca, 1)} mol/L`, particulas: [{ e: 'glu', n: ka }] },
      { titulo: 'B', forma: 'vaso', nivel: v.vb / 600, rotulo: `${f(v.cb, 1)} mol/L`, particulas: [{ e: 'glu', n: kb }] },
      { titulo: 'Mezcla', forma: 'vaso', nivel: (v.va + v.vb) / 600, rotulo: `${f(cMezcla(v), 2)} mol/L`, particulas: enMezcla(v, ka, kb) },
    ], { alto: 190, separacion: 18, flechas: true, agita: v.t, agitaAmp: 1.5,
      alt: `Vaso A con ${f(v.va, 0)} mL a ${f(v.ca, 1)} mol/L (${ka} bolitas) y vaso B con ${f(v.vb, 0)} mL a ${f(v.cb, 1)} mol/L (${kb} bolitas); la mezcla tiene ${ka + kb} bolitas en ${f(v.va + v.vb, 0)} mL: ${f(cMezcla(v), 3)} mol/L.` });
  };
  const solDe = (sal, T) => MS.solubilidad(sal, Math.max(0, Math.min(80, T)));
  const salLab = v => ejesSol({
    curvas: [{ puntos: curvaDe('KNO3'), rotulo: 'KNO₃', en: [72, 150], discontinua: v.s !== 'KNO3' }, { puntos: curvaDe('NaCl'), discontinua: v.s !== 'NaCl', rotulo: 'NaCl', en: [70, 52] }],
    puntos: [{ x: v.T, y: v.m, rotulo: `${f(v.m, 0)} g`, guias: true }, { x: v.T, y: solDe(v.s, v.T), abierto: true }],
    alt: `Curvas de solubilidad del KNO₃ y del NaCl; el punto marca ${f(v.m, 0)} g a ${f(v.T, 0)} °C y la curva de la sal elegida da ${fs1(solDe(v.s, v.T))} g.`,
  });
  // Mesa «El banco del laboratorio» (Mesa 6, 17 dic 2026; pieza quim-soluciones-3d): seis casos en un banco de
  // laboratorio de colegio, con lo que pasa adentro aumentado (cada bolita es una pareja de iones o una molécula). Todo
  // sale de nucleo/disoluciones3d.js (escena), que usa el motor de plantillas/soluciones: moles, volúmenes, molaridad, %m/v,
  // lo que no cabe a cada temperatura y la cuenta de bolitas. t corre en cámara rápida.
  const CASOS_BANCO = [{ valor: 'matraz', texto: 'Preparar en el matraz' }, { valor: 'diluir', texto: 'Diluir con agua' },
    { valor: 'mezclar', texto: 'Mezclar dos soluciones' }, { valor: 'sal-azucar', texto: 'Sal frente a azúcar' },
    { valor: 'saturar', texto: 'Lo que ya no cabe' }, { valor: 'suero', texto: 'Sal en un litro' }];
  const cacheBanco = new Map();
  const banco = v => {
    const k = `${v.caso}|${v.m}|${v.t}`;
    let r = cacheBanco.get(k);
    if (!r) { if (cacheBanco.size > 800) cacheBanco.clear(); r = S3().escena({ caso: v.caso, m: v.m, t: v.t }); cacheBanco.set(k, r); }
    return r;
  };
  const Mol = x => `${f(x, 2)} M`, gr = x => `${f(x, 1)} g`;
  function rotulosBanco(v, e) {
    const x = e.valores;
    if (v.caso === 'matraz') return [{ donde: 'balanza', texto: e.fase === 'pesar' || e.balanza.g > 0 ? gr(e.balanza.g) : '' },
      { donde: 'dentro0', texto: e.particulas.length ? `n = ${f(x.n, 3)} mol` : '', color: 'c-f' },
      { donde: 'nivel0', texto: x.V > 0 ? `V = ${f(x.V, 0)} mL` : '', color: 'c-i' },
      { donde: 'arriba0', texto: e.fase === 'lista' ? `C = ${Mol(x.C)}` : '', color: 'c-o' }];
    if (v.caso === 'diluir') return [{ donde: 'arriba0', texto: `C₁ = ${Mol(x.C1)}`, color: 'c-o' },
      { donde: 'monton1', texto: `n = ${f(x.n, 3)} mol`, color: 'c-f' }, { donde: 'nivel1', texto: `V = ${f(x.V, 0)} mL`, color: 'c-i' },
      { donde: 'arriba1', texto: `C = ${f(x.C, 3)} M`, color: 'c-o' }];
    if (v.caso === 'mezclar') return [{ donde: 'arriba0', texto: `A: ${Mol(x.C1)}`, color: 'c-o' }, { donde: 'arriba1', texto: `B: ${Mol(x.CB)}`, color: 'c-o' },
      { donde: 'nivel2', texto: x.V > 0 ? `V = ${f(x.V, 0)} mL` : '', color: 'c-i' },
      { donde: 'arriba2', texto: e.fase === 'vierte' ? '' : `C = ${f(x.C, 3)} M`, color: 'c-o' }];
    if (v.caso === 'sal-azucar') return [{ donde: 'arriba0', texto: `${f(x.nIones * x.disuelto, 2)} mol de iones`, color: 'c-f' },
      { donde: 'arriba1', texto: `${f(x.nAzucar * x.disuelto, 3)} mol de azúcar`, color: 'c-f' }];
    if (v.caso === 'saturar') return [{ donde: 'termo', texto: `T = ${f(x.T, 0)} °C`, color: 'c-h' },
      { donde: 'monton0', texto: x.solido > 0 ? `sin disolver: ${gr(x.solido)}` : 'todo disuelto' },
      { donde: 'arriba0', texto: `caben ${gr(x.cabe)}` }];
    return [{ donde: 'arriba0', texto: `%m/v = ${f(x.pctMV, 1)} %`, color: 'c-o' },
      { donde: 'dentro0', texto: `n = ${f(x.n * x.disuelto, 2)} mol`, color: 'c-f' }];
  }
  function altBanco(v, e) {
    const x = e.valores, u = `Cada bolita es una pareja de iones o una molécula y vale ${f(e.unidad, 4)} mol (esquema, muy aumentado).`;
    if (v.caso === 'matraz') return `Preparar en el matraz: ${v.m} g de sulfato de cobre anhidro, CuSO₄ (159,5 g/mol), son ${f(x.n, 4)} mol; con agua hasta la marca de 250 mL, ${f(x.C, 3)} M. Ahora hay ${f(x.V, 0)} mL. ${u}`;
    if (v.caso === 'diluir') return `Diluir con agua: 100 mL de sulfato de cobre ${f(x.C1, 3)} M tienen ${f(x.n, 4)} mol; con agua hasta ${f(x.V, 0)} mL queda ${f(x.C, 4)} M, más claro. Los moles no cambian. ${u}`;
    if (v.caso === 'mezclar') return `Mezclar: 100 mL de ${f(x.C1, 3)} M y 200 mL de 0,1 M del mismo soluto suman ${f(x.nA + x.nB, 4)} mol en 300 mL: ${f(x.C, 4)} M. Ya hay ${f(x.V, 0)} mL en el vaso. ${u}`;
    if (v.caso === 'sal-azucar') return `Sal frente a azúcar: ${v.m} g de cada uno en 200 mL de agua. La sal da ${f(x.nIones, 3)} mol de iones, cada uno rodeado de agua; el azúcar, ${f(x.nAzucar, 4)} mol de moléculas enteras. ${u}`;
    if (v.caso === 'saturar') return `Lo que ya no cabe: ${v.m} g de nitrato de potasio en 50 g de agua a ${f(x.T, 0)} °C. Caben ${f(x.cabe, 1)} g; ${x.solido > 0 ? `quedan ${f(x.solido, 1)} g al fondo` : 'todo está disuelto'}. ${u}`;
    return `Sal en un litro: ${v.m} g de sal en 1000 mL de agua dan ${f(x.pctMV, 2)} % en masa-volumen y ${f(x.n, 4)} mol. El suero fisiológico lleva 0,9 %. ${u}`;
  }
  const maxBanco = new Map();
  const bancoLab = v => {
    const e = banco(v), k = `${v.caso}|${v.m}`;
    if (!maxBanco.has(k)) maxBanco.set(k, Math.max(banco(Object.assign({}, v, { t: 0 })).particulas.length, banco(Object.assign({}, v, { t: 10 })).particulas.length));
    return { datos: { caso: v.caso, m: v.m, t: v.t, escena: e, maxParticulas: maxBanco.get(k), rotulos: rotulosBanco(v, e), alt: altBanco(v, e) } };
  };
  const lecturaBanco = v => {
    const e = banco(v), x = e.valores;
    if (v.caso === 'matraz') {
      if (e.fase === 'pesar') return [`Pesando: ${gr(x.gBal)} de ${v.m} g`];
      return [n_, ` = ${f(x.n, 3)} mol`, SEP, V_, ` = ${f(x.V, 0)} mL`].concat(e.fase === 'lista' ? [SEP, M_, ` = ${Mol(x.C)}`] : []);
    }
    if (v.caso === 'diluir' || v.caso === 'mezclar') return [n_, ` = ${f(x.n, 3)} mol`, SEP, V_, ` = ${f(x.V, 0)} mL`, SEP, M_, ` = ${f(v.caso === 'diluir' ? x.C : x.Cahora, 3)} M`];
    if (v.caso === 'sal-azucar') return ['Sal: ', Nf(`${f(x.nIones * x.disuelto, 2)} mol`), ' de iones', SEP, 'azúcar: ', Nf(`${f(x.nAzucar * x.disuelto, 3)} mol`)];
    if (v.caso === 'saturar') return [T_, ` = ${f(x.T, 0)} °C`, SEP, `caben ${gr(x.cabe)}`, SEP, x.solido > 0 ? `sobran ${gr(x.solido)}` : 'todo disuelto'];
    return [Co('%m/v'), ` = ${f(x.pctMV, 1)} %`, SEP, n_, ` = ${f(x.n * x.disuelto, 2)} mol`];
  };
  const igual = (a, b) => a.caso === b.caso && a.m === b.m && a.t === b.t;
  const mesaBanco = {
    id: 'banco-laboratorio', titulo: 'El banco del laboratorio', pieza: 'quim-soluciones-3d',
    consigna: 'Elige un caso; el tiempo corre rápido. Cada bolita es una pareja de iones o una molécula. Cambia la masa y mira el color.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: CASOS_BANCO, inicio: 'matraz' },
      { id: 'm', etiqueta: 'Soluto, m', min: 1, max: 40, paso: 1, inicio: 20, unidad: 'g', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 10, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: bancoLab,
    lectura: lecturaBanco,
    // Retos comprobados con el motor que arma la escena (docs/teoria.md §4d).
    invitaciones: [
      { texto: 'Prepara en el matraz sulfato de cobre 0,50 M y espera a que quede enrasado.',
        logrado: v => v.caso === 'matraz' && banco(v).fase === 'lista' && Math.abs(banco(v).valores.C - 0.5) < 0.01,
        bien: '20 g son 0,125 mol; en 0,250 L de solución dan 0,50 M.',
        pista: 'El CuSO₄ anhidro tiene 159,5 g/mol: masa = 0,50 · 0,250 · 159,5.',
        testigo: [{ caso: 'matraz', m: 20, t: 9 }] },
      { texto: 'Guarda dos matraces enrasados con distinta masa: ¿cuál quedó más azul?',
        logrado: (v, gs) => v.caso === 'matraz' && banco(v).fase === 'lista' && gs.some(g => igual(g, v))
          && gs.some(g => g.caso === 'matraz' && g.m !== v.m && banco(g).fase === 'lista'),
        bien: 'Más gramos en los mismos 250 mL: más moles por litro y un azul más hondo.',
        pista: 'Guarda uno con 10 g ya enrasado; cambia la masa y guarda otro.',
        testigo: [{ caso: 'matraz', m: 10, t: 9 }, { caso: 'matraz', m: 30, t: 9 }] },
      { texto: 'Al diluir, pausa cuando el vaso tenga el doble del volumen inicial.',
        logrado: v => v.caso === 'diluir' && Math.abs(banco(v).valores.V - 200) < 6,
        bien: 'Las mismas bolitas en el doble de agua: la mitad de molaridad.',
        pista: 'Empieza con 100 mL: pausa cerca de 200 mL.',
        testigo: [{ caso: 'diluir', m: 20, t: 2.3 }] },
      { texto: 'Disuelve del todo 30 g de sal y 30 g de azúcar: ¿cuál suelta más bolitas?',
        logrado: v => v.caso === 'sal-azucar' && v.m === 30 && banco(v).fase === 'lista',
        bien: 'La sal, unas doce veces más: cada NaCl pesa menos y se parte en dos iones.',
        testigo: [{ caso: 'sal-azucar', m: 30, t: 8 }] },
      { texto: 'Calienta el KNO₃ y pausa justo cuando se disuelve el último cristal.',
        logrado: v => v.caso === 'saturar' && v.t > 0 && banco(v).valores.solido === 0
          && banco(Object.assign({}, v, { t: Math.round((v.t - 0.1) * 10) / 10 })).valores.solido > 0,
        bien: 'A esa temperatura la solución queda saturada justo: la curva de solubilidad pasa por ese punto.',
        pista: 'Con 30 g, mira el montón entre 30 °C y 40 °C.',
        testigo: [{ caso: 'saturar', m: 30, t: 5.6 }] },
      { texto: 'Prepara un litro de agua con sal como el suero fisiológico: 0,9 %.',
        logrado: v => v.caso === 'suero' && Math.abs(banco(v).valores.pctMV - 0.9) < 1e-9,
        bien: '9 g en 1000 mL. El agua de mar trae unos 35 g por litro.',
        testigo: [{ caso: 'suero', m: 9, t: 8 }] },
    ],
  };

  const LAB = [
    mesaBanco,
    {
      id: 'mezcla-dos', titulo: 'Mezcla dos soluciones', pieza: 'quim-particulas',
      consigna: 'Recién vertidas, A y B se mezclan solas en el tercer vaso. Elige sus molaridades y volúmenes, y mira cuándo la mezcla queda pareja.',
      controles: [
        { id: 'ca', etiqueta: 'C de A', color: 'c-o', min: 0.1, max: 0.4, paso: 0.1, inicio: 0.2, unidad: 'mol/L', decimales: 1 },
        { id: 'va', etiqueta: 'V de A', color: 'c-i', min: 100, max: 300, paso: 100, inicio: 200, unidad: 'mL', decimales: 0 },
        { id: 'cb', etiqueta: 'C de B', color: 'c-o', min: 0.1, max: 0.4, paso: 0.1, inicio: 0.4, unidad: 'mol/L', decimales: 1 },
        { id: 'vb', etiqueta: 'V de B', color: 'c-i', min: 100, max: 300, paso: 100, inicio: 100, unidad: 'mL', decimales: 0 },
        { id: 't', etiqueta: 't', min: 0, max: 6, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } },
      ],
      dibujo: v => mezclaLab(v),
      lectura: v => [`Mezclado ${f(100 * mezclado(v), 0)} %; al final `, M_, ` = ${f(cMezcla(v), 3)} mol/L`],
      invitaciones: [
        { texto: 'Consigue una mezcla de 0,25 mol/L con A y B de molaridades distintas.', logrado: v => v.ca !== v.cb && Math.abs(cMezcla(v) - 0.25) < 1e-9,
          bien: 'Se suman los moles, no las molaridades. ¿Hay otra pareja que dé 0,25?' },
        { texto: 'Haz que la mezcla quede justo a la mitad entre A y B.', logrado: v => v.ca !== v.cb && Math.abs(cMezcla(v) - (v.ca + v.cb) / 2) < 1e-9,
          bien: 'Solo pasa con volúmenes iguales. ¿Y si B tuviera el triple?' },
        { texto: 'Con A a 0,1 mol/L, logra que la mezcla pase de 0,3 mol/L.', logrado: v => v.ca === 0.1 && cMezcla(v) > 0.3,
          bien: 'B tiene que poner mucho más volumen. Aun así, nunca llega a 0,4 mol/L.' },
        { texto: 'Pausa la mezcla cuando ya esté casi pareja: más del 95 % mezclado.', logrado: v => mezclado(v) > 0.95,
          bien: 'Ya no se distingue qué bolita vino de A: recién ahí vale esa molaridad.', pista: 'Espera a que la lectura pase del 95 % y pausa; ajusta t con − y +.' },
        { texto: 'Guarda dos mezclas con la misma molaridad y distinto volumen total.',
          logrado: (v, guardados) => guardados.some(g => g.va + g.vb !== v.va + v.vb && Math.abs(cMezcla(g) - cMezcla(v)) < 1e-9)
            && guardados.some(g => g.ca === v.ca && g.va === v.va && g.cb === v.cb && g.vb === v.vb),
          bien: 'La misma molaridad, distinta cantidad de soluto: C no cuenta cuánto hay.' },
      ],
    },
    {
      id: 'dos-sales', titulo: 'Dos sales en la curva', pieza: 'ejes',
      consigna: 'Elige la sal y mueve el punto: temperatura y masa echada en 100 g de agua. ¿Cuál se separa al enfriar?',
      controles: [
        { id: 's', etiqueta: 'Sal', opciones: [{ valor: 'KNO3', texto: 'KNO₃' }, { valor: 'NaCl', texto: 'NaCl' }] },
        { id: 'T', etiqueta: 'T', color: 'c-h', min: 0, max: 80, paso: 5, inicio: 60, unidad: '°C', decimales: 0 },
        { id: 'm', etiqueta: 'm', min: 5, max: 175, paso: 5, inicio: 100, unidad: 'g', decimales: 0 },
      ],
      dibujo: v => ({ datos: salLab(v), estado: {} }),
      lectura: v => { const s = solDe(v.s, v.T); return [`${v.s === 'KNO3' ? 'KNO₃' : 'NaCl'} a `, gC(f(v.T, 0)), `: ${v.m <= s ? `caben ${fs1(s - v.m)} g más` : `sobran ${fs1(v.m - s)} g`}`]; },
      arrastres: [{ id: 'punto', etiqueta: 'punto (temperatura, masa echada)',
        donde: v => { const g = EJ(salLab(v)); return { x: g.X(v.T), y: g.Y(v.m) }; },
        mover: (pt, v) => { const q = xyEn(salLab(v), pt); return { T: q.x, m: q.y }; } }],
      invitaciones: [
        { texto: 'Pon el punto justo sobre la curva de solubilidad: solución saturada.', logrado: v => Math.abs(v.m - solDe(v.s, v.T)) < 2.5,
          bien: 'Sobre la curva no cabe ni un gramo más. ¿Qué pasa si enfrías un poco?' },
        { texto: 'Con NaCl, haz que sobre sal sin disolver.', logrado: v => v.s === 'NaCl' && v.m > solDe(v.s, v.T),
          bien: 'Con la sal común, calentar casi no ayuda: su curva es casi plana.' },
        { texto: 'Busca la menor temperatura que disuelve 50 g de KNO₃ por completo.', logrado: v => v.s === 'KNO3' && v.m === 50 && v.T >= 5 && solDe('KNO3', v.T) >= 50 && solDe('KNO3', v.T - 5) < 50,
          bien: 'Cinco grados menos y ya sobra sólido. La curva manda.' },
        { texto: 'Guarda dos casos de KNO₃ con la misma masa: uno disuelto y otro con sólido.',
          logrado: (v, guardados) => v.s === 'KNO3' && guardados.some(g => g.s === 'KNO3' && g.m === v.m && (g.m <= solDe('KNO3', g.T)) !== (v.m <= solDe('KNO3', v.T)))
            && guardados.some(g => g.s === v.s && g.T === v.T && g.m === v.m),
          bien: 'La misma masa, otra temperatura: enfriar separa el KNO₃.' },
      ],
    },
  ];

  // ---------- La unidad ----------
  const LETRAS_U = { m: 'masa, en g', m_sto: 'masa de soluto', m_ste: 'masa de solvente', m_sol: 'masa de la solución', V: 'volumen', V_sol: 'volumen de la solución',
    V_sto: 'volumen de soluto líquido', v: 'volumen, en las etiquetas %m/v y %v/v', n: 'cantidad de sustancia, en mol', n_sto: 'moles de soluto', n_ste: 'moles de solvente', C: 'molaridad (concentración molar), en mol/L', M: 'masa molar, en g/mol',
    b: 'molalidad, en mol/kg', 'ρ': 'densidad de la solución', S: 'solubilidad, en g por 100 g de agua', T: 'temperatura, en °C', N: 'normalidad, en eq/L',
    'θ': 'lo que intercambia una unidad en la reacción', X: 'fracción molar', t: 'tiempo, en minutos o segundos',
    A: 'el ácido o un reactivo', B: 'la base o el otro reactivo', n_A: 'moles del reactivo A', n_B: 'moles del reactivo B', N_A: 'normalidad de A', N_B: 'normalidad de B',
    V_A: 'volumen de A', V_B: 'volumen de B', x: 'el volumen que se busca' };
  const HISTORIA = {
    texto: 'Algunas mezclas se ven uniformes y, sin embargo, se comportan distinto al atravesar una membrana. En 1861, Thomas Graham estudió esa diferencia y separó los coloides de los cristaloides. Cás tarde, van ’t Hoff relacionó las disoluciones diluidas con leyes cuantitativas. Separar cantidad de soluto, volumen y tamaño de partícula explica por qué diluir, filtrar y dializar son operaciones diferentes.',
    pregunta: '¿Cómo sabrías si un líquido transparente lleva algo disuelto?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §3.3 y §11.5', url: 'https://openstax.org/books/chemistry-2e/pages/3-3-molarity' },
  };
  const PROBAR = { P1, P2, P3, P4, P5, P6, S, GLU, RHO4, MISION2, MISION3, MISION4, MISION5, MISION6, cMezcla, solDe, pintar };
  return {
    unidad: 'quimica.soluciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/soluciones/motor.js', '/plantillas/soluciones-practica/motor.js', '/nucleo/elementos.js',
      '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-soluciones.js', '/nucleo/kit/piezas/ejes.js',
      '/nucleo/disoluciones3d.js', '/nucleo/kit/piezas/quim-soluciones-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/soluciones.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: { 'banco-laboratorio': ['concentracion', 'diluir-y-retirar', 'curva-solubilidad', 'porcentajes'], 'mezcla-dos': ['diluir-y-retirar'], 'dos-sales': ['curva-solubilidad'] },
    ideas: [dispersos, solubilidad, porcentajes, concentracion, dilucion, esteq],
    _probar: PROBAR,
  };
});
