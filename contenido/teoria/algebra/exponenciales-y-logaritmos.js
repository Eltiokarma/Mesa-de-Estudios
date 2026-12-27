/*
 * Teoría de «Exponenciales y logaritmos» (algebra.exponenciales-y-logaritmos), rama «Funciones» de Álgebra. Va después de
 * «Tipos de funciones y función inversa».
 *
 * Tanda B2 del método delegado (23 dic 2026; docs/tanda-b2/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis ideas
 * con los mismos id de antes y las mismas seis Predice (pregunta, correcta e ids de opción): el avance guardado no cambia.
 * Se conservan las cuatro mesas del laboratorio con sus casos guardados (Mesa 7: «¿Cuántos pasos hicieron falta?»,
 * nucleo/exponencial3d.js).
 *
 * Errores: AL10, AL31, AL32 y AL33 de docs/investigacion/algebra-funciones-ideas-erroneas.md; EL1, EL5, EL6, EL9, EL14 y
 * EL25 de plantillas/exponenciales-logaritmos/; los TAL-* son hipótesis de diseño. Auditoría conceptual del 1 dic
 * (docs/investigacion/encargo-4/A-algebra.md): A-ALG-010 (contar factores vale solo con exponente entero positivo) y
 * A-ALG-011 (el factor de cada parte es 1 + r/n; el 100 % es r = 1).
 *
 * Colores (un color fijo por magnitud; lo comprueba la prueba propia): el exponente, y la entrada x, naranja (c-o); el
 * número que sale, y la salida y, turquesa (c-i); la base, violeta (c-f). Las letras x e y conservan el color de sus ejes
 * en todo el curso, también en y = log_b x. Ni carmín ni verde.
 * Intervalos con la notación del curso: [a; b] cerrado, ⟨a; b⟩ abierto.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/exponencial3d.js') : root.Exponencial3D));
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, expo3d) {
  'use strict';
  // Los números de cuatro cifras van sin espacio (1024), como en los textos escritos a mano; desde cinco, con espacio.
  const f = (n, d = 2) => Kit.formatear(n, d).replace(/^(−?\d)\s(\d{3})(?!\s?\d)/, '$1$2');

  // ---------- Colores de la unidad: un color fijo por magnitud ----------
  const COLORES = { exponente: 'o', entrada: 'o', dominio: 'o', numero: 'i', salida: 'i', base: 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const EX = ficha('exponente'), EN = ficha('entrada'), DO = ficha('dominio'), NU = ficha('numero'), SA = ficha('salida'), BA = ficha('base');
  const x = EN('x'), y = SA('y'), bb = BA('b');
  // La letra de una alternativa, en negrita y en tinta; el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}⁠` });
  // C('y = log_{2}(x − 3)') → la línea con su subíndice, B^{E} como potencia, √(…) con su techo, {a|b} como fracción, **A** como
  // letra de alternativa, y las letras x, y y b en su color.
  const PATRON = /log_\{([^{}]+)\}|(\((?:[^()]|\([^()]*\))+\)|\d+|(?<![A-Za-zÀ-ÿ])[A-Za-z])\^\{([^{}]+)\}|√\(((?:[^()]|\([^()]*\))+)\)|\{([^{}|]+)\|([^{}|]+)\}|\*\*([A-E])\*\*|(?<![A-Za-zÀ-ÿ])x(?![A-Za-zÀ-ÿ])|(?<![A-Za-zÀ-ÿ])y(?= [=≥≤≈<>])|(?<![A-Za-zÀ-ÿ])b(?![A-Za-zÀ-ÿ])/g;
  function C(t) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(PATRON)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      out.push(m[1] !== undefined ? { sub: ['log', C(m[1])] } : m[2] !== undefined ? { sup: [C(m[2]), C(m[3])] } : m[4] !== undefined ? { raiz: C(m[4]) }
        : m[5] !== undefined ? { frac: [C(m[5]), C(m[6])] } : m[7] ? letra(m[7]) : m[0] === 'x' ? x : m[0] === 'b' ? bb : y);
      i = m.index + m[0].length;
    }
    if (i < t.length) out.push(t.slice(i));
    return out;
  }
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (una ecuación por línea)
  const EC = (...l) => l.flatMap((e, i) => (i ? [SEP, ...[].concat(C(e))] : [].concat(C(e))));
  // El texto llano de una línea, también con potencias, subíndices, fracciones y raíces: para comparar enunciados.
  function plano(t) {
    if (Array.isArray(t)) return t.map(plano).join('');
    if (!t || typeof t !== 'object') return t == null ? '' : String(t);
    if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
    if (t.sup) return `${plano(t.sup[0])}^(${plano(t.sup[1])})`;
    if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
    if (t.raiz) return `√(${plano(t.raiz)})`;
    return plano(t.negrita || t.linea || t.llave || t.t);
  }

  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.noCero = (lo, hi) => { let v = 0; while (!v) v = r.ent(lo, hi); return v; };
    r.uno = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Muestras de una función para la pieza «ejes»: se corta (null) donde no está definida o sale de la ventana.
  function muestra(fn, x0, x1, y0, y1, n = 160) {
    const out = [];
    let dentro = false;
    for (let i = 0; i <= n; i++) {
      const xx = x0 + (x1 - x0) * i / n, yy = fn(xx);
      const ok = Number.isFinite(yy) && yy >= y0 - 1e-9 && yy <= y1 + 1e-9;
      if (ok) { out.push([Math.round(xx * 1000) / 1000, Math.round(yy * 1000) / 1000]); dentro = true; }
      else if (dentro) { out.push(null); dentro = false; }
    }
    return out;
  }
  const signo = v => (v < 0 ? `− ${f(-v)}` : `+ ${f(v)}`);
  const menos = v => (v < 0 ? `+ ${f(-v)}` : `− ${f(v)}`);           // «x − h» con h ya puesto
  const mas = v => (v ? ` ${signo(v)}` : '');
  const xm = v => (v ? `x ${menos(v)}` : 'x');                        // x − v
  const pz = v => (v < 0 ? `(${f(v)})` : f(v));                       // un negativo, entre paréntesis
  const par = (u, v) => `(${f(u)}; ${f(v)})`;
  const PASOS_EJE = largo => (largo <= 12 ? 1 : largo <= 24 ? 2 : largo <= 60 ? 5 : 10);
  // El rótulo de un punto no debe quedar encima de la curva ni de otro rótulo. La pieza «ejes» lo pone siempre arriba a la derecha; si ahí
  // tapa una curva, se pasa al primer sitio libre (abajo o a la izquierda) como rótulo de una curva de un solo punto.
  const PLANO = { x0: 48, x1: 302, y0: 30, y1: 200, borde: 192 };
  function rotulosLibres(d) {
    const X = v => PLANO.x0 + (PLANO.x1 - PLANO.x0) * (v - d.x.min) / (d.x.max - d.x.min), Y = v => PLANO.y1 - (PLANO.y1 - PLANO.y0) * (v - d.y.min) / (d.y.max - d.y.min);
    const aX = p => d.x.min + (p - PLANO.x0) * (d.x.max - d.x.min) / (PLANO.x1 - PLANO.x0), aY = p => d.y.min + (PLANO.y1 - p) * (d.y.max - d.y.min) / (PLANO.y1 - PLANO.y0);
    const trazos = (d.curvas || []).flatMap(c => c.puntos.flatMap((p, i, l) => { const q = l[i + 1]; return !p ? [] : !q ? [[X(p[0]), Y(p[1])]] : [0, 0.25, 0.5, 0.75].map(u => [X(p[0] + u * (q[0] - p[0])), Y(p[1] + u * (q[1] - p[1]))]); }));
    if (!(d.puntos || []).some(p => p.rotulo)) return d;
    for (let u = PLANO.x0; u <= PLANO.x1; u += 12) if (d.y.min < 0 && d.y.max > 0) trazos.push([u, Y(0)]);   // los ejes también estorban
    for (let w = PLANO.y0; w <= PLANO.y1; w += 12) if (d.x.min < 0 && d.x.max > 0) trazos.push([X(0), w]);
    const curvas = (d.curvas || []).slice(), puestos = [], puntos = d.puntos.map(p => {
      if (!p.rotulo) return p;
      const px = X(p.x), py = Y(p.y), w = 7.5 * p.rotulo.length, der = px <= PLANO.borde;
      const tapa = (x0, base) => trazos.filter(([u, v]) => u > x0 - 3 && u < x0 + w + 3 && v > base - 15 && v < base + 5).length + (x0 < PLANO.x0 - 2 || x0 + w > PLANO.x1 + 12 || base > PLANO.y1 - 2 || base < PLANO.y0 ? 1000 : 0) + (puestos.some(z => z.p.desde === p.desde && z.p.hasta === p.hasta && Math.abs(z.base - base) < 16 && z.x0 < x0 + w && x0 < z.x0 + z.w) ? 500 : 0);
      const sitios = [[der ? px + 10 : px - 10 - w, py - 10], [px + 6, py + 22], [px - w - 6, py + 22], [px - w - 10, py - 10], [px + 10, py - 10], [px - w / 2, py + 26], [px - w / 2, py - 14], [px + 6, py + 36]];
      let k = 0; sitios.forEach((z, i) => { if (tapa(...z) < tapa(...sitios[k])) k = i; });
      puestos.push({ p, w, x0: sitios[k][0], base: sitios[k][1] });
      if (!k) return p;
      const [x0, base] = sitios[k], ancla = x0 <= PLANO.borde ? x0 : x0 + w > PLANO.borde ? x0 + w : x0, q = [aX(ancla), aY(base + 10)];
      const r = Object.assign({ puntos: [[p.x, p.y], [p.x, p.y]], en: q, rotulo: p.rotulo, color: p.color }, p.desde === undefined ? {} : { desde: p.desde }, p.hasta === undefined ? {} : { hasta: p.hasta });
      curvas.push(r); return Object.assign({}, p, { rotulo: '' });
    });
    return Object.assign({}, d, { curvas, puntos });
  }
  const ejesBase = (xm0, xM, ym, yM, extra = {}) => rotulosLibres(Object.assign({
    x: { min: xm0, max: xM, paso: PASOS_EJE(xM - xm0), cada: 1, nombre: 'x', color: 'o', decimales: 0 },
    y: { min: ym, max: yM, paso: PASOS_EJE(yM - ym), cada: yM - ym > 8 && yM - ym <= 12 ? 2 : 1, nombre: 'y', color: 'i', decimales: 0 },
    ajustado: true,
  }, extra));
  // Una figura suelta en los ejes: curva turquesa y sus puntos.
  const FIG = (fn, [a, b, c, d], puntos = [], extra = {}) => ({ pieza: 'ejes', datos: ejesBase(a, b, c, d, Object.assign({ curvas: fn ? [{ puntos: muestra(fn, a, b, c, d), color: 'i' }] : [],
    puntos: puntos.map(p => Object.assign({ color: 'i' }, p)) }, extra)), estado: {} });
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-exponencial', datos: Object.assign({ objeto }, o), estado: {} });
  // Gesto directo (docs/teoria.md §4b): la manija vive en las coordenadas de la pieza «ejes».
  const inversa = (escala, p, q) => px => p + (px - escala(p)) * (q - p) / (escala(q) - escala(p));
  const EJES = () => Kit.piezas.ejes;
  const lienzo = (xm0, xM, ym, yM) => {
    const g = EJES().geometria(ejesBase(xm0, xM, ym, yM));
    return { X: g.X, Y: g.Y, aX: inversa(g.X, xm0, xM), aY: inversa(g.Y, ym, yM) };
  };
  const ajusta = (val, paso, lo, hi) => Math.min(hi, Math.max(lo, Math.round(val / paso) * paso));

  // ---------- Opciones y casos ----------
  // mal(id, texto, error, bien, pero): la explicación empieza por lo que el alumno hizo bien, dice por qué falla y termina
  // en el valor de esa opción.
  const mal = (id, texto, error, bien, pero) => ({ id, texto, error, siFuera: `Bien ${bien}. Pero ${pero}; así sale ${texto.replace(/^Solo/, 'solo')}.` });
  const otra = (id, texto, error, siFuera) => ({ id, texto, error, siFuera });
  function opciones(correcta, ...l) {
    const vistos = new Set(), out = [];
    for (const o of [{ id: 'c', texto: correcta, correcta: true }, ...l]) {
      if (!o || vistos.has(o.texto) || /NaN|undefined|Infinity/.test(o.texto)) continue;
      vistos.add(o.texto); out.push(o);
    }
    return out.slice(0, 4);
  }
  const P = (tipo, texto, ...ec) => Object.assign({ tipo, texto: C(texto) }, ec.length ? { ecuacion: EC(...ec) } : {});
  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos; la semilla de «Así se resuelve» va + 900. _v guarda los
  // números del caso para la prueba propia, que rehace la respuesta por otro camino.
  const buenCaso = (tipo, r) => { for (let i = 0; i < 500; i++) { const c = tipo(r); if (c && c.ops.length === 4) return c; } throw new Error(`${tipo.name}: no salieron cuatro opciones distintas`); };
  const conVariante = (r, TIPOS, s) => Object.assign(r, { variante: Math.floor(s / TIPOS.length) % 5 });
  function ahoraCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 17), TIPOS, s));
    return { pregunta: C(c.pregunta), datos: c.datos.map(C), opciones: c.ops, solucion: Object.assign({ texto: C(c.sol[0]), ecuacion: EC(...c.sol.slice(1)) }, c.dib ? { dibujo: c.dib } : {}), _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 900), TIPOS, s));
    const pasos = c.pasos.slice(); if (c.dib) pasos[pasos.length - 1] = Object.assign({}, pasos[pasos.length - 1], { dibujo: c.dib });
    return { enunciado: C(c.pregunta), datos: c.datos.map(C), pasos, respuesta: [c.resp], _v: c._v };
  }

  // ---------- Ejemplos ----------
  // ej(nivel, título, enunciado, datos, pasos, respuesta, extra); pasos = [[texto, ecuación, …], …]; en nivel 3, extra.alt son
  // las cinco alternativas y extra.L, la letra correcta.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(C(enunciado)), datos: datos.map(C) },
    extra.alt ? { alternativas: extra.alt } : {}, extra.figura ? { figura: extra.figura } : {},
    { solucion: pasos.map(p => Object.assign({ texto: C(p[0]) }, p.length > 1 ? { ecuacion: EC(...p.slice(1)) } : {})), respuesta: extra.L ? [letra(extra.L), ', ', respuesta] : [respuesta] });
  // ---------- Escritura de potencias ----------
  const CIF = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const SUP = n => String(n).replace(/[-−]/g, '⁻').replace(/\d/g, d => CIF[d]);
  const SUBS = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const pot = (B, e) => (e >= 0 ? f(B ** e) : `1/${f(B ** -e)}`);                 // el valor de Bᵉ, exacto
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const frac = (a, b) => { const g = mcd(a, b) * (b < 0 ? -1 : 1), p = a / g, q = b / g; return q === 1 ? f(p) : p < 0 ? `−${f(-p)}/${f(q)}` : `${f(p)}/${f(q)}`; };
  const lin = (m, p) => `${m === 1 ? '' : m === -1 ? '−' : f(m)}x${mas(p)}`;       // mx + p
  const xp = p => `x${mas(p)}`;
  const izq = a => `⟨−∞; ${f(a)}⟩`, dcha = a => `⟨${f(a)}; +∞⟩`, entre = (a, b) => `⟨${f(a)}; ${f(b)}⟩`;
  const BASES = { '1/2': 0.5, '2': 2, '3': 3 };
  const baseCercana = v => Object.keys(BASES).reduce((m, k) => (Math.abs(BASES[k] - v) < Math.abs(BASES[m] - v) ? k : m));
  const expB = B => xx => B ** xx, logB = B => xx => (xx > 0 ? Math.log(xx) / Math.log(B) : NaN);

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    negativo: 'Con a distinto de 0: a⁻ⁿ es 1 entre aⁿ',
    cero: 'Todo número distinto de 0, elevado a 0, da 1',
    factor: 'Si algo se multiplica por b en cada paso, después de n pasos quedó multiplicado por bⁿ',
    iguales: 'En un crecimiento exponencial, en tiempos iguales se multiplica siempre por el mismo factor',
    crece: 'Con b mayor que 1, bˣ crece; con b entre 0 y 1, decrece',
    log: 'log_{b} N es el exponente que lleva b para dar N',
    prod: 'log_{b} (M · N) = log_{b} M + log_{b} N',
    coc: 'log_{b} (M ÷ N) = log_{b} M − log_{b} N',
    pote: 'log_{b} (Mᵏ) = k · log_{b} M',
    potpot: 'Una potencia elevada a otro exponente: los dos exponentes se multiplican',
    ln: 'ln es el logaritmo de base e',
    lnprop: 'ln cumple las mismas propiedades que los demás logaritmos',
    e: 'e ≈ 2,718 y e² ≈ 7,389',
    partes: 'Tasa anual r en n partes: cada parte multiplica por 1 + r/n (r como decimal: 20 % es 0,2)',
    continuo: 'Capital C, tasa anual r y t años, capitalizando sin parar: al final hay C · e elevado a r · t',
    arg: 'El argumento de un logaritmo tiene que ser mayor que 0',
    raiz: 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más',
    intervalo: 'Un borde con [ o ] entra; con ⟨ o ⟩ queda fuera; ∞ siempre va con ⟨ o ⟩',
    uno: 'log_{b} 1 = 0, en cualquier base',
    inversas: 'Si (p; q) está en la gráfica de una función, (q; p) está en la de su inversa',
    igualar: 'Si dos potencias de la misma base son iguales, sus exponentes son iguales',
    signo: 'Una potencia de base positiva nunca da 0 ni un negativo',
    sube: 'Con base mayor que 1, a mayor exponente, mayor potencia',
    baja: 'Con base entre 0 y 1, a mayor exponente, menor potencia',
  };

  // ---------- Idea 1: multiplicar por b en cada paso (la cadena de avisos) ----------
  // Cambia: la base b y la entrada x · Permanece: el corte (0; 1) · Progresa: el punto (x; bˣ) · Se reserva: la carrera de 2ˣ
  // contra x² (la predicción) · Debe verse: sumar 1 a x multiplica la salida por b.
  // Dos representaciones a propósito: el juego es la curva; predecir y «Mira» usan una tabla, porque 2¹⁰ = 1024 no cabe en
  // un plano legible a 360 px junto con los primeros valores.
  function casoPotencia(r) {
    const v = r.variante % 5, conFrac = v === 2 || v === 4, neg = v !== 4, B = r.uno([2, 3, 4, 5, 6, 10]), n = r.ent(2, 3), e = neg ? -n : n;
    if (conFrac && (mcd(n, B) > 1)) return null;
    const bas = conFrac ? `(1/${B})` : f(B), P0 = f(B ** n), F0 = `1/${f(B ** n)}`, bien = conFrac ? (neg ? P0 : F0) : F0;
    const l = conFrac ? (neg ? [
      mal('sin-signo', F0, 'TAL-EXP-SIGNO', `elevar 1/${B} a ${n}`, 'el exponente es negativo, y ese signo manda a dar vuelta la fracción'),
      mal('negativo', `−${F0}`, 'TAL-EXP-NEG', `elevar 1/${B} a ${n}`, 'el signo del exponente no vuelve negativo al resultado'),
      mal('mult', `−${n}/${B}`, 'TAL-EXP-MULT', 'usar la base y el exponente', 'elevar no es multiplicar la base por el exponente')] : [
      mal('mult', `${n}/${B}`, 'TAL-EXP-MULT', 'usar la base y el exponente', 'elevar no es multiplicar la base por el exponente'),
      mal('vuelta', P0, 'TAL-EXP-SIGNO', `calcular ${B} elevado a ${n}`, 'el exponente es positivo: la fracción no se da vuelta'),
      mal('abajo', `1/${f(B * n)}`, 'TAL-EXP-MULT', 'dejar el 1 arriba', `abajo va ${B} elevado a ${n}, no ${B} por ${n}`)]) : [
      mal('negativo', `−${P0}`, 'TAL-EXP-NEG', `calcular ${B} elevado a ${n}`, 'el signo del exponente no vuelve negativo al resultado: manda a dividir 1 entre la potencia'),
      mal('mult', `−${f(B * n)}`, 'TAL-EXP-MULT', 'usar la base y el exponente', 'elevar no es multiplicar la base por el exponente'),
      mal('sin-signo', P0, 'TAL-EXP-SIGNO', `calcular ${B} elevado a ${n}`, 'falta el signo del exponente, que manda a dividir 1 entre la potencia')];
    return { pregunta: `Si f(x) = ${bas}^{x}, ¿cuánto vale f(${f(e)})?`, datos: neg ? [DD.negativo] : ['Una fracción se eleva elevando el de arriba y el de abajo'],
      ops: opciones(bien, ...l),
      sol: [neg ? 'El exponente negativo da vuelta la base; después se eleva.' : 'Se eleva el 1 y se eleva el número de abajo.', `${bas}^{${f(e)}} = ${conFrac && neg ? `${B}^{${n}} = ` : ''}${bien}`],
      pasos: [P('pide', `Piden la salida cuando entra ${f(e)}: ese número va en el exponente.`, `f(${f(e)}) = ${bas}^{${f(e)}}`),
        P('regla', neg ? 'Un exponente negativo no da un resultado negativo. Dice que se divide 1 entre la potencia, o sea, que la base se da vuelta.' : 'Elevar una fracción es multiplicarla por sí misma: el 1 de arriba queda igual y crece el de abajo.'),
        P('cuentas', `Calculo la potencia de ${B}.`, `${B}^{${n}} = ${P0}`),
        P('sentido', conFrac === neg ? `Sale ${bien}: dar vuelta 1/${B} deja ${B}, que elevado a ${n} es mayor que 1.` : `Sale ${bien}, un número positivo menor que 1. Una potencia de base positiva nunca es negativa.`)],
      resp: SA(bien), _v: { tipo: 'potencia', B, e, conFrac } };
  }
  function casoFactor(r) {
    const crece = r.variante % 2 === 0, n = r.ent(3, 6), k = crece ? r.uno([2, 3]) : 2, C0 = crece ? r.uno([20, 50, 100, 200, 300, 500]) : r.uno([3, 5, 15]) * 2 ** n;
    const ctx = crece ? r.uno([['Un cultivo tiene', 'bacterias', 'cada hora', 'horas', 'cuántas hay'], ['Un video tiene', 'vistas', 'cada día', 'días', 'cuántas tiene']])
      : r.uno([['En la sangre hay', 'mg de un medicamento', 'cada hora', 'horas', 'cuántos mg quedan'], ['Una fuente radiactiva tiene', 'gramos activos', 'cada año', 'años', 'cuántos gramos activos quedan']]);
    const V = crece ? C0 * k ** n : C0 / 2 ** n, verbo = crece ? (k === 2 ? 'se duplican' : 'se triplican') : 'se reducen a la mitad', op = crece ? '·' : '÷';
    return { pregunta: `${ctx[0]} ${f(C0)} ${ctx[1]}, que ${verbo} ${ctx[2]}. ¿${ctx[4][0].toUpperCase()}${ctx[4].slice(1)} después de ${n} ${ctx[3]}?`, datos: [DD.factor],
      ops: opciones(f(V), ...(crece ? [
        mal('lineal', f(C0 * k * n), 'EL9', `ver el factor ${k}`, `se multiplicó por ${k} y por ${n}, y el factor ${k} se repite ${n} veces`),
        mal('suma', f(C0 + C0 * (k - 1) * n), 'TAL-EXP-LINEAL', `ver que el primer paso suma ${f(C0 * (k - 1))}`, 'los pasos siguientes suman cada vez más, porque ya hay más'),
        mal('uno-menos', f(C0 * k ** (n - 1)), 'TAL-EXP-CONTEO', `repetir el factor ${k}`, `se repitió ${n - 1} veces y son ${n}`)] : [
        mal('resta', '0', 'TAL-EXP-LINEAL', `ver que el primer paso quita ${f(C0 / 2)}`, 'después se quita la mitad de lo que queda, que cada vez es menos; no siempre lo mismo'),
        mal('uno-menos', f(C0 / 2 ** (n - 1)), 'TAL-EXP-CONTEO', 'dividir entre 2 varias veces', `se dividió ${n - 1} veces y son ${n}`),
        mal('uno-mas', f(C0 / 2 ** (n + 1)), 'TAL-EXP-CONTEO', 'dividir entre 2 varias veces', `se dividió ${n + 1} veces y son ${n}`)])),
      sol: [`Se ${crece ? `multiplica ${n} veces por ${k}` : `divide ${n} veces entre 2`}.`, `${f(C0)} ${op} ${k}^{${n}} = ${f(V)}`],
      dib: { pieza: 'alg-tabla', datos: { columnas: ['paso', 'cantidad'], colorCol: ['o', 'i'], filas: Array.from({ length: n + 1 }, (_, h) => [f(h), { t: f(crece ? C0 * k ** h : C0 / 2 ** h), fuerte: h === n }]), alt: `Paso a paso, de ${f(C0)} a ${f(V)}` }, estado: {} },
      pasos: [P('pide', `Piden la cantidad después de ${n} pasos iguales.`), P('regla', `En cada paso se ${crece ? `multiplica por ${k}` : 'divide entre 2'} lo que hay en ese momento, no lo del inicio. Por eso la cuenta se repite ${n} veces y se escribe con una potencia.`, `${k}^{${n}} = ${f(k ** n)}`),
        P('cuentas', 'Aplico esa potencia a la cantidad del inicio.', `${f(C0)} ${op} ${f(k ** n)} = ${f(V)}`), P('sentido', `La tabla da lo mismo paso a paso. Fíjate en que el cambio no es parejo: cada paso ${crece ? 'suma más' : 'quita menos'} que el anterior.`)],
      resp: SA(f(V)), _v: { tipo: 'factor', C0, k, n, crece } };
  }
  function casoPeriodo(r) {
    const k = r.uno([2, 3]), p = r.uno([2, 3, 4, 5, 6]), n = r.ent(2, 4), T = p * n, C0 = r.uno([10, 40, 50, 100, 200]), V = C0 * k ** n, [que, un] = r.uno([['bacterias', 'horas'], ['abejas', 'meses'], ['plantas acuáticas', 'semanas']]);
    return { pregunta: `Hay ${f(C0)} ${que} y ${k === 2 ? 'se duplican' : 'se triplican'} cada ${p} ${un}. ¿Cuántas hay después de ${T} ${un}?`, datos: [DD.factor],
      ops: opciones(f(V),
        T <= 8 ? mal('sin-periodo', f(C0 * k ** T), 'TAL-EXP-PERIODO', `usar el factor ${k}`, `se repitió ${T} veces, y solo se repite una vez cada ${p} ${un}`) : null,
        mal('lineal', f(C0 * k * n), 'EL9', `contar ${n} periodos`, `el factor ${k} se repite ${n} veces, no se multiplica por ${n}`),
        mal('uno-menos', f(C0 * k ** (n - 1)), 'TAL-EXP-CONTEO', `usar el factor ${k}`, `caben ${n} periodos y se ${n === 2 ? 'contó 1' : `contaron ${n - 1}`}`),
        mal('tiempo', f(C0 * T), 'TAL-EXP-LINEAL', 'usar el tiempo que pasa', `se multiplicó por ${T}, y ahí falta el factor ${k}`)),
      sol: [`En ${T} ${un} caben ${n} periodos de ${p}.`, `${T} ÷ ${p} = ${n}`, `${f(C0)} · ${k}^{${n}} = ${f(V)}`],
      pasos: [P('pide', `Piden cuántas hay después de ${T} ${un}.`), P('regla', `El factor ${k} no actúa cada ${un === 'horas' ? 'hora' : un === 'meses' ? 'mes' : 'semana'}, sino cada ${p} ${un}. Primero cuento cuántas veces actúa.`, `${T} ÷ ${p} = ${n}`),
        P('cuentas', `Repito el factor ${n} veces.`, `${k}^{${n}} = ${f(k ** n)}`, `${f(C0)} · ${f(k ** n)} = ${f(V)}`), P('sentido', `Con un solo periodo habría ${f(C0 * k)}. Con ${n} hay ${f(V)}: el exponente son los periodos, no ${un === 'horas' || un === 'semanas' ? 'las' : 'los'} ${un}.`)],
      resp: SA(f(V)), _v: { tipo: 'periodo', C0, k, p, T } };
  }
  function casoDosDatos(r) {
    const A = r.uno([2, 3, 4, 5, 6, 8, 10]), R = r.uno([2, 3, 4, 5, 6]), k = r.uno([2, 3, 4, 5]), m = r.ent(2, 3), V = A * R ** m, [que, un] = r.uno([['peces en una laguna', 'años'], ['plantas en un estanque', 'semanas'], ['reproducciones de una canción, en miles,', 'días']]);
    return { pregunta: `El número de ${que} crece de forma exponencial. Al inicio es ${A} y a ${un === 'semanas' ? 'las' : 'los'} ${k} ${un} es ${A * R}. ¿Cuánto será a ${un === 'semanas' ? 'las' : 'los'} ${k * m} ${un}?`, datos: [DD.iguales],
      ops: opciones(f(V),
        mal('lineal', f(A + m * A * (R - 1)), 'TAL-EXP-LINEAL', `ver que en ${k} ${un} aumenta ${f(A * (R - 1))}`, 'se sumó siempre ese mismo aumento, y lo que se repite es el factor'),
        mal('prop', f(A * R * m), 'EL9', `ver que ${k * m} es ${m} veces ${k}`, `la cantidad no se multiplica por ${m}: el factor ${R} actúa otra vez`),
        mal('uno-mas', f(A * R ** (m + 1)), 'TAL-EXP-CONTEO', `hallar el factor ${R}`, `actúa ${m} veces desde el inicio y se contó ${m + 1}`),
        mal('factor', f(A * R + R), 'TAL-EXP-SUMA-FACTOR', `hallar el factor ${R}`, 'el factor se multiplica, no se suma')),
      sol: [`Cada ${k} ${un} se multiplica por ${R}, y eso pasa ${m} veces.`, `${f(A * R)} ÷ ${A} = ${R}`, `${A} · ${R}^{${m}} = ${f(V)}`],
      pasos: [P('pide', `Piden la cantidad a ${un === 'semanas' ? 'las' : 'los'} ${k * m} ${un}, con dos datos anteriores.`), P('regla', `Crecer de forma exponencial es multiplicarse por el mismo factor en tiempos iguales. Hallo el factor de ${k} ${un} dividiendo.`, `${f(A * R)} ÷ ${A} = ${R}`),
        P('cuentas', `En ${k * m} ${un} caben ${m} tramos de ${k}: el factor actúa ${m} veces desde el inicio.`, `${A} · ${R}^{${m}} = ${f(V)}`), P('sentido', `Sale más que sumando siempre ${f(A * (R - 1))}, que daría ${f(A + m * A * (R - 1))}. En un crecimiento exponencial, el aumento también crece.`)],
      resp: SA(f(V)), _v: { tipo: 'dosDatos', A, R, m } };
  }
  const TIPOS1 = [casoPotencia, casoFactor, casoPeriodo, casoDosDatos];
  const EJEMPLOS_1 = [
    ej(1, 'La entrada va arriba', 'Si f(x) = 3^{x}, ¿cuánto vale f(4)?', ['f(4) es la salida cuando x = 4'], [['El 4 va en el exponente: son cuatro factores iguales a 3.', '3^{4} = 3 · 3 · 3 · 3 = 81']], SA('81')),
    ej(1, 'Un exponente negativo', 'Si f(x) = 5^{x}, ¿cuánto vale f(−2)?', [DD.negativo], [['El menos no vuelve negativo al resultado: manda a dividir 1 entre la potencia.', '5^{−2} = 1 ÷ 5^{2} = {1|25}']], SA('1/25')),
    ej(1, '¿Crece o decrece?', '¿La función y = (2/5)^{x} crece o decrece?', [DD.crece], [['La base, 2/5, está entre 0 y 1. Multiplicar otra vez por 2/5 achica el número.']], SA('Decrece')),
    ej(1, 'Los avisos del colegio', 'Rosa avisa a 3 personas. Cada una avisa a otras 3, y así sigue. ¿Cuántas personas reciben el aviso en la ronda 3?', ['En la ronda 1 lo reciben 3 personas', 'Nadie recibe el aviso dos veces'],
      [['Cada ronda tiene 3 veces las personas de la anterior.', '3^{3} = 27']], SA('27 personas'), { figura: OBJ('cadena') }),
    ej(1, 'Un punto que siempre está', '¿En qué punto corta al eje y la gráfica de y = 7^{x}?', [DD.cero, 'La gráfica corta el eje y donde x = 0'], [['Se pone 0 en el exponente.', '7^{0} = 1']], SA('(0; 1)')),
    ej(2, 'Primero la potencia', 'Si y = 4 · 2^{x}, ¿cuánto vale y cuando x = 5?', ['La potencia se calcula antes que el producto'], [['El exponente es solo del 2.', '2^{5} = 32'], ['Después se multiplica por 4.', '4 · 32 = 128']], SA('128')),
    ej(2, 'La mitad cada hora', 'En la sangre hay 160 mg de un medicamento y cada hora queda la mitad. ¿Cuántos mg quedan después de 4 horas?', [DD.factor], [['Quedarse con la mitad es multiplicar por 1/2, y se repite 4 veces.', '(1/2)^{4} = {1|16}'], ['Se toma esa parte de los 160 mg.', '160 ÷ 16 = 10']], SA('10 mg')),
    ej(2, 'Cada tres años', 'Un pueblo tiene 500 habitantes y se duplica cada 3 años. ¿Cuántos tendrá en 12 años?', [DD.factor], [['El factor 2 actúa una vez cada 3 años.', '12 ÷ 3 = 4'], ['Se repite 4 veces.', '500 · 2^{4} = 8000']], SA('8000 habitantes')),
    ej(2, 'La base escondida', 'La gráfica de y = b^{x} pasa por el punto (2; 49). ¿Cuánto vale b?', ['La base de una función exponencial es positiva'], [['El punto dice que con x = 2 sale 49.', 'b^{2} = 49'], ['Dos números al cuadrado dan 49, pero la base es positiva.', 'b = 7']], BA('7')),
    ej(2, 'Perder el 10 %', 'Un celular de S/ 1000 pierde cada año el 10 % de lo que vale. ¿Cuánto vale después de 2 años?', ['Si pierde el 10 %, le queda el 90 %, que es 0,9'], [['Cada año se multiplica por 0,9.', '1000 · 0,9^{2} = 1000 · 0,81 = 810']], SA('S/ 810')),
    ej(3, 'Dos datos y un tiempo mayor', 'Una colonia de aves crece de forma exponencial. Hoy tiene 40 aves y en 3 años tendrá 100. ¿Cuántas tendrá en 6 años?', [DD.iguales], [['Se halla el factor de 3 años.', '100 ÷ 40 = 2,5'], ['En 6 años actúa dos veces.', '40 · 2,5^{2} = 40 · 6,25 = 250'],
      ['La **A** suma 60 aves cada 3 años. La **B** duplica 100 porque 6 es el doble de 3. La **C** duplica el aumento de 60 y lo suma a 100. La **E** aplica el factor una vez de más.']], SA('250 aves'), { alt: ['160', '200', '220', '250', '625'], L: 'D' }),
    ej(3, 'El estanque que se cubre', 'Una planta acuática duplica cada día el área que cubre. El día 20 cubre todo el estanque. ¿Qué día cubría la cuarta parte?', ['Duplicar hacia adelante es tomar la mitad hacia atrás'], [['Un día antes cubría la mitad; dos días antes, la mitad de la mitad.', '{1|2} · {1|2} = {1|4}', '20 − 2 = 18'],
      ['La **A** divide 20 entre 4. La **B** toma la mitad de los días. La **C** quita la cuarta parte de los días. La **D** retrocede un solo día, y ahí cubría la mitad.']], EX('Día 18'), { alt: ['Día 5', 'Día 10', 'Día 15', 'Día 19', 'Día 18'], L: 'E' }),
    ej(3, 'Potencias muy grandes', '¿Cuál es el mayor de estos números?', [DD.potpot], [['Todos se escriben con el mismo exponente, 10, y se comparan las bases.', '2^{30} = (2^{3})^{10} = 8^{10}', '3^{20} = (3^{2})^{10} = 9^{10}'],
      ['La **B** es 8¹⁰: gana en exponente, pero su base es menor. La **C** ya es 7¹⁰, la **D** es 5¹⁰ y la **E**, 6¹⁰.']], NU('3²⁰'), { alt: ['3²⁰', '2³⁰', '7¹⁰', '5¹⁰', '6¹⁰'], L: 'A' }),
    ej(3, 'Se disuelve el 20 %', 'Cada minuto se disuelve el 20 % de la sal que queda. Si al inicio hay 50 gramos, ¿cuántos gramos quedan sin disolver a los x minutos?', ['El 20 % es 0,20', DD.factor], [['Lo que queda cada minuto es el 80 %: ese es el factor.', '1 − 0,20 = 0,80'], ['Se repite x veces.', '50 · 0,8^{x}'],
      ['La **A** usa la parte que se disuelve. La **B** la suma, y la sal crecería. La **D** resta siempre el 20 % del inicio. La **E** multiplica por x en vez de repetir el factor.']], SA('50 · (0,8)ˣ'), { alt: ['50 · (0,2)ˣ', '50 · (1,2)ˣ', '50 · (0,8)ˣ', '50 · (1 − 0,2x)', '50 · 0,8x'], L: 'C' }),
    ej(3, 'La diferencia de dos salidas', 'Si f(x) = 2^{x}, ¿a qué es igual f(x + 3) − f(x)?', ['Al multiplicar potencias de la misma base se suman los exponentes'], [['Sumar 3 al exponente es multiplicar por 2 tres veces.', '2^{x + 3} = 8 · 2^{x}'], ['A 8 veces algo se le quita una vez ese algo.', '8 · 2^{x} − 2^{x} = 7 · 2^{x}'],
      ['La **A** resta los exponentes, como en una división. La **C** olvida restar f(x). La **D** cree que sumar 3 arriba suma 3 a la salida. La **E** cree que 2³ es 6 y resta.']], SA('7 · 2ˣ'), { alt: ['8', '7 · 2ˣ', '8 · 2ˣ', '3', '5 · 2ˣ'], L: 'B' }),
  ];
  // «En el mundo» 1: National Human Genome Research Institute (EE. UU.), «Polymerase Chain Reaction (PCR) Fact Sheet», abierto el
  // 23 dic 2026: «Then each of these strands can be used to create two new copies, and so on, and so on. The cycle of denaturing and
  // synthesizing new DNA is repeated as many as 30 or 40 times, leading to more than one billion exact copies». Cuenta propia: 2³⁰.
  const MUNDO_1 = {
    hecho: 'Una prueba PCR duplica el ADN en cada vuelta',
    parrafos: ['Para saber si hay un virus en una muestra, el laboratorio busca un trocito de su material genético. Casi siempre hay tan poco que ningún aparato lo ve. La prueba PCR lo copia: en cada vuelta de la máquina, de cada copia salen dos.',
      'La máquina repite el ciclo hasta 30 o 40 veces. No suma dos copias por vuelta: multiplica por dos todo lo que hay. Por eso un solo trocito, después de 30 vueltas, llega a más de mil millones de copias, y el aparato por fin lo detecta.'],
    pregunta: { texto: 'Si todo sale perfecto, ¿cuántas copias hay después de 6 vueltas, empezando con 1?',
      opciones: [{ id: 'c', texto: '64', correcta: true },
        { id: 'lineal', texto: '12', error: 'EL9', siFuera: 'Bien usar el 2 y las 6 vueltas. Pero el factor 2 se repite 6 veces, no se multiplica por 6; así sale 12.' },
        { id: 'uno-menos', texto: '32', error: 'TAL-EXP-CONTEO', siFuera: 'Bien duplicar cada vez. Pero se duplicó 5 veces y son 6 vueltas; así sale 32.' }],
      porque: 'Cada vuelta multiplica por 2 lo que hay. Son 6 vueltas: 2, 4, 8, 16, 32 y 64.' },
    fuente: 'National Human Genome Research Institute (EE. UU.), hoja informativa sobre la PCR (genome.gov).',
    voz: 'Esto pasa de verdad: de una copia salen millones.',
  };
  const tablaCarrera = ult => ({ columnas: ['x', 'x²', '2ˣ'], colorCol: ['o', null, 'i'], filas: [['3', '9', '8'], ['10', ...ult]], alt: 'Tabla de x² y 2 elevado a x para x = 3 y x = 10' });
  const exponencial = {
    id: 'exponencial',
    titulo: 'Cada paso multiplica por b',
    pregunta: '¿Cómo crece algo que se multiplica siempre por lo mismo?',
    temas: ['Función exponencial'],
    pieza: 'ejes',
    aprendizaje: 'En una función exponencial, cada vez que la entrada aumenta 1, la salida se multiplica por la base.',
    actividad: 'Mover la entrada y la base, y leer qué sale en cada paso.',
    lee: { tarjetas: [
      { titulo: 'Los avisos del colegio', texto: 'El colegio avisa a 1 delegada. Ella llama a 3 compañeros, y cada uno llama a otros 3. En cada ronda hay 3 veces las llamadas de la ronda anterior. No se suma siempre lo mismo: se multiplica siempre por lo mismo.', pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'cadena' }, estado: {} } },
      { titulo: 'Base y exponente', texto: 'En y = bˣ, la letra b es la base: el número por el que se multiplica. La letra x es el exponente. Si x es un entero positivo, dice cuántas veces se usa la base como factor.', ecuacion: EC('3^{4} = 3 · 3 · 3 · 3 = 81') },
      { titulo: 'Exponentes que no cuentan', texto: 'Con el exponente 0, con uno negativo o con una fracción ya no se cuentan factores, pero también sale un número. El 0 da 1, un negativo divide 1 entre la potencia, y 1/2 es la raíz cuadrada.', ecuacion: EC('3^{0} = 1', '3^{−2} = 1 ÷ 3^{2} = {1|9}') },
    ].map(t => Object.assign({}, t, { texto: C(t.texto) })) },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Elige la base b y mueve la entrada x en y = bˣ. Sube x de uno en uno y mira cómo cambia la salida.',
      mision: { texto: 'Haz que la salida valga 1/9.', logrado: v => v.b === '3' && v.x === -2, bien: 'Listo: con x negativo la salida es chica, pero sigue siendo positiva.', pista: '9 es 3 por 3. Prueba con entradas a la izquierda del 0.' },
      voz: 'Creo que no suma lo mismo cada vez. Compruébalo.',
      leyenda: [{ s: bb, t: 'la base, el factor de cada paso' }, { s: x, t: 'la entrada, que va en el exponente' }, { s: y, t: 'la salida, la altura de la curva' }],
      controles: [
        { id: 'b', etiqueta: 'b', opciones: Object.keys(BASES).map(t => ({ valor: t, texto: t })), inicio: '2' },
        { id: 'x', etiqueta: 'x', color: 'c-o', min: -2, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => {
        const B = BASES[v.b], s = B ** v.x;
        return { datos: ejesBase(-3, 3, -1, 9, { curvas: [{ puntos: muestra(expB(B), -3, 3, -1, 9), color: 'i' }],
          puntos: [{ x: 1, y: B, color: 'f', ...(v.x === 1 ? {} : { rotulo: '(1; b)' }) }, ...(s <= 9 ? [{ x: v.x, y: s, color: 'i', rotulo: `(${f(v.x)}; ${salidaDe(v)})`, guias: true }] : [])],
          alt: `Gráfica de y = ${v.b} elevado a x, con el punto de x = ${f(v.x)}` }), estado: {} };
      },
      lectura: v => [{ sup: [BA(v.b === '1/2' ? '(1/2)' : v.b), EX(f(v.x))] }, ' = ', SA(salidaDe(v)), '; el paso siguiente: × ', BA(v.b)],
      minimo: 4,
      // Dos manijas: el punto (x; bˣ) se arrastra a lo ancho (mueve x); el punto (1; b), a lo alto, elige la base.
      arrastres: [
        { id: 'entrada', etiqueta: 'punto de la entrada x', color: 'c-o',
          donde: v => { const g = lienzo(-3, 3, -1, 9), s = BASES[v.b] ** v.x; return { x: g.X(v.x), y: g.Y(s <= 9 ? s : 0) }; },
          mover: pt => ({ x: lienzo(-3, 3, -1, 9).aX(pt.x) }) },
        { id: 'base', etiqueta: 'punto (1; b): la base', color: 'c-f',
          donde: v => { const g = lienzo(-3, 3, -1, 9); return { x: g.X(1), y: g.Y(BASES[v.b]) }; },
          mover: pt => ({ b: baseCercana(lienzo(-3, 3, -1, 9).aY(pt.y)) }) },
      ],
    },
    predice: {
      pregunta: ['En ', x, ' = 3, ', x, '² = 9 le gana a ', { sup: ['2', x] }, ' = 8. En ', x, ' = 10, ¿cuál vale más?'],
      datos: ['3² = 3 · 3', '2³ = 2 · 2 · 2'],
      voz: 'Haz las dos cuentas en tu cuaderno, paso a paso.',
      opciones: [
        { id: 'c', texto: [{ sup: ['2', x] }, ', y por mucho'], correcta: true },
        { id: 'cuadrado', texto: [x, '², como en x = 3'], error: 'AL33', siFuera: 'Bien ver que x² va adelante en x = 3. Pero 2ˣ se duplica en cada paso: en x = 4 empatan en 16 y desde ahí x² se queda atrás.' },
        { id: 'iguales', texto: 'Valen casi lo mismo', error: 'TAL-EXP-LINEAL', siFuera: 'Bien ver que en x = 3 están cerca. Pero de ahí en adelante 2ˣ se duplica en cada paso, y x² no: la distancia crece.' },
      ],
      dibujo: { datos: tablaCarrera([{ t: '?', fuerte: true }, { t: '?', fuerte: true }]), estado: {} },
      pieza: 'alg-tabla',
      revelar: { datos: tablaCarrera([f(100), { t: f(2 ** 10), fuerte: true, color: 'i' }]), estado: {} },
      coincide: `Coincide: 10² = 100, pero 2 elevado a 10 es ${f(2 ** 10)}.`,
      noCoincide: `Revisemos: 10² = 100. En cambio, 2 elevado a 10 es ${f(2 ** 10)}, porque se duplica diez veces.`,
    },
    mira: {
      haz: ['Da un paso más', 'Sigue hasta x = 6', 'Salta hasta x = 10'],
      pieza: 'alg-tabla',
      datos: { columnas: ['x', 'x²', '2ˣ', 'cambio de 2ˣ'], colorCol: ['o', null, 'i'],
        filas: [3, 4, 5, 6, 10].map((n, k) => [String(n), { t: f(n * n), desde: k + 1 }, { t: f(2 ** n), desde: k + 1, fuerte: n === 10, color: n === 10 ? 'i' : undefined }, { t: k === 0 ? '' : k < 4 ? '× 2' : '× 2, 4 veces', desde: k + 1 }]),
        resaltes: [{ f: 4, c: 0, ancho: 4, color: 'i', desde: 5 }], alt: 'Tabla de x² y 2 elevado a x de x = 3 a x = 10' },
      voz: 'Compara las dos columnas, fila por fila.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En x = 3, x² va adelante, pero por muy poco.', ecuacion: EC('3^{2} = 9', '2^{3} = 8') },
        { estado: { corte: 2 }, texto: 'Un paso después empatan. La potencia de 2 se duplicó; el cuadrado, no.', ecuacion: EC('4^{2} = 16', '2^{4} = 16') },
        { estado: { corte: 4 }, texto: 'Desde ahí la exponencial saca ventaja: en cada paso se multiplica por 2, y x² crece por un factor cada vez menor.', ecuacion: EC('32 > 25', '64 > 36') },
        { estado: { corte: 5 }, texto: 'De x = 6 a x = 10 se duplica cuatro veces más. Ya no hay carrera.', ecuacion: EC('64 · 2^{4} = 1024', '10^{2} = 100') },
      ],
    },
    regla: {
      texto: 'En y = bˣ, cada vez que x aumenta 1, la salida se multiplica por b. Si b es mayor que 1, la función crece; si b está entre 0 y 1, decrece. La salida siempre es positiva: se acerca a 0 hacia el lado donde la curva baja, pero no llega. Todas estas curvas pasan por (0; 1).',
      ecuacion: [{ sup: [bb, [x, ' + 1']] }, ' = ', bb, ' · ', { sup: [bb, x] }, SEP, ...C('2^{3} = 2 · 2^{2} = 8')],
      condicion: 'b es positivo y distinto de 1. Con b = 1 la salida siempre es 1 y nada crece; con b negativo, muchas potencias, como la de exponente 1/2, no existen en los reales.',
      voz: 'Sumar 1 arriba es multiplicar por b.',
      dibujo: FIG(expB(2), [-3, 4, -1, 9], [{ x: 2, y: 4, rotulo: '(2; 4)', guias: true }, { x: 3, y: 8, rotulo: '(3; 8)', guias: true }]),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'alg-tabla', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'alg-tabla', voz: '¿Qué número se repite como factor, y cuántas veces?', generar: s => ahoraCaso(TIPOS1, s) },
  };
  function salidaDe(v) { const B = v.b === '1/2' ? 2 : BASES[v.b], e = v.b === '1/2' ? -v.x : v.x; return pot(B, e); }

  // ---------- Idea 2: el logaritmo es un exponente (la torta partida) ----------
  // Cambia: los exponentes m y n de M = 2ᵐ y N = 2ⁿ · Permanece: la base 2 · Progresa: la fila del producto · Se reserva: el
  // logaritmo de una suma (la predicción) · Debe verse: multiplicar potencias suma exponentes.
  // Sin arrastre: la tabla no tiene nada que agarrar (m y n son exponentes, no lugares de la figura).
  function casoValor(r) {
    const B = r.uno([2, 3, 4, 5, 10]), k = r.uno([-4, -3, -2, 2, 3, 4]), N = pot(B, k), neg = k < 0, n = Math.abs(k); if (B === 10 && n === 4) return null;
    return { pregunta: `¿Cuánto vale log_{${B}} ${neg ? `(${N})` : N}?`, datos: [DD.log, ...(neg ? [DD.negativo] : [])],
      ops: opciones(f(k), ...(neg ? [
        mal('signo', f(n), 'TAL-LOG-NEG', `ver que ${B} elevado a ${n} da ${f(B ** n)}`, `aquí el número es una fracción, 1 entre esa potencia, y el exponente lleva menos`),
        mal('fraccion', `1/${n}`, 'TAL-LOG-FRAC', `hallar el ${n}`, 'la fracción es el número que se obtiene, no el exponente'),
        mal('div', frac(1, B ** (n + 1)), 'TAL-LOG-DIV', `usar la base ${B}`, `se dividió el número entre ${B}, y se pide a qué exponente se eleva`)] : [
        mal('div', f(B ** (k - 1)), 'TAL-LOG-DIV', `usar la base ${B}`, `se dividió el número entre ${B}, y se pide a qué exponente se eleva`),
        mal('contar', f(k + 1), 'TAL-LOG-CONTEO', `ir multiplicando por ${B}`, `se contó el 1 del inicio como un paso, y ${B} elevado a ${k + 1} se pasa`),
        mal('num', N, 'EL1', 'mirar el número', 'ese es el resultado de la potencia, no el exponente')])),
      sol: [`Se busca el exponente que lleva ${B} para dar ${N}.`, `${B}^{${f(k)}} = ${N}`],
      pasos: [P('pide', `Piden el exponente al que se eleva ${B} para obtener ${N}.`, `${B}^{?} = ${N}`), P('regla', neg ? 'El logaritmo es ese exponente. Como el número es una fracción con 1 arriba, el exponente será negativo.' : 'El logaritmo es ese exponente: cuenta cuántas veces entra la base como factor.'), P('cuentas', neg ? `Miro el número de abajo: es una potencia de ${B}.` : `Multiplico por ${B} hasta llegar al número.`, `${B}^{${n}} = ${f(B ** n)}`, ...(neg ? [`${B}^{${f(k)}} = ${N}`] : [])), P('sentido', `El logaritmo vale ${f(k)}. ${neg ? 'El número es positivo; lo negativo es el exponente.' : `No es ${N}: el logaritmo devuelve el exponente, no el número.`}`)],
      resp: EX(f(k)), _v: { tipo: 'valor', B, k } };
  }
  const JUNTAR = [[6, 4, 9, 2], [6, 2, 18, 2], [6, 3, 12, 2], [6, 12, 18, 3], [10, 4, 25, 2], [10, 5, 20, 2], [10, 8, 125, 3], [10, 2, 50, 2], [10, 40, 25, 3], [12, 9, 16, 2], [12, 3, 48, 2], [15, 9, 25, 2], [6, 8, 27, 3], [14, 4, 49, 2], [6, 24, 9, 3], [10, 50, 20, 3]];
  const SEPARAR = [[2, 24, 3, 3], [2, 80, 5, 4], [2, 96, 3, 5], [3, 45, 5, 2], [3, 54, 2, 3], [5, 50, 2, 2], [5, 75, 3, 2], [2, 56, 7, 3], [3, 63, 7, 2], [10, 700, 7, 2], [10, 3000, 3, 3], [2, 48, 3, 4], [3, 162, 2, 4], [5, 250, 2, 3], [2, 40, 5, 3], [10, 1100, 11, 2]];
  function casoJuntar(r) {
    const mas0 = r.variante % 2 === 0, [B, M, N, k] = r.uno(mas0 ? JUNTAR : SEPARAR), Q = mas0 ? M * N : M / N, op = mas0 ? '+' : '−', o2 = mas0 ? '·' : '÷', adentro = mas0 ? M + N : M - N;
    return { pregunta: `¿Cuánto vale log_{${B}} ${f(M)} ${op} log_{${B}} ${f(N)}?`, datos: [mas0 ? DD.prod : DD.coc, DD.log],
      ops: opciones(f(k),
        mal('num', f(Q), 'EL1', `juntar los números: ${f(M)} ${o2} ${f(N)}`, `falta buscar qué exponente lleva ${B} para dar ese número`),
        mal('reparte', `log${SUBS(B)} ${f(adentro)}`, 'AL10', 'juntar los dos logaritmos en uno', `${mas0 ? 'la suma de logaritmos multiplica' : 'la resta de logaritmos divide'} los números de adentro, no los ${mas0 ? 'suma' : 'resta'}`),
        mal('div', f(Q / B), 'TAL-LOG-DIV', `llegar a ${f(Q)}`, `se dividió entre ${B}, y se pide un exponente`)),
      sol: [`${mas0 ? 'La suma de logaritmos es el logaritmo del producto' : 'La resta de logaritmos es el logaritmo del cociente'}.`, `${f(M)} ${o2} ${f(N)} = ${f(Q)}`, `log_{${B}} ${f(Q)} = ${k}`],
      pasos: [P('pide', `Piden una ${mas0 ? 'suma' : 'resta'} de dos logaritmos de base ${B}.`), P('datos', `Por separado, ${f(M)} y ${f(N)} no son los dos potencias de ${B}. Conviene juntarlos.`),
        P('regla', `Los logaritmos son exponentes. ${mas0 ? 'Sumar exponentes corresponde a multiplicar' : 'Restar exponentes corresponde a dividir'} los números.`, `${f(M)} ${o2} ${f(N)} = ${f(Q)}`),
        P('cuentas', `Ahora sí sale una potencia de ${B}.`, `${B}^{${k}} = ${f(Q)}`), P('sentido', `El resultado es ${k}, el exponente. Es un número chico porque un logaritmo cuenta cuántas veces se usa la base como factor.`)],
      resp: EX(f(k)), _v: { tipo: 'juntar', B, M, N, mas: mas0 } };
  }
  function casoLetras(r) {
    const B = r.uno([2, 3, 5, 7, 10]), m = r.ent(2, 6), n = r.ent(2, 6), k = r.ent(2, 3), prod = r.variante % 2 === 0, V = prod ? k * m + n : k * m - n; if (m === n) return null;
    return { pregunta: `Si log_{${B}} M = ${m} y log_{${B}} N = ${n}, ¿cuánto vale log_{${B}} (M^{${k}} ${prod ? '·' : '÷'} N)?`, datos: [prod ? DD.prod : DD.coc, DD.pote],
      ops: opciones(f(V),
        mal('eleva', f(prod ? m ** k + n : m ** k - n), 'AL31', `separar en ${prod ? 'suma' : 'resta'}`, `el ${k} no eleva al logaritmo: baja multiplicando`),
        mal('mult', prod ? f(k * m * n) : frac(k * m, n), 'AL31', `bajar el ${k}`, `el logaritmo de un ${prod ? 'producto suma' : 'cociente resta'} los dos logaritmos, no los ${prod ? 'multiplica' : 'divide'}`),
        mal('todo', f(prod ? k * (m + n) : k * (m - n)), 'TAL-LOG-TODO', `${prod ? 'sumar' : 'restar'} los logaritmos`, `el exponente ${k} es solo de M, no de N`),
        mal('sin-k', f(prod ? m + n : m - n), 'TAL-LOG-IGUAL', `${prod ? 'sumar' : 'restar'} los logaritmos`, `falta el exponente ${k} de M`)),
      sol: [`El exponente ${k} baja multiplicando y el ${prod ? 'producto se vuelve suma' : 'cociente se vuelve resta'}.`, `${k} · ${m} ${prod ? '+' : '−'} ${n} = ${f(V)}`],
      pasos: [P('pide', 'Piden un logaritmo sin conocer M ni N: solo se conocen sus logaritmos.'), P('regla', `Primero separo el ${prod ? 'producto en una suma' : 'cociente en una resta'}; así cada letra queda en su propio logaritmo.`, `log_{${B}} (M^{${k}}) ${prod ? '+' : '−'} log_{${B}} N`),
        P('regla', `El exponente ${k} es solo de M. Baja a multiplicar su logaritmo.`, `log_{${B}} (M^{${k}}) = ${k} · log_{${B}} M`), P('cuentas', 'Reemplazo los dos valores conocidos.', `${k} · ${m} ${prod ? '+' : '−'} ${n} = ${f(V)}`),
        P('sentido', `Se puede comprobar con potencias: M es ${B} elevado a ${m} y N es ${B} elevado a ${n}. Al ${prod ? 'multiplicar' : 'dividir'}, los exponentes se ${prod ? 'suman' : 'restan'}.`)],
      resp: EX(f(V)), _v: { tipo: 'letras', m, n, k, prod } };
  }
  function casoCambio(r) {
    const c = r.uno([2, 2, 3, 5, 10]), tope = { 2: 7, 3: 5, 5: 4, 10: 5 }[c], p = r.ent(2, Math.min(4, tope)), q = r.ent(1, tope); if (q % p === 0 || c ** p > 1000) return null;
    const B = c ** p, N = c ** q;
    return { pregunta: `¿Cuánto vale log_{${f(B)}} ${f(N)}?`, datos: [DD.log, DD.potpot, DD.igualar],
      ops: opciones(frac(q, p),
        mal('vuelta', frac(p, q), 'TAL-LOG-VUELTA', `escribir los dos números como potencias de ${c}`, `se dividió al revés: ${p} es el exponente de la base y va abajo`),
        mal('resta', f(q - p), 'AL31', `ver los exponentes ${q} y ${p}`, 'se restaron, y hay que buscar por cuánto se multiplica uno para dar el otro'),
        mal('cociente', frac(N, B), 'TAL-LOG-DIV', 'usar los dos números', 'se dividieron, y se pide un exponente'),
        mal('producto', f(p * q), 'AL31', `ver los exponentes ${q} y ${p}`, 'se multiplicaron, y hay que dividir')),
      sol: [`Los dos son potencias de ${c}: se igualan los exponentes.`, `${f(B)} = ${c}^{${p}}`, `${f(N)} = ${c}^{${q}}`, `${p}x = ${q}`, `x = ${frac(q, p)}`],
      pasos: [P('pide', `Piden el exponente x que lleva ${f(B)} para dar ${f(N)}.`, `${f(B)}^{x} = ${f(N)}`), P('datos', `Ese exponente no sale entero. Pero los dos números son potencias de ${c}.`, `${f(B)} = ${c}^{${p}}`, `${f(N)} = ${c}^{${q}}`),
        P('regla', 'Escribo todo con esa base. Una potencia elevada a otro exponente multiplica los exponentes.', `${c}^{${p}x} = ${c}^{${q}}`), P('cuentas', 'Con la misma base, los exponentes son iguales.', `${p}x = ${q}`, `x = ${frac(q, p)}`),
        P('sentido', `Sale ${q > p ? 'mayor' : 'menor'} que 1, y tiene sentido: ${f(N)} es ${q > p ? 'mayor' : 'menor'} que la base ${f(B)}. Un logaritmo puede no ser entero.`)],
      resp: EX(frac(q, p)), _v: { tipo: 'cambio', B, N } };
  }
  const TIPOS2 = [casoValor, casoJuntar, casoLetras, casoCambio];
  const EJEMPLOS_2 = [
    ej(1, 'La pregunta al revés', '¿Cuánto vale log_{3} 81?', [DD.log], [['¿A qué exponente se eleva 3 para dar 81?', '3^{4} = 81']], EX('4')),
    ej(1, 'De potencia a logaritmo', 'Escribe con un logaritmo la igualdad 5^{3} = 125.', [DD.log], [['El logaritmo es el exponente: vale 3. La base sigue siendo 5.', 'log_{5} 125 = 3']], [{ sub: ['log', BA('5')] }, ' ', NU('125'), ' = ', EX('3')]),
    ej(1, 'La torta en trozos iguales', 'Una torta se parte por la mitad, y en cada ronda se parte por la mitad cada trozo. Hay 16 trozos iguales. ¿Cuántas rondas de cortes hubo?', ['Con 1 ronda hay 2 trozos'], [['Cada ronda duplica los trozos.', '2^{4} = 16', 'log_{2} 16 = 4']], EX('4 rondas'), { figura: OBJ('trozos', { n: 16 }) }),
    ej(1, 'El logaritmo de 1', '¿Cuánto vale log_{7} 1?', [DD.cero], [['El exponente que da 1 es 0, con cualquier base.', '7^{0} = 1']], EX('0')),
    ej(1, 'Sin base escrita', '¿Cuánto vale log 1000?', ['Cuando no se escribe la base de log, es 10'], [['Se busca el exponente de 10.', '10^{3} = 1000']], EX('3')),
    ej(2, 'El número es una fracción', '¿Cuánto vale log_{2} (1/32)?', [DD.log, DD.negativo], [['32 es potencia de 2.', '2^{5} = 32'], ['Como está abajo, el exponente lleva menos.', '2^{−5} = {1|32}']], EX('−5')),
    ej(2, 'Dos números que se necesitan', '¿Cuánto vale log_{6} 4 + log_{6} 54?', [DD.prod], [['Ni 4 ni 54 son potencias de 6, pero su producto sí.', '4 · 54 = 216'], ['Se busca el exponente de 6.', '6^{3} = 216']], EX('3')),
    ej(2, 'Una resta que divide', '¿Cuánto vale log_{2} 72 − log_{2} 9?', [DD.coc], [['La resta de logaritmos es el logaritmo del cociente.', '72 ÷ 9 = 8'], ['Se busca el exponente de 2.', '2^{3} = 8']], EX('3')),
    ej(2, 'Un exponente que baja', 'Si log_{5} M = 6, ¿cuánto vale log_{5} (M^{4})?', [DD.pote], [['El exponente 4 baja a multiplicar.', '4 · 6 = 24']], EX('24')),
    ej(2, 'Una raíz por dentro', '¿Cuánto vale log_{3} √(3)?', ['La raíz cuadrada de a es a elevado a 1/2'], [['La raíz se escribe como potencia de 3.', '√(3) = 3^{1/2}'], ['El exponente es lo que se pide.', 'log_{3} (3^{1/2}) = {1|2}']], EX('1/2')),
    ej(3, 'Entre dos enteros', '¿Entre qué dos enteros seguidos está log_{2} 50?', [DD.log, DD.sube], [['Se buscan las potencias de 2 más cercanas a 50.', '2^{5} = 32', '2^{6} = 64'], ['50 está entre 32 y 64; su exponente, entre 5 y 6.'],
      ['La **A** divide 50 entre 2. La **C** se queda una potencia atrás: 16 y 32. La **D** se pasa: 64 y 128. La **E** usa la raíz cuadrada de 50.']], EX('5 y 6'), { alt: ['24 y 26', '5 y 6', '4 y 5', '6 y 7', '7 y 8'], L: 'B' }),
    ej(3, 'La base también es potencia', '¿Cuánto vale log_{27} 9?', [DD.log, DD.potpot], [['Los dos son potencias de 3.', '27 = 3^{3}', '9 = 3^{2}'], ['Si el exponente es x, se igualan los exponentes de 3.', '3x = 2', 'x = {2|3}'],
      ['La **A** da vuelta la fracción. La **B** divide 9 entre 27. La **C** resta los exponentes, 2 − 3. La **E** los multiplica, 3 · 2.']], EX('2/3'), { alt: ['3/2', '1/3', '−1', '2/3', '6'], L: 'D' }),
    ej(3, 'Las cifras de un número', 'Si log 2 ≈ 0,301, ¿cuántas cifras tiene 2^{40}?', ['log N está entre k y k + 1 cuando N tiene k + 1 cifras; con log 100 = 2, tres cifras', DD.pote], [['El exponente baja a multiplicar.', '40 · 0,301 = 12,04'], ['El número está entre 10¹² y 10¹³: tiene 13 cifras.'],
      ['La **B** se queda con la parte entera, 12. La **C** redondea hacia arriba y suma 1 otra vez. La **D** multiplica 40 por 2. La **E** toma el exponente.']], NU('13'), { alt: ['13', '12', '14', '80', '40'], L: 'A' }),
    ej(3, 'Tres logaritmos en uno', '¿Cuánto vale 2 · log 5 + log 40 − log 10?', [DD.prod, DD.coc, DD.pote, 'log sin base escrita tiene base 10'], [['El 2 sube como exponente.', '5^{2} = 25'], ['La suma multiplica y la resta divide.', '25 · 40 ÷ 10 = 100', 'log 100 = 2'],
      ['La **A** olvida el − log 10. La **B** suma adentro: log 55. La **D** da el número. La **E** multiplica 2 · 5 y no eleva: log 40.']], EX('2'), { alt: ['3', 'log 55', '2', '100', 'log 40'], L: 'C' }),
    ej(3, 'El logaritmo de un logaritmo', '¿Cuánto vale log_{2} (log_{3} 81)?', [DD.log], [['Se empieza por el de adentro.', 'log_{3} 81 = 4'], ['Ese 4 es el número del otro.', 'log_{2} 4 = 2'],
      ['La **A** se queda con el de adentro. La **B** multiplica 2 · 4. La **C** eleva 2 a la 4. La **D** suma 2 + 4.']], EX('2'), { alt: ['4', '8', '16', '6', '2'], L: 'E' }),
  ];
  // «En el mundo» 2: U.S. Geological Survey, «Earthquake Magnitude, Energy Release, and Shaking Intensity», abierto el 23 dic
  // 2026: «Because of the logarithmic basis of the scale, each whole number increase in magnitude represents a tenfold increase in
  // measured amplitude as measured on a seismogram». Cuentas propias: 10² y 10³.
  const MUNDO_2 = {
    hecho: 'La magnitud de un sismo es un exponente',
    parrafos: ['La magnitud de un sismo no se mide con una regla común: es un logaritmo de base 10. Por eso el servicio geológico de Estados Unidos avisa que cada punto entero más de magnitud es una onda 10 veces más alta en el registro.',
      ['Entre un sismo de magnitud 6 y uno de magnitud 8 hay dos puntos. Eso no es «dos más», sino dos veces por 10: ', { linea: ['10 · 10 = 100'] }, 'Medida a la misma distancia, la onda del segundo es 100 veces más alta, aunque la magnitud solo suba de 6 a 8.']],
    pregunta: { texto: '¿Cuántas veces más alta es la onda de un sismo de magnitud 7 que la de uno de magnitud 4?',
      opciones: [{ id: 'c', texto: '1000 veces', correcta: true },
        { id: 'resta', texto: '3 veces', error: 'EL1', siFuera: 'Bien restar 7 − 4. Pero ese 3 es un exponente: dice cuántas veces se multiplica por 10, no cuántas veces es más alta.' },
        { id: 'lineal', texto: '30 veces', error: 'EL9', siFuera: 'Bien usar los 3 puntos y el 10. Pero cada punto multiplica por 10 otra vez, no suma 10; así sale 30.' }],
      porque: 'Hay 3 puntos de diferencia, y cada uno multiplica por 10. Tres veces por 10 da 1000.' },
    fuente: 'U.S. Geological Survey, magnitud y energía de los sismos (usgs.gov).',
    voz: 'Esto pasa de verdad: dos puntos más, cien veces más alta.',
  };
  const COL2 = ['número', 'como potencia', 'log₂'], CC2 = ['i', 'f', 'o'];
  const logaritmo = {
    id: 'logaritmo',
    titulo: 'El logaritmo es un exponente',
    pregunta: '¿Cómo se halla un exponente cuando ya se conoce el resultado?',
    temas: ['Logaritmo y propiedades'],
    pieza: 'alg-tabla',
    aprendizaje: 'El logaritmo de un número es el exponente que lleva la base para dar ese número; por eso un producto suma logaritmos.',
    actividad: 'Elegir dos potencias de 2 y seguir sus exponentes al multiplicarlas.',
    lee: { tarjetas: [
      { titulo: 'La torta partida', texto: 'Una torta se parte por la mitad. Después, cada trozo se parte otra vez por la mitad, y así. En la bandeja hay 8 trozos iguales. ¿Cuántas rondas de cortes hubo? Ahora se conoce el resultado, y lo que falta es el exponente.', pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'trozos', n: 8 }, estado: {} } },
      { titulo: 'Su nombre: logaritmo', texto: 'Hubo 3 rondas, porque 2 elevado a 3 da 8. Ese exponente se llama logaritmo de 8 en base 2. Es la misma igualdad, escrita al revés.', ecuacion: [{ sup: [BA('2'), EX('3')] }, ' = ', NU('8'), SEP, { sub: ['log', BA('2')] }, ' ', NU('8'), ' = ', EX('3')] },
      { titulo: 'Quién es quién', texto: ['El número pequeño de abajo es la base. El que va al lado se llama argumento: es el número que se quiere obtener. Lo que sale es siempre un exponente. Si no se escribe la base, es 10.'], ecuacion: C('log 100 = 2') },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Elige m y n. La tabla muestra M = 2ᵐ, N = 2ⁿ y su producto, cada uno con su logaritmo en base 2.',
      mision: { texto: 'Haz que el producto M · N valga 64, con M y N distintos.', logrado: v => v.m + v.n === 6 && v.m !== v.n, bien: 'Listo: los dos exponentes suman 6, y ese es el logaritmo de 64.', pista: 'Mira la última columna. ¿Qué exponente lleva 2 para dar 64?' },
      voz: 'Mira la columna de la derecha cuando multiplicas.',
      leyenda: [{ s: EX('log₂'), t: 'el exponente que lleva el 2' }, { s: 'M', t: '2 elevado a m' }, { s: 'N', t: '2 elevado a n' }],
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-o', min: 0, max: 5, paso: 1, inicio: 3, decimales: 0 },
        { id: 'n', etiqueta: 'n', color: 'c-o', min: 0, max: 5, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: {
        columnas: COL2, colorCol: CC2,
        filas: [['M = ' + f(2 ** v.m), `2${SUP(v.m)}`, f(v.m)], ['N = ' + f(2 ** v.n), `2${SUP(v.n)}`, f(v.n)], [{ t: 'M · N = ' + f(2 ** (v.m + v.n)), fuerte: true }, `2${SUP(v.m + v.n)}`, { t: f(v.m + v.n), fuerte: true, color: 'o' }]],
        separador: { fila: 2 }, alt: `M = ${2 ** v.m}, N = ${2 ** v.n}, su producto ${2 ** (v.m + v.n)} y sus logaritmos en base 2`,
      }, estado: {} }),
      lectura: v => [{ sub: ['log', BA('2')] }, ' ', NU(f(2 ** (v.m + v.n))), ' = ', EX(f(v.m)), ' + ', EX(f(v.n)), ' = ', EX(f(v.m + v.n))],
      minimo: 3,
    },
    predice: {
      pregunta: ['Ya sabes que ', { sub: ['log', '2'] }, ' 8', ' = 3. ¿Cuánto vale ', { sub: ['log', '2'] }, '(8 + 8)', '?'],
      datos: [DD.log, '2² = 4 y 2³ = 8'].map(C),
      voz: 'Mira bien qué operación hay dentro del paréntesis.',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'reparte', texto: '6', error: 'AL10', siFuera: 'Bien recordar que hay sumas de logaritmos. Pero 3 + 3 = 6 es el logaritmo del producto, 8 · 8 = 64. Aquí adentro hay una suma: 16.' },
        { id: 'igual', texto: '3', error: 'TAL-LOG-IGUAL', siFuera: 'Bien ver que el 8 tiene logaritmo 3. Pero al sumarle otro 8 el número cambia a 16, y necesita otro exponente.' },
        { id: 'numero', texto: '16', error: 'EL1', siFuera: 'Bien la suma: 8 + 8 = 16. Pero ese es el número, y se pide el exponente que lleva 2 para darlo.' },
      ],
      dibujo: { datos: { columnas: COL2, colorCol: CC2, filas: [['8', '2³', '3'], [{ t: '8 + 8', fuerte: true }, '?', '?']], separador: { fila: 1 }, alt: '8 es 2 al cubo y su logaritmo es 3; falta el de 8 + 8' }, estado: {} },
      revelar: { datos: { columnas: COL2, colorCol: CC2, filas: [['8', '2³', '3'], [{ t: '8 + 8 = 16', fuerte: true }, '2⁴', { t: '4', fuerte: true, color: 'o' }], ['8 · 8 = 64', '2⁶', '6']], separador: { fila: 1 }, alt: '8 + 8 = 16 es 2 a la 4; 8 por 8 = 64 es 2 a la 6' }, estado: {} },
      coincide: 'Coincide: 8 + 8 = 16, que es 2 elevado a 4. El 6 sería del producto.',
      noCoincide: 'Revisemos: primero se hace la suma, 16. Y 16 es 2 elevado a 4: el logaritmo es 4.',
    },
    mira: {
      haz: ['Multiplica 8 por 8', 'Ahora suma 8 y 8', 'Busca el exponente de 16'],
      datos: { columnas: COL2, colorCol: CC2,
        filas: [['8', '2³', '3'], [{ t: '8 · 8 = 64', desde: 1 }, { t: '2³ · 2³ = 2⁶', desde: 1 }, { t: '3 + 3 = 6', desde: 2, color: 'o' }], [{ t: '8 + 8 = 16', desde: 3 }, { t: '2⁴', desde: 3 }, { t: '4', desde: 4, color: 'o', fuerte: true }]],
        separador: { fila: 1 }, alt: 'El logaritmo del producto 64 es 3 + 3; el de la suma 16 es 4' },
      voz: 'Primero la multiplicación; después, la suma.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El logaritmo de 8 es 3 porque 2 elevado a 3 da 8. Es un exponente.', ecuacion: EC('2^{3} = 8', 'log_{2} 8 = 3') },
        { estado: { corte: 2 }, texto: 'Al multiplicar dos potencias de 2, los exponentes se suman. Por eso el logaritmo de un producto es una suma.', ecuacion: EC('log_{2} (8 · 8) = 3 + 3 = 6') },
        { estado: { corte: 3 }, texto: 'Sumar los números es otra cosa. No hay regla que reparta: primero se hace la suma.', ecuacion: EC('8 + 8 = 16') },
        { estado: { corte: 4 }, texto: 'Después se busca el exponente de 16. Sale 4, no 6.', ecuacion: EC('2^{4} = 16', 'log_{2} 16 = 4') },
      ],
    },
    regla: {
      texto: 'El logaritmo es el exponente que lleva la base para dar un número. Por eso repite lo que hacen los exponentes: el logaritmo de un producto es una suma, el de un cociente es una resta, y el exponente de una potencia baja a multiplicar. Para el logaritmo de una suma no hay atajo: primero se suma.',
      ecuacion: EC('log_{2} (8 · 4) = 3 + 2 = 5', 'log_{2} (8 ÷ 4) = 3 − 2 = 1', 'log_{2} (8^{4}) = 4 · 3 = 12'),
      condicion: 'la base es positiva y distinta de 1, los números son positivos y todos los logaritmos tienen la misma base. Si las bases son distintas, los exponentes no se pueden sumar.',
      voz: '¿A qué exponente? Esa es la pregunta.',
      dibujo: { pieza: 'alg-tabla', datos: { columnas: COL2, colorCol: CC2, filas: [['8', '2³', '3'], ['4', '2²', '2'], [{ t: '8 · 4 = 32', fuerte: true }, '2⁵', { t: '3 + 2 = 5', fuerte: true, color: 'o' }]], separador: { fila: 2 }, alt: '8 es 2 al cubo, 4 es 2 al cuadrado y 32 es 2 a la quinta: 3 + 2 = 5' }, estado: {} },
    },
    mundo: MUNDO_2,
    resuelve: { generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { voz: '¿Qué exponente lleva la base para dar ese número?', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: el número e (el año partido) ----------
  // Cambia: en cuántas partes se capitaliza el año · Permanece: el 100 % anual · Progresa: el factor (1 + 1/n)ⁿ · Se reserva:
  // lo que pasa con n enorme (la predicción) · Debe verse: el factor crece cada vez menos y se acerca a 2,718…
  // Sin arrastre: n es una elección entre cinco frecuencias; la tabla no tiene qué agarrar.
  const N_OPC = [1, 2, 4, 12, 365];
  const factor = n => (1 + 1 / n) ** n;
  const NOMBRE = { 1: 'una vez', 2: 'cada semestre', 4: 'cada trimestre', 12: 'cada mes', 365: 'cada día' };
  const soles = v => `S/ ${f(v)}`;
  function casoLn(r) {
    const p = r.ent(2, 9), q = r.ent(2, 7), v = r.variante % 3; if (p === q) return null;
    if (v === 2) {
      return { pregunta: `¿Cuánto vale ln (1/e^{${p}})?`, datos: [DD.ln, DD.negativo],
        ops: opciones(f(-p), mal('signo', f(p), 'TAL-LOG-NEG', `ver el exponente ${p}`, 'la potencia está abajo en la fracción, y eso le pone un menos'), mal('fraccion', `1/${p}`, 'TAL-LOG-FRAC', `ver el exponente ${p}`, 'es la potencia la que está abajo, no el exponente'), mal('e', `−${p}e`, 'TAL-E-INVERSA', `hallar el exponente −${p}`, 'ln ya deshizo la e: no queda ninguna')),
        sol: ['Se escribe como potencia de e: su exponente es la respuesta.', `1 ÷ e^{${p}} = e^{−${p}}`, `ln (e^{−${p}}) = −${p}`],
        pasos: [P('pide', `Piden un logaritmo de base e: ¿qué exponente lleva e para dar ese número?`), P('regla', 'Una potencia que está abajo se escribe arriba con exponente negativo.', `1 ÷ e^{${p}} = e^{−${p}}`), P('cuentas', 'ln devuelve ese exponente.', `ln (e^{−${p}}) = −${p}`), P('sentido', 'Sale negativo porque el número es menor que 1. El número de adentro, en cambio, es positivo.')],
        resp: EX(f(-p)), _v: { tipo: 'ln', V: [-p] } };
    }
    const suma = v === 0, V = suma ? p + q : p - q, o2 = suma ? '·' : '÷';
    return { pregunta: `¿Cuánto vale ln (e^{${p}} ${o2} e^{${q}})?`, datos: [DD.ln, DD.lnprop],
      ops: opciones(f(V), mal('mult', suma ? f(p * q) : frac(p, q), 'AL31', 'usar los dos exponentes', `el ln de un ${suma ? 'producto suma' : 'cociente resta'} los exponentes`), mal('e', `e${SUP(V)}`, 'EL1', `${suma ? 'sumar' : 'restar'} los exponentes`, 'ese es el número, y ln da solo el exponente'), mal('uno', f(p), 'EL2', `ver que ln del primero es ${p}`, 'falta el otro número'), mal('signo', f(suma ? p - q : p + q), 'TAL-LOG-SIGNO', 'separar en dos logaritmos', `un ${suma ? 'producto suma' : 'cociente resta'} los exponentes`)),
      sol: [`ln devuelve el exponente de cada potencia de e, y ${suma ? 'el producto los suma' : 'el cociente los resta'}.`, `${p} ${suma ? '+' : '−'} ${q} = ${f(V)}`],
      pasos: [P('pide', 'Piden un logaritmo de base e. Se escribe ln y funciona como cualquier otro logaritmo.'), P('regla', `El logaritmo de un ${suma ? 'producto es una suma' : 'cociente es una resta'}.`, `ln (e^{${p}}) ${suma ? '+' : '−'} ln (e^{${q}})`), P('cuentas', 'Cada ln devuelve el exponente de su e.', `${p} ${suma ? '+' : '−'} ${q} = ${f(V)}`), P('sentido', `Se comprueba juntando antes las potencias: da e elevado a ${f(V)}, y su exponente es ${f(V)}.`)],
      resp: EX(f(V)), _v: { tipo: 'ln', V: [p, suma ? q : -q] } };
  }
  function casoDeshacer(r) {
    const p = r.ent(2, 9), k = r.ent(2, 3), q = r.ent(2, 9), v = r.variante % 2;
    if (v === 0) {
      return { pregunta: `¿Cuánto vale e^{${k} · ln ${p}}?`, datos: [DD.ln, DD.pote],
        ops: opciones(f(p ** k), mal('mult', f(k * p), 'TAL-E-INVERSA', 'deshacer el ln con la e', `el ${k} que multiplica al logaritmo sube como exponente de ${p}, no lo multiplica`), mal('suma', f(p + k), 'EL7', 'deshacer el ln con la e', `el ${k} no se suma a ${p}: sube como exponente`), mal('sin-k', f(p), 'TAL-LOG-IGUAL', 'deshacer el ln con la e', `se perdió el ${k}, que sube como exponente`), mal('vuelta', f(k ** p), 'TAL-E-VUELTA', `usar una potencia con ${k} y ${p}`, `quedaron al revés: ${p} es la base`)),
        sol: [`El ${k} sube como exponente de ${p}; después, e y ln se deshacen.`, `${k} · ln ${p} = ln (${p}^{${k}})`, `${p}^{${k}} = ${f(p ** k)}`],
        pasos: [P('pide', 'Piden una potencia de e que tiene un logaritmo arriba.'), P('regla', `ln ${p} es el exponente que lleva e para dar ${p}. Por eso e elevado a ln ${p} da ${p}. Pero aquí hay un ${k} delante.`), P('cuentas', `Primero subo ese ${k}.`, `${k} · ln ${p} = ln (${p}^{${k}})`), P('cuentas', 'Ahora la e deshace al ln.', `${p}^{${k}} = ${f(p ** k)}`), P('sentido', `Con ${k === 2 ? 'dos veces' : 'tres veces'} ese exponente, el ${p} aparece ${k} veces como factor.`)],
        resp: SA(f(p ** k)), _v: { tipo: 'deshacer', p, k } };
    }
    return { pregunta: `¿Cuánto vale e^{ln ${p}} + ln (e^{${q}})?`, datos: [DD.ln],
      ops: opciones(f(p + q), mal('mult', f(p * q), 'AL31', `hallar ${p} y ${q}`, 'entre los dos hay una suma, no un producto'), mal('uno', f(p), 'TAL-E-UNO-SOLO', `ver que la potencia vale ${p}`, `falta el segundo término, que vale ${q}`), mal('unos', '2', 'EL13', 'ver que e y ln se deshacen', `aquí quedan ${p} y ${q}, no dos veces 1`)),
      sol: ['La e y el ln se deshacen en los dos términos.', `${p} + ${q} = ${f(p + q)}`],
      pasos: [P('pide', 'Piden una suma de dos términos. Los miro por separado.'), P('regla', `ln ${p} es el exponente que lleva e para dar ${p}. Si se eleva e a ese exponente, sale ${p}.`, `e^{ln ${p}} = ${p}`), P('regla', `En el otro, ln pregunta qué exponente tiene la e. Está a la vista.`, `ln (e^{${q}}) = ${q}`), P('cuentas', 'Sumo.', `${p} + ${q} = ${f(p + q)}`)],
      resp: SA(f(p + q)), _v: { tipo: 'deshacerSuma', p, q } };
  }
  const PER = { 2: ['cada semestre', 'semestre'], 4: ['cada trimestre', 'trimestre'] };
  function casoPartes(r) {
    const [tasa, n] = [[10, 2], [40, 4], [60, 2], [20, 4], [100, 2], [20, 2], [100, 4], [40, 2]][(r.variante + 5 * r.ent(0, 1)) % 8], C0 = r.uno([1000, 2000, 4000, 5000, 10000]), i = tasa / n, V = C0 * (1 + i / 100) ** n;
    if (Math.abs(V * 100 - Math.round(V * 100)) > 1e-6) return null;
    const fac = f(1 + i / 100);
    return { pregunta: `${soles(C0)} ganan ${tasa} % anual, y el interés se capitaliza ${PER[n][0]}. ¿Cuánto hay al final de un año?`, datos: [DD.partes, `Un año tiene ${n} ${PER[n][1]}s`],
      ops: opciones(soles(V), mal('simple', soles(C0 * (1 + tasa / 100)), 'TAL-E-DOS', `sumar el ${tasa} % del año`, `así se capitaliza una sola vez, y aquí se hace ${n} veces`), mal('entera', soles(C0 * (1 + tasa / 100) ** n), 'TAL-E-TASA', `capitalizar ${n} veces`, `en cada parte se usó todo el ${tasa} %, y le toca solo ${f(i)} %`), mal('menos', soles(C0 * (1 + i / 100) ** (n - 1)), 'TAL-EXP-CONTEO', `usar ${f(i)} % en cada parte`, `se capitalizó ${n - 1 === 1 ? '1 vez' : `${n - 1} veces`}, y en el año son ${n}`)),
      sol: [`A cada ${PER[n][1]} le toca ${f(i)} %, y eso se repite ${n} veces.`, `${tasa} ÷ ${n} = ${f(i)}`, `${f(C0)} · ${fac}^{${n}} = ${f(V)}`],
      pasos: [P('pide', 'Piden el total después de un año, con el interés sumado al capital varias veces.'), P('regla', `La tasa es de todo el año. Como el año va en ${n} partes, a cada una le toca una parte de la tasa.`, `${tasa} ÷ ${n} = ${f(i)}`), P('regla', `Ganar ${f(i)} % es quedarse con lo que había y ${f(i)} % más: se multiplica por ${fac}.`), P('cuentas', `Se repite ${n} veces en el año.`, `${f(C0)} · ${fac}^{${n}} = ${f(V)}`), P('sentido', `Con una sola capitalización habría ${soles(C0 * (1 + tasa / 100))}. Sale algo más, porque el interés de cada parte también gana interés.`)],
      resp: SA(soles(V)), _v: { tipo: 'partes', C0, tasa, n } };
  }
  function casoContinuo(r) {
    const [tasa, t, e] = r.uno([[5, 20, 1], [10, 10, 1], [20, 5, 1], [4, 25, 1], [8, 25, 2], [10, 20, 2], [20, 10, 2], [5, 40, 2]]), C0 = r.uno([1000, 2000, 3000, 5000]), E = e === 1 ? 2.718 : 7.389, V = Math.round(C0 * E);
    return { pregunta: `${soles(C0)} ganan ${tasa} % anual, capitalizando sin parar. ¿Cuánto hay, más o menos, después de ${t} años?`, datos: [DD.continuo, DD.e],
      ops: opciones(soles(V), mal('simple', soles(C0 * (1 + e)), 'TAL-E-DOS', `multiplicar ${tasa} % por ${t} años`, 'así el interés nunca gana interés'), mal('interes', soles(V - C0), 'TAL-E-SOLO-INTERES', `usar ${e === 1 ? 'e' : 'e²'}`, 'eso es solo lo que se ganó, sin el dinero del inicio'), e === 2 ? mal('sin-t', soles(C0 * 2.718), 'TAL-E-EXPONENTE', 'usar e', `el exponente es ${f(tasa / 100)} por ${t}, que da 2, y se usó 1`) : mal('doble', soles(C0 * 7.389), 'TAL-E-EXPONENTE', 'usar e', `el exponente es ${f(tasa / 100)} por ${t}, que da 1, y se usó 2`)),
      sol: ['El exponente es la tasa por el tiempo.', `${f(tasa / 100)} · ${t} = ${e}`, `${f(C0)} · ${f(E, 3)} = ${f(V)}`],
      pasos: [P('pide', `Piden el total después de ${t} años.`), P('datos', `La tasa se escribe como número: ${tasa} % es ${f(tasa / 100)}.`), P('regla', 'Capitalizar sin parar da una potencia de e. Su exponente es la tasa por los años.', `${f(tasa / 100)} · ${t} = ${e}`), P('cuentas', `Uso el valor de ${e === 1 ? 'e' : 'e²'}.`, `${f(C0)} · ${f(E, 3)} = ${f(V)}`), P('sentido', `Con interés simple habría ${soles(C0 * (1 + e))}. La diferencia es interés que ganó interés.`)],
      resp: SA(soles(V)), _v: { tipo: 'continuo', C0, tasa, t } };
  }
  const TIPOS3 = [casoLn, casoDeshacer, casoPartes, casoContinuo];
  const EJEMPLOS_3 = [
    ej(1, 'El exponente de e', '¿Cuánto vale ln (e^{5})?', [DD.ln], [['Se pide el exponente que lleva e para dar e⁵.', 'ln (e^{5}) = 5']], EX('5')),
    ej(1, 'Dos valores para recordar', '¿Cuánto vale ln e + ln 1?', [DD.ln, DD.cero], [['La e elevada a 1 da e, y elevada a 0 da 1.', 'ln e = 1', 'ln 1 = 0']], EX('1')),
    ej(1, 'La e deshace al ln', '¿Cuánto vale e^{ln 12}?', [DD.ln], [['ln 12 es el exponente que lleva e para dar 12. Al elevar e a ese exponente, sale 12.']], SA('12')),
    ej(1, 'El año en dos partes', 'S/ 1 gana 100 % al año, en dos partes de 6 meses. ¿Cuánto hay al final del año?', ['En cada parte se gana el 50 % de lo que hay'], [['Cada parte multiplica por 1,5, y son dos.', '1,5 · 1,5 = 2,25']], SA('S/ 2,25'), { figura: OBJ('anio', { n: 2, pide: true }) }),
    ej(1, 'Más grande o más chico', '¿Qué número es mayor: e o 3?', ['e ≈ 2,718'], [['Se comparan los decimales: 2,718 no llega a 3.']], NU('3')),
    ej(2, 'Un cociente con e', '¿Cuánto vale ln (e^{9} ÷ e^{4})?', [DD.lnprop, DD.ln], [['El ln de un cociente es una resta.', 'ln (e^{9}) − ln (e^{4})'], ['Cada ln devuelve su exponente.', '9 − 4 = 5']], EX('5')),
    ej(2, 'Una raíz de e', '¿Cuánto vale ln √(e)?', [DD.ln, 'La raíz cuadrada de a es a elevado a 1/2'], [['Se escribe como potencia de e.', '√(e) = e^{1/2}'], ['ln da ese exponente.', 'ln √(e) = {1|2}']], EX('1/2')),
    ej(2, 'Seis meses y seis meses', 'S/ 2000 ganan 20 % anual, capitalizado cada semestre. ¿Cuánto hay al final del año?', [DD.partes], [['A cada semestre le toca 10 %: se multiplica por 1,1.', '2000 · 1,1^{2}'], ['Se hace la potencia y después el producto.', '1,1^{2} = 1,21', '2000 · 1,21 = 2420']], SA('S/ 2420')),
    ej(2, 'Capitalizar sin parar', 'S/ 1000 ganan 5 % anual, capitalizando sin parar. ¿Cuánto hay, más o menos, en 20 años?', [DD.continuo, DD.e], [['El exponente es la tasa por los años.', '0,05 · 20 = 1'], ['Queda e elevado a 1.', '1000 · 2,718 = 2718']], SA('S/ 2718')),
    ej(2, 'Juntar dos ln', 'Escribe como un solo logaritmo: ln 6 + ln 5.', [DD.lnprop], [['La suma de logaritmos de la misma base es el logaritmo del producto.', 'ln 6 + ln 5 = ln (6 · 5)']], EX('ln 30')),
    ej(3, 'El tope del año', 'S/ 5000 ganan 100 % en un año, capitalizado en n partes. Si n crece sin parar, ¿a qué total se acerca?', ['El factor del año es (1 + 1/n) elevado a n', DD.e], [['Al crecer n, el factor del año se acerca a e.', '5000 · 2,718 = 13 590'],
      ['La **A** capitaliza una sola vez. La **B** lo hace en dos partes. La **D** usa e² y la **E** redondea e a 3.']], SA('S/ 13 590'), { alt: ['S/ 10 000', 'S/ 11 250', 'S/ 13 590', 'S/ 36 945', 'S/ 15 000'], L: 'C' }),
    ej(3, 'La e y dos logaritmos', '¿Cuánto vale e^{ln 2 + ln 7}?', [DD.lnprop, DD.ln], [['La suma de logaritmos se junta en uno.', 'ln 2 + ln 7 = ln 14'], ['La e deshace al ln.', 'e^{ln 14} = 14'],
      ['La **B** suma 2 + 7. La **C** eleva 2 a la 7. La **D** resta 7 − 2. La **E** eleva 7 al cuadrado.']], SA('14'), { alt: ['14', '9', '128', '5', '49'], L: 'A' }),
    ej(3, 'Hallar el tiempo', 'El dinero crece según M = C · e^{0,1t}, con t en años. Si ln 2 ≈ 0,69, ¿en cuántos años se duplica?', ['M es el dinero a los t años; C, el del inicio', 'Si dos números positivos son iguales, sus ln son iguales'], [['Duplicarse es que M sea 2C. La C se cancela.', 'e^{0,1t} = 2'], ['Se toma ln a los dos lados.', '0,1t = 0,69', 't = 6,9'],
      ['La **A** usa 1 entre 0,1: ahí se multiplica por e. La **C** divide 2 entre 0,1. La **D** multiplica 0,69 · 0,1. La **E** toma ln 2 como respuesta.']], EX('6,9 años'), { alt: ['10 años', '6,9 años', '20 años', '0,069 años', '0,69 años'], L: 'B' }),
    ej(3, 'Más partes, ¿cuánto más?', 'S/ 100 ganan 40 % anual. ¿Cuánto más se gana capitalizando cada semestre que una sola vez al año?', [DD.partes], [['Una sola vez, se multiplica por 1,4.', '100 · 1,4 = 140'], ['Cada semestre, dos veces por 1,2.', '100 · 1,2^{2} = 144', '144 − 140 = 4'],
      ['La **A** cree que da lo mismo. La **B** compara un semestre con el inicio. La **C** da lo ganado con dos partes. La **D** usa 40 % en cada semestre: 196 − 140.']], SA('S/ 4'), { alt: ['S/ 0', 'S/ 20', 'S/ 44', 'S/ 56', 'S/ 4'], L: 'E' }),
    ej(3, 'Un ln dentro de una potencia', '¿Cuánto vale e^{3 · ln 2} − ln (e^{2})?', [DD.ln, DD.pote], [['El 3 sube como exponente del 2.', 'e^{ln 8} = 8'], ['El otro término es su exponente.', '8 − 2 = 6'],
      ['La **A** multiplica 3 · 2 y resta 2. La **B** olvida restar. La **C** suma en vez de restar. La **E** pierde el 3: 2 − 2.']], SA('6'), { alt: ['4', '8', '10', '6', '0'], L: 'D' }),
  ];
  // «En el mundo» 3: Google Inc., formulario S-1 del 29 abr 2004 en la SEC (EE. UU.), abierto el 23 dic 2026: «Proposed Maximum
  // Aggregate Offering Price … $2,718,281,828». Cuenta propia: e ≈ 2,718281828.
  const MUNDO_3 = {
    hecho: 'Google escondió el número e en un trámite',
    parrafos: ['En abril de 2004, Google presentó los papeles para vender acciones en la bolsa por primera vez. En uno de los cuadros había que escribir cuánto dinero esperaba reunir como máximo.',
      ['La empresa no puso una cifra redonda, sino esta: ', { linea: ['2 718 281 828 dólares'] }, 'Son las diez primeras cifras del número e, que empieza 2,718281828, escritas sin la coma. Quien conoce ese número lo reconoce apenas ve cómo empieza la cifra.']],
    pregunta: { texto: 'Esa cifra es e multiplicado por una potencia de 10. ¿Por cuál, más o menos?',
      opciones: [{ id: 'c', texto: '10⁹, mil millones', correcta: true },
        { id: 'diez', texto: '10¹⁰, diez mil millones', error: 'TAL-MUNDO-CIFRAS', siFuera: 'Bien contar diez cifras. Pero la primera queda antes de la coma: la coma se corre nueve lugares, no diez.' },
        { id: 'seis', texto: '10⁶, un millón', error: 'TAL-MUNDO-MILLON', siFuera: 'Bien ver que son millones. Pero son 2718 millones: hacen falta tres lugares más.' }],
      porque: 'De 2,718281828 a 2 718 281 828 la coma avanza nueve lugares. Cada lugar multiplica por 10.' },
    fuente: 'Google Inc., formulario S-1 de abril de 2004, archivo de la SEC de Estados Unidos (sec.gov).',
    voz: 'Esto pasó de verdad: diez cifras de e en un documento serio.',
  };
  const TABLA_E = (filas, alt) => ({ columnas: ['n', 'al final (S/)'], colorCol: ['o', 'i'], filas, alt });
  const numeroE = {
    id: 'numero-e',
    titulo: 'El número e aparece solo',
    pregunta: '¿Hasta dónde se llega si el interés se suma cada vez más seguido?',
    temas: ['El número e'],
    pieza: 'alg-tabla',
    aprendizaje: 'El número e es la base que aparece cuando algo crece y se capitaliza sin parar; ln es su logaritmo.',
    actividad: 'Partir el año en más pedazos y mirar cuánto gana el total.',
    lee: { tarjetas: [
      { titulo: 'Interés que gana interés', texto: 'Guardas S/ 100 en una caja de ahorros al 10 % anual. Al año hay S/ 110. Capitalizar es sumar ese interés al dinero, para que desde ahí también gane interés.', ecuacion: EC('100 · 1,1 = 110'), pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'anio', n: 1, factor: '× 1,1' }, estado: {} } },
      { titulo: 'El año en partes', texto: 'El interés se puede sumar una vez al año o en partes. Si la tasa anual r se reparte en n partes, a cada parte le toca r/n. Con 10 % en dos semestres, le toca 5 % a cada uno.', ecuacion: EC('100 · 1,05 · 1,05 = 110,25'), pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'anio', n: 2, factor: '× 1,05' }, estado: {} } },
      { titulo: 'Un caso exagerado', texto: 'Ningún banco paga 100 % al año. Pero con esa tasa la cuenta queda muy limpia: cada parte suma 1/n de lo que hay. Vamos a usarla con S/ 1.', ecuacion: C('cada parte: × (1 + {1|n})') },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'S/ 1 gana 100 % al año, en n partes: cada parte suma 1/n de lo que hay. Elige n y mira el total.',
      mision: { texto: 'Haz que el total pase de S/ 2,70.', logrado: v => factor(v.n) > 2.7, bien: 'Listo: hizo falta sumar el interés muchísimas veces.', pista: 'Prueba con más partes. Fíjate cuánto gana el total en cada salto.' },
      voz: 'Creo que repartir más ayuda. ¿Cuánto más?',
      leyenda: [{ s: EX('n'), t: 'en cuántas partes va el año' }, { s: SA('al final'), t: 'lo que hay después de un año' }],
      controles: [{ id: 'n', etiqueta: 'n', opciones: N_OPC.map(n => ({ valor: n, texto: `${n} (${NOMBRE[n]})` })) }],
      dibujo: v => ({ datos: TABLA_E(N_OPC.filter(n => n <= v.n).map(n => [f(n), { t: f(factor(n), 4), fuerte: n === v.n, color: n === v.n ? 'i' : undefined }]), `Con n = ${v.n}, S/ 1 se vuelve S/ ${f(factor(v.n), 4)}`), estado: {} }),
      lectura: v => [{ sup: [`(1 + 1/${v.n})`, EX(v.n)] }, v.n < 4 ? ' = ' : ' ≈ ', SA(f(factor(v.n), 4))],
      minimo: 4,
    },
    predice: {
      pregunta: ['Si n crece sin parar (cada hora, cada segundo…), ¿qué pasa con (1 + 1/n)ⁿ?'],
      datos: ['Con n = 12 da 2,6130', 'Con n = 365 da 2,7146'].map(C),
      voz: 'Compara cuánto ganó el total en los últimos saltos.',
      opciones: [
        { id: 'c', texto: 'Se acerca a 2,718…', correcta: true },
        { id: 'infinito', texto: 'Crece sin tope', error: 'TAL-E-INFINITO', siFuera: 'Bien ver que siempre sube. Pero cada vez sube menos: de n = 365 a un millón de partes gana menos de 0,01.' },
        { id: 'uno', texto: 'Se acerca a 1, porque 1/n se achica', error: 'TAL-E-UNO', siFuera: 'Bien ver que 1/n se achica. Pero el exponente crece a la vez: son más y más factores, y el total no baja.' },
        { id: 'dos', texto: 'Se queda en 2', error: 'TAL-E-DOS', siFuera: 'Bien recordar que con n = 1 da 2. Pero repartir en más partes siempre da algo más, porque el interés gana interés.' },
      ],
      dibujo: { datos: TABLA_E([['365', f(factor(365), 4)], ['1 000 000', '?']], 'Con n = 365 da 2,7146; con un millón, por ver'), estado: {} },
      revelar: { datos: TABLA_E([['365', f(factor(365), 4)], ['1 000 000', { t: f(factor(1e6), 4), fuerte: true, color: 'i' }], ['sin fin', { t: f(Math.E, 5) + '…', fuerte: true }]], 'Con un millón da 2,7183, casi el número e'), estado: {} },
      coincide: `Coincide: con un millón de partes da ${f(factor(1e6), 4)}. Sube, pero ya casi no se mueve.`,
      noCoincide: `Revisemos: con un millón de partes da ${f(factor(1e6), 4)}. Sube cada vez menos y se acerca a 2,718…`,
    },
    mira: {
      haz: ['Parte el año en 10 y en 100', 'Llega hasta un millón', 'Ponle nombre'],
      datos: { columnas: ['n', '(1 + 1/n)ⁿ', 'gana'], colorCol: ['o', 'i'],
        filas: [1, 10, 100, 1000, 1e6].map((n, k, l) => [f(n), { t: f(factor(n), 4), desde: k + 1 }, { t: k ? '+ ' + f(Math.round(factor(n) * 1e4) / 1e4 - Math.round(factor(l[k - 1]) * 1e4) / 1e4, 4) : '', desde: k + 1 }]),
        alt: 'Tabla de (1 + 1/n) a la n para n = 1, 10, 100, 1000 y un millón: se acerca a 2,7183' },
      voz: 'Fíjate en cuánto gana el total en cada salto.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con una sola parte, el 100 % se suma una vez y el dinero se duplica.', ecuacion: ['(1 + 1)¹ = 2'] },
        { estado: { corte: 3 }, texto: 'Con 10 partes el total sube bastante. Con 100 sube otra vez, pero mucho menos.', ecuacion: EC(`${f(factor(10), 4)} − 2 = ${f(Math.round(factor(10) * 1e4) / 1e4 - 2, 4)}`, `${f(factor(100), 4)} − ${f(factor(10), 4)} = ${f(Math.round(factor(100) * 1e4) / 1e4 - Math.round(factor(10) * 1e4) / 1e4, 4)}`) },
        { estado: { corte: 5 }, texto: 'De mil partes a un millón casi no cambia. Hay más factores, pero cada uno está más cerca de 1: las dos cosas se compensan.', ecuacion: [`${f(factor(1000), 4)}`, ' → ', `${f(factor(1e6), 4)}`] },
        { estado: { corte: 5 }, texto: 'Ese número al que se acerca se llama e. No termina ni se repite, como π. El logaritmo que tiene a e como base se escribe ln.', ecuacion: EC('e ≈ 2,71828', 'ln e = 1') },
      ],
    },
    regla: {
      texto: 'Con 100 % anual repartido en n partes, el dinero se multiplica en el año por (1 + 1/n)ⁿ. Al crecer n, ese factor no crece sin tope: se acerca a e, que vale unos 2,718. El logaritmo de base e se llama logaritmo natural y se escribe ln. Como tienen la misma base, e y ln se deshacen.',
      ecuacion: EC('e ≈ 2,718', 'ln (e^{3}) = 3', 'e^{ln 5} = 5'),
      condicion: 'la tasa es 100 % y el año se parte sin fin. Con otra tasa anual r, escrita como decimal (10 % es 0,1), y t años, el dinero se multiplica por e elevado a r · t.',
      voz: 'ln pregunta: ¿e elevado a cuánto?',
      dibujo: { pieza: 'alg-tabla', datos: TABLA_E([['1', '2'], ['12', f(factor(12), 4)], ['365', f(factor(365), 4)], ['1 000 000', { t: f(factor(1e6), 4), fuerte: true, color: 'i' }]], 'Al crecer n, el total de S/ 1 se acerca a 2,718'), estado: {} },
    },
    mundo: MUNDO_3,
    resuelve: { generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { voz: 'Mira primero qué piden: un exponente de e o un total de dinero.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: la función logarítmica (ida y vuelta) ----------
  // Cambia: la base b y la altura y · Permanece: el espejo y = x · Progresa: el par (y; bʸ) y su reflejo (bʸ; y) · Se
  // reserva: el dominio con algo restado adentro (la predicción) · Debe verse: la curva del logaritmo nunca pisa el eje y.
  // Ventana con la misma escala en los dos ejes (el plano de «ejes» mide 254 × 170): así y = x queda a 45° y se ve el reflejo.
  const VENT4 = [-3, 9, -3, 5];
  const NUM = (B, e) => pot(B, e);
  function casoCorte(r) {
    const B = r.uno([2, 3, 5, 10]), corr = r.variante % 2 === 0;
    if (corr) {
      const p = r.noCero(-7, 7), X = 1 - p; if (p === 1) return null;
      return { pregunta: `¿En qué punto corta al eje x la gráfica de y = log_{${B}} (${xp(p)})?`, datos: ['En el eje x, la altura y vale 0', DD.uno],
        ops: opciones(par(X, 0), mal('cero', par(-p, 0), 'TAL-LOG-CERO', 'buscar un x especial', 'ahí el argumento vale 0, y el logaritmo vale 0 cuando el argumento es 1'), mal('uno', par(1, 0), 'TAL-LOG-UNO', `recordar que log 1 es 0`, `el que tiene que valer 1 es todo el argumento, ${xp(p)}, no x`), mal('signo', par(1 + p, 0), 'AL28', 'igualar el argumento a 1', `al despejar, el ${f(Math.abs(p))} pasa con el signo contrario`)),
        sol: ['El logaritmo vale 0 cuando su argumento es 1.', `${xp(p)} = 1`, `x = ${f(X)}`],
        pasos: [P('pide', 'Piden el punto donde la curva toca el eje x. Ahí la altura es 0.', `log_{${B}} (${xp(p)}) = 0`), P('regla', `¿Qué número tiene logaritmo 0? El que sale de elevar ${B} a 0.`, `${B}^{0} = 1`), P('cuentas', 'Entonces el argumento completo vale 1. Despejo.', `${xp(p)} = 1`, `x = ${f(X)}`), P('sentido', `Compruebo: con x = ${f(X)}, el argumento es 1 y el logaritmo, 0. El punto es ${par(X, 0)}.`)],
        dib: FIG(xx => logB(B)(xx + p), [X - 4, X + 8, -4, 4], [{ x: X, y: 0, rotulo: par(X, 0) }], { alt: `Gráfica del logaritmo de base ${B} de ${xp(p)}, que corta al eje x en ${f(X)}` }),
        resp: par(X, 0), _v: { tipo: 'corte', B, p, k: 0 } };
    }
    const k = r.uno([-3, -2, -1, 1, 2, 3]), X = NUM(B, -k); if (B === 10 && Math.abs(k) > 2) return null;
    return { pregunta: `¿Para qué valor de x la función y = ${f(k)} + log_{${B}} x vale 0?`, datos: [DD.log, DD.negativo],
      ops: opciones(X, mal('signo', NUM(B, k), 'TAL-LOG-SIGNO', `usar una potencia de ${B}`, `al despejar, el logaritmo vale ${f(-k)}, no ${f(k)}`), mal('mult', f(-k * B), 'TAL-EXP-MULT', `despejar ${f(-k)}`, `ese número es el exponente de ${B}, no un factor`), mal('uno', '1', 'TAL-LOG-UNO', 'recordar que log 1 es 0', `al logaritmo todavía se le ${k > 0 ? 'suma' : 'resta'} ${f(Math.abs(k))}`)),
      sol: [`Se despeja el logaritmo y se escribe como potencia.`, `log_{${B}} x = ${f(-k)}`, `x = ${B}^{${f(-k)}} = ${X}`],
      pasos: [P('pide', 'Piden el x que hace cero la salida.', `${f(k)} + log_{${B}} x = 0`), P('cuentas', 'Dejo solo el logaritmo.', `log_{${B}} x = ${f(-k)}`), P('regla', `Un logaritmo es un exponente: ese ${f(-k)} es el exponente de ${B}.`, `x = ${B}^{${f(-k)}}`), P('sentido', `x vale ${X}. Es positivo, como todo número que se pone en un logaritmo.`)],
      resp: EN(X), _v: { tipo: 'corte', B, p: 0, k } };
  }
  function casoDominio(r) {
    const m = r.variante % 2 === 0 ? r.uno([1, 2, 3, 5]) : r.uno([-1, -2, -3]), a = r.noCero(-6, 6), p = -m * a, B = r.uno([2, 3, 5, 10]), der = m > 0, bien = der ? dcha(a) : izq(a), arg = m < 0 ? `${f(p)} − ${m === -1 ? '' : f(-m)}x` : lin(m, p); if (m < 0 && p < 0) return null;
    return { pregunta: `¿Cuál es el dominio de y = log_{${B}} (${arg})?`, datos: [DD.arg, DD.intervalo],
      ops: opciones(bien, mal('cerrado', der ? `[${f(a)}; +∞⟩` : `⟨−∞; ${f(a)}]`, 'TAL-LOG-CERO', `hallar el borde ${f(a)}`, `con x = ${f(a)} el argumento vale 0, y el logaritmo de 0 no existe`),
        mal('vuelta', der ? izq(a) : dcha(a), 'TAL-LOG-SENTIDO', `hallar el borde ${f(a)}`, `de ese lado el argumento es negativo`), mal('signo', der ? dcha(-a) : izq(-a), 'AL28', 'pedir un argumento positivo', `el argumento vale 0 en x = ${f(a)}, no en ${f(-a)}`)),
      sol: ['El argumento tiene que ser mayor que 0.', `${arg} > 0`, `x ${der ? '>' : '<'} ${f(a)}`],
      pasos: [P('pide', 'Piden el dominio: todas las x con las que ese logaritmo existe.'), P('regla', `Ninguna potencia de ${B} da 0 ni un negativo. Por eso el argumento tiene que ser positivo.`, `${arg} > 0`), P('cuentas', m < 0 ? 'Despejo x. Al dividir entre un negativo, la desigualdad se da vuelta.' : 'Despejo x.', ...(Math.abs(m) !== 1 || m < 0 ? [`${m === -1 ? '−' : f(m)}x > ${f(-p)}`] : []), `x ${der ? '>' : '<'} ${f(a)}`),
        P('sentido', `Pruebo x = ${f(der ? a + 1 : a - 1)}: el argumento vale ${f(Math.abs(m))}, positivo. En x = ${f(a)} vale 0: ese borde no entra.`)],
      dib: FIG(xx => logB(B)(m * xx + p), [a - 6, a + 6, -4, 4], [], { curvas: [{ puntos: [[a, -4], [a, 4]], discontinua: true }, { puntos: muestra(xx => logB(B)(m * xx + p), a - 6, a + 6, -4, 4, 480), color: 'i' }], alt: `Logaritmo de base ${B} de ${arg}: solo hay curva a la ${der ? 'derecha' : 'izquierda'} de x = ${f(a)}` }),
      resp: DO(bien), _v: { tipo: 'dominio', m, p } };
  }
  function casoReflejo(r) {
    const B = r.uno([2, 3, 4, 5, 10]), e = r.uno([-2, -1, 2, 3]), N = NUM(B, e); if (B === 10 && e === 3) return null;
    const directo = r.variante % 2 === 0, bien = directo ? `(${N}; ${f(e)})` : `(${f(e)}; ${N})`, vuelta = directo ? `(${f(e)}; ${N})` : `(${N}; ${f(e)})`;
    const fun = directo ? `y = log_{${B}} x` : `y = ${B}^{x}`, dada = directo ? `y = ${B}^{x}` : `y = log_{${B}} x`;
    return { pregunta: `La gráfica de ${dada} pasa por ${vuelta}. ¿Qué punto está, por eso, en la gráfica de ${fun}?`, datos: ['Las dos funciones son inversas: una deshace a la otra', DD.inversas],
      ops: opciones(bien, mal('igual', vuelta, 'TAL-INV-IGUAL', 'usar los números del punto dado', 'en la inversa la entrada y la salida se intercambian'),
        mal('signo', directo ? `(−${N}; ${f(e)})` : `(${f(-e)}; ${N})`, 'TAL-INV-SIGNO', directo ? 'intercambiar los números' : 'usar los números del punto', directo ? 'el intercambio no cambia signos, y un logaritmo no recibe negativos' : 'el intercambio no cambia signos'),
        mal('rec', directo ? `(${NUM(B, -e)}; ${f(e)})` : `(${f(e)}; ${NUM(B, -e)})`, 'TAL-INV-RECIPROCO', directo ? 'poner el exponente como altura' : 'poner el exponente como entrada', `inversa no quiere decir 1 entre el número`)),
      sol: ['En la inversa, la entrada y la salida se intercambian.', `${B}^{${f(e)}} = ${N}`, `log_{${B}} ${/\//.test(N) ? `(${N})` : N} = ${f(e)}`],
      pasos: [P('pide', `Piden un punto de ${directo ? 'la función logarítmica' : 'la función exponencial'} a partir de uno de su inversa.`), P('datos', 'El punto dado dice qué entra y qué sale.', directo ? `${B}^{${f(e)}} = ${N}` : `log_{${B}} ${/\//.test(N) ? `(${N})` : N} = ${f(e)}`), P('regla', 'La inversa hace el camino de vuelta: entra lo que antes salía.'), P('cuentas', 'Escribo la misma igualdad al revés.', directo ? `log_{${B}} ${/\//.test(N) ? `(${N})` : N} = ${f(e)}` : `${B}^{${f(e)}} = ${N}`), P('sentido', `El punto es ${bien}. En el plano, los dos puntos son reflejo uno del otro en la recta y = x.`)],
      resp: bien, _v: { tipo: 'reflejo', B, punto: directo ? [B ** e, e] : [e, B ** e], directo } };
  }
  function casoDoble(r) {
    const a = r.ent(-5, 3), b = a + r.ent(3, 8), v = r.variante % 3; if (!a || !b) return null;
    if (v === 0) {
      const bien = entre(a, b);
      return { pregunta: `¿Cuál es el dominio de y = log (${xm(a)}) + log (${f(b)} − x)?`.replace(`${f(b)} − x`, b < 0 ? `−x − ${f(-b)}` : `${f(b)} − x`), datos: [DD.arg, 'Los dos logaritmos tienen que existir a la vez'],
        ops: opciones(bien, mal('primero', dcha(a), 'TAL-DOM-UNO', `ver que x es mayor que ${f(a)}`, 'falta el segundo logaritmo, que pone otro borde'), mal('segundo', izq(b), 'TAL-DOM-UNO', `ver que x es menor que ${f(b)}`, 'falta el primer logaritmo, que pone otro borde'), mal('cerrado', `[${f(a)}; ${f(b)}]`, 'TAL-LOG-CERO', 'hallar los dos bordes', 'en cada borde un argumento vale 0, y el logaritmo de 0 no existe')),
        sol: ['Los dos argumentos tienen que ser positivos a la vez.', `x > ${f(a)}`, `x < ${f(b)}`],
        pasos: [P('pide', 'Piden las x con las que existen los dos logaritmos, porque se suman.'), P('regla', 'Pido que cada argumento sea mayor que 0.', `${xm(a)} > 0`, `${b < 0 ? `−x − ${f(-b)}` : `${f(b)} − x`} > 0`), P('cuentas', 'Despejo x en cada una.', `x > ${f(a)}`, `x < ${f(b)}`), P('sentido', `Sirven las que cumplen las dos: las que están entre ${f(a)} y ${f(b)}, sin los bordes.`)],
        resp: DO(bien), _v: { tipo: 'doble', v, a, b } };
    }
    const bien = v === 1 ? `[${f(a)}; ${f(b)}⟩` : `⟨${f(a)}; ${f(b)}]`, R = v === 1 ? xm(a) : (b < 0 ? `−x − ${f(-b)}` : `${f(b)} − x`), L = v === 1 ? (b < 0 ? `−x − ${f(-b)}` : `${f(b)} − x`) : xm(a);
    return { pregunta: `¿Cuál es el dominio de y = √(${R}) + log (${L})?`, datos: [DD.arg, DD.raiz],
      ops: opciones(bien, mal('cruzado', v === 1 ? `⟨${f(a)}; ${f(b)}]` : `[${f(a)}; ${f(b)}⟩`, 'TAL-DOM-CRUCE', 'hallar los dos bordes', 'la raíz sí acepta 0 y el logaritmo no, y aquí se cambiaron'), mal('cerrado', `[${f(a)}; ${f(b)}]`, 'TAL-LOG-CERO', 'hallar los dos bordes', `en x = ${f(v === 1 ? b : a)} el argumento del logaritmo vale 0, y eso no se puede`), mal('abierto', entre(a, b), 'TAL-RAIZ-CERO', 'hallar los dos bordes', `en x = ${f(v === 1 ? a : b)} la raíz es de 0, y la raíz de 0 sí existe`)),
      sol: ['La raíz acepta 0 y el logaritmo no.', `${R} ≥ 0`, `${L} > 0`, `${v === 1 ? `${f(a)} ≤ x < ${f(b)}` : `${f(a)} < x ≤ ${f(b)}`}`],
      pasos: [P('pide', 'Piden las x con las que existen la raíz y el logaritmo a la vez.'), P('regla', 'Lo de adentro de la raíz tiene que ser 0 o más. El argumento del logaritmo, mayor que 0.', `${R} ≥ 0`, `${L} > 0`), P('cuentas', 'Despejo x en cada una.', v === 1 ? `x ≥ ${f(a)}` : `x ≤ ${f(b)}`, v === 1 ? `x < ${f(b)}` : `x > ${f(a)}`), P('sentido', `Quedan las que cumplen las dos. El borde de la raíz entra y el del logaritmo no.`)],
      resp: DO(bien), _v: { tipo: 'doble', v, a, b } };
  }
  const TIPOS4 = [casoCorte, casoDominio, casoReflejo, casoDoble];
  const EJEMPLOS_4 = [
    ej(1, 'Una salida', 'Si f(x) = log_{3} x, ¿cuánto vale f(27)?', [DD.log], [['¿A qué exponente se eleva 3 para dar 27?', '3^{3} = 27']], SA('3')),
    ej(1, 'La inversa', '¿Cuál es la función inversa de y = 5^{x}?', ['La inversa hace el camino de vuelta'], [['La exponencial recibe el exponente y da el número. La vuelta recibe el número y da el exponente.']], ['y = ', { sub: ['log', BA('5')] }, ' ', EN('x')]),
    ej(1, 'El camino de vuelta', 'En la máquina 3^{x} entra 2 y sale 9. ¿Qué sale de la máquina log_{3} si entra 9?', ['Las dos máquinas son inversas'], [['La segunda deshace a la primera: devuelve lo que entró.', 'log_{3} 9 = 2']], SA('2'), { figura: OBJ('vuelta', { b: 3, entra: '2', sale: '9', vuelve: '?' }) }),
    ej(1, '¿Existe o no existe?', '¿Existe log_{2} (−8)?', [DD.signo], [['Haría falta un exponente que lleve 2 a −8. Ninguna potencia de 2 es negativa.']], 'No existe en los reales'),
    ej(1, 'Dónde corta', '¿En qué punto corta al eje x la gráfica de y = log_{6} x?', ['En el eje x, la altura es 0'], [['El logaritmo es 0 cuando el argumento es 1.', '6^{0} = 1']], '(1; 0)'),
    ej(2, 'Un dominio con resta', '¿Cuál es el dominio de y = log_{5} (x − 7)?', [DD.arg], [['Se pide que el argumento sea positivo.', 'x − 7 > 0', 'x > 7']], DO('⟨7; +∞⟩')),
    ej(2, 'La x con menos', '¿Cuál es el dominio de y = log (10 − 2x)?', [DD.arg], [['El argumento, mayor que 0.', '10 − 2x > 0'], ['Al dividir entre −2, la desigualdad se da vuelta.', '−2x > −10', 'x < 5']], DO('⟨−∞; 5⟩')),
    ej(2, 'Subir la curva', '¿Para qué valor de x la función y = 3 + log_{2} x vale 0?', [DD.log, DD.negativo], [['Se deja solo el logaritmo.', 'log_{2} x = −3'], ['Ese −3 es el exponente de 2.', 'x = 2^{−3} = {1|8}']], EN('1/8')),
    ej(2, 'La base por un punto', 'La gráfica de y = log_{b} x pasa por (64; 3). ¿Cuánto vale b?', [DD.log], [['El punto dice que el logaritmo de 64 es 3.', 'b^{3} = 64'], ['El número que da 64 al cubo es 4.', 'b = 4']], BA('4')),
    ej(2, 'Hallar una inversa', '¿Cuál es la inversa de y = 2^{x} − 5?', ['Para hallar la inversa se despeja x y se intercambian las letras'], [['Se deja sola la potencia.', 'y + 5 = 2^{x}'], ['El exponente es un logaritmo. Al final se intercambian las letras.', 'x = log_{2} (y + 5)', 'y = log_{2} (x + 5)']], ['y = ', { sub: ['log', BA('2')] }, ' (', EN('x'), ' + 5)']),
    ej(3, 'Raíz y logaritmo juntos', '¿Cuántos enteros hay en el dominio de y = √(9 − x) + log (x − 4)?', [DD.arg, DD.raiz], [['La raíz acepta 0; el logaritmo, no.', '9 − x ≥ 0', 'x − 4 > 0'], ['Quedan las x mayores que 4 y hasta 9.', '4 < x ≤ 9'],
      ['Los enteros son 5, 6, 7, 8 y 9. La **A** quita el 9. La **B** cuenta también el 4. La **C** quita los dos bordes y uno más. La **E** cuenta hasta 9 desde el 1.']], '5', { alt: ['4', '6', '3', '5', '9'], L: 'D' }),
    ej(3, 'Un dominio con cuadrado', '¿Cuál es el dominio de y = log (x² − 9)?', [DD.arg], [['El argumento, positivo.', 'x² − 9 > 0', '(x − 3)(x + 3) > 0'], ['El producto es positivo fuera de las raíces −3 y 3.'],
      ['La **A** toma lo que está entre las raíces. La **C** olvida los negativos, como x = −4. La **D** deja entrar los bordes. La **E** solo pide que x no sea 3 ni −3.']], DO('⟨−∞; −3⟩ ∪ ⟨3; +∞⟩'), { alt: ['⟨−3; 3⟩', '⟨−∞; −3⟩ ∪ ⟨3; +∞⟩', '⟨3; +∞⟩', '⟨−∞; −3] ∪ [3; +∞⟩', 'ℝ − {−3; 3}'], L: 'B' }),
    ej(3, 'Un logaritmo dentro de otro', '¿Cuál es el dominio de y = log_{2} (log_{3} x)?', [DD.arg, DD.sube], [['El de adentro tiene que ser positivo, no solo existir.', 'log_{3} x > 0'], ['Eso pasa cuando x es mayor que 3⁰.', 'x > 1'],
      ['La **A** solo pide que exista el de adentro. La **B** deja entrar el 1. La **C** usa la base 3 como borde. La **D** usa 2 · 3.']], DO('⟨1; +∞⟩'), { alt: ['⟨0; +∞⟩', '[1; +∞⟩', '⟨3; +∞⟩', '⟨6; +∞⟩', '⟨1; +∞⟩'], L: 'E' }),
    ej(3, 'Reconocer la curva', 'Una gráfica y = log_{b} (x + p) corta al eje x en 3 y pasa por (6; 2). ¿Cuánto vale b?', [DD.uno, DD.log], [['En x = 3 el argumento vale 1.', '3 + p = 1', 'p = −2'], ['En x = 6 el argumento es 4 y el logaritmo, 2.', 'b^{2} = 4', 'b = 2'],
      ['La **B** divide 6 entre 2 y olvida p. La **C** toma el argumento como base. La **D** es la x del punto. La **E** es el argumento al cuadrado.']], BA('2'), { alt: ['2', '3', '4', '6', '16'], L: 'A' }),
    ej(3, 'La inversa y su dominio', 'La función es y = 3^{x} + 4. ¿Cuál es el dominio de su inversa?', ['El dominio de la inversa es el rango de la función', DD.signo], [['La potencia toma todos los valores positivos.', '3^{x} > 0'], ['Al sumar 4, la salida es mayor que 4.', 'y > 4'],
      ['La **A** da el dominio de la función. La **B** olvida el + 4. La **D** cambia el signo del borde. La **E** deja entrar el 4.']], DO('⟨4; +∞⟩'), { alt: ['ℝ', '⟨0; +∞⟩', '⟨4; +∞⟩', '⟨−4; +∞⟩', '[4; +∞⟩'], L: 'C' }),
  ];
  // «En el mundo» 4: Guinness World Records, «Microsoft lab sets new record for the world's quietest place», 2 oct 2015, abierto
  // el 23 dic 2026: «average background noise reading of an unimaginably quiet -20.35 dBA». Definición de decibel: 10 · log₁₀
  // (I ÷ I₀). Cuenta propia: 10 · log (1/100) = −20.
  const MUNDO_4 = {
    hecho: 'Hay un cuarto que mide unos −20 decibeles',
    parrafos: ['En 2015, un laboratorio de Microsoft, en Estados Unidos, entró a los récords Guinness como el lugar más silencioso del mundo. El ruido de fondo midió unos −20 decibeles, y eso parece imposible. ¿Cómo va a haber en un cuarto menos que nada de sonido?',
      ['Los decibeles salen de un logaritmo que compara el sonido con uno de referencia, casi el más débil que se oye. Aquí el sonido es 100 veces más débil que ese: ', { linea: ['10 · ', { sub: ['log', '10'] }, ' (1/100) = −20'] }, 'Sí hay sonido, porque el argumento, 1/100, es positivo; lo negativo es solo el logaritmo.']],
    pregunta: { texto: 'Con 10 · log₁₀ (sonido ÷ referencia), ¿cuántos decibeles tiene un sonido igual al de referencia?',
      opciones: [{ id: 'c', texto: '0', correcta: true },
        { id: 'diez', texto: '10', error: 'TAL-LOG-UNO', siFuera: 'Bien ver que la división da 1. Pero el logaritmo de 1 es 0, no 1, y 10 por 0 es 0.' },
        { id: 'nada', texto: 'No existe, porque no hay sonido', error: 'TAL-LOG-CERO', siFuera: 'Bien pensar en un sonido muy débil. Pero sí hay sonido, igual al de referencia: el argumento es 1, no 0.' }],
      porque: 'Al dividir dos cantidades iguales sale 1, y el logaritmo de 1 es 0. Cero decibeles no es cero sonido.' },
    fuente: 'Guinness World Records, el lugar más silencioso del mundo, 2015 (guinnessworldrecords.com).',
    voz: 'Esto pasa de verdad: el resultado puede ser negativo.',
  };
  const VENT_P4 = [-4, 8, -4, 4];
  const logaritmica = {
    id: 'logaritmica',
    titulo: 'La función logarítmica',
    pregunta: '¿Qué función hace el camino de vuelta de una exponencial?',
    temas: ['Función logarítmica'],
    pieza: 'ejes',
    aprendizaje: 'La función logarítmica es la inversa de la exponencial: recibe el número y devuelve el exponente.',
    actividad: 'Mover un punto de la exponencial y seguir a su reflejo.',
    lee: { tarjetas: [
      { titulo: 'Dos máquinas que se deshacen', texto: 'Una máquina recibe un exponente y da la potencia: entra 3, sale 8. Otra hace el camino de vuelta: entra 8 y devuelve 3. Si las pones en fila, sale lo mismo que entró. Una es la inversa de la otra.', pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'vuelta' }, estado: {} } },
      { titulo: 'La segunda tiene nombre', texto: C('La máquina de vuelta es la función logarítmica. Su entrada, x, es el número. Su salida, y, es el exponente. Desde aquí cada color sigue a su letra: naranja para x, turquesa para y. Las dos igualdades dicen lo mismo.'), ecuacion: EC('y = log_{2} x', '2^{y} = x') },
      { titulo: 'El espejo', texto: C('Cada punto de la exponencial tiene su pareja con los números cambiados de lugar. Por eso las dos gráficas son reflejo una de la otra en la recta y = x.'), pieza: 'alg-tabla', dibujo: { datos: { columnas: ['en y = 2ˣ', 'en y = log₂ x'], filas: [['(1; 2)', '(2; 1)'], ['(2; 4)', '(4; 2)'], ['(3; 8)', '(8; 3)']], alt: 'Tres puntos de 2 elevado a x y sus parejas en el logaritmo de base 2' }, estado: {} } },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: C('La línea cortada es y = bˣ; la llena, y = log_{b} x. Elige b y cambia la altura y del punto de la curva llena.'),
      mision: { texto: 'Haz que el logaritmo valga −1 cuando x es 1/3.', logrado: v => v.b === '3' && v.y === -1, bien: 'Listo: x sigue siendo positivo; lo negativo es la altura.', pista: '1/3 es una potencia. ¿De qué base, y con qué exponente?' },
      voz: 'Busca si la curva llena llega a pisar el eje vertical.',
      leyenda: [{ s: x, t: 'el número que recibe el logaritmo' }, { s: y, t: 'el exponente que devuelve' }, { s: bb, t: 'la base de las dos' }],
      controles: [
        { id: 'b', etiqueta: 'b', opciones: ['2', '3'].map(t => ({ valor: t, texto: t })), inicio: '2' },
        { id: 'y', etiqueta: 'y', color: 'c-i', min: -2, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => {
        const B = BASES[v.b], X = B ** v.y, cabe = X <= 9, [a, b, c, d] = VENT4;
        return { datos: ejesBase(a, b, c, d, { curvas: [{ puntos: [[-3, -3], [5, 5]], discontinua: true }, { puntos: muestra(expB(B), a, b, c, d), color: 'f', discontinua: true }, { puntos: muestra(logB(B), 0.01, b, c, d, 400), color: 'i' }],
          puntos: cabe ? [...(X <= d ? [{ x: v.y, y: X, color: 'f', abierto: true }] : []), { x: X, y: v.y, color: 'i', rotulo: `(${NUM(B, v.y)}; ${f(v.y)})`, guias: true }] : [],
          alt: `Las gráficas de ${v.b} elevado a x y del logaritmo de base ${v.b}, reflejadas en la recta y = x` }), estado: {} };
      },
      lectura: v => { const N = NUM(BASES[v.b], v.y); return [{ sup: [BA(v.b), SA(f(v.y))] }, ' = ', EN(N), ', así que ', { sub: ['log', BA(v.b)] }, ' ', EN(/\//.test(N) ? `(${N})` : N), ' = ', SA(f(v.y))]; },
      minimo: 4,
      arrastres: [{ id: 'altura', etiqueta: 'punto de la curva del logaritmo', color: 'c-i',
        donde: v => { const g = lienzo(...VENT4), X = BASES[v.b] ** v.y; return { x: g.X(Math.min(X, 9)), y: g.Y(v.y) }; },
        mover: pt => ({ y: ajusta(lienzo(...VENT4).aY(pt.y), 1, -2, 3) }) }],
    },
    predice: {
      pregunta: ['¿Cuál es el dominio de ', y, ' = ', { sub: ['log', '2'] }, '(', x, ' − 3)', '?'],
      datos: ['Dominio: las x con las que la salida existe', DD.intervalo].map(C),
      voz: 'Prueba con varios números: el 2, el 3, el 4.',
      opciones: [
        { id: 'c', texto: '⟨3; +∞⟩', correcta: true },
        { id: 'cerrado', texto: '[3; +∞⟩', error: 'TAL-LOG-CERO', siFuera: 'Bien ver que todo empieza en 3. Pero con x = 3 queda log₂ 0, y ninguna potencia de 2 da 0: el 3 no entra.' },
        { id: 'izq', texto: '⟨−3; +∞⟩', error: 'AL28', siFuera: 'Bien pedir algo positivo. Pero x − 3 vale 0 en x = 3, no en −3. Con x = 0 quedaría log₂ (−3), que no existe.' },
        { id: 'todo', texto: 'ℝ', error: 'AL32', siFuera: 'Bien recordar que 2ˣ acepta cualquier número. Pero su inversa recibe lo que 2ˣ produce, y eso siempre es positivo.' },
      ],
      dibujo: { datos: ejesBase(...VENT_P4, { alt: 'Plano vacío para log en base 2 de x − 3' }), estado: {} },
      revelar: { datos: ejesBase(...VENT_P4, { curvas: [{ puntos: [[3, -4], [3, 4]], discontinua: true }, { puntos: muestra(u => logB(2)(u - 3), 3, 8, -4, 4, 500), color: 'i' }], puntos: [{ x: 4, y: 0, color: 'i', rotulo: '(4; 0)', desvio: [12, 24] }], alt: 'La curva de log en base 2 de x − 3 existe solo a la derecha de x = 3' }), estado: {} },
      coincide: 'Coincide: lo de adentro, x − 3, tiene que ser mayor que 0.',
      noCoincide: 'Revisemos: 2 elevado a algo nunca da 0 ni un negativo. Por eso x − 3 tiene que ser mayor que 0.',
    },
    mira: {
      haz: ['Prueba con x = 3', 'Traza la curva'],
      datos: ejesBase(...VENT_P4, {
        curvas: [{ puntos: [[3, -4], [3, 4]], discontinua: true, desde: 2 }, { puntos: muestra(u => logB(2)(u - 3), 3, 8, -4, 4, 500), color: 'i', desde: 3 }],
        puntos: [{ x: 4, y: 0, color: 'i', desde: 1 }, { x: 5, y: 1, color: 'i', desde: 1 }, { x: 7, y: 2, color: 'i', desde: 1 }],
        alt: 'log en base 2 de x − 3: puntos (4; 0), (5; 1) y (7; 2), con una vertical en x = 3' }),
      voz: 'Vamos de derecha a izquierda, hasta que falle.',
      pasos: [
        { estado: { corte: 1 }, texto: C('La función es y = log_{2} (x − 3). Con x = 7, 5 y 4, lo de adentro vale 4, 2 y 1. Son potencias de 2: el logaritmo existe.'), ecuacion: EC('log_{2} 4 = 2', 'log_{2} 2 = 1', 'log_{2} 1 = 0') },
        { estado: { corte: 2 }, texto: C('Con x = 3, adentro queda 0. Ninguna potencia de 2 da 0. Con x menor que 3 queda un negativo, y tampoco hay.'), ecuacion: EC('3 − 3 = 0') },
        { estado: { corte: 3 }, texto: C('Entonces el argumento tiene que ser mayor que 0. La curva baja sin parar cerca de x = 3, pero no toca esa recta: es su asíntota.'), ecuacion: EC('x − 3 > 0', 'x > 3') },
      ],
    },
    regla: {
      texto: 'La función logarítmica es la inversa de la exponencial de la misma base: sus gráficas son reflejo una de la otra en la recta y = x. Como una potencia de base positiva siempre es positiva, el argumento tiene que ser mayor que 0. La salida, en cambio, puede ser cualquier número real. Todas estas curvas pasan por (1; 0).',
      ecuacion: [y, ' = ', { sub: ['log', bb] }, ' ', x, SEP, { sup: [bb, y] }, ' = ', x, SEP, x, ' > 0'],
      condicion: 'b es positivo y distinto de 1. Si adentro hay una expresión, el que tiene que ser mayor que 0 es todo el argumento, no solo x.',
      voz: 'Adentro, positivo; afuera, cualquiera.',
      dibujo: FIG(null, VENT4, [{ x: 1, y: 0, rotulo: '(1; 0)' }, { x: 4, y: 2, rotulo: '(4; 2)', guias: true }], { curvas: [{ puntos: [[-3, -3], [5, 5]], discontinua: true, rotulo: 'y = x' },
        { puntos: muestra(expB(2), ...VENT4), discontinua: true, rotulo: '2ˣ', en: [-3, 0.5] }, { puntos: muestra(logB(2), 0.01, 9, -3, 5, 400), color: 'i', rotulo: 'log₂ x' }],
        alt: 'Las gráficas de 2 elevado a x y del logaritmo de base 2, reflejadas en la recta y = x; la del logaritmo pasa por (1; 0) y (4; 2)' }),
    },
    mundo: MUNDO_4,
    resuelve: { generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { voz: 'Piensa qué recibe y qué devuelve cada función.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: hallar el exponente que falta (y revisar) ----------
  // Cambia: la altura c en 2ˣ = c · Permanece: la curva y = 2ˣ · Progresa: el corte y su x · Se reserva: el valor que no sirve
  // en una ecuación con dos logaritmos (la predicción) · Debe verse: el corte existe aunque x no sea entero.
  // Dos representaciones a propósito: el juego resuelve 2ˣ = c en la gráfica; predecir y «Mira» revisan valores en una
  // tabla, porque revisar es una lista de pruebas.
  function casoMismaBase(r) {
    const [c, p, q] = r.uno([[2, 1, 4], [2, 1, 5], [2, 1, 6], [3, 1, 3], [3, 1, 4], [5, 1, 3], [2, 2, 6], [2, 3, 6], [3, 2, 6], [2, 2, 4], [3, 2, 4], [5, 1, 2], [2, 3, 3], [10, 1, 3], [10, 1, 4]]), a = r.noCero(-5, 6), neg = r.variante % 2 === 1, B = c ** p, e = (neg ? -1 : 1) * q / p, N = neg ? `1/${f(c ** q)}` : f(c ** q), X = e - a; if (!X || c ** q > 10000) return null;
    return { pregunta: `Resuelve ${B}^{${xp(a)}} = ${N}.`, datos: [DD.igualar, ...(neg ? [DD.negativo] : p > 1 ? [DD.potpot] : [])],
      ops: opciones(`x = ${f(X)}`, mal('sin-despejar', `x = ${f(e)}`, 'TAL-EC-DESPEJE', `hallar el exponente ${f(e)}`, `ese es todo el exponente, ${xp(a)}, y falta despejar x`), mal('signo', `x = ${f(e + a)}`, 'AL28', 'igualar los exponentes', `el ${f(Math.abs(a))} pasa con el signo contrario`), neg ? mal('sin-menos', `x = ${f(-e - a)}`, 'TAL-LOG-NEG', `escribir ${f(c ** q)} como potencia de ${B}`, 'el número está abajo en la fracción: el exponente lleva menos') : mal('div', `x = ${frac(c ** q, B)}`, 'EL14', `usar la base ${B}`, `se dividió entre ${B}, y ${B} es la base de una potencia, no un factor`), mal('contar', `x = ${f(X + 1)}`, 'TAL-LOG-CONTEO', `buscar una potencia de ${B}`, `se contó un factor de más`)),
      sol: ['Los dos lados se escriben con la misma base y se igualan los exponentes.', `${N} = ${B}^{${f(e)}}`, `${xp(a)} = ${f(e)}`, `x = ${f(X)}`],
      pasos: [P('pide', 'Piden el x que está en el exponente.'), P('datos', `${N} también es una potencia de ${B}.`, `${B}^{${f(e)}} = ${N}`), P('regla', 'Dos potencias de la misma base son iguales solo si sus exponentes son iguales.', `${xp(a)} = ${f(e)}`), P('cuentas', 'Despejo.', `x = ${f(X)}`), P('sentido', `Compruebo en la ecuación: el exponente queda ${f(e)}, y ${B} elevado a eso da ${N}.`)],
      resp: EX(`x = ${f(X)}`), _v: { tipo: 'mismaBase', B, a, N: c ** (neg ? -q : q), X } };
  }
  function casoLogLineal(r) {
    const B = r.uno([2, 3, 4, 5, 10]), k = r.ent(2, 4), m = r.uno([1, 2, 3, 4, 5]), p = r.noCero(-9, 9), N = B ** k, X = (N - p) / m; if (N > 1000 || !Number.isInteger(X) || !X) return null;
    return { pregunta: `Resuelve log_{${B}} (${lin(m, p)}) = ${k}.`, datos: ['log_{b} N = k dice lo mismo que bᵏ = N'],
      ops: opciones(`x = ${f(X)}`, mal('mult', `x = ${frac(B * k - p, m)}`, 'TAL-EXP-MULT', 'quitar el logaritmo', `${B} se eleva a ${k}, no se multiplica por ${k}`), mal('sin-log', `x = ${frac(k - p, m)}`, 'EL14', 'despejar en orden', `el logaritmo no se puede borrar: hay que elevar ${B} a ${k}`), mal('signo', `x = ${frac(N + p, m)}`, 'AL28', `hallar ${f(N)}`, `el ${f(Math.abs(p))} pasa con el signo contrario`), mal('vuelta', `x = ${frac(k ** B - p, m)}`, 'TAL-E-VUELTA', 'escribir una potencia', `la base es ${B} y el exponente es ${k}, y quedaron al revés`)),
      sol: ['El logaritmo se escribe como potencia.', `${lin(m, p)} = ${B}^{${k}}`, `${lin(m, p)} = ${f(N)}`, `x = ${f(X)}`],
      pasos: [P('pide', 'Piden el x que está dentro del logaritmo.'), P('regla', `El logaritmo es un exponente: ${B} elevado a ${k} da todo el argumento.`, `${lin(m, p)} = ${B}^{${k}}`), P('cuentas', 'Hago la potencia y despejo.', `${lin(m, p)} = ${f(N)}`, ...(m > 1 ? [`${m}x = ${f(N - p)}`] : []), `x = ${f(X)}`), P('sentido', `Reviso en la ecuación: el argumento queda ${f(N)}, que es positivo. El valor sirve.`)],
      resp: EN(`x = ${f(X)}`), _v: { tipo: 'logLineal', B, k, m, p, X } };
  }
  const SUMAS = [];
  for (const B of [2, 3, 4, 5, 6, 10]) for (let k = 1; k <= 4; k++) { const N = B ** k; if (N < 200) for (let d = 1; d < 30; d++) for (let a = 1; a * a < N; a++) if (a * (a + d) === N) for (const h of [0, 1, 2, -1, -2]) SUMAS.push([B, k, d, a, h]); }
  function casoLogSuma(r) {
    // log_B (x − h) + log_B (x − h + d) = k: el argumento chico vale a (sirve) o −(a + d) (no sirve).
    const [B, k, d, a, h] = r.uno(SUMAS), X = a + h, Y = -(a + d) + h, u = xm(h), w = xm(h - d), N = B ** k, L = t => (/ /.test(t) ? `(${t})` : t); if (!X || X === -Y) return null;
    const s1 = -(2 * h - d), prod = h * (h - d), lineal = (N - s1 + 0) / 2, cuad = `x²${s1 ? ` ${s1 < 0 ? '−' : '+'} ${Math.abs(s1) === 1 ? '' : f(Math.abs(s1))}x` : ''}${mas(prod)}`;
    return { pregunta: `¿Qué valores de x cumplen log_{${B}} ${L(u)} + log_{${B}} ${L(w)} = ${k}?`, datos: [DD.prod, DD.arg],
      ops: opciones(`Solo ${f(X)}`, mal('dos', `${f(X)} y ${f(Y)}`, 'EL5', 'hallar los dos valores', `con x = ${f(Y)} los argumentos son negativos, y esos logaritmos no existen`), mal('mala', `Solo ${f(Y)}`, 'EL5', 'ver que uno de los dos no sirve', `el que falla es este: deja argumentos negativos`), mal('lineal', `Solo ${f(lineal, 1)}`, 'AL10', `usar que ${B} elevado a ${k} es ${f(N)}`, 'la suma de logaritmos multiplica los argumentos, no los suma')),
      sol: ['Se juntan en un producto y se revisa cada valor en la ecuación original.', `${L(u)}${L(w) === 'x' ? ' · x' : /^\(/.test(L(w)) ? L(w) : ` · ${L(w)}`} = ${f(N)}`, `x = ${f(X)}`, `x = ${f(Y)} no sirve`],
      pasos: [P('pide', 'Piden los x que cumplen la ecuación tal como está escrita, con los dos logaritmos.'), P('regla', 'La suma de logaritmos es el logaritmo del producto. Lo escribo como potencia.', `${L(u)}${/^\(/.test(L(w)) ? L(w) : ` · ${L(w)}`} = ${B}^{${k}}`), P('cuentas', 'Desarrollo y factorizo.', `${cuad} = ${f(N)}`, `(${xm(X)})(${xm(Y)}) = 0`), P('cuentas', `Los candidatos son ${f(X)} y ${f(Y)}. Reviso cada uno en los argumentos.`, `x = ${f(X)}: ${f(a)} y ${f(a + d)}`, `x = ${f(Y)}: ${f(-(a + d))} y ${f(-a)}`), P('sentido', `Con ${f(Y)} los dos argumentos son negativos: esos logaritmos no existen. Solo sirve ${f(X)}.`)],
      resp: EN(`Solo ${f(X)}`), _v: { tipo: 'logSuma', B, k, h, d, X } };
  }
  function casoSustituir(r) {
    const B = r.uno([2, 2, 3, 5]), p = r.ent(1, B === 2 ? 4 : 2), u1 = B ** p, neg = r.variante % 2 === 0, q = r.ent(0, p - 1), u2 = neg ? -r.ent(1, 5) : B ** q, S = u1 + u2, Q = u1 * u2; if (!S || Math.abs(Q) > 130) return null;
    const mid = `${S > 0 ? '−' : '+'} ${Math.abs(S) === 1 ? '' : `${f(Math.abs(S))} · `}`, bien = neg ? `Solo x = ${p}` : `x = ${q} y x = ${p}`;
    return { pregunta: `¿Qué valores de x cumplen ${f(B * B)}^{x} ${mid}${B}^{x} ${signo(Q)} = 0?`, datos: [`${f(B * B)}ˣ es el cuadrado de ${B}ˣ`, DD.signo],
      ops: opciones(bien, ...(neg ? [
        mal('u', `x = ${f(u1)} y x = ${f(u2)}`, 'EL1', 'factorizar', `esos son los valores de ${B}ˣ, y falta hallar x`), mal('u-uno', `Solo x = ${f(u1)}`, 'EL1', `descartar el negativo`, `${f(u1)} es el valor de ${B}ˣ, y falta el exponente`), mal('dos', `x = ${p} y x = ${f(u2)}`, 'EL5', `hallar x = ${p}`, `el otro valor, ${f(u2)}, es de ${B}ˣ, y ninguna potencia de ${B} es negativa`)] : [
        mal('u', `x = ${f(u2)} y x = ${f(u1)}`, 'EL1', 'factorizar', `esos son los valores de ${B}ˣ, y falta hallar cada exponente`), mal('uno', `Solo x = ${p}`, 'TAL-EC-UNA', `hallar x = ${p}`, `${B}ˣ también puede valer ${f(u2)}, y ese da otra solución`), mal('neg', `x = ${f(-q)} y x = ${f(-p)}`, 'AL28', 'hallar los exponentes', `los factores se anulan en ${f(u2)} y ${f(u1)}, que son positivos`), mal('otra', `Solo x = ${q}`, 'TAL-EC-UNA', `hallar x = ${q}`, `${B}ˣ también puede valer ${f(u1)}, y ese da otra solución`)])),
      sol: [`Con u = ${B}ˣ queda una ecuación de segundo grado.`, `(${`u ${menos(u1)}`})(${`u ${menos(u2)}`}) = 0`, `${B}^{x} = ${f(u1)}`, neg ? `${B}^{x} = ${f(u2)} no se puede` : `${B}^{x} = ${f(u2)}`],
      pasos: [P('pide', 'Piden x, pero la incógnita aparece en dos potencias distintas.'), P('datos', `Las dos son de la misma familia: ${f(B * B)}ˣ es el cuadrado de ${B}ˣ. Llamo u a ${B}ˣ.`, `u² ${S > 0 ? '−' : '+'} ${Math.abs(S) === 1 ? '' : f(Math.abs(S))}u ${signo(Q)} = 0`), P('cuentas', 'Factorizo.', `(u ${menos(u1)})(u ${menos(u2)}) = 0`), P('regla', neg ? `u es una potencia de ${B}, así que solo puede ser positiva. El ${f(u2)} no sirve.` : `Los dos valores son positivos: cada uno da una solución.`, `${B}^{x} = ${f(u1)}`, ...(neg ? [] : [`${B}^{x} = ${f(u2)}`])), P('sentido', neg ? `${f(u1)} es ${B} elevado a ${p}. La única solución es ${p}.` : `Son ${B} elevado a ${p} y ${B} elevado a ${q}. Las soluciones son los exponentes.`)],
      resp: EX(bien), _v: { tipo: 'sustituir', B, S, Q, sols: neg ? [p] : [q, p] } };
  }
  const TIPOS5 = [casoMismaBase, casoLogLineal, casoLogSuma, casoSustituir];
  const EJEMPLOS_5 = [
    ej(1, 'El exponente que falta', 'Resuelve 3^{x} = 81.', [DD.igualar], [['81 es una potencia de 3.', '81 = 3^{4}', 'x = 4']], EX('x = 4')),
    ej(1, 'De logaritmo a potencia', 'Resuelve log_{5} x = 2.', ['log_{b} N = k dice lo mismo que bᵏ = N'], [['Se escribe como potencia.', 'x = 5^{2} = 25']], EN('x = 25')),
    ej(1, 'Una potencia imposible', '¿Tiene solución 2^{x} = −4?', [DD.signo], [['Una potencia de 2 siempre es positiva: nunca llega a −4.']], 'No tiene solución'),
    ej(1, 'Un exponente que no es entero', '¿Qué x cumple 2^{x} = 7? Escríbelo con un logaritmo.', [DD.log], [['El exponente que lleva 2 para dar 7 tiene nombre, aunque no sea entero.', 'x = log_{2} 7']], [EX('x'), ' = ', { sub: ['log', BA('2')] }, ' ', NU('7')]),
    ej(1, 'Revisar un candidato', '¿Sirve x = 1 en log_{3} (x − 4) = 0?', [DD.arg], [['Se pone el 1 en el argumento.', '1 − 4 = −3'], ['Queda negativo, y ese logaritmo no existe.']], 'No sirve'),
    ej(2, 'Bases distintas, misma familia', 'Resuelve 4^{x} = 32.', [DD.igualar, DD.potpot], [['Los dos lados, con base 2.', '4^{x} = 2^{2x}', '32 = 2^{5}'], ['Se igualan los exponentes.', '2x = 5', 'x = {5|2}']], EX('x = 5/2')),
    ej(2, 'Una fracción al otro lado', 'Resuelve 5^{x + 1} = 1/25.', [DD.negativo, DD.igualar], [['La fracción es potencia de 5.', '1/25 = 5^{−2}'], ['Se igualan los exponentes.', 'x + 1 = −2', 'x = −3']], EX('x = −3')),
    ej(2, 'Despejar dentro', 'Resuelve log_{2} (3x − 1) = 5.', [DD.log], [['Se escribe como potencia.', '3x − 1 = 2^{5} = 32'], ['Se despeja y se revisa: el argumento queda 32, positivo.', '3x = 33', 'x = 11']], EN('x = 11')),
    ej(2, 'Con ln', 'Si ln 5 ≈ 1,61, ¿qué x cumple e^{2x} = 5?', [DD.ln], [['El exponente de e es un ln.', '2x = ln 5'], ['Se divide entre 2.', 'x ≈ 1,61 ÷ 2 = 0,805']], EX('x ≈ 0,805')),
    ej(2, 'Dos logaritmos iguales', 'Resuelve log_{7} (2x − 3) = log_{7} (x + 5).', ['Si dos logaritmos de la misma base son iguales, sus argumentos son iguales', DD.arg], [['Se igualan los argumentos.', '2x − 3 = x + 5', 'x = 8'], ['Se revisa: los dos argumentos valen 13, positivo.']], EN('x = 8')),
    ej(3, 'Cuántas soluciones quedan', '¿Cuántas soluciones tiene log (x − 2) + log (x + 1) = 1?', [DD.prod, DD.arg, 'log sin base escrita tiene base 10'], [['Se juntan los logaritmos.', '(x − 2)(x + 1) = 10', 'x² − x − 12 = 0', '(x − 4)(x + 3) = 0'], ['Con x = 4 quedan log 2 y log 5. Con x = −3, los argumentos son negativos: no sirve.'],
      ['La **A** cuenta las dos raíces sin revisar. La **B** descarta también el 4. La **D** y la **E** dan una raíz, no cuántas hay.']], '1', { alt: ['2', '0', '1', '4', '−3'], L: 'C' }),
    ej(3, 'Una potencia escondida', 'Halla la suma de las soluciones de 9^{x} − 12 · 3^{x} + 27 = 0.', ['9ˣ es el cuadrado de 3ˣ'], [['Con u = 3ˣ se factoriza.', 'u² − 12u + 27 = 0', '(u − 3)(u − 9) = 0'], ['Se vuelve a x en cada valor.', '3^{x} = 3 → x = 1', '3^{x} = 9 → x = 2', '1 + 2 = 3'],
      ['La **B** suma los valores de u. La **C** multiplica las soluciones. La **D** toma el 27. La **E** multiplica 3 · 12.']], EX('3'), { alt: ['3', '12', '2', '27', '36'], L: 'A' }),
    ej(3, 'Hallar la vida media', 'Quedan N = 80 · 2^{−t/6} gramos a las t horas. ¿A las cuántas horas quedan 5 gramos?', [DD.igualar, DD.negativo], [['Se deja sola la potencia.', '2^{−t/6} = {5|80} = {1|16}'], ['16 es 2⁴: se igualan los exponentes.', '{t|6} = 4', 't = 24'],
      ['La **A** da la división 80 entre 5. La **B** usa 2³. La **C** divide 6 entre 4. La **E** multiplica 5 · 6.']], '24 horas', { alt: ['16 horas', '18 horas', '1,5 horas', '24 horas', '30 horas'], L: 'D' }),
    ej(3, 'La incógnita en la base', 'Resuelve log_{x} 36 = 2.', ['La base de un logaritmo es positiva y distinta de 1'], [['Se escribe como potencia.', 'x^{2} = 36'], ['Salen 6 y −6, pero la base no puede ser negativa.', 'x = 6'],
      ['La **A** deja los dos valores. La **C** divide 36 entre 2. La **D** solo guarda el negativo. La **E** eleva 36 al cuadrado.']], EX('x = 6'), { alt: ['x = 6 y x = −6', 'x = 6', 'x = 18', 'x = −6', 'x = 1296'], L: 'B' }),
    ej(3, 'El tiempo de una inversión', 'S/ 500 se multiplican por 1,2 cada año. Si log 2 ≈ 0,30 y log 1,2 ≈ 0,08, ¿en cuántos años hay S/ 1000?', [DD.pote, 'Si dos números positivos son iguales, sus logaritmos son iguales'], [['Se deja sola la potencia.', '500 · 1,2^{t} = 1000', '1,2^{t} = 2'], ['Se toma log a los dos lados.', 't · 0,08 = 0,30', 't = 3,75'],
      ['La **A** cree que con 20 % hacen falta 5 años, como si el aumento no creciera. La **B** divide 2 entre 1,2. La **C** resta los logaritmos. La **D** divide al revés.']], '3,75 años', { alt: ['5 años', '1,67 años', '0,22 años', '0,27 años', '3,75 años'], L: 'E' }),
  ];
  // «En el mundo» 5: revisión sobre la cafeína en PubMed Central (PMC10930107), abierta el 23 dic 2026: «The mean half-life of
  // caffeine in the plasma of healthy individuals is about 5 hours.» La misma fuente da un rango de 1,5 a 9,5 horas.
  const MUNDO_5 = {
    hecho: 'El café de la tarde sigue ahí de madrugada',
    parrafos: ['Un adulto toma un café a las 4 de la tarde y a medianoche no puede dormir. En una persona sana, la cafeína de la sangre se reduce a la mitad en unas 5 horas. En algunas tarda bastante menos y en otras tarda casi el doble.',
      ['Para saber cuándo queda la cuarta parte, hay que hallar el exponente: ', { linea: ['(1/2)ⁿ = 1/4, así que n = 2'] }, 'Son 2 mitades, y cada una tarda 5 horas: 10 horas. A las 2 de la madrugada todavía le queda la cuarta parte de esa cafeína.']],
    pregunta: { texto: 'Con mitades de 5 horas, ¿cuántas horas pasan hasta que queda 1/8 de la cafeína?',
      opciones: [{ id: 'c', texto: '15 horas', correcta: true },
        { id: 'ocho', texto: '40 horas', error: 'EL14', siFuera: 'Bien usar el 8 y las 5 horas. Pero 8 no es el número de mitades: 1/8 se alcanza con 3 mitades. Así sale 40.' },
        { id: 'tres', texto: '3 horas', error: 'TAL-EC-DESPEJE', siFuera: 'Bien hallar el 3. Pero ese es el número de mitades, y cada una dura 5 horas; así sale 3.' }],
      porque: 'La mitad de la mitad de la mitad es 1/8: son 3 mitades, y 3 por 5 horas da 15 horas.' },
    fuente: 'Revisión médica sobre la cafeína y el sueño, PubMed Central, artículo PMC10930107 (nih.gov).',
    voz: 'Esto pasa de verdad: el reloj está en el exponente.',
  };
  const VENT5 = [-1, 4, -1, 13];
  const COL5 = ['x', 'log₂(x − 1)', 'log₂(x + 1)', '¿sirve?'];
  const ecuaciones = {
    id: 'ecuaciones',
    titulo: 'Hallar el exponente que falta',
    pregunta: '¿Cómo se halla una incógnita que está en el exponente o dentro de un logaritmo?',
    temas: ['Ecuaciones exponenciales y logarítmicas'],
    pieza: 'ejes',
    aprendizaje: 'Una ecuación exponencial se resuelve igualando exponentes o con un logaritmo; en una con logaritmos, cada valor se revisa.',
    actividad: 'Mover la altura de una recta y leer en qué x corta a la curva.',
    lee: { tarjetas: [
      { titulo: '¿A qué hora quedan 30 mg?', texto: 'Hay 240 mg de un medicamento y cada hora queda la mitad. ¿En cuántas horas quedan 30 mg? Contando filas se ve: en 3. Pero si preguntan por 50 mg, ninguna fila sirve. Hace falta hallar el exponente.', pieza: 'alg-tabla', dibujo: { datos: { columnas: ['horas', 'mg'], colorCol: ['o', 'i'], filas: [['0', '240'], ['1', '120'], ['2', '60'], ['3', '30']], alt: 'Cada hora queda la mitad: 240, 120, 60 y 30 mg' }, estado: {} } },
      { titulo: 'Igualar los exponentes', texto: 'Si dos potencias de la misma base son iguales, sus exponentes también lo son, porque la curva no repite alturas. Por eso conviene escribir los dos lados con la misma base.', ecuacion: EC('2^{x} = 8', '2^{x} = 2^{3}', 'x = 3') },
      { titulo: 'Un valor que falta revisar', texto: C('Lo que sale al despejar es, primero, un candidato. Se pone en la ecuación original, tal como estaba escrita, y se mira si se cumple. Con x = 3 se cumple; por eso es solución.'), ecuacion: EC('2^{3} = 8') },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: C('La curva es y = 2^{x} y la recta está a la altura c. Mueve c y mira en qué x se cortan.'),
      mision: { texto: 'Haz que el corte quede entre 3 y 4, sin ser entero.', logrado: v => v.c > 8, bien: 'Listo: ese x no es entero, pero existe y se llama logaritmo.', pista: 'Con x = 3 la altura es 8. ¿Hacia dónde hay que mover la recta?' },
      voz: 'Algunas alturas dan un x entero. Otras no.',
      leyenda: [{ s: SA('c'), t: 'la altura que se pide' }, { s: x, t: 'el exponente donde se cortan' }],
      controles: [{ id: 'c', etiqueta: 'c', color: 'c-i', min: 1, max: 12, paso: 1, inicio: 4, decimales: 0 }],
      dibujo: v => { const X = Math.log2(v.c), e = Number.isInteger(X), [a, b, c, d] = VENT5;
        return { datos: ejesBase(a, b, c, d, { curvas: [{ puntos: [[a, v.c], [b, v.c]], color: 'i', discontinua: true }, { puntos: muestra(expB(2), a, b, c, d, 300) }], puntos: [{ x: X, y: v.c, color: 'o', guias: true, rotulo: `x ${e ? '=' : '≈'} ${f(X)}` }], alt: `La curva de 2 elevado a x corta la recta a la altura ${v.c} en x ${e ? '=' : '≈'} ${f(X)}` }), estado: {} }; },
      lectura: v => { const X = Math.log2(v.c); return [{ sup: ['2', x] }, ' = ', SA(f(v.c)), ' cuando ', x, ' = ', { sub: ['log', '2'] }, ' ', SA(f(v.c)), Number.isInteger(X) ? ' = ' : ' ≈ ', EN(f(X))]; },
      minimo: 4,
      arrastres: [{ id: 'altura', etiqueta: 'la recta a la altura c', color: 'c-i', donde: v => { const g = lienzo(...VENT5); return { x: g.X(4), y: g.Y(v.c) }; }, mover: pt => ({ c: ajusta(lienzo(...VENT5).aY(pt.y), 1, 1, 12) }) }],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { sub: ['log', '2'] }, '(', x, ' − 1)', ' + ', { sub: ['log', '2'] }, '(', x, ' + 1)', ' = 3?'],
      datos: [DD.prod, '(x − 1)(x + 1) = x² − 1'].map(C),
      voz: 'Pon cada valor en la ecuación, tal como está escrita.',
      opciones: [
        { id: 'c', texto: ['Solo ', x, ' = 3'], correcta: true },
        { id: 'dos', texto: [x, ' = 3 y ', x, ' = −3'], error: 'EL5', siFuera: 'Bien resolver x² = 9. Pero con x = −3 los argumentos son −4 y −2, y esos logaritmos no existen.' },
        { id: 'suma', texto: [x, ' = 4'], error: 'AL10', siFuera: 'Bien usar que 2³ = 8. Pero la suma de logaritmos multiplica los argumentos, no los suma; si se suman, sale x = 4.' },
        { id: 'neg', texto: ['Solo ', x, ' = −3'], error: 'EL5', siFuera: 'Bien ver que solo queda uno. Pero −3 es el que falla: deja argumentos negativos.' },
      ],
      pieza: 'alg-tabla',
      dibujo: { datos: { columnas: COL5, colorCol: ['o'], filas: [['3', '?', '?', '?'], ['4', '?', '?', '?'], ['−3', '?', '?', '?']], alt: 'Tres valores por revisar en la ecuación: 3, 4 y −3' }, estado: {} },
      revelar: { datos: { columnas: COL5, colorCol: ['o'], filas: [['3', '1', '2', { t: 'sí: 1 + 2 = 3', fuerte: true }], ['4', '1,58', '2,32', 'no: da 3,9'], ['−3', 'no existe', 'no existe', 'no']], alt: 'Con 3 da 1 + 2 = 3; con 4 da 3,9; con −3 los logaritmos no existen' }, estado: {} },
      coincide: 'Coincide: con x = 3 queda log₂ 2 + log₂ 4 = 1 + 2 = 3.',
      noCoincide: 'Revisemos: salen 3 y −3, pero con −3 los argumentos son negativos. Solo sirve 3.',
    },
    mira: {
      haz: ['Despeja x', 'Revisa x = 3', 'Revisa x = −3'],
      pieza: 'alg-tabla',
      datos: { columnas: COL5, colorCol: ['o'], filas: [[{ t: '3', desde: 2 }, { t: '1', desde: 3 }, { t: '2', desde: 3 }, { t: 'sí', desde: 3, fuerte: true }], [{ t: '−3', desde: 2 }, { t: 'no existe', desde: 4 }, { t: 'no existe', desde: 4 }, { t: 'no', desde: 4, fuerte: true }]], alt: 'Dos candidatos: 3 sirve, −3 no' },
      voz: 'Despejar da candidatos. Falta revisarlos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La suma de logaritmos se junta en un producto, y el logaritmo se escribe como potencia.', ecuacion: EC('log_{2} ((x − 1)(x + 1)) = 3', 'x² − 1 = 2^{3}') },
        { estado: { corte: 2 }, texto: 'Al despejar salen dos candidatos, porque dos números tienen cuadrado 9.', ecuacion: EC('x² = 9', 'x = 3', 'x = −3') },
        { estado: { corte: 3 }, texto: C('Reviso x = 3 en la ecuación original. Los argumentos son 2 y 4, positivos, y la suma da 3.'), ecuacion: EC('log_{2} 2 + log_{2} 4 = 1 + 2 = 3') },
        { estado: { corte: 4 }, texto: C('Con x = −3 los argumentos son −4 y −2. Esos logaritmos no existen: el producto sí daba 8, pero la ecuación original no se cumple.'), ecuacion: EC('(−4) · (−2) = 8') },
      ],
    },
    regla: {
      texto: 'Si la incógnita está en el exponente, escribe los dos lados con la misma base e iguala los exponentes; si no se puede, el exponente es un logaritmo. En una ecuación logarítmica, pasa el logaritmo a potencia y despeja. Lo que sale es candidato: sirve solo si en la ecuación original todos los argumentos quedan positivos.',
      ecuacion: EC('2^{x} = 10 → x = log_{2} 10', 'log_{2} x = 5 → x = 2^{5}'),
      condicion: 'la base es positiva y distinta de 1, y en 2ˣ = c el número c es positivo. Si c es 0 o negativo no hay solución: una potencia de base positiva nunca llega ahí.',
      voz: 'Despeja, y después revisa.',
      dibujo: FIG(expB(2), [-1, 4, -1, 13], [{ x: Math.log2(10), y: 10, color: 'o', guias: true, rotulo: 'x ≈ 3,32' }], { curvas: [{ puntos: [[-1, 10], [4, 10]], color: 'i', discontinua: true }, { puntos: muestra(expB(2), -1, 4, -1, 13, 300) }], alt: 'La curva de 2 elevado a x corta la altura 10 en x ≈ 3,32' }),
    },
    mundo: MUNDO_5,
    resuelve: { generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { voz: 'Despeja y revisa en la ecuación original.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: inecuaciones (la recta y el tramo) ----------
  // Cambia: la base (2 o 3) y la altura de la recta · Permanece: el sentido «mayor» · Progresa: el tramo de x que cumple · Se
  // reserva: la base menor que 1 (la predicción) · Debe verse: con la curva que sube, más altura es más a la derecha.
  const tramoX = (desde, hasta, yy = -0.6) => ({ puntos: [[desde, yy], [hasta, yy]], color: 'o' });
  const OPS = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
  const tramo = (op, a) => (op === '>' ? dcha(a) : op === '<' ? izq(a) : op === '≥' ? `[${f(a)}; +∞⟩` : `⟨−∞; ${f(a)}]`);
  const ABRE = { '>': '≥', '<': '≤', '≥': '>', '≤': '<' };
  const palabra = op => ({ '>': 'mayor', '<': 'menor', '≥': 'mayor o igual', '≤': 'menor o igual' }[op]);
  // B^(x + a) op B^k, con B > 1 (menor = false) o con base 1/B (menor = true).
  function casoIneqExp(r, menor) {
    const B = r.uno([2, 3, 4, 5, 10]), k = r.ent(1, 4), a = r.noCero(-4, 5), op = r.uno(['>', '<', '≥', '≤']), dir = menor && r.variante % 2 === 0, N = B ** k; if (N > 1000 || (B === 10 && k > 3)) return null;
    // con base 1/B: el número puede ser 1/Bᵏ (exponente k) o Bᵏ (exponente −k)
    const base = menor ? `(1/${B})` : f(B), e = dir ? -k : k, Nt = menor ? (dir ? f(N) : `1/${f(N)}`) : f(N), op2 = menor ? OPS[op] : op, X = e - a; if (!X) return null;
    const bien = tramo(op2, X);
    return { pregunta: `¿Qué valores de x cumplen ${base}^{${xp(a)}} ${op} ${Nt}?`, datos: [menor ? DD.baja : DD.sube, DD.intervalo],
      ops: opciones(bien, mal('orden', tramo(OPS[op2], X), menor ? 'EL6' : 'TAL-ORDEN-EXP', `hallar el borde ${f(X)}`, menor ? 'con base menor que 1, a mayor exponente, menor potencia, y el sentido se da vuelta' : 'con base mayor que 1, a mayor exponente, mayor potencia, y el sentido se conserva'), mal('borde', tramo(ABRE[op2], X), 'TAL-BORDE', `hallar el borde ${f(X)} y el lado`, /[≥≤]/.test(op) ? 'el signo admite la igualdad, y ese borde sí entra' : 'en el borde los dos lados son iguales, y no entra'),
        mal('despeje', tramo(op2, e), 'TAL-EC-DESPEJE', 'comparar los exponentes', `${f(e)} es todo el exponente, y falta despejar x`), mal('signo', tramo(op2, e + a), 'AL28', 'comparar los exponentes', `el ${f(Math.abs(a))} pasa con el signo contrario`)),
      sol: [`Con la misma base se comparan los exponentes, y el sentido ${menor ? 'se da vuelta' : 'se conserva'}.`, `${Nt} = ${base}^{${f(e)}}`, `${xp(a)} ${op2} ${f(e)}`, `x ${op2} ${f(X)}`],
      pasos: [P('pide', 'Piden todas las x que cumplen la desigualdad: un tramo, no un número.'), P('datos', 'Escribo el otro lado con la misma base.', `${Nt} = ${base}^{${f(e)}}`), P('regla', menor ? `La base, 1/${B}, es menor que 1: si el exponente crece, la potencia se achica. Al comparar exponentes, el sentido se da vuelta.` : `La base, ${B}, es mayor que 1: si el exponente crece, la potencia también. Al comparar exponentes, el sentido se conserva.`, `${xp(a)} ${op2} ${f(e)}`), P('cuentas', 'Despejo.', `x ${op2} ${f(X)}`),
        P('sentido', (() => { const t = X + (/[>≥]/.test(op2) ? 1 : -1), ex = t + a, val = menor ? pot(B, -ex) : pot(B, ex); return `Pruebo x = ${f(t)}: la potencia vale ${val}, que es ${/[>≥]/.test(op) ? 'mayor' : 'menor'} que ${Nt}. Cumple.`; })())],
      resp: DO(bien), _v: { tipo: 'exp', b: menor ? 1 / B : B, a, op, N: menor && !dir ? 1 / N : N } };
  }
  const casoIneqMayor = r => casoIneqExp(r, false), casoIneqMenor = r => casoIneqExp(r, true);
  function casoIneqL(r, menor) {
    const B = r.uno([2, 3, 4, 5, 10]), k = r.ent(1, 3), h = r.noCero(-6, 6), op = r.uno(['>', '<', '≥', '≤']), N = B ** k; if (N > 130) return null;
    // menor: log base 1/B (x − h) op −k; el argumento se compara con Bᵏ
    const op2 = menor ? OPS[op] : op, X = N + h, alto = /[>≥]/.test(op2), entra = /[≥≤]/.test(op), base = menor ? `1/${B}` : B, rhs = menor ? -k : k; if (!X) return null;
    const bien = alto ? tramo(op2, X) : `⟨${f(h)}; ${f(X)}${entra ? ']' : '⟩'}`;
    return { pregunta: `¿Qué valores de x cumplen log_{${base}} (${xm(h)}) ${op} ${f(rhs)}?`, datos: [menor ? 'Con base entre 0 y 1, a mayor número, menor logaritmo' : 'Con base mayor que 1, a mayor número, mayor logaritmo', DD.arg],
      ops: opciones(bien, ...(alto ? [mal('orden', `⟨${f(h)}; ${f(X)}${entra ? ']' : '⟩'}`, menor ? 'EL6' : 'TAL-ORDEN-EXP', `hallar el borde ${f(X)}`, menor ? 'con base menor que 1 el sentido se da vuelta' : 'con base mayor que 1 el sentido se conserva'), mal('solo-dom', dcha(h), 'TAL-DOM-UNO', 'pedir que el argumento sea positivo', 'eso solo asegura que el logaritmo existe, y falta la desigualdad')]
        : [mal('sin-dom', tramo(op2, X), 'EL5', `hallar el borde ${f(X)}`, `con x menor o igual que ${f(h)} el argumento no es positivo, y no hay logaritmo`), mal('orden', tramo(OPS[op2], X), menor ? 'EL6' : 'TAL-ORDEN-EXP', `hallar el borde ${f(X)}`, menor ? 'con base menor que 1 el sentido se da vuelta' : 'con base mayor que 1 el sentido se conserva')]),
        mal('mult', alto ? tramo(op2, B * k + h) : `⟨${f(h)}; ${f(B * k + h)}${entra ? ']' : '⟩'}`, 'TAL-EXP-MULT', 'ver los dos bordes que hacen falta', `${B} se eleva a ${k}, no se multiplica por ${k}`), mal('signo', alto ? tramo(op2, N - h) : `⟨${f(-h)}; ${f(N - h)}${entra ? ']' : '⟩'}`, 'AL28', 'comparar el argumento', `el ${f(Math.abs(h))} pasa con el signo contrario`)),
      sol: [`Se compara el argumento con la potencia${alto ? '' : ', y además tiene que ser positivo'}.`, `${xm(h)} ${op2} ${f(N)}`, alto ? `x ${op2} ${f(X)}` : `${f(h)} < x ${op2} ${f(X)}`],
      pasos: [P('pide', 'Piden todas las x que cumplen la desigualdad.'), P('regla', 'Primero, que el logaritmo exista: el argumento tiene que ser positivo.', `${xm(h)} > 0`, `x > ${f(h)}`), P('regla', `Después comparo. ${menor ? `La base, 1/${B}, es menor que 1: el sentido se da vuelta.` : `La base, ${B}, es mayor que 1: el sentido se conserva.`}`, ...(menor ? [`(1/${B})^{${f(rhs)}} = ${f(N)}`] : [`${B}^{${k}} = ${f(N)}`]), `${xm(h)} ${op2} ${f(N)}`), P('cuentas', 'Despejo y junto las dos condiciones.', `x ${op2} ${f(X)}`), P('sentido', alto ? `Las x que pasan de ${f(X)} ya son mayores que ${f(h)}: la primera condición no quita nada.` : `La primera condición corta el tramo por la izquierda, en ${f(h)}. Sin ella entrarían x que no tienen logaritmo.`)],
      resp: DO(bien), _v: { tipo: 'log', b: menor ? 1 / B : B, h, op, k: rhs } };
  }
  const casoIneqLog = r => casoIneqL(r, false), casoIneqLogMenor = r => casoIneqL(r, true);
  const TIPOS6 = [casoIneqMayor, casoIneqMenor, casoIneqLog, casoIneqLogMenor];
  const EJEMPLOS_6 = [
    ej(1, 'Comparar exponentes', '¿Qué valores de x cumplen 3^{x} > 9?', [DD.sube], [['9 es una potencia de 3.', '3^{x} > 3^{2}'], ['Con base 3 la potencia mayor tiene el exponente mayor.', 'x > 2']], DO('⟨2; +∞⟩')),
    ej(1, 'El mayor de dos', '¿Qué número es mayor: (1/3)^{4} o (1/3)^{5}?', [DD.baja], [['Multiplicar otra vez por 1/3 achica el número.', '(1/3)^{4} = {1|81}', '(1/3)^{5} = {1|243}']], NU('(1/3)⁴')),
    ej(1, 'Una que siempre se cumple', '¿Qué valores de x cumplen 5^{x} > −2?', [DD.signo], [['5ˣ siempre es positivo, así que siempre es mayor que −2.']], DO('Todos los reales')),
    ej(1, 'Probar un valor', '¿Cumple x = 0 la desigualdad 2^{x} < 1/2?', [DD.cero], [['Se pone el 0 en el exponente.', '2^{0} = 1'], ['1 no es menor que 1/2.']], 'No cumple'),
    ej(1, 'Borde que entra', '¿Qué valores de x cumplen 10^{x} ≤ 1000?', [DD.sube, DD.intervalo], [['1000 es 10³, y el signo admite la igualdad.', 'x ≤ 3']], DO('⟨−∞; 3]')),
    ej(2, 'Con algo restado arriba', '¿Qué valores de x cumplen 2^{x − 3} < 32?', [DD.sube], [['32 es potencia de 2.', '2^{x − 3} < 2^{5}'], ['Se comparan los exponentes y se despeja.', 'x − 3 < 5', 'x < 8']], DO('⟨−∞; 8⟩')),
    ej(2, 'La base menor que 1', '¿Qué valores de x cumplen (1/3)^{x} ≤ 1/27?', [DD.baja], [['1/27 es potencia de 1/3.', '(1/3)^{x} ≤ (1/3)^{3}'], ['Con base menor que 1 el sentido se da vuelta.', 'x ≥ 3']], DO('[3; +∞⟩')),
    ej(2, 'El logaritmo pone dos bordes', '¿Qué valores de x cumplen log_{2} x < 4?', [DD.arg, 'Con base mayor que 1, a mayor número, mayor logaritmo'], [['El número es menor que 2⁴.', 'x < 16'], ['Y tiene que ser positivo, para que haya logaritmo.', '0 < x < 16']], DO('⟨0; 16⟩')),
    ej(2, 'Días para pasar una meta', 'Un video tiene 100 vistas y se triplican cada día. ¿Desde qué día pasa de 2000 vistas?', [DD.factor], [['Se deja sola la potencia.', '100 · 3^{n} > 2000', '3^{n} > 20'], ['Se busca la primera potencia que pasa de 20.', '3^{2} = 9', '3^{3} = 27']], 'Desde el día 3'),
    ej(2, 'Dos lados con potencias', '¿Qué valores de x cumplen 4^{x} > 2^{x + 3}?', [DD.sube, DD.potpot], [['Todo con base 2.', '2^{2x} > 2^{x + 3}'], ['Se comparan los exponentes.', '2x > x + 3', 'x > 3']], DO('⟨3; +∞⟩')),
    ej(3, 'Enteros de un tramo', '¿Cuántos enteros cumplen log_{3} (x − 1) ≤ 2?', [DD.arg, 'Con base mayor que 1, a mayor número, mayor logaritmo'], [['El argumento es positivo y no pasa de 3².', '0 < x − 1 ≤ 9', '1 < x ≤ 10'], ['Los enteros van de 2 a 10: son 9.'],
      ['La **A** cuenta también el 1. La **B** quita el 10. La **C** usa 3 · 2 en vez de 3². La **D** no pone el borde de abajo.']], '9', { alt: ['10', '8', '6', 'Infinitos', '9'], L: 'E' }),
    ej(3, 'Base menor que 1, con logaritmo', '¿Qué valores de x cumplen log_{1/2} (x + 2) > −3?', [DD.arg, 'Con base entre 0 y 1, a mayor número, menor logaritmo'], [['(1/2)⁻³ vale 8. Con base menor que 1, el sentido se da vuelta.', 'x + 2 < 8', 'x < 6'], ['Y el argumento es positivo.', 'x + 2 > 0', 'x > −2'],
      ['La **A** no da vuelta el sentido. La **B** olvida que el argumento es positivo. La **D** usa 2 · 3 en vez de 2³. La **E** pone el 8 sin restar 2.']], DO('⟨−2; 6⟩'), { alt: ['⟨6; +∞⟩', '⟨−∞; 6⟩', '⟨−2; 6⟩', '⟨−2; 4⟩', '⟨−2; 8⟩'], L: 'C' }),
    ej(3, 'Dos logaritmos frente a frente', '¿Qué valores de x cumplen log_{5} (2x − 4) < log_{5} (x + 3)?', [DD.arg, 'Con base mayor que 1, a mayor número, mayor logaritmo'], [['Los dos argumentos, positivos.', '2x − 4 > 0 → x > 2', 'x + 3 > 0 → x > −3'], ['Se comparan los argumentos.', '2x − 4 < x + 3', 'x < 7'],
      ['Juntas dan 2 < x < 7. La **B** olvida los argumentos. La **C** solo revisa el segundo. La **D** da vuelta el sentido. La **E** solo pide que existan.']], DO('⟨2; 7⟩'), { alt: ['⟨2; 7⟩', '⟨−∞; 7⟩', '⟨−3; 7⟩', '⟨7; +∞⟩', '⟨2; +∞⟩'], L: 'A' }),
    ej(3, 'La base que sube o baja', '¿Para qué valores de m decrece la función y = (m − 2)^{x}?', [DD.crece], [['Decrece si la base está entre 0 y 1.', '0 < m − 2 < 1'], ['Se suma 2 en las tres partes.', '2 < m < 3'],
      ['La **A** pide la base menor que 1 y olvida que es positiva. La **B** da los m que la hacen crecer. La **C** no suma el 2. La **E** pide solo una base positiva.']], '⟨2; 3⟩', { alt: ['⟨−∞; 3⟩', '⟨3; +∞⟩', '⟨0; 1⟩', '⟨2; 3⟩', '⟨2; +∞⟩'], L: 'D' }),
    ej(3, 'Un producto con potencia', '¿Qué valores de x cumplen (1/2)^{x² − 3} > 2?', [DD.baja, DD.negativo], [['2 es (1/2)⁻¹, y con base menor que 1 el sentido se da vuelta.', 'x² − 3 < −1', 'x² < 2'], ['Eso pasa entre las dos raíces de 2.', '−√(2) < x < √(2)'],
      ['La **A** no da vuelta el sentido. La **C** olvida los negativos. La **D** toma x² < 4, como si el exponente fuera 1. La **E** cree que no se puede.']], DO('⟨−√2; √2⟩'), { alt: ['⟨−∞; −√2⟩ ∪ ⟨√2; +∞⟩', '⟨−√2; √2⟩', '⟨0; √2⟩', '⟨−2; 2⟩', 'Ninguno'], L: 'B' }),
  ];
  // «En el mundo» 6: Code of Federal Regulations de EE. UU., título 21, sección 120.24, abierta el 23 dic 2026: «at a minimum, a 5
  // log (i.e., 10⁵) reduction … of the pertinent microorganism». Cuentas propias: (1/10)ⁿ ≤ 1/100 000.
  // Cambiado en la auditoría (23 dic): antes citaba la norma de jugos de EE. UU. (21 CFR 120.24, «5 log»). Primero lo peruano:
  // Reglamento de la Calidad del Agua para Consumo Humano, D. S. N.° 031-2010-SA, anexo II: pH de 6,5 a 8,5 (leído en la
  // edición del Minsa de 2011). pH = −log₁₀ de los moles de iones de hidrógeno por litro, o sea (1/10) elevado al pH.
  const MUNDO_6 = {
    hecho: 'El agua potable del Perú cumple una inecuación',
    parrafos: ['En el Perú, el reglamento del agua para consumo humano le pone límites al pH: tiene que estar entre 6,5 y 8,5. El pH es un exponente: si vale n, en cada litro hay (1/10)ⁿ moles de iones de hidrógeno, que son los que le dan la acidez.',
      ['Pedir que el agua no sea demasiado ácida es pedir que esos iones no pasen de cierta cantidad: ', { linea: [{ sup: ['(1/10)', 'n'] }, ' ≤ ', { sup: ['(1/10)', '6,5'] }] }, 'La base es menor que 1: para que haya menos iones, n tiene que ser mayor, y por eso n ≥ 6,5. El otro límite, 8,5, cuida el lado contrario: que el agua tampoco tenga demasiado pocos iones.']],
    pregunta: { texto: 'Una muestra de agua tiene pH 5. ¿Cumple el límite de acidez?',
      opciones: [{ id: 'c', texto: 'No: tiene más iones que el límite', correcta: true },
        { id: 'menos', texto: 'Sí: 5 es menor que 6,5', error: 'EL6', siFuera: 'Bien comparar 5 con 6,5. Pero con base 1/10 un exponente menor da un número mayor: hay más iones, no menos.' },
        { id: 'si', texto: 'Sí: (1/10)⁵ es muy poco', error: 'TAL-MUNDO-MUCHO', siFuera: 'Bien ver que es una cantidad chica. Pero el límite es más chico todavía: (1/10)⁵ es unas treinta veces esa cantidad.' }],
      porque: 'Con base 1/10, un exponente menor da un número mayor. Como 5 es menor que 6,5, esa agua tiene más iones de hidrógeno que el límite: es demasiado ácida.' },
    fuente: 'Ministerio de Salud del Perú, Reglamento de la Calidad del Agua para Consumo Humano, D. S. N.° 031-2010-SA, anexo II.',
    voz: 'Esto pasa de verdad: el límite está en el exponente.',
  };
  const VENT6 = [-3, 3, -1, 10];
  const BASE6 = { '2': 2, '3': 3 };
  const COL6 = ['x', '(1/2)ˣ', '¿pasa de 4?'];
  const inecuaciones = {
    id: 'inecuaciones',
    titulo: 'Qué exponentes pasan del límite',
    pregunta: '¿Qué valores de x hacen que una potencia pase de un número?',
    temas: ['Inecuaciones exponenciales y logarítmicas'],
    pieza: 'ejes',
    aprendizaje: 'Con la misma base se comparan los exponentes: la base decide si el sentido se conserva o se da vuelta.',
    actividad: 'Subir y bajar una recta y ver qué tramo de x queda por encima.',
    lee: { tarjetas: [
      { titulo: 'Pasar de 8 puntos', texto: 'En un concurso, cada etapa duplica los puntos: 1, 2, 4, 8, 16… Clasifica quien pasa de 8. ¿Desde qué etapa? Desde la que sigue a la etapa 3. La respuesta no es un número: son todos los que vienen después.', pieza: 'alg-exponencial', dibujo: { datos: { objeto: 'barras', valores: [1, 2, 4, 8, 16], umbral: 8 }, estado: {} } },
      { titulo: 'Se busca un tramo', texto: C('Una inecuación exponencial tiene la incógnita en el exponente; una inecuación logarítmica, dentro de un logaritmo. Primero se halla el borde: el x donde los dos lados son iguales. Después se decide de qué lado del borde se cumple.'), ecuacion: EC('2^{x} > 8', '2^{3} = 8', 'x > 3') },
      { titulo: 'Bordes que entran y que no', texto: 'Con > o <, el borde no entra, porque ahí los dos lados son iguales. Con ≥ o ≤, sí entra. En un intervalo se ve en el símbolo: [ si entra y ⟨ si no.', ecuacion: EC('x > 3: ⟨3; +∞⟩', 'x ≥ 3: [3; +∞⟩') },
    ] },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: C('Elige la base b y mueve el borde: la recta sube o baja con él. El tramo naranja marca dónde la curva pasa por encima.'),
      mision: { texto: 'Mueve el borde hasta que la recta quede a la altura 1/3.', logrado: v => v.b === '3' && v.c === -1, bien: 'Listo: el borde quedó en −1, porque 3 elevado a −1 es 1/3.', pista: 'Una de las dos bases da 1/3 con exponente negativo.' },
      voz: 'Cuando la recta sube, mira hacia dónde se va el tramo.',
      leyenda: [{ s: x, t: 'el tramo que cumple' }, { s: y, t: 'la altura de la recta' }, { s: bb, t: 'la base de la curva' }],
      controles: [
        { id: 'b', etiqueta: 'b', opciones: ['2', '3'].map(t => ({ valor: t, texto: t })), inicio: '2' },
        { id: 'c', etiqueta: 'borde', color: 'c-o', min: -1, max: 2, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => { const B = BASE6[v.b], h = B ** v.c, [a, b, c, d] = VENT6;
        return { datos: ejesBase(a, b, c, d, { curvas: [{ puntos: [[a, h], [b, h]], color: 'i', discontinua: true }, { puntos: muestra(expB(B), a, b, c, d, 300) }, tramoX(v.c, b)], puntos: [{ x: v.c, y: h, color: 'i', guias: true, rotulo: `(${f(v.c)}; ${NUM(B, v.c)})` }, { x: v.c, y: -0.6, color: 'o', abierto: true }], alt: `La curva de ${v.b} elevado a x pasa por encima de la altura ${NUM(B, v.c)} cuando x es mayor que ${f(v.c)}` }), estado: {} }; },
      lectura: v => [{ sup: [BA(v.b), x] }, ' > ', SA(NUM(BASE6[v.b], v.c)), ' cuando ', x, ' > ', EN(f(v.c))],
      minimo: 4,
      arrastres: [{ id: 'borde', etiqueta: 'el punto donde se cortan', color: 'c-o', donde: v => { const g = lienzo(...VENT6); return { x: g.X(v.c), y: g.Y(BASE6[v.b] ** v.c) }; }, mover: pt => ({ c: ajusta(lienzo(...VENT6).aX(pt.x), 1, -1, 2) }) }],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen (1/2)', { sup: ['', x] }, ' > 4?'],
      datos: [DD.negativo, '(1/2)⁻¹ = 2'].map(C),
      voz: 'La base ahora es otra. Prueba con números antes de elegir.',
      opciones: [
        { id: 'c', texto: [x, ' < −2'], correcta: true },
        { id: 'igual', texto: [x, ' > −2'], error: 'EL6', siFuera: 'Bien hallar el borde, −2. Pero al subir x la potencia se achica: con x = 0 vale 1, que no pasa de 4.' },
        { id: 'signo', texto: [x, ' > 2'], error: 'EL6', siFuera: 'Bien ver que hay un 2. Pero con x = 3 la potencia vale 1/8, que no pasa de 4.' },
        { id: 'neg', texto: [x, ' < 2'], error: 'EL25', siFuera: 'Bien ver que va hacia la izquierda. Pero el borde es −2: con x = 0 la potencia vale 1, y no pasa de 4.' },
      ],
      dibujo: { datos: ejesBase(-4, 4, -1, 9, { alt: 'Plano vacío para (1/2) elevado a x' }), estado: {} },
      revelar: { datos: ejesBase(-4, 4, -1, 9, { curvas: [{ puntos: [[-4, 4], [4, 4]], color: 'i', discontinua: true }, { puntos: muestra(expB(0.5), -4, 4, -1, 9, 300) }, tramoX(-4, -2)], puntos: [{ x: -2, y: 4, color: 'i', guias: true, rotulo: '(−2; 4)' }, { x: -2, y: -0.6, color: 'o', abierto: true }], alt: 'La curva de un medio elevado a x pasa de 4 solo a la izquierda de −2' }), estado: {} },
      coincide: 'Coincide: la curva baja, así que pasa de 4 a la izquierda de −2.',
      noCoincide: 'Revisemos: (1/2)⁻² = 4 y la curva baja. Pasa de 4 a la izquierda de −2.',
    },
    mira: {
      haz: ['Busca el borde', 'Marca las que pasan de 4'],
      pieza: 'alg-tabla',
      datos: { columnas: COL6, colorCol: ['o', 'i'], filas: [['−3', '8', { t: 'sí', desde: 3, fuerte: true }], ['−2', { t: '4', fuerte: true }, { t: 'no, es igual', desde: 2 }], ['−1', '2', { t: 'no', desde: 3 }], ['0', '1', { t: 'no', desde: 3 }], ['1', '1/2', { t: 'no', desde: 3 }]], alt: 'Potencias de 1/2: solo con x = −3 pasa de 4' },
      voz: 'Baja por la tabla: x crece y la potencia se achica.',
      pasos: [
        { estado: { corte: 1 }, texto: C('Al bajar por la tabla, x aumenta y la potencia se reduce a la mitad cada vez. La base es menor que 1.'), ecuacion: EC('8 → 4 → 2 → 1') },
        { estado: { corte: 2 }, texto: C('El borde es el x donde la potencia vale justo 4. Ahí no pasa de 4: es igual.'), ecuacion: EC('(1/2)^{−2} = 2^{2} = 4') },
        { estado: { corte: 3 }, texto: C('Pasan de 4 las filas de arriba, que tienen x menor. Se pedía mayor y salió menor: el sentido se dio vuelta.'), ecuacion: EC('(1/2)^{x} > (1/2)^{−2}', 'x < −2') },
      ],
    },
    regla: {
      texto: 'Escribe los dos lados con la misma base y compara los exponentes. Si la base es mayor que 1, el sentido se conserva, porque la curva sube. Si está entre 0 y 1, se da vuelta, porque la curva baja. Con logaritmos es igual, y además cada argumento tiene que ser positivo.',
      ecuacion: EC('2^{x} > 2^{3} → x > 3', '(1/2)^{x} > (1/2)^{3} → x < 3', 'log_{2} x < 3 → 0 < x < 8'),
      condicion: 'los dos lados tienen la misma base, positiva y distinta de 1. Si el otro lado es 0 o negativo, no se comparan exponentes: toda potencia de base positiva es mayor que él.',
      voz: 'Mira la base antes de mover el signo.',
      dibujo: FIG(expB(0.5), [-3, 4, -1, 9], [{ x: 3, y: 0.125, rotulo: '(3; 1/8)' }], { curvas: [{ puntos: muestra(expB(2), -3, 4, -1, 9, 300), rotulo: '2ˣ', en: [2.2, 7.6] }, { puntos: muestra(expB(0.5), -3, 4, -1, 9, 300), discontinua: true, rotulo: '(1/2)ˣ', en: [-1.8, 7.6] }, { puntos: [[0, 1], [0, 1]], color: 'i', rotulo: '(0; 1)', en: [0.75, 0.3] }], puntos: [{ x: 0, y: 1, color: 'i' }], alt: 'La curva de 2 elevado a x sube; la de un medio elevado a x baja; las dos pasan por (0; 1)' }),
    },
    mundo: MUNDO_6,
    resuelve: { generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { voz: 'Mira primero si la base es mayor o menor que 1.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 3D «¿Cuántos pasos hicieron falta?» (Mesa 7, 22 dic 2026): cuatro lugares donde cada paso multiplica por el mismo
  // número. La figura, la lectura y los retos salen de nucleo/exponencial3d.js (pieza alg-exponencial-3d). El logaritmo es
  // la pregunta al revés: con la cantidad a la vista, cuántos pasos hicieron falta.
  // Ayudas de las mesas, como antes: el plano y sus escalas.
  const enPlano = (v, lo, hi) => (v >= lo && v <= hi ? v : 0);
  const lienzoDe = datos => { const g = EJES().geometria(datos); return { X: g.X, Y: g.Y, aX: inversa(g.X, datos.x.min, datos.x.max), aY: inversa(g.Y, datos.y.min, datos.y.max) }; };
  const e3 = v => expo3d().escena(v);
  const enPaso = (v, n) => Math.abs(v.n - n) < 1e-6;
  const mismaB = (p, q) => Math.abs(p - q) < 1e-6;
  const mesaPasos3d = {
    id: 'pasos-3d', titulo: '¿Cuántos pasos hicieron falta?', pieza: 'alg-exponencial-3d',
    consigna: 'Elige un lugar: los pasos avanzan solos, no en tiempo real. Pausa, cambia n y gira. El grosor del papel está ampliado.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'papel', texto: 'Papel doblado' }, { valor: 'tablero', texto: 'Tablero con granos' }, { valor: 'pelota', texto: 'Pelota que bota' }, { valor: 'cafe', texto: 'Café que se enfría' }], inicio: 'papel' },
      { id: 'n', etiqueta: 'n, pasos', color: 'c-o', min: 0, max: 7, paso: 1, inicio: 0, decimales: 0, auto: { velocidad: 0.6, modo: 'repite' } },
      { id: 'b', etiqueta: 'b, fracción que queda (pelota y café)', color: 'c-f', min: 0.5, max: 0.8, paso: 0.1, inicio: 0.5, decimales: 1 },
    ],
    dibujo: v => ({ datos: e3(v), estado: {} }),
    lectura: v => {
      const r = e3(v), n = { v: 'c-o', t: f(r.n) }, b = { v: 'c-f', t: f(r.b) }, sal = u => ({ v: 'c-i', t: f(r.y) + u });
      if (r.caso === 'papel' || r.caso === 'tablero') return [{ sup: [b, n] }, ' = ', sal(''), r.caso === 'papel' ? (r.y === 1 ? ' capa' : ' capas') : r.y === 1 ? ' grano' : ' granos', ', así que ', { sub: ['log', b] }, ' ', sal(''), ' = ', n];
      return [`${r.inicial} · `, { sup: [b, n] }, Math.abs(r.y * 100 - Math.round(r.y * 100)) < 1e-9 ? ' = ' : ' ≈ ', sal(r.caso === 'pelota' ? ' m' : ' °C'), r.caso === 'cafe' ? ' sobre el ambiente' : ' de altura'];
    },
    invitaciones: [
      { texto: 'Dobla el papel hasta tener 64 capas. ¿Cuántos dobleces hicieron falta?',
        logrado: v => v.caso === 'papel' && enPaso(v, 6),
        bien: 'Fueron 6 dobleces, porque 2⁶ = 64. Eso responde log₂ 64.',
        pista: 'Cada doblez duplica las capas: 1, 2, 4, 8…' },
      { texto: 'Encuentra la primera casilla con 100 granos o más.',
        logrado: v => v.caso === 'tablero' && enPaso(v, 7),
        bien: 'Hay 64 tras 6 pasos y 128 tras 7: log₂ 100 queda en medio.',
        pista: 'Avanza una casilla a la vez y mira cuándo pasas de 100.' },
      { texto: 'Con b = 0,7, detén la pelota en el primer bote que no llega a 0,5 m.',
        logrado: v => v.caso === 'pelota' && mismaB(v.b, 0.7) && enPaso(v, 4),
        bien: 'Tras 3 botes sube a 0,69 m; tras 4, a 0,48 m.',
        pista: 'Pon b en 0,7 y avanza n de uno en uno.' },
      { texto: 'Guarda dos pelotas con distinto b y el mismo número de botes, 3 o más.',
        logrado: (v, gs) => { const va = q => q.caso === 'pelota' && q.n > 3 - 1e-6 && enPaso(q, v.n); return va(v) && gs.some(q => va(q) && mismaB(q.b, v.b)) && gs.some(q => va(q) && !mismaB(q.b, v.b)); },
        bien: 'La misma cantidad de botes separa mucho las alturas, porque b se multiplica en cada bote.',
        pista: 'Guarda una pelota, cambia solo b y guarda la otra.' },
      { texto: 'Haz que el café quede justo 15 °C sobre el ambiente.',
        logrado: v => v.caso === 'cafe' && Math.abs(v.n - Math.round(v.n)) < 1e-6 && Math.abs(e3(v).y - 15) < 1e-6,
        bien: 'De 60 a 30 y de 30 a 15: dos pasos con b = 0,5.',
        pista: '15 es la cuarta parte de 60.' },
    ],
  };

  // Mesa 1: la base continua, de 0,2 a 4, con su reflejo. Deja probar b = 1, el caso raro: recta horizontal sin logaritmo.
  const mesaBase = {
    id: 'base-libre', titulo: 'La base que se arrastra', pieza: 'ejes',
    consigna: 'Arrastra el punto (1; b) para cambiar la base y el punto naranja para cambiar x. Prueba b = 1 y bases menores que 1.',
    controles: [
      { id: 'b', etiqueta: 'b', color: 'c-f', min: 0.2, max: 4, paso: 0.1, inicio: 1.5, decimales: 1 },
      { id: 'x', etiqueta: 'x', color: 'c-o', min: -3, max: 3, paso: 0.5, inicio: 2, decimales: 1 },
    ],
    dibujo: v => {
      const B = v.b, uno = Math.abs(B - 1) < 1e-9, yx = B ** v.x;
      return { datos: ejesBase(-3, 8, -3, 8, {
        curvas: [
          { puntos: [[-3, -3], [8, 8]], discontinua: true },
          { puntos: muestra(u => B ** u, -3, 8, -3, 8), color: 'i' },
          uno ? { puntos: [[1, -3], [1, 8]], discontinua: true } : { puntos: muestra(u => (u > 0 ? Math.log(u) / Math.log(B) : NaN), 0.01, 8, -3, 8, 300) },
        ],
        puntos: [{ x: 0, y: 1, color: 'i' }, { x: 1, y: B, color: 'f' }, ...(yx <= 8 ? [{ x: v.x, y: yx, color: 'o', guias: true }] : [])],
        alt: `y = ${f(B, 1)} elevado a x y su reflejo en y = x`,
      }, 1), estado: {} };
    },
    lectura: v => {
      const B = v.b, uno = Math.abs(B - 1) < 1e-9;
      return [{ sup: [f(B, 1), f(v.x, 1)] }, ` = ${f(B ** v.x)} · ${uno ? 'b = 1: no hay logaritmo' : B > 1 ? 'crece' : 'decrece'}`];
    },
    arrastres: [
      { id: 'base', etiqueta: 'punto (1; b): la base', color: 'c-f',
        donde: v => { const g = lienzo(-3, 8, -3, 8); return { x: g.X(1), y: g.Y(v.b) }; },
        mover: pt => ({ b: lienzo(-3, 8, -3, 8).aY(pt.y) }) },
      { id: 'entrada', etiqueta: 'punto de la entrada x', color: 'c-o',
        donde: v => { const g = lienzo(-3, 8, -3, 8); return { x: g.X(v.x), y: g.Y(enPlano(v.b ** v.x, -3, 8)) }; },
        mover: pt => ({ x: lienzo(-3, 8, -3, 8).aX(pt.x) }) },
    ],
    // Retos comprobados (docs/teoria.md §4d): calculan bˣ como la curva turquesa, y los cruces con y = x en la misma malla.
    invitaciones: [
      { texto: 'Haz que la curva sea una recta horizontal.',
        logrado: v => Math.abs(v.b - 1) < 1e-9,
        bien: 'Con b = 1, 1ˣ = 1 siempre: no hay logaritmo en base 1.' },
      { texto: 'Consigue que bˣ valga exactamente 8.',
        logrado: v => Math.abs(v.b ** v.x - 8) < 1e-9,
        bien: '2³ = 8, pero también 4 a la 1,5: el exponente depende de la base.' },
      { texto: 'Con una base menor que 1, haz que bˣ pase de 4.',
        logrado: v => v.b < 1 && v.b ** v.x > 4,
        bien: 'Base menor que 1 y x negativo: la salida crece hacia la izquierda.' },
      { texto: 'Haz que la curva toque a su reflejo, con base mayor que 1.',
        logrado: v => v.b > 1 + 1e-9 && tocaDiagonal(v.b),
        bien: 'Ahí bˣ = x. Con b > 1 solo pasa si la base es chica.' },
    ],
  };
  // ¿La curva y = bˣ corta o toca la recta y = x en [−3, 8]? Se busca un cambio de signo de bˣ − x, o un mínimo que llegue a 0.
  const tocaDiagonal = B => { const g = u => B ** u - u; let min = Infinity; for (let i = 0; i <= 1100; i++) { const u = -3 + i * 0.01; min = Math.min(min, g(u)); } return min <= 1e-9; };
  // Mesa 2: la carrera entre bˣ y xᵏ (la idea 1 solo la pregunta con 2ˣ y x²).
  const EJE_CARRERA = { x: { min: 0, max: 8, paso: 1, nombre: 'x', color: 'o', decimales: 0 }, y: { min: 0, max: 100, paso: 20, nombre: 'y', color: 'i', decimales: 0 } };
  const mesaCarrera = {
    id: 'carrera', titulo: 'Carrera: potencia contra exponencial', pieza: 'ejes',
    consigna: 'Elige la base de bˣ y el exponente de xᵏ. Arrastra x y mira quién va adelante. ¿Cuántas veces se cruzan?',
    controles: [
      { id: 'b', etiqueta: 'b', opciones: [{ valor: 1.5, texto: '1,5' }, { valor: 2, texto: '2' }, { valor: 3, texto: '3' }], inicio: 2 },
      { id: 'k', etiqueta: 'k', opciones: [{ valor: 2, texto: '2' }, { valor: 3, texto: '3' }] },
      { id: 'x', etiqueta: 'x', color: 'c-o', min: 0, max: 8, paso: 0.5, inicio: 3, decimales: 1 },
    ],
    dibujo: v => {
      const E = u => v.b ** u, P = u => u ** v.k;
      return { datos: Object.assign({}, EJE_CARRERA, {
        curvas: [{ puntos: muestra(E, 0, 8, 0, 100), color: 'i', rotulo: `${f(v.b, 1)}ˣ` }, { puntos: muestra(P, 0, 8, 0, 100), discontinua: true, rotulo: `x${SUP(v.k)}` }],
        puntos: [...(E(v.x) <= 100 ? [{ x: v.x, y: E(v.x), color: 'i' }] : []), ...(P(v.x) <= 100 ? [{ x: v.x, y: P(v.x) }] : [])],
        alt: `${f(v.b, 1)} elevado a x contra x elevado a ${v.k}; en x = ${f(v.x, 1)} van ${f(E(v.x))} y ${f(P(v.x))}`,
      }), estado: {} };
    },
    lectura: v => {
      const E = v.b ** v.x, P = v.x ** v.k;
      return [`En x = ${f(v.x, 1)}: ${f(v.b, 1)}ˣ = ${f(E, 1)}, x${SUP(v.k)} = ${f(P, 1)}${Math.abs(E - P) < 1e-9 ? ', empatan' : ''}`];
    },
    arrastres: [{ id: 'entrada', etiqueta: 'entrada x', color: 'c-o',
      donde: v => { const g = lienzoDe(EJE_CARRERA); return { x: g.X(v.x), y: g.Y(enPlano(Math.min(v.b ** v.x, v.x ** v.k), 0, 100)) }; },
      mover: pt => ({ x: lienzoDe(EJE_CARRERA).aX(pt.x) }) }],
    invitaciones: [
      { texto: 'Con 2ˣ y x², busca un x donde empaten.',
        logrado: v => v.b === 2 && v.k === 2 && Math.abs(v.b ** v.x - v.x ** v.k) < 1e-9,
        bien: 'Empatan en 2 y en 4; después, 2ˣ ya no se deja alcanzar.' },
      { texto: 'Con k = 3, haz que la exponencial gane después de x = 4.',
        logrado: v => v.k === 3 && v.x > 4 && v.b ** v.x > v.x ** v.k,
        bien: 'Con base 3 empatan en x = 3; después, la exponencial va adelante.' },
      { texto: 'Busca la mayor ventaja de x³ sobre 1,5ˣ.',
        logrado: v => v.b === 1.5 && v.k === 3 && v.x ** 3 - 1.5 ** v.x === Math.max(...XS_CARRERA.map(u => u ** 3 - 1.5 ** u)),
        bien: 'En esta mesa, x³ gana más en x = 8. Más allá, la exponencial remonta.' },
      { texto: 'Con 2ˣ y x², guarda un x con cada una adelante.',
        logrado: (v, guardados) => {
          const lado = w => Math.sign(w.b ** w.x - w.x ** w.k), es22 = w => w.b === 2 && w.k === 2;
          return es22(v) && lado(v) !== 0 && guardados.some(g => es22(g) && lado(g) === -lado(v)) && guardados.some(g => es22(g) && g.x === v.x);
        },
        bien: 'Entre 2 y 4 gana x²; fuera de ese tramo, 2ˣ.' },
    ],
  };
  const XS_CARRERA = Array.from({ length: 17 }, (_, k) => k / 2);
  // Mesa 3: la inecuación con cualquier base, también menor que 1 (la que la idea 6 reserva para predecir).
  const BASES_INEC = { '1/3': 1 / 3, '1/2': 0.5, '2': 2, '3': 3 };
  const mesaInecuacion = {
    id: 'inecuacion', titulo: 'Desigualdad con cualquier base', pieza: 'ejes',
    consigna: 'Elige la base, el sentido y arrastra el corte. El tramo naranja marca las x que cumplen. ¿Cuándo queda a la izquierda?',
    controles: [
      { id: 'b', etiqueta: 'b', opciones: Object.keys(BASES_INEC).map(t => ({ valor: t, texto: t })), inicio: '1/2' },
      { id: 'sentido', etiqueta: 'Pide', opciones: [{ valor: '>', texto: 'mayor' }, { valor: '<', texto: 'menor' }] },
      { id: 'c', etiqueta: 'c', color: 'c-o', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: v => {
      const B = BASES_INEC[v.b], h = B ** v.c, derecha = (B > 1) === (v.sentido === '>');
      return { datos: ejesBase(-3, 3, -1, 10, {
        curvas: [{ puntos: muestra(u => B ** u, -3, 3, -1, 10) }, { puntos: [[-3, h], [3, h]], color: 'i', discontinua: true }, derecha ? tramoX(v.c, 3) : tramoX(-3, v.c)],
        puntos: [{ x: v.c, y: h, color: 'i', guias: true }, { x: v.c, y: -0.6, color: 'o', abierto: true }],
        alt: `${v.b} elevado a x ${v.sentido} ${v.b} elevado a ${v.c}: x ${derecha ? '>' : '<'} ${v.c}`,
      }), estado: {} };
    },
    lectura: v => {
      const B = BASES_INEC[v.b], derecha = (B > 1) === (v.sentido === '>');
      return [`(${v.b})`, { sup: ['', x] }, ` ${v.sentido} (${v.b})`, { sup: ['', f(v.c)] }, '  ⇔  ', x, ` ${derecha ? '>' : '<'} ${f(v.c)}`];
    },
    arrastres: [{ id: 'corte', etiqueta: 'punto de corte', color: 'c-o',
      donde: v => { const g = lienzo(-3, 3, -1, 10); return { x: g.X(v.c), y: g.Y(BASES_INEC[v.b] ** v.c) }; },
      mover: pt => ({ c: lienzo(-3, 3, -1, 10).aX(pt.x) }) }],
    invitaciones: [
      { texto: 'Con una base menor que 1, deja el tramo naranja a la derecha.',
        logrado: v => BASES_INEC[v.b] < 1 && aLaDerecha(v),
        bien: 'Base menor que 1: pedir menor da los x mayores. El orden se invierte.' },
      { texto: 'Con base 3, consigue que cumplan los x menores que −1.',
        logrado: v => v.b === '3' && !aLaDerecha(v) && v.c === -1,
        bien: 'Base mayor que 1: pedir menor da los x menores.' },
      { texto: 'Con base 2, pon la recta cortada a altura 1/4.',
        logrado: v => v.b === '2' && Math.abs(BASES_INEC[v.b] ** v.c - 0.25) < 1e-12,
        bien: '2⁻² = 1/4: un exponente negativo da una fracción.' },
      { texto: 'Guarda dos casos con el mismo sentido y el mismo c, pero tramos opuestos.',
        logrado: (v, guardados) => guardados.some(g => g.sentido === v.sentido && g.c === v.c && aLaDerecha(g) !== aLaDerecha(v))
          && guardados.some(g => g.b === v.b && g.sentido === v.sentido && g.c === v.c),
        bien: 'Solo cambió la base, de un lado del 1 al otro: el tramo se volteó.' },
    ],
  };
  const aLaDerecha = v => (BASES_INEC[v.b] > 1) === (v.sentido === '>');

  const LETRAS = {
    x: 'la entrada de una función, o la incógnita', y: 'la salida de una función', b: 'la base de una potencia o de un logaritmo: positiva y distinta de 1',
    m: 'el exponente de M = 2ᵐ; también, el número que va con x', n: 'el exponente de N = 2ⁿ, el número de pasos o el de partes del año', M: 'un número positivo; también, el dinero final', N: 'otro número positivo, o la cantidad que queda',
    e: 'el número al que se acerca (1 + 1/n)ⁿ: unos 2,718', c: 'la altura de una recta horizontal; en la última mesa, el borde', r: 'la tasa anual, escrita como número: 5 % es 0,05', t: 'el tiempo',
    C: 'el capital: el dinero del inicio', k: 'un exponente conocido', f: 'el nombre de una función', p: 'un número que se suma a x', u: 'un nombre corto para una potencia, como 3ˣ', A: 'la cantidad del inicio', a: 'un número cualquiera, distinto de 0',
  };
  const GLOSARIO = [
    // Idea 1. Ninguno compara 2ˣ con x² (la predicción).
    { termino: 'función exponencial', formas: ['función exponencial', 'funciones exponenciales', 'exponencial', 'exponenciales'],
      def: 'y = bˣ con b > 0, b ≠ 1: si x sube 1, la salida se multiplica por b.', simple: 'La que multiplica siempre por lo mismo en cada paso.', ver: ['logaritmo'],
      ejemplos: ['y = 2ˣ: 1, 2, 4, 8, 16…', 'y = (1/2)ˣ: 1, 1/2, 1/4…', 'y = x³ no lo es: la x está en la base.'] },
    { termino: 'crecimiento exponencial', formas: ['crecimiento exponencial', 'forma exponencial'], def: 'Cambio en que tiempos iguales multiplican siempre por el mismo número mayor que 1.', simple: 'En tiempos iguales se multiplica por lo mismo.', ver: ['función exponencial'],
      ejemplos: ['Unas algas que se duplican cada semana.', 'Un ahorro que gana 10 % cada año.', 'Sumar S/ 50 cada mes no lo es: ahí se suma, no se multiplica.'] },
    // Idea 2. Ninguno habla del logaritmo de una suma (la predicción).
    { termino: 'logaritmo', formas: ['logaritmo', 'logaritmos'], simbolo: 'log', def: 'El exponente al que hay que elevar la base para obtener un número.', simple: 'La respuesta a «¿elevado a cuánto?».', ver: ['argumento', 'base'],
      ejemplos: ['log₂ 8 = 3, porque 2³ = 8.', 'log 100 = 2, porque 10² = 100.', 'log₅ 1 = 0, porque 5⁰ = 1.'] },
    { termino: 'argumento', formas: ['argumento', 'argumentos'], def: 'En un logaritmo, el número del que se saca. En un número complejo, su ángulo.', simple: 'Lo que va al lado de log.', ver: ['logaritmo'],
      ejemplos: ['En log₃ 81 es 81.', 'En log₃ (x − 1) es x − 1.', 'En ln 5 es 5.'] },
    // Idea 3. Ninguno dice hacia qué número va (1 + 1/n)ⁿ salvo la ficha de e, que la app muestra después de la predicción.
    { termino: 'capitalizar', formas: ['capitalizar', 'capitaliza', 'capitalizado', 'capitalizada', 'capitalizando'], def: 'Sumar al dinero el interés ganado, para que desde ese momento también gane interés.', simple: 'Juntar el interés con lo que ya había.',
      ejemplos: ['S/ 100 al 10 %: se suman S/ 10 y quedan S/ 110.', 'El segundo año, el 10 % es de S/ 110: son S/ 11.', 'Si retiras el interés, no ocurre.'] },
    { termino: 'número e', formas: ['número e'], simbolo: 'e', def: 'Constante cercana a 2,71828; es la base de los logaritmos naturales.', simple: 'Un número fijo, como π, que aparece cuando algo crece sin pausa.', ver: ['logaritmo natural'],
      ejemplos: ['e ≈ 2,718.', 'e² ≈ 7,389.', 'Está entre 2 y 3.'] },
    { termino: 'logaritmo natural', formas: ['logaritmo natural', 'logaritmos naturales'], simbolo: 'ln', def: 'El logaritmo de base e.', simple: 'Pregunta: ¿e elevado a cuánto?', ver: ['número e'],
      ejemplos: ['ln e = 1.', 'ln 1 = 0.', 'ln (e⁴) = 4.'] },
    // Idea 4. Ninguno da el dominio de un logaritmo con algo restado (la predicción).
    { termino: 'función logarítmica', formas: ['función logarítmica', 'funciones logarítmicas'], def: 'La inversa de la exponencial de la misma base: recibe el número y da el exponente.', simple: 'La máquina de vuelta de bˣ.', ver: ['función exponencial', 'logaritmo'],
      ejemplos: ['y = log₂ x es la inversa de y = 2ˣ.', 'Con base 3: entra 9, sale 2.', 'Con base 10: entra 1000, sale 3.'] },
    { termino: 'asíntota', formas: ['asíntota', 'asíntotas'], def: 'Recta a la que una gráfica se acerca cada vez más sin llegar a tocarla.', simple: 'Una línea que la curva persigue y no alcanza.',
      ejemplos: ['y = 2ˣ se acerca al eje x por la izquierda.', 'y = 1/x se acerca a los dos ejes.', 'Una recta inclinada no se acerca así al eje x: lo cruza.'] },
    // Idea 5. Ninguno dice qué valor falla en la ecuación de la predicción.
    { termino: 'ecuación exponencial', formas: ['ecuación exponencial', 'ecuaciones exponenciales'], def: 'Ecuación con la incógnita en un exponente.', simple: 'Falta el número de arriba.', ver: ['función exponencial'],
      ejemplos: ['2ˣ = 32.', '9ˣ = 27.', 'x² = 9 no lo es: la incógnita está en la base.'] },
    { termino: 'ecuación logarítmica', formas: ['ecuación logarítmica', 'ecuaciones logarítmicas'], def: 'Ecuación con la incógnita dentro de un logaritmo o en su base.', simple: 'La letra que falta está dentro de un logaritmo.', ver: ['logaritmo', 'argumento'],
      ejemplos: ['log₃ x = 2.', 'log₂ (x + 5) = 4.', 'x + log₂ 8 = 7 no lo es: ahí el logaritmo es un número, 3.'] },
    // Idea 6. Ninguno usa base menor que 1 (la predicción).
    { termino: 'inecuación exponencial', formas: ['inecuación exponencial', 'inecuaciones exponenciales'], def: 'Desigualdad con la incógnita en un exponente.', simple: 'Se piden todos los exponentes que cumplen, no uno solo.', ver: ['inecuación logarítmica'],
      ejemplos: ['2ˣ > 8.', '5ˣ ≤ 125.', '¿Desde qué día hay más de 1000 vistas, si se duplican cada día?'] },
    { termino: 'inecuación logarítmica', formas: ['inecuación logarítmica', 'inecuaciones logarítmicas'], def: 'Desigualdad con la incógnita dentro de un logaritmo.', simple: 'Se piden los números que cumplen, siempre con el argumento positivo.', ver: ['argumento'],
      ejemplos: ['log₂ x < 4.', 'log₃ (x − 1) ≥ 2.', 'x + log 5 > 2 no lo es: la x está fuera del logaritmo.'] },
  ];
  const HISTORIA = {
    texto: 'En 1614, John Napier publicó sus logaritmos para aliviar multiplicaciones, divisiones y raíces largas, donde un error era fácil. Su escala no es la escolar de hoy; las conversaciones con Briggs llevaron a formas más cómodas para calcular. La idea que perdura es convertir productos en sumas. La definición moderna, como inversa de la exponencial, llegó después y trae sus condiciones.',
    pregunta: '¿Cómo convertirías una multiplicación larga en una suma?',
    fuente: { titulo: 'O’Connor y Robertson, John Napier — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Napier/' },
  };
  const IDEAS = [exponencial, logaritmo, numeroE, logaritmica, ecuaciones, inecuaciones];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo ni de la predicción de su idea, y los cuatro
  // primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (reglas 8 y 15; resuelve-repite).
  // Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 y la variante no cambian).
  const normal = t => plano(t).replace(/\s+/g, ' ').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j), t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }

  return {
    unidad: 'algebra.exponenciales-y-logaritmos',
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-exponencial.js', '/nucleo/exponencial3d.js', '/nucleo/kit/piezas/alg-exponencial-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/exponenciales-y-logaritmos.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: la mesa 3D de los pasos (Mesa 7) y tres mesas en el plano; mismos ids, controles, valores y retos de antes.
    laboratorio: [mesaPasos3d, mesaBase, mesaCarrera, mesaInecuacion],
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'pasos-3d': ['exponencial', 'logaritmo'],
      'base-libre': ['exponencial'],
      'carrera': ['exponencial'],
      'inecuacion': ['inecuaciones'],
    },
    ideas: IDEAS,
  };
});
