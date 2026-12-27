/*
 * Teoría de «Estequiometría» (quimica.estequiometria). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/reacciones-y-balance.js. Compañera: Bruna (castora).
 *
 * Etapa 10 del plan de calidad (1 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md). Propuesta:
 * docs/etapa10/propuesta-quimica.md. Tercera unidad de la rama «Cálculos químicos». Seis ideas, en este orden y con estos
 * id: 1 «La ecuación cuenta moles» (`razon-molar`, nueva), 2 «De gramos a gramos, por moles» (`via-de-los-moles`,
 * conserva su Predice), 3 «El reactivo que se acaba primero» (`reactivo-limitante`, otra Predice), 4 «Lo que se forma y
 * lo que sobra» (`exceso`, nueva), 5 «Pureza y rendimiento» (`pureza-rendimiento`, conserva su Predice) y 6 «Equivalente
 * y masa equivalente» (`masa-equivalente`, conserva su Predice).
 *
 * Regla 1: los coeficientes salen del motor de balance (plantillas/balance-reacciones/motor.js) y las masas molares del
 * motor de Mol y composición (plantillas/mol-composicion/motor.js); los moles, las masas, los sobrantes y los porcentajes,
 * de las cuentas de este archivo. Nada se escribe a mano si sale de una cuenta. Cuentas rehechas aparte, por otro camino,
 * con fracciones exactas (scratchpad e10/quimica/verif/).
 * Auditoría conceptual del 30 nov (docs/investigacion/encargo-3/A-quimica.md, ficha Q05): la masa teórica se calcula con
 * la parte pura y se multiplica SOLO por el rendimiento; la pureza nunca entra dos veces. La prueba de la unidad lo exige.
 *
 * Tabla de letras (propuesta §7, también en `letras`): n moles, m masa, M masa molar, coef coeficiente (no ν: se confundía con V), V volumen de un gas,
 * P y T presión y temperatura (solo «a igual P y T»), θ lo que intercambia una unidad (idea 6), M_eq masa equivalente,
 * #eq número de equivalentes; A y B la sustancia dato y la buscada en las fórmulas generales.
 * Mapa de colores (propuesta §8, el mismo de Mol y composición): m naranja (c-o), M y M_eq turquesa (c-i), n y #eq
 * violeta (c-f), pureza y rendimiento carmín (c-h), V verde (c-d, solo en la idea 1 y nunca junto a una masa); coef, θ,
 * fórmulas y nombres en tinta. Las partículas van con la paleta de elementos (nucleo/elementos.js) y nunca junto a un
 * color de variable. La prueba de la unidad lo revisa.
 * Objetos de la primera pantalla (quim-estequio, de prueba): la electrólisis del agua (1), la cinta de magnesio que arde
 * (2), el cohete con sus dos tanques (3), el tubo con hierro y azufre (4), el saco de caliza (5) y el frasco de antiácido (6).
 * Errores: estequiometria-ideas-erroneas.md (ES4, ES8, ES9, ES14, ES15, ES19, ES20, ES21, ES22, ES25 de la mesa del 1 dic;
 * BQ16 del encargo 3 en la Predice de la idea 3) y SO15 (gases-soluciones); los QM- son hipótesis.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, §4.3 (estequiometría de reacción), §4.4 (rendimiento) y §4.5
 * (análisis cuantitativo); IUPAC Gold Book (equivalent entity).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/balance-reacciones/motor.js'), require('../../../plantillas/mol-composicion/motor.js'),
    require('../../../nucleo/quimica3d.js'))
    : fabrica(root.Kit, root.MotorBalance, root.MotorMol, root.Quimica3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MB, MM, Q3) {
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
  const leido = t => Number(String(t).replace(/\s/g, '').replace(',', '.'));
  const ig = (exacto, d = 2) => (Math.abs(exacto - leido(f(exacto, d))) < 1e-9 ? ' = ' : ' ≈ ');
  // «=» si la cuenta hecha con los números que se ven da el resultado escrito (media unidad de su última cifra); si no, «≈».
  const decs = t => { const m = String(t).match(/,(\d+)/); return m ? m[1].length : 0; };
  const igv = (izq, der, d = 2) => { const t = f(der, d); return Math.abs(izq - leido(t)) <= 0.5 * 10 ** -decs(t) + 1e-9 ? ' = ' : ' ≈ '; };
  const v = x => leido(f(x));   // el número como se ve

  // ---------- Colores (un color fijo por magnitud, el mismo de Mol y composición) ----------
  const Ms = t => ({ v: 'c-o', t: String(t), m: 'masa' }), Mm = t => ({ v: 'c-i', t: String(t), m: 'masa molar' });
  const Mo = t => ({ v: 'c-f', t: String(t), m: 'moles' }), Pc = t => ({ v: 'c-h', t: String(t), m: 'porcentaje' });
  const Vv = t => ({ v: 'c-d', t: String(t), m: 'volumen' });
  const m_ = Ms('m'), M_ = Mm('M'), n_ = Mo('n'), V_ = Vv('V');
  const NU = 'coef';   // el coeficiente: «coef», no ν, que se confunde con la V del volumen (lector en frío, 1 dic)
  const sb = (x, s) => ({ sub: [x, s] });
  const gr = x => Ms(`${f(x)} g`), mo = x => Mo(`${f(x)} mol`), gm = x => Mm(`${f(x)} g/mol`), pc = x => Pc(`${f(x)} %`);

  // ---------- Fórmulas y ecuaciones (del motor al libro) ----------
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  const masaM = fo => MM.masaMolar(fo).valor;
  // Una ecuación del motor («N2 + H2 -> NH3»): sus especies con el coeficiente balanceado y el texto del libro, con espacio
  // duro entre coeficiente y fórmula y la flecha pegada a lo que sigue.
  function R(ec) {
    const e = MB.ecuacion(ec), cs = MB.balancear(ec).coefs, nR = e.reactivos.length;
    const esp = [...e.reactivos, ...e.productos].map((t, k) => ({ f: t.f, b: bonita(t.f), c: cs[k], reactivo: k < nR, M: masaM(t.f) }));
    const pieza = s => `${s.c === 1 ? '' : `${s.c} `}${s.b}`;
    const txt = `${esp.filter(s => s.reactivo).map(pieza).join(' + ')} → ${esp.filter(s => !s.reactivo).map(pieza).join(' + ')}`;
    const de = fo => esp.find(s => s.f === fo);
    return { esp, txt, de };
  }
  const D_BAL = 'La ecuación está balanceada';
  const D_NM = 'n = m / M (moles = masa entre masa molar)';
  const D_RAZ = ['Razón molar: ', { sub: ['n', 'B'] }, ' = ', { sub: ['n', 'A'] }, ' · ', { sub: ['coef', 'B'] }, ' / ', { sub: ['coef', 'A'] }, ' (A: lo que te dan; B: lo que buscas; coef: su coeficiente)'];
  const D_AVO = 'A igual P y T, volúmenes iguales de gases tienen el mismo número de moléculas';
  const D_NA = '1 mol = 6,02 × 10²³ entidades (número de Avogadro)';
  const D_VECES = 'Veces que alcanza un reactivo para la ecuación = n / coeficiente';
  const D_SOBRA = 'Lo que sobra = lo que había − lo que reaccionó';
  const D_PUR = 'masa pura = masa de la muestra × pureza / 100';
  const D_REN = 'masa real = masa teórica × rendimiento / 100';
  const D_RENP = 'rendimiento = masa real / masa teórica × 100 %';
  const D_MEQ = [{ sub: ['M', 'eq'] }, ' = M / θ (masa equivalente)'];
  const D_TH = 'θ: los H⁺, OH⁻, cargas o e⁻ que intercambia una unidad de la sustancia';
  const D_NEQ = ['#eq = m / ', { sub: ['M', 'eq'] }, ' (número de equivalentes)'];
  const D_LEY = 'En una reacción, #eq de un reactivo = #eq del otro';
  // Las masas molares de un ejercicio, sin «=» (como en Mol y composición: «N₂ 28; H₂ 2»).
  const dMasas = (...fs) => `Masas molares (g/mol): ${fs.map(x => `${bonita(x)} ${f(masaM(x))}`).join('; ')}`;
  // Las alternativas de un ejemplo de nivel 3: la correcta en la letra pedida y las otras en orden; el resuelto nombra
  // cada incorrecta por su letra y dice qué error la produce.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmt) {
    const k = LETRAS.indexOf(L), lista = malas.slice(0, 4).map(x => ({ t: fmt(x.v), por: x.por }));
    lista.splice(k, 0, { t: fmt(bien), bien: true });
    const vistos = new Set(lista.map(x => x.t));
    if (vistos.size !== 5) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => { expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`); });
    expl.push('.');
    // La respuesta lleva el color de su magnitud: gramos naranja, moles y equivalentes violeta, litros verde, % carmín.
    const t = fmt(bien), col = / g$/.test(t) ? 'c-o' : / (mol|eq)$/.test(t) ? 'c-f' : / L$/.test(t) ? 'c-d' : / %$/.test(t) ? 'c-h' : null;
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', col ? { v: col, t, m: { 'c-o': 'masa', 'c-f': 'moles', 'c-d': 'volumen', 'c-h': 'porcentaje' }[col] } : t] };
  }
  // Opciones de «Ahora tú»: la correcta y los distractores con el valor que produce su error (sin repetir texto).
  function opciones(bien, malas, fmt) {
    const ops = [{ id: 'c', texto: fmt(bien), correcta: true }], vistos = new Set([fmt(bien)]);
    for (const d of malas) {
      if (!Number.isFinite(d.v) || d.v <= 0) continue;
      const t = fmt(d.v);
      if (vistos.has(t)) continue;
      vistos.add(t); ops.push({ id: d.id, texto: t, error: d.error, siFuera: d.siFuera });
      if (ops.length === 4) break;
    }
    return ops;
  }
  const fG = x => `${f(x)} g`, fMol = x => `${f(x)} mol`, fL = x => `${f(x)} L`;

  // ---------- Lupa con la paleta de elementos (partículas, nunca colores de variable) ----------
  const AT = { H: { el: 'H', estilo: 'hueco', r: 4 }, O: { el: 'O', estilo: 'lleno', r: 6 }, N: { el: 'N', estilo: 'punto', r: 6 } };
  const ESP = {
    H2: [['H', -4, 0], ['H', 4, 0]], O2: [['O', -5, 0], ['O', 5, 0]], N2: [['N', -5, 0], ['N', 5, 0]],
    H2O: [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]], NH3: [['N', 0, -1], ['H', -7, 4], ['H', 7, 4], ['H', 0, 8]],
  };
  // La cuenta va de a dos por renglón; con NH₃ (cuatro bolitas), de a una: «NH₃: 4» pisaba a «N₂: 1» (lector en frío, 1 dic).
  const anchas = cajas => cajas.some(c => (c.cuenta || []).some(q => q.e === 'NH3'));
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: AT, especies: ESP, alto: 150, separacion: 22, flechas: cajas.length > 1, cuentaPorFila: anchas(cajas) ? 1 : 2, cajas }, extra), estado: {} });
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-estequio', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  // Cadena de una columna; `titulo` va arriba (la ecuación balanceada que usa la cadena).
  const cadena = (nodos, extra = {}, titulo) => ({ pieza: 'quim-cadena', datos: Object.assign({ columnas: [Object.assign({ nodos }, titulo ? { titulo } : {})] }, extra), estado: {} });

  // =====================================================================================================================
  // ---------- Idea 1 (nueva): la ecuación cuenta moles ----------
  // Objeto: la electrólisis del agua (quim-estequio). Juego: lupa de 2 H₂O → 2 H₂ + O₂, cada bolita es 1 mol.
  // Cambia: cuánta agua se descompone · Permanece: la ecuación · Debe verse: que el H₂ siempre es el doble del O₂ y
  // que los moles de antes y de después no suman lo mismo. Errores: ES8 (los coeficientes son las cantidades presentes),
  // ES14 (los moles se conservan), QM-RAZON-INV (razón al revés, hipótesis).
  const AGUA = R('H2O -> H2 + O2');
  const agua = k => lupa([
    { titulo: `${k} mol de H₂O`, forma: 'caja', particulas: [{ e: 'H2O', n: k }], cuenta: [{ e: 'H2O', texto: `H₂O: ${k}` }] },
    { titulo: 'Gases que salen', forma: 'caja', particulas: [{ e: 'H2', n: k }, { e: 'O2', n: k / 2 }], cuenta: [{ e: 'H2', texto: `H₂: ${k}` }, { e: 'O2', texto: `O₂: ${k / 2}` }] },
  ], { alt: `Lupa (un modelo): ${k} moléculas de agua, una por mol, se descomponen en ${k} de hidrógeno y ${k / 2} de oxígeno.` });
  const OST = R('NH3 + O2 -> NO + H2O');   // 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O
  const P1 = { nNH3: 8 };
  // La figura de Predice y de Mira: la ecuación balanceada, con los coeficientes que se usan en violeta (son moles), y una
  // tabla «en la ecuación | en el reactor» (vista inventario de quim-reaccion, la pieza de Reacciones y balance).
  const ecOst = usa => OST.esp.flatMap((e, k) => [k === 0 ? '' : k === OST.esp.filter(x => x.reactivo).length ? ' → ' : ' + ', usa.includes(e.f) ? Mo(e.c) : String(e.c), `\u00a0${e.b}`]).filter(x => x !== '');
  const invOst = (filas, alt) => ({ pieza: 'quim-reaccion', datos: { vista: 'inventario', ecuacion: ecOst(['NH3', 'H2O']), cabeza: ['ecuación', 'reactor'], filas, alt }, estado: {} });
  P1.nH2O = P1.nNH3 * OST.de('H2O').c / OST.de('NH3').c;
  // Ejemplos de la idea 1. Revisado aparte (verif/ejemplos.py): cada razón molar se rehace con fracciones exactas.
  // Letras correctas de nivel 3: A, C, E, B, D.
  function molmol(ec, dato, cant, busca, und = 'mol') {
    const r = R(ec), a = r.de(dato), b = r.de(busca), x = cant * b.c / a.c;
    return { r, a, b, x, und };
  }
  const uM = (x, und) => (und === 'L' ? Vv(`${f(x)} L`) : und === 'moléculas' ? Mo(`${f(x)} moléculas`) : mo(x));
  function ejMolmol(nivel, titulo, ec, dato, cant, busca, und, contexto) {
    const c = molmol(ec, dato, cant, busca, und), datos = [D_BAL, D_RAZ];
    if (und === 'L') datos.push(D_AVO);
    return { nivel, titulo, enunciado: `${contexto ? `${contexto} ` : ''}En ${c.r.txt}, ¿${und === 'moléculas' ? 'cuántas' : 'cuántos'} ${und === 'L' ? 'litros' : und === 'moléculas' ? 'moléculas' : 'moles'} de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${f(cant)} ${und} de ${c.a.b}${und === 'L' ? ', medidos a igual P y T' : ''}?`, datos,
      solucion: [{ texto: `Por cada ${c.a.c} de ${c.a.b} la ecuación pone ${c.b.c} de ${c.b.b}: se multiplica por ${c.b.c}/${c.a.c}.`, ecuacion: [`${f(cant)} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.x), uM(c.x, und)] }],
      respuesta: [uM(c.x, und)] };
  }
  const EJEMPLOS_RM = (() => {
    const E = [];
    E.push(ejMolmol(1, 'Moles de agua', 'H2 + O2 -> H2O', 'O2', 3, 'H2O', 'mol'));
    E.push(ejMolmol(1, 'El hierro del alto horno', 'Fe2O3 + CO -> Fe + CO2', 'Fe2O3', 5, 'Fe', 'mol'));
    E.push(ejMolmol(1, 'Oxígeno para el propano', 'C3H8 + O2 -> CO2 + H2O', 'C3H8', 2, 'O2', 'mol', 'El gas del balón es casi todo propano.'));
    E.push(ejMolmol(1, 'Litros de amoniaco', 'N2 + H2 -> NH3', 'H2', 6, 'NH3', 'L'));
    E.push(ejMolmol(1, 'Moléculas de CO₂', 'CH4 + O2 -> CO2 + H2O', 'O2', 10, 'CO2', 'moléculas'));
    E.push(ejMolmol(2, 'Óxido de aluminio', 'Al + O2 -> Al2O3', 'O2', 9, 'Al2O3', 'mol'));
    {
      const r = R('CO + O2 -> CO2'), antes = 4 + 2, despues = 4;
      E.push({ nivel: 2, titulo: 'Moles antes y después', enunciado: `En el escape de un auto, ${r.txt}. Si 4 mol de CO reaccionan con 2 mol de O₂, ¿cuántos moles de gas hay antes y cuántos después?`, datos: [D_BAL, D_RAZ],
        solucion: [{ texto: 'Antes hay 4 mol de CO y 2 de O₂. La ecuación pone 2 CO₂ por cada 2 CO, así que se forman 4 mol de CO₂.', ecuacion: ['4 + 2 = ', mo(antes), SEP, '4 · ', { frac: ['2', '2'] }, ' = ', mo(despues)] },
          { texto: 'Los moles no se conservan: se conservan los átomos y la masa.' }],
        respuesta: [mo(antes), ' antes y ', mo(despues), ' después'] });
    }
    {
      const c = molmol('C3H8 + O2 -> CO2 + H2O', 'C3H8', 2, 'O2'), d = molmol('C3H8 + O2 -> CO2 + H2O', 'C3H8', 2, 'CO2');
      E.push({ nivel: 2, titulo: 'Volúmenes en el quemador', enunciado: `En ${c.r.txt}, todo gas, se queman 2 L de propano. Medidos a igual P y T, ¿cuántos litros de O₂ se gastan y cuántos de CO₂ se forman?`, datos: [D_BAL, D_RAZ, D_AVO],
        solucion: [{ texto: 'A igual P y T, los litros siguen la razón de los coeficientes, como los moles.', ecuacion: ['2 · ', { frac: ['5', '1'] }, ' = ', Vv(`${f(c.x)} L`), SEP, '2 · ', { frac: ['3', '1'] }, ' = ', Vv(`${f(d.x)} L`)] }],
        respuesta: [Vv(`${f(c.x)} L`), ' de O₂ y ', Vv(`${f(d.x)} L`), ' de CO₂'] });
    }
    {
      const c = molmol('KClO3 -> KCl + O2', 'O2', 4.5, 'KClO3');
      E.push({ nivel: 2, titulo: 'Del producto al reactivo', enunciado: `Al calentar clorato de potasio, ${c.r.txt}. ¿Cuántos moles de KClO₃ hacen falta para obtener 4,5 mol de O₂?`, datos: [D_BAL, D_RAZ],
        solucion: [{ texto: 'Ahora el dato es el producto y lo que se busca es el reactivo: el coeficiente del KClO₃ va arriba.', ecuacion: ['4,5 · ', { frac: ['2', '3'] }, ' = ', mo(c.x)] }],
        respuesta: [mo(c.x)] });
    }
    {
      const nH = 2, c = molmol('H2 + O2 -> H2O', 'H2', nH, 'O2');
      E.push({ nivel: 2, titulo: 'De moléculas a moles', enunciado: 'En 2 H₂ + O₂ → 2 H₂O reaccionan 1,204 × 10²⁴ moléculas de H₂. ¿Cuántos moles de O₂ se gastan?', datos: [D_BAL, D_RAZ, D_NA],
        solucion: [{ texto: 'Primero las moléculas se pasan a moles; después, la razón molar.', ecuacion: [{ frac: ['1,204 × 10²⁴', '6,02 × 10²³'] }, ' = ', mo(nH), SEP, '2 · ', { frac: ['1', '2'] }, ' = ', mo(c.x)] }],
        respuesta: [mo(c.x)] });
    }
    // Nivel 3, con alternativas (letras A, C, E, B, D).
    {
      const c = molmol('NH3 + O2 -> NO + H2O', 'NO', 10, 'O2');
      const al = alternativas(c.x, [{ v: 10 * 4 / 5, por: 'usa la razón al revés, 4/5' }, { v: 10, por: 'da los mismos moles del NO' }, { v: 5, por: 'copia el coeficiente del O₂' }, { v: 10 * 6 / 4, por: 'usa el coeficiente del agua' }], 'A', fMol);
      E.push({ nivel: 3, titulo: 'Oxígeno para el ácido nítrico', enunciado: `En la fábrica de ácido nítrico, ${c.r.txt}. ¿Cuántos moles de O₂ hacen falta para formar 10 mol de NO?`, datos: [D_BAL, D_RAZ], alternativas: al.alternativas,
        solucion: [{ texto: 'Se busca el O₂ y el dato es el NO: el coeficiente del O₂ va arriba.', ecuacion: ['10 · ', { frac: ['5', '4'] }, ' = ', mo(c.x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = molmol('C4H10 + O2 -> CO2 + H2O', 'C4H10', 3, 'O2');
      const al = alternativas(c.x, [{ v: 39, por: 'multiplica por 13 y no divide entre 2' }, { v: 13, por: 'copia el coeficiente del O₂' }, { v: 3, por: 'da los mismos moles del butano' }, { v: 12, por: 'usa el coeficiente del CO₂' }], 'C', fMol);
      E.push({ nivel: 3, titulo: 'El butano del encendedor', enunciado: `El encendedor quema butano: ${c.r.txt}. ¿Cuántos moles de O₂ gastan 3 mol de butano?`, datos: [D_BAL, D_RAZ], alternativas: al.alternativas,
        solucion: [{ texto: 'La ecuación pone 13 O₂ por cada 2 C₄H₁₀.', ecuacion: ['3 · ', { frac: ['13', '2'] }, ' = ', mo(c.x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const r = R('N2 + H2 -> NH3'), vf = 20;
      const al = alternativas(vf, [{ v: 40, por: 'cree que el volumen total se conserva' }, { v: 2, por: 'copia el coeficiente del NH₃' }, { v: 60, por: 'suma los gases de antes y el producto' }, { v: 30, por: 'da el volumen de H₂' }], 'E', fL);
      E.push({ nivel: 3, titulo: 'El volumen que se encoge', enunciado: `${r.txt}, todo gas. 10 L de N₂ reaccionan con 30 L de H₂, sin que sobre nada, a igual P y T. ¿Qué volumen de gas queda?`, datos: [D_BAL, D_RAZ, D_AVO], alternativas: al.alternativas,
        solucion: [{ texto: 'Al final solo queda NH₃: 2 L por cada litro de N₂.', ecuacion: ['10 · ', { frac: ['2', '1'] }, ' = ', Vv('20 L')] }, { texto: 'Entraron 40 L de gas y salen 20 L: el volumen de gas, como los moles, puede cambiar.' }, al.explica], respuesta: [letra('E'), ', ', Vv('20 L')] });
    }
    {
      const r = R('SO2 + O2 -> SO3'), fin = 6;
      const al = alternativas(fin, [{ v: 9, por: 'cree que los moles se conservan' }, { v: 2, por: 'copia el coeficiente del SO₃' }, { v: 3, por: 'da los moles de O₂' }, { v: 12, por: 'multiplica 6 por 2' }], 'B', fMol);
      E.push({ nivel: 3, titulo: 'Moles al final', enunciado: `En una planta de ácido sulfúrico, ${r.txt}. Reaccionan 6 mol de SO₂ con 3 mol de O₂ y no sobra nada. ¿Cuántos moles de gas hay al final?`, datos: [D_BAL, D_RAZ], alternativas: al.alternativas,
        solucion: [{ texto: 'Por cada 2 SO₂ salen 2 SO₃: los 6 mol de SO₂ dan 6 mol de SO₃, y es lo único que queda al final.', ecuacion: ['6 · ', { frac: ['2', '2'] }, ' = ', mo(6)] },
          { texto: 'Antes había 6 + 3 = 9 mol de gas; después quedan 6. Los moles no se conservan.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const r = R('C3H8 + O2 -> CO2 + H2O');
      const ops = ['Los moles suben de 6 a 7 y los átomos se conservan', 'Los moles se conservan: 6 antes y 6 después', 'Hay 1 mol antes y 3 + 4 después', 'Los átomos aumentan porque hay más moles', 'Los moles bajan de 7 a 6'];
      const orden = [1, 2, 3, 0, 4];
      E.push({ nivel: 3, titulo: 'Qué se conserva', enunciado: `Se quema 1 mol de propano según ${r.txt}, sin que sobre nada. ¿Qué afirmación es correcta?`, datos: [D_BAL, 'Se conservan los átomos de cada elemento y la masa'], alternativas: orden.map(i => ops[i]),
        solucion: [{ texto: 'Antes hay 1 + 5 = 6 mol; después, 3 + 4 = 7 mol. Los átomos sí se conservan: 3 C, 8 H y 10 O a cada lado.' },
          { texto: ['La ', letra('A'), ' cree que los moles se conservan; la ', letra('B'), ' olvida el O₂ de los reactivos; la ', letra('C'), ' confunde moles con átomos, y la ', letra('E'), ' cambia el orden.'] }],
        respuesta: [letra('D')] });
    }
    return E;
  })();

  const razon = {
    id: 'razon-molar',
    titulo: 'La ecuación cuenta moles',
    pregunta: '¿Qué cuentan los coeficientes de una ecuación balanceada?',
    temas: ['Relaciones masa-masa, mol-mol y volumen-volumen'],
    pieza: 'quim-particulas',
    aprendizaje: 'Los coeficientes dan la proporción en moléculas y en moles, y entre gases a igual P y T, en volumen; los moles totales pueden cambiar.',
    actividad: 'Descomponer agua y comparar cuántos moles de cada gas salen.',
    lee: {
      tarjetas: [
        { titulo: 'Dos tubos con gas', texto: 'En el laboratorio, una corriente eléctrica descompone el agua en hidrógeno y oxígeno, que se juntan arriba de dos tubos llenos de agua. El gas empuja el agua hacia abajo: en el tubo del hidrógeno queda el doble de gas.',
          pieza: 'quim-estequio', dibujo: OBJ('electrolisis', 'La electrólisis del agua') },
        { titulo: 'La receta', texto: 'Una ecuación balanceada es como una receta. La de abajo dice que cada 2 moléculas de agua dan 2 de hidrógeno y 1 de oxígeno. Lo que hay en el frasco puede ser mucho más.', ecuacion: [AGUA.txt] },
        { titulo: 'Qué mirar', texto: 'En el juego, cada molécula dibujada, un grupito de bolitas pegadas, es 1 mol de esa sustancia. Cambia la cantidad de agua y compara los moles de H₂ con los de O₂, y los de antes con los de después.' },
      ],
    },
    ejemplos: EJEMPLOS_RM,
    juega: {
      consigna: 'En el aparato de electrólisis, la corriente descompone el agua según 2 H₂O → 2 H₂ + O₂. Elige cuántos moles de agua se descomponen.',
      mision: { texto: 'Descompón agua hasta tener 3 mol de O₂.', logrado: v => Math.round(v.k) === 6,
        bien: 'Listo: 6 mol de agua dan 6 de H₂ y 3 de O₂.' },
      voz: 'Compara los moles de H₂ con los de O₂.',
      leyenda: [{ s: 'H₂O', t: 'agua: un O y dos H' }, { s: 'H₂ y O₂', t: 'los dos gases que salen' }, { s: 'molécula', t: 'cada grupito de bolitas pegadas: 1 mol' }],
      controles: [{ id: 'k', etiqueta: 'agua', color: 'c-f', min: 2, max: 8, paso: 2, inicio: 2, unidad: 'mol', decimales: 0 }],
      dibujo: v => agua(Math.round(v.k)),
      lectura: v => { const k = Math.round(v.k); return [mo(k), ` de H₂O dan ${k} de H₂ y ${k / 2} de O₂`]; },
      minimo: 3,
    },
    predice: {
      pieza: 'quim-reaccion',
      pregunta: `En la fábrica de ácido nítrico, el amoniaco se quema así: ${OST.txt}. Si reaccionan ${P1.nNH3} mol de NH₃, ¿cuántos moles de H₂O se forman?`,
      datos: [D_BAL],
      voz: 'Piensa qué dice la ecuación y qué tienes tú.',
      opciones: [
        { id: 'c', texto: `${P1.nH2O} mol`, correcta: true },
        { id: 'seis', texto: '6 mol', error: 'ES8', siFuera: `Leíste bien el 6 del agua en la ecuación. Pero ese 6 va con 4 mol de NH₃; con ${P1.nNH3} mol, el doble, se forma el doble de agua.` },
        { id: 'igual', texto: `${P1.nNH3} mol`, error: 'ES14', siFuera: 'Es cierto que lo que entra se relaciona con lo que sale, pero los moles no pasan iguales: por cada 4 mol de NH₃ salen 6 de agua.' },
        { id: 'inv', texto: `${f(P1.nNH3 * 4 / 6)} mol`, error: 'QM-RAZON-INV', siFuera: `Elegiste bien los coeficientes 4 y 6, pero al revés: ${P1.nNH3} × 4/6. Lo que buscas va arriba: × 6/4.` },
      ],
      dibujo: invOst([{ et: 'NH₃', izq: [Mo('4')], der: [Mo(`${P1.nNH3} mol`)] }, { et: 'H₂O', izq: [Mo('6')], der: '?', oculto: 'der' }],
        `${OST.txt}. En la ecuación, 4 NH₃ y 6 H₂O; en el reactor, ${P1.nNH3} mol de NH₃ y los moles de agua con «?».`),
      revelar: invOst([{ et: 'NH₃', izq: [Mo('4')], der: [Mo(`${P1.nNH3} mol`)] }, { et: 'H₂O', izq: [Mo('6')], der: [Mo(`${P1.nH2O} mol`)] }],
        `${OST.txt}. En la ecuación, 4 NH₃ y 6 H₂O; en el reactor, ${P1.nNH3} mol de NH₃ y ${P1.nH2O} mol de agua.`),
      coincide: `Coincide: por cada 4 mol de NH₃ salen 6 de agua; con ${P1.nNH3} mol, ${P1.nH2O}.`,
      noCoincide: `La ecuación es una proporción: ${P1.nNH3} mol de NH₃ por 6/4 dan ${P1.nH2O} mol de agua.`,
    },
    mira: {
      haz: ['Calcula los moles de agua', 'Llena los otros dos cilindros', 'Mide los gases en litros'],
      pieza: 'quim-reaccion',
      datos: invOst([{ et: 'NH₃', izq: [Mo('4')], der: [Mo(`${P1.nNH3} mol`)], desde: 1 }, { et: 'H₂O', izq: [Mo('6')], der: [Mo(`${P1.nH2O} mol`)], desde: 2 },
        { et: 'O₂', izq: '5', der: '10 mol', desde: 3 }, { et: 'NO', izq: '4', der: `${P1.nNH3} mol`, desde: 3 }],
      `${OST.txt}. En el reactor: ${P1.nNH3} mol de NH₃ y 10 de O₂ forman ${P1.nNH3} de NO y ${P1.nH2O} de agua.`).datos,
      voz: 'La ecuación es una proporción. Se escala.',
      pasos: [
        { estado: { corte: 1 }, texto: `La ecuación pone 6 H₂O por cada 4 NH₃. Aquí reaccionan ${P1.nNH3} mol de NH₃.` },
        { estado: { corte: 2 }, texto: 'Se multiplica por el coeficiente de lo que se busca y se divide entre el de lo que se tiene.', ecuacion: [`${P1.nNH3} · `, { frac: ['6', '4'] }, ' = ', mo(P1.nH2O)] },
        { estado: { corte: 3 }, texto: `Antes había ${P1.nNH3} mol de NH₃ y 10 de O₂; después, ${P1.nNH3} de NO y ${P1.nH2O} de agua. Los moles no se conservan; los átomos, sí.`, ecuacion: [`${P1.nNH3} + 10 = 18`, SEP, `${P1.nNH3} + ${P1.nH2O} = ${P1.nNH3 + P1.nH2O}`] },
        { estado: { corte: 4 }, texto: 'En el reactor, muy caliente, todo es gas. Medidos a igual presión y temperatura, los litros siguen la misma razón que los moles: 8 L de NH₃ dan 12 L de vapor.', ecuacion: ['8 L · ', { frac: ['6', '4'] }, ' = 12 L'] },
      ],
    },
    regla: {
      texto: 'Los coeficientes de una ecuación balanceada dan la proporción en que reaccionan y se forman las sustancias, en moléculas y en moles. Los moles de lo buscado, B, son los del dato, A, por el cociente de sus coeficientes, coef, con el de B arriba. Entre gases a igual P y T, los volúmenes de combinación también la siguen.',
      ecuacion: [sb(n_, 'B'), ' = ', sb(n_, 'A'), ' · ', { frac: [sb(NU, 'B'), sb(NU, 'A')] }, SEP, sb(V_, 'B'), ' = ', sb(V_, 'A'), ' · ', { frac: [sb(NU, 'B'), sb(NU, 'A')] }],
      condicion: 'la ecuación está balanceada. Los moles totales pueden cambiar, porque se conservan los átomos y la masa, no los moles; y los volúmenes siguen la razón solo entre gases a igual P y T.',
      voz: 'La ecuación es una receta que se escala.',
    },
    mundo: null,   // se completa abajo (MUNDO_RM)
    resuelve: null,
    ahoraTu: null,
  };

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k): el cociente respiratorio. Al quemar glucosa, el CO₂ exhalado y el O₂
  // consumido van 6 : 6 (cociente 1); al quemar grasa, menos (unos 0,7). Frayn, J Appl Physiol 1983;55:628-34. La pregunta
  // va a la tripalmitina (2 C₅₁H₉₈O₆ + 145 O₂ → 102 CO₂ + 98 H₂O, coeficientes del motor) con 29 L de O₂: los litros
  // siguen los coeficientes a igual P y T. Sin el amoniaco de Predice ni el agua del juego.
  const GLU = R('C6H12O6 + O2 -> CO2 + H2O'), GRA = R('C51H98O6 + O2 -> CO2 + H2O');
  const vO2 = 29, vCO2 = vO2 * GRA.de('CO2').c / GRA.de('O2').c;
  const MUNDO_RM = {
    hecho: 'El aliento dice si quemas azúcar o grasa',
    parrafos: [
      'En los laboratorios del deporte y en algunos hospitales se mide cuánto oxígeno consume una persona y cuánto dióxido de carbono exhala. El cociente entre los dos volúmenes, llamado cociente respiratorio, dice qué está quemando el cuerpo en ese momento.',
      ['Al quemar glucosa, la ecuación pone tantos moles de CO₂ como de O₂:', { linea: [GLU.txt] },
        'Como los dos gases se miden a la misma presión y temperatura, el cociente vale 1. Al quemar grasa sale menos CO₂ que el O₂ que entra, y el cociente baja a unos 0,7.'],
    ],
    pregunta: {
      texto: `Una grasa común, la tripalmitina, se quema según ${GRA.txt}. Si en esa quema alguien consume ${vO2} L de O₂, ¿cuántos litros de CO₂ exhala, a igual P y T?`,
      opciones: [
        { id: 'c', texto: `${f(vCO2, 1)} L`, correcta: true },
        { id: 'igual', texto: `${vO2} L, lo mismo que el O₂`, error: 'ES14',
          siFuera: 'Así pasa con la glucosa, que pone 6 O₂ y 6 CO₂. En esta grasa la ecuación pone 145 O₂ y solo 102 CO₂, así que sale menos gas del que entra.' },
        { id: 'agua', texto: `${f(vO2 * 98 / 145, 1)} L`, error: 'QM-COEF-AJENO',
          siFuera: 'Usaste bien una razón de coeficientes, pero con el 98 del agua. Lo que sale en el aliento como gas medido es el CO₂, con su 102.' },
        { id: 'inv', texto: `${f(vO2 * 145 / 102, 1)} L`, error: 'QM-RAZON-INV',
          siFuera: `Elegiste bien los coeficientes 145 y 102, pero al revés: ${vO2} × 145/102. Lo que buscas va arriba: × 102/145.` },
      ],
      porque: `A igual presión y temperatura, los litros de gas siguen los coeficientes: ${vO2} × 102/145 ≈ ${f(vCO2, 1)} L de CO₂. El cociente 102/145 ≈ 0,7 es el de la grasa.`,
    },
    fuente: 'Frayn, «Calculation of substrate oxidation rates in vivo from gaseous exchange», J Appl Physiol 1983;55:628-34.',
  };
  razon.mundo = MUNDO_RM;

  // Así se resuelve y Ahora tú de la idea 1: listas distintas, sin el amoniaco con O₂ (Predice), el agua (juego) ni los
  // casos de los ejemplos.
  const MM1 = [['N2 + H2 -> NH3', 'N2', 'NH3'], ['Fe + O2 -> Fe2O3', 'Fe', 'O2'], ['C2H6 + O2 -> CO2 + H2O', 'C2H6', 'H2O'], ['Al + HCl -> AlCl3 + H2', 'Al', 'H2'],
    ['P4 + O2 -> P4O10', 'O2', 'P4'], ['Na + H2O -> NaOH + H2', 'Na', 'H2'], ['CS2 + O2 -> CO2 + SO2', 'O2', 'SO2'], ['C2H5OH + O2 -> CO2 + H2O', 'O2', 'CO2']];
  const VV1 = [['H2 + Cl2 -> HCl', 'H2', 'HCl'], ['CO + O2 -> CO2', 'CO', 'O2'], ['C2H4 + O2 -> CO2 + H2O', 'C2H4', 'O2'], ['N2 + O2 -> NO', 'O2', 'NO'], ['H2 + O2 -> H2O', 'H2', 'O2'], ['CH4 + O2 -> CO2 + H2O', 'CH4', 'CO2']];
  const TOT1 = [['N2 + O2 -> NO2'], ['CO + O2 -> CO2'], ['N2 + H2 -> NH3'], ['C3H8 + O2 -> CO2 + H2O'], ['SO2 + O2 -> SO3'], ['CH4 + O2 -> CO2 + H2O']];
  const RES1 = [['Fe2O3 + C -> Fe + CO2', 'C', 'Fe'], ['H2S + O2 -> SO2 + H2O', 'O2', 'SO2'], ['Mg + N2 -> Mg3N2', 'Mg', 'Mg3N2'], ['C4H10 + O2 -> CO2 + H2O', 'CO2', 'O2'], ['ZnS + O2 -> ZnO + SO2', 'ZnS', 'O2']];
  function casoMolmol([ec, A, B], cant, und = 'mol') {
    const c = molmol(ec, A, cant, B), fmt = und === 'L' ? fL : fMol;
    const ops = opciones(c.x, [
      { id: 'coef', v: c.b.c, error: 'ES8', siFuera: `El ${c.b.c} es el coeficiente de ${c.b.b}, bien leído; pero va con ${c.a.c} de ${c.a.b}, y aquí hay ${f(cant)}: hay que escalar.` },
      { id: 'igual', v: cant, error: 'ES14', siFuera: `Es cierto que ${c.a.b} y ${c.b.b} se relacionan, pero no uno a uno: la ecuación pone ${c.a.c} de uno por ${c.b.c} del otro.` },
      { id: 'inv', v: cant * c.a.c / c.b.c, error: 'QM-RAZON-INV', siFuera: `Usaste los coeficientes ${c.a.c} y ${c.b.c}, pero al revés. El de lo que buscas, ${c.b.c}, va arriba.` },
      { id: 'mas', v: cant * c.b.c, error: 'QM-RAZON-INV', siFuera: `Multiplicaste por ${c.b.c}, bien; falta dividir entre ${c.a.c}, el coeficiente de ${c.a.b}.` },
    ], fmt);
    return { c, ops };
  }
  razon.resuelve = {
    generar(s) {
      const caso = RES1[idx(s, RES1.length)], r = azar(s + 900), cant = r.ent(2, 9) * 2, c = molmol(caso[0], caso[1], cant, caso[2]);
      return { enunciado: `En ${c.r.txt}, ¿cuántos moles de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${cant} mol de ${c.a.b}?`, datos: [D_BAL, D_RAZ],
        pasos: [
          { tipo: 'pide', texto: `Se piden los moles de ${c.b.b}.` },
          { tipo: 'datos', texto: `Se tienen ${cant} mol de ${c.a.b}. En la ecuación, ${c.a.b} lleva ${c.a.c} y ${c.b.b} lleva ${c.b.c}.` },
          { tipo: 'regla', texto: 'La razón molar: los moles de lo que se busca son los de lo que se tiene por el cociente de sus coeficientes, con el de lo que se busca arriba.', ecuacion: [sb(n_, 'B'), ' = ', sb(n_, 'A'), ' · ', { frac: [sb(NU, 'B'), sb(NU, 'A')] }] },
          { tipo: 'cuentas', texto: 'Se reemplazan los números.', ecuacion: [`${cant} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.x), mo(c.x)] },
          { tipo: 'sentido', texto: c.b.c > c.a.c ? `Sale más que ${cant}, porque la ecuación pone más ${c.b.b} que ${c.a.b}.` : c.b.c < c.a.c ? `Sale menos que ${cant}, porque la ecuación pone menos ${c.b.b} que ${c.a.b}.` : 'Sale lo mismo, porque los dos coeficientes son iguales.' },
        ],
        respuesta: [mo(c.x), ` de ${c.b.b}`] };
    },
  };
  razon.ahoraTu = {
    voz: 'Lo que buscas arriba; lo que tienes abajo.',
    generar(s) {
      const tipo = ['mol', 'vol', 'total'][idx(s, 3)], k = Math.floor(s / 3), r = azar(s);
      if (tipo === 'mol') {
        const caso = MM1[idx(k, MM1.length)], cant = r.ent(2, 12), { c, ops } = casoMolmol(caso, cant);
        return { pregunta: `En ${c.r.txt}, ¿cuántos moles de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${cant} mol de ${c.a.b}?`, datos: [D_BAL, D_RAZ], opciones: ops,
          solucion: { texto: `Por cada ${c.a.c} de ${c.a.b} van ${c.b.c} de ${c.b.b}.`, ecuacion: [`${cant} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.x), mo(c.x)] } };
      }
      if (tipo === 'vol') {
        const caso = VV1[idx(k, VV1.length)], cant = 5 * r.ent(1, 8), { c, ops } = casoMolmol(caso, cant, 'L');
        return { pregunta: `En ${c.r.txt}, todos gases a igual P y T, ¿cuántos litros de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${cant} L de ${c.a.b}?`, datos: [D_BAL, D_AVO, D_RAZ], opciones: ops,
          solucion: { texto: 'A igual P y T, los litros siguen la razón de los coeficientes.', ecuacion: [`${cant} L · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.x), Vv(`${f(c.x)} L`)] } };
      }
      // Moles totales: la reacción va sin que sobre nada; antes y después suman distinto (ES14).
      const rr = R(TOT1[idx(k, TOT1.length)][0]), veces = r.ent(2, 5);
      const antes = rr.esp.filter(e => e.reactivo).reduce((a, e) => a + e.c * veces, 0), despues = rr.esp.filter(e => !e.reactivo).reduce((a, e) => a + e.c * veces, 0);
      const reac = rr.esp.filter(e => e.reactivo).map(e => `${e.c * veces} mol de ${e.b}`).join(' y ');
      const ops = opciones(despues, [
        { id: 'conserva', v: antes, error: 'ES14', siFuera: `Sumaste bien los moles de antes, ${antes}; pero los moles no se conservan. Se cuentan los productos: ${rr.esp.filter(e => !e.reactivo).map(e => e.b).join(' y ')}.` },
        { id: 'coefs', v: rr.esp.filter(e => !e.reactivo).reduce((a, e) => a + e.c, 0), error: 'ES8', siFuera: 'Sumaste los coeficientes de los productos, que son una proporción; aquí la ecuación ocurre varias veces.' },
        { id: 'todo', v: antes + despues, error: 'ES15', siFuera: 'Contaste bien los productos, pero al final los reactivos ya no están: se gastaron todos.' },
      ], fMol);
      return { pregunta: `En ${rr.txt}, todo gas, reaccionan ${reac}, sin que sobre nada. ¿Cuántos moles de gas hay al final?`, datos: [D_BAL, D_RAZ], opciones: ops,
        solucion: { texto: `Al final solo hay productos: ${rr.esp.filter(e => !e.reactivo).map(e => `${e.c * veces} mol de ${e.b}`).join(' y ')}.`, ecuacion: [rr.esp.filter(e => !e.reactivo).map(e => `${e.c} · ${veces}`).join(' + '), ' = ', mo(despues), SEP, `antes: ${antes} mol`] } };
    },
  };

  // =====================================================================================================================
  // ---------- Idea 2: de gramos a gramos, por moles (conserva su Predice: la pregunta y los ids de sus opciones) ----------
  // Objeto: la cinta de magnesio que arde. Juego: la cadena masa → moles → moles → masa de 2 Mg + O₂ → 2 MgO.
  // Errores: ES19 (la razón de coeficientes aplicada a los gramos), ES4 (igual masa, igual cantidad), ES8 (olvidar la razón).
  const MAG = R('Mg + O2 -> MgO'), M_MG = MAG.de('Mg').M, M_MGO = MAG.de('MgO').M;
  const cadenaMg = mg => {
    const n1 = mg / M_MG, n2 = n1 * MAG.de('MgO').c / MAG.de('Mg').c, m2 = n2 * M_MGO;
    return cadena([{ texto: `${f(mg)} g de Mg`, color: 'o' }, { texto: `${f(n1)} mol de Mg`, color: 'f' }, { texto: `${f(n2)} mol de MgO`, color: 'f' }, { texto: `${f(m2)} g de MgO`, color: 'o' }],
      { columnas: [{ titulo: MAG.txt, nodos: [{ texto: `${f(mg)} g de Mg`, color: 'o' }, { texto: `${f(n1)} mol de Mg`, color: 'f' }, { texto: `${f(n2)} mol de MgO`, color: 'f' }, { texto: `${f(m2)} g de MgO`, color: 'o' }],
        flechas: [{ de: 0, a: 1, texto: `÷ M = ${M_MG}` }, { de: 1, a: 2, texto: '× 2/2' }, { de: 2, a: 3, texto: `× M = ${M_MGO}` }] }],
      alt: `Cadena: ${f(mg)} g de Mg, divididos entre su masa molar ${M_MG}, son ${f(n1)} mol; la ecuación da ${f(n2)} mol de MgO, que por ${M_MGO} pesan ${f(m2)} g.` });
  };
  const P2 = (() => { const r = R('N2 + H2 -> NH3'), nN = 28 / r.de('N2').M, nH = nN * r.de('H2').c / r.de('N2').c; return { r, nN, nH, mH: nH * r.de('H2').M }; })();
  function masaMasa(ec, A, mA, B) {
    const r = R(ec), a = r.de(A), b = r.de(B), nA = mA / a.M, nB = nA * b.c / a.c, mB = nB * b.M;
    return { r, a, b, nA, nB, mB };
  }
  const pasoMM = c => [{ texto: `${f(c.nA * c.a.M)} g de ${c.a.b} son ${f(c.nA)} mol; la ecuación pone ${c.b.c} de ${c.b.b} por cada ${c.a.c} de ${c.a.b}.`, ecuacion: [{ frac: [gr(c.nA * c.a.M), gm(c.a.M)] }, ig(c.nA), mo(c.nA), SEP, `${f(c.nA)} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.nB), mo(c.nB)] },
    { texto: `Los moles de ${c.b.b} se pasan a gramos con su propia masa molar.`, ecuacion: [`${f(c.nB)} mol · `, gm(c.b.M), ig(c.mB), gr(c.mB)] }];
  // Ejemplos de la idea 2. Revisado aparte (verif/ejemplos.py). Letras correctas de nivel 3: B, D, A, E, C.
  const EJEMPLOS_VM = (() => {
    const E = [];
    const n2g = (titulo, ec, A, nA, B, ctx) => { const r = R(ec), a = r.de(A), b = r.de(B), nB = nA * b.c / a.c, mB = nB * b.M;
      return { nivel: 1, titulo, enunciado: `${ctx ? `${ctx} ` : ''}En ${r.txt}, ¿qué masa de ${b.b} ${b.reactivo ? 'reacciona' : 'se forma'} con ${f(nA)} mol de ${a.b}?`, datos: [D_BAL, D_RAZ, D_NM, dMasas(B)],
        solucion: [{ texto: `La razón molar da ${f(nB)} mol de ${b.b}; con su masa molar se pasa a gramos.`, ecuacion: [`${f(nA)} · `, { frac: [String(b.c), String(a.c)] }, ' = ', mo(nB), SEP, `${f(nB)} · ${f(b.M)} = `, gr(mB)] }], respuesta: [gr(mB)] }; };
    const g2n = (titulo, ec, A, mA, B) => { const c = masaMasa(ec, A, mA, B);
      return { nivel: 1, titulo, enunciado: `En ${c.r.txt}, ¿cuántos moles de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${f(mA)} g de ${c.a.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(A)],
        solucion: [{ texto: `Los gramos de ${c.a.b} se pasan a moles; después, la razón molar.`, ecuacion: [{ frac: [String(f(mA)), String(f(c.a.M))] }, ' = ', mo(c.nA), SEP, `${f(c.nA)} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.nB), mo(c.nB)] }], respuesta: [mo(c.nB)] }; };
    E.push(n2g('Moles a gramos', 'C + O2 -> CO2', 'C', 3, 'CO2', 'El carbón arde.'));
    E.push(n2g('Oxígeno para el agua', 'H2 + O2 -> H2O', 'H2O', 4, 'O2'));
    E.push(g2n('Gramos a moles', 'CaCO3 -> CaO + CO2', 'CaCO3', 50, 'CO2'));
    E.push(n2g('Amoniaco en gramos', 'N2 + H2 -> NH3', 'N2', 2.5, 'NH3'));
    E.push(g2n('El hidrógeno del zinc', 'Zn + HCl -> ZnCl2 + H2', 'Zn', 130, 'H2'));
    const gg = (titulo, ec, A, mA, B, ctx) => { const c = masaMasa(ec, A, mA, B);
      return { nivel: 2, titulo, enunciado: `${ctx ? `${ctx} ` : ''}En ${c.r.txt}, ¿qué masa de ${c.b.b} ${c.b.reactivo ? 'reacciona' : 'se forma'} con ${f(mA)} g de ${c.a.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(A, B)],
        solucion: pasoMM(c), respuesta: [gr(c.mB)] }; };
    E.push(gg('Magnesio que arde', 'Mg + O2 -> MgO', 'Mg', 72, 'MgO'));
    E.push(gg('Cal viva del horno', 'CaCO3 -> CaO + CO2', 'CaCO3', 250, 'CaO'));
    E.push(gg('Agua oxigenada', 'H2O2 -> H2O + O2', 'H2O2', 68, 'O2', 'El agua oxigenada se descompone.'));
    E.push(gg('Hierro del alto horno', 'Fe2O3 + CO -> Fe + CO2', 'Fe2O3', 320, 'Fe'));
    E.push(gg('Oxígeno del clorato', 'KClO3 -> KCl + O2', 'KClO3', 245, 'O2'));
    // Nivel 3 (letras B, D, A, E, C).
    {
      const c = masaMasa('CH4 + O2 -> CO2 + H2O', 'CH4', 48, 'H2O');
      const al = alternativas(c.mB, [{ v: c.nA * c.b.M, por: 'olvida el 2 del agua' }, { v: 48 * 2, por: 'aplica el 2 a los gramos' }, { v: 48, por: 'cree que la masa pasa igual' }, { v: c.nB, por: 'se queda en los moles' }], 'B', fG);
      E.push({ nivel: 3, titulo: 'Agua del gas natural', enunciado: `En ${c.r.txt}, ¿qué masa de agua forman 48 g de metano?`, datos: [D_BAL, D_NM, D_RAZ, dMasas('CH4', 'H2O')], alternativas: al.alternativas, solucion: [...pasoMM(c), al.explica], respuesta: al.respuesta });
    }
    {
      const r = R('Al + O2 -> Al2O3'), nP = 204 / r.de('Al2O3').M, nAl = nP * r.de('Al').c / r.de('Al2O3').c, mAl = nAl * r.de('Al').M;
      const al = alternativas(mAl, [{ v: nP * r.de('Al').M, por: 'olvida la razón: toma 2 mol de Al' }, { v: nP * 2 / 4 * r.de('Al').M, por: 'invierte la razón, 2/4' }, { v: 204, por: 'cree que la masa pasa igual' }, { v: 204 * 4 / 2, por: 'aplica 4/2 a los gramos' }], 'D', fG);
      E.push({ nivel: 3, titulo: 'Aluminio para un óxido', enunciado: `En ${r.txt}, ¿qué masa de aluminio hace falta para formar 204 g de Al₂O₃?`, datos: [D_BAL, D_NM, D_RAZ, dMasas('Al', 'Al2O3')], alternativas: al.alternativas,
        solucion: [{ texto: '204 g de Al₂O₃ son 2 mol; la ecuación pone 4 Al por cada 2 Al₂O₃.', ecuacion: [{ frac: ['204', '102'] }, ' = ', mo(nP), SEP, `${f(nP)} · `, { frac: ['4', '2'] }, ' = ', mo(nAl)] },
          { texto: 'Los moles de aluminio se pasan a gramos.', ecuacion: [`${f(nAl)} · 27 = `, gr(mAl)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = masaMasa('KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', 'KMnO4', 316, 'Cl2');
      const al = alternativas(c.mB, [{ v: c.nA * c.b.M, por: 'usa una razón uno a uno' }, { v: 316, por: 'cree que la masa pasa igual' }, { v: c.nB, por: 'se queda en los moles' }, { v: 316 * 5 / 2, por: 'aplica 5/2 a los gramos' }], 'A', fG);
      E.push({ nivel: 3, titulo: 'Cloro del permanganato', enunciado: `En ${c.r.txt}, ¿qué masa de cloro se libera con 316 g de KMnO₄?`, datos: [D_BAL, D_NM, D_RAZ, dMasas('KMnO4', 'Cl2')], alternativas: al.alternativas, solucion: [...pasoMM(c), al.explica], respuesta: al.respuesta });
    }
    {
      const c = masaMasa('Al + HCl -> AlCl3 + H2', 'Al', 54, 'H2');
      const al = alternativas(c.mB, [{ v: c.nA * c.b.M, por: 'no balancea y usa uno a uno' }, { v: c.nA, por: 'da los moles de aluminio' }, { v: c.nB, por: 'se queda en los moles de H₂' }, { v: 54 * 3 / 2, por: 'aplica 3/2 a los gramos' }], 'E', fG);
      E.push({ nivel: 3, titulo: 'Primero balancear', enunciado: 'El aluminio reacciona con ácido clorhídrico: Al + HCl → AlCl₃ + H₂ (sin balancear). ¿Qué masa de H₂ se libera con 54 g de Al?', datos: [D_NM, D_RAZ, dMasas('Al', 'H2')], alternativas: al.alternativas,
        solucion: [{ texto: `Balanceada queda ${c.r.txt}: 3 H₂ por cada 2 Al.` }, ...pasoMM(c), al.explica], respuesta: al.respuesta });
    }
    {
      const c = masaMasa('ZnS + O2 -> ZnO + SO2', 'ZnS', 194, 'SO2');
      const al = alternativas(c.mB, [{ v: c.b.M, por: 'toma 1 mol de SO₂' }, { v: 194, por: 'cree que la masa pasa igual' }, { v: c.nA * 3 / 2 * c.b.M, por: 'usa el coeficiente del O₂' }, { v: c.nB, por: 'se queda en los moles' }], 'C', fG);
      E.push({ nivel: 3, titulo: 'Tostación de la blenda', enunciado: `En la tostación de la blenda, ${c.r.txt}. ¿Qué masa de SO₂ sale de 194 g de ZnS?`, datos: [D_BAL, D_NM, D_RAZ, dMasas('ZnS', 'SO2')], alternativas: al.alternativas, solucion: [...pasoMM(c), al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const via = {
    id: 'via-de-los-moles',
    titulo: 'De gramos a gramos, por moles',
    pregunta: '¿Por qué no se puede usar la ecuación directamente con gramos?',
    temas: ['Relaciones masa-masa, mol-mol y volumen-volumen'],
    pieza: 'quim-cadena',
    aprendizaje: 'Los coeficientes no relacionan gramos: la masa pasa a moles, se usa la razón molar y se vuelve a masa con la otra masa molar.',
    actividad: 'Elegir cuánto magnesio arde y seguir sus gramos por los moles hasta el óxido.',
    lee: {
      tarjetas: [
        { titulo: 'La cinta que arde', texto: 'En el laboratorio, una cinta de magnesio arde con una luz blanca muy fuerte y se vuelve un polvo blanco, el óxido de magnesio, según la ecuación de abajo.', ecuacion: [MAG.txt],
          pieza: 'quim-estequio', dibujo: OBJ('magnesio', 'La cinta de magnesio') },
        { titulo: 'La balanza pesa gramos', texto: 'Las cuentas de la estequiometría parten de lo que se pesa: la ecuación habla en moles, pero en el laboratorio se pesa en gramos. Para pasar de gramos a moles se usa la masa molar, como en Mol y composición.', ecuacion: [n_, ' = ', { frac: [m_, M_] }] },
        { titulo: 'Qué mirar', texto: 'En el juego eliges cuántos gramos de magnesio arden. Sigue la cadena de arriba abajo: gramos, moles, moles y otra vez gramos.' },
      ],
    },
    ejemplos: EJEMPLOS_VM,
    juega: {
      consigna: ['El magnesio arde según 2 Mg + O₂ → 2 MgO. Elige la masa, ', m_, ', que se quema y sigue la cadena por los moles, ', n_, '.'],
      mision: { texto: 'Consigue 100 g de MgO.', logrado: v => Math.abs(v.mg / M_MG * M_MGO - 100) < 1e-9,
        bien: 'Listo: 60 g de Mg son 2,5 mol, y 2,5 mol de MgO pesan 100 g.' },
      voz: 'Primero a moles; después la ecuación.',
      leyenda: [{ s: m_, t: 'masa, en gramos' }, { s: n_, t: 'cantidad de sustancia, en mol' }, { s: M_, t: 'masa molar: Mg 24; MgO 40 g/mol' }],
      controles: [{ id: 'mg', etiqueta: 'Mg', color: 'c-o', min: 12, max: 96, paso: 12, inicio: 24, unidad: 'g', decimales: 0 }],
      dibujo: v => cadenaMg(v.mg),
      lectura: v => [Ms(`${f(v.mg)} g`), ' de Mg dan ', Ms(`${f(v.mg / M_MG * M_MGO)} g`), ' de MgO'],
      minimo: 3,
    },
    predice: {
      pieza: 'quim-cadena',
      pregunta: 'Para N₂ + 3 H₂ → 2 NH₃ tienes 28 g de N₂. ¿Qué masa de H₂ hace falta para que reaccione todo?',
      datos: [dMasas('N2', 'H2'), D_BAL],
      voz: 'Piensa qué cuenta la ecuación: gramos o moles.',
      opciones: [
        { id: 'c', texto: `${f(P2.mH)} g`, correcta: true },
        { id: 'tres', texto: '3 g', error: 'ES19', siFuera: 'El 3 de la ecuación está bien leído: son 3 mol de H₂ por cada mol de N₂. Pero 3 mol de H₂ no pesan 3 g: cada mol pesa 2 g.' },
        { id: 'triple', texto: '84 g', error: 'ES19', siFuera: 'Usaste bien el 3 de la ecuación, pero lo aplicaste a los gramos de N₂. La ecuación relaciona moles: primero se pasan los 28 g a moles.' },
        { id: 'igual', texto: '28 g', error: 'ES4', siFuera: 'Es cierto que los dos reactivos se gastan juntos, pero no en la misma masa: 28 g de H₂ serían 14 mol, mucho más de lo que pide la ecuación.' },
      ],
      dibujo: cadena([{ texto: '28 g de N₂', color: 'o' }, { texto: '? g de H₂', color: 'o' }], { alt: `${P2.r.txt}. Cadena: 28 g de N₂ arriba y, abajo, la masa de H₂ que se busca, con «?».` }, P2.r.txt),
      revelar: cadena([], { columnas: [{ titulo: P2.r.txt, nodos: [{ texto: '28 g de N₂', color: 'o' }, { texto: `${f(P2.nN)} mol de N₂`, color: 'f' }, { texto: `${f(P2.nH)} mol de H₂`, color: 'f' }, { texto: `${f(P2.mH)} g de H₂`, color: 'o' }],
        flechas: [{ de: 0, a: 1, texto: '÷ 28' }, { de: 1, a: 2, texto: '× 3/1' }, { de: 2, a: 3, texto: '× 2' }] }], alt: `Cadena: 28 g de N₂ son ${f(P2.nN)} mol; piden ${f(P2.nH)} mol de H₂, que pesan ${f(P2.mH)} g.` }),
      coincide: `Coincide: ${f(P2.nN)} mol de N₂ piden ${f(P2.nH)} mol de H₂, que pesan ${f(P2.mH)} g.`,
      noCoincide: `28 g de N₂ son ${f(P2.nN)} mol, que piden ${f(P2.nH)} mol de H₂; esos moles pesan ${f(P2.mH)} g.`,
    },
    mira: {
      haz: ['Pasa los gramos a moles', 'Busca los moles de H₂', 'Pésalos en gramos', 'Junta las dos masas'],
      pieza: 'quim-cadena',
      datos: { columnas: [{ titulo: P2.r.txt, nodos: [
        { texto: '28 g de N₂', color: 'o', desde: 1 }, { texto: `${f(P2.nN)} mol de N₂`, color: 'f', desde: 2 },
        { texto: `${f(P2.nH)} mol de H₂`, color: 'f', desde: 3 }, { texto: `${f(P2.mH)} g de H₂`, color: 'o', desde: 4 }],
        flechas: [{ de: 0, a: 1, texto: '÷ 28 g/mol', desde: 2 }, { de: 1, a: 2, texto: '× 3/1', desde: 3 }, { de: 2, a: 3, texto: '× 2 g/mol', desde: 4 }] }],
      alt: `Cadena: 28 g de N₂ son ${f(P2.nN)} mol, que piden ${f(P2.nH)} mol de H₂, que pesan ${f(P2.mH)} g.` },
      voz: 'Ordenemos el camino: a moles, la ecuación, a gramos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Se parte de lo que se pesa: 28 g de N₂.', ecuacion: [sb(m_, 'N₂'), ' = ', gr(28)] },
        { estado: { corte: 2 }, texto: 'La masa molar del N₂ pasa los gramos a moles.', ecuacion: [sb(n_, 'N₂'), ' = ', { frac: [gr(28), gm(28)] }, ' = ', mo(P2.nN)] },
        { estado: { corte: 3 }, texto: 'La ecuación multiplica moles: 3 de H₂ por cada 1 de N₂.', ecuacion: [sb(n_, 'H₂'), ' = ', `${f(P2.nN)} · `, { frac: ['3', '1'] }, ' = ', mo(P2.nH)] },
        { estado: { corte: 4 }, texto: 'Recién al final se vuelve a gramos, con la masa molar del H₂, no la del N₂.', ecuacion: [sb(m_, 'H₂'), ' = ', `${f(P2.nH)} · 2 = `, gr(P2.mH)] },
        { estado: { corte: 4 }, texto: `La masa se conserva: 28 g + ${f(P2.mH)} g dan ${f(28 + P2.mH)} g de NH₃, que son 2 mol de 17 g.`, ecuacion: [`28 + ${f(P2.mH)} = ${f(28 + P2.mH)} = 2 · 17`] },
      ],
    },
    regla: {
      texto: 'Los coeficientes relacionan moles, no gramos. Para ir de la masa de A a la de B, la masa de A pasa a moles con su masa molar, se multiplica por la razón molar (el cociente de los coeficientes, coef) y los moles de B pasan a gramos con la masa molar de B: es la relación masa-masa.',
      ecuacion: [sb(m_, 'B'), ' = ', { frac: [sb(m_, 'A'), sb(M_, 'A')] }, ' · ', { frac: [sb(NU, 'B'), sb(NU, 'A')] }, ' · ', sb(M_, 'B')],
      condicion: 'cada masa se divide o se multiplica por la masa molar de su propia sustancia, y la ecuación está balanceada: sin balancear, la razón molar sale mal.',
      voz: 'Gramos a moles, ecuación, moles a gramos.',
    },
  };
  // «En el mundo» de la idea 2: el hidróxido de litio de las naves (2 LiOH + CO₂ → Li₂CO₃ + H₂O; coeficientes del
  // motor). LiOH unos 24 g/mol (Li 6,94; el motor de Mol no trae el litio). La pregunta: 22 g de CO₂ → 24 g de LiOH. Sin el
  // N₂ de Predice ni el magnesio del juego.
  const LIT = (() => { const e = MB.balancear('LiOH + CO2 -> Li2CO3 + H2O').coefs; return { cL: e[0], cC: e[1] }; })();
  const M_LIOH = 24, mCO2 = 22, nCO2 = mCO2 / masaM('CO2'), nLi = nCO2 * LIT.cL / LIT.cC, mLi = nLi * M_LIOH;
  via.mundo = {
    hecho: 'Las naves atrapan su CO₂ con hidróxido de litio',
    parrafos: [
      'En una nave espacial cerrada, el dióxido de carbono que exhalan los astronautas se acumularía en el aire hasta hacer daño. Las naves Apolo y los transbordadores de la NASA lo atrapaban en cartuchos de hidróxido de litio, una base que reacciona con él.',
      ['La reacción es esta:', { linea: [`${LIT.cL} LiOH + CO₂ → Li₂CO₃ + H₂O`] },
        'Por cada mol de CO₂ hacen falta dos moles de base. Un mol de LiOH pesa unos 24 g y uno de NaOH, 40 g: con litio, el cartucho que atrapa lo mismo pesa mucho menos, y en un cohete cada kilo cuenta.'],
    ],
    pregunta: {
      texto: `Un mol de CO₂ pesa ${f(masaM('CO2'))} g. ¿Qué masa de LiOH atrapa ${mCO2} g de CO₂?`,
      opciones: [
        { id: 'c', texto: `${f(mLi)} g`, correcta: true },
        { id: 'sin2', texto: `${f(nCO2 * M_LIOH)} g`, error: 'ES8', siFuera: `Pasaste bien los ${mCO2} g de CO₂ a ${f(nCO2)} mol, pero la ecuación pide 2 mol de LiOH por cada mol de CO₂: falta multiplicar por 2.` },
        { id: 'gramos', texto: `${f(2 * mCO2)} g`, error: 'ES19', siFuera: `Usaste bien el 2 de la ecuación, pero sobre los gramos de CO₂. La ecuación relaciona moles: primero los ${mCO2} g pasan a moles.` },
        { id: 'igual', texto: `${mCO2} g`, error: 'ES4', siFuera: 'Es cierto que la base y el CO₂ reaccionan juntos, pero no gramo a gramo: cada uno tiene su propia masa molar.' },
      ],
      porque: `${mCO2} g de CO₂ son ${f(nCO2)} mol, porque su masa molar es 44 g/mol. La ecuación pide el doble de LiOH, ${f(nLi)} mol, que pesa ${f(mLi)} g.`,
    },
    fuente: 'NASA, sistemas de soporte vital del Apolo y del transbordador: cartuchos de hidróxido de litio para retirar el CO₂.',
  };
  {
    const RES2 = [['Fe + O2 -> Fe2O3', 'Fe', 'Fe2O3'], ['C3H8 + O2 -> CO2 + H2O', 'C3H8', 'CO2'], ['Na + Cl2 -> NaCl', 'Na', 'NaCl'], ['CaC2 + H2O -> Ca(OH)2 + C2H2', 'CaC2', 'C2H2'], ['NH4NO3 -> N2O + H2O', 'NH4NO3', 'H2O']];
    const AT2 = [['Fe2O3 + C -> Fe + CO2', 'Fe2O3', 'Fe'], ['H2 + Cl2 -> HCl', 'H2', 'HCl'], ['Al + Cl2 -> AlCl3', 'Al', 'AlCl3'], ['C2H6 + O2 -> CO2 + H2O', 'C2H6', 'CO2'], ['NaHCO3 -> Na2CO3 + CO2 + H2O', 'NaHCO3', 'CO2'], ['Ca + O2 -> CaO', 'Ca', 'CaO'], ['SO2 + O2 -> SO3', 'SO2', 'SO3'], ['Cu + O2 -> CuO', 'Cu', 'CuO']];
    // Un múltiplo cómodo: los gramos del dato son k veces la masa molar por su coeficiente, así salen moles enteros o medios.
    const caso = (lista, s, r) => { const [ec, A, B] = lista[idx(s, lista.length)], rr = R(ec), a = rr.de(A); return masaMasa(ec, A, r.ent(1, 4) * a.c * a.M, B); };
    via.resuelve = {
      generar(s) {
        const c = caso(RES2, s, azar(s + 900));
        return { enunciado: `En ${c.r.txt}, ¿qué masa de ${c.b.b} ${c.b.reactivo ? 'reacciona' : 'se forma'} con ${f(c.nA * c.a.M)} g de ${c.a.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(c.a.f, c.b.f)],
          pasos: [
            { tipo: 'pide', texto: `Se pide la masa de ${c.b.b}, en gramos.` },
            { tipo: 'datos', texto: `Se tienen ${f(c.nA * c.a.M)} g de ${c.a.b}, de ${f(c.a.M)} g/mol. En la ecuación, ${c.a.b} lleva ${c.a.c} y ${c.b.b} lleva ${c.b.c}.` },
            { tipo: 'regla', texto: 'La ecuación relaciona moles: se pasa a moles, se usa la razón molar y se vuelve a gramos con la masa molar de lo que se busca.', ecuacion: [sb(m_, 'B'), ' = ', { frac: [sb(m_, 'A'), sb(M_, 'A')] }, ' · ', { frac: [sb(NU, 'B'), sb(NU, 'A')] }, ' · ', sb(M_, 'B')] },
            { tipo: 'cuentas', texto: `Primero los moles de ${c.a.b} y de ${c.b.b}.`, ecuacion: [{ frac: [f(c.nA * c.a.M), f(c.a.M)] }, ' = ', mo(c.nA), SEP, `${f(c.nA)} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.nB), mo(c.nB)] },
            { tipo: 'cuentas', texto: `Después, los moles de ${c.b.b} a gramos.`, ecuacion: [`${f(c.nB)} · ${f(c.b.M)}`, ig(c.mB), gr(c.mB)] },
            { tipo: 'sentido', texto: `Las masas no van como los coeficientes: ${c.b.b} pesa ${f(c.b.M)} g por mol y ${c.a.b}, ${f(c.a.M)}.` },
          ],
          respuesta: [gr(c.mB), ` de ${c.b.b}`] };
      },
    };
    via.ahoraTu = {
      voz: 'Primero a moles; después, lo que pide la pregunta.',
      generar(s) {
        const tipo = ['masa-mol', 'masa-masa', 'reactivo'][idx(s, 3)], c = caso(AT2, Math.floor(s / 3) + s, azar(s)), mA = c.nA * c.a.M;
        if (tipo === 'masa-mol') {
          return { pregunta: `En ${c.r.txt}, ¿cuántos moles de ${c.b.b} ${c.b.reactivo ? 'reaccionan' : 'se forman'} con ${f(mA)} g de ${c.a.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(c.a.f)],
            opciones: opciones(c.nB, [
              { id: 'sinM', v: mA * c.b.c / c.a.c, error: 'ES19', siFuera: `Usaste bien la razón ${c.b.c}/${c.a.c}, pero sobre los gramos. Primero los ${f(mA)} g pasan a moles con ${f(c.a.M)} g/mol.` },
              { id: 'sinR', v: c.nA, error: 'ES14', siFuera: `Pasaste bien los gramos a ${f(c.nA)} mol de ${c.a.b}; falta la razón molar, que no es uno a uno.` },
              { id: 'inv', v: c.nA * c.a.c / c.b.c, error: 'QM-RAZON-INV', siFuera: `Los ${f(c.nA)} mol están bien; la razón va al revés: el coeficiente de ${c.b.b} va arriba.` },
            ], fMol),
            solucion: { texto: `${f(mA)} g de ${c.a.b} son ${f(c.nA)} mol.`, ecuacion: [`${f(c.nA)} · `, { frac: [String(c.b.c), String(c.a.c)] }, ig(c.nB), mo(c.nB)] } };
        }
        if (tipo === 'masa-masa') {
          return { pregunta: `En ${c.r.txt}, ¿qué masa de ${c.b.b} ${c.b.reactivo ? 'reacciona' : 'se forma'} con ${f(mA)} g de ${c.a.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(c.a.f, c.b.f)],
            opciones: opciones(c.mB, [
              { id: 'gramos', v: mA * c.b.c / c.a.c, error: 'ES19', siFuera: `La razón ${c.b.c}/${c.a.c} está bien elegida, pero se aplica a moles, no a gramos.` },
              { id: 'igual', v: mA, error: 'ES4', siFuera: 'Es cierto que la masa se conserva en total, pero no pasa entera de una sustancia a otra: cada una tiene su masa molar.' },
              { id: 'molesB', v: c.nB, error: 'ES3', siFuera: `Hallaste bien los moles de ${c.b.b}; falta pasarlos a gramos con ${f(c.b.M)} g/mol.` },
              { id: 'sinR', v: c.nA * c.b.M, error: 'ES8', siFuera: `Pasaste bien a moles y a gramos, pero sin la razón ${c.b.c}/${c.a.c} de la ecuación.` },
            ], fG),
            solucion: { texto: `${f(c.nA)} mol de ${c.a.b} dan ${f(c.nB)} mol de ${c.b.b}.`, ecuacion: [`${f(c.nB)} · ${f(c.b.M)}`, ig(c.mB), gr(c.mB)] } };
        }
        // Al revés: qué masa del reactivo hace falta para una masa de producto.
        const mB = c.mB;
        return { pregunta: `En ${c.r.txt}, ¿qué masa de ${c.a.b} hace falta para obtener ${f(mB)} g de ${c.b.b}?`, datos: [D_BAL, D_NM, D_RAZ, dMasas(c.a.f, c.b.f)],
          opciones: opciones(mA, [
            { id: 'igual', v: mB, error: 'ES4', siFuera: 'La masa total se conserva, es cierto, pero el reactivo y el producto no pesan lo mismo por mol.' },
            { id: 'inv', v: c.nB * c.b.c / c.a.c * c.a.M, error: 'QM-RAZON-INV', siFuera: `Los moles de ${c.b.b} están bien; la razón va al revés: ahora el coeficiente de ${c.a.b} va arriba.` },
            { id: 'gramos', v: mB * c.a.c / c.b.c, error: 'ES19', siFuera: `La razón ${c.a.c}/${c.b.c} está bien, pero se aplica a moles, no a gramos.` },
            { id: 'moles', v: c.nA, error: 'ES3', siFuera: `Hallaste bien los moles de ${c.a.b}, ${f(c.nA)}; falta pasarlos a gramos con ${f(c.a.M)} g/mol.` },
            { id: 'masaB', v: c.nA * c.b.M, error: 'QM-MASA-AJENA', siFuera: `Los ${f(c.nA)} mol de ${c.a.b} están bien; se pasan a gramos con la masa molar de ${c.a.b}, no la de ${c.b.b}.` },
          ], fG),
          solucion: { texto: `${f(mB)} g de ${c.b.b} son ${f(c.nB)} mol, que piden ${f(c.nA)} mol de ${c.a.b}.`, ecuacion: [`${f(c.nA)} · ${f(c.a.M)}`, ig(mA), gr(mA)] } };
      },
    };
  }

  // =====================================================================================================================
  // ---------- Idea 3: el reactivo que se acaba primero (otra Predice: qué queda en la caja) ----------
  // Objeto: el cohete con sus dos tanques. Juego: lupa de 2 H₂ + O₂ → 2 H₂O que reacciona sola, paquete por paquete (la de
  // la unidad vieja, ahora con la paleta de elementos). Errores: ES20 (limita el que está en menor cantidad), ES21 (el de
  // menor coeficiente), ES22 (se acaban los dos), ES25 (en el dibujo, los reactivos se gastan uno a uno; BQ16), ES8 (los
  // coeficientes son lo que hay), ES9 (el sobrante va en la ecuación).
  function limitante(h, o) {
    const veces = Math.floor(Math.min(h / 2, o) + 1e-9), aguaN = 2 * veces;
    return { veces, agua: aguaN, sobraH: h - aguaN, sobraO: o - veces, lim: h / 2 < o ? 'H₂' : o < h / 2 ? 'O₂' : 'ninguno' };
  }
  const caja = (titulo, ps, cnt) => ({ titulo, forma: 'caja', particulas: ps, cuenta: cnt });
  const limitanteFig = (h, o) => {
    const L = limitante(h, o);
    return lupa([caja('Antes', [{ e: 'H2', n: h }, { e: 'O2', n: o }], [{ e: 'H2', texto: `H₂: ${h}` }, { e: 'O2', texto: `O₂: ${o}` }]),
      caja('Después', [{ e: 'H2O', n: L.agua }, { e: 'H2', n: L.sobraH, resalta: true }, { e: 'O2', n: L.sobraO, resalta: true }], [{ e: 'H2O', texto: `H₂O: ${L.agua}` }, ...(L.sobraH ? [{ e: 'H2', texto: `H₂: ${L.sobraH}` }] : []), ...(L.sobraO ? [{ e: 'O2', texto: `O₂: ${L.sobraO}` }] : [])])],
    { alt: `Lupa (un modelo): ${h} H₂ y ${o} O₂ forman ${L.agua} H₂O; sobran ${L.sobraH} H₂ y ${L.sobraO} O₂, con aro.` });
  };
  const paquetes = (h, o) => limitante(h, o).veces;
  const hechos = (h, o, t) => Math.min(paquetes(h, o), Math.floor(t / 0.9));
  function limitanteT(h, o, t) {
    const P = paquetes(h, o), p = hechos(h, o, t);
    if (p === P) return limitanteFig(h, o);
    return lupa([caja('Antes', [{ e: 'H2', n: h }, { e: 'O2', n: o }], [{ e: 'H2', texto: `H₂: ${h}` }, { e: 'O2', texto: `O₂: ${o}` }]),
      caja('Reaccionando', [{ e: 'H2O', n: 2 * p }, { e: 'H2', n: h - 2 * p }, { e: 'O2', n: o - p }], [{ e: 'H2O', texto: `H₂O: ${2 * p}` }])],
    { alt: `Lupa (un modelo): de ${h} H₂ y ${o} O₂ ya se formaron ${2 * p} H₂O; quedan ${h - 2 * p} H₂ y ${o - p} O₂.` });
  }
  const NH3 = R('N2 + H2 -> NH3');
  const cajaNH3 = (titulo, nN, nH, nP, extra = {}) => caja(titulo, [{ e: 'NH3', n: nP }, { e: 'N2', n: nN, resalta: !!extra.aro }, { e: 'H2', n: nH, resalta: !!extra.aro }],
    [...(nP ? [{ e: 'NH3', texto: `NH₃: ${nP}` }] : []), ...(nN ? [{ e: 'N2', texto: `N₂: ${nN}` }] : []), ...(nH ? [{ e: 'H2', texto: `H₂: ${nH}` }] : [])]);
  // Predice de la idea 3: 3 N₂ y 6 H₂. Veces: 3/1 y 6/3; limita el H₂ (2 veces): 4 NH₃ y sobra 1 N₂.
  const P3 = (() => { const N = 3, H = 6, v = Math.min(N / 1, H / 3); return { N, H, v, P: 2 * v, sN: N - v, sH: H - 3 * v, unoN: N - v, unoH: H - v }; })();
  // Ejemplos de la idea 3. Revisado aparte (verif/ejemplos.py): veces, limitante, producto y sobrante de cada caso.
  // Letras correctas de nivel 3: E, A, D, C, B.
  function limCaso(ec, cantA, cantB) {
    const r = R(ec), [A, B] = r.esp.filter(e => e.reactivo), va = cantA / A.c, vb = cantB / B.c, v = Math.min(va, vb);
    const lim = va < vb ? A : vb < va ? B : null, exc = lim === A ? B : lim === B ? A : null;
    const prods = r.esp.filter(e => !e.reactivo).map(e => ({ e, n: e.c * v }));
    const sobra = exc ? (exc === A ? cantA : cantB) - exc.c * v : 0;
    return { r, A, B, va, vb, v, lim, exc, prods, sobra, cantA, cantB };
  }
  const EJEMPLOS_LI = (() => {
    const E = [];
    const veces = c => [{ frac: [String(f(c.cantA)), String(c.A.c)] }, ig(c.va), f(c.va), SEP, { frac: [String(f(c.cantB)), String(c.B.c)] }, ig(c.vb), f(c.vb)];
    const cualLim = (nivel, titulo, ec, a, b, und, ctx) => { const c = limCaso(ec, a, b);
      return { nivel, titulo, enunciado: `${ctx ? `${ctx} ` : ''}En ${c.r.txt} hay ${f(a)} ${und} de ${c.A.b} y ${f(b)} de ${c.B.b}. ¿Cuál reactivo limita?`, datos: [D_BAL, D_VECES],
        solucion: [{ texto: 'Cada reactivo se divide entre su coeficiente: así se sabe para cuántas veces de la ecuación alcanza.', ecuacion: veces(c) },
          { texto: c.lim ? `El menor es el de ${c.lim.b}: se acaba primero${c.lim === (a >= b ? c.A : c.B) ? ', aunque hay más' : ''}.` : 'Los dos alcanzan para lo mismo: se acaban a la vez.' }],
        respuesta: [c.lim ? `El ${c.lim.b}` : 'Ninguno: se acaban los dos'] }; };
    E.push(cualLim(1, 'El que se acaba', 'H2 + O2 -> H2O', 6, 2, 'moléculas'));
    {
      const r = R('N2 + H2 -> NH3');
      E.push({ nivel: 1, titulo: 'Veces que alcanza', enunciado: `En ${r.txt} hay 12 mol de H₂. ¿Para cuántas veces de la ecuación alcanza el H₂?`, datos: [D_BAL, D_VECES],
        solucion: [{ texto: 'Cada vez que ocurre la ecuación se gastan 3 mol de H₂.', ecuacion: [{ frac: ['12', '3'] }, ' = 4'] }], respuesta: ['4 veces'] });
    }
    E.push(cualLim(1, 'Proporción justa', 'CO + O2 -> CO2', 8, 4, 'moléculas'));
    E.push(cualLim(1, 'Más moles no basta', 'Na + O2 -> Na2O', 6, 3, 'mol'));
    {
      const c = limCaso('H2 + O2 -> H2O', 4, 5);
      E.push({ nivel: 1, titulo: 'Moléculas de agua', enunciado: `En una caja hay 4 moléculas de H₂ y 5 de O₂, que reaccionan según ${c.r.txt}. ¿Cuántas moléculas de agua se forman?`, datos: [D_BAL, D_VECES],
        solucion: [{ texto: 'El H₂ alcanza para 2 veces y el O₂ para 5: limita el H₂, y cada vez se forman 2 H₂O.', ecuacion: ['2 · 2 = ', Mo('4 moléculas')] }], respuesta: [Mo('4 moléculas de H₂O')] });
    }
    const prodSobra = (titulo, ec, a, b, ctx) => { const c = limCaso(ec, a, b), p = c.prods[0];
      return { nivel: 2, titulo, enunciado: `${ctx ? `${ctx} ` : ''}En ${c.r.txt} hay ${f(a)} mol de ${c.A.b} y ${f(b)} mol de ${c.B.b}. ¿Cuántos moles de ${p.e.b} se forman y cuánto sobra?`, datos: [D_BAL, D_VECES, D_SOBRA],
        solucion: [{ texto: `Limita el ${c.lim.b}: alcanza para menos veces.`, ecuacion: veces(c) },
          { texto: `Se forman ${p.e.c} de ${p.e.b} por vez, y del ${c.exc.b} se gastan ${c.exc.c} por vez.`, ecuacion: [`${f(c.v)} · ${p.e.c}`, ig(p.n), mo(p.n), SEP, `${f(c.exc === c.A ? a : b)} − ${f(c.v)} · ${c.exc.c}`, ig(c.sobra), mo(c.sobra)] }],
        respuesta: [mo(p.n), ` de ${p.e.b}; ${c.sobra === 1 ? "sobra" : "sobran"} `, mo(c.sobra), ` de ${c.exc.b}`] }; };
    E.push(prodSobra('Amoniaco y sobrante', 'N2 + H2 -> NH3', 5, 12));
    E.push(prodSobra('El gas de la cocina', 'CH4 + O2 -> CO2 + H2O', 3, 5));
    {
      E.push({ nivel: 2, titulo: 'La ecuación no cambia', enunciado: 'En un frasco hay 3 moléculas de Cl₂ y 8 de H₂. Al final hay 6 de HCl y 5 de H₂. ¿Qué ecuación describe la reacción?', datos: ['La ecuación solo lleva lo que reacciona y lo que se forma', D_BAL],
        solucion: [{ texto: 'Reaccionaron 3 Cl₂ con 3 H₂ y se formaron 6 HCl: la proporción es 1 : 1 : 2. Los 5 H₂ que sobran no reaccionaron, así que no van en la ecuación.' }],
        respuesta: ['H₂ + Cl₂ → 2 HCl'] });
    }
    E.push(prodSobra('Trióxido de azufre', 'SO2 + O2 -> SO3', 6, 5));
    E.push(prodSobra('Óxido de hierro', 'Fe + O2 -> Fe2O3', 10, 6));
    // Nivel 3 (letras E, A, D, C, B).
    {
      const r = R('N2 + H2 -> NH3');
      const ops = ['El N₂, porque hay menos moles', 'El N₂, porque su coeficiente es 1', 'Ninguno: se acaban los dos', 'El NH₃, porque es el producto', 'El H₂, aunque hay más moles de él'];
      E.push({ nivel: 3, titulo: '¿Cuál limita?', enunciado: `En una planta de fertilizantes, ${r.txt}. Hay 4 mol de N₂ y 10 mol de H₂. ¿Cuál reactivo limita?`, datos: [D_BAL, D_VECES], alternativas: ops,
        solucion: [{ texto: 'El N₂ alcanza para 4 veces y el H₂ para 10/3, unas 3,3: limita el H₂, aunque hay más moles de él.', ecuacion: [{ frac: ['4', '1'] }, ' = 4', SEP, { frac: ['10', '3'] }, ' ≈ 3,3'] },
          { texto: ['La ', letra('A'), ' compara moles sin dividir; la ', letra('B'), ' mira solo el coeficiente; la ', letra('C'), ' supone que nada sobra, y la ', letra('D'), ' confunde reactivo con producto.'] }],
        respuesta: [letra('E')] });
    }
    {
      const c = limCaso('Al + Cl2 -> AlCl3', 5, 6), p = c.prods[0];
      const al = alternativas(p.n, [{ v: 5, por: 'calcula con el Al, que sobra' }, { v: 11, por: 'suma los moles de los reactivos' }, { v: 2, por: 'copia el coeficiente del producto' }, { v: 6, por: 'da los moles de Cl₂' }], 'A', fMol);
      E.push({ nivel: 3, titulo: 'El máximo de producto', enunciado: `En ${c.r.txt} hay 5 mol de Al y 6 mol de Cl₂. ¿Cuántos moles de AlCl₃ se forman como máximo?`, datos: [D_BAL, D_VECES], alternativas: al.alternativas,
        solucion: [{ texto: 'El Al alcanza para 2,5 veces y el Cl₂ para 2: limita el Cl₂.', ecuacion: veces(c) }, { texto: 'Cada vez se forman 2 AlCl₃.', ecuacion: ['2 · 2 = ', mo(p.n)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = limCaso('H2 + O2 -> H2O', 10, 4);
      const ops = ['8 mol de H₂O y nada más', '8 mol de H₂O y 6 mol de H₂', '2 mol de H₂O, 8 de H₂ y 3 de O₂', '8 mol de H₂O y 2 mol de H₂', '10 mol de H₂O'];
      E.push({ nivel: 3, titulo: 'Lo que queda en el reactor', enunciado: `En un reactor hay 10 mol de H₂ y 4 mol de O₂, que reaccionan según ${c.r.txt} hasta que uno se acaba. ¿Qué queda?`, datos: [D_BAL, D_VECES, D_SOBRA], alternativas: ops,
        solucion: [{ texto: 'El H₂ alcanza para 5 veces y el O₂ para 4: limita el O₂. Se forman 4 · 2 = 8 mol de agua y se gastan 4 · 2 = 8 mol de H₂: sobran 2.' },
          { texto: ['La ', letra('A'), ' supone que nada sobra; la ', letra('B'), ' gasta el H₂ uno a uno con el O₂; la ', letra('C'), ' hace la ecuación una sola vez, y la ', letra('E'), ' calcula con el H₂, que sobra.'] }],
        respuesta: [letra('D')] });
    }
    {
      const c = limCaso('CH4 + O2 -> CO2 + H2O', 4, 10);
      const al = alternativas(c.sobra, [{ v: 6, por: 'resta moles sin el coeficiente' }, { v: 8, por: 'da el O₂ que reacciona' }, { v: 0.5, por: 'divide 1 entre 2' }, { v: 1, por: 'resta las veces, 5 − 4' }], 'C', fMol);
      E.push({ nivel: 3, titulo: 'Moles que sobran', enunciado: `En ${c.r.txt} hay 4 mol de CH₄ y 10 mol de O₂. ¿Cuántos moles del reactivo en exceso sobran?`, datos: [D_BAL, D_VECES, D_SOBRA], alternativas: al.alternativas,
        solucion: [{ texto: 'El CH₄ alcanza para 4 veces y el O₂ para 5: limita el CH₄ y sobra O₂.', ecuacion: veces(c) }, { texto: 'Se gastan 4 · 2 = 8 mol de O₂.', ecuacion: ['10 − 8 = ', mo(c.sobra)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['3 N₂ + 12 H₂ → 6 NH₃ + 3 H₂', 'N₂ + 3 H₂ → 2 NH₃', 'N₂ + 4 H₂ → 2 NH₃ + H₂', 'N₂ + H₂ → NH₃', '3 N₂ + 9 H₂ → 6 NH₃'];
      E.push({ nivel: 3, titulo: 'La ecuación del frasco', enunciado: 'En un frasco hay 3 moléculas de N₂ y 12 de H₂. Al final hay 6 de NH₃ y 3 de H₂. ¿Cuál es la ecuación de la reacción, con los enteros más pequeños?', datos: ['La ecuación solo lleva lo que reacciona y lo que se forma', 'Se escriben los enteros más pequeños'], alternativas: ops,
        solucion: [{ texto: 'Reaccionaron 3 N₂ y 9 H₂ y se formaron 6 NH₃: 3 : 9 : 6 es 1 : 3 : 2. El H₂ que sobra no va en la ecuación.' },
          { texto: ['La ', letra('A'), ' y la ', letra('C'), ' escriben el H₂ que sobra; la ', letra('D'), ' no está balanceada, y la ', letra('E'), ' cuadra pero no usa los enteros más pequeños.'] }],
        respuesta: [letra('B')] });
    }
    return E;
  })();

  const limita = {
    id: 'reactivo-limitante',
    titulo: 'El reactivo que se acaba primero',
    pregunta: '¿Qué reactivo decide cuánto producto sale?',
    temas: ['Reactivo limitante y en exceso'],
    pieza: 'quim-particulas',
    aprendizaje: 'Limita el reactivo con menor cociente moles entre coeficiente; ese cociente dice cuántas veces ocurre la ecuación, y del otro sobra lo que no gastó.',
    actividad: 'Elegir cuántas moléculas de H₂ y de O₂ hay y ver cuál se acaba primero.',
    lee: {
      tarjetas: [
        { titulo: 'Los tanques del cohete', texto: 'Muchos cohetes llevan hidrógeno y oxígeno líquidos en dos tanques separados. En el motor se juntan y arden según la ecuación de abajo. Lo que se carga en cada tanque se calcula con cuidado.', ecuacion: ['2\u00a0H₂ + O₂ →\u00a02\u00a0H₂O'],
          pieza: 'quim-estequio', dibujo: OBJ('cohete', 'Un cohete de dos tanques') },
        { titulo: 'La receta y la despensa', texto: 'La ecuación es la receta: dice en qué proporción reaccionan las sustancias. Lo que hay en el tanque o en la caja es la despensa, y no tiene por qué estar en esa proporción.' },
        { titulo: 'Qué mirar', texto: 'En el juego eliges cuántas moléculas de H₂ y de O₂ hay. La reacción avanza paquete por paquete. Mira cuál se acaba primero y qué queda con aro.' },
      ],
    },
    ejemplos: EJEMPLOS_LI,
    juega: {
      consigna: 'Elige cuántas moléculas de H₂ y de O₂ hay. La ecuación 2 H₂ + O₂ → 2 H₂O ocurre sola, paquete por paquete; lo sobrante lleva aro.',
      mision: { texto: 'Haz que se acabe primero el reactivo del que hay más moléculas.', logrado: v => { const h = Math.round(v.h), o = Math.round(v.o); return h > o && h / 2 < o; },
        bien: 'Listo: hay más H₂, pero la ecuación pide 2 por cada O₂.' },
      voz: 'Arma paquetes de la ecuación hasta que algo se acabe.',
      leyenda: [{ s: 'H₂', t: 'hidrógeno: dos H' }, { s: 'O₂', t: 'oxígeno: dos O' }, { s: 'aro', t: 'lo que sobra, sin reaccionar' }],
      controles: [
        { id: 'h', etiqueta: 'H₂', min: 2, max: 10, paso: 1, inicio: 4, unidad: 'moléculas', decimales: 0 },
        { id: 'o', etiqueta: 'O₂', min: 1, max: 6, paso: 1, inicio: 4, unidad: 'moléculas', decimales: 0 },
        { id: 't', etiqueta: 'tiempo', min: 0, max: 7, paso: 0.1, inicio: 7, unidad: 's', decimales: 1, auto: { velocidad: 1 } },
      ],
      dibujo: v => limitanteT(Math.round(v.h), Math.round(v.o), v.t),
      lectura: v => {
        const h = Math.round(v.h), o = Math.round(v.o), L = limitante(h, o), P = paquetes(h, o), p = hechos(h, o, v.t);
        if (p < P) return [`Paquete ${p} de ${P}: ${2 * p} H₂O; quedan ${h - 2 * p} H₂ y ${o - p} O₂`];
        return [L.lim === 'ninguno' ? 'Se acaban los dos a la vez' : `Se acaba el ${L.lim}; sobran ${L.lim === 'H₂' ? `${L.sobraO} O₂` : `${L.sobraH} H₂`}`];
      },
      minimo: 3,
    },
    predice: {
      pieza: 'quim-particulas',
      pregunta: `En un frasco cerrado hay ${P3.N} moléculas de N₂ y ${P3.H} de H₂, que reaccionan según ${NH3.txt}. ¿Qué hay en el frasco cuando la reacción termina?`,
      datos: [D_BAL],
      voz: 'Arma paquetes de la ecuación, uno por uno.',
      opciones: [
        { id: 'c', texto: `${P3.P} NH₃ y ${P3.sN} N₂`, correcta: true },
        { id: 'uno', texto: `${P3.P} NH₃, ${P3.sN} N₂ y ${P3.unoH} H₂`, error: 'ES25', siFuera: `Los ${P3.P} NH₃ y el N₂ que sobra están bien contados. Pero cada vez que se gasta un N₂ se gastan 3 H₂, no uno: los ${P3.H} H₂ se acaban.` },
        { id: 'todo', texto: 'Solo NH₃: no sobra nada', error: 'ES22', siFuera: `Es cierto que se forma NH₃, pero para gastar los ${P3.N} N₂ harían falta ${3 * P3.N} H₂, y solo hay ${P3.H}: queda un N₂ sin pareja.` },
        { id: 'receta', texto: '2 NH₃, 2 N₂ y 3 H₂', error: 'ES8', siFuera: `Leíste bien la ecuación: 1 N₂ con 3 H₂ dan 2 NH₃. Pero la ecuación se repite mientras alcance: con ${P3.H} H₂ ocurre ${P3.v} ${(P3.v) === 1 ? 'vez' : 'veces'}, no una.` },
      ],
      dibujo: lupa([cajaNH3('Antes', P3.N, P3.H, 0), caja('Al final ?', [], [])], { alt: `Lupa (un modelo): ${P3.N} moléculas de N₂ y ${P3.H} de H₂ en una caja; la caja de después, vacía, con «?».` }),
      revelar: lupa([cajaNH3('Antes', P3.N, P3.H, 0), cajaNH3('Al final', P3.sN, 0, P3.P, { aro: true })], { alt: `Lupa: de ${P3.N} N₂ y ${P3.H} H₂ quedan ${P3.P} NH₃ y ${P3.sN} N₂ con aro, que sobra.` }),
      coincide: `Coincide: los ${P3.H} H₂ alcanzan para ${P3.v} ${(P3.v) === 1 ? 'vez' : 'veces'} la ecuación; se forman ${P3.P} NH₃ y sobra ${P3.sN} N₂.`,
      noCoincide: `Los ${P3.H} H₂ solo alcanzan para ${P3.v} ${(P3.v) === 1 ? 'vez' : 'veces'} la ecuación: ${P3.P} NH₃, y sobra ${P3.sN} N₂.`,
    },
    mira: {
      haz: ['Divide entre los coeficientes', 'Forma el amoniaco', 'Busca lo que sobra', 'Vuelve a la ecuación'],
      datos: lupa([
        caja('Antes', [{ e: 'N2', n: P3.N, desde: 1 }, { e: 'H2', n: P3.H, desde: 1 }], [{ e: 'N2', texto: `N₂: ${P3.N}`, desde: 1 }, { e: 'H2', texto: `H₂: ${P3.H}`, desde: 1 }]),
        caja('Después', [{ e: 'NH3', n: P3.P, desde: 3 }, { e: 'N2', n: P3.sN, resalta: true, desde: 4 }], [{ e: 'NH3', texto: `NH₃: ${P3.P}`, desde: 3 }, { e: 'N2', texto: `N₂: ${P3.sN}`, desde: 4 }]),
      ], { alt: `Lupa: ${P3.N} N₂ y ${P3.H} H₂ antes; después, ${P3.P} NH₃ y ${P3.sN} N₂ que sobra.` }).datos,
      voz: 'Dividamos cada cantidad entre su coeficiente.',
      pasos: [
        { estado: { corte: 1 }, texto: `Hay ${P3.N} moléculas de N₂ y ${P3.H} de H₂.`, ecuacion: [NH3.txt] },
        { estado: { corte: 2 }, texto: 'Cada reactivo entre su coeficiente: ¿para cuántas veces de la ecuación alcanza?', ecuacion: [{ frac: [String(P3.N), '1'] }, ` = ${P3.N}`, SEP, { frac: [String(P3.H), '3'] }, ` = ${P3.H / 3}`] },
        { estado: { corte: 3 }, texto: `El menor, ${P3.v}, manda: la ecuación ocurre ${P3.v} ${(P3.v) === 1 ? 'vez' : 'veces'} y el H₂ es el limitante.`, ecuacion: [`${P3.v} · 2 = ${P3.P} NH₃`] },
        { estado: { corte: 4 }, texto: `Del N₂ se gastan ${P3.v}, uno por vez; sobra ${P3.sN}. Es el reactivo en exceso.`, ecuacion: [`${P3.N} − ${P3.v} · 1 = ${P3.sN} N₂`] },
        { estado: { corte: 4 }, texto: 'La ecuación no cambia. El N₂ que sobra está en el frasco, pero no se escribe en la ecuación.', ecuacion: [NH3.txt] },
      ],
    },
    regla: {
      texto: 'Cada reactivo alcanza para tantas veces la ecuación como sus moles divididos entre su coeficiente, coef. Limita el que alcanza para menos veces: se acaba primero y decide cuánto producto sale. Del otro sobra lo que tenía menos lo que gastó en esa proporción. Lo que sobra no se escribe en la ecuación.',
      ecuacion: ['veces = menor de ', { frac: [sb(n_, 'A'), sb(NU, 'A')] }, ' y ', { frac: [sb(n_, 'B'), sb(NU, 'B')] }, SEP, sb(n_, 'producto'), ' = veces · ', sb(NU, 'producto')],
      condicion: 'se comparan los moles divididos entre el coeficiente, no los moles sueltos, la masa ni el coeficiente solo; si los dos cocientes son iguales, la mezcla está en proporción estequiométrica y los dos se acaban a la vez.',
      voz: 'Divide antes de comparar.',
    },
  };
  // «En el mundo» de la idea 3: la proporción de Redfield (106 C : 16 N : 1 P, en moles); el nutriente que falta limita
  // a las algas. Redfield, American Scientist 1958;46:205-221. La pregunta: 80 mol de N y 10 de P → limita el N (80/16 = 5
  // contra 10/1 = 10), aunque hay más moles de él. Sin el N₂ y el H₂ de Predice ni el agua del juego.
  const RF = { N: 80, P: 10 };
  limita.mundo = {
    hecho: 'Las algas crecen hasta que se acaba un nutriente',
    parrafos: [
      'Las algas microscópicas que flotan en lagos y mares, el fitoplancton, arman su cuerpo con carbono, nitrógeno y fósforo. El oceanógrafo Alfred Redfield notó en 1934 que los toman casi siempre en la misma proporción, como si siguieran una receta.',
      ['En moles, esa proporción es', { linea: ['106 C : 16 N : 1 P'] },
        'Cuando a un lago le llega fósforo de detergentes o de fertilizantes, el nutriente que frenaba a las algas deja de faltar. Entonces se multiplican hasta cubrir el agua y le quitan la luz a las plantas del fondo.'],
    ],
    pregunta: {
      texto: `En un lago hay ${RF.N} mol de nitrógeno y ${RF.P} mol de fósforo disponibles para las algas. Con la proporción 16 N : 1 P, ¿cuál nutriente limita su crecimiento?`,
      opciones: [
        { id: 'c', texto: 'El nitrógeno, aunque hay más moles de él', correcta: true },
        { id: 'menos', texto: 'El fósforo, porque hay menos moles', error: 'ES20', siFuera: `Es cierto que hay menos moles de fósforo, pero las algas piden 16 de nitrógeno por cada uno de fósforo: ${RF.N} mol de N alcanzan para menos.` },
        { id: 'coef', texto: 'El fósforo, porque en la proporción lleva 1', error: 'ES21', siFuera: 'El 1 solo dice la proporción. Hay que dividir lo que hay de cada nutriente entre su número de la proporción y comparar.' },
        { id: 'nada', texto: 'Ninguno: las algas usan todo', error: 'ES22', siFuera: 'Las algas usan los dos nutrientes juntos, es cierto, pero solo se acaban los dos a la vez si están justo en la proporción 16 : 1.' },
      ],
      porque: `El nitrógeno alcanza para ${RF.N}/16 = ${RF.N / 16} ${(RF.N / 16) === 1 ? 'vez' : 'veces'} la proporción y el fósforo para ${RF.P}/1 = ${RF.P}. El nitrógeno se acaba primero: limita, y sobra fósforo.`,
    },
    fuente: 'Redfield, «The biological control of chemical factors in the environment», American Scientist 1958;46:205-221.',
  };
  {
    const AT3 = ['N2 + H2 -> NH3', 'CO + O2 -> CO2', 'Al + Cl2 -> AlCl3', 'C3H8 + O2 -> CO2 + H2O', 'Fe + Cl2 -> FeCl3', 'H2 + Cl2 -> HCl', 'Mg + O2 -> MgO', 'C2H4 + O2 -> CO2 + H2O'];
    const RES3 = ['Na + Cl2 -> NaCl', 'H2S + O2 -> SO2 + H2O', 'P4 + O2 -> P4O10', 'C2H6 + O2 -> CO2 + H2O', 'Zn + O2 -> ZnO'];
    // Cantidades que no están en proporción y que no repiten la Predice (3 N₂ y 6 H₂) ni los ejemplos.
    const cantidades = (ec, r) => {
      const rr = R(ec), [A, B] = rr.esp.filter(e => e.reactivo);
      for (let k = 0; k < 50; k++) {
        const a = A.c * r.ent(1, 5) + (r() < 0.5 ? 0 : A.c), b = B.c * r.ent(1, 5);
        if (a / A.c !== b / B.c && !(ec === 'N2 + H2 -> NH3' && a === 3 && b === 6)) return [a, b];
      }
      return [A.c * 2, B.c * 5];
    };
    const veces = c => [{ frac: [f(c.cantA), String(c.A.c)] }, ig(c.va), f(c.va), SEP, { frac: [f(c.cantB), String(c.B.c)] }, ig(c.vb), f(c.vb)];
    limita.resuelve = {
      generar(s) {
        const ec = RES3[idx(s, RES3.length)], [a, b] = cantidades(ec, azar(s + 900)), c = limCaso(ec, a, b), p = c.prods[0];
        return { enunciado: `En ${c.r.txt} hay ${a} mol de ${c.A.b} y ${b} mol de ${c.B.b}. ¿Cuántos moles de ${p.e.b} se forman y cuánto sobra del reactivo en exceso?`, datos: [D_BAL, D_VECES, D_SOBRA],
          pasos: [
            { tipo: 'pide', texto: `Se piden los moles de ${p.e.b} y lo que sobra del otro reactivo.` },
            { tipo: 'datos', texto: `Hay ${a} mol de ${c.A.b} (coeficiente ${c.A.c}) y ${b} mol de ${c.B.b} (coeficiente ${c.B.c}).` },
            { tipo: 'regla', texto: 'Cada reactivo se divide entre su coeficiente; el menor cociente es el limitante y dice cuántas veces ocurre la ecuación.' },
            { tipo: 'cuentas', texto: `Limita el ${c.lim.b}: la ecuación ocurre ${f(c.v)} ${(c.v) === 1 ? 'vez' : 'veces'}.`, ecuacion: veces(c) },
            { tipo: 'cuentas', texto: `Producto: ${p.e.c} por vez. Del ${c.exc.b} se gastan ${c.exc.c} por vez.`, ecuacion: [`${f(c.v)} · ${p.e.c}`, ig(p.n), mo(p.n), SEP, `${f(c.exc === c.A ? a : b)} − ${f(c.v)} · ${c.exc.c}`, ig(c.sobra), mo(c.sobra)] },
            { tipo: 'sentido', texto: `El ${c.lim.b} se gasta entero y del ${c.exc.b} queda algo: así se reconoce al limitante.` },
          ],
          respuesta: [mo(p.n), ` de ${p.e.b}; ${c.sobra === 1 ? "sobra" : "sobran"} `, mo(c.sobra), ` de ${c.exc.b}`] };
      },
    };
    limita.ahoraTu = {
      voz: 'Divide entre el coeficiente antes de comparar.',
      generar(s) {
        const tipo = ['cual', 'producto', 'sobra', 'ecuacion'][idx(s, 4)], k = Math.floor(s / 4), ec = AT3[idx(k + s, AT3.length)], r = azar(s), [a, b] = cantidades(ec, r), c = limCaso(ec, a, b);
        const base = `En ${c.r.txt} hay ${a} mol de ${c.A.b} y ${b} mol de ${c.B.b}.`;
        const solV = { texto: `${c.A.b} alcanza para ${f(c.va)} ${(c.va) === 1 ? 'vez' : 'veces'} y ${c.B.b} para ${f(c.vb)}: limita el ${c.lim.b}.`, ecuacion: veces(c) };
        if (tipo === 'cual') {
          const menorN = a < b ? c.A : c.B, menorC = c.A.c < c.B.c ? c.A : c.B.c < c.A.c ? c.B : null;
          const ops = [{ id: 'c', texto: `El ${c.lim.b}`, correcta: true }];
          if (menorN !== c.lim) ops.push({ id: 'menos', texto: `El ${menorN.b}, porque hay menos moles`, error: 'ES20', siFuera: `Es cierto que hay menos moles de ${menorN.b}, pero la ecuación pide ${menorN.c} de él y ${c.exc === menorN ? c.lim.c : c.exc.c} del otro: hay que dividir entre los coeficientes.` });
          if (menorC && menorC !== c.lim && !ops.some(o => o.texto.startsWith(`El ${menorC.b}`))) ops.push({ id: 'coef', texto: `El ${menorC.b}, porque su coeficiente es menor`, error: 'ES21', siFuera: 'El coeficiente solo dice la proporción. Lo que decide es cuánto hay de cada uno dividido entre su coeficiente.' });
          ops.push({ id: 'nada', texto: 'Ninguno: se acaban los dos', error: 'ES22', siFuera: `Se acabarían los dos solo si ${f(c.va)} y ${f(c.vb)} fueran iguales; aquí uno alcanza para menos veces.` });
          if (ops.length < 3) ops.push({ id: 'exceso', texto: `El ${c.exc.b}`, error: 'ES20', siFuera: `Del ${c.exc.b} hay para ${f(c.exc === c.A ? c.va : c.vb)} ${(c.exc === c.A ? c.va : c.vb) === 1 ? 'vez' : 'veces'}, más que del ${c.lim.b}: el ${c.exc.b} sobra.` });
          return { pregunta: `${base} ¿Cuál reactivo limita?`, datos: [D_BAL, D_VECES], opciones: ops, solucion: solV };
        }
        if (tipo === 'producto') {
          const p = c.prods[0];
          return { pregunta: `${base} ¿Cuántos moles de ${p.e.b} se forman como máximo?`, datos: [D_BAL, D_VECES],
            opciones: opciones(p.n, [
              { id: 'otro', v: Math.max(c.va, c.vb) * p.e.c, error: 'ES20', siFuera: `Calculaste bien con un reactivo, pero con el ${c.exc.b}, que sobra. El que manda es el ${c.lim.b}, que se acaba primero.` },
              { id: 'menor', v: Math.min(a, b) * p.e.c, error: 'ES21', siFuera: 'Elegiste al de menos moles sin dividir entre los coeficientes; el producto lo fija el menor cociente entre moles y coeficiente.' },
              { id: 'suma', v: a + b, error: 'ES14', siFuera: 'Los moles no pasan de los reactivos a los productos: se conservan los átomos, no los moles.' },
              { id: 'coef', v: p.e.c, error: 'ES8', siFuera: `El ${p.e.c} es el coeficiente del producto; la ecuación ocurre ${f(c.v)} ${(c.v) === 1 ? 'vez' : 'veces'}.` },
            ], fMol),
            solucion: { texto: `${solV.texto} Se forman ${p.e.c} por vez.`, ecuacion: [`${f(c.v)} · ${p.e.c}`, ig(p.n), mo(p.n)] } };
        }
        if (tipo === 'sobra') {
          const tiene = c.exc === c.A ? a : b, gasta = c.exc.c * c.v;
          return { pregunta: `${base} ¿Cuántos moles del reactivo en exceso sobran?`, datos: [D_BAL, D_VECES, D_SOBRA],
            opciones: opciones(c.sobra, [
              { id: 'reacciona', v: gasta, error: 'QM-SOBRA-REACCIONA', siFuera: `Calculaste bien cuánto ${c.exc.b} reacciona, ${f(gasta)} mol; lo que sobra es lo que había menos eso.` },
              { id: 'resta', v: Math.abs(a - b), error: 'ES21', siFuera: 'Restar los moles de los dos reactivos no sirve: se gastan en la proporción de sus coeficientes, no uno a uno.' },
              { id: 'uno', v: tiene - c.v, error: 'ES25', siFuera: `Restaste bien lo gastado de lo que había, pero gastaste un ${c.exc.b} por vez; la ecuación gasta ${c.exc.c} por vez.` },
              { id: 'todo', v: tiene, error: 'ES22', siFuera: `Ese es todo el ${c.exc.b} que había; una parte sí reacciona con el ${c.lim.b}.` },
              { id: 'veces', v: Math.abs(c.va - c.vb), error: 'QM-SOBRA-VECES', siFuera: `La diferencia de veces está bien, ${f(Math.abs(c.va - c.vb))}; pero cada vez gasta ${c.exc.c} mol de ${c.exc.b}: hay que multiplicar.` },
            ], fMol),
            solucion: { texto: `${solV.texto} Del ${c.exc.b} se gastan ${f(gasta)} mol.`, ecuacion: [`${f(tiene)} − ${f(gasta)}`, ig(c.sobra), mo(c.sobra)] } };
        }
        // La ecuación de lo que pasó (ES9): la ecuación no lleva lo que sobra ni las cantidades de la caja.
        const ecTxt = c.r.txt, sob = `${f(c.sobra)} ${c.exc.b}`;
        const conSobra = `${f(a)} ${c.A.b} + ${f(b)} ${c.B.b} → ${c.prods.map(p => `${f(p.n)} ${p.e.b}`).join(' + ')} + ${sob}`;
        const sinBal = `${c.A.b} + ${c.B.b} → ${c.prods.map(p => p.e.b).join(' + ')}`;
        const ops = [{ id: 'c', texto: ecTxt, correcta: true }, { id: 'sobra', texto: conSobra, error: 'ES9', siFuera: `Contaste bien lo que hay al final, pero el ${c.exc.b} que sobra no reaccionó: no va en la ecuación, que solo dice la proporción.` }];
        if (sinBal !== ecTxt) ops.push({ id: 'sinbal', texto: sinBal, error: 'ES12', siFuera: 'Esas son las sustancias correctas, pero sin balancear: los átomos no cuadran a los dos lados.' });
        return { pregunta: `En un frasco hay ${a} mol de ${c.A.b} y ${b} mol de ${c.B.b}. Al final hay ${c.prods.map(p => `${f(p.n)} mol de ${p.e.b}`).join(' y ')}, y sobran ${f(c.sobra)} mol de ${c.exc.b}. ¿Qué ecuación describe la reacción?`,
          datos: ['La ecuación solo lleva lo que reacciona y lo que se forma', 'Se escriben los enteros más pequeños'], opciones: ops,
          solucion: { texto: `Lo que reaccionó va en la proporción de la ecuación; lo que sobra queda en el frasco, fuera de ella.`, ecuacion: [ecTxt] } };
      },
    };
  }

  // =====================================================================================================================
  // ---------- Idea 4 (nueva): lo que se forma y lo que sobra, en gramos ----------
  // Objeto: el tubo con hierro y azufre. Juego: la balanza de Fe + S → FeS, antes y después. Errores: ES15 (el producto
  // pesa la suma de los reactivos aunque uno sobre), ES20 (limita el de menos gramos), ES8, QM-SOBRA-REACCIONA (dar lo que
  // reacciona en vez de lo que sobra; trampa de San Marcos), ES22.
  const FES = R('Fe + S -> FeS'), M_FE = FES.de('Fe').M, M_S = FES.de('S').M, M_FES = FES.de('FeS').M;
  function hierro(mFe, mS) {
    const nFe = mFe / M_FE, nS = mS / M_S, v = Math.min(nFe, nS), lim = nFe < nS ? 'Fe' : nS < nFe ? 'S' : null;
    return { nFe, nS, v, lim, mP: v * M_FES, sobraFe: mFe - v * M_FE, sobraS: mS - v * M_S };
  }
  const balanzaFe = (mFe, mS, extra = {}) => {
    const h = hierro(mFe, mS), despues = [{ t: 'FeS', m: h.mP }];
    if (h.sobraFe > 1e-9) despues.push({ t: 'Fe', m: h.sobraFe, sobra: true });
    if (h.sobraS > 1e-9) despues.push({ t: 'S', m: h.sobraS, sobra: true });
    return { pieza: 'quim-estequio', datos: Object.assign({ vista: 'balanza', escala: 112 + 64, filas: [{ titulo: 'Antes', tramos: [{ t: 'Fe', m: mFe }, { t: 'S', m: mS }] }, { titulo: 'Después', tramos: despues }] }, extra), estado: {} };
  };
  const P4 = (() => { const c = { mH: 10, mO: 64 }, nH = c.mH / 2, nO = c.mO / 32, v = Math.min(nH / 2, nO); return Object.assign(c, { nH, nO, v, mA: 2 * v * 18, sobraH: c.mH - 2 * v * 2 }); })();
  const balanzaP4 = (despues, extra = {}) => ({ pieza: 'quim-estequio', datos: Object.assign({ vista: 'balanza', filas: [{ titulo: 'Antes', tramos: [{ t: 'H₂', m: P4.mH }, { t: 'O₂', m: P4.mO }] }, ...(despues ? [{ titulo: 'Después', tramos: [{ t: 'H₂O', m: P4.mA, desde: despues }, { t: 'H₂', m: P4.sobraH, sobra: true, desde: despues + 1 }], desde: despues }] : [])] }, extra), estado: {} });
  function masaLim(ec, mA, mB) {
    const r = R(ec), [A, B] = r.esp.filter(e => e.reactivo), nA = mA / A.M, nB = mB / B.M, va = nA / A.c, vb = nB / B.c, v = Math.min(va, vb);
    const lim = va < vb ? A : B, exc = lim === A ? B : A, mExc = exc === A ? mA : mB;
    const prods = r.esp.filter(e => !e.reactivo).map(e => ({ e, n: e.c * v, m: e.c * v * e.M }));
    const reacExc = exc.c * v * exc.M;
    return { r, A, B, mA, mB, nA, nB, va, vb, v, lim, exc, prods, reacExc, sobra: mExc - reacExc };
  }
  // Ejemplos de la idea 4. Revisado aparte (verif/ejemplos.py). Letras correctas de nivel 3: D, B, E, A, C.
  const EJEMPLOS_EX = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Lo que sobra', enunciado: 'Había 50 g de azufre y reaccionaron 32 g. ¿Qué masa de azufre sobra?', datos: [D_SOBRA],
      solucion: [{ texto: 'Lo que sobra es lo que había menos lo que reaccionó.', ecuacion: ['50 − 32 = ', gr(18)] }], respuesta: [gr(18)] });
    {
      const h = hierro(56, 40);
      E.push({ nivel: 1, titulo: 'La balanza cuadra', enunciado: `En el tubo había 56 g de hierro y 40 g de azufre. Al final hay ${f(h.mP)} g de FeS y azufre que no reaccionó. ¿Cuánto azufre sobra?`, datos: ['En un sistema cerrado la masa total se conserva'],
        solucion: [{ texto: 'La masa total de antes es la de después, contando lo que sobra.', ecuacion: [`56 + 40 = ${f(h.mP)} + `, gr(h.sobraS)] }], respuesta: [gr(h.sobraS)] });
    }
    E.push({ nivel: 1, titulo: 'Producto con el limitante', enunciado: 'En C + O₂ → CO₂ el limitante es el carbono, y hay 1 mol de él. ¿Qué masa de CO₂ se forma?', datos: [D_BAL, dMasas('CO2')],
      solucion: [{ texto: 'El producto se calcula con el limitante: 1 mol de C da 1 mol de CO₂.', ecuacion: ['1 · 44 = ', gr(44)] }], respuesta: [gr(44)] });
    E.push({ nivel: 1, titulo: 'Moles que sobran, en gramos', enunciado: 'Al terminar una reacción sobran 0,5 mol de O₂. ¿Qué masa de O₂ sobra?', datos: [dMasas('O2'), 'm = n · M'],
      solucion: [{ texto: 'Los moles que sobran se pasan a gramos con la masa molar.', ecuacion: ['0,5 · 32 = ', gr(16)] }], respuesta: [gr(16)] });
    {
      const h = hierro(56, 48);
      E.push({ nivel: 1, titulo: 'Comparar en moles', enunciado: 'Se calientan 56 g de hierro con 48 g de azufre: Fe + S → FeS. ¿Cuál reactivo limita?', datos: [D_BAL, D_NM, dMasas('Fe', 'S')],
        solucion: [{ texto: 'Los dos coeficientes son 1: se comparan los moles.', ecuacion: [{ frac: ['56', '56'] }, ' = ', mo(h.nFe), SEP, { frac: ['48', '32'] }, ' = ', mo(h.nS)] }, { texto: 'Hay menos moles de hierro: limita el hierro, aunque hay más gramos de él.' }],
        respuesta: ['El hierro'] });
    }
    // Lector en frío (1 dic, tarjeta 11): el resuelto muestra el paso de gramos a moles y de dónde salen los gramos que reaccionan.
    const aMoles = c => [{ frac: [f(c.mA), f(c.A.M)] }, ig(c.nA), mo(c.nA), SEP, { frac: [f(c.mB), f(c.B.M)] }, ig(c.nB), mo(c.nB)];
    const veces = c => [{ frac: [f(c.nA), String(c.A.c)] }, ig(c.va), f(c.va), SEP, { frac: [f(c.nB), String(c.B.c)] }, ig(c.vb), f(c.vb)];
    const gasta = c => `${f(c.v)} · ${c.exc.c} = ${f(c.exc.c * c.v)} mol, que pesan ${f(c.exc.c * c.v)} · ${f(c.exc.M)}${ig(c.reacExc)}${f(c.reacExc)} g`;
    const prodSobra = (titulo, ec, mA, mB, ctx) => { const c = masaLim(ec, mA, mB), p = c.prods[0];
      return { nivel: 2, titulo, enunciado: `${ctx ? `${ctx} ` : ''}Reaccionan ${f(mA)} g de ${c.A.b} con ${f(mB)} g de ${c.B.b}: ${c.r.txt}. ¿Qué masa de ${p.e.b} se forma y cuánto sobra?`, datos: [D_BAL, D_NM, D_VECES, D_SOBRA, dMasas(...c.r.esp.map(e => e.f))],
        solucion: [{ texto: 'Primero, cada masa a moles con su masa molar.', ecuacion: aMoles(c) },
          { texto: `Entre sus coeficientes: limita el ${c.lim.b}, que alcanza para ${f(c.v)} ${c.v === 1 ? 'vez' : 'veces'}.`, ecuacion: veces(c) },
          { texto: `Con el limitante, ${f(p.n)} mol de ${p.e.b}. Del ${c.exc.b} reaccionan ${gasta(c)}.`, ecuacion: [`${f(p.n)} · ${f(p.e.M)}`, ig(p.m), gr(p.m), SEP, `${f(c.exc === c.A ? mA : mB)} − ${f(c.reacExc)}`, ig(c.sobra), gr(c.sobra)] }],
        respuesta: [gr(p.m), ` de ${p.e.b}; ${c.sobra === 1 ? "sobra" : "sobran"} `, gr(c.sobra), ` de ${c.exc.b}`] }; };
    E.push(prodSobra('Hierro de sobra', 'Fe + S -> FeS', 70, 32));
    E.push(prodSobra('Magnesio en oxígeno', 'Mg + O2 -> MgO', 36, 32));
    E.push(prodSobra('Amoniaco con sobrante', 'N2 + H2 -> NH3', 56, 9));
    E.push(prodSobra('Cal apagada', 'CaO + H2O -> Ca(OH)2', 112, 54, 'La cal viva se apaga con agua.'));
    E.push(prodSobra('Sal de mesa', 'Na + Cl2 -> NaCl', 92, 71));
    // Nivel 3 (letras D, B, E, A, C).
    const conAlt = (titulo, ec, mA, mB, pide, L, malas, ctx) => { const c = masaLim(ec, mA, mB), p = c.prods[0], bien = pide === 'sobra' ? c.sobra : pide === 'total' ? c.prods.reduce((a, x) => a + x.m, 0) : p.m;
      const al = alternativas(bien, malas(c), L, fG);
      const pregunta = pide === 'sobra' ? `¿Qué masa del reactivo en exceso sobra?` : pide === 'total' ? '¿Qué masa de productos se forma en total?' : `¿Qué masa de ${p.e.b} se forma como máximo?`;
      return { nivel: 3, titulo, enunciado: `${ctx ? `${ctx} ` : ''}Reaccionan ${f(mA)} g de ${c.A.b} con ${f(mB)} g de ${c.B.b}: ${c.r.txt}. ${pregunta}`, datos: [D_BAL, D_NM, D_VECES, D_SOBRA, dMasas(...c.r.esp.map(e => e.f))], alternativas: al.alternativas,
        solucion: [{ texto: 'Primero, cada masa a moles con su masa molar.', ecuacion: aMoles(c) },
          { texto: `Entre sus coeficientes: limita el ${c.lim.b}, que alcanza para ${f(c.v)} ${c.v === 1 ? 'vez' : 'veces'}.`, ecuacion: veces(c) },
          pide === 'sobra' ? { texto: `Del ${c.exc.b} reaccionan ${gasta(c)}; sobra el resto.`, ecuacion: [`${f(c.exc === c.A ? mA : mB)} − ${f(c.reacExc)}`, ig(c.sobra), gr(c.sobra)] }
            : pide === 'total' ? { texto: `Con el limitante: ${c.prods.map(x => `${f(x.n)} mol de ${x.e.b}`).join(' y ')}.`, ecuacion: [c.prods.map(x => `${f(x.n)} · ${f(x.e.M)}`).join(' + '), ig(bien), gr(bien)] }
              : { texto: `Con el limitante, ${f(p.n)} mol de ${p.e.b}.`, ecuacion: [`${f(p.n)} · ${f(p.e.M)}`, ig(p.m), gr(p.m)] },
          al.explica], respuesta: al.respuesta }; };
    E.push(conAlt('Amoniaco: el de menos gramos', 'N2 + H2 -> NH3', 84, 24, 'producto', 'D', c => [{ v: c.nB / 3 * 2 * 17, por: 'calcula con el H₂ por tener menos gramos' }, { v: 108, por: 'suma las masas de los reactivos' }, { v: 34, por: 'toma los 2 mol de la ecuación' }, { v: c.v * 17, por: 'olvida el 2 del NH₃' }]));
    E.push(conAlt('Lo que sobra, no reacciona', 'Al + Cl2 -> AlCl3', 81, 213, 'sobra', 'B', c => [{ v: c.reacExc, por: 'da el aluminio que reacciona' }, { v: 81, por: 'da todo el aluminio' }, { v: 213 - 81, por: 'resta las masas de los reactivos' }, { v: (c.va - c.vb) * 27, por: 'multiplica la diferencia de veces por 27 sin el 2 del Al' }]));
    E.push(conAlt('Agua de examen', 'H2 + O2 -> H2O', 6, 64, 'producto', 'E', c => [{ v: 70, por: 'suma las masas de los reactivos' }, { v: 2 * 2 * 18, por: 'calcula con el O₂, que sobra' }, { v: c.v * 18, por: 'olvida el 2 del agua' }, { v: 36, por: 'toma los 2 mol de la ecuación' }]));
    E.push(conAlt('La balanza del metano', 'CH4 + O2 -> CO2 + H2O', 32, 96, 'total', 'A', c => [{ v: 128, por: 'suma también el CH₄ que sobra' }, { v: c.prods[0].m, por: 'cuenta solo el CO₂' }, { v: 2 * 44 + 4 * 18, por: 'calcula con el CH₄, que sobra' }, { v: c.sobra, por: 'da lo que sobra' }]));
    E.push(conAlt('Zinc en ácido', 'Zn + HCl -> ZnCl2 + H2', 13, 21.9, 'sobra', 'C', c => [{ v: c.reacExc, por: 'da el HCl que reacciona' }, { v: 21.9 - 13, por: 'resta las masas de los reactivos' }, { v: c.sobra / 36.5 * 65, por: 'pasa los moles que sobran con la masa molar del Zn' }, { v: 21.9, por: 'da todo el HCl' }]));
    return E;
  })();

  const exceso = {
    id: 'exceso',
    titulo: 'Lo que se forma y sobra',
    pregunta: '¿Con qué reactivo se calcula el producto, y cuánto pesa lo que sobra?',
    temas: ['Reactivo limitante y en exceso'],
    pieza: 'quim-estequio',
    aprendizaje: 'El producto sale del limitante; la masa sobrante es la inicial menos la que reacciona, y la masa total se conserva contando lo que sobra.',
    actividad: 'Elegir las masas de hierro y azufre y comparar la balanza de antes y después.',
    lee: {
      tarjetas: [
        { titulo: 'Hierro con azufre', texto: 'Si se calientan limaduras de hierro con azufre en polvo, la mezcla brilla y queda un sólido negro, el sulfuro de hierro. Se pesa antes y después.', ecuacion: [FES.txt],
          pieza: 'quim-estequio', dibujo: OBJ('hierro', 'Hierro y azufre en el tubo') },
        { titulo: 'Las masas molares', texto: 'Un mol de hierro pesa 56 g; uno de azufre, 32 g, y uno de FeS, 88 g. Cada mol de hierro reacciona con un mol de azufre.', ecuacion: [sb(M_, 'Fe'), ' = ', gm(56), SEP, sb(M_, 'S'), ' = ', gm(32)] },
        { titulo: 'Qué mirar', texto: 'La barra de arriba pesa lo que entra y la de abajo, lo que hay al final, a la misma escala. Lo que no reaccionó va punteado.' },
      ],
    },
    ejemplos: EJEMPLOS_EX,
    juega: {
      consigna: ['El hierro y el azufre forman sulfuro de hierro: Fe + S → FeS. Elige la masa, ', m_, ', de cada uno y compara antes y después.'],
      mision: { texto: 'Haz que sobren justo 8 g de azufre.', logrado: v => Math.abs(hierro(v.fe, v.s).sobraS - 8) < 1e-9,
        bien: 'Listo: sobran 8 g de azufre, y las dos barras miden lo mismo.' },
      voz: '56 g de hierro y 32 g de azufre son 1 mol cada uno.',
      leyenda: [{ s: m_, t: 'masa, en gramos' }, { s: 'punteado', t: 'lo que sobra, sin reaccionar' }, { s: 'FeS', t: 'sulfuro de hierro, el producto' }],
      controles: [
        { id: 'fe', etiqueta: 'Fe', color: 'c-o', min: 28, max: 112, paso: 28, inicio: 56, unidad: 'g', decimales: 0 },
        { id: 's', etiqueta: 'S', color: 'c-o', min: 16, max: 64, paso: 8, inicio: 32, unidad: 'g', decimales: 0 },
      ],
      dibujo: v => balanzaFe(v.fe, v.s),
      lectura: v => { const h = hierro(v.fe, v.s); return h.lim ? [`Se acaba el ${h.lim === 'Fe' ? 'hierro' : 'azufre'}: `, Ms(`${f(h.mP)} g`), ` de FeS y sobran `, Ms(`${f(h.lim === 'Fe' ? h.sobraS : h.sobraFe)} g`)] : ['No sobra nada: ', Ms(`${f(h.mP)} g`), ' de FeS']; },
      minimo: 3,
    },
    predice: {
      pieza: 'quim-estequio',
      pregunta: `Se mezclan ${P4.mH} g de H₂ con ${P4.mO} g de O₂ y reaccionan según 2 H₂ + O₂ → 2 H₂O hasta que uno se acaba. ¿Qué masa de agua se forma?`,
      datos: [dMasas('H2', 'O2', 'H2O'), D_BAL],
      voz: 'Primero a moles; después, quién se acaba.',
      opciones: [
        { id: 'c', texto: `${f(P4.mA)} g`, correcta: true },
        { id: 'suma', texto: `${P4.mH + P4.mO} g`, error: 'ES15', siFuera: `Es cierto que la masa se conserva, pero esa suma incluye ${f(P4.sobraH)} g de H₂ que no reaccionan: no forman agua.` },
        { id: 'menos', texto: `${f(P4.nH * 18)} g`, error: 'ES20', siFuera: `Elegiste el H₂ porque hay menos gramos, pero se comparan moles entre coeficientes: el H₂ alcanza para ${f(P4.nH / 2)} ${(P4.nH / 2) === 1 ? 'vez' : 'veces'} y el O₂ para ${f(P4.nO)}. Limita el O₂.` },
        { id: 'receta', texto: '36 g', error: 'ES8', siFuera: `Los 2 mol de agua de la ecuación pesan 36 g, bien calculado. Pero la ecuación se repite: con ${f(P4.nO)} mol de O₂ ocurre ${f(P4.v)} ${(P4.v) === 1 ? 'vez' : 'veces'}.` },
      ],
      dibujo: balanzaP4(0, { alt: `Balanza: antes, ${P4.mH} g de H₂ y ${P4.mO} g de O₂. Lo que hay después se busca.` }),
      revelar: balanzaP4(1, { alt: `Balanza: antes, ${P4.mH} g de H₂ y ${P4.mO} g de O₂; después, ${f(P4.mA)} g de agua y ${f(P4.sobraH)} g de H₂ que sobran.` }),
      coincide: `Coincide: limita el O₂; se forman ${f(P4.mA)} g de agua y sobran ${f(P4.sobraH)} g de H₂.`,
      noCoincide: `${P4.mO} g de O₂ son ${f(P4.nO)} mol y limitan: dan ${f(P4.mA)} g de agua, y sobran ${f(P4.sobraH)} g de H₂.`,
    },
    mira: {
      haz: ['Divide entre los coeficientes', 'Pesa el agua que se forma', 'Busca el H₂ que sobra', 'Compara las balanzas'],
      pieza: 'quim-estequio',
      datos: { vista: 'balanza', filas: [{ titulo: 'Antes', tramos: [{ t: 'H₂', m: P4.mH }, { t: 'O₂', m: P4.mO }] }, { titulo: 'Después', tramos: [{ t: 'H₂O', m: P4.mA, desde: 3 }, { t: 'H₂', m: P4.sobraH, sobra: true, desde: 4 }], desde: 3 }],
        alt: `Balanza: antes, ${P4.mH} g de H₂ y ${P4.mO} g de O₂; después, ${f(P4.mA)} g de agua y ${f(P4.sobraH)} g de H₂ que sobran.` },
      voz: 'A moles, quién limita, cuánto sale, cuánto sobra.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Primero, a moles: cada masa entre su masa molar.', ecuacion: [{ frac: [String(P4.mH), '2'] }, ' = ', mo(P4.nH), ' de H₂', SEP, { frac: [String(P4.mO), '32'] }, ' = ', mo(P4.nO), ' de O₂'] },
        { estado: { corte: 2 }, texto: 'Después, cada uno entre su coeficiente: el O₂ alcanza para menos veces y es el limitante, aunque hay más gramos de él.', ecuacion: [{ frac: [f(P4.nH), '2'] }, ` = ${f(P4.nH / 2)}`, SEP, { frac: [f(P4.nO), '1'] }, ` = ${f(P4.nO)}`] },
        { estado: { corte: 3 }, texto: 'El agua se calcula con el limitante: la ecuación ocurre 2 veces y forma 4 mol.', ecuacion: [`${f(P4.v)} · 2 = ${f(2 * P4.v)} mol`, SEP, `${f(2 * P4.v)} · 18 = `, gr(P4.mA)] },
        { estado: { corte: 4 }, texto: `Del H₂ reaccionan ${f(2 * P4.v)} mol, que pesan ${f(4 * P4.v)} g. Sobra el resto.`, ecuacion: [`${P4.mH} − ${f(4 * P4.v)} = `, gr(P4.sobraH)] },
        { estado: { corte: 4 }, texto: 'La balanza cuadra contando lo que sobra: lo de antes pesa lo mismo que lo de después.', ecuacion: [`${P4.mH} + ${P4.mO} = ${f(P4.mA)} + ${f(P4.sobraH)}`] },
      ],
    },
    regla: {
      texto: 'El producto teórico se calcula siempre con el limitante: sus moles, por la razón molar y por la masa molar del producto. La masa que sobra del otro reactivo es la que había menos la que reaccionó. La masa total se conserva si se cuenta lo que sobra.',
      ecuacion: [sb(m_, 'sobra'), ' = ', sb(m_, 'inicial'), ' − ', sb(m_, 'reacciona'), SEP, sb(m_, 'reactivos'), ' = ', sb(m_, 'productos'), ' + ', sb(m_, 'sobra')],
      condicion: 'se calcula con el limitante, nunca con el reactivo en exceso; y lo que sobra es lo que queda al final, no lo que reaccionó.',
      voz: 'Con el limitante se calcula; el otro sobra.',
    },
  };
  // «En el mundo» de la idea 4: los motores principales del transbordador quemaban con hidrógeno de sobra (razón de
  // mezcla de unos 6 kg de O₂ por kg de H₂; la ecuación pide 8). NASA, Space Shuttle Main Engine. La pregunta: con 1 kg de
  // H₂ y 6 de O₂ sobran 0,25 kg de H₂ (6000/32 = 187,5 mol de O₂ gastan 375 mol de H₂, 750 g). Sin las masas de Predice.
  const SH = (() => { const mH = 1000, mO = 6000, nO = mO / 32, gastaH = 2 * nO * 2; return { mH, mO, nO, gastaH, sobra: (mH - gastaH) / 1000, reac: gastaH / 1000, estq: 32 / 4 }; })();
  exceso.mundo = {
    hecho: 'Los motores del transbordador quemaban hidrógeno de más',
    parrafos: [
      ['Los tres motores principales del transbordador espacial de la NASA quemaban hidrógeno y oxígeno líquidos, según esta ecuación:', { linea: ['2\u00a0H₂ + O₂ →\u00a02\u00a0H₂O'] },
        `Por masa, la ecuación pide ${SH.estq} kg de oxígeno por cada kilo de hidrógeno, pero los motores recibían solo unos 6 kg de oxígeno por kilo.`],
      'Así el oxígeno se acababa primero y una parte del hidrógeno salía por la tobera sin quemarse. Ese gas tan liviano sale más rápido que el vapor de agua, y por eso el motor empujaba un poco mejor con hidrógeno de sobra.',
    ],
    pregunta: {
      texto: `Si en el motor entran 1 kg de H₂ y 6 kg de O₂, ¿qué reactivo sobra y cuánto?`,
      opciones: [
        { id: 'c', texto: `Sobran ${f(SH.sobra)} kg de H₂`, correcta: true },
        { id: 'oxigeno', texto: 'Sobra O₂, porque hay más kilos de él', error: 'ES20', siFuera: 'Es cierto que hay más kilos de oxígeno, pero se comparan moles entre coeficientes: 6 kg de O₂ alcanzan para menos veces que 1 kg de H₂.' },
        { id: 'nada', texto: 'No sobra nada: todo arde', error: 'ES22', siFuera: `Todo ardería solo si entraran ${SH.estq} kg de oxígeno por kilo de hidrógeno; con 6 kg, el oxígeno se acaba antes.` },
        { id: 'reacciona', texto: `Sobran ${f(SH.reac)} kg de H₂`, error: 'QM-SOBRA-REACCIONA', siFuera: `Calculaste bien el hidrógeno que reacciona, ${f(SH.reac)} kg. Lo que sobra es lo que había menos eso.` },
      ],
      porque: `6 kg de O₂ son ${f(SH.nO)} mol y gastan el doble de H₂, ${f(2 * SH.nO)} mol, que pesan ${f(SH.reac)} kg. De 1 kg de hidrógeno sobran ${f(SH.sobra)} kg.`,
    },
    fuente: 'NASA, «Space Shuttle Main Engine»: razón de mezcla oxígeno/hidrógeno de 6,0 en masa.',
  };
  {
    const AT4 = ['Fe + S -> FeS', 'Mg + O2 -> MgO', 'N2 + H2 -> NH3', 'Ca + O2 -> CaO', 'H2 + Cl2 -> HCl', 'Zn + S -> ZnS', 'Al + O2 -> Al2O3', 'Cu + S -> CuS'];
    const RES4 = ['Na + Cl2 -> NaCl', 'Ca + Cl2 -> CaCl2', 'C + O2 -> CO2', 'Mg + S -> MgS', 'Al + S -> Al2S3'];
    // Masas que salen en moles cómodos y no están en proporción; nunca los 10 g y 64 g de Predice.
    const masas = (ec, r) => {
      const rr = R(ec), [A, B] = rr.esp.filter(e => e.reactivo);
      for (let k = 0; k < 60; k++) {
        const na = A.c * (r.ent(2, 8) / 2), nb = B.c * (r.ent(2, 8) / 2);
        if (Math.abs(na / A.c - nb / B.c) > 1e-9) return [na * A.M, nb * B.M];
      }
      return [A.c * A.M, 2 * B.c * B.M];
    };
    const enMoles = c => [{ frac: [f(c.nA), String(c.A.c)] }, ig(c.va), f(c.va), SEP, { frac: [f(c.nB), String(c.B.c)] }, ig(c.vb), f(c.vb)];
    exceso.resuelve = {
      generar(s) {
        const ec = RES4[idx(s, RES4.length)], [mA, mB] = masas(ec, azar(s + 900)), c = masaLim(ec, mA, mB), p = c.prods[0];
        return { enunciado: `Reaccionan ${f(mA)} g de ${c.A.b} con ${f(mB)} g de ${c.B.b}: ${c.r.txt}. ¿Qué masa de ${p.e.b} se forma y cuánto sobra del reactivo en exceso?`, datos: [D_BAL, D_NM, D_VECES, D_SOBRA, dMasas(...c.r.esp.map(e => e.f))],
          pasos: [
            { tipo: 'pide', texto: `Se piden la masa de ${p.e.b} y la masa que sobra del otro reactivo.` },
            { tipo: 'datos', texto: `${f(mA)} g de ${c.A.b} son ${f(c.nA)} mol, y ${f(mB)} g de ${c.B.b}, ${f(c.nB)} mol.` },
            { tipo: 'regla', texto: 'Se dividen los moles de cada reactivo entre su coeficiente: el menor es el limitante. El producto sale del limitante; lo que sobra es lo que había menos lo que reaccionó.' },
            { tipo: 'cuentas', texto: `Limita el ${c.lim.b}.`, ecuacion: enMoles(c) },
            { tipo: 'cuentas', texto: `Se forman ${f(p.n)} mol de ${p.e.b}; del ${c.exc.b} reaccionan ${f(c.reacExc)} g.`, ecuacion: [`${f(p.n)} · ${f(p.e.M)}`, ig(p.m), gr(p.m), SEP, `${f(c.exc === c.A ? mA : mB)} − ${f(c.reacExc)}`, ig(c.sobra), gr(c.sobra)] },
            { tipo: 'sentido', texto: `La balanza cuadra: ${f(mA)} + ${f(mB)} = ${f(p.m)} + ${f(c.sobra)}.` },
          ],
          respuesta: [gr(p.m), ` de ${p.e.b}; ${c.sobra === 1 ? "sobra" : "sobran"} `, gr(c.sobra), ` de ${c.exc.b}`] };
      },
    };
    exceso.ahoraTu = {
      voz: 'Con el limitante se calcula; lo que sobra se resta.',
      generar(s) {
        const tipo = ['producto', 'sobra', 'balanza'][idx(s, 3)], k = Math.floor(s / 3), ec = AT4[idx(k + s, AT4.length)], [mA, mB] = masas(ec, azar(s)), c = masaLim(ec, mA, mB), p = c.prods[0];
        const base = `Reaccionan ${f(mA)} g de ${c.A.b} con ${f(mB)} g de ${c.B.b}: ${c.r.txt}.`, datos = [D_BAL, D_NM, D_VECES, D_SOBRA, dMasas(...c.r.esp.map(e => e.f))];
        const lim = `limita el ${c.lim.b} (la ecuación alcanza para ${f(c.va)} con el ${c.A.b} y para ${f(c.vb)} con el ${c.B.b})`;
        if (tipo === 'producto') {
          const conExc = Math.max(c.va, c.vb) * p.e.c * p.e.M;
          return { pregunta: `${base} ¿Qué masa de ${p.e.b} se forma como máximo?`, datos,
            opciones: opciones(p.m, [
              { id: 'suma', v: mA + mB, error: 'ES15', siFuera: `La masa se conserva, es cierto, pero la suma incluye ${f(c.sobra)} g de ${c.exc.b} que no reaccionan.` },
              { id: 'exceso', v: conExc, error: 'ES20', siFuera: `Calculaste bien un producto, pero con el ${c.exc.b}, que sobra. Hay que hacerlo con el que se acaba primero.` },
              { id: 'sinCoef', v: c.v * p.e.M, error: 'ES8', siFuera: `Las veces están bien, ${f(c.v)}; falta multiplicar por el ${p.e.c} del ${p.e.b}.` },
            ].filter(d => Math.abs(d.v - p.m) > 1e-9), fG),
            solucion: { texto: `En moles, ${lim}: se forman ${f(p.n)} mol de ${p.e.b}.`, ecuacion: [`${f(p.n)} · ${f(p.e.M)}`, ig(p.m), gr(p.m)] } };
        }
        if (tipo === 'sobra') {
          const tiene = c.exc === c.A ? mA : mB;
          return { pregunta: `${base} ¿Qué masa del reactivo en exceso sobra?`, datos,
            opciones: opciones(c.sobra, [
              { id: 'reacciona', v: c.reacExc, error: 'QM-SOBRA-REACCIONA', siFuera: `Calculaste bien lo que reacciona del ${c.exc.b}, ${f(c.reacExc)} g. Lo que sobra es lo que había menos eso.` },
              { id: 'resta', v: Math.abs(mA - mB), error: 'ES19', siFuera: 'Restar las masas de los reactivos no sirve: no reaccionan gramo a gramo, sino mol a mol según la ecuación.' },
              { id: 'todo', v: tiene, error: 'ES22', siFuera: `Ese es todo el ${c.exc.b} que había; una parte sí reacciona con el ${c.lim.b}.` },
            ], fG),
            solucion: { texto: `En moles, ${lim}. Del ${c.exc.b} reaccionan ${f(c.reacExc)} g.`, ecuacion: [`${f(tiene)} − ${f(c.reacExc)}`, ig(c.sobra), gr(c.sobra)] } };
        }
        const total = mA + mB;
        return { pregunta: `${base} Al final se pesa todo lo que hay en el recipiente cerrado. ¿Cuánto marca la balanza?`, datos: [...datos, 'En un sistema cerrado, la masa total se conserva'],
          opciones: opciones(total, [
            { id: 'producto', v: p.m, error: 'ES15', siFuera: `Ese es el ${p.e.b} formado; en el recipiente también quedan ${f(c.sobra)} g de ${c.exc.b} que sobran.` },
            { id: 'exceso', v: Math.max(c.va, c.vb) * p.e.c * p.e.M, error: 'ES20', siFuera: `Ese producto sale si se calcula con el ${c.exc.b}, que sobra; además, la balanza pesa todo lo que hay.` },
          ], fG),
          solucion: { texto: `En el recipiente quedan ${f(p.m)} g de ${p.e.b} y ${f(c.sobra)} g de ${c.exc.b}: lo mismo que entró.`, ecuacion: [`${f(p.m)} + ${f(c.sobra)}`, ig(total), gr(total)] } };
      },
    };
  }

  // =====================================================================================================================
  // ---------- Idea 5: pureza y rendimiento (conserva su Predice) ----------
  // Objeto: el saco de caliza. Juego: la barra de 100 g de caliza que pierde la impureza y lo que el horno no entrega (la
  // de la unidad vieja, con sus dos manijas). Auditoría Q05: la masa teórica sale de la parte pura y se multiplica SOLO
  // por el rendimiento. Errores: QM-SUMA-PCT (sumar los porcentajes), QM-IMPURO (la muestra como si fuera pura),
  // QM-TEORICO (olvidar el rendimiento), QM-DOBLE-PUREZA (la pureza dos veces, Q05), QM-REND-INV (dividir o multiplicar al
  // revés); todos hipótesis (estequiometria-ideas-erroneas.md, «Lo que no tiene respaldo»).
  const CAL = R('CaCO3 -> CaO + CO2'), M_CACO3 = CAL.de('CaCO3').M, M_CAO = CAL.de('CaO').M, RAZ_CAL = M_CAO / M_CACO3;
  const barra = (total, pur, ren, extra = {}) => Object.assign({
    total, sufijo: ' g', decimales: 1, color: 'o',
    tramos: [{ tipo: 'descuento', pct: 100 - pur, color: 'h' }, { tipo: 'descuento', pct: 100 - ren, color: 'h' }].filter(t => t.pct > 0),
    marca: 'queda',
  }, extra);
  // Geometría de barra-porcentaje para el gesto: la barra va de x = 10 a 310 con el total a 310; su centro en y = 60 y la
  // fila del primer pedazo en y = 103. Como x es fracción del total, la manija no depende de los gramos.
  const arrastresBarra = () => [
    // La manija de la pureza va 11 px dentro del pedazo punteado: en su borde tapaba la «g» del rótulo (lector en frío, 1 dic).
    { id: 'pureza', etiqueta: 'borde de la parte pura', color: 'c-h', donde: val => ({ x: Math.min(314, 21 + 3 * val.p), y: 103 }), mover: pt => ({ p: (pt.x - 21) / 3 }) },
    { id: 'rendimiento', etiqueta: 'final de la barra: lo que se obtiene', color: 'c-h', donde: val => ({ x: 10 + 300 * val.p * val.e / 1e4, y: 60 }),
      mover: (pt, val) => ({ e: 1e4 * (pt.x - 10) / (300 * Math.max(1, val.p)) }) },
  ];
  const P5 = (() => { const mm = 200, pur = 80, ren = 75, siPura = mm * RAZ_CAL, pura = mm * pur / 100, teo = pura * RAZ_CAL, real = teo * ren / 100; return { mm, pur, ren, siPura, pura, teo, real }; })();
  function purRen(ec, A, B, mMuestra, pur, ren) {
    const r = R(ec), a = r.de(A), b = r.de(B), pura = mMuestra * pur / 100, nA = pura / a.M, nB = nA * b.c / a.c, teo = nB * b.M, real = teo * ren / 100;
    return { r, a, b, mMuestra, pur, ren, pura, nA, nB, teo, real, siPura: mMuestra / a.M * b.c / a.c * b.M };
  }
  // Ejemplos de la idea 5. Revisado aparte (verif/ejemplos.py), con la prueba de que la pureza entra una sola vez (Q05).
  // Letras correctas de nivel 3: C, E, B, D, A.
  const EJEMPLOS_PR = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'La parte pura', enunciado: 'Una muestra de 250 g de caliza tiene 80 % de CaCO₃. ¿Qué masa de CaCO₃ puro contiene?', datos: [D_PUR],
      solucion: [{ texto: 'La pureza se aplica a la muestra.', ecuacion: ['250 · ', { frac: ['80', '100'] }, ' = ', gr(200)] }], respuesta: [gr(200)] });
    E.push({ nivel: 1, titulo: 'Lo que entrega el horno', enunciado: 'La masa teórica de un producto es 50 g y el rendimiento del proceso es 90 %. ¿Qué masa se obtiene de verdad?', datos: [D_REN],
      solucion: [{ texto: 'El rendimiento se aplica a la masa teórica.', ecuacion: ['50 · ', { frac: ['90', '100'] }, ' = ', gr(45)] }], respuesta: [gr(45)] });
    E.push({ nivel: 1, titulo: 'Rendimiento porcentual', enunciado: 'Se esperaban 40 g de producto y se obtuvieron 30 g. ¿Cuál fue el rendimiento?', datos: [D_RENP],
      solucion: [{ texto: 'Lo real entre lo teórico, por 100 %.', ecuacion: [{ frac: ['30', '40'] }, ' · 100 % = ', pc(75)] }], respuesta: [pc(75)] });
    E.push({ nivel: 1, titulo: 'Las impurezas', enunciado: 'Un mineral de 500 g tiene 70 % de la sustancia útil. ¿Cuánto pesan las impurezas?', datos: [D_PUR],
      solucion: [{ texto: 'La parte útil pesa 500 · 0,70 = 350 g; el resto es impureza.', ecuacion: ['500 − 350 = ', gr(150)] }], respuesta: [gr(150)] });
    E.push({ nivel: 1, titulo: 'Pureza de una muestra', enunciado: 'De 80 g de una muestra, 60 g son la sustancia pura. ¿Cuál es su pureza?', datos: ['pureza = masa pura / masa de la muestra × 100 %'],
      solucion: [{ texto: 'La parte pura entre la muestra, por 100 %.', ecuacion: [{ frac: ['60', '80'] }, ' · 100 % = ', pc(75)] }], respuesta: [pc(75)] });
    {
      const c = purRen('CaCO3 -> CaO + CO2', 'CaCO3', 'CaO', 125, 80, 100);
      E.push({ nivel: 2, titulo: 'Cal desde caliza impura', enunciado: 'En el horno se calcinan 125 g de caliza con 80 % de CaCO₃: CaCO₃ → CaO + CO₂. ¿Qué masa teórica de CaO se obtiene?', datos: [D_BAL, D_PUR, D_NM, dMasas('CaCO3', 'CaO')],
        solucion: [{ texto: 'Primero la parte pura; solo ella reacciona.', ecuacion: ['125 · 0,80 = ', gr(c.pura)] }, { texto: `${f(c.pura)} g de CaCO₃ son ${f(c.nA)} mol y dan ${f(c.nB)} mol de CaO.`, ecuacion: [`${f(c.nB)} · 56 = `, gr(c.teo)] }], respuesta: [gr(c.teo)] });
    }
    {
      const c = purRen('Mg + O2 -> MgO', 'Mg', 'MgO', 48, 100, 100), real = 60;
      E.push({ nivel: 2, titulo: 'Rendimiento del magnesio', enunciado: 'Arden 48 g de magnesio puro, 2 Mg + O₂ → 2 MgO, y se recogen 60 g de MgO. ¿Cuál fue el rendimiento?', datos: [D_BAL, D_NM, D_RENP, dMasas('Mg', 'MgO')],
        solucion: [{ texto: 'La masa teórica: 48 g de Mg son 2 mol, que dan 2 mol de MgO.', ecuacion: ['2 · 40 = ', gr(c.teo)] }, { texto: 'Lo real entre lo teórico.', ecuacion: [{ frac: [String(real), f(c.teo)] }, ' · 100 % = ', pc(real / c.teo * 100)] }], respuesta: [pc(real / c.teo * 100)] });
    }
    {
      const c = purRen('Fe2O3 + CO -> Fe + CO2', 'Fe2O3', 'Fe', 200, 100, 80);
      E.push({ nivel: 2, titulo: 'Hierro con rendimiento', enunciado: `En ${c.r.txt} se usan 200 g de Fe₂O₃ puro y el rendimiento es 80 %. ¿Qué masa de hierro se obtiene?`, datos: [D_BAL, D_NM, D_RAZ, D_REN, dMasas('Fe2O3', 'Fe')],
        solucion: [{ texto: `200 g de Fe₂O₃ son ${f(c.nA)} mol; dan el doble de Fe, ${f(c.nB)} mol: la masa teórica.`, ecuacion: [`${f(c.nB)} · 56 = `, gr(c.teo)] }, { texto: 'El rendimiento recorta la teórica.', ecuacion: [`${f(c.teo)} · 0,80 = `, gr(c.real)] }], respuesta: [gr(c.real)] });
    }
    E.push({ nivel: 2, titulo: 'Muestra que hace falta', enunciado: 'Se necesitan 160 g de CaCO₃ puro y la caliza disponible tiene 80 % de pureza. ¿Qué masa de caliza hay que pesar?', datos: [D_PUR],
      solucion: [{ texto: 'La parte pura es la muestra por 0,80; se despeja la muestra.', ecuacion: ['m · 0,80 = 160', SEP, 'm = ', { frac: ['160', '0,80'] }, ' = ', gr(200)] }], respuesta: [gr(200)] });
    E.push({ nivel: 2, titulo: 'Del real al teórico', enunciado: 'Con un rendimiento de 75 % se obtuvieron 42 g de producto. ¿Cuál era la masa teórica?', datos: [D_REN],
      solucion: [{ texto: 'La real es la teórica por 0,75; se despeja la teórica.', ecuacion: [{ frac: ['42', '0,75'] }, ' = ', gr(56)] }], respuesta: [gr(56)] });
    // Nivel 3 (letras C, E, B, D, A).
    {
      const c = purRen('Fe2O3 + CO -> Fe + CO2', 'Fe2O3', 'Fe', 200, 80, 90);
      const al = alternativas(c.real, [{ v: c.siPura * 0.9, por: 'trata el mineral como si fuera puro' }, { v: c.teo, por: 'olvida el rendimiento' }, { v: c.siPura * 0.7, por: 'resta los dos porcentajes juntos' }, { v: c.teo * 0.8 * 0.9, por: 'aplica la pureza dos veces' }], 'C', fG);
      E.push({ nivel: 3, titulo: 'Mineral de hierro', enunciado: `Se tratan 200 g de un mineral con 80 % de Fe₂O₃: ${c.r.txt}. El rendimiento es 90 %. ¿Qué masa de hierro se obtiene?`, datos: [D_BAL, D_NM, D_RAZ, D_PUR, D_REN, dMasas('Fe2O3', 'Fe')], alternativas: al.alternativas,
        solucion: [{ texto: `La parte pura: 200 · 0,80 = ${f(c.pura)} g de Fe₂O₃, que son ${f(c.nA)} mol y dan ${f(c.nB)} mol de Fe.`, ecuacion: [`${f(c.nB)} · 56 = `, gr(c.teo)] },
          { texto: 'La teórica ya sale de la parte pura: solo falta el rendimiento.', ecuacion: [`${f(c.teo)} · 0,90`, ig(c.real), gr(c.real)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = purRen('CaCO3 -> CaO + CO2', 'CaCO3', 'CaO', 250, 80, 100), real = 84, rend = real / c.teo * 100;
      const al = alternativas(rend, [{ v: real / c.siPura * 100, por: 'calcula la teórica con toda la caliza' }, { v: real / 250 * 100, por: 'divide entre la masa de caliza' }, { v: real / (c.teo * 0.8) * 100, por: 'aplica la pureza dos veces' }, { v: 80, por: 'confunde el rendimiento con la pureza' }], 'E', x => `${f(x)} %`);
      E.push({ nivel: 3, titulo: 'Rendimiento con caliza impura', enunciado: 'Se calcinan 250 g de caliza con 80 % de CaCO₃ y se obtienen 84 g de CaO: CaCO₃ → CaO + CO₂. ¿Cuál fue el rendimiento?', datos: [D_BAL, D_NM, D_PUR, D_RENP, dMasas('CaCO3', 'CaO')], alternativas: al.alternativas,
        solucion: [{ texto: `La parte pura, ${f(c.pura)} g, son ${f(c.nA)} mol de CaCO₃: la masa teórica de CaO es ${f(c.teo)} g.`, ecuacion: [`${f(c.nB)} · 56 = `, gr(c.teo)] },
          { texto: 'Lo real entre lo teórico.', ecuacion: [{ frac: [String(real), f(c.teo)] }, ' · 100 % = ', pc(rend)] }, al.explica], respuesta: [letra('E'), ', ', pc(rend)] });
    }
    {
      // Se quieren 56 g de Fe con 50 % de rendimiento, desde un mineral con 80 % de Fe₂O₃.
      const teo = 56 / 0.5, nFe = teo / 56, nOx = nFe / 2, mOx = nOx * 160, mMin = mOx / 0.8;
      const al = alternativas(mMin, [{ v: 56 / 56 / 2 * 160 / 0.8, por: 'olvida el rendimiento' }, { v: mOx, por: 'olvida la pureza' }, { v: 56 / 56 / 2 * 160 * 0.5 * 0.8, por: 'multiplica por los porcentajes en vez de dividir' }, { v: nFe * 160 / 0.8, por: 'olvida el 2 del Fe' }], 'B', fG);
      E.push({ nivel: 3, titulo: 'Mineral que hace falta', enunciado: 'Se quieren obtener 56 g de hierro con Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. El rendimiento es 50 % y el mineral tiene 80 % de Fe₂O₃. ¿Qué masa de mineral hace falta?', datos: [D_BAL, D_NM, D_RAZ, D_PUR, D_REN, dMasas('Fe2O3', 'Fe')], alternativas: al.alternativas,
        solucion: [{ texto: 'Al revés: con 50 % de rendimiento, la masa teórica debe ser el doble de lo que se quiere.', ecuacion: [{ frac: ['56', '0,50'] }, ' = ', gr(teo)] },
          { texto: `${f(teo)} g de Fe son ${f(nFe)} mol, que piden ${f(nOx)} mol de Fe₂O₃ puro, ${f(mOx)} g. El mineral tiene 80 % de eso.`, ecuacion: [{ frac: [f(mOx), '0,80'] }, ' = ', gr(mMin)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = purRen('Zn + HCl -> ZnCl2 + H2', 'Zn', 'H2', 50, 78, 100);
      const al = alternativas(c.teo, [{ v: c.siPura, por: 'trata la muestra como si fuera pura' }, { v: c.nB, por: 'da los moles de H₂' }, { v: c.teo * 0.78, por: 'aplica la pureza dos veces' }, { v: c.teo * 2, por: 'usa el 2 del HCl' }], 'D', fG);
      E.push({ nivel: 3, titulo: 'Zinc con impurezas', enunciado: `Una muestra de 50 g de zinc tiene 78 % de Zn y reacciona con ácido de sobra: ${c.r.txt}. ¿Qué masa de H₂ se libera?`, datos: [D_BAL, D_NM, D_PUR, dMasas('Zn', 'H2')], alternativas: al.alternativas,
        solucion: [{ texto: `La parte pura: 50 · 0,78 = ${f(c.pura)} g de Zn, que son ${f(c.nA)} mol y dan ${f(c.nB)} mol de H₂.`, ecuacion: [`${f(c.nB)} · 2`, ig(c.teo), gr(c.teo)] }, al.explica], respuesta: al.respuesta });
    }
    {
      // Se quieren 112 g de CaO, con caliza al 90 % y rendimiento 80 %.
      const teo = 112 / 0.8, mPura = teo / RAZ_CAL, mCal = mPura / 0.9;
      const al = alternativas(mCal, [{ v: 112 / RAZ_CAL * 0.8 / 0.9, por: 'multiplica por el rendimiento en vez de dividir' }, { v: 112 / RAZ_CAL, por: 'olvida los dos porcentajes' }, { v: mPura, por: 'olvida la pureza' }, { v: 112 / RAZ_CAL * 0.9 * 0.8, por: 'multiplica por los dos porcentajes' }], 'A', fG);
      E.push({ nivel: 3, titulo: 'Caliza para un pedido', enunciado: 'Un horno de cal debe entregar 112 g de CaO: CaCO₃ → CaO + CO₂. La caliza tiene 90 % de CaCO₃ y el rendimiento es 80 %. ¿Qué masa de caliza hace falta?', datos: [D_BAL, D_NM, D_PUR, D_REN, dMasas('CaCO3', 'CaO')], alternativas: al.alternativas,
        solucion: [{ texto: 'Al revés, paso por paso: la masa teórica de CaO, el CaCO₃ puro y la caliza.', ecuacion: [{ frac: ['112', '0,80'] }, ' = ', gr(teo), SEP, `${f(teo / 56)} · 100 = `, gr(mPura)] },
          { texto: 'La caliza tiene 90 % de CaCO₃.', ecuacion: [{ frac: [f(mPura), '0,90'] }, ig(mCal), gr(mCal)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const pureza = {
    id: 'pureza-rendimiento',
    titulo: 'Pureza y rendimiento',
    pregunta: '¿A qué se aplica la pureza y a qué el rendimiento?',
    temas: ['Rendimiento de una reacción', 'Reactivos impuros'],
    pieza: 'barra-porcentaje',
    aprendizaje: 'La pureza recorta el reactivo antes de la cuenta; el rendimiento recorta el producto teórico al final; cada porcentaje se aplica una vez.',
    actividad: 'Cambiar la pureza y el rendimiento y mirar qué parte recorta cada uno.',
    lee: {
      tarjetas: [
        { titulo: 'Caliza de cantera', texto: 'La piedra caliza es sobre todo carbonato de calcio, CaCO₃, mezclado con arcilla y arena. En el horno, solo el CaCO₃ se convierte en cal viva, el CaO, y suelta CO₂.', ecuacion: [CAL.txt],
          pieza: 'quim-estequio', dibujo: OBJ('caliza', 'La caliza y la balanza', { etiqueta: 'CaCO₃' }) },
        { titulo: 'Dos porcentajes', texto: 'La pureza dice qué parte de la muestra es la sustancia que reacciona. El rendimiento dice qué parte del producto máximo se obtiene de verdad: un horno nunca entrega todo.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la barra entera es lo que daría la caliza si fuera pura. Cambia los dos porcentajes y mira qué parte recorta cada uno.' },
      ],
    },
    ejemplos: EJEMPLOS_PR,
    juega: {
      consigna: ['100 g de caliza pura darían 56 g de CaO. Cambia la pureza y el rendimiento del horno, y mira la masa, ', m_, ', que sale.'],
      mision: { texto: 'Consigue justo 28 g de CaO.', logrado: v => Math.abs(100 * RAZ_CAL * v.p / 100 * v.e / 100 - 28) < 1e-9,
        bien: 'Listo: 28 g, la mitad de lo que daría la caliza pura.' },
      voz: 'Mira qué parte de la masa recorta cada porcentaje.',
      leyenda: [{ s: 'base', t: 'el CaO de 100 g de caliza pura' }, { s: m_, t: 'masa de CaO que sale' }, { s: 'pureza', t: 'parte de la caliza que es CaCO₃' }, { s: 'rendimiento', t: 'parte del máximo que entrega el horno' }],
      controles: [
        { id: 'p', etiqueta: 'Pureza', color: 'c-h', min: 50, max: 100, paso: 10, inicio: 80, unidad: '%', decimales: 0 },
        { id: 'e', etiqueta: 'Rendimiento', color: 'c-h', min: 50, max: 100, paso: 10, inicio: 100, unidad: '%', decimales: 0 },
      ],
      dibujo: v => ({ datos: barra(100 * RAZ_CAL, v.p, v.e), estado: { corte: 2 } }),
      lectura: v => [Pc(`${f(v.p)} %`), ' de pureza y ', Pc(`${f(v.e)} %`), ' de rendimiento: ', m_, ` = ${f(100 * RAZ_CAL * v.p / 100 * v.e / 100, 1)} g de CaO`],
      minimo: 3,
      arrastres: arrastresBarra(),
    },
    predice: {
      pieza: 'barra-porcentaje',
      pregunta: `${P5.mm} g de caliza con ${P5.pur} % de CaCO₃ se calientan en un horno de rendimiento ${P5.ren} %. ¿Qué masa de CaO se obtiene?`,
      datos: [dMasas('CaCO3', 'CaO'), 'CaCO₃ → CaO + CO₂ está balanceada'],
      voz: 'Decide a qué se aplica cada porcentaje.',
      opciones: [
        { id: 'c', texto: `${f(P5.real)} g`, correcta: true },
        { id: 'suma', texto: `${f(P5.siPura * (1 - 0.2 - 0.25))} g`, error: 'QM-SUMA-PCT', siFuera: 'Usaste bien los dos porcentajes, pero los restaste juntos, 20 % y 25 % del mismo total. El rendimiento se aplica a lo que quedó después de la pureza.' },
        { id: 'sin-pureza', texto: `${f(P5.siPura * 0.75)} g`, error: 'QM-IMPURO', siFuera: `Aplicaste bien el rendimiento, pero trataste la caliza como pura: solo ${f(P5.pura)} g de los ${P5.mm} g son CaCO₃.` },
        { id: 'sin-rend', texto: `${f(P5.teo)} g`, error: 'QM-TEORICO', siFuera: 'La parte pura está bien usada: ese es el máximo teórico. Pero el horno solo entrega el 75 % de ese máximo.' },
      ],
      dibujo: { datos: barra(P5.siPura, P5.pur, P5.ren), estado: { corte: 0 } },
      revelar: { datos: barra(P5.siPura, P5.pur, P5.ren), estado: { corte: 2, final: true } },
      coincide: `Coincide: la parte pura da ${f(P5.teo)} g teóricos y el horno entrega el 75 %: ${f(P5.real)} g.`,
      noCoincide: `Primero la pureza (${f(P5.teo)} g teóricos) y después el 75 % de eso: ${f(P5.real)} g.`,
    },
    mira: {
      haz: ['Saca lo que no es CaCO₃', 'Pásala por el horno', 'Multiplica los dos recortes'],
      datos: barra(P5.siPura, P5.pur, P5.ren),
      voz: 'Un porcentaje a la vez, sobre lo que queda.',
      pasos: [
        { estado: { corte: 0 }, texto: `Si los ${P5.mm} g fueran CaCO₃ puro, saldrían ${f(P5.siPura)} g de CaO: cada 100 g de CaCO₃ (1 mol) dan 56 g de CaO (1 mol).`, ecuacion: [`${P5.mm} · `, { frac: ['56', '100'] }, ' = ', gr(P5.siPura)] },
        { estado: { corte: 1 }, texto: `Pero solo el ${P5.pur} % es CaCO₃: ${f(P5.pura)} g. Con esa parte pura, la masa teórica de CaO baja a ${f(P5.teo)} g.`, ecuacion: [`${P5.mm} · 0,80 = ${f(P5.pura)}`, SEP, `${f(P5.pura)} · `, { frac: ['56', '100'] }, ' = ', gr(P5.teo)] },
        { estado: { corte: 2 }, texto: 'El horno entrega el 75 % de esa masa teórica. La pureza ya se usó: no se vuelve a aplicar.', ecuacion: [`${f(P5.teo)} · 0,75 = `, gr(P5.real)] },
        { estado: { corte: 2, final: true }, texto: 'Los dos recortes se multiplican, cada uno una vez; no se suman.', ecuacion: [`${f(P5.siPura)} · 0,80 · 0,75 = `, gr(P5.real)] },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q05): la pureza recorta la muestra
      // y deja la parte pura, con la que se calcula la masa teórica; el rendimiento recorta esa masa teórica. La prueba de la
      // unidad rehace las cuentas y falla si la pureza entra dos veces.
      texto: 'La pureza se aplica al reactivo, antes de la cuenta: solo la parte pura reacciona. Con ella se calcula la masa teórica del producto. El rendimiento se aplica al final, una sola vez, a esa masa teórica. Al revés, el rendimiento es la masa real entre la teórica, por 100 %.',
      ecuacion: [{ frac: [sb(m_, 'pura'), sb(m_, 'muestra')] }, ' = ', { frac: [Pc('pureza'), '100'] }, SEP, { frac: [sb(m_, 'real'), sb(m_, 'teórica')] }, ' = ', { frac: [Pc('rendimiento'), '100'] }],
      condicion: 'la masa teórica ya sale de la parte pura, así que se multiplica solo por el rendimiento: aplicar la pureza otra vez al producto la cuenta dos veces.',
      voz: 'Pureza al reactivo; rendimiento al producto.',
    },
  };
  // «En el mundo» de la idea 5: Cerro Verde (Arequipa) molió en 2023 unas 417 400 t de mineral por día (Buenaventura,
  // 20-F 2023) y produjo unos 1000 millones de libras de cobre (Freeport-McMoRan, 10-K 2023): de cada 100 kg de roca salen
  // unos 0,3 kg de cobre. La pregunta: con 0,5 % de cobre, 1 t de cobre pide 200 t de mineral.
  const CV = (() => { const tDia = 417400, lb = 1e9, t = lb * 0.45359237 / 1000, porCien = t / (tDia * 365) * 100; return { tDia, t, porCien }; })();
  const LEY = 0.5, tMin = 1 / (LEY / 100);
  pureza.mundo = {
    hecho: 'Una mina muele montañas para sacar poco cobre',
    parrafos: [
      `En 2023, la mina Cerro Verde, en Arequipa, molió en promedio unas ${f(CV.tDia, 0)} toneladas de roca por día. En todo el año produjo unos mil millones de libras de cobre, unas ${f(Math.round(CV.t / 1000) * 1000, 0)} toneladas.`,
      ['Si se reparte el cobre del año entre toda la roca molida, de cada 100 kg de roca salió apenas', { linea: [`≈ ${f(CV.porCien, 1)} kg de cobre`] },
        'Esa pureza tan baja explica los tajos enormes y los relaves: casi todo lo que sale de la mina es roca sin cobre que hay que moler, separar y guardar.'],
    ],
    pregunta: {
      texto: `Un mineral tiene ${f(LEY)} % de cobre. Si todo ese cobre se recuperara, ¿cuántas toneladas de mineral harían falta para obtener 1 t de cobre?`,
      opciones: [
        { id: 'c', texto: `${f(tMin)} t`, correcta: true },
        { id: 'div', texto: `${f(1 / LEY)} t`, error: 'QM-PCT-DECIMAL', siFuera: `Dividiste bien entre la pureza, pero entre ${f(LEY)} y no entre ${f(LEY / 100)}: un porcentaje se divide entre 100 antes de usarlo.` },
        { id: 'mult', texto: `${f(LEY / 100)} t`, error: 'QM-PUREZA-PRODUCTO', siFuera: 'Usaste la pureza, pero sobre el cobre: la pureza recorta el mineral, no el producto. Hace falta mucho más mineral que cobre.' },
        { id: 'diez', texto: `${f(tMin / 10)} t`, error: 'QM-PCT-DECIMAL', siFuera: `El camino es el correcto, dividir entre la pureza, pero ${f(LEY)} % es ${f(LEY / 100)} y no ${f(LEY / 10)}.` },
      ],
      porque: `La parte útil es el ${f(LEY)} % del mineral: masa de mineral × ${f(LEY / 100)} = 1 t. Por eso hacen falta 1 / ${f(LEY / 100)} = ${f(tMin)} t de mineral.`,
    },
    fuente: 'Buenaventura, formulario 20-F 2023 (Cerro Verde: 417 400 t/día); Freeport-McMoRan, 10-K 2023 (cobre producido).',
  };
  {
    const AT5 = [['CaCO3 -> CaO + CO2', 'CaCO3', 'CaO'], ['Fe2O3 + CO -> Fe + CO2', 'Fe2O3', 'Fe'], ['Zn + HCl -> ZnCl2 + H2', 'Zn', 'ZnCl2'], ['Mg + O2 -> MgO', 'Mg', 'MgO'],
      ['CuO + H2 -> Cu + H2O', 'CuO', 'Cu'], ['MgCO3 -> MgO + CO2', 'MgCO3', 'MgO']];
    const RES5 = [['ZnS + O2 -> ZnO + SO2', 'ZnS', 'ZnO'], ['CaCO3 -> CaO + CO2', 'CaCO3', 'CO2'], ['Fe2O3 + C -> Fe + CO2', 'Fe2O3', 'Fe'], ['Na2CO3 + HCl -> NaCl + H2O + CO2', 'Na2CO3', 'NaCl']];
    // La muestra es un número redondo (50 a 400 g), salvo en el problema al revés (`redonda` falso), donde la parte pura
    // es un número cómodo de moles y la muestra sale de ella.
    const caso = (lista, s, r, redonda = true) => {
      const [ec, A, B] = lista[idx(s, lista.length)], a = R(ec).de(A);
      let pur, ren, mm;
      for (let k = 0; k < 40; k++) { pur = 5 * r.ent(12, 19); ren = 5 * r.ent(12, 19); mm = redonda ? 50 * r.ent(1, 8) : a.c * a.M * r.ent(1, 4) / (pur / 100); if (!(mm === 200 && pur === 80 && ren === 75)) break; }
      return purRen(ec, A, B, Math.round(mm * 100) / 100, pur, ren);
    };
    pureza.resuelve = {
      generar(s) {
        const c = caso(RES5, s, azar(s + 900));
        return { enunciado: `Se tratan ${f(c.mMuestra)} g de una muestra con ${c.pur} % de ${c.a.b}: ${c.r.txt}. El rendimiento es ${c.ren} %. ¿Qué masa de ${c.b.b} se obtiene?`, datos: [D_BAL, D_NM, D_RAZ, D_PUR, D_REN, dMasas(c.a.f, c.b.f)],
          pasos: [
            { tipo: 'pide', texto: `Se pide la masa real de ${c.b.b}: la que de verdad se obtiene.` },
            { tipo: 'datos', texto: `La muestra pesa ${f(c.mMuestra)} g, pero solo el ${c.pur} % es ${c.a.b}. El proceso entrega el ${c.ren} % de lo teórico.` },
            { tipo: 'regla', texto: 'La pureza se aplica al reactivo; con la parte pura se calcula la masa teórica; el rendimiento se aplica una vez, a esa masa teórica.' },
            { tipo: 'cuentas', texto: `Parte pura y masa teórica de ${c.b.b}.`, ecuacion: [`${f(c.mMuestra)} · ${f(c.pur / 100)}`, ig(c.pura), gr(c.pura), SEP, `${f(c.nB)} mol · ${f(c.b.M)}`, ig(c.teo), gr(c.teo)] },
            { tipo: 'cuentas', texto: 'El rendimiento recorta la masa teórica.', ecuacion: [`${f(c.teo)} · ${f(c.ren / 100)}`, ig(c.real), gr(c.real)] },
            { tipo: 'sentido', texto: `La masa real es menor que la teórica, y la pureza se usó una sola vez, al principio.` },
          ],
          respuesta: [gr(c.real), ` de ${c.b.b}`] };
      },
    };
    pureza.ahoraTu = {
      pieza: 'barra-porcentaje',
      voz: 'Pureza al reactivo; rendimiento al producto.',
      generar(s) {
        const tipo = ['pura', 'real', 'rendimiento', 'muestra'][idx(s, 4)], k = Math.floor(s / 4), c = caso(AT5, k + s, azar(s), tipo !== 'muestra');
        const ec = `${c.r.txt}`, datos = [D_BAL, D_NM, D_RAZ, dMasas(c.a.f, c.b.f)];
        if (tipo === 'pura') {
          return { pregunta: `Una muestra de ${f(c.mMuestra)} g tiene ${c.pur} % de ${c.a.b}. ¿Qué masa de ${c.a.b} puro contiene?`, datos: [D_PUR],
            opciones: opciones(c.pura, [
              { id: 'impureza', v: c.mMuestra - c.pura, error: 'QM-PCT-COMPLEMENTO', siFuera: `Calculaste bien una parte de la muestra, pero la de las impurezas, ${100 - c.pur} %. La pura es el ${c.pur} %.` },
              { id: 'div', v: c.mMuestra / (c.pur / 100), error: 'QM-REND-INV', siFuera: 'Usaste bien la pureza, pero dividiste: la parte pura es menor que la muestra, así que se multiplica.' },
              { id: 'toda', v: c.mMuestra, error: 'QM-IMPURO', siFuera: 'Esa es toda la muestra; una parte son impurezas que no reaccionan.' },
            ], fG),
            solucion: { texto: 'La pureza se aplica a la muestra.', ecuacion: [`${f(c.mMuestra)} · ${f(c.pur / 100)}`, ig(c.pura), gr(c.pura)] } };
        }
        if (tipo === 'real') {
          return { pregunta: `Se tratan ${f(c.mMuestra)} g de una muestra con ${c.pur} % de ${c.a.b}: ${ec}. El rendimiento es ${c.ren} %. ¿Qué masa de ${c.b.b} se obtiene?`, datos: [...datos, D_PUR, D_REN],
            dibujo: { datos: barra(c.siPura, c.pur, c.ren), estado: { corte: 0 } },
            opciones: opciones(c.real, [
              { id: 'sin-rend', v: c.teo, error: 'QM-TEORICO', siFuera: `La parte pura está bien usada: ${f(c.teo)} g es la masa teórica. Falta el rendimiento del ${c.ren} %.` },
              { id: 'sin-pureza', v: c.siPura * c.ren / 100, error: 'QM-IMPURO', siFuera: `Aplicaste bien el rendimiento, pero trataste la muestra como pura: solo ${f(c.pura)} g son ${c.a.b}.` },
              { id: 'doble', v: c.real * c.pur / 100, error: 'QM-DOBLE-PUREZA', siFuera: 'Usaste los dos porcentajes, pero la pureza dos veces: la masa teórica ya sale de la parte pura y solo falta el rendimiento.' },
              { id: 'suma', v: c.siPura * (1 - (100 - c.pur) / 100 - (100 - c.ren) / 100), error: 'QM-SUMA-PCT', siFuera: 'Restaste los dos porcentajes juntos del mismo total. El rendimiento se aplica a lo que quedó después de la pureza.' },
            ], fG),
            solucion: { texto: `Parte pura: ${f(c.pura)} g, que dan ${f(c.teo)} g teóricos.`, ecuacion: [`${f(c.teo)} · ${f(c.ren / 100)}`, ig(c.real), gr(c.real)], dibujo: { datos: barra(c.siPura, c.pur, c.ren), estado: { corte: 2, final: true } } } };
        }
        if (tipo === 'rendimiento') {
          const real = Math.round(c.real * 10) / 10, rend = real / c.teo * 100;
          return { pregunta: `Se tratan ${f(c.mMuestra)} g de una muestra con ${c.pur} % de ${c.a.b}: ${ec}. Se obtienen ${f(real)} g de ${c.b.b}. ¿Cuál fue el rendimiento?`, datos: [...datos, D_PUR, D_RENP],
            opciones: opciones(rend, [
              { id: 'sin-pureza', v: real / c.siPura * 100, error: 'QM-IMPURO', siFuera: `Dividiste bien lo real entre lo teórico, pero calculaste la teórica con toda la muestra; solo reaccionan ${f(c.pura)} g.` },
              { id: 'doble', v: real / (c.teo * c.pur / 100) * 100, error: 'QM-DOBLE-PUREZA', siFuera: 'La teórica ya sale de la parte pura; volver a multiplicarla por la pureza la recorta dos veces.' },
              { id: 'inv', v: c.teo / real * 100, error: 'QM-REND-INV', siFuera: 'Usaste las dos masas correctas, pero al revés: lo real va arriba y lo teórico abajo.' },
            ], x => `${f(x, 1)} %`),
            solucion: { texto: `La parte pura, ${f(c.pura)} g, da ${f(c.teo)} g teóricos.`, ecuacion: [{ frac: [f(real), f(c.teo)] }, ' · 100 %', ig(rend, 1), Pc(`${f(rend, 1)} %`)] } };
        }
        // La muestra que hace falta para una masa real (al revés).
        // Todo sale de la masa que se lee (redondeada a centésimos): con Cu, 41,275 g se escribía 41,28 y la muestra no
        // cuadraba en la segunda cifra (auditoría, 1 dic).
        const quiere = v(c.real), kq = quiere / c.real, mm = c.mMuestra * kq, pura = c.pura * kq, teo = c.teo * kq;
        return { pregunta: `Se quieren obtener ${f(quiere)} g de ${c.b.b}: ${ec}. La muestra tiene ${c.pur} % de ${c.a.b} y el rendimiento es ${c.ren} %. ¿Qué masa de muestra hace falta?`, datos: [...datos, D_PUR, D_REN],
          opciones: opciones(mm, [
            { id: 'sin-rend', v: mm * c.ren / 100, error: 'QM-TEORICO', siFuera: `La pureza está bien usada, pero falta el rendimiento: como el proceso entrega el ${c.ren} %, hay que empezar con más.` },
            { id: 'sin-pureza', v: pura, error: 'QM-IMPURO', siFuera: `Ese es el ${c.a.b} puro que hace falta; la muestra trae impurezas, así que pesa más.` },
            { id: 'mult', v: pura * c.pur / 100 * c.ren / 100, error: 'QM-REND-INV', siFuera: 'Usaste los dos porcentajes, pero multiplicaste: al ir del producto a la muestra se divide entre cada uno.' },
          ], fG),
          solucion: { texto: `Teórica: ${f(quiere)} / ${f(c.ren / 100)}${igv(quiere / v(c.ren / 100), teo)}${f(teo)} g. Eso pide ${f(pura)} g de ${c.a.b} puro.`, ecuacion: [{ frac: [f(pura), f(c.pur / 100)] }, igv(v(pura) / v(c.pur / 100), mm), gr(mm)] } };
      },
    };
  }

  // =====================================================================================================================
  // ---------- Idea 6: equivalente y masa equivalente (conserva su Predice) ----------
  // Objeto: el frasco de antiácido. Juego: las fichas de un ácido o una base que entrega sus H⁺ u OH⁻ (la de la unidad
  // vieja). Errores: QM-EQ-FIJO (θ fijo por la fórmula), SO15 (multiplicar por θ), QM-THETA-ATOMO (contar un solo átomo en
  // una sal o un dicromato), todos hipótesis salvo SO15.
  const ACIDOS = {
    hcl: { texto: 'HCl', M: masaM('HCl'), th: 1, fichas: [{ t: 'H⁺', carga: 1, n: 1 }, { t: 'Cl⁻', carga: -1, n: 1 }], que: 'H⁺' },
    h2so4: { texto: 'H₂SO₄', M: masaM('H2SO4'), th: 2, fichas: [{ t: 'H⁺', carga: 1, n: 2 }, { t: 'SO₄²⁻', carga: -2, n: 1 }], que: 'H⁺' },
    h3po4: { texto: 'H₃PO₄', M: masaM('H3PO4'), th: 3, fichas: [{ t: 'H⁺', carga: 1, n: 3 }, { t: 'PO₄³⁻', carga: -3, n: 1 }], que: 'H⁺' },
    caoh2: { texto: 'Ca(OH)₂', M: masaM('Ca(OH)2'), th: 2, fichas: [{ t: 'Ca²⁺', carga: 2, n: 1 }, { t: 'OH⁻', carga: -1, n: 2 }], que: 'OH⁻' },
    aloh3: { texto: 'Al(OH)₃', M: masaM('Al(OH)3'), th: 3, fichas: [{ t: 'Al³⁺', carga: 3, n: 1 }, { t: 'OH⁻', carga: -1, n: 3 }], que: 'OH⁻' },
  };
  const salen = (k, t) => Math.max(0, Math.min(ACIDOS[k].th, Math.floor(t - 0.5)));
  const fichasT = (k, t) => { const A = ACIDOS[k], nn = salen(k, t); return { datos: { fichas: A.fichas.map(x => (x.t === A.que ? Object.assign({}, x, { n: x.n - nn }) : x)).filter(x => x.n > 0), neta: 'carga total', serif: true, alt: `${A.texto}: ya entregó ${nn} ${A.que} de ${A.th}.` }, estado: {} }; };
  const P6 = { M: masaM('H2SO4') };
  const meq = (fo, th) => masaM(fo) / th;
  // Ejemplos de la idea 6. Revisado aparte (verif/ejemplos.py). Letras correctas de nivel 3: B, D, C, A, E.
  const EJEMPLOS_EQ = (() => {
    const E = [];
    const unaMeq = (titulo, fo, th, porque) => ({ nivel: 1, titulo, enunciado: `¿Cuál es la masa equivalente del ${bonita(fo)} ${porque}?`, datos: [D_MEQ, D_TH, dMasas(fo)],
      solucion: [{ texto: `Aquí θ = ${th}.`, ecuacion: [sb(M_, 'eq'), ' = ', { frac: [f(masaM(fo)), String(th)] }, ig(meq(fo, th)), Mm(`${f(meq(fo, th))} g`)] }], respuesta: [Mm(`${f(meq(fo, th))} g`)] });
    E.push(unaMeq('Un ácido de un H⁺', 'HCl', 1, 'cuando cede su H⁺'));
    E.push(unaMeq('Una base de dos OH⁻', 'Ca(OH)2', 2, 'cuando entrega sus dos OH⁻'));
    {
      const fo = 'Al2(SO4)3', th = 6;
      E.push({ nivel: 1, titulo: 'Una sal', enunciado: '¿Cuál es la masa equivalente del Al₂(SO₄)₃, una sal?', datos: [D_MEQ, D_TH, 'En una sal, θ es la carga total de los cationes de una unidad', dMasas(fo)],
        solucion: [{ texto: 'Hay 2 cationes Al³⁺: la carga total es 2 · 3 = 6.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: ['342', '6'] }, ' = ', Mm(`${f(meq(fo, th))} g`)] }], respuesta: [Mm(`${f(meq(fo, th))} g`)] });
    }
    E.push({ nivel: 1, titulo: 'Equivalentes en una masa', enunciado: '¿Cuántos equivalentes hay en 98 g de H₂SO₄ que cede sus dos H⁺?', datos: [D_MEQ, D_TH, D_NEQ, dMasas('H2SO4')],
      solucion: [{ texto: 'Con θ = 2, la masa equivalente es 49 g.', ecuacion: [{ frac: ['98', '49'] }, ' = ', Mo('2 eq')] }], respuesta: [Mo('2 eq')] });
    E.push({ nivel: 1, titulo: 'Un agente oxidante', enunciado: 'El KMnO₄ pasa a Mn²⁺: cada unidad gana 5 electrones. ¿Cuál es su masa equivalente?', datos: [D_MEQ, D_TH, dMasas('KMnO4')],
      solucion: [{ texto: 'En una redox, θ son los electrones que gana o pierde una unidad: 5.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: ['158', '5'] }, ' = ', Mm(`${f(meq('KMnO4', 5))} g`)] }], respuesta: [Mm(`${f(meq('KMnO4', 5))} g`)] });
    E.push({ nivel: 2, titulo: 'Equivalentes de una base', enunciado: '¿Cuántos equivalentes hay en 74 g de Ca(OH)₂ que entrega sus dos OH⁻?', datos: [D_MEQ, D_TH, D_NEQ, dMasas('Ca(OH)2')],
      solucion: [{ texto: 'θ = 2, así que la masa equivalente es 74/2 = 37 g.', ecuacion: [{ frac: ['74', '37'] }, ' = ', Mo('2 eq')] }], respuesta: [Mo('2 eq')] });
    E.push({ nivel: 2, titulo: 'Ácido para una base', enunciado: '¿Qué masa de HCl neutraliza 40 g de NaOH?', datos: [D_MEQ, D_TH, D_NEQ, D_LEY, dMasas('HCl', 'NaOH')],
      solucion: [{ texto: 'El NaOH tiene θ = 1: 40 g son 1 equivalente.', ecuacion: [{ frac: ['40', '40'] }, ' = ', Mo('1 eq')] }, { texto: 'Hace falta 1 equivalente de HCl, que pesa 36,5 g.', ecuacion: ['1 · 36,5 = ', gr(36.5)] }], respuesta: [gr(36.5)] });
    E.push({ nivel: 2, titulo: 'Un ácido que cede dos', enunciado: 'El H₃PO₄ cede solo dos de sus H⁺ en una reacción. ¿Cuántos equivalentes hay en 196 g?', datos: [D_MEQ, D_TH, D_NEQ, dMasas('H3PO4')],
      solucion: [{ texto: 'En esa reacción θ = 2: la masa equivalente es 98/2 = 49 g.', ecuacion: [{ frac: ['196', '49'] }, ' = ', Mo('4 eq')] }], respuesta: [Mo('4 eq')] });
    E.push({ nivel: 2, titulo: 'Base para dos equivalentes', enunciado: 'Un ácido aporta 2 equivalentes. ¿Qué masa de Ca(OH)₂ lo neutraliza?', datos: [D_MEQ, D_TH, D_LEY, dMasas('Ca(OH)2')],
      solucion: [{ texto: 'Hacen falta 2 equivalentes de base; cada uno pesa 74/2 = 37 g.', ecuacion: ['2 · 37 = ', gr(74)] }], respuesta: [gr(74)] });
    E.push({ nivel: 2, titulo: 'Un metal en ácido', enunciado: 'El aluminio se disuelve en ácido como Al³⁺ y libera H₂. ¿Qué masa de Al libera 2 g de H₂?', datos: ['Al 27 g/mol; θ del Al = 3', 'Masa equivalente del H₂: 1 g', D_MEQ, D_TH, D_LEY],
      solucion: [{ texto: '2 g de H₂ son 2 equivalentes; el Al tiene masa equivalente 27/3 = 9 g.', ecuacion: ['2 · 9 = ', gr(18)] }], respuesta: [gr(18)] });
    // Nivel 3 (letras B, D, C, A, E).
    {
      const al = alternativas(74, [{ v: 37, por: 'usa θ = 1 para el ácido' }, { v: 148, por: 'usa θ = 1 para la base' }, { v: 98, por: 'cree que la masa pasa igual' }, { v: 18.5, por: 'divide la base entre 4' }], 'B', fG);
      E.push({ nivel: 3, titulo: 'Leche de cal para un ácido', enunciado: 'Se neutralizan 98 g de H₂SO₄, que cede sus dos H⁺, con Ca(OH)₂. ¿Qué masa de Ca(OH)₂ hace falta?', datos: [D_MEQ, D_TH, D_NEQ, D_LEY, dMasas('H2SO4', 'Ca(OH)2')], alternativas: al.alternativas,
        solucion: [{ texto: 'El ácido: 98/49 = 2 equivalentes. La base: masa equivalente 74/2 = 37 g.', ecuacion: ['2 · 37 = ', gr(74)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas(98, [{ v: 98 / 3, por: 'divide entre los tres H del ácido' }, { v: 49, por: 'divide entre 2' }, { v: 294, por: 'multiplica por los tres H del ácido' }, { v: 40, por: 'da la masa molar de la base' }], 'D', fG);
      E.push({ nivel: 3, titulo: 'Según la reacción', enunciado: 'En H₃PO₄ + NaOH → NaH₂PO₄ + H₂O, ¿cuál es la masa equivalente del H₃PO₄?', datos: [D_MEQ, D_TH, dMasas('H3PO4')], alternativas: al.alternativas,
        solucion: [{ texto: 'En el NaH₂PO₄ quedan dos H: el ácido cedió uno solo. θ = 1.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: ['98', '1'] }, ' = ', Mm('98 g')] }, al.explica], respuesta: [letra('D'), ', ', Mm('98 g')] });
    }
    {
      const al = alternativas(12, [{ v: 6, por: 'da la masa del metal' }, { v: 0.5, por: 'da los equivalentes de oxígeno' }, { v: 24, por: 'usa 16 g para el oxígeno' }, { v: 4, por: 'da la masa del oxígeno' }], 'C', fG);
      E.push({ nivel: 3, titulo: 'Masa equivalente de un metal', enunciado: '6 g de un metal se combinan con 4 g de oxígeno. ¿Cuál es la masa equivalente del metal?', datos: ['Masa equivalente del oxígeno: 8 g', D_NEQ, D_LEY], alternativas: al.alternativas,
        solucion: [{ texto: '4 g de oxígeno son 4/8 = 0,5 equivalentes; el metal aporta lo mismo.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: ['6', '0,5'] }, ' = ', Mm('12 g')] }, al.explica], respuesta: [letra('C'), ', ', Mm('12 g')] });
    }
    {
      const al = alternativas(49, [{ v: 98, por: 'cuenta un solo cromo, θ = 3' }, { v: 294, por: 'usa la masa molar' }, { v: 1764, por: 'multiplica por θ' }, { v: 42, por: 'divide entre 7, los oxígenos' }], 'A', fG);
      E.push({ nivel: 3, titulo: 'El dicromato', enunciado: 'El K₂Cr₂O₇ pasa a Cr³⁺ en una redox. ¿Cuál es su masa equivalente?', datos: [D_MEQ, D_TH, 'En el K₂Cr₂O₇, cada Cr tiene EO +6', dMasas('K2Cr2O7')], alternativas: al.alternativas,
        solucion: [{ texto: 'Cada cromo baja de +6 a +3 y gana 3 electrones; hay dos cromos: θ = 6.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: ['294', '6'] }, ' = ', Mm('49 g')] }, al.explica], respuesta: [letra('A'), ', ', Mm('49 g')] });
    }
    {
      const eq = 0.58 / 29, mHCl = eq * 36.5;
      const al = alternativas(mHCl, [{ v: 0.58 / 58 * 36.5, por: 'usa θ = 1 para la base' }, { v: 0.58, por: 'cree que la masa pasa igual' }, { v: eq, por: 'da los equivalentes' }, { v: 0.58 / (58 * 2) * 36.5, por: 'multiplica la masa molar de la base por θ en vez de dividir' }], 'E', fG);
      E.push({ nivel: 3, titulo: 'Una pastilla de magnesia', enunciado: 'Una pastilla trae 0,58 g de Mg(OH)₂. ¿Qué masa de HCl del estómago puede neutralizar?', datos: [D_MEQ, D_TH, D_NEQ, D_LEY, dMasas('Mg(OH)2', 'HCl')], alternativas: al.alternativas,
        solucion: [{ texto: 'El Mg(OH)₂ entrega dos OH⁻: masa equivalente 58/2 = 29 g.', ecuacion: [{ frac: ['0,58', '29'] }, ' = ', Mo(`${f(eq)} eq`)] }, { texto: 'La misma cantidad de equivalentes de HCl, de 36,5 g cada uno.', ecuacion: [`${f(eq)} · 36,5`, ig(mHCl), gr(mHCl)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const equivalente = {
    id: 'masa-equivalente',
    titulo: 'Equivalente y masa equivalente',
    pregunta: '¿De qué depende la masa equivalente de una sustancia?',
    temas: ['Equivalente químico y masa equivalente'],
    pieza: 'quim-fichas',
    aprendizaje: 'La masa equivalente es M/θ, con θ lo que la sustancia intercambia en esa reacción; las sustancias reaccionan equivalente con equivalente.',
    actividad: 'Elegir un ácido o una base y contar cuántos H⁺ u OH⁻ entrega.',
    lee: {
      tarjetas: [
        { titulo: 'Pastillas para la acidez', texto: 'Una pastilla antiácida trae una base que reacciona con el ácido del estómago. Dos bases distintas no toman el mismo ácido por cada mol: depende de lo que cada una intercambia.',
          pieza: 'quim-estequio', dibujo: OBJ('antiacido', 'Un frasco de antiácido', { etiqueta: 'Mg(OH)₂' }) },
        { titulo: 'Lo que se intercambia', texto: 'Un ácido entrega iones H⁺; una base los toma con sus OH⁻; en una redox, un agente gana o pierde electrones. La letra θ cuenta cuántos intercambia una unidad de la sustancia.' },
        { titulo: 'Qué mirar', texto: 'En el juego eliges un ácido o una base y ves salir sus H⁺ u OH⁻ de a uno. Cuenta cuántos salen y mira la masa equivalente que resulta.' },
      ],
    },
    ejemplos: EJEMPLOS_EQ,
    juega: {
      consigna: 'Elige un ácido o una base: al neutralizarse, sus H⁺ u OH⁻ se van solos, de a uno. Cuenta cuántos entrega: ese número es θ.',
      mision: { texto: 'Encuentra una sustancia cuya masa equivalente sea un tercio de su masa molar.', logrado: v => ACIDOS[v.k] && ACIDOS[v.k].th === 3,
        bien: 'Listo: entrega 3 por unidad, así que θ = 3.' },
      voz: 'Cuenta los iones que se van; los demás se quedan.',
      leyenda: [{ s: 'H⁺', t: 'lo que entrega un ácido' }, { s: 'OH⁻', t: 'lo que entrega una base' }, { s: 'θ', t: 'cuántos entrega una unidad' }, { s: '+ y −', t: 'cargas; un + frente a un − se compensan' }],
      controles: [{ id: 'k', etiqueta: 'Sustancia', opciones: Object.keys(ACIDOS).map(k => ({ valor: k, texto: ACIDOS[k].texto })) },
        { id: 't', etiqueta: 'tiempo', min: 0, max: 6, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } }],
      dibujo: v => fichasT(v.k, v.t),
      lectura: v => {
        const A = ACIDOS[v.k], nn = salen(v.k, v.t);
        return nn < A.th ? [`${A.texto}: entregó ${nn} ${A.que} de ${A.th}`] : [`θ = ${A.th}: `, sb(M_, 'eq'), ` = ${f(A.M, 1)}/${A.th}`, ig(A.M / A.th), Mm(`${f(A.M / A.th)} g`)];
      },
      minimo: 3,
    },
    predice: {
      pieza: 'quim-fichas',
      pregunta: 'En H₂SO₄ + NaOH → NaHSO₄ + H₂O, el ácido cede un solo H⁺. ¿Cuál es la masa equivalente del H₂SO₄ en esta reacción?',
      datos: [`Masa molar del H₂SO₄: ${f(P6.M)} g/mol`],
      voz: 'Fíjate cuántos H⁺ se van en esta reacción.',
      opciones: [
        { id: 'c', texto: `${f(P6.M)} g`, correcta: true },
        { id: 'dos', texto: `${f(P6.M / 2)} g`, error: 'QM-EQ-FIJO', siFuera: `Dividir entre 2 vale cuando el ácido cede sus dos H⁺. Aquí cede uno solo, porque en el NaHSO₄ queda un H.` },
        { id: 'tres', texto: `${f(P6.M / 3, 1)} g`, error: 'QM-EQ-FIJO', siFuera: 'Es cierto que se divide la masa molar, pero no entre 3: el H₂SO₄ tiene a lo más dos H⁺ que ceder, y aquí cede uno.' },
        { id: 'doble', texto: `${f(P6.M * 2)} g`, error: 'SO15', siFuera: 'Usaste bien la masa molar, pero la multiplicaste por los dos H del ácido. La masa equivalente es la masa molar dividida entre lo que se intercambia, y aquí sale un solo H⁺.' },
      ],
      dibujo: { datos: { fichas: [{ t: 'H⁺', carga: 1, n: 2 }, { t: 'SO₄²⁻', carga: -2, n: 1 }], neta: 'carga total', serif: true, alt: 'Fichas del H₂SO₄: dos H⁺ y un SO₄²⁻.' }, estado: {} },
      revelar: { datos: { fichas: [{ t: 'H⁺ cedido', carga: 1, n: 1, color: 'h' }, { t: 'HSO₄⁻', carga: -1, n: 1 }], neta: 'carga total', serif: true, alt: 'Fichas: sale un solo H⁺ y queda el ion HSO₄⁻.' }, estado: {} },
      coincide: `Coincide: en esta reacción θ = 1 y la masa equivalente es la molar, ${f(P6.M)} g.`,
      noCoincide: `Aquí sale un solo H⁺: θ = 1, así que la masa equivalente es ${f(P6.M)}/1 = ${f(P6.M)} g.`,
    },
    mira: {
      haz: ['Calcula un equivalente', 'Pon un OH⁻ frente a cada H⁺', 'Mira si cede un solo H⁺'],
      datos: { fichas: [{ t: 'H⁺', carga: 1, n: 2, color: 'h', desde: 1 }, { t: 'OH⁻', carga: -1, n: 2, color: 'i', desde: 3 }], neta: 'H⁺ sin un OH⁻ enfrente', serif: true, alt: 'Fichas: dos H⁺ del ácido y dos OH⁻ de la base, uno frente a otro.' },
      voz: 'Cuenta lo que se intercambia en cada reacción.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con NaOH suficiente, el H₂SO₄ cede sus dos H⁺: θ = 2. Aquí solo se dibujan los H⁺ que cede; el SO₄²⁻ queda en la sal.', ecuacion: ['H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O'] },
        { estado: { corte: 2 }, texto: 'Un equivalente es la masa que intercambia 1 mol de H⁺: aquí, medio mol de ácido.', ecuacion: [sb(M_, 'eq'), ' = ', { frac: [f(P6.M), '2'] }, ' = ', Mm(`${f(P6.M / 2)} g`)] },
        { estado: { corte: 3 }, texto: `Cada H⁺ se encuentra con un OH⁻: ${f(P6.M / 2)} g de ácido, 1 equivalente, neutralizan 40 g de NaOH, otro equivalente.`, ecuacion: ['#eq ácido = #eq base'] },
        { estado: { corte: 3 }, texto: 'Si el ácido cede un solo H⁺, como en el NaHSO₄, entonces θ = 1 y la masa equivalente cambia: la fija la reacción.' },
      ],
    },
    regla: {
      texto: 'θ es lo que intercambia una unidad de la sustancia en esa reacción: los H⁺ de un ácido, los OH⁻ de una base, la carga de los cationes de una sal o los electrones de un agente redox. La masa equivalente es la masa molar entre θ, y los equivalentes, la masa entre ella. Se reacciona equivalente con equivalente.',
      ecuacion: [sb(M_, 'eq'), ' = ', { frac: [M_, 'θ'] }, SEP, Mo('#eq'), ' = ', { frac: [m_, sb(M_, 'eq')] }, SEP, sb(Mo('#eq'), 'A'), ' = ', sb(Mo('#eq'), 'B')],
      condicion: 'θ lo fija la reacción y no la fórmula sola: el H₂SO₄ tiene θ = 2 si cede sus dos H⁺ y θ = 1 si cede uno; la ley de equivalentes no necesita los coeficientes.',
      voz: 'Antes de dividir, pregunta qué se intercambia aquí.',
    },
  };
  // «En el mundo» de la idea 6: en EE. UU., un antiácido debe neutralizar al menos 5 mEq por dosis (21 CFR 331.10). La
  // pregunta: 500 mg de CaCO₃ (θ = 2, M_eq 50 g) son 0,01 eq, 10 mEq. Sin el H₂SO₄ de Predice ni las sustancias del juego.
  const AA = (() => { const mg = 500, Mx = masaM('CaCO3'), th = 2, eq = mg / 1000 / (Mx / th); return { mg, Mx, th, Meq: Mx / th, eq, meqv: eq * 1000 }; })();
  equivalente.mundo = {
    hecho: 'Los antiácidos se miden en equivalentes, no en gramos',
    parrafos: [
      'En Estados Unidos, la agencia de medicamentos exige que una dosis de antiácido neutralice al menos 5 miliequivalentes de ácido, medidos con una prueba de laboratorio. Por eso el poder de una pastilla se compara en equivalentes y no solo en miligramos.',
      'Un miliequivalente es la milésima parte de un equivalente químico. Lo que importa es cuántos H⁺ del ácido puede tomar la base, y eso depende de su θ y de su masa molar, no solo de cuántos gramos trae.',
    ],
    pregunta: {
      texto: `Una pastilla trae ${AA.mg} mg de carbonato de calcio, CaCO₃, que toma 2 H⁺ por unidad (${AA.Mx} g/mol). ¿Cuántos miliequivalentes de ácido neutraliza?`,
      opciones: [
        { id: 'c', texto: `${f(AA.meqv)} mEq`, correcta: true },
        { id: 'molar', texto: `${f(AA.meqv / 2)} mEq`, error: 'QM-EQ-FIJO', siFuera: `Pasaste bien los ${AA.mg} mg a gramos, pero dividiste entre la masa molar: cada unidad toma 2 H⁺, así que la masa equivalente es la mitad.` },
        { id: 'por', texto: `${f(AA.meqv / 4)} mEq`, error: 'SO15', siFuera: 'Usaste bien θ = 2, pero multiplicaste la masa molar por θ; la masa equivalente es la masa molar dividida entre θ.' },
        { id: 'mili', texto: `${f(AA.eq)} mEq`, error: 'QM-MILI', siFuera: `La cuenta da ${f(AA.eq)} equivalentes, bien hecha; falta pasarlos a miliequivalentes, que son mil veces más.` },
      ],
      porque: `${AA.mg} mg son ${f(AA.mg / 1000)} g. La masa equivalente es ${AA.Mx}/2 = ${f(AA.Meq)} g, así que la pastilla trae ${f(AA.mg / 1000)}/${f(AA.Meq)} = ${f(AA.eq)} eq, que son ${f(AA.meqv)} mEq.`,
    },
    fuente: 'FDA, 21 CFR 331.10: un antiácido debe tener al menos 5 mEq de capacidad para neutralizar ácido por dosis.',
  };
  {
    const AT6 = [['HNO3', 1, 'que cede su H⁺'], ['H2SO4', 2, 'que cede sus dos H⁺'], ['NaOH', 1, 'que entrega su OH⁻'], ['Ba(OH)2', 2, 'que entrega sus dos OH⁻'], ['Al(OH)3', 3, 'que entrega sus tres OH⁻'],
      ['CaCl2', 2, 'una sal con un Ca²⁺'], ['Fe2(SO4)3', 6, 'una sal con dos Fe³⁺'], ['H3PO4', 3, 'que cede sus tres H⁺'], ['KMnO4', 5, 'cuyo Mn gana 5 electrones'], ['H3PO4', 1, 'que cede un solo H⁺']];
    const NEU = [['HCl', 1, 'Ca(OH)2', 2], ['H2SO4', 2, 'NaOH', 1], ['HNO3', 1, 'Ba(OH)2', 2], ['H2SO4', 2, 'KOH', 1], ['HCl', 1, 'Al(OH)3', 3], ['H3PO4', 3, 'NaOH', 1]];
    const RES6 = [['H2SO4', 2, 'Ca(OH)2', 2], ['HNO3', 1, 'NaOH', 1], ['HCl', 1, 'Mg(OH)2', 2], ['H3PO4', 3, 'Ca(OH)2', 2], ['H2SO4', 2, 'Al(OH)3', 3]];
    equivalente.resuelve = {
      generar(s) {
        const [A, tA, B, tB] = RES6[idx(s, RES6.length)], r = azar(s + 900), eqs = r.ent(1, 4) / 2, mA = eqs * meq(A, tA), mB = eqs * meq(B, tB);
        return { enunciado: `¿Qué masa de ${bonita(B)} neutraliza ${f(mA)} g de ${bonita(A)}, si los dos intercambian todos sus H⁺ u OH⁻?`, datos: [D_MEQ, D_TH, D_NEQ, D_LEY, dMasas(A, B)],
          pasos: [
            { tipo: 'pide', texto: `Se pide la masa de ${bonita(B)}.` },
            { tipo: 'datos', texto: `El ${bonita(A)} cede ${tA} H⁺ por unidad (θ = ${tA}) y el ${bonita(B)} entrega ${tB} OH⁻ (θ = ${tB}).` },
            { tipo: 'regla', texto: 'Reaccionan equivalente con equivalente: los equivalentes del ácido son los de la base. La masa equivalente es M/θ.' },
            { tipo: 'cuentas', texto: `Equivalentes del ${bonita(A)}.`, ecuacion: [sb(M_, 'eq'), ` = ${f(masaM(A))}/${tA}`, ig(meq(A, tA)), Mm(`${f(meq(A, tA))} g`), SEP, { frac: [f(mA), f(meq(A, tA))] }, ig(eqs), Mo(`${f(eqs)} eq`)] },
            { tipo: 'cuentas', texto: `La misma cantidad de equivalentes de ${bonita(B)}.`, ecuacion: [`${f(eqs)} · ${f(meq(B, tB))}`, ig(mB), gr(mB)] },
            { tipo: 'sentido', texto: 'No hizo falta escribir la ecuación balanceada: los equivalentes ya cuentan la proporción.' },
          ],
          respuesta: [gr(mB), ` de ${bonita(B)}`] };
      },
    };
    equivalente.ahoraTu = {
      voz: 'Cuenta qué intercambia una unidad de la sustancia.',
      generar(s) {
        const tipo = ['meq', 'eq', 'ley'][idx(s, 3)], k = Math.floor(s / 3), r = azar(s);
        if (tipo === 'meq') {
          const [fo, th, txt] = AT6[idx(k + s, AT6.length)], Mx = masaM(fo), x = Mx / th;
          return { pregunta: `¿Cuál es la masa equivalente del ${bonita(fo)}, ${txt}?`, datos: [D_MEQ, D_TH, dMasas(fo)],
            opciones: opciones(x, [
              { id: 'molar', v: Mx, error: 'QM-EQ-FIJO', siFuera: `Esa es la masa molar: sería la equivalente si θ fuera 1, pero aquí θ = ${th}.` },
              { id: 'por', v: Mx * th, error: 'SO15', siFuera: `θ = ${th} está bien contado, pero se divide: la masa equivalente es la masa molar entre θ.` },
              { id: 'mas', v: Mx / (th + 1), error: 'QM-EQ-FIJO', siFuera: `Dividir está bien, pero entre ${th + 1}: aquí se intercambian ${th}.` },
              { id: 'menos', v: th > 1 ? Mx / (th - 1) : Mx / 3, error: 'QM-EQ-FIJO', siFuera: `Dividir está bien, pero entre ${th > 1 ? th - 1 : 3}: aquí se intercambian ${th}.` },
            ], fG),
            solucion: { texto: `En esta reacción θ = ${th}.`, ecuacion: [sb(M_, 'eq'), ` = ${f(Mx)}/${th}`, ig(x), Mm(`${f(x)} g`)] } };
        }
        if (tipo === 'eq') {
          const AT6b = AT6.filter(z => z[1] > 1), [fo, th, txt] = AT6b[idx(k + 3, AT6b.length)], x = meq(fo, th), eqs = r.ent(1, 6) / 2, m = eqs * x;
          return { pregunta: `¿Cuántos equivalentes hay en ${f(m)} g de ${bonita(fo)}, ${txt}?`, datos: [D_MEQ, D_TH, D_NEQ, dMasas(fo)],
            opciones: opciones(eqs, [
              { id: 'moles', v: m / masaM(fo), error: 'QM-EQ-FIJO', siFuera: `Esos son los moles: dividiste entre la masa molar. Un equivalente pesa ${f(x)} g, porque θ = ${th}.` },
              { id: 'por', v: m / (masaM(fo) * th), error: 'SO15', siFuera: 'Usaste bien θ, pero la masa equivalente es la masa molar dividida entre θ, no multiplicada.' },
              { id: 'inv', v: x / m, error: 'QM-REND-INV', siFuera: 'Las dos masas son las correctas, pero al revés: la masa de la muestra va arriba.' },
            ], x2 => `${f(x2)} eq`),
            solucion: { texto: `θ = ${th}: un equivalente pesa ${f(x)} g.`, ecuacion: [{ frac: [f(m), f(x)] }, ig(eqs), Mo(`${f(eqs)} eq`)] } };
        }
        const [A, tA, B, tB] = NEU[idx(k, NEU.length)], eqs = r.ent(1, 4) / 2, mA = eqs * meq(A, tA), mB = eqs * meq(B, tB);
        return { pregunta: `¿Qué masa de ${bonita(B)} neutraliza ${f(mA)} g de ${bonita(A)}, si los dos intercambian todos sus H⁺ u OH⁻?`, datos: [D_MEQ, D_TH, D_NEQ, D_LEY, dMasas(A, B)],
          opciones: opciones(mB, [
            { id: 'moles', v: mA / masaM(A) * masaM(B), error: 'QM-EQ-FIJO', siFuera: 'Igualaste moles, como si los dos intercambiaran lo mismo por unidad. Lo que se iguala son equivalentes.' },
            { id: 'igual', v: mA, error: 'ES4', siFuera: 'Es cierto que se neutralizan juntos, pero no gramo a gramo: cada uno tiene su masa equivalente.' },
            { id: 'thA', v: mA / masaM(A) * meq(B, tB), error: 'QM-EQ-FIJO', siFuera: `Usaste bien la masa equivalente de la base, pero los equivalentes del ácido con θ = 1; el ${bonita(A)} cede ${tA}.` },
          ], fG),
          solucion: { texto: `${f(mA)} g de ${bonita(A)} son ${f(eqs)} eq; la base aporta los mismos.`, ecuacion: [`${f(eqs)} · ${f(meq(B, tB))}`, ig(mB), gr(mB)] } };
      },
    };
  }

  // ---------- Laboratorio (docs/teoria.md §4b y 4g), sin preguntas ----------
  // Mesa 3D (Mesa 1.0, 15 dic 2026, docs/3d.md): la caja donde reaccionan, animada. Las cuentas y las posiciones salen
  // de nucleo/quimica3d.js (reactor, con los coeficientes del motor de balance); la figura, la lectura y los retos usan
  // el mismo resultado. Los conteos van en violeta (cantidad); las moléculas, con la paleta de elementos.
  const reac = v => Q3.reactor(v);
  const nC = t => ({ v: 'c-f', t: String(t), m: 'cantidad' });
  // Qué reactivo sobra solo: 'h', 'x' o '' (no sobra nada, o sobran los dos).
  const sobraSolo = R => (R.sobraH > 0 && !R.sobraX ? 'h' : R.sobraX > 0 && !R.sobraH ? 'x' : '');
  const lecturaReactor = v => {
    const R = reac(v), c = R.receta, b = s => (s === 'h' ? c.h.b : c.x.b);
    // Los productos (uno o dos), cada uno con su número: «1 CO₂ y 2 H₂O».
    const prods = qs => qs.flatMap((q, k) => [...(k ? [' y '] : []), nC(`${q.n} ${q.b}`)]);
    if (!R.fin) return ['Quedan ', nC(`${R.quedanH} ${c.h.b}`), ' y ', nC(`${R.quedanX} ${c.x.b}`), '; hay ', ...prods(R.formados)];
    if (!R.veces) return [`No alcanza ni para una vez: falta ${b(R.lim)}`];
    if (R.lim === 'ambos') return ['No sobra nada; se formaron ', ...prods(R.productos)];
    // Con partículas enteras, del limitante pueden quedar unas pocas que no completan otra vez la ecuación.
    if (R.sobraH && R.sobraX) return ['Sobran ', nC(`${R.sobraH} ${c.h.b}`), ' y ', nC(`${R.sobraX} ${c.x.b}`), `: falta ${b(R.lim)} para otra vez`];
    return [`Limita el ${b(R.lim)}: sobran `, nC(`${R.lim === 'h' ? R.sobraX : R.sobraH} ${b(R.lim === 'h' ? 'x' : 'h')}`), '; salen ', ...prods(R.productos)];
  };
  // Mesa 1: dos ecuaciones con la misma lupa; cada bolita es 1 mol. Lo que sobra queda con aro (idea 3).
  const RECETAS = {
    nh3: { ec: NH3.txt, a: ['N2', 'N₂', 1], b: ['H2', 'H₂', 3], c: ['NH3', 'NH₃', 2] },
    h2o: { ec: '2 H₂ + O₂ → 2 H₂O', a: ['H2', 'H₂', 2], b: ['O2', 'O₂', 1], c: ['H2O', 'H₂O', 2] },
  };
  const libre = v0 => {
    const v = Object.assign({}, v0, { x: Math.round(v0.x), y: Math.round(v0.y) }), Rr = RECETAS[v.r], [ea, , ca] = Rr.a, [eb, , cb] = Rr.b, [ec, , cc] = Rr.c;
    const rec = Math.floor(Math.min(v.x / ca, v.y / cb)), sa = v.x - rec * ca, sbr = v.y - rec * cb;
    return { rec, sa, sb: sbr, dib: lupa([
      caja('Antes', [{ e: ea, n: v.x }, { e: eb, n: v.y }], [{ e: ea, texto: `${Rr.a[1]}: ${v.x}` }, { e: eb, texto: `${Rr.b[1]}: ${v.y}` }]),
      caja('Después', [{ e: ec, n: rec * cc }, { e: ea, n: sa, resalta: true }, { e: eb, n: sbr, resalta: true }], [{ e: ec, texto: `${Rr.c[1]}: ${rec * cc}` }]),
    ], { separacion: 20, alt: `${Rr.ec}: con ${v.x} y ${v.y} mol salen ${rec * cc} mol de producto; sobran ${sa} y ${sbr} mol.` }).datos };
  };
  // Mesa 2: la caliza entera, con su masa, pureza y rendimiento en rangos amplios (idea 5).
  const calizaM = v => ({ datos: barra(v.mm * RAZ_CAL, v.p, v.e), estado: { corte: 2 } });
  const BP = () => Kit.piezas['barra-porcentaje'];
  const cao = v => { const x = BP().valores(calizaM(v).datos); return x[x.length - 1]; };
  let liviana_ = null, techo_ = null;
  const liviana = () => {
    if (liviana_ === null) { liviana_ = Infinity; for (let mm = 50; mm <= 400; mm += 50) if (cao({ mm, p: 100, e: 100 }) >= 100 - 1e-9) liviana_ = Math.min(liviana_, mm); }
    return liviana_;
  };
  const techo = () => {
    if (techo_ === null) { techo_ = 0; for (const r of Object.keys(RECETAS)) for (let x = 0; x <= 8; x++) for (let y = 0; y <= 12; y++) { const L = libre({ r, x, y }); if (!L.sa && !L.sb) techo_ = Math.max(techo_, L.rec * RECETAS[r].c[2]); } }
    return techo_;
  };
  // Mesa 3: la balanza del hierro y el azufre, con rangos más amplios (idea 4).
  const RAZ_FE = M_FE / M_S;

  // Un caso de «Ahora tú» con menos de tres opciones distintas (con razón 1 : 1 varios errores dan lo mismo) se cambia por el
  // de otra semilla del mismo tipo: el desplazamiento es múltiplo de 12, así que el tipo (s mod 3 o mod 4) no cambia.
  for (const idea of [razon, via, limita, exceso, pureza, equivalente]) {
    const base = idea.ahoraTu.generar;
    idea.ahoraTu.generar = s => { let c; for (let t = 0; t < 30; t++) { c = base(s + 12 * 997 * t); if (c.opciones.length >= 3) return c; } return c; };
  }

  return {
    unidad: 'quimica.estequiometria',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/balance-reacciones/motor.js', '/plantillas/mol-composicion/motor.js', '/plantillas/limitante-particulas/motor.js', '/nucleo/quimica3d.js', '/nucleo/elementos.js', '/nucleo/kit/piezas/quim-particulas.js',
      '/nucleo/kit/piezas/quim-cadena.js', '/nucleo/kit/piezas/barra-porcentaje.js', '/nucleo/kit/piezas/quim-fichas.js', '/nucleo/kit/piezas/quim-reaccion.js', '/nucleo/kit/piezas/quim-estequio.js', '/nucleo/kit/piezas/quim-reactor-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/estequiometria.js'],
    letras: { n: 'cantidad de sustancia, en mol', m: 'masa, en g', M: 'masa molar, en g/mol', 
      V: 'volumen de un gas', P: 'presión', T: 'temperatura', 'θ': 'lo que intercambia una unidad de la sustancia en la reacción', M_eq: 'masa equivalente, en g',
      n_A: 'moles de la sustancia dato', n_B: 'moles de la sustancia buscada',
      A: 'la sustancia dato', B: 'la sustancia buscada' },
    historia: {
      texto: 'En 1792, Jeremias Richter usó la palabra «estequiometría» para hablar de cuánto de una sustancia transforma a otra; estudiaba, sobre todo, neutralizaciones. Hoy contamos esas proporciones con moles y ecuaciones, un lenguaje posterior. La idea sigue igual: toda reacción tiene una proporción fija, y lo que hay en el frasco puede no seguirla.',
      pregunta: '¿Cuántos panes salen si te falta harina pero sobra azúcar?',
      fuente: { titulo: 'OpenStax, Chemistry 2e, §4.3', url: 'https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry' },
    },
    // Glosario (docs/teoria.md §4d y 4g): las palabras que la unidad estrena en el curso, con su aproximación de todos los
    // días (`simple`) y tres ejemplos. Ningún ejemplo trae la respuesta de una Predice (glosario-predice): ni los 12 mol de
    // agua, ni los 6 g de H₂, ni las 4 NH₃ con 1 N₂, ni los 72 g de agua, ni los 67,2 g de CaO, ni los 98 g del H₂SO₄.
    // Reactivo, producto, coeficiente, ecuación balanceada, mol y masa molar vienen de unidades anteriores.
    glosario: [
      { termino: 'razón molar', formas: ['razón molar', 'razones molares', 'relación molar'], simple: 'Cuántos moles de una sustancia van por cada mol de otra.',
        def: 'El cociente de los coeficientes de dos sustancias de una ecuación balanceada: moles de una por mol de otra.',
        ejemplos: ['En 2 H₂ + O₂ → 2 H₂O, 2 mol de H₂ por cada mol de O₂.', 'En C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O, 5 mol de O₂ por mol de propano.', 'En CaCO₃ → CaO + CO₂, 1 mol de CaO por mol de CaCO₃.'], ver: ['coeficiente'] },
      { termino: 'volumen de combinación', formas: ['volúmenes de combinación', 'volumen de combinación'], simple: 'Los litros de gases que reaccionan, que van como números enteros sencillos.',
        def: 'A igual presión y temperatura, los volúmenes de los gases de una reacción guardan la razón de sus coeficientes.',
        ejemplos: ['1 L de H₂ con 1 L de Cl₂ da 2 L de HCl.', '2 L de CO con 1 L de O₂ dan 2 L de CO₂.', '1 L de N₂ con 1 L de O₂ da 2 L de NO.'] },
      { termino: 'estequiometría', formas: ['estequiometría'], simple: 'Las cuentas de cuánto entra y cuánto sale de una reacción.',
        def: 'El cálculo de las cantidades de cada sustancia que reacciona o se forma, según su ecuación balanceada.',
        ejemplos: ['Cuántos gramos de cal da una tonelada de caliza.', 'Cuánto oxígeno gasta el gas de un balón.', 'Cuánto CO₂ sale al quemar un litro de gasolina.'], ver: ['razón molar'] },
      { termino: 'relación masa-masa', formas: ['relación masa-masa', 'relaciones masa-masa'], simple: 'Ir de los gramos de una sustancia a los gramos de otra.',
        def: 'El cálculo de la masa de una sustancia desde la masa de otra de la misma reacción, por los moles.',
        ejemplos: ['De 12 g de carbono, los gramos de CO₂.', 'De 100 g de caliza pura, los gramos de cal.', 'De 34 g de NH₃, los gramos de N₂ que hicieron falta.'] },
      { termino: 'reactivo limitante', formas: ['reactivo limitante', 'limitante', 'limitantes'], simple: 'El ingrediente que se acaba primero y frena todo.',
        def: 'El reactivo que se acaba primero según la proporción de la ecuación; decide cuánto producto se forma.',
        ejemplos: ['Con 6 H₂ y 2 O₂ en 2 H₂ + O₂ → 2 H₂O, limita el O₂.', 'Con 5 mol de Al y 6 de Cl₂, para formar AlCl₃, limita el Cl₂.', 'En la cocina, si falta aire, limita el oxígeno.'], ver: ['reactivo en exceso'] },
      { termino: 'reactivo en exceso', formas: ['reactivo en exceso', 'en exceso'], simple: 'El ingrediente del que queda algo cuando el otro se acabó.',
        def: 'El reactivo que no se gasta entero: cuando el limitante se acaba, todavía queda una parte de él sin reaccionar.',
        ejemplos: ['Con 6 H₂ y 2 O₂, sobran 2 H₂.', 'Con 5 mol de Al y 6 de Cl₂, sobra 1 mol de Al.', 'Con 3 mol de CH₄ y 5 de O₂, sobra 0,5 mol de CH₄.'], ver: ['reactivo limitante'] },
      { termino: 'proporción estequiométrica', formas: ['proporción estequiométrica', 'proporciones estequiométricas'], simple: 'Las cantidades justas para que no sobre nada.',
        def: 'Una mezcla de reactivos en la misma razón que sus coeficientes: al terminar la reacción, no sobra ninguno.',
        ejemplos: ['8 CO con 4 O₂ en 2 CO + O₂ → 2 CO₂.', '2 mol de N₂ con 6 de H₂ para el amoniaco.', '1 mol de Fe con 1 mol de S para el FeS.'] },
      { termino: 'producto teórico', formas: ['producto teórico', 'masa teórica', 'máximo teórico'], simple: 'Lo máximo que podría salir si todo fuera perfecto.',
        def: 'La cantidad de producto que se forma si todo el limitante reacciona según la ecuación, sin pérdidas.',
        ejemplos: ['44 g de CO₂ con 1 mol de carbono.', '56 g de cal con 100 g de CaCO₃ puro.', '112 g de hierro con 160 g de Fe₂O₃ puro.'], ver: ['rendimiento'] },
      { termino: 'masa sobrante', formas: ['masa sobrante', 'masas sobrantes'], simple: 'Lo que queda en el frasco sin reaccionar.',
        def: 'La masa del reactivo en exceso que queda al final: la que había menos la que reaccionó.',
        ejemplos: ['De 50 g de azufre reaccionan 32 g: sobran 18 g.', 'De 70 g de hierro reaccionan 56 g: sobran 14 g.', 'De 92 g de sodio reaccionan 46 g: sobran 46 g.'] },
      { termino: 'pureza', medida: '%', formas: ['pureza', 'impureza', 'impurezas', 'impuro', 'impura'], simple: 'Qué parte de una muestra es lo que sirve.',
        def: 'El porcentaje de una muestra que es la sustancia que reacciona; el resto es materia que no reacciona.',
        ejemplos: ['Caliza al 90 %: 90 g de CaCO₃ en cada 100 g.', 'Un mineral con 0,6 % de cobre.', 'Zinc al 78 %: 39 g de Zn en 50 g de muestra.'] },
      { termino: 'rendimiento', medida: '%', formas: ['rendimiento', 'rendimientos', 'rendimiento porcentual'], simple: 'Qué parte de lo máximo se obtiene de verdad.',
        def: 'El porcentaje de la masa teórica que se obtiene de verdad: masa real entre masa teórica, por 100 %.',
        ejemplos: ['De 40 g posibles salen 30 g: 75 %.', 'Un horno que entrega 90 % de la cal posible.', 'De 112 g de hierro posibles, se recogen 56 g: 50 %.'], ver: ['producto teórico'] },
      { termino: 'masa real', formas: ['masa real', 'producto real'], simple: 'Lo que de verdad se pesa al final del proceso.',
        def: 'La masa de producto que se obtiene de verdad; es la masa teórica por el rendimiento.',
        ejemplos: ['45 g de un producto que en teoría daba 50 g.', 'Los kilos de cal que salen del horno.', 'El cobre que se recoge del mineral tratado.'] },
      { termino: 'equivalente', formas: ['equivalente', 'equivalentes', 'equivalente químico', 'miliequivalente', 'miliequivalentes'], simple: 'La cantidad de sustancia que intercambia un mol de H⁺, OH⁻ o electrones.',
        def: 'La cantidad de sustancia que, en una reacción, intercambia 1 mol de H⁺, de OH⁻, de cargas o de electrones.',
        ejemplos: ['Un mol de HCl que cede su H⁺ es 1 equivalente.', 'Medio mol de Ca(OH)₂ que entrega sus dos OH⁻ es 1 equivalente.', 'Un tercio de mol de Al(OH)₃ es 1 equivalente.'], ver: ['masa equivalente'] },
      { termino: 'masa equivalente', simbolo: 'M_eq', medida: 'g', formas: ['masa equivalente', 'masas equivalentes'], simple: 'Lo que pesa un equivalente de una sustancia.',
        def: 'La masa molar dividida entre θ, lo que intercambia una unidad en esa reacción: la masa de un equivalente.',
        ejemplos: ['Ca(OH)₂ con θ = 2: 74/2 = 37 g.', 'HCl con θ = 1: 36,5 g.', 'Al(OH)₃ con θ = 3: 78/3 = 26 g.'], ver: ['equivalente', 'masa molar'] },
    ],
    // Laboratorio (docs/teoria.md §4b), sin preguntas. Los rótulos y la lectura dicen las entradas, para que la miniatura
    // guardada se lea sola.
    laboratorio: [
      {
        id: 'caja-reactor', titulo: 'La caja donde reaccionan', pieza: 'quim-reactor-3d',
        // Segunda vuelta (16 dic, pedido de Karma: más variedad): seis ecuaciones. Los controles h y x conservan su id
        // (los casos guardados de h2o y nh3 siguen igual); ahora se llaman «reactivo 1» y «reactivo 2», en el orden de la
        // ecuación elegida, y la lectura dice la fórmula de cada uno.
        consigna: 'Gira la caja, elige la ecuación y cuántas partículas hay. La reacción corre sola, en cámara lenta. Toca una molécula y te dice qué es.',
        controles: [
          { id: 'r', etiqueta: 'Ecuación', opciones: Q3.ECUACIONES.map(valor => ({ valor, texto: Q3.receta(valor).ec })) },
          { id: 'h', etiqueta: 'reactivo 1', color: 'c-f', min: 1, max: 9, paso: 1, inicio: 6, unidad: 'partículas', decimales: 0 },
          { id: 'x', etiqueta: 'reactivo 2', color: 'c-f', min: 1, max: 9, paso: 1, inicio: 2, unidad: 'partículas', decimales: 0 },
          { id: 't', etiqueta: 'tiempo', min: 0, max: 12, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
        ],
        dibujo: v => ({ datos: reac(v).datos, estado: {} }),
        lectura: lecturaReactor,
        invitaciones: [
          { texto: 'Logra que no sobre nada y se formen al menos 4 moléculas de producto.',
            logrado: v => { const R = reac(v); return !R.sobraH && !R.sobraX && R.producto >= 4; }, bien: 'Proporción justa: las moléculas van como los coeficientes.' },
          { texto: 'Haz que limite el O₂ y que sobren al menos 3 H₂.',
            logrado: v => { const R = reac(v); return v.r === 'h2o' && R.lim === 'x' && R.sobraH >= 3; }, bien: 'El O₂ se acabó: los H₂ con halo no tienen con quién reaccionar.' },
          { texto: 'Con el amoniaco, que se acabe primero el reactivo del que hay más.',
            logrado: v => { const R = reac(v); return v.r === 'nh3' && v.h > v.x && R.lim === 'h' && !R.sobraH; }, bien: 'Hay más H₂, pero cada N₂ pide tres.' },
          { texto: 'Detén el tiempo cuando ya hay producto y aún quedan los dos reactivos.',
            logrado: v => { const R = reac(v); return R.formado > 0 && R.quedanH > 0 && R.quedanX > 0; },
            pista: 'Toca Pausa y mueve el tiempo con − y +.', bien: 'A mitad de camino, los reactivos conviven con el producto.' },
          { texto: 'Guarda dos casos con el mismo producto y distinto reactivo que sobra.',
            logrado: (v, g) => { const A = reac(v), sa = sobraSolo(A); return A.producto > 0 && sa !== ''
              && g.some(x => x.r === v.r && x.h === v.h && x.x === v.x)
              && g.some(x => { const B = reac(x); return x.r === v.r && B.producto === A.producto && sobraSolo(B) !== '' && sobraSolo(B) !== sa; }); },
            testigo: [{ r: 'h2o', h: 4, x: 3, t: 0 }, { r: 'h2o', h: 6, x: 2, t: 0 }],
            bien: 'El producto lo decide el limitante; lo que sobra no suma.' },
          { texto: 'Con el metano, consigue al menos 3 CO₂ sin que sobre nada.',
            logrado: v => { const R = reac(v); return v.r === 'ch4' && !R.sobraH && !R.sobraX && R.productos[0].n >= 3; },
            bien: 'Cada CH₄ pide dos O₂ y da un CO₂ y dos H₂O.' },
        ],
      },
      {
        id: 'limitante-libre', titulo: 'Dos ecuaciones, un limitante', pieza: 'quim-particulas',
        consigna: 'Elige la ecuación y los moles del primer reactivo; el segundo cambia solo. Cada grupito de bolitas es 1 mol; lo que sobra lleva aro.',
        controles: [
          { id: 'r', etiqueta: 'Ecuación', opciones: Object.keys(RECETAS).map(k => ({ valor: k, texto: RECETAS[k].ec })) },
          { id: 'x', etiqueta: 'primer reactivo', color: 'c-f', min: 0, max: 8, paso: 1, inicio: 3, unidad: 'mol', decimales: 0 },
          { id: 'y', etiqueta: 'segundo reactivo', color: 'c-f', min: 0, max: 12, paso: 1, inicio: 6, unidad: 'mol', decimales: 0, auto: { velocidad: 1.2, modo: 'rebota' } },
        ],
        dibujo: v => ({ datos: libre(v).dib, estado: {} }),
        lectura: v0 => { const v = Object.assign({}, v0, { x: Math.round(v0.x), y: Math.round(v0.y) }), Rr = RECETAS[v.r], L = libre(v); return [`${v.x} ${Rr.a[1]} + ${v.y} ${Rr.b[1]} → ${L.rec * Rr.c[2]} ${Rr.c[1]}`, L.sa + L.sb ? `; sobra ${L.sa ? `${L.sa} ${Rr.a[1]}` : `${L.sb} ${Rr.b[1]}`}` : '; no sobra nada']; },
        invitaciones: [
          { texto: 'Busca una mezcla que dé producto y en la que no sobre nada.', logrado: v => { const L = libre(v); return L.rec > 0 && !L.sa && !L.sb; }, bien: 'Proporción justa: los moles van como los coeficientes.' },
          { texto: 'En la del agua, que se acabe primero el reactivo del que hay más moles.', logrado: v => { const L = libre(v); return v.r === 'h2o' && v.x > v.y && L.sa === 0 && L.sb > 0; }, bien: 'Hay más H₂, pero se pide el doble.' },
          { texto: 'Saca la mayor cantidad de producto posible sin que sobre nada.', logrado: v => { const L = libre(v); return !L.sa && !L.sb && L.rec * RECETAS[v.r].c[2] === techo(); }, bien: 'El techo lo pone el reactivo que llega primero a su tope.' },
          { texto: 'Guarda dos mezclas con el mismo producto y distinto sobrante.',
            logrado: (v, g) => { const L = libre(v); return L.rec > 0 && g.some(x => { const X = libre(x); return x.r === v.r && X.rec === L.rec && X.sa + X.sb !== L.sa + L.sb; }) && g.some(x => x.r === v.r && x.x === v.x && x.y === v.y); },
            bien: 'Lo que sobra no suma producto: manda el limitante.' },
        ],
      },
      {
        id: 'hierro-azufre', titulo: 'Balanza del hierro y azufre', pieza: 'quim-estequio',
        consigna: 'Elige las masas de hierro y de azufre: Fe + S → FeS. Compara la barra de antes con la de después.',
        controles: [
          { id: 'fe', etiqueta: 'Fe', color: 'c-o', min: 14, max: 112, paso: 14, inicio: 56, unidad: 'g', decimales: 0 },
          { id: 's', etiqueta: 'S', color: 'c-o', min: 8, max: 64, paso: 8, inicio: 40, unidad: 'g', decimales: 0 },
        ],
        dibujo: v => balanzaFe(v.fe, v.s),
        lectura: v => { const h = hierro(v.fe, v.s); return [Ms(`${f(v.fe + v.s)} g`), ' antes = ', Ms(`${f(h.mP)} g`), ' de FeS + ', Ms(`${f(h.sobraFe + h.sobraS)} g`), ' que sobran']; },
        invitaciones: [
          { texto: 'Logra que no sobre nada con más de 100 g en la balanza.', logrado: v => { const h = hierro(v.fe, v.s); return h.sobraFe < 1e-9 && h.sobraS < 1e-9 && v.fe + v.s > 100; }, bien: 'Proporción justa: el hierro pesa 56/32 veces el azufre.' },
          { texto: 'Con más de 80 g de hierro, que se acabe primero el de más gramos.', logrado: v => { const h = hierro(v.fe, v.s); return v.fe > 80 && ((h.lim === 'Fe' && v.fe > v.s) || (h.lim === 'S' && v.s > v.fe)); }, bien: 'El hierro pesa más por mol: más gramos no siempre es más moles.' },
          { texto: 'Haz que sobre más masa de la que se forma de FeS.', logrado: v => { const h = hierro(v.fe, v.s); return h.sobraFe + h.sobraS > h.mP; }, bien: 'Mucho de uno y poco del otro: casi todo queda sin reaccionar.' },
        ],
      },
      {
        id: 'caliza', titulo: 'La caliza de verdad', pieza: 'barra-porcentaje',
        consigna: 'Cambia cuánta caliza entra, su pureza y el rendimiento del horno. Arrastra el borde de la parte pura y el final de la barra.',
        controles: [
          { id: 'mm', etiqueta: 'Caliza', color: 'c-o', min: 50, max: 400, paso: 50, inicio: 200, unidad: 'g', decimales: 0 },
          { id: 'p', etiqueta: 'Pureza', color: 'c-h', min: 10, max: 100, paso: 5, inicio: 80, unidad: '%', decimales: 0 },
          { id: 'e', etiqueta: 'Rendimiento', color: 'c-h', min: 10, max: 100, paso: 5, inicio: 70, unidad: '%', decimales: 0 },
        ],
        dibujo: v => calizaM(v),
        lectura: v => [Ms(`${v.mm} g`), ` de caliza, ${v.p} % y ${v.e} %: `, m_, ` = ${f(v.mm * RAZ_CAL * v.p / 100 * v.e / 100, 1)} g de CaO`],
        arrastres: arrastresBarra(),
        invitaciones: [
          { texto: 'Consigue justo 56 g de CaO.', logrado: v => Math.abs(cao(v) - 56) < 1e-6, bien: '56 g salen de 100 g de CaCO₃ puro bien aprovechado. ¿Hay otra manera?' },
          { texto: 'Guarda dos casos con pureza y rendimiento intercambiados, misma caliza. Compara el CaO.',
            logrado: (v, g) => v.p !== v.e && g.some(x => x.mm === v.mm && x.p === v.e && x.e === v.p) && g.some(x => x.mm === v.mm && x.p === v.p && x.e === v.e),
            bien: 'El mismo CaO: los dos recortes se multiplican y el orden no importa.' },
          { texto: 'Busca la caliza más liviana que igual dé al menos 100 g de CaO.', logrado: v => cao(v) >= 100 - 1e-9 && v.mm === liviana(), bien: 'Con tan poca caliza, pureza y rendimiento tienen que estar al tope.' },
          { texto: 'Haz que las impurezas pesen más que el CaO que se obtiene.', logrado: v => v.mm * (100 - v.p) / 100 > cao(v), bien: 'Mucha piedra y poco producto. ¿Qué pesa más aquí, la pureza o el horno?' },
        ],
      },
    ],
    laboratorioIdeas: { 'caja-reactor': ['reactivo-limitante'], 'limitante-libre': ['reactivo-limitante'], 'hierro-azufre': ['exceso'], caliza: ['pureza-rendimiento'] },
    ideas: [razon, via, limita, exceso, pureza, equivalente],
    _probar: { R, molmol, masaMasa, limCaso, masaLim, purRen, hierro, P1, P2, P3, P4, P5, P6, RAZ_FE, M_LIOH, AA, CV },
  };
});
