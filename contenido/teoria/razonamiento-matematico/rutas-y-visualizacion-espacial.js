/*
 * Teoría de «Rutas y visualización espacial» (razonamiento-matematico.rutas-y-visualizacion-espacial).
 * Rehecha el 23 dic 2026 (etapa 20, docs/etapa20/propuesta-rm-rutas.md): seis ideas, tres nuevas (paso obligado, leer
 * una palabra en un arreglo y plegar un desarrollo). Historia: el juego icosiano de Hamilton (1857).
 * Precisión: a cada esquina llegan las rutas de sus vecinas anteriores (se suman); si todas pasan por un punto, los
 * tramos se multiplican; dos vistas no siempre fijan un sólido; un desarrollo cierra solo si cada cuadro cae en su cara.
 * Colores (regla 4): naranja (c-o) las rutas que llegan, el tramo hasta P, la vista de frente y la cara elegida;
 * turquesa (c-i) las rutas desde P, la vista de lado y la cara opuesta; violeta (c-f) lo pedido ya hallado; carmín
 * (c-h) lo cerrado, lo cortado y el choque, siempre con ✗ o con su palabra. Sin verde (va junto al naranja).
 * Códigos de error: RMT-RUT-1 a RMT-RUT-25 (hipótesis de la propuesta), RME30 y RME5 (existentes).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: contar rutas sin dibujarlas todas y ver un sólido desde otra cara.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión.
 *   Resultado observable: cuenta rutas en planos, mapas, cajas y carteles de letras; halla el máximo de cajas con dos
 *   vistas; sabe qué caras de un desarrollo quedan opuestas.
 *   Orden de atención: 1.º el plano, la caja o el cartón · 2.º la lectura · acción principal fija.
 *   Duda que resuelve: «¿cuántos caminos hay sin dibujarlos todos?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de plantillas/cubitos-pintados arma los cubitos de la mesa «La pila que gira» desde sus alturas.
  // El motor nucleo/espacial3d.js pliega los desarrollos de la idea 6 y hace las cuentas de «El taller de los cubos».
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/cubitos-pintados/motor.js'), require('../../../nucleo/espacial3d.js'))
    : fabrica(root.Kit, root.MotorCubitos, root.Espacial3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC, ES) {
  'use strict';
  const PZ = 'rm-rutas';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const F = t => ({ v: 'c-f', t: String(t) });   // lo pedido, ya hallado
  const O = t => ({ v: 'c-o', t: String(t) });   // rutas que llegan · hasta P · frente · cara elegida
  const I = t => ({ v: 'c-i', t: String(t) });   // desde P · lado · cara opuesta
  const H = t => ({ v: 'c-h', t: String(t) });   // cerrado · cortado · choque
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const palabras = t => String(t).split(/\s+/).filter(Boolean).length;
  const plural = (n, uno, varios) => `${f(n)} ${n === 1 ? uno : varios}`;
  const TAB = () => Kit.piezas['rm-tablero'];
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.barajar = xs => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y hasta tres errores con su valor de verdad (sin repetir, sin negativos).
  function opcionesNum(correcta, distractores, texto = x => f(x)) {
    const vistos = new Set([String(correcta)]), ops = [{ id: 'c', texto: texto(correcta), correcta: true }];
    for (const x of distractores) {
      if (ops.length >= 4 || vistos.has(String(x.valor)) || (typeof x.valor === 'number' && (!Number.isFinite(x.valor) || x.valor < 0))) continue;
      vistos.add(String(x.valor));
      ops.push({ id: `e${ops.length}`, texto: texto(x.valor), error: x.error, siFuera: x.siFuera });
    }
    if (ops.length < 3) throw new Error(`opciones: solo ${ops.length} para ${correcta}`);
    return ops;
  }

  // ---------- Armado de los ejemplos (molde de la etapa 17) ----------
  // o: { nivel, titulo, enun, datos, figura, sol: [{ texto, ecuacion }], resp, espera, alts: [[valor, motivo?]], letra }.
  // Con alternativas: la correcta es la fila sin motivo; su letra se comprueba y los motivos de las demás van al resuelto.
  function armar(o) {
    const resp = String(o.resp), txt = v => String(v);
    if (o.espera !== undefined && String(o.espera) !== resp) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${resp}, no ${o.espera}`);
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enun, datos: o.datos, figura: o.figura, solucion: o.sol.slice(), respuesta: [F(o.unidad ? `${resp} ${o.unidad}` : resp)] };
    if (!o.figura) delete e.figura;
    if (o.alts) {
      const alts = o.alts.map(x => txt(x[0]));
      if (new Set(alts).size !== alts.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      const ic = o.alts.findIndex(x => x.length === 1);
      if (alts[ic] !== resp) throw new Error(`ejemplo «${o.titulo}»: la correcta no es ${alts[ic]} sino ${resp}`);
      if ('ABCDE'[ic] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta está en ${'ABCDE'[ic]}, no en ${o.letra}`);
      e.alternativas = alts;
      const motivos = o.alts.filter(x => x.length > 1).map(x => `${/^\d/.test(txt(x[0])) ? txt(x[0]) : `«${txt(x[0])}»`} ${x[1]}`);
      const una = `${Mayus(motivos.join('; '))}.`, mitad = Math.ceil(motivos.length / 2);
      const lineas = palabras(una) <= 30 ? [una] : [motivos.slice(0, mitad), motivos.slice(mitad)].map(l => `${Mayus(l.join('; '))}.`);
      e.solucion = e.solucion.concat(lineas.map(texto => ({ texto })));
      e.respuesta = [{ negrita: o.letra }, ', ', F(resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${o.titulo}»: ${e.solucion.length} líneas de resuelto (el tope es 4)`);
    return e;
  }
  // «Así se resuelve» y «Ahora tú» se reparten los casos según una huella del caso: nunca traen el mismo.
  const toca = (k, quien) => { let h = 2166136261; for (const ch of String(k)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (((h >>> 13) & 1) === 1) === (quien === 'r'); };
  // Casos ya usados en el juego, la predicción y los ejemplos: «Ahora tú» y «Así se resuelve» no los repiten.
  const USADOS = new Set();
  // Los datos de cada ejemplo, para rehacer sus cuentas aparte (prueba de la unidad y script de la sesión).
  const CUENTAS = [];

  // ====================================================================================================================
  // ---------- Motor del plano: rutas que solo avanzan al este (i + 1) o al norte (j + 1) ----------
  // o: { desde: [i0, j0], cerradas: ['i,j'], cortes: ['i,j|k,l'], diagonales: ['i,j|i+1,j+1'] }. Devuelve { 'i,j': rutas }.
  function cuenta(m, n, o = {}) {
    const [i0, j0] = o.desde || [0, 0], cerr = new Set(o.cerradas || []);
    const cort = new Set((o.cortes || []).flatMap(x => { const [a, b] = x.split('|'); return [`${a}|${b}`, `${b}|${a}`]; }));
    const diag = (o.diagonales || []).map(x => x.split('|')), T = {};
    for (let s = 0; s <= m + n; s++) for (let i = 0; i <= m; i++) {
      const j = s - i;
      if (j < 0 || j > n) continue;
      const k = `${i},${j}`;
      if (i < i0 || j < j0 || cerr.has(k)) { T[k] = 0; continue; }
      if (i === i0 && j === j0) { T[k] = 1; continue; }
      let v = 0;
      if (i > i0 && !cort.has(`${i - 1},${j}|${k}`)) v += T[`${i - 1},${j}`];
      if (j > j0 && !cort.has(`${i},${j - 1}|${k}`)) v += T[`${i},${j - 1}`];
      for (const [a, b] of diag) if (b === k && T[a] !== undefined) v += T[a];
      T[k] = v;
    }
    return T;
  }
  const total = (m, n, o) => cuenta(m, n, o)[`${m},${n}`];
  // Rutas de A a B que pasan por la esquina k (o por la cuadra k1|k2): las de A a k por las de k a B.
  const porEsquina = (m, n, k) => { const [i, j] = k.split(',').map(Number); return cuenta(m, n)[k] * cuenta(m, n, { desde: [i, j] })[`${m},${n}`]; };
  const porCuadra = (m, n, c) => { const [a, b] = c.split('|'), [i, j] = b.split(',').map(Number); return cuenta(m, n)[a] * cuenta(m, n, { desde: [i, j] })[`${m},${n}`]; };
  // Todas las rutas sin cierres, como texto de pasos E (este) y N (norte), en orden alfabético.
  function listaRutas(m, n) {
    const out = [], arma = (p, e, nn) => { if (!e && !nn) { out.push(p); return; } if (e) arma(p + 'E', e - 1, nn); if (nn) arma(p + 'N', e, nn - 1); };
    arma('', m, n);
    return out;
  }
  const puntosRuta = r => { const pts = ['0,0']; let i = 0, j = 0; for (const c of r) { if (c === 'E') i++; else j++; pts.push(`${i},${j}`); } return pts; };
  // Los números de cada esquina para el dibujo. o: { fin: color del número de B, capas: el número aparece por capas
  // (bordes en el corte 1; las demás en el corte i + j), sin: esquinas que no llevan número }.
  function numeros(T, m, n, o = {}) {
    const e = {};
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const k = `${i},${j}`;
      if (T[k] === undefined || (o.sin && o.sin.includes(k))) continue;
      e[k] = { t: String(T[k]), color: k === `${m},${n}` ? (o.fin || 'o') : (o.color && o.color(k)) || undefined, desde: o.capas ? (i === 0 || j === 0 ? 1 : i + j) : (o.desde || 0) };
    }
    return e;
  }
  const plano = (m, n, o = {}) => fig({
    modo: 'cuadras', m, n, marco: o.marco || [m, n], puntos: true, esquinas: o.esquinas || {}, cerradas: o.cerradas, cortes: o.cortes,
    diagonales: o.diagonales, obligado: o.obligado, obligados: o.obligados, rutas: o.rutas, casa: 'A', colegio: 'B', pie: o.pie,
  }, o.estado || {});
  const D_AVANZA = 'Solo se avanza al este (→) o al norte (↑).';
  const D_SUMA = 'A cada esquina llegan las rutas de la esquina de su izquierda más las de la de abajo.';

  // ---------- Idea 1: sumar las rutas que llegan ----------
  // Objeto de la primera pantalla: el plano del barrio de Rosa, de su casa A al colegio B. Cambia: cuántas cuadras al este
  // y al norte, y cuál de las rutas se dibuja. · Permanece: solo se avanza al este o al norte. · Progresa: el número de
  // cada esquina. · Se reserva: una esquina en obras (Predice). · Debe verse: cada número es la suma del de la izquierda
  // y el de abajo.
  const MARCO1 = [4, 3];
  const rutasJ1 = v => listaRutas(v.m, v.n);
  const indiceJ1 = v => { const N = rutasJ1(v).length; return N <= 12 ? (v.k - 1) % N : Math.floor((v.k - 1) * N / 12); };
  function dibujoJ1(v) {
    const T = cuenta(v.m, v.n), r = rutasJ1(v)[indiceJ1(v)];
    return plano(v.m, v.n, { marco: MARCO1, esquinas: numeros(T, v.m, v.n), rutas: [{ pts: puntosRuta(r), color: 'o' }] });
  }
  // La misión: un plano con exactamente 10 rutas (3 × 2 o 2 × 3).
  const SOL_J1 = [];
  for (let m = 1; m <= 4; m++) for (let n = 1; n <= 3; n++) if (total(m, n) === 10) SOL_J1.push(`${m}x${n}`);
  if (SOL_J1.join() !== '2x3,3x2') throw new Error(`juego de la idea 1: ${SOL_J1}`);
  // La predicción: 3 × 3 con la esquina (1, 1) en obras. Sin obras, 20; pasan por ella 2 · 6 = 12; quedan 8.
  const OBRA = '1,1', P1 = { m: 3, n: 3, cerradas: [OBRA] };
  if (total(3, 3) !== 20 || porEsquina(3, 3, OBRA) !== 12 || total(3, 3, P1) !== 8) throw new Error('predicción de la idea 1');
  const firma1 = (m, n, o = {}) => `plano ${m}x${n} c:${(o.cerradas || []).join(';')} k:${(o.cortes || []).join(';')} d:${(o.diagonales || []).join(';')} p:${(o.obligados || []).join(';')}`;
  USADOS.add(firma1(3, 3, P1));
  for (const x of SOL_J1) { const [m, n] = x.split('x').map(Number); USADOS.add(firma1(m, n)); }
  const conObra = (T, cerr) => Object.assign({}, T, ...cerr.map(k => ({ [k]: 0 })));

  // Casos de «Así se resuelve» y «Ahora tú»: simple, cerrada (una esquina en obras) o cortada (una cuadra cortada).
  function casoPlano(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      const m = r.ent(2, 5), n = r.ent(2, 4), o = {};
      if (tipo === 'simple' && m * n < 6) continue;
      if (tipo === 'cerrada') {
        const k = `${r.ent(0, m)},${r.ent(0, n)}`;
        if (k === '0,0' || k === `${m},${n}` || porEsquina(m, n, k) === 0) continue;
        o.cerradas = [k];
      }
      if (tipo === 'cortada') {
        const hor = r() < 0.5, a = hor ? [r.ent(0, m - 1), r.ent(0, n)] : [r.ent(0, m), r.ent(0, n - 1)], b = hor ? [a[0] + 1, a[1]] : [a[0], a[1] + 1];
        o.cortes = [`${a.join()}|${b.join()}`];
      }
      const T = cuenta(m, n, o), N = T[`${m},${n}`], firma = firma1(m, n, o);
      if (N < 2 || N > 60 || USADOS.has(firma) || (quien && !toca(firma + tipo, quien))) continue;
      const pasan = o.cerradas ? porEsquina(m, n, o.cerradas[0]) : o.cortes ? porCuadra(m, n, o.cortes[0]) : 0;
      // Auditoría (23 dic): si el cierre quita una o dos rutas, «olvida el cierre» y «resta una sola» quedan a menos del 2 %
      // de la correcta (56 contra 55); esos casos no se usan.
      if (tipo !== 'simple' && pasan - 1 <= 0.02 * N) continue;
      return { m, n, o, T, N, tipo, sin: total(m, n), pasan };
    }
    throw new Error('casoPlano');
  }
  const PIDE1 = { simple: '¿Cuántas rutas mínimas tiene?', cerrada: 'La esquina con ✗ está en obras. ¿Cuántas rutas mínimas le quedan?', cortada: 'La cuadra con ✗ está cortada. ¿Cuántas rutas mínimas le quedan?' };
  const enun1 = c => `Rosa va de A a B por un plano de ${plural(c.m, 'cuadra', 'cuadras')} al este y ${c.n} al norte. ${PIDE1[c.tipo]}`;
  const datos1 = c => [D_AVANZA].concat(c.tipo === 'simple' ? [] : [c.tipo === 'cerrada' ? 'Por una esquina en obras no se pasa.' : 'Por una cuadra cortada no se pasa.']);
  const fig1 = (c, conNum) => plano(c.m, c.n, { marco: [5, 4], cerradas: c.o.cerradas, cortes: c.o.cortes, esquinas: conNum ? numeros(conObra(c.T, c.o.cerradas || []), c.m, c.n, { fin: 'f', sin: c.o.cerradas }) : {} });
  // Lo que llega a B: de la izquierda y de abajo (sin contar lo que viene por una cuadra cortada).
  function llegadas(c) {
    const { m, n, T } = c, cort = c.o.cortes || [], izq = `${m - 1},${n}`, aba = `${m},${n - 1}`;
    const corta = k => cort.includes(`${k}|${m},${n}`) || cort.includes(`${m},${n}|${k}`);
    return [corta(izq) ? 0 : T[izq], corta(aba) ? 0 : T[aba]];
  }
  function opciones1(c) {
    const { m, n, N } = c, [iz] = llegadas(c);
    if (c.tipo === 'simple') return opcionesNum(N, [
      { valor: m * n, error: 'RMT-RUT-2', siFuera: `Bien que miras el plano entero. Pero ${m * n} son las manzanas; las rutas se cuentan sumando esquina por esquina.` },
      // Auditoría (23 dic): un error mayor que la correcta (antes era siempre la más grande): duplicar en cada cuadra.
      { valor: 2 ** (m + n), error: 'RMT-RUT-17', siFuera: `Bien que en muchas esquinas hay dos calles para elegir. Pero en los bordes de arriba y de la derecha queda una sola: no se duplica en cada cuadra, y ${2 ** (m + n)} es demasiado.` },
      { valor: m + n, error: 'RMT-RUT-1', siFuera: `Bien que cada ruta camina ${m + n} cuadras. Pero ese es el largo de una ruta, no cuántas rutas hay.` },
      { valor: iz, error: 'RMT-RUT-3', siFuera: `Bien que sumas desde la izquierda: llegan ${iz}. Pero a B también llegan rutas por abajo, y se suman.` },
    ]);
    const que = c.tipo === 'cerrada' ? 'la esquina en obras' : 'la cuadra cortada';
    return opcionesNum(N, [
      { valor: c.sin, error: 'RMT-RUT-4', siFuera: `Bien que sin cierres hay ${c.sin}. Pero ${que} quita las rutas que pasaban por ahí.` },
      { valor: c.sin - 1, error: 'RMT-RUT-5', siFuera: `Bien que restas. Pero ${que} no quita una sola ruta: quita las ${c.pasan} que pasaban por ahí.` },
      { valor: c.pasan, error: 'RMT-RUT-5', siFuera: `Bien que cuentas las que pasan por ${que}: son ${c.pasan}. Pero esas son las que se pierden, no las que quedan.` },
    ]);
  }
  const respuesta1 = c => `${plural(c.N, 'ruta', 'rutas')}`;

  const plano1 = {
    id: 'rutas-en-el-plano',
    titulo: 'Sumar las rutas que llegan',
    pregunta: '¿Cuántas rutas hay sin dibujarlas todas?',
    temas: ['Rutas en el plano'],
    pieza: PZ,
    aprendizaje: 'Si solo se avanza al este o al norte, cada esquina suma las rutas de la esquina de su izquierda y las de abajo.',
    actividad: 'Cambiar el tamaño del barrio de Rosa y mirar sus rutas.',
    // Lee: el barrio, qué es una ruta mínima y cómo se escribe un número en cada esquina. No dice la regla de la suma.
    lee: {
      tarjetas: [
        { titulo: 'El camino de Rosa', texto: 'Rosa va de su casa A al colegio B por las calles de su barrio. Para no dar vueltas, en cada esquina solo avanza al este (→) o al norte (↑), nunca hacia atrás.',
          pieza: PZ, dibujo: plano(3, 2, { marco: MARCO1 }) },
        { titulo: 'Rutas mínimas', texto: 'Una ruta mínima es un camino sin pasos de más: todas caminan las mismas cuadras y solo cambia el orden. Dos rutas son distintas si en algún momento toman calles distintas.' },
        { titulo: 'Un número en cada esquina', texto: 'En cada esquina se puede escribir de cuántas maneras se llega a ella desde A. A la esquina de al lado de A se llega de una sola manera.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las cuadras al este y al norte, y recorre las rutas una por una. Mira el número de cada esquina y el de sus dos vecinas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa va de su casa A al colegio B, solo al este o al norte. Cambia el barrio y recorre sus rutas.',
      mision: {
        texto: 'Arma un barrio con exactamente 10 rutas de la casa al colegio.',
        logrado: v => total(v.m, v.n) === 10,
        bien: ['Diez rutas. Mira el número del colegio y los de sus dos vecinas.'],
      },
      voz: 'Mira el número de cada esquina y el de sus vecinas.',
      leyenda: [
        { s: '3', t: 'en una esquina: las rutas hasta ella' },
        { s: O('—'), t: 'naranja: la ruta elegida' },
        { s: 'A, B', t: 'la casa y el colegio' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Cuadras al este', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'n', etiqueta: 'Cuadras al norte', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 'k', etiqueta: 'Ruta', min: 1, max: 12, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => dibujoJ1(v),
      lectura: v => [`Ruta ${indiceJ1(v) + 1} de ${plural(rutasJ1(v).length, 'ruta mínima', 'rutas mínimas')}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'El barrio de Rosa ahora tiene 3 cuadras al este y 3 al norte, y la esquina marcada está en obras: no se puede pasar por ahí. ¿Cuántas rutas mínimas le quedan?',
      datos: ['Sin obras hay 20 rutas mínimas.', D_AVANZA],
      voz: 'Escribe el número de cada esquina.',
      opciones: [
        { id: 'veinte', texto: '20', error: 'RMT-RUT-4', siFuera: 'Bien que recuerdas las 20 rutas sin obras. Pero la esquina en obras corta las rutas que pasaban por ella.' },
        { id: 'c', texto: '8', correcta: true },
        { id: 'diecinueve', texto: '19', error: 'RMT-RUT-5', siFuera: 'Bien que restas lo que corta la obra. Pero no corta una sola ruta: por esa esquina pasaban 12.' },
        { id: 'doce', texto: '12', error: 'RMT-RUT-5', siFuera: 'Bien que cuentas las rutas por la obra: 2 hasta ella por 6 desde ella. Pero esas son las que se pierden.' },
      ],
      dibujo: plano(3, 3, { cerradas: [OBRA] }),
      revelar: plano(3, 3, { cerradas: [OBRA], esquinas: numeros(conObra(cuenta(3, 3, P1), [OBRA]), 3, 3, { fin: 'f' }) }),
      coincide: 'Coincide: la obra vale 0 y las demás esquinas suman sus dos vecinas hasta llegar a 8.',
      noCoincide: 'Revisemos esquina por esquina, sumando la de la izquierda y la de abajo.',
    },
    mira: {
      haz: ['Pon 1 en los dos bordes', 'Suma las que llegan', 'Llega al colegio'],
      pieza: PZ,
      datos: plano(3, 3, { cerradas: [OBRA], esquinas: numeros(conObra(cuenta(3, 3, P1), [OBRA]), 3, 3, { fin: 'f', capas: true }) }).datos,
      voz: 'Cada esquina suma la de su izquierda y la de abajo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Rosa solo avanza al este o al norte. Entonces a cada esquina se llega desde la esquina de su izquierda o desde la de abajo.' },
        { estado: { corte: 1 }, texto: 'Por el borde de abajo y por el de la izquierda hay un solo camino: en esas esquinas se escribe 1.' },
        { estado: { corte: 3 }, texto: 'La esquina en obras vale 0: ninguna ruta pasa por ella. Las demás suman: a la que está a su derecha llegan 0 por la izquierda y 1 por abajo.', ecuacion: ['0 + 1 = 1'] },
        { estado: { corte: 6 }, texto: ['Sumando así se llega al colegio: 4 rutas por la izquierda y 4 por abajo. Es el principio de adición.'], ecuacion: ['4 + 4 = ', F('8')] },
      ],
    },
    regla: {
      texto: 'Cuando solo se avanza al este o al norte, escribe 1 en la salida. A cada esquina llegan las rutas de su izquierda más las de abajo; en un borde hay una sola vecina: vale 1 mientras nada la corte. Una esquina cerrada vale 0, y por una cuadra cortada no llega nada. La llegada da el total.',
      ecuacion: [O('rutas a una esquina'), ' = izquierda + abajo'],
      dibujo: plano(2, 2, { esquinas: numeros(cuenta(2, 2), 2, 2) }),
      condicion: 'solo se avanza hacia la llegada: si se puede volver atrás, las rutas no se cuentan con esta suma.',
      voz: 'Se suma lo que llega de las dos vecinas.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = casoPlano(r, ['simple', 'cerrada', 'cortada'][s % 3], 'r'), [iz, ab] = llegadas(c);
        const cierre = c.tipo === 'simple' ? `Cada ruta camina ${c.m + c.n} cuadras; lo que cambia es el orden de los pasos. Por eso hay muchas más rutas que cuadras.`
          : `Sin el cierre serían ${c.sin}; ${c.tipo === 'cerrada' ? 'por la esquina en obras' : 'por la cuadra cortada'} pasaban ${c.pasan}, y ${c.sin} − ${c.pasan} = ${c.N}.`;
        return {
          enunciado: enun1(c), datos: datos1(c), dibujo: fig1(c, false),
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas rutas mínimas van de A a B avanzando solo al este o al norte.' },
            { tipo: 'datos', texto: `El plano tiene ${c.m} cuadras al este y ${c.n} al norte${c.tipo === 'simple' ? '' : c.tipo === 'cerrada' ? ', con una esquina en obras' : ', con una cuadra cortada'}.` },
            { tipo: 'regla', texto: `A cada esquina llegan las rutas de su izquierda más las de abajo.${c.tipo === 'cerrada' ? ' La esquina en obras vale 0.' : c.tipo === 'cortada' ? ' Por la cuadra cortada no llega nada.' : ''}` },
            { tipo: 'cuentas', texto: 'Escribo 1 en A y sumo esquina por esquina hasta B.', ecuacion: [`${iz} + ${ab} = `, F(c.N)], dibujo: fig1(c, true) },
            { tipo: 'sentido', texto: cierre },
          ],
          respuesta: [F(respuesta1(c))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 simple · 1 esquina en obras · 2 cuadra cortada.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe en cada esquina cuántas rutas llegan.',
      generar(s) {
        const r = azar(s), c = casoPlano(r, ['simple', 'cerrada', 'cortada'][s % 3], 'a'), [iz, ab] = llegadas(c);
        return { pregunta: enun1(c), datos: datos1(c), dibujo: fig1(c, false), opciones: opciones1(c),
          solucion: { texto: `Sumo esquina por esquina desde A${c.tipo === 'simple' ? '' : '; lo cerrado no aporta'}. A B llegan ${iz} por la izquierda y ${ab} por abajo.`, ecuacion: [`${iz} + ${ab} = `, F(c.N)], dibujo: fig1(c, true) } };
      },
    },
  };

  // ---------- Ejemplos de «Sumar las rutas que llegan» ----------
  // Cada respuesta la da cuenta() sobre el plano dibujado y su «espera» la comprueba. Cuentas rehechas aparte (script de
  // la sesión en Python, por fuerza bruta: lista todas las rutas y quita las que tocan lo cerrado): 15/15.
  function ej1(o) {
    const { m, n } = o, opc = { cerradas: o.cerradas, cortes: o.cortes, diagonales: o.diagonales }, T = cuenta(m, n, opc), N = T[`${m},${n}`];
    USADOS.add(firma1(m, n, opc));
    CUENTAS.push({ idea: 1, titulo: o.titulo, m, n, cerradas: o.cerradas || [], cortes: o.cortes || [], diagonales: o.diagonales || [], respuesta: N });
    const iz = T[`${m - 1},${n}`], ab = T[`${m},${n - 1}`], dg = (o.diagonales || []).filter(x => x.endsWith(`|${m},${n}`)).map(x => T[x.split('|')[0]]);
    const corta = k => (o.cortes || []).some(x => x === `${k}|${m},${n}` || x === `${m},${n}|${k}`);
    const sumandos = [corta(`${m - 1},${n}`) ? 0 : iz, corta(`${m},${n - 1}`) ? 0 : ab].concat(dg);
    const datos = [D_AVANZA].concat(o.cerradas ? ['Por una esquina con ✗ no se pasa.'] : [], o.cortes ? ['Por una cuadra con ✗ no se pasa.'] : [], o.diagonales ? ['La calle en diagonal también avanza hacia B.'] : []);
    // De dónde sale cada sumando (lectura en frío, 23 dic: «4 + 2 = 6» llegaba sin decir de qué esquinas).
    const llegan = [corta(`${m - 1},${n}`) ? 'nada desde su izquierda, por la cuadra cortada' : `${iz} desde la esquina de su izquierda`,
      corta(`${m},${n - 1}`) ? 'nada desde abajo, por la cuadra cortada' : `${ab} desde la de abajo`].concat(dg.map(v => `${v} por la diagonal`));
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos: o.datos || datos,
      figura: plano(m, n, { marco: [5, 4], cerradas: o.cerradas, cortes: o.cortes, diagonales: o.diagonales }), resp: N, unidad: o.alts ? undefined : 'rutas', espera: o.espera, alts: o.alts, letra: o.letra,
      sol: [{ texto: o.sol1 || `Escribo 1 en A y sumo esquina por esquina${o.cerradas ? '; lo cerrado vale 0' : ''}${o.diagonales ? '; la diagonal suma la esquina de donde sale' : ''}. A B llegan ${lista(llegan)}.`, ecuacion: [`${sumandos.join(' + ')} = `, F(N)] }].concat(o.mas || []) });
  }
  const EJEMPLOS_1 = [
    ej1({ nivel: 1, titulo: 'Un barrio de 2 × 2', m: 2, n: 2, espera: 6,
      enun: 'Rosa va de A a B por un barrio de 2 cuadras al este y 2 al norte. ¿Cuántas rutas mínimas tiene?' }),
    ej1({ nivel: 1, titulo: 'Tres al este, una al norte', m: 3, n: 1, espera: 4,
      enun: 'Un repartidor va de A a B: 3 cuadras al este y 1 al norte. ¿Cuántas rutas mínimas puede tomar?',
      mas: [{ texto: 'Cada ruta se distingue por la cuadra donde sube al norte: hay 4 lugares para subir.' }] }),
    ej1({ nivel: 1, titulo: 'Una esquina en obras', m: 2, n: 2, cerradas: ['1,1'], espera: 2,
      enun: 'En un barrio de 2 cuadras al este y 2 al norte, la esquina del centro está en obras. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Solo quedan las dos rutas por los bordes.' }] }),
    ej1({ nivel: 1, titulo: 'Un barrio alargado', m: 4, n: 2, espera: 15,
      enun: 'Rosa va de A a B por un barrio de 4 cuadras al este y 2 al norte. ¿Cuántas rutas mínimas tiene?' }),
    ej1({ nivel: 1, titulo: 'La primera cuadra cortada', m: 2, n: 2, cortes: ['0,0|1,0'], espera: 3,
      enun: 'En un barrio de 2 × 2 cuadras, la primera cuadra al este desde A está cortada. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Toda ruta que queda empieza subiendo al norte.' }] }),
    ej1({ nivel: 2, titulo: 'Obras cerca del colegio', m: 3, n: 3, cerradas: ['2,1'], espera: 11,
      enun: 'En un barrio de 3 cuadras al este y 3 al norte, la esquina con ✗ está en obras. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Sin obras serían 20; por esa esquina pasaban 3 · 3 = 9, y 20 − 9 = 11.' }] }),
    ej1({ nivel: 2, titulo: 'Un barrio de 4 × 3', m: 4, n: 3, espera: 35,
      enun: 'Un mototaxi va de A a B por un barrio de 4 cuadras al este y 3 al norte. ¿Cuántas rutas mínimas puede tomar?' }),
    ej1({ nivel: 2, titulo: 'Una cuadra cortada al medio', m: 3, n: 2, cortes: ['1,1|2,1'], espera: 6,
      enun: 'En un barrio de 3 cuadras al este y 2 al norte, la cuadra con ✗ está cortada. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Sin el corte serían 10; por esa cuadra pasaban 2 · 2 = 4.' }] }),
    ej1({ nivel: 2, titulo: 'Dos esquinas en obras', m: 3, n: 3, cerradas: ['1,0', '2,2'], espera: 4,
      enun: 'En un barrio de 3 × 3 cuadras hay dos esquinas en obras, marcadas con ✗. ¿Cuántas rutas mínimas quedan de A a B?' }),
    ej1({ nivel: 2, titulo: 'Una calle en diagonal', m: 3, n: 2, diagonales: ['1,0|2,1'], espera: 12,
      enun: 'Un barrio de 3 × 2 cuadras tiene una calle en diagonal que cruza una manzana hacia el noreste. ¿Cuántas rutas de A a B hay, sin retroceder?',
      mas: [{ texto: 'La diagonal suma a su esquina de llegada las rutas de la esquina de donde sale.' }] }),
    ej1({ nivel: 3, titulo: 'Obras en el barrio grande', m: 4, n: 3, cerradas: ['2,1'], letra: 'D',
      enun: 'En un barrio de 4 cuadras al este y 3 al norte, la esquina con ✗ está en obras. ¿Cuántas rutas mínimas quedan de A a B?',
      alts: [['35', 'olvida la obra'], ['34', 'resta una sola ruta'], ['18', 'cuenta las que pasan por la obra: 3 · 6'], ['17'], ['7', 'suma las cuadras']],
      mas: [{ texto: 'Sin obras: 35; por la obra pasan 3 · 6 = 18; quedan 35 − 18 = 17.' }] }),
    ej1({ nivel: 3, titulo: 'Un corte en el barrio grande', m: 5, n: 3, cortes: ['2,2|2,3'], letra: 'B',
      enun: 'En un barrio de 5 cuadras al este y 3 al norte, la cuadra con ✗ está cortada. ¿Cuántas rutas mínimas quedan de A a B?',
      alts: [['56', 'olvida el corte'], ['50'], ['6', 'cuenta las que pasan por la cuadra: 6 · 1'], ['55', 'resta una sola ruta'], ['15', 'multiplica las cuadras']] }),
    ej1({ nivel: 3, titulo: 'Diagonal y obras', m: 3, n: 3, diagonales: ['0,1|1,2'], cerradas: ['2,1'], letra: 'A',
      enun: 'Un barrio de 3 × 3 cuadras tiene una calle en diagonal hacia el noreste y una esquina en obras. ¿Cuántas rutas de A a B hay, sin retroceder?',
      alts: [['14'], ['20', 'olvida la diagonal y la obra'], ['11', 'olvida la diagonal'], ['23', 'olvida la obra'], ['17', 'suma dos veces las rutas por la diagonal']] }),
    ej1({ nivel: 3, titulo: 'Dos obras en un barrio cuadrado', m: 4, n: 4, cerradas: ['1,1', '3,3'], letra: 'E',
      enun: 'En un barrio de 4 cuadras al este y 4 al norte hay dos esquinas en obras, marcadas con ✗. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Con las obras en 0, la fila de arriba queda 1, 3, 7, 7, y la columna de la derecha, de abajo hacia arriba, 1, 3, 7, 7.' }],
      alts: [['70', 'olvida las obras'], ['68', 'resta una ruta por obra'], ['30', 'quita solo una de las obras'], ['40', 'cuenta las que pasan por una obra'], ['14']] }),
    ej1({ nivel: 3, titulo: 'Diagonal en un barrio alargado', m: 5, n: 2, diagonales: ['2,0|3,1'], letra: 'C',
      enun: 'Un barrio de 5 cuadras al este y 2 al norte tiene una calle en diagonal hacia el noreste. ¿Cuántas rutas de A a B hay, sin retroceder?',
      alts: [['21', 'olvida la diagonal'], ['7', 'suma las cuadras'], ['24'], ['10', 'multiplica las cuadras'], ['22', 'suma una sola ruta por la diagonal']] }),
  ];
  plano1.ejemplos = EJEMPLOS_1;

  // ====================================================================================================================
  // ---------- Idea 2: pasar por un punto obligado ----------
  // Objeto de la primera pantalla: el mapa de caminos de un pueblo A a otro B, pasando por la feria P. Cambia: cuántos
  // caminos hay en cada tramo. · Permanece: toda ruta pasa por la feria. · Progresa: el número de rutas. · Se reserva: un
  // plano con una esquina obligada (Predice). · Debe verse: cada camino del primer tramo sigue con todos los del segundo.
  const NODOS2 = [{ id: 'A', x: 0.6, y: 2.2, t: 'A' }, { id: 'P', x: 5, y: 2.2, t: 'P' }, { id: 'B', x: 9.4, y: 2.2, t: 'B' }];
  const red2 = (a, b, o = {}) => fig({ modo: 'red', ancho: 10, alto: 4.4, nodos: NODOS2, grupos: [{ de: 'A', a: 'P', k: a, color: 'o' }, { de: 'P', a: 'B', k: b, color: 'i' }], pie: o.pie });
  const SOL_J2 = [];
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) if (a * b === 12) SOL_J2.push(`${a}x${b}`);
  if (SOL_J2.join() !== '3x4,4x3') throw new Error('juego de la idea 2');
  // La predicción: plano de 4 × 2 con la esquina obligada P = (2, 1). Hasta P: 3; desde P: 3; por P: 9 de 15.
  const P2 = { m: 4, n: 2, P: '2,1' };
  const hastaP = (m, n, k) => cuenta(m, n)[k];
  const desdeP = (m, n, k) => { const [i, j] = k.split(',').map(Number); return cuenta(m, n, { desde: [i, j] })[`${m},${n}`]; };
  if (hastaP(4, 2, P2.P) !== 3 || desdeP(4, 2, P2.P) !== 3 || total(4, 2) !== 15) throw new Error('predicción de la idea 2');
  USADOS.add(firma1(4, 2, { obligados: [P2.P] }));
  // Números de dos tramos: hasta P en naranja (corte 1) y desde P en turquesa (corte 2). P lleva el número del primer tramo.
  function numerosTramos(m, n, k, o = {}) {
    const [pi, pj] = k.split(',').map(Number), T1 = cuenta(m, n), T2 = cuenta(m, n, { desde: [pi, pj] }), e = {};
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const q = `${i},${j}`;
      if (i <= pi && j <= pj) e[q] = { t: String(T1[q]), color: 'o', desde: 1 };
      else if (i >= pi && j >= pj) e[q] = { t: String(T2[q]), color: q === `${m},${n}` ? (o.fin || 'i') : 'i', desde: 2 };
    }
    return e;
  }
  const PUEBLOS = {
    dos: { nodos: NODOS2, alto: 4.4 },
    tres: { nodos: [{ id: 'A', x: 0.6, y: 2.2, t: 'A' }, { id: 'P', x: 3.53, y: 2.2, t: 'P' }, { id: 'Q', x: 6.47, y: 2.2, t: 'Q' }, { id: 'B', x: 9.4, y: 2.2, t: 'B' }], alto: 4.4 },
    rombo: { nodos: [{ id: 'A', x: 0.6, y: 2.7, t: 'A' }, { id: 'P', x: 5, y: 0.9, t: 'P' }, { id: 'Q', x: 5, y: 4.5, t: 'Q' }, { id: 'B', x: 9.4, y: 2.7, t: 'B' }], alto: 5.4 },
  };
  const red = (forma, grupos) => fig({ modo: 'red', ancho: 10, alto: PUEBLOS[forma].alto, nodos: PUEBLOS[forma].nodos, grupos });
  const D_MULT = 'Cada camino de un tramo puede seguir con cualquiera del tramo siguiente.';
  const D_P = 'P es el punto por donde toda ruta debe pasar.';
  const firma2 = c => `${c.tipo} ${JSON.stringify(c.v)}`;
  function caso2(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      let c;
      if (tipo === 'pueblos2') { const a = r.ent(2, 5), b = r.ent(2, 5); if (a === b) continue; c = { v: [a, b], N: a * b }; }
      if (tipo === 'pueblos3') { const a = r.ent(2, 4), b = r.ent(2, 4), d = r.ent(2, 4); c = { v: [a, b, d], N: a * b * d }; }
      if (tipo === 'dosVias') { const v = [r.ent(1, 4), r.ent(1, 4), r.ent(1, 4), r.ent(1, 4)]; if (v[0] * v[1] === v[2] * v[3]) continue; c = { v, N: v[0] * v[1] + v[2] * v[3] }; }
      if (tipo === 'obligado') {
        const m = r.ent(3, 5), n = r.ent(2, 4), k = `${r.ent(1, m - 1)},${r.ent(1, n - 1)}`;
        c = { v: [m, n, k], m, n, P: k, h: hastaP(m, n, k), d: desdeP(m, n, k), N: hastaP(m, n, k) * desdeP(m, n, k) };
        if (USADOS.has(firma1(m, n, { obligados: [k] }))) continue;
      }
      if (tipo === 'dosPuntos') {
        const m = r.ent(3, 5), n = r.ent(2, 4), p = [r.ent(1, m - 2), r.ent(0, n - 1)], q = [r.ent(p[0] + 1, m - 1), r.ent(Math.max(p[1], 1), n)];
        if (p[0] === 0 && p[1] === 0) continue;
        const P = p.join(), Q = q.join(), t1 = hastaP(m, n, P), t2 = cuenta(m, n, { desde: p })[Q], t3 = desdeP(m, n, Q);
        if (t2 < 2 || t1 < 2) continue;
        c = { v: [m, n, P, Q], m, n, P, Q, t: [t1, t2, t3], N: t1 * t2 * t3 };
      }
      c.tipo = tipo;
      if (c.N > 80 || (quien && !toca(firma2(c) + tipo, quien))) continue;
      return c;
    }
    throw new Error('caso2');
  }
  function enun2(c) {
    const [a, b, d, e] = c.v;
    if (c.tipo === 'pueblos2') return `De A a la feria P hay ${plural(a, 'camino', 'caminos')}, y de P a B hay ${b}. ¿Cuántas rutas van de A a B pasando por P?`;
    if (c.tipo === 'pueblos3') return `De A a P hay ${plural(a, 'camino', 'caminos')}; de P a Q, ${b}; y de Q a B, ${d}. ¿Cuántas rutas van de A a B?`;
    if (c.tipo === 'dosVias') return `De A a B se va por P o por Q. Hay ${a} de A a P, ${b} de P a B, ${d} de A a Q y ${e} de Q a B. ¿Cuántas rutas hay?`;
    if (c.tipo === 'obligado') return `Rosa va de A a B por un plano de ${plural(c.m, 'cuadra', 'cuadras')} al este y ${c.n} al norte, y debe pasar por la esquina P. ¿Cuántas rutas mínimas tiene?`;
    return `Rosa va de A a B por un plano de ${c.m} cuadras al este y ${c.n} al norte, y debe pasar por P y luego por Q. ¿Cuántas rutas mínimas tiene?`;
  }
  const datos2 = c => (c.tipo === 'obligado' || c.tipo === 'dosPuntos' ? [D_AVANZA, D_P] : c.tipo === 'dosVias' ? ['Los números son caminos entre pueblos.', 'Una ruta va por P o por Q, no por los dos.'] : [D_MULT]);
  function fig2(c, conNum) {
    const [a, b, d, e] = c.v;
    if (c.tipo === 'pueblos2') return red('dos', [{ de: 'A', a: 'P', k: a, color: 'o' }, { de: 'P', a: 'B', k: b, color: 'i' }]);
    if (c.tipo === 'pueblos3') return red('tres', [{ de: 'A', a: 'P', k: a }, { de: 'P', a: 'Q', k: b }, { de: 'Q', a: 'B', k: d }]);
    if (c.tipo === 'dosVias') return red('rombo', [{ de: 'A', a: 'P', k: a, color: 'o' }, { de: 'P', a: 'B', k: b, color: 'o' }, { de: 'A', a: 'Q', k: d, color: 'i' }, { de: 'Q', a: 'B', k: e, color: 'i' }]);
    if (c.tipo === 'obligado') return plano(c.m, c.n, { marco: [5, 4], obligado: c.P, esquinas: conNum ? numerosTramos(c.m, c.n, c.P, { fin: 'f' }) : {}, estado: { corte: conNum ? 2 : 0 } });
    return plano(c.m, c.n, { marco: [5, 4], obligados: [[c.P, 'P'], [c.Q, 'Q']] });
  }
  function opciones2(c) {
    const [a, b, d, e] = c.v;
    if (c.tipo === 'pueblos2') return opcionesNum(c.N, [
      { valor: a + b, error: 'RMT-RUT-6', siFuera: `Bien que cuentas los dos tramos. Pero no se suman: cada uno de los ${a} caminos sigue con cualquiera de los ${b}.` },
      // Auditoría (23 dic): un error mayor que la correcta, para que no sea siempre la más grande (antes, «una ruta de más»).
      { valor: a * b + a + b, error: 'RMT-RUT-7', siFuera: `Bien que multiplicas: ${a} · ${b} = ${a * b}. Pero sumarle los ${a} y los ${b} caminos de cada tramo, ${a * b + a + b}, cuenta caminos que no llegan de A a B.` },
      { valor: Math.max(a, b), error: 'RMT-RUT-7', siFuera: `Bien que el tramo con más caminos tiene ${Math.max(a, b)}. Pero cada uno de esos caminos sigue con varios del otro tramo.` },
      { valor: Math.min(a, b), error: 'RMT-RUT-7', siFuera: `Bien que el tramo con menos caminos tiene ${Math.min(a, b)}. Pero cada uno de esos caminos sigue con varios del otro tramo.` },
    ]);
    if (c.tipo === 'pueblos3') return opcionesNum(c.N, [
      { valor: a + b + d, error: 'RMT-RUT-6', siFuera: `Bien que cuentas los tres tramos. Pero se multiplican: cada camino sigue con cualquiera del tramo siguiente.` },
      { valor: a * b, error: 'RMT-RUT-8', siFuera: `Bien que multiplicas ${a} · ${b}. Pero falta el tercer tramo, de Q a B, con sus ${d} caminos.` },
      { valor: c.N + a + b + d, error: 'RMT-RUT-7', siFuera: `Bien que multiplicas: ${c.N} rutas completas. Pero sumarle los caminos de cada tramo, ${c.N + a + b + d}, cuenta caminos que no llegan de A a B.` },
      { valor: a * b + d, error: 'RMT-RUT-8', siFuera: `Bien que multiplicas los dos primeros tramos. Pero el tercero también se multiplica: cada ruta hasta Q sigue con los ${d} caminos.` },
    ]);
    if (c.tipo === 'dosVias') return opcionesNum(c.N, [
      { valor: a * b * d * e, error: 'RMT-RUT-9', siFuera: `Bien que multiplicas dentro de cada vía. Pero las dos vías no se multiplican entre sí, ${a * b} · ${d * e}: una ruta va por P o por Q.` },
      { valor: a + b + d + e, error: 'RMT-RUT-6', siFuera: 'Bien que sumas las dos vías. Pero dentro de cada vía los tramos se multiplican, no se suman.' },
      { valor: (a + d) * (b + e), error: 'RMT-RUT-9', siFuera: `Bien que juntas los caminos que salen de A y los que llegan a B. Pero ${a + d} · ${b + e} cuenta rutas que van a P y siguen desde Q, y esas no existen.` },
      { valor: a * b, error: 'RMT-RUT-10', siFuera: `Bien que cuentas las rutas por P: ${a * b}. Pero también se puede ir por Q.` },
      { valor: d * e, error: 'RMT-RUT-10', siFuera: `Bien que cuentas las rutas por Q: ${d * e}. Pero también se puede ir por P.` },
    ]);
    if (c.tipo === 'obligado') return opcionesNum(c.N, [
      { valor: c.h + c.d, error: 'RMT-RUT-6', siFuera: `Bien que partes en dos tramos: ${c.h} hasta P y ${c.d} desde P. Pero se multiplican, no se suman.` },
      { valor: total(c.m, c.n), error: 'RMT-RUT-11', siFuera: `Bien que el plano entero tiene ${total(c.m, c.n)} rutas. Pero no todas pasan por P.` },
      { valor: c.h, error: 'RMT-RUT-10', siFuera: `Bien que hasta P llegan ${c.h}. Pero desde P cada una sigue de ${c.d} maneras.` },
      { valor: c.d, error: 'RMT-RUT-10', siFuera: `Bien que desde P salen ${c.d}. Pero a P se llega de ${c.h} maneras, y cada una sigue con todas esas.` },
    ]);
    const [t1, t2, t3] = c.t;
    return opcionesNum(c.N, [
      { valor: t1 + t2 + t3, error: 'RMT-RUT-6', siFuera: `Bien que partes en tres tramos: ${t1}, ${t2} y ${t3}. Pero se multiplican, no se suman.` },
      { valor: t1 * t2, error: 'RMT-RUT-8', siFuera: `Bien que multiplicas hasta Q: ${t1} · ${t2}. Pero falta el tramo de Q a B.` },
      { valor: total(c.m, c.n), error: 'RMT-RUT-11', siFuera: `Bien que el plano entero tiene ${total(c.m, c.n)} rutas. Pero no todas pasan por P y Q.` },
      { valor: t2 * t3, error: 'RMT-RUT-8', siFuera: `Bien que multiplicas desde P: ${t2} · ${t3}. Pero falta el tramo de A a P.` },
    ]);
  }
  function cuentas2(c) {
    const [a, b, d, e] = c.v;
    if (c.tipo === 'pueblos2') return [O(a), ' · ', I(b), ' = ', F(c.N)];
    if (c.tipo === 'pueblos3') return [`${a} · ${b} · ${d} = `, F(c.N)];
    if (c.tipo === 'dosVias') return [O(`${a} · ${b}`), ' + ', I(`${d} · ${e}`), ' = ', F(c.N)];
    if (c.tipo === 'obligado') return [O(c.h), ' · ', I(c.d), ' = ', F(c.N)];
    return [`${c.t.join(' · ')} = `, F(c.N)];
  }

  const obligado = {
    id: 'paso-obligado',
    titulo: 'Pasar por un punto obligado',
    pregunta: '¿Qué pasa con las rutas si hay que pasar por un punto?',
    temas: ['Rutas en el plano'],
    pieza: PZ,
    aprendizaje: 'Si toda ruta pasa por un punto P, se cuentan las rutas hasta P y desde P, y se multiplican.',
    actividad: 'Cambiar cuántos caminos hay a la feria y desde la feria.',
    // Lee: el mapa de caminos y qué es un punto obligado. No dice que los tramos se multiplican (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El camino a la feria', texto: 'Don Julio lleva sus papas del pueblo A al pueblo B, pero antes tiene que pasar por la feria P. Entre los pueblos hay varios caminos de tierra.',
          pieza: PZ, dibujo: red2(2, 2) },
        { titulo: 'Un punto obligado', texto: 'Un punto obligado es un lugar por donde toda ruta debe pasar. Parte el viaje en dos tramos: de A a P y de P a B. Una ruta completa elige un camino en cada tramo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos caminos hay en cada tramo. Mira cuántas rutas completas salen cada vez.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Don Julio va de A a B pasando siempre por la feria P. Cambia cuántos caminos hay en cada tramo.',
      mision: {
        texto: 'Logra exactamente 12 rutas de A a B pasando por la feria.',
        logrado: v => v.a * v.b === 12,
        bien: ['Doce rutas. Mira cuántos caminos tiene cada tramo.'],
      },
      voz: 'Una ruta elige un camino en cada tramo.',
      leyenda: [
        { s: O('—'), t: 'caminos de A a la feria' },
        { s: I('—'), t: 'caminos de la feria a B' },
        { s: 'P', t: 'la feria, por donde se pasa' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Caminos de A a P', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'Caminos de P a B', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => red2(v.a, v.b),
      lectura: v => [`De A a B por la feria: ${plural(v.a * v.b, 'ruta', 'rutas')}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Rosa va de A a B por un plano de 4 cuadras al este y 2 al norte, y debe pasar por la esquina P, donde compra pan. ¿Cuántas rutas mínimas tiene?',
      datos: ['Sin pasar por P habría 15 rutas mínimas.', D_AVANZA],
      voz: 'Parte el viaje en dos tramos.',
      opciones: [
        { id: 'seis', texto: '6', error: 'RMT-RUT-6', siFuera: 'Bien que partes el viaje: 3 rutas hasta P y 3 desde P. Pero cada ruta hasta P sigue con cualquiera de las 3: no se suman.' },
        { id: 'quince', texto: '15', error: 'RMT-RUT-11', siFuera: 'Bien que recuerdas las 15 rutas del plano. Pero varias no pasan por P, y esas no sirven.' },
        { id: 'c', texto: '9', correcta: true },
        { id: 'tres', texto: '3', error: 'RMT-RUT-10', siFuera: 'Bien que hasta P llegan 3. Pero desde P cada una sigue de 3 maneras hasta B.' },
      ],
      dibujo: plano(4, 2, { obligado: P2.P }),
      revelar: plano(4, 2, { obligado: P2.P, esquinas: numerosTramos(4, 2, P2.P, { fin: 'f' }), estado: { corte: 2 } }),
      coincide: 'Coincide: 3 rutas hasta P, y cada una sigue de 3 maneras: 3 · 3 = 9.',
      noCoincide: 'Revisemos los dos tramos por separado.',
    },
    mira: {
      haz: ['Cuenta las rutas hasta P', 'Cuenta las rutas desde P', 'Multiplica los dos tramos'],
      pieza: PZ,
      datos: plano(4, 2, { obligado: P2.P, esquinas: numerosTramos(4, 2, P2.P, { fin: 'f' }) }).datos,
      voz: 'Primero hasta P; después, desde P.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Toda ruta pasa por P: el viaje se parte en dos tramos, de A a P y de P a B.' },
        { estado: { corte: 1 }, texto: ['Hasta P se suma como siempre, esquina por esquina: a P llegan ', O('3'), ' rutas.'] },
        { estado: { corte: 2 }, texto: ['Desde P se empieza otra vez con 1, como si P fuera la salida: a B llegan ', I('3'), ' rutas desde P.'] },
        { estado: { corte: 2 }, texto: 'Cada una de las 3 rutas hasta P puede seguir con cualquiera de las 3 desde P. Es el principio de multiplicación.', ecuacion: [O('3'), ' · ', I('3'), ' = ', F('9')] },
      ],
    },
    regla: {
      texto: 'Si toda ruta pasa por un punto P, cuenta aparte las rutas de la salida a P y las de P a la llegada, empezando otra vez con 1 en P. Cada ruta del primer tramo sigue con cualquiera del segundo: se multiplican. Con más puntos obligados, se multiplican todos los tramos.',
      ecuacion: [F('rutas'), ' = ', O('de A a P'), ' · ', I('de P a B')],
      dibujo: red2(2, 3),
      condicion: 'toda ruta pasa por P y cualquier ruta hasta P puede seguir con cualquier ruta desde P.',
      voz: 'Los tramos seguidos se multiplican.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const tipo = ['pueblos2', 'obligado', 'dosVias', 'pueblos3', 'dosPuntos'][s % 5], r = azar(s + 900), c = caso2(r, tipo, 'r');
        const [a, b, d, e] = c.v;
        const tengo = { pueblos2: `Dos tramos: ${a} caminos de A a P y ${b} de P a B.`, pueblos3: `Tres tramos seguidos: ${a}, ${b} y ${d} caminos.`,
          dosVias: `Dos vías: por P (${a} y ${b} caminos) o por Q (${d} y ${e}).`, obligado: `Un plano de ${c.m} × ${c.n} con la esquina obligada P.`,
          dosPuntos: `Un plano de ${c.m} × ${c.n} con dos puntos obligados: P y luego Q.` }[tipo];
        const regla = tipo === 'dosVias' ? 'Dentro de cada vía, los tramos se multiplican. Como una ruta va por P o por Q, las dos vías se suman.'
          : tipo === 'obligado' || tipo === 'dosPuntos' ? 'Cuento cada tramo como un plano aparte, empezando con 1 en cada punto obligado. Los tramos seguidos se multiplican.'
            : 'Cada camino de un tramo sigue con cualquiera del tramo siguiente: los tramos se multiplican.';
        const cierre = tipo === 'dosVias' ? `Por P hay ${a * b} y por Q hay ${d * e}; ninguna ruta va por las dos.` : tipo === 'obligado' ? `Es menos que las ${total(c.m, c.n)} rutas del plano: las que no pasan por P no cuentan.`
          : tipo === 'dosPuntos' ? `Es menos que las ${total(c.m, c.n)} rutas del plano entero.` : 'Es más que la suma de los caminos: cada uno se combina con todos los del tramo siguiente.';
        return {
          enunciado: enun2(c), datos: datos2(c), dibujo: fig2(c, false),
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas rutas distintas van de A a B.' },
            { tipo: 'datos', texto: tengo },
            { tipo: 'regla', texto: regla },
            { tipo: 'cuentas', texto: tipo === 'obligado' ? `Hasta P llegan ${c.h}; desde P hasta B, ${c.d}.` : tipo === 'dosPuntos' ? `Hasta P: ${c.t[0]}; de P a Q: ${c.t[1]}; de Q a B: ${c.t[2]}.` : 'Multiplico los tramos seguidos.', ecuacion: cuentas2(c), dibujo: tipo === 'obligado' ? fig2(c, true) : undefined },
            { tipo: 'sentido', texto: cierre },
          ],
          respuesta: [F(plural(c.N, 'ruta', 'rutas'))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 5): dos tramos · esquina obligada · dos vías · tres tramos · dos esquinas obligadas.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta cada tramo y multiplica los seguidos.',
      generar(s) {
        const tipo = ['pueblos2', 'obligado', 'dosVias', 'pueblos3', 'dosPuntos'][s % 5], r = azar(s), c = caso2(r, tipo, 'a');
        const txt = { pueblos2: 'Los dos tramos se multiplican.', pueblos3: 'Los tres tramos se multiplican.', dosVias: 'Cada vía multiplica sus tramos, y las dos vías se suman.',
          obligado: `Hasta P llegan ${c.h} y desde P salen ${c.d}: se multiplican.`, dosPuntos: c.t ? `Tramos: ${c.t[0]} hasta P, ${c.t[1]} de P a Q y ${c.t[2]} de Q a B; se multiplican.` : '' }[tipo];
        return { pregunta: enun2(c), datos: datos2(c), dibujo: fig2(c, false), opciones: opciones2(c),
          solucion: { texto: txt, ecuacion: cuentas2(c), dibujo: tipo === 'obligado' ? fig2(c, true) : undefined } };
      },
    },
  };

  // ---------- Ejemplos de «Pasar por un punto obligado» ----------
  // Cuentas rehechas aparte (script de la sesión: lista todas las rutas y se queda con las que pasan por los puntos).
  function ej2(o) {
    let N, figura, sol;
    if (o.red) {
      const [forma, tramos] = o.red;
      const vias = forma === 'rombo' ? [tramos[0] * tramos[1], tramos[2] * tramos[3]] : null;
      N = vias ? vias[0] + vias[1] + (tramos[4] || 0) : tramos.reduce((x, y) => x * y, 1);
      const gr = forma === 'dos' ? [['A', 'P', 'o'], ['P', 'B', 'i']] : forma === 'tres' ? [['A', 'P'], ['P', 'Q'], ['Q', 'B']] : [['A', 'P', 'o'], ['P', 'B', 'o'], ['A', 'Q', 'i'], ['Q', 'B', 'i'], ['A', 'B']];
      figura = red(forma, gr.slice(0, tramos.length).map((g, k) => ({ de: g[0], a: g[1], k: tramos[k], color: g[2] })));
      sol = vias ? [{ texto: `Por P: ${tramos[0]} · ${tramos[1]}; por Q: ${tramos[2]} · ${tramos[3]}${tramos[4] ? `; directo: ${tramos[4]}` : ''}. Las vías se suman.`, ecuacion: [O(vias[0]), ' + ', I(vias[1])].concat(tramos[4] ? [` + ${tramos[4]}`] : [], [' = ', F(N)]) }]
        : [{ texto: 'Cada camino de un tramo sigue con cualquiera del siguiente: multiplico.', ecuacion: [`${tramos.join(' · ')} = `, F(N)] }];
      CUENTAS.push({ idea: 2, titulo: o.titulo, red: o.red, respuesta: N });
    } else {
      const { m, n } = o, pts = o.pts, tr = [];
      let prev = [0, 0];
      for (const q of pts.concat([`${m},${n}`])) { tr.push(cuenta(m, n, { desde: prev })[q]); prev = q.split(',').map(Number); }
      N = o.evita ? total(m, n) - tr.reduce((x, y) => x * y, 1) : tr.reduce((x, y) => x * y, 1);
      USADOS.add(firma1(m, n, { obligados: pts }));
      figura = plano(m, n, { marco: [5, 4], obligados: pts.map((q, k) => [q, o.evita ? 'P' : 'PQ'[k]]), cerradas: o.evita ? pts : undefined });
      sol = o.evita ? [{ texto: `Las que pasan por P: ${tr.join(' · ')} = ${tr[0] * tr[1]}. Sin condición hay ${total(m, n)}.`, ecuacion: [`${total(m, n)} − ${tr[0] * tr[1]} = `, F(N)] }]
        : [{ texto: `Cuento cada tramo empezando con 1 en ${pts.length === 1 ? 'P' : 'cada punto'}: ${tr.join(', ')}. Los tramos se multiplican.`, ecuacion: [`${tr.join(' · ')} = `, F(N)] }];
      CUENTAS.push({ idea: 2, titulo: o.titulo, m, n, pts, evita: !!o.evita, respuesta: N });
    }
    const datos = o.datos || (o.red ? (o.red[0] === 'rombo' ? [o.red[1][4] ? 'Una ruta va por un solo pueblo de en medio, o directo por el atajo.' : 'Una ruta va por un solo pueblo de en medio: por P o por Q.'] : [D_MULT]) : o.evita ? [D_AVANZA, 'La esquina P está cerrada.'] : [D_AVANZA, o.pts.length > 1 ? 'Toda ruta pasa primero por P y después por Q.' : D_P]);
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos, figura, resp: N, unidad: o.alts ? undefined : 'rutas', espera: o.espera, alts: o.alts, letra: o.letra, sol: sol.concat(o.mas || []) });
  }
  const EJEMPLOS_2 = [
    ej2({ nivel: 1, titulo: 'Dos caminos y tres', red: ['dos', [2, 3]], espera: 6,
      enun: 'De la chacra A a la feria P hay 2 caminos, y de P al pueblo B hay 3. ¿Cuántas rutas van de A a B pasando por P?' }),
    ej2({ nivel: 1, titulo: 'Cuatro caminos y dos', red: ['dos', [4, 2]], espera: 8,
      enun: 'Del colegio A a la plaza P hay 4 calles, y de P a la casa B hay 2. ¿Cuántas rutas van de A a B pasando por P?' }),
    ej2({ nivel: 1, titulo: 'Una esquina obligada', m: 2, n: 2, pts: ['1,1'], espera: 4,
      enun: 'Rosa va de A a B en un barrio de 2 × 2 cuadras y debe pasar por la esquina del centro, P. ¿Cuántas rutas mínimas tiene?' }),
    ej2({ nivel: 1, titulo: 'Tres tramos seguidos', red: ['tres', [2, 2, 2]], espera: 8,
      enun: 'De A a P hay 2 caminos, de P a Q hay 2 y de Q a B hay 2. ¿Cuántas rutas van de A a B?' }),
    ej2({ nivel: 1, titulo: 'Un solo camino en un tramo', red: ['dos', [1, 4]], espera: 4,
      enun: 'De A a la feria P hay un solo puente, y de P a B hay 4 caminos. ¿Cuántas rutas van de A a B pasando por P?' }),
    ej2({ nivel: 2, titulo: 'La bodega del barrio', m: 4, n: 3, pts: ['2,1'], espera: 18,
      enun: 'Rosa va de A a B por un barrio de 4 cuadras al este y 3 al norte, y debe pasar por la bodega P. ¿Cuántas rutas mínimas tiene?' }),
    ej2({ nivel: 2, titulo: 'Por arriba o por abajo', red: ['rombo', [2, 3, 1, 2]], espera: 8,
      enun: 'De A a B se va por P o por Q. Hay 2 caminos de A a P, 3 de P a B, 1 de A a Q y 2 de Q a B. ¿Cuántas rutas hay?' }),
    ej2({ nivel: 2, titulo: 'Dos esquinas obligadas', m: 4, n: 2, pts: ['1,1', '3,1'], espera: 4,
      enun: 'Rosa va de A a B en un barrio de 4 × 2 cuadras y debe pasar por P y luego por Q. ¿Cuántas rutas mínimas tiene?' }),
    ej2({ nivel: 2, titulo: 'Evitar la esquina P', m: 3, n: 2, pts: ['1,1'], evita: true, espera: 4,
      enun: 'En un barrio de 3 × 2 cuadras, la esquina P está cerrada. ¿Cuántas rutas mínimas quedan de A a B?',
      mas: [{ texto: 'Se cuentan las que pasan por P y se restan del total.' }] }),
    ej2({ nivel: 2, titulo: 'Tres tramos distintos', red: ['tres', [3, 1, 4]], espera: 12,
      enun: 'De A a P hay 3 trochas, de P a Q un solo puente y de Q a B hay 4 caminos. ¿Cuántas rutas van de A a B?' }),
    ej2({ nivel: 3, titulo: 'Dos vías y un atajo', red: ['rombo', [3, 2, 2, 2, 1]], letra: 'B',
      enun: 'De A a B se va por P, por Q o por un atajo. Hay 3 caminos de A a P, 2 de P a B, 2 de A a Q, 2 de Q a B. ¿Cuántas rutas hay?',
      alts: [['10', 'olvida el atajo, o suma todos los caminos'], ['11'], ['25', 'multiplica las dos vías: 6 · 4 + 1'], ['21', 'junta idas y vueltas: 5 · 4 + 1'], ['6', 'cuenta solo las rutas por P']] }),
    ej2({ nivel: 3, titulo: 'La bodega y la farmacia', m: 5, n: 3, pts: ['1,1', '3,2'], letra: 'D',
      enun: 'Rosa va de A a B por un barrio de 5 × 3 cuadras y debe pasar por la bodega P y luego por la farmacia Q. ¿Cuántas rutas mínimas tiene?',
      alts: [['56', 'cuenta todas las rutas del barrio'], ['8', 'suma los tramos'], ['6', 'olvida el último tramo'], ['18'], ['30', 'cuenta solo las que pasan por P']] }),
    ej2({ nivel: 3, titulo: 'Sin pasar por la obra', m: 4, n: 3, pts: ['2,2'], evita: true, letra: 'A',
      enun: 'En un barrio de 4 × 3 cuadras, la esquina P está en obras. ¿Cuántas rutas mínimas quedan de A a B?',
      alts: [['17'], ['18', 'cuenta las que pasan por P'], ['35', 'olvida la obra'], ['34', 'resta una sola ruta'], ['9', 'suma los tramos']] }),
    ej2({ nivel: 3, titulo: 'Trochas, puentes y caminos', red: ['tres', [2, 3, 3]], letra: 'C',
      enun: 'De A a P hay 2 caminos, de P a Q hay 3 y de Q a B hay 3. ¿Cuántas rutas van de A a B?',
      alts: [['8', 'suma los tramos'], ['6', 'olvida el último tramo'], ['18'], ['9', 'olvida el primer tramo'], ['27', 'pone 3 caminos en cada tramo']] }),
    ej2({ nivel: 3, titulo: 'Un barrio de 4 × 4', m: 4, n: 4, pts: ['2,2'], letra: 'E',
      enun: 'Rosa va de A a B por un barrio de 4 × 4 cuadras y debe pasar por la plaza P, en la esquina del centro. ¿Cuántas rutas mínimas tiene?',
      alts: [['70', 'cuenta todas las rutas'], ['12', 'suma los tramos'], ['6', 'cuenta un solo tramo'], ['34', 'resta del total'], ['36']] }),
  ];
  obligado.ejemplos = EJEMPLOS_2;

  // ====================================================================================================================
  // ---------- Idea 3: rutas por las aristas ----------
  // Objeto de la primera pantalla: una caja de alambre y una hormiga que va de A a la esquina opuesta B. Cambia: el ancho
  // de la caja y la ruta que se dibuja. · Permanece: fondo 1 y alto 1; cada paso acerca a B. · Progresa: el número de
  // cada vértice. · Se reserva: la caja de 2 × 1 × 2 (Predice). · Debe verse: cada vértice suma lo de sus tres vecinos.
  // x: a la derecha (ancho a), y: al fondo (fondo b), z: hacia arriba (alto c). Los números van en cada vértice.
  function cuenta3(a, b, c, o = {}) {
    const cerr = new Set(o.cerrados || []), cort = new Set((o.cortes || []).flatMap(x => { const [p, q] = x.split('|'); return [`${p}|${q}`, `${q}|${p}`]; }));
    const [x0, y0, z0] = o.desde || [0, 0, 0], T = {};
    for (let s = 0; s <= a + b + c; s++) for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) {
      const z = s - x - y;
      if (z < 0 || z > c) continue;
      const k = `${x},${y},${z}`;
      if (x < x0 || y < y0 || z < z0 || cerr.has(k)) { T[k] = 0; continue; }
      if (x === x0 && y === y0 && z === z0) { T[k] = 1; continue; }
      let v = 0;
      for (const p of [[x - 1, y, z], [x, y - 1, z], [x, y, z - 1]]) {
        const q = p.join();
        if (T[q] !== undefined && !cort.has(`${q}|${k}`)) v += T[q];
      }
      T[k] = v;
    }
    return T;
  }
  const total3 = (a, b, c, o) => cuenta3(a, b, c, o)[`${a},${b},${c}`];
  const por3 = (a, b, c, k) => cuenta3(a, b, c)[k] * cuenta3(a, b, c, { desde: k.split(',').map(Number) })[`${a},${b},${c}`];
  const porArista3 = (a, b, c, e) => { const [p, q] = e.split('|'); return cuenta3(a, b, c)[p] * cuenta3(a, b, c, { desde: q.split(',').map(Number) })[`${a},${b},${c}`]; };
  function listaRutas3(a, b, c) {
    const out = [], arma = (p, x, y, z) => { if (!x && !y && !z) { out.push(p); return; } if (x) arma(p + 'x', x - 1, y, z); if (y) arma(p + 'y', x, y - 1, z); if (z) arma(p + 'z', x, y, z - 1); };
    arma('', a, b, c);
    return out;
  }
  const puntosRuta3 = r => { const q = [0, 0, 0], pts = ['0,0,0']; for (const d of r) { q['xyz'.indexOf(d)]++; pts.push(q.join()); } return pts; };
  function numeros3(T, a, b, c, o = {}) {
    const e = {};
    for (const k of Object.keys(T)) {
      if (o.sin && o.sin.includes(k)) continue;
      const s = k.split(',').map(Number).reduce((x, y) => x + y, 0);
      e[k] = { t: String(T[k]), color: k === `${a},${b},${c}` ? (o.fin || 'o') : undefined, desde: o.capas ? Math.max(1, s) : 0 };
    }
    return e;
  }
  const caja = (a, b, c, o = {}) => fig({ modo: 'caja', a, b, c, marco: o.marco || [a, b, c], nums: o.nums || {}, cerrados: o.cerrados, cortes: o.cortes, ruta: o.ruta, entradas: o.entradas, hormiga: o.hormiga !== false, pie: o.pie }, o.estado || {});
  const D_PASOS3 = 'Cada paso va por una arista a la derecha, al fondo o hacia arriba.';
  const D_MED3 = 'Las medidas se cuentan en aristas.';
  // El juego: ancho 1, 2 o 3; fondo y alto 1. Rutas: 6, 12 y 20.
  const rutasJ3 = v => listaRutas3(v.a, 1, 1);
  const indiceJ3 = v => { const N = rutasJ3(v).length; return N <= 12 ? (v.k - 1) % N : Math.floor((v.k - 1) * N / 12); };
  const dibujoJ3 = v => caja(v.a, 1, 1, { marco: [3, 1, 1], nums: numeros3(cuenta3(v.a, 1, 1), v.a, 1, 1), ruta: { pts: puntosRuta3(rutasJ3(v)[indiceJ3(v)]), color: 'o' } });
  if ([1, 2, 3].map(a => total3(a, 1, 1)).join() !== '6,12,20') throw new Error('juego de la idea 3');
  // La predicción: 2 × 1 × 2. A B llegan 12 + 6 + 12 = 30.
  if (total3(2, 1, 2) !== 30) throw new Error('predicción de la idea 3');
  const firma3 = (a, b, c, o = {}) => `caja ${a}x${b}x${c} c:${(o.cerrados || []).join(';')} k:${(o.cortes || []).join(';')}`;
  for (const [a, b, c] of [[2, 1, 2], [2, 2, 1], [1, 2, 2], [1, 1, 1], [2, 1, 1], [3, 1, 1]]) USADOS.add(firma3(a, b, c));
  function caso3(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      const a = r.ent(1, 4), b = r.ent(1, 2), c = r.ent(1, 3), o = {};
      if ((b === 2 && a + c > 4) || (a > 3 && c > 2)) continue;
      if (tipo === 'cerrado') {
        const k = `${r.ent(0, a)},${r.ent(0, b)},${r.ent(0, c)}`;
        if (k === '0,0,0' || k === `${a},${b},${c}` || por3(a, b, c, k) === 0) continue;
        o.cerrados = [k];
      }
      if (tipo === 'rota') {
        const p = [r.ent(0, a), r.ent(0, b), r.ent(0, c)], d = r.ent(0, 2), q = p.slice();
        q[d]++;
        if (q[d] > [a, b, c][d]) continue;
        o.cortes = [`${p.join()}|${q.join()}`];
      }
      const T = cuenta3(a, b, c, o), N = T[`${a},${b},${c}`], firma = firma3(a, b, c, o);
      if (N < 2 || N > 99 || USADOS.has(firma) || (quien && !toca(firma + tipo + (tipo === 'caja' ? '#' : ''), quien))) continue;
      if (tipo === 'caja' && a + b + c < 4) continue;
      const pasan = o.cerrados ? por3(a, b, c, o.cerrados[0]) : o.cortes ? porArista3(a, b, c, o.cortes[0]) : 0;
      if (tipo !== 'caja' && pasan - 1 <= 0.02 * N) continue;   // como en el plano: ningún distractor a menos del 2 %
      return { a, b, c, o, T, N, tipo, sin: total3(a, b, c), pasan };
    }
    throw new Error('caso3');
  }
  const PIDE3 = { caja: '¿Cuántas rutas mínimas tiene?', cerrado: 'El vértice con ✗ tiene una gota de pegamento. ¿Cuántas rutas mínimas le quedan?', rota: 'La arista con ✗ está rota. ¿Cuántas rutas mínimas le quedan?' };
  const enun3 = c => `Una hormiga va de A a B por una caja de alambre de ${c.a} de ancho, ${c.b} de fondo y ${c.c} de alto. ${PIDE3[c.tipo]}`;
  const datos3 = c => [D_PASOS3, D_MED3].concat(c.tipo === 'caja' ? [] : [c.tipo === 'cerrado' ? 'Por un vértice con pegamento no se pasa.' : 'Por una arista rota no se pasa.']);
  const fig3 = (c, conNum) => caja(c.a, c.b, c.c, { cerrados: c.o.cerrados, cortes: c.o.cortes, nums: conNum ? numeros3(Object.assign({}, c.T, ...(c.o.cerrados || []).map(k => ({ [k]: 0 }))), c.a, c.b, c.c, { fin: 'f' }) : {} });
  // Lo que llega a B desde sus tres vecinos (sin lo que viene por una arista rota).
  function llegadas3(c) {
    const { a, b } = c, cc = c.c, B = `${a},${b},${cc}`, cort = c.o.cortes || [];
    return [[a - 1, b, cc], [a, b - 1, cc], [a, b, cc - 1]].map(p => p.join()).filter(k => c.T[k] !== undefined && !cort.includes(`${k}|${B}`) && !cort.includes(`${B}|${k}`)).map(k => c.T[k]);
  }
  const plano3 = (a, c) => listaRutas(a, c).length;   // la cara de adelante: un plano de a × c
  function opciones3(c) {
    if (c.tipo === 'caja') return opcionesNum(c.N, [
      { valor: c.a + c.b + c.c, error: 'RMT-RUT-12', siFuera: `Bien que cada ruta camina ${c.a + c.b + c.c} aristas. Pero ese es su largo, no cuántas rutas hay.` },
      { valor: 3 ** (c.a + c.b + c.c), error: 'RMT-RUT-17', siFuera: `Bien que en A hay tres aristas para elegir. Pero en los bordes de la caja quedan menos: no se triplica en cada paso, y ${3 ** (c.a + c.b + c.c)} es demasiado.` },
      { valor: plano3(c.a, c.c), error: 'RMT-RUT-13', siFuera: `Bien que en la cara de adelante hay ${plano3(c.a, c.c)} rutas. Pero la hormiga también puede ir al fondo en cualquier momento.` },
      { valor: c.a * c.b * c.c, error: 'RMT-RUT-14', siFuera: `Bien que miras toda la caja. Pero ${c.a * c.b * c.c} es lo que cabe adentro en cubitos, no las rutas.` },
    ]);
    const que = c.tipo === 'cerrado' ? 'el vértice con pegamento' : 'la arista rota';
    return opcionesNum(c.N, [
      { valor: c.sin, error: 'RMT-RUT-4', siFuera: `Bien que la caja sana tiene ${c.sin} rutas. Pero ${que} quita las que pasaban por ahí.` },
      { valor: c.sin - 1, error: 'RMT-RUT-5', siFuera: `Bien que restas. Pero ${que} no quita una sola ruta: quita las ${c.pasan} que pasaban por ahí.` },
      { valor: c.pasan, error: 'RMT-RUT-5', siFuera: `Bien que cuentas las que pasan por ${que}: ${c.pasan}. Pero esas son las que se pierden.` },
    ]);
  }

  const espacio = {
    id: 'rutas-en-el-espacio',
    titulo: 'Rutas por las aristas',
    pregunta: '¿Cómo se cuentan las rutas en una caja?',
    temas: ['Rutas en el espacio'],
    pieza: PZ,
    aprendizaje: 'En una caja de alambre, cada vértice suma las rutas de sus tres vecinos: el de la izquierda, el de adelante y el de abajo.',
    actividad: 'Estirar la caja de la hormiga y recorrer sus rutas.',
    lee: {
      tarjetas: [
        { titulo: 'La hormiga en la caja', texto: 'Una hormiga camina por los alambres de una caja, de la esquina A a la esquina opuesta B. Cada alambre recto entre dos vértices es una arista.',
          pieza: PZ, dibujo: caja(2, 1, 1, { marco: [3, 1, 1] }) },
        { titulo: 'Tres direcciones', texto: 'En el plano se avanzaba de dos maneras. En la caja hay tres: a la derecha, al fondo o hacia arriba. Una ruta mínima nunca va a la izquierda, hacia adelante ni hacia abajo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Estira la caja y recorre sus rutas. Mira el número de cada vértice y cuántos vecinos le llegan.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La hormiga va de A a B por los alambres: a la derecha, al fondo o hacia arriba. Estira la caja y recorre sus rutas.',
      mision: {
        texto: 'Arma una caja con exactamente 20 rutas mínimas de A a B.',
        logrado: v => total3(v.a, 1, 1) === 20,
        bien: ['Veinte rutas. Mira qué tres números se suman en B.'],
      },
      voz: 'Mira cuántos vecinos le llegan a cada vértice.',
      leyenda: [
        { s: '2', t: 'en un vértice: las rutas hasta él' },
        { s: O('—'), t: 'naranja: la ruta elegida' },
        { s: 'A, B', t: 'salida y llegada de la hormiga' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Ancho de la caja', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
        { id: 'k', etiqueta: 'Ruta', min: 1, max: 12, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => dibujoJ3(v),
      lectura: v => [`Ruta ${indiceJ3(v) + 1} de ${plural(rutasJ3(v).length, 'ruta mínima', 'rutas mínimas')}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Ahora la caja mide 2 de ancho, 1 de fondo y 2 de alto. ¿Cuántas rutas mínimas tiene la hormiga de A a B?',
      datos: [D_PASOS3, D_MED3],
      voz: 'Escribe un número en cada vértice.',
      opciones: [
        { id: 'seis', texto: '6', error: 'RMT-RUT-13', siFuera: 'Bien que la cara de adelante, de 2 × 2, tiene 6 rutas. Pero la hormiga puede ir al fondo en cualquier momento, no solo al final.' },
        { id: 'doce', texto: '12', error: 'RMT-RUT-13', siFuera: 'Bien que sumas la cara de adelante y la de atrás: 6 + 6. Pero también hay rutas que cambian de cara a mitad de camino.' },
        { id: 'c', texto: '30', correcta: true },
        { id: 'cinco', texto: '5', error: 'RMT-RUT-12', siFuera: 'Bien que cada ruta camina 5 aristas: 2 + 1 + 2. Pero ese es su largo, no cuántas rutas hay.' },
      ],
      dibujo: caja(2, 1, 2),
      revelar: caja(2, 1, 2, { nums: numeros3(cuenta3(2, 1, 2), 2, 1, 2, { fin: 'f' }) }),
      coincide: 'Coincide: a B llegan las rutas de sus tres vecinos, 12 + 6 + 12 = 30.',
      noCoincide: 'Revisemos vértice por vértice, sumando sus tres vecinos.',
    },
    mira: {
      haz: ['Pon 1 en los vecinos de A', 'Suma en cada vértice', 'Llega al vértice B'],
      pieza: PZ,
      datos: caja(2, 1, 2, { nums: numeros3(cuenta3(2, 1, 2), 2, 1, 2, { fin: 'f', capas: true }) }).datos,
      voz: 'Cada vértice suma sus tres vecinos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'A cada vértice se llega con un paso a la derecha, al fondo o hacia arriba: desde el vecino de su izquierda, el de adelante (en la diagonal) o el de abajo.' },
        { estado: { corte: 1 }, texto: 'A los vértices que tocan A se llega de una sola manera: llevan 1.' },
        { estado: { corte: 3 }, texto: 'Cada vértice suma lo que traen sus vecinos. Al vértice de arriba y al fondo de A le llegan 1 por abajo y 1 por adelante: 2.' },
        { estado: { corte: 5 }, texto: 'A B llegan 12 desde la izquierda, 6 desde adelante y 12 desde abajo.', ecuacion: ['12 + 6 + 12 = ', F('30')] },
      ],
    },
    regla: {
      // Lectura en frío (23 dic): «al fondo» se dibuja en diagonal y «el de adelante» se confundía con «arriba». Ahora el
      // vecino se nombra por el paso que lleva al vértice, con las mismas palabras de la rosa de direcciones del dibujo.
      texto: 'En una caja de alambre, una ruta mínima solo va a la derecha, al fondo o hacia arriba. Escribe 1 en A. A cada vértice se llega desde tres vecinos: con un paso a la derecha, con uno al fondo o con uno hacia arriba. Se suman las rutas de los tres. Un vértice cerrado vale 0.',
      ecuacion: [O('rutas a un vértice'), ' = izquierda + adelante + abajo'],
      dibujo: caja(1, 1, 1, { nums: numeros3(cuenta3(1, 1, 1), 1, 1, 1) }),
      condicion: 'cada paso acerca a B: la hormiga no vuelve a la izquierda, hacia adelante ni hacia abajo.',
      voz: 'Tres vecinos, tres sumandos.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso3(r, ['caja', 'cerrado', 'rota'][s % 3], 'r'), ll = llegadas3(c);
        return {
          enunciado: enun3(c), datos: datos3(c), dibujo: fig3(c, false),
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas rutas mínimas van de A a B por las aristas.' },
            { tipo: 'datos', texto: `La caja tiene ${c.a} de ancho, ${c.b} de fondo y ${c.c} de alto${c.tipo === 'caja' ? '' : c.tipo === 'cerrado' ? ', con un vértice cerrado' : ', con una arista rota'}.` },
            { tipo: 'regla', texto: `A cada vértice llegan las rutas de sus vecinos de la izquierda, de adelante y de abajo.${c.tipo === 'cerrado' ? ' El vértice cerrado vale 0.' : c.tipo === 'rota' ? ' Por la arista rota no llega nada.' : ''}` },
            { tipo: 'cuentas', texto: 'Escribo 1 en A y sumo vértice por vértice hasta B.', ecuacion: [`${ll.join(' + ')} = `, F(c.N)], dibujo: fig3(c, true) },
            { tipo: 'sentido', texto: c.tipo === 'caja' ? `Cada ruta camina ${c.a + c.b + c.c} aristas; cambia el orden de los pasos.` : `La caja sana tiene ${c.sin}; por ahí pasaban ${c.pasan}, y ${c.sin} − ${c.pasan} = ${c.N}.` },
          ],
          respuesta: [F(plural(c.N, 'ruta', 'rutas'))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 caja · 1 vértice cerrado · 2 arista rota.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe en cada vértice cuántas rutas llegan.',
      generar(s) {
        const r = azar(s), c = caso3(r, ['caja', 'cerrado', 'rota'][s % 3], 'a'), ll = llegadas3(c);
        return { pregunta: enun3(c), datos: datos3(c), dibujo: fig3(c, false), opciones: opciones3(c),
          solucion: { texto: `Sumo vértice por vértice desde A${c.tipo === 'caja' ? '' : '; lo cerrado no aporta'}. A B llegan ${lista(ll.map(String))}.`, ecuacion: [`${ll.join(' + ')} = `, F(c.N)], dibujo: fig3(c, true) } };
      },
    },
  };

  // ---------- Ejemplos de «Rutas por las aristas» ----------
  // Cuentas rehechas aparte (script de la sesión: lista las rutas como órdenes de pasos y quita las que tocan lo cerrado).
  function ej3(o) {
    const { a, b, c } = o, opc = { cerrados: o.cerrados, cortes: o.cortes }, T = cuenta3(a, b, c, opc), N = T[`${a},${b},${c}`];
    USADOS.add(firma3(a, b, c, opc));
    CUENTAS.push({ idea: 3, titulo: o.titulo, a, b, c, cerrados: o.cerrados || [], cortes: o.cortes || [], respuesta: N });
    const ll = llegadas3({ a, b, c, o: opc, T });
    const datos = [D_PASOS3, D_MED3].concat(o.cerrados ? ['Por un vértice con ✗ no se pasa.'] : [], o.cortes ? ['Por una arista con ✗ no se pasa.'] : []);
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos,
      figura: caja(a, b, c, { cerrados: o.cerrados, cortes: o.cortes }), resp: N, unidad: o.alts ? undefined : 'rutas', espera: o.espera, alts: o.alts, letra: o.letra,
      sol: [{ texto: `Escribo 1 en A y sumo vértice por vértice sus tres vecinos${o.cerrados ? '; lo cerrado vale 0' : ''}${o.cortes ? '; por la arista rota no llega nada' : ''}.`, ecuacion: [`${ll.join(' + ')} = `, F(N)] }].concat(o.mas || []) });
  }
  const EJEMPLOS_3 = [
    ej3({ nivel: 1, titulo: 'Un cubo de alambre', a: 1, b: 1, c: 1, espera: 6,
      enun: 'Una hormiga va de A a la esquina opuesta B por las aristas de un cubo de alambre. ¿Cuántas rutas mínimas tiene?',
      mas: [{ texto: 'Cada ruta usa una arista a la derecha, una al fondo y una hacia arriba, en algún orden.' }] }),
    ej3({ nivel: 1, titulo: 'Una torre de dos cubos', a: 1, b: 1, c: 2, espera: 12,
      enun: 'Una hormiga va de A a B por una torre de alambre de 1 de ancho, 1 de fondo y 2 de alto. ¿Cuántas rutas mínimas tiene?' }),
    ej3({ nivel: 1, titulo: 'Un vértice con pegamento', a: 1, b: 1, c: 1, cerrados: ['1,0,0'], espera: 4,
      enun: 'Una hormiga va de A a B por un cubo de alambre, pero el vértice con ✗ tiene pegamento. ¿Cuántas rutas mínimas le quedan?',
      mas: [{ texto: 'Las 2 rutas que empezaban a la derecha pasaban por el pegamento.' }] }),
    ej3({ nivel: 1, titulo: 'Una arista rota', a: 1, b: 1, c: 1, cortes: ['0,0,0|0,0,1'], espera: 4,
      enun: 'Una hormiga va de A a B por un cubo de alambre, pero la arista con ✗, la que sube desde A, está rota. ¿Cuántas rutas mínimas le quedan?' }),
    ej3({ nivel: 1, titulo: 'Pegamento junto a la llegada', a: 2, b: 1, c: 1, cerrados: ['1,1,1'], espera: 6,
      enun: 'Una hormiga va de A a B por una caja de 2 × 1 × 1. El vértice con ✗, junto a B, tiene pegamento. ¿Cuántas rutas mínimas le quedan?' }),
    ej3({ nivel: 2, titulo: 'Una caja de 3 × 2 × 1', a: 3, b: 2, c: 1, espera: 60,
      enun: 'Una hormiga va de A a B por una caja de alambre de 3 de ancho, 2 de fondo y 1 de alto. ¿Cuántas rutas mínimas tiene?' }),
    ej3({ nivel: 2, titulo: 'Pegamento en el centro', a: 2, b: 1, c: 2, cerrados: ['1,0,1'], espera: 18,
      enun: 'Una hormiga va de A a B por una caja de 2 de ancho, 1 de fondo y 2 de alto. El vértice con ✗ tiene pegamento. ¿Cuántas rutas mínimas le quedan?',
      mas: [{ texto: 'La caja sana tiene 30; por el pegamento pasaban 2 · 6 = 12.' }] }),
    ej3({ nivel: 2, titulo: 'Una arista rota arriba', a: 2, b: 1, c: 1, cortes: ['1,1,1|2,1,1'], espera: 6,
      enun: 'Una hormiga va de A a B por una caja de 2 × 1 × 1. La última arista de arriba, al fondo, está rota. ¿Cuántas rutas mínimas le quedan?' }),
    ej3({ nivel: 2, titulo: 'Un cubo de 2 de lado', a: 2, b: 2, c: 2, espera: 90,
      enun: 'Una hormiga va de A a B por una caja de alambre de 2 de ancho, 2 de fondo y 2 de alto. ¿Cuántas rutas mínimas tiene?' }),
    ej3({ nivel: 2, titulo: 'Pegamento junto a la salida', a: 2, b: 1, c: 1, cerrados: ['0,1,0'], espera: 9,
      enun: 'Una hormiga va de A a B por una caja de 2 × 1 × 1. El vértice con ✗, justo al fondo de A, tiene pegamento. ¿Cuántas rutas mínimas le quedan?' }),
    ej3({ nivel: 3, titulo: 'Una caja de 3 × 1 × 2', a: 3, b: 1, c: 2, letra: 'C',
      enun: 'Una hormiga va de A a B por una caja de alambre de 3 de ancho, 1 de fondo y 2 de alto. ¿Cuántas rutas mínimas tiene?',
      alts: [['6', 'suma las medidas'], ['10', 'cuenta solo la cara de adelante'], ['60'], ['20', 'suma la cara de adelante y la de atrás'], ['30', 'olvida una arista de ancho']] }),
    ej3({ nivel: 3, titulo: 'Pegamento en un cubo de 2', a: 2, b: 2, c: 2, cerrados: ['1,1,1'], letra: 'A',
      enun: 'Una hormiga va de A a B por una caja de 2 × 2 × 2. El vértice del centro, marcado con ✗, tiene pegamento. ¿Cuántas rutas mínimas le quedan?',
      alts: [['54'], ['90', 'olvida el pegamento'], ['36', 'cuenta las que pasan por el centro'], ['89', 'resta una sola ruta'], ['6', 'cuenta las de A al centro']] }),
    ej3({ nivel: 3, titulo: 'Dos aristas rotas', a: 2, b: 1, c: 1, cortes: ['0,0,0|1,0,0', '1,1,1|2,1,1'], letra: 'E',
      enun: 'Una hormiga va de A a B por una caja de 2 × 1 × 1 con dos aristas rotas, marcadas con ✗. ¿Cuántas rutas mínimas le quedan?',
      alts: [['12', 'olvida las aristas rotas'], ['6', 'quita solo una de las aristas'], ['0', 'resta dos veces las 2 rutas que usan las dos aristas'], ['10', 'cuenta las rutas que se pierden'], ['2']] }),
    ej3({ nivel: 3, titulo: 'Una caja de 3 × 2 × 2', a: 3, b: 2, c: 2, letra: 'B',
      enun: 'Una hormiga va de A a B por una caja de alambre de 3 de ancho, 2 de fondo y 2 de alto. ¿Cuántas rutas mínimas tiene?',
      alts: [['7', 'suma las medidas'], ['210'], ['12', 'multiplica las medidas'], ['10', 'cuenta solo la cara de adelante'], ['60', 'olvida el alto de 2']] }),
    ej3({ nivel: 3, titulo: 'Pegamento y arista rota', a: 2, b: 1, c: 2, cerrados: ['2,0,0'], cortes: ['0,1,2|1,1,2'], letra: 'D',
      enun: 'Una hormiga va de A a B por una caja de 2 × 1 × 2. Un vértice tiene pegamento y una arista está rota, los dos marcados con ✗. ¿Cuántas rutas mínimas le quedan?',
      alts: [['30', 'olvida los dos cierres'], ['27', 'quita solo uno de los cierres'], ['28', 'resta una ruta por cierre'], ['24'], ['6', 'cuenta las rutas que se pierden']] }),
  ];
  espacio.ejemplos = EJEMPLOS_3;

  // ====================================================================================================================
  // ---------- Idea 4: leer una palabra en el arreglo ----------
  // Objeto de la primera pantalla: un cartel de letras en triángulo, del periódico mural. Cambia: la palabra (y con ella
  // el tamaño del cartel). · Permanece: se lee bajando, de una letra a otra unida a ella. · Progresa: el número de cada
  // letra. · Se reserva: el rombo de RADAR (Predice). · Debe verse: cada letra suma las lecturas de las letras de arriba
  // unidas a ella.
  // Un cartel: filas de anchos dados (cada fila repite una letra de la palabra). Las filas crecen o decrecen de a una.
  function cartel(palabra, anchos, o = {}) {
    const dx = o.dx || 2, dy = o.dy || 1.5, nodos = [], enlaces = [], cx = (o.ancho || 10) / 2;
    anchos.forEach((w, r) => { for (let c = 0; c < w; c++) nodos.push({ id: `${r}.${c}`, r, c, x: cx + (c - (w - 1) / 2) * dx, y: r * dy, t: palabra[r] }); });
    for (let r = 0; r + 1 < anchos.length; r++) {
      const w = anchos[r], w2 = anchos[r + 1];
      for (let c = 0; c < w; c++) {
        const hijos = w2 === w + 1 ? [c, c + 1] : w2 === w - 1 ? [c - 1, c] : [c];
        for (const h of hijos) if (h >= 0 && h < w2) enlaces.push([`${r}.${c}`, `${r + 1}.${h}`]);
      }
    }
    // Lecturas hasta cada letra: 1 en cada letra de la primera fila; las demás suman las de arriba unidas a ellas.
    const L = {};
    for (const v of nodos) L[v.id] = v.r === 0 ? 1 : 0;
    for (const [p, q] of enlaces) L[q] += L[p];
    const ultima = nodos.filter(v => v.r === anchos.length - 1), N = ultima.reduce((s, v) => s + L[v.id], 0);
    return { nodos, enlaces, L, N, ultima, alto: (anchos.length - 1) * dy };
  }
  const triangulo = k => Array.from({ length: k }, (_, r) => r + 1);
  const rombo = k => { const h = (k - 1) / 2; return Array.from({ length: k }, (_, r) => (r <= h ? r + 1 : k - r)); };
  const trapecio = (k, w0) => Array.from({ length: k }, (_, r) => w0 + r);
  // El dibujo: o.nums (los números de lectura), o.capas (el número de la fila r sale en el corte r + 1), o.fin (color
  // de la última fila), o.marca (id de una letra con anillo naranja), o.alto (alto fijo del cartel).
  function figCartel(C, o = {}) {
    const nodos = C.nodos.map(v => {
      const u = { id: v.id, x: v.x, y: v.y, t: v.t };
      if (o.nums) { u.num = C.L[v.id]; u.desde = o.capas ? v.r + 1 : 0; if (v.r === C.ultima[0].r && o.fin) u.color = o.marca ? (v.id === o.marca ? o.fin : undefined) : o.fin; }
      if (o.marca === v.id) u.marca = 'o';
      return u;
    });
    return fig({ modo: 'letras', ancho: o.ancho || 10, alto: o.alto || C.alto, nodos, enlaces: C.enlaces, pie: o.pie });
  }
  const D_LEE = 'Se lee bajando, de una letra a otra unida a ella por una línea.';
  const D_UNA = 'Dos lecturas son distintas si usan alguna letra distinta del cartel.';
  // El juego: SI, SOL, MESA y LIBRO en triángulo; se leen de 2, 4, 8 y 16 maneras.
  const PALABRAS_J4 = ['SI', 'SOL', 'MESA', 'LIBRO'];
  const cartelJ4 = v => cartel(v.p, triangulo(v.p.length));
  if (PALABRAS_J4.map(p => cartelJ4({ p }).N).join() !== '2,4,8,16') throw new Error('juego de la idea 4');
  // La predicción: RADAR en rombo, desde la R de arriba: 6.
  const RADAR = cartel('RADAR', rombo(5), { dy: 1.4 });
  if (RADAR.N !== 6) throw new Error('predicción de la idea 4');
  const firma4 = (p, forma, marca) => `cartel ${p} ${forma} ${marca || ''}`;
  for (const p of PALABRAS_J4) USADOS.add(firma4(p, 'triangulo'));
  USADOS.add(firma4('RADAR', 'rombo'));
  const PAL = {
    3: ['PAN', 'MAR', 'OCA', 'CUY', 'RIO', 'SAL'], 4: ['LAGO', 'PUMA', 'NIDO', 'LUNA', 'MAPA', 'ROCA'], 5: ['CUSCO', 'LLAMA', 'PISCO', 'CERRO', 'NIEVE', 'PLAZA'],
    6: ['PLANTA', 'CAMINO', 'ESCUDO', 'PUERTA', 'CEREAL', 'TIERRA'], 7: ['CAMINOS', 'PLANTAS', 'ESCUELA', 'PALOMAS', 'VENTANA', 'CABALLO', 'PESCADO', 'MANZANA', 'TORTUGA', 'CEBOLLA'],
    9: ['ALTIPLANO', 'PRIMAVERA', 'CHOCOLATE', 'ESCALERAS', 'CARRETERA', 'MARIPOSAS'],
  };
  function caso4(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      let c;
      if (tipo === 'triangulo') { const k = r.ent(3, 6), p = r.elegir(PAL[k]); c = { p, forma: 'triangulo', C: cartel(p, triangulo(k), { dx: k > 5 ? 1.7 : 2 }) }; c.N = c.C.N; }
      // Segunda auditoría (24 dic): el rombo era siempre de siete filas y la respuesta, siempre 20. Ahora tiene cinco,
      // siete o nueve filas (6, 20 o 70 lecturas); RADAR, la palabra de la Predice, sigue fuera.
      if (tipo === 'rombo') { const k = r.elegir([5, 7, 9]), p = r.elegir(PAL[k]); c = { p, forma: 'rombo', C: cartel(p, rombo(k), { dy: k > 7 ? 0.9 : k > 5 ? 1.2 : 1.4 }) }; c.N = c.C.N; }
      if (tipo === 'final') {
        const k = r.ent(4, 6), p = r.elegir(PAL[k]), C = cartel(p, triangulo(k), { dx: k > 5 ? 1.7 : 2 }), j = r.ent(1, k - 2), v = C.ultima[j];
        c = { p, forma: 'triangulo', C, marca: v.id, j, N: C.L[v.id] };
      }
      c.tipo = tipo;
      if (USADOS.has(firma4(c.p, c.forma, c.marca)) || (quien && !toca(firma4(c.p, c.forma, c.marca) + tipo, quien))) continue;
      return c;
    }
    throw new Error('caso4');
  }
  const nombreForma = c => (c.forma === 'rombo' ? 'en forma de rombo' : 'en forma de triángulo');
  function enun4(c) {
    if (c.tipo === 'final') return `En este cartel ${nombreForma(c)}, ¿de cuántas maneras se lee ${c.p} empezando arriba y terminando en la letra marcada?`;
    return `En este cartel ${nombreForma(c)}, ¿de cuántas maneras se lee la palabra ${c.p}, empezando por la letra de arriba?`;
  }
  const datos4 = () => [D_LEE, D_UNA];
  const fig4 = (c, conNum) => figCartel(c.C, { nums: conNum, fin: conNum ? 'f' : undefined, marca: c.marca, alto: 7.2 });
  // Los sumandos de la cuenta final: la última fila; si tiene una sola letra (el rombo), las letras que llegan a ella
  // (auditoría del 23 dic: salía «20 = 20»).
  const sumandosFin = C => (C.ultima.length > 1 ? C.ultima.map(v => C.L[v.id]) : C.enlaces.filter(e => e[1] === C.ultima[0].id).map(e => C.L[e[0]]));
  const ultimaSuma = c => sumandosFin(c.C);
  function opciones4(c) {
    const k = c.p.length;
    if (c.tipo === 'triangulo') return opcionesNum(c.N, [
      { valor: k, error: 'RMT-RUT-15', siFuera: `Bien que la palabra tiene ${k} letras, una por fila. Pero en cada fila hay varias letras iguales por donde pasar.` },
      { valor: c.C.nodos.length, error: 'RMT-RUT-16', siFuera: `Bien que miras todo el cartel. Pero ${c.C.nodos.length} son sus letras, no sus lecturas.` },
      { valor: 2 * (k - 1), error: 'RMT-RUT-17', siFuera: `Bien que en cada fila se abren dos caminos. Pero no se suman 2 por fila: cada lectura se abre de nuevo, y se duplica.` },
    ]);
    if (c.tipo === 'rombo') return opcionesNum(c.N, [
      { valor: 2 ** (k - 1), error: 'RMT-RUT-17', siFuera: `Bien que arriba cada letra se abre en dos. Pero en la mitad de abajo los caminos se juntan otra vez.` },
      // Auditoría (23 dic): antes, 2 · N «leer desde abajo»; ninguna de estas palabras es un palíndromo, así que ese error no existe aquí.
      { valor: 2 ** ((k - 1) / 2), error: 'RMT-RUT-16', siFuera: `Bien que hasta la fila del medio llegan ${2 ** ((k - 1) / 2)} lecturas. Pero la palabra sigue bajando: desde cada letra del medio se baja de varias maneras.` },
      { valor: (k + 1) / 2, error: 'RMT-RUT-16', siFuera: `Bien que miras la fila del medio, con ${(k + 1) / 2} letras. Pero a cada una se llega de varias maneras.` },
    ]);
    return opcionesNum(c.N, [
      { valor: c.C.N, error: 'RMT-RUT-19', siFuera: `Bien que cuentas lecturas. Pero ${c.C.N} son todas, y solo valen las que terminan en la letra marcada.` },
      { valor: k, error: 'RMT-RUT-15', siFuera: `Bien que la palabra tiene ${k} letras. Pero eso no dice de cuántas maneras se llega a la marcada.` },
      { valor: 1, error: 'RMT-RUT-20', siFuera: 'Bien que la letra marcada está en un solo lugar. Pero a ella se llega por varios caminos.' },
    ]);
  }

  const lectura = {
    id: 'lectura-de-palabras',
    titulo: 'Leer una palabra en el arreglo',
    pregunta: '¿De cuántas maneras se lee una palabra en un cartel?',
    temas: ['Lectura de palabras en un arreglo'],
    pieza: PZ,
    aprendizaje: 'Cada letra suma las lecturas de las letras de arriba unidas a ella; la suma de la última fila da todas las lecturas.',
    actividad: 'Cambiar la palabra del cartel y contar sus lecturas.',
    lee: {
      tarjetas: [
        { titulo: 'El cartel del periódico mural', texto: 'En el periódico mural, Juana arma un arreglo de letras: la palabra se repite en filas que crecen hacia abajo. La primera letra va sola arriba.',
          pieza: PZ, dibujo: figCartel(cartel('SOL', triangulo(3)), { alto: 6 }) },
        { titulo: 'Leer bajando', texto: 'Se lee empezando arriba y bajando de una letra a otra unida a ella por una línea, sin saltar ninguna fila. Cada manera de bajar es una lectura distinta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la palabra. Mira el número junto a cada letra: dice de cuántas maneras se llega a ella desde arriba.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Juana arma un cartel con una palabra. Se lee bajando por las líneas. Cambia la palabra y mira los números.',
      mision: {
        texto: 'Elige una palabra que se lea de exactamente 8 maneras.',
        logrado: v => cartelJ4(v).N === 8,
        bien: ['Ocho lecturas. Mira cómo cambian los números de una fila a la siguiente.'],
      },
      voz: 'Mira el número de cada letra y los de arriba.',
      leyenda: [
        { s: '2', t: 'junto a una letra: maneras de llegar' },
        { s: O('■'), t: 'naranja: los números de la última fila' },
      ],
      controles: [{ id: 'p', etiqueta: 'Palabra', opciones: PALABRAS_J4.map(p => ({ valor: p, texto: p })) }],
      dibujo: v => figCartel(cartelJ4(v), { nums: true, fin: 'o', alto: 6 }),
      lectura: v => [`${v.p} se lee de ${plural(cartelJ4(v).N, 'manera', 'maneras')}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Juana arma la palabra RADAR en forma de rombo: crece hasta la fila del medio y después se achica. ¿De cuántas maneras se lee, empezando por la R de arriba?',
      datos: [D_LEE, 'La fila del medio tiene 3 letras D.'],
      voz: 'Escribe un número junto a cada letra.',
      opciones: [
        { id: 'dieciseis', texto: '16', error: 'RMT-RUT-17', siFuera: 'Bien que arriba cada letra se abre en dos. Pero en la mitad de abajo el rombo se cierra y los caminos se juntan.' },
        { id: 'doce', texto: '12', error: 'RMT-RUT-18', siFuera: 'Bien que RADAR se lee igual al revés. Pero aquí se empieza por la R de arriba: las lecturas desde abajo no cuentan.' },
        { id: 'tres', texto: '3', error: 'RMT-RUT-16', siFuera: 'Bien que miras las 3 D del medio. Pero a la D del centro se llega de 2 maneras, y después los caminos se juntan.' },
        { id: 'c', texto: '6', correcta: true },
      ],
      dibujo: figCartel(RADAR, { alto: 6 }),
      revelar: figCartel(RADAR, { nums: true, fin: 'f', alto: 6 }),
      coincide: 'Coincide: hasta el medio las lecturas crecen como 1, 2, 1; abajo se juntan: 3 + 3 = 6.',
      noCoincide: 'Revisemos fila por fila, sumando las letras de arriba.',
    },
    mira: {
      haz: ['Cuenta hasta cada A', 'Suma en la D del centro', 'Llega a la R final'],
      pieza: PZ,
      datos: figCartel(RADAR, { nums: true, fin: 'f', capas: true, alto: 6 }).datos,
      voz: 'Cada letra suma las de arriba unidas a ella.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Se lee bajando por las líneas. A cada letra se llega desde las letras de la fila de arriba unidas a ella.' },
        { estado: { corte: 2 }, texto: 'La R de arriba vale 1, y a cada A se llega de una sola manera: también 1.' },
        { estado: { corte: 3 }, texto: 'A la D del centro le llegan las dos A: 1 + 1 = 2. A las D de los bordes, solo una A.' },
        { estado: { corte: 5 }, texto: 'Abajo el rombo se cierra: cada A suma dos D, 1 + 2 = 3, y la R final suma las dos A.', ecuacion: ['3 + 3 = ', F('6')] },
      ],
    },
    regla: {
      texto: 'Escribe 1 junto a la letra de arriba (si hay varias, junto a cada una). A cada letra llegan las lecturas de las letras de arriba unidas a ella: se suman. Si la palabra puede terminar en cualquier letra de la última fila, suma toda esa fila; si termina en una sola, su número es la respuesta.',
      ecuacion: [O('lecturas de una letra'), ' = suma de sus vecinas de arriba'],
      dibujo: figCartel(cartel('OSO', rombo(3)), { nums: true, alto: 3 }),
      condicion: 'solo se pasa a una letra unida por una línea, sin saltar filas ni volver hacia arriba.',
      voz: 'Se suma lo que baja a cada letra.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso4(r, ['triangulo', 'rombo', 'final'][s % 3], 'r'), u = ultimaSuma(c);
        return {
          enunciado: enun4(c), datos: datos4(), dibujo: fig4(c, false),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'final' ? `Piden de cuántas maneras se lee ${c.p} bajando hasta la letra marcada.` : `Piden de cuántas maneras se lee ${c.p} bajando desde la letra de arriba.` },
            { tipo: 'datos', texto: `El cartel tiene ${c.p.length} filas, una por letra de ${c.p}, ${nombreForma(c)}.` },
            { tipo: 'regla', texto: 'A cada letra llegan las lecturas de las letras de arriba unidas a ella: se suman, fila por fila, desde el 1 de arriba.' },
            c.tipo === 'final'
              ? { tipo: 'cuentas', texto: 'Escribo el número de cada letra hasta la última fila y leo el de la letra marcada.', ecuacion: ['letra marcada: ', F(c.N)], dibujo: fig4(c, true) }
              : { tipo: 'cuentas', texto: c.tipo === 'rombo' ? 'Escribo el número de cada letra; la letra de abajo suma las dos que llegan a ella.' : 'Escribo el número de cada letra y sumo la última fila.', ecuacion: [`${u.join(' + ')} = `, F(c.N)], dibujo: fig4(c, true) },
            { tipo: 'sentido', texto: c.tipo === 'rombo' ? 'En la mitad de abajo los caminos se juntan: por eso no se duplica en cada fila.' : c.tipo === 'final' ? `Las ${c.C.N} lecturas del cartel se reparten entre las letras de la última fila.` : `Cada fila duplica las lecturas: ${c.p.length} filas dan 2 multiplicado ${c.p.length - 1} veces.` },
          ],
          respuesta: [F(plural(c.N, 'manera', 'maneras'))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 triángulo · 1 rombo · 2 hasta una letra marcada.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe un número junto a cada letra.',
      generar(s) {
        const r = azar(s), c = caso4(r, ['triangulo', 'rombo', 'final'][s % 3], 'a'), u = ultimaSuma(c);
        return { pregunta: enun4(c), datos: datos4(), dibujo: fig4(c, false), opciones: opciones4(c),
          solucion: c.tipo === 'final'
            ? { texto: 'Sumo fila por fila desde el 1 de arriba y leo el número de la letra marcada.', ecuacion: ['letra marcada: ', F(c.N)], dibujo: fig4(c, true) }
            : { texto: c.tipo === 'rombo' ? 'Sumo fila por fila desde el 1 de arriba; la letra de abajo suma las dos que llegan a ella.' : 'Sumo fila por fila desde el 1 de arriba; la última fila da todas las lecturas.', ecuacion: [`${u.join(' + ')} = `, F(c.N)], dibujo: fig4(c, true) } };
      },
    },
  };

  // ---------- Ejemplos de «Leer una palabra en el arreglo» ----------
  // Cuentas rehechas aparte (script de la sesión: recorre todos los caminos de la primera fila a la última).
  function ej4(o) {
    const k = o.p.length, anchos = o.forma === 'rombo' ? rombo(k) : o.forma === 'trapecio' ? trapecio(k, 2) : triangulo(k);
    const C = cartel(o.p, anchos, { dx: Math.max(...anchos) > 6 ? 1.35 : Math.max(...anchos) > 5 ? 1.7 : 2, dy: k > 7 ? 1.05 : k > 5 ? 1.2 : 1.4 });
    const marca = o.fin !== undefined ? C.ultima[o.fin].id : undefined;
    const N = marca ? C.L[marca] : C.N * (o.doble ? 2 : 1);
    USADOS.add(firma4(o.p, o.forma || 'triangulo', marca));
    CUENTAS.push({ idea: 4, titulo: o.titulo, palabra: o.p, anchos, fin: o.fin, doble: !!o.doble, respuesta: N });
    const u = sumandosFin(C);
    const sol = marca ? [{ texto: 'Sumo fila por fila desde el 1 de arriba y leo el número de la letra marcada.', ecuacion: ['letra marcada: ', F(N)] }]
      : [{ texto: `Escribo 1 ${o.forma === 'trapecio' ? 'en cada letra de arriba' : 'arriba'} y sumo fila por fila; ${C.ultima.length > 1 ? 'la última fila da las lecturas' : 'la letra de abajo suma las que llegan a ella'}.`, ecuacion: [`${u.join(' + ')} = `, F(C.N)] }];
    if (o.doble) sol.push({ texto: `${o.p} se lee igual al revés: empezando abajo hay otras ${C.N}.`, ecuacion: [`${C.N} + ${C.N} = `, F(N)] });
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos: o.datos || [D_LEE, D_UNA],
      figura: figCartel(C, { marca, alto: o.alto || 7.2 }), resp: N, unidad: o.alts ? undefined : 'maneras', espera: o.espera, alts: o.alts, letra: o.letra, sol: sol.concat(o.mas || []) });
  }
  const EJEMPLOS_4 = [
    ej4({ nivel: 1, titulo: 'PAN en triángulo', p: 'PAN', espera: 4,
      enun: 'Un cartel en triángulo repite la palabra PAN: una P arriba, dos A y tres N. ¿De cuántas maneras se lee PAN, empezando arriba?' }),
    ej4({ nivel: 1, titulo: 'LAGO en triángulo', p: 'LAGO', espera: 8,
      enun: 'Un cartel en triángulo tiene una L, dos A, tres G y cuatro O. ¿De cuántas maneras se lee LAGO, empezando arriba?' }),
    ej4({ nivel: 1, titulo: 'MAR en rombo', p: 'MAR', forma: 'rombo', espera: 2,
      enun: 'Un cartel en rombo tiene una M arriba, dos A en medio y una R abajo. ¿De cuántas maneras se lee MAR?',
      mas: [{ texto: 'Una lectura baja por la A de la izquierda y otra por la de la derecha.' }] }),
    ej4({ nivel: 1, titulo: 'Hasta una letra', p: 'PUMA', fin: 1, espera: 3,
      enun: 'En un cartel en triángulo con la palabra PUMA, ¿de cuántas maneras se lee bajando desde la P hasta la A marcada?' }),
    ej4({ nivel: 1, titulo: 'PISCO en triángulo', p: 'PISCO', espera: 16,
      enun: 'Un cartel en triángulo tiene cinco filas con la palabra PISCO. ¿De cuántas maneras se lee PISCO, empezando arriba?' }),
    ej4({ nivel: 2, titulo: 'CAMINOS en rombo', p: 'CAMINOS', forma: 'rombo', espera: 20,
      enun: 'Un cartel en rombo tiene siete filas con la palabra CAMINOS; la fila del medio tiene cuatro I. ¿De cuántas maneras se lee, empezando arriba?' }),
    ej4({ nivel: 2, titulo: 'La O del centro', p: 'CUSCO', fin: 2, espera: 6,
      enun: 'En un cartel en triángulo con la palabra CUSCO, ¿de cuántas maneras se lee bajando hasta la O marcada, la del centro?' }),
    ej4({ nivel: 2, titulo: 'PLANTA en triángulo', p: 'PLANTA', espera: 32,
      enun: 'Un cartel en triángulo tiene seis filas con la palabra PLANTA. ¿De cuántas maneras se lee PLANTA, empezando arriba?' }),
    ej4({ nivel: 2, titulo: 'Dos letras arriba', p: 'NIDO', forma: 'trapecio', espera: 16,
      enun: 'Un cartel tiene dos N arriba, tres I, cuatro D y cinco O. ¿De cuántas maneras se lee NIDO, empezando en cualquier N?' }),
    ej4({ nivel: 2, titulo: 'Junto al borde', p: 'LLAMA', fin: 1, espera: 4,
      enun: 'En un cartel en triángulo con la palabra LLAMA, ¿de cuántas maneras se lee bajando hasta la A marcada?' }),
    ej4({ nivel: 3, titulo: 'PLANTAS en rombo', p: 'PLANTAS', forma: 'rombo', letra: 'B',
      enun: 'Un cartel en rombo tiene siete filas con la palabra PLANTAS. ¿De cuántas maneras se lee, empezando por la P de arriba?',
      alts: [['64', 'duplica en todas las filas'], ['20'], ['8', 'se queda en la fila del medio'], ['4', 'cuenta las N del medio'], ['7', 'cuenta las filas']] }),
    ej4({ nivel: 3, titulo: 'Hasta la tercera O', p: 'CAMINO', fin: 2, letra: 'D',
      enun: 'En un cartel en triángulo con la palabra CAMINO, ¿de cuántas maneras se lee bajando hasta la O marcada, la tercera de la izquierda?',
      alts: [['32', 'cuenta todas las lecturas'], ['6', 'cuenta las filas'], ['5', 'cuenta las que llegan a la segunda O'], ['10'], ['1', 'cree que hay un solo camino']] }),
    ej4({ nivel: 3, titulo: 'Dos M arriba', p: 'MAPA', forma: 'trapecio', letra: 'A',
      enun: 'Un cartel tiene dos M arriba, tres A, cuatro P y cinco A. ¿De cuántas maneras se lee MAPA, empezando en cualquier M?',
      alts: [['16'], ['8', 'empieza en una sola M'], ['32', 'duplica también la fila de arriba'], ['14', 'cuenta las letras'], ['4', 'cuenta las filas']] }),
    ej4({ nivel: 3, titulo: 'ESCUELA en triángulo', p: 'ESCUELA', letra: 'E',
      enun: 'Un cartel en triángulo tiene siete filas con la palabra ESCUELA. ¿De cuántas maneras se lee, empezando arriba?',
      alts: [['7', 'cuenta las filas'], ['28', 'cuenta las letras del cartel'], ['12', 'suma 2 por fila'], ['128', 'duplica una vez de más'], ['64']] }),
    ej4({ nivel: 3, titulo: 'Un palíndromo en rombo', p: 'RECONOCER', forma: 'rombo', doble: true, letra: 'C', alto: 8.4,
      // Auditoría (23 dic): con «se lee bajando» y «distintas si usan alguna letra distinta», la lectura desde abajo no
      // contaba; los Datos dicen ahora que sí cuenta, con su sentido.
      datos: ['Se lee de una letra a otra unida a ella por una línea, sin saltar filas.', 'Leer de abajo hacia arriba es otra lectura, aunque pase por las mismas letras.'],
      enun: 'Un cartel en rombo tiene nueve filas con RECONOCER, que se lee igual al revés. ¿De cuántas maneras se lee, empezando por la R de arriba o por la de abajo?',
      alts: [['70', 'empieza solo por la R de arriba'], ['256', 'duplica en todas las filas'], ['140'], ['5', 'cuenta la fila del medio'], ['18', 'cuenta las filas dos veces']] }),
  ];
  lectura.ejemplos = EJEMPLOS_4;

  // ====================================================================================================================
  // ---------- Idea 5: lo que dicen las vistas ----------
  // Objeto de la primera pantalla: una pila de cajas iguales en una bodega, con su vista de frente y su vista de lado.
  // Cambia: cómo se apilan las cajas. · Permanece: las dos vistas. · Progresa: el número de cajas. · Se reserva: el
  // máximo de cajas que dejan esas vistas (Predice). · Debe verse: pilas distintas dan las mismas vistas.
  // Una pila es una matriz de alturas: la fila 0 es la del fondo y la última, la de adelante. La vista de frente da la
  // torre más alta de cada columna (de izquierda a derecha); la de lado se mira desde la derecha: la torre más alta de
  // cada fila, de la de adelante a la del fondo.
  const vistaFrente = M => M[0].map((_, c) => Math.max(...M.map(r => r[c])));
  const vistaLado = M => M.map(r => Math.max(...r)).reverse();
  const suma = M => M.flat().reduce((m, x) => m + x, 0);
  // Con las dos vistas: el máximo pone en cada casilla el menor de sus dos límites; el mínimo usa cada altura las veces
  // que la pide la vista que más la pide (la prueba de la unidad lo compara con todas las pilas posibles).
  const maximoVistas = (fr, la) => la.reduce((s, h) => s + fr.reduce((t, g) => t + Math.min(h, g), 0), 0);
  const minimoVistas = (fr, la) => [...new Set(fr.concat(la))].reduce((s, h) => s + h * Math.max(fr.filter(x => x === h).length, la.filter(x => x === h).length), 0);
  const plantaMax = (fr, la) => la.slice().reverse().map(h => fr.map(g => Math.min(h, g)));   // filas del fondo al frente
  const FR = [2, 3, 1], LA = [3, 2, 1];   // frente por columna; lado por fila, del fondo a adelante (para el laboratorio)
  const PILAS = [
    [[2, 3, 1], [1, 2, 1], [1, 1, 1]],
    [[2, 3, 1], [2, 2, 0], [1, 1, 1]],
    [[2, 3, 1], [2, 1, 0], [0, 1, 0]],
    [[1, 3, 1], [2, 1, 0], [0, 0, 1]],
  ];
  const MINIMA = [[0, 3, 0], [2, 0, 0], [0, 0, 1]];
  const PILAS_J5 = { A: PILAS[0], B: PILAS[2], C: MINIMA, D: PILAS[3], E: PILAS[1] };
  for (const M of Object.values(PILAS_J5)) if (vistaFrente(M).join() !== '2,3,1' || vistaLado(M).join() !== '1,2,3') throw new Error('juego de la idea 5: vistas');
  if (Math.min(...Object.values(PILAS_J5).map(suma)) !== 6 || minimoVistas([2, 3, 1], [1, 2, 3]) !== 6) throw new Error('juego de la idea 5: mínimo');
  // La predicción (auditoría del 23 dic): otra pila, frente 1, 3, 2 y lado 2, 2, 3 → 16. Antes usaba las vistas del juego
  // (2, 3, 1 y 1, 2, 3 → 14), las mismas de la mesa «La pila que gira», que muestra esa pila llena y dice «14 cubitos».
  const PFR = [1, 3, 2], PLA = [2, 2, 3];
  if (maximoVistas(PFR, PLA) !== 16 || minimoVistas(PFR, PLA) !== 8) throw new Error('predicción de la idea 5');
  const pilaFig = (M, o = {}) => fig({ modo: 'pila', alturas: M, hmax: o.hmax || 3, vistas: o.vistas || [], pie: o.pie });
  const plantaFig = (celdas, fr, la, o = {}) => fig({ modo: 'pila', iso: false, planta: celdas, frente: fr, lado: la, hmax: o.hmax || 3, vistas: o.vistas || ['frente', 'lado'], pie: o.pie }, o.estado || {});
  const signos = n => Array.from({ length: 3 }, () => Array(n).fill('?'));
  // La planta de la predicción, llenada fila por fila: la de adelante en el corte 1, la del medio en el 2, la del fondo en el 3.
  const plantaPorPasos = (fr, la) => plantaMax(fr, la).map((fila, f) => fila.map(h => [{ t: '?', hasta: 3 - f - 1 }, { t: String(h), desde: 3 - f }]));
  const D_FRENTE = 'Cada número de una vista es la altura de la torre más alta de esa columna o fila.';
  const D_LADO = 'La vista de lado se mira desde la derecha: su primera torre es la fila de adelante.';
  const firma5 = (tipo, x) => `pila ${tipo} ${JSON.stringify(x)}`;
  USADOS.add(firma5('maximo', [[2, 3, 1], [1, 2, 3]]));
  USADOS.add(firma5('maximo', [PFR, PLA]));
  const seq = xs => xs.join(', ');
  function pilaAlAzar(r) {
    for (let i = 0; i < 200; i++) {
      const M = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => r.ent(0, 3)));
      if (vistaFrente(M).includes(0) || vistaLado(M).includes(0) || suma(M) < 6 || suma(M) > 16) continue;
      return M;
    }
    throw new Error('pilaAlAzar');
  }
  // ¿Se ve, en el dibujo en perspectiva de la pieza (cada fila de atrás corrida 0,5 a la derecha y 0,4 arriba), la caja de
  // arriba de la torre que decide cada número de la vista? Se pinta como la pieza (del fondo al frente, de abajo arriba,
  // de izquierda a derecha) en una rejilla de 20 puntos por caja y se cuentan los puntos que le quedan a cada caja.
  // Auditoría (23 dic): sin este filtro, 29 de 200 pilas de «Ahora tú» escondían por completo una torre decisiva.
  function torresDecisivasSeVen(M, tipo) {
    const R = 20, W = Math.ceil(4.5 * R), H = Math.ceil(5.2 * R), buf = new Int32Array(W * H).fill(-1);
    const P = (x, dd, z) => [(x + 0.5 * dd) * R, (z + 0.4 * dd) * R];
    const pinta = (pol, id) => {
      const xs = pol.map(p => p[0]), ys = pol.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x < Math.ceil(Math.max(...xs)); x++) {
        let dentro = false;
        for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
          const [xi, yi] = pol[i], [xj, yj] = pol[j];
          if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) dentro = !dentro;
        }
        if (dentro && x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = id;
      }
    };
    for (let dd = 2; dd >= 0; dd--) for (let z = 0; z < 3; z++) for (let c = 0; c < 3; c++) {
      const f = 2 - dd, id = (f * 3 + c) * 10 + z;
      if (M[f][c] <= z) continue;
      pinta([P(c + 1, dd, z), P(c + 1, dd + 1, z), P(c + 1, dd + 1, z + 1), P(c + 1, dd, z + 1)], id);
      pinta([P(c, dd, z + 1), P(c + 1, dd, z + 1), P(c + 1, dd + 1, z + 1), P(c, dd + 1, z + 1)], id);
      pinta([P(c, dd, z), P(c + 1, dd, z), P(c + 1, dd, z + 1), P(c, dd, z + 1)], id);
    }
    const n = {};
    for (const v of buf) if (v >= 0) n[v] = (n[v] || 0) + 1;
    const seVe = (f, c) => (n[(f * 3 + c) * 10 + M[f][c] - 1] || 0) >= 24;   // al menos el 6 % de una cara
    if (tipo === 'frente') return [0, 1, 2].every(c => { const h = Math.max(M[0][c], M[1][c], M[2][c]); return [0, 1, 2].some(f => M[f][c] === h && seVe(f, c)); });
    return [0, 1, 2].every(f => { const h = Math.max(...M[f]); return [0, 1, 2].some(c => M[f][c] === h && seVe(f, c)); });
  }
  function caso5(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      let c;
      if (tipo === 'frente' || tipo === 'lado') {
        const M = pilaAlAzar(r), fr = vistaFrente(M), la = vistaLado(M);
        if (!torresDecisivasSeVen(M, tipo)) continue;
        const resp = tipo === 'frente' ? fr : la;
        const otros = tipo === 'frente' ? [la, fr.slice().reverse(), M[2]] : [la.slice().reverse(), fr, M.map(x => x[2]).reverse()];
        const textos = [resp].concat(otros).map(seq);
        if (new Set(textos).size < 4) continue;
        c = { M, fr, la, resp: seq(resp), otros: otros.map(seq), x: M };
      }
      if (tipo === 'maximo') {
        const fr = [r.ent(1, 3), r.ent(1, 3), r.ent(1, 3)], la = [r.ent(1, 3), r.ent(1, 3), r.ent(1, 3)];
        if (Math.max(...fr) !== Math.max(...la)) continue;
        c = { fr, la, N: maximoVistas(fr, la), min: minimoVistas(fr, la), x: [fr, la] };
        if (c.N === c.min) continue;
      }
      if (tipo === 'ocultos') {
        const M = pilaAlAzar(r), fr = vistaFrente(M), N = suma(M) - fr.reduce((s, h) => s + h, 0);
        if (N < 2) continue;
        c = { M, fr, N, total: suma(M), x: M };
      }
      c.tipo = tipo;
      if (USADOS.has(firma5(tipo, c.x)) || (quien && !toca(firma5(tipo, c.x), quien))) continue;
      return c;
    }
    throw new Error('caso5');
  }
  function enun5(c) {
    if (c.tipo === 'frente') return 'En la bodega hay esta pila de cajas iguales. ¿Qué se ve al mirarla de frente, de izquierda a derecha?';
    if (c.tipo === 'lado') return 'En la bodega hay esta pila de cajas iguales. ¿Qué se ve al mirarla de lado, desde la derecha?';
    if (c.tipo === 'maximo') return `Una pila de cajas iguales se ve así de frente: ${seq(c.fr)}; y así de lado: ${seq(c.la)}. ¿Cuántas cajas puede tener, como máximo?`;
    return 'La planta dice cuántas cajas hay apiladas en cada casilla. Mirando la pila de frente, ¿cuántas cajas no se ven?';
  }
  function datos5(c) {
    if (c.tipo === 'frente') return ['Cada número de la vista de frente es la altura de la torre más alta de esa columna.'];
    if (c.tipo === 'lado') return [D_LADO, 'Cada número es la altura de la torre más alta de esa fila.'];
    if (c.tipo === 'maximo') return [D_FRENTE, D_LADO, 'Ninguna caja queda en el aire.'];
    return ['En la planta, la fila de abajo es la de adelante.', 'De frente, una caja tapa a las que tiene detrás, a su misma altura.'];
  }
  function fig5(c, resuelto) {
    if (c.tipo === 'frente' || c.tipo === 'lado') return pilaFig(c.M, { vistas: resuelto ? [c.tipo] : [] });
    if (c.tipo === 'maximo') return plantaFig(resuelto ? plantaMax(c.fr, c.la).map(f => f.map(String)) : signos(3), c.fr, c.la);
    return plantaFig(c.M.map(f => f.map(String)), c.fr, null, { vistas: resuelto ? ['frente'] : [] });
  }
  function opciones5(c) {
    if (c.tipo === 'frente' || c.tipo === 'lado') {
      const mot = c.tipo === 'frente'
        ? ['Bien que lees las torres más altas. Pero esa es la vista de lado, la que se ve desde la derecha.', 'Bien que tomas las torres más altas. Pero las leíste de derecha a izquierda, como si miraras desde atrás.', 'Bien que miras la fila de adelante. Pero detrás de ella asoman las torres más altas del fondo.']
        : ['Bien que tomas las torres más altas de cada fila. Pero desde la derecha, la primera es la fila de adelante.', 'Bien que lees las torres más altas. Pero esa es la vista de frente.', 'Bien que miras la columna de la derecha. Pero detrás de ella asoman torres más altas.'];
      return opcionesNum(c.resp, c.otros.map((v, k) => ({ valor: v, error: ['RMT-RUT-21', 'RME30', 'RME30'][k], siFuera: mot[k] })), x => x);
    }
    if (c.tipo === 'maximo') {
      const sf = c.fr.reduce((s, h) => s + h, 0) + c.la.reduce((s, h) => s + h, 0), lleno = 9 * Math.max(...c.fr);
      return opcionesNum(c.N, [
        { valor: sf, error: 'RME5', siFuera: `Bien que usas las dos vistas. Pero sumarlas da ${sf}: cuenta dos veces cajas que se ven de frente y de lado.` },
        { valor: lleno, error: 'RME5', siFuera: `Bien que buscas el máximo. Pero llenar las 9 casillas hasta la torre más alta cambiaría las vistas.` },
        { valor: c.min, error: 'RME5', siFuera: `Bien que respetas las dos vistas. Pero ${c.min} es la pila con menos cajas; se piden las más.` },
        { valor: 3 * c.fr.reduce((s, h) => s + h, 0), error: 'RME5', siFuera: 'Bien que usas la vista de frente. Pero repetirla en las tres filas pasaría lo que permite la vista de lado.' },
      ]);
    }
    const sf = c.fr.reduce((s, h) => s + h, 0), adel = c.total - c.M[2].reduce((s, h) => s + h, 0);
    return opcionesNum(c.N, [
      { valor: sf, error: 'RMT-RUT-21', siFuera: `Bien que cuentas lo que se ve de frente: ${sf} cajas. Pero se piden las que no se ven.` },
      { valor: adel, error: 'RMT-RUT-21', siFuera: 'Bien que quitas la fila de adelante. Pero también se ven las torres del fondo que son más altas.' },
      { valor: c.total, error: 'RMT-RUT-21', siFuera: `Bien que cuentas todas las cajas: ${c.total}. Pero de frente varias sí se ven.` },
      { valor: c.M[0].reduce((s, h) => s + h, 0), error: 'RMT-RUT-21', siFuera: 'Bien que la fila del fondo queda atrás. Pero también se tapan cajas de la fila del medio, y del fondo asoman las torres altas.' },
    ]);
  }

  const vistas = {
    id: 'vistas',
    titulo: 'Lo que dicen las vistas',
    pregunta: '¿Cuántas cajas puede tener una pila que se ve así?',
    temas: ['Proyecciones principales de un sólido'],
    pieza: PZ,
    aprendizaje: 'Dos vistas no fijan una pila; la más llena pone en cada casilla el menor de sus dos límites.',
    actividad: 'Cambiar la pila de cajas y comparar sus vistas.',
    lee: {
      tarjetas: [
        { titulo: 'La pila de la bodega', texto: 'En una bodega se apilan cajas iguales sobre un piso de 3 × 3 casillas. Cada torre es una casilla con cajas una sobre otra; ninguna caja queda en el aire.',
          pieza: PZ, dibujo: pilaFig(PILAS[0]) },
        { titulo: 'Vistas de un sólido', texto: 'Un sólido se puede mirar de frente o de lado. Su vista es el dibujo plano de lo que se ve: de cada columna o fila solo se ve la torre más alta.' },
        { titulo: 'La planta', texto: 'La vista de planta es mirar desde arriba. En ella se escribe cuántas cajas tiene cada casilla. La fila de abajo de la planta es la de adelante.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia de pila. Mira las vistas de frente y de lado, y cuántas cajas tiene cada pila.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En la bodega hay cinco pilas de cajas. Elige una y mira sus vistas de frente y de lado.',
      mision: {
        texto: 'Encuentra la pila con menos cajas que deja estas mismas vistas.',
        logrado: v => suma(PILAS_J5[v.p]) === 6,
        bien: ['Seis cajas bastan: en las otras pilas sobran cajas que ninguna vista muestra.'],
      },
      voz: 'Compara las vistas de una pila y de otra.',
      leyenda: [
        { s: O('▮'), t: 'naranja: vista de frente' },
        { s: I('▮'), t: 'turquesa: vista de lado' },
      ],
      controles: [{ id: 'p', etiqueta: 'Pila', opciones: Object.keys(PILAS_J5).map(x => ({ valor: x, texto: x })) }],
      dibujo: v => pilaFig(PILAS_J5[v.p], { vistas: ['frente', 'lado'] }),
      lectura: v => [`Pila ${v.p}: ${plural(suma(PILAS_J5[v.p]), 'caja', 'cajas')}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra pila de cajas iguales, sobre un piso de 3 × 3, tiene estas vistas. ¿Cuántas cajas puede tener, como máximo, sin que cambie ninguna vista?',
      datos: ['De frente se ve 1, 3, 2, de izquierda a derecha.', 'De lado, mirando desde la derecha, se ve 2, 2, 3: de la fila de adelante a la del fondo.'],
      voz: 'Piensa cuántas caben en cada casilla.',
      opciones: [
        { id: 'ocho', texto: '8', error: 'RME5', siFuera: 'Bien que 8 cajas pueden dejar estas vistas. Pero esa es la pila con menos; caben más sin que cambien.' },
        { id: 'trece', texto: '13', error: 'RME5', siFuera: 'Bien que usas las dos vistas. Pero sumarlas, 6 + 7, no cuenta cajas: hay casillas que no se ven en ninguna.' },
        { id: 'c', texto: '16', correcta: true },
        { id: 'veintisiete', texto: '27', error: 'RME5', siFuera: 'Bien que buscas el máximo. Pero si las 9 casillas tuvieran 3 cajas, de frente se vería 3, 3, 3.' },
      ],
      dibujo: plantaFig(signos(3), PFR, PLA),
      revelar: plantaFig(plantaMax(PFR, PLA).map(f => f.map(String)), PFR, PLA, { pie: '16 cajas' }),
      coincide: 'Coincide: cada casilla sube hasta el menor de sus dos límites, y la suma da 16.',
      noCoincide: 'Revisemos casilla por casilla qué permiten las dos vistas.',
    },
    mira: {
      haz: ['Llena la fila de adelante', 'Llena la fila del medio', 'Llena la fila del fondo'],
      pieza: PZ,
      datos: plantaFig(plantaPorPasos(PFR, PLA), PFR, PLA).datos,
      voz: 'Cada casilla tiene dos límites.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada casilla tiene dos límites: la vista de frente dice cuánto puede subir su columna, y la de lado, cuánto puede subir su fila.' },
        { estado: { corte: 1 }, texto: 'La fila de adelante tiene 2 de lado: ninguna de sus casillas pasa de 2, aunque el frente permita 3. Quedan 1, 2 y 2.' },
        { estado: { corte: 2 }, texto: 'La fila del medio también tiene 2 de lado: cada casilla sube hasta el menor entre 2 y lo que dice el frente.' },
        { estado: { corte: 3 }, texto: 'La fila del fondo tiene 3 de lado: ahí manda el frente, 1, 3, 2. La suma de todas es el máximo.', ecuacion: ['6 + 5 + 5 = ', F('16')] },
      ],
    },
    regla: {
      texto: 'Con las vistas de frente y de lado, en cada casilla de la planta caben, como mucho, tantas cajas como el menor de sus dos límites: el de su columna en el frente y el de su fila en el lado. Esos menores suman el máximo. Una caja que ninguna vista muestra puede faltar: por eso el mínimo es menor.',
      ecuacion: [F('máximo'), ' = suma, casilla por casilla, del menor entre ', O('frente'), ' y ', I('lado')],
      dibujo: plantaFig(plantaMax(PFR, PLA).map(f => f.map(String)), PFR, PLA),
      condicion: 'las cajas son iguales, se apoyan una sobre otra y las dos vistas son de la misma pila.',
      voz: 'Cada casilla toma el menor de sus límites.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const tipo = ['maximo', 'frente', 'ocultos', 'lado'][s % 4], r = azar(s + 900), c = caso5(r, tipo, 'r');
        const N = c.N !== undefined ? c.N : c.resp;
        const pasos = {
          maximo: [`Vista de frente: ${seq(c.fr || [])}; de lado: ${seq(c.la || [])}.`, 'En cada casilla caben, como mucho, el menor entre el límite de su columna y el de su fila.', 'Escribo en cada casilla ese menor y sumo.', 'Si alguna casilla pasara su límite, cambiaría una de las dos vistas.'],
          frente: ['Una pila de 3 × 3 torres, dibujada en perspectiva.', 'De frente, en cada columna solo se ve la torre más alta.', 'Busco la torre más alta de cada columna, de izquierda a derecha.', 'Las torres más bajas quedan tapadas por las más altas.'],
          lado: ['Una pila de 3 × 3 torres, dibujada en perspectiva.', 'De lado, en cada fila solo se ve la torre más alta. Desde la derecha, la primera fila es la de adelante.', 'Busco la torre más alta de cada fila, de adelante hacia el fondo.', 'Las torres bajas quedan tapadas por las altas de su misma fila.'],
          ocultos: ['La planta con el número de cajas de cada casilla.', 'De frente, en cada columna se ve una caja por cada piso de su torre más alta. Las demás quedan tapadas.', 'Resto del total las cajas que se ven.', 'Toda caja que no está al frente de su piso queda tapada.'],
        }[tipo];
        const ec = tipo === 'maximo' ? [`${plantaMax(c.fr, c.la).map(f => f.reduce((x, y) => x + y, 0)).join(' + ')} = `, F(c.N)]
          : tipo === 'ocultos' ? [`${c.total} − (${seq(c.fr).replace(/, /g, ' + ')}) = `, F(c.N)] : [F(c.resp)];
        return {
          enunciado: enun5(c), datos: datos5(c), dibujo: fig5(c, false),
          pasos: [
            { tipo: 'pide', texto: { maximo: 'Piden el mayor número de cajas que deja esas dos vistas.', frente: 'Piden la vista de frente: la altura que se ve en cada columna.', lado: 'Piden la vista de lado: la altura que se ve en cada fila.', ocultos: 'Piden cuántas cajas quedan tapadas al mirar de frente.' }[tipo] },
            { tipo: 'datos', texto: pasos[0] },
            { tipo: 'regla', texto: pasos[1] },
            { tipo: 'cuentas', texto: pasos[2], ecuacion: ec, dibujo: fig5(c, true) },
            { tipo: 'sentido', texto: pasos[3] },
          ],
          respuesta: [F(tipo === 'frente' || tipo === 'lado' ? N : plural(N, 'caja', 'cajas'))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 4): máximo · vista de frente · cajas tapadas · vista de lado.
    ahoraTu: {
      pieza: PZ,
      voz: 'De cada columna o fila se ve la torre más alta.',
      generar(s) {
        const tipo = ['maximo', 'frente', 'ocultos', 'lado'][s % 4], r = azar(s), c = caso5(r, tipo, 'a');
        const txt = { maximo: 'Cada casilla sube hasta el menor de sus dos límites; sumo las casillas.', frente: 'De cada columna se ve su torre más alta, de izquierda a derecha.',
          lado: 'De cada fila se ve su torre más alta, de adelante hacia el fondo.', ocultos: `De frente se ven ${c.fr ? c.fr.reduce((x, y) => x + y, 0) : 0} cajas, una por piso de cada columna; las demás quedan tapadas.` }[tipo];
        const ec = tipo === 'maximo' ? [`${plantaMax(c.fr, c.la).map(f => f.reduce((x, y) => x + y, 0)).join(' + ')} = `, F(c.N)] : tipo === 'ocultos' ? [`${c.total} − ${c.fr.reduce((x, y) => x + y, 0)} = `, F(c.N)] : [F(c.resp)];
        return { pregunta: enun5(c), datos: datos5(c), dibujo: fig5(c, false), opciones: opciones5(c),
          solucion: { texto: txt, ecuacion: ec, dibujo: fig5(c, true) } };
      },
    },
  };

  // ---------- Ejemplos de «Lo que dicen las vistas» ----------
  // Cuentas rehechas aparte (script de la sesión: recorre todas las pilas de 3 × 3 con alturas de 0 a 3 y se queda con
  // las que dan esas vistas, para el máximo y el mínimo; las vistas y las tapadas, contando caja por caja).
  function ej5(o) {
    let resp, figura, sol, datos;
    if (o.pide === 'maximo' || o.pide === 'minimo') {
      const { fr, la } = o;
      resp = o.pide === 'maximo' ? maximoVistas(fr, la) : minimoVistas(fr, la);
      USADOS.add(firma5('maximo', [fr, la]));
      figura = plantaFig(signos(3), fr, la);
      datos = [D_FRENTE, D_LADO, 'Ninguna caja queda en el aire.'];
      sol = o.pide === 'maximo' ? [{ texto: 'Cada casilla sube hasta el menor entre su columna y su fila; sumo por filas.', ecuacion: [`${plantaMax(fr, la).map(f => f.reduce((x, y) => x + y, 0)).join(' + ')} = `, F(resp)] }]
        : [{ texto: o.solMin, ecuacion: o.ecMin.concat([F(resp)]) }];
    } else {
      const M = o.M, fr = vistaFrente(M), la = vistaLado(M);
      resp = o.pide === 'frente' ? seq(fr) : o.pide === 'lado' ? seq(la) : o.pide === 'total' ? suma(M) : suma(M) - fr.reduce((x, y) => x + y, 0);
      figura = o.pide === 'ocultos' ? plantaFig(M.map(f => f.map(String)), fr, null, { vistas: [] }) : pilaFig(M);
      datos = o.pide === 'frente' ? ['Cada número de la vista de frente es la altura de la torre más alta de esa columna.'] : o.pide === 'lado' ? [D_LADO, 'Cada número es la altura de la torre más alta de esa fila.']
        : o.pide === 'total' ? ['Ninguna caja queda en el aire: debajo de cada caja hay otra o el piso.'] : ['En la planta, la fila de abajo es la de adelante.', 'De frente, una caja tapa a las que tiene detrás, a su misma altura.'];
      sol = o.pide === 'frente' ? [{ texto: 'De cada columna, de izquierda a derecha, se ve la torre más alta.', ecuacion: [F(resp)] }]
        : o.pide === 'lado' ? [{ texto: 'Desde la derecha, de la fila de adelante a la del fondo, se ve la torre más alta de cada fila.', ecuacion: [F(resp)] }]
          : o.pide === 'total' ? [{ texto: 'Cuento por filas, del fondo hacia adelante, las cajas de cada torre.', ecuacion: [`${M.map(f => f.reduce((x, y) => x + y, 0)).join(' + ')} = `, F(resp)] }]
            : [{ texto: `La planta suma ${suma(M)} cajas. De frente se ven ${seq(fr)}: ${fr.reduce((x, y) => x + y, 0)} cajas. Las demás quedan tapadas.`, ecuacion: [`${suma(M)} − ${fr.reduce((x, y) => x + y, 0)} = `, F(resp)] }];
    }
    CUENTAS.push({ idea: 5, titulo: o.titulo, pide: o.pide, M: o.M, fr: o.fr, la: o.la, respuesta: resp });
    const unidad = o.alts || o.pide === 'frente' || o.pide === 'lado' ? undefined : 'cajas';
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos, figura, resp, unidad, espera: o.espera, alts: o.alts, letra: o.letra, sol: sol.concat(o.mas || []) });
  }
  const EJEMPLOS_5 = [
    ej5({ nivel: 1, titulo: 'De frente', pide: 'frente', M: [[1, 2, 1], [1, 1, 0], [1, 0, 0]], espera: '1, 2, 1',
      enun: 'En una bodega hay esta pila de cajas iguales. ¿Qué alturas se ven al mirarla de frente, de izquierda a derecha?' }),
    ej5({ nivel: 1, titulo: 'De lado', pide: 'lado', M: [[2, 0, 0], [1, 1, 0], [1, 0, 0]], espera: '1, 1, 2',
      enun: 'En una bodega hay esta pila de cajas iguales. ¿Qué alturas se ven al mirarla de lado, desde la derecha?' }),
    ej5({ nivel: 1, titulo: 'Contar cajas', pide: 'total', M: [[2, 1, 0], [1, 1, 0], [1, 0, 0]], espera: 6,
      enun: 'En una bodega hay esta pila de cajas iguales. ¿Cuántas cajas tiene, contando las que no se ven?' }),
    ej5({ nivel: 1, titulo: 'Cajas tapadas', pide: 'ocultos', M: [[1, 2, 0], [1, 1, 0], [1, 1, 1]], espera: 4,
      enun: 'La planta dice cuántas cajas hay en cada casilla de una pila. Mirando la pila de frente, ¿cuántas cajas no se ven?' }),
    ej5({ nivel: 1, titulo: 'El máximo con dos vistas', pide: 'maximo', fr: [1, 2, 1], la: [1, 1, 2], espera: 10,
      enun: 'Una pila de cajas iguales se ve así de frente: 1, 2, 1; y así de lado: 1, 1, 2. ¿Cuántas cajas puede tener, como máximo?' }),
    ej5({ nivel: 2, titulo: 'Una torre escondida', pide: 'frente', M: [[3, 1, 2], [1, 2, 0], [2, 1, 1]], espera: '3, 2, 2',
      enun: 'Don Pedro apiló estas cajas en el almacén. Si se para delante de la pila, ¿qué alturas ve, de izquierda a derecha?' }),
    ej5({ nivel: 2, titulo: 'Dos torres de tres', pide: 'maximo', fr: [1, 3, 3], la: [3, 2, 1], espera: 15,
      enun: 'Una pila de cajas iguales se ve así de frente: 1, 3, 3; y así de lado: 3, 2, 1. ¿Cuántas cajas puede tener, como máximo?' }),
    ej5({ nivel: 2, titulo: 'Tapadas de frente', pide: 'ocultos', M: [[3, 2, 1], [2, 2, 1], [1, 1, 1]], espera: 8,
      enun: 'En la planta de esta pila, cada número es una torre de cajas. Al mirar la pila de frente, ¿cuántas cajas quedan tapadas?' }),
    ej5({ nivel: 2, titulo: 'Las mismas alturas', pide: 'maximo', fr: [2, 2, 2], la: [2, 2, 2], espera: 18,
      enun: 'Una pila de cajas iguales se ve así de frente: 2, 2, 2; y de lado también: 2, 2, 2. ¿Cuántas cajas puede tener, como máximo?' }),
    ej5({ nivel: 2, titulo: 'De lado, con huecos', pide: 'lado', M: [[0, 3, 1], [2, 0, 0], [1, 0, 2]], espera: '2, 2, 3',
      enun: 'Don Pedro apiló estas cajas en el almacén. Si mira la pila desde su lado derecho, ¿qué alturas ve?' }),
    ej5({ nivel: 3, titulo: 'El mínimo con dos vistas', pide: 'minimo', fr: [2, 2, 2], la: [2, 2, 2], letra: 'C',
      solMin: 'Cada columna y cada fila necesita una torre de 2; tres torres en diagonal sirven a la vez a una columna y a una fila.', ecMin: ['3 · 2 = '],
      enun: 'Una pila de cajas iguales se ve así de frente: 2, 2, 2; y de lado también: 2, 2, 2. ¿Cuántas cajas tiene, como mínimo?',
      alts: [['18', 'es el máximo'], ['12', 'suma las dos vistas'], ['6'], ['2', 'pone una sola torre'], ['9', 'pone una caja por casilla']] }),
    ej5({ nivel: 3, titulo: 'Un máximo desparejo', pide: 'maximo', fr: [3, 1, 2], la: [2, 3, 1], letra: 'B',
      enun: 'Una pila de cajas iguales se ve así de frente: 3, 1, 2; y así de lado: 2, 3, 1. ¿Cuántas cajas puede tener, como máximo?',
      alts: [['12', 'suma las dos vistas'], ['14'], ['27', 'llena todo hasta la torre más alta'], ['6', 'da el mínimo'], ['18', 'repite la vista de frente en cada fila']] }),
    ej5({ nivel: 3, titulo: 'Tapadas en una pila alta', pide: 'ocultos', M: [[3, 3, 2], [3, 2, 2], [2, 1, 1]], letra: 'E',
      enun: 'Esta planta da la altura de cada torre de una pila de cajas. Desde el frente, ¿cuántas cajas no se alcanzan a ver?',
      alts: [['19', 'cuenta todas las cajas'], ['8', 'cuenta las que se ven'], ['15', 'quita solo la fila de adelante'], ['4', 'cuenta solo la fila de adelante'], ['11']] }),
    ej5({ nivel: 3, titulo: 'El mínimo con torres de tres', pide: 'minimo', fr: [1, 3, 3], la: [3, 2, 1], letra: 'D',
      solMin: 'Las columnas de 3 piden dos torres de 3, las dos en la fila de adelante, la única que llega a 3. Faltan una torre de 2 y una de 1.', ecMin: ['3 + 3 + 2 + 1 = '],
      enun: 'Una pila de cajas iguales se ve así de frente: 1, 3, 3; y así de lado: 3, 2, 1. ¿Cuántas cajas tiene, como mínimo?',
      alts: [['15', 'es el máximo'], ['13', 'suma las dos vistas'], ['3', 'pone una sola torre'], ['9'], ['6', 'pone una sola torre de cada altura']] }),
    ej5({ nivel: 3, titulo: 'Detrás de la torre alta', pide: 'frente', M: [[1, 3, 0], [3, 1, 2], [2, 2, 1]], letra: 'A',
      enun: 'Estas cajas iguales están apiladas en la tienda. Mirando la pila de frente, ¿qué alturas se ven, de izquierda a derecha?',
      alts: [['3, 3, 2'], ['2, 2, 1', 'mira solo la fila de adelante'], ['2, 3, 3', 'lee de derecha a izquierda'], ['3, 3, 3', 'toma la torre más alta de toda la pila'], ['1, 3, 0', 'mira solo la fila del fondo']] }),
  ];
  vistas.ejemplos = EJEMPLOS_5;

  // ====================================================================================================================
  // ---------- Idea 6: plegar un desarrollo ----------
  // Objeto de la primera pantalla: una caja de cartón desarmada, con una letra en cada cara. Cambia: el desarrollo, cuánto
  // se dobla y la cara elegida. · Permanece: seis cuadros que cierran un cubo. · Progresa: el doblez, de plano a cerrado.
  // · Se reserva: un desarrollo de seis cuadros que no cierra (Predice). · Debe verse: dos cuadros de una fila con uno en
  // medio quedan opuestos.
  // Las cuentas del pliegue las hace nucleo/espacial3d.js (plegar). Allí las solapas suben y la cara impresa queda
  // adentro; aquí se dibuja el espejo (z → 1 − z): las solapas bajan, como al tapar una caja, y las letras quedan afuera.
  const espejo = p => [p[0], p[1], 1 - p[2]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  // Los cuadros en orden de lectura (de la fila de arriba a la de abajo, de izquierda a derecha): A, B, C…
  const ordenLectura = cs => cs.slice().sort((p, q) => q[1] - p[1] || p[0] - q[0]);
  const claveNet = cs => ordenLectura(cs).map(q => q.join(',')).join(' ');
  function net(cuadros) {
    const cs = ordenLectura(cuadros), P = ES.plegar(cs);
    return { cs, P, letras: 'ABCDEF'.slice(0, cs.length).split(''), opuesta: P.opuesta, cierra: P.cierra };
  }
  // Caras para la pieza. f: 0 plano, 1 cerrado. tono(i) → color de la cara i. desde/hasta: en qué cortes se ve.
  function caras3d(N, f, o = {}) {
    return N.P.pose(f).map((q, i) => {
      const p = q.map(espejo);
      return { p, t: o.sinLetra && o.sinLetra.includes(i) ? '' : N.letras[i], tono: o.tono ? o.tono(i) : undefined, afuera: cruz(resta(p[1], p[0]), resta(p[3], p[0])), desde: o.desde, hasta: o.hasta };
    });
  }
  const carasPlano = (N, o = {}) => N.cs.map(([x, y], i) => ({ p: [[x + (o.dx || 0), y + (o.dy || 0), 0], [x + 1 + (o.dx || 0), y + (o.dy || 0), 0], [x + 1 + (o.dx || 0), y + 1 + (o.dy || 0), 0], [x + (o.dx || 0), y + 1 + (o.dy || 0), 0]], t: o.sinLetras ? '' : N.letras[i], tono: o.tono ? o.tono(i) : undefined }));
  const figPlano = (N, o = {}) => fig({ modo: 'caras', plano: true, caras: carasPlano(N, o), pie: o.pie });
  // Los cinco desarrollos del juego (los de espacial3d, sin la trampa) y el encuadre fijo que cubre todos sus dobleces.
  const NETS_J6 = ES.DESARROLLOS.filter(d => d.nombre !== 'trampa').map(d => Object.assign(net(d.cuadros), { nombre: d.nombre }));
  const DOBLEZ = [0, 0.5, 1];
  const ENCUADRE6 = (() => {
    const pts = NETS_J6.flatMap(N => DOBLEZ.flatMap(f => caras3d(N, f).flatMap(c => c.p)));
    const lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...pts.map(p => p[k])));
    return [0, 1].flatMap(a => [0, 1].flatMap(b => [0, 1].map(c => [a ? hi[0] : lo[0], b ? hi[1] : lo[1], c ? hi[2] : lo[2]])));
  })();
  const elegidaJ6 = v => 'ABCDEF'.indexOf(v.cara);
  function dibujoJ6(v) {
    const N = NETS_J6[v.des - 1], i = elegidaJ6(v), j = N.opuesta[i];
    // «Plano» se dibuja de frente, sin perspectiva, como en las demás pantallas (lectura en frío, 23 dic: salía inclinado).
    // Un marco fijo de 5,5 × 3,43 cuadros, centrado en el cartón: a 46 px por cuadro da el alto del cartón doblado (210),
    // y el dibujo no cambia de alto al mover los controles.
    if (DOBLEZ[v.dob] === 0) {
      const xs = N.cs.map(q => q[0]), ys = N.cs.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, cy = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
      const f = figPlano(N, { tono: k => (k === i ? 'o' : k === j ? 'i' : undefined) });
      f.datos.extra = [[cx - 2.75, cy - 79 / 46, 0], [cx + 2.75, cy + 79 / 46, 0]];
      return f;
    }
    return fig({ modo: 'caras', caras: caras3d(N, DOBLEZ[v.dob], { tono: k => (k === i ? 'o' : k === j ? 'i' : undefined) }), extra: ENCUADRE6 });
  }
  const mismaFila = (N, i, j) => N.cs[i][1] === N.cs[j][1];
  if (!NETS_J6.every(N => N.cierra) || NETS_J6.filter(N => N.letras.some((_, i) => mismaFila(N, i, N.opuesta[i]))).length < 3) throw new Error('juego de la idea 6');
  // La predicción: cuatro en fila, uno debajo del segundo y otro debajo del tercero. No cierra: dos cuadros caen juntos,
  // en la cara de enfrente (la que se ve), y la de atrás queda abierta.
  const TRAMPA6 = net([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]]);
  const choque6 = (() => { const k = TRAMPA6.P.normales.map(v => v.join()); const out = []; k.forEach((x, i) => k.forEach((y, j) => { if (i < j && x === y) out.push(i, j); })); return out; })();
  if (TRAMPA6.cierra || choque6.length !== 2) throw new Error('predicción de la idea 6');
  const ENCUADRE_T = (() => {
    const pts = DOBLEZ.flatMap(f => caras3d(TRAMPA6, f).flatMap(c => c.p));
    const lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...pts.map(p => p[k])));
    return [0, 1].flatMap(a => [0, 1].flatMap(b => [0, 1].map(c => [a ? hi[0] : lo[0], b ? hi[1] : lo[1], c ? hi[2] : lo[2]])));
  })();
  const tonoChoque = i => (choque6.includes(i) ? 'h' : undefined);
  // Las dos caras que chocan quedan una sobre otra: un solo rótulo en el centro de esa cara.
  const ROTULO_T = (() => { const q = caras3d(TRAMPA6, 1)[choque6[0]].p; return [{ p: [0, 1, 2].map(k => q.reduce((a, v) => a + v[k], 0) / 4), t: `${TRAMPA6.letras[choque6[0]]} y ${TRAMPA6.letras[choque6[1]]}` }]; })();
  const firma6 = (tipo, x) => `cubo ${tipo} ${x}`;
  for (const N of NETS_J6) USADOS.add(firma6('net', claveNet(N.cs)));
  USADOS.add(firma6('net', claveNet(TRAMPA6.cs)));
  // Todos los hexominós (seis cuadros unidos por sus lados) que caben en 5 × 3, con su veredicto: cierra o no.
  const HEXA = (() => {
    const norma = P => { const mx = Math.min(...P.map(p => p[0])), my = Math.min(...P.map(p => p[1])); return P.map(p => [p[0] - mx, p[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    let capa = [[[0, 0]]];
    for (let k = 1; k < 6; k++) {
      const vistos = new Set(), sig = [];
      for (const P of capa) for (const [x, y] of P) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = [x + dx, y + dy];
        if (P.some(p => p[0] === q[0] && p[1] === q[1])) continue;
        const N = norma(P.concat([q])), c = N.map(p => p.join()).join(' ');
        if (!vistos.has(c)) { vistos.add(c); sig.push(N); }
      }
      capa = sig;
    }
    return capa.filter(P => Math.max(...P.map(p => p[0])) <= 4 && Math.max(...P.map(p => p[1])) <= 2).map(net);
  })();
  const VALIDOS = HEXA.filter(N => N.cierra), INVALIDOS = HEXA.filter(N => !N.cierra && Math.max(...N.cs.map(p => p[0])) <= 3);
  const D_PLIEGA = 'Las letras están por fuera; se dobla por los lados comunes.';
  const D_OPU = 'Dos caras opuestas no se tocan: quedan una frente a otra.';
  const vecinas = (N, i) => N.letras.map((_, k) => k).filter(k => k !== i && k !== N.opuesta[i]);
  const pegadas = (N, i) => N.cs.map((q, k) => k).filter(k => Math.abs(N.cs[k][0] - N.cs[i][0]) + Math.abs(N.cs[k][1] - N.cs[i][1]) === 1);
  const trioTxt = (N, t) => lista(t.slice().sort((a, b) => a - b).map(k => N.letras[k]));
  // Por qué dos caras quedan opuestas, con la regla y mirando el cartón dibujado (lectura en frío, 23 dic: el resuelto de
  // «Tres y tres» decía «en línea con uno en medio» de dos cuadros que no lo están). Tres maneras, en este orden: en línea
  // con uno en medio; puntas de una zeta (p, p + u, p + u + v, p + 2u + v, con u y v perpendiculares); o por descarte,
  // con las otras dos parejas halladas así. Devuelve null si nada de eso alcanza (no pasa en los 11 cartones que cierran).
  const enCarton = (N, p) => N.cs.findIndex(q => q[0] === p[0] && q[1] === p[1]);
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function medioEnLinea(N, a, b) {
    const p = N.cs[a], q = N.cs[b], dx = q[0] - p[0], dy = q[1] - p[1];
    return (Math.abs(dx) === 2 && !dy) || (Math.abs(dy) === 2 && !dx) ? enCarton(N, [p[0] + dx / 2, p[1] + dy / 2]) : -1;
  }
  function zeta(N, a, b) {
    const p = N.cs[a], q = N.cs[b];
    for (const u of DIRS) for (const v of DIRS) {
      if (u[0] * v[0] + u[1] * v[1] !== 0 || p[0] + 2 * u[0] + v[0] !== q[0] || p[1] + 2 * u[1] + v[1] !== q[1]) continue;
      const m1 = enCarton(N, [p[0] + u[0], p[1] + u[1]]), m2 = enCarton(N, [p[0] + u[0] + v[0], p[1] + u[1] + v[1]]);
      if (m1 >= 0 && m2 >= 0) return [m1, m2];
    }
    return null;
  }
  // Las parejas que la regla encuentra de una mirada: en línea o en zeta (siempre son opuestas: lo comprueba la prueba).
  const parejaVista = (N, a, b) => medioEnLinea(N, a, b) >= 0 || !!zeta(N, a, b);
  function porQueOpuesta(N, x) {
    const L = N.letras, j = N.opuesta[x], m = medioEnLinea(N, x, j);
    if (m >= 0) return `La ${L[x]} y la ${L[j]} están en línea, con la ${L[m]} en medio: quedan opuestas.`;
    const z = zeta(N, x, j);
    if (z) return `${L[x]}, ${L[z[0]]}, ${L[z[1]]} y ${L[j]} forman una zeta, en escalón: sus puntas, la ${L[x]} y la ${L[j]}, quedan opuestas.`;
    const otras = [0, 1, 2, 3, 4, 5].filter(k => k !== x && k !== j && k < N.opuesta[k] && N.opuesta[k] !== x && N.opuesta[k] !== j && parejaVista(N, k, N.opuesta[k]));
    if (otras.length < 2) return null;
    const dice = k => { const o = N.opuesta[k], mm = medioEnLinea(N, k, o); return mm >= 0 ? `${L[k]} y ${L[o]}, en línea con la ${L[mm]} en medio` : `${L[k]} y ${L[o]}, puntas de una zeta`; };
    return `Opuestas: ${dice(otras[0])}; ${dice(otras[1])}. Sobran la ${L[x]} y la ${L[j]}: son la tercera pareja.`;
  }
  function caso6(r, tipo, quien) {
    for (let i = 0; i < 500; i++) {
      let c;
      if (tipo === 'opuesta') {
        const N = r.elegir(VALIDOS), x = r.ent(0, 5), j = N.opuesta[x];
        const lejanas = vecinas(N, x).filter(k => !pegadas(N, x).includes(k));
        c = { N, x, j, clave: `${claveNet(N.cs)} ${x}`, lejanas };
        if (!pegadas(N, x).length) continue;
      }
      if (tipo === 'trio') {
        const N = r.elegir(VALIDOS), a = r.ent(0, 5), vs = vecinas(N, a), b = r.elegir(vs), cc = r.elegir(vs.filter(k => k !== b && k !== N.opuesta[b]));
        const malos = [];
        for (let k = 0; k < 6 && malos.length < 3; k++) {
          const t = [a, N.opuesta[a], r.elegir(vecinas(N, a))].sort();
          const u = [b, N.opuesta[b], r.elegir(vecinas(N, b))].sort();
          for (const x of [t, u]) if (!malos.some(m => m.join() === x.join())) malos.push(x);
        }
        c = { N, t: [a, b, cc], malos: malos.slice(0, 3), clave: `${claveNet(N.cs)} ${[a, b, cc].sort().join()}` };
        if (malos.length < 2) continue;
      }
      if (tipo === 'cierra') {
        const bueno = r.elegir(VALIDOS.filter(N => Math.max(...N.cs.map(p => p[0])) <= 3)), m1 = r.elegir(INVALIDOS), m2 = r.elegir(INVALIDOS);
        if (claveNet(m1.cs) === claveNet(m2.cs)) continue;
        const orden = r.barajar([bueno, m1, m2]);
        c = { nets: orden, k: orden.indexOf(bueno), clave: orden.map(N => claveNet(N.cs)).join(' | ') };
      }
      c.tipo = tipo;
      if (USADOS.has(firma6(tipo, c.clave)) || (c.N && USADOS.has(firma6('net', claveNet(c.N.cs)))) || (quien && !toca(firma6(tipo, c.clave), quien))) continue;
      return c;
    }
    throw new Error('caso6');
  }
  function enun6(c) {
    if (c.tipo === 'opuesta') return `Con este cartón se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la ${c.N.letras[c.x]}?`;
    if (c.tipo === 'trio') return 'Se arma la caja cúbica con este cartón y se mira desde una esquina, de modo que se ven tres caras. ¿Qué tres letras se pueden ver juntas?';
    return 'Juana tiene tres cartones de seis cuadros cada uno. ¿Con cuál de ellos se arma una caja cúbica cerrada, sin que sobre ni falte ninguna cara?';
  }
  const datos6 = c => (c.tipo === 'cierra' ? ['Se dobla solo por los lados que comparten dos cuadros.', 'Un cubo tiene seis caras, una en cada dirección.'] : [D_PLIEGA, D_OPU]);
  // Para «cuál cierra»: los tres cartones uno bajo otro, con su número a la izquierda.
  function figTres(c, resuelto) {
    const caras = [], rot = [];
    c.nets.forEach((N, k) => {
      const dy = (2 - k) * 3.8;
      caras.push(...carasPlano(N, { dx: 1.4, dy, sinLetras: true, tono: resuelto && k === c.k ? () => 'f' : undefined }));
      rot.push({ p: [0.4, dy + 1.5, 0], t: String(k + 1) });
    });
    return fig({ modo: 'caras', plano: true, caras, rotulos: rot, maxAlto: 330 });
  }
  function fig6(c, resuelto) {
    if (c.tipo === 'cierra') return figTres(c, resuelto);
    if (c.tipo === 'opuesta') return figPlano(c.N, { tono: k => (k === c.x ? 'o' : resuelto && k === c.j ? 'f' : undefined) });
    return figPlano(c.N, { tono: resuelto ? k => (c.t.includes(k) ? 'f' : undefined) : undefined });
  }
  function opciones6(c) {
    if (c.tipo === 'opuesta') {
      const N = c.N, peg = pegadas(N, c.x), lej = c.lejanas;
      const ds = [];
      for (const k of peg.slice(0, 2)) ds.push({ valor: N.letras[k], error: 'RMT-RUT-24', siFuera: `Bien que buscas una cara que no es la ${N.letras[c.x]}. Pero la ${N.letras[k]} está pegada a ella en el cartón: al doblar, se tocan.` });
      for (const k of lej) ds.push({ valor: N.letras[k], error: 'RMT-RUT-24', siFuera: `Bien que la ${N.letras[k]} está lejos en el cartón. Pero al doblar llega junto a la ${N.letras[c.x]}: comparten un lado.` });
      return opcionesNum(N.letras[c.j], ds, x => x);
    }
    if (c.tipo === 'trio') {
      const N = c.N;
      return opcionesNum(trioTxt(N, c.t), c.malos.map(t => { const [p, q] = t.filter(k => t.includes(N.opuesta[k])); return { valor: trioTxt(N, t), error: 'RMT-RUT-25', siFuera: `Bien que buscas tres caras. Pero la ${N.letras[p]} y la ${N.letras[q]} quedan opuestas: nunca se ven a la vez.` }; }), x => x);
    }
    const malos = [0, 1, 2].filter(k => k !== c.k);
    return opcionesNum(`El ${c.k + 1}`, malos.map(k => ({ valor: `El ${k + 1}`, error: 'RMT-RUT-22', siFuera: `Bien que el ${k + 1} tiene seis cuadros. Pero al doblarlo, dos cuadros caen en la misma cara y otra queda abierta.` }))
      .concat([{ valor: 'Los tres', error: 'RMT-RUT-22', siFuera: 'Bien que los tres tienen seis cuadros, uno por cara. Pero no basta: en dos de ellos, dos cuadros caen en la misma cara.' }]), x => x);
  }
  function sol6(c) {
    const N = c.N;
    if (c.tipo === 'opuesta') return { texto: porQueOpuesta(N, c.x), ecuacion: [O(N.letras[c.x]), ' y ', F(N.letras[c.j]), ' opuestas'] };
    if (c.tipo === 'trio') return { texto: `Las opuestas son ${lista([0, 1, 2, 3, 4, 5].filter(k => k < N.opuesta[k]).map(k => `${N.letras[k]} con ${N.letras[N.opuesta[k]]}`))}. Tres caras se ven juntas si no hay opuestas entre ellas.`, ecuacion: [F(trioTxt(N, c.t))] };
    return { texto: `Al doblar el ${c.k + 1}, cada cuadro cae en una cara distinta. En los otros dos, dos cuadros caen en la misma cara.`, ecuacion: [F(`El ${c.k + 1}`)] };
  }

  const desarrollos = {
    id: 'desarrollos',
    titulo: 'Plegar un desarrollo',
    pregunta: '¿Qué cara queda frente a cuál al armar la caja?',
    temas: ['Desarrollos del cubo'],
    pieza: PZ,
    aprendizaje: 'En un desarrollo, dos cuadros en línea con uno en medio quedan opuestos; si dos cuadros caen en la misma cara, no cierra.',
    actividad: 'Doblar cartones de seis cuadros y mirar qué caras quedan opuestas.',
    lee: {
      tarjetas: [
        { titulo: 'La caja desarmada', texto: 'Juana desarma una caja de cartón con forma de cubo y la deja plana sobre la mesa. Queda un desarrollo: seis cuadros unidos por sus lados, con una letra en cada uno.',
          pieza: PZ, dibujo: figPlano(NETS_J6[0]) },
        { titulo: 'Plegar', texto: 'Plegar es doblar el cartón por los lados que comparten dos cuadros, hasta cerrar la caja. Cada cuadro se vuelve una cara del cubo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un cartón y una cara. Dóblalo de a poco y mira dónde queda la cara elegida y cuál queda frente a ella. Prueba también con las puntas del cartón en escalera.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Juana dobla un cartón de seis cuadros para armar una caja. Elige el cartón, cuánto se dobla y una cara.',
      mision: {
        texto: 'Elige una cara cuya opuesta esté en su misma fila del cartón.',
        logrado: v => { const N = NETS_J6[v.des - 1], i = elegidaJ6(v); return mismaFila(N, i, N.opuesta[i]); },
        bien: ['En la misma fila. Mira cuántos cuadros hay entre las dos.'],
      },
      voz: 'Mira dónde cae la cara elegida al cerrar.',
      leyenda: [
        { s: O('■'), t: 'naranja: la cara elegida' },
        { s: I('■'), t: 'turquesa: la cara opuesta' },
      ],
      controles: [
        { id: 'des', etiqueta: 'Cartón', opciones: NETS_J6.map((N, k) => ({ valor: k + 1, texto: `${k + 1}` })) },
        { id: 'dob', etiqueta: 'Doblado', opciones: [{ valor: 0, texto: 'Plano' }, { valor: 1, texto: 'A medias' }, { valor: 2, texto: 'Cerrado' }] },
        { id: 'cara', etiqueta: 'Cara', opciones: 'ABCDEF'.split('').map(x => ({ valor: x, texto: x })) },
      ],
      dibujo: v => dibujoJ6(v),
      lectura: v => { const N = NETS_J6[v.des - 1], i = elegidaJ6(v); return [`Cara ${N.letras[i]}: su opuesta es la ${N.letras[N.opuesta[i]]}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Este cartón tiene cuatro cuadros en fila, uno debajo del segundo y otro debajo del tercero. ¿Se arma una caja cúbica cerrada al doblarlo?',
      // Auditoría (23 dic): el dato «tiene seis cuadros, tantos como caras» empujaba a la opción A; se cambia por un hecho neutro.
      datos: [D_PLIEGA, 'Cada cuadro es del tamaño de una cara de la caja.'],
      voz: 'Dobla en tu cabeza la fila de cuatro.',
      opciones: [
        { id: 'seis', texto: 'Sí: tiene seis cuadros', error: 'RMT-RUT-22', siFuera: 'Bien que un cubo tiene seis caras. Pero no basta con seis cuadros: cada uno tiene que caer en una cara distinta.' },
        { id: 'c', texto: 'No: dos cuadros caen en la misma cara', correcta: true },
        { id: 'fila', texto: 'No: cuatro en fila nunca cierran', error: 'RMT-RUT-23', siFuera: 'Bien que miras la fila de cuatro. Pero en la cruz también hay cuatro en fila, y cierra.' },
        { id: 'tapa', texto: 'Sí: los de abajo son las tapas', error: 'RMT-RUT-22', siFuera: 'Bien que buscas las tapas. Pero las dos tapas deben quedar en lados opuestos de la fila, no del mismo lado.' },
      ],
      dibujo: figPlano(TRAMPA6),
      revelar: fig({ modo: 'caras', caras: caras3d(TRAMPA6, 1, { tono: tonoChoque, sinLetra: choque6 }), extra: ENCUADRE_T, rotulos: ROTULO_T, pie: 'E y F caen en la misma cara' }),
      coincide: 'Coincide: los dos cuadros de abajo caen en la misma cara, y la cara de atrás queda abierta.',
      noCoincide: 'Doblemos el cartón paso a paso.',
    },
    mira: {
      haz: ['Dobla los dos de abajo', 'Cierra la caja', 'Mira dónde chocan'],
      pieza: PZ,
      datos: { modo: 'caras', extra: ENCUADRE_T, caras: [].concat(caras3d(TRAMPA6, 0, { hasta: 0 }), caras3d(TRAMPA6, 0.5, { desde: 1, hasta: 1 }), caras3d(TRAMPA6, 1, { desde: 2, tono: tonoChoque, sinLetra: choque6 })), rotulos: ROTULO_T.map(x => Object.assign({ desde: 2 }, x)) },
      voz: 'Sigue a los dos cuadros de abajo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La fila de cuatro se enrolla y forma el anillo de cuatro caras de los costados. Los dos cuadros de abajo deben ser las tapas.' },
        { estado: { corte: 1 }, texto: 'A medio doblar: los dos cuadros de abajo suben por el mismo lado del anillo, uno pegado a la B y otro a la C.' },
        { estado: { corte: 2 }, texto: ['Al cerrar, la E y la F caen sobre la misma abertura: ', H('chocan'), '. La abertura de atrás queda sin tapa.'] },
        { estado: { corte: 2 }, texto: 'Para cerrar, las dos tapas tienen que ir a lados opuestos de la fila: una arriba y otra abajo.' },
      ],
    },
    regla: {
      texto: 'Al plegar un desarrollo del cubo, dos cuadros en línea con uno solo en medio quedan opuestos, y también las dos puntas de una zeta: cuatro cuadros en escalón, como la letra Z. Cada cara tiene una sola opuesta: con dos parejas halladas, las dos que sobran forman la tercera. Si dos cuadros caen en la misma cara, no cierra.',
      // Las letras y los colores de la ecuación son los del dibujo: la B (naranja) y la D (turquesa), con la C en medio.
      ecuacion: ['en línea ', O('B'), ', C, ', I('D'), ': ', O('B'), ' y ', I('D'), ' opuestas'],
      dibujo: figPlano(NETS_J6[0], { tono: k => (k === 1 ? 'o' : k === NETS_J6[0].opuesta[1] ? 'i' : undefined) }),
      condicion: 'los cuadros están unidos por sus lados: tres en línea recta con uno en medio, o cuatro en zeta; si no, dobla el cartón paso a paso.',
      voz: 'En línea, con uno en medio: opuestas.',
    },
    resuelve: {
      pieza: PZ,
      generar(s) {
        const tipo = ['opuesta', 'cierra', 'trio'][s % 3], r = azar(s + 900), c = caso6(r, tipo, 'r'), so = sol6(c);
        const N = c.N;
        return {
          enunciado: enun6(c), datos: datos6(c), dibujo: fig6(c, false),
          pasos: [
            { tipo: 'pide', texto: { opuesta: `Piden la cara que queda frente a la ${N ? N.letras[c.x] : ''} al armar la caja.`, trio: 'Piden tres caras que se puedan ver a la vez desde una esquina.', cierra: 'Piden cuál de los tres cartones arma un cubo sin caras repetidas ni faltantes.' }[tipo] },
            { tipo: 'datos', texto: tipo === 'cierra' ? 'Tres cartones de seis cuadros, dibujados planos.' : 'Un cartón de seis cuadros con una letra en cada uno.' },
            { tipo: 'regla', texto: tipo === 'cierra' ? 'Un cartón cierra si al doblarlo cada cuadro cae en una cara distinta.' : 'En línea con uno en medio, o en las puntas de una zeta, quedan opuestas; una cara toca a todas menos a su opuesta.' },
            { tipo: 'aplica', texto: so.texto, ecuacion: so.ecuacion, dibujo: fig6(c, true) },
            { tipo: 'sentido', texto: { cierra: 'Seis cuadros no bastan: importa cómo están unidos.', trio: 'Desde una esquina se ven tres caras que se tocan de a dos; las opuestas nunca se ven juntas.',
              opuesta: N ? `La ${N.letras[c.x]} y la ${N.letras[c.j]} nunca se tocan: al cerrar la caja, una queda frente a la otra.` : '' }[tipo] },
          ],
          // La respuesta: la letra opuesta, el trío o el cartón que cierra (auditoría del 23 dic: en «opuesta» salía vacía).
          respuesta: [F(tipo === 'opuesta' ? N.letras[c.j] : tipo === 'trio' ? trioTxt(N, c.t) : `El ${c.k + 1}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 cara opuesta · 1 cuál cierra · 2 tres caras a la vista.
    ahoraTu: {
      pieza: PZ,
      voz: 'Dobla el cartón en tu cabeza.',
      generar(s) {
        const tipo = ['opuesta', 'cierra', 'trio'][s % 3], r = azar(s), c = caso6(r, tipo, 'a'), so = sol6(c);
        return { pregunta: enun6(c), datos: datos6(c), dibujo: fig6(c, false), opciones: opciones6(c), solucion: { texto: so.texto, ecuacion: so.ecuacion, dibujo: fig6(c, true) } };
      },
    },
  };

  // ---------- Ejemplos de «Plegar un desarrollo» ----------
  // Cada respuesta la da espacial3d.plegar sobre el cartón dibujado. Cuentas rehechas aparte (script de la sesión: pliega
  // el cartón con giros de 90° sobre sus bisagras y compara las normales de las caras).
  function ej6(o) {
    let resp, figura, sol, datos;
    if (o.pide === 'cierra') {
      const nets = o.nets.map(net), k = nets.findIndex(N => N.cierra);
      if (nets.filter(N => N.cierra).length !== 1) throw new Error(`ejemplo «${o.titulo}»: ${nets.filter(N => N.cierra).length} cartones cierran`);
      const c = { tipo: 'cierra', nets, k };
      resp = `El ${k + 1}`; figura = figTres(c, false); datos = datos6(c);
      sol = [{ texto: `Doblo cada cartón. ${o.por}`, ecuacion: [F(resp)] }];
      CUENTAS.push({ idea: 6, titulo: o.titulo, pide: 'cierra', nets: nets.map(N => N.cs), respuesta: resp });
    } else {
      const N = net(o.cs), x = N.letras.indexOf(o.x);
      USADOS.add(firma6('net', claveNet(N.cs)));
      datos = o.pide === 'trio' ? [D_PLIEGA, D_OPU] : [D_PLIEGA, D_OPU];
      if (o.pide === 'cierraUno') {
        resp = N.cierra ? 'Sí' : 'No'; figura = figPlano(N); datos = [D_PLIEGA, 'Un cubo tiene seis caras, una en cada dirección.'];
        sol = [{ texto: o.por, ecuacion: [F(resp)] }];
      } else if (o.pide === 'trio') {
        const ok = o.ok || o.alts.find(a => a.length === 1)[0];
        const letras = ok.match(/[A-F]/g).map(l => N.letras.indexOf(l));
        if (letras.some(a => letras.some(b => N.opuesta[a] === b))) throw new Error(`ejemplo «${o.titulo}»: el trío correcto tiene opuestas`);
        resp = ok; figura = figPlano(N);
        sol = [{ texto: `Opuestas: ${lista([0, 1, 2, 3, 4, 5].filter(k => k < N.opuesta[k]).map(k => `${N.letras[k]} con ${N.letras[N.opuesta[k]]}`))}. ${o.alts ? 'Solo un trío no tiene opuestas.' : 'Se ven juntas tres caras que no tengan opuestas entre ellas. Hay 8 tríos así, uno por esquina del cubo.'}`, ecuacion: o.alts ? [F(resp)] : ['por ejemplo, ', F(resp)] }];
      } else {
        resp = N.letras[N.opuesta[x]];
        figura = figPlano(N, { tono: k => (k === x ? 'o' : undefined) });
        sol = [{ texto: o.por || porQueOpuesta(N, x), ecuacion: [O(o.x), ' y ', F(resp), ' opuestas'] }];
      }
      CUENTAS.push({ idea: 6, titulo: o.titulo, pide: o.pide, cs: N.cs, x: o.x, respuesta: resp });
    }
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: o.enun, datos, figura, resp, espera: o.espera, alts: o.alts, letra: o.letra, sol: sol.concat(o.mas || []) });
  }
  const CRUZ = [[1, 2], [0, 1], [1, 1], [2, 1], [3, 1], [1, 0]];
  const EJEMPLOS_6 = [
    ej6({ nivel: 1, titulo: 'La cruz', pide: 'opuesta', cs: CRUZ, x: 'B', espera: 'D',
      enun: 'Con este cartón en forma de cruz se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la B?' }),
    ej6({ nivel: 1, titulo: 'La tapa de la cruz', pide: 'opuesta', cs: CRUZ, x: 'A', espera: 'F',
      enun: 'Con este cartón en forma de cruz se arma una caja. Si la A queda arriba, ¿qué letra queda abajo, sobre la mesa?',
      por: 'A y F están en la misma columna, con la C en medio.' }),
    ej6({ nivel: 1, titulo: 'Cinco cuadros en fila', pide: 'cierraUno', cs: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]], espera: 'No',
      enun: 'Este cartón tiene cinco cuadros en fila y uno encima del tercero. ¿Se arma con él una caja cúbica cerrada?',
      por: 'La fila de cinco da la vuelta al cubo y el quinto cuadro cae sobre el primero.' }),
    ej6({ nivel: 1, titulo: 'La te', pide: 'opuesta', cs: [[0, 2], [0, 1], [1, 1], [2, 1], [3, 1], [0, 0]], x: 'C', espera: 'E',
      enun: 'Con este cartón se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la C?' }),
    ej6({ nivel: 1, titulo: 'Un cartón que cierra', pide: 'cierraUno', cs: [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0], [4, 0]], espera: 'Sí',
      enun: 'Este cartón tiene tres cuadros arriba y tres abajo, corridos como una escalera de un peldaño. ¿Se arma con él una caja cúbica cerrada?',
      por: 'Cada fila de tres pone dos caras opuestas y una entre ellas; al doblar, cada cuadro cae en una cara distinta.' }),
    ej6({ nivel: 2, titulo: 'La escalera', pide: 'opuesta', cs: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0]], x: 'B', espera: 'E',
      enun: 'Con este cartón en escalera se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la B?' }),
    ej6({ nivel: 2, titulo: 'Lejos pero vecinas', pide: 'opuesta', cs: [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [2, 0]], x: 'A', espera: 'D',
      enun: 'Con este cartón se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la A?' }),
    ej6({ nivel: 2, titulo: 'Cuál cierra', pide: 'cierra', nets: [[[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 2], [2, 0]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]],
      // Lectura en frío (23 dic): el resuelto solo explicaba el 2; ahora dice también por qué no cierran el 1 y el 3.
      por: 'En el 2, los cuadros de arriba y de abajo van a lados opuestos de la fila: uno es la tapa y otro el fondo.',
      mas: [{ texto: 'En el 1, los dos cuadros de abajo van del mismo lado de la fila y caen en la misma cara. El 3, un rectángulo de dos filas de tres, monta cuadros unos sobre otros y deja caras abiertas.' }],
      enun: 'Juana recortó tres cartones de seis cuadros. ¿Cuál de ellos se dobla en una caja cúbica cerrada?' }),
    ej6({ nivel: 2, titulo: 'Tres caras a la vista', pide: 'trio', cs: CRUZ, ok: 'A, B y C', espera: 'A, B y C',
      enun: 'Se arma la caja con este cartón en cruz y se mira desde una esquina, de modo que se ven tres caras. Da un trío de letras que puedan verse juntas.' }),
    ej6({ nivel: 2, titulo: 'La te, al revés', pide: 'opuesta', cs: [[3, 2], [0, 1], [1, 1], [2, 1], [3, 1], [3, 0]], x: 'A', espera: 'F',
      enun: 'Juana dobla este cartón y arma una caja cúbica. Si la A queda arriba, ¿qué letra queda abajo?' }),
    ej6({ nivel: 3, titulo: 'Opuesta en la escalera', pide: 'opuesta', cs: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0]], x: 'C', letra: 'D',
      enun: 'Con este cartón en escalera se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la C?',
      alts: [['B', 'está pegada a la C'], ['D', 'está pegada a la C'], ['E', 'llega junto a la C al doblar'], ['F'], ['A', 'llega junto a la C al doblar']] }),
    ej6({ nivel: 3, titulo: 'Cuál de los tres', pide: 'cierra', letra: 'C', nets: [[[0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0]], [[1, 2], [2, 2], [1, 1], [2, 1], [0, 0], [1, 0]], [[3, 2], [0, 1], [1, 1], [2, 1], [3, 1], [0, 0]]],
      por: 'Solo el 3 pone sus dos tapas a lados opuestos de la fila de cuatro.',
      enun: 'Juana tiene tres cartones de seis cuadros. ¿Con cuál se arma una caja cúbica cerrada?',
      alts: [['El 1', 'tiene dos cuadros que caen en la misma cara'], ['El 2', 'tiene dos cuadros que caen en la misma cara'], ['El 3'], ['Los tres', 'cree que seis cuadros bastan'], ['Ninguno', 'cree que cuatro en fila nunca cierran']] }),
    ej6({ nivel: 3, titulo: 'Tres letras juntas', pide: 'trio', cs: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0]], letra: 'E',
      enun: 'Se arma la caja con este cartón en escalera y se mira desde una esquina: se ven tres caras. ¿Qué tres letras se pueden ver juntas?',
      alts: [['A, B y D', 'tiene a la A y la D, que son opuestas'], ['B, C y E', 'tiene a la B y la E, que son opuestas'], ['A, C y F', 'tiene a la C y la F, que son opuestas'], ['B, D y E', 'tiene a la B y la E, que son opuestas'], ['A, B y C']] }),
    ej6({ nivel: 3, titulo: 'Tres y tres', pide: 'opuesta', cs: [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0], [4, 0]], x: 'B', letra: 'A',
      enun: 'Con este cartón de tres y tres cuadros se arma una caja cúbica. ¿Qué letra queda en la cara opuesta a la B?',
      alts: [['E'], ['A', 'está pegada a la B'], ['C', 'está pegada a la B'], ['D', 'llega junto a la B al doblar'], ['F', 'llega junto a la B al doblar']] }),
    ej6({ nivel: 3, titulo: 'Arriba y abajo', pide: 'opuesta', cs: [[1, 2], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]], x: 'B', letra: 'B',
      enun: 'Con este cartón se arma una caja con la B apoyada en la mesa. ¿Qué letra queda arriba, en la tapa?',
      alts: [['A', 'está pegada a la B'], ['D'], ['C', 'está pegada a la B'], ['F', 'está pegada a la B'], ['E', 'llega junto a la B al doblar']] }),
  ];
  desarrollos.ejemplos = EJEMPLOS_6;
  // ====================================================================================================================
  // ---------- Ayudas del laboratorio (las mesas planas usan rm-tablero) ----------
  // La cuadrícula de «Dos cruces cerrados»: rutas(m, n, cerrados) es la misma suma de la idea 1, en una tabla T[i][j].
  function rutas(m, n, cerrado = null) {
    // T[i][j]: rutas hasta el cruce de i pasos a la derecha y j hacia arriba.
    const T = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const cierres = cerrado && Array.isArray(cerrado[0]) ? cerrado : cerrado ? [cerrado] : [];
      if (cierres.some(q => q[0] === i && q[1] === j)) { T[i][j] = 0; continue; }
      T[i][j] = i === 0 && j === 0 ? 1 : (i ? T[i - 1][j] : 0) + (j ? T[i][j - 1] : 0);
    }
    return T;
  }
  function cuadricula(m, n, extra = {}) {
    const T = rutas(m, n, extra.cerrado);
    return {
      columnas: null, filas: null, ancho: 46,
      celdas: Array.from({ length: n + 1 }, (_, fila) => {
        const j = n - fila;   // la fila de arriba es j = n
        return Array.from({ length: m + 1 }, (_, i) => {
          const cierres = extra.cerrado && Array.isArray(extra.cerrado[0]) ? extra.cerrado : extra.cerrado ? [extra.cerrado] : [];
          const esCerrado = cierres.some(q => q[0] === i && q[1] === j);
          if (esCerrado) return { marca: 'no', color: 'h' };
          if (extra.vacio && !(i === 0 && j === 0)) return '';
          const fin = i === m && j === n;
          return { t: String(T[i][j]), color: fin ? 'o' : undefined, resalto: fin ? 'o' : i === 0 && j === 0 ? 'i' : undefined, desde: extra.paso ? i + j : 0 };
        });
      }),
      notas: [{ t: extra.nota || `Rutas hasta la esquina: ${T[m][n]}` }],
    };
  }
  // La pila de «Arma la pila»: la fila 0 es la del fondo; la vista de lado (la) va del fondo a adelante, como en la planta.
  const vistaDe = M => ({ fr: M[0].map((_, c) => Math.max(...M.map(r => r[c]))), la: M.map(r => Math.max(...r)) });
  // Colores de la idea 5 (etapa 20): el frente en naranja y el lado en turquesa (antes verde, junto al naranja); las
  // alturas de la planta, en tinta.
  function planta(M, fr, la, extra = {}) {
    return {
      columnas: ['', '', '', 'Lado'], filas: ['Fondo', 'Medio', 'Adelante', 'Frente'], ancho: 52,
      celdas: M.map((r, i) => r.map(h => (h ? { t: String(h) } : { t: '·', tenue: true })).concat([{ t: String(la[i]), color: 'i', resalto: 'i' }]))
        .concat([fr.map(h => ({ t: String(h), color: 'o', resalto: 'o' })).concat([''])]),
      notas: [{ t: extra.nota || `Cubitos: ${suma(M)}` }],
    };
  }

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1: la cuadrícula grande con dos cruces cerrados que se arrastran (la idea solo deja uno, y fijo). Casos raros:
  // cerrar la salida o la llegada, o cerrar los dos únicos pasos de un borde.
  const LM = 5, LN = 4;
  const cierresDe = val => [[val.i1, val.j1], [val.i2, val.j2]];
  const datosCierres = val => {
    const T = rutas(LM, LN, cierresDe(val)), todas = rutas(LM, LN)[LM][LN];
    return cuadricula(LM, LN, { cerrado: cierresDe(val), nota: `Rutas: ${f(T[LM][LN])} de ${f(todas)}` });
  };
  const manijaCierre = (k, ci, cj) => ({ id: `cierre-${k}`, etiqueta: `cruce cerrado ${k}`, color: 'c-h',
    donde: val => { const g = TAB().geometria(datosCierres(val)), p = g.centro(LN - val[cj], val[ci]); return { x: p.x + 12, y: p.y + 10 }; },
    mover: (pt, val) => { const g = TAB().geometria(datosCierres(val)), q = g.casilla(pt.x - 12, pt.y - 10); return { [ci]: q.c, [cj]: LN - q.f }; } });
  const rutasLab = val => rutas(LM, LN, cierresDe(val))[LM][LN];
  const esPunta = q => (q[0] === 0 && q[1] === 0) || (q[0] === LM && q[1] === LN);
  const mismoCruce = val => val.i1 === val.i2 && val.j1 === val.j2;
  const claveCierres = val => cierresDe(val).map(q => q.join(',')).sort().join(';');
  const mismosCierres = (a, b) => claveCierres(a) === claveCierres(b);
  // El mayor número de rutas que dejan dos cierres distintos, calculado con el motor en todos los pares de cruces.
  let maxS = null;
  const maxSalvadas = () => {
    if (maxS !== null) return maxS;
    maxS = 0;
    for (let i1 = 0; i1 <= LM; i1++) for (let j1 = 0; j1 <= LN; j1++) for (let i2 = 0; i2 <= LM; i2++) for (let j2 = 0; j2 <= LN; j2++) {
      const v = { i1, j1, i2, j2 };
      if (!mismoCruce(v)) maxS = Math.max(maxS, rutasLab(v));
    }
    return maxS;
  };
  const mesaCierres = {
    id: 'dos-cierres', titulo: 'Dos cruces cerrados', pieza: 'rm-tablero',
    consigna: 'Cuadrícula de 5 a la derecha y 4 hacia arriba. Arrastra las dos ✗ y mira cuántas rutas sobreviven.',
    controles: [
      { id: 'i1', etiqueta: 'Cierre 1 →', min: 0, max: LM, paso: 1, inicio: 1, decimales: 0, color: 'c-h' },
      { id: 'j1', etiqueta: 'Cierre 1 ↑', min: 0, max: LN, paso: 1, inicio: 1, decimales: 0, color: 'c-h' },
      { id: 'i2', etiqueta: 'Cierre 2 →', min: 0, max: LM, paso: 1, inicio: 3, decimales: 0, color: 'c-h' },
      { id: 'j2', etiqueta: 'Cierre 2 ↑', min: 0, max: LN, paso: 1, inicio: 2, decimales: 0, color: 'c-h' },
    ],
    dibujo: val => ({ datos: datosCierres(val), estado: {} }),
    lectura: val => [`Cierres en (${val.i1}; ${val.j1}) y (${val.i2}; ${val.j2}): `, plural(rutas(LM, LN, cierresDe(val))[LM][LN], 'ruta', 'rutas')],
    arrastres: [manijaCierre(1, 'i1', 'j1'), manijaCierre(2, 'i2', 'j2')],
    // Retos: el motor de rutas (la misma tabla que se dibuja) dice cuántas sobreviven.
    invitaciones: [
      { texto: 'Deja cero rutas sin cerrar la salida ni la llegada.',
        logrado: val => rutasLab(val) === 0 && !cierresDe(val).some(q => esPunta(q)),
        bien: 'Dos cruces junto a la salida bastan: toda ruta pasa por uno de ellos.' },
      { texto: 'Cierra dos cruces distintos y salva la mayor cantidad de rutas.',
        logrado: val => !mismoCruce(val) && rutasLab(val) === maxSalvadas(),
        bien: 'Las esquinas lejanas tienen una sola ruta: cerrarlas casi no cuesta.' },
      { texto: 'Haz que sobreviva exactamente la mitad de todas las rutas.',
        logrado: val => 2 * rutasLab(val) === rutas(LM, LN)[LM][LN],
        bien: 'La mitad justa. ¿Hay otra pareja de cierres que también la dé?' },
      { texto: 'Guarda dos casos con cierres en sitios distintos y las mismas rutas.',
        logrado: (val, guardados) => guardados.some(a => guardados.some(b => !mismosCierres(a, b) && rutasLab(a) === rutasLab(b))),
        bien: 'Mismo total por caminos distintos: el número no dice dónde está el cierre.' },
    ],
  };
  // Mesa 3 (antes; «La caja que se estira» salió el 17 dic para dar lugar al taller de los cubos): armar la pila casilla por casilla; las vistas se calculan solas. Casos raros: una casilla vacía que no
  // cambia ninguna vista, o una torre escondida detrás de otra más alta.
  const CASILLAS = [0, 1, 2].flatMap(i => [0, 1, 2].map(c => [i, c]));
  const pilaDe = val => [0, 1, 2].map(i => [0, 1, 2].map(c => val[`h${i}${c}`]));
  const datosPila = val => { const M = pilaDe(val), v = vistaDe(M); return planta(M, v.fr, v.la); };
  const mesaPila = {
    id: 'arma-la-pila', titulo: 'Arma la pila', pieza: 'rm-tablero',
    consigna: 'Sube o baja cada casilla de la planta. Abajo y a la derecha salen solas las vistas de frente y de lado.',
    controles: CASILLAS.map(([i, c]) => ({ id: `h${i}${c}`, etiqueta: `${['Fondo', 'Medio', 'Adelante'][i]} ${c + 1}`, min: 0, max: 3, paso: 1, inicio: PILAS[0][i][c], decimales: 0, color: 'c-o' })),
    dibujo: val => ({ datos: datosPila(val), estado: {} }),
    lectura: val => { const M = pilaDe(val), v = vistaDe(M); return [`${plural(suma(M), 'cubito', 'cubitos')} · frente\u00a0${v.fr.join('\u00a0')} · lado desde adelante\u00a0${v.la.slice().reverse().join('\u00a0')}`]; },
    // Cada casilla tiene su manija a la derecha del número: arriba es 3 cubitos; abajo, ninguno.
    arrastres: CASILLAS.map(([i, c]) => ({ id: `casilla-${i}-${c}`, etiqueta: `altura de ${['fondo', 'medio', 'adelante'][i]} ${c + 1}`, color: 'c-o',
      donde: val => { const g = TAB().geometria(datosPila(val)), p = g.centro(i, c); return { x: p.x + 15, y: p.y + 13 - 26 * val[`h${i}${c}`] / 3 }; },
      mover: (pt, val) => { const g = TAB().geometria(datosPila(val)), p = g.centro(i, c); return { [`h${i}${c}`]: (p.y + 13 - pt.y) * 3 / 26 }; } })),
    // Retos: las vistas las calcula vistaDe, la misma función que pone los números de abajo y de la derecha.
    invitaciones: [
      { texto: 'Haz que de frente se vea una escalera: 1, 2, 3.',
        logrado: val => vistaDe(pilaDe(val)).fr.join() === '1,2,3',
        bien: 'La escalera de frente no dice cómo está el fondo. Mira el lado.' },
      { texto: 'Quita cubitos sin que cambie ninguna de las dos vistas del inicio.',
        logrado: val => { const v = vistaDe(pilaDe(val)), v0 = vistaDe(PILAS[0]);
          return v.fr.join() === v0.fr.join() && v.la.join() === v0.la.join() && suma(pilaDe(val)) < suma(PILAS[0]); },
        bien: 'Esos cubitos estaban escondidos: ninguna vista los veía. ¿Cuántos más puedes quitar?' },
      { texto: 'Consigue 3, 3, 3 de frente y de lado con 12 cubitos o menos.',
        logrado: val => { const v = vistaDe(pilaDe(val)); return v.fr.join() === '3,3,3' && v.la.join() === '3,3,3' && suma(pilaDe(val)) <= 12; },
        bien: 'Pocas torres altas llenan las dos vistas. ¿Cuál es el mínimo de verdad?' },
      { texto: 'Guarda dos pilas distintas con las mismas vistas de frente y de lado.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => {
          const a = pilaDe(x), b = pilaDe(y), va = vistaDe(a), vb = vistaDe(b);
          return a.flat().join() !== b.flat().join() && va.fr.join() === vb.fr.join() && va.la.join() === vb.la.join();
        })),
        bien: 'Dos sólidos distintos, las mismas vistas: dos vistas no siempre bastan.' },
    ],
  };

  // ---------- Laboratorio 3D (15 nov: exploración libre, sin predicciones) ----------
  // Mesa 3D 1: la pila que gira, con sus vistas de frente y de lado en las paredes. Seis pilas con las mismas vistas
  // (frente 2, 3, 1; lado 3, 2, 1): las cuatro de la idea, la más llena (cada casilla en el menor de sus dos límites) y
  // una de tres torres. Los cubitos los arma el motor de plantillas/cubitos-pintados desde las alturas; las vistas, la
  // misma vistaDe que pone los números de la idea 3 (regla 1).
  const PILAS3D = [PILAS[0], PILAS[1], MINIMA, PILAS[2], LA.map(h => FR.map(g => Math.min(h, g))), PILAS[3]];
  const pila3d = val => PILAS3D['ABCDEF'.indexOf(val.p)];
  // En la idea, la fila 0 es la del fondo; en los motores 3D, y = 0 es la del frente.
  const alturas3d = M => M.slice().reverse();
  function datosPila3d(val) {
    const M = pila3d(val), v = vistaDe(M), celdas = MC.solido({ alturas: alturas3d(M) });
    const filas = v.la.slice().reverse();                       // la vista de lado, del frente (y = 0) al fondo
    const colum = (alts) => alts.flatMap((h, i) => Array.from({ length: h }, (_, z) => [i, z]));
    return {
      celdas: celdas.map(p => ({ p })), piso: [3, 3],
      sombras: val.som === 1 ? { frente: colum(v.fr), lado: colum(filas) } : undefined,
      alt: `Pila de ${plural(celdas.length, 'cubito', 'cubitos')} sobre una base de 3 × 3. Vista de frente: ${v.fr.join(', ')}; vista de lado, de adelante al fondo: ${v.la.slice().reverse().join(', ')}.`,
    };
  }
  const cubitosPila = val => MC.solido({ alturas: alturas3d(pila3d(val)) }).length;
  const MENOS = Math.min(...'ABCDEF'.split('').map(p => cubitosPila({ p })));
  const MAS = Math.max(...'ABCDEF'.split('').map(p => cubitosPila({ p })));
  const mesaPila3d = {
    id: 'pila-que-gira', titulo: 'La pila que gira', pieza: 'rm-cubitos-3d',
    consigna: 'Gira la pila con el dedo y mira detrás de las torres. Las seis pilas dejan las mismas vistas en las paredes.',
    controles: [
      { id: 'p', etiqueta: 'Pila', opciones: 'ABCDEF'.split('').map(x => ({ valor: x, texto: x })) },
      { id: 'som', etiqueta: 'Vistas en las paredes', opciones: [{ valor: 1, texto: 'A la vista' }, { valor: 0, texto: 'Ocultas' }] },
    ],
    dibujo: val => ({ datos: datosPila3d(val), estado: {} }),
    lectura: val => { const v = vistaDe(pila3d(val)); return [`${plural(cubitosPila(val), 'cubito', 'cubitos')} · frente\u00a0${v.fr.join('\u00a0')} · lado desde adelante\u00a0${v.la.slice().reverse().join('\u00a0')}`]; },
    // Retos: los cubitos los cuenta el mismo motor que los dibuja; las vistas, vistaDe.
    invitaciones: [
      { texto: 'Busca la pila con menos cubitos que deja estas mismas vistas.',
        logrado: val => cubitosPila(val) === MENOS,
        bien: 'Tres torres bastan: cada una llena una columna y una fila a la vez.',
        pista: 'Mira el número de cubitos de cada pila en la lectura.' },
      { texto: 'Ahora la pila con más cubitos y las mismas vistas.',
        logrado: val => cubitosPila(val) === MAS,
        bien: `Son ${MAS} cubitos: no cabe ni uno más sin que cambie alguna vista.`,
        pista: 'Busca la pila sin huecos escondidos detrás de las torres.' },
      { texto: 'Elige una pila con una casilla vacía en el piso.',
        logrado: val => pila3d(val).flat().includes(0),
        bien: 'Desde arriba se nota el hueco; de frente y de lado, no.',
        pista: 'Gira la pila hasta mirarla desde arriba.' },
      { texto: 'Guarda dos pilas con distinto número de cubitos.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => cubitosPila(x) !== cubitosPila(y))),
        bien: 'Mismas vistas, otro sólido: dos vistas no siempre bastan.',
        pista: 'Guarda una pila, cambia de letra y guarda otra.' },
    ],
  };
  // Mesa 3D 2: la caja que gira, con una ruta mínima por las aristas. Las rutas se arman paso a paso (x a la derecha,
  // y al fondo, z hacia arriba), todas las permutaciones del multiconjunto de pasos, en orden alfabético.
  function rutasDe(a, b, c) {
    const out = [], cuenta = { x: a, y: c, z: b };
    const armar = pre => {
      if (pre.length === a + b + c) { out.push(pre); return; }
      for (const d of 'xyz') if (cuenta[d] > 0) { cuenta[d]--; armar(pre + d); cuenta[d]++; }
    };
    armar('');
    return out;
  }
  const rutasLista = val => rutasDe(val.a, val.b, val.c);
  // Con 12 rutas o menos, el control las recorre todas (y vuelve a empezar); con más, salta repartido por toda la lista.
  const indiceRuta = val => { const N = rutasLista(val).length; return N <= 12 ? (val.k - 1) % N : Math.floor((val.k - 1) * N / 12); };
  const rutaDe = val => rutasLista(val)[indiceRuta(val)];
  const nRuta = val => indiceRuta(val) + 1;
  const fact3 = (a, b, c) => { const F = n => (n <= 1 ? 1 : n * F(n - 1)); return F(a + b + c) / (F(a) * F(b) * F(c)); };
  // La lista y la fórmula de la regla tienen que decir lo mismo en toda la mesa (si no, la mesa no se arma).
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 3; b++) for (let c = 1; c <= 2; c++) {
    if (rutasDe(a, b, c).length !== fact3(a, b, c)) throw new Error(`rutas de ${a} × ${b} × ${c}: la lista no da la fórmula`);
  }
  function datosCaja3d(val) {
    const r = rutaDe(val), pts = [[0, 0, 0]];
    for (const d of r) { const q = pts[pts.length - 1].slice(); q['xyz'.indexOf(d)]++; pts.push(q); }
    const B = [val.a, val.c, val.b];
    return {
      malla: B, ruta: pts,
      marcas: [{ p: [-0.18, -0.18, -0.18], texto: 'A', color: 'c-i' }, { p: B.map(x => x + 0.18), texto: 'B', color: 'c-o' }],
      alt: `Caja de ${val.a} × ${val.b} × ${val.c} cubitos en alambre, con una ruta mínima de A a B: ${r.length} pasos (${val.a} a la derecha, ${val.b} hacia arriba y ${val.c} al fondo).`,
    };
  }
  const NOMBRE_PASO = { x: 'derecha', y: 'fondo', z: 'arriba' };
  const mesaCaja3d = {
    id: 'caja-que-gira', titulo: 'La caja que gira', pieza: 'rm-cubitos-3d',
    consigna: 'Gira la caja con el dedo y sigue la ruta de A a B. Cambia la ruta y las medidas de la caja.',
    // Medidas hasta 4 × 3 × 2 (22 dic 2026): las mismas de «La caja que se estira», la mesa plana que salió; así los
    // casos guardados allá se mudan aquí sin recortarse (nucleo/avance.js, mesaCajaRutasRM).
    controles: [
      { id: 'a', etiqueta: 'Ancho', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'Alto', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'c', etiqueta: 'Fondo', color: 'c-o', min: 1, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'k', etiqueta: 'Ruta', color: 'c-o', min: 1, max: 12, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: val => ({ datos: datosCaja3d(val), estado: {} }),
    lectura: val => [`Ruta ${nRuta(val)} de ${rutasLista(val).length}: ${rutaDe(val).split('').map(d => NOMBRE_PASO[d]).join(', ')}`].map(t => (Kit.palabras(t) <= 12 ? t : `Ruta ${nRuta(val)} de ${plural(rutasLista(val).length, 'ruta mínima', 'rutas mínimas')}`)),
    // Retos: las rutas se cuentan en la misma lista que se dibuja (rutasDe), no con la fórmula.
    invitaciones: [
      { texto: 'En el cubo, busca la ruta: primero al fondo, luego arriba, al final a la derecha.',
        logrado: val => val.a === 1 && val.b === 1 && val.c === 1 && rutaDe(val) === 'yzx',
        bien: 'Tres pasos distintos se pueden ordenar de 6 maneras: esta es una.',
        pista: 'Caja 1 × 1 × 1: cambia la ruta hasta leer «fondo, arriba, derecha».' },
      // Auditoría (23 dic): antes pedía 30 rutas y nombraba la caja de 2, 2 y 1, que es la Predice de la idea 3 (2 × 1 × 2);
      // y usaba el factorial, que el curso ya no presenta. Ahora pide 60: solo las medidas 3, 2 y 1, en cualquier orden.
      { texto: 'Arma una caja con exactamente 60 rutas mínimas.',
        logrado: val => rutasLista(val).length === 60,
        bien: 'Sesenta rutas. Cambia el orden de las medidas: ¿sigue habiendo 60?',
        pista: 'Prueba con tres medidas distintas.' },
      { texto: 'Busca una ruta que suba hasta arriba antes de dar otro paso.',
        logrado: val => val.b >= 2 && rutaDe(val).startsWith('z'.repeat(val.b)),
        bien: 'Toda la subida primero: después solo queda moverse por el techo.',
        pista: 'Con alto 2, ancho 1 y fondo 1, busca la ruta que empieza con dos «arriba».' },
      { texto: 'Guarda dos rutas distintas de la misma caja.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => x.a === y.a && x.b === y.b && x.c === y.c && rutaDe(x) !== rutaDe(y))),
        bien: 'Los mismos pasos en otro orden: cada orden es una ruta distinta.',
        pista: 'Guarda una, mueve solo «Ruta» y guarda otra.' },
    ],
  };

  // ---------- Mesa 5 (17 dic 2026): «El taller de los cubos» ----------
  // Cinco casos sobre una mesa de trabajo, todos con las cuentas de nucleo/espacial3d.js (regla 1): un desarrollo que se
  // pliega y deja ver qué caras quedan opuestas, un dado que rueda y deja en cada casilla el número de arriba, un cubo
  // pintado que se separa en cubitos, un cubo que suelta la capa que se ve y una caja de acrílico que abre su tapa para
  // que el camino de la hormiga quede recto. El control t avanza solo (pliega, rueda, separa, levanta, abre).
  // Colores (regla 4): lo elegido y lo que se ve, naranja (c-o); su pareja, lo oculto y la partida, turquesa (c-i); lo
  // que choca, carmín (c-h).
  const CASOS_T = [['plegar', 'Plegar'], ['dado', 'Dado'], ['pintado', 'Pintado'], ['esquina', 'Esquina'], ['hormiga', 'Hormiga']];
  const suave = t => { const x = Math.max(0, Math.min(1, (t - 0.08) / 0.84)); return x * x * (3 - 2 * x); };
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t });
  const CARAS_TXT = k => (k === 1 ? 'cara' : 'caras');
  // Plegar
  const plegado = v => ES.plegar(ES.DESARROLLOS[v.n - 1].cuadros);
  const chocan = r => r.normales.map((x, i) => r.normales.findIndex((y, j) => j !== i && y.join() === x.join()) >= 0);
  function datosPlegar(v) {
    const D = ES.DESARROLLOS[v.n - 1], r = ES.plegar(D.cuadros), fr = suave(v.t), q = r.pose(fr), elegida = v.k - 1;
    const ch = chocan(r), op = r.cierra ? r.opuesta[elegida] : -1;
    const tono = i => (ch[i] ? 'h' : i === elegida ? 'o' : i === op ? 'i' : 'papel');
    const marcas = q.map((p, i) => {
      const c = [0, 1, 2].map(j => (p[0][j] + p[2][j]) / 2), u = p[1].map((x, j) => x - p[0][j]), w = p[3].map((x, j) => x - p[0][j]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];   // hacia arriba en el plano
      const s = 0.16 * (1 - 2 * fr);
      return { p: c.map((x, j) => x + n[j] * s), texto: ES.LETRAS[i], color: ch[i] ? 'c-h' : i === elegida ? 'c-o' : i === op ? 'c-i' : undefined };
    });
    const cols = Math.max(...D.cuadros.map(x => x[0])) + 1, filas = Math.max(...D.cuadros.map(x => x[1])) + 1;
    return { marco: { mn: [0, 0, 0], mx: [cols, filas, 1.6] }, caras: q.map((p, i) => ({ p, tono: tono(i) })), marcas, vista: { giro: -20, inclinacion: 40 },
      alt: `Desarrollo de seis cuadros (${D.nombre}) plegado al ${Math.round(fr * 100)} %. ${r.cierra ? `Caras opuestas: ${parejas(r)}.` : 'No arma un cubo: dos caras chocan.'}` };
  }
  const parejas = r => r.opuesta.map((j, i) => (i < j ? `${ES.LETRAS[i]} y ${ES.LETRAS[j]}` : '')).filter(Boolean).join(', ');
  function lecturaPlegar(v) {
    const r = plegado(v), e = v.k - 1;
    if (!r.cierra) { const ch = chocan(r).map((x, i) => (x ? ES.LETRAS[i] : '')).filter(Boolean); return [`Desarrollo ${v.n}: `, dH(`${ch.join(' y ')} chocan`), ', no arma un cubo']; }
    const otras = r.opuesta.map((j, i) => (i < j && i !== e && j !== e ? `${ES.LETRAS[i]}–${ES.LETRAS[j]}` : '')).filter(Boolean).join(', ');
    return [`Desarrollo ${v.n}: `, dO(ES.LETRAS[e]), ' queda frente a ', dI(ES.LETRAS[r.opuesta[e]]), `; también ${otras}`];
  }
  // Dado
  const pasosDado = v => ES.CAMINOS[v.k - 1].pasos.slice(0, v.n);
  function datosDado(v) {
    const pasos = pasosDado(v), s = v.n * Math.min(1, v.t / 0.9), r = ES.rodar(pasos, s), cas = ES.casillas(pasos), hechos = Math.floor(s + 1e-9);
    const xs = cas.map(c => c[0]), ys = cas.map(c => c[1]);
    return {
      marco: { mn: [Math.min(...xs), Math.min(...ys), 0], mx: [Math.max(...xs) + 1, Math.max(...ys) + 1, 1.4] },
      dado: { centro: r.centro, matriz: r.matriz, puntos: ES.DADO0 },
      baldosas: cas.map((c, i) => ({ p: c, tono: i === 0 ? 'i2' : 'o2', ver: i <= hechos })),
      marcas: cas.map((c, i) => ({ p: [c[0] + 0.5, c[1] + 0.02, 0.05], texto: String(ES.rodar(pasos, i).arriba), color: i === 0 ? 'c-i' : 'c-o', ver: i <= hechos })),
      vista: { giro: -24, inclinacion: 38 },
      alt: `Un dado común rueda ${plural(v.n, 'vuelco', 'vuelcos')} (camino ${ES.CAMINOS[v.k - 1].nombre}). En cada casilla queda escrito el número de arriba; al final, ${ES.rodar(pasos, v.n).arriba}.`,
    };
  }
  const finalDado = v => ES.rodar(pasosDado(v), v.n);
  // Pintado
  const LUGAR = { 3: 'en las esquinas', 2: 'en las aristas', 1: 'en las caras' };
  function datosPintado(v) {
    const P = ES.pintado(v.n), sep = 0.9 * suave(v.t), n = v.n, m = (n - 1) / 2;
    const centro = p => [p[0] + 0.5 + (p[0] - m) * sep, p[1] + 0.5 + (p[1] - m) * sep, p[2] + 0.5 + p[2] * sep];
    const cubitos = P.celdas.map(c => ({ c: centro(c.p), caras: c.pintadas.map(x => (x ? 'o' : c.k === 0 ? 'i2' : 'papel')), tenue: n > 1 && c.k !== 0 && c.k !== v.k }));
    // El cubito que lleva el rótulo: de los de su clase, el de más arriba y más al frente (el primero de la lista quedaba
    // abajo, y su rótulo caía dentro del cubo, encima del de «0 caras»).
    const deClase = P.celdas.filter(c => c.k === (n === 1 ? 6 : v.k)).sort((p, q) => q.p[2] - p.p[2] || p.p[1] - q.p[1] || q.p[0] - p.p[0]);
    const rep = deClase[0], dentro = P.celdas.find(c => c.k === 0);
    const marcas = [];
    // Si la clase elegida no tiene cubitos (lado 2: ninguno con 1 cara), el rótulo va arriba del cubo y dice 0.
    if (rep) marcas.push({ p: centro(rep.p).map((x, i) => x + (i === 2 ? 0.62 : 0)), texto: `${rep.k} ${CARAS_TXT(rep.k)}: ${P.porClase[rep.k]}`, color: 'c-o' });
    else marcas.push({ p: [n / 2, n / 2, n + (n - 1) * sep + 0.4], texto: `${v.k} ${CARAS_TXT(v.k)}: 0`, color: 'c-o' });
    if (dentro) marcas.push({ p: centro(dentro.p), texto: `0 caras: ${P.porClase[0]}`, color: 'c-i' });
    const lo = 0.5 - (n - 1) * 0.45 - 0.5, hi = n + (n - 1) * 0.45;
    return { marco: { mn: [lo, lo, 0], mx: [hi, hi, n + (n - 1) * 0.9] }, cubitos, marcas, vista: { giro: -30, inclinacion: 26 },
      alt: `Cubo de lado ${n} pintado por fuera y cortado en ${n ** 3} cubitos: ${[3, 2, 1, 0].map(k => `${P.porClase[k]} con ${k} ${CARAS_TXT(k)} pintadas`).join(', ')}.` };
  }
  function lecturaPintado(v) {
    const P = ES.pintado(v.n);
    if (v.n === 1) return ['1³ = 1: el único cubito tiene ', dO('6 caras pintadas')];
    return [`${v.n}³ = ${v.n ** 3}: `, dO(`${P.porClase[v.k]} con ${v.k} ${v.k === 1 ? 'cara pintada' : 'caras pintadas'}`), `, ${LUGAR[v.k]}`];
  }
  // Esquina
  const DESDE = { 1: 'De frente', 2: 'De frente y de lado', 3: 'Desde la esquina' };
  function datosEsquina(v) {
    const E3 = ES.esquina(v.n, v.k), n = v.n, L = 1.25 * suave(v.t);
    const dir = p => { const d = [0, 0, 0], l = [p[1] === 0, p[0] === n - 1, p[2] === n - 1]; if (l[0]) d[1] -= 1; if (v.k >= 2 && l[1]) d[0] += 1; if (v.k >= 3 && l[2]) d[2] += 1; const s = Math.hypot(...d) || 1; return d.map(x => x / s); };
    const centro = c => { const d = c.visto ? dir(c.p) : [0, 0, 0]; return c.p.map((x, i) => x + 0.5 + d[i] * L); };
    const cubitos = E3.celdas.map(c => ({ c: centro(c), tono: c.visto ? 'o' : 'i' }));
    // Rótulos separados: «se ven» delante y abajo de la capa que se levanta; «ocultos», encima de lo que queda.
    const vis = E3.celdas.filter(c => c.visto), oc = E3.celdas.filter(c => !c.visto);
    const medio = cs => [0, 1].map(i => cs.reduce((s, c) => s + c.p[i] + 0.5, 0) / cs.length);
    const mv = medio(vis), frente = Math.min(...vis.map(c => centro(c)[1]));
    const marcas = [{ p: [mv[0], frente - 0.6, 0.3], texto: `se ven ${E3.vistos}`, color: 'c-o' }];
    if (oc.length) { const mo = medio(oc); marcas.push({ p: [mo[0], mo[1], Math.max(...oc.map(c => c.p[2])) + 1.35], texto: `ocultos ${E3.ocultos}`, color: 'c-i' }); }
    return { marco: { mn: [0, -1.3, 0], mx: [n + 1.3, n, n + 1.3] }, cubitos, marcas, vista: { giro: -30, inclinacion: 26 },
      alt: `Cubo de lado ${n} hecho de ${n ** 3} cubitos. ${DESDE[v.k]} se ven ${E3.vistos}; quedan ocultos ${E3.ocultos}.` };
  }
  function lecturaEsquina(v) {
    const E3 = ES.esquina(v.n, v.k);
    return [`${DESDE[v.k]} se ven `, dO(String(E3.vistos)), ` de ${v.n ** 3}; ocultos `, dI(v.k === 3 && v.n > 1 ? `${v.n - 1}³ = ${E3.ocultos}` : String(E3.ocultos))];
  }
  // Hormiga
  const cajaH = v => [v.n, 1, 2];
  function datosHormiga(v) {
    const H = ES.hormiga(cajaH(v), v.k), fr = suave(v.t), P = H.pose(fr), [a, b, c] = H.dims;
    const CARAS = { frente: [[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c]], atras: [[0, b, 0], [a, b, 0], [a, b, c], [0, b, c]],
      izquierda: [[0, 0, 0], [0, b, 0], [0, b, c], [0, 0, c]], derecha: [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]], techo: [[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]] };
    const tapa = H.caras[1].map(p => p.join()).sort().join(';');
    const fijas = Object.values(CARAS).filter(q => q.map(p => p.join()).sort().join(';') !== tapa);
    const caras = fijas.map(p => ({ p, tono: 'papel' })).concat([{ p: P.cara2, tono: 'o2' }]);
    // La hormiga avanza por el camino con el mismo t: primera cara, cruce y la tapa que se abre.
    const l1 = Math.hypot(...H.cruce), l2 = Math.hypot(...P.B.map((x, i) => x - P.cruce[i])), s = v.t * (l1 + l2);
    const hor = s <= l1 ? H.cruce.map(x => x * s / l1) : P.cruce.map((x, i) => x + (P.B[i] - x) * (s - l1) / l2);
    const abierta = Math.max(...H.pose(1).cara2.flat().map(Math.abs)), lim = H.pose(1).cara2;
    return {
      marco: { mn: [0, 0, 0].map((x, i) => Math.min(x, ...lim.map(p => p[i]))), mx: [a, b, c].map((x, i) => Math.max(x, ...lim.map(p => p[i]), abierta * 0)) },
      caras, vidrio: true,
      tramos: [{ de: H.A, a: H.cruce, color: 'c-o' }, { de: P.cruce, a: P.B, color: 'c-o' }],
      marcas: [{ p: [-0.2, -0.2, 0.15], texto: 'A', color: 'c-i' }, { p: P.B.map(x => x + 0.18), texto: 'B', color: 'c-o' },
        { p: P.B.map((x, i) => (x + P.cruce[i]) / 2 + (i === 2 ? 0.25 : 0)), texto: `√${H.largo2}`, color: 'c-o' }],
      hormiga: hor, vista: { giro: -34, inclinacion: 24 },
      alt: `Caja de ${a} × ${b} × ${c}. La hormiga va de A a B por la ruta ${v.k}, que mide √${H.largo2}; abierta la tapa, el camino es una recta.`,
    };
  }
  function lecturaHormiga(v) {
    const H = ES.hormiga(cajaH(v), v.k), m = Math.min(...H.rutas);
    return [`Ruta ${v.k}: `, dO(`√${H.largo2} ≈ ${f(H.largo)}`), H.mejor.includes(v.k) ? ', la más corta' : `; la más corta mide √${m}`];
  }
  const DATOS_T = { plegar: datosPlegar, dado: datosDado, pintado: datosPintado, esquina: datosEsquina, hormiga: datosHormiga };
  const LECTURA_T = {
    plegar: lecturaPlegar, pintado: lecturaPintado, esquina: lecturaEsquina, hormiga: lecturaHormiga,
    dado: v => [`Tras ${plural(v.n, 'vuelco', 'vuelcos')}, arriba queda el `, dO(String(finalDado(v).arriba)), `; abajo, el ${finalDado(v).abajo}`],
  };
  const mejorH = v => ES.hormiga(cajaH(v), v.k).mejor.includes(v.k);
  const mesaTaller3d = {
    id: 'taller-de-cubos', titulo: 'El taller de los cubos', pieza: 'rm-taller-3d',
    consigna: 'Elige un caso y gira la mesa. «Número» cambia el desarrollo, los vuelcos o el tamaño; «Elige», la cara, el camino o la ruta.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: CASOS_T.map(([valor, texto]) => ({ valor, texto })) },
      { id: 'n', etiqueta: 'Número', color: 'c-o', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 },
      { id: 'k', etiqueta: 'Elige', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.22, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: DATOS_T[v.caso](v), estado: {} }),
    lectura: v => LECTURA_T[v.caso](v),
    // Retos: todo lo comprueba el mismo motor que dibuja (nucleo/espacial3d.js).
    invitaciones: [
      { texto: 'Busca el desarrollo de seis cuadros que no arma un cubo.',
        logrado: v => v.caso === 'plegar' && !plegado(v).cierra,
        bien: 'Dos cuadros quieren ser la misma tapa: no todo grupo de seis cuadros se cierra.',
        pista: 'Caso Plegar: recorre los números y mira qué caras se ponen rojas.' },
      { texto: 'Haz que el dado vuelva a su casilla de partida con otra cara arriba.',
        logrado: v => v.caso === 'dado' && finalDado(v).casilla.join() === '0,0' && v.n > 0 && finalDado(v).arriba !== ES.DADO0.arriba,
        bien: 'Volvió al mismo lugar, pero girado: cada vuelco se acumula aunque el camino se cierre.',
        pista: 'Caso Dado, camino 3 (la vuelta), con 4 vuelcos.' },
      { texto: 'Corta un cubo que tenga 24 cubitos con 2 caras pintadas y míralos.',
        logrado: v => v.caso === 'pintado' && v.k === 2 && ES.pintado(v.n).porClase[2] === 24,
        bien: 'Cada una de las 12 aristas deja n − 2 cubitos con 2 caras: 12 · 2 = 24.',
        pista: 'Caso Pintado, Elige en 2, y sube el número hasta que la lectura diga 24.' },
      { texto: 'Desde la esquina, haz que se vean más de 50 cubitos.',
        logrado: v => v.caso === 'esquina' && v.k === 3 && ES.esquina(v.n, 3).vistos > 50,
        bien: 'Los ocultos forman otro cubo, de un cubito menos por lado: n³ − (n − 1)³.',
        pista: 'Caso Esquina, Elige en 3, y sube el número.' },
      { texto: 'Guarda dos cajas de la hormiga donde la ruta más corta sea distinta.',
        logrado: (v, guardados) => guardados.some(x => x.caso === 'hormiga' && mejorH(x) && guardados.some(y => y.caso === 'hormiga' && mejorH(y) && y.k !== x.k)),
        bien: 'Gana la ruta que deja sola la medida más larga de la caja.',
        pista: 'Caso Hormiga: con número 1 gana una ruta; con número 3, otra. Guarda cada una.' },
    ],
  };

  // Las palabras que la unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción ni de ninguna misión.
  const GLOSARIO = [
    // Idea 1
    { termino: 'ruta mínima', formas: ['ruta mínima', 'rutas mínimas'],
      def: 'Camino entre dos puntos sin pasos de más: cada paso acerca a la llegada y ninguno retrocede.',
      simple: 'Un camino sin pasos de más ni vueltas atrás.', ver: ['principio de adición'],
      ejemplos: ['En un barrio, una ruta mínima solo avanza al este o al norte.', 'Todas las rutas mínimas entre dos esquinas caminan las mismas cuadras.', 'Dar la vuelta a una manzana no es parte de una ruta mínima.'] },
    { termino: 'principio de adición',
      def: 'Si algo pasa de un modo o de otro, sin casos en común, el total es la suma de ambos.',
      simple: 'Lo que llega por dos lados distintos se suma.', ver: ['ruta mínima'],
      ejemplos: ['Si a una esquina llegan 3 rutas por la izquierda y 2 por abajo, le llegan 5.', 'Hay 4 buses y 3 combis a la plaza: hay 7 maneras de ir.', 'Si un caso está en las dos listas, no se suma dos veces.'] },
    { termino: 'esquina cerrada', formas: ['esquina cerrada', 'esquinas cerradas', 'esquina en obras'],
      def: 'Esquina por la que no se puede pasar. En el conteo de rutas vale 0.',
      simple: 'Una esquina por donde no se pasa.', ver: ['ruta mínima'],
      ejemplos: ['Una esquina en obras es una esquina cerrada.', 'Una esquina cerrada no deja pasar ninguna ruta.', 'Si la salida está cerrada, no hay ninguna ruta.'] },
    // Idea 2
    { termino: 'punto obligado', formas: ['punto obligado', 'puntos obligados', 'esquina obligada'],
      def: 'Lugar por el que toda ruta debe pasar. Parte el viaje en tramos que se cuentan por separado.',
      simple: 'Un lugar por donde toda ruta tiene que pasar.', ver: ['principio de multiplicación'],
      ejemplos: ['Si hay que comprar pan en la bodega, la bodega es un punto obligado.', 'Un puente único sobre el río es un punto obligado.', 'Con dos puntos obligados, el viaje tiene tres tramos.'] },
    { termino: 'principio de multiplicación',
      def: 'Si cada manera de un paso se combina con todas las del paso siguiente, el total es el producto.',
      simple: 'Elecciones seguidas se multiplican.', ver: ['principio de adición', 'punto obligado'],
      ejemplos: ['Con 3 polos y 2 pantalones se arman 3 · 2 = 6 trajes.', 'Con 5 menús y 2 refrescos hay 10 combinaciones.', 'Si un paso tiene una sola manera, no cambia el total.'] },
    // Idea 3
    { termino: 'arista', formas: ['arista', 'aristas'],
      def: 'Segmento del borde de un cuerpo donde se juntan dos de sus caras.',
      simple: 'Un borde recto donde se juntan dos caras.', ver: ['vecino anterior'],
      ejemplos: ['Un cubo tiene 12 aristas: 4 arriba, 4 abajo y 4 de pie.', 'Cada alambre de una caja de alambre es una arista.', 'Una arista une dos vértices.'] },
    { termino: 'vecino anterior', formas: ['vecino anterior', 'vecinos anteriores', 'tres vecinos'],
      def: 'Vértice desde el que se llega a otro con un paso hacia la llegada: izquierda, adelante o abajo.',
      simple: 'El vértice de donde se viene con un paso.', ver: ['arista'],
      ejemplos: ['En una caja, un vértice tiene hasta tres vecinos anteriores.', 'La salida A no tiene vecinos anteriores.', 'Un vértice del borde de abajo no tiene vecino de abajo.'] },
    // Idea 4
    { termino: 'arreglo de letras', formas: ['arreglo de letras', 'arreglos de letras', 'cartel'],
      def: 'Figura donde una palabra se repite en filas de letras unidas por líneas, para leerla bajando.',
      simple: 'Letras en filas unidas por líneas para leer una palabra.', ver: ['palíndromo'],
      ejemplos: ['En un arreglo en triángulo, la primera letra va sola arriba.', 'Cada fila de un arreglo repite una letra de la palabra.', 'En un arreglo se lee bajando por las líneas.'] },
    { termino: 'palíndromo', formas: ['palíndromo', 'palíndromos'],
      def: 'Palabra o frase que se lee igual de izquierda a derecha que de derecha a izquierda.',
      simple: 'Una palabra que se lee igual al revés.',
      ejemplos: ['OSO es un palíndromo.', 'ANA se lee igual de atrás para adelante.', 'CASA no es un palíndromo: al revés dice ASAC.'] },
    // Idea 5
    { termino: 'sólido',
      def: 'Cuerpo con largo, ancho y alto, que ocupa lugar en el espacio, como un cubo o una pila de cajas.',
      simple: 'Un cuerpo con largo, ancho y alto.', ver: ['vista'],
      ejemplos: ['Una caja de zapatos es un sólido.', 'Una pila de cajas también es un sólido.', 'Un dibujo en una hoja no es un sólido: no tiene alto.'] },
    { termino: 'vista', formas: ['vista de frente', 'vista de lado', 'vista', 'vistas'],
      def: 'Dibujo plano de lo que se ve de un cuerpo mirado de frente, de costado o desde arriba.',
      simple: 'Lo que se ve de un cuerpo desde un lado.', ver: ['vista de planta', 'sólido'],
      ejemplos: ['Desde el frente, una torre alta tapa a las bajas que tiene detrás.', 'La vista de frente de una sola caja es un cuadrado.', 'Dos pilas distintas pueden tener la misma vista de frente.'] },
    { termino: 'vista de planta', formas: ['vista de planta', 'planta'],
      def: 'Lo que se ve de un cuerpo mirado desde arriba: dice qué casillas del piso están ocupadas.',
      simple: 'Lo que se ve desde arriba.', ver: ['vista'],
      ejemplos: ['En la planta de una pila se escribe cuántas cajas tiene cada casilla.', 'La planta de un cubo es un cuadrado.', 'Una casilla vacía en la planta lleva un 0.'] },
    // Idea 6
    { termino: 'desarrollo', formas: ['desarrollo', 'desarrollos'],
      def: 'Figura plana de cuadros unidos por sus lados que, doblada por esas uniones, arma un cuerpo como el cubo.',
      simple: 'Un cuerpo desarmado y extendido en el plano.', ver: ['plegar'],
      ejemplos: ['Una caja de cartón desarmada es un desarrollo.', 'Un desarrollo del cubo tiene seis cuadros.', 'La cruz de seis cuadros es un desarrollo del cubo.'] },
    { termino: 'plegar', formas: ['plegar', 'pliega', 'plegado'],
      def: 'Doblar una figura plana por sus uniones hasta formar un cuerpo.',
      simple: 'Doblar por las uniones hasta armar el cuerpo.', ver: ['desarrollo'],
      ejemplos: ['Al plegar un desarrollo, cada cuadro se vuelve una cara.', 'Se pliega por el lado que comparten dos cuadros.', 'Un sobre se pliega por sus dobleces.'] },
    // Historia
    { termino: 'dodecaedro',
      def: 'Cuerpo de 12 caras iguales; cada cara es un pentágono regular.',
      simple: 'Un cuerpo de 12 caras de cinco lados.', ver: ['arista'],
      ejemplos: ['Un dodecaedro tiene 20 vértices.', 'Un dodecaedro tiene 30 aristas.', 'Algunos dados de juegos de mesa son dodecaedros.'] },
    { termino: 'ciclo hamiltoniano', formas: ['ciclo hamiltoniano', 'ciclos hamiltonianos'],
      def: 'Recorrido que pasa una sola vez por cada punto de una red y termina en el punto de partida.',
      simple: 'Pasar una vez por cada punto y volver al inicio.', ver: ['dodecaedro'],
      ejemplos: ['En un cuadrado, recorrer los cuatro vértices y volver es un ciclo hamiltoniano.', 'Un ciclo hamiltoniano no repite ningún punto.', 'Puede dejar líneas sin usar.'] },
  ];

  return {
    unidad: 'razonamiento-matematico.rutas-y-visualizacion-espacial',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-rutas.js', '/nucleo/kit/piezas/rm-tablero.js', '/plantillas/cubitos-pintados/motor.js', '/nucleo/kit/piezas/rm-cubitos-3d.js',
      '/nucleo/espacial3d.js', '/nucleo/kit/piezas/rm-taller-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-recreo.js', '/contenido/escenas/razonamiento-matematico/rutas-y-visualizacion-espacial.js'],
    // Las letras de la unidad (docs/teoria.md §5): una magnitud por letra, siempre con el mismo color.
    letras: {
      A: 'la salida de una ruta',
      B: 'la llegada de una ruta',
      P: 'el punto obligado, por donde toda ruta pasa',
      Q: 'el segundo punto obligado, o el segundo pueblo de en medio',
      m: 'las cuadras al este',
      n: 'las cuadras al norte',
      a: 'los caminos del primer tramo',
      b: 'los caminos del segundo tramo',
    },
    glosario: GLOSARIO,
    // Laboratorio: tres mesas 3D (el taller de los cubos con sus cinco casos, la pila que gira con sus vistas en las
    // paredes y la caja que gira con una ruta), dos cruces cerrados que se arrastran y la pila que se arma casilla por
    // casilla con sus vistas calculadas. Sin cambios de id ni de orden en la etapa 20.
    laboratorio: [mesaTaller3d, mesaPila3d, mesaCaja3d, mesaCierres, mesaPila],
    historia: {
      texto: 'En 1857, William Hamilton presentó el juego icosiano: recorrer las aristas de un dodecaedro visitando cada vértice una vez y volver al inicio: un ciclo hamiltoniano. Es otra pregunta que la de Euler, que pide pasar una vez por cada arista. Leer qué prohíbe repetir una consigna cambia el problema.',
      pregunta: '¿Qué no se puede repetir: puntos o caminos?',
      fuente: { titulo: 'W. W. Rouse Ball, Mathematical Recreations and Essays (1917), p. 189-190 · Internet Archive', url: 'https://archive.org/details/mathematicalrecr00ballrich' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'taller-de-cubos': ['vistas', 'desarrollos'],
      'pila-que-gira': ['vistas'],
      'caja-que-gira': ['rutas-en-el-espacio'],
      'dos-cierres': ['rutas-en-el-plano'],
      'arma-la-pila': ['vistas'],
    },
    ideas: [plano1, obligado, espacio, lectura, vistas, desarrollos],
    // Para la prueba de la unidad: los motores, comparados con las cuentas por fuerza bruta.
    _motor: { cuenta, cuenta3, cartel, triangulo, rombo, trapecio, maximoVistas, minimoVistas, vistaFrente, vistaLado, torresDecisivasSeVen, porQueOpuesta, parejaVista, net, HEXA, CUENTAS },
  };
});
