/*
 * Teoría de «Frecuencia de sucesos» (razonamiento-matematico.frecuencia-de-sucesos). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 15 del plan de calidad (docs/plan-calidad.md §7), rama «Tiempo y datos» de razonamiento
 * matemático. Propuesta: docs/etapa15/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Cuatro ideas, con un hilo: se cuentan los sucesos, pero el tiempo corre en los intervalos.
 *   1. toques-e-intervalos «Entre toque y toque» (la campana del colegio) · 2. tomas-cada-t «La primera toma también
 *   cuenta» (las pastillas de un día) · 3. turnos-mcm «Volver a coincidir» (dos rutas de combi, dos altavoces) ·
 *   4. ciclos-y-residuo «Vueltas completas y lo que sobra» (la radio del colegio).
 * tomas-cada-t y turnos-mcm conservan su id con otra Predice; toques-e-intervalos y ciclos-y-residuo son nuevas;
 * campanadas-del-dia sale (era una suma 1 + 2 + … + n). Avance: REHECHAS_E6 en nucleo/avance.js (prediccionFS,
 * estudiadaFS).
 * No repite Relojes y calendarios (agujas, adelantos, días de la semana), MCD y MCM de Aritmética (aquí el MCM se arma
 * con listas y sirve para contar coincidencias en un tramo) ni Cortes y estacas (intervalos en el espacio).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-sucesos fija sus papeles y la prueba de la unidad lo
 * comprueba):
 *   f violeta ... lo pedido, ya hallado. En las figuras, solo al resolver.
 *   o naranja ... los sucesos y su número N; el suceso A y su ritmo a; la primera etapa de un ciclo.
 *   i turquesa .. el intervalo t; el suceso B y su ritmo b; el residuo r; la segunda etapa de un ciclo.
 *   tinta ....... T, k, C y los números de todos los días. Sin verde (no va junto al naranja) y sin carmín (ángulos).
 * Letras (letras): N, t, T, k, a, b, C, r. «×» y «÷» en el texto.
 * Errores (todos hipótesis; docs/investigacion/etapa15/…frecuencia-de-sucesos.md los describe como MAR, PRO, INI, DOS,
 * TOT, PRD, MCD, IGL y ORI): RMP1 un intervalo por suceso · FS-E01 regla de tres con los sucesos · FS-E02 un intervalo
 * de más por cada punta · FS-E03 dar el número de intervalos por el tiempo · FS-E04 el total por el intervalo · FS-E05
 * repetir la toma que une dos días · FS-E06 sumar sucesos al tiempo · FS-E07 restar uno en vez de sumarlo · FS-E08
 * olvidar el primer suceso · FS-E09 tomas por pastillas · FS-E10 el producto por el MCM · FS-E11 la suma por el MCM ·
 * FS-E12 el MCD por el MCM · FS-E13 contar el día de inicio como cumplido · FS-E14 las veces de uno solo · FS-E15 el
 * MCM de dos de los tres · FS-E16 etapas iguales · FS-E17 el residuo mal ubicado · FS-E18 solo los minutos de la hora ·
 * FS-E19 olvidar lo que va antes en la vuelta · FS-E20 repetir solo la etapa · FS-E21 el residuo desde otro arranque.
 * Historia: los relojes de campana (NIST). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: saber cuánto tarda una tanda de toques contando los intervalos, no los toques.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: pasa de «tarda 6 s en dar 4» a «tarda 14 s en dar 8» sin duplicar.
 *   Orden de atención: 1.º las campanas sobre la tira · 2.º los tramos turquesa entre ellas · acción: cambiar N.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué el doble de campanadas no tarda el doble?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-sucesos';
  const f0 = v => Kit.formatear(v, 0);
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Un número como se lee: entero, o con uno o dos decimales exactos (coma decimal).
  const num = v => (entero(v) ? f0(v) : Kit.formatear(v, entero(v * 10) ? 1 : 2));
  const exacto = v => Number.isFinite(v) && entero(v * 100);
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const NN = { v: 'c-o', t: 'N' }, TI = { v: 'c-i', t: 't' }, TT = 'T';
  const AA = { v: 'c-o', t: 'a' }, BB = { v: 'c-i', t: 'b' }, CC = 'C', RR = { v: 'c-i', t: 'r' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // los sucesos, el ritmo de A: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el intervalo, el ritmo de B, el residuo: turquesa
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const pl = (x, uno, varios) => `${num(x)} ${x === 1 ? uno : varios}`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : a), mcm = (a, b) => a * b / mcd(a, b);
  const May = s => s[0].toUpperCase() + s.slice(1);
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  // «Así se resuelve» y «Ahora tú» se reparten los casos por la clave (sus números), para que lo resuelto no vuelva a
  // salir al practicar (lector en frío, 10 dic 2026): cada clave es de uno de los dos, nunca de ambos.
  const lado = (clave, cual) => [...clave].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 1000003, 7) % 2 === (cual === 'resuelve' ? 0 : 1);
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
    if (o.espera !== undefined && o.espera !== o.valor) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${o.valor}, no ${o.espera}`);
    return e;
  }
  // Opciones: la correcta y los errores con un texto distinto (hasta cuatro).
  function opcionesTexto(correcta, distractores, max = 4) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || !d.texto || /NaN|undefined|Infinity/.test(d.texto) || vistos.has(d.texto) || ops.length >= max) continue;
      vistos.add(d.texto); ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  // Opciones con número: se descartan los errores sin valor exacto, los que no son positivos y los que quedan a menos del
  // 2 % de la correcta.
  function opcionesNum(correcta, distractores, fmt, max = 4) {
    return opcionesTexto(fmt(correcta), distractores.filter(d => d && exacto(d.valor) && d.valor > 0 && Math.abs(d.valor - correcta) > 0.02 * Math.abs(correcta))
      .map(d => ({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera })), max);
  }
  // Busca un caso cuyas opciones lleguen al mínimo (la correcta y los errores distintos).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 300; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    throw new Error('conOpciones: sin caso');
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });

  // ====================================================================================================================
  // ---------- Idea 1: toques e intervalos ----------
  // Objeto de la primera pantalla: la campana del colegio y sus toques sobre la tira del tiempo (rm-sucesos). Cambia: el
  // número de toques. · Permanece: el intervalo de 3 s. · Progresa: los intervalos, uno menos que los toques. · Se
  // reserva: pasar de una tanda a otra (Predice: de 4 a 8 campanadas). · Debe verse: lo que dura son los tramos entre
  // toques.
  const D1_INT = 'Intervalo: el tiempo que pasa entre un suceso y el siguiente.';
  const D1_IGUAL = 'Todos los intervalos duran lo mismo.';
  const D1_CRON = 'El tiempo se cuenta desde el primer suceso hasta el último.';
  // Quién da los toques: g es el género de la palabra («la primera campanada», «el primer golpe»).
  const CTX1 = {
    reloj: { quien: 'El reloj de la plaza', da: 'da', inf: 'dar', uno: 'campanada', varios: 'campanadas', g: 'f', icono: 'campana' },
    martillo: { quien: 'Un carpintero', da: 'da', inf: 'dar', uno: 'martillazo', varios: 'martillazos', g: 'm', icono: 'punto' },
    cano: { quien: 'Un caño mal cerrado', da: 'suelta', inf: 'soltar', uno: 'gota', varios: 'gotas', g: 'f', icono: 'gota' },
    tambor: { quien: 'El tambor de la banda', da: 'da', inf: 'dar', uno: 'golpe', varios: 'golpes', g: 'm', icono: 'punto' },
    faro: { quien: 'La luz de un faro', da: 'da', inf: 'dar', uno: 'destello', varios: 'destellos', g: 'm', icono: 'foco' },
    timbre: { quien: 'El timbre del colegio', da: 'da', inf: 'dar', uno: 'timbrazo', varios: 'timbrazos', g: 'm', icono: 'campana' },
  };
  const LISTA1 = { ahora: ['reloj', 'martillo', 'cano'], resuelve: ['tambor', 'faro', 'timbre'] };
  const TIPOS1 = ['total', 'intervalo', 'otra', 'cuantos'];
  const prim = x => (x.g === 'f' ? 'la primera' : 'el primero'), ulti = x => (x.g === 'f' ? 'la última' : 'el último');
  const unoG = x => (x.g === 'f' ? 'una' : 'uno');
  // El caso: N sucesos con un intervalo de t segundos (T = (N − 1) × t); en «otra», una segunda tanda de N2 sucesos.
  function resolverT(c) {
    const T = (c.N - 1) * c.t, r = { T };
    if (c.tipo === 'otra') r.T2 = (c.N2 - 1) * c.t;
    r.valor = c.tipo === 'total' ? T : c.tipo === 'intervalo' ? c.t : c.tipo === 'otra' ? r.T2 : c.N;
    return r;
  }
  function casoT(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const c = { tipo, ctx: r.elegir(LISTA1[cual]), t: r.ent(2, 6), N: tipo === 'otra' ? r.ent(3, 7) : tipo === 'cuantos' ? r.ent(6, 13) : r.ent(4, 12) };
      if (tipo === 'otra') { c.N2 = r.elegir([2 * c.N, c.N + 3, c.N + 4, 2 * c.N - 1, c.N + 2]); if (c.N2 > 13 || c.N2 === c.N) continue; }
      const clave = `${tipo}|${c.N}|${c.t}|${c.N2 || 0}`;
      if (usado('toques-e-intervalos', clave) || !lado(clave, cual)) continue;
      return Object.assign(c, resolverT(c), { clave });
    }
    throw new Error('casoT');
  }
  function enunT(c) {
    const x = CTX1[c.ctx];
    if (c.tipo === 'total') return `${x.quien} ${x.da} ${c.N} ${x.varios}, ${unoG(x)} cada ${pl(c.t, 'segundo', 'segundos')}. ¿Cuánto tiempo pasa desde ${prim(x)} hasta ${ulti(x)}?`;
    if (c.tipo === 'intervalo') return `${x.quien} ${x.da} ${c.N} ${x.varios} a intervalos iguales. Desde ${prim(x)} hasta ${ulti(x)} pasan ${c.T} segundos. ¿Cuánto dura cada intervalo?`;
    if (c.tipo === 'otra') return `${x.quien} tarda ${c.T} segundos en ${x.inf} ${c.N} ${x.varios}, a intervalos iguales. ¿Cuánto tarda en ${x.inf} ${c.N2} ${x.varios}?`;
    return `${x.quien} ${x.da} ${x.varios} a intervalos de ${c.t} segundos. Desde ${prim(x)} hasta ${ulti(x)} pasan ${c.T} segundos. ¿${x.g === 'f' ? 'Cuántas' : 'Cuántos'} ${x.varios} ${x.da}?`;
  }
  const datosT = c => (c.tipo === 'otra' ? [D1_INT, D1_CRON] : c.tipo === 'total' || c.tipo === 'cuantos' ? [D1_INT, D1_CRON] : [D1_INT, D1_IGUAL]);
  function figT(c) {
    const x = CTX1[c.ctx];
    if (c.tipo === 'total') return fig({ filas: [{ icono: x.icono, n: c.N, cada: c.t, arcos: true, rotArco: `${c.t} s`, total: '?' }] });
    if (c.tipo === 'intervalo') return fig({ filas: [{ icono: x.icono, n: c.N, cada: c.t, arcos: true, rotArco: '?', total: `${c.T} s` }] });
    // De una tanda a otra: solo la tanda conocida va en la tira; la otra no se dibuja a escala (se podría medir).
    if (c.tipo === 'otra') return fig({ max: Math.max(c.N - 1, 6), filas: [{ icono: x.icono, n: c.N, cada: 1, rotulo: `${c.N} ${x.varios}`, total: `${c.T} s` }], nota: `${c.N2} ${x.varios}: ¿cuánto tiempo?` });
    return fig({ filas: [{ icono: x.icono, n: c.N, cada: c.t, corta: true, arcos: true, rotArco: `${c.t} s`, total: `${c.T} s` }] });
  }
  function opcionesT(c) {
    const x = CTX1[c.ctx], s = v => `${num(v)} s`, N = c.N, t = c.t, T = c.T;
    if (c.tipo === 'total') return opcionesNum(T, [
      { id: 'por-toque', valor: N * t, error: 'RMP1', siFuera: `Bien multiplicar por los ${t} s de cada intervalo. Pero contaste ${N} intervalos, uno por ${x.uno}: ${N} × ${t} = ${N * t} s; entre ${N} ${x.varios} hay ${N - 1}.` },
      { id: 'uno-mas', valor: (N + 1) * t, error: 'FS-E02', siFuera: `Bien multiplicar por los ${t} s de cada intervalo. Pero contaste ${N + 1} intervalos, con uno antes y otro después: ${N + 1} × ${t} = ${(N + 1) * t} s; el tiempo corre solo entre ${x.varios}.` },
      { id: 'sin-multiplicar', valor: N - 1, error: 'FS-E03', siFuera: `Bien: entre ${N} ${x.varios} hay ${N - 1} intervalos. Pero ese es el número de intervalos, no el tiempo: falta multiplicarlo por los ${t} s que dura cada uno.` },
    ], s);
    if (c.tipo === 'intervalo') return opcionesNum(t, [
      { id: 'por-toque', valor: T / N, error: 'RMP1', siFuera: `Bien repartir los ${T} s en partes iguales. Pero dividiste entre ${x.g === 'f' ? 'las' : 'los'} ${N} ${x.varios}: ${T} ÷ ${N} = ${num(T / N)} s; los intervalos son ${N - 1}.` },
      { id: 'numero', valor: N - 1, error: 'FS-E03', siFuera: `Bien: entre ${N} ${x.varios} hay ${N - 1} intervalos. Pero se pregunta cuánto dura cada uno: falta repartir los ${T} s entre ellos.` },
      { id: 'uno-mas', valor: T / (N + 1), error: 'FS-E02', siFuera: `Bien repartir los ${T} s en partes iguales. Pero dividiste entre ${N + 1}, con un intervalo antes y otro después: ${T} ÷ ${N + 1} = ${num(T / (N + 1))} s; los intervalos son ${N - 1}.` },
      { id: 'total', valor: T, error: 'FS-E04', siFuera: `Ese es el tiempo de toda la tanda, desde ${prim(x)} hasta ${ulti(x)}. Un intervalo es solo el tramo entre dos ${x.varios} seguid${x.g === 'f' ? 'a' : 'o'}s.` },
    ], s);
    if (c.tipo === 'otra') {
      const N2 = c.N2, tres = T * N2 / N, mal = T / N;
      return opcionesNum(c.T2, [
        { id: 'regla-de-tres', valor: tres, error: 'FS-E01', siFuera: `Bien pensar en una proporción. Pero la armaste con ${x.g === 'f' ? 'las' : 'los'} ${x.varios}: ${T} × ${N2} ÷ ${N} = ${num(tres)} s; lo que crece con el tiempo son los intervalos, ${N - 1} y ${N2 - 1}.` },
        { id: 'por-toque', valor: N2 * t, error: 'RMP1', siFuera: `Bien el intervalo de ${t} s. Pero en la segunda tanda contaste ${N2} intervalos, uno por ${x.uno}: ${N2} × ${t} = ${N2 * t} s; entre ${N2} ${x.varios} hay ${N2 - 1}.` },
        { id: 'entre-toques', valor: mal * (N2 - 1), error: 'RMP1', siFuera: `Bien los ${N2 - 1} intervalos de la segunda tanda. Pero el intervalo salió de dividir entre ${N} ${x.varios}, no entre ${N - 1} intervalos: así sale ${num(mal)} s por intervalo, y ${N2 - 1} × ${num(mal)} = ${num(mal * (N2 - 1))} s.` },
        { id: 'suma', valor: T + (N2 - N), error: 'FS-E06', siFuera: `Bien ver cuánt${x.g === 'f' ? 'a' : 'o'}s ${x.varios} cambian. Pero ese número no son segundos: cada ${x.uno} de diferencia cambia el tiempo en un intervalo de ${t} s, no en 1 s.` },
      ], s);
    }
    const q = T / t;
    return opcionesNum(N, [
      { id: 'intervalos', valor: q, error: 'RMP1', siFuera: `Bien: en ${T} s caben ${q} intervalos de ${t} s. Pero ese es el número de intervalos: ${x.g === 'f' ? 'las' : 'los'} ${x.varios} son un${x.g === 'f' ? 'a' : 'o'} más, porque ${prim(x)} no espera ningún intervalo.` },
      { id: 'menos-uno', valor: q - 1, error: 'FS-E07', siFuera: `Bien los ${q} intervalos de ${t} s. Pero quitaste 1 en vez de agregarlo: hay un${x.g === 'f' ? 'a' : ''} ${x.uno} más que intervalos, no un${x.g === 'f' ? 'a' : 'o'} menos.` },
      { id: 'mas-dos', valor: q + 2, error: 'FS-E02', siFuera: `Bien los ${q} intervalos de ${t} s. Pero agregaste 2, uno por cada punta: a los intervalos se les suma solo 1, por ${prim(x)}.` },
    ], v => num(v));
  }
  function solT(c) {
    const x = CTX1[c.ctx], N = c.N, t = c.t, T = c.T;
    if (c.tipo === 'total') return { texto: `Entre ${N} ${x.varios} hay ${pl(N - 1, 'intervalo', 'intervalos')}, uno menos, y cada intervalo dura ${t} s.`, ecuacion: [TT, ` = ${N - 1} × ${t} = `, F(`${T} s`)] };
    if (c.tipo === 'intervalo') return { texto: `Entre ${N} ${x.varios} hay ${N - 1} intervalos iguales, que se reparten los ${T} s.`, ecuacion: [TI, ` = ${T} ÷ ${N - 1} = `, F(`${t} s`)] };
    if (c.tipo === 'otra') return { texto: `${May(x.g === 'f' ? 'las' : 'los')} ${N} ${x.varios} tienen ${N - 1} intervalos, que se reparten los ${T} s: cada uno dura ${t} s. ${May(x.g === 'f' ? 'las' : 'los')} ${c.N2} ${x.varios} tienen ${c.N2 - 1} intervalos.`, ecuacion: [TT, ` = ${c.N2 - 1} × ${t} = `, F(`${c.T2} s`)] };
    return { texto: `Los ${T} s se parten en intervalos de ${t} s, y hay un${x.g === 'f' ? 'a' : ''} ${x.uno} más que intervalos: ${prim(x)}.`, ecuacion: [NN, ` = ${T} ÷ ${t} + 1 = `, F(num(N))] };
  }
  function pasosT(c) {
    const x = CTX1[c.ctx], N = c.N, t = c.t, T = c.T, art = x.g === 'f' ? 'las' : 'los';
    const regla = { tipo: 'regla', texto: 'Entre N sucesos seguidos hay N − 1 intervalos, y el tiempo del primero al último es el de esos intervalos juntos.', ecuacion: [TT, ' = (', NN, ' − 1) × ', TI] };
    if (c.tipo === 'total') return [
      { tipo: 'pide', texto: `Piden el tiempo desde ${prim(x)} hasta ${ulti(x)}.` },
      { tipo: 'datos', texto: `Son ${N} ${x.varios} y cada intervalo dura ${t} s.` }, regla,
      { tipo: 'cuentas', texto: `Los intervalos son uno menos que ${art} ${x.varios}.`, ecuacion: [`${N} − 1 = ${N - 1} intervalos`] },
      { tipo: 'cuentas', texto: 'El tiempo es el de todos los intervalos.', ecuacion: [TT, ` = ${N - 1} × ${t} = `, F(`${T} s`)] },
      { tipo: 'sentido', texto: `Comprobación: ${prim(x)} suena en el segundo 0 y ${ulti(x)}, ${N - 1} intervalos después. No son ${N * t} s, porque antes ${x.g === 'f' ? 'de la primera' : 'del primero'} no hay intervalo.` }];
    if (c.tipo === 'intervalo') return [
      { tipo: 'pide', texto: 'Piden lo que dura un intervalo.' },
      { tipo: 'datos', texto: `Son ${N} ${x.varios} y pasan ${T} s desde ${prim(x)} hasta ${ulti(x)}.` }, regla,
      { tipo: 'cuentas', texto: `Los intervalos son uno menos que ${art} ${x.varios}.`, ecuacion: [`${N} − 1 = ${N - 1} intervalos`] },
      { tipo: 'cuentas', texto: `Los ${T} s se reparten entre esos intervalos iguales.`, ecuacion: [TI, ` = ${T} ÷ ${N - 1} = `, F(`${t} s`)] },
      { tipo: 'sentido', texto: `Comprobación: ${N - 1} intervalos de ${t} s dan los ${T} s del enunciado.` }];
    if (c.tipo === 'otra') return [
      { tipo: 'pide', texto: `Piden el tiempo de ${c.N2} ${x.varios}.` },
      { tipo: 'datos', texto: `${May(art)} ${N} ${x.varios} tardan ${T} s, con intervalos iguales.` }, regla,
      { tipo: 'cuentas', texto: `Primero, el intervalo: ${art} ${N} ${x.varios} tienen ${N - 1} intervalos.`, ecuacion: [TI, ` = ${T} ÷ ${N - 1} = ${t} s`] },
      { tipo: 'cuentas', texto: `Después, la otra tanda: ${c.N2} ${x.varios} tienen ${c.N2 - 1} intervalos.`, ecuacion: [TT, ` = ${c.N2 - 1} × ${t} = `, F(`${c.T2} s`)] },
      { tipo: 'sentido', texto: `Comprobación: los intervalos pasan de ${N - 1} a ${c.N2 - 1}, y el tiempo cambia en la misma proporción que ellos, no que ${art} ${x.varios}.` }];
    return [
      { tipo: 'pide', texto: `Piden cuánt${x.g === 'f' ? 'a' : 'o'}s ${x.varios} son.` },
      { tipo: 'datos', texto: `Cada intervalo dura ${t} s y pasan ${T} s desde ${prim(x)} hasta ${ulti(x)}.` }, regla,
      { tipo: 'cuentas', texto: `Los ${T} s se parten en intervalos de ${t} s.`, ecuacion: [`${T} ÷ ${t} = ${T / t} intervalos`] },
      { tipo: 'cuentas', texto: `${May(art)} ${x.varios} son un${x.g === 'f' ? 'a' : 'o'} más que los intervalos.`, ecuacion: [NN, ` = ${T / t} + 1 = `, F(num(N))] },
      { tipo: 'sentido', texto: `Comprobación: ${N} ${x.varios} tienen ${N - 1} intervalos de ${t} s, que dan los ${T} s.` }];
  }
  const respT = c => (c.tipo === 'cuantos' ? [F(`${num(c.N)} ${CTX1[c.ctx].varios}`)] : [F(`${num(c.valor)} s`)]);
  // El juego: la campana del colegio, con un toque cada 3 s.
  const dibujoJ1 = v => fig({ cabecera: { objeto: 'campana', t: 'La campana del colegio' }, max: 18,
    filas: [{ icono: 'campana', n: v.N, cada: 3, arcos: true, numeros: true, rotArco: 't = 3 s', total: `T = ${3 * (v.N - 1)} s` }] });
  // Las dos tandas de la predicción (4 y 8 campanadas), con lo que se ve en cada corte de «Mira».
  const tandas = (a, b) => [
    Object.assign({ icono: 'campana', n: 4, cada: 1, rotulo: '4 campanadas' }, a),
    Object.assign({ icono: 'campana', n: 8, cada: 1, rotulo: '8 campanadas' }, b)];
  const toques = {
    id: 'toques-e-intervalos',
    titulo: 'Entre toque y toque',
    pregunta: '¿Cuánto tarda una campana en dar varios toques seguidos?',
    temas: ['Número de campanadas'],
    pieza: PZ,
    aprendizaje: 'Entre N toques hay N − 1 intervalos; el tiempo del primero al último es el de los intervalos, no el de los toques.',
    actividad: 'Cambiar cuántos toques da la campana y contar los intervalos entre ellos.',
    // Lee: el suceso, el intervalo y las letras. No dice cuántos intervalos hay entre N toques (el juego) ni qué pasa al
    // duplicar los toques (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La campana y sus toques', texto: 'Cada toque de la campana es un suceso: algo que pasa en un instante y que se puede contar. Aquí los toques se dibujan sobre una tira del tiempo, de izquierda a derecha.',
          pieza: PZ, dibujo: fig({ cabecera: { objeto: 'campana', t: 'La campana del colegio' }, max: 6, filas: [{ icono: 'campana', n: 3, cada: 2 }] }) },
        { titulo: 'El intervalo', texto: 'Entre un toque y el siguiente pasa un tiempo: ese tramo es un intervalo. En esta idea, todos los intervalos de una misma campana duran lo mismo.',
          pieza: PZ, dibujo: fig({ max: 3, filas: [{ icono: 'campana', n: 2, cada: 1, desde: 1, arcos: true, rotArco: 'un intervalo' }] }) },
        { titulo: 'Las letras', texto: [NN, ' es el número de toques, ', TI, ' es lo que dura un intervalo y T es el tiempo que pasa desde el primer toque hasta el último.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de toques y cuenta dos cosas: las campanas y los tramos turquesa que quedan entre ellas. Mira si las dos cuentas dan lo mismo.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La campana del colegio da un toque cada 3 segundos. Cambia cuántos toques da y mira cuánto tiempo pasa del primero al último.',
      mision: {
        texto: 'Haz que del primer toque al último pasen justo 15 segundos.',
        logrado: v => v.N === 6,
        bien: ['Seis toques: entre ellos hay 5 intervalos de 3 s, que juntos duran 15 s.'],
      },
      voz: 'Cuenta las campanas y cuenta los tramos.',
      leyenda: [
        { s: NN, t: 'el número de toques (naranja)' },
        { s: TI, t: 'lo que dura un intervalo (turquesa)' },
        { s: TT, t: 'el tiempo del primer toque al último' },
      ],
      controles: [{ id: 'N', etiqueta: 'Toques', min: 2, max: 7, paso: 1, inicio: 3, decimales: 0, color: 'c-o' }],
      dibujo: v => dibujoJ1(v),
      lectura: v => [NN, ` = ${v.N} toques, ${pl(v.N - 1, 'intervalo', 'intervalos')} de `, TI, ' = 3 s: T', ` = ${3 * (v.N - 1)} s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El reloj de la plaza tarda 6 segundos en dar las 4 campanadas de las 4:00. ¿Cuánto tardará en dar las 8 campanadas de las 8:00?',
      datos: ['Las campanadas suenan a intervalos iguales.', 'El tiempo se cuenta desde la primera campanada hasta la última.'],
      voz: 'Piensa qué es lo que dura.',
      opciones: [
        { id: 'doble', texto: '12 s', error: 'FS-E01', siFuera: 'Bien ver que 8 es el doble de 4. Pero duplicaste el tiempo: 2 × 6 = 12 s; lo que se duplica con el tiempo son los intervalos, y 4 campanadas tienen 3, no 4.' },
        { id: 'c', texto: '14 s', correcta: true },
        { id: 'por-toque', texto: '16 s', error: 'RMP1', siFuera: 'Bien el intervalo de 2 s. Pero contaste 8 intervalos, uno por campanada: 8 × 2 = 16 s; entre 8 campanadas hay 7.' },
        { id: 'entre-toques', texto: '10,5 s', error: 'RMP1', siFuera: 'Bien los 7 intervalos de las 8 campanadas. Pero el intervalo salió de dividir entre las 4 campanadas, no entre sus 3 intervalos: así sale 1,5 s por intervalo, y 7 × 1,5 = 10,5 s.' },
      ],
      dibujo: fig({ max: 7, filas: [tandas({ total: '6 s' }, {})[0]], nota: '8 campanadas: ¿cuánto tiempo?' }),
      revelar: fig({ max: 7, filas: tandas({ total: '6 s', arcos: true }, { total: { t: '14 s', papel: 'seguro' }, arcos: true }) }),
      coincide: 'Coincide: 4 campanadas tienen 3 intervalos de 2 s, y 8 campanadas tienen 7 intervalos, que duran 14 s.',
      noCoincide: 'Revisemos qué es lo que dura: los toques o los tramos entre ellos.',
    },
    mira: {
      haz: ['Reparte los 6 segundos', 'Cuenta los intervalos de 8', 'Suma los 7 intervalos'],
      pieza: PZ,
      datos: { max: 7, filas: [
        tandas({ total: '6 s', arcos: true }, { total: '?' }),
        tandas({ total: '6 s', arcos: true, rotArco: '2 s' }, { total: '?' }),
        tandas({ total: '6 s', arcos: true, rotArco: '2 s' }, { total: '?', arcos: true, rotArco: '2 s' }),
        tandas({ total: '6 s', arcos: true, rotArco: '2 s' }, { total: { t: '14 s', papel: 'seguro' }, arcos: true, rotArco: '2 s' }),
      ] },
      voz: 'Primero, los intervalos de la tanda corta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cuatro campanadas no son cuatro esperas: entre la primera y la última hay solo 3 intervalos.', ecuacion: ['4 − 1 = 3 intervalos'] },
        { estado: { corte: 1 }, texto: 'Los 6 s se reparten entre esos 3 intervalos iguales.', ecuacion: [TI, ' = 6 ÷ 3 = 2 s'] },
        { estado: { corte: 2 }, texto: 'Ocho campanadas tienen 7 intervalos, cada uno de 2 s, como antes.', ecuacion: ['8 − 1 = 7 intervalos'] },
        { estado: { corte: 3 }, texto: 'El tiempo de las 8 campanadas es el de sus 7 intervalos. No es el doble de 6 s, porque los intervalos no se duplicaron.', ecuacion: [TT, ' = 7 × 2 = ', F('14 s')] },
      ],
    },
    regla: {
      texto: 'Entre N sucesos seguidos hay N − 1 intervalos, porque el primero no espera a ninguno. Si todos los intervalos duran lo mismo, t, el tiempo del primer suceso al último es el de los intervalos juntos. Lo que crece en proporción con el tiempo son los intervalos, no los sucesos.',
      ecuacion: [TT, ' = (', NN, ' − 1) × ', TI],
      dibujo: fig({ max: 7, filas: [{ icono: 'campana', n: 8, cada: 1, arcos: true, numeros: true, rotArco: 't', total: 'T: 7 intervalos' }] }),
      condicion: 'los intervalos duran lo mismo y el tiempo se cuenta desde el primer suceso hasta el último.',
      voz: 'Cuenta intervalos, no toques.',
    },
    // En el mundo (docs/teoria.md, 4k). Esquema Nacional de Vacunación del Perú (NTS 196-MINSA/DGIESP-2022 y sus
    // modificaciones; consulta del 10 dic 2026): tres dosis a los 2, 4 y 6 meses. La pregunta usa la regla con otro
    // esquema, inventado y dicho como tal.
    mundo: {
      hecho: 'Tres dosis en cuatro meses, no en seis',
      parrafos: [
        'En el Perú, una de las vacunas del primer año de vida se pone en tres dosis: a los 2, a los 4 y a los 6 meses de edad, según el esquema del Ministerio de Salud.',
        'Son tres dosis con un intervalo de 2 meses entre una y la siguiente. Desde la primera hasta la tercera no pasan 6 meses, sino 4, porque entre tres dosis solo hay dos intervalos.',
      ],
      pregunta: {
        texto: 'Imagina otro esquema: 4 dosis, con 6 meses entre una dosis y la siguiente. ¿Cuánto tiempo pasa desde la primera dosis hasta la última?',
        opciones: [
          { id: 'c', texto: '18 meses', correcta: true },
          { id: 'por-dosis', texto: '24 meses', error: 'RMP1', siFuera: 'Bien multiplicar por los 6 meses. Pero contaste 4 intervalos, uno por dosis: 4 × 6 = 24 meses; entre 4 dosis hay 3 intervalos.' },
          { id: 'uno-mas', texto: '30 meses', error: 'FS-E02', siFuera: 'Bien multiplicar por los 6 meses. Pero contaste 5 intervalos, con uno antes y otro después: 5 × 6 = 30 meses; entre 4 dosis hay 3.' },
        ],
        porque: 'Entre 4 dosis hay 3 intervalos de 6 meses, que juntos duran 18 meses. La primera dosis no espera ningún intervalo.',
      },
      fuente: 'Ministerio de Salud del Perú, Esquema Nacional de Vacunación (NTS 196): dosis a los 2, 4 y 6 meses.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = casoT(r, TIPOS1[s % 4], 'resuelve');
        return { enunciado: enunT(c), datos: datosT(c), dibujo: figT(c), pasos: pasosT(c), respuesta: respT(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 4): 0 el tiempo de N toques · 1 lo que dura un intervalo · 2 de una tanda a otra ·
    // 3 cuántos toques caben. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero cuenta los intervalos.',
      generar(s) {
        const r = azar(s), tipo = TIPOS1[s % 4];
        const { c, ops } = conOpciones(() => casoT(r, tipo, 'ahora'), opcionesT);
        return { pregunta: enunT(c), datos: datosT(c), dibujo: figT(c), opciones: ops, solucion: solT(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Entre toque y toque» ----------
  // Los diez primeros salen del mismo motor que la práctica (resolverT) y cada uno dice lo que debe dar (espera):
  // ejemplo() lo comprueba al cargar. Aparte, en el scratchpad de la etapa (cuentas.py): 1 → 8 s · 2 → 32 s · 3 → 4 s ·
  // 4 → 7 · 5 → 7 s · 6 → 20 s · 7 → 24 s · 8 → 22 s · 9 → 16 · 10 → 9 s · 11 → 33 s (A) · 12 → las 10 (B) · 13 → 10 (C)
  // · 14 → 19 (D) · 15 → 22 s (E).
  function ejT(nivel, titulo, c, espera) {
    Object.assign(c, resolverT(c));
    const sol = solT(c);
    return ejemplo({ nivel, titulo, caso: `${c.tipo}|${c.N}|${c.t}|${c.N2 || 0}`, valor: c.valor, espera,
      enunciado: enunT(c), datos: datosT(c), figura: figT(c), solucion: [sol], respuesta: respT(c) });
  }
  function ejT2(nivel, titulo, c, espera) {
    Object.assign(c, resolverT(c));
    const x = CTX1[c.ctx], art = x.g === 'f' ? 'las' : 'los';
    return ejemplo({ nivel, titulo, caso: `${c.tipo}|${c.N}|${c.t}|${c.N2 || 0}`, valor: c.valor, espera,
      enunciado: enunT(c), datos: datosT(c), figura: figT(c),
      solucion: [{ texto: `${May(art)} ${c.N} ${x.varios} tienen ${c.N - 1} intervalos, que se reparten los ${c.T} s.`, ecuacion: [TI, ` = ${c.T} ÷ ${c.N - 1} = ${c.t} s`] },
        { texto: `${May(art)} ${c.N2} ${x.varios} tienen ${c.N2 - 1} intervalos de ${c.t} s.`, ecuacion: [TT, ` = ${c.N2 - 1} × ${c.t} = `, F(`${c.T2} s`)] }],
      respuesta: respT(c) });
  }
  const EJEMPLOS_TOQ = [
    ejT(1, 'Cinco campanadas', { tipo: 'total', ctx: 'reloj', N: 5, t: 2 }, 8),
    ejT(1, 'Martillazos en la carpintería', { tipo: 'total', ctx: 'martillo', N: 9, t: 4 }, 32),
    ejT(1, 'Las gotas del caño', { tipo: 'intervalo', ctx: 'cano', N: 6, t: 4 }, 4),
    ejT(1, 'Los timbrazos del recreo', { tipo: 'cuantos', ctx: 'timbre', N: 7, t: 5 }, 7),
    ejT(1, 'Solo dos golpes', { tipo: 'total', ctx: 'tambor', N: 2, t: 7 }, 7),
    ejT2(2, 'De tres a seis campanadas', { tipo: 'otra', ctx: 'reloj', N: 3, t: 4, N2: 6 }, 20),
    ejT2(2, 'Los destellos del faro', { tipo: 'otra', ctx: 'faro', N: 5, t: 3, N2: 9 }, 24),
    ejT2(2, 'El doble de golpes', { tipo: 'otra', ctx: 'tambor', N: 6, t: 2, N2: 12 }, 22),
    ejemplo({ nivel: 2, titulo: 'Timbrazos en un minuto', caso: 'cuantos|16|4|0', valor: 60 / 4 + 1, espera: 16,
      enunciado: 'El timbre de una fábrica da timbrazos a intervalos de 4 segundos. Desde el primero hasta el último pasa 1 minuto. ¿Cuántos timbrazos da?',
      datos: [D1_INT, '1 min = 60 s.'], figura: fig({ filas: [{ icono: 'campana', n: 16, cada: 4, corta: true, arcos: true, rotArco: '4 s', total: '1 min' }] }),
      solucion: [{ texto: 'Un minuto son 60 s, que se parten en intervalos de 4 s.', ecuacion: ['60 ÷ 4 = 15 intervalos'] },
        { texto: 'Los timbrazos son uno más que los intervalos: el primero.', ecuacion: [NN, ' = 15 + 1 = ', F('16')] }],
      respuesta: [F('16 timbrazos')] }),
    ejT2(2, 'Menos martillazos', { tipo: 'otra', ctx: 'martillo', N: 10, t: 3, N2: 4 }, 9),
    ejemplo({ nivel: 3, titulo: 'Las campanadas de las 12', caso: 'otra|3|3|12', letra: 'A', valor: (12 - 1) * (6 / (3 - 1)), espera: 33,
      enunciado: 'Un reloj da tantas campanadas como la hora que marca, a intervalos iguales. Tarda 6 segundos en dar las 3. ¿Cuánto tarda en dar las 12?',
      datos: [D1_INT, D1_CRON], figura: fig({ max: 6, filas: [{ icono: 'campana', n: 3, cada: 1, rotulo: 'Las 3', total: '6 s' }], nota: 'Las 12: ¿cuánto tiempo?' }),
      alternativas: ['33 s', '24 s', '36 s', '22 s'], correcta: '33 s',
      solucion: [{ texto: 'Las 3 campanadas tienen 2 intervalos, que se reparten los 6 s.', ecuacion: [TI, ' = 6 ÷ 2 = 3 s'] },
        { texto: 'Las 12 campanadas tienen 11 intervalos de 3 s.', ecuacion: [TT, ' = 11 × 3 = ', F('33 s')] }],
      explica: ['24 s sale de una regla de tres con las campanadas (6 × 12 ÷ 3); 36 s cuenta 12 intervalos en vez de 11.', '22 s halla el intervalo dividiendo entre las 3 campanadas (2 s) y no entre sus 2 intervalos.'],
      respuesta: [{ negrita: 'A' }, ', ', F('33 s')] }),
    ejemplo({ nivel: 3, titulo: '¿Qué hora dio el reloj?', caso: 'cuantos|10|3|0', letra: 'B', valor: 27 / (12 / (5 - 1)) + 1, espera: 10,
      enunciado: 'Un reloj da tantas campanadas como la hora, a intervalos iguales. Tarda 12 segundos en dar las 5. Más tarde tardó 27 segundos en dar la hora. ¿Qué hora dio?',
      datos: [D1_INT, D1_CRON], figura: fig({ max: 6, filas: [{ icono: 'campana', n: 5, cada: 1, rotulo: 'Las 5', total: '12 s' }], nota: 'Otra hora: 27 s' }),
      alternativas: ['las 9', 'las 10', 'las 11', 'las 8'], correcta: 'las 10',
      solucion: [{ texto: 'Las 5 campanadas tienen 4 intervalos, que se reparten los 12 s.', ecuacion: [TI, ' = 12 ÷ 4 = 3 s'] },
        { texto: 'En 27 s caben 9 intervalos de 3 s, y las campanadas son una más.', ecuacion: [NN, ' = 27 ÷ 3 + 1 = ', F('10')] }],
      explica: ['«Las 9» da el número de intervalos, sin la primera campanada; «las 8» le quita 1 en vez de sumarlo.', '«Las 11» suma 2, una por cada punta.'],
      respuesta: [{ negrita: 'B' }, ', ', F('las 10')] }),
    ejemplo({ nivel: 3, titulo: 'Dos relojes a la vez', caso: 'dos|6|2|3', letra: 'C', valor: new Set([0, 2, 4, 6, 8, 10, 0, 3, 6, 9, 12, 15]).size, espera: 10,
      enunciado: 'Dos relojes empiezan a dar las 6 en el mismo instante. Uno da una campanada cada 2 segundos y el otro, cada 3. Si dos campanadas suenan juntas, se oye una sola. ¿Cuántas se oyen?',
      datos: [D1_INT], figura: fig({ max: 15, filas: [{ icono: 'campana', n: 6, cada: 2, rotulo: 'Reloj 1: cada 2 s' }, { icono: 'campana', n: 6, cada: 3, papel: 'factor', rotulo: 'Reloj 2: cada 3 s' }] }),
      alternativas: ['12', '11', '10', '9', '8'], correcta: '10',
      solucion: [{ texto: 'El primero suena en los segundos 0, 2, 4, 6, 8 y 10; el segundo, en 0, 3, 6, 9, 12 y 15.' },
        { texto: 'Suenan juntos dos veces, en los segundos 0 y 6: de las 12 campanadas se oyen dos menos.', ecuacion: ['6 + 6 − 2 = ', F('10')] }],
      explica: ['12 no descuenta las que suenan juntas; 11 descuenta solo la del inicio.', '9 descuenta también el segundo 12, cuando el primer reloj ya terminó; 8 descuenta dos veces cada campanada doble.'],
      respuesta: [{ negrita: 'C' }, ', ', F('10 campanadas')] }),
    ejemplo({ nivel: 3, titulo: 'El mismo tiempo, otro ritmo', caso: 'cuantos|19|2|0', letra: 'D', valor: (13 - 1) * 3 / 2 + 1, espera: 19,
      enunciado: 'Un carpintero da 13 martillazos, uno cada 3 segundos. Si en ese mismo tiempo, del primero al último, diera uno cada 2 segundos, ¿cuántos martillazos daría?',
      datos: [D1_INT, D1_CRON], figura: fig({ filas: [{ icono: 'punto', n: 13, cada: 3, arcos: true, rotArco: '3 s', total: '?' }] }),
      alternativas: ['18', '20', '17', '19', '13'], correcta: '19',
      solucion: [{ texto: 'Trece martillazos tienen 12 intervalos de 3 s.', ecuacion: [TT, ' = 12 × 3 = 36 s'] },
        { texto: 'En 36 s caben 18 intervalos de 2 s, y los martillazos son uno más.', ecuacion: [NN, ' = 36 ÷ 2 + 1 = ', F('19')] }],
      explica: ['18 da los intervalos, sin el primer martillazo; 17 le quita 1 en vez de sumarlo; 20 suma 2, uno por cada punta.', '13 cree que el número no cambia con el ritmo.'],
      respuesta: [{ negrita: 'D' }, ', ', F('19 martillazos')] }),
    ejemplo({ nivel: 3, titulo: 'Cuando el sonido también dura', caso: 'dura|8|2|1', letra: 'E', valor: 8 * 1 + 7 * 2, espera: 22,
      enunciado: 'Una alarma suena 8 veces. Cada sonido dura 1 segundo, y entre el final de un sonido y el comienzo del siguiente pasan 2 segundos. ¿Cuánto dura todo, desde que empieza el primer sonido hasta que termina el último?',
      datos: ['Pausa: el tiempo entre el final de un sonido y el comienzo del siguiente.'],
      alternativas: ['24 s', '16 s', '21 s', '14 s', '22 s'], correcta: '22 s',
      solucion: [{ texto: 'Los 8 sonidos duran 8 s en total, y entre ellos hay 7 pausas de 2 s.', ecuacion: ['8 × 1 + 7 × 2 = ', F('22 s')] }],
      explica: ['24 s cuenta una pausa por cada sonido (8 × 3); 21 s deja fuera el último sonido (7 × 3).', '16 s y 14 s cuentan solo pausas: ocho o siete, sin lo que duran los sonidos.'],
      respuesta: [{ negrita: 'E' }, ', ', F('22 s')] }),
  ];
  toques.ejemplos = EJEMPLOS_TOQ;
  juntar('toques-e-intervalos', EJEMPLOS_TOQ, ['total|6|3|0', 'otra|4|2|8']);

  // ====================================================================================================================
  // ---------- Idea 2: la primera toma también cuenta ----------
  // Objeto de la primera pantalla: las pastillas de un día sobre la tira del tiempo. Cambia: cada cuántas horas se toma.
  // · Permanece: 24 horas, con toma al empezar y al terminar. · Progresa: las tomas, una más que los intervalos. · Se
  // reserva: dos pastillas por toma y varios días (Predice). · Debe verse: la toma de la hora 0 abre la cuenta.
  // Son ejercicios de conteo, no indicaciones médicas: los enunciados dicen «le recetaron» y nunca aconsejan.
  const D2_DIA = '1 día = 24 horas.';
  const D2_TOMA = 'Toma: cada vez que se toma el medicamento.';
  const D2_PUNTAS = 'Hay un suceso justo al empezar y otro justo al terminar.';
  const D2_SEM = 'Los días de la semana, en orden: lunes, martes, miércoles, jueves, viernes, sábado y domingo.';
  const DIAS7 = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const NOMBRES2 = { ahora: ['Rosa', 'Luis', 'Carmen'], resuelve: ['Elena', 'Mario', 'Sofía'] };
  const OTROS2 = {
    ahora: [{ frase: (t, d) => `Un vigilante hace una ronda cada ${t} horas durante ${d}: una al empezar y otra justo al terminar.`, q: '¿Cuántas rondas hace?', uno: 'ronda', varios: 'rondas', icono: 'foco' }],
    resuelve: [{ frase: (t, d) => `Un aspersor riega el vivero cada ${t} horas durante ${d}: una vez al empezar y otra justo al terminar.`, q: '¿Cuántos riegos hace?', uno: 'riego', varios: 'riegos', icono: 'gota' }],
  };
  const TIPOS2 = ['tomas', 'pastillas', 'duracion', 'fin'];
  const dura = T => (T % 24 ? `${T} horas` : T === 24 ? 'un día completo' : `${T / 24} días completos`);
  const cuando = h => `${DIAS7[Math.floor(h / 24) % 7]} a las ${h % 24}:00`;
  // El caso. tomas y pastillas: un suceso cada t horas durante T horas, con k por suceso. duracion: P pastillas, k por
  // toma. fin: N pastillas, una por toma, desde el día d0 (0 = lunes) a las h0.
  function resolver2(c) {
    if (c.tipo === 'tomas') return { N: c.T / c.t + 1, valor: c.T / c.t + 1 };
    if (c.tipo === 'pastillas') return { N: c.T / c.t + 1, valor: c.k * (c.T / c.t + 1) };
    if (c.tipo === 'duracion') return { N: c.P / c.k, T: (c.P / c.k - 1) * c.t, valor: (c.P / c.k - 1) * c.t };
    return { T: (c.N - 1) * c.t, valor: c.d0 * 24 + c.h0 + (c.N - 1) * c.t };
  }
  function caso2(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      let c;
      if (tipo === 'tomas' || tipo === 'pastillas') {
        c = { tipo, T: r.elegir([24, 48, 72, 96]), t: r.elegir([3, 4, 6, 8, 12]), k: tipo === 'pastillas' ? r.elegir([2, 3]) : 1, quien: r.elegir(NOMBRES2[cual]) };
        if (tipo === 'tomas' && r() < 0.5) { c.otro = 0; c.T = r.elegir([12, 24, 48]); }
        if (c.T / c.t < 3 || c.T / c.t > 24) continue;
      } else if (tipo === 'duracion') {
        const k = r.elegir([1, 2, 3]), N = r.ent(5, 12);
        c = { tipo, k, P: k * N, t: r.elegir([4, 6, 8, 12]), quien: r.elegir(NOMBRES2[cual]) };
      } else {
        c = { tipo, N: r.ent(6, 13), t: r.elegir([6, 8, 12]), d0: r.ent(0, 2), h0: r.elegir([6, 7, 8, 10, 20, 22]), quien: r.elegir(NOMBRES2[cual]) };
      }
      c.cual = cual;
      const clave = `${tipo}|${c.T || 0}|${c.t}|${c.k || 0}|${c.P || c.N || 0}|${c.h0 || 0}`;
      if (usado('tomas-cada-t', clave) || !lado(clave, cual)) continue;
      return Object.assign(c, resolver2(c), { clave });
    }
    throw new Error('caso2');
  }
  const otro2 = c => (c.otro === undefined ? null : OTROS2[c.cual || 'ahora'][c.otro]);
  const palabras2 = c => (otro2(c) || { uno: 'toma', varios: 'tomas', icono: 'pastilla' });
  function enun2(c) {
    const o = otro2(c);
    if (c.tipo === 'tomas') return o ? `${o.frase(c.t, dura(c.T))} ${o.q}` : `A ${c.quien} le recetaron una pastilla cada ${c.t} horas durante ${dura(c.T)}. Toma la primera al empezar y la última justo al terminar. ¿Cuántas pastillas toma?`;
    if (c.tipo === 'pastillas') return `A ${c.quien} le recetaron ${c.k} pastillas cada ${c.t} horas durante ${dura(c.T)}. Hace la primera toma al empezar y la última justo al terminar. ¿Cuántas pastillas toma en total?`;
    if (c.tipo === 'duracion') return `A ${c.quien} le recetaron ${c.P} pastillas en total: ${c.k === 1 ? 'una' : c.k} cada ${c.t} horas. ¿Cuántas horas pasan desde la primera toma hasta la última?`;
    return `A ${c.quien} le recetaron ${c.N} pastillas, una cada ${c.t} horas. Toma la primera el ${cuando(c.d0 * 24 + c.h0)}. ¿Qué día y a qué hora toma la última?`;
  }
  function datos2(c) {
    if (c.tipo === 'tomas') return otro2(c) ? [D1_INT].concat(c.T % 24 ? [] : [D2_DIA]) : [D2_TOMA, D2_DIA];
    if (c.tipo === 'pastillas') return [D2_TOMA, D2_DIA];
    if (c.tipo === 'duracion') return [D2_TOMA, D1_INT];
    return [D2_TOMA, D2_DIA, D2_SEM];
  }
  function fig2(c) {
    const w = palabras2(c);
    if (c.tipo === 'tomas' || c.tipo === 'pastillas') return fig({ filas: [{ icono: w.icono, n: c.N, cada: c.t, corta: true,
      bajo: [{ x: 0, t: '0 h' }, { x: c.t, t: `${c.t} h` }, { x: c.T, t: `${c.T} h` }], rotulo: c.tipo === 'pastillas' ? `Cada dibujo es una toma de ${c.k} pastillas` : undefined, total: c.tipo === 'pastillas' ? '¿cuántas pastillas?' : `¿cuánt${w.uno === 'riego' ? 'os' : 'as'} ${w.varios}?` }] });
    if (c.tipo === 'duracion') return fig({ filas: [{ icono: 'pastilla', n: c.N, cada: c.t, corta: c.N > 9, arcos: true, numeros: true, rotArco: `${c.t} h`, rotulo: c.k > 1 ? `Cada dibujo es una toma de ${c.k} pastillas` : undefined, total: '?' }] });
    return fig({ filas: [{ icono: 'pastilla', n: c.N, cada: c.t, corta: c.N > 9, arcos: true, numeros: true, rotArco: `${c.t} h`, total: '¿cuándo es la última?' }] });
  }
  function opciones2(c) {
    const w = palabras2(c), q = c.T / c.t, fem = w.uno !== 'riego';
    if (c.tipo === 'tomas') {
      const D = c.T / 24;
      return opcionesNum(c.N, [
        { id: 'intervalos', valor: q, error: 'RMP1', siFuera: `Bien: en ${c.T} h caben ${q} intervalos de ${c.t} h. Pero ese es el número de intervalos: ${fem ? 'las' : 'los'} ${w.varios} son un${fem ? 'a' : 'o'} más, ${fem ? 'la' : 'el'} del inicio.` },
        entero(D) && D >= 2 && { id: 'por-dia', valor: (24 / c.t + 1) * D, error: 'FS-E05', siFuera: `Bien ${fem ? 'las' : 'los'} ${24 / c.t + 1} ${w.varios} de un día. Pero multiplicaste por los ${D} días: ${24 / c.t + 1} × ${D} = ${(24 / c.t + 1) * D}; ${fem ? 'la' : 'el'} que cierra un día abre el siguiente, y se cuenta una sola vez.` },
        { id: 'menos-uno', valor: q - 1, error: 'FS-E07', siFuera: `Bien los ${q} intervalos de ${c.t} h. Pero quitaste 1 en vez de agregarlo: hay un${fem ? 'a' : ''} ${w.uno} más que intervalos, no un${fem ? 'a' : 'o'} menos.` },
        { id: 'mas-dos', valor: q + 2, error: 'FS-E02', siFuera: `Bien los ${q} intervalos de ${c.t} h. Pero agregaste 2, uno por cada punta: a los intervalos se les suma solo 1, por ${fem ? 'la primera' : 'el primero'}.` },
      ], v => num(v));
    }
    if (c.tipo === 'pastillas') return opcionesNum(c.valor, [
      { id: 'sin-primera', valor: c.k * q, error: 'FS-E08', siFuera: `Bien las ${c.k} pastillas por toma. Pero contaste ${q} tomas, una por intervalo: ${c.k} × ${q} = ${c.k * q}; falta la primera toma, la de la hora 0.` },
      { id: 'tomas', valor: c.N, error: 'FS-E09', siFuera: `Bien: son ${q} intervalos y ${c.N} tomas. Pero en cada toma van ${c.k} pastillas: ${c.N} es el número de tomas, no el de pastillas.` },
      { id: 'suma-una', valor: c.k * q + 1, error: 'FS-E08', siFuera: `Bien las ${c.k * q} pastillas de ${q} tomas. Pero por la primera toma agregaste 1 pastilla: ${c.k * q} + 1 = ${c.k * q + 1}; esa toma también trae ${c.k}.` },
      { id: 'mas-dos', valor: c.k * (q + 2), error: 'FS-E02', siFuera: `Bien las ${c.k} pastillas por toma. Pero contaste ${q + 2} tomas, dos más que intervalos: ${c.k} × ${q + 2} = ${c.k * (q + 2)}; las tomas son solo una más.` },
    ], v => num(v));
    if (c.tipo === 'duracion') return opcionesNum(c.valor, [
      { id: 'por-toma', valor: c.N * c.t, error: 'RMP1', siFuera: `Bien las ${c.N} tomas. Pero contaste un intervalo por toma: ${c.N} × ${c.t} = ${c.N * c.t} h; entre ${c.N} tomas hay ${c.N - 1} intervalos.` },
      c.k > 1 && { id: 'pastillas', valor: (c.P - 1) * c.t, error: 'FS-E09', siFuera: `Bien quitar 1 para contar intervalos. Pero usaste las ${c.P} pastillas como si fueran tomas: ${c.P - 1} × ${c.t} = ${(c.P - 1) * c.t} h; son ${c.N} tomas de ${c.k} pastillas.` },
      { id: 'uno-mas', valor: (c.N + 1) * c.t, error: 'FS-E02', siFuera: `Bien multiplicar por las ${c.t} h de cada intervalo. Pero contaste ${c.N + 1} intervalos, con uno antes y otro después: ${c.N + 1} × ${c.t} = ${(c.N + 1) * c.t} h; entre ${c.N} tomas hay ${c.N - 1}.` },
      { id: 'numero', valor: c.N - 1, error: 'FS-E03', siFuera: `Bien: entre ${c.N} tomas hay ${c.N - 1} intervalos. Pero ese es el número de intervalos, no el tiempo: falta multiplicarlo por las ${c.t} h de cada uno.` },
    ], v => `${num(v)} h`);
    const h = c.valor, ini = c.d0 * 24 + c.h0;
    return opcionesTexto(cuando(h), [
      { id: 'por-toma', texto: cuando(ini + c.N * c.t), error: 'RMP1', siFuera: `Bien avanzar de ${c.t} en ${c.t} horas. Pero avanzaste ${c.N} intervalos, uno por pastilla: entre ${c.N} tomas hay ${c.N - 1}, y son ${c.T} horas, no ${c.N * c.t}.` },
      { id: 'dia-de-mas', texto: cuando(h + 24), error: 'FS-E13', siFuera: `Bien las ${c.T} horas desde la primera toma. Pero al pasarlas a días contaste el ${DIAS7[c.d0]} como un día ya cumplido, y llegaste un día después.` },
      { id: 'dos-menos', texto: cuando(ini + (c.N - 2) * c.t), error: 'FS-E07', siFuera: `Bien quitar 1 para contar intervalos. Pero lo quitaste dos veces: avanzaste ${c.N - 2} intervalos, y entre ${c.N} tomas hay ${c.N - 1}.` },
    ]);
  }
  function sol2(c) {
    const w = palabras2(c), q = c.T / c.t, fem = w.uno !== 'riego';
    if (c.tipo === 'tomas') return { texto: `En ${c.T} h caben ${q} intervalos de ${c.t} h. ${May(fem ? 'las' : 'los')} ${w.varios} son un${fem ? 'a' : 'o'} más: ${fem ? 'la' : 'el'} de la hora 0, que no espera ningún intervalo.`, ecuacion: [NN, ` = ${c.T} ÷ ${c.t} + 1 = `, F(num(c.N))] };
    if (c.tipo === 'pastillas') return { texto: `En ${c.T} h caben ${q} intervalos de ${c.t} h, así que hay ${c.N} tomas, con la de la hora 0. En cada una van ${c.k} pastillas.`, ecuacion: [`${c.k} × (${c.T} ÷ ${c.t} + 1) = ${c.k} × ${c.N} = `, F(num(c.valor))] };
    if (c.tipo === 'duracion') return { texto: `${c.k === 1 ? `Son ${c.N} tomas` : `Las ${c.P} pastillas, de ${c.k} en ${c.k}, son ${c.N} tomas`}. Entre ${c.N} tomas hay ${c.N - 1} intervalos de ${c.t} h.`, ecuacion: [TT, ` = ${c.N - 1} × ${c.t} = `, F(`${c.T} h`)] };
    const dd = Math.floor(c.T / 24), hh = c.T % 24;
    return { texto: `Entre ${c.N} tomas hay ${c.N - 1} intervalos de ${c.t} h: ${c.T} horas, que son ${dd ? pl(dd, 'día', 'días') : ''}${dd && hh ? ' y ' : ''}${hh ? pl(hh, 'hora', 'horas') : ''} después de la primera toma.`, ecuacion: [TT, ` = ${c.N - 1} × ${c.t} = ${c.T} h  →\u00a0`, F(cuando(c.valor))] };
  }
  function pasos2(c) {
    const w = palabras2(c), q = c.T / c.t, fem = w.uno !== 'riego';
    const regla = { tipo: 'regla', texto: 'Con un suceso al empezar y otro al terminar, los sucesos son uno más que los intervalos; y entre N sucesos hay N − 1 intervalos.', ecuacion: [NN, ' = ', TT, ' ÷ ', TI, ' + 1'] };
    if (c.tipo === 'tomas' || c.tipo === 'pastillas') {
      const ps = [
        { tipo: 'pide', texto: c.tipo === 'pastillas' ? 'Piden el total de pastillas.' : `Piden cuánt${fem ? 'a' : 'o'}s ${w.varios} hay.` },
        { tipo: 'datos', texto: `Un${fem ? 'a' : ''} ${w.uno} cada ${c.t} h durante ${c.T} h, con un${fem ? 'a' : 'o'} al empezar y otr${fem ? 'a' : 'o'} al terminar${c.tipo === 'pastillas' ? `; ${c.k} pastillas por toma` : ''}.` }, regla,
        { tipo: 'cuentas', texto: `Los intervalos de ${c.t} h que caben en ${c.T} h.`, ecuacion: [`${c.T} ÷ ${c.t} = ${q} intervalos`] },
        { tipo: 'cuentas', texto: `${May(fem ? 'las' : 'los')} ${w.varios} son un${fem ? 'a' : 'o'} más: ${fem ? 'la' : 'el'} de la hora 0.`, ecuacion: [NN, ` = ${q} + 1 = `, c.tipo === 'pastillas' ? `${c.N} tomas` : F(num(c.N))] }];
      if (c.tipo === 'pastillas') ps.push({ tipo: 'cuentas', texto: `En cada toma van ${c.k} pastillas, también en la primera.`, ecuacion: [`${c.k} × ${c.N} = `, F(num(c.valor))] });
      else ps.push({ tipo: 'sentido', texto: `Comprobación: ${c.N} ${w.varios} tienen ${c.N - 1} intervalos de ${c.t} h, que dan las ${c.T} h.` });
      return ps;
    }
    if (c.tipo === 'duracion') return [
      { tipo: 'pide', texto: 'Piden las horas desde la primera toma hasta la última.' },
      { tipo: 'datos', texto: `Son ${c.P} pastillas, ${c.k === 1 ? 'una' : c.k} por toma, con ${c.t} h entre dos tomas.` }, regla,
      { tipo: 'cuentas', texto: 'Primero, las tomas.', ecuacion: [NN, ` = ${c.P} ÷ ${c.k} = ${c.N} tomas`] },
      { tipo: 'cuentas', texto: `Entre ${c.N} tomas hay ${c.N - 1} intervalos de ${c.t} h.`, ecuacion: [TT, ` = ${c.N - 1} × ${c.t} = `, F(`${c.T} h`)] },
      { tipo: 'sentido', texto: `Comprobación: no son ${c.N * c.t} h, porque después de la última toma ya no se espera ningún intervalo.` }];
    return [
      { tipo: 'pide', texto: 'Piden el día y la hora de la última toma.' },
      { tipo: 'datos', texto: `Son ${c.N} tomas, una cada ${c.t} h, y la primera es el ${cuando(c.d0 * 24 + c.h0)}.` }, regla,
      { tipo: 'cuentas', texto: `Entre ${c.N} tomas hay ${c.N - 1} intervalos de ${c.t} h.`, ecuacion: [TT, ` = ${c.N - 1} × ${c.t} = ${c.T} h`] },
      { tipo: 'cuentas', texto: `Esas horas se cuentan desde el ${cuando(c.d0 * 24 + c.h0)}: cada 24 h es un día más.`, ecuacion: [`${c.T} = 24 × ${Math.floor(c.T / 24)} + ${c.T % 24}  →\u00a0`, F(cuando(c.valor))] },
      { tipo: 'sentido', texto: `Comprobación: con ${c.N} intervalos, uno por pastilla, la cuenta se pasaría ${c.t} h.` }];
  }
  const resp2 = c => (c.tipo === 'fin' ? [F(cuando(c.valor))] : c.tipo === 'duracion' ? [F(`${num(c.valor)} h`)] : c.tipo === 'pastillas' ? [F(`${num(c.valor)} pastillas`)] : [F(`${num(c.valor)} ${otro2(c) ? palabras2(c).varios : 'pastillas'}`)]);
  const dibujoJ2 = v => fig({ cabecera: { objeto: 'pastilla', t: 'Una pastilla cada cierto tiempo' }, max: 24,
    filas: [{ icono: 'pastilla', n: 24 / v.t + 1, cada: v.t, arcos: true, numeros: true, rotArco: `t = ${v.t} h`, total: 'T = 24 h' }] });
  const tira72 = o => [Object.assign({ icono: 'pastilla', n: 10, cada: 8, bajo: [{ x: 0, t: '0 h' }, { x: 72, t: '72 h' }] }, o)];
  const tomasIdea = {
    id: 'tomas-cada-t',
    titulo: 'La primera toma también cuenta',
    pregunta: '¿Cuántas tomas hay si se toma una cada cierto tiempo?',
    temas: ['Pastillas y recetas'],
    pieza: PZ,
    aprendizaje: 'Con toma al empezar y al terminar, las tomas son los intervalos más una; el total es tomas por pastillas de cada toma.',
    actividad: 'Cambiar cada cuántas horas se toma una pastilla y contar las tomas de un día.',
    lee: {
      tarjetas: [
        { titulo: 'Una receta en la tira', texto: 'Una receta dice cada cuánto se toma una pastilla: esa es su frecuencia. Cada toma es un suceso, y se dibuja en la tira del tiempo a la hora que le toca.',
          pieza: PZ, dibujo: fig({ cabecera: { objeto: 'pastilla', t: 'Una pastilla cada 12 horas' }, max: 24, filas: [{ icono: 'pastilla', n: 3, cada: 12, bajo: [{ x: 0, t: '0 h' }, { x: 12, t: '12 h' }, { x: 24, t: '24 h' }] }] }) },
        { titulo: 'Dónde empieza la cuenta', texto: 'El tratamiento empieza con la primera toma: esa es la hora 0. En esta idea también hay una toma justo al terminar el tiempo del tratamiento.' },
        { titulo: 'Las letras', texto: [NN, ' es el número de tomas, ', TI, ' son las horas entre una toma y la siguiente, T es el tiempo desde la primera toma hasta la última y k, las pastillas de cada toma.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cada cuántas horas se toma la pastilla. Compara cuántas veces cabe ese intervalo en las 24 horas con el número de pastillas dibujadas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una pastilla al empezar y luego una cada cierto número de horas, durante 24 horas. Cambia ese número y cuenta las tomas.',
      mision: {
        texto: 'Haz que en las 24 horas haya exactamente 5 tomas.',
        logrado: v => v.t === 6,
        bien: ['Cada 6 horas hay tomas en las horas 0, 6, 12, 18 y 24: 5 tomas.'],
      },
      voz: 'Compara las pastillas con los tramos.',
      leyenda: [
        { s: NN, t: 'el número de tomas (naranja)' },
        { s: TI, t: 'las horas entre dos tomas (turquesa)' },
        { s: TT, t: 'de la primera toma a la última' },
      ],
      controles: [{ id: 't', etiqueta: 'Cada', opciones: [2, 3, 4, 6, 8, 12].map(x => ({ valor: x, texto: `${x} h` })), inicio: 4, color: 'c-i' }],
      dibujo: v => dibujoJ2(v),
      lectura: v => [`Cada ${v.t} h en 24 h: ${24 / v.t} intervalos y `, NN, ` = ${24 / v.t + 1} tomas`],
      minimo: 3,
    },
    predice: {
      pregunta: 'A Luis le recetaron 2 pastillas cada 8 horas durante 3 días completos. Hace la primera toma al empezar y la última justo al terminar. ¿Cuántas pastillas toma en total?',
      datos: [D2_DIA, D2_TOMA],
      voz: 'Piensa en la toma de la hora 0.',
      opciones: [
        { id: 'sin-primera', texto: '18', error: 'FS-E08', siFuera: 'Bien las 2 pastillas por toma. Pero contaste 9 tomas, una por cada intervalo de 8 h: 2 × 9 = 18; falta la primera toma, la de la hora 0.' },
        { id: 'tomas', texto: '10', error: 'FS-E09', siFuera: 'Bien: son 9 intervalos y 10 tomas. Pero en cada toma van 2 pastillas: 10 es el número de tomas, no el de pastillas.' },
        { id: 'c', texto: '20', correcta: true },
        { id: 'suma-una', texto: '19', error: 'FS-E08', siFuera: 'Bien las 18 pastillas de 9 tomas. Pero por la primera toma agregaste 1 pastilla: 18 + 1 = 19; esa toma también trae 2.' },
      ],
      dibujo: fig({ filas: [{ icono: 'pastilla', n: 10, cada: 8, corta: true, bajo: [{ x: 0, t: '0 h' }, { x: 8, t: '8 h' }, { x: 72, t: '72 h' }], rotulo: 'Cada dibujo es una toma de 2 pastillas', total: '¿cuántas pastillas?' }] }),
      revelar: fig({ filas: tira72({ arcos: true, numeros: false, total: { t: '10 tomas: 20 pastillas', papel: 'seguro' } }) }),
      coincide: 'Coincide: en 72 horas hay 9 intervalos de 8 horas y 10 tomas, y cada toma trae 2 pastillas.',
      noCoincide: 'Revisemos cuántas tomas hay, empezando por la de la hora 0.',
    },
    mira: {
      haz: ['Reparte las 72 horas', 'Cuenta la toma de la hora 0', 'Pon 2 pastillas por toma'],
      pieza: PZ,
      datos: { filas: [
        tira72({ total: '3 días' }),
        tira72({ arcos: true, rotArco: '8 h', total: '72 h: 9 intervalos' }),
        tira72({ arcos: true, rotArco: '8 h', total: '9 intervalos, 10 tomas' }),
        tira72({ arcos: true, rotArco: '8 h', total: { t: '10 tomas: 20 pastillas', papel: 'seguro' } }),
      ] },
      voz: 'Primero, todo en horas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Tres días completos son 72 horas, desde la primera toma hasta la última.', ecuacion: [TT, ' = 3 × 24 = 72 h'] },
        { estado: { corte: 1 }, texto: 'En 72 horas caben 9 intervalos de 8 horas.', ecuacion: ['72 ÷ 8 = 9 intervalos'] },
        { estado: { corte: 2 }, texto: 'Las tomas son una más que los intervalos: la primera se hace en la hora 0, antes de cualquier intervalo.', ecuacion: [NN, ' = 9 + 1 = 10 tomas'] },
        { estado: { corte: 3 }, texto: 'En cada toma van 2 pastillas, también en la primera.', ecuacion: ['2 × 10 = ', F('20 pastillas')] },
      ],
    },
    regla: {
      texto: 'Si hay un suceso al empezar y otro al terminar un tiempo T, y entre dos seguidos pasa t, los intervalos son T ÷ t y los sucesos, uno más. Si en cada suceso van k unidades, el total es k por el número de sucesos, con el primero incluido.',
      ecuacion: [NN, ' = ', TT, ' ÷ ', TI, ' + 1'],
      dibujo: fig({ filas: tira72({ arcos: true, rotArco: 't', total: 'T: 9 intervalos, 10 tomas' }) }),
      condicion: 'hay un suceso justo al empezar, todos los intervalos duran lo mismo y T ÷ t es exacto; si no lo es, se cuentan solo los intervalos completos, sin lo que sobra, y se suma 1.',
      voz: 'Los intervalos, y uno más.',
    },
    // En el mundo. Comité Olímpico Internacional: Atenas 1896, Juegos de la I Olimpiada; París 2024, de la XXXIII; Los
    // Ángeles 2028, de la XXXIV (consulta del 10 dic 2026). (2024 − 1896) ÷ 4 + 1 = 33 y (2028 − 1896) ÷ 4 + 1 = 34.
    mundo: {
      hecho: 'París 2024 fue la Olimpiada número 33',
      parrafos: [
        'Los Juegos Olímpicos de verano se cuentan desde los de Atenas, en 1896, y hay una Olimpiada cada 4 años. De 1896 a 2024 pasaron 128 años, que son 32 intervalos de 4 años.',
        'Con 32 intervalos hay 33 Olimpiadas, porque la de Atenas abre la cuenta antes del primer intervalo. Por eso el nombre oficial de París 2024 fue Juegos de la XXXIII Olimpiada, con el 33 escrito en números romanos.',
      ],
      pregunta: {
        texto: 'Los siguientes Juegos son los de Los Ángeles, en 2028. ¿Qué número de Olimpiada les toca?',
        opciones: [
          { id: 'c', texto: '34', correcta: true },
          { id: 'intervalos', texto: '33', error: 'RMP1', siFuera: 'Bien los 33 intervalos: de 1896 a 2028 pasan 132 años, de 4 en 4. Pero las Olimpiadas son una más que los intervalos: la de 1896 también cuenta.' },
          { id: 'mas-dos', texto: '35', error: 'FS-E02', siFuera: 'Bien los 33 intervalos de 4 años. Pero agregaste 2, uno por cada punta: a los intervalos se les suma solo 1, por la primera Olimpiada.' },
        ],
        porque: 'De 1896 a 2028 pasan 132 años, que son 33 intervalos de 4 años. Las Olimpiadas son una más, porque la primera está al inicio de la cuenta.',
      },
      fuente: 'Comité Olímpico Internacional: Atenas 1896, I Olimpiada; París 2024, XXXIII; Los Ángeles 2028, XXXIV.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso2(r, TIPOS2[s % 4], 'resuelve');
        return { enunciado: enun2(c), datos: datos2(c), dibujo: fig2(c), pasos: pasos2(c), respuesta: resp2(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 4): 0 cuántas tomas · 1 cuántas pastillas · 2 cuánto dura · 3 cuándo es la última.
    ahoraTu: {
      pieza: PZ,
      voz: 'Intervalos primero; después, uno más.',
      generar(s) {
        const r = azar(s), tipo = TIPOS2[s % 4];
        const { c, ops } = conOpciones(() => caso2(r, tipo, 'ahora'), opciones2);
        return { pregunta: enun2(c), datos: datos2(c), dibujo: fig2(c), opciones: ops, solucion: sol2(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La primera toma también cuenta» ----------
  // Los diez primeros salen del motor de la práctica (resolver2), con lo que deben dar. Aparte (cuentas.py): 1 → 5 · 2 → 4
  // · 3 → 9 · 4 → 54 h · 5 → 9 · 6 → 10 · 7 → 21 · 8 → 40 h · 9 → martes 8:00 · 10 → 26 · 11 → 16 (B) · 12 → jueves
  // 22:00 (C) · 13 → S/ 42 (D) · 14 → 10 (E) · 15 → 96 h (A).
  function ej2(nivel, titulo, c, espera) {
    c.cual = c.cual || 'ahora';
    const clave = `${c.tipo}|${c.T || 0}|${c.t}|${c.k || 0}|${c.P || c.N || 0}|${c.h0 || 0}`;
    Object.assign(c, resolver2(c));
    const ps = pasos2(c).filter(p => p.tipo === 'cuentas').map(p => ({ texto: p.texto, ecuacion: p.ecuacion }));
    return ejemplo({ nivel, titulo, caso: clave, valor: c.valor, espera,
      enunciado: enun2(c), datos: datos2(c), figura: fig2(c), solucion: nivel === 1 ? [sol2(c)] : ps, respuesta: resp2(c) });
  }
  const EJEMPLOS_TOM = [
    ej2(1, 'Una ronda cada 3 horas', { tipo: 'tomas', T: 12, t: 3, k: 1, otro: 0 }, 5),
    ej2(1, 'Una pastilla cada 8 horas', { tipo: 'tomas', T: 24, t: 8, k: 1, quien: 'Carmen' }, 4),
    ej2(1, 'Dos días de pastillas', { tipo: 'tomas', T: 48, t: 6, k: 1, quien: 'Julio' }, 9),
    ej2(1, 'Diez pastillas, ¿cuántas horas?', { tipo: 'duracion', P: 10, k: 1, t: 6, quien: 'Rosa' }, 54),
    ej2(1, 'El riego del vivero', { tipo: 'tomas', T: 24, t: 3, k: 1, otro: 0, cual: 'resuelve' }, 9),
    ej2(2, 'Dos pastillas por toma', { tipo: 'pastillas', T: 96, t: 12, k: 2, quien: 'Ana' }, 18),
    ej2(2, 'Tres pastillas cada 12 horas', { tipo: 'pastillas', T: 72, t: 12, k: 3, quien: 'Beto' }, 21),
    ej2(2, 'Doce pastillas, de dos en dos', { tipo: 'duracion', P: 12, k: 2, t: 8, quien: 'Luis' }, 40),
    ej2(2, 'La última toma', { tipo: 'fin', N: 5, t: 6, d0: 0, h0: 8, quien: 'Carmen' }, 32),
    ej2(2, 'Cuatro días de tratamiento', { tipo: 'pastillas', T: 96, t: 8, k: 2, quien: 'Rosa' }, 26),
    ejemplo({ nivel: 3, titulo: 'Dos medicamentos a la vez', caso: 'dos|48|6|8', letra: 'B', valor: (48 / 6 + 1) + (48 / 8 + 1), espera: 16,
      enunciado: 'A Inés le recetaron una pastilla A cada 6 horas y una pastilla B cada 8 horas, durante 2 días. Empieza con las dos a la vez y hace la última toma justo al terminar. ¿Cuántas pastillas toma en total?',
      datos: [D2_TOMA, D2_DIA], figura: fig({ max: 48, filas: [{ icono: 'pastilla', n: 9, cada: 6, corta: true, rotulo: 'A: cada 6 h' }, { icono: 'pastilla', n: 7, cada: 8, corta: true, papel: 'factor', rotulo: 'B: cada 8 h' }] }),
      alternativas: ['14', '16', '15', '18'], correcta: '16',
      solucion: [{ texto: 'Dos días son 48 horas. De la pastilla A hay 8 intervalos y una toma más.', ecuacion: ['48 ÷ 6 + 1 = 9'] },
        { texto: 'De la pastilla B hay 6 intervalos y una toma más. Después se suman las dos cuentas.', ecuacion: ['48 ÷ 8 + 1 = 7  →\u00a09 + 7 = ', F('16')] }],
      explica: ['14 olvida la primera toma de cada pastilla (8 + 6); 15 la suma solo una vez.', '18 le suma 2 a cada cuenta, una por cada punta.'],
      respuesta: [{ negrita: 'B' }, ', ', F('16 pastillas')] }),
    ejemplo({ nivel: 3, titulo: 'Día y hora del final', caso: 'fin|0|8|0|12|6', letra: 'C', valor: cuando(6 + 11 * 8), espera: 'jueves a las 22:00',
      enunciado: 'A Tomás le recetaron 12 pastillas, una cada 8 horas. Toma la primera el lunes a las 6:00. ¿Qué día y a qué hora toma la última?',
      datos: [D2_TOMA, D2_DIA, D2_SEM], figura: fig({ filas: [{ icono: 'pastilla', n: 12, cada: 8, corta: true, arcos: true, numeros: true, rotArco: '8 h', total: '¿cuándo es la última?' }] }),
      alternativas: ['viernes a las 6:00', 'jueves a las 14:00', 'jueves a las 22:00', 'viernes a las 14:00'], correcta: 'jueves a las 22:00',
      solucion: [{ texto: 'Entre 12 tomas hay 11 intervalos de 8 horas.', ecuacion: [TT, ' = 11 × 8 = 88 h'] },
        { texto: 'Son 3 días y 16 horas después del lunes a las 6:00: tres días llevan al jueves a las 6:00, y 16 horas más, a las 22:00.', ecuacion: ['88 = 24 × 3 + 16  →\u00a0', F('jueves a las 22:00')] }],
      explica: ['«Viernes a las 6:00» avanza 12 intervalos, uno por pastilla (96 h); «viernes a las 14:00» avanza 13.', '«Jueves a las 14:00» avanza solo 10 intervalos.'],
      respuesta: [{ negrita: 'C' }, ', ', F('jueves a las 22:00')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que cuesta el tratamiento', caso: 'costo|48|8|3', letra: 'D', valor: 3 * (48 / 8 + 1) * 2, espera: 42,
      enunciado: 'A Paola le recetaron 3 pastillas cada 8 horas durante 2 días completos, con una toma al empezar y otra justo al terminar. Cada pastilla cuesta S/ 2. ¿Cuánto gasta en pastillas?',
      datos: [D2_TOMA, D2_DIA], figura: fig({ filas: [{ icono: 'pastilla', n: 7, cada: 8, corta: true, bajo: [{ x: 0, t: '0 h' }, { x: 8, t: '8 h' }, { x: 48, t: '48 h' }], rotulo: 'Cada dibujo es una toma de 3 pastillas', total: '¿cuántas pastillas?' }] }),
      alternativas: ['S/ 36', 'S/ 14', 'S/ 48', 'S/ 42'], correcta: 'S/ 42',
      solucion: [{ texto: 'En 48 horas hay 6 intervalos de 8 horas y 7 tomas, de 3 pastillas cada una.', ecuacion: ['3 × (48 ÷ 8 + 1) = 21 pastillas'] },
        { texto: 'Cada pastilla cuesta S/ 2.', ecuacion: ['21 × 2 = ', F('S/ 42')] }],
      explica: ['S/ 36 cuenta 6 tomas, sin la primera (18 pastillas); S/ 48 cuenta 8 tomas.', 'S/ 14 cobra una pastilla por toma: 7 tomas por S/ 2.'],
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 42')] }),
    ejemplo({ nivel: 3, titulo: 'Cuando no hay riego al final', caso: 'piso|48|5', letra: 'E', valor: Math.floor(48 / 5) + 1, espera: 10,
      enunciado: 'Un aspersor riega una chacra cada 5 horas, y el primer riego es en la hora 0. ¿Cuántos riegos hace en 48 horas?',
      datos: [D1_INT], figura: fig({ max: 48, filas: [{ icono: 'gota', tiempos: [0, 5, 10], sigue: true, arcos: true, rotArco: '5 h', bajo: [{ x: 0, t: '0 h' }, { x: 48, t: '48 h' }] }] }),
      alternativas: ['9', '11', '9,6', '10,6', '10'], correcta: '10',
      solucion: [{ texto: 'En 48 horas caben 9 intervalos completos de 5 horas, y sobran 3 horas en las que ya no hay riego.', ecuacion: ['48 = 5 × 9 + 3'] },
        { texto: 'Los riegos son uno más que los intervalos completos: el último es en la hora 45.', ecuacion: [NN, ' = 9 + 1 = ', F('10')] }],
      explica: ['9 da los intervalos completos, sin el riego de la hora 0; 11 redondea 9,6 hacia arriba antes de sumar 1.', '9,6 y 10,6 dejan la división con decimales, pero un riego no se hace por partes.'],
      respuesta: [{ negrita: 'E' }, ', ', F('10 riegos')] }),
    ejemplo({ nivel: 3, titulo: 'Las mismas pastillas, otro ritmo', caso: 'ritmo|72|6|8', letra: 'A', valor: (72 / 6 + 1 - 1) * 8, espera: 96,
      enunciado: 'Ana toma una pastilla cada 6 horas y su tratamiento dura 3 días completos, de la primera toma a la última. Beto tiene la misma cantidad de pastillas, pero toma una cada 8 horas. ¿Cuánto dura el tratamiento de Beto?',
      datos: [D2_TOMA, D2_DIA],
      alternativas: ['96 h', '104 h', '72 h', '88 h'], correcta: '96 h',
      solucion: [{ texto: 'Ana: 72 horas son 12 intervalos de 6 horas, así que tiene 13 pastillas.', ecuacion: [NN, ' = 72 ÷ 6 + 1 = 13'] },
        { texto: 'Beto: entre 13 tomas hay 12 intervalos, ahora de 8 horas.', ecuacion: [TT, ' = 12 × 8 = ', F('96 h')] }],
      explica: ['104 h cuenta 13 intervalos, uno por pastilla; 88 h parte de 12 pastillas, sin la primera de Ana.', '72 h cree que el tratamiento dura lo mismo aunque cambie el ritmo.'],
      respuesta: [{ negrita: 'A' }, ', ', F('96 h')] }),
  ];
  tomasIdea.ejemplos = EJEMPLOS_TOM;
  juntar('tomas-cada-t', EJEMPLOS_TOM, ['tomas|24|6|1|0|0', 'pastillas|72|8|2|0|0']);

  // ====================================================================================================================
  // ---------- Idea 3: volver a coincidir ----------
  // Objeto de la primera pantalla: dos rutas de combi que salen del mismo paradero, cada una en su tira. Cambia: cada
  // cuánto sale la ruta B. · Permanece: la ruta A cada 4 min, y las dos salen juntas al inicio. · Progresa: las salidas
  // que coinciden. · Se reserva: cuántas veces coinciden en un tramo (Predice). · Debe verse: coinciden en los múltiplos
  // de los dos, y el primero puede llegar antes que el producto.
  const D3_MULT = 'Múltiplos de un número: lo que da al multiplicarlo por 1, 2, 3 y así.';
  const D3_HORA = '1 h = 60 min.';
  const D3_JUNTOS = 'Los sucesos empiezan a la vez y cada uno mantiene su ritmo.';
  const PARES3 = [[6, 9], [6, 10], [8, 10], [8, 12], [9, 12], [10, 12], [10, 15], [12, 15], [12, 18], [15, 20], [12, 16], [9, 15], [6, 15], [10, 25], [15, 25], [14, 21], [20, 30], [6, 8], [4, 6], [4, 10]];
  const TRIOS3 = [[4, 6, 9], [6, 8, 12], [4, 6, 10], [6, 9, 12], [6, 10, 15], [8, 12, 18], [4, 10, 12], [3, 4, 6], [6, 8, 9], [10, 12, 15], [4, 5, 6], [6, 9, 15]];
  // Quiénes coinciden: A y B (y C), la unidad de tiempo y el verbo de coincidir.
  const CTX3 = {
    combis: { u: 'min', uno: 'minuto', varios: 'minutos', icono: 'combi', A: 'la ruta A', B: 'la ruta B', C: 'la ruta C', rot: ['Ruta A', 'Ruta B', 'Ruta C'],
      intro: (a, b) => `En un paradero, la ruta A sale cada ${a} minutos y la ruta B, cada ${b}.`, ahora: 'Ahora salen a la vez.', verbo: 'salir a la vez', ver3: 'salen a la vez' },
    luces: { u: 's', uno: 'segundo', varios: 'segundos', icono: 'foco', A: 'la primera luz', B: 'la segunda luz', C: 'la tercera luz', rot: ['Luz 1', 'Luz 2', 'Luz 3'],
      intro: (a, b, c) => `En una vitrina, una luz parpadea cada ${a} segundos${c ? `, otra cada ${b} y otra cada ${c}` : ` y otra cada ${b}`}.`, ahora: 'Ahora parpadean a la vez.', verbo: 'parpadear a la vez', ver3: 'parpadean a la vez' },
    alarmas: { u: 'min', uno: 'minuto', varios: 'minutos', icono: 'altavoz', A: 'la primera alarma', B: 'la segunda alarma', C: 'la tercera alarma', rot: ['Alarma 1', 'Alarma 2', 'Alarma 3'],
      intro: (a, b, c) => `En un taller, una alarma suena cada ${a} minutos${c ? `, otra cada ${b} y otra cada ${c}` : ` y otra cada ${b}`}.`, ahora: 'Ahora suenan a la vez.', verbo: 'sonar a la vez', ver3: 'suenan a la vez' },
    buses: { u: 'min', uno: 'minuto', varios: 'minutos', icono: 'combi', A: 'el bus a Puno', B: 'el bus a Cusco', C: 'el bus a Arequipa', rot: ['A Puno', 'A Cusco', 'A Arequipa'],
      intro: (a, b, c) => `Del terminal de Juliaca sale un bus a Puno cada ${a} minutos${c ? `, uno a Cusco cada ${b} y uno a Arequipa cada ${c}` : ` y uno a Cusco cada ${b}`}.`, ahora: 'Ahora salen a la vez.', verbo: 'salir a la vez', ver3: 'salen a la vez' },
    semaforos: { u: 's', uno: 'segundo', varios: 'segundos', icono: 'foco', A: 'el primer letrero', B: 'el segundo letrero', C: 'el tercer letrero', rot: ['Letrero 1', 'Letrero 2', 'Letrero 3'],
      intro: (a, b, c) => `En una avenida, un letrero se enciende cada ${a} segundos${c ? `, otro cada ${b} y otro cada ${c}` : ` y otro cada ${b}`}.`, ahora: 'Ahora se encienden a la vez.', verbo: 'encenderse a la vez', ver3: 'se encienden a la vez' },
    timbres: { u: 'min', uno: 'minuto', varios: 'minutos', icono: 'campana', A: 'el primer timbre', B: 'el segundo timbre', C: 'el tercer timbre', rot: ['Timbre 1', 'Timbre 2', 'Timbre 3'],
      intro: (a, b, c) => `En una fábrica, un timbre suena cada ${a} minutos${c ? `, otro cada ${b} y otro cada ${c}` : ` y otro cada ${b}`}.`, ahora: 'Ahora suenan a la vez.', verbo: 'sonar a la vez', ver3: 'suenan a la vez' },
  };
  CTX3.combis.tres = (a, b, c) => `De un paradero salen combis de tres rutas, A, B y C: cada ${a}, cada ${b} y cada ${c} minutos.`;
  CTX3.luces.tres = (a, b, c) => `En una vitrina parpadean tres luces: una cada ${a}, otra cada ${b} y otra cada ${c} segundos.`;
  CTX3.alarmas.tres = (a, b, c) => `En un taller suenan tres alarmas: cada ${a}, cada ${b} y cada ${c} minutos.`;
  CTX3.buses.tres = (a, b, c) => `Del terminal de Juliaca salen buses a Puno, a Cusco y a Arequipa: cada ${a}, cada ${b} y cada ${c} minutos.`;
  CTX3.semaforos.tres = (a, b, c) => `En una avenida se encienden tres letreros: cada ${a}, cada ${b} y cada ${c} segundos.`;
  CTX3.timbres.tres = (a, b, c) => `En una fábrica suenan tres timbres: cada ${a}, cada ${b} y cada ${c} minutos.`;
  const LISTA3 = { ahora: ['combis', 'luces', 'alarmas'], resuelve: ['buses', 'semaforos', 'timbres'] };
  const TIPOS3 = ['proxima', 'hora', 'cuantas', 'tres'];
  const hm = min => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
  const multiplos = (a, hasta) => Array.from({ length: Math.round(hasta / a) }, (_, k) => a * (k + 1)).join(', ');
  function resolver3(c) {
    const m = c.tipo === 'tres' ? mcm(mcm(c.a, c.b), c.c) : mcm(c.a, c.b);
    return { m, valor: c.tipo === 'hora' ? c.H * 60 + m : c.tipo === 'cuantas' ? c.T / m + 1 : m };
  }
  function caso3(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const c = { tipo, ctx: r.elegir(LISTA3[cual]) };
      // «Así se resuelve» y «Ahora tú» toman ritmos de mitades distintas de la lista: el caso resuelto no se repite al practicar.
      const mitad = l => l.filter((_, k) => (k % 2 === 0) === (cual === 'resuelve'));
      if (tipo === 'tres') [c.a, c.b, c.c] = r.elegir(mitad(TRIOS3)); else [c.a, c.b] = r.elegir(mitad(PARES3));
      if (tipo === 'hora') { c.H = r.ent(6, 9); if (CTX3[c.ctx].u !== 'min') continue; }
      if (tipo === 'cuantas') c.T = mcm(c.a, c.b) * r.ent(3, 8);
      const clave = `${tipo}|${c.a}|${c.b}|${c.c || 0}|${c.T || 0}`;
      if (usado('turnos-mcm', clave) || !lado(clave, cual)) continue;
      return Object.assign(c, resolver3(c), { clave });
    }
    throw new Error('caso3');
  }
  function enun3(c) {
    const x = CTX3[c.ctx];
    if (c.tipo === 'proxima') return `${x.intro(c.a, c.b)} ${x.ahora} ¿Dentro de cuántos ${x.varios} vuelven a ${x.verbo}?`;
    if (c.tipo === 'hora') return `${x.intro(c.a, c.b)} A las ${c.H}:00 ${x.ver3}. ¿A qué hora vuelven a ${x.verbo}?`;
    if (c.tipo === 'cuantas') return `${x.intro(c.a, c.b)} ${x.ahora} ¿Cuántas veces ${x.ver3} en los próximos ${c.T} ${x.varios}, contando esta y la del final?`;
    return `${x.tres(c.a, c.b, c.c)} ${x.ahora} ¿Dentro de cuántos ${x.varios} vuelven a ${x.verbo} ${['combis', 'luces', 'alarmas'].includes(c.ctx) ? 'las' : 'los'} tres?`;
  }
  const datos3 = c => (c.tipo === 'hora' ? [D3_MULT, D3_JUNTOS, D3_HORA] : [D3_MULT, D3_JUNTOS]);
  // La figura: las primeras veces de cada uno, antes de la primera coincidencia, y «…».
  function fig3(c) {
    const x = CTX3[c.ctx], rit = c.tipo === 'tres' ? [c.a, c.b, c.c] : [c.a, c.b], may = Math.max(...rit);
    const tope = Math.min(c.m - 1, Math.round(2.5 * may)), max = Math.max(tope, may) * 1.12;
    return fig({ max, filas: rit.map((p, k) => ({ icono: x.icono, papel: k === 0 ? 'dato' : k === 1 ? 'factor' : null, sigue: true,
      tiempos: Array.from({ length: Math.floor(Math.max(tope, p) / p) + 1 }, (_, j) => j * p).filter(t => t === 0 || t < c.m), rotulo: `${x.rot[k]}: cada ${p} ${x.u}` })) });
  }
  function opciones3(c) {
    const x = CTX3[c.ctx], a = c.a, b = c.b, m = c.m, g = mcd(a, b), u = x.u;
    if (c.tipo === 'proxima' || c.tipo === 'hora') {
      const fmt = c.tipo === 'hora' ? v => hm(c.H * 60 + v) : v => `${num(v)} ${u}`;
      return opcionesTexto(fmt(m), [
        a * b !== m && { id: 'producto', texto: fmt(a * b), error: 'FS-E10', siFuera: `Bien: ${a} × ${b} = ${a * b} es múltiplo de los dos. Pero no es el primero: antes, a los ${m} ${u}, ya ${x.ver3}.` },
        { id: 'suma', texto: fmt(a + b), error: 'FS-E11', siFuera: `Bien usar los dos ritmos. Pero los juntaste así: ${a} + ${b} = ${a + b}, y ${a + b} no es múltiplo de ${a} ni de ${b}: a los ${a + b} ${u} no le toca a ninguno.` },
        { id: 'mcd', texto: fmt(g), error: 'FS-E12', siFuera: `Bien buscar algo común a ${a} y ${b}. Pero ${g} es su mayor divisor común, no un múltiplo: a los ${pl(g, x.uno, x.varios)} todavía no le toca a ninguno de los dos.` },
        { id: 'doble', texto: fmt(2 * m), error: 'FS-E08', siFuera: `Bien: a los ${2 * m} ${u} también ${x.ver3}. Pero esa es la segunda vez: la primera es a los ${m} ${u}.` },
      ]);
    }
    if (c.tipo === 'cuantas') {
      const q = c.T / m;
      return opcionesNum(q + 1, [
        { id: 'sin-primera', valor: q, error: 'FS-E08', siFuera: `Bien: coinciden cada ${m} ${u}, y en ${c.T} ${u} hay ${q} intervalos de ${m}. Pero las veces son una más que los intervalos: la de ahora también cuenta.` },
        { id: 'producto', valor: Math.floor(c.T / (a * b)) + 1, error: 'FS-E10', siFuera: `Bien contar también la vez de ahora. Pero contaste una coincidencia cada ${a * b} ${u}, el producto de ${a} por ${b}; coinciden antes, cada ${m}.` },
        { id: 'uno-solo', valor: c.T / a + 1, error: 'FS-E14', siFuera: `Bien contar también la vez de ahora. Pero dividiste entre ${a}: esas son todas las veces de ${x.A}, y solo algunas son a la vez con ${x.B}.` },
        { id: 'menos-uno', valor: q - 1, error: 'FS-E07', siFuera: `Bien los ${q} intervalos de ${m} ${u}. Pero quitaste 1 en vez de agregarlo: las veces son una más que los intervalos.` },
      ], v => num(v));
    }
    const cc = c.c, mab = mcm(a, b), s = a + b + cc;
    return opcionesNum(m, [
      mab !== m && { id: 'dos', valor: mab, error: 'FS-E15', siFuera: `Bien: ${x.A} y ${x.B} coinciden a los ${mab} ${u}. Pero falta ${x.C}: ${mab} no es múltiplo de ${cc}.` },
      { id: 'producto', valor: a * b * cc, error: 'FS-E10', siFuera: `Bien: ${a} × ${b} × ${cc} = ${a * b * cc} es múltiplo de los tres. Pero no es el primero: antes, a los ${m} ${u}, ya coinciden.` },
      s % m !== 0 && { id: 'suma', valor: s, error: 'FS-E11', siFuera: `Bien usar los tres ritmos. Pero los juntaste así: ${a} + ${b} + ${cc} = ${s}, y ${s} no es múltiplo de los tres a la vez.` },
      { id: 'doble', valor: 2 * m, error: 'FS-E08', siFuera: `Bien: a los ${2 * m} ${u} también coinciden los tres. Pero esa es la segunda vez: la primera es a los ${m} ${u}.` },
    ], v => `${num(v)} ${u}`);
  }
  function sol3(c) {
    const x = CTX3[c.ctx], a = c.a, b = c.b, m = c.m, u = x.u;
    const listas = `Múltiplos de ${a}: ${multiplos(a, m)}. Múltiplos de ${b}: ${multiplos(b, m)}. El primero que está en las dos listas es ${m}.`;
    if (c.tipo === 'proxima') return { texto: listas, ecuacion: ['MCM(', O(a), ', ', I(b), ') = ', F(`${m} ${u}`)] };
    if (c.tipo === 'hora') return { texto: `${listas} Son ${m} minutos después de las ${c.H}:00.`, ecuacion: [`${c.H}:00 + ${m} min  →\u00a0`, F(hm(c.valor))] };
    if (c.tipo === 'cuantas') return { texto: `Coinciden cada ${m} ${u}: el menor múltiplo de ${a} y de ${b} a la vez. Los ${c.T} ${u} se parten en intervalos de ${m}, y las veces son una más.`, ecuacion: [`${c.T} ÷ ${m} + 1 = `, F(num(c.valor))] };
    const may = Math.max(a, b, c.c);
    return { texto: `Se busca el menor múltiplo de los tres. Múltiplos de ${may}: ${multiplos(may, m)}. El primero que también es múltiplo de los otros dos es ${m}.`, ecuacion: [`MCM(${a}, ${b}, ${c.c}) = `, F(`${m} ${u}`)] };
  }
  function pasos3(c) {
    const x = CTX3[c.ctx], a = c.a, b = c.b, m = c.m, u = x.u;
    const regla = { tipo: 'regla', texto: 'Sucesos que empiezan juntos vuelven a coincidir en los múltiplos comunes de sus ritmos; la primera vez, en el menor: el MCM.', ecuacion: ['coinciden cada MCM(', AA, ', ', BB, ')'] };
    if (c.tipo === 'tres') {
      const may = Math.max(a, b, c.c);
      return [
        { tipo: 'pide', texto: `Piden en cuántos ${x.varios} vuelven a coincidir los tres.` },
        { tipo: 'datos', texto: `Los ritmos son ${a}, ${b} y ${c.c} ${u}, y ahora coinciden.` }, regla,
        { tipo: 'cuentas', texto: `Múltiplos del mayor, ${may}: ${multiplos(may, m)}. Se prueba cada uno con los otros dos ritmos.` },
        { tipo: 'cuentas', texto: `El primero que es múltiplo de los tres es ${m}.`, ecuacion: [`MCM(${a}, ${b}, ${c.c}) = `, F(`${m} ${u}`)] },
        { tipo: 'sentido', texto: `Comprobación: ${m} es ${a} × ${m / a}, ${b} × ${m / b} y ${c.c} × ${m / c.c}, y ningún número menor lo logra con los tres.` }];
    }
    const ps = [
      { tipo: 'pide', texto: c.tipo === 'cuantas' ? `Piden cuántas veces ${x.ver3} en ${c.T} ${u}, con las dos puntas.` : c.tipo === 'hora' ? `Piden la hora en que vuelven a ${x.verbo}.` : `Piden en cuántos ${x.varios} vuelven a ${x.verbo}.` },
      { tipo: 'datos', texto: `${May(x.A)} va cada ${a} ${u} y ${x.B}, cada ${b}; ${c.tipo === 'hora' ? `a las ${c.H}:00` : 'ahora'} coinciden.` }, regla,
      { tipo: 'cuentas', texto: `Múltiplos de ${a}: ${multiplos(a, m)}. Múltiplos de ${b}: ${multiplos(b, m)}.`, ecuacion: ['MCM(', O(a), ', ', I(b), ') = ', c.tipo === 'proxima' ? F(`${m} ${u}`) : `${m} ${u}`] }];
    if (c.tipo === 'hora') ps.push({ tipo: 'cuentas', texto: `Esos ${m} minutos se cuentan desde las ${c.H}:00.`, ecuacion: [`${c.H}:00 + ${m} min  →\u00a0`, F(hm(c.valor))] });
    if (c.tipo === 'cuantas') ps.push({ tipo: 'cuentas', texto: `Los ${c.T} ${u} se parten en intervalos de ${m}, y las veces son una más: la de ahora.`, ecuacion: [`${c.T} ÷ ${m} + 1 = `, F(num(c.valor))] });
    ps.push({ tipo: 'sentido', texto: `Comprobación: ${m} es ${a} × ${m / a} y también ${b} × ${m / b}; ningún número menor es múltiplo de los dos.` });
    return ps;
  }
  const resp3 = c => (c.tipo === 'hora' ? [F(hm(c.valor))] : c.tipo === 'cuantas' ? [F(`${num(c.valor)} veces`)] : [F(`${num(c.valor)} ${CTX3[c.ctx].u}`)]);
  // El juego: la ruta A sale cada 4 min y la B, cada b; se marcan las salidas que coinciden.
  const juntos = (a, b, L) => Array.from({ length: Math.floor(L / mcm(a, b)) + 1 }, (_, k) => k * mcm(a, b));
  const dibujoJ3 = v => fig({ cabecera: { objeto: 'combi', t: 'Dos rutas, un paradero' }, max: 40, filas: [
    { icono: 'combi', n: 11, cada: 4, rotulo: 'Ruta A: a = 4 min', resalta: juntos(4, v.b, 40), resaltaPapel: null },
    { icono: 'combi', papel: 'factor', n: Math.floor(40 / v.b) + 1, cada: v.b, rotulo: `Ruta B: b = ${v.b} min`, resalta: juntos(4, v.b, 40), resaltaPapel: null,
      bajo: [{ x: 0, t: '0' }, { x: 40, t: '40 min' }] }] });
  const alt68 = (o = {}) => [
    Object.assign({ icono: 'altavoz', n: 9, cada: 6, rotulo: 'Ofertas: cada 6 min' }, o),
    Object.assign({ icono: 'altavoz', papel: 'factor', n: 7, cada: 8, rotulo: 'Sorteo: cada 8 min', bajo: [{ x: 0, t: '9:00' }, { x: 24, t: '9:24' }, { x: 48, t: '9:48' }] }, o)];
  const turnos = {
    id: 'turnos-mcm',
    titulo: 'Volver a coincidir',
    pregunta: '¿Cuándo vuelven a coincidir dos sucesos que empezaron juntos?',
    temas: ['Dietas y turnos'],
    pieza: PZ,
    aprendizaje: 'Dos sucesos que empiezan juntos coinciden cada MCM de sus ritmos; en un tramo, las coincidencias son los intervalos más una.',
    actividad: 'Cambiar cada cuánto sale una ruta de combi y buscar cuándo sale junto con la otra.',
    lee: {
      tarjetas: [
        { titulo: 'Dos rutas, dos ritmos', texto: 'De un paradero salen combis de dos rutas. Cada ruta tiene su ritmo: una sale cada tantos minutos y la otra, cada tantos otros. Aquí cada ruta va en su propia tira del tiempo.',
          pieza: PZ, dibujo: fig({ cabecera: { objeto: 'combi', t: 'Dos rutas, un paradero' }, max: 14, filas: [{ icono: 'combi', n: 3, cada: 5, rotulo: 'Ruta A: cada 5 min', sigue: true }, { icono: 'combi', papel: 'factor', n: 2, cada: 7, rotulo: 'Ruta B: cada 7 min', sigue: true }] }) },
        { titulo: 'Los múltiplos', texto: 'Si una ruta sale cada 5 minutos desde el minuto 0, sus salidas son en los minutos 5, 10, 15, 20 y así: los múltiplos de 5, lo que da 5 al multiplicarlo por 1, 2, 3, 4…' },
        { titulo: 'Las letras', texto: [AA, ' es cada cuántos minutos sale la ruta A y ', BB, ', cada cuántos sale la ruta B. En el minuto 0 salen las dos a la vez.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el ritmo de la ruta B y busca los minutos en que las dos combis salen juntas: quedan marcados con un aro. Mira cuál es el primero después del minuto 0.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La ruta A sale cada 4 minutos y la ruta B, cada b minutos. En el minuto 0 salen juntas. Cambia b.',
      mision: {
        texto: 'Haz que las dos rutas vuelvan a salir juntas justo a los 20 minutos.',
        logrado: v => mcm(4, v.b) === 20,
        bien: ['El minuto 20 es el primer múltiplo de 4 y del ritmo de B.'],
      },
      voz: 'Busca el primer aro después del 0.',
      leyenda: [
        { s: AA, t: 'cada cuánto sale la ruta A (naranja)' },
        { s: BB, t: 'cada cuánto sale la ruta B (turquesa)' },
        { s: '○', t: 'una salida de las dos a la vez' },
      ],
      controles: [{ id: 'b', etiqueta: 'b', min: 3, max: 10, paso: 1, inicio: 6, unidad: 'min', decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ3(v),
      lectura: v => [AA, ' = 4 y ', BB, ` = ${v.b}: juntas de nuevo a los ${mcm(4, v.b)} min`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En una feria, el altavoz de las ofertas suena cada 6 minutos y el del sorteo, cada 8. A las 9:00 suenan juntos. ¿Cuántas veces suenan juntos de 9:00 a 11:00, con esas dos horas incluidas?',
      datos: ['De 9:00 a 11:00 pasan 120 minutos.', D3_MULT],
      voz: 'Primero, cada cuánto coinciden.',
      opciones: [
        { id: 'sin-primera', texto: '5', error: 'FS-E08', siFuera: 'Bien: suenan juntos cada 24 minutos, y en 120 minutos hay 5 intervalos de 24. Pero las veces son una más que los intervalos: la de las 9:00 también cuenta.' },
        { id: 'producto', texto: '3', error: 'FS-E10', siFuera: 'Bien contar también la vez de las 9:00. Pero contaste una coincidencia cada 48 minutos, el producto de 6 por 8; suenan juntos antes, cada 24.' },
        { id: 'c', texto: '6', correcta: true },
        { id: 'uno-solo', texto: '16', error: 'FS-E14', siFuera: 'Bien contar también la vez de las 9:00. Pero dividiste los 120 minutos entre 8: esas son todas las veces del altavoz del sorteo, y solo algunas son a la vez con el otro.' },
      ],
      dibujo: fig({ max: 22, filas: [{ icono: 'altavoz', tiempos: [0, 6, 12, 18], rotulo: 'Ofertas: cada 6 min', sigue: true }, { icono: 'altavoz', papel: 'factor', tiempos: [0, 8, 16], rotulo: 'Sorteo: cada 8 min', sigue: true, bajo: [{ x: 0, t: '9:00' }] }] }),
      revelar: fig({ max: 48, filas: alt68({ resalta: [0, 24, 48] }), nota: [{ t: 'Cada 24 min: 120 ÷ 24 + 1 = 6 veces', papel: 'seguro' }] }),
      coincide: 'Coincide: suenan juntos cada 24 minutos; en 120 minutos hay 5 intervalos de 24 y 6 veces, con la de las 9:00.',
      noCoincide: 'Revisemos cada cuántos minutos suenan juntos, y cuántas veces cabe eso en dos horas.',
    },
    mira: {
      haz: ['Busca el primer minuto común', 'Reparte los 120 minutos', 'Cuenta la de las 9:00'],
      pieza: PZ,
      datos: { max: 48, filas: [alt68(), alt68({ resalta: [0, 24, 48] }), alt68({ resalta: [0, 24, 48] }), alt68({ resalta: [0, 24, 48] })],
        nota: [{ t: '120 ÷ 24 = 5 intervalos', desde: 2 }, { t: '5 + 1 = 6 veces', papel: 'seguro', desde: 3 }] },
      voz: 'Primero, las dos listas de minutos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada altavoz suena en los múltiplos de su ritmo. Ofertas: 6, 12, 18, 24… Sorteo: 8, 16, 24…' },
        { estado: { corte: 1 }, texto: 'El primer minuto que está en las dos listas es el 24: el menor múltiplo común de 6 y 8, su MCM. El producto, 48, llega después.', ecuacion: ['MCM(', O('6'), ', ', I('8'), ') = 24 min'] },
        { estado: { corte: 2 }, texto: 'Desde ahí suenan juntos cada 24 minutos. De 9:00 a 11:00 hay 120 minutos.', ecuacion: ['120 ÷ 24 = 5 intervalos'] },
        { estado: { corte: 3 }, texto: 'Como con las tomas, las veces son una más que los intervalos: la de las 9:00 abre la cuenta.', ecuacion: ['5 + 1 = ', F('6 veces')] },
      ],
    },
    regla: {
      texto: 'Dos sucesos que empiezan juntos y se repiten cada a y cada b vuelven a coincidir cuando el tiempo es múltiplo de los dos. La primera vez es el menor múltiplo común, el MCM, que puede ser menor que el producto. Después coinciden cada MCM, y en un tramo se cuentan como las tomas: intervalos más uno.',
      ecuacion: ['coinciden cada MCM(', AA, ', ', BB, ')'],
      dibujo: fig({ max: 48, filas: [
        { icono: 'altavoz', n: 9, cada: 6, rotulo: 'a = 6 min', resalta: [0, 24, 48] },
        { icono: 'altavoz', papel: 'factor', n: 7, cada: 8, rotulo: 'b = 8 min', resalta: [0, 24, 48], bajo: [{ x: 0, t: '0' }, { x: 24, t: '24' }, { x: 48, t: '48 min' }] }] }),
      condicion: 'los sucesos empiezan a la vez y cada uno mantiene su ritmo; si no empiezan juntos, se comparan las dos listas de tiempos.',
      voz: 'El menor múltiplo de los dos.',
    },
    // En el mundo. Smithsonian, National Museum of the American Indian, «The Maya Calendar System» (consulta del 10 dic
    // 2026): Tzolk'in de 260 días (13 números y 20 nombres), Haab' de 365; vuelven a coincidir a los 18 980 días, 52
    // vueltas de 365. MCM(260, 365) = 18 980 y MCM(13, 20) = 260 (comprobados en la prueba de la unidad).
    mundo: {
      hecho: 'Dos cuentas de días que se juntan cada 52 años',
      parrafos: [
        'Los mayas y otros pueblos antiguos de México y Centroamérica llevaban dos cuentas de días a la vez: una daba la vuelta cada 260 días y la otra, cada 365 días, casi un año.',
        'Las dos cuentas volvían a empezar juntas solo cada 18 980 días, que es el menor múltiplo común de 260 y 365. Son 52 vueltas de la cuenta de 365 días: una persona veía ese reinicio una o dos veces en la vida.',
      ],
      pregunta: {
        texto: 'La cuenta de 260 días sale de dos ruedas que avanzan un paso por día: una de 13 números y otra de 20 nombres. Si hoy empiezan juntas, ¿en cuántos días vuelven a empezar juntas?',
        opciones: [
          { id: 'c', texto: '260 días', correcta: true },
          { id: 'suma', texto: '33 días', error: 'FS-E11', siFuera: 'Bien usar los dos números. Pero los juntaste así: 13 + 20 = 33, y 33 no es múltiplo de 13 ni de 20: ese día ninguna rueda está en su inicio.' },
          { id: 'mayor', texto: '20 días', error: 'FS-E12', siFuera: 'Bien: a los 20 días la rueda de los nombres vuelve a empezar. Pero la de 13 números no, porque 20 no es múltiplo de 13.' },
        ],
        porque: 'El menor múltiplo común de 13 y 20 es 260. Como 13 y 20 no comparten divisores, aquí el MCM sí es el producto.',
      },
      fuente: 'Smithsonian, Museo Nacional del Indígena Americano: «The Maya Calendar System» (cuentas de 260 y de 365 días).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso3(r, TIPOS3[s % 4], 'resuelve');
        return { enunciado: enun3(c), datos: datos3(c), dibujo: fig3(c), pasos: pasos3(c), respuesta: resp3(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 4): 0 dentro de cuánto · 1 a qué hora · 2 cuántas veces en un tramo · 3 tres sucesos.
    ahoraTu: {
      pieza: PZ,
      voz: 'Haz las listas de múltiplos.',
      generar(s) {
        const r = azar(s), tipo = TIPOS3[s % 4];
        const { c, ops } = conOpciones(() => caso3(r, tipo, 'ahora'), opciones3);
        return { pregunta: enun3(c), datos: datos3(c), dibujo: fig3(c), opciones: ops, solucion: sol3(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Volver a coincidir» ----------
  // Los diez primeros salen del motor de la práctica (resolver3), con lo que deben dar. Aparte (cuentas.py): 1 → 18 ·
  // 2 → 30 · 3 → 24 · 4 → 36 · 5 → 12 · 6 → 6:36 · 7 → 5 · 8 → 60 · 9 → 6 · 10 → 24 · 11 → 7:00 (C) · 12 → 6:24 (D) ·
  // 13 → 5 (E) · 14 → 9 (A) · 15 → 15 (B).
  function ej3(nivel, titulo, c, espera) {
    const clave = `${c.tipo}|${c.a}|${c.b}|${c.c || 0}|${c.T || 0}`;
    Object.assign(c, resolver3(c));
    const ps = pasos3(c).filter(p => p.tipo === 'cuentas').map(p => (p.ecuacion ? { texto: p.texto, ecuacion: p.ecuacion } : { texto: p.texto }));
    return ejemplo({ nivel, titulo, caso: clave, valor: c.valor, espera, enunciado: enun3(c), datos: datos3(c), figura: fig3(c), solucion: nivel === 1 ? [sol3(c)] : ps, respuesta: resp3(c) });
  }
  const EJEMPLOS_COI = [
    ej3(1, 'Dos alarmas del taller', { tipo: 'proxima', ctx: 'alarmas', a: 6, b: 9 }, 18),
    ej3(1, 'Dos luces en la vitrina', { tipo: 'proxima', ctx: 'luces', a: 10, b: 15 }, 30),
    ej3(1, 'Dos rutas de combi', { tipo: 'proxima', ctx: 'combis', a: 8, b: 12 }, 24),
    ej3(1, 'Buses a Puno y a Cusco', { tipo: 'proxima', ctx: 'buses', a: 9, b: 12 }, 36),
    ejemplo({ nivel: 1, titulo: 'Un ritmo es múltiplo del otro', caso: 'proxima|6|12|0|0', valor: mcm(6, 12), espera: 12,
      enunciado: 'En una fábrica, un timbre suena cada 6 minutos y otro cada 12. Ahora suenan a la vez. ¿Dentro de cuántos minutos vuelven a sonar a la vez?',
      datos: [D3_MULT, D3_JUNTOS], figura: fig({ max: 11, filas: [{ icono: 'campana', tiempos: [0, 6], rotulo: 'Timbre 1: cada 6 min', sigue: true }, { icono: 'campana', papel: 'factor', tiempos: [0], rotulo: 'Timbre 2: cada 12 min', sigue: true }] }),
      solucion: [{ texto: 'Múltiplos de 6: 6, 12. Múltiplos de 12: 12. Como 12 ya es múltiplo de 6, cada vez que suena el segundo timbre suena también el primero.', ecuacion: ['MCM(', O('6'), ', ', I('12'), ') = ', F('12 min')] }],
      respuesta: [F('12 min')] }),
    ej3(2, 'La hora de la próxima salida', { tipo: 'hora', ctx: 'combis', a: 12, b: 18, H: 6 }, 396),
    ej3(2, 'Dos horas de luces', { tipo: 'cuantas', ctx: 'luces', a: 6, b: 10, T: 120 }, 5),
    ej3(2, 'Tres luces a la vez', { tipo: 'tres', ctx: 'luces', a: 4, b: 6, c: 10 }, 60),
    ej3(2, 'Cuatro horas de alarmas', { tipo: 'cuantas', ctx: 'alarmas', a: 12, b: 16, T: 240 }, 6),
    ej3(2, 'Tres buses del terminal', { tipo: 'tres', ctx: 'buses', a: 6, b: 8, c: 12 }, 24),
    ejemplo({ nivel: 3, titulo: 'La tercera salida de las tres', caso: 'tres|6|10|15|0', letra: 'C', valor: hm(6 * 60 + 2 * mcm(mcm(6, 10), 15)), espera: '7:00',
      enunciado: 'De un paradero salen combis de tres rutas: cada 6, cada 10 y cada 15 minutos. A las 6:00 salen las tres a la vez: esa es la primera vez. ¿A qué hora es la tercera?',
      datos: [D3_MULT, D3_JUNTOS, D3_HORA],
      alternativas: ['6:30', '7:30', '7:00', '6:31'], correcta: '7:00',
      solucion: [{ texto: 'Múltiplos de 15: 15, 30. El 30 también es múltiplo de 6 y de 10: las tres coinciden cada 30 minutos.', ecuacion: ['MCM(6, 10, 15) = 30 min'] },
        { texto: 'La primera vez es a las 6:00; hasta la tercera pasan 2 intervalos de 30 minutos.', ecuacion: ['6:00 + 2 × 30 min  →\u00a0', F('7:00')] }],
      explica: ['6:30 es la segunda vez; 7:30 cuenta 3 intervalos, como si las 6:00 no fuera la primera.', '6:31 suma los tres ritmos (6 + 10 + 15).'],
      respuesta: [{ negrita: 'C' }, ', ', F('7:00')] }),
    ejemplo({ nivel: 3, titulo: 'Cuando no empiezan juntas', caso: 'desfase|12|18|6', letra: 'D', valor: hm([0, 12, 24, 36, 48, 60].find(t => (t - 6) % 18 === 0 && t >= 6) + 360), espera: '6:24',
      enunciado: 'La ruta A sale cada 12 minutos desde las 6:00. La ruta B sale cada 18 minutos, pero su primera salida es a las 6:06. ¿A qué hora salen juntas por primera vez?',
      datos: [D3_MULT, D3_HORA],
      figura: fig({ max: 22, filas: [{ icono: 'combi', tiempos: [0, 12], rotulo: 'Ruta A: cada 12 min', sigue: true, bajo: [{ x: 0, t: '6:00' }] }, { icono: 'combi', papel: 'factor', tiempos: [6], rotulo: 'Ruta B: cada 18 min', sigue: true, bajo: [{ x: 6, t: '6:06' }] }] }),
      alternativas: ['6:36', '6:42', '6:30', '6:24'], correcta: '6:24',
      solucion: [{ texto: 'No empiezan juntas, así que el MCM solo no alcanza: se escriben las dos listas de salidas.' },
        { texto: 'Ruta A: 6:00, 6:12, 6:24, 6:36… Ruta B: 6:06, 6:24, 6:42… La primera hora que está en las dos listas es 6:24.', ecuacion: [F('6:24')] }],
      explica: ['6:36 suma el MCM, 36 minutos, a las 6:00, y 6:42 lo suma a las 6:06: las dos tratan a las rutas como si empezaran juntas.', '6:30 suma los dos ritmos (12 + 18) a las 6:00.'],
      respuesta: [{ negrita: 'D' }, ', ', F('6:24')] }),
    ejemplo({ nivel: 3, titulo: 'Doce horas de alarmas', caso: 'cuantas|45|60|0|720', letra: 'E', valor: 720 / mcm(45, 60) + 1, espera: 5,
      enunciado: 'Una alarma suena cada 45 minutos y otra cada 60. A las 8:00 suenan a la vez. ¿Cuántas veces suenan a la vez hasta las 20:00, contando la de las 8:00 y la de las 20:00?',
      datos: [D3_MULT, D3_JUNTOS, D3_HORA],
      alternativas: ['4', '13', '17', '1', '5'], correcta: '5',
      solucion: [{ texto: 'Múltiplos de 60: 60, 120, 180. El 180 es el primero que también es múltiplo de 45.', ecuacion: ['MCM(', O('45'), ', ', I('60'), ') = 180 min'] },
        { texto: 'De 8:00 a 20:00 hay 12 horas, 720 minutos: 4 intervalos de 180 minutos, y una vez más.', ecuacion: ['720 ÷ 180 + 1 = ', F('5')] }],
      explica: ['4 olvida la vez de las 8:00; 13 y 17 cuentan todas las veces de una sola alarma (720 ÷ 60 + 1 y 720 ÷ 45 + 1).', '1 usa el producto, 2700 minutos, que no cabe en el tramo.'],
      respuesta: [{ negrita: 'E' }, ', ', F('5 veces')] }),
    ejemplo({ nivel: 3, titulo: 'Las vueltas del más rápido', caso: 'vueltas|4|6|9', letra: 'A', valor: mcm(mcm(4, 6), 9) / 4, espera: 9,
      enunciado: 'Tres amigos corren en un parque y parten juntos. Tardan 4, 6 y 9 minutos en dar una vuelta. Cuando los tres vuelven a pasar juntos por la partida por primera vez, ¿cuántas vueltas dio el más rápido?',
      datos: [D3_MULT, D3_JUNTOS],
      alternativas: ['9', '4', '6', '36'], correcta: '9',
      solucion: [{ texto: 'Cada uno pasa por la partida en los múltiplos de su tiempo. Múltiplos de 9: 9, 18, 27, 36. El 36 es el primero que también es múltiplo de 4 y de 6.', ecuacion: ['MCM(4, 6, 9) = 36 min'] },
        { texto: 'El más rápido tarda 4 minutos por vuelta.', ecuacion: ['36 ÷ 4 = ', F('9 vueltas')] }],
      explica: ['4 y 6 son las vueltas de los otros dos (36 ÷ 9 y 36 ÷ 6).', '36 son los minutos que pasan, no las vueltas.'],
      respuesta: [{ negrita: 'A' }, ', ', F('9 vueltas')] }),
    ejemplo({ nivel: 3, titulo: 'Solo una de las dos', caso: 'solo|8|12|120', letra: 'B', valor: (120 / 8 + 1) + (120 / 12 + 1) - 2 * (120 / 24 + 1), espera: 15,
      enunciado: 'En una vitrina, una luz parpadea cada 8 segundos y otra cada 12, y parpadean a la vez en el segundo 0. Del segundo 0 al 120, con los dos incluidos, ¿cuántas veces parpadea una sola de las dos?',
      datos: [D3_MULT, D3_JUNTOS],
      alternativas: ['21', '15', '27', '16'], correcta: '15',
      solucion: [{ texto: 'La primera parpadea 120 ÷ 8 + 1 = 16 veces y la segunda, 120 ÷ 12 + 1 = 11. A la vez parpadean cada 24 segundos: 120 ÷ 24 + 1 = 6 veces.' },
        { texto: 'A cada luz se le quitan las 6 veces en que no parpadea sola.', ecuacion: ['(16 − 6) + (11 − 6) = ', F('15')] }],
      explica: ['27 suma todas las veces de las dos luces; 21 quita las 6 veces dobles una sola vez, y siguen contadas en la otra luz.', '16 son solo las veces de la primera luz.'],
      respuesta: [{ negrita: 'B' }, ', ', F('15 veces')] }),
  ];
  turnos.ejemplos = EJEMPLOS_COI;
  juntar('turnos-mcm', EJEMPLOS_COI, ['proxima|4|6|0|0', 'proxima|4|10|0|0', 'cuantas|6|8|0|120', 'proxima|6|8|0|0']);

  // ====================================================================================================================
  // ---------- Idea 4: vueltas completas y lo que sobra ----------
  // Objeto de la primera pantalla: la radio del colegio, que repite música, avisos y noticias. Cambia: el minuto que se
  // mira. · Permanece: el ciclo de 18 min. · Progresa: las vueltas completas y lo que sobra. · Se reserva: una hora que
  // queda fuera de la tira (Predice). · Debe verse: las vueltas completas no cambian nada; manda el residuo.
  const D4_CICLO = 'Ciclo: las etapas van siempre en el mismo orden, una detrás de otra, y al terminar la última vuelve la primera.';
  // Los ciclos: e = etapas (nombre, con artículo, verbo de estar en curso, verbo de empezar); u = unidad.
  const E = (n, con, esta, emp) => ({ n, con, esta, emp });
  const CTX4 = {
    radio: { u: 'min', uno: 'minuto', intro: 'La radio de un colegio repite este ciclo', que: '¿Qué suena', arranca: 'Arranca',
      e: [E('música', 'la música', 'suena la música', 'empieza la música'), E('avisos', 'los avisos', 'suenan los avisos', 'empiezan los avisos'), E('noticias', 'las noticias', 'suenan las noticias', 'empiezan las noticias')],
      durs: [[8, 2, 4], [12, 3, 7], [9, 2, 5], [15, 4, 7], [11, 3, 6]] },
    semaforo: { u: 's', uno: 'segundo', intro: 'Un semáforo repite este ciclo', que: '¿Qué luz está encendida', arranca: 'Arranca',
      e: [E('verde', 'la luz verde', 'está la luz verde', 'se enciende la luz verde'), E('ámbar', 'la luz ámbar', 'está la luz ámbar', 'se enciende la luz ámbar'), E('rojo', 'la luz roja', 'está la luz roja', 'se enciende la luz roja')],
      durs: [[35, 4, 26], [28, 4, 18], [40, 5, 30], [32, 3, 20], [45, 5, 35]] },
    pantalla: { u: 's', uno: 'segundo', intro: 'La pantalla de un paradero repite este ciclo', que: '¿Qué muestra la pantalla', arranca: 'Arranca',
      e: [E('rutas', 'las rutas', 'se ven las rutas', 'aparecen las rutas'), E('hora', 'la hora', 'se ve la hora', 'aparece la hora'), E('avisos', 'los avisos', 'se ven los avisos', 'aparecen los avisos')],
      durs: [[12, 5, 8], [14, 4, 9], [16, 6, 10], [10, 3, 8], [18, 5, 12]] },
    riego: { u: 'min', uno: 'minuto', intro: 'Un sistema de riego repite este ciclo', que: '¿Qué zona se riega', arranca: 'Arranca',
      e: [E('zona 1', 'la zona 1', 'se riega la zona 1', 'empieza la zona 1'), E('zona 2', 'la zona 2', 'se riega la zona 2', 'empieza la zona 2'), E('zona 3', 'la zona 3', 'se riega la zona 3', 'empieza la zona 3')],
      durs: [[15, 10, 20], [12, 8, 14], [20, 9, 13], [16, 7, 11], [14, 6, 9]] },
  };
  const LISTA4 = { ahora: ['radio', 'semaforo'], resuelve: ['pantalla', 'riego'] };
  const TIPOS4 = ['cual', 'empieza', 'hora', 'desplazado'];
  const ORD = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava'];
  const PAP4 = ['dato', 'factor', undefined, 'tenue'];
  const etapas4 = (x, d) => x.e.map((e, k) => ({ t: e.n, dur: d[k], papel: PAP4[k] }));
  const lista4 = (x, d) => x.e.map((e, k) => `${e.n} ${d[k]} ${x.u}`).join(', ').replace(/, ([^,]*)$/, ' y $1');
  // Dónde empieza cada etapa dentro de la vuelta, y qué etapa corre a los r de una vuelta.
  const inicios = d => d.map((_, k) => d.slice(0, k).reduce((a, b) => a + b, 0));
  const etapaEn = (d, r) => { const ini = inicios(d); let k = 0; for (let j = 0; j < d.length; j++) if (r >= ini[j]) k = j; return k; };
  const enBorde = (d, r) => inicios(d).includes(r);
  function resolver4(c) {
    const C = c.d.reduce((a, b) => a + b, 0), ini = inicios(c.d), o = { C };
    if (c.tipo === 'empieza') { o.valor = (c.n - 1) * C + ini[c.k]; return o; }
    o.T0 = c.tipo === 'desplazado' ? c.T + ini[1] : c.T;
    o.q = Math.floor(o.T0 / C); o.r = o.T0 % C; o.et = etapaEn(c.d, o.r); o.valor = o.et;
    return o;
  }
  function caso4(r, tipo, cual) {
    for (let i = 0; i < 600; i++) {
      const ctx = r.elegir(LISTA4[cual]), x = CTX4[ctx], c = { tipo, ctx, d: r.elegir(x.durs) };
      const C = c.d.reduce((a, b) => a + b, 0);
      if (tipo === 'empieza') { c.k = r.ent(1, 2); c.n = r.ent(3, 8); }
      else if (tipo === 'hora') {
        if (x.u !== 'min') continue;
        c.H = r.ent(6, 9); c.h = r.ent(1, 3); c.mm = r.ent(4, 56); c.T = c.h * 60 + c.mm;
      } else c.T = r.ent(3 * C + 1, 9 * C);
      Object.assign(c, resolver4(c));
      if (tipo !== 'empieza') {
        if (enBorde(c.d, c.r) || c.q < 2) continue;
        if (tipo === 'desplazado' && (enBorde(c.d, c.T % C) || etapaEn(c.d, c.T % C) === c.et)) continue;
        if (tipo === 'hora' && (enBorde(c.d, c.mm % C) || etapaEn(c.d, c.mm % C) === c.et)) continue;
      }
      const clave = `${tipo}|${c.d.join('-')}|${c.T || 0}|${c.k || 0}|${c.n || 0}`;
      if (usado('ciclos-y-residuo', clave) || !lado(clave, cual)) continue;
      return Object.assign(c, { clave });
    }
    throw new Error('caso4');
  }
  function enun4(c) {
    const x = CTX4[c.ctx], base = `${x.intro}: ${lista4(x, c.d)}.`;
    if (c.tipo === 'cual') return `${base} ${x.arranca} con ${x.e[0].con}. ${x.que} a los ${c.T} ${x.u} de arrancar?`;
    if (c.tipo === 'empieza') return `${base} ${x.arranca} con ${x.e[0].con}. ¿A los cuántos ${x.uno}s de arrancar ${x.e[c.k].emp} por ${ORD[c.n]} vez?`;
    if (c.tipo === 'hora') return `${base} ${x.arranca} a las ${c.H}:00 con ${x.e[0].con}. ${x.que} a las ${hm(c.H * 60 + c.T)}?`;
    return `${base} Un cronómetro arranca justo cuando ${x.e[1].emp}. ${x.que} cuando el cronómetro marca ${c.T} ${x.u}?`;
  }
  const datos4 = c => (c.tipo === 'hora' ? [D4_CICLO, D3_HORA] : [D4_CICLO]);
  function fig4(c) {
    const x = CTX4[c.ctx], o = { escena: 'ciclo', etapas: etapas4(x, c.d), vueltas: 2, unidad: x.u, sigue: true };
    if (c.tipo === 'desplazado') o.inicio = { x: inicios(c.d)[1], t: 'arranca el cronómetro' };
    return fig(o);
  }
  const rango4 = (x, d, k) => `del ${x.uno} ${inicios(d)[k]} al ${inicios(d)[k] + d[k]} de cada vuelta`;
  function opciones4(c) {
    const x = CTX4[c.ctx], d = c.d, C = c.C, u = x.u;
    if (c.tipo === 'empieza') {
      const off = inicios(d)[c.k], n = c.n, e = x.e[c.k];
      return opcionesNum(c.valor, [
        { id: 'vuelta-de-mas', valor: n * C + off, error: 'RMP1', siFuera: `Bien sumar los ${off} ${u} que pasan antes de ${e.con} en cada vuelta. Pero contaste ${n} vueltas completas: ${n} × ${C} + ${off} = ${n * C + off}; antes de la ${ORD[n]} vez solo hay ${n - 1}.` },
        { id: 'sin-antes', valor: (n - 1) * C, error: 'FS-E19', siFuera: `Bien las ${n - 1} vueltas completas de ${C} ${u}. Pero ahí arranca la vuelta, con ${x.e[0].con}: ${e.emp} ${off} ${u} después.` },
        { id: 'solo-etapa', valor: n * off, error: 'FS-E20', siFuera: `Bien ver que ${e.emp} a los ${off} ${u} de la vuelta. Pero multiplicaste eso por ${n}: ${n} × ${off} = ${n * off}; entre una vez y la siguiente pasa una vuelta entera, ${C} ${u}.` },
        { id: 'solo-vueltas', valor: n * C, error: 'FS-E19', siFuera: `Bien usar la vuelta de ${C} ${u}. Pero ${n} × ${C} = ${n * C} es el final de la vuelta número ${n}: en cada vuelta ${e.emp} a los ${off} ${u}, y antes de la ${ORD[n]} vez hay ${n - 1} vueltas.` },
      ], v => `${num(v)} ${u}`);
    }
    // Qué etapa: las otras dos, cada una con el error que lleva a ella si lo hay.
    const igual = Math.min(d.length - 1, Math.floor(c.r / (C / d.length)));
    const sinArr = c.tipo === 'desplazado' ? etapaEn(d, c.T % C) : c.tipo === 'hora' ? etapaEn(d, c.mm % C) : -1;
    const cuenta = `${c.T0} = ${C} × ${c.q} + ${c.r}`;
    const ds = x.e.map((e, k) => {
      if (k === c.et) return null;
      let siFuera, error = 'FS-E17';
      if (k === sinArr && c.tipo === 'desplazado') { error = 'FS-E21'; siFuera = `Bien dividir entre los ${C} ${u} de la vuelta. Pero contaste el residuo desde ${x.e[0].con}, y el cronómetro arrancó ${inicios(d)[1]} ${u} más adelante, cuando ${x.e[1].emp}.`; }
      else if (k === sinArr) { error = 'FS-E18'; siFuera = `Bien dividir entre los ${C} minutos de la vuelta. Pero usaste solo los ${c.mm} minutos y dejaste fuera ${c.h === 1 ? 'la hora entera' : `las ${c.h} horas enteras`}: desde las ${c.H}:00 pasaron ${c.T} minutos.`; }
      else if (k === igual) { error = 'FS-E16'; siFuera = `Bien el residuo de ${c.r} ${u}. Pero partiste la vuelta en ${d.length} etapas iguales, y no duran lo mismo: ${e.con} va ${rango4(x, d, k)}.`; }
      else siFuera = `Bien pensar en vueltas de ${C} ${u}. Pero ${e.con} va ${rango4(x, d, k)}, y la vuelta que corre lleva ${c.r} ${u}: ${cuenta}.`;
      return { id: `etapa-${k}`, texto: May(e.con), error, siFuera };
    });
    return opcionesTexto(May(x.e[c.et].con), ds);
  }
  function sol4(c) {
    const x = CTX4[c.ctx], d = c.d, C = c.C, u = x.u;
    if (c.tipo === 'empieza') return { texto: `Una vuelta dura ${C} ${u}. Antes de la ${ORD[c.n]} vez hay ${pl(c.n - 1, 'vuelta completa', 'vueltas completas')}, y dentro de la vuelta ${x.e[c.k].emp} a los ${inicios(d)[c.k]} ${u}.`, ecuacion: [`${c.n - 1} × ${C} + ${inicios(d)[c.k]} = `, F(`${c.valor} ${u}`)] };
    const pre = c.tipo === 'hora' ? `Desde las ${c.H}:00 pasan ${c.T} minutos. ` : c.tipo === 'desplazado' ? `El cronómetro arranca a los ${inicios(d)[1]} ${u} de la vuelta: el ciclo lleva ${c.T0}. ` : '';
    return { texto: `${pre}Una vuelta dura ${C} ${u}: caben ${pl(c.q, 'vuelta completa', 'vueltas completas')} y sobran ${c.r} ${u}. Ahí ${x.e[c.et].esta}, que va ${rango4(x, d, c.et).replace(' de cada vuelta', '')}.`, ecuacion: [`${c.T0} = ${C} × ${c.q} + `, I(c.r), '  →\u00a0', F(x.e[c.et].n)] };
  }
  function pasos4(c) {
    const x = CTX4[c.ctx], d = c.d, C = c.C, u = x.u;
    const regla = { tipo: 'regla', texto: 'Las vueltas completas no cambian nada: se divide el tiempo entre lo que dura el ciclo, y el residuo dice cuánto avanzó la vuelta que corre.', ecuacion: [TT, ' = ', CC, ' × vueltas + ', RR] };
    const suma = { tipo: 'cuentas', texto: 'Una vuelta dura lo que suman sus etapas.', ecuacion: [CC, ` = ${d.join(' + ')} = ${C} ${u}`] };
    if (c.tipo === 'empieza') return [
      { tipo: 'pide', texto: `Piden cuándo ${x.e[c.k].emp} por ${ORD[c.n]} vez.` },
      { tipo: 'datos', texto: `El ciclo: ${lista4(x, d)}. Arranca con ${x.e[0].con}.` }, regla, suma,
      { tipo: 'cuentas', texto: `Antes de la ${ORD[c.n]} vez hay ${pl(c.n - 1, 'vuelta completa', 'vueltas completas')}; en la vuelta, ${x.e[c.k].emp} a los ${inicios(d)[c.k]} ${u}.`, ecuacion: [`${c.n - 1} × ${C} + ${inicios(d)[c.k]} = `, F(`${c.valor} ${u}`)] },
      { tipo: 'sentido', texto: `Comprobación: la primera vez es a los ${inicios(d)[c.k]} ${u}, y cada vez siguiente llega ${C} ${u} después.` }];
    const ps = [
      { tipo: 'pide', texto: 'Piden qué etapa del ciclo corre en ese momento.' },
      { tipo: 'datos', texto: `El ciclo: ${lista4(x, d)}.${c.tipo === 'hora' ? ` Arranca a las ${c.H}:00.` : c.tipo === 'desplazado' ? ` El cronómetro arranca cuando ${x.e[1].emp}.` : ''}` }, regla, suma];
    if (c.tipo === 'hora') ps.push({ tipo: 'cuentas', texto: `De ${c.H}:00 a ${hm(c.H * 60 + c.T)} pasan ${pl(c.h, 'hora', 'horas')} y ${c.mm} minutos.`, ecuacion: [TT, ` = ${c.h} × 60 + ${c.mm} = ${c.T} min`] });
    if (c.tipo === 'desplazado') ps.push({ tipo: 'cuentas', texto: `Cuando arranca el cronómetro, la vuelta ya lleva ${inicios(d)[1]} ${u}: se suman para contar desde el arranque del ciclo.`, ecuacion: [TT, ` = ${inicios(d)[1]} + ${c.T} = ${c.T0} ${u}`] });
    ps.push({ tipo: 'cuentas', texto: `Caben ${pl(c.q, 'vuelta completa', 'vueltas completas')} y sobran ${c.r} ${u}: ahí ${x.e[c.et].esta}, que va ${rango4(x, d, c.et)}.`, ecuacion: [`${c.T0} = ${C} × ${c.q} + `, I(c.r), '  →\u00a0', F(x.e[c.et].n)] });
    return ps;
  }
  const resp4 = c => (c.tipo === 'empieza' ? [F(`${c.valor} ${CTX4[c.ctx].u}`)] : [F(CTX4[c.ctx].e[c.et].con)]);
  // El juego: la radio del colegio (10, 3 y 5 min), tres vueltas.
  const RADIO = [{ t: 'música', dur: 10, papel: 'dato' }, { t: 'avisos', dur: 3, papel: 'factor' }, { t: 'noticias', dur: 5 }];
  const SUENA = ['suena la música', 'suenan los avisos', 'suenan las noticias'];
  const radioFig = o => Object.assign({ escena: 'ciclo', etapas: RADIO, unidad: 'min' }, o);
  const dibujoJ4 = v => fig(radioFig({ cabecera: { objeto: 'radio', t: 'La radio del colegio' }, vueltas: 3, T: v.T, rotT: { t: `${v.T} min`, papel: null } }));
  const ciclos = {
    id: 'ciclos-y-residuo',
    titulo: 'Vueltas completas y lo que sobra',
    pregunta: '¿Qué pasa en un ciclo que se repite, mucho tiempo después?',
    temas: ['Ciclos que se repiten'],
    pieza: PZ,
    aprendizaje: 'En un ciclo, las vueltas completas no cambian nada: el residuo de dividir el tiempo entre el ciclo dice qué etapa corre.',
    actividad: 'Mover el minuto sobre la tira de la radio y ver qué bloque suena.',
    lee: {
      tarjetas: [
        { titulo: 'La radio del colegio', texto: 'La radio del colegio repite siempre lo mismo y en el mismo orden: 10 minutos de música, 3 de avisos y 5 de noticias. Cada uno de esos bloques es una etapa.',
          pieza: PZ, dibujo: fig(radioFig({ cabecera: { objeto: 'radio', t: 'La radio del colegio' }, vueltas: 1, escala: false })) },
        { titulo: 'El ciclo', texto: 'Cuando terminan las noticias, vuelve la música y todo se repite igual. Las tres etapas juntas forman un ciclo, y cada repetición entera es una vuelta completa.' },
        { titulo: 'Las letras', texto: ['T es el tiempo que pasó desde que arrancó la radio, C es lo que dura un ciclo y ', RR, ' es el residuo: lo que sobra al quitar de T todas las vueltas completas.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el minuto sobre la tira. Mira cuántas vueltas completas quedaron atrás y cuántos minutos lleva la vuelta que corre.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La radio arranca en el minuto 0 con la música y repite su ciclo sin parar. Mueve el minuto y mira qué suena.',
      mision: {
        texto: 'Busca el minuto en que empiezan las noticias por tercera vez.',
        logrado: v => v.T === 49,
        bien: ['Minuto 49: dos vueltas completas, 36 minutos, y 13 minutos más hasta las noticias.'],
      },
      voz: 'Cuenta las vueltas que ya pasaron.',
      leyenda: [
        { s: TT, t: 'los minutos desde que arrancó la radio' },
        { s: RR, t: 'minutos de la vuelta que corre (turquesa)' },
      ],
      controles: [{ id: 'T', etiqueta: 'T', min: 0, max: 54, paso: 1, inicio: 5, unidad: 'min', decimales: 0 }],
      dibujo: v => dibujoJ4(v),
      lectura: v => [`T = ${v.T}: ${pl(Math.floor(v.T / 18), 'vuelta', 'vueltas')} y `, RR, ` = ${v.T % 18} min; ${SUENA[etapaEn([10, 3, 5], v.T % 18)]}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La radio arranca su ciclo a las 8:00 con la música: 10 minutos de música, 3 de avisos y 5 de noticias, sin parar. A las 10:14, ¿qué suena y desde hace cuánto?',
      datos: ['De 8:00 a 10:14 pasan 2 horas y 14 minutos.', D3_HORA],
      voz: 'La tira no llega tan lejos.',
      opciones: [
        { id: 'iguales', texto: 'Los avisos, desde hace 2 minutos', error: 'FS-E16', siFuera: 'Bien los 8 minutos que lleva la vuelta. Pero partiste la vuelta en tres etapas iguales de 6 minutos, y no duran lo mismo: la música va del minuto 0 al 10.' },
        { id: 'c', texto: 'La música, desde hace 8 minutos', correcta: true },
        { id: 'solo-minutos', texto: 'Las noticias, desde hace 1 minuto', error: 'FS-E18', siFuera: 'Bien ubicar el minuto 14 en la vuelta. Pero usaste solo los 14 minutos y dejaste fuera las 2 horas enteras: desde las 8:00 pasaron 134 minutos.' },
      ],
      dibujo: fig(radioFig({ vueltas: 1, sigue: true, rotT: '¿qué suena a las 10:14?' })),
      revelar: fig(radioFig({ vueltas: 1, sigue: true, T: 8, rotT: { t: '134 = 18 × 7 + 8', papel: 'seguro' } })),
      coincide: 'Coincide: 134 minutos son 7 vueltas completas de 18 y sobran 8; a los 8 minutos de una vuelta todavía suena la música.',
      noCoincide: 'Revisemos cuántos minutos pasaron y cuántas vueltas completas caben.',
    },
    mira: {
      haz: ['Cuenta los minutos', 'Quita las vueltas completas', 'Mira qué suena'],
      pieza: PZ,
      datos: radioFig({ vueltas: 1, sigue: true, T: [null, null, 8, 8], rotT: ['C = 18 min', 'T = 134 min', { t: 'r = 8 min', papel: 'factor' }, { t: 'música', papel: 'seguro' }] }),
      voz: 'Primero, lo que dura una vuelta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Una vuelta completa de la radio dura lo que suman sus tres etapas.', ecuacion: [CC, ' = 10 + 3 + 5 = 18 min'] },
        { estado: { corte: 1 }, texto: 'De 8:00 a 10:14 pasan 2 horas y 14 minutos.', ecuacion: [TT, ' = 2 × 60 + 14 = 134 min'] },
        { estado: { corte: 2 }, texto: 'En 134 minutos caben 7 vueltas completas, que dejan la radio igual que al arrancar, y sobran 8 minutos.', ecuacion: ['134 = 18 × 7 + ', I('8')] },
        { estado: { corte: 3 }, texto: 'Esos 8 minutos son de una vuelta nueva. La música va del minuto 0 al 10, así que todavía suena.', ecuacion: [RR, ' = 8  →\u00a0', F('la música, desde hace 8 min')] },
      ],
    },
    regla: {
      texto: 'Un ciclo es una vuelta completa que se repite igual; dura C, la suma de sus etapas. Para saber qué pasa a un tiempo T del arranque, se divide T entre C: el cociente son las vueltas completas, que no cambian nada, y el residuo r dice cuánto avanzó la vuelta que corre. Ese residuo se ubica entre las etapas.',
      ecuacion: [TT, ' = ', CC, ' × vueltas + ', RR],
      dibujo: fig(radioFig({ vueltas: 1, sigue: true, T: 8, rotT: { t: 'r', papel: 'factor' }, rotCiclo: 'C: una vuelta completa' })),
      condicion: 'el ciclo se repite siempre igual y T se cuenta desde el arranque de una vuelta; si se cuenta desde otra etapa, antes se suma lo que la vuelta ya llevaba.',
      voz: 'Manda lo que sobra.',
    },
    // En el mundo. FIFA: Copa Mundial masculina cada cuatro años sin faltar desde 1950 (… 2018, 2022, 2026) y femenina
    // desde 1991 (… 2019, 2023, 2027). Residuos al dividir entre 4: 2 y 3 (la prueba de la unidad los recalcula).
    mundo: {
      hecho: 'Los años de Mundial dejan residuo 2',
      parrafos: [
        'El fútbol de selecciones sigue un ciclo de 4 años. El Mundial masculino se juega sin faltar desde 1950, y sus años van de 4 en 4: 1950, 1954, 1958 y así hasta 2022 y 2026.',
        ['Todos esos años dejan residuo 2 cuando se dividen entre 4, como se ve con el último de ellos:',
          { linea: ['2026 = 4 × 506 + 2'] },
          'Un año después llega el Mundial femenino, que se juega desde 1991: sus años dejan residuo 3, como 2023 y 2027.'],
      ],
      pregunta: {
        texto: 'Si el ciclo se mantiene, ¿qué Mundial se jugará en el año 2051?',
        opciones: [
          { id: 'c', texto: 'El Mundial femenino', correcta: true },
          { id: 'masculino', texto: 'El Mundial masculino', error: 'FS-E17', siFuera: 'Bien dividir entre los 4 años del ciclo. Pero el residuo de 2051 es 3, no 2: el año de residuo 2 es 2050.' },
          { id: 'ninguno', texto: 'Ninguno de los dos', error: 'FS-E17', siFuera: 'Bien pensar que no todos los años hay Mundial. Pero 2051 deja residuo 3 al dividirlo entre 4, igual que 2023 y 2027, que son años de Mundial femenino.' },
        ],
        porque: 'Al dividir 2051 entre 4 caben 512 vueltas completas y sobran 3. Las vueltas completas no cambian nada: 2051 cae en el mismo lugar del ciclo que 2027.',
      },
      fuente: 'FIFA: Copa Mundial masculina de 1950 a 2026 y femenina de 1991 a 2027, cada cuatro años.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso4(r, TIPOS4[s % 4], 'resuelve');
        return { enunciado: enun4(c), datos: datos4(c), dibujo: fig4(c), pasos: pasos4(c), respuesta: resp4(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 4): 0 qué etapa corre · 1 cuándo empieza una etapa por enésima vez · 2 qué etapa a
    // una hora · 3 la cuenta arranca en otra etapa.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero, lo que dura una vuelta.',
      generar(s) {
        const r = azar(s), tipo = TIPOS4[s % 4];
        const { c, ops } = conOpciones(() => caso4(r, tipo, 'ahora'), opciones4, tipo === 'empieza' ? 4 : 3);
        return { pregunta: enun4(c), datos: datos4(c), dibujo: fig4(c), opciones: ops, solucion: sol4(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Vueltas completas y lo que sobra» ----------
  // Los que son de un tipo de la práctica salen de su motor (resolver4), con lo que deben dar. Aparte (cuentas.py): 1 → 65
  // s · 2 → noticias · 3 → 8 vueltas · 4 → rojo · 5 → 34 min · 6 → música · 7 → zona 1 · 8 → 299 s · 9 → apagada · 10 → 7
  // veces · 11 → música (D) · 12 → 20 s (E) · 13 → Caro (A) · 14 → la cuarta (B) · 15 → 72 s (C).
  function ej4(nivel, titulo, c, espera) {
    const clave = `${c.tipo}|${c.d.join('-')}|${c.T || 0}|${c.k || 0}|${c.n || 0}`;
    Object.assign(c, resolver4(c));
    const ps = pasos4(c).filter(p => p.tipo === 'cuentas').map(p => ({ texto: p.texto, ecuacion: p.ecuacion }));
    return ejemplo({ nivel, titulo, caso: clave, valor: c.tipo === 'empieza' ? c.valor : CTX4[c.ctx].e[c.et].n, espera, enunciado: enun4(c), datos: datos4(c), figura: fig4(c), solucion: ps, respuesta: resp4(c) });
  }
  const semF = d => fig({ escena: 'ciclo', etapas: etapas4(CTX4.semaforo, d), vueltas: 2, unidad: 's', sigue: true });
  const EJEMPLOS_CIC = [
    ejemplo({ nivel: 1, titulo: 'Lo que dura una vuelta', caso: 'suma|35-4-26', valor: 35 + 4 + 26, espera: 65,
      enunciado: 'Un semáforo repite sin parar este ciclo: verde 35 s, ámbar 4 s y rojo 26 s. ¿Cuánto dura una vuelta completa?',
      datos: [D4_CICLO], figura: fig({ escena: 'ciclo', etapas: etapas4(CTX4.semaforo, [35, 4, 26]), vueltas: 1, unidad: 's', escala: false }),
      solucion: [{ texto: 'Una vuelta completa dura lo que suman sus etapas.', ecuacion: [CC, ' = 35 + 4 + 26 = ', F('65 s')] }],
      respuesta: [F('65 s')] }),
    ej4(1, 'El minuto 40 de la radio', { tipo: 'cual', ctx: 'radio', d: [8, 2, 4], T: 40 }, 'noticias'),
    ejemplo({ nivel: 1, titulo: 'Cuántas vueltas completas', caso: 'vueltas|12-5-8|200', valor: 200 / 25, espera: 8,
      enunciado: 'La pantalla de un paradero repite sin parar este ciclo: rutas 12 s, hora 5 s y avisos 8 s. ¿Cuántas vueltas completas da en 200 segundos?',
      datos: [D4_CICLO], figura: fig({ escena: 'ciclo', etapas: etapas4(CTX4.pantalla, [12, 5, 8]), vueltas: 2, unidad: 's', sigue: true }),
      solucion: [{ texto: 'Una vuelta dura 12 + 5 + 8 = 25 s, y 200 se divide entre 25 sin que sobre nada.', ecuacion: ['200 ÷ 25 = ', F('8 vueltas')] }],
      respuesta: [F('8 vueltas completas')] }),
    ej4(1, 'El segundo 100 del semáforo', { tipo: 'cual', ctx: 'semaforo', d: [30, 5, 25], T: 100 }, 'rojo'),
    ej4(1, 'Los avisos, otra vez', { tipo: 'empieza', ctx: 'radio', d: [12, 3, 7], k: 1, n: 2 }, 34),
    ej4(2, 'Dos horas de radio', { tipo: 'cual', ctx: 'radio', d: [9, 2, 5], T: 120 }, 'música'),
    ej4(2, 'Riego hasta las 9:20', { tipo: 'hora', ctx: 'riego', d: [15, 10, 20], H: 7, h: 2, mm: 20, T: 140 }, 'zona 1'),
    ej4(2, 'La quinta luz roja', { tipo: 'empieza', ctx: 'semaforo', d: [35, 4, 26], k: 2, n: 5 }, 299),
    ejemplo({ nivel: 2, titulo: 'El faro que parpadea', caso: 'faro|3-7|125', valor: 125 % 10 < 3 ? 'encendida' : 'apagada', espera: 'apagada',
      enunciado: 'La luz de un faro repite sin parar este ciclo: 3 segundos encendida y 7 segundos apagada. Arranca encendida. ¿Cómo está a los 125 segundos de arrancar?',
      datos: [D4_CICLO], figura: fig({ escena: 'ciclo', etapas: [{ t: 'encendida', dur: 3, papel: 'dato' }, { t: 'apagada', dur: 7 }], vueltas: 2, unidad: 's', sigue: true }),
      solucion: [{ texto: 'Una vuelta dura 3 + 7 = 10 s. En 125 s caben 12 vueltas completas y sobran 5 s.', ecuacion: ['125 = 10 × 12 + ', I('5')] },
        { texto: 'La luz está encendida del segundo 0 al 3 de cada vuelta; a los 5 s ya se apagó.', ecuacion: [F('apagada')] }],
      respuesta: [F('apagada')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántas veces hubo noticias', caso: 'veces|15-4-7|180', valor: Math.floor((180 - 19) / 26) + 1, espera: 7,
      enunciado: 'Una radio repite sin parar este ciclo: música 15 min, avisos 4 min y noticias 7 min. Arranca con la música. En las primeras 3 horas, ¿cuántas veces empiezan las noticias?',
      datos: [D4_CICLO, D3_HORA], figura: fig({ escena: 'ciclo', etapas: etapas4(CTX4.radio, [15, 4, 7]), vueltas: 2, unidad: 'min', sigue: true }),
      solucion: [{ texto: 'Una vuelta dura 26 min y las noticias empiezan a los 19 min de cada vuelta. Tres horas son 180 min: 6 vueltas completas y sobran 24 min.', ecuacion: ['180 = 26 × 6 + 24'] },
        { texto: 'En cada una de las 6 vueltas empezaron una vez, y en los 24 min que sobran, otra más, porque 24 pasa de 19.', ecuacion: ['6 + 1 = ', F('7 veces')] }],
      respuesta: [F('7 veces')] }),
    ejemplo({ nivel: 3, titulo: 'El cronómetro arranca en los avisos', caso: 'desplazado|12-3-7|100|0|0', letra: 'D', valor: ['música', 'avisos', 'noticias'][etapaEn([12, 3, 7], (12 + 100) % 22)], espera: 'música',
      enunciado: 'Una radio repite sin parar este ciclo: música 12 min, avisos 3 min y noticias 7 min. Un cronómetro arranca justo cuando empiezan los avisos. ¿Qué suena cuando el cronómetro marca 100 minutos?',
      datos: [D4_CICLO], figura: fig({ escena: 'ciclo', etapas: etapas4(CTX4.radio, [12, 3, 7]), vueltas: 2, unidad: 'min', sigue: true, inicio: { x: 12, t: 'arranca el cronómetro' } }),
      alternativas: ['los avisos', 'las noticias', 'no se puede saber', 'la música'], correcta: 'la música',
      solucion: [{ texto: 'Cuando arranca el cronómetro, la vuelta ya lleva 12 min. Desde el arranque del ciclo son 12 + 100 = 112 min, y una vuelta dura 22.', ecuacion: ['112 = 22 × 5 + ', I('2')] },
        { texto: 'A los 2 min de una vuelta suena la música, que va del minuto 0 al 12.', ecuacion: [F('la música')] }],
      explica: ['«Los avisos» divide 100 entre 22 y cuenta el residuo, 12, desde la música, sin sumar lo que la vuelta ya llevaba.', '«Las noticias» cuenta ese residuo de 12 desde los avisos; «no se puede saber» olvida que el ciclo no cambia.'],
      respuesta: [{ negrita: 'D' }, ', ', F('la música')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánto falta para el rojo', caso: 'falta|40-5-30|400', letra: 'E', valor: 45 - 400 % 75, espera: 20,
      enunciado: 'Un semáforo repite sin parar este ciclo: verde 40 s, ámbar 5 s y rojo 30 s. Arranca con la luz verde. A los 400 segundos de arrancar, ¿cuánto falta para que se encienda la luz roja?',
      datos: [D4_CICLO], figura: semF([40, 5, 30]),
      alternativas: ['25 s', '15 s', '45 s', '5 s', '20 s'], correcta: '20 s',
      solucion: [{ texto: 'Una vuelta dura 75 s. En 400 s caben 5 vueltas completas y sobran 25 s: está en verde.', ecuacion: ['400 = 75 × 5 + ', I('25')] },
        { texto: 'En cada vuelta, la luz roja se enciende a los 40 + 5 = 45 s.', ecuacion: ['45 − 25 = ', F('20 s')] }],
      explica: ['25 s es el residuo: lo que lleva la vuelta, no lo que falta; 15 s es lo que falta para el ámbar.', '45 s es cuándo se enciende el rojo en cada vuelta; 5 s es lo que dura el ámbar.'],
      respuesta: [{ negrita: 'E' }, ', ', F('20 s')] }),
    ejemplo({ nivel: 3, titulo: 'Turnos de diez horas', caso: 'turnos|10-10-10|81', letra: 'A', valor: ['Ana', 'Beto', 'Caro'][Math.floor((3 * 24 + 9) % 30 / 10)], espera: 'Caro',
      enunciado: 'Tres vigilantes se turnan sin parar, en este orden: Ana, Beto y Caro. Cada turno dura 10 horas, y el ciclo arranca el lunes a las 0:00 con Ana. ¿Quién está de turno el jueves a las 9:00?',
      datos: [D4_CICLO, D2_DIA, D2_SEM],
      figura: fig({ escena: 'ciclo', etapas: [{ t: 'Ana', dur: 10, papel: 'dato' }, { t: 'Beto', dur: 10, papel: 'factor' }, { t: 'Caro', dur: 10 }], vueltas: 2, unidad: 'h', sigue: true }),
      alternativas: ['Caro', 'Ana', 'Beto', 'Ninguno: es descanso'], correcta: 'Caro',
      solucion: [{ texto: 'Del lunes a las 0:00 al jueves a las 9:00 pasan 3 días y 9 horas.', ecuacion: [TT, ' = 3 × 24 + 9 = 81 h'] },
        { texto: 'Una vuelta dura 30 h: caben 2 vueltas completas y sobran 21 h. El turno de Caro va de la hora 20 a la 30.', ecuacion: ['81 = 30 × 2 + ', I('21'), '  →\u00a0', F('Caro')] }],
      explica: ['«Ana» usa solo las 9 horas del jueves y olvida los 3 días; «Beto» cuenta 8 turnos completos y toma el segundo, pero el que corre es el noveno.', '«Ninguno: es descanso» olvida que el ciclo no tiene pausas.'],
      respuesta: [{ negrita: 'A' }, ', ', F('Caro')] }),
    ejemplo({ nivel: 3, titulo: 'La canción que suena', caso: 'lista|3-4-2-5|80', letra: 'B', valor: etapaEn([3, 4, 2, 5], 80 % 14) + 1, espera: 4,
      enunciado: 'En una combi suena una lista de 4 canciones que duran 3, 4, 2 y 5 minutos, y se repite sin pausas. La lista arranca a las 15:00. ¿Qué canción suena a las 16:20?',
      datos: [D4_CICLO, D3_HORA],
      figura: fig({ escena: 'ciclo', etapas: [{ t: '1.ª', dur: 3, papel: 'dato' }, { t: '2.ª', dur: 4, papel: 'factor' }, { t: '3.ª', dur: 2 }, { t: '4.ª', dur: 5, papel: 'tenue' }], vueltas: 2, unidad: 'min', sigue: true }),
      alternativas: ['la tercera', 'la cuarta', 'la primera', 'la segunda'], correcta: 'la cuarta',
      solucion: [{ texto: 'De 15:00 a 16:20 pasan 80 min, y una vuelta dura 3 + 4 + 2 + 5 = 14 min.', ecuacion: ['80 = 14 × 5 + ', I('10')] },
        { texto: 'La cuarta canción va del minuto 9 al 14 de cada vuelta: a los 10 min suena ella.', ecuacion: [F('la cuarta')] }],
      explica: ['«La tercera» parte la vuelta en 4 canciones iguales de 3,5 min; «la segunda» usa solo los 20 minutos y olvida la hora entera.', '«La primera» toma el número de vueltas, 5, como si fuera el número de canción.'],
      respuesta: [{ negrita: 'B' }, ', ', F('la cuarta')] }),
    ejemplo({ nivel: 3, titulo: 'La espera del peatón', caso: 'espera|28-4-18', letra: 'C', valor: (50 - 28) + 50, espera: 72,
      enunciado: 'Un semáforo repite este ciclo: verde 28 s, ámbar 4 s y rojo 18 s. Un peatón llega justo cuando se enciende el ámbar. ¿Cuánto pasa hasta que la luz verde se enciende por segunda vez desde que llegó?',
      datos: [D4_CICLO], figura: fig({ escena: 'ciclo', etapas: etapas4(CTX4.semaforo, [28, 4, 18]), vueltas: 2, unidad: 's', sigue: true, inicio: { x: 28, t: 'llega el peatón' } }),
      alternativas: ['22 s', '100 s', '72 s', '50 s'], correcta: '72 s',
      solucion: [{ texto: 'Una vuelta dura 50 s. El peatón llega a los 28 s de una vuelta: la luz verde se enciende cuando la vuelta termina.', ecuacion: ['50 − 28 = 22 s'] },
        { texto: 'La segunda vez llega una vuelta completa después de la primera.', ecuacion: ['22 + 50 = ', F('72 s')] }],
      explica: ['22 s es la primera vez que se enciende la luz verde; 50 s es una vuelta, sin lo que faltaba de la primera.', '100 s cuenta dos vueltas desde el arranque del ciclo, no desde que llegó el peatón.'],
      respuesta: [{ negrita: 'C' }, ', ', F('72 s')] }),
  ];
  ciclos.ejemplos = EJEMPLOS_CIC;
  juntar('ciclos-y-residuo', EJEMPLOS_CIC, ['empieza|10-3-5|0|2|3']);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, tres por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción. «Ciclo» y «residuo» ya están en el glosario del curso.
  const GLOSARIO = [
    { termino: 'suceso', def: 'Algo que pasa en un instante y se puede contar, como un toque de campana.',
      formas: ['suceso', 'sucesos'], simple: 'Algo que pasa en un momento y se puede contar.',
      ejemplos: ['Cada toque de la campana es un suceso.', 'La salida de un bus del terminal es un suceso.', 'Tres timbrazos son tres sucesos.'] },
    { termino: 'intervalo', def: 'El tiempo que pasa entre un suceso y el siguiente.',
      formas: ['intervalo', 'intervalos'], simple: 'La espera entre una vez y la siguiente.',
      ejemplos: ['Si el timbre suena a las 8:00 y a las 8:45, el intervalo es de 45 minutos.', 'Entre dos toques seguidos hay un intervalo.', 'Un bus cada 10 minutos: intervalos de 10 minutos.'] },
    { termino: 'campanada', def: 'Cada golpe que da una campana; los relojes de campana dan tantas como la hora que marcan.',
      formas: ['campanada', 'campanadas'], simple: 'Un golpe de campana.',
      ejemplos: ['A la 1:00, un reloj de campana da una campanada.', 'Dos campanadas seguidas tienen un solo intervalo entre ellas.', 'A las 3:00, el reloj da tres campanadas.'] },
    { termino: 'frecuencia', def: 'Qué tan seguido se repite un suceso: una vez cada cierto tiempo.',
      formas: ['frecuencia', 'frecuencias'], simple: 'Cada cuánto se repite algo.',
      ejemplos: ['«Una pastilla cada 12 horas» dice la frecuencia de las tomas.', 'Un bus cada 10 minutos sale con más frecuencia que uno cada 30.', 'El recreo tiene una frecuencia de una vez por día de clases.'] },
    { termino: 'toma', def: 'Cada vez que toca recibir la pastilla o el jarabe de una receta.',
      formas: ['toma', 'tomas'], simple: 'Cada vez que toca tomar la pastilla.',
      ejemplos: ['Una pastilla a las 8:00 y otra a las 20:00 son dos tomas.', 'En una toma pueden ir dos pastillas a la vez.', 'La primera toma marca la hora 0 de la receta.'] },
    { termino: 'tratamiento', def: 'El tiempo que va desde la primera toma de una receta hasta la última de todas.',
      formas: ['tratamiento', 'tratamientos'], simple: 'Todo el tiempo que dura una receta.',
      ejemplos: ['Un tratamiento con tomas el lunes y el martes a las 8:00 dura 24 horas.', 'El tratamiento empieza con la primera toma.', 'Dos recetas pueden tener las mismas pastillas y tratamientos de distinta duración.'] },
    { termino: 'múltiplo', def: 'Lo que da un número al multiplicarlo por 1, 2, 3 y así: lo contiene una cantidad exacta de veces.',
      formas: ['múltiplo', 'múltiplos'], simple: 'Lo que sale al contar de tanto en tanto.',
      ejemplos: ['Los múltiplos de 5 son 5, 10, 15, 20…', '21 es múltiplo de 7, porque 7 × 3 = 21.', '10 no es múltiplo de 4: al dividirlo sobran 2.'] },
    { termino: 'MCM', def: 'El número más pequeño, mayor que 0, que es múltiplo de dos o más números a la vez.',
      formas: ['MCM', 'menor múltiplo común', 'mínimo común múltiplo'], simple: 'El primer número que está en las dos listas.',
      ejemplos: ['El MCM de 2 y 3 es 6.', 'El MCM de 5 y 10 es 10, porque 10 ya es múltiplo de 5.', 'El MCM de 4 y 5 es 20, igual que su producto.'] },
    { termino: 'producto', def: 'El resultado de multiplicar dos o más números.',
      formas: ['producto', 'productos'], simple: 'Lo que da una multiplicación.',
      ejemplos: ['El producto de 3 y 5 es 15.', 'El producto de dos números siempre es múltiplo de los dos.', 'El producto de 2, 3 y 4 es 24.'] },
    { termino: 'etapa', def: 'Cada una de las partes de un ciclo, que van siempre en el mismo orden.',
      formas: ['etapa', 'etapas'], simple: 'Cada parte de algo que se repite.',
      ejemplos: ['En un semáforo, la luz verde es una etapa.', 'Lavar, enjuagar y secar son tres etapas.', 'Las etapas de un ciclo pueden durar distinto.'] },
    { termino: 'vuelta completa', def: 'Una repetición entera de un ciclo, desde que arranca su primera etapa hasta que termina la última.',
      formas: ['vuelta completa', 'vueltas completas'], simple: 'Una repetición entera, de principio a fin.',
      ejemplos: ['Del lunes al lunes siguiente, la semana da una vuelta completa.', 'Después de una vuelta completa, todo queda como al arrancar.', 'En 50 s, un ciclo de 20 s da 2 vueltas completas y sobran 10 s.'] },
    { termino: 'cociente', def: 'Las veces enteras que un número cabe en otro al dividir.',
      formas: ['cociente', 'cocientes'], simple: 'Cuántas veces cabe, sin contar lo que sobra.',
      ejemplos: ['17 entre 5 da cociente 3 y sobran 2.', '20 entre 4 da cociente 5 y no sobra nada.', 'En 50 s caben 2 vueltas de 20 s: el cociente es 2.'] },
  ];
  const IDEAS = [toques, tomasIdea, turnos, ciclos];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.frecuencia-de-sucesos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-sucesos.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/contenido/escenas/razonamiento-matematico/frecuencia-de-sucesos.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      N: 'el número de sucesos (toques, tomas, salidas)',
      t: 'lo que dura un intervalo, entre un suceso y el siguiente',
      T: 'el tiempo total: del primer suceso al último, o desde el arranque de un ciclo',
      k: 'las unidades que van en cada suceso (pastillas por toma)',
      a: 'cada cuánto se repite el suceso A',
      b: 'cada cuánto se repite el suceso B',
      C: 'lo que dura un ciclo completo: la suma de sus etapas',
      r: 'el residuo de dividir T entre C: lo que avanzó la vuelta que corre',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Medir el tiempo exigió procesos que se repiten y formas de contarlos. La historia de los relojes que reúne el NIST muestra una búsqueda de ritmos cada vez más estables. El ejercicio de campanadas guarda una pregunta sencilla: cuántos intervalos separan cierto número de golpes.',
      pregunta: '¿Se cuentan los golpes o los espacios entre ellos?',
      fuente: { titulo: 'A Walk Through Time - Early Clocks · NIST', url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks' },
    },
    ideas: IDEAS,
  };
});
