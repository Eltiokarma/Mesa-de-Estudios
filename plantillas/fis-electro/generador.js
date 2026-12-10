/*
 * Generador «Electrostática»: la práctica de las seis ideas de fisica.electrostatica (contenido/teoria/fisica/electrostatica.js).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['fis-electro']) y en Node
 * (require). 10 dic 2026, etapa 15 (docs/etapa15/propuesta-fisica.md). Las cuentas son cortas y viven aquí (regla 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; el primero de nivel 1 y el segundo de nivel 2). generar(semilla, { idea }) da solo los
 * de esa idea; sin idea, las seis con el mismo peso.
 *   electrizacion        electrones (1) n = |q| / e · contacto (2) dos esferas iguales de signo contrario
 *   coulomb              fuerza (1) F = k · q₁ · q₂ / r² · proporcion (2) cambia la distancia y una carga
 *   campo                campoPunto (1) E = k · Q / r² · dosFuentes (2) dos cargas y un punto entre ellas
 *   campo-potencial      potencialDos (1) suma de potenciales con signo · trabajo (2) W = q · (V_A − V_B)
 *   serie-paralelo       serieEq (1) capacidad equivalente en serie · voltajeSerie (2) el voltaje de uno de la serie
 *   energia-condensador  energia (1) U = ½ · C · ΔV² · cambio (2) aislado o conectado, cambia la separación
 *
 * Unidades de la unidad: cargas en nC y distancias en cm (fuerzas en μN, campos en kN/C); condensadores en μF, V y μJ.
 * Colores: q y Q naranja (o), r y d turquesa (i), F carmín (h), V y ΔV violeta (f); E, C, U y W en tinta.
 * Datos (contrato, punto 13): las fórmulas y las equivalencias; nunca la respuesta.
 * Errores: EL1 y EL2 documentados (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md); los demás son
 * hipótesis de diseño (docs/investigacion/etapa15/fisica.electrostatica.md §3). La práctica no repite ninguna Predice ni
 * misión de la unidad (2 nC y 8 nC a 6 cm; 4 nC y 4 nC a 6 cm; la sonda de 2 nC a 6 cm de 4 nC; dos esferas de 2 nC a
 * 12 cm; 2 μF y 6 μF con 12 V; 3 μF y 6 μF con 12 V; 20 V y 1 mm).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-electro';
  const FUENTE = 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md';
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => `${f(x, d)} ${un}`;
  const sg = (x, un) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${f(Math.abs(x))} ${un}`;
  const par = x => (x < 0 ? `(−${f(-x)})` : f(x));

  const VARS = { q: { nombre: 'la carga', color: 'o' }, r: { nombre: 'la distancia', color: 'i' }, F: { nombre: 'la fuerza', color: 'h' },
    V: { nombre: 'el potencial o el voltaje', color: 'f' } };
  const e = (id, valor, explicar) => ({ id, valor, explicar });
  const doc = (id, valor, explicar) => Object.assign(e(id, valor, explicar), { respaldo: 'documentado' });

  const D = {
    cuant: 'Carga de un cuerpo: q = ± n · e, con n el número de electrones que ganó o perdió',
    e: 'Carga elemental: e = 1,6 × 10⁻¹⁹ C',
    nC: '1 nC = 10⁻⁹ C',
    mitad: 'Dos esferas metálicas iguales que se tocan quedan con la misma carga',
    conserva: 'En un sistema aislado, la suma de las cargas no cambia',
    coulomb: 'Ley de Coulomb: F = k · q₁ · q₂ / r², con las cargas sin signo',
    k: 'k = 9 × 10⁹ N·m²/C²',
    cm: '1 cm = 0,01 m; 1 μN = 10⁻⁶ N',
    campo: 'Campo de una carga puntual Q a una distancia r: E = k · Q / r²',
    sentido: 'El campo sale de las cargas positivas y entra a las negativas',
    campos: 'Los campos se suman como flechas: a favor se suman, en contra se restan',
    kNC: '1 cm = 0,01 m; 1 kN/C = 1000 N/C',
    pot: 'Potencial de una carga puntual Q a una distancia r: V = k · Q / r, con el signo de Q',
    suma: 'El potencial de varias cargas es la suma de sus potenciales',
    m: '1 cm = 0,01 m',
    trabajo: 'Trabajo del campo sobre una carga q que va de A a B: W = q · (V_A − V_B)',
    nJ: '1 nC = 10⁻⁹ C; 1 nJ = 10⁻⁹ J',
    cap: 'Capacidad: C = Q / ΔV; 1 μF guarda 1 μC por cada voltio',
    serie: 'En serie: 1 / C_eq = 1 / C₁ + 1 / C₂; todos guardan la misma carga',
    paralelo: 'En paralelo: C_eq = C₁ + C₂; todos tienen el mismo voltaje',
    uC: 'Energía de un condensador: U = ½ · C · ΔV² = Q² / (2 · C)',
    muJ: 'Con C en μF y ΔV en voltios, U sale en μJ',
    plano: 'Condensador de placas paralelas: C = ε₀ · A / d',
    conectado: 'Conectado a la fuente, el voltaje no cambia; aislado, no cambia la carga',
  };

  const TIPOS_POR_IDEA = {
    'electrizacion': ['electrones', 'contacto'],
    'coulomb': ['fuerza', 'proporcion'],
    'campo': ['campoPunto', 'dosFuentes'],
    'campo-potencial': ['potencialDos', 'trabajo'],
    'serie-paralelo': ['serieEq', 'voltajeSerie'],
    'energia-condensador': ['energia', 'cambio'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'electrones', 'papel-2': 'fuerza', 'papel-3': 'campoPunto', 'papel-4': 'potencialDos', 'papel-5': 'serieEq',
    'papel-6': 'energia', 'papel-7': 'contacto', 'papel-8': 'dosFuentes', 'papel-9': 'voltajeSerie', 'papel-10': 'cambio' };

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
      const t0 = (x.fmt || o.fmt)(x.valor), visto = Math.abs(+t0.replace(/\s/g, '').replace(/[−+]/, '').match(/\d+(?:,\d+)?/)[0].replace(',', '.'));
      const t = Math.abs(visto - Math.abs(x.valor)) <= 1e-9 * Math.max(1, Math.abs(x.valor)) ? t0 : `unos ${t0}`;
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

  // ======================= 1: carga y electrización =======================
  const COSAS = ['Un peine de plástico', 'Una regla de plástico', 'Un tubo de PVC', 'Una bolsa de plástico'];
  function electrones(rng) {
    const n = rng.elegir([2, 3, 4, 5, 6, 7, 8]), q = 1.6 * n, cosa = rng.elegir(COSAS), fm = x => `${f(x)} × 10¹⁰ electrones`;
    return {
      enunciado: [`${cosa} se frota y queda con una carga de `, v('q', `−${f(q)} nC`), '.'],
      pregunta: ['¿Cuántos electrones ganó?'], datos: [D.cuant, D.e, D.nC], correcta: n, fmt: fm, unidad: '× 10¹⁰ electrones',
      errores: [
        e('EL-MULT', q * 1.6, x => `Pasar la carga a coulombs está bien, pero se divide entre 1,6 × 10⁻¹⁹, no se multiplica por 1,6. Así sale ${x}.`),
        e('EL-INV', 1.6 / q, x => `Usar la carga del electrón está bien, pero va abajo: la carga del cuerpo entre la del electrón. Al revés sale ${x}.`),
        e('EL-EXP', 10 * n, x => `Dividir ${f(q)} entre 1,6 está bien, pero 10⁻⁹ entre 10⁻¹⁹ es 10¹⁰, no 10¹¹. Con un cero de más sale ${x}.`),
      ],
      solucion: [[v('q', `${f(q)} nC = ${f(q)} × 10⁻⁹ C`), ', sin contar el signo.'], [`n = ${f(q)} × 10⁻⁹ / 1,6 × 10⁻¹⁹ = ${f(n)} × 10¹⁰ electrones.`]],
      _datos: { q },
    };
  }
  function contacto(rng) {
    const [a, b] = rng.elegir([[18, -4], [-12, 2], [22, -6], [-18, 8], [6, -16], [24, -10], [-20, 6]]), bien = (a + b) / 2;
    return {
      enunciado: ['Dos esferas metálicas iguales, sobre soportes de plástico, tienen ', v('q', sg(a, 'nC')), ' y ', v('q', sg(b, 'nC')), '. Se tocan y se separan.'],
      pregunta: ['¿Con qué carga queda cada una?'], datos: [D.mitad, D.conserva], correcta: bien, fmt: x => sg(x, 'nC'), unidad: 'nC',
      errores: [
        e('EL-SUMA', a + b, x => `Sumar las cargas con su signo está bien, pero ${x} es el total: falta repartirlo entre las dos.`),
        e('EL-SIGNO', (Math.abs(a) + Math.abs(b)) / 2, x => `Repartir entre dos está bien, pero las cargas se suman con su signo. Sin los signos sale ${x}.`),
        e('EL-UNA', a / 2, x => `Repartir por mitades está bien, pero se reparte la suma de las dos, no solo la primera. Con una sola sale ${x}.`),
      ],
      solucion: [[`Total: ${par(a)} + ${par(b)} = ${f(a + b)} nC.`], ['Cada una: ', v('q', `${f(a + b)} / 2 = ${sg(bien, 'nC')}`), '.']],
      _datos: { a, b },
    };
  }

  // ======================= 2: la ley de Coulomb =======================
  function fuerza(rng) {
    const [a, b, r] = rng.elegir([[2, 3, 3], [4, 6, 6], [5, 6, 3], [3, 8, 6], [6, 6, 9], [2, 6, 6], [4, 4, 3], [5, 4, 6]]), bien = 90 * a * b / (r * r);
    if (!exacto(bien, 1)) return null;
    return {
      enunciado: ['Dos esferitas con ', v('q', `+${f(a)} nC`), ' y ', v('q', `+${f(b)} nC`), ' están a ', v('r', `${f(r)} cm`), ' una de otra.'],
      pregunta: ['¿Con qué fuerza se repelen, en micronewtons?'], datos: [D.coulomb, D.k, D.nC, D.cm], correcta: bien, fmt: u('μN', 3), unidad: 'μN',
      errores: [
        e('EL-R2', bien * r / 100, x => `Multiplicar las cargas está bien, pero la distancia va al cuadrado. Sin elevarla sale ${x}.`),
        e('EL-SUMA-Q', 90 * (a + b) / (r * r), x => `Elevar la distancia al cuadrado está bien, pero las cargas se multiplican, no se suman. Sumándolas sale ${x}.`),
        e('EL-UNID', bien / 1e4, x => `La fórmula está bien, pero la distancia va en metros: ${f(r)} cm son ${f(r / 100)} m. Con centímetros sale ${x}.`),
      ],
      solucion: [['En coulombs y metros: ', v('F', `F = 9 × 10⁹ · ${f(a)} × 10⁻⁹ · ${f(b)} × 10⁻⁹ / ${f(r / 100)}²`), '.'], [v('F', `F = ${f(bien, 3)} μN`), ' sobre cada esferita.']],
      _datos: { a, b, r },
    };
  }
  function proporcion(rng) {
    const F0 = rng.elegir([16, 24, 48, 54, 96, 108]), kq = rng.elegir([2, 3]), kr = rng.elegir([2, 3, 0.5]), bien = F0 * kq / (kr * kr);
    if (!exacto(bien, 1)) return null;
    const dq = kq === 2 ? 'se duplica' : 'se triplica', dr = kr === 2 ? 'al doble' : kr === 3 ? 'al triple' : 'a la mitad';
    return {
      enunciado: ['Dos cargas se repelen con ', v('F', `${f(F0)} μN`), `. Una de las cargas ${dq} y la distancia entre ellas pasa ${dr}.`],
      pregunta: ['¿Con qué fuerza se repelen ahora?'], datos: [D.coulomb], correcta: bien, fmt: u('μN', 2), unidad: 'μN',
      errores: [
        e('EL-R2', F0 * kq / kr, x => `Multiplicar por el cambio de la carga está bien, pero la distancia cuenta al cuadrado. Sin el cuadrado sale ${x}.`),
        e('EL-DIRECTA', F0 * kq * kr * kr, x => `Usar el cuadrado de la distancia está bien, pero va abajo: más lejos, menos fuerza. Al revés sale ${x}.`),
        e('EL-NO-DIST', F0 * kq, x => `El cambio de la carga está bien, pero la distancia también cambió. Sin contarla sale ${x}.`),
        e('EL-SOLO-DIST', F0 / (kr * kr), x => `El cambio por la distancia está bien, pero una carga también cambió. Sin contarla sale ${x}.`),
      ],
      solucion: [[`La carga multiplica la fuerza por ${f(kq)}; la distancia la ${kr > 1 ? `divide entre ${f(kr * kr)}` : `multiplica por ${f(1 / (kr * kr))}`}.`], [v('F', `F = ${f(bien)} μN`), '.']],
      _datos: { F0, kq, kr },
    };
  }

  // ======================= 3: el campo eléctrico =======================
  function campoPunto(rng) {
    const [Q, r] = rng.elegir([[2, 6], [6, 3], [8, 12], [5, 6], [3, 9], [7, 3], [4, 12], [9, 6]]), bien = 90 * Q / (r * r);
    if (!exacto(bien, 3)) return null;
    return {
      enunciado: ['Una esfera pequeña tiene una carga de ', v('q', `+${f(Q)} nC`), '. Un punto está a ', v('r', `${f(r)} cm`), ' de su centro.'],
      pregunta: ['¿Cuánto vale el campo eléctrico en ese punto, en kN/C?'], datos: [D.campo, D.k, D.nC, D.kNC], correcta: bien, fmt: u('kN/C', 3), unidad: 'kN/C',
      errores: [
        e('EL-R2', bien * r / 100, x => `Usar la carga de la esfera está bien, pero la distancia va al cuadrado. Sin elevarla sale ${x}.`),
        e('EL-DOBLE', 90 * Q / (2 * r), x => `Usar la carga de la esfera está bien, pero elevar al cuadrado no es multiplicar por 2. Con 2 · r sale ${x}.`),
        e('EL-R2V', 900 * Q / r, x => `Esa cuenta, sin el cuadrado, da el potencial en voltios: ${f(900 * Q / r)} V. El campo es otra magnitud: ${x} no es.`),
      ],
      solucion: [[`E = 9 × 10⁹ · ${f(Q)} × 10⁻⁹ / ${f(r / 100)}² = ${f(bien * 1000)} N/C.`], [`Son ${f(bien, 3)} kN/C, alejándose de la esfera.`]],
      _datos: { Q, r },
    };
  }
  function dosFuentes(rng) {
    const a = rng.elegir([2, 4, 6, 8]), b = rng.elegir([2, 4, 6, 8]) * rng.elegir([1, -1]), x = rng.elegir([3, 6]), y = rng.elegir([3, 6]);
    const E1 = 90 * a / (x * x), E2 = 90 * Math.abs(b) / (y * y), bien = b > 0 ? Math.abs(E1 - E2) : E1 + E2;
    if (a === 4 && Math.abs(b) === 4 && x === 6 && y === 6) return null;   // el caso de «Mira» de la idea 3
    return {
      enunciado: ['Una carga de ', v('q', `+${f(a)} nC`), ' y otra de ', v('q', sg(b, 'nC')), ' están a ', v('r', `${f(x + y)} cm`), '. El punto P está entre ellas, a ', v('r', `${f(x)} cm`), ' de la primera.'],
      pregunta: ['¿Cuánto vale el campo eléctrico en P, en kN/C?'], datos: [D.campo, D.k, D.sentido, D.campos, D.nC, D.kNC], correcta: bien, fmt: u('kN/C', 2), unidad: 'kN/C',
      errores: [
        e('ESC', b > 0 ? E1 + E2 : Math.abs(E1 - E2), z => `Los dos campos están bien calculados, pero en P ${b > 0 ? 'van en contra y se restan' : 'apuntan para el mismo lado y se suman'}. Con la otra operación sale ${z}.`),
        e('EL-UNA', E1, z => `El campo de la primera carga está bien: ${z}. Pero la segunda también pone el suyo en P.`),
        e('EL-R2', b > 0 ? Math.abs(E1 * x - E2 * y) / 100 : (E1 * x + E2 * y) / 100, z => `Ver hacia dónde apunta cada campo está bien, pero las distancias van al cuadrado. Sin elevarlas sale ${z}.`),
        e('EL-UNA', E2, z => `El campo de la segunda carga está bien: ${z}. Pero la primera también pone el suyo en P.`),
      ],
      solucion: [[`Campos en P: ${f(E1)} kN/C y ${f(E2)} kN/C.`], [b > 0 ? `Van en contra: ${f(Math.max(E1, E2))} − ${f(Math.min(E1, E2))} = ${f(bien)} kN/C.` : `Los dos apuntan hacia la negativa: ${f(E1)} + ${f(E2)} = ${f(bien)} kN/C.`]],
      _datos: { a, b, x, y },
    };
  }

  // ======================= 4: el potencial =======================
  function potencialDos(rng) {
    const a = rng.elegir([2, 3, 4, 5, 6]), b = -rng.elegir([1, 2, 3, 4]), x = rng.elegir([3, 6, 9]), y = rng.elegir([3, 6, 9]);
    const V1 = 900 * a / x, V2 = 900 * b / y, bien = V1 + V2;
    if (!exacto(bien, 0) || !exacto(90000 * (a / (x * x) + b / (y * y)), 0)) return null;
    return {
      enunciado: ['Un punto está a ', v('r', `${f(x)} cm`), ' de una carga de ', v('q', `+${f(a)} nC`), ' y a ', v('r', `${f(y)} cm`), ' de otra de ', v('q', sg(b, 'nC')), '.'],
      pregunta: ['¿Cuánto vale el potencial eléctrico en ese punto?'], datos: [D.pot, D.k, D.suma, D.nC, D.m], correcta: bien, fmt: u('V', 0), unidad: 'V',
      errores: [
        e('EL-VSIGNO', V1 - V2, z => `Calcular el potencial de cada carga está bien, pero el de la negativa es negativo y resta. Sin su signo sale ${z}.`),
        e('EL-R2V', 90000 * (a / (x * x) + b / (y * y)), z => `Sumar con signos está bien, pero en el potencial la distancia va sin cuadrado. Con cuadrado sale ${z}.`),
        e('EL-UNA', V1, z => `El potencial de la primera carga está bien: ${z}. Pero la segunda también pone el suyo.`),
      ],
      solucion: [[`De la positiva: 9 × 10⁹ · ${f(a)} × 10⁻⁹ / ${f(x / 100)} = ${f(V1)} V. De la negativa: ${f(V2)} V.`], [v('V', `V = ${f(V1)} + (${f(V2)}) = ${f(bien)} V`), '.']],
      _datos: { a, b, x, y },
    };
  }
  function trabajo(rng) {
    const q = rng.elegir([2, 3, 4, 6, -2, -3, -4, -6]), Va = rng.elegir([150, 250, 450, 700, 850]), Vb = rng.elegir([50, 350, 550, 750]), bien = q * (Va - Vb);
    return {
      enunciado: ['Una carga de ', v('q', sg(q, 'nC')), ' pasa de un punto A, a ', v('V', `${f(Va)} V`), ', a un punto B, a ', v('V', `${f(Vb)} V`), '.'],
      pregunta: ['¿Qué trabajo hace el campo sobre ella, en nanojoules?'], datos: [D.trabajo, D.nJ], correcta: bien, fmt: x => sg(x, 'nJ'), unidad: 'nJ',
      errores: [
        e('ENE', -bien, z => `Multiplicar la carga por la diferencia está bien, pero va el potencial de A menos el de B, y la carga con su signo. Con un signo cambiado sale ${z}.`),
        e('EL-SUMA-V', q * (Va + Vb), z => `Usar la carga con su signo está bien, pero cuenta la diferencia de potenciales, no su suma. Sumándolos sale ${z}.`),
        e('EL-SOLO-A', q * Va, z => `Eso es la energía potencial en A: ${z}. El trabajo es lo que cambia entre A y B: falta restar la de B.`),
      ],
      solucion: [[`W = ${par(q)} · (${f(Va)} − ${f(Vb)}), con la carga en nC.`], [`W = ${sg(bien, 'nJ')}.`]],
      _datos: { q, Va, Vb },
    };
  }

  // ======================= 5: condensadores en serie y en paralelo =======================
  const cs = (a, b) => a * b / (a + b);
  function serieEq(rng) {
    const [a, b] = rng.elegir([[4, 12], [6, 12], [10, 15], [20, 30], [6, 30], [12, 24], [5, 20], [10, 40]]), bien = cs(a, b);
    return {
      enunciado: [`Un condensador de ${f(a)} μF y uno de ${f(b)} μF se conectan en serie.`],
      pregunta: ['¿Cuál es la capacidad equivalente?'], datos: [D.serie, D.paralelo], correcta: bien, fmt: u('μF', 2), unidad: 'μF',
      errores: [
        e('EL-PARALELO', a + b, x => `Juntar las dos capacidades está bien, pero sumarlas es para el paralelo. Sumando sale ${x}.`),
        e('EL-INVERSA', 1 / a + 1 / b, x => `Sumar las inversas está bien, pero falta invertir el resultado. Sin invertir sale ${x}.`),
        e('EL-PROM', (a + b) / 2, x => `Es cierto que la equivalente depende de las dos, pero no es su promedio: en serie queda menor que la menor. El promedio da ${x}.`),
      ],
      solucion: [[`1 / C_eq = 1/${f(a)} + 1/${f(b)} = ${f(a + b)}/${f(a * b)}.`], [`C_eq = ${f(a * b)}/${f(a + b)} = ${f(bien)} μF.`]],
      _datos: { a, b },
    };
  }
  function voltajeSerie(rng) {
    const [a, b, V] = rng.elegir([[3, 9, 24], [5, 15, 60], [8, 24, 16], [6, 30, 36], [12, 36, 20], [10, 30, 48], [4, 20, 30], [15, 30, 90]]), Q = cs(a, b) * V, bien = Q / a;
    return {
      enunciado: [`Un condensador de ${f(a)} μF y uno de ${f(b)} μF, sin carga, se conectan en serie a una fuente de `, v('V', `${f(V)} V`), '.'],
      pregunta: [`¿Qué voltaje queda en el de ${f(a)} μF?`], datos: [D.cap, D.serie], correcta: bien, fmt: u('V', 2), unidad: 'V',
      errores: [
        e('EL-CV', Q / b, x => `La carga común está bien, pero ${x} es el voltaje del otro: con la misma carga, el de menos capacidad tiene más voltaje.`),
        e('EL-REPARTO', V / 2, x => `Es cierto que los dos voltajes suman ${f(V)} V, pero se reparten por igual, ${x} cada uno, solo si los condensadores son iguales.`),
        e('EL-PARALELO', V, x => `Es cierto que la fuente da ${x}, pero cada uno tendría todo ese voltaje solo en paralelo; en serie se reparte.`),
      ],
      solucion: [[`C_eq = ${f(cs(a, b))} μF; carga de cada uno: ${f(cs(a, b))} · ${f(V)} = `, v('q', `${f(Q)} μC`), '.'], [v('V', `ΔV = ${f(Q)} / ${f(a)} = ${f(bien)} V`), '.']],
      _datos: { a, b, V },
    };
  }

  // ======================= 6: energía de un condensador =======================
  function energia(rng) {
    const C = rng.elegir([2, 3, 5, 6, 8, 20, 50]), V = rng.elegir([4, 9, 12, 24, 40, 100]), bien = 0.5 * C * V * V;
    return {
      enunciado: [`Un condensador de ${f(C)} μF está cargado a `, v('V', `${f(V)} V`), '.'],
      pregunta: ['¿Cuánta energía guarda, en microjoules?'], datos: [D.uC, D.muJ], correcta: bien, fmt: u('μJ', 1), unidad: 'μJ',
      errores: [
        e('EL-SIN-MEDIO', C * V * V, x => `Elevar el voltaje al cuadrado está bien, pero falta el un medio. Sin él sale ${x}.`),
        e('EL-SIN-CUAD', 0.5 * C * V, x => `El un medio está bien, pero el voltaje va al cuadrado. Sin elevarlo sale ${x}.`),
        e('EL-QU', C * V, x => `Multiplicar la capacidad por el voltaje da la carga, no la energía. Esa cuenta da ${x}.`),
      ],
      solucion: [[`U = ½ · ${f(C)} · ${f(V)}².`], [`U = ${f(bien, 1)} μJ.`]],
      _datos: { C, V },
    };
  }
  function cambio(rng) {
    const U0 = rng.elegir([12, 24, 36, 48, 72, 180]), k = rng.elegir([2, 3, 0.5]), ais = rng.elegir([true, false]);
    const bien = ais ? U0 * k : U0 / k, dice = k === 2 ? 'al doble' : k === 3 ? 'al triple' : 'a la mitad';
    return {
      enunciado: [`Un condensador de placas paralelas guarda ${f(U0)} μJ. ${ais ? 'Se desconecta de la fuente y después' : 'Sin desconectarlo de la fuente,'} la separación de sus placas pasa `, v('r', dice), '.'],
      pregunta: ['¿Cuánta energía guarda ahora?'], datos: [D.plano, D.uC, D.conectado], correcta: bien, fmt: u('μJ', 2), unidad: 'μJ',
      errores: [
        e(ais ? 'FIJ' : 'EL-CON', ais ? U0 / k : U0 * k, x => `Ver que la capacidad cambia está bien, pero ${x} es lo que pasaría ${ais ? 'conectado a la fuente; aislado se mantiene la carga' : 'aislado; conectado se mantiene el voltaje'}.`),
        e('EL-NADA', U0, x => `Es cierto que nadie tocó ${ais ? 'la carga' : 'el voltaje'}, pero la capacidad cambió con la separación, y la energía con ella: no se queda en ${x}.`),
        e('EL-CUAD', ais ? U0 * k * k : U0 / (k * k), x => `El sentido del cambio está bien, pero la capacidad cambia con la separación, no con su cuadrado. Con el cuadrado sale ${x}.`),
      ],
      solucion: [[`La capacidad se ${k > 1 ? `divide entre ${f(k)}` : 'duplica'}. ${ais ? 'Aislado, la carga se queda: U = Q² / (2 · C)' : 'Conectado, el voltaje se queda: U = ½ · C · ΔV²'}.`], [`U = ${f(bien)} μJ.`]],
      _datos: { U0, k, ais },
    };
  }

  const CONSTRUIR = { electrones, contacto, fuerza, proporcion, campoPunto, dosFuentes, potencialDos, trabajo, serieEq, voltajeSerie, energia, cambio };

  return { id: ID, titulo: 'Electrostática', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
