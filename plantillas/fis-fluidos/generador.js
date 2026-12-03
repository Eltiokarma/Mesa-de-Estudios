/*
 * Generador «Fluidos»: la práctica de las seis ideas de fisica.fluidos (contenido/teoria/fisica/fluidos.js). Formato
 * "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['fis-fluidos']) y en Node
 * (require). 3 dic 2026, etapa 12 (docs/etapa12/propuesta-fisica.md §6). Las cuentas son cortas y viven aquí (regla 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   presion              presionCaja (1) P = F/A con la base en cm · densidad (2) ρ y peso específico · columna (3)
 *                        presión de un bloque macizo desde su densidad
 *   presion-profundidad  absoluta (1) P = P₀ + ρgh en Lima o Juliaca · profundidadMax (2) desde la absoluta (San Marcos
 *                        2021) · capas (3) dos líquidos, absoluta en el fondo (San Marcos 2022)
 *   vasos-comunicantes   dosLiquidos (1) ρ₁h₁ = ρ₂h₂ · barometro (2) columna de mercurio (San Marcos 2023-I) ·
 *                        manometro (3) manómetro de mercurio, manométrica (San Marcos 2022)
 *   prensa-hidraulica    fuerzaChico (1) F₁ con áreas · diametros (2) razón de diámetros al cuadrado · bombeos (3)
 *   empuje               dinamometro (1) T = mg − E · sobresale (2) cubo que flota (San Marcos 2027-I) · dosPesadas (3)
 *                        densidad desde el aire y el agua (San Marcos 2020-I)
 *   bernoulli            continuidad (1) con diámetros (San Marcos 2025-II) · caidaPresion (2) Bernoulli a la misma
 *                        altura (2027-I) · torricelli (3) chorro de un tanque y su alcance (2026-I)
 *
 * Colores (los de la unidad): P y T naranja, V turquesa, h, d y E violeta, F carmín; ρ, A, Q y v en tinta. h y E, o P y
 * T, nunca en el mismo problema. Ninguna explicación nombra una letra de alternativa. Datos (contrato, punto 13): la
 * fórmula de cada idea y las equivalencias; nunca la respuesta. Juliaca y el Titicaca a 0,62 atm, unos 63 kPa, como en
 * Gases. Errores: F2, F4 y F7 con respaldo (Loverude 1999; Goszewski 2012), los FL-*, PA-*, AR-* y BE-* como hipótesis
 * de diseño descritas en docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md («Fluidos, etapa 12»).
 * La práctica no repite ninguna Predice ni misión de la unidad (1000 Pa y el ladrillo de canto; 3000 Pa; 0,8 m en tres
 * recipientes; 5 m y 50 kPa; 15 cm de aceite; A₂ = 20 · A₁ y 1 cm; el auto de 8000 N; 9,5 N; el chorro a 8 m/s).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-fluidos';
  const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';
  const G = 10;
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => `${f(x, d)} ${un}`;

  const VARS = { P: { nombre: 'la presión', color: 'o' }, T: { nombre: 'lo que marca el dinamómetro', color: 'o' }, V: { nombre: 'el volumen', color: 'i' },
    h: { nombre: 'la profundidad o la altura de una columna', color: 'f' }, d: { nombre: 'el recorrido de un émbolo', color: 'f' },
    E: { nombre: 'el empuje', color: 'f' }, F: { nombre: 'la fuerza', color: 'h' } };
  const e = (id, valor, explicar, texto) => ({ id, valor, explicar, texto });

  const D = {
    presion: 'Presión: P = F / A',
    cm2: '1 m² = 10 000 cm²',
    cm: '1 m = 100 cm',
    g: 'g = 10 m/s²',
    peso: 'Peso: m · g',
    densidad: 'Densidad: ρ = m / V',
    litro: '1 L = 0,001 m³',
    especifico: 'Peso específico: γ = ρ · g',
    hidro: 'P = P_0 + ρ · g · h, con h en vertical desde la superficie',
    man: 'Manométrica: P_man = ρ · g · h',
    lima: 'P_0 = 100 kPa en Lima',
    juliaca: 'P_0 ≈ 63 kPa en Juliaca y en el Titicaca (0,62 atm)',
    agua: 'Agua: ρ = 1000 kg/m³',
    aceite: 'Aceite: ρ = 800 kg/m³',
    hg: 'Mercurio: ρ = 13 600 kg/m³',
    nivel: 'Mismo líquido y mismo nivel: igual presión; ρ_1 · h_1 = ρ_2 · h_2',
    baro: 'Barómetro: P_0 = ρ · g · h',
    kpa: '1 kPa = 1000 Pa',
    prensa: 'Prensa: F_1 / A_1 = F_2 / A_2',
    volPrensa: 'Volumen que baja = volumen que sube: A_1 · d_1 = A_2 · d_2',
    circulo: 'Área de un círculo: A = π · r², con r = D / 2',
    empuje: 'Empuje: E = ρ_L · g · V_s',
    dinamo: 'Dinamómetro: T = m · g − E',
    flota: 'Flotando en reposo: E = m · g',
    continuidad: 'En un tubo lleno: A_1 · v_1 = A_2 · v_2',
    bernoulli: 'P + ½ · ρ · v² + ρ · g · h es igual en todo el flujo',
    torricelli: 'Chorro por un agujero a h bajo la superficie: v = √(2 · g · h)',
    caida: 'Caída desde una altura y: t = √(2 · y / g); lo de lado: distancia = v · t',
  };

  const TIPOS_POR_IDEA = {
    'presion': ['presionCaja', 'densidad', 'columna'],
    'presion-profundidad': ['absoluta', 'profundidadMax', 'capas'],
    'vasos-comunicantes': ['dosLiquidos', 'barometro', 'manometro'],
    'prensa-hidraulica': ['fuerzaChico', 'diametros', 'bombeos'],
    'empuje': ['dinamometro', 'sobresale', 'dosPesadas'],
    'bernoulli': ['continuidad', 'caidaPresion', 'torricelli'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'presionCaja', 'papel-2': 'absoluta', 'papel-3': 'dosLiquidos', 'papel-4': 'fuerzaChico', 'papel-5': 'dinamometro',
    'papel-6': 'continuidad', 'papel-7': 'capas', 'papel-8': 'manometro', 'papel-9': 'dosPesadas', 'papel-10': 'torricelli' };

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
    if (!Number.isFinite(o.correcta) || !(o.correcta > 0)) return null;
    const ok = o.fmt(o.correcta);
    if (o.datos.some(l => l.includes(ok))) return null;   // los datos no traen la respuesta escrita
    const vistos = new Set([ok]), errores = [];
    for (const x of o.errores) {
      if (!Number.isFinite(x.valor) || !(x.valor > 0)) continue;
      const t = x.texto !== undefined ? x.texto : o.fmt(x.valor);
      if (t === ok) return null;                            // un error que da la correcta descarta el caso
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
  const doc = (id, valor, explicar) => Object.assign(e(id, valor, explicar), { respaldo: 'documentado' });

  // ======================= 1: presión y densidad =======================
  function presionCaja(rng) {
    const m = rng.elegir([12, 16, 25, 36, 45, 60]), [a, b] = rng.elegir([[20, 30], [30, 30], [40, 25], [50, 40], [60, 30]]);
    const A = a * b, Pr = 10 * m * 10000 / A;
    if (!exacto(Pr, 0) || Pr === 1000 || Pr === 3000) return null;
    return {
      enunciado: [`Una maleta de ${m} kg está parada sobre una cara de ${a} cm por ${b} cm.`],
      pregunta: ['¿Qué ', v('P', 'presión'), ' hace sobre el piso?'], datos: [D.presion, D.peso, D.g, D.cm2], correcta: Pr, fmt: u('Pa', 1), unidad: 'Pa',
      errores: [
        e('FL-SIN-G', Pr / 10, x => `Pasar el área a m² está bien, pero la fuerza es el peso, m · g, no la masa. Con la masa sale ${x}.`),
        e('FL-CM2', 10 * m / A, x => `Dividir el peso entre el área está bien, pero el área va en m², no en cm². Sin pasarla sale ${x}.`),
        e('FL-CM2', Pr / 100, x => `Pasar el área está bien encaminado, pero 1 m² tiene 10 000 cm², no 100. Con 100 sale ${x}.`),
        e('FL-CM2', Pr * 100, x => `Pasar el área está bien encaminado, pero 1 m² tiene 10 000 cm²; 1 000 000 es lo que tiene 1 m³. Con eso sale ${x}.`),
        doc('F7', 10 * m, x => `El peso está bien calculado, pero ${x.replace(' Pa', ' N')} es la fuerza; la presión es esa fuerza repartida en el área.`),
      ],
      solucion: [[`Peso: ${m} · 10 = ${10 * m} N; área: ${A} cm² = ${f(A / 10000, 4)} m².`], [v('P', `P = ${10 * m} / ${f(A / 10000, 4)} = ${f(Pr, 1)} Pa`), '.']],
      _datos: { m, a, b },
    };
  }
  function densidad(rng) {
    const g = rng.elegir([150, 270, 390, 450, 630, 780]), cm3 = rng.elegir([50, 100, 150, 300]), rho = g / cm3 * 1000;
    if (!exacto(rho, 0) || rho < 500 || rho > 8000) return null;
    return {
      enunciado: [`Un trozo de mineral de ${g} g ocupa ${cm3} cm³.`],
      pregunta: ['¿Cuál es su densidad en kg/m³?'], datos: [D.densidad, '1 g/cm³ = 1000 kg/m³'], correcta: rho, fmt: u('kg/m³', 0), unidad: 'kg/m³',
      errores: [
        e('FL-UNIDADES', rho / 1000, x => `Dividir la masa entre el volumen está bien: así sale en g/cm³. Pasado a kg/m³ se multiplica por 1000; ${x} se quedó a medio camino.`),
        e('FL-DENS-INV', cm3 / g * 1000, x => `Usar masa y volumen está bien, pero la densidad es masa entre volumen, no al revés. Al revés sale ${x}.`),
        e('FL-PESO-DENS', rho * 10, x => `La densidad en kg/m³ está bien, pero luego se multiplicó por g: ${x} sería el peso específico, en N/m³.`),
      ],
      solucion: [[`ρ = ${g} / ${cm3} = ${f(g / cm3)} g/cm³.`], [`Por 1000: ρ = ${f(rho, 0)} kg/m³.`]],
      _datos: { g, cm3 },
    };
  }
  function columna(rng) {
    const rho = rng.elegir([2200, 2400, 2600, 7800, 8900]), Hc = rng.elegir([15, 25, 40, 60, 80]), Pr = rho * G * Hc / 100;
    if (!exacto(Pr, 0)) return null;
    return {
      enunciado: [`Un pilar macizo de ${f(rho, 0)} kg/m³ mide ${Hc} cm de alto y está parado sobre su base.`],
      pregunta: ['¿Qué ', v('P', 'presión'), ' hace sobre el piso?'], datos: [D.densidad, D.peso, D.g, D.presion], correcta: Pr, fmt: u('Pa', 0), unidad: 'Pa',
      errores: [
        e('FL-SIN-G', rho * Hc / 100, x => `Llegar a la densidad por el alto está bien, pero falta g: la fuerza es el peso. Sin g sale ${x}.`),
        e('FL-CM2', rho * G * Hc, x => `ρ · g · alto está bien, pero el alto va en metros. Con centímetros sale ${x}.`),
        e('FL-VOLUMEN', rho * G, x => `Usar el peso está bien, pero se divide entre el área de la base, no entre el volumen. Así sale ${x}.`),
      ],
      solucion: [['El peso es ρ · A · alto · g; entre la base A queda ρ · g · alto, sin necesitar el ancho.'], [v('P', `P = ${f(rho, 0)} · 10 · ${f(Hc / 100)} = ${f(Pr, 0)} Pa`), '.']],
      _datos: { rho, Hc },
    };
  }

  // ======================= 2: presión hidrostática =======================
  function absoluta(rng) {
    const lugar = rng.elegir(['Lima', 'Titicaca']), p0 = lugar === 'Lima' ? 100 : 63, h = rng.elegir([3, 4, 7, 9, 12, 14]), Pa = p0 + 10 * h;
    return {
      enunciado: [`Un buzo baja ${h} m en ${lugar === 'Lima' ? 'una piscina de Lima' : 'el lago Titicaca'}.`],
      pregunta: ['¿Cuál es la ', v('P', 'presión absoluta'), ' sobre él?'], datos: [D.hidro, lugar === 'Lima' ? D.lima : D.juliaca, D.agua, D.g], correcta: Pa, fmt: u('kPa', 1), unidad: 'kPa',
      errores: [
        e('FL-SIN-P0', 10 * h, x => `Lo que suma el agua está bien, pero la absoluta suma también el aire. Sin el aire queda ${x}.`),
        e('FL-P0-LIMA', (lugar === 'Lima' ? 63 : 100) + 10 * h, x => `Sumar el aire está bien, pero el de este lugar. Con el ${lugar === 'Lima' ? 'del Titicaca' : 'de Lima'} sale ${x}.`),
        e('FL-SIN-G', p0 + h, x => `Sumar el aire está bien, pero el agua pone ρ · g · h: faltó g. Sin g sale ${x}.`),
      ],
      solucion: [[`El agua suma 1000 · 10 · ${h} = ${10 * h} 000 Pa, o sea ${10 * h} kPa.`], [v('P', `P = ${p0} + ${10 * h} = ${Pa} kPa`), '.']],
      _datos: { lugar, h },
    };
  }
  function profundidadMax(rng) {
    const lugar = rng.elegir(['Lima', 'Titicaca']), p0 = lugar === 'Lima' ? 100 : 63, h = rng.elegir([8, 15, 25, 30, 40]), Pa = p0 + 10 * h;
    return {
      enunciado: [`Un medidor de buceo resiste una presión absoluta de ${Pa} kPa.`],
      pregunta: ['¿Hasta qué ', v('h', 'profundidad'), ` puede bajar en ${lugar === 'Lima' ? 'una piscina de Lima' : 'el lago Titicaca'}?`], datos: [D.hidro, lugar === 'Lima' ? D.lima : D.juliaca, D.agua, D.g], correcta: h, fmt: u('m', 1), unidad: 'm',
      errores: [
        e('FL-SIN-P0', Pa / 10, x => `Dividir entre ρ · g está bien, pero antes se resta la presión del aire. Sin restarla sale ${x}.`),
        e('FL-P0-LIMA', (Pa - (lugar === 'Lima' ? 63 : 100)) / 10, x => `Restar el aire está bien, pero el de este lugar. Con el ${lugar === 'Lima' ? 'del Titicaca' : 'de Lima'} sale ${x}.`),
        e('FL-SUMA-P0', (Pa + p0) / 10, x => `Usar el aire está bien, pero se resta: al agua le toca lo que pasa de él. Sumándolo sale ${x}.`),
      ],
      solucion: [[`Al agua le tocan ${Pa} − ${p0} = ${10 * h} kPa.`], [v('h', `h = ${10 * h} 000 / (1000 · 10) = ${h} m`), '.']],
      _datos: { lugar, h },
    };
  }
  function capas(rng) {
    const e1 = rng.elegir([20, 30, 50]), e2 = rng.elegir([40, 50, 70, 90]), Pa = 100 + (800 * G * e1 + 1000 * G * e2) / 100000;
    if (e1 === e2 || !exacto(Pa, 1)) return null;
    return {
      enunciado: [`Un tanque abierto en Lima tiene ${e2} cm de agua y, encima, ${e1} cm de aceite.`],
      pregunta: ['¿Cuál es la ', v('P', 'presión absoluta'), ' en el fondo?'], datos: [D.hidro, D.lima, D.agua, D.aceite, D.g], correcta: Pa, fmt: u('kPa', 1), unidad: 'kPa',
      errores: [
        e('FL-SIN-P0', Pa - 100, x => `Sumar las dos capas está bien, pero la absoluta lleva también el aire. Sin él queda ${x}.`),
        e('FL-UNA-CAPA', 100 + 1000 * G * (e1 + e2) / 100000, x => `Contar los dos espesores está bien, pero cada capa con su densidad. Todo como agua sale ${x}.`),
        doc('F4', 100 + 1000 * G * e2 / 100000, x => `El agua y el aire están bien, pero el aceite de encima también aprieta. Sin él sale ${x}.`),
      ],
      solucion: [[`Aceite: 800 · 10 · ${f(e1 / 100)} = ${800 * G * e1 / 100} Pa; agua: 1000 · 10 · ${f(e2 / 100)} = ${1000 * G * e2 / 100} Pa.`], [v('P', `P = 100 + ${f(800 * G * e1 / 100000, 1)} + ${f(1000 * G * e2 / 100000, 1)} = ${f(Pa, 1)} kPa`), '.']],
      _datos: { e1, e2 },
    };
  }

  // ======================= 3: vasos comunicantes =======================
  function dosLiquidos(rng) {
    const a = rng.elegir([10, 12, 20, 25, 30, 40]), rho = rng.elegir([600, 700, 750, 900, 1200, 1500]), hw = rho * a / 1000;
    if (!exacto(hw, 1) || (rho === 800 && a === 15)) return null;
    return {
      enunciado: [`En una rama de un tubo en U con agua se echan ${a} cm de un líquido de ${rho} kg/m³ que no se mezcla.`],
      pregunta: ['¿Qué ', v('h', 'altura de agua'), ', medida desde la base de ese líquido, lo equilibra en la otra rama?'], datos: [D.nivel, D.agua], correcta: hw, fmt: u('cm', 1), unidad: 'cm',
      errores: [
        e('FL-MISMO-NIVEL', a, x => `Igualar las presiones está bien, pero con la densidad de cada líquido: ${x} serían si fuera agua.`),
        e('FL-DENS-INV', 1000 * a / rho, x => `Usar la razón de densidades está bien, pero al revés: el líquido más denso necesita menos altura. Así sale ${x}.`),
        e('FL-RESTA', Math.abs(a - hw), x => `Comparar las columnas está bien, pero ${x} es la diferencia entre las dos superficies; piden la del agua.`),
      ],
      solucion: [[`${rho} · ${a} = 1000 · h.`], [v('h', `h = ${f(hw, 1)} cm`), '.']],
      _datos: { a, rho },
    };
  }
  function barometro(rng) {
    const Pk = rng.elegir([40.8, 47.6, 57.8, 64.6, 81.6, 88.4]), h = Pk * 100000 / (13600 * G);   // en cm
    return {
      enunciado: [`En una ciudad de la sierra, el aire aprieta con ${f(Pk, 1)} kPa.`],
      pregunta: ['¿Qué ', v('h', 'altura'), ', en centímetros, alcanza la columna de un barómetro de mercurio?'], datos: [D.baro, D.hg, D.g, D.kpa, D.cm], correcta: h, fmt: u('cm', 3), unidad: 'cm',
      errores: [
        e('FL-SIN-G', h * 10, x => `Dividir entre la densidad del mercurio está bien, pero también entre g. Sin g sale ${x}.`),
        e('FL-OTRO-LIQUIDO', Pk * 10, x => `La fórmula está bien, pero el barómetro es de mercurio, no de agua. Con agua sale ${x}.`),
        e('FL-BARO-IGUAL', 76, x => `${x} es la columna en Lima. Aquí hay menos aire encima, y sostiene menos mercurio.`),
        e('FL-KPA', h / 1000, x => `La fórmula está bien, pero la presión va en pascales: ${f(Pk, 1)} kPa son ${f(Pk * 1000, 0)} Pa. Con kPa sale ${x}.`),
      ],
      solucion: [['El aire de afuera sostiene la columna: P_0 = ρ · g · h.'], [v('h', `h = ${f(Pk * 1000, 0)} / (13 600 · 10) = ${f(h / 100, 3)} m = ${f(h, 3)} cm`), '.']],
      _datos: { Pk },
    };
  }
  function manometro(rng) {
    const dcm = rng.elegir([5, 12, 18, 25, 35]), pm = 13600 * G * dcm / 100 / 1000;
    return {
      enunciado: [`El mercurio de un manómetro unido a un balón de gas queda ${dcm} cm más alto en la rama abierta.`],
      pregunta: ['¿Qué ', v('P', 'presión manométrica'), ' tiene el gas?'], datos: [D.man, D.hg, D.g, D.kpa], correcta: pm, fmt: u('kPa', 2), unidad: 'kPa',
      errores: [
        e('FL-SIN-RESTAR', 100 + pm, x => `La columna de mercurio está bien calculada, pero ${x} suma la presión del aire de Lima: esa es la absoluta.`),
        e('FL-OTRO-LIQUIDO', 1000 * G * dcm / 100 / 1000, x => `ρ · g · h está bien, pero con la densidad del mercurio, no la del agua. Con agua sale ${x}.`),
        e('FL-CM2', 13600 * G * dcm / 1000, x => `La fórmula está bien, pero la altura va en metros: ${dcm} cm son ${f(dcm / 100)} m. Con centímetros sale ${x}.`),
      ],
      solucion: [[`La columna de ${f(dcm / 100)} m de mercurio es lo que el gas tiene de más sobre el aire.`], [v('P', `P_man = 13 600 · 10 · ${f(dcm / 100)} = ${f(pm * 1000, 0)} Pa = ${f(pm, 2)} kPa`), '.']],
      _datos: { dcm },
    };
  }

  // ======================= 4: principio de Pascal =======================
  function fuerzaChico(rng) {
    const a1 = rng.elegir([2, 4, 5, 8]), k = rng.elegir([12, 15, 25, 30, 50]), m = rng.elegir([300, 450, 600, 750, 1500]), F1 = m * G / k;
    if (!exacto(F1, 1) || k === 20) return null;
    return {
      enunciado: [`Una gata hidráulica tiene un émbolo chico de ${a1} cm² y uno grande de ${a1 * k} cm². Sobre el grande hay una carga de ${m} kg.`],
      pregunta: ['¿Qué ', v('F', 'fuerza'), ' hay que hacer en el émbolo chico para sostenerla?'], datos: [D.prensa, D.peso, D.g], correcta: F1, fmt: u('N', 1), unidad: 'N',
      errores: [
        e('PA-IGUAL', m * G, x => `El peso de la carga está bien calculado, pero la prensa pasa la presión, no la fuerza. ${x} es el peso.`),
        e('FL-SIN-G', m / k, x => `Dividir entre la razón de áreas está bien, pero la carga empuja con su peso, m · g. Sin g sale ${x}.`),
        e('PA-INV', m * G * k, x => `Usar la razón de áreas está bien, pero el émbolo chico necesita menos fuerza, no más. Multiplicando sale ${x}.`),
      ],
      solucion: [[`El grande tiene ${a1 * k} / ${a1} = ${k} veces el área; la carga pesa ${m * G} N.`], [v('F', `F_1 = ${m * G} / ${k} = ${f(F1, 1)} N`), '.']],
      _datos: { a1, k, m },
    };
  }
  function diametros(rng) {
    const [d1, d2] = rng.elegir([[2, 6], [3, 9], [2, 10], [4, 12], [5, 20]]), F = rng.elegir([25, 30, 45, 60]), q = d2 / d1, F2 = F * q * q;
    return {
      enunciado: [`Los émbolos de una prensa miden ${d1} cm y ${d2} cm de diámetro. Se empuja el chico con ${F} N.`],
      pregunta: ['¿Qué ', v('F', 'fuerza'), ' hace el émbolo grande?'], datos: [D.prensa, D.circulo], correcta: F2, fmt: u('N', 1), unidad: 'N',
      errores: [
        e('PA-CUADRADO', F * q ** 4, x => `Elevar la razón de diámetros al cuadrado está bien, pero una sola vez: así ya es la razón de áreas. Dos veces sale ${x}.`),
        e('PA-DIAMETRO', F * q, x => `Multiplicar por cuántas veces crece está bien, pero cuenta el área, que va con el diámetro al cuadrado. Con el diámetro sale ${x}.`),
        e('PA-IGUAL', F, x => `Que algo se transmita igual está bien, pero es la presión, no la fuerza. ${x} es la fuerza del chico.`),
        e('PA-INV', F / (q * q), x => `Elevar al cuadrado está bien, pero el grande empuja más, no menos. Dividiendo sale ${x}.`),
      ],
      solucion: [[`El diámetro crece ${f(q)} veces y el área, ${f(q * q)} veces.`], [v('F', `F_2 = ${F} · ${f(q * q)} = ${f(F2, 1)} N`), '.']],
      _datos: { d1, d2, F },
    };
  }
  function bombeos(rng) {
    const k = rng.elegir([25, 30, 40, 60]), b = rng.elegir([3, 4, 5, 6]), sube = rng.elegir([2, 3, 5, 8]), nb = sube * k / b;
    if (!Number.isInteger(nb) || nb < 4) return null;
    return {
      enunciado: [`En una gata con A_2 = ${k} · A_1, cada bombeo baja el émbolo chico ${b} cm.`],
      pregunta: ['¿Cuántos bombeos hacen falta para subir la carga ', v('d', `${sube} cm`), '?'], datos: [D.volPrensa], correcta: nb, fmt: x => f(x, 2), unidad: '',
      errores: [
        e('PA-IGUAL', sube / b, x => `Dividir entre lo que baja cada bombeo está bien, pero el grande sube ${k} veces menos que el chico. Sin eso salen ${x}.`),
        e('PA-BOMBEO', sube * k, x => `Multiplicar por la razón de áreas está bien: ${x} cm recorre el chico en total. Faltó repartirlo en bombeos de ${b} cm.`),
        e('PA-INV', b * k / sube, x => `Usar los tres datos está bien, pero se divide el recorrido total del chico entre el de cada bombeo. Al revés salen ${x}.`),
      ],
      solucion: [[`El chico recorre ${sube} · ${k} = ${sube * k} cm en total.`], [`${sube * k} / ${b} = ${f(nb)} bombeos.`]],
      _datos: { k, b, sube },
    };
  }

  // ======================= 5: principio de Arquímedes =======================
  function dinamometro(rng) {
    const m = rng.elegir([2, 3, 4, 7, 8]), L = rng.elegir([0.4, 0.8, 1.2, 1.5, 2.5]), liq = rng.elegir(['agua', 'aceite']), rho = liq === 'agua' ? 1000 : 800;
    const E = rho * G * L / 1000, T = m * G - E;
    if (!(T > 0) || !exacto(T, 1)) return null;
    return {
      enunciado: [`Una pieza de ${m} kg y ${f(L)} L cuelga de un dinamómetro, sumergida por completo en ${liq}.`],
      pregunta: ['¿Cuánto ', v('T', 'marca el dinamómetro'), '?'], datos: [D.dinamo, D.empuje, liq === 'agua' ? D.agua : D.aceite, D.g, D.litro], correcta: T, fmt: u('N', 1), unidad: 'N',
      errores: [
        e('AR-PESO', m * G, x => `El peso, ${x}, está bien calculado, pero dentro del ${liq} el empuje sostiene una parte. Hay que restarlo.`),
        e('AR-SOLO-E', E, x => `El empuje está bien calculado: ${x}. Pero el dinamómetro marca el peso menos el empuje.`),
        e('AR-SUMA', m * G + E, x => `Peso y empuje están bien, pero el empuje va hacia arriba: se resta. Sumando sale ${x}.`),
      ],
      solucion: [[`Empuje: ${rho} · 10 · ${f(L / 1000, 4)} = ${f(E, 1)} N.`], [v('T', `T = ${m * G} − ${f(E, 1)} = ${f(T, 1)} N`), '.']],
      _datos: { m, L, liq },
    };
  }
  function sobresale(rng) {
    const a = rng.elegir([10, 20, 30, 40, 50]), rc = rng.elegir([300, 450, 550, 650, 850]), hs = a * rc / 1000, fuera = a - hs;
    if (!exacto(hs, 1)) return null;
    return {
      enunciado: [`Un cubo de madera de ${a} cm de arista y ${rc} kg/m³ flota en agua.`],
      pregunta: ['¿Cuántos centímetros sobresalen del agua?'], datos: [D.flota, D.empuje, D.agua], correcta: fuera, fmt: u('cm', 1), unidad: 'cm',
      errores: [
        e('AR-SOBRESALE', hs, x => `La fracción hundida está bien, pero ${x} es lo que queda bajo el agua. Piden lo que sobresale.`),
        e('AR-PORCENTAJE', 100 * (1 - rc / 1000), x => `La fracción que sobresale está bien, pero hay que multiplicarla por ${a} cm. Como porcentaje, sin multiplicar, sale ${x}.`),
        e('AR-MITAD', a / 2, x => `Que una parte quede afuera está bien, pero no siempre la mitad: depende de la razón de densidades. A la mitad serían ${x}.`),
      ],
      solucion: [[`Queda hundida la fracción ${rc}/1000 de la arista: ${f(hs, 1)} cm.`], [`Sobresalen ${a} − ${f(hs, 1)} = ${f(fuera, 1)} cm.`]],
      _datos: { a, rc },
    };
  }
  function dosPesadas(rng) {
    const Wa = rng.elegir([18, 24, 32, 45, 56]), E = rng.elegir([4, 6, 8, 9, 15]), rho = 1000 * Wa / E;
    if (E >= Wa || !exacto(rho, 0)) return null;
    return {
      enunciado: [`Un dinamómetro marca ${Wa} N con una roca en el aire y ${Wa - E} N con la roca sumergida en agua.`],
      pregunta: ['¿Cuál es la densidad de la roca?'], datos: [D.dinamo, D.empuje, D.densidad, D.agua, D.g], correcta: rho, fmt: u('kg/m³', 0), unidad: 'kg/m³',
      errores: [
        e('AR-RAZON-PESOS', 1000 * Wa / (Wa - E), x => `Comparar las pesadas está bien, pero el volumen sale del empuje, ${E} N, no de la pesada en el agua. Así sale ${x}.`),
        e('AR-PESO', 1000 * (Wa - E) / E, x => `Usar el empuje para el volumen está bien, pero la masa sale del peso en el aire, ${Wa} N. Así sale ${x}.`),
        e('FL-PESO-DENS', 10000 * Wa / E, x => `El volumen está bien, pero la densidad usa la masa, no el peso: falta dividir entre g. Así sale ${x}.`),
      ],
      solucion: [[`Empuje: ${Wa} − ${Wa - E} = ${E} N; volumen: ${E} / (1000 · 10) = ${f(E / 10000, 4)} m³; masa: ${f(Wa / G, 1)} kg.`], [`ρ = ${f(Wa / G, 1)} / ${f(E / 10000, 4)} = ${f(rho, 0)} kg/m³.`]],
      _datos: { Wa, E },
    };
  }

  // ======================= 6: caudal y Bernoulli =======================
  function continuidad(rng) {
    const [d1, d2] = rng.elegir([[6, 2], [8, 4], [9, 3], [10, 5], [12, 4]]), v1 = rng.elegir([0.5, 1.5, 2]), q = d1 / d2, v2 = v1 * q * q;
    return {
      enunciado: [`Un tubo de ${d1} cm de diámetro se angosta a ${d2} cm. El agua entra a ${f(v1)} m/s.`],
      pregunta: ['¿Con qué rapidez va en el tramo angosto?'], datos: [D.continuidad, D.circulo], correcta: v2, fmt: u('m/s', 2), unidad: 'm/s',
      errores: [
        e('BE-DIAMETRO', v1 * q, x => `Que la rapidez crezca está bien, pero con el área, que va con el diámetro al cuadrado. Con el diámetro sale ${x}.`),
        e('BE-CUADRADO-DOBLE', v1 * q ** 4, x => `Elevar la razón de diámetros al cuadrado está bien, pero una sola vez: así ya es la razón de áreas. Dos veces sale ${x}.`),
        e('BE-INV', v1 / (q * q), x => `Elevar al cuadrado está bien, pero en lo angosto el agua va más rápido, no más lento. Al revés sale ${x}.`),
        e('BE-IGUAL', v1, x => `Que el caudal no cambie está bien, pero se conserva A · v, no la rapidez. ${x} es la de entrada.`),
      ],
      solucion: [[`El área baja (${d1}/${d2})² = ${f(q * q)} veces.`], [`v_2 = ${f(v1)} · ${f(q * q)} = ${f(v2)} m/s.`]],
      _datos: { d1, d2, v1 },
    };
  }
  function caidaPresion(rng) {
    const v1 = rng.elegir([1, 2, 3]), v2 = rng.elegir([4, 5, 7, 9]), dp = 500 * (v2 * v2 - v1 * v1);
    return {
      enunciado: [`En una tubería horizontal, el agua va a ${v1} m/s en un tramo y a ${v2} m/s en otro más angosto.`],
      pregunta: ['¿Cuánto menor es la ', v('P', 'presión'), ' en el tramo angosto?'], datos: [D.bernoulli, D.agua], correcta: dp, fmt: u('Pa', 0), unidad: 'Pa',
      errores: [
        e('BE-SIN-CUADRADO', 500 * (v2 - v1), x => `Usar ½ · ρ está bien, pero con las rapideces al cuadrado. Sin elevarlas sale ${x}.`),
        e('BE-SIN-MEDIO', 1000 * (v2 * v2 - v1 * v1), x => `Restar los cuadrados está bien, pero el término es ½ · ρ · v². Sin el ½ sale ${x}.`),
        e('BE-SOLO-V2', 500 * v2 * v2, x => `El término del tramo angosto está bien, pero en el ancho el agua ya se movía: hay que restar el suyo. Sin restarlo sale ${x}.`),
      ],
      solucion: [['A la misma altura, ρ · g · h se va, y lo que sube ½ · ρ · v² baja la presión; ½ · 1000 = 500.'], [v('P', `P_1 − P_2 = 500 · (${v2 * v2} − ${v1 * v1}) = ${f(dp, 0)} Pa`), '.']],
      _datos: { v1, v2 },
    };
  }
  function torricelli(rng) {
    const [h, vv] = rng.elegir([[0.45, 3], [1.25, 5], [1.8, 6], [3.2, 8]]), y = rng.elegir([0.2, 0.45, 0.8, 1.25]), t = Math.sqrt(2 * y / G), x = vv * t;
    if (!exacto(x, 2)) return null;
    return {
      enunciado: [`Un tanque abierto tiene un agujero chico ${f(h)} m bajo la superficie del agua y ${f(y)} m sobre el piso. El chorro sale de lado.`],
      pregunta: ['¿A qué distancia del tanque cae el chorro?'], datos: [D.torricelli, D.caida, D.g], correcta: x, fmt: u('m', 2), unidad: 'm',
      errores: [
        e('BE-ALTURA-TOTAL', Math.sqrt(2 * G * (h + y)) * t, xx => `El tiempo de caída está bien, pero la rapidez del chorro se mide con la profundidad del agujero bajo la superficie, no con la altura total. Así sale ${xx}.`),
        e('BE-SIN-2', Math.sqrt(G * h) * t, xx => `El tiempo de caída está bien, pero la rapidez es √(2 · g · h): faltó el 2. Así sale ${xx}.`),
        e('BE-SIN-TIEMPO', vv * y, xx => `La rapidez del chorro está bien, pero se multiplica por el tiempo de caída, no por la altura. Así sale ${xx}.`),
      ],
      solucion: [[`v = √(2 · 10 · ${f(h)}) = ${vv} m/s; t = √(2 · ${f(y)} / 10) = ${f(t, 2)} s.`], [`Distancia: ${vv} · ${f(t, 2)} = ${f(x, 2)} m.`]],
      _datos: { h, y },
    };
  }

  const CONSTRUIR = { presionCaja, densidad, columna, absoluta, profundidadMax, capas, dosLiquidos, barometro, manometro, fuerzaChico, diametros, bombeos,
    dinamometro, sobresale, dosPesadas, continuidad, caidaPresion, torricelli };

  return { id: ID, titulo: 'Fluidos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
