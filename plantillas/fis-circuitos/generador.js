/*
 * Generador «Corriente eléctrica y circuitos»: la práctica de las seis ideas de fisica.corriente-y-circuitos
 * (contenido/teoria/fisica/corriente-y-circuitos.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['fis-circuitos']) y en Node (require). 10 dic 2026, etapa 16
 * (docs/etapa16/propuesta-fisica.md). Las cuentas son cortas y viven aquí (regla 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   no-se-gasta        cargaPasa (1) Q = I · t · bateriaDura (2) las horas que dura una batería en mAh · cargaGrafica (3)
 *                      el área bajo una gráfica de corriente contra tiempo
 *   ohm-resistividad   corrienteOhm (1) I = V / R · alambreMetro (2) un alambre de tantos ohmios por metro · caliente (3)
 *                      R = R₀ · (1 + α · ΔT)
 *   serie-paralelo     tresSerie (1) la corriente de tres en serie · igualesParalelo (2) n focos iguales en paralelo ·
 *                      voltajeGrupo (3) el voltaje de un grupo en paralelo dentro de un circuito mixto
 *   fem-y-medidores    bornes (1) V = ε − I · r · corrienteReal (2) I = ε / (R + r) · femOculta (3) la fem desde el
 *                      voltaje de los bornes y la resistencia de afuera
 *   kirchhoff          nudoTres (1) regla de nudos · pilasInternas (2) dos pilas al derecho con resistencia interna ·
 *                      cargador (3) la corriente de carga de una batería
 *   potencia-joule     potenciaVI (1) P = V · I · costo (2) el costo en soles · serieCalor (3) la potencia de una
 *                      resistencia en serie
 * Colores, los de la unidad: I carmín (h), V y ε naranja (o), R turquesa (i), P violeta (f). Datos (contrato, punto 13): las
 * fórmulas y las equivalencias; nunca la respuesta. Errores: C1, C2 y C10 documentados (Engelhardt y Beichner 2004;
 * Periago y Bohigas 2005); los CI-* son hipótesis de diseño (docs/etapa16/propuesta-fisica.md).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-circuitos';
  const FUENTE = 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md';
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => (un === 'S/' ? `S/ ${f(x, d)}` : `${f(x, d)} ${un}`);
  const VARS = { I: { nombre: 'la corriente', color: 'h' }, V: { nombre: 'el voltaje', color: 'o' }, R: { nombre: 'la resistencia', color: 'i' }, P: { nombre: 'la potencia', color: 'f' } };
  const e = (id, valor, explicar) => ({ id, valor, explicar });
  const doc = (id, valor, explicar) => Object.assign(e(id, valor, explicar), { respaldo: 'documentado' });

  const D = {
    corr: 'Corriente: I = Q / t, la carga que pasa entre el tiempo',
    mah: '1 mAh: la carga que pasa con 1 mA durante 1 hora',
    area: 'En una gráfica de corriente contra tiempo, la carga es el área bajo la línea',
    ohm: 'Ley de Ohm: V = I · R',
    temp: 'R = R₀ · (1 + α · ΔT), con R₀ la resistencia antes de calentar',
    serie: 'En serie, la resistencia equivalente es la suma R₁ + R₂; la misma corriente en todas',
    paralelo: 'En paralelo, la resistencia equivalente R cumple 1/R = 1/R₁ + 1/R₂; el mismo voltaje en todas',
    fem: 'Pila real: V = ε − I · r, con r la resistencia interna',
    femI: 'I = ε / (R + r)',
    nudos: 'Regla de nudos: lo que entra a un nudo es igual a lo que sale',
    mallas: 'Regla de mallas: la suma de las fem = la suma de los I · R',
    opuesta: 'Una fem que empuja en contra del recorrido se resta',
    pot: 'Potencia: P = V · I',
    potR: 'P = I² · R = V² / R',
    energia: 'Energía: E = P · t; 1 kWh = 1000 W durante 1 h',
  };

  const TIPOS_POR_IDEA = {
    'no-se-gasta': ['cargaPasa', 'bateriaDura', 'cargaGrafica'],
    'ohm-resistividad': ['corrienteOhm', 'alambreMetro', 'caliente'],
    'serie-paralelo': ['tresSerie', 'igualesParalelo', 'voltajeGrupo'],
    'fem-y-medidores': ['bornes', 'corrienteReal', 'femOculta'],
    'kirchhoff': ['nudoTres', 'pilasInternas', 'cargador'],
    'potencia-joule': ['potenciaVI', 'costo', 'serieCalor'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'cargaPasa', 'papel-2': 'corrienteOhm', 'papel-3': 'tresSerie', 'papel-4': 'bornes', 'papel-5': 'nudoTres',
    'papel-6': 'potenciaVI', 'papel-7': 'alambreMetro', 'papel-8': 'voltajeGrupo', 'papel-9': 'cargador', 'papel-10': 'serieCalor' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && PAPEL[String(semilla)];
    const tipo = forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  function cerrar(rng, semilla, tipo, o) {
    if (!Number.isFinite(o.correcta) || o.correcta === 0 || !exacto(o.correcta, 2)) return null;
    const ok = o.fmt(o.correcta);
    if (o.datos.some(l => l.includes(ok))) return null;   // los datos no traen la respuesta escrita
    const vistos = new Set([ok]), errores = [];
    for (const x of o.errores) {
      if (!Number.isFinite(x.valor)) continue;
      if (Math.abs(x.valor - o.correcta) < 0.02 * Math.abs(o.correcta)) return null;   // ninguna a menos del 2 %
      const t0 = o.fmt(x.valor), t = exacto(x.valor, 2) ? t0 : `unos ${t0}`;           // «unos» si se redondea
      if (t === ok || /^(unos )?(S\/ )?0 /.test(t) || /^(unos )?S\/ 0$/.test(t)) return null;
      if (vistos.has(t)) continue;
      vistos.add(t);
      errores.push({ id: x.id, valor: x.valor, texto: t, explicacion: x.explicar(t), respaldo: x.respaldo || 'hipotesis', fuente: FUENTE });
    }
    if (errores.length < 3) return null;
    const elegidas = [{ valor: o.correcta, texto: ok, correcta: true, error: null },
      ...errores.slice(0, 4).map(x => ({ valor: x.valor, texto: x.texto, correcta: false, error: { id: x.id, explicacion: x.explicacion, respaldo: x.respaldo, fuente: x.fuente } }))];
    const alternativas = rng.barajar(elegidas).map((a, i) => Object.assign({ letra: 'ABCDE'[i] }, a));
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    return {
      id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: o.correcta, unidad: o.unidad || '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ---------------- Idea 1 ----------------
  function cargaPasa(rng) {
    const I = rng.elegir([0.2, 0.4, 0.5, 1.5, 2.5]), t = rng.elegir([20, 30, 50, 80, 120]), bien = I * t;
    return { enunciado: ['Por el motor de un carrito de juguete pasan ', v('I', `${f(I)} A`), ` durante ${f(t)} s.`], pregunta: ['¿Cuánta carga pasa por el motor?'],
      datos: [D.corr, '1 A = 1 C/s'], correcta: bien, fmt: u('C'), unidad: 'C',
      errores: [e('CI-DIVIDE', I / t, x => `Usar la corriente y el tiempo está bien, pero la carga es su producto, no su división. Dividiendo sale ${x}.`),
        e('CI-DIVIDE', t / I, x => `Usar la corriente y el tiempo está bien, pero se multiplican. Con el tiempo entre la corriente sale ${x}.`),
        e('CI-SUMA', I + t, x => `Usar los dos datos está bien, pero la carga es corriente por tiempo. Sumándolos sale ${x}.`)],
      solucion: [['Pasan ', v('I', `${f(I)} C`), ' cada segundo.'], [`Q = ${f(I)} · ${f(t)} = ${f(bien)} C.`]], _datos: { I, t } };
  }
  function bateriaDura(rng) {
    const mAh = rng.elegir([2000, 3000, 4000, 5000, 6000]), mA = rng.elegir([200, 250, 400, 500, 800]), bien = mAh / mA;
    return { enunciado: [`La batería de un celular guarda ${f(mAh)} mAh. El celular le pide `, v('I', `${f(mA)} mA`), ' todo el tiempo.'], pregunta: ['¿Cuántas horas dura la batería?'],
      datos: [D.corr, D.mah], correcta: bien, fmt: u('h'), unidad: 'h',
      errores: [e('CI-POR', mAh * mA / 1e6, x => `Usar la carga y la corriente está bien, pero el tiempo es la carga entre la corriente. Multiplicando amperes por amperes hora sale ${x}.`),
        e('CI-OHM-INV', mA / mAh, x => `Dividir está bien, pero va la carga entre la corriente, no al revés. Invertida sale ${x}.`),
        e('CI-UNID', mAh / mA * 60, x => `La división está bien: da ${f(bien)}. Pero ya son horas, porque la carga está en mAh; no hay que multiplicar por 60. Así sale ${x}.`)],
      solucion: [['El tiempo es la carga entre la corriente: ', v('I', `${f(mA)} mA`), '.'], [`t = ${f(mAh)} / ${f(mA)} = ${f(bien)} h.`]], _datos: { mAh, mA } };
  }
  function cargaGrafica(rng) {
    const I = rng.elegir([2, 3, 4, 6]), a = rng.elegir([2, 3, 5]), b = rng.elegir([2, 4, 6]), bien = I * a + I * b / 2;
    return { enunciado: ['En una gráfica de corriente contra tiempo, la corriente vale ', v('I', `${f(I)} A`), ` durante ${a} s y después baja parejo hasta cero en ${b} s más.`], pregunta: ['¿Cuánta carga pasó en total?'],
      datos: [D.area, 'Área de un triángulo: base por altura entre 2'], correcta: bien, fmt: u('C'), unidad: 'C',
      errores: [e('CI-AREA', I * (a + b), x => `Sumar las áreas está bien, pero la bajada es un triángulo: vale la mitad de su rectángulo. Con el rectángulo entero sale ${x}.`),
        e('CI-AREA', I * a, x => `El rectángulo está bien, pero mientras la corriente baja también pasa carga. Sin la bajada sale ${x}.`),
        e('CI-AREA', I * (a + b) / 2, x => `Usar el área está bien, pero solo la bajada es un triángulo. Dividiendo todo entre 2 sale ${x}.`)],
      solucion: [[`Rectángulo: ${f(I)} · ${a} = ${f(I * a)} C. Triángulo: ${f(I)} · ${b} / 2 = ${f(I * b / 2)} C.`], [`Q = ${f(I * a)} + ${f(I * b / 2)} = ${f(bien)} C.`]], _datos: { I, a, b } };
  }
  // ---------------- Idea 2 ----------------
  function corrienteOhm(rng) {
    const R = rng.elegir([4, 5, 8, 12, 20, 40]), V = rng.elegir([6, 9, 12, 24]), bien = V / R;
    return { enunciado: ['Una resistencia de ', v('R', `${f(R)} Ω`), ' se conecta a una batería de ', v('V', `${f(V)} V`), '.'], pregunta: ['¿Qué corriente pasa por ella?'],
      datos: [D.ohm], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-OHM-INV', R / V, x => `Dividir está bien, pero va el voltaje entre la resistencia. Al revés sale ${x}.`),
        e('CI-OHM-POR', V * R, x => `Usar la ley de Ohm está bien, pero la corriente es el voltaje entre la resistencia. Multiplicando sale ${x}.`),
        e('CI-SIN-R', V, x => `Es cierto que la batería da ${f(V)} V, pero eso es el voltaje: la corriente depende también de la resistencia. Copiando el voltaje como corriente sale ${x}.`)],
      solucion: [['De ', v('V', 'V'), ' = ', v('I', 'I'), ' · ', v('R', 'R'), ' se despeja la corriente.'], [`I = ${f(V)} / ${f(R)} = ${f(bien)} A.`]], _datos: { R, V } };
  }
  function alambreMetro(rng) {
    const k = rng.elegir([2, 4, 5]), L = rng.elegir([0.5, 1.5, 2, 2.5, 3]), V = rng.elegir([6, 12, 30]), bien = V / (k * L);
    return { enunciado: [`Un alambre de nicromo tiene ${k} Ω por cada metro. Se corta un pedazo de ${f(L)} m y se conecta a `, v('V', `${f(V)} V`), '.'], pregunta: ['¿Qué corriente pasa por el pedazo?'],
      datos: [D.ohm, 'La resistencia de un alambre es proporcional a su largo'], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-SIN-LARGO', V / k, x => `La ley de Ohm está bien, pero ${k} Ω es la resistencia de un metro: el pedazo mide ${f(L)} m. Con un metro sale ${x}.`),
        e('PR4', V * L / k, x => `Usar el largo está bien, pero un alambre más largo tiene más resistencia, no menos. Dividiendo la resistencia entre el largo sale ${x}.`),
        e('CI-OHM-INV', k * L / V, x => `La resistencia del pedazo está bien, pero la corriente es el voltaje entre ella. Al revés sale ${x}.`)],
      solucion: [['La resistencia del pedazo: ', v('R', `${k} · ${f(L)} = ${f(k * L)} Ω`), '.'], [`I = ${f(V)} / ${f(k * L)} = ${f(bien)} A.`]], _datos: { k, L, V } };
  }
  function caliente(rng) {
    const R0 = rng.elegir([10, 20, 50, 100]), a = rng.elegir([0.004, 0.005]), dT = rng.elegir([20, 40, 50, 80]), bien = R0 * (1 + a * dT);
    return { enunciado: ['Un alambre tiene ', v('R', `${f(R0)} Ω`), ` a 20 °C. Se calienta hasta ${20 + dT} °C. Para su metal, α = ${f(a, 3)} por °C.`], pregunta: ['¿Qué resistencia tiene caliente?'],
      datos: [D.temp], correcta: bien, fmt: u('Ω'), unidad: 'Ω',
      errores: [e('CI-FINAL', R0 * (1 + a * (20 + dT)), x => `La fórmula está bien, pero va el cambio de temperatura, ${dT} °C, no la temperatura final. Con ${20 + dT} °C sale ${x}.`),
        e('CI-SIN-UNO', R0 * a * dT, x => `Multiplicar por α y por el cambio está bien, pero eso da solo lo que sube. Falta sumarlo a la resistencia de antes. Así sale ${x}.`),
        e('PR4', R0 * (1 - a * dT), x => `Usar el cambio de ${dT} °C está bien, pero un metal que se calienta frena más: la resistencia sube. Restando sale ${x}.`)],
      solucion: [[`El cambio de temperatura es ${dT} °C.`], [`R = ${f(R0)} · (1 + ${f(a, 3)} · ${dT}) = ${f(bien)} Ω.`]], _datos: { R0, a, dT } };
  }
  // ---------------- Idea 3 ----------------
  function tresSerie(rng) {
    const a = rng.elegir([1, 2, 3]), b = rng.elegir([4, 5]), cc = rng.elegir([3, 6, 9]), V = rng.elegir([12, 24, 36]), bien = V / (a + b + cc);
    return { enunciado: [`Tres resistencias, de ${a} Ω, ${b} Ω y ${cc} Ω, se conectan en serie a una batería de `, v('V', `${V} V`), '.'], pregunta: ['¿Qué corriente pasa por ellas?'],
      datos: [D.serie, D.ohm], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-REQ', V / a + V / b + V / cc, x => `Usar la ley de Ohm está bien, pero en serie no recibe cada una el voltaje entero: se reparte. Como en paralelo sale ${x}.`),
        doc('C2', V / a, x => `La ley de Ohm está bien, pero la corriente no la fija la primera resistencia: las tres están en el mismo camino. Con la primera sola sale ${x}.`),
        e('CI-OHM-INV', (a + b + cc) / V, x => `Sumar las resistencias está bien, pero la corriente es el voltaje entre esa suma. Al revés sale ${x}.`)],
      solucion: [['En serie se suman: ', v('R', `${a} + ${b} + ${cc} = ${a + b + cc} Ω`), '.'], [`I = ${V} / ${a + b + cc} = ${f(bien)} A.`]], _datos: { a, b, c: cc, V } };
  }
  function igualesParalelo(rng) {
    const n = rng.elegir([2, 3, 4, 5]), R = rng.elegir([6, 12, 24, 60]), V = rng.elegir([6, 12, 24]), bien = n * V / R;
    return { enunciado: [`${n} focos iguales, de `, v('R', `${R} Ω`), ' cada uno, se conectan en paralelo a una batería de ', v('V', `${V} V`), '.'], pregunta: ['¿Qué corriente entrega la batería?'],
      datos: [D.paralelo, D.ohm], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [doc('C1', V / R, x => `La corriente de un foco está bien, pero la batería no entrega siempre lo mismo: alimenta los ${n} focos a la vez. Con uno solo sale ${x}.`),
        e('CI-REQ', V / (n * R), x => `Usar la ley de Ohm está bien, pero en paralelo las resistencias no se suman: cada foco es un camino más. Sumándolas sale ${x}.`),
        e('CI-OHM-INV', R / V * n, x => `Multiplicar por el número de focos está bien, pero la corriente de cada uno es el voltaje entre su resistencia. Al revés sale ${x}.`)],
      solucion: [['Cada foco recibe el voltaje entero: ', v('I', `${V} / ${R} = ${f(V / R)} A`), '.'], [`La batería entrega ${n} · ${f(V / R)} = ${f(bien)} A.`]], _datos: { n, R, V } };
  }
  function voltajeGrupo(rng) {
    const a = rng.elegir([2, 4, 6, 8]), par = rng.elegir([[6, 3], [12, 4], [12, 6], [6, 6], [20, 5]]), V = rng.elegir([12, 24, 30, 36]);
    const p = par[0] * par[1] / (par[0] + par[1]), I = V / (a + p), bien = I * p;
    if (!exacto(I, 2)) return null;
    return { enunciado: [`Una resistencia de ${a} Ω está en serie con un grupo de dos en paralelo, de ${par[0]} Ω y ${par[1]} Ω. Todo se conecta a `, v('V', `${V} V`), '.'], pregunta: ['¿Qué voltaje hay en el grupo en paralelo?'],
      datos: [D.serie, D.paralelo, D.ohm], correcta: bien, fmt: u('V'), unidad: 'V',
      errores: [e('CI-REQ', V, x => `Es cierto que la batería da ${x}, pero la resistencia en serie se queda con una parte antes de llegar al grupo.`),
        e('CI-OTRA-RESISTENCIA', I * a, x => `La corriente de ${f(I)} A está bien, pero ${x} es el voltaje de la resistencia en serie. El del grupo es el resto.`),
        e('CI-REPARTO', V / 2, x => `Repartir el voltaje está bien, pero no por mitades: depende de las resistencias. Por mitades sale ${x}.`)],
      solucion: [['El grupo equivale a ', v('R', `${f(p)} Ω`), `; la corriente es ${V} / (${a} + ${f(p)}) = ${f(I)} A.`], [`V = ${f(I)} · ${f(p)} = ${f(bien)} V.`]], _datos: { a, b: par[0], c: par[1], V } };
  }
  // ---------------- Idea 4 ----------------
  function bornes(rng) {
    const eps = rng.elegir([6, 9, 12, 24]), r = rng.elegir([0.5, 1, 1.5, 2]), I = rng.elegir([0.5, 1, 2, 3]), bien = eps - I * r;
    if (bien < eps / 2) return null;
    return { enunciado: ['Una batería de ', v('V', `${eps} V`), ` de fem y ${f(r)} Ω de resistencia interna entrega `, v('I', `${f(I)} A`), '.'], pregunta: ['¿Qué voltaje hay entre sus bornes?'],
      datos: [D.fem], correcta: bien, fmt: u('V'), unidad: 'V',
      errores: [e('CI-SIN-INTERNA', eps, x => `Es cierto que la fem es ${x}, pero con corriente una parte se queda en la resistencia interna.`),
        e('CI-SUMA-PERDIDA', eps + I * r, x => `La caída de ${f(I * r)} V está bien, pero se resta de la fem. Sumándola sale ${x}.`),
        e('CI-OTRA-MAGNITUD', I * r, x => `La cuenta de la corriente por la resistencia interna está bien, pero ${x} es lo que se pierde adentro, no lo que queda en los bornes.`)],
      solucion: [['Adentro se pierden ', v('I', `${f(I)}`), ` · ${f(r)} = ${f(I * r)} V.`], [`V = ${eps} − ${f(I * r)} = ${f(bien)} V.`]], _datos: { eps, r, I } };
  }
  function corrienteReal(rng) {
    const eps = rng.elegir([6, 9, 12, 18]), r = rng.elegir([0.5, 1, 2]), R = rng.elegir([2.5, 4, 5, 7, 8, 10]), bien = eps / (R + r);
    return { enunciado: ['Una batería de ', v('V', `${eps} V`), ` de fem y ${f(r)} Ω de resistencia interna alimenta un foco de `, v('R', `${f(R)} Ω`), '.'], pregunta: ['¿Qué corriente pasa por el foco?'],
      datos: [D.femI], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-SIN-INTERNA', eps / R, x => `Dividir la fem entre la resistencia está bien, pero falta la interna, que está en serie. Sin ella sale ${x}.`),
        e('CI-OTRA-RESISTENCIA', eps / r, x => `Dividir la fem entre una resistencia está bien, pero van las dos, la del foco y la interna. Con la interna sola sale ${x}.`),
        e('CI-OHM-INV', (R + r) / eps, x => `Sumar las dos resistencias está bien, pero la corriente es la fem entre esa suma, no al revés. Invertida sale ${x}.`)],
      solucion: [['La resistencia interna está en serie con la del foco: ', v('R', `${f(R)} + ${f(r)} = ${f(R + r)} Ω`), '.'], [`I = ${eps} / ${f(R + r)} = ${f(bien)} A.`]], _datos: { eps, r, R } };
  }
  function femOculta(rng) {
    const r = rng.elegir([0.5, 1, 2]), R = rng.elegir([4, 5, 8, 10]), I = rng.elegir([0.5, 1, 1.5, 2]), V = I * R, bien = I * (R + r);
    return { enunciado: ['Una batería con ', `${f(r)} Ω de resistencia interna alimenta una resistencia de `, v('R', `${R} Ω`), '. Un voltímetro en los bornes marca ', v('V', `${f(V)} V`), '.'], pregunta: ['¿Cuál es la fem de la batería?'],
      datos: [D.fem, D.ohm], correcta: bien, fmt: u('V'), unidad: 'V',
      errores: [e('CI-SIN-INTERNA', V, x => `Es cierto que los bornes tienen ${x}, pero la fem es mayor: falta lo que se pierde en la resistencia interna.`),
        e('CI-SUMA-PERDIDA', V - I * r, x => `La corriente de ${f(I)} A y la caída interna están bien, pero la fem es el voltaje de los bornes más esa caída. Restándola sale ${x}.`),
        e('CI-OTRA-RESISTENCIA', 2 * V, x => `Sumar la caída interna al voltaje de los bornes está bien, pero la corriente sale de la resistencia de afuera, ${R} Ω, que es la que mide el voltímetro. Con la interna, la corriente sería ${f(V)} / ${f(r)} y la fem daría ${x}.`)],
      solucion: [['La corriente: ', v('I', `${f(V)} / ${R} = ${f(I)} A`), '.'], [`ε = ${f(V)} + ${f(I)} · ${f(r)} = ${f(bien)} V.`]], _datos: { r, R, V } };
  }
  // ---------------- Idea 5 ----------------
  function nudoTres(rng) {
    const a = rng.elegir([3, 5, 6, 8]), b = rng.elegir([0.5, 1.5, 2, 2.5]), bien = a - b;
    return { enunciado: ['A un nudo llegan ', v('I', `${f(a)} A`), ' por un cable. Por una de las dos salidas se van ', v('I', `${f(b)} A`), '.'], pregunta: ['¿Cuánta corriente se va por la otra salida?'],
      datos: [D.nudos], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-NUDO-SUMA', a + b, x => `Usar las dos corrientes está bien, pero una entra y la otra sale: se restan. Sumándolas sale ${x}.`),
        doc('C11', a / 2, x => `Repartir lo que entra está bien, pero no siempre por mitades: una salida ya lleva ${f(b)} A. Por mitades sale ${x}.`),
        e('CI-NUDO-SUMA', a, x => `Es cierto que entran ${x}, pero se reparten entre las dos salidas: por una sola no puede irse todo.`)],
      solucion: [['Lo que entra es igual a lo que sale.'], [`I = ${f(a)} − ${f(b)} = ${f(bien)} A.`]], _datos: { a, b } };
  }
  function pilasInternas(rng) {
    const n = rng.elegir([2, 3, 4]), r = rng.elegir([0.5, 1]), R = rng.elegir([2, 3, 4.5, 6, 9]), bien = n * 1.5 / (R + n * r);
    return { enunciado: [`${n} pilas de 1,5 V, cada una con ${f(r)} Ω de resistencia interna, se ponen en serie y al derecho para alimentar un foco de `, v('R', `${f(R)} Ω`), '.'], pregunta: ['¿Qué corriente pasa?'],
      datos: [D.mallas], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-SIN-INTERNA', n * 1.5 / R, x => `Sumar las fem está bien, pero las resistencias internas también están en la malla. Sin ellas sale ${x}.`),
        e('CI-UNA-INTERNA', n * 1.5 / (R + r), x => `Sumar las fem está bien, pero cada pila trae su resistencia interna: son ${n}, no una. Con una sola sale ${x}.`),
        doc('C1', 1.5 / (R + n * r), x => `Sumar todas las resistencias está bien, pero las fem de las pilas en serie también se suman. Con una sola fem sale ${x}.`)],
      solucion: [[`Las fem suman ${f(n * 1.5)} V y las resistencias, ${f(R)} + ${n} · ${f(r)} = ${f(R + n * r)} Ω.`], [`I = ${f(n * 1.5)} / ${f(R + n * r)} = ${f(bien)} A.`]], _datos: { n, r, R } };
  }
  function cargador(rng) {
    const E = rng.elegir([14, 15, 16, 18]), eps = 12, R = rng.elegir([0.5, 1, 1.5, 2, 4]), bien = (E - eps) / R;
    return { enunciado: ['Un cargador de ', v('V', `${E} V`), ' se conecta a una batería de ', v('V', '12 V'), ` para cargarla, positivo con positivo. Entre los dos suman ${f(R)} Ω de resistencia.`], pregunta: ['¿Qué corriente de carga pasa?'],
      datos: [D.mallas, D.opuesta], correcta: bien, fmt: u('A'), unidad: 'A',
      errores: [e('CI-SUMA-FEM', (E + eps) / R, x => `Dividir entre la resistencia está bien, pero la batería empuja en contra del cargador: su fem se resta. Sumándola sale ${x}.`),
        e('CI-MAYOR', E / R, x => `Dividir entre la resistencia está bien, pero la batería no se queda quieta: empuja en contra con sus 12 V. Sin ella sale ${x}.`),
        e('CI-OHM-POR', (E - eps) * R, x => `Restar las dos fem está bien, pero la corriente es esa diferencia entre la resistencia. Multiplicando sale ${x}.`)],
      solucion: [['La fem neta: ', v('V', `${E} − 12 = ${E - eps} V`), '.'], [`I = ${E - eps} / ${f(R)} = ${f(bien)} A.`]], _datos: { E, R } };
  }
  // ---------------- Idea 6 ----------------
  function potenciaVI(rng) {
    const V = rng.elegir([6, 9, 12, 24, 220]), I = rng.elegir([0.5, 1.5, 2, 2.5, 4]), bien = V * I;
    return { enunciado: ['Un aparato conectado a ', v('V', `${V} V`), ' deja pasar ', v('I', `${f(I)} A`), '.'], pregunta: ['¿Qué potencia consume?'],
      datos: [D.pot], correcta: bien, fmt: u('W'), unidad: 'W',
      errores: [e('CI-OTRA-MAGNITUD', V / I, x => `Usar el voltaje y la corriente está bien, pero su división da la resistencia, en ohmios. La potencia es su producto. Dividiendo sale ${x}.`),
        e('CI-CUADRADO', V * I * I, x => `Multiplicar el voltaje por la corriente está bien, pero la corriente va una sola vez. Al cuadrado sale ${x}.`),
        e('CI-SUMA', V + I, x => `Usar los dos datos está bien, pero se multiplican. Sumándolos sale ${x}.`)],
      solucion: [['La potencia es ', v('V', 'V'), ' · ', v('I', 'I'), '.'], [`P = ${V} · ${f(I)} = ${f(bien)} W.`]], _datos: { V, I } };
  }
  function costo(rng) {
    const W = rng.elegir([500, 1000, 1500, 2000]), h = rng.elegir([2, 3, 4, 5]), dias = rng.elegir([10, 20, 30]), precio = rng.elegir([0.6, 0.7, 0.8]), bien = W / 1000 * h * dias * precio;
    return { enunciado: ['Una estufa de ', v('P', `${f(W)} W`), ` funciona ${h} horas cada día durante ${dias} días. El kWh cuesta S/ ${f(precio).replace(/,(\d)$/, ',$10')}.`], pregunta: ['¿Cuánto cuesta esa energía?'],
      datos: [D.energia, '1 kW = 1000 W'], correcta: bien, fmt: u('S/'), unidad: 'S/',
      errores: [e('CI-SIN-TIEMPO', W / 1000 * h * precio, x => `La energía de un día está bien, pero son ${dias} días. Con un solo día sale ${x}.`),
        e('CI-SIN-TIEMPO', W / 1000 * dias * precio, x => `Pasar a kilowatts está bien, pero cada día funciona ${h} horas, no una. Sin las horas sale ${x}.`),
        e('CI-UNID', W / 1000 * h * dias, x => `La energía, ${f(W / 1000 * h * dias)} kWh, está bien, pero falta multiplicarla por el precio de cada kWh. Sin el precio sale ${x}.`)],
      solucion: [['Energía: ', v('P', `${f(W / 1000)} kW`), ` · ${h} h · ${dias} = ${f(W / 1000 * h * dias)} kWh.`], [`Costo: ${f(W / 1000 * h * dias)} · ${f(precio).replace(/,(\d)$/, ',$10')} = S/ ${f(bien)}.`]], _datos: { W, h, dias, precio } };
  }
  function serieCalor(rng) {
    const a = rng.elegir([2, 3, 4, 6]), b = rng.elegir([6, 8, 9, 12]), V = rng.elegir([12, 24, 36]), I = V / (a + b), bien = I * I * b;
    if (!exacto(I, 2) || a === b) return null;
    return { enunciado: [`Una resistencia de ${a} Ω y otra de `, v('R', `${b} Ω`), ', en serie, se conectan a ', v('V', `${V} V`), '.'], pregunta: [`¿Qué potencia convierte en calor la de ${b} Ω?`],
      datos: [D.potR, D.serie, D.ohm], correcta: bien, fmt: u('W'), unidad: 'W',
      errores: [e('CI-NOMINAL', V * V / b, x => `Usar la potencia con el voltaje está bien, pero la resistencia de ${b} Ω no recibe los ${V} V enteros: se reparten en la serie. Con todo el voltaje sale ${x}.`),
        e('CI-OTRA-RESISTENCIA', I * I * a, x => `La corriente de ${f(I)} A está bien, pero piden la potencia de la resistencia de ${b} Ω. Con la de ${a} Ω sale ${x}.`),
        e('CI-OTRA-MAGNITUD', I * b, x => `La corriente de ${f(I)} A está bien, pero multiplicarla por la resistencia da el voltaje. Falta multiplicar otra vez por la corriente. Así sale ${x}.`)],
      solucion: [['La corriente: ', v('I', `${V} / (${a} + ${b}) = ${f(I)} A`), '.'], [`P = ${f(I)}² · ${b} = ${f(bien)} W.`]], _datos: { a, b, V } };
  }

  const CONSTRUIR = { cargaPasa, bateriaDura, cargaGrafica, corrienteOhm, alambreMetro, caliente, tresSerie, igualesParalelo, voltajeGrupo,
    bornes, corrienteReal, femOculta, nudoTres, pilasInternas, cargador, potenciaVI, costo, serieCalor };

  return { id: ID, titulo: 'Corriente eléctrica y circuitos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
