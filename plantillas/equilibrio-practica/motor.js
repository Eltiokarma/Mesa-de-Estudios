/*
 * Motor de la práctica «Equilibrio químico» (equilibrio-practica): los constructores de cada tipo de problema, con su
 * correcta, el valor de cada error y los pasos resueltos. Lo usan el generador (generador.js, que arma las alternativas) y
 * la teoría de la unidad (contenido/teoria/quimica/equilibrio-quimico.js: «Así se resuelve» y «Ahora tú»), así los dos
 * hacen las mismas cuentas (regla 1). Sin DOM: la química sale del motor de la escena (plantillas/equilibrio-quimico/
 * motor.js: leer, cociente, deltaN, kp, sentido, equilibrio, perturbar, vantHoff). Funciona en el navegador
 * (window.MotorEquilibrioPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4, sin repetir ni fuga), enunciado, pregunta, datos,
 *   solucion, pasos, respuesta, _datos }. banco 'ahoraTu' (el de la práctica y de «Ahora tú») o 'resuelve' (otras listas,
 *   para que «Así se resuelve» no repita un caso de «Ahora tú»).
 * camino(c0, t): las concentraciones de N₂O₄ y NO₂ de un tubo cerrado en el minuto t (el juego de la idea 1).
 *
 * Tipos por idea (TIPOS_POR_IDEA; NIVEL: 1 un paso, 2 dos pasos, 3 de examen):
 *   equilibrio-dinamico  meseta (1) · velocidad-inversa (2) · afirmacion (3)
 *   kc-kp                kc-directa (1) · heterogeneo (2) · despejar (2) · ecuacion-derivada (3)
 *   cociente-q           sentido (1) · tras-agregar (2) · q-moles (3)
 *   grado-reaccion       tabla-avance (1) · alfa-tabla (2) · kc-alfa (3)
 *   presiones-kp         kp-directa (1) · kp-de-kc (2) · parcial-total (3)
 *   le-chatelier         volumen (1) · temperatura (2) · varios-cambios (3)
 * Colores (los de la unidad, docs/etapa15/propuesta-quimica.md §8): concentración y presión naranja (o), tiempo y volumen
 * turquesa (i; nunca juntos), Kc y Kp violeta (f), temperatura carmín (h); Q, α, n y ΔH en tinta. Letras sin «_» ni «^»:
 * Kc y Kp se escriben seguidos, los exponentes en Unicode.
 * Errores: EQ1 a EQ14 (docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md) y los de
 * docs/investigacion/etapa15/quimica.equilibrio-quimico.md (DET, IGU, SOL, COK, CON, INR…, por verificar: van como
 * parciales); los QM- son hipótesis. Cada explicación empieza por lo que el alumno pensó bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../equilibrio-quimico/motor.js') : root.MotorEquilibrio);
  if (nodo) module.exports = api;
  else root.MotorEquilibrioPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MQ) {
  'use strict';
  const ID = 'equilibrio-practica', UNIDAD = 'quimica.equilibrio-quimico';
  const VARS = { o: { nombre: 'concentración', color: 'o' }, p: { nombre: 'presión', color: 'o' }, i: { nombre: 'tiempo', color: 'i' }, V: { nombre: 'volumen', color: 'i' },
    f: { nombre: 'constante de equilibrio', color: 'f' }, w: { nombre: 'velocidad', color: 'f' }, h: { nombre: 'temperatura', color: 'h' } };
  const v = (clave, texto) => ({ v: clave, t: String(texto) });
  // El azar con semilla de nucleo/azar.js, igual número a número.
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  // Números con coma decimal y espacio de miles; fmtS, con tres cifras significativas.
  const miles = s => s.replace(/^(−?)(\d+)/, (m, sg, e) => sg + (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e));
  const fmt = (x, d = 2) => { const r = Math.round(x * 10 ** d + (x >= 0 ? 1e-9 : -1e-9)) / 10 ** d; return miles(String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',')); };
  const decS = x => (x === 0 ? 0 : Math.max(0, Math.min(7, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))));
  const fmtS = x => fmt(x, decS(x));
  const num = t => Number(String(t).replace(/\s/g, '').replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  // «=» si el número escrito es el exacto; «≈» si está redondeado (igualdad-falsa).
  const ig = (exacto, texto) => (Math.abs(exacto - num(texto)) < 1e-9 * Math.max(1, Math.abs(exacto)) ? ' = ' : ' ≈ ');
  const red = x => Math.round(x * 1e9) / 1e9;

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { EQ1: 'parcial', EQ2: 'parcial', EQ3: 'parcial', EQ4: 'parcial', EQ5: 'parcial', EQ8: 'parcial', EQ9: 'parcial', EQ10: 'parcial', EQ11: 'parcial', EQ12: 'parcial', EQ13: 'parcial', EQ14: 'parcial',
    CON: 'parcial', SEP: 'parcial', SOL: 'parcial' };
  const fuenteDe = id => (/^EQ\d/.test(id) ? 'docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md' : 'docs/investigacion/etapa15/quimica.equilibrio-quimico.md');
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error numérico: el texto lleva su unidad; la explicación recibe el texto del valor para darlo exacto.
  const errN = (id, x, unidad, explicacion) => (Number.isFinite(x) && x > 0 ? err(id, `${fmtS(x)}${unidad ? ` ${unidad}` : ''}`, explicacion(`${fmtS(x)}${unidad ? ` ${unidad}` : ''}`), num(fmtS(x))) : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  // Primero busca un grupo donde la correcta tampoco sea, sola, la más larga ni la más corta en letras (auditoría del 11
  // dic: «despejar» daba la más corta el 69 % de las veces y «afirmacion» la más larga el 65 %); si no hay, solo lo otro.
  const unica = (l, f) => l.filter(x => x === f(...l)).length === 1;
  const fugaLargo = al => { const L = al.map(a => a.length); return (L[0] === Math.max(...L) && unica(L, Math.max)) || (L[0] === Math.min(...L) && unica(L, Math.min)); };
  function elegirSinFuga(correcta, pool) {
    for (const largo of [true, false]) for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1) && !(largo && fugaLargo(al))) return subc;
    }
    return null;
  }
  // La lista de errores de un caso, sin vacíos ni repetidos. Un distractor numérico va a más del 2 % de la correcta y de
  // 1/20 a 20 veces ella (o.escala lo cambia: pasar de Kc a Kp mueve el resultado varias potencias de 10).
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    const c = typeof o.clave === 'number' ? o.clave : NaN, tope = o.escala || 20;
    const enEscala = e => {
      if (!(typeof e.clave === 'number') || !Number.isFinite(c) || c === 0) return true;
      if (e.clave === 0) return false;
      const r = Math.abs(e.clave) / Math.abs(c);
      return r <= tope && r >= 1 / tope && Math.abs(e.clave - c) > 0.02 * Math.abs(c);
    };
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|Infinity|undefined/.test(e.texto) && !vistos.has(e.texto) && enEscala(e)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
  const molL = x => `${fmtS(x)} mol/L`, atm = x => `${fmtS(x)} atm`;

  // ---- Ecuaciones: del texto del motor de la escena («N2O4(g) = 2 NO2(g)») a lo que lee el alumno ----
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 1: '', 2: '²', 3: '³', 4: '⁴' };
  const S = k => String(k).replace(/\d/g, d => SUB[d]);
  const coefT = c => (c === 1 ? '' : c === 0.5 ? '1/2 ' : c === 1.5 ? '3/2 ' : `${fmt(c, 2)} `);
  const lado = (l, est) => l.map(x => `${coefT(x.coef)}${S(x.sp)}${est ? `(${x.estado})` : ''}`).join(' + ');
  const mostrar = (ec, est = true) => { const e = MQ.leer(ec); return `${lado(e.reactivos, est)} ⇌ ${lado(e.productos, est)}`; };
  const entra = x => x.estado === 'g' || x.estado === 'ac';
  const copia = (ec, fn) => { const e = MQ.leer(ec); return { reactivos: e.reactivos.map(x => Object.assign({}, x, fn(x))), productos: e.productos.map(x => Object.assign({}, x, fn(x))) }; };
  // La cuenta escrita: «0,3² / 0,25» o «1,4² / (0,2 · 0,2)»; con `simb`, «[NO₂]² / [N₂O₄]».
  function cuenta(ec, val, simb) {
    const e = MQ.leer(ec), t = x => `${simb ? simb(x.sp) : fmtS(val[x.sp])}${SUP[x.coef]}`;
    const arr = e.productos.filter(entra).map(t), ab = e.reactivos.filter(entra).map(t);
    if (!ab.length) return arr.join(' · ');
    return `${arr.length > 1 ? arr.join(' · ') : arr[0] || '1'} / ${ab.length > 1 ? `(${ab.join(' · ')})` : ab[0]}`;
  }
  const conc = sp => `[${S(sp)}]`, pres = sp => `p(${S(sp)})`;
  // «a, b y c» con trozos (texto o partes con color).
  const enumera = items => { const out = []; items.forEach((it, i) => out.push(i === 0 ? '' : i === items.length - 1 ? ' y ' : ', ', ...[].concat(it))); return out; };
  // «[A] = 0,2, [B] = 0,2 y [C] = 1,4 mol/L»: la unidad va una vez, al final.
  const valores = (e, val, etiqueta, unidad, clave = 'o') => { const xs = [...e.reactivos, ...e.productos].filter(entra); return xs.map((x, i) => [`${etiqueta(x.sp)}\u00a0=\u00a0`, v(clave, `${fmtS(val[x.sp])}${i === xs.length - 1 ? ` ${unidad}` : ''}`)]); };
  const listaVal = (e, val, etiqueta, unidad, clave = 'o') => enumera(valores(e, val, etiqueta, unidad, clave));
  // El final de una cuenta de K: «= 0,3² / 0,25 = 0,36», sin repetir el número si la cuenta ya es el resultado.
  const fin = (c, K) => (c === fmtS(K) ? [` = `, v('f', fmtS(K))] : [` = ${c}`, ig(K, fmtS(K)), v('f', fmtS(K))]);
  // Errores comunes al armar la cuenta de K o de Q con los valores `val`.
  const sinExp = (ec, val) => MQ.cociente(copia(ec, () => ({ coef: 1 })), val);
  const comoFactor = (ec, val) => { const e = MQ.leer(ec), f = l => l.filter(entra).reduce((p, x) => p * x.coef * val[x.sp], 1); return f(e.productos) / f(e.reactivos); };
  const conPuros = (ec, val) => MQ.cociente(copia(ec, () => ({ estado: 'g' })), val);

  const D = {
    din: 'En el equilibrio, la velocidad directa y la inversa son iguales, y las concentraciones ya no cambian',
    vdir: 'Velocidad directa de A ⇌ B: k · [A], con k la constante de velocidad de la reacción directa',
    kc: 'Kc: concentraciones de equilibrio de los productos entre las de los reactivos, cada una elevada a su coeficiente',
    puros: 'Los sólidos y los líquidos puros no entran en Kc',
    inv: 'Si la ecuación se invierte, la constante nueva es 1 / Kc',
    pot: 'Si los coeficientes se multiplican por un número, Kc se eleva a ese número',
    q: 'Cociente Q: la misma cuenta de Kc, con las concentraciones de este momento',
    qk: 'Si Q es menor que Kc, la mezcla avanza hacia los productos; si es mayor, hacia los reactivos',
    cV: 'Concentración: moles entre el volumen en litros',
    coef: 'Los cambios de concentración van en la misma proporción que los coeficientes',
    alfa: 'Grado de reacción α: lo que reaccionó del reactivo entre lo que había al inicio',
    kp: 'Kp: presiones parciales de equilibrio de los productos entre las de los reactivos, cada una elevada a su coeficiente',
    kpkc: 'Kp = Kc · (R · T) elevado a Δn, con R = 0,082 atm·L/(mol·K) y T en kelvin',
    dn: 'Δn: moles de gas de los productos menos moles de gas de los reactivos',
    kel: 'Temperatura en kelvin: la temperatura en °C más 273',
    parcial: 'Presión parcial de un gas: su fracción de los moles de gas por la presión total',
    vol: 'Al comprimir, la mezcla va hacia el lado con menos moles de gas; al expandir, hacia el lado con más',
    solo: 'Kc solo cambia con la temperatura',
    calor: 'Al calentar se favorece el sentido que absorbe calor; al enfriar, el que lo libera',
    dH: 'ΔH positivo: la reacción directa absorbe calor. ΔH negativo: lo libera',
    cat: 'Un catalizador acelera por igual la reacción directa y la inversa',
    inerte: 'Un gas que no reacciona, a volumen fijo, no cambia ninguna concentración',
  };
  const HACIA = { directa: 'hacia los productos', inversa: 'hacia los reactivos', equilibrio: 'ya está en equilibrio' };

  // =====================================================================================================================
  // ---- Idea 1: equilibrio dinámico ----
  // Tubo cerrado con N₂O₄ ⇌ 2 NO₂ a 100 °C (Kc = 0,36): v directa = KD·[N₂O₄], v inversa = KI·[NO₂]², con KD/KI = Kc.
  // camino({ n2o4, no2 }, t) integra con pasos de 0,01 min (Runge-Kutta 4) y devuelve las dos concentraciones.
  // 11 dic (lector en frío): KD ya no vale 0,36, que es Kc; así la velocidad directa no repite el número de la constante.
  const KC_HILO = 0.36, KD = 0.18, KI = 0.5;
  function camino(c0, t) {
    let a = c0.n2o4, b = c0.no2;
    const f = (x, y) => -KD * x + KI * y * y, h = 0.01, N = Math.round(t / h);
    for (let i = 0; i < N; i++) {
      const k1 = f(a, b), k2 = f(a + h * k1 / 2, b - h * k1), k3 = f(a + h * k2 / 2, b - h * k2), k4 = f(a + h * k3, b - 2 * h * k3), d = h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
      a += d; b -= 2 * d;
    }
    return { n2o4: a, no2: b, vd: KD * a, vi: KI * b * b };
  }
  // [A] y [B] cada `paso` minutos; `eq`, el primer índice desde el que ya no cambian; `ig`, donde son iguales.
  const TABLAS = {
    ahoraTu: [{ A: [1, 0.7, 0.5, 0.4, 0.4, 0.4], paso: 2 }, { A: [0.8, 0.6, 0.4, 0.3, 0.25, 0.25], paso: 5 }, { A: [0.6, 0.4, 0.3, 0.2, 0.2, 0.2], paso: 3 },
      { A: [0.9, 0.6, 0.45, 0.3, 0.3, 0.3], paso: 4 }, { A: [0.5, 0.35, 0.25, 0.2, 0.15, 0.15], paso: 10 }, { A: [1.2, 0.9, 0.6, 0.5, 0.4, 0.4], paso: 2 }],
    resuelve: [{ A: [0.7, 0.5, 0.35, 0.3, 0.3, 0.3], paso: 5 }, { A: [1, 0.75, 0.5, 0.35, 0.25, 0.25], paso: 3 }],
  };
  function meseta(rng, banco = 'ahoraTu') {
    const T = rng.elegir(TABLAS[banco] || TABLAS.ahoraTu), A = T.A, B = A.map(x => red(A[0] - x)), n = A.length;
    const eq = A.findIndex((x, i) => i < n - 1 && A.slice(i).every(y => y === x)), igual = A.findIndex((x, i) => x === B[i]), m = i => i * T.paso;
    const fila = l => l.map(x => fmt(x, 2)).join('; ');
    return { correcta: `Desde el minuto ${m(eq)}`, clave: `m${m(eq)}`, _datos: { A, B, paso: T.paso, eq: m(eq), igual: m(igual) },
      enunciado: [`En A ⇌ B se midió cada ${T.paso} min, desde el minuto 0. `, v('o', '[A]'), `: ${fila(A)} mol/L. `, v('o', '[B]'), `: ${fila(B)} mol/L.`],
      pregunta: ['¿Desde qué minuto hay equilibrio?'], datos: [D.din],
      errores: [err('EQ1', `Desde el minuto ${m(igual)}`, `Bien que buscas un momento especial. Pero en el minuto ${m(igual)} las dos concentraciones son iguales y siguen cambiando: el equilibrio empieza cuando ya no cambian.`, `m${m(igual)}`),
        err('QM-ULTIMO', `Desde el minuto ${m(n - 1)}`, `Bien que al final ya no cambian. Pero dejaron de cambiar antes: desde el minuto ${m(eq)} se repiten los mismos valores.`, `m${m(n - 1)}`),
        err('QM-INICIO', 'Desde el minuto 0', `Bien que la reacción empieza en el minuto 0. Pero ahí todo cambia: [A] baja de ${fmt(A[0], 2)} a ${fmt(A[1], 2)} mol/L en el primer tramo.`, 'm0'),
        eq - 1 !== igual ? err('QM-ANTES', `Desde el minuto ${m(eq - 1)}`, `Bien que ahí el cambio ya es chico. Pero del minuto ${m(eq - 1)} al ${m(eq)}, [A] todavía baja de ${fmt(A[eq - 1], 2)} a ${fmt(A[eq], 2)} mol/L.`, `m${m(eq - 1)}`) : null,
        err('EQ3', 'Nunca: la reacción no se detiene', 'Bien que la reacción no se detiene. Pero equilibrio no es detenerse: es que las concentraciones ya no cambien, y eso sí pasa en la tabla.', 'nunca')],
      solucion: [[`Hay equilibrio desde que las dos concentraciones se repiten: [A] queda en ${fmt(A[eq], 2)} y [B] en ${fmt(B[eq], 2)} mol/L desde el minuto ${m(eq)}. No hace falta que sean iguales.`], [`Minuto ${m(eq)}: `, v('o', `[A] = ${fmt(A[eq], 2)}`), ' y ', v('o', `[B] = ${fmt(B[eq], 2)} mol/L`), ', y ya no cambian']],
      pasos: [paso('pide', 'Piden el primer minuto desde el que la mezcla está en equilibrio.'),
        paso('regla', 'En el equilibrio las concentraciones ya no cambian. No tienen que ser iguales entre sí.'),
        paso('aplica', [`Busco desde dónde se repiten los valores: `, v('o', '[A]'), ` queda en ${fmt(A[eq], 2)} y `, v('o', '[B]'), ` en ${fmt(B[eq], 2)} mol/L desde el minuto ${m(eq)}.`]),
        paso('sentido', `En el minuto ${m(igual)} las dos valen ${fmt(A[igual], 2)} mol/L, pero después siguen cambiando: ahí todavía no hay equilibrio.`)],
      respuesta: [`Desde el minuto ${m(eq)}`] };
  }
  const VEL = { ahoraTu: [[0.2, 0.6, 0.3], [0.25, 0.5, 0.4], [0.1, 0.4, 0.8], [0.4, 0.2, 0.1], [0.5, 1.5, 0.06], [0.15, 0.45, 0.2]], resuelve: [[0.3, 0.9, 0.5], [0.2, 0.3, 0.6]] };
  function velocidadInversa(rng, banco = 'ahoraTu') {
    const [A, B, k] = rng.elegir(VEL[banco] || VEL.ahoraTu), x = red(k * A), u = 'mol/(L·min)';
    return { correcta: `${fmtS(x)} ${u}`, clave: num(fmtS(x)), _datos: { A, B, k },
      enunciado: ['A ⇌ B ya está en equilibrio, con ', v('o', `[A] = ${molL(A)}`), ' y ', v('o', `[B] = ${molL(B)}`), `. La constante de velocidad de la reacción directa es k = ${fmtS(k)} por minuto.`],
      pregunta: ['¿Cuánto vale la velocidad inversa?'], datos: [D.din, D.vdir],
      errores: [errN('QM-USA-B', k * B, u, t => `Bien que la inversa parte de B. Pero k es de la directa: multiplicarla por [B] da ${t}; en el equilibrio la inversa vale lo mismo que la directa.`),
        err('EQ3', `0 ${u}`, 'Bien que las concentraciones ya no cambian. Pero no porque la reacción se detenga: la inversa sigue, tan rápida como la directa.', 'cero'),
        errN('QM-K-SOLA', k, u, t => `Bien que miras k. Pero k sola no es una velocidad: ${t} sale de no multiplicarla por [A].`),
        errN('QM-SUMA', k * (A + B), u, t => `Bien que usas k. Pero la multiplicas por la suma de las dos concentraciones: da ${t}; la directa solo depende de [A].`),
        errN('EQ4', k * A * A / B, u, t => `Bien que calculas la directa. Pero la achicas con [A] / [B] y da ${t}: en el equilibrio las dos velocidades son iguales, aunque las concentraciones no lo sean.`)],
      solucion: [['La directa es k por [A], y en el equilibrio la inversa vale lo mismo.'], [`${fmtS(k)} · ${fmtS(A)} = `, v('w', `${fmtS(x)} ${u}`)]],
      pasos: [paso('pide', 'Piden la velocidad de la reacción inversa, la que va de B hacia A.'),
        paso('regla', 'En el equilibrio, las dos reacciones siguen y sus velocidades son iguales: basta calcular la directa.', ['velocidad inversa = velocidad directa = k · ', v('o', '[A]')]),
        paso('cuentas', 'Multiplico k por la concentración de A.', [`${fmtS(k)} · ${fmtS(A)} = `, v('w', `${fmtS(x)} ${u}`)]),
        paso('sentido', `Cada minuto, ${fmtS(x)} mol/L de A pasan a B y otros ${fmtS(x)} mol/L vuelven: por eso nada cambia.`)],
      respuesta: [v('w', `${fmtS(x)} ${u}`)] };
  }
  const AFIRMA = {
    ahoraTu: { si: ['Las dos reacciones siguen, con la misma velocidad', 'Las concentraciones quedan fijas, aunque no sean iguales', 'Unas moléculas de N₂O₄ se parten y otras se forman', 'Las dos velocidades son iguales y ninguna es cero'],
      no: [['EQ3', 'La reacción ya terminó: por eso el color no cambia', 'Bien que el color ya no cambia. Pero no porque la reacción termine: sigue en los dos sentidos, con la misma velocidad.'],
        ['EQ1', 'Ya hay la misma concentración de N₂O₄ que de NO₂', 'Bien que algo se iguala. Pero son las velocidades, no las concentraciones: estas quedan constantes y casi siempre distintas.'],
        ['EQ2', 'Primero se parte todo el N₂O₄ y después se vuelve a formar', 'Bien que hay ida y vuelta. Pero ocurren a la vez, no por turnos: por eso nunca se acaba ninguna de las dos sustancias.'],
        ['SEP', 'El N₂O₄ queda a un lado del tubo y el NO₂ al otro', 'Bien que hay dos sustancias. Pero son gases mezclados en todo el tubo: los dos lados son de la ecuación, no del tubo.'],
        ['EQ4', 'La reacción inversa va más lenta que la reacción directa', 'Bien que hay dos velocidades. Pero en el equilibrio son iguales: si una ganara, las concentraciones seguirían cambiando.'],
        ['QM-ABIERTO', 'El equilibrio seguiría igual con el tubo destapado', 'Bien que nada cambia con el tubo cerrado. Pero destapado, el gas se escapa: las concentraciones bajan y deja de haber equilibrio.']] },
    resuelve: { si: ['El color no cambia porque lo que se parte se vuelve a formar', 'La directa y la inversa van igual de rápido, sin parar'],
      no: [['EQ3', 'Las moléculas dejaron de chocar y de reaccionar', 'Bien que a simple vista nada cambia. Pero las moléculas siguen chocando y reaccionando en los dos sentidos.'],
        ['EQ1', 'Las dos concentraciones tienen que ser iguales', 'Bien que algo es igual. Pero son las velocidades: las concentraciones solo quedan constantes.'],
        ['QM-COMPLETA', 'Solo queda NO₂: el N₂O₄ se acabó', 'Bien que el N₂O₄ se parte. Pero el NO₂ también se une de nuevo: en el equilibrio quedan las dos sustancias.'],
        ['EQ2', 'La mezcla cambia de color una y otra vez, por turnos', 'Bien que hay dos sentidos. Pero van a la vez y se compensan: el color queda fijo.']] },
  };
  function afirmacion(rng, banco = 'ahoraTu') {
    const B = AFIRMA[banco] || AFIRMA.ahoraTu, si = rng.elegir(B.si), k = B.si.indexOf(si);
    return { correcta: si, clave: `si${k}`, _datos: { si: k },
      enunciado: [`Una mezcla de N₂O₄ y NO₂ lleva ${rng.elegir(banco === 'resuelve' ? ['media hora', 'cuatro horas'] : banco === 'ejemplo' ? ['cinco horas', 'dos días', 'un mes', 'seis horas', 'diez días'] : ['dos horas', 'un día', 'toda la noche', 'tres horas', 'una semana'])} en un ${rng.elegir(['tubo', 'frasco', 'balón'])} cerrado, a temperatura fija, y su color ya no cambia: N₂O₄(g) ⇌ 2 NO₂(g).`],
      pregunta: ['¿Cuál afirmación es correcta?'], datos: [D.din],
      errores: B.no.map(([id, t, e]) => err(id, t, e)),
      solucion: [['El color quieto no es una reacción detenida: las dos reacciones siguen, con la misma velocidad, y por eso las concentraciones quedan constantes, sin tener que ser iguales.'], [si]],
      pasos: [paso('pide', 'Piden la única afirmación que describe bien un equilibrio.'),
        paso('regla', 'Equilibrio dinámico: las dos reacciones siguen, con la misma velocidad; las concentraciones quedan constantes, no iguales, y todo está mezclado en el tubo cerrado.'),
        paso('aplica', ['Comparo cada alternativa con la regla. La que la cumple: «', si, '».']),
        paso('sentido', 'Las demás dicen que la reacción se detuvo, que va por turnos, que las cantidades se igualan o que los gases se separan.')],
      respuesta: [si] };
  }

  // =====================================================================================================================
  // ---- Idea 2: la constante Kc ----
  const R = { n2o4: 'N2O4(g) = 2 NO2(g)', hi: 'H2(g) + I2(g) = 2 HI(g)', so3: '2 SO2(g) + O2(g) = 2 SO3(g)', pcl5: 'PCl5(g) = PCl3(g) + Cl2(g)', nh3: 'N2(g) + 3 H2(g) = 2 NH3(g)',
    co: 'CO(g) + H2O(g) = CO2(g) + H2(g)', nocl: '2 NOCl(g) = 2 NO(g) + Cl2(g)', hid: '2 HI(g) = H2(g) + I2(g)', so3d: '2 SO3(g) = 2 SO2(g) + O2(g)', nh3d: '2 NH3(g) = N2(g) + 3 H2(g)',
    cal: 'CaCO3(s) = CaO(s) + CO2(g)', carbon: 'C(s) + CO2(g) = 2 CO(g)', nh4hs: 'NH4HS(s) = NH3(g) + H2S(g)', fe: '3 Fe(s) + 4 H2O(g) = Fe3O4(s) + 4 H2(g)', agua: 'CO2(g) + H2(g) = CO(g) + H2O(l)',
    metanol: 'CO(g) + 2 H2(g) = CH3OH(g)', no: 'N2(g) + O2(g) = 2 NO(g)' };
  const EQS = {
    ahoraTu: [[R.n2o4, { N2O4: 0.25, NO2: 0.3 }], [R.n2o4, { N2O4: 0.5, NO2: 0.2 }], [R.hi, { H2: 0.2, I2: 0.2, HI: 1.4 }], [R.hi, { H2: 0.1, I2: 0.4, HI: 0.8 }], [R.so3, { SO2: 0.4, O2: 0.5, SO3: 1.2 }],
      [R.pcl5, { PCl5: 0.25, PCl3: 0.5, Cl2: 0.4 }], [R.nh3, { N2: 0.5, H2: 1, NH3: 0.2 }], [R.so3, { SO2: 0.5, O2: 0.2, SO3: 1 }]],
    resuelve: [[R.n2o4, { N2O4: 0.4, NO2: 0.8 }], [R.nocl, { NOCl: 0.1, NO: 0.3, Cl2: 0.2 }], [R.nh3, { N2: 0.2, H2: 2, NH3: 0.8 }]],
  };
  // Kc o Kp desde los valores de equilibrio (pr: con presiones parciales).
  function kDirecta(rng, banco, pr) {
    const lista = pr ? PRES : EQS, [ec, val] = rng.elegir(lista[banco] || lista.ahoraTu), e = MQ.leer(ec), K = red(MQ.cociente(ec, val));
    const Kn = pr ? 'Kp' : 'Kc', et = pr ? pres : conc, u = pr ? 'atm' : 'mol/L', c = cuenta(ec, val), que = pr ? 'las presiones parciales' : 'las concentraciones';
    const invC = (() => { const e2 = { reactivos: e.productos, productos: e.reactivos }; return cuenta(e2, val); })();
    return { correcta: fmtS(K), clave: num(fmtS(K)), _datos: { ec, val, pr: !!pr },
      enunciado: [`En ${mostrar(ec)} hay equilibrio con `, ...listaVal(e, val, et, u, pr ? 'p' : 'o'), '.'],
      pregunta: [`¿Cuánto vale ${Kn}?`], datos: [pr ? D.kp : D.kc],
      errores: [errN('QM-EXP', sinExp(ec, val), '', t => `Bien productos entre reactivos. Pero faltan los exponentes: cada valor se eleva a su coeficiente, y sin ellos sale ${t}.`),
        errN('QM-INV', 1 / K, '', t => `Bien los exponentes. Pero pusiste los reactivos arriba: ${invC} da ${t}; arriba van los productos.`),
        errN('QM-COEF-FACTOR', comoFactor(ec, val), '', t => `Bien productos entre reactivos. Pero el coeficiente va de exponente, no multiplicando: con él de factor sale ${t}.`),
        errN('QM-TODO-CUADRADO', MQ.cociente(copia(ec, () => ({ coef: 2 })), val), '', t => `Bien productos entre reactivos. Pero no todo va al cuadrado: cada valor lleva su propio coeficiente; con todos al cuadrado sale ${t}.`),
        errN('QM-INV-SIN-EXP', 1 / sinExp(ec, val), '', t => `Bien que divides unos entre otros. Pero van los productos arriba y con exponentes: al revés y sin ellos sale ${t}.`),
        errN('QM-SUMA', (() => { const s = l => l.filter(entra).reduce((a, x) => a + val[x.sp], 0); return s(e.productos) / s(e.reactivos); })(), '', t => `Bien productos entre reactivos. Pero ${que} no se suman: con sumas, sin exponentes, sale ${t}.`)],
      solucion: [[`Arriba los productos, abajo los reactivos, cada uno elevado a su coeficiente.`], [`${Kn} = ${cuenta(ec, val, et)}`, ...fin(c, K)]],
      pasos: [paso('pide', `Piden ${Kn}, la constante de equilibrio con ${que}.`),
        paso('regla', 'Productos arriba y reactivos abajo, cada uno elevado a su coeficiente en la ecuación.', [`${Kn} = ${cuenta(ec, val, et)}`]),
        paso('cuentas', 'Reemplazo los valores de equilibrio; primero las potencias, después la división.', [`${Kn} = ${c}`, ig(K, fmtS(K)), v('f', fmtS(K))]),
        paso('sentido', K > 1 ? `${Kn} es mayor que 1: en este equilibrio pesan más los productos.` : `${Kn} es menor que 1: en este equilibrio pesan más los reactivos.`)],
      respuesta: [`${Kn} = `, v('f', fmtS(K))] };
  }
  const kcDirecta = (rng, banco) => kDirecta(rng, banco, false);
  // Equilibrios con sólidos o líquidos puros: sus moles se dan, pero no entran en Kc. Recipiente de 1 L.
  const HET = {
    // 11 dic: cuatro de los seis casos de antes nunca se armaban (dejaban menos de tres errores en escala); con un sólido
    // como único gas ausente de la cuenta (la cal, NH₄HS) Kc coincide con casi todos los errores.
    ahoraTu: [[R.carbon, { C: 2, CO2: 0.1, CO: 0.4 }], [R.carbon, { C: 0.5, CO2: 0.5, CO: 0.2 }], [R.carbon, { C: 2, CO2: 0.4, CO: 0.6 }], [R.fe, { Fe: 2, H2O: 0.5, Fe3O4: 1, H2: 0.25 }],
      [R.agua, { CO2: 0.4, H2: 0.25, CO: 0.3, H2O: 2 }], [R.agua, { CO2: 0.2, H2: 0.3, CO: 0.12, H2O: 4 }]],
    resuelve: [[R.carbon, { C: 4, CO2: 0.2, CO: 0.1 }], [R.agua, { CO2: 0.5, H2: 0.5, CO: 0.5, H2O: 2 }], [R.fe, { Fe: 2, H2O: 0.2, Fe3O4: 4, H2: 0.1 }]],
  };
  function heterogeneo(rng, banco = 'ahoraTu') {
    const [ec, val] = rng.elegir(HET[banco] || HET.ahoraTu), e = MQ.leer(ec), K = red(MQ.cociente(ec, val)), todos = [...e.reactivos, ...e.productos];
    const puros = todos.filter(x => !entra(x)), c = cuenta(ec, val), fase = x => (x.estado === 's' ? 'sólido' : 'líquido');
    return { correcta: fmtS(K), clave: num(fmtS(K)), _datos: { ec, val },
      enunciado: [`En 1 L, ${mostrar(ec)} está en equilibrio con `, ...enumera([...puros.map(x => `${fmtS(val[x.sp])} mol de ${S(x.sp)}`), ...valores(e, val, conc, 'mol/L')]), '.'],
      pregunta: ['¿Cuánto vale Kc?'], datos: [D.kc, D.puros],
      errores: [errN('EQ13', conPuros(ec, val), '', t => `Bien productos entre reactivos, con exponentes. Pero metiste ${puros.length > 1 ? 'los puros' : `el ${fase(puros[0])}`} como si fuera una concentración y sale ${t}: los sólidos y líquidos puros no entran.`),
        errN('QM-EXP', sinExp(ec, val), '', t => `Bien que dejas fuera lo que no es gas. Pero faltan los exponentes: sin ellos sale ${t}.`),
        errN('QM-INV', 1 / K, '', t => `Bien que dejas fuera lo que no es gas. Pero la cuenta va al revés: con los reactivos arriba sale ${t}.`),
        errN('QM-COEF-FACTOR', comoFactor(ec, val), '', t => `Bien que solo usas los gases. Pero el coeficiente va de exponente, no multiplicando: de factor sale ${t}.`),
        errN('QM-SUMA', todos.filter(entra).reduce((a, x) => a + val[x.sp], 0), '', t => `Bien que solo usas los gases. Pero sus concentraciones no se suman: la suma da ${t}.`)],
      solucion: [[`${puros.map(x => S(x.sp)).join(' y ')} ${puros.length > 1 ? 'son puros y no entran' : `es un ${fase(puros[0])} puro y no entra`}: su concentración no cambia aunque haya más o menos.`], [`Kc = ${cuenta(ec, val, conc)}`, ...fin(c, K)]],
      pasos: [paso('pide', 'Piden Kc de un equilibrio donde no todo es gas.'),
        paso('regla', 'En Kc solo entran los gases y lo disuelto. Un sólido o un líquido puro tiene siempre la misma concentración: no entra.', [`Kc = ${cuenta(ec, val, conc)}`]),
        paso('cuentas', `Dejo fuera ${puros.map(x => S(x.sp)).join(' y ')} y reemplazo lo demás.`, ['Kc', ...fin(c, K)]),
        paso('sentido', `Los moles de ${puros.map(x => S(x.sp)).join(' y de ')} no aparecen en la cuenta: con el doble de ellos, Kc sería la misma.`)],
      respuesta: ['Kc = ', v('f', fmtS(K))] };
  }
  // Despejar una concentración: [ecuación, valores de equilibrio, especie que se pide]. Kc sale de los valores.
  const DESP = {
    // 11 dic: la lista de antes tenía cuatro casos que nunca se armaban y la correcta, redonda, era la más corta el 69 %
    // de las veces; estos dan la correcta con tantas cifras como los errores.
    ahoraTu: [[R.so3, { SO2: 0.5, O2: 0.2, SO3: 1 }, 'SO3'], [R.hi, { H2: 0.4, I2: 0.4, HI: 1.25 }, 'HI'], [R.n2o4, { N2O4: 0.36, NO2: 0.15 }, 'NO2'], [R.n2o4, { N2O4: 0.125, NO2: 0.3 }, 'N2O4'],
      [R.n2o4, { N2O4: 0.64, NO2: 0.24 }, 'NO2'], [R.nocl, { NOCl: 0.25, NO: 0.5, Cl2: 0.15 }, 'Cl2'], [R.nocl, { NOCl: 0.125, NO: 0.25, Cl2: 0.4 }, 'NOCl']],
    resuelve: [[R.hi, { H2: 0.3, I2: 0.6, HI: 1.5 }, 'HI'], [R.nocl, { NOCl: 0.2, NO: 0.5, Cl2: 0.32 }, 'Cl2'], [R.n2o4, { N2O4: 0.04, NO2: 0.12 }, 'NO2']],
  };
  function despejar(rng, banco = 'ahoraTu') {
    const [ec, val, sp] = rng.elegir(DESP[banco] || DESP.ahoraTu), e = MQ.leer(ec), K = red(MQ.cociente(ec, val)), x = val[sp];
    const X = [...e.reactivos, ...e.productos].find(y => y.sp === sp), esProd = e.productos.includes(X), otros = Object.assign({}, val, { [sp]: 1 });
    // Con [sp] = 1, la cuenta da el resto: K = resto · x^coef (producto) o resto / x^coef (reactivo).
    const resto = MQ.cociente(ec, otros), pot = esProd ? K / resto : resto / K, raiz = X.coef === 2;
    const restoSin = sinExp(ec, otros), potSin = esProd ? K / restoSin : restoSin / K, potInv = esProd ? 1 / (K * resto) : resto * K;
    const conocidos = [...e.reactivos, ...e.productos].filter(y => y.sp !== sp);
    const dados = []; conocidos.forEach((y, i) => dados.push(i === 0 ? '' : i === conocidos.length - 1 ? ' y ' : ', ', `${conc(y.sp)} = `, v('o', molL(val[y.sp]))));
    const simb = y => (y === sp ? 'x' : fmtS(val[y]));
    return { correcta: molL(x), clave: num(fmtS(x)), _datos: { ec, val, sp, K },
      enunciado: [`Para ${mostrar(ec)}, `, v('f', `Kc = ${fmtS(K)}`), '. En el equilibrio, ', ...dados, '.'],
      pregunta: [`¿Cuánto vale ${conc(sp)}?`], datos: [D.kc],
      errores: [raiz ? errN('QM-SIN-RAIZ', pot, 'mol/L', t => `Bien despejado hasta ${conc(sp)}². Pero falta la raíz cuadrada: ${t} es el cuadrado de la concentración.`) : null,
        errN('QM-EXP', Math.pow(potSin, 1), 'mol/L', t => `Bien que despejas de Kc. Pero sin los exponentes: tomando todos los coeficientes como 1 sale ${t}.`),
        errN('QM-INV', Math.pow(potInv, 1 / X.coef), 'mol/L', t => `Bien los exponentes. Pero armaste Kc con los reactivos arriba: así sale ${t}.`),
        errN('QM-K-POR-TODO', K * conocidos.reduce((p, y) => p * val[y.sp], 1), 'mol/L', t => `Bien que usas Kc y los datos. Pero multiplicarlos todos, sin exponentes ni división, da ${t}: hay que despejar de la fracción.`),
        raiz ? errN('QM-MITAD', pot / 2, 'mol/L', t => `Bien despejado hasta ${conc(sp)}². Pero el cuadrado se quita con la raíz, no dividiendo entre 2: así sale ${t}.`) : errN('QM-RAIZ-DE-MAS', Math.sqrt(pot), 'mol/L', t => `Bien el despeje. Pero ${conc(sp)} tiene coeficiente 1 y no lleva raíz: con ella sale ${t}.`)],
      solucion: [[`Se escribe Kc con x en el lugar de ${conc(sp)} y se despeja${raiz ? '; como va al cuadrado, al final se saca la raíz' : ''}.`],
        [`${fmtS(K)} = ${cuenta(ec, val, simb)}   →   x${raiz ? `² = ${fmtS(pot)}   →   x` : ''} = `, v('o', molL(x))]],
      pasos: [paso('pide', `Piden la concentración de equilibrio de ${S(sp)}; la llamo x.`),
        paso('regla', 'Escribo Kc: productos arriba, reactivos abajo, con sus exponentes.', [`Kc = ${cuenta(ec, val, conc)}`]),
        paso('cuentas', `Reemplazo lo que conozco y despejo x${raiz ? ': primero x², después la raíz' : ''}.`, [`${fmtS(K)} = ${cuenta(ec, val, simb)}   →   x${raiz ? `² = ${fmtS(pot)}   →   x = √${fmtS(pot)}` : ''} = `, v('o', molL(x))]),
        paso('sentido', [`Compruebo: con x = ${fmtS(x)}, la cuenta da de vuelta Kc.`], [`${cuenta(ec, val)}`, ig(K, fmtS(K)), fmtS(K)])],
      respuesta: [`${conc(sp)} = `, v('o', molL(x))] };
  }
  // La constante de una ecuación invertida, duplicada o a la mitad. [ecuación, Kc].
  const BASES = { ahoraTu: [[R.n2o4, 0.36], [R.hi, 49], [R.so3, 4], [R.hi, 0.25], [R.so3, 100], [R.n2o4, 0.04], [R.nocl, 0.16]], resuelve: [[R.hi, 64], [R.so3, 0.01], [R.n2o4, 9]] };
  const OPS = { inv: [-1, 'se invierte'], doble: [2, 'se multiplica por 2'], mitad: [0.5, 'se divide entre 2'], invDoble: [-2, 'se invierte y se multiplica por 2'], invMitad: [-0.5, 'se invierte y se divide entre 2'] };
  const derivada = (ec, f) => { const e = MQ.leer(ec), m = l => l.map(x => Object.assign({}, x, { coef: x.coef * Math.abs(f) })); return f < 0 ? { reactivos: m(e.productos), productos: m(e.reactivos) } : { reactivos: m(e.reactivos), productos: m(e.productos) }; };
  function ecuacionDerivada(rng, banco = 'ahoraTu') {
    const [ec, K, opFijo] = rng.elegir(BASES[banco] || BASES.ahoraTu), op = opFijo || rng.elegir(Object.keys(OPS)), [f, dicho] = OPS[op];
    const e2 = derivada(ec, f), x = red(MQ.escalar(K, f)), como = { [-1]: `1 / ${fmtS(K)}`, 2: `${fmtS(K)}²`, 0.5: `√${fmtS(K)}`, [-2]: `1 / ${fmtS(K)}²`, [-0.5]: `1 / √${fmtS(K)}` };
    const E = (id, g, por) => (g === f ? null : errN(id, Math.pow(K, g), '', t => `${por} ${t}.`));
    return { correcta: fmtS(x), clave: num(fmtS(x)), escala: 1e4, _datos: { ec, K, op, f },
      enunciado: ['A cierta temperatura, ', v('f', `Kc = ${fmtS(K)}`), ` para ${mostrar(ec)}.`],
      pregunta: [`¿Cuánto vale Kc, a esa temperatura, para ${mostrar(e2)}?`], datos: [D.inv, D.pot],
      errores: [E('QM-K-IGUAL', 1, 'Bien que la temperatura es la misma. Pero Kc es de la ecuación tal como está escrita: si la ecuación cambia, ya no vale'),
        Math.abs(f) === 1 ? null : errN('QM-POR-FACTOR', K * Math.abs(f), '', t => `Bien que la ecuación cambió. Pero Kc no se multiplica por el factor de los coeficientes: eso da ${t}; se eleva a ese factor.`),
        f < 0 ? E('QM-SIN-INVERTIR', -f, 'Bien la potencia. Pero la ecuación también está al revés y falta invertir: sin eso sale') : E('QM-INVIERTE', -f, 'Bien la potencia. Pero la ecuación no está al revés: invirtiendo de más sale'),
        f < -1 || (f < 0 && f > -1) ? E('QM-SIN-POTENCIA', -1, 'Bien invertida. Pero los coeficientes también cambiaron y falta la potencia: sin ella sale') : null,
        Math.abs(f) !== 1 ? E('QM-POT-INV', 1 / f, 'Bien que hay una potencia. Pero va al revés, raíz por cuadrado o cuadrado por raíz: así sale') : E('QM-CUADRADO', -2, 'Bien invertida. Pero los coeficientes no cambiaron: elevando además al cuadrado sale'),
        Math.abs(f) === 1 ? E('QM-RAIZ', -0.5, 'Bien invertida. Pero los coeficientes no cambiaron: sacando además la raíz sale') : null],
      solucion: [[`La ecuación ${dicho}: ${f < 0 ? 'al invertirla, la constante pasa a ser 1 / Kc' : 'la constante se eleva al factor'}${Math.abs(f) === 2 ? (f < 0 ? ', y al duplicarla se eleva al cuadrado' : ': al cuadrado') : Math.abs(f) === 0.5 ? (f < 0 ? ', y al dividirla entre 2 se saca la raíz' : ': un medio es la raíz cuadrada') : ''}.`],
        [`Kc = ${como[f]}`, ig(x, fmtS(x)), v('f', fmtS(x))]],
      pasos: [paso('pide', 'Piden la constante de otra ecuación, hecha con las mismas sustancias a la misma temperatura.'),
        paso('datos', `Comparo las dos ecuaciones: la nueva es la primera cuando ${dicho}.`),
        paso('regla', 'Invertir la ecuación invierte la constante. Multiplicar los coeficientes por un número eleva la constante a ese número (un medio es la raíz cuadrada).'),
        paso('cuentas', 'Aplico el cambio a la constante.', [`Kc = ${como[f]}`, ig(x, fmtS(x)), v('f', fmtS(x))]),
        paso('sentido', 'La mezcla de equilibrio es la misma; cambia solo cómo se escribe la cuenta, y por eso cambia el número.')],
      respuesta: ['Kc = ', v('f', fmtS(x))] };
  }

  // =====================================================================================================================
  // ---- Idea 3: el cociente Q ----
  const opQ = (q, s) => `Q = ${fmtS(q)}; ${HACIA[s]}`;
  // Los errores de una pregunta «¿cuánto vale Q y hacia dónde avanza?», con los valores `val` de este momento.
  function erroresQ(ec, val, K, extra = []) {
    const q = red(MQ.cociente(ec, val)), s = MQ.sentido(q, K), al = s === 'directa' ? 'inversa' : 'directa', qs = red(sinExp(ec, val)), qi = red(1 / q);
    return [err('QM-SENTIDO', opQ(q, al), `Bien la cuenta de Q. Pero como Q es ${q < K ? 'menor' : 'mayor'} que Kc, ${q < K ? 'faltan productos y la mezcla avanza hacia ellos' : 'sobran productos y la mezcla retrocede hacia los reactivos'}.`),
      Math.abs(qs - q) > 0.02 * q ? err('QM-EXP', opQ(qs, MQ.sentido(qs, K)), `Bien productos entre reactivos. Pero faltan los exponentes: sin ellos Q sale ${fmtS(qs)}, y la cuenta de Q es la misma de Kc.`) : null,
      err('QM-INV', opQ(qi, MQ.sentido(qi, K)), `Bien los exponentes. Pero pusiste los reactivos arriba: así Q sale ${fmtS(qi)}; arriba van los productos, como en Kc.`),
      err('QM-YA', `Q = ${fmtS(q)}; ya está en equilibrio`, `Bien la cuenta de Q. Pero ${fmtS(q)} no es igual a Kc, que vale ${fmtS(K)}: la mezcla todavía tiene que avanzar.`), ...extra];
  }
  const pasosQ = (ec, val, K, antes) => {
    const q = red(MQ.cociente(ec, val)), s = MQ.sentido(q, K);
    return { q, s, solucion: [[`Q se arma como Kc, con lo que hay ahora, y se compara con Kc = ${fmtS(K)}.`], [`Q = ${cuenta(ec, val)}`, ig(q, fmtS(q)), `${fmtS(q)} ${q < K ? '<' : '>'} ${fmtS(K)}: ${HACIA[s]}`]],
      pasos: [paso('pide', 'Piden el cociente Q de este momento y hacia dónde avanza la mezcla.'), ...antes,
        paso('regla', 'Q es la cuenta de Kc con las concentraciones de ahora. Si Q es menor que Kc, avanza hacia los productos; si es mayor, hacia los reactivos.', [`Q = ${cuenta(ec, val, conc)}`]),
        paso('cuentas', 'Calculo Q y lo comparo con Kc.', [`Q = ${cuenta(ec, val)}`, ig(q, fmtS(q)), `${fmtS(q)} ${q < K ? '<' : '>'} `, v('f', fmtS(K))]),
        paso('sentido', q < K ? 'Q tiene que subir hasta Kc: se forman más productos y se gastan reactivos.' : 'Q tiene que bajar hasta Kc: parte de los productos vuelve a ser reactivos.')] };
  };
  const SENT = {
    ahoraTu: [[R.hi, 49, { H2: 0.4, I2: 0.25, HI: 2 }], [R.n2o4, 0.36, { N2O4: 1, NO2: 0.3 }], [R.n2o4, 0.36, { N2O4: 0.2, NO2: 0.4 }], [R.hi, 49, { H2: 0.5, I2: 0.5, HI: 2 }], [R.hi, 49, { H2: 0.1, I2: 0.1, HI: 1 }],
      [R.so3, 40, { SO2: 0.5, O2: 0.1, SO3: 0.5 }], [R.so3, 40, { SO2: 0.1, O2: 0.2, SO3: 0.4 }], [R.pcl5, 0.1, { PCl5: 0.5, PCl3: 0.1, Cl2: 0.1 }], [R.hi, 49, { H2: 0.2, I2: 0.3, HI: 2.4 }]],
    resuelve: [[R.n2o4, 0.36, { N2O4: 0.8, NO2: 0.4 }], [R.hi, 4, { H2: 0.2, I2: 0.4, HI: 0.8 }], [R.nocl, 0.016, { NOCl: 0.4, NO: 0.2, Cl2: 0.2 }]],
  };
  function sentido(rng, banco = 'ahoraTu') {
    const [ec, K, val] = rng.elegir(SENT[banco] || SENT.ahoraTu), e = MQ.leer(ec), P = pasosQ(ec, val, K, []);
    return { correcta: opQ(P.q, P.s), clave: opQ(P.q, P.s), _datos: { ec, K, val },
      enunciado: [`Para ${mostrar(ec)}, `, v('f', `Kc = ${fmtS(K)}`), '. En un recipiente hay ahora ', ...listaVal(e, val, conc, 'mol/L'), '.'],
      pregunta: ['¿Cuánto vale Q y hacia dónde avanza la mezcla?'], datos: [D.q, D.qk],
      errores: erroresQ(ec, val, K), solucion: P.solucion, pasos: P.pasos, respuesta: [`Q = ${fmtS(P.q)}: ${HACIA[P.s]}`] };
  }
  // Un equilibrio al que se le añade o se le retira una sustancia: [ecuación, valores de equilibrio, especie, valor nuevo].
  const AGREGA = {
    ahoraTu: [[R.n2o4, { N2O4: 0.25, NO2: 0.3 }, 'NO2', 0.6], [R.n2o4, { N2O4: 0.25, NO2: 0.3 }, 'N2O4', 1], [R.n2o4, { N2O4: 0.25, NO2: 0.3 }, 'NO2', 0.15], [R.n2o4, { N2O4: 0.25, NO2: 0.3 }, 'N2O4', 0.1],
      [R.hi, { H2: 0.5, I2: 0.5, HI: 1 }, 'HI', 2], [R.hi, { H2: 0.5, I2: 0.5, HI: 1 }, 'H2', 2], [R.hi, { H2: 0.5, I2: 0.5, HI: 1 }, 'HI', 0.5], [R.pcl5, { PCl5: 0.4, PCl3: 0.2, Cl2: 0.2 }, 'Cl2', 0.4],
      [R.pcl5, { PCl5: 0.4, PCl3: 0.2, Cl2: 0.2 }, 'PCl5', 0.8]],
    resuelve: [[R.so3, { SO2: 0.2, O2: 0.1, SO3: 0.4 }, 'O2', 0.4], [R.so3, { SO2: 0.2, O2: 0.1, SO3: 0.4 }, 'SO3', 0.8], [R.hi, { H2: 0.5, I2: 0.5, HI: 1 }, 'I2', 0.125]],
  };
  function trasAgregar(rng, banco = 'ahoraTu') {
    const [ec, eq, sp, nuevo] = rng.elegir(AGREGA[banco] || AGREGA.ahoraTu), e = MQ.leer(ec), K = red(MQ.cociente(ec, eq)), val = Object.assign({}, eq, { [sp]: nuevo }), sube = nuevo > eq[sp];
    const P = pasosQ(ec, val, K, [paso('datos', [`Justo después del cambio, solo ${conc(sp)} es distinta: vale `, v('o', molL(nuevo)), '. Las demás siguen como estaban.'])]);
    return { correcta: opQ(P.q, P.s), clave: opQ(P.q, P.s), _datos: { ec, eq, sp, nuevo, K },
      enunciado: ['En equilibrio: ', ...listaVal(e, eq, conc, 'mol/L'), ', con ', v('f', `Kc = ${fmtS(K)}`), ` para ${mostrar(ec)}. Se ${sube ? 'añade' : 'retira'} ${S(sp)} hasta `, v('o', molL(nuevo)), '.'],
      pregunta: ['¿Cuánto vale Q ahora y hacia dónde avanza?'], datos: [D.q, D.qk],
      errores: erroresQ(ec, val, K, [err('EQ10', `Kc pasa a valer ${fmtS(P.q)}; sigue en equilibrio`, `Bien la cuenta con la concentración nueva. Pero ese número es Q, no Kc: Kc solo cambia con la temperatura, y aquí sigue valiendo ${fmtS(K)}.`),
        err('QM-Q-VIEJA', `Q = ${fmtS(K)}; ya está en equilibrio`, `Bien la cuenta. Pero usaste las concentraciones de antes del cambio: con ${conc(sp)} = ${fmtS(nuevo)} mol/L, Q ya no vale ${fmtS(K)}.`)]),
      solucion: P.solucion, pasos: P.pasos, respuesta: [`Q = ${fmtS(P.q)}: ${HACIA[P.s]}`] };
  }
  // Moles y volumen: [ecuación, Kc, V en litros, moles]. Con los moles en vez de las concentraciones sale otra Q.
  const QMOL = {
    ahoraTu: [[R.n2o4, 0.36, 2, { N2O4: 1, NO2: 1.2 }], [R.n2o4, 0.36, 5, { N2O4: 2, NO2: 1 }], [R.n2o4, 0.36, 4, { N2O4: 0.4, NO2: 0.8 }], [R.n2o4, 0.36, 0.5, { N2O4: 0.1, NO2: 0.1 }],
      [R.pcl5, 0.1, 2, { PCl5: 1, PCl3: 0.4, Cl2: 0.4 }], [R.pcl5, 0.1, 5, { PCl5: 1, PCl3: 1, Cl2: 1 }], [R.so3, 40, 2, { SO2: 0.4, O2: 0.4, SO3: 0.8 }]],
    resuelve: [[R.n2o4, 0.36, 4, { N2O4: 1.2, NO2: 1 }], [R.pcl5, 0.1, 10, { PCl5: 2, PCl3: 1, Cl2: 1 }], [R.so3, 40, 5, { SO2: 1, O2: 0.5, SO3: 2 }]],
  };
  function qMoles(rng, banco = 'ahoraTu') {
    const [ec, K, V, mol] = rng.elegir(QMOL[banco] || QMOL.ahoraTu), e = MQ.leer(ec), r = MQ.constante(ec, { moles: mol, V }), val = Object.fromEntries(Object.entries(r.conc).map(([k, x]) => [k, red(x)]));
    const xs = [...e.reactivos, ...e.productos], lm = []; xs.forEach((x, i) => lm.push(i === 0 ? '' : i === xs.length - 1 ? ' y ' : ', ', `${fmtS(mol[x.sp])} mol de ${S(x.sp)}`));
    const qm = red(r.conMoles), divs = xs.map(x => `${conc(x.sp)} = ${fmtS(mol[x.sp])} / ${fmtS(V)} = ${fmtS(val[x.sp])}`).join(';   ');
    const P = pasosQ(ec, val, K, [paso('datos', 'Dan moles, no concentraciones: cada una se divide entre el volumen.', [divs, ' mol/L'])]);
    return { correcta: opQ(P.q, P.s), clave: opQ(P.q, P.s), _datos: { ec, K, V, mol },
      enunciado: ['En ', v('V', `${fmtS(V)} L`), ' hay ', ...lm, `. Para ${mostrar(ec)}, `, v('f', `Kc = ${fmtS(K)}`), '.'],
      pregunta: ['¿Cuánto vale Q y hacia dónde avanza la mezcla?'], datos: [D.cV, D.q, D.qk],
      errores: erroresQ(ec, val, K, [err('CON', opQ(qm, MQ.sentido(qm, K)), `Bien la cuenta con exponentes. Pero pusiste los moles como si fueran concentraciones y Q sale ${fmtS(qm)}: antes hay que dividir cada uno entre ${fmtS(V)} L.`)]),
      solucion: [[`Primero las concentraciones, dividiendo los moles entre ${fmtS(V)} L; con ellas se arma Q y se compara con Kc = ${fmtS(K)}.`], P.solucion[1]], pasos: P.pasos, respuesta: [`Q = ${fmtS(P.q)}: ${HACIA[P.s]}`] };
  }

  // =====================================================================================================================
  // ---- Idea 4: la tabla de equilibrio y el grado de reacción ----
  // Un reactivo solo al inicio: [ecuación, c inicial, lo que queda, producto por el que se pregunta].
  const TABLA = {
    ahoraTu: [[R.n2o4, 0.5, 0.3, 'NO2'], [R.n2o4, 0.8, 0.65, 'NO2'], [R.n2o4, 1, 0.6, 'NO2'], [R.hid, 1, 0.8, 'H2'], [R.hid, 0.6, 0.4, 'I2'], [R.so3d, 0.8, 0.5, 'O2'], [R.nh3d, 1, 0.6, 'H2'], [R.nh3d, 0.5, 0.3, 'N2']],
    resuelve: [[R.n2o4, 0.4, 0.25, 'NO2'], [R.nocl, 1, 0.7, 'Cl2'], [R.so3d, 0.6, 0.2, 'SO2']],
  };
  const frac = (a, b) => (a === b ? '' : b === 1 ? ` · ${a}` : ` · ${a}/${b}`);
  function tablaAvance(rng, banco = 'ahoraTu') {
    const [ec, c0, c, sp] = rng.elegir(TABLA[banco] || TABLA.ahoraTu), e = MQ.leer(ec), Rx = e.reactivos[0], Px = e.productos.find(y => y.sp === sp), a = Rx.coef, b = Px.coef;
    const gasto = red(c0 - c), x = red(gasto * b / a);
    return { correcta: molL(x), clave: num(fmtS(x)), _datos: { ec, c0, c, sp },
      enunciado: [`${mostrar(ec)} empieza con `, v('o', molL(c0)), ` de ${S(Rx.sp)} y nada de productos. En el equilibrio quedan `, v('o', molL(c)), ` de ${S(Rx.sp)}.`],
      pregunta: [`¿Cuánto vale ${conc(sp)} en el equilibrio?`], datos: [D.coef],
      errores: [a !== b ? errN('EQ5', gasto, 'mol/L', t => `Bien lo que reaccionó: ${t}. Pero el producto no sube lo mismo: por cada ${a} de ${S(Rx.sp)} ${b === 1 ? 'se forma' : 'se forman'} ${b} de ${S(sp)}.`) : null,
        errN('QM-QUEDA', c, 'mol/L', t => `Bien que miras el equilibrio. Pero ${t} es lo que queda de ${S(Rx.sp)}; el producto sale de lo que reaccionó, ${fmtS(gasto)} mol/L.`),
        a !== b ? errN('QM-COEF-INV', gasto * a / b, 'mol/L', t => `Bien lo que reaccionó y los coeficientes. Pero la proporción va al revés: con ${a}/${b} sale ${t}; son ${b} de ${S(sp)} por cada ${a} de ${S(Rx.sp)}.`) : null,
        errN('QM-TODO', c0 * b / a, 'mol/L', t => `Bien la proporción de los coeficientes. Pero la aplicas a todo lo que había y sale ${t}: solo reaccionaron ${fmtS(gasto)} mol/L.`),
        errN('QM-RESTA-PROD', Math.abs(c0 - x) > 1e-9 ? Math.abs(c0 - x) : NaN, 'mol/L', t => `Bien lo que se formó. Pero lo restaste del inicio y sale ${t}: el producto empezó en cero y solo sube.`),
        a === b ? errN('QM-DOBLE', gasto * 2, 'mol/L', t => `Bien lo que reaccionó. Pero lo duplicas y sale ${t}: aquí ${S(Rx.sp)} y ${S(sp)} tienen el mismo coeficiente.`) : null],
      solucion: [[`Reaccionó lo que falta de ${S(Rx.sp)}, y el producto sube en la proporción de los coeficientes: ${b} de ${S(sp)} por cada ${a} de ${S(Rx.sp)}.`], [a === b ? `${fmtS(c0)} − ${fmtS(c)} = ` : `(${fmtS(c0)} − ${fmtS(c)})${frac(b, a)} = `, v('o', molL(x))]],
      pasos: [paso('pide', `Piden la concentración de ${S(sp)} cuando la mezcla llega al equilibrio.`),
        paso('datos', ['Fila de inicio: ', v('o', molL(c0)), ` de ${S(Rx.sp)} y cero de productos. Fila de equilibrio: quedan `, v('o', molL(c)), '.']),
        paso('regla', `Fila de cambio: lo que baja el reactivo y lo que suben los productos van como los coeficientes, ${a} de ${S(Rx.sp)} por ${b} de ${S(sp)}.`),
        paso('cuentas', 'Primero lo que reaccionó; después, la proporción.', [`${fmtS(c0)} − ${fmtS(c)} = ${fmtS(gasto)};   ${fmtS(gasto)}${frac(b, a) || ' · 1'} = `, v('o', molL(x))]),
        paso('sentido', `El producto empezó en cero y solo puede subir; el reactivo no se acabó: quedan ${fmtS(c)} mol/L.`)],
      respuesta: [`${conc(sp)} = `, v('o', molL(x))] };
  }
  // El grado de reacción desde el producto que se midió: [ecuación, c inicial, producto, su concentración de equilibrio].
  const ALFA = {
    ahoraTu: [[R.n2o4, 0.5, 'NO2', 0.4], [R.n2o4, 0.8, 'NO2', 0.32], [R.n2o4, 0.25, 'NO2', 0.3], [R.n2o4, 2, 'NO2', 1], [R.hid, 1, 'H2', 0.1], [R.hid, 0.8, 'I2', 0.2], [R.pcl5, 0.5, 'PCl3', 0.15], [R.nh3d, 1, 'H2', 0.6]],
    resuelve: [[R.n2o4, 0.4, 'NO2', 0.24], [R.so3d, 0.5, 'O2', 0.1], [R.pcl5, 0.8, 'Cl2', 0.2]],
  };
  function alfaTabla(rng, banco = 'ahoraTu') {
    const [ec, c0, sp, cp] = rng.elegir(ALFA[banco] || ALFA.ahoraTu), e = MQ.leer(ec), Rx = e.reactivos[0], Px = e.productos.find(y => y.sp === sp), a = Rx.coef, b = Px.coef;
    const gasto = red(cp * a / b), al = red(gasto / c0), E = (id, x, f) => (Number.isFinite(x) && x > 0 && Math.abs(x - al) > 1e-9 ? err(id, `α = ${fmtS(x)}`, f(fmtS(x)), num(fmtS(x))) : null);
    return { correcta: `α = ${fmtS(al)}`, clave: num(fmtS(al)), _datos: { ec, c0, sp, cp },
      enunciado: [`${mostrar(ec)} empieza con `, v('o', molL(c0)), ` de ${S(Rx.sp)} y nada de productos. En el equilibrio, ${conc(sp)} = `, v('o', molL(cp)), '.'],
      pregunta: [`¿Cuál es el grado de reacción α del ${S(Rx.sp)}?`], datos: [D.coef, D.alfa],
      errores: [a !== b ? E('QM-COEF', cp / c0, t => `Bien que divides entre lo que había. Pero ${fmtS(cp)} mol/L es el producto: lo que reaccionó de ${S(Rx.sp)} es ${fmtS(gasto)} mol/L. Sin esa proporción sale ${t}.`) : null,
        E('QM-QUEDA-FRAC', 1 - al, t => `Bien la tabla. Pero ${t} es la fracción que queda sin reaccionar; α es la fracción que reaccionó.`),
        E('GRA', c0 / gasto, t => `Bien lo que reaccionó, ${fmtS(gasto)} mol/L. Pero la división va al revés y sale ${t}: un grado de reacción nunca pasa de 1.`),
        E('QM-X', gasto, t => `Bien lo que reaccionó: ${t} mol/L. Pero eso es una concentración; α es la fracción: falta dividir entre los ${fmtS(c0)} mol/L del inicio.`),
        a !== b ? E('QM-COEF-INV', cp * b / a / c0, t => `Bien que usas los coeficientes y divides entre el inicio. Pero la proporción va al revés: así sale ${t}.`) : E('QM-MITAD', al / 2, t => `Bien la fracción. Pero la partes entre 2 y sale ${t}: aquí los coeficientes son iguales.`)],
      solucion: [[`Del producto se saca cuánto ${S(Rx.sp)} reaccionó (${a} por cada ${b} de ${S(sp)}), y eso se divide entre lo que había.`], [`${fmtS(cp)}${frac(a, b)} = ${fmtS(gasto)} mol/L;   α = ${fmtS(gasto)} / ${fmtS(c0)}`, ig(al, fmtS(al)), fmtS(al)]],
      pasos: [paso('pide', `Piden α: qué fracción del ${S(Rx.sp)} del inicio llegó a reaccionar.`),
        paso('regla', 'α es lo que reaccionó entre lo que había. Lo que reaccionó sale del producto, con la proporción de los coeficientes.', ['α = lo que reaccionó / lo que había']),
        paso('cuentas', `Por cada ${b} de ${S(sp)} reaccionaron ${a} de ${S(Rx.sp)}.`, [`${fmtS(cp)}${frac(a, b) || ' · 1'} = ${fmtS(gasto)} mol/L;   α = ${fmtS(gasto)} / ${fmtS(c0)}`, ig(al, fmtS(al)), fmtS(al)]),
        paso('sentido', `α está entre 0 y 1: reaccionó el ${fmtS(al * 100)} % y queda el ${fmtS(100 - al * 100)} %.`)],
      respuesta: [`α = ${fmtS(al)}`] };
  }
  // Kc desde la concentración inicial y α: [ecuación, c inicial, α].
  const KALFA = {
    ahoraTu: [[R.n2o4, 0.5, 0.2], [R.n2o4, 0.4, 0.375], [R.n2o4, 0.5, 0.4], [R.n2o4, 0.25, 0.2], [R.so3d, 0.8, 0.5], [R.nocl, 1, 0.3], [R.pcl5, 0.6, 0.5], [R.hid, 1, 0.2], [R.hid, 0.8, 0.5]],
    resuelve: [[R.n2o4, 2, 0.1], [R.so3d, 1, 0.2], [R.nocl, 1, 0.2]],
  };
  function kcAlfa(rng, banco = 'ahoraTu') {
    const [ec, c0, al] = rng.elegir(KALFA[banco] || KALFA.ahoraTu), e = MQ.leer(ec), Rx = e.reactivos[0], a = Rx.coef, x = red(c0 * al);
    const val = { [Rx.sp]: red(c0 - x) }, sinCoef = { [Rx.sp]: red(c0 - x) }, sinResta = { [Rx.sp]: c0 };
    for (const p of e.productos) { val[p.sp] = red(x * p.coef / a); sinCoef[p.sp] = x; sinResta[p.sp] = val[p.sp]; }
    const K = red(MQ.cociente(ec, val)), fila = [...e.reactivos, ...e.productos].map(y => `${conc(y.sp)} = ${fmtS(val[y.sp])}`).join(';   ');
    const alfas = { [Rx.sp]: 1 - al }; for (const p of e.productos) alfas[p.sp] = al * p.coef / a;
    return { correcta: fmtS(K), clave: num(fmtS(K)), _datos: { ec, c0, al },
      enunciado: [`${mostrar(ec)} empieza con `, v('o', molL(c0)), ` de ${S(Rx.sp)} y nada de productos. En el equilibrio, su grado de reacción es α = ${fmtS(al)}.`],
      pregunta: ['¿Cuánto vale Kc?'], datos: [D.alfa, D.coef, D.kc],
      errores: [errN('QM-SIN-RESTA', MQ.cociente(ec, sinResta), '', t => `Bien los productos. Pero abajo dejaste los ${fmtS(c0)} mol/L del inicio y sale ${t}: en el equilibrio quedan ${fmtS(val[Rx.sp])} mol/L de ${S(Rx.sp)}.`),
        errN('EQ5', MQ.cociente(ec, sinCoef), '', t => `Bien lo que reaccionó, ${fmtS(x)} mol/L. Pero cada producto sube según su coeficiente: poniendo ${fmtS(x)} en todos sale ${t}.`),
        errN('QM-EXP', sinExp(ec, val), '', t => `Bien la tabla de equilibrio. Pero en Kc faltan los exponentes: sin ellos sale ${t}.`),
        errN('QM-ALFA-SOLA', MQ.cociente(ec, alfas), '', t => `Bien las fracciones. Pero Kc lleva concentraciones: con α y 1 − α, sin multiplicar por los ${fmtS(c0)} mol/L, sale ${t}.`),
        errN('QM-INV', 1 / K, '', t => `Bien la tabla de equilibrio. Pero armaste Kc con el reactivo arriba: así sale ${t}.`)],
      solucion: [[`Reacciona ${fmtS(c0)} · ${fmtS(al)} = ${fmtS(x)} mol/L de ${S(Rx.sp)}; con los coeficientes sale la fila de equilibrio, y con ella, Kc.`], [`Kc = ${cuenta(ec, val)}`, ig(K, fmtS(K)), v('f', fmtS(K))]],
      pasos: [paso('pide', 'Piden Kc. No dan las concentraciones de equilibrio: hay que armarlas con la tabla.'),
        paso('regla', 'Lo que reacciona es α por lo que había. El reactivo pierde eso y cada producto gana según su coeficiente.', [`reacciona: ${fmtS(c0)} · ${fmtS(al)} = ${fmtS(x)} mol/L`]),
        paso('datos', 'La fila de equilibrio, en mol/L:', [fila]),
        paso('cuentas', 'Con esa fila se arma Kc: productos arriba, reactivo abajo, con exponentes.', [`Kc = ${cuenta(ec, val)}`, ig(K, fmtS(K)), v('f', fmtS(K))]),
        paso('sentido', `Queda reactivo: ${fmtS(val[Rx.sp])} mol/L de ${S(Rx.sp)}, el ${fmtS(100 - al * 100)} % de lo que había.`)],
      respuesta: ['Kc = ', v('f', fmtS(K))] };
  }

  // =====================================================================================================================
  // ---- Idea 5: Kp y presiones parciales ----
  const PRES = {
    ahoraTu: [[R.n2o4, { N2O4: 0.4, NO2: 0.8 }], [R.n2o4, { N2O4: 1.5, NO2: 3 }], [R.n2o4, { N2O4: 0.8, NO2: 0.4 }], [R.so3, { SO2: 0.5, O2: 0.25, SO3: 1 }], [R.pcl5, { PCl5: 1, PCl3: 0.5, Cl2: 0.5 }],
      [R.pcl5, { PCl5: 0.4, PCl3: 0.6, Cl2: 0.6 }], [R.nh3, { N2: 1, H2: 2, NH3: 4 }], [R.hi, { H2: 0.2, I2: 0.2, HI: 1.6 }]],
    resuelve: [[R.n2o4, { N2O4: 2.5, NO2: 0.5 }], [R.nocl, { NOCl: 0.5, NO: 1, Cl2: 0.2 }], [R.metanol, { CO: 2, H2: 0.5, CH3OH: 1 }]],
  };
  const kpDirecta = (rng, banco) => kDirecta(rng, banco, true);
  // De Kc a Kp: [ecuación, Kc, temperatura en °C]. R·T sale redondo con 227 °C (41), 727 °C (82) y 127 °C (32,8).
  const KPKC = {
    ahoraTu: [[R.n2o4, 0.5, 127], [R.n2o4, 0.2, 227], [R.pcl5, 0.04, 227], [R.so3, 61.5, 227], [R.pcl5, 0.12, 727], [R.nh3d, 0.002, 227], [R.carbon, 0.05, 727], [R.nocl, 0.5, 227], [R.so3, 20.5, 227]],
    resuelve: [[R.pcl5, 0.5, 727], [R.so3, 120, 727], [R.n2o4, 0.1, 727]],
  };
  function kpDeKc(rng, banco = 'ahoraTu') {
    const [ec, Kc, tc] = rng.elegir(KPKC[banco] || KPKC.ahoraTu), T = tc + 273, r = MQ.kp(ec, Kc, T), dn = r.deltaN, RT = red(r.RT), x = red(r.valor), e = MQ.leer(ec);
    const g = l => l.filter(y => y.estado === 'g').reduce((s, y) => s + y.coef, 0), np = g(e.productos), nr = g(e.reactivos), hayPuro = [...e.reactivos, ...e.productos].some(y => !entra(y));
    const pot = n => (n === 1 ? '' : SUP[n]), como = dn > 0 ? `${fmtS(Kc)} · ${fmtS(RT)}${pot(dn)}` : `${fmtS(Kc)} / ${fmtS(RT)}${pot(-dn)}`;
    const todos = l => l.reduce((s, y) => s + y.coef, 0), dnPuros = todos(e.productos) - todos(e.reactivos);
    return { correcta: fmtS(x), clave: num(fmtS(x)), escala: 1e5, _datos: { ec, Kc, tc },
      enunciado: [`Para ${mostrar(ec)}, `, v('f', `Kc = ${fmtS(Kc)}`), ' a ', v('h', `${tc} °C`), '.'],
      pregunta: ['¿Cuánto vale Kp a esa temperatura?'], datos: [D.kpkc, D.dn, D.kel],
      errores: [errN('QM-KP', r.errores.sinDeltaN, '', t => `Bien que Kc y Kp miden el mismo equilibrio. Pero solo valen igual si Δn es 0; aquí Δn = ${fmt(dn, 0)} y Kp no puede ser ${t}.`),
        errN('QM-DN', r.errores.signo, '', t => `Bien R · T = ${fmtS(RT)}. Pero Δn es productos menos reactivos, ${np} − ${nr}: con el signo al revés sale ${t}.`),
        errN('U-CELSIUS', Kc * Math.pow(MQ.R * tc, dn), '', t => `Bien Δn = ${fmt(dn, 0)}. Pero T va en kelvin: con los ${tc} °C sin sumar 273 sale ${t}.`),
        errN('QM-DN-LADO', r.errores.soloProductos, '', t => `Bien R · T = ${fmtS(RT)}. Pero Δn no es solo los moles de gas de los productos: restando los de los reactivos da ${fmt(dn, 0)}; con ${np} sale ${t}.`),
        hayPuro && dnPuros !== dn ? errN('EQ13', Kc * Math.pow(RT, dnPuros), '', t => `Bien la fórmula. Pero en Δn solo se cuentan los gases: contando también el sólido sale ${t}.`) : null,
        Math.abs(dn) > 1 ? errN('QM-SIN-POTENCIA', Kc * Math.pow(RT, Math.sign(dn)), '', t => `Bien R · T y el sentido de la cuenta. Pero falta elevar a Δn = ${fmt(dn, 0)}: con R · T sin potencia sale ${t}.`) : null],
      solucion: [[`Δn = ${np} − ${nr} = ${fmt(dn, 0)}, T = ${tc} + 273 = ${T} K y R · T = 0,082 · ${T} = ${fmtS(RT)}. ${dn > 0 ? 'Con Δn positivo, R · T multiplica.' : 'Con Δn negativo, R · T divide.'}`], [`Kp = ${como}`, ig(x, fmtS(x)), v('f', fmtS(x))]],
      pasos: [paso('pide', 'Piden Kp, la constante del mismo equilibrio escrita con presiones parciales.'),
        paso('regla', 'De Kc a Kp se multiplica por R · T elevado a Δn: los moles de gas de los productos menos los de los reactivos.', ['Kp = Kc · (R · T) elevado a Δn']),
        paso('datos', 'Primero Δn y la temperatura en kelvin.', [`Δn = ${np} − ${nr} = ${fmt(dn, 0)};   T = ${tc} + 273 = ${T} K;   R · T = 0,082 · ${T} = ${fmtS(RT)}`]),
        paso('cuentas', dn > 0 ? 'Δn es positivo: R · T queda multiplicando.' : 'Δn es negativo: R · T queda dividiendo.', [`Kp = ${como}`, ig(x, fmtS(x)), v('f', fmtS(x))]),
        paso('sentido', dn > 0 ? 'Hay más moles de gas en los productos: Kp sale mayor que Kc.' : 'Hay menos moles de gas en los productos: Kp sale menor que Kc.')],
      respuesta: ['Kp = ', v('f', fmtS(x))] };
  }
  // Kp desde los moles de cada gas y la presión total: [ecuación, moles de equilibrio, presión total en atm].
  const PTOT = {
    ahoraTu: [[R.n2o4, { N2O4: 1, NO2: 1 }, 4], [R.n2o4, { N2O4: 0.6, NO2: 0.4 }, 2], [R.n2o4, { N2O4: 3, NO2: 1 }, 2], [R.pcl5, { PCl5: 2, PCl3: 1, Cl2: 1 }, 2], [R.pcl5, { PCl5: 1, PCl3: 2, Cl2: 2 }, 10],
      [R.so3, { SO2: 1, O2: 1, SO3: 2 }, 2], [R.nocl, { NOCl: 2, NO: 2, Cl2: 1 }, 10]],
    resuelve: [[R.n2o4, { N2O4: 2, NO2: 2 }, 3], [R.pcl5, { PCl5: 3, PCl3: 1, Cl2: 1 }, 10], [R.so3, { SO2: 2, O2: 1, SO3: 2 }, 10]],
  };
  function parcialTotal(rng, banco = 'ahoraTu') {
    const [ec, mol, P] = rng.elegir(PTOT[banco] || PTOT.ahoraTu), e = MQ.leer(ec), xs = [...e.reactivos, ...e.productos], nt = red(xs.reduce((s, y) => s + mol[y.sp], 0));
    const fr = {}, p = {}, todoP = {}; for (const y of xs) { fr[y.sp] = mol[y.sp] / nt; p[y.sp] = red(fr[y.sp] * P); todoP[y.sp] = P; }
    const K = red(MQ.cociente(ec, p)), lm = []; xs.forEach((y, i) => lm.push(i === 0 ? '' : i === xs.length - 1 ? ' y ' : ', ', `${fmtS(mol[y.sp])} mol de ${S(y.sp)}`));
    const parc = xs.map(y => `${pres(y.sp)} = ${fmtS(mol[y.sp])}/${fmtS(nt)} · ${fmtS(P)}${ig(fr[y.sp] * P, fmtS(p[y.sp]))}${fmtS(p[y.sp])} atm`).join(';   ');
    return { correcta: fmtS(K), clave: num(fmtS(K)), _datos: { ec, mol, P },
      enunciado: [`En el equilibrio de ${mostrar(ec)} hay `, ...lm, ', y la presión total es ', v('p', atm(P)), '.'],
      pregunta: ['¿Cuánto vale Kp?'], datos: [D.parcial, D.kp],
      errores: [errN('CON', MQ.cociente(ec, mol), '', t => `Bien productos entre reactivos, con exponentes. Pero usaste los moles como si fueran presiones y sale ${t}: cada gas tiene su presión parcial.`),
        errN('QM-FRACCION', MQ.cociente(ec, fr), '', t => `Bien las fracciones de cada gas. Pero falta multiplicarlas por la presión total: solo con las fracciones sale ${t}.`),
        errN('QM-TOTAL', MQ.cociente(ec, todoP), '', t => `Bien la forma de Kp. Pero pusiste la presión total en lugar de la de cada gas y sale ${t}: las parciales se reparten los ${fmtS(P)} atm.`),
        errN('QM-EXP', sinExp(ec, p), '', t => `Bien las presiones parciales. Pero en Kp faltan los exponentes: sin ellos sale ${t}.`),
        errN('QM-INV', 1 / K, '', t => `Bien las presiones parciales. Pero armaste Kp con los reactivos arriba: así sale ${t}.`)],
      solucion: [[`Hay ${fmtS(nt)} mol de gas; la presión parcial de cada uno es su fracción por ${fmtS(P)} atm: ${enumera(xs.map(y => `${fmtS(p[y.sp])} atm de ${S(y.sp)}`)).join('')}. Con ellas, Kp.`], [`Kp = ${cuenta(ec, p)}`, ig(K, fmtS(K)), v('f', fmtS(K))]],
      pasos: [paso('pide', 'Piden Kp. Dan moles y la presión total: faltan las presiones parciales.'),
        paso('regla', 'La presión total se reparte según los moles: la presión parcial de un gas es su fracción de los moles por la presión total.', ['presión parcial = fracción de los moles · presión total']),
        paso('datos', `Moles de gas en total: ${fmtS(nt)}.`, [parc]),
        paso('cuentas', 'Con las presiones parciales se arma Kp, con sus exponentes.', [`Kp = ${cuenta(ec, p)}`, ig(K, fmtS(K)), v('f', fmtS(K))]),
        paso('sentido', 'Las presiones parciales suman la presión total: la cuenta usa todo el gas una sola vez.')],
      respuesta: ['Kp = ', v('f', fmtS(K))] };
  }

  // =====================================================================================================================
  // ---- Idea 6: Le Chatelier ----
  const LADO = { directa: 'Hacia los productos', inversa: 'Hacia los reactivos', equilibrio: 'No se desplaza' };
  const molesGas = ec => { const e = MQ.leer(ec), g = l => l.filter(y => y.estado === 'g').reduce((s, y) => s + y.coef, 0); return [g(e.reactivos), g(e.productos)]; };
  // Hacia dónde va la mezcla al cambiar el volumen: sale de Δn (el motor de la escena lo comprueba con perturbar).
  const porVolumen = (ec, comprime) => { const dn = MQ.deltaN(ec); return dn === 0 ? 'equilibrio' : (dn < 0) === comprime ? 'directa' : 'inversa'; };
  const VOLS = {
    ahoraTu: [[R.so3, true], [R.so3, false], [R.nh3, true], [R.n2o4, true], [R.n2o4, false], [R.pcl5, true], [R.hi, true], [R.carbon, true], [R.cal, false], [R.metanol, false], [R.co, false]],
    resuelve: [[R.nocl, true], [R.nh3, false], [R.no, true], [R.fe, true]],
  };
  function volumen(rng, banco = 'ahoraTu') {
    const [ec, comprime] = rng.elegir(VOLS[banco] || VOLS.ahoraTu), s = porVolumen(ec, comprime), [nr, np] = molesGas(ec), e = MQ.leer(ec), puro = [...e.reactivos, ...e.productos].find(y => !entra(y));
    const op = (lado, k) => `${LADO[lado]}; Kc ${k}`, otra = s === 'directa' ? 'inversa' : 'directa', menos = nr < np ? 'los reactivos' : 'los productos', mas = nr < np ? 'los productos' : 'los reactivos';
    const cuentaG = `${nr} ${nr === 1 ? 'mol' : 'moles'} de gas en los reactivos y ${np} en los productos`;
    return { correcta: op(s, 'no cambia'), clave: op(s, 'no cambia'), _datos: { ec, comprime },
      enunciado: [`${mostrar(ec)} está en equilibrio en una jeringa cerrada. Se ${comprime ? 'reduce el volumen a la mitad' : 'duplica el volumen'}, sin cambiar la temperatura.`],
      pregunta: ['¿Hacia dónde se desplaza el equilibrio y qué pasa con Kc?'], datos: [D.vol, D.solo],
      errores: [s !== 'equilibrio' ? err('QM-VOL-INV', op(otra, 'no cambia'), `Bien que Kc no cambia y que cuentas el gas: ${cuentaG}. Pero al ${comprime ? 'comprimir' : 'expandir'} va hacia el lado con ${comprime ? 'menos' : 'más'} moles de gas: ${comprime ? menos : mas}.`)
        : err('QM-VOL-INV', op('directa', 'no cambia'), `Bien que Kc no cambia. Pero hay ${cuentaG}: con los mismos moles de gas a cada lado, cambiar el volumen no desplaza.`),
        s !== 'equilibrio' ? err('EQ11', op('equilibrio', 'no cambia'), `Bien que Kc no cambia. Pero las concentraciones sí: hay ${cuentaG}, Q deja de valer Kc y la mezcla se mueve.`)
          : err('EQ14', op('inversa', 'no cambia'), `Bien que Kc no cambia. Pero aquí hay ${cuentaG}: todas las concentraciones cambian igual, Q sigue valiendo Kc y nada se desplaza.`),
        err('EQ10', op(s, comprime ? 'aumenta' : 'disminuye'), `Bien ${s === 'equilibrio' ? 'que no se desplaza' : 'el sentido'}. Pero Kc solo cambia con la temperatura, y aquí no cambió.`),
        err('EQ10', op(s === 'equilibrio' ? 'directa' : otra, comprime ? 'disminuye' : 'aumenta'), `Bien que miras el volumen. Pero Kc solo cambia con la temperatura, y el sentido sale de contar el gas: ${cuentaG}.`),
      ],
      solucion: [[`Hay ${cuentaG}${puro ? ' (lo que no es gas no se cuenta)' : ''}. ${s === 'equilibrio' ? 'Con lo mismo a cada lado, el volumen no desplaza' : `Al ${comprime ? 'comprimir' : 'expandir'}, la mezcla va hacia el lado con ${comprime ? 'menos' : 'más'} moles de gas`}; Kc no cambia.`], [op(s, 'no cambia')]],
      pasos: [paso('pide', 'Piden el sentido del desplazamiento y qué le pasa a Kc.'),
        paso('datos', `Cuento solo los gases: ${cuentaG}${puro ? '; lo que no es gas no cuenta' : ''}.`),
        paso('regla', 'Al comprimir, la mezcla va hacia el lado con menos moles de gas; al expandir, hacia el lado con más. Kc solo cambia con la temperatura.'),
        paso('aplica', s === 'equilibrio' ? 'Hay los mismos moles de gas a cada lado: el volumen no desplaza este equilibrio.' : `Aquí se ${comprime ? 'comprime' : 'expande'}: la mezcla va hacia ${comprime ? menos : mas}.`),
        paso('sentido', s === 'equilibrio' ? 'Todas las concentraciones cambian en la misma proporción arriba y abajo de Q: Q sigue igual a Kc.' : `Así el número de moles de gas ${comprime ? 'baja' : 'sube'} y Q vuelve a valer Kc.`)],
      respuesta: [op(s, 'no cambia')] };
  }
  // ΔH en kJ/mol (valores de libro, redondeados): [ecuación, ΔH, calentar].
  const DH = { [R.n2o4]: 57, [R.nh3]: -92, [R.so3]: -198, [R.pcl5]: 88, [R.cal]: 178, [R.metanol]: -91, [R.no]: 180, [R.hi]: -10, [R.nh3d]: 92, [R.so3d]: 198 };
  const TEMPS = {
    ahoraTu: [[R.n2o4, true], [R.n2o4, false], [R.nh3, true], [R.nh3, false], [R.so3, true], [R.pcl5, false], [R.cal, true], [R.metanol, true], [R.no, false]],
    resuelve: [[R.pcl5, true], [R.so3, false], [R.no, true], [R.metanol, false]],
  };
  const signo = x => (x > 0 ? `+${x}` : `−${-x}`);
  // Al cambiar la temperatura: hacia dónde va y qué hace Kc (lo decide van 't Hoff, en el motor de la escena).
  const porTemperatura = (ec, calienta) => { const k2 = MQ.vantHoff(1, 400, DH[ec] * 1000, calienta ? 450 : 350); return k2 > 1 ? 'directa' : 'inversa'; };
  function temperatura(rng, banco = 'ahoraTu') {
    const [ec, calienta] = rng.elegir(TEMPS[banco] || TEMPS.ahoraTu), dH = DH[ec], s = porTemperatura(ec, calienta), otra = s === 'directa' ? 'inversa' : 'directa';
    const kDe = l => (l === 'directa' ? 'aumenta' : 'disminuye'), op = (k, lado) => `Kc ${k}; ${LADO[lado].toLowerCase()}`, endo = dH > 0, ab = endo ? 'absorbe' : 'libera';
    return { correcta: op(kDe(s), s), clave: op(kDe(s), s), _datos: { ec, dH, calienta },
      enunciado: [`${mostrar(ec)} tiene ΔH = ${signo(dH)} kJ/mol. La mezcla en equilibrio se `, v('h', calienta ? 'calienta' : 'enfría'), ', a volumen fijo.'],
      pregunta: ['¿Qué pasa con Kc y hacia dónde se desplaza el equilibrio?'], datos: [D.dH, D.calor, D.solo],
      errores: [err(calienta ? 'EQ8' : 'QM-FRIO-INV', op(kDe(otra), otra), `Bien que la temperatura cambia Kc. Pero la reacción directa ${ab} calor: al ${calienta ? 'calentar' : 'enfriar'} se favorece el sentido que ${calienta ? 'absorbe' : 'libera'} calor, ${calienta === endo ? 'el directo' : 'el inverso'}.`),
        err('EQ9', op('no cambia', s), 'Bien el sentido. Pero la temperatura es justo lo único que cambia Kc: la mezcla se desplaza porque Kc pasó a valer otro número.'),
        err('EQ9', op('no cambia', 'equilibrio'), 'Bien que las concentraciones no cambian en el primer instante. Pero Kc sí cambia con la temperatura, y la mezcla tiene que avanzar hasta el valor nuevo.'),
        err('QM-K-CONTRA', op(kDe(otra), s), `Bien el sentido. Pero Kc acompaña al desplazamiento: si la mezcla va ${LADO[s].toLowerCase()}, es porque Kc ${kDe(s)}.`)],
      solucion: [[`ΔH es ${endo ? 'positivo' : 'negativo'}: la reacción directa ${ab} calor. Al ${calienta ? 'calentar' : 'enfriar'} se favorece el sentido que ${calienta ? 'absorbe' : 'libera'} calor, que es ${calienta === endo ? 'el directo' : 'el inverso'}; Kc cambia con él.`], [op(kDe(s), s)]],
      pasos: [paso('pide', 'Piden qué le pasa a Kc y hacia dónde va la mezcla al cambiar la temperatura.'),
        paso('datos', `ΔH = ${signo(dH)} kJ/mol: la reacción directa ${ab} calor, y la inversa lo ${endo ? 'libera' : 'absorbe'}.`),
        paso('regla', 'Al calentar se favorece el sentido que absorbe calor; al enfriar, el que lo libera. La temperatura es lo único que cambia Kc.'),
        paso('aplica', `Se ${calienta ? 'calienta' : 'enfría'}: se favorece el sentido ${calienta === endo ? 'directo' : 'inverso'}, y Kc ${kDe(s)}.`),
        paso('sentido', `Q no cambió en el primer instante; lo que se movió fue Kc, y la mezcla va ${LADO[s].toLowerCase()} hasta alcanzarla.`)],
      respuesta: [op(kDe(s), s)] };
  }
  // Varios cambios sobre un equilibrio: cuáles dejan más producto. Cada cambio dice su efecto y por qué.
  const ROM = ['I', 'II', 'III'];
  const SISTEMAS = {
    ahoraTu: [[R.nh3, 'NH3', 'H2'], [R.so3, 'SO3', 'O2'], [R.n2o4, 'NO2', 'N2O4'], [R.pcl5, 'Cl2', 'PCl5'], [R.metanol, 'CH3OH', 'CO']],
    resuelve: [[R.no, 'NO', 'O2'], [R.hi, 'HI', 'H2']],
  };
  function cambiosDe(ec, prod, reac) {
    const vol = c => porVolumen(ec, c), tem = c => porTemperatura(ec, c), [nr, np] = molesGas(ec), endo = DH[ec] > 0;
    const gas = `hay ${nr} ${nr === 1 ? 'mol' : 'moles'} de gas en los reactivos y ${np} en los productos`;
    return [
      { id: 'comprimir', t: 'Comprimir la mezcla', mas: vol(true) === 'directa', por: nr === np ? `${gas}: con lo mismo a cada lado, el volumen no desplaza` : `al comprimir va al lado con menos gas, y ${gas}`, cod: 'EQ11' },
      { id: 'expandir', t: 'Aumentar el volumen', mas: vol(false) === 'directa', por: nr === np ? `${gas}: con lo mismo a cada lado, el volumen no desplaza` : `al expandir va al lado con más gas, y ${gas}`, cod: 'EQ11' },
      { id: 'calentar', t: 'Calentar', mas: tem(true) === 'directa', por: `calentar favorece el sentido que absorbe calor, y la reacción directa lo ${endo ? 'absorbe' : 'libera'}`, cod: 'EQ8' },
      { id: 'enfriar', t: 'Enfriar', mas: tem(false) === 'directa', por: `enfriar favorece el sentido que libera calor, y la reacción directa lo ${endo ? 'absorbe' : 'libera'}`, cod: 'EQ8' },
      { id: 'catalizador', t: 'Añadir un catalizador', mas: false, por: 'el catalizador acelera igual la ida y la vuelta: llega antes al mismo equilibrio', cod: 'EQ12' },
      { id: 'reactivo', t: `Añadir ${S(reac)}`, mas: true, por: `con más ${S(reac)}, Q queda menor que Kc y la mezcla avanza`, cod: 'QM-SENTIDO' },
      { id: 'inerte', t: 'Añadir argón, a volumen fijo', mas: false, por: 'el argón no cambia ninguna concentración, y Q sigue igual a Kc', cod: 'EQ14' },
    ];
  }
  // Datos de «varios-cambios»: solo los de los cambios que trae el caso (lector en frío, 11 dic).
  const DATO_CAMBIO = { comprimir: 'vol', expandir: 'vol', calentar: 'calor', enfriar: 'calor', catalizador: 'cat', reactivo: 'q', inerte: 'inerte' };
  const DATOS_CAMBIO = { vol: [D.vol], calor: [D.calor, D.dH], cat: [D.cat], q: [D.qk], inerte: [D.inerte] };
  const nomSub = s => (s.length === 0 ? 'Ninguno' : s.length === 1 ? `Solo ${ROM[s[0]]}` : s.length === 2 ? `${ROM[s[0]]} y ${ROM[s[1]]}` : 'I, II y III');
  function variosCambios(rng, banco = 'ahoraTu') {
    const [ec, prod, reac] = rng.elegir(SISTEMAS[banco] || SISTEMAS.ahoraTu), todos = cambiosDe(ec, prod, reac);
    const tres = rng.barajar(todos).slice(0, 3), ids = tres.map(c => c.id), n = tres.filter(c => c.mas).length;
    if (n < 1 || n > 2 || (ids.includes('comprimir') && ids.includes('expandir')) || (ids.includes('calentar') && ids.includes('enfriar'))) return null;
    const S0 = tres.map((c, i) => (c.mas ? i : -1)).filter(i => i >= 0), volt = i => (S0.includes(i) ? S0.filter(j => j !== i) : [...S0, i].sort());
    const por = c => `${c.t.toLowerCase()} ${c.mas ? 'sí' : 'no'} deja más moles de ${S(prod)}: ${c.por}`;
    return { correcta: nomSub(S0), clave: nomSub(S0), _datos: { ec, prod, cambios: tres.map(c => c.id), si: S0 },
      enunciado: [`${banco === 'ejemplo' ? 'En un reactor cerrado con' : 'En'} ${mostrar(ec)}, ΔH = ${signo(DH[ec])} kJ/mol. Se hace, por separado: ${tres.map((c, i) => `${ROM[i]}. ${c.t}.`).join(' ')}`],
      pregunta: [`¿Cuáles terminan con más moles de ${S(prod)}?`], datos: [...new Set(tres.map(c => DATO_CAMBIO[c.id]))].flatMap(k => DATOS_CAMBIO[k]),
      errores: [...tres.map((c, i) => err(c.cod, nomSub(volt(i)), `Bien los otros dos. Pero ${ROM[i]} ${c.mas ? 'sí' : 'no'}: ${c.por}.`)),
        S0.length !== 3 ? err('EQ14', 'I, II y III', `Bien que miras los tres. Pero ${por(tres.find(c => !c.mas))}.`) : null,
        S0.length !== 0 && S0.length !== 3 ? err('QM-NINGUNO', 'Ninguno', `Bien que desconfías. Pero ${por(tres.find(c => c.mas))}.`) : null],
      solucion: [[`Uno por uno: ${tres.map((c, i) => `${ROM[i]} ${c.mas ? 'sí' : 'no'}`).join(', ')}. Solo dejan más moles de ${S(prod)} los cambios que llevan la mezcla hacia los productos; llegar antes al equilibrio no cuenta.`], [nomSub(S0)]],
      pasos: [paso('pide', `Piden qué cambios terminan con más moles de ${S(prod)} que antes, cada uno por separado.`),
        paso('regla', 'Concentración: se compara Q con Kc. Volumen: se cuentan los moles de gas. Temperatura: manda el signo de ΔH. Catalizador y gas inerte a volumen fijo: no desplazan.'),
        ...tres.map((c, i) => paso('aplica', `${ROM[i]}. ${c.t}: ${c.mas ? 'sí' : 'no'}. ${c.por[0].toUpperCase()}${c.por.slice(1)}.`)),
        paso('sentido', `Dejar más moles de ${S(prod)} es desplazar hacia los productos; llegar antes al equilibrio no es lo mismo.`)],
      respuesta: [nomSub(S0)] };
  }

  // ---- Banco «ejemplo»: los 15 ejemplos resueltos de cada idea en la teoría (11 dic 2026). Casos propios, distintos de
  // los de «Ahora tú» (ahoraTu) y de «Así se resuelve» (resuelve): la teoría toma cada entrada por su índice
  // (EJ_PLAN en la unidad), sin azar, y su prueba comprueba que ningún enunciado sale en dos bancos.
  TABLAS.ejemplo = [{ A: [0.4, 0.3, 0.2, 0.15, 0.15, 0.15], paso: 6 }, { A: [1.6, 1.2, 0.8, 0.6, 0.5, 0.5], paso: 5 }, { A: [0.7, 0.5, 0.35, 0.25, 0.25, 0.25], paso: 4 },
    { A: [2, 1.4, 1, 0.8, 0.8, 0.8], paso: 3 }, { A: [0.3, 0.2, 0.15, 0.12, 0.1, 0.1], paso: 8 }];
  VEL.ejemplo = [[0.3, 0.6, 0.5], [0.12, 0.48, 2], [0.6, 0.3, 0.05], [0.8, 0.4, 0.25], [0.05, 0.2, 3]];
  AFIRMA.ejemplo = { si: ['El NO₂ se sigue formando tan rápido como desaparece', 'Cada N₂O₄ que se parte puede volver a formarse', 'Cada segundo se parten tantos N₂O₄ como se forman',
    'Las cantidades no cambian: las dos van al mismo ritmo', 'Quedan N₂O₄ y NO₂ mezclados, y ninguno se acaba'],
  no: [['EQ3', 'Las moléculas ya no chocan ni reaccionan entre sí', 'Bien que a simple vista nada cambia. Pero las moléculas siguen chocando y reaccionando en los dos sentidos, al mismo ritmo.'],
    ['EQ1', 'Ya hay tantos moles de N₂O₄ como moles de NO₂', 'Bien que algo se iguala. Pero son las dos velocidades: las cantidades solo quedan fijas, y casi nunca son iguales.'],
    ['EQ2', 'Ahora solo se forma N₂O₄, y luego le tocará al NO₂', 'Bien que hay ida y vuelta. Pero las dos reacciones van a la vez, no por turnos.'],
    ['EQ4', 'La reacción directa se detuvo y solo sigue la inversa', 'Bien que la inversa sigue. Pero la directa también: si solo fuera una, el color seguiría cambiando.'],
    ['SEP', 'El gas pardo quedó arriba y el incoloro abajo', 'Bien que hay dos gases. Pero están mezclados en todo el recipiente, no en capas.']] };
  EQS.ejemplo = [[R.hi, { H2: 0.3, I2: 0.3, HI: 1.2 }], [R.nocl, { NOCl: 0.2, NO: 0.4, Cl2: 0.1 }], [R.nh3, { N2: 0.4, H2: 0.2, NH3: 0.08 }], [R.metanol, { CO: 0.5, H2: 0.4, CH3OH: 0.2 }],
    [R.no, { N2: 0.5, O2: 0.2, NO: 0.1 }]];
  HET.ejemplo = [[R.carbon, { C: 3, CO2: 0.25, CO: 0.5 }], [R.fe, { Fe: 1, H2O: 0.4, Fe3O4: 0.5, H2: 0.2 }], [R.agua, { CO2: 0.5, H2: 0.4, CO: 0.6, H2O: 3 }]];
  DESP.ejemplo = [[R.so3, { SO2: 0.4, O2: 0.25, SO3: 1.25 }, 'SO3'], [R.n2o4, { N2O4: 0.375, NO2: 0.3 }, 'N2O4']];
  BASES.ejemplo = [[R.hi, 16, 'invMitad'], [R.n2o4, 1.5, 'doble'], [R.so3, 6.25, 'mitad'], [R.nocl, 0.04, 'inv'], [R.nh3, 0.5, 'invDoble']];
  SENT.ejemplo = [[R.n2o4, 0.36, { N2O4: 0.1, NO2: 0.3 }], [R.hi, 16, { H2: 0.2, I2: 0.3, HI: 0.6 }], [R.so3, 4, { SO2: 0.2, O2: 0.5, SO3: 0.4 }], [R.pcl5, 0.5, { PCl5: 0.3, PCl3: 0.2, Cl2: 0.6 }],
    [R.nh3, 0.1, { N2: 1, H2: 0.5, NH3: 0.1 }]];
  AGREGA.ejemplo = [[R.so3, { SO2: 0.4, O2: 0.25, SO3: 0.8 }, 'SO2', 0.8], [R.n2o4, { N2O4: 0.09, NO2: 0.18 }, 'NO2', 0.36], [R.pcl5, { PCl5: 0.2, PCl3: 0.4, Cl2: 0.15 }, 'PCl5', 0.1],
    [R.hi, { H2: 0.3, I2: 0.3, HI: 1.2 }, 'HI', 0.6], [R.nocl, { NOCl: 0.4, NO: 0.2, Cl2: 0.1 }, 'Cl2', 0.4]];
  QMOL.ejemplo = [[R.n2o4, 0.36, 2, { N2O4: 0.4, NO2: 0.6 }], [R.hi, 16, 4, { H2: 0.4, I2: 0.8, HI: 2 }], [R.pcl5, 0.5, 2, { PCl5: 1, PCl3: 0.4, Cl2: 1 }], [R.so3, 4, 10, { SO2: 2, O2: 1, SO3: 1 }],
    [R.nocl, 0.025, 2, { NOCl: 0.8, NO: 0.2, Cl2: 0.4 }]];
  TABLA.ejemplo = [[R.n2o4, 0.6, 0.45, 'NO2'], [R.hid, 0.9, 0.5, 'I2'], [R.so3d, 1, 0.6, 'SO2'], [R.nh3d, 0.8, 0.4, 'N2'], [R.pcl5, 0.7, 0.5, 'Cl2']];
  ALFA.ejemplo = [[R.n2o4, 0.6, 'NO2', 0.3], [R.hid, 0.5, 'H2', 0.1], [R.so3d, 1, 'O2', 0.15], [R.pcl5, 0.4, 'PCl3', 0.12], [R.nh3d, 0.5, 'N2', 0.1]];
  KALFA.ejemplo = [[R.n2o4, 0.8, 0.25], [R.so3d, 0.5, 0.4], [R.hid, 0.5, 0.4], [R.nocl, 0.8, 0.5], [R.n2o4, 0.3, 0.5]];
  PRES.ejemplo = [[R.n2o4, { N2O4: 0.9, NO2: 0.6 }], [R.so3, { SO2: 0.4, O2: 0.5, SO3: 0.8 }], [R.nh3, { N2: 2, H2: 1, NH3: 0.5 }], [R.hi, { H2: 0.4, I2: 0.25, HI: 0.5 }], [R.metanol, { CO: 1, H2: 2, CH3OH: 0.4 }]];
  KPKC.ejemplo = [[R.n2o4, 0.1, 327], [R.pcl5, 0.02, 427], [R.nh3, 0.5, 327], [R.so3, 10, 527], [R.nocl, 0.01, 727]];
  PTOT.ejemplo = [[R.n2o4, { N2O4: 1, NO2: 3 }, 4], [R.pcl5, { PCl5: 1, PCl3: 2, Cl2: 1 }, 8], [R.so3, { SO2: 2, O2: 1, SO3: 3 }, 6], [R.nocl, { NOCl: 2, NO: 1, Cl2: 1 }, 4],
    [R.hi, { H2: 1, I2: 1, HI: 2 }, 4]];
  VOLS.ejemplo = [[R.pcl5, false], [R.metanol, true], [R.cal, true], [R.nocl, false], [R.agua, true]];
  TEMPS.ejemplo = [[R.hi, true], [R.nh3d, false], [R.so3d, true], [R.cal, false], [R.so3d, false]];
  SISTEMAS.ejemplo = [[R.nh3d, 'N2', 'NH3'], [R.so3d, 'O2', 'SO3'], [R.no, 'NO', 'N2'], [R.hi, 'HI', 'I2'], [R.metanol, 'CH3OH', 'H2']];

  const TIPOS_POR_IDEA = {
    'equilibrio-dinamico': ['meseta', 'velocidad-inversa', 'afirmacion'], 'kc-kp': ['kc-directa', 'heterogeneo', 'despejar', 'ecuacion-derivada'],
    'cociente-q': ['sentido', 'tras-agregar', 'q-moles'], 'grado-reaccion': ['tabla-avance', 'alfa-tabla', 'kc-alfa'],
    'presiones-kp': ['kp-directa', 'kp-de-kc', 'parcial-total'], 'le-chatelier': ['volumen', 'temperatura', 'varios-cambios'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k, l) => [t, k === l.length - 1 ? 3 : Math.min(k + 1, 2)])));
  const CONSTRUIR = { meseta, 'velocidad-inversa': velocidadInversa, afirmacion, 'kc-directa': kcDirecta, heterogeneo, despejar, 'ecuacion-derivada': ecuacionDerivada,
    sentido, 'tras-agregar': trasAgregar, 'q-moles': qMoles, 'tabla-avance': tablaAvance, 'alfa-tabla': alfaTabla, 'kc-alfa': kcAlfa,
    'kp-directa': kpDirecta, 'kp-de-kc': kpDeKc, 'parcial-total': parcialTotal, volumen, temperatura, 'varios-cambios': variosCambios };
  // Un caso con su correcta y sus errores listos (de 3 a 4, sin fuga), para la teoría y el generador.
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool);
      if (subc) return Object.assign({}, o, { errores: subc, _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) });
    }
    throw new Error(`${ID}: no se pudo armar ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga, fmt, fmtS, num, ig, red, camino, KC_HILO, KD, KI, R, DH, S, mostrar, cuenta,
    porVolumen, porTemperatura, cambiosDe, BANCOS: { TABLAS, VEL, AFIRMA, EQS, HET, DESP, BASES, SENT, AGREGA, QMOL, TABLA, ALFA, KALFA, PRES, KPKC, PTOT, VOLS, TEMPS, SISTEMAS }, MQ };
});
