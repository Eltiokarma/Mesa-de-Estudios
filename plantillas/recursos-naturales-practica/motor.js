/*
 * Motor de la práctica «Petróleo y recursos naturales» (recursos-naturales-practica): arma cada caso de los 16 tipos de
 * quimica.recursos-naturales. Lo usan el generador (generador.js) y la teoría (contenido/teoria/quimica/
 * recursos-naturales.js: «Ahora tú» y «Así se resuelve»). Sin DOM.
 *
 * construir(tipo, rng, banco) → { correcta, clave, errores (3 o 4), enunciado, pregunta, datos, solucion, pasos,
 *   respuesta, _datos }. La última línea de `solucion` es la ecuación o la cadena. banco 'ahoraTu' (práctica y «Ahora
 *   tú») o 'resuelve' (otros casos, para que «Así se resuelve» no repita ninguno).
 * Errores: QA (docs/investigacion/quimica-ambiente-ideas-erroneas.md), documentados; los QM- son hipótesis.
 * Modelos declarados en el enunciado o en Datos: los intervalos de las fracciones, el promedio por volumen de dos
 * gasolinas y el balance global de la combustión con poco O₂ (primero se forma el agua). Las cantidades son del
 * problema, no de una refinería ni de una mina.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorRecursosPractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'recursos-naturales-practica', UNIDAD = 'quimica.recursos-naturales';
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

  // ---------- Números ----------
  const limpio = x => +(+x).toFixed(6);
  // Coma decimal y miles con espacio desde cinco cifras, como en toda la app.
  const n = (x, d = 3) => { const s = String(+limpio(x).toFixed(d)), [e, dec] = s.split('.'); return (e.replace('-', '').length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e) + (dec ? ',' + dec : ''); };
  const cabe = (x, d = 1) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const pot = k => `10${String(k).split('').map(c => SUP[c]).join('')}`;
  const pl = (k, uno, varios) => `${n(k)} ${k === 1 ? uno : varios}`;

  const DOC = ['QA10', 'QA13'];
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC.includes(id) ? 'documentado' : 'hipotesis', fuente: DOC.includes(id) ? 'docs/investigacion/quimica-ambiente-ideas-erroneas.md' : null } : null);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion: [ecuacion] } : { tipo, texto });
  const caso = (o, tipo) => Object.assign({ clave: o.correcta, respuesta: o.correcta }, o, { _datos: Object.assign({ tipo }, o._datos) });
  const SUB = '₀₁₂₃₄₅₆₇₈₉', sub = k => (k === 1 ? '' : String(k).split('').map(c => SUB[+c]).join(''));
  const CH = (c, h) => `C${sub(c)}H${sub(h)}`, masaCH = (c, h) => 12 * c + h;
  const ALC = ['', 'metano', 'etano', 'propano', 'butano', 'pentano', 'hexano', 'heptano', 'octano'];

  // ---------- Líneas de Datos ----------
  const D = {
    frac: 'Gases, hasta 30 °C; gasolina, 30 a 200; queroseno, 150 a 275; diésel, 250 a 350; residuo, desde 350',
    sep: 'Separar: repartir moléculas que ya estaban. Transformar: romper o reacomodar enlaces',
    craq: 'Craqueo: una molécula grande se rompe en otras más chicas, sin perder átomos',
    oct: 'Escala de octanaje: isooctano, 100; heptano, 0. La mezcla patrón se mide en volumen',
    det: 'Detonación: la mezcla de gasolina y aire se enciende sola antes de tiempo',
    mez: 'Modelo: el octanaje de una mezcla es el promedio de sus gasolinas según el volumen de cada una',
    comp: 'Combustión completa: todo el C pasa a CO₂ y todo el H, a H₂O',
    glob: 'Balance global: todo el H pasa a H₂O; el O que queda se reparte entre CO₂ y CO',
    ley: 'Ley: parte de la mena que es metal. Recuperación: parte de ese metal que se logra sacar',
    met: 'Concentrar: juntar el mineral. Reducir: quitarle el oxígeno al metal. Refinar: quitarle impurezas',
  };

  // =====================================================================================================================
  // Idea 1: la torre de la refinería
  const FRAC = [['gases', -Infinity, 30], ['gasolina', 30, 200], ['queroseno', 150, 275], ['diésel', 250, 350], ['residuo', 350, Infinity]];
  const mayus = t => t[0].toUpperCase() + t.slice(1);
  function fracPlato(rng, banco) {
    const t = rng.elegir(banco === 'resuelve' ? [85, 165, 260, 330, 195, 225] : [60, 90, 110, 140, 160, 175, 190, 210, 230, 245, 255, 265, 290, 310, 335]);
    const h = FRAC.filter(x => t >= x[1] && t <= x[2]).map(x => x[0]), nom = l => mayus(l.join(' y ')), dos = h.length === 2;
    const inter = x => `${x[1] === -Infinity ? 'hasta 30' : x[2] === Infinity ? 'desde 350' : `de ${x[1]} a ${x[2]}`} °C`;
    const pares = [['gasolina', 'queroseno'], ['queroseno', 'diésel']].filter(p => p.join() !== h.join());
    const errores = [...FRAC.filter(x => !h.includes(x[0])).map(x => err('QM-FRACCION-VECINA', nom([x[0]]), `El tramo ${x[0] === 'gasolina' ? 'de la gasolina' : x[0] === 'gases' ? 'de los gases' : `del ${x[0]}`} va ${inter(x)}: ${n(t)} °C queda fuera.`)),
      ...(dos ? h.map(x => err('QM-FRACCION-PUNTO', `Solo ${x}`, `El plato a ${n(t)} °C cae también en el tramo de la otra fracción: ahí los dos tramos se traslapan.`)) : []),
      ...pares.map(p => err('QM-FRACCION-VECINA', nom(p), `Esas dos se juntan entre ${p[0] === 'gasolina' ? '150 y 200' : '250 y 275'} °C, y el plato está a ${n(t)} °C.`))];
    return caso({ correcta: nom(h), errores, enunciado: [`Un plato de la torre de destilación está a ${n(t)} °C.`], pregunta: ['¿Qué se recoge en él?'], datos: [D.frac],
      solucion: [dos ? `Esa temperatura cae en dos tramos a la vez, el de ${h[0] === 'gasolina' ? 'la gasolina' : 'el queroseno'} y el de ${h[1] === 'diésel' ? 'el diésel' : 'el queroseno'}: se recogen las dos fracciones.`.replace('de el', 'del').replace('de el', 'del') : 'Esa temperatura cae dentro de un solo tramo. Los demás empiezan más arriba o terminan antes.', `${n(t)} °C → ${h.join(' y ')}`],
      pasos: [paso('pide', 'Piden qué fracción, o qué fracciones, se condensan en un plato a esa temperatura.'), paso('datos', `El plato está a ${n(t)} °C, y tengo los cinco tramos de temperatura.`), paso('regla', 'Una fracción ocupa un tramo de temperaturas y no un punto. Se recoge en todos los platos que caen dentro de su tramo.', 'inicio del tramo ≤ T ≤ fin del tramo'),
        paso('aplica', `Reviso los tramos uno por uno: ${h.map(x => { const q = FRAC.find(y => y[0] === x); return `${n(t)} está entre ${q[1]} y ${q[2]}, el de ${x === 'gasolina' ? 'la gasolina' : x}`; }).join('; también ')}.`), paso('sentido', dos ? 'Salen dos porque sus tramos se traslapan. Por eso ninguna fracción sale como una sustancia pura.' : 'Sale una sola: el plato está lejos de los bordes donde dos tramos se traslapan.')],
      _datos: { t } }, 'frac-plato');
  }
  const PROCESO = {
    separa: { ahoraTu: ['Recoger en un plato lo que se condensa a 170 °C', 'Quitar por reposo el agua que viene con el crudo', 'Destilar otra vez el residuo, con menos presión', 'Dejar salir los gases por el tope de la torre'], resuelve: ['Filtrar la arena que trae el crudo', 'Enfriar el vapor de la torre para recoger gasolina'] },
    transforma: { ahoraTu: ['Partir C₁₂H₂₆ en C₇H₁₆ y C₅H₁₀', 'Quemar parte del gas en el horno de la torre', 'Convertir heptano en un isómero ramificado', 'Unir dos moléculas de C₄H₈ en una de C₈H₁₆'], resuelve: ['Convertir hexano en benceno e hidrógeno', 'Romper residuo pesado con calor y catalizador'] },
  };
  const RAZON = {
    'Recoger en un plato lo que se condensa a 170 °C': 'solo cambia el estado, porque lo que era vapor se vuelve líquido', 'Quitar por reposo el agua que viene con el crudo': 'el agua y el crudo salen como estaban, cada uno por su lado', 'Destilar otra vez el residuo, con menos presión': 'con menos presión hierve antes, pero sus moléculas son las mismas', 'Dejar salir los gases por el tope de la torre': 'los gases ya venían en el crudo', 'Filtrar la arena que trae el crudo': 'la arena y el crudo salen como estaban', 'Enfriar el vapor de la torre para recoger gasolina': 'el vapor se vuelve líquido con las mismas moléculas',
    'Partir C₁₂H₂₆ en C₇H₁₆ y C₅H₁₀': 'aparecen dos moléculas que no estaban', 'Quemar parte del gas en el horno de la torre': 'el gas se vuelve CO₂ y H₂O', 'Convertir heptano en un isómero ramificado': 'los mismos átomos quedan unidos de otra manera', 'Unir dos moléculas de C₄H₈ en una de C₈H₁₆': 'dos moléculas forman una nueva', 'Convertir hexano en benceno e hidrógeno': 'salen dos sustancias que no estaban', 'Romper residuo pesado con calor y catalizador': 'las cadenas largas se rompen en otras más cortas',
  };
  function fracProceso(rng, banco) {
    const pide = rng.elegir(['separa', 'transforma']), otro = pide === 'separa' ? 'transforma' : 'separa', q = rng.elegir(PROCESO[pide][banco]);
    const errores = rng.barajar([...PROCESO[otro].ahoraTu, ...(banco === 'resuelve' ? PROCESO[otro].resuelve : [])]).slice(0, 4).map(t => err('QA13', t, `${pide === 'separa' ? 'Aquí hay reacción' : 'Aquí nada reacciona'}: ${RAZON[t]}.`));
    // En «Así se resuelve» no hay alternativas: el enunciado nombra las tres operaciones que se comparan (auditoría, 23 dic).
    const alCerrar = banco !== 'resuelve' ? null : (o, r) => { const otras = o.errores.slice(0, 2).map(e => e.texto), ops = r.barajar([q, ...otras]).map(t => t[0].toLowerCase() + t.slice(1));
      o.enunciado = [`Una refinería hace tres operaciones: ${ops[0]}; ${ops[1]}, y ${ops[2]}.`];
      o.pasos[4] = paso('sentido', `En cambio, en «${otras[0][0].toLowerCase() + otras[0].slice(1)}» ${RAZON[otras[0]]}.`); };
    return caso({ correcta: q, errores, alCerrar, enunciado: ['Una refinería hace varias operaciones con el crudo y sus fracciones.'], pregunta: [pide === 'separa' ? '¿Cuál de estas operaciones solo separa?' : '¿Cuál de estas operaciones transforma moléculas?'], datos: [D.sep],
      solucion: [`Comparo lo que entra con lo que sale. En esa operación, ${RAZON[q]}.`, pide === 'separa' ? 'mismas moléculas → separa' : 'moléculas nuevas → transforma'],
      pasos: [paso('pide', pide === 'separa' ? 'Piden la operación que reparte lo que había, sin fabricar nada nuevo.' : 'Piden la operación en la que ocurre una reacción química.'), paso('datos', 'De cada operación se sabe qué entra y qué sale.'), paso('regla', 'Comparo las moléculas de antes con las de después. Si son las mismas, la operación separa; si hay alguna nueva, transforma.', 'moléculas de antes ↔ moléculas de después'),
        paso('aplica', `«${q}»: ${RAZON[q]}.`), paso('sentido', `En cambio, en «${errores[0].texto[0].toLowerCase() + errores[0].texto.slice(1)}» ${RAZON[errores[0].texto]}.`)],
      _datos: { pide, sub: pide, q } }, 'frac-proceso');
  }
  // Craqueo de un alcano en un alcano más chico y un alqueno: CₙH₂ₙ₊₂ → C_aH₂ₐ₊₂ + C_bH₂b.
  const CRAQ = { ahoraTu: [[12, 7], [14, 8], [16, 8], [16, 9], [11, 7], [13, 8], [15, 9], [18, 10], [10, 6]], resuelve: [[12, 8], [14, 10], [17, 9], [20, 12]] };
  function craqFalta(rng, banco) {
    const [N, a] = rng.elegir(CRAQ[banco]), b = N - a, gr = CH(N, 2 * N + 2), al = CH(a, 2 * a + 2), v = CH(b, 2 * b);
    const errores = [err('QM-ALCANO-SIEMPRE', CH(b, 2 * b + 2), `Con esa fórmula habría ${n(2 * a + 2 + 2 * b + 2)} hidrógenos después y solo hay ${n(2 * N + 2)} antes.`), err('QM-H-PERDIDO', CH(b, 2 * b - 2), 'Con esa fórmula faltan dos hidrógenos: el craqueo no los pierde.'), err('QM-CARBONO-MAL', CH(b + 1, 2 * b + 2), `Con esa fórmula sobra un carbono: ${n(a)} y ${n(b + 1)} suman ${n(N + 1)}.`), err('QM-CARBONO-MAL', CH(b - 1, 2 * b), `Con esa fórmula falta un carbono: ${n(a)} y ${n(b - 1)} suman ${n(N - 1)}.`), a !== b && err('QM-REPITE', al, 'Esa es la molécula que ya está escrita. La otra tiene lo que falta para completar los átomos del comienzo.')];
    return caso({ correcta: v, errores, enunciado: [`En el craqueo, una molécula de ${gr} se rompe en una de ${al} y otra más.`], pregunta: ['¿Cuál es la fórmula de la otra molécula?'], datos: [D.craq],
      solucion: [`Resto los átomos: quedan ${n(N)} − ${n(a)} = ${n(b)} carbonos y ${n(2 * N + 2)} − ${n(2 * a + 2)} = ${n(2 * b)} hidrógenos.`, `${gr} → ${al} + ${v}`],
      pasos: [paso('pide', 'Piden la fórmula de la segunda molécula que sale del craqueo.'), paso('datos', `Entra ${gr} y sale ${al}.`), paso('regla', 'En una reacción, los átomos se conservan. Los que no están en la molécula conocida tienen que estar en la otra.', 'átomos antes = átomos después'), paso('cuentas', 'Resto los carbonos y los hidrógenos por separado.', `C: ${n(N)} − ${n(a)} = ${n(b)}; H: ${n(2 * N + 2)} − ${n(2 * a + 2)} = ${n(2 * b)}`),
        paso('sentido', `Sale ${v}, un hidrocarburo con dos hidrógenos menos que un alcano: tiene un doble enlace. No alcanzaba para dos alcanos.`)],
      _datos: { N, a } }, 'craq-falta');
  }
  // Masas: 1 mol de grande da 1 mol de cada producto.
  function craqMasa(rng, banco) {
    const [N, a] = rng.elegir([[10, 8], [12, 6], [12, 8], [16, 8], [14, 7]]), Mg = masaCH(N, 2 * N + 2), Ma = masaCH(a, 2 * a + 2), Mb = Mg - Ma, b = N - a, k = rng.elegir(banco === 'resuelve' ? [3, 7] : [0.5, 1, 1.5, 2, 2.5, 4, 5]), m = k * Mg, v = k * Mb, t = x => `${n(x, 1)} kg`, gr = CH(N, 2 * N + 2), al = CH(a, 2 * a + 2), eq = CH(b, 2 * b);
    const errores = [err('QM-OTRO-PRODUCTO', t(k * Ma), `Esa es la masa de ${al}. Piden la de ${eq}.`), err('QM-MITAD-MASA', t(m / 2), 'Eso reparte la masa por igual entre las dos moléculas, y no pesan lo mismo.'), err('QM-MASA-IGUAL', t(m), `Esa es toda la masa que entra. Una parte termina en ${al}.`), err('QM-RAZON-AL-REVES', t(m * Mg / Mb), 'Eso multiplica por la razón al revés: saldría más masa de la que entró.'), err('QM-SOBRE-EL-OTRO', t(+(m * Mb / Ma).toFixed(1)), `Eso divide entre la masa molar de ${al}. Lo que entra es ${gr}.`)];
    return caso({ correcta: t(v), errores, enunciado: [`Se craquean por completo ${t(m)} de ${gr}: cada molécula da una de ${al} y una de ${eq}.`], pregunta: [`¿Qué masa de ${eq} se obtiene?`], datos: ['Masas atómicas: C, 12; H, 1', D.craq],
      solucion: [`Las masas molares son ${n(Mg)} g/mol para ${gr} y ${n(Mb)} g/mol para ${eq}. De cada ${n(Mg)} kg salen ${n(Mb)} kg.`, `${n(m, 1)} · ${n(Mb)}/${n(Mg)} = ${t(v)}`],
      pasos: [paso('pide', `Piden la masa de ${eq}, uno de los dos productos.`), paso('datos', `Entran ${t(m)} de ${gr} y todo reacciona, uno a uno.`), paso('regla', 'Una molécula da una de cada producto, así que las masas guardan la misma razón que las masas molares.', `${gr}: ${n(Mg)}; ${al}: ${n(Ma)}; ${eq}: ${n(Mb)} g/mol`), paso('cuentas', 'Multiplico la masa que entra por la razón entre las masas molares.', `${n(m, 1)} · ${n(Mb)}/${n(Mg)} = ${t(v)}`),
        paso('sentido', `Compruebo con el otro producto: salen ${t(k * Ma)} de ${al}, y ${n(v, 1)} + ${n(k * Ma, 1)} = ${t(m)}. No se perdió masa.`)],
      _datos: { N, a, m } }, 'craq-masa');
  }

  // =====================================================================================================================
  // Idea 2: el número de la gasolina
  function octPatron(rng, banco) {
    const o = rng.elegir(banco === 'resuelve' ? [82, 86, 94] : [80, 84, 85, 87, 88, 90, 92, 95, 96, 98]), V = rng.elegir(banco === 'resuelve' ? [300, 700] : [50, 200, 250, 400, 500]), pide = rng.elegir(['isooctano', 'heptano']), oc = V * o / 100, hp = V - oc, v = pide === 'isooctano' ? oc : hp, t = x => `${n(x, 1)} mL`;
    const errores = [err('QM-OCTANO-REFERENCIA', t(pide === 'isooctano' ? hp : oc), `Ese es el volumen de ${pide === 'isooctano' ? 'heptano' : 'isooctano'}. El octanaje da la parte de isooctano, que es la que vale 100.`), err('QM-SIN-VOLUMEN', t(pide === 'isooctano' ? o : 100 - o), 'Eso toma el porcentaje como si fueran mililitros. Hay que calcularlo sobre el volumen de la mezcla.'), err('QM-MITAD', t(V / 2), 'Eso reparte el volumen por igual, que sería un octanaje de 50.'), V > 100 && err('QM-RESTA-DIRECTA', t(V - (pide === 'isooctano' ? 100 - o : o)), 'Eso resta un porcentaje de un volumen. Primero hay que pasar el porcentaje a mililitros.'), err('QM-TODO', t(V), 'Ese es el volumen de toda la mezcla, con los dos líquidos juntos.')];
    return caso({ correcta: t(v), errores, enunciado: [`En un laboratorio preparan ${t(V)} de la mezcla patrón que detona igual que una gasolina de ${n(o)} octanos.`], pregunta: [`¿Qué volumen de ${pide} lleva?`], datos: [D.oct],
      solucion: [pide === 'isooctano' ? `El octanaje es el porcentaje de isooctano de la mezcla patrón: ${n(o)} de cada 100 mL.` : `El ${n(o)} % es isooctano. Lo que falta para 100 %, ${n(100 - o)} %, es heptano.`, `${n(V)} · ${n(pide === 'isooctano' ? o : 100 - o)}/100 = ${t(v)}`],
      pasos: [paso('pide', `Piden cuántos mililitros de ${pide} hay en la mezcla patrón.`), paso('datos', `El octanaje es ${n(o)} y se preparan ${t(V)} de mezcla.`), paso('regla', 'El octanaje es el porcentaje en volumen de isooctano de la mezcla patrón que detona igual. El resto es heptano.', '% de isooctano + % de heptano = 100 %'), paso('cuentas', `Tomo el ${n(pide === 'isooctano' ? o : 100 - o)} % del volumen total.`, `${n(V)} · ${n(pide === 'isooctano' ? o : 100 - o)}/100 = ${t(v)}`),
        paso('sentido', `El otro líquido ocupa ${t(V - v)}, y ${n(v, 1)} + ${n(V - v, 1)} = ${t(V)}. ${pide === 'isooctano' ? 'Casi todo es isooctano, como pide un octanaje cercano a 100.' : 'Es la parte chica, como pide un octanaje cercano a 100.'}`)],
      _datos: { o, V, pide } }, 'oct-patron');
  }
  // Qué afirma el número: la correcta y los errores típicos, con el número del caso.
  function octAfirma(rng, banco) {
    const [o, q] = rng.elegir(banco === 'resuelve' ? [[93, 88], [94, 86]] : [[95, 90], [96, 91], [98, 95], [90, 84], [97, 90], [91, 85]]), sub = rng.elegir(['uno', 'dos']);
    const ok = sub === 'uno' ? `Detona igual que una mezcla con ${n(o)} % de isooctano y ${n(100 - o)} % de heptano` : `La de ${n(o)} se puede comprimir más que la de ${n(q)} sin que detone`;
    const errores = sub === 'uno' ? [err('QM-OCTANO-PORCENTAJE', `Contiene ${n(o)} % de octano y ${n(100 - o)} % de otros hidrocarburos`, 'El número compara la detonación con una mezcla patrón. No dice qué hidrocarburos trae la gasolina.'), err('QM-OCTANO-ENERGIA', `Entrega ${n(o)} % de la energía que entrega el isooctano puro`, 'El octanaje se mide mirando cuándo detona, no cuánta energía entrega.'), err('QM-OCTANO-REFERENCIA', `Detona igual que una mezcla con ${n(o)} % de heptano y ${n(100 - o)} % de isooctano`, 'Eso invierte la escala: el heptano vale 0 y el isooctano, 100.'), err('QM-OCTANO-PUREZA', `Es ${n(o)} % pura, y el ${n(100 - o)} % restante es agua o suciedad`, 'El número no mide pureza. Una gasolina limpia puede tener un octanaje bajo.')]
      : [err('QM-OCTANO-ENERGIA', `La de ${n(o)} entrega más energía por litro que la de ${n(q)}`, 'La energía por litro depende de la composición y de la densidad. El octanaje no la mide.'), err('QM-OCTANO-PORCENTAJE', `La de ${n(o)} tiene ${n(o - q)} % más de octano que la de ${n(q)}`, 'El número no cuenta el octano de la gasolina: la compara con una mezcla patrón.'), err('QM-OCTANO-ENCIENDE', `La de ${n(o)} se enciende sola con más facilidad que la de ${n(q)}`, 'Es al revés: más octanaje quiere decir que aguanta más compresión sin encenderse sola.'), err('QM-OCTANO-PUREZA', `La de ${n(o)} trae menos impurezas que la de ${n(q)}`, 'El octanaje no mide impurezas. Eso lo dicen otros ensayos.')];
    return caso({ correcta: ok, errores, enunciado: [sub === 'uno' ? `En un grifo se vende una gasolina de ${n(o)} octanos.` : `En un grifo se venden una gasolina de ${n(q)} octanos y otra de ${n(o)}.`], pregunta: [sub === 'uno' ? '¿Qué afirma ese número?' : '¿Qué se puede afirmar con esos dos números?'], datos: [D.oct, D.det],
      solucion: ['El octanaje sale de una comparación: se busca qué mezcla de isooctano y heptano detona igual. Solo habla de cuánto resiste a encenderse sola.', sub === 'uno' ? `octanaje ${n(o)} ↔ ${n(o)} % de isooctano en la mezcla patrón` : `${n(o)} > ${n(q)} → resiste más la detonación`],
      pasos: [paso('pide', sub === 'uno' ? 'Piden qué quiere decir el número del grifo.' : 'Piden qué se puede comparar con los dos octanajes y nada más.'), paso('datos', sub === 'uno' ? `El octanaje es ${n(o)}.` : `Los octanajes son ${n(q)} y ${n(o)}.`), paso('regla', 'El octanaje mide una sola cosa: cuánto resiste la gasolina a encenderse sola cuando la comprimen. Lo mide contra la mezcla patrón.', '0: heptano · 100: isooctano'), paso('aplica', sub === 'uno' ? `El ${n(o)} dice que la gasolina ${ok[0].toLowerCase()}${ok.slice(1)}.` : `Como ${n(o)} es mayor que ${n(q)}, ${ok[0].toLowerCase()}${ok.slice(1)}.`), paso('sentido', 'El número no dice nada de la energía, de la composición ni de la pureza de la gasolina. Para saberlo harían falta otras medidas.')],
      _datos: { o, q, sub } }, 'oct-afirma');
  }
  function octMotor(rng, banco) {
    const LIS = [80, 84, 87, 90, 91, 93, 95, 97, 98], min = rng.elegir(banco === 'resuelve' ? [83, 94] : [85, 86, 88, 89, 92, 96]), bajo = LIS.filter(x => x < min), alto = LIS.filter(x => x >= min), v = alto[0];
    const errores = [bajo.length && err('QM-OCTANO-MENOR', `La de ${n(bajo[bajo.length - 1])}`, `Es menor que ${n(min)}: en ese motor detonaría antes de tiempo.`), bajo.length > 1 && err('QM-OCTANO-MENOR', `La de ${n(bajo[bajo.length - 2])}`, `Queda todavía más lejos de ${n(min)}, que es el mínimo del motor.`), alto[1] && err('QM-OCTANO-MAYOR', `La de ${n(alto[1])}`, `Sirve, pero no es la menor. La de ${n(v)} ya llega a ${n(min)}.`), alto[2] && err('QM-OCTANO-MAYOR', `La de ${n(alto[2])}`, `No golpea, pero tampoco es la menor: la de ${n(v)} ya cumple.`)];
    const L = [v, ...errores.filter(Boolean).map(e => +e.texto.replace(/\D/g, ''))].sort((a, b) => a - b);
    return caso({ correcta: `La de ${n(v)}`, errores, enunciado: [`El motor de un auto necesita ${n(min)} octanos como mínimo para no golpear. En el grifo hay gasolinas de ${L.slice(0, -1).map(x => n(x)).join(', ')} y ${n(L[L.length - 1])} octanos.`], pregunta: ['¿Cuál es la de menor octanaje que no golpea en ese motor?'], datos: [D.det],
      solucion: [`Sirve toda gasolina con ${n(min)} octanos o más. De esas, la menor es la de ${n(v)}.`, `${n(v)} ≥ ${n(min)} → no golpea`],
      pasos: [paso('pide', 'Piden la gasolina de menor número entre las que ese motor acepta.'), paso('datos', `El mínimo del motor es ${n(min)} octanos.`), paso('regla', 'Una gasolina no golpea si su octanaje llega al mínimo que pide el motor o lo pasa.', 'octanaje ≥ mínimo del motor'), paso('aplica', `Descarto las que quedan debajo de ${n(min)}. La primera que cumple es la de ${n(v)}.`), paso('sentido', `La de ${n(v)} llega al mínimo. Una de número mayor también serviría, pero en ese motor no hace falta.`)],
      _datos: { min, L } }, 'oct-motor');
  }
  function octMezcla(rng, banco) {
    const [a, b] = rng.elegir(banco === 'resuelve' ? [[80, 95], [85, 100]] : [[84, 96], [90, 98], [80, 100], [85, 95], [84, 98], [90, 100]]), [p, q] = rng.elegir([[10, 30], [30, 10], [15, 5], [5, 15], [20, 30], [30, 20], [12, 4], [4, 16]].filter(([p, q]) => cabe((p * a + q * b) / (p + q)))), v = (p * a + q * b) / (p + q), t = x => `${n(x, 1)} octanos`;
    const errores = [err('QM-PROMEDIO-SIMPLE', t((a + b) / 2), `Ese es el promedio simple. Serviría si hubiera los mismos litros de cada una, y hay ${n(p)} y ${n(q)}.`), err('QM-PESOS-CRUZADOS', t(+((q * a + p * b) / (p + q)).toFixed(1)), 'Eso cruza los volúmenes: multiplica cada octanaje por los litros de la otra gasolina.'), err('QM-MAYOR', t(b), 'La mezcla no puede igualar a la mejor: la otra gasolina la baja.'), err('QM-MENOR', t(a), 'La mezcla no se queda en la más baja: la otra gasolina la sube.')];
    return caso({ correcta: t(v), errores, enunciado: [`En un tanque se mezclan ${n(p)} L de gasolina de ${n(a)} octanos con ${n(q)} L de gasolina de ${n(b)}.`], pregunta: ['Según el modelo de los datos, ¿qué octanaje tiene la mezcla?'], datos: [D.mez],
      solucion: [`Cada gasolina cuenta según sus litros, y hay ${n(p + q)} L en total. El resultado queda más cerca de la que tiene más volumen.`, `(${n(p)} · ${n(a)} + ${n(q)} · ${n(b)}) / ${n(p + q)} = ${n(v, 1)}`],
      pasos: [paso('pide', 'Piden el octanaje de la mezcla de las dos gasolinas, según el modelo que da el problema.'), paso('datos', `Hay ${n(p)} L de ${n(a)} octanos y ${n(q)} L de ${n(b)} octanos.`), paso('regla', 'Es un promedio por volumen: multiplico cada octanaje por sus litros, sumo y divido entre el total de litros.', 'mezcla = suma de (litros · octanaje) / litros totales'), paso('cuentas', `Los litros totales son ${n(p + q)}.`, `(${n(p * a)} + ${n(q * b)}) / ${n(p + q)} = ${n(v, 1)}`), paso('sentido', `El resultado está entre ${n(a)} y ${n(b)}, más cerca de ${n(p > q ? a : b)}, la gasolina de la que hay más litros.`)],
      _datos: { a, b, p, q } }, 'oct-mezcla');
  }

  // =====================================================================================================================
  // Idea 3: la combustión y su oxígeno
  function combO2(rng, banco) {
    const c = rng.elegir(banco === 'resuelve' ? [2, 6] : [1, 3, 4, 5, 7, 8]), h = 2 * c + 2, k = rng.elegir(banco === 'resuelve' ? [3, 5] : [1, 2, 4]), o = (3 * c + 1) / 2, v = k * o, t = x => `${n(x, 1)} mol`, fm = CH(c, h);
    const errores = [err('QM-O2-SOLO-C', t(k * c), 'Eso solo alcanza para el carbono. El hidrógeno también pide oxígeno para formar agua.'), err('QM-O2-ATOMOS', t(k * (3 * c + 1)), 'Eso cuenta átomos de O. Cada molécula de O₂ trae dos.'), err('QM-INCOMPLETA', t(k * (2 * c + 1) / 2), 'Con ese oxígeno, el carbono quedaría como CO: la combustión sería incompleta.'), k > 1 && err('QM-UN-MOL', t(o), `Ese es el O₂ de 1 mol. Se queman ${n(k)} mol.`), err('QM-O2-H-SIN-PAR', t(k * (c + h / 2)), 'Eso le da un O₂ entero a cada H₂O. El agua lleva un solo átomo de O.')];
    return caso({ correcta: t(v), errores, enunciado: [`${k === 1 ? 'Se quema' : 'Se queman'} por completo ${n(k)} mol de ${ALC[c]}, ${fm}.`], pregunta: ['¿Cuántos mol de O₂ hacen falta?'], datos: [D.comp],
      solucion: [`Cada ${fm} da ${n(c)} CO₂ y ${n(c + 1)} H₂O: son ${n(2 * c)} + ${n(c + 1)} = ${n(3 * c + 1)} átomos de O, y cada O₂ trae dos.`, k > 1 ? `O₂ = ${n(k)} · ${n(3 * c + 1)}/2 = ${t(v)}` : `O₂ = ${n(3 * c + 1)}/2 = ${t(v)}`],
      pasos: [paso('pide', `Piden los mol de O₂ para quemar ${n(k)} mol de ${ALC[c]} sin que falte oxígeno.`), paso('datos', `Cada ${fm} trae ${n(c)} átomos de C y ${n(h)} de H.`), paso('regla', 'Cada C termina en un CO₂ y pide dos átomos de O. Cada par de H termina en un H₂O y pide uno. Como el O₂ trae dos átomos, al final divido entre 2.', 'O₂ = (2 · C + H/2) / 2'),
        paso('cuentas', `Para una molécula: ${n(2 * c)} + ${n(c + 1)} = ${n(3 * c + 1)} átomos de O, es decir, ${n(o, 1)} O₂.`, `${n(k)} · ${n(o, 1)} = ${t(v)}`), paso('sentido', `Escribo la ecuación y cuento los oxígenos: hay ${n(3 * c + 1)} a cada lado.`, `${fm} + ${n(o, 1)} O₂ → ${n(c)} CO₂ + ${n(c + 1)} H₂O`)],
      _datos: { c, k } }, 'comb-o2');
  }
  // n CH₄ con o O₂: todo el H a agua; el O que queda, entre CO₂ y CO.
  function combCo(rng, banco) {
    const N = rng.elegir(banco === 'resuelve' ? [5, 7] : [4, 6, 8, 10]), min = 3 * N / 2, o = rng.entero(Math.ceil(min) + 1, 2 * N - 1), q = 2 * o - 2 * N, co2 = q - N, co = N - co2, t = x => `${n(x)} CO`;
    const errores = [err('QM-CO-AL-REVES', t(co2), `Esas son las moléculas de CO₂. Las de CO son las que faltan para llegar a ${n(N)} carbonos.`), err('QM-COMPLETA-SIEMPRE', 'Ninguna: todo sale como CO₂', `Para que todo salga como CO₂ harían falta ${n(2 * N)} O₂, y solo hay ${n(o)}.`), err('QM-TODO-CO', t(N), `Eso supone que ningún carbono llega a CO₂. Alcanza para que ${n(co2)} sí lleguen.`), err('QM-O2-FALTA', t(2 * N - o), `Eso resta los O₂ que faltan. A cada O₂ que falta le corresponden dos CO, porque trae dos átomos.`), err('QM-O-SIN-AGUA', t(q), 'Esos son los átomos de O que quedan para el carbono, no las moléculas de CO.')];
    return caso({ correcta: t(co), errores, enunciado: [`En una llama con poco oxígeno se queman ${n(N)} moléculas de CH₄ con solo ${n(o)} de O₂. No sobra O₂ ni queda carbono suelto.`], pregunta: ['¿Cuántas moléculas de CO salen?'], datos: [D.glob],
      solucion: [`Hay ${n(2 * o)} átomos de O y el agua usa ${n(2 * N)}: quedan ${n(q)} para ${n(N)} carbonos. Uno para cada carbono, y los ${n(co2)} que sobran convierten ${n(co2)} CO en CO₂.`, `${n(N)} CH₄ + ${n(o)} O₂ → ${n(co2)} CO₂ + ${n(co)} CO + ${n(2 * N)} H₂O`],
      pasos: [paso('pide', 'Piden cuántos carbonos quedan como CO porque el oxígeno no alcanza.'), paso('datos', `Entran ${n(N)} C, ${n(4 * N)} H y ${n(2 * o)} átomos de O.`), paso('regla', 'En el balance global, todo el hidrógeno pasa a agua. El oxígeno que queda se reparte: el CO pide un átomo y el CO₂, dos.', 'O para el carbono = O total − O del agua'),
        paso('cuentas', `Se forman ${n(2 * N)} H₂O y quedan ${n(q)} átomos de O. Doy uno a cada carbono y sobran ${n(co2)}: con ellos, ${n(co2)} carbonos llegan a CO₂.`, `CO = ${n(N)} − ${n(co2)} = ${n(co)}`), paso('sentido', `Cuento los oxígenos de los productos: ${n(2 * co2)} + ${n(co)} + ${n(2 * N)} = ${n(2 * o)}, los mismos que entraron.`)],
      _datos: { N, o } }, 'comb-co');
  }
  function combMasa(rng, banco) {
    const c = rng.elegir([1, 2, 3, 4]), Mf = masaCH(c, 2 * c + 2), k = rng.elegir(banco === 'resuelve' ? [3, 7] : [0.5, 1, 2, 2.5, 4, 5]), m = k * Mf, v = 44 * c * k, t = x => `${n(x, 1)} kg`, fm = CH(c, 2 * c + 2);
    const errores = [err('QA10', t(m), 'Esa es la masa del combustible. El CO₂ lleva además el oxígeno que entró del aire.'), c > 1 && err('QM-UN-CO2', t(44 * k), `Eso cuenta un solo CO₂ por molécula. Cada ${fm} tiene ${n(c)} carbonos.`), err('QM-SOLO-CARBONO', t(12 * c * k), 'Esa es la masa del carbono que había. Al CO₂ le falta sumar el oxígeno.'), err('QM-CO-POR-CO2', t(28 * c * k), 'Eso usa la masa molar del CO. La combustión es completa: sale CO₂.'), err('QM-AGUA', t(18 * (c + 1) * k), 'Esa es la masa de agua que se forma. Piden la de CO₂.')];
    return caso({ correcta: t(v), errores, enunciado: [`Un horno quema por completo ${t(m)} de ${ALC[c]}, ${fm}.`], pregunta: ['¿Qué masa de CO₂ sale?'], datos: [D.comp, `Masas molares: ${fm}, ${n(Mf)} g/mol; CO₂, 44 g/mol`],
      solucion: [`Cada ${fm} da ${n(c)} CO₂: de ${n(Mf)} kg de ${ALC[c]} salen ${c > 1 ? `${n(c)} · 44 = ` : ''}${n(44 * c)} kg de CO₂.`, `${n(m, 1)} · ${n(44 * c)}/${n(Mf)} = ${t(v)}`],
      pasos: [paso('pide', 'Piden la masa de CO₂ que sale por la chimenea.'), paso('datos', `Se queman ${t(m)} de ${fm}, de ${n(Mf)} g/mol.`), paso('regla', `Los carbonos se conservan: cada molécula con ${pl(c, 'carbono', 'carbonos')} da ${n(c)} CO₂. Con las masas molares paso a masa.`, `${n(Mf)} g de ${fm} → ${n(44 * c)} g de CO₂`), paso('cuentas', 'La misma razón vale en kilogramos.', `${n(m, 1)} · ${n(44 * c)}/${n(Mf)} = ${t(v)}`), paso('sentido', 'Sale más masa de CO₂ que de combustible. No es un error: el oxígeno del aire también pesa.')],
      _datos: { c, m } }, 'comb-masa');
  }
  // Una parte del metano se quema hasta CO y el resto hasta CO₂: O₂ que se gasta.
  function combParte(rng, banco) {
    const N = rng.elegir(banco === 'resuelve' ? [60, 160] : [40, 80, 100, 120, 200]), p = rng.elegir(banco === 'resuelve' ? [15, 35] : [10, 20, 25, 30, 40]), x = N * p / 100, v = 2 * (N - x) + 1.5 * x, t = y => `${n(y, 1)} mol`;
    const errores = [err('QM-COMPLETA-SIEMPRE', t(2 * N), 'Eso supone que todo llega a CO₂. La parte que queda en CO gasta menos oxígeno.'), err('QM-TODO-CO', t(1.5 * N), 'Eso supone que todo queda en CO. Solo una parte lo hace.'), err('QM-PARTES-CRUZADAS', t(2 * x + 1.5 * (N - x)), 'Eso cruza las dos partes: le da 2 O₂ a la que queda en CO y 1,5 a la que llega a CO₂.'), err('QM-SIN-LA-PARTE', t(2 * (N - x)), 'Eso cuenta solo la parte que llega a CO₂. La que queda en CO también gasta oxígeno.')];
    return caso({ correcta: t(v), errores, enunciado: [`En un quemador mal regulado entran ${n(N)} mol de CH₄. El ${n(p)} % se quema hasta CO y el resto, hasta CO₂.`], pregunta: ['¿Cuántos mol de O₂ se gastan?'], datos: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', '2 CH₄ + 3 O₂ → 2 CO + 4 H₂O'],
      solucion: [`Hasta CO van ${n(x)} mol, que gastan 1,5 O₂ cada uno. Hasta CO₂ van ${n(N - x)} mol, que gastan 2.`, `${n(x)} · 1,5 + ${n(N - x)} · 2 = ${t(v)}`],
      pasos: [paso('pide', 'Piden el O₂ total que gastan las dos combustiones juntas.'), paso('datos', `De los ${n(N)} mol de CH₄, el ${n(p)} % queda en CO.`), paso('regla', 'Cada parte tiene su ecuación. De la primera leo 2 mol de O₂ por mol de CH₄; de la segunda, 3 por cada 2, que son 1,5.', 'O₂ total = O₂ de una parte + O₂ de la otra'), paso('cuentas', `Son ${n(x)} mol hasta CO y ${n(N - x)} mol hasta CO₂.`, `${n(x)} · 1,5 + ${n(N - x)} · 2 = ${t(v)}`), paso('sentido', `Si todo llegara a CO₂ se gastarían ${t(2 * N)}. Se gasta un poco menos, porque el CO lleva un oxígeno menos.`)],
      _datos: { N, p } }, 'comb-parte');
  }

  // =====================================================================================================================
  // Idea 4: de la roca al metal
  const METALES = { ahoraTu: ['cobre', 'zinc', 'plomo'], resuelve: ['estaño', 'níquel'] };
  function menaCaso(rng, banco) {
    const met = rng.elegir(METALES[banco]), mt = rng.elegir(banco === 'resuelve' ? [300, 600, 1200, 3000] : [200, 400, 500, 800, 1000, 1500, 2000, 2500, 4000]), w = rng.elegir(banco === 'resuelve' ? [1.2, 2.5, 6] : [0.5, 0.8, 1, 1.5, 2, 3, 4, 5]), r = rng.elegir([75, 80, 85, 90, 95]), roca = mt * w / 100, v = roca * r / 100;
    return { met, mt, w, r, roca, v };
  }
  const menaLimpia = (rng, banco) => { for (;;) { const c = menaCaso(rng, banco); if (cabe(c.v, 1) && c.v >= 3) return c; } };
  function menaMetal(rng, banco) {
    const { met, mt, w, r, roca, v } = menaLimpia(rng, banco), t = x => `${n(x, 1)} kg`;
    const errores = [err('QM-SIN-RECUPERACION', t(roca), 'Ese es todo el metal que trae la roca. Solo se logra sacar una parte.'), err('QM-LEY-PUREZA', t(mt * r / 100), 'Eso trata la mena como si fuera metal puro. La ley dice qué parte de la roca es metal.'), err('QM-PIERDE', roca - v !== v && t(+(roca - v).toFixed(2)), 'Ese es el metal que se pierde en el proceso. Piden el que se obtiene.'), err('QM-PORCENTAJE-SUMA', t(mt * (w + r) / 100), 'Eso suma los dos porcentajes. Se aplican uno después del otro.'), err('QM-PORCENTAJE-RESTA', t(mt * (r - w) / 100), 'Eso resta los dos porcentajes, y miden cosas distintas.')];
    return caso({ correcta: t(v), errores, enunciado: [`Una planta trata ${t(mt)} de mena de ${met} con ley de ${n(w)} % y recupera el ${n(r)} % del metal.`], pregunta: [`¿Cuánto ${met} obtiene?`], datos: [D.ley],
      solucion: [`En la roca hay ${n(mt)} · ${n(w / 100, 4)} = ${t(roca)} de ${met}. De esos, se saca el ${n(r)} %.`, `${n(roca, 1)} · ${n(r / 100)} = ${t(v)}`],
      pasos: [paso('pide', `Piden los kilos de ${met} que la planta logra sacar.`), paso('datos', `Hay ${t(mt)} de mena, con ley de ${n(w)} % y recuperación de ${n(r)} %.`), paso('regla', 'La ley dice qué parte de la mena es metal. La recuperación dice qué parte de ese metal se saca. Se multiplica por las dos, en fracción.', 'metal = mena · ley · recuperación'), paso('cuentas', `Primero el metal de la roca: ${n(mt)} · ${n(w / 100, 4)} = ${t(roca)}. Después, lo que se recupera.`, `${n(roca, 1)} · ${n(r / 100)} = ${t(v)}`),
        paso('sentido', `Es un poco menos que los ${t(roca)} que traía la roca, y muchísimo menos que la mena entera.`)],
      _datos: { mt, w, r } }, 'mena-metal');
  }
  function menaLey(rng, banco) {
    const { met, mt, w, r, roca, v } = menaLimpia(rng, banco), t = x => `${n(x, 2)} %`;
    const errores = [err('QM-SIN-RECUPERACION', t(100 * v / mt), 'Eso compara con la mena el metal que salió, no el que había. Falta sumar lo que se perdió.'), err('QM-RECUPERACION-DOBLE', t(+(100 * v / mt * r / 100).toFixed(2)), 'Eso multiplica otra vez por la recuperación. Para volver al metal de la roca se divide.'), err('QM-LEY-PUREZA', t(r), 'Esa es la recuperación. La ley compara el metal con toda la roca.'), err('QM-LEY-FRACCION', t(w * 10), 'Se corrió la coma al pasar a porcentaje.'), err('QM-PIERDE', t(100 - r), 'Esa es la parte del metal que se pierde, no la ley de la roca.')];
    return caso({ correcta: t(w), errores, enunciado: [`De ${n(mt)} kg de mena, una planta obtiene ${n(v, 1)} kg de ${met}. Su recuperación es de ${n(r)} %.`], pregunta: ['¿Qué ley tenía la mena?'], datos: [D.ley],
      solucion: [`Lo que se obtuvo es el ${n(r)} % del metal de la roca. En la roca había ${n(v, 1)} / ${n(r / 100)} = ${n(roca, 1)} kg.`, `ley = ${n(roca, 1)} / ${n(mt)} = ${n(w / 100, 4)} = ${t(w)}`],
      pasos: [paso('pide', 'Piden qué porcentaje de la mena era metal antes de procesarla.'), paso('datos', `Se obtienen ${n(v, 1)} kg de ${n(mt)} kg de mena, con recuperación de ${n(r)} %.`), paso('regla', 'Voy hacia atrás. Primero divido entre la recuperación para saber cuánto metal había en la roca; después lo comparo con toda la mena.', 'ley = metal de la roca / mena'), paso('cuentas', `En la roca había ${n(v, 1)} / ${n(r / 100)} = ${n(roca, 1)} kg.`, `${n(roca, 1)} / ${n(mt)} = ${n(w / 100, 4)} = ${t(w)}`), paso('sentido', `Hago el camino de ida: ${n(mt)} · ${n(w / 100, 4)} · ${n(r / 100)} = ${n(v, 1)} kg, lo que obtuvo la planta.`)],
      _datos: { mt, r, v } }, 'mena-ley');
  }
  const PASOS_M = {
    concentra: { t: 'Concentrar', ahoraTu: ['Unas burbujas suben los granos de calcopirita y la roca molida se hunde', 'Un imán separa los granos de magnetita de la arena', 'En una mesa inclinada, el agua arrastra la roca liviana y queda la galena'], resuelve: ['El aire que entra a un tanque levanta los granos de galena y deja la roca en el fondo'] },
    reduce: { t: 'Reducir', ahoraTu: ['El CO le quita el oxígeno al Fe₂O₃ y queda hierro líquido', 'El carbono le quita el oxígeno al ZnO y sale vapor de zinc', 'El CO reacciona con el PbO y deja plomo y CO₂'], resuelve: ['El carbono le quita el oxígeno al SnO₂ y queda estaño'] },
    refina: { t: 'Refinar', ahoraTu: ['Una plancha de cobre impuro se disuelve y el cobre se deposita limpio en otra plancha', 'Una lámina de níquel impuro se disuelve y el níquel se deposita limpio en otra', 'El oro impuro se disuelve en un electrodo y se deposita limpio en el otro'], resuelve: ['La plata de un electrodo sucio pasa a otro y las impurezas caen al fondo'] },
    tuesta: { t: 'Tostar', ahoraTu: ['El ZnS se calienta con aire y se convierte en ZnO y SO₂', 'El PbS se calienta con aire y sale SO₂', 'Un sulfuro se quema con aire y queda convertido en óxido'], resuelve: ['El NiS se calienta con aire y se convierte en NiO y SO₂'] },
  };
  const POR_M = { concentra: 'junta el mineral y aparta la roca, sin cambiar ninguna sustancia', reduce: 'le quita el oxígeno a un óxido y deja el metal', refina: 'parte de un metal impuro y lo deja limpio', tuesta: 'calienta un sulfuro con aire y lo convierte en óxido' };
  const D_MET = [D.met, 'Tostar: calentar un sulfuro con aire para convertirlo en óxido'];
  function menaEtapa(rng, banco) {
    const k = rng.elegir(Object.keys(PASOS_M)), q = rng.elegir(PASOS_M[k][banco]);
    const errores = [...Object.keys(PASOS_M).filter(j => j !== k).map(j => err('QM-ETAPA-CRUZADA', PASOS_M[j].t, `Esa etapa ${POR_M[j]}. Lo del enunciado, en cambio, ${POR_M[k]}.`)), err('QM-ETAPA-DESTILAR', 'Destilar', 'Destilar separa líquidos que hierven a distinta temperatura. Aquí nadie recoge líquidos en una torre.')];
    return caso({ correcta: PASOS_M[k].t, errores, enunciado: [`${q}.`], pregunta: ['¿Qué etapa de la metalurgia es?'], datos: D_MET,
      solucion: [`Esta etapa ${POR_M[k]}.`, { concentra: 'mena → concentrado', reduce: 'óxido → metal', refina: 'metal impuro → metal casi puro', tuesta: 'sulfuro + O₂ → óxido + SO₂' }[k]],
      pasos: [paso('pide', 'Piden el nombre de la etapa que describe el enunciado.'), paso('datos', 'El enunciado dice con qué se empieza y qué queda al final.'), paso('regla', 'Miro el estado del metal: mezclado con roca, unido al azufre, unido al oxígeno o ya libre pero impuro. Cada etapa parte de uno de ellos.', 'mena → concentrado → óxido → metal → metal refinado'), paso('aplica', `Lo que se describe ${POR_M[k]}.`), paso('sentido', `Por eso es «${PASOS_M[k].t.toLowerCase()}». ${k === 'concentra' ? 'Es la única de las cuatro en la que no hay reacción química.' : 'Lo confirma que al final hay una sustancia distinta de la del comienzo.'}`.replace(k === 'refina' ? 'Lo confirma que al final hay una sustancia distinta de la del comienzo.' : '\u0000', 'Lo confirma que el metal ya estaba libre al comienzo.'))],
      _datos: { k } }, 'mena-etapa');
  }
  // Alto horno: 160 kg de Fe₂O₃ dan 112 kg de Fe. La hematita trae una parte de Fe₂O₃.
  function menaHorno(rng, banco) {
    const m = 160 * rng.elegir(banco === 'resuelve' ? [3, 7] : [1, 2, 4, 5, 10]), p = rng.elegir(banco === 'resuelve' ? [65, 85] : [50, 60, 70, 75, 80, 90]), ox = m * p / 100, v = ox * 112 / 160, t = x => `${n(x, 1)} kg`;
    const errores = [err('QM-SIN-LEY', t(m * 0.7), 'Eso usa toda la roca como si fuera Fe₂O₃. Solo una parte lo es.'), err('QM-OXIDO-UN-FE', t(ox * 56 / 160), 'Eso cuenta un solo átomo de Fe por cada Fe₂O₃. La fórmula lleva dos.'), err('QM-TODO-METAL', t(ox), 'Esa es la masa de Fe₂O₃. Al reducirlo se va el oxígeno, y pesa menos.'), err('QM-SOLO-OXIGENO', t(ox * 48 / 160), 'Esa es la masa de oxígeno que se lleva el CO. Piden la de hierro.')];
    return caso({ correcta: t(v), errores, enunciado: [`A un alto horno entran ${t(m)} de una mena de hierro con ${n(p)} % de Fe₂O₃. Todo el óxido se reduce.`], pregunta: ['¿Cuánto hierro sale?'], datos: ['Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂', 'Masas molares: Fe₂O₃, 160 g/mol; Fe, 56 g/mol'],
      solucion: [`La mena trae ${n(m)} · ${n(p / 100)} = ${t(ox)} de Fe₂O₃. Cada 160 kg de óxido dan 2 · 56 = 112 kg de hierro.`, `${n(ox, 1)} · 112/160 = ${t(v)}`],
      pasos: [paso('pide', 'Piden la masa de hierro que sale del horno.'), paso('datos', `Entran ${t(m)} de mena, y el ${n(p)} % es Fe₂O₃.`), paso('regla', 'Primero separo cuánto óxido hay en la mena. Después uso la ecuación: un Fe₂O₃ da dos Fe.', '160 g de Fe₂O₃ → 112 g de Fe'), paso('cuentas', `El óxido pesa ${n(m)} · ${n(p / 100)} = ${t(ox)}.`, `${n(ox, 1)} · 112/160 = ${t(v)}`), paso('sentido', `Sale menos hierro que óxido, porque ${t(ox - v)} eran oxígeno y se fueron con el CO₂.`)],
      _datos: { m, p } }, 'mena-horno');
  }

  const CONSTRUIR = { 'frac-plato': fracPlato, 'frac-proceso': fracProceso, 'craq-falta': craqFalta, 'craq-masa': craqMasa, 'oct-patron': octPatron, 'oct-motor': octMotor, 'oct-afirma': octAfirma, 'oct-mezcla': octMezcla,
    'comb-o2': combO2, 'comb-masa': combMasa, 'comb-co': combCo, 'comb-parte': combParte, 'mena-metal': menaMetal, 'mena-etapa': menaEtapa, 'mena-ley': menaLey, 'mena-horno': menaHorno };
  const TIPOS_POR_IDEA = {
    'destilar-separa': ['frac-plato', 'frac-proceso', 'craq-falta', 'craq-masa'],
    octanaje: ['oct-patron', 'oct-motor', 'oct-afirma', 'oct-mezcla'],
    combustion: ['comb-o2', 'comb-masa', 'comb-co', 'comb-parte'],
    'mena-ley-metal': ['mena-metal', 'mena-etapa', 'mena-ley', 'mena-horno'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) tipos.forEach((t, i) => { IDEA_DE[t] = idea; NIVEL[t] = [1, 2, 2, 3][i]; });
  Object.assign(NIVEL, { 'oct-motor': 1, 'mena-etapa': 1 });
  // Los tipos de concepto tienen alternativas de texto fijo: si todas las mezclas se parecen, valen las cuatro primeras.
  const CONCEPTO = new Set(['frac-plato', 'frac-proceso', 'oct-motor', 'oct-afirma', 'mena-etapa']);
  // Un distractor a menos del 2 % de la correcta (mismo formato y unidad) no se distingue al resolver con redondeo: se quita.
  const medida = t => { const m = /^(\d[\d ]*(?:,\d+)?) (\S.*)$/.exec(String(t)); return m ? [parseFloat(m[1].replace(/ /g, '').replace(',', '.')), m[2]] : null; };
  const pegado = (a, b) => { const x = medida(a), y = medida(b); return !!(x && y && x[1] === y[1] && Math.abs(x[0] - y[0]) <= 0.02 * Math.abs(x[0])); };
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 300; k++) {
      const o = CONSTRUIR[tipo](rng, banco), vistos = new Set([o.correcta]), pool = [];
      for (const e of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(e.texto) && !pegado(o.correcta, e.texto)) { vistos.add(e.texto); pool.push(e); }
      const alCerrar = o.alCerrar; delete o.alCerrar;
      const sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (sub) o.errores = sub; else if (CONCEPTO.has(tipo) && pool.length >= 3) o.errores = pool.slice(0, 4); else continue;
      if (alCerrar) alCerrar(o, rng);
      return o;
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, n, pot, pl, D, CONSTRUIR, construir, pegado, TIPOS_POR_IDEA, NIVEL, IDEA_DE, FRAC, PROCESO, PASOS_M, CRAQ, CH };
});
