/*
 * Teoría de «Inecuaciones» (algebra.inecuaciones), rama «Ecuaciones e inecuaciones» de Álgebra: después de «Ecuaciones de
 * primer y segundo grado»; la siguen «Valor absoluto y radicales», «Sistemas» y «Programación lineal».
 *
 * Etapa 11 del método delegado (1 dic 2026; docs/etapa11/propuesta-algebra.md, con sus «Decisiones tomadas»). Cinco ideas;
 * las cuatro de antes conservan su id y su Predice (pregunta, correcta e ids de opción; en `cuadraticas` cambió el
 * distractor `pm`, que repetía otro) y entra `sistemas` (el avance: REHECHAS_E6 de nucleo/avance.js, marca estudiadaIN).
 * 1 «Inecuación lineal» (`lineales`: la placa del ascensor) · 2 «Dos condiciones a la vez» (`sistemas`: la regla de
 * estatura de un juego mecánico) · 3 «Inecuación cuadrática» (`cuadraticas`: la pelota y la marca de la pared) · 4 «Puntos
 * críticos» (`puntos-criticos`: la caja de cartón) · 5 «Inecuación fraccionaria» (`fraccionarias`: el recibo de la
 * imprenta). Los objetos son de la pieza nueva alg-limites (de prueba).
 *
 * Intervalos con la notación del curso (Funciones, Trigonometría, inecuaciones-planteo y San Marcos): ⟨a; b⟩ abierto,
 * [a; b] cerrado, «;» entre los extremos, ∞ siempre con ⟨ o ⟩, ∪ para juntar, ∅ vacío y ℝ todos los reales.
 * Letras (la tabla entera va en `letras`): x la incógnita; a, b, c los coeficientes; r₁ y r₂ las raíces; Δ el
 * discriminante; k un número por hallar; t y h, el tiempo y la altura de la pelota; p y q, los ceros del juego de la idea 5.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - violeta (c-f): la incógnita x (y t en el juego de la pelota) y el conjunto solución: lo que se busca;
 *   - naranja (c-o): los coeficientes, el número que multiplica a x;
 *   - turquesa (c-i): los puntos críticos y las raíces: los bordes;
 *   - tinta: los signos + y − de cada tramo y las condiciones A y B. Ni carmín ni verde (la prueba propia lo comprueba).
 *
 * Errores: AL19 (resolver como ecuación; parcial: Blanco y Garrote 2007, ficha BA06 del encargo 3), AL20 (no invertir el
 * sentido; hipótesis) y AL21 (multiplicar por una expresión de signo desconocido; parcial) de
 * docs/investigacion/algebra-funciones-ideas-erroneas.md; AL16 (transponer sin cambiar el signo; hipótesis). Los TAL-*
 * son hipótesis de diseño (los de cada idea en su comentario). Práctica: plantillas/inecuaciones-practica/ (tipos por
 * idea). Las escenas viejas grafica-perillas e inecuaciones-planteo van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let v = 0; while (v === 0) v = lo + Math.floor(r() * (hi - lo + 1)); return v; };
    r.mezclar = l => { const z = l.slice(); for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; } return z; };
    return r;
  }
  // Texto plano; Kit.plano no conoce las fracciones { frac }: se escriben «a/b» (con paréntesis si hace falta).
  const sinFrac = t => (Array.isArray(t) ? t.map(sinFrac) : t && typeof t === 'object' && t.frac
    ? t.frac.map(p => { const s = Kit.plano(sinFrac(p)); return /^[\w²]+$|^\(.*\)$/.test(s) && !/[()].*[()].*[()]/.test(s) ? s : `(${s})`; }).join('/') : t);
  const plano = t => Kit.plano(sinFrac(t));
  // Opciones distintas por su texto (la correcta primero), hasta cuatro, en tinta (el color queda en la solución).
  function distintas(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  // Un caso con 3 opciones distintas o más (las preguntas de ℝ o ∅ tienen 3; las demás, 4).
  function conOpciones(caso, r) {
    for (let i = 0; i < 300; i++) { const c = caso(r); if (c && c.opciones.length >= (c._minimo || 4)) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  const mcd = (p, q) => (q ? mcd(q, p % q) : Math.abs(p));
  // Fracción reducida como texto: «3», «−3/2».
  function fr(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g;
    return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  }
  const par = v => (v < 0 ? `(${f(v)})` : f(v));
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (Gerson: una ecuación por línea)

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'incógnita': 'f', 'conjunto solución': 'f', 'coeficiente': 'o', 'punto crítico': 'i', 'raíz': 'i' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const X = ficha('incógnita'), SOL = ficha('conjunto solución'), CO = ficha('coeficiente'), PC = ficha('punto crítico'), RA = ficha('raíz');
  const x = X('x');
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov); el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}⁠` });

  // ---------- Intervalos y conjuntos ----------
  // Un borde: número o texto («5/2»). Un trozo: { a, b, ca, cb } (a o b null: −∞ o +∞; ca y cb: el borde entra).
  const borde = v => (typeof v === 'string' ? v : f(v));
  const trozo = I => (I.a !== null && I.b !== null && I.a === I.b ? `{${borde(I.a)}}`
    : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + borde(I.a)}; ${I.b === null ? '+∞⟩' : borde(I.b) + (I.cb ? ']' : '⟩')}`);
  const conjunto = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  // x rel k como intervalo (k número o texto).
  const ivRel = (rel, k) => trozo(rel === '<' ? { a: null, b: k, cb: false } : rel === '≤' ? { a: null, b: k, cb: true } : rel === '>' ? { a: k, ca: false, b: null } : { a: k, ca: true, b: null });
  const VUELTA = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, OPUESTA = { '<': '≥', '>': '≤', '≤': '>', '≥': '<' }, ESTRICTA = { '<': '≤', '>': '≥', '≤': '<', '≥': '>' };
  const conIgual = rel => rel === '≤' || rel === '≥';
  const REL = { '<': v => v < 0, '>': v => v > 0, '≤': v => v <= 0, '≥': v => v >= 0 };

  // ---------- Motor de signos: N(x)/D(x) rel 0 con N y D factorizados en (x − r)^m, y un signo delante ----------
  const valor = (num, den, signo, v) => signo * num.reduce((p, k) => p * (v - k.r) ** k.m, 1) / den.reduce((p, k) => p * (v - k.r) ** k.m, 1);
  const criticosDe = (num, den) => [...new Set([...num, ...den].map(k => k.r))].sort((p, q) => p - q);
  const medio = (a, b) => (a === null ? (b === null ? 0 : b - 1) : b === null ? a + 1 : (a + b) / 2);
  function resolver(num, den, signo, rel) {
    const C = criticosDe(num, den), enDen = c => den.some(k => k.r === c), items = [];
    for (let i = 0; i <= C.length; i++) {
      const a = i ? C[i - 1] : null, b = i < C.length ? C[i] : null;
      items.push({ seg: true, a, b, ok: REL[rel](valor(num, den, signo, medio(a, b))) });
      if (b !== null) items.push({ seg: false, c: b, ok: !enDen(b) && conIgual(rel) });
    }
    const trozos = []; let cur = null;
    for (const it of items) {
      if (!it.ok) { if (cur) trozos.push(cur); cur = null; continue; }
      if (it.seg) { if (cur && cur.b === it.a && it.a !== null) { cur.b = it.b; cur.cb = false; } else { if (cur) trozos.push(cur); cur = { a: it.a, ca: false, b: it.b, cb: false }; } }
      else if (cur && cur.b === it.c) cur.cb = true; else { if (cur) trozos.push(cur); cur = { a: it.c, ca: true, b: it.c, cb: true }; }
    }
    if (cur) trozos.push(cur);
    return trozos;
  }
  const S = (num, den, signo, rel) => conjunto(resolver(num, den, signo, rel));
  function tramos(num, den, signo) {
    const C = criticosDe(num, den), out = [];
    for (let i = 0; i <= C.length; i++) { const a = i ? C[i - 1] : null, b = i < C.length ? C[i] : null; out.push({ a, b, mas: valor(num, den, signo, medio(a, b)) > 0 }); }
    return out;
  }
  // Un factor (x − r)^m como texto: «x», «(x + 2)», «(x − 1)²»; un producto con su signo delante.
  const SUP = { 2: '²', 3: '³', 4: '⁴' };
  const factorTxt = ({ r, m }) => (r === 0 ? (m > 1 ? `x${SUP[m]}` : 'x') : `(x ${r > 0 ? '−' : '+'} ${f(Math.abs(r))})${m > 1 ? SUP[m] : ''}`);
  // El factor x va primero: «x(x + 2)²(x − 5)», no «(x + 2)²x(x − 5)».
  const productoTxt = (l, signo = 1) => `${signo < 0 ? '−' : ''}${[...l.filter(k => k.r === 0), ...l.filter(k => k.r !== 0)].map(factorTxt).join('')}`;
  // Polinomio con coeficientes de mayor a menor grado: [1, −5, 6] → «x² − 5x + 6».
  function poli(cs, L = 'x') {
    const n = cs.length - 1, out = [];
    cs.forEach((c, k) => {
      if (!c) return;
      const e = n - k, abs = Math.abs(c), lit = e === 0 ? '' : e === 1 ? L : L + SUP[e];
      out.push((c < 0 ? (out.length ? ' − ' : '−') : (out.length ? ' + ' : '')) + (abs === 1 && lit ? '' : f(abs)) + lit);
    });
    return out.join('') || '0';
  }
  const lin = (a, b) => poli([a, b]);
  const signoTxt = mas => (mas ? '+' : '−');

  // ---------- Figuras: la recta (pieza recta) y los ejes (pieza ejes) ----------
  const RECTA = () => Kit.piezas.recta, EJES = () => Kit.piezas.ejes;
  const inversa = (escala, a, b) => px => a + (px - escala(a)) * (b - a) / (escala(b) - escala(a));
  const enRecta = (datos, v, fila) => { const g = RECTA().geometria(datos); return { x: g.x(v), y: g.filaY(fila) }; };
  const deRecta = (datos, px) => RECTA().geometria(datos).v(px);
  // La manija debajo de la recta, no sobre el punto: su anillo violeta tapaba el punto en tinta del número que no cumple
  // (lector en frío, 1 dic: «el texto dice tinta y se ve violeta»).
  const bajoRecta = (datos, v) => { const g = RECTA().geometria(datos); return { x: g.x(v), y: g.manija }; };
  // La «x» va sobre la punta de la flecha; o.enunciado: la desigualdad que se pregunta, arriba, en sus colores.
  // El rótulo de un rayo (un borde en ∞) va sobre su borde finito, no al medio: centrado, «A» quedaba sobre la punta de
  // la flecha B y «x > 2» sobre la guía del 6 (lector en frío, 1 dic). Se dibuja como un punto igual al extremo.
  const rotuloEnBorde = e => (e.tipo === 'intervalo' && e.rotulo && (e.a === null) !== (e.b === null)
    ? [Object.assign({}, e, { rotulo: '' }), Object.assign({ tipo: 'punto', x: e.a === null ? e.b : e.a, color: e.color, fila: e.fila, rotulo: e.rotulo },
      (e.a === null ? !e.cb : !e.ca) ? { abierto: true } : {}, e.desde !== undefined ? { desde: e.desde } : {})]
    : [e]);
  const recta = (min, max, elementos, alt, o = {}) => Object.assign({ min, max, paso: 1, cada: o.cada || (max - min > 12 ? 2 : 1), decimales: 0, variable: 'x', variableAlFinal: true, color: 'f', filas: o.filas || 2, elementos: elementos.flatMap(rotuloEnBorde), alt },
    o.enunciado ? { enunciado: o.enunciado } : {});
  // Segmentos de un enunciado: x en violeta, los números que multiplican a x en naranja.
  const EN = (...l) => l.map(z => (Array.isArray(z) ? z : [z, null]));
  const RF = (min, max, elementos, alt, o) => ({ pieza: 'recta', datos: recta(min, max, elementos, alt, o), estado: {} });
  // El trozo de una solución como elementos de la recta (fila 2, violeta).
  const solucionEn = (trozos, fila = 2, rot = 'solución', desde) => trozos.map((I, k) => (I.a !== null && I.a === I.b
    ? { tipo: 'punto', x: I.a, color: 'f', fila, rotulo: k ? '' : rot, desde }
    : { tipo: 'intervalo', a: I.a, b: I.b, ca: !!I.ca, cb: !!I.cb, color: 'f', fila, rotulo: k ? '' : rot, desde }));
  // La recta con los signos de cada tramo (fila 1, en tinta), los puntos críticos (fila 0, turquesa) y, si se pide, la
  // solución (fila 2). Un cero del denominador va siempre hueco (nunca entra: lector en frío, 1 dic, lo veía lleno);
  // o.hueco le agrega el rótulo «no entra». Con una desigualdad estricta, los ceros de arriba también van huecos; sin
  // desigualdad (rel null) van llenos: ahí la expresión vale 0. o.rotulos: { valor: 'p' } nombra un punto crítico;
  // o.sinPuntos: solo la recta (Predice de la idea 5, para no adelantar cuál entra).
  function rectaSignos(num, den, signo, rel, o = {}) {
    const C = criticosDe(num, den);
    const lo = o.min !== undefined ? o.min : Math.min(...C) - 2, hi = o.max !== undefined ? o.max : Math.max(...C) + 2;
    const sol = rel ? resolver(num, den, signo, rel) : [];
    // Cada punto crítico lleva su número encima: la pieza ralea los números del eje cuando no caben, y el −3 caía en una
    // rayita sin número (lector en frío, 1 dic).
    const els = [
      // Los signos van como cotas, sin círculos: un círculo en la recta dice si un borde entra o no.
      ...(o.sinSignos ? [] : tramos(num, den, signo).map(t => ({ tipo: 'distancia', a: t.a === null ? lo : t.a, b: t.b === null ? hi : t.b, color: null, rotulo: signoTxt(t.mas), fila: 1, desde: o.signosDesde }))),
      ...(o.sinPuntos ? [] : C.map(c => {
        const abajo = den.some(k => k.r === c), rot = (o.rotulos || {})[c];
        const abierto = abajo || (rel !== null && rel !== undefined && !conIgual(rel));
        return Object.assign({ tipo: 'punto', x: c, color: 'i', fila: 0, desde: o.criticosDesde }, abierto ? { abierto: true } : {},
          rot ? { rotulo: rot } : abajo && o.hueco ? { rotulo: 'no entra' } : { rotulo: f(c) });
      })),
      ...(o.solucion ? solucionEn(sol, 2, 'solución', o.solucionDesde) : []),
      ...(o.extra || []),
    ];
    return recta(lo, hi, els, o.alt || `Recta con los puntos críticos ${C.map(f).join(', ')}${o.sinSignos ? '' : ' y el signo de cada tramo'}${o.solucion ? `; solución ${conjunto(sol)}` : ''}`, { filas: o.solucion ? 2 : 1, enunciado: o.enunciado });
  }
  const RS = (num, den, signo, rel, o) => ({ pieza: 'recta', datos: rectaSignos(num, den, signo, rel, o), estado: {} });

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    sumar: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    positivo: 'Multiplicar o dividir los dos lados entre un positivo conserva el sentido',
    negativo: 'Multiplicar o dividir los dos lados entre un negativo invierte el sentido: < pasa a >, y ≤ pasa a ≥ (y al revés)',
    intervalo: 'Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra; ∞ siempre va con ⟨ o ⟩',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …: números sin parte decimal',
    comun: 'Un sistema de inecuaciones se cumple donde se cumplen todas a la vez',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    cuadratica: 'Con a > 0 y raíces r₁ < r₂, ax² + bx + c es negativa entre ellas y positiva fuera; con a < 0, al revés',
    delta: 'Δ = b² − 4ac; si Δ < 0, ax² + bx + c no tiene raíces reales y tiene siempre el signo de a',
    cuadrado: 'Un número al cuadrado nunca es negativo; vale 0 solo si el número es 0',
    signos: 'Un producto es positivo si tiene una cantidad par de factores negativos, y negativo si es impar',
    par: 'Un factor con exponente par no cambia de signo al cruzar su cero',
    denominador: 'Una fracción no existe donde su denominador vale 0',
    menosUno: 'r − x = −(x − r)',
  };

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // ---------- Idea 1: inecuación lineal (la placa del ascensor) ----------
  // Objeto: la placa «carga máxima 600 kg» (Lee). Cambia: el número que se prueba en 2x + 3 ≤ 11 (o < 11). · Permanece: el
  // coeficiente positivo 2. · Progresa: dónde está el borde entre los que cumplen y los que no. · Se reserva: dividir
  // entre un negativo (la predicción, −2x > 8). · Debe verse: muchos números cumplen; el borde entra solo con ≤.
  // Errores (los TAL-*, hipótesis de diseño): AL20 no invierte el sentido (hipótesis) · TAL-VOLTEA-POSITIVO lo invierte
  // con un positivo · TAL-BORDE pone o
  // quita el borde · TAL-SIGNO-DIV divide entre el valor sin su signo · AL16 pasa un término sin cambiarle el signo
  // (hipótesis) · TAL-SUMA-X junta las x sumándolas · TAL-MULTIPLICA-UNO multiplica por el común solo un lado ·
  // TAL-SUMA-DEN junta x/m − x/n como x/(m − n) · TAL-UN-MIEMBRO resta solo en el miembro del medio.
  const mon = a => `${a === 1 ? '' : a === -1 ? '−' : f(a)}x`;
  const DISTRIB = 'a(m + n) = am + an;   −(m − n) = −m + n';
  const quita = b => `${b > 0 ? 'resta' : 'suma'} ${f(Math.abs(b))}`;
  // Un valor de prueba dentro de x rf k (entero o medio).
  const dentroDe = (rf, k) => (rf === '<' || rf === '≤' ? Math.floor(k) - 1 : Math.ceil(k) + 1);
  const rectaSol = (k, rf, o = {}) => recta(Math.round(k) - 6, Math.round(k) + 6, [
    ...(o.sol ? [{ tipo: 'intervalo', a: rf === '<' || rf === '≤' ? null : k, b: rf === '<' || rf === '≤' ? k : null, ca: rf === '≥', cb: rf === '≤', color: 'f', fila: 1, rotulo: 'solución' }] : []),
    ...(o.prueba !== undefined ? [{ tipo: 'punto', x: o.prueba, color: 'f', fila: 2, rotulo: 'cumple' }] : []),
  ], o.sol ? `Tramo solución: x ${rf} ${f(k)}${o.prueba !== undefined ? `; con x = ${f(o.prueba)} se cumple` : ''}` : 'Recta de x sin marcar');

  function casoDespejar(r) {
    const a = (r() < 0.65 ? -1 : 1) * r.ent(2, 6), k = r.ent(-6, 6), b = r.noCero(-9, 9), c = a * k + b, rel = r.uno(['<', '>', '≤', '≥']);
    const rf = a > 0 ? rel : VUELTA[rel], t = dentroDe(rf, k);
    return {
      pregunta: [`Resuelve ${lin(a, b)} ${rel} ${f(c)}.`],
      datos: [DD.sumar, DD.positivo, DD.negativo, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: ivRel(rf, k), correcta: true },
        { id: 'voltea', texto: ivRel(VUELTA[rf], k), error: a < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO',
          siFuera: a < 0 ? `Bien llegar a ${mon(a)} ${rel} ${f(c - b)} y dividir: da ${f(k)}. Pero ${f(a)} es negativo y el sentido se invierte: x ${rf} ${f(k)}.`
            : `Bien dividir ${f(c - b)} entre ${f(a)}: da ${f(k)}. Pero ${f(a)} es positivo y el sentido se queda: x ${rf} ${f(k)}.` },
        { id: 'borde', texto: ivRel(ESTRICTA[rf], k), error: 'TAL-BORDE',
          siFuera: conIgual(rel) ? `Bien el ${f(k)} y el sentido. Pero hay igual: con x = ${f(k)} los dos lados dan ${f(c)}, así que ${f(k)} entra.`
            : `Bien el ${f(k)} y el sentido. Pero la desigualdad es estricta: con x = ${f(k)} queda ${f(c)} ${rel} ${f(c)}, falso; ${f(k)} no entra.` },
        a < 0 && k !== 0 ? { id: 'signo', texto: ivRel(rel, -k), error: 'TAL-SIGNO-DIV', siFuera: `Bien quitar el ${f(b)}. Pero ${f(c - b)} entre ${f(a)} da ${f(k)}, no ${f(-k)}, y además el sentido se invierte.` } : null,
        { id: 'transpone', texto: ivRel(rf, fr(c + b, a)), error: 'AL16', siFuera: `Bien dividir entre ${f(a)}${a < 0 ? ' e invertir' : ''}. Pero el ${f(b)} cambia de signo al pasar: queda ${f(c - b)}, no ${f(c + b)}, que da ${fr(c + b, a)}.` },
      ]),
      solucion: { texto: `Se ${quita(b)} en los dos lados y se divide entre ${f(a)}${a < 0 ? ', negativo: el sentido se invierte' : ''}.`, ecuacion: [`${mon(a)} ${rel} ${f(c - b)}  ⇒  `, x, ` ${rf} ${f(k)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden todos los valores de x que cumplen la desigualdad, escritos como intervalo.' },
        { tipo: 'datos', texto: [`El número que multiplica a x es `, CO(f(a)), `, ${a < 0 ? 'negativo' : 'positivo'}; el número suelto es ${f(b)}.`] },
        { tipo: 'regla', texto: 'Quitar lo mismo de los dos lados no cambia el sentido. Al dividir entre el número que multiplica a x, el sentido se invierte solo si ese número es negativo.' },
        { tipo: 'cuentas', texto: `Se ${quita(b)} en los dos lados y se divide entre ${f(a)}${a < 0 ? ': como es negativo, el sentido se invierte' : ': es positivo, el sentido se queda'}.`,
          ecuacion: [`${mon(a)} ${rel} ${f(c - b)}  ⇒  `, x, ` ${rf} ${f(k)}`], dibujo: { datos: rectaSol(k, rf, { sol: true }), estado: {} } },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(t)}, que está en la solución: la desigualdad se cumple.`, ecuacion: [`${f(a)} · ${par(t)} ${b > 0 ? '+' : '−'} ${f(Math.abs(b))} = ${f(a * t + b)}`, SEP, `${f(a * t + b)} ${rel} ${f(c)}`],
          dibujo: { datos: rectaSol(k, rf, { sol: true, prueba: t }), estado: {} } },
      ],
      respuesta: [SOL(ivRel(rf, k))],
      dibujo: { datos: rectaSol(k, rf), estado: {} },
      _v: { tipo: 'despejar', a, b, c, rel },
    };
  }
  function casoDosLados(r) {
    const a1 = r.ent(1, 6), a2 = r.ent(1, 7);
    if (a1 === a2) return null;
    const a = a1 - a2, k = r.ent(-5, 6), b1 = r.ent(-9, 9), b2 = a * k + b1, rel = r.uno(['<', '>', '≤', '≥']);
    const rf = a > 0 ? rel : VUELTA[rel], t = dentroDe(rf, k);
    const izq = lin(a1, b1), der = lin(a2, b2);
    return {
      pregunta: [`Resuelve ${izq} ${rel} ${der}.`],
      datos: [DD.sumar, DD.positivo, DD.negativo, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: ivRel(rf, k), correcta: true },
        { id: 'voltea', texto: ivRel(VUELTA[rf], k), error: a < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO',
          siFuera: a < 0 ? `Bien llegar a ${mon(a)} ${rel} ${f(b2 - b1)}. Pero ${f(a)} es negativo: al dividir, el sentido se invierte y queda x ${rf} ${f(k)}.`
            : `Bien llegar a ${mon(a)} ${rel} ${f(b2 - b1)}. Pero ${f(a)} es positivo: el sentido se queda, x ${rf} ${f(k)}.` },
        { id: 'borde', texto: ivRel(ESTRICTA[rf], k), error: 'TAL-BORDE', siFuera: `Bien el ${f(k)} y el sentido. Pero ${conIgual(rel) ? 'hay igual: el borde entra' : 'la desigualdad es estricta: el borde no entra'}.` },
        { id: 'suma-x', texto: ivRel(rel, fr(b2 - b1, a1 + a2)), error: 'TAL-SUMA-X', siFuera: `Bien pasar los números a la derecha: ${f(b2 - b1)}. Pero ${mon(a2)} se resta de los dos lados; sumarlo da ${mon(a1 + a2)} y el borde ${fr(b2 - b1, a1 + a2)}.` },
        { id: 'transpone', texto: ivRel(rf, fr(b2 + b1, a)), error: 'AL16', siFuera: `Bien juntar las x: ${mon(a)}. Pero el ${f(b1)} cambia de signo al pasar: queda ${f(b2 - b1)}, no ${f(b2 + b1)}.` },
      ]),
      solucion: { texto: `Se pasan las x a la izquierda y los números a la derecha; se divide entre ${f(a)}${a < 0 ? ', invirtiendo el sentido' : ''}.`, ecuacion: [`${mon(a)} ${rel} ${f(b2 - b1)}  ⇒  `, x, ` ${rf} ${f(k)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden todos los valores de x que cumplen la desigualdad.' },
        { tipo: 'datos', texto: `Hay x en los dos lados: ${mon(a1)} a la izquierda y ${mon(a2)} a la derecha.` },
        { tipo: 'regla', texto: 'Resto lo mismo de los dos lados para juntar las x en uno y los números en el otro. Al dividir, miro el signo del número que multiplica a x.' },
        { tipo: 'cuentas', texto: a === 1 ? ['Queda ', CO('x'), ' sola a la izquierda: no hace falta dividir.']
          : [a === -1 ? 'Queda ' : 'Quedan ', CO(a === -1 ? '−' : f(a)), `x a la izquierda. Divido entre ${f(a)}${a < 0 ? ', que es negativo: el sentido se invierte' : ''}.`],
          ecuacion: [`${mon(a)} ${rel} ${f(b2 - b1)}  ⇒  `, x, ` ${rf} ${f(k)}`], dibujo: { datos: rectaSol(k, rf, { sol: true }), estado: {} } },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(t)}: el lado izquierdo da ${f(a1 * t + b1)} y el derecho, ${f(a2 * t + b2)}.`, ecuacion: [`${f(a1 * t + b1)} ${rel} ${f(a2 * t + b2)}`] },
      ],
      respuesta: [SOL(ivRel(rf, k))],
      _v: { tipo: 'dosLados', a1, b1, a2, b2, rel },
    };
  }
  function casoFracciones(r) {
    const [p, q] = r.uno([[2, 3], [3, 4], [4, 5], [5, 6]]), [m, n] = r() < 0.5 ? [p, q] : [q, p], L = p * q;
    const s = n - m, c = r.noCero(-3, 3), rel = r.uno(['<', '>', '≤', '≥']);   // x/m − x/n = s·x/L, con s = ±1
    const rf = s > 0 ? rel : VUELTA[rel], k = s * c * L, t = dentroDe(rf, k);
    const malDen = m - n > 0 ? rel : VUELTA[rel];
    return {
      pregunta: [`Resuelve x/${m} − x/${n} ${rel} ${f(c)}.`],
      datos: [DD.positivo, DD.negativo, `${L} es múltiplo de ${m} y de ${n}`, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: ivRel(rf, k), correcta: true },
        { id: 'voltea', texto: ivRel(VUELTA[rf], k), error: s < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO', siFuera: `Bien multiplicar por ${L}: queda ${mon(s)} ${rel} ${f(c * L)}. Pero ${s < 0 ? 'el número de x es −1: al dividir se invierte' : 'el número de x es 1: no hay nada que invertir'}.` },
        { id: 'un-lado', texto: ivRel(rf, s * c), error: 'TAL-MULTIPLICA-UNO', siFuera: `Bien multiplicar las fracciones por ${L}. Pero el ${f(c)} de la derecha también se multiplica: ${L} · ${par(c)} = ${f(c * L)}.` },
        { id: 'suma-den', texto: ivRel(malDen, c * (m - n)), error: 'TAL-SUMA-DEN', siFuera: `Bien querer juntar las fracciones. Pero x/${m} − x/${n} no es x/${f(m - n)}: con denominador ${L} queda ${mon(n)}/${L} − ${mon(m)}/${L}.` },
        { id: 'borde', texto: ivRel(ESTRICTA[rf], k), error: 'TAL-BORDE', siFuera: `Bien el ${f(k)} y el sentido. Pero ${conIgual(rel) ? 'hay igual: el borde entra' : 'la desigualdad es estricta: el borde no entra'}.` },
      ]),
      solucion: { texto: `Se multiplican los dos lados por ${L}: ${mon(n)} − ${mon(m)} ${rel} ${f(c * L)}.`, ecuacion: [`${mon(s)} ${rel} ${f(c * L)}  ⇒  `, x, ` ${rf} ${f(k)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los valores de x que cumplen la desigualdad con fracciones.' },
        { tipo: 'datos', texto: `Hay dos fracciones, con denominadores ${m} y ${n}; ${L} es múltiplo de los dos.` },
        { tipo: 'regla', texto: `Multiplico los dos lados por ${L}, que es positivo: las fracciones se van y el sentido se queda. Después despejo x mirando el signo de su número.` },
        { tipo: 'cuentas', texto: `Cada término por ${L}: x/${m} da ${mon(n)} y x/${n} da ${mon(m)}.`, ecuacion: [`${mon(n)} − ${mon(m)} ${rel} ${f(c * L)}  ⇒  ${mon(s)} ${rel} ${f(c * L)}  ⇒  `, x, ` ${rf} ${f(k)}`],
          dibujo: { datos: rectaSol(k, rf, { sol: true }), estado: {} } },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(t)}: x/${m} − x/${n} = ${fr(t * s, L)}, y eso cumple ${rel} ${f(c)}.` },
      ],
      respuesta: [SOL(ivRel(rf, k))],
      _v: { tipo: 'fracciones', m, n, c, rel },
    };
  }
  // Nivel examen: una desigualdad doble con un número negativo delante de x (se opera en los tres miembros).
  function casoDoble(r) {
    const q = r.ent(1, 6), d = r.ent(2, 4), u = r.ent(-5, 3), w = u + r.ent(2, 6), R = q - d * u, L1 = q - d * w;
    const rel1 = r.uno(['<', '≤']), rel2 = r.uno(['<', '≤']);
    const T = (a, ca, b, cb) => trozo({ a, ca, b, cb });
    const bien = T(u, rel2 === '≤', w, rel1 === '≤'), t = Math.floor((u + w) / 2) === u ? u + 1 : Math.floor((u + w) / 2);
    return {
      pregunta: [`Resuelve ${f(L1)} ${rel1} ${q} − ${d}x ${rel2} ${f(R)}.`],
      datos: [DD.sumar, DD.negativo, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'no-voltea', texto: T(u, rel1 === '≤', w, rel2 === '≤'), error: 'AL20', siFuera: `Bien los bordes ${f(u)} y ${f(w)}. Pero al dividir entre −${d} se invierten las dos desigualdades: el ${f(u)} lleva la de la derecha.` },
        { id: 'signo', texto: T(-w, rel1 === '≤', -u, rel2 === '≤'), error: 'TAL-SIGNO-DIV', siFuera: `Bien restar ${q} en los tres miembros. Pero se divide entre −${d}, no entre ${d}: los bordes son ${f(u)} y ${f(w)}, no ${f(-w)} y ${f(-u)}.` },
        { id: 'un-miembro', texto: T(fr(-R, d), rel2 === '≤', fr(-L1, d), rel1 === '≤'), error: 'TAL-UN-MIEMBRO', siFuera: `Bien dividir entre −${d} e invertir. Pero el ${q} se resta en los tres miembros, no solo en el del medio.` },
        { id: 'borde', texto: T(u, rel2 !== '≤', w, rel1 !== '≤'), error: 'TAL-BORDE', siFuera: `Bien los bordes ${f(u)} y ${f(w)}. Pero cada uno entra solo si su desigualdad tiene igual.` },
      ]),
      solucion: { texto: `Se resta ${q} en los tres miembros y se divide entre −${d}, invirtiendo las dos desigualdades.`, ecuacion: [`${f(L1 - q)} ${rel1} −${d}x ${rel2} ${f(R - q)}  ⇒  `, SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los x que cumplen las dos desigualdades a la vez, escritos como un intervalo.' },
        { tipo: 'datos', texto: [`En el medio está ${q} − ${d}x: el número de x es `, CO(`−${d}`), ', negativo.'] },
        { tipo: 'regla', texto: 'Lo que se resta o se divide se hace en los tres miembros. Dividir entre un negativo invierte las dos desigualdades, y al final se escribe de menor a mayor.' },
        { tipo: 'cuentas', texto: `Resto ${q} en los tres miembros:`, ecuacion: [`${f(L1 - q)} ${rel1} −${d}x ${rel2} ${f(R - q)}`] },
        { tipo: 'cuentas', texto: `Divido entre −${d} e invierto: ${f(w)} ${VUELTA[rel1]} x ${VUELTA[rel2]} ${f(u)}. De menor a mayor:`, ecuacion: [f(u), ` ${rel2} `, x, ` ${rel1} ${f(w)}`],
          dibujo: RF(u - 3, w + 3, solucionEn([{ a: u, ca: rel2 === '≤', b: w, cb: rel1 === '≤' }], 1), `Solución en la recta: de ${f(u)} a ${f(w)}, con sus bordes según el signo`, { filas: 1 }) },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(t)}: ${q} − ${d} · ${par(t)} = ${f(q - d * t)}, que está entre ${f(L1)} y ${f(R)}.` },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'doble', q, d, L1, R, rel1, rel2 },
    };
  }
  const TIPOS1 = [casoDespejar, casoDosLados, casoFracciones, casoDoble];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e11/algebra/cuentas-ejemplos.js, una desigualdad escrita a mano por ejemplo). Letras de nivel 3: C, E,
  // B, A, D.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Un borde que entra',
      enunciado: ['Resuelve x + 5 ≤ 12.'], datos: [DD.sumar, DD.intervalo],
      solucion: [{ texto: 'Se resta 5 de los dos lados: el sentido se queda.', ecuacion: [x, ' ≤ 12 − 5 = 7'] }],
      respuesta: [SOL('⟨−∞; 7]')] },
    { nivel: 1, titulo: 'Dividir entre un positivo',
      enunciado: ['Resuelve 3x > 12.'], datos: [DD.positivo, DD.intervalo],
      solucion: [{ texto: 'Se dividen los dos lados entre 3, que es positivo: el sentido se queda.', ecuacion: [x, ' > 12 ÷ 3 = 4'] }],
      respuesta: [SOL('⟨4; +∞⟩')] },
    { nivel: 1, titulo: 'Dividir entre un negativo',
      enunciado: ['Resuelve −5x ≥ 20.'], datos: [DD.negativo, DD.intervalo],
      solucion: [{ texto: 'Se dividen los dos lados entre −5, que es negativo: ≥ pasa a ≤.', ecuacion: [x, ' ≤ 20 ÷ (−5) = −4'] }],
      respuesta: [SOL('⟨−∞; −4]')] },
    { nivel: 1, titulo: '¿Cumple o no?',
      enunciado: ['¿El número x = −2 cumple 4 − 3x > 9?'], datos: ['Un número cumple si, puesto en lugar de x, la desigualdad es verdadera'],
      solucion: [{ texto: 'Se reemplaza x por −2 y se compara con 9.', ecuacion: ['4 − 3 · (−2) = 10', SEP, '10 > 9'] }],
      respuesta: ['Sí: queda 10 > 9.'] },
    { nivel: 1, titulo: 'La placa del ascensor',
      enunciado: ['Un ascensor no puede llevar más de 600 kg y ya lleva 180 kg de cajas. ¿Cuánto más puede cargar?'],
      datos: [DD.sumar, 'x: la carga que se agrega, en kg'],
      figura: { pieza: 'alg-limites', datos: { objeto: 'ascensor', placa: '600 kg', cajas: 3 }, estado: {} },
      solucion: [{ texto: 'Todo junto no pasa de 600 kg: 180 + x ≤ 600. Se resta 180 de los dos lados.', ecuacion: [x, ' ≤ 600 − 180 = 420'] }],
      respuesta: [SOL('x ≤ 420'), ': hasta 420 kg más.'] },
    { nivel: 2, titulo: 'x en los dos lados',
      enunciado: ['Resuelve 7x − 4 < 3x + 8.'], datos: [DD.sumar, DD.positivo, DD.intervalo],
      solucion: [{ texto: 'Se resta 3x y se suma 4 en los dos lados.', ecuacion: ['4x < 12'] }, { texto: 'Se divide entre 4, positivo: el sentido se queda.', ecuacion: [x, ' < 3'] }],
      respuesta: [SOL('⟨−∞; 3⟩')] },
    { nivel: 2, titulo: 'Las x a la derecha',
      enunciado: ['Resuelve 2x + 9 ≥ 5x − 3.'], datos: [DD.sumar, DD.negativo, DD.intervalo],
      solucion: [{ texto: 'Se restan 5x y 9 en los dos lados.', ecuacion: ['−3x ≥ −12'] }, { texto: 'Se divide entre −3, negativo: el sentido se invierte.', ecuacion: [x, ' ≤ 4'] }],
      respuesta: [SOL('⟨−∞; 4]')] },
    { nivel: 2, titulo: 'Con un paréntesis',
      enunciado: ['Resuelve 3(x − 2) − 5x > 4.'], datos: [DISTRIB, DD.sumar, DD.negativo, DD.intervalo],
      solucion: [{ texto: 'El 3 multiplica a los dos términos. Después se juntan las x y se suma 6.', ecuacion: ['3x − 6 − 5x > 4', SEP, '−2x > 10'] },
        { texto: 'Se divide entre −2 y se invierte el sentido.', ecuacion: [x, ' < −5'] }],
      respuesta: [SOL('⟨−∞; −5⟩')] },
    { nivel: 2, titulo: 'Con fracciones',
      enunciado: ['Resuelve x/2 − x/3 > 1.'], datos: [DD.positivo, '6 es múltiplo de 2 y de 3', DD.intervalo],
      solucion: [{ texto: 'Se multiplican los dos lados por 6, que es positivo.', ecuacion: ['3x − 2x > 6'] }, { texto: 'Se juntan las x.', ecuacion: [x, ' > 6'] }],
      respuesta: [SOL('⟨6; +∞⟩')] },
    { nivel: 2, titulo: 'El taxi con taxímetro',
      enunciado: ['Un taxi con taxímetro cobra S/ 4 al subir y S/ 2 por kilómetro. Con S/ 20, ¿cuántos kilómetros puede recorrer como máximo?'],
      datos: [DD.sumar, DD.positivo, 'x: los kilómetros recorridos'],
      solucion: [{ texto: 'Lo que se paga no puede pasar de 20.', ecuacion: ['4 + 2x ≤ 20'] }, { texto: 'Se resta 4 y se divide entre 2.', ecuacion: ['2x ≤ 16  ⇒  ', x, ' ≤ 8'] }],
      respuesta: [SOL('Hasta 8 km'), '.'] },
    { nivel: 3, titulo: 'Un menos delante',
      enunciado: ['Resuelve 5 − 2(x + 3) ≥ x − 7.'],
      alternativas: ['[2; +∞⟩', '⟨−∞; 2⟩', '⟨−∞; 2]', '⟨−∞; 6]', '⟨−∞; 5]'],
      datos: [DISTRIB, DD.sumar, DD.negativo, DD.intervalo],
      solucion: [
        { texto: 'El −2 multiplica a los dos términos: −2x − 6. Se juntan las x a la izquierda y los números a la derecha.', ecuacion: ['5 − 2x − 6 ≥ x − 7  ⇒  −3x ≥ −6'] },
        { texto: 'Se divide entre −3 y se invierte el sentido.', ecuacion: [x, ' ≤ 2'] },
        { texto: ['La ', letra('A'), ' no invierte el sentido. La ', letra('B'), ' deja fuera el 2, aunque hay igual.'] },
        { texto: ['La ', letra('D'), ' escribe +6 en vez de −6: −3x ≥ −18. La ', letra('E'), ' multiplica solo la x: −3x ≥ −15.'] },
      ],
      respuesta: [letra('C'), ', ', SOL('⟨−∞; 2]')] },
    { nivel: 3, titulo: 'Una desigualdad doble',
      enunciado: ['Resuelve −7 < 3 − 2x ≤ 5.'],
      alternativas: ['⟨−1; 5]', '[−5/2; 7/2⟩', '⟨−5; 1]', '[−1; 5]', '[−1; 5⟩'],
      datos: [DD.sumar, DD.negativo, DD.intervalo],
      solucion: [
        { texto: 'Se resta 3 en los tres miembros.', ecuacion: ['−10 < −2x ≤ 2'] },
        { texto: 'Se divide entre −2: las dos desigualdades se invierten. De menor a mayor:', ecuacion: ['−1 ≤ ', x, ' < 5'] },
        { texto: ['La ', letra('A'), ' no invierte: cambia de lado los corchetes. La ', letra('B'), ' resta 3 solo en el medio.'] },
        { texto: ['La ', letra('C'), ' divide entre 2 en vez de −2. La ', letra('D'), ' incluye el 5, pero −10 < −2x es estricta.'] },
      ],
      respuesta: [letra('E'), ', ', SOL('[−1; 5⟩')] },
    { nivel: 3, titulo: 'El menor entero',
      enunciado: ['¿Cuál es el menor número entero que cumple 4x − 7 > 2x + 4?'],
      alternativas: ['5', '6', '12', '−1', '2'],
      datos: [DD.sumar, DD.positivo, DD.entero],
      solucion: [
        { texto: 'Se resta 2x y se suma 7 en los dos lados; se divide entre 2.', ecuacion: ['2x > 11  ⇒  ', x, ' > 5,5'] },
        { texto: 'El primer entero mayor que 5,5 es 6.' },
        { texto: ['La ', letra('A'), ' redondea hacia abajo: 5 no cumple, 13 > 14 es falso. La ', letra('C'), ' no divide entre 2: toma x > 11 y da 12.'] },
        { texto: ['La ', letra('D'), ' pasa el 7 restando: 2x > −3. La ', letra('E'), ' suma las x: 6x > 11.'] },
      ],
      respuesta: [letra('B'), ', ', X('6')] },
    { nivel: 3, titulo: 'El estanque de noche',
      enunciado: ['En la sierra, el agua de un estanque está a 18 °C al anochecer y se enfría 3 °C por hora. ¿Cuándo está por debajo de 6 °C?'],
      alternativas: ['más de 4 h después', 'menos de 4 h después', 'más de 8 h después', 'más de 2 h después', 'más de 6 h después'],
      datos: [DD.sumar, DD.negativo, 'x: las horas que pasan desde el anochecer'],
      solucion: [
        { texto: 'La temperatura es 18 − 3x, y debe ser menor que 6. Se resta 18.', ecuacion: ['18 − 3x < 6  ⇒  −3x < −12'] },
        { texto: 'Se divide entre −3 y se invierte el sentido.', ecuacion: [x, ' > 4'] },
        { texto: ['La ', letra('B'), ' no invierte el sentido. La ', letra('C'), ' suma 6 y 18 en vez de restarlos: 3x > 24.'] },
        { texto: ['La ', letra('D'), ' divide 6 entre 3 sin restar el 18. La ', letra('E'), ' divide 18 entre 3: cuándo llega a 0 °C.'] },
      ],
      respuesta: [letra('A'), ', ', SOL('más de 4 h después')] },
    { nivel: 3, titulo: 'Las mismas soluciones',
      enunciado: ['¿Cuál de estas inecuaciones tiene las mismas soluciones que −3x + 6 < 0?'],
      alternativas: ['x < 2', '3x − 6 < 0', 'x > −2', '3x > 6', 'x < −2'],
      datos: [DD.sumar, DD.positivo, DD.negativo],
      solucion: [
        { texto: 'Primero, sus soluciones: se resta 6 y se divide entre −3, invirtiendo.', ecuacion: ['−3x < −6  ⇒  ', x, ' > 2'] },
        { texto: ['La ', letra('D'), ' también da x > 2: es la misma condición multiplicada por −1, con el sentido invertido.'] },
        { texto: ['La ', letra('A'), ' no invierte. La ', letra('B'), ' multiplica por −1 sin invertir: da x < 2.'] },
        { texto: ['La ', letra('C'), ' pasa el 6 sin cambiarle el signo: −3x < 6. La ', letra('E'), ' comete ese error y además no invierte.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('3x > 6')] },
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado en la web el 1 dic: la atmósfera tipo de la OACI
  // (Doc 7488) parte de 15 °C al nivel del mar y baja 6,5 °C por km hasta los 11 km; el glosario del Servicio
  // Meteorológico de EE. UU. (NWS) define el nivel de congelación («freezing level») como la altura donde la temperatura
  // del aire baja de 0 °C por primera vez, y sus pronósticos para la aviación lo dan por el hielo en las alas. 15/6,5 ≈
  // 2,3 km. La pregunta es propia: 13 °C en Puno, 13 − 6,5h < 0 ⇒ h > 2 (otros números, la misma regla).
  const MUNDO_1 = {
    hecho: 'Desde cierta altura, el aire está bajo 0 °C',
    parrafos: [
      'Mientras más sube un avión, más frío está el aire: la atmósfera tipo de la aviación parte de 15 °C al nivel del mar y baja 6,5 °C por kilómetro. Los pronósticos para pilotos dan el nivel de congelación, desde donde el aire está bajo 0 °C: más arriba, en las nubes, puede formarse hielo en las alas.',
      ['Con la altura h en kilómetros, la temperatura de la atmósfera tipo es 15 − 6,5h, y pedir que esté bajo cero es pedir esto:',
        { linea: ['15 − 6,5h < 0'] },
        { linea: ['−6,5h < −15'] },
        { linea: ['h > 15/6,5 ≈ 2,3'] },
        'Al dividir entre −6,5 el sentido se invierte: «menos de 0 °C» se vuelve «más de unos 2,3 km de altura».'],
    ],
    pregunta: {
      texto: 'Un día de invierno, en Puno, el aire está a 13 °C y se enfría 6,5 °C por cada kilómetro de subida. ¿A qué alturas sobre Puno está bajo 0 °C?',
      opciones: [
        { id: 'c', texto: 'A más de 2 km sobre Puno', correcta: true },
        { id: 'menos', texto: 'A menos de 2 km sobre Puno', error: 'AL20', siFuera: 'Bien plantear 13 − 6,5h < 0 y hallar el 2. Pero al dividir entre −6,5 el sentido se invierte: a 1 km todavía hay 6,5 °C.' },
        { id: 'justo', texto: 'Solo justo a 2 km de altura', error: 'AL19', siFuera: 'Bien hallar el 2: a 2 km el aire está justo a 0 °C. Pero bajo cero está todo lo que queda más arriba, no un solo punto.' },
      ],
      porque: '13 − 6,5h < 0 da −6,5h < −13, y al dividir entre −6,5 se invierte: h > 2. Más arriba de 2 km, el aire está bajo cero.',
    },
    fuente: 'OACI, Atmósfera tipo (Doc 7488): 15 °C y −6,5 °C por km; NWS, glosario, «freezing level».',
    voz: 'Esto pasa de verdad: un signo menos da vuelta la condición.',
  };

  const PRED1 = EN(['−2', 'o'], ['x', 'f'], ' > 8');
  const juego1 = v => recta(-2, 8, [{ tipo: 'punto', x: v.t, color: cumple1(v) ? 'f' : null, fila: 1, rotulo: cumple1(v) ? 'cumple' : 'no cumple' }],
    `Recta de −2 a 8 con el número ${f(v.t)}: ${cumple1(v) ? 'cumple' : 'no cumple'} 2x + 3 ${v.rel} 11`, { filas: 1 });
  const cumple1 = v => REL[v.rel](2 * v.t + 3 - 11);
  const lineales = {
    id: 'lineales',
    titulo: 'Inecuación lineal',
    pregunta: '¿Cómo se hallan todos los números que cumplen una desigualdad?',
    temas: ['Inecuaciones lineales'],
    pieza: 'recta',
    aprendizaje: 'La cumplen muchos números; sumar, restar o dividir entre un positivo conserva las soluciones, y entre un negativo el sentido se invierte.',
    actividad: 'Probar números en una recta hasta hallar el borde de los que cumplen.',
    // Lee: muchos valores cumplen un límite y qué dice cada signo; no toca el negativo (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La placa del ascensor', texto: 'La placa de un ascensor dice «carga máxima: 600 kg». No pide un peso exacto: sirven 450 kg, 599 kg y también 600 kg. Una inecuación es así: la cumplen muchos números a la vez.',
          pieza: 'alg-limites', dibujo: { datos: { objeto: 'ascensor', placa: '600 kg', cajas: 3 }, estado: {} } },
        { titulo: 'Cuatro signos', texto: 'El signo < se lee «menor que» y > se lee «mayor que». Con una raya debajo, ≤ y ≥, vale también la igualdad. En la recta, un borde con círculo lleno entra; con círculo vacío, no entra.',
          ecuacion: ['3 < 5', SEP, '7 ≥ 7'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego pruebas números en lugar de x en la desigualdad de abajo. Fíjate cuáles cumplen y busca el borde entre los que cumplen y los que no.',
          ecuacion: ['2', x, ' + 3 ≤ 11'] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Probamos números en lugar de x en 2x + 3 ≤ 11. El número que cumple se pinta en violeta; el que no, en tinta.',
      mision: {
        texto: 'Halla el mayor número que cumple 2x + 3 ≤ 11.',
        logrado: v => v.rel === '≤' && v.t === 4,
        bien: 'Listo: 2 · 4 + 3 = 11, y 11 ≤ 11. Más de 4 ya no cumple.',
      },
      voz: 'Prueba también con < y mira qué pasa en el borde.',
      leyenda: [{ s: x, t: 'el número que se prueba' }, { s: '≤', t: 'menor o igual que' }, { s: '<', t: 'menor que' }],
      controles: [
        { id: 't', etiqueta: 'Prueba con x =', color: 'c-f', min: -2, max: 8, paso: 0.5, inicio: 6, decimales: 1 },
        { id: 'rel', etiqueta: 'Signo', opciones: [{ valor: '≤', texto: '≤ 11' }, { valor: '<', texto: '< 11' }] },
      ],
      dibujo: v => ({ datos: juego1(v), estado: {} }),
      lectura: v => {
        const y = 2 * v.t + 3, cuenta = `2 · ${par(v.t)} + 3 = ${f(y)}`;
        if (y < 11) return [cuenta, `, menor que 11: cumple`];
        if (y > 11) return [cuenta, `, mayor que 11: no cumple`];
        return [cuenta, v.rel === '≤' ? ', y 11 ≤ 11: cumple' : ', y 11 no es menor que 11'];
      },
      minimo: 3,
      arrastres: [{ id: 'prueba', etiqueta: 'el número que se prueba', color: 'c-f',
        donde: v => bajoRecta(juego1(v), v.t), mover: (pt, v) => ({ t: deRecta(juego1(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['En −2', x, ' + 3 > 11 se restó 3 a los dos lados y quedó −2', x, ' > 8. ¿Qué valores de ', x, ' la cumplen?'],
      datos: ['−2x es −2 por x', 'x puede ser negativo, cero o positivo'],
      voz: 'Piensa qué pasa si pruebas un número negativo.',
      opciones: [
        { id: 'c', texto: [x, ' < −4'], correcta: true },
        { id: 'no-voltea', texto: [x, ' > −4'], error: 'AL20', siFuera: 'Bien dividir 8 entre −2: da −4. Pero 0 es mayor que −4 y −2 · 0 = 0, y 0 > 8 es falso.' },
        { id: 'signo', texto: [x, ' > 4'], error: 'TAL-SIGNO-DIV', siFuera: 'Bien querer dividir entre −2. Pero 8 entre −2 da −4, no 4; y con x = 5 queda −10 > 8, que es falso.' },
        { id: 'ambos', texto: [x, ' < 4'], error: 'TAL-SIGNO-DIV', siFuera: 'Bien cambiar el sentido. Pero 8 entre −2 da −4, no 4: con x = 0 queda 0 > 8, que es falso.' },
      ],
      dibujo: { datos: recta(-8, 4, [], 'La desigualdad −2x > 8 sobre la recta de x, de −8 a 4, sin marcar', { filas: 2, enunciado: PRED1 }), estado: {} },
      revelar: { datos: recta(-8, 4, [
        { tipo: 'intervalo', a: null, b: -4, cb: false, color: 'f', fila: 1, rotulo: 'x < −4' },
        { tipo: 'punto', x: -5, color: 'f', fila: 2, rotulo: '−5: cumple' }, { tipo: 'punto', x: 0, color: null, fila: 2, rotulo: '0: no cumple' },
      ], 'Solución x < −4; x = −5 cumple y x = 0 no', { filas: 2, enunciado: PRED1 }), estado: {} },
      coincide: 'Coincide: con x = −5 queda −2 · (−5) = 10, mayor que 8.',
      noCoincide: 'Revisemos: con x = −5 queda 10 > 8, que es cierto; con x = 0 queda 0 > 8, que no. Cumplen los menores que −4.',
    },
    mira: {
      haz: ['Prueba x = 0', 'Divide entre −2', 'Refleja la recta en el 0'],
      datos: recta(-8, 4, [
        { tipo: 'punto', x: -5, color: 'f', fila: 2, rotulo: '−5 cumple', desde: 1 },
        { tipo: 'punto', x: 0, color: null, fila: 2, rotulo: '0 no cumple', desde: 2 },
        { tipo: 'intervalo', a: null, b: -4, cb: false, color: 'f', fila: 1, rotulo: 'x < −4', desde: 3 },
      ], 'Solución de −2x > 8: x < −4, comprobada con −5 y 0', { filas: 2, enunciado: PRED1 }),
      voz: 'Probemos números antes de creerle a la cuenta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Probamos un número a la izquierda de −4: x = −5.', ecuacion: ['−2 · (−5) = 10', SEP, '10 > 8: cumple'] },
        { estado: { corte: 2 }, texto: 'Y uno a la derecha de −4: x = 0.', ecuacion: ['−2 · 0 = 0', SEP, '0 > 8: no cumple'] },
        { estado: { corte: 3 }, texto: 'Dividir 8 entre −2 da el borde, −4. Pero los que cumplen son los menores: el sentido se dio vuelta.', ecuacion: [x, ' < ', { frac: ['8', '−2'] }, ' = −4'] },
        { estado: { corte: 3, final: true }, texto: 'Por qué: multiplicar por un negativo refleja la recta en el 0, y el orden se da vuelta.', ecuacion: ['2 < 3', SEP, '−2 > −3'] },
      ],
    },
    regla: {
      texto: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones; multiplicar o dividir entre un positivo, tampoco. Multiplicar o dividir entre un negativo invierte el sentido: < pasa a > y ≤ pasa a ≥.',
      ecuacion: [{ llave: ['−2', x], nota: 'negativo', color: 'c-o' }, ' > 8  ⇒  ', { llave: [x, ' < −4'], nota: 'se invierte', color: 'c-f' }],
      condicion: 'el número entre el que se divide no es 0 y su signo se conoce. El borde entra con ≤ o ≥, y no entra con < o >.',
      voz: 'Un negativo da vuelta el sentido. Compruébalo con un número.',
      // El paso que enseña la idea (sesión, 1 dic): −2x > 8 dividido entre −2. Arriba, lo que da invirtiendo; abajo,
      // punteado, lo que daría sin invertir.
      dibujo: { pieza: 'recta', datos: recta(-8, 4, [{ tipo: 'intervalo', a: null, b: -4, cb: false, color: 'f', fila: 1, rotulo: 'se invierte' }],
        'La desigualdad −2x > 8: al dividir entre −2 se invierte y quedan los x menores que −4; abajo, punteado, x > −4, lo que daría sin invertir', { filas: 2, enunciado: EN(['−2', 'o'], ['x', 'f'], ' > 8  →  entre −2  →  ', ['x', 'f'], ' < −4') }),
      estado: { fantasma: { elementos: [{ tipo: 'intervalo', a: -4, ca: false, b: null }], rotulo: 'sin invertir ✗' } } },
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'recta', voz: 'Mira el signo del número que multiplica a x antes de dividir.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: dos condiciones a la vez (la regla de estatura del juego mecánico) ----------
  // Objeto: la regla de estatura «por lo menos 120 cm y a lo más 190 cm» (Lee). Cambia: el número que se prueba con las
  // condiciones A (2x − 1 > 5) y B (x + 2 ≤ 9). · Permanece: las dos condiciones. · Progresa: cuándo cumple una, la otra o
  // las dos. · Se reserva: contar los enteros de la parte común con un borde que entra y otro que no (la predicción). ·
  // Debe verse: «y» pide las dos a la vez; los bordes se deciden aparte.
  // Errores (hipótesis de diseño): TAL-UNA-CONDICION resuelve una sola (ChatGPT cita a Moreno, Socas y Hernández 2017,
  // sin verificar) · TAL-O junta las soluciones con «o» cuando piden «y», o al revés · TAL-BORDE pone o quita un borde ·
  // TAL-RESTA-BORDES cuenta los enteros restando los bordes · TAL-REDONDEA redondea hacia el lado que no cumple (hipótesis;
  // San Marcos 2020-I la usa como trampa, anotada en docs/datos/admision-unmsm.csv: no es evidencia del error) · TAL-OLVIDA-FIJO y TAL-SUMA-FIJO olvidan o suman el monto fijo
  // · TAL-PIDE da otra cantidad (el triple, el resultado) · TAL-MITAD acepta una mitad que no es entera.
  const NOMBRE = { 2: 'doble', 3: 'triple', 4: 'cuádruple', 5: 'quíntuple' };
  // x rel k con un coeficiente a: «a·x + b rel c» con el rel que hay que escribir para llegar a x rf k.
  const condicion = (r, k, rf, neg) => {
    const a = (neg ? -1 : 1) * r.ent(2, 5), b = r.ent(-6, 6), rel = a > 0 ? rf : VUELTA[rf];
    return { a, b, c: a * k + b, rel, rf, k, txt: `${lin(a, b)} ${rel} ${f(a * k + b)}` };
  };
  function casoComun(r) {
    const vacio = r() < 0.2, k1 = r.ent(-4, 3), k2 = vacio ? k1 - r.ent(1, 3) : k1 + r.ent(2, 6);
    const A = condicion(r, k1, r.uno(['>', '≥']), false), B = condicion(r, k2, r.uno(['<', '≤']), r() < 0.45);
    const I = { a: k1, ca: A.rf === '≥', b: k2, cb: B.rf === '≤' };
    const bien = vacio ? '∅' : trozo(I);
    const union = vacio ? `${ivRel(B.rf, k2)} ∪ ${ivRel(A.rf, k1)}` : 'ℝ';
    return {
      pregunta: [`Resuelve el sistema: ${A.txt} y ${B.txt}.`],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.negativo, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'union', texto: union, error: 'TAL-O', siFuera: `Bien resolver cada una: x ${A.rf} ${f(k1)} y x ${B.rf} ${f(k2)}. Pero el sistema pide las dos a la vez, no una u otra: no se juntan.` },
        { id: 'una', texto: ivRel(A.rf, k1), error: 'TAL-UNA-CONDICION', siFuera: `Bien resolver la primera: x ${A.rf} ${f(k1)}. Pero también se pide la segunda, x ${B.rf} ${f(k2)}.` },
        B.a < 0 ? { id: 'voltea', texto: vacio ? null : ivRel(VUELTA[B.rf], k2), error: 'AL20', siFuera: `Bien la primera. Pero en la segunda se divide entre ${f(B.a)}, negativo: el sentido se invierte y queda x ${B.rf} ${f(k2)}.` } : null,
        vacio ? { id: 'invertido', texto: trozo({ a: k2, ca: B.rf === '≤', b: k1, cb: A.rf === '≥' }), error: 'TAL-INTERVALO-INVERTIDO', siFuera: `Bien x ${A.rf} ${f(k1)} y x ${B.rf} ${f(k2)}. Pero ${f(k2)} es menor que ${f(k1)}: ningún número es a la vez mayor que ${f(k1)} y menor que ${f(k2)}.` }
          : { id: 'borde', texto: trozo({ a: k1, ca: !I.ca, b: k2, cb: !I.cb }), error: 'TAL-BORDE', siFuera: `Bien los bordes ${f(k1)} y ${f(k2)}. Pero cada uno entra solo si su desigualdad tiene igual.` },
      ]),
      solucion: { texto: `Una da x ${A.rf} ${f(k1)}; la otra, x ${B.rf} ${f(k2)}. Se toma lo que cumple las dos.`, ecuacion: [SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los x que cumplen las dos inecuaciones a la vez.' },
        { tipo: 'datos', texto: `Hay dos condiciones unidas por «y»: ${A.txt} y ${B.txt}.` },
        { tipo: 'regla', texto: 'Resuelvo cada una por separado y me quedo con la parte común de sus soluciones. Cada borde entra solo si su desigualdad tiene igual.' },
        { tipo: 'cuentas', texto: `La primera da x ${A.rf} ${f(k1)}; la segunda, x ${B.rf} ${f(k2)}${B.a < 0 ? ' (se dividió entre un negativo e invirtió el sentido)' : ''}.`,
          ecuacion: [x, ` ${A.rf} ${f(k1)}`, SEP, x, ` ${B.rf} ${f(k2)}`],
          dibujo: RF(Math.min(k1, k2) - 3, Math.max(k1, k2) + 3, [
            { tipo: 'intervalo', a: k1, ca: A.rf === '≥', b: null, color: null, fila: 1, rotulo: '1.ª' },
            { tipo: 'intervalo', a: null, b: k2, cb: B.rf === '≤', color: null, fila: 2, rotulo: '2.ª' },
            ...(vacio ? [] : solucionEn([I], 3, 'las dos')),
          ], `Las dos condiciones en dos filas${vacio ? ': no se tocan' : `; parte común de ${f(k1)} a ${f(k2)}`}`, { filas: 3 }) },
        { tipo: 'sentido', texto: vacio ? `Ningún número es a la vez ${A.rf === '>' ? 'mayor' : 'mayor o igual'} que ${f(k1)} y ${B.rf === '<' ? 'menor' : 'menor o igual'} que ${f(k2)}: las dos filas no se tocan.`
          : `Pruebo con x = ${f(k1 + 1)}: cumple las dos. Con x = ${f(k2 + 1)} falla la segunda.` },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'comun', A: [A.a, A.b, A.c, A.rel], B: [B.a, B.b, B.c, B.rel] },
    };
  }
  function casoContar(r) {
    const k1 = r.ent(-5, 4), k2 = k1 + r.ent(3, 8);
    const A = condicion(r, k1, r.uno(['>', '≥']), r() < 0.3), B = condicion(r, k2, r.uno(['<', '≤']), r() < 0.3);
    const n = k2 - k1 + 1 - (A.rf === '>' ? 1 : 0) - (B.rf === '<' ? 1 : 0);
    const ent0 = A.rf === '>' ? k1 + 1 : k1, ent1 = B.rf === '<' ? k2 - 1 : k2;
    return {
      pregunta: [`¿Cuántos números enteros cumplen a la vez ${A.txt} y ${B.txt}?`],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.negativo, DD.entero],
      opciones: distintas([
        { id: 'c', texto: f(n), correcta: true },
        { id: 'con', texto: f(k2 - k1 + 1), error: 'TAL-BORDE', siFuera: `Bien contar de ${f(k1)} a ${f(k2)}: son ${k2 - k1 + 1}. Pero un borde con < o > no entra.` },
        { id: 'sin', texto: f(k2 - k1 - 1), error: 'TAL-BORDE', siFuera: `Bien dejar fuera un borde con < o >. Pero un borde con ≤ o ≥ sí entra.` },
        { id: 'resta', texto: f(k2 - k1), error: 'TAL-RESTA-BORDES', siFuera: `Bien hallar ${f(k1)} y ${f(k2)}. Pero restar los bordes no cuenta los enteros: hay que mirar uno por uno cuáles entran.` },
        { id: 'infinitos', texto: 'Infinitos', error: 'TAL-UNA-CONDICION', siFuera: `Bien resolver una de las dos. Pero se piden las dos a la vez, y su parte común tiene principio y fin.` },
      ]),
      solucion: { texto: `Las dos dan x ${A.rf} ${f(k1)} y x ${B.rf} ${f(k2)}: cumplen los enteros de ${f(ent0)} a ${f(ent1)}.`, ecuacion: [X(f(n)), ' enteros'] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos enteros cumplen las dos inecuaciones a la vez.' },
        { tipo: 'datos', texto: `Las dos condiciones son ${A.txt} y ${B.txt}.` },
        { tipo: 'regla', texto: 'Resuelvo cada una, tomo la parte común y cuento los enteros que hay en ella, mirando si cada borde entra.' },
        { tipo: 'cuentas', texto: `La primera da x ${A.rf} ${f(k1)}; la segunda, x ${B.rf} ${f(k2)}.`, ecuacion: [`${f(k1)} ${A.rf === '>' ? '<' : '≤'} `, x, ` ${B.rf} ${f(k2)}`] },
        { tipo: 'cuentas', texto: `Los enteros de esa parte van de ${f(ent0)} a ${f(ent1)}.`, ecuacion: [`${f(ent1)} − ${par(ent0)} + 1 = ${n}`],
          dibujo: RF(k1 - 2, k2 + 2, [{ tipo: 'enteros', a: ent0, b: ent1, color: 'f', fila: 1, rotulo: `${n} enteros` }], `Los enteros de ${f(ent0)} a ${f(ent1)}`, { filas: 1 }) },
        { tipo: 'sentido', texto: `Reviso los bordes: ${f(k1)} ${A.rf === '>' ? 'no entra' : 'entra'} y ${f(k2)} ${B.rf === '<' ? 'no entra' : 'entra'}.` },
      ],
      respuesta: [X(f(n)), ' enteros'],
      _v: { tipo: 'contar', A: [A.a, A.b, A.c, A.rel], B: [B.a, B.b, B.c, B.rel] },
    };
  }
  // Planteo con enteros (San Marcos 2020-I y 2024-II, con otros números): el mínimo para ganar más, o el máximo que alcanza.
  function casoMinimo(r) {
    if (r() < 0.5) {
      const F = r.uno([600, 750, 800, 900, 1000, 1200]), p = r.uno([12, 15, 20, 25, 30]), q0 = r.ent(12, 50), resto = r.uno([0, 0, r.ent(1, p - 1)]);
      const G = F + p * q0 + resto, mas = r() < 0.6, n = mas || resto ? q0 + 1 : q0, cosa = r.uno([['licuadora', 'licuadoras'], ['mochila', 'mochilas'], ['cocina', 'cocinas']]);
      return {
        pregunta: [`Una vendedora gana S/ ${F} al mes más S/ ${p} por cada ${cosa[0]} que vende. ¿Cuántas ${cosa[1]} debe vender como mínimo para ganar ${mas ? 'más de' : 'por lo menos'} S/ ${G}?`],
        datos: [`Lo que gana = S/ ${F} + S/ ${p} por cada ${cosa[0]} vendida`, DD.entero],
        opciones: distintas([
          { id: 'c', texto: `${n}`, correcta: true },
          { id: 'abajo', texto: `${n - 1}`, error: 'TAL-REDONDEA', siFuera: `Bien llegar a ${p}x ${mas ? '>' : '≥'} ${G - F}. Pero con ${n - 1} gana S/ ${F + p * (n - 1)}, que no alcanza.` },
          { id: 'fijo', texto: `${Math.ceil(G / p)}`, error: 'TAL-OLVIDA-FIJO', siFuera: `Bien dividir entre ${p}. Pero ya tiene S/ ${F} fijos: solo faltan S/ ${G - F}.` },
          { id: 'suma', texto: `${Math.ceil((G + F) / p)}`, error: 'TAL-SUMA-FIJO', siFuera: `Bien plantear con el fijo. Pero los S/ ${F} se restan de ${G}, no se suman.` },
          { id: 'arriba', texto: `${n + 1}`, error: 'TAL-REDONDEA', siFuera: `Bien que debe pasar el borde. Pero con ${n} ya gana S/ ${F + p * n}, que ${mas ? 'pasa de' : 'alcanza'} S/ ${G}.` },
        ]),
        solucion: { texto: `S/ ${F} + S/ ${p} · x debe ${mas ? 'pasar de' : 'llegar a'} S/ ${G}: x ${mas ? '>' : '≥'} ${fr(G - F, p)}. El menor entero es ${n}.`, ecuacion: [X(`${n} ${cosa[1]}`)] },
        pasos: [
          { tipo: 'pide', texto: `Piden el menor número entero de ${cosa[1]} con el que gana ${mas ? 'más de' : 'por lo menos'} S/ ${G}.` },
          { tipo: 'datos', texto: `Gana S/ ${F} fijos y S/ ${p} por cada ${cosa[0]}. Con x ${cosa[1]}, gana ${F} + ${p}x soles.` },
          { tipo: 'regla', texto: 'Planteo la inecuación, la resuelvo y me quedo con los enteros que cumplen: el menor de ellos es la respuesta.' },
          { tipo: 'cuentas', texto: `Resto ${F} y divido entre ${p}, que es positivo.`, ecuacion: [`${F} + ${p}x ${mas ? '>' : '≥'} ${G}  ⇒  `, x, ` ${mas ? '>' : '≥'} ${fr(G - F, p)}`] },
          { tipo: 'sentido', texto: `Con ${n} gana S/ ${F + p * n}${n - 1 >= 0 ? `; con ${n - 1}, S/ ${F + p * (n - 1)}, que no alcanza` : ''}.` },
        ],
        respuesta: [X(`${n} ${cosa[1]}`)],
        _v: { tipo: 'minimo', F, p, G, mas },
      };
    }
    const F = r.ent(5, 15), p = r.ent(3, 8), G = r.ent(30, 80), n = Math.floor((G - F) / p);
    if ((G - F) % p === 0 || n < 3) return null;
    return {
      pregunta: [`Rosa tiene S/ ${G} para el parque de diversiones: la entrada cuesta S/ ${F} y cada juego, S/ ${p}. ¿Cuántos juegos puede usar como máximo?`],
      datos: [`Lo que gasta = S/ ${F} + S/ ${p} por cada juego`, DD.entero],
      opciones: distintas([
        { id: 'c', texto: `${n}`, correcta: true },
        { id: 'arriba', texto: `${n + 1}`, error: 'TAL-REDONDEA', siFuera: `Bien llegar a ${p}x ≤ ${G - F}. Pero con ${n + 1} juegos gasta S/ ${F + p * (n + 1)}, más de lo que tiene.` },
        { id: 'fijo', texto: `${Math.floor(G / p)}`, error: 'TAL-OLVIDA-FIJO', siFuera: `Bien dividir entre ${p}. Pero primero paga la entrada: le quedan S/ ${G - F}.` },
        { id: 'suma', texto: `${Math.floor((G + F) / p)}`, error: 'TAL-SUMA-FIJO', siFuera: `Bien tener en cuenta la entrada. Pero se resta de lo que tiene, no se suma.` },
      ]),
      solucion: { texto: `Lo que gasta no pasa de ${G}; el mayor entero que cumple es ${n}.`, ecuacion: [`${F} + ${p}x ≤ ${G}  ⇒  x ≤ ${fr(G - F, p)}`, SEP, X(`${n} juegos`)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el mayor número entero de juegos que le alcanza.' },
        { tipo: 'datos', texto: `Paga S/ ${F} de entrada y S/ ${p} por cada juego; tiene S/ ${G}.` },
        { tipo: 'regla', texto: 'Planteo que lo que gasta no pase de lo que tiene, resuelvo y me quedo con el mayor entero que cumple.' },
        { tipo: 'cuentas', texto: `Resto ${F} y divido entre ${p}.`, ecuacion: [`${F} + ${p}x ≤ ${G}  ⇒  `, x, ` ≤ ${fr(G - F, p)}`] },
        { tipo: 'sentido', texto: `Con ${n} juegos gasta S/ ${F + p * n}; con ${n + 1}, S/ ${F + p * (n + 1)}, que ya pasa de ${G}.` },
      ],
      respuesta: [X(`${n} juegos`)],
      _v: { tipo: 'maximo', F, p, G },
    };
  }
  // Nivel examen (San Marcos 2019-I y 2019-II, con otros números): dos condiciones dejan un solo entero.
  function casoEnteroUnico(r) {
    const n = r.ent(5, 15), a1 = r.ent(2, 5), b1 = r.ent(1, 9), a2 = r.ent(2, 5), b2 = r.ent(1, 9);
    if (a1 === a2) return null;
    const c1 = a1 * (n - 1) - b1, c2 = a2 * (n + 1) + b2;
    if (c1 <= 0) return null;
    return {
      pregunta: [`Al ${NOMBRE[a1]} de un número entero se le resta ${b1} y el resultado es mayor que ${c1}; al ${NOMBRE[a2]} del número se le suma ${b2} y el resultado es menor que ${c2}. ¿Cuál es el número?`],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.entero],
      opciones: distintas([
        { id: 'c', texto: `${n}`, correcta: true },
        { id: 'menos', texto: `${n - 1}`, error: 'TAL-BORDE', siFuera: `Bien hallar x > ${n - 1}. Pero con ${n - 1} el resultado es justo ${c1}, y se pedía mayor.` },
        { id: 'mas', texto: `${n + 1}`, error: 'TAL-BORDE', siFuera: `Bien hallar x < ${n + 1}. Pero con ${n + 1} el resultado es justo ${c2}, y se pedía menor.` },
        { id: 'pide', texto: `${a1 * n}`, error: 'TAL-PIDE', siFuera: `Bien hallar el número, ${n}. Pero ${a1 * n} es su ${NOMBRE[a1]}, no el número.` },
      ]),
      solucion: { texto: 'Cada condición, en su línea. Solo un entero cumple las dos.', ecuacion: [`x > ${n - 1}`, SEP, `x < ${n + 1}`, SEP, X(`${n}`)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el número entero que cumple las dos condiciones.' },
        { tipo: 'datos', texto: `Con x el número: ${a1}x − ${b1} > ${c1} y ${a2}x + ${b2} < ${c2}.` },
        { tipo: 'regla', texto: 'Resuelvo cada inecuación, tomo la parte común y busco los enteros que hay en ella.' },
        { tipo: 'cuentas', texto: `Sumo o resto el número suelto y divido entre el número de x en cada una.`, ecuacion: [x, ` > ${n - 1}`, SEP, x, ` < ${n + 1}`] },
        { tipo: 'sentido', texto: `Con ${n}: ${a1} · ${n} − ${b1} = ${a1 * n - b1}, mayor que ${c1}, y ${a2} · ${n} + ${b2} = ${a2 * n + b2}, menor que ${c2}.` },
      ],
      respuesta: [X(`${n}`)],
      _v: { tipo: 'enteroUnico', a1, b1, c1, a2, b2, c2 },
    };
  }
  const TIPOS2 = [casoComun, casoContar, casoMinimo, casoEnteroUnico];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (scratchpad e11/algebra/cuentas-ejemplos.js, una desigualdad escrita a mano por ejemplo). Letras de nivel 3: C, A,
  // E, D, B.
  const POR_LO_MENOS = '«Por lo menos» se escribe ≥, y «a lo más», ≤';
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'La parte común',
      enunciado: ['Resuelve el sistema: x > 2 y x ≤ 6.'], datos: [DD.comun, DD.intervalo],
      solucion: [{ texto: 'Los dos se cumplen a la vez entre 2 y 6: el 2 no entra y el 6 sí.', ecuacion: ['2 < ', x, ' ≤ 6'] }],
      respuesta: [SOL('⟨2; 6]')] },
    { nivel: 1, titulo: 'Ningún número',
      enunciado: ['Resuelve el sistema: x < −1 y x > 3.'], datos: [DD.comun],
      solucion: [{ texto: 'Ningún número es menor que −1 y, a la vez, mayor que 3: las dos partes no se tocan.' }],
      respuesta: [SOL('∅')] },
    { nivel: 1, titulo: 'Contar los enteros',
      enunciado: ['¿Cuántos números enteros cumplen −2 < x ≤ 3?'], datos: [DD.entero],
      solucion: [{ texto: 'El −2 no entra y el 3 sí. Los enteros son −1, 0, 1, 2 y 3.' }],
      respuesta: [X('5'), ' enteros'] },
    { nivel: 1, titulo: 'La regla de estatura',
      enunciado: ['En un juego mecánico, la estatura x de quien sube, en cm, es por lo menos 120 y a lo más 190. ¿Qué intervalo es?'],
      datos: [POR_LO_MENOS, DD.intervalo],
      figura: { pieza: 'alg-limites', datos: { objeto: 'estatura', min: 120, max: 190, alto: 150 }, estado: {} },
      solucion: [{ texto: 'Por lo menos 120 es x ≥ 120; a lo más 190 es x ≤ 190. Los dos bordes entran.', ecuacion: ['120 ≤ ', x, ' ≤ 190'] }],
      respuesta: [SOL('[120; 190]')] },
    { nivel: 1, titulo: '¿Cumple las dos?',
      enunciado: ['¿El número 4 cumple el sistema 2x − 1 > 5 y x + 3 ≤ 6?'], datos: [DD.comun],
      solucion: [{ texto: 'Se reemplaza x por 4 en cada una.', ecuacion: ['2 · 4 − 1 = 7', SEP, '4 + 3 = 7'] },
        { texto: '7 > 5 se cumple, pero 7 ≤ 6 no.' }],
      respuesta: ['No: cumple la primera, pero no la segunda.'] },
    { nivel: 2, titulo: 'Resolver cada una',
      enunciado: ['Resuelve el sistema: 3x − 2 ≥ 4 y 5 − x > 1.'], datos: [DD.comun, DD.sumar, DD.positivo, DD.negativo, DD.intervalo],
      solucion: [{ texto: 'La primera: se suma 2 y se divide entre 3.', ecuacion: ['3x ≥ 6  ⇒  ', x, ' ≥ 2'] },
        { texto: 'La segunda: se resta 5 y se divide entre −1, invirtiendo.', ecuacion: ['−x > −4  ⇒  ', x, ' < 4'] }],
      respuesta: [SOL('[2; 4⟩')] },
    { nivel: 2, titulo: 'Enteros de un sistema',
      enunciado: ['¿Cuántos números enteros cumplen a la vez 2x + 1 > 3 y 3x − 4 < 14?'], datos: [DD.comun, DD.sumar, DD.positivo, DD.entero],
      solucion: [{ texto: 'Se resuelve cada una: la primera arriba, la segunda abajo.', ecuacion: ['2x > 2  ⇒  ', x, ' > 1', SEP, '3x < 18  ⇒  ', x, ' < 6'] },
        { texto: 'Los enteros entre 1 y 6, sin los bordes, son 2, 3, 4 y 5.' }],
      respuesta: [X('4'), ' enteros'] },
    { nivel: 2, titulo: 'Una desigualdad doble',
      enunciado: ['Resuelve 3 ≤ 2x − 5 < 11.'], datos: [DD.sumar, DD.positivo, DD.intervalo],
      solucion: [{ texto: 'Se suma 5 en los tres miembros.', ecuacion: ['8 ≤ 2x < 16'] }, { texto: 'Se divide entre 2, positivo.', ecuacion: ['4 ≤ ', x, ' < 8'] }],
      respuesta: [SOL('[4; 8⟩')] },
    { nivel: 2, titulo: 'Lo que alcanza',
      enunciado: ['Rosa tiene S/ 50 para el parque: la entrada cuesta S/ 8 y cada juego, S/ 5. ¿Cuántos juegos puede usar como máximo?'],
      datos: ['Lo que gasta = entrada + S/ 5 por cada juego', DD.entero],
      solucion: [{ texto: 'Lo que gasta no puede pasar de 50.', ecuacion: ['8 + 5x ≤ 50  ⇒  5x ≤ 42  ⇒  ', x, ' ≤ 8,4'] },
        { texto: 'Los juegos se cuentan con enteros: el mayor que cumple es 8.' }],
      respuesta: [X('8 juegos')] },
    { nivel: 2, titulo: 'Las mochilas del mes',
      enunciado: ['Un vendedor gana S/ 900 al mes más S/ 15 por cada mochila vendida. ¿Cuántas debe vender como mínimo para ganar más de S/ 1500?'],
      datos: ['Lo que gana = sueldo fijo + S/ 15 por cada mochila', DD.entero],
      solucion: [{ texto: 'Lo que gana debe pasar de 1500.', ecuacion: ['900 + 15x > 1500  ⇒  15x > 600  ⇒  ', x, ' > 40'] },
        { texto: 'Con 40 gana justo S/ 1500, que no es más. El menor entero mayor que 40 es 41.' }],
      respuesta: [X('41 mochilas')] },
    { nivel: 3, titulo: 'El número escondido',
      enunciado: ['Al triple de un número entero se le resta 5 y el resultado es mayor que 16; a su doble se le suma 3 y el resultado es menor que 21. ¿Cuál es el número?'],
      alternativas: ['7', '9', '8', '24', '10'],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.entero],
      solucion: [
        { texto: 'Se escribe cada condición y se resuelve: la primera arriba, la segunda abajo.', ecuacion: ['3x − 5 > 16  ⇒  3x > 21  ⇒  ', x, ' > 7', SEP, '2x + 3 < 21  ⇒  2x < 18  ⇒  ', x, ' < 9'] },
        { texto: 'El único entero mayor que 7 y menor que 9 es 8.' },
        { texto: ['La ', letra('A'), ' toma el borde 7: su triple menos 5 da 16, que no es mayor que 16. La ', letra('B'), ' toma el 9: 2 · 9 + 3 = 21.'] },
        { texto: ['La ', letra('D'), ' da el triple del número, no el número. La ', letra('E'), ' cumple solo la primera: 2 · 10 + 3 = 23.'] },
      ],
      respuesta: [letra('C'), ', ', X('8')] },
    { nivel: 3, titulo: 'Cuántos valores enteros',
      enunciado: ['Un número x cumple a la vez 2x − 7 > 15 y x/2 + 4 < 11. ¿Cuántos valores enteros puede tomar x?'],
      alternativas: ['2', '3', '4', '14', 'Infinitos'],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.entero],
      solucion: [
        { texto: 'Se resuelve cada una: la primera arriba, la segunda abajo.', ecuacion: ['2x > 22  ⇒  ', x, ' > 11', SEP, 'x/2 < 7  ⇒  ', x, ' < 14'] },
        { texto: 'Los enteros mayores que 11 y menores que 14 son 12 y 13.' },
        { texto: ['La ', letra('B'), ' mete uno de los bordes, y la ', letra('C'), ' los dos: ni 11 ni 14 cumplen.'] },
        { texto: ['La ', letra('D'), ' da el borde de arriba en vez de contar. La ', letra('E'), ' resuelve solo la primera.'] },
      ],
      respuesta: [letra('A'), ', ', X('2')] },
    { nivel: 3, titulo: 'Basta cumplir una',
      enunciado: ['¿Qué números cumplen 3x + 1 < −14 o 2x − 4 ≥ 0?'],
      alternativas: ['∅', '⟨−5; 2]', '⟨−∞; −5] ∪ [2; +∞⟩', 'ℝ', '⟨−∞; −5⟩ ∪ [2; +∞⟩'],
      datos: ['Con «o» basta cumplir una: se juntan las soluciones con ∪', DD.sumar, DD.positivo, DD.intervalo],
      solucion: [
        { texto: 'Se resuelve cada una: la primera arriba, la segunda abajo.', ecuacion: ['3x < −15  ⇒  ', x, ' < −5', SEP, '2x ≥ 4  ⇒  ', x, ' ≥ 2'] },
        { texto: 'Con «o» se juntan las dos soluciones: el −5 no entra y el 2 sí.' },
        { texto: ['La ', letra('A'), ' busca la parte común, como si dijera «y». La ', letra('B'), ' toma lo de en medio, que no cumple ninguna.'] },
        { texto: ['La ', letra('C'), ' mete el −5, pero la primera es estricta. La ', letra('D'), ' divide −15 entre 3 y le quita el signo: x < 5, que junto con x ≥ 2 cubre toda la recta.'] },
      ],
      respuesta: [letra('E'), ', ', SOL('⟨−∞; −5⟩ ∪ [2; +∞⟩')] },
    { nivel: 3, titulo: 'Los polos del puesto',
      enunciado: ['Un vendedor tenía x polos. Vendió justo la mitad, sin partir ninguno, y le quedaron más de 18; luego vendió 10 más y le quedaron menos de 10. ¿Cuántos polos tenía?'],
      alternativas: ['36', '40', '37', '38', '39'],
      datos: [DD.comun, DD.sumar, DD.positivo, DD.entero],
      solucion: [
        { texto: 'Le quedó la mitad, y después la mitad menos 10: arriba, la primera condición; abajo, la segunda.', ecuacion: ['x/2 > 18  ⇒  ', x, ' > 36', SEP, 'x/2 − 10 < 10  ⇒  ', x, ' < 40'] },
        { texto: 'Entre 36 y 40 están 37, 38 y 39; solo 38 tiene mitad entera.' },
        { texto: ['La ', letra('A'), ' y la ', letra('B'), ' son los bordes, que no entran: con 36 le quedan 18, y con 40 le quedan 10.'] },
        { texto: ['La ', letra('C'), ' y la ', letra('E'), ' cumplen las dos condiciones, pero su mitad no es entera: no se vende medio polo.'] },
      ],
      respuesta: [letra('D'), ', ', X('38 polos')] },
    { nivel: 3, titulo: 'Con un paréntesis',
      enunciado: ['Resuelve el sistema: 2(x − 1) ≥ x + 1 y 3 − x > −4.'],
      alternativas: ['[3; 7]', '[3; 7⟩', '⟨7; +∞⟩', '[2; 7⟩', 'ℝ'],
      datos: [DD.comun, DISTRIB, DD.sumar, DD.negativo, DD.intervalo],
      solucion: [
        { texto: 'La primera, arriba. La segunda, abajo: al dividir entre −1 se invierte.', ecuacion: ['2x − 2 ≥ x + 1  ⇒  ', x, ' ≥ 3', SEP, '−x > −7  ⇒  ', x, ' < 7'] },
        { texto: 'La parte común va de 3, que entra, a 7, que no entra.' },
        { texto: ['La ', letra('A'), ' mete el 7, pero la segunda es estricta. La ', letra('C'), ' no invierte en la segunda: x > 7.'] },
        { texto: ['La ', letra('D'), ' multiplica solo la x: 2x − 1 ≥ x + 1. La ', letra('E'), ' junta las soluciones con «o».'] },
      ],
      respuesta: [letra('B'), ', ', SOL('[3; 7⟩')] },
  ];

  // «En el mundo» de la idea 2. Verificado en la web el 1 dic: Kasting, Whitmire y Reynolds, «Habitable zones around main
  // sequence stars», Icarus 101 (1993), 108-128 (resumen en PubMed 11536936): estimación conservadora de la zona habitable
  // del Sol entre 0,95 y 1,37 UA. Venus a 0,72 UA y Marte a 1,52 UA (NASA, fichas de los planetas). La pregunta es propia.
  const MUNDO_2 = {
    hecho: 'La Tierra cumple dos condiciones para tener agua líquida',
    parrafos: [
      'Un planeta puede tener océanos solo si no recibe demasiada luz de su estrella, porque el agua se evapora, ni tan poca, porque se congela. En 1993, Kasting y sus colegas calcularon esa franja para el Sol: entre unas 0,95 y 1,37 unidades astronómicas, donde una unidad es la distancia media de la Tierra al Sol.',
      ['Con d la distancia al Sol en unidades astronómicas, las dos condiciones son estas:',
        { linea: ['d ≥ 0,95   y   d ≤ 1,37'] },
        'Venus, a 0,72, falla la primera; Marte, a 1,52, falla la segunda. Solo la Tierra, que está a 1, cumple las dos condiciones a la vez.'],
    ],
    pregunta: {
      texto: 'Otra estrella tiene su franja entre 0,4 y 0,8 unidades, con los bordes incluidos. Sus planetas están a 0,3; 0,5; 0,8 y 1,2 unidades. ¿Cuántos caen en la franja?',
      opciones: [
        { id: 'c', texto: 'Dos', correcta: true },
        { id: 'tres', texto: 'Tres', error: 'TAL-UNA-CONDICION', siFuera: 'Bien ver que 0,3; 0,5 y 0,8 no pasan de 0,8. Pero 0,3 no llega a 0,4: falla la otra condición.' },
        { id: 'uno', texto: 'Uno', error: 'TAL-BORDE', siFuera: 'Bien que 0,5 cumple las dos. Pero 0,8 también: la franja incluye su borde.' },
      ],
      porque: 'Deben cumplir d ≥ 0,4 y d ≤ 0,8 a la vez: 0,5 y 0,8 sí; 0,3 queda antes de la franja y 1,2, después.',
    },
    fuente: 'Kasting, Whitmire y Reynolds (1993), Icarus 101: zona habitable del Sol entre 0,95 y 1,37 UA.',
    voz: 'Esto pasa de verdad: hay que cumplir las dos a la vez.',
  };

  const cumpleA = t => 2 * t - 1 > 5, cumpleB = t => t + 2 <= 9;
  const juego2 = v => {
    const a = cumpleA(v.t), b = cumpleB(v.t), dos = a && b;
    return recta(0, 10, [
      { tipo: 'intervalo', a: 3, ca: false, b: null, color: null, fila: 1, rotulo: 'A' },
      { tipo: 'intervalo', a: null, b: 7, cb: true, color: null, fila: 2, rotulo: 'B' },
      { tipo: 'punto', x: v.t, color: dos ? 'f' : null, fila: 3, rotulo: dos ? 'cumple A y B' : a ? 'solo A' : b ? 'solo B' : 'ninguna' },
    ], `Condición A, x > 3, y condición B, x ≤ 7, en dos filas; el número ${f(v.t)} ${dos ? 'cumple las dos' : a ? 'cumple solo A' : b ? 'cumple solo B' : 'no cumple ninguna'}`, { filas: 3 });
  };
  const PRED2 = EN(['2', 'o'], ['x', 'f'], ' + 3 > 7   y   ', ['3', 'o'], ['x', 'f'], ' − 1 ≤ 17');
  const PREDICE2 = recta(0, 9, [
    { tipo: 'intervalo', a: 2, ca: false, b: null, color: null, fila: 1, rotulo: 'x > 2' },
    { tipo: 'intervalo', a: null, b: 6, cb: true, color: null, fila: 2, rotulo: 'x ≤ 6' },
    { tipo: 'enteros', a: 3, b: 6, color: 'f', fila: 3, rotulo: '3, 4, 5 y 6' },
  ], 'Las dos condiciones, x > 2 y x ≤ 6, y los enteros que cumplen las dos: 3, 4, 5 y 6', { filas: 3, enunciado: PRED2 });
  const sistemas = {
    id: 'sistemas',
    titulo: 'Dos condiciones a la vez',
    pregunta: '¿Qué números cumplen dos condiciones al mismo tiempo?',
    temas: ['Inecuaciones lineales'],
    pieza: 'recta',
    aprendizaje: 'Un sistema se cumple en la parte común de las soluciones; si piden enteros, se cuentan los de esa parte, mirando cada borde.',
    actividad: 'Probar números con dos condiciones y buscar los que cumplen las dos.',
    // Lee: la regla de estatura (dos condiciones) y «por lo menos», «a lo más»; no cuenta enteros (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La regla de estatura', texto: 'En la entrada de un juego mecánico hay una regla: hay que medir por lo menos 120 cm y a lo más 190 cm. Quien mide 110 cm no sube, y quien mide 195 cm tampoco: hay que cumplir las dos condiciones.',
          pieza: 'alg-limites', dibujo: { datos: { objeto: 'estatura', min: 120, max: 190, alto: 150 }, estado: {} } },
        { titulo: 'Por lo menos, a lo más', texto: '«Por lo menos 120» quiere decir 120 o más; «a lo más 190», 190 o menos. Las dos condiciones de la regla se escriben así, con x la estatura en cm:',
          ecuacion: [x, ' ≥ 120', SEP, x, ' ≤ 190'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego hay dos condiciones, A y B, cada una en su fila de la recta. Mueve el número de prueba y mira cuándo cumple una, cuándo la otra y cuándo las dos.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Dos condiciones: A es 2x − 1 > 5 y B es x + 2 ≤ 9. Mueve el número de prueba por la recta.',
      mision: {
        texto: 'Halla el mayor número que cumple A y B a la vez.',
        logrado: v => v.t === 7,
        bien: 'Listo: con 7, A da 13 > 5 y B da 9 ≤ 9.',
      },
      voz: 'Mira las dos filas: el número tiene que estar en las dos.',
      leyenda: [{ s: 'A', t: 'la condición 2x − 1 > 5' }, { s: 'B', t: 'la condición x + 2 ≤ 9' }, { s: x, t: 'el número que se prueba' }, { s: '● / ○', t: 'el borde entra / no entra' }],
      controles: [{ id: 't', etiqueta: 'Prueba con x =', color: 'c-f', min: 0, max: 10, paso: 0.5, inicio: 1, decimales: 1 }],
      dibujo: v => ({ datos: juego2(v), estado: {} }),
      lectura: v => [`A: ${f(2 * v.t - 1)} > 5 ${cumpleA(v.t) ? '✓' : '✗'}`, SEP, `B: ${f(v.t + 2)} ≤ 9 ${cumpleB(v.t) ? '✓' : '✗'}`],
      minimo: 3,
      arrastres: [{ id: 'prueba', etiqueta: 'el número que se prueba', color: 'c-f',
        donde: v => bajoRecta(juego2(v), v.t), mover: (pt, v) => ({ t: deRecta(juego2(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['¿Cuántos números enteros cumplen a la vez 2', x, ' + 3 > 7 y 3', x, ' − 1 ≤ 17?'],
      datos: ['Los enteros son …, −1, 0, 1, 2, 3, …'],
      voz: 'Ojo con los bordes: uno tiene igual y el otro no.',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'cinco', texto: '5', error: 'TAL-BORDE', siFuera: 'Bien hallar los bordes 2 y 6. Pero 2x + 3 > 7 pide x > 2: con x = 2 queda 7 > 7, que es falso. El 2 no entra.' },
        { id: 'tres', texto: '3', error: 'TAL-BORDE', siFuera: 'Bien dejar fuera el 2. Pero 3x − 1 ≤ 17 acepta el 6: queda 17 ≤ 17, que es cierto. El 6 sí entra.' },
        { id: 'infinitos', texto: 'Infinitos', error: 'TAL-UNA-CONDICION', siFuera: 'Bien resolver 2x + 3 > 7: x > 2. Pero también se pide 3x − 1 ≤ 17, y con x = 7 queda 20 ≤ 17, falso.' },
      ],
      dibujo: { datos: recta(0, 9, [], 'Las dos condiciones, 2x + 3 > 7 y 3x − 1 ≤ 17, sobre la recta de x de 0 a 9, sin marcar', { filas: 3, enunciado: PRED2 }), estado: {} },
      revelar: { datos: PREDICE2, estado: {} },
      coincide: 'Coincide: cumplen las dos el 3, el 4, el 5 y el 6.',
      noCoincide: 'Revisemos: la primera da x > 2 y la segunda, x ≤ 6. Entre los dos bordes quedan 3, 4, 5 y 6.',
    },
    mira: {
      haz: ['Despeja la segunda condición', 'Junta las dos filas', 'Cuenta los enteros'],
      datos: recta(0, 9, [
        { tipo: 'intervalo', a: 2, ca: false, b: null, color: null, fila: 1, rotulo: 'x > 2', desde: 1 },
        { tipo: 'intervalo', a: null, b: 6, cb: true, color: null, fila: 2, rotulo: 'x ≤ 6', desde: 2 },
        { tipo: 'intervalo', a: 2, ca: false, b: 6, cb: true, color: 'f', fila: 3, rotulo: 'las dos', desde: 3 },
        { tipo: 'enteros', a: 3, b: 6, color: 'f', fila: 3, desde: 4 },
      ], 'La primera condición, la segunda y su parte común, de 2 a 6, con los enteros 3, 4, 5 y 6', { filas: 3 }),
      voz: 'Una a la vez, y después las dos juntas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La primera: se resta 3 y se divide entre 2.', ecuacion: ['2x > 4  ⇒  ', x, ' > 2'] },
        { estado: { corte: 2 }, texto: 'La segunda: se suma 1 y se divide entre 3.', ecuacion: ['3x ≤ 18  ⇒  ', x, ' ≤ 6'] },
        { estado: { corte: 3 }, texto: 'Las dos a la vez: lo que está en las dos filas. El 2 no entra; el 6 sí.', ecuacion: ['2 < ', x, ' ≤ 6'] },
        { estado: { corte: 4 }, texto: 'Los enteros de esa parte son 3, 4, 5 y 6: cuatro.' },
      ],
    },
    regla: {
      texto: 'Un sistema de inecuaciones pide cumplirlas todas a la vez: se resuelve cada una y se toma la parte común de sus soluciones. Si se piden enteros, se cuentan los de esa parte; cada borde entra solo si su desigualdad tiene igual.',
      ecuacion: [x, ' > 2  y  ', x, ' ≤ 6   ⇒   ', { llave: ['2 < ', x, ' ≤ 6'], nota: 'las dos a la vez', color: 'c-f' }],
      condicion: 'cada inecuación se resolvió por separado con la regla de la idea 1. Si la parte común queda vacía, el sistema no tiene solución: ∅.',
      voz: 'Las dos a la vez: lo que está en las dos filas.',
      dibujo: { pieza: 'recta', datos: recta(0, 9, [
        { tipo: 'intervalo', a: 2, ca: false, b: null, color: null, fila: 1, rotulo: 'x > 2' },
        { tipo: 'intervalo', a: null, b: 6, cb: true, color: null, fila: 2, rotulo: 'x ≤ 6' },
        { tipo: 'intervalo', a: 2, ca: false, b: 6, cb: true, color: 'f', fila: 3, rotulo: '2 < x ≤ 6' },
      ], 'x > 2 y x ≤ 6: la parte común va de 2, sin el 2, a 6, con el 6', { filas: 3, enunciado: EN(['x', 'f'], ' > 2   y   ', ['x', 'f'], ' ≤ 6') }), estado: {} },
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'recta', voz: 'Resuelve cada condición y mira qué tienen en común.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: inecuación cuadrática (la pelota y la marca de la pared) ----------
  // Objeto: la pelota lanzada junto a una pared con una marca a 15 m (Lee). Cambia: el instante t. · Permanece: la altura
  // h = 20t − 5t² y la marca. · Progresa: de qué lado de la marca está la pelota. · Se reserva: x² < 9, con la raíz
  // negativa (la predicción). · Debe verse: la pelota está sobre la marca en un tramo de tiempo, entre dos instantes.
  // Errores (los TAL-*, hipótesis de diseño): AL19 resuelve como ecuación o como lineal (parcial: Blanco y Garrote 2007,
  // BA06) · TAL-EXTERIOR toma el lado
  // de fuera de las raíces · TAL-SIGNO-A no mira el signo de a · TAL-BORDE · TAL-SIN-RAICES confunde ℝ con ∅ cuando
  // Δ < 0 · TAL-VERTICE da el vértice como solución · TAL-OLVIDA-4 calcula Δ = b² − c · TAL-DOS-A usa 2ac en vez de 4ac ·
  // TAL-DELTA-SIGNO pide Δ > 0 en vez de Δ < 0.
  // Ejes de una cuadrática sg·(x − r1)(x − r2) (o sg·(x − h)² + m, con raices: false), con la solución en el eje x.
  function ejesCuad(g, xmin, xmax, raicesL, rel, o = {}) {
    const ys = [];
    for (let k = 0; k <= 60; k++) ys.push(g(xmin + (xmax - xmin) * k / 60));
    const Y = Math.max(4, 4 * Math.ceil(Math.max(...ys.map(Math.abs)) / 4));
    const pts = []; for (let k = 0; k <= 80; k++) { const v = xmin + (xmax - xmin) * k / 80; pts.push([v, g(v)]); }
    const sol = rel ? o.sol : [];
    const seg = (sol || []).flatMap(I => [[I.a === null ? xmin : I.a, 0], [I.b === null ? xmax : I.b, 0], null]);
    return {
      x: { min: xmin, max: xmax, paso: 1, cada: xmax - xmin > 10 ? 2 : 1, nombre: o.nombreX || 'x', decimales: 0, color: 'f' },
      y: { min: -Y, max: Y, paso: Y / 4, nombre: 'y', decimales: 0 },
      curvas: [{ puntos: pts, color: null, rotulo: o.rotulo }, ...(seg.length ? [{ puntos: seg, color: 'f', desde: o.solDesde }] : [])],
      puntos: raicesL.map(rr => ({ x: rr, y: 0, color: 'i', rotulo: f(rr), desde: o.raicesDesde })),
      alt: o.alt || `Parábola${raicesL.length ? ` con raíces ${raicesL.map(f).join(' y ')}` : ' que no corta el eje x'}${rel ? `; solución ${conjunto(o.sol || [])}` : ''}`,
    };
  }
  const ejesDe = (r1, r2, sg, rel, o = {}) => ejesCuad(v => sg * (v - r1) * (v - r2), Math.min(r1, -1) - 2, Math.max(r2, 1) + 2, [r1, r2], rel,
    Object.assign({ sol: rel ? resolver([{ r: r1, m: 1 }, { r: r2, m: 1 }], [], sg, rel) : [] }, o));
  const fac2 = (r1, r2, sg) => productoTxt([{ r: r1, m: 1 }, { r: r2, m: 1 }], sg);
  function cuadCaso(r, desarrollada) {
    const r1 = r.ent(-6, 3), r2 = r1 + r.ent(1, 7), sg = r() < 0.3 ? -1 : 1, rel = r.uno(['<', '>', '≤', '≥']);
    if (r2 > 7 || (desarrollada && r1 === -3 && r2 === 3 && sg === 1)) return null;   // x² − 9 es la predicción
    const F = [{ r: r1, m: 1 }, { r: r2, m: 1 }], bien = S(F, [], sg, rel), expr = desarrollada ? poli([sg, -sg * (r1 + r2), sg * r1 * r2]) : fac2(r1, r2, sg);
    const tm = r2 - r1 >= 2 ? r1 + 1 : (r1 + r2) / 2, vm = sg * (tm - r1) * (tm - r2), dentro = REL[rel](vm);
    return {
      pregunta: [`Resuelve ${expr} ${rel} 0.`],
      datos: desarrollada ? [DD.trinomio, DD.cuadratica, DD.intervalo] : [DD.cuadratica, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'exterior', texto: S(F, [], sg, VUELTA[rel]), error: sg < 0 ? 'TAL-SIGNO-A' : 'TAL-EXTERIOR', siFuera: sg < 0 ? `Bien las raíces ${f(r1)} y ${f(r2)}. Pero a = −1 es negativo: la parábola abre hacia abajo y los signos se invierten.`
          : `Bien las raíces ${f(r1)} y ${f(r2)}. Pero con x = ${f(tm)}, entre ellas, la expresión vale ${f(vm)}: ${vm < 0 ? 'adentro es negativa' : 'adentro es positiva'}.` },
        { id: 'borde', texto: S(F, [], sg, ESTRICTA[rel]), error: 'TAL-BORDE', siFuera: `Bien el lado. Pero las raíces ${conIgual(rel) ? 'entran: ahí la expresión vale 0 y hay igual' : 'no entran: ahí vale 0 y la desigualdad es estricta'}.` },
        desarrollada ? { id: 'raices', texto: `{${f(r1)}; ${f(r2)}}`, error: 'AL19', siFuera: `Bien hallar las raíces. Pero ahí la expresión vale 0; la inecuación pide un tramo entero de números, no dos sueltos.` }
          : { id: 'lineal', texto: ivRel(rel, r2), error: 'AL19', siFuera: `Bien la raíz ${f(r2)}. Pero hay otra, ${f(r1)}, y el signo cambia en las dos: son tres tramos, no dos.` },
      ]),
      solucion: { texto: `Raíces ${f(r1)} y ${f(r2)}; a = ${f(sg)}, la parábola abre hacia ${sg > 0 ? 'arriba' : 'abajo'}. Entre las raíces es ${vm < 0 ? 'negativa' : 'positiva'}.`, ecuacion: [SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden todos los x que hacen la expresión ' + rel + ' 0: un conjunto de números, no uno solo.' },
        { tipo: 'datos', texto: [`Es una cuadrática con a = `, CO(f(sg)), `: abre hacia ${sg > 0 ? 'arriba' : 'abajo'}.`], ...(desarrollada ? { ecuacion: [`${expr} = ${fac2(r1, r2, sg)}`] } : {}) },
        { tipo: 'regla', texto: 'Busco las raíces, donde la expresión vale 0. Si abre hacia arriba, es negativa entre las raíces y positiva fuera; si abre hacia abajo, al revés.' },
        { tipo: 'cuentas', texto: ['Las raíces son ', RA(f(r1)), ' y ', RA(f(r2)), `. Pide ${rel} 0: me quedo con lo de ${dentro ? 'adentro' : 'afuera'}; las raíces ${conIgual(rel) ? 'entran' : 'no entran'}.`],
          ecuacion: [SOL(bien)], dibujo: { pieza: 'ejes', datos: ejesDe(r1, r2, sg, rel), estado: {} } },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(tm)}, entre las raíces: la expresión vale ${f(vm)}. Ese valor ${dentro ? 'está' : 'no está'} en la respuesta, como debe.` },
      ],
      respuesta: [SOL(bien)],
      dibujo: { pieza: 'ejes', datos: ejesDe(r1, r2, sg, null), estado: {} },
      _v: { tipo: desarrollada ? 'desarrollada' : 'factorizada', num: F, den: [], sg, rel },
    };
  }
  const casoFactorizada = r => cuadCaso(r, false), casoDesarrollada = r => cuadCaso(r, true);
  function casoSinRaices(r) {
    const h = r.noCero(-4, 4), m = r() < 0.4 ? 0 : r.ent(1, 6), rel = r.uno(['<', '>', '≤', '≥']);
    const cs = [1, -2 * h, h * h + m], expr = poli(cs);
    const bien = S(m ? [] : [{ r: h, m: 2 }], [], 1, rel);
    const D = 4 * h * h - 4 * (h * h + m);
    return {
      _minimo: 4,
      pregunta: [`Resuelve ${expr} ${rel} 0.`],
      datos: [DD.delta, DD.cuadrado, '(x + m)² = x² + 2mx + m²', DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        ...['ℝ', '∅', `{${f(h)}}`, `⟨−∞; ${f(h)}⟩ ∪ ⟨${f(h)}; +∞⟩`].map((t, i) => ({ id: `o${i}`, texto: t,
          error: i < 2 ? 'TAL-SIN-RAICES' : 'TAL-VERTICE',
          siFuera: i < 2 ? `Bien calcular Δ = ${f(D)}. Pero la expresión ${m ? 'nunca vale 0 y es siempre positiva' : 'es un cuadrado: vale 0 en ' + f(h) + ' y es positiva en los demás'}, y se pide ${rel} 0.`
            : `Bien mirar el ${f(h)}, donde la parábola está más abajo. Pero ahí la expresión vale ${f(m)}${m ? ', positiva: ningún número la hace 0' : ''}, y se pide ${rel} 0.` })),
      ]),
      solucion: { texto: m ? `Δ = ${f(D)} < 0 y a = 1 > 0: la expresión es positiva para todo x.` : `Es (${factorTxt({ r: h, m: 1 }).replace(/[()]/g, '')})²: vale 0 en ${f(h)} y es positiva en los demás puntos.`, ecuacion: [SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden los x que hacen la expresión ${rel} 0.` },
        { tipo: 'datos', texto: ['Es una cuadrática con a = ', CO('1'), ', b = ', CO(f(-2 * h)), ' y c = ', CO(f(h * h + m)), '.'] },
        { tipo: 'regla', texto: 'Antes de buscar raíces miro Δ. Si Δ < 0, no hay raíces reales y la expresión tiene siempre el signo de a. Si Δ = 0, es un cuadrado: vale 0 en un solo punto.' },
        { tipo: 'cuentas', texto: `Δ = ${par(-2 * h)}² − 4 · 1 · ${f(h * h + m)}:`, ecuacion: [`${f(4 * h * h)} − ${f(4 * (h * h + m))} = ${f(D)}`],
          dibujo: { pieza: 'ejes', datos: ejesCuad(v => cs[0] * v * v + cs[1] * v + cs[2], h - 4, h + 4, m ? [] : [h], rel, { sol: resolver(m ? [] : [{ r: h, m: 2 }], [], 1, rel) }), estado: {} } },
        { tipo: 'sentido', texto: m ? `La expresión es (x ${h > 0 ? '−' : '+'} ${f(Math.abs(h))})² + ${m}: nunca baja de ${m}.` : `En x = ${f(h)} vale 0; en cualquier otro número, un cuadrado positivo.` },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'sinRaices', cs, rel },
    };
  }
  // Nivel examen (San Marcos 2019-II y 2021, con otros números): el k que deja un trinomio positivo para todo x.
  function casoKPositivo(r) {
    const b = r.uno([4, 6, 8, 10, 12, 3, 5, 7]) * (r() < 0.5 ? -1 : 1), b2 = b * b, intervalo = r() < 0.4 && b % 2 === 0;
    const bx = `${b < 0 ? '−' : '+'} ${f(Math.abs(b))}x`;
    if (intervalo) {
      const q = b2 / 4;
      return {
        pregunta: [`¿Para qué valores de k se cumple x² ${bx} + k > 0 para todo número real x?`],
        datos: [DD.delta, DD.intervalo],
        opciones: distintas([
          { id: 'c', texto: `⟨${f(q)}; +∞⟩`, correcta: true },
          { id: 'borde', texto: `[${f(q)}; +∞⟩`, error: 'TAL-BORDE', siFuera: `Bien plantear ${b2} − 4k < 0. Pero con k = ${f(q)} queda Δ = 0, y en su raíz doble la expresión vale 0, no más que 0.` },
          { id: 'signo', texto: `⟨−∞; ${f(q)}⟩`, error: 'TAL-DELTA-SIGNO', siFuera: `Bien usar Δ = ${b2} − 4k. Pero se pide Δ < 0 (sin raíces), no Δ > 0.` },
          { id: 'olvida', texto: `⟨${f(b2)}; +∞⟩`, error: 'TAL-OLVIDA-4', siFuera: `Bien pedir Δ < 0. Pero Δ = b² − 4ac = ${b2} − 4k, no ${b2} − k.` },
        ]),
        solucion: { texto: 'Con a = 1, positivo, hace falta Δ < 0.', ecuacion: [`${b2} − 4k < 0  ⇒  k > ${f(q)}`, SEP, SOL(`⟨${f(q)}; +∞⟩`)] },
        pasos: [
          { tipo: 'pide', texto: 'Piden los k con los que la expresión es positiva para cualquier x.' },
          { tipo: 'datos', texto: ['Es una cuadrática con a = ', CO('1'), ', b = ', CO(f(b)), ' y c = k.'] },
          { tipo: 'regla', texto: 'Con a > 0, la expresión es positiva para todo x si no tiene raíces reales: Δ < 0.' },
          { tipo: 'cuentas', texto: `Δ = ${par(b)}² − 4 · 1 · k:`, ecuacion: [`${b2} − 4k < 0  ⇒  k > ${f(q)}`] },
          { tipo: 'sentido', texto: `Con k = ${f(q)} queda un cuadrado, que vale 0 en ${f(-b / 2)}: por eso ${f(q)} no entra.` },
        ],
        respuesta: [SOL(`⟨${f(q)}; +∞⟩`)],
        _v: { tipo: 'kIntervalo', b },
      };
    }
    const n = Math.floor(b2 / 4) + 1;
    return {
      pregunta: [`¿Cuál es el menor número entero k con el que x² ${bx} + k > 0 para todo número real x?`],
      datos: [DD.delta, DD.entero],
      opciones: distintas([
        { id: 'c', texto: f(n), correcta: true },
        { id: 'borde', texto: f(Math.floor(b2 / 4)), error: 'TAL-BORDE', siFuera: `Bien plantear ${b2} − 4k < 0. Pero con k = ${f(Math.floor(b2 / 4))} ${b2 % 4 ? 'queda Δ > 0: hay raíces' : 'queda Δ = 0: la expresión vale 0 en un punto'}.` },
        { id: 'olvida', texto: f(b2 + 1), error: 'TAL-OLVIDA-4', siFuera: `Bien pedir Δ < 0. Pero Δ = ${b2} − 4k, no ${b2} − k.` },
        { id: 'dos', texto: f(Math.floor(b2 / 2) + 1), error: 'TAL-DOS-A', siFuera: `Bien pedir Δ < 0. Pero Δ lleva 4ac = 4k, no 2k.` },
      ]),
      solucion: { texto: `Con a = 1, positivo, hace falta Δ < 0. El menor entero que cumple es ${n}.`, ecuacion: [`${b2} − 4k < 0  ⇒  k > ${fr(b2, 4)}`, SEP, X(`k = ${n}`)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el menor entero k con el que la expresión es positiva para cualquier x.' },
        { tipo: 'datos', texto: ['Es una cuadrática con a = ', CO('1'), ', b = ', CO(f(b)), ' y c = k.'] },
        { tipo: 'regla', texto: 'Con a > 0, la expresión es positiva para todo x si no tiene raíces reales: Δ < 0.' },
        { tipo: 'cuentas', texto: `Δ = ${par(b)}² − 4 · 1 · k:`, ecuacion: [`${b2} − 4k < 0  ⇒  k > ${fr(b2, 4)}`] },
        { tipo: 'sentido', texto: `El primer entero mayor que ${fr(b2, 4)} es ${n}; con ${n - 1} ya no se cumple Δ < 0.` },
      ],
      respuesta: [X(`k = ${n}`)],
      _v: { tipo: 'kMenor', b },
    };
  }
  const TIPOS3 = [casoFactorizada, casoDesarrollada, casoSinRaices, casoKPositivo];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (scratchpad e11/algebra/cuentas-ejemplos.js, una desigualdad escrita a mano por ejemplo). Letras de nivel 3: C, E,
  // A, D, B.
  const DIF_CUAD = 'a² − b² = (a + b)(a − b)';
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Entre las raíces',
      enunciado: ['Resuelve (x − 1)(x − 4) < 0.'], datos: [DD.cuadratica, DD.intervalo],
      figura: { pieza: 'ejes', datos: ejesDe(1, 4, 1, null), estado: {} },
      solucion: [{ texto: 'Las raíces son 1 y 4, y a = 1 > 0: la expresión es negativa entre ellas. Los bordes no entran.', ecuacion: ['1 < ', x, ' < 4'] }],
      respuesta: [SOL('⟨1; 4⟩')] },
    { nivel: 1, titulo: 'Fuera de las raíces',
      enunciado: ['Resuelve (x + 2)(x − 3) ≥ 0.'], datos: [DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Las raíces son −2 y 3, y a > 0: es positiva fuera de ellas. Con ≥, las raíces entran.', ecuacion: [x, ' ≤ −2', SEP, x, ' ≥ 3'] }],
      respuesta: [SOL('⟨−∞; −2] ∪ [3; +∞⟩')] },
    { nivel: 1, titulo: 'Un cuadrado menos otro',
      enunciado: ['Resuelve x² − 16 ≤ 0.'], datos: [DIF_CUAD, DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Se factoriza. Las raíces son −4 y 4, y entre ellas es negativa; con ≤ entran.', ecuacion: ['(x + 4)(x − 4) ≤ 0', SEP, '−4 ≤ ', x, ' ≤ 4'] }],
      respuesta: [SOL('[−4; 4]')] },
    { nivel: 1, titulo: 'Siempre positivo',
      enunciado: ['¿Qué valores de x cumplen x² + 5 > 0?'], datos: [DD.cuadrado],
      solucion: [{ texto: 'x² nunca es negativo; al sumarle 5 queda siempre 5 o más. Cualquier número cumple.' }],
      respuesta: [SOL('ℝ'), ': todos los números reales.'] },
    { nivel: 1, titulo: 'Abre hacia abajo',
      enunciado: ['Resuelve −(x − 1)(x − 5) > 0.'], datos: [DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Con a = −1 < 0 la parábola abre hacia abajo: es positiva entre las raíces 1 y 5.', ecuacion: ['1 < ', x, ' < 5'] }],
      respuesta: [SOL('⟨1; 5⟩')] },
    { nivel: 2, titulo: 'Primero factorizar',
      enunciado: ['Resuelve x² − 5x + 6 > 0.'], datos: [DD.trinomio, DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Dos números que suman −5 y multiplican 6: −2 y −3.', ecuacion: ['x² − 5x + 6 = (x − 2)(x − 3)'] },
        { texto: 'Raíces 2 y 3, con a > 0: es positiva fuera de ellas, sin los bordes.' }],
      respuesta: [SOL('⟨−∞; 2⟩ ∪ ⟨3; +∞⟩')] },
    { nivel: 2, titulo: 'Todo a un lado',
      enunciado: ['Resuelve x² ≤ 2x + 8.'], datos: [DD.sumar, DD.trinomio, DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Se pasa todo a la izquierda y se factoriza.', ecuacion: ['x² − 2x − 8 ≤ 0  ⇒  (x − 4)(x + 2) ≤ 0'] },
        { texto: 'Entre las raíces −2 y 4 es negativa; con ≤, las raíces entran.' }],
      respuesta: [SOL('[−2; 4]')] },
    { nivel: 2, titulo: 'Con a negativo',
      enunciado: ['Resuelve −x² + x + 6 ≥ 0.'], datos: [DD.negativo, DD.trinomio, DD.cuadratica, DD.intervalo],
      solucion: [{ texto: 'Se multiplica por −1 e invierte el sentido; después se factoriza.', ecuacion: ['x² − x − 6 ≤ 0  ⇒  (x − 3)(x + 2) ≤ 0'] },
        { texto: 'Entre las raíces −2 y 3, con los bordes.' }],
      respuesta: [SOL('[−2; 3]')] },
    { nivel: 2, titulo: 'Una raíz doble',
      enunciado: ['Resuelve (x − 3)² > 0.'], datos: [DD.cuadrado, DD.intervalo],
      solucion: [{ texto: 'Un cuadrado nunca es negativo, y vale 0 solo cuando lo de adentro vale 0:', ecuacion: ['x − 3 = 0  ⇒  ', x, ' = 3'] },
        { texto: 'Cumple todo número menos el 3.' }],
      respuesta: [SOL('⟨−∞; 3⟩ ∪ ⟨3; +∞⟩')] },
    { nivel: 2, titulo: 'La pelota rápida',
      enunciado: ['Una pelota lanzada hacia arriba está a h = 25t − 5t² metros a los t segundos. ¿Durante qué tiempo está a más de 20 m?'],
      datos: ['h: la altura, en metros; t: el tiempo, en segundos', DD.sumar, DD.negativo, DD.trinomio, DD.cuadratica],
      solucion: [{ texto: 'Se pide 25t − 5t² > 20. Se pasa todo a un lado y se divide entre −5, invirtiendo.', ecuacion: ['t² − 5t + 4 < 0  ⇒  (t − 1)(t − 4) < 0'] },
        { texto: 'Negativa entre las raíces 1 y 4: de 1 s a 4 s, sin los bordes.' }],
      respuesta: [SOL('entre 1 s y 4 s')] },
    { nivel: 3, titulo: 'Sin raíces reales',
      enunciado: ['Resuelve x² − 4x + 7 < 0.'],
      alternativas: ['ℝ', '{2}', '∅', '⟨7/4; +∞⟩', '⟨2 − √11; 2 + √11⟩'],
      datos: [DD.delta, DD.intervalo],
      solucion: [
        { texto: 'Se calcula Δ con a = 1, b = −4 y c = 7.', ecuacion: ['Δ = (−4)² − 4 · 1 · 7 = −12'] },
        { texto: 'Δ < 0 y a > 0: la expresión es positiva para todo x. Nunca es menor que 0.' },
        { texto: ['La ', letra('A'), ' cree que sin raíces todo cumple. La ', letra('B'), ' da el vértice, donde vale 3.'] },
        { texto: ['La ', letra('D'), ' borra el x² y resuelve −4x + 7 < 0. La ', letra('E'), ' toma c = −7: Δ = 44.'] },
      ],
      respuesta: [letra('C'), ', ', SOL('∅')] },
    { nivel: 3, titulo: 'El menor k',
      enunciado: ['¿Cuál es el menor número entero k con el que x² + 6x + k > 0 para todo número real x?'],
      alternativas: ['9', '37', '19', '−10', '10'],
      datos: [DD.delta, DD.entero],
      solucion: [
        { texto: 'Con a = 1 > 0, basta que no haya raíces reales: Δ < 0.', ecuacion: ['36 − 4k < 0  ⇒  k > 9'] },
        { texto: 'El menor entero mayor que 9 es 10.' },
        { texto: ['La ', letra('A'), ' acepta Δ = 0: con k = 9 vale 0 en x = −3. La ', letra('B'), ' olvida el 4: 36 − k < 0.'] },
        { texto: ['La ', letra('C'), ' usa 2k en vez de 4k. La ', letra('D'), ' cambia el signo: 36 + 4k < 0 da k < −9, y toma el entero que queda junto al borde, −10.'] },
      ],
      respuesta: [letra('E'), ', ', X('10')] },
    { nivel: 3, titulo: 'Contar los enteros',
      enunciado: ['¿Cuántos números enteros cumplen x² − 3x − 10 < 0?'],
      alternativas: ['6', '8', '7', '4', 'Infinitos'],
      datos: [DD.trinomio, DD.cuadratica, DD.entero],
      solucion: [
        { texto: 'Se factoriza: (x − 5)(x + 2) < 0. Es negativa entre −2 y 5, sin los bordes.' },
        { texto: 'Los enteros son −1, 0, 1, 2, 3 y 4.' },
        { texto: ['La ', letra('B'), ' cuenta también −2 y 5. La ', letra('C'), ' resta los bordes: 5 − (−2) = 7.'] },
        { texto: ['La ', letra('D'), ' cuenta solo los positivos. La ', letra('E'), ' toma lo de fuera de las raíces.'] },
      ],
      respuesta: [letra('A'), ', ', X('6')] },
    { nivel: 3, titulo: 'El precio que conviene',
      enunciado: ['Una tienda gana G = −x² + 14x − 40 soles al día si vende cada producto a x soles. ¿Para qué precios gana más de S/ 5?'],
      alternativas: ['⟨−∞; 5⟩ ∪ ⟨9; +∞⟩', '⟨4; 10⟩', '[5; 9]', '⟨5; 9⟩', '{5; 9}'],
      datos: [DD.sumar, DD.negativo, DD.trinomio, DD.cuadratica],
      solucion: [
        { texto: 'Se pide −x² + 14x − 40 > 5. Se resta 5 y se multiplica por −1, invirtiendo.', ecuacion: ['x² − 14x + 45 < 0  ⇒  (x − 5)(x − 9) < 0'] },
        { texto: 'Negativa entre 5 y 9, sin los bordes.' },
        { texto: ['La ', letra('A'), ' no invierte al multiplicar por −1. La ', letra('B'), ' pide G > 0, no G > 5. La ', letra('C'), ' mete los bordes.'] },
        { texto: ['La ', letra('E'), ' resuelve la ecuación: con 5 y 9 soles gana justo S/ 5.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('⟨5; 9⟩')] },
    { nivel: 3, titulo: 'Para todo x',
      enunciado: ['¿Para qué valores de k se cumple x² − kx + 4 > 0 para todo número real x?'],
      alternativas: ['⟨−∞; −4⟩ ∪ ⟨4; +∞⟩', '⟨−4; 4⟩', '[−4; 4]', '⟨−2; 2⟩', '⟨−∞; 4⟩'],
      datos: [DD.delta, DD.cuadratica, DD.intervalo],
      solucion: [
        { texto: 'Con a = 1 > 0 hace falta Δ < 0, con b = −k y c = 4.', ecuacion: ['k² − 16 < 0  ⇒  (k + 4)(k − 4) < 0'] },
        { texto: 'Negativa entre −4 y 4, sin los bordes.' },
        { texto: ['La ', letra('A'), ' pide Δ > 0. La ', letra('C'), ' acepta Δ = 0, que deja una raíz. La ', letra('D'), ' usa 4 en vez de 4 · 1 · 4.'] },
        { texto: ['La ', letra('E'), ' resuelve k² < 16 como si fuera k < 4 y pierde la raíz −4.'] },
      ],
      respuesta: [letra('B'), ', ', SOL('⟨−4; 4⟩')] },
  ];

  // «En el mundo» de la idea 3. Verificado en la web el 1 dic: Cardano, Ars Magna (1545), cap. 37, el problema de partir 10
  // en dos partes cuyo producto sea 40; llega a 5 + √−15 y 5 − √−15 y llama a la respuesta «sofística», tan sutil como
  // inútil (MacTutor, «Girolamo Cardano»). x(10 − x) ≤ 25 con igualdad en 5. La pregunta es propia: 12 y 40, Δ = −16.
  const MUNDO_3 = {
    hecho: 'Cardano buscó partir 10 en dos partes de producto 40',
    parrafos: [
      'En su libro Ars Magna, de 1545, Gerolamo Cardano propuso partir 10 en dos partes que, multiplicadas, den 40. Llegó a una cuadrática que le pedía sacar la raíz cuadrada de un número negativo, y llamó a esa respuesta «sofística», tan sutil como inútil.',
      ['Si una parte es x, la otra es 10 − x. Su producto da 40 si x² − 10x + 40 = 0, con a = 1 y discriminante negativo:',
        { linea: ['Δ = 100 − 160 = −60'] },
        'Sin raíces reales, tiene siempre el signo de a:',
        { linea: ['x² − 10x + 40 > 0   para todo x'] },
        'Por eso, con números reales, x(10 − x) es siempre menor que 40: el mayor producto posible es 25, que sale con 5 y 5.'],
    ],
    pregunta: {
      texto: '¿Se puede partir 12 en dos partes cuyo producto sea 40?',
      opciones: [
        { id: 'c', texto: 'No: x² − 12x + 40 es positiva para todo x', correcta: true },
        { id: 'seis', texto: 'Sí: con 6 y 6', error: 'TAL-PIDE', siFuera: 'Bien buscar dos partes iguales, que dan el mayor producto. Pero 6 · 6 = 36, menos que 40: ni la mejor partición llega.' },
        { id: 'delta', texto: 'Sí: con Δ < 0 salen dos partes', error: 'TAL-DELTA-SIGNO', siFuera: 'Bien calcular Δ = 144 − 160 = −16. Pero Δ < 0 quiere decir que no hay raíces reales: ningún x cumple.' },
      ],
      porque: 'x(12 − x) = 40 lleva a x² − 12x + 40 = 0, con Δ = −16 < 0 y a > 0: la expresión es siempre positiva y nunca vale 0.',
    },
    fuente: 'Cardano, Ars Magna (1545), cap. 37; MacTutor, «Girolamo Cardano».',
    voz: 'Esto pasó de verdad: un Δ negativo dice que no hay cómo.',
  };

  const altura = t => 20 * t - 5 * t * t;
  const juego3 = v => {
    const pts = []; for (let k = 0; k <= 80; k++) { const t = 4 * k / 80; pts.push([t, altura(t)]); }
    return {
      x: { min: 0, max: 4, paso: 0.5, cada: 2, nombre: 't', unidad: 's', decimales: 0, color: 'f' },
      y: { min: 0, max: 20, paso: 5, nombre: 'h', unidad: 'm', decimales: 0 },
      curvas: [{ puntos: pts, color: null }, { puntos: [[0, 15], [4, 15]], color: 'i', discontinua: true, rotulo: 'marca', en: [0.08, 16.6] }],
      puntos: [{ x: v.t, y: altura(v.t), color: 'f', guias: true }],
      alt: `Altura de la pelota contra el tiempo; en t = ${f(v.t)} s está a ${f(altura(v.t))} m, ${altura(v.t) > 15 ? 'sobre' : altura(v.t) < 15 ? 'bajo' : 'justo en'} la marca de 15 m`,
    };
  };
  const cuadraticas = {
    id: 'cuadraticas',
    titulo: 'Inecuación cuadrática',
    pregunta: '¿Dónde es negativa una cuadrática y dónde positiva?',
    temas: ['Inecuaciones cuadráticas'],
    pieza: 'ejes',
    aprendizaje: 'Con a > 0, ax² + bx + c es negativa entre sus raíces y positiva fuera; si Δ < 0, tiene siempre el signo de a.',
    actividad: 'Seguir una pelota en el tiempo y ver cuándo pasa sobre una marca.',
    // Lee: la pelota sobre la marca (un tramo de tiempo) y qué es una raíz; no resuelve x² < 9 (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La pelota sobre la marca', texto: 'Una pelota lanzada hacia arriba sube, se frena y vuelve a bajar. Si en la pared hay una marca, la pelota pasa sobre ella durante un rato: no en un instante, sino en un tramo de tiempo.',
          pieza: 'alg-limites', dibujo: { datos: { objeto: 'pelota', marca: '15 m' }, estado: {} } },
        { titulo: 'Raíces y signo', texto: 'Las raíces de una cuadrática son los números que la hacen 0: ahí su curva corta el eje x. Donde la curva está sobre el eje, la expresión es positiva; donde está debajo, es negativa.' },
        { titulo: 'Qué mirar al jugar', texto: 'La altura de la pelota es una cuadrática del tiempo t. Mueve t y mira de qué lado de la marca está la pelota antes de cruzarla, mientras la cruza y después.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Una pelota se lanza hacia arriba: a los t segundos está a h = 20t − 5t² metros. La marca de la pared está a 15 m.',
      mision: {
        texto: 'Halla el instante en que la pelota vuelve a bajar hasta la marca.',
        logrado: v => v.t === 3,
        bien: 'Listo: a los 3 s baja a 15 m; estuvo sobre la marca desde 1 s.',
      },
      voz: 'Mira cuándo la pelota está sobre la línea punteada.',
      leyenda: [{ s: X('t'), t: 'el tiempo desde que se lanza, en s' }, { s: 'h', t: 'la altura de la pelota, en m' }, { s: '15 m', t: 'la altura de la marca' }],
      controles: [{ id: 't', etiqueta: 't', color: 'c-f', min: 0, max: 4, paso: 0.25, inicio: 0.5, decimales: 2, unidad: 's' }],
      dibujo: v => ({ datos: juego3(v), estado: {} }),
      lectura: v => { const h = altura(v.t); return [`h = ${f(h)} m: `, h > 15 ? 'sobre la marca de 15 m' : h < 15 ? 'bajo la marca de 15 m' : 'justo en la marca de 15 m']; },
      minimo: 3,
      arrastres: [{ id: 'tiempo', etiqueta: 'el instante t', color: 'c-f',
        donde: v => { const g = EJES().geometria(juego3(v)); return { x: g.X(v.t), y: g.Y(altura(v.t)) }; },
        mover: (pt, v) => { const d = juego3(v); return { t: inversa(EJES().geometria(d).X, 0, 4)(pt.x) }; } }],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { sup: [x, '2'] }, ' < 9?'],
      datos: ['x² es x por x'],
      voz: 'Prueba con un número negativo antes de elegir.',
      opciones: [
        { id: 'c', texto: '⟨−3; 3⟩', correcta: true },
        { id: 'una', texto: [x, ' < 3'], error: 'AL19', siFuera: 'Bien que 3 al cuadrado da 9. Pero −4 es menor que 3 y (−4)² = 16, que no es menor que 9.' },
        { id: 'fuera', texto: '⟨−∞; −3⟩ ∪ ⟨3; +∞⟩', error: 'TAL-EXTERIOR', siFuera: 'Bien hallar −3 y 3. Pero con x = 5 queda 25 < 9, que es falso: lejos del 0 el cuadrado crece.' },
        // Errores reales (BA06, Blanco y Garrote 2007): dar valores sueltos, como en una ecuación. Antes «(−∞, 3)», que era
        // el mismo conjunto que «x < 3».
        { id: 'pm', texto: '{−3; 3}', error: 'AL19', siFuera: 'Bien que −3 y 3 dan justo 9. Pero ahí x² vale 9, no menos; y x = 0 cumple: 0 < 9.' },
      ],
      dibujo: { pieza: 'recta', datos: recta(-5, 5, [], 'La desigualdad x² < 9 sobre la recta de x, de −5 a 5, sin marcar', { filas: 1, enunciado: EN(['x', 'f'], '² < 9') }), estado: {} },
      revelar: { datos: ejesCuad(v => v * v - 9, -5, 5, [-3, 3], '<', { sol: [{ a: -3, b: 3 }], rotulo: 'y = x² − 9' }), estado: {} },
      coincide: 'Coincide: x² − 9 queda bajo el eje solo entre −3 y 3.',
      noCoincide: 'Revisemos: con x = −4, (−4)² = 16 no es menor que 9; con x = 0 sí. Cumplen los que están entre −3 y 3.',
    },
    mira: {
      haz: ['Prueba x = 0, entre las raíces', 'Prueba x = −4, fuera de ellas', 'Quédate con lo de adentro'],
      datos: ejesCuad(v => v * v - 9, -5, 5, [-3, 3], '<', { sol: [{ a: -3, b: 3 }], rotulo: 'y = x² − 9', raicesDesde: 1, solDesde: 3 }),
      voz: 'Todo a un lado, y después las raíces.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Se pasa el 9 a la izquierda y se factoriza: las raíces son −3 y 3.', ecuacion: ['x² − 9 < 0  ⇒  (', x, ' + 3)(', x, ' − 3) < 0'] },
        { estado: { corte: 2 }, texto: 'Entre las raíces la parábola está bajo el eje: con x = 0 vale −9.', ecuacion: ['0² − 9 = −9'] },
        { estado: { corte: 2 }, texto: 'Fuera de las raíces está sobre el eje: con x = −4 vale 7. Por eso x < 3 no sirve.', ecuacion: ['(−4)² − 9 = 7'] },
        { estado: { corte: 3 }, texto: 'Pide < 0: lo de adentro, sin las raíces.', ecuacion: ['−3 < ', x, ' < 3'] },
      ],
    },
    regla: {
      texto: 'Se pasa todo a un lado y se buscan las raíces r₁ < r₂. Si a > 0, ax² + bx + c es negativa entre las raíces y positiva fuera de ellas; si a < 0, al revés. El discriminante, Δ = b² − 4ac, dice si hay raíces: si Δ < 0, no hay raíces reales y la expresión tiene siempre el signo de a.',
      ecuacion: ['(', x, ' + 3)(', x, ' − 3) < 0', SEP, '⇔  ', { llave: ['−3 < ', x, ' < 3'], nota: 'entre las raíces', color: 'c-f' }],
      condicion: 'a ≠ 0 y todo está de un lado, comparado con 0. Las raíces entran solo con ≤ o ≥. Con Δ = 0 hay una sola raíz: ahí vale 0, y en los demás puntos tiene el signo de a.',
      voz: 'Entre las raíces, el signo contrario al de a.',
      dibujo: { pieza: 'ejes', datos: ejesCuad(v => v * v - 9, -5, 5, [-3, 3], '<', { sol: [{ a: -3, b: 3 }], rotulo: 'y = x² − 9' }), estado: {} },
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Busca las raíces y mira hacia dónde abre.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: puntos críticos (la caja de cartón) ----------
  // Objeto: la caja que sale de cortar las esquinas de una lámina, V = x(10 − 2x)(8 − 2x) (Lee). Cambia: el número que se
  // prueba en P(x) = (x + 2)(x − 1)(x − 3). · Permanece: los factores y sus ceros. · Progresa: el signo de cada factor y
  // del producto. · Se reserva: el factor al cuadrado, que no cambia el signo (la predicción). · Debe verse: entre dos
  // puntos críticos el signo no cambia.
  // Errores (hipótesis de diseño): TAL-ALTERNA cambia el signo en cada raíz sin mirar el exponente · TAL-CUADRADO-POS cree
  // que el cuadrado vuelve todo positivo · TAL-SIGNO empieza con el signo equivocado · TAL-BORDE · TAL-UN-TRAMO se queda
  // con un solo tramo · TAL-FACTOR-INVERTIDO trata (r − x) como (x − r) · TAL-CERO-PAR cuenta el cero de un factor par
  // en una desigualdad estricta · TAL-UN-FACTOR mira un solo factor · TAL-PIDE suma en vez de contar.
  const P3 = [{ r: -2, m: 1 }, { r: 1, m: 1 }, { r: 3, m: 1 }];
  const P3doble = [{ r: -2, m: 1 }, { r: 1, m: 2 }, { r: 3, m: 1 }];
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '0');
  const tresRaices = r => r.mezclar([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((p, q) => p - q);
  const pasosSignos = (num, sg, rel, bien, txtRegla, extraDatos) => {
    const T = tramos(num, [], sg), C = criticosDe(num, []), t = C[C.length - 1] + 1, vt = valor(num, [], sg, t);
    return [
      { tipo: 'pide', texto: `Piden los x que hacen el producto ${rel} 0.` },
      { tipo: 'datos', texto: ['Los puntos críticos, donde un factor vale 0, son ', PC(C.map(f).join(', ').replace(/, ([^,]+)$/, ' y $1')), `.${extraDatos ? ' ' + extraDatos : ''}`] },
      { tipo: 'regla', texto: txtRegla },
      { tipo: 'cuentas', texto: `A la derecha de ${f(C[C.length - 1])} el producto vale ${f(vt)} con x = ${f(t)}: ${vt > 0 ? 'positivo' : 'negativo'}. De ahí hacia la izquierda: ${T.slice().reverse().map(z => signoTxt(z.mas)).join(', ')}.`,
        dibujo: RS(num, [], sg, null) },
      { tipo: 'cuentas', texto: `Pide ${rel} 0: los tramos con ${rel === '<' || rel === '≤' ? '−' : '+'}${conIgual(rel) ? ', y los puntos críticos, donde vale 0' : '; los puntos críticos no entran'}.`, ecuacion: [SOL(bien)], dibujo: RS(num, [], sg, rel, { solucion: true }) },
    ];
  };
  const REGLA4 = 'Ordeno los puntos críticos. A la derecha del mayor, todo factor (x − r) es positivo. Hacia la izquierda, el signo cambia al cruzar un cero de exponente impar; de exponente par, no.';
  function casoTres(r) {
    const rs = tresRaices(r), num = rs.map(v => ({ r: v, m: 1 })), rel = r.uno(['<', '>', '≤', '≥']);
    const sol = resolver(num, [], 1, rel), bien = conjunto(sol);
    return {
      pregunta: [`Resuelve ${productoTxt(num)} ${rel} 0.`],
      datos: [DD.signos, DD.intervalo],
      dibujoAhora: RS(num, [], 1, null, { sinSignos: true }),
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'signo', texto: S(num, [], 1, OPUESTA[rel]), error: 'TAL-SIGNO', siFuera: `Bien los puntos críticos. Pero con x = ${f(rs[2] + 1)} los tres factores son positivos: a la derecha va +, y ese conjunto cumple lo contrario.` },
        { id: 'borde', texto: S(num, [], 1, ESTRICTA[rel]), error: 'TAL-BORDE', siFuera: `Bien los tramos. Pero los puntos críticos ${conIgual(rel) ? 'entran: ahí el producto vale 0 y hay igual' : 'no entran: ahí vale 0 y la desigualdad es estricta'}.` },
        sol.length > 1 ? { id: 'un-tramo', texto: trozo(sol[sol.length - 1]), error: 'TAL-UN-TRAMO', siFuera: `Bien el tramo de la derecha. Pero el signo vuelve a ser el pedido más a la izquierda: hay otro tramo que también cumple.` } : null,
      ]),
      solucion: { texto: 'A la derecha, +; el signo cambia en cada punto crítico, porque los tres exponentes son 1.', ecuacion: [SOL(bien)] },
      pasos: pasosSignos(num, 1, rel, bien, REGLA4, 'Los tres factores tienen exponente 1.'),
      respuesta: [SOL(bien)],
      dibujo: RS(num, [], 1, null, { sinSignos: true }),
      _v: { tipo: 'tres', num, den: [], sg: 1, rel },
    };
  }
  function casoPar(r) {
    const rs = tresRaices(r), j = r.ent(0, 2), num = rs.map((v, i) => ({ r: v, m: i === j ? 2 : 1 })), rel = r.uno(['<', '>', '≤', '≥']);
    if (rs.join() === '-2,1,3' && j === 1) return null;   // la predicción
    const bien = S(num, [], 1, rel), simple = num.map(k => ({ r: k.r, m: 1 }));
    return {
      pregunta: [`Resuelve ${productoTxt(num)} ${rel} 0.`],
      datos: [DD.signos, DD.par, DD.intervalo],
      dibujoAhora: RS(num, [], 1, null, { sinSignos: true }),
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'alterna', texto: S(simple, [], 1, rel), error: 'TAL-ALTERNA', siFuera: `Bien los puntos críticos. Pero ${factorTxt(num[j])} tiene exponente par: al cruzar ${f(rs[j])} el signo no cambia.` },
        { id: 'signo', texto: S(num, [], 1, OPUESTA[rel]), error: 'TAL-SIGNO', siFuera: 'Bien mirar el exponente. Pero a la derecha de todos los puntos críticos el producto es positivo: ese conjunto cumple lo contrario.' },
        { id: 'borde', texto: S(num, [], 1, ESTRICTA[rel]), error: 'TAL-BORDE', siFuera: `Bien los tramos. Pero los ceros ${conIgual(rel) ? 'entran: ahí el producto vale 0 y hay igual' : 'no entran: la desigualdad es estricta'}.` },
      ]),
      solucion: { texto: `A la derecha, +. En ${f(rs[j])}, de exponente par, el signo no cambia; en los otros dos, sí.`, ecuacion: [SOL(bien)] },
      pasos: pasosSignos(num, 1, rel, bien, REGLA4, `${factorTxt(num[j])} tiene exponente 2, par.`),
      respuesta: [SOL(bien)],
      dibujo: RS(num, [], 1, null, { sinSignos: true }),
      _v: { tipo: 'par', num, den: [], sg: 1, rel },
    };
  }
  function casoInvertido(r) {
    const rs = tresRaices(r), num = rs.map(v => ({ r: v, m: 1 })), rel = r.uno(['<', '>', '≤', '≥']);
    if (rs[1] === 0) return null;   // «(0 − x)» se escribiría −x
    const bien = S(num, [], -1, rel), sol1 = resolver(num, [], -1, rel);
    const txt = `${factorTxt(num[0])}(${f(rs[1])} − x)${factorTxt(num[2])}`;
    return {
      pregunta: [`Resuelve ${txt} ${rel} 0.`],
      datos: [DD.menosUno, DD.signos, DD.negativo, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'ignora', texto: S(num, [], 1, rel), error: 'TAL-FACTOR-INVERTIDO', siFuera: `Bien los puntos críticos. Pero ${f(rs[1])} − x es −(x ${rs[1] < 0 ? '+' : '−'} ${f(Math.abs(rs[1]))}): al sacar el menos, el sentido se invierte.` },
        { id: 'borde', texto: S(num, [], -1, ESTRICTA[rel]), error: 'TAL-BORDE', siFuera: `Bien los tramos. Pero los puntos críticos ${conIgual(rel) ? 'entran' : 'no entran'}: ahí el producto vale 0.` },
        sol1.length > 1 ? { id: 'un-tramo', texto: trozo(sol1[0]), error: 'TAL-UN-TRAMO', siFuera: 'Bien el primer tramo. Pero hay otro más a la derecha donde el producto también tiene el signo pedido.' } : null,
      ]),
      solucion: { texto: `(${f(rs[1])} − x) = −(x ${rs[1] < 0 ? '+' : '−'} ${f(Math.abs(rs[1]))}): se saca el menos y se invierte, queda ${productoTxt(num)} ${VUELTA[rel]} 0.`, ecuacion: [SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden los x que hacen el producto ${rel} 0.` },
        { tipo: 'datos', texto: ['El factor del medio está al revés: ', `${f(rs[1])} − x`, '. Los puntos críticos son ', PC(rs.map(f).join(', ').replace(/, ([^,]+)$/, ' y $1')), '.'] },
        { tipo: 'regla', texto: 'Escribo r − x como −(x − r). Sacar ese menos es multiplicar por −1: el sentido se invierte. Después uso los signos de (x − r).' },
        { tipo: 'cuentas', texto: 'Con el menos afuera, la inecuación queda así:', ecuacion: [`${productoTxt(num)} ${VUELTA[rel]} 0`], dibujo: RS(num, [], 1, null) },
        { tipo: 'cuentas', texto: `Tomo los tramos con ${VUELTA[rel] === '<' || VUELTA[rel] === '≤' ? '−' : '+'} de ese producto${conIgual(rel) ? ', con los puntos críticos' : ''}.`, ecuacion: [SOL(bien)], dibujo: RS(num, [], -1, rel, { solucion: true }) },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'invertido', num, den: [], sg: -1, rel },
    };
  }
  // Nivel examen (San Marcos 2023-I, con otros números): contar enteros con un factor al cuadrado en medio.
  function casoEnteros4(r) {
    const r1 = r.ent(-5, 2), r3 = r1 + r.ent(4, 9), m = r.ent(r1 + 1, r3 - 1), rel = r.uno(['<', '≤']);
    if (r3 > 9 || (r1 === -2 && m === 1 && r3 === 3)) return null;   // −2, 1, 3: la predicción
    const num = [{ r: r1, m: 1 }, { r: m, m: 2 }, { r: r3, m: 1 }], n = rel === '<' ? r3 - r1 - 2 : r3 - r1 + 1;
    const ops = rel === '<' ? [['con-m', r3 - r1 - 1, 'TAL-CERO-PAR', `Bien que entre ${f(r1)} y ${f(r3)} es negativo. Pero en ${f(m)} el producto vale 0, y se pide menor que 0.`],
      ['bordes', r3 - r1, 'TAL-BORDE', `Bien quitar el ${f(m)}. Pero ${f(r1)} y ${f(r3)} hacen 0 el producto: no son menores que 0.`]]
      : [['sin-m', r3 - r1, 'TAL-CERO-PAR', `Bien los bordes. Pero en ${f(m)} el producto vale 0, y con ≤ el 0 cumple.`],
        ['sin-bordes', r3 - r1 - 1, 'TAL-BORDE', `Bien contar el ${f(m)}. Pero ${f(r1)} y ${f(r3)} también hacen 0 el producto, y con ≤ entran.`]];
    return {
      pregunta: [`¿Cuántos números enteros cumplen ${productoTxt(num)} ${rel} 0?`],
      datos: [DD.signos, DD.par, DD.entero],
      opciones: distintas([
        { id: 'c', texto: f(n), correcta: true },
        ...ops.map(([id, v, e, s]) => ({ id, texto: f(v), error: e, siFuera: s })),
        { id: 'alterna', texto: 'Infinitos', error: 'TAL-ALTERNA', siFuera: `Bien los puntos críticos. Pero al cruzar ${f(m)}, de exponente par, el signo no cambia: a la izquierda de ${f(r1)} el producto es positivo.` },
      ]),
      solucion: { texto: `Negativo entre ${f(r1)} y ${f(r3)}, salvo en ${f(m)}, donde vale 0. ${rel === '<' ? `Sin ${f(r1)}, ${f(m)} ni ${f(r3)}` : 'Con los tres puntos críticos'}: ${n} enteros.`, ecuacion: [X(f(n)), ' enteros'] },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántos enteros hacen el producto ${rel} 0.` },
        { tipo: 'datos', texto: ['Los puntos críticos son ', PC(`${f(r1)}, ${f(m)} y ${f(r3)}`), `; el de ${f(m)} tiene exponente 2, par.`] },
        { tipo: 'regla', texto: REGLA4 },
        { tipo: 'cuentas', texto: `Signos de derecha a izquierda: +, −, − (en ${f(m)} no cambia) y +. Es negativo entre ${f(r1)} y ${f(r3)}, salvo en ${f(m)}.`, dibujo: RS(num, [], 1, rel, { solucion: true }) },
        { tipo: 'sentido', texto: rel === '<' ? `Cuento los enteros entre ${f(r1)} y ${f(r3)} sin los bordes, ${r3 - r1 - 1}, y quito el ${f(m)}: quedan ${n}.` : `Con ≤ entran los tres ceros: los enteros de ${f(r1)} a ${f(r3)} son ${n}.` },
      ],
      respuesta: [X(f(n)), ' enteros'],
      _v: { tipo: 'enteros4', num, rel },
    };
  }
  const TIPOS4 = [casoTres, casoPar, casoInvertido, casoEnteros4];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (scratchpad e11/algebra/cuentas-ejemplos.js, una desigualdad escrita a mano por ejemplo). Letras de nivel 3: D, A,
  // E, B, C.
  const CRITICO = 'Un punto crítico es el número que hace 0 a un factor';
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Los puntos críticos',
      enunciado: ['¿Cuáles son los puntos críticos de (x + 4)(x − 1)(x − 6)?'], datos: [CRITICO],
      solucion: [{ texto: 'Cada factor vale 0 en un número: x + 4 en −4, x − 1 en 1 y x − 6 en 6.' }],
      respuesta: [PC('−4, 1 y 6')] },
    { nivel: 1, titulo: 'El signo a la derecha',
      enunciado: ['¿Qué signo tiene (x + 2)(x − 3)(x − 5) cuando x = 10?'], datos: [DD.signos],
      solucion: [{ texto: 'Con x = 10 los tres factores son positivos.', ecuacion: ['12 · 7 · 5 = 420'] }],
      respuesta: ['Positivo: vale ', X('420'), '.'] },
    { nivel: 1, titulo: 'Leer un tramo',
      enunciado: ['En (x − 3)(x + 1), ¿qué signo tiene el producto cuando x está entre −1 y 3?'], datos: [DD.signos],
      solucion: [{ texto: 'Con x = 0, del tramo: x − 3 vale −3, negativo, y x + 1 vale 1, positivo. Menos por más da menos.' }],
      respuesta: ['Negativo.'] },
    { nivel: 1, titulo: 'Un factor al cuadrado',
      enunciado: ['¿Qué signo tiene (x − 2)² cuando x = −1 y cuando x = 5?'], datos: [DD.cuadrado],
      solucion: [{ texto: 'Se reemplaza cada valor: un cuadrado no es negativo.', ecuacion: ['(−1 − 2)² = 9', SEP, '(5 − 2)² = 9'] }],
      respuesta: ['Positivo en los dos: ', X('9'), '.'] },
    { nivel: 1, titulo: 'Tres factores',
      enunciado: ['Resuelve (x + 1)(x − 2)(x − 4) > 0.'], datos: [DD.signos, DD.intervalo],
      figura: RS([{ r: -1, m: 1 }, { r: 2, m: 1 }, { r: 4, m: 1 }], [], 1, null, { sinSignos: true }),
      solucion: [{ texto: 'A la derecha de 4, +; el signo cambia en 4, en 2 y en −1: +, −, + y −. Se toman los tramos con +.' }],
      respuesta: [SOL('⟨−1; 2⟩ ∪ ⟨4; +∞⟩')] },
    { nivel: 2, titulo: 'Con exponente par',
      enunciado: ['Resuelve (x + 3)(x − 1)²(x − 4) < 0.'], datos: [DD.signos, DD.par, DD.intervalo],
      solucion: [{ texto: 'A la derecha de 4, +. En 4 cambia a −; en 1, de exponente par, sigue −; en −3 cambia a +.' },
        { texto: 'Se toman los tramos con −, sin los puntos críticos.' }],
      respuesta: [SOL('⟨−3; 1⟩ ∪ ⟨1; 4⟩')] },
    { nivel: 2, titulo: 'Un factor al revés',
      enunciado: ['Resuelve (x − 1)(4 − x) ≥ 0.'], datos: [DD.menosUno, DD.negativo, DD.signos, DD.intervalo],
      solucion: [{ texto: 'Se escribe 4 − x = −(x − 4) y se saca el menos: el sentido se invierte.', ecuacion: ['(x − 1)(x − 4) ≤ 0'] },
        { texto: 'Negativo entre 1 y 4; con ≤, los bordes entran.' }],
      respuesta: [SOL('[1; 4]')] },
    { nivel: 2, titulo: 'La caja de cartón',
      enunciado: ['De una lámina de 10 cm por 8 cm se cortan cuadrados de lado x en las esquinas. ¿Para qué x son positivos los tres factores de x(10 − 2x)(8 − 2x)?'],
      datos: [DD.sumar, DD.positivo, DD.negativo, DD.comun],
      figura: { pieza: 'alg-limites', datos: { objeto: 'caja', largo: '10 cm', ancho: '8 cm' }, estado: {} },
      solucion: [{ texto: 'Cada factor, positivo; una condición por línea.', ecuacion: [x, ' > 0', SEP, '10 − 2x > 0  ⇒  ', x, ' < 5', SEP, '8 − 2x > 0  ⇒  ', x, ' < 4'] }, { texto: 'Las tres a la vez: x entre 0 y 4.' }],
      respuesta: [SOL('⟨0; 4⟩')] },
    { nivel: 2, titulo: 'Cuatro factores',
      enunciado: ['Resuelve x(x + 2)(x − 1)(x − 3) ≥ 0.'], datos: [DD.signos, DD.intervalo],
      solucion: [{ texto: 'Puntos críticos −2, 0, 1 y 3. De derecha a izquierda: +, −, +, − y +.' }, { texto: 'Con ≥ se toman los tramos con + y los cuatro puntos críticos.' }],
      respuesta: [SOL('⟨−∞; −2] ∪ [0; 1] ∪ [3; +∞⟩')] },
    { nivel: 2, titulo: 'Primero factorizar',
      enunciado: ['Resuelve x³ − 4x > 0.'], datos: ['x³ − 4x = x(x² − 4)', DIF_CUAD, DD.signos, DD.intervalo],
      solucion: [{ texto: 'Se factoriza del todo.', ecuacion: ['x³ − 4x = x(x + 2)(x − 2)'] }, { texto: 'Puntos críticos −2, 0 y 2. De derecha a izquierda: +, −, + y −. Se toman los tramos con +.' }],
      respuesta: [SOL('⟨−2; 0⟩ ∪ ⟨2; +∞⟩')] },
    { nivel: 3, titulo: 'La ganancia del taller',
      enunciado: ['Un taller gana G = x(x − 2)(6 − x) miles de soles si produce x cientos de piezas, con x de 0 a 8. ¿Para qué x la ganancia es positiva?'],
      alternativas: ['⟨0; 2⟩ ∪ ⟨6; 8⟩', '[2; 6]', '⟨0; 6⟩', '⟨2; 6⟩', '⟨2; 8⟩'],
      datos: [DD.menosUno, DD.signos, DD.intervalo],
      solucion: [
        { texto: 'Se escribe 6 − x como −(x − 6) y se saca el menos: G > 0 es lo mismo que esto:', ecuacion: ['x(x − 2)(x − 6) < 0'] },
        { texto: 'Entre 0 y 8, ese producto es + en ⟨0; 2⟩, − en ⟨2; 6⟩ y + en ⟨6; 8⟩. Se toma el tramo con −.' },
        { texto: ['La ', letra('A'), ' trata 6 − x como x − 6. La ', letra('B'), ' mete 2 y 6, donde la ganancia es 0.'] },
        { texto: ['La ', letra('C'), ' mira solo 6 − x > 0. La ', letra('E'), ' mira solo x − 2 > 0.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('⟨2; 6⟩')] },
    { nivel: 3, titulo: 'Contar con un cuadrado',
      enunciado: ['¿Cuántos números enteros cumplen (x + 2)(x − 3)²(x − 6) < 0?'],
      alternativas: ['6', '7', '8', 'Infinitos', '2'],
      datos: [DD.signos, DD.par, DD.entero],
      solucion: [
        { texto: 'De derecha a izquierda: + a la derecha de 6, − hasta 3, sigue − hasta −2 (el 3 es par) y + después.' },
        { texto: 'Cumplen los enteros entre −2 y 6 sin los bordes, menos el 3: −1, 0, 1, 2, 4 y 5.' },
        { texto: ['La ', letra('B'), ' cuenta el 3, donde vale 0. La ', letra('C'), ' mete −2 y 6, pero no el 3.'] },
        { texto: ['La ', letra('D'), ' y la ', letra('E'), ' cambian el signo en el 3: la ', letra('E'), ' cuenta solo 4 y 5.'] },
      ],
      respuesta: [letra('A'), ', ', X('6')] },
    { nivel: 3, titulo: 'Un factor al revés',
      enunciado: ['Resuelve (x + 1)(3 − x)(x − 5) ≥ 0.'],
      alternativas: ['[−1; 3] ∪ [5; +∞⟩', '⟨−∞; −1⟩ ∪ ⟨3; 5⟩', '[3; 5]', '⟨−∞; −1] ∪ [3; 5⟩', '⟨−∞; −1] ∪ [3; 5]'],
      datos: [DD.menosUno, DD.negativo, DD.signos, DD.intervalo],
      solucion: [
        { texto: 'Se saca el menos de 3 − x y se invierte el sentido.', ecuacion: ['(x + 1)(x − 3)(x − 5) ≤ 0'] },
        { texto: 'Ese producto es − en ⟨3; 5⟩ y a la izquierda de −1. Con ≤ entran los puntos críticos.' },
        { texto: ['La ', letra('A'), ' trata 3 − x como x − 3. La ', letra('B'), ' deja fuera los puntos críticos, aunque hay igual.'] },
        { texto: ['La ', letra('C'), ' pierde el tramo de la izquierda. La ', letra('D'), ' deja fuera el 5, donde el producto vale 0.'] },
      ],
      respuesta: [letra('E'), ', ', SOL('⟨−∞; −1] ∪ [3; 5]')] },
    { nivel: 3, titulo: 'Un cubo',
      enunciado: ['Resuelve (x − 2)³(x + 1) < 0.'],
      alternativas: ['⟨−∞; −1⟩ ∪ ⟨2; +∞⟩', '⟨−1; 2⟩', '⟨−∞; −1⟩', '[−1; 2]', '⟨−1; 8⟩'],
      datos: [DD.signos, DD.intervalo],
      solucion: [
        { texto: 'Los puntos críticos son 2, el cero de (x − 2)³, y −1. El factor (x − 2)³ tiene exponente 3, impar: al cruzar 2 el signo cambia, igual que al cruzar −1. De derecha a izquierda: +, − y +.' },
        { texto: 'Se toma el tramo con −, sin los bordes.' },
        { texto: ['La ', letra('A'), ' toma los tramos con +. La ', letra('C'), ' trata el cubo como par. La ', letra('D'), ' mete los bordes.'] },
        { texto: ['La ', letra('E'), ' toma 8 como punto crítico: confunde el cero de (x − 2)³, que es 2, con 2³ = 8.'] },
      ],
      respuesta: [letra('B'), ', ', SOL('⟨−1; 2⟩')] },
    { nivel: 3, titulo: 'Los enteros positivos',
      enunciado: ['¿Cuántos enteros positivos cumplen x(x − 4)(x − 7) < 0?'],
      alternativas: ['4', 'Infinitos', '2', '11', '3'],
      datos: [DD.signos, DD.entero],
      solucion: [
        { texto: 'Puntos críticos 0, 4 y 7. De derecha a izquierda: +, −, + y −.' },
        { texto: 'Los positivos con signo − están entre 4 y 7: 5 y 6.' },
        { texto: ['La ', letra('A'), ' mete el 4 y el 7, donde vale 0. La ', letra('B'), ' empieza con − a la derecha.'] },
        { texto: ['La ', letra('D'), ' suma 5 + 6 en vez de contar. La ', letra('E'), ' toma el tramo de 0 a 4, que es +.'] },
      ],
      respuesta: [letra('C'), ', ', X('2')] },
  ];

  // «En el mundo» de la idea 4. Verificado en la web el 1 dic: el efecto Allee (Warder C. Allee, años 1930) y su modelo
  // más simple con umbral, dN/dt = rN(N/A − 1)(1 − N/K): la población crece entre A y K y se achica bajo A (Courchamp,
  // Clutton-Brock y Grenfell, «Inverse density dependence and the Allee effect», TREE 14, 1999; Wikipedia, «Allee
  // effect»). N(N − A)(K − N) tiene el mismo signo. La pregunta es propia: A = 20, K = 100.
  const MUNDO_4 = {
    hecho: 'Algunas especies desaparecen si quedan muy pocas',
    parrafos: [
      'En muchas especies, una población muy pequeña crece mal, porque cuesta encontrar pareja o defenderse en grupo. Los ecólogos lo llaman efecto Allee, por Warder Allee, que lo estudió en los años 1930, y por eso protegen una especie antes de que queden demasiado pocos animales.',
      ['Un modelo simple da el crecimiento con el signo de un producto de tres factores, con N animales, un umbral A y un tope K:',
        { linea: ['N(N − A)(K − N)'] },
        'Por debajo del umbral A el producto es negativo y la población se achica, aunque no le falte comida.'],
    ],
    pregunta: {
      texto: 'En un modelo con umbral A = 20 y tope K = 100 animales, ¿con cuántos animales crece la población?',
      opciones: [
        { id: 'c', texto: 'Con más de 20 y menos de 100', correcta: true },
        { id: 'sin-tope', texto: 'Con más de 20, sin tope', error: 'TAL-UN-FACTOR', siFuera: 'Bien que sobre 20 el factor N − 20 es positivo. Pero sobre 100 el factor 100 − N es negativo, y el producto también.' },
        { id: 'pocos', texto: 'Con menos de 20', error: 'TAL-SIGNO', siFuera: 'Bien hallar los puntos críticos 0, 20 y 100. Pero con N = 10 queda 10 · (−10) · 90, negativo: con pocos animales la población baja.' },
      ],
      porque: 'N(N − 20)(100 − N) es positivo solo entre 20 y 100, donde los tres factores son positivos.',
    },
    fuente: 'Courchamp, Clutton-Brock y Grenfell (1999), Trends in Ecology & Evolution 14: el efecto Allee.',
    voz: 'Esto pasa de verdad: un signo decide si una especie sobrevive.',
  };

  const PRED4 = EN('P(', ['x', 'f'], ') = (', ['x', 'f'], ' + 2)(', ['x', 'f'], ' − 1)²(', ['x', 'f'], ' − 3)');
  const juego4 = v => {
    const tr = tramos(P3, [], 1).find(T => (T.a === null || v.t > T.a) && (T.b === null || v.t < T.b));
    const d = rectaSignos(P3, [], 1, null, { min: -4, max: 5, extra: [{ tipo: 'punto', x: v.t, color: 'f', fila: 2, rotulo: 'x' }] });
    d.elementos = d.elementos.filter(e => e.fila !== 1 || (tr && e.a === (tr.a === null ? -4 : tr.a) && e.b === (tr.b === null ? 5 : tr.b)));
    d.filas = 2;
    d.alt = `Puntos críticos −2, 1 y 3; con x = ${f(v.t, 1)} el producto es ${sgn(valor(P3, [], 1, v.t)) === '0' ? '0' : sgn(valor(P3, [], 1, v.t)) === '+' ? 'positivo' : 'negativo'}`;
    return d;
  };
  const criticos = {
    id: 'puntos-criticos',
    titulo: 'Puntos críticos',
    pregunta: '¿Cómo se halla el signo de un producto de varios factores?',
    temas: ['Método de los puntos críticos', 'Inecuaciones de grado superior'],
    pieza: 'recta',
    aprendizaje: 'Los ceros de los factores parten la recta en tramos; el signo cambia en un cero de exponente impar, no en uno par.',
    actividad: 'Mover un número de prueba y leer el signo de cada factor.',
    // Lee: la caja de cartón como producto, qué es un punto crítico y la ley de signos; no dice qué hace un exponente par.
    lee: {
      tarjetas: [
        { titulo: 'La caja de cartón', texto: 'De una lámina de 10 cm por 8 cm se cortan cuatro cuadrados de lado x en las esquinas y se doblan los bordes: sale una caja sin tapa. Su volumen es un producto de tres factores:',
          ecuacion: ['V = ', x, '(10 − 2', x, ')(8 − 2', x, ')'],
          pieza: 'alg-limites', dibujo: { datos: { objeto: 'caja', largo: '10 cm', ancho: '8 cm' }, estado: {} } },
        { titulo: 'Puntos críticos', texto: 'Cada factor vale 0 en un número, su punto crítico. En el producto de abajo son −2, 1 y 3. Para el signo de un producto: menos por menos da más, y más por menos da menos.',
          ecuacion: ['(', x, ' + 2)(', x, ' − 1)(', x, ' − 3)'] },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra el número de prueba por la recta. Mira el signo de cada factor y el del producto dentro de un tramo y al cruzar un punto crítico.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'P es el producto (x + 2)(x − 1)(x − 3). Mueve x y mira el signo de cada factor y el de P.',
      mision: {
        texto: 'Lleva x a la derecha de 1, a un tramo donde P sea negativo.',
        logrado: v => v.t > 1 && v.t < 3,
        testigo: [{ t: 2 }],
        bien: 'Listo: entre 1 y 3, solo x − 3 es negativo, y P también.',
      },
      voz: 'Mira si el signo cambia dentro de un mismo tramo.',
      leyenda: [{ s: x, t: 'el número que se prueba' }, { s: 'P', t: 'el producto de los tres factores' }, { s: '+ y −', t: 'el signo de cada factor y de P' }],
      controles: [{ id: 't', etiqueta: 'Prueba con x =', color: 'c-f', min: -4, max: 5, paso: 0.5, inicio: 4, decimales: 1 }],
      dibujo: v => ({ datos: juego4(v), estado: {} }),
      lectura: v => { const t = v.t, p = valor(P3, [], 1, t); return [`x = ${f(t, 1)}: (${sgn(t + 2)})(${sgn(t - 1)})(${sgn(t - 3)}), P ${p > 0 ? 'positivo' : p < 0 ? 'negativo' : 'vale 0'}`]; },
      minimo: 4,
      arrastres: [{ id: 'prueba', etiqueta: 'el número que se prueba', color: 'c-f',
        donde: v => enRecta(juego4(v), v.t, 2), mover: (pt, v) => ({ t: deRecta(juego4(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['Si el factor (', x, ' − 1) se eleva al cuadrado, P(', x, ') = (', x, ' + 2)(', x, ' − 1)²(', x, ' − 3). ¿Qué signos tiene P en ⟨−2; 1⟩ y en ⟨1; 3⟩?'],
      datos: ['(x − 1)² es (x − 1) por (x − 1)'],
      voz: 'Prueba un número de cada tramo antes de elegir.',
      opciones: (() => {
        const T = tramos(P3doble, [], 1), en = (u, w) => (T.find(t => t.a === u && t.b === w).mas ? '+' : '−');
        const bien = `${en(-2, 1)} y ${en(1, 3)}`;
        const ERR = { '+ y −': ['TAL-ALTERNA', 'Bien que en ⟨1; 3⟩ es negativo. Pero al cruzar 1 el factor al cuadrado no cambia de signo: en ⟨−2; 1⟩ sigue negativo.'],
          '− y +': ['TAL-ALTERNA', 'Bien que en ⟨−2; 1⟩ es negativo. Pero en ⟨1; 3⟩, con x = 2, queda 4 · 1 · (−1) = −4: también negativo.'],
          '+ y +': ['TAL-CUADRADO-POS', 'Bien que el cuadrado es positivo. Pero x − 3 es negativo en los dos tramos, y el producto también.'] };
        return [{ id: 'c', texto: bien, correcta: true }, ...['− y −', '+ y −', '− y +', '+ y +'].filter(t => t !== bien).map((t, i) => ({ id: `m${i}`, texto: t, error: ERR[t][0], siFuera: ERR[t][1] }))];
      })(),
      dibujo: RS(P3doble, [], 1, null, { sinSignos: true, enunciado: PRED4 }),
      revelar: RS(P3doble, [], 1, null, { enunciado: PRED4 }),
      coincide: 'Coincide: al cruzar x = 1 el factor al cuadrado no cambia de signo.',
      noCoincide: 'Revisemos: con x = 0 queda 2 · 1 · (−3) = −6, y con x = 2, 4 · 1 · (−1) = −4. Negativo en los dos.',
    },
    mira: {
      haz: ['Prueba a la derecha de 3', 'Cruza el 3 y después el 1', 'Junta los tramos negativos'],
      datos: rectaSignos(P3doble, [], 1, '≤', { solucion: true, signosDesde: 2, solucionDesde: 4 }),
      voz: '¿El signo cambia en cada punto crítico? Miremos el exponente.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Puntos críticos: los ceros de cada factor, −2, 1 y 3. Preguntamos dónde P ≤ 0.', ecuacion: ['(', x, ' + 2)(', x, ' − 1)²(', x, ' − 3) ≤ 0'] },
        { estado: { corte: 2 }, texto: 'A la derecha de 3 los tres factores son positivos: P es positivo.', ecuacion: ['con x = 4: 6 · 9 · 1 = 54'] },
        { estado: { corte: 3 }, texto: 'Al cruzar 3, de exponente 1, el signo cambia. Al cruzar 1, de exponente 2, no cambia: (x − 1)² sigue positivo.', ecuacion: ['⟨1; 3⟩: −', SEP, '⟨−2; 1⟩: −'] },
        { estado: { corte: 4 }, texto: 'Pide ≤ 0: los tramos negativos y los ceros. Se juntan en un solo tramo.', ecuacion: [SOL('[−2; 3]')] },
      ],
    },
    regla: {
      texto: 'Los puntos críticos, los ceros de los factores, parten la recta en tramos donde el signo no cambia. A la derecha del mayor, todo factor (x − r) es positivo. Al cruzar un punto crítico de exponente impar el signo cambia; de exponente par, no.',
      ecuacion: ['(', x, ' + 2)', { llave: ['(', x, ' − 1)²'], nota: 'par: no cambia', color: 'c-i' }, '(', x, ' − 3) ≤ 0  ⇒  ', SOL('[−2; 3]')],
      condicion: 'la expresión está factorizada y comparada con 0, con cada factor escrito como (x − r). Si aparece (r − x), se escribe −(x − r) y se invierte el sentido.',
      voz: 'Exponente par: el signo pasa de largo.',
      dibujo: RS(P3doble, [], 1, '≤', { solucion: true, enunciado: EN(...PRED4, ' ≤ 0') }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'recta', voz: 'Empieza con + a la derecha y mira cada exponente.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: inecuación fraccionaria (el recibo de la imprenta) ----------
  // Objeto: el recibo de la imprenta, preparación más costo por volante (Lee). Cambia: el cero de arriba p y el de abajo q
  // de (x − p)/(x − q). · Permanece: la forma de la fracción. · Progresa: el signo de cada tramo. · Se reserva: el cero de
  // abajo, que nunca entra (la predicción). · Debe verse: los dos ceros parten la recta igual que en un producto.
  // Errores (los TAL-*, hipótesis de diseño): AL21 multiplica por el denominador sin saber su signo (parcial: Tsamir y
  // Almog 2001) · TAL-DENOMINADOR mete
  // el cero de abajo · TAL-SIGNO toma el signo contrario · TAL-BORDE · TAL-COMPARA-CERO resuelve como si comparara con 0 ·
  // TAL-AISLADA pierde la solución suelta donde el numerador vale 0 (hipótesis; San Marcos 2025-I la usa como trampa, en
  // docs/datos/admision-unmsm.csv) · TAL-OLVIDA-FIJO, TAL-SUMA-FIJO y TAL-REDONDEA en el planteo del costo.
  const COCIENTE = 'Un cociente es positivo si arriba y abajo tienen el mismo signo, y negativo si tienen signos distintos';
  const fracDe = (num, den) => ({ frac: [productoTxt(num), productoTxt(den)] });
  const pasosFraccion = (num, den, rel, bien) => {
    const C = criticosDe(num, den), t = C[C.length - 1] + 1, vt = valor(num, den, 1, t);
    return [
      { tipo: 'pide', texto: `Piden los x que hacen la fracción ${rel} 0.` },
      { tipo: 'datos', texto: ['Arriba se anula en ', PC(num.map(k => f(k.r)).join(' y ')), '; abajo, en ', PC(den.map(k => f(k.r)).join(' y ')), ', donde la fracción no existe.'] },
      { tipo: 'regla', texto: 'Los ceros de arriba y de abajo parten la recta en tramos de signo fijo. Los de arriba entran si hay igual; los de abajo, nunca: no se divide entre 0.' },
      { tipo: 'cuentas', texto: `A la derecha de todos, con x = ${f(t)}, la fracción es ${vt > 0 ? 'positiva' : 'negativa'}; el signo cambia en cada cero de exponente impar.`, dibujo: RS(num, den, 1, null, { hueco: true }) },
      { tipo: 'cuentas', texto: `Pide ${rel} 0: los tramos con ${rel === '<' || rel === '≤' ? '−' : '+'}${conIgual(rel) ? ', los ceros de arriba sí y los de abajo no' : '; ningún cero entra'}.`, ecuacion: [SOL(bien)], dibujo: RS(num, den, 1, rel, { solucion: true, hueco: true }) },
    ];
  };
  function fraccionCaso(r, dos) {
    const vals = r.mezclar([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    const num = dos ? [{ r: Math.min(vals[0], vals[1]), m: 1 }, { r: Math.max(vals[0], vals[1]), m: 1 }] : [{ r: vals[0], m: 1 }];
    const den = [{ r: vals[2], m: 1 }], rel = r.uno(['<', '>', '≤', '≥']);
    if (!dos && vals[0] === 1 && vals[2] === -2) return null;   // la predicción
    const bien = S(num, den, 1, rel);
    return {
      pregunta: ['Resuelve ', fracDe(num, den), ` ${rel} 0.`],
      datos: [COCIENTE, DD.denominador, DD.intervalo],
      dibujoAhora: RS(num, den, 1, null, { sinSignos: true }),
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'den', texto: S([...num, ...den], [], 1, rel), error: 'TAL-DENOMINADOR', siFuera: `Bien los tramos. Pero en x = ${f(vals[2])} el denominador vale 0 y la fracción no existe: ese número no puede entrar.` },
        { id: 'multiplica', texto: S(num, [], 1, rel), error: 'AL21', siFuera: `Bien los ceros de arriba. Pero quitar el denominador es multiplicar por algo cuyo signo cambia en ${f(vals[2])}: del otro lado se invierte.` },
        { id: 'signo', texto: S(num, den, 1, OPUESTA[rel]), error: 'TAL-SIGNO', siFuera: 'Bien los puntos críticos. Pero ese conjunto es donde se cumple lo contrario: prueba un número de cada tramo.' },
        { id: 'borde', texto: S(num, den, 1, ESTRICTA[rel]), error: 'TAL-BORDE', siFuera: `Bien los tramos. Pero los ceros de arriba ${conIgual(rel) ? 'entran: ahí la fracción vale 0 y hay igual' : 'no entran: la desigualdad es estricta'}.` },
      ]),
      solucion: { texto: `Puntos críticos ${criticosDe(num, den).map(f).join(', ')}; el ${f(vals[2])} anula el denominador y no entra nunca.`, ecuacion: [SOL(bien)] },
      pasos: pasosFraccion(num, den, rel, bien),
      respuesta: [SOL(bien)],
      dibujo: RS(num, den, 1, null, { sinSignos: true }),
      _v: { tipo: dos ? 'dosArriba' : 'unaLineal', num, den, sg: 1, rel },
    };
  }
  const casoUnaLineal = r => fraccionCaso(r, false), casoDosArriba = r => fraccionCaso(r, true);
  // Nivel examen (UNI, con otros números): comparar con 1; quien multiplica por el denominador llega a ℝ o a ∅.
  function casoRestando(r) {
    const m = r.ent(-5, 5), q = r.ent(-4, 4), K = m + q, rel = r.uno(['<', '>', '≤', '≥']);
    if (K === 0 || m === 0) return null;
    const mayor = rel === '>' || rel === '≥', derecha = (K > 0) === mayor, bien = derecha ? `⟨${f(q)}; +∞⟩` : `⟨−∞; ${f(q)}⟩`;
    const multiplica = REL[rel](m + q) ? 'ℝ' : '∅', dq = lin(1, -q);
    return {
      pregunta: ['Resuelve ', { frac: [lin(1, m), lin(1, -q)] }, ` ${rel} 1.`],
      datos: [DD.sumar, 'a/b − 1 = (a − b)/b', COCIENTE, DD.denominador, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'multiplica', texto: multiplica, error: 'AL21', siFuera: `Bien querer quitar el denominador. Pero ${dq} cambia de signo en ${f(q)}: multiplicar por él no deja el mismo sentido en toda la recta.` },
        { id: 'incluye', texto: derecha ? `[${f(q)}; +∞⟩` : `⟨−∞; ${f(q)}]`, error: 'TAL-DENOMINADOR', siFuera: `Bien el lado. Pero en x = ${f(q)} el denominador vale 0: la fracción no existe ahí.` },
        { id: 'signo', texto: derecha ? `⟨−∞; ${f(q)}⟩` : `⟨${f(q)}; +∞⟩`, error: 'TAL-SIGNO', siFuera: `Bien llegar a ${f(K)}/(${dq}). Pero ${f(K)} es ${K > 0 ? 'positivo' : 'negativo'}: el signo del cociente es ${K > 0 ? 'el' : 'el contrario al'} del denominador.` },
        { id: 'cero', texto: S([{ r: -m, m: 1 }], [{ r: q, m: 1 }], 1, rel), error: 'TAL-COMPARA-CERO', siFuera: 'Bien mirar los ceros de arriba y de abajo. Pero la fracción se compara con 1, no con 0: primero se resta 1.' },
      ]),
      solucion: { texto: `Se resta 1 y se junta en una fracción: queda ${f(K)}/(${dq}), comparada con 0.`, ecuacion: [SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden los x con los que la fracción es ${rel} 1.` },
        { tipo: 'datos', texto: ['El denominador se anula en ', PC(f(q)), ': ahí la fracción no existe.'] },
        { tipo: 'regla', texto: 'No se multiplica por el denominador, porque su signo cambia. Se resta 1 para comparar con 0 y se mira el signo del cociente.' },
        { tipo: 'cuentas', texto: 'Resto 1 y junto en una sola fracción:', ecuacion: [{ frac: [f(K), lin(1, -q)] }, ` ${rel} 0`] },
        { tipo: 'cuentas', texto: `El numerador ${f(K)} es ${K > 0 ? 'positivo' : 'negativo'}: la fracción tiene ${K > 0 ? 'el signo' : 'el signo contrario al'} del denominador, y nunca vale 0.`, ecuacion: [SOL(bien)],
          dibujo: RF(q - 4, q + 4, [{ tipo: 'punto', x: q, color: 'i', abierto: true, fila: 0, rotulo: 'no entra' }, ...solucionEn([derecha ? { a: q, ca: false, b: null } : { a: null, b: q, cb: false }], 1)], `Solución a un lado de ${f(q)}, sin el ${f(q)}`, { filas: 1 }) },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'restando', m, q, rel },
    };
  }
  // Nivel examen (San Marcos 2025-I, con otros números): contar enteros sin perder la solución suelta del numerador.
  function casoEnteros5(r) {
    const b = r.ent(-4, 2), c = b + r.ent(3, 7), a = r() < 0.5 ? b - r.ent(2, 3) : c + r.ent(2, 3);
    const num = [{ r: a, m: 2 }], den = [{ r: b, m: 1 }, { r: c, m: 1 }], n = c - b;
    return {
      pregunta: ['¿Cuántos números enteros cumplen ', fracDe(num, den), ' ≤ 0?'],
      datos: [COCIENTE, DD.cuadrado, DD.denominador, DD.entero],
      opciones: distintas([
        { id: 'c', texto: f(n), correcta: true },
        { id: 'pierde', texto: f(n - 1), error: 'TAL-AISLADA', siFuera: `Bien contar los de entre ${f(b)} y ${f(c)}. Pero en x = ${f(a)} el numerador vale 0, y 0 ≤ 0: ese número también cumple.` },
        { id: 'bordes', texto: f(n + 2), error: 'TAL-DENOMINADOR', siFuera: `Bien contar el ${f(a)}. Pero ${f(b)} y ${f(c)} anulan el denominador: ahí la fracción no existe.` },
        { id: 'ambos', texto: f(n + 1), error: 'TAL-DENOMINADOR', siFuera: `Bien el tramo de ${f(b)} a ${f(c)}. Pero sus bordes anulan el denominador, y falta el ${f(a)}, donde la fracción vale 0.` },
      ]),
      solucion: { texto: `Negativa entre ${f(b)} y ${f(c)}, sin los bordes: ${c - b - 1} enteros. Y vale 0 en ${f(a)}: uno más.`, ecuacion: [X(f(n)), ' enteros'] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos enteros hacen la fracción menor o igual que 0.' },
        { tipo: 'datos', texto: ['Arriba hay un cuadrado, que vale 0 en ', PC(f(a)), ' y es positivo en los demás puntos. Abajo se anula en ', PC(`${f(b)} y ${f(c)}`), '.'] },
        { tipo: 'regla', texto: 'Los ceros de abajo nunca entran. El cero de arriba entra si hay igual, aunque quede suelto, fuera de los tramos.' },
        { tipo: 'cuentas', texto: `Fuera del ${f(a)}, el signo es el del denominador: negativo entre ${f(b)} y ${f(c)}.`, dibujo: RS(num, den, 1, '≤', { solucion: true, hueco: true }) },
        { tipo: 'sentido', texto: `Los enteros entre ${f(b)} y ${f(c)} son ${c - b - 1}; con el ${f(a)}, ${n}.` },
      ],
      respuesta: [X(f(n)), ' enteros'],
      _v: { tipo: 'enteros5', num, den },
    };
  }
  const TIPOS5 = [casoUnaLineal, casoDosArriba, casoRestando, casoEnteros5];

  // Ejemplos de la idea 5. Cuentas rehechas aparte (scratchpad e11/algebra/cuentas-ejemplos.js, una desigualdad escrita a mano por ejemplo). Letras de nivel 3: B, D,
  // A, E, C.
  const f2 = (a, b) => ({ frac: [a, b] });
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Los dos ceros',
      enunciado: ['En ', f2('x − 5', 'x + 1'), ', ¿qué número anula el numerador y cuál anula el denominador?'], datos: [DD.denominador],
      solucion: [{ texto: 'Arriba, x − 5 vale 0 con x = 5. Abajo, x + 1 vale 0 con x = −1: ahí la fracción no existe.' }],
      respuesta: ['Arriba, ', PC('5'), '; abajo, ', PC('−1'), '.'] },
    { nivel: 1, titulo: 'El signo de un cociente',
      enunciado: ['¿Qué signo tiene ', f2('x − 5', 'x + 1'), ' cuando x = 0?'], datos: [COCIENTE],
      solucion: [{ texto: 'Arriba queda −5 y abajo 1: signos distintos.', ecuacion: [f2('0 − 5', '0 + 1'), ' = −5'] }],
      respuesta: ['Negativo: vale ', X('−5'), '.'] },
    { nivel: 1, titulo: 'Entre los dos ceros',
      enunciado: ['Resuelve ', f2('x − 2', 'x − 6'), ' < 0.'], datos: [COCIENTE, DD.denominador, DD.intervalo],
      solucion: [{ texto: 'Entre 2 y 6, arriba es positivo y abajo negativo: el cociente es negativo. Con <, ningún borde entra.' }],
      respuesta: [SOL('⟨2; 6⟩')] },
    { nivel: 1, titulo: 'El borde de abajo',
      enunciado: ['Resuelve ', f2('x + 3', 'x − 1'), ' ≥ 0.'], datos: [COCIENTE, DD.denominador, DD.intervalo],
      solucion: [{ texto: 'Positivo fuera de −3 y 1. El −3 entra, porque ahí vale 0; el 1 no, porque anula el denominador.' }],
      respuesta: [SOL('⟨−∞; −3] ∪ ⟨1; +∞⟩')] },
    { nivel: 1, titulo: 'El costo por volante',
      enunciado: ['Una imprenta cobra S/ 40 por preparar la máquina y S/ 2 por cada volante. Si se imprimen 20, ¿cuánto sale cada volante?'],
      datos: ['Costo por volante = costo total ÷ volantes impresos'],
      figura: { pieza: 'alg-limites', datos: { objeto: 'recibo', lineas: ['Preparación: S/ 40', 'Por volante: S/ 2', 'Volantes: 20'] }, estado: {} },
      solucion: [{ texto: 'El costo total es 40 + 2 · 20 = 80 soles, y se reparte entre 20.', ecuacion: ['80 ÷ 20 = 4'] }],
      respuesta: [X('S/ 4'), ' cada volante.'] },
    { nivel: 2, titulo: 'Dos factores arriba',
      enunciado: ['Resuelve ', f2('(x + 1)(x − 4)', 'x − 2'), ' ≤ 0.'], datos: [COCIENTE, DD.denominador, DD.intervalo],
      solucion: [{ texto: 'Puntos críticos −1, 2 y 4. De derecha a izquierda: +, −, + y −.' },
        { texto: 'Con ≤ se toman los tramos con −; entran −1 y 4, pero no el 2, que anula el denominador.' }],
      respuesta: [SOL('⟨−∞; −1] ∪ ⟨2; 4]')] },
    { nivel: 2, titulo: 'Comparar con 1',
      enunciado: ['Resuelve ', f2('x + 3', 'x − 1'), ' > 1.'], datos: [DD.sumar, 'a/b − 1 = (a − b)/b', COCIENTE, DD.intervalo],
      solucion: [{ texto: 'Se resta 1 a los dos lados y se junta en una fracción.', ecuacion: [f2('x + 3 − x + 1', 'x − 1'), ' = ', f2('4', 'x − 1'), ' > 0'] },
        { texto: 'Con 4 arriba, positivo, la fracción es positiva cuando x − 1 > 0.' }],
      respuesta: [SOL('⟨1; +∞⟩')] },
    { nivel: 2, titulo: 'Un cuadrado arriba',
      enunciado: ['Resuelve ', f2('(x − 3)²', 'x + 2'), ' ≥ 0.'], datos: [DD.cuadrado, COCIENTE, DD.denominador, DD.intervalo],
      solucion: [{ texto: 'Arriba nunca es negativo. Fuera del 3, el signo es el de x + 2: positivo si x > −2.' },
        { texto: 'En x = 3 vale 0 y entra; ya estaba en ese tramo. El −2 no entra.' }],
      respuesta: [SOL('⟨−2; +∞⟩')] },
    { nivel: 2, titulo: 'Simplificar no devuelve el punto',
      enunciado: ['Resuelve ', f2('(x − 1)(x + 2)', 'x − 1'), ' > 0.'], datos: [DD.denominador, DD.intervalo],
      solucion: [{ texto: 'Con x distinto de 1 se puede simplificar:', ecuacion: ['x + 2 > 0  ⇒  ', x, ' > −2'] },
        { texto: 'Pero el 1 sigue fuera: en la fracción de partida anula el denominador.' }],
      respuesta: [SOL('⟨−2; 1⟩ ∪ ⟨1; +∞⟩')] },
    { nivel: 2, titulo: 'Los volantes baratos',
      enunciado: ['Con la misma imprenta, S/ 40 de preparación y S/ 2 por volante, ¿cuántos volantes como mínimo hay que imprimir para que cada uno salga a menos de S/ 3?'],
      datos: ['x: los volantes impresos; x es positivo', 'Costo por volante = costo total ÷ volantes impresos', DD.positivo, DD.entero],
      solucion: [{ texto: 'Se pide (40 + 2x)/x < 3. Como x es positivo, se multiplica por x sin cambiar el sentido.', ecuacion: ['40 + 2x < 3x  ⇒  ', x, ' > 40'] },
        { texto: 'Con 40 cada uno sale justo a S/ 3. El menor entero mayor que 40 es 41.' }],
      respuesta: [X('41 volantes')] },
    { nivel: 3, titulo: 'Dos ceros abajo',
      enunciado: ['Resuelve ', f2('x − 3', '(x + 1)(x − 5)'), ' ≥ 0.'],
      alternativas: ['[−1; 3] ∪ [5; +∞⟩', '⟨−1; 3] ∪ ⟨5; +∞⟩', '[3; +∞⟩', '⟨−∞; −1⟩ ∪ [3; 5⟩', '⟨−1; 3⟩ ∪ ⟨5; +∞⟩'],
      datos: [COCIENTE, DD.denominador, DD.intervalo],
      solucion: [
        { texto: 'Puntos críticos −1, 3 y 5. De derecha a izquierda: +, −, + y −.' },
        { texto: 'Con ≥ se toman los tramos con + y el 3, donde vale 0; −1 y 5 anulan el denominador.' },
        { texto: ['La ', letra('A'), ' mete −1 y 5. La ', letra('C'), ' multiplica por el denominador como si fuera positivo.'] },
        { texto: ['La ', letra('D'), ' toma los tramos con −. La ', letra('E'), ' deja fuera el 3, aunque hay igual.'] },
      ],
      respuesta: [letra('B'), ', ', SOL('⟨−1; 3] ∪ ⟨5; +∞⟩')] },
    { nivel: 3, titulo: 'Menor o igual que 2',
      enunciado: ['Resuelve ', f2('2x + 1', 'x − 1'), ' ≤ 2.'],
      alternativas: ['∅', '⟨−∞; 1]', '⟨1; +∞⟩', '⟨−∞; 1⟩', '[−1/2; 1⟩'],
      datos: [DD.sumar, 'a/b − c = (a − bc)/b', COCIENTE, DD.denominador, DD.intervalo],
      solucion: [
        { texto: 'Se resta 2 y se junta en una fracción.', ecuacion: [f2('2x + 1 − 2x + 2', 'x − 1'), ' = ', f2('3', 'x − 1'), ' ≤ 0'] },
        { texto: 'Con 3 arriba, la fracción es negativa cuando x − 1 < 0, y nunca vale 0.' },
        { texto: ['La ', letra('A'), ' multiplica por x − 1 y llega a 1 ≤ −2. La ', letra('B'), ' mete el 1, que anula el denominador.'] },
        { texto: ['La ', letra('C'), ' toma el otro lado. La ', letra('E'), ' compara con 0 en vez de con 2.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('⟨−∞; 1⟩')] },
    { nivel: 3, titulo: 'El punto suelto',
      enunciado: ['¿Cuántos números enteros cumplen ', f2('(x − 7)²', '(x + 1)(x − 4)'), ' ≤ 0?'],
      alternativas: ['5', '4', '7', '6', 'Infinitos'],
      datos: [COCIENTE, DD.cuadrado, DD.denominador, DD.entero],
      solucion: [
        { texto: 'Fuera del 7, la fracción tiene el signo de (x + 1)(x − 4): negativa entre −1 y 4, sin los bordes. Son 0, 1, 2 y 3.' },
        { texto: 'En x = 7 el numerador vale 0, y 0 ≤ 0 se cumple: el 7 también cuenta.' },
        { texto: ['La ', letra('B'), ' pierde el 7. La ', letra('C'), ' mete −1 y 4, que anulan el denominador. La ', letra('D'), ' los mete y pierde el 7.'] },
        { texto: ['La ', letra('E'), ' toma los tramos con +.'] },
      ],
      respuesta: [letra('A'), ', ', X('5')] },
    { nivel: 3, titulo: 'Los afiches',
      enunciado: ['Una imprenta cobra S/ 60 por preparar la máquina y S/ 3 por cada afiche. ¿Cuántos afiches como mínimo hay que imprimir para que cada uno salga a menos de S/ 5?'],
      alternativas: ['30', '13', '20', '8', '31'],
      datos: ['x: los afiches impresos; x es positivo', 'Costo por afiche = costo total ÷ afiches impresos', DD.positivo, DD.entero],
      solucion: [
        { texto: 'Se pide (60 + 3x)/x < 5. Como x es positivo, se multiplica por x sin cambiar el sentido.', ecuacion: ['60 + 3x < 5x  ⇒  60 < 2x  ⇒  ', x, ' > 30'] },
        { texto: 'Con 30 cada afiche sale justo a S/ 5. El primer entero mayor es 31.' },
        { texto: ['La ', letra('A'), ' toma el borde 30. La ', letra('B'), ' olvida los S/ 3 de cada afiche: 60/x < 5.'] },
        { texto: ['La ', letra('C'), ' divide 60 entre 3. La ', letra('D'), ' suma 3 y 5 en vez de restarlos: 60/8.'] },
      ],
      respuesta: [letra('E'), ', ', X('31 afiches')] },
    { nivel: 3, titulo: 'Un cuadrado menos arriba',
      enunciado: ['Resuelve ', f2('x² − 9', 'x − 1'), ' > 0.'],
      alternativas: ['⟨−∞; −3⟩ ∪ ⟨1; 3⟩', '⟨−∞; −3⟩ ∪ ⟨3; +∞⟩', '⟨−3; 1⟩ ∪ ⟨3; +∞⟩', '[−3; 1⟩ ∪ [3; +∞⟩', '⟨−3; 1] ∪ ⟨3; +∞⟩'],
      datos: [DIF_CUAD, COCIENTE, DD.denominador, DD.intervalo],
      solucion: [
        { texto: 'Se factoriza arriba: (x + 3)(x − 3). Puntos críticos −3, 1 y 3. De derecha a izquierda: +, −, + y −.' },
        { texto: 'Con > se toman los tramos con +, sin ningún punto crítico.' },
        { texto: ['La ', letra('A'), ' toma los tramos con −. La ', letra('B'), ' quita el denominador como si fuera positivo.'] },
        { texto: ['La ', letra('D'), ' mete −3 y 3, pero la desigualdad es estricta. La ', letra('E'), ' mete el 1, que anula el denominador.'] },
      ],
      respuesta: [letra('C'), ', ', SOL('⟨−3; 1⟩ ∪ ⟨3; +∞⟩')] },
  ];

  // «En el mundo» de la idea 5. Verificado en la web el 1 dic: el umbral de inmunidad de grupo 1 − 1/R₀ de los libros de
  // epidemiología (Anderson y May) y el R₀ del sarampión, «entre 12 y 18» según la cifra más citada (Guerra y otros,
  // «The basic reproduction number (R0) of measles: a systematic review», Lancet Infect Dis 2017, que muestra que las
  // estimaciones varían más). 1 − 1/12 ≈ 0,92 y 1 − 1/18 ≈ 0,94. La pregunta es propia: 75 %, (R₀ − 1)/R₀ ≤ 0,75 ⇒ R₀ ≤ 4.
  const MUNDO_5 = {
    hecho: 'Contra el sarampión hay que vacunar a casi todos',
    parrafos: [
      // R₀ con {sub}: en el párrafo, el carácter ₀ se veía como una «o» chica (lector en frío, 1 dic). La cifra de 12 a 18 es
      // la que se suele citar; Guerra y otros (2017) muestran que los estudios dan valores más dispersos.
      ['Una persona con sarampión, en una población sin defensas, contagia en promedio a muchas otras: se suele citar de 12 a 18, aunque los estudios dan cifras más dispersas, y ese número se llama ', { sub: ['R', '0'] }, '. Para que el virus deje de pasar de una persona a otra, la fracción de gente inmune tiene que superar un umbral.'],
      ['El umbral que dan los libros de epidemiología lleva a ', { sub: ['R', '0'] }, ' en el denominador, y por eso ', { sub: ['R', '0'] }, ' no puede valer 0:',
        { linea: ['umbral = 1 − 1/', { sub: ['R', '0'] }, ' = (', { sub: ['R', '0'] }, ' − 1)/', { sub: ['R', '0'] }] },
        'Con ', { sub: ['R', '0'] }, ' = 12 da unos 92 %, y con ', { sub: ['R', '0'] }, ' = 18, unos 94 %. Por eso la OMS pide que el 95 % de la población reciba las dos dosis de la vacuna.'],
    ],
    pregunta: {
      texto: 'Para una enfermedad, basta que el 75 % sea inmune si el umbral (R₀ − 1)/R₀ es menor o igual que 0,75. ¿Para qué valores de R₀, que no puede ser negativo, pasa eso?',
      opciones: [
        { id: 'c', texto: 'Con R₀ de 4 o menos, sin llegar a 0', correcta: true },
        { id: 'mayor', texto: 'Con R₀ mayor que 4', error: 'TAL-SIGNO', siFuera: 'Bien hallar el 4. Pero con R₀ = 8 el umbral es 7/8 = 0,875, más que 0,75: con más contagios hace falta más gente inmune.' },
        { id: 'cero', texto: 'Con R₀ de 0 a 4, el 0 incluido', error: 'TAL-DENOMINADOR', siFuera: 'Bien hallar el 4. Pero con R₀ = 0 la fracción no existe: el denominador no puede valer 0.' },
      ],
      porque: '(R₀ − 1)/R₀ ≤ 0,75 da (0,25R₀ − 1)/R₀ ≤ 0. Con R₀ positivo, el numerador debe ser 0 o negativo: R₀ ≤ 4, sin el 0.',
    },
    fuente: 'OMS, nota «Sarampión» (95 % con dos dosis); Guerra y otros (2017), Lancet Infect Dis 17 (R₀); Anderson y May (1991), umbral 1 − 1/R₀.',
    voz: 'Esto pasa de verdad: el denominador decide cuánto vacunar.',
  };

  const juego5 = v => (v.p === v.q
    ? recta(-5, 5, [{ tipo: 'distancia', a: -5, b: 5, color: null, rotulo: '+', fila: 1 }, { tipo: 'punto', x: v.p, color: 'i', abierto: true, rotulo: 'p = q', fila: 0 }], 'Los dos ceros coinciden: la fracción vale 1, salvo en ese número, donde no existe', { filas: 1 })
    : rectaSignos([{ r: v.p, m: 1 }], [{ r: v.q, m: 1 }], 1, null, { min: -5, max: 5, rotulos: { [v.p]: 'p', [v.q]: 'q' } }));
  const PRED5 = [[{ r: 1, m: 1 }], [{ r: -2, m: 1 }]];
  const ENP5 = EN('(', ['x', 'f'], ' − 1)/(', ['x', 'f'], ' + 2) ≥ 0');
  const fraccionarias = {
    id: 'fraccionarias',
    titulo: 'Inecuación fraccionaria',
    pregunta: '¿Qué pasa con el número que anula el denominador?',
    temas: ['Inecuaciones fraccionarias'],
    pieza: 'recta',
    aprendizaje: 'Los ceros de arriba y de abajo parten la recta; los de arriba entran con ≤ o ≥; los de abajo, nunca.',
    actividad: 'Mover los ceros de una fracción y ver el signo de cada tramo.',
    // Lee: el costo por volante como cociente, numerador, denominador y la ley de signos; no dice si el cero de abajo entra.
    lee: {
      tarjetas: [
        { titulo: 'El costo por volante', texto: 'Una imprenta cobra S/ 40 por preparar la máquina y S/ 2 por cada volante. El costo de cada volante es el total dividido entre los volantes: mientras más se imprimen, más barato sale cada uno.',
          pieza: 'alg-limites', dibujo: { datos: { objeto: 'recibo', lineas: ['Preparación: S/ 40', 'Por volante: S/ 2', 'Volantes: x'] }, estado: {} } },
        { titulo: 'Arriba y abajo', texto: 'En una fracción, lo de arriba es el numerador y lo de abajo, el denominador. El cociente sigue la ley de signos: mismo signo arriba y abajo da positivo; signos distintos, negativo.',
          ecuacion: [f2('−6', '−3'), ' = 2', SEP, f2('6', '−3'), ' = −2'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, p es el cero de arriba y q, el de abajo. Muévelos y mira el signo de cada tramo y qué pasa cuando los dos ceros cambian de orden.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'La fracción es (x − p)/(x − q). Mueve p, el cero de arriba, y q, el de abajo, y mira el signo de cada tramo.',
      mision: {
        texto: 'Haz que la fracción sea negativa justo entre −2 y 3.',
        logrado: v => v.p !== v.q && Math.min(v.p, v.q) === -2 && Math.max(v.p, v.q) === 3,
        bien: 'Listo: entre los dos ceros, arriba y abajo tienen signos distintos y el cociente es negativo.',
      },
      voz: 'Cambia el orden de p y q y compara los signos.',
      leyenda: [{ s: PC('p'), t: 'el cero de arriba (círculo lleno)' }, { s: PC('q'), t: 'el cero de abajo (círculo hueco)' }, { s: '+ y −', t: 'el signo de la fracción en cada tramo' }],
      controles: [
        { id: 'p', etiqueta: 'p', color: 'c-i', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 'q', etiqueta: 'q', color: 'c-i', min: -3, max: 3, paso: 1, inicio: -1, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego5(v), estado: {} }),
      lectura: v => {
        if (v.p === v.q) return ['p = q: arriba y abajo iguales, la fracción vale 1, salvo en x = ', PC(f(v.p)), ', donde no existe'];
        const lo = Math.min(v.p, v.q), hi = Math.max(v.p, v.q);
        return [`+ antes de ${f(lo)}, − entre ${f(lo)} y ${f(hi)}, + después`];
      },
      minimo: 4,
      arrastres: [
        { id: 'cero-p', etiqueta: 'el cero p del numerador', color: 'c-i', donde: v => bajoRecta(juego5(v), v.p), mover: (pt, v) => ({ p: deRecta(juego5(v), pt.x) }) },
        { id: 'cero-q', etiqueta: 'el cero q del denominador', color: 'c-i', donde: v => bajoRecta(juego5(v), v.q), mover: (pt, v) => ({ q: deRecta(juego5(v), pt.x) }) },
      ],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { frac: [['(', x, ' − 1)'], ['(', x, ' + 2)']] }, ' ≥ 0?'],
      datos: ['Mismo signo arriba y abajo: cociente positivo', 'Signos distintos arriba y abajo: cociente negativo'],
      voz: 'Mira qué pasa en cada uno de los dos ceros.',
      opciones: [
        { id: 'c', texto: '⟨−∞; −2⟩ ∪ [1; +∞⟩', correcta: true },
        { id: 'den', texto: '⟨−∞; −2] ∪ [1; +∞⟩', error: 'TAL-DENOMINADOR', siFuera: 'Bien los tramos con +. Pero con x = −2 el denominador vale 0, y entre 0 no se divide: −2 no puede entrar.' },
        { id: 'multiplica', texto: '[1; +∞⟩', error: 'AL21', siFuera: 'Bien que con x = 1 vale 0 y entra. Pero con x = −3 queda (−4)/(−1) = 4 ≥ 0: los menores que −2 también cumplen.' },
        { id: 'dentro', texto: '⟨−2; 1]', error: 'TAL-SIGNO', siFuera: 'Bien hallar −2 y 1. Pero entre ellos la fracción es negativa: con x = 0 vale −1/2.' },
      ],
      dibujo: RS(PRED5[0], PRED5[1], 1, null, { sinSignos: true, sinPuntos: true, enunciado: ENP5 }),
      revelar: RS(PRED5[0], PRED5[1], 1, '≥', { solucion: true, hueco: true, enunciado: ENP5 }),
      coincide: 'Coincide: −2 parte la recta, pero no entra; 1 sí, porque ahí la fracción vale 0.',
      noCoincide: 'Revisemos: con x = −2 el denominador vale 0 y la fracción no existe; con x = 1 vale 0 y cumple ≥ 0.',
    },
    mira: {
      haz: ['Prueba un número por tramo', 'Mira qué pasa en x = 1', 'Mira qué pasa en x = −2'],
      datos: rectaSignos(PRED5[0], PRED5[1], 1, '≥', { solucion: true, hueco: true, signosDesde: 2, solucionDesde: 4 }),
      voz: 'Dos ceros, pero no valen lo mismo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Puntos críticos: 1 anula el numerador; −2, el denominador.', ecuacion: [x, ' − 1 = 0', SEP, x, ' + 2 = 0'] },
        { estado: { corte: 2 }, texto: 'Un número de prueba en cada tramo da su signo: +, − y +.', ecuacion: [f2('−3 − 1', '−3 + 2'), ' = 4', SEP, f2('0 − 1', '0 + 2'), ' = −1/2'] },
        { estado: { corte: 3 }, texto: 'En x = 1 la fracción vale 0: con ≥, el 1 entra.', ecuacion: [f2('1 − 1', '1 + 2'), ' = 0'] },
        { estado: { corte: 4 }, texto: 'En x = −2 el denominador vale 0 y la fracción no existe: el −2 nunca entra.', ecuacion: [SOL('⟨−∞; −2⟩ ∪ [1; +∞⟩')] },
      ],
    },
    regla: {
      texto: 'En una fracción comparada con 0, los ceros del numerador y del denominador son los puntos críticos y parten la recta en tramos de signo fijo. Los del numerador entran si hay ≤ o ≥; los del denominador son valores excluidos: nunca entran, porque ahí la fracción no existe.',
      ecuacion: [{ frac: [['(', x, ' − 1)'], ['(', x, ' + 2)']] }, ' ≥ 0', SEP, '⇒  ', SOL('⟨−∞; −2⟩ ∪ [1; +∞⟩'), SEP, { llave: [x, ' ≠ −2'], nota: 'abajo nunca vale 0', color: 'c-i' }],
      condicion: 'no se multiplica por el denominador sin saber su signo. Si se simplifica un factor de arriba y de abajo, su cero sigue fuera.',
      voz: 'Ese valor queda fuera. Revisa siempre el denominador.',
      dibujo: RS(PRED5[0], PRED5[1], 1, '≥', { solucion: true, hueco: true, enunciado: ENP5 }),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'recta', voz: 'Antes de todo, mira qué número anula el denominador.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la incógnita; en los juegos, el número que se prueba',
    a: 'el coeficiente de x² en ax² + bx + c (en ax + b, el número que multiplica a x)',
    b: 'el coeficiente de x en ax² + bx + c (en ax + b, el número suelto)',
    c: 'el término independiente de ax² + bx + c',
    r: 'una raíz o punto crítico, como en (x − r); r₁ y r₂ son las dos raíces de una cuadrática, con r₁ < r₂',
    'Δ': 'el discriminante, b² − 4ac',
    k: 'un número por hallar en un enunciado',
    t: 'en la idea 3, el tiempo en s',
    h: 'en la idea 3, la altura de la pelota en m; en «En el mundo» de la idea 1, la altura en km',
    p: 'en la idea 5, el número que anula el numerador', q: 'en la idea 5, el número que anula el denominador',
    m: 'un número de una identidad, como en (x + m)(x + n)', n: 'un número de una identidad, como en (x + m)(x + n)',
    A: 'en la idea 2, la condición 2x − 1 > 5 del juego', B: 'en la idea 2, la condición x + 2 ≤ 9 del juego',
    P: 'en la idea 4, el producto de los factores, P(x)',
    d: 'en «En el mundo» de la idea 2, la distancia al Sol en unidades astronómicas',
  };
  const HISTORIA = {
    texto: 'Los signos «menor que» y «mayor que» aparecen impresos en la Praxis de 1631, publicada después de la muerte de Thomas Harriot; los historiadores distinguen esa edición de sus manuscritos. La notación corta permitió escribir comparaciones dentro del álgebra. Aquí se trata de algo más que leer signos: transformar una condición sin perder ni agregar valores, y saber cuándo se invierte el orden.',
    pregunta: '¿Qué operación podría dar vuelta una desigualdad?',
    fuente: { titulo: 'O’Connor y Robertson, Thomas Harriot — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Harriot/' },
  };
  const GLOSARIO = [
    // Idea 1: inecuación, conjunto solución y sentido. Ninguno dice qué pasa al dividir −2x > 8 (la predicción) ni da el
    // borde 4 de la misión.
    { termino: 'inecuación', formas: ['inecuación', 'inecuaciones'], def: 'Desigualdad con una letra desconocida: se buscan todos los valores de la letra que la hacen verdadera.',
      simple: 'Una comparación con < o > que cumplen muchos números.', ver: ['conjunto solución', 'sentido'],
      ejemplos: ['x + 2 > 5 la cumplen todos los mayores que 3.', '3x ≤ 12 la cumplen el 4 y los menores.', 'x + 2 = 5 no lo es: tiene un signo igual.'] },
    { termino: 'conjunto solución', formas: ['conjunto solución', 'conjuntos solución'], def: 'Todos los números que cumplen una inecuación, juntos; suele escribirse como intervalo.',
      simple: 'Todos los números que pasan la prueba, juntos.', ver: ['inecuación'],
      ejemplos: ['El de x + 1 < 3 es ⟨−∞; 2⟩.', 'Puede no tener ningún número: ∅.', 'Puede tenerlos todos: ℝ.'] },
    { termino: 'sentido', def: 'Hacia dónde apunta una desigualdad: < o ≤ hacia la izquierda, > o ≥ hacia la derecha.',
      simple: 'Para qué lado abre el signo de una desigualdad.', ver: ['inecuación'],
      ejemplos: ['En 3 < 5, el sentido es «menor que».', 'Sumar 2 a los dos lados lo conserva.', 'Dividir entre 2 también lo conserva.'] },
    // Idea 2: sistema de inecuaciones, por lo menos y a lo más. Ninguno cuenta los enteros de la predicción.
    { termino: 'sistema de inecuaciones', formas: ['sistema de inecuaciones', 'sistemas de inecuaciones'], def: 'Varias inecuaciones que deben cumplirse a la vez; su solución es la parte común de todas.',
      simple: 'Varias condiciones que hay que pasar juntas.', ver: ['inecuación'],
      ejemplos: ['x > 0 y x < 10 a la vez.', 'Medir 120 cm o más y 190 cm o menos.', 'x > 5 y x < 1 no tiene solución.'] },
    { termino: 'por lo menos', def: 'Ese número o uno mayor: se escribe con ≥.',
      simple: 'Como mínimo ese número; más también vale.', ver: ['a lo más'],
      ejemplos: ['«Por lo menos 18 años» es edad ≥ 18.', 'Con 18 cumple; con 20 también.', 'Con 17 no cumple.'] },
    { termino: 'a lo más', def: 'Ese número o uno menor: se escribe con ≤.',
      simple: 'Como máximo ese número; menos también vale.', ver: ['por lo menos'],
      ejemplos: ['«A lo más 8 personas» es personas ≤ 8.', 'Con 8 cumple; con 5 también.', 'Con 9 no cumple.'] },
    // Idea 3: tramo e inecuación cuadrática. Ninguno resuelve x² < 9 (la predicción) ni da el instante 3 s de la misión.
    { termino: 'tramo', formas: ['tramo', 'tramos'], def: 'Pedazo de la recta entre dos números seguidos que importan; puede no tener fin a un lado.',
      simple: 'Un pedazo de la recta entre dos marcas.', ver: ['punto crítico'],
      ejemplos: ['Entre 2 y 5 hay un tramo.', 'A la derecha de 5 hay otro, sin fin.', 'Dos marcas parten la recta en tres pedazos.'] },
    { termino: 'inecuación cuadrática', formas: ['inecuación cuadrática', 'inecuaciones cuadráticas'], def: 'Desigualdad con x², como ax² + bx + c > 0 con a ≠ 0.',
      simple: 'Una comparación donde x aparece al cuadrado.', ver: ['inecuación', 'tramo'],
      ejemplos: ['x² − 5x + 6 > 0 lo es.', 'x(x − 2) ≤ 0 también: al multiplicar sale x².', '3x + 1 > 0 no: no tiene x².'] },
    // Idea 4: punto crítico y factor. Ninguno dice qué hace un exponente par (la predicción).
    { termino: 'punto crítico', formas: ['punto crítico', 'puntos críticos'], def: 'Número que hace 0 un factor del numerador o del denominador; ahí el signo puede cambiar.',
      simple: 'Un número donde algún paréntesis vale cero.', ver: ['tramo', 'factor'],
      ejemplos: ['En (x − 5)(x + 1), son 5 y −1.', 'En x(x − 3), son 0 y 3.', 'En (x + 4)/(x − 2), son −4 y 2.'] },
    { termino: 'factor', formas: ['factor', 'factores'], def: 'Cada expresión que se multiplica en un producto.',
      simple: 'Cada pieza de una multiplicación.', ver: ['punto crítico'],
      ejemplos: ['En (x − 1)(x + 2), son x − 1 y x + 2.', 'En 3x, son 3 y x.', 'En x(x − 4)(x + 5) hay tres.'] },
    // Idea 5: numerador, cociente y valor excluido. Ninguno dice si el −2 de (x − 1)/(x + 2) ≥ 0 entra (la predicción).
    { termino: 'numerador', def: 'Lo que va arriba de la raya en una fracción.', simple: 'La parte de arriba de una fracción.', ver: ['cociente'],
      ejemplos: ['En (x − 2)/(x + 1), es x − 2.', 'En 3/4, es 3.', 'Si vale 0 y lo de abajo no, la fracción vale 0.'] },
    { termino: 'cociente', formas: ['cociente', 'cocientes'], def: 'El resultado de dividir, o la división escrita como fracción.',
      simple: 'Lo que sale de repartir un número entre otro.', ver: ['numerador'],
      ejemplos: ['El de 12 entre 4 es 3.', '(x + 5)/(x − 1) es un cociente.', 'El costo por persona es un cociente.'] },
    { termino: 'valor excluido', formas: ['valor excluido', 'valores excluidos'], def: 'Número que la letra no puede tomar porque ahí la expresión no existe.',
      simple: 'Un número prohibido para la letra.', ver: ['cociente'],
      ejemplos: ['En 5/x, el 0.', 'En (x + 1)/(x − 3), el 3.', 'En 1/(x − 2)(x + 6), el 2 y el −6.'] },
  ];

  // ---------- Laboratorio (mesas sin misión) ----------
  // Mesa 1 (idea 4): tres raíces arrastrables, el exponente del factor del medio y el sentido.
  const tresF = v => [{ r: v.r1, m: 1 }, { r: v.r2, m: +v.m }, { r: v.r3, m: 1 }];
  const rectaTres = v => rectaSignos(tresF(v), [], 1, v.rel, { solucion: true, min: -6, max: 6 });
  const raizRecta = (k, n) => ({ id: `raiz-${n}`, etiqueta: `raíz ${n}`, color: 'c-i',
    donde: v => enRecta(rectaTres(v), v[k], 0), mover: (pt, v) => ({ [k]: deRecta(rectaTres(v), pt.x) }) });
  const REL4 = ['<', '≤', '>', '≥'].map(rr => ({ valor: rr, texto: `${rr} 0` }));
  // Mesa 2 (idea 3): la parábola que abre hacia arriba o hacia abajo.
  const sgL = v => (v.abre === 'abajo' ? -1 : 1);
  const solLibre = v => resolver([{ r: v.r1, m: 1 }, { r: v.r2, m: 1 }], [], sgL(v), v.rel);
  const ejesLibre = v => ejesCuad(z => sgL(v) * (z - v.r1) * (z - v.r2), -6, 6, [...new Set([v.r1, v.r2])], v.rel, { sol: solLibre(v) });
  const LAB = [
    {
      id: 'tres-factores', titulo: 'Tres factores y un exponente', pieza: 'recta',
      consigna: 'P(x) = (x − r₁)(x − r₂)ᵐ(x − r₃). Arrastra las tres raíces, elige el exponente m y el sentido. Junta dos raíces.',
      controles: [
        { id: 'r1', etiqueta: 'r₁', color: 'c-i', min: -5, max: 5, paso: 1, inicio: -2, decimales: 0 },
        { id: 'r2', etiqueta: 'r₂', color: 'c-i', min: -5, max: 5, paso: 1, inicio: 1, decimales: 0 },
        { id: 'r3', etiqueta: 'r₃', color: 'c-i', min: -5, max: 5, paso: 1, inicio: 3, decimales: 0 },
        { id: 'm', etiqueta: 'Exponente m', opciones: [{ valor: 1, texto: '1' }, { valor: 2, texto: '2' }, { valor: 3, texto: '3' }] },
        { id: 'rel', etiqueta: 'Sentido', opciones: REL4 },
      ],
      dibujo: v => ({ datos: rectaTres(v), estado: {} }),
      lectura: v => [`P ${v.rel} 0: `, SOL(S(tresF(v), [], 1, v.rel))],
      arrastres: [raizRecta('r1', 1), raizRecta('r2', 2), raizRecta('r3', 3)],
      invitaciones: [
        { texto: 'Haz que el signo no cambie al cruzar r₂, con las tres raíces separadas.',
          logrado: v => v.r1 !== v.r2 && v.r3 !== v.r2 && Math.sign(valor(tresF(v), [], 1, v.r2 - 0.5)) === Math.sign(valor(tresF(v), [], 1, v.r2 + 0.5)),
          bien: 'Exponente par: P toca el cero en r₂ sin cambiar de signo.' },
        { texto: 'Logra que P < 0 sea un solo intervalo, sin infinitos.',
          logrado: v => { const s = resolver(tresF(v), [], 1, v.rel); return v.rel === '<' && s.length === 1 && s[0].a !== null && s[0].b !== null; },
          bien: 'Grado par: P es positivo en los dos extremos y lo negativo queda encerrado.' },
        { texto: 'Consigue que P ≥ 0 tenga un punto suelto.',
          logrado: v => v.rel === '≥' && resolver(tresF(v), [], 1, v.rel).some(I => I.a !== null && I.a === I.b),
          bien: 'Ahí P vale cero, pero a cada lado es negativo.' },
      ],
    },
    {
      id: 'parabola-libre', titulo: 'La parábola que abre', pieza: 'ejes',
      consigna: 'Arrastra las dos raíces, elige hacia dónde abre la parábola y el sentido. En violeta, sobre el eje, los x que cumplen.',
      controles: [
        { id: 'r1', etiqueta: 'r₁', color: 'c-i', min: -4, max: 4, paso: 1, inicio: -1, decimales: 0 },
        { id: 'r2', etiqueta: 'r₂', color: 'c-i', min: -4, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'abre', etiqueta: 'Abre hacia', opciones: [{ valor: 'arriba', texto: 'arriba (a > 0)' }, { valor: 'abajo', texto: 'abajo (a < 0)' }] },
        { id: 'rel', etiqueta: 'Sentido', opciones: REL4 },
      ],
      dibujo: v => ({ datos: ejesLibre(v), estado: {} }),
      lectura: v => [`${productoTxt([{ r: v.r1, m: 1 }, { r: v.r2, m: 1 }], sgL(v))} ${v.rel} 0: `, SOL(conjunto(solLibre(v)))],
      arrastres: ['r1', 'r2'].map((k, i) => ({ id: `raiz-${i + 1}`, etiqueta: `raíz r${i + 1}`, color: 'c-i',
        donde: v => { const g = EJES().geometria(ejesLibre(v)); return { x: g.X(v[k]), y: g.Y(0) }; },
        mover: (pt, v) => ({ [k]: inversa(EJES().geometria(ejesLibre(v)).X, -6, 6)(pt.x) }) })),
      invitaciones: [
        { texto: 'Con la parábola hacia abajo, logra que la solución sea [−3; 1].',
          logrado: v => { const s = solLibre(v); return v.abre === 'abajo' && s.length === 1 && s[0].a === -3 && s[0].b === 1 && s[0].ca && s[0].cb; },
          bien: 'Hacia abajo es positiva entre las raíces; con ≥ entran los bordes.' },
        { texto: 'Haz que la solución sea todos los reales menos un punto.',
          logrado: v => { const s = solLibre(v); return s.length === 2 && s[0].a === null && s[1].b === null && s[0].b === s[1].a; },
          bien: 'Raíz doble: la parábola toca el eje sin cruzarlo.' },
        { texto: 'Consigue que ningún x cumpla la inecuación.',
          logrado: v => solLibre(v).length === 0,
          bien: 'Si solo toca el eje, nunca queda del otro lado: conjunto vacío.' },
      ],
    },
    {
      id: 'cociente', titulo: 'El hueco del denominador', pieza: 'recta',
      consigna: fraccionarias.juega.consigna, controles: fraccionarias.juega.controles, dibujo: fraccionarias.juega.dibujo,
      lectura: fraccionarias.juega.lectura, arrastres: fraccionarias.juega.arrastres,
      invitaciones: [
        { texto: 'Haz que x = 0 caiga en un tramo positivo.',
          logrado: v => v.p !== 0 && v.q !== 0 && v.p !== v.q && valor([{ r: v.p, m: 1 }], [{ r: v.q, m: 1 }], 1, 0) > 0,
          bien: 'El 0 quedó fuera de los dos ceros: arriba y abajo tienen el mismo signo.' },
        { texto: 'Deja un tramo negativo de largo 5.',
          logrado: v => v.p !== v.q && Math.abs(v.p - v.q) === 5,
          bien: 'Lo negativo está entre los dos puntos críticos, sean cuales sean.' },
        { texto: 'Guarda dos casos con p y q intercambiados.',
          logrado: (v, guardados) => v.p !== v.q && guardados.some(g => g.p === v.q && g.q === v.p) && guardados.some(g => g.p === v.p && g.q === v.q),
          bien: 'Mismos tramos y mismos signos; lo que cambia es cuál de los dos ceros nunca entra.' },
      ],
    },
  ];
  const IDEAS = [lineales, sistemas, cuadraticas, criticos, fraccionarias];
  const LAB_IDEAS = { 'tres-factores': ['puntos-criticos'], 'parabola-libre': ['cuadraticas'], cociente: ['fraccionarias'] };
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (etapa-delegada,
  // reglas 8 y 15; regla resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · k: el
  // resto entre 4 no cambia). La prueba propia lo comprueba en 400 semillas.
  const normal = t => plano(t).replace(/\s+/g, ' ').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar.bind(idea.ahoraTu), baseR = idea.resuelve.generar.bind(idea.resuelve);
    idea.ahoraTu.generar = s => { for (let k = 0; k < 60; k++) { const c = baseA(s + 1260 * k); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let k = 0; k < 60; k++) { const c = baseR(s + 1260 * k); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  return {
    unidad: 'algebra.inecuaciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-limites.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/contenido/escenas/algebra/inecuaciones.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
  };
});
