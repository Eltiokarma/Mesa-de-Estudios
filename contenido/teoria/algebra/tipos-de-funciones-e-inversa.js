/*
 * Teoría de «Tipos de funciones e inversa» (algebra.tipos-de-funciones-e-inversa). Etapa 19 (23 dic 2026): unidad
 * rehecha con el molde de docs/molde-unidad.md y la forma de Álgebra de logica-y-conjuntos.js. Propuesta:
 * docs/etapa19/propuesta-algebra-funciones-inversa.md. Investigación: docs/investigacion/etapa20/
 * algebra.tipos-de-funciones-e-inversa.md (errores REC, ORD, RAM, COD y SOB) y AL29 (f⁻¹ = 1/f) de
 * docs/investigacion/algebra-funciones-ideas-erroneas.md; los demás TFI-* son hipótesis de diseño.
 * Lo que ya enseña algebra.funciones (dominio y rango, composición, reflejos en los ejes) no se repite: aquí se usa.
 * Cinco ideas, con los mismos ids de antes: paridad, monotona, inyectiva, inversa, modelacion.
 * Colores (regla 4; cabecera COLORES y prueba propia): la entrada x (o el tiempo t) en naranja (c-o), la salida y = f(x)
 * (o el volumen V) en turquesa (c-i), lo que se pide, la inversa f⁻¹ y la respuesta en violeta (c-f). Los parámetros
 * (m, b, k, r) van en tinta. Sin verde ni carmín en las ideas; la mesa 3D (lamina-3d) queda como estaba.
 * Intervalos: [a; b] cerrado, ⟨a; b⟩ abierto. Los objetos de cada idea (el puente, la ruta, los casilleros, el
 * termómetro y el tanque) son dibujos de prueba de la pieza alg-tipos (docs/plan-calidad.md, M4).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  // Un cociente que no cabe en dos decimales se anuncia como aproximado (segunda auditoría, 23 dic).
  const justo = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
  const unos = x => (justo(x) ? '' : 'unos ') + f(x);
  const quebrado = (a, b) => `${a / mcd(a, b)}/${b / mcd(a, b)}`;   // 400 y 60 → «20/3» (mcd está más abajo)
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.mezclar = l => { const x = l.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  }
  const plano = t => Kit.plano(t);
  // Opciones distintas por su texto (la correcta primero), hasta cuatro.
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
  function conOpciones(caso, r) {
    for (let i = 0; i < 600; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && c.opciones[0].correcta) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón

  // ---------- Colores de la unidad: un color fijo por variable (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'la entrada x (o el tiempo t)': 'o', 'la salida y = f(x) (o el volumen V)': 'i', 'lo que se pide: la inversa o la respuesta': 'f' };
  const X = { v: 'c-o', t: 'x' }, Y = { v: 'c-i', t: 'y' }, TT = { v: 'c-o', t: 't' }, VV = { v: 'c-i', t: 'V' };
  const FI = { v: 'c-f', t: 'f⁻¹' };
  const MR = t => ({ v: 'c-f', t: String(t) });

  // ---------- Números y textos ----------
  const signo = v => (v < 0 ? `− ${f(-v)}` : `+ ${f(v)}`);
  const par = (u, v) => `(${f(u)};\u00a0${f(v)})`;
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  // Una fracción reducida, como texto: 7/2, −1/26, 3.
  function fr(n, d) {
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    const g = mcd(n, d), p = n / g, q = d / g;
    return q === 1 ? f(p) : `${p < 0 ? '−' : ''}${Math.abs(p)}/${q}`;
  }
  // a·x + b escrito sin «1x», «+ −» ni «+ 0».
  function lin(a, b, v = 'x') {
    const t = a === 0 ? '' : a === 1 ? v : a === -1 ? `−${v}` : `${f(a)}${v}`;
    if (!t) return f(b);
    return b === 0 ? t : `${t} ${signo(b)}`;
  }
  // (x − h)² + k escrito sin «− 0» ni «+ 0».
  const cuadH = (h, k, v = 'x') => `${h === 0 ? `${v}²` : `(${v} ${signo(-h)})²`}${k ? ` ${signo(k)}` : ''}`;
  // x² + b·x + c escrito.
  function cuadE(b, c, v = 'x', sg = 1) {
    let t = `${sg < 0 ? '−' : ''}${v}²`;
    if (b) t += ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : f(Math.abs(b))}${v}`;
    if (c) t += ` ${signo(c)}`;
    return t;
  }
  // Auditoría (23 dic): un cociente exacto con pocos decimales se escribe como decimal (6,5 min, no 13/2).
  const frDec = (n, d) => (Math.abs(n / d * 100 - Math.round(n / d * 100)) < 1e-9 ? f(n / d) : fr(n, d));
  const inter = (a, b, ia = '[', ib = ']') => `${ia}${f(a)};\u00a0${f(b)}${ib}`;
  const infDer = a => `[${f(a)};\u00a0+∞⟩`, infIzq = b => `⟨−∞;\u00a0${f(b)}]`;

  // ---------- Figuras ----------
  const ejesBase = (xm, xM, ym, yM, extra = {}) => Object.assign({
    x: { min: xm, max: xM, paso: 1, cada: 1, nombre: 'x', color: 'o', decimales: 0 },
    y: { min: ym, max: yM, paso: 1, cada: 2, nombre: 'y', color: 'i', decimales: 0 },
  }, extra);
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
  const TIPOS_OBJ = (objeto, arriba, extra = {}) => ({ pieza: 'alg-tipos', dibujo: { datos: Object.assign({ objeto, arriba }, extra), estado: {} } });
  // Gesto directo (docs/teoria.md §4b): manijas en coordenadas de la pieza «ejes», con la inversa lineal de su escala.
  const invLineal = (escala, p, q) => px => p + (px - escala(p)) * (q - p) / (escala(q) - escala(p));
  const EJES = () => Kit.piezas.ejes;
  const lienzoDe = datos => { const g = EJES().geometria(datos); return { X: g.X, Y: g.Y, aX: invLineal(g.X, datos.x.min, datos.x.max), aY: invLineal(g.Y, datos.y.min, datos.y.max) }; };
  const lienzo = (xm, xM, ym, yM) => lienzoDe(ejesBase(xm, xM, ym, yM));

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900 y su tipo corrido dos. _v guarda los datos del caso para la prueba propia, que rehace la
  // respuesta por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[(s + 2) % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    par: 'Par: f(−x) = f(x) para todo x del dominio',
    impar: 'Impar: f(−x) = −f(x) para todo x del dominio',
    simetrico: 'Dominio simétrico: si x está en el dominio, −x también',
    potencias: '(−x) elevado a una potencia par es igual; a una impar, cambia de signo',
    creciente: 'Creciente: al aumentar x, aumenta f(x). Decreciente: f(x) disminuye',
    vertice: 'La parábola (x − h)² + k tiene su vértice en x = h',
    completar: 'x² + bx + c = (x + b/2)² + c − (b/2)²',
    extremos: 'En un intervalo, los extremos están en los bordes o donde la función cambia de sentido',
    inyectiva: 'Inyectiva: entradas distintas dan salidas distintas',
    sobre: 'Sobreyectiva: su rango es todo el codominio',
    biyectiva: 'Biyectiva: inyectiva y sobreyectiva a la vez',
    flecha: 'f: A → B dice que el dominio es A y el codominio es B',
    inversa: 'Si f(a) = b, entonces f⁻¹(b) = a',
    hallar: 'Para hallar f⁻¹: de y = f(x) se despeja x y se cambian los nombres',
    domInv: 'El dominio de f⁻¹ es el rango de f',
    rec: 'f⁻¹ no es 1/f: el −1 no es un exponente',
    modelo: 'El dominio de un modelo son los valores con sentido en la situación',
  };

  // ======================= Idea 1: funciones par e impar =======================
  // Cambia: la función y la entrada a (se arrastra el punto de x = a) · Permanece: los ejes · Progresa: el par de puntos
  // x = a y x = −a · Se reserva: el dominio que no es simétrico (la Predice) · Debe verse: par es espejo en el eje y;
  // impar, alturas opuestas.
  const PARES = { 'x²': v => v * v, 'x³': v => v ** 3, 'x³ − 3x': v => v ** 3 - 3 * v, '|x|': v => Math.abs(v), 'x² + x': v => v * v + v, 'x + 1': v => v + 1 };
  const clase = fn => {
    const xs = [0.5, 1, 1.7, 2.3];
    const esPar = xs.every(v => Math.abs(fn(-v) - fn(v)) < 1e-9), esImpar = xs.every(v => Math.abs(fn(-v) + fn(v)) < 1e-9);
    return esPar ? 'par' : esImpar ? 'impar' : 'ninguna';
  };
  const TXP = { par: 'Par', impar: 'Impar', ninguna: 'Ni par ni impar', ambas: 'Par e impar a la vez' };

  // «¿Qué tipo es?»: una fórmula y su dominio (ℝ, simétrico o no).
  function casoClasifica(r) {
    const c1 = r.ent(2, 4), c2 = r.ent(2, 5), c3 = r.ent(1, 6);
    const FAM = [
      { t: `${c1}x⁴ − ${c2}x²`, neg: `${c1}x⁴ − ${c2}x²`, fn: v => c1 * v ** 4 - c2 * v * v },
      { t: `${c1}x³ + ${c2}x`, neg: `−${c1}x³ − ${c2}x`, fn: v => c1 * v ** 3 + c2 * v },
      { t: `x² + ${c2}x`, neg: `x² − ${c2}x`, fn: v => v * v + c2 * v },
      { t: `${c1}x⁵ − ${c2}x³`, neg: `−${c1}x⁵ + ${c2}x³`, fn: v => c1 * v ** 5 - c2 * v ** 3 },
      { t: `x² + ${c3}`, neg: `x² + ${c3}`, fn: v => v * v + c3 },
      { t: `x³ + ${c3}`, neg: `−x³ + ${c3}`, fn: v => v ** 3 + c3 },
      { t: `|x| + ${c3}`, neg: `|x| + ${c3}`, fn: v => Math.abs(v) + c3 },
    ];
    const F = r.uno(FAM), propia = clase(F.fn);
    const td = r.uno(['R', 'R', 'sim', 'asim']), b = r.ent(2, 5), d = r.ent(1, 3);
    const dom = td === 'R' ? 'ℝ' : td === 'sim' ? inter(-b, b) : inter(-b, b + d);
    const verdad = td === 'asim' ? 'ninguna' : propia;
    const f1 = F.fn(1), fm1 = F.fn(-1), f2 = F.fn(2);
    // Auditoría (23 dic): si f(1) = 0, la comprobación con x = 1 da 0 y 0, iguales y opuestas a la vez; se usa x = 2.
    const xc = verdad !== 'ninguna' && f1 === 0 ? 2 : 1, fxc = F.fn(xc), fmxc = F.fn(-xc);
    const explica = id => {
      if (td === 'asim' && id === propia) return { error: 'TFI-PAR-DOMINIO', siFuera: `Bien cambiar x por −x: f(−x) = ${F.neg}. Pero el dominio ${dom} no es simétrico: ${f(b + d)} está y −${f(b + d)} no.` };
      if (id === 'ambas') return { error: 'TFI-PAR-AMBAS', siFuera: `Bien buscar la simetría. Pero par e impar a la vez solo es la función que vale 0 en todo su dominio, y aquí f(2) = ${f(f2)}.` };
      if (verdad === 'ninguna') return { error: 'TFI-PARIDAD', siFuera: td === 'asim' ? `Bien mirar la fórmula. Pero antes va el dominio: ${dom} no es simétrico, porque ${f(b + d)} está y −${f(b + d)} no.` : `Bien comparar f(−x) con f(x). Pero f(−1) = ${f(fm1)} y f(1) = ${f(f1)}: no son iguales ni opuestas.` };
      if (id === 'ninguna') return { error: 'TFI-PARIDAD', siFuera: `Bien cambiar x por −x. Pero el dominio ${dom} es simétrico y f(−x) = ${F.neg}, que es ${verdad === 'par' ? 'f(x)' : '−f(x)'} para todo x.` };
      return { error: 'TFI-PAR-IMPAR', siFuera: `Bien cambiar x por −x. Pero f(−x) = ${F.neg}: ${verdad === 'par' ? 'da la misma altura que f(x), no la opuesta' : 'da la altura opuesta a f(x), no la misma'}.` };
    };
    const ops = ['par', 'impar', 'ninguna', 'ambas'];
    return {
      pregunta: [`La función f(`, X, `) = ${F.t} tiene dominio ${dom}. ¿Qué tipo de función es?`],
      datos: [DD.par, DD.impar, DD.simetrico],
      opciones: distintas([{ id: 'c', texto: TXP[verdad], correcta: true }, ...r.mezclar(ops.filter(id => id !== verdad)).map(id => Object.assign({ id, texto: TXP[id] }, explica(id)))]),
      solucion: { texto: td === 'asim' ? `El dominio ${dom} no es simétrico: ${f(b + d)} está y −${f(b + d)} no. No es par ni impar.` : `El dominio es simétrico y f(−x) = ${F.neg}. Es ${TXP[verdad].toLowerCase()}.` },
      pasos: [
        { tipo: 'pide', texto: `Piden el tipo de f(x) = ${F.t} con dominio ${dom}: par, impar o ninguna de las dos.` },
        { tipo: 'regla', texto: 'Primero se mira el dominio, que tiene que ser simétrico. Después se cambia x por −x y se compara f(−x) con f(x).' },
        td === 'asim'
          ? { tipo: 'aplica', texto: `El dominio ${dom} no es simétrico: x = ${f(b + d)} está y x = −${f(b + d)} no. Ya no hace falta mirar la fórmula.` }
          : { tipo: 'cuentas', texto: `El dominio ${dom} es simétrico. Se cambia x por −x en cada término de la fórmula:`, ecuacion: [`f(−x) = ${F.neg}`] },
        { tipo: 'sentido', texto: verdad === 'ninguna' ? (td === 'asim' ? `Sin dominio simétrico no puede ser par ni impar, aunque la fórmula sea ${propia === 'ninguna' ? 'cualquiera' : propia}.` : `Comprobación con x = 1: f(−1) = ${f(fm1)} y f(1) = ${f(f1)}, ni iguales ni opuestas.`)
          : `Comprobación con x = ${xc}: f(−${xc}) = ${f(fmxc)} y f(${xc}) = ${f(fxc)}, ${verdad === 'par' ? 'iguales' : 'opuestas'}.` },
      ],
      respuesta: [MR(TXP[verdad])],
      _v: { tipo: 'clasifica', t: F.t, dom: td === 'R' ? null : [-b, td === 'sim' ? b : b + d], correcta: TXP[verdad] },
    };
  }
  // «f es impar y f(3) = 5: ¿cuánto vale f(−3) + 2·f(3)?»
  function casoValor(r) {
    const P = r.uno(['par', 'impar']), otra = P === 'par' ? 'impar' : 'par', a = r.ent(2, 7), k = r.ent(2, 4);
    let b = r.ent(-9, 9); if (b === 0) b = 4;
    const dadoNeg = r() < 0.5;
    const sg = P === 'par' ? 1 : -1;
    const fa = dadoNeg ? sg * b : b, fma = dadoNeg ? b : sg * b;
    const E = fma + k * fa;
    const faO = dadoNeg ? -sg * b : b, fmaO = dadoNeg ? b : -sg * b, Eo = fmaO + k * faO;
    const dado = dadoNeg ? `f(−${a}) = ${f(b)}` : `f(${a}) = ${f(b)}`;
    const op = (v, error, siFuera) => ({ id: `m${error}${v}`, texto: f(v), error, siFuera });
    return {
      pregunta: [`La función f es ${P} y su dominio es ℝ. Si ${dado}, ¿cuánto vale f(−${a}) + ${k}·f(${a})?`],
      datos: [DD[P]],
      opciones: distintas([{ id: 'c', texto: f(E), correcta: true }, ...r.mezclar([
        op(Eo, 'TFI-PAR-IMPAR', `Bien usar la simetría de f. Pero f es ${P}: f(−${a}) es ${P === 'par' ? 'igual a' : 'el opuesto de'} f(${a}). Tomándola como ${otra}, sale ${f(Eo)}.`),
        op(k * fa, 'TFI-OLVIDA-TERMINO', `Bien calcular ${k}·f(${a}). Pero también se suma f(−${a}), que vale ${f(fma)}: sin ese término, sale ${f(k * fa)}.`),
        op(fma + fa, 'TFI-OLVIDA-FACTOR', `Bien hallar f(−${a}) = ${f(fma)} y f(${a}) = ${f(fa)}. Pero f(${a}) va multiplicado por ${k}: sumarlos tal cual da ${f(fma + fa)}.`),
        op(k * fma + fa, 'TFI-OLVIDA-FACTOR', `Bien hallar los dos valores. Pero el ${k} multiplica a f(${a}), no a f(−${a}): así sale ${f(k * fma + fa)}.`),
      ])]),
      solucion: { texto: `Como f es ${P}, f(−${a}) = ${f(fma)} y f(${a}) = ${f(fa)}.`, ecuacion: [`${f(fma)} + ${k}·(${f(fa)}) = ${f(E)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden f(−${a}) + ${k}·f(${a}), sabiendo que f es ${P} y que ${dado}.` },
        { tipo: 'regla', texto: P === 'par' ? 'En una función par, f(−x) = f(x): x y −x tienen la misma altura.' : 'En una función impar, f(−x) = −f(x): x y −x tienen alturas opuestas.' },
        { tipo: 'cuentas', texto: `El valor que falta sale de la simetría: f(−${a}) = ${f(fma)} y f(${a}) = ${f(fa)}. Ahora la suma:`, ecuacion: [`${f(fma)} + ${k}·(${f(fa)}) = ${f(E)}`] },
        { tipo: 'sentido', texto: `Se usó el dato una vez para cada lado: ${P === 'par' ? 'los dos valores son iguales' : 'los dos valores son opuestos'}, como pide una función ${P}.` },
      ],
      respuesta: [MR(f(E))],
      _v: { tipo: 'valor', P, a, k, dadoNeg, b, correcta: E },
    };
  }
  // «f(x) = x³ + (2a − 6)x² + 5x + (b − 4) es impar: ¿cuánto vale a + b?»
  function casoParametros(r) {
    const P = r.uno(['impar', 'par']), pa = r.uno([1, 2, 3]);
    let A = r.ent(-4, 5); if (A === 0) A = 3;
    let B = r.ent(-6, 6); if (B === 0) B = -2;
    const q = pa * A, r1 = r.ent(2, 6);
    const pA = `(${pa === 1 ? '' : pa}a ${signo(-q)})`, pB = `(b ${signo(-B)})`;
    const expr = P === 'impar' ? `x³ + ${pA}x² + ${r1}x + ${pB}` : `x⁴ + ${pA}x³ + ${r1}x² + ${pB}x`;
    const queA = P === 'impar' ? 'el término con x²' : 'el término con x³', queB = P === 'impar' ? 'el número suelto' : 'el término con x';
    const op = (v, error, siFuera) => ({ id: `m${error}${v}`, texto: f(v), error, siFuera });
    const malas = [
      op(A, 'TFI-OLVIDA-B', `Bien hallar a = ${f(A)}. Pero también se anula ${queB}: b = ${f(B)}, y piden a + b.`),
      op(B, 'TFI-OLVIDA-B', `Bien hallar b = ${f(B)}. Pero también se anula ${queA}: a = ${f(A)}, y piden a + b.`),
      op(-A + B, 'TFI-SIGNO', `Bien anular los dos términos. Pero al despejar a se cambió el signo: de ${pa === 1 ? '' : pa}a = ${f(q)} sale a = ${f(A)}, no ${f(-A)}.`),
      op(A * B, 'TFI-PIDE-OTRA', `Bien hallar a = ${f(A)} y b = ${f(B)}. Pero piden la suma a + b, no el producto.`),
    ];
    if (pa > 1) malas.push(op(q + B, 'TFI-SIN-DIVIDIR', `Bien anular los dos términos. Pero de ${pa}a = ${f(q)} sale a = ${f(A)}: falta dividir entre ${pa}.`));
    return {
      pregunta: [`La función f(`, X, `) = ${expr}, con dominio ℝ, es ${P}. ¿Cuánto vale a + b?`],
      datos: [DD[P], P === 'impar' ? 'Una función impar con dominio ℝ no tiene potencias pares de x ni número suelto' : 'Una función par con dominio ℝ no tiene potencias impares de x'],
      opciones: distintas([{ id: 'c', texto: f(A + B), correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `Se anulan ${queA} y ${queB}: a = ${f(A)} y b = ${f(B)}.`, ecuacion: [`${f(A)} ${signo(B)} = ${f(A + B)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden a + b para que f(x) = ${expr} sea ${P}.` },
        { tipo: 'regla', texto: P === 'impar' ? 'Al cambiar x por −x, las potencias pares y el número suelto no cambian de signo: en una impar tienen que valer 0.' : 'Al cambiar x por −x, las potencias impares cambian de signo: en una par tienen que valer 0.' },
        { tipo: 'cuentas', texto: `Se anula ${queA}:`, ecuacion: [`${pa === 1 ? '' : pa}a ${signo(-q)} = 0  ⇒  a = ${f(A)}`] },
        { tipo: 'cuentas', texto: `Se anula ${queB}, y se suman:`, ecuacion: [`b ${signo(-B)} = 0  ⇒  b = ${f(B)}`, SEP, `a + b = ${f(A + B)}`] },
        { tipo: 'sentido', texto: P === 'impar' ? `Queda f(x) = x³ + ${r1}x: solo potencias impares. Es impar.` : `Queda f(x) = x⁴ + ${r1}x²: solo potencias pares. Es par.` },
      ],
      respuesta: ['a + b = ', MR(f(A + B))],
      _v: { tipo: 'parametros', P, pa, q, B, r1, correcta: A + B },
    };
  }
  const TIPOS1 = [casoClasifica, casoValor, casoParametros];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (cuentas-ejemplos.js, en el scratch de la etapa: cada valor se
  // evalúa en las dos entradas). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Misma altura en 2 y −2',
      enunciado: ['Si f(', X, ') = ', X, '² − 3, ¿cuánto vale f(−2)?'], datos: ['(−2)² = 4'],
      solucion: [{ texto: 'Se reemplaza x por −2. El cuadrado de −2 es 4, igual que el de 2.', ecuacion: ['f(−2) = 4 − 3 = 1'] }],
      respuesta: ['f(−2) = ', MR('1')] },
    { nivel: 1, titulo: 'Una impar con un valor',
      enunciado: ['La función f es impar, con dominio ℝ, y f(4) = 7. ¿Cuánto vale f(−4)?'], datos: [DD.impar],
      solucion: [{ texto: 'En una impar, −4 tiene la altura opuesta a la de 4.', ecuacion: ['f(−4) = −f(4) = −7'] }],
      respuesta: ['f(−4) = ', MR('−7')] },
    { nivel: 1, titulo: 'Una par con un valor',
      enunciado: ['La función f es par, con dominio ℝ, y f(−3) = 5. ¿Cuánto vale f(3)?'], datos: [DD.par],
      solucion: [{ texto: 'En una par, 3 y −3 tienen la misma altura.', ecuacion: ['f(3) = f(−3) = 5'] }],
      respuesta: ['f(3) = ', MR('5')] },
    { nivel: 1, titulo: '¿Cuál dominio es simétrico?',
      enunciado: ['¿Cuál de estos dos dominios es simétrico: [−3;\u00a03] o [−3;\u00a05]?'], datos: [DD.simetrico],
      solucion: [{ texto: 'En [−3;\u00a05] está el 4 y no está el −4. En [−3;\u00a03], cada número tiene su opuesto.' }],
      respuesta: [MR('[−3;\u00a03]')] },
    { nivel: 1, titulo: 'Probar con x³',
      enunciado: ['La función f(', X, ') = ', X, '³ tiene dominio ℝ. ¿Es par, impar o ninguna de las dos?'], datos: [DD.par, DD.impar],
      solucion: [{ texto: 'Al cambiar x por −x, el cubo cambia de signo: las alturas son opuestas.', ecuacion: ['f(−x) = −x³ = −f(x)'] }],
      respuesta: [MR('Impar')] },
    { nivel: 2, titulo: 'Dos potencias pares',
      enunciado: ['La función f(', X, ') = ', X, '⁴ − 2', X, '² tiene dominio ℝ. ¿Qué tipo de función es?'], datos: [DD.par, DD.impar, DD.potencias],
      solucion: [{ texto: 'Las dos potencias son pares: no cambian al cambiar x por −x.', ecuacion: ['f(−x) = x⁴ − 2x² = f(x)'] },
        { texto: 'El dominio ℝ es simétrico, así que es par.' }],
      respuesta: [MR('Par')] },
    { nivel: 2, titulo: 'Ni iguales ni opuestas',
      enunciado: ['La función f(', X, ') = ', X, '² + ', X, ' tiene dominio ℝ. ¿Es par, impar o ninguna de las dos?'], datos: [DD.par, DD.impar],
      solucion: [{ texto: 'Basta un par de valores que no cumpla ninguna de las dos igualdades:', ecuacion: ['f(1) = 2', SEP, 'f(−1) = 0'] },
        { texto: '0 no es igual a 2 ni es su opuesto.' }],
      respuesta: [MR('Ni par ni impar')] },
    { nivel: 2, titulo: 'Una impar en el origen',
      enunciado: ['La función f es impar y su dominio es ℝ. ¿Cuánto vale f(0)?'], datos: [DD.impar, '−0 = 0'],
      solucion: [{ texto: 'Con x = 0, la igualdad de las impares compara f(0) con su opuesto:', ecuacion: ['f(0) = −f(0)  ⇒  2·f(0) = 0'] },
        { texto: 'El único número igual a su opuesto es el 0.' }],
      respuesta: ['f(0) = ', MR('0')] },
    { nivel: 2, titulo: 'El dominio decide',
      enunciado: ['La función f(', X, ') = ', X, '³ tiene dominio [−2;\u00a04]. ¿Es impar?'], datos: [DD.impar, DD.simetrico],
      solucion: [{ texto: 'La fórmula cumple f(−x) = −f(x), pero en el dominio está x = 3 y no está x = −3.' },
        { texto: 'El dominio no es simétrico: no es impar ni par.' }],
      respuesta: [MR('No es impar')] },
    { nivel: 2, titulo: 'Completar con la simetría',
      enunciado: ['La función f es par, con dominio ℝ, y se sabe que f(1) = 2 y f(2) = 5. ¿Cuánto vale f(−1) + f(−2)?'], datos: [DD.par],
      solucion: [{ texto: 'Cada entrada negativa tiene la altura de su opuesta:', ecuacion: ['f(−1) = 2', SEP, 'f(−2) = 5'] },
        { texto: 'Se suman:', ecuacion: ['2 + 5 = 7'] }],
      respuesta: [MR('7')] },
    { nivel: 3, titulo: 'Dos valores de una impar',
      enunciado: ['La función f es impar, con dominio ℝ. Si f(3) = 4 y f(−5) = 2, ¿cuánto vale f(−3) + f(5)?'],
      alternativas: ['−6', '6', '2', '−2', '0'],
      datos: [DD.impar],
      solucion: [
        { texto: 'Cada valor pedido es el opuesto de uno conocido:', ecuacion: ['f(−3) = −4', SEP, 'f(5) = −2'] },
        { texto: 'Se suman:', ecuacion: ['−4 + (−2) = −6'] },
        { texto: '6 trata a f como par. 2 cambia solo el signo de f(5), y −2, solo el de f(−3). 0 suma f(3) en lugar de f(5).' },
      ],
      respuesta: [MR('−6')] },
    { nivel: 3, titulo: 'Dos parámetros de una impar',
      enunciado: ['La función f(', X, ') = ', X, '³ + (a − 2)', X, '² + 4', X, ' + (b + 1), con dominio ℝ, es impar. ¿Cuánto vale a + b?'],
      alternativas: ['3', '−3', '1', '2', '−1'],
      datos: [DD.impar, 'Una función impar con dominio ℝ no tiene potencias pares de x ni número suelto'],
      solucion: [
        { texto: 'Se anulan el término con x² y el número suelto:', ecuacion: ['a − 2 = 0  ⇒  a = 2', SEP, 'b + 1 = 0  ⇒  b = −1'] },
        { texto: 'Se suman:', ecuacion: ['2 + (−1) = 1'] },
        { texto: '3 toma b = 1, y −3 toma a = −2: un signo cambiado en cada caso. 2 es solo a, y −1, solo b.' },
      ],
      respuesta: ['a + b = ', MR('1')] },
    { nivel: 3, titulo: 'Dos parámetros de una par',
      enunciado: ['La función f(', X, ') = (a + 3)', X, '³ + 2', X, '² + (b − 5)', X, ' + 4, con dominio ℝ, es par. ¿Cuánto vale a·b?'],
      alternativas: ['15', '−8', '8', '−15', '2'],
      datos: [DD.par, 'Una función par con dominio ℝ no tiene potencias impares de x'],
      solucion: [
        { texto: 'Se anulan los términos con x³ y con x:', ecuacion: ['a + 3 = 0  ⇒  a = −3', SEP, 'b − 5 = 0  ⇒  b = 5'] },
        { texto: 'Se multiplican:', ecuacion: ['(−3)·5 = −15'] },
        { texto: '15 toma a = 3, con el signo cambiado. −8 es a − b; 8, b − a, y 2 es la suma a + b.' },
      ],
      respuesta: ['a·b = ', MR('−15')] },
    { nivel: 3, titulo: 'Producto de par e impar',
      enunciado: ['La función f es par y la función g es impar, las dos con dominio ℝ. ¿Qué tipo de función es h(', X, ') = f(', X, ')·g(', X, ')?'],
      alternativas: ['Par', 'Impar', 'Ni par ni impar', 'Par e impar a la vez', 'Depende de f y de g'],
      datos: [DD.par, DD.impar],
      solucion: [
        { texto: 'Se cambia x por −x: h(−x) = f(−x)·g(−x), y f(−x) = f(x), g(−x) = −g(x). Queda así:', ecuacion: ['h(−x) = f(x)·(−g(x)) = −h(x)'] },
        { texto: 'Las alturas en x y en −x son opuestas, siempre, sean cuales sean f y g.' },
        { texto: '«Par» olvida el signo de g. «Ni par ni impar» y «Depende de f y de g» no hacen la cuenta. «Par e impar a la vez» solo pasa si h vale 0 en todo ℝ, y no se sabe; impar lo es siempre.' },
      ],
      respuesta: ['h es ', MR('Impar')] },
    { nivel: 3, titulo: 'Un dominio con un parámetro',
      enunciado: ['La función f(', X, ') = ', X, '² + 1 tiene dominio [a − 5;\u00a03] y es par. ¿Cuánto vale a?'],
      alternativas: ['8', '−2', '5', '3', '2'],
      datos: [DD.par, DD.simetrico],
      solucion: [
        { texto: 'Para ser par, el dominio tiene que ser simétrico: su borde izquierdo es −3.', ecuacion: ['a − 5 = −3  ⇒  a = 2'] },
        { texto: '8 iguala a − 5 con 3, y −2 iguala a + 5 con 3. 5 deja el dominio en [0;\u00a03], y 3 copia el borde derecho.' },
      ],
      respuesta: ['a = ', MR('2')] },
  ];

  const paridad = {
    id: 'paridad',
    titulo: 'Funciones par e impar',
    pregunta: '¿Cuándo es igual la gráfica a los dos lados del eje y?',
    temas: ['Funciones par e impar'],
    pieza: 'ejes',
    aprendizaje: 'Es par si f(−x) = f(x) e impar si f(−x) = −f(x), en todo su dominio, que tiene que ser simétrico.',
    actividad: 'Elegir una función y comparar la altura en x = a con la altura en x = −a.',
    // Lee: el puente (objeto), qué es −x y qué mirar. No dice que el dominio tenga que ser simétrico (la Predice).
    lee: {
      tarjetas: [
        Object.assign({ titulo: 'El arco de un puente', texto: 'En un puente de arco, dos cables a la misma distancia del centro, uno a cada lado, tienen el mismo largo. Si el eje y pasa por el centro del puente, la altura del arco en x es la misma que en −x.' },
          TIPOS_OBJ('puente', null)),
        { titulo: 'La entrada −x', texto: 'Para cada entrada x, la entrada −x está a la misma distancia del cero, pero del otro lado. Si x vale 2, −x vale −2; si x vale −3, −x vale 3.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una función y mueve el punto naranja, que está en x = a. El punto violeta está en x = −a. Compara sus dos alturas: pueden ser iguales, opuestas o ninguna de las dos cosas.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Elige una función y un valor a. Compara la altura del punto de x\u00a0=\u00a0a con la del punto de x\u00a0=\u00a0−a.',
      mision: {
        texto: 'Busca una función impar y deja el punto naranja en a = 2.',
        logrado: v => clase(PARES[v.fn]) === 'impar' && v.a === 2,
        bien: 'Listo: en x = 2 y en x = −2 las alturas son opuestas.',
      },
      voz: 'En algunas, el eje y hace de espejo.',
      leyenda: [{ s: 'a', t: 'la entrada del punto naranja' }, { s: '−a', t: 'la entrada del punto violeta' }, { s: 'f(x)', t: 'la altura de la gráfica en x' }],
      controles: [
        { id: 'fn', etiqueta: 'f(x)', opciones: Object.keys(PARES).map(t => ({ valor: t, texto: t })), inicio: 'x²' },
        { id: 'a', etiqueta: 'a', color: 'c-o', min: 0.5, max: 2, paso: 0.5, inicio: 1, decimales: 1 },
      ],
      dibujo: v => {
        const g = PARES[v.fn];
        return { datos: ejesBase(-3, 3, -8, 8, {
          curvas: [{ puntos: muestra(g, -3, 3, -8, 8), color: 'i' }],
          puntos: [{ x: v.a, y: g(v.a), color: 'o', guias: true }, { x: -v.a, y: g(-v.a), color: 'f', guias: true }],
          alt: `Gráfica de f(x) = ${v.fn} con los puntos de x = ${f(v.a)} y x = −${f(v.a)}`,
        }), estado: {} };
      },
      lectura: v => {
        const g = PARES[v.fn], p = g(v.a), q = g(-v.a);
        const rel = p === 0 && q === 0 ? 'las dos valen 0' : Math.abs(p - q) < 1e-9 ? 'misma altura' : Math.abs(p + q) < 1e-9 ? 'alturas opuestas' : 'ni iguales ni opuestas';
        // Segunda auditoría (23 dic): con tres decimales los valores salen exactos (1,5³ − 3·1,5 = −1,125, no «−1,13»).
        return [`f(−${f(v.a, 1)})\u00a0=\u00a0${f(q, 3)} y f(${f(v.a, 1)})\u00a0=\u00a0${f(p, 3)}: ${rel}`];
      },
      minimo: 4,
      // Arrastra el punto de x = a por la curva: su espejo en x = −a se mueve solo.
      arrastres: [{ id: 'punto-a', etiqueta: 'punto de x = a', color: 'c-o',
        donde: v => { const g = lienzo(-3, 3, -8, 8); return { x: g.X(v.a), y: g.Y(PARES[v.fn](v.a)) }; },
        mover: pt => ({ a: lienzo(-3, 3, -8, 8).aX(pt.x) }) }],
    },
    predice: {
      pregunta: ['La función f(', X, ') = ', X, '² tiene dominio [−1;\u00a03]. ¿Es una función par?'],
      datos: ['f(x) = x²', 'Dominio de f: [−1;\u00a03]'],
      voz: 'Piensa en cada x del dominio, no solo en la fórmula.',
      opciones: [
        { id: 'c', texto: 'No: 2 está en el dominio y −2 no', correcta: true },
        { id: 'si', texto: 'Sí: (−x)² = x² para todo x', error: 'TFI-PAR-DOMINIO', siFuera: 'Bien ver que la fórmula da lo mismo en x y en −x. Pero en el dominio [−1;\u00a03] está x = 2 y no está x = −2: f(2) no tiene con quién compararse.' },
        { id: 'uno', texto: 'Sí: f(−1) = f(1)', error: 'TFI-PAR-UN-PAR', siFuera: 'Bien comparar f(−1) con f(1): las dos valen 1. Pero par pide eso para cada x del dominio, y x = 3 no tiene pareja en −3.' },
        { id: 'impar', texto: 'No: es impar', error: 'TFI-PAR-IMPAR', siFuera: 'Bien desconfiar de que sea par. Pero impar pediría alturas opuestas, y aquí f(−1) = f(1) = 1.' },
      ],
      dibujo: { datos: ejesBase(-4, 4, -1, 10, { curvas: [{ puntos: muestra(v => v * v, -1, 3, -1, 10), color: 'i' }], puntos: [{ x: -1, y: 1, color: 'i' }, { x: 3, y: 9, color: 'i' }], alt: 'Gráfica de x² desde x = −1 hasta x = 3' }), estado: {} },
      revelar: { datos: ejesBase(-4, 4, -1, 10, {
        // Segunda auditoría (23 dic): «x = −2 no está» se encimaba con «(2; 4)»; va encima de su punto, hacia la izquierda.
        curvas: [{ puntos: muestra(v => v * v, -1, 3, -1, 10), color: 'i' }, { puntos: [[-2, 4], [-2, 4]], color: 'f', rotulo: 'x = −2 no está', en: [-3.9, 4.7] }],
        puntos: [{ x: 2, y: 4, color: 'o', rotulo: '(2; 4)', guias: true }, { x: -2, y: 4, color: 'f', abierto: true }],
        alt: 'Gráfica de x² en [−1;\u00a03]: el punto de x = 2 está y el de x = −2 no',
      }), estado: {} },
      coincide: 'Coincide: la fórmula es simétrica, pero al dominio le falta la mitad del espejo.',
      noCoincide: 'Revisemos: x = 2 está en [−1;\u00a03] y x = −2 no. Para ser par, cada x del dominio necesita a su −x.',
    },
    mira: {
      haz: ['Empareja las de −1 a 1', 'Busca la pareja de x = 2', 'Pasa el dominio a ℝ', 'Prueba con x³'],
      datos: ejesBase(-4, 4, -1, 10, {
        // Segunda auditoría (23 dic): los rótulos de (−1; 1) y (1; 1) se pisaban entre sí y con el eje y (la pieza «ejes» pone
        // el de un punto arriba a la derecha, o a la izquierda si el punto está pasado el 60 % del ancho). Ahora cada uno va
        // al lado de afuera de su punto, a su misma altura; el punto (2; 4) va sin guías, que cruzarían el rótulo de (1; 1).
        curvas: [{ puntos: muestra(v => v * v, -3.1, 3.1, -1, 10), discontinua: true, desde: 4 }, { puntos: muestra(v => v * v, -1, 3, -1, 10), color: 'i', desde: 1 },
          { puntos: [[-1, 1], [-1, 1]], color: 'f', rotulo: '(−1; 1)', en: [-3.05, -0.2], desde: 2 }, { puntos: [[1, 1], [1, 1]], color: 'o', rotulo: '(1; 1)', en: [2.8, -0.2], desde: 2 }],
        puntos: [
          { x: -1, y: 1, color: 'f', desde: 2 }, { x: 1, y: 1, color: 'o', desde: 2 },
          { x: 2, y: 4, color: 'o', rotulo: '(2; 4)', desde: 3 }, { x: -2, y: 4, color: 'f', abierto: true, desde: 3, hasta: 3 },
        ],
        alt: 'Gráfica de x² en [−1;\u00a03]; después, x² en todos los reales, simétrica respecto al eje y',
      }),
      voz: 'Cada x necesita a su pareja −x.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El dominio va de −1 a 3. Para cada x que esté en él, se busca su pareja −x.', ecuacion: ['Dom = [−1;\u00a03]'] },
        { estado: { corte: 2 }, texto: 'Las x entre −1 y 1 tienen pareja, y ahí la altura se repite.', ecuacion: ['f(−1) = f(1) = 1'] },
        { estado: { corte: 3 }, texto: 'Entre 1 y 3 no hay pareja: x = 2 está, pero x = −2 no. El dominio no es simétrico, así que no es par.', ecuacion: ['2 ∈ Dom', SEP, '−2 ∉ Dom'] },
        { estado: { corte: 4 }, texto: 'Con dominio ℝ, la misma fórmula sí es par: su gráfica se refleja en el eje y.', ecuacion: ['f(−x) = (−x)² = x² = f(x)'] },
        { estado: { corte: 4, final: true }, texto: 'En una impar, como x³, las alturas en x y en −x son opuestas: la gráfica se repite al girarla media vuelta en el origen.', ecuacion: ['(−2)³ = −8 = −(2³)'] },
      ],
    },
    regla: {
      texto: 'Una función es par si f(−x) = f(x) para todo x de su dominio: su gráfica es simétrica respecto al eje y. Es impar si f(−x) = −f(x): su gráfica es simétrica respecto al origen. Muchas funciones no son ni par ni impar.',
      ecuacion: ['f(−', X, ') = ', { llave: ['f(', X, ')'], nota: 'par', color: 'c-i' }, '  o  ', { llave: ['−f(', X, ')'], nota: 'impar', color: 'c-i' }, SEP, 'f(−2) = f(2) = 4'],
      condicion: 'el dominio es simétrico: si x está, −x también. Si no lo es, la función no es par ni impar.',
      voz: 'El dominio se mira primero.',
      dibujo: { pieza: 'ejes', datos: ejesBase(-4, 4, -1, 10, {
        curvas: [{ puntos: muestra(v => v * v, -3.1, 3.1, -1, 10), color: 'i' }],
        puntos: [{ x: -2, y: 4, color: 'f', rotulo: '(−2; 4)', guias: true }, { x: 2, y: 4, color: 'o', rotulo: '(2; 4)', guias: true }],
        alt: 'Gráfica de x² con dominio ℝ: los puntos de x = −2 y x = 2 tienen la misma altura, 4',
      }), estado: {} },
    },
    resuelve: { generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { voz: 'Mira el dominio antes que la fórmula.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ======================= Idea 2: monótona y acotada en un intervalo =======================
  // Cambia: los bordes a y b del intervalo, que se arrastran por la curva · Permanece: la parábola y = x² · Progresa: el
  // tramo resaltado y sus valores · Se reserva: el mínimo que cae adentro, no en un borde (la Predice usa otra parábola)
  // · Debe verse: si el tramo no es monótono, el extremo puede estar donde cambia de sentido.
  const cuadr = v => v * v;
  const tramo = (a, bb, fn = cuadr) => {
    const xs = [a, bb, ...(a < 0 && bb > 0 ? [0] : [])], ys = xs.map(fn);
    return { min: Math.min(...ys), max: Math.max(...ys) };
  };
  const fP = v => v * v - 6 * v + 10;   // la parábola de la Predice: (x − 3)² + 1
  // Segunda auditoría (23 dic): el rótulo del mínimo va dentro de la parábola, encima del vértice. La pieza «ejes» pone el
  // rótulo de un punto arriba a la derecha, y ahí la curva que sube lo cruzaba («mín 1» quedaba tachado). Un tramo de un
  // solo punto lleva el rótulo donde se le dice (`en`), como ROT_V0 en la idea 5.
  const ROT_MIN = (rotulo, x) => ({ puntos: [[3, 1], [3, 1]], color: 'f', rotulo, en: [x, 1.8] });

  // «¿Cuál es el mínimo de f en [a; b]?»: el vértice adentro o afuera.
  function casoExtremo(r) {
    const H = r.ent(-2, 3), K = r.ent(-3, 4), fn = v => (v - H) ** 2 + K;
    const dentro = r() < 0.5;
    let a, bb;
    if (dentro) { a = H - r.ent(1, 3); bb = H + r.ent(1, 3); }
    else if (r() < 0.5) { a = H + r.ent(1, 2); bb = a + r.ent(2, 3); }
    else { bb = H - r.ent(1, 2); a = bb - r.ent(2, 3); }
    const pideMin = r() < 0.7, expand = r() < 0.6;
    const B = -2 * H, C = H * H + K;
    const expr = expand ? cuadE(B, C) : cuadH(H, K);
    const fa = fn(a), fb = fn(bb), ys = [fa, fb, ...(dentro ? [K] : [])];
    const bien = pideMin ? Math.min(...ys) : Math.max(...ys), otro = pideMin ? Math.max(...ys) : Math.min(...ys);
    const que = pideMin ? 'mínimo' : 'máximo', sube = a >= H;
    const borde = (x, fx) => ({ id: `b${x}`, texto: f(fx), error: 'TFI-EXT-BORDE',
      siFuera: pideMin ? (dentro ? `Bien calcular el borde: f(${f(x)}) = ${f(fx)}. Pero el vértice, en x = ${f(H)}, está dentro del intervalo, y ahí f baja hasta ${f(K)}.`
        : `Bien calcular el borde: f(${f(x)}) = ${f(fx)}. Pero en todo el intervalo f ${sube ? 'crece' : 'decrece'}: el mínimo está en el otro borde.`)
        : `Bien calcular el borde: f(${f(x)}) = ${f(fx)}. Pero el otro borde está más lejos del vértice, y ahí f es mayor.` });
    const malas = [borde(a, fa), borde(bb, fb),
      { id: 'k', texto: f(K), error: pideMin ? 'TFI-VERT-AFUERA' : 'TFI-MIN-MAX', siFuera: pideMin ? `Bien hallar el vértice: f(${f(H)}) = ${f(K)}. Pero x = ${f(H)} queda fuera de [${f(a)};\u00a0${f(bb)}], y ahí no se puede usar.` : `Bien hallar el vértice: f(${f(H)}) = ${f(K)}. Pero esta parábola abre hacia arriba: su vértice es el punto más bajo, no el más alto.` },
      { id: 'otro', texto: f(otro), error: 'TFI-MIN-MAX', siFuera: `Bien comparar los valores del intervalo. Pero ${f(otro)} es el ${pideMin ? 'máximo' : 'mínimo'}, y piden el ${que}.` },
    ];
    if (expand) malas.push({ id: 'c0', texto: f(C), error: 'TFI-MIN-C', siFuera: `Bien mirar el número suelto de la fórmula. Pero ${f(C)} es f(0), y el ${que} en el intervalo sale de los bordes y del vértice.` });
    return {
      pregunta: [`¿Cuál es el valor ${que} de f(`, X, `) = ${expr} en el intervalo [${f(a)};\u00a0${f(bb)}]?`],
      datos: expand ? [DD.completar, DD.vertice, DD.extremos] : [DD.vertice, DD.extremos],
      opciones: distintas([{ id: 'c', texto: f(bien), correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `El vértice está en x = ${f(H)}, ${dentro ? 'dentro' : 'fuera'} del intervalo. Se comparan ${dentro ? 'los bordes y el vértice' : 'los dos bordes'}.`, ecuacion: [`f(${f(a)}) = ${f(fa)}`, SEP, `f(${f(bb)}) = ${f(fb)}`, ...(dentro ? [SEP, `f(${f(H)}) = ${f(K)}`] : [])] },
      pasos: [
        { tipo: 'pide', texto: `Piden el valor ${que} de f(x) = ${expr} cuando x va de ${f(a)} a ${f(bb)}.` },
        { tipo: 'regla', texto: 'En un intervalo, el mínimo y el máximo están en los bordes o en el punto donde la función cambia de sentido: el vértice.' },
        { tipo: 'cuentas', texto: expand ? `Se completa el cuadrado para hallar el vértice, que está en x = ${f(H)}:` : `El vértice está en x = ${f(H)}, ${dentro ? 'dentro' : 'fuera'} del intervalo.`, ecuacion: expand ? [`${expr} = ${cuadH(H, K)}`] : [`f(${f(H)}) = ${f(K)}`] },
        { tipo: 'cuentas', texto: `Se calculan los valores que compiten${dentro ? ', con el vértice, que está adentro' : ''}:`, ecuacion: [`f(${f(a)}) = ${f(fa)}`, SEP, `f(${f(bb)}) = ${f(fb)}`, ...(dentro ? [SEP, `f(${f(H)}) = ${f(K)}`] : [])] },
        { tipo: 'sentido', texto: `El ${que} es ${f(bien)}. ${dentro && pideMin ? 'Cae adentro, donde la parábola deja de bajar y empieza a subir.' : `Está en un borde: ${dentro ? 'el más lejano del vértice' : `en el intervalo, f solo ${sube ? 'crece' : 'decrece'}`}.`}` },
      ],
      respuesta: [`${que[0].toUpperCase()}${que.slice(1)}: `, MR(f(bien))],
      _v: { tipo: 'extremo', B, C, a, bb, pideMin, correcta: bien },
    };
  }
  // «f(x) = −2x + 5 tiene dominio [−1; 3⟩: ¿cuál es su rango?»
  const GIRA = { '[': ']', '⟨': '⟩', ']': '[', '⟩': '⟨' };
  function rangoDe(m, b0, p, q, ia, ib) {
    const fp = m * p + b0, fq = m * q + b0;
    return m > 0 ? inter(fp, fq, ia, ib) : inter(fq, fp, GIRA[ib], GIRA[ia]);
  }
  function casoRango(r) {
    const m = r.uno([-4, -3, -2, 2, 3, 4]), b0 = r.ent(-6, 6), p = r.ent(-4, 1), q = p + r.ent(2, 5);
    const ia = r.uno(['[', '[', '⟨']), ib = r.uno([']', '⟩', '⟩']);
    const fp = m * p + b0, fq = m * q + b0, dom = inter(p, q, ia, ib), bien = rangoDe(m, b0, p, q, ia, ib);
    const malas = [
      { id: 'dom', texto: dom, error: 'TFI-RANGO-DOMINIO', siFuera: `Bien escribir un intervalo. Pero ${dom} es el dominio, las entradas; el rango son las salidas f(x).` },
      { id: 'sig', texto: rangoDe(-m, b0, p, q, ia, ib), error: 'TFI-SIGNO', siFuera: `Bien evaluar los bordes. Pero la pendiente es ${f(m)}: con ${f(-m)} se obtienen otros valores, ${f(-m * p + b0)} y ${f(-m * q + b0)}.` },
    ];
    if (m < 0) {
      malas.push({ id: 'ord', texto: inter(fp, fq, ia, ib), error: 'TFI-RANGO-ORDEN', siFuera: `Bien calcular f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}. Pero un intervalo va del menor al mayor: f decrece, y ${f(fq)} es el menor.` });
      if (ia !== GIRA[ib]) malas.push({ id: 'cor', texto: inter(fq, fp, ia, ib), error: 'TFI-RANGO-CORCHETE', siFuera: `Bien ordenar los valores. Pero como f decrece, el borde ${f(q)} da el menor valor: su corchete pasa a la izquierda, y el de ${f(p)}, a la derecha.` });
    } else if (ia !== '[' || ib !== ']') malas.push({ id: 'cer', texto: inter(fp, fq), error: 'TFI-RANGO-ABIERTO', siFuera: `Bien calcular f en los bordes. Pero ${ia === '⟨' ? f(p) : f(q)} no está en el dominio, así que su salida tampoco está en el rango.` });
    else malas.push({ id: 'abi', texto: inter(fp, fq, '⟨', '⟩'), error: 'TFI-RANGO-ABIERTO', siFuera: `Bien calcular f en los bordes. Pero los dos bordes están en el dominio: sus salidas, ${f(fp)} y ${f(fq)}, están en el rango.` });
    return {
      pregunta: [`La función f(`, X, `) = ${lin(m, b0)} tiene dominio ${dom}. ¿Cuál es su rango?`],
      datos: [DD.creciente, 'Una recta crece si su pendiente es positiva y decrece si es negativa', 'Si un borde no está en el dominio, su salida no está en el rango'],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `La pendiente es ${f(m)}: f ${m > 0 ? 'crece' : 'decrece'}. Los bordes dan f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}.`, ecuacion: [`Ran = ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el rango de f(x) = ${lin(m, b0)}: las salidas cuando x recorre ${dom}.` },
        { tipo: 'regla', texto: 'Una recta es monótona: sus valores extremos salen de los bordes del dominio. Si decrece, el borde izquierdo da el mayor valor.' },
        { tipo: 'cuentas', texto: 'Se evalúa f en los dos bordes:', ecuacion: [`f(${f(p)}) = ${f(fp)}`, SEP, `f(${f(q)}) = ${f(fq)}`] },
        { tipo: 'aplica', texto: m > 0 ? 'Como f crece, el orden se mantiene, y cada corchete sigue a su borde.' : 'Como f decrece, el orden se invierte: el corchete de cada borde viaja con su salida.', ecuacion: [`Ran = ${bien}`] },
        { tipo: 'sentido', texto: `Cada borde decide su corchete: x = ${f(p)} ${ia === '[' ? 'está' : 'no está'} en el dominio, y x = ${f(q)} ${ib === ']' ? 'está' : 'no está'}.` },
      ],
      respuesta: ['Ran = ', MR(bien)],
      _v: { tipo: 'rango', m, b0, p, q, ia, ib, correcta: bien },
    };
  }
  // «¿En qué intervalo decrece f(x) = x² − 4x + 1?»
  function casoMonotonia(r) {
    const sg = r.uno([1, -1]), h = r.ent(-4, 4);
    let k = r.ent(-5, 5); if (k === h) k = h + 3;
    const B = 2 * h * -sg, C = sg === 1 ? h * h + k : k - h * h;   // sg·(x − h)² + k = sg·x² − 2sg·h·x + …
    const expr = cuadE(sg === 1 ? -2 * h : 2 * h, C, 'x', sg);
    const pide = r.uno(['decreciente', 'creciente']);
    const izq = (sg === 1) === (pide === 'decreciente');
    const bien = izq ? infIzq(h) : infDer(h);
    const malas = [
      { id: 'lado', texto: izq ? infDer(h) : infIzq(h), error: 'TFI-MONO-LADO', siFuera: `Bien hallar el vértice en x = ${f(h)}. Pero la parábola abre hacia ${sg === 1 ? 'arriba' : 'abajo'}: es ${pide} a la ${izq ? 'izquierda' : 'derecha'} del vértice.` },
      { id: 'k1', texto: infIzq(k), error: 'TFI-VERT-ALTURA', siFuera: `Bien completar el cuadrado: el vértice es (${f(h)};\u00a0${f(k)}). Pero el intervalo es de entradas x: se corta en x = ${f(h)}, no en la altura ${f(k)}.` },
      { id: 'k2', texto: infDer(k), error: 'TFI-VERT-ALTURA', siFuera: `Bien completar el cuadrado: el vértice es (${f(h)};\u00a0${f(k)}). Pero el intervalo es de entradas x: se corta en x = ${f(h)}, no en la altura ${f(k)}.` },
    ];
    return {
      pregunta: [`¿En qué intervalo es ${pide} la función f(`, X, `) = ${expr}?`],
      datos: [DD.creciente, DD.completar, sg === 1 ? 'Con x² positivo, la parábola abre hacia arriba' : 'Con −x², la parábola abre hacia abajo'],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `El vértice está en x = ${f(h)} y la parábola abre hacia ${sg === 1 ? 'arriba' : 'abajo'}.`, ecuacion: [`${expr} = ${sg === 1 ? '' : '−'}${cuadH(h, k)}`] },
      pasos: [
        { tipo: 'pide', texto: `La función f(x) = ${expr} tiene dominio ℝ, y piden dónde es ${pide}.` },
        { tipo: 'regla', texto: 'Una parábola cambia de sentido en su vértice. Si abre hacia arriba, decrece a la izquierda del vértice y crece a la derecha; si abre hacia abajo, al revés.' },
        { tipo: 'cuentas', texto: 'Se completa el cuadrado para ver el vértice:', ecuacion: [`${expr} = ${sg === 1 ? '' : '−'}${cuadH(h, k)}`] },
        { tipo: 'aplica', texto: `El vértice está en x = ${f(h)}. La parábola abre hacia ${sg === 1 ? 'arriba' : 'abajo'}, así que es ${pide} a la ${izq ? 'izquierda' : 'derecha'}.`, ecuacion: [bien] },
        { tipo: 'sentido', texto: `El corte va en la entrada del vértice, x = ${f(h)}. La altura del vértice, ${f(k)}, es un valor de salida y no sirve para cortar.` },
      ],
      respuesta: [MR(bien)],
      _v: { tipo: 'monotonia', sg, B, C, h, k, pide, correcta: bien },
    };
  }
  const TIPOS2 = [casoExtremo, casoRango, casoMonotonia];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (cuentas-ejemplos.js). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: '¿Sube o baja?',
      enunciado: ['La función es f(', X, ') = 3', X, ' − 2. Cuando x pasa de 1 a 4, ¿f(x) sube o baja?'], datos: [DD.creciente],
      solucion: [{ texto: 'Se calculan las dos salidas y se comparan:', ecuacion: ['f(1) = 1', SEP, 'f(4) = 10'] }],
      respuesta: ['f(x) ', MR('sube')] },
    { nivel: 1, titulo: 'Una recta que baja',
      enunciado: ['¿Cuál es el valor máximo de f(', X, ') = 7 − 2', X, ' en el intervalo [0;\u00a03]?'], datos: [DD.creciente, DD.extremos],
      solucion: [{ texto: 'Al aumentar x, 7 − 2x disminuye: el mayor valor está en x = 0.', ecuacion: ['f(0) = 7', SEP, 'f(3) = 1'] }],
      respuesta: ['Máximo: ', MR('7')] },
    { nivel: 1, titulo: 'Los extremos en los bordes',
      enunciado: ['La función f(', X, ') = 2', X, ' + 1 crece en todo ℝ. ¿Cuáles son sus valores mínimo y máximo en [1;\u00a05]?'], datos: [DD.creciente, DD.extremos],
      solucion: [{ texto: 'Se evalúa en los dos bordes:', ecuacion: ['f(1) = 3', SEP, 'f(5) = 11'] }],
      respuesta: ['Mínimo ', MR('3'), ' y máximo ', MR('11')] },
    { nivel: 1, titulo: 'Valores entre dos números',
      enunciado: ['La función es f(', X, ') = ', X, '², con ', X, ' en [−1;\u00a02]. ¿Entre qué dos números quedan todos sus valores?'], datos: ['x² nunca es negativo', DD.extremos],
      solucion: [{ texto: 'El menor valor es 0, en x = 0, que está en el intervalo. El mayor está en el borde más lejano del 0:', ecuacion: ['f(0) = 0', SEP, 'f(2) = 4'] }],
      respuesta: ['Entre ', MR('0'), ' y ', MR('4')] },
    { nivel: 1, titulo: 'Leer una tabla',
      enunciado: ['Una tabla da f(1) = 9, f(2) = 7, f(3) = 4 y f(4) = 1. Según la tabla, al aumentar x, ¿f(x) aumenta o disminuye?'], datos: [DD.creciente],
      solucion: [{ texto: 'Cada salida es menor que la anterior: 9, 7, 4, 1.' }],
      respuesta: ['f(x) ', MR('disminuye')] },
    { nivel: 2, titulo: 'El vértice adentro',
      enunciado: ['¿Cuál es el valor mínimo de f(', X, ') = (', X, ' − 1)² + 2 en el intervalo [−1;\u00a04]?'], datos: [DD.vertice, DD.extremos],
      solucion: [{ texto: 'El vértice, en x = 1, está dentro del intervalo. Se comparan bordes y vértice:', ecuacion: ['f(−1) = 6', SEP, 'f(4) = 11', SEP, 'f(1) = 2'] }],
      respuesta: ['Mínimo: ', MR('2')] },
    { nivel: 2, titulo: 'El vértice afuera',
      enunciado: ['¿Cuál es el valor mínimo de f(', X, ') = (', X, ' − 1)² + 2 en el intervalo [2;\u00a05]?'], datos: [DD.vertice, DD.extremos],
      solucion: [{ texto: 'El vértice, en x = 1, queda fuera. En [2;\u00a05] la función solo crece: el mínimo está en el borde izquierdo.', ecuacion: ['f(2) = 3', SEP, 'f(5) = 18'] }],
      respuesta: ['Mínimo: ', MR('3')] },
    { nivel: 2, titulo: 'El rango de una recta',
      enunciado: ['La función f(', X, ') = −3', X, ' + 4 tiene dominio [−1;\u00a02]. ¿Cuál es su rango?'], datos: [DD.creciente, 'Una recta con pendiente negativa decrece'],
      solucion: [{ texto: 'La pendiente es −3: f decrece. El borde izquierdo da el mayor valor.', ecuacion: ['f(−1) = 7', SEP, 'f(2) = −2'] },
        { texto: 'El rango va del menor al mayor.' }],
      respuesta: ['Ran = ', MR('[−2;\u00a07]')] },
    { nivel: 2, titulo: 'Dónde decrece',
      enunciado: ['¿En qué intervalo es decreciente f(', X, ') = (', X, ' + 2)² − 1?'], datos: [DD.vertice, 'Con x² positivo, la parábola abre hacia arriba'],
      solucion: [{ texto: 'El vértice está en x = −2. Una parábola que abre hacia arriba decrece a la izquierda del vértice.' }],
      respuesta: [MR('⟨−∞;\u00a0−2]')] },
    { nivel: 2, titulo: 'Una parábola que abre abajo',
      enunciado: ['¿Cuál es el valor máximo de f(', X, ') = −', X, '² + 4', X, ' en el intervalo [0;\u00a03]?'], datos: ['−x² + 4x = −(x − 2)² + 4', DD.extremos],
      solucion: [{ texto: 'El vértice, en x = 2, es el punto más alto y está en el intervalo. Se compara con los bordes:', ecuacion: ['f(0) = 0', SEP, 'f(3) = 3', SEP, 'f(2) = 4'] }],
      respuesta: ['Máximo: ', MR('4')] },
    { nivel: 3, titulo: 'Mínimo completando el cuadrado',
      enunciado: ['¿Cuál es el valor mínimo de f(', X, ') = ', X, '² − 8', X, ' + 20 en el intervalo [1;\u00a06]?'],
      alternativas: ['4', '13', '8', '20', '−4'],
      datos: [DD.completar, DD.extremos],
      solucion: [
        { texto: 'Se completa el cuadrado: el vértice está en x = 4, dentro de [1;\u00a06].', ecuacion: ['x² − 8x + 20 = (x − 4)² + 4'] },
        { texto: 'Se comparan bordes y vértice:', ecuacion: ['f(1) = 13', SEP, 'f(6) = 8', SEP, 'f(4) = 4'] },
        { texto: '13 y 8 son los bordes. 20 es f(0), con x = 0 fuera del intervalo. −4 resta 20 − 16 al revés.' },
      ],
      respuesta: ['Mínimo: ', MR('4')] },
    { nivel: 3, titulo: 'Un rango con borde abierto',
      enunciado: ['La función f(', X, ') = −2', X, ' + 5 tiene dominio [−1;\u00a03⟩. ¿Cuál es su rango?'],
      alternativas: ['[−1;\u00a07⟩', '[7;\u00a0−1⟩', '⟨−1;\u00a07]', '[−1;\u00a03⟩', '⟨−1;\u00a07⟩'],
      datos: [DD.creciente, 'Si un borde no está en el dominio, su salida no está en el rango'],
      solucion: [
        { texto: 'f decrece. El borde −1 está y da 7; el borde 3 no está y daría −1.', ecuacion: ['f(−1) = 7', SEP, 'f(3) = −1'] },
        { texto: 'Del menor al mayor, cada valor con el corchete de su borde: −1 abierto y 7 cerrado.' },
        { texto: '[−1;\u00a07⟩ deja los corchetes en su sitio, y [7;\u00a0−1⟩ ni siquiera ordena. [−1;\u00a03⟩ es el dominio. ⟨−1;\u00a07⟩ deja fuera el 7.' },
      ],
      respuesta: ['Ran = ', MR('⟨−1;\u00a07]')] },
    { nivel: 3, titulo: 'Máximo en un intervalo',
      enunciado: ['¿Cuál es el valor máximo de f(', X, ') = −', X, '² + 6', X, ' − 5 en el intervalo [0;\u00a04]?'],
      alternativas: ['3', '−5', '9', '4', '6'],
      datos: [DD.completar, DD.extremos],
      solucion: [
        { texto: 'Se completa el cuadrado: el vértice está en x = 3, dentro de [0;\u00a04].', ecuacion: ['−x² + 6x − 5 = −(x − 3)² + 4'] },
        { texto: 'Se comparan bordes y vértice:', ecuacion: ['f(0) = −5', SEP, 'f(4) = 3', SEP, 'f(3) = 4'] },
        { texto: '3 es f(4), y −5 es f(0), el mínimo. 9 olvida el −5 de la fórmula, y 6 es el coeficiente de x.' },
      ],
      respuesta: ['Máximo: ', MR('4')] },
    { nivel: 3, titulo: '¿Dónde crece?',
      enunciado: ['¿En qué intervalo es creciente f(', X, ') = ', X, '² − 4', X, ' + 1?'],
      alternativas: ['⟨−∞;\u00a02]', '[2;\u00a0+∞⟩', '[−3;\u00a0+∞⟩', '⟨−∞;\u00a0−3]', '[−2;\u00a0+∞⟩'],
      datos: [DD.completar, 'Con x² positivo, la parábola abre hacia arriba'],
      solucion: [
        { texto: 'Se completa el cuadrado: el vértice es (2; −3).', ecuacion: ['x² − 4x + 1 = (x − 2)² − 3'] },
        { texto: 'Abre hacia arriba: crece a la derecha de x = 2.' },
        { texto: '⟨−∞;\u00a02] es donde decrece. [−3;\u00a0+∞⟩ y ⟨−∞;\u00a0−3] usan la altura del vértice, −3, que es una salida y no una entrada; [−2;\u00a0+∞⟩ cambia el signo de 2.' },
      ],
      respuesta: [MR('[2;\u00a0+∞⟩')] },
    { nivel: 3, titulo: 'Todos los valores de f',
      enunciado: ['La función f(', X, ') = (', X, ' − 1)² tiene dominio [−2;\u00a02]. ¿Cuál es su rango?'],
      alternativas: ['[1;\u00a09]', '[−2;\u00a02]', '[0;\u00a04]', '[0;\u00a01]', '[0;\u00a09]'],
      datos: [DD.vertice, DD.extremos],
      solucion: [
        { texto: 'El vértice, en x = 1, está en el dominio y da el mínimo. El máximo está en el borde más lejano:', ecuacion: ['f(1) = 0', SEP, 'f(−2) = 9', SEP, 'f(2) = 1'] },
        { texto: '[1;\u00a09] usa solo los bordes, y [−2;\u00a02] es el dominio. [0;\u00a04] olvida el − 1 del paréntesis, y [0;\u00a01] deja fuera el borde −2.' },
      ],
      respuesta: ['Ran = ', MR('[0;\u00a09]')] },
  ];

  const monotona = {
    id: 'monotona',
    titulo: 'Sube, baja y queda acotada',
    pregunta: '¿Dónde está el punto más bajo de una función en un tramo?',
    temas: ['Funciones monótonas y acotadas'],
    pieza: 'ejes',
    aprendizaje: 'En un intervalo, una función monótona solo crece o solo decrece; si cambia de sentido, su extremo puede quedar adentro.',
    actividad: 'Mover los bordes de un intervalo sobre una parábola y ver si sube o baja.',
    // Lee: la ruta (objeto), qué es un intervalo de entradas y qué mirar. No dice dónde cae el mínimo (la Predice).
    lee: {
      tarjetas: [
        Object.assign({ titulo: 'Una ruta en bicicleta', texto: 'El perfil de una ruta muestra la altura del camino según la distancia recorrida. En el primer tramo, a más distancia hay más altura: el camino sube. Pasada la cumbre, cada metro avanzado deja al ciclista más abajo.' },
          TIPOS_OBJ('ruta', null)),
        { titulo: 'Un tramo de entradas', texto: 'Al decir «en el intervalo [1;\u00a05]» se miran solo las entradas x que van de 1 a 5, con los bordes incluidos. Una misma función puede subir en un tramo y bajar en otro.', ecuacion: ['1 ≤ ', X, ' ≤ 5'] },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve los dos bordes del intervalo sobre la parábola y = x². Mira si el tramo turquesa solo sube, solo baja o hace las dos cosas, y entre qué valores queda.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Elige los bordes a y b de un intervalo para y = x². Mira si el tramo turquesa sube, baja o hace las dos cosas.',
      mision: {
        texto: 'Elige un intervalo de ancho 2 donde la función solo baje.',
        logrado: v => Math.max(v.a, v.b) - Math.min(v.a, v.b) === 2 && Math.max(v.a, v.b) <= 0,
        bien: 'Listo: a la izquierda del vértice, x² solo decrece.',
      },
      voz: 'Fíjate dónde queda el punto más bajo del tramo.',
      leyenda: [{ s: 'a', t: 'un borde del intervalo' }, { s: 'b', t: 'el otro borde del intervalo' }, { s: [Y, ' = ', X, '²'], t: 'la parábola que se recorre' }],
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-o', min: -3, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'b', etiqueta: 'b', color: 'c-o', min: -2, max: 3, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => {
        const a = Math.min(v.a, v.b), bb = Math.max(v.a, v.b);
        return { datos: ejesBase(-4, 4, -1, 10, {
          curvas: [{ puntos: muestra(cuadr, -3.2, 3.2, -1, 10), discontinua: true }, ...(bb > a ? [{ puntos: muestra(cuadr, a, bb, -1, 10, 80), color: 'i' }] : [])],
          puntos: [{ x: a, y: a * a, color: 'o' }, { x: bb, y: bb * bb, color: 'o' }],
          alt: `Parábola y = x² con el tramo de x = ${f(a)} a x = ${f(bb)} resaltado`,
        }), estado: {} };
      },
      lectura: v => {
        const a = Math.min(v.a, v.b), bb = Math.max(v.a, v.b), t = tramo(a, bb);
        if (a === bb) return [`Un solo punto: x\u00a0=\u00a0${f(a)}`];
        const tipo = bb <= 0 ? `decrece, de ${f(a * a)} a ${f(bb * bb)}` : a >= 0 ? `crece, de ${f(a * a)} a ${f(bb * bb)}` : `baja y sube; mínimo ${f(t.min)}, máximo ${f(t.max)}`;
        return [`[${f(a)};\u00a0${f(bb)}]: ${tipo}`];
      },
      minimo: 4,
      // Arrastra cada borde por la parábola: a lo ancho mueve a o b.
      arrastres: ['a', 'b'].map(id => ({ id: `borde-${id}`, etiqueta: `borde ${id} del intervalo`, color: 'c-o',
        donde: v => { const g = lienzo(-4, 4, -1, 10); return { x: g.X(v[id]), y: g.Y(v[id] * v[id]) }; },
        mover: pt => ({ [id]: lienzo(-4, 4, -1, 10).aX(pt.x) }) })),
    },
    predice: {
      pregunta: ['La función f(', X, ') = ', X, '² − 6', X, ' + 10 recorre el intervalo [1;\u00a05]. ¿Cuál es su valor mínimo en ese intervalo?'],
      datos: ['f(1) = 5', 'f(5) = 5'],
      voz: '¿La curva baja o sube entre los dos bordes?',
      opciones: [
        { id: 'c', texto: '1', correcta: true },
        { id: 'borde', texto: '5', error: 'TFI-EXT-BORDE', siFuera: 'Bien calcular los bordes: f(1) = f(5) = 5. Pero entre ellos la curva baja y vuelve a subir: el mínimo queda adentro, en x = 3, donde f(3) = 1.' },
        { id: 'cero', texto: '0', error: 'TFI-MIN-CERO', siFuera: 'Bien buscar un valor menor que los bordes. Pero f nunca llega a 0: (x − 3)² + 1 vale al menos 1.' },
        { id: 'diez', texto: '10', error: 'TFI-MIN-C', siFuera: 'Bien mirar el número suelto de la fórmula. Pero 10 es f(0), y x = 0 no está en [1;\u00a05].' },
      ],
      dibujo: { datos: ejesBase(0, 6, 0, 10, { puntos: [{ x: 1, y: 5, color: 'i', rotulo: '(1; 5)' }, { x: 5, y: 5, color: 'i', rotulo: '(5; 5)' }], alt: 'Los puntos de f en los bordes, (1; 5) y (5; 5)' }), estado: {} },
      revelar: { datos: ejesBase(0, 6, 0, 10, {
        curvas: [{ puntos: muestra(fP, 1, 5, 0, 10), color: 'i' }, ROT_MIN('mínimo 1', 2.1)],
        puntos: [{ x: 1, y: 5, color: 'i', rotulo: '(1; 5)' }, { x: 5, y: 5, color: 'i', rotulo: '(5; 5)' }, { x: 3, y: 1, color: 'f', guias: true }],
        alt: 'La curva baja desde (1; 5) hasta (3; 1) y vuelve a subir hasta (5; 5)',
      }), estado: {} },
      coincide: 'Coincide: la curva baja hasta x = 3 y después sube; el mínimo está adentro.',
      noCoincide: 'Revisemos: los bordes valen 5, pero en medio la curva baja. En x = 3 vale 1, menos que en los bordes.',
    },
    mira: {
      haz: ['Completa el cuadrado', 'Mira de 1 a 3', 'Mira de 3 a 5', 'Busca el mínimo y el máximo', 'Mira entre qué valores queda'],
      datos: ejesBase(0, 6, 0, 10, {
        curvas: [{ puntos: muestra(fP, 1, 3, 0, 10), color: 'i', desde: 3 }, { puntos: muestra(fP, 3, 5, 0, 10), color: 'i', desde: 4 }, Object.assign(ROT_MIN('mínimo 1', 2.1), { desde: 5 })],
        // Lector en frío (23 dic): los puntos de los bordes son los mismos de la Predice, con su mismo color (turquesa).
        puntos: [{ x: 1, y: 5, color: 'i', rotulo: '(1; 5)', desde: 1 }, { x: 5, y: 5, color: 'i', rotulo: '(5; 5)', desde: 1 }, { x: 3, y: 1, color: 'f', guias: true, desde: 5 }],
        alt: 'f(x) = x² − 6x + 10 en [1;\u00a05]: decrece hasta x = 3, donde vale 1, y después crece',
      }),
      voz: 'Primero los bordes; después, el vértice.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En los dos bordes, f vale lo mismo.', ecuacion: ['f(1) = 1 − 6 + 10 = 5', SEP, 'f(5) = 25 − 30 + 10 = 5'] },
        { estado: { corte: 2 }, texto: 'Al completar el cuadrado aparece el vértice, en x = 3, dentro de [1;\u00a05].', ecuacion: ['x² − 6x + 10 = (x − 3)² + 1'] },
        { estado: { corte: 3 }, texto: 'De 1 a 3, f decrece: baja de 5 a 1.', ecuacion: ['f(2) = 2', SEP, 'f(3) = 1'] },
        { estado: { corte: 4 }, texto: 'De 3 a 5, f crece: sube de 1 a 5.', ecuacion: ['f(4) = 2'] },
        { estado: { corte: 5 }, texto: 'El cambio de sentido deja el mínimo adentro, en x = 3. El máximo, 5, está en los bordes.', ecuacion: ['mín = f(3) = 1', SEP, 'máx = 5'] },
        { estado: { corte: 5, final: true }, texto: 'Todos los valores quedan entre 1 y 5: en [1;\u00a05], f está acotada.', ecuacion: ['1 ≤ f(', X, ') ≤ 5'] },
      ],
    },
    regla: {
      texto: 'Una función es creciente en un intervalo si, al aumentar x, aumenta f(x), y decreciente si f(x) disminuye. Si es monótona, sus extremos están en los bordes; si cambia de sentido, también se revisa el punto donde cambia. Está acotada si sus valores quedan entre dos números.',
      ecuacion: [{ sub: [X, '1'] }, ' < ', { sub: [X, '2'] }, '  ⇒  ', { llave: ['f(', { sub: [X, '1'] }, ') < f(', { sub: [X, '2'] }, ')'], nota: 'creciente', color: 'c-i' }, SEP, '1 ≤ f(', X, ') ≤ 5 en [1;\u00a05]'],
      condicion: 'se dice en qué intervalo se mira. En otro intervalo, la misma función puede crecer en vez de decrecer.',
      voz: 'Bordes y punto de giro: ahí están los extremos.',
      dibujo: { pieza: 'ejes', datos: ejesBase(0, 6, 0, 10, {
        curvas: [{ puntos: muestra(fP, 1, 5, 0, 10), color: 'i' }, ROT_MIN('mín 1', 2.45)],
        puntos: [{ x: 1, y: 5, color: 'i', rotulo: 'máx 5' }, { x: 5, y: 5, color: 'i' }, { x: 3, y: 1, color: 'f', guias: true }],
        alt: 'f(x) = x² − 6x + 10 en [1;\u00a05]: mínimo 1 en x = 3 y máximo 5 en los bordes',
      }), estado: {} },
    },
    resuelve: { generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { voz: 'Busca el vértice y mira si cae adentro.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ======================= Idea 3: inyectiva, sobreyectiva y biyectiva =======================
  // Cambia: la función y la altura c de la recta horizontal · Permanece: los ejes · Progresa: cuántas veces la recta toca
  // la gráfica · Se reserva: el dominio y el codominio que cambian el tipo de x² (la Predice) · Debe verse: dos cortes son
  // dos entradas con la misma salida.
  const FUNS = { '2x + 1': v => 2 * v + 1, 'x²': v => v * v, 'x³': v => v ** 3, '|x| − 1': v => Math.abs(v) - 1 };
  const cortes = (fn, c, x0 = -4, x1 = 4) => {
    const out = [];
    const N = 800;
    for (let i = 0; i < N; i++) {
      const u = x0 + (x1 - x0) * i / N, w = x0 + (x1 - x0) * (i + 1) / N, du = fn(u) - c, dw = fn(w) - c;
      if (du === 0) out.push(u); else if (du * dw < 0) out.push(u + (w - u) * du / (du - dw));
    }
    return out.filter((z, i, l) => i === 0 || Math.abs(z - l[i - 1]) > 1e-6).map(z => Math.round(z * 100) / 100);
  };
  const TX3 = { 11: 'Biyectiva', 10: 'Solo inyectiva', '01': 'Solo sobreyectiva', '00': 'Ni inyectiva ni sobreyectiva' };

  // «f: A → B, ¿qué tipo es?»: x² + k o |x| + k con dominio y codominio que cambian, o una recta.
  function casoClasifica3(r) {
    const k = r.ent(-3, 4), fam = r.uno(['cuad', 'cuad', 'abs', 'recta']);
    if (fam === 'recta') {
      const m = r.uno([-3, -2, 2, 3, 4]), b0 = r.ent(-5, 5);
      // Auditoría (23 dic): sin «/−3»; con pendiente negativa, el signo va delante de la fracción.
      const xDe = `x = ${b0 ? `(y ${signo(-b0)})` : 'y'}/${m < 0 ? `(${f(m)})` : f(m)}`;
      const ops = [{ id: 'c', texto: TX3[11], correcta: true },
        { id: '10', texto: TX3[10], error: 'TFI-SOB-CODOMINIO', siFuera: `Bien ver que es inyectiva: una recta inclinada no repite salidas. Pero también es sobreyectiva: cualquier y sale de ${xDe}.` },
        { id: '01', texto: TX3['01'], error: 'TFI-INY', siFuera: `Bien ver que llega a todo ℝ. Pero también es inyectiva: si x cambia, ${lin(m, b0)} cambia, porque la pendiente es ${f(m)}.` },
        { id: '00', texto: TX3['00'], error: 'TFI-INY', siFuera: `Bien revisar las dos propiedades. Pero una recta inclinada cumple las dos: no repite salidas y llega a cualquier y.` }];
      return {
        pregunta: [`La función f: ℝ → ℝ es f(`, X, `) = ${lin(m, b0)}. ¿Qué tipo de función es?`],
        datos: [DD.flecha, DD.inyectiva, DD.sobre, DD.biyectiva],
        opciones: distintas([ops[0], ...r.mezclar(ops.slice(1))]),
        solucion: { texto: `Es una recta inclinada: no repite salidas y, para cada y, la entrada ${xDe} existe.` },
        pasos: [
          { tipo: 'pide', texto: `Piden el tipo de f: ℝ → ℝ, f(x) = ${lin(m, b0)}.` },
          { tipo: 'regla', texto: 'Se revisan por separado dos preguntas: si entradas distintas dan salidas distintas y si el rango es todo el codominio.' },
          { tipo: 'cuentas', texto: 'Para cualquier salida y se despeja la entrada, que es única:', ecuacion: [`y = ${lin(m, b0)}  ⇒  ${xDe}`] },
          { tipo: 'sentido', texto: 'Cada y tiene una sola entrada: inyectiva. Y todas las y del codominio ℝ tienen una: sobreyectiva. Es biyectiva.' },
        ],
        respuesta: [MR(TX3[11])],
        _v: { tipo: 'clasifica3', fam, m, b0, correcta: TX3[11] },
      };
    }
    const t = fam === 'cuad' ? cuadH(0, k) : `|x|${k ? ` ${signo(k)}` : ''}`, g = fam === 'cuad' ? v => v * v + k : v => Math.abs(v) + k;
    const domR = r() < 0.5, codR = r() < 0.5;
    const iny = !domR, sob = !codR, clave = `${+iny}${+sob}`;
    const A = domR ? 'ℝ' : '[0;\u00a0+∞⟩', B = codR ? 'ℝ' : infDer(k);
    const p = r.ent(1, 3);
    // Auditoría (23 dic): si la opción falla en las dos propiedades, el porqué corrige las dos, no solo la primera.
    const otra = o => (+o[0] !== +iny && +o[1] !== +sob
      ? (sob ? ` Además, el rango [${f(k)};\u00a0+∞⟩ es todo el codominio: sí es sobreyectiva.` : ` Además, ninguna entrada da y = ${f(k - 1)}: no es sobreyectiva.`)
      : '');
    const explica = o => { const e = explica1(o); return Object.assign(e, { siFuera: e.siFuera + otra(o) }); };
    const explica1 = o => {
      if (+o[0] !== +iny) return iny
        ? { error: 'TFI-INY-DOMINIO', siFuera: `Bien recordar que ${t} repite salidas en ℝ. Pero aquí el dominio es [0;\u00a0+∞⟩: no entran negativos, y ahí f solo crece.` }
        : { error: 'TFI-INY', siFuera: `Bien revisar la gráfica. Pero f(−${p}) = f(${p}) = ${f(g(p))}: dos entradas distintas dan la misma salida.` };
      return sob
        ? { error: 'TFI-SOB-CODOMINIO', siFuera: `Bien ver que f no baja de ${f(k)}. Pero el codominio es ${B}: el rango [${f(k)};\u00a0+∞⟩ lo cubre todo.` }
        : { error: 'TFI-SOB-CODOMINIO', siFuera: `Bien ver que el rango es [${f(k)};\u00a0+∞⟩. Pero el codominio es ℝ, y ninguna entrada da y = ${f(k - 1)}.` };
    };
    return {
      pregunta: [`La función f: ${A} → ${B} es f(`, X, `) = ${t}. ¿Qué tipo de función es?`],
      datos: [DD.flecha, DD.inyectiva, DD.sobre, DD.biyectiva],
      opciones: distintas([{ id: 'c', texto: TX3[clave], correcta: true }, ...r.mezclar(['11', '10', '01', '00'].filter(o => o !== clave)).map(o => Object.assign({ id: `o${o}`, texto: TX3[o] }, explica(o)))]),
      solucion: { texto: `${iny ? 'En [0;\u00a0+∞⟩ f solo crece: es inyectiva' : `f(−${p}) = f(${p}): no es inyectiva`}. El rango es [${f(k)};\u00a0+∞⟩, ${sob ? 'igual al' : 'menor que el'} codominio.` },
      pasos: [
        { tipo: 'pide', texto: `Piden el tipo de f: ${A} → ${B}, f(x) = ${t}.` },
        { tipo: 'regla', texto: 'La inyectividad depende del dominio, y la sobreyectividad, de comparar el rango con el codominio.' },
        { tipo: 'aplica', texto: iny ? `En el dominio [0;\u00a0+∞⟩ no hay negativos y ${t} solo crece: no repite salidas.` : `Con dominio ℝ entran ${p} y −${p}, que dan la misma salida:`, ecuacion: iny ? undefined : [`f(−${p}) = f(${p}) = ${f(g(p))}`] },
        { tipo: 'aplica', texto: `${fam === 'cuad' ? 'x²' : '|x|'} nunca es negativo, así que el rango es [${f(k)};\u00a0+∞⟩. ${sob ? 'Coincide con el codominio.' : `El codominio ℝ tiene valores menores, como ${f(k - 1)}.`}` },
        { tipo: 'sentido', texto: `${iny ? 'Es inyectiva' : 'No es inyectiva'} y ${sob ? 'es sobreyectiva' : 'no es sobreyectiva'}: la respuesta es «${TX3[clave]}».` },
      ],
      respuesta: [MR(TX3[clave])],
      _v: { tipo: 'clasifica3', fam, k, domR, codR, correcta: TX3[clave] },
    };
  }
  // «f(x) = x² − 6x + 1 con dominio [a; +∞⟩: ¿menor a que la hace inyectiva?»
  function casoMenorA(r) {
    let h = r.ent(-4, 5); if (h === 0) h = 2;
    const c = r.ent(-6, 9), k = c - h * h, expr = cuadE(-2 * h, c);
    const op = (v, error, siFuera) => ({ id: `m${error}${v}`, texto: f(v), error, siFuera });
    return {
      pregunta: [`La función f(`, X, `) = ${expr} tiene dominio [a;\u00a0+∞⟩. ¿Cuál es el menor valor de a que la hace inyectiva?`],
      datos: [DD.inyectiva, DD.completar, 'Una parábola no repite salidas a un solo lado de su vértice'],
      opciones: distintas([{ id: 'c', texto: f(h), correcta: true }, ...r.mezclar([
        op(-h, 'TFI-SIGNO', `Bien buscar el vértice. Pero de (x ${signo(-h)})² el vértice está en x = ${f(h)}: el signo cambia al pasar al otro lado.`),
        op(k, 'TFI-VERT-ALTURA', `Bien completar el cuadrado: el vértice es (${f(h)};\u00a0${f(k)}). Pero a es una entrada x: se corta en x = ${f(h)}, no en la altura.`),
        op(2 * h, 'TFI-SIN-DIVIDIR', `Bien usar el coeficiente de x. Pero el vértice está en la mitad: ${f(2 * h)} entre 2 es ${f(h)}.`),
        op(c, 'TFI-MIN-C', `Bien mirar la fórmula. Pero ${f(c)} es f(0), una salida; a es la entrada donde la parábola cambia de sentido.`),
      ])]),
      solucion: { texto: `El vértice está en x = ${f(h)}. Desde ahí hacia la derecha, f solo crece.`, ecuacion: [`${expr} = ${cuadH(h, k)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el menor a para que f(x) = ${expr} sea inyectiva en [a;\u00a0+∞⟩.` },
        { tipo: 'regla', texto: 'Una parábola repite salidas a los dos lados de su vértice. Si el dominio empieza en el vértice, solo queda un lado.' },
        { tipo: 'cuentas', texto: 'Se completa el cuadrado para ver el vértice:', ecuacion: [`${expr} = ${cuadH(h, k)}`] },
        { tipo: 'aplica', texto: `El vértice está en x = ${f(h)}. Con a = ${f(h)}, la parábola solo crece; con un a menor, entra un tramo del otro lado.`, ecuacion: [`a = ${f(h)}`] },
        { tipo: 'sentido', texto: `Comprobación: f(${f(h - 1)}) = f(${f(h + 1)}) = ${f(k + 1)}. Si a fuera ${f(h - 1)}, dos entradas darían la misma salida.` },
      ],
      respuesta: ['a = ', MR(f(h))],
      _v: { tipo: 'menorA', B: -2 * h, c, correcta: h },
    };
  }
  // «f: ℝ → B, f(x) = x² + 4x + 7: ¿qué B la hace sobreyectiva?»
  function casoCodominio(r) {
    let h = r.ent(-4, 4); if (h === 0) h = -3;
    let k = r.ent(-5, 6); if (k === h || k === -h) k = h + 5;
    const c = h * h + k, expr = cuadE(-2 * h, c), bien = infDer(k);
    const malas = [
      { id: 'h', texto: infDer(h), error: 'TFI-VERT-ENTRADA', siFuera: `Bien completar el cuadrado. Pero ${f(h)} es la entrada del vértice; el codominio son salidas, y la menor salida es f(${f(h)}) = ${f(k)}.` },
      { id: 'c0', texto: infDer(c), error: 'TFI-MIN-C', siFuera: `Bien mirar el número suelto. Pero ${f(c)} es f(0), y f baja más: en x = ${f(h)} vale ${f(k)}.` },
      { id: 'R', texto: 'ℝ', error: 'TFI-SOB-CODOMINIO', siFuera: `Bien empezar por todos los reales. Pero (x ${signo(-h)})² nunca es negativo: f no baja de ${f(k)}, y los valores menores quedarían sin entrada.` },
      { id: 'mk', texto: infDer(-k), error: 'TFI-SIGNO', siFuera: `Bien buscar la altura del vértice. Pero en ${cuadH(h, k)} se suma ${f(k)}, así que la menor salida es ${f(k)}, no ${f(-k)}.` },
    ];
    return {
      pregunta: [`La función f(`, X, `) = ${expr} va de ℝ a B, es decir, f: ℝ → B. ¿Qué codominio B la hace sobreyectiva?`],
      datos: [DD.sobre, DD.completar],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `Para ser sobreyectiva, el codominio tiene que ser el rango. La menor salida es ${f(k)}.`, ecuacion: [`${expr} = ${cuadH(h, k)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el codominio B que hace sobreyectiva a f(x) = ${expr}.` },
        { tipo: 'regla', texto: 'Una función es sobreyectiva si su codominio es igual a su rango: hay que hallar todas las salidas.' },
        { tipo: 'cuentas', texto: 'Se completa el cuadrado:', ecuacion: [`${expr} = ${cuadH(h, k)}`] },
        { tipo: 'aplica', texto: `El cuadrado vale 0 o más, así que f vale ${f(k)} o más, y alcanza cada valor desde ${f(k)}.`, ecuacion: [`B = Ran f = ${bien}`] },
        { tipo: 'sentido', texto: `${f(k)} es la altura del vértice, en x = ${f(h)}: es la salida más baja de la parábola.` },
      ],
      respuesta: ['B = ', MR(bien)],
      _v: { tipo: 'codominio', B: -2 * h, c, correcta: bien },
    };
  }
  const TIPOS3 = [casoClasifica3, casoMenorA, casoCodominio];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (cuentas-ejemplos.js). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Dos entradas, una salida',
      enunciado: ['Una función cumple f(1) = 5 y f(4) = 5. ¿Es inyectiva?'], datos: [DD.inyectiva],
      solucion: [{ texto: 'Las entradas 1 y 4 son distintas y dan la misma salida, 5.' }],
      respuesta: [MR('No es inyectiva')] },
    { nivel: 1, titulo: 'La entrada de una salida',
      enunciado: ['La función es f(', X, ') = 2', X, ' + 3. ¿Qué entrada da la salida 11?'], datos: ['Para cada entrada x, la salida es f(x)'],
      solucion: [{ texto: 'Se iguala a 11 y se despeja:', ecuacion: ['2x + 3 = 11  ⇒  x = 4'] }],
      respuesta: ['x = ', MR('4')] },
    { nivel: 1, titulo: 'Un casillero vacío',
      enunciado: ['La función f: {1; 2; 3} → {4; 5; 6; 7} cumple f(1) = 4, f(2) = 5 y f(3) = 6. ¿Es sobreyectiva?'], datos: [DD.flecha, DD.sobre],
      solucion: [{ texto: 'El rango es {4; 5; 6}. El 7 está en el codominio, pero no es salida de ninguna entrada.' }],
      respuesta: [MR('No es sobreyectiva')] },
    { nivel: 1, titulo: 'Una salida imposible',
      enunciado: ['La función f: ℝ → ℝ es f(', X, ') = ', X, '². ¿Hay alguna entrada con f(', X, ') = −4?'], datos: ['El cuadrado de un número real nunca es negativo'],
      solucion: [{ texto: 'x² vale 0 o más. Ninguna entrada da −4, así que f no es sobreyectiva sobre ℝ.' }],
      respuesta: [MR('No hay ninguna')] },
    { nivel: 1, titulo: 'Leer los cortes',
      enunciado: ['La recta horizontal y = 3 toca la gráfica de una función f en dos puntos. ¿Es f inyectiva?'], datos: [DD.inyectiva],
      solucion: [{ texto: 'Cada corte es una entrada con salida 3. Hay dos entradas distintas con la misma salida.' }],
      respuesta: [MR('No es inyectiva')] },
    { nivel: 2, titulo: 'El cuadrado repite',
      enunciado: ['La función f(', X, ') = ', X, '² tiene dominio ℝ. ¿Es inyectiva?'], datos: [DD.inyectiva],
      solucion: [{ texto: 'Basta un par de entradas distintas con la misma salida:', ecuacion: ['f(−3) = f(3) = 9'] }],
      respuesta: [MR('No es inyectiva')] },
    { nivel: 2, titulo: 'Media parábola',
      enunciado: ['La función f(', X, ') = ', X, '² tiene dominio [0;\u00a0+∞⟩. ¿Es inyectiva?'], datos: [DD.inyectiva, DD.creciente],
      solucion: [{ texto: 'Sin negativos en el dominio, x² solo crece: si una entrada es mayor, su salida también.' }],
      respuesta: [MR('Sí es inyectiva')] },
    { nivel: 2, titulo: 'Una recta biyectiva',
      enunciado: ['La función f: ℝ → ℝ es f(', X, ') = 3', X, ' − 1. ¿Qué tipo de función es?'], datos: [DD.flecha, DD.biyectiva],
      solucion: [{ texto: 'Para cada salida y hay una sola entrada:', ecuacion: ['x = (y + 1)/3'] },
        { texto: 'No repite salidas y llega a todo ℝ.' }],
      respuesta: [MR('Biyectiva')] },
    { nivel: 2, titulo: 'El codominio justo',
      enunciado: ['La función f: ℝ → [1;\u00a0+∞⟩ es f(', X, ') = ', X, '² + 1. ¿Es sobreyectiva?'], datos: [DD.flecha, DD.sobre],
      solucion: [{ texto: 'x² + 1 vale 1 o más, y alcanza cada valor desde 1: el rango es [1;\u00a0+∞⟩, igual al codominio.' }],
      respuesta: [MR('Sí es sobreyectiva')] },
    { nivel: 2, titulo: 'Las dos entradas de 1',
      enunciado: ['La función f(', X, ') = |', X, '| tiene dominio [−2;\u00a02]. ¿Qué dos entradas dan la salida 1?'], datos: ['|x| es la distancia de x al cero'],
      solucion: [{ texto: 'Los números a distancia 1 del cero son −1 y 1. Por eso f no es inyectiva.' }],
      respuesta: ['x = ', MR('−1'), ' y x = ', MR('1')] },
    { nivel: 3, titulo: 'Dominio y codominio ajustados',
      enunciado: ['La función f: [0;\u00a0+∞⟩ → [2;\u00a0+∞⟩ es f(', X, ') = ', X, '² + 2. ¿Qué tipo de función es?'],
      alternativas: ['Biyectiva', 'Solo inyectiva', 'Solo sobreyectiva', 'Ni inyectiva ni sobreyectiva', 'No es función'],
      datos: [DD.flecha, DD.inyectiva, DD.sobre],
      solucion: [
        { texto: 'En [0;\u00a0+∞⟩, x² + 2 solo crece: es inyectiva. Su rango es [2;\u00a0+∞⟩, igual al codominio: es sobreyectiva.' },
        { texto: '«Solo inyectiva» no compara el rango con el codominio. «Solo sobreyectiva» y «Ni inyectiva ni sobreyectiva» olvidan que no entran negativos. «No es función» falla: cada x tiene una sola salida.' },
      ],
      respuesta: [MR('Biyectiva')] },
    { nivel: 3, titulo: 'Desde dónde es inyectiva',
      enunciado: ['La función f(', X, ') = ', X, '² − 6', X, ' + 1 tiene dominio [a;\u00a0+∞⟩. ¿Cuál es el menor valor de a que la hace inyectiva?'],
      alternativas: ['−3', '−8', '3', '6', '1'],
      datos: [DD.completar, 'Una parábola no repite salidas a un solo lado de su vértice'],
      solucion: [
        { texto: 'Se completa el cuadrado: el vértice está en x = 3.', ecuacion: ['x² − 6x + 1 = (x − 3)² − 8'] },
        { texto: '−3 cambia el signo, y −8 es la altura del vértice, no una entrada. 6 olvida dividir entre 2, y 1 es f(0).' },
      ],
      respuesta: ['a = ', MR('3')] },
    { nivel: 3, titulo: 'Un codominio para cubrir',
      enunciado: ['La función f: ℝ → B es f(', X, ') = ', X, '² + 4', X, ' + 7. ¿Qué codominio B la hace sobreyectiva?'],
      alternativas: ['[−2;\u00a0+∞⟩', '[7;\u00a0+∞⟩', 'ℝ', '[3;\u00a0+∞⟩', '[2;\u00a0+∞⟩'],
      datos: [DD.sobre, DD.completar],
      solucion: [
        { texto: 'Se completa el cuadrado: la menor salida es 3.', ecuacion: ['x² + 4x + 7 = (x + 2)² + 3'] },
        { texto: '−2 es la entrada del vértice, y 7 es f(0). Con ℝ, los valores menores que 3 quedan sin entrada. 2 cambia el signo de −2.' },
      ],
      respuesta: ['B = ', MR('[3;\u00a0+∞⟩')] },
    { nivel: 3, titulo: 'Un tramo sin repetir',
      enunciado: ['¿En cuál de estos intervalos es inyectiva la función f(', X, ') = |', X, ' − 3| + 1?'],
      alternativas: ['[2;\u00a06]', '[4;\u00a08]', '[0;\u00a04]', '[1;\u00a05]', '[−2;\u00a04]'],
      datos: [DD.inyectiva, '|x − 3| + 1 baja hasta x = 3 y después sube'],
      solucion: [
        { texto: 'En [4;\u00a08] todo queda a la derecha de 3: f solo crece.' },
        { texto: 'Los otros intervalos tienen el 3 adentro, con números a los dos lados: en [2;\u00a06], f(2) = f(4) = 2, y lo mismo pasa en los demás.' },
      ],
      respuesta: [MR('[4;\u00a08]')] },
    { nivel: 3, titulo: 'Tres afirmaciones',
      enunciado: ['¿Son verdaderas (V) o falsas (F)? I. x³ es inyectiva en ℝ. II. x², de ℝ en ℝ, es sobreyectiva. III. 2x + 1, de ℝ en ℝ, es biyectiva.'],
      alternativas: ['VVV', 'FVF', 'VVF', 'FFV', 'VFV'],
      datos: [DD.inyectiva, DD.sobre, DD.biyectiva],
      solucion: [
        { texto: 'I es V: x³ siempre crece. II es F: x² nunca da negativos. III es V: una recta inclinada no repite salidas y llega a todo ℝ.' },
        { texto: 'VVV y VVF dan por buena la II. FVF y FFV niegan la I, y FVF también la III.' },
      ],
      respuesta: [MR('VFV')] },
  ];

  const inyectiva = {
    id: 'inyectiva',
    titulo: 'Inyectiva, sobreyectiva, biyectiva',
    pregunta: '¿Cuándo da cada salida una sola entrada?',
    temas: ['Inyectiva, sobreyectiva y biyectiva'],
    pieza: 'ejes',
    aprendizaje: 'Inyectiva no repite salidas, sobreyectiva llena el codominio y biyectiva hace las dos cosas; el dominio y el codominio deciden.',
    actividad: 'Subir y bajar una recta horizontal y contar cuántas veces toca la gráfica.',
    // Lee: los casilleros (objeto), dominio y codominio, qué mirar. No dice que el dominio cambie el tipo (la Predice).
    lee: {
      tarjetas: [
        Object.assign({ titulo: 'Alumnos y casilleros', texto: 'Si cada alumno recibe su propio casillero y nunca dos comparten uno, la asignación es inyectiva. Si además ningún casillero queda vacío, es sobreyectiva. En el dibujo, el casillero 4 queda vacío.' },
          TIPOS_OBJ('casilleros', null)),
        { titulo: 'Dominio y codominio', texto: 'Al escribir f: A → B se dicen dos conjuntos: el dominio A, de donde salen las entradas, y el codominio B, donde caen las salidas. El rango son las salidas que de verdad aparecen, y puede ser más chico que B.', ecuacion: ['f: A → B'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una función y sube o baja la recta horizontal y = c. Cada punto donde la recta toca la gráfica es una entrada cuya salida es c.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Elige una función y mueve la recta horizontal y = c. Cuenta cuántas veces toca la gráfica.',
      mision: {
        texto: 'Encuentra una altura que la recta toque dos veces.',
        logrado: v => cortes(FUNS[v.fn], v.c).length === 2,
        bien: 'Listo: dos entradas distintas con la misma salida.',
      },
      voz: 'Cada corte es una entrada con la salida c.',
      leyenda: [{ s: 'c', t: 'la altura de la recta horizontal' }, { s: 'f(x)', t: 'la altura de la gráfica en x' }],
      controles: [
        { id: 'fn', etiqueta: 'f(x)', opciones: Object.keys(FUNS).map(t => ({ valor: t, texto: t })), inicio: '2x + 1' },
        { id: 'c', etiqueta: 'c', color: 'c-i', min: -3, max: 5, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => {
        const g = FUNS[v.fn], cs = cortes(g, v.c);
        return { datos: ejesBase(-4, 4, -4, 6, {
          curvas: [{ puntos: muestra(g, -4, 4, -4, 6), color: 'i' }, { puntos: [[-4, v.c], [4, v.c]], color: 'i', discontinua: true }],
          puntos: cs.map(x0 => ({ x: x0, y: v.c, color: 'o' })),
          alt: `Gráfica de f(x) = ${v.fn} y la recta y = ${f(v.c)}, que la toca ${cs.length} ${cs.length === 1 ? 'vez' : 'veces'}`,
        }), estado: {} };
      },
      lectura: v => {
        const n = cortes(FUNS[v.fn], v.c).length;
        return [n === 0 ? `y\u00a0=\u00a0${f(v.c)} no toca la gráfica: ninguna entrada da ${f(v.c)}` : n === 1 ? `y\u00a0=\u00a0${f(v.c)} la toca una vez: una sola entrada` : `y\u00a0=\u00a0${f(v.c)} la toca ${n} veces: ${n} entradas, misma salida`];
      },
      minimo: 4,
      // Arrastra la recta hacia arriba o hacia abajo.
      arrastres: [{ id: 'recta', etiqueta: 'recta horizontal y = c', color: 'c-i',
        donde: v => { const g = lienzo(-4, 4, -4, 6); return { x: g.X(3), y: g.Y(v.c) }; },
        mover: pt => ({ c: lienzo(-4, 4, -4, 6).aY(pt.y) }) }],
    },
    predice: {
      pregunta: ['La función f: [0;\u00a0+∞⟩ → [0;\u00a0+∞⟩ es f(', X, ') = ', X, '². ¿Qué tipo de función es?'],
      datos: ['Dominio: [0;\u00a0+∞⟩', 'Codominio: [0;\u00a0+∞⟩', 'f(2) = 4 y f(3) = 9'],
      voz: 'Mira qué entradas deja pasar el dominio.',
      opciones: [
        { id: 'c', texto: 'Biyectiva', correcta: true },
        { id: 'ni', texto: 'Ni inyectiva ni sobreyectiva', error: 'TFI-INY-DOMINIO', siFuera: 'Bien recordar que en ℝ, f(−2) = f(2). Pero aquí el dominio es [0;\u00a0+∞⟩: −2 no entra, y x² no repite salidas. Además, llega a todo [0;\u00a0+∞⟩.' },
        { id: 'iny', texto: 'Solo inyectiva', error: 'TFI-SOB-CODOMINIO', siFuera: 'Bien ver que no repite salidas. Pero también es sobreyectiva: cada y de [0;\u00a0+∞⟩ sale de la entrada √y, que está en el dominio.' },
        { id: 'sob', texto: 'Solo sobreyectiva', error: 'TFI-INY-DOMINIO', siFuera: 'Bien ver que llega a todo el codominio. Pero también es inyectiva: sin negativos en el dominio, x² solo crece y no repite salidas.' },
      ],
      dibujo: { datos: ejesBase(-4, 4, -1, 10, { puntos: [{ x: 2, y: 4, color: 'i', rotulo: '(2; 4)' }, { x: 3, y: 9, color: 'i', rotulo: '(3; 9)' }], alt: 'Los puntos (2; 4) y (3; 9) de la función' }), estado: {} },
      revelar: { datos: ejesBase(-4, 4, -1, 10, {
        curvas: [{ puntos: muestra(v => v * v, 0, 3.1, -1, 10), color: 'i' }, { puntos: [[-4, 4], [4, 4]], color: 'i', discontinua: true }],
        puntos: [{ x: 2, y: 4, color: 'o', rotulo: 'un solo corte' }],
        alt: 'Media parábola desde el origen: la recta y = 4 la toca una sola vez',
      }), estado: {} },
      coincide: 'Coincide: sin negativos no repite salidas, y llega a todo [0;\u00a0+∞⟩.',
      noCoincide: 'Revisemos: el dominio deja fuera a los negativos, así que cada recta horizontal toca una sola vez. Y cada y ≥ 0 tiene su entrada.',
    },
    mira: {
      haz: ['Traza la recta y = 4', 'Borra la rama izquierda', 'Mira si cubre las salidas', 'Junta las dos cosas'],
      datos: ejesBase(-4, 4, -1, 10, {
        curvas: [
          // Lector en frío (23 dic): la rama izquierda va llena mientras el texto dice que está; no se ve «descartada» antes de tiempo.
          { puntos: muestra(v => v * v, -3.1, 0, -1, 10), color: 'i', desde: 1, hasta: 2 },
          { puntos: muestra(v => v * v, 0, 3.1, -1, 10), color: 'i', desde: 1 },
          { puntos: [[-4, 4], [4, 4]], color: 'i', discontinua: true, desde: 2 },
          // Segunda auditoría (23 dic): «desde 0» va a la izquierda del origen; arriba a la derecha lo cruzaba la curva.
          { puntos: [[0, 0], [0, 0]], color: 'f', rotulo: 'desde 0', en: [-2.3, 0], desde: 4 },
        ],
        puntos: [{ x: -2, y: 4, color: 'o', desde: 2, hasta: 2 }, { x: 2, y: 4, color: 'o', rotulo: '(2; 4)', desde: 2 }, { x: 0, y: 0, color: 'f', desde: 4 }],
        alt: 'x² en ℝ cortada dos veces por y = 4; con dominio [0;\u00a0+∞⟩ queda un solo corte',
      }),
      voz: 'La misma fórmula cambia de tipo con el dominio.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con dominio ℝ, la gráfica de x² tiene dos ramas, una a cada lado del eje y.', ecuacion: ['f(', X, ') = ', X, '²'] },
        { estado: { corte: 2 }, texto: 'La recta y = 4 la toca dos veces: en ℝ, x² no es inyectiva.', ecuacion: ['f(−2) = f(2) = 4'] },
        { estado: { corte: 3 }, texto: 'Con dominio [0;\u00a0+∞⟩ se borra la rama izquierda. Cada recta horizontal toca una sola vez: ahora sí es inyectiva.' },
        { estado: { corte: 4 }, texto: 'Las salidas van desde 0 hacia arriba, sin saltarse ninguna. Con codominio [0;\u00a0+∞⟩, el rango lo cubre todo: es sobreyectiva.', ecuacion: ['Ran f = [0;\u00a0+∞⟩'] },
        { estado: { corte: 4, final: true }, texto: 'Inyectiva y sobreyectiva a la vez: con ese dominio y ese codominio, f es biyectiva.' },
      ],
    },
    regla: {
      texto: 'Una función f: A → B es inyectiva si entradas distintas dan salidas distintas: ninguna recta horizontal toca su gráfica dos veces. Es sobreyectiva si su rango es todo el codominio B. Es biyectiva si es inyectiva y sobreyectiva a la vez.',
      ecuacion: [{ sub: [X, '1'] }, ' ≠ ', { sub: [X, '2'] }, '  ⇒  f(', { sub: [X, '1'] }, ') ≠ f(', { sub: [X, '2'] }, ')', SEP, 'Ran f = B'],
      condicion: 'se dicen el dominio A y el codominio B. Con otros conjuntos, la misma fórmula puede cambiar de tipo.',
      voz: 'Primero los conjuntos; después, la fórmula.',
      dibujo: { pieza: 'ejes', datos: ejesBase(-4, 4, -1, 10, {
        curvas: [{ puntos: muestra(v => v * v, 0, 3.1, -1, 10), color: 'i' }, { puntos: [[-4, 4], [4, 4]], color: 'i', discontinua: true }],
        puntos: [{ x: 2, y: 4, color: 'o', rotulo: '(2; 4)' }],
        alt: 'x² con dominio [0;\u00a0+∞⟩: la recta y = 4 la toca una sola vez',
      }), estado: {} },
    },
    resuelve: { generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { voz: 'Mira el dominio y el codominio antes que la fórmula.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ======================= Idea 4: función inversa =======================
  // Cambia: la pendiente m y la altura b de una recta · Permanece: la recta y = x · Progresa: el punto de x = 1 y su
  // reflejo · Se reserva: f⁻¹(10) de 2x + 6 (la Predice) · Debe verse: la inversa cambia entrada por salida y su gráfica
  // es el reflejo en y = x.
  const PEND = [-2, -1, 0.5, 1, 2, 3];
  // Lector en frío (23 dic): la misma escala en los dos ejes, para que y = x salga a 45° y el reflejo se vea como espejo.
  // El plano útil mide 254 × 170 px: el eje x abarca 1,5 veces lo que abarca el eje y (18 contra 12 unidades).
  const ejInv = (extra = {}) => Object.assign({
    x: { min: -6, max: 12, paso: 1, cada: 2, nombre: 'x', color: 'o', decimales: 0 },
    y: { min: -4, max: 8, paso: 1, cada: 2, nombre: 'y', color: 'i', decimales: 0 },
  }, extra);
  // La recta y la inversa recortadas a la ventana [−6; 12] × [−4; 8].
  const enVentana = (m, b0) => muestra(v => m * v + b0, -6, 12, -4, 8, 80);
  const invVentana = (m, b0) => muestra(v => (v - b0) / m, -6, 12, -4, 8, 80);
  // Predice, Mira y la regla: [−5; 13] × [−2; 10], misma escala en los dos ejes.
  const EJX_INV = { min: -5, max: 13, paso: 1, cada: 2, nombre: 'x', color: 'o', decimales: 0 };
  const EJY_INV = { min: -2, max: 10, paso: 1, cada: 2, nombre: 'y', color: 'i', decimales: 0 };

  // «f(x) = 2x + 6: ¿cuánto vale f⁻¹(10)?»
  function casoInvValor(r) {
    const m = r.uno([-4, -3, -2, 2, 3, 4, 5]), b0 = r.ent(-8, 8), p = r.ent(-5, 6), q = m * p + b0;
    const fq = m * q + b0;
    const op = (texto, error, siFuera) => ({ id: `m${error}${texto}`, texto, error, siFuera });
    return {
      pregunta: [`La función es f(`, X, `) = ${lin(m, b0)}. ¿Cuánto vale `, FI, `(${f(q)})?`],
      datos: [DD.inversa, DD.rec],
      opciones: distintas([{ id: 'c', texto: f(p), correcta: true }, ...r.mezclar([
        op(f(fq), 'TFI-INV-DIRECTA', `Bien reemplazar en la fórmula. Pero ${f(fq)} es f(${f(q)}); f⁻¹(${f(q)}) pide la entrada que da ${f(q)}, y esa es ${f(p)}.`),
        op(fr(1, fq), 'TFI-INV-RECIPROCO', `Bien calcular f(${f(q)}) = ${f(fq)}. Pero el −1 de f⁻¹ no es un exponente: ${fr(1, fq)} es 1/f(${f(q)}), no la inversa.`),
        op(fr(q + b0, m), 'TFI-SIGNO', `Bien despejar dividiendo entre ${f(m)}. Pero el ${f(Math.abs(b0))} se pasa al otro lado con el signo cambiado: (${f(q)} ${signo(-b0)})/${m < 0 ? `(${f(m)})` : f(m)}.`),
        op(f((q - b0) * m), 'TFI-INV-MULTIPLICA', `Bien restar primero. Pero f multiplica por ${f(m)}, así que la inversa divide entre ${f(m)}, no multiplica.`),
      ])]),
      solucion: { texto: `Se busca la entrada que da ${f(q)}: se iguala la fórmula y se despeja.`, ecuacion: [`${lin(m, b0)} = ${f(q)}  ⇒  x = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden f⁻¹(${f(q)}): la entrada de f cuya salida es ${f(q)}.` },
        { tipo: 'regla', texto: 'Si f(a) = b, entonces f⁻¹(b) = a. La inversa recorre el camino al revés.' },
        { tipo: 'cuentas', texto: 'Se iguala la fórmula a la salida dada y se despeja x:', ecuacion: [`${lin(m, b0)} = ${f(q)}`, SEP, `x = (${f(q)} ${signo(-b0)})/${m < 0 ? `(${f(m)})` : f(m)} = ${f(p)}`] },
        { tipo: 'sentido', texto: `Comprobación: f(${f(p)}) = ${f(m)}·(${f(p)}) ${signo(b0)} = ${f(q)}. La entrada ${f(p)} da la salida ${f(q)}.` },
      ],
      respuesta: [FI, `(${f(q)}) = `, MR(f(p))],
      _v: { tipo: 'invValor', m, b0, q, correcta: p },
    };
  }
  // «f(x) = (2x + 1)/(x − 3): ¿cuál es f⁻¹(x)?»
  const cociente = (a, b0, c) => `(${lin(a, b0)})/(${lin(1, -c)})`;
  function casoInvRegla(r) {
    const a = r.ent(1, 4);
    let c = r.ent(-4, 4); if (c === 0 || c === a) c = a + 1;
    let b0 = r.ent(-5, 5);
    for (let i = 0; i < 20 && (b0 === 0 || -a * c - b0 === 0 || b0 === c || b0 === a); i++) b0 = r.ent(-6, 6);
    if (b0 === 0 || -a * c - b0 === 0) b0 = 1 - a * c;   // ad − bc ≠ 0: si no, f sería constante
    const F = cociente(a, b0, c), bien = cociente(c, b0, a), xp = a * (c + 1) + b0 === c + 1 ? c + 2 : c + 1;
    const malas = [
      { id: 'rec', texto: `(${lin(1, -c)})/(${lin(a, b0)})`, error: 'TFI-INV-RECIPROCO', siFuera: 'Bien buscar otra fracción. Pero voltear f da 1/f, no f⁻¹: el −1 no es un exponente.' },
      { id: 'mis', texto: F, error: 'TFI-INV-DIRECTA', siFuera: `Bien plantear y = ${F}. Pero después de despejar x, la fórmula cambia: comprueba con un valor y verás que no deshace a f.` },
      { id: 'sig', texto: cociente(c, -b0, a), error: 'TFI-SIGNO', siFuera: `Bien juntar los términos con x. Pero el ${f(Math.abs(b0))} cambió de signo sin pasar de lado: queda ${f(b0)} en el numerador.` },
      { id: 'cru', texto: `(${lin(c, b0)})/(${lin(1, -c)})`, error: 'TFI-INV-A-MEDIAS', siFuera: `Bien escribir el numerador ${lin(c, b0)}. Pero el denominador también cambia: es x ${signo(-a)}, no x ${signo(-c)}.` },
    ];
    return {
      pregunta: [`La función es f(`, X, `) = ${F}. ¿Cuál es `, FI, '(', X, ')?'],
      datos: [DD.hallar, DD.rec],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: 'Se escribe y = f(x), se despeja x y se cambian los nombres.', ecuacion: [`x(y ${signo(-a)}) = ${lin(c, b0, 'y')}`, SEP, `f⁻¹(x) = ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden la fórmula de f⁻¹ para f(x) = ${F}.` },
        { tipo: 'regla', texto: 'Para hallar f⁻¹ se escribe y = f(x), se despeja x y al final se cambian los nombres de x e y.' },
        { tipo: 'cuentas', texto: 'Se pasa el denominador multiplicando y se juntan los términos con x:', ecuacion: [`y(${lin(1, -c)}) = ${lin(a, b0)}`, SEP, `xy − ${a === 1 ? '' : f(a)}x = ${lin(c, b0, 'y')}`] },
        { tipo: 'cuentas', texto: 'Se saca x de factor común, se despeja y se cambian los nombres:', ecuacion: [`x = ${cociente(c, b0, a).replace(/x/g, 'y')}`, SEP, `f⁻¹(x) = ${bien}`] },
        { tipo: 'sentido', texto: `Comprobación con x = ${f(xp)}: f(${f(xp)}) = ${fr(a * xp + b0, xp - c)}, y f⁻¹ de ese valor devuelve ${f(xp)}.` },
      ],
      respuesta: [FI, '(', X, ') = ', MR(bien)],
      _v: { tipo: 'invRegla', a, b0, c, correcta: bien },
    };
  }
  // «f(x) = 3x − 2 con x en ⟨1; 4]: ¿cuál es el dominio de f⁻¹?»
  function casoDomInv(r) {
    const m = r.uno([-3, -2, 2, 3, 4]), b0 = r.ent(-5, 5), p = r.ent(-3, 2), q = p + r.ent(2, 4);
    const ia = r.uno(['[', '⟨']), ib = r.uno([']', '⟩']);
    const dom = inter(p, q, ia, ib), bien = rangoDe(m, b0, p, q, ia, ib), fp = m * p + b0, fq = m * q + b0;
    const fip = (p - b0) / m, fiq = (q - b0) / m;
    const malas = [
      { id: 'dom', texto: dom, error: 'TFI-DOMINV-IGUAL', siFuera: `Bien escribir un intervalo. Pero ${dom} es el dominio de f; el de f⁻¹ son las salidas de f, su rango.` },
      { id: 'sig', texto: rangoDe(m, -b0, p, q, ia, ib), error: 'TFI-SIGNO', siFuera: `Bien evaluar f en los bordes. Pero el número suelto es ${f(b0)}: f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}.` },
    ];
    if (Number.isInteger(fip) && Number.isInteger(fiq)) malas.push({ id: 'finv', texto: rangoDe(1 / m, -b0 / m, p, q, ia, ib), error: 'TFI-DOMINV-APLICA', siFuera: `Bien pensar en f⁻¹. Pero aplicarla al dominio de f no sirve: las entradas de f⁻¹ son las salidas de f.` });
    if (m < 0) malas.push({ id: 'ord', texto: inter(fp, fq, ia, ib), error: 'TFI-RANGO-ORDEN', siFuera: `Bien hallar f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}. Pero f decrece: el intervalo va del menor al mayor, desde ${f(fq)}.` });
    else malas.push({ id: 'ab', texto: inter(fp, fq, ia === '[' ? '⟨' : '[', ib === ']' ? '⟩' : ']'), error: 'TFI-RANGO-CORCHETE', siFuera: `Bien hallar las salidas de los bordes. Pero cada corchete viaja con su borde: ${f(p)} ${ia === '[' ? 'está' : 'no está'} en el dominio, así que ${f(fp)} ${ia === '[' ? 'está' : 'no está'} en el rango.` });
    return {
      pregunta: [`La función f(`, X, `) = ${lin(m, b0)} tiene dominio ${dom}. ¿Cuál es el dominio de `, FI, '?'],
      datos: [DD.domInv, 'Si un borde no está en el dominio, su salida no está en el rango'],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `El dominio de f⁻¹ es el rango de f. Los bordes dan f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}.`, ecuacion: [`Dom f⁻¹ = ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el dominio de f⁻¹, sabiendo que f(x) = ${lin(m, b0)} tiene dominio ${dom}.` },
        { tipo: 'regla', texto: 'La inversa cambia entradas por salidas: el dominio de f⁻¹ es el rango de f.' },
        { tipo: 'cuentas', texto: `f es una recta que ${m > 0 ? 'crece' : 'decrece'}: su rango sale de los bordes.`, ecuacion: [`f(${f(p)}) = ${f(fp)}`, SEP, `f(${f(q)}) = ${f(fq)}`] },
        { tipo: 'aplica', texto: `Del menor al mayor, cada valor con el corchete de su borde:`, ecuacion: [`Dom f⁻¹ = Ran f = ${bien}`] },
        { tipo: 'sentido', texto: `f⁻¹ devuelve cada salida a su entrada: f⁻¹(${f(fp)}) = ${f(p)} y f⁻¹(${f(fq)}) = ${f(q)}.` },
      ],
      respuesta: ['Dom ', FI, ' = ', MR(bien)],
      _v: { tipo: 'domInv', m, b0, p, q, ia, ib, correcta: bien },
    };
  }
  // «f(x) = (x − 2)² + 3 con x ≥ 2: ¿cuánto vale f⁻¹(12)?»
  function casoInvCuad(r) {
    const h = r.ent(0, 3), k = r.ent(-4, 5), d = r.ent(1, 4), p = h + d, q = d * d + k;
    const expr = h === 0 ? cuadH(0, k) : cuadE(-2 * h, h * h + k);
    const fq = (q - h) ** 2 + k;
    const op = (v, error, siFuera) => ({ id: `m${error}${v}`, texto: f(v), error, siFuera });
    const malas = [
      op(h - d, 'TFI-INV-RAMA', `Bien resolver la ecuación: hay dos soluciones. Pero ${f(h - d)} es menor que ${f(h)} y no está en el dominio; ahí la otra rama no cuenta.`),
      op(fq, 'TFI-INV-DIRECTA', `Bien reemplazar en la fórmula. Pero ${f(fq)} es f(${f(q)}); f⁻¹(${f(q)}) pide la entrada que da ${f(q)}.`),
      op(q - k, 'TFI-INV-RAIZ', `Bien dejar solo el cuadrado: ${h ? `(x ${signo(-h)})²` : 'x²'} = ${f(q - k)}. Pero ${f(q - k)} es el cuadrado: falta sacar la raíz cuadrada${h ? ` y sumar ${f(h)}` : ''}.`),
    ];
    if (h > 0) malas.push(op(d, 'TFI-INV-A-MEDIAS', `Bien sacar la raíz: x ${signo(-h)} = ${f(d)}. Pero falta despejar x, sumando ${f(h)}.`));
    else malas.push(op(-d, 'TFI-INV-RAMA', `Bien sacar la raíz. Pero el dominio es x ≥ 0, así que se toma la raíz positiva, ${f(d)}.`));
    return {
      pregunta: [`La función f(`, X, `) = ${expr} tiene dominio [${f(h)};\u00a0+∞⟩. ¿Cuánto vale `, FI, `(${f(q)})?`],
      datos: [DD.inversa, h ? DD.completar : 'x² = n con x ≥ 0 da x = √n'],
      opciones: distintas([{ id: 'c', texto: f(p), correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `Se iguala a ${f(q)}. De las dos soluciones, solo ${f(p)} está en el dominio.`, ecuacion: [`${cuadH(h, 0)} = ${f(q - k)}  ⇒  x = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden f⁻¹(${f(q)}): la entrada x ≥ ${f(h)} cuya salida es ${f(q)}.` },
        { tipo: 'regla', texto: 'Si f(a) = b, entonces f⁻¹(b) = a. Si la ecuación da dos entradas, se queda la que está en el dominio.' },
        { tipo: 'cuentas', texto: h ? 'Se completa el cuadrado y se iguala a la salida:' : 'Se iguala a la salida:', ecuacion: k ? [`${cuadH(h, k)} = ${f(q)}`, SEP, `${cuadH(h, 0)} = ${f(q - k)}`] : [`${cuadH(h, k)} = ${f(q)}`] },
        { tipo: 'cuentas', texto: `La raíz da dos valores, ${f(d)} y −${f(d)}:`, ecuacion: h ? [`x = ${f(h)} ${signo(d)} = ${f(p)}`, SEP, `x = ${f(h)} ${signo(-d)} = ${f(h - d)}`] : [`x = ${f(d)}`, SEP, `x = −${f(d)}`] },
        { tipo: 'sentido', texto: `Solo ${f(p)} cumple x ≥ ${f(h)}. Comprobación: f(${f(p)}) = ${k ? `${f(d * d)} ${signo(k)} = ` : ''}${f(q)}.` },
      ],
      respuesta: [FI, `(${f(q)}) = `, MR(f(p))],
      _v: { tipo: 'invCuad', h, k, q, correcta: p },
    };
  }
  const TIPOS4 = [casoInvValor, casoInvRegla, casoDomInv, casoInvCuad];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (cuentas-ejemplos.js). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Al revés de una flecha',
      enunciado: ['Una función cumple f(3) = 8. ¿Cuánto vale ', FI, '(8)?'], datos: [DD.inversa],
      solucion: [{ texto: 'f lleva el 3 al 8; la inversa lleva el 8 de vuelta al 3.' }],
      respuesta: [FI, '(8) = ', MR('3')] },
    { nivel: 1, titulo: 'Deshacer una suma',
      enunciado: ['La función f(', X, ') = ', X, ' + 5 suma 5 a cada entrada. ¿Cuál es su inversa?'], datos: ['La inversa deshace lo que hace f'],
      solucion: [{ texto: 'Lo que deshace sumar 5 es restar 5.', ecuacion: ['f⁻¹(x) = x − 5'] }],
      respuesta: [FI, '(', X, ') = ', MR('x − 5')] },
    { nivel: 1, titulo: 'De Fahrenheit a Celsius',
      enunciado: ['Un termómetro marca 212 °F. ¿Cuántos grados Celsius son?'], datos: ['F = 1,8C + 32'],
      solucion: [{ texto: 'Se deshace la fórmula: primero se resta 32 y después se divide entre 1,8.', ecuacion: ['C = (212 − 32)/1,8 = 100'] }],
      respuesta: ['C = ', MR('100 °C')] },
    { nivel: 1, titulo: 'El punto reflejado',
      enunciado: ['La gráfica de f pasa por el punto (2; 7). ¿Por qué punto pasa la gráfica de ', FI, '?'], datos: [DD.inversa],
      solucion: [{ texto: 'f(2) = 7, así que f⁻¹(7) = 2: la entrada y la salida cambian de lugar.' }],
      respuesta: [MR('(7; 2)')] },
    { nivel: 1, titulo: 'Deshacer un triple',
      enunciado: ['La función es f(', X, ') = 3', X, '. ¿Cuánto vale ', FI, '(12)?'], datos: [DD.inversa],
      solucion: [{ texto: 'Se busca la entrada que da 12: 3x = 12, así que x = 4.' }],
      respuesta: [FI, '(12) = ', MR('4')] },
    { nivel: 2, titulo: 'Despejar una recta',
      enunciado: ['La función es f(', X, ') = 2', X, ' − 4. ¿Cuál es ', FI, '(', X, ')?'], datos: [DD.hallar],
      solucion: [{ texto: 'Se despeja x de y = 2x − 4 y se cambian los nombres:', ecuacion: ['x = (y + 4)/2', SEP, 'f⁻¹(x) = (x + 4)/2'] }],
      respuesta: [FI, '(', X, ') = ', MR('(x + 4)/2')] },
    { nivel: 2, titulo: 'Una fracción que se deshace',
      enunciado: ['La función es f(', X, ') = (', X, ' − 1)/3. ¿Cuál es ', FI, '(', X, ')?'], datos: [DD.hallar],
      solucion: [{ texto: 'f resta 1 y divide entre 3. La inversa multiplica por 3 y suma 1, en orden contrario.', ecuacion: ['f⁻¹(x) = 3x + 1'] }],
      respuesta: [FI, '(', X, ') = ', MR('3x + 1')] },
    { nivel: 2, titulo: 'No es uno sobre f',
      enunciado: ['La función es f(', X, ') = ', X, ' + 2. ¿Cuánto vale ', FI, '(5)?'], datos: [DD.inversa, DD.rec],
      solucion: [{ texto: 'Se busca la entrada que da 5: x + 2 = 5, así que x = 3.' },
        { texto: 'El valor 1/7 sería 1/f(5), que es otra cosa.' }],
      respuesta: [FI, '(5) = ', MR('3')] },
    { nivel: 2, titulo: 'Con la rama derecha',
      enunciado: ['La función f(', X, ') = ', X, '² tiene dominio [0;\u00a0+∞⟩. ¿Cuánto vale ', FI, '(9)?'], datos: [DD.inversa, 'x² = 9 tiene dos soluciones: 3 y −3'],
      solucion: [{ texto: 'De las dos entradas que dan 9, solo 3 está en el dominio [0;\u00a0+∞⟩.' }],
      respuesta: [FI, '(9) = ', MR('3')] },
    { nivel: 2, titulo: 'El rango pasa a dominio',
      enunciado: ['La función f(', X, ') = ', X, ' + 1 tiene dominio [0;\u00a04]. ¿Cuál es el dominio de ', FI, '?'], datos: [DD.domInv],
      solucion: [{ texto: 'El rango de f va de f(0) = 1 a f(4) = 5, y es el dominio de f⁻¹.' }],
      respuesta: ['Dom ', FI, ' = ', MR('[1;\u00a05]')] },
    { nivel: 3, titulo: 'Inversa de una fracción',
      enunciado: ['La función es f(', X, ') = (2', X, ' + 1)/(', X, ' − 3). ¿Cuál es ', FI, '(', X, ')?'],
      alternativas: ['(3x + 1)/(x − 2)', '(x − 3)/(2x + 1)', '(2x + 1)/(x − 3)', '(3x − 1)/(x − 2)', '(3x + 1)/(x − 3)'],
      datos: [DD.hallar, DD.rec],
      solucion: [
        { texto: 'De y = f(x) se pasa el denominador y se juntan los términos con x:', ecuacion: ['xy − 3y = 2x + 1', SEP, 'x(y − 2) = 3y + 1'] },
        { texto: 'Se despeja x y se cambian los nombres:', ecuacion: ['f⁻¹(x) = (3x + 1)/(x − 2)'] },
        { texto: '(x − 3)/(2x + 1) es 1/f, y (2x + 1)/(x − 3) es la misma f. (3x − 1)/(x − 2) cambia el signo del 1, y la última deja el denominador de f.' },
      ],
      respuesta: [FI, '(', X, ') = ', MR('(3x + 1)/(x − 2)')] },
    { nivel: 3, titulo: 'Un valor de la inversa',
      enunciado: ['La función es f(', X, ') = (', X, ' + 4)/(', X, ' − 2). ¿Cuánto vale ', FI, '(3)?'],
      alternativas: ['7', '1/7', '5', '−5', '1/5'],
      datos: [DD.inversa, DD.rec],
      solucion: [
        { texto: 'Se busca la entrada que da 3:', ecuacion: ['(x + 4)/(x − 2) = 3  ⇒  x + 4 = 3x − 6  ⇒  x = 5'] },
        { texto: '7 es f(3), y 1/7 es 1/f(3). −5 cambia el signo al despejar, y 1/5 voltea la respuesta.' },
      ],
      respuesta: [FI, '(3) = ', MR('5')] },
    { nivel: 3, titulo: 'El dominio de la inversa',
      enunciado: ['La función f(', X, ') = 3', X, ' − 2 tiene dominio ⟨1;\u00a04]. ¿Cuál es el dominio de ', FI, '?'],
      alternativas: ['⟨1;\u00a04]', '⟨1;\u00a02]', '[1;\u00a010⟩', '⟨1;\u00a010]', '⟨5;\u00a010]'],
      datos: [DD.domInv, 'Si un borde no está en el dominio, su salida no está en el rango'],
      solucion: [
        { texto: 'f crece. El borde 1 no está y daría f(1) = 1; el borde 4 sí está y da f(4) = 10.' },
        { texto: '⟨1;\u00a04] es el dominio de f, y ⟨1;\u00a02] aplica f⁻¹ a ese dominio. [1;\u00a010⟩ cambia los corchetes. ⟨5;\u00a010] calcula f(1) como 3 + 2.' },
      ],
      respuesta: ['Dom ', FI, ' = ', MR('⟨1;\u00a010]')] },
    { nivel: 3, titulo: 'Inversa en media parábola',
      enunciado: ['La función f(', X, ') = ', X, '² − 4', X, ' + 7 tiene dominio [2;\u00a0+∞⟩. ¿Cuánto vale ', FI, '(12)?'],
      alternativas: ['−1', '5', '3', '9', '103'],
      datos: [DD.inversa, DD.completar],
      solucion: [
        { texto: 'Se completa el cuadrado y se iguala a 12:', ecuacion: ['(x − 2)² + 3 = 12  ⇒  x − 2 = ±3'] },
        { texto: 'Sale x = 5 o x = −1, y solo 5 está en [2;\u00a0+∞⟩.' },
        { texto: '−1 es la otra rama, fuera del dominio. 3 olvida sumar 2. 9 se queda en (x − 2)² = 9, sin sacar la raíz. 103 es f(12).' },
      ],
      respuesta: [FI, '(12) = ', MR('5')] },
    { nivel: 3, titulo: 'Cruce de f con su inversa',
      enunciado: ['¿En qué punto se cortan las gráficas de f(', X, ') = 3', X, ' − 4 y de su inversa?'],
      alternativas: ['(4; 8)', '(8; 4)', '(−2; −2)', '(0; −4)', '(2; 2)'],
      datos: ['La gráfica de f⁻¹ es el reflejo de la de f en la recta y = x', 'Si f crece, f y f⁻¹ se cortan sobre y = x'],
      solucion: [
        { texto: 'Como f crece, el corte está sobre la recta y = x:', ecuacion: ['3x − 4 = x  ⇒  x = 2'] },
        { texto: '(4; 8) es un punto de f, y (8; 4), uno de f⁻¹: no son comunes. (−2; −2) cambia un signo, y (0; −4) es donde f corta al eje y.' },
      ],
      respuesta: [MR('(2; 2)')] },
  ];

  // Esto pasa de verdad. Segunda auditoría (23 dic): la cita se cotejó con el texto de Suetonio, «El divino Julio», cap. 56
  // (edición Loeb de J. C. Rolfe, 1914, latín e inglés, en archive.org: suetonius00rolfgoog): en las cartas a sus allegados,
  // lo confidencial iba cifrado, y para leerlo se cambia la cuarta letra, la D, por la A, «y así las demás». El relato no
  // dice más que eso (sin fechas ni cifras: el «tres» es la clave misma del cifrado).
  const MUNDO_4 = {
    hecho: 'Julio César corría cada letra tres lugares',
    parrafos: [
      'Según el historiador romano Suetonio, cuando Julio César tenía que decir algo confidencial en las cartas a sus allegados, cambiaba cada letra por la que está tres lugares después en el alfabeto: en lugar de la A ponía la D.',
      'Quien recibía la carta tenía que hacer el camino contrario, retrocediendo tres lugares cada letra para volver al mensaje original. Por eso, cifrar es una función y descifrar es su función inversa.',
    ],
    pregunta: {
      texto: 'Con la clave de César, una letra llega cifrada como H. ¿Qué letra era antes de cifrarla?',
      opciones: [
        { id: 'c', texto: 'E', correcta: true },
        { id: 'dir', texto: 'K', error: 'TFI-INV-DIRECTA', siFuera: 'Bien contar tres lugares. Pero K es lo que sale al cifrar la H otra vez; para descifrar se retrocede: H, G, F, E.' },
        { id: 'uno', texto: 'G', error: 'TFI-INV-A-MEDIAS', siFuera: 'Bien retroceder desde la H. Pero la clave corre tres lugares, no uno: H, G, F, E.' },
      ],
      porque: 'Cifrar adelanta tres lugares, así que descifrar retrocede tres: de la H se vuelve a la E.',
    },
    fuente: 'Suetonio, Vidas de los doce césares, «El divino Julio», cap. 56 (ed. de J. C. Rolfe, Loeb, 1914): al descifrar, la D vale A.',
    voz: 'Esto pasa de verdad: descifrar es invertir.',
  };

  const inversa = {
    id: 'inversa',
    titulo: 'La función inversa',
    pregunta: '¿Cómo se vuelve de la salida a la entrada?',
    temas: ['Función inversa'],
    pieza: 'ejes',
    aprendizaje: 'Si f es inyectiva, su inversa hace el camino de vuelta: si f(a) = b, entonces f⁻¹(b) = a.',
    actividad: 'Cambiar una recta y mirar cómo se mueve su reflejo en la recta y = x.',
    // Lee: el termómetro (objeto), deshacer pasos, qué mirar. No calcula f⁻¹ de un valor (la Predice).
    lee: {
      tarjetas: [
        Object.assign({ titulo: 'Dos escalas en un termómetro', texto: 'Un termómetro con dos escalas pasa de grados Celsius a Fahrenheit con F = 1,8C + 32. Leerlo al revés, de Fahrenheit a Celsius, es usar la función inversa: se entra con la salida y se sale con la entrada.' },
          TIPOS_OBJ('termometro', null)),
        { titulo: 'Deshacer en orden contrario', texto: 'La fórmula F = 1,8C + 32 multiplica por 1,8 y después suma 32. Para volver, se deshace en orden contrario: primero se resta 32 y después se divide entre 1,8.', ecuacion: ['C = (F − 32)/1,8'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la pendiente m y la altura b de la recta turquesa. La recta violeta es su inversa, y la línea punteada es y = x: mira cómo el punto naranja y su reflejo cambian de lugar.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Cambia la pendiente m y la altura b de la recta f(x) = mx + b. Mira su reflejo en y = x.',
      mision: {
        texto: 'Haz que el punto de x = 1 quede sobre la recta y = x.',
        logrado: v => v.m + v.b === 1,
        bien: 'Listo: f(1) = 1, y ese punto es su propio reflejo.',
      },
      voz: 'La inversa cambia entrada por salida.',
      leyenda: [{ s: 'm', t: 'la pendiente de f' }, { s: 'b', t: 'la altura donde f corta el eje y' }, { s: [FI], t: 'la inversa, reflejo de f en y = x' }],
      controles: [
        { id: 'm', etiqueta: 'm', opciones: PEND.map(t => ({ valor: t, texto: f(t, 1) })), inicio: 2 },
        { id: 'b', etiqueta: 'b', color: 'c-i', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => {
        const y1 = v.m + v.b;
        return { datos: ejInv({
          curvas: [{ puntos: [[-4, -4], [8, 8]], discontinua: true }, { puntos: enVentana(v.m, v.b), color: 'i', rotulo: 'f' }, { puntos: invVentana(v.m, v.b), color: 'f', rotulo: 'f⁻¹' }],
          puntos: [{ x: 1, y: y1, color: 'o' }, { x: y1, y: 1, color: 'f' }],
          alt: `Recta f(x) = ${lin(v.m, v.b)}, su inversa y la recta y = x; el punto (1; ${f(y1)}) y su reflejo (${f(y1)}; 1)`,
        }), estado: {} };
      },
      lectura: v => [`f(1)\u00a0=\u00a0${f(v.m + v.b)} y f⁻¹(${f(v.m + v.b)})\u00a0=\u00a01`],
      minimo: 4,
      // Arrastra el punto de x = 1 hacia arriba o abajo: cambia la altura b.
      arrastres: [{ id: 'punto', etiqueta: 'punto (1; f(1))', color: 'c-o',
        donde: v => { const g = lienzoDe(ejInv()); return { x: g.X(1), y: g.Y(v.m + v.b) }; },
        mover: (pt, v) => ({ b: lienzoDe(ejInv()).aY(pt.y) - v.m }) }],
    },
    predice: {
      pregunta: ['La función es f(', X, ') = 2', X, ' + 6. ¿Cuánto vale ', FI, '(10)?'],
      datos: ['f(x) = 2x + 6'],
      voz: '¿Qué entrada da la salida 10?',
      opciones: [
        { id: 'c', texto: '2', correcta: true },
        { id: 'dir', texto: '26', error: 'TFI-INV-DIRECTA', siFuera: 'Bien reemplazar en la fórmula: f(10) = 26. Pero f⁻¹(10) pide la entrada que da 10, y 2·2 + 6 = 10.' },
        { id: 'rec', texto: '1/26', error: 'TFI-INV-RECIPROCO', siFuera: 'Bien calcular f(10) = 26. Pero el −1 de f⁻¹ no es un exponente: 1/26 es 1/f(10), no la inversa.' },
        { id: 'sig', texto: '8', error: 'TFI-SIGNO', siFuera: 'Bien despejar dividiendo entre 2. Pero el 6 se resta: (10 − 6)/2 = 2, no (10 + 6)/2 = 8.' },
      ],
      dibujo: { datos: ejInv({ x: EJX_INV, y: EJY_INV,
        curvas: [{ puntos: muestra(v => 2 * v + 6, -5, 13, -2, 10, 40), color: 'i', rotulo: 'f', en: [-4.6, 0.2] }], alt: 'Recta f(x) = 2x + 6' }), estado: {} },
      revelar: { datos: ejInv({ x: EJX_INV, y: EJY_INV,
        curvas: [{ puntos: [[-2, -2], [10, 10]], discontinua: true }, { puntos: muestra(v => 2 * v + 6, -5, 13, -2, 10, 40), color: 'i', rotulo: 'f', en: [-4.6, 0.2] }, { puntos: muestra(v => (v - 6) / 2, -5, 13, -2, 10, 40), color: 'f', rotulo: 'f⁻¹' }],
        puntos: [{ x: 2, y: 10, color: 'o', rotulo: '(2; 10)', guias: true }, { x: 10, y: 2, color: 'f', rotulo: '(10; 2)', guias: true }],
        alt: 'f pasa por (2; 10), y su inversa, reflejada en y = x, pasa por (10; 2)' }), estado: {} },
      coincide: 'Coincide: f lleva el 2 al 10, y la inversa lo trae de vuelta.',
      noCoincide: 'Revisemos: f⁻¹(10) es la entrada que da 10. Como 2·2 + 6 = 10, esa entrada es 2.',
    },
    mira: {
      haz: ['Recorre el camino al revés', 'Despeja x', 'Refleja la gráfica', 'Prueba con x²'],
      datos: ejInv({ x: EJX_INV, y: EJY_INV,
        curvas: [{ puntos: muestra(v => 2 * v + 6, -5, 13, -2, 10, 40), color: 'i', rotulo: 'f', en: [-4.6, 0.2], desde: 1 }, { puntos: [[-2, -2], [10, 10]], discontinua: true, desde: 4 }, { puntos: muestra(v => (v - 6) / 2, -5, 13, -2, 10, 40), color: 'f', rotulo: 'f⁻¹', desde: 4 }],
        puntos: [{ x: 2, y: 10, color: 'o', rotulo: '(2; 10)', guias: true, desde: 1 }, { x: 10, y: 2, color: 'f', rotulo: '(10; 2)', guias: true, desde: 2 }],
        alt: 'f(x) = 2x + 6 y su inversa, reflejo en la recta y = x' }),
      voz: 'Entrada y salida cambian de lugar.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La recta f pasa por el punto (2; 10): la entrada 2 da la salida 10.', ecuacion: ['f(2) = 2·2 + 6 = 10'] },
        { estado: { corte: 2 }, texto: 'La inversa recorre el camino al revés: entra el 10 y sale el 2.', ecuacion: [FI, '(10) = 2'] },
        { estado: { corte: 3 }, texto: 'Para tener toda la fórmula se despeja x de y = 2x + 6 y se cambian los nombres.', ecuacion: ['x = (y − 6)/2', SEP, FI, '(', X, ') = (', X, ' − 6)/2'] },
        { estado: { corte: 4 }, texto: 'Cada punto (a; b) de f pasa a ser (b; a) en la inversa: su gráfica es el reflejo de f en la recta y = x.' },
        { estado: { corte: 4, final: true }, texto: 'Si f repite salidas, como x² en ℝ, la inversa no sabría a qué entrada volver. Primero se restringe el dominio, por ejemplo a x ≥ 0.', ecuacion: ['x² = 4  ⇒  x = 2 o x = −2'] },
      ],
    },
    regla: {
      texto: 'Si f es inyectiva, su inversa f⁻¹ deshace lo que hace f: si f(a) = b, entonces f⁻¹(b) = a. Se halla despejando x de y = f(x) y cambiando los nombres. Su gráfica refleja la de f en y = x. El dominio de f⁻¹ es el rango de f, y su rango, el dominio de f.',
      ecuacion: ['f(a) = b  ⇔  ', FI, '(b) = a', SEP, 'Dom ', FI, ' = Ran f'],
      condicion: 'f es inyectiva en su dominio. Si no lo es, primero se restringe el dominio a un tramo donde lo sea.',
      voz: 'Deshacer en orden contrario.',
      dibujo: { pieza: 'ejes', datos: ejInv({ x: EJX_INV, y: EJY_INV,
        curvas: [{ puntos: [[-2, -2], [10, 10]], discontinua: true }, { puntos: muestra(v => 2 * v + 6, -5, 13, -2, 10, 40), color: 'i', rotulo: 'f', en: [-4.6, 0.2] }, { puntos: muestra(v => (v - 6) / 2, -5, 13, -2, 10, 40), color: 'f', rotulo: 'f⁻¹' }],
        puntos: [{ x: 2, y: 10, color: 'o', rotulo: '(2; 10)' }, { x: 10, y: 2, color: 'f', rotulo: '(10; 2)' }],
        alt: 'f(x) = 2x + 6 y su inversa, reflejadas en y = x' }), estado: {} },
    },
    mundo: MUNDO_4,
    resuelve: { generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { voz: 'La inversa entra con la salida.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ======================= Idea 5: modelación con funciones =======================
  // Cambia: el volumen inicial V₀ y los litros r que salen cada minuto (se arrastran el inicio y el punto de vaciado) ·
  // Permanece: la forma V = V₀ − rt · Progresa: la recta y su corte con el eje t · Se reserva: el tope por la capacidad
  // al llenar (la Predice) · Debe verse: más allá del vaciado la fórmula sigue, el tanque no.
  const EJE_TANQUE = { x: { min: 0, max: 30, paso: 5, nombre: 't', unidad: 'min', color: 'o', decimales: 0 }, y: { min: -200, max: 600, paso: 100, cada: 2, nombre: 'V', unidad: 'L', color: 'i', decimales: 0 } };
  const EJE_LLENA = { x: { min: 0, max: 24, paso: 2, cada: 2, nombre: 't', unidad: 'min', color: 'o', decimales: 0 }, y: { min: 0, max: 1400, paso: 400, cada: 2, nombre: 'V', unidad: 'L', color: 'i', decimales: 0 } };
  // Lector en frío (23 dic): el número «1 200» del eje V salía cortado a la izquierda; con paso 400 y cada 2 el eje rotula 0 y 800.
  // «capacidad» va a la izquierda (en) para no encimarse con «(18; 1100)», y «(0; 200)» va debajo de la recta.
  const ROT_V0 = { puntos: [[0, 200], [0, 200]], color: 'i', rotulo: '(0; 200)', en: [1.2, 0] };
  // Manijas de un tanque: el punto de partida (0; V₀) a lo alto y el punto de vaciado (V₀/r; 0) a lo ancho.
  const tanqueArrastres = (iv, ir, cv, cr, rot = '') => {
    const g = () => lienzoDe(EJE_TANQUE);
    return [
      { id: `inicio${rot}`, etiqueta: `volumen inicial${rot ? ' de ' + rot : ''}`, color: cv,
        donde: v => ({ x: g().X(0), y: g().Y(v[iv]) }), mover: pt => ({ [iv]: g().aY(pt.y) }) },
      { id: `vacio${rot}`, etiqueta: `instante en que se vacía${rot ? ' ' + rot : ''}`, color: cr,
        donde: v => ({ x: g().X(v[iv] / v[ir]), y: g().Y(0) }), mover: (pt, v) => ({ [ir]: v[iv] / Math.max(0.5, g().aX(pt.x)) }) },
    ];
  };
  const DM = {
    vaciar: 'Un tanque que pierde r litros por minuto: V = V₀ − rt',
    llenar: 'Un tanque que recibe r litros por minuto: V = V₀ + rt',
    tiempo: 'El tiempo t empieza en 0 y no es negativo',
    tarifa: 'El costo es la tarifa fija más el precio por kilómetro por los kilómetros',
    // Auditoría (23 dic): la fórmula general del perímetro, no el atajo «el otro mide P/2 − x» (punto 13).
    corral: 'Perímetro de un rectángulo: P = 2·(lado + otro lado)',
    area: 'Área de un rectángulo: lado · otro lado',
  };

  // «Un tanque de 600 L se vacía a 40 L/min: ¿cuál es el dominio del modelo?» (o se llena hasta su capacidad)
  function casoTanque(r) {
    const llena = r() < 0.5, rr = r.uno([10, 20, 25, 40, 50]), T = r.ent(4, 20);
    let V0, C = 0;
    if (llena) { V0 = r.ent(1, 6) * 50; C = V0 + rr * T; } else V0 = rr * T;
    const bien = inter(0, T);
    const malas = llena ? [
      { id: 'cap', texto: inter(0, frDec(C, rr)), error: 'TFI-MOD-CAPACIDAD', siFuera: `Bien dividir entre ${f(rr)}. Pero el tanque ya tenía ${f(V0)} L: solo faltan ${f(C - V0)} L, no ${f(C)} L.` },
      { id: 'sin', texto: '[0;\u00a0+∞⟩', error: 'TFI-MOD-SIN-TOPE', siFuera: `Bien empezar en t = 0. Pero el tanque se llena a los ${f(T)} min: después la fórmula pasaría de ${f(C)} L, y eso no cabe.` },
      { id: 'ran', texto: inter(V0, C), error: 'TFI-MOD-RANGO', siFuera: `Bien hallar los litros del principio y del final. Pero ${inter(V0, C)} son volúmenes, el rango; el dominio son los minutos.` },
      { id: 'sig', texto: inter(0, frDec(C + V0, rr)), error: 'TFI-SIGNO', siFuera: `Bien usar la capacidad. Pero los ${f(V0)} L del principio se restan, no se suman: faltan ${f(C)} − ${f(V0)} litros.` },
    ] : [
      { id: 'vol', texto: inter(0, V0), error: 'TFI-MOD-RANGO', siFuera: `Bien empezar en 0. Pero ${f(V0)} son litros, no minutos: el tanque se vacía cuando ${f(V0)} − ${f(rr)}t = 0.` },
      { id: 'sin', texto: '[0;\u00a0+∞⟩', error: 'TFI-MOD-SIN-TOPE', siFuera: `Bien empezar en t = 0. Pero a los ${f(T)} min el tanque está vacío: después la fórmula da volúmenes negativos.` },
      { id: 'neg', texto: inter(-T, T), error: 'TFI-MOD-TIEMPO', siFuera: `Bien hallar que se vacía en ${f(T)} min. Pero el tiempo empieza en 0: los minutos negativos no tienen sentido aquí.` },
      { id: 'mul', texto: inter(0, V0 * rr), error: 'TFI-INV-MULTIPLICA', siFuera: `Bien buscar cuándo se acaba el agua. Pero se reparte el volumen entre los litros por minuto: ${f(V0)} entre ${f(rr)}.` },
    ];
    const formula = llena ? `${f(V0)} + ${f(rr)}t` : `${f(V0)} − ${f(rr)}t`;
    return {
      pregunta: llena ? [`Un tanque de ${f(C)} L tiene ${f(V0)} L y recibe ${f(rr)} L por minuto, hasta llenarse. ¿Cuál es el dominio del modelo `, VV, ` = ${formula}?`]
        : [`Un tanque tiene ${f(V0)} L y pierde ${f(rr)} L por minuto, hasta vaciarse. ¿Cuál es el dominio del modelo `, VV, ` = ${formula}?`],
      datos: [llena ? DM.llenar : DM.vaciar, DM.tiempo, DD.modelo],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: llena ? `El tanque se llena cuando ${formula} = ${f(C)}, a los ${f(T)} min.` : `El tanque se vacía cuando ${formula} = 0, a los ${f(T)} min.`, ecuacion: [`0 ≤ t ≤ ${f(T)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden los minutos t en que el modelo V = ${formula} describe el tanque.` },
        { tipo: 'regla', texto: 'El dominio de un modelo son los valores con sentido: el tiempo empieza en 0 y termina cuando el tanque se llena o se vacía.' },
        { tipo: 'cuentas', texto: llena ? 'Se iguala el volumen a la capacidad:' : 'Se iguala el volumen a 0:', ecuacion: [llena ? `${formula} = ${f(C)}  ⇒  t = ${f(T)}` : `${formula} = 0  ⇒  t = ${f(T)}`] },
        { tipo: 'aplica', texto: `El tiempo va desde 0 hasta ${f(T)} minutos, con los dos bordes:`, ecuacion: [`Dom = ${bien}`] },
        { tipo: 'sentido', texto: llena ? `Después de ${f(T)} min la fórmula pasaría de ${f(C)} L, que no caben en el tanque.` : `Después de ${f(T)} min la fórmula daría litros negativos, y un tanque no tiene menos de 0 L.` },
      ],
      respuesta: ['Dom = ', MR(bien)],
      _v: { tipo: 'tanque', llena, V0, rr, C, correcta: bien },
    };
  }
  // «Un taxi cobra 4 soles al subir y 2,5 soles por km. Si un viaje costó 29 soles, ¿cuántos km recorrió?»
  function casoTarifa(r) {
    const b0 = r.ent(3, 8), p = r.uno([1.5, 2, 2.5, 3]), d = r.ent(3, 12), S = b0 + p * d;
    const op = (texto, error, siFuera) => ({ id: `m${error}${texto}`, texto: `${texto} km`, error, siFuera });
    return {
      pregunta: [`Un taxi cobra ${f(b0)} soles al subir y ${f(p)} soles por kilómetro. Si un viaje costó ${f(S)} soles, ¿cuántos kilómetros recorrió?`],
      datos: [DM.tarifa, `C = ${f(b0)} + ${f(p)}d (C en soles; d en kilómetros)`],
      opciones: distintas([{ id: 'c', texto: `${f(d)} km`, correcta: true }, ...r.mezclar([
        op(fr(Math.round(S * 10), Math.round(p * 10)), 'TFI-MOD-OLVIDA-FIJO', `Bien dividir entre ${f(p)}. Pero antes se quitan los ${f(b0)} soles que se cobran al subir, que no dependen de los kilómetros.`),
        op(fr(Math.round((S + b0) * 10), Math.round(p * 10)), 'TFI-SIGNO', `Bien despejar dividiendo entre ${f(p)}. Pero los ${f(b0)} soles se restan del costo, no se suman.`),
        op(f(S - b0), 'TFI-SIN-DIVIDIR', `Bien quitar los ${f(b0)} soles fijos. Pero quedan ${f(S - b0)} soles, que pagan kilómetros a ${f(p)} soles cada uno: falta dividir.`),
        op(f(b0 + p * S), 'TFI-INV-DIRECTA', `Bien usar la fórmula. Pero ${f(S)} es el costo, la salida; reemplazarlo en lugar de los kilómetros calcula otra cosa.`),
      ])]),
      solucion: { texto: `Se iguala el costo a ${f(S)} y se despejan los kilómetros: es usar la inversa del modelo.`, ecuacion: [`${f(b0)} + ${f(p)}d = ${f(S)}  ⇒  d = ${f(d)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden los kilómetros de un viaje que costó ${f(S)} soles.` },
        { tipo: 'datos', texto: `El modelo del costo es C = ${f(b0)} + ${f(p)}d, con C en soles y d en kilómetros.` },
        { tipo: 'regla', texto: 'Conocer la salida y buscar la entrada es usar la inversa: se despeja la entrada.' },
        { tipo: 'cuentas', texto: 'Se quita la parte fija y se divide entre el precio por kilómetro:', ecuacion: [`d = (${f(S)} − ${f(b0)})/${f(p)} = ${f(d)}`] },
        { tipo: 'sentido', texto: `Comprobación: ${f(b0)} + ${f(p)}·${f(d)} = ${f(S)} soles.` },
      ],
      respuesta: ['d = ', MR(`${f(d)} km`)],
      _v: { tipo: 'tarifa', b0, p, S, correcta: d },
    };
  }
  // «Con 40 m de cerca se arma un corral rectangular de lado x: ¿dominio del área? ¿área máxima?»
  function casoCorral(r) {
    const n = r.ent(4, 15), P = 4 * n, pideMax = r() < 0.5;
    if (pideMax) {
      const bien = n * n;
      const op = (v, error, siFuera) => ({ id: `m${error}${v}`, texto: `${f(v)} m²`, error, siFuera });
      return {
        pregunta: [`Con ${f(P)} m de cerca se arma un corral rectangular. ¿Cuál es el área más grande que puede tener?`],
        datos: [DM.corral, DM.area, DD.vertice],
        opciones: distintas([{ id: 'c', texto: `${f(bien)} m²`, correcta: true }, ...r.mezclar([
          op((P / 2) ** 2, 'TFI-MOD-SEMIPERIMETRO', `Bien buscar un cuadrado. Pero ${f(P / 2)} m es la suma de dos lados, no un lado: el lado del cuadrado es ${f(n)} m.`),
          op(n, 'TFI-PIDE-OTRA', `Bien hallar el lado del mejor corral, ${f(n)} m. Pero piden el área: ${f(n)}·${f(n)}.`),
          op(P, 'TFI-MOD-PERIMETRO', `Bien usar los ${f(P)} m de cerca. Pero eso es el perímetro, un largo; el área se mide en metros cuadrados y es ${f(n)}·${f(n)}.`),
          op(P * P / 8, 'TFI-SIN-DIVIDIR', `Bien partir del perímetro. Pero el área máxima es (${f(P)}/4)², y ${f(P * P / 8)} divide entre 8 en lugar de 16.`),
        ])]),
        solucion: { texto: `El área A = x(${f(P / 2)} − x) es una parábola que abre hacia abajo, con vértice en x = ${f(n)}.`, ecuacion: [`A(${f(n)}) = ${f(n)}·${f(n)} = ${f(bien)}`] },
        pasos: [
          { tipo: 'pide', texto: `Piden el área más grande de un corral rectangular con ${f(P)} m de cerca.` },
          { tipo: 'datos', texto: `Los dos lados distintos suman la mitad de la cerca, ${f(P / 2)} m. Si un lado mide x, el otro mide ${f(P / 2)} − x, y el área es A = x(${f(P / 2)} − x).` },
          { tipo: 'regla', texto: 'Una parábola que abre hacia abajo tiene su máximo en el vértice, en la mitad de sus dos ceros.' },
          { tipo: 'cuentas', texto: `Los ceros son x = 0 y x = ${f(P / 2)}. El vértice está en la mitad:`, ecuacion: [`x = ${f(n)}`, SEP, `A = ${f(n)}·(${f(P / 2)} − ${f(n)}) = ${f(bien)}`] },
          { tipo: 'sentido', texto: `El mejor corral es un cuadrado de ${f(n)} m de lado: sus cuatro lados suman ${f(P)} m.` },
        ],
        respuesta: ['A = ', MR(`${f(bien)} m²`)],
        _v: { tipo: 'corral', P, pideMax, correcta: bien },
      };
    }
    const bien = inter(0, P / 2, '⟨', '⟩');
    const malas = [
      { id: 'per', texto: inter(0, P, '⟨', '⟩'), error: 'TFI-MOD-PERIMETRO', siFuera: `Bien dejar fuera los bordes. Pero los ${f(P)} m se reparten en cuatro lados: x más el otro lado suman ${f(P / 2)} m.` },
      { id: 'cer', texto: inter(0, P / 2), error: 'TFI-MOD-BORDES', siFuera: `Bien hallar el tope ${f(P / 2)}. Pero con x = 0 o x = ${f(P / 2)} un lado mide 0, y eso no es un corral.` },
      { id: 'cua', texto: inter(0, n, '⟨', '⟩'), error: 'TFI-MOD-CUADRADO', siFuera: `Bien pensar en el cuadrado de ${f(n)} m. Pero x puede pasar de ${f(n)}: con x = ${f(n + 1)}, el otro lado mide ${f(n - 1)}.` },
      { id: 'sin', texto: '⟨0;\u00a0+∞⟩', error: 'TFI-MOD-SIN-TOPE', siFuera: `Bien pedir x mayor que 0. Pero x tampoco puede llegar a ${f(P / 2)}: el otro lado, ${f(P / 2)} − x, quedaría en 0 o negativo.` },
    ];
    return {
      pregunta: [`Con ${f(P)} m de cerca se arma un corral rectangular. Si un lado mide x metros, el área es A = x(${f(P / 2)} − x). ¿Cuál es el dominio de este modelo?`],
      datos: [DM.corral, 'Los dos lados de un rectángulo miden más que 0'],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `Los dos lados, x y ${f(P / 2)} − x, tienen que medir más que 0.`, ecuacion: [`0 < x < ${f(P / 2)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden los valores de x con sentido en el modelo A = x(${f(P / 2)} − x).` },
        { tipo: 'regla', texto: 'El dominio de un modelo son los valores con sentido: aquí, que los dos lados midan más que 0.' },
        { tipo: 'cuentas', texto: 'Se piden las dos condiciones a la vez:', ecuacion: [`x > 0`, SEP, `${f(P / 2)} − x > 0  ⇒  x < ${f(P / 2)}`] },
        { tipo: 'aplica', texto: 'Los bordes no entran, porque dejarían un lado de 0 m:', ecuacion: [`Dom = ${bien}`] },
        { tipo: 'sentido', texto: `Con x = ${f(n)} el corral es un cuadrado; con x cerca de ${f(P / 2)}, es una tira muy delgada, pero todavía es un corral.` },
      ],
      respuesta: ['Dom = ', MR(bien)],
      _v: { tipo: 'corral', P, pideMax, correcta: bien },
    };
  }
  const TIPOS5 = [casoTanque, casoTarifa, casoCorral];

  // Ejemplos de la idea 5. Cuentas rehechas aparte (cuentas-ejemplos.js). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Una vela que se acorta',
      enunciado: ['Una vela de 20 cm se acorta 2 cm cada hora. ¿Qué fórmula da su altura en centímetros después de ', TT, ' horas?'], datos: ['Cada hora se resta lo mismo'],
      solucion: [{ texto: 'Empieza con 20 cm y pierde 2 cm por cada hora que pasa.' }],
      respuesta: ['altura = ', MR('20 − 2t')] },
    { nivel: 1, titulo: '¿Cuándo se vacía?',
      enunciado: ['Un tanque tiene 300 L y pierde 15 L por minuto. ¿En cuántos minutos se vacía?'], datos: [DM.vaciar],
      solucion: [{ texto: 'Se reparten los 300 L entre los 15 L de cada minuto:', ecuacion: ['300 − 15t = 0  ⇒  t = 20'] }],
      respuesta: ['t = ', MR('20 min')] },
    { nivel: 1, titulo: 'El costo de un viaje',
      enunciado: ['Un taxi cobra C = 4 + 2d soles por un viaje de d kilómetros. ¿Cuánto cuesta un viaje de 5 km?'], datos: [DM.tarifa],
      solucion: [{ texto: 'Se reemplaza d = 5 en la fórmula:', ecuacion: ['C = 4 + 2·5 = 14'] }],
      respuesta: ['C = ', MR('14 soles')] },
    { nivel: 1, titulo: 'Un tiempo sin sentido',
      enunciado: ['En el modelo ', VV, ' = 300 − 15', TT, ' de un tanque, con ', TT, ' en minutos desde ahora, ¿tiene sentido ', TT, ' = −2?'], datos: [DM.tiempo],
      solucion: [{ texto: 'El modelo empieza a contar en t = 0: los minutos negativos quedan fuera de su dominio.' }],
      respuesta: [MR('No tiene sentido')] },
    { nivel: 1, titulo: 'El otro lado',
      enunciado: ['Un rectángulo tiene 20 m de perímetro y uno de sus lados mide 3 m. ¿Cuánto mide el otro lado?'], datos: [DM.corral],
      solucion: [{ texto: 'De P = 2·(lado + otro lado), dos lados distintos suman la mitad del perímetro, 10 m:', ecuacion: ['10 − 3 = 7'] }],
      respuesta: [MR('7 m')] },
    { nivel: 2, titulo: 'El dominio de la vela',
      enunciado: ['La altura de una vela es 20 − 2', TT, ' centímetros, con ', TT, ' en horas. ¿Cuál es el dominio del modelo?'], datos: [DM.tiempo, DD.modelo],
      solucion: [{ texto: 'La vela se acaba cuando 20 − 2t = 0, a las 10 horas. Antes de 0 y después de 10 el modelo no sirve.' }],
      respuesta: ['Dom = ', MR('[0;\u00a010]')] },
    { nivel: 2, titulo: 'Hasta llenar el tanque',
      enunciado: ['Un tanque de 600 L tiene 100 L y recibe 25 L por minuto. ¿En cuántos minutos se llena?'], datos: [DM.llenar],
      solucion: [{ texto: 'Faltan 500 L, que llegan de 25 en 25:', ecuacion: ['100 + 25t = 600  ⇒  t = 20'] }],
      respuesta: ['t = ', MR('20 min')] },
    { nivel: 2, titulo: 'Del costo a la distancia',
      enunciado: ['Un taxi cobra C = 4 + 2d soles por d kilómetros. Si un viaje costó 22 soles, ¿cuántos kilómetros recorrió?'], datos: [DM.tarifa],
      solucion: [{ texto: 'Se despeja d: es usar la inversa del modelo.', ecuacion: ['4 + 2d = 22  ⇒  d = 9'] }],
      respuesta: ['d = ', MR('9 km')] },
    { nivel: 2, titulo: 'El área como función',
      enunciado: ['Un rectángulo tiene 20 m de perímetro y uno de sus lados mide ', X, ' metros. ¿Qué fórmula da su área?'], datos: [DM.corral, DM.area],
      solucion: [{ texto: 'Los dos lados distintos suman 10 m, así que el otro lado mide 10 − x. El área es el producto de los dos lados.' }],
      respuesta: ['A = ', MR('x(10 − x)')] },
    { nivel: 2, titulo: 'El rango del tanque',
      enunciado: ['El modelo ', VV, ' = 300 − 15', TT, ' tiene dominio [0;\u00a020]. ¿Cuál es su rango?'], datos: ['El volumen baja desde el inicio hasta vaciarse'],
      solucion: [{ texto: 'El volumen baja de V(0) = 300 a V(20) = 0, sin saltarse ningún valor.' }],
      respuesta: ['Ran = ', MR('[0;\u00a0300]')] },
    { nivel: 3, titulo: 'El dominio de un corral',
      enunciado: ['Con 40 m de cerca se arma un corral rectangular. Si un lado mide x metros, el área es A = x(20 − x). ¿Cuál es el dominio de este modelo?'],
      alternativas: ['⟨0;\u00a020⟩', '⟨0;\u00a040⟩', '[0;\u00a020]', '⟨0;\u00a010⟩', '⟨0;\u00a0+∞⟩'],
      datos: [DM.corral, 'Los dos lados de un rectángulo miden más que 0'],
      solucion: [
        { texto: 'Los dos lados tienen que medir más que 0:', ecuacion: ['x > 0', SEP, '20 − x > 0  ⇒  x < 20'] },
        { texto: '⟨0;\u00a040⟩ usa todo el perímetro, y [0;\u00a020] admite un lado de 0 m. ⟨0;\u00a010⟩ se queda en el cuadrado, y ⟨0;\u00a0+∞⟩ olvida el otro lado.' },
      ],
      respuesta: ['Dom = ', MR('⟨0;\u00a020⟩')] },
    { nivel: 3, titulo: 'El corral más grande',
      enunciado: ['Con 40 m de cerca se arma un corral rectangular. ¿Cuál es el área más grande que puede tener, en metros cuadrados?'],
      alternativas: ['400', '10', '100', '40', '200'],
      datos: [DM.corral, DM.area, DD.vertice],
      solucion: [
        { texto: 'Los dos lados distintos suman 20 m: si uno mide x, el otro mide 20 − x, y el área es A = x(20 − x).' },
        { texto: 'Esa parábola tiene ceros en 0 y 20, y su vértice en la mitad, x = 10:', ecuacion: ['A(10) = 10·10 = 100'] },
        { texto: '400 eleva 20 al cuadrado, y 10 es el lado, no el área. 40 es el perímetro, y 200 divide 40² entre 8.' },
      ],
      respuesta: ['A = ', MR('100 m²')] },
    { nivel: 3, titulo: 'Dos tanques iguales',
      enunciado: ['El tanque A tiene 600 L y pierde 40 L por minuto; el tanque B tiene 300 L y pierde 10 L por minuto. ¿A los cuántos minutos tienen lo mismo?'],
      alternativas: ['15', '30', '6', '10', '7,5'],
      datos: [DM.vaciar],
      solucion: [
        { texto: 'Se igualan los dos modelos:', ecuacion: ['600 − 40t = 300 − 10t  ⇒  t = 10'] },
        { texto: 'A los 10 min los dos tienen 200 L, y ninguno se ha vaciado.' },
        { texto: '15 y 30 son los vaciados de A y de B. 6 suma los caudales, y 7,5 divide 300 entre 40.' },
      ],
      respuesta: ['t = ', MR('10 min')] },
    { nivel: 3, titulo: 'Un presupuesto para el taxi',
      enunciado: ['Un taxi cobra C = 6 + 2d soles por d kilómetros. Con 30 soles como máximo, ¿qué distancias se pueden recorrer?'],
      alternativas: ['[0;\u00a015]', '[0;\u00a012]', '[6;\u00a030]', '[0;\u00a018]', '[0;\u00a0+∞⟩'],
      datos: [DM.tarifa, 'El costo no puede pasar de 30 soles'],
      solucion: [
        { texto: 'Se pide que el costo no pase de 30:', ecuacion: ['6 + 2d ≤ 30  ⇒  d ≤ 12'] },
        { texto: '[0;\u00a015] olvida los 6 soles fijos, y [6;\u00a030] son costos, no distancias. [0;\u00a018] suma el 6, y [0;\u00a0+∞⟩ olvida el presupuesto.' },
      ],
      respuesta: ['d en ', MR('[0;\u00a012]')] },
    { nivel: 3, titulo: 'El tiempo de llenado',
      enunciado: ['Un tanque de 1200 L tiene 400 L y recibe 50 L por minuto. ¿En cuántos minutos se llena?'],
      alternativas: ['24', '32', '8', '800', '16'],
      datos: [DM.llenar],
      solucion: [
        { texto: 'Faltan 800 L, que llegan de 50 en 50:', ecuacion: ['400 + 50t = 1200  ⇒  t = 16'] },
        { texto: '24 divide toda la capacidad, y 32 suma los 400 L en vez de restarlos. 8 divide lo que ya había, y 800 son los litros que faltan.' },
      ],
      respuesta: ['t = ', MR('16 min')] },
  ];

  const modelacion = {
    id: 'modelacion',
    titulo: 'Un modelo tiene su dominio',
    pregunta: '¿Hasta cuándo sirve la fórmula de un tanque?',
    temas: ['Modelación con funciones'],
    pieza: 'ejes',
    aprendizaje: 'Modelar es escribir una fórmula para una situación; su dominio son solo los valores con sentido en esa situación.',
    actividad: 'Cambiar el agua de un tanque y su salida, y ver cuándo se vacía.',
    // Lee: el tanque (objeto), variable, fórmula y dominio, qué mirar. No dice el tope por la capacidad (la Predice).
    lee: {
      tarjetas: [
        Object.assign({ titulo: 'El tanque de una torre', texto: 'Un tanque de agua tiene 400 L y se vacía por un caño, 20 L cada minuto. Como cada minuto sale lo mismo, el agua que queda se puede escribir con una fórmula del tiempo.' },
          TIPOS_OBJ('tanque', null, { nivel: 0.6 })),
        { titulo: 'Variable, fórmula y dominio', texto: 'Para modelar se elige una variable, como el tiempo t en minutos, y se escribe una fórmula, como V = 400 − 20t. Falta decidir qué valores de t tienen sentido: el tiempo empieza en 0.', ecuacion: [VV, ' = 400 − 20', TT] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el agua del principio y los litros que salen cada minuto. Mira en qué minuto la recta llega a cero y qué hace la fórmula después de ese minuto.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Un tanque se vacía: V = V₀ − rt. Elige el volumen inicial V₀ y los litros r que salen cada minuto.',
      mision: {
        texto: 'Haz que el tanque se vacíe justo a los 10 minutos.',
        logrado: v => v.v0 / v.r === 10,
        bien: 'Listo: V₀ = 10r, así que el dominio es [0;\u00a010].',
      },
      voz: 'La recta sigue bajando; el tanque, no.',
      leyenda: [{ s: [{ sub: ['V', '0'] }], t: 'el volumen al empezar' }, { s: 'r', t: 'los litros que salen cada minuto' }, { s: [TT], t: 'el tiempo en minutos' }],
      controles: [
        { id: 'v0', etiqueta: 'V₀', color: 'c-i', min: 200, max: 600, paso: 100, inicio: 400, unidad: 'L', decimales: 0 },
        { id: 'r', etiqueta: 'r', min: 20, max: 80, paso: 20, inicio: 20, unidad: 'L/min', decimales: 0 },
      ],
      dibujo: v => {
        const T = v.v0 / v.r, fin = Math.min(30, (v.v0 + 200) / v.r);
        return { datos: Object.assign({}, EJE_TANQUE, {
          curvas: [{ puntos: [[0, v.v0], [T, 0]], color: 'i' }, { puntos: [[T, 0], [fin, v.v0 - v.r * fin]], discontinua: true }],
          puntos: [{ x: 0, y: v.v0, color: 'i' }, { x: T, y: 0, color: 'o', guias: true }],
          alt: `Volumen de un tanque de ${f(v.v0)} L que pierde ${f(v.r)} L por minuto; se vacía a los ${f(T)} min`,
        }), estado: {} };
      },
      // Segunda auditoría (23 dic): si el cociente no es exacto (400/60), la lectura lo dice con «≈» en vez de «=».
      lectura: v => (justo(v.v0 / v.r) ? [`Se vacía en t\u00a0=\u00a0${f(v.v0 / v.r)}\u00a0min: dominio [0;\u00a0${f(v.v0 / v.r)}]`]
        : [`Se vacía en t\u00a0≈\u00a0${f(v.v0 / v.r)}\u00a0min: dominio [0;\u00a0${quebrado(v.v0, v.r)}]`]),
      minimo: 4,
      arrastres: tanqueArrastres('v0', 'r', 'c-i', 'c-o'),
    },
    predice: {
      pregunta: ['Un tanque de 1100 L tiene 200 L y recibe 50 L por minuto, hasta llenarse. ¿Cuál es el dominio del modelo ', VV, ' = 200 + 50', TT, '?'],
      datos: ['V = 200 + 50t (V en litros; t en minutos)', 'Capacidad del tanque: 1100 L'],
      voz: '¿Cuándo deja de servir la fórmula?',
      opciones: [
        { id: 'c', texto: '[0;\u00a018]', correcta: true },
        { id: 'cap', texto: '[0;\u00a022]', error: 'TFI-MOD-CAPACIDAD', siFuera: 'Bien dividir entre 50. Pero el tanque ya tenía 200 L: solo faltan 900 L, que llegan en 18 minutos, no 1100 L.' },
        { id: 'sin', texto: '[0;\u00a0+∞⟩', error: 'TFI-MOD-SIN-TOPE', siFuera: 'Bien empezar en t = 0. Pero cuando el tanque se llena, la fórmula sigue subiendo y el agua ya no cabe.' },
        { id: 'ran', texto: '[200;\u00a01100]', error: 'TFI-MOD-RANGO', siFuera: 'Bien hallar los litros del principio y del final. Pero esos son volúmenes, el rango; el dominio son los minutos.' },
      ],
      dibujo: { datos: Object.assign({}, EJE_LLENA, { curvas: [{ puntos: [[0, 1100], [24, 1100]], color: 'f', discontinua: true, rotulo: 'capacidad', en: [0.5, 1100] }], puntos: [{ x: 0, y: 200, color: 'i', rotulo: '(0; 200)' }], alt: 'El tanque empieza con 200 L; su capacidad es 1100 L' }), estado: {} },
      revelar: { datos: Object.assign({}, EJE_LLENA, {
        curvas: [{ puntos: [[0, 200], [18, 1100]], color: 'i' }, { puntos: [[18, 1100], [24, 1400]], discontinua: true }, { puntos: [[0, 1100], [24, 1100]], color: 'f', discontinua: true, rotulo: 'capacidad', en: [0.5, 1100] }],
        // Segunda auditoría (23 dic): «lleno a los 18 min» se encimaba con «capacidad»; el punto lleva sus coordenadas, como en Mira.
        puntos: [{ x: 18, y: 1100, color: 'o', rotulo: '(18; 1100)', guias: true }],
        alt: 'El volumen sube de 200 L a 1100 L en 18 minutos; después la fórmula pasaría la capacidad',
      }), estado: {} },
      coincide: 'Coincide: faltaban 900 L, y a 50 L por minuto se llena en 18 minutos.',
      noCoincide: 'Revisemos: el tanque empieza con 200 L, así que solo faltan 900 L. A 50 L por minuto, eso toma 18 minutos.',
    },
    mira: {
      haz: ['Abre el caño', 'Busca cuándo se llena', 'Mira después de 18 min', 'Escribe dominio y rango'],
      datos: Object.assign({}, EJE_LLENA, {
        curvas: [{ puntos: [[0, 200], [18, 1100]], color: 'i', desde: 2 }, { puntos: [[0, 1100], [24, 1100]], color: 'f', discontinua: true, rotulo: 'capacidad', en: [0.5, 1100], desde: 3 }, { puntos: [[18, 1100], [24, 1400]], discontinua: true, desde: 4 }, Object.assign({ desde: 1 }, ROT_V0)],
        puntos: [{ x: 0, y: 200, color: 'i', desde: 1 }, { x: 18, y: 1100, color: 'o', rotulo: '(18; 1100)', guias: true, desde: 3 }],
        alt: 'Modelo de llenado V = 200 + 50t, desde (0; 200) hasta (18; 1100)',
      }),
      voz: 'La fórmula no sabe dónde termina el tanque.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Al empezar, en t = 0, el tanque ya tiene 200 L.', ecuacion: [VV, '(0) = 200'] },
        { estado: { corte: 2 }, texto: 'Cada minuto entran 50 L más: el volumen crece de manera constante.', ecuacion: [VV, '(4) = 200 + 50·4 = 400'] },
        { estado: { corte: 3 }, texto: 'El tanque se llena cuando el volumen llega a la capacidad.', ecuacion: ['200 + 50', TT, ' = 1100  ⇒  ', TT, ' = 18'] },
        { estado: { corte: 4 }, texto: 'Después de 18 minutos, la fórmula sigue subiendo, pero el agua ya no cabe: el modelo se acaba ahí.', ecuacion: [VV, '(20) = 1200 > 1100'] },
        { estado: { corte: 4, final: true }, texto: 'El dominio del modelo va de 0 a 18 minutos, y su rango, de 200 a 1100 litros.', ecuacion: ['Dom = [0;\u00a018]', SEP, 'Ran = [200;\u00a01100]'] },
      ],
    },
    regla: {
      texto: 'Modelar es escribir con una fórmula cómo cambia una cantidad en una situación. El modelo trae su dominio: los valores de la variable que tienen sentido, como tiempos no negativos y volúmenes que caben en el tanque. Fuera de ese dominio, la fórmula sigue dando números, pero ya no describe nada.',
      ecuacion: [VV, ' = 200 + 50', TT, SEP, '0 ≤ ', TT, ' ≤ 18'],
      condicion: 'el cambio es constante: cada minuto entra o sale la misma cantidad. Si no, el modelo es otra fórmula.',
      voz: 'Primero la situación; después, la fórmula.',
      dibujo: { pieza: 'ejes', datos: Object.assign({}, EJE_LLENA, {
        curvas: [{ puntos: [[0, 200], [18, 1100]], color: 'i' }, { puntos: [[0, 1100], [24, 1100]], color: 'f', discontinua: true, rotulo: 'capacidad', en: [0.5, 1100] }, ROT_V0],
        puntos: [{ x: 0, y: 200, color: 'i' }, { x: 18, y: 1100, color: 'o', rotulo: '(18; 1100)', guias: true }],
        alt: 'Modelo V = 200 + 50t con dominio [0;\u00a018]',
      }), estado: {} },
    },
    resuelve: { generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { voz: 'Pregúntate qué valores tienen sentido.', generar: s => ahoraCaso(TIPOS5, s) },
  };
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1: el espejo en y = x con curvas que no son inyectivas y un dominio que se puede recortar (lo que la idea 4
  // deja fuera: el reflejo de x² en ℝ no es función; en [0; +∞⟩, sí).
  const ESPEJO = { 'x³ / 4': u => u ** 3 / 4, 'x²': u => u * u, '2ˣ': u => 2 ** u, '|x| − 1': u => Math.abs(u) - 1, 'x/2 + 1': u => u / 2 + 1 };
  const DOMS = { 'ℝ': -4, 'x ≥ 0': 0 };
  const inyectivaEn = (fn, x0) => { const v = Array.from({ length: 81 }, (_, i) => fn(x0 + (4 - x0) * i / 80)); return v.every((z, i) => !i || z > v[i - 1]) || v.every((z, i) => !i || z < v[i - 1]); };
  const mesaEspejo = {
    id: 'espejo', titulo: 'El reflejo en y = x', pieza: 'ejes',
    // Segunda auditoría (23 dic): el punto que se arrastra es naranja (como en el juego de la idea 4); la consigna decía «turquesa».
    consigna: 'Elige f y su dominio. Arrastra el punto naranja por f: su reflejo violeta cambia x por y. ¿El reflejo es una función?',
    controles: [
      { id: 'fn', etiqueta: 'f(x)', opciones: Object.keys(ESPEJO).map(t => ({ valor: t, texto: t })), inicio: 'x²' },
      { id: 'dom', etiqueta: 'Dominio', opciones: Object.keys(DOMS).map(t => ({ valor: t, texto: t })) },
      { id: 'a', etiqueta: 'x del punto', color: 'c-o', min: -2, max: 2, paso: 0.5, inicio: 1.5, decimales: 1 },
    ],
    dibujo: v => {
      const g = ESPEJO[v.fn], x0 = DOMS[v.dom], a = Math.max(v.a, x0), P = [a, g(a)];
      const tramo = muestra(g, x0, 4, -4, 4), refl = tramo.map(p => (p ? [p[1], p[0]] : null));
      // Lector en frío (23 dic, en la idea 4): la misma escala en los dos ejes (12 × 8 unidades en 254 × 170 px), y = x a 45°.
      return { datos: ejesBase(-6, 6, -4, 4, {
        curvas: [{ puntos: [[-4, -4], [4, 4]], discontinua: true }, { puntos: tramo, color: 'i' }, { puntos: refl, color: 'f' }],
        // Sin rótulos en los puntos: la lectura da las dos coordenadas y los rótulos se tapaban entre sí.
        puntos: [{ x: P[0], y: P[1], color: 'i', guias: true }, { x: P[1], y: P[0], color: 'f', guias: true }],
        alt: `f(x) = ${v.fn} con dominio ${v.dom}, su reflejo en y = x y el punto ${par(...P)} reflejado en ${par(P[1], P[0])}`,
      }), estado: {} };
    },
    lectura: v => {
      const g = ESPEJO[v.fn], a = Math.max(v.a, DOMS[v.dom]);
      return [`${par(a, g(a))} → ${par(g(a), a)} · el reflejo ${inyectivaEn(g, DOMS[v.dom]) ? 'es' : 'no es'} función`];
    },
    arrastres: [{ id: 'punto', etiqueta: 'punto de f', color: 'c-o',
      donde: v => { const g = lienzo(-6, 6, -4, 4), a = Math.max(v.a, DOMS[v.dom]), yy = ESPEJO[v.fn](a); return { x: g.X(a), y: g.Y(Math.max(-4, Math.min(4, yy))) }; },
      mover: pt => ({ a: lienzo(-6, 6, -4, 4).aX(pt.x) }) }],
    // Retos comprobados (docs/teoria.md §4d): usan ESPEJO, DOMS e inyectivaEn, lo mismo que dibuja y lee la mesa.
    invitaciones: [
      { texto: 'Con x², recorta el dominio para que el reflejo sea una función.',
        logrado: v => v.fn === 'x²' && inyectivaEn(ESPEJO[v.fn], DOMS[v.dom]),
        bien: 'En x ≥ 0, x² es inyectiva: su reflejo es √x.' },
      { texto: 'Pon el punto justo sobre la recta y = x.',
        logrado: v => { const a = Math.max(v.a, DOMS[v.dom]); return ESPEJO[v.fn](a) === a; },
        bien: 'Ahí el punto y su reflejo coinciden: f(a) = a.' },
      { texto: 'Con 2ˣ, consigue que el reflejo caiga en (4; 2).',
        logrado: v => { const a = Math.max(v.a, DOMS[v.dom]); return v.fn === '2ˣ' && ESPEJO[v.fn](a) === 4 && a === 2; },
        bien: '2² = 4, así que la inversa lleva 4 en 2: es el logaritmo en base 2.' },
      { texto: 'Guarda la misma f con los dos dominios: con reflejo función y sin él.',
        logrado: (v, guardados) => guardados.some(g => g.fn === v.fn && g.dom !== v.dom && inyectivaEn(ESPEJO[g.fn], DOMS[g.dom]) !== inyectivaEn(ESPEJO[v.fn], DOMS[v.dom]))
          && guardados.some(g => g.fn === v.fn && g.dom === v.dom),
        bien: 'La misma fórmula: recortar el dominio decide si hay inversa.' },
    ],
  };
  // Mesa 2: la recta horizontal con el dominio que se recorta y más funciones (x³ − 3x sube, baja y vuelve a subir).
  const FUNS2 = Object.assign({}, FUNS, { 'x³ − 3x': u => u ** 3 - 3 * u });
  const mesaRecta = {
    id: 'recta-horizontal', titulo: 'Recta horizontal y dominio', pieza: 'ejes',
    consigna: 'Arrastra la recta y = c y recorta el dominio. Busca una altura que toque dos veces y mira si el recorte la arregla.',
    controles: [
      { id: 'fn', etiqueta: 'f(x)', opciones: Object.keys(FUNS2).map(t => ({ valor: t, texto: t })), inicio: 'x²' },
      { id: 'dom', etiqueta: 'Dominio', opciones: Object.keys(DOMS).map(t => ({ valor: t, texto: t })) },
      { id: 'c', etiqueta: 'c', color: 'c-i', min: -3, max: 5, paso: 0.5, inicio: 2, decimales: 1 },
    ],
    dibujo: v => {
      const g = FUNS2[v.fn], x0 = DOMS[v.dom], cs = cortes(g, v.c, x0, 4);
      return { datos: ejesBase(-4, 4, -4, 6, {
        curvas: [...(x0 > -4 ? [{ puntos: muestra(g, -4, x0, -4, 6), discontinua: true }] : []), { puntos: muestra(g, x0, 4, -4, 6), color: 'i' }, { puntos: [[-4, v.c], [4, v.c]], color: 'i', discontinua: true }],
        puntos: cs.map(z => ({ x: z, y: v.c, color: 'o' })),
        alt: `f(x) = ${v.fn} con dominio ${v.dom} y la recta y = ${f(v.c, 1)}, que la toca ${cs.length} ${cs.length === 1 ? 'vez' : 'veces'}`,
      }), estado: {} };
    },
    lectura: v => {
      const n = cortes(FUNS2[v.fn], v.c, DOMS[v.dom], 4).length;
      return [`y = ${f(v.c, 1)}: ${n} ${n === 1 ? 'corte' : 'cortes'} · en ${v.dom} ${inyectivaEn(FUNS2[v.fn], DOMS[v.dom]) ? 'es' : 'no es'} inyectiva`];
    },
    arrastres: [{ id: 'recta', etiqueta: 'recta horizontal y = c', color: 'c-i',
      donde: v => { const g = lienzo(-4, 4, -4, 6); return { x: g.X(3.5), y: g.Y(v.c) }; },
      mover: pt => ({ c: lienzo(-4, 4, -4, 6).aY(pt.y) }) }],
    invitaciones: [
      { texto: 'Con x³ − 3x, busca una altura que la corte tres veces.',
        logrado: v => v.fn === 'x³ − 3x' && cortes(FUNS2[v.fn], v.c, DOMS[v.dom], 4).length === 3,
        bien: 'Tres x con la misma salida: no es inyectiva.' },
      { texto: 'Con x² en ℝ, busca la única altura que la toca una sola vez.',
        logrado: v => v.fn === 'x²' && v.dom === 'ℝ' && cortes(FUNS2[v.fn], v.c, DOMS[v.dom], 4).length === 1,
        bien: 'Solo en el vértice: cualquier altura positiva la toca dos veces.' },
      { texto: 'Recorta el dominio para que |x| − 1 sea inyectiva.',
        logrado: v => v.fn === '|x| − 1' && inyectivaEn(FUNS2[v.fn], DOMS[v.dom]),
        bien: 'Sin la mitad izquierda, ya no hay dos x con la misma altura.' },
      { texto: 'Con 2x + 1, busca una altura que no la corte nunca.',
        logrado: v => v.fn === '2x + 1' && cortes(FUNS2[v.fn], v.c, DOMS[v.dom], 4).length === 0,
        bien: 'Con x ≥ 0 no baja de 1: no alcanza todas las salidas.' },
    ],
  };
  // Mesa 3: dos tanques juntos, para comparar cuál se vacía antes (dos modelos con su dominio).
  const mesaTanques = {
    id: 'dos-tanques', titulo: 'Dos tanques que se vacían', pieza: 'ejes',
    consigna: 'Arrastra el inicio y el punto de vaciado de cada tanque. ¿Cuál se vacía antes? ¿Cuándo tienen lo mismo?',
    controles: [
      { id: 'v0', etiqueta: 'V₀ de A', color: 'c-i', min: 200, max: 600, paso: 100, inicio: 600, unidad: 'L', decimales: 0 },
      { id: 'r', etiqueta: 'r de A', color: 'c-i', min: 20, max: 80, paso: 10, inicio: 40, unidad: 'L/min', decimales: 0 },
      { id: 'v0b', etiqueta: 'V₀ de B', color: 'c-f', min: 200, max: 600, paso: 100, inicio: 300, unidad: 'L', decimales: 0 },
      { id: 'rb', etiqueta: 'r de B', color: 'c-f', min: 20, max: 80, paso: 10, inicio: 20, unidad: 'L/min', decimales: 0 },
    ],
    dibujo: v => {
      const TA = v.v0 / v.r, TB = v.v0b / v.rb;
      const tc = v.r !== v.rb ? (v.v0 - v.v0b) / (v.r - v.rb) : -1;
      const igual = tc > 0 && tc < Math.min(TA, TB) ? [{ x: tc, y: v.v0 - v.r * tc, color: 'o', guias: true, rotulo: `${f(tc)} min` }] : [];
      return { datos: {
        ...EJE_TANQUE,
        curvas: [{ puntos: [[0, v.v0], [TA, 0]], color: 'i', rotulo: 'A', en: [TA / 2, v.v0 / 2] }, { puntos: [[0, v.v0b], [TB, 0]], color: 'f', rotulo: 'B', en: [TB / 2, v.v0b / 2] }],
        puntos: [{ x: TA, y: 0, color: 'i' }, { x: TB, y: 0, color: 'f' }, ...igual],
        alt: `Tanque A: ${f(v.v0)} L a ${f(v.r)} L/min; tanque B: ${f(v.v0b)} L a ${f(v.rb)} L/min`,
      }, estado: {} };
    },
    lectura: v => [`A se vacía en ${unos(v.v0 / v.r)} min · B en ${unos(v.v0b / v.rb)} min`],
    arrastres: [...tanqueArrastres('v0', 'r', 'c-i', 'c-i', 'A'), ...tanqueArrastres('v0b', 'rb', 'c-f', 'c-f', 'B')],
    invitaciones: [
      { texto: 'Sin tocar el tanque A, haz que B se vacíe antes.',
        logrado: v => v.v0 === 600 && v.r === 40 && v.v0b / v.rb < v.v0 / v.r,
        bien: 'Para vaciarse antes, B necesita menos agua o salir más rápido.' },
      { texto: 'Haz que A empiece con más agua, pero se vacíe antes que B.',
        logrado: v => v.v0 > v.v0b && v.v0 / v.r < v.v0b / v.rb,
        bien: 'Decide el cociente V₀/r, no solo cuánta agua hay.' },
      { texto: 'Consigue que tengan lo mismo justo a los 5 minutos.',
        logrado: v => v.r !== v.rb && (v.v0 - v.v0b) / (v.r - v.rb) === 5 && 5 < Math.min(v.v0 / v.r, v.v0b / v.rb),
        bien: 'Las dos rectas se cruzan a los 5 min, antes de vaciarse.' },
      { texto: 'Busca el vaciado más lento posible de A.',
        logrado: v => v.v0 / v.r === 600 / 20,
        bien: 'Lo más lleno y lo más lento: 600/20 = 30 min.' },
    ],
  };

  // Mesa 3D (Mesa 8, 22 dic 2026): la lámina transparente que se voltea delante de una maqueta. El cálculo está en
  // nucleo/laminas3d.js. No usa x² ni el dominio recortado, que son de las Predice; el dominio es [−4; 4] en las cinco curvas.
  const L3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/laminas3d.js') : self.Laminas3D);
  const vuelta = (v, caso, mov) => v.g === 180 && v.caso === caso && v.mov === mov;
  const mesaLamina = {
    id: 'lamina-3d', titulo: 'La lámina que se voltea', pieza: 'alg-lamina-3d',
    consigna: 'Lleva la lámina a 180°. ¿Su curva roja calza con la turquesa? Gira la vista y mírala por detrás.',
    controles: [
      { id: 'g', etiqueta: 'Giro de la lámina', color: 'c-h', min: 0, max: 180, paso: 15, inicio: 60, unidad: '°', decimales: 0 },
      { id: 'caso', etiqueta: 'Curva', opciones: [{ valor: 'rieles', texto: 'Montaña rusa' }, { valor: 'puente', texto: 'Puente' }, { valor: 'tobogan', texto: 'Tobogán' },
        { valor: 'termo', texto: 'Termómetros' }, { valor: 'escalera', texto: 'Escalera' }], inicio: 'rieles' },
      { id: 'mov', etiqueta: 'Movimiento', opciones: [{ valor: 'eje-y', texto: 'Sobre el eje y' }, { valor: 'media', texto: 'Media vuelta' }, { valor: 'recta', texto: 'Sobre y = x' }], inicio: 'eje-y' },
      { id: 'a', etiqueta: 'x del punto', color: 'c-o', min: -4, max: 4, paso: 2, inicio: 2, decimales: 0 },
    ],
    dibujo: v => ({ datos: L3().escena(v).datos, estado: {} }),
    lectura: v => {
      const e = L3().escena(v);
      if (v.g === 0) return ['La lámina está en su sitio: las dos curvas coinciden'];
      if (v.g < 180) return [`Giro de ${v.g}°: la lámina ${v.mov === 'media' ? 'gira en su plano' : 'sale del plano'}. Llévala a 180°.`];
      // Sobre y = x dice siempre las dos cosas: si calza y si la volteada es función (solo entonces es la inversa).
      // El tope de 12 palabras no deja «no es función: f no tiene inversa»: eso lo cierra el «bien» del reto 5.
      const dice = v.mov !== 'recta' ? (e.calza ? 'las curvas calzan' : 'las curvas no calzan')
        : e.calza ? 'calzan: f es su propia inversa' : e.esFuncion ? 'no calzan; la roja es la inversa' : 'no calzan; la roja no es función';
      return [{ v: 'c-i', t: L3().par(e.P) }, ' → ', { v: 'c-h', t: L3().par(e.Q) }, ` · ${dice}`];
    },
    invitaciones: [
      { texto: 'Encuentra la curva que calza al voltear la lámina sobre el eje y.',
        logrado: v => v.g === 180 && v.mov === 'eje-y' && L3().calza(v.caso, v.mov),
        bien: 'En x y en −x, el cable del puente tiene la misma altura: es par.',
        pista: 'Busca una maqueta con el lado izquierdo igual al derecho.' },
      { texto: 'Encuentra una curva que calce con media vuelta, pero no sobre el eje y.',
        logrado: v => v.g === 180 && v.mov === 'media' && L3().calza(v.caso, 'media') && !L3().calza(v.caso, 'eje-y'),
        bien: 'En x y en −x, las alturas son opuestas: es impar. La lámina sigue de frente.',
        pista: 'La curva tiene que pasar por el origen.' },
      { texto: 'Guarda el tobogán volteado sobre el eje y, y también con media vuelta.',
        logrado: (v, gs) => gs.some(a => vuelta(a, 'tobogan', 'eje-y')) && gs.some(a => vuelta(a, 'tobogan', 'media')),
        testigo: [{ caso: 'tobogan', mov: 'eje-y', g: 180, a: 2 }, { caso: 'tobogan', mov: 'media', g: 180, a: 2 }],
        bien: 'No calza en ninguno de los dos casos: no es par ni impar.',
        pista: 'Lleva el giro a 180°, guarda el caso y cambia solo el movimiento.' },
      { texto: 'Con los termómetros, voltea sobre y = x y lleva el punto rojo a (3; −4).',
        logrado: v => vuelta(v, 'termo', 'recta') && v.a === -4,
        bien: 'Los ejes se intercambiaron: la temperatura quedó en horizontal y la hora, en vertical.',
        pista: 'Busca la hora en que el termómetro marca 3 °C.' },
      { texto: 'Voltea dos curvas sobre y = x: guarda una que siga siendo función y otra que no.',
        logrado: (v, gs) => { const xs = gs.filter(a => a.g === 180 && a.mov === 'recta'); return xs.some(a => L3().esFuncion(a.caso, 'recta')) && xs.some(a => !L3().esFuncion(a.caso, 'recta')); },
        testigo: [{ caso: 'termo', mov: 'recta', g: 180, a: 2 }, { caso: 'puente', mov: 'recta', g: 180, a: 2 }],
        bien: 'La que no es función da varias alturas a una x: esa f no tiene inversa.',
        pista: 'Compara una curva que siempre baja con una que baja y sube.' },
      { texto: 'Una curva calza con dos movimientos distintos. Encuéntrala y guarda los dos casos.',
        logrado: (v, gs) => gs.some(a => a.g === 180 && L3().calza(a.caso, a.mov) && gs.some(b => b.g === 180 && b.caso === a.caso && b.mov !== a.mov && L3().calza(b.caso, b.mov))),
        testigo: [{ caso: 'escalera', mov: 'media', g: 180, a: 2 }, { caso: 'escalera', mov: 'recta', g: 180, a: 2 }],
        bien: 'La escalera calza de frente y de reverso: es impar y también es su propia inversa.',
        pista: 'Prueba con la única curva que es una recta y pasa por el origen.' },
    ],
  };

  // ---------- Glosario (una definición por curso; `simple` en las 2 a 4 palabras que cada idea estrena) ----------
  const GLOSARIO = [
    // Idea 1
    { termino: 'función par', formas: ['función par', 'funciones pares'], def: 'La que da la misma salida en x y en −x, en todo su dominio: simétrica respecto al eje y.',
      simple: 'La que tiene la misma altura a los dos lados del eje y.',
      ejemplos: ['x²: (−3)² = 3² = 9.', '|x|: |−2| = |2| = 2.', 'x⁴ − 2x², con dominio ℝ.'], ver: ['función impar', 'dominio simétrico'] },
    { termino: 'función impar', formas: ['función impar', 'funciones impares'], def: 'La que da salidas opuestas en x y en −x, en todo su dominio: es simétrica respecto al origen.',
      simple: 'La que tiene alturas opuestas a los dos lados del eje y.',
      ejemplos: ['x³: (−2)³ = −8 = −(2³).', 'x: el opuesto de la entrada da el opuesto de la salida.', 'x³ − 3x, con dominio ℝ.'], ver: ['función par'] },
    { termino: 'dominio simétrico', formas: ['dominio simétrico', 'dominios simétricos'], def: 'Dominio en el que, si está un número x, también está su opuesto −x.',
      simple: 'Un dominio que tiene a cada número junto con su opuesto.',
      ejemplos: ['[−3;\u00a03] lo es.', 'ℝ lo es.', '[−1;\u00a03] no lo es: está el 2 y no el −2.'], ver: ['función par', 'función impar'] },
    // Idea 2
    { termino: 'creciente', formas: ['creciente', 'crecientes'], def: 'Así es una función en un intervalo si, al aumentar x, también aumenta f(x).',
      simple: 'La que sube cuando avanzas hacia la derecha.',
      ejemplos: ['2x + 1 en todo ℝ.', 'x² en [0;\u00a0+∞⟩.', 'El agua de un tanque que se está llenando.'], ver: ['decreciente', 'monótona'] },
    { termino: 'decreciente', formas: ['decreciente', 'decrecientes'], def: 'Así es una función en un intervalo si, al aumentar x, f(x) disminuye.',
      simple: 'La que baja cuando avanzas hacia la derecha.',
      ejemplos: ['7 − 2x en todo ℝ.', 'x² en ⟨−∞;\u00a00].', 'El agua de un tanque que se está vaciando.'], ver: ['creciente', 'monótona'] },
    { termino: 'monótona', formas: ['monótona', 'monótonas'], def: 'Así es una función en un intervalo si en todo él es creciente o en todo él es decreciente.',
      simple: 'La que en un tramo solo sube o solo baja.',
      ejemplos: ['x² es monótona en [1;\u00a05].', 'x² no es monótona en [−1;\u00a02]: baja y después sube.', 'Toda recta inclinada es monótona.'], ver: ['creciente', 'decreciente'] },
    // Idea 3
    { termino: 'codominio', formas: ['codominio', 'codominios'], def: 'El conjunto donde se dice que caen las salidas; puede tener valores que ninguna entrada alcanza.',
      simple: 'El conjunto donde deben caer las salidas.',
      ejemplos: ['En f: ℝ → ℝ, f(x) = x², el codominio es ℝ y el −1 no se alcanza.', 'En f: A → B, el codominio es B.', 'Si el codominio es igual al rango, la función es sobreyectiva.'], ver: ['rango', 'sobreyectiva'] },
    { termino: 'inyectiva', formas: ['inyectiva', 'inyectivas'], def: 'Función en la que entradas distintas dan salidas distintas: ninguna recta horizontal toca su gráfica dos veces.',
      simple: 'La que nunca repite una salida.',
      ejemplos: ['2x + 1 lo es.', 'x² en ℝ no lo es: f(−3) = f(3).', 'x² en [0;\u00a0+∞⟩ sí lo es.'], ver: ['biyectiva'] },
    { termino: 'sobreyectiva', formas: ['sobreyectiva', 'sobreyectivas'], def: 'Función cuyo rango es todo el codominio: cada valor del codominio es salida de alguna entrada.',
      simple: 'La que no deja ningún valor del codominio sin usar.',
      ejemplos: ['f: ℝ → [1;\u00a0+∞⟩, f(x) = x² + 1.', 'f: ℝ → ℝ, f(x) = 3x − 1.', 'f: ℝ → ℝ, f(x) = x² no lo es.'], ver: ['codominio', 'biyectiva'] },
    { termino: 'biyectiva', formas: ['biyectiva', 'biyectivas'], def: 'Función inyectiva y sobreyectiva a la vez: cada valor del codominio viene de una sola entrada.',
      simple: 'La que empareja entradas y salidas una a una, sin que sobre nada.',
      ejemplos: ['f: ℝ → ℝ, f(x) = 3x − 1.', 'f: [0;\u00a0+∞⟩ → [0;\u00a0+∞⟩, f(x) = x².', 'x³ de ℝ en ℝ.'], ver: ['inversa'] },
    // Idea 4
    { termino: 'inversa', formas: ['inversa', 'inversas'], simbolo: 'f⁻¹', def: 'La función que deshace a otra: si f lleva a en b, ella lleva b en a.',
      simple: 'La función que hace el camino de vuelta.',
      ejemplos: ['f(x) = 2x + 6 y f⁻¹(x) = (x − 6)/2.', 'De Celsius a Fahrenheit y de vuelta.', 'Si f(3) = 8, entonces f⁻¹(8) = 3.'], ver: ['biyectiva', 'restringir'] },
    { termino: 'restringir', formas: ['restringir', 'restringe', 'restringido', 'restringida'], def: 'Quedarse con una parte del dominio de una función, por ejemplo para que sea inyectiva.',
      simple: 'Dejar solo una parte de las entradas.',
      ejemplos: ['x² restringida a x ≥ 0 tiene inversa.', '|x| restringida a [0;\u00a04] no repite salidas.', 'x² − 4x + 7 restringida a x ≥ 2.'], ver: ['inversa', 'inyectiva'] },
    // Idea 5
    { termino: 'modelar', formas: ['modelar', 'modelo', 'modelos'], def: 'Describir una situación real con una fórmula, eligiendo la variable y el dominio que tienen sentido.',
      simple: 'Escribir con una fórmula lo que pasa en una situación.',
      ejemplos: ['Un tanque que pierde 20 L por minuto: V = 400 − 20t.', 'Taxi: C = 4 + 2d soles por d kilómetros.', 'Corral con 40 m de cerca: A = x(20 − x).'] },
    { termino: 'cambio constante', formas: ['cambio constante', 'cambio es constante'], def: 'El que suma o resta la misma cantidad en cada unidad de la variable; su gráfica es una recta.',
      simple: 'Cuando cada minuto cambia lo mismo.',
      ejemplos: ['Un caño que deja salir 20 L cada minuto.', 'Un taxi que cobra 2 soles por kilómetro.', 'Una vela que se acorta 2 cm cada hora.'], ver: ['modelar'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la entrada de la función', y: 'la salida de la función',
    f: 'la función', g: 'otra función', h: 'una tercera función; en (x − h)² + k, la entrada del vértice',
    a: 'un número de entrada, o un parámetro que se busca', b: 'otro parámetro; en mx + b, la altura donde la recta corta el eje y',
    c: 'la altura de la recta horizontal y = c; en x² + bx + c, el número suelto', k: 'en (x − h)² + k, la altura del vértice',
    m: 'la pendiente de una recta',
    t: 'el tiempo, en minutos u horas', V: 'el volumen de agua, en litros; en una lista de afirmaciones, verdadero',
    r: 'los litros que entran o salen cada minuto', d: 'la distancia recorrida, en kilómetros',
    C: 'los grados Celsius (idea 4) o el costo en soles (idea 5)', F: 'los grados Fahrenheit (idea 4); en una lista de afirmaciones, falso',
    A: 'el dominio en f: A → B; en un corral, el área', B: 'el codominio en f: A → B',
    P: 'el perímetro de un rectángulo', I: 'la primera afirmación de una lista (I, II, III)',
  };
  const HISTORIA = {
    texto: 'Al ampliarse la idea de función, se separó la relación entre variables de la fórmula que la describe. Las discusiones sobre qué dependencias admitir mostraron que una misma apariencia algebraica no basta: importan el dominio y las salidas. Para invertir una relación hace falta que cada salida identifique a su entrada, y la inversa no sale de cambiar un símbolo ni de tomar el recíproco.',
    pregunta: '¿Se puede deshacer toda correspondencia?',
    fuente: { titulo: 'O’Connor y Robertson, The function concept — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Functions/' },
  };
  const IDEAS = [paridad, monotona, inyectiva, inversa, modelacion];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (regla resuelve-repite). Si sale
  // uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 3 y entre 4 no cambia).
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/[.?]$/, '').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }

  return {
    unidad: 'algebra.tipos-de-funciones-e-inversa',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tipos.js', '/nucleo/laminas3d.js', '/nucleo/kit/piezas/alg-lamina-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/tipos-de-funciones-e-inversa.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: la mesa 3D y tres mesas propias con gesto directo; estas suman el dominio como control (o un segundo modelo).
    laboratorio: [mesaLamina, mesaEspejo, mesaRecta, mesaTanques],
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'lamina-3d': ['paridad', 'inversa'],
      'espejo': ['inversa', 'inyectiva'],
      'recta-horizontal': ['inyectiva'],
      'dos-tanques': ['modelacion'],
    },
    ideas: IDEAS,
  };
});
