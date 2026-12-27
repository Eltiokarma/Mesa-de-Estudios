/*
 * Teoría de «Cortes, pesadas y balanzas» (razonamiento-matematico.cortes-y-pesadas). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 12 del plan de calidad (docs/plan-calidad.md §7), quinta unidad de la rama «Números y
 * patrones». Propuesta: docs/etapa12/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: contar lo que hace cada operación (cada corte, cada pesada) y armar el caso que lo alcanza.
 *   1. cortes «Cortes y trozos no coinciden» (la soga de la ferretería y el aro cerrado) · 2. apilar «Apilar: cada corte
 *   duplica» (la guillotina de la imprenta) · 3. sustituir «Cambiar por lo que pesa igual» (la balanza del puesto de
 *   frutas) · 4. pesas-en-dos-platillos «Pesas en los dos platillos» (el saco y las pesas de 1, 3 y 9 kg) ·
 *   5. sacar-una-cantidad «Una pesada parte un montón» (el arroz de la bodega) · 6. minimo-de-pesadas «Cada pesada deja
 *   un tercio» (la canica distinta).
 * cortes, sustituir, pesas-en-dos-platillos y minimo-de-pesadas conservan su id con otra Predice; apilar y
 * sacar-una-cantidad son nuevas. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionCP, estudiadaCP).
 * No repite Máximos y mínimos (viajes, el entero que sigue), Certezas (el peor caso de una extracción; aquí se usa),
 * Álgebra (la balanza que despeja x) ni Exponentes y radicales (la hoja que se dobla).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-pesadas fija sus papeles y cortes-y-pesadas.test.js lo
 * comprueba):
 *   f violeta ... lo pedido y su resultado: c (cortes), a (la parte buscada), k (pesadas), lo que se pide. En las figuras,
 *                 solo al resolver.
 *   o naranja ... el primer dato: L, T, M, N; el saco; las piñas
 *   i turquesa .. el segundo dato o el factor: d, p; las pesas; las papayas
 *   tinta ....... n (trozos), los mangos y los números de todos los días. Sin verde ni carmín (no hay ángulos; el verde
 *                 no va junto al naranja).
 * Letras (letras): L, d, n, c, T, M, p, a, N, k. «×» y «÷» en el texto.
 * Errores: RMP1, RMP35, RMP36, RMP38, RMP39, RMP117 y RMP233 a RMP240 (docs/investigacion/codigos-rm-procesos.md,
 * hipótesis).
 * Historia: el problema de las pesas de Bachet (1612). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: contar los cortes sin confundirlos con los trozos, en una soga abierta y en un aro cerrado.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla cuántos cortes (o postes) piden unos trozos, y cuánto tiempo toman.
 *   Orden de atención: 1.º la soga y sus puntas · 2.º los trozos · acción: cambiar los cortes.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿cuántos cortes son: tantos como trozos o uno menos?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de cortes y pesadas (plantillas/cortes-pesadas/motor.js) calcula la mesa «La sierra y la balanza» (Mesa 5).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/cortes-pesadas/motor.js'))
    : fabrica(root.Kit, root.MotorCortes);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC) {
  'use strict';
  const PZ = 'rm-pesadas';
  const SEP = '   ·   ';   // entre dos lecturas: ahí se puede partir el renglón (nucleo/ecuacion.js)
  const f0 = v => Kit.formatear(v, 0);
  const f1 = v => Kit.formatear(v, 1);
  const f2 = v => Kit.formatear(v, 2);
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const L = { v: 'c-o', t: 'L' }, D = { v: 'c-i', t: 'd' }, NT = 'n', C = { v: 'c-f', t: 'c' };
  const TT = { v: 'c-o', t: 'T' };
  const MM = { v: 'c-o', t: 'M' }, PP = { v: 'c-i', t: 'p' }, AA = { v: 'c-f', t: 'a' };
  const NN = { v: 'c-o', t: 'N' }, K = { v: 'c-f', t: 'k' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer dato: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el segundo dato o el factor: turquesa
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const num = v => (entero(v) ? f0(v) : Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? f1(v) : f2(v));
  const pl = (x, uno, varios) => `${num(x)} ${x === 1 ? uno : varios}`;
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su valor.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.fuente) e.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      if (o.letra && 'ABCDE'[o.alternativas.indexOf(o.correcta)] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta no está en ${o.letra}`);
      e.alternativas = o.alternativas;
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto })));
    }
    return e;
  }
  // Opciones numéricas: la correcta y los errores que dan un valor distinto, positivo y con a lo más dos decimales.
  function opcionesNum(correcta, distractores, sufijo = '', max = 4) {
    const fmt = v => num(v) + sufijo;
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor) || d.valor <= 0 || !entero(d.valor * 100) || vistos.has(fmt(d.valor)) || ops.length >= max) continue;
      vistos.add(fmt(d.valor)); ops.push({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  // Busca un caso cuyas opciones lleguen a cuatro (la correcta y tres errores distintos con su valor).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 160; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    if (!ops) throw new Error('conOpciones: sin caso');
    return { c, ops };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const ESCALA = 'El dibujo no está a escala.';

  // ====================================================================================================================
  // ---------- Idea 1: cortes y trozos ----------
  // Objeto de la primera pantalla: la soga de la ferretería (rm-pesadas, escena «soga»). Cambia: cuántos cortes. ·
  // Permanece: la soga de 12 m. · Progresa: los trozos y su largo. · Se reserva: el aro cerrado (Predice). · Debe verse:
  // en la soga abierta los trozos son uno más que los cortes.
  const J1 = { L: 12, d: 2 };
  const SOL_J1 = [1, 2, 3, 4, 5, 6, 7].filter(c => Math.abs(J1.L / (c + 1) - J1.d) < 1e-9);
  if (SOL_J1.length !== 1 || SOL_J1[0] !== 5) throw new Error('juego de la idea 1: un solo número de cortes');
  const largoJ1 = c => { const x = J1.L / (c + 1); return entero(x * 10) ? `de ${num(x)} m` : `de unos ${f1(x)} m`; };
  function dibujoJ1(v) {
    return fig({ escena: 'soga', meta: 'Soga de 12 m', cortes: v.c, rotL: { t: 'L = 12 m', papel: 'dato' }, rotTrozo: { t: entero(J1.L / (v.c + 1) * 10) ? `d = ${num(J1.L / (v.c + 1))} m` : `d ≈ ${f1(J1.L / (v.c + 1))} m`, papel: 'factor' } });
  }
  // Datos que se repiten en los ejercicios de la idea (herramientas, no el paso hecho).
  const D1_LET = 'L: largo de la soga o del aro; d: largo de cada trozo; n: trozos; c: cortes.';
  const D1_N = 'Trozos iguales: n = L ÷ d.';
  // Ronda 1 del lector (3 dic): los Datos ya no traen la regla de la idea (c = n − 1, c = n, postes = tramos + 1), que
  // regalaba la respuesta; traen qué es un tramo y cómo se cuentan.
  const D1_TRAMO = (cosa, vecinos = 'vecinos') => `Tramo: el espacio entre dos ${cosa} ${vecinos}. Tramos = largo ÷ distancia entre ${cosa}.`;
  const D1_CM = '1 m = 100 cm.';
  const D1_H = '1 h = 60 min.';
  // Contextos: «Ahora tú» usa soga, aro de alambre y postes de luz; «Así se resuelve», cinta, manguera y estacas.
  const CTX1 = {
    ahora: { soga: { nombre: 'Una soga', cierre: '', u: 'm', Ls: [12, 60], ds: [2, 3, 4, 5, 6] }, aro: { nombre: 'Un aro de alambre', cierre: ', cerrado,', u: 'cm', Ls: [40, 150], ds: [5, 8, 10, 12, 15, 20] },
      postes: { cosa: 'postes de luz', uno: 'uno', cuantos: 'Cuántos', abierta: 'Una calle recta', cerrada: 'Alrededor de una plaza', u: 'm', Ls: [60, 400], ds: [10, 20, 25, 30, 40, 50] } },
    resuelve: { soga: { nombre: 'Una cinta de tela', cierre: '', u: 'cm', Ls: [60, 300], ds: [10, 12, 15, 20, 25, 30] }, aro: { nombre: 'Una manguera unida en aro', cierre: '', u: 'cm', Ls: [60, 240], ds: [10, 12, 15, 20, 30] },
      postes: { cosa: 'estacas', uno: 'una', cuantos: 'Cuántas', abierta: 'Un cerco recto', cerrada: 'Alrededor de un corral', u: 'm', Ls: [24, 120], ds: [2, 3, 4, 5, 6] } },
  };
  function casoCortes(r, tipo, cual) {
    const ctx = CTX1[cual][tipo];
    for (let i = 0; i < 400; i++) {
      const d = r.elegir(ctx.ds), n = r.ent(Math.max(3, Math.ceil(ctx.Ls[0] / d)), Math.floor(ctx.Ls[1] / d)), Ln = n * d;
      const min = r.ent(2, 6), cerrada = tipo === 'aro' || (tipo === 'postes' && r() < 0.5);
      if (n < 3 || n > 30) continue;
      const clave = `${tipo}|${cerrada ? 'c' : 'a'}|${Ln}|${d}`;
      if (usado('cortes', clave)) continue;
      return { tipo, ctx, d, n, L: Ln, min, cerrada, c: cerrada ? n : n - 1, postes: cerrada ? n : n + 1 };
    }
    throw new Error('casoCortes');
  }
  function enunCortes(c) {
    if (c.tipo === 'postes') return c.cerrada
      ? `${c.ctx.cerrada}, cuyo contorno mide ${c.L} ${c.ctx.u}, se ponen ${c.ctx.cosa}: ${c.ctx.uno} cada ${c.d} ${c.ctx.u}. ¿${c.ctx.cuantos} ${c.ctx.cosa} hacen falta?`
      : `${c.ctx.abierta} de ${c.L} ${c.ctx.u} lleva ${c.ctx.cosa}: ${c.ctx.uno} cada ${c.d} ${c.ctx.u}, también en las dos puntas. ¿${c.ctx.cuantos} ${c.ctx.cosa} hacen falta?`;
    return `${c.ctx.nombre} de ${c.L} ${c.ctx.u}${c.ctx.cierre} se corta en trozos de ${c.d} ${c.ctx.u}. Cada corte toma ${c.min} minutos. ¿Cuántos minutos toman todos los cortes?`;
  }
  function opcionesCortes(c) {
    if (c.tipo === 'postes') {
      return opcionesNum(c.postes, c.cerrada ? [
        { id: 'abierta', valor: c.n + 1, error: 'RMP1', siFuera: `Los ${c.n} tramos están bien contados, pero el contorno es cerrado: el último tramo vuelve al primer poste, que ya estaba puesto.` },
        { id: 'menos', valor: c.n - 1, error: 'RMP1', siFuera: `Contar ${c.n} tramos está bien, pero en un contorno cerrado hay un poste al inicio de cada tramo: ${c.n}, no uno menos.` },
        { id: 'tramos2', valor: c.n + 2, error: 'RMP1', siFuera: `Los ${c.n} tramos están bien, pero se sumaron dos puntas que el contorno cerrado no tiene.` },
      ] : [
        { id: 'tramos', valor: c.n, error: 'RMP1', siFuera: `Los ${c.n} tramos están bien contados, pero la calle es abierta: hay un poste más, el de la otra punta.` },
        { id: 'menos', valor: c.n - 1, error: 'RMP1', siFuera: `Contar ${c.n} tramos está bien, pero así faltan los postes de las dos puntas.` },
        { id: 'mas2', valor: c.n + 2, error: 'RMP1', siFuera: `Bien los ${c.n} tramos y las puntas, pero las puntas suman un solo poste más, no dos: un tramo une dos postes.` },
      ]);
    }
    return opcionesNum(c.c * c.min, (c.cerrada ? [
      { id: 'menos', valor: (c.n - 1) * c.min, error: 'RMP1', siFuera: `Contar ${c.n} trozos está bien. Pero el aro no tiene puntas: el primer corte solo lo abre, y hacen falta ${c.n} cortes.` },
      { id: 'mas', valor: (c.n + 1) * c.min, error: 'RMP1', siFuera: `Contar ${c.n} trozos está bien, pero en un aro hay tantos cortes como trozos, no uno más.` },
      { id: 'cortes', valor: c.c, error: 'RMP204', siFuera: `Los ${c.c} cortes están bien contados, pero se pregunta el tiempo: cada corte toma ${c.min} minutos.` },
    ] : [
      { id: 'trozos', valor: c.n * c.min, error: 'RMP1', siFuera: `Contar ${c.n} trozos está bien, pero el último trozo queda suelto sin cortarlo: son ${c.n - 1} cortes.` },
      { id: 'mas', valor: (c.n + 1) * c.min, error: 'RMP1', siFuera: `Contar ${c.n} trozos está bien, pero en una soga los cortes son uno menos que los trozos, no uno más.` },
      { id: 'cortes', valor: c.c, error: 'RMP204', siFuera: `Los ${c.c} cortes están bien contados, pero se pregunta el tiempo: cada corte toma ${c.min} minutos.` },
    ]), ' min');
  }
  function figCortes(c) {
    if (c.tipo === 'postes') return fig({ escena: 'soga', postes: true, parcial: true, cerrada: c.cerrada, cortes: 0, rotL: { t: `${c.cerrada ? 'contorno: ' : ''}${c.L} ${c.ctx.u}`, papel: 'dato' }, rotTrozo: { t: `cada ${c.d} ${c.ctx.u}`, papel: 'factor' }, nota: ESCALA });
    const corto = !c.cerrada && c.d / c.L * 272 < 40;   // la cota del trozo se dibuja de 40: el dibujo no está a escala
    return fig(Object.assign({ escena: 'soga', cerrada: c.cerrada, cortes: 0, trozo: c.d / c.L, rotL: { t: `${c.cerrada ? 'Aro de ' : ''}${c.L} ${c.ctx.u}`, papel: 'dato' }, rotTrozo: { t: `${c.cerrada ? 'trozos de ' : ''}${c.d} ${c.ctx.u}`, papel: 'factor' } }, corto ? { nota: ESCALA } : {}));
  }
  function solCortes(c) {
    if (c.tipo === 'postes') return { texto: `${c.L} ÷ ${c.d} = ${c.n} tramos. ${c.cerrada ? 'El contorno es cerrado: tantos postes como tramos.' : 'La calle es abierta y lleva poste en las dos puntas: uno más.'}`, ecuacion: c.cerrada ? [`${c.n} tramos  →  `, F(c.postes)] : [`${c.n} + 1 = `, F(c.postes)] };
    return { texto: `${c.L} ÷ ${c.d} = ${c.n} trozos. ${c.cerrada ? 'En el aro, tantos cortes como trozos' : 'En la soga, un corte menos'}: ${c.c} cortes de ${c.min} minutos.`, ecuacion: [`${c.c} × ${c.min} = `, F(`${c.c * c.min} min`)] };
  }
  const cortes = {
    id: 'cortes',
    titulo: 'Cortes y trozos no coinciden',
    pregunta: '¿Cuántos cortes hacen falta para tantos trozos?',
    temas: ['Cortes de una soga y de un aro'],
    pieza: PZ,
    aprendizaje: 'En una soga abierta los trozos son uno más que los cortes; en un aro cerrado, tantos como los cortes.',
    actividad: 'Cortar la soga de la ferretería y contar los trozos que salen.',
    // Lee: la soga, las letras y qué mirar. No dice qué pasa en un aro cerrado (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La soga de la ferretería', texto: 'En la ferretería, don Julio vende la soga por metros. Hoy tiene que partir una soga de 12 m en trozos iguales, y cada vez que cierra la tijera hace un corte.',
          pieza: PZ, dibujo: fig({ escena: 'soga', cortes: 0, rotL: { t: 'L = 12 m', papel: 'dato' } }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', L, ' es el largo de la soga, ', D, ' el largo de cada trozo, ', NT, ' cuántos trozos salen y ', C, ' cuántos cortes se hacen.'] },
        { titulo: 'Cuántos trozos', texto: 'Si los trozos son iguales, se cuentan dividiendo: una soga de 12 m en trozos de 3 m da 4 trozos, porque 12 entre 3 es 4. Lo que falta saber es cuántos cortes pide cada número de trozos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos cortes hace don Julio. Cuenta los trozos con cada número y fíjate en las dos puntas de la soga.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Don Julio corta una soga de 12 m en trozos iguales. Cada corte la parte en un punto.',
      mision: {
        texto: 'Corta la soga en trozos de 2 m.',
        logrado: v => v.c === SOL_J1[0],
        bien: ['Listo: seis trozos de 2 m. Cuenta los cortes: uno menos que los trozos.'],
      },
      voz: 'Mira las dos puntas de la soga.',
      leyenda: [
        { s: L, t: 'el largo de la soga' },
        { s: D, t: 'el largo de cada trozo' },
        { s: NT, t: 'los trozos que salen' },
        { s: C, t: 'los cortes de la tijera' },
      ],
      controles: [{ id: 'c', etiqueta: 'Cortes c', min: 1, max: 7, paso: 1, inicio: 1, decimales: 0, color: 'c-f' }],
      dibujo: v => dibujoJ1(v),
      lectura: v => [C, ` = ${v.c}: `, NT, ` = ${v.c + 1} trozos ${largoJ1(v.c)}`],
      minimo: 3,
    },
    // Predice (23 dic 2026): el aro cortado en trozos iguales es una situación de la mesa «La sierra y la balanza»; aquí se
    // pide un paso más, que la mesa no arma: los cortes del aro (cerrado) y después los de cada trozo suelto (abierto).
    predice: {
      pregunta: 'Un aro de alambre de 60 cm, cerrado, se corta en trozos de 12 cm. Después, cada trozo se corta por la mitad. ¿Cuántos cortes se hacen en total?',
      datos: ['Aro: alambre cerrado, con sus dos puntas unidas.'],
      voz: 'Piensa qué hace el primer corte.',
      opciones: [
        { id: 'menos', texto: '9 cortes', error: 'RMP1', siFuera: 'En la soga sí sobraba una punta y los cortes eran uno menos que los trozos. Pero el aro no tiene puntas: con 4 cortes queda un trozo de 24 cm.' },
        { id: 'c', texto: '10 cortes', correcta: true },
        { id: 'mas', texto: '15 cortes', error: 'RMP1', siFuera: 'Contar los trozos está bien: 60 ÷ 12 = 5. Pero cada trozo suelto ya tiene dos puntas: partirlo por la mitad pide 1 corte, no 2.' },
      ],
      dibujo: fig({ escena: 'soga', cerrada: true, cortes: 0, rotL: { t: 'Aro de 60 cm', papel: 'dato' }, rotTrozo: { t: 'trozos de 12 cm', papel: 'factor' } }),
      revelar: fig({ escena: 'soga', cerrada: true, cortes: 10, rotL: { t: 'Aro de 60 cm', papel: 'dato' }, rotTrozo: { t: '5 + 5 = 10 cortes', papel: 'seguro' } }),
      coincide: 'Coincide: el aro pide 5 cortes para sus 5 trozos de 12 cm, y cada trozo, 1 corte más.',
      noCoincide: 'Revisemos qué hace el primer corte en un aro que no tiene puntas.',
    },
    mira: {
      haz: ['Haz el primer corte', 'Corta la soga abierta', 'Parte cada trozo en dos'],
      pieza: PZ,
      datos: { escena: 'soga', cerrada: true, cortes: [0, 1, 5, 10], rotL: { t: 'Aro de 60 cm', papel: 'dato' },
        rotTrozo: [{ t: 'trozos de 12 cm', papel: 'factor' }, { t: 'abierto: una soga de 60 cm', papel: 'factor' }, { t: '5 cortes y 5 trozos', papel: 'factor' }, { t: '5 + 5 = 10 cortes', papel: 'seguro' }] },
      voz: 'Primero se cuentan los trozos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los trozos de 12 cm se cuentan dividiendo 60 entre 12: salen 5 trozos. Falta ver cuántos cortes piden.', ecuacion: [NT, ' = 60 ÷ 12 = 5'] },
        { estado: { corte: 1 }, texto: 'El primer corte no suelta ningún trozo: solo abre el aro. Queda una soga de 60 cm, con dos puntas.' },
        { estado: { corte: 2 }, texto: 'Esa soga abierta, en 5 trozos, pide 4 cortes más, uno menos que los trozos. En el aro son tantos cortes como trozos.', ecuacion: [C, ' = 1 + 4 = 5'] },
        { estado: { corte: 3 }, texto: 'Cada trozo de 12 cm ya está suelto y tiene dos puntas: partirlo por la mitad pide 1 corte. Son 5 cortes más.', ecuacion: ['5 + 5 = ', F('10'), ' cortes'] },
      ],
    },
    regla: {
      texto: 'Cada trozo queda entre dos cortes o entre un corte y una punta. La soga abierta tiene dos puntas: un corte menos que trozos. El aro cerrado no tiene puntas: tantos cortes como trozos. Con postes, igual: en una línea con postes en las dos puntas, un poste más que tramos; en un contorno cerrado, tantos como tramos.',
      ecuacion: ['aro:  ', C, ' = ', NT, ' = 60 ÷ 12 = ', F('5')],
      dibujo: fig({ escena: 'soga', cerrada: true, cortes: 5, rotL: { t: 'Aro de 60 cm', papel: 'dato' }, rotTrozo: { t: 'n = 5 trozos, c = 5 cortes', papel: 'factor' } }),
      condicion: 'los trozos son iguales (n = L ÷ d sale entero) y cada corte parte un solo punto, sin doblar la soga.',
      voz: 'Primero los trozos; después mira las puntas.',
    },
    // En el mundo (docs/teoria.md, 4k). El Peruano (2 jul 2017): la Línea 1 va de Villa El Salvador a San Juan de
    // Lurigancho con 26 estaciones en 34,6 km. JR East: la Yamanote es un circuito de 30 estaciones desde el 14 mar 2020
    // (Takanawa Gateway). Usa la regla de la idea con estaciones (puntos) y tramos, sin los números de la Predice.
    mundo: {
      hecho: 'Una línea de tren tiene una estación más que tramos',
      parrafos: [
        'La Línea 1 del Metro de Lima va de Villa El Salvador a Bayóvar, en San Juan de Lurigancho, y tiene 26 estaciones. Entre dos estaciones vecinas hay un tramo de vía, y un tren que va de punta a punta recorre 25 tramos.',
        'Es la cuenta de la soga, con estaciones en vez de cortes: en una línea abierta queda una estación en cada punta. Por eso, para saber cuántos tramos recorre un viaje, se cuentan sus estaciones y se resta una.',
      ],
      pregunta: {
        texto: 'La línea Yamanote, en Tokio, es un circuito cerrado: sus trenes dan la vuelta y regresan a la primera estación. Tiene 30 estaciones. ¿Cuántos tramos hay entre estaciones vecinas?',
        opciones: [
          { id: 'c', texto: '30 tramos', correcta: true },
          { id: 'menos', texto: '29 tramos', error: 'RMP1', siFuera: 'Restar una estación sirve en la Línea 1, que tiene dos puntas. Pero un circuito cerrado no tiene puntas: la última estación se une con la primera por un tramo más.' },
          { id: 'mas', texto: '31 tramos', error: 'RMP1', siFuera: 'Es cierto que cada estación tiene tramos a sus dos lados, pero cada tramo une dos estaciones vecinas: no hay tramos de más.' },
        ],
        porque: 'En un circuito cerrado, como en un aro, de cada estación sale un tramo hacia la siguiente, y el de la última vuelve a la primera: 30 estaciones, 30 tramos.',
      },
      fuente: 'El Peruano: Línea 1 con 26 estaciones de Villa El Salvador a Bayóvar; JR East: Yamanote, circuito de 30 estaciones desde 2020.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['soga', 'aro', 'postes'][s % 3], c = casoCortes(r, tipo, 'resuelve');
        const datos = c.tipo === 'postes' ? [D1_TRAMO(c.ctx.cosa, c.ctx.uno === 'una' ? 'vecinas' : 'vecinos')] : [D1_LET, D1_N];
        const reglaTxt = c.tipo === 'postes'
          ? (c.cerrada ? 'En un contorno cerrado, cada tramo empieza en una estaca: tantas estacas como tramos.' : 'En una línea abierta con estacas en las dos puntas, hay una estaca más que tramos.')
          : (c.cerrada ? 'En un aro cerrado no hay puntas: tantos cortes como trozos (c = n).' : 'En una cinta abierta, el último trozo ya queda suelto: un corte menos que los trozos (c = n − 1).');
        return {
          enunciado: enunCortes(c), datos, dibujo: figCortes(c),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'postes' ? 'Piden cuántas estacas hacen falta.' : 'Piden el tiempo de todos los cortes.' },
            { tipo: 'datos', texto: c.tipo === 'postes' ? `${c.cerrada ? 'Contorno cerrado' : 'Línea abierta'} de ${c.L} ${c.ctx.u}, una estaca cada ${c.d} ${c.ctx.u}.` : `L = ${c.L} ${c.ctx.u}, d = ${c.d} ${c.ctx.u}, ${c.min} minutos por corte; ${c.cerrada ? 'es cerrada' : 'es abierta'}.` },
            { tipo: 'regla', texto: reglaTxt },
            { tipo: 'cuentas', texto: c.tipo === 'postes' ? `${c.L} ÷ ${c.d} = ${c.n} tramos.` : `${c.L} ÷ ${c.d} = ${c.n} trozos, así que ${c.c} cortes.`, ecuacion: c.tipo === 'postes' ? (c.cerrada ? [`${c.n} tramos  →  `, F(c.postes)] : [`${c.n} + 1 = `, F(c.postes)]) : [`${c.c} × ${c.min} = `, F(`${c.c * c.min} min`)] },
            { tipo: 'sentido', texto: c.tipo === 'postes' ? 'Comprobación: en un dibujo chico, con 2 tramos, la línea abierta lleva 3 estacas y el contorno cerrado, 2.' : `Comprobación: ${c.c} cortes dejan ${c.cerrada ? `${c.c} trozos en el aro` : `${c.c + 1} trozos en la cinta`}, los ${c.n} que se pedían.` },
          ],
          respuesta: c.tipo === 'postes' ? [F(`${c.postes} estacas`)] : [F(`${c.c * c.min} minutos`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 soga abierta y su tiempo · 1 aro cerrado y su tiempo · 2 postes en una calle
    // (con las dos puntas) o alrededor de una plaza. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta los trozos y después mira las puntas.',
      generar(s) {
        const r = azar(s), tipo = ['soga', 'aro', 'postes'][s % 3];
        const { c, ops } = conOpciones(() => casoCortes(r, tipo, 'ahora'), opcionesCortes);
        const datos = c.tipo === 'postes' ? [D1_TRAMO(c.ctx.cosa, c.ctx.uno === 'una' ? 'vecinas' : 'vecinos')] : [D1_LET, D1_N];
        return { pregunta: enunCortes(c), datos, dibujo: figCortes(c), opciones: ops, solucion: solCortes(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cortes y trozos» ----------
  // Comprobados al cargar y aparte en scratchpad e12/rm/ejemplos.py: 1 → 4 · 2 → 6 · 3 → 6 · 4 → 6 · 5 → 8 · 6 → 10 ·
  // 7 → 18 · 8 → 20 · 9 → 3 · 10 → 22 · 11 → 28 (B) · 12 → 20 (E) · 13 → 16 (A) · 14 → 9 (D) · 15 → 3 h (C).
  if (20 / 4 - 1 !== 4 || 300 / 50 !== 6 || 48 / 8 !== 6 || 100 / 20 + 1 !== 6 || (30 / 5 - 1) * 2 !== 10 || 90 / 15 * 3 !== 18
    || 240 / 12 !== 20 || 18 / (5 + 1) !== 3 || 2 * (300 / 30 + 1) !== 22 || (240 / 30 - 1) * 4 !== 28 || 4 * 15 / 3 !== 20
    || (60 - 20) / 5 + 8 !== 16 || 100 / 20 + (100 / 20 - 1) !== 9 || (200 / 25 + 1) * 20 !== 180) throw new Error('ejemplos de la idea 1');
  const sogaF = (Lt, dt, o = {}) => fig(Object.assign({ escena: 'soga', cortes: 0, rotL: { t: Lt, papel: 'dato' }, rotTrozo: dt ? { t: dt, papel: 'factor' } : undefined }, o));
  const EJEMPLOS_COR = [
    ejemplo({ nivel: 1, titulo: 'Cortes de una soga', caso: 'soga|a|20|4',
      enunciado: 'Una soga de 20 m se corta en trozos de 4 m. ¿Cuántos cortes hacen falta?',
      datos: [D1_LET, D1_N], figura: sogaF('L = 20 m', '4 m', { trozo: 4 / 20 }),
      solucion: [{ texto: 'Salen 20 ÷ 4 = 5 trozos. La soga es abierta: un corte menos que los trozos.', ecuacion: [C, ' = 5 − 1 = ', F('4')] }],
      respuesta: [C, ' = ', F('4 cortes')] }),
    ejemplo({ nivel: 1, titulo: 'Trozos de una cinta', caso: 'trozos|300|50',
      enunciado: 'Una cinta de tela de 3 m se corta en trozos de 50 cm. ¿Cuántos trozos salen?',
      datos: [D1_LET, D1_N, D1_CM], figura: sogaF('L = 3 m', '50 cm', { trozo: 0.5 / 3 }),
      solucion: [{ texto: 'Primero, la misma unidad: 3 m son 300 cm. Después se divide.', ecuacion: [NT, ' = 300 ÷ 50 = ', F('6')] }],
      respuesta: [NT, ' = ', F('6 trozos')] }),
    ejemplo({ nivel: 1, titulo: 'Un collar cerrado', caso: 'aro|c|48|8',
      enunciado: 'Un collar de mostacillas de 48 cm, cerrado, se corta en trozos de 8 cm para hacer pulseras de niño. ¿Cuántos cortes hacen falta?',
      datos: [D1_LET, D1_N], figura: sogaF('Aro de 48 cm', 'trozos de 8 cm', { cerrada: true }),
      solucion: [{ texto: 'Salen 48 ÷ 8 = 6 trozos. El collar es cerrado: tantos cortes como trozos.', ecuacion: [C, ' = ', NT, ' = ', F('6')] }],
      respuesta: [C, ' = ', F('6 cortes')] }),
    ejemplo({ nivel: 1, titulo: 'Postes de una calle', caso: 'postes|a|100|20',
      enunciado: 'Una calle recta de 100 m lleva un poste de luz cada 20 m, también en las dos puntas. ¿Cuántos postes hacen falta?',
      datos: [D1_TRAMO('postes')], figura: sogaF('100 m', 'cada 20 m', { postes: true, parcial: true, nota: ESCALA }),
      solucion: [{ texto: 'Son 100 ÷ 20 = 5 tramos. La calle es abierta y lleva poste en las dos puntas: uno más.', ecuacion: ['5 + 1 = ', F('6')] }],
      respuesta: [F('6 postes')] }),
    ejemplo({ nivel: 1, titulo: 'Siete cortes', caso: 'siete',
      enunciado: 'A una soga se le hicieron 7 cortes, todos en puntos distintos. ¿Cuántos trozos quedaron?',
      datos: [D1_LET], figura: sogaF('', '', { rotL: undefined, rotTrozo: undefined, cortes: 7, separar: false, marcas: 7 }),
      solucion: [{ texto: 'La soga es abierta: los trozos son uno más que los cortes.', ecuacion: [NT, ' = 7 + 1 = ', F('8')] }],
      respuesta: [NT, ' = ', F('8 trozos')] }),
    ejemplo({ nivel: 2, titulo: 'Tiempo de cortar una soga', caso: 'soga|a|30|5',
      enunciado: 'Una soga de 30 m se corta en trozos de 5 m, y cada corte toma 2 minutos. ¿Cuántos minutos toma cortarla toda?',
      datos: [D1_LET, D1_N], figura: sogaF('L = 30 m', '5 m', { trozo: 5 / 30 }),
      solucion: [{ texto: 'Salen 30 ÷ 5 = 6 trozos. Soga abierta: 6 − 1 = 5 cortes.', ecuacion: [C, ' = 5'] },
        { texto: 'Cinco cortes de 2 minutos cada uno.', ecuacion: ['5 × 2 = ', F('10'), ' min'] }],
      respuesta: [F('10 minutos')] }),
    ejemplo({ nivel: 2, titulo: 'Un aro de manguera', caso: 'aro|c|90|15',
      enunciado: 'Un aro de manguera de 90 cm, cerrado, se corta en trozos de 15 cm, y cada corte toma 3 minutos. ¿Cuántos minutos toma?',
      datos: [D1_LET, D1_N], figura: sogaF('Aro de 90 cm', 'trozos de 15 cm', { cerrada: true }),
      solucion: [{ texto: 'Salen 90 ÷ 15 = 6 trozos. Aro cerrado: también 6 cortes.', ecuacion: [C, ' = ', NT, ' = 6'] },
        { texto: 'Seis cortes de 3 minutos cada uno.', ecuacion: ['6 × 3 = ', F('18'), ' min'] }],
      respuesta: [F('18 minutos')] }),
    ejemplo({ nivel: 2, titulo: 'Árboles alrededor del parque', caso: 'postes|c|240|12',
      enunciado: 'Alrededor de un parque, cuyo contorno mide 240 m, se plantará un árbol cada 12 m. ¿Cuántos árboles hacen falta?',
      datos: [D1_TRAMO('árboles')], figura: sogaF('contorno: 240 m', 'cada 12 m', { postes: true, arbol: true, parcial: true, cerrada: true, nota: ESCALA }),
      solucion: [{ texto: 'Son 240 ÷ 12 = 20 tramos. El contorno es cerrado: un árbol al inicio de cada tramo, y el último tramo vuelve al primer árbol.', ecuacion: ['20 tramos  →  ', F('20'), ' árboles'] }],
      respuesta: [F('20 árboles')] }),
    ejemplo({ nivel: 2, titulo: 'El largo de cada trozo', caso: 'largo|18|5',
      enunciado: 'Una soga de 18 m se partió con 5 cortes en trozos iguales. ¿Cuánto mide cada trozo?',
      datos: [D1_LET, D1_N], figura: sogaF('L = 18 m', '', { rotTrozo: { t: '?', papel: 'factor' } }),
      solucion: [{ texto: 'Soga abierta: 5 cortes dejan 5 + 1 = 6 trozos.', ecuacion: [NT, ' = 6'] },
        { texto: 'Los 18 m se reparten en 6 trozos iguales.', ecuacion: [D, ' = 18 ÷ 6 = ', F('3'), ' m'] }],
      respuesta: [D, ' = ', F('3 m')] }),
    ejemplo({ nivel: 2, titulo: 'Postes en las dos veredas', caso: 'veredas|300|30',
      enunciado: 'Una avenida recta de 300 m lleva postes de luz cada 30 m en sus dos veredas, también en las puntas. ¿Cuántos postes hacen falta en total?',
      datos: [D1_TRAMO('postes')], figura: sogaF('300 m', 'cada 30 m', { postes: true, parcial: true, nota: ESCALA }),
      solucion: [{ texto: 'En cada vereda: 300 ÷ 30 = 10 tramos y, con las puntas, 11 postes.', ecuacion: ['10 + 1 = 11'] },
        { texto: 'Son dos veredas.', ecuacion: ['2 × 11 = ', F('22')] }],
      respuesta: [F('22 postes')] }),
    ejemplo({ nivel: 3, titulo: 'La varilla de fierro', caso: 'soga|a|240|30', letra: 'B',
      enunciado: 'En una obra, una varilla de fierro de 2,4 m se corta en trozos de 30 cm. Cada corte con la sierra toma 4 minutos. ¿Cuánto tiempo toma cortarla toda?',
      alternativas: ['32 min', '28 min', '36 min', '7 min', '8 min'], correcta: '28 min',
      datos: [D1_LET, D1_N, D1_CM], figura: sogaF('L = 2,4 m', '30 cm', { trozo: 0.3 / 2.4, nota: ESCALA }),
      solucion: [{ texto: 'Misma unidad: 2,4 m son 240 cm, y salen 240 ÷ 30 = 8 trozos.', ecuacion: [NT, ' = 8'] },
        { texto: 'La varilla es abierta: 8 − 1 = 7 cortes de 4 minutos.', ecuacion: ['7 × 4 = ', F('28'), ' min'] }],
      explica: ['32 min cuenta un corte por trozo (8 × 4); 36 min, un corte de más (9 × 4).', '7 min y 8 min dan los cortes o los trozos, no el tiempo.'],
      respuesta: [{ negrita: 'B' }, ', ', F('28 minutos')] }),
    ejemplo({ nivel: 3, titulo: 'El corral cuadrado', caso: 'corral|15|3', letra: 'E',
      enunciado: 'Un corral cuadrado de 15 m de lado se cerca con estacas: una cada 3 m, empezando en una esquina. ¿Cuántas estacas hacen falta?',
      alternativas: ['21', '24', '16', '5', '20'], correcta: '20',
      datos: [D1_TRAMO('estacas', 'vecinas'), 'Perímetro de un cuadrado: 4 veces su lado.'], figura: sogaF('lado: 15 m', 'cada 3 m', { postes: true, parcial: true, cerrada: true, nota: ESCALA }),
      solucion: [{ texto: 'El contorno mide 4 × 15 = 60 m, y una estaca cada 3 m da 60 ÷ 3 = 20 tramos.', ecuacion: ['60 ÷ 3 = 20'] },
        { texto: 'El contorno es cerrado: tantas estacas como tramos.', ecuacion: ['20 tramos  →  ', F('20'), ' estacas'] }],
      explica: ['21 trata el contorno como una línea abierta; 24 cuenta 6 estacas por lado y repite las esquinas.', '16 deja fuera las 4 esquinas; 5 son los tramos de un solo lado.'],
      respuesta: [{ negrita: 'E' }, ', ', F('20 estacas')] }),
    ejemplo({ nivel: 3, titulo: 'Trozos que crecen', caso: 'crecen|60|4|2', letra: 'A',
      enunciado: 'Una soga de 60 m se corta con 4 cortes, y cada trozo mide 2 m más que el anterior. ¿Cuánto mide el trozo más largo?',
      alternativas: ['16 m', '18 m', '12 m', '8 m'], correcta: '16 m',
      datos: [D1_LET], figura: sogaF('L = 60 m', '', { cortes: 4, separar: false, marcas: 4 }),
      solucion: [{ texto: 'Soga abierta: 4 cortes dejan 5 trozos. Si el menor mide x, miden x, x + 2, x + 4, x + 6 y x + 8.', ecuacion: ['5x + 20 = 60  →  x = 8'] },
        { texto: 'El más largo mide 8 más 8.', ecuacion: ['8 + 8 = ', F('16'), ' m'] }],
      explica: ['18 m toma 4 trozos, uno por corte (4x + 12 = 60, x = 12). 12 m es el del medio (60 ÷ 5); 8 m es el más corto.'],
      respuesta: [{ negrita: 'A' }, ', ', F('16 m')] }),
    ejemplo({ nivel: 3, titulo: 'Un aro y una soga', caso: 'aroysoga|100|20', letra: 'D',
      enunciado: 'Se tienen un aro de alambre de 1 m, cerrado, y una soga de 1 m. Los dos se cortan en trozos de 20 cm. ¿Cuántos cortes se hacen en total?',
      alternativas: ['8', '10', '5', '9', '4'], correcta: '9',
      datos: [D1_LET, D1_N, D1_CM],
      solucion: [{ texto: 'Cada uno da 100 ÷ 20 = 5 trozos.', ecuacion: [NT, ' = 5'] },
        { texto: 'El aro pide 5 cortes y la soga, 5 − 1 = 4.', ecuacion: ['5 + 4 = ', F('9')] }],
      explica: ['8 resta uno también en el aro; 10 no lo resta en la soga.', '5 y 4 cuentan solo uno de los dos objetos.'],
      respuesta: [{ negrita: 'D' }, ', ', F('9 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Postes y su tiempo', caso: 'postes|a|200|25', letra: 'C',
      enunciado: 'Una calle recta de 200 m llevará un poste cada 25 m, también en las puntas. Instalar cada poste toma 20 minutos. ¿Cuánto tiempo toma instalarlos todos?',
      alternativas: ['2 h 40 min', '3 h 20 min', '3 h', '2 h 20 min'], correcta: '3 h',
      datos: [D1_TRAMO('postes'), D1_H], figura: sogaF('200 m', 'cada 25 m', { postes: true, parcial: true, nota: ESCALA }),
      solucion: [{ texto: 'Son 200 ÷ 25 = 8 tramos y, con las dos puntas, 9 postes.', ecuacion: ['8 + 1 = 9'] },
        { texto: 'Nueve postes de 20 minutos: 180 minutos, que son 3 horas.', ecuacion: ['9 × 20 = 180 min = ', F('3 h')] }],
      explica: ['2 h 40 min cuenta 8 postes (los tramos); 3 h 20 min cuenta 10; 2 h 20 min cuenta 7, uno menos que los tramos.'],
      respuesta: [{ negrita: 'C' }, ', ', F('3 horas')] }),
  ];
  cortes.ejemplos = EJEMPLOS_COR;
  juntar('cortes', EJEMPLOS_COR, ['soga|a|12|2', 'aro|c|60|12']);

  // ====================================================================================================================
  // ---------- Idea 2: apilar ----------
  // Objeto de la primera pantalla: la guillotina de la imprenta sobre una tira de tarjetas (rm-pesadas, «cartulina»).
  // Cambia: cuántos cortes y si se apila. · Permanece: la tira de 8 tarjetas. · Progresa: las piezas sueltas. · Se
  // reserva: la cartulina de 3 × 4 (Predice), con filas y columnas. · Debe verse: apilando, cada corte duplica.
  const log2a = x => { let c = 0, m = 1; while (m < x) { m *= 2; c++; } return c; };   // menor c con 2 a la c ≥ x
  const log2b = x => { let c = 0, m = 2; while (m <= x) { m *= 2; c++; } return c; };   // mayor c con 2 a la c ≤ x
  // Las piezas de una tira de m tarjetas después de c cortes: apilando, cada corte parte todas las piezas por la mitad;
  // sin apilar, parte solo la más grande.
  function piezasTira(m, c, apilar) {
    let ps = [m];
    for (let i = 0; i < c; i++) {
      if (apilar) ps = ps.flatMap(p => (p > 1 ? [Math.ceil(p / 2), Math.floor(p / 2)] : [p]));
      else { const j = ps.indexOf(Math.max(...ps)); if (ps[j] > 1) ps.splice(j, 1, Math.ceil(ps[j] / 2), Math.floor(ps[j] / 2)); }
    }
    return ps;
  }
  const J2 = { T: 8 };
  const SOL_J2 = [];
  for (const ap of ['no', 'si']) for (let c = 0; c <= 7; c++) if (piezasTira(J2.T, c, ap === 'si').length === J2.T && (c === 0 || piezasTira(J2.T, c - 1, ap === 'si').length < J2.T)) SOL_J2.push([ap, c]);
  const MEJOR_J2 = Math.min(...SOL_J2.map(x => x[1]));
  if (MEJOR_J2 !== 3 || SOL_J2.filter(x => x[1] === MEJOR_J2).length !== 1 || SOL_J2.find(x => x[1] === MEJOR_J2)[0] !== 'si') throw new Error('juego de la idea 2: un solo camino más corto');
  const cuentaPiezas = (m, c, ap) => Array.from({ length: c + 1 }, (_, i) => piezasTira(m, i, ap).length);
  function dibujoJ2(v) {
    const ap = v.ap === 'si';
    return fig({ escena: 'cartulina', meta: 'Tira de T = 8 tarjetas', filas: 1, columnas: J2.T, piezas: piezasTira(J2.T, v.c, ap),
      nota: ap ? 'Entre corte y corte se apilan las piezas' : 'Cada corte parte una sola pieza' });
  }
  const D2_LET = 'T: cuántas piezas hay que separar; c: cortes.';
  // Para «cuántas piezas con c cortes» (tipo max), los Datos no traen «2 a la c» (era la respuesta): solo qué hace apilar.
  const D2_C = 'c: cortes.';
  const D2_API = 'Apilando, un corte recto atraviesa todas las piezas de la pila.';
  const D2_POT = '2¹ = 2, 2² = 4, 2³ = 8, 2⁴ = 16, 2⁵ = 32, 2⁶ = 64.';
  const D2_REG = 'Apilando, c cortes separan a lo más 2 a la c piezas; sin apilar, c + 1.';
  const D2_CUAD = 'En una cuadrícula, las filas y las columnas se separan con cortes distintos.';
  // Contextos: «Ahora tú» con tarjetas de una cartulina; «Así se resuelve», con stickers de una hoja.
  const CTX2 = { ahora: { cosa: 'tarjetas', hoja: 'una cartulina', tira: 'Una tira' }, resuelve: { cosa: 'stickers', hoja: 'una hoja', tira: 'Una cinta' } };
  function casoApilar(r, tipo, cual) {
    const ctx = CTX2[cual];
    for (let i = 0; i < 400; i++) {
      if (tipo === 'tira') {
        const T = r.ent(5, 40), c = log2a(T);
        if (usado('apilar', `tira|${T}`) || T === 8 || T === 16 || T === 32) continue;
        return { tipo, ctx, T, c };
      }
      if (tipo === 'cuadricula') {
        const f = r.ent(2, 7), m = r.ent(f + 1, 9), c = log2a(f) + log2a(m);
        if (usado('apilar', `cuad|${f}|${m}`)) continue;
        return { tipo, ctx, f, m, T: f * m, c };
      }
      const c = r.ent(3, 7);
      if (usado('apilar', `max|${c}`)) continue;
      return { tipo, ctx, c, T: 2 ** c };
    }
    throw new Error('casoApilar');
  }
  function enunApilar(k) {
    if (k.tipo === 'tira') return `${k.ctx.tira} de ${k.T} ${k.ctx.cosa} se corta con guillotina, y entre corte y corte se pueden apilar las piezas. ¿Cuántos cortes hacen falta, como mínimo, para separarlos todos?`.replace('separarlos todos', k.ctx.cosa === 'tarjetas' ? 'separarlas todas' : 'separarlos todos');
    if (k.tipo === 'cuadricula') return `${k.ctx.hoja[0].toUpperCase()}${k.ctx.hoja.slice(1)} de ${k.f} × ${k.m} ${k.ctx.cosa} se corta con guillotina, apilando las piezas entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar los ${k.T}?`.replace('separar los', k.ctx.cosa === 'tarjetas' ? 'separar las' : 'separar los');
    return `Con una guillotina se hacen ${k.c} cortes en ${k.ctx.tira.toLowerCase()} de ${k.ctx.cosa}, y entre corte y corte se apilan las piezas. ¿Cuántas piezas sueltas pueden salir, como máximo?`;
  }
  function opcionesApilar(k) {
    if (k.tipo === 'max') return opcionesNum(k.T, [
      { id: 'sin', valor: k.c + 1, error: 'RMP35', siFuera: `Así se cuenta sin apilar: cada corte suelta una sola pieza más. Apilando, cada corte parte todas las piezas de la pila.` },
      { id: 'dos', valor: 2 * k.c, error: 'RMP117', siFuera: `Es cierto que un corte parte una pieza en dos, pero apilando parte todas las de la pila: no suma 2, duplica.` },
      { id: 'uno', valor: 2 ** (k.c - 1), error: 'RMP36', siFuera: `Duplicar con cada corte está bien, pero el primer corte también duplica: de 1 pieza pasa a 2.` },
    ]);
    if (k.tipo === 'tira') return opcionesNum(k.c, [
      { id: 'pieza', valor: k.T - 1, error: 'RMP35', siFuera: `Así se corta pieza por pieza, sin apilar. Apilando, un solo corte parte toda la pila.` },
      { id: 'abajo', valor: log2b(k.T), error: 'RMP36', siFuera: `Es cierto que cada corte duplica las piezas, pero ${log2b(k.T)} cortes dan a lo más ${2 ** log2b(k.T)}, y hacen falta ${k.T}.` },
      { id: 'mitad', valor: Math.ceil(k.T / 2), error: 'RMP117', siFuera: `Así cada corte suelta solo dos piezas. Apilando, un corte parte todas las piezas de la pila a la vez.` },
    ]);
    return opcionesNum(k.c, [
      { id: 'lineas', valor: k.f - 1 + k.m - 1, error: 'RMP35', siFuera: `Contar ${k.f - 1} líneas entre filas y ${k.m - 1} entre columnas está bien, pero apilando, un corte sirve para varias líneas a la vez.` },
      { id: 'total', valor: log2a(k.T), error: 'RMP36', siFuera: `Es cierto que ${log2a(k.T)} cortes pueden dar ${2 ** log2a(k.T)} piezas. Pero las filas y las columnas se cortan aparte: ${k.f} filas piden ${log2a(k.f)} y ${k.m} columnas, ${log2a(k.m)}.` },
      { id: 'pieza', valor: k.T - 1, error: 'RMP35', siFuera: `Así se corta pieza por pieza, sin apilar. Apilando, un solo corte parte toda la pila.` },
    ]);
  }
  const figApilar = k => (k.tipo === 'max' ? null : fig({ escena: 'cartulina', filas: k.tipo === 'tira' ? 1 : k.f, columnas: k.tipo === 'tira' ? k.T : k.m, rotulo: k.tipo === 'tira' ? `T = ${k.T}` : `${k.f} × ${k.m} = ${k.T}` }));
  function solApilar(k) {
    if (k.tipo === 'max') return { texto: `Cada corte, con la pila, duplica las piezas: ${cuentaPiezas(k.T, k.c, true).join(', ')}.`, ecuacion: [{ sup: ['2', String(k.c)] }, ' = ', F(k.T)] };
    if (k.tipo === 'tira') return { texto: `${2 ** (k.c - 1)} piezas no alcanzan para ${k.T}; con ${k.c} cortes salen hasta ${2 ** k.c}.`, ecuacion: [{ sup: ['2', String(k.c - 1)] }, ` < ${k.T} ≤ `, { sup: ['2', String(k.c)] }, '  →  ', C, ' = ', F(k.c)] };
    return { texto: `${k.f} filas piden ${log2a(k.f)} ${log2a(k.f) === 1 ? 'corte' : 'cortes'} y ${k.m} columnas, ${log2a(k.m)}.`, ecuacion: [C, ` = ${log2a(k.f)} + ${log2a(k.m)} = `, F(k.c)] };
  }
  const apilar = {
    id: 'apilar',
    titulo: 'Apilar: cada corte duplica',
    pregunta: '¿Por qué apilar ahorra cortes?',
    temas: ['Cortes con piezas apiladas'],
    pieza: PZ,
    aprendizaje: 'Apilando las piezas, cada corte a lo más duplica cuántas hay; el mínimo es el menor c con 2 a la c suficiente.',
    actividad: 'Separar las tarjetas de una tira con la guillotina, apilando o no.',
    // Lee: la guillotina, apilar, las letras y qué mirar. No dice cuántos cortes pide una cuadrícula (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La guillotina de la imprenta', texto: 'En la imprenta del barrio, las tarjetas de un cumpleaños se imprimen juntas en una cartulina y después se separan con una guillotina. Su cuchilla baja recta y corta de un golpe todo lo que tiene debajo.',
          pieza: PZ, dibujo: fig({ escena: 'cartulina', filas: 1, columnas: 8, rotulo: 'Una tira de tarjetas' }) },
        { titulo: 'Apilar', texto: 'Apilar es poner las piezas una encima de otra, bien alineadas. Si entre corte y corte se apilan los pedazos ya sueltos, el siguiente corte de la cuchilla los atraviesa a todos.' },
        { titulo: 'Las letras', texto: ['En esta idea, ', TT, ' es cuántas tarjetas hay que separar y ', C, ' cuántos cortes hace la guillotina. Una potencia como 2 a la 3 es 2 × 2 × 2: se lee «2 a la 3».'] },
        { titulo: 'Qué mirar al jugar', texto: 'Corta la tira sin apilar y después apilando. Cuenta cuántas piezas sueltas deja cada corte en los dos casos.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una tira de 8 tarjetas pasa por la guillotina. Elige si entre corte y corte se apilan las piezas sueltas.',
      mision: {
        texto: 'Separa las 8 tarjetas con el menor número de cortes.',
        logrado: v => v.ap === 'si' && v.c === MEJOR_J2,
        bien: ['Tres cortes bastaron: apilando, cada corte partió todas las piezas de la pila.'],
      },
      voz: 'Compara: con la pila y sin ella.',
      leyenda: [
        { s: TT, t: 'las tarjetas que hay que separar' },
        { s: C, t: 'los cortes de la guillotina' },
      ],
      controles: [
        { id: 'ap', etiqueta: 'Apilar', opciones: [{ valor: 'no', texto: 'Sin apilar' }, { valor: 'si', texto: 'Apilando' }] },
        { id: 'c', etiqueta: 'Cortes c', min: 0, max: 7, paso: 1, inicio: 0, decimales: 0, color: 'c-f' },
      ],
      dibujo: v => dibujoJ2(v),
      lectura: v => (v.ap === 'si'
        ? [C, ` = ${v.c}, apilando: ${cuentaPiezas(J2.T, v.c, true).filter((x, i, a) => i === 0 || x !== a[i - 1]).join(' → ')} ${piezasTira(J2.T, v.c, true).length === 1 ? 'pieza' : 'piezas'}`]
        : [C, ` = ${v.c}, sin apilar: ${pl(piezasTira(J2.T, v.c, false).length, 'pieza', 'piezas')}`]),
      minimo: 3,
    },
    predice: {
      pregunta: 'Una cartulina de 3 × 4 tarjetas se corta con guillotina, apilando las piezas entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar las 12 tarjetas?',
      datos: ['2³ = 8 y 2⁴ = 16.'],
      voz: 'Piensa en las filas y en las columnas.',
      opciones: [
        { id: 'lineas', texto: '5 cortes', error: 'RMP35', siFuera: 'Contar las líneas está bien: 2 entre las filas y 3 entre las columnas. Pero apilando, un solo corte sirve para dos líneas de piezas distintas.' },
        { id: 'c', texto: '4 cortes', correcta: true },
        { id: 'abajo', texto: '3 cortes', error: 'RMP36', siFuera: 'Es cierto que cada corte a lo más duplica las piezas. Pero con 3 cortes salen a lo más 8, y hacen falta 12.' },
        { id: 'pieza', texto: '11 cortes', error: 'RMP35', siFuera: 'Así se corta pieza por pieza, sin apilar: cada corte suelta una sola tarjeta más.' },
      ],
      dibujo: fig({ escena: 'cartulina', filas: 3, columnas: 4, rotulo: '3 × 4 = 12 tarjetas' }),
      revelar: fig({ escena: 'cartulina', filas: 3, columnas: 4, lineas: [{ eje: 'v', en: 2, hecho: true }, { eje: 'v', en: 1, hecho: true }, { eje: 'v', en: 3, hecho: true }, { eje: 'h', en: 1, hecho: true }, { eje: 'h', en: 2, hecho: true }], rotulo: '2 cortes en las columnas y 2 en las filas' }),
      coincide: 'Coincide: las 4 columnas se separan con 2 cortes apilando, y las 3 filas, con otros 2.',
      noCoincide: 'Revisemos: primero las columnas, después las filas, apilando siempre.',
    },
    mira: {
      haz: ['Apila y corta las columnas', 'Apila y corta las filas', 'Cuenta los cortes'],
      pieza: PZ,
      datos: { escena: 'cartulina', filas: 3, columnas: 4, rotulo: '3 × 4 = 12 tarjetas',
        lineas: [{ eje: 'v', en: 2, hecho: 1 }, { eje: 'v', en: 1, hecho: 1 }, { eje: 'v', en: 3, hecho: 1 }, { eje: 'h', en: 1, hecho: 2 }, { eje: 'h', en: 2, hecho: 2 }] },
      voz: 'Primero las columnas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las líneas punteadas son por donde hay que cortar: 3 entre las columnas y 2 entre las filas.' },
        { estado: { corte: 1 }, texto: 'Las columnas: un corte parte la cartulina en dos mitades de 2 columnas; se apilan, y otro corte las deja sueltas. Son 2 cortes, porque 2 a la 2 es 4.', ecuacion: ['4 columnas:  2 cortes'] },
        { estado: { corte: 2 }, texto: 'Las filas: 3 no se parten en dos iguales. Un corte deja 1 fila y 2 filas; se apila todo, y otro corte parte las de 2.', ecuacion: ['3 filas:  2 cortes'] },
        { estado: { corte: 2 }, texto: 'Con 3 cortes salen a lo más 8 piezas, menos que 12: no alcanza. Con 4 sí se separan: esa es la cota y este es el caso.', ecuacion: [C, ' = 2 + 2 = ', F('4')] },
      ],
    },
    regla: {
      texto: 'Apilando, cada corte a lo más duplica las piezas: c cortes dan hasta 2 a la c. En una tira, el mínimo es el menor c que alcanza las T. En una cuadrícula, ese c se halla para filas y para columnas, y se suman: 3 × 5 pide 2 más 3, cinco cortes, aunque 16 piezas alcancen para 15.',
      ecuacion: [C, ' = 2 + 2 = ', F('4')],
      dibujo: fig({ escena: 'cartulina', filas: 3, columnas: 4, lineas: [{ eje: 'v', en: 2, hecho: true }, { eje: 'v', en: 1, hecho: true }, { eje: 'v', en: 3, hecho: true }, { eje: 'h', en: 1, hecho: true }, { eje: 'h', en: 2, hecho: true }], rotulo: '3 filas: 2 cortes; 4 columnas: 2 cortes' }),
      condicion: 'cada corte es recto y atraviesa toda la pila, y las piezas se mueven y se apilan sin doblarlas.',
      voz: 'Apilar es la mitad del trabajo.',
    },
    // En el mundo (docs/teoria.md, 4k). Universidad de Adelaida, «Folding the leaves»: el pliego doblado una vez da un
    // folio, dos veces un cuarto, tres veces un octavo (8 hojas, 16 páginas). Doblar es apilar las mitades: cada doblez
    // duplica las capas, la regla de la idea. Sin los números de la Predice (3 × 4, 12, 4 cortes).
    mundo: {
      hecho: 'Un libro «en octavo» dobla cada pliego tres veces',
      parrafos: [
        'Los libros antiguos se imprimían en hojas grandes llamadas pliegos. Antes de cortarlo, cada pliego se doblaba: doblado una vez daba un libro «en folio», dos veces uno «en cuarto» y tres veces uno «en octavo».',
        ['Doblar es apilar sin soltar nada: cada doblez pone una mitad del pliego sobre la otra y duplica sus capas.',
          { linea: ['3 dobleces:  2 × 2 × 2 = 8 hojas'] },
          'Por eso el nombre del formato dice cuántas hojas salen de cada pliego cuando se cortan sus bordes. Cada hoja tiene dos caras, y cada cara es una página: las 8 hojas de un pliego en octavo dan 16 páginas.'],
      ],
      pregunta: {
        texto: 'Si un pliego se dobla cuatro veces antes de cortar sus bordes, ¿cuántas hojas salen?',
        opciones: [
          { id: 'c', texto: '16 hojas', correcta: true },
          { id: 'suma', texto: '8 hojas', error: 'RMP117', siFuera: 'Es cierto que cada doblez agrega capas, pero no suma dos: las duplica. Con cuatro dobleces se multiplica cuatro veces por 2.' },
          { id: 'uno', texto: '5 hojas', error: 'RMP35', siFuera: 'Contar los dobleces está bien, pero cada uno no agrega una sola hoja: duplica todas las que ya había.' },
        ],
        porque: 'Cada doblez duplica las capas: 2, 4, 8 y 16. Con cuatro dobleces, el pliego cortado da 16 hojas.',
      },
      fuente: 'Universidad de Adelaida, «Folding the leaves»: pliego doblado dos veces, en cuarto; tres veces, en octavo.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['tira', 'cuadricula', 'max'][s % 3], k = casoApilar(r, tipo, 'resuelve');
        const datos = k.tipo === 'cuadricula' ? [D2_LET, D2_POT, D2_REG, D2_CUAD] : k.tipo === 'max' ? [D2_C, D2_API] : [D2_LET, D2_POT, D2_REG];
        const sol = solApilar(k), dib = figApilar(k);
        return Object.assign({
          enunciado: enunApilar(k), datos,
          pasos: [
            { tipo: 'pide', texto: k.tipo === 'max' ? 'Piden cuántas piezas pueden salir, como máximo.' : 'Piden el menor número de cortes.' },
            { tipo: 'datos', texto: k.tipo === 'max' ? `${k.c} cortes, apilando entre uno y otro.` : k.tipo === 'tira' ? `T = ${k.T} ${k.ctx.cosa} en una fila, apilando.` : `${k.f} filas y ${k.m} columnas, apilando.` },
            { tipo: 'regla', texto: k.tipo === 'cuadricula' ? 'Las filas y las columnas se separan aparte; en cada una, el menor c con 2 a la c que alcanza.' : 'Apilando, cada corte a lo más duplica las piezas: con c cortes, hasta 2 a la c.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: k.tipo === 'max' ? `Sin apilar, ${k.c} cortes darían solo ${k.c + 1} piezas: apilar rinde mucho más.` : `Sin apilar harían falta ${k.T - 1} cortes: apilar ahorra ${k.T - 1 - k.c}.` },
          ],
          respuesta: k.tipo === 'max' ? [F(`${k.T} piezas`)] : [C, ' = ', F(`${k.c} cortes`)],
        }, dib ? { dibujo: dib } : {});
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 una tira · 1 una cuadrícula · 2 el máximo de piezas con c cortes.
    ahoraTu: {
      pieza: PZ,
      voz: 'Duplica en cada corte hasta alcanzar.',
      generar(s) {
        const r = azar(s), tipo = ['tira', 'cuadricula', 'max'][s % 3];
        const { c: k, ops } = conOpciones(() => casoApilar(r, tipo, 'ahora'), opcionesApilar);
        const datos = k.tipo === 'cuadricula' ? [D2_LET, D2_POT, D2_REG, D2_CUAD] : k.tipo === 'max' ? [D2_C, D2_API] : [D2_LET, D2_POT, D2_REG];
        const dib = figApilar(k);
        return Object.assign({ pregunta: enunApilar(k), datos, opciones: ops, solucion: solApilar(k) }, dib ? { dibujo: dib } : {});
      },
    },
  };

  // ---------- Ejemplos resueltos de «Apilar» ----------
  // Comprobados al cargar y aparte en scratchpad e12/rm/ejemplos.py: 1 → 4 · 2 → 5 · 3 → 8 · 4 → 3 · 5 → 5 · 6 → 4 ·
  // 7 → 4 · 8 → 4 · 9 → 14 · 10 → 6 · 11 → 5 (C) · 12 → 5 (A) · 13 → 6 (E) · 14 → 5 (B) · 15 → 6 (D).
  if (log2a(16) !== 4 || log2a(5) !== 3 || log2a(32) !== 5 || log2a(4) + log2a(4) !== 4 || log2a(2) + log2a(8) !== 4 || log2a(3) + log2a(3) !== 4
    || 19 - log2a(20) !== 14 || log2a(5) + log2a(6) !== 6 || log2a(4) + log2a(6) !== 5 || log2a(3) + log2a(5) !== 5 || log2a(6) + log2a(6) !== 6
    || log2a(2) + log2a(9) !== 5 || log2a(7) + log2a(7) !== 6 || log2a(15) !== 4 || log2b(24) !== 4) throw new Error('ejemplos de la idea 2');
  const cart = (f, m, rot) => fig({ escena: 'cartulina', filas: f, columnas: m, rotulo: rot });
  const EJEMPLOS_API = [
    ejemplo({ nivel: 1, titulo: 'Una tira de 16', caso: 'tira|16',
      enunciado: 'Una tira de 16 tarjetas se corta con guillotina, apilando las piezas entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separarlas todas?',
      datos: [D2_LET, D2_POT, D2_REG], figura: cart(1, 16, 'T = 16'),
      solucion: [{ texto: 'Cada corte, apilando, duplica las piezas: 2, 4, 8 y 16.', ecuacion: [{ sup: ['2', '4'] }, ' = 16  →  ', C, ' = ', F('4')] }],
      respuesta: [C, ' = ', F('4 cortes')] }),
    ejemplo({ nivel: 1, titulo: 'Sin apilar', caso: 'sin|6',
      enunciado: 'Una tira de 6 tarjetas se corta sin apilar: cada corte parte una sola pieza. ¿Cuántos cortes hacen falta para separarlas todas?',
      datos: [D2_LET, D2_REG], figura: cart(1, 6, 'T = 6'),
      solucion: [{ texto: 'Sin apilar, cada corte suelta una sola pieza más: de 1 pieza a 6 piezas hay 5 cortes.', ecuacion: [C, ' = 6 − 1 = ', F('5')] }],
      respuesta: [C, ' = ', F('5 cortes')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántas con 3 cortes', caso: 'max|3',
      enunciado: 'Con 3 cortes de guillotina, apilando las piezas entre corte y corte, ¿cuántas tarjetas sueltas pueden salir, como máximo, de una tira?',
      datos: [D2_C, D2_API],
      solucion: [{ texto: 'Cada corte duplica las piezas de la pila: 1, 2, 4 y 8.', ecuacion: [{ sup: ['2', '3'] }, ' = ', F('8')] }],
      respuesta: [F('8 tarjetas')] }),
    ejemplo({ nivel: 1, titulo: 'Una tira de 5', caso: 'tira|5',
      enunciado: 'Una tira de 5 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo?',
      datos: [D2_LET, D2_POT, D2_REG], figura: cart(1, 5, 'T = 5'),
      solucion: [{ texto: 'Con 2 cortes salen a lo más 4 piezas: no alcanza. Con 3 salen hasta 8.', ecuacion: [{ sup: ['2', '2'] }, ' = 4 < 5 ≤ 8  →  ', C, ' = ', F('3')] }],
      respuesta: [C, ' = ', F('3 cortes')] }),
    ejemplo({ nivel: 1, titulo: 'Una tira de 32', caso: 'tira|32',
      enunciado: 'Una tira de 32 etiquetas se separa con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo?',
      datos: [D2_LET, D2_POT, D2_REG], figura: cart(1, 32, 'T = 32'),
      solucion: [{ texto: 'Apilando, cada corte duplica: 2, 4, 8, 16 y 32.', ecuacion: [{ sup: ['2', '5'] }, ' = 32  →  ', C, ' = ', F('5')] }],
      respuesta: [C, ' = ', F('5 cortes')] }),
    ejemplo({ nivel: 2, titulo: 'Cartulina de 4 × 4', caso: 'cuad|4|4',
      enunciado: 'Una cartulina de 4 × 4 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar las 16?',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(4, 4, '4 × 4 = 16'),
      solucion: [{ texto: 'Las 4 columnas se separan con 2 cortes apilando; las 4 filas, con otros 2.', ecuacion: [C, ' = 2 + 2 = ', F('4')] }],
      respuesta: [C, ' = ', F('4 cortes')] }),
    ejemplo({ nivel: 2, titulo: 'Cartulina de 2 × 8', caso: 'cuad|2|8',
      enunciado: 'Una cartulina de 2 × 8 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo?',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(2, 8, '2 × 8 = 16'),
      solucion: [{ texto: 'Las 2 filas se separan con 1 corte.', ecuacion: ['2 filas:  1 corte'] },
        { texto: 'Las 8 columnas, apilando, con 3 cortes, porque 2³ = 8.', ecuacion: [C, ' = 1 + 3 = ', F('4')] }],
      respuesta: [C, ' = ', F('4 cortes')] }),
    ejemplo({ nivel: 2, titulo: 'Plancha de 3 × 3', caso: 'cuad|3|3',
      enunciado: 'Una plancha de chocolate de 3 × 3 cuadraditos se corta con un cuchillo recto, apilando los pedazos entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar los 9?',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(3, 3, '3 × 3 = 9'),
      solucion: [{ texto: 'Tres filas no se parten en dos iguales: un corte deja 1 y 2, y otro, apilando, parte las de 2. Son 2 cortes.', ecuacion: ['3 filas:  2 cortes'] },
        { texto: 'Lo mismo con las 3 columnas.', ecuacion: [C, ' = 2 + 2 = ', F('4')] }],
      respuesta: [C, ' = ', F('4 cortes')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántos cortes se ahorran', caso: 'ahorro|20',
      enunciado: 'Una tira de 20 tarjetas puede cortarse pieza por pieza o apilando entre corte y corte. ¿Cuántos cortes se ahorran apilando?',
      datos: [D2_LET, D2_POT, D2_REG], figura: cart(1, 20, 'T = 20'),
      solucion: [{ texto: 'Sin apilar: 20 − 1 = 19 cortes. Apilando: 2⁴ = 16 no alcanza y 2⁵ = 32 sí, así que 5 cortes.', ecuacion: ['19 y 5'] },
        { texto: 'La diferencia es lo que se ahorra.', ecuacion: ['19 − 5 = ', F('14')] }],
      respuesta: [F('14 cortes')] }),
    ejemplo({ nivel: 2, titulo: 'Cartulina de 5 × 6', caso: 'cuad|5|6',
      enunciado: 'Una cartulina de 5 × 6 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo?',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(5, 6, '5 × 6 = 30'),
      solucion: [{ texto: 'Las 5 filas piden 3 cortes, porque 2² = 4 no alcanza y 2³ = 8 sí.', ecuacion: ['5 filas:  3 cortes'] },
        { texto: 'Las 6 columnas también piden 3.', ecuacion: [C, ' = 3 + 3 = ', F('6')] },
        { texto: 'Ojo con mirar solo el total: 2⁵ = 32 alcanza para 30 piezas, pero con 5 cortes las filas o las columnas quedan sin separar. Por eso son 6.' }],
      respuesta: [C, ' = ', F('6 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Hoja de 4 × 6', caso: 'cuad|4|6', letra: 'C',
      enunciado: 'Una hoja de stickers de 4 × 6 se corta con guillotina, y entre corte y corte se pueden apilar las piezas. ¿Cuál es el menor número de cortes para separar los 24?',
      alternativas: ['8', '23', '5', '4', '12'], correcta: '5',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(4, 6, '4 × 6 = 24'),
      solucion: [{ texto: 'Las 4 filas piden 2 cortes. Las 6 columnas piden 3, porque 2² = 4 no alcanza y 2³ = 8 sí.', ecuacion: [C, ' = 2 + 3 = ', F('5')] }],
      explica: ['8 corta las 3 + 5 líneas sin apilar; 23 corta pieza por pieza.', '4 no alcanza: 2⁴ = 16 piezas, menos que 24; 12 suelta solo dos piezas por corte.'],
      respuesta: [{ negrita: 'C' }, ', ', C, ' = ', F('5 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Chocolate de 3 × 5', caso: 'cuad|3|5', letra: 'A',
      enunciado: 'Una barra de chocolate de 3 × 5 cuadraditos se corta con un cuchillo recto, apilando los pedazos entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar los 15?',
      alternativas: ['5', '4', '6', '14', '8'], correcta: '5',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(3, 5, '3 × 5 = 15'),
      solucion: [{ texto: 'Las 3 filas piden 2 cortes. Las 5 columnas piden 3, porque 2² = 4 no alcanza.', ecuacion: [C, ' = 2 + 3 = ', F('5')] }],
      explica: ['4 mira solo el total (2⁴ = 16 ≥ 15), pero filas y columnas se cortan aparte.', '6 corta las 2 + 4 líneas sin apilar; 14 va pieza por pieza; 8 suelta solo dos piezas por corte.'],
      respuesta: [{ negrita: 'A' }, ', ', C, ' = ', F('5 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Cartulina de 6 × 6', caso: 'cuad|6|6', letra: 'E',
      enunciado: 'Una cartulina de 6 × 6 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar las 36?',
      alternativas: ['10', '35', '5', '18', '6'], correcta: '6',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(6, 6, '6 × 6 = 36'),
      solucion: [{ texto: 'Seis filas piden 3 cortes, porque 2² = 4 no alcanza y 2³ = 8 sí. Seis columnas, otros 3.', ecuacion: [C, ' = 3 + 3 = ', F('6')] }],
      explica: ['10 corta las 5 + 5 líneas sin apilar; 35 va pieza por pieza.', '5 no alcanza: 2⁵ = 32 piezas, menos que 36; 18 suelta solo dos piezas por corte.'],
      respuesta: [{ negrita: 'E' }, ', ', C, ' = ', F('6 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Planchas de 2 × 9', caso: 'cuad|2|9', letra: 'B',
      enunciado: 'Una plancha de 2 × 9 galletas se corta con un cuchillo recto, apilando los pedazos entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar las 18?',
      alternativas: ['9', '5', '17', '4'], correcta: '5',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(2, 9, '2 × 9 = 18'),
      solucion: [{ texto: 'Las 2 filas piden 1 corte. Las 9 columnas piden 4, porque 2³ = 8 no alcanza y 2⁴ = 16 sí.', ecuacion: [C, ' = 1 + 4 = ', F('5')] }],
      explica: ['9 corta las 1 + 8 líneas sin apilar; 17 va pieza por pieza.', '4 no alcanza: 2⁴ = 16 piezas, menos que 18.'],
      respuesta: [{ negrita: 'B' }, ', ', C, ' = ', F('5 cortes')] }),
    ejemplo({ nivel: 3, titulo: 'Cartulina de 7 × 7', caso: 'cuad|7|7', letra: 'D',
      enunciado: 'Una cartulina de 7 × 7 tarjetas se corta con guillotina, apilando entre corte y corte. ¿Cuántos cortes hacen falta, como mínimo, para separar las 49?',
      alternativas: ['12', '48', '25', '6', '5'], correcta: '6',
      datos: [D2_LET, D2_POT, D2_REG, D2_CUAD], figura: cart(7, 7, '7 × 7 = 49'),
      solucion: [{ texto: 'Siete filas piden 3 cortes, porque 2² = 4 no alcanza y 2³ = 8 sí. Siete columnas, otros 3.', ecuacion: [C, ' = 3 + 3 = ', F('6')] }],
      explica: ['12 corta las 6 + 6 líneas sin apilar; 48 va pieza por pieza; 25 suelta solo dos piezas por corte.', '5 no alcanza: 2⁵ = 32 piezas, menos que 49.'],
      respuesta: [{ negrita: 'D' }, ', ', C, ' = ', F('6 cortes')] }),
  ];
  apilar.ejemplos = EJEMPLOS_API;
  juntar('apilar', EJEMPLOS_API, ['tira|8', 'cuad|3|4']);

  // ====================================================================================================================
  // ---------- Idea 3: cambiar por lo que pesa igual ----------
  // Objeto de la primera pantalla: la balanza del puesto de frutas (rm-pesadas, «balanza»). Cambia: cuántas papayas. ·
  // Permanece: 2 piñas. · Progresa: la inclinación. · Se reserva: la cadena de dos balanzas (Predice). · Debe verse: lo
  // que equilibra se puede poner en lugar de lo otro.
  const PESO3 = { pina: 3, papaya: 2, mango: 1 };   // pesos del juego (no se muestran)
  const fr = (tipo, n, papel) => Object.assign({ tipo, n }, papel ? { papel } : {});
  const estadoDe = (i, d) => (Math.abs(i - d) < 1e-9 ? 'igual' : i > d ? 'izq' : 'der');
  const nombreFr = { pina: ['piña', 'piñas'], papaya: ['papaya', 'papayas'], mango: ['mango', 'mangos'] };
  const frut = (n, t) => `${num(n)} ${n === 1 ? nombreFr[t][0] : nombreFr[t][1]}`;
  function dibujoJ3(v) {
    const est = estadoDe(2 * PESO3.pina, v.p * PESO3.papaya);
    return fig({ escena: 'balanza', balanzas: [{ izq: [fr('pina', 2)], der: [fr('papaya', v.p)], estado: est }] });
  }
  const D3_IGUAL = 'Las frutas de una misma clase pesan igual.';
  const D3_REG = 'Una balanza en equilibrio sigue igual si se cambia algo por lo que pesa lo mismo.';
  const D3_MAS = 'También sigue igual si se quita o se agrega lo mismo en los dos platillos.';
  const D3_POR = 'Y si lo de los dos platillos se multiplica por un mismo número.';
  function casoSust(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      if (tipo === 'cadena') {
        const a = r.ent(1, 3), b = r.ent(a + 1, 5), m = r.ent(2, 4), q = a * r.ent(2, 4);
        const bien = q / a * b * m;
        if (usado('sustituir', `cad|${a}|${b}|${m}|${q}`) || !entero(bien)) continue;
        return { tipo, cual, a, b, m, q, bien };
      }
      if (tipo === 'quitar') {
        const g = r.ent(2, 5), dp = r.ent(2, 3), u = r.ent(1, 3), x = u + dp, y = r.ent(1, 4), v = y + dp * g;
        if (usado('sustituir', `qui|${x}|${y}|${u}|${v}`)) continue;
        return { tipo, cual, x, y, u, v, dp, bien: g };
      }
      const rr = r.ent(2, 3), m = r.ent(2, 4), p = r.ent(1, 3), q = r.ent(1, 3);
      if (usado('sustituir', `com|${rr}|${m}|${p}|${q}`)) continue;
      return { tipo, cual, r: rr, m, p, q, bien: (p * rr + q) * m };
    }
    throw new Error('casoSust');
  }
  const pre3 = k => (k.cual === 'resuelve' ? 'En un puesto del mercado, ' : '');
  function enunSust(k) {
    if (k.tipo === 'cadena') return `${pre3(k)}${frut(k.a, 'pina')} ${k.a === 1 ? 'equilibra' : 'equilibran'} ${frut(k.b, 'papaya')}, y 1 papaya equilibra ${frut(k.m, 'mango')}. ¿Cuántos mangos equilibran ${frut(k.q, 'pina')}?`;
    if (k.tipo === 'quitar') return `${pre3(k)}${frut(k.x, 'pina')} y ${frut(k.y, 'mango')} equilibran ${frut(k.u, 'pina')} y ${frut(k.v, 'mango')}. ¿Cuántos mangos pesan como una piña?`;
    return `${pre3(k)}1 piña equilibra ${frut(k.r, 'papaya')}, y 1 papaya equilibra ${frut(k.m, 'mango')}. ¿Cuántos mangos equilibran ${frut(k.p, 'pina')} y ${frut(k.q, 'papaya')}?`;
  }
  function opcionesSust(k) {
    if (k.tipo === 'cadena') return opcionesNum(k.bien, [
      { id: 'papayas', valor: k.q / k.a * k.b, error: 'RMP38', siFuera: `Bien: ${frut(k.q, 'pina')} pesan como ${frut(k.q / k.a * k.b, 'papaya')}. Pero piden mangos: falta cambiar cada papaya por ${frut(k.m, 'mango')}.` },
      { id: 'segunda', valor: k.q * k.m, error: 'RMP38', siFuera: `Es cierto que 1 papaya equilibra ${frut(k.m, 'mango')}, pero una piña no es una papaya: primero se cambian las piñas por papayas.` },
      { id: 'reves', valor: k.q * k.a / k.b * k.m, error: 'RMP38', siFuera: `La idea de cambiar en cadena está bien, pero la primera razón quedó al revés: ${k.a} ${k.a === 1 ? 'piña equivale a' : 'piñas son'} ${k.b} ${k.b === 1 ? 'papaya' : 'papayas'}, no al contrario.` },
    ]);
    if (k.tipo === 'quitar') return opcionesNum(k.bien, [
      { id: 'sinquitar', valor: k.v / k.x, error: 'RMP38', siFuera: `Dividir mangos entre piñas está bien pensado, pero antes hay que quitar lo que se repite en los dos platillos: ${frut(k.u, 'pina')} y ${frut(k.y, 'mango')}.` },
      { id: 'sindividir', valor: k.v - k.y, error: 'RMP38', siFuera: `Quitar lo repetido está bien: quedan ${frut(k.dp, 'pina')} frente a ${frut(k.v - k.y, 'mango')}. Falta repartir esos mangos entre las ${k.dp} piñas.` },
      { id: 'suma', valor: (k.v + k.y) / (k.x + k.u), error: 'RMP38', siFuera: `Repartir los mangos entre las piñas es la idea, pero no se juntan los dos platillos: se quita lo que se repite en ellos.` },
    ]);
    return opcionesNum(k.bien, [
      { id: 'iguales', valor: (k.p + k.q) * k.m, error: 'RMP38', siFuera: `Cambiar cada papaya por ${frut(k.m, 'mango')} está bien, pero una piña pesa como ${frut(k.r, 'papaya')}, no como una.` },
      { id: 'olvida', valor: k.p * k.r * k.m, error: 'RMP38', siFuera: `Las piñas están bien cambiadas, pero faltan las ${frut(k.q, 'papaya')} que también están en el platillo.` },
      { id: 'papayas', valor: k.p * k.r + k.q, error: 'RMP38', siFuera: `Bien hasta las papayas: son ${k.p * k.r + k.q}. Pero piden mangos: cada papaya pesa como ${frut(k.m, 'mango')}.` },
    ]);
  }
  function figSust(k) {
    if (k.tipo === 'cadena') return fig({ escena: 'balanza', balanzas: [{ izq: [fr('pina', k.a)], der: [fr('papaya', k.b)] }, { izq: [fr('papaya', 1)], der: [fr('mango', k.m)] }] });
    if (k.tipo === 'quitar') return fig({ escena: 'balanza', balanzas: [{ izq: [fr('pina', k.x), fr('mango', k.y)], der: [fr('pina', k.u), fr('mango', k.v)] }] });
    return fig({ escena: 'balanza', balanzas: [{ izq: [fr('pina', 1)], der: [fr('papaya', k.r)] }, { izq: [fr('papaya', 1)], der: [fr('mango', k.m)] }] });
  }
  function solSust(k) {
    if (k.tipo === 'cadena') return { texto: `${frut(k.q, 'pina')} pesan como ${frut(k.q / k.a * k.b, 'papaya')}, y cada papaya como ${frut(k.m, 'mango')}.`, ecuacion: [`${num(k.q / k.a * k.b)} × ${k.m} = `, F(`${num(k.bien)} mangos`)] };
    if (k.tipo === 'quitar') return { texto: `Se quitan ${frut(k.u, 'pina')} y ${frut(k.y, 'mango')} de cada platillo: ${frut(k.dp, 'pina')} equilibran ${frut(k.v - k.y, 'mango')}.`, ecuacion: [`${k.v - k.y} ÷ ${k.dp} = `, F(`${num(k.bien)} mangos`)] };
    return { texto: `Las piñas se cambian por papayas: ${k.p * k.r} papayas más ${k.q} son ${k.p * k.r + k.q}, y cada una pesa como ${frut(k.m, 'mango')}.`, ecuacion: [`${k.p * k.r + k.q} × ${k.m} = `, F(`${num(k.bien)} mangos`)] };
  }
  const BAL1 = { izq: [fr('pina', 2)], der: [fr('papaya', 3)] }, BAL2 = { izq: [fr('papaya', 1)], der: [fr('mango', 2)] };
  const sustituir = {
    id: 'sustituir',
    titulo: 'Cambiar por lo que pesa igual',
    pregunta: '¿Qué se puede cambiar sin romper el equilibrio?',
    temas: ['Equilibrio de objetos'],
    pieza: PZ,
    aprendizaje: 'Una balanza en equilibrio sigue igual si se cambia algo por lo que pesa lo mismo o se quita lo mismo de los dos lados.',
    actividad: 'Poner papayas frente a dos piñas hasta que la balanza quede pareja.',
    // Lee: la balanza del puesto, el equilibrio, frutas iguales y qué mirar. No dice cómo se encadenan dos balanzas.
    lee: {
      tarjetas: [
        { titulo: 'La balanza del puesto', texto: 'En el mercado, doña Rosa compara frutas en una balanza de dos platillos. Si los dos platillos quedan a la misma altura, lo que hay en uno pesa lo mismo que lo del otro: la balanza está en equilibrio.',
          pieza: PZ, dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [fr('papaya', 1)], der: [fr('papaya', 1)] }] }) },
        { titulo: 'Frutas iguales', texto: 'En estos problemas, todas las piñas pesan lo mismo; también todas las papayas y todos los mangos. Así, una balanza dice cuántas frutas de una clase pesan como otras.' },
        { titulo: 'Qué mirar al jugar', texto: 'Pon papayas en el platillo derecho, una por una. Mira hacia dónde se inclina la balanza con cada número.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En el platillo izquierdo hay 2 piñas. Doña Rosa pone papayas en el platillo derecho.',
      mision: {
        texto: 'Pon papayas hasta que la balanza quede en equilibrio.',
        logrado: v => estadoDe(2 * PESO3.pina, v.p * PESO3.papaya) === 'igual',
        bien: ['Equilibrio: 2 piñas pesan como 3 papayas. Una puede ir en lugar de la otra.'],
      },
      voz: 'El platillo que baja tiene lo más pesado.',
      leyenda: [
        { s: O('piña'), t: 'todas las piñas pesan igual' },
        { s: I('papaya'), t: 'todas las papayas pesan igual' },
        { s: 'mango', t: 'todos los mangos pesan igual' },
        { s: 'platillo bajo', t: 'el lado que pesa más' },
      ],
      controles: [{ id: 'p', etiqueta: 'Papayas', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ3(v),
      lectura: v => { const e = estadoDe(2 * PESO3.pina, v.p * PESO3.papaya); return [e === 'igual' ? `Equilibrio: 2 piñas pesan como ${frut(v.p, 'papaya')}` : e === 'izq' ? `Pesan más las 2 piñas que ${frut(v.p, 'papaya')}` : `Pesan más ${v.p === 1 ? 'la papaya' : `las ${frut(v.p, 'papaya')}`} que las 2 piñas`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En el puesto, 2 piñas equilibran 3 papayas y 1 papaya equilibra 2 mangos. ¿Cuántos mangos equilibran 4 piñas?',
      datos: [D3_IGUAL],
      voz: 'Piensa qué se puede cambiar por qué.',
      opciones: [
        { id: 'papayas', texto: '6 mangos', error: 'RMP38', siFuera: 'Bien: 4 piñas pesan como 6 papayas. Pero piden mangos: falta cambiar cada papaya por 2 mangos.' },
        { id: 'segunda', texto: '8 mangos', error: 'RMP38', siFuera: 'Es cierto que 1 papaya equilibra 2 mangos, pero una piña pesa más que una papaya: vale más de 2 mangos.' },
        { id: 'c', texto: '12 mangos', correcta: true },
      ],
      dibujo: fig({ escena: 'balanza', balanzas: [BAL1, BAL2] }),
      revelar: fig({ escena: 'balanza', balanzas: [BAL1, BAL2, { izq: [fr('pina', 4)], der: [fr('mango', 12, 'seguro')] }] }),
      coincide: 'Coincide: 4 piñas pesan como 6 papayas, y 6 papayas como 12 mangos.',
      noCoincide: 'Revisemos: primero las piñas por papayas, después las papayas por mangos.',
    },
    mira: {
      haz: ['Cambia piñas por papayas', 'Cambia papayas por mangos'],
      pieza: PZ,
      datos: { escena: 'balanza', balanzas: [BAL1, BAL2, { izq: [fr('pina', 4)], der: [[], [fr('papaya', 6)], [fr('mango', 12, 'seguro')]], estado: ['duda', 'igual', 'igual'] }] },
      voz: 'Cambia una cosa a la vez.',
      pasos: [
        { estado: { corte: 0 }, texto: '¿Qué equilibra 4 piñas? En la balanza de abajo, el platillo derecho espera.' },
        { estado: { corte: 1 }, texto: 'Doble de la primera balanza: si 2 piñas pesan como 3 papayas, 4 piñas pesan como 6 papayas.', ecuacion: ['4 piñas  →  6 papayas'] },
        { estado: { corte: 2 }, texto: 'Ahora cada papaya se cambia por 2 mangos, que pesan lo mismo: la balanza sigue en equilibrio.', ecuacion: ['6 × 2 = ', F('12'), ' mangos'] },
      ],
    },
    regla: {
      texto: 'Una balanza en equilibrio sigue en equilibrio si en un platillo se cambia algo por lo que pesa lo mismo, si los dos lados se multiplican por un mismo número, o si se agrega o se quita lo mismo en los dos platillos. Así se pasa todo a una sola clase de fruta.',
      ecuacion: ['4 piñas = ', F('12 mangos')],
      dibujo: fig({ escena: 'balanza', balanzas: [BAL1, BAL2, { izq: [fr('pina', 4)], der: [fr('mango', 12, 'seguro')] }] }),
      condicion: 'las frutas de una misma clase pesan igual y las balanzas del enunciado están en equilibrio. Lo que se quita o se agrega va en los dos platillos a la vez.',
      voz: 'Cambia por lo que pesa igual.',
    },
    // En el mundo (docs/teoria.md, 4k). S. V. Gupta, Mass Metrology (Springer, 2012), cap. «Two-pan equal-arm balances»:
    // Borda propuso la pesada por sustitución para no depender de que los brazos sean iguales; es el método que se usa en
    // la calibración de pesas. Usa la regla (lo que se pone en lugar de algo y deja el mismo equilibrio pesa igual).
    mundo: {
      hecho: 'Pesar por sustitución corrige una balanza de brazos desiguales',
      parrafos: [
        'Una balanza de dos platillos solo es justa si sus dos brazos miden lo mismo. A fines del siglo XVIII, el francés Jean-Charles de Borda propuso un método que no depende de eso: pesar por sustitución.',
        'Se pone el objeto en un platillo y se equilibra con una carga cualquiera en el otro. Después se saca el objeto y se ponen pesas en su lugar hasta volver al equilibrio, y esas pesas pesan lo mismo que el objeto. Los laboratorios que calibran pesas todavía usan este método de Borda.',
      ],
      pregunta: {
        texto: 'Una balanza tiene un brazo más largo que el otro. Un saco se equilibra con arena; luego se cambia el saco por pesas hasta equilibrar la misma arena, y se usan 12 kg. ¿Cuánto pesa el saco?',
        opciones: [
          { id: 'c', texto: '12 kg, lo que pesan las pesas', correcta: true },
          { id: 'nose', texto: 'No se sabe: los brazos son desiguales', error: 'RMP38', siFuera: 'Es cierto que esa balanza no es justa para comparar sus dos platillos. Pero el saco y las pesas estuvieron en el mismo platillo, frente a la misma arena.' },
          { id: 'arena', texto: 'Lo mismo que la arena', error: 'RMP38', siFuera: 'Usar la arena como carga fija está bien visto, pero con brazos desiguales no pesa lo que el saco; lo que pesa igual son las pesas que tomaron su lugar.' },
        ],
        porque: 'Las pesas tomaron el lugar del saco, en el mismo platillo y frente a la misma arena, y la balanza volvió a quedar igual: pesan lo mismo, 12 kg.',
      },
      fuente: 'S. V. Gupta, Mass Metrology (Springer, 2012), cap. «Two-pan equal-arm balances»: método de sustitución de Borda.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['cadena', 'quitar', 'comb'][s % 3], k = casoSust(r, tipo, 'resuelve'), sol = solSust(k);
        return {
          enunciado: enunSust(k), datos: tipo === 'quitar' ? [D3_IGUAL, D3_REG, D3_MAS, D3_POR] : [D3_IGUAL, D3_REG], dibujo: figSust(k),
          pasos: [
            { tipo: 'pide', texto: tipo === 'quitar' ? 'Piden cuántos mangos pesan como una piña.' : 'Piden cuántos mangos equilibran lo de un platillo.' },
            { tipo: 'datos', texto: tipo === 'quitar' ? 'Una balanza con piñas y mangos en los dos platillos.' : 'Dos balanzas en equilibrio: piñas con papayas y papayas con mangos.' },
            { tipo: 'regla', texto: tipo === 'quitar' ? 'Se quita lo mismo de los dos platillos y la balanza sigue igual; después se reparte.' : 'Se cambia cada fruta por lo que pesa igual, hasta que todo sea mangos.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: 'Comprobación: una piña pesa más que una papaya, y una papaya más que un mango; el número de mangos tiene que ser el más grande.' },
          ],
          respuesta: [F(`${num(k.bien)} mangos`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 cadena de dos balanzas · 1 quitar lo que se repite · 2 una combinación de frutas.
    ahoraTu: {
      pieza: PZ,
      voz: 'Lleva todo a una sola fruta.',
      generar(s) {
        const r = azar(s), tipo = ['cadena', 'quitar', 'comb'][s % 3];
        const { c: k, ops } = conOpciones(() => casoSust(r, tipo, 'ahora'), opcionesSust);
        return { pregunta: enunSust(k), datos: tipo === 'quitar' ? [D3_IGUAL, D3_REG, D3_MAS, D3_POR] : [D3_IGUAL, D3_REG], dibujo: figSust(k), opciones: ops, solucion: solSust(k) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cambiar por lo que pesa igual» ----------
  // Comprobados al cargar y aparte en scratchpad e12/rm/ejemplos.py: 1 → 15 · 2 → 20 · 3 → 6 · 4 → 6 · 5 → 3 · 6 → 18 ·
  // 7 → 3 · 8 → 7 · 9 → 9 · 10 → 3 · 11 → 15 (D) · 12 → 6 (B) · 13 → 24 (C) · 14 → 3 (A) · 15 → 8 (E).
  if (5 * 3 !== 15 || 8 / 2 * 5 !== 20 || 3 * 2 !== 6 || 2 * 6 / 4 !== 3 || 3 * 2 * 3 !== 18 || (8 - 2) / (3 - 1) !== 3 || 2 * 2 + 3 !== 7
    || 4 / 2 * 3 * 6 / 4 !== 9 || (8 + 2) / 2 - 2 !== 3 || 4 / 2 * 3 * 5 / 2 !== 15 || (10 - 1) / (5 - 2) * 2 !== 6 || (3 * 2 + 2) * 3 !== 24
    || (9 + 3) / 2 - 3 !== 3 || 2 * 3 + 2 !== 8) throw new Error('ejemplos de la idea 3');
  const bal = (...bs) => fig({ escena: 'balanza', balanzas: bs });
  const EJEMPLOS_SUS = [
    ejemplo({ nivel: 1, titulo: 'Más piñas', caso: 'esc|1|3|5',
      enunciado: '1 piña equilibra 3 mangos. ¿Cuántos mangos equilibran 5 piñas?',
      datos: [D3_IGUAL, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 1)], der: [fr('mango', 3)] }),
      solucion: [{ texto: 'Los dos lados se multiplican por 5: la balanza sigue en equilibrio.', ecuacion: ['5 × 3 = ', F('15'), ' mangos'] }],
      respuesta: [F('15 mangos')] }),
    ejemplo({ nivel: 1, titulo: 'Más papayas', caso: 'esc|2|5|8',
      enunciado: '2 papayas equilibran 5 mangos. ¿Cuántos mangos equilibran 8 papayas?',
      datos: [D3_IGUAL, D3_MAS, D3_POR], figura: bal({ izq: [fr('papaya', 2)], der: [fr('mango', 5)] }),
      solucion: [{ texto: '8 papayas son 4 veces 2 papayas: los dos lados se multiplican por 4.', ecuacion: ['4 × 5 = ', F('20'), ' mangos'] }],
      respuesta: [F('20 mangos')] }),
    ejemplo({ nivel: 1, titulo: 'Quitar lo mismo', caso: 'qui|2|1pap|6',
      enunciado: '2 piñas y 1 papaya equilibran 1 papaya y 6 mangos. Si se quita 1 papaya de cada platillo, ¿cuántos mangos equilibran las 2 piñas?',
      datos: [D3_IGUAL, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 2), fr('papaya', 1)], der: [fr('papaya', 1), fr('mango', 6)] }),
      solucion: [{ texto: 'Quitar lo mismo de los dos platillos no rompe el equilibrio: quedan las 2 piñas frente a los 6 mangos.', ecuacion: ['2 piñas = ', F('6 mangos')] }],
      respuesta: [F('6 mangos')] }),
    ejemplo({ nivel: 1, titulo: 'Cambiar las piñas', caso: 'esc|pp|2|3',
      enunciado: '1 piña equilibra 2 papayas. Si en un platillo hay 3 piñas, ¿cuántas papayas equilibran?',
      datos: [D3_IGUAL, D3_REG], figura: bal({ izq: [fr('pina', 1)], der: [fr('papaya', 2)] }),
      solucion: [{ texto: 'Cada piña se cambia por 2 papayas.', ecuacion: ['3 × 2 = ', F('6'), ' papayas'] }],
      respuesta: [F('6 papayas')] }),
    ejemplo({ nivel: 1, titulo: 'La mitad de una balanza', caso: 'esc|4|6|2',
      enunciado: '4 papayas equilibran 6 mangos. ¿Cuántos mangos equilibran 2 papayas?',
      datos: [D3_IGUAL, D3_MAS, D3_POR], figura: bal({ izq: [fr('papaya', 4)], der: [fr('mango', 6)] }),
      solucion: [{ texto: '2 papayas son la mitad de 4: los dos lados se dividen entre 2.', ecuacion: ['6 ÷ 2 = ', F('3'), ' mangos'] }],
      respuesta: [F('3 mangos')] }),
    ejemplo({ nivel: 2, titulo: 'Dos cambios seguidos', caso: 'cad|1|2|3|3',
      enunciado: '1 piña equilibra 2 papayas, y 1 papaya equilibra 3 mangos. ¿Cuántos mangos equilibran 3 piñas?',
      datos: [D3_IGUAL, D3_REG], figura: bal({ izq: [fr('pina', 1)], der: [fr('papaya', 2)] }, { izq: [fr('papaya', 1)], der: [fr('mango', 3)] }),
      solucion: [{ texto: 'Las 3 piñas se cambian por 3 × 2 = 6 papayas.', ecuacion: ['3 piñas  →  6 papayas'] },
        { texto: 'Cada papaya, por 3 mangos.', ecuacion: ['6 × 3 = ', F('18'), ' mangos'] }],
      respuesta: [F('18 mangos')] }),
    ejemplo({ nivel: 2, titulo: 'Lo que se repite', caso: 'qui|3|2|1|8',
      enunciado: '3 piñas y 2 mangos equilibran 1 piña y 8 mangos. ¿Cuántos mangos pesan como una piña?',
      datos: [D3_IGUAL, D3_REG, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 3), fr('mango', 2)], der: [fr('pina', 1), fr('mango', 8)] }),
      solucion: [{ texto: 'Se quitan 1 piña y 2 mangos de cada platillo: quedan 2 piñas frente a 6 mangos.', ecuacion: ['2 piñas = 6 mangos'] },
        { texto: 'Se reparte entre las 2 piñas.', ecuacion: ['6 ÷ 2 = ', F('3'), ' mangos'] }],
      respuesta: [F('3 mangos')] }),
    ejemplo({ nivel: 2, titulo: 'Piñas y papayas juntas', caso: 'com|2|2|3',
      enunciado: '1 piña equilibra 2 papayas. ¿Cuántas papayas equilibran 2 piñas y 3 papayas?',
      datos: [D3_IGUAL, D3_REG], figura: bal({ izq: [fr('pina', 1)], der: [fr('papaya', 2)] }),
      solucion: [{ texto: 'Las 2 piñas se cambian por 4 papayas; las 3 papayas se quedan.', ecuacion: ['4 + 3 = ', F('7'), ' papayas'] }],
      respuesta: [F('7 papayas')] }),
    ejemplo({ nivel: 2, titulo: 'Una cadena con mitades', caso: 'cad|2|3|4|6',
      enunciado: '2 piñas equilibran 3 papayas, y 4 papayas equilibran 6 mangos. ¿Cuántos mangos equilibran 4 piñas?',
      datos: [D3_IGUAL, D3_REG, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 2)], der: [fr('papaya', 3)] }, { izq: [fr('papaya', 4)], der: [fr('mango', 6)] }),
      solucion: [{ texto: '4 piñas son el doble de 2: pesan como 6 papayas.', ecuacion: ['4 piñas  →  6 papayas'] },
        { texto: '6 papayas son una vez y media 4 papayas: pesan como 1,5 × 6 mangos.', ecuacion: ['1,5 × 6 = ', F('9'), ' mangos'] }],
      respuesta: [F('9 mangos')] }),
    ejemplo({ nivel: 2, titulo: 'Pasar sacos de lado', caso: 'pasa|8|2',
      enunciado: 'En el platillo izquierdo hay 8 sacos de 1 kg y en el derecho, 2 sacos de 1 kg. ¿Cuántos sacos hay que pasar de izquierda a derecha para equilibrar?',
      datos: [D3_REG, D3_MAS], figura: bal({ izq: [{ tipo: 'saco', t: '1 kg', n: 8 }], der: [{ tipo: 'saco', t: '1 kg', n: 2 }], estado: 'izq' }),
      solucion: [{ texto: 'Hay 10 kg en total; en equilibrio, cada platillo tiene la mitad: 5 kg.', ecuacion: ['10 ÷ 2 = 5'] },
        { texto: 'El izquierdo tiene 8 y debe quedar con 5.', ecuacion: ['8 − 5 = ', F('3'), ' sacos'] }],
      respuesta: [F('3 sacos')] }),
    ejemplo({ nivel: 3, titulo: 'Tres balanzas en el puesto', caso: 'cad|2|3|2|5|4', letra: 'D',
      enunciado: '2 piñas equilibran 3 papayas, y 2 papayas equilibran 5 mangos. ¿Cuántos mangos equilibran 4 piñas?',
      alternativas: ['6', '10', '20', '15'], correcta: '15',
      datos: [D3_IGUAL, D3_REG, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 2)], der: [fr('papaya', 3)] }, { izq: [fr('papaya', 2)], der: [fr('mango', 5)] }),
      solucion: [{ texto: '4 piñas son el doble de 2: pesan como 6 papayas.', ecuacion: ['4 piñas  →  6 papayas'] },
        { texto: '6 papayas son 3 veces 2 papayas: pesan como 3 × 5 mangos.', ecuacion: ['3 × 5 = ', F('15'), ' mangos'] }],
      explica: ['6 se queda en las papayas; 10 usa la segunda balanza con las piñas (4 × 5 ÷ 2).', '20 multiplica 4 × 5 sin ver que la segunda balanza tiene 2 papayas.'],
      respuesta: [{ negrita: 'D' }, ', ', F('15 mangos')] }),
    ejemplo({ nivel: 3, titulo: 'Piñas a los dos lados', caso: 'qui|5|1|2|10', letra: 'B',
      enunciado: '5 piñas y 1 mango equilibran 2 piñas y 10 mangos. ¿Cuántos mangos pesan como 2 piñas?',
      alternativas: ['4', '6', '9', '18', '3'], correcta: '6',
      datos: [D3_IGUAL, D3_REG, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 5), fr('mango', 1)], der: [fr('pina', 2), fr('mango', 10)] }),
      solucion: [{ texto: 'Se quitan 2 piñas y 1 mango de cada platillo: 3 piñas equilibran 9 mangos, o sea 1 piña, 3 mangos.', ecuacion: ['9 ÷ 3 = 3'] },
        { texto: 'Dos piñas pesan el doble.', ecuacion: ['2 × 3 = ', F('6'), ' mangos'] }],
      explica: ['4 divide 10 mangos entre 5 piñas sin quitar lo que se repite; 9 son los mangos de 3 piñas.', '18 duplica esos 9; 3 es lo de una sola piña.'],
      respuesta: [{ negrita: 'B' }, ', ', F('6 mangos')] }),
    ejemplo({ nivel: 3, titulo: 'Una combinación de frutas', caso: 'com|2|3|3|2', letra: 'C',
      enunciado: '1 piña equilibra 2 papayas, y 1 papaya equilibra 3 mangos. ¿Cuántos mangos equilibran 3 piñas y 2 papayas?',
      alternativas: ['15', '18', '24', '8'], correcta: '24',
      datos: [D3_IGUAL, D3_REG], figura: bal({ izq: [fr('pina', 1)], der: [fr('papaya', 2)] }, { izq: [fr('papaya', 1)], der: [fr('mango', 3)] }),
      solucion: [{ texto: 'Las 3 piñas son 6 papayas; con las otras 2, son 8 papayas.', ecuacion: ['6 + 2 = 8'] },
        { texto: 'Cada papaya, por 3 mangos.', ecuacion: ['8 × 3 = ', F('24'), ' mangos'] }],
      explica: ['15 cuenta cada piña como una papaya ((3 + 2) × 3); 18 olvida las 2 papayas.', '8 se queda en las papayas.'],
      respuesta: [{ negrita: 'C' }, ', ', F('24 mangos')] }),
    ejemplo({ nivel: 3, titulo: 'Bolsas que se pasan', caso: 'pasa|9|3', letra: 'A',
      enunciado: 'En el platillo izquierdo hay 9 bolsas de 2 kg de azúcar y en el derecho, 3 bolsas iguales. ¿Cuántas bolsas hay que pasar de izquierda a derecha para equilibrar?',
      alternativas: ['3', '6', '12'], correcta: '3',
      datos: [D3_REG, D3_MAS], figura: bal({ izq: [{ tipo: 'saco', t: '2 kg', n: 9 }], der: [{ tipo: 'saco', t: '2 kg', n: 3 }], estado: 'izq' }),
      solucion: [{ texto: 'Son 12 bolsas iguales: en equilibrio, 6 en cada platillo.', ecuacion: ['12 ÷ 2 = 6'] },
        { texto: 'Cada bolsa que pasa resta una a la izquierda y suma una a la derecha.', ecuacion: ['9 − 6 = ', F('3')] }],
      explica: ['6 pasa toda la diferencia: el derecho quedaría con 9 y el izquierdo con 3.', '12 es la diferencia en kilos, no en bolsas.'],
      respuesta: [{ negrita: 'A' }, ', ', F('3 bolsas')] }),
    ejemplo({ nivel: 3, titulo: 'Con una pesa de 1 kg', caso: 'kg|2|3|1', letra: 'E',
      enunciado: '2 piñas equilibran 3 papayas, y 1 piña equilibra 1 papaya con una pesa de 1 kg. ¿Cuánto pesan juntas 2 piñas y 1 papaya?',
      alternativas: ['5 kg', '7 kg', '6 kg', '9 kg', '8 kg'], correcta: '8 kg',
      datos: [D3_IGUAL, D3_REG, D3_MAS, D3_POR], figura: bal({ izq: [fr('pina', 2)], der: [fr('papaya', 3)] }, { izq: [fr('pina', 1)], der: [fr('papaya', 1), { tipo: 'pesa', t: '1 kg' }] }),
      solucion: [{ texto: 'En la primera balanza, cada piña se cambia por 1 papaya y 1 kg: 2 papayas y 2 kg equilibran 3 papayas.', ecuacion: ['papaya = 2 kg'] },
        { texto: 'Una piña pesa 2 + 1 = 3 kg.', ecuacion: ['2 × 3 + 2 = ', F('8'), ' kg'] }],
      explica: ['5 kg suma una piña y una papaya; 6 kg son las dos piñas solas.', '7 kg halla bien la piña, pero cuenta la papaya como si pesara 1 kg, como la pesa; 9 kg le da a la papaya el peso de la piña.'],
      respuesta: [{ negrita: 'E' }, ', ', F('8 kg')] }),
  ];
  sustituir.ejemplos = EJEMPLOS_SUS;
  juntar('sustituir', EJEMPLOS_SUS, ['cad|2|3|2|4']);

  // ====================================================================================================================
  // ---------- Idea 4: pesas en los dos platillos ----------
  // Objeto de la primera pantalla: la balanza de la bodega con un saco de 7 kg y tres pesas (rm-pesadas, «balanza»).
  // Cambia: dónde va cada pesa. · Permanece: el saco de 7 kg y las pesas de 1, 3 y 9 kg. · Progresa: la inclinación. ·
  // Se reserva: la pesa de 27 kg (Predice). · Debe verse: una pesa junto al saco resta.
  const LUGARES = [{ valor: 'fuera', texto: 'Afuera' }, { valor: 'junto', texto: 'Junto al saco' }, { valor: 'frente', texto: 'Al frente' }];
  const J4 = { w: 7, ps: [1, 3, 9] };
  const lugaresJ4 = v => ({ 1: v.p1, 3: v.p3, 9: v.p9 });
  const sumaDe = (lug, donde) => J4.ps.filter(p => lug[p] === donde).reduce((a, b) => a + b, 0);
  const SOL_J4 = [];
  for (const a of ['fuera', 'junto', 'frente']) for (const b of ['fuera', 'junto', 'frente']) for (const c of ['fuera', 'junto', 'frente']) {
    const lug = { 1: a, 3: b, 9: c };
    if (J4.w + sumaDe(lug, 'junto') === sumaDe(lug, 'frente')) SOL_J4.push(lug);
  }
  if (SOL_J4.length !== 1 || SOL_J4[0][1] !== 'frente' || SOL_J4[0][3] !== 'junto' || SOL_J4[0][9] !== 'frente') throw new Error('juego de la idea 4: una sola manera de equilibrar');
  const pesa = (v, papel) => Object.assign({ tipo: 'pesa', t: `${v} kg` }, papel ? { papel } : {});
  const saco = (t, papel) => Object.assign({ tipo: 'saco', t }, papel ? { papel } : {});
  function dibujoJ4(v) {
    const lug = lugaresJ4(v), iz = J4.w + sumaDe(lug, 'junto'), de = sumaDe(lug, 'frente');
    const fuera = J4.ps.filter(p => lug[p] === 'fuera');
    return fig({ escena: 'balanza', balanzas: [{ izq: [saco('7 kg')].concat(J4.ps.filter(p => lug[p] === 'junto').map(p => pesa(p))), der: J4.ps.filter(p => lug[p] === 'frente').map(p => pesa(p)), estado: estadoDe(iz, de) }],
      afuera: fuera.map(p => pesa(p)), rotAfuera: fuera.length ? 'Afuera' : '' });
  }
  // Las cifras -1, 0, 1 de un número con las pesas 1, 3, 9, 27, 81… (cada pesa: al frente, afuera o junto al saco).
  function ternario(w, k) {
    const d = []; let x = w;
    for (let i = 0; i < k; i++) { let m = x % 3; x = Math.floor(x / 3); if (m === 2) { m = -1; x += 1; } d.push(m); }
    return x === 0 ? d : null;
  }
  // El menor número de pesas de 1, 10, 100, 1000… (tantas como haga falta, en los dos platillos) para equilibrar g.
  function minPesas10(g) {
    const memo = new Map();
    const f = (i, resto) => {
      const b = 10 ** i, clave = `${i}|${resto}`;
      if (i < 0) return resto === 0 ? 0 : Infinity;
      if (memo.has(clave)) return memo.get(clave);
      let r = Infinity;
      const q = Math.floor(resto / b);
      for (let c = q - 2; c <= q + 2; c++) r = Math.min(r, Math.abs(c) + f(i - 1, resto - c * b));
      memo.set(clave, r);
      return r;
    };
    return f(4, g);
  }
  const sumaCifras = g => String(g).split('').reduce((a, b) => a + +b, 0);
  const cifrasNoCero = g => String(g).split('').filter(x => x !== '0').length;
  const D4_LUG = 'Cada pesa va al frente del saco (suma), junto al saco (resta) o afuera.';
  const D4_EQ = 'En equilibrio: saco + pesas junto al saco = pesas al frente.';
  const D4_UNO = 'Con pesas solo al frente del saco, cada pesa suma o se queda afuera.';
  const D4_DIEZ = 'Se pueden usar varias pesas de un mismo valor.';
  // Para el queso, la canela o el arroz (no hay saco): dónde va cada pesa, dicho con lo que se pesa.
  const D4_LUGX = cosa => `Cada pesa va al frente ${cosa === 'la canela' ? 'de la' : 'del'} ${cosa.replace(/^(el|la) /, '')} (suma), junto ${cosa === 'la canela' ? 'a la' : 'al'} ${cosa.replace(/^(el|la) /, '')} (resta) o afuera.`;
  function casoPesas(r, tipo) {
    for (let i = 0; i < 400; i++) {
      if (tipo === 'hasta') {
        const dos = r() < 0.6, k = r.ent(3, 5), ps = Array.from({ length: k }, (_, j) => (dos ? 3 : 2) ** j);
        if (usado('pesas-en-dos-platillos', `hasta|${dos}|${k}`)) continue;
        return { tipo, dos, k, ps, bien: ps.reduce((a, b) => a + b, 0) };
      }
      if (tipo === 'frente') {
        const w = r.ent(14, 120), d = ternario(w, 5);
        if (!d || !d.some(x => x < 0) || usado('pesas-en-dos-platillos', `frente|${w}`)) continue;
        const ps = [1, 3, 9, 27, 81], frente = ps.filter((p, j) => d[j] > 0).reduce((a, b) => a + b, 0), junto = ps.filter((p, j) => d[j] < 0).reduce((a, b) => a + b, 0);
        return { tipo, w, d, frente, junto, bien: frente };
      }
      const g = r.ent(21, 999), bien = minPesas10(g);
      if (bien === sumaCifras(g) || usado('pesas-en-dos-platillos', `diez|${g}`) || g % 10 === 0) continue;
      return { tipo, g, bien };
    }
    throw new Error('casoPesas');
  }
  const pre4 = k => (k.cual === 'resuelve' ? 'En una bodega, ' : '');
  function enunPesas(k) {
    if (k.tipo === 'hasta') return k.dos
      ? `${pre4(k)}con pesas de ${k.ps.join(', ')} kg, una de cada una, que pueden ir al frente del saco o junto a él, ¿hasta qué peso entero se puede medir cualquier saco?`.replace(/^c/, 'C')
      : `${pre4(k)}con pesas de ${k.ps.join(', ')} kg, una de cada una, puestas solo al frente del saco, ¿hasta qué peso entero se puede medir cualquier saco?`.replace(/^c/, 'C');
    if (k.tipo === 'frente') return `${pre4(k)}un saco de ${k.w} kg se equilibra con pesas de 1, 3, 9, 27 y 81 kg, una de cada una, en los dos platillos. ¿Cuánto pesan juntas las pesas que van al frente del saco?`.replace(/^u/, 'U');
    return `${pre4(k)}hay que equilibrar ${k.g} g de queso en una sola vez, con pesas de 1 g, 10 g, 100 g y 1000 g en los dos platillos. ¿Cuántas pesas hacen falta, como mínimo?`.replace(/^h/, 'H');
  }
  function opcionesPesas(k) {
    if (k.tipo === 'hasta') return opcionesNum(k.bien, k.dos ? [
      { id: 'mayor', valor: k.ps[k.ps.length - 1], error: 'RMP233', siFuera: `La pesa de ${k.ps[k.ps.length - 1]} kg sola mide ${k.ps[k.ps.length - 1]}, pero junto con las otras se llega más lejos: hasta su suma.` },
      { id: 'sig', valor: 3 ** k.k, error: 'RMP234', siFuera: `${3 ** k.k} sería la pesa que seguiría, y no está. Con todas al frente, lo más es la suma.` },
      { id: 'acomodos', valor: 3 ** k.k - 1, error: 'RMP241', siFuera: `Contar que cada pesa tiene tres lugares está bien, pero eso cuenta acomodos, y muchos dan el mismo peso o ninguno: lo más es la suma.` },
    ] : [
      { id: 'mayor', valor: k.ps[k.ps.length - 1], error: 'RMP233', siFuera: `La pesa de ${k.ps[k.ps.length - 1]} kg sola mide ${k.ps[k.ps.length - 1]}, pero las otras también suman: se llega a la suma de todas.` },
      { id: 'sig', valor: 2 ** k.k, error: 'RMP234', siFuera: `${2 ** k.k} sería la pesa que seguiría, y no está. Lo más es la suma de las que hay.` },
      { id: 'resta', valor: (3 ** k.k - 1) / 2, error: 'RMP242', siFuera: 'Así se contaría si las pesas también pudieran ir junto al saco y restar. Aquí solo van al frente: cada una suma o no se usa.' },
    ]);
    if (k.tipo === 'frente') return opcionesNum(k.bien, [
      { id: 'saco', valor: k.w, error: 'RMP39', siFuera: `Así sería si todas las pesas fueran al frente. Pero con 1, 3, 9, 27 y 81, ${k.w} kg pide alguna pesa junto al saco, y el otro platillo carga más.` },
      { id: 'junto', valor: k.junto, error: 'RMP243', siFuera: `Ese es el peso de las pesas que van junto al saco. Al frente van las otras: equilibran el saco más esas.` },
      { id: 'resta', valor: k.w - k.junto, error: 'RMP243', siFuera: `Las pesas junto al saco no le quitan peso: lo acompañan en su platillo. Al frente tiene que haber el saco más ellas.` },
    ], ' kg');
    return opcionesNum(k.bien, [
      { id: 'uno', valor: sumaCifras(k.g), error: 'RMP39', siFuera: `Así se cuentan las pesas si todas van al frente: una por cada unidad de cada cifra. Con pesas también junto al queso, alcanzan menos.` },
      { id: 'cifra', valor: cifrasNoCero(k.g), error: 'RMP244', siFuera: 'Así se contaría una sola pesa por cifra, pero una cifra como 7 pide varias pesas de su valor (o una más grande y otras que restan).' },
      { id: 'mas', valor: k.bien + 1, error: 'RMP2', siFuera: `Con ${k.bien + 1} pesas sí se equilibra, pero hay una manera con una menos.` },
    ]);
  }
  function figPesas(k) {
    if (k.tipo === 'hasta') return fig({ escena: 'balanza', balanzas: [{ izq: [saco('?')], der: [], estado: 'duda' }], afuera: k.ps.map(p => pesa(p)) });
    if (k.tipo === 'frente') return fig({ escena: 'balanza', balanzas: [{ izq: [saco(`${k.w} kg`)], der: [], estado: 'izq' }], afuera: [1, 3, 9, 27, 81].map(p => pesa(p)) });
    return null;
  }
  function solPesas(k) {
    if (k.tipo === 'hasta') return { texto: `Con todas al frente se llega a su suma${k.dos ? ', y cada peso menor se arma con algunas restando: por ejemplo, 2 = 3 − 1 y 5 = 9 − 3 − 1' : ', y cada peso menor se arma con algunas: por ejemplo, 3 = 2 + 1'}.`, ecuacion: [`${k.ps.join(' + ')} = `, F(`${k.bien} kg`)] };
    if (k.tipo === 'frente') {
      const ps = [1, 3, 9, 27, 81], fr2 = ps.filter((p, j) => k.d[j] > 0), ju = ps.filter((p, j) => k.d[j] < 0);
      return { texto: `Al frente van ${fr2.join(', ')}; junto al saco, ${ju.join(' y ')}. Al frente hay el saco más las de su lado.`, ecuacion: [`${k.w} + ${k.junto} = `, F(`${k.frente} kg`)] };
    }
    return { texto: `Se busca la manera con menos pesas, usando las que restan junto al queso cuando una cifra es grande.`, ecuacion: [F(`${k.bien} pesas`)] };
  }
  const pesasDos = {
    id: 'pesas-en-dos-platillos',
    titulo: 'Pesas en los dos platillos',
    pregunta: '¿Para qué sirve una pesa junto al saco?',
    temas: ['Balanzas y pesas'],
    pieza: PZ,
    aprendizaje: 'Una pesa junto al saco resta y al frente suma; con 1, 3, 9, 27 se mide todo entero hasta su suma.',
    actividad: 'Acomodar tres pesas hasta equilibrar un saco de 7 kg.',
    // Lee: la bodega, una pesa junto al saco y qué mirar. No dice hasta dónde llegan las pesas (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La balanza de la bodega', texto: 'En la bodega, don Ernesto mide sacos con una balanza de dos platillos y solo tres pesas: una de 1 kg, una de 3 kg y una de 9 kg. Cada pesa puede ir al frente del saco, junto a él o afuera.',
          pieza: PZ, dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [saco('7 kg')], der: [], estado: 'izq' }], afuera: [pesa(1), pesa(3), pesa(9)] }) },
        { titulo: 'Una pesa junto al saco', texto: 'Si una pesa va junto al saco, los dos cargan el mismo platillo. Para equilibrar, el otro platillo tiene que pesar lo que el saco más esa pesa.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve cada pesa: afuera, junto al saco o al frente. Busca dónde queda pareja la balanza y fíjate qué hace la pesa que acompaña al saco.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Un saco de 7 kg está en el platillo izquierdo. Don Ernesto tiene pesas de 1 kg, 3 kg y 9 kg.',
      mision: {
        texto: 'Acomoda las pesas para dejar la balanza en equilibrio.',
        logrado: v => J4.w + sumaDe(lugaresJ4(v), 'junto') === sumaDe(lugaresJ4(v), 'frente'),
        bien: ['Equilibrio: 7 + 3 = 9 + 1. La pesa de 3 kg, junto al saco, resta.'],
      },
      voz: 'La pesa junto al saco carga su mismo platillo.',
      leyenda: [
        { s: O('saco'), t: 'lo que se mide' },
        { s: I('pesa'), t: 'su peso está escrito' },
        { s: 'Junto al saco', t: 'en el platillo del saco' },
        { s: 'Al frente', t: 'en el otro platillo' },
      ],
      controles: [
        { id: 'p1', etiqueta: 'Pesa de 1 kg', opciones: LUGARES },
        { id: 'p3', etiqueta: 'Pesa de 3 kg', opciones: LUGARES },
        { id: 'p9', etiqueta: 'Pesa de 9 kg', opciones: LUGARES },
      ],
      dibujo: v => dibujoJ4(v),
      lectura: v => {
        const lug = lugaresJ4(v), ju = J4.ps.filter(p => lug[p] === 'junto'), fr2 = J4.ps.filter(p => lug[p] === 'frente');
        const iz = ju.length ? `${[7].concat(ju).join(' + ')} = ${7 + sumaDe(lug, 'junto')} kg` : '7 kg';
        const de = fr2.length > 1 ? `${fr2.join(' + ')} = ${sumaDe(lug, 'frente')} kg` : `${sumaDe(lug, 'frente')} kg`;
        return [`Lado del saco: ${iz}; al frente: ${de}`];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'Don Ernesto consigue una pesa de 27 kg. Con las de 1, 3, 9 y 27 kg, una de cada una y en los dos platillos, ¿hasta qué peso entero puede medir cualquier saco?',
      datos: [D4_LUG],
      voz: 'Piensa qué hace la nueva con las otras.',
      opciones: [
        { id: 'mayor', texto: '27 kg', error: 'RMP233', siFuera: 'La pesa de 27 kg sola mide 27, bien. Pero junto con las otras, al frente o restando, se llega más lejos.' },
        { id: 'c', texto: '40 kg', correcta: true },
        { id: 'sig', texto: '81 kg', error: 'RMP234', siFuera: 'Es cierto que la pesa que seguiría sería de 81 kg. Pero no está: con todas al frente se llega, a lo más, a la suma de las cuatro.' },
      ],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [saco('?')], der: [], estado: 'duda' }], afuera: [pesa(1), pesa(3), pesa(9), pesa(27)] }),
      revelar: fig({ escena: 'balanza', balanzas: [{ izq: [saco('40 kg', 'seguro')], der: [pesa(1), pesa(3), pesa(9), pesa(27)] }] }),
      coincide: 'Coincide: con las cuatro al frente se llega a 1 + 3 + 9 + 27 = 40 kg, y cada peso menor se arma restando.',
      noCoincide: 'Revisemos: primero, el saco más pesado que se equilibra con todas al frente.',
    },
    mira: {
      haz: ['Pasa tres junto al saco', 'Revisa hasta dónde llega'],
      pieza: PZ,
      datos: { escena: 'balanza', balanzas: [{ izq: [[saco('40 kg', 'seguro')], [saco('14 kg'), pesa(9), pesa(3), pesa(1)]], der: [[pesa(1), pesa(3), pesa(9), pesa(27)], [pesa(27)]],
        rotIzq: ['40 kg', '14 + 9 + 3 + 1 = 27'], rotDer: ['1 + 3 + 9 + 27 = 40', '27 kg'] }] },
      voz: 'Primero, todas al frente.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con las cuatro pesas al frente, el saco más pesado que se equilibra pesa la suma de las cuatro. Más no se puede.', ecuacion: ['1 + 3 + 9 + 27 = ', F('40')] },
        { estado: { corte: 1 }, texto: 'Un saco de 14 kg: la de 27 va al frente y las otras tres, junto al saco. Las de 9, 3 y 1 se restan de 27.', ecuacion: ['14 = 27 − 9 − 3 − 1'] },
        { estado: { corte: 1 }, texto: 'Con 1, 3 y 9 se llegaba a 13 kg. La de 27, con las otras restando o sumando, cubre todo de 14 a 40.', ecuacion: ['27 − 13 = 14   hasta   27 + 13 = 40'] },
      ],
    },
    regla: {
      texto: 'Si las pesas pueden ir en los dos platillos, cada una suma (al frente del saco), resta (junto al saco) o no se usa. El saco pesa lo del otro platillo menos las pesas que lo acompañan. Con una pesa de cada valor, 1, 3, 9, 27… kg, se mide todo peso entero hasta la suma de todas.',
      ecuacion: ['saco = 9 + 1 − 3 = ', F('7'), ' kg'],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [saco('7 kg', 'seguro'), pesa(3)], der: [pesa(9), pesa(1)], rotIzq: '7 + 3 = 10', rotDer: '9 + 1 = 10' }] }),
      condicion: 'hay una pesa de cada valor, los pesos son enteros y las pesas pueden ir en los dos platillos.',
      voz: 'Al frente suma; junto al saco, resta.',
    },
    // En el mundo (docs/teoria.md, 4k). Brusentsov y Ramil Alvarez, «Ternary Computers: The Setun and the Setun 70»
    // (IFIP AICT 357, 2011): la Setun (Universidad Estatal de Moscú, 1958) usaba cifras de valor −1, 0 y 1 con
    // posiciones 1, 3, 9…: el sistema de las pesas en los dos platillos. Sin los números de la Predice (27 → 40).
    mundo: {
      hecho: 'Una computadora rusa usaba cifras de −1, 0 y 1',
      parrafos: [
        'En 1958, en la Universidad Estatal de Moscú, un equipo dirigido por Nikolái Brusentsov construyó la Setun, una computadora que no contaba con ceros y unos. Cada cifra podía valer 1, 0 o −1, y cada posición valía el triple de la anterior: 1, 3, 9 y así.',
        ['Es lo mismo que hacen las pesas en los dos platillos, porque cada una suma, no se usa o resta, como en este siete:',
          { linea: ['9 − 3 + 1 = 7'] },
          'Con pocas cifras así se escriben todos los números enteros, también los negativos, sin necesitar un signo aparte.'],
      ],
      pregunta: {
        texto: 'Con cinco cifras de esa computadora, que valen 1, 3, 9, 27 y 81 y pueden sumar, restar o no usarse, ¿hasta qué número entero se llega?',
        opciones: [
          { id: 'c', texto: 'Hasta 121', correcta: true },
          { id: 'mayor', texto: 'Hasta 81', error: 'RMP233', siFuera: 'La cifra que vale 81 sola llega a 81, bien. Pero las otras también pueden sumar: se llega a la suma de todas.' },
          { id: 'sig', texto: 'Hasta 243', error: 'RMP234', siFuera: 'Es cierto que la posición siguiente valdría 243, pero no está: con todas sumando, lo más es la suma de las cinco.' },
        ],
        porque: 'Con todas sumando se llega a la suma de las cinco, 121, y cada número menor se arma con algunas cifras restando.',
      },
      fuente: 'Brusentsov y Ramil Alvarez, «Ternary Computers: The Setun and the Setun 70», IFIP AICT 357 (2011).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['hasta', 'frente', 'diez'][s % 3], k = Object.assign(casoPesas(r, tipo), { cual: 'resuelve' }), sol = solPesas(k), dib = figPesas(k);
        const datos = tipo === 'hasta' ? (k.dos ? [D4_LUG] : [D4_UNO]) : tipo === 'frente' ? [D4_LUG, D4_EQ] : [D4_DIEZ, D4_LUGX('el queso')];
        return Object.assign({
          enunciado: enunPesas(k), datos,
          pasos: [
            { tipo: 'pide', texto: tipo === 'hasta' ? 'Piden el mayor peso que se puede medir.' : tipo === 'frente' ? 'Piden cuánto pesan las pesas del otro platillo.' : 'Piden el menor número de pesas.' },
            { tipo: 'datos', texto: tipo === 'hasta' ? `Pesas de ${k.ps.join(', ')} kg, ${k.dos ? 'en los dos platillos' : 'solo al frente'}.` : tipo === 'frente' ? `Saco de ${k.w} kg; pesas de 1, 3, 9, 27 y 81 kg.` : `${k.g} g; pesas de 1, 10, 100 y 1000 g, tantas como haga falta.` },
            { tipo: 'regla', texto: tipo === 'diez' ? 'Una pesa grande junto con otras que restan puede reemplazar a muchas que suman.' : tipo === 'hasta' && !k.dos ? 'Solo al frente, cada pesa suma o se queda afuera.' : 'Al frente, cada pesa suma; junto al saco, resta.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: tipo === 'diez' ? `Todo al frente pedía ${sumaCifras(k.g)} pesas: restar ahorra.` : 'Comprobación: con la balanza pareja, los dos platillos pesan lo mismo.' },
          ],
          respuesta: tipo === 'diez' ? [F(`${k.bien} pesas`)] : [F(`${k.bien} kg`)],
        }, dib ? { dibujo: dib } : {});
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 hasta qué peso (en uno o en los dos platillos) · 1 cuánto pesan las pesas del
    // frente · 2 el menor número de pesas de 1, 10, 100 y 1000 g.
    ahoraTu: {
      pieza: PZ,
      voz: 'Mira dónde pueden ir las pesas.',
      generar(s) {
        const r = azar(s), tipo = ['hasta', 'frente', 'diez'][s % 3];
        const { c: k, ops } = conOpciones(() => Object.assign(casoPesas(r, tipo), { cual: 'ahora' }), opcionesPesas);
        const dib = figPesas(k);
        const datos = tipo === 'hasta' ? (k.dos ? [D4_LUG] : [D4_UNO]) : tipo === 'frente' ? [D4_LUG, D4_EQ] : [D4_DIEZ, D4_LUGX('el queso')];
        return Object.assign({ pregunta: enunPesas(k), datos, opciones: ops, solucion: solPesas(k) }, dib ? { dibujo: dib } : {});
      },
    },
  };

  // ---------- Ejemplos resueltos de «Pesas en los dos platillos» ----------
  // Comprobados al cargar y aparte en scratchpad e12/rm/ejemplos.py: 1 → 8 · 2 → 11 · 3 → 13 · 4 → 15 · 5 → 3 al frente,
  // 1 junto · 6 → 3 y 1 junto · 7 → 30 · 8 → 3 · 9 → 4 · 10 → 121 · 11 → 6 (A) · 12 → 3 y 1 (D) · 13 → 13 (B) ·
  // 14 → 10 (C) · 15 → 14 (E).
  if (10 - 2 !== 8 || 9 + 3 - 1 !== 11 || 1 + 3 + 9 !== 13 || 1 + 2 + 4 + 8 !== 15 || 3 - 1 !== 2 || 9 - 3 - 1 !== 5 || 27 + 3 !== 30 || 20 + 9 + 1 !== 30
    || minPesas10(98) !== 3 || 1 + 3 + 9 + 27 + 81 !== 121 || minPesas10(95) !== 6 || 27 + 9 - 3 - 1 !== 32 || minPesas10(4950) !== 10 || 13 + 1 !== 14) throw new Error('ejemplos de la idea 4');
  const balP = (izq, der, extra = {}) => fig(Object.assign({ escena: 'balanza', balanzas: [Object.assign({ izq, der }, extra.b || {})] }, extra.afuera ? { afuera: extra.afuera } : {}));
  const EJEMPLOS_PES = [
    ejemplo({ nivel: 1, titulo: 'Una pesa junto al saco', caso: 'junto|10|2',
      enunciado: 'Un saco y una pesa de 2 kg, juntos en un platillo, equilibran una pesa de 10 kg en el otro. ¿Cuánto pesa el saco?',
      datos: [D4_EQ], figura: balP([saco('?'), pesa(2)], [pesa(10)]),
      solucion: [{ texto: 'El saco más la pesa de su lado pesan lo que el otro platillo.', ecuacion: ['saco = 10 − 2 = ', F('8'), ' kg'] }],
      respuesta: [F('8 kg')] }),
    ejemplo({ nivel: 1, titulo: 'Dos al frente, una junto', caso: 'junto|12|1',
      enunciado: 'Un saco está en equilibrio con pesas de 9 kg y 3 kg al frente, y una pesa de 1 kg junto al saco. ¿Cuánto pesa el saco?',
      datos: [D4_EQ], figura: balP([saco('?'), pesa(1)], [pesa(9), pesa(3)]),
      solucion: [{ texto: 'Al frente hay 12 kg; el saco y la pesa de 1 kg pesan eso.', ecuacion: ['saco = 9 + 3 − 1 = ', F('11'), ' kg'] }],
      respuesta: [F('11 kg')] }),
    ejemplo({ nivel: 1, titulo: 'Hasta dónde llegan tres pesas', caso: 'hasta|true|3',
      enunciado: 'Con pesas de 1, 3 y 9 kg, una de cada una y en los dos platillos, ¿hasta qué peso entero se puede medir cualquier saco?',
      datos: [D4_LUG], figura: fig({ escena: 'balanza', balanzas: [{ izq: [saco('?')], der: [], estado: 'duda' }], afuera: [pesa(1), pesa(3), pesa(9)] }),
      solucion: [{ texto: 'Con las tres al frente se llega a su suma. Más no se puede.', ecuacion: ['1 + 3 + 9 = ', F('13'), ' kg'] },
        { texto: 'Cada peso menor se arma poniendo alguna pesa junto al saco, que resta. Un saco de 2 kg: la de 3 al frente y la de 1 junto al saco. Uno de 5 kg: la de 9 al frente, y las de 3 y 1 junto al saco.', ecuacion: ['2 = 3 − 1;   5 = 9 − 3 − 1'] }],
      respuesta: [F('13 kg')] }),
    ejemplo({ nivel: 1, titulo: 'Pesas en un solo platillo', caso: 'hasta|false|4',
      enunciado: 'Con pesas de 1, 2, 4 y 8 kg, una de cada una y puestas solo al frente del saco, ¿hasta qué peso entero se puede medir cualquier saco?',
      datos: [D4_UNO], figura: fig({ escena: 'balanza', balanzas: [{ izq: [saco('?')], der: [], estado: 'duda' }], afuera: [pesa(1), pesa(2), pesa(4), pesa(8)] }),
      solucion: [{ texto: 'Con todas al frente se llega a su suma, y cada peso menor sale con algunas de ellas.', ecuacion: ['1 + 2 + 4 + 8 = ', F('15'), ' kg'] }],
      respuesta: [F('15 kg')] }),
    ejemplo({ nivel: 1, titulo: 'Un saco de 2 kg', caso: 'saco2',
      enunciado: 'Con una pesa de 1 kg y una de 3 kg, ¿cómo se equilibra un saco de 2 kg?',
      datos: [D4_LUG, D4_EQ], figura: balP([saco('2 kg')], [], { b: { estado: 'izq' }, afuera: [pesa(1), pesa(3)] }),
      solucion: [{ texto: 'Con la de 3 kg al frente sobra 1 kg; la de 1 kg va junto al saco.', ecuacion: ['2 + 1 = 3'] }],
      respuesta: [F('3 kg al frente y 1 kg junto al saco')] }),
    ejemplo({ nivel: 2, titulo: 'Un saco de 5 kg', caso: 'saco5',
      enunciado: 'Con pesas de 1, 3 y 9 kg, una de cada una, se equilibra un saco de 5 kg. ¿Qué pesas van junto al saco?',
      datos: [D4_LUG, D4_EQ], figura: balP([saco('5 kg')], [], { b: { estado: 'izq' }, afuera: [pesa(1), pesa(3), pesa(9)] }),
      solucion: [{ texto: 'Con 1 y 3 al frente se llega solo a 4: hace falta la de 9 al frente.', ecuacion: ['9 − 5 = 4'] },
        { texto: 'Sobran 4 kg al frente: junto al saco van 3 y 1.', ecuacion: ['5 + 3 + 1 = 9'] }],
      respuesta: [F('las de 3 kg y 1 kg')] }),
    ejemplo({ nivel: 2, titulo: 'Un saco de 20 kg', caso: 'frente|20',
      enunciado: 'Un saco de 20 kg se equilibra con pesas de 1, 3, 9 y 27 kg, una de cada una, en los dos platillos. ¿Cuánto pesan juntas las pesas que van al frente?',
      datos: [D4_LUG, D4_EQ], figura: balP([saco('20 kg')], [], { b: { estado: 'izq' }, afuera: [pesa(1), pesa(3), pesa(9), pesa(27)] }),
      solucion: [{ texto: 'Al frente, la de 27 deja 7 de más; con la de 9 junto al saco faltan 2, y se arreglan con la de 3 al frente y la de 1 junto.', ecuacion: ['20 + 9 + 1 = 27 + 3'] },
        { texto: 'Al frente van 27 y 3.', ecuacion: ['27 + 3 = ', F('30'), ' kg'] }],
      respuesta: [F('30 kg')] }),
    ejemplo({ nivel: 2, titulo: '98 g de queso', caso: 'diez|98',
      enunciado: 'Con pesas de 1 g, 10 g y 100 g, tantas como haga falta y en los dos platillos, ¿cuántas pesas hacen falta, como mínimo, para equilibrar 98 g de queso?',
      datos: [D4_DIEZ, D4_LUGX('el queso')],
      solucion: [{ texto: 'Todo al frente pide 9 de 10 g y 8 de 1 g: 17 pesas.', ecuacion: ['9 + 8 = 17'] },
        { texto: 'Mejor: 100 g al frente y dos de 1 g junto al queso.', ecuacion: ['98 + 1 + 1 = 100  →  ', F('3'), ' pesas'] }],
      respuesta: [F('3 pesas')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántos pesos con dos pesas', caso: 'cuantos|1|3',
      enunciado: 'Con una pesa de 1 kg y una de 3 kg, en los dos platillos, ¿cuántos pesos enteros distintos de un saco se pueden medir?',
      datos: [D4_LUG, D4_EQ], figura: fig({ escena: 'balanza', balanzas: [{ izq: [saco('?')], der: [], estado: 'duda' }], afuera: [pesa(1), pesa(3)] }),
      solucion: [{ texto: 'Al frente: 1, 3 y 1 + 3 = 4. Con la de 1 junto al saco y la de 3 al frente: 2.', ecuacion: ['1, 2, 3 y 4'] },
        { texto: 'Son cuatro pesos distintos.', ecuacion: [F('4'), ' pesos'] }],
      respuesta: [F('4 pesos')] }),
    ejemplo({ nivel: 2, titulo: 'Una pesa más', caso: 'hasta|true|5',
      enunciado: 'Con pesas de 1, 3, 9, 27 y 81 kg, una de cada una y en los dos platillos, ¿hasta qué peso entero se puede medir cualquier saco?',
      datos: [D4_LUG],
      solucion: [{ texto: 'Con las cinco al frente se llega a su suma; cada peso menor se arma con algunas restando.', ecuacion: ['1 + 3 + 9 + 27 + 81 = ', F('121'), ' kg'] }],
      respuesta: [F('121 kg')] }),
    ejemplo({ nivel: 3, titulo: '95 g en una sola vez', caso: 'diez|95', letra: 'A',
      enunciado: 'Una bodeguera debe equilibrar 95 g de canela en una sola vez, con pesas de 1 g, 10 g y 100 g en los dos platillos. ¿Cuántas pesas usa, como mínimo?',
      alternativas: ['6', '14', '7', '5'], correcta: '6',
      datos: [D4_DIEZ, D4_LUGX('la canela')],
      solucion: [{ texto: 'Todo al frente pide 9 de 10 g y 5 de 1 g: 14 pesas.', ecuacion: ['9 + 5 = 14'] },
        { texto: 'Mejor: 100 g al frente y cinco de 1 g junto a la canela.', ecuacion: ['95 + 5 = 100  →  1 + 5 = ', F('6')] }],
      explica: ['14 pone todo al frente; 7 usa 100 g al frente, 10 g junto a la canela y cinco de 1 g al frente: alcanza, pero no es lo menos.', '5 cree que hay una pesa de 5 g.'],
      respuesta: [{ negrita: 'A' }, ', ', F('6 pesas')] }),
    ejemplo({ nivel: 3, titulo: 'El saco de 32 kg', caso: 'saco32', letra: 'D',
      enunciado: 'Con pesas de 1, 3, 9 y 27 kg, una de cada una y en los dos platillos, se equilibra un saco de 32 kg. ¿Qué pesas van junto al saco?',
      alternativas: ['Ninguna', 'La de 9 kg', 'La de 27 kg', 'Las de 3 kg y 1 kg', 'Las de 9 kg y 3 kg'], correcta: 'Las de 3 kg y 1 kg',
      datos: [D4_LUG, D4_EQ], figura: balP([saco('32 kg')], [], { b: { estado: 'izq' }, afuera: [pesa(1), pesa(3), pesa(9), pesa(27)] }),
      solucion: [{ texto: 'Con 27 y 9 al frente hay 36 kg: sobran 4.', ecuacion: ['36 − 32 = 4'] },
        { texto: 'Esos 4 kg se compensan con 3 y 1 junto al saco.', ecuacion: ['32 + 3 + 1 = 27 + 9'] }],
      explica: ['«Ninguna» no alcanza: ninguna suma de pesas da 32. Con la de 9 kg junto, hacen falta 41 kg al frente, y las otras llegan a 31.', 'La de 27 kg junto deja 59 kg, más de lo que suman las otras; con 9 y 3 junto se necesitan 44 kg al frente.'],
      respuesta: [{ negrita: 'D' }, ', ', F('las de 3 kg y 1 kg')] }),
    ejemplo({ nivel: 3, titulo: 'Pesas de 2, 6 y 18', caso: 'cuantos|2|6|18', letra: 'B',
      enunciado: 'En un almacén hay una pesa de 2 kg, una de 6 kg y una de 18 kg, que pueden ir en los dos platillos. ¿Cuántos pesos enteros distintos de un saco se pueden medir?',
      alternativas: ['26', '13', '7', '27'], correcta: '13',
      datos: [D4_LUG, D4_EQ],
      solucion: [{ texto: 'Son el doble de 1, 3 y 9, que miden todo de 1 a 13 kg. Estas miden el doble: 2, 4, 6… hasta 26 kg.', ecuacion: ['26 ÷ 2 = 13'] },
        { texto: 'Solo salen pesos pares: 13 distintos.', ecuacion: [F('13'), ' pesos'] }],
      explica: ['26 es el peso más grande, pero los impares no salen; 7 cuenta solo las sumas con todas al frente.', '27 cuenta los acomodos de las tres pesas (3 × 3 × 3), y muchos dan el mismo peso o ninguno.'],
      respuesta: [{ negrita: 'B' }, ', ', F('13 pesos')] }),
    ejemplo({ nivel: 3, titulo: '4950 g en una sola vez', caso: 'diez|4950', letra: 'C',
      enunciado: 'Hay que equilibrar 4950 g de arroz en una sola vez, con pesas de 1 g, 10 g, 100 g, 1000 g y 10 000 g en los dos platillos. ¿Cuántas pesas hacen falta, como mínimo?',
      alternativas: ['18', '11', '10', '2'], correcta: '10',
      datos: [D4_DIEZ, D4_LUGX('el arroz')],
      solucion: [{ texto: 'Es 5000 − 50: cinco pesas de 1000 g al frente y cinco de 10 g junto al arroz.', ecuacion: ['4950 + 50 = 5000'] },
        { texto: 'Son 5 + 5 pesas.', ecuacion: ['5 + 5 = ', F('10')] }],
      explica: ['18 pone todo al frente (4 + 9 + 5); 11 usa 10 000 g al frente y cinco de 1000 g y cinco de 10 g junto: alcanza, con una pesa más.', '2 cuenta 5000 y 50 como si fueran pesas.'],
      respuesta: [{ negrita: 'C' }, ', ', F('10 pesas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuándo hace falta la de 27', caso: 'desde27', letra: 'E',
      enunciado: 'Con pesas de 1, 3, 9 y 27 kg en los dos platillos, ¿cuál es el saco de kilos enteros más liviano que ya necesita la pesa de 27 kg?',
      alternativas: ['13 kg', '27 kg', '40 kg', '15 kg', '14 kg'], correcta: '14 kg',
      datos: [D4_LUG, D4_EQ],
      solucion: [{ texto: 'Sin la de 27, las de 1, 3 y 9 llegan a lo más a su suma.', ecuacion: ['1 + 3 + 9 = 13'] },
        { texto: 'El siguiente ya la necesita: 27 al frente y las otras tres junto al saco.', ecuacion: ['27 − 13 = ', F('14')] }],
      explica: ['13 kg se mide sin la de 27; 27 kg es la pesa sola; 40 kg es el más pesado que se mide.', '15 kg ya la necesita, pero no es el más liviano.'],
      respuesta: [{ negrita: 'E' }, ', ', F('14 kg')] }),
  ];
  pesasDos.ejemplos = EJEMPLOS_PES;
  juntar('pesas-en-dos-platillos', EJEMPLOS_PES, ['hasta|true|4']);

  // ====================================================================================================================
  // ---------- Idea 5: una pesada parte un montón ----------
  // Objeto de la primera pantalla: la balanza de la bodega con el arroz repartido en los dos platillos (rm-pesadas,
  // «balanza»). Cambia: dónde van las pesas de 2 y 6 kg. · Permanece: los 24 kg de arroz. · Progresa: los dos montones. ·
  // Se reserva: sacar una parte y quedarse con lo que queda (Predice). · Debe verse: una pesada parte el montón en dos
  // partes conocidas.
  // El motor de las pesadas (regla 1): una pesada toma un montón M y, con las pesas y otros montones de contrapeso en los
  // dos platillos (D = lo del lado de enfrente menos lo del lado de la parte), lo reparte entero (a = (M + D) ÷ 2) o saca
  // de él a = D. Juntar montones no cuenta. Se trabaja en octavos de kilo, con enteros.
  const ESC = 8;
  const PESADAS = new Map();
  function sumasDe(xs) { let s = new Set([0]); for (const x of xs) s = new Set([...s, ...[...s].map(y => y + x)]); return s; }
  function signos(vals) { let s = new Set([0]); for (const v of vals) { const n2 = new Set(); for (const x of s) { n2.add(x); n2.add(x + v); n2.add(x - v); } s = n2; } return s; }
  // Todas las cantidades que se obtienen, con el menor número de pesadas (hasta 3), y cómo. sinResto: el error de no
  // contar lo que queda en el saco sin pesar (RMP236).
  function analizar(N, pesas, sinResto) {
    const clave = `${N}|${pesas.join(',')}|${sinResto ? 1 : 0}`;
    if (PESADAS.has(clave)) return PESADAS.get(clave);
    const ps = pesas.map(p => p * ESC), arreglos = signos(ps);
    const ini = [[N * ESC, sinResto ? 0 : 1]];
    const k = new Map(), plan = new Map(), padre = new Map();
    const llave = st => st.map(x => x.join(':')).sort().join('|');
    const registra = (st, d) => { for (const t of sumasDe(st.filter(x => x[1]).map(x => x[0]))) if (t > 0 && !k.has(t)) { k.set(t, d); plan.set(t, st); } };
    registra(ini, 0);
    padre.set(llave(ini), null);
    let frente = [ini];
    for (let d = 1; d <= 3; d++) {
      const nuevo = [];
      for (const st of frente) {
        for (let i = 0; i < st.length; i++) {
          const [M] = st[i], otros = st.filter((_, j) => j !== i), cw = signos(otros.map(x => x[0]));
          const Ds = new Set();
          for (const a of arreglos) for (const b of cw) Ds.add(a + b);
          for (const D of Ds) {
            const opciones = [];
            if ((M + D) % 2 === 0 && (M + D) / 2 > 0 && (M + D) / 2 < M) opciones.push([[(M + D) / 2, 1], [M - (M + D) / 2, 1]]);
            if (D > 0 && D < M) opciones.push([[D, 1], [M - D, sinResto ? 0 : 1]]);
            for (const par of opciones) {
              const st2 = otros.concat(par), kk = llave(st2);
              if (padre.has(kk)) continue;
              padre.set(kk, st); nuevo.push(st2); registra(st2, d);
            }
          }
        }
      }
      frente = nuevo;
    }
    const r = { k, plan, padre, llave };
    PESADAS.set(clave, r);
    return r;
  }
  const minPesadas = (N, pesas, T, sinResto) => { const k = analizar(N, pesas, sinResto).k.get(Math.round(T * ESC)); return k === undefined ? null : k; };
  // Las pesadas de un plan, en palabras: qué montón se partió y en qué partes.
  function pasosPlan(N, pesas, T) {
    const A = analizar(N, pesas, false), fin = A.plan.get(Math.round(T * ESC)), cadena = [];
    let st = fin;
    while (st) { cadena.unshift(st); st = A.padre.get(A.llave(st)); }
    const out = [];
    for (let i = 1; i < cadena.length; i++) {
      const antes = cadena[i - 1].map(x => x[0]), despues = cadena[i].map(x => x[0]);
      const resta = despues.slice();
      const partido = antes.filter(x => { const j = resta.indexOf(x); if (j >= 0) { resta.splice(j, 1); return false; } return true; });
      out.push({ de: partido[0] / ESC, en: resta.map(x => x / ESC).sort((a, b) => a - b) });
    }
    return out;
  }
  const kgs = x => `${num(x)} kg`;
  const textoPlan = (N, pesas, T) => pasosPlan(N, pesas, T).map((p, i) => `Pesada ${i + 1}: ${kgs(p.de)} → ${p.en.map(kgs).join(' y ')}.`).join(' ');
  if (minPesadas(24, [2, 6], 9) !== 1 || minPesadas(40, [5], 35) !== 1 || minPesadas(24, [], 9) !== 3 || minPesadas(40, [3], 11) !== 3) throw new Error('motor de pesadas');
  // El juego: 24 kg repartidos en los dos platillos; cada pesa a la izquierda, afuera o a la derecha.
  const LADOS = [{ valor: 'fuera', texto: 'Afuera' }, { valor: 'izq', texto: 'Izquierda' }, { valor: 'der', texto: 'Derecha' }];
  const J5 = { M: 24, ps: [2, 6] };
  function repartoJ5(v) {
    const lug = { 2: v.q2, 6: v.q6 }, L = J5.ps.filter(p => lug[p] === 'izq').reduce((a, b) => a + b, 0), R = J5.ps.filter(p => lug[p] === 'der').reduce((a, b) => a + b, 0);
    const a = (J5.M + R - L) / 2;
    return { lug, L, R, a, b: J5.M - a };
  }
  const SOL_J5 = [];
  for (const x of ['fuera', 'izq', 'der']) for (const y of ['fuera', 'izq', 'der']) { const r = repartoJ5({ q2: x, q6: y }); if (r.a === 9 || r.b === 9) SOL_J5.push([x, y]); }
  if (SOL_J5.length !== 2 || SOL_J5.some(([x]) => x !== 'fuera')) throw new Error('juego de la idea 5: el montón de 9 kg sale con la pesa de 6 junto a él');
  const monton = (t, papel) => Object.assign({ tipo: 'monton', t }, papel ? { papel } : {});
  function dibujoJ5(v) {
    const r = repartoJ5(v);
    return fig({ escena: 'balanza', meta: 'M = 24 kg de arroz, en los dos platillos', balanzas: [{ izq: [monton(kgs(r.a))].concat(J5.ps.filter(p => r.lug[p] === 'izq').map(p => pesa(p))),
      der: [monton(kgs(r.b))].concat(J5.ps.filter(p => r.lug[p] === 'der').map(p => pesa(p))) }], afuera: J5.ps.filter(p => r.lug[p] === 'fuera').map(p => pesa(p)) });
  }
  const D5_LET = 'M: el montón que se reparte; p: las pesas de un lado; a: la parte que se busca.';
  // Una sola forma de la relación, la de la regla (ronda 1 del lector); «Sacar» ya no dice qué queda (era la Predice).
  const D5_REP = 'Repartir todo M en los dos platillos, con las pesas p junto a la parte a: a = (M − p) ÷ 2.';
  const D5_SAC = 'Sacar: se echa en un platillo hasta equilibrar las pesas del otro.';
  // La convención de San Marcos (propuesta §10.8), completa: con ella cada pregunta tiene una sola respuesta.
  const D5_JUN = 'Juntar montones no es una pesada; lo ya pesado puede servir de pesa, y las pesas van en cualquier platillo.';
  const CTX5 = ['azúcar', 'arroz', 'quinua', 'lentejas'];
  function casoSacar(r, tipo) {
    for (let i = 0; i < 400; i++) {
      let N, pesas, T;
      if (tipo === 'mitades') { N = r.elegir([16, 20, 24, 32, 36, 40, 48, 64]); pesas = []; T = N * r.elegir([1, 3, 5, 7]) / 8; if (!entero(T) || T === N / 2) continue; }
      else if (tipo === 'complemento') { N = r.ent(4, 12) * 5; pesas = [r.elegir([2, 3, 4, 5, 6])]; T = N - pesas[0] * r.elegir([1, 2, 3]); }
      else { N = r.ent(20, 60); const a = r.ent(1, 6), b = r.ent(a + 1, 8); pesas = [a, b]; T = r.ent(5, N - 5); }
      const k = minPesadas(N, pesas, T);
      if (!k || k > 3 || (tipo === 'conPesas' && k < 2) || usado('sacar-una-cantidad', `${N}|${pesas.join(',')}|${T}`)) continue;
      return { tipo, N, pesas, T, k, cosa: r.elegir(CTX5), sin: minPesadas(N, pesas, T, true) };
    }
    throw new Error('casoSacar');
  }
  const pesasTxt = ps => (ps.length === 0 ? 'sin ninguna pesa' : ps.length === 1 ? `una sola pesa de ${ps[0]} kg` : `una pesa de ${ps[0]} kg y otra de ${ps[1]} kg`);
  function enunSacar(k, cual) {
    return `${cual === 'resuelve' ? 'En una bodega hay' : 'Hay'} un saco de ${k.N} kg de ${k.cosa}, una balanza de dos platillos y ${pesasTxt(k.pesas)}. ¿Cuántas pesadas hacen falta, como mínimo, para obtener ${num(k.T)} kg?`;
  }
  function opcionesSacar(k) {
    const S = k.pesas.reduce((a, b) => a + b, 0);
    return opcionesNum(k.k, [
      S ? { id: 'deapesa', valor: Math.ceil(k.T / S), error: 'RMP235', siFuera: `Pesar con las pesas una y otra vez llega a ${num(k.T)} kg, pero no hace falta: repartir montones y mirar lo que queda ahorra pesadas.` } : null,
      entero(k.N / k.T) ? { id: 'cabe', valor: k.N / k.T, error: 'RMP246', siFuera: `Es cierto que ${num(k.T)} cabe ${num(k.N / k.T)} veces en ${k.N}, pero no hay que sacar todos esos montones: cada pesada parte uno en dos.` } : null,
      k.sin && k.sin !== k.k ? { id: 'sin', valor: k.sin, error: 'RMP236', siFuera: 'Así se cuenta si lo que queda en el saco no sirviera. Pero lo que queda también se sabe: es el total menos lo que se sacó.' } : null,
      { id: 'mas', valor: k.k + 1, error: 'RMP239', siFuera: `Con ${k.k + 1} pesadas se logra, pero una sobra: lo que queda después de la última ya se conoce, no hace falta pesarlo.` },
      k.k > 1 ? { id: 'menos', valor: k.k - 1, error: 'RMP245', siFuera: `Con ${k.k - 1} ${k.k - 1 === 1 ? 'pesada' : 'pesadas'} no alcanza: cada pesada solo parte un montón en dos, y ${num(k.T)} kg todavía no aparece.` } : null,
    ]);
  }
  const figSacar = k => fig({ escena: 'balanza', balanzas: [{ izq: [], der: k.pesas.map(p => pesa(p)), estado: k.pesas.length ? 'der' : 'igual' }], afuera: [saco(`${k.N} kg`)], rotAfuera: 'Saco' });
  function solSacar(k) {
    return { texto: textoPlan(k.N, k.pesas, k.T), ecuacion: [F(`${k.k} ${k.k === 1 ? 'pesada' : 'pesadas'}`)] };
  }
  const sacarUna = {
    id: 'sacar-una-cantidad',
    titulo: 'Una pesada parte un montón',
    pregunta: '¿Cómo se saca una cantidad con pocas pesadas?',
    temas: ['Pesadas para sacar una cantidad'],
    pieza: PZ,
    aprendizaje: 'Una pesada parte un montón en dos partes conocidas; lo que queda también cuenta, y lo ya pesado sirve de pesa.',
    actividad: 'Repartir 24 kg de arroz en la balanza, moviendo dos pesas.',
    // Lee: la bodega, las letras, qué es una pesada y qué mirar. No dice que lo que queda ya es una cantidad (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El arroz de la bodega', texto: 'En una bodega, el arroz llega en sacos y se vende por kilos. Con una balanza de dos platillos se puede repartir el arroz de un saco entre los dos platillos, echando de a poco, hasta que quede pareja.',
          pieza: PZ, dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [monton('12 kg')], der: [monton('12 kg')] }] }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', MM, ' es el montón que se reparte, ', PP, ' lo que pesan las pesas que van de un lado y ', AA, ' la parte del montón que se busca.'] },
        { titulo: 'Una pesada', texto: 'Cada vez que se usa la balanza hasta dejarla pareja es una pesada. Juntar dos montones en una bolsa no es una pesada, y un montón ya pesado puede usarse como pesa.' },
        { titulo: 'Qué mirar al jugar', texto: 'Pon cada pesa a la izquierda, afuera o a la derecha. Mira cuánto arroz queda en cada platillo con la balanza pareja.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Los 24 kg de arroz se reparten en los dos platillos hasta dejar la balanza pareja. Hay pesas p de 2 kg y 6 kg.',
      mision: {
        texto: 'En una sola pesada, deja un montón de 9 kg.',
        logrado: v => { const r = repartoJ5(v); return r.a === 9 || r.b === 9; },
        bien: ['Listo: con la pesa de 6 kg al lado, quedan 9 y 15 kg.'],
      },
      voz: 'Una pesa al lado de un montón lo achica.',
      leyenda: [
        { s: MM, t: 'el arroz que se reparte' },
        { s: PP, t: 'las pesas que van de un lado' },
        { s: AA, t: 'el montón que se busca' },
      ],
      controles: [{ id: 'q2', etiqueta: 'Pesa de 2 kg', opciones: LADOS }, { id: 'q6', etiqueta: 'Pesa de 6 kg', opciones: LADOS }],
      dibujo: v => dibujoJ5(v),
      lectura: v => {
        const r = repartoJ5(v), iz = r.L ? `${num(r.a)} + ${r.L}` : num(r.a), de = r.R ? `${num(r.b)} + ${r.R}` : num(r.b);
        return [`Izquierda: ${iz}; derecha: ${de}; `, AA, ` = ${num(Math.min(r.a, r.b))} kg`];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una bodeguera tiene un saco de 40 kg de azúcar, una balanza de dos platillos y una sola pesa de 5 kg. Le piden 35 kg. ¿Cuántas pesadas necesita, como mínimo?',
      datos: [D5_SAC, D5_JUN],
      voz: 'Piensa en lo que queda en el saco.',
      opciones: [
        { id: 'c', texto: '1 pesada', correcta: true },
        { id: 'resto', texto: '2 pesadas', error: 'RMP239', siFuera: 'Sacar 5 kg con la pesa está bien pensado. Pero no hace falta pesar lo que queda en el saco: ya se sabe cuánto es.' },
        { id: 'arma', texto: '3 pesadas', error: 'RMP236', siFuera: 'Usar lo ya pesado como pesa es buena idea: 5, después 10 y después 20 suman 35. Pero basta sacar 5 kg: en el saco quedan 35.' },
        { id: 'deapesa', texto: '7 pesadas', error: 'RMP235', siFuera: 'Pesar de 5 en 5 sí llega a 35 kg, pero son muchas pesadas: lo que queda en el saco también es una cantidad conocida.' },
      ],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [], der: [pesa(5)], estado: 'der' }], afuera: [saco('40 kg')], rotAfuera: 'Saco' }),
      revelar: fig({ escena: 'balanza', balanzas: [{ izq: [monton('5 kg')], der: [pesa(5)] }], afuera: [saco('35 kg', 'seguro')], rotAfuera: 'Queda' }),
      coincide: 'Coincide: se sacan 5 kg frente a la pesa, y en el saco quedan los 35 kg.',
      noCoincide: 'Revisemos qué queda en el saco después de sacar 5 kg.',
    },
    mira: {
      haz: ['Mira lo que quedó en el saco', 'Cuenta las pesadas'],
      pieza: PZ,
      datos: { escena: 'balanza', balanzas: [{ izq: [[], [monton('5 kg')]], der: [pesa(5)], estado: ['der', 'igual'] }], afuera: [[saco('40 kg')], [saco('35 kg', 'seguro')]], rotAfuera: 'Saco' },
      voz: 'Mira también lo que queda.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La pesa de 5 kg va en un platillo. En el otro se echa azúcar del saco hasta que la balanza quede pareja.' },
        { estado: { corte: 1 }, texto: 'En el platillo hay 5 kg. Lo que queda en el saco también se sabe: es lo pedido.', ecuacion: ['40 − 5 = ', F('35'), ' kg'] },
        { estado: { corte: 1 }, texto: 'Una sola pesada. Pesar los 35 kg de 5 en 5 pedía 7 pesadas: mirar lo que queda las ahorra.' },
      ],
    },
    regla: {
      texto: 'Una pesada parte un montón M en dos partes conocidas. Si se reparte todo entre los dos platillos, sin pesas salen mitades; con pesas p junto a una parte a, esa parte es (M − p) ÷ 2. Si se saca lo que equilibra las pesas, lo que queda es M − p. Lo ya pesado sirve de pesa.',
      ecuacion: [AA, ' = (24 − 6) ÷ 2 = ', F('9'), ' kg'],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [monton('9 kg', 'seguro'), pesa(6)], der: [monton('15 kg')], rotIzq: '9 + 6 = 15', rotDer: '15 kg' }] }),
      condicion: 'cada pesada termina con la balanza pareja, y juntar montones no cuenta como pesada.',
      voz: 'Cada pesada deja dos montones conocidos.',
    },
    // En el mundo (docs/teoria.md, 4k). Britannica («Indus civilization: Craft, technology, and artifacts») y Harappa.com
    // («Cubical weights»): el primer estudio de las pesas cúbicas de chert del Indo halló en las menores la serie 1, 2, 4,
    // 8, 16, 32, 64; un estudio posterior (con pesas de Lothal) propone otro orden, por eso el texto dice «según el
    // estudio clásico». La regla de la idea dice cómo una balanza
    // sola parte un montón en mitades. Se dice con cautela (no se afirma cómo las fabricaron). Sin la Predice (40, 5, 35).
    mundo: {
      hecho: 'Las pesas del valle del Indo se duplicaban',
      parrafos: [
        'Hace unos 4500 años, en ciudades del valle del Indo como Harappa, los comerciantes usaban pesas de piedra en forma de cubo. Según el estudio clásico de esas pesas, las más chicas seguían una serie que se duplica: si la menor vale 1, las otras valen 2, 4, 8, 16, 32 y 64.',
        'Con una balanza de dos platillos, una serie así se puede armar sin medir nada más. Si se reparte un montón hasta dejar la balanza pareja, cada parte pesa la mitad, y de una pesa grande se van sacando sus mitades, una pesada cada vez.',
      ],
      pregunta: {
        texto: 'Con un montón de arcilla de 64 unidades y una balanza sin pesas, ¿cuántas pesadas hacen falta, como mínimo, para tener un trozo de 16 unidades?',
        opciones: [
          { id: 'c', texto: '2 pesadas', correcta: true },
          { id: 'cabe', texto: '4 pesadas', error: 'RMP246', siFuera: 'Es cierto que 16 cabe 4 veces en 64, pero no hace falta sacar cada trozo: cada pesada parte un montón por la mitad.' },
          { id: 'unidad', texto: '16 pesadas', error: 'RMP204', siFuera: 'El trozo pesa 16 unidades, bien, pero eso es su peso, no las pesadas: con mitades se llega mucho antes.' },
        ],
        porque: 'Cada pesada parte en mitades: de 64 salen dos de 32, y de un 32 salen dos de 16. Son dos pesadas.',
      },
      fuente: 'Britannica, «Indus civilization»: el primer estudio de las pesas cúbicas halló la serie 1, 2, 4, 8, 16, 32, 64.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['mitades', 'complemento', 'conPesas'][s % 3], k = casoSacar(r, tipo);
        return {
          enunciado: enunSacar(k, 'resuelve'), datos: [D5_REP, D5_SAC, D5_JUN], dibujo: figSacar(k),
          pasos: [
            { tipo: 'pide', texto: `Piden el menor número de pesadas para tener ${num(k.T)} kg.` },
            { tipo: 'datos', texto: `Saco de ${k.N} kg y ${pesasTxt(k.pesas)}.` },
            { tipo: 'regla', texto: 'Cada pesada parte un montón en dos partes conocidas: repartiendo todo (con o sin pesas) o sacando lo que equilibra las pesas.' },
            { tipo: 'cuentas', texto: textoPlan(k.N, k.pesas, k.T), ecuacion: [F(`${k.k} ${k.k === 1 ? 'pesada' : 'pesadas'}`)] },
            { tipo: 'sentido', texto: k.k === 1 ? 'Con una sola pesada ya aparece la cantidad: no se puede con menos.' : `Con ${k.k - 1} ${k.k - 1 === 1 ? 'pesada' : 'pesadas'}, ningún montón ni suma de montones da ${num(k.T)} kg: hacen falta ${k.k}.` },
          ],
          respuesta: [F(`${k.k} ${k.k === 1 ? 'pesada' : 'pesadas'}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 mitades, sin pesas · 1 lo que queda, con una pesa · 2 con dos pesas.
    ahoraTu: {
      pieza: PZ,
      voz: 'Reparte, saca y mira lo que queda.',
      generar(s) {
        const r = azar(s), tipo = ['mitades', 'complemento', 'conPesas'][s % 3];
        const { c: k, ops } = conOpciones(() => casoSacar(r, tipo), opcionesSacar);
        return { pregunta: enunSacar(k, 'ahora'), datos: [D5_REP, D5_SAC, D5_JUN], dibujo: figSacar(k), opciones: ops, solucion: solSacar(k) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Una pesada parte un montón» ----------
  // Comprobados al cargar con el motor y aparte en scratchpad e12/rm/pesadas.py (otro programa): 1 → 1 · 2 → 1 · 3 → 1 ·
  // 4 → 14 · 5 → 13 · 6 → 2 · 7 → 2 · 8 → 1 · 9 → 2 · 10 → 2 · 11 → 2 (A) · 12 → 3 (C) · 13 → 2 (D) · 14 → 2 (A) · 15 → 3 (B).
  [[30, [], 15, 1], [20, [3], 3, 1], [25, [4], 21, 1], [32, [], 8, 2], [32, [], 24, 2], [40, [6], 17, 1], [45, [5], 15, 2], [36, [], 27, 2],
    [48, [], 12, 2], [40, [3], 11, 3], [60, [], 15, 2], [50, [2, 5], 18, 2], [24, [], 9, 3]].forEach(([N, ps, T, k]) => { if (minPesadas(N, ps, T) !== k) throw new Error(`ejemplos de la idea 5: ${N} ${T}`); });
  if ((30 - 2) / 2 !== 14 || (22 + 4) / 2 !== 13) throw new Error('ejemplos de la idea 5');
  const balS = (N, ps) => fig({ escena: 'balanza', balanzas: [{ izq: [], der: ps.map(p => pesa(p)), estado: ps.length ? 'der' : 'igual' }], afuera: [saco(`${N} kg`)], rotAfuera: 'Saco' });
  const DS = [D5_REP, D5_SAC, D5_JUN];
  const EJEMPLOS_SAC = [
    ejemplo({ nivel: 1, titulo: 'La mitad de un saco', caso: '30||15',
      enunciado: 'Hay un saco de 30 kg de arroz y una balanza de dos platillos, sin pesas. ¿Cuántas pesadas hacen falta para obtener 15 kg?',
      datos: DS, figura: balS(30, []),
      solucion: [{ texto: 'Se reparten los 30 kg en los dos platillos hasta que la balanza quede pareja: cada montón tiene la mitad.', ecuacion: ['30 ÷ 2 = 15  →  ', F('1'), ' pesada'] }],
      respuesta: [F('1 pesada')] }),
    ejemplo({ nivel: 1, titulo: 'Sacar con la pesa', caso: '20|3|3',
      enunciado: 'Hay un saco de 20 kg de azúcar, una balanza y una pesa de 3 kg. ¿Cuántas pesadas hacen falta para obtener 3 kg?',
      datos: DS, figura: balS(20, [3]),
      solucion: [{ texto: 'Se echa azúcar en un platillo hasta equilibrar la pesa: ahí hay 3 kg.', ecuacion: [F('1'), ' pesada'] }],
      respuesta: [F('1 pesada')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que queda en el saco', caso: '25|4|21',
      enunciado: 'Hay un saco de 25 kg de quinua, una balanza y una pesa de 4 kg. ¿Cuántas pesadas hacen falta para obtener 21 kg?',
      datos: DS, figura: balS(25, [4]),
      solucion: [{ texto: 'Se sacan 4 kg frente a la pesa, y lo que queda en el saco es lo pedido.', ecuacion: ['25 − 4 = 21  →  ', F('1'), ' pesada'] }],
      respuesta: [F('1 pesada')] }),
    ejemplo({ nivel: 1, titulo: 'La parte con la pesa', caso: 'parte|30|2',
      enunciado: 'Un saco de 30 kg de arroz se reparte entero en los dos platillos, con una pesa de 2 kg en el izquierdo, hasta que la balanza queda pareja. ¿Cuánto arroz queda en el izquierdo?',
      datos: [D5_LET, D5_REP], figura: fig({ escena: 'balanza', balanzas: [{ izq: [monton('?'), pesa(2)], der: [monton('?')] }] }),
      solucion: [{ texto: 'La parte con la pesa más la pesa pesa lo mismo que la otra parte.', ecuacion: [AA, ' = (30 − 2) ÷ 2 = ', F('14'), ' kg'] }],
      respuesta: [AA, ' = ', F('14 kg')] }),
    ejemplo({ nivel: 1, titulo: 'La parte sin la pesa', caso: 'parte|22|4',
      enunciado: 'Un saco de 22 kg de azúcar se reparte entero en los dos platillos, con una pesa de 4 kg en el derecho, hasta que la balanza queda pareja. ¿Cuánto azúcar queda en el izquierdo?',
      datos: [D5_LET, D5_REP], figura: fig({ escena: 'balanza', balanzas: [{ izq: [monton('?')], der: [monton('?'), pesa(4)] }] }),
      solucion: [{ texto: 'El montón derecho más la pesa pesa lo que el izquierdo: el izquierdo es el más grande.', ecuacion: ['(22 + 4) ÷ 2 = ', F('13'), ' kg'] }],
      respuesta: [F('13 kg')] }),
    ejemplo({ nivel: 2, titulo: 'Un cuarto del saco', caso: '32||8',
      enunciado: 'Hay un saco de 32 kg de lentejas y una balanza, sin pesas. ¿Cuántas pesadas hacen falta para obtener 8 kg?',
      datos: DS, figura: balS(32, []),
      solucion: [{ texto: 'Pesada 1: los 32 kg en mitades, 16 y 16.', ecuacion: ['32 ÷ 2 = 16'] },
        { texto: 'Pesada 2: uno de los montones de 16 kg en mitades.', ecuacion: ['16 ÷ 2 = 8  →  ', F('2'), ' pesadas'] }],
      respuesta: [F('2 pesadas')] }),
    ejemplo({ nivel: 2, titulo: 'Tres cuartos del saco', caso: '32||24',
      enunciado: 'Hay un saco de 32 kg de arroz y una balanza, sin pesas. ¿Cuántas pesadas hacen falta para obtener 24 kg?',
      datos: DS, figura: balS(32, []),
      solucion: [{ texto: 'Dos pesadas, como para sacar 8 kg: quedan montones de 8, 8 y 16 kg.', ecuacion: ['32 → 16 y 16;  16 → 8 y 8'] },
        { texto: 'Juntar no es pesada: 16 y 8 hacen lo pedido.', ecuacion: ['16 + 8 = 24  →  ', F('2'), ' pesadas'] }],
      respuesta: [F('2 pesadas')] }),
    ejemplo({ nivel: 2, titulo: 'Una pesa junto al montón', caso: '40|6|17',
      enunciado: 'Hay un saco de 40 kg de azúcar, una balanza y una pesa de 6 kg. ¿Cuántas pesadas hacen falta para obtener 17 kg?',
      datos: DS, figura: balS(40, [6]),
      solucion: [{ texto: 'Se reparten los 40 kg con la pesa junto a uno de los montones.', ecuacion: [AA, ' = (40 − 6) ÷ 2 = 17'] },
        { texto: 'Ese montón tiene lo pedido; el otro tiene 23 kg, y 17 + 6 = 23 deja la balanza pareja.', ecuacion: [F('1'), ' pesada'] }],
      respuesta: [F('1 pesada')] }),
    ejemplo({ nivel: 2, titulo: 'Repartir y después sacar', caso: '45|5|15',
      enunciado: 'Hay un saco de 45 kg de arroz, una balanza y una pesa de 5 kg. ¿Cuántas pesadas hacen falta para obtener 15 kg?',
      datos: DS, figura: balS(45, [5]),
      solucion: [{ texto: 'Pesada 1: los 45 kg repartidos con la pesa junto a un montón: (45 − 5) ÷ 2 = 20 y 25 kg.', ecuacion: ['20 + 5 = 25'] },
        { texto: 'Pesada 2: del montón de 20 kg se sacan 5 frente a la pesa; quedan 15.', ecuacion: ['20 − 5 = 15  →  ', F('2'), ' pesadas'] }],
      respuesta: [F('2 pesadas')] }),
    ejemplo({ nivel: 2, titulo: 'Mitad más un cuarto', caso: '36||27',
      enunciado: 'Hay un saco de 36 kg de quinua y una balanza, sin pesas. ¿Cuántas pesadas hacen falta para obtener 27 kg?',
      datos: DS, figura: balS(36, []),
      solucion: [{ texto: 'Pesada 1: 36 en mitades, 18 y 18. Pesada 2: un 18 en mitades, 9 y 9.', ecuacion: ['36 → 18 y 18;  18 → 9 y 9'] },
        { texto: 'Juntar 18 y 9 no es pesada.', ecuacion: ['18 + 9 = 27  →  ', F('2'), ' pesadas'] }],
      respuesta: [F('2 pesadas')] }),
    ejemplo({ nivel: 3, titulo: '12 kg de 48 kg', caso: '48||12', letra: 'A',
      enunciado: 'En un almacén hay un saco de 48 kg de azúcar y una balanza de dos platillos, sin pesas. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 12 kg?',
      alternativas: ['2', '4', '1', '3'], correcta: '2',
      datos: DS, figura: balS(48, []),
      solucion: [{ texto: 'Pesada 1: 48 en mitades, 24 y 24.', ecuacion: ['48 ÷ 2 = 24'] },
        { texto: 'Pesada 2: un 24 en mitades.', ecuacion: ['24 ÷ 2 = 12  →  ', F('2'), ' pesadas'] }],
      explica: ['4 cuenta cuántas veces cabe 12 en 48; 1 cree que una pesada da cualquier parte, pero sin pesas solo da mitades (24).', '3 pesa también la mitad que sobra, que ya se conoce.'],
      respuesta: [{ negrita: 'A' }, ', ', F('2 pesadas')] }),
    ejemplo({ nivel: 3, titulo: 'Con una pesa de 3 kg', caso: '40|3|11', letra: 'C',
      enunciado: 'Hay un saco de 40 kg de arroz, una balanza de dos platillos y una sola pesa de 3 kg. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 11 kg?',
      alternativas: ['4', '1', '3'], correcta: '3',
      datos: DS, figura: balS(40, [3]),
      solucion: [{ texto: 'Pesada 1: se sacan 3 kg con la pesa. Pesada 2: con la pesa y ese montón juntos de contrapeso (6 kg) se sacan 6 kg.', ecuacion: ['3 + 3 = 6'] },
        { texto: 'Pesada 3: los 31 kg que quedan se reparten con la pesa y el montón de 6 kg junto a un lado: (31 − 9) ÷ 2 = 11.', ecuacion: ['11 + 9 = 20  →  ', F('3'), ' pesadas'] }],
      explica: ['4 pesa de 3 en 3 (3, 6, 9 y 12 pasan de 11); 1 cree que una pesada basta, pero una sola da 3 kg y 37 kg, o dos montones que no son kilos enteros.'],
      respuesta: [{ negrita: 'C' }, ', ', F('3 pesadas')] }),
    ejemplo({ nivel: 3, titulo: '15 kg de 60 kg', caso: '60||15', letra: 'D',
      enunciado: 'Hay un saco de 60 kg de lentejas y una balanza de dos platillos, sin pesas. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 15 kg?',
      alternativas: ['4', '3', '1', '2'], correcta: '2',
      datos: DS, figura: balS(60, []),
      solucion: [{ texto: 'Pesada 1: 60 en mitades, 30 y 30. Pesada 2: un 30 en mitades, 15 y 15.', ecuacion: ['60 → 30 y 30;  30 → 15 y 15  →  ', F('2'), ' pesadas'] }],
      explica: ['4 cuenta cuántas veces cabe 15 en 60; 3 pesa también un montón que ya se conoce.', '1 da solo mitades de 30 kg.'],
      respuesta: [{ negrita: 'D' }, ', ', F('2 pesadas')] }),
    ejemplo({ nivel: 3, titulo: 'Con pesas de 2 y 5', caso: '50|2,5|18', letra: 'A',
      enunciado: 'Hay un saco de 50 kg de azúcar, una balanza y dos pesas, una de 2 kg y otra de 5 kg. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 18 kg?',
      alternativas: ['2', '3', '4', '1'], correcta: '2',
      datos: DS, figura: balS(50, [2, 5]),
      solucion: [{ texto: 'Pesada 1: las dos pesas en un platillo y se sacan 7 kg; quedan 43.', ecuacion: ['2 + 5 = 7'] },
        { texto: 'Pesada 2: los 43 kg se reparten con el montón de 7 kg junto a un lado: (43 − 7) ÷ 2 = 18.', ecuacion: ['18 + 7 = 25  →  ', F('2'), ' pesadas'] }],
      explica: ['3 saca 7 kg tres veces (18 ÷ 7, redondeado hacia arriba); 4 usa solo la de 5 kg (18 ÷ 5, hacia arriba).', '1 cree que basta una pesada, pero una sola da montones como 24 kg, 7 kg o 43 kg, y ninguno es 18.'],
      respuesta: [{ negrita: 'A' }, ', ', F('2 pesadas')] }),
    ejemplo({ nivel: 3, titulo: '9 kg de 24 kg', caso: '24||9', letra: 'B',
      enunciado: 'Hay un saco de 24 kg de arroz y una balanza de dos platillos, sin pesas. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 9 kg?',
      alternativas: ['4', '3', '2'], correcta: '3',
      datos: DS, figura: balS(24, []),
      solucion: [{ texto: 'Sin pesas, cada pesada da mitades: 24 → 12 y 12; 12 → 6 y 6; 6 → 3 y 3.', ecuacion: ['24 → 12 → 6 → 3'] },
        { texto: 'Juntar 6 y 3 no es pesada.', ecuacion: ['6 + 3 = 9  →  ', F('3'), ' pesadas'] }],
      explica: ['4 cuenta también juntar los montones como una pesada; 2 llega solo a montones de 12 y 6, que no suman 9.'],
      respuesta: [{ negrita: 'B' }, ', ', F('3 pesadas')] }),
  ];
  sacarUna.ejemplos = EJEMPLOS_SAC;
  juntar('sacar-una-cantidad', EJEMPLOS_SAC, ['24|2,6|9', '40|5|35']);

  // ====================================================================================================================
  // ---------- Idea 6: cada pesada deja un tercio ----------
  // Objeto de la primera pantalla: la balanza con canicas en los platillos y las que quedan afuera (rm-pesadas,
  // «balanza»). Cambia: cuántas canicas van a cada platillo. · Permanece: 9 canicas, una más pesada. · Progresa: las
  // sospechosas en el peor caso. · Se reserva: 10 canicas (Predice). · Debe verse: repartir en tercios deja lo menos.
  const pesadas3 = n => { let k = 0, m = 1; while (m < n) { m *= 3; k++; } return k; };
  const J6 = { N: 9 };
  const peorJ6 = g => Math.max(g, J6.N - 2 * g);
  const SOL_J6 = [1, 2, 3, 4].filter(g => peorJ6(g) <= 3);
  if (SOL_J6.length !== 1 || SOL_J6[0] !== 3) throw new Error('juego de la idea 6: un solo reparto que deja 3');
  const can = (n, papel) => Object.assign({ tipo: 'canica', n }, papel ? { papel } : {});
  function dibujoJ6(v) {
    const a = J6.N - 2 * v.g;
    return fig({ escena: 'balanza', meta: 'N = 9 canicas; una pesa más', balanzas: [{ izq: [can(v.g)], der: [can(v.g)], estado: 'duda' }], afuera: a ? [can(a)] : [] });
  }
  const D6_LET = 'N: canicas; k: pesadas.';
  const D6_RES = 'Una pesada tiene tres resultados: baja la izquierda, baja la derecha o queda pareja.';
  const D6_UNA = 'Se sabe que la canica distinta pesa más; las demás pesan igual.';
  function casoCanicas(r, tipo) {
    for (let i = 0; i < 400; i++) {
      if (tipo === 'pesadas') { const N = r.ent(4, 200); if (usado('minimo-de-pesadas', `pes|${N}`)) continue; return { tipo, N, bien: pesadas3(N) }; }
      if (tipo === 'maximo') { const k = r.ent(2, 5); if (usado('minimo-de-pesadas', `max|${k}`)) continue; return { tipo, k, bien: 3 ** k }; }
      const N = r.ent(10, 100); if (N % 3 === 0 || usado('minimo-de-pesadas', `rep|${N}`)) continue; return { tipo, N, bien: Math.ceil(N / 3) };
    }
    throw new Error('casoCanicas');
  }
  const pre6 = cual => (cual === 'resuelve' ? 'En una caja de bolitas de vidrio para un juego, ' : '');
  function enunCanicas(k, cual) {
    if (k.tipo === 'pesadas') return `${pre6(cual)}${cual === 'resuelve' ? 'h' : 'H'}ay ${k.N} canicas iguales a la vista, y una pesa más que las otras. Con una balanza de dos platillos, ¿cuántas pesadas aseguran encontrarla?`;
    if (k.tipo === 'maximo') return `${pre6(cual)}${cual === 'resuelve' ? 'u' : 'U'}na canica pesa más que las demás, todas iguales a la vista. Con ${k.k} pesadas en una balanza de dos platillos, ¿entre cuántas canicas, como máximo, se asegura encontrarla?`;
    return `${pre6(cual)}${cual === 'resuelve' ? 'e' : 'E'}ntre ${k.N} canicas, una pesa más. En la primera pesada se reparten lo mejor posible. ¿Cuántas sospechosas pueden quedar, como mucho, después de esa pesada?`;
  }
  function opcionesCanicas(k) {
    if (k.tipo === 'pesadas') return opcionesNum(k.bien, [
      { id: 'menos', valor: k.bien - 1, error: 'RMP237', siFuera: `Repartir en tercios está bien, pero ${k.bien - 1} ${k.bien - 1 === 1 ? 'pesada revisa' : 'pesadas revisan'} a lo más ${3 ** (k.bien - 1)} canicas, menos que ${k.N}.` },
      { id: 'mitades', valor: Math.ceil(Math.log2(k.N) - 1e-9), error: 'RMP238', siFuera: 'Partir en mitades funciona, pero desperdicia el resultado «parejo»: con tercios, cada pesada descarta más.' },
      { id: 'mas', valor: k.bien + 1, error: 'RMP240', siFuera: `Con ${k.bien + 1} pesadas se encuentra, pero sobra una: ${k.bien} ya revisan hasta ${3 ** k.bien} canicas.` },
    ]);
    if (k.tipo === 'maximo') return opcionesNum(k.bien, [
      { id: 'dos', valor: 2 ** k.k, error: 'RMP238', siFuera: 'Así se cuenta con dos resultados por pesada. La balanza tiene tres: baja un lado, baja el otro o queda pareja.' },
      { id: 'suma', valor: 3 * k.k, error: 'RMP247', siFuera: `Es cierto que cada pesada reparte en 3, pero los grupos se reparten otra vez: se multiplica por 3 en cada pesada, no se suma.` },
      { id: 'sig', valor: 3 ** (k.k + 1), error: 'RMP240', siFuera: `${3 ** (k.k + 1)} canicas piden una pesada más: con ${k.k} se llega a ${3 ** k.k}.` },
    ]);
    return opcionesNum(k.bien, [
      { id: 'mitad', valor: Math.floor(k.N / 2), error: 'RMP238', siFuera: 'Así se reparte en mitades, sin dejar canicas afuera. Con tres grupos parejos, cualquier resultado deja menos.' },
      { id: 'abajo', valor: Math.floor(k.N / 3), error: 'RMP249', siFuera: `Repartir en tercios está bien, pero ${k.N} no se divide justo entre 3: algún grupo lleva una canica más, y puede quedar ese.` },
      { id: 'afuera', valor: k.N - 2 * Math.floor(k.N / 3) + (k.N % 3 === 1 ? 2 : 0), error: 'RMP249', siFuera: 'Ese grupo queda afuera con un reparto disparejo. Con grupos lo más parejos posible, el mayor queda más chico.' },
    ]);
  }
  function figCanicas(k) {
    if (k.tipo === 'maximo') return null;
    return fig({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: 'duda' }], afuera: [can(k.N)], rotAfuera: 'Canicas' });
  }
  function solCanicas(k) {
    if (k.tipo === 'pesadas') return { texto: `${k.bien - 1} ${k.bien - 1 === 1 ? 'pesada revisa' : 'pesadas revisan'} hasta ${3 ** (k.bien - 1)}; ${k.bien}, hasta ${3 ** k.bien}.`, ecuacion: [`${3 ** (k.bien - 1)} < ${k.N} ≤ ${3 ** k.bien}  →  `, K, ' = ', F(k.bien)] };
    if (k.tipo === 'maximo') return { texto: 'Cada pesada deja un tercio: se multiplica por 3 en cada una.', ecuacion: [{ sup: ['3', String(k.k)] }, ' = ', F(k.bien)] };
    const g = Math.ceil(k.N / 3);
    return { texto: `Grupos lo más parejos posible: el mayor tiene ${g}, y ese puede ser el que queda.`, ecuacion: [`${k.N} ÷ 3 ≈ ${f2(k.N / 3)}  →  `, F(g)] };
  }
  const minimoPes = {
    id: 'minimo-de-pesadas',
    titulo: 'Cada pesada deja un tercio',
    pregunta: '¿Cuántas pesadas hallan la canica distinta?',
    temas: ['Número mínimo de pesadas'],
    pieza: PZ,
    aprendizaje: 'Una pesada tiene tres resultados; repartiendo en tercios, k pesadas revisan hasta 3 a la k canicas.',
    actividad: 'Repartir 9 canicas en la balanza y ver cuántas quedan sin descartar.',
    // Lee: la canica distinta, los tres resultados, las letras y qué mirar. No dice cuántas pesadas piden 28 (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una canica distinta', texto: 'En una bolsa hay 9 canicas que se ven iguales, pero una, hecha de otro vidrio, pesa un poco más. Solo hay una balanza de dos platillos, sin pesas, para encontrarla.',
          pieza: PZ, dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: 'duda' }], afuera: [can(9)], rotAfuera: 'Canicas' }) },
        { titulo: 'Tres resultados', texto: 'Al comparar dos grupos de canicas puede bajar el platillo izquierdo, bajar el derecho o quedar pareja. Cada resultado dice dónde puede estar la canica distinta.' },
        { titulo: 'Las letras', texto: ['En esta idea, ', NN, ' es cuántas canicas hay y ', K, ' cuántas pesadas se hacen. Una canica es sospechosa mientras todavía pueda ser la distinta.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántas canicas van a cada platillo. Mira cuántas sospechosas quedan con cada resultado y piensa en el peor caso.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Entre 9 canicas, una pesa más. Pon el mismo número en cada platillo; las demás quedan afuera.',
      mision: {
        texto: 'Reparte para que, pase lo que pase, queden 3 sospechosas o menos.',
        logrado: v => peorJ6(v.g) <= 3,
        bien: ['Tres, tres y tres: cualquier resultado deja solo 3 sospechosas.'],
      },
      voz: 'Piensa en el peor resultado.',
      leyenda: [
        { s: NN, t: 'las canicas que hay' },
        { s: 'Afuera', t: 'las que no se pesan' },
        { s: 'sospechosa', t: 'la que aún puede ser la distinta' },
      ],
      controles: [{ id: 'g', etiqueta: 'Canicas en cada platillo', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: v => dibujoJ6(v),
      lectura: v => [`Si baja un platillo: ${pl(v.g, 'sospechosa', 'sospechosas')}. Si queda pareja: ${J6.N - 2 * v.g}.`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Entre 28 canicas iguales a la vista, una pesa más que las otras. Con una balanza de dos platillos, ¿cuántas pesadas aseguran encontrarla?',
      datos: [D6_UNA],
      voz: 'Piensa en el peor caso de cada pesada.',
      opciones: [
        { id: 'menos', texto: '3 pesadas', error: 'RMP237', siFuera: 'Con 27 canicas sí bastarían 3, bien pensado. Pero con 28, la primera pesada puede dejar 10 sospechosas, y 10 no se resuelven en dos.' },
        { id: 'c', texto: '4 pesadas', correcta: true },
        { id: 'mitades', texto: '5 pesadas', error: 'RMP238', siFuera: 'Partir en mitades funciona, pero desperdicia el resultado «parejo»: con tres grupos alcanza con menos.' },
      ],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: 'duda' }], afuera: [can(28)], rotAfuera: 'Canicas' }),
      revelar: fig({ escena: 'balanza', balanzas: [{ izq: [can(9)], der: [can(9)], estado: 'duda' }], afuera: [can(10)], nota: [{ t: '4 pesadas: 28 → 10 → 4 → 2 → 1', papel: 'seguro' }] }),
      coincide: 'Coincide: 9 contra 9 puede dejar 10; después quedan 4, después 2, y 2 se resuelven en la última.',
      noCoincide: 'Revisemos el peor caso de cada pesada, empezando por 9 contra 9.',
    },
    mira: {
      haz: ['Pesa 3 contra 3', 'Pesa 1 contra 1', 'Pesa las dos que quedan'],
      pieza: PZ,
      datos: { escena: 'balanza', balanzas: [{ izq: [[can(9)], [can(3)], [can(1)], [can(1)]], der: [[can(9)], [can(3)], [can(1)], [can(1)]], estado: 'duda' }], afuera: [[can(10)], [can(4)], [can(2)], []], notas: 1,
        nota: [{ t: '4 pesadas', papel: 'seguro', desde: 3 }] },
      voz: 'Mira siempre el peor resultado.',
      pasos: [
        { estado: { corte: 0 }, texto: '9 contra 9 y 10 afuera. Lo peor es que quede pareja: quedan 10 sospechosas.', ecuacion: ['28  →  10'] },
        { estado: { corte: 1 }, texto: 'Con 10: 3 contra 3 y 4 afuera. Lo peor es que quede pareja otra vez: quedan 4.', ecuacion: ['10  →  4'] },
        { estado: { corte: 2 }, texto: 'Con 4: 1 contra 1 y 2 afuera. Lo peor deja 2 sospechosas.', ecuacion: ['4  →  2'] },
        { estado: { corte: 3 }, texto: 'Con 2: 1 contra 1, y la que baja es la distinta. Son 4 pesadas; con 3 solo se revisan 27 canicas.', ecuacion: [K, ' = ', F('4')] },
      ],
    },
    regla: {
      texto: 'Una pesada tiene tres resultados: baja la izquierda, baja la derecha o queda pareja. Si las sospechosas se reparten en tres grupos lo más parejos posible, cualquier resultado deja un tercio. Así, k pesadas revisan hasta 3 a la k canicas: el mínimo es el menor k con 3 a la k que alcanza a N.',
      ecuacion: ['3³ = 27 < 28 ≤ 81 = 3⁴  →  ', K, ' = ', F('4')],
      dibujo: fig({ escena: 'balanza', balanzas: [{ izq: [can(9)], der: [can(9)], estado: 'duda' }], afuera: [can(10)], nota: 'N = 28: grupos de 9, 9 y 10' }),
      condicion: 'se sabe que la canica distinta pesa más (o que pesa menos) y todas las demás pesan igual. Si no se sabe si pesa más o menos, hacen falta más pesadas.',
      voz: 'Tres resultados, tres grupos.',
    },
    // En el mundo (docs/teoria.md, 4k). Dorfman (1943), Annals of Mathematical Statistics 14(4): 436–440: analizar mezclas
    // de muestras ahorra pruebas. Una prueba tiene dos resultados (la balanza, tres): la misma regla con base 2. Sin los
    // números de la Predice (28 canicas, 4 pesadas).
    mundo: {
      hecho: 'Mezclar muestras ahorra pruebas de laboratorio',
      parrafos: [
        'En 1943, el economista Robert Dorfman propuso una manera de revisar muchas muestras de sangre con pocas pruebas: mezclar un poco de varias y analizar la mezcla. Si la mezcla sale negativa, todo ese grupo queda descartado con una sola prueba.',
        'Es la idea de las pesadas, con una diferencia: una prueba así tiene dos resultados, sí o no, y la balanza tiene tres. Cada pesada deja un tercio, y se multiplica por 3 en cada una. Cada prueba deja la mitad, y se multiplica por 2 en cada una: hacen falta más pruebas.',
      ],
      pregunta: {
        texto: 'Entre 32 muestras, solo una es positiva. Si cada prueba de una mezcla dice «sí» o «no», ¿cuántas pruebas hacen falta, como mínimo, para hallarla?',
        opciones: [
          { id: 'c', texto: '5 pruebas', correcta: true },
          { id: 'tres', texto: '4 pruebas', error: 'RMP247', siFuera: 'Repartir en grupos está bien, pero una prueba de sí o no tiene dos resultados, no tres como la balanza: cada una deja la mitad.' },
          { id: 'una', texto: '31 pruebas', error: 'RMP248', siFuera: 'Probar las muestras de una en una funciona, pero con mezclas cada prueba descarta la mitad de las sospechosas de golpe.' },
        ],
        porque: 'Cada prueba de sí o no deja la mitad de las sospechosas: 32, 16, 8, 4, 2 y 1. Son cinco pruebas: cinco veces la mitad lleva de 32 a 1.',
      },
      fuente: 'R. Dorfman, «The Detection of Defective Members of Large Populations», Annals of Mathematical Statistics 14 (1943).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['pesadas', 'maximo', 'reparto'][s % 3], k = casoCanicas(r, tipo), sol = solCanicas(k), dib = figCanicas(k);
        return Object.assign({
          enunciado: enunCanicas(k, 'resuelve'), datos: tipo === 'reparto' ? [D6_RES, D6_UNA] : [D6_LET, D6_RES, D6_UNA],
          pasos: [
            { tipo: 'pide', texto: tipo === 'pesadas' ? 'Piden el menor número de pesadas que asegura encontrarla.' : tipo === 'maximo' ? 'Piden el mayor número de canicas que se revisan.' : 'Piden el peor caso después de la primera pesada.' },
            { tipo: 'datos', texto: tipo === 'maximo' ? `${k.k} pesadas; la distinta pesa más.` : `N = ${k.N} canicas; la distinta pesa más.` },
            { tipo: 'regla', texto: 'Cada pesada tiene tres resultados; con tres grupos lo más parejos posible, cualquier resultado deja un tercio.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: 'Comprobación: se cuenta el peor caso; si la suerte ayuda, alcanza con menos, pero eso no se asegura.' },
          ],
          respuesta: tipo === 'pesadas' ? [K, ' = ', F(`${k.bien} pesadas`)] : tipo === 'maximo' ? [F(`${k.bien} canicas`)] : [F(`${k.bien} sospechosas`)],
        }, dib ? { dibujo: dib } : {});
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 cuántas pesadas para N · 1 cuántas canicas con k pesadas · 2 el peor caso de la
    // primera pesada.
    ahoraTu: {
      pieza: PZ,
      voz: 'Tres grupos, y el peor resultado.',
      generar(s) {
        const r = azar(s), tipo = ['pesadas', 'maximo', 'reparto'][s % 3];
        const { c: k, ops } = conOpciones(() => casoCanicas(r, tipo), opcionesCanicas);
        const dib = figCanicas(k);
        return Object.assign({ pregunta: enunCanicas(k, 'ahora'), datos: tipo === 'reparto' ? [D6_RES, D6_UNA] : [D6_LET, D6_RES, D6_UNA], opciones: ops, solucion: solCanicas(k) }, dib ? { dibujo: dib } : {});
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cada pesada deja un tercio» ----------
  // Comprobados al cargar y aparte en scratchpad e12/rm/ejemplos.py: 1 → 1 · 2 → 2 · 3 → 3 · 4 → 3 · 5 → 9 · 6 → 3 ·
  // 7 → 4 · 8 → 4 · 9 → 81 · 10 → 3 · 11 → 5 (E) · 12 → 27 (A) · 13 → 3 (D) · 14 → 9 (B) · 15 → 4 (C).
  if (pesadas3(3) !== 1 || pesadas3(9) !== 2 || pesadas3(27) !== 3 || pesadas3(20) !== 3 || pesadas3(30) !== 4 || Math.ceil(12 / 3) !== 4
    || 3 ** 4 !== 81 || pesadas3(15) !== 3 || pesadas3(100) !== 5 || 3 ** 3 !== 27 || pesadas3(13) !== 3 || Math.ceil(25 / 3) !== 9 || pesadas3(81) !== 4) throw new Error('ejemplos de la idea 6');
  const balC = N => fig({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: 'duda' }], afuera: [can(N)], rotAfuera: 'Canicas' });
  // Sin la tabla de potencias de 3 (ronda 1 del lector): con 27 canicas, «3³ = 27» era la respuesta.
  const D6 = [D6_LET, D6_RES, D6_UNA];
  const EJEMPLOS_MIN = [
    ejemplo({ nivel: 1, titulo: 'Tres canicas', caso: 'pes|3',
      enunciado: 'Entre 3 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      datos: D6, figura: balC(3),
      solucion: [{ texto: 'Una contra una y la tercera afuera: si baja un lado, es esa; si queda pareja, es la de afuera.', ecuacion: [K, ' = ', F('1')] }],
      respuesta: [K, ' = ', F('1 pesada')] }),
    ejemplo({ nivel: 1, titulo: 'Nueve canicas', caso: 'pes|9',
      enunciado: 'Entre 9 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      datos: D6, figura: balC(9),
      solucion: [{ texto: 'Con 3 contra 3, cualquier resultado deja 3 sospechosas; con 3, una pesada más basta.', ecuacion: ['9 ≤ 3² = 9  →  ', K, ' = ', F('2')] }],
      respuesta: [K, ' = ', F('2 pesadas')] }),
    ejemplo({ nivel: 1, titulo: 'Veintisiete canicas', caso: 'pes|27',
      enunciado: 'Entre 27 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      datos: D6, figura: balC(27),
      solucion: [{ texto: 'Cada pesada deja un tercio: 27, 9, 3 y 1.', ecuacion: ['27 = 3³  →  ', K, ' = ', F('3')] }],
      respuesta: [K, ' = ', F('3 pesadas')] }),
    ejemplo({ nivel: 1, titulo: 'El primer reparto de 9', caso: 'rep|9',
      enunciado: 'Entre 9 canicas, una pesa más. Para que la primera pesada deje las menos sospechosas, ¿cuántas canicas van en cada platillo?',
      datos: [D6_RES, D6_UNA], figura: balC(9),
      solucion: [{ texto: 'Tres grupos iguales: dos en la balanza y uno afuera. Cualquier resultado deja 3.', ecuacion: ['9 ÷ 3 = ', F('3')] }],
      respuesta: [F('3 en cada platillo')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántas con dos pesadas', caso: 'max|2',
      enunciado: 'Una canica pesa más que las demás. Con 2 pesadas, ¿entre cuántas canicas, como máximo, se asegura encontrarla?',
      datos: D6,
      solucion: [{ texto: 'Cada pesada deja un tercio: con 2 pesadas se revisan 3 × 3 canicas.', ecuacion: ['3² = ', F('9')] }],
      respuesta: [F('9 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Veinte canicas', caso: 'pes|20',
      enunciado: 'Entre 20 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      datos: D6, figura: balC(20),
      solucion: [{ texto: 'Con 2 pesadas se revisan 9: no alcanza. Con 3, hasta 27.', ecuacion: ['9 < 20 ≤ 27'] },
        { texto: 'Primero 7 contra 7 y 6 afuera; lo peor deja 7, y 7 se resuelven en 2 más.', ecuacion: [K, ' = ', F('3')] }],
      respuesta: [K, ' = ', F('3 pesadas')] }),
    ejemplo({ nivel: 2, titulo: 'Treinta canicas', caso: 'pes|30',
      enunciado: 'Entre 30 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      datos: D6, figura: balC(30),
      solucion: [{ texto: 'Con 3 pesadas se revisan 27: no alcanza para 30.', ecuacion: ['27 < 30'] },
        { texto: 'Con 4, hasta 81.', ecuacion: ['30 ≤ 81  →  ', K, ' = ', F('4')] }],
      respuesta: [K, ' = ', F('4 pesadas')] }),
    ejemplo({ nivel: 2, titulo: 'El peor caso con 12', caso: 'rep|12',
      enunciado: 'Entre 12 canicas, una pesa más. Si en la primera pesada se reparten lo mejor posible, ¿cuántas sospechosas pueden quedar, como mucho?',
      datos: [D6_RES, D6_UNA], figura: balC(12),
      solucion: [{ texto: 'Tres grupos de 4: dos en la balanza y uno afuera.', ecuacion: ['12 ÷ 3 = 4'] },
        { texto: 'Cualquier resultado deja un grupo entero.', ecuacion: [F('4'), ' sospechosas'] }],
      respuesta: [F('4 sospechosas')] }),
    ejemplo({ nivel: 2, titulo: 'Con cuatro pesadas', caso: 'max|4',
      enunciado: 'Una canica pesa más que las demás. Con 4 pesadas, ¿entre cuántas canicas, como máximo, se asegura encontrarla?',
      datos: D6,
      solucion: [{ texto: 'Cada pesada deja un tercio: se multiplica por 3 cuatro veces.', ecuacion: ['3 × 3 × 3 × 3 = ', F('81')] }],
      respuesta: [F('81 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Una más liviana', caso: 'liv|15',
      enunciado: 'Entre 15 bolitas de vidrio iguales a la vista, una pesa menos que las otras. ¿Cuántas pesadas aseguran encontrarla?',
      datos: [D6_LET, D6_RES, 'Se sabe que la bolita distinta pesa menos; las demás pesan igual.'], figura: balC(15),
      solucion: [{ texto: 'Si se sabe que pesa menos, sirve lo mismo: el platillo que sube la tiene.', ecuacion: ['9 < 15 ≤ 27'] },
        { texto: 'Hacen falta tres pesadas.', ecuacion: [K, ' = ', F('3')] }],
      respuesta: [K, ' = ', F('3 pesadas')] }),
    ejemplo({ nivel: 3, titulo: 'Cien canicas', caso: 'pes|100', letra: 'E',
      enunciado: 'En un juego de feria hay 100 canicas iguales a la vista, y una pesa más. Con una balanza de dos platillos, ¿cuántas pesadas aseguran encontrarla?',
      alternativas: ['4', '7', '6', '50', '5'], correcta: '5',
      datos: D6, figura: balC(100),
      solucion: [{ texto: 'Con 4 pesadas se revisan 81: no alcanza. Con 5, hasta 243.', ecuacion: ['81 < 100 ≤ 243  →  ', K, ' = ', F('5')] }],
      explica: ['4 no alcanza, porque 3⁴ = 81; 7 parte en mitades (2⁷ = 128); 6 tiene una pesada de más.', '50 cree que cada pesada descarta solo dos canicas.'],
      respuesta: [{ negrita: 'E' }, ', ', K, ' = ', F('5 pesadas')] }),
    ejemplo({ nivel: 3, titulo: 'Lo más con tres pesadas', caso: 'max|3', letra: 'A',
      enunciado: 'Una canica pesa más que las demás, todas iguales a la vista. Con 3 pesadas en una balanza de dos platillos, ¿entre cuántas canicas, como máximo, se asegura encontrarla?',
      alternativas: ['27', '8', '9', '81', '26'], correcta: '27',
      datos: D6,
      solucion: [{ texto: 'Cada pesada deja un tercio: 27 → 9 → 3 → 1.', ecuacion: ['3³ = ', F('27')] }],
      explica: ['8 cuenta dos resultados por pesada (2³); 9 alcanza ya con 2 pesadas; 81 pide 4.', '26 deja una canica sin revisar, pero 27 también se revisan.'],
      respuesta: [{ negrita: 'A' }, ', ', F('27 canicas')] }),
    ejemplo({ nivel: 3, titulo: 'Trece canicas', caso: 'pes|13', letra: 'D',
      enunciado: 'Entre 13 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      alternativas: ['2', '4', '1', '3'], correcta: '3',
      datos: D6, figura: balC(13),
      solucion: [{ texto: 'Con 2 pesadas se revisan 9: no alcanza. Primero 5 contra 5 y 3 afuera, o 4, 4 y 5: lo peor deja 5.', ecuacion: ['13  →  5'] },
        { texto: 'Con 5 sospechosas, 2 pesadas más bastan.', ecuacion: [K, ' = 1 + 2 = ', F('3')] }],
      explica: ['2 trata 13 como si fueran 9; 4 parte en mitades (13 → 7 → 4 → 2 → 1).', '1 cree que una pesada compara todas a la vez.'],
      respuesta: [{ negrita: 'D' }, ', ', K, ' = ', F('3 pesadas')] }),
    ejemplo({ nivel: 3, titulo: 'El peor caso con 25', caso: 'rep|25', letra: 'B',
      enunciado: 'Entre 25 canicas, una pesa más. En la primera pesada se reparten lo mejor posible. ¿Cuántas sospechosas pueden quedar, como mucho, después de esa pesada?',
      alternativas: ['8', '9', '12', '13'], correcta: '9',
      datos: [D6_RES, D6_UNA], figura: balC(25),
      solucion: [{ texto: '25 no se divide justo entre 3: lo más parejo es 8 contra 8 con 9 afuera, o 9 contra 9 con 7 afuera.', ecuacion: ['25 ÷ 3 ≈ 8,33'] },
        { texto: 'Algún grupo tiene 9, y puede ser el que queda.', ecuacion: [F('9'), ' sospechosas'] }],
      explica: ['8 olvida la canica que sobra al dividir; 12 y 13 reparten en mitades, sin dejar canicas afuera.'],
      respuesta: [{ negrita: 'B' }, ', ', F('9 sospechosas')] }),
    ejemplo({ nivel: 3, titulo: 'Ochenta y una canicas', caso: 'pes|81', letra: 'C',
      enunciado: 'Entre 81 canicas iguales a la vista, una pesa más. ¿Cuántas pesadas aseguran encontrarla?',
      alternativas: ['5', '7', '4', '3', '27'], correcta: '4',
      datos: D6, figura: balC(81),
      solucion: [{ texto: 'Cada pesada deja un tercio: 81, 27, 9, 3 y 1.', ecuacion: ['81 = 3⁴  →  ', K, ' = ', F('4')] }],
      explica: ['5 cree que 81 ya no alcanza con 4, pero 3⁴ = 81 sí; 7 parte en mitades.', '3 revisa solo 27; 27 confunde las canicas de un grupo con las pesadas.'],
      respuesta: [{ negrita: 'C' }, ', ', K, ' = ', F('4 pesadas')] }),
  ];
  minimoPes.ejemplos = EJEMPLOS_MIN;
  juntar('minimo-de-pesadas', EJEMPLOS_MIN, ['pes|28', 'pes|9']);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción. «Cota», «peor caso» y «tramo» ya los define el curso.
  const GLOSARIO = [
    { termino: 'corte', def: 'Cada vez que una tijera, una sierra o un cuchillo parte algo en un punto.',
      formas: ['corte', 'cortes'], simple: 'Cada vez que se parte algo con la tijera.',
      ejemplos: ['Partir un pan en dos es un corte.', 'Cortar una tela de lado a lado es un corte.', 'Cerrar una vez la tijera sobre una soga es un corte.'] },
    { termino: 'trozo', def: 'Pedazo que queda suelto después de cortar algo.',
      formas: ['trozo', 'trozos'], simple: 'Un pedazo que quedó suelto.',
      ejemplos: ['Un pan partido por la mitad deja dos trozos.', 'Los trozos de una soga pueden medir lo mismo o no.', 'Un trozo de 50 cm cabe dos veces en un metro.'] },
    { termino: 'aro', def: 'Soga, alambre o cinta cerrada sobre sí misma, con sus dos puntas unidas.',
      formas: ['aro', 'aros'], simple: 'Una soga cerrada, sin puntas sueltas.',
      ejemplos: ['Un anillo es un aro.', 'Una pulsera cerrada es un aro de hilo.', 'El borde de un balde redondo es un aro.'] },
    { termino: 'apilar', def: 'Poner piezas una encima de otra, bien alineadas, para cortarlas o moverlas juntas.',
      formas: ['apilar', 'apilando', 'apila', 'apilan', 'apiladas'], simple: 'Poner una cosa encima de otra.',
      ejemplos: ['En la tienda se apilan las latas de leche.', 'Para cortar dos hojas iguales a la vez, se apilan.', 'Apilar no dobla las piezas: solo las junta.'] },
    { termino: 'guillotina', def: 'Cortadora de papel con una cuchilla larga que baja recta y corta de un golpe todo lo que tiene debajo.',
      formas: ['guillotina', 'guillotinas'], simple: 'La cortadora de papel de la imprenta.',
      ejemplos: ['En la fotocopiadora del barrio cortan tarjetas con guillotina.', 'Una guillotina corta un taco de hojas de un solo golpe.', 'Su cuchilla siempre corta en línea recta.'] },
    { termino: 'potencia', def: 'Resultado de multiplicar un número por sí mismo varias veces: 2 a la 3 es 2 × 2 × 2.',
      formas: ['potencia', 'potencias'], simple: 'Un número multiplicado por sí mismo varias veces.',
      ejemplos: ['2 a la 3 es 2 × 2 × 2 = 8.', '3 a la 2 es 3 × 3 = 9.', '10 a la 2 es 100.'] },
    { termino: 'balanza', def: 'Instrumento con dos platillos (los lados donde se pone lo que se compara): baja el lado más pesado.',
      formas: ['balanza', 'balanzas'], simple: 'La que compara qué pesa más.',
      ejemplos: ['En el mercado, la balanza compara la fruta con las pesas.', 'Si un platillo baja, lo que tiene encima pesa más.', 'Una balanza de dos platillos no da números: compara.'] },
    { termino: 'equilibrio', def: 'Cuando los dos platillos pesan lo mismo y quedan a la misma altura.',
      formas: ['equilibrio', 'equilibrios'], simple: 'Los dos lados quedan parejos.',
      ejemplos: ['Una papaya frente a otra papaya igual: equilibrio.', 'Si se agrega algo a un solo lado, se pierde el equilibrio.', 'En equilibrio, la aguja de la balanza apunta arriba.'] },
    { termino: 'sustitución', def: 'Cambiar algo por otra cosa que pesa o vale lo mismo, sin alterar el resultado.',
      formas: ['sustitución', 'sustituciones'], simple: 'Cambiar algo por lo que pesa igual.',
      ejemplos: ['Si 1 piña pesa como 2 papayas, la piña se cambia por 2 papayas.', 'Cambiar un billete de S/ 10 por dos monedas de S/ 5 es una sustitución.', 'Tras una sustitución, la balanza sigue igual.'] },
    { termino: 'pesas', def: 'Piezas de peso conocido que se ponen en la balanza para medir otra cosa.',
      formas: ['pesas'], simple: 'Piezas que pesan una cantidad sabida.',
      ejemplos: ['Una pesa de 1 kg pesa justo 1 kg.', 'En la bodega hay pesas de 1, 2 y 5 kg.', 'Las pesas se ponen en el platillo para comparar.'] },
    { termino: 'al frente', def: 'En el platillo de enfrente del saco: ahí una pesa suma a lo que equilibra el saco.',
      formas: ['al frente'], simple: 'En el otro platillo, lejos del saco.',
      ejemplos: ['Un saco de 5 kg con una pesa de 5 kg al frente: equilibrio.', 'Dos pesas al frente suman sus kilos.', 'Si todas van al frente, el saco pesa lo que ellas.'] },
    { termino: 'junto al saco', def: 'En el mismo platillo que el saco: ahí una pesa acompaña al saco y se resta en la cuenta.',
      formas: ['junto al saco'], simple: 'En el mismo platillo del saco.',
      ejemplos: ['Saco de 2 kg con una pesa de 1 kg junto: equilibra 3 kg al frente.', 'Una pesa junto al saco hace que el otro lado necesite más.', 'Sin pesas junto al saco, el saco pesa lo del frente.'] },
    { termino: 'pesada', def: 'Cada vez que se usa la balanza hasta dejarla pareja: una comparación completa.',
      formas: ['pesada', 'pesadas'], simple: 'Cada vez que se usa la balanza.',
      ejemplos: ['Repartir un saco entre los dos platillos hasta igualarlos es una pesada.', 'Juntar dos montones en una bolsa no es una pesada.', 'Echar arroz en un platillo frente a una pesa, hasta igualar, es una pesada.'] },
    { termino: 'montón', def: 'Porción de arroz, azúcar u otra cosa suelta que queda junta en un lugar.',
      formas: ['montón', 'montones'], simple: 'Un poco de algo, todo junto.',
      ejemplos: ['Un saco de arroz se puede repartir en dos montones.', 'Dos montones de 5 kg juntos hacen uno de 10 kg.', 'Un montón ya pesado puede servir de pesa.'] },
    { termino: 'lo que queda', def: 'Lo que sigue en el saco después de sacar una parte: el total menos lo que se sacó.',
      formas: ['lo que queda'], simple: 'Lo que sobra en el saco.',
      ejemplos: ['De 20 kg se sacan 6: lo que queda son 14 kg.', 'Si se sabe lo que se sacó, se sabe lo que queda.', 'Lo que queda también puede ser lo pedido.'] },
    { termino: 'sospechosa', def: 'Canica que todavía puede ser la distinta, según lo que mostraron las pesadas anteriores.',
      formas: ['sospechosa', 'sospechosas'], simple: 'La que todavía puede ser la distinta.',
      ejemplos: ['Al empezar, todas las canicas son sospechosas.', 'Si un platillo baja, las del otro platillo dejan de ser sospechosas.', 'Cuando queda una sola sospechosa, ya se encontró.'] },
    { termino: 'tercio', def: 'Cada una de las tres partes iguales en que se divide algo.',
      formas: ['tercio', 'tercios'], simple: 'Una de tres partes iguales.',
      ejemplos: ['Un tercio de 12 es 4.', 'Tres tercios hacen el entero.', 'Si 30 canicas se reparten en tercios, son grupos de 10.'] },
    { termino: 'estaca', def: 'Palo clavado en el suelo para sostener una cerca o marcar un punto.',
      formas: ['estaca', 'estacas'], simple: 'Un palo clavado en el suelo.',
      ejemplos: ['Una carpa se sujeta con estacas.', 'Entre dos estacas se tiende una cuerda.', 'En la chacra, las estacas marcan el borde del terreno.'] },
  ];
  const IDEAS = [cortes, apilar, sustituir, pesasDos, sacarUna, minimoPes];

  // ====================================================================================================================
  // ---------- Laboratorio: «La sierra y la balanza» (Mesa 5, 17 dic 2026) ----------
  // Una mesa de trabajo en 3D (rm-balanza-3d) con cinco situaciones: la varilla que se corta, el aro que se corta, las
  // estacas en línea y en cerco, la moneda falsa en una balanza de dos platillos y el saco con las pesas de 1, 3 y 9 kg.
  // Todo avanza solo (t, en segundos: el trabajo dura 10 s y queda terminado 2 s); la sierra, la tijera y el mazo se
  // arrastran. Lo calcula el motor de cortes y pesadas (escenaMesa, inclinacion, tDeAvance); la pieza dibuja.
  // Las demás mesas son los juegos de las seis ideas con el id de la idea (laboratorioJuegos), como antes de esta mesa:
  // los casos guardados y los retos logrados en ellas no se pierden.
  const MED = { varilla: 3.2, aro: 1.2, aroZ: 0.15, linea: 3.4, ronda: 0.95 };   // las de rm-balanza-3d (su MEDIDAS)
  const CASOS = { varilla: 'varilla', aro: 'aro', estacas: 'estacas', falsa: 'falsa', pesas: 'pesas' };
  const escMesa = v => MC.escenaMesa({ caso: CASOS[v.s], n: v.n, t: v.t });
  const terminado = (v, e) => (e = e || escMesa(v), e.caso === 'falsa' ? e.fase === 'fin' : e.caso === 'pesas' ? e.puestas === e.orden.length
    : e.caso === 'estacas' ? e.abierta.plantadas === e.abierta.total : e.hechos === e.cortesTotal);
  const POT3 = ['1', '3', '3²', '3³', '3⁴'];
  function altMesa(e) {
    if (e.caso === 'varilla') return `Una varilla marcada en ${e.n} tramos iguales: la sierra lleva ${e.hechos} de ${e.cortesTotal} ${e.cortesTotal === 1 ? 'corte' : 'cortes'} y hay ${e.piezas} ${e.piezas === 1 ? 'trozo' : 'trozos'}.`;
    if (e.caso === 'aro') return `Un aro marcado en ${e.n} tramos iguales: la tijera lleva ${e.hechos} de ${e.cortesTotal} cortes; ${e.entera ? 'el aro sigue entero' : `hay ${e.piezas} ${e.piezas === 1 ? 'trozo, el aro abierto' : 'trozos'}`}.`;
    if (e.caso === 'estacas') return `Dos cercas de ${e.n} tramos: la línea lleva ${e.abierta.plantadas} de ${e.abierta.total} estacas y el cerco cerrado ${e.cerrada.plantadas} de ${e.cerrada.total}.`;
    if (e.caso === 'falsa') return e.fase === 'fin' ? `Entre ${e.n} monedas, la balanza encontró la más pesada, la n.º ${e.encontrada}, en ${e.pesadasTotal} ${e.pesadasTotal === 1 ? 'pesada' : 'pesadas'}.`
      : `Pesada ${e.pesada + 1} de ${e.pesadasTotal} con ${e.n} monedas: ${e.izquierda.length} en cada platillo y ${e.fuera.length} afuera; ${e.grados === 0 ? 'la balanza queda pareja' : `baja la ${e.grados > 0 ? 'izquierda' : 'derecha'}`}; siguen ${e.sospechosas.length} sospechosas.`;
    return `Un saco de ${e.n} kg en el platillo izquierdo${e.enJunto.length ? ` con las pesas ${e.enJunto.join(' y ')} kg` : ''}; al frente, ${e.enOtro.length ? `las pesas ${e.enOtro.join(', ')} kg` : 'nada'}: ${e.izquierdo} kg contra ${e.derecho} kg.`;
  }
  function lecturaMesa(v) {
    const e = escMesa(v);
    if (e.caso === 'varilla') return [C, ` = ${e.hechos} de ${e.cortesTotal} ${e.cortesTotal === 1 ? 'corte' : 'cortes'}`, SEP, `${e.piezas} ${e.piezas === 1 ? 'trozo' : 'trozos'}`, ...(terminado(v, e) ? [SEP, 'trozos = cortes + 1'] : [])];
    if (e.caso === 'aro') return [C, ` = ${e.hechos} de ${e.cortesTotal} ${e.cortesTotal === 1 ? 'corte' : 'cortes'}`, SEP, e.entera ? 'aro entero' : `${e.piezas} ${e.piezas === 1 ? 'trozo' : 'trozos'}`, ...(terminado(v, e) ? [SEP, 'en el aro, cortes = trozos'] : [])];
    if (e.caso === 'estacas') return [F(`línea ${e.abierta.plantadas} de ${e.abierta.total}`), SEP, F(`cerco ${e.cerrada.plantadas} de ${e.cerrada.total}`), SEP, `${e.n} tramos`];
    if (e.caso === 'falsa') {
      if (e.fase === 'fin') { const k = e.pesadasTotal; return [NN, ` = ${e.n}`, SEP, K, ` = ${k} ${k === 1 ? 'pesada' : 'pesadas'}: `, k > 1 ? `${POT3[k - 1]} < ${e.n} ≤ ${POT3[k]}` : `${e.n} ≤ 3`]; }
      return [NN, ` = ${e.n}`, SEP, `pesada ${e.pesada + 1} de ${e.pesadasTotal}`, SEP, `sospechosas: ${e.sospechosas.length}`];
    }
    if (!e.posible && terminado(v, e)) return ['Para ', O(`${e.n} kg`), ' no alcanzan: ', I('1 + 3 + 9 = 13 kg')];
    const junto = e.enJunto.length ? [' + ', I(e.enJunto.join(' + '))] : [];
    const otro = e.enOtro.length ? I(`${e.enOtro.join(' + ')} kg`) : '0 kg';
    return [O(`saco ${e.n} kg`), ...junto, e.grados === 0 ? ' = ' : e.grados > 0 ? ' > ' : ' < ', otro, ' al frente'];
  }
  // Arrastre de la herramienta: el dedo sobre el banco dice hasta qué corte o estaca llegó; el motor da el t de ese avance.
  function moverHerramienta(p, v) {
    const n = v.n, e = escMesa(v);
    if (v.s === 'varilla') {
      const fr = (p.x + MED.varilla / 2) / MED.varilla, k = Math.max(0, Math.min(n - 1, Math.floor(fr * n + 0.3)));
      return { t: MC.tDeAvance({ hechos: k, total: n - 1 }) };
    }
    if (v.s === 'aro') {
      let a = Math.atan2(-(p.z - MED.aroZ), p.x) / (2 * Math.PI); if (a < 0) a += 1;
      const k = a < 0.025 ? (e.hechos >= n - 1 ? n : 0) : Math.min(n, Math.floor(a * n) + 1);
      return { t: MC.tDeAvance({ hechos: k, total: n }) };
    }
    if (v.s === 'estacas') {
      const fr = (p.x + MED.linea / 2) / MED.linea, k = fr < -0.05 ? 0 : Math.max(0, Math.min(n + 1, Math.floor(fr * n + 0.3) + 1));
      return { t: MC.tDeAvance({ hechos: k, total: n + 1 }) };
    }
    return {};
  }
  const mesaSierra = {
    id: 'sierra-y-balanza', titulo: 'La sierra y la balanza', pieza: 'rm-balanza-3d',
    consigna: 'Elige una situación y cambia la cantidad; la moneda falsa pesa más. Gira la mesa y arrastra la sierra, la tijera o el mazo.',
    controles: [
      { id: 's', etiqueta: 'Situación', inicio: 'falsa', opciones: [
        { valor: 'falsa', texto: 'Moneda falsa' }, { valor: 'pesas', texto: 'Pesas' }, { valor: 'varilla', texto: 'Varilla' },
        { valor: 'aro', texto: 'Aro' }, { valor: 'estacas', texto: 'Estacas' }] },
      { id: 'n', etiqueta: 'Cantidad (monedas, kg o tramos)', min: 2, max: 27, paso: 1, inicio: 9, decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 12, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    arrastres3d: [{ id: 'herramienta', etiqueta: 'La sierra, la tijera o el mazo', mover: moverHerramienta }],
    dibujo: v => { const e = escMesa(v); return { pieza: 'rm-balanza-3d', datos: Object.assign(e, { alt: altMesa(e), medidas: MED }), estado: {} }; },
    lectura: lecturaMesa,
    invitaciones: [
      { texto: 'Parte la varilla en 8 trozos y deja que la sierra termine.',
        logrado: v => v.s === 'varilla' && v.n === 8 && terminado(v),
        bien: 'La sierra hizo 7 cortes: el último corte ya suelta los dos últimos trozos.',
        pista: 'Elige «Varilla», pon la cantidad en 8 y deja correr el tiempo.' },
      { texto: 'Con el aro, haz un solo corte y mira cuántos trozos hay.',
        logrado: v => v.s === 'aro' && escMesa(v).hechos === 1,
        bien: 'Sigue en un trozo: el primer corte solo abre el aro.',
        pista: 'Pausa apenas la tijera corte una vez, o arrástrala un poco.' },
      { texto: 'Guarda la varilla y el aro con la misma cantidad, ya cortados, y compara los cortes.',
        logrado: (v, guardados) => guardados.some(p => p.s === 'varilla' && terminado(p) && guardados.some(q => q.s === 'aro' && q.n === p.n && terminado(q))),
        bien: 'El aro pide un corte más: en el aro, tantos cortes como trozos.',
        pista: 'Guarda la varilla terminada; cambia a «Aro» sin tocar la cantidad y guarda otra vez.',
        testigo: [{ s: 'varilla', n: 6, t: 12 }, { s: 'aro', n: 6, t: 12 }] },
      { texto: 'Haz que el cerco lleve 12 estacas y mira cuántas lleva la línea.',
        logrado: v => v.s === 'estacas' && v.n === 12 && terminado(v),
        bien: 'La línea lleva 13: el cerco cerrado no necesita la estaca del final.',
        pista: 'En «Estacas», la cantidad son los tramos: el cerco lleva una estaca por tramo.' },
      { texto: 'Busca cuántas monedas, como máximo, resuelve la balanza en 2 pesadas.',
        logrado: v => v.s === 'falsa' && v.n === 9 && terminado(v),
        bien: 'Nueve: cada pesada deja un tercio de las sospechosas, 9 → 3 → 1.',
        pista: 'Cada pesada deja un tercio: busca la cantidad que llega a 1 en dos pasos.' },
      { texto: 'Equilibra un saco de 5 kg con las pesas de 1, 3 y 9 kg.',
        logrado: v => v.s === 'pesas' && v.n === 5 && terminado(v) && escMesa(v).grados === 0,
        bien: '9 kg al frente y 3 + 1 junto al saco: 5 + 4 = 9.',
        pista: 'Elige «Pesas», cantidad 5, y deja que las pesas lleguen a su platillo.' },
    ],
  };

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.cortes-y-pesadas',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-pesadas.js', '/plantillas/cortes-pesadas/motor.js', '/nucleo/kit/piezas/rm-balanza-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-recreo.js', '/contenido/escenas/razonamiento-matematico/cortes-y-pesadas.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      L: 'el largo de la soga o del aro',
      d: 'el largo de cada trozo',
      n: 'cuántos trozos (o tramos entre postes) hay',
      c: 'cuántos cortes se hacen',
      T: 'cuántas tarjetas hay que separar',
      M: 'el montón que se reparte en una pesada',
      p: 'lo que pesan las pesas de un lado',
      a: 'la parte del montón que se busca',
      N: 'cuántas canicas hay',
      k: 'cuántas pesadas se hacen',
    },
    glosario: GLOSARIO,
    laboratorio: [mesaSierra],
    laboratorioIdeas: { 'sierra-y-balanza': ['cortes', 'pesas-en-dos-platillos', 'minimo-de-pesadas'] },
    laboratorioJuegos: 'id-de-idea',
    historia: {
      texto: 'En 1612, Claude-Gaspard Bachet publicó en Francia un libro de problemas para entretenerse con números. Uno de ellos pregunta cuál es el menor número de pesas que basta para pesar en una balanza cualquier cantidad entera de libras. La clave está en contar qué hace cada pesa: puede sumar, restar o quedarse afuera.',
      pregunta: '¿Qué hace cada corte y cada pesada?',
      fuente: { titulo: 'Claude Gaspar Bachet de Méziriac · MacTutor, Universidad de St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Bachet/' },
    },
    ideas: IDEAS,
  };
});
