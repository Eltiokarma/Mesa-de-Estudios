/*
 * Teoría de «Sucesiones y series» (algebra.sucesiones-y-series). Molde: docs/teoria.md; forma de Álgebra:
 * logica-y-conjuntos.js. Fuente: docs/teoria/matriz/algebra.json (unidad 18), expediente teoria-152-unidades
 * (Álgebra: «una lista finita admite muchas reglas; se declara o justifica el modelo») y historia-ecuaciones
 * (pp. 57–68). Errores: TAL-* nuevos (hipótesis, rutinas/teoria-algebra.md); el de la ficha es TAL-TERMINO-CERO.
 * AL34 (BA22, aₙ₊₁ leído como aₙ + 1; documentado) entra el 1 dic con la mesa er-rehacer.
 * Colores (regla 4): término aₙ naranja (c-o); índice n turquesa (c-i); suma Sₙ verde (c-d); límite L o el valor
 * al que se acerca rojo (c-h).
 * Ronda 2 (14 nov 2026): gesto directo en dos ideas (la última fila de la telescópica, el punto S₂ = 1 + r de la serie
 * geométrica), llaves en las reglas y un laboratorio de tres mesas (banda ε del límite, razón libre, progresión con
 * dos puntos). Sin arrastre, con su razón junto a cada idea: progresiones, límite, recurrencia y Gauss.
 *
 * Ficha de tarea (diseno-y-animacion):
 * Promesa · leer una sucesión como regla declarada y una serie como sucesión de sumas parciales.
 * Persona y condiciones · 5.º de secundaria, celular de gama baja a 360 px, sin audio, en el aula o en casa.
 * Resultado observable · halla términos y sumas de progresiones y recurrencias, límites simples y la suma de una geométrica.
 * Orden de atención · 1.º los puntos o la tabla · 2.º el punto o la casilla que aparece · acción: «Comprobar» · fondo: Nox.
 * Estados · juego sin tocar · casos probados · predicción elegida · revelado · paso a paso · caso nuevo · «No sé».
 * Duda que resuelve · por qué una serie con términos que tienden a cero puede no tener suma.
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const an = k => ({ sub: [{ v: 'c-o', t: 'a' }, k] }), Sn = k => ({ sub: [{ v: 'c-d', t: 'S' }, k] });
  const n = { v: 'c-i', t: 'n' }, L = { v: 'c-h', t: 'L' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let v = 0; while (v === 0) v = lo + Math.floor(r() * (hi - lo + 1)); return v; };
    return r;
  }
  function distintas(ops) {
    const vistos = new Set(), out = [];
    for (const o of ops) { const t = Kit.plano(o.texto); if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue; vistos.add(t); out.push(o); }
    return out;
  }
  const mcd = (m, k) => (k ? mcd(k, m % k) : Math.abs(m));
  // Fracción exacta como texto: fr(9, 10) → «9/10»; fr(4, 2) → «2».
  const fr = (num, den = 1) => { if (den < 0) { num = -num; den = -den; } const g = mcd(num, den) || 1; num /= g; den /= g; return den === 1 ? f(num) : `${num < 0 ? '−' : ''}${Math.abs(num)}/${den}`; };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sub = k => String(k).split('').map(c => SUB[c]).join('');
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = k => String(k).split('').map(c => SUP[c]).join('');
  const ejes = (xmax, ymin, ymax, extra) => {
    const sp = ymax - ymin, paso = sp > 60 ? 20 : sp > 25 ? 10 : sp > 10 ? 5 : sp > 4 ? 1 : 0.5;
    return Object.assign({
      x: { min: 0, max: xmax, paso: xmax > 30 ? 10 : xmax > 12 ? 2 : 1, nombre: 'n', decimales: 0, color: 'i' },
      y: { min: Math.floor(ymin / paso) * paso, max: Math.ceil(ymax / paso) * paso, paso, nombre: 'aₙ', decimales: paso < 1 ? 1 : 0, color: 'o' },
    }, extra);
  };
  // Gesto directo (docs/teoria.md §4b): manijas en coordenadas de la pieza («ejes» o «alg-tabla»), con la inversa
  // lineal de su escala. Los juegos con arrastre usan ejes de rango fijo, para que la manija no se escape.
  const invLineal = (escala, p, q) => px => p + (px - escala(p)) * (q - p) / (escala(q) - escala(p));
  const PIEZA = id => Kit.piezas[id];
  const lienzoDe = datos => { const g = PIEZA('ejes').geometria(datos); return { X: g.X, Y: g.Y, aX: invLineal(g.X, datos.x.min, datos.x.max), aY: invLineal(g.Y, datos.y.min, datos.y.max) }; };
  // «Así se resuelve» (fase 2): ejes con un paso redondo para cualquier rango (las geométricas llegan a miles), y el
  // número entre paréntesis si es negativo.
  const pasoRedondo = sp => [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(p => sp / p <= 6) || 5000;
  const ejesR = (xmax, ymin, ymax, extra = {}, y = {}) => {
    const lo = Math.min(0, ymin), hi = Math.max(0, ymax), paso = pasoRedondo(hi - lo || 1);
    return Object.assign({
      x: { min: 0, max: xmax, paso: xmax > 30 ? 10 : xmax > 12 ? 2 : 1, nombre: 'n', decimales: 0, color: 'i' },
      y: Object.assign({ min: Math.floor(lo / paso) * paso, max: Math.ceil(hi / paso) * paso || paso, paso, nombre: 'aₙ', decimales: paso < 1 ? 1 : 0, color: 'o' }, y),
    }, extra);
  };
  const par = x => (x < 0 ? `(${f(x)})` : f(x));

  // ---------- Idea 1: suma lo mismo o multiplica lo mismo, y la regla se declara ----------
  // Cambia: el tipo, a₁ y d o r · Permanece: los ejes n y aₙ · Progresa: los puntos, término a término · Se reserva:
  // el cuarto término de 2, 4, 8, que depende del modelo · Debe verse: pocos términos no fijan la regla.
  // Sin arrastre: la escala del eje cambia hasta 80 veces entre «suma» y «multiplica» (de 11 a 243), así que una manija
  // de a₁ escaparía o mediría menos de un píxel por paso. La progresión que se arrastra está en el laboratorio.
  const termino = (tipo, a1, k, m) => (tipo === 'suma' ? a1 + (m - 1) * k : a1 * k ** (m - 1));
  const progresiones = {
    id: 'progresiones',
    titulo: 'Sumar lo mismo o multiplicar',
    temas: ['Progresiones aritméticas y geométricas'],
    pieza: 'ejes',
    // Lee (fase 2): vocabulario y contexto, sin decir que tres términos admiten varias reglas (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una lista con orden', texto: ['Si en Juliaca ahorras 5 soles más cada semana, tu ahorro forma una lista: 10, 15, 20… Cada número de la lista es un término, ', an('n'), ', y su lugar en la lista es ', n, '.'] },
        { titulo: 'Dos maneras de avanzar', texto: 'Si cada término es el anterior más un número fijo d, la lista es una progresión aritmética. Si cada término es el anterior por un número fijo r, es una progresión geométrica.' },
        { titulo: 'Qué mirar', texto: 'Al jugar, cambia entre «suma k» y «multiplica por k». Compara los saltos entre puntos vecinos: ¿miden siempre lo mismo o van creciendo?' },
      ],
    },
    juega: {
      consigna: 'Elige si cada término suma lo mismo o multiplica por lo mismo, el primer término y el paso. Mira cómo se separan los puntos.',
      voz: 'Compara los saltos entre puntos vecinos.',
      controles: [
        { id: 'tipo', etiqueta: 'Regla', opciones: [{ valor: 'suma', texto: 'suma k' }, { valor: 'multiplica', texto: 'multiplica por k' }] },
        { id: 'a1', etiqueta: 'a₁', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'k', etiqueta: 'k', min: 2, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: val => {
        const ps = [1, 2, 3, 4, 5].map(m => ({ x: m, y: termino(val.tipo, val.a1, val.k, m), color: 'o' }));
        ps[4].rotulo = f(ps[4].y);
        return { datos: ejes(6, 0, Math.max(...ps.map(p => p.y)), { puntos: ps, alt: `Cinco términos: ${ps.map(p => f(p.y)).join(', ')}` }), estado: {} };
      },
      lectura: val => [an('5'), ` = ${f(termino(val.tipo, val.a1, val.k, 5))} · ${val.tipo === 'suma' ? 'diferencia' : 'razón'} ${f(val.k)}`],
      minimo: 3,
    },
    predice: (() => {
      const base = [[1, 2], [2, 4], [3, 8]];
      const datos = con => ejes(5, 0, 32, {
        puntos: [...base.map(([x, y]) => ({ x, y, color: 'o', rotulo: f(y) })), ...(con ? [{ x: 4, y: 16, color: 'd', rotulo: '16 o 14' }, { x: 4, y: 14, color: 'h', abierto: true }] : [])],
        curvas: con ? [{ puntos: [[3, 8], [4, 16]], color: 'd', discontinua: true }, { puntos: [[3, 8], [4, 14]], color: 'h', discontinua: true }] : [],
        alt: con ? 'Después de 2, 4, 8 pueden venir 16 (multiplica por 2) o 14 (las diferencias crecen de 2 en 2)' : 'Puntos 2, 4 y 8',
      });
      return {
        pregunta: 'Una sucesión empieza 2, 4, 8 y no se dice su regla. ¿Qué número sigue?',
        opciones: [
          { id: 'c', texto: 'Depende de la regla: 16 o 14 son posibles', correcta: true },
          { id: 'g', texto: '16, sin duda', error: 'TAL-PATRON', siFuera: '16 sigue si se multiplica por 2. Si las diferencias crecen de 2 en 2, sigue 14.' },
          { id: 'd', texto: '14, sin duda', error: 'TAL-PATRON', siFuera: '14 sigue si las diferencias 2, 4 crecen de 2 en 2. Multiplicando por 2, sigue 16.' },
          // Auditoría conceptual (1 dic, docs/investigacion/encargo-4/A-algebra.md, ficha A-ALG-016): 10 no queda descartado; sumando 2 y 4 por turnos sale 2, 4, 8, 10. Lo que falla es
          // asegurarlo sin conocer la regla.
          { id: 'pa', texto: '10', error: 'TAL-PA', siFuera: '10 sale con alguna regla, como sumar 2 y 4 por turnos: 2, 4, 8, 10. Es posible, pero sin conocer la regla no se puede asegurar.' },
        ],
        dibujo: { datos: datos(false), estado: {} },
        revelar: { datos: datos(true), estado: {} },
        coincide: 'Coincide: tres términos admiten varias reglas. Hay que declarar cuál.',
      };
    })(),
    mira: {
      datos: ejes(6, 0, 32, {
        puntos: [
          ...[[1, 2], [2, 4], [3, 8]].map(([x, y]) => ({ x, y, color: 'o', rotulo: f(y), desde: 1 })),
          { x: 4, y: 16, color: 'd', desde: 2 }, { x: 5, y: 32, color: 'd', rotulo: '32', desde: 2 },
          { x: 4, y: 14, color: 'h', abierto: true, desde: 3 }, { x: 5, y: 22, color: 'h', abierto: true, rotulo: '22', desde: 3 },
        ],
        curvas: [{ puntos: [[1, 2], [2, 4], [3, 8], [4, 16], [5, 32]], color: 'd', discontinua: true, desde: 2 }, { puntos: [[3, 8], [4, 14], [5, 22]], color: 'h', discontinua: true, desde: 3 }],
        alt: 'Dos continuaciones de 2, 4, 8: geométrica hasta 32 y de diferencias crecientes hasta 22',
      }),
      voz: 'Creo que hay un patrón. Antes, declaremos cuál.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tres datos: 2, 4 y 8.', ecuacion: [an('1'), ' = 2, ', an('2'), ' = 4, ', an('3'), ' = 8'] },
        { estado: { corte: 2 }, texto: 'Modelo geométrico: cada término es el anterior por 2.', ecuacion: [an('n'), ' = 2 · ', { sup: ['2', 'n − 1'] }, ' → 16, 32'] },
        { estado: { corte: 3 }, texto: 'Otro modelo: las diferencias 2, 4, 6, 8 crecen de 2 en 2.', ecuacion: ['8 + 6 = 14, 14 + 8 = 22'] },
        { estado: { corte: 3 }, texto: 'Las dos explican los datos. Solo la regla declarada decide.', ecuacion: ['regla declarada → un solo siguiente'] },
      ],
    },
    regla: {
      texto: 'Una progresión aritmética suma siempre la misma diferencia d; una progresión geométrica multiplica siempre por la misma razón r. Unos pocos términos no fijan la regla.',
      ecuacion: [an('n'), ' = ', an('1'), ' + ', { llave: ['(', n, ' − 1)'], nota: 'saltos', color: 'c-i' }, 'd', '   ·   ', an('n'), ' = ', an('1'), { sup: ['r', [n, ' − 1']] }],
      condicion: 'n es entero positivo, y el modelo, aritmético o geométrico, se declara o se justifica: no se adivina.',
    },
    // Así se resuelve (fase 2): el término n de una progresión, como en «Ahora tú», con la misma función termino().
    resuelve: {
      generar(s) {
        const r = azar(s + 900), suma = s % 2 === 0;
        let a1, k, m;
        if (suma) { a1 = r.ent(-5, 9); k = r.noCero(-4, 6); m = r.ent(8, 25); }
        else { a1 = r.ent(1, 5); k = r.uno([2, 3, -2]); m = r.ent(4, 7); }
        const tipo = suma ? 'suma' : 'multiplica', bien = termino(tipo, a1, k, m), pot = k ** (m - 1);
        const tres = [1, 2, 3].map(j => termino(tipo, a1, k, j));
        const fig = con => {
          const ps = tres.map((y, j) => ({ x: j + 1, y, color: 'o', rotulo: f(y) }));
          if (con) ps.push({ x: m, y: bien, color: 'o', rotulo: `a${sub(m)} = ${f(bien)}`, guias: true });
          const ys = ps.map(p => p.y);
          return { datos: ejesR(m + 1, Math.min(...ys), Math.max(...ys), { puntos: ps, alt: `Primeros términos ${tres.map(y => f(y)).join(', ')}${con ? ` y el término ${m}, ${f(bien)}` : ''}` }), estado: {} };
        };
        const M = String(m);
        return {
          enunciado: [`En una progresión ${suma ? 'aritmética' : 'geométrica'}, `, an('1'), ` = ${f(a1)} y ${suma ? 'd' : 'r'} = ${f(k)}. ¿Cuánto vale `, an(M), '?'],
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: ['Piden ', an(M), `: el término que ocupa el lugar ${m}.`] },
            { tipo: 'datos', texto: ['El primer término es ', an('1'), ` = ${f(a1)}, y cada paso ${suma ? `suma d = ${f(k)}` : `multiplica por r = ${f(k)}`}.`] },
            suma
              ? { tipo: 'regla', texto: ['En una aritmética, cada salto suma d. Del lugar 1 al lugar ', n, ' hay ', n, ' − 1 saltos, no ', n, '.'], ecuacion: [an('n'), ' = ', an('1'), ' + (', n, ' − 1)d'] }
              : { tipo: 'regla', texto: ['En una geométrica, cada paso multiplica por r. Del lugar 1 al lugar ', n, ' hay ', n, ' − 1 multiplicaciones, no ', n, '.'], ecuacion: [an('n'), ' = ', an('1'), ' · ', { sup: ['r', [n, ' − 1']] }] },
            suma
              ? { tipo: 'cuentas', texto: `Del lugar 1 al ${m} hay ${m - 1} saltos de ${f(k)}.`, ecuacion: [an(M), ` = ${f(a1)} + ${m - 1} · ${par(k)} = ${f(bien)}`], dibujo: fig(true) }
              : { tipo: 'cuentas', texto: `Del lugar 1 al ${m} hay ${m - 1} multiplicaciones por ${f(k)}.`, ecuacion: [an(M), ` = ${f(a1)} · ${par(k)}${sup(m - 1)} = ${f(a1)} · ${par(pot)} = ${f(bien)}`], dibujo: fig(true) },
            suma
              ? { tipo: 'sentido', texto: `De vuelta: ${f(bien)} − ${par(a1)} = ${f(bien - a1)}, y ${f(bien - a1)} ÷ ${m - 1} = ${f(k)}, que es d. Cuadra.` }
              : { tipo: 'sentido', texto: `De vuelta: ${f(bien)} ÷ ${f(a1)} = ${f(pot)}, que es ${par(k)}${sup(m - 1)}.${k < 0 ? ` Con r negativa y exponente ${(m - 1) % 2 ? 'impar' : 'par'}, el signo sale ${(m - 1) % 2 ? 'negativo' : 'positivo'}.` : ' Cuadra.'}` },
          ],
          respuesta: [an(M), ` = ${f(bien)}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        if (s % 2 === 0) {
          const a1 = r.ent(-5, 9), d = r.noCero(-4, 6), m = r.ent(8, 25), bien = a1 + (m - 1) * d;
          return {
            pregunta: ['En una progresión aritmética, ', an('1'), ` = ${f(a1)} y d = ${f(d)}. ¿Cuánto vale `, an(String(m)), '?'],
            opciones: distintas([
              { id: 'c', texto: f(bien), correcta: true },
              { id: 'n', texto: f(a1 + m * d), error: 'TAL-N', siFuera: `Eso suma d ${m} veces; desde a₁ hasta a${sub(m)} hay ${m - 1} saltos.` },
              { id: 'sin-a1', texto: f(m * d), error: 'TAL-SIN-A1', siFuera: 'Eso olvida el primer término.' },
              // Errores reales (1 dic, mesa er-rehacer): AL34 · BA22. Pasa delante de «m − 2 saltos» (TAL-N repetido,
              // hipótesis), que queda de reserva. Si d = 1 coincide con la correcta y distintas() lo quita.
              { id: 'indice', texto: f(a1 + (m - 1)), error: 'AL34', siFuera: `Bien: hasta a${sub(m)} hay ${m - 1} saltos. Pero cada salto suma d = ${f(d)}, no 1: pasar de aₙ a aₙ₊₁ sube el lugar en uno, no el valor.` },
              // De reserva, si otra opción coincidió con la correcta.
              { id: 'geo', texto: f(a1 * d ** 2 === bien ? NaN : a1 + d * (m - 2)), error: 'TAL-N', siFuera: `Eso cuenta ${m - 2} saltos; son ${m - 1}.` },
            ]).slice(0, 4),
            solucion: { texto: `Hay ${m - 1} saltos de ${f(d)} desde el primer término.`, ecuacion: [an(String(m)), ` = ${f(a1)} + ${m - 1} · ${d < 0 ? `(${f(d)})` : f(d)} = ${f(bien)}`] },
          };
        }
        const a1 = r.ent(1, 5), q = r.uno([2, 3, -2]), m = r.ent(4, 7), bien = a1 * q ** (m - 1);
        return {
          pregunta: ['En una progresión geométrica, ', an('1'), ` = ${f(a1)} y r = ${f(q)}. ¿Cuánto vale `, an(String(m)), '?'],
          opciones: distintas([
            { id: 'c', texto: f(bien), correcta: true },
            { id: 'n', texto: f(a1 * q ** m), error: 'TAL-N', siFuera: `Eso multiplica ${m} veces; desde a₁ hasta a${sub(m)} hay ${m - 1}.` },
            { id: 'pa', texto: f(a1 + (m - 1) * q), error: 'TAL-PA', siFuera: 'Eso suma r en cada paso; en una geométrica se multiplica.' },
            { id: 'base', texto: f((a1 * q) ** (m - 1)), error: 'TAL-POT-PRODUCTO', siFuera: `Solo r se eleva: ${f(a1)} · r${sup(m - 1)}, no (${f(a1)}r)${sup(m - 1)}.` },
          ]),
          solucion: { texto: `Hay ${m - 1} multiplicaciones por ${f(q)} desde el primer término.`, ecuacion: [an(String(m)), ` = ${f(a1)} · ${q < 0 ? `(${f(q)})` : f(q)}${sup(m - 1)} = ${f(bien)}`] },
        };
      },
    },
  };

  // ---------- Idea 2: acercarse sin llegar ----------
  // Cambia: la sucesión · Permanece: los ejes y n de 1 a 12 · Progresa: la banda alrededor de L, cada vez más
  // angosta · Se reserva: el n desde el que todos entran · Debe verse: L no se alcanza; se entra en cualquier banda.
  // Sin arrastre: el juego elige entre cinco sucesiones (una decisión, no un lugar de la figura). La banda ε que se
  // arrastra va al laboratorio, después de «Mira», que es donde se presenta.
  const SUCES = {
    '3 − 2/n': { a: m => 3 - 2 / m, cota: true, lim: 3 },
    '1/n': { a: m => 1 / m, cota: true, lim: 0 },
    '(−1)ⁿ': { a: m => (m % 2 ? -1 : 1), cota: true, lim: null },
    'n/2': { a: m => m / 2, cota: false, lim: null },
    '2 + (−1)ⁿ/n': { a: m => 2 + (m % 2 ? -1 : 1) / m, cota: true, lim: 2 },
  };
  const monotonia = fn => { const v = Array.from({ length: 30 }, (_, k) => fn(k + 1)); return v.every((x, i) => !i || x > v[i - 1]) ? 'crece' : v.every((x, i) => !i || x < v[i - 1]) ? 'decrece' : 'sube y baja'; };
  const puntosDe = (fn, N, color = 'o') => Array.from({ length: N }, (_, k) => ({ x: k + 1, y: fn(k + 1), color }));
  const banda = (Lv, e, x0, x1, rot, desde) => ({ puntos: [[x0, Lv - e], [x1, Lv - e], [x1, Lv + e], [x0, Lv + e]], color: 'h', cerrada: true, rotulo: rot, desde });
  const A2 = m => 2 - 1 / m;
  const limite = {
    id: 'limite',
    titulo: 'Acercarse sin llegar',
    temas: ['Sucesiones monótonas y acotadas', 'Límite de sucesiones'],
    pieza: 'ejes',
    // Lee (fase 2): creciente, acotada y límite como palabras; no dice si los términos llegan o no a L (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Infinitos términos', texto: 'Una sucesión no se acaba: después de cada término viene otro. Como no se puede escribir entera, se mira su forma: si sube, si baja o si salta de un lado a otro.' },
        { titulo: 'Creciente y acotada', texto: 'Una sucesión es creciente si cada término supera al anterior, y decreciente si cada uno es menor. Está acotada si sus términos no pasan de cierto techo ni bajan de cierto piso.' },
        { titulo: 'El límite', texto: ['Si, al crecer ', n, ', los términos se juntan cada vez más alrededor de un número ', L, ', ese número es el límite. Se escribe así:'], ecuacion: ['lím ', an('n'), ' = ', L] },
        { titulo: 'Qué mirar', texto: 'Al jugar, prueba las cinco sucesiones. Mira la forma de los puntos naranjas y si aparece la línea roja de un límite.' },
      ],
    },
    juega: {
      consigna: 'Elige una sucesión y mira sus doce primeros términos. ¿Crece, decrece o sube y baja? ¿Tiene techo? ¿Se acerca a algún número?',
      voz: 'Mira la forma de los puntos, no un punto solo.',
      controles: [{ id: 's', etiqueta: 'aₙ', opciones: Object.keys(SUCES).map(t => ({ valor: t, texto: t })) }],
      dibujo: val => {
        const S = SUCES[val.s], ps = puntosDe(S.a, 12);
        return { datos: ejes(13, Math.min(0, ...ps.map(p => p.y)), Math.max(3, ...ps.map(p => p.y)), { puntos: ps, curvas: S.lim === null ? [] : [{ puntos: [[0, S.lim], [13, S.lim]], color: 'h', discontinua: true, rotulo: `L = ${f(S.lim)}` }], alt: `Doce términos de aₙ = ${val.s}` }), estado: {} };
      },
      lectura: val => { const S = SUCES[val.s]; return [`${monotonia(S.a)} · ${S.cota ? 'acotada' : 'sin techo'} · ${S.lim === null ? 'sin límite' : `límite ${f(S.lim)}`}`]; },
      minimo: 3,
    },
    predice: (() => {
      const ps = puntosDe(A2, 12);
      const datos = con => ejes(13, 0, 3, { puntos: ps, curvas: [{ puntos: [[0, 2], [13, 2]], color: 'h', discontinua: true, rotulo: '2' }], areas: con ? [banda(2, 0.1, 0, 13, '2 ± 0,1')] : [], alt: 'aₙ = 2 − 1/n se acerca a 2 desde abajo' });
      return {
        pregunta: ['', an('n'), ' = 2 − 1/', n, ' crece y se acerca a 2. ¿Algún término vale exactamente 2?'],
        opciones: [
          { id: 'c', texto: 'No: se acerca tanto como se quiera, sin llegar', correcta: true },
          { id: 'llega', texto: 'Sí, cuando n es muy grande', error: 'TAL-ALCANZA', siFuera: 'Para cualquier n, 1/n es positivo: 2 − 1/n queda siempre bajo 2.' },
          { id: 'lejos', texto: 'No, y se queda lejos de 2', error: 'TAL-LEJOS', siFuera: `No llega, pero a${sub(100)} = ${f(A2(100))} ya está a 0,01 de 2.` },
        ],
        dibujo: { datos: datos(false), estado: {} },
        revelar: { datos: datos(true), estado: {} },
        coincide: 'Coincide: 1/n nunca es 0, pero se hace tan pequeño como se quiera.',
      };
    })(),
    mira: (() => {
      const n1 = Math.floor(1 / 0.1) + 1, n2 = Math.floor(1 / 0.01) + 1;
      return {
        datos: ejes(21, 0, 3, {
          puntos: puntosDe(A2, 20).map(p => Object.assign(p, { desde: 1 })),
          curvas: [{ puntos: [[0, 2], [21, 2]], color: 'h', discontinua: true, rotulo: 'techo 2', desde: 2 }],
          areas: [banda(2, 0.1, n1, 21, 'banda 0,1', 3)],
          alt: 'aₙ = 2 − 1/n: crece, no pasa de 2, y desde n = 11 entra en la banda de 0,1',
        }),
        pasos: [
          { estado: { corte: 1 }, texto: 'Cada término es mayor que el anterior: crece.', ecuacion: [an('1'), ` = ${f(A2(1))},  `, an('2'), ` = ${f(A2(2))},  `, an('3'), ` = ${f(A2(3), 2)}`] },
          { estado: { corte: 2 }, texto: 'Ninguno pasa de 2: está acotada por arriba.', ecuacion: [an('n'), ' = 2 − 1/', n, ' < 2'] },
          { estado: { corte: 3 }, texto: `Desde n = ${n1}, todos quedan a menos de 0,1 de 2.`, ecuacion: ['1/', n, ` < 0,1  ⇔  `, n, ` > 10`] },
          { estado: { corte: 3 }, texto: `Para 0,01 basta n ≥ ${n2}. Siempre hay un n desde el que entran.`, ecuacion: ['lím ', an('n'), ' = 2'] },
        ],
      };
    })(),
    regla: {
      texto: 'Una sucesión creciente y acotada por arriba converge. Su límite L cumple: desde algún n, todos los términos quedan tan cerca de L como se pida.',
      ecuacion: ['lím ', an('n'), ' = ', { llave: [L], nota: 'destino', color: 'c-h' }, '   (', n, ' → ∞)'],
      condicion: 'acercarse no exige llegar a L. Monótona sola no basta: n/2 crece y no tiene límite.',
    },
    // Así se resuelve (fase 2): el límite de (pn + q)/(un + w), con el mismo sorteo y las mismas cuentas de «Ahora tú».
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        let p, q, u, w;
        do { p = r.noCero(-4, 6); q = r.ent(-6, 8); u = r.ent(1, 4); w = r.ent(1, 6); } while (p * w === q * u || mcd(p, u) !== 1 && u !== 1 && p % u !== 0);
        const num = `${p === 1 ? '' : p === -1 ? '−' : f(p)}n ${q < 0 ? '−' : '+'} ${Math.abs(q)}`.replace(' + 0', ''), den = `${u === 1 ? '' : f(u)}n + ${w}`;
        const a = m => (p * m + q) / (u * m + w), Lv = p / u, ps = puntosDe(a, 12);
        const ys = [...ps.map(o => o.y), Lv];
        const fig = con => ({ datos: ejesR(13, Math.min(...ys), Math.max(...ys), {
          puntos: ps, curvas: con ? [{ puntos: [[0, Lv], [13, Lv]], color: 'h', discontinua: true, rotulo: `L = ${fr(p, u)}` }] : [],
          alt: `Doce términos de aₙ = (${num})/(${den})${con ? `, que se juntan alrededor de ${fr(p, u)}` : ''}`,
        }), estado: {} });
        const arriba = `${f(p)}${q === 0 ? '' : ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}/n`}`;
        return {
          enunciado: ['¿A qué número se acerca ', an('n'), ` = (${num})/(${den}) cuando n crece sin parar?`],
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: ['Piden el límite ', L, ': el número alrededor del cual se juntan los términos cuando ', n, ' crece sin parar.'] },
            { tipo: 'datos', texto: ['El término general es una fracción con ', n, ' arriba y abajo.'], ecuacion: [an('n'), ` = (${num})/(${den})`] },
            { tipo: 'regla', texto: ['Cuando ', n, ' es enorme, los números sueltos casi no pesan: mandan los que llevan ', n, '. Por eso divido arriba y abajo entre ', n, '.'] },
            { tipo: 'cuentas', texto: q === 0 ? `Al dividir entre n queda ${w}/n, que se acerca a 0 cuando n crece.` : `Al dividir entre n quedan ${Math.abs(q)}/n y ${w}/n, que se acercan a 0 cuando n crece.`,
              ecuacion: [`(${arriba})/(${f(u)} + ${w}/n) → ${u === 1 ? f(p) : `${f(p)}/${f(u)}${fr(p, u) === `${f(p)}/${f(u)}` ? '' : ` = ${fr(p, u)}`}`}`], dibujo: fig(true) },
            { tipo: 'sentido', texto: ['Pruebo un ', n, ` grande: con n = 100, el término vale ${f(a(100), 3)}, muy cerca de ${fr(p, u)}${fr(p, u).includes('/') ? ` = ${f(Lv, 3)}` : ''}.`] },
          ],
          respuesta: ['lím ', an('n'), ` = ${fr(p, u)}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        let p, q, u, w;
        do { p = r.noCero(-4, 6); q = r.ent(-6, 8); u = r.ent(1, 4); w = r.ent(1, 6); } while (p * w === q * u || mcd(p, u) !== 1 && u !== 1 && p % u !== 0);
        const num = `${p === 1 ? '' : p === -1 ? '−' : f(p)}n ${q < 0 ? '−' : '+'} ${Math.abs(q)}`.replace(' + 0', ''), den = `${u === 1 ? '' : f(u)}n + ${w}`;
        return {
          pregunta: ['¿A qué número se acerca ', an('n'), ` = (${num})/(${den}) cuando n crece sin parar?`],
          opciones: distintas([
            { id: 'c', texto: fr(p, u), correcta: true },
            { id: 'ctes', texto: fr(q, w), error: 'TAL-LIM-CTES', siFuera: 'Eso divide los términos sin n; para n grande mandan los que llevan n.' },
            { id: 'a1', texto: fr(p + q, u + w), error: 'TAL-LIM-A1', siFuera: 'Ese es el primer término, a₁; el límite mira n muy grande.' },
            { id: 'cero', texto: '0', error: 'TAL-LIM-CERO', siFuera: 'Sería 0 si el numerador no tuviera n.' },
          ]),
          solucion: { texto: `Para n grande, (${num})/(${den}) se parece a ${p === 1 ? '' : p === -1 ? '−' : f(p)}n/${u === 1 ? '' : f(u)}n.`, ecuacion: ['lím ', an('n'), ` = ${fr(p, u)}`] },
        };
      },
    },
  };

  // ---------- Idea 3: la regla y sus condiciones iniciales ----------
  // Cambia: a₁ y a₂ · Permanece: la regla aₙ = aₙ₋₁ + aₙ₋₂ · Progresa: las casillas, una por paso · Se reserva: a₆
  // · Debe verse: cada casilla sale de las dos anteriores; con otros comienzos, otra sucesión.
  // Sin arrastre: a₁ y a₂ son números escritos en casillas; no hay una posición que represente su valor.
  const recurrencia = (a1, a2, N) => { const v = [a1, a2]; while (v.length < N) v.push(v[v.length - 1] + v[v.length - 2]); return v; };
  const tablaRec = (v, { pasos = false, oculta = null, ver = Infinity, resaltar = null } = {}) => ({
    columnas: v.map((_, k) => `a${sub(k + 1)}`), colorCol: v.map((_, k) => (k < 2 ? 'o' : null)),
    filas: [v.map((x, k) => (k === oculta ? { t: '?', hueco: true } : k >= ver ? '' : { t: f(x), color: k < 2 ? 'o' : 'd', fuerte: true, desde: pasos && k >= 2 ? k - 1 : 0 }))],
    resaltes: resaltar === null ? [] : [{ f: 0, c: resaltar, color: 'd' }],
    alt: `Sucesión recurrente: ${v.map(x => f(x)).join(', ')}`,
  });
  const recurrentes = {
    id: 'recurrencia',
    titulo: 'Cada término sale de anteriores',
    temas: ['Sucesiones recurrentes y Fibonacci'],
    pieza: 'alg-tabla',
    // Lee (fase 2): qué es una regla recurrente y una condición inicial; no calcula ningún término (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Mirar hacia atrás', texto: 'Algunas sucesiones no traen una fórmula para el término n. En cambio, dicen cómo se obtiene cada término a partir de los anteriores. Se llaman sucesiones recurrentes.' },
        { titulo: 'Para arrancar', texto: 'Si una cooperativa de Puno teje cada mes el doble de chompas que el mes anterior, falta un dato: cuántas tejió el primer mes. Ese dato de partida es la condición inicial.' },
        { titulo: 'Qué mirar', texto: ['En el juego, cada término es la suma de los dos anteriores. Cambia solo ', an('1'), ' y mira qué casillas de la fila cambian; después, cambia solo ', an('2'), '.'] },
      ],
    },
    juega: {
      consigna: 'La regla es: cada término es la suma de los dos anteriores. Elige los dos primeros y mira cómo cambia toda la fila.',
      voz: 'Misma regla, otros comienzos. Compara.',
      controles: [
        { id: 'a1', etiqueta: 'a₁', min: 0, max: 5, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'a2', etiqueta: 'a₂', min: 0, max: 5, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: val => ({ datos: tablaRec(recurrencia(val.a1, val.a2, 7)), estado: {} }),
      lectura: val => [an('7'), ` = ${f(recurrencia(val.a1, val.a2, 7)[6])}`],
      minimo: 3,
    },
    predice: (() => {
      const v = recurrencia(2, 5, 7), fib = recurrencia(1, 1, 6);
      return {
        pregunta: ['Con ', an('n'), ' = ', an('n−1'), ' + ', an('n−2'), ', ', an('1'), ' = 2 y ', an('2'), ' = 5, ¿cuánto vale ', an('6'), '?'],
        opciones: [
          { id: 'c', texto: f(v[5]), correcta: true },
          { id: 'fibo', texto: f(fib[5]), error: 'TAL-FIBO-CLASICA', siFuera: `${fib[5]} es a₆ si se empieza con 1 y 1. Aquí empieza con 2 y 5.` },
          { id: 'a5', texto: f(v[4]), error: 'TAL-CONTEO', siFuera: `${v[4]} es a₅; falta un paso más.` },
          { id: 'a7', texto: f(v[6]), error: 'TAL-CONTEO', siFuera: `${v[6]} es a₇; contaste un paso de más.` },
        ],
        dibujo: { datos: tablaRec(v.slice(0, 6), { ver: 2, oculta: 5 }), estado: {} },
        revelar: { datos: tablaRec(v.slice(0, 6), { resaltar: 5 }), estado: {} },
        coincide: `Coincide: 2, 5, 7, 12, 19 y ${f(v[5])}.`,
      };
    })(),
    mira: (() => {
      const v = recurrencia(2, 5, 6);
      return {
        datos: tablaRec(v, { pasos: true }),
        voz: 'Vuelvo a un valor concreto para probar el patrón.',
        pasos: [
          { estado: { corte: 1 }, texto: 'a₃ sale de los dos primeros.', ecuacion: [an('3'), ` = ${v[1]} + ${v[0]} = ${v[2]}`] },
          { estado: { corte: 2 }, texto: 'a₄ usa a₃ y a₂.', ecuacion: [an('4'), ` = ${v[2]} + ${v[1]} = ${v[3]}`] },
          { estado: { corte: 3 }, texto: 'a₅ usa a₄ y a₃.', ecuacion: [an('5'), ` = ${v[3]} + ${v[2]} = ${v[4]}`] },
          { estado: { corte: 4 }, texto: 'a₆ usa a₅ y a₄.', ecuacion: [an('6'), ` = ${v[4]} + ${v[3]} = ${v[5]}`] },
          { estado: { corte: 4 }, texto: 'Con 1 y 1 la misma regla da Fibonacci: otra sucesión.', ecuacion: ['1, 1, 2, 3, 5, 8, …'] },
        ],
      };
    })(),
    regla: {
      texto: 'Una sucesión recurrente da cada término a partir de los anteriores. Necesita sus condiciones iniciales: Fibonacci usa dos, a₁ y a₂.',
      ecuacion: [an('n'), ' = ', { llave: [an('n−1'), ' + ', an('n−2')], nota: 'los dos anteriores', color: 'c-o' }],
      condicion: 'la regla vale desde n = 3; sin a₁ y a₂ declarados, la sucesión no queda determinada.',
    },
    // Así se resuelve (fase 2): un término de una recurrencia, con las dos ramas de «Ahora tú» y su misma cuenta.
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        if (s % 2 === 0) {
          const a1 = r.ent(1, 6), a2 = r.ent(1, 7), m = r.ent(5, 8), v = recurrencia(a1, a2, m), M = String(m);
          return {
            enunciado: ['Con ', an('n'), ' = ', an('n−1'), ' + ', an('n−2'), ', ', an('1'), ` = ${a1} y `, an('2'), ` = ${a2}, ¿cuánto vale `, an(M), '?'],
            dibujo: { datos: tablaRec(v, { ver: 2, oculta: m - 1 }), estado: {} },
            pasos: [
              { tipo: 'pide', texto: ['Piden ', an(M), `: el término ${m} de la fila.`] },
              { tipo: 'datos', texto: ['Los dos primeros son ', an('1'), ` = ${a1} y `, an('2'), ` = ${a2}. Cada término es la suma de los dos anteriores.`] },
              { tipo: 'regla', texto: 'Una regla recurrente se aplica paso a paso desde los términos dados. Cada casilla nueva sale de las dos que tiene a su izquierda.' },
              { tipo: 'cuentas', texto: `Sumo de dos en dos hasta llegar al lugar ${m}.`, ecuacion: [v.map(x => f(x)).join(', ')], dibujo: { datos: tablaRec(v, { resaltar: m - 1 }), estado: {} } },
              { tipo: 'sentido', texto: `Compruebo el último paso: ${f(v[m - 3])} + ${f(v[m - 2])} = ${f(v[m - 1])}. Y la fila tiene ${m} términos, ni uno más.` },
            ],
            respuesta: [an(M), ` = ${f(v[m - 1])}`],
          };
        }
        // Se descarta el caso constante (2a₁ + c = a₁): cuadra, pero no deja ver la regla en marcha.
        let a1, c, m;
        do { a1 = r.ent(1, 4); c = r.noCero(-3, 3); m = r.ent(4, 6); } while (2 * a1 + c === a1);
        const M = String(m);
        const v = [a1]; while (v.length < m) v.push(2 * v[v.length - 1] + c);
        // Aquí solo a₁ es dato de partida: solo esa columna va en naranja.
        const tabla = o => { const t = tablaRec(v, o); t.colorCol[1] = null; const z = t.filas[0][1]; if (z && typeof z === 'object' && !z.hueco) z.color = 'd'; return t; };
        const signo = c < 0 ? '−' : '+';
        return {
          enunciado: ['Con ', an('n'), ' = 2', an('n−1'), ` ${signo} ${Math.abs(c)} y `, an('1'), ` = ${a1}, ¿cuánto vale `, an(M), '?'],
          dibujo: { datos: tabla({ ver: 1, oculta: m - 1 }), estado: {} },
          pasos: [
            { tipo: 'pide', texto: ['Piden ', an(M), `: el término ${m} de la fila.`] },
            { tipo: 'datos', texto: ['Solo se da ', an('1'), ` = ${a1}. Cada término es el doble del anterior ${c < 0 ? 'menos' : 'más'} ${Math.abs(c)}.`] },
            { tipo: 'regla', texto: 'Aquí cada término sale solo del anterior, así que basta un término dado para arrancar. Aplico la regla una vez por cada lugar nuevo.' },
            { tipo: 'cuentas', texto: `Hago ${m - 1} pasos: doblo y ${c < 0 ? 'resto' : 'sumo'} ${Math.abs(c)}.`, ecuacion: [v.map(x => f(x)).join(', ')], dibujo: { datos: tabla({ resaltar: m - 1 }), estado: {} } },
            { tipo: 'sentido', texto: `Compruebo el último paso: 2 · ${par(v[m - 2])} ${signo} ${Math.abs(c)} = ${f(v[m - 1])}. Y la fila tiene ${m} términos.` },
          ],
          respuesta: [an(M), ` = ${f(v[m - 1])}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        if (s % 2 === 0) {
          const a1 = r.ent(1, 6), a2 = r.ent(1, 7), m = r.ent(5, 8), v = recurrencia(a1, a2, m + 1), fib = recurrencia(1, 1, m);
          return {
            pregunta: ['Con ', an('n'), ' = ', an('n−1'), ' + ', an('n−2'), ', ', an('1'), ` = ${a1} y `, an('2'), ` = ${a2}, ¿cuánto vale `, an(String(m)), '?'],
            opciones: distintas([
              { id: 'c', texto: f(v[m - 1]), correcta: true },
              { id: 'antes', texto: f(v[m - 2]), error: 'TAL-CONTEO', siFuera: `Ese es a${sub(m - 1)}; falta un paso.` },
              { id: 'despues', texto: f(v[m]), error: 'TAL-CONTEO', siFuera: `Ese es a${sub(m + 1)}; hay un paso de más.` },
              { id: 'fibo', texto: f(fib[m - 1]), error: 'TAL-FIBO-CLASICA', siFuera: `Ese sale de empezar con 1 y 1; aquí empieza con ${a1} y ${a2}.` },
            ]),
            solucion: { texto: 'Se suman los dos anteriores, paso a paso.', ecuacion: [v.slice(0, m).map(x => f(x)).join(', ')] },
          };
        }
        const a1 = r.ent(1, 4), c = r.noCero(-3, 3), m = r.ent(4, 6);
        const v = [a1]; while (v.length < m + 1) v.push(2 * v[v.length - 1] + c);
        return {
          pregunta: ['Con ', an('n'), ' = 2', an('n−1'), ` ${c < 0 ? '−' : '+'} ${Math.abs(c)} y `, an('1'), ` = ${a1}, ¿cuánto vale `, an(String(m)), '?'],
          opciones: distintas([
            { id: 'c', texto: f(v[m - 1]), correcta: true },
            { id: 'antes', texto: f(v[m - 2]), error: 'TAL-CONTEO', siFuera: `Ese es a${sub(m - 1)}; falta un paso.` },
            { id: 'despues', texto: f(v[m]), error: 'TAL-CONTEO', siFuera: `Ese es a${sub(m + 1)}; hay un paso de más.` },
            { id: 'sin-c', texto: f(a1 * 2 ** (m - 1)), error: 'TAL-REC-SIN-C', siFuera: `Eso solo duplica; cada paso también suma ${f(c)}.` },
          ]),
          solucion: { texto: `Cada término es el doble del anterior ${c < 0 ? 'menos' : 'más'} ${Math.abs(c)}.`, ecuacion: [v.slice(0, m).map(x => f(x)).join(', ')] },
        };
      },
    },
  };

  // ---------- Idea 4: al derecho y al revés (sumas notables) ----------
  // Cambia: n · Permanece: las dos filas, 1 … n y n … 1 · Progresa: las columnas que suman n + 1 · Se reserva: la
  // mitad final · Debe verse: dos copias de la suma forman n columnas iguales.
  // Sin arrastre: la tabla reparte el ancho entre las columnas, así que la última se corre unos 10 px por cada n; una
  // manija ahí no seguiría al dedo. (La telescópica sí: sus filas miden siempre 34 px.)
  const tablaGauss = (m, pasos = false) => ({
    columnas: Array.from({ length: m }, () => ''),
    rotulosFila: ['S', 'S', '2S'], colorFila: ['d', 'd', 'd'],
    filas: [
      Array.from({ length: m }, (_, k) => ({ t: f(k + 1), color: 'o' })),
      Array.from({ length: m }, (_, k) => ({ t: f(m - k), color: 'o', desde: pasos ? 1 : 0 })),
      Array.from({ length: m }, () => ({ t: f(m + 1), color: 'd', fuerte: true, desde: pasos ? 2 : 0 })),
    ],
    separador: { fila: 2 },
    alt: `La suma 1 + … + ${m} escrita al derecho y al revés: cada columna da ${m + 1}`,
  });
  const gauss = {
    id: 'gauss',
    titulo: 'Al derecho y al revés',
    temas: ['Sumas notables y series telescópicas', 'Progresiones aritméticas y geométricas'],
    pieza: 'alg-tabla',
    // Lee (fase 2): para qué sirve una suma notable y cómo se escribe; no dice cuánto da cada columna (eso se juega).
    lee: {
      tarjetas: [
        { titulo: 'Sumas largas', texto: 'En una feria de Puno, un puesto guarda 1 sol el primer día, 2 el segundo, 3 el tercero, y así durante un mes. Sumar día por día cansa, y es fácil equivocarse.' },
        { titulo: 'La suma de los primeros', texto: ['La suma de los ', n, ' primeros términos se llama suma parcial y se escribe ', Sn('n'), '. En esta unidad, las sumas van siempre en verde.'] },
        { titulo: 'Qué mirar', texto: 'En el juego, la fila de abajo trae los mismos números en el orden contrario. Suma algunas columnas y fíjate qué tienen en común cuando cambias n.' },
      ],
    },
    juega: {
      consigna: 'Arriba va 1 + 2 + … + n; debajo, la misma suma al revés. Cambia n y suma cada columna.',
      voz: 'Fíjate en qué da cada columna.',
      controles: [{ id: 'n', etiqueta: 'n', min: 3, max: 8, paso: 1, inicio: 4, decimales: 0, color: 'c-i' }],
      dibujo: val => ({ datos: tablaGauss(val.n), estado: {} }),
      lectura: val => ['2', Sn(''), ` = ${val.n} · ${val.n + 1} → `, Sn(''), ` = ${f(val.n * (val.n + 1) / 2)}`],
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuánto vale 1 + 2 + 3 + … + 40?',
      opciones: [
        { id: 'c', texto: f(40 * 41 / 2), correcta: true },
        { id: 'doble', texto: f(40 * 41), error: 'TAL-GAUSS-MITAD', siFuera: `${40 * 41} es 2S: las dos filas juntas. La suma es la mitad.` },
        { id: 'cuadrado', texto: f(40 * 40 / 2), error: 'TAL-GAUSS-N', siFuera: 'Eso usa 40 · 40; cada columna da 40 + 1 = 41.' },
        { id: 'mas', texto: f(41 * 42 / 2), error: 'TAL-CONTEO', siFuera: 'Eso suma hasta 41.' },
      ],
      dibujo: { datos: { columnas: ['1', '2', '3', '…', '40'], colorCol: ['o', 'o', 'o', null, 'o'], filas: [['', '', '', '', '']], rotulosFila: ['S'], colorFila: ['d'], alt: 'La suma 1 + 2 + … + 40' }, estado: {} },
      revelar: { datos: { columnas: ['1', '2', '3', '…', '40'], colorCol: ['o', 'o', 'o', null, 'o'], rotulosFila: ['al revés', '2S'], colorFila: ['d', 'd'], filas: [['40', '39', '38', '…', '1'], ['41', '41', '41', '…', '41'].map(t => ({ t, color: 'd', fuerte: true }))], pie: `40 columnas de 41: S = ${f(40 * 41 / 2)}`, alt: 'Cuarenta columnas que suman 41 cada una' }, estado: {} },
      coincide: `Coincide: 40 columnas de 41 son ${40 * 41}, y S es la mitad: ${f(820)}.`,
    },
    mira: {
      datos: tablaGauss(6, true),
      pasos: [
        { estado: { corte: 0 }, texto: 'S = 1 + 2 + 3 + 4 + 5 + 6.', ecuacion: [Sn(''), ' = 1 + 2 + … + 6'] },
        { estado: { corte: 1 }, texto: 'Debajo, la misma suma al revés: vale lo mismo.', ecuacion: [Sn(''), ' = 6 + 5 + … + 1'] },
        { estado: { corte: 2 }, texto: 'Cada columna da 7, y hay 6 columnas.', ecuacion: ['2', Sn(''), ' = 6 · 7 = 42'] },
        { estado: { corte: 2 }, texto: 'La suma pedida es la mitad.', ecuacion: [Sn(''), ' = 42 ÷ 2 = 21'] },
      ],
    },
    regla: {
      texto: 'Al sumar al derecho y al revés, cada columna da lo mismo: primer término más último. Así, 1 + 2 + … + n = n(n + 1)/2.',
      ecuacion: [Sn('n'), ' = ', n, ' · ', { llave: ['(', an('1'), ' + ', an('n'), ')'], nota: 'cada columna', color: 'c-o' }, ' ÷ 2'],
      condicion: 'vale para progresiones aritméticas: términos que suben siempre lo mismo, como 1, 2, 3, … o 3, 7, 11, …',
    },
    // Así se resuelve (fase 2): la suma de una progresión aritmética, con los tres tipos y las cuentas de «Ahora tú».
    resuelve: {
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        let a1, d, m;
        if (tipo === 0) { a1 = 1; d = 1; m = r.ent(20, 60); }
        else if (tipo === 1) { a1 = 1; d = 2; m = r.ent(10, 30); }
        else { a1 = r.ent(2, 9); d = r.ent(3, 6); m = r.ent(8, 20); }
        const am = a1 + (m - 1) * d, bien = m * (a1 + am) / 2, M = String(m);
        const lista = `${a1} + ${a1 + d} + ${a1 + 2 * d} + … + ${am}`;
        const celdas = xs => xs.map(x => (x === null ? '…' : f(x)));
        const fig = con => ({ datos: Object.assign({
          columnas: celdas([a1, a1 + d, a1 + 2 * d, null, am]), colorCol: ['o', 'o', 'o', null, 'o'],
          rotulosFila: con ? ['al revés', '2S'] : ['S'], colorFila: con ? ['d', 'd'] : ['d'],
          filas: con ? [celdas([am, am - d, am - 2 * d, null, a1]), celdas([0, 0, 0, null, 0]).map(t => ({ t: t === '…' ? t : f(a1 + am), color: 'd', fuerte: true }))] : [['', '', '', '', '']],
          alt: con ? `La suma al derecho y al revés: ${m} columnas de ${f(a1 + am)}` : `La suma ${lista}`,
        }, con ? { pie: `${m} columnas de ${f(a1 + am)}: S = ${f(bien)}` } : {}), estado: {} });
        return {
          enunciado: `¿Cuánto vale ${lista}?`,
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: `Piden la suma de todos los términos, desde ${a1} hasta ${am}.` },
            { tipo: 'datos', texto: `Los términos suben de ${d} en ${d}: el primero es ${a1} y el último, ${am}. Cuento cuántos son.`, ecuacion: [n, ` = (${am} − ${a1}) ÷ ${d} + 1 = ${m}`] },
            { tipo: 'regla', texto: 'Escribo la suma al derecho y, debajo, al revés. Cada columna da primero más último, y hay tantas columnas como términos. Al final, divido entre 2.' },
            { tipo: 'cuentas', texto: `Cada columna da ${a1} + ${am} = ${a1 + am}. Las dos filas juntas suman ${m} · ${a1 + am}; la suma pedida es la mitad.`,
              ecuacion: [Sn(M), ` = ${m} · ${a1 + am} ÷ 2 = ${f(bien)}`], dibujo: fig(true) },
            { tipo: 'sentido', texto: `El promedio de los términos es ${f((a1 + am) / 2)}, y ${m} veces ese promedio da ${f(bien)}. Queda entre ${f(m * a1)} y ${f(m * am)}.` },
          ],
          respuesta: [Sn(M), ` = ${f(bien)}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        const tipo = s % 3;
        let a1, d, m;
        if (tipo === 0) { a1 = 1; d = 1; m = r.ent(20, 60); }
        else if (tipo === 1) { a1 = 1; d = 2; m = r.ent(10, 30); }
        else { a1 = r.ent(2, 9); d = r.ent(3, 6); m = r.ent(8, 20); }
        const am = a1 + (m - 1) * d, bien = m * (a1 + am) / 2;
        const lista = `${a1} + ${a1 + d} + ${a1 + 2 * d} + … + ${am}`;
        return {
          pregunta: `¿Cuánto vale ${lista}?`,
          opciones: distintas([
            { id: 'c', texto: f(bien), correcta: true },
            { id: 'doble', texto: f(m * (a1 + am)), error: 'TAL-GAUSS-MITAD', siFuera: 'Eso es 2S, las dos filas juntas.' },
            { id: 'cols', texto: f(Number.isInteger(am * (a1 + am) / 2) ? am * (a1 + am) / 2 : NaN), error: 'TAL-GAUSS-N', siFuera: `El número de columnas es la cantidad de términos, ${m}, no el último.` },
            { id: 'max', texto: f(m * am), error: 'TAL-GAUSS-MAX', siFuera: `Eso cuenta ${m} veces el último término; los demás son menores.` },
            { id: 'uno', texto: f((m - 1) * (2 * a1 + (m - 2) * d) / 2), error: 'TAL-CONTEO', siFuera: `Eso suma solo ${m - 1} términos; hay ${m}.` },
          ]),
          solucion: { texto: `Hay ${m} términos; cada columna da ${a1} + ${am} = ${a1 + am}.`, ecuacion: [Sn(String(m)), ` = ${m} · ${a1 + am} ÷ 2 = ${f(bien)}`] },
        };
      },
    },
  };

  // ---------- Idea 5: lo de en medio se cancela (telescópica) ----------
  // Cambia: n, arrastrando la última fila · Permanece: cada término escrito como 1/k − 1/(k + 1) · Progresa: las casillas que se cancelan
  // · Se reserva: los dos extremos · Debe verse: la suma es el primero menos el último.
  const tablaTel = (m, { cancelar = true, pasos = false } = {}) => ({
    columnas: ['k', '1/k', '− 1/(k + 1)'], colorCol: ['i', 'o', 'o'],
    filas: Array.from({ length: m }, (_, i) => {
      const k = i + 1;
      const primero = k === 1, ultimo = k === m;
      return [f(k),
        { t: k === 1 ? '1' : `1/${k}`, color: primero ? 'd' : undefined, fuerte: primero, hueco: cancelar && !primero, desde: pasos && !primero ? 2 : 0 },
        { t: `−1/${k + 1}`, color: ultimo ? 'd' : undefined, fuerte: ultimo, hueco: cancelar && !ultimo, desde: 0 }];
    }),
    pie: cancelar ? `Quedan 1 y −1/${m + 1}: S = ${fr(m, m + 1)}` : '',
    alt: `Suma de 1/(k(k + 1)) de k = 1 a ${m}: se cancelan los de en medio y queda 1 − 1/${m + 1}`,
  });
  const telescopica = {
    id: 'telescopica',
    titulo: 'Lo de en medio se cancela',
    temas: ['Sumas notables y series telescópicas'],
    pieza: 'alg-tabla',
    // Lee (fase 2): de dónde viene el nombre y el truco de escribir una fracción como resta; no dice qué sobrevive.
    lee: {
      tarjetas: [
        { titulo: 'Un nombre de catalejo', texto: 'Un catalejo de bolsillo tiene tubos que entran uno dentro de otro, hasta quedar corto. Las sumas telescópicas se llaman así porque, al sumarlas, pasa algo parecido.' },
        { titulo: 'Una fracción como resta', texto: 'Algunas fracciones se pueden escribir como la resta de dos más simples. Por ejemplo, 1/6 = 1/2 − 1/3, y 1/12 = 1/3 − 1/4. Compruébalo con un denominador común.' },
        { titulo: 'Qué mirar', texto: 'En el juego, cada fila es una de esas restas. Las casillas punteadas se anulan con la fila vecina: fíjate cuáles quedan en verde al cambiar n.' },
      ],
    },
    juega: {
      consigna: 'Cada término 1/(k(k + 1)) se escribe como 1/k − 1/(k + 1). Cambia n: las casillas punteadas se cancelan con la fila vecina.',
      voz: 'Busca qué casillas sobreviven.',
      controles: [{ id: 'n', etiqueta: 'n', min: 2, max: 7, paso: 1, inicio: 3, decimales: 0, color: 'c-i' }],
      dibujo: val => ({ datos: tablaTel(val.n), estado: {} }),
      lectura: val => [Sn(String(val.n)), ` = 1 − 1/${val.n + 1} = ${fr(val.n, val.n + 1)}`],
      minimo: 3,
      // Arrastra la última fila hacia abajo o hacia arriba: agrega o quita términos (cada fila mide lo mismo). La manija
      // va a la izquierda de la fila, como agarradera, para no tapar el número k.
      arrastres: [{ id: 'ultima-fila', etiqueta: 'última fila de la suma', color: 'c-i',
        donde: val => { const g = PIEZA('alg-tabla').geometria(tablaTel(val.n)); return { x: Math.max(12, g.xs[0] - 16), y: g.cy(val.n - 1) }; },
        mover: (pt, val) => { const g = PIEZA('alg-tabla').geometria(tablaTel(val.n)); return { n: 1 + (pt.y - g.cy(0)) / (g.cy(1) - g.cy(0)) }; } }],
    },
    predice: {
      pregunta: '¿Cuánto vale 1/(1·2) + 1/(2·3) + 1/(3·4) + … + 1/(9·10)?',
      opciones: [
        { id: 'c', texto: fr(9, 10), correcta: true },
        { id: 'uno', texto: '1', error: 'TAL-INF', siFuera: '1 es la suma de infinitos términos. Con nueve queda 1 − 1/10.' },
        { id: 'ultimo', texto: '1/10', error: 'TAL-EXTREMO', siFuera: '1/10 es lo que se resta al final; falta el 1 del comienzo.' },
        { id: 'diez', texto: fr(10, 11), error: 'TAL-CONTEO', siFuera: '10/11 sumaría diez términos: el último sería 1/(10·11).' },
      ],
      dibujo: { datos: tablaTel(9, { cancelar: false }), estado: {} },
      revelar: { datos: tablaTel(9), estado: {} },
      coincide: 'Coincide: de nueve filas solo sobreviven 1 y −1/10.',
    },
    mira: {
      datos: Object.assign(tablaTel(4, { pasos: true }), { pie: '' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada término es una diferencia.', ecuacion: [{ frac: ['1', 'k(k + 1)'] }, ' = ', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 1'] }] },
        { estado: { corte: 2 }, texto: 'El −1/2 de una fila anula el 1/2 de la siguiente.', ecuacion: ['−1/2 + 1/2 = 0,  −1/3 + 1/3 = 0, …'] },
        { estado: { corte: 2 }, texto: 'Quedan el primero y el último.', ecuacion: [Sn('4'), ` = 1 − 1/5 = ${fr(4, 5)}`] },
        { estado: { corte: 2 }, texto: 'Para cualquier n pasa lo mismo; si n crece, se acerca a 1.', ecuacion: [Sn('n'), ' = 1 − ', { frac: ['1', [n, ' + 1']] }, ' → 1'] },
      ],
    },
    regla: {
      texto: 'Suma telescópica: si cada término es una diferencia de la forma bₖ − bₖ₊₁, al sumar se cancelan los de en medio y quedan los extremos.',
      ecuacion: [Sn('n'), ' = ', { llave: [{ sub: ['b', '1'] }], nota: 'el primero', color: 'c-d' }, ' − ', { llave: [{ sub: ['b', 'n+1'] }], nota: 'el último', color: 'c-d' }],
      condicion: 'todos los términos siguen el mismo patrón bₖ − bₖ₊₁, sin saltarse ninguno.',
    },
    // Así se resuelve (fase 2): las dos telescópicas de «Ahora tú» (de uno en uno y de dos en dos), con sus mismas cuentas.
    // La tabla corta muestra las filas 1, 2, 3, las dos últimas y «⋮» en medio, para que quepa con n hasta 30.
    resuelve: {
      generar(s) {
        const r = azar(s + 900), salto = s % 2 === 0 ? 1 : 2, m = salto === 1 ? r.ent(4, 30) : r.ent(4, 12), M = String(m);
        const num = 3 * (m + 1) * (m + 2) - 2 * (m + 2) - 2 * (m + 1), den = 4 * (m + 1) * (m + 2);   // ½(1 + 1/2 − 1/(m+1) − 1/(m+2))
        const bien = salto === 1 ? fr(m, m + 1) : fr(num, den);
        const tabla = cancelar => {
          const ks = [...new Set([1, 2, 3, m - 1, m])].sort((x, y) => x - y), filas = [];
          ks.forEach((k, i) => {
            if (i && k - ks[i - 1] > 1) filas.push(['⋮', '⋮', '⋮']);
            const queda1 = k <= salto, queda2 = k > m - salto;
            filas.push([f(k),
              { t: k === 1 ? '1' : `1/${k}`, color: queda1 ? 'd' : undefined, fuerte: queda1, hueco: cancelar && !queda1 },
              { t: `−1/${k + salto}`, color: queda2 ? 'd' : undefined, fuerte: queda2, hueco: cancelar && !queda2 }]);
          });
          return { datos: Object.assign({ columnas: ['k', '1/k', `− 1/(k + ${salto})`], colorCol: ['i', 'o', 'o'], filas,
            alt: `Filas 1/k − 1/(k + ${salto}) de k = 1 a ${m}${cancelar ? ': se anulan las de en medio' : ''}` },
          cancelar ? { pie: salto === 1 ? `Quedan 1 y −1/${m + 1}` : `Quedan 1, 1/2, −1/${m + 1} y −1/${m + 2}; todo por ½` } : {}), estado: {} };
        };
        const uno = salto === 1;
        return {
          enunciado: uno ? `¿Cuánto vale 1/(1·2) + 1/(2·3) + … + 1/(${m}·${m + 1})?`
            : `¿Cuánto vale 1/(1·3) + 1/(2·4) + … + 1/(${m}·${m + 2})? Usa 1/(k(k + 2)) = ½(1/k − 1/(k + 2)).`,
          dibujo: tabla(false),
          pasos: [
            { tipo: 'pide', texto: `Piden la suma de ${m} términos, desde ${uno ? '1/(1·2)' : '1/(1·3)'} hasta 1/(${m}·${m + salto}).` },
            { tipo: 'datos', texto: uno ? 'Cada término tiene la forma 1/(k(k + 1)), con k de 1 a ' + m + '.' : `Cada término tiene la forma 1/(k(k + 2)), con k de 1 a ${m}, y vale la mitad de una resta.`,
              ecuacion: uno ? [{ frac: ['1', 'k(k + 1)'] }, ' = ', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 1'] }] : [{ frac: ['1', 'k(k + 2)'] }, ' = ½(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 2'] }, ')'] },
            { tipo: 'regla', texto: uno ? 'Escribo cada término como una resta. Lo que resta una fila lo suma la fila siguiente, y se anulan: solo quedan el comienzo y el final.'
              : 'Escribo cada término como una resta. Lo que resta una fila se anula con lo que suma la fila que está dos lugares más abajo.' },
            { tipo: 'cuentas', texto: uno ? `Sobreviven el 1 de la primera fila y el −1/${m + 1} de la última.` : `Sobreviven 1 y 1/2 al inicio, y −1/${m + 1} y −1/${m + 2} al final. No olvido el ½.`,
              ecuacion: [Sn(M), uno ? ` = 1 − 1/${m + 1} = ${bien}` : ` = ½(1 + 1/2 − 1/${m + 1} − 1/${m + 2}) = ${bien}`], dibujo: tabla(true) },
            { tipo: 'sentido', texto: `${bien} es menor que ${uno ? '1' : '3/4'}, la suma con infinitos términos, y mayor que el primer término, ${uno ? '1/2' : '1/3'}. Cuadra.` },
          ],
          respuesta: [Sn(M), ` = ${bien}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        if (s % 2 === 0) {
          const m = r.ent(4, 30);
          return {
            pregunta: `¿Cuánto vale 1/(1·2) + 1/(2·3) + … + 1/(${m}·${m + 1})?`,
            opciones: distintas([
              { id: 'c', texto: fr(m, m + 1), correcta: true },
              { id: 'uno', texto: '1', error: 'TAL-INF', siFuera: `1 es la suma infinita; con ${m} términos queda 1 − 1/${m + 1}.` },
              { id: 'ultimo', texto: fr(1, m + 1), error: 'TAL-EXTREMO', siFuera: 'Eso es solo lo que se resta al final.' },
              { id: 'cuenta', texto: fr(m - 1, m), error: 'TAL-CONTEO', siFuera: `Eso suma ${m - 1} términos.` },
            ]),
            solucion: { texto: 'Se cancelan los de en medio; quedan el primero y el último.', ecuacion: [`1 − 1/${m + 1} = ${fr(m, m + 1)}`] },
          };
        }
        // 1/(k(k + 2)) = ½(1/k − 1/(k + 2)): sobreviven dos al inicio y dos al final.
        const m = r.ent(4, 12);
        const num = 3 * (m + 1) * (m + 2) - 2 * (m + 2) - 2 * (m + 1), den = 4 * (m + 1) * (m + 2);   // ½(1 + 1/2 − 1/(m+1) − 1/(m+2))
        return {
          pregunta: `¿Cuánto vale 1/(1·3) + 1/(2·4) + … + 1/(${m}·${m + 2})? Usa 1/(k(k + 2)) = ½(1/k − 1/(k + 2)).`,
          opciones: distintas([
            { id: 'c', texto: fr(num, den), correcta: true },
            { id: 'sin-medio', texto: fr(2 * num, den), error: 'TAL-TEL-FACTOR', siFuera: 'Falta multiplicar por ½.' },
            { id: 'uno-solo', texto: fr((m + 2) - 1, 2 * (m + 2)), error: 'TAL-TEL-DOS', siFuera: 'Aquí se cancelan de dos en dos: sobreviven 1 y 1/2 al inicio.' },
            { id: 'inf', texto: fr(3, 4), error: 'TAL-INF', siFuera: '3/4 es la suma infinita; aquí hay una cantidad finita de términos.' },
          ]),
          solucion: { texto: `Sobreviven 1 y 1/2 al inicio; −1/${m + 1} y −1/${m + 2} al final.`, ecuacion: [`½(1 + 1/2 − 1/${m + 1} − 1/${m + 2}) = ${fr(num, den)}`] },
        };
      },
    },
  };

  // ---------- Idea 6: la suma infinita es un límite ----------
  // Cambia: la razón r, arrastrando S₂ = 1 + r · Permanece: a₁ = 1 y los ejes n, Sₙ (de rango fijo) · Progresa: las sumas parciales · Se reserva: la
  // armónica, cuyos términos tienden a 0 y la suma no se detiene · Debe verse: converger es que Sₙ se acerque.
  const RAZONES = { '1/2': [1, 2], '1/3': [1, 3], '2/3': [2, 3], '−1/2': [-1, 2], '1': [1, 1] };
  const parciales = (rr, N) => { let sAcc = 0; return Array.from({ length: N }, (_, k) => { sAcc += rr ** k; return { x: k + 1, y: sAcc }; }); };
  const armonica = N => { let sAcc = 0; return Array.from({ length: N }, (_, k) => (sAcc += 1 / (k + 1))); };
  const ejesS = (xmax, ymax, extra) => Object.assign(ejes(xmax, 0, ymax), extra, { y: Object.assign(ejes(xmax, 0, ymax).y, { nombre: 'Sₙ', color: 'd' }) });
  const geometrica = {
    id: 'serie-geometrica',
    titulo: 'La suma infinita es un límite',
    temas: ['Serie geométrica y convergencia'],
    pieza: 'ejes',
    // Lee (fase 2): serie, suma parcial y converger como palabras; no dice si basta que los términos tiendan a 0.
    lee: {
      tarjetas: [
        { titulo: 'Sumar una lista sin fin', texto: 'Una serie es la suma de los términos de una sucesión, uno tras otro. Si la lista no se acaba, no se puede sumar todo de una vez: se va sumando de a poco.' },
        { titulo: 'Sumas parciales', texto: [Sn('1'), ' es el primer término; ', Sn('2'), ', la suma de los dos primeros; ', Sn('3'), ', la de los tres primeros. Cada suma parcial es un punto verde en el juego.'] },
        { titulo: 'Converger', texto: 'Si las sumas parciales se acercan cada vez más a un número, la serie converge y ese número es su suma. Si no se acercan a ninguno, la serie no converge.' },
        { titulo: 'Qué mirar', texto: 'Al jugar, cambia la razón r y mira si los puntos verdes se detienen en una altura o siguen subiendo sin parar.' },
      ],
    },
    juega: {
      consigna: 'Se suma 1 + r + r² + r³ + … Elige la razón r: cada punto es la suma de los primeros n términos.',
      voz: 'Mira si los puntos se detienen en una altura.',
      controles: [{ id: 'r', etiqueta: 'r', opciones: ['1/2', '1/3', '2/3', '−1/2', '1'].map(t => ({ valor: t, texto: t })) }],
      // Ejes fijos de 0 a 4: con r = 1 las sumas salen por arriba del plano, y eso también se lee.
      dibujo: val => {
        const [p, q] = RAZONES[val.r], rr = p / q, ps = parciales(rr, 10).map(o => Object.assign(o, { color: 'd' }));
        const lim = Math.abs(rr) < 1 ? q / (q - p) : null;
        return { datos: ejesS(11, 4, { puntos: ps.filter(o => o.y <= 4), curvas: lim === null ? [] : [{ puntos: [[0, lim], [11, lim]], color: 'h', discontinua: true, rotulo: fr(q, q - p) }], alt: `Sumas parciales con r = ${val.r}` }), estado: {} };
      },
      lectura: val => {
        const [p, q] = RAZONES[val.r];
        return [Sn('10'), ` = ${f(parciales(p / q, 10)[9].y)} · ${Math.abs(p / q) < 1 ? `se acerca a ${fr(q, q - p)}` : 'crece sin tope'}`];
      },
      minimo: 3,
      // Arrastra el punto S₂ = 1 + r a lo alto: elige la razón más cercana, y las demás sumas lo siguen.
      arrastres: [{ id: 'razon', etiqueta: 'punto S₂ = 1 + r: la razón',
        donde: val => { const [p, q] = RAZONES[val.r], g = lienzoDe(ejesS(11, 4)); return { x: g.X(2), y: g.Y(1 + p / q) }; },
        mover: pt => {
          const r = lienzoDe(ejesS(11, 4)).aY(pt.y) - 1;
          return { r: Object.keys(RAZONES).reduce((m, k) => (Math.abs(RAZONES[k][0] / RAZONES[k][1] - r) < Math.abs(RAZONES[m][0] / RAZONES[m][1] - r) ? k : m)) };
        } }],
    },
    predice: (() => {
      const H = armonica(64), marcas = [1, 2, 4, 8, 16, 32, 64];
      const datos = con => ejesS(64, 5, {
        puntos: (con ? marcas : [1, 2, 4, 8]).map(m => ({ x: m, y: H[m - 1], color: 'd', rotulo: con && m >= 16 ? f(H[m - 1], 1) : undefined })),
        curvas: con ? [{ puntos: [[0, 2], [64, 2]], color: 'h', discontinua: true, rotulo: 'geométrica: 2' }] : [],
        alt: con ? 'Sumas de la armónica en n = 1, 2, 4, …, 64: siguen subiendo y pasan de 4' : 'Sumas de la armónica hasta n = 8',
      });
      return {
        pregunta: 'Los términos de 1 + 1/2 + 1/3 + 1/4 + … se acercan a 0. ¿Sus sumas parciales se acercan a un número fijo?',
        opciones: [
          { id: 'c', texto: 'No: crecen sin tope, aunque despacio', correcta: true },
          { id: 'cero', texto: 'Sí, porque los términos tienden a 0', error: 'TAL-TERMINO-CERO', siFuera: 'Que los términos tiendan a 0 hace falta, pero no basta: aquí la suma no se detiene.' },
          { id: 'dos', texto: 'Sí, a 2, como 1 + 1/2 + 1/4 + …', error: 'TAL-GEOM-ARMONICA', siFuera: `Esa es la geométrica. La armónica ya pasa de 2 en n = 4: S₄ = ${f(H[3])}.` },
        ],
        dibujo: { datos: datos(false), estado: {} },
        revelar: { datos: datos(true), estado: {} },
        coincide: `Coincide: cada vez que n se duplica, la suma crece más de 1/2. En n = 64 ya va en ${f(H[63], 1)}.`,
      };
    })(),
    mira: (() => {
      const G = parciales(0.5, 8), H = armonica(16);
      return {
        datos: ejesS(16, 4, {
          puntos: [...G.map(o => Object.assign(o, { color: 'd', desde: 1 })), ...[1, 2, 4, 8, 16].map(m => ({ x: m, y: H[m - 1], color: 'o', abierto: true, desde: 3, rotulo: m === 16 ? f(H[15], 1) : undefined }))],
          curvas: [{ puntos: [[0, 2], [16, 2]], color: 'h', discontinua: true, rotulo: '2', desde: 2 }],
          alt: 'Las sumas de 1 + 1/2 + 1/4 + … se acercan a 2; las de la armónica pasan de 2 y siguen subiendo',
        }),
        pasos: [
          { estado: { corte: 1 }, texto: 'Con r = 1/2: 1, 1,5, 1,75, 1,875… cada salto es la mitad.', ecuacion: [Sn('n'), ' = 1 + 1/2 + … + 1/2ⁿ⁻¹'] },
          { estado: { corte: 2 }, texto: 'Las sumas se acercan a 2: ese límite es la suma de la serie.', ecuacion: [{ frac: ['1', '1 − 1/2'] }, ' = 2'] },
          { estado: { corte: 3 }, texto: 'La armónica: sus términos también tienden a 0, pero sus sumas pasan de 2.', ecuacion: [Sn('16'), ` = ${f(H[15], 2)}`] },
          { estado: { corte: 3 }, texto: 'Cada bloque, como 1/3 + 1/4, pasa de 1/2.', ecuacion: ['cada bloque > 1/2'] },
        ],
      };
    })(),
    regla: {
      texto: 'Una serie converge si sus sumas parciales se acercan a un número. La geométrica con |r| < 1 suma a₁/(1 − r). Que los términos tiendan a 0 no basta.',
      ecuacion: [{ sub: ['S', '∞'] }, ' = ', { frac: [an('1'), '1 − r'] }, '   ·   ', { llave: ['|r| < 1'], nota: 'si no, no converge' }],
      // Auditoría conceptual (1 dic, docs/investigacion/encargo-4/A-algebra.md, ficha A-ALG-017): con a₁ = 0 todos los términos son 0 y la suma es 0 para cualquier r.
      condicion: 'a₁ no es 0 y |r| < 1. Con a₁ distinto de 0 y |r| ≥ 1, la geométrica no converge; la armónica tiene términos que tienden a 0 y no converge.',
    },
    // Así se resuelve (fase 2): la suma infinita de una geométrica, con el mismo sorteo de «Ahora tú» (converja o no) y las
    // sumas parciales de parciales().
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        const [p, q] = r.uno([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [3, 2], [2, 1], [-2, 1]]);
        const a1 = r.uno([1, 2, 3, 4, 6, 8, 9, 12]);
        const conv = Math.abs(p) < q, rt = fr(p, q), formula = fr(a1 * q, q - p), Lv = a1 * q / (q - p);
        const S = parciales(p / q, conv ? 8 : 5).map(o => ({ x: o.x, y: a1 * o.y, color: 'd' }));
        const Sinf = { sub: ['S', '∞'] };
        const fig = con => {
          const ps = con ? S : S.slice(0, 3), ys = [...ps.map(o => o.y), ...(con && conv ? [Lv] : [])];
          return { datos: ejesR(S.length + 1, Math.min(...ys), Math.max(...ys), {
            puntos: ps, curvas: con && conv ? [{ puntos: [[0, Lv], [S.length + 1, Lv]], color: 'h', discontinua: true, rotulo: formula }] : [],
            alt: `Sumas parciales ${ps.map(o => f(o.y)).join(', ')}${con && conv ? `, que se acercan a ${formula}` : ''}`,
          }, { nombre: 'Sₙ', color: 'd' }), estado: {} };
        };
        const absr = fr(Math.abs(p), q);
        // Para comprobar: la primera suma parcial (desde n = 5) que queda a menos del 2 % del límite.
        const SS = parciales(p / q, 60).map(o => a1 * o.y), nC = conv ? Math.max(5, SS.findIndex(y => Math.abs(y - Lv) <= 0.02 * Math.abs(Lv)) + 1) : 0;
        return {
          enunciado: ['Serie geométrica con ', an('1'), ` = ${a1} y r = ${rt}. ¿Cuánto vale la suma infinita?`],
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: 'Piden la suma infinita: el número al que se acercan las sumas parciales, si es que se acercan a alguno.' },
            { tipo: 'datos', texto: ['El primer término es ', an('1'), ` = ${a1}, y cada término es el anterior por r = ${rt}.`] },
            { tipo: 'regla', texto: 'Una geométrica tiene suma infinita solo si |r| < 1. En ese caso, las sumas parciales se acercan a a₁ dividido entre 1 − r.', ecuacion: [Sinf, ' = ', { frac: [an('1'), '1 − r'] }] },
            conv
              ? { tipo: 'cuentas', texto: `|r| = ${absr} es menor que 1, así que la serie converge.`, ecuacion: [Sinf, ' = ', { frac: [String(a1), `1 − (${rt})`] }, ` = ${formula}`], dibujo: fig(true) }
              : { tipo: 'cuentas', texto: `|r| = ${absr} no es menor que 1. Las primeras sumas parciales lo muestran:`, ecuacion: [`${S.map(o => f(o.y)).join('; ')}; …`], dibujo: fig(true) },
            conv
              ? { tipo: 'sentido', texto: ['Las sumas parciales lo confirman: ', Sn(String(nC)), ` = ${f(SS[nC - 1], 3)}, ya cerca de ${formula}${formula.includes('/') ? ` = ${f(Lv, 3)}` : ''}.`] }
              : { tipo: 'sentido', texto: `La fórmula daría ${formula}, pero las sumas parciales no se acercan a ese número: se alejan cada vez más.` },
          ],
          respuesta: conv ? [Sinf, ` = ${formula}`] : 'No converge: las sumas parciales no se acercan a ningún número.',
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        const [p, q] = r.uno([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [3, 2], [2, 1], [-2, 1]]);
        const a1 = r.uno([1, 2, 3, 4, 6, 8, 9, 12]);
        const conv = Math.abs(p) < q;
        const rt = fr(p, q), formula = fr(a1 * q, q - p);
        const NO = 'No converge';
        return {
          pregunta: ['Serie geométrica con ', an('1'), ` = ${a1} y r = ${rt}. ¿Cuánto vale la suma infinita?`],
          opciones: distintas([
            { id: 'c', texto: conv ? formula : NO, correcta: true },
            conv ? { id: 'no', texto: NO, error: 'TAL-GEOM-NO', siFuera: `Con |r| < 1 los términos se achican lo bastante: la suma se acerca a ${formula}.` }
              : { id: 'formula', texto: formula, error: 'TAL-FORMULA-SIN-CONDICION', siFuera: `La fórmula pide |r| < 1. Con r = ${rt} las sumas no se detienen.` },
            { id: 'signo', texto: fr(a1 * q, q + p), error: 'TAL-SIGNO-R', siFuera: 'Eso divide entre 1 + r; la fórmula usa 1 − r.' },
            { id: 'segundo', texto: fr(a1 * p, q - p), error: 'TAL-SIN-A1', siFuera: 'Eso empieza a sumar desde el segundo término.' },
          ]),
          solucion: conv
            ? { texto: `|r| < 1: la suma es a₁ entre 1 − r.`, ecuacion: [{ frac: [String(a1), `1 − (${rt})`] }, ` = ${formula}`] }
            : { texto: `|r| ≥ 1: los términos no se achican y las sumas no se detienen.`, ecuacion: [`|r| = ${fr(Math.abs(p), q)} ≥ 1`] },
        };
      },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 3D (Mesa 8, 22 dic 2026; docs/3d.md): cinco objetos cuyos trozos son los términos y que juntos forman Sₙ. Todo sale
  // de nucleo/series3d.js. Abre con los cubos: ninguna Predice de la unidad pregunta por ellos.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/series3d.js') : self.Series3D);
  const esc3 = v => S3().escena(v);
  const mesaSumas = {
    id: 'sumas-3d', titulo: 'Sumas que se arman', pieza: 'alg-series-3d',
    consigna: 'Cada grupo naranja es un término de la suma. Cambia n, desarma el objeto y gíralo: hay trozos escondidos detrás.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'cubos', texto: 'Cubos' }, { valor: 'capas', texto: 'Capas' }, { valor: 'mitades', texto: 'Mitades' }, { valor: 'reparto', texto: 'Queso' }, { valor: 'adorno', texto: 'Adorno' }] },
      { id: 'n', etiqueta: 'n', color: 'c-i', min: 2, max: 5, paso: 1, inicio: 3, decimales: 0 },
      { id: 's', etiqueta: 'Desarmar', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.14, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: esc3(v).datos, estado: {} }),
    lectura: v => {
      const e = esc3(v), fin = { cubos: ` = ${e.lado} · ${e.lado}`, capas: ' cubitos', mitades: ' del bloque', reparto: ' por plato', adorno: ' cubos' }[e.caso];
      return [Sn(String(e.n)), ` = ${S3().sumandos(e)} = ${S3().fr(e.suma)}${fin}`];
    },
    invitaciones: [
      { texto: 'Extiende los cubos por completo hasta formar un piso cuadrado de lado 10.',
        logrado: v => v.caso === 'cubos' && esc3(v).lado === 10 && v.s >= 0.96,
        bien: '1 + 8 + 27 + 64 = 100 cubitos, y el piso tiene 10 · 10 = 100.',
        pista: 'El lado del piso aparece en verde. Pausa y lleva «Desarmar» hasta 1.' },
      { texto: 'En «Capas», consigue que la última capa tenga 61 cubitos.',
        logrado: v => v.caso === 'capas' && esc3(v).terminos[v.n - 1][0] === 61,
        bien: 'Al cubo de 125 cubitos le quitas el de 64 y queda esa capa: 61.',
        pista: 'La capa es lo que hay que agregarle a un cubo para formar el siguiente.' },
      { texto: 'Llena el bloque por mitades hasta que falten solo 2 de sus 32 cubitos.',
        logrado: v => v.caso === 'mitades' && esc3(v).resto[1] === 16,
        bien: 'Faltan 2 de 32, que es 1/16. Los trozos ya suman 15/16.',
        pista: 'El hueco es la caja roja. Dos de 32 cubitos son 1/16 del bloque.' },
      { texto: 'Reparte el queso hasta que quede sin repartir menos de 1/10 000.',
        logrado: v => v.caso === 'reparto' && esc3(v).resto[1] > 10000,
        bien: 'Cada etapa deja 1/8 de lo que había: tras cinco queda 1/32 768.',
        pista: 'Con n = 4 todavía queda 1/4096, que es más que 1/10 000.' },
      { texto: 'En el adorno, logra que la última etapa agregue 150 cubos.',
        logrado: v => v.caso === 'adorno' && esc3(v).terminos[v.n - 1][0] === 150,
        bien: 'A cada uno de los 30 cubos anteriores le quedan 5 caras libres: 30 · 5 = 150.',
        pista: 'Cada cubo pegado tapa una de sus seis caras: le quedan cinco.' },
      { texto: 'Guarda dos cubos de «Capas» cuyos totales se diferencien en 37 cubitos.',
        logrado: (v, gs) => { const c = g => g.caso === 'capas', t = g => esc3(g).suma[0]; return c(v) && gs.some(g => c(g) && t(g) === t(v)) && gs.some(g => c(g) && Math.abs(t(g) - t(v)) === 37); },
        bien: '64 − 27 = 37: la diferencia es justo la cuarta capa.',
        pista: 'Los totales son 8, 27, 64 y 125: busca la resta que da 37.' },
    ],
  };

  // Mesa 1: la banda alrededor del límite, con su ancho ε que se arrastra (lo que la idea 2 solo muestra en «Mira»).
  // c: la distancia al límite es c/n, así que todos entran desde el primer n mayor que c/ε.
  const SUC_BANDA = {
    '3 − 2/n': { a: m => 3 - 2 / m, L: 3, c: 2, y0: 0, y1: 4 },
    '2 + (−1)ⁿ/n': { a: m => 2 + (m % 2 ? -1 : 1) / m, L: 2, c: 1, y0: 0, y1: 4 },
    '1/n': { a: m => 1 / m, L: 0, c: 1, y0: -2, y1: 2 },
  };
  const ejeBanda = S => ejes(31, S.y0, S.y1);
  const desdeN = (S, e) => Math.floor(S.c / e + 1e-9) + 1;
  const mesaBanda = {
    id: 'banda', titulo: 'La banda alrededor del límite', pieza: 'ejes',
    consigna: 'Elige una sucesión y arrastra el borde de la banda. Angóstala: ¿desde qué n quedan todos los puntos adentro?',
    controles: [
      { id: 's', etiqueta: 'aₙ', opciones: Object.keys(SUC_BANDA).map(t => ({ valor: t, texto: t })) },
      { id: 'e', etiqueta: 'ancho ε', color: 'c-h', min: 0.05, max: 1, paso: 0.05, inicio: 0.2, decimales: 2 },
    ],
    dibujo: val => {
      const S = SUC_BANDA[val.s], N = desdeN(S, val.e);
      const ps = Array.from({ length: 30 }, (_, k) => ({ x: k + 1, y: S.a(k + 1), color: k + 1 >= N ? 'd' : 'o' }));
      return { datos: ejes(31, S.y0, S.y1, {
        puntos: ps,
        areas: [{ puntos: [[0, S.L - val.e], [31, S.L - val.e], [31, S.L + val.e], [0, S.L + val.e]], color: 'h', cerrada: true }],
        curvas: [{ puntos: [[0, S.L], [31, S.L]], color: 'h', discontinua: true }, ...(N <= 30 ? [{ puntos: [[N, S.y0], [N, S.y1]], color: 'd', discontinua: true, rotulo: `n = ${N}`, en: [N, S.y0] }] : [])],
        alt: `Treinta términos de aₙ = ${val.s} y la banda de ancho ${f(val.e)} alrededor de ${f(S.L)}`,
      }), estado: {} };
    },
    lectura: val => { const S = SUC_BANDA[val.s], N = desdeN(S, val.e); return [`ε = ${f(val.e)}: todos adentro desde n = ${N}${N > 30 ? ' (fuera de vista)' : ''}`]; },
    arrastres: [{ id: 'borde', etiqueta: 'borde de arriba de la banda', color: 'c-h',
      donde: val => { const S = SUC_BANDA[val.s], g = lienzoDe(ejeBanda(S)); return { x: g.X(16), y: g.Y(S.L + val.e) }; },
      mover: (pt, val) => { const S = SUC_BANDA[val.s]; return { e: lienzoDe(ejeBanda(S)).aY(pt.y) - S.L }; } }],
    // Retos comprobados (docs/teoria.md §4d): el n de entrada es desdeN(), el mismo que marca la línea verde.
    invitaciones: [
      { texto: 'Haz que todos los puntos queden adentro desde n = 21.',
        logrado: val => desdeN(SUC_BANDA[val.s], val.e) === 21,
        bien: 'Más angosta la banda, más tarde entran; pero siempre llega un n.' },
      { texto: 'Con 1/n, haz que entren todos desde n = 5.',
        logrado: val => val.s === '1/n' && desdeN(SUC_BANDA[val.s], val.e) === 5,
        bien: '1/n < 0,25 desde n = 5: el límite es 0.' },
      { texto: 'Angosta la banda al mínimo.',
        logrado: val => Math.abs(val.e - 0.05) < 1e-9,
        bien: 'Con ε = 0,05 entran más tarde, pero entran: eso es converger.' },
      { texto: 'Guarda dos sucesiones con la misma banda y distinto n de entrada.',
        logrado: (val, guardados) => guardados.some(g => Math.abs(g.e - val.e) < 1e-9 && g.s !== val.s && desdeN(SUC_BANDA[g.s], g.e) !== desdeN(SUC_BANDA[val.s], val.e))
          && guardados.some(g => g.s === val.s && Math.abs(g.e - val.e) < 1e-9),
        bien: 'Todas llegan a su límite, pero unas tardan más.' },
    ],
  };
  // Mesa 2: la serie geométrica con a₁ y r libres, de −1,2 a 1,2 (r = 1, r = −1 y |r| > 1 incluidos).
  const EJE_RAZON = (e => Object.assign(e, { y: Object.assign(e.y, { nombre: 'Sₙ', color: 'd' }) }))(ejes(16, -4, 12));
  const mesaRazon = {
    id: 'razon', titulo: 'La razón que se arrastra', pieza: 'ejes',
    consigna: 'Elige a₁ y arrastra S₂ = a₁ + a₁r para cambiar la razón. ¿Para qué razones las sumas se detienen en una altura?',
    controles: [
      { id: 'a1', etiqueta: 'a₁', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      { id: 'r', etiqueta: 'r', min: -1.2, max: 1.2, paso: 0.1, inicio: 0.5, decimales: 1 },
    ],
    dibujo: val => {
      let acc = 0;
      const ps = Array.from({ length: 15 }, (_, k) => { acc += val.a1 * val.r ** k; return { x: k + 1, y: acc, color: 'd' }; });
      const conv = Math.abs(val.r) < 1 - 1e-9, lim = val.a1 / (1 - val.r);
      return { datos: Object.assign({}, EJE_RAZON, {
        puntos: ps.filter(o => o.y >= EJE_RAZON.y.min && o.y <= EJE_RAZON.y.max),
        curvas: conv ? [{ puntos: [[0, lim], [16, lim]], color: 'h', discontinua: true, rotulo: f(lim) }] : [],
        alt: `Sumas parciales de la geométrica con a₁ = ${val.a1} y r = ${f(val.r, 1)}`,
      }), estado: {} };
    },
    lectura: val => {
      const conv = Math.abs(val.r) < 1 - 1e-9;
      return [`a₁ = ${val.a1}, r = ${f(val.r, 1)}: ${conv ? `la suma es ${f(val.a1 / (1 - val.r))}` : 'no converge'}`];
    },
    // Una sola manija: S₁ y S₂ quedan a 16 px y sus zonas de toque se pisarían; a₁ va con − y +.
    arrastres: [
      { id: 's2', etiqueta: 'S₂ = a₁ + a₁r: la razón',
        donde: val => { const g = lienzoDe(EJE_RAZON); return { x: g.X(2), y: g.Y(val.a1 * (1 + val.r)) }; },
        mover: (pt, val) => ({ r: lienzoDe(EJE_RAZON).aY(pt.y) / val.a1 - 1 }) },
    ],
    invitaciones: [
      { texto: 'Haz que la suma total sea exactamente 6.',
        logrado: val => Math.abs(val.r) < 1 - 1e-9 && Math.abs(val.a1 / (1 - val.r) - 6) < 1e-9,
        bien: 'a₁/(1 − r) = 6: las sumas parciales se detienen en esa altura.' },
      { texto: 'Consigue una razón con la que las sumas no se detengan.',
        logrado: val => Math.abs(val.r) >= 1 - 1e-9,
        bien: 'Con |r| ≥ 1 los términos no se achican: la serie no converge.' },
      { texto: 'Con razón negativa, haz que la suma converja.',
        logrado: val => val.r < -1e-9 && Math.abs(val.r) < 1 - 1e-9,
        bien: 'Los términos alternan de signo: la suma queda por debajo de a₁.' },
      { texto: 'Busca la mayor suma que todavía converja.',
        logrado: val => Math.abs(val.r) < 1 - 1e-9 && Math.abs(val.a1 / (1 - val.r) - MAX_SUMA_GEO) < 1e-9,
        bien: '3/(1 − 0,9) = 30: cerca de r = 1, la suma crece mucho.' },
    ],
  };
  // Mesa 3: la progresión aritmética que se arma con dos puntos (a₁ y a₆, lejos para que sus manijas no se pisen), y su suma S₆ (las ideas no la dejan arrastrar).
  const EJE_PA = ejes(7, -10, 15);
  const sumaPA = val => 3 * (val.a1 + (val.a1 + 5 * val.d));
  // La mayor suma convergente de la mesa de la razón (a₁ de 1 a 3, |r| < 1 en pasos de 0,1): se calcula, no se escribe.
  const MAX_SUMA_GEO = Math.max(...[1, 2, 3].flatMap(a1 => Array.from({ length: 19 }, (_, k) => (k - 9) / 10).map(r => a1 / (1 - r))));
  const mesaAritmetica = {
    id: 'aritmetica', titulo: 'Progresión con dos puntos', pieza: 'ejes',
    consigna: 'Arrastra el primer término y el sexto: la diferencia d sale de los dos. Mira los seis términos y su suma.',
    controles: [
      { id: 'a1', etiqueta: 'a₁', color: 'c-o', min: 0, max: 5, paso: 1, inicio: 2, decimales: 0 },
      { id: 'd', etiqueta: 'd', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: val => {
      const ps = [1, 2, 3, 4, 5, 6].map(m => ({ x: m, y: val.a1 + (m - 1) * val.d, color: 'o' }));
      return { datos: Object.assign({}, EJE_PA, {
        puntos: ps, curvas: [{ puntos: ps.map(o => [o.x, o.y]), color: 'o', discontinua: true }],
        alt: `Seis términos: ${ps.map(o => f(o.y)).join(', ')}`,
      }), estado: {} };
    },
    lectura: val => { const a6 = val.a1 + 5 * val.d; return [an('1'), ` = ${val.a1}, d = ${f(val.d)}: `, an('6'), ` = ${f(a6)} · `, Sn('6'), ` = ${f(3 * (val.a1 + a6))}`]; },
    arrastres: [
      { id: 'a1', etiqueta: 'primer término', color: 'c-o',
        donde: val => { const g = lienzoDe(EJE_PA); return { x: g.X(1), y: g.Y(val.a1) }; },
        mover: pt => ({ a1: lienzoDe(EJE_PA).aY(pt.y) }) },
      { id: 'a6', etiqueta: 'sexto término: la diferencia',
        donde: val => { const g = lienzoDe(EJE_PA); return { x: g.X(6), y: g.Y(val.a1 + 5 * val.d) }; },
        mover: (pt, val) => ({ d: (lienzoDe(EJE_PA).aY(pt.y) - val.a1) / 5 }) },
    ],
    invitaciones: [
      { texto: 'Haz que la suma de los seis términos sea 0.',
        logrado: val => sumaPA(val) === 0,
        bien: 'Positivos y negativos se cancelan: a₁ + a₆ = 0.' },
      { texto: 'Consigue una progresión constante.',
        logrado: val => val.d === 0,
        bien: 'd = 0: todos los términos iguales, una recta horizontal.' },
      { texto: 'Busca la mayor suma posible de los seis términos.',
        logrado: val => sumaPA(val) === Math.max(...[0, 1, 2, 3, 4, 5].flatMap(a1 => [-2, -1, 0, 1, 2].map(d => sumaPA({ a1, d })))),
        bien: 'a₁ = 5 y d = 2: 3 · (5 + 15) = 60.' },
      { texto: 'Guarda dos progresiones distintas con la misma suma de seis términos.',
        logrado: (val, guardados) => guardados.some(g => (g.a1 !== val.a1 || g.d !== val.d) && sumaPA(g) === sumaPA(val)) && guardados.some(g => g.a1 === val.a1 && g.d === val.d),
        bien: 'La suma solo mira a₁ + a₆: muchas progresiones la comparten.' },
    ],
  };

  return {
    unidad: 'algebra.sucesiones-y-series',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/series3d.js', '/nucleo/kit/piezas/alg-series-3d.js'],
    // Laboratorio: la mesa 3D y tres mesas propias con gesto directo (banda ε, razón libre, progresión con su suma).
    laboratorio: [mesaSumas, mesaBanda, mesaRazon, mesaAritmetica],
    // Glosario por tema (docs/teoria.md §4d): las palabras que esta unidad estrena en álgebra.
    glosario: [
      { termino: 'sucesión', formas: ['sucesión', 'sucesiones'], simbolo: 'aₙ', def: 'Lista ordenada de números: el primero, el segundo, el tercero, y así sin fin.',
        ejemplo: '1, 4, 9, 16…: aₙ = n².' },
      { termino: 'progresión aritmética', formas: ['progresión aritmética', 'progresiones aritméticas'],
        def: 'Sucesión en la que cada término es el anterior más un número fijo d, la diferencia.', ejemplo: '2, 5, 8, 11…: d = 3.', ver: ['progresión geométrica'] },
      { termino: 'progresión geométrica', formas: ['progresión geométrica', 'progresiones geométricas'],
        def: 'Sucesión en la que cada término es el anterior por un número fijo r, la razón.', ejemplo: '3, 6, 12, 24…: r = 2.', ver: ['progresión aritmética'] },
      { termino: 'límite', formas: ['límite', 'límites'], simbolo: 'L', def: 'El número al que los términos se acercan tanto como se quiera, desde algún lugar en adelante.',
        ejemplo: '3 − 2/n se acerca a 3.', ver: ['convergente'] },
      { termino: 'convergente', formas: ['convergente', 'convergentes', 'converge', 'convergen', 'converja'], def: 'Así es una sucesión o serie que tiene un límite.',
        ejemplo: '1/n lo es: tiende a 0.', ver: ['límite', 'serie'] },
      { termino: 'sucesión recurrente', formas: ['sucesión recurrente', 'sucesiones recurrentes'], def: 'La que da cada término a partir de los anteriores.',
        ejemplo: 'Fibonacci: aₙ = aₙ₋₁ + aₙ₋₂.', ver: ['condiciones iniciales'] },
      { termino: 'condiciones iniciales', formas: ['condiciones iniciales', 'condición inicial'], def: 'Los primeros términos que hay que dar para que una regla recurrente arranque.' },
      { termino: 'serie', formas: ['serie', 'series'], def: 'La suma de los términos de una sucesión, uno tras otro.', ejemplo: '1/2 + 1/4 + 1/8 + … = 1.', ver: ['suma parcial'] },
      { termino: 'suma parcial', formas: ['suma parcial', 'sumas parciales'], simbolo: 'Sₙ', def: 'La suma de los n primeros términos.', ejemplo: 'Para 1, 3, 5, 7: S₃ = 9.' },
      { termino: 'suma telescópica', formas: ['suma telescópica', 'sumas telescópicas'], def: 'Suma en la que los términos de en medio se cancelan y solo quedan el primero y el último.' },
    ],
    historia: {
      texto: 'Las series infinitas resultaron muy útiles para calcular, pero sumar infinitos términos con las reglas de las sumas finitas podía llevar a errores. En su Curso de análisis de 1821, Cauchy impulsó estudiar la convergencia de forma explícita. La pregunta que queda es qué significa sumar infinitos términos: se mira la sucesión de sumas parciales y su límite.',
      pregunta: '¿Se puede sumar algo que nunca termina?',
      fuente: { titulo: 'O’Connor y Robertson, Augustin-Louis Cauchy — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Cauchy/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'sumas-3d': ['serie-geometrica', 'telescopica', 'progresiones'],
      'banda': ['limite'],
      'razon': ['serie-geometrica'],
      'aritmetica': ['progresiones'],
    },
    ideas: [progresiones, limite, recurrentes, gauss, telescopica, geometrica],
  };
});
