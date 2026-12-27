/*
 * Teoría de «Estadística descriptiva» (aritmetica.estadistica). Molde: docs/teoria.md y docs/molde-unidad.md. Tanda B1
 * (22 dic 2026), rehecha contra el contrato «se entiende sin profesor». Propuesta: docs/tanda-b1/propuesta-aritmetica.md.
 * Seis ideas (conservan su id), con un hilo: qué resumen elegir y qué se pierde al reducir muchos datos a un número.
 *   1. tabla-frecuencias (los papelitos de una encuesta) · 2. graficos (cómo llegan al colegio) · 3. centrales (las cajas
 *   de mandarina de cada día) · 4. ponderada (las notas y sus créditos) · 5. cuartiles (la fila de alumnos) ·
 *   6. dispersion (dos paraderos con la misma espera media).
 * Avance: las seis Predice son otras (REHECHAS_E6 en nucleo/avance.js, marca prediccionED).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * CONVENIOS (se dicen al alumno en la regla, en «Vale si» y en los Datos de cada ejercicio):
 *   Cuartiles: Q_k está en el lugar k(n + 1)/4 de los datos ordenados; si el lugar cae entre dos datos, se avanza entre
 *     ellos la parte decimal (interpolación lineal). Percentiles: lo mismo con k(n + 1)/100.
 *   Varianza: poblacional (σ², divide entre N) salvo que el problema diga «muestra» (s², divide entre n − 1).
 *   Intervalos de un histograma: incluyen el límite de la izquierda y no el de la derecha.
 *
 * Colores (molde §5b; un color por magnitud):
 *   o naranja ... los datos x (y las rapideces, los lados, las notas)
 *   i turquesa .. cuántas veces o cuánto cuenta: f, h, F, w; y las distancias a la media con lo que sale de ellas: σ², s², σ, CV
 *   f violeta ... la media x̄ (simple, ponderada, G, H) y el ángulo de un sector
 *   h carmín .... la mediana Me, los cuartiles, los percentiles y sus lugares
 *   tinta ....... n, N, la moda y las cuentas. Sin verde.
 * Errores: AR14 y AR15 de docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md; los AT-* son hipótesis de la unidad.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: organizar datos, elegir el resumen que corresponde y saber qué se pierde al reducirlos a un número.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: arma una tabla, lee gráficos y halla media, mediana, cuartiles, varianza y CV.
 *   Orden de atención: 1.º el objeto (papelitos, cajas, fila) · 2.º la lectura · 3.º la misión.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué no basta con sacar el promedio?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-datos';
  const fm = (v, d = 2) => { const t = Kit.formatear(v, d); return Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t; };
  const exacto = (v, d = 2) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7;
  const entero = v => exacto(v, 0);
  // «=» si el valor sale exacto con dos decimales; «≈» si se redondea.
  const ig = (v, d = 2) => (exacto(v, d) ? ' = ' : ' ≈ ');
  const SEP = '   ·   ';
  const O = t => ({ v: 'c-o', t: String(t) });   // datos
  const I = t => ({ v: 'c-i', t: String(t) });   // veces, pesos, distancias y dispersión
  const V = t => ({ v: 'c-f', t: String(t) });   // media, ángulo
  const H = t => ({ v: 'c-h', t: String(t) });   // mediana, cuartiles, percentiles
  const fr = (p, q) => ({ frac: [p, q] });
  const sub = (b, i) => ({ sub: [b, i] });
  const x = O('x'), xb = V('x̄'), Me = H('Me');
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const media = xs => suma(xs) / xs.length;
  const ordenar = xs => xs.slice().sort((a, b) => a - b);
  const mediana = xs => { const o = ordenar(xs), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
  // Valor en un lugar de la lista ordenada (contando desde 1), avanzando la parte decimal entre vecinos.
  const enLugar = (o, l) => { const i = Math.floor(l + 1e-9); if (i < 1) return o[0]; if (i >= o.length) return o[o.length - 1]; return o[i - 1] + (l - i) * (o[i] - o[i - 1]); };
  const cuartil = (xs, k) => enLugar(ordenar(xs), k * (xs.length + 1) / 4);
  const varianza = (xs, muestral) => { const m = media(xs); return suma(xs.map(v => (v - m) ** 2)) / (xs.length - (muestral ? 1 : 0)); };
  const veces = xs => { const c = new Map(); xs.forEach(v => c.set(v, (c.get(v) || 0) + 1)); return c; };
  const mezclar = (r, xs) => { const a = xs.slice(); for (let j = a.length - 1; j > 0; j--) { const t = Math.floor(r() * (j + 1)); [a[j], a[t]] = [a[t], a[j]]; } return a; };

  // Un ejemplo: con alternativas (nivel 3), la última línea del resuelto nombra cada incorrecta por su letra.
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1 || new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas`);
      z.alternativas = o.alternativas;
      z._errores = o.errores;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat([{ texto: negritas(o.explica) }]);
      z.respuesta = [{ negrita: 'ABCDE'[o.alternativas.indexOf(o.correcta)] }, ', '].concat(o.respuesta);
    }
    return z;
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (!(Math.abs(a - b) < 1e-9)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  // Opciones: la correcta y los errores que dan un valor distinto y posible (el 1 se salta: «1 alumnos»); _v guarda el valor para la prueba.
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }];
    for (const z of distractores) {
      if (!Number.isFinite(z.valor) || z.valor < 1e-9 || z.valor === 1 || vistos.has(fmt(z.valor)) || ops.length >= 4) continue;
      if (Math.abs(z.valor - correcta) < 0.02 * Math.abs(correcta)) continue;
      vistos.add(fmt(z.valor)); ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor });
    }
    return ops;
  }
  // Repite el sorteo hasta tener un caso válido con cuatro opciones.
  function conOpciones(caso, ops) {
    for (let i = 0; i < 2000; i++) { const c = caso(); if (!c) continue; const o = ops(c); if (o.length >= 4) return { c, ops: o }; }
    throw new Error('sin caso con cuatro opciones');
  }
  const hasta = caso => { for (let i = 0; i < 2000; i++) { const c = caso(); if (c) return c; } throw new Error('sin caso'); };
  const e1 = (texto, ecuacion) => (ecuacion ? { texto, ecuacion } : { texto });
  // Los pasos de «Así se resuelve», siempre en el mismo orden.
  const pasos = (pide, datos, regla, cuentas, sentido) => [['pide', pide], ['datos', datos], ['regla', regla], ['cuentas', cuentas], ['sentido', sentido]].map(([tipo, p]) => Object.assign({ tipo }, typeof p === 'string' || Array.isArray(p) ? { texto: p } : p));
  const D_MEDIA = 'media = suma de los datos ÷ cuántos son';

  // ====================================================================================================================
  // ---------- Idea 1: de los papelitos a la tabla ----------
  // Objeto: los papelitos de una encuesta. Cambia: cuántos dicen 2. · Permanece: los otros 15. · Progresa: f → h.
  // Se reserva: contar «a lo más» (Predice, con otra encuesta). · Debe verse: cada papelito cae en una sola pila.
  const D_H = 'h = f ÷ n (f: cuántas veces sale el valor; n: cuántos datos hay)';
  const D_AC = '«A lo más k»: k o menos. «Al menos k»: k o más. «Más de k» no incluye k.';
  const D_FAC = 'F de un valor: su frecuencia más las de todos los valores anteriores';
  const D_TIPOS = 'Cualitativa: se responde con una palabra. Cuantitativa: con un número; discreta si se cuenta, continua si se mide.';
  const tablaFig = (nombre, fs, o = {}) => {
    const n = suma(fs); let ac = 0;
    const cols = [{ t: nombre, color: 'o' }], filas = fs.map((v, k) => { ac += v; const fila = [{ t: String((o.x0 || 0) + k), color: 'o' }];
      if (!o.soloF) fila.push({ t: o.falta === k ? '?' : fm(v), color: 'i' }); if (o.h) fila.push({ t: fm(v / n), color: 'i', paso: o.pasoH || 0 }); if (o.F || o.soloF) fila.push({ t: fm(ac), color: 'i', paso: o.pasoF || 0, resalta: o.resalta === k }); return fila; });
    if (!o.soloF) cols.push({ t: 'f', color: 'i' }); if (o.h) cols.push({ t: 'h', color: 'i' }); if (o.F || o.soloF) cols.push({ t: 'F', color: 'i' });
    return { pieza: 'arit-tabla', datos: { columnas: cols, filas, cabeza: true, filasMax: fs.length }, estado: o.estado || {} };
  };
  const pap = (fs, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'papelitos', modo: 'pilas', grupos: fs.map((n, k) => ({ t: String(k), n, marca: (o.marca || []).includes(k) })) }, o.xnombre ? { xnombre: o.xnombre } : {}, o.alto ? { alto: o.alto } : {}), estado: {} });
  // Encuestas de valores contados: quien (los que responden), que (lo que se pregunta) y una(k), la frase del valor.
  const ENC = {
    libros: { col: 'libros', quien: n => `${n} alumnos`, que: 'cuántos libros leyeron este año', hacen: k => `leyeron ${k}`, uno: 'alumnos' },
    cuartos: { col: 'cuartos', quien: n => `${n} familias`, que: 'cuántos cuartos tiene su casa, sin contar la cocina ni el baño', hacen: k => `respondieron ${k}`, uno: 'familias' },
    viajes: { col: 'viajes', quien: n => `${n} vecinos`, que: 'cuántas veces viajaron a otra ciudad este año', hacen: k => `respondieron ${k}`, uno: 'vecinos' },
    goles: { col: 'goles', quien: n => `${n} partidos de un campeonato escolar`, que: 'cuántos goles hubo en cada uno', hacen: k => `tuvieron ${k} ${/(^| )1$/.test(k) ? "gol" : "goles"}`, uno: 'partidos', revisa: true },
    posta: { col: 'visitas', quien: n => `${n} pacientes de una posta`, que: 'cuántas veces fueron este mes', hacen: k => `respondieron ${k}`, uno: 'pacientes' },
  };
  const abre = (cx, n) => (cx.revisa ? `Se revisaron ${cx.quien(n)} y se anotó ${cx.que}.` : `Se preguntó a ${cx.quien(n)} ${cx.que}.`);
  const PIDE = {
    'a lo más': (fs, k) => suma(fs.slice(0, k + 1)), 'menos de': (fs, k) => suma(fs.slice(0, k)),
    'al menos': (fs, k) => suma(fs.slice(k)), 'más de': (fs, k) => suma(fs.slice(k + 1)),
  };
  const INCLUYE = { 'a lo más': k => `el ${k} y los menores`, 'menos de': k => `solo los menores que ${k}`, 'al menos': k => `el ${k} y los mayores`, 'más de': k => `solo los mayores que ${k}` };
  const frecs = r => [r.ent(2, 6), r.ent(4, 9), r.ent(3, 9), r.ent(2, 7), r.ent(2, 5)];
  function casoAcum(r, ids) { const cx = ENC[r.de(ids)], fs = frecs(r), k = r.ent(1, 3), cmp = r.de(['a lo más', 'al menos', 'más de']); return { cx, fs, n: suma(fs), k, cmp, r: PIDE[cmp](fs, k) }; }
  function casoRel(r, ids) { const cx = ENC[r.de(ids)], fs = frecs(r), n = suma(fs), k = r.ent(0, 4); return [20, 25].includes(n) && fs[k] >= 2 ? { cx, fs, n, k, p: 100 * fs[k] / n } : null; }
  function casoResta(r, ids) { const cx = ENC[r.de(ids)], fs = frecs(r), k = r.ent(1, 3), Fs = fs.map((_, i) => suma(fs.slice(0, i + 1))); return { cx, fs, Fs, n: suma(fs), k }; }
  const VARS = {
    ahora: [['el color de su mochila', 0], ['la masa de su mochila, en kilogramos', 2], ['cuántas mascotas tiene', 1], ['el curso que más le gusta', 0], ['el tiempo que tarda en llegar, en minutos', 2], ['cuántos hermanos tiene', 1]],
    resuelve: [['el distrito donde vive', 0], ['su estatura, en centímetros', 2], ['cuántos cuadernos lleva', 1], ['el deporte que practica', 0]],
  };
  const TIPOS_V = ['Cualitativa', 'Cuantitativa discreta', 'Cuantitativa continua'];
  const PORQUE_V = ['La respuesta es una palabra, no una cantidad: es una cualidad.', 'La respuesta es un número que se cuenta de uno en uno: no puede salir 2,5.', 'La respuesta es un número que se mide con un instrumento: entre dos valores siempre cabe otro.'];
  const MUESTRAS = [
    ['Un distrito tiene 4200 viviendas. Se visitan 150 y se anota cuántas personas viven en cada una.', 'Las 150 viviendas visitadas', 'Las 4200 viviendas del distrito', 'Cuántas personas viven en cada vivienda'],
    ['Una fábrica hizo 8000 focos este mes. Se prueban 200 y se anota cuántas horas dura cada uno.', 'Los 200 focos que se prueban', 'Los 8000 focos del mes', 'Cuántas horas dura cada foco'],
    ['Un colegio tiene 900 alumnos. Se mide la estatura de 60 de ellos.', 'Los 60 alumnos medidos', 'Los 900 alumnos del colegio', 'La estatura de cada alumno'],
  ];
  const datosJ = v => [3, 6, v.f2, 4, 2];

  comprobar('ejemplos de la idea 1', [[4 + 7 + 6 + 3, 20], [8 / 40, 0.2], [0.35 * 100, 35], [5 + 9, 14], [40 - 8 - 7 - 5, 20], [20 / 40, 0.5], [27 - 15, 12], [9 + 5, 14], [45 / 60 * 100, 75], [80 * 0.15, 12],
    [(40 - 4) / 6, 6], [3 * 6, 18], [60 * (1 - 0.1 - 0.25 - 0.3), 21], [(35 - 14) / 40 * 100, 52.5], [28 / 0.35, 80], [10 / 25, 0.4]]);
  const EJ1 = [
    ejemplo({ nivel: 1, titulo: 'Cuántos partidos son', enunciado: 'En un campeonato se anotaron los goles de cada partido. Hubo 4 partidos sin goles, 7 con 1 gol, 6 con 2 goles y 3 con 3 goles. ¿Cuántos partidos se jugaron?',
      datos: ['Cada partido está en una sola fila de la tabla.'], figura: tablaFig('goles', [4, 7, 6, 3]),
      solucion: [e1('El total de datos es la suma de la columna f, porque cada partido se contó una sola vez.', ['n = 4 + 7 + 6 + 3 = 20'])], respuesta: ['20 partidos'] }),
    ejemplo({ nivel: 1, titulo: 'La parte que prefiere maracuyá', enunciado: 'De 40 clientes de una juguería, 8 pidieron maracuyá. ¿Cuál es la frecuencia relativa de maracuyá?', datos: [D_H],
      solucion: [e1('La frecuencia relativa dice qué parte del total es: se divide entre todos los clientes.', [I('h'), ' = 8 ÷ 40 = ', I('0,2')])], respuesta: [I('h = 0,2')] }),
    ejemplo({ nivel: 1, titulo: 'De parte a porcentaje', enunciado: 'En una tabla, la frecuencia relativa de «llega a pie» es 0,35. ¿Qué porcentaje de los alumnos llega a pie?', datos: ['porcentaje = h × 100'],
      solucion: [e1('El porcentaje dice la misma parte, pero contada de cada 100: por eso se multiplica por 100.', ['0,35 × 100 = ', I('35 %')])], respuesta: [I('35 %')] }),
    ejemplo({ nivel: 1, titulo: 'Se cuenta o se mide', enunciado: 'En una posta se anota la temperatura de cada paciente, en grados. ¿Qué tipo de variable es?', datos: [D_TIPOS],
      solucion: [e1('La temperatura es un número, así que la variable es cuantitativa. Se mide con un termómetro y puede valer 36,8: entre 36 y 37 caben más valores.')], respuesta: ['Cuantitativa continua'] }),
    ejemplo({ nivel: 1, titulo: 'Uno o ninguno', enunciado: 'En una encuesta, 5 familias no tienen bicicleta, 9 tienen una y 4 tienen dos. ¿Cuántas familias tienen a lo más una bicicleta?', datos: [D_AC], figura: tablaFig('bicicletas', [5, 9, 4]),
      solucion: [e1('«A lo más una» incluye a las que tienen una y también a las que no tienen ninguna.', [I('F'), ' = 5 + 9 = ', I('14')])], respuesta: [I('14 familias')] }),
    ejemplo({ nivel: 2, titulo: 'La fila borrada', enunciado: 'A 40 alumnos se les preguntó cuántas horas estudian al día. Respondieron 0 horas, 8 alumnos; 2 horas, 7 alumnos, y 3 horas, 5 alumnos. La fila de 1 hora se borró. ¿Qué frecuencia relativa tenía?', datos: [D_H], figura: tablaFig('horas', [8, 20, 7, 5], { falta: 1 }),
      solucion: [e1('Las frecuencias suman 40. La que falta es lo que queda al quitar las otras.', ['40 − 8 − 7 − 5 = 20']), e1('Esa cantidad, entre el total, es su frecuencia relativa.', [I('h'), ' = 20 ÷ 40 = ', I('0,5')])], respuesta: [I('h = 0,5')] }),
    ejemplo({ nivel: 2, titulo: 'De acumulada a simple', enunciado: 'En una encuesta sobre cuántas tazas de café toman al día, las frecuencias acumuladas de 0, 1, 2 y 3 tazas son 6, 15, 27 y 30. ¿Cuántas personas toman exactamente 2 tazas?', datos: [D_FAC], figura: tablaFig('tazas', [6, 9, 12, 3], { soloF: true }),
      solucion: [e1('Hasta 2 tazas hay 27 personas; hasta 1 taza, 15. La diferencia son las que toman justo 2.', [I('f'), ' = 27 − 15 = ', I('12')])], respuesta: [I('12 personas')] }),
    ejemplo({ nivel: 2, titulo: 'Dos o más', enunciado: 'En 25 viviendas se contaron los focos encendidos: 3 tenían 0; 8 tenían 1; 9 tenían 2, y 5 tenían 3. ¿Cuántas viviendas tenían al menos 2 focos encendidos?', datos: [D_AC], figura: tablaFig('focos', [3, 8, 9, 5]),
      solucion: [e1('«Al menos 2» son 2 o más: se suman las filas de 2 y de 3.', ['9 + 5 = ', I('14')]), e1('Comprueba por el otro lado: con menos de 2 hay 3 + 8, que son 11, y 25 menos 11 también es 14.')], respuesta: [I('14 viviendas')] }),
    ejemplo({ nivel: 2, titulo: 'La base es la muestra', enunciado: 'En un distrito de 900 viviendas se visitaron 60, y 45 de ellas tienen biohuerto. ¿Qué porcentaje de la muestra tiene biohuerto?', datos: [D_H, 'porcentaje = h × 100'],
      solucion: [e1('La muestra son las 60 viviendas visitadas. De las otras 840 no se sabe nada, así que no entran en la división.', [I('h'), ' = 45 ÷ 60 = 0,75']), e1('En porcentaje:', ['0,75 × 100 = ', I('75 %')])], respuesta: [I('75 %'), ' de la muestra'] }),
    ejemplo({ nivel: 2, titulo: 'De la parte a la cantidad', enunciado: 'En una encuesta a 80 pasajeros, la frecuencia relativa de «viaja sentado en el pasillo» es 0,15. ¿Cuántos pasajeros viajan en el pasillo?', datos: [D_H],
      solucion: [e1('Si h sale de dividir f entre n, f sale de multiplicar h por n.', [I('f'), ' = 0,15 × 80 = ', I('12')])], respuesta: [I('12 pasajeros')] }),
    // Nivel 3. Letras: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Frecuencias con una incógnita', enunciado: 'Se preguntó en 40 hogares cuántos hijos tienen. Con 0 hijos hay k hogares; con 1 hijo, 2k; con 2 hijos, 3k, y con 3 hijos, 4 hogares. ¿Cuántos hogares tienen a lo más 1 hijo?', datos: ['Las frecuencias suman 40.', D_AC, 'k es un número que no se conoce.'],
      alternativas: ['6', '12', '18', '36', '22'], correcta: '18', errores: { 6: 6, 12: 12, 36: 6 + 12 + 18, 22: 40 - 18 },
      solucion: [e1('Las cuatro frecuencias suman 40. Se junta lo que tiene k:', ['k + 2k + 3k + 4 = 40', SEP, '6k = 36', SEP, 'k = 6']), e1('A lo más 1 hijo: los hogares con 0 y con 1.', ['6 + 12 = ', I('18')])],
      explica: '**A** da solo los que tienen 0 hijos, 6; **B** da solo los de 1 hijo, 12; **D** suma también los de 2 hijos: 36, y **E** da los que tienen más de 1: 40 − 18 = 22.', respuesta: [I('18 hogares')] }),
    ejemplo({ nivel: 3, titulo: 'La relativa que falta', enunciado: 'En una encuesta a 60 turistas, las frecuencias relativas de las ciudades que más les gustaron son 0,10 para Puno, 0,25 para Arequipa y 0,30 para Lima. Los demás prefirieron Cusco. ¿Cuántos turistas prefirieron Cusco?', datos: ['Las frecuencias relativas suman 1.', D_H],
      alternativas: ['21', '15', '18', '35', '39'], correcta: '21', errores: { 15: 0.25 * 60, 18: 0.3 * 60, 35: 35, 39: 60 - 21 },
      solucion: [e1('La parte de Cusco completa el total, que es 1.', ['1 − 0,10 − 0,25 − 0,30 = 0,35']), e1('Esa parte de los 60 turistas:', ['0,35 × 60 = ', I('21')])],
      explica: '**B** da los de Arequipa, 15; **C** da los de Lima, 18; **D** lee 0,35 como 35 turistas, que sería verdad con 100 encuestados, y **E** da los que no prefirieron Cusco, 39.', respuesta: [I('21 turistas')] }),
    ejemplo({ nivel: 3, titulo: 'Entre dos valores', enunciado: 'Se preguntó a 40 alumnos cuántos cursos llevan en la tarde. La tabla da las frecuencias acumuladas. ¿Qué porcentaje lleva más de 1 curso, pero a lo más 3?', datos: [D_FAC, D_H], figura: tablaFig('cursos', [5, 9, 12, 9, 5], { soloF: true }),
      alternativas: ['35 %', '21 %', '87,5 %', '65 %', '52,5 %'], correcta: '52,5 %', errores: { '35 %': 14 / 40 * 100, '21 %': 21, '87,5 %': 35 / 40 * 100, '65 %': 26 / 40 * 100 },
      solucion: [e1('Hasta 3 cursos hay 35 alumnos. Se quitan los que llevan 0 o 1, que son 14.', ['35 − 14 = 21']), e1('Se compara con los 40 alumnos:', ['21 ÷ 40 × 100 = ', I('52,5 %')])],
      explica: '**A** da los que llevan a lo más 1: 14 de 40; **B** escribe los 21 alumnos como si fueran el porcentaje; **C** no quita los de 0 y 1: 35 de 40, y **D** acumula solo hasta 2: 26 de 40.', respuesta: [I('52,5 %')] }),
    ejemplo({ nivel: 3, titulo: 'Cuántos respondieron', enunciado: 'En una tabla, las frecuencias relativas acumuladas de 0, 1, 2 y 3 mascotas son 0,20; 0,45; 0,80 y 1. Si 28 personas tienen exactamente 2 mascotas, ¿cuántas respondieron la encuesta?', datos: ['La relativa acumulada de un valor es F ÷ n.', D_H],
      alternativas: ['35', '80', '140', '100', '112'], correcta: '80', errores: { 35: 28 / 0.8, 140: 28 / 0.2, 100: 100, 112: 28 / 0.25 },
      solucion: [e1('La parte que tiene exactamente 2 mascotas es la diferencia de dos acumuladas seguidas.', ['0,80 − 0,45 = 0,35']), e1('Las 28 personas son esa parte del total: el total sale de dividir.', ['n = 28 ÷ 0,35 = ', '80'])],
      explica: '**A** divide entre la acumulada 0,80: da 35; **C** usa la parte de 3 mascotas, 0,20: da 140; **D** supone que respondieron 100, y **E** usa la parte de 1 mascota, 0,25: da 112.', respuesta: ['80 personas'] }),
    ejemplo({ nivel: 3, titulo: 'Llegan más ciclistas', enunciado: 'En un aula de 20 alumnos, 5 llegan en bicicleta. Entran 5 alumnos nuevos y todos llegan en bicicleta. ¿Cuál es ahora la frecuencia relativa de «bicicleta»?', datos: [D_H],
      alternativas: ['0,5', '0,25', '0,2', '0,4', '0,67'], correcta: '0,4', errores: { '0,5': 10 / 20, '0,25': 5 / 20, '0,2': 5 / 25, '0,67': 10 / 15 },
      solucion: [e1('Cambian las dos cantidades: los que van en bicicleta y también el total del aula.', ['5 + 5 = 10', SEP, '20 + 5 = 25']), e1('La parte nueva:', [I('h'), ' = 10 ÷ 25 = ', I('0,4')])],
      explica: '**A** no suma los nuevos al total: 10 ÷ 20 = 0,5; **B** da la de antes, 0,25; **C** no suma los nuevos ciclistas: 5 ÷ 25 = 0,2, y **E** divide entre los que no usan bicicleta: 10 ÷ 15 ≈ 0,67.', respuesta: [I('h = 0,4')] }),
  ];

  const tabla = {
    id: 'tabla-frecuencias', titulo: 'De los papelitos a la tabla', pregunta: '¿Cómo se ordena un montón de respuestas sin perder nada?',
    temas: ['Población, muestra y variables', 'Tablas de frecuencias'], pieza: PZ,
    aprendizaje: 'Una tabla cuenta cuántas veces sale cada respuesta (f), qué parte del total es (h) y cuántas hay hasta ese valor (F).',
    actividad: 'Agregar papelitos a la pila de una encuesta y ver qué parte del total es.',
    lee: { tarjetas: [
      { titulo: 'Preguntar a una parte', texto: 'Un colegio de Juliaca quiere saber cuántos hermanos tienen sus 600 alumnos. Como preguntar a todos toma mucho tiempo, elige a 20. Los 600 son la población: el grupo que interesa. Los 20 son la muestra: los que de verdad responden.' },
      { titulo: 'Qué se anota de cada uno', texto: 'Lo que se anota se llama variable. Si se responde con una palabra, como el color favorito, es cualitativa. Si se responde con un número, es cuantitativa: discreta cuando se cuenta, como los hermanos; continua cuando se mide, como la estatura.' },
      { titulo: 'Un montón de papelitos', texto: 'Cada alumno escribe su respuesta en un papelito. Así, en montón, cuesta ver algo. Al jugar vas a juntar en una misma pila los papelitos que dicen lo mismo y a contar cuántos hay en cada pila.', pieza: PZ, dibujo: { pieza: PZ, datos: { escena: 'papelitos', modo: 'monton', grupos: [3, 6, 5, 4, 2].map((n, k) => ({ t: String(k), n })) }, estado: {} } },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cada papelito dice cuántos hermanos tiene un alumno. Agrega o quita papelitos en la pila del 2 y mira qué parte del total son.',
      mision: { texto: 'Consigue que los que tienen 2 hermanos sean 0,4 del total.', logrado: v => v.f2 === 10, bien: ['Listo: 10 papelitos de 25. Son cuatro de cada diez alumnos.'], pista: 'Al agregar un papelito crece la pila, y también el total. Avanza de uno en uno.' },
      voz: 'Cuando crece una pila, crece también el total.',
      leyenda: [{ s: O('x'), t: 'el número escrito en el papelito: cuántos hermanos' }, { s: I('f'), t: 'cuántos papelitos hay en la pila' }, { s: 'n', t: 'cuántos papelitos hay en total' }, { s: I('h'), t: 'qué parte del total es la pila' }],
      controles: [{ id: 'f2', etiqueta: 'Papelitos que dicen 2 (f)', color: 'c-i', min: 1, max: 12, paso: 1, inicio: 5, decimales: 0 }],
      dibujo: v => pap(datosJ(v), { marca: [2], xnombre: 'x: número de hermanos', alto: 12 }),
      lectura: v => { const h = v.f2 / (15 + v.f2); return [I(`f = ${v.f2}`), ` de n = ${15 + v.f2} → `, I('h'), ig(h), I(fm(h))]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra encuesta se preguntó cuántas mascotas tienen. ¿Cuántos alumnos tienen a lo más 1 mascota?',
      datos: ['3 alumnos tienen 0; 7 tienen 1; 6 tienen 2, y 4 tienen 3.'],
      voz: '«A lo más 1»: ¿qué pilas entran?',
      opciones: [
        { id: 'c', texto: '10 alumnos', correcta: true },
        { id: 'f', texto: '7 alumnos', error: 'AT-F-ACUMULADA', siFuera: 'Miraste la pila correcta, pero 7 son los que tienen exactamente 1. Quien no tiene mascotas también tiene «a lo más 1».' },
        { id: 'antes', texto: '3 alumnos', error: 'AT-ESTRICTO', siFuera: 'Esos 3 tienen menos de 1 mascota. «A lo más 1» deja entrar también a los que tienen justo 1.' },
        { id: 'alrev', texto: '17 alumnos', error: 'AT-LADO', siFuera: 'Sumaste 7 + 6 + 4: eso da 17, los que tienen 1 o más. «A lo más» pone un tope, así que se cuenta hacia abajo.' },
      ],
      dibujo: pap([3, 7, 6, 4], { xnombre: 'x: número de mascotas', alto: 7 }), revelar: pap([3, 7, 6, 4], { xnombre: 'x: número de mascotas', alto: 7, marca: [0, 1] }),
      coincide: 'Coincide: entran la pila del 0 y la del 1, y juntas tienen 10 papelitos.',
      noCoincide: 'Revisemos: «a lo más 1» quiere decir 1 o menos. ¿Qué pilas cumplen eso?',
    },
    mira: {
      haz: ['Divide entre el total', 'Acumula hacia abajo', 'Comprueba la última fila'],
      pieza: 'arit-tabla', datos: tablaFig('mascotas x', [3, 7, 6, 4], { h: true, F: true, pasoH: 2, pasoF: 3 }).datos, voz: 'Una tabla guarda los papelitos ya contados.',
      pasos: [
        { estado: { paso: 1, columna: 1 }, texto: 'Cada pila pasa a ser una fila. La frecuencia, f, dice cuántos papelitos tenía esa pila, y todas juntas dan el total, n.', ecuacion: ['3 + 7 + 6 + 4 = 20'] },
        { estado: { paso: 2, columna: 2 }, texto: 'La frecuencia relativa, h, dice qué parte del total es cada fila. Por eso se divide entre n. Las partes juntas completan 1.', ecuacion: ['7 ÷ 20 = ', I('0,35')] },
        { estado: { paso: 3, columna: 3 }, texto: 'La frecuencia acumulada, F, junta esa fila con las de arriba: cuenta los que tienen ese valor o menos.', ecuacion: ['3 + 7 = ', I('10')] },
        { estado: { paso: 3, fila: 3 }, texto: 'En la última fila, F llega al total: los 20 alumnos tienen 3 mascotas o menos. Sirve para comprobar que no se perdió ningún papelito.' },
      ],
    },
    regla: {
      texto: 'La población es todo el grupo que interesa; la muestra, la parte que se observa. En la tabla, f cuenta cuántas veces sale cada valor. La relativa, h, dice qué parte del total es: con ella se comparan encuestas de distinto tamaño. La acumulada, F, suma las f hasta ese valor, incluido: responde «a lo más».',
      ecuacion: [I('h'), ' = ', fr(I('f'), 'n'), SEP, I('0,4'), ' = ', fr(I('10'), '25'), SEP, I('F'), ' de 2 = 3 + 6 + 10 = ', I('19')],
      condicion: 'cada dato está en una sola fila. La acumulada pide, además, valores que se puedan ordenar: entre colores favoritos no hay «hasta aquí».',
      voz: 'f cuenta, h compara, F acumula.', dibujo: pap([3, 6, 10, 4, 2], { marca: [2], xnombre: 'x: número de hermanos' }),
    },
    // INEI, ENAHO 2024, ficha técnica (PDF abierto el 22 dic 2026, p. 4): «El tamaño anual de la muestra 2024 es de 36 594
    // viviendas particulares, correspondiendo 24 242 viviendas al área urbana y 12 352 viviendas al área rural».
    mundo: {
      hecho: 'Una encuesta visita 36 594 viviendas para conocer el país',
      parrafos: ['La Encuesta Nacional de Hogares pregunta cómo viven y en qué gastan las familias. No visita todas las viviendas del país: en 2024 su muestra fue de 36 594.', 'De esas viviendas, 24 242 estaban en zona urbana y 12 352 en zona rural. Cada una se eligió con un sorteo planificado, para que la parte se parezca al todo.'],
      pregunta: { texto: '¿Cuál es la población de esa encuesta?', opciones: [
        { id: 'c', texto: 'Las viviendas de todo el país', correcta: true },
        { id: 'muestra', texto: 'Las 36 594 viviendas visitadas', error: 'AT-MUESTRA-POBLACION', siFuera: 'Esas son las que se observan: la muestra. La población es el grupo del que se quiere saber.' },
        { id: 'urbana', texto: 'Las 24 242 viviendas urbanas', error: 'AT-MUESTRA-POBLACION', siFuera: 'Esas son solo una parte de la muestra: faltan las rurales y todas las que no se visitaron.' }],
        porque: 'La encuesta quiere describir a todo el país con lo que responde una parte. Por eso importa tanto cómo se elige esa parte.' },
      fuente: 'INEI, Encuesta Nacional de Hogares 2024, ficha técnica (proyectos.inei.gob.pe)',
      // https://proyectos.inei.gob.pe/iinei/srienaho/Descarga/DocumentosMetodologicos/2024-63/01_Ficha_Tecnica.pdf
    },
    ejemplos: EJ1,
    resuelve: {
      pieza: 'arit-tabla',
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 2) {
          const [que, i] = r.de(VARS.resuelve);
          return { enunciado: `En un aula se anota de cada alumno ${que}. ¿Qué tipo de variable es?`, datos: [D_TIPOS],
            pasos: pasos('Piden el tipo de variable: qué clase de respuesta da cada alumno.', `De cada alumno se anota ${que}.`, 'Primero se mira si la respuesta es una palabra o un número. Si es un número, se mira si se cuenta o se mide.', PORQUE_V[i], ['Cuantitativa: aquí la respuesta no es una cantidad y no se puede sacar un promedio.', 'Prueba con un valor intermedio: 2,5 no tiene sentido. Por eso es discreta y no continua.', 'Prueba con un valor intermedio, como 150,5: sí tiene sentido. Por eso es continua y no discreta.'][i].replace(/^Cuantitativa: a/, 'No es cuantitativa: a')), respuesta: [TIPOS_V[i]] };
        }
        if (t === 1) {
          const q = hasta(() => casoRel(r, ['goles', 'posta']));
          return { enunciado: `${abre(q.cx, q.n)} La tabla da las frecuencias. ${q.cx.revisa ? `¿En qué porcentaje de los partidos hubo ${q.k} ${q.k === 1 ? 'gol' : 'goles'}?` : `¿Qué porcentaje de los pacientes respondió ${q.k}?`}`, datos: [D_H, 'porcentaje = h × 100'], dibujo: tablaFig(q.cx.col, q.fs),
            pasos: pasos(`Piden qué parte del total son los ${q.cx.uno} con ${q.k}, dicha en porcentaje.`, ['En la fila de ', O(q.k), ' hay ', I(q.fs[q.k]), ` ${q.cx.uno}, y en total son ${q.n}.`], 'La parte del total sale de dividir entre todos, no entre los demás. Por 100, se lee como porcentaje.', e1('Se divide y se multiplica por 100.', [`${q.fs[q.k]} ÷ ${q.n} = ${fm(q.p / 100)}`, SEP, `${fm(q.p / 100)} × 100 = `, I(`${fm(q.p)} %`)]), `Quiere decir que, de cada 100 ${q.cx.uno}, unos ${fm(q.p)} darían esa respuesta. Los demás completan el 100 %.`), respuesta: [I(`${fm(q.p)} %`)] };
        }
        if (t === 3) {
          const q = casoResta(r, ['goles', 'posta']), a = q.Fs[q.k], b = q.Fs[q.k - 1];
          return { enunciado: `${abre(q.cx, q.n)} La tabla da las frecuencias acumuladas. ¿Cuántos ${q.cx.uno} ${q.cx.hacen(`exactamente ${q.k}`)}?`, datos: [D_FAC], dibujo: tablaFig(q.cx.col, q.fs, { soloF: true }),
            pasos: pasos(`Piden la frecuencia de un solo valor, ${q.k}, y la tabla solo da acumuladas.`, ['Hasta ', O(q.k), ' hay ', I(a), ' y hasta ', O(q.k - 1), ' hay ', I(b), '.'], 'La acumulada de una fila ya trae las de arriba. Si se quita la acumulada anterior, queda solo esa fila.', e1('Se restan las dos acumuladas seguidas.', [I('f'), ` = ${a} − ${b} = `, I(a - b)]), `Es una parte de los ${a} que había hasta ese valor, y no puede pasar de ellos.`), respuesta: [I(`${a - b} ${q.cx.uno}`)] };
        }
        const q = casoAcum(r, ['goles', 'posta']), usadas = q.fs.map((v, i) => [v, i]).filter(([, i]) => (q.cmp === 'a lo más' ? i <= q.k : q.cmp === 'al menos' ? i >= q.k : i > q.k));
        return { enunciado: `${abre(q.cx, q.n)} La tabla da las frecuencias. ¿Cuántos ${q.cx.uno} ${q.cx.hacen(`${q.cmp} ${q.k}`)}?`, datos: [D_AC], dibujo: tablaFig(q.cx.col, q.fs),
          pasos: pasos(`Piden cuántos ${q.cx.uno} cumplen «${q.cmp} ${q.k}».`, ['«', q.cmp, ` ${q.k}» incluye ${INCLUYE[q.cmp](q.k)}.`], 'Se suman las frecuencias de las filas que cumplen la condición, y solo esas.', e1('Se suman esas filas.', usadas.length > 1 ? [`${usadas.map(u => u[0]).join(' + ')} = `, I(q.r)] : ['queda una fila: ', I(q.r)]), `Los que no cumplen son ${q.n - q.r}. Con los ${q.r} completan los ${q.n} ${q.cx.uno}.`), respuesta: [I(`${q.r} ${q.cx.uno}`)] };
      },
    },
    // Tipos (semilla % 4): 0 contar hasta o desde un valor · 1 porcentaje · 2 variable, población o muestra · 3 de F a f.
    ahoraTu: {
      pieza: 'arit-tabla', voz: 'Lee bien: ¿el valor entra o no entra?',
      generar(s) {
        const r = azar(s), t = s % 4, ids = ['libros', 'cuartos', 'viajes'];
        if (t === 2 && s % 8 === 6) {
          const [en, a, b, c] = r.de(MUESTRAS);
          return { pregunta: `${en} ¿Cuál es la muestra?`, datos: ['Población: todo el grupo que interesa. Variable: lo que se anota de cada uno.'], opciones: [{ id: 'c', texto: a, correcta: true },
            { id: 'pob', texto: b, error: 'AT-MUESTRA-POBLACION', siFuera: 'Ese es el grupo completo del que se quiere saber: la población. No se observó entero.' },
            { id: 'var', texto: c, error: 'AT-MUESTRA-VARIABLE', siFuera: 'Eso es lo que se anota de cada uno: la variable. La muestra son los observados, no lo que se anota.' },
            { id: 'resto', texto: 'Los que no se eligieron', error: 'AT-COMPLEMENTO', siFuera: 'De ellos no se anotó nada. La muestra es la parte que sí se observa.' }],
            solucion: { texto: 'La muestra es la parte de la población que de verdad se observa.' } };
        }
        if (t === 2) {
          const [que, i] = r.de(VARS.ahora), porque = ['Sería cualitativa si se respondiera con una palabra. Aquí la respuesta es un número con el que se pueden hacer cuentas.', 'Sería discreta si se contara de uno en uno. ' + (i === 0 ? 'Aquí la respuesta es una palabra.' : 'Aquí se mide, y caben valores con decimales.'), 'Sería continua si se midiera con un instrumento. ' + (i === 0 ? 'Aquí la respuesta es una palabra.' : 'Aquí se cuenta de uno en uno.')];
          return { pregunta: `De cada alumno de un aula se anota ${que}. ¿Qué tipo de variable es?`, datos: [D_TIPOS], opciones: TIPOS_V.map((texto, k) => (k === i ? { id: 'c', texto, correcta: true } : { id: `v${k}`, texto, error: 'AT-TIPO-VARIABLE', siFuera: porque[k] })).concat([{ id: 'muestra', texto: 'No es una variable: es la muestra', error: 'AT-MUESTRA-VARIABLE', siFuera: 'La muestra son los alumnos que responden. Lo que se anota de cada uno sí es una variable.' }]), solucion: { texto: PORQUE_V[i] } };
        }
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => casoRel(r, ids), q => opciones(q.p, [
            { id: 'f', valor: q.fs[q.k], error: 'AT-RELATIVA', siFuera: v => `Miraste la fila correcta, pero ${v} toma el ${q.fs[q.k]} de la tabla como si fuera el porcentaje. Falta compararlo con el total, ${q.n}.` },
            { id: 'F', valor: 100 * suma(q.fs.slice(0, q.k + 1)) / q.n, error: 'AT-F-ACUMULADA', siFuera: v => `Dividir entre el total está bien, pero ${v} cuenta también a los que respondieron menos de ${q.k}. Piden solo los de ${q.k}.` },
            { id: 'resto', valor: 100 - q.p, error: 'AT-COMPLEMENTO', siFuera: v => `La cuenta está bien hecha, pero ${v} son los demás: los que no respondieron ${q.k}.` },
            { id: 'otros', valor: entero(100 * q.fs[q.k] / (q.n - q.fs[q.k])) ? 100 * q.fs[q.k] / (q.n - q.fs[q.k]) : NaN, error: 'AT-BASE', siFuera: v => `Para llegar a ${v} se divide entre los demás, ${q.n - q.fs[q.k]}. La parte se toma del total, que también incluye a esos ${q.fs[q.k]}.` },
          ], v => `${fm(v)} %`));
          return { pregunta: `${abre(q.cx, q.n)} La tabla da las frecuencias. ¿Qué porcentaje ${q.cx.uno === 'familias' ? 'de las' : 'de los'} ${q.cx.uno} respondió ${q.k}?`, datos: [D_H, 'porcentaje = h × 100'], dibujo: tablaFig(q.cx.col, q.fs), opciones: ops,
            solucion: { texto: `La fila de ${q.k}, entre los ${q.n} datos, y por 100.`, ecuacion: [`${q.fs[q.k]} ÷ ${q.n} × 100 = `, I(`${fm(q.p)} %`)] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoResta(r, ids), q => { const a = q.Fs[q.k], b = q.Fs[q.k - 1]; return opciones(a - b, [
            { id: 'F', valor: a, error: 'AT-F-ACUMULADA', siFuera: v => `Leíste bien la fila, pero ${v} cuenta a todos los que respondieron ${q.k} o menos. Falta quitar a los que respondieron menos.` },
            { id: 'antes', valor: b, error: 'AT-ESTRICTO', siFuera: v => `${v} son los que respondieron menos de ${q.k}. Es justo lo que hay que quitar, no la respuesta.` },
            { id: 'resto', valor: q.n - a, error: 'AT-COMPLEMENTO', siFuera: v => `Restar está bien, pero ${v} son los que respondieron más de ${q.k}. Se resta la acumulada de la fila anterior.` },
            { id: 'suma', valor: a + b, error: 'AT-LADO', siFuera: v => `Usaste las dos acumuladas correctas, pero al sumarlas sale ${v}, y así los primeros se cuentan dos veces. Se restan.` },
          ], v => `${fm(v)} ${q.cx.uno}`); });
          return { pregunta: `${abre(q.cx, q.n)} La tabla da las frecuencias acumuladas. ¿En cuántos casos la respuesta fue exactamente ${q.k}?`, datos: [D_FAC], dibujo: tablaFig(q.cx.col, q.fs, { soloF: true }), opciones: ops,
            solucion: { texto: `La acumulada hasta ${q.k} menos la acumulada hasta ${q.k - 1} deja solo los de ${q.k}.`, ecuacion: [`${q.Fs[q.k]} − ${q.Fs[q.k - 1]} = `, I(q.fs[q.k])] } };
        }
        const { c: q, ops } = conOpciones(() => casoAcum(r, ids), q => { const otra = { 'a lo más': 'menos de', 'más de': 'al menos', 'al menos': 'más de' }[q.cmp], rev = { 'a lo más': 'al menos', 'más de': 'a lo más', 'al menos': 'menos de' }[q.cmp]; return opciones(q.r, [
          { id: 'borde', valor: PIDE[otra](q.fs, q.k), error: 'AT-ESTRICTO', siFuera: v => `Vas por el lado correcto, pero ${v} son los de «${otra} ${q.k}». «${q.cmp[0].toUpperCase() + q.cmp.slice(1)} ${q.k}» incluye ${INCLUYE[q.cmp](q.k)}.` },
          { id: 'solo', valor: q.fs[q.k], error: 'AT-F-ACUMULADA', siFuera: v => `${v} son los de exactamente ${q.k}: una sola fila. La pregunta incluye ${INCLUYE[q.cmp](q.k)}.` },
          { id: 'lado', valor: PIDE[rev](q.fs, q.k), error: 'AT-LADO', siFuera: v => `Sumar filas está bien, pero ${v} son los de «${rev} ${q.k}»: contaste hacia el otro lado.` },
        ], v => `${fm(v)} ${q.cx.uno}`); });
        return { pregunta: `${abre(q.cx, q.n)} La tabla da las frecuencias. ¿En cuántos casos la respuesta fue ${q.cmp} ${q.k}?`, datos: [D_AC], dibujo: tablaFig(q.cx.col, q.fs), opciones: ops,
          solucion: { texto: `Se suman las filas de ${INCLUYE[q.cmp](q.k)}.`, ecuacion: q.cmp === 'más de' && q.k === 3 ? ['queda una fila: ', I(q.r)] : [`${q.fs.filter((_, i) => (q.cmp === 'a lo más' ? i <= q.k : q.cmp === 'al menos' ? i >= q.k : i > q.k)).join(' + ')} = `, I(q.r)] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 2: gráficos ----------
  // Objeto: cómo llegan los alumnos al colegio. Cambia: cuántos en combi y a pie. · Permanece: bici 3, mototaxi 5, el eje
  // desde 0. · Progresa: la misma parte, en barra y en tajada. · Se reserva: el eje que no empieza en 0 (Predice).
  // Debe verse: la barra de combi puede no cambiar y su tajada sí, porque la tajada depende del total.
  const D_ANG = 'ángulo del sector = f ÷ n × 360°';
  const D_HIST = 'Cada barra cuenta los datos de su intervalo: incluye el límite de la izquierda y no el de la derecha.';
  const LLEGA = ['combi', 'a pie', 'bici', 'mototaxi'];
  const llegan = v => [v.c, v.p, 3, 5];
  const catsDe = (fs, marca, rot = {}) => fs.map((v, i) => ({ t: LLEGA[i], v, marca: i === marca, rotulo: rot[i] }));
  const histo = (limites, f, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'histograma', limites, f }, o), estado: {} });
  const EST = [150, 155, 160, 165, 170, 175];
  // Contextos de los sectores: categorías [la que se pide, otra] y quiénes son.
  const SEC = {
    refrigerio: { en: n => `En un quiosco se vendieron ${n} refrigerios`, uno: 'refrigerios', cat: 'sándwiches', de: 'a los sándwiches', otra: 'frutas', deOtra: 'a las frutas' },
    taller: { en: n => `En un colegio, ${n} alumnos eligieron un taller`, uno: 'alumnos', cat: 'teatro', de: 'al teatro', otra: 'robótica', deOtra: 'a la robótica' },
    libros: { en: n => `Una biblioteca prestó ${n} libros en una semana`, uno: 'libros', cat: 'novelas', de: 'a las novelas', otra: 'cuentos', deOtra: 'a los cuentos' },
    plantas: { en: n => `En un vivero hay ${n} plantones`, uno: 'plantones', cat: 'pinos', de: 'a los pinos', otra: 'queñuas', deOtra: 'a las queñuas' },
  };
  const NS = [24, 30, 36, 40, 45, 60, 72, 90, 120];
  function casoAng(r, ids) { const cx = SEC[r.de(ids)], n = r.de(NS), f = r.ent(3, Math.floor(n * 0.45)), a = 360 * f / n; return entero(a) && f !== n / 4 ? { cx, n, f, a } : null; }
  function casoDos(r, ids) { const cx = SEC[r.de(ids)], n = r.de(NS), f = r.ent(4, Math.floor(n * 0.4)), g = r.ent(4, Math.floor(n * 0.4)), a = 360 * f / n, b = 360 * g / n; return f !== g && entero(a) && entero(b) ? { cx, n, f, g, a, b } : null; }
  function casoHist(r) { const f = [r.ent(2, 7), r.ent(5, 12), r.ent(6, 14), r.ent(4, 10), r.ent(1, 6)], n = suma(f), i = r.ent(1, 2), j = i + r.ent(1, 2), k = suma(f.slice(i, j + 1)); return [20, 25, 40, 50].includes(n) && j <= 4 ? { f, n, i, j, k, p: 100 * k / n } : null; }

  comprobar('ejemplos de la idea 2', [[10 / 40 * 360, 90], [12 + 8 + 6, 26], [4 + 9 + 12 + 5, 30], [3.5 * 20, 70], [0.3 * 360, 108], [72 / 360 * 50, 10], [(16 + 8) / 40 * 100, 60], [(360 - 150 - 120) / 360 * 100, 25], [(520 - 500) / 500 * 100, 4],
    [14 / 70 * 360, 72], [70 + 110, 180], [(50 - 5 - 6 - 9) / 3, 10], [20 / 50 * 100, 40], [(9 + 8) / 60 * 360, 102], [36 * 90 / 360, 9], [24 * 120 / 360, 8], [(4 / 2) ** 2, 4], [(90 - 10) / 4, 20], [30 / 90 * 360, 120]]);
  const EJ2 = [
    ejemplo({ nivel: 1, titulo: 'La tajada de los que caminan', enunciado: 'De 40 trabajadores de un taller, 10 van a trabajar caminando. ¿Qué ángulo le toca a «caminando» en un gráfico de sectores?', datos: [D_ANG],
      solucion: [e1('Son 10 de 40, la cuarta parte. Les toca la cuarta parte del círculo.', ['10 ÷ 40 × 360° = ', V('90°')])], respuesta: [V('90°')] }),
    ejemplo({ nivel: 1, titulo: 'Leer las barras', enunciado: 'El gráfico presenta cuántos socios de un club practican fútbol, vóley y básquet. ¿Cuántos socios hay, si cada uno practica un solo deporte?', datos: ['La altura de cada barra es su frecuencia.'],
      figura: { pieza: PZ, datos: { escena: 'barras', cats: [{ t: 'fútbol', v: 12 }, { t: 'vóley', v: 8 }, { t: 'básquet', v: 6 }], max: 12, cada: 2, ynombre: 'f' }, estado: {} },
      solucion: [e1('Se lee la altura de cada barra en el eje: 12, 8 y 6. Como nadie practica dos deportes, se suman.', ['12 + 8 + 6 = ', I('26')])], respuesta: [I('26 socios')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántos se midieron', enunciado: 'El histograma presenta la masa de unas papas, en gramos. ¿Cuántas papas se pesaron?', datos: [D_HIST], figura: histo([80, 100, 120, 140, 160], [4, 9, 12, 5], { xnombre: 'masa (g)' }),
      solucion: [e1('Cada barra cuenta las papas de su intervalo, y ninguna papa está en dos barras.', ['4 + 9 + 12 + 5 = ', I('30')])], respuesta: [I('30 papas')] }),
    ejemplo({ nivel: 1, titulo: 'Dibujos que cuentan', enunciado: 'En un pictograma, cada libro dibujado representa 20 libros prestados. En marzo aparecen 3 libros y medio. ¿Cuántos se prestaron?', datos: ['Medio dibujo representa la mitad: 10 libros.'],
      solucion: [e1('Cada dibujo entero vale 20 y el medio vale 10.', ['3 × 20 + 10 = ', I('70')])], respuesta: [I('70 libros')] }),
    ejemplo({ nivel: 1, titulo: 'Del porcentaje al ángulo', enunciado: 'El 30 % de los clientes de una tienda paga con el celular. ¿Qué ángulo le toca en un gráfico de sectores?', datos: ['El círculo completo mide 360°.'],
      solucion: [e1('La tajada es el 30 % del círculo, y el círculo mide 360°, no 100°.', ['0,30 × 360° = ', V('108°')])], respuesta: [V('108°')] }),
    ejemplo({ nivel: 2, titulo: 'Del ángulo a la cantidad', enunciado: 'En un gráfico de sectores sobre 50 plantas de un jardín, a los geranios les tocan 72°. ¿Cuántos geranios hay?', datos: [D_ANG],
      solucion: [e1('El ángulo dice qué parte del círculo es la tajada.', ['72 ÷ 360 = 0,2']), e1('Esa misma parte de las 50 plantas son geranios.', ['0,2 × 50 = ', I('10')])], respuesta: [I('10 geranios')] }),
    ejemplo({ nivel: 2, titulo: 'Desde 160 cm', enunciado: 'El histograma presenta la estatura de un grupo. ¿Qué porcentaje mide 160 cm o más?', datos: [D_HIST], figura: histo([150, 155, 160, 165, 170], [6, 10, 16, 8], { xnombre: 'estatura (cm)' }),
      solucion: [e1('Quien mide 160 cm está en la barra que empieza en 160. Entran las dos últimas barras.', ['16 + 8 = 24']), e1('El grupo tiene 6 + 10 + 24 personas, que son 40.', ['24 ÷ 40 × 100 = ', I('60 %')])], respuesta: [I('60 %')] }),
    ejemplo({ nivel: 2, titulo: 'La tercera tajada', enunciado: 'Un gráfico de sectores tiene tres tajadas. Una mide 150° y otra, 120°. ¿Qué porcentaje del total representa la tercera?', datos: ['Las tajadas completan 360°.'],
      figura: { pieza: PZ, datos: { escena: 'sectores', cats: [{ t: 'A', v: 150, rotulo: '150°' }, { t: 'B', v: 120, rotulo: '120°' }, { t: 'C', v: 90, rotulo: '?', marca: true }] }, estado: {} },
      solucion: [e1('A la tercera le toca lo que falta para completar el círculo.', ['360° − 150° − 120° = ', V('90°')]), e1('Esa tajada, comparada con el círculo entero:', ['90 ÷ 360 × 100 = ', I('25 %')])], respuesta: [I('25 %')] }),
    ejemplo({ nivel: 2, titulo: 'Parece el doble', enunciado: 'Una tienda vendió 500 panes el lunes y 520 el martes. Su gráfico empieza en 480, y la barra del martes se ve el doble de alta. ¿En qué porcentaje subió la venta?', datos: ['aumento en % = (después − antes) ÷ antes × 100'],
      figura: { pieza: PZ, datos: { escena: 'barras', cats: [{ t: 'lunes', v: 500 }, { t: 'martes', v: 520 }], min: 480, max: 520, cada: 10, ynombre: 'panes' }, estado: {} },
      solucion: [e1('La altura dibujada no cuenta desde 0, así que no sirve para comparar. Se comparan los números del eje.', ['520 − 500 = 20']), e1('Ese aumento, sobre lo vendido el lunes:', ['20 ÷ 500 × 100 = ', I('4 %')])], respuesta: [I('4 %'), ', no el doble'] }),
    ejemplo({ nivel: 2, titulo: 'El dato en el borde', enunciado: 'Las estaturas de seis jugadoras son 155, 158, 160, 160, 163 y 165 cm. ¿Cuántas cuenta la barra que va de 160 a 165?', datos: [D_HIST],
      solucion: [e1('Entran las que miden desde 160 hasta antes de 165: las dos de 160 y la de 163. La de 165 pasa a la barra siguiente, para que no se cuente dos veces.')], respuesta: [I('3 jugadoras')] }),
    // Nivel 3. Letras: A, D, B, E, C.
    ejemplo({ nivel: 3, titulo: 'Dos tajadas y su diferencia', enunciado: 'En un gráfico de sectores sobre talleres, música y teatro ocupan juntos medio círculo. A música le tocan 40° más que a teatro, y en teatro hay 14 alumnos. ¿Cuántos alumnos hay en total?', datos: [D_ANG],
      alternativas: ['72', '36', '22', '28', '50'], correcta: '72', errores: { 36: 180 / 360 * 72, 22: 110 / 360 * 72, 28: 14 * 2, 50: 72 - 22 },
      solucion: [e1('Sin los 40° de más, las dos tajadas serían iguales y juntas medirían 140°.', ['180° − 40° = 140°', SEP, '140° ÷ 2 = 70°']), e1('A teatro le tocan 70° y tiene 14 alumnos: cada alumno ocupa 5°. En el círculo caben:', ['70 ÷ 14 = 5', SEP, '360 ÷ 5 = ', '72'])],
      explica: '**B** da los alumnos de música y teatro juntos, 36; **C** da solo los de música, 22; **D** duplica a teatro como si ocupara medio círculo: 28, y **E** quita del total a los de música: 72 − 22 = 50.', respuesta: ['72 alumnos'] }),
    ejemplo({ nivel: 3, titulo: 'Una barra es el doble', enunciado: 'Un histograma resume 50 datos en cinco barras seguidas. Sus frecuencias son 5, k, 2k, 6 y 9. ¿Qué porcentaje de los datos está en la tercera barra?', datos: ['Las frecuencias suman 50.', 'k es un número que no se conoce.'],
      alternativas: ['20 %', '10 %', '30 %', '40 %', '60 %'], correcta: '40 %', errores: { '20 %': 20, '10 %': 10, '30 %': 15 / 50 * 100, '60 %': 30 / 50 * 100 },
      solucion: [e1('Las cinco frecuencias completan los 50 datos.', ['5 + 3k + 15 = 50', SEP, '3k = 30', SEP, 'k = 10']), e1('La tercera barra tiene 2k datos, que son 20.', ['20 ÷ 50 × 100 = ', I('40 %')])],
      explica: '**A** escribe los 20 datos como porcentaje, y 20 también es el porcentaje de la segunda barra; **B** escribe k = 10 como porcentaje; **C** toma lo que hay hasta la segunda barra: 15 de 50, y **E** junta la segunda y la tercera: 30 de 50.', respuesta: [I('40 %')] }),
    ejemplo({ nivel: 3, titulo: 'Juntar dos círculos', enunciado: 'En 5.º A hay 36 alumnos y a «ajedrez» le tocan 90°. En 5.º B hay 24 alumnos y le tocan 120°. Si se hace un solo gráfico con las dos aulas, ¿qué ángulo le toca a ajedrez?', datos: [D_ANG],
      alternativas: ['105°', '102°', '210°', '17°', '51°'], correcta: '102°', errores: { '105°': (90 + 120) / 2, '210°': 90 + 120, '17°': 9 + 8, '51°': 17 / 120 * 360 },
      solucion: [e1('Los ángulos no se suman ni se promedian, porque cada círculo tiene otro total. Se pasa a alumnos.', ['90 ÷ 360 × 36 = 9', SEP, '120 ÷ 360 × 24 = 8']), e1('En las dos aulas hay 17 de 60 alumnos en ajedrez.', ['17 ÷ 60 × 360° = ', V('102°')])],
      explica: '**A** promedia los ángulos sin mirar que las aulas tienen distinto tamaño: 105°; **C** los suma: 210°; **D** escribe los 17 alumnos como grados, y **E** divide entre 120, el doble del total: 51°.', respuesta: [V('102°')] }),
    ejemplo({ nivel: 3, titulo: 'Un dibujo que exagera', enunciado: 'Para mostrar que las ventas pasaron de 100 a 200 cajas, un afiche dibuja un círculo de 2 cm de diámetro y otro de 4 cm. ¿Cuántas veces cabe el área del primer círculo en la del segundo?', datos: ['El área de un círculo crece con el cuadrado de su diámetro.'],
      alternativas: ['2', '8', '16', '6', '4'], correcta: '4', errores: { 2: 4 / 2, 8: 2 ** 3, 16: 4 ** 2, 6: 2 + 4 },
      solucion: [e1('El diámetro se duplicó. El ojo compara áreas, y el área crece con el cuadrado.', ['4 ÷ 2 = 2', SEP, '2² = ', '4']), e1('Las ventas se duplicaron, pero el dibujo se ve cuatro veces más grande: el afiche exagera.')],
      explica: '**A** da cuántas veces creció el diámetro, 2; **B** eleva 2 al cubo, como en un volumen: 8; **C** eleva al cuadrado los 4 cm sin comparar: 16, y **D** suma los diámetros: 6.', respuesta: ['4 veces'] }),
    ejemplo({ nivel: 3, titulo: 'Tres categorías', enunciado: 'Una encuesta a 90 personas tuvo tres respuestas: sí, no y tal vez. «Sí» tuvo el doble que «no», y «tal vez», 10 más que «no». ¿Qué ángulo le toca a «tal vez»?', datos: [D_ANG, 'k es la frecuencia de «no».'],
      alternativas: ['80°', '160°', '120°', '30°', '40°'], correcta: '120°', errores: { '80°': 20 / 90 * 360, '160°': 40 / 90 * 360, '30°': 30, '40°': 10 / 90 * 360 },
      solucion: [e1('Las tres frecuencias suman 90.', ['2k + k + k + 10 = 90', SEP, '4k = 80', SEP, 'k = 20']), e1('«Tal vez» tuvo 30 respuestas.', ['30 ÷ 90 × 360° = ', V('120°')])],
      explica: '**A** da el ángulo de «no», 80°; **B** da el de «sí», 160°; **D** escribe las 30 respuestas como grados, y **E** da el ángulo de las 10 respuestas de más, 40°.', respuesta: [V('120°')] }),
  ];

  const barrasTienda = (min, o = {}) => Object.assign({ escena: 'barras', cats: [{ t: 'Tienda A', v: 95 }, { t: 'Tienda B', v: 100, marca: true }], min, max: 100, cada: min ? 2 : 20, ynombre: 'ventas' }, o);
  const graficos = {
    id: 'graficos', titulo: 'Barras, sectores e histogramas', pregunta: '¿Qué dibujo cuenta bien lo que dicen los datos?', temas: ['Gráficos estadísticos'], pieza: PZ,
    aprendizaje: 'La barra mide cuántos son; la tajada, qué parte del total. Antes de comparar dibujos se mira desde dónde cuenta el eje.',
    actividad: 'Cambiar cuántos alumnos llegan en combi y a pie, y comparar la barra con la tajada.',
    lee: { tarjetas: [
      { titulo: 'Cómo llegas al colegio', texto: 'Unos alumnos llegan en combi; otros, a pie, en bici o en mototaxi. Cada forma de llegar es una categoría, y cuántos la usan es su frecuencia. Los mismos datos se pueden dibujar de varias maneras, y cada dibujo ayuda a ver algo distinto.' },
      { titulo: 'Barras', texto: 'En un gráfico de barras hay una barra por categoría. Su altura dice cuántos son, y se lee en el eje de la izquierda. Sirve para comparar cantidades: qué forma de llegar se usa más y cuántos alumnos más tiene.' },
      { titulo: 'Sectores', texto: 'En un gráfico de sectores, el círculo entero son todos los alumnos y cada categoría se lleva una tajada, llamada sector. Sirve para ver qué parte del total es cada una. Al jugar, mira la barra y la tajada de combi a la vez.' },
    ] },
    juega: {
      pieza: PZ, consigna: 'Un mismo grupo, dibujado de dos maneras. Cambia cuántos llegan en combi y cuántos a pie, y compara la barra con la tajada.',
      mision: { texto: 'Arma un grupo de 24 alumnos en el que la combi ocupe justo medio círculo.', logrado: v => v.c === 12 && v.p === 4, bien: ['Listo: 12 de 24 en combi. La mitad de los alumnos, medio círculo.'], pista: 'Medio círculo es la mitad de los 24. En bici y mototaxi ya van 8.' },
      voz: 'Cambia solo «a pie». ¿Qué le pasa a la tajada de combi?',
      leyenda: [{ s: I('f'), t: 'cuántos alumnos: la altura de la barra' }, { s: 'n', t: 'cuántos alumnos hay en total' }, { s: V('ángulo'), t: 'cuánto se abre la tajada; el círculo, 360°' }],
      controles: [{ id: 'c', etiqueta: 'En combi (f)', color: 'c-i', min: 2, max: 14, paso: 1, inicio: 8, decimales: 0 }, { id: 'p', etiqueta: 'A pie (f)', color: 'c-i', min: 1, max: 14, paso: 1, inicio: 6, decimales: 0 }],
      dibujo: v => ({ pieza: PZ, datos: { escenas: [{ escena: 'barras', cats: catsDe(llegan(v), 0), max: 14, cada: 2, conV: true, ynombre: 'f' }, { escena: 'sectores', cats: catsDe(llegan(v), 0) }] }, estado: {} }),
      lectura: v => { const n = v.c + v.p + 8, a = 360 * v.c / n; return ['combi: ', I(v.c), ` de n = ${n} → `, V(`ángulo${ig(a, 0)}${fm(a, 0)}°`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En este gráfico, la barra de la tienda B se ve el doble de alta que la de la tienda A. ¿Cuánto más vendió B?',
      datos: ['Las barras se leen en el eje de la izquierda.'], voz: 'Antes de comparar alturas, mira dónde empieza el eje.',
      opciones: [
        { id: 'c', texto: 'Un poco más: 5 ventas más', correcta: true },
        { id: 'doble', texto: 'El doble que A', error: 'AT-EJE', siFuera: 'La barra se ve el doble, es verdad. Pero este eje no empieza en 0: le falta la parte de abajo, que es igual para las dos.' },
        { id: 'cincuenta', texto: '50 ventas más', error: 'AT-EJE', siFuera: '50 más tendría sentido si A hubiera vendido la mitad de B. Lee el eje: la barra de A llega a 95.' },
        { id: 'igual', texto: 'Lo mismo que A', error: 'AT-LEER', siFuera: 'La diferencia es chica, pero existe: una barra llega a 95 y la otra, a 100.' },
      ],
      dibujo: { pieza: PZ, datos: barrasTienda(90), estado: {} }, revelar: { pieza: PZ, datos: barrasTienda(0), estado: {} },
      coincide: 'Coincide: 100 contra 95. Con el eje desde 0, las barras se ven casi iguales.',
      noCoincide: 'Revisemos: ¿a qué número del eje llega cada barra?',
    },
    mira: {
      haz: ['Empieza el eje en cero', 'Agrupa las estaturas', 'Mira quién mide justo 165'],
      pieza: PZ, voz: 'El eje dice la verdad; la altura, solo si empieza en 0.',
      datos: { escenas: [Object.assign(barrasTienda(90), { zona: 0, hasta: 0 }), Object.assign(barrasTienda(0), { zona: 0, desde: 1, hasta: 1 }), { escena: 'histograma', zona: 0, desde: 2, limites: EST, f: [4, 9, 12, 8, 3], xnombre: 'estatura (cm)', marca: [2] }] },
      pasos: [
        { estado: { corte: 0 }, texto: 'Este eje empieza en 90. De la tienda A se ven solo 5 ventas y de la B, 10: por eso una barra parece el doble de la otra.' },
        { estado: { corte: 1 }, texto: 'Con el eje desde 0 se ven las ventas completas, y las barras quedan casi iguales.', ecuacion: ['100 − 95 = ', I('5')] },
        { estado: { corte: 2 }, texto: 'Cuando el dato se mide, como la estatura, se agrupa en intervalos y las barras van pegadas: es un histograma. Esta barra cuenta 12 alumnos.' },
        { estado: { corte: 2 }, texto: 'Alguien que mide justo 165 cm va en la barra que empieza en 165. Así nadie se cuenta dos veces.' },
      ],
    },
    regla: {
      texto: 'Las barras comparan cantidades entre categorías; su eje empieza en 0, porque si no, exagera. Los sectores muestran partes de un total: cada categoría recibe de los 360° la misma parte que tiene de los datos. El histograma usa barras pegadas para datos medidos y agrupados en intervalos: cada uno incluye su límite izquierdo, no el derecho.',
      ecuacion: [V('ángulo'), ' = ', fr(I('f'), 'n'), ' × 360°', SEP, V('180°'), ' = ', fr(I('12'), '24'), ' × 360°'],
      condicion: 'las categorías juntas forman el total y cada dato está en una sola. Si alguien puede elegir dos, las tajadas pasan de 360° y el círculo no sirve.',
      voz: 'Barra: cuántos. Tajada: qué parte.', dibujo: { pieza: PZ, datos: { escena: 'sectores', cats: catsDe([12, 4, 3, 5], 0, { 0: '180°' }) }, estado: {} },
    },
    // Playfair, The Statistical Breviary (Londres, 1801), texto digitalizado en Internet Archive, abierto el 22 dic 2026:
    // «Chart 3d. Represents the population of the great capital cities of Europe, the circles being proportioned to the
    // number of inhabitants in each».
    mundo: {
      hecho: 'En 1801, un libro dibujó las ciudades como círculos',
      parrafos: ['William Playfair publicó en Londres un libro de estadística con láminas a color. En una de ellas, cada gran ciudad de Europa es un círculo, y su tamaño va de acuerdo con el número de habitantes.', 'Dibujar así tiene una trampa: lo que el ojo compara es el área, no el ancho. Si el ancho se duplica, el área queda cuatro veces más grande.'],
      pregunta: { texto: 'Una ciudad tiene 9 veces los habitantes de otra. Para que las áreas digan lo mismo, ¿cuántas veces más ancho debe ser su círculo?', opciones: [
        { id: 'c', texto: '3 veces', correcta: true },
        { id: 'nueve', texto: '9 veces', error: 'AT-AREA', siFuera: 'Con 9 veces el ancho, el área quedaría 81 veces más grande: exageraría muchísimo.' },
        { id: 'mitad', texto: '4,5 veces', error: 'AT-AREA', siFuera: 'Partir 9 entre 2 no deshace un cuadrado. Con 4,5 veces el ancho, el área crecería unas 20 veces.' }],
        porque: 'El área crece con el cuadrado del ancho, y 3 por 3 es 9.' },
      fuente: 'W. Playfair, The Statistical Breviary (1801), explicación de las láminas: archive.org/details/statisticalbrev00playgoog',
      // https://archive.org/details/statisticalbrev00playgoog
    },
    ejemplos: EJ2,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 2) {
          const q = hasta(() => casoHist(r)), lim = [40, 50, 60, 70, 80, 90];
          return { enunciado: `El histograma presenta la masa de ${q.n} costales de papa, en kilogramos. ¿Qué porcentaje tiene ${lim[q.i]} kg o más, pero menos de ${lim[q.j + 1]} kg?`, datos: [D_HIST], dibujo: histo(lim, q.f, { xnombre: 'masa (kg)' }),
            pasos: pasos('Piden qué parte de los costales cae entre esos dos límites.', `Ese tramo empieza y termina en límites de barras: son ${q.j - q.i + 1} barras completas.`, 'Cada barra cuenta los datos de su intervalo. Se suman las del tramo y se comparan con el total.', e1('Se suman y se divide entre todos los costales.', [`${q.f.slice(q.i, q.j + 1).join(' + ')} = ${q.k}`, SEP, `${q.k} ÷ ${q.n} × 100 = `, I(`${fm(q.p)} %`)]), `Los otros ${q.n - q.k} costales quedan en las demás barras y completan el 100 %.`), respuesta: [I(`${fm(q.p)} %`)] };
        }
        if (t === 1) {
          const q = hasta(() => casoAng(r, ['libros', 'plantas']));
          return { enunciado: `${q.cx.en(q.n)}. En el gráfico de sectores, ${q.cx.de} les tocan ${fm(q.a)}°. ¿Cuántos son?`, datos: [D_ANG],
            pasos: pasos(`Piden cuántos ${q.cx.uno} hay en esa tajada.`, ['La tajada se abre ', V(`${fm(q.a)}°`), `, y el círculo entero son los ${q.n} ${q.cx.uno}.`], 'La tajada es la misma parte del círculo que la categoría es del total.', e1('Qué parte del círculo es, y esa parte del total:', [fr(`${fm(q.a)}`, '360'), ` × ${q.n} = `, I(q.f)]), `Comprueba al revés: ${q.f} de ${q.n} es la misma parte que ${fm(q.a)} de 360.`), respuesta: [I(`${q.f} ${q.cx.uno}`)] };
        }
        if (t === 3) {
          const q = hasta(() => casoDos(r, ['libros', 'plantas']));
          return { enunciado: `En un gráfico de sectores, ${q.cx.de} les tocan ${fm(q.a)}° y ${q.cx.deOtra}, ${fm(q.b)}°. Si hay ${q.f} ${q.cx.cat}, ¿cuántos ${q.cx.otra} hay?`.replace('cuántos queñuas', 'cuántas queñuas'), datos: [D_ANG],
            pasos: pasos('Piden la cantidad de otra tajada del mismo círculo.', [`${q.f} ocupan `, V(`${fm(q.a)}°`), '. No se conoce el total, pero no hace falta.'], 'En un mismo círculo, cada elemento ocupa los mismos grados. Con una tajada se halla cuánto ocupa cada uno.', e1('Grados por cada uno, y cuántos caben en la otra tajada:', [`${fm(q.a)}° ÷ ${q.f} = ${fm(q.a / q.f)}°`, SEP, `${fm(q.b)}° ÷ ${fm(q.a / q.f)}° = `, I(q.g)]), `La tajada ${q.b > q.a ? 'más abierta tiene más' : 'menos abierta tiene menos'}: ${q.g} contra ${q.f}. Tiene sentido.`), respuesta: [I(`${q.g} ${q.cx.otra}`)] };
        }
        const q = hasta(() => casoAng(r, ['libros', 'plantas']));
        return { enunciado: `${q.cx.en(q.n)}, y ${q.f} son ${q.cx.cat}. ¿Qué ángulo les toca en un gráfico de sectores?`, datos: [D_ANG],
          pasos: pasos('Piden cuántos grados del círculo le tocan a esa tajada.', ['Son ', I(q.f), ` de ${q.n}.`], 'La tajada recibe del círculo la misma parte que la categoría tiene del total. El círculo entero mide 360°.', e1('Se multiplica esa parte por 360°.', [fr(I(q.f), String(q.n)), ' × 360° = ', V(`${fm(q.a)}°`)]), `${q.f} es ${q.f < q.n / 4 ? 'menos' : 'más'} de la cuarta parte de ${q.n}, y ${fm(q.a)}° es ${q.f < q.n / 4 ? 'menos' : 'más'} de 90°, la cuarta parte del círculo.`), respuesta: [V(`${fm(q.a)}°`)] };
      },
    },
    // Tipos (semilla % 4): 0 el ángulo · 1 cuántos son, desde el ángulo · 2 porcentaje en un histograma · 3 dos tajadas sin el total.
    ahoraTu: {
      pieza: PZ, voz: '¿Qué parte del total es la tajada?',
      generar(s) {
        const r = azar(s), t = s % 4, ids = ['refrigerio', 'taller'];
        if (t === 2) {
          const { c: q, ops } = conOpciones(() => casoHist(r), q => opciones(q.p, [
            { id: 'n', valor: q.k, error: 'AT-RELATIVA', siFuera: v => `Sumaste las barras correctas, pero ${v} usa los ${q.k} alumnos como porcentaje. Falta compararlos con los ${q.n}.` },
            { id: 'una', valor: 100 * q.f[q.i] / q.n, error: 'AT-INTERVALO', siFuera: v => `${v} es solo la barra que empieza en ${EST[q.i]}. El tramo llega hasta ${EST[q.j + 1]}: entran más barras.` },
            { id: 'acum', valor: 100 * suma(q.f.slice(0, q.j + 1)) / q.n, error: 'AT-F-ACUMULADA', siFuera: v => `El límite de arriba está bien, pero ${v} cuenta también a los que miden menos de ${EST[q.i]} cm.` },
            { id: 'resto', valor: 100 - q.p, error: 'AT-COMPLEMENTO', siFuera: v => `${v} son los que quedan fuera del tramo. Se piden los de adentro.` },
          ], v => `${fm(v)} %`));
          return { pregunta: `El histograma presenta la estatura de ${q.n} alumnos. ¿Qué porcentaje mide ${EST[q.i]} cm o más, pero menos de ${EST[q.j + 1]} cm?`, datos: [D_HIST], dibujo: histo(EST, q.f, { xnombre: 'estatura (cm)' }), opciones: ops,
            solucion: { texto: `Entran las barras completas de ${EST[q.i]} a ${EST[q.j + 1]}. Su suma se compara con los ${q.n} alumnos.`, ecuacion: [`${q.f.slice(q.i, q.j + 1).join(' + ')} = ${q.k}`, SEP, `${q.k} ÷ ${q.n} × 100 = `, I(`${fm(q.p)} %`)] } };
        }
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => casoAng(r, ids), q => opciones(q.f, [
            { id: 'pct', valor: q.n * q.a / 100, error: 'AT-GRADOS-PORCENTAJE', siFuera: v => `Usaste el total y el ángulo, pero al dividir entre 100 sale ${v}. El círculo entero mide 360°, no 100°.` },
            { id: 'resto', valor: q.n - q.f, error: 'AT-COMPLEMENTO', siFuera: v => `La cuenta de la tajada está bien, pero ${v} son los que no están en ella.` },
            { id: 'inv', valor: entero(360 / q.a) ? 360 / q.a : NaN, error: 'AT-BASE', siFuera: v => `${v} es cuántas tajadas así caben en el círculo. Falta repartir los ${q.n} entre ellas.` },
            { id: 'media', valor: 2 * q.f, error: 'AT-BASE', siFuera: v => `${v} sale de comparar con 180°, que es medio círculo. El total está en el círculo entero, de 360°.` },
            { id: 'grado', valor: q.a, error: 'AT-RELATIVA', siFuera: v => `${v} toma los grados como si fueran la cantidad. Los grados dicen qué parte del círculo es la tajada.` },
          ].filter(z => entero(z.valor)), v => `${fm(v)} ${q.cx.uno}`));
          return { pregunta: `${q.cx.en(q.n)}. En el gráfico de sectores, ${q.cx.de} le${q.cx.cat === 'teatro' ? ' tocan' : 's tocan'} ${fm(q.a)}°. ¿Cuántos ${q.cx.uno} son?`, datos: [D_ANG], opciones: ops,
            solucion: { texto: 'La tajada es la misma parte del círculo que la categoría es del total.', ecuacion: [fr(fm(q.a), '360'), ` × ${q.n} = `, I(q.f)] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoDos(r, ids), q => opciones(q.g, [
            { id: 'resta', valor: q.f + Math.round(q.b - q.a), error: 'AT-SUMA', siFuera: v => `${v} suma o resta los grados de diferencia como si fueran ${q.cx.uno}. Los grados y las cantidades van en proporción.` },
            { id: 'inv', valor: q.f * q.a / q.b, error: 'AT-INVIERTE', siFuera: v => `Usar una proporción está bien, pero ${v} la pone al revés: a la tajada más abierta le toca más cantidad.` },
            { id: 'total', valor: q.n, error: 'AT-TOTAL', siFuera: v => `${v} es el total de ${q.cx.uno}: los que caben en el círculo entero, no en esa tajada.` },
            { id: 'juntos', valor: q.f + q.g, error: 'AT-TOTAL', siFuera: v => `${v} son los de las dos tajadas juntas. Se pide solo una.` },
          ].filter(z => entero(z.valor) && z.valor > 0), v => `${fm(v)} ${q.cx.uno}`));
          const le = q.cx.cat === 'teatro' ? 'le' : 'les';
          return { pregunta: `En un gráfico de sectores, ${q.cx.de} ${le} tocan ${fm(q.a)}° y ${q.cx.deOtra}, ${fm(q.b)}°. Si la primera tajada tiene ${q.f} ${q.cx.uno}, ¿cuántos tiene la segunda?`, datos: [D_ANG], opciones: ops,
            solucion: { texto: `Cada uno ocupa los mismos grados en el círculo. Se halla cuántos y se mide la otra tajada con eso.`, ecuacion: [`${fm(q.a)}° ÷ ${q.f} = ${fm(q.a / q.f)}°`, SEP, `${fm(q.b)}° ÷ ${fm(q.a / q.f)}° = `, I(q.g)] } };
        }
        const { c: q, ops } = conOpciones(() => casoAng(r, ids), q => opciones(q.a, [
          { id: 'pct', valor: 100 * q.f / q.n, error: 'AT-GRADOS-PORCENTAJE', siFuera: v => `Comparar ${q.f} con ${q.n} está bien, pero ${v} sale de multiplicar por 100. Eso es el porcentaje; el círculo mide 360°.` },
          { id: 'f', valor: q.f, error: 'AT-RELATIVA', siFuera: v => `${v} toma la frecuencia como si fueran grados. Cada uno ocupa ${fm(360 / q.n)}°, no 1°.` },
          { id: 'resto', valor: 360 - q.a, error: 'AT-COMPLEMENTO', siFuera: v => `${v} es lo que les toca a todos los demás. La cuenta va al revés: se pide la otra parte.` },
          { id: 'medio', valor: q.a / 2, error: 'AT-BASE', siFuera: v => `${v} reparte 180°, que es medio círculo. Se reparte el círculo entero, de 360°.` },
        ].filter(z => exacto(z.valor, 1)), v => `${fm(v)}°`));
        return { pregunta: `${q.cx.en(q.n)}, y ${q.f} ${q.cx.cat === 'teatro' ? 'eligieron teatro' : `fueron ${q.cx.cat}`}. ¿Qué ángulo ${q.cx.cat === 'teatro' ? 'le' : 'les'} toca en un gráfico de sectores?`, datos: [D_ANG], opciones: ops,
          solucion: { texto: 'La misma parte que tiene del total, pero de los 360° del círculo.', ecuacion: [fr(I(q.f), String(q.n)), ' × 360° = ', V(`${fm(q.a)}°`)] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 3: media, mediana y moda ----------
  // Objeto: las cajas de mandarina que vende un puesto cada día. Cambia: la venta del viernes. · Permanece: los otros cuatro
  // días. · Progresa: la media sube; la del centro casi no. · Se reserva: cuántos quedan sobre la media (Predice).
  // Debe verse: un solo día muy bueno sube la media y no mueve la mediana.
  const D_ME = 'mediana: el dato del centro, ya ordenados; si son una cantidad par, la media de los dos del centro';
  const D_MO = 'moda: el valor que más se repite';
  const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie'];
  const ventas = v => [3, 5, 5, 7, v.u];
  const cajasFig = v => {
    const xs = ventas(v), m = media(xs), ord = xs.map((k, i) => ({ v: k, t: DIAS[i] })); if (v.orden === 'si') { ord.sort((a, b) => a.v - b.v || DIAS.indexOf(a.t) - DIAS.indexOf(b.t)); ord[2].papel = 'centro'; }
    return { pieza: PZ, datos: { escena: 'columnas', cosas: ord, max: 20, nivel: { v: m, t: 'x̄' } }, estado: {} };
  };
  const CTX3 = {
    minutos: { en: 'Un alumno anota cuántos minutos espera la combi cada día', u: 'min', lo: 2, hi: 15 },
    clientes: { en: 'Una peluquería anota cuántos clientes atiende cada día', u: 'clientes', lo: 4, hi: 16 },
    goles: { en: 'Un equipo anota cuántos puntos hace en cada partido', u: 'puntos', lo: 6, hi: 20 },
    temp: { en: 'En Juliaca se anota la temperatura al mediodía, en °C', u: '°C', lo: 9, hi: 18 },
  };
  const listaT = xs => xs.map(v => fm(v)).join('; ').replace(/;/g, xs.every(entero) ? ',' : ';');
  function casoMedia(r, ids) { const cx = CTX3[r.de(ids)], n = r.de([5, 6, 7, 8]), a = r.ent(cx.lo, cx.hi), xs = [a, a, a]; while (xs.length < n) xs.push(r.ent(cx.lo, cx.hi)); const c = veces(xs), m = media(xs); if (!entero(m) || c.size < 3 || [...c.values()].filter(k => k > 1).length !== 1) return null; return { cx, n, xs: mezclar(r, xs), a, m }; }
  function casoMediana(r, ids) { const cx = CTX3[r.de(ids)], n = r.de([5, 6, 7]), xs = []; while (xs.length < n) { const v = r.ent(cx.lo, cx.hi); if (!xs.includes(v)) xs.push(v); } const o = ordenar(xs), me = mediana(xs); return o.join() === xs.join() || (n % 2 ? xs[(n - 1) / 2] === me : (xs[n / 2 - 1] + xs[n / 2]) / 2 === me) ? null : { cx, n, xs, o, me }; }
  function casoFalta(r, ids) { const cx = CTX3[r.de(ids)], n = r.de([4, 5, 6]), xs = Array.from({ length: n - 1 }, () => r.ent(cx.lo, cx.hi)), m = r.ent(cx.lo + 2, cx.hi - 2), y = m * n - suma(xs); return y >= cx.lo && y <= cx.hi + 4 && y !== m ? { cx, n, xs, m, y } : null; }
  function casoXY(r) { const a = r.ent(2, 6), b = a + r.ent(1, 3), p = b + r.ent(1, 3), d = p + r.ent(1, 5), e = d + r.ent(1, 3), y = e + r.ent(1, 9), Mm = (p + d) / 2, m = (a + b + p + d + e + y) / 6; return entero(m) && entero(Mm) && Mm !== p && y !== p + d ? { a, b, p, d, e, y, Mm, m } : null; }

  comprobar('ejemplos de la idea 3', [[media([6, 8, 10, 12]), 9], [mediana([7, 3, 9, 4, 12]), 7], [15 * 6, 90], [mediana([4, 6, 9, 11]), 7.5], [media([12, 12, 12, 15, 16, 17]), 14], [13 * 5 - 10 - 12 - 14 - 15, 14], [(12 * 4 + 17) / 5, 13], [(60 - 20) / 5, 8], [mediana([3, 5, 8, 10, 40]), 8],
    [22 - 12, 10], [66 - 5 - 8 - 10 - 12 - 14, 17], [17 * 5 - 80, 5], [40 - 5 - 5 - 7, 23], [23 - 8, 15], [(20 * 15 - 5 * 12) / 15, 16], [(120 - 8 + 18) / 10, 13]]);
  const EJ3 = [
    ejemplo({ nivel: 1, titulo: 'Cuatro prácticas', enunciado: 'Un alumno sacó 6, 8, 10 y 12 en sus prácticas. ¿Cuál es su media?', datos: [D_MEDIA],
      solucion: [e1('Se junta todo y se reparte por igual entre las cuatro prácticas.', ['6 + 8 + 10 + 12 = 36', SEP, '36 ÷ 4 = ', V('9')])], respuesta: [V('x̄ = 9')] }),
    ejemplo({ nivel: 1, titulo: 'El del centro', enunciado: 'Cinco amigos leyeron 7, 3, 9, 4 y 12 libros. ¿Cuál es la mediana?', datos: [D_ME],
      solucion: [e1('Primero se ordenan de menor a mayor. Con cinco datos, el del centro es el tercero: deja dos a cada lado.', ['3, 4, ', H('7'), ', 9, 12'])], respuesta: [H('Me = 7')] }),
    ejemplo({ nivel: 1, titulo: 'La talla que más sale', enunciado: 'Una zapatería vendió pares de talla 38, 40, 39, 40, 41 y 40. ¿Cuál es la moda?', datos: [D_MO],
      solucion: [e1('La talla 40 salió tres veces y las demás, una. La moda es la talla, no el número de veces.')], respuesta: ['Talla 40'] }),
    ejemplo({ nivel: 1, titulo: 'De la media al total', enunciado: 'La media de 6 datos es 15. ¿Cuánto suman?', datos: [D_MEDIA],
      solucion: [e1('La media es la suma repartida entre 6. Para recuperar la suma se multiplica.', ['15 × 6 = 90'])], respuesta: ['90'] }),
    ejemplo({ nivel: 1, titulo: 'Dos en el centro', enunciado: 'Cuatro bolsas pesan 4, 6, 9 y 11 kg. ¿Cuál es la mediana?', datos: [D_ME],
      solucion: [e1('Son cuatro datos: en el centro quedan dos, el 6 y el 9. La mediana está a mitad de camino.', ['(6 + 9) ÷ 2 = ', H('7,5')])], respuesta: [H('Me = 7,5 kg')] }),
    ejemplo({ nivel: 2, titulo: 'Un dato que se repite', enunciado: 'Las edades de un equipo son 12, 12, 12, 15, 16 y 17 años. ¿Cuál es la media?', datos: [D_MEDIA],
      solucion: [e1('El 12 aparece tres veces y entra tres veces en la suma, porque son tres personas.', ['3 × 12 + 15 + 16 + 17 = 84']), e1('Son seis personas, no cuatro edades distintas.', ['84 ÷ 6 = ', V('14')])], respuesta: [V('x̄ = 14 años')] }),
    ejemplo({ nivel: 2, titulo: 'La nota que falta', enunciado: 'La media de cinco notas es 13. Cuatro de ellas son 10, 12, 14 y 15. ¿Cuál es la quinta?', datos: [D_MEDIA],
      solucion: [e1('Las cinco notas suman cinco veces la media.', ['13 × 5 = 65']), e1('Se quitan las cuatro conocidas.', ['65 − 10 − 12 − 14 − 15 = ', O('14')])], respuesta: [O('14')] }),
    ejemplo({ nivel: 2, titulo: 'Entra una nota más', enunciado: 'Con cuatro notas, la media de Inés es 12. En la quinta saca 17. ¿Cuál es su nueva media?', datos: [D_MEDIA],
      solucion: [e1('Las cuatro primeras suman 48. Con la nueva hay más suma y también más notas.', ['12 × 4 + 17 = 65']), e1('Se reparte entre cinco.', ['65 ÷ 5 = ', V('13')])], respuesta: [V('x̄ = 13')] }),
    ejemplo({ nivel: 2, titulo: 'Sale un dato', enunciado: 'La media de seis datos es 10. Se retira uno de ellos, que vale 20. ¿Cuál es la media de los que quedan?', datos: [D_MEDIA],
      solucion: [e1('Los seis sumaban 60. Sin el 20 quedan cinco datos.', ['60 − 20 = 40', SEP, '40 ÷ 5 = ', V('8')])], respuesta: [V('x̄ = 8')] }),
    ejemplo({ nivel: 2, titulo: 'Llega un dato enorme', enunciado: 'Los datos son 3, 5, 8 y 10. Se agrega un 40. ¿Cuál es la nueva mediana?', datos: [D_ME],
      solucion: [e1('Ahora son cinco datos y el del centro es el tercero. No importa si el último es 40 o 11: solo cuenta que está después.', ['3, 5, ', H('8'), ', 10, 40'])], respuesta: [H('Me = 8')] }),
    // Nivel 3. Letras: E, B, D, A, C.
    ejemplo({ nivel: 3, titulo: 'Dos datos desconocidos', enunciado: 'Seis datos ordenados de menor a mayor son 5, 8, a, 12, 14 y b. Su mediana es 11 y su media también es 11. ¿Cuánto vale b?', datos: [D_ME, D_MEDIA, 'a y b son los dos datos que no se conocen.'],
      alternativas: ['10', '16', '27', '11', '17'], correcta: '17', errores: { 10: 10, 16: 66 - 5 - 8 - 11 - 12 - 14, 27: 66 - 39, 11: 11 },
      solucion: [e1('Son seis datos: en el centro quedan a y 12, y su media es 11.', ['a + 12 = 22', SEP, 'a = 10']), e1('Los seis suman seis veces la media.', ['11 × 6 = 66', SEP, '66 − 5 − 8 − 10 − 12 − 14 = ', O('17')])],
      explica: '**A** da el valor de a, 10; **B** toma a = 11, como si la mediana fuera un dato: 66 − 50 = 16; **C** olvida restar a: 66 − 39 = 27, y **D** repite la media, 11.', respuesta: [O('b = 17')] }),
    ejemplo({ nivel: 3, titulo: 'La peor nota posible', enunciado: 'La media de cinco notas es 17 y la nota máxima es 20. ¿Cuál es la menor nota que pudo sacar el alumno en una de ellas?', datos: [D_MEDIA, 'Las notas se pueden repetir.'],
      alternativas: ['17', '5', '0', '14', '11'], correcta: '5', errores: { 17: 17, 0: 0, 14: 17 - 3, 11: 85 - 20 - 19 - 18 - 17 },
      solucion: [e1('Las cinco notas suman 85.', ['17 × 5 = 85']), e1('Una nota es lo más baja posible cuando las otras cuatro son lo más altas posible: 20 cada una.', ['4 × 20 = 80', SEP, '85 − 80 = ', O('5')])],
      explica: '**A** supone que todas son iguales, 17; **C** no revisa la suma: con un 0 no se llega a 85; **D** baja 3 puntos porque 20 está 3 arriba: 14, y **E** usa cuatro notas distintas, 20, 19, 18 y 17: da 11.', respuesta: [O('5')] }),
    ejemplo({ nivel: 3, titulo: 'Los tres promedios a la vez', enunciado: 'Cinco números enteros tienen media 8, mediana 7 y una sola moda, que es 5. ¿Cuál es el mayor valor que puede tener el mayor de ellos?', datos: [D_MEDIA, D_ME, D_MO],
      alternativas: ['8', '16', '11', '15', '23'], correcta: '15', errores: { 8: 8, 16: 23 - 7, 11: 11, 23: 23 },
      solucion: [e1('La moda 5 se repite y va antes del 7: los tres primeros son 5, 5 y 7.', ['8 × 5 = 40', SEP, '40 − 5 − 5 − 7 = 23']), e1('Los dos últimos suman 23. Para que uno sea lo más grande posible, el otro es lo más chico posible. No puede ser 7, porque 7 empataría como moda: es 8.', ['23 − 8 = ', O('15')])],
      explica: '**A** da el cuarto número, 8; **B** repite el 7, y así habría dos modas: 23 − 7 = 16; **C** reparte 23 casi por igual, 11 y 12, y **E** da la suma de los dos últimos, 23.', respuesta: [O('15')] }),
    ejemplo({ nivel: 3, titulo: 'Se van cinco', enunciado: 'La media de las edades de 20 personas es 15 años. Se retiran 5 personas cuya media es 12 años. ¿Cuál es la media de las que quedan?', datos: [D_MEDIA],
      alternativas: ['16', '18', '13,5', '12', '20'], correcta: '16', errores: { 18: 15 + 3, '13,5': (15 + 12) / 2, 12: 240 / 20, 20: 300 / 15 },
      solucion: [e1('Las medias no se restan; las sumas, sí.', ['20 × 15 = 300', SEP, '5 × 12 = 60']), e1('Quedan 15 personas.', ['300 − 60 = 240', SEP, '240 ÷ 15 = ', V('16')])],
      explica: '**B** suma a 15 los 3 años de diferencia: 18; **C** promedia 15 y 12: 13,5; **D** divide 240 entre las 20 de antes: 12, y **E** no quita la suma de los que se van: 300 ÷ 15 = 20.', respuesta: [V('16 años')] }),
    ejemplo({ nivel: 3, titulo: 'Una nota mal copiada', enunciado: 'La media de 10 notas era 12, pero una nota de 18 se había copiado como 8. ¿Cuál es la media correcta?', datos: [D_MEDIA],
      alternativas: ['12', '22', '13', '11', '13,8'], correcta: '13', errores: { 12: 12, 22: 12 + 10, 11: 12 - 1, '13,8': (120 + 18) / 10 },
      solucion: [e1('La suma equivocada era 120. Se quita el 8 y se pone el 18.', ['120 − 8 + 18 = 130']), e1('Las notas siguen siendo 10.', ['130 ÷ 10 = ', V('13')])],
      explica: '**A** cree que corregir la nota no cambia la media; **B** sube la media 10 puntos completos, sin repartirlos: 22; **D** baja 1 en vez de subirlo: 11, y **E** suma el 18 sin quitar el 8: 138 ÷ 10 = 13,8.', respuesta: [V('x̄ = 13')] }),
  ];

  const sueldos = o => Object.assign({ escena: 'fila', personas: Array.from({ length: 10 }, () => ({})) }, o);
  const NOTA_S = { escena: 'nota', zona: 1, t: '9 ganan S/ 1200 y 1 gana S/ 11 200' };
  const centrales = {
    id: 'centrales', titulo: 'Media, mediana y moda', pregunta: '¿Qué número representa mejor a todos los datos?', temas: ['Media, mediana y moda'], pieza: PZ,
    aprendizaje: 'La media reparte todo por igual; la mediana es el dato del centro; la moda, el más repetido. Un dato extremo arrastra la media.',
    actividad: 'Cambiar la venta del viernes y ver qué hacen la media y el día del centro.',
    lee: { tarjetas: [
      { titulo: 'Un día normal', texto: 'La dueña de un puesto anota cuántas cajas de mandarina vende cada día. Si le preguntan «¿cuánto vendes en un día normal?», no lee toda la lista: busca un solo número que represente a todos. Hay tres maneras de elegirlo.' },
      { titulo: 'Repartir, ordenar o contar', texto: ['La media, ', xb, ', reparte todas las cajas por igual entre los días. La mediana, ', Me, ', es la venta del día que queda al centro cuando se ordenan de menor a mayor. La moda es la venta que más se repite.'] },
      { titulo: 'Qué mirar al jugar', texto: 'La línea punteada marca la media. Si ordenas los días de menor a mayor, la pila del centro cambia de color: es la mediana. Haz que el viernes sea un día muy bueno y mira cuál de las dos se mueve más.' },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cada pila son las cajas vendidas en un día. Cambia la venta del viernes y ordena los días para encontrar el del centro.',
      mision: { texto: 'Con los días ya ordenados, consigue que la media llegue a 8 cajas.', logrado: v => v.u === 20 && v.orden === 'si', bien: ['Listo: la media subió a 8, y el día del centro sigue en 5.'], pista: 'Con media 8, los cinco días suman 40 cajas. De lunes a jueves suman 20.' },
      voz: '¿Cuál de los dos números cambia más con el viernes?',
      leyenda: [{ s: O('x'), t: 'las cajas vendidas en un día' }, { s: xb, t: 'la media: la línea punteada' }, { s: Me, t: 'la mediana: la pila del centro, ya ordenadas' }],
      controles: [{ id: 'u', etiqueta: 'Cajas del viernes (x)', color: 'c-o', min: 1, max: 20, paso: 1, inicio: 5, decimales: 0 }, { id: 'orden', etiqueta: 'Los días', opciones: [{ valor: 'no', texto: 'De lunes a viernes' }, { valor: 'si', texto: 'De menor a mayor' }], inicio: 'no' }],
      dibujo: cajasFig, lectura: v => { const xs = ventas(v); return v.orden === 'si' ? [xb, ' = ', V(fm(media(xs))), ' y ', Me, ' = ', H(fm(mediana(xs)))] : ['Total: ', `${suma(xs)} cajas en 5 días → `, xb, ' = ', V(fm(media(xs)))]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En un taller trabajan 10 personas. El sueldo medio es S/ 2200. ¿Cuántas de ellas ganan más que ese sueldo medio?',
      datos: ['9 personas ganan S/ 1200 cada una.', '1 persona gana S/ 11 200.'], voz: 'La media ya está hallada. Compárala con cada sueldo.',
      opciones: [
        { id: 'c', texto: 'Solo 1', correcta: true },
        { id: 'mitad', texto: '5: la mitad', error: 'AT-MEDIA-MITAD', siFuera: 'Quien deja la mitad de los datos a cada lado es la mediana. La media reparte el dinero, no a las personas.' },
        { id: 'nueve', texto: '9', error: 'AT-LADO', siFuera: 'Esas 9 personas ganan S/ 1200, que es menos que S/ 2200.' },
        { id: 'nadie', texto: 'Ninguna', error: 'AT-MEDIA-MAXIMO', siFuera: 'Si nadie pasara de S/ 2200, el total no alcanzaría para esa media: alguien tiene que estar por encima.' },
      ],
      dibujo: { pieza: PZ, datos: { escenas: [sueldos({}), NOTA_S] }, estado: {} }, revelar: { pieza: PZ, datos: { escenas: [Object.assign(sueldos({}), { personas: Array.from({ length: 10 }, (_, i) => (i === 9 ? { marca: true } : {})) }), NOTA_S] }, estado: {} },
      coincide: 'Coincide: solo quien gana S/ 11 200. Los otros nueve están muy por debajo de la media.',
      noCoincide: 'Revisemos: ¿1200 es más o menos que 2200? ¿Y cuántas personas ganan 1200?',
    },
    mira: {
      haz: ['Compara con los demás', 'Busca el centro de la fila', 'Busca el que más se repite'],
      pieza: PZ, voz: 'La media es de todos, pero puede no parecerse a nadie.',
      datos: { escenas: [Object.assign(sueldos({}), { zona: 0, hasta: 1 }), Object.assign(sueldos({ cortes: [{ en: 5.5, t: 'Me' }] }), { zona: 0, desde: 2 }), NOTA_S] },
      pasos: [
        { estado: { corte: 0 }, texto: 'La media junta todos los sueldos y los reparte por igual entre las 10 personas.', ecuacion: ['9 × 1200 + 11 200 = 22 000', SEP, '22 000 ÷ 10 = ', V('2200')] },
        { estado: { corte: 1 }, texto: 'Nadie gana S/ 2200. Un solo sueldo muy alto sube la media y la aleja de casi todos.' },
        { estado: { corte: 2 }, texto: 'La mediana está en el centro de la fila ordenada. Con 10 personas, queda entre la 5.ª y la 6.ª, y las dos ganan lo mismo.', ecuacion: ['(1200 + 1200) ÷ 2 = ', H('1200')] },
        { estado: { corte: 2 }, texto: 'La moda es el sueldo que más se repite: también S/ 1200, que aparece 9 veces. En este taller, la mediana y la moda describen mejor un sueldo típico.' },
      ],
    },
    regla: {
      texto: 'La media es la suma de los datos entre cuántos son. La mediana es el dato del centro, ya ordenados; si son una cantidad par, se promedian los dos del centro. La moda es el valor que más se repite. Un dato muy alejado arrastra la media y casi no mueve la mediana, que depende solo del centro.',
      ecuacion: [xb, ' = ', fr('suma de los datos', 'n'), SEP, V('8'), ' = ', fr('3 + 5 + 5 + 7 + 20', '5'), SEP, Me, ' = ', H('5')],
      condicion: 'los datos son números; antes de buscar la mediana, se ordenan. La moda también sirve para palabras. Puede haber dos modas, o ninguna si nada se repite.',
      voz: 'La media reparte; la mediana ordena; la moda cuenta.', dibujo: cajasFig({ u: 20, orden: 'si' }),
    },
    // U.S. Census Bureau, tabla H-6 (All Races/United States), descargada el 22 dic 2026: 2025, median 87 460, mean 126 700.
    mundo: {
      hecho: 'En Estados Unidos, el hogar medio no es el típico',
      parrafos: ['La oficina de censos de Estados Unidos publica dos números sobre cuánto recibe un hogar al año. En 2025, la mediana fue de 87 460 dólares y la media, de 126 700.', 'Los dos números salen de los mismos hogares: unos pocos con ingresos muy altos suben la media, y la mediana casi no se entera. Por eso, para hablar de un hogar típico, se suele usar la mediana.'],
      pregunta: { texto: 'La mitad de los hogares recibe menos que cierta cantidad. ¿Cuál es?', opciones: [
        { id: 'c', texto: '87 460 dólares', correcta: true },
        { id: 'media', texto: '126 700 dólares', error: 'AT-MEDIA-MITAD', siFuera: 'Esa es la media: reparte el dinero por igual. No tiene por qué dejar la mitad de los hogares a cada lado.' },
        { id: 'entre', texto: '107 080 dólares', error: 'AT-MEDIANA-RANGO', siFuera: 'Ese es el punto medio entre los dos números. Ya hay uno que parte en dos la fila de hogares.' }],
        porque: 'La mediana es la que parte la fila ordenada en dos mitades.' },
      fuente: 'Censo de EE. UU., tabla H-6: www2.census.gov/programs-surveys/cps/tables/time-series/historical-income-households/h06ar.xlsx',
      // https://www2.census.gov/programs-surveys/cps/tables/time-series/historical-income-households/h06ar.xlsx
    },
    ejemplos: EJ3,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4, ids = ['clientes', 'temp'];
        if (t === 1) {
          const q = hasta(() => casoMediana(r, ids)), k = q.n / 2;
          return { enunciado: `${q.cx.en}: ${listaT(q.xs)}. ¿Cuál es la mediana?`, datos: [D_ME],
            pasos: pasos('Piden el dato que queda al centro.', `Son ${q.n} datos y están en el orden en que se anotaron, no de menor a mayor.`, `Primero se ordenan. Con ${q.n} datos, ${q.n % 2 ? `el centro es el número ${(q.n + 1) / 2}` : `en el centro quedan dos, el ${k}.º y el ${k + 1}.º, y se promedian`}.`, e1('Ya ordenados:', q.n % 2 ? [`${listaT(q.o)}   →   `, Me, ' = ', H(fm(q.me))] : [listaT(q.o), SEP, `(${q.o[k - 1]} + ${q.o[k]}) ÷ 2 = `, H(fm(q.me))]), `Quedan ${Math.floor(k)} datos por debajo y ${Math.floor(k)} por encima. Sin ordenar no se podría asegurar eso.`), respuesta: [Me, ' = ', H(`${fm(q.me)} ${q.cx.u}`)] };
        }
        if (t === 2) {
          const q = hasta(() => casoFalta(r, ids));
          return { enunciado: `${q.cx.en}. En ${q.n} días, la media fue ${q.m}. En ${q.n - 1} de ellos se anotó ${listaT(q.xs)}. ¿Cuánto se anotó el día que falta?`, datos: [D_MEDIA],
            pasos: pasos('Piden un dato perdido; la media se conoce.', ['Son ', String(q.n), ' días y la media es ', V(q.m), '.'], 'La media por el número de datos devuelve la suma. Si a la suma se le quitan los datos conocidos, queda el que falta.', e1('La suma completa y lo que falta:', [`${q.m} × ${q.n} = ${q.m * q.n}`, SEP, `${q.m * q.n} − ${q.xs.join(' − ')} = `, O(q.y)]), `Es ${q.y > q.m ? 'mayor' : 'menor'} que la media: compensa a los otros días, que juntos quedaron ${q.y > q.m ? 'por debajo' : 'por encima'}.`), respuesta: [O(`${q.y} ${q.cx.u}`)] };
        }
        if (t === 3) {
          const q = hasta(() => casoXY(r));
          return { enunciado: `Seis datos ordenados de menor a mayor son ${q.a}, ${q.b}, a, ${q.d}, ${q.e} y b. Su mediana es ${fm(q.Mm)} y su media es ${q.m}. ¿Cuánto vale b?`, datos: [D_ME, D_MEDIA, 'a y b son los datos que no se conocen.'],
            pasos: pasos('Piden el último dato, b. Para llegar a él hace falta antes a.', ['La mediana es ', H(fm(q.Mm)), ' y la media, ', V(q.m), '.'], `Con seis datos, la mediana promedia el 3.º y el 4.º: a y ${q.d}. Eso da a. Después, la media da la suma y la suma da b.`, e1('Primero a, después b:', [`a = 2 × ${fm(q.Mm)} − ${q.d} = ${q.p}`, SEP, `${q.m} × 6 = ${6 * q.m}`, SEP, `${6 * q.m} − ${q.a} − ${q.b} − ${q.p} − ${q.d} − ${q.e} = `, O(q.y)]), `b es mayor que ${q.e}, como pide el orden de la lista.`), respuesta: [O(`b = ${q.y}`)] };
        }
        const q = hasta(() => casoMedia(r, ids));
        return { enunciado: `${q.cx.en}: ${listaT(q.xs)}. ¿Cuál es la media?`, datos: [D_MEDIA],
          pasos: pasos('Piden la media: lo que tocaría cada día si todo se repartiera por igual.', [`Son ${q.n} datos. El `, O(q.a), ' aparece 3 veces.'], 'Se suman todos los datos y se divide entre cuántos son. Un dato repetido entra tantas veces como aparece.', e1('Suma y reparto:', [`suma = ${suma(q.xs)}`, SEP, `${suma(q.xs)} ÷ ${q.n} = `, V(q.m)]), `Queda entre ${Math.min(...q.xs)} y ${Math.max(...q.xs)}, el menor y el mayor. Una media nunca se sale de ahí.`), respuesta: [xb, ' = ', V(`${q.m} ${q.cx.u}`)] };
      },
    },
    // Tipos (semilla % 4): 0 media con repetidos · 1 mediana sin ordenar · 2 el dato que falta · 3 mediana y media con dos incógnitas.
    ahoraTu: {
      pieza: PZ, voz: '¿Te piden repartir, ordenar o contar?',
      generar(s) {
        const r = azar(s), t = s % 4, ids = ['minutos', 'goles'];
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => casoMediana(r, ids), q => { const k = q.n / 2; return opciones(q.me, [
            { id: 'orden', valor: q.n % 2 ? q.xs[(q.n - 1) / 2] : (q.xs[k - 1] + q.xs[k]) / 2, error: 'AT-MEDIANA-ORDEN', siFuera: v => `Buscar el centro está bien, pero ${v} es el centro de la lista tal como se anotó. Primero se ordena de menor a mayor.` },
            { id: 'rango', valor: (q.o[0] + q.o[q.n - 1]) / 2, error: 'AT-MEDIANA-RANGO', siFuera: v => `${v} está a mitad de camino entre el menor y el mayor. La mediana se busca por su lugar en la fila, no por la distancia.` },
            { id: 'media', valor: exacto(media(q.xs), 1) ? media(q.xs) : NaN, error: 'AT-MEDIANA-MEDIA', siFuera: v => `Sumaste y repartiste bien, pero eso da ${v}: la media. La mediana no suma, ordena.` },
            { id: 'antes', valor: q.o[Math.ceil(k) - 2], error: 'AT-POSICION', siFuera: v => `Ordenaste bien, pero ${v} no es el centro: deja más datos a un lado que al otro.` },
            { id: 'despues', valor: q.o[Math.floor(k) + 1], error: 'AT-POSICION', siFuera: v => `Ordenaste bien, pero ${v} no es el centro: deja más datos a un lado que al otro.` },
          ], v => `${fm(v)} ${q.cx.u}`); });
          return { pregunta: `${q.cx.en}: ${listaT(q.xs)}. ¿Cuál es la mediana?`, datos: [D_ME], opciones: ops,
            solucion: { texto: `Ordenados, ${q.n % 2 ? 'el del centro' : 'los dos del centro'} ${q.n % 2 ? 'deja' : 'dejan'} la misma cantidad de datos a cada lado.`, ecuacion: q.n % 2 ? [`${listaT(q.o)}   →   `, H(fm(q.me))] : [listaT(q.o), SEP, `(${q.o[q.n / 2 - 1]} + ${q.o[q.n / 2]}) ÷ 2 = `, H(fm(q.me))] } };
        }
        if (t === 2) {
          const { c: q, ops } = conOpciones(() => casoFalta(r, ids), q => opciones(q.y, [
            { id: 'media', valor: q.m, error: 'AT-MEDIA-DATO', siFuera: v => `${v} es la media. El dato que falta coincide con ella solo si los otros ya la tenían, y no es el caso.` },
            { id: 'menos', valor: q.m * (q.n - 1) - suma(q.xs) > 0 ? q.m * (q.n - 1) - suma(q.xs) : NaN, error: 'AT-CUANTOS', siFuera: v => `Multiplicar la media está bien, pero ${v} sale de contar solo los ${q.n - 1} datos que se ven. Con el que falta son ${q.n}.` },
            { id: 'prom', valor: entero(media(q.xs)) ? media(q.xs) : NaN, error: 'AT-MEDIA-DATO', siFuera: v => `${v} es la media de los datos que se ven. Falta el que lleva la media hasta ${q.m}.` },
            { id: 'dif', valor: 2 * q.m - q.xs[q.xs.length - 1], error: 'AT-COMPENSA', siFuera: v => `Compensar está bien, pero ${v} compensa solo al último dato. Hay que compensar a todos.` },
            { id: 'suma', valor: q.m * q.n, error: 'AT-SUMA', siFuera: v => `${v} es lo que suman todos los datos. Falta quitar los que ya se conocen.` },
          ], v => `${fm(v)} ${q.cx.u}`));
          return { pregunta: `${q.cx.en}. De ${q.n} datos, la media es ${q.m}, y se conocen ${q.n - 1}: ${listaT(q.xs)}. ¿Cuál es el que falta?`, datos: [D_MEDIA], opciones: ops,
            solucion: { texto: 'La media por el número de datos da la suma. Se quitan los conocidos.', ecuacion: [`${q.m} × ${q.n} = ${q.m * q.n}`, SEP, `${q.m * q.n} − ${q.xs.join(' − ')} = `, O(q.y)] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoXY(r), q => { const S = 6 * q.m, k = q.a + q.b + q.d + q.e; return opciones(q.y, [
            { id: 'a', valor: q.p, error: 'AT-CUAL', siFuera: v => `Usaste bien la mediana, pero ${v} es el valor de a. Falta hallar b con la media.` },
            { id: 'me', valor: S - k - q.Mm, error: 'AT-MEDIANA-DATO', siFuera: v => `La media está bien usada, pero ${v} sale de tomar a igual a la mediana. La mediana está entre a y ${q.d}.` },
            { id: 'sin', valor: S - k, error: 'AT-SUMA', siFuera: v => `${v} es lo que suman a y b juntos. Falta quitar a, que sale de la mediana.` },
            { id: 'cinco', valor: 5 * q.m - k - q.p, error: 'AT-CUANTOS', siFuera: v => `Restar está bien, pero ${v} sale de multiplicar la media por 5. Son seis datos.` },
          ], v => fm(v)); });
          return { pregunta: `Seis datos ordenados de menor a mayor son ${q.a}, ${q.b}, a, ${q.d}, ${q.e} y b. Su mediana es ${fm(q.Mm)} y su media es ${q.m}. ¿Cuánto vale b?`, datos: [D_ME, D_MEDIA, 'a y b son los datos que no se conocen.'], opciones: ops,
            solucion: { texto: `La mediana promedia a y ${q.d}: eso da a. La media da la suma de los seis, y la suma da b.`, ecuacion: [`a = 2 × ${fm(q.Mm)} − ${q.d} = ${q.p}`, SEP, `${6 * q.m} − ${q.a} − ${q.b} − ${q.p} − ${q.d} − ${q.e} = `, O(q.y)] } };
        }
        const { c: q, ops } = conOpciones(() => casoMedia(r, ids), q => { const dist = [...new Set(q.xs)]; return opciones(q.m, [
          { id: 'distintos', valor: media(dist), error: 'AR15', siFuera: v => `Sumar y repartir está bien, pero ${v} cuenta el ${q.a} una sola vez. Aparece 3 veces: son ${q.n} datos, no ${dist.length}.` },
          { id: 'mediana', valor: mediana(q.xs), error: 'AT-MEDIANA-MEDIA', siFuera: v => `${v} es la mediana, el dato del centro. La media junta todo y lo reparte.` },
          { id: 'moda', valor: q.a, error: 'AT-MODA', siFuera: v => `${v} es la moda, el que más se repite. La media usa todos los datos.` },
          { id: 'rango', valor: (Math.min(...q.xs) + Math.max(...q.xs)) / 2, error: 'AT-MEDIANA-RANGO', siFuera: v => `${v} promedia solo el menor y el mayor. Los demás datos también cuentan.` },
        ].filter(z => exacto(z.valor)), v => `${fm(v)} ${q.cx.u}`); });
        return { pregunta: `${q.cx.en}: ${listaT(q.xs)}. ¿Cuál es la media?`, datos: [D_MEDIA], opciones: ops,
          solucion: { texto: `Se suman los ${q.n} datos, con el ${q.a} tres veces, y se reparte entre ${q.n}.`, ecuacion: [`${suma(q.xs)} ÷ ${q.n} = `, V(q.m)] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 4: ponderada, armónica y geométrica ----------
  // Objeto: una tabla con marcas de 10 a 20; sobre cada nota, tantas fichas como créditos, y el apoyo donde queda en
  // equilibrio. Cambia: los créditos. · Permanece: las notas 12 y 18. · Progresa: el apoyo se corre hacia donde hay más
  // fichas. · Se reserva: qué pesa en un viaje de ida y vuelta (Predice). · Debe verse: con créditos iguales queda en 15.
  const D_W = 'media ponderada = suma de (dato × peso) ÷ suma de los pesos';
  const D_RAP = 'rapidez media = distancia total ÷ tiempo total';
  const D_GEO = 'media geométrica de dos números = raíz cuadrada de su producto';
  const D_MARCA = 'El centro de un intervalo (marca de clase) representa a todos sus datos.';
  const D_ARM = 'media armónica de dos números = 2 × (su producto) ÷ (su suma)';
  const pond = (xs, ws) => suma(xs.map((v, i) => v * ws[i])) / suma(ws);
  const tablaPesos = (xs, ws, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'balanza', min: 10, max: 20, cada: 1, pesos: xs.map((v, i) => ({ x: v, w: ws[i] })), nombre: 'x: nota' }, o.sin ? {} : { apoyo: { x: pond(xs, ws), t: fm(pond(xs, ws)) } }), estado: {} });
  const CTX4 = {
    aulas: { en: (n1, m1, n2, m2) => `En 5.º A hay ${n1} alumnos y su nota media es ${fm(m1)}. En 5.º B hay ${n2} alumnos y su nota media es ${fm(m2)}.`, pide: '¿Cuál es la nota media de las dos aulas juntas?', lo: 11, hi: 17, ns: [15, 20, 25, 30, 35, 40], u: '', w: 'alumnos', dato: 'nota' },
    papas: { en: (n1, m1, n2, m2) => `Una cocinera compra ${n1} kg de papa a S/ ${fm(m1)} el kilo y ${n2} kg de otra papa a S/ ${fm(m2)} el kilo.`, pide: '¿Cuánto le cuesta, en promedio, cada kilo?', lo: 2, hi: 7, ns: [5, 10, 15, 20, 30, 40], u: 'S/ ', w: 'kilos', dato: 'precio' },
    turnos: { en: (n1, m1, n2, m2) => `En una carrera, ${n1} corredores tienen una edad media de ${fm(m1)} años y otros ${n2}, una de ${fm(m2)} años.`, pide: '¿Cuál es la edad media de todos?', lo: 18, hi: 34, ns: [10, 20, 30, 40, 50, 60], u: '', w: 'corredores', dato: 'edad' },
    arroz: { en: (n1, m1, n2, m2) => `Un comerciante mezcla ${n1} sacos de arroz de ${fm(m1)} soles con ${n2} sacos de ${fm(m2)} soles.`, pide: '¿Cuántos soles vale, en promedio, cada saco de la mezcla?', lo: 120, hi: 190, ns: [10, 20, 30, 40, 50, 60], u: 'S/ ', w: 'sacos', dato: 'precio' },
  };
  function casoGrupos(r, ids) { const cx = CTX4[r.de(ids)], n1 = r.de(cx.ns), n2 = r.de(cx.ns), m1 = r.ent(cx.lo, cx.hi), m2 = r.ent(cx.lo, cx.hi), p = pond([m1, m2], [n1, n2]); return n1 !== n2 && Math.abs(m1 - m2) >= (cx.hi > 100 ? 20 : 2) && exacto(p) && (cx.u ? true : exacto(p, 1)) ? { cx, n1, n2, m1, m2, p } : null; }
  function casoClases(r) { const f = [r.ent(1, 6), r.ent(3, 10), r.ent(3, 10), r.ent(1, 6)], n = suma(f), a = r.de([10, 20]), l0 = r.de([0, 20, 40]), lim = [0, 1, 2, 3, 4].map(k => l0 + a * k), marcas = [0, 1, 2, 3].map(k => l0 + a * (k + 0.5)), m = pond(marcas, f); return [10, 20, 25].includes(n) && exacto(m, 1) ? { f, n, a, lim, marcas, m } : null; }
  const RAPS = [[20, 30], [30, 60], [40, 60], [60, 90], [20, 60], [15, 30], [30, 45], [60, 120], [10, 40], [12, 24], [15, 60], [24, 40]].filter(([a, b]) => !(a === 40 && b === 60));
  function casoViaje(r, ids) { const [a, b] = mezclar(r, r.de(RAPS)), d = r.de([60, 120, 180, 240]), t1 = d / a, t2 = d / b, h = 2 * a * b / (a + b); return a > 12 && b > 12 && entero(t1) && entero(t2) && exacto(h) && t1 + t2 <= 14 ? { a, b, d, t1, t2, h, quien: r.de(ids) } : null; }
  const GEOS = [[2, 8], [2, 18], [3, 12], [3, 27], [4, 25], [5, 20], [4, 16], [2, 32], [5, 45], [8, 18], [9, 16], [9, 25]];
  function casoGeo(r, ks) { const k = r.de(ks), [a, b] = GEOS[k]; return { a, b, g: Math.sqrt(a * b), k }; }

  comprobar('ejemplos de la idea 4', [[pond([14, 18], [3, 1]), 15], [pond([10, 15], [2, 3]), 13], [Math.sqrt(16), 4], [(150 + 160) / 2, 155], [25 * 13, 325], [pond([12, 15, 17], [4, 3, 1]), 13.75], [120 / (60 / 30 + 60 / 60), 40], [pond([4, 6], [20, 30]), 5.2], [Math.sqrt(36), 6], [pond([5, 15, 25], [4, 6, 10]), 18],
    [(50 * 14.8 - 30 * 14) / 20, 16], [180 / (3 + 2 + 1), 30], [(20 + 12) / 2, 16], [16 * 4, 64], [16 - 4, 12], [(14 * 6 - 11 - 13 - 2 * 12) / 2, 18], [240 / 24, 10], [120 / 20, 6], [120 / 4, 30]]);
  const EJ4 = [
    ejemplo({ nivel: 1, titulo: 'Dos cursos', enunciado: 'Un alumno sacó 14 en un curso de 3 créditos y 18 en uno de 1 crédito. ¿Cuál es su promedio ponderado?', datos: [D_W], figura: tablaPesos([14, 18], [3, 1], { sin: true }),
      solucion: [e1('El 14 cuenta tres veces y el 18, una: es como promediar 14, 14, 14 y 18.', ['14 × 3 + 18 × 1 = 60', SEP, '60 ÷ 4 = ', V('15')])], respuesta: [V('15')] }),
    ejemplo({ nivel: 1, titulo: 'Datos que se repiten', enunciado: 'En una lista, el 10 aparece 2 veces y el 15 aparece 3 veces. ¿Cuál es la media de esos cinco datos?', datos: [D_W, 'El peso de cada dato es cuántas veces aparece.'],
      solucion: [e1('Las veces que aparece cada dato son su peso.', ['10 × 2 + 15 × 3 = 65', SEP, '65 ÷ 5 = ', V('13')])], respuesta: [V('13')] }),
    ejemplo({ nivel: 1, titulo: 'Media geométrica', enunciado: '¿Cuál es la media geométrica de 2 y 8?', datos: [D_GEO],
      solucion: [e1('Se busca un número que, multiplicado por sí mismo, dé lo mismo que 2 × 8.', ['2 × 8 = 16', SEP, V('G'), ' = ', { raiz: '16' }, ' = ', V('4')])], respuesta: [V('G = 4')] }),
    ejemplo({ nivel: 1, titulo: 'El centro de un intervalo', enunciado: 'Una tabla agrupa estaturas de 150 a 160 cm. ¿Qué valor representa a todo ese intervalo?', datos: [D_MARCA],
      solucion: [e1('Está a mitad de camino entre los dos límites.', ['(150 + 160) ÷ 2 = ', O('155')])], respuesta: [O('155 cm')] }),
    ejemplo({ nivel: 1, titulo: 'Los puntos de un aula', enunciado: 'Un aula de 25 alumnos tiene nota media 13. ¿Cuántos puntos suman todas las notas?', datos: [D_MEDIA],
      solucion: [e1('Es como si cada uno de los 25 tuviera 13.', ['25 × 13 = 325'])], respuesta: ['325 puntos'] }),
    ejemplo({ nivel: 2, titulo: 'Tres cursos', enunciado: 'Las notas de un semestre son 12, 15 y 17, en cursos de 4, 3 y 1 créditos, en ese orden. ¿Cuál es el promedio ponderado?', datos: [D_W], figura: tablaPesos([12, 15, 17], [4, 3, 1], { sin: true }),
      solucion: [e1('Cada nota, por sus créditos.', ['12 × 4 + 15 × 3 + 17 × 1 = 110']), e1('Se divide entre los 8 créditos, no entre los 3 cursos.', ['110 ÷ 8 = ', V('13,75')])], respuesta: [V('13,75')] }),
    ejemplo({ nivel: 2, titulo: 'Subir y bajar', enunciado: 'Un ciclista sube 60 km a 30 km/h y baja los mismos 60 km a 60 km/h. ¿Cuál es su rapidez media en todo el recorrido?', datos: [D_RAP, 'tiempo = distancia ÷ rapidez'],
      solucion: [e1('Subir le toma 2 horas; bajar, 1 hora.', ['60 ÷ 30 = 2', SEP, '60 ÷ 60 = 1']), e1('Recorre 120 km en 3 horas.', ['120 ÷ 3 = ', V('40')])], respuesta: [V('40 km/h')] }),
    ejemplo({ nivel: 2, titulo: 'Dos compras de azúcar', enunciado: 'Una bodega compró 20 kg de azúcar a S/ 4 el kilo y 30 kg a S/ 6 el kilo. ¿Cuál es el precio medio de un kilo?', datos: [D_W],
      solucion: [e1('Se paga por cada compra según sus kilos.', ['4 × 20 + 6 × 30 = 260']), e1('Ese dinero, entre los 50 kilos:', ['260 ÷ 50 = ', V('5,2')])], respuesta: [V('S/ 5,20')] }),
    ejemplo({ nivel: 2, titulo: 'Un cuadrado con la misma área', enunciado: 'Un terreno rectangular mide 3 m por 12 m. ¿Cuánto mide el lado de un terreno cuadrado con la misma área?', datos: [D_GEO], figura: { pieza: PZ, datos: { escena: 'rectangulo', a: 12, b: 3 }, estado: {} },
      solucion: [e1('El área del rectángulo es 36 metros cuadrados. El lado del cuadrado, por sí mismo, debe dar lo mismo.', ['3 × 12 = 36', SEP, { raiz: '36' }, ' = ', V('6')])], respuesta: [V('6 m')] }),
    ejemplo({ nivel: 2, titulo: 'Datos agrupados', enunciado: 'El histograma presenta los minutos de espera en una posta. Estima la media.', datos: [D_MARCA, D_W], figura: histo([0, 10, 20, 30], [4, 6, 10], { xnombre: 'espera (min)' }),
      solucion: [e1('Los centros de los intervalos son 5, 15 y 25. Cada uno pesa los datos de su barra.', ['5 × 4 + 15 × 6 + 25 × 10 = 360']), e1('Son 20 datos. Es una estimación, porque no se sabe cuánto esperó cada uno.', ['360 ÷ 20 = ', V('18')])], respuesta: ['Cerca de ', V('18 min')] }),
    // Nivel 3. Letras: B, E, A, C, D.
    ejemplo({ nivel: 3, titulo: 'La media de la otra aula', enunciado: 'La media de 50 alumnos es 14,8. De ellos, 30 son de 5.º A y su media es 14. ¿Cuál es la media de los 20 de 5.º B?', datos: [D_MEDIA],
      alternativas: ['15,6', '16', '14,4', '320', '15,2'], correcta: '16', errores: { '15,6': 2 * 14.8 - 14, '14,4': (14.8 + 14) / 2, 320: 740 - 420, '15,2': 14.8 + 0.4 },
      solucion: [e1('Se pasa de medias a sumas, que sí se pueden restar.', ['50 × 14,8 = 740', SEP, '30 × 14 = 420']), e1('Lo que queda es de los 20 alumnos de 5.º B.', ['740 − 420 = 320', SEP, '320 ÷ 20 = ', V('16')])],
      explica: '**A** trata a las aulas como si fueran iguales: 2 × 14,8 − 14 = 15,6; **C** promedia 14,8 y 14: 14,4; **D** no divide la suma entre los 20 alumnos: 320, y **E** le suma a 14,8 la mitad de la diferencia: 15,2.', respuesta: [V('16')] }),
    ejemplo({ nivel: 3, titulo: 'Tres tramos iguales', enunciado: 'Un bus recorre tres tramos de 60 km cada uno: el primero a 20 km/h, el segundo a 30 km/h y el tercero a 60 km/h. ¿Cuál es su rapidez media?', datos: [D_RAP, 'tiempo = distancia ÷ rapidez'],
      alternativas: ['36,67 km/h', '110 km/h', '40 km/h', '60 km/h', '30 km/h'], correcta: '30 km/h', errores: { '36,67 km/h': 110 / 3, '110 km/h': 110, '40 km/h': (20 + 60) / 2, '60 km/h': 60 },
      solucion: [e1('En cada tramo tarda un tiempo distinto.', ['60 ÷ 20 = 3', SEP, '60 ÷ 30 = 2', SEP, '60 ÷ 60 = 1']), e1('Son 180 km en 6 horas.', ['180 ÷ 6 = ', V('30')])],
      explica: '**A** promedia las tres rapideces, aunque al más lento le dedica más horas: 110 ÷ 3 ≈ 36,67; **B** las suma: 110; **C** promedia la menor y la mayor: 40, y **D** da la del último tramo.', respuesta: [V('30 km/h')] }),
    ejemplo({ nivel: 3, titulo: 'De las medias a los números', enunciado: 'La media aritmética de dos números es 10 y su media geométrica es 8. ¿Cuánto es el mayor menos el menor?', datos: ['La media aritmética es la suma entre 2.', D_GEO],
      alternativas: ['12', '2', '16', '6', '18'], correcta: '12', errores: { 2: 10 - 8, 16: 16, 6: 16 - 10, 18: 10 + 8 },
      solucion: [e1('Las medias dan la suma y el producto de los dos números.', ['2 × 10 = 20', SEP, '8 × 8 = 64']), e1('Dos números que suman 20 y cuyo producto es 64: son 16 y 4.', ['16 − 4 = ', O('12')])],
      explica: '**B** resta las medias: 2; **C** da el número mayor, 16; **D** da cuánto se aleja el mayor de la media, 6, y **E** suma las medias: 18.', respuesta: [O('12')] }),
    ejemplo({ nivel: 3, titulo: 'El examen final', enunciado: 'Las dos prácticas pesan 1 cada una; el parcial, 2, y el final, 2. Rosa tiene 11, 13 y 12, en ese orden. ¿Qué nota necesita en el final para un promedio de 14?', datos: [D_W],
      alternativas: ['14', '20', '18', '36', '16'], correcta: '18', errores: { 14: 14, 20: 4 * 14 - 36, 36: 84 - 48, 16: 2 * 14 - 12 },
      solucion: [e1('Los pesos suman 6. Para un promedio de 14 hacen falta 84 puntos, y ya tiene 48.', ['14 × 6 = 84', SEP, '11 + 13 + 2 × 12 = 48']), e1('Los 36 que faltan los aporta el final, que cuenta dos veces.', ['84 − 48 = 36', SEP, '36 ÷ 2 = ', O('18')])],
      explica: '**A** repite el promedio que busca, 14; **B** ignora los pesos: 4 × 14 − 36 = 20; **D** olvida que el final pesa 2: 36, y **E** compensa solo el parcial: 2 × 14 − 12 = 16.', respuesta: [O('18')] }),
    ejemplo({ nivel: 3, titulo: 'La rapidez de regreso', enunciado: 'Un camión va de una ciudad a otra, a 120 km, con rapidez de 20 km/h. ¿Con qué rapidez debe regresar para que la rapidez media de todo el viaje sea 24 km/h?', datos: [D_RAP, 'tiempo = distancia ÷ rapidez'],
      alternativas: ['28 km/h', '22 km/h', '24 km/h', '30 km/h', '4 km/h'], correcta: '30 km/h', errores: { '28 km/h': 2 * 24 - 20, '22 km/h': (20 + 24) / 2, '24 km/h': 24, '4 km/h': 4 },
      solucion: [e1('El viaje completo son 240 km. A 24 km/h de media toma 10 horas, y la ida ya tomó 6.', ['240 ÷ 24 = 10', SEP, '120 ÷ 20 = 6']), e1('Le quedan 4 horas para los 120 km del regreso.', ['120 ÷ 4 = ', O('30')])],
      explica: '**A** trata la media como si fuera el punto medio de las dos rapideces: 2 × 24 − 20 = 28; **B** promedia 20 y 24: 22; **C** repite la media, y no alcanza, porque la ida fue más lenta; **E** da las horas que quedan, 4.', respuesta: [O('30 km/h')] }),
  ];

  const viajeFig = (tiempo, o = {}) => ({ escenas: [Object.assign({ escena: 'partes', zona: 0, hasta: tiempo ? 0 : undefined, partes: [{ t: '60 km/h', v: 1, sub: 'ida: 120 km' }, { t: '40 km/h', v: 1, sub: 'vuelta: 120 km' }], total: 'largo = distancia' }), tiempo ? { escena: 'partes', zona: 0, desde: 1, hasta: 2, partes: [{ t: '60 km/h', v: 2, sub: '2 horas' }, { t: '40 km/h', v: 3, sub: '3 horas' }], total: 'largo = tiempo' } : null, tiempo ? Object.assign({ escena: 'rectangulo', zona: 0, desde: 3, a: 9, b: 4, lado: 6 }, o) : null].filter(Boolean) });
  const ponderada = {
    id: 'ponderada', titulo: 'Cuando no todos cuentan igual', pregunta: '¿Qué hago si unos datos pesan más que otros?', temas: ['Medias ponderada, geométrica y armónica'], pieza: PZ,
    aprendizaje: 'La media reemplaza a todos los datos sin cambiar el total que importa: los puntos, el tiempo del viaje o el producto.',
    actividad: 'Cambiar los créditos de dos notas y ver hacia dónde se corre el promedio.',
    lee: { tarjetas: [
      { titulo: 'Cursos con créditos', texto: 'En la universidad cada curso tiene créditos. Uno de 4 créditos tiene más horas que uno de 2, así que su nota cuenta más en el promedio. El número que dice cuánto cuenta cada dato se llama peso.' },
      { titulo: 'Una tabla en equilibrio', texto: 'Imagina una tabla con marcas del 10 al 20. Sobre cada nota se pone una ficha por crédito. El triángulo es el único punto donde la tabla puede apoyarse sin caer hacia un lado: ese punto es el promedio ponderado.' },
      { titulo: 'Qué mirar al jugar', texto: 'Las notas son 12 y 18, y no cambian. Lo que cambias son sus créditos. Empieza con créditos iguales y después agrégale fichas a una sola nota: mira hacia qué lado se corre el triángulo.' },
    ] },
    juega: {
      pieza: PZ, consigna: 'Un alumno sacó 12 en un curso y 18 en otro. Pon fichas según los créditos de cada curso y mira dónde queda el promedio.',
      mision: { texto: 'Con 6 créditos en total, consigue un promedio ponderado de 16.', logrado: v => v.a === 2 && v.b === 4, bien: ['Listo: el promedio queda más cerca de la nota con más créditos.'], pista: 'El 16 está más cerca del 18: ese curso necesita más créditos.' },
      voz: 'El triángulo se va hacia donde hay más fichas.',
      leyenda: [{ s: O('x'), t: 'cada nota, en su marca' }, { s: I('w'), t: 'el peso: una ficha por crédito' }, { s: V('▲'), t: 'el promedio ponderado: el punto de equilibrio' }],
      controles: [{ id: 'a', etiqueta: 'Créditos del 12 (w)', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 }, { id: 'b', etiqueta: 'Créditos del 18 (w)', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 }],
      dibujo: v => tablaPesos([12, 18], [v.a, v.b]),
      lectura: v => { const S = 12 * v.a + 18 * v.b, p = S / (v.a + v.b); return [`${S} puntos entre `, I(v.a + v.b), ' créditos', ig(p), V(fm(p))]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una combi va a 60 km/h y regresa por el mismo camino a 40 km/h. ¿Cuál fue su rapidez media en todo el viaje?',
      datos: ['Cada tramo mide 120 km.', 'La rapidez media es la que haría todo el viaje en el mismo tiempo.'], voz: '¿En qué tramo pasó más tiempo?',
      opciones: [
        { id: 'c', texto: '48 km/h', correcta: true },
        { id: 'simple', texto: '50 km/h', error: 'AR14', siFuera: 'Es el promedio simple de 60 y 40. Serviría si hubiera ido el mismo tiempo a cada rapidez, pero a 40 km/h se demora más.' },
        { id: 'alrev', texto: '52 km/h', error: 'AT-INVIERTE', siFuera: 'Notaste que un tramo pesa más, pero es el otro: en el tramo lento la combi pasa más tiempo.' },
        { id: 'suma', texto: '100 km/h', error: 'AT-SUMA', siFuera: '60 + 40 da 100, pero la combi nunca fue tan rápido. Una media queda entre las dos rapideces.' },
      ],
      dibujo: { pieza: PZ, datos: viajeFig(false), estado: {} }, revelar: { pieza: PZ, datos: viajeFig(true), estado: { corte: 1 } },
      coincide: 'Coincide: 240 km en 5 horas. Como pasó más tiempo a 40 km/h, la media queda más cerca de 40.',
      noCoincide: 'Revisemos: ¿cuántas horas tarda la ida? ¿Y la vuelta?',
    },
    mira: {
      haz: ['Pasa los tramos a horas', 'Divide todo entre todo', 'Compara dos patios'],
      pieza: PZ, datos: viajeFig(true), voz: 'Pregunta siempre: ¿qué total tiene que conservarse?',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los dos tramos miden lo mismo, pero no duran lo mismo. La rapidez media reparte la distancia entre el tiempo.' },
        { estado: { corte: 1 }, texto: 'Cada barra es ahora el tiempo. A 40 km/h la combi pasa 3 horas, y a 60 km/h, 2: la rapidez lenta pesa más.', ecuacion: ['120 ÷ 60 = 2', SEP, '120 ÷ 40 = 3'] },
        { estado: { corte: 2 }, texto: 'Todo el camino entre todo el tiempo. Cuando las distancias son iguales, este promedio se llama media armónica.', ecuacion: ['240 ÷ 5 = ', V('48')] },
        { estado: { corte: 3 }, texto: 'Otro total que se conserva es un producto. El cuadrado de lado 6 tiene la misma área que el rectángulo de 4 por 9: 6 es la media geométrica de 4 y 9.', ecuacion: ['4 × 9 = 36', SEP, { raiz: '36' }, ' = ', V('6')] },
      ],
    },
    regla: {
      texto: 'En la media ponderada, cada dato se multiplica por su peso y la suma se divide entre la suma de los pesos. La armónica, H, promedia rapideces en distancias iguales: con 60 y 40 km/h da 48. La geométrica, G, es el lado del cuadrado con la misma área que un rectángulo: con lados 4 y 9 da 6.',
      ecuacion: [xb, ' = ', fr(['suma de ', O('x'), ' × ', I('w')], ['suma de ', I('w')]), SEP, V('16'), ' = ', fr(['12 × 2 + 18 × 4'], '2 + 4'), SEP, V('H'), ' = ', fr('2ab', 'a + b'), SEP, V('G'), ' = ', { raiz: 'ab' }],
      condicion: 'los pesos son positivos y dicen cuánto cuenta cada dato. Las cuentas de H y G son para dos números positivos, a y b; si las distancias son distintas, H no sirve: se divide la distancia total entre el tiempo total.',
      voz: 'Primero los pesos; después, la cuenta.', dibujo: tablaPesos([12, 18], [2, 4]),
    },
    // INEI, Informe técnico de precios n.º 02 (enero 2025; PDF abierto el 22 dic 2026), cuadro nacional: Alimentos y Bebidas
    // no Alcohólicas, ponderación 23,928; 02.1.3 Cerveza… (no se usa); 01.1.1 Pan y cereales 4,438; 01.1.6 Frutas 2,637.
    mundo: {
      hecho: 'No todas las compras pesan igual en los precios',
      parrafos: ['Cada mes, el INEI informa cuánto subieron los precios en el país. No promedia todo como si fuera igual: cada compra pesa según cuánto gastan en ella las familias.', 'En la cuenta nacional, los alimentos y las bebidas no alcohólicas pesan casi 24 de cada 100. Dentro de ellos, el pan y los cereales pesan 4,4 y las frutas, 2,6.'],
      pregunta: { texto: 'Un mes, el precio del pan y los cereales sube 10 % y el de las frutas también, 10 %. ¿Cuál empuja más hacia arriba el resultado?', opciones: [
        { id: 'c', texto: 'El pan y los cereales', correcta: true },
        { id: 'igual', texto: 'Los dos igual', error: 'AR15', siFuera: 'Subieron el mismo porcentaje, pero las familias gastan más en pan y cereales: ese aumento pesa más.' },
        { id: 'frutas', texto: 'Las frutas', error: 'AT-INVIERTE', siFuera: 'Las frutas pesan menos en el gasto: 2,6 contra 4,4.' }],
        porque: 'A igual aumento, empuja más el que tiene más peso.' },
      fuente: 'INEI, Variación de los indicadores de precios de la economía, enero de 2025, ponderaciones del cuadro nacional (inei.gob.pe)',
      // https://www.inei.gob.pe/media/MenuRecursivo/boletines/02informetecnicovariaciondelosindicadoresdepreciosdelaeconomiaenero2025.pdf
    },
    ejemplos: EJ4,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const q = hasta(() => casoViaje(r, ['Un bote', 'Una moto']));
          return { enunciado: `${q.quien} recorre ${q.d} km a ${q.a} km/h y regresa por la misma ruta a ${q.b} km/h. ¿Cuál es su rapidez media en todo el viaje?`, datos: [D_RAP, 'tiempo = distancia ÷ rapidez'],
            pasos: pasos('Piden una sola rapidez que haga todo el viaje en el mismo tiempo.', `Son dos tramos de ${q.d} km, con rapideces distintas.`, 'Se halla cuánto dura cada tramo. La rapidez media es toda la distancia entre todo el tiempo.', e1('Los dos tiempos y el reparto:', [`${q.d} ÷ ${q.a} = ${q.t1}`, SEP, `${q.d} ÷ ${q.b} = ${q.t2}`, SEP, `${2 * q.d} ÷ ${q.t1 + q.t2} = `, V(fm(q.h))]), `Queda más cerca de ${Math.min(q.a, q.b)}, la más lenta, porque a esa rapidez pasó más tiempo. El promedio simple, ${fm((q.a + q.b) / 2)}, sería demasiado.`), respuesta: [V(`${fm(q.h)} km/h`)] };
        }
        if (t === 2) {
          const q = hasta(() => casoClases(r));
          return { enunciado: `El histograma presenta cuántos minutos demoran ${q.n} trabajadores en llegar. Estima la media.`, datos: [D_MARCA, D_W], dibujo: histo(q.lim, q.f, { xnombre: 'demora (min)' }),
            pasos: pasos('Piden una media, pero no se conoce cada dato: solo cuántos hay en cada intervalo.', [`Los centros de los intervalos son `, O(q.marcas.join(', ')), '.'], 'A cada dato se le pone el valor del centro de su intervalo. Cada centro pesa los datos de su barra.', e1('Cada centro por su peso, entre todos los datos:', [q.marcas.map((m, i) => `${m} × ${q.f[i]} = ${fm(m * q.f[i])}`).join(SEP), SEP, `suma: ${fm(q.m * q.n)}`, SEP, `${fm(q.m * q.n)} ÷ ${q.n} = `, V(fm(q.m))]), 'Es una estimación: los datos verdaderos pueden estar a un lado o al otro de cada centro.'), respuesta: ['Cerca de ', V(`${fm(q.m)} min`)] };
        }
        if (t === 3) {
          const q = casoGeo(r, [1, 4, 7, 9]);
          return { enunciado: `Un terreno rectangular mide ${q.a} m por ${q.b} m. ¿Cuánto mide el lado de un cuadrado con la misma área?`, datos: [D_GEO],
            pasos: pasos('Piden un lado que reemplace a los dos sin cambiar el área.', [`Los lados son `, O(`${q.a} m`), ' y ', O(`${q.b} m`), '.'], 'El área es un producto. El número que, multiplicado por sí mismo, da ese producto es la media geométrica.', e1('El área y su raíz:', [`${q.a} × ${q.b} = ${q.a * q.b}`, SEP, { raiz: String(q.a * q.b) }, ' = ', V(q.g)]), `Comprueba: ${q.g} por ${q.g} da ${q.g * q.g}. La media simple, ${fm((q.a + q.b) / 2)}, daría un terreno más grande.`), respuesta: [V(`${q.g} m`)] };
        }
        const q = hasta(() => casoGrupos(r, ['turnos', 'arroz'])), S1 = q.n1 * q.m1, S2 = q.n2 * q.m2;
        return { enunciado: `${q.cx.en(q.n1, q.m1, q.n2, q.m2)} ${q.cx.pide}`, datos: [D_W],
          pasos: pasos('Piden la media de los dos grupos juntos.', ['Los datos son ', O(fm(q.m1)), ' y ', O(fm(q.m2)), '; sus pesos, ', I(q.n1), ' y ', I(q.n2), ` ${q.cx.w}.`], `Los grupos no tienen el mismo tamaño, así que cada ${q.cx.dato} cuenta según cuántos ${q.cx.w} hay.`, e1('Cada dato por su peso, entre la suma de los pesos:', [`${fm(q.m1)} × ${q.n1} + ${fm(q.m2)} × ${q.n2} = ${fm(S1 + S2)}`, SEP, `${fm(S1 + S2)} ÷ ${q.n1 + q.n2} = `, V(fm(q.p))]), `Queda más cerca de ${fm(q.n1 > q.n2 ? q.m1 : q.m2)}, que tiene más ${q.cx.w}. El promedio simple daría ${fm((q.m1 + q.m2) / 2)}.`), respuesta: [V(q.cx.u + fm(q.p) + (q.cx.dato === 'edad' ? ' años' : ''))] };
      },
    },
    // Tipos (semilla % 4): 0 dos grupos · 1 ida y vuelta (armónica) · 2 datos agrupados · 3 producto (geométrica).
    ahoraTu: {
      pieza: PZ, voz: '¿Quién pesa más, y por qué?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => casoViaje(r, ['Un camión', 'Una ciclista', 'Un bus'].filter(z => z !== 'Una ciclista')), q => opciones(q.h, [
            { id: 'simple', valor: (q.a + q.b) / 2, error: 'AR14', siFuera: v => `Promediar parece natural, pero ${v} serviría solo si hubiera pasado el mismo tiempo a cada rapidez. Tarda ${q.t1} h en un tramo y ${q.t2} h en el otro.` },
            { id: 'alrev', valor: exacto((q.a * q.t2 + q.b * q.t1) / (q.t1 + q.t2)) ? (q.a * q.t2 + q.b * q.t1) / (q.t1 + q.t2) : NaN, error: 'AT-INVIERTE', siFuera: v => `Pesar las rapideces está bien, pero ${v} cruza los tiempos. A la rapidez más lenta le toca el tiempo más largo.` },
            { id: 'tramo', valor: exacto(q.d / (q.t1 + q.t2)) ? q.d / (q.t1 + q.t2) : NaN, error: 'AT-TOTAL', siFuera: v => `El tiempo total está bien, pero ${v} usa solo un tramo de ${q.d} km. Entre ida y vuelta son ${2 * q.d} km.` },
            { id: 'suma', valor: q.a + q.b, error: 'AT-SUMA', siFuera: v => `${v} suma las rapideces. Nunca fue tan rápido: la media queda entre las dos.` },
          ], v => `${fm(v)} km/h`));
          return { pregunta: `${q.quien} recorre ${q.d} km a ${q.a} km/h y vuelve por el mismo camino a ${q.b} km/h. ¿Cuál es su rapidez media en todo el viaje?`, datos: [D_RAP, 'tiempo = distancia ÷ rapidez'], opciones: ops,
            solucion: { texto: `Tarda ${q.t1} h en un tramo y ${q.t2} h en el otro. Toda la distancia, entre todo el tiempo.`, ecuacion: [`${2 * q.d} ÷ ${q.t1 + q.t2} = `, V(fm(q.h))] } };
        }
        if (t === 2) {
          const { c: q, ops } = conOpciones(() => casoClases(r), q => { const izq = pond(q.lim.slice(0, 4), q.f); return opciones(q.m, [
            { id: 'simple', valor: media(q.marcas), error: 'AR15', siFuera: v => `Los centros están bien, pero ${v} los promedia como si cada intervalo tuviera los mismos datos. Cada uno pesa lo que dice su barra.` },
            { id: 'izq', valor: izq, error: 'AT-MARCA', siFuera: v => `Usaste bien los pesos, pero ${v} toma el límite izquierdo de cada intervalo. Lo representa su centro.` },
            { id: 'der', valor: izq + q.a, error: 'AT-MARCA', siFuera: v => `Usaste bien los pesos, pero ${v} toma el límite derecho de cada intervalo. Lo representa su centro.` },
            { id: 'moda', valor: q.marcas[q.f.indexOf(Math.max(...q.f))], error: 'AT-MODA', siFuera: v => `${v} es el centro de la barra más alta. Las otras barras también cuentan.` },
          ], v => `${fm(v)} min`); });
          return { pregunta: `El histograma presenta cuántos minutos estudian al día ${q.n} alumnos. ¿Cuál es la media estimada?`, datos: [D_MARCA, D_W], dibujo: histo(q.lim, q.f, { xnombre: 'estudio (min)' }), opciones: ops,
            solucion: { texto: `Los centros son ${q.marcas.join(', ')}, y cada uno pesa los datos de su barra.`, ecuacion: [q.marcas.map((m, i) => `${m} × ${q.f[i]} = ${fm(m * q.f[i])}`).join(SEP), SEP, `suma: ${fm(q.m * q.n)}`, SEP, `${fm(q.m * q.n)} ÷ ${q.n} = `, V(fm(q.m))] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoGeo(r, [3, 5, 6, 8, 10, 11]), q => opciones(q.g, [
            { id: 'arit', valor: (q.a + q.b) / 2, error: 'AT-MEDIA-PRODUCTO', siFuera: v => `${v} es la media simple: conserva la suma de los lados. Con ${v} de lado, el área sería mayor.` },
            { id: 'prod', valor: q.a * q.b, error: 'AT-TOTAL', siFuera: v => `${v.replace(' m', '')} es el área, en metros cuadrados. Falta el lado que, por sí mismo, dé esa área.` },
            { id: 'mitad', valor: q.a * q.b / 2, error: 'AT-RAIZ', siFuera: v => `El producto está bien, pero ${v} lo parte entre 2. Sacar raíz no es dividir entre 2.` },
            { id: 'cuarto', valor: q.a * q.b / 4, error: 'AT-RAIZ', siFuera: v => `${v} reparte el área entre los cuatro lados. El área es lado por lado.` },
          ], v => `${fm(v)} m`));
          return { pregunta: `Una chacra rectangular mide ${q.a} m por ${q.b} m. ¿Cuánto mide el lado de una chacra cuadrada con la misma área?`, datos: [D_GEO], opciones: ops,
            solucion: { texto: 'El lado, por sí mismo, tiene que dar la misma área que el rectángulo.', ecuacion: [`${q.a} × ${q.b} = ${q.a * q.b}`, SEP, { raiz: String(q.a * q.b) }, ' = ', V(q.g)] } };
        }
        const { c: q, ops } = conOpciones(() => casoGrupos(r, ['aulas', 'papas']), q => opciones(q.p, [
          { id: 'simple', valor: (q.m1 + q.m2) / 2, error: 'AR15', siFuera: v => `${v} promedia ${fm(q.m1)} y ${fm(q.m2)} como si los grupos fueran iguales. Hay ${q.n1} y ${q.n2} ${q.cx.w}: el más grande pesa más.` },
          { id: 'cruz', valor: exacto(pond([q.m1, q.m2], [q.n2, q.n1])) ? pond([q.m1, q.m2], [q.n2, q.n1]) : NaN, error: 'AT-INVIERTE', siFuera: v => `Usar pesos está bien, pero ${v} los cruza: a cada ${q.cx.dato} le corresponden sus propios ${q.cx.w}.` },
          { id: 'suma', valor: q.m1 + q.m2, error: 'AT-SUMA', siFuera: v => `${v} suma los dos datos. Una media nunca pasa del mayor, que es ${fm(Math.max(q.m1, q.m2))}.` },
          { id: 'mayor', valor: q.n1 > q.n2 ? q.m1 : q.m2, error: 'AT-SOLO-MAYOR', siFuera: v => `${v} es el dato del grupo más grande. El otro grupo pesa menos, pero también cuenta.` },
        ], v => `${q.cx.u}${fm(v)}`));
        return { pregunta: `${q.cx.en(q.n1, q.m1, q.n2, q.m2)} ${q.cx.pide}`, datos: [D_W], opciones: ops,
          solucion: { texto: `Cada ${q.cx.dato} cuenta según sus ${q.cx.w}.`, ecuacion: [`${fm(q.m1)} × ${q.n1} + ${fm(q.m2)} × ${q.n2} = ${fm(q.p * (q.n1 + q.n2))}`, SEP, `${fm(q.p * (q.n1 + q.n2))} ÷ ${q.n1 + q.n2} = `, V(fm(q.p))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 5: cuartiles y percentiles ----------
  // Objeto: una fila de alumnos, del más bajo al más alto. Cambia: cuántos hay en la fila. · Permanece: el orden y que haya
  // cuatro grupos. · Progresa: los cortes caen sobre un alumno o entre dos. · Se reserva: el percentil (Predice).
  // Debe verse: en cada uno de los cuatro grupos queda la misma cantidad de alumnos.
  const D_Q = 'El cuartil k está en el lugar k × (n + 1) ÷ 4 de los datos ordenados.';
  const D_ENTRE = 'Si el lugar cae entre dos datos, se avanza entre ellos la parte decimal del lugar.';
  const D_P = 'El percentil k deja por debajo cerca del k % de los datos ordenados.';
  const D_RIC = 'rango intercuartil = Q₃ − Q₁';
  const Qk = k => H(['', 'Q₁', 'Q₂', 'Q₃'][k]);
  const ESTAT = [148, 150, 153, 155, 158, 160, 163, 165, 168, 171, 174];
  const OCHO = [148, 150, 154, 157, 160, 163, 165, 169];
  const lug = (n, k) => k * (n + 1) / 4;
  const filaFig = (xs, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'fila', nombre: 'x: estatura (cm)', personas: xs.map((v, i) => ({ v, t: String(v), centro: !o.sin && [1, 2, 3].some(k => lug(xs.length, k) === i + 1) })), cortes: o.sin ? [] : [1, 2, 3].map(k => ({ en: lug(xs.length, k), t: ['', 'Q₁', 'Me', 'Q₃'][k] })) }, o.mas || {}), estado: {} });
  // Lo que daría el mismo cuartil con otras maneras usuales de elegir el lugar: la mediana de cada mitad, el lugar
  // 1 + k(n − 1)/4 y el lugar kn/4 (si es entero, entre ese dato y el siguiente; si no, el dato siguiente).
  const otrosConvenios = (o, k) => { const n = o.length, m = Math.floor(n / 2), mitad = k === 1 ? o.slice(0, m) : o.slice(n - m), l = k * n / 4; return [mediana(mitad), enLugar(o, 1 + k * (n - 1) / 4), entero(l) ? (o[l - 1] + o[l]) / 2 : o[Math.ceil(l) - 1]]; };
  const AVISO_Q = ' Con otra manera de elegir el lugar sí saldría ese valor; aquí se usa la de los Datos.';
  const donde = l => (entero(l) ? `sobre el ${l}.º` : `entre el ${Math.floor(l)}.º y el ${Math.ceil(l)}.º`);
  const CTX5 = {
    paginas: { en: n => `${n} alumnos anotaron cuántas páginas leyeron en la semana`, u: 'páginas', lo: 6, hi: 60 },
    concurso: { en: n => `Estos son los puntajes de ${n} equipos en un concurso`, u: 'puntos', lo: 8, hi: 70 },
    cafe: { en: n => `${n} recolectores anotaron cuántos kilos de café juntaron en un día`, u: 'kg', lo: 20, hi: 90 },
    pacientes: { en: n => `En una posta se anotó la edad de ${n} pacientes`, u: 'años', lo: 5, hi: 80 },
  };
  // n datos distintos y separados (saltos múltiplos de `paso`), desordenados.
  function filaAzar(r, ids, ns, paso) { const cx = CTX5[r.de(ids)], n = r.de(ns), o = [r.ent(cx.lo, cx.lo + 6)]; while (o.length < n) o.push(o[o.length - 1] + paso * r.ent(1, paso === 1 ? 7 : 2)); return o[n - 1] <= cx.hi ? { cx, n, o, xs: mezclar(r, o) } : null; }
  function casoQ(r, ids) { const q = filaAzar(r, ids, [7, 11], 1); if (!q) return null; q.k = r.de([1, 3]); q.l = lug(q.n, q.k); q.r = q.o[q.l - 1]; return q; }
  function casoQi(r, ids) { const q = filaAzar(r, ids, [6, 8, 9, 10], 4); if (!q) return null; q.k = r.de([1, 3]); q.l = lug(q.n, q.k); q.i = Math.floor(q.l); q.d = q.l - q.i; q.a = q.o[q.i - 1]; q.b = q.o[q.i]; q.r = q.a + q.d * (q.b - q.a); return q; }
  function casoRIC(r, ids) { const q = filaAzar(r, ids, [7, 11], 1); if (!q) return null; q.l1 = lug(q.n, 1); q.l3 = lug(q.n, 3); q.q1 = q.o[q.l1 - 1]; q.q3 = q.o[q.l3 - 1]; q.r = q.q3 - q.q1; return q; }
  const PRUEBAS = { simulacro: ['un simulacro de admisión', 'postulantes', 'sacaron'], mate: ['una prueba de matemática', 'alumnos', 'sacaron'], olimp: ['una olimpiada de química', 'participantes', 'sacaron'], ingles: ['un examen de inglés', 'personas', 'sacaron'] };
  function casoP(r, ids) { const N = r.de([200, 300, 400, 600, 800, 1200]), p = r.de([55, 60, 65, 70, 75, 85, 90, 95]), mas = r() < 0.4; return { N, p, mas, t: PRUEBAS[r.de(ids)], r: (mas ? 100 - p : p) * N / 100 }; }

  comprobar('ejemplos de la idea 5', [[cuartil([4, 6, 9, 11, 14, 18, 20], 1), 6], [lug(11, 3), 9], [200 * 0.9, 180], [20 - 12, 8], [80 / 4, 20], [cuartil([15, 8, 20, 11, 9, 17, 12], 3), 17], [cuartil([2, 5, 9, 10, 13, 16, 20, 22], 1), 6], [cuartil([3, 6, 10, 12, 15, 18, 22, 26, 30], 3), 24], [cuartil([5, 8, 12, 15, 19, 24, 30], 3) - cuartil([5, 8, 12, 15, 19, 24, 30], 1), 16], [60 * 20 / 100, 12],
    [cuartil([8, 8, 8, 11, 11, 11, 11, 11, 14, 14, 14, 14, 14, 14, 18, 18, 18, 18, 18], 3) - cuartil([8, 8, 8, 11, 11, 11, 11, 11, 14, 14, 14, 14, 14, 14, 18, 18, 18, 18, 18], 1), 7], [cuartil([3, 6, 10, 11, 14, 16, 20, 24], 1), 7], [0.15 * 240 + 0.15 * 160, 60], [8 * 2, 16], [18 + 1.5 * 8, 30]]);
  const EJ5 = [
    ejemplo({ nivel: 1, titulo: 'El segundo de siete', enunciado: 'Siete puntajes ordenados son 4, 6, 9, 11, 14, 18 y 20. ¿Cuál es el primer cuartil?', datos: [D_Q],
      solucion: [e1('Son siete datos y se pide el cuartil 1. Primero se halla su lugar.', ['1 × (7 + 1) ÷ 4 = ', H('2')]), e1('El dato del 2.º lugar es 6: deja uno detrás y cinco delante.')], respuesta: [H('Q₁ = 6')] }),
    ejemplo({ nivel: 1, titulo: 'En qué lugar está', enunciado: 'Once alumnos se ordenan por estatura. ¿En qué lugar de la fila está el tercer cuartil?', datos: [D_Q],
      solucion: [e1('Se reemplaza k por 3 y n por 11.', ['3 × (11 + 1) ÷ 4 = ', H('9')])], respuesta: ['En el ', H('9.º lugar')] }),
    ejemplo({ nivel: 1, titulo: 'Percentil 90', enunciado: 'En un concurso de 200 personas, Ana quedó en el percentil 90. ¿Cuántas personas, más o menos, sacaron menos puntaje que ella?', datos: [D_P],
      solucion: [e1('Por debajo de ella está cerca del 90 % de las 200 personas.', ['0,90 × 200 = ', '180'])], respuesta: ['Unas 180 personas'] }),
    ejemplo({ nivel: 1, titulo: 'Lo que ocupa la mitad central', enunciado: 'En un grupo, Q₁ es 12 puntos y Q₃ es 20 puntos. ¿Cuánto vale el rango intercuartil?', datos: [D_RIC],
      solucion: [e1('Entre los dos cuartiles está la mitad central de los datos. Se mide cuánto hay de uno al otro.', [H('20'), ' − ', H('12'), ' = 8'])], respuesta: ['8 puntos'] }),
    ejemplo({ nivel: 1, titulo: 'La cuarta parte', enunciado: 'El primer cuartil de los puntajes de 80 alumnos es 14. ¿Cuántos alumnos, más o menos, sacaron 14 o menos?', datos: ['Q₁ separa la cuarta parte más baja de los datos.'],
      solucion: [e1('La cuarta parte de 80:', ['80 ÷ 4 = 20'])], respuesta: ['Unos 20 alumnos'] }),
    ejemplo({ nivel: 2, titulo: 'Primero, ordenar', enunciado: 'Los puntajes de siete equipos fueron 15, 8, 20, 11, 9, 17 y 12. ¿Cuál es el tercer cuartil?', datos: [D_Q],
      solucion: [e1('El lugar se cuenta en la lista ordenada.', ['8, 9, 11, 12, 15, 17, 20']), e1('Tercer cuartil de siete datos:', ['3 × (7 + 1) ÷ 4 = 6']), e1('En el 6.º lugar está el 17.')], respuesta: [H('Q₃ = 17')] }),
    ejemplo({ nivel: 2, titulo: 'Entre dos datos', enunciado: 'Ocho datos ordenados son 2, 5, 9, 10, 13, 16, 20 y 22. ¿Cuánto vale el primer cuartil?', datos: [D_Q, D_ENTRE],
      solucion: [e1('El lugar no es entero: cae entre el 2.º dato y el 3.º, a un cuarto del camino.', ['1 × (8 + 1) ÷ 4 = 2,25']), e1('Del 5 al 9 hay 4. Se avanza 0,25 de eso.', ['5 + 0,25 × 4 = ', H('6')])], respuesta: [H('Q₁ = 6')] }),
    ejemplo({ nivel: 2, titulo: 'Justo a la mitad', enunciado: 'Nueve datos ordenados son 3, 6, 10, 12, 15, 18, 22, 26 y 30. ¿Cuánto vale el tercer cuartil?', datos: [D_Q, D_ENTRE],
      solucion: [e1('El lugar cae entre el 7.º y el 8.º.', ['3 × (9 + 1) ÷ 4 = 7,5']), e1('Del 22 al 26 hay 4, y se avanza la mitad.', ['22 + 0,5 × 4 = ', H('24')])], respuesta: [H('Q₃ = 24')] }),
    ejemplo({ nivel: 2, titulo: 'De la lista al rango', enunciado: 'Siete viajes duraron 5, 8, 12, 15, 19, 24 y 30 minutos. ¿Cuál es el rango intercuartil?', datos: [D_Q, D_RIC],
      solucion: [e1('Con siete datos, Q₁ está en el 2.º lugar y Q₃, en el 6.º: son 8 y 24.', ['24 − 8 = 16'])], respuesta: ['16 min'] }),
    ejemplo({ nivel: 2, titulo: 'Un lugar para el percentil', enunciado: 'Diecinueve puntajes están ordenados de menor a mayor. ¿Qué lugar ocupa el percentil 60?', datos: ['El percentil k está en el lugar k × (n + 1) ÷ 100.'],
      solucion: [e1('Es la misma cuenta que en los cuartiles, pero con cien partes.', ['60 × (19 + 1) ÷ 100 = ', H('12')])], respuesta: ['El ', H('12.º lugar')] }),
    // Nivel 3. Letras: D, C, B, A, E.
    ejemplo({ nivel: 3, titulo: 'Cuartiles desde una tabla', enunciado: 'La tabla da los puntajes de 19 alumnos. ¿Cuál es el rango intercuartil?', datos: [D_Q, D_RIC], figura: { pieza: 'arit-tabla', datos: { columnas: [{ t: 'puntaje', color: 'o' }, { t: 'f', color: 'i' }], filas: [['8', '3'], ['11', '5'], ['14', '6'], ['18', '5']].map(([a, b]) => [{ t: a, color: 'o' }, { t: b, color: 'i' }]), cabeza: true, filasMax: 4 }, estado: {} },
      alternativas: ['10', '3', '4', '7', '18'], correcta: '7', errores: { 10: 18 - 8, 3: 14 - 11, 4: 18 - 14, 18: 18 },
      solucion: [e1('Los lugares de los dos cuartiles, con 19 datos:', ['1 × 20 ÷ 4 = 5', SEP, '3 × 20 ÷ 4 = 15']), e1('Contando desde el menor, los puestos 4 a 8 tienen 11, y los puestos 15 a 19, 18.', [H('18'), ' − ', H('11'), ' = 7'])],
      explica: '**A** resta el mayor y el menor: 18 − 8 = 10; **B** resta la mediana y Q₁: 14 − 11 = 3; **C** resta Q₃ y la mediana: 18 − 14 = 4, y **E** da Q₃ sin restar Q₁: 18.', respuesta: ['7 puntos'] }),
    ejemplo({ nivel: 3, titulo: 'El dato escondido', enunciado: 'Ocho datos ordenados son 3, 6, a, 11, 14, 16, 20 y 24. Su primer cuartil es 7. ¿Cuánto vale a?', datos: [D_Q, D_ENTRE, 'a es el dato que no se conoce.'],
      alternativas: ['7', '9', '10', '4', '6,25'], correcta: '10', errores: { 7: 7, 9: 6 + 3, 4: 4, '6,25': 6 + 0.25 },
      solucion: [e1('Q₁ está en el lugar 2,25: un cuarto del camino entre el 6 y a.', ['1 × (8 + 1) ÷ 4 = 2,25']), e1('Ese cuarto mide 1, porque va de 6 a 7. El camino entero mide 4.', ['4 × (7 − 6) = 4', SEP, '6 + 4 = ', O('10')])],
      explica: '**A** toma el cuartil como si fuera el dato; **B** suma al 6 solo los tres cuartos que faltan después del 7: 6 + 3 = 9; **D** da la distancia entre 6 y a, 4, y **E** le suma 0,25 al 6, sin mirar la distancia: 6,25.', respuesta: [O('a = 10')] }),
    ejemplo({ nivel: 3, titulo: 'Dos sedes', enunciado: 'Un examen se tomó en dos sedes: 240 postulantes en una y 160 en la otra. Ingresan los que superan el percentil 85 de su sede. ¿Cuántos ingresan en total, más o menos?', datos: [D_P],
      alternativas: ['340', '60', '36', '15', '30'], correcta: '60', errores: { 340: 0.85 * 400, 36: 0.15 * 240, 15: 15, 30: (36 + 24) / 2 },
      solucion: [e1('Si el 85 % queda por debajo, por encima queda el 15 % de cada sede.', ['0,15 × 240 = 36', SEP, '0,15 × 160 = 24']), e1('Se juntan las dos sedes.', ['36 + 24 = 60'])],
      explica: '**A** da los que no ingresan: el 85 % de 400, que es 340; **C** cuenta solo la primera sede, 36; **D** da el porcentaje, 15, como si fueran personas, y **E** promedia las dos sedes en vez de sumarlas: 30.', respuesta: ['Unos 60 postulantes'] }),
    ejemplo({ nivel: 3, titulo: 'Cambiar todos los datos', enunciado: 'El rango intercuartil de unos puntajes es 8. A cada puntaje se le duplica y después se le suman 3 puntos. ¿Cuál es el nuevo rango intercuartil?'.replace('A cada puntaje se le duplica', 'Cada puntaje se duplica'), datos: [D_RIC],
      alternativas: ['16', '19', '8', '11', '22'], correcta: '16', errores: { 19: 2 * 8 + 3, 8: 8, 11: 8 + 3, 22: 2 * (8 + 3) },
      solucion: [e1('El orden no cambia, así que los dos cuartiles se transforman igual: se duplican y suben 3.'), e1('Al restar, los 3 puntos se van, porque están en los dos. El doble queda.', ['2 × 8 = 16'])],
      explica: '**B** le suma los 3 puntos también a la diferencia: 19; **C** cree que nada cambia; **D** solo suma 3: 11, y **E** suma 3 y después duplica: 22.', respuesta: ['16'] }),
    ejemplo({ nivel: 3, titulo: 'Un dato muy alejado', enunciado: 'En un grupo, Q₁ es 10 y Q₃ es 18. Un dato se llama atípico si es mayor que Q₃ más una vez y media el rango intercuartil. ¿Desde qué valor un dato alto es atípico?'.replace('¿Desde qué valor un dato alto es atípico?', '¿Qué valor hay que pasar para que un dato alto sea atípico?'), datos: [D_RIC],
      alternativas: ['26', '12', '22', '27', '30'], correcta: '30', errores: { 26: 18 + 8, 12: 1.5 * 8, 22: 10 + 12, 27: 1.5 * 18 },
      solucion: [e1('Primero el rango intercuartil, y después una vez y media.', ['18 − 10 = 8', SEP, '1,5 × 8 = 12']), e1('Eso se suma a Q₃.', ['18 + 12 = 30'])],
      explica: '**A** suma el rango una sola vez: 26; **B** da solo lo que se suma, 12; **C** lo suma a Q₁: 22, y **D** multiplica Q₃ por 1,5: 27.', respuesta: ['30'] }),
  ];

  const postul = { escena: 'fila', zona: 0, personas: Array.from({ length: 10 }, (_, i) => ({ v: 1, marca: i < 8 })) };
  const cuartiles = {
    id: 'cuartiles', titulo: 'Cuartiles y percentiles', pregunta: '¿En qué parte del grupo está cada uno?', temas: ['Cuartiles y percentiles'], pieza: PZ,
    aprendizaje: 'Los cuartiles parten la fila ordenada en cuatro grupos de igual cantidad; los percentiles, en cien. Dicen qué lugar ocupa alguien.',
    actividad: 'Agregar alumnos a una fila ordenada por estatura y ver dónde caen los tres cortes.',
    lee: { tarjetas: [
      { titulo: 'Una fila por estatura', texto: 'En educación física, los alumnos se forman del más bajo al más alto. El del centro tiene la estatura mediana: deja la misma cantidad de compañeros a cada lado. Con un solo corte, la fila queda dividida en dos.' },
      { titulo: 'Tres cortes', texto: ['Si se parte en cuatro grupos con la misma cantidad de alumnos, hacen falta tres cortes. Se llaman cuartiles: ', Qk(1), ', ', Qk(2), ' y ', Qk(3), '. El segundo es la mediana, ', Me, ', porque está al centro de la fila.'] },
      { titulo: 'Sobre un alumno o entre dos', texto: 'A veces un corte cae justo sobre un alumno: ese alumno no se cuenta en ningún grupo. Otras veces cae entre dos. Al jugar, agrega alumnos y fíjate dónde queda cada corte.' },
    ] },
    juega: {
      pieza: PZ, consigna: 'Esta fila va del más bajo al más alto. Agrega alumnos y mira dónde caen los tres cortes que la parten en cuatro grupos.',
      mision: { texto: 'Haz que Q₁ caiga justo sobre el 3.er alumno.', logrado: v => v.n === 11, bien: ['Listo: con 11 alumnos, los cortes caen en 3.º, 6.º y 9.º.'], pista: 'Con 7 alumnos, Q₁ cae sobre el 2.º. Agrega de uno en uno.' },
      voz: 'Los tres cortes se mueven juntos y dejan grupos iguales.',
      leyenda: [{ s: O('x'), t: 'la estatura de cada alumno, en centímetros' }, { s: 'n', t: 'cuántos alumnos hay en la fila' }, { s: Qk(1), t: 'el primer corte: deja la cuarta parte baja' }, { s: Me, t: 'la mediana, que es el segundo cuartil' }, { s: Qk(3), t: 'el tercer corte: deja la cuarta parte alta' }],
      controles: [{ id: 'n', etiqueta: 'Alumnos en la fila (n)', min: 5, max: 11, paso: 1, inicio: 5, decimales: 0 }],
      dibujo: v => filaFig(ESTAT.slice(0, v.n)),
      lectura: v => { const l = lug(v.n, 1); return ['n = ', String(v.n), ' → ', Qk(1), ` cae ${donde(l)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Luz rindió un simulacro junto con otros postulantes. En su hoja dice «percentil 80». ¿Qué significa?',
      datos: ['Rindieron 500 postulantes.', 'Los cuartiles parten la fila ordenada en 4 grupos; los percentiles, en 100.'], voz: 'Imagina a los 500 formados del menor puntaje al mayor.',
      opciones: [
        { id: 'c', texto: 'Unos 400 sacaron menos puntaje que ella', correcta: true },
        { id: 'acierto', texto: 'Acertó el 80 % de las preguntas', error: 'AT-PERCENTIL-NOTA', siFuera: 'El 80 parece una nota, pero no lo es: dice en qué lugar de la fila está Luz. Si el examen fue difícil, pudo acertar la mitad.' },
        { id: 'puesto', texto: 'Quedó en el puesto 80', error: 'AT-PERCENTIL-PUESTO', siFuera: 'Sí habla de un lugar, pero contado en 100 partes. De 500 personas, 80 de cada 100 son muchas más que 80.' },
        { id: 'menos', texto: 'Unos 80 sacaron menos puntaje que ella', error: 'AT-RELATIVA', siFuera: 'El lado está bien: habla de los que quedaron por debajo. Pero son 80 de cada 100, y rindieron 500.' },
      ],
      dibujo: { pieza: PZ, datos: { escenas: [Object.assign({}, postul, { personas: Array.from({ length: 10 }, () => ({ v: 1 })) }), { escena: 'nota', zona: 1, t: 'cada figura: 50 postulantes' }] }, estado: {} },
      revelar: { pieza: PZ, datos: { escenas: [Object.assign({}, postul, { cortes: [{ en: 8.5, t: 'Luz' }] }), { escena: 'nota', zona: 1, t: 'cada figura: 50 postulantes' }] }, estado: {} },
      coincide: 'Coincide: por debajo de Luz está cerca del 80 % de los 500.',
      noCoincide: 'Revisemos: si la fila se parte en 100 grupos iguales, ¿cuántas personas hay en cada uno?',
    },
    mira: {
      haz: ['Prueba con 8 alumnos', 'Marca la mitad central', 'Divide en 100 partes'],
      pieza: PZ, voz: 'Primero el lugar; después, el dato que está ahí.',
      datos: { escenas: [Object.assign(filaFig(ESTAT).datos, { zona: 0, hasta: 0 }), Object.assign(filaFig(OCHO).datos, { zona: 0, desde: 1, hasta: 1 }), Object.assign(filaFig(OCHO, { mas: { caja: { a: 2.25, b: 6.75 } } }).datos, { zona: 0, desde: 2, hasta: 2 }), Object.assign({}, postul, { desde: 3, cortes: [{ en: 8.5, t: 'P₈₀' }] })] },
      pasos: [
        { estado: { corte: 0 }, texto: ['Para hallar un cuartil se busca su lugar. Con 11 alumnos, el primero está en el 3.º: mide 153 cm.'], ecuacion: ['1 × (11 + 1) ÷ 4 = ', H('3')] },
        { estado: { corte: 1 }, texto: 'Con 8 alumnos el lugar cae entre el 2.º y el 3.º. Entre 150 y 154 hay 4 cm, y se avanza 0,25 de ellos.', ecuacion: ['1 × (8 + 1) ÷ 4 = 2,25', SEP, '150 + 0,25 × 4 = ', H('151')] },
        { estado: { corte: 2 }, texto: 'Entre el primer corte y el tercero está la mitad central del grupo. Cuánto mide esa zona se llama rango intercuartil.', ecuacion: ['164,5 − 151 = 13,5'] },
        { estado: { corte: 3 }, texto: 'El percentil hace lo mismo con 100 partes. El percentil 80 deja por debajo cerca del 80 % de la fila, sea cual sea la nota.', ecuacion: ['0,80 × 500 = 400'] },
      ],
    },
    regla: {
      texto: 'Con los datos ordenados, el cuartil k está en el lugar k por (n + 1), entre 4; el percentil k, igual, pero entre 100. Si el lugar es entero, el cuartil es ese dato; si no, se avanza entre los dos vecinos la parte decimal. El rango intercuartil, Q₃ − Q₁, mide lo que ocupa la mitad central.',
      ecuacion: ['lugar de ', Qk(1), ' = ', fr('1 × (n + 1)', '4'), SEP, H('3'), ' = ', fr('1 × (11 + 1)', '4'), SEP, Qk(1), ' = ', H('153')],
      condicion: 'los datos están ordenados de menor a mayor. Hay otras maneras de elegir el lugar, y con pocos datos pueden dar un valor algo distinto: aquí se usa siempre esta.',
      voz: 'Ordena, busca el lugar y lee el dato.', dibujo: filaFig(ESTAT),
    },
    // OMS, referencia de crecimiento 2007, estatura para la edad, tablas de percentiles (xlsx abiertos el 22 dic 2026), mes 204
    // (17 años): chicas P25 158,3; P50 162,9; P75 167,4. Chicos P25 170,0; P50 175,2; P75 180,3.
    mundo: {
      hecho: 'La estatura de los adolescentes se compara con percentiles',
      parrafos: ['Para saber si un adolescente crece como se espera, en los centros de salud se compara su estatura con una tabla de la Organización Mundial de la Salud. La tabla no da una sola estatura «correcta»: da percentiles.', 'Para las chicas de 17 años, el percentil 25 es 158,3 cm, el 50 es 162,9 cm y el 75 es 167,4 cm.'],
      pregunta: { texto: 'Según esa tabla, ¿qué parte de las chicas de 17 años mide entre 158,3 y 167,4 cm?', opciones: [
        { id: 'c', texto: 'La mitad', correcta: true },
        { id: 'tres', texto: 'Tres de cada cuatro', error: 'AT-F-ACUMULADA', siFuera: 'Esa es la parte que mide menos de 167,4\u00a0cm. Falta quitar a las que miden menos de 158,3.' },
        { id: 'cuarta', texto: 'La cuarta parte', error: 'AT-LADO', siFuera: 'La cuarta parte mide menos de 158,3\u00a0cm. Entre los dos valores hay dos cuartas partes.' }],
        porque: 'Son el primer cuartil y el tercero: entre ellos está la mitad central del grupo.' },
      fuente: 'OMS, estatura para la edad: who.int/tools/growth-reference-data-for-5to19-years/indicators/height-for-age',
      // https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators/height-for-age
    },
    ejemplos: EJ5,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4, ids = ['cafe', 'pacientes'];
        const NQ = q => ['', 'primer', '', 'tercer'][q.k];
        if (t === 1) {
          const q = hasta(() => casoQi(r, ids));
          return { enunciado: `${q.cx.en(q.n)}: ${listaT(q.o)}. ¿Cuál es el ${NQ(q)} cuartil?`, datos: [D_Q, D_ENTRE],
            pasos: pasos(`Piden el cuartil ${q.k}.`, `Son ${q.n} datos, y ya están ordenados.`, 'Se halla el lugar. Si sale con decimales, el cuartil está entre dos datos: se parte del menor y se avanza esa parte decimal de la distancia.', e1(`El lugar cae entre el ${q.i}.º y el ${q.i + 1}.º dato:`, [`${q.k} × (${q.n} + 1) ÷ 4 = ${fm(q.l)}`, SEP, `${q.a} + ${fm(q.d)} × ${q.b - q.a} = `, H(fm(q.r))]), `Queda entre ${q.a} y ${q.b}, como debe ser. No es uno de los datos, y está bien.`), respuesta: [Qk(q.k), ' = ', H(`${fm(q.r)} ${q.cx.u}`)] };
        }
        if (t === 2) {
          const q = casoP(r, ['olimp', 'ingles']);
          return { enunciado: `En ${q.t[0]} participaron ${q.N} personas. Diego quedó en el percentil ${q.p}. ¿Cuántas sacaron, más o menos, ${q.mas ? 'más' : 'menos'} puntaje que él?`, datos: [D_P],
            pasos: pasos(`Piden cuántas personas están por ${q.mas ? 'encima' : 'debajo'} de Diego.`, ['Diego está en el percentil ', H(q.p), `, y son ${q.N} personas.`], `El percentil dice qué porcentaje queda por debajo.${q.mas ? ' Los demás, hasta 100 %, quedan por encima.' : ''}`, e1('Ese porcentaje del total:', q.mas ? [`100 % − ${q.p} % = ${100 - q.p} %`, SEP, `${fm((100 - q.p) / 100)} × ${q.N} = ${fm(q.r)}`] : [`${fm(q.p / 100)} × ${q.N} = ${fm(q.r)}`]), `Es ${q.r > q.N / 2 ? 'más' : 'menos'} de la mitad de las ${q.N} personas, y tiene sentido: Diego está por encima del centro.`), respuesta: [`Unas ${fm(q.r)} personas`] };
        }
        if (t === 3) {
          const q = hasta(() => casoRIC(r, ids));
          return { enunciado: `${q.cx.en(q.n)}: ${listaT(q.xs)}. ¿Cuál es el rango intercuartil?`, datos: [D_Q, D_RIC],
            pasos: pasos('Piden cuánto ocupa la mitad central de los datos.', `Son ${q.n} datos sin ordenar.`, 'Se ordenan, se hallan los lugares del primer cuartil y del tercero, y se restan los datos que están ahí.', e1(`Ordenados, los lugares son el ${q.l1}.º y el ${q.l3}.º:`, [listaT(q.o), SEP, H(q.q3), ' − ', H(q.q1), ` = ${q.r}`]), `Es menos que la distancia entre el menor y el mayor, ${q.o[q.n - 1] - q.o[0]}: deja fuera las dos puntas.`), respuesta: [`${q.r} ${q.cx.u}`] };
        }
        const q = hasta(() => casoQ(r, ids));
        return { enunciado: `${q.cx.en(q.n)}: ${listaT(q.xs)}. ¿Cuál es el ${NQ(q)} cuartil?`, datos: [D_Q],
          pasos: pasos(`Piden el cuartil ${q.k}: el dato que deja la cuarta parte ${q.k === 1 ? 'por debajo' : 'por encima'}.`, `Son ${q.n} datos y no están ordenados.`, 'Se ordenan de menor a mayor, se halla el lugar del cuartil y se lee el dato que está ahí.', e1('La lista ordenada y el lugar:', [listaT(q.o), SEP, `${q.k} × (${q.n} + 1) ÷ 4 = ${q.l}`]), `En el ${q.l}.º lugar está el ${q.r}: por debajo ${q.l === 2 ? 'queda 1' : `quedan ${q.l - 1}`} y por encima, ${q.n - q.l}.`), respuesta: [Qk(q.k), ' = ', H(`${q.r} ${q.cx.u}`)] };
      },
    },
    // Tipos (semilla % 4): 0 cuartil sobre un dato · 1 cuartil entre dos datos · 2 cuántos deja un percentil · 3 rango intercuartil.
    ahoraTu: {
      pieza: PZ, voz: 'Ordena primero. ¿En qué lugar cae?',
      generar(s) {
        const r = azar(s), t = s % 4, ids = ['paginas', 'concurso'], NQ = q => ['', 'primer', '', 'tercer'][q.k];
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => casoQi(r, ids), q => opciones(q.r, [
            { id: 'abajo', valor: q.a, error: 'AT-REDONDEA-LUGAR', siFuera: v => `Hallaste bien el lugar, ${fm(q.l)}, pero ${v} se queda en el ${q.i}.º dato. Falta avanzar la parte decimal.` },
            { id: 'arriba', valor: q.b, error: 'AT-REDONDEA-LUGAR', siFuera: v => `Hallaste bien el lugar, ${fm(q.l)}, pero ${v} salta hasta el ${q.i + 1}.º dato. Se avanza solo la parte decimal.` },
            { id: 'medio', valor: (q.a + q.b) / 2, error: 'AT-PUNTO-MEDIO', siFuera: v => `Los dos vecinos están bien, pero ${v} es su punto medio. El lugar es ${fm(q.l)}: se avanza ${fm(q.d)} del camino.` },
            { id: 'suma', valor: q.a + q.d, error: 'AT-SUMA', siFuera: v => `${v} le suma ${fm(q.d)} al dato. Se avanza ${fm(q.d)} de la distancia, que es ${q.b - q.a}.` },
            { id: 'otro', valor: cuartil(q.o, 4 - q.k), error: 'AT-CUAL', siFuera: v => `${v} es el otro cuartil, el ${q.k === 1 ? 'tercero' : 'primero'}. Aquí k vale ${q.k}.` },
          ], v => `${fm(v)} ${q.cx.u}`));
          const otros = otrosConvenios(q.o, q.k); ops.forEach(o => { if (!o.correcta && otros.some(w => Math.abs(w - o._v) < 1e-9)) o.siFuera += AVISO_Q; });
          return { pregunta: `${q.cx.en(q.n)}, ya en orden: ${listaT(q.o)}. ¿Cuál es el ${NQ(q)} cuartil?`, datos: [D_Q, D_ENTRE], opciones: ops,
            solucion: { texto: `El lugar cae entre ${q.a} y ${q.b}. Se avanza ${fm(q.d)} de esa distancia.`, ecuacion: [`${q.k} × (${q.n} + 1) ÷ 4 = ${fm(q.l)}`, SEP, `${q.a} + ${fm(q.d)} × ${q.b - q.a} = `, H(fm(q.r))] } };
        }
        if (t === 2) {
          const { c: q, ops } = conOpciones(() => casoP(r, ['simulacro', 'mate']), q => opciones(q.r, [
            { id: 'lado', valor: q.N - q.r, error: 'AT-LADO', siFuera: v => `La cuenta está bien hecha, pero ${v.toLowerCase()} son los del otro lado. El percentil dice cuántos quedan por debajo.` },
            { id: 'p', valor: q.mas ? 100 - q.p : q.p, error: 'AT-RELATIVA', siFuera: v => `${v} de cada 100 está bien, pero rindieron ${q.N}. Falta llevar el porcentaje al total.` },
            { id: 'resta', valor: q.N - q.p, error: 'AT-PERCENTIL-PUESTO', siFuera: v => `${v} resta ${q.p} personas, como si el percentil fuera un puesto. Es un porcentaje.` },
            { id: 'cuarto', valor: q.p * 4, error: 'AT-BASE', siFuera: v => `${v} usa cuatro partes, como en los cuartiles. Los percentiles usan cien.` },
          ], v => `Unos ${fm(v)}`));
          return { pregunta: `En ${q.t[0]} rindieron ${q.N} ${q.t[1]}, y Marco quedó en el percentil ${q.p}. ¿Cuántos sacaron ${q.mas ? 'más' : 'menos'} puntaje que él?`, datos: [D_P], opciones: ops,
            solucion: { texto: q.mas ? `Por debajo queda el ${q.p} %, así que por encima queda el ${100 - q.p} %.` : `Por debajo queda cerca del ${q.p} % del grupo.`, ecuacion: [`${fm((q.mas ? 100 - q.p : q.p) / 100)} × ${q.N} = ${fm(q.r)}`] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoRIC(r, ids), q => opciones(q.r, [
            { id: 'rango', valor: q.o[q.n - 1] - q.o[0], error: 'AT-RANGO', siFuera: v => `Restar está bien, pero ${v} va del menor al mayor. Se piden solo los dos cuartiles.` },
            { id: 'sin', valor: q.xs[q.l3 - 1] - q.xs[q.l1 - 1], error: 'AT-MEDIANA-ORDEN', siFuera: v => `Los lugares están bien, pero ${v} sale de la lista sin ordenar.` },
            { id: 'q3', valor: q.q3, error: 'AT-CUAL', siFuera: v => `${v} es el tercer cuartil. Falta restarle el primero.` },
            { id: 'medio', valor: q.q3 - mediana(q.o), error: 'AT-CUAL', siFuera: v => `${v} va de la mediana al tercer cuartil: es solo un cuarto del grupo. Se piden los dos cuartos del centro.` },
          ], v => `${fm(v)} ${q.cx.u}`));
          return { pregunta: `${q.cx.en(q.n)}: ${listaT(q.xs)}. ¿Cuál es el rango intercuartil?`, datos: [D_Q, D_RIC], opciones: ops,
            solucion: { texto: `Ordenados, los cuartiles son el ${q.l1}.º y el ${q.l3}.º dato: ${q.q1} y ${q.q3}.`, ecuacion: [listaT(q.o), SEP, H(q.q3), ' − ', H(q.q1), ` = ${q.r}`] } };
        }
        const { c: q, ops } = conOpciones(() => casoQ(r, ids), q => opciones(q.r, [
          { id: 'sin', valor: q.xs[q.l - 1], error: 'AT-MEDIANA-ORDEN', siFuera: v => `El lugar está bien, pero ${v} es el ${q.l}.º de la lista sin ordenar. Primero se ordena.` },
          { id: 'otro', valor: q.o[lug(q.n, 4 - q.k) - 1], error: 'AT-CUAL', siFuera: v => `${v} es el ${q.k === 1 ? 'tercer' : 'primer'} cuartil: contaste desde la otra punta. Se cuenta desde el menor.` },
          { id: 'lugar', valor: q.l, error: 'AT-LUGAR-VALOR', siFuera: v => `La cuenta da ${q.l}, pero ese es el lugar en la fila. El cuartil es el dato que está ahí.`.replace('La cuenta da ' + q.l, `La cuenta da ${String(v).split(' ')[0]}`) },
          { id: 'me', valor: mediana(q.o), error: 'AT-CUAL', siFuera: v => `${v} es la mediana, el segundo cuartil. Aquí k vale ${q.k}.` },
        ], v => `${fm(v)} ${q.cx.u}`));
        return { pregunta: `${q.cx.en(q.n)}: ${listaT(q.xs)}. ¿Cuál es el ${NQ(q)} cuartil?`, datos: [D_Q], opciones: ops,
          solucion: { texto: `Se ordenan y se busca el ${q.l}.º lugar.`, ecuacion: [`${q.k} × (${q.n} + 1) ÷ 4 = ${q.l}`, SEP, `${listaT(q.o)}   →   `, H(q.r)] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 6: varianza, desviación estándar y coeficiente de variación ----------
  // Objeto: las esperas de una combi en un paradero. Cambia: cuánto se alejan de 10. · Permanece: la media, 10 min.
  // Progresa: distancias → cuadrados → promedio → raíz. · Se reserva: sumar lo mismo a todas (Predice).
  // Debe verse: la media no se mueve y la desviación sí.
  const D_VAR = 'σ² = suma de los cuadrados de las distancias a la media ÷ N (N: cuántos datos hay)';
  const D_S2 = 's² = suma de los cuadrados de las distancias a la media ÷ (n − 1), si los datos son una muestra';
  const D_SIG = 'σ = raíz cuadrada de la varianza';
  const D_CV = 'CV = σ ÷ media × 100, en porcentaje';
  const S2 = I('σ²'), SG = I('σ'), MU = I('s²'), CV = I('CV');
  const ESP = [4, 8, 10, 12, 16];
  const espera = v => [10 - v.a, 10 - v.b, 10 + v.b, 10 + v.a];
  const ptos = (series, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'puntos', min: 0, max: 20, cada: 2, series: series.map(q => Object.assign({ media: media(q.xs) }, q)), nombre: 'x: espera (min)' }, o), estado: {} });
  const CTX6 = {
    minutos: { todos: n => `Una alumna anotó cuántos minutos esperó la combi durante ${n} días de exámenes`, parte: n => `De todos los buses del mes, se elige una muestra de ${n} y se anota cuántos minutos se atrasó cada uno`, u: 'min' },
    goles: { todos: n => `Un equipo jugó ${n} partidos en todo el torneo e hizo estos puntos`, parte: n => `De todos los partidos del año, se elige una muestra de ${n} y se anotan los puntos del equipo`, u: 'puntos' },
    huevos: { todos: n => `Una granja pesó todos sus ${n} pavos, en kilogramos`, parte: n => `De una granja con miles de pollos se elige una muestra de ${n} y se anota cuántos días tiene cada uno`, u: 'kg', u2: 'días' },
    macetas: { todos: n => `Un vivero midió sus ${n} rosales, en decímetros`, parte: n => `De un vivero enorme se elige una muestra de ${n} plantas y se mide cada una, en decímetros`, u: 'dm' },
  };
  function casoVar(r, ids, muestral) { const cx = CTX6[r.de(ids)], n = r.de([4, 5]), m = r.ent(7, 14), ds = Array.from({ length: n - 1 }, () => r.ent(-4, 4)); ds.push(-suma(ds)); const xs = ds.map(d => m + d), S = suma(ds.map(d => d * d)), k = n - (muestral ? 1 : 0); return Math.abs(ds[n - 1]) <= 5 && S / k >= 2 && entero(S / k) && new Set(xs).size >= 3 && Math.min(...xs) > 1 ? { cx, n, m, xs, ds, S, k, v: S / k, u: muestral ? (cx.u2 || cx.u) : cx.u } : null; }
  const CTX6C = { papas: ['La masa de unas papas', 'g', [80, 100, 120, 150, 200]], camino: ['El tiempo de un viaje', 'min', [20, 25, 40, 50]], sueldos: ['El gasto diario de unas familias', 'soles', [40, 50, 80, 100]], altura: ['La altura de unas plantas', 'cm', [20, 25, 40, 50, 80]] };
  function casoCV(r, ids) { const [en, u, ms] = CTX6C[r.de(ids)], m = r.de(ms), c = r.de([5, 8, 10, 12, 15, 16, 20, 24, 25, 30]), sg = m * c / 100; return entero(sg) && sg >= 2 && sg !== c ? { en, u, m, c, sg } : null; }
  const CTX6T = { taxi: { en: 'Las tarifas de unos taxis tienen una desviación estándar de', u: 'soles', por: a => `Si todas se multiplican por ${a}`, mas: b => `y después se les agregan ${b} soles` }, puntaje: { en: 'Los puntajes de una práctica tienen una desviación estándar de', u: 'puntos', por: a => `Si cada puntaje se multiplica por ${a}`, mas: b => `y después se le suman ${b} puntos` }, precios: { en: 'Los precios de un catálogo tienen una desviación estándar de', u: 'soles', por: a => `Si cada precio se multiplica por ${a}`, mas: b => `y después se le agregan ${b} soles` }, tiempo: { en: 'Los tiempos de unos viajes tienen una desviación estándar de', u: 'min', por: a => `Si cada tiempo se multiplica por ${a}`, mas: b => `y después se le suman ${b} minutos` } };
  function casoT(r, ids) { return { cx: CTX6T[r.de(ids)], s: r.ent(3, 9), a: r.ent(2, 4), b: r.ent(2, 12) }; }
  const cuad = q => q.ds.map(d => `${d * d}`).join(' + ');

  comprobar('ejemplos de la idea 6', [[varianza([2, 4, 6, 8]), 5], [Math.sqrt(49), 7], [3 / 15 * 100, 20], [varianza([12, 12, 12]), 0], [varianza([5, 5, 8, 10], true), 6], [Math.sqrt(varianza([9, 9, 11, 11])), 1], [Math.sqrt(varianza([5, 5, 15, 15])), 5], [2 * 3, 6], [20 / 200 * 100, 10], [30 / 400 * 100, 7.5], [0.25 * 60, 15],
    [370 / 5 - 64, 10], [varianza([4, 8, 6, 10]), 5], [varianza([2, 2, 2, 4, 4, 4, 4, 6, 6, 6]), 2.4], [1.8 * 5, 9], [8 * 5 / 4, 10]]);
  const EJ6 = [
    ejemplo({ nivel: 1, titulo: 'Cuatro distancias', enunciado: 'Una familia tiene cuatro hijos de 2, 4, 6 y 8 años. ¿Cuál es la varianza de sus edades?', datos: [D_VAR],
      solucion: [e1('La media es 5. Las distancias a 5 son 3, 1, 1 y 3; se elevan al cuadrado y se promedian.', [S2, ' = (9 + 1 + 1 + 9) ÷ 4 = ', I('5')])], respuesta: [I('σ² = 5')] }),
    ejemplo({ nivel: 1, titulo: 'Volver a los minutos', enunciado: 'La varianza de unas esperas es 49. ¿Cuál es su desviación estándar, en minutos?', datos: [D_SIG],
      solucion: [e1('La varianza está en minutos al cuadrado. La raíz la devuelve a minutos.', [SG, ' = ', { raiz: '49' }, ' = ', I('7')])], respuesta: [I('σ = 7 min')] }),
    ejemplo({ nivel: 1, titulo: 'Tres de quince', enunciado: 'Unos panes pesan en promedio 15 g y su desviación estándar es 3 g. ¿Cuál es su coeficiente de variación?'.replace('Unos panes pesan', 'Unas galletas pesan'), datos: [D_CV],
      solucion: [e1('Se compara la desviación con la media.', [CV, ' = 3 ÷ 15 × 100 = ', I('20 %')])], respuesta: [I('CV = 20 %')] }),
    ejemplo({ nivel: 1, titulo: 'Todos iguales', enunciado: 'Tres hermanas tienen un libro de 12 capítulos cada una, y las tres los terminaron. ¿Cuál es la varianza de los capítulos leídos: 12, 12 y 12?', datos: [D_VAR],
      solucion: [e1('La media es 12 y ningún dato se aleja de ella: todas las distancias son 0.', [S2, ' = 0 ÷ 3 = ', I('0')])], respuesta: [I('σ² = 0')] }),
    ejemplo({ nivel: 1, titulo: 'Dos soles más para todos', enunciado: 'Los menús de una calle tienen precios con desviación estándar de S/ 1,50. Todos suben S/ 2. ¿Cuál es la nueva desviación estándar?', datos: ['La desviación estándar mide distancias a la media.'],
      solucion: [e1('Los precios suben S/ 2 y la media también. Las distancias entre ellos no cambian.')], respuesta: [I('S/ 1,50'), ', la misma'] }),
    ejemplo({ nivel: 2, titulo: 'Datos de una muestra', enunciado: 'De una fábrica se elige una muestra de cuatro tornillos. Sus medidas son 5, 5, 8 y 10 mm. ¿Cuál es la varianza muestral?', datos: [D_S2],
      solucion: [e1('La media es 7. Las distancias son 2, 2, 1 y 3.', ['4 + 4 + 1 + 9 = 18']), e1('Son una muestra de 4: se divide entre 3.', [MU, ' = 18 ÷ (4 − 1) = ', I('6')])], respuesta: [I('s² = 6')] }),
    ejemplo({ nivel: 2, titulo: 'Quién es más regular', enunciado: 'Dos arqueras lanzaron cuatro veces. Lía hizo 9, 9, 11 y 11 puntos; Eva, 5, 5, 15 y 15. Las dos tienen media 10. ¿Quién es más regular y cuál es su desviación estándar?', datos: [D_VAR, D_SIG], figura: { pieza: PZ, datos: { escena: 'puntos', min: 4, max: 16, cada: 2, series: [{ nombre: 'Lía', xs: [9, 9, 11, 11], media: 10 }, { nombre: 'Eva', xs: [5, 5, 15, 15], media: 10 }], nombre: 'x: puntos' }, estado: {} },
      solucion: [e1('Todos los puntajes de Lía están a 1 de la media; los de Eva, a 5.', ['(1 + 1 + 1 + 1) ÷ 4 = 1', SEP, '(25 + 25 + 25 + 25) ÷ 4 = 25']), e1('Con la raíz, la desviación de Lía es 1 y la de Eva, 5.')], respuesta: ['Lía, con ', I('σ = 1')] }),
    ejemplo({ nivel: 2, titulo: 'El triple de todo', enunciado: 'La desviación estándar de unos precios es S/ 2. Todos los precios se triplican. ¿Cuál es la nueva desviación estándar?', datos: ['La desviación estándar mide distancias a la media.'],
      solucion: [e1('Si todo se triplica, también se triplica lo que separa a cada precio de la media.', ['3 × 2 = ', I('6')])], respuesta: [I('S/ 6')] }),
    ejemplo({ nivel: 2, titulo: 'Papas o mangos', enunciado: 'Unas papas tienen masa media de 200 g y desviación de 20 g. Unos mangos, media de 400 g y desviación de 30 g. ¿Cuáles son más parejos, comparados con lo que pesan?', datos: [D_CV],
      solucion: [e1('30 es más que 20, pero los mangos también pesan más. Se compara cada desviación con su media.', ['20 ÷ 200 × 100 = 10 %', SEP, '30 ÷ 400 × 100 = 7,5 %'])], respuesta: ['Los mangos, con ', I('CV = 7,5 %')] }),
    ejemplo({ nivel: 2, titulo: 'De CV a desviación', enunciado: 'El coeficiente de variación de unos tiempos es 25 % y su media es 60 s. ¿Cuál es la desviación estándar?', datos: [D_CV],
      solucion: [e1('La desviación es el 25 % de la media.', [SG, ' = 0,25 × 60 = ', I('15')])], respuesta: [I('σ = 15 s')] }),
    // Nivel 3. Letras: C, A, E, D, B.
    ejemplo({ nivel: 3, titulo: 'Con las sumas basta', enunciado: 'Cinco datos suman 40 y sus cuadrados suman 370. ¿Cuál es su varianza?', datos: ['También se cumple: σ² = (media de los cuadrados) − (cuadrado de la media).'],
      alternativas: ['74', '66', '10', '2', '5'], correcta: '10', errores: { 74: 370 / 5, 66: 74 - 8, 2: 10 / 5, 5: 5 },
      solucion: [e1('Se hallan las dos medias.', ['370 ÷ 5 = 74', SEP, '40 ÷ 5 = 8']), e1('A la media de los cuadrados se le quita el cuadrado de la media.', [S2, ' = 74 − 8² = ', I('10')])],
      explica: '**A** da solo la media de los cuadrados, 74; **B** resta la media sin elevarla al cuadrado: 74 − 8 = 66; **D** divide otra vez entre los 5 datos: 2, y **E** da cuántos datos hay, 5.', respuesta: [I('σ² = 10')] }),
    ejemplo({ nivel: 3, titulo: 'Dos datos por hallar', enunciado: 'Cuatro datos son 4, 8, a y b, con a menor que b. Su media es 7 y su varianza, 5. ¿Cuánto vale b?', datos: [D_VAR, 'a y b son los datos que no se conocen.'],
      alternativas: ['10', '6', '16', '8', '9'], correcta: '10', errores: { 6: 6, 16: 16, 8: 16 / 2, 9: 7 + 2 },
      solucion: [e1('Los cuatro suman 28 y los cuadrados de las distancias, 20. El 4 y el 8 ya aportan 9 y 1.', ['28 − 4 − 8 = 16', SEP, '20 − 9 − 1 = 10']), e1('a y b suman 16, y los cuadrados de sus distancias a 7 suman 10. Eso pasa con 9 y 1: b está 3 por encima y a, 1 por debajo.', ['7 + 3 = ', O('10'), SEP, '7 − 1 = 6'])],
      explica: '**B** da el valor de a, 6; **C** da la suma de a y b, 16; **D** reparte esa suma por igual: 8, y **E** pone b a 2 de la media: 9, pero así los cuadrados no suman 10.', respuesta: [O('b = 10')] }),
    ejemplo({ nivel: 3, titulo: 'Varianza desde una tabla', enunciado: 'En un edificio de 10 departamentos, 3 tienen 2 personas, 4 tienen 4 personas y 3 tienen 6 personas. ¿Cuál es la varianza del número de personas?', datos: [D_VAR],
      alternativas: ['0,8', '1,55', '24', '1,2', '2,4'], correcta: '2,4', errores: { '0,8': 8 / 10, '1,55': Math.sqrt(2.4), 24: 24, '1,2': 12 / 10 },
      solucion: [e1('Hay tantos departamentos con 2 como con 6: la media es 4. Cada cuadrado entra tantas veces como departamentos hay.', ['3 × 4 + 4 × 0 + 3 × 4 = 24']), e1('Se divide entre los 10 departamentos.', [S2, ' = 24 ÷ 10 = ', I('2,4')])],
      explica: '**A** cuenta cada cuadrado una sola vez: (4 + 0 + 4) ÷ 10 = 0,8; **B** da la desviación estándar, cerca de 1,55; **C** no divide entre los 10: 24, y **D** promedia las distancias sin elevarlas al cuadrado: 1,2.', respuesta: [I('σ² = 2,4')] }),
    ejemplo({ nivel: 3, titulo: 'De Celsius a Fahrenheit', enunciado: 'Las temperaturas de una semana, en °C, tienen varianza 25. Para pasarlas a °F, cada una se multiplica por 1,8 y se le suma 32. ¿Cuál es la desviación estándar en °F?', datos: [D_SIG],
      alternativas: ['41', '5', '45', '9', '16,2'], correcta: '9', errores: { 41: 9 + 32, 5: 5, 45: 1.8 * 25, '16,2': 1.8 * 1.8 * 5 },
      solucion: [e1('La desviación en °C es la raíz de la varianza.', [{ raiz: '25' }, ' = 5']), e1('Sumar 32 no cambia las distancias; multiplicar por 1,8 las hace 1,8 veces más grandes.', ['1,8 × 5 = ', I('9')])],
      explica: '**A** suma también los 32: 41; **B** da la desviación en °C, 5; **C** multiplica la varianza y no la desviación: 1,8 × 25 = 45, y **E** multiplica dos veces por 1,8: 16,2.', respuesta: [I('σ = 9 °F')] }),
    ejemplo({ nivel: 3, titulo: 'De una varianza a la otra', enunciado: 'Con cinco datos, dividiendo entre 5, la varianza sale 8. Después se aclara que esos datos son una muestra. ¿Cuánto vale la varianza muestral?', datos: [D_VAR, D_S2],
      alternativas: ['8', '10', '6,4', '40', '2'], correcta: '10', errores: { 8: 8, '6,4': 8 * 4 / 5, 40: 40, 2: 8 / 4 },
      solucion: [e1('La suma de los cuadrados no cambia. Se recupera multiplicando por 5.', ['8 × 5 = 40']), e1('Para una muestra se divide entre uno menos.', [MU, ' = 40 ÷ (5 − 1) = ', I('10')])],
      explica: '**A** no cambia el divisor; **C** lo cambia al revés: 8 × 4 ÷ 5 = 6,4; **D** se queda en la suma de los cuadrados, 40, y **E** divide 8 entre 4 sin recuperar la suma: 2.', respuesta: [I('s² = 10')] }),
  ];

  const dispersion = {
    id: 'dispersion', titulo: 'Qué tan lejos de la media', pregunta: 'Si la media es la misma, ¿qué cambia?', temas: ['Varianza, desviación estándar y coeficiente de variación'], pieza: PZ,
    aprendizaje: 'La desviación estándar dice cuánto se alejan los datos de su media. Moverlos todos lo mismo no la cambia; estirarlos, sí.',
    actividad: 'Alejar o acercar las esperas de una combi sin cambiar su media.',
    lee: { tarjetas: [
      { titulo: 'La misma espera media', texto: 'En dos paraderos la combi demora, en promedio, 10 minutos. En uno siempre tarda entre 9 y 11. En el otro, a veces llega en 2 y a veces en 18. La media es la misma, pero no te da igual en cuál esperar.' },
      { titulo: 'Medir cuánto se alejan', texto: ['Cuánto se separan los datos se llama dispersión. Para medirla se mira la distancia de cada dato a la media. La desviación estándar, ', SG, ' (se lee «sigma»), resume esas distancias en un solo número, en minutos.'] },
      { titulo: 'Qué mirar al jugar', texto: 'Hay cuatro esperas, dos a cada lado de 10. Cada barra turquesa va de una espera a la media: es su distancia. Aleja o acerca los datos y mira qué pasa con la media y con la desviación.' },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cada punto es la espera de un día. Cambia cuánto se alejan de 10 minutos y mira la desviación estándar.',
      mision: { texto: 'Consigue que la desviación estándar sea exactamente 4 minutos.', logrado: v => v.a === 4 && v.b === 4, bien: ['Listo: las cuatro esperas están a 4 minutos de la media, y la desviación es 4.'], pista: 'Si todas las distancias son iguales, la desviación es esa misma distancia.' },
      voz: 'La media no se mueve. ¿Y la desviación?',
      leyenda: [{ s: O('x'), t: 'la espera de un día: un punto' }, { s: xb, t: 'la media: la línea vertical' }, { s: I('distancia'), t: 'cuánto se aleja un dato de la media' }, { s: SG, t: 'la desviación estándar: resume las distancias' }],
      controles: [{ id: 'a', etiqueta: 'Distancia de los de afuera', color: 'c-i', min: 0, max: 8, paso: 1, inicio: 6, decimales: 0 }, { id: 'b', etiqueta: 'Distancia de los de adentro', color: 'c-i', min: 0, max: 8, paso: 1, inicio: 2, decimales: 0 }],
      dibujo: v => ptos([{ nombre: '', xs: espera(v), rotulo: 'x̄ = 10', distancias: true }]),
      lectura: v => { const s = Math.sqrt(varianza(espera(v))); return [xb, ' = ', V('10'), ' min   →   ', SG, ig(s), I(`${fm(s)} min`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Por un desvío en la ruta, todas las esperas aumentan 5 minutos. ¿Cuál es ahora la desviación estándar?',
      datos: ['Antes, la desviación estándar era 4 minutos.'], voz: 'Mueve todos los puntos en tu cabeza. ¿Se separan?',
      opciones: [
        { id: 'c', texto: 'Sigue en 4 minutos', correcta: true },
        { id: 'suma', texto: 'Sube a 9 minutos', error: 'AT-DESPLAZA', siFuera: 'La media sí sube 5 minutos. Pero como todas las esperas suben lo mismo, la distancia de cada una a la media no cambia.' },
        { id: 'mult', texto: 'Sube a 20 minutos', error: 'AT-DESPLAZA', siFuera: '20 sale de 4 × 5: así cambiaría si cada espera se multiplicara por 5. Aquí solo se le suma 5.' },
        { id: 'menos', texto: 'Baja a 0 minutos', error: 'AT-DISPERSION-CERO', siFuera: 'Sería 0 si todas las esperas fueran iguales. Aumentaron lo mismo, pero siguen siendo distintas entre sí.' },
      ],
      dibujo: ptos([{ nombre: 'antes', xs: ESP, rotulo: 'x̄' }], { max: 24, cada: 4 }), revelar: ptos([{ nombre: 'antes', xs: ESP, rotulo: 'x̄' }, { nombre: 'después', xs: ESP.map(k => k + 5), rotulo: 'x̄' }], { max: 24, cada: 4 }),
      coincide: 'Coincide: los puntos y la media se mueven juntos, y las distancias quedan iguales.',
      noCoincide: 'Revisemos: si todos los puntos avanzan 5, ¿cuánto avanza la media?',
    },
    mira: {
      haz: ['Promedia los cuadrados', 'Piensa en una muestra', 'Compara con la media'],
      pieza: PZ, voz: 'Distancia, cuadrado, promedio y raíz.',
      datos: { escenas: [Object.assign(ptos([{ nombre: '', xs: ESP, rotulo: 'x̄ = 10', distancias: true }]).datos, { zona: 0 })] },
      pasos: [
        { estado: { corte: 0 }, texto: 'Las esperas son 4, 8, 10, 12 y 16. Sus distancias a la media son 6, 2, 0, 2 y 6. Se elevan al cuadrado, para que las grandes pesen más.', ecuacion: ['36 + 4 + 0 + 4 + 36 = 80'] },
        { estado: { corte: 0 }, texto: 'El promedio de esos cuadrados es la varianza. Su raíz es la desviación estándar, que vuelve a estar en minutos.', ecuacion: [S2, ' = 80 ÷ 5 = ', I('16'), SEP, SG, ' = ', { raiz: '16' }, ' = ', I('4')] },
        { estado: { corte: 0 }, texto: 'Si esos 5 días fueran una muestra de todo el año, se divide entre uno menos. Una parte suele variar menos que el todo, y así se corrige.', ecuacion: [MU, ' = 80 ÷ (5 − 1) = ', I('20')] },
        { estado: { corte: 0 }, texto: 'Para comparar grupos de distinto tamaño, la desviación se mide contra la media de su grupo. Es el coeficiente de variación, CV.', ecuacion: [CV, ' = 4 ÷ 10 × 100 = ', I('40 %')] },
      ],
    },
    regla: {
      texto: 'La varianza es el promedio de los cuadrados de las distancias a la media, y la desviación estándar es su raíz. Si a todos los datos se les suma lo mismo, la desviación no cambia; si se multiplican por un número positivo, se multiplica por él. El CV compara la desviación con la media: sirve entre grupos distintos.',
      ecuacion: [S2, ' = ', fr(['suma de (', O('x'), ' − ', V('x̄'), ')²'], 'N'), SEP, I('16'), ' = ', fr('36 + 4 + 0 + 4 + 36', '5'), SEP, SG, ' = ', { raiz: '16' }, ' = ', I('4'), SEP, CV, ' = ', fr(I('4'), V('10')), ' × 100 = ', I('40 %')],
      condicion: 'los datos son todo el grupo: se divide entre N. Si el problema dice que son una muestra de n datos, se divide entre n − 1 y se escribe s². El CV pide una media positiva.',
      voz: '¿Todo el grupo o una muestra? Eso decide el divisor.', dibujo: ptos([{ nombre: '', xs: ESP, rotulo: 'x̄ = 10', distancias: true }]),
    },
    // OMS, referencia 2007, estatura para la edad, mes 204: chicas media 162,85 y DE 6,69; chicos 175,16 y 7,64 (columna
    // StDev y M de las tablas de percentiles abiertas el 22 dic 2026). CV calculados aquí: 4,1 % y 4,4 %.
    mundo: {
      hecho: 'A los 17 años: estatura media y desviación',
      parrafos: ['La Organización Mundial de la Salud publica cómo se reparten las estaturas por edad. A los 17 años, la media de las chicas es 162,9 cm y su desviación estándar, 6,7 cm.', 'En los chicos, la media es 175,2 cm y la desviación estándar, 7,6 cm: casi 1 cm más que en las chicas.'],
      pregunta: { texto: '¿Los chicos son mucho más distintos entre sí que las chicas?', opciones: [
        { id: 'c', texto: 'No: comparadas con su media, las dos varían casi igual', correcta: true },
        { id: 'si', texto: 'Sí: su desviación estándar es mayor', error: 'AT-CV', siFuera: 'Es mayor en centímetros, pero los chicos también son más altos. Falta comparar cada desviación con la media de su grupo.' },
        { id: 'media', texto: 'Sí: su media es mayor', error: 'AT-MEDIA-DISPERSION', siFuera: 'La media dice qué tan altos son, no cuánto se diferencian entre ellos.' }],
        porque: 'Con esos números, el coeficiente de variación es cerca de 4,1 % en las chicas y de 4,3 % en los chicos.' },
      fuente: 'OMS (el CV se calculó aquí): who.int/tools/growth-reference-data-for-5to19-years/indicators/height-for-age',
      // https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators/height-for-age
    },
    ejemplos: EJ6,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 2) {
          const q = hasta(() => casoCV(r, ['sueldos', 'altura']));
          return { enunciado: `${q.en} tiene media ${q.m} ${q.u} y desviación estándar ${q.sg} ${q.u}. ¿Cuál es el coeficiente de variación?`, datos: [D_CV],
            pasos: pasos('Piden qué tan grande es la desviación comparada con la media.', ['La desviación es ', I(`${q.sg} ${q.u}`), ' y la media, ', V(`${q.m} ${q.u}`), '.'], 'Se divide la desviación entre la media. Las unidades se van y queda un porcentaje.', e1('La división, por 100:', [CV, ` = ${q.sg} ÷ ${q.m} × 100 = `, I(`${q.c} %`)]), `Los datos se alejan de la media, en general, unos ${q.c} por cada 100. Un grupo con un CV menor sería más parejo.`), respuesta: [CV, ' = ', I(`${q.c} %`)] };
        }
        if (t === 3) {
          const q = casoT(r, ['precios', 'tiempo']);
          return { enunciado: `${q.cx.en} ${q.s} ${q.cx.u}. ${q.cx.por(q.a)} ${q.cx.mas(q.b)}, ¿cuál es la nueva desviación estándar?`, datos: ['La desviación estándar mide distancias a la media.'],
            pasos: pasos('Piden cómo cambia la desviación cuando cambian todos los datos a la vez.', ['Era ', I(`${q.s} ${q.cx.u}`), `. Cada dato se multiplica por ${q.a} y se le suma ${q.b}.`], 'Al multiplicar, los datos se separan y las distancias también se multiplican. Al sumar lo mismo a todos, la media se mueve con ellos y las distancias no cambian.', e1('Solo actúa la multiplicación:', [`${q.a} × ${q.s} = `, I(q.a * q.s)]), `Sumarle también ${q.b} daría ${q.a * q.s + q.b}: ese cambio lo recibe la media, no la desviación.`), respuesta: [SG, ' = ', I(`${q.a * q.s} ${q.cx.u}`)] };
        }
        const mu = t === 1, q = hasta(() => casoVar(r, ['huevos', 'macetas'], mu));
        return { enunciado: `${(mu ? q.cx.parte : q.cx.todos)(q.n)}: ${listaT(q.xs)}. ¿Cuál es la varianza${mu ? ' muestral' : ''}?`, datos: [mu ? D_S2 : D_VAR],
          pasos: pasos(mu ? 'Piden la varianza de una muestra: los datos son solo una parte.' : 'Piden la varianza de todo el grupo.', [`Son ${q.n} datos y su media es `, V(q.m), '.'], `Se halla la distancia de cada dato a la media, se eleva al cuadrado y se suma. ${mu ? `Por ser una muestra, se divide entre ${q.n} − 1.` : `Como están todos, se divide entre ${q.n}.`}`, e1(`Las distancias son ${listaT(q.ds.map(Math.abs))}:`, [`${cuad(q)} = ${q.S}`, SEP, mu ? MU : S2, ` = ${q.S} ÷ ${q.k} = `, I(q.v)]), `Está en unidades al cuadrado. Su raíz, ${entero(Math.sqrt(q.v)) ? '' : 'cerca de '}${fm(Math.sqrt(q.v), 1)} ${q.u}, se puede comparar con las distancias.`), respuesta: [mu ? MU : S2, ' = ', I(q.v)] };
      },
    },
    // Tipos (semilla % 4): 0 varianza de todo el grupo · 1 varianza muestral · 2 coeficiente de variación · 3 multiplicar y sumar a todos.
    ahoraTu: {
      pieza: PZ, voz: '¿Todo el grupo o una muestra?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 2) {
          const { c: q, ops } = conOpciones(() => casoCV(r, ['papas', 'camino']), q => opciones(q.c, [
            { id: 'inv', valor: 100 * q.m / q.sg, error: 'AT-INVIERTE', siFuera: v => `Comparaste los dos datos correctos, pero ${v} divide la media entre la desviación. Va al revés.` },
            { id: 'sg', valor: q.sg, error: 'AT-RELATIVA', siFuera: v => `${v} toma la desviación como si ya fuera el porcentaje. Falta compararla con la media, ${q.m} ${q.u}.` },
            { id: 'resto', valor: 100 - q.c, error: 'AT-COMPLEMENTO', siFuera: v => `${v} es lo que falta para 100 %. El coeficiente es la parte que ocupa la desviación.` },
            { id: 'cien', valor: q.c / 10, error: 'AT-CIEN', siFuera: v => `La división está bien, pero ${v} multiplica por 10. Para un porcentaje se multiplica por 100.` },
          ], v => `${fm(v)} %`).filter(o => o.id !== 'inv' || exacto(o._v)));
          return { pregunta: `${q.en} tiene media ${q.m} ${q.u} y desviación estándar ${q.sg} ${q.u}. ¿Cuál es el coeficiente de variación?`, datos: [D_CV], opciones: ops,
            solucion: { texto: 'La desviación entre la media, por 100.', ecuacion: [`${q.sg} ÷ ${q.m} × 100 = `, I(`${q.c} %`)] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => casoT(r, ['taxi', 'puntaje']), q => opciones(q.a * q.s, [
            { id: 'todo', valor: q.a * q.s + q.b, error: 'AT-DESPLAZA', siFuera: v => `Multiplicar por ${q.a} está bien, pero ${v} le suma también ${q.b}. Sumar lo mismo a todos no los separa.` },
            { id: 'igual', valor: q.s, error: 'AT-ESCALA', siFuera: v => `Es verdad que sumar no cambia la desviación, pero ${v} olvida la multiplicación: al multiplicar por ${q.a}, los datos se separan.` },
            { id: 'cuad', valor: q.a * q.a * q.s, error: 'AT-SIGMA-VARIANZA', siFuera: v => `${v} multiplica dos veces por ${q.a}. Eso le pasa a la varianza; a la desviación, una sola vez.` },
            { id: 'suma', valor: q.s + q.b, error: 'AT-DESPLAZA', siFuera: v => `${v} le suma ${q.b} a la desviación. La suma mueve a todos los datos y a la media por igual.` },
          ], v => `${fm(v)} ${q.cx.u}`));
          return { pregunta: `${q.cx.en} ${q.s} ${q.cx.u}. ${q.cx.por(q.a)} ${q.cx.mas(q.b)}, ¿cuál es la nueva desviación estándar?`, datos: ['La desviación estándar mide distancias a la media.'], opciones: ops,
            solucion: { texto: `Multiplicar por ${q.a} multiplica las distancias. Sumar ${q.b} mueve todo junto y no las cambia.`, ecuacion: [`${q.a} × ${q.s} = `, I(q.a * q.s)] } };
        }
        const mu = t === 1;
        const { c: q, ops } = conOpciones(() => casoVar(r, ['minutos', 'goles'], mu), q => opciones(q.v, [
          { id: 'div', valor: q.S / (mu ? q.n : q.n - 1), error: 'AT-DIVISOR', siFuera: v => (mu ? `Los cuadrados están bien, pero ${v} divide entre ${q.n}. Es una muestra: se divide entre ${q.n - 1}.` : `Los cuadrados están bien, pero ${v} divide entre ${q.n - 1}, como en una muestra. Aquí están todos: se divide entre ${q.n}.`) },
          { id: 'abs', valor: suma(q.ds.map(Math.abs)) / q.k, error: 'AT-SIN-CUADRADO', siFuera: v => `Las distancias están bien, pero ${v} las promedia sin elevarlas al cuadrado.` },
          { id: 'S', valor: q.S, error: 'AT-TOTAL', siFuera: v => `${v} es la suma de los cuadrados. Falta dividirla.` },
          { id: 'sigma', valor: entero(Math.sqrt(q.v)) ? Math.sqrt(q.v) : NaN, error: 'AT-SIGMA-VARIANZA', siFuera: v => `Llegaste más lejos de lo que se pide: ${v} es la raíz, la desviación estándar.` },
          { id: 'media', valor: q.m, error: 'AT-MEDIA-DISPERSION', siFuera: v => `${v} es la media: dice dónde está el centro, no cuánto se separan los datos.` },
        ].filter(z => Number.isFinite(z.valor) && exacto(z.valor)), v => fm(v)));
        return { pregunta: `${(mu ? q.cx.parte : q.cx.todos)(q.n)}: ${listaT(q.xs)}. ¿Cuál es la varianza${mu ? ' muestral' : ''}?`, datos: [mu ? D_S2 : D_VAR], opciones: ops,
          solucion: { texto: `La media es ${q.m}. Las distancias, ${listaT(q.ds.map(Math.abs))}, van al cuadrado.`, ecuacion: [`${cuad(q)} = ${q.S}`, SEP, `${q.S} ÷ ${q.k} = `, I(q.v)] } };
      },
    },
  };

  // ====================================================================================================================
  // Dibujos de las mesas del laboratorio (recta y ejes), que no usan los juegos de las ideas.
  const RECTA = () => Kit.piezas.recta, EJES = () => Kit.piezas.ejes;
  const inversa = (escala, lo, hi) => px => lo + (px - escala(lo)) * (hi - lo) / (escala(hi) - escala(lo));
  // Datos sobre la recta: los repetidos se apilan en filas (se ve la moda sin contar).
  function puntos(xs, color = 'o', fila0 = 0) {
    const vistos = {};
    return xs.map(v => { const k = vistos[v] = (vistos[v] || 0) + 1; return { tipo: 'punto', x: v, color, fila: fila0 + k - 1 }; });
  }

  const barras = (fs, nombres, o = {}) => {
    const n = suma(fs), top = Math.max(...fs);
    return {
      x: { min: 0, max: fs.length + 1, paso: 1, nombre: o.xnombre || 'categoría', decimales: 0, color: 'o' },
      y: { min: 0, max: o.ymax || Math.ceil((top + 1) / 2) * 2, paso: 2, nombre: 'f', decimales: 0, color: 'i' },
      areas: fs.map((fi, k) => ({ puntos: [[k + 0.65, fi], [k + 1.35, fi]], color: k === o.marca ? 'h' : 'i', rotulo: o.grados ? `${fm(360 * fi / n, 1)}°` : o.conF ? fm(fi) : undefined, desde: o.grados ? (o.desde || 0) : 0 })),
      alt: `Barras de ${nombres.map((t, k) => `${t}: ${fs[k]}`).join(', ')}`,
      compacto: true,
    };
  };
  const NOMBRES = ['combi', 'a pie', 'bici', 'mototaxi'];
  const rectaCentrales = (xs, o = {}) => {
    const m = media(xs), me = mediana(xs), max = o.max || Math.max(10, Math.ceil((Math.max(...xs) + 2) / 5) * 5);
    const el = puntos(xs, 'o', 2);
    if (!o.sinMedia) el.push({ tipo: 'punto', x: m, color: 'f', rotulo: `x̄ = ${fm(m)}`, fila: 1, desde: o.dMedia || 0 });
    if (!o.sinMediana) el.push({ tipo: 'punto', x: me, color: 'h', rotulo: `Me = ${fm(me)}`, fila: 0, desde: o.dMediana || 0 });
    return { min: 0, max, paso: 1, cada: 5, decimales: 2, filas: 4, variable: 'x', variableAlFinal: true, color: 'o', elementos: el };
  };
  const rectaDispersion = (xs, o = {}) => {
    const m = media(xs), el = puntos(xs, 'o', 1);
    el.push({ tipo: 'punto', x: m, color: 'f', rotulo: `x̄ = ${fm(m)}`, fila: 0 });
    if (o.distancias) xs.forEach((v, k) => { if (v !== m) el.push({ tipo: 'distancia', a: Math.min(v, m), b: Math.max(v, m), color: 'i', rotulo: fm(Math.abs(v - m)), fila: 2 + (k % 2), desde: 1 }); });
    return { min: Math.floor(Math.min(...xs, m) - 1), max: Math.ceil(Math.max(...xs, m) + 1), paso: 1, cada: 2, decimales: 2, filas: 3, variable: 'x', variableAlFinal: true, color: 'o', elementos: el };
  };
  // ---------- Laboratorio ----------
  // Más rico que los juegos: cinco datos que se mueven todos (aparece y desaparece la moda); las cuatro barras a la vez,
  // con sus ángulos de sector; y cuatro datos libres con la varianza de población y la de muestra lado a lado.
  const CINCO = [1, 2, 3, 4, 5];
  // Las modas de una lista (vacía si ningún valor se repite); las usan la lectura y los retos.
  const modasDe = xs => {
    const c = {}; xs.forEach(v => { c[v] = (c[v] || 0) + 1; });
    const max = Math.max(...Object.values(c));
    return max < 2 ? [] : Object.keys(c).filter(k => c[k] === max);
  };
  const modaDe = xs => { const ms = modasDe(xs); return ms.length ? `moda ${ms.join(' y ')}` : 'sin moda'; };
  const datosDe = (v, ks) => ks.map(k => v[`x${k}`]);
  // Ángulo de cada barra en el gráfico de sectores: lo usan la lectura y los retos.
  const angulosLab = v => { const fs = [0, 1, 2, 3].map(k => v[`f${k}`]), n = suma(fs); return fs.map(fi => 360 * fi / n); };
  const rectaCinco = v => rectaCentrales(CINCO.map(k => v[`x${k}`]), { max: 30 });
  const barrasLab = v => barras([0, 1, 2, 3].map(k => v[`f${k}`]), NOMBRES, { conF: true, ymax: 14 });
  const CUATRO = [1, 2, 3, 4];
  const rectaCuatro = v => Object.assign(rectaDispersion(CUATRO.map(k => v[`x${k}`]), { distancias: true }), { min: 0, max: 20, filas: 5 });
  // Mesa «Cinco datos, cinco lugares» (Mesa 7, 22 dic 2026; docs/3d.md). Los datos 4, 9, 2 y 4 y uno que elige el alumno se
  // ven como agua que se empareja (media), costales en un balancín (media), plantas en orden (mediana) y cajas de zapatos en
  // filas por talla (moda); los dos salones comparan σ con la misma media. Todo sale de nucleo/estadistica3d.js.
  const est3 = v => (typeof module === 'object' && module.exports ? require('../../../nucleo/estadistica3d.js') : self.Estadistica3D).escena(v);
  const talla = v => 30 + v;
  const mesaLugares3d = {
    id: 'lugares-3d', titulo: 'Cinco datos, cinco lugares', pieza: 'arit-estadistica-3d',
    consigna: 'Elige un lugar: la escena avanza sola. Cambia el dato, pausa cuando quieras y gira para mirar por detrás y desde arriba.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'agua', texto: 'Vasos unidos' }, { valor: 'balancin', texto: 'Balancín' }, { valor: 'plantas', texto: 'Plantas' }, { valor: 'zapatos', texto: 'Zapatos' }, { valor: 'salones', texto: 'Dos salones' }], inicio: 'agua' },
      { id: 'u', etiqueta: 'Tu dato', color: 'c-o', min: 1, max: 10, paso: 1, inicio: 8, decimales: 0 },   // no 6: con 6 la media ya es 5 y el primer reto se cumple solo
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.12, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: est3(v).datos, estado: {} }),
    lectura: v => {
      const e = est3(v), total = suma(e.xs);
      if (e.caso === 'agua') return e.listo ? ['Nivel parejo: ', xb, ` = ${total} ÷ 5 = ${fm(e.media)} cm`] : [`Hay ${total} cm de agua entre los 5 vasos`];
      if (e.caso === 'balancin') return e.listo ? ['Horizontal: el apoyo está en ', xb, ` = ${fm(e.media)}`] : [`Apoyo en ${fm(e.p, 1)}: baja el lado ${e.p < e.media ? 'derecho' : 'izquierdo'}`];
      if (e.caso === 'plantas') return e.listo ? ['La tercera de las cinco: ', Me, ` = ${fm(e.mediana)} cm; `, xb, ` = ${fm(e.media)} cm`] : ['Se ordenan de la más baja a la más alta'];
      if (e.caso === 'zapatos') return e.listo ? [`Moda: talla ${e.modas.map(talla).join(' y ')}`] : [`Tu dato ${v.u} es la talla 30 + ${v.u} = ${talla(v.u)}`];
      return e.listo ? ['En los dos ', xb, ` = 10; en B, σ = ${fm(e.sigma)}`] : [`En B, las notas extremas son ${10 - v.u} y ${10 + v.u}`];
    },
    invitaciones: [
      { texto: 'En los vasos, elige tu dato para que el agua se empareje justo en 5 cm.',
        logrado: v => v.caso === 'agua' && est3(v).listo && Math.abs(est3(v).media - 5) < 1e-9,
        bien: 'Son 25 cm entre 5 vasos: a cada uno le tocan 5 cm, la media.',
        pista: 'Entre los cinco vasos tiene que haber 5 × 5 = 25 cm de agua.' },
      { texto: 'En el balancín, pausa cuando la tabla quede horizontal.',
        logrado: v => v.caso === 'balancin' && est3(v).listo,
        bien: 'Está en la media: las distancias de un lado compensan las del otro.',
        pista: 'Calcula la media y llévale el apoyo: cada 0,1 de «Avance» es una marca.' },
      { texto: 'Guarda dos filas de plantas, ya ordenadas, con la misma mediana y distinta media.',
        logrado: (v, gs) => v.caso === 'plantas' && est3(v).listo && gs.some(g => g.caso === 'plantas' && est3(g).listo && est3(g).mediana === est3(v).mediana && Math.abs(est3(g).media - est3(v).media) > 1e-9),
        bien: 'La media cambia con tu planta; la del centro sigue midiendo 4 cm.',
        pista: 'Guarda una fila ordenada, cambia tu dato, espera a que se ordene y guarda la otra.' },
      { texto: 'En la zapatería, consigue que haya dos modas.',
        logrado: v => v.caso === 'zapatos' && est3(v).listo && est3(v).modas.length === 2,
        bien: 'Dos tallas empatan con dos pares cada una: los datos tienen dos modas.',
        pista: 'Vende un segundo par de una talla que tenga uno solo.' },
      { texto: 'Haz que los dos salones tengan la misma desviación estándar.',
        logrado: v => v.caso === 'salones' && est3(v).listo && Math.abs(est3(v).sigma - est3(v).sigmaA) < 1e-9,
        bien: 'Las distancias a la media son iguales en los dos salones: σ también.',
        pista: 'En el salón A, las notas más alejadas están a 1 punto de la media.' },
    ],
  };
  const laboratorio = [
    mesaLugares3d,
    {
      id: 'cinco-datos', titulo: 'Cinco datos que se mueven', pieza: 'recta',
      consigna: 'Arrastra los cinco datos por la recta. Junta dos para que aparezca una moda y aleja uno para ver la media.',
      controles: CINCO.map(k => ({ id: `x${k}`, etiqueta: `Dato ${k}`, color: 'c-o', min: 0, max: 30, paso: 1, inicio: [3, 5, 8, 12, 20][k - 1], decimales: 0 })),
      dibujo: v => ({ datos: rectaCinco(v), estado: {} }),
      lectura: v => { const xs = CINCO.map(k => v[`x${k}`]); return [xb, ` = ${fm(media(xs))}${SEP}`, Me, ` = ${fm(mediana(xs))}${SEP}${modaDe(xs)}`]; },
      invitaciones: [
        { texto: 'Haz que la media y la mediana sean iguales.',
          logrado: v => { const xs = datosDe(v, CINCO); return Math.abs(media(xs) - mediana(xs)) < 1e-9; },
          bien: 'Iguales cuando los datos se reparten parejo a los dos lados del centro.' },
        { texto: 'Aleja la media más de 5 de la mediana.',
          logrado: v => { const xs = datosDe(v, CINCO); return Math.abs(media(xs) - mediana(xs)) > 5; },
          bien: 'Un dato lejano arrastra la media; la mediana casi no se entera.' },
        { texto: 'Consigue que haya dos modas a la vez.',
          logrado: v => modasDe(datosDe(v, CINCO)).length === 2,
          bien: 'Dos valores empatan en repeticiones: los datos tienen dos modas.' },
        { texto: 'Guarda dos casos con la misma mediana y medias que difieran en más de 5.',
          logrado: (v, gs) => gs.some(g => mediana(datosDe(g, CINCO)) === mediana(datosDe(v, CINCO))
            && Math.abs(media(datosDe(g, CINCO)) - media(datosDe(v, CINCO))) > 5),
          bien: 'La mediana no ve qué tan lejos están los extremos; la media sí.' },
      ],
      arrastres: CINCO.map(k => ({
        id: `dato-${k}`, etiqueta: `dato ${k}`, color: 'c-o',
        donde: v => { const d = rectaCinco(v), g = RECTA().geometria(d); return { x: g.x(v[`x${k}`]), y: g.filaY(d.elementos[k - 1].fila) }; },
        mover: (pt, v) => ({ [`x${k}`]: inversa(RECTA().geometria(rectaCinco(v)).x, 0, 30)(pt.x) }),
      })),
    },
    {
      id: 'cuatro-barras', titulo: 'Las cuatro barras y sus sectores', pieza: 'ejes',
      consigna: 'Arrastra el techo de cada barra. La lectura da el ángulo que le toca a cada una en un gráfico de sectores.',
      controles: [0, 1, 2, 3].map(k => ({ id: `f${k}`, etiqueta: `f de ${NOMBRES[k]}`, color: 'c-i', min: 1, max: 14, paso: 1, inicio: [8, 5, 3, 4][k], decimales: 0 })),
      dibujo: v => ({ datos: barrasLab(v), estado: {} }),
      lectura: v => { const n = suma([0, 1, 2, 3].map(k => v[`f${k}`])); return [`n = ${n}: ${angulosLab(v).map(a => `${fm(a, 0)}°`).join(', ')}`]; },
      invitaciones: [
        { texto: 'Haz que el ángulo de combi en la lectura sea 180°.',
          logrado: v => Math.abs(angulosLab(v)[0] - 180) < 1e-9,
          bien: 'Medio círculo es la mitad de los alumnos: combi iguala a los otros tres juntos.' },
        { texto: 'Consigue que los cuatro ángulos de la lectura midan 90°.',
          logrado: v => angulosLab(v).every(a => Math.abs(a - 90) < 1e-9),
          bien: 'Barras iguales, ángulos iguales: cada una es la cuarta parte del total.' },
        { texto: 'Haz que una barra sea el triple de otra y mira sus ángulos.',
          logrado: v => { const fs = [0, 1, 2, 3].map(k => v[`f${k}`]); return fs.some(a => fs.some(b => a === 3 * b)); },
          bien: 'El triple de alumnos da el triple de grados: el ángulo es proporcional.' },
        { texto: 'Guarda dos casos con la misma barra de combi y distinto ángulo para combi.',
          logrado: (v, gs) => gs.some(g => g.f0 === v.f0 && Math.abs(angulosLab(g)[0] - angulosLab(v)[0]) > 1e-9),
          bien: 'Mismos alumnos, otro ángulo: la tajada depende también del total.' },
      ],
      arrastres: [0, 1, 2, 3].map(k => ({
        id: `barra-${k}`, etiqueta: `techo de la barra de ${NOMBRES[k]}`, color: 'c-i',
        // En la esquina del techo: en el centro, el círculo tapaba el número de las barras bajas.
        donde: v => { const g = EJES().geometria(barrasLab(v)); return { x: g.X(k + 1.35), y: g.Y(v[`f${k}`]) }; },
        mover: (pt, v) => ({ [`f${k}`]: inversa(EJES().geometria(barrasLab(v)).Y, 0, 14)(pt.y) }),
      })),
    },
    {
      id: 'poblacion-muestra', titulo: 'Varianza de población y de muestra', pieza: 'recta',
      consigna: 'Arrastra cuatro datos. Compara la varianza que divide entre N con la que divide entre n − 1.',
      controles: CUATRO.map(k => ({ id: `x${k}`, etiqueta: `Dato ${k}`, color: 'c-o', min: 0, max: 20, paso: 1, inicio: [6, 9, 11, 14][k - 1], decimales: 0 })),
      dibujo: v => ({ datos: rectaCuatro(v), estado: { corte: 1 } }),
      lectura: v => { const xs = CUATRO.map(k => v[`x${k}`]); return [xb, ` = ${fm(media(xs))}${SEP}σ² = ${fm(varianza(xs))}${SEP}s² = ${fm(varianza(xs, true))}`]; },
      invitaciones: [
        { texto: 'Haz que las dos varianzas valgan 0.',
          logrado: v => varianza(datosDe(v, CUATRO)) === 0,
          bien: 'Sin distancias a la media no hay dispersión: los datos coinciden.' },
        { texto: 'Consigue que s² valga justo 12.',
          logrado: v => Math.abs(varianza(datosDe(v, CUATRO), true) - 12) < 1e-9,
          bien: 'Los cuadrados de las distancias suman 36, y 36 ÷ 3 = 12.' },
        { texto: 'Haz que s² le gane a σ² por más de 5.',
          logrado: v => { const xs = datosDe(v, CUATRO); return varianza(xs, true) - varianza(xs) > 5; },
          bien: 'Con cuatro datos, s² siempre es 4/3 de σ². Compruébalo en la lectura.' },
        { texto: 'Guarda dos casos con la misma media y distinta varianza.',
          logrado: (v, gs) => gs.some(g => media(datosDe(g, CUATRO)) === media(datosDe(v, CUATRO))
            && Math.abs(varianza(datosDe(g, CUATRO)) - varianza(datosDe(v, CUATRO))) > 1e-9),
          bien: 'La media no dice cuánto se separan los datos; la varianza sí.' },
      ],
      arrastres: CUATRO.map(k => ({
        id: `dato-${k}`, etiqueta: `dato ${k}`, color: 'c-o',
        donde: v => { const d = rectaCuatro(v), g = RECTA().geometria(d); return { x: g.x(v[`x${k}`]), y: g.filaY(d.elementos[k - 1].fila) }; },
        mover: (pt, v) => ({ [`x${k}`]: inversa(RECTA().geometria(rectaCuatro(v)).x, 0, 20)(pt.x) }),
      })),
    },
  ];

  return {
    unidad: 'aritmetica.estadistica',
    version: '1.0.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/arit-datos.js', '/nucleo/kit/piezas/arit-tabla.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/recta.js', '/nucleo/estadistica3d.js', '/nucleo/kit/piezas/arit-estadistica-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-censo.js', '/contenido/escenas/aritmetica/estadistica.js'],
    letras: {
      x: 'un dato: lo que se anotó de cada uno', f: 'frecuencia: cuántas veces sale un valor', h: 'frecuencia relativa: qué parte del total es', F: 'frecuencia acumulada: cuántos hay hasta ese valor',
      n: 'cuántos datos hay', N: 'cuántos datos hay cuando están todos', w: 'el peso: cuánto cuenta un dato',
      G: 'la media geométrica', H: 'la media armónica', a: 'un número que no se conoce', b: 'otro número que no se conoce',
      Q: 'un cuartil', Q_1: 'el primer cuartil', Q_2: 'el segundo cuartil: la mediana', Q_3: 'el tercer cuartil', P: 'un percentil', k: 'qué número de cuartil o de percentil se pide; en una tabla, un número que no se conoce',
      s: 'la desviación estándar de una muestra',
    },
    // Glosario por tema (docs/teoria.md, 4d). «Media» se estrena en razones y proporciones. «Muestra» va con su artículo: el
    // verbo «muestra» sale en muchas unidades. «Continua», «dato» y «sector» no van solos: en otras unidades son otra cosa.
    glosario: [
      // Locales: en el curso estas palabras tienen otra definición (promedio de dos números, tramo de enteros, puntaje con descuento).
      { termino: 'promedio', local: true, formas: ['promedio', 'promedios'], def: 'La media: la suma de los datos dividida entre cuántos son.', ejemplos: ['El de 6, 8, 10 y 12 es 9.', 'El de 5, 5 y 8 es 6.', 'El de 3 y 4 es 3,5.'] },
      { termino: 'tramo', local: true, formas: ['tramo', 'tramos'], def: 'Cada parte de un recorrido, o cada parte de un eje entre dos valores.', ejemplos: ['La ida es una parte del viaje.', 'La vuelta es la otra.', 'De 160 a 170 cm en un eje.'] },
      { termino: 'puntaje', local: true, formas: ['puntaje', 'puntajes'], def: 'Los puntos que obtiene alguien en un examen o en un concurso.', ejemplos: ['15 puntos en un examen.', '38 puntos en un concurso.', '10 puntos en un tiro.'] },
      { termino: 'población', def: 'Todo el grupo de personas o cosas sobre el que se quiere saber algo.',
        ejemplos: ['Todos los alumnos del colegio.', 'Todas las viviendas de un distrito.', 'Todos los focos que hizo una fábrica en el mes.'], ver: ['muestra'] },
      { termino: 'muestra', formas: ['una muestra', 'la muestra', 'muestras'], def: 'Parte de la población que de verdad se observa, para sacar conclusiones del grupo entero.', simple: 'Es como probar una cucharada para saber cómo está toda la sopa.',
        ejemplos: ['20 alumnos elegidos entre los 600 del colegio.', '150 viviendas visitadas de un distrito.', '200 focos probados de los 8000 del mes.'], ver: ['población'] },
      { termino: 'variable cualitativa', formas: ['variable cualitativa', 'cualitativa', 'cualitativas'], def: 'Característica que se describe con palabras o categorías, no con cantidades.',
        ejemplos: ['El color de una mochila.', 'Cómo llega cada alumno: en combi, a pie, en bici.', 'El curso que más le gusta a cada uno.'], ver: ['variable cuantitativa'] },
      { termino: 'variable cuantitativa', formas: ['variable cuantitativa', 'cuantitativa', 'cuantitativas'], def: 'Característica que se expresa con números: discreta si se cuenta, continua si se mide.', simple: 'La respuesta es una cantidad. Si puede salir 2,5, es continua; si no, discreta.',
        ejemplos: ['Número de hermanos: discreta.', 'Estatura en centímetros: continua.', 'Tiempo de viaje en minutos: continua.'], ver: ['variable cualitativa'] },
      { termino: 'frecuencia', simbolo: 'f', def: 'Cuántas veces aparece un valor o una categoría entre los datos.',
        ejemplos: ['5 alumnos tienen 2 hermanos: la frecuencia del 2 es 5.', 'En 3, 4, 4 y 7, la frecuencia del 4 es 2.', '12 alumnos llegan en combi: esa es su frecuencia.'], ver: ['frecuencia relativa', 'frecuencia acumulada'] },
      { termino: 'frecuencia relativa', formas: ['frecuencia relativa', 'frecuencias relativas'], simbolo: 'h', def: 'Qué parte del total tiene un valor: sus apariciones entre el número de datos. Todas juntas suman 1.', simple: 'Es la frecuencia comparada con el total; por 100, es un porcentaje.',
        ejemplos: ['5 de 20 alumnos: 5 ÷ 20 = 0,25.', '8 de 40 clientes: 0,2, o sea 20 %.', '10 de 25 papelitos: 0,4.'], ver: ['frecuencia'] },
      { termino: 'frecuencia acumulada', formas: ['frecuencia acumulada', 'frecuencias acumuladas'], simbolo: 'F', def: 'Cuántos datos hay hasta un valor, incluido: se suman su frecuencia y las de los anteriores.', simple: 'Es ir juntando desde el menor: cuántos van hasta aquí.',
        ejemplos: ['Con frecuencias 4, 9 y 7, las acumuladas son 4, 13 y 20.', 'Si hasta 3 hay 18 datos, 18 tienen 3 o menos.', 'La última acumulada siempre es el total.'], ver: ['frecuencia'] },
      { termino: 'histograma', def: 'Gráfico de barras pegadas para datos medidos y agrupados en intervalos; cada barra cubre su intervalo.', simple: 'Las barras van juntas porque donde termina un intervalo empieza el otro.',
        ejemplos: ['Estaturas de 150 a 155 cm, de 155 a 160 cm y así.', 'Masa de unas papas, de 20 en 20 gramos.', 'Minutos de espera, de 10 en 10.'], ver: ['frecuencia'] },
      { termino: 'gráfico de sectores', formas: ['gráfico de sectores', 'gráficos de sectores'], def: 'Círculo partido en tajadas: cada categoría toma de los 360° la misma parte que tiene del total.', simple: 'Se reparte como una torta: a más datos, más grande la tajada.',
        ejemplos: ['La mitad de los alumnos ocupa 180°.', '10 de 40 trabajadores ocupan 90°.', 'Un 30 % ocupa 108°.'], ver: ['frecuencia relativa'] },
      { termino: 'mediana', simbolo: 'Me', def: 'El dato del centro con los datos ordenados; si son una cantidad par, el promedio de los dos centrales.', simple: 'Queda en medio de la fila: deja la mitad a cada lado.',
        ejemplos: ['En 3, 4, 7, 9 y 12 es 7.', 'En 4, 6, 9 y 11 es 7,5.', 'En 2, 4, 4, 9 y 90 es 4, aunque el 90 esté lejos.'], ver: ['moda', 'cuartil'] },
      { termino: 'moda', def: 'El valor que más se repite entre los datos. Puede haber varias o ninguna.', simple: 'Es el más popular de la lista.',
        ejemplos: ['En 2, 4, 4 y 9 es 4.', 'En 1, 1, 5, 5 y 8 hay dos: 1 y 5.', 'La talla de zapato que más se vende.'], ver: ['mediana'] },
      { termino: 'media ponderada', formas: ['media ponderada', 'promedio ponderado'], def: 'Promedio en que cada dato cuenta según su peso: suma de dato por peso, entre la suma de los pesos.', simple: 'Es repetir cada dato tantas veces como pesa, y promediar.',
        ejemplos: ['14 con 3 créditos y 18 con 1: 60 ÷ 4 = 15.', 'El precio medio de 20 kg a S/ 4 y 30 kg a S/ 6: S/ 5,20.', 'La nota media de dos aulas de distinto tamaño.'], ver: ['mediana'] },
      { termino: 'marca de clase', formas: ['marca de clase', 'marcas de clase'], def: 'El valor que está en el centro de un intervalo y representa a todos sus datos.', simple: 'Es el punto medio entre los dos límites.',
        ejemplos: ['La de 150 a 160 es 155.', 'La de 0 a 10 es 5.', 'La de 20 a 40 es 30.'], ver: ['histograma'] },
      { termino: 'cuartil', formas: ['cuartil', 'cuartiles'], simbolo: 'Q', def: 'Cada uno de los tres valores que parten los datos ordenados en cuatro grupos con igual cantidad.', simple: 'Son tres cortes en una fila, para que queden cuatro grupos iguales.',
        ejemplos: ['Con 7 datos ordenados, son el 2.º, el 4.º y el 6.º.', 'El segundo cuartil es la mediana.', 'Por debajo del primero está la cuarta parte más baja.'], ver: ['mediana', 'percentil'] },
      { termino: 'percentil', formas: ['percentil', 'percentiles'], def: 'Cada uno de los valores que parten los datos ordenados en cien grupos con igual cantidad.', simple: 'Dice tu lugar en la fila, como si tuviera cien partes.',
        ejemplos: ['El percentil 50 es la mediana.', 'El percentil 25 es el primer cuartil.', 'Las tablas de estatura por edad dan percentiles.'], ver: ['cuartil'] },
      { termino: 'dispersión', def: 'Cuánto se separan los datos entre sí o de su centro.', simple: 'Es qué tan regados están los datos.',
        ejemplos: ['Esperas de 9, 10 y 11 minutos: poca.', 'Esperas de 2, 10 y 18 minutos: mucha.', 'Si todos los datos son iguales, no hay.'], ver: ['varianza', 'desviación estándar'] },
      { termino: 'varianza', simbolo: 'σ²', def: 'Promedio de los cuadrados de las distancias de cada dato a la media: mide cuánto se separan.', simple: 'Distancias al cuadrado, promediadas. Está en unidades al cuadrado.',
        ejemplos: ['En 2, 4, 6 y 8, con media 5: 20 ÷ 4 = 5.', 'En 7, 7 y 7 es 0.', 'Si es una muestra, se divide entre uno menos.'], ver: ['desviación estándar', 'dispersión'] },
      { termino: 'desviación estándar', formas: ['desviación estándar', 'desviaciones estándar'], simbolo: 'σ', def: 'Raíz cuadrada de la varianza: resume cuánto se alejan los datos de la media, en sus mismas unidades.', simple: 'Es la distancia típica de un dato a la media.',
        ejemplos: ['Con varianza 49 es 7.', 'En 9, 9, 11 y 11 es 1.', 'Si todos los datos son iguales, es 0.'], ver: ['varianza', 'coeficiente de variación'] },
      { termino: 'coeficiente de variación', simbolo: 'CV', formas: ['coeficiente de variación', 'CV'], def: 'Desviación estándar entre la media, en porcentaje: compara cuánto se separan datos de tamaños distintos.', simple: 'Dice qué tan grande es la desviación al lado de la media.',
        ejemplos: ['Desviación 3 y media 15: 20 %.', 'Desviación 20 g y media 200 g: 10 %.', 'El grupo con el menor es el más parejo.'], ver: ['desviación estándar'] },
    ],
    laboratorio,
    historia: {
      texto: 'Londres ya anotaba nacimientos y entierros cuando John Graunt los estudió en 1662. Convirtió listas administrativas en preguntas sobre una población: cuántos morían de cada causa, si nacían más varones. Lo que se podía concluir dependía de cómo se habían anotado los datos, como hoy. Esta unidad sigue esa pregunta: qué resumen elegir y qué se pierde al reducir muchos datos a un número.',
      pregunta: '¿Qué se pierde cuando todo un salón se resume en un promedio?',
      fuente: { titulo: 'John Graunt, Natural and political observations… (1662) — Wellcome Collection', url: 'https://wellcomecollection.org/works/sds578rr' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'lugares-3d': ['centrales', 'dispersion'],
      'cinco-datos': ['centrales'],
      'cuatro-barras': ['graficos'],
      'poblacion-muestra': ['dispersion'],
    },
    ideas: [tabla, graficos, centrales, ponderada, cuartiles, dispersion],
  };
});
