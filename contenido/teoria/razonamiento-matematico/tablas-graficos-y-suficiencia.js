/*
 * Teoría de «Tablas, gráficos y suficiencia de datos» (razonamiento-matematico.tablas-graficos-y-suficiencia). Molde:
 * docs/teoria.md y docs/molde-unidad.md. Etapa 16 del plan de calidad (docs/plan-calidad.md §7), rama «Tiempo y datos» de
 * razonamiento matemático. Propuesta: docs/etapa16/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y
 * revisa después). Seis ideas, con un hilo: antes de operar, se lee qué dice cada número (su fila y su columna, su
 * escala, su base, su partido), y al final se decide si lo que se sabe alcanza para una sola respuesta.
 *   1. doble-entrada «Fila, columna y total» (el cuaderno del quiosco) · 2. barras-y-sectores «Escala y ángulo» (el
 *   afiche del mural) · 3. porcentaje-y-base «El porcentaje pide su base» (las dos aulas) · 4. partidos-y-puntos
 *   «Partidos y puntos del torneo» (la pizarra del campeonato) · 5. tabla-de-goles «Cada gol se anota dos veces» (el
 *   triangular) · 6. suficiencia «Alcanza si la respuesta es única» (las tarjetas I y II).
 * De la unidad de antes: suficiencia conserva su id con otra Predice; leer-con-escala (el eje cortado) vive ahora en la
 * Predice de la idea 2 y puntos-de-una-liga en la idea 4. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionTG,
 * estudiadaTG). No repite Tanto por ciento de Aritmética (descuentos y aumentos sucesivos): aquí el porcentaje se lee de
 * una tabla o de un gráfico y se cuida su base.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-datos fija sus papeles y la prueba de la unidad lo
 * comprueba):
 *   f violeta ... lo pedido, ya hallado. En las figuras, solo al resolver.
 *   o naranja ... la parte: la casilla o la cantidad que se toma; GF, los goles a favor.
 *   i turquesa .. el total o la base de esa parte; GC, los goles en contra.
 *   h carmín .... el ángulo de un sector.
 *   tinta ....... n, I y II, y los números de todos los días. Sin verde: el verde no va junto al naranja.
 * Letras (letras): n, GF, GC, PJ, PG, PE, PP, Pts, I y II. «×» y «÷» en el texto.
 * Errores: T01 a T19 de la investigación (docs/investigacion/etapa16/…; T03 a T05 documentados en futuros maestros
 * españoles, el resto hipótesis) y T20 a T28, nuevos de esta etapa (hipótesis): T20 quedarse en un paso intermedio ·
 * T21 sumar en vez de restar · T22 contar cada partido dos veces · T23 creer que un empate quita 2 puntos · T24 tomar los
 * goles de todo el torneo por los de un partido · T25 cruzar a favor con en contra · T26 deshacer un aumento restando el
 * mismo porcentaje · T27 sumar porcentajes de bases distintas · T28 creer que un eje cortado borra los datos.
 * Historia: William Playfair y los primeros gráficos. Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: hallar el número que falta en una tabla con sus totales.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla una casilla cuando falta también su total, pasando por el total general.
 *   Orden de atención: 1.º la casilla con «?» · 2.º su fila y su columna · acción: mover el número de la casilla.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿a qué total le resto, y qué le resto?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-datos';
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Un número como lo lee el alumno: entero, o con los decimales que hagan falta (hasta 2), con coma.
  const num = v => Kit.formatear(v, entero(v) ? 0 : entero(v * 10) ? 1 : 2);
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // la parte: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el total o la base: turquesa
  const CH = t => ({ v: 'c-h', t: String(t) });  // el ángulo de un sector: carmín
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const pl = (x, uno, varios) => `${num(x)} ${x === 1 ? uno : varios}`;
  const may = t => t[0].toUpperCase() + t.slice(1);
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };

  // Un caso es lo que arma cada tipo de ejercicio: { clave, enunciado, datos, figura, pasos: [{ texto, ecuacion }], valor,
  // txt (cómo se escribe una respuesta), unidad (lo que acompaña a la respuesta), errores: [{ id, valor, error, siFuera,
  // corto }], pide, tengo, regla, sentido }. De un caso salen un ejemplo, un «Así se resuelve» y un «Ahora tú»: los
  // números los calcula siempre el mismo código (regla 1).
  // Los errores que dan una opción distinta de la correcta y de las anteriores; con números, a más del 2 % de la correcta.
  function distintos(c, max) {
    const bien = c.txt(c.valor), vistos = new Set([bien]), out = [];
    for (const e of c.errores) {
      if (!e || e.valor === null || e.valor === undefined || (typeof e.valor === 'number' && (!Number.isFinite(e.valor) || e.valor < 0))) continue;
      const t = c.txt(e.valor);
      if (/NaN|undefined|Infinity/.test(t) || vistos.has(t)) continue;
      if (typeof e.valor === 'number' && typeof c.valor === 'number' && Math.abs(e.valor - c.valor) < 0.02 * Math.abs(c.valor)) continue;
      vistos.add(t); out.push(Object.assign({ texto: t }, e));
      if (out.length >= max) break;
    }
    return out;
  }
  // Un caso puede traer `ordenAhora` (ids de sus errores): «Ahora tú» toma sus tres distractores en ese orden, para que la
  // correcta no quede siempre como la menor (auditoría, 10 dic); los ejemplos siguen con el orden de `errores`.
  const ordenado = c => (c.ordenAhora ? Object.assign({}, c, { errores: c.ordenAhora.map(id => c.errores.find(e => e.id === id)) }) : c);
  const opcionesDe = c => [{ id: 'c', texto: c.txt(c.valor), correcta: true }].concat(distintos(ordenado(c), 3).map(e => ({ id: e.id, texto: e.texto, error: e.error, siFuera: e.siFuera })));
  const unir = pasos => ({ texto: pasos.map(p => p.texto).join(' '), ecuacion: pasos.filter(p => p.ecuacion).flatMap((p, k) => (k ? ['   ·   '] : []).concat(p.ecuacion)) });
  // Busca un caso nuevo (que no sea del juego, la predicción ni un ejemplo) con cuatro opciones.
  function casoNuevo(idea, armar) {
    let c = null;
    for (let k = 0; k < 400; k++) { c = armar(); if (c && !usado(idea, c.clave) && distintos(ordenado(c), 3).length === 3) return c; }
    throw new Error(`casoNuevo ${idea}: sin caso`);
  }
  // Con 1, la unidad en singular («1 gol», no «1» suelto; auditoría, 10 dic).
  const SING = { goles: 'gol', empates: 'empate', mujeres: 'mujer', varones: 'varón', visitantes: 'visitante' };
  const singular = u => u.replace(/^(\S+)/, w => SING[w] || (/s$/.test(w) ? w.slice(0, -1) : w));
  const respuestaDe = c => [F(c.unidad ? `${c.txt(c.valor)} ${c.valor === 1 ? singular(c.unidad) : c.unidad}` : c.txt(c.valor))];
  // Un ejemplo: en el nivel 3 lleva alternativas (la correcta, en la letra pedida) y el resuelto nombra cada incorrecta
  // por su valor, con el error del que sale.
  function ej(nivel, titulo, c, letra) {
    const e = { nivel, titulo, enunciado: c.enunciado, datos: c.datos, figura: c.figura, solucion: c.pasos.slice(), respuesta: respuestaDe(c), _caso: c.clave };
    if (!letra) return e;
    const ds = distintos(c, 4), k = 'ABCDE'.indexOf(letra);
    if (ds.length < 3 || k > ds.length) throw new Error(`ejemplo «${titulo}»: ${ds.length} distractores, no alcanza para la letra ${letra}`);
    const alts = ds.map(d => d.texto); alts.splice(k, 0, c.txt(c.valor));
    e.alternativas = alts;
    for (let i = 0; i < ds.length; i += 2) e.solucion.push({ texto: ds.slice(i, i + 2).map((d, j) => `${j ? d.texto.replace(/^Empataron/, 'empataron') : d.texto} ${d.corto}`).join('; ') + '.' });
    e.respuesta = [{ negrita: letra }, ', '].concat(respuestaDe(c));
    return e;
  }
  const resuelveDe = c => ({ enunciado: c.enunciado, datos: c.datos, dibujo: c.figura,
    pasos: [{ tipo: 'pide', texto: c.pide }, { tipo: 'datos', texto: c.tengo }, { tipo: 'regla', texto: c.regla },
      Object.assign({ tipo: 'cuentas' }, unir(c.pasos)), { tipo: 'sentido', texto: c.sentido }],
    respuesta: respuestaDe(c) });
  const ahoraDe = c => ({ pregunta: c.enunciado, datos: c.datos, dibujo: c.figura, opciones: opcionesDe(c), solucion: unir(c.pasos) });
  const h = (id, valor, error, siFuera, corto) => ({ id, valor, error, siFuera, corto });

  // ====================================================================================================================
  // ---------- Idea 1: fila, columna y total ----------
  // Objeto de la primera pantalla: el cuaderno del quiosco (rm-datos, escena «tabla»). Cambia: la casilla de jugos de la
  // mañana. · Permanece: los totales. · Progresa: la fila que cuadra con su total. · Se reserva: una casilla a la que
  // también le falta su total (Predice). · Debe verse: la casilla con su fila y su columna.
  const D1_TOT = 'Total de una fila o de una columna: la suma de sus casillas.';
  const D1_GEN = 'Total general: la suma de los totales de fila; también, la de los totales de columna.';
  const CT1 = [
    { id: 'quiosco', titulo: 'Quiosco: ventas del lunes', filas: ['Jugos', 'Panes'], cols: ['Mañana', 'Tarde'], cu: ['Cuántos', 'Cuántos'], sus: ['jugos', 'panes'], verbo: 'se vendieron', cuando: ['en la mañana', 'en la tarde'], intro: 'El cuaderno del quiosco anota las ventas del lunes por turno.' },
    { id: 'biblioteca', titulo: 'Biblioteca: préstamos', filas: ['Cuentos', 'Revistas'], cols: ['Lunes', 'Martes'], cu: ['Cuántos', 'Cuántas'], sus: ['cuentos', 'revistas'], verbo: 'se prestaron', cuando: ['el lunes', 'el martes'], intro: 'La biblioteca del colegio anota sus préstamos de dos días.' },
    { id: 'feria', titulo: 'Feria: sacos vendidos', filas: ['Papa', 'Quinua'], cols: ['Sábado', 'Domingo'], cu: ['Cuántos', 'Cuántos'], sus: ['sacos de papa', 'sacos de quinua'], verbo: 'se vendieron', cuando: ['el sábado', 'el domingo'], intro: 'Un puesto de la feria de Juliaca anota los sacos que vende cada día.' },
    { id: 'lancha', titulo: 'Lancha a los Uros', filas: ['Adultos', 'Niños'], cols: ['Mañana', 'Tarde'], cu: ['Cuántos', 'Cuántos'], sus: ['adultos', 'niños'], verbo: 'viajaron', cuando: ['en la mañana', 'en la tarde'], intro: 'Una lancha del muelle de Puno anota a sus pasajeros de un día.' },
    { id: 'comedor', titulo: 'Comedor: raciones', filas: ['Desayunos', 'Almuerzos'], cols: ['Lunes', 'Martes'], cu: ['Cuántos', 'Cuántos'], sus: ['desayunos', 'almuerzos'], verbo: 'se sirvieron', cuando: ['el lunes', 'el martes'], intro: 'El comedor del colegio anota las raciones que sirve cada día.' },
    { id: 'taller', titulo: 'Taller de danza', filas: ['Mujeres', 'Varones'], cols: ['4.º', '5.º'], cu: ['Cuántas', 'Cuántos'], sus: ['mujeres', 'varones'], verbo: 'se inscribieron', cuando: ['de 4.º', 'de 5.º'], intro: 'El taller de danza del colegio anota a sus inscritos por grado.' },
  ];
  const ctx1 = id => CT1.find(c => c.id === id);
  // Una tabla de dos filas y dos columnas con sus totales; celda(f, c, valor) dice qué se escribe (f o c = 2: un total).
  function tabla1(ctx, m, celda) {
    const rt = [m[0][0] + m[0][1], m[1][0] + m[1][1]], ct = [m[0][0] + m[1][0], m[0][1] + m[1][1]], G = rt[0] + rt[1];
    const val = (f, c) => (f < 2 && c < 2 ? m[f][c] : f < 2 ? rt[f] : c < 2 ? ct[c] : G);
    return { escena: 'tabla', soporte: 'cuaderno', titulo: ctx.titulo, columnas: ctx.cols.concat('Total'), filas: ctx.filas.concat('Total'), total: true, totalCol: true,
      celdas: [0, 1, 2].map(f => [0, 1, 2].map(c => celda(f, c, val(f, c)))) };
  }
  const celdaDe = (pide, ocultas = []) => (f, c, v) => (f === pide[0] && c === pide[1] ? { t: '?', resalto: true }
    : ocultas.some(o => o[0] === f && o[1] === c) ? '' : f === 2 || c === 2 ? { t: num(v), papel: 'factor' } : num(v));
  // Tipo «fila» (nivel 1): falta una casilla y se conoce el total de su fila. Un paso.
  function tFila(o) {
    const { ctx, m, f, c } = o, rt = m[f][0] + m[f][1], otra = m[f][1 - c], v = m[f][c], arriba = m[1 - f][c], ct = v + arriba, G = rt + m[1 - f][0] + m[1 - f][1];
    return { clave: `fila|${ctx.id}|${m}|${f}${c}`,
      enunciado: `${ctx.intro} Falta una casilla. ¿${ctx.cu[f]} ${ctx.sus[f]} ${ctx.verbo} ${ctx.cuando[c]}?`,
      datos: [D1_TOT], figura: fig(tabla1(ctx, m, celdaDe([f, c]))),
      pasos: [{ texto: `La casilla está en la fila «${ctx.filas[f]}», que suma ${rt}. La otra casilla de esa fila vale ${otra}.`, ecuacion: [I(rt), ' − ', O(otra), ' = ', F(v)] }],
      valor: v, txt: num, unidad: ctx.sus[f],
      errores: [
        h('suma', rt + otra, 'T21', `Bien elegidos el total de la fila, ${rt}, y su otra casilla, ${otra}. Pero el total ya contiene a las dos casillas: se resta, no se suma.`, 'suma el total con la otra casilla'),
        h('general', G - rt, 'T01', `Restaste al total general el total de la fila: ${G} − ${rt} = ${G - rt}. Ese número es el total de la otra fila, no la casilla.`, 'es el total de la otra fila'),
        h('otra-direccion', ct - otra, 'T01', `Bien la idea de restar a un total. Pero ${ct} es el total de la columna y ${otra} está en la fila: se resta en una sola dirección.`, 'mezcla el total de la columna con una casilla de la fila'),
        h('vecina', arriba, 'T02', `Copiaste la casilla vecina de la columna, ${arriba}. Nada dice que las dos filas tengan lo mismo: la casilla sale de su total.`, 'copia la casilla vecina'),
      ],
      // «Ahora tú»: primero los errores que pueden quedar por debajo de la casilla (antes era la menor en 52 de cada 100).
      ordenAhora: ['vecina', 'otra-direccion', 'suma', 'general'],
      pide: `Piden una casilla de la tabla: la de la fila «${ctx.filas[f]}» y la columna «${ctx.cols[c]}».`,
      tengo: `El total de esa fila, ${rt}, y su otra casilla, ${otra}. También el total de la columna, ${ct}.`,
      regla: 'El total de una fila es la suma de sus casillas: la casilla que falta es el total menos las otras.',
      sentido: { texto: `Comprobación por la columna «${ctx.cols[c]}»: con la casilla hallada, tiene que dar su total.`, ecuacion: [`${arriba} + ${v} = ${ct}`] } };
  }
  // Tipo «general» (nivel 2): faltan la casilla, el total de su fila y el de su columna; se pasa por el total general.
  function tGeneral(o) {
    const { ctx, m, f, c } = o, rt = m[f][0] + m[f][1], rtO = m[1 - f][0] + m[1 - f][1], otra = m[f][1 - c], v = m[f][c], arriba = m[1 - f][c], ct = v + arriba, G = rt + rtO, ctO = G - ct;
    return { clave: `general|${ctx.id}|${m}|${f}${c}`,
      enunciado: `${ctx.intro} Faltan una casilla y dos totales. ¿${ctx.cu[f]} ${ctx.sus[f]} ${ctx.verbo} ${ctx.cuando[c]}?`,
      datos: [D1_TOT, D1_GEN], figura: fig(tabla1(ctx, m, celdaDe([f, c], [[f, 2], [2, c]]))),
      pasos: [
        { texto: `Falta el total de la fila «${ctx.filas[f]}»: es el total general menos el total de la otra fila.`, ecuacion: [I(G), ' − ', I(rtO), ' = ', I(rt)] },
        { texto: `En esa fila, la otra casilla vale ${otra}.`, ecuacion: [I(rt), ' − ', O(otra), ' = ', F(v)] }],
      valor: v, txt: num, unidad: ctx.sus[f],
      errores: [
        h('total-fila', rt, 'T20', `Bien: ${G} − ${rtO} = ${rt} es el total de la fila. Pero ese total junta dos casillas; falta quitarle ${otra}.`, 'es el total de la fila, no la casilla'),
        h('total-columna', ct, 'T20', `Bien: ${G} − ${ctO} = ${ct} es el total de la columna. Pero ahí está también la casilla ${arriba}; falta quitarla.`, 'es el total de la columna'),
        // «cruzada» va antes que «general» (10 dic): puede quedar por debajo de la casilla, y así la correcta no es siempre la menor.
        h('cruzada', rt - arriba, 'T01', `Bien el total de la fila, ${rt}. Pero le quitaste ${arriba}, que está en la otra fila: se quita la casilla de su misma fila, ${otra}.`, 'resta una casilla de la otra fila'),
        h('general', G - otra, 'T01', `Restaste al total general la casilla vecina: ${G} − ${otra} = ${G - otra}. Pero el total general también cuenta la otra fila, que suma ${rtO}.`, 'resta al total general una sola casilla'),
        h('vecina', arriba, 'T02', `Copiaste la casilla de la otra fila en la misma columna, ${arriba}. Nada dice que las dos filas tengan lo mismo: la casilla sale de su total.`, 'copia la casilla vecina'),
      ],
      // «Ahora tú»: con «vecina», la correcta deja de ser casi siempre la menor (antes, 60 de cada 100).
      ordenAhora: ['total-fila', 'cruzada', 'vecina', 'total-columna', 'general'],
      pide: `Piden la casilla de la fila «${ctx.filas[f]}» y la columna «${ctx.cols[c]}». No se conoce el total de esa fila.`,
      tengo: `El total general, ${G}; el total de la otra fila, ${rtO}, y la otra casilla de la fila pedida, ${otra}.`,
      regla: 'El total general suma los totales de fila. Con el total de la fila, la casilla que falta es ese total menos las otras.',
      sentido: { texto: `Comprobación por la columna «${ctx.cols[c]}»: su total es el general menos el de la otra columna, ${ct}.`, ecuacion: [`${arriba} + ${v} = ${ct}`] } };
  }
  // Tipo «cruce» (nivel 3, de examen): un enunciado da el total general, un total de fila, un total de columna y una
  // casilla; se pide la casilla opuesta. m00 = L − hh; lo pedido es m01 = M − m00.
  const CX1 = [
    { id: 'salon', titulo: 'Salón de 5.º', filas: ['Mujeres', 'Varones'], cols: ['Lonchera', 'Quiosco'], unidad: 'mujeres',
      enun: (N, M, L, hh) => `En un salón de ${N} alumnos, ${M} son mujeres. Traen lonchera ${L} alumnos, y ${hh} de ellos son varones; los demás compran en el quiosco. ¿Cuántas mujeres compran en el quiosco?` },
    { id: 'sillustani', titulo: 'Visitas a Sillustani', filas: ['Adultos', 'Niños'], cols: ['Mañana', 'Tarde'], unidad: 'adultos',
      enun: (N, M, L, hh) => `Un sábado visitaron Sillustani ${N} personas, ${M} de ellas adultas. En la mañana llegaron ${L} personas, y ${hh} de ellas eran niños; las demás llegaron en la tarde. ¿Cuántos adultos llegaron en la tarde?` },
    { id: 'sacos', titulo: 'Sacos del puesto', filas: ['Papa', 'Oca'], cols: ['Vendidos', 'Quedan'], unidad: 'sacos de papa',
      enun: (N, M, L, hh) => `Un puesto llevó ${N} sacos a la feria, ${M} de ellos de papa y el resto de oca. Vendió ${L} sacos, y ${hh} de ellos eran de oca. ¿Cuántos sacos de papa le quedaron?` },
    { id: 'libros', titulo: 'Libros prestados', filas: ['Cuentos', 'Novelas'], cols: ['A tiempo', 'Tarde'], unidad: 'cuentos',
      enun: (N, M, L, hh) => `La biblioteca prestó ${N} libros, ${M} de ellos cuentos y el resto novelas. Volvieron a tiempo ${L} libros, y ${hh} de ellos eran novelas. ¿Cuántos cuentos volvieron tarde?` },
    { id: 'ciencias', titulo: 'Feria de ciencias', filas: ['4.º', '5.º'], cols: ['Maquetas', 'Otros'], unidad: 'proyectos',
      enun: (N, M, L, hh) => `En la feria de ciencias hay ${N} proyectos, ${M} de ellos de 4.º y el resto de 5.º. Son maquetas ${L} proyectos, y ${hh} de ellas son de 5.º. ¿Cuántos proyectos de 4.º no son maquetas?` },
  ];
  function tCruce(o) {
    const { ctx, N, M, L, hh } = o, m00 = L - hh, v = M - m00, [fa, fb] = ctx.filas, [ca, cb] = ctx.cols;
    if (m00 <= 0 || v <= 0 || N - M - hh <= 0) return null;
    const celdas = [['', { t: '?', resalto: true }, { t: num(M), papel: 'factor' }], [num(hh), '', ''], [{ t: num(L), papel: 'factor' }, '', { t: num(N), papel: 'factor' }]];
    return { clave: `cruce|${ctx.id}|${N}|${M}|${L}|${hh}`, enunciado: ctx.enun(N, M, L, hh), datos: [D1_TOT, D1_GEN],
      figura: fig({ escena: 'tabla', soporte: 'cuaderno', titulo: ctx.titulo, columnas: [ca, cb, 'Total'], filas: [fa, fb, 'Total'], total: true, totalCol: true, celdas }),
      pasos: [
        { texto: `La columna «${ca}» suma ${L}, y ${hh} son de la fila «${fb}»: el resto es de «${fa}».`, ecuacion: [I(L), ' − ', O(hh), ' = ', O(m00)] },
        { texto: `La fila «${fa}» suma ${M}: sin esa casilla, queda la de «${cb}».`, ecuacion: [I(M), ' − ', O(m00), ' = ', F(v)] }],
      valor: v, txt: num, unidad: ctx.unidad,
      errores: [
        h('sin-separar', M - L, 'T01', `Restaste ${M} − ${L} = ${M - L}. Pero los ${L} de «${ca}» no son todos de «${fa}»: ${hh} son de «${fb}».`, `es ${M} − ${L}: resta toda la columna «${ca}»`),
        h('intermedio', m00, 'T20', `Bien: ${L} − ${hh} = ${m00} es la casilla de «${fa}» en «${ca}». Pero se pide la de «${cb}»: falta restarla del total de la fila.`, `es la casilla de «${ca}»`),
        h('otra-fila', N - M - hh, 'T01', `Ese número es la casilla de «${fb}» en «${cb}». La pregunta es por la fila «${fa}».`, `es la casilla de la fila «${fb}»`),
        h('resta-vecina', M - hh, 'T01', `Restaste ${M} − ${hh} = ${M - hh}. Pero ${hh} está en la fila «${fb}»: a la fila «${fa}» se le quita su propia casilla de «${ca}».`, `es ${M} − ${hh}: a la fila «${fa}» le quita una casilla de la fila «${fb}»`),
        h('total-columna', N - L, 'T20', `Bien: ${N} − ${L} = ${N - L} es el total de «${cb}». Pero ahí están las dos filas; se pide solo «${fa}».`, `es ${N} − ${L}, el total de la columna «${cb}»`),
      ],
      pide: `Piden la casilla de la fila «${fa}» y la columna «${cb}» de una tabla que hay que armar con el enunciado.`,
      tengo: `El total general, ${N}; el total de la fila «${fa}», ${M}; el de la columna «${ca}», ${L}, y una casilla, ${hh}.`,
      regla: 'Cada total es la suma de sus casillas: una casilla que falta es su total menos las casillas conocidas.',
      sentido: { texto: `Comprobación: la columna «${cb}» suma ${N - L}, y la casilla de «${fb}» es ${N - M - hh}.`, ecuacion: [`${v} + ${N - M - hh} = ${N - L}`] } };
  }
  function azar1(r, tipo, cual) {
    if (tipo === 'cruce') {
      const ctx = r.elegir(cual === 'ahora' ? CX1.slice(0, 3) : CX1.slice(2)), N = 10 * r.ent(4, 12), M = r.ent(Math.floor(N * 0.45), Math.floor(N * 0.65)), L = r.ent(Math.floor(N * 0.35), Math.floor(N * 0.7)), hh = r.ent(5, Math.max(6, Math.floor(L / 2)));
      return tCruce({ ctx, N, M, L, hh });
    }
    const ctx = r.elegir(cual === 'ahora' ? CT1.slice(0, 3) : CT1.slice(3)), m = [[r.ent(12, 48), r.ent(12, 48)], [r.ent(12, 48), r.ent(12, 48)]];
    return (tipo === 'fila' ? tFila : tGeneral)({ ctx, m, f: r.ent(0, 1), c: r.ent(0, 1) });
  }
  const TIPOS1 = ['fila', 'general', 'cruce'];
  const J1 = { ctx: CT1[0], m: [[24, 18], [30, 25]] };
  const dibujoJ1 = v => fig(tabla1(J1.ctx, J1.m, (f, c, val) => (f === 0 && c === 0 ? { t: num(v.x), papel: 'dato', resalto: true } : f === 2 || c === 2 ? { t: num(val), papel: 'factor' } : num(val))));
  const P1 = { ctx: CT1[0], m: [[28, 20], [37, 35]] };
  const tablaP1 = (corte3) => Object.assign(tabla1(P1.ctx, P1.m, (f, c, val) => (f === 1 && c === 1 ? (corte3 ? [{ t: '?', resalto: true, hasta: 1 }, { t: num(val), papel: 'seguro', resalto: true, desde: 2 }] : { t: '?', resalto: true })
    : f === 1 && c === 2 ? (corte3 ? { t: num(val), papel: 'factor', desde: 1 } : '') : f === 2 && c === 1 ? (corte3 ? { t: num(val), papel: 'factor', desde: 3 } : '')
      : f === 2 || c === 2 ? { t: num(val), papel: 'factor' } : num(val))), {});
  const dobleEntrada = {
    id: 'doble-entrada',
    titulo: 'Fila, columna y total',
    pregunta: '¿Cómo se halla el número que falta en una tabla?',
    temas: ['Lectura de tablas y gráficos'],
    pieza: PZ,
    aprendizaje: 'Cada casilla se lee con su fila y su columna; la que falta es su total menos las casillas conocidas.',
    actividad: 'Mover el número de una casilla del cuaderno del quiosco hasta que su fila cuadre.',
    // Lee: el cuaderno, sus encabezados y sus totales. No dice qué hacer cuando falta también el total (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno del quiosco', texto: 'La señora del quiosco anota cada día lo que vende. Su cuaderno es una tabla de doble entrada: los productos van en las filas y los turnos, en las columnas.',
          pieza: PZ, dibujo: fig(tabla1(J1.ctx, J1.m, (f, c, val) => (f === 2 || c === 2 ? { t: num(val), papel: 'factor' } : num(val)))) },
        { titulo: 'Cada casilla, dos rótulos', texto: 'Cada fila y cada columna lleva su encabezado: «Jugos», «Tarde». El número 18 está en la fila «Jugos» y en la columna «Tarde»: son los jugos que se vendieron en la tarde.' },
        { titulo: 'Los totales', texto: 'La última columna tiene el total de cada fila y la última fila, el total de cada columna. La casilla de la esquina es el total general: todo lo que se vendió ese día.' },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego se borró una casilla. Cambia su número y mira si la fila llega a su total.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Se borró cuántos jugos se vendieron en la mañana. Los totales del cuaderno siguen ahí.',
      mision: {
        texto: 'Mueve la casilla de jugos de la mañana hasta que su fila sume su total.',
        logrado: v => v.x === J1.m[0][0],
        bien: ['Con 24 la fila da su total, y la columna de la mañana también cuadra.'],
      },
      voz: 'Mira el total de la fila de jugos.',
      leyenda: [
        { s: O('15'), t: 'la casilla que mueves (naranja)' },
        { s: I('Total'), t: 'la suma de su fila o columna (turquesa)' },
      ],
      controles: [{ id: 'x', etiqueta: 'Jugos de la mañana', min: 10, max: 40, paso: 1, inicio: 15, decimales: 0, color: 'c-o' }],
      dibujo: v => dibujoJ1(v),
      lectura: v => { const s = v.x + J1.m[0][1], t = J1.m[0][0] + J1.m[0][1]; return [O(num(v.x)), ` + ${J1.m[0][1]} = ${s}: `, s === t ? 'es el total de la fila' : s < t ? `faltan ${t - s} para ${t}` : `sobran ${s - t} sobre ${t}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En el cuaderno del martes faltan una casilla y dos totales. ¿Cuántos panes se vendieron en la tarde?',
      datos: ['Cada producto tiene su fila y cada turno, su columna.', 'La última fila y la última columna son los totales.'],
      voz: 'Busca primero un total que sí puedas hallar.',
      opciones: [
        { id: 'total-fila', texto: '72', error: 'T20', siFuera: 'Bien: 120 − 48 = 72 es el total de panes. Pero ese total junta la mañana y la tarde; falta quitarle los 37 de la mañana.' },
        { id: 'c', texto: '35', correcta: true },
        { id: 'total-columna', texto: '55', error: 'T20', siFuera: 'Bien: 120 − 65 = 55 es el total de la tarde. Pero ahí están también los 20 jugos; falta quitarlos.' },
        { id: 'general', texto: '83', error: 'T01', siFuera: 'Restaste al total general los panes de la mañana: 120 − 37 = 83. Pero el total general también cuenta los jugos, que suman 48.' },
      ],
      dibujo: fig(Object.assign(tablaP1(false), { titulo: 'Quiosco: ventas del martes' })),
      revelar: fig(Object.assign(tablaP1(true), { titulo: 'Quiosco: ventas del martes' }), { corte: 3 }),
      coincide: 'Coincide: los panes suman 72 en todo el día, y sin los 37 de la mañana quedan 35.',
      noCoincide: 'Revisemos qué total contiene a la casilla que falta.',
    },
    mira: {
      haz: ['Saca el total de panes', 'Réstale la mañana', 'Comprueba por la columna'],
      pieza: PZ,
      datos: Object.assign(tablaP1(true), { titulo: 'Quiosco: ventas del martes' }),
      voz: 'Primero, el total que falta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La casilla que falta está en la fila «Panes» y en la columna «Tarde». De su fila solo se conoce una casilla, 37, y falta el total.' },
        { estado: { corte: 1 }, texto: 'El total general reúne los totales de las dos filas. Los jugos suman 48: el resto es el total de panes.', ecuacion: [I('120'), ' − ', I('48'), ' = ', I('72')] },
        { estado: { corte: 2 }, texto: 'En la fila «Panes», el total es 72 y la mañana aporta 37: lo que queda es la tarde.', ecuacion: [I('72'), ' − ', O('37'), ' = ', F('35')] },
        { estado: { corte: 3 }, texto: 'Comprobación por la columna «Tarde»: su total es el general menos el de la mañana, 55, y tiene que salir al sumar sus casillas.', ecuacion: ['20 + 35 = 55'] },
      ],
    },
    regla: {
      texto: 'Cada casilla se lee con su fila y su columna. El total de una fila es la suma de sus casillas, y lo mismo el de una columna; el total general suma todos los totales de fila, o todos los de columna. Una casilla que falta es su total menos las casillas conocidas.',
      ecuacion: [O('casilla'), ' = ', I('total'), ' − las otras casillas', '   ·   ', I('total general'), ' = suma de los totales de fila'],
      dibujo: fig(Object.assign(tablaP1(true), { titulo: 'Quiosco: ventas del martes' }), { corte: 3 }),
      condicion: 'cada cosa contada está en una sola fila y en una sola columna, y el total es de esa misma fila o columna.',
      voz: 'Primero el total; después, la casilla.',
    },
    // En el mundo (docs/teoria.md, 4k). Censo 2017, departamento de Puno (INEI, resultados definitivos): 1 172 697
    // censados y 630 648 en el área urbana, según la investigación de la etapa. El 10 dic no se pudo abrir la fuente
    // primaria (el sitio del INEI no carga desde la sesión), así que se dan redondeados a miles, como aproximados.
    mundo: {
      hecho: 'El censo de Puno cuadra con una resta',
      parrafos: [
        `El censo de 2017 contó cerca de ${num(1173000)} personas en el departamento de Puno. El INEI publica ese número como el total de una tabla que separa a quienes viven en la zona urbana de quienes viven en la zona rural.`,
        `En la zona urbana se contaron cerca de ${num(631000)} personas de ese total censado. Como cada persona está en una sola de las dos casillas, la que falta se halla con el total, sin volver a contar a nadie.`,
      ],
      pregunta: {
        texto: 'Con esos números redondeados, ¿cerca de cuántas personas contó ese censo en la zona rural de Puno?',
        opciones: [
          { id: 'c', texto: `Cerca de ${num(1173000 - 631000)}`, correcta: true },
          { id: 'suma', texto: `Cerca de ${num(1173000 + 631000)}`, error: 'T21', siFuera: 'Sumaste el total con la zona urbana. Pero el total ya contiene a la zona urbana: para hallar la otra casilla, se resta.' },
          { id: 'igual', texto: `Cerca de ${num(631000)}`, error: 'T02', siFuera: 'Así las dos zonas tendrían la misma cantidad de personas, y juntas pasarían del total censado. La casilla que falta sale del total.' },
        ],
        porque: `El total es la suma de las dos zonas: la rural es el total menos la urbana, cerca de ${num(1173000 - 631000)} personas.`,
      },
      fuente: 'INEI, Censos Nacionales 2017: resultados definitivos del departamento de Puno (2018). Cifras redondeadas a miles.',
    },
    ejemplos: null,
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('doble-entrada', () => azar1(r, TIPOS1[s % 3], 'resuelve'))); } },
    // Ahora tú, por tipos (semilla % 3): 0 una casilla con el total de su fila · 1 una casilla sin su total (por el total
    // general) · 2 una tabla que se arma con un enunciado. Cada distractor da el valor de su error.
    ahoraTu: { pieza: PZ, voz: 'Ubica la fila y la columna de lo que piden.', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('doble-entrada', () => azar1(r, TIPOS1[s % 3], 'ahora'))); } },
  };
  // ---------- Ejemplos resueltos de «Fila, columna y total» ----------
  // Las respuestas las calcula el tipo de cada ejemplo (regla 1) y la prueba de la unidad las rehace aparte:
  // 1 → 17 · 2 → 23 · 3 → 27 · 4 → 16 · 5 → 58 · 6 → 29 · 7 → 9 · 8 → 17 · 9 → 45 · 10 → 16 · 11 → 18 (C) · 12 → 33 (A) ·
  // 13 → 18 (E) · 14 → 12 (B) · 15 → 14 (D).
  const EJ1 = [
    ej(1, 'Jugos de la tarde', tFila({ ctx: ctx1('quiosco'), m: [[26, 17], [31, 22]], f: 0, c: 1 })),
    ej(1, 'Revistas del lunes', tFila({ ctx: ctx1('biblioteca'), m: [[14, 19], [23, 12]], f: 1, c: 0 })),
    ej(1, 'Papa del domingo', tFila({ ctx: ctx1('feria'), m: [[18, 27], [15, 21]], f: 0, c: 1 })),
    ej(1, 'Niños de la mañana', tFila({ ctx: ctx1('lancha'), m: [[34, 28], [16, 13]], f: 1, c: 0 })),
    ej(1, 'Almuerzos del martes', tFila({ ctx: ctx1('comedor'), m: [[45, 52], [60, 58]], f: 1, c: 1 })),
    ej(2, 'Sin el total de panes', tGeneral({ ctx: ctx1('quiosco'), m: [[32, 24], [41, 29]], f: 1, c: 1 })),
    ej(2, 'Varones de 4.º', tGeneral({ ctx: ctx1('taller'), m: [[13, 16], [9, 14]], f: 1, c: 0 })),
    ej(2, 'Cuentos del martes', tGeneral({ ctx: ctx1('biblioteca'), m: [[21, 17], [12, 26]], f: 0, c: 1 })),
    ej(2, 'Adultos de la tarde', tGeneral({ ctx: ctx1('lancha'), m: [[38, 45], [19, 22]], f: 0, c: 1 })),
    ej(2, 'Quinua del sábado', tGeneral({ ctx: ctx1('feria'), m: [[24, 33], [16, 20]], f: 1, c: 0 })),
    ej(3, 'Mujeres que compran', tCruce({ ctx: CX1[0], N: 60, M: 34, L: 25, hh: 9 }), 'C'),
    ej(3, 'Tarde en Sillustani', tCruce({ ctx: CX1[1], N: 120, M: 85, L: 70, hh: 18 }), 'A'),
    ej(3, 'La papa que quedó', tCruce({ ctx: CX1[2], N: 80, M: 50, L: 46, hh: 14 }), 'E'),
    ej(3, 'Cuentos que volvieron tarde', tCruce({ ctx: CX1[3], N: 90, M: 54, L: 62, hh: 20 }), 'B'),
    ej(3, 'Proyectos de 4.º', tCruce({ ctx: CX1[4], N: 48, M: 27, L: 21, hh: 8 }), 'D'),
  ];
  dobleEntrada.ejemplos = EJ1;
  juntar('doble-entrada', EJ1, ['fila|quiosco|24,18,30,25|00', 'general|quiosco|28,20,37,35|11']);

  // ====================================================================================================================
  // ---------- Idea 2: escala y ángulo ----------
  // Objeto de la primera pantalla: el afiche del mural con la encuesta de deportes (rm-datos, escenas «barras» y
  // «sectores»). Cambia: el ángulo del sector de fútbol. · Permanece: el total, 120 alumnos. · Progresa: la parte que
  // representa el sector. · Se reserva: un gráfico de barras con el eje cortado (Predice). · Debe verse: el ángulo y el total.
  const D2_SEC = 'Parte de un sector = total × ángulo del sector ÷ 360°.';
  const D2_CIR = 'Los ángulos de todos los sectores suman 360°.';
  const D2_BAR = 'El valor de una barra se lee en la escala del eje, a la altura de su techo.';
  const D2_VEC = 'Cuántas veces cabe un valor en otro: se divide el otro entre el que cabe.';
  const sect = (titulo, total, partes, nota) => Object.assign({ escena: 'sectores', soporte: 'afiche', titulo, partes }, total ? { total } : {}, nota !== undefined ? { nota } : {});
  const CS2 = [
    { id: 'deporte', titulo: 'Deporte favorito', uni: 'alumnos', intro: T => `Una encuesta preguntó a ${T} alumnos por su deporte favorito.`, partes: [['Fútbol', 'eligieron fútbol'], ['Vóley', 'eligieron vóley'], ['Básquet', 'eligieron básquet'], ['Otros', 'eligieron otro deporte']] },
    { id: 'cosecha', titulo: 'Cosecha de la chacra', uni: 'sacos', intro: T => `Una chacra de Acora cosechó ${T} sacos entre varios cultivos.`, partes: [['Papa', 'fueron de papa'], ['Oca', 'fueron de oca'], ['Olluco', 'fueron de olluco'], ['Habas', 'fueron de habas']] },
    { id: 'libros', titulo: 'Libros de la biblioteca', uni: 'libros', intro: T => `La biblioteca del colegio tiene ${T} libros.`, partes: [['Cuentos', 'son de cuentos'], ['Ciencia', 'son de ciencia'], ['Historia', 'son de historia'], ['Poesía', 'son de poesía']] },
    { id: 'llegada', titulo: 'Cómo llegan al colegio', uni: 'alumnos', intro: T => `Se preguntó a ${T} alumnos cómo llegan al colegio.`, partes: [['A pie', 'llegan a pie'], ['Combi', 'llegan en combi'], ['Bici', 'llegan en bicicleta'], ['Moto', 'llegan en mototaxi']] },
  ];
  // Tipo «sector» (nivel 1): del ángulo a la cantidad (o, con inv, de la cantidad al ángulo). Un paso.
  function tSector(o) {
    const { ctx, T, gs, k, inv } = o, g = gs[k], v = T * g / 360, [n, q] = ctx.partes[k];
    if (!entero(v)) return null;
    const total = `Total: ${num(T)} ${ctx.uni}`;
    if (inv) return { clave: `angulo|${ctx.id}|${T}|${gs}|${k}`,
      enunciado: `${ctx.intro(num(T))} De ellos, ${num(v)} ${q}. ¿Cuánto mide el ángulo del sector «${n}»?`,
      datos: ['Ángulo de un sector = 360° × parte ÷ total.'], figura: fig(sect(ctx.titulo, total, gs.map((x, i) => ({ n: ctx.partes[i][0], g: x, rot: i === k ? '?' : undefined })), `${n}: ${num(v)} ${ctx.uni}`)),
      pasos: [{ texto: `El sector «${n}» es ${num(v)} de ${num(T)}: esa misma fracción de los 360° del círculo.`, ecuacion: ['360° × ', O(num(v)), ' ÷ ', I(num(T)), ' = ', F(`${g}°`)] }],
      valor: g, txt: x => `${num(x)}°`, unidad: '',
      errores: [
        h('por-ciento', 100 * v / T, 'T05', `Bien la fracción, ${num(v)} de ${num(T)}. Pero la multiplicaste por 100, y el círculo entero mide 360°.`, 'reparte 100 y no 360°'),
        h('media-vuelta', 180 * v / T, 'T05', `Bien la fracción, ${num(v)} de ${num(T)}. Pero la tomaste de 180°, media vuelta: el total es el círculo entero, 360°.`, 'reparte 180° y no 360°'),
        h('cantidad', v, 'T03', `${num(v)} es la cantidad de ${ctx.uni}. El ángulo sale de tomar esa misma fracción de 360°.`, 'es la cantidad, no el ángulo'),
        h('resto', 360 - g, 'T01', 'Ese es el ángulo de todo lo demás: lo que queda del círculo al quitar el sector pedido.', 'es el ángulo del resto del círculo'),
      ],
      pide: `Piden el ángulo del sector «${n}».`, tengo: `La parte, ${num(v)} ${ctx.uni}, y el total, ${num(T)}.`,
      regla: 'Un sector es del círculo, 360°, la misma fracción que su parte es del total.',
      sentido: `El sector tiene ${g < 180 ? 'menos' : g > 180 ? 'más' : 'justo'} de medio círculo, y su parte es ${g < 180 ? 'menos' : g > 180 ? 'más' : 'justo'} de la mitad del total: concuerda.` };
    return { clave: `sector|${ctx.id}|${T}|${gs}|${k}`,
      enunciado: `${ctx.intro(num(T))} En el gráfico, el sector «${n}» mide ${g}°. ¿Cuántos ${ctx.uni} ${q}?`,
      datos: [D2_SEC], figura: fig(sect(ctx.titulo, total, gs.map((x, i) => ({ n: ctx.partes[i][0], g: x, rot: i === k ? `${x}°` : undefined, papel: i === k ? 'angulo' : undefined, arco: i === k })))),
      pasos: [{ texto: `El sector mide ${g}° de los 360° del círculo: representa esa misma fracción del total, ${num(T)}.`, ecuacion: [I(num(T)), ' × ', CH(`${g}°`), ' ÷ 360° = ', F(num(v))] }],
      valor: v, txt: num, unidad: ctx.uni,
      errores: [
        h('por-ciento', T * g / 100, 'T05', `Bien: el sector es una fracción del total. Pero ${g}° no es ${g} de cada 100: el círculo entero mide 360°.`, 'toma los grados como si fueran de 100'),
        h('grados', g, 'T03', `${g} es el ángulo del sector, en grados. La cantidad sale de comparar ese ángulo con los 360° del círculo.`, 'es el ángulo, no la cantidad'),
        h('resto', T - v, 'T01', `Ese número es todo lo que no está en el sector «${n}»: el resto del círculo.`, 'es el resto del círculo'),
        h('media-vuelta', T * g / 180, 'T05', 'Bien la proporción. Pero comparaste con 180°, media vuelta: el total es el círculo entero, 360°.', 'compara con 180° y no con 360°'),
      ],
      pide: `Piden cuántos ${ctx.uni} representa el sector «${n}».`, tengo: `El total, ${num(T)} ${ctx.uni}, y el ángulo del sector, ${g}°.`,
      regla: 'Un sector es del total la misma fracción que su ángulo es de 360°.',
      sentido: `El sector tiene ${g < 180 ? 'menos' : g > 180 ? 'más' : 'justo'} de medio círculo, y ${num(v)} es ${g < 180 ? 'menos' : g > 180 ? 'más' : 'justo'} de la mitad de ${num(T)}: concuerda.` };
  }
  // Tipo «barras» (nivel 2): se leen dos o más barras en la escala de un eje que no empieza en 0, y se opera con los valores.
  const CB2 = [
    { id: 'granos', titulo: 'Venta de la semana (kg)', uni: 'kg', nombres: ['Quinua', 'Cañihua', 'Kiwicha', 'Maíz'], intro: 'El gráfico muestra los kilogramos que vendió un puesto del mercado.' },
    { id: 'lectura', titulo: 'Libros leídos por grado', uni: 'libros', nombres: ['1.º', '2.º', '3.º', '4.º'], intro: 'El gráfico muestra los libros que leyó cada grado en el plan lector.' },
    { id: 'museo', titulo: 'Visitantes del museo', uni: 'visitantes', nombres: ['Jue', 'Vie', 'Sáb', 'Dom'], intro: 'El gráfico muestra los visitantes de un museo de Puno en cuatro días.' },
    { id: 'leche', titulo: 'Leche acopiada (litros)', uni: 'litros', nombres: ['Lun', 'Mar', 'Mié', 'Jue'], intro: 'El gráfico muestra la leche que acopió una asociación de Ayaviri.' },
  ];
  // [mayor, menor, inicio del eje, paso]: el cociente y lo que muestra el dibujo salen exactos.
  const PARES2 = [[50, 40, 30, 10], [100, 80, 60, 20], [75, 60, 45, 15], [250, 200, 150, 50], [125, 100, 75, 25], [80, 40, 20, 20], [120, 60, 40, 20], [100, 40, 20, 20], [150, 60, 30, 30], [160, 40, 20, 20], [60, 30, 20, 10]];
  const barrasFig = (ctx, min, paso, vals) => { const max = Math.ceil((Math.max(...vals) + 1e-9) / paso) * paso; return fig({ escena: 'barras', soporte: 'afiche', titulo: ctx.titulo, min, max: max === Math.max(...vals) ? max + paso : max, paso, guias: true, barras: vals.map((v, i) => ({ n: ctx.nombres[i], v })), nota: `El eje empieza en ${min}` }); };
  function tBarras(o) {
    const { ctx, min, paso, vals, q, i, j } = o;
    if (q === 'total') {
      const S = vals.reduce((a, b) => a + b, 0), bajo = vals.map(v => min + Math.floor((v - min) / paso) * paso).reduce((a, b) => a + b, 0), marcas = vals.map(v => (v - min) / paso).reduce((a, b) => a + b, 0);
      return { clave: `total|${ctx.id}|${min}|${paso}|${vals}`,
        enunciado: `${ctx.intro} El eje vertical empieza en ${min} y sus marcas van de ${paso} en ${paso}. ¿Cuánto suman las ${vals.length} barras?`,
        datos: [D2_BAR, 'Un techo a media altura entre dos marcas vale el número que está a la mitad de ellas.'], figura: barrasFig(ctx, min, paso, vals),
        pasos: [
          { texto: `Cada barra se lee en la escala: ${vals.map((v, k) => `«${ctx.nombres[k]}», ${num(v)}`).join('; ')}.` },
          { texto: 'Se suman los valores leídos, no las alturas dibujadas.', ecuacion: [vals.map(num).join(' + '), ' = ', F(num(S))] }],
        valor: S, txt: num, unidad: ctx.uni,
        errores: [
          h('alturas', S - vals.length * min, 'T11', `Sumaste lo que cada barra sube desde el corte del eje. Pero las barras no nacen en 0: cada una vale ${min} más de lo que se ve.`, 'suma solo lo que sobresale del corte del eje'),
          h('marca-de-abajo', bajo, 'T04', 'Bien las barras que caen justo en una marca. Pero las que terminan entre dos marcas valen el número del medio, no el de la marca de abajo.', 'baja a la marca de abajo las barras que caen entre dos'),
          h('marcas', marcas, 'T04', `Contaste marcas, no unidades: cada marca del eje vale ${paso}, y el eje empieza en ${min}.`, 'cuenta marcas en vez de unidades'),
        ],
        pide: `Piden la suma de las ${vals.length} barras, en ${ctx.uni}.`, tengo: `Un eje que empieza en ${min}, con marcas de ${paso} en ${paso}, y el techo de cada barra.`,
        regla: 'Una barra vale lo que marca la escala a la altura de su techo, no lo que mide su dibujo.',
        sentido: `Las ${vals.length} barras valen más que ${min} cada una: la suma tiene que pasar de ${num(vals.length * min)}, y pasa.` };
    }
    const a = vals[i], b = vals[j], v = a / b, A = ctx.nombres[i], B = ctx.nombres[j];
    return { clave: `veces|${ctx.id}|${min}|${paso}|${vals}|${i}${j}`,
      enunciado: `${ctx.intro} El eje vertical empieza en ${min}. ¿Cuántas veces cabe el valor de «${B}» en el de «${A}»?`,
      datos: [D2_BAR, D2_VEC], figura: barrasFig(ctx, min, paso, vals),
      pasos: [
        { texto: `En la escala, «${A}» llega a ${num(a)} y «${B}», a ${num(b)}.` },
        { texto: 'Se dividen los valores, no las alturas dibujadas.', ecuacion: [O(num(a)), ' ÷ ', I(num(b)), ' = ', F(num(v))] }],
      valor: v, txt: x => `${num(x)} ${x === 1 ? 'vez' : 'veces'}`, unidad: '',
      errores: [
        h('dibujo', (a - min) / (b - min), 'T11', `Es cierto que la barra dibujada de «${A}» mide ${num((a - min) / (b - min))} veces la de «${B}». Pero las barras nacen en ${min}, no en 0: valen ${num(a)} y ${num(b)}.`, 'compara las alturas dibujadas, que nacen en el corte'),
        h('invertida', b / a, 'T01', `Bien leídos los valores, ${num(a)} y ${num(b)}. Pero dividiste el menor entre el mayor: se pregunta cuántas veces «${B}» es «${A}».`, 'divide al revés'),
        h('resta', a - b, 'T08', `Bien leídos los valores: se llevan ${num(a - b)}. Pero «cuántas veces» compara dividiendo, no restando.`, 'resta en vez de dividir'),
        h('marcas', (a - b) / paso, 'T04', `Contaste las marcas que separan los dos techos. Pero «cuántas veces» compara los valores, ${num(a)} y ${num(b)}, dividiendo.`, 'cuenta las marcas entre los dos techos'),
      ],
      pide: `Piden cuántas veces cabe el valor de «${B}» en el de «${A}».`, tengo: `Un eje que empieza en ${min}, con marcas de ${paso} en ${paso}, y el techo de cada barra.`,
      regla: 'Una barra vale lo que marca la escala a la altura de su techo; con el eje cortado, las alturas no guardan la proporción de los valores.',
      sentido: { texto: 'Comprobación: el valor menor, tantas veces, da el mayor.', ecuacion: [`${num(b)} × ${num(v)} = ${num(a)}`] } };
  }
  // Tipo «secdif» (nivel 3, de examen): falta un ángulo y se conoce el dinero de otro sector; se pide el del sector sin ángulo.
  const CD2 = [
    { id: 'gastos', titulo: 'Gastos del mes', nombres: ['Comida', 'Pasajes', 'Útiles', 'Ahorro'], intro: 'El gráfico reparte los gastos del mes de una familia.' },
    { id: 'promo', titulo: 'Fondos de la promoción', nombres: ['Viaje', 'Fiesta', 'Polos', 'Fotos'], intro: 'El gráfico muestra cómo repartió sus fondos la promoción.' },
    { id: 'chacra', titulo: 'Ingresos de la chacra', nombres: ['Papa', 'Quinua', 'Leche', 'Queso'], intro: 'El gráfico reparte los ingresos del año de una chacra.' },
  ];
  const soles = x => `S/ ${num(x)}`;
  const ent = x => (entero(x) ? x : NaN);
  function tSecDif(o) {
    const { ctx, gs, u, b, por } = o, gx = gs[u], gb = gs[b], amt = gb * por, v = por * gx, X = ctx.nombres[u], B = ctx.nombres[b], otros = gs.filter((_, i) => i !== u);
    return { clave: `secdif|${ctx.id}|${gs}|${u}${b}|${por}`,
      enunciado: `${ctx.intro} A «${B}» le corresponden ${soles(amt)}. ¿Cuántos soles le corresponden a «${X}», el sector sin ángulo?`,
      datos: [D2_CIR, 'En un gráfico de sectores, a ángulos iguales les corresponden cantidades iguales.'],
      figura: fig(sect(ctx.titulo, null, gs.map((x, i) => ({ n: ctx.nombres[i], g: x, rot: i === u ? '?' : `${x}°` })), `${B}: ${soles(amt)}`)),
      pasos: [
        { texto: `Los ángulos suman 360°: el de «${X}» es lo que falta.`, ecuacion: ['360° − ', otros.map(x => `${x}°`).join(' − '), ' = ', CH(`${gx}°`)] },
        { texto: `A los ${gb}° de «${B}» les corresponden ${soles(amt)}: cada grado vale S/ ${num(por)}.`, ecuacion: [num(por), ' × ', num(gx), ' = ', F(num(v))] }],
      valor: v, txt: soles, unidad: '',
      errores: [
        h('como-total', ent(amt * gx / 360), 'T07', `Bien el ángulo que falta, ${gx}°. Pero ${soles(amt)} no es el total del círculo: es solo el sector «${B}», de ${gb}°.`, `toma los ${soles(amt)} como si fueran el total`),
        h('grados', gx, 'T03', `${gx} es el ángulo de «${X}», en grados. Los soles salen de comparar ese ángulo con el de «${B}».`, 'es el ángulo que falta, no los soles'),
        h('total', amt * 360 / gb, 'T20', `Bien: ${soles(amt * 360 / gb)} es lo que vale todo el círculo. Pero se pide solo el sector «${X}».`, 'es el total del círculo'),
        h('invertida', ent(amt * gb / gx), 'T05', `Bien los dos ángulos, ${gb}° y ${gx}°. Pero la proporción quedó al revés: a más ángulo le corresponde más dinero.`, 'invierte la proporción'),
        h('igual', amt, 'T02', `Le diste a «${X}» lo mismo que a «${B}». Sus ángulos no son iguales: ${gx}° contra ${gb}°.`, `copia el valor de «${B}»`),
      ],
      pide: `Piden los soles del sector «${X}», que no tiene su ángulo escrito.`, tengo: `Los otros ángulos y lo que vale el sector «${B}»: ${soles(amt)} para ${gb}°.`,
      regla: 'Los sectores completan 360°, y cada sector es del total la misma fracción que su ángulo es de 360°.',
      sentido: `«${X}» tiene ${gx > gb ? 'más' : 'menos'} ángulo que «${B}», y le corresponde ${gx > gb ? 'más' : 'menos'} dinero: concuerda.` };
  }
  const ANG2 = [[150, 90, 120], [120, 90, 60, 90], [144, 72, 90, 54], [135, 90, 45, 90], [90, 120, 150], [72, 108, 120, 60], [160, 80, 120], [100, 140, 120]];
  function azar2(r, tipo, cual) {
    if (tipo === 'sector') {
      const ctx = r.elegir(cual === 'ahora' ? CS2.slice(0, 2) : CS2.slice(2)), gs = r.elegir(ANG2), T = r.elegir([120, 180, 240, 480, 600, 720]); // sin 360: la parte saldría igual al ángulo (lector, 10 dic)
      return tSector({ ctx, T, gs, k: r.ent(0, gs.length - 1), inv: r() < 0.4 });
    }
    if (tipo === 'barras') {
      const ctx = r.elegir(cual === 'ahora' ? CB2.slice(0, 2) : CB2.slice(2));
      if (r() < 0.35) { const min = r.elegir([20, 40, 100]), paso = r.elegir([10, 20]); return tBarras({ ctx, min, paso, q: 'total', vals: [0, 1, 2, 3].map(() => min + paso * r.ent(2, 8) / 2) }); }
      const [a, b, min, paso] = r.elegir(PARES2), i = r.ent(0, 2), j = i + 1, vals = [0, 1, 2, 3].map(k => (k === i ? a : k === j ? b : min + paso * r.ent(1, 4)));
      return tBarras({ ctx, min, paso, vals, q: 'veces', i, j });
    }
    const ctx = r.elegir(cual === 'ahora' ? CD2.slice(0, 2) : CD2.slice(1)), gs = r.elegir(ANG2.filter(g => g.length === 4)), u = r.ent(0, 3), b = (u + r.ent(1, 3)) % 4;
    if (gs[u] === gs[b]) return null;
    return tSecDif({ ctx, gs, u, b, por: r.elegir([2, 3, 4, 5, 10]) });
  }
  const TIPOS2 = ['sector', 'barras', 'secdif'];
  const sectJ2 = (g, nota) => sect('Deporte favorito', 'Total: 120 alumnos', [{ n: 'Fútbol', g, rot: `${g}°`, papel: 'angulo', arco: true }, { n: 'Otros', g: 360 - g }], nota);
  const barrasP2 = nota => ({ escena: 'barras', soporte: 'afiche', titulo: 'Venta del sábado (kg)', min: 40, max: 70, paso: 10, guias: true, barras: [{ n: 'Quinua', v: 60 }, { n: 'Cañihua', v: 50 }], nota });
  const barrasYSectores = {
    id: 'barras-y-sectores',
    titulo: 'Escala y ángulo',
    pregunta: '¿Qué cantidad muestra una barra, y cuál un sector?',
    temas: ['Lectura de tablas y gráficos'],
    pieza: PZ,
    aprendizaje: 'Una barra se lee en la escala de su eje; un sector es del total la fracción que su ángulo es de 360°.',
    actividad: 'Abrir y cerrar un sector del gráfico de la encuesta y ver a cuántos alumnos representa.',
    // Lee: el afiche, el eje y los sectores. No dice qué pasa cuando el eje no empieza en 0 (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El afiche del mural', texto: 'El municipio escolar preguntó a 120 alumnos por su deporte favorito y pegó el resultado en el mural. Un gráfico muestra con un dibujo lo que una tabla dice con números.',
          pieza: PZ, dibujo: fig({ escena: 'barras', soporte: 'afiche', titulo: 'Deporte favorito (alumnos)', min: 0, max: 60, paso: 20, barras: [{ n: 'Fútbol', v: 50, rot: true }, { n: 'Vóley', v: 30, rot: true }, { n: 'Básquet', v: 25, rot: true }, { n: 'Otros', v: 15, rot: true }] }) },
        { titulo: 'Las barras y su eje', texto: 'En un gráfico de barras, cada barra sube hasta cierta altura. Su valor se lee en la escala del eje vertical: la línea con números que está a la izquierda.' },
        { titulo: 'Los sectores', texto: 'Un gráfico de sectores reparte un círculo entre todas las respuestas. El círculo entero, que mide 360°, es el total; cada sector es una parte de ese total.',
          pieza: PZ, dibujo: fig(sect('Deporte favorito', 'Total: 120 alumnos', [{ n: 'Fútbol', g: 150 }, { n: 'Vóley', g: 90 }, { n: 'Básquet', g: 75 }, { n: 'Otros', g: 45 }])) },
        { titulo: 'Qué mirar al jugar', texto: 'Abre y cierra el sector de fútbol, y mira a cuántos alumnos representa cada vez.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El círculo entero son los 120 alumnos de la encuesta. Cambia el ángulo del sector de fútbol.',
      mision: {
        texto: 'Abre el sector de fútbol hasta que represente a 50 alumnos.',
        logrado: v => v.g === 150,
        bien: ['Con 150° son 50 alumnos: 150° es de 360° lo mismo que 50 es de 120.'],
      },
      voz: 'Compara el ángulo con el círculo entero.',
      leyenda: [
        { s: CH('90°'), t: 'el ángulo del sector de fútbol (carmín)' },
        { s: I('120'), t: 'el total: todo el círculo' },
      ],
      controles: [{ id: 'g', etiqueta: 'Ángulo de fútbol', min: 30, max: 240, paso: 15, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => fig(sectJ2(v.g)),
      lectura: v => [CH(`${v.g}°`), ' de 360°: ', O(num(v.g / 3)), ' de ', I('120'), ' alumnos'],
      minimo: 3,
    },
    predice: {
      pregunta: 'En este gráfico el eje vertical empieza en 40, y la barra de quinua se ve el doble de alta que la de cañihua. ¿Cuántas veces cabe la venta de cañihua en la de quinua?',
      datos: ['Las marcas del eje van de 10 en 10.'],
      voz: 'Mira dónde empieza el eje.',
      opciones: [
        { id: 'dibujo', texto: '2 veces', error: 'T11', siFuera: 'Es cierto que la barra dibujada mide el doble. Pero las barras nacen en 40, no en 0: lo que vale es la escala, 60 kg contra 50 kg.' },
        { id: 'resta', texto: '10 veces', error: 'T08', siFuera: 'Bien leídas las barras: 60 kg y 50 kg, y se llevan 10 kg. Pero «cuántas veces» compara dividiendo, no restando.' },
        { id: 'c', texto: '1,2 veces', correcta: true },
        { id: 'sin-datos', texto: 'No se puede saber', error: 'T28', siFuera: 'Un eje cortado cambia el dibujo, pero no borra los datos: la escala sigue diciendo 60 kg y 50 kg, y con eso alcanza.' },
      ],
      dibujo: fig(barrasP2('El eje empieza en 40')),
      revelar: fig(barrasP2({ t: '60 ÷ 50 = 1,2 veces', papel: 'seguro' })),
      coincide: 'Coincide: la escala dice 60 kg y 50 kg, y 60 entre 50 da 1,2.',
      noCoincide: 'Revisemos qué dice la escala, no cuánto mide el dibujo.',
    },
    mira: {
      haz: ['Lee cada barra en la escala', 'Divide los valores', 'Compara lo que se ve'],
      pieza: PZ,
      datos: barrasP2([{ t: 'El eje empieza en 40', hasta: 0 }, { t: 'Quinua: 60 kg · cañihua: 50 kg', desde: 1, hasta: 1 }, { t: '60 ÷ 50 = 1,2 veces', papel: 'seguro', desde: 2 }]),
      voz: 'Primero, dónde empieza el eje.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El eje no empieza en 0: tiene un corte y su primera marca es 40. Las barras muestran solo lo que pasa de 40.' },
        { estado: { corte: 1 }, texto: 'El valor de cada barra se lee en la escala, a la altura de su techo: la quinua llega a 60 kg y la cañihua, a 50 kg.' },
        { estado: { corte: 2 }, texto: 'Para saber cuántas veces una venta es la otra, se dividen los valores, no los dibujos.', ecuacion: [O('60'), ' ÷ ', I('50'), ' = ', F('1,2')] },
        { estado: { corte: 3 }, texto: 'Lo que se ve de cada barra es lo que pasa de 40: por eso una parece el doble de la otra.', ecuacion: ['60 − 40 = 20', '   ·   ', '50 − 40 = 10'] },
      ],
    },
    regla: {
      texto: 'Una barra vale lo que marca la escala a la altura de su techo. Si el eje no empieza en 0, las alturas dibujadas no guardan la proporción de los valores. Un sector es del total la misma fracción que su ángulo es de 360°.',
      ecuacion: [O('parte'), ' = ', I('total'), ' × ', CH('ángulo'), ' ÷ 360°'],
      dibujo: fig(sectJ2(150, '120 × 150° ÷ 360° = 50 alumnos')),
      condicion: 'el círculo entero representa el total, y las marcas del eje suben de a pasos iguales.',
      voz: 'La escala manda sobre el dibujo.',
    },
    // En el mundo (docs/teoria.md, 4k). Cuenta propia: 360° ÷ 24 h = 15° por hora. La hora oficial del Perú es UTC−5, la del
    // meridiano 75° O (5 × 15°).
    mundo: {
      hecho: 'Cada hora del reloj abarca 15° del planeta',
      parrafos: [
        'La Tierra da una vuelta completa, de 360°, en 24 horas. Si esa vuelta se reparte como un gráfico de sectores entre las 24 horas, a cada hora le corresponde un sector de 15°.',
        'Por eso el planeta se divide en 24 husos horarios. El Perú usa la hora del meridiano que está a 75° al oeste de Greenwich, y por eso aquí el reloj marca cinco horas menos que allá.',
      ],
      pregunta: {
        texto: 'Dos ciudades están separadas por 90° de longitud. ¿Cuántas horas de diferencia les corresponden?',
        opciones: [
          { id: 'c', texto: '6 horas', correcta: true },
          { id: 'cuantas-caben', texto: '4 horas', error: 'T05', siFuera: 'Bien visto que 90° cabe 4 veces en 360°. Eso dice que es la cuarta parte de la vuelta: le corresponde la cuarta parte de las 24 horas.' },
          { id: 'al-reves', texto: '3,75 horas', error: 'T05', siFuera: 'Repartiste los 90° entre las 24 horas. La cuenta va al revés: cada hora abarca 15°, y en 90° caben seis sectores de 15°.' },
        ],
        porque: 'El sector de 90° es la cuarta parte del círculo de 360°, así que le corresponde la cuarta parte del total de 24 horas.',
      },
      fuente: 'Cuenta propia: 360° entre 24 horas. Hora oficial del Perú: UTC−5, la del meridiano 75° O.',
    },
    ejemplos: null,
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('barras-y-sectores', () => azar2(r, TIPOS2[s % 3], 'resuelve'))); } },
    // Ahora tú, por tipos (semilla % 3): 0 un sector (del ángulo a la parte o al revés) · 1 barras con el eje cortado
    // (cuántas veces o cuánto suman) · 2 un sector sin ángulo y el dinero de otro. Cada distractor da el valor de su error.
    ahoraTu: { pieza: PZ, voz: 'Primero, qué dice la escala o el ángulo.', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('barras-y-sectores', () => azar2(r, TIPOS2[s % 3], 'ahora'))); } },
  };
  // ---------- Ejemplos resueltos de «Escala y ángulo» ----------
  // 1 → 60 · 2 → 45 · 3 → 90 · 4 → 120° · 5 → 72° · 6 → 1,25 veces · 7 → 2 veces · 8 → 2,5 veces · 9 → 250 · 10 → 440 ·
  // 11 → S/ 600 (B) · 12 → S/ 270 (D) · 13 → S/ 480 (A) · 14 → S/ 450 (C) · 15 → S/ 432 (E).
  const EJ2 = [
    ej(1, 'El sector de vóley', tSector({ ctx: CS2[0], T: 240, gs: [150, 90, 120], k: 1 })),
    ej(1, 'Sacos de oca', tSector({ ctx: CS2[1], T: 180, gs: [120, 90, 60, 90], k: 1 })),
    ej(1, 'Libros de ciencia', tSector({ ctx: CS2[2], T: 450, gs: [144, 72, 90, 54], k: 1 })),
    ej(1, 'El ángulo de la combi', tSector({ ctx: CS2[3], T: 180, gs: [90, 120, 150], k: 1, inv: true })),
    ej(1, 'El ángulo de la papa', tSector({ ctx: CS2[1], T: 600, gs: [72, 108, 120, 60], k: 0, inv: true })),
    ej(2, 'La barra que engaña', tBarras({ ctx: CB2[0], min: 30, paso: 10, vals: [50, 40, 35, 60], q: 'veces', i: 0, j: 1 })),
    ej(2, 'Sábado contra domingo', tBarras({ ctx: CB2[2], min: 20, paso: 20, vals: [60, 50, 80, 40], q: 'veces', i: 2, j: 3 })),
    ej(2, 'Leche de dos días', tBarras({ ctx: CB2[3], min: 20, paso: 20, vals: [100, 40, 70, 80], q: 'veces', i: 0, j: 1 })),
    ej(2, 'Libros de los cuatro grados', tBarras({ ctx: CB2[1], min: 40, paso: 10, vals: [55, 70, 60, 65], q: 'total' })),
    ej(2, 'Granos de la semana', tBarras({ ctx: CB2[0], min: 80, paso: 20, vals: [120, 90, 100, 130], q: 'total' })),
    ej(3, 'El sector sin ángulo', tSecDif({ ctx: CD2[0], gs: [120, 90, 60, 90], u: 0, b: 2, por: 5 }), 'B'),
    ej(3, 'Las fotos de la promoción', tSecDif({ ctx: CD2[1], gs: [144, 72, 90, 54], u: 3, b: 1, por: 5 }), 'D'),
    ej(3, 'La leche de la chacra', tSecDif({ ctx: CD2[2], gs: [72, 108, 120, 60], u: 2, b: 3, por: 4 }), 'A'),
    ej(3, 'El ahorro del mes', tSecDif({ ctx: CD2[0], gs: [135, 90, 45, 90], u: 3, b: 2, por: 5 }), 'C'),
    ej(3, 'El viaje de promoción', tSecDif({ ctx: CD2[1], gs: [144, 72, 90, 54], u: 0, b: 2, por: 3 }), 'E'),
  ];
  barrasYSectores.ejemplos = EJ2;
  juntar('barras-y-sectores', EJ2, []);

  // ====================================================================================================================
  // ---------- Idea 3: el porcentaje pide su base ----------
  // Objeto de la primera pantalla: el registro del profesor con sus dos aulas (rm-datos, escena «tabla»). Cambia: el
  // porcentaje de aprobados de cada aula. · Permanece: los alumnos de cada aula. · Progresa: los aprobados de cada una. ·
  // Se reserva: el porcentaje de las dos aulas juntas (Predice). · Debe verse: cada porcentaje junto a su base.
  const D3_PAR = 'Parte = porcentaje × base ÷ 100.';
  const D3_PCT = 'Porcentaje = parte ÷ base × 100.';
  const pct = x => `${num(x)} %`;
  const dec1 = x => (entero(x * 10) ? x : NaN);
  // Tipo «parte» (nivel 1): un gráfico de sectores con porcentajes y el total; se pide la cantidad de un sector.
  function tParte(o) {
    const { ctx, T, ps, k } = o, p = ps[k], v = T * p / 100, [n, q] = ctx.partes[k], k2 = (k + 1) % ps.length;
    if (!entero(v)) return null;
    return { clave: `parte|${ctx.id}|${T}|${ps}|${k}`,
      enunciado: `${ctx.intro(num(T)).replace('biblioteca del colegio', 'biblioteca municipal')} El gráfico da el porcentaje de cada sector. ¿Cuántos ${ctx.uni} ${q}?`,
      datos: [D3_PAR, 'La base de cada porcentaje del gráfico es el total.'],
      figura: fig(sect(ctx.titulo, `Total: ${num(T)} ${ctx.uni}`, ps.map((x, i) => ({ n: ctx.partes[i][0], g: 3.6 * x, rot: pct(x) })))),
      pasos: [{ texto: `El ${pct(p)} del sector «${n}» tiene por base el total, ${num(T)}.`, ecuacion: [`${p} × `, I(num(T)), ' ÷ 100 = ', F(num(v))] }],
      valor: v, txt: num, unidad: ctx.uni,
      errores: [
        h('resta', T - p, 'T08', `Restaste ${num(T)} − ${p} = ${num(T - p)}. Pero ${pct(p)} no es ${p} ${ctx.uni}: es ${p} de cada 100 del total.`, 'trata el porcentaje como una cantidad'),
        h('numero', p, 'T03', `${p} es el porcentaje, no la cantidad: sería la respuesta solo si el total fuera 100.`, 'es el porcentaje, no la cantidad'),
        h('otro-sector', T * ps[k2] / 100, 'T01', `Ese es el valor del sector «${ctx.partes[k2][0]}», de ${pct(ps[k2])}. Se pregunta por «${n}».`, `es el sector «${ctx.partes[k2][0]}»`),
        h('resto', T - v, 'T01', `Ese número es todo lo que no es «${n}»: el ${pct(100 - p)} restante.`, 'es el resto del total'),
      ],
      pide: `Piden cuántos ${ctx.uni} hay en el sector «${n}».`, tengo: `El total, ${num(T)} ${ctx.uni}, y el porcentaje del sector, ${pct(p)}.`,
      regla: 'Un porcentaje dice cuántos de cada 100 de su base: la parte es el porcentaje por la base, entre 100.',
      sentido: `${pct(p)} es ${p < 50 ? 'menos' : p > 50 ? 'más' : 'justo'} de la mitad, y ${num(v)} es ${p < 50 ? 'menos' : p > 50 ? 'más' : 'justo'} de la mitad de ${num(T)}: concuerda.` };
  }
  // Tipo «quepct» (nivel 2): barras con sus valores; se pide qué porcentaje del total es una de ellas.
  function tQuePct(o) {
    const { ctx, vals, k } = o, S = vals.reduce((a, b) => a + b, 0), a = vals[k], v = 100 * a / S, mayor = Math.max(...vals.filter((_, i) => i !== k)), n = ctx.nombres[k];
    if (!entero(v)) return null;
    const paso = S > 400 ? 100 : S > 160 ? 50 : 20, max = Math.ceil((Math.max(...vals) + paso * 0.45) / paso) * paso;
    return { clave: `quepct|${ctx.id}|${vals}|${k}`,
      enunciado: `${ctx.intro} ¿Qué porcentaje del total de las ${vals.length} barras representa «${n}»?`,
      datos: [D3_PCT],
      figura: fig({ escena: 'barras', soporte: 'afiche', titulo: ctx.titulo, min: 0, max, paso, barras: vals.map((x, i) => ({ n: ctx.nombres[i], v: x, rot: true })) }),
      pasos: [
        { texto: 'La base es el total: la suma de todas las barras.', ecuacion: [vals.map(num).join(' + '), ' = ', I(num(S))] },
        { texto: `La parte es la barra «${n}», ${num(a)}.`, ecuacion: [O(num(a)), ' ÷ ', I(num(S)), ' × 100 = ', F(pct(v))] }],
      valor: v, txt: pct, unidad: '',
      errores: [
        h('sobre-la-mayor', dec1(100 * a / mayor), 'T07', `Bien la parte, ${num(a)}. Pero la comparaste con otra barra, ${num(mayor)}: la base que se pide es el total, ${num(S)}.`, 'toma otra barra como base'),
        h('sobre-el-resto', dec1(100 * a / (S - a)), 'T07', `Bien la parte, ${num(a)}. Pero la comparaste con las otras barras, que suman ${num(S - a)}: el total también la incluye a ella.`, 'toma como base solo las otras barras'),
        h('numero', a, 'T03', `${num(a)} es el valor de la barra, no un porcentaje: lo sería solo si el total fuera 100.`, 'es el valor de la barra, no el porcentaje'),
        h('resto', 100 - v, 'T01', `Ese es el porcentaje de todo lo que no es «${n}».`, 'es el porcentaje del resto'),
        h('sin-100', a / S, 'T03', `Bien: ${num(a)} ÷ ${num(S)} = ${num(a / S)} es la fracción del total. Pero falta multiplicarla por 100 para tenerla en porcentaje.`, 'no multiplica por 100'),
      ],
      // «Ahora tú»: «sin-100» queda por debajo de la correcta (antes la correcta era siempre la menor).
      ordenAhora: ['sobre-la-mayor', 'sin-100', 'resto', 'sobre-el-resto', 'numero'],
      pide: `Piden qué porcentaje del total es la barra «${n}».`, tengo: `El valor de cada barra; el de «${n}» es ${num(a)}.`,
      regla: 'El porcentaje es la parte entre su base, por 100; la base aquí es el total de todas las barras.',
      sentido: { texto: 'Comprobación: ese porcentaje del total devuelve la barra.', ecuacion: [`${num(v)} × ${num(S)} ÷ 100 = ${num(a)}`] } };
  }
  // Tipo «juntar» (nivel 2): dos grupos de distinto tamaño, cada uno con su porcentaje; se pide el porcentaje del conjunto.
  const CJ3 = [
    { id: 'aulas', titulo: 'Simulacro: aprobados', filas: ['Aula 1', 'Aula 2'], cols: ['Alumnos', 'Aprobó'], enun: (a, p, b, q) => `En el aula 1, de ${a} alumnos, aprobó el ${p} %. En el aula 2, de ${b} alumnos, aprobó el ${q} %. ¿Qué porcentaje de todos los alumnos aprobó?` },
    { id: 'taller', titulo: 'Asistencia al taller', filas: ['Mañana', 'Tarde'], cols: ['Inscritos', 'Asistió'], enun: (a, p, b, q) => `En el turno de la mañana, de ${a} inscritos, asistió el ${p} %. En el de la tarde, de ${b} inscritos, asistió el ${q} %. ¿Qué porcentaje de todos los inscritos asistió?` },
    { id: 'lectura', titulo: 'Encuesta de lectura', filas: ['Primaria', 'Secundaria'], cols: ['Alumnos', 'Lee'], enun: (a, p, b, q) => `En primaria, de ${a} alumnos, el ${p} % lee a diario. En secundaria, de ${b} alumnos, lo hace el ${q} %. ¿Qué porcentaje de todos los alumnos lee a diario?` },
    { id: 'sacos', titulo: 'Sacos del puesto', filas: ['Papa', 'Oca'], cols: ['Sacos', 'Vendió'], enun: (a, p, b, q) => `Un puesto llevó ${a} sacos de papa y vendió el ${p} %. También llevó ${b} sacos de oca y vendió el ${q} %. ¿Qué porcentaje de todos sus sacos vendió?` },
  ];
  function tJuntar(o) {
    const { ctx, n1, p1, n2, p2 } = o, a1 = n1 * p1 / 100, a2 = n2 * p2 / 100, v = 100 * (a1 + a2) / (n1 + n2);
    if (!entero(a1) || !entero(a2) || !entero(v * 10) || n1 === n2 || p1 === p2) return null;
    return { clave: `juntar|${ctx.id}|${n1}|${p1}|${n2}|${p2}`, enunciado: ctx.enun(num(n1), num(p1), num(n2), num(p2)), datos: [D3_PAR, D3_PCT],
      figura: fig({ escena: 'tabla', soporte: 'cuaderno', titulo: ctx.titulo, columnas: ctx.cols, filas: ctx.filas.concat('Todos'), total: true, celdas: [[num(n1), pct(p1)], [num(n2), pct(p2)], [{ t: num(n1 + n2), papel: 'factor' }, { t: '?', resalto: true }]] }),
      pasos: [
        { texto: `Cada porcentaje se pasa a cantidad con su propia base, ${n1} y ${n2}.`, ecuacion: [`${num(p1)} × `, I(num(n1)), ' ÷ 100 = ', O(num(a1)), '   ·   ', `${num(p2)} × `, I(num(n2)), ' ÷ 100 = ', O(num(a2))] },
        { texto: `La parte total, ${num(a1 + a2)}, se compara con la base total, ${n1 + n2}.`, ecuacion: [O(num(a1 + a2)), ' ÷ ', I(n1 + n2), ' × 100 = ', F(pct(v))] }],
      valor: v, txt: pct, unidad: '',
      errores: [
        h('promedio', (p1 + p2) / 2, 'T09', `Promediaste los dos porcentajes: (${num(p1)} + ${num(p2)}) ÷ 2 = ${num((p1 + p2) / 2)}. Eso vale si los dos grupos son iguales; aquí son de ${n1} y de ${n2}.`, 'promedia los porcentajes sin mirar los tamaños'),
        h('suma', p1 + p2, 'T27', `Sumaste ${num(p1)} + ${num(p2)} = ${num(p1 + p2)}. Pero cada porcentaje tiene su propia base: primero se pasan a cantidades.`, 'suma porcentajes de bases distintas'),
        h('un-grupo', n1 > n2 ? p1 : p2, 'T01', 'Es el porcentaje del grupo más grande. El otro grupo también cuenta, y mueve el resultado.', 'es el porcentaje de un solo grupo'),
        h('cantidad', a1 + a2, 'T03', `${num(a1 + a2)} es la parte total, una cantidad. El porcentaje sale de compararla con la base total, ${n1 + n2}.`, 'es la cantidad, no el porcentaje'),
      ],
      pide: 'Piden el porcentaje del conjunto: los dos grupos juntos.', tengo: `Dos grupos de distinto tamaño, ${n1} y ${n2}, cada uno con su porcentaje: ${pct(p1)} y ${pct(p2)}.`,
      regla: 'Los porcentajes de bases distintas no se suman ni se promedian: cada uno se pasa a cantidad con su base.',
      sentido: `El resultado queda entre ${pct(Math.min(p1, p2))} y ${pct(Math.max(p1, p2))}, más cerca del porcentaje del grupo más grande: concuerda.` };
  }
  // Tipo «deellos» (nivel 3): el porcentaje de un porcentaje; la base del segundo es la parte que dejó el primero.
  const CC3 = [
    { id: 'taquile', titulo: 'Visitantes de Taquile', uni: 'visitantes', A: 'Peruanos', B: 'Otros', sub: 'de Lima', enun: (N, p, q) => `Un mes llegaron ${N} visitantes a la isla Taquile. El ${p} % eran peruanos y, de ellos, el ${q} % venía de Lima. ¿Cuántos visitantes venían de Lima?` },
    { id: 'colegio', titulo: 'Alumnos del colegio', uni: 'alumnos', A: 'Secundaria', B: 'Primaria', sub: 'en 5.º', enun: (N, p, q) => `Un colegio tiene ${N} alumnos. El ${p} % está en secundaria y, de ellos, el ${q} % está en 5.º. ¿Cuántos alumnos están en 5.º?` },
    { id: 'granos', titulo: 'Granos acopiados', uni: 'kg', A: 'Quinua', B: 'Otros', sub: 'roja', enun: (N, p, q) => `Una cooperativa acopió ${N} kg de granos. El ${p} % era quinua y, de ella, el ${q} % era quinua roja. ¿Cuántos kilogramos de quinua roja acopió?` },
    { id: 'municipal', titulo: 'Libros de la biblioteca', uni: 'libros', A: 'Novelas', B: 'Otros', sub: 'de autor peruano', enun: (N, p, q) => `Una biblioteca tiene ${N} libros. El ${p} % son novelas y, de ellas, el ${q} % es de autor peruano. ¿Cuántas novelas de autor peruano tiene?` },
  ];
  function tDeEllos(o) {
    const { ctx, N, p, q } = o, m = N * p / 100, v = m * q / 100;
    if (!entero(m) || !entero(v) || p === q) return null;
    return { clave: `deellos|${ctx.id}|${N}|${p}|${q}`, enunciado: ctx.enun(num(N), p, q), datos: [D3_PAR],
      figura: fig(sect(ctx.titulo, `Total: ${num(N)} ${ctx.uni}`, [{ n: ctx.A, g: 3.6 * p, rot: pct(p) }, { n: ctx.B, g: 360 - 3.6 * p }], `De «${ctx.A}»: ${pct(q)} ${ctx.sub}`)),
      pasos: [
        { texto: `El ${pct(p)} tiene por base el total, ${num(N)}.`, ecuacion: [`${p} × `, I(num(N)), ' ÷ 100 = ', O(num(m))] },
        { texto: `El ${pct(q)} tiene por base esa parte, ${num(m)}, no el total.`, ecuacion: [`${q} × `, I(num(m)), ' ÷ 100 = ', F(num(v))] }],
      valor: v, txt: num, unidad: ctx.uni,
      errores: [
        h('al-total', ent(N * q / 100), 'T07', `Aplicaste el ${pct(q)} al total, ${num(N)}. Pero ese porcentaje no es del total: su base es la parte de ${num(m)}.`, `aplica el ${pct(q)} al total`),
        h('suma', ent(N * (p + q) / 100), 'T27', 'Aplicaste al total la suma de los dos porcentajes. Pero tienen bases distintas: el segundo se toma de la parte que dejó el primero.', 'suma los dos porcentajes'),
        h('intermedio', m, 'T20', `Bien: ${num(m)} es el ${pct(p)} del total. Falta tomar de ahí el ${pct(q)}.`, `es la primera parte, sin tomarle el ${pct(q)}`),
        h('complemento', m - v, 'T01', `Ese número es lo que queda de la parte de ${num(m)} al quitarle lo pedido.`, 'es el resto de la primera parte'),
        h('resta', p > q ? ent(N * (p - q) / 100) : NaN, 'T27', 'Aplicaste al total la resta de los dos porcentajes. El segundo no se resta: se toma de la parte que dejó el primero.', 'resta los dos porcentajes'),
        h('otra-parte', ent(N * (100 - p) / 100 * q / 100), 'T01', `Tomaste el ${pct(q)} de la otra parte, la que no es «${ctx.A}». Pero «de ellos» se refiere a la parte de ${num(m)}.`, 'toma el porcentaje de la otra parte'),
      ],
      // «Ahora tú»: primero los errores que pueden quedar por debajo de la correcta (antes era siempre la menor).
      ordenAhora: ['otra-parte', 'complemento', 'al-total', 'suma', 'intermedio', 'resta'],
      pide: `Piden una cantidad de ${ctx.uni}: una parte de una parte del total.`, tengo: `El total, ${num(N)}; un primer porcentaje, ${pct(p)}, y un segundo porcentaje, ${pct(q)}, que se toma de la primera parte.`,
      regla: 'Cada porcentaje se aplica a su propia base: el segundo tiene por base la parte que dejó el primero.',
      sentido: `La respuesta, ${num(v)}, es menor que la primera parte, ${num(m)}, y esta es menor que el total: concuerda.` };
  }
  // Tipo «antes» (nivel 3): se conoce la cantidad después de un aumento porcentual; se pide la de antes, que es la base.
  const CR3 = [
    { id: 'matricula', titulo: 'Alumnos del colegio', uni: 'alumnos', enun: (V, p) => `Este año un colegio tiene ${V} alumnos, tras un aumento porcentual de ${p} % respecto del año pasado. ¿Cuántos alumnos tenía el año pasado?` },
    { id: 'museo', titulo: 'Visitantes del museo', uni: 'visitantes', enun: (V, p) => `En julio un museo recibió ${V} visitantes, tras un aumento porcentual de ${p} % respecto de junio. ¿Cuántos visitantes recibió en junio?` },
    { id: 'cosecha', titulo: 'Cosecha de papa (sacos)', uni: 'sacos', enun: (V, p) => `Una chacra cosechó este año ${V} sacos de papa, tras un aumento porcentual de ${p} % respecto del año anterior. ¿Cuántos sacos cosechó el año anterior?` },
  ];
  function tAntes(o) {
    const { ctx, V0, p } = o, V1 = V0 * (1 + p / 100), paso = V1 > 1000 ? 500 : V1 > 500 ? 200 : 100;
    if (!entero(V1)) return null;
    return { clave: `antes|${ctx.id}|${V0}|${p}`, enunciado: ctx.enun(num(V1), p), datos: [D3_PAR, 'Aumento porcentual: lo que crece una cantidad, como porcentaje de su valor de antes.'],
      figura: fig({ escena: 'barras', soporte: 'afiche', titulo: ctx.titulo, min: 0, max: Math.ceil((V1 + paso * 0.45) / paso) * paso, paso, barras: [{ n: 'Antes', v: null, rot: '?' }, { n: 'Ahora', v: V1, rot: true }], nota: `Ahora: ${pct(p)} más que antes` }),
      pasos: [
        { texto: `La base del ${pct(p)} es la cantidad de antes. La de ahora es esa base más su ${pct(p)}: el ${pct(100 + p)} de la base.` },
        { texto: 'Con la parte y su porcentaje, la base se halla dividiendo.', ecuacion: [O(num(V1)), ` ÷ ${100 + p} × 100 = `, F(num(V0))] }],
      valor: V0, txt: num, unidad: ctx.uni,
      errores: [
        h('quita-pct', ent(V1 * (1 - p / 100)), 'T26', `Le quitaste a ${num(V1)} su ${pct(p)}. Pero el aumento se calculó sobre la cantidad de antes, que es menor: su ${pct(p)} también es menor.`, `le quita el ${pct(p)} a la cantidad de ahora`),
        h('resta', V1 - p, 'T08', `Restaste ${num(V1)} − ${p} = ${num(V1 - p)}. Pero ${pct(p)} no es ${p} ${ctx.uni}: es ${p} de cada 100 de la base.`, 'trata el porcentaje como una cantidad'),
        h('aumenta', ent(V1 * (1 + p / 100)), 'T01', `Aumentaste otra vez el ${pct(p)}. Lo que se pide es la cantidad de antes, que es menor que ${num(V1)}.`, 'vuelve a aumentar en vez de volver atrás'),
        h('solo-pct', ent(V1 * p / 100), 'T20', `Ese es el ${pct(p)} de ${num(V1)}. Se pide la cantidad de antes, no un aumento.`, `es el ${pct(p)} de la cantidad de ahora`),
      ],
      pide: `Piden la cantidad de antes del aumento, en ${ctx.uni}.`, tengo: `La cantidad de ahora, ${num(V1)}, y el aumento, ${pct(p)}.`,
      regla: 'En un aumento, la base del porcentaje es la cantidad de antes; la de ahora es la base más ese porcentaje de la base.',
      sentido: { texto: `Comprobación: la base más su ${pct(p)} da la cantidad de ahora.`, ecuacion: [`${num(V0)} + ${num(V0 * p / 100)} = ${num(V1)}`] } };
  }
  const PCT3 = [[40, 25, 20, 15], [35, 30, 20, 15], [45, 30, 25], [50, 30, 20], [25, 35, 40], [30, 30, 25, 15], [20, 45, 35]];
  function azar3(r, tipo, cual) {
    if (tipo === 'parte') return tParte({ ctx: r.elegir(cual === 'ahora' ? CS2.slice(0, 2) : CS2.slice(2)), T: r.elegir([80, 120, 160, 200, 240, 300, 400, 500]), ps: r.elegir(PCT3), k: r.ent(0, 2) });
    if (tipo === 'juntar') {
      if (r() < 0.35) { const ctx = r.elegir(cual === 'ahora' ? CB2.slice(0, 2) : CB2.slice(2)), S = r.elegir([100, 200, 250, 400, 500]), ps = r.elegir(PCT3.filter(x => x.length === 4)); return tQuePct({ ctx, vals: ps.map(x => S * x / 100), k: r.ent(0, 3) }); }
      return tJuntar({ ctx: r.elegir(cual === 'ahora' ? CJ3.slice(0, 2) : CJ3.slice(2)), n1: 10 * r.ent(2, 8), p1: 5 * r.ent(4, 18), n2: 10 * r.ent(2, 8), p2: 5 * r.ent(4, 18) });
    }
    if (r() < 0.5) return tAntes({ ctx: r.elegir(cual === 'ahora' ? CR3.slice(0, 2) : CR3.slice(1)), V0: 400 * r.ent(1, 5), p: r.elegir([10, 20, 25, 50]) });
    return tDeEllos({ ctx: r.elegir(cual === 'ahora' ? CC3.slice(0, 2) : CC3.slice(2)), N: r.elegir([400, 500, 800, 1000, 1200, 2000]), p: 5 * r.ent(6, 16), q: 5 * r.ent(2, 12) });
  }
  const TIPOS3 = ['parte', 'juntar', 'deellos'];
  const tablaJ3 = v => { const x = 40 * v.a / 100, y = 20 * v.b / 100; return { escena: 'tabla', soporte: 'cuaderno', titulo: 'Simulacro: aprobados', columnas: ['Alumnos', 'Aprobó', 'Son'], filas: ['Aula 1', 'Aula 2'], celdas: [[{ t: '40', papel: 'factor' }, pct(v.a), { t: num(x), papel: 'dato' }], [{ t: '20', papel: 'factor' }, pct(v.b), { t: num(y), papel: 'dato' }]], nota: `Aprobados en total: ${num(x + y)}` }; };
  const tablaP3 = corte => ({ escena: 'tabla', soporte: 'cuaderno', titulo: 'Simulacro: aprobados', columnas: ['Alumnos', 'Aprobó', 'Son'], filas: ['Aula 1', 'Aula 2', 'Todos'], total: true,
    celdas: [[{ t: '40', papel: 'factor' }, '50 %', corte ? { t: '20', papel: 'dato', desde: 1 } : ''], [{ t: '10', papel: 'factor' }, '100 %', corte ? { t: '10', papel: 'dato', desde: 1 } : ''],
      [{ t: '50', papel: 'factor' }, corte ? [{ t: '?', resalto: true, hasta: 2 }, { t: '60 %', papel: 'seguro', resalto: true, desde: 3 }] : { t: '?', resalto: true }, corte ? { t: '30', papel: 'dato', desde: 2 } : '']] });
  const porcentajeYBase = {
    id: 'porcentaje-y-base',
    titulo: 'El porcentaje pide su base',
    pregunta: '¿De qué total es cada porcentaje de una tabla?',
    temas: ['Lectura de tablas y gráficos'],
    pieza: PZ,
    aprendizaje: 'Un porcentaje es una parte de su base; antes de juntar o comparar porcentajes, se pasan a cantidades con su base.',
    actividad: 'Cambiar el porcentaje de aprobados de dos aulas de distinto tamaño y ver cuántos alumnos son.',
    // Lee: las dos aulas, qué es la base y qué mirar. No dice cómo se halla el porcentaje de las dos aulas juntas (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos aulas, dos tamaños', texto: 'Un profesor anota cuántos alumnos aprobaron el simulacro en sus dos aulas. Las aulas no son iguales: en una hay 40 alumnos y en la otra, 20.',
          pieza: PZ, dibujo: fig({ escena: 'tabla', soporte: 'cuaderno', titulo: 'Simulacro: aprobados', columnas: ['Alumnos', 'Aprobó'], filas: ['Aula 1', 'Aula 2'], celdas: [[{ t: '40', papel: 'factor' }, '50 %'], [{ t: '20', papel: 'factor' }, '50 %']] }) },
        { titulo: 'El porcentaje y su base', texto: 'Un porcentaje dice cuántos de cada 100. Siempre es porcentaje de algo: ese algo, el total del que se toma la parte, es la base del porcentaje. Aquí, la base de cada aula son sus alumnos.' },
        { titulo: 'La base puede cambiar', texto: 'En «el 30 % de ellos», la base es el grupo del que se acaba de hablar, no el total. Y en un aumento, la base es la cantidad de antes: «subió 10 %» quiere decir el 10 % de lo que había.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el porcentaje de aprobados de cada aula y mira cuántos alumnos son en cada una.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El aula 1 tiene 40 alumnos y el aula 2, 20. Cambia el porcentaje de aprobados de cada una.',
      mision: {
        texto: 'Con 60 % en el aula 1, logra 33 aprobados entre las dos aulas.',
        logrado: v => v.a === 60 && 40 * v.a / 100 + 20 * v.b / 100 === 33,
        bien: ['Son 24 y 9 alumnos: un mismo porcentaje vale distinto en cada aula.'],
      },
      voz: 'Mira de cuántos alumnos es cada porcentaje.',
      leyenda: [
        { s: O('20'), t: 'los aprobados de un aula: la parte (naranja)' },
        { s: I('40'), t: 'su base: los alumnos del aula (turquesa)' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Aprobó en el aula 1', min: 0, max: 100, paso: 5, inicio: 50, unidad: '%', decimales: 0 },
        { id: 'b', etiqueta: 'Aprobó en el aula 2', min: 0, max: 100, paso: 5, inicio: 50, unidad: '%', decimales: 0 },
      ],
      dibujo: v => fig(tablaJ3(v)),
      lectura: v => [`${pct(v.a)} de `, I('40'), ' son ', O(num(40 * v.a / 100)), `; ${pct(v.b)} de `, I('20'), ' son ', O(num(20 * v.b / 100))],
      minimo: 3,
    },
    predice: {
      pregunta: 'En el aula 1, de 40 alumnos, aprobó el 50 %. En el aula 2, de 10 alumnos, aprobó el 100 %. ¿Qué porcentaje de los 50 alumnos aprobó?',
      datos: ['Aula 1: 40 alumnos. Aula 2: 10 alumnos.'],
      voz: 'Piensa en alumnos, no solo en porcentajes.',
      opciones: [
        { id: 'promedio', texto: '75 %', error: 'T09', siFuera: 'Promediaste los dos porcentajes: (50 + 100) ÷ 2 = 75. Eso vale si las aulas son iguales; aquí una tiene 40 alumnos y la otra, 10.' },
        { id: 'c', texto: '60 %', correcta: true },
        { id: 'suma', texto: '150 %', error: 'T27', siFuera: 'Sumaste 50 + 100 = 150. Pero un grupo no puede aprobar en más del 100 %: cada porcentaje es de su propia aula, no del total.' },
        { id: 'un-grupo', texto: '50 %', error: 'T01', siFuera: 'Es el porcentaje del aula más grande. Pero el aula 2 también cuenta, y ahí aprobaron todos: el resultado tiene que subir.' },
      ],
      dibujo: fig(tablaP3(false)),
      revelar: fig(tablaP3(true), { corte: 3 }),
      coincide: 'Coincide: son 20 y 10 alumnos, 30 de 50, que es el 60 %.',
      noCoincide: 'Revisemos de cuántos alumnos es cada porcentaje.',
    },
    mira: {
      haz: ['Pasa cada uno a alumnos', 'Junta las dos aulas', 'Divide parte entre base'],
      pieza: PZ,
      datos: tablaP3(true),
      voz: 'Cada porcentaje, con su base.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada porcentaje tiene su base: el 50 % es de los 40 alumnos del aula 1 y el 100 % es de los 10 del aula 2.' },
        { estado: { corte: 1 }, texto: 'Cada porcentaje se pasa a alumnos, con su propia base.', ecuacion: ['50 × ', I('40'), ' ÷ 100 = ', O('20'), '   ·   ', '100 × ', I('10'), ' ÷ 100 = ', O('10')] },
        { estado: { corte: 2 }, texto: 'Ahora sí se pueden juntar: los aprobados de las dos aulas y el total de alumnos.', ecuacion: ['20 + 10 = ', O('30'), '   ·   ', '40 + 10 = ', I('50')] },
        { estado: { corte: 3 }, texto: 'El porcentaje del conjunto es la parte total entre la base total, por 100.', ecuacion: [O('30'), ' ÷ ', I('50'), ' × 100 = ', F('60 %')] },
      ],
    },
    regla: {
      texto: 'Un porcentaje dice cuántos de cada 100 de su base. Antes de juntar porcentajes de bases distintas, cada uno se pasa a cantidad con su base. Un porcentaje «de ellos» tiene por base la parte anterior, no el total. En un aumento, la base es la cantidad de antes.',
      ecuacion: [O('parte'), ' = porcentaje × ', I('base'), ' ÷ 100', '   ·   ', 'porcentaje = ', O('parte'), ' ÷ ', I('base'), ' × 100'],
      dibujo: fig(tablaP3(true), { corte: 3 }),
      condicion: 'la parte está contenida en su base, y la base no es cero.',
      voz: 'Antes de operar: ¿de qué es este porcentaje?',
    },
    // En el mundo (docs/teoria.md, 4k). INEI, Censo 2017 para Puno, según la investigación de la etapa: población de 15 y
    // más años con educación superior, 19,9 % en 2007 y 25,4 % en 2017. El 10 dic no se pudo abrir la fuente primaria (el
    // sitio del INEI no carga desde la sesión). No se redondean: con 20 % y 25 % el aumento sale 25 %, igual al valor de
    // 2017, y se acertaría por copiar. Se dicen «alrededor de» y la fuente los marca aproximados; queda para el auditor comprobarlos. Las cuentas las hace el código.
    mundo: {
      hecho: 'De 19,9 % a 25,4 %: dos maneras de decirlo',
      parrafos: [
        'Según el INEI, en el departamento de Puno alrededor del 19,9 % de las personas de 15 años o más tenía educación superior en el censo de 2007. En el censo de 2017, ese valor llegó a alrededor del 25,4 %.',
        `La resta de los dos valores da ${num(25.4 - 19.9)}, y a esa diferencia se le llama puntos porcentuales. El aumento en porcentaje es otra cosa, porque tiene su propia base: el valor de antes.`,
      ],
      pregunta: {
        texto: 'Tomando como base el valor de 2007, ¿en qué porcentaje aumentó ese indicador?',
        opciones: [
          { id: 'c', texto: `Cerca de ${Kit.formatear((25.4 - 19.9) / 19.9 * 100, 1)} %`, correcta: true },
          { id: 'puntos', texto: `${num(25.4 - 19.9)} %`, error: 'T08', siFuera: 'Bien la resta de los dos valores. Pero esos son puntos porcentuales; el aumento en porcentaje compara esa diferencia con la base, 19,9.' },
          { id: 'base-final', texto: `Cerca de ${Kit.formatear((25.4 - 19.9) / 25.4 * 100, 1)} %`, error: 'T07', siFuera: 'Comparaste la diferencia con el valor de después, 25,4. La base de un aumento es el valor de antes: 19,9.' },
        ],
        porque: `La parte es la diferencia, ${num(25.4 - 19.9)} puntos, y la base es el valor de antes, 19,9: la diferencia entre la base, por 100, da cerca de ${Kit.formatear((25.4 - 19.9) / 19.9 * 100, 1)} %.`,
      },
      fuente: 'INEI (2018), resultados del Censo 2017 para Puno: educación superior en la población de 15 y más años (valores aproximados).',
    },
    ejemplos: null,
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('porcentaje-y-base', () => azar3(r, TIPOS3[s % 3], 'resuelve'))); } },
    // Ahora tú, por tipos (semilla % 3): 0 la parte de un sector con su porcentaje · 1 el porcentaje de un conjunto (dos
    // grupos de distinto tamaño, o una barra sobre el total) · 2 un porcentaje «de ellos» o la cantidad de antes de un
    // aumento. Cada distractor da el valor de su error.
    ahoraTu: { pieza: PZ, voz: 'Primero: ¿cuál es la base?', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('porcentaje-y-base', () => azar3(r, TIPOS3[s % 3], 'ahora'))); } },
  };
  // ---------- Ejemplos resueltos de «El porcentaje pide su base» ----------
  // 1 → 60 · 2 → 72 · 3 → 100 · 4 → 105 · 5 → 90 · 6 → 55 % · 7 → 62 % · 8 → 47,5 % · 9 → 30 % · 10 → 15 % · 11 → 144 (D) ·
  // 12 → 105 (A) · 13 → 600 (C) · 14 → 800 (E) · 15 → 1200 (B).
  const EJ3 = [
    ej(1, 'Los que eligieron vóley', tParte({ ctx: CS2[0], T: 240, ps: [40, 25, 20, 15], k: 1 })),
    ej(1, 'Sacos de papa', tParte({ ctx: CS2[1], T: 160, ps: [45, 30, 25], k: 0 })),
    ej(1, 'Libros de historia', tParte({ ctx: CS2[2], T: 500, ps: [35, 30, 20, 15], k: 2 })),
    ej(1, 'Los que llegan en combi', tParte({ ctx: CS2[3], T: 300, ps: [25, 35, 40], k: 1 })),
    ej(1, 'Otro deporte', tParte({ ctx: CS2[0], T: 600, ps: [30, 30, 25, 15], k: 3 })),
    ej(2, 'Dos aulas, un porcentaje', tJuntar({ ctx: CJ3[0], n1: 30, p1: 40, n2: 50, p2: 64 })),
    ej(2, 'El taller de dos turnos', tJuntar({ ctx: CJ3[1], n1: 60, p1: 70, n2: 40, p2: 50 })),
    ej(2, 'Lectura en dos niveles', tJuntar({ ctx: CJ3[2], n1: 80, p1: 55, n2: 40, p2: 32.5 })),
    ej(2, 'La barra de la cañihua', tQuePct({ ctx: CB2[0], vals: [80, 60, 40, 20], k: 1 })),
    ej(2, 'Visitantes del jueves', tQuePct({ ctx: CB2[2], vals: [60, 80, 140, 120], k: 0 })),
    ej(3, 'Los que venían de Lima', tDeEllos({ ctx: CC3[0], N: 800, p: 60, q: 30 }), 'D'),
    ej(3, 'Los alumnos de 5.º', tDeEllos({ ctx: CC3[1], N: 1200, p: 35, q: 25 }), 'A'),
    ej(3, 'La quinua roja', tDeEllos({ ctx: CC3[2], N: 2000, p: 75, q: 40 }), 'C'),
    ej(3, 'El colegio del año pasado', tAntes({ ctx: CR3[0], V0: 800, p: 25 }), 'E'),
    ej(3, 'La cosecha anterior', tAntes({ ctx: CR3[2], V0: 1200, p: 50 }), 'B'),
  ];
  porcentajeYBase.ejemplos = EJ3;
  juntar('porcentaje-y-base', EJ3, ['juntar|aulas|40|50|10|100']);

  // ====================================================================================================================
  // ---------- Idea 4: partidos y puntos del torneo ----------
  // Objeto de la primera pantalla: la pizarra del campeonato (rm-datos, escena «tabla»). Cambia: el número de equipos. ·
  // Permanece: todos contra todos, una vez. · Progresa: los partidos. · Se reserva: los empates a partir de la suma de
  // puntos (Predice). · Debe verse: cada partido, una casilla.
  const D4_PTS = 'Victoria: 3 puntos. Empate: 1 punto para cada equipo. Derrota: 0 puntos.';
  const D4_PAR = 'Todos contra todos, a una vuelta: partidos = n(n − 1) ÷ 2, con n el número de equipos.';
  const D4_SUM = 'Puntos de todos los equipos = 3 × partidos − empates.';
  const D4_EQ = 'Puntos de un equipo = 3 × PG + PE; además, PJ = PG + PE + PP.';
  const CT4 = [
    { id: 'interaulas', nom: 'el campeonato interaulas de fulbito', tit: 'Campeonato interaulas' }, { id: 'barrio', nom: 'la liga de fulbito del barrio', tit: 'Liga del barrio' },
    { id: 'distrito', nom: 'el torneo de fútbol del distrito', tit: 'Torneo del distrito' }, { id: 'colegios', nom: 'la copa de colegios de Juliaca', tit: 'Copa de colegios' },
  ];
  const piz = (titulo, columnas, fila, celdas, nota) => Object.assign({ escena: 'tabla', soporte: 'pizarra', titulo, columnas, filas: [fila], celdas: [celdas] }, nota !== undefined ? { nota } : {});
  const Q = { t: '?', resalto: true };
  // Tipo «partidos» (nivel 1): cuántos partidos tiene un torneo de todos contra todos, a una vuelta o de ida y vuelta.
  function tPartidos(o) {
    const { ctx, n, v } = o, una = n * (n - 1) / 2, G = una * v;
    return { clave: `partidos|${ctx.id}|${n}|${v}`,
      enunciado: `En ${ctx.nom} juegan ${n} equipos, todos contra todos${v === 2 ? ', de ida y vuelta' : ', una sola vez'}. ¿Cuántos partidos se juegan?`,
      datos: [D4_PAR].concat(v === 2 ? ['Ida y vuelta: el doble de partidos que a una vuelta.'] : []), figura: fig(piz(ctx.tit, ['Equipos', 'Partidos'], 'Torneo', [num(n), Q], v === 2 ? 'Ida y vuelta' : 'Una vuelta')),
      pasos: [{ texto: `Cada uno de los ${n} equipos juega contra los otros ${n - 1}, y cada partido es de dos equipos${v === 2 ? '; de ida y vuelta, se juega dos veces' : ''}.`, ecuacion: v === 2 ? [`${n} × ${n - 1} ÷ 2 × 2 = `, F(num(G))] : [`${n} × ${n - 1} ÷ 2 = `, F(num(G))] }],
      valor: G, txt: num, unidad: 'partidos',
      errores: [
        h('doble', v === 2 ? una : n * (n - 1), 'T22', v === 2 ? `Bien: a una vuelta son ${una} partidos. Pero el torneo es de ida y vuelta: cada pareja de equipos juega dos veces.` : `Bien que cada equipo juega ${n - 1} partidos. Pero ${n} × ${n - 1} cuenta cada partido dos veces, una por cada equipo: falta dividir entre 2.`, v === 2 ? 'cuenta una sola vuelta' : 'cuenta cada partido dos veces'),
        h('cuadrado', n * n * (v === 2 ? 1 : 1), 'T22', `Multiplicaste ${n} × ${n}. Pero un equipo no juega contra sí mismo: cada uno tiene ${n - 1} rivales.`, 'cuenta a cada equipo contra sí mismo'),
        h('un-equipo', (n - 1) * v, 'T20', `Esos son los partidos de un solo equipo. Se piden los de todo el torneo.`, 'son los partidos de un solo equipo'),
        h('con-ene', n * (n + 1) / 2 * v, 'T22', `Sumaste desde ${n}. Pero el primer equipo tiene ${n - 1} rivales, no ${n}.`, `le da ${n} rivales a cada equipo`),
      ],
      pide: 'Piden el número de partidos del torneo.', tengo: `Juegan ${n} equipos, todos contra todos, ${v === 2 ? 'de ida y vuelta' : 'una sola vez'}.`,
      regla: 'Cada equipo juega contra los otros n − 1 y cada partido se cuenta una vez: n(n − 1) ÷ 2 partidos por vuelta.',
      sentido: { texto: 'Comprobación contando por equipos: el primero juega con todos los demás, el segundo con los que quedan, y así.', ecuacion: [`${Array.from({ length: n - 1 }, (_, k) => n - 1 - k).join(' + ')} = ${una}`] } };
  }
  // Tipo «empates» (nivel 2): con la suma de puntos de todos los equipos, cuántos partidos se empataron.
  function tEmpates(o) {
    const { ctx, n, E } = o, G = n * (n - 1) / 2, S = 3 * G - E;
    if (E < 1 || E >= G) return null;
    return { clave: `empates|${ctx.id}|${n}|${E}`,
      enunciado: `En ${ctx.nom} jugaron ${n} equipos, todos contra todos, una sola vez. Al final, los puntos de todos los equipos suman ${S}. ¿Cuántos partidos terminaron en empate?`,
      datos: [D4_PTS, D4_PAR], figura: fig(piz(ctx.tit, ['Equipos', 'Puntos', 'Empates'], 'Torneo', [num(n), num(S), Q])),
      pasos: [
        { texto: `Son ${G} partidos; si todos tuvieran ganador, repartirían 3 puntos cada uno.`, ecuacion: [`${n} × ${n - 1} ÷ 2 = ${G}`, '   ·   ', `3 × ${G} = `, I(num(3 * G))] },
        { texto: 'Cada empate reparte 2 puntos y no 3: quita un punto al total.', ecuacion: [I(num(3 * G)), ' − ', O(num(S)), ' = ', F(num(E))] }],
      valor: E, txt: num, unidad: 'empates',
      errores: [
        h('ganados', G - E, 'T01', `Ese es el número de partidos que tuvieron ganador. Se pregunta por los que terminaron empatados.`, 'son los partidos con ganador'),
        h('mitad', E % 2 === 0 ? E / 2 : NaN, 'T23', `Bien: faltan ${E} puntos para los ${3 * G} posibles. Pero cada empate quita un solo punto, no dos: reparte 2 en vez de 3.`, 'cree que cada empate quita 2 puntos'),
        h('doble-partidos', 6 * G - S, 'T22', `Contaste ${2 * G} partidos, cada partido dos veces. Son ${G}: cada partido es de dos equipos.`, 'cuenta cada partido dos veces'),
        h('partidos', G, 'T20', `Bien: son ${G} partidos. Pero no todos se empataron: los empates salen de comparar los puntos con el máximo posible.`, 'es el total de partidos'),
        h('por-equipo', Math.floor(S / n), 'T01', `Repartiste los puntos entre los ${n} equipos. Eso no cuenta empates: hay que comparar con el máximo posible, ${3 * G}.`, 'reparte los puntos entre los equipos'),
      ],
      pide: 'Piden cuántos partidos terminaron empatados.', tengo: `${n} equipos, todos contra todos a una vuelta, y la suma de los puntos de todos: ${S}.`,
      regla: 'Un partido con ganador reparte 3 puntos y un empate, 2: cada empate le quita un punto al total del torneo.',
      sentido: { texto: `Comprobación: ${G - E} partidos con ganador y ${E} ${E === 1 ? 'empate' : 'empates'} reparten esos puntos.`, ecuacion: [`3 × ${G - E} + 2 × ${E} = ${S}`] } };
  }
  // Tipo «equipo» (nivel 3): de un equipo se conocen PJ, PP y Pts; se pide cuántos partidos ganó.
  const EQ4 = ['Cóndores', 'Pumas', 'Vicuñas', 'Halcones', 'Zorros', 'Truchas'];
  function tEquipo(o) {
    const { ctx, eq, g, e, p } = o, J = g + e + p, S = 3 * g + e, nd = g + e;
    if (g < 1 || e < 1) return null;
    return { clave: `equipo|${ctx.id}|${g}|${e}|${p}`,
      enunciado: `En ${ctx.nom}, ${eq} jugó ${J} partidos, ${p === 0 ? 'no perdió ninguno' : `perdió ${p}`} y sumó ${S} puntos. ¿Cuántos partidos ganó?`,
      datos: [D4_PTS, D4_EQ], figura: fig(piz(ctx.tit, ['PJ', 'PG', 'PE', 'PP', 'Pts'], eq, [num(J), Q, '', num(p), num(S)])),
      pasos: [
        { texto: `${p === 0 ? 'No perdió ninguno: todos' : p === 1 ? 'Sin el partido perdido, quedan' : `Sin los ${p} perdidos, quedan`} los que ganó o empató. Como empates, darían ${nd} ${nd === 1 ? 'punto' : 'puntos'}.`, ecuacion: [`${J} − ${p} = `, I(num(nd))] },
        { texto: `Tiene ${S}: le sobran ${S - nd}. Cada victoria da 2 puntos más que un empate.`, ecuacion: ['(', O(num(S)), ' − ', I(num(nd)), ') ÷ 2 = ', F(num(g))] }],
      valor: g, txt: num, unidad: 'partidos',
      errores: [
        h('empatados', e, 'T01', `Ese es el número de partidos que empató. Se pregunta por los que ganó.`, 'es el número de partidos empatados'),
        h('todo-victorias', Math.floor(S / 3), 'T20', `Repartiste los ${S} puntos de 3 en 3, como si todos vinieran de victorias: caben ${Math.floor(S / 3)} victorias${S % 3 ? ` y sobra${S % 3 === 1 ? ' 1 punto' : 'n 2 puntos'}` : ''}. Pero también hay empates, que dan 1 punto.`, S % 3 ? `cuenta cuántas veces caben 3 puntos en ${S}, como si todos fueran de victorias` : 'cree que todos los puntos son de victorias'),
        h('no-perdidos', nd, 'T20', `Bien: ${J} − ${p} = ${nd} son los partidos que no perdió. Pero ahí están juntos los ganados y los empatados.`, 'son los ganados y los empatados juntos'),
        h('sin-derrotas', (S - J) % 2 === 0 ? (S - J) / 2 : NaN, 'T01', `Bien la idea de quitar 1 punto por partido. Pero los partidos perdidos no dieron puntos: se quita 1 solo por cada partido no perdido.`, 'no descuenta los partidos perdidos'),
        h('sin-dividir', S - nd, 'T20', `Bien: ${S} − ${nd} = ${S - nd} son los puntos de más. Pero cada victoria aporta 2 de esos puntos: falta dividir entre 2.`, 'no divide entre 2 los puntos de más'),
      ],
      pide: `Piden PG: los partidos que ganó ${eq}.`, tengo: `PJ = ${J}, PP = ${p} y Pts = ${S}.`,
      regla: 'Los puntos de un equipo son 3 por cada partido ganado y 1 por cada empatado; los jugados son ganados, empatados y perdidos.',
      sentido: { texto: `Comprobación: ${g} ${g === 1 ? 'ganado' : 'ganados'} y ${e} ${e === 1 ? 'empatado' : 'empatados'} dan esos puntos.`, ecuacion: [`3 × ${g} + ${e} = ${S}`] } };
  }
  function azar4(r, tipo, cual) {
    const ctx = r.elegir(cual === 'ahora' ? CT4.slice(0, 2) : CT4.slice(2));
    if (tipo === 'partidos') { const n = r.ent(4, 12), v = r() < 0.35 ? 2 : 1; return n === 6 && v === 1 ? null : tPartidos({ ctx, n, v }); } // 6 equipos a una vuelta: la misión del juego
    // Empates (10 dic): con E par entra la opción «la mitad» (T23), más chica que la correcta; si no, la correcta era casi
    // siempre la menor de las cuatro y se adivinaba sin leer.
    if (tipo === 'empates') { const n = r.ent(4, 8), mx = Math.min(9, n * (n - 1) / 2 - 1); return tEmpates({ ctx, n, E: r() < 0.65 ? 2 * r.ent(1, Math.floor(mx / 2)) : r.ent(1, mx) }); }
    return tEquipo({ ctx, eq: r.elegir(EQ4), g: r.ent(1, 7), e: r.ent(1, 5), p: r.ent(0, 4) });
  }
  const TIPOS4 = ['partidos', 'empates', 'equipo'];
  const cuadroJ4 = n => ({ escena: 'tabla', soporte: 'pizarra', titulo: 'Todos contra todos', reserva: 7, columnas: Array.from({ length: n }, (_, k) => String(k + 1)), filas: Array.from({ length: n }, (_, k) => `Equipo ${k + 1}`),
    celdas: Array.from({ length: n }, (_, f) => Array.from({ length: n }, (_, c) => (f < c ? { t: '●', papel: 'dato' } : ''))), nota: `${n} equipos` });
  const pizP4 = nota => ({ escena: 'tabla', soporte: 'pizarra', titulo: 'Torneo de 4 equipos', columnas: ['Pts'], filas: ['Cóndores', 'Pumas', 'Vicuñas', 'Halcones'], celdas: [['7'], ['4'], ['3'], ['2']], nota });
  const partidosYPuntos = {
    id: 'partidos-y-puntos',
    titulo: 'Partidos y puntos del torneo',
    pregunta: '¿Cuántos partidos y cuántos puntos reparte un torneo?',
    temas: ['Situaciones deportivas'],
    pieza: PZ,
    aprendizaje: 'En todos contra todos hay n(n − 1) ÷ 2 partidos, y cada empate le quita un punto al total del torneo.',
    actividad: 'Cambiar el número de equipos de un campeonato y contar sus partidos en un cuadro.',
    lee: {
      tarjetas: [
        { titulo: 'La pizarra del campeonato', texto: 'En el campeonato interaulas, la pizarra lleva la tabla de posiciones: cuántos partidos jugó cada equipo, cuántos ganó, cuántos terminó en empate, cuántos perdió y cuántos puntos tiene.',
          pieza: PZ, dibujo: fig({ escena: 'tabla', soporte: 'pizarra', titulo: 'Campeonato interaulas', columnas: ['PJ', 'PG', 'PE', 'PP', 'Pts'], filas: ['Cóndores', 'Pumas', 'Vicuñas', 'Halcones'], celdas: [['3', '2', '1', '0', '7'], ['3', '1', '1', '1', '4'], ['3', '1', '0', '2', '3'], ['3', '0', '2', '1', '2']] }) },
        { titulo: 'Las columnas', texto: 'PJ son los partidos jugados; PG, los ganados; PE, los empatados; PP, los perdidos, y Pts, los puntos. Aquí una victoria da 3 puntos, un empate da 1 punto a cada equipo y una derrota no da ninguno.' },
        { titulo: 'Todos contra todos', texto: 'En un torneo de todos contra todos, cada equipo juega una vez contra cada uno de los demás. Si es de ida y vuelta, juega dos veces contra cada uno.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de equipos y cuenta los partidos en el cuadro: cada casilla marcada es un partido.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Cada marca ● del cuadro es un partido entre el equipo de su fila y el de su columna.',
      mision: { texto: 'Arma un torneo que tenga exactamente 15 partidos.', logrado: v => v.n * (v.n - 1) / 2 === 15, bien: ['Con 6 equipos: cada uno tiene 5 rivales, y cada partido se cuenta una sola vez.'] },
      voz: 'Cuenta las marcas de cada fila.',
      leyenda: [{ s: O('●'), t: 'un partido: fila contra columna (naranja)' }],
      controles: [{ id: 'n', etiqueta: 'Equipos', min: 3, max: 7, paso: 1, inicio: 4, decimales: 0, color: 'c-i' }],
      dibujo: v => fig(cuadroJ4(v.n)),
      lectura: v => [I(num(v.n)), ` equipos, cada partido con dos: ${v.n} × ${v.n - 1} ÷ 2 = `, O(num(v.n * (v.n - 1) / 2)), ' partidos'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Cuatro equipos jugaron todos contra todos, una sola vez. Al final, sus puntos suman 16. ¿Cuántos partidos terminaron en empate?',
      datos: ['Victoria: 3 puntos. Empate: 1 punto para cada equipo. Derrota: 0 puntos.'],
      voz: 'Piensa cuántos puntos reparte cada partido.',
      opciones: [
        { id: 'mitad', texto: '1 partido', error: 'T23', siFuera: 'Bien: de 18 puntos posibles se repartieron 16, faltan 2. Pero cada empate quita un solo punto, porque reparte 2 en vez de 3.' },
        { id: 'por-equipo', texto: '4 partidos', error: 'T01', siFuera: 'Repartiste los 16 puntos entre los 4 equipos. Eso dice cuántos puntos tocan por equipo, no cuántos empates hubo.' },
        { id: 'c', texto: '2 partidos', correcta: true },
        { id: 'ninguno', texto: 'Ninguno', error: 'T20', siFuera: 'Con 16 puntos parece un torneo sin nada raro. Pero 6 partidos con ganador reparten 18 puntos: si hay 16, algunos repartieron menos.' },
      ],
      dibujo: fig(pizP4('Suma de puntos: 16')),
      revelar: fig(pizP4({ t: '3 × 6 − 16 = 2 empates', papel: 'seguro' })),
      coincide: 'Coincide: 6 partidos con ganador darían 18 puntos; faltan 2, uno por cada empate.',
      noCoincide: 'Revisemos cuántos puntos reparte un partido con ganador y cuántos un empate.',
    },
    mira: {
      haz: ['Cuenta los partidos', 'Mira qué reparte un empate', 'Resta del máximo'],
      pieza: PZ,
      datos: pizP4([{ t: 'Suma de puntos: 16', hasta: 0 }, { t: '6 partidos', desde: 1, hasta: 1 }, { t: 'Máximo: 18 puntos', desde: 2, hasta: 2 }, { t: '18 − 16 = 2 empates', papel: 'seguro', desde: 3 }]),
      voz: 'Primero, cuántos partidos hubo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La tabla solo da los puntos. Para saber de los empates hay que mirar el torneo entero: cuántos partidos hubo y cuántos puntos repartió cada uno.' },
        { estado: { corte: 1 }, texto: 'Cada uno de los 4 equipos juega con los otros 3, y cada partido es de dos equipos.', ecuacion: ['4 × 3 ÷ 2 = 6 partidos'] },
        { estado: { corte: 2 }, texto: 'Un partido con ganador reparte 3 puntos. Un empate reparte 1 punto a cada equipo: 2 puntos, uno menos.', ecuacion: ['3 × 6 = ', I('18'), ' puntos como máximo'] },
        { estado: { corte: 3 }, texto: 'Se repartieron 16 puntos: faltan 2 para el máximo, un punto por cada empate.', ecuacion: [I('18'), ' − ', O('16'), ' = ', F('2')] },
      ],
    },
    regla: {
      texto: 'En un torneo de todos contra todos a una vuelta, cada uno de los n equipos juega contra los otros n − 1, y cada partido se cuenta una vez. Un partido con ganador reparte 3 puntos y un empate, 2: cada empate le quita un punto al total del torneo.',
      ecuacion: ['partidos = ', { frac: ['n(n − 1)', '2'] }, '   ·   ', 'puntos de todos = 3 × partidos − empates'],
      dibujo: fig(pizP4({ t: '3 × 6 − 16 = 2 empates', papel: 'seguro' })),
      condicion: 'el torneo da 3 puntos por victoria, 1 por empate y 0 por derrota; si es de ida y vuelta, los partidos son el doble.',
      voz: 'Primero los partidos; después, los puntos.',
    },
    // En el mundo: el Mundial de 1994 fue el primero con 3 puntos por victoria en la fase de grupos (antes, 2).
    mundo: {
      hecho: 'Desde 1994, el Mundial premia más la victoria',
      parrafos: [
        'Hasta el Mundial de 1990, ganar un partido de la fase de grupos daba 2 puntos y empatarlo daba 1. Así, cada partido repartía siempre 2 puntos, tuviera ganador o no lo tuviera.',
        'Desde el Mundial de 1994, la victoria vale 3 puntos. Ahora un partido con ganador reparte más puntos que un empate, de modo que a los equipos les conviene salir a buscar el triunfo.',
      ],
      pregunta: {
        texto: 'Un grupo del Mundial tiene 4 selecciones y 6 partidos. Si al final los puntos del grupo suman 15, ¿cuántos partidos se empataron?',
        opciones: [
          { id: 'c', texto: '3 partidos', correcta: true },
          { id: 'victorias', texto: '5 partidos', error: 'T20', siFuera: 'Repartiste los 15 puntos de 3 en 3, como si todos los partidos hubieran tenido ganador. Pero entonces serían 5 partidos, y se jugaron 6.' },
          { id: 'ninguno', texto: 'Ninguno', error: 'T20', siFuera: 'Sin empates, los 6 partidos repartirían el máximo posible, que es más de 15. Cada punto que falta es un empate.' },
        ],
        porque: 'Seis partidos con ganador repartirían 18 puntos. Faltan 3 para llegar a ese máximo, y cada empate quita exactamente un punto.',
      },
      fuente: 'Museo FIFA, «USA 94: A World Cup of firsts»: desde 1994, la victoria en la fase de grupos vale 3 puntos (antes, 2).',
    },
    ejemplos: null,
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('partidos-y-puntos', () => azar4(r, TIPOS4[s % 3], 'resuelve'))); } },
    // Ahora tú (semilla % 3): 0 partidos de un torneo · 1 empates con la suma de puntos · 2 partidos ganados de un equipo.
    ahoraTu: { pieza: PZ, voz: 'Primero, cuántos partidos hay.', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('partidos-y-puntos', () => azar4(r, TIPOS4[s % 3], 'ahora'))); } },
  };
  // ---------- Ejemplos resueltos de «Partidos y puntos del torneo» ----------
  // 1 → 10 · 2 → 28 · 3 → 45 · 4 → 30 · 5 → 56 · 6 → 3 · 7 → 4 · 8 → 5 · 9 → 2 · 10 → 6 · 11 → 4 (E) · 12 → 3 (C) · 13 → 5 (A) ·
  // 14 → 2 (D) · 15 → 6 (B).
  const EJ4 = [
    ej(1, 'Cinco equipos', tPartidos({ ctx: CT4[0], n: 5, v: 1 })),
    ej(1, 'Ocho equipos', tPartidos({ ctx: CT4[1], n: 8, v: 1 })),
    ej(1, 'Diez equipos', tPartidos({ ctx: CT4[2], n: 10, v: 1 })),
    ej(1, 'Seis, de ida y vuelta', tPartidos({ ctx: CT4[3], n: 6, v: 2 })),
    ej(1, 'Ocho, de ida y vuelta', tPartidos({ ctx: CT4[0], n: 8, v: 2 })),
    ej(2, 'Cinco equipos, 27 puntos', tEmpates({ ctx: CT4[0], n: 5, E: 3 })),
    ej(2, 'Seis equipos, 41 puntos', tEmpates({ ctx: CT4[1], n: 6, E: 4 })),
    ej(2, 'Siete equipos, 58 puntos', tEmpates({ ctx: CT4[2], n: 7, E: 5 })),
    ej(2, 'Ocho equipos, 82 puntos', tEmpates({ ctx: CT4[3], n: 8, E: 2 })),
    ej(2, 'Seis equipos, 39 puntos', tEmpates({ ctx: CT4[0], n: 6, E: 6 })),
    ej(3, 'Los ganados de Cóndores', tEquipo({ ctx: CT4[0], eq: 'Cóndores', g: 4, e: 3, p: 2 }), 'E'),
    ej(3, 'Los ganados de Pumas', tEquipo({ ctx: CT4[1], eq: 'Pumas', g: 3, e: 5, p: 1 }), 'C'),
    ej(3, 'Los ganados de Vicuñas', tEquipo({ ctx: CT4[2], eq: 'Vicuñas', g: 5, e: 2, p: 3 }), 'A'),
    ej(3, 'Los ganados de Halcones', tEquipo({ ctx: CT4[3], eq: 'Halcones', g: 2, e: 4, p: 4 }), 'D'),
    ej(3, 'Los ganados de Zorros', tEquipo({ ctx: CT4[1], eq: 'Zorros', g: 6, e: 1, p: 2 }), 'B'),
  ];
  partidosYPuntos.ejemplos = EJ4;
  juntar('partidos-y-puntos', EJ4, ['empates|interaulas|4|2']);

  // ====================================================================================================================
  // ---------- Idea 5: cada gol se anota dos veces ----------
  // Objeto de la primera pantalla: la pizarra del triangular (rm-datos, escena «tabla»). Cambia: el marcador de un
  // partido. · Permanece: los otros dos partidos. · Progresa: las casillas de goles a favor y en contra. · Se reserva:
  // reconstruir un marcador con la tabla (Predice). · Debe verse: cada gol sube dos casillas.
  const D5_GF = 'GF: goles a favor, los que el equipo anotó. GC: goles en contra, los que recibió.';
  const D5_TRI = 'Triangular: cada equipo juega una vez contra cada uno de los otros dos.';
  const D5_SUM = 'En toda la tabla, la suma de GF es igual a la suma de GC.';
  const TRIOS5 = [['Pumas', 'Vicuñas', 'Cóndores'], ['Halcones', 'Zorros', 'Truchas'], ['Cóndores', 'Halcones', 'Pumas'], ['Vicuñas', 'Truchas', 'Zorros']];
  // Los tres partidos: X–Y (a:b), X–Z (c:d), Y–Z (e:f). La tabla que resulta: [GF, GC] de X, Y y Z.
  const tabla5 = ([a, b, c, d, e, f]) => [[a + c, b + d], [b + e, a + f], [d + f, c + e]];
  const piz5 = (eqs, celdas, nota, titulo) => Object.assign({ escena: 'tabla', soporte: 'pizarra', titulo: titulo || 'Triangular de fulbito', columnas: ['GF', 'GC'], filas: eqs, celdas }, nota !== undefined ? { nota } : {});
  const gfgc = t => t.map(r => [{ t: num(r[0]), papel: 'dato' }, { t: num(r[1]), papel: 'factor' }]);
  // Tipo «casilla» (nivel 1): falta una casilla de la tabla; sale de que los goles a favor suman lo mismo que los en contra.
  function tCasilla(o) {
    const { eqs, g, f, c } = o, t = tabla5(g), v = t[f][c], sumGF = t[0][0] + t[1][0] + t[2][0], otros = t.filter((_, i) => i !== f).map(r => r[c]), sumaOtros = otros[0] + otros[1], col = ['GF', 'GC'][c], otra = ['GC', 'GF'][c];
    const celdas = gfgc(t); celdas[f][c] = Q;
    return { clave: `casilla|${eqs[0]}|${g}|${f}${c}`,
      enunciado: `La pizarra de un triangular perdió una casilla: ${c === 0 ? 'los goles a favor' : 'los goles en contra'} de ${eqs[f]}. ¿Qué número va ahí?`,
      datos: [D5_GF, D5_SUM], figura: fig(piz5(eqs, celdas)),
      pasos: [{ texto: `La columna ${otra} está completa y suma ${sumGF}: la columna ${col} tiene que sumar lo mismo. Sus otras dos casillas suman ${sumaOtros}.`, ecuacion: [(c === 0 ? I : O)(num(sumGF)), ' − ', (c === 0 ? O : I)(num(sumaOtros)), ' = ', F(num(v))] }],
      valor: v, txt: num, unidad: 'goles',
      errores: [
        h('fila', t[f][1 - c], 'T25', `Copiaste la otra casilla de ${eqs[f]}. Un equipo no tiene por qué anotar lo mismo que recibe: lo que se iguala son las sumas de las dos columnas.`, 'iguala a favor y en contra de un solo equipo'),
        h('suma', sumGF, 'T20', `Bien: la columna ${otra} suma ${sumGF}. Pero esa es la suma de toda la columna; a la casilla hay que quitarle las otras dos.`, 'es la suma de toda la columna'),
        h('parcial', sumaOtros, 'T20', `Esa es la suma de las otras dos casillas de la columna ${col}. La casilla es lo que falta para llegar a ${sumGF}.`, 'es la suma de las otras dos casillas'),
        h('todo', sumGF + sumaOtros, 'T21', `Sumaste la columna completa con las dos casillas conocidas. Las dos columnas deben sumar igual: se resta.`, 'suma en vez de restar'),
        h('vecina', otros[0], 'T02', `Copiaste otra casilla de la columna ${col}. Nada dice que dos equipos anoten o reciban lo mismo: la casilla sale de la suma de la otra columna.`, `copia otra casilla de la columna ${col}`),
        h('vecina-2', otros[1], 'T02', `Copiaste otra casilla de la columna ${col}. Nada dice que dos equipos anoten o reciban lo mismo: la casilla sale de la suma de la otra columna.`, `copia otra casilla de la columna ${col}`),
      ],
      // «Ahora tú»: «vecina» puede quedar por debajo de la correcta (antes la correcta era la menor en 52 de cada 100).
      ordenAhora: ['fila', 'vecina', 'vecina-2', 'parcial', 'suma', 'todo'],
      pide: `Piden la casilla ${col} de ${eqs[f]}.`, tengo: `La columna ${otra} completa, que suma ${sumGF}, y las otras dos casillas de la columna ${col}.`,
      regla: 'Cada gol se anota dos veces, a favor de uno y en contra de otro: las dos columnas de la tabla suman lo mismo.',
      sentido: { texto: `Comprobación: con esa casilla, la columna ${col} suma lo mismo que la columna ${otra}.`, ecuacion: [`${otros[0]} + ${otros[1]} + ${v} = ${sumGF}`] } };
  }
  // Tipo «partido» (nivel 2): cuántos goles hubo en el partido entre Y y Z, con la tabla completa.
  function tPartido(o) {
    const { eqs, g } = o, t = tabla5(g), [X, Y, Z] = eqs, total = t[0][0] + t[1][0] + t[2][0], deX = t[0][0] + t[0][1], v = total - deX;
    return { clave: `partido|${X}|${g}`,
      enunciado: `La pizarra resume un triangular. ¿Cuántos goles se anotaron, entre los dos equipos, en el partido de ${Y} contra ${Z}?`,
      datos: [D5_GF, D5_TRI], figura: fig(piz5(eqs, gfgc(t))),
      pasos: [
        { texto: 'Los goles a favor de los tres equipos son todos los goles del triangular.', ecuacion: [`${t[0][0]} + ${t[1][0]} + ${t[2][0]} = ${num(total)}`] },
        { texto: `${X} jugó los otros dos partidos: sus goles a favor y en contra, ${t[0][0]} y ${t[0][1]}, son todos los goles de esos partidos.`, ecuacion: [`${num(total)} − ${num(deX)} = `, F(num(v))] }],
      valor: v, txt: num, unidad: 'goles',
      errores: [
        h('solo-favor', total - t[0][0], 'T24', `Bien el total, ${total}. Pero le quitaste solo los goles a favor de ${X}: en sus partidos también están los ${t[0][1]} que recibió.`, `no quita los goles en contra de ${X}`),
        h('dos-equipos', t[1][0] + t[2][0], 'T24', `Sumaste los goles a favor de ${Y} y de ${Z}. Pero ahí están también los que le hicieron a ${X}, en otros partidos.`, `suma los goles a favor de ${Y} y ${Z} en todo el torneo`),
        h('total', total, 'T20', `Bien: ${total} son los goles de todo el triangular. Falta quitar los de los dos partidos de ${X}.`, 'son los goles de los tres partidos'),
        h('de-x', deX, 'T01', `Esos son los goles de los dos partidos de ${X}. Se pide el partido que ${X} no jugó.`, `son los goles de los partidos de ${X}`),
        h('mitad', entero(v / 2) ? v / 2 : NaN, 'T22', `Bien: ${total} − ${deX} = ${v}. Pero después lo partiste entre 2, como si cada gol se hubiera contado dos veces. En la columna GF cada gol está una sola vez.`, 'divide entre 2 los goles del partido'),
        h('tercio', entero(total / 3) ? total / 3 : NaN, 'T09', `Repartiste los ${total} goles por igual entre los tres partidos: ${total} ÷ 3 = ${num(total / 3)}. Pero nada dice que cada partido tenga los mismos goles.`, 'reparte los goles por igual entre los partidos'),
      ],
      // «Ahora tú»: «tercio» y «de-x» pueden quedar por debajo de la correcta (antes era la menor en 91 de cada 100).
      ordenAhora: ['mitad', 'tercio', 'de-x', 'solo-favor', 'total', 'dos-equipos'],
      pide: `Piden los goles del partido de ${Y} contra ${Z}, sumados los de ambos.`, tengo: 'La tabla completa de goles a favor y en contra de los tres equipos.',
      regla: 'Sumados, los goles a favor y en contra de un equipo son todos los goles de sus partidos.',
      sentido: { texto: `Comprobación con los marcadores: ${Y} y ${Z} anotaron entre los dos esos goles en su partido.`, ecuacion: [`${g[4]} + ${g[5]} = ${v}`] } };
  }
  // Tipo «marcador» (nivel 3): con la tabla y el marcador de X–Y, cómo quedó Y–Z.
  const resultado = (Y, Z, e, f) => (e === f ? `Empataron ${e} a ${f}` : e > f ? `${Y} ganó ${e} a ${f}` : `${Z} ganó ${f} a ${e}`);
  function tMarcador(o) {
    const { eqs, g } = o, [a, b, c, d, e, f] = g, t = tabla5(g), [X, Y, Z] = eqs, R = (p, q) => resultado(Y, Z, p, q);
    return { clave: `marcador|${X}|${g}`,
      enunciado: `En este triangular, ${X} y ${Y} quedaron ${a} a ${b}, en ese orden. ¿Cómo terminó el partido de ${Y} contra ${Z}?`,
      datos: [D5_GF, D5_TRI], figura: fig(piz5(eqs, gfgc(t), `${X} ${a} – ${Y} ${b}`)),
      pasos: [
        { texto: `${Y} anotó ${t[1][0]} y ${b === 1 ? '1 fue' : `${b} fueron`} contra ${X}: a ${Z} le hizo el resto.`, ecuacion: [O(num(t[1][0])), ` − ${b} = `, F(num(e))] },
        { texto: `${Y} recibió ${t[1][1]} y ${a === 1 ? '1 fue' : `${a} fueron`} de ${X}: el resto se los hizo ${Z}.`, ecuacion: [I(num(t[1][1])), ` − ${a} = `, F(num(f))] }],
      valor: `${e}-${f}`, txt: x => { const [p, q] = String(x).split('-').map(Number); return R(p, q); }, unidad: '',
      errores: [
        h('totales', `${t[1][0]}-${t[2][0]}`, 'T24', `Tomaste los goles a favor de cada uno en todo el torneo. Pero esos son de sus dos partidos: hay que quitar los que fueron contra ${X}.`, 'usa los goles de todo el torneo'),
        h('a-medias', `${e}-${t[2][0]}`, 'T24', `Bien los goles de ${Y} en este partido. Pero a ${Z} le dejaste todos sus goles a favor, y ${d === 1 ? 'uno fue' : d === 0 ? 'hay que ver cuántos fueron' : `${d} fueron`} contra ${X}.`, `descuenta solo los goles de ${Y}`),
        h('cruzado', `${Math.abs(t[1][0] - a)}-${Math.abs(t[1][1] - b)}`, 'T25', `Bien la idea de descontar el partido contra ${X}. Pero cruzaste los goles: a los goles a favor se les quitan los que ${Y} anotó, no los que recibió.`, 'cruza los goles a favor con los goles en contra'),
        h('invertido', `${f}-${e}`, 'T25', `Bien los dos números del marcador. Pero están cambiados de equipo: los goles a favor de ${Y} son los que anotó ${Y}.`, 'cambia los goles de equipo'),
        h('otro-partido', `${t[1][1]}-${t[1][0]}`, 'T01', `Usaste las dos casillas de ${Y} como si fueran un marcador. Son sus goles de dos partidos, a favor y en contra.`, `lee la fila de ${Y} como un marcador`),
      ],
      pide: `Piden el marcador del partido de ${Y} contra ${Z}.`, tengo: `La tabla de goles de los tres equipos y un marcador: ${X} ${a}, ${Y} ${b}.`,
      regla: 'Cada equipo de un triangular juega dos partidos: conocido el marcador de uno, los goles del otro salen restando, a favor y en contra por separado.',
      sentido: { texto: `Comprobación con ${Z}: sus goles a favor son los que hizo a ${X} y a ${Y}.`, ecuacion: [`${d} + ${f} = ${t[2][0]}`] } };
  }
  function azar5(r, tipo, cual) {
    const eqs = r.elegir(cual === 'ahora' ? TRIOS5.slice(0, 2) : TRIOS5.slice(2)), g = [0, 1, 2, 3, 4, 5].map(() => r.ent(0, 4));
    if (g[4] + g[5] === 0 || g[0] + g[1] === 0) return null;
    if (tipo === 'casilla') return tCasilla({ eqs, g, f: r.ent(0, 2), c: r.ent(0, 1) });
    return (tipo === 'partido' ? tPartido : tMarcador)({ eqs, g });
  }
  const TIPOS5 = ['casilla', 'partido', 'marcador'];
  const G_P5 = [3, 1, 2, 0, 1, 1];
  const pizJ5 = v => piz5(TRIOS5[0], gfgc(tabla5([v.a, v.b, 1, 0, 2, 2])), `Pumas ${v.a} – Vicuñas ${v.b}`);
  const tablaDeGoles = {
    id: 'tabla-de-goles',
    titulo: 'Cada gol se anota dos veces',
    pregunta: '¿Cómo se reconstruye un partido con la tabla de goles?',
    temas: ['Situaciones deportivas'],
    pieza: PZ,
    aprendizaje: 'Cada gol es a favor de un equipo y en contra de otro; conocido un marcador, los demás salen restando en la tabla.',
    actividad: 'Cambiar el marcador de un partido del triangular y ver qué casillas se mueven.',
    lee: {
      tarjetas: [
        { titulo: 'El triangular de fulbito', texto: 'Tres equipos juegan un triangular: cada uno enfrenta una vez a los otros dos, así que hay tres partidos. En esta pizarra ya se jugaron dos; falta el de Pumas contra Vicuñas.',
          pieza: PZ, dibujo: fig(piz5(TRIOS5[0], gfgc(tabla5([0, 0, 1, 0, 2, 2])))) },
        { titulo: 'A favor y en contra', texto: 'GF son los goles a favor: los que el equipo anotó en todos sus partidos. GC son los goles en contra: los que recibió.' },
        { titulo: 'El marcador', texto: 'El marcador de un partido dice los goles de cada equipo en ese partido. «Pumas 1 – Cóndores 0» es un gol de Pumas y ninguno de Cóndores.' },
        { titulo: 'Qué mirar al jugar', texto: 'Ya se jugaron dos partidos: Pumas 1 – Cóndores 0 y Vicuñas 2 – Cóndores 2. Cambia el marcador del tercero y mira qué casillas se mueven.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Falta el partido de Pumas contra Vicuñas. Elige los goles de cada uno y mira la pizarra.',
      mision: { texto: 'Logra que Pumas tenga 4 goles a favor y 2 en contra.', logrado: v => v.a === 3 && v.b === 2, bien: ['Pumas 3 – Vicuñas 2: cada gol movió dos casillas, una de cada equipo.'] },
      voz: 'Mira las dos columnas a la vez.',
      leyenda: [{ s: O('GF'), t: 'goles a favor (naranja)' }, { s: I('GC'), t: 'goles en contra (turquesa)' }],
      controles: [
        { id: 'a', etiqueta: 'Goles de Pumas', min: 0, max: 5, paso: 1, inicio: 0, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'Goles de Vicuñas', min: 0, max: 5, paso: 1, inicio: 0, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => fig(pizJ5(v)),
      lectura: v => ['Suma de ', O('GF'), `: ${v.a + v.b + 5}; suma de `, I('GC'), `: ${v.a + v.b + 5}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En este otro triangular, Pumas le ganó 3 a 1 a Vicuñas. ¿Cómo terminó el partido de Vicuñas contra Cóndores?',
      datos: ['GF: goles a favor. GC: goles en contra.', 'Cada equipo jugó una vez contra cada uno de los otros dos.'],
      voz: 'Cada equipo jugó solo dos partidos.',
      opciones: [
        { id: 'totales', texto: 'Vicuñas ganó 2 a 1', error: 'T24', siFuera: 'Tomaste los goles a favor de cada uno en todo el torneo. Pero a Vicuñas hay que quitarle el gol que le hizo a Pumas.' },
        { id: 'c', texto: 'Empataron 1 a 1', correcta: true },
        { id: 'a-medias', texto: 'Vicuñas ganó 1 a 0', error: 'T24', siFuera: 'Bien el gol de Vicuñas en este partido. Pero Cóndores no le anotó a Pumas, que recibió un solo gol: su único gol fue aquí.' },
        { id: 'sin-datos', texto: 'No se sabe', error: 'T13', siFuera: 'Parece que faltan marcadores. Pero cada equipo jugó solo dos partidos: conocido uno, los goles del otro salen restando.' },
      ],
      dibujo: fig(piz5(TRIOS5[0], gfgc(tabla5(G_P5)), 'Pumas 3 – Vicuñas 1', 'Otro triangular')),
      revelar: fig(piz5(TRIOS5[0], gfgc(tabla5(G_P5)), { t: 'Vicuñas 1 – Cóndores 1', papel: 'seguro' }, 'Otro triangular')),
      coincide: 'Coincide: a Vicuñas le queda un gol a favor y a Cóndores, el único que anotó.',
      noCoincide: 'Revisemos qué goles de cada equipo fueron contra Pumas.',
    },
    mira: {
      haz: ['Mira los goles en contra', 'Sigue con Vicuñas', 'Arma el último partido'],
      pieza: PZ,
      datos: piz5(TRIOS5[0], gfgc(tabla5(G_P5)), [{ t: 'Pumas 3 – Vicuñas 1', hasta: 0 }, { t: 'Pumas 2 – Cóndores 0', desde: 1, hasta: 2 }, { t: 'Vicuñas 1 – Cóndores 1', papel: 'seguro', desde: 3 }], 'Otro triangular'),
      voz: 'Empieza por el equipo del marcador conocido.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Pumas anotó 5 goles en sus dos partidos y 3 fueron contra Vicuñas: los demás se los hizo a Cóndores.', ecuacion: [O('5'), ' − 3 = 2'] },
        { estado: { corte: 1 }, texto: 'Pumas recibió 1 gol, y ese se lo hizo Vicuñas: Cóndores no le anotó. El partido quedó Pumas 2 – Cóndores 0.', ecuacion: [I('1'), ' − 1 = 0'] },
        { estado: { corte: 2 }, texto: 'Vicuñas anotó 2 goles y uno fue contra Pumas. Cóndores anotó 1 y ninguno fue contra Pumas.', ecuacion: [O('2'), ' − 1 = ', F('1'), '   ·   ', O('1'), ' − 0 = ', F('1')] },
        { estado: { corte: 3 }, texto: 'El partido quedó Vicuñas 1 – Cóndores 1. Comprobación con los goles en contra de Vicuñas: los de Pumas más el de Cóndores.', ecuacion: ['3 + 1 = ', I('4')] },
      ],
    },
    regla: {
      texto: 'Cada gol se anota dos veces: a favor de quien lo mete y en contra de quien lo recibe. Por eso, en toda la tabla, los goles a favor suman igual que los goles en contra. Sumados, los goles a favor y en contra de un equipo son los goles de sus partidos: conocido un marcador, el otro sale restando.',
      ecuacion: ['suma de ', O('GF'), ' = suma de ', I('GC')],
      dibujo: fig(piz5(TRIOS5[0], gfgc(tabla5(G_P5)), { t: 'Suma de GF = suma de GC = 8', papel: 'seguro' }, 'Otro triangular')),
      condicion: 'la tabla cuenta todos los partidos del torneo, y solo esos.',
      voz: 'Un gol, dos casillas.',
    },
    // En el mundo: Copa Mundial de Qatar 2022, 172 goles en 64 partidos (FIFA).
    mundo: {
      hecho: 'En Qatar 2022 se anotaron 172 goles',
      parrafos: [
        'El Mundial de Qatar 2022 tuvo 64 partidos, y en ellos se anotaron 172 goles: hasta ese momento, ningún otro mundial había tenido tantos.',
        'Cada uno de esos goles quedó escrito dos veces en las tablas del torneo: una vez como gol a favor de la selección que lo anotó y otra como gol en contra de la selección que lo recibió.',
      ],
      pregunta: {
        texto: 'Si se suman todos los goles a favor y todos los goles en contra de las 32 selecciones de ese Mundial, ¿qué número sale?',
        opciones: [
          { id: 'c', texto: '344', correcta: true },
          { id: 'una-vez', texto: '172', error: 'T24', siFuera: 'Es cierto que hubo 172 goles. Pero la pregunta junta dos columnas, a favor y en contra, y cada gol está una vez en cada una.' },
          { id: 'cero', texto: '0', error: 'T25', siFuera: 'Cero sale al restar: los goles a favor menos los goles en contra, sumados en todos los equipos. Aquí las dos columnas se suman.' },
        ],
        porque: 'Cada gol está una vez en la columna de goles a favor y otra en la de goles en contra: cada columna suma 172, y las dos juntas, el doble.',
      },
      fuente: 'FIFA, informe anual 2022 (resumen de la Copa Mundial de Qatar 2022): 172 goles en 64 partidos, récord; el anterior, 171, era de 1998 y 2014.',
    },
    ejemplos: null,
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('tabla-de-goles', () => azar5(r, TIPOS5[s % 3], 'resuelve'))); } },
    // Ahora tú (semilla % 3): 0 una casilla que falta · 1 los goles de un partido · 2 el marcador de un partido.
    ahoraTu: { pieza: PZ, voz: 'Un gol cuenta para dos equipos.', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('tabla-de-goles', () => azar5(r, TIPOS5[s % 3], 'ahora'))); } },
  };
  // ---------- Ejemplos resueltos de «Cada gol se anota dos veces» ----------
  // Los marcadores de cada ejemplo, [a, b, c, d, e, f], fijan la tabla; la prueba de la unidad rehace cada respuesta.
  const EJ5 = [
    ej(1, 'Los goles en contra de Cóndores', tCasilla({ eqs: TRIOS5[0], g: [2, 1, 3, 0, 1, 2], f: 2, c: 1 })),
    ej(1, 'Los goles a favor de Zorros', tCasilla({ eqs: TRIOS5[1], g: [1, 1, 2, 3, 0, 2], f: 1, c: 0 })),
    ej(1, 'Los goles a favor de Cóndores', tCasilla({ eqs: TRIOS5[2], g: [4, 2, 1, 1, 3, 0], f: 0, c: 0 })),
    ej(1, 'Los goles en contra de Truchas', tCasilla({ eqs: TRIOS5[3], g: [0, 2, 2, 2, 1, 3], f: 1, c: 1 })),
    ej(1, 'Los goles en contra de Pumas', tCasilla({ eqs: TRIOS5[0], g: [3, 2, 0, 1, 2, 4], f: 0, c: 1 })),
    ej(2, 'Vicuñas contra Cóndores', tPartido({ eqs: TRIOS5[0], g: [2, 0, 1, 1, 3, 2] })),
    ej(2, 'Zorros contra Truchas', tPartido({ eqs: TRIOS5[1], g: [1, 2, 4, 1, 0, 3] })),
    ej(2, 'Halcones contra Pumas', tPartido({ eqs: TRIOS5[2], g: [3, 3, 2, 0, 1, 0] })),
    ej(2, 'Truchas contra Zorros', tPartido({ eqs: TRIOS5[3], g: [0, 1, 2, 2, 4, 2] })),
    ej(2, 'El partido que falta', tPartido({ eqs: ['Zorros', 'Pumas', 'Halcones'], g: [4, 1, 0, 2, 2, 2] })),
    ej(3, 'El marcador de Vicuñas', tMarcador({ eqs: TRIOS5[0], g: [2, 1, 1, 0, 3, 1] }), 'A'),
    ej(3, 'El marcador de Zorros', tMarcador({ eqs: TRIOS5[1], g: [1, 3, 2, 2, 0, 1] }), 'D'),
    ej(3, 'El marcador de Halcones', tMarcador({ eqs: TRIOS5[2], g: [0, 2, 3, 1, 2, 2] }), 'B'),
    ej(3, 'El marcador de Truchas', tMarcador({ eqs: TRIOS5[3], g: [3, 0, 1, 2, 1, 4] }), 'E'),
    ej(3, 'Un triangular reñido', tMarcador({ eqs: TRIOS5[0], g: [1, 2, 4, 3, 2, 0] }), 'C'),
  ];
  tablaDeGoles.ejemplos = EJ5;
  juntar('tabla-de-goles', EJ5, [`marcador|Pumas|${G_P5}`]);

  // ====================================================================================================================
  // ---------- Idea 6: alcanza si la respuesta es única ----------
  // Objeto de la primera pantalla: las tarjetas de la librería, con la pregunta y los datos I y II (rm-datos, escena
  // «tarjetas»). Cambia: el caso (los dos precios). · Permanece: la pregunta y los datos. · Progresa: qué tarjetas cumple
  // el caso. · Se reserva: un dato que alcanza sin fijar cada precio (Predice). · Debe verse: caso por caso, qué cumple.
  // El motor: dos cantidades enteras x e y (de 1 a 60), una pregunta y uno o dos datos. Un dato alcanza si todos los
  // casos que lo cumplen dan la misma respuesta. Todo se decide por fuerza bruta, sin álgebra.
  const D6_DEF = 'Un dato alcanza si todos los casos que lo cumplen dan la misma respuesta.';
  const D6_ENT = 'Las cantidades son números enteros, de 1 en adelante.';
  const CT6 = [
    { id: 'libreria', X: 'cuadernos', Y: 'lapiceros', intro: 'Rosa compró cuadernos y lapiceros', px: 5, py: 2, lin: 'gastó', que: 'soles' },
    { id: 'granja', X: 'gallinas', Y: 'cuyes', intro: 'En un corral hay gallinas y cuyes', px: 2, py: 4, lin: 'patas', que: 'patas' },
    { id: 'alcancia', X: 'monedas de S/ 2', Y: 'monedas de S/ 5', intro: 'En una alcancía hay monedas de S/ 2 y S/ 5', px: 2, py: 5, lin: 'dinero', que: 'soles' },
    { id: 'taller', X: 'bicicletas', Y: 'triciclos', intro: 'En un taller hay bicicletas y triciclos', px: 2, py: 3, lin: 'ruedas', que: 'ruedas' },
  ];
  // Un dato: { k: 'suma' | 'lin' | 'dif' | 'mult' | 'val', n } → su texto y su condición.
  const cumple = (d, ctx) => (x, y) => (d.k === 'suma' ? x + y === d.n : d.k === 'lin' ? ctx.px * x + ctx.py * y === d.n : d.k === 'dif' ? x - y === d.n : d.k === 'mult' ? x === d.n * y : d.k === 'dbl' ? 2 * x + 2 * y === d.n : y === d.n);
  const VECES6 = { 2: 'el doble', 3: 'el triple', 4: 'el cuádruple' };
  const textoDato = (d, ctx) => (d.k === 'suma' ? `En total son ${d.n}, entre ${ctx.X} y ${ctx.Y}.`
    : d.k === 'lin' ? (ctx.id === 'libreria' ? `Gastó S/ ${d.n}: cada cuaderno cuesta S/ ${ctx.px} y cada lapicero, S/ ${ctx.py}.` : ctx.id === 'alcancia' ? `Entre todas las monedas hay S/ ${d.n}.` : ctx.id === 'granja' ? `Entre todos los animales suman ${d.n} patas.` : `Entre todos los vehículos suman ${d.n} ruedas.`)
      : d.k === 'dif' ? `Hay ${d.n} ${ctx.X} más que ${ctx.Y}.` : d.k === 'mult' ? `El número de ${ctx.X} es ${VECES6[d.n]} del número de ${ctx.Y}.` : d.k === 'dbl' ? `Si las dos cantidades se duplicaran, en total serían ${d.n}.` : `Hay ${d.n} ${ctx.Y}.`);
  // La pregunta: 'x', 'y', 'suma' (cuántos en total) o 'dif' (cuántos más).
  const PREG6 = { x: (x, y) => x, y: (x, y) => y, suma: (x, y) => x + y, dif: (x, y) => x - y };
  const textoPreg = (q, ctx) => (q === 'x' ? `¿Cuántos ${ctx.X} hay?` : q === 'y' ? `¿Cuántos ${ctx.Y} hay?` : q === 'suma' ? { libreria: '¿Cuántos útiles hay en total?', granja: '¿Cuántos animales hay en total?', alcancia: '¿Cuántas monedas hay en total?', taller: '¿Cuántos vehículos hay en total?' }[ctx.id] : `¿Cuántos ${ctx.X} más que ${ctx.Y} hay?`).replace('¿Cuántos monedas', '¿Cuántas monedas').replace('¿Cuántos gallinas', '¿Cuántas gallinas').replace('¿Cuántos bicicletas', '¿Cuántas bicicletas');
  // Los casos compatibles con unos datos y las respuestas distintas que dan.
  function analiza(ctx, q, datos) {
    const fs = datos.map(d => cumple(d, ctx)), casos = [];
    for (let x = 1; x <= 60; x++) for (let y = 1; y <= 60; y++) if (fs.every(f => f(x, y))) casos.push([x, y, PREG6[q](x, y)]);
    const resp = [...new Set(casos.map(c => c[2]))];
    return { casos, resp, alcanza: resp.length === 1 };
  }
  const casoTxt = (ctx, c) => `(${c[0]}, ${c[1]})`;
  const par6 = ctx => (ctx.id === 'alcancia' ? 'monedas de 2 y de 5' : `${ctx.X} y ${ctx.Y}`);
  const tema6 = (d, ctx) => ({ suma: 'el total', lin: ctx.id === 'libreria' ? 'lo que gastó' : ctx.id === 'alcancia' ? 'el dinero' : `las ${ctx.lin}`, dif: 'la diferencia', mult: 'cuántas veces', val: `los ${ctx.Y}`.replace('los monedas', 'las monedas'), dbl: 'el total duplicado' }[d.k]);
  // Dos casos compatibles con respuestas distintas (para mostrar que un dato no alcanza).
  // Si la pregunta es «cuántos más», se muestran casos con respuesta positiva (auditoría, 10 dic: salía «(1, 12) da -11»).
  // «Cuántos más» con una respuesta de cero o negativa no tiene sentido para el alumno: esos casos no se usan.
  const malo6 = (q, a) => q === 'dif' && (a.alcanza ? a.resp[0] <= 0 : dosCasos(a).some(c => c[2] <= 0));
  const dosCasos = a => { const pos = a.casos.filter(c => c[2] > 0), cs = new Set(pos.map(c => c[2])).size > 1 ? pos : a.casos, p = cs[0], s = cs.find(c => c[2] !== p[2]); return [p, s]; };
  const CAT6 = ['El dato I alcanza solo; el II, no', 'El dato II alcanza solo; el I, no', 'Hacen falta los dos datos juntos', 'Cada dato alcanza por separado', 'Ni con los dos datos juntos alcanza'];
  const tarj = (ctx, q, infos, extra = {}) => Object.assign({ escena: 'tarjetas', soporte: 'cuaderno', pregunta: textoPreg(q, ctx), infos }, extra);
  // Tipo «una» (nivel 1): una pregunta y un solo dato. ¿Alcanza?
  function tUna(o) {
    const { ctx, q, d } = o, a = analiza(ctx, q, [d]);
    if (!a.casos.length || (!a.alcanza && a.casos.length < 2) || malo6(q, a)) return null;
    const SI = n => `Sí alcanza: la respuesta es ${n}`, NO = 'No alcanza: hay más de una respuesta', [c1, c2] = a.alcanza ? [a.casos[0], a.casos[1] || a.casos[0]] : dosCasos(a);
    const otroValor = a.alcanza ? (a.casos[0][0] !== a.resp[0] ? a.casos[0][0] : a.casos[0][1]) : null;
    return { clave: `una|${ctx.id}|${q}|${d.k}${d.n}`, cat: a.alcanza ? 0 : 1,
      enunciado: `${ctx.intro}. Se pregunta: ${textoPreg(q, ctx)} Solo se tiene el dato I, sobre ${tema6(d, ctx)}. ¿Alcanza para responder?`,
      datos: [`Dato I: ${textoDato(d, ctx)}`, D6_DEF, D6_ENT], figura: fig(tarj(ctx, q, [{ n: 'I', t: textoDato(d, ctx) }])),
      pasos: [a.alcanza
        ? { texto: a.casos.length > 1 ? `Cada caso: ${par6(ctx)}. Hay varios que cumplen el dato, como ${casoTxt(ctx, c1)} o ${casoTxt(ctx, c2)}, pero todos responden ${a.resp[0]}: alcanza.` : `Cada caso: ${par6(ctx)}. Solo ${casoTxt(ctx, c1)} cumple el dato: la respuesta es ${a.resp[0]}, y alcanza.` }
        : { texto: `Cada caso: ${par6(ctx)}. Cumplen el dato ${casoTxt(ctx, c1)}, que responde ${c1[2]}, y ${casoTxt(ctx, c2)}, que responde ${c2[2]}. Hay dos respuestas: no alcanza.` }],
      valor: a.alcanza ? SI(a.resp[0]) : NO, txt: x => x, unidad: '',
      errores: a.alcanza ? [
        h('varias', NO, 'T13', 'Puede haber varios casos, pero lo que cuenta son las respuestas: aquí todos los casos responden lo mismo.', 'confunde varios casos con varias respuestas'),
        // «copia» (lector en frío, 10 dic): con una sola opción «Sí» con número, la correcta se adivinaba sin probar casos.
        h('copia', SI(d.n), 'T03', `${d.n} es el número que trae el dato, no la respuesta: falta ver qué responde cada caso que lo cumple.`, 'copia el número del dato'),
        h('todas', 'No alcanza: falta saber cada cantidad', 'T13', 'Es cierto que el dato puede no fijar cada cantidad. Pero no se pregunta por cada una: todos los casos que cumplen el dato dan la misma respuesta.', 'exige saber lo que no se pregunta'),
        h('otro-valor', SI(otroValor), 'T01', `Ese número es una de las cantidades de un caso, no lo que se pregunta. La pregunta es otra: ${textoPreg(q, ctx)}`, 'responde otra cantidad'),
      ] : [
        h('un-caso', SI(c1[2]), 'T14', `Ese valor sale de un caso que cumple el dato: ${casoTxt(ctx, c1)}. Pero ${casoTxt(ctx, c2)} también lo cumple y responde otra cosa.`, 'toma un caso como si fuera el único'),
        h('otro-caso', SI(c2[2]), 'T14', `Ese valor sale de un caso que cumple el dato: ${casoTxt(ctx, c2)}. Pero ${casoTxt(ctx, c1)} también lo cumple y responde otra cosa.`, 'toma un caso como si fuera el único'),
        h('contradice', 'No alcanza: el dato no puede cumplirse', 'T19', 'El dato sí puede cumplirse: hay casos que lo cumplen. El problema es otro: esos casos dan respuestas distintas.', 'confunde un dato que no alcanza con uno imposible'),
      ],
      pide: 'Piden decidir si el dato alcanza: no hace falta hallar todo, sino ver si la respuesta queda fija.', tengo: `La pregunta y un solo dato: «${textoDato(d, ctx)}»`,
      regla: 'Un dato alcanza si todos los casos compatibles con él dan la misma respuesta; dos casos con respuestas distintas prueban que no alcanza.',
      sentido: a.alcanza ? 'Alcanzar no exige conocer cada cantidad: exige que la respuesta pedida sea una sola.' : 'Para probar que un dato no alcanza, bastan dos casos compatibles con respuestas distintas.' };
  }
  // Tipo «dos» (niveles 2 y 3): una pregunta y dos datos, I y II. Se prueba cada uno solo y, si hace falta, los dos juntos.
  function tDos(o) {
    const { ctx, q, d1, d2 } = o, a1 = analiza(ctx, q, [d1]), a2 = analiza(ctx, q, [d2]), a12 = analiza(ctx, q, [d1, d2]);
    if (!a12.casos.length || [a1, a2, a12].some(a => a.casos.length && malo6(q, a))) return null;
    const cat = a1.alcanza && a2.alcanza ? 3 : a1.alcanza ? 0 : a2.alcanza ? 1 : a12.alcanza ? 2 : 4;
    const juicio = (a, n) => { if (a.alcanza) return a.casos.length === 1 ? `${n}: solo ${casoTxt(ctx, a.casos[0])} lo cumple, y da ${a.resp[0]}; alcanza.` : `${n}: ${casoTxt(ctx, a.casos[0])} y ${casoTxt(ctx, a.casos[1])} lo cumplen, y los dos dan ${a.resp[0]}; alcanza.`; const [p, s] = dosCasos(a); return `${n}: ${casoTxt(ctx, p)} da ${p[2]}; ${casoTxt(ctx, s)}, ${s[2]}. No alcanza.`; };
    const tres = !a1.alcanza && !a2.alcanza;
    const pasos = [{ texto: `${tres ? 'Casos' : 'Cada caso'}: ${par6(ctx)}. ${juicio(a1, 'I solo')}` }, { texto: juicio(a2, 'II solo') }];
    if (cat === 2 || cat === 4) pasos.push({ texto: juicio(a12, 'Juntos') });
    const porque = [
      a1.alcanza ? 'I alcanza solo.' : 'I solo deja varias respuestas.',
      a2.alcanza ? 'II alcanza solo.' : 'II solo deja varias respuestas.',
      a12.alcanza ? 'Juntos dejan una sola respuesta.' : 'Ni juntos dejan una sola: uno repite al otro.',
    ];
    const sf = k => (k === 0 ? `Elegiste que solo I alcanza. ${porque[0]} ${porque[1]}` : k === 1 ? `Elegiste que solo II alcanza. ${porque[1]} ${porque[0]}`
      : k === 2 ? `Juntos pueden servir, pero antes se prueba cada dato solo. ${porque[0]} ${porque[1]}${cat === 4 ? ` ${porque[2]}` : ''}`
        : k === 3 ? `Para eso cada dato tendría que fijar la respuesta sin el otro. ${porque[0]} ${porque[1]}` : `Parece que faltara algo. ${cat === 2 ? porque[2] : `${porque[0]} ${porque[1]}`}`);
    const cortos = ['dice que solo I alcanza', 'dice que solo II alcanza', 'los junta sin probarlos solos', 'dice que cada uno alcanza solo', 'dice que ni juntos alcanzan'];
    const cods = ['T16', 'T16', 'T16', 'T14', 'T13'];
    // Por qué falla cada alternativa, con lo que salió al probar (lector en frío, 10 dic: «no dicen lo que salió» no explicaba).
    const motivo = k => (k === 0 ? (a1.alcanza ? 'II también alcanza solo' : 'I solo no alcanza') : k === 1 ? (a2.alcanza ? 'I también alcanza solo' : 'II solo no alcanza')
      : k === 2 ? (a1.alcanza ? 'I ya alcanza solo' : a2.alcanza ? 'II ya alcanza solo' : 'ni juntos alcanzan') : k === 3 ? (a1.alcanza ? 'II solo no alcanza' : 'I solo no alcanza')
        : (a1.alcanza ? 'I alcanza solo' : a2.alcanza ? 'II alcanza solo' : 'juntos sí alcanzan'));
    return { clave: `dos|${ctx.id}|${q}|${d1.k}${d1.n}|${d2.k}${d2.n}`, cat, explica: k => `${cortos[k]}, pero ${motivo(k)}`,
      enunciado: `${ctx.intro}. ${textoPreg(q, ctx)} Hay dos datos: I, sobre ${tema6(d1, ctx)}, y II, sobre ${tema6(d2, ctx)}. ¿Cuáles alcanzan?`,
      datos: [`Dato I: ${textoDato(d1, ctx)}`, `Dato II: ${textoDato(d2, ctx)}`, D6_DEF, D6_ENT],
      figura: fig(tarj(ctx, q, [{ n: 'I', t: textoDato(d1, ctx) }, { n: 'II', t: textoDato(d2, ctx) }])),
      pasos, valor: CAT6[cat], txt: x => x, unidad: '',
      // Las incorrectas, en giro desde la siguiente a la correcta: «Ahora tú» toma las tres primeras, y así cada texto falta
      // en una categoría distinta (antes «Ni con los dos…» solo aparecía cuando era la correcta).
      errores: [1, 2, 3, 4].map(i => (cat + i) % 5).map(k => h(`cat-${k}`, CAT6[k], cods[k], sf(k), cortos[k])),
      pide: 'Piden decidir qué datos alcanzan: I solo, II solo, los dos juntos, cada uno o ninguno.', tengo: `I: «${textoDato(d1, ctx)}» II: «${textoDato(d2, ctx)}»`,
      regla: 'Se prueba cada dato por separado; si ninguno alcanza solo, se prueban juntos. Alcanza el que deja una sola respuesta.',
      sentido: cat === 4 ? 'Dos datos no siempre valen por dos: si uno repite al otro, es un dato redundante y no agrega nada.' : 'La decisión no depende de cuántos datos hay, sino de cuántas respuestas quedan posibles.' };
  }
  // Un ejemplo de dos datos con las cinco alternativas de examen, en su orden de siempre: la letra la fija la categoría.
  function ej6(nivel, titulo, c, conAlternativas) {
    const e = { nivel, titulo, enunciado: c.enunciado, datos: c.datos, figura: c.figura, solucion: c.pasos.slice(), respuesta: [F(c.valor)], _caso: c.clave };
    if (!conAlternativas) return e;
    const letra = 'ABCDE'[c.cat];
    e.alternativas = CAT6.slice();
    const otras = [0, 1, 2, 3, 4].filter(k => k !== c.cat);
    const paso = c.pasos.length >= 3 ? 4 : 2; // de 1 a 4 líneas en el resuelto
    for (let i = 0; i < otras.length; i += paso) e.solucion.push({ texto: otras.slice(i, i + paso).flatMap((k, j) => (j ? ['; '] : []).concat([{ negrita: 'ABCDE'[k] }, ` ${c.explica(k)}`])).concat('.') });
    e.respuesta = [{ negrita: letra }, ', ', F(c.valor)];
    return e;
  }
  const DATO6 = (r, ctx, x, y) => r.elegir([{ k: 'suma', n: x + y }, { k: 'lin', n: ctx.px * x + ctx.py * y }, { k: 'dif', n: x - y }, { k: 'mult', n: x / y }, { k: 'val', n: y }, { k: 'dbl', n: 2 * x + 2 * y }]);
  const valido6 = d => Number.isInteger(d.n) && d.n >= (d.k === 'dif' ? 2 : 1) && (d.k !== 'mult' || (d.n >= 2 && d.n <= 4));
  // meta (10 dic): la categoría que se busca, fijada por la semilla, para que la correcta se reparta. En «una», 0 alcanza
  // y 1 no alcanza; en «dos» y «combinada», el índice de CAT6. Sin meta, la más frecuente salía en 6 de cada 10 casos.
  function azar6(r, tipo, cual, meta) {
    const ctx = r.elegir(cual === 'ahora' ? CT6.slice(0, 2) : CT6.slice(2)), y = r.ent(2, 9), x = r() < 0.4 ? y * r.ent(2, 3) : y + r.ent(1, 8);
    const q = r.elegir(tipo === 'combinada' ? ['suma', 'dif', 'x'] : ['x', 'y', 'suma']), d1 = DATO6(r, ctx, x, y), d2 = DATO6(r, ctx, x, y);
    if (!valido6(d1) || !valido6(d2)) return null;
    // «Así se resuelve» no usa un dato que ya dice lo que se pregunta («Hay 3 triciclos» para «¿cuántos triciclos?»; lector, 10 dic).
    const directo = d => (d.k === 'val' && q === 'y') || (d.k === 'suma' && q === 'suma') || (d.k === 'dif' && q === 'dif');
    if (cual === 'resuelve' && tipo === 'dos' && (directo(d1) || directo(d2))) return null;
    if (tipo === 'una') { const u = tUna({ ctx, q, d: d1 }); return u && (meta === undefined || u.cat === meta) ? u : null; }
    if (d1.k === d2.k) return null;
    const c = tDos({ ctx, q, d1, d2 });
    // «dos»: la pregunta es por una cantidad y la respuesta es A, B o C. «combinada»: lo demás (D, E, o una pregunta por la suma o la diferencia).
    if (!c) return null;
    const simple = (q === 'x' || q === 'y') && c.cat <= 2;
    return (tipo === 'dos') === simple && (meta === undefined || c.cat === meta) ? c : null;
  }
  const TIPOS6 = ['una', 'dos', 'combinada'];
  // Reparto de metas por tipo: «una», dos de cada tres alcanzan (la opción «No alcanza: hay más de una respuesta» sale
  // siempre, y así es la correcta 1 de cada 3 veces, no 1 de cada 2); «dos», A, B y C; «combinada», sobre todo D y E.
  const METAS6 = { una: [0, 1, 0], dos: [0, 1, 2], combinada: [3, 4, 3, 4, 3, 4, 0, 1, 2] };
  const meta6 = s => { const m = METAS6[TIPOS6[s % 3]]; return m[Math.floor(s / 3) % m.length]; };
  const J6 = { ctx: CT6[0], I: (x, y) => 3 * x + 2 * y === 16, II: (x, y) => x === y + 2 };
  const J6_I = '3 cuadernos y 2 lapiceros cuestan S/ 16.', J6_II = 'Un cuaderno cuesta S/ 2 más que un lapicero.';
  const tarjJ6 = v => ({ escena: 'tarjetas', soporte: 'cuaderno', pregunta: '¿Cuánto cuesta un cuaderno?',
    infos: [{ n: 'I', t: J6_I, marca: { m: J6.I(v.x, v.y) ? 'si' : 'no', papel: J6.I(v.x, v.y) ? 'factor' : undefined } }, { n: 'II', t: J6_II, marca: { m: J6.II(v.x, v.y) ? 'si' : 'no', papel: J6.II(v.x, v.y) ? 'factor' : undefined } }],
    casos: [{ t: `Caso: cuaderno S/ ${v.x}, lapicero S/ ${v.y}`, papel: 'dato' }] });
  const tarjP6 = corte => ({ escena: 'tarjetas', soporte: 'cuaderno', pregunta: '¿Cuánto cuestan 6 cuadernos y 4 lapiceros?',
    infos: [{ n: 'I', t: J6_I, marca: corte ? { m: 'si', papel: 'seguro', desde: 3 } : undefined }],
    casos: corte ? [{ t: 'Caso: S/ 2 y S/ 5 → total S/ 32', desde: 1 }, { t: 'Caso: S/ 4 y S/ 2 → total S/ 32', desde: 2 }] : ['', ''], nota: corte ? { t: 'Siempre S/ 32: el dato I alcanza', papel: 'seguro', desde: 3 } : '' });
  const suficiencia = {
    id: 'suficiencia',
    titulo: 'Alcanza si la respuesta es única',
    pregunta: '¿Cuándo un dato alcanza para responder una pregunta?',
    temas: ['Suficiencia de datos'],
    pieza: PZ,
    aprendizaje: 'Un dato alcanza si deja una sola respuesta posible, aunque no fije todo; con dos datos, se prueba cada uno solo y después juntos.',
    actividad: 'Probar precios para un cuaderno y un lapicero y ver qué datos cumple cada caso.',
    lee: {
      tarjetas: [
        { titulo: 'La pregunta y sus datos', texto: 'En la librería, Rosa quiere saber cuánto cuesta un cuaderno. Tiene dos datos sueltos, I y II, anotados en tarjetas. Decidir si esos datos alcanzan para responder, sin necesidad de calcular la respuesta, se llama suficiencia de datos.',
          pieza: PZ, dibujo: fig({ escena: 'tarjetas', soporte: 'cuaderno', pregunta: '¿Cuánto cuesta un cuaderno?', infos: [{ n: 'I', t: J6_I }, { n: 'II', t: J6_II }] }) },
        { titulo: 'Probar con casos', texto: 'Un caso es una manera de completar lo que no se sabe: aquí, un precio para el cuaderno y otro para el lapicero. Es un caso compatible con un dato si lo cumple.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los dos precios y mira qué tarjetas se cumplen. Fíjate si una misma tarjeta se cumple con más de un caso.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Los precios son soles enteros. Prueba casos: un precio para el cuaderno y otro para el lapicero.',
      mision: { texto: 'Encuentra el caso que cumple las dos tarjetas a la vez.', logrado: v => J6.I(v.x, v.y) && J6.II(v.x, v.y), bien: ['Con S/ 4 y S/ 2: es el único caso que cumple I y II.'] },
      voz: 'Una marca por cada tarjeta que se cumple.',
      leyenda: [{ s: 'I, II', t: 'los dos datos, cada uno en su tarjeta' }, { s: I('✓'), t: 'lo cumple (turquesa); ✗: no lo cumple' }],
      controles: [
        { id: 'x', etiqueta: 'Cuaderno (S/)', min: 1, max: 8, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'y', etiqueta: 'Lapicero (S/)', min: 1, max: 8, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => fig(tarjJ6(v)),
      lectura: v => { const a = J6.I(v.x, v.y), b = J6.II(v.x, v.y); return [O(`S/ ${v.x} y S/ ${v.y}`), ': ', a && b ? 'cumple I y II' : a ? 'cumple I, pero no II' : b ? 'cumple II, pero no I' : 'no cumple I ni II']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora se pregunta cuánto cuestan en total 6 cuadernos y 4 lapiceros, y solo se tiene el dato I. ¿Alcanza ese dato?',
      datos: ['Dato I: 3 cuadernos y 2 lapiceros cuestan S/ 16.', 'Los precios son soles enteros.'],
      voz: 'Prueba dos casos que cumplan el dato I.',
      opciones: [
        { id: 'cada-precio', texto: 'No: falta el precio de cada útil', error: 'T13', siFuera: 'Es cierto que con el dato I no se sabe cada precio. Pero no se pregunta eso: se pregunta por una compra que es justo el doble de la del dato.' },
        { id: 'falta-ii', texto: 'No: hace falta otro dato más', error: 'T16', siFuera: 'Otro dato serviría para hallar cada precio. Pero la pregunta es por el total, y ese total sale igual en todos los casos que cumplen I.' },
        { id: 'c', texto: 'Sí: S/ 32 con cualquier caso que cumpla I', correcta: true },
        { id: 'un-caso', texto: 'Sí: S/ 32, pero solo si el cuaderno cuesta S/ 4', error: 'T14', siFuera: 'Con S/ 4 y S/ 2 se cumple el dato y la compra cuesta S/ 32. Pero con S/ 2 y S/ 5 también se cumple, y la compra también cuesta S/ 32: no depende de ese caso.' },
      ],
      dibujo: fig(tarjP6(false)),
      revelar: fig(tarjP6(true), { corte: 3 }),
      coincide: 'Coincide: en todos los casos que cumplen I, la compra pedida cuesta lo mismo.',
      noCoincide: 'Revisemos qué responde cada caso que cumple el dato I.',
    },
    mira: {
      haz: ['Prueba un par de precios', 'Prueba otro par', 'Compara las dos compras'],
      pieza: PZ,
      datos: tarjP6(true),
      voz: 'Caso por caso: ¿cambia la respuesta?',
      pasos: [
        { estado: { corte: 0 }, texto: 'La pregunta no pide cada precio: pide cuánto cuesta una compra de 6 cuadernos y 4 lapiceros.' },
        { estado: { corte: 1 }, texto: 'Un caso compatible con I: cuaderno a S/ 2 y lapicero a S/ 5. Con esos precios se calcula la compra pedida.', ecuacion: ['6 × 2 + 4 × 5 = 32'] },
        { estado: { corte: 2 }, texto: 'Otro caso compatible con I: S/ 4 y S/ 2. Los precios cambian, pero la respuesta es la misma.', ecuacion: ['6 × 4 + 4 × 2 = 32'] },
        { estado: { corte: 3 }, texto: 'No es casualidad: la compra pedida es el doble de la compra del dato, así que siempre cuesta el doble. El dato I alcanza.', ecuacion: ['2 × 16 = ', F('32')] },
      ],
    },
    regla: {
      texto: 'Un dato alcanza si con él la pregunta tiene una sola respuesta, aunque otras cantidades queden sin saberse. Si dos casos compatibles dan respuestas distintas, no alcanza. Con dos datos, primero se prueba cada uno por su cuenta, sin mirar el otro; si ninguno alcanza así, se prueban juntos. Un dato redundante repite a otro y no agrega nada.',
      ecuacion: ['el dato alcanza: todos sus casos compatibles dan ', F('una sola respuesta')],
      dibujo: fig({ escena: 'tarjetas', soporte: 'cuaderno', pregunta: '¿Cuánto cuesta un cuaderno?', infos: [{ n: 'I', t: J6_I }, { n: 'II', t: J6_II }], nota: { t: 'Solos no alcanzan; juntos: S/ 4', papel: 'seguro' } }),
      condicion: 'hay al menos un caso que cumple los datos que se prueban.',
      voz: 'No preguntes qué falta: pregunta cuántas respuestas quedan.',
    },
    // En el mundo: el epicentro de un sismo se ubica con las distancias a tres estaciones (USGS; IGP).
    mundo: {
      hecho: 'Un sismo se ubica con tres estaciones',
      parrafos: [
        'Cuando la tierra tiembla, cada estación sísmica puede calcular a qué distancia ocurrió el sismo, pero no en qué dirección. Con una sola estación, el epicentro puede estar en cualquier punto de un círculo trazado a esa distancia.',
        'Cada estación nueva traza su propio círculo, y el epicentro tiene que estar en todos a la vez. Por eso se usan al menos tres estaciones: con tres queda un solo punto, el único en el que se cruzan los tres círculos.',
      ],
      pregunta: {
        texto: 'Dos estaciones ya dieron su distancia al sismo, y sus dos círculos se cortan. ¿Cuántos lugares posibles quedan para el epicentro?',
        opciones: [
          { id: 'c', texto: 'Dos: los cruces de los dos círculos', correcta: true },
          { id: 'si', texto: 'Uno: ya se sabe dónde fue', error: 'T17', siFuera: 'Dos datos para un lugar parecen suficientes. Pero dos círculos que se cortan se cruzan en dos puntos: mientras queden dos respuestas, los datos no alcanzan.' },
          { id: 'cualquiera', texto: 'Todo un círculo, como con una estación', error: 'T13', siFuera: 'Eso pasa con una sola estación. La segunda descarta casi todo ese círculo: solo quedan los puntos donde los dos círculos se cruzan.' },
        ],
        porque: 'Un dato alcanza cuando deja una sola respuesta. Dos distancias dejan dos puntos posibles, y la tercera estación descarta uno de ellos.',
      },
      fuente: 'USGS, «How do seismologists locate an earthquake?»: el epicentro se ubica con las distancias a tres estaciones.',
    },
    ejemplos: null,
    // «Así se resuelve» de dos datos muestra siempre el caso que pide juntarlos: con I o II solo, el dato decía la respuesta
    // tal cual («Hay 3 triciclos»; lector en frío, 10 dic).
    resuelve: { pieza: PZ, generar(s) { const r = azar(s + 900); return resuelveDe(casoNuevo('suficiencia', () => azar6(r, TIPOS6[s % 3], 'resuelve', s % 3 === 1 ? 2 : meta6(s)))); } },
    // Ahora tú (semilla % 3): 0 un solo dato · 1 dos datos, pregunta por una cantidad · 2 dos datos de examen (cada uno
    // alcanza, ninguno alcanza, o la pregunta es por una suma o una diferencia).
    ahoraTu: { pieza: PZ, voz: 'Prueba cada dato solo, con casos.', generar(s) { const r = azar(s); return ahoraDe(casoNuevo('suficiencia', () => azar6(r, TIPOS6[s % 3], 'ahora', meta6(s)))); } },
  };
  // ---------- Ejemplos resueltos de «Alcanza si la respuesta es única» ----------
  // La categoría de cada ejemplo la decide analiza() por fuerza bruta; la prueba de la unidad la rehace aparte. Nivel 3:
  // 11 → A · 12 → B · 13 → C · 14 → D · 15 → E.
  const s6 = (k, n) => ({ k, n });
  const EJ6 = [
    ej6(1, 'Solo el total', tUna({ ctx: CT6[0], q: 'x', d: s6('suma', 9) })),
    ej6(1, 'El total, si preguntan el total', tUna({ ctx: CT6[1], q: 'suma', d: s6('suma', 12) })),
    ej6(1, 'Solo las patas', tUna({ ctx: CT6[1], q: 'x', d: s6('lin', 28) })),
    ej6(1, 'Cuántas más', tUna({ ctx: CT6[3], q: 'dif', d: s6('dif', 4) })),
    ej6(1, 'El doble, sin más', tUna({ ctx: CT6[2], q: 'y', d: s6('mult', 2) })),
    ej6(2, 'Total y diferencia', tDos({ ctx: CT6[0], q: 'x', d1: s6('suma', 11), d2: s6('dif', 3) })),
    ej6(2, 'Patas y cuyes', tDos({ ctx: CT6[1], q: 'x', d1: s6('lin', 36), d2: s6('val', 5) })),
    ej6(2, 'El total, duplicado', tDos({ ctx: CT6[3], q: 'suma', d1: s6('dbl', 20), d2: s6('dif', 2) })),
    ej6(2, 'El total y los triciclos', tDos({ ctx: CT6[3], q: 'y', d1: s6('suma', 10), d2: s6('val', 3) })),
    ej6(2, 'Monedas de la alcancía', tDos({ ctx: CT6[2], q: 'y', d1: s6('suma', 10), d2: s6('lin', 38) })),
    ej6(3, 'Cuántos más, de examen', tDos({ ctx: CT6[0], q: 'dif', d1: s6('dif', 3), d2: s6('suma', 13) }), true),
    ej6(3, 'El total del corral', tDos({ ctx: CT6[1], q: 'suma', d1: s6('mult', 3), d2: s6('suma', 16) }), true),
    ej6(3, 'Bicicletas del taller', tDos({ ctx: CT6[3], q: 'x', d1: s6('suma', 12), d2: s6('lin', 29) }), true),
    ej6(3, 'Dos caminos al total', tDos({ ctx: CT6[2], q: 'suma', d1: s6('suma', 5), d2: s6('lin', 16) }), true),
    ej6(3, 'Dos datos que dicen lo mismo', tDos({ ctx: CT6[1], q: 'x', d1: s6('suma', 12), d2: s6('dbl', 24) }), true),
  ];
  suficiencia.ejemplos = EJ6;
  juntar('suficiencia', EJ6, []);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción.
  const GLOSARIO = [
    { termino: 'tabla de doble entrada', def: 'Cuadro que cruza dos clasificaciones: una va en las filas y la otra, en las columnas.', formas: ['tabla de doble entrada', 'tablas de doble entrada'], simple: 'Un cuadro que se lee por filas y por columnas.',
      ejemplos: ['Productos en las filas y turnos en las columnas.', 'Un horario: días en las columnas y horas en las filas.', 'La lista de precios por tamaño y por sabor.'] },
    { termino: 'encabezado', def: 'Rótulo de una fila o de una columna: dice de qué son los números que lo acompañan.', formas: ['encabezado', 'encabezados'], simple: 'El nombre que lleva cada fila o columna.',
      ejemplos: ['«Tarde» encabeza la columna de las ventas de la tarde.', '«Jugos» encabeza la fila de los jugos.', 'Sin su encabezado, un número suelto no dice nada.'] },
    { termino: 'total general', def: 'Número de la esquina de una tabla: suma todos los totales de fila, o todos los de columna.', formas: ['total general'], simple: 'La suma de todo lo que hay en la tabla.',
      ejemplos: ['Si las filas suman 42 y 55, el total general es 97.', 'Se obtiene igual sumando los totales de columna.', 'Es el número más grande de una tabla de conteos.'] },
    { termino: 'gráfico', def: 'Dibujo que muestra cantidades con barras, sectores o líneas, para compararlas de un vistazo.', formas: ['gráfico', 'gráficos'], simple: 'Un dibujo que muestra números.',
      ejemplos: ['Las barras de una encuesta pegada en el mural.', 'El círculo repartido de los gastos de un mes.', 'La línea que sube y baja con la temperatura del día.'] },
    { termino: 'eje vertical', def: 'En un gráfico de barras, la línea con números de la izquierda: ahí se lee el valor de cada barra.', formas: ['eje vertical'], simple: 'La línea con números, a la izquierda.',
      ejemplos: ['Un eje vertical que va de 0 a 60, de 20 en 20.', 'Si empieza en 40, lleva un corte que lo avisa.', 'El techo de la barra se compara con sus marcas.'] },
    { termino: 'escala', def: 'Los números del eje y la distancia entre ellos: dicen cuánto vale cada altura del gráfico.', formas: ['escala', 'escalas'], simple: 'Cuánto vale cada marca del eje.',
      ejemplos: ['Una escala de 10 en 10: 40, 50, 60, 70.', 'A media altura entre 40 y 50, la escala dice 45.', 'Dos gráficos con distinta escala no se comparan a ojo.'] },
    { termino: 'gráfico de sectores', def: 'Círculo repartido en porciones: el círculo entero es el total y cada porción, una parte.', formas: ['gráfico de sectores', 'gráficos de sectores'], simple: 'Un círculo cortado como una torta.',
      ejemplos: ['Un sector de 180° es la mitad del total.', 'Un sector de 90° es la cuarta parte.', 'Todos sus ángulos suman 360°.'] },
    { termino: 'porcentaje', simbolo: '%', def: 'Cuántos de cada 100: una manera de decir qué parte de un total es algo.', formas: ['porcentaje', 'porcentajes'], simple: 'Cuántos de cada 100.',
      ejemplos: ['El 25 % de 80 alumnos son 20 alumnos.', 'El 100 % es todo; el 50 %, la mitad.', '12 de 48 es el 25 %.'] },
    { termino: 'base del porcentaje', def: 'El total del que se toma la parte: aquello de lo que el porcentaje es porcentaje.', formas: ['base del porcentaje', 'base de cada porcentaje'], simple: 'El total al que se refiere el porcentaje.',
      ejemplos: ['En «el 25 % de 80 alumnos», la base es 80.', 'Un mismo 10 % vale 5 si la base es 50 y 20 si es 200.', 'En un aumento, la base es la cantidad de antes.'] },
    { termino: 'aumento porcentual', def: 'Lo que crece una cantidad, dicho como porcentaje de su valor de antes.', formas: ['aumento porcentual', 'aumentos porcentuales'], simple: 'Cuánto creció, comparado con lo de antes.',
      ejemplos: ['De 200 a 250 hay un aumento porcentual de 25 %.', 'De 50 a 80 crece 30, que es el 60 % de 50.', 'Crecer 50 unidades no siempre es crecer lo mismo en porcentaje.'] },
    { termino: 'tabla de posiciones', def: 'Cuadro de un torneo: partidos jugados, ganados, empatados y perdidos de cada equipo, y sus puntos.', formas: ['tabla de posiciones'], simple: 'El cuadro que dice cómo va cada equipo.',
      ejemplos: ['PJ 3, PG 2, PE 1, PP 0: 7 puntos.', 'El equipo con más puntos va primero.', 'PJ siempre es la suma de PG, PE y PP.'] },
    { termino: 'todos contra todos', def: 'Torneo en que cada equipo juega contra cada uno de los demás.', formas: ['todos contra todos'], simple: 'Cada equipo juega con cada uno de los otros.',
      ejemplos: ['Con 3 equipos hay 3 partidos.', 'Con 5 equipos, cada uno juega 4 partidos.', 'Nadie queda eliminado antes de terminar.'] },
    { termino: 'ida y vuelta', def: 'Torneo en que cada pareja de equipos juega dos veces, una en la cancha de cada uno.', formas: ['ida y vuelta'], simple: 'Cada par de equipos juega dos veces.',
      ejemplos: ['A una vuelta, 3 equipos juegan 3 partidos; de ida y vuelta, 6.', 'Cada equipo es local una vez contra cada rival.', 'Los partidos son el doble que a una vuelta.'] },
    { termino: 'empate', def: 'Partido que termina con los mismos goles para los dos equipos: cada uno recibe 1 punto.', formas: ['empate', 'empates', 'empatados', 'empatado', 'empataron', 'empató'], simple: 'Un partido que nadie gana.',
      ejemplos: ['Un partido que termina 2 a 2.', 'Un 0 a 0 también lo es.', 'Reparte 1 punto a cada equipo, y no 3 al ganador.'] },
    { termino: 'goles a favor', simbolo: 'GF', def: 'Los goles que un equipo anotó, sumados todos sus partidos.', formas: ['goles a favor', 'gol a favor'], simple: 'Los goles que el equipo metió.',
      ejemplos: ['Ganar 2 a 0 y perder 1 a 3 da 3 goles a favor.', 'Un equipo que no anotó tiene 0.', 'En la pizarra van en la columna GF.'] },
    { termino: 'goles en contra', simbolo: 'GC', def: 'Los goles que un equipo recibió, sumados todos sus partidos.', formas: ['goles en contra', 'gol en contra'], simple: 'Los goles que le metieron al equipo.',
      ejemplos: ['Ganar 2 a 0 y perder 1 a 3 da 3 goles en contra.', 'Un arco invicto tiene 0.', 'En la pizarra van en la columna GC.'] },
    { termino: 'marcador', def: 'Los goles de cada equipo en un partido, uno junto al otro.', formas: ['marcador', 'marcadores'], simple: 'Cómo quedó el partido.',
      ejemplos: ['«Pumas 3 – Zorros 0».', 'Un 2 a 2 es un marcador igualado.', 'El primer número es del equipo que se nombra primero.'] },
    { termino: 'suficiencia de datos', def: 'Tipo de pregunta que no pide la respuesta, sino decidir si lo que se sabe alcanza para hallarla.', formas: ['suficiencia de datos'], simple: 'Decidir si lo que sé alcanza.',
      ejemplos: ['¿Alcanza saber el total para saber cada parte?', 'Se responde «alcanza» o «no alcanza», no un número.', 'En los exámenes trae dos datos, I y II.'] },
    { termino: 'caso compatible', def: 'Una manera de completar lo desconocido que cumple todo lo que el dato dice.', formas: ['caso compatible', 'casos compatibles', 'compatible con'], simple: 'Un ejemplo que cumple el dato.',
      ejemplos: ['Si dos números suman 10, «3 y 7» es uno.', '«4 y 6» es otro para el mismo dato.', '«5 y 8» no lo es: suman 13.'] },
    { termino: 'dato redundante', def: 'Dato que repite con otras palabras lo que otro dato ya decía: no descarta ningún caso nuevo.', formas: ['dato redundante', 'datos redundantes', 'redundante'], simple: 'Un dato que no dice nada nuevo.',
      ejemplos: ['«Suman 10» y «el doble de su suma es 20».', '«Tiene 3 más» y «el otro tiene 3 menos».', 'Dos datos así valen por uno solo.'] },
  ];
  // ---------- Laboratorio ----------
  // Mesa 3D «Gráficos con volumen» (Mesa 8, 22 dic 2026): el motor es nucleo/graficos3d.js. El gráfico engaña por la
  // perspectiva o por crecer en tres medidas; el dato siempre está rotulado. «Lugar» mueve la figura y no cambia ningún
  // número. No usa ejes cortados, porque eso lo pregunta la Predice de la idea 2.
  const G3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/graficos3d.js') : self.Graficos3D);
  const gra3 = v => G3().escena(v);
  const unas = x => `${Math.abs(Math.round(x * 100) / 100 - x) > 1e-9 ? 'unas ' : ''}${G3().f(x)}`;
  const vez = x => (x === 1 ? 'vez' : 'veces');
  const mesaGraficos3d = {
    id: 'graficos-3d', titulo: 'Gráficos con volumen', pieza: 'rm-grafico-3d',
    consigna: 'Mueve tu dato y gira la figura. Lo lejano se ve más chico: cuenta las piezas, no el tamaño.',
    controles: [
      { id: 'caso', etiqueta: 'Gráfico', opciones: [{ valor: 'pilas', texto: 'Pilas' }, { valor: 'torta', texto: 'Torta' }, { valor: 'cajas', texto: 'Cajas' }, { valor: 'tabla', texto: 'Tabla' }], inicio: 'pilas' },
      { id: 'u', etiqueta: 'Tu dato', color: 'c-o', min: 1, max: 8, paso: 1, inicio: 7, decimales: 0 },   // con 7 ningún reto se cumple solo al cambiar de gráfico
      { id: 'p', etiqueta: 'Lugar', opciones: [{ valor: 'cerca', texto: 'Cerca' }, { valor: 'medio', texto: 'Al medio' }, { valor: 'lejos', texto: 'Lejos' }], inicio: 'lejos' },
    ],
    dibujo: v => ({ datos: gra3(v).datos, estado: {} }),
    lectura: v => {
      const e = gra3(v);
      if (e.caso === 'pilas') return ['Tu pila tiene ', O(`${v.u} kg`), '; la de A, 3 kg'];
      if (e.caso === 'torta') return ['Tu sabor: ', O(`${v.u}`), ' de ', I('24'), ' alumnos, ', CH(`${G3().f(e.grados)}°`), '. Fresa: 6'];
      // El volumen es otra cantidad: va sin el color del dato. Por debajo del dato de antes, en fracción (0,02 mentiría: es 1/64).
      if (e.caso === 'cajas' && e.veces < 1) return ['Dato: ', O(e.fraccion.join('/')), ' del de antes. Volumen: ', e.fraccionCaja.join('/'), ' del de antes'];
      if (e.caso === 'cajas') return ['Dato: ', O(`${unas(e.veces)} ${vez(e.veces)}`), ' el de antes. Volumen: ', `${unas(e.vecesCaja)} ${vez(e.vecesCaja)}`];
      return ['Mañana: ', I(`${e.porTurno[0]}`), '. Tarde: ', I(`${e.porTurno[1]}`), '. Total general: ', I(`${e.total}`)];
    },
    invitaciones: [
      { texto: 'En las pilas, deja la tuya lejos y con los mismos kilos que la de A.',
        logrado: v => v.caso === 'pilas' && v.p === 'lejos' && v.u === 3,
        bien: 'Las dos tienen 3 paquetes. En la vista inicial la tuya, lejana, se ve más baja.',
        pista: 'La pila de A tiene 3 paquetes de 1 kg. Míralas después de costado.' },
      { texto: 'En la torta, pon tu tajada cerca e iguala su valor al de fresa.',
        logrado: v => v.caso === 'torta' && v.p === 'cerca' && v.u === G3().FRESA,
        bien: 'Las dos son de 6 alumnos. De costado, la tuya parece mayor; desde arriba, no.',
        pista: 'Cuenta las bolitas de crema de la tajada de fresa: hay una por alumno.' },
      { texto: 'En las cajas, haz que tu dato sea el doble del de antes.',
        logrado: v => v.caso === 'cajas' && v.u === 2 * G3().ANTES,
        bien: 'El dato se duplicó, pero en la caja nueva caben 8 de las antiguas.',
        pista: 'Antes eran S/ 4 mil. Las líneas oscuras de la caja nueva marcan cada 4 cm.' },
      { texto: 'En la tabla, haz que la mañana y la tarde tengan el mismo total.',
        logrado: v => { const e = gra3(v); return e.caso === 'tabla' && e.porTurno[0] === e.porTurno[1]; },
        bien: 'Cada turno suma 12: la mañana 4 + 5 + 3 y la tarde 5 + 4 + 3.',
        pista: 'Las columnas turquesa de la fila «Total» son los totales de cada turno.' },
      // Los dos tienen que estar guardados, y el de ahora es uno de ellos: no basta guardar uno y mover el lugar.
      { texto: 'Guarda dos casos del mismo gráfico con el mismo dato: uno cerca y otro lejos.',
        logrado: (v, gs) => { const hay = p => gs.some(g => g.caso === v.caso && g.u === v.u && g.p === p); return v.p !== 'medio' && hay('cerca') && hay('lejos'); },
        bien: 'El dato no cambió: solo cambió el tamaño con que lo ves.',
        pista: 'Guarda un caso, cambia solo el lugar y guarda el otro.' },
    ],
  };

  const IDEAS = [dobleEntrada, barrasYSectores, porcentajeYBase, partidosYPuntos, tablaDeGoles, suficiencia];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.tablas-graficos-y-suficiencia',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-datos.js', '/nucleo/graficos3d.js', '/nucleo/kit/piezas/rm-grafico-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-fichero.js', '/app/sala/holo-aniversario.js', '/contenido/escenas/razonamiento-matematico/tablas-graficos-y-suficiencia.js'],
    // Tabla de letras (molde §0.4): cada letra o sigla con un solo significado en la unidad.
    letras: {
      n: 'el número de equipos de un torneo',
      I: 'el primero de los dos datos de una pregunta de suficiencia',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'En 1786, el escocés William Playfair publicó un atlas sin mapas: en vez de listas de números, dibujó líneas y barras para mostrar el comercio de su país. En 1801 dibujó además el primer gráfico de sectores. Desde entonces, un dibujo puede decir de un vistazo lo que antes pedía una página de cifras.',
      pregunta: '¿Qué deja ver un gráfico que una lista de números esconde?',
      fuente: { titulo: 'William Playfair · Encyclopaedia Britannica', url: 'https://www.britannica.com/biography/William-Playfair' },
    },
    laboratorio: [mesaGraficos3d],
    // A qué idea pertenece cada mesa del laboratorio.
    laboratorioIdeas: { 'graficos-3d': ['barras-y-sectores', 'doble-entrada'] },
    ideas: IDEAS,
  };
});
