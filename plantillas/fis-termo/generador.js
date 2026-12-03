/*
 * Generador «Termodinámica»: la práctica de las seis ideas de fisica.termodinamica (contenido/teoria/fisica/termodinamica.js).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['fis-termo']) y en Node
 * (require). 3 dic 2026, etapa 14 (docs/etapa14/propuesta-fisica.md). Las cuentas son cortas y viven aquí (regla 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   gas-ideal         presionTanque (1) P = n · R · T / V · globoSube (2) P · V / T fijo, con °C · energiaHelio (3) ΔU de
 *                     un gas monoatómico a volumen fijo, desde su presión
 *   trabajo-area      presionFija (1) W = P · ΔV · piston (2) W = P · A · d, con cm y kPa · rectaComprime (3) el área de un
 *                     trapecio, en una compresión
 *   primera-ley       balance (1) ΔU = Q − W · calorias (2) Q en calorías · presionLey (3) Q = ΔU + P · ΔV
 *   cuatro-procesos   tanqueHelio (1) Q = n · cv · ΔT · presionHelio (2) Q = n · cp · ΔT · aislado (3) W = −ΔU sin calor
 *   ciclo             eficiencia (1) η = W / Qcal · rectangulo (2) el área encerrada · potencia (3) η · Qcal · vueltas
 *   maquina-termica   carnotK (1) η = 1 − Tfrío / Tcal · carnotC (2) con °C · trabajoMax (3) el tope de Carnot
 *
 * Convención de la unidad, dicha en cada problema que la usa: Q > 0 si el gas recibe calor; W > 0 si el gas hace trabajo
 * (se expande); Q = ΔU + W. Trabajo en joules con kPa · L = J. Colores: P naranja (o), V turquesa (i), T carmín (h),
 * Q violeta (f); W, U, η y n en tinta. Datos (contrato, punto 13): las fórmulas y las equivalencias; nunca la respuesta.
 * Errores: T4, T8, T9, T10 y T11 documentados (Meltzer 2001, Loverude y otros 2002); los TD-* son hipótesis de diseño
 * descritas en docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md («Termodinámica, etapa 14»).
 * La práctica no repite ninguna Predice ni misión de la unidad (los cilindros de 2 L y 6 L a 27 °C; de 2 L y 100 kPa a
 * 6 L y 300 kPa; 200 J de calor con 500 J de trabajo; la isoterma de 400 J; el ciclo de 300 J; la caldera a 600 K con el
 * aire a 300 K; 100 kPa a 400 K; 600 J al subir la pesa; 400 J netos; 400 J de cada 1000 J).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-termo';
  const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';
  const R = 8.31;
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => `${f(x, d)} ${un}`;
  const pl = (n, uno, varios) => (n === 1 ? uno : varios);

  const VARS = { P: { nombre: 'la presión', color: 'o' }, V: { nombre: 'el volumen', color: 'i' }, T: { nombre: 'la temperatura', color: 'h' },
    Q: { nombre: 'el calor', color: 'f' } };
  const e = (id, valor, explicar) => ({ id, valor, explicar });
  const doc = (id, valor, explicar) => Object.assign(e(id, valor, explicar), { respaldo: 'documentado' });

  const D = {
    gas: 'Gas ideal: P · V = n · R · T, con T en kelvin',
    R: 'R = 8,31 J/(mol·K); con kPa y litros, P · V sale en joules',
    kelvin: 'Temperatura en kelvin = temperatura en °C + 273',
    combinada: 'Misma cantidad de gas: P · V / T no cambia',
    U: 'Gas monoatómico (helio): U = 3/2 · n · R · T = 3/2 · P · V',
    kpaL: '1 kPa · 1 L = 1 J',
    W: 'Con la presión fija: W = P · ΔV',
    area: 'El trabajo es el área bajo el camino en el diagrama P–V',
    signo: 'W > 0 si el gas se expande; W < 0 si se comprime',
    cm: '1 m = 100 cm; 1 kPa = 1000 Pa; 1 Pa · 1 m³ = 1 J',
    ley: 'Primera ley: Q = ΔU + W',
    convencion: 'Q > 0 si el gas recibe calor; W > 0 si el gas hace trabajo',
    cal: '1 cal = 4,18 J',
    cv: 'Volumen fijo: Q = n · cv · ΔT; helio: cv = 3/2 · R',
    cp: 'Presión fija: Q = n · cp · ΔT; helio: cp = 5/2 · R',
    du: 'Gas ideal monoatómico: ΔU = 3/2 · n · R · ΔT',
    aislado: 'Sin calor (Q = 0): W = −ΔU',
    eta: 'Eficiencia: η = W / Qcal',
    motor: 'En cada vuelta: Qcal = W + Qfrío',
    neto: 'En un ciclo, el trabajo neto es el área encerrada',
    potencia: 'Potencia = trabajo por segundo; 1 W = 1 J/s',
    carnot: 'Motor ideal (Carnot): η = 1 − Tfrío / Tcal, en kelvin',
  };

  const TIPOS_POR_IDEA = {
    'gas-ideal': ['presionTanque', 'globoSube', 'energiaHelio'],
    'trabajo-area': ['presionFija', 'piston', 'rectaComprime'],
    'primera-ley': ['balance', 'calorias', 'presionLey'],
    'cuatro-procesos': ['tanqueHelio', 'presionHelio', 'aislado'],
    'ciclo': ['eficiencia', 'rectangulo', 'potencia'],
    'maquina-termica': ['carnotK', 'carnotC', 'trabajoMax'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'presionTanque', 'papel-2': 'presionFija', 'papel-3': 'balance', 'papel-4': 'tanqueHelio', 'papel-5': 'eficiencia',
    'papel-6': 'carnotK', 'papel-7': 'globoSube', 'papel-8': 'presionLey', 'papel-9': 'rectangulo', 'papel-10': 'trabajoMax' };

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
    if (!Number.isFinite(o.correcta) || o.correcta === 0) return null;
    const ok = o.fmt(o.correcta);
    if (o.datos.some(l => l.includes(ok))) return null;   // los datos no traen la respuesta escrita
    const vistos = new Set([ok]), errores = [];
    for (const x of o.errores) {
      if (!Number.isFinite(x.valor)) continue;
      // Ninguna a menos del 2 % de la correcta (lecciones e10-e11, 15).
      if (Math.abs(x.valor - o.correcta) < 0.02 * Math.abs(o.correcta)) return null;
      // Un valor que no se escribe exacto con esos decimales va con «unos» (lecciones e10-e11, 15).
      const t0 = (x.fmt || o.fmt)(x.valor), visto = +t0.replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/)[0].replace(',', '.');
      const t = Math.abs(visto - x.valor) <= 1e-9 * Math.max(1, Math.abs(x.valor)) ? t0 : `unos ${t0}`;
      if (t === ok) return null;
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

  // ======================= 1: el gas ideal =======================
  function presionTanque(rng) {
    const n = rng.elegir([0.5, 1, 2, 3, 4]), V = rng.elegir([5, 8, 10, 20, 25]), t = rng.elegir([-23, 7, 17, 27, 47, 77, 127]), T = t + 273;
    const bien = n * R * T / V;
    if (!exacto(bien, 2) || t === 0) return null;
    return {
      enunciado: [`Un balón de acero de ${f(V)} L guarda ${f(n)} mol de nitrógeno a ${f(t)} °C.`],
      pregunta: ['¿Qué presión tiene el gas, en kPa?'], datos: [D.gas, D.R, D.kelvin], correcta: bien, fmt: u('kPa', 2), unidad: 'kPa',
      errores: [
        e('TD-CELSIUS', n * R * t / V, x => `Usar P · V = n · R · T está bien, pero la temperatura va en kelvin: ${f(T)} K. Con ${f(t)} °C sale ${x}.`),
        e('TD-MOLES', R * T / V, x => `Pasar a kelvin está bien, pero falta multiplicar por los ${f(n)} mol. Sin n sale ${x}.`),
        e('TD-R', 0.082 * n * T / V, x => `Despejar P está bien, pero R = 0,082 es para atm y litros; con kPa y litros va 8,31. Con 0,082 sale ${x}.`),
        e('TD-INVERSA', V * R * T / n, x => `Usar R y kelvin está bien, pero el volumen divide y los moles multiplican. Al revés sale ${x}.`),
      ],
      solucion: [[`T = ${f(t)} + 273 = `, v('T', `${f(T)} K`), '.'], [v('P', `P = ${f(n)} · 8,31 · ${f(T)} / ${f(V)} = ${f(bien, 2)} kPa`), '.']],
      _datos: { n, V, t },
    };
  }
  function globoSube(rng) {
    const [P1, P2] = rng.elegir([[100, 80], [100, 75], [96, 64], [120, 90], [90, 60]]), V1 = rng.elegir([2, 3, 4, 5, 6]);
    const [t1, t2] = rng.elegir([[27, 7], [27, -3], [17, -13], [7, -33], [37, 7]]), T1 = t1 + 273, T2 = t2 + 273;
    const bien = V1 * (P1 / P2) * (T2 / T1);
    if (!exacto(bien, 2)) return null;
    return {
      enunciado: [`Un globo tiene ${f(V1)} L de aire a ${f(P1)} kPa y ${f(t1)} °C. Sube y llega a ${f(P2)} kPa y ${f(t2)} °C, con la misma presión que el aire de afuera.`],
      pregunta: ['¿Qué volumen tiene ahora?'], datos: [D.combinada, D.kelvin], correcta: bien, fmt: u('L', 2), unidad: 'L',
      errores: [
        e('TD-CELSIUS', t1 !== 0 && t2 !== 0 ? V1 * (P1 / P2) * (t2 / t1) : NaN, x => `Usar P · V / T está bien, pero las temperaturas van en kelvin. Con grados Celsius sale ${x}.`),
        e('TD-INVERSA', V1 * (P2 / P1) * (T2 / T1), x => `Ver que la presión cambia está bien, pero si la presión baja, el volumen crece. Con la fracción al revés sale ${x}.`),
        e('TD-UNA-VAR', V1 * (P1 / P2), x => `Usar el cambio de presión está bien, pero también cambia la temperatura, y el aire frío se encoge. Sin la temperatura sale ${x}.`),
      ],
      solucion: [[`En kelvin: `, v('T', `${f(T1)} K`), ' y ', v('T', `${f(T2)} K`), '.'], [v('V', `V = ${f(V1)} · ${f(P1)}/${f(P2)} · ${f(T2)}/${f(T1)} = ${f(bien, 2)} L`), '.']],
      _datos: { P1, P2, V1, t1, t2 },
    };
  }
  function energiaHelio(rng) {
    const V = rng.elegir([2, 4, 5, 6, 8, 10]), P1 = rng.elegir([100, 120, 150, 200]), dP = rng.elegir([30, 40, 50, 60, 80, 100]), P2 = P1 + dP;
    const bien = 1.5 * V * dP;
    return {
      enunciado: [`Un tanque rígido de ${f(V)} L tiene helio a ${f(P1)} kPa. Al sol, su presión sube a ${f(P2)} kPa.`],
      pregunta: ['¿Cuánto sube la energía interna del helio?'], datos: [D.U, D.kpaL], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        e('TD-SIN-32', V * dP, x => `Usar el cambio de presión está bien, pero la energía interna del helio lleva el 3/2. Sin él sale ${x}.`),
        e('TD-FINAL', 1.5 * V * P2, x => `Usar 3/2 · P · V está bien, pero piden cuánto sube: va el cambio de presión, ${f(dP)} kPa. Con la presión final sale ${x}.`),
        e('TD-CP', 2.5 * V * dP, x => `Usar el cambio de presión está bien, pero 5/2 es del calor a presión fija; la energía interna lleva 3/2. Con 5/2 sale ${x}.`),
      ],
      solucion: [['El volumen no cambia: solo cambia la presión, en ', v('P', `${f(dP)} kPa`), '.'], [`ΔU = 3/2 · ${f(dP)} · ${f(V)} = ${f(bien, 0)} J.`]],
      _datos: { V, P1, dP },
    };
  }

  // ======================= 2: el trabajo es un área =======================
  function presionFija(rng) {
    const Pr = rng.elegir([120, 150, 250, 400, 500]), V1 = rng.elegir([1, 2, 3, 5]), dV = rng.elegir([1, 2, 3, 4]), V2 = V1 + dV, comp = rng.elegir([false, true]);
    const [a, b] = comp ? [V2, V1] : [V1, V2], bien = Pr * (b - a);
    return {
      enunciado: [`Un gas a ${f(Pr)} kPa ${comp ? 'se comprime' : 'se expande'} de ${f(a)} L a ${f(b)} L con la presión fija.`],
      pregunta: ['¿Cuánto trabajo hace el gas?'], datos: [D.W, D.kpaL, D.signo], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        e('TD-FINAL', Pr * b, x => `Multiplicar por la presión está bien, pero va el cambio de volumen, no el volumen final. Con ${f(b)} L sale ${x}.`),
        e('TD-SUMA', Pr * (a + b), x => `Usar la presión está bien, pero el trabajo es la presión por lo que cambia el volumen. Sumando los volúmenes sale ${x}.`),
        doc('T9', -bien, x => `Multiplicar la presión por el cambio de volumen está bien, pero el gas que ${comp ? 'se comprime recibe trabajo: su W es negativo' : 'se expande hace trabajo: su W es positivo'}. Con el otro signo sale ${x}.`),
      ],
      solucion: [[v('V', `ΔV = ${f(b)} − ${f(a)} = ${f(b - a)} L`), '.'], [`W = ${f(Pr)} · ${b - a < 0 ? `(${f(b - a)})` : f(b - a)} = ${f(bien, 0)} J.`]],
      _datos: { Pr, a, b },
    };
  }
  function piston(rng) {
    const Pk = rng.elegir([100, 120, 150, 200, 250]), A = rng.elegir([0.01, 0.02, 0.05]), d = rng.elegir([5, 10, 15, 20, 30]);
    const bien = Pk * 1000 * A * d / 100;
    return {
      enunciado: [`El pistón de un cilindro tiene ${f(A)} m² de área. El gas, a ${f(Pk)} kPa fijos, lo empuja ${f(d)} cm hacia afuera.`],
      pregunta: ['¿Cuánto trabajo hace el gas?'], datos: [D.W, 'Volumen barrido: ΔV = área · distancia', D.cm], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        e('TD-CM', Pk * 1000 * A * d, x => `Multiplicar presión, área y distancia está bien, pero los ${f(d)} cm son ${f(d / 100)} m. Con los centímetros sale ${x}.`),
        Object.assign(e('TD-PRESION', Pk * A * d / 100, x => `Usar el volumen barrido está bien, pero ${f(Pk)} kPa son ${f(Pk * 1000)} Pa. Sin pasar a pascales sale ${x}.`), { fmt: u('J', 2) }),
        e('TD-SIN-AREA', Pk * 1000 * d / 100, x => `Pasar a pascales y a metros está bien, pero falta el área: el volumen es área por distancia. Sin el área sale ${x}.`),
      ],
      solucion: [[v('V', `ΔV = ${f(A)} · ${f(d / 100)} = ${f(A * d / 100, 4)} m³`), '.'], [v('P', `${f(Pk * 1000)} Pa`), ` · ${f(A * d / 100, 4)} m³ = ${f(bien, 0)} J.`]],
      _datos: { Pk, A, d },
    };
  }
  function rectaComprime(rng) {
    const V1 = rng.elegir([5, 6, 7, 8]), V2 = rng.elegir([1, 2, 3]), P1 = rng.elegir([100, 150, 200]), P2 = P1 + rng.elegir([100, 150, 200, 300]);
    const bien = -(P1 + P2) / 2 * (V1 - V2);
    if (V1 === 6 && V2 === 2) return null;
    return {
      enunciado: [`Un gas pasa de ${f(V1)} L y ${f(P1)} kPa a ${f(V2)} L y ${f(P2)} kPa por una recta del diagrama P–V.`],
      pregunta: ['¿Cuánto trabajo hace el gas?'], datos: [D.area, D.signo, D.kpaL], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        doc('T9', -bien, x => `El área del trapecio está bien calculada, pero el gas se comprime: recibe trabajo, y su W es negativo. Positivo sale ${x}.`),
        e('TD-UNA-P', -P2 * (V1 - V2), x => `Ver que el trabajo es negativo está bien, pero la presión no se queda en ${f(P2)} kPa: va el promedio. Con la más alta sale ${x}.`),
        e('TD-TRIANGULO', -(P2 - P1) / 2 * (V1 - V2), x => `El signo negativo está bien, pero el área llega hasta el eje V: falta el rectángulo de abajo. Solo con el triángulo sale ${x}.`),
      ],
      solucion: [[`Área del trapecio: (${f(P1)} + ${f(P2)}) / 2 · ${f(V1 - V2)} = ${f(-bien, 0)} J.`], [`Se comprime: W = ${f(bien, 0)} J.`]],
      _datos: { V1, V2, P1, P2 },
    };
  }

  // ======================= 3: la primera ley =======================
  function balance(rng) {
    const Q = rng.elegir([300, 400, 600, 700, 800, 900]), W = rng.elegir([100, 150, 250, 350, 450]);
    const bien = Q - W;
    if (Q === 200 && W === 500) return null;
    return {
      enunciado: [`Un gas recibe ${f(Q)} J de calor y, al expandirse, hace ${f(W)} J de trabajo.`],
      pregunta: ['¿Cuánto cambia su energía interna?'], datos: [D.ley, D.convencion], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        doc('T9', Q + W, x => `Usar el calor y el trabajo está bien, pero el trabajo que hace el gas se resta: sale de su energía. Sumándolo sale ${x}.`),
        doc('T8', Q, x => `Ver que entra calor está bien, pero parte se va en empujar el pistón. Si todo quedara adentro saldría ${x}.`),
        e('TD-SIGNO', W - Q, x => `Restar está bien, pero al revés: ΔU = Q − W. Restando el calor del trabajo sale ${x}.`),
      ],
      solucion: [['ΔU = Q − W.'], [`ΔU = ${f(Q)} − ${f(W)} = ${f(bien, 0)} J.`]],
      _datos: { Q, W },
    };
  }
  function calorias(rng) {
    const C = rng.elegir([50, 100, 150, 200, 250]), W = rng.elegir([60, 90, 120, 180, 240, 300]);
    const Q = C * 4.18, bien = Q - W;
    return {
      enunciado: [`Un gas recibe ${f(C)} cal de calor y hace ${f(W)} J de trabajo al expandirse.`],
      pregunta: ['¿Cuánto cambia su energía interna, en joules?'], datos: [D.ley, D.convencion, D.cal], correcta: bien, fmt: u('J', 1), unidad: 'J',
      errores: [
        e('TD-CAL', C - W, x => `Restar el trabajo está bien, pero antes las calorías se pasan a joules: ${f(C)} cal son ${f(Q, 1)} J. Sin pasar sale ${x}.`),
        doc('T9', Q + W, x => `Pasar a joules está bien, pero el trabajo que hace el gas se resta. Sumándolo sale ${x}.`),
        e('TD-SIGNO', W - Q, x => `Pasar a joules está bien, pero ΔU = Q − W, no al revés. Al revés sale ${x}.`),
      ],
      solucion: [[`${f(C)} cal · 4,18 = `, v('Q', `${f(Q, 1)} J`), '.'], [`ΔU = ${f(Q, 1)} − ${f(W)} = ${f(bien, 1)} J.`]],
      _datos: { C, W },
    };
  }
  function presionLey(rng) {
    const Pr = rng.elegir([100, 150, 200, 250, 300]), V1 = rng.elegir([1, 2, 3, 4]), dV = rng.elegir([1, 2, 3, 4]), dU = rng.elegir([300, 450, 600, 750, 900]);
    const W = Pr * dV, bien = dU + W;
    if (W === dU) return null;
    return {
      enunciado: [`Un gas a ${f(Pr)} kPa se expande de ${f(V1)} L a ${f(V1 + dV)} L con la presión fija, y su energía interna sube ${f(dU)} J.`],
      pregunta: ['¿Cuánto calor recibe?'], datos: [D.ley, D.convencion, D.W, D.kpaL], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        doc('T8', dU, x => `Ver que su energía interna sube está bien, pero el gas además empuja: hace ${f(W)} J de trabajo, que también paga el calor. Sin él sale ${x}.`),
        e('TD-SOLO-W', W, x => `Calcular el trabajo P · ΔV está bien, pero el calor también sube la energía interna. Solo con el trabajo sale ${x}.`),
        e('TD-RESTA', dU - W, x => `Usar los ${f(dU)} J y el trabajo está bien, pero Q = ΔU + W: el trabajo se suma. Restándolo sale ${x}.`),
        e('TD-FINAL', dU + Pr * (V1 + dV), x => `Sumar el trabajo a ΔU está bien, pero el trabajo es P por el cambio de volumen, ${f(dV)} L, no por el volumen final. Así sale ${x}.`),
      ],
      solucion: [[`W = ${f(Pr)} · ${f(dV)} = ${f(W)} J.`], [v('Q', `Q = ${f(dU)} + ${f(W)} = ${f(bien, 0)} J`), '.']],
      _datos: { Pr, V1, dV, dU },
    };
  }

  // ======================= 4: los cuatro procesos =======================
  function tanqueHelio(rng) {
    const n = rng.elegir([0.5, 1, 2, 3, 4]), dT = rng.elegir([10, 20, 30, 40, 60]);
    const bien = 1.5 * n * R * dT;
    if (!exacto(bien, 2)) return null;
    return {
      enunciado: [`En un tanque rígido, ${f(n)} mol de helio ${pl(n, 'se calienta', 'se calientan')} ${f(dT)} K.`],
      pregunta: ['¿Cuánto calor ', pl(n, 'recibe', 'reciben'), '?'], datos: [D.cv, D.R], correcta: bien, fmt: u('J', 2), unidad: 'J',
      errores: [
        e('TD-CP', 2.5 * n * R * dT, x => `Usar n · ΔT está bien, pero el tanque no deja crecer al gas: va el calor molar a volumen fijo, 3/2 · R. Con 5/2 sale ${x}.`),
        e('TD-SIN-CV', n * R * dT, x => `Multiplicar n, R y ΔT está bien, pero falta el 3/2 del helio. Sin él sale ${x}.`),
        e('TD-CERO', 0, x => `Ver que a volumen fijo no hay trabajo está bien, pero el calor sí entra: es lo que sube la energía interna. No es ${x}.`),
      ],
      solucion: [['Volumen fijo: W = 0 y todo el calor sube la energía interna.'], [v('Q', `Q = ${f(n)} · 3/2 · 8,31 · ${f(dT)} = ${f(bien, 2)} J`), '.']],
      _datos: { n, dT },
    };
  }
  function presionHelio(rng) {
    const n = rng.elegir([0.5, 1, 2, 3, 4]), dT = rng.elegir([10, 20, 30, 40, 50]);
    const bien = 2.5 * n * R * dT;
    if (!exacto(bien, 2)) return null;
    return {
      enunciado: [`Bajo un pistón libre, ${f(n)} mol de helio ${pl(n, 'se calienta', 'se calientan')} ${f(dT)} K con la presión fija.`],
      pregunta: ['¿Cuánto calor ', pl(n, 'recibe', 'reciben'), '?'], datos: [D.cp, D.R], correcta: bien, fmt: u('J', 2), unidad: 'J',
      errores: [
        e('TD-CV', 1.5 * n * R * dT, x => `Usar n · ΔT está bien, pero a presión fija el gas además empuja: va 5/2 · R, no 3/2. Con 3/2 sale ${x}.`),
        e('TD-SOLO-W', n * R * dT, x => `Calcular el trabajo n · R · ΔT está bien, pero el calor también sube la energía interna. Solo con el trabajo sale ${x}.`),
        e('TD-DIATOMICO', 3.5 * n * R * dT, x => `Usar la presión fija está bien, pero 7/2 · R es de un gas diatómico; el helio lleva 5/2. Con 7/2 sale ${x}.`),
      ],
      solucion: [['Presión fija: el calor sube la energía y paga el empuje.'], [v('Q', `Q = ${f(n)} · 5/2 · 8,31 · ${f(dT)} = ${f(bien, 2)} J`), '.']],
      _datos: { n, dT },
    };
  }
  function aislado(rng) {
    const n = rng.elegir([0.5, 1, 2, 3, 4]), dT = rng.elegir([10, 20, 30, 40, 50]), comp = rng.elegir([false, true]);
    const bien = (comp ? -1 : 1) * 1.5 * n * R * dT;
    if (!exacto(bien, 2)) return null;
    return {
      enunciado: [`${f(n)} mol de helio, dentro de una funda aislante, ${comp ? pl(n, 'se comprime', 'se comprimen') : pl(n, 'se expande', 'se expanden')} y su temperatura ${comp ? 'sube' : 'baja'} ${f(dT)} K.`],
      pregunta: ['¿Cuánto trabajo hace el gas?'], datos: [D.ley, D.aislado, D.du, D.R], correcta: bien, fmt: u('J', 2), unidad: 'J',
      errores: [
        doc('T4', 0, x => `Ver que no entra calor está bien, pero sin calor el gas igual ${comp ? 'recibe trabajo' : 'empuja'}: lo paga con su energía interna. No es ${x}.`),
        doc('T9', -bien, x => `Calcular 3/2 · n · R · ΔT está bien, pero el gas que ${comp ? 'se comprime recibe trabajo: W es negativo' : 'se expande hace trabajo: W es positivo'}. Con el otro signo sale ${x}.`),
        e('TD-CP', (comp ? -1 : 1) * 2.5 * n * R * dT, x => `Usar W = −ΔU está bien, pero la energía interna lleva 3/2, no 5/2. Con 5/2 sale ${x}.`),
      ],
      solucion: [[`ΔU = 3/2 · ${f(n)} · 8,31 · (${comp ? '' : '−'}${f(dT)}) = ${f(-bien, 2)} J.`], [`Q = 0, así que W = −ΔU = ${f(bien, 2)} J.`]],
      _datos: { n, dT, comp },
    };
  }

  // ======================= 5: el ciclo =======================
  function eficiencia(rng) {
    const Qc = rng.elegir([800, 1000, 1200, 1500, 2000, 2500]), pct = rng.elegir([15, 20, 25, 30, 35, 40]), W = Qc * pct / 100, Qf = Qc - W;
    if (!exacto(W, 0) || W === 400) return null;
    return {
      enunciado: [`En cada vuelta, un motor recibe ${f(Qc)} J de calor y echa ${f(Qf)} J al aire.`],
      pregunta: ['¿Cuál es su eficiencia?'], datos: [D.eta, D.motor], correcta: pct, fmt: u('%', 1), unidad: '%',
      errores: [
        e('TD-ETA-FRIO', 100 * Qf / Qc, x => `Dividir entre el calor que entra está bien, pero arriba va el trabajo, ${f(W)} J, no el calor que se echa. Así sale ${x}.`),
        e('TD-ETA-W', 100 * W / Qf, x => `Sacar el trabajo, ${f(W)} J, está bien, pero se divide entre el calor que entra, no entre el que sale. Así sale ${x}.`),
        e('TD-ETA-SUMA', 100 * W / (Qc + Qf), x => `Sacar el trabajo está bien, pero se divide solo entre el calor que entra. Entre la suma sale ${x}.`),
      ],
      solucion: [[`W = ${f(Qc)} − ${f(Qf)} = ${f(W)} J.`], [`η = ${f(W)} / ${f(Qc)} = ${f(pct, 1)} %.`]],
      _datos: { Qc, pct },
    };
  }
  function rectangulo(rng) {
    const V1 = rng.elegir([1, 2, 3]), dV = rng.elegir([2, 3, 4, 5]), P1 = rng.elegir([100, 150, 200]), dP = rng.elegir([100, 150, 250, 300]), V2 = V1 + dV, P2 = P1 + dP;
    const anti = rng.elegir([false, false, true]), bien = (anti ? -1 : 1) * dP * dV;
    if (dP * dV === 400 || dP * dV === 300) return null;
    return {
      enunciado: [`Un gas recorre un rectángulo del diagrama P–V, de ${f(V1)} L a ${f(V2)} L y entre ${f(P1)} kPa y ${f(P2)} kPa, ${anti ? 'contra el sentido del reloj' : 'en el sentido del reloj'}.`],
      pregunta: ['¿Cuánto trabajo neto da el gas por vuelta?'], datos: [D.neto, D.kpaL, 'En el sentido del reloj, el trabajo neto es positivo'], correcta: bien, fmt: u('J', 0), unidad: 'J',
      errores: [
        e('TD-SOLO-IDA', (anti ? -1 : 1) * P2 * dV, x => `Mirar el área está bien, pero la vuelta por abajo descuenta: va solo el área encerrada. Con la de arriba sola sale ${x}.`),
        e('TD-SUMA-AREAS', (anti ? -1 : 1) * (P1 + P2) * dV, x => `Usar las dos áreas está bien, pero la de abajo se resta, no se suma. Sumando sale ${x}.`),
        doc('T10', 0, x => `Ver que el gas vuelve a su estado está bien: ΔU = 0. Pero el trabajo neto es el área encerrada, no ${x}.`),
        anti ? doc('T9', -bien, x => `El área encerrada está bien, pero contra el reloj el gas recibe más trabajo del que da: es negativo. Positivo sale ${x}.`) : null,
      ].filter(Boolean),
      solucion: [[`Área encerrada: ${f(dP)} kPa · ${f(dV)} L = ${f(dP * dV)} J.`], [anti ? `Contra el reloj: W = ${f(bien, 0)} J.` : `En el sentido del reloj: W = ${f(bien, 0)} J.`]],
      _datos: { V1, dV, P1, dP, anti },
    };
  }
  function potencia(rng) {
    const pct = rng.elegir([20, 25, 30, 40]), Qc = rng.elegir([500, 800, 1000, 1200, 1500]), vps = rng.elegir([10, 20, 25, 30, 50]);
    const bien = pct / 100 * Qc * vps;
    if (!exacto(bien, 0)) return null;
    return {
      enunciado: [`Un motor del ${f(pct)} % de eficiencia recibe ${f(Qc)} J de calor por vuelta y da ${f(vps)} vueltas cada segundo.`],
      pregunta: ['¿Qué potencia entrega?'], datos: [D.eta, D.potencia], correcta: bien, fmt: u('W', 0), unidad: 'W',
      errores: [
        e('TD-QCAL', Qc * vps, x => `Multiplicar por las vueltas está bien, pero solo el ${f(pct)} % del calor sale como trabajo. Con todo el calor sale ${x}.`),
        e('TD-ETA-FRIO', (1 - pct / 100) * Qc * vps, x => `Multiplicar por las vueltas está bien, pero el ${f(100 - pct)} % es el calor que se echa al aire, no el trabajo. Con él sale ${x}.`),
        e('TD-VUELTA', pct / 100 * Qc, x => `Sacar el trabajo de una vuelta está bien, pero cada segundo da ${f(vps)} vueltas. Con una sola sale ${x}.`),
      ],
      solucion: [[`Por vuelta: W = ${f(pct / 100)} · ${f(Qc)} = ${f(pct / 100 * Qc)} J.`], [`Potencia = ${f(pct / 100 * Qc)} · ${f(vps)} = ${f(bien, 0)} W.`]],
      _datos: { pct, Qc, vps },
    };
  }

  // ======================= 6: la máquina térmica =======================
  function carnotK(rng) {
    const Tc = rng.elegir([400, 500, 800, 1000, 1200]), Tf = rng.elegir([250, 280, 300, 320, 350]);
    const bien = 100 * (1 - Tf / Tc);
    if (!exacto(bien, 1) || Tf >= Tc || (Tc === 600 && Tf === 300)) return null;
    return {
      enunciado: [`Un motor ideal trabaja entre una caldera a ${f(Tc)} K y un foco frío a ${f(Tf)} K.`],
      pregunta: ['¿Cuál es su eficiencia?'], datos: [D.carnot], correcta: bien, fmt: u('%', 1), unidad: '%',
      errores: [
        e('TD-ETA-INV', 100 * Tf / Tc, x => `Dividir la temperatura fría entre la caliente está bien, pero eso es lo que se pierde; falta restarlo de 1. Sin restar sale ${x}.`),
        e('TD-DIV-FRIO', 100 * (Tc - Tf) / Tf, x => `Restar las temperaturas está bien, pero se divide entre la caliente, ${f(Tc)} K. Entre la fría sale ${x}.`),
        e('TD-ETA-SUMA', 100 * (Tc - Tf) / (Tc + Tf), x => `Restar las temperaturas está bien, pero se divide solo entre la caliente. Entre la suma sale ${x}.`),
      ],
      solucion: [[v('T', `Tfrío / Tcal = ${f(Tf)} / ${f(Tc)}`), '.'], [`η = 1 − ${f(Tf)}/${f(Tc)} = ${f(bien, 1)} %.`]],
      _datos: { Tc, Tf },
    };
  }
  function carnotC(rng) {
    const tc = rng.elegir([127, 227, 327, 527, 727]), tf = rng.elegir([7, 27, 47, 77]), Tc = tc + 273, Tf = tf + 273;
    const bien = 100 * (1 - Tf / Tc);
    if (!exacto(bien, 1) || (tc === 327 && tf === 27) || (tc === 227 && tf === 27)) return null;   // la Predice y el ejemplo 11
    return {
      enunciado: [`Un motor ideal trabaja entre ${f(tc)} °C y ${f(tf)} °C.`],
      pregunta: ['¿Cuál es su eficiencia?'], datos: [D.carnot, D.kelvin], correcta: bien, fmt: u('%', 1), unidad: '%',
      errores: [
        e('TD-CELSIUS', 100 * (1 - tf / tc), x => `Usar 1 − Tfrío / Tcal está bien, pero las temperaturas van en kelvin. En °C sale ${x}.`),
        e('TD-ETA-INV', 100 * Tf / Tc, x => `Pasar a kelvin está bien, pero Tfrío / Tcal es lo que se pierde; falta restarlo de 1. Sin restar sale ${x}.`),
        e('TD-DIV-FRIO', 100 * (Tc - Tf) / Tf, x => `Pasar a kelvin y restar está bien, pero se divide entre la caliente. Entre la fría sale ${x}.`),
      ],
      solucion: [['En kelvin: ', v('T', `${f(Tc)} K`), ' y ', v('T', `${f(Tf)} K`), '.'], [`η = 1 − ${f(Tf)}/${f(Tc)} = ${f(bien, 1)} %.`]],
      _datos: { tc, tf },
    };
  }
  function trabajoMax(rng) {
    const Tc = rng.elegir([400, 500, 800, 1000]), Tf = rng.elegir([200, 250, 300]), Qc = rng.elegir([600, 900, 1200, 1500, 2000]);
    const bien = Qc * (1 - Tf / Tc);
    if (!exacto(bien, 1) || Tf >= Tc) return null;
    return {
      enunciado: [`Un motor trabaja entre ${f(Tc)} K y ${f(Tf)} K y recibe ${f(Qc)} J de calor por vuelta.`],
      pregunta: ['¿Cuánto trabajo puede dar como máximo en cada vuelta?'], datos: [D.carnot, D.eta], correcta: bien, fmt: u('J', 1), unidad: 'J',
      errores: [
        e('TD-ETA-INV', Qc * Tf / Tc, x => `Multiplicar por la fracción de temperaturas está bien, pero Tfrío / Tcal da el calor que se echa, no el trabajo. Así sale ${x}.`),
        e('TD-TOPE', Qc, x => `Pensar en el motor ideal está bien, pero ni él convierte todo el calor en trabajo: echa una parte al foco frío. No da ${x}.`),
        e('TD-DIV-FRIO', Qc * (Tc - Tf) / Tf, x => `Restar las temperaturas está bien, pero se divide entre la caliente, ${f(Tc)} K. Entre la fría sale ${x}.`),
      ],
      solucion: [[`η máxima = 1 − ${f(Tf)}/${f(Tc)} = ${f(100 * (1 - Tf / Tc), 1)} %.`], [`W = ${f(Qc)} · ${f(1 - Tf / Tc, 4)} = ${f(bien, 1)} J.`]],
      _datos: { Tc, Tf, Qc },
    };
  }

  const CONSTRUIR = { presionTanque, globoSube, energiaHelio, presionFija, piston, rectaComprime, balance, calorias, presionLey,
    tanqueHelio, presionHelio, aislado, eficiencia, rectangulo, potencia, carnotK, carnotC, trabajoMax };

  return { id: ID, titulo: 'Termodinámica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
