/*
 * Generador «Temperatura y calor»: la práctica de las seis ideas de fisica.temperatura-y-calor
 * (contenido/teoria/fisica/temperatura-y-calor.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['fis-calor']) y en Node (require). 3 dic 2026, etapa 13 (docs/etapa13/propuesta-fisica.md
 * §6). Las cuentas son cortas y viven aquí (regla 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   escalas            lectura (1) de °C a °F · cambio (2) un cambio dado en °F (San Marcos 2026-II) · escalaX (3)
 *                      un termómetro de escala propia
 *   dilatacion         alarga (1) Δℓ = α · ℓ₀ · ΔT · junta (2) la temperatura que cierra una junta (San Marcos 2024-II) ·
 *                      derrame (3) líquido y frasco (San Marcos 2026-I)
 *   calor-especifico   calorQ (1) Q = m · c · ΔT · especificoJ (2) c desde kJ y gramos (San Marcos 2026-I) · hervidor (3)
 *   cambio-de-fase     latente (1) Q = m · L · tramos (2) hielo bajo cero hasta agua tibia (San Marcos 2023-I) ·
 *                      fundeParte (3) el calor no alcanza
 *   equilibrio-mezcla  mezclaAgua (1) · metalC (2) calor específico de un metal (San Marcos 2024-I) · hieloAgua (3)
 *                      hielo que se funde todo (San Marcos 2025-II)
 *   transferencia      potenciaPared (1) P = k · A · ΔT / e · energiaHoras (2) Q = P · t · comparaParedes (3)
 *
 * Colores (los de la unidad): T carmín (h), Q violeta (f), c y k turquesa (i), L naranja (o), ℓ turquesa (i); m, P, t, e y
 * A en tinta. Datos (contrato, punto 13): la fórmula de cada idea y las equivalencias; nunca la respuesta. Errores: Q6 y
 * Q7 con respaldo (Georgiou y Sharma 2010); ESC-32, CE-FINAL y MZ-PROMEDIO de las trampas de San Marcos; los demás son
 * hipótesis de diseño descritas en docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md («Temperatura y calor,
 * etapa 13»). La práctica no repite ninguna Predice ni misión de la unidad (20 °C a 30 °C; 122 °F; la placa de 20 mm; 3 mm
 * con 25 °C; 2000 cal y la arena; 45 °C; la mitad de 100 g de hielo; Juliaca y el fuego al doble; 200 g a 80 °C con 400 g;
 * el fierro y el agua de 200 g; 200 W por la pared de adobe; la baranda y la banca).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-calor';
  const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => `${f(x, d)} ${un}`;

  const VARS = { T: { nombre: 'la temperatura', color: 'h' }, Q: { nombre: 'el calor', color: 'f' }, c: { nombre: 'el calor específico', color: 'i' },
    L: { nombre: 'el calor latente', color: 'o' }, l: { nombre: 'lo que crece el largo', color: 'i' }, k: { nombre: 'la conductividad', color: 'i' } };
  const e = (id, valor, explicar) => ({ id, valor, explicar });
  const doc = (id, valor, explicar) => Object.assign(e(id, valor, explicar), { respaldo: 'documentado' });

  const D = {
    fahr: 'Lectura: T_F = 1,8 · T_C + 32',
    kelvin: 'Lectura: T_K = T_C + 273',
    cambioF: 'Cambio: ΔT_F = 1,8 · ΔT_C',
    fijos: 'Puntos fijos: el hielo que se funde marca 0 °C; el agua que hierve a nivel del mar, 100 °C',
    proporcion: 'En una escala lineal, la fracción recorrida entre los puntos fijos es la misma en todas',
    dil: 'Δℓ = α · ℓ₀ · ΔT (lo que crece un largo)',
    vol: 'Volumen de un sólido: ΔV = 3α · V₀ · ΔT',
    liq: 'Volumen de un líquido: ΔV = γ · V₀ · ΔT',
    acero: 'Acero: α = 12 · 10⁻⁶ por °C',
    vidrio: 'Vidrio común: α = 9 · 10⁻⁶ por °C',
    mm: '1 m = 1000 mm',
    calor: 'Q = m · c · ΔT',
    agua: 'Agua: c = 1 cal/(g·°C)',
    hielo: 'Hielo: c = 0,5 cal/(g·°C)',
    aguaJ: 'Agua: c = 4180 J/(kg·°C)',
    kj: '1 kJ = 1000 J',
    kg: '1 kg = 1000 g',
    latente: 'Q = m · L (mientras cambia de fase)',
    fusion: 'Fusión del hielo a 0 °C: L_f = 80 cal/g',
    vaporiza: 'Vaporización del agua a 100 °C: L_v = 540 cal/g',
    balance: 'En un termo aislado: calor que ceden unos = calor que ganan otros',
    potencia: 'Q = P · t, con P en watts (J/s) y t en segundos',
    hora: '1 h = 3600 s',
    cond: 'Conducción por una pared: P = k · A · ΔT / e',
    cm: '1 m = 100 cm',
  };

  const TIPOS_POR_IDEA = {
    'escalas': ['lectura', 'cambio', 'escalaX'],
    'dilatacion': ['alarga', 'junta', 'derrame'],
    'calor-especifico': ['calorQ', 'especificoJ', 'hervidor'],
    'cambio-de-fase': ['latente', 'tramos', 'fundeParte'],
    'equilibrio-mezcla': ['mezclaAgua', 'metalC', 'hieloAgua'],
    'transferencia': ['potenciaPared', 'energiaHoras', 'comparaParedes'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'lectura', 'papel-2': 'alarga', 'papel-3': 'calorQ', 'papel-4': 'latente', 'papel-5': 'mezclaAgua',
    'papel-6': 'potenciaPared', 'papel-7': 'junta', 'papel-8': 'tramos', 'papel-9': 'hieloAgua', 'papel-10': 'derrame' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && PAPEL[String(semilla)];
    const tipo = forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const fijo = tipo === 'metalC' ? rng.elegir([0.05, 0.08, 0.1, 0.12, 0.15, 0.2]) : undefined;
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng, fijo);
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
      // Un valor que no se escribe exacto con esos decimales va con «unos» (lecciones e10-e11, 15: el valor exacto del error).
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

  // ======================= 1: temperatura y escalas =======================
  function lectura(rng) {
    const c = rng.elegir([-25, -10, 5, 15, 35, 45, 65, 80, 95]), b = 1.8 * c + 32;
    return {
      enunciado: [`Un termómetro de laboratorio marca ${f(c)} °C.`],
      pregunta: ['¿Cuánto marcaría un termómetro en grados Fahrenheit?'], datos: [D.fahr, D.kelvin], correcta: b, fmt: u('°F', 1), unidad: '°F',
      errores: [
        e('ESC-32', 1.8 * c, x => `Multiplicar por 1,8 está bien, pero una lectura lleva el 32: el cero Celsius ya marca 32 °F. Sin el 32 sale ${x}.`),
        e('ESC-INV', (c - 32) / 1.8, x => `Usar el 1,8 y el 32 está bien, pero esa cuenta pasa de Fahrenheit a Celsius, al revés. Así sale ${x}.`),
        e('ESC-273', c + 273, x => `Pasar la lectura entera está bien, pero sumar 273 lleva a kelvin, no a Fahrenheit: da ${x.replace(' °F', ' K')}.`),
        e('ESC-IGUAL', c, x => `Ver que es la misma temperatura está bien, pero en otra escala el número cambia. Copiándolo sale ${x}.`),
      ],
      solucion: [['Es una lectura: se multiplica por 1,8 y se suma 32.'], [v('T', `T_F = 1,8 · ${f(c)} + 32 = ${f(b, 1)} °F`), '.']],
      _datos: { c },
    };
  }
  function cambio(rng) {
    const dc = rng.elegir([2, 4, 5, 6, 8, 12, 15]), df = 1.8 * dc;
    return {
      enunciado: [`En una tarde de verano, un termómetro en grados Fahrenheit sube ${f(df, 1)} °F.`],
      pregunta: ['¿Cuántos grados Celsius subió la temperatura?'], datos: [D.fahr, D.cambioF], correcta: dc, fmt: u('°C', 1), unidad: '°C',
      errores: [
        e('ESC-32', (df - 32) / 1.8, x => `Dividir entre 1,8 está bien, pero en un cambio no se resta 32: el 32 solo corre el cero. Restándolo sale ${x}.`),
        e('ESC-INV', 1.8 * df, x => `Usar el 1,8 está bien, pero se divide: el grado Celsius es más grande. Multiplicando sale ${x}.`),
        e('ESC-IGUAL', df, x => `Ver que es un cambio está bien, pero el mismo número solo vale entre Celsius y kelvin. Copiándolo sale ${x}.`),
      ],
      solucion: [['Es un cambio: solo cuenta el tamaño del grado, sin el 32.'], [v('T', `ΔT_C = ${f(df, 1)} / 1,8 = ${f(dc, 1)} °C`), '.']],
      _datos: { dc },
    };
  }
  function escalaX(rng) {
    const [a, k] = rng.elegir([[10, 1.5], [-20, 2], [40, 1.2], [-10, 2.5], [25, 3]]), tc = rng.elegir([10, 30, 45, 60, 90]), b = a + 100 * k, bien = a + k * tc;
    return {
      enunciado: [`Un termómetro X marca ${f(a)} °X en el hielo que se funde y ${f(b)} °X en el agua que hierve a nivel del mar.`],
      pregunta: [`¿Cuánto marca en un agua a ${f(tc)} °C?`], datos: [D.fijos, D.proporcion], correcta: bien, fmt: u('°X', 1), unidad: '°X',
      errores: [
        e('ESC-32', k * tc, x => `Cambiar el tamaño del grado está bien, pero falta empezar desde donde el hielo marca ${f(a)} °X. Sin eso sale ${x}.`),
        e('ESC-IGUAL', tc + a, x => `Correr el cero está bien, pero cada grado Celsius vale ${f(k)} °X, no uno. Sin cambiar el tamaño sale ${x}.`),
        e('ESC-INV', tc / k + a, x => `Usar los puntos fijos está bien, pero se multiplica por ${f(k)}, no se divide. Dividiendo sale ${x}.`),
      ],
      solucion: [[`Entre los puntos fijos hay ${f(b - a)} °X para 100 °C: cada grado Celsius vale ${f(k)} °X.`], [v('T', `X = ${f(a)} + ${f(k)} · ${f(tc)} = ${f(bien, 1)} °X`), '.']],
      _datos: { a, k, tc },
    };
  }

  // ======================= 2: dilatación =======================
  const MAT = { 12: 'acero', 17: 'cobre', 24: 'aluminio' };
  function alarga(rng) {
    const a = rng.elegir([12, 17, 24]), L = rng.elegir([2, 4, 6, 15, 30]), dT = rng.elegir([20, 35, 40, 60]), bien = a * L * dT / 1000;
    if (a === 12 && L === 10) return null;
    return {
      enunciado: [`Una tubería de ${MAT[a]} mide ${f(L)} m y su temperatura sube ${f(dT)} °C.`],
      pregunta: ['¿Cuánto se ', v('l', 'alarga'), ', en milímetros?'], datos: [D.dil, `${MAT[a][0].toUpperCase() + MAT[a].slice(1)}: α = ${a} · 10⁻⁶ por °C`, D.mm], correcta: bien, fmt: u('mm', 3), unidad: 'mm',
      errores: [
        e('DIL-SIN-L0', a * dT / 1000, x => `Multiplicar α por el calentamiento está bien, pero eso es lo que crece un solo metro. Sin el largo sale ${x}.`),
        Object.assign(e('DIL-MM', bien / 1000, x => `La cuenta con el largo en metros está bien, pero así sale en metros, no en milímetros: escrito como milímetros da ${x}.`), { fmt: u('mm', 6) }),
        e('DIL-TRIPLE', 3 * bien, x => `Usar α, el largo y el calentamiento está bien, pero un largo usa α una vez; 3α es para un volumen. Con 3α sale ${x}.`),
      ],
      solucion: [[`El largo en milímetros: ${f(L * 1000)} mm.`], [v('l', `Δℓ = ${a} · 10⁻⁶ · ${f(L * 1000)} · ${f(dT)} = ${f(bien, 3)} mm`), '.']],
      _datos: { a, L, dT },
    };
  }
  function junta(rng) {
    const L = rng.elegir([5, 8, 12, 15, 20]), T0 = rng.elegir([0, 5, 8, 12, 18]), dT = rng.elegir([20, 30, 35, 40]), j = 12 * L * dT / 1000, bien = T0 + dT;
    if (!exacto(j, 3) || (L === 10 && dT === 25)) return null;
    return {
      enunciado: [`Unos rieles de acero de ${f(L)} m se colocan a ${f(T0)} °C con juntas de ${f(j, 3)} mm.`],
      pregunta: ['¿A qué ', v('T', 'temperatura'), ' se cierran las juntas?'], datos: [D.dil, D.acero, D.mm], correcta: bien, fmt: u('°C', 1), unidad: '°C',
      errores: [
        e('CE-FINAL', dT, x => `Despejar el calentamiento está bien: sale ${x}. Pero eso es el cambio; la temperatura es la de colocación más ese cambio.`),
        e('DIL-TRIPLE', T0 + dT / 3, x => `Sumar a la temperatura de colocación está bien, pero un largo usa α, no 3α. Con 3α sale ${x}.`),
        e('DIL-DOS', T0 + dT / 2, x => `Sumar a la temperatura de colocación está bien, pero cada junta es para el crecimiento de un riel entero, no de medio. Repartiéndola sale ${x}.`),
        e('DIL-MITAD', T0 + 2 * dT, x => `Sumar a la temperatura de colocación está bien, pero crece el riel entero, no solo su mitad. Con la mitad del largo sale ${x}.`),
      ],
      solucion: [[`Cada grado alarga el riel 12 · 10⁻⁶ · ${f(L * 1000)} = ${f(12 * L / 1000, 3)} mm: el calentamiento es ${f(j, 3)} / ${f(12 * L / 1000, 3)} = ${f(dT)} °C.`], [v('T', `T = ${f(T0)} + ${f(dT)} = ${f(bien)} °C`), '.']],
      _datos: { L, T0, dT },
    };
  }
  const LIQ = { 180: 'mercurio', 500: 'glicerina', 1100: 'alcohol' };
  function derrame(rng) {
    const g = rng.elegir([180, 500, 1100]), V = rng.elegir([100, 200, 400, 750]), dT = rng.elegir([10, 25, 30, 45]), bien = (g - 27) * V * dT / 1e6;
    return {
      enunciado: [`Un frasco de vidrio está lleno hasta el borde con ${f(V)} cm³ de ${LIQ[g]}. Se calientan juntos ${f(dT)} °C.`],
      pregunta: ['¿Cuánto líquido se derrama?'], datos: [D.liq, D.vol, D.vidrio, `${LIQ[g][0].toUpperCase() + LIQ[g].slice(1)}: γ = ${g} · 10⁻⁶ por °C`], correcta: bien, fmt: u('cm³', 3), unidad: 'cm³',
      errores: [
        e('DIL-FRASCO', g * V * dT / 1e6, x => `Usar el γ del líquido está bien, pero el frasco también crece y deja más lugar. Sin el frasco sale ${x}.`),
        e('DIL-TRIPLE', (g - 9) * V * dT / 1e6, x => `Restar lo que crece el frasco está bien, pero un volumen de vidrio usa 3α, no α. Con α sale ${x}.`),
        e('DIL-FRASCO', (g + 27) * V * dT / 1e6, x => `Contar al frasco está bien, pero lo que crece se resta: deja más lugar. Sumándolo sale ${x}.`),
        e('DIL-FRASCO', 27 * V * dT / 1e6, x => `Usar 3α para el frasco está bien, pero eso es solo lo que crece el frasco; falta lo que crece el líquido. Así sale ${x}.`),
      ],
      solucion: [['El frasco crece con 3α = 27 · 10⁻⁶ por °C; se derrama la diferencia.'], [`(${g} − 27) · 10⁻⁶ · ${f(V)} · ${f(dT)} = ${f(bien, 3)} cm³.`]],
      _datos: { g, V, dT },
    };
  }

  // ======================= 3: calor y calor específico =======================
  const MATC = { 0.5: 'aceite', 0.11: 'hierro', 0.22: 'aluminio', 0.09: 'cobre', 0.2: 'arena' };
  function calorQ(rng) {
    const c = rng.elegir([0.5, 0.11, 0.22, 0.09]), m = rng.elegir([150, 300, 400, 600]), T1 = rng.elegir([10, 15, 25]), T2 = rng.elegir([55, 70, 85]);
    const bien = m * c * (T2 - T1);
    if (!exacto(bien, 1)) return null;
    return {
      enunciado: [`Un trozo de ${MATC[c]} de ${f(m)} g pasa de ${f(T1)} °C a ${f(T2)} °C.`],
      pregunta: ['¿Cuánto ', v('Q', 'calor'), ' recibe?'], datos: [D.calor, `${MATC[c][0].toUpperCase() + MATC[c].slice(1)}: c = ${f(c)} cal/(g·°C)`], correcta: bien, fmt: u('cal', 1), unidad: 'cal',
      errores: [
        e('CE-SIN-C', m * (T2 - T1), x => `Usar la masa y el cambio está bien, pero falta el calor específico: así sería con agua. Sin c sale ${x}.`),
        e('CE-FINAL', m * c * T2, x => `Multiplicar m por c está bien, pero va el cambio de temperatura, no la temperatura final. Con la final sale ${x}.`),
        e('CE-INV', m * (T2 - T1) / c, x => `Usar m, c y el cambio está bien, pero c se multiplica, no divide. Dividiendo sale ${x}.`),
        Object.assign(e('CE-SIN-M', c * (T2 - T1), x => `Multiplicar c por el cambio está bien, pero eso es el calor de un solo gramo; falta la masa. Sin ella sale ${x}.`), { fmt: u('cal', 3) }),
      ],
      solucion: [[`El cambio es ${f(T2)} − ${f(T1)} = ${f(T2 - T1)} °C.`], [v('Q', `Q = ${f(m)} · ${f(c)} · ${f(T2 - T1)} = ${f(bien, 1)} cal`), '.']],
      _datos: { c, m, T1, T2 },
    };
  }
  function especificoJ(rng) {
    const kJ = rng.elegir([5, 8, 15, 24, 36]), g = rng.elegir([200, 400, 750, 1200]), dT = rng.elegir([6, 10, 16, 25]), bien = kJ * 1000 / (g / 1000 * dT);
    if (!exacto(bien, 1) || bien < 100 || bien > 5000) return null;
    return {
      enunciado: [`Un bloque de ${f(g)} g recibe ${f(kJ)} kJ de calor y su temperatura sube ${f(dT)} °C.`],
      pregunta: ['¿Cuál es su ', v('c', 'calor específico'), ' en J/(kg·°C)?'], datos: [D.calor, D.kj, D.kg], correcta: bien, fmt: u('J/(kg·°C)', 4), unidad: 'J/(kg·°C)',
      errores: [
        e('CE-GRAMOS', kJ * 1000 / (g * dT), x => `Pasar los kJ a joules está bien, pero en J/(kg·°C) la masa va en kilogramos. Con gramos sale ${x}.`),
        Object.assign(e('CE-UNIDADES', kJ / (g * dT), x => `Dividir el calor entre m · ΔT está bien, pero ni los kJ se pasaron a joules ni los gramos a kilogramos. Así sale ${x}.`), { fmt: u('J/(kg·°C)', 6) }),
        e('CE-SIN-DT', kJ * 1000 / (g / 1000), x => `Pasar a joules y a kilogramos está bien, pero falta dividir entre el cambio de temperatura. Sin él sale ${x}.`),
      ],
      solucion: [[`${f(kJ)} kJ = ${f(kJ * 1000)} J y ${f(g)} g = ${f(g / 1000, 3)} kg.`], [v('c', `c = ${f(kJ * 1000)} / (${f(g / 1000, 3)} · ${f(dT)}) = ${f(bien, 1)} J/(kg·°C)`), '.']],
      _datos: { kJ, g, dT },
    };
  }
  function hervidor(rng) {
    const Pw = rng.elegir([1000, 1500, 2200]), kg = rng.elegir([0.5, 1.2, 1.5, 2]), T1 = rng.elegir([15, 20, 25]), T2 = rng.elegir([75, 85, 95]), bien = kg * 4180 * (T2 - T1) / Pw;
    return {
      enunciado: [`Un hervidor de ${f(Pw)} W calienta ${f(kg)} kg de agua de ${f(T1)} °C a ${f(T2)} °C. Todo su calor va al agua.`],
      pregunta: ['¿Cuánto tarda?'], datos: [D.calor, D.aguaJ, D.potencia], correcta: bien, fmt: u('s', 1), unidad: 's',
      errores: [
        e('CE-GRAMOS', 1000 * bien, x => `Dividir el calor entre la potencia está bien, pero c está en J/(kg·°C): la masa va en kilogramos. Con gramos sale ${x}.`),
        e('CE-FINAL', kg * 4180 * T2 / Pw, x => `Dividir entre la potencia está bien, pero el agua sube ${f(T2 - T1)} °C, no ${f(T2)} °C. Con la final sale ${x}.`),
        e('CE-UNIDADES', bien / 4.18, x => `Dividir entre la potencia está bien, pero el calor ya está en joules; dividir otra vez entre 4,18 da ${x}.`),
      ],
      solucion: [[`El agua pide ${f(kg)} · 4180 · ${f(T2 - T1)} = ${f(kg * 4180 * (T2 - T1))} J.`], [`t = ${f(kg * 4180 * (T2 - T1))} / ${f(Pw)} = ${f(bien, 1)} s.`]],
      _datos: { Pw, kg, T1, T2 },
    };
  }

  // ======================= 4: cambios de fase =======================
  function latente(rng) {
    const kg = rng.elegir([0.2, 0.5, 2.5, 3]), vap = rng.elegir([false, true]), L = vap ? 540 : 80, bien = kg * 1000 * L;
    return {
      enunciado: [vap ? `A nivel del mar, una olla tiene ${f(kg)} kg de agua que ya hierve a 100 °C.` : `${f(kg)} kg de hielo ya están a 0 °C.`],
      pregunta: ['¿Cuánto ', v('Q', 'calor'), vap ? ' hace falta para evaporarla por completo?' : ' hace falta para fundirlos por completo?'], datos: [D.latente, D.fusion, D.vaporiza, D.kg], correcta: bien, fmt: u('cal', 0), unidad: 'cal',
      errores: [
        e('FA-OTRA-L', kg * 1000 * (vap ? 80 : 540), x => `Usar m · L está bien, pero ${vap ? 'evaporar usa 540 cal/g, no 80' : 'fundir usa 80 cal/g, no 540'}. Con el otro calor latente sale ${x}.`),
        e('FA-SUMA', kg * 1000 * (80 + 540), x => `Usar m · L está bien, pero aquí hay un solo cambio de fase; sumar los dos calores latentes da ${x}.`),
        e('FA-SENSIBLE', kg * 1000 * 100, x => `Usar la masa en gramos está bien, pero en un cambio de fase la temperatura no cambia: m · c · 100 °C da ${x}.`),
      ],
      solucion: [[`La masa en gramos: ${f(kg * 1000)} g. No cambia la temperatura: todo es calor latente.`], [v('Q', `Q = ${f(kg * 1000)} · ${L} = ${f(bien, 0)} cal`), '.']],
      _datos: { kg, vap },
    };
  }
  function tramos(rng) {
    const m = rng.elegir([25, 60, 120, 150]), Ti = rng.elegir([-6, -12, -24]), Tf = rng.elegir([15, 25, 35, 45]);
    const q1 = m * 0.5 * -Ti, q2 = m * 80, q3 = m * Tf, bien = q1 + q2 + q3;
    return {
      enunciado: [`${f(m)} g de hielo a ${f(Ti)} °C terminan como agua a ${f(Tf)} °C.`],
      pregunta: ['¿Cuánto ', v('Q', 'calor'), ' reciben?'], datos: [D.calor, D.hielo, D.agua, D.latente, D.fusion], correcta: bien, fmt: u('cal', 0), unidad: 'cal',
      errores: [
        doc('Q7', q1 + q3, x => `Calentar el hielo y el agua está bien, pero falta fundirlo: la meseta de 0 °C también pide calor. Sin fundir sale ${x}.`),
        e('CE-SIN-C', m * (Tf - Ti) + q2, x => `Sumar la fusión está bien, pero el hielo tiene c = 0,5, no 1. Con el c del agua en todo sale ${x}.`),
        e('FA-SOLO-L', q2, x => `Fundir el hielo está bien, pero antes hay que llevarlo a 0 °C y después calentar el agua. Solo la fusión da ${x}.`),
      ],
      solucion: [[`Hielo: ${f(m)} · 0,5 · ${f(-Ti)} = ${f(q1)} cal. Fusión: ${f(m)} · 80 = ${f(q2)} cal. Agua: ${f(m)} · 1 · ${f(Tf)} = ${f(q3)} cal.`], [v('Q', `Q = ${f(bien, 0)} cal`), '.']],
      _datos: { m, Ti, Tf },
    };
  }
  function fundeParte(rng) {
    const m = rng.elegir([60, 90, 140, 180]), Ti = rng.elegir([-10, -16, -30]), Q = rng.elegir([2600, 3800, 4600, 6200]);
    const q1 = m * 0.5 * -Ti, bien = (Q - q1) / 80;
    if (!(bien > 0 && bien < m) || !exacto(bien, 2) || Q - m * -Ti <= 0) return null;
    return {
      enunciado: [`${f(m)} g de hielo a ${f(Ti)} °C reciben ${f(Q)} cal.`],
      pregunta: ['¿Cuántos gramos de hielo se funden?'], datos: [D.calor, D.hielo, D.latente, D.fusion], correcta: bien, fmt: u('g', 2), unidad: 'g',
      errores: [
        e('FA-SIN-SENSIBLE', Q / 80, x => `Dividir entre 80 está bien, pero antes el hielo tiene que llegar a 0 °C, y eso gasta calor. Sin ese tramo sale ${x}.`),
        e('FA-TODO', m, x => `Calentar primero el hielo está bien, pero el calor no alcanza para fundirlo todo. Suponer que se funde todo da ${x}.`),
        e('CE-SIN-C', (Q - m * -Ti) / 80, x => `Calentar primero el hielo está bien, pero su c es 0,5, no 1. Con c = 1 se gasta de más y sale ${x}.`),
      ],
      solucion: [[`Llegar a 0 °C pide ${f(m)} · 0,5 · ${f(-Ti)} = ${f(q1)} cal; quedan ${f(Q - q1)} cal.`], [`Se funden ${f(Q - q1)} / 80 = ${f(bien, 2)} g.`]],
      _datos: { m, Ti, Q },
    };
  }

  // ======================= 5: calorimetría =======================
  function mezclaAgua(rng) {
    const m1 = rng.elegir([100, 150, 250, 300, 350, 450]), m2 = rng.elegir([100, 150, 250, 300, 350, 450]), T1 = rng.elegir([65, 75, 90]), T2 = rng.elegir([5, 15, 25]);
    const bien = (m1 * T1 + m2 * T2) / (m1 + m2);
    if (m1 === m2 || !exacto(bien, 1)) return null;
    return {
      enunciado: [`En un termo se juntan ${f(m1)} g de agua a ${f(T1)} °C y ${f(m2)} g de agua a ${f(T2)} °C.`],
      pregunta: ['¿A qué ', v('T', 'temperatura'), ' queda la mezcla?'], datos: [D.balance, D.calor, D.agua], correcta: bien, fmt: u('°C', 1), unidad: '°C',
      errores: [
        e('MZ-PROMEDIO', (T1 + T2) / 2, x => `Buscar un valor entre las dos está bien, pero el promedio simple vale solo con masas iguales. Así sale ${x}.`),
        e('MZ-PESOS', (m2 * T1 + m1 * T2) / (m1 + m2), x => `Pesar con las masas está bien, pero cada temperatura pesa con su propia masa. Cruzadas sale ${x}.`),
        e('MZ-DIF', T1 - T2, x => `Usar las dos temperaturas está bien, pero ${x} es su diferencia, no una temperatura final.`),
      ],
      solucion: [['Lo que cede la caliente lo gana la fría; con el mismo c, pesan las masas.'], [v('T', `T_e = (${f(m1)} · ${f(T1)} + ${f(m2)} · ${f(T2)}) / ${f(m1 + m2)} = ${f(bien, 1)} °C`), '.']],
      _datos: { m1, m2, T1, T2 },
    };
  }
  // El calor específico viene elegido de fuera (generar lo fija una vez): si no, 0,2 y 0,1 salían casi siempre.
  function metalC(rng, c) {
    const mp = rng.elegir([200, 250, 400, 600]), Tp = rng.elegir([100, 120, 150]), ma = rng.elegir([200, 250, 400, 500]), Ta = rng.elegir([10, 15, 20]);
    const Te = (mp * c * Tp + ma * Ta) / (mp * c + ma);
    if (!exacto(Te, 1)) return null;
    return {
      enunciado: [`Una pieza de metal de ${f(mp)} g a ${f(Tp)} °C se echa en ${f(ma)} g de agua a ${f(Ta)} °C, en un termo. Todo queda a ${f(Te, 1)} °C.`],
      pregunta: ['¿Cuál es el ', v('c', 'calor específico'), ' del metal?'], datos: [D.balance, D.calor, D.agua], correcta: c, fmt: u('cal/(g·°C)', 3), unidad: 'cal/(g·°C)',
      errores: [
        e('MZ-FINAL', ma * (Te - Ta) / (mp * Tp), x => `Igualar el calor del agua con el del metal está bien, pero el metal baja hasta ${f(Te, 1)} °C, no hasta 0 °C. Así sale ${x}.`),
        e('CE-INV', mp * (Tp - Te) / (ma * (Te - Ta)), x => `Usar los dos cambios está bien, pero c es el calor del agua entre m · ΔT del metal, no al revés. Al revés sale ${x}.`),
        e('MZ-FINAL', ma * (Te - Ta) / (mp * (Tp - Ta)), x => `Igualar los calores está bien, pero el cambio del metal es hasta la temperatura final, no hasta la del agua fría. Así sale ${x}.`),
      ],
      solucion: [[`El agua gana ${f(ma)} · ${f(Te - Ta, 1)} = ${f(ma * (Te - Ta), 1)} cal; el metal baja ${f(Tp - Te, 1)} °C.`], [v('c', `c = ${f(ma * (Te - Ta), 1)} / (${f(mp)} · ${f(Tp - Te, 1)}) = ${f(c, 3)} cal/(g·°C)`), '.']],
      _datos: { c, mp, Tp, ma, Ta },
    };
  }
  function hieloAgua(rng) {
    const mh = rng.elegir([30, 40, 60, 90]), ma = rng.elegir([270, 360, 410, 510]), Ta = rng.elegir([45, 55, 65, 75]);
    const bien = (ma * Ta - 80 * mh) / (ma + mh);
    if (!(bien > 0) || !exacto(bien, 1)) return null;
    return {
      enunciado: [`En un termo se echan ${f(mh)} g de hielo a 0 °C en ${f(ma)} g de agua a ${f(Ta)} °C.`],
      pregunta: ['¿A qué ', v('T', 'temperatura'), ' queda todo?'], datos: [D.balance, D.calor, D.agua, D.latente, D.fusion], correcta: bien, fmt: u('°C', 1), unidad: '°C',
      errores: [
        doc('Q7', ma * Ta / (ma + mh), x => `Pesar las masas está bien, pero fundir el hielo se lleva ${f(80 * mh)} cal. Sin fundirlo sale ${x}.`),
        e('MZ-PROMEDIO', Ta / 2, x => `Buscar un valor entre 0 °C y ${f(Ta)} °C está bien, pero las masas son distintas y hay que fundir el hielo. El promedio simple da ${x}.`),
        e('MZ-DESHIELO', (ma * Ta - 80 * mh) / ma, x => `Restar lo que pide fundir está bien, pero el agua que sale del hielo también se calienta. Sin contarla sale ${x}.`),
      ],
      solucion: [[`Fundir pide ${f(80 * mh)} cal y el agua puede ceder ${f(ma * Ta)} cal: alcanza. El agua del hielo también se calienta.`], [v('T', `T_e = (${f(ma)} · ${f(Ta)} − ${f(80 * mh)}) / ${f(ma + mh)} = ${f(bien, 1)} °C`), '.']],
      _datos: { mh, ma, Ta },
    };
  }

  // ======================= 6: transferencia =======================
  function potenciaPared(rng) {
    const k = rng.elegir([0.15, 0.6, 0.8, 1]), A = rng.elegir([3, 6, 9, 12]), dT = rng.elegir([8, 12, 16, 24]), cm = rng.elegir([5, 15, 30, 40]);
    const bien = k * A * dT / (cm / 100);
    if (!exacto(bien, 1)) return null;
    return {
      enunciado: [`Una pared de ${f(A)} m² y ${f(cm)} cm de grosor tiene ${f(dT)} °C de diferencia entre sus caras. Su material tiene `, v('k', `k = ${f(k)} W/(m·°C)`), '.'],
      pregunta: ['¿Cuánto calor la cruza cada segundo?'], datos: [D.cond, D.cm], correcta: bien, fmt: u('W', 2), unidad: 'W',
      errores: [
        e('TR-CM', k * A * dT / cm, x => `Usar k · A · ΔT está bien, pero el grosor va en metros, no en centímetros. Con centímetros sale ${x}.`),
        e('TR-INV', k * A * dT * cm / 100, x => `Usar k, A y ΔT está bien, pero el grosor divide: una pared más gruesa deja pasar menos. Multiplicando sale ${x}.`),
        e('TR-SIN-A', k * dT / (cm / 100), x => `Dividir entre el grosor en metros está bien, pero falta el área: eso es lo que pasa por cada m². Sin el área sale ${x}.`),
        e('TR-CM', k * A * dT / (cm / 1000), x => `Pasar el grosor a metros está bien encaminado, pero 1 m tiene 100 cm, no 1000. Así sale ${x}.`),
      ],
      solucion: [[`El grosor en metros: ${f(cm / 100)} m.`], [`P = ${f(k)} · ${f(A)} · ${f(dT)} / ${f(cm / 100)} = ${f(bien, 2)} W.`]],
      _datos: { k, A, dT, cm },
    };
  }
  function energiaHoras(rng) {
    const Pw = rng.elegir([50, 80, 125, 200, 250]), h = rng.elegir([2, 3, 4.5, 6, 8]), E = Pw * h * 3.6;
    if (!exacto(E, 0)) return null;
    return {
      enunciado: [`Por el techo de una casa se escapan ${f(Pw)} W de calor.`],
      pregunta: ['¿En cuántas horas se pierden ', v('Q', `${f(E, 0)} kJ`), '?'], datos: [D.potencia, D.hora, D.kj], correcta: h, fmt: u('h', 2), unidad: 'h',
      errores: [
        e('TR-HORAS', E * 1000 / Pw, x => `Pasar los kJ a joules y dividir entre la potencia está bien, pero así sale en segundos; falta pasar a horas. Sin pasar sale ${x}.`),
        Object.assign(e('TR-KJ', E / Pw / 3600, x => `Dividir entre la potencia y entre 3600 está bien, pero antes los kJ se pasan a joules. Sin pasarlos sale ${x}.`), { fmt: u('h', 6) }),
        e('TR-HORAS', E * 1000 / Pw / 60, x => `Pasar a joules y dividir entre la potencia está bien, pero una hora tiene 3600 s, no 60. Con 60 sale ${x}.`),
        e('TR-INV', Pw * E / 1000, x => `Usar la potencia y la energía está bien, pero el tiempo es energía entre potencia, no su producto. Multiplicando sale ${x}.`),
      ],
      solucion: [[`${f(E, 0)} kJ = ${f(E * 1000, 0)} J; entre ${f(Pw)} J por segundo: ${f(E * 1000 / Pw, 0)} s.`], [`t = ${f(E * 1000 / Pw, 0)} / 3600 = ${f(h, 2)} h.`]],
      _datos: { Pw, h },
    };
  }
  function comparaParedes(rng) {
    const P0 = rng.elegir([240, 360, 480, 600]), [ka, kA, ke] = rng.elegir([[1, 2, 3], [1, 3, 2], [2, 1, 4], [1, 4, 3], [3, 2, 1]]), bien = P0 * ka * kA / ke;
    if (!exacto(bien, 1) || ke === ka * kA) return null;
    const veces = (n, mismo, art) => (n === 1 ? mismo : n === 2 ? 'el doble de' : n === 3 ? 'el triple de' : `cuatro veces ${art}`);
    return {
      enunciado: [`Una pared deja pasar ${f(P0)} W. Otra tiene ${veces(ka, 'la misma', 'la')} conductividad, ${veces(kA, 'la misma', 'el')} área y ${veces(ke, 'el mismo', 'el')} grosor, con la misma diferencia de temperatura.`],
      pregunta: ['¿Cuánto calor la cruza cada segundo?'], datos: [D.cond], correcta: bien, fmt: u('W', 1), unidad: 'W',
      errores: [
        e('TR-INV', P0 * ka * kA * ke, x => `Multiplicar por la conductividad y el área está bien, pero el grosor divide. Multiplicando sale ${x}.`),
        e('TR-INV', P0 * ke / (ka * kA), x => `Usar las tres veces está bien, pero la fracción va al revés: más área y más conductividad dejan pasar más. Al revés sale ${x}.`),
        e('TR-SIN-A', P0 * ka / ke, x => `Dividir entre el grosor está bien, pero falta el área. Sin el área sale ${x}.`),
      ],
      solucion: [[`k y A multiplican, el grosor divide: ${f(P0)} · ${ka} · ${kA} / ${ke}.`], [`P = ${f(bien, 1)} W.`]],
      _datos: { P0, ka, kA, ke },
    };
  }

  const CONSTRUIR = { lectura, cambio, escalaX, alarga, junta, derrame, calorQ, especificoJ, hervidor, latente, tramos, fundeParte,
    mezclaAgua, metalC, hieloAgua, potenciaPared, energiaHoras, comparaParedes };

  return { id: ID, titulo: 'Temperatura y calor', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
