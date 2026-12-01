/*
 * Generador: planteo de ecuaciones, una práctica por idea (unidad razonamiento-matematico.planteo-de-ecuaciones, etapa
 * 10; propuesta: docs/etapa10/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-planteo-ideas']) y en Node. Los tipos de examen sueltos (compras,
 * votos, diofánticas…) siguen en plantillas/rm-planteo y plantillas/rm-diofanticas.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   traducir      resto { f1, f2, R } · total { f1, f2, R } · mas-litros { f1, fq, k }   (fracciones como [p, q])
 *   dos-repartos  bancas { a, s, b, v } · personas { a, s, b, v } · ultima { a, s, b, v, c }
 *   edades        tendras { m, f } · tenia { m, p } · cruzada { S, pide }
 *   trabajo       juntos { a, b } · desague { a, b } · uno-solo { a, x }
 *   moviles       mismo-camino { v1, v2, dif } · encuentro { D, v1, v2 } · alcance { d0, v1, v2 }
 *   cuadratica    cantidad { G, r, m } · precio { G, r, m } · costara-mas { G, r, m }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/codigos-rm-procesos.md, «Planteo de ecuaciones», hipótesis; RM3 parcial y RM4 de
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md): RMP200 la fracción «del resto» tomada del total ·
 *   RMP201 deshacer un solo paso · RMP202 olvidar las bancas vacías · RMP203 una banca vacía como una persona ·
 *   RMP204 dar otra cantidad (las personas, el tiempo, la otra edad) · RMP205 dar la diferencia de edades ·
 *   RMP206 el punto medio o la mitad · RMP207 sumar o restar las horas · RMP208 promediar las horas · RMP209 juntos tardan
 *   lo mismo que el rápido · RMP210 la diferencia de rapideces por el tiempo · RMP211 la rapidez media o la suma ·
 *   RMP212 la cantidad de la compra imaginada · RMP213 lo que se agregaría · RMP214 el precio por la cantidad ·
 *   RMP215 un dato usado en otro papel · RMP216 mezclar los tiempos · RMP217 tomar del resto lo que era del total ·
 *   RM4 restar rapideces en el encuentro o sumarlas en el alcance.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-planteo-ideas';
  const UNIDAD = 'razonamiento-matematico.planteo-de-ecuaciones';
  const h = (id, valor, explicacion, respaldo = 'hipotesis') => ({ id, valor, explicacion, respaldo, fuente: null });
  const f = x => P.formatear(x, Number.isInteger(x) ? 0 : 1);
  const v = P.v;
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const unDecimal = x => entero(x * 10);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const mcm = (a, b) => a / mcd(a, b) * b;
  const ft = ([p, q]) => `${p}/${q}`;
  const fv = ([p, q]) => p / q;
  // Solo errores con un valor que se pueda escribir con a lo más un decimal (el valor que ese error da de verdad).
  const limpios = es => es.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && unDecimal(e.valor));

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    x1: 'x: lo que había al inicio.',
    deja: 'Usar una fracción de lo que hay deja «1 menos esa fracción»: usar 2/9 deja 7/9.',
    deQue: '«Del total» se toma de lo que había al inicio; «de lo que queda», de lo que hay en ese momento.',
    frac: 'Una fracción de una cantidad: la cantidad ÷ el denominador × el numerador.',
    x2: 'x: cuántas bancas hay.',
    tot: 'Con k por banca en x bancas llenas se sientan k · x personas.',
    vac: 'Si sobran bancas vacías, las que se usan son x menos las vacías.',
    pie: 'Las personas que quedan de pie se suman a las sentadas; una banca a medias suma solo las que tiene.',
    cuadro: 'En un cuadro de edades va una fila por persona y una columna por momento.',
    pasan: 'Entre dos momentos pasan los mismos años para todos.',
    dif: 'd: la diferencia de edades (cuántos años le lleva el mayor al menor).',
    hora: 'Si alguien tarda a horas solo, en 1 hora hace 1/a de la tarea.',
    ab: 'a y b: las horas que tarda cada uno solo; x: las horas juntos.',
    desague: 'Un desagüe que vacía el tanque en b horas quita 1/b del tanque en cada hora.',
    tiempo: 'tiempo = distancia ÷ rapidez (horas = km ÷ km/h).',
    enc: 'Dos móviles que van uno hacia el otro se acercan, cada hora, la suma de sus rapideces.',
    alc: 'Uno que persigue a otro por el mismo camino se acerca, cada hora, la diferencia de sus rapideces.',
    gasto: 'gasto = precio de uno × cantidad; G: el gasto, p: el precio, n: la cantidad.',
    igual: 'En la compra real y en la imaginada, el gasto es el mismo.',
    factor: 'Si (x − r)(x + s) = 0, entonces x = r o x = −s.',
  };
  const DATOS = {
    resto: [D.x1, D.deja, D.deQue], total: [D.x1, D.deQue, D.frac], 'mas-litros': [D.x1, D.deQue, D.frac],
    bancas: [D.x2, D.tot, D.vac, D.pie], personas: [D.x2, D.tot, D.vac, D.pie], ultima: [D.x2, D.tot, D.vac, D.pie],
    tendras: [D.cuadro, D.pasan, D.dif], tenia: [D.cuadro, D.pasan, D.dif], cruzada: [D.cuadro, D.pasan, D.dif],
    juntos: [D.hora, D.ab], desague: [D.hora, D.ab, D.desague], 'uno-solo': [D.hora, D.ab],
    'mismo-camino': [D.tiempo, 'x: la distancia en km.'], encuentro: [D.tiempo, D.enc], alcance: [D.tiempo, D.alc],
    cantidad: [D.gasto, D.igual, D.factor], precio: [D.gasto, D.igual, D.factor], 'costara-mas': [D.gasto, D.igual, D.factor],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores), rng, decimales: 1, texto: x => f(x) + (o.unidad ? ' ' + o.unidad : '') });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', f(o.correcta) + (o.unidad ? ' ' + o.unidad : '')), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: la fracción de lo que queda ----------
  const FR = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5], [1, 6], [3, 8], [2, 7]];
  const LUGAR = ['el tanque de un colegio', 'la cisterna de un mercado', 'el reservorio de un riego', 'el tanque de una posta'];
  function tResto(rng) {
    const f1 = rng.elegir(FR), f2 = rng.elegir(FR), x = f1[1] * f2[1] * rng.entero(1, 12);
    const l1 = x * (f1[1] - f1[0]) / f1[1], R = l1 * (f2[1] - f2[0]) / f2[1];
    if (!entero(l1) || !entero(R) || x > 2000 || x < 100) return null;
    const fT = 1 - fv(f1) - fv(f2);
    return cerrar(rng, { datos: { tipo: 'resto', f1, f2, R }, correcta: x, unidad: 'L',
      errores: [fT > 0 ? h('RMP200-del-total', R / fT, `El ${ft(f2)} es de lo que quedaba el martes, no del agua del inicio.`) : null,
        h('RMP201-solo-martes', R / (1 - fv(f2)), `Eso deshace solo el martes: ${f(l1)} L es lo que quedó del lunes, y falta deshacer el lunes.`),
        h('RMP201-solo-lunes', R / (1 - fv(f1)), `Primero se deshace el martes: ${f(R)} L es lo que dejó el martes, no el lunes.`),
        h('RMP215-fraccion-del-final', R * f1[1] / f1[0], `${f(R)} L no es ${ft(f1)} de nada: es lo que quedó después de los dos días.`)],
      enunciado: [`En ${rng.elegir(LUGAR)}, el lunes se usó ${ft(f1)} del agua y el martes, ${ft(f2)} de lo que quedaba. Quedaron ${f(R)} litros.`],
      pregunta: ['¿Cuántos litros había al inicio?'],
      solucion: [[`El lunes deja ${f1[1] - f1[0]}/${f1[1]} de x y el martes, ${f2[1] - f2[0]}/${f2[1]} de lo que quedó: x · ${f1[1] - f1[0]}/${f1[1]} · ${f2[1] - f2[0]}/${f2[1]} = ${f(R)}.`], [`Despejando, x = ${f(x)} L.`]] });
  }
  function tTotal(rng) {
    const f1 = rng.elegir(FR), f2 = rng.elegir(FR);
    if (fv(f1) + fv(f2) >= 0.95) return null;
    const x = mcm(f1[1], f2[1]) * rng.entero(1, 40), R = x - x * f1[0] / f1[1] - x * f2[0] / f2[1];
    if (!entero(R) || x < 100 || x > 2000) return null;
    return cerrar(rng, { datos: { tipo: 'total', f1, f2, R }, correcta: x, unidad: 'L',
      errores: [h('RMP217-del-resto', R / ((1 - fv(f1)) * (1 - fv(f2))), `Aquí el ${ft(f2)} es del agua del inicio: las dos fracciones se restan juntas de x.`),
        h('RMP201-una-sola', R / (1 - fv(f1)), `Falta restar también el ${ft(f2)} del martes.`),
        h('RMP215-del-final', R * (1 + fv(f1) + fv(f2)), `Las fracciones son de x, no de los ${f(R)} L que quedaron.`)],
      enunciado: [`En ${rng.elegir(LUGAR)}, el lunes se usó ${ft(f1)} del agua del inicio y el martes, ${ft(f2)} del agua del inicio. Quedaron ${f(R)} litros.`],
      pregunta: ['¿Cuántos litros había al inicio?'],
      solucion: [[`Las dos son de x: x · (1 − ${ft(f1)} − ${ft(f2)}) = ${f(R)}.`], [`Despejando, x = ${f(x)} L.`]] });
  }
  function tMasLitros(rng) {
    const f1 = rng.elegir(FR), fq = rng.elegir([[1, 2], [1, 3], [1, 4], [2, 5], [1, 5], [1, 6]]), resto = 1 - fv(f1) - fv(fq);
    if (resto <= 0.05) return null;
    const x = mcm(f1[1], fq[1]) * rng.entero(1, 40), k = x - x * f1[0] / f1[1] - x * fq[0] / fq[1];
    if (!entero(k) || x < 100 || x > 2000) return null;
    return cerrar(rng, { datos: { tipo: 'mas-litros', f1, fq, k }, correcta: x, unidad: 'L',
      errores: [h('RMP215-litros-como-fraccion', k / fv(f1), `Los ${f(k)} L no son ${ft(f1)} del agua: son lo que se usó el martes.`),
        h('RMP215-litros-como-resto', k / fv(fq), `Los ${f(k)} L no son lo que queda: lo que queda es ${ft(fq)} de x.`),
        h('RMP201-solo-lunes', k / (1 - fv(f1)), `Falta lo que queda al final: x pierde ${ft(f1)}, ${f(k)} L y le queda ${ft(fq)}.`)],
      enunciado: [`En ${rng.elegir(LUGAR)}, el lunes se usó ${ft(f1)} del agua y el martes, ${f(k)} litros. Quedó ${ft(fq)} del agua del inicio.`],
      pregunta: ['¿Cuántos litros había al inicio?'],
      solucion: [[`Lo que queda, de dos maneras: x − ${ft(f1)} · x − ${f(k)} = ${ft(fq)} · x.`], [`Juntando las x, x = ${f(x)} L.`]] });
  }

  // ---------- Idea 2: dos repartos del mismo grupo ----------
  function reparto(rng, ultima) {
    const a = rng.entero(3, 8), b = a + rng.entero(1, 3), s = rng.entero(1, 12), vac = rng.entero(1, 3), c = ultima ? rng.entero(1, b - 1) : 0;
    const u = c ? vac + 1 : vac, x = (s + b * u - c) / (b - a);
    if (!entero(x) || x < 5 || x > 30 || x - u < 2) return null;
    return { a, b, s, v: vac, c, u, x, P: a * x + s };
  }
  const textoRep = (r, pide) => [`Si se sientan ${r.a} alumnos por banca, quedan ${r.s} de pie. Si se sientan ${r.b} por banca, ${r.v === 1 ? 'sobra 1 banca vacía' : `sobran ${r.v} bancas vacías`}${r.c ? ` y la última ocupada queda con ${r.c}` : ''}.`];
  function tBancas(rng, tipo) {
    const r = reparto(rng, tipo === 'ultima');
    if (!r) return null;
    const pide = tipo === 'personas' ? 'P' : 'x', bien = pide === 'P' ? r.P : r.x;
    const errores = pide === 'P' ? [
      h('RMP204-bancas', r.x, `${f(r.x)} son las bancas; faltan los alumnos: ${r.a} por banca y ${r.s} de pie.`),
      h('RMP215-sin-pie', r.a * r.x, `${r.a} · ${f(r.x)} son solo los sentados: faltan los ${r.s} de pie.`),
      h('RMP202-todas-llenas', r.b * r.x, `No todas las bancas se llenan en el segundo reparto: sobran ${r.v}.`),
      h('RMP202-sin-vacias', r.a * (r.s - r.c) / (r.b - r.a) + r.s, 'Faltaron las bancas vacías: en el segundo reparto se usan x menos las vacías.'),
    ] : [
      h('RMP202-sin-vacias', (r.s - r.c) / (r.b - r.a), `En el segundo reparto sobran ${r.v} bancas: se multiplica por x − ${r.u}.`),
      h('RMP203-vacia-como-persona', (r.s + r.u - r.c) / (r.b - r.a), `Cada banca vacía deja sin sentar a ${r.b} alumnos, no a uno.`),
      h('RMP204-personas', r.P, `${f(r.P)} son los alumnos, no las bancas.`),
      h('RMP202-suma', (r.s + r.b * r.u - r.c) / (r.b + r.a), 'Al pasar las x a un lado se restan: queda la diferencia de los dos repartos.'),
    ];
    return cerrar(rng, { datos: { tipo, a: r.a, s: r.s, b: r.b, v: r.v, c: r.c }, correcta: bien,
      errores, enunciado: textoRep(r), pregunta: [pide === 'P' ? '¿Cuántos alumnos hay?' : '¿Cuántas bancas hay?'],
      solucion: [[`Son los mismos alumnos: ${r.a}x + ${r.s} = ${r.b}(x − ${r.u})${r.c ? ` + ${r.c}` : ''}.`], [`Despejando, x = ${f(r.x)} bancas${pide === 'P' ? `, y los alumnos son ${r.a} · ${f(r.x)} + ${r.s} = ${f(r.P)}` : ''}.`]] });
  }

  // ---------- Idea 3: tuve, tengo, tendré ----------
  const NOMBRES = ['Ana', 'Beto', 'Carla', 'Diego', 'Elena', 'Fabio', 'Gina', 'Hugo', 'Inés', 'Jorge', 'Karen', 'Luis'];
  const dos = rng => { const a = rng.elegir(NOMBRES); let b = rng.elegir(NOMBRES); while (b === a) b = rng.elegir(NOMBRES); return [a, b]; };
  function tTendras(rng) {
    const m = rng.entero(16, 50), d = rng.entero(3, Math.min(30, m - 2)), F = m + d, B = m - d, [na, nb] = dos(rng);
    if (B < 2) return null;
    return cerrar(rng, { datos: { tipo: 'tendras', m, f: F }, correcta: B, unidad: 'años',
      errores: [h('RMP205-la-diferencia', d, `Pasan ${f(d)} años, que también son los que ${na} le lleva a ${nb}: falta restarlos de ${f(m)}.`),
        h('RMP206-punto-medio', (m + F) / 2, `${nb} es menor que ${na}: llegará a ${f(m)} cuando ${na} llegue a ${f(F)}.`),
        h('RMP206-mitad', F / 2, 'Nadie habla del doble: la mitad de la edad futura no viene al caso.'),
        h('RMP216-edad-futura', F, `${f(F)} es la edad de ${na} en ese momento, no la de ${nb} hoy.`)],
      enunciado: [`Hoy ${na} tiene ${f(m)} años y le dice a ${nb}: «Cuando tú tengas la edad que yo tengo, yo tendré ${f(F)} años».`],
      pregunta: [`¿Cuántos años tiene hoy ${nb}?`],
      solucion: [[`De ${f(m)} a ${f(F)} pasan ${f(d)} años, los mismos que ${na} le lleva a ${nb}.`], [`Hoy ${nb} tiene ${f(m)} − ${f(d)} = ${f(B)} años.`]] });
  }
  function tTenia(rng) {
    const m = rng.entero(16, 55), p = rng.entero(2, m - 6), B = (m + p) / 2, [na, nb] = dos(rng);
    if (!entero(B) || B - p < 2) return null;
    return cerrar(rng, { datos: { tipo: 'tenia', m, p }, correcta: B, unidad: 'años',
      errores: [h('RMP205-la-diferencia', B - p, `Esa es la diferencia; la edad de ${nb} es ${f(p)} más esa diferencia.`),
        h('RMP216-doble-salto', m - p, `${f(m)} − ${f(p)} junta dos saltos iguales: cada uno es la mitad.`),
        h('RMP206-mitad', m / 2, `Partir ${f(m)} en dos no usa los ${f(p)} años.`)],
      enunciado: [`${na} tiene ${f(m)} años y le dice a ${nb}: «Cuando yo tenía la edad que tú tienes, tú tenías ${f(p)} años».`],
      pregunta: [`¿Cuántos años tiene ${nb}?`],
      solucion: [[`Con x la edad de ${nb}, la diferencia es x − ${f(p)} antes y ${f(m)} − x hoy.`], [`x − ${f(p)} = ${f(m)} − x, así que x = ${f(B)} años.`]] });
  }
  function tCruzada(rng) {
    const k = rng.entero(2, 16), [na, nb] = dos(rng), pide = rng.elegir(['yo', 'tu']), Y = 4 * k, T = 3 * k, S = 7 * k, bien = pide === 'yo' ? Y : T;
    return cerrar(rng, { datos: { tipo: 'cruzada', S, pide }, correcta: bien, unidad: 'años',
      errores: [h('RMP204-la-otra', pide === 'yo' ? T : Y, 'Esa es la edad de la otra persona.'),
        h('RMP216-sin-pasado', pide === 'yo' ? 2 * S / 3 : S / 3, 'Es el doble de la edad que tenía antes, no de la de hoy.'),
        h('RMP206-mitad', S / 2, `Las edades no son iguales: uno le lleva al otro ${f(k)} años.`),
        h('RMP205-la-diferencia', k, 'Esa es la diferencia, no una edad.')],
      enunciado: [`${na} le dice a ${nb}: «Yo tengo el doble de la edad que tú tenías cuando yo tenía la edad que tú tienes». Hoy suman ${f(S)} años.`],
      pregunta: [`¿Cuántos años tiene ${pide === 'yo' ? na : nb}?`],
      solucion: [[`Con x la edad de ${nb} e y la de ${na}: antes ${nb} tenía 2x − y, y la frase da y = 2(2x − y), es decir, 3y = 4x.`], [`Con x + y = ${f(S)}: x = ${f(T)} e y = ${f(Y)}.`]] });
  }

  // ---------- Idea 4: lo que se hace en una hora ----------
  function tJuntos(rng) {
    const a = rng.entero(2, 20), b = rng.entero(a + 1, 60), x = a * b / (a + b);
    if (!entero(x)) return null;
    return cerrar(rng, { datos: { tipo: 'juntos', a, b }, correcta: x, unidad: 'h',
      errores: [h('RMP207-suma-horas', a + b, 'Juntas tardan menos, no más: se suma lo que hace cada una en una hora.'),
        h('RMP208-promedio', (a + b) / 2, `Juntas tardan menos que la más rápida, que tarda ${f(a)} horas.`),
        h('RMP209-la-rapida', a, 'Con la otra abierta, cada hora se llena más: tardan menos que la rápida sola.'),
        h('RMP207-resta-horas', b - a, 'Las horas no se restan: se suman las partes de una hora.')],
      enunciado: [`Una llave llena un tanque en ${f(a)} horas y otra, en ${f(b)} horas.`], pregunta: ['Abiertas las dos a la vez, ¿en cuántas horas lo llenan?'],
      solucion: [[`En una hora llenan 1/${a} + 1/${b} del tanque.`], [`El tiempo juntas es 1 entre esa suma: x = ${f(x)} h.`]] });
  }
  function tDesague(rng) {
    const a = rng.entero(2, 15), b = rng.entero(a + 1, 40), x = a * b / (b - a);
    if (!entero(x) || x > 80) return null;
    return cerrar(rng, { datos: { tipo: 'desague', a, b }, correcta: x, unidad: 'h',
      errores: [h('RMP207-suma-partes', a * b / (a + b), 'El desagüe quita agua: su parte de una hora se resta.'),
        h('RMP207-resta-horas', b - a, 'Se restan las partes de una hora, no las horas.'),
        h('RMP209-la-llave', a, 'Esa es la llave sola; con el desagüe abierto tarda más.')],
      enunciado: [`Una llave llena un tanque en ${f(a)} horas y un desagüe lo vacía en ${f(b)} horas. El tanque está vacío y se abren los dos.`],
      pregunta: ['¿En cuántas horas se llena?'],
      solucion: [[`En una hora queda 1/${a} − 1/${b} del tanque.`], [`El tiempo es 1 entre esa resta: x = ${f(x)} h.`]] });
  }
  function tUnoSolo(rng) {
    const a = rng.entero(4, 30), x = rng.entero(2, a - 1), b = a * x / (a - x);
    if (!entero(b) || b > 80 || b === a) return null;
    return cerrar(rng, { datos: { tipo: 'uno-solo', a, x }, correcta: b, unidad: 'h',
      errores: [h('RMP207-resta-horas', a - x, `Se quitan partes de una hora: 1/${x} − 1/${a}, no horas.`),
        h('RMP207-suma-partes', a * x / (a + x), 'La segunda llave hace lo que falta: las partes se restan.'),
        h('RMP208-doble', 2 * x, 'Duplicar el tiempo juntas solo sirve si las dos llaves son iguales.')],
      enunciado: [`Una llave llena un tanque en ${f(a)} horas. Con otra llave abierta a la vez, lo llenan en ${f(x)} horas.`],
      pregunta: ['¿En cuántas horas lo llenaría la otra llave sola?'],
      solucion: [[`Lo de la segunda en una hora es 1/${x} − 1/${a}.`], [`Sola tarda 1 entre esa resta: ${f(b)} h.`]] });
  }

  // ---------- Idea 5: el camino no cambia ----------
  // Rapideces creíbles en carretera (auditoría, 1 dic: salían combis a 120 km/h y a 20 km/h).
  const VS = [30, 40, 45, 50, 60, 70, 75, 80, 90];
  function tCamino(rng) {
    const v1 = rng.elegir(VS), v2 = rng.elegir(VS), dif = rng.elegir([0.5, 1, 2, 3]);
    if (v2 <= v1) return null;
    const x = dif * v1 * v2 / (v2 - v1);
    if (!entero(x) || x < 30 || x > 900) return null;
    return cerrar(rng, { datos: { tipo: 'mismo-camino', v1, v2, dif }, correcta: x, unidad: 'km',
      errores: [h('RMP210-resta-rapideces', dif * (v2 - v1), 'Se restan los tiempos de los dos viajes, no las rapideces.'),
        h('RMP211-rapidez-media', dif * (v1 + v2) / 2, 'Cada viaje tarda sus propias horas: no se usa la rapidez media.'),
        h('RMP211-suma', dif * (v1 + v2), 'Las rapideces se suman cuando dos van uno hacia el otro; aquí es un solo camino.'),
        h('RMP204-tiempo', x / v1, 'Ese es el tiempo del viaje lento; se pide la distancia.')],
      enunciado: [`Por el mismo camino, una combi a ${v1} km/h tarda ${dif === 0.5 ? 'media hora' : dif === 1 ? '1 hora' : `${f(dif)} horas`} más que a ${v2} km/h.`],
      pregunta: ['¿Cuántos km mide el camino?'],
      solucion: [[`Cada viaje tarda x entre su rapidez: x/${v1} − x/${v2} = ${f(dif)}.`], [`Despejando, x = ${f(x)} km.`]] });
  }
  function tEncuentro(rng) {
    const v1 = rng.elegir(VS), v2 = rng.elegir(VS), t = rng.elegir([1.5, 2, 2.5, 3, 4, 5]), Dd = (v1 + v2) * t;
    if (v1 === v2 || !entero(Dd)) return null;
    return cerrar(rng, { datos: { tipo: 'encuentro', D: Dd, v1, v2 }, correcta: t, unidad: 'h',
      errores: [h('RM4-resta-en-encuentro', Dd / Math.abs(v1 - v2), 'Al ir uno hacia el otro se acercan la suma de lo que avanza cada uno, no la diferencia.'),
        h('RMP215-uno-solo', Dd / Math.max(v1, v2), 'Ese es el tiempo de una sola combi haciendo todo el camino.'),
        h('RMP211-rapidez-media', Dd / ((v1 + v2) / 2), 'Las rapideces no se promedian: cada hora se acercan su suma.'),
        h('RMP215-la-lenta', Dd / Math.min(v1, v2), 'Ese es el tiempo de la combi lenta sola.')],
      enunciado: [`Dos pueblos están a ${f(Dd)} km. A la misma hora sale una combi de cada uno, una hacia la otra, a ${v1} km/h y a ${v2} km/h.`],
      pregunta: ['¿En cuántas horas se encuentran?'],
      solucion: [[`Cada hora se acercan ${v1} + ${v2} = ${v1 + v2} km.`], [`${f(Dd)} ÷ ${v1 + v2} = ${f(t)} h.`]] });
  }
  function tAlcance(rng) {
    const v1 = rng.elegir(VS), v2 = rng.elegir(VS), t = rng.elegir([0.5, 1, 1.5, 2, 3, 4]);
    if (v1 <= v2) return null;
    const d0 = (v1 - v2) * t;
    if (!entero(d0)) return null;
    return cerrar(rng, { datos: { tipo: 'alcance', d0, v1, v2 }, correcta: t, unidad: 'h',
      errores: [h('RM4-suma-en-alcance', d0 / (v1 + v2), 'Van en el mismo sentido: el de atrás solo descuenta la diferencia de rapideces.'),
        h('RMP215-solo-uno', d0 / v1, 'En ese tiempo el de adelante también avanzó.'),
        h('RMP211-rapidez-media', d0 / ((v1 + v2) / 2), 'Las rapideces no se promedian: cada hora se acercan su diferencia.'),
        h('RMP215-el-de-adelante', d0 / v2, 'La ventaja se divide entre lo que se acercan por hora, no entre la rapidez del de adelante.')],
      enunciado: [`Un camión va a ${v2} km/h por una carretera. ${f(d0)} km detrás, por el mismo camino, va un auto a ${v1} km/h.`],
      pregunta: ['¿En cuántas horas lo alcanza?'],
      solucion: [[`Cada hora la ventaja baja ${v1} − ${v2} = ${v1 - v2} km.`], [`${f(d0)} ÷ ${v1 - v2} = ${f(t)} h.`]] });
  }

  // ---------- Idea 6: si costara menos, compraría más ----------
  function compra(rng, mas) {
    const n = rng.entero(6, 40), p = rng.entero(1, 60), G = n * p, r = rng.entero(1, 12), p2 = mas ? p + r : p - r;
    if (p2 <= 0) return null;
    const n2 = G / p2;
    if (!entero(n2) || n2 === n || Math.abs(n2 - n) > 15) return null;
    return { n, p, G, r, p2, n2, m: Math.abs(n2 - n), mas, neg: mas ? Math.abs(n2 - n) - n : -Math.abs(n2 - n) - n };
  }
  // Cada cosa con un precio creíble en soles (auditoría, 1 dic: salían lapiceros de S/ 40).
  const COSAS = [['cuadernos', 'cuaderno', 3, 15], ['lapiceros', 'lapicero', 1, 6], ['polos', 'polo', 10, 45], ['libros', 'libro', 10, 60]];
  function tCompra(rng, tipo) {
    const c = compra(rng, tipo === 'costara-mas');
    if (!c) return null;
    const posibles = COSAS.filter(k => c.p >= k[2] && c.p <= k[3]);
    if (!posibles.length) return null;
    const [cosas, cosa] = rng.elegir(posibles), pidePrecio = tipo === 'precio', bien = pidePrecio ? c.p : c.n;
    const errores = pidePrecio ? [
      h('RMP212-precio-imaginado', c.p2, 'Ese es el precio de la compra imaginada.'),
      h('RMP214-la-cantidad', c.n, `Esa es la cantidad; el precio es ${f(c.G)} ÷ ${f(c.n)}.`),
      h('RMP213-el-cambio', c.r, `Eso es cuánto ${c.mas ? 'subiría' : 'bajaría'} el precio.`),
    ] : [
      h('RMP212-compra-imaginada', c.n2, 'Esa es la cantidad de la compra imaginada.'),
      h('RMP213-el-cambio', c.m, `Eso es lo que ${c.mas ? 'faltaría' : 'se agregaría'}, no lo que se compró.`),
      h('RMP214-el-precio', c.p, 'Ese es el precio de uno, no la cantidad.'),
      h('RMP212-raiz-sin-signo', Math.abs(c.neg), 'Esa es la otra raíz sin su signo; la raíz es negativa y se descarta.'),
    ];
    return cerrar(rng, { datos: { tipo, G: c.G, r: c.r, m: c.m }, correcta: bien, unidad: pidePrecio ? 'soles' : cosas,
      errores,
      enunciado: [`Con S/ ${f(c.G)} se compraron ${cosas}. Si cada ${cosa} costara S/ ${c.r} ${c.mas ? 'más' : 'menos'}, se habrían comprado ${c.m} ${c.mas ? 'menos' : 'más'}.`],
      pregunta: [pidePrecio ? `¿Cuánto costó cada ${cosa}?` : `¿Cuántos ${cosas} se compraron?`],
      solucion: [[`Con x ${cosas}: (x ${c.mas ? '−' : '+'} ${c.m})(${f(c.G)}/x ${c.mas ? '+' : '−'} ${c.r}) = ${f(c.G)}.`], [`Sale una cuadrática con raíces ${f(c.n)} y ${f(c.neg)}; la negativa se descarta: x = ${f(c.n)}${pidePrecio ? `, y cada uno costó ${f(c.G)} ÷ ${f(c.n)} = S/ ${f(c.p)}` : ''}.`]] });
  }

  const CONSTR = {
    resto: tResto, total: tTotal, 'mas-litros': tMasLitros,
    bancas: r => tBancas(r, 'bancas'), personas: r => tBancas(r, 'personas'), ultima: r => tBancas(r, 'ultima'),
    tendras: tTendras, tenia: tTenia, cruzada: tCruzada,
    juntos: tJuntos, desague: tDesague, 'uno-solo': tUnoSolo,
    'mismo-camino': tCamino, encuentro: tEncuentro, alcance: tAlcance,
    cantidad: r => tCompra(r, 'cantidad'), precio: r => tCompra(r, 'precio'), 'costara-mas': r => tCompra(r, 'costara-mas'),
  };
  const TIPOS_POR_IDEA = {
    traducir: ['resto', 'total', 'mas-litros'],
    'dos-repartos': ['bancas', 'personas', 'ultima'],
    edades: ['tendras', 'tenia', 'cruzada'],
    trabajo: ['juntos', 'desague', 'uno-solo'],
    moviles: ['mismo-camino', 'encuentro', 'alcance'],
    cuadratica: ['cantidad', 'precio', 'costara-mas'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 2000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'resto': return d.R / ((1 - fv(d.f1)) * (1 - fv(d.f2)));
      case 'total': return d.R / (1 - fv(d.f1) - fv(d.f2));
      case 'mas-litros': return d.k / (1 - fv(d.f1) - fv(d.fq));
      case 'bancas': case 'personas': case 'ultima': {
        const u = d.c ? d.v + 1 : d.v, x = (d.s + d.b * u - d.c) / (d.b - d.a);
        return d.tipo === 'personas' ? d.a * x + d.s : x;
      }
      case 'tendras': return 2 * d.m - d.f;
      case 'tenia': return (d.m + d.p) / 2;
      case 'cruzada': return d.pide === 'yo' ? 4 * d.S / 7 : 3 * d.S / 7;
      case 'juntos': return d.a * d.b / (d.a + d.b);
      case 'desague': return d.a * d.b / (d.b - d.a);
      case 'uno-solo': return d.a * d.x / (d.a - d.x);
      case 'mismo-camino': return d.dif * d.v1 * d.v2 / (d.v2 - d.v1);
      case 'encuentro': return d.D / (d.v1 + d.v2);
      case 'alcance': return d.d0 / (d.v1 - d.v2);
      case 'cantidad': case 'precio': case 'costara-mas': {
        // r·n² ± r·m·n − m·G = 0: la raíz positiva.
        const s = d.tipo === 'costara-mas' ? -1 : 1, B = s * d.m, C = -d.m * d.G / d.r, n = (-B + Math.sqrt(B * B - 4 * C)) / 2;
        return d.tipo === 'precio' ? d.G / n : n;
      }
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Planteo de ecuaciones: fracciones, repartos, edades, trabajo, móviles y compras', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
