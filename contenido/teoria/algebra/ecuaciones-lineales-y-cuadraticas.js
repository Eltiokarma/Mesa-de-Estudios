/*
 * Teoría de «Ecuaciones de primer y segundo grado» (algebra.ecuaciones-lineales-y-cuadraticas), rama de entrada de
 * Álgebra: después de «Productos notables»; la siguen «Inecuaciones», «Ecuaciones polinomiales», «Sistemas» y «Funciones».
 *
 * Etapa 10 del método delegado (1 dic 2026; docs/etapa10/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis ideas;
 * las cinco de antes conservan su id y su Predice (pregunta, correcta e ids de opción) y entra `completar-cuadrado`
 * (el avance: REHECHAS_E6 de nucleo/avance.js, marca estudiadaLC). 1 «Ecuación de primer grado» (`balanza`: la balanza del
 * mercado) · 2 «Plantear una ecuación» (`planteo`: el aula de cómputo; pieza nueva alg-taller) · 3 «Producto igual a
 * cero» (`dividir-entre-x`: el candidato en la recta) · 4 «Completar el cuadrado» (`completar-cuadrado`: la loseta y sus
 * tiras) · 5 «El discriminante» (`discriminante`: el marco de alambre de 20 dm) · 6 «Suma y producto de raíces»
 * (`suma-producto`: la orden del tablero).
 *
 * Letras (la tabla entera va en `letras`): x la incógnita (x₁ y x₂ las raíces); a, b, c los coeficientes de
 * ax² + bx + c = 0 (en ax + b = 0, a multiplica a x y b es el número suelto, como en los libros); Δ el discriminante; k un
 * número por hallar; en la idea 2, A alumnos, C computadoras, M mesas y p alumnos por mesa; en la idea 5, A es el área
 * pedida del marco (cada ejercicio lo dice).
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - violeta (c-f): la incógnita x, las raíces x₁ y x₂ y sus cuentas: lo que se busca;
 *   - naranja (c-o): los coeficientes a, b, c (y el área pedida del marco, que hace de c); en la idea 2, los alumnos;
 *   - turquesa (c-i): el discriminante Δ y la esquina que completa el cuadrado; en la idea 2, mesas o computadoras;
 *   - tinta: pesas, k y números sueltos. Ni carmín ni verde (la prueba propia lo comprueba en fichas y figuras).
 * Nada antes de Predice de cada idea (título, Resumen, Lee, glosario, juego) dice su respuesta (prueba propia).
 *
 * Errores: AL1, AL2, AL3 (planteo), AL8 (suma de cuadrados), AL14 (producto igual a un número), AL15 (dividir entre x,
 * documentado: 29 de 42, encargo 3, BA14) y AL16 (transponer mal, hipótesis) de
 * docs/investigacion/algebra-funciones-ideas-erroneas.md; TAL-* son hipótesis de diseño (los de cada idea en su
 * comentario). Práctica: plantillas/ecuaciones-cuadraticas-practica/ (tipos por idea). Las escenas viejas
 * traductor-enunciados y sistemas-ecuaciones van a «Más mesas del tema».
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
    r.mezclar = l => { const x = l.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro, en tinta (el color queda en la solución).
  function distintas(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = Kit.plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  function conCuatro(caso, r) {
    for (let i = 0; i < 300; i++) { const c = caso(r); if (c && c.opciones.length >= 4) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const mcd = (p, q) => (q ? mcd(q, p % q) : Math.abs(p));
  // Fracción reducida como texto: «3», «−3/2».
  function fr(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g;
    return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  }
  const SUPS = { 2: '²', 3: '³' };
  // Polinomio en x con coeficientes de mayor a menor grado, como texto: [1, −5, 6] → «x² − 5x + 6».
  function poli(cs, L = 'x') {
    const n = cs.length - 1, out = [];
    cs.forEach((c, k) => {
      if (!c) return;
      const e = n - k, abs = Math.abs(c), lit = e === 0 ? '' : e === 1 ? L : L + SUPS[e];
      out.push((c < 0 ? (out.length ? ' − ' : '−') : (out.length ? ' + ' : '')) + (abs === 1 && lit ? '' : f(abs)) + lit);
    });
    return out.join('') || '0';
  }
  const par = v => (v < 0 ? `(${f(v)})` : f(v));
  const menosDe = v => (v < 0 ? `−(${f(v)})` : `−${f(v)}`);   // −b con b a la vista: «−(−12)», «−10»
  const mon = (a, L = 'x') => (a === 1 ? L : a === -1 ? `−${L}` : `${f(a)}${L}`);   // «x», «−x», «3x»
  const lin = (a, b) => poli([a, b]);                                                 // «3x + 4»
  const conjunto = l => (l.length ? `{${[...new Set(l)].sort((p, q) => p - q).map(v => (Number.isInteger(v) ? f(v) : v)).join('; ')}}` : '∅');
  const SEP = '   ;   ';   // separa dos igualdades: la app pone cada una en su renglón (auditoría, 1 dic: Gerson, una ecuación por línea)

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'incógnita': 'f', 'raíz': 'f', 'coeficiente': 'o', 'área pedida': 'o', 'alumnos': 'o', 'discriminante': 'i', 'lo que se completa': 'i', 'mesas': 'i' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const X = ficha('incógnita'), RA = ficha('raíz'), CO = ficha('coeficiente'), AP = ficha('área pedida'), AL = ficha('alumnos'),
    DE = ficha('discriminante'), ES = ficha('lo que se completa'), ME = ficha('mesas');
  const x = X('x'), D = DE('Δ');
  const xs = k => RA(`x${k === 1 ? '₁' : '₂'}`);
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov); el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}⁠` });
  const plano = t => Kit.plano(t);

  // Piezas: la balanza, la recta, los ejes, la tabla y alg-taller (el aula, la loseta con sus tiras y el marco).
  const BAL = () => Kit.piezas.balanza, RECTA = () => Kit.piezas.recta, EJES = () => Kit.piezas.ejes;
  const inversa = (escala, a, bb) => px => a + (px - escala(a)) * (bb - a) / (escala(bb) - escala(a));
  const TA = datos => ({ pieza: 'alg-taller', datos, estado: {} });
  const TB = datos => ({ pieza: 'alg-tabla', datos, estado: {} });
  // Muestrea una función y corta la curva donde sale de [ymin, ymax] (null corta la línea en la pieza ejes).
  function curva(fn, a, bb, ymin, ymax, n = 160) {
    const pts = [];
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const xx = a + (bb - a) * i / n, yy = fn(xx), dentro = yy >= ymin && yy <= ymax;
      if (prev) {
        const [px, py, pd] = prev;
        if (dentro !== pd) {
          const borde = (dentro ? py : yy) > ymax ? ymax : ymin, t = (borde - py) / (yy - py);
          pts.push([px + (xx - px) * t, borde]);
          if (!dentro) pts.push(null);
        }
      }
      if (dentro) pts.push([xx, yy]);
      prev = [xx, yy, dentro];
    }
    return pts;
  }
  const raices = (a, bb, cc) => { const d = bb * bb - 4 * a * cc; if (d < 0) return []; if (d === 0) return [-bb / (2 * a)]; const q = Math.sqrt(d); return [(-bb - q) / (2 * a), (-bb + q) / (2 * a)].sort((p, s) => p - s); };

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    igual: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    divide: 'Multiplicar o dividir los dos lados entre un mismo número distinto de 0 no cambia las soluciones',
    distrib: 'a(m + n) = am + an;   −(m − n) = −m + n',
    degenerada: 'Si queda 0 = b: con b ≠ 0 no hay solución; con b = 0, todo número es solución',
    productoCero: 'AB = 0 si A = 0 o B = 0 (un producto vale 0 si alguno de sus factores vale 0)',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    cuadSuma: '(x + h)² = x² + 2hx + h²;   (x − h)² = x² − 2hx + h²',
    dosRaices: 'Si u² = d con d > 0, entonces u = √d o u = −√d',
    general: ['x = ', { frac: [['−b ± ', { raiz: ['b² − 4ac'] }], '2a'] }, ', la fórmula general'],
    delta: 'Δ = b² − 4ac: Δ > 0, dos raíces reales; Δ = 0, una doble; Δ < 0, ninguna real',
    suma: 'En ax² + bx + c = 0: x₁ + x₂ = −b/a',
    producto: 'En ax² + bx + c = 0: x₁ · x₂ = c/a',
    reconstruye: 'Con suma s y producto p, las raíces cumplen x² − sx + p = 0',
    cuadrados: 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂',
  };
  // Una herramienta, no el paso hecho (auditoría, 1 dic: los datos traían «Si 4k > 36, entonces k > 9»).
  const DESIG = 'Sumar lo mismo a los dos lados de una desigualdad, o dividirlos entre un mismo número positivo, no la cambia';

  // ---------- Idea 1: ecuación de primer grado (la balanza) ----------
  // Objeto: la balanza de dos platillos del mercado. Cambia: lo que se quita de cada platillo. · Permanece: lo que pesa
  // cada caja (4 kg). · Progresa: la ecuación que queda. · Se reserva: 2x + 5 = 2x + 9, que nunca se equilibra (la
  // predicción). · Debe verse: solo quitar lo mismo de los dos lados conserva el equilibrio.
  // Errores (hipótesis de diseño salvo AL16, que también es hipótesis en el catálogo): TAL-RESTA despeja dividiendo entre
  // a − a = 0 · TAL-DEGENERADA confunde «ninguna» con «todas» o con x = 0 · AL16 pasa un término sin cambiarle el signo ·
  // TAL-SUMA-X junta las x de los dos lados sumándolas · TAL-DIVIDE se queda con lo que pesan varias cajas ·
  // TAL-DISTRIBUYE-UNO multiplica solo el primer término del paréntesis (parcial: Agencia de Calidad 2017, §1.2.1, ficha
  // BA10 del encargo 3, sin porcentaje) · TAL-MULTIPLICA-UNO multiplica por el común solo un lado o algunos términos
  // (parcial: misma fuente, §1.2.3, BA20) · TAL-PARAM-DERECHA anula el lado derecho en vez del coeficiente de x.
  const COL1 = { x: 'f' };
  const balanza = (vistas, pesos = { x: 4 }) => ({ unidad: 'kg', colores: COL1, incognitas: ['x'], pesos, balanzas: [], trabajo: vistas, pesaAncha: true });
  const FIGB = (vistas, pesos) => ({ pieza: 'balanza', datos: balanza(vistas, pesos), estado: { vista: 0 } });
  const vista1 = (qi, qd, qp) => ({
    izq: { x: 3 - qi, pesa: 4 - qp }, der: { x: 1 - qd, pesa: 12 - qp },
    quita: { izq: { x: qi, pesa: qp }, der: { x: qd, pesa: qp } },
  });
  // Un lado de la balanza como ecuación: «3x + 4», «x», «12».
  const lado = (n, p) => (n ? [...(n === 1 ? [] : [f(n)]), x, ...(p ? [` + ${f(p)}`] : [])] : [f(p)]);
  const igualdad = (a1, b1, a2, b2) => [...lado(a1, b1), ' = ', ...lado(a2, b2)];
  const ALZA = 34;
  const platosB1 = v => BAL().platillos(balanza([vista1(v.qi, v.qd, v.qp)]), { vista: 0 });
  const equilibrio1 = v => 4 * (3 - v.qi) + 4 - v.qp === 4 * (1 - v.qd) + 12 - v.qp;

  // Casos de «Ahora tú» y «Así se resuelve» (los mismos tipos; la semilla de «Así se resuelve» va + 900).
  // _v guarda los números del caso para la prueba propia, que rehace la respuesta por otro camino.
  function casoBalanza(r) {
    // a ≤ 4: la balanza dibuja hasta 4 cajas una por una (con más pone «×5», que el lector en frío no leyó como cinco cajas).
    const a = r.ent(3, 4), cc = r.ent(1, a - 1), x0 = r.ent(2, 9), b1 = r.ent(1, 9), dif = a - cc, b2 = dif * x0 + b1;
    return {
      pregunta: [`Resuelve ${lin(a, b1)} = ${lin(cc, b2)}.`],
      datos: [DD.igual, DD.divide],
      dibujo: FIGB([{ izq: { x: a, pesa: b1 }, der: { x: cc, pesa: b2 }, traba: true, rotulo: [{ t: 'Está trabada: todavía no la soltamos' }] }], null),
      opciones: distintas([
        { id: 'c', texto: `x = ${f(x0)}`, correcta: true },
        { id: 'signo', texto: `x = ${fr(b2 + b1, dif)}`, error: 'AL16', siFuera: `Bien quitar ${mon(cc)} de cada lado. Pero ${b1} se resta de los dos lados: queda ${f(b2)} − ${b1}, no ${f(b2)} + ${b1}.` },
        { id: 'suma-x', texto: `x = ${fr(b2 - b1, a + cc)}`, error: 'TAL-SUMA-X', siFuera: `Bien restar ${b1} de los dos lados. Pero ${mon(cc)} se resta de los dos lados: quedan ${mon(dif)}, no ${mon(a + cc)}.` },
        { id: 'sin-dividir', texto: `x = ${f(b2 - b1)}`, error: 'TAL-DIVIDE', siFuera: `Bien llegar a ${mon(dif)} = ${f(b2 - b1)}. Pero eso pesan ${dif} cajas: falta dividir entre ${dif}.` },
      ]),
      solucion: { texto: `Se quita ${mon(cc)} y ${b1} de cada lado; luego se divide entre ${dif}.`, ecuacion: [`${mon(dif)} = ${f(b2 - b1)}  ⇒  `, X(`x = ${f(x0)}`)] },
      _v: { tipo: 'balanza', a, b1, cc, b2, x0 },
    };
  }
  function casoParentesis(r) {
    const a = r.ent(2, 5), p = r.ent(1, 6), cc = r.ent(1, 4), s0 = r.ent(1, 5), x0 = r.ent(2, 9);
    if (a === cc) return null;
    const d = a * (x0 + p) - cc * (x0 - s0);
    if (d <= 0) return null;
    const derecha = `${cc === 1 ? '' : cc}(x − ${s0}) + ${d}`;
    const mal = fr(d - cc * s0 - p, a - cc);                  // a(x + p) como ax + p
    const signo = fr(d + cc * s0 - a * p, a - cc);            // c(x − s) como cx + cs
    return {
      pregunta: [`Resuelve ${a}(x + ${p}) = ${derecha}.`],
      datos: [DD.distrib, DD.igual, DD.divide],
      opciones: distintas([
        { id: 'c', texto: `x = ${f(x0)}`, correcta: true },
        { id: 'uno', texto: `x = ${mal}`, error: 'TAL-DISTRIBUYE-UNO', siFuera: `Bien quitar el paréntesis de la derecha. Pero ${a} multiplica a los dos términos: ${a}(x + ${p}) = ${mon(a)} + ${a * p}, no ${mon(a)} + ${p}.` },
        { id: 'signo', texto: `x = ${signo}`, error: 'TAL-DISTRIBUYE-UNO', siFuera: `Bien multiplicar ${a}(x + ${p}). Pero ${cc === 1 ? '' : cc}(x − ${s0}) da ${mon(cc)} − ${cc * s0}: el ${s0} lleva su signo menos.` },
        { id: 'sin-dividir', texto: `x = ${f((a - cc) * x0)}`, error: 'TAL-DIVIDE', siFuera: `Bien juntar las x: queda ${mon(a - cc)} = ${f((a - cc) * x0)}. Pero falta dividir entre ${a - cc}.` },
      ]),
      solucion: { texto: `Se quitan los paréntesis y se juntan las x en un lado.`, ecuacion: [`${mon(a)} + ${a * p} = ${mon(cc)} − ${cc * s0} + ${d}  ⇒  `, X(`x = ${f(x0)}`)] },
      _v: { tipo: 'parentesis', a, p, cc, s0, d, x0 },
    };
  }
  function casoFracciones(r) {
    const [m, n] = r.uno([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 6], [4, 5], [3, 5]]), L = m * n / mcd(m, n), k = r.ent(2, 4);
    // x/m + x/n = t con x múltiplo de L: todo sale entero.
    const x0 = L * k, t = x0 / m + x0 / n;
    return {
      pregunta: [`Resuelve x/${m} + x/${n} = ${f(t)}.`],
      datos: [DD.divide, `${L} es múltiplo de ${m} y de ${n}`],
      opciones: distintas([
        { id: 'c', texto: `x = ${f(x0)}`, correcta: true },
        { id: 'un-lado', texto: `x = ${fr(t, L / m + L / n)}`, error: 'TAL-MULTIPLICA-UNO', siFuera: `Bien multiplicar las fracciones por ${L}. Pero el ${f(t)} de la derecha también se multiplica: ${L} · ${f(t)} = ${f(L * t)}.` },
        { id: 'suma-den', texto: `x = ${f(t * (m + n))}`, error: 'TAL-SUMA-DEN', siFuera: `Bien querer juntar las fracciones. Pero x/${m} + x/${n} no es x/${m + n}: con denominador ${L} queda ${mon(L / m)}/${L} + ${mon(L / n)}/${L}.` },
        { id: 'una', texto: `x = ${f(t * m)}`, error: 'TAL-MULTIPLICA-UNO', siFuera: `Bien despejar x/${m} = ${f(t)}. Pero x/${n} también está en el lado izquierdo y no se puede dejar fuera.` },
      ]),
      solucion: { texto: `Se multiplican los dos lados por ${L}.`, ecuacion: [`${mon(L / m)} + ${mon(L / n)} = ${f(L * t)}  ⇒  `, X(`x = ${f(x0)}`)] },
      _v: { tipo: 'fracciones', m, n, t, x0 },
    };
  }
  // Nivel examen (UNI 2021-1, con otros números): el coeficiente de x depende de k.
  function casoParametro(r) {
    const m = r.ent(2, 7), n = r.ent(1, 8);
    return {
      pregunta: [`¿Para qué valor de k la ecuación (k − ${m})x = k + ${n} no tiene solución?`],
      datos: [DD.divide, DD.degenerada],
      opciones: distintas([
        { id: 'c', texto: `k = ${m}`, correcta: true },
        { id: 'derecha', texto: `k = −${n}`, error: 'TAL-PARAM-DERECHA', siFuera: `Bien mirar un valor que anula algo. Pero con k = −${n} queda ${f(-n - m)}x = 0, que tiene la solución x = 0.` },
        { id: 'signo', texto: `k = −${m}`, error: 'TAL-PARAM-DERECHA', siFuera: `Bien buscar dónde se anula k − ${m}. Pero eso pasa con k = ${m}: con k = −${m} queda ${f(-2 * m)}x = ${f(n - m)}, con una solución.` },
        { id: 'ninguno', texto: 'Para ningún k', error: 'TAL-DEGENERADA', siFuera: `Bien que casi siempre se divide entre k − ${m}. Pero con k = ${m} eso vale 0 y queda 0 = ${m + n}.` },
      ]),
      solucion: { texto: `Con k = ${m} el coeficiente de x vale 0 y queda 0 = ${m + n}, falso.`, ecuacion: [`0 · x = ${m + n}`] },
      _v: { tipo: 'parametro', m, n },
    };
  }
  function casoCancela(r, igual) {
    const a = r.ent(2, 6), b1 = r.ent(1, 9), b2 = igual ? b1 : b1 + r.ent(1, 7);
    // a(x + q) + e = ax + b2: escrita con un paréntesis para que no se vea a simple vista.
    const q = r.ent(1, 3), e = b1 - a * q;
    const izq = e === 0 ? `${a}(x + ${q})` : `${a}(x + ${q}) ${e < 0 ? '−' : '+'} ${Math.abs(e)}`;
    return {
      pregunta: [`Resuelve ${izq} = ${lin(a, b2)}.`],
      datos: [DD.distrib, DD.igual, DD.degenerada],
      opciones: distintas([
        { id: 'c', texto: igual ? 'Todo número es solución' : 'No tiene solución', correcta: true },
        { id: 'otra', texto: igual ? 'No tiene solución' : 'Todo número es solución', error: 'TAL-DEGENERADA', siFuera: igual ? `Bien ver que las x se van. Pero queda ${b1} = ${b1}, que siempre es cierto.` : `Bien ver que las x se van. Pero queda ${b1} = ${b2}, que nunca es cierto.` },
        { id: 'cero', texto: 'x = 0', error: 'TAL-DEGENERADA', siFuera: igual ? `Bien que x = 0 cumple: ${b1} = ${b1}. Pero cualquier otro número también.` : `Bien probar un número. Pero con x = 0 los lados dan ${b1} y ${b2}: tampoco.` },
        { id: 'resta', texto: `x = ${fr(igual ? b1 : b2 - b1, a)}`, error: 'TAL-RESTA', siFuera: `Bien querer despejar. Pero ${mon(a)} se quita de los dos lados y ya no queda ninguna x que dividir entre ${a}.` },
      ]),
      solucion: { texto: `Sin paréntesis queda ${lin(a, b1)} = ${lin(a, b2)}; al quitar ${mon(a)}, ${b1} = ${b2}.`, ecuacion: [`${b1} = ${b2}`] },
      _v: { tipo: 'cancela', a, b1, b2, igual },
    };
  }
  const TIPOS1 = [casoBalanza, casoParentesis, casoFracciones, casoParametro, r => casoCancela(r, r() < 0.5)];
  // «Así se resuelve» con los mismos tipos, en pasos.
  function resuelve1(s) {
    const r = azar(s + 900), tipo = s % 5;
    const c = conCuatro(TIPOS1[tipo], r), v = c._v;
    const pasos = [{ tipo: 'pide', texto: tipo === 3 ? 'Piden el valor de k que deja a la ecuación sin ninguna solución.' : 'Piden todos los valores de x que hacen verdadera la igualdad.' }];
    let respuesta;
    if (v.tipo === 'balanza') {
      pasos.push({ tipo: 'datos', texto: `A la izquierda hay ${v.a} cajas y ${v.b1} kg; a la derecha, ${v.cc === 1 ? 'una caja' : `${v.cc} cajas`} y ${f(v.b2)} kg.` },
        { tipo: 'regla', texto: 'Quito lo mismo de los dos platillos: sigue en equilibrio. Cuando las cajas quedan solas, reparto el peso entre ellas.' },
        { tipo: 'cuentas', texto: `Quito ${mon(v.cc)} y ${v.b1} kg de cada lado; luego divido entre ${v.a - v.cc}.`, ecuacion: [`${mon(v.a - v.cc)} = ${f(v.b2 - v.b1)}  ⇒  `, X(`x = ${f(v.x0)}`)],
          dibujo: FIGB([{ izq: { x: v.a - v.cc }, der: { pesa: v.b2 - v.b1 }, quita: { izq: { x: v.cc, pesa: v.b1 }, der: { x: v.cc, pesa: v.b1 } } }], { x: v.x0 }) },
        { tipo: 'sentido', texto: `Lo pruebo en la ecuación de partida: ${v.a} · ${v.x0} + ${v.b1} = ${v.a * v.x0 + v.b1} y ${v.cc} · ${v.x0} + ${f(v.b2)} = ${v.cc * v.x0 + v.b2}. Pesan lo mismo.` });
      respuesta = [X(`x = ${f(v.x0)}`)];
    } else if (v.tipo === 'parentesis') {
      pasos.push({ tipo: 'datos', texto: `Hay un paréntesis a cada lado: ${v.a} multiplica a x + ${v.p}, y ${v.cc === 1 ? `x − ${v.s0} no tiene número delante` : `${v.cc} multiplica a x − ${v.s0}`}.` },
        { tipo: 'regla', texto: 'Quito los paréntesis multiplicando cada término. Después junto las x en un lado y los números en el otro.' },
        { tipo: 'cuentas', texto: 'Sin paréntesis, y con todo junto:', ecuacion: [`${mon(v.a)} ${v.a * v.p < 0 ? '−' : '+'} ${f(Math.abs(v.a * v.p))} = ${mon(v.cc)} ${v.d - v.cc * v.s0 < 0 ? '−' : '+'} ${f(Math.abs(v.d - v.cc * v.s0))}  ⇒  ${mon(v.a - v.cc)} = ${f((v.a - v.cc) * v.x0)}  ⇒  `, X(`x = ${f(v.x0)}`)] },
        { tipo: 'sentido', texto: `Con x = ${v.x0}: ${v.a} · ${v.x0 + v.p} = ${v.a * (v.x0 + v.p)} y ${v.cc} · ${f(v.x0 - v.s0)} + ${v.d} = ${v.cc * (v.x0 - v.s0) + v.d}. Cuadra.` });
      respuesta = [X(`x = ${f(v.x0)}`)];
    } else if (v.tipo === 'fracciones') {
      const L = v.m * v.n / mcd(v.m, v.n);
      pasos.push({ tipo: 'datos', texto: `Hay dos fracciones, con denominadores ${v.m} y ${v.n}, y el lado derecho vale ${f(v.t)}.` },
        { tipo: 'regla', texto: `Multiplico los dos lados por ${L}, un múltiplo de ${v.m} y de ${v.n}: las fracciones se van y la solución no cambia.` },
        { tipo: 'cuentas', texto: `Cada término por ${L}:`, ecuacion: [`${mon(L / v.m)} + ${mon(L / v.n)} = ${f(L * v.t)}  ⇒  ${mon(L / v.m + L / v.n)} = ${f(L * v.t)}  ⇒  `, X(`x = ${f(v.x0)}`)] },
        { tipo: 'sentido', texto: `${f(v.x0)}/${v.m} + ${f(v.x0)}/${v.n} = ${f(v.x0 / v.m)} + ${f(v.x0 / v.n)} = ${f(v.t)}. Cuadra.` });
      respuesta = [X(`x = ${f(v.x0)}`)];
    } else if (v.tipo === 'parametro') {
      pasos.push({ tipo: 'datos', texto: `El número que multiplica a x es k − ${v.m}, y el lado derecho es k + ${v.n}.` },
        { tipo: 'regla', texto: `Para despejar x divido entre k − ${v.m}, y eso solo se puede si no vale 0. Si vale 0, decide el lado derecho.` },
        { tipo: 'cuentas', texto: `k − ${v.m} vale 0 con k = ${v.m}. Ahí la ecuación queda así:`, ecuacion: [`0 · x = ${v.m} + ${v.n} = ${v.m + v.n}`] },
        { tipo: 'sentido', texto: `Ningún número por 0 da ${v.m + v.n}: no hay solución. Con cualquier otro k hay una sola, x = (k + ${v.n})/(k − ${v.m}).` });
      respuesta = [`k = ${v.m}`];
    } else {
      pasos.push({ tipo: 'datos', texto: `A la izquierda hay un paréntesis; a la derecha, ${mon(v.a)} y ${v.b2}.` },
        { tipo: 'regla', texto: 'Quito el paréntesis y lo mismo de los dos lados. Si las x se van, decide lo que queda.' },
        { tipo: 'cuentas', texto: `Sin paréntesis queda ${lin(v.a, v.b1)} = ${lin(v.a, v.b2)}. Quito ${mon(v.a)} de cada lado:`, ecuacion: [`${v.b1} = ${v.b2}`, v.igual ? ': siempre cierto' : ': nunca cierto'] },
        { tipo: 'sentido', texto: `Pruebo dos números. Con x = 0, los lados dan ${v.b1} y ${v.b2}; con x = 1, ${v.a + v.b1} y ${v.a + v.b2}. ${v.igual ? 'Siempre iguales.' : 'Nunca iguales.'}` });
      respuesta = [v.igual ? 'Todo número es solución.' : 'No tiene solución.'];
    }
    return { enunciado: c.pregunta, datos: c.datos, dibujo: v.tipo === 'balanza' ? c.dibujo : undefined, pasos, respuesta, _v: v };
  }

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e10/algebra/cuentas-ejemplos.py). Letras de nivel 3: C, A,
  // E, B, D.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Quitar lo mismo',
      enunciado: ['Resuelve x + 7 = 19.'], datos: [DD.igual],
      solucion: [{ texto: 'Se quita 7 de los dos lados.', ecuacion: ['x = 19 − 7 = ', X('12')] }],
      respuesta: [X('x = 12')] },
    { nivel: 1, titulo: 'Repartir entre cinco',
      enunciado: ['Resuelve 5x = 35.'], datos: [DD.divide],
      solucion: [{ texto: 'Se dividen los dos lados entre 5.', ecuacion: ['x = 35 ÷ 5 = ', X('7')] }],
      respuesta: [X('x = 7')] },
    { nivel: 1, titulo: 'Una resta',
      enunciado: ['Resuelve x − 9 = 4.'], datos: [DD.igual],
      solucion: [{ texto: 'Se suma 9 a los dos lados.', ecuacion: ['x = 4 + 9 = ', X('13')] }],
      respuesta: [X('x = 13')] },
    { nivel: 1, titulo: 'Las cajas de la balanza',
      enunciado: ['Una balanza está en equilibrio con 3 cajas iguales en un platillo y 18 kg en el otro. ¿Cuánto pesa cada caja?'],
      datos: [DD.divide, 'x: lo que pesa cada caja, en kg'],
      figura: FIGB([{ izq: { x: 3 }, der: { pesa: 18 } }], { x: 6 }),
      solucion: [{ texto: 'Tres cajas pesan 18 kg: 3x = 18. Se reparte entre las tres.', ecuacion: ['x = 18 ÷ 3 = ', X('6')] }],
      respuesta: [X('6 kg')] },
    { nivel: 1, titulo: 'Probar un número',
      enunciado: ['¿Es x = 4 solución de 3x − 5 = 2x − 1?'], datos: ['Un número es solución si, puesto en lugar de x, los dos lados dan lo mismo'],
      solucion: [{ texto: 'Se reemplaza x por 4 en cada lado.', ecuacion: ['3 · 4 − 5 = 7', SEP, '2 · 4 − 1 = 7'] }],
      respuesta: ['Sí: los dos lados dan 7.'] },
    { nivel: 2, titulo: 'x en los dos lados',
      enunciado: ['Resuelve 7x − 4 = 3x + 20.'], datos: [DD.igual, DD.divide],
      solucion: [{ texto: 'Se quita 3x y se suma 4 en los dos lados.', ecuacion: ['4x = 24'] }, { texto: 'Se divide entre 4.', ecuacion: ['x = 24 ÷ 4 = ', X('6')] }],
      respuesta: [X('x = 6')] },
    { nivel: 2, titulo: 'Con un paréntesis',
      enunciado: ['Resuelve 3(x − 2) = x + 10.'], datos: [DD.distrib, DD.igual, DD.divide],
      solucion: [{ texto: 'El 3 multiplica a los dos términos del paréntesis.', ecuacion: ['3x − 6 = x + 10'] }, { texto: 'Se quita x y se suma 6 en los dos lados; luego se divide entre 2.', ecuacion: ['2x = 16  ⇒  x = ', X('8')] }],
      respuesta: [X('x = 8')] },
    { nivel: 2, titulo: 'Con fracciones',
      enunciado: ['Resuelve x/3 + x/6 = 5.'], datos: [DD.divide, '6 es múltiplo de 3 y de 6'],
      solucion: [{ texto: 'Se multiplican los dos lados por 6: las fracciones se van.', ecuacion: ['2x + x = 30'] }, { texto: 'Se juntan las x y se divide entre 3.', ecuacion: ['3x = 30  ⇒  x = ', X('10')] }],
      respuesta: [X('x = 10')] },
    { nivel: 2, titulo: 'Las x se van',
      enunciado: ['Resuelve 4(x + 1) = 4x + 9.'], datos: [DD.distrib, DD.igual, DD.degenerada],
      solucion: [{ texto: 'Sin paréntesis, 4x + 4 = 4x + 9. Se quita 4x de los dos lados.', ecuacion: ['4 = 9'] }, { texto: 'Eso es falso para cualquier valor de x.' }],
      respuesta: ['No tiene solución.'] },
    { nivel: 2, titulo: 'Dos lados iguales',
      enunciado: ['Resuelve 2(3x − 1) + 5 = 6x + 3.'], datos: [DD.distrib, DD.igual, DD.degenerada],
      solucion: [{ texto: 'Sin paréntesis, el lado izquierdo es 6x − 2 + 5 = 6x + 3.', ecuacion: ['6x + 3 = 6x + 3'] }, { texto: 'Al quitar 6x queda 3 = 3, cierto para cualquier x.' }],
      respuesta: ['Todo número es solución.'] },
    { nivel: 3, titulo: 'Un menos delante',
      enunciado: ['Resuelve 5 − 2(x − 3) = 3x − 9.'],
      alternativas: ['x = 8/5', 'x = 11/5', 'x = 4', 'x = 20', 'x = −2/5'],
      datos: [DD.distrib, DD.igual, DD.divide],
      solucion: [
        { texto: 'El −2 multiplica a los dos términos: −2 · (−3) = +6, y 5 + 6 = 11.', ecuacion: ['11 − 2x = 3x − 9'] },
        { texto: 'Se suma 2x y 9 en los dos lados, y se divide entre 5.', ecuacion: ['20 = 5x  ⇒  x = ', X('4')] },
        { texto: ['La ', letra('A'), ' escribe −6 en vez de +6: 8 = 5x. La ', letra('B'), ' multiplica solo la x: 5 − 2x − 3, y 11 = 5x.'] },
        { texto: ['La ', letra('D'), ' no divide entre 5. La ', letra('E'), ' pasa los números sin cambiar el signo: −5x = 2.'] },
      ],
      respuesta: [letra('C'), ', ', X('x = 4')] },
    { nivel: 3, titulo: 'Un k que deja sin solución',
      enunciado: ['¿Para qué valor de k la ecuación (k − 3)x = k + 2 no tiene solución?'],
      alternativas: ['k = 3', 'k = −2', 'k = −3', 'k = 2', 'Para ningún k'],
      datos: [DD.divide, DD.degenerada],
      solucion: [
        { texto: 'Para despejar x se divide entre k − 3, que vale 0 con k = 3. Ahí queda:', ecuacion: ['0 · x = 5'] },
        { texto: ['Ningún número cumple eso. La ', letra('B'), ' anula el lado derecho: −5x = 0 tiene la solución x = 0.'] },
        { texto: ['La ', letra('C'), ' y la ', letra('D'), ' dejan k − 3 distinto de 0: hay una solución. La ', letra('E'), ' olvida el caso k = 3.'] },
      ],
      respuesta: [letra('A'), ', k = 3'] },
    { nivel: 3, titulo: 'Dos fracciones y una resta',
      enunciado: ['Resuelve (x + 2)/3 − (x − 1)/4 = 2.'],
      alternativas: ['x = 19', 'x = −9', 'x = 37', 'x = 24', 'x = 13'],
      datos: [DD.distrib, DD.divide, '12 es múltiplo de 3 y de 4'],
      solucion: [
        { texto: 'Se multiplican los dos lados por 12.', ecuacion: ['4(x + 2) − 3(x − 1) = 24'] },
        { texto: 'El −3 multiplica a los dos términos: −3 · (−1) = +3.', ecuacion: ['4x + 8 − 3x + 3 = 24  ⇒  x + 11 = 24  ⇒  x = ', X('13')] },
        { texto: ['La ', letra('A'), ' escribe −3 en vez de +3: x + 5 = 24. La ', letra('B'), ' no multiplica el 2 por 12: x + 11 = 2.'] },
        { texto: ['La ', letra('C'), ' multiplica el 2 por 24: x + 11 = 48. La ', letra('D'), ' da el valor de x + 11, no el de x.'] },
      ],
      respuesta: [letra('E'), ', ', X('x = 13')] },
    { nivel: 3, titulo: 'La misma solución',
      enunciado: ['¿Cuál de estas ecuaciones tiene la misma solución que 2x + 6 = 14?'],
      alternativas: ['x + 6 = 7', 'x + 3 = 7', '2x = 20', 'x + 3 = 14', '4x + 6 = 28'],
      datos: [DD.igual, DD.divide],
      solucion: [
        { texto: 'Primero, la solución de la ecuación dada.', ecuacion: ['2x + 6 = 14  ⇒  2x = 8  ⇒  x = 4'] },
        { texto: ['Dividir sus dos lados entre 2 no cambia la solución: da la ', letra('B'), ', que también la tiene.'], ecuacion: ['x + 3 = 7  ⇒  x = ', X('4')] },
        { texto: ['La ', letra('A'), ' divide solo 2x: da x = 1. La ', letra('C'), ' suma 6 en vez de restarlo: da x = 10.'] },
        { texto: ['La ', letra('D'), ' divide solo el lado izquierdo: da x = 11. La ', letra('E'), ' multiplica por 2 solo algunos términos: da x = 11/2.'] },
      ],
      respuesta: [letra('B'), ', x + 3 = 7'] },
    { nivel: 3, titulo: 'Cuatro cajas en la balanza',
      enunciado: ['Una balanza está en equilibrio con 4 cajas iguales y 2 kg a la izquierda, y 1 caja y 17 kg a la derecha. ¿Cuánto pesan 4 cajas?'],
      alternativas: ['5 kg', '15 kg', '60 kg', '20 kg', '68 kg'],
      datos: [DD.igual, DD.divide, 'x: lo que pesa cada caja, en kg'],
      figura: FIGB([{ izq: { x: 4, pesa: 2 }, der: { x: 1, pesa: 17 } }], { x: 5 }),
      solucion: [
        { texto: 'Se quitan 1 caja y 2 kg de cada platillo: 3 cajas pesan 15 kg.', ecuacion: ['4x + 2 = x + 17  ⇒  3x = 15  ⇒  x = 5'] },
        { texto: 'Piden 4 cajas, no una.', ecuacion: ['4 · 5 = ', X('20')] },
        { texto: ['La ', letra('A'), ' da lo que pesa una caja. La ', letra('B'), ' da lo que pesan 3 cajas.'] },
        { texto: ['La ', letra('C'), ' multiplica 15 por 4 sin dividir entre 3. La ', letra('E'), ' toma los 17 kg como lo que pesa una caja: 4 · 17 = 68.'] },
      ],
      respuesta: [letra('D'), ', ', X('20 kg')] },
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado en la web el 1 dic: el título del libro de al-Juarismi
  // (Bagdad, hacia 820), al-Kitab al-mukhtasar fi hisab al-jabr wal-muqabala, dio la palabra «álgebra»; al-jabr se traduce
  // «restaurar» (sumar a los dos lados para quitar una resta) y al-muqabala «balancear» (quitar lo que se repite a cada
  // lado). MacTutor, Dictionary of Scientific Biography, «Al-Khwarizmi»; Stedall, The beginnings of algebra. La ecuación
  // del párrafo y la de la pregunta son propias (x = 5 en las dos).
  const MUNDO_1 = {
    hecho: 'La palabra álgebra nombra una operación con dos lados',
    parrafos: [
      'Hacia el año 820, en Bagdad, al-Juarismi escribió un libro para resolver problemas de herencias, medidas y comercio. Su título nombraba dos operaciones, al-jabr y al-muqábala, y de la primera salió la palabra «álgebra».',
      ['Al-jabr, «restaurar», suma lo mismo a los dos lados para quitar una resta. Al-muqábala, «balancear», quita de los dos lados lo que se repite. En una ecuación de hoy se ven así:',
        { linea: ['5x − 7 = 2x + 8   ⇒   5x = 2x + 15   ⇒   3x = 15'] },
        'Son las dos operaciones de la balanza, y no cambian la solución porque tocan los dos lados por igual.'],
    ],
    pregunta: {
      texto: '¿Cómo queda 4x − 6 = x + 9 después de restaurar y balancear?',
      opciones: [
        { id: 'c', texto: '3x = 15', correcta: true },
        { id: 'signo', texto: '3x = 3', error: 'AL16', siFuera: 'Bien quitar x de los dos lados. Pero para quitar la resta se suma 6 a los dos lados: 9 + 6 = 15, no 9 − 6.' },
        { id: 'suma-x', texto: '5x = 15', error: 'TAL-SUMA-X', siFuera: 'Bien sumar 6 a los dos lados. Pero x se quita de los dos lados: 4x − x = 3x, no 4x + x.' },
      ],
      porque: 'Sumar 6 a los dos lados quita la resta: 4x = x + 15. Quitar x de cada lado deja 3x = 15, de donde x vale 5.',
    },
    fuente: 'MacTutor, «Al-Khwarizmi» (Dictionary of Scientific Biography): el título al-jabr wal-muqabala, hacia el año 820.',
    voz: 'Esto pasa de verdad: la regla le dio nombre al curso.',
  };

  const primerGrado = {
    id: 'balanza',
    titulo: 'Ecuación de primer grado',
    pregunta: '¿Qué se puede hacer con una ecuación sin cambiar su solución?',
    temas: ['Ecuación de primer grado'],
    pieza: 'balanza',
    aprendizaje: 'Hacer lo mismo en los dos lados conserva las soluciones; ax + b = 0 tiene una sola si a ≠ 0.',
    actividad: 'Quitar cajas y pesas de una balanza sin que se incline.',
    // Lee: la balanza como ecuación y la caja como incógnita; no toca los casos sin solución (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La balanza del mercado', texto: 'En el mercado, una balanza de dos platillos queda en equilibrio cuando los dos lados pesan lo mismo. Una ecuación se parece: tiene dos lados que deben valer lo mismo.',
          pieza: 'balanza', dibujo: { datos: balanza([vista1(0, 0, 0)]), estado: { vista: 0 } } },
        { titulo: 'La caja que no se abre', texto: ['Cada caja ', x, ' pesa lo mismo, pero no sabemos cuánto. Ese peso desconocido es la incógnita, y hallar los valores que equilibran es resolver la ecuación.'],
          ecuacion: ['3', x, ' + 4 = ', x, ' + 12'] },
        { titulo: 'Qué mirar al jugar', texto: 'Quita cajas o pesas de un solo platillo, y después de los dos a la vez. Fíjate en qué casos la barra de la balanza se queda horizontal.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'La balanza muestra 3x + 4 = x + 12: cada caja x pesa lo mismo. Puedes quitar cajas o pesas.',
      mision: {
        texto: 'Deja cajas en un solo platillo sin que la balanza se incline.',
        logrado: v => equilibrio1(v) && ((1 - v.qd === 0 && 4 - v.qp === 0) || (3 - v.qi === 0 && 12 - v.qp === 0)),
        bien: 'Listo: 2 cajas contra 8 kg. Cada caja pesa la mitad, 4 kg.',
      },
      voz: 'Prueba quitar algo de un solo lado.',
      leyenda: [{ s: x, t: 'lo que pesa cada caja, en kg' }, { s: 'kg', t: 'kilogramo: lo que marca cada pesa' }],
      controles: [
        { id: 'qi', etiqueta: 'Quita x a la izquierda', min: 0, max: 1, paso: 1, inicio: 0, decimales: 0, color: 'c-f' },
        { id: 'qd', etiqueta: 'Quita x a la derecha', min: 0, max: 1, paso: 1, inicio: 0, decimales: 0, color: 'c-f' },
        { id: 'qp', etiqueta: 'Quita de cada lado', min: 0, max: 4, paso: 2, inicio: 0, unidad: 'kg', decimales: 0 },
      ],
      dibujo: v => ({ datos: balanza([vista1(v.qi, v.qd, v.qp)]), estado: { vista: 0 } }),
      lectura: v => [...igualdad(3 - v.qi, 4 - v.qp, 1 - v.qd, 12 - v.qp), equilibrio1(v) ? ': en equilibrio' : ': se inclina'],
      minimo: 3,
      // Se levanta una caja x de un platillo o las pesas (sacan lo mismo de los dos lados).
      arrastres: [
        { id: 'caja-izq', etiqueta: 'una caja x del platillo izquierdo', color: 'c-f',
          donde: v => { const p = platosB1(v).izq; return { x: p.x - 26, y: p.y - 10 - ALZA * v.qi }; },
          mover: (pt, v) => ({ qi: (platosB1(v).izq.y - 10 - pt.y) / ALZA }) },
        { id: 'caja-der', etiqueta: 'la caja x del platillo derecho', color: 'c-f',
          donde: v => { const p = platosB1(v).der; return { x: p.x - 26, y: p.y - 10 - ALZA * v.qd }; },
          mover: (pt, v) => ({ qd: (platosB1(v).der.y - 10 - pt.y) / ALZA }) },
        { id: 'pesas', etiqueta: 'las pesas: lo mismo de cada lado',
          donde: v => { const p = platosB1(v).izq; return { x: p.x + 34, y: p.y - 10 - ALZA * v.qp / 4 }; },
          mover: (pt, v) => ({ qp: 4 * (platosB1(v).izq.y - 10 - pt.y) / ALZA }) },
      ],
    },
    predice: {
      pregunta: ['En ', ...igualdad(2, 5, 2, 9), ' se quita 2', x, ' de cada lado. ¿Cuántas soluciones tiene la ecuación?'],
      datos: ['Cada caja x pesa lo mismo', 'Pesas: 5 kg a la izquierda y 9 kg a la derecha'],
      voz: 'Piensa qué queda en cada platillo sin las cajas.',
      opciones: [
        { id: 'c', texto: 'Ninguna', correcta: true },
        { id: 'resta', texto: 'Una: x = 2', error: 'TAL-RESTA', siFuera: 'Bien restar 9 − 5 = 4. Pero al quitar 2x de cada lado las x se van: queda 5 = 9, y no hay nada entre qué dividir.' },
        { id: 'todas', texto: 'Todo número es solución', error: 'TAL-DEGENERADA', siFuera: 'Bien ver que las x se van. Sería cierto si quedara 5 = 5, pero queda 5 = 9, que nunca es verdad.' },
        { id: 'cero', texto: 'Una: x = 0', error: 'TAL-DEGENERADA', siFuera: 'Bien probar un número. Pero con x = 0 los lados pesan 5 y 9: tampoco se equilibran.' },
      ],
      // Trabada (los apoyos bajo los platillos y el aviso): no se dibuja una igualdad que es justo lo que se pregunta.
      dibujo: FIGB([{ izq: { x: 2, pesa: 5 }, der: { x: 2, pesa: 9 }, traba: true, rotulo: [{ t: 'Está trabada: todavía no la soltamos' }] }], null),
      revelar: FIGB([{ izq: { pesa: 5 }, der: { pesa: 9 }, quita: { izq: { x: 2 }, der: { x: 2 } }, estado: 'der-baja', rotulo: [{ t: 'sin las cajas: 5 kg contra 9 kg' }] }], null),
      coincide: 'Coincide: sin las cajas quedan 5 kg contra 9 kg, y eso no cambia con ningún peso de x.',
      noCoincide: 'Revisemos: al quitar 2x de los dos lados quedan 5 kg contra 9 kg. Ningún peso de x los iguala.',
    },
    mira: {
      haz: ['Quita una x de cada lado', 'Quita 4 kg de cada lado', 'Deja la mitad en cada plato', 'Prueba el 4 en la ecuación', 'Suelta la otra balanza', 'Pon cajas de 4 kg'],
      datos: balanza([
        { izq: { x: 3, pesa: 4 }, der: { x: 1, pesa: 12 } },
        { izq: { x: 2, pesa: 4 }, der: { pesa: 12 }, quita: { izq: { x: 1 }, der: { x: 1 } } },
        { izq: { x: 2 }, der: { pesa: 8 }, quita: { izq: { pesa: 4 }, der: { pesa: 4 } } },
        { izq: { x: 1 }, der: { pesa: 4 }, rotulo: [{ t: 'x = 4 kg', c: 'f' }] },
        { izq: { x: 2, pesa: 5 }, der: { x: 2, pesa: 9 }, estado: 'der-baja', rotulo: [{ t: 'con x = 1: 7 kg contra 11 kg' }] },
        { izq: { x: 2, pesa: 5 }, der: { x: 2, pesa: 9 }, estado: 'der-baja', rotulo: [{ t: 'con x = 4: 13 kg contra 17 kg' }] },
      ]),
      voz: 'Conviene quitar primero las x de un lado.',
      pasos: [
        { estado: { vista: 0 }, texto: 'Empezamos en equilibrio: los dos lados pesan lo mismo.', ecuacion: igualdad(3, 4, 1, 12) },
        { estado: { vista: 1, nuevo: ['t'] }, texto: 'Se quita una x de cada lado y sigue en equilibrio.', ecuacion: igualdad(2, 4, 0, 12) },
        { estado: { vista: 2, nuevo: ['t'] }, texto: 'Se quitan 4 kg de cada lado.', ecuacion: igualdad(2, 0, 0, 8) },
        { estado: { vista: 3, nuevo: ['t'] }, texto: 'Se deja la mitad en cada platillo: dividir entre 2 tampoco lo inclina.', ecuacion: [x, ' = 8 ÷ 2 = 4'] },
        { estado: { vista: 3, final: true }, texto: 'Se comprueba en la ecuación de partida.', ecuacion: ['3 · 4 + 4 = 16', SEP, '4 + 12 = 16'] },
        { estado: { vista: 4, nuevo: ['t'] }, texto: 'Ahora la balanza de la predicción, sin traba. Con cajas de 1 kg se inclina hacia el lado de las pesas de 9 kg.', ecuacion: ['2 · 1 + 5 = 7', SEP, '2 · 1 + 9 = 11'] },
        { estado: { vista: 5, nuevo: ['t'] }, texto: 'Con cajas de 4 kg pasa lo mismo: el lado derecho siempre pesa 4 kg más. Ningún peso de x la equilibra.', ecuacion: ['2 · 4 + 5 = 13', SEP, '2 · 4 + 9 = 17'] },
      ],
    },
    regla: {
      texto: 'Sumar o quitar lo mismo en los dos lados, o multiplicarlos o dividirlos entre un mismo número distinto de 0, no cambia las soluciones. Por eso una ecuación de primer grado con a ≠ 0 tiene una sola solución:',
      ecuacion: [CO('a'), x, ' + ', CO('b'), ' = 0  ⇒  ', x, ' = ', { frac: [['−', CO('b')], CO('a')] }],
      condicion: 'a ≠ 0 (a es el coeficiente, el número que multiplica a x). Si a vale 0, las x se van: si queda un número distinto de 0, no hay solución; si queda 0, todo número es solución.',
      voz: 'Lo que haces en un lado, lo haces en el otro.',
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'balanza', generar: s => resuelve1(s) },
    ahoraTu: {
      pieza: 'balanza',
      voz: 'Quita lo mismo de los dos platillos hasta dejar las cajas solas.',
      generar(s) { const r = azar(s + 17); return conCuatro(TIPOS1[s % 5], r); },
    },
  };

  // ---------- Idea 2: plantear una ecuación (el aula de cómputo) ----------
  // Objeto: el aula de cómputo con mesas y alumnos (pieza alg-taller, 'aula'). Cambia: las mesas y los alumnos por mesa.
  // · Permanece: que cada mesa tiene los mismos alumnos. · Progresa: cuántos alumnos hay. · Se reserva: escribir la
  // ecuación con letras (la predicción, A = 4C). · Debe verse: A cuenta alumnos y es varias veces M.
  // Errores: AL1 escribe la ecuación en el orden de las palabras (documentado) · AL2 lee «6S» como «seis estudiantes»
  // (parcial) · AL3 la letra como objeto o una suma (parcial) · TAL-TIEMPO da la edad de otro momento · TAL-PIDE da otra
  // cantidad del problema · TAL-PARENTESIS suma los años a uno solo · TAL-COSTO-FIJO olvida el costo fijo (trampa de San
  // Marcos 2021 y 2023-I) · TAL-INCOGNITA da el número del medio o el mayor.
  const aula = (M, porMesa, arriba) => TA({ objeto: 'aula', mesas: M, porMesa, arriba });
  function casoPorCada(r) {
    const k = r.ent(3, 8), [lugar, cosa, otra, otras, L1, L2] = r.uno([['En una granja', 'gallinas', 'conejo', 'conejos', 'G', 'N'],
      ['En el comedor', 'sillas', 'mesa', 'mesas', 'S', 'M'], ['En el vivero', 'plantones', 'jardinero', 'jardineros', 'P', 'J'], ['En la biblioteca', 'libros', 'estante', 'estantes', 'L', 'E']]);
    return {
      pregunta: [`${lugar} hay ${k} ${cosa} por cada ${otra}. Si ${L1} es el número de ${cosa} y ${L2} el de ${otras}, ¿qué ecuación es correcta?`],
      datos: [`${L1}: número de ${cosa}`, `${L2}: número de ${otras}`],
      opciones: distintas([
        { id: 'c', texto: `${L1} = ${k}${L2}`, correcta: true },
        { id: 'reves', texto: `${k}${L1} = ${L2}`, error: 'AL1', siFuera: `Bien que el ${k} va pegado a una letra. Pero ${k}${L1} = ${L2} sigue el orden de las palabras: con 2 ${otras} daría ${L1} = 2/${k}.` },
        { id: 'suma', texto: `${L1} + ${k} = ${L2}`, error: 'AL3', siFuera: `Bien relacionar las dos cantidades. Pero «${k} por cada» multiplica: ${L1} + ${k} = ${L2} diría que hay ${k} ${otras} más que ${cosa}.` },
        { id: 'iguales', texto: `${k}${L1} = ${k}${L2}`, error: 'AL2', siFuera: `Bien usar el ${k}. Pero ${k}${L1} = ${k}${L2} dice que hay tantos ${cosa} como ${otras}.` },
      ]),
      solucion: { texto: `Con 2 ${otras} hay ${2 * k} ${cosa}: ${cosa} = ${k} veces ${otras}.`, ecuacion: [`${L1} = ${k}${L2}`] },
      _v: { tipo: 'porCada', k, cosa, otra, otras },
    };
  }
  function casoConsecutivos(r) {
    const a0 = r.ent(8, 45), N = 3 * a0 + 3;
    return {
      pregunta: [`Tres números enteros consecutivos suman ${N}. ¿Cuál es el menor?`],
      datos: ['Tres enteros consecutivos: x, x + 1 y x + 2', DD.igual, DD.divide],
      opciones: distintas([
        { id: 'c', texto: f(a0), correcta: true },
        { id: 'medio', texto: f(a0 + 1), error: 'TAL-INCOGNITA', siFuera: `Bien dividir ${N} entre 3. Pero eso da el del medio, ${a0 + 1}: el menor es uno menos.` },
        { id: 'mayor', texto: f(a0 + 2), error: 'TAL-INCOGNITA', siFuera: `Bien plantear los tres seguidos. Pero ${a0 + 2} es el mayor; piden el menor.` },
        { id: 'sin-tres', texto: f(Math.floor(N / 3) - 3), error: 'TAL-PLANTEO', siFuera: `Bien empezar por ${N} ÷ 3. Pero los otros dos son x + 1 y x + 2: a ${N} se le quita 3 antes de dividir.` },
      ]),
      solucion: { texto: 'Con x el menor, los tres suman 3x + 3.', ecuacion: [`3x + 3 = ${N}  ⇒  `, X(`x = ${a0}`)] },
      _v: { tipo: 'consecutivos', N, a0 },
    };
  }
  function edades(r) {
    let kk, m, xx, n;
    do { kk = r.ent(3, 5); m = r.ent(2, kk - 1); xx = r.ent(4, 12); n = xx * (kk - m) / (m - 1); }
    while (!Number.isInteger(n) || kk * xx < 24 || kk * xx > 45);
    return { kk, m, xx, n };
  }
  function casoEdades(r) {
    const { kk, m, xx, n } = edades(r);
    return {
      pregunta: [`Una madre tiene ${kk} veces la edad de su hijo. Dentro de ${n} años tendrá ${m} veces la edad que él tenga entonces. ¿Cuántos años tiene hoy el hijo?`],
      datos: [`Dentro de ${n} años, cada edad aumenta en ${n}`, DD.distrib, DD.igual],
      opciones: distintas([
        { id: 'c', texto: `${xx} años`, correcta: true },
        { id: 'futuro', texto: `${xx + n} años`, error: 'TAL-TIEMPO', siFuera: `Bien resolver la ecuación. Pero ${xx + n} es la edad del hijo dentro de ${n} años; piden la de hoy.` },
        { id: 'madre', texto: `${kk * xx} años`, error: 'TAL-PIDE', siFuera: `Bien hallar las edades. Pero ${kk * xx} años es lo que tiene la madre hoy.` },
        { id: 'parentesis', texto: `${fr(m * n, kk - m)} años`, error: 'TAL-PARENTESIS', siFuera: `Bien sumar ${n} al hijo. Pero a la madre también: ${kk}x + ${n}, no ${kk}x sola.` },
      ]),
      solucion: { texto: `Con x la edad del hijo hoy: ${kk}x + ${n} = ${m}(x + ${n}).`, ecuacion: [X(`x = ${xx}`), SEP, `${kk * xx + n} = ${m} · ${xx + n}`] },
      _v: { tipo: 'edades', kk, m, xx, n },
    };
  }
  // Nivel examen (San Marcos 2021 y 2023-I, con otros números): la ganancia con un costo fijo.
  function casoUtilidad(r) {
    const [cosa, precios] = r.uno([['chompas', [[45, 25], [60, 35], [50, 30]]], ['polos', [[20, 12], [25, 15], [30, 18]]], ['mochilas', [[70, 45], [80, 50]]]]);
    const [pv, cu] = r.uno(precios), mg = pv - cu, n0 = r.ent(3, 9) * 10, F = r.ent(2, 8) * 100, G = mg * n0 - F;
    if (G <= 0) return null;
    return {
      pregunta: [`Un taller vende ${cosa} a S/ ${pv} cada una. Hacer cada una le cuesta S/ ${cu}, y además paga S/ ${F} fijos al mes. ¿Cuántas debe vender en un mes para ganar S/ ${G}?`],
      datos: ['Ganancia = ingreso − costo', 'Ingreso: precio por cantidad vendida; costo: el fijo más lo que cuesta cada una', DD.igual, DD.divide],
      opciones: distintas([
        { id: 'c', texto: f(n0), correcta: true },
        { id: 'sin-fijo', texto: fr(G, mg), error: 'TAL-COSTO-FIJO', siFuera: `Bien ganar S/ ${mg} por cada una. Pero los S/ ${F} fijos también se pagan: ${mg}n − ${F} = ${G}.` },
        { id: 'precio', texto: fr(G + F, pv), error: 'TAL-PIDE', siFuera: `Bien sumar el costo fijo. Pero cada una deja S/ ${pv} − ${cu} = ${mg}, no S/ ${pv}.` },
        { id: 'resta', texto: fr(G - F, mg), error: 'TAL-COSTO-FIJO', siFuera: `Bien ganar S/ ${mg} por cada una. Pero el costo fijo se suma a la ganancia al despejar: ${G} + ${F}, no ${G} − ${F}.` },
      ]),
      solucion: { texto: `Cada una deja S/ ${mg}; con n vendidas, ${mg}n − ${F} = ${G}.`, ecuacion: [`${mg}n = ${G + F}  ⇒  n = ${f(n0)}`] },
      _v: { tipo: 'utilidad', pv, cu, F, G, n0 },
    };
  }
  const TIPOS2 = [casoPorCada, casoConsecutivos, casoEdades, casoUtilidad];
  function resuelve2(s) {
    const r = azar(s + 900), tipo = s % 4;
    const c = conCuatro(TIPOS2[tipo], r), v = c._v;
    let pasos, respuesta, dibujo;
    if (v.tipo === 'porCada') {
      pasos = [
        { tipo: 'pide', texto: 'Piden la ecuación que une los dos números, no un valor.' },
        { tipo: 'datos', texto: `Hay ${v.k} ${v.cosa} por cada ${v.otra}, y cada letra es un número: cuántos hay.` },
        { tipo: 'regla', texto: `Cada letra cuenta cosas. Pruebo con números: si hay 2 ${v.otras}, hay 2 · ${v.k} ${v.cosa}.` },
        { tipo: 'cuentas', texto: `El número de ${v.cosa} es ${v.k} veces el de ${v.otras}.`, ecuacion: [c.opciones[0].texto] },
        { tipo: 'sentido', texto: `Con 3 ${v.otras} da ${3 * v.k} ${v.cosa}: hay más ${v.cosa} que ${v.otras}, como dice la frase.` },
      ];
      respuesta = [c.opciones[0].texto];
    } else if (v.tipo === 'consecutivos') {
      pasos = [
        { tipo: 'pide', texto: 'Piden el menor de los tres números.' },
        { tipo: 'datos', texto: `Son tres enteros seguidos, cada uno 1 más que el anterior, y suman ${v.N}.` },
        { tipo: 'regla', texto: 'Digo qué es la letra: x es el menor. Los otros dos son x + 1 y x + 2, y la suma se iguala al dato.' },
        { tipo: 'cuentas', texto: 'Sumo, quito 3 y divido entre 3.', ecuacion: [`x + (x + 1) + (x + 2) = ${v.N}  ⇒  3x = ${v.N - 3}  ⇒  `, X(`x = ${v.a0}`)] },
        { tipo: 'sentido', texto: `${v.a0} + ${v.a0 + 1} + ${v.a0 + 2} = ${v.N}. Cuadra.` },
      ];
      respuesta = [`El menor es ${v.a0}.`];
    } else if (v.tipo === 'edades') {
      const tabla = con => TB({ columnas: ['hoy', `en ${v.n} años`], rotulosFila: ['Hijo', 'Madre'],
        filas: [[{ t: con ? `x = ${v.xx}` : 'x', color: 'f', fuerte: true }, con ? `${v.xx + v.n}` : `x + ${v.n}`], [con ? `${v.kk * v.xx}` : `${v.kk}x`, { t: con ? `${v.kk * v.xx + v.n}` : `${v.kk}x + ${v.n}`, fuerte: true }]],
        alt: `Edades del hijo y de la madre hoy y dentro de ${v.n} años` });
      dibujo = tabla(false);
      pasos = [
        { tipo: 'pide', texto: 'Piden la edad del hijo hoy, no la de dentro de unos años.' },
        { tipo: 'datos', texto: [x, ` son los años del hijo hoy, y la madre tiene ${v.kk}`, x, `. Dentro de ${v.n} años, cada uno tendrá ${v.n} más.`] },
        { tipo: 'regla', texto: `Traduzco la frase de las edades futuras: «tendrá ${v.m} veces la edad de él» es madre de entonces = ${v.m} · hijo de entonces.` },
        { tipo: 'cuentas', texto: 'Igualo, quito el paréntesis y junto las x en un lado.',
          ecuacion: [`${v.kk}x + ${v.n} = ${v.m}(x + ${v.n})  ⇒  `, ...(v.kk - v.m === 1 ? [] : [`${v.kk - v.m}x = ${(v.m - 1) * v.n}  ⇒  `]), X(`x = ${v.xx}`)], dibujo: tabla(true) },
        { tipo: 'sentido', texto: `Hoy: hijo ${v.xx} y madre ${v.kk * v.xx}. En ${v.n} años: ${v.xx + v.n} y ${v.kk * v.xx + v.n}, y ${v.m} · ${v.xx + v.n} = ${v.m * (v.xx + v.n)}. Cuadra.` },
      ];
      respuesta = [X(`${v.xx} años`)];
    } else {
      const mg = v.pv - v.cu;
      pasos = [
        { tipo: 'pide', texto: 'Piden cuántas debe vender en un mes para llegar a esa ganancia.' },
        { tipo: 'datos', texto: `Precio S/ ${v.pv}, costo de cada una S/ ${v.cu}, costo fijo S/ ${v.F} y ganancia S/ ${v.G}.` },
        { tipo: 'regla', texto: 'La ganancia es el ingreso menos todo el costo: lo de cada una y también el costo fijo.' },
        { tipo: 'cuentas', texto: `Con n vendidas, cada una deja S/ ${mg}.`, ecuacion: [`${mg}n − ${v.F} = ${v.G}  ⇒  ${mg}n = ${v.G + v.F}  ⇒  n = ${f(v.n0)}`] },
        { tipo: 'sentido', texto: `Ingreso ${v.pv} · ${v.n0} = ${v.pv * v.n0}; costo ${v.F} + ${v.cu} · ${v.n0} = ${v.F + v.cu * v.n0}. La resta da ${v.G}. Cuadra.` },
      ];
      respuesta = [`${f(v.n0)}`];
    }
    return { enunciado: c.pregunta, datos: c.datos, dibujo, pasos, respuesta, _v: v };
  }

  // Ejemplos de la idea 2. Cuentas rehechas aparte (cuentas-ejemplos.py). Letras de nivel 3: A, D, B, E, C.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'El doble aumentado',
      enunciado: ['«El doble de un número, aumentado en 5, da 21.» ¿Cuál es el número?'], datos: ['x: el número', DD.igual, DD.divide],
      solucion: [{ texto: 'El doble de x es 2x; aumentado en 5, 2x + 5.', ecuacion: ['2x + 5 = 21  ⇒  2x = 16  ⇒  x = ', X('8')] }],
      respuesta: [X('8')] },
    { nivel: 1, titulo: 'Cinco soles más',
      enunciado: ['Lo que tiene Rosa excede en 5 soles a lo que tiene Luis, y entre los dos tienen 31 soles. ¿Cuánto tiene Luis?'], datos: ['x: los soles de Luis', DD.igual, DD.divide],
      solucion: [{ texto: 'Rosa tiene x + 5. Juntos: x + x + 5.', ecuacion: ['2x + 5 = 31  ⇒  x = ', X('13')] }],
      respuesta: [X('13 soles')] },
    { nivel: 1, titulo: 'Tres por cada una',
      enunciado: ['En un huerto hay 3 lechugas por cada col. ¿Qué ecuación une L, el número de lechugas, con K, el número de coles?'], datos: ['L: número de lechugas', 'K: número de coles'],
      solucion: [{ texto: 'Las lechugas son 3 veces las coles: con 2 coles hay 6 lechugas, y 6 = 3 · 2.', ecuacion: ['L = 3K'] }],
      respuesta: ['L = 3K'] },
    { nivel: 1, titulo: 'Dos consecutivos',
      enunciado: ['Dos números enteros consecutivos suman 47. ¿Cuál es el mayor?'], datos: ['Dos enteros consecutivos: x y x + 1', DD.igual, DD.divide],
      solucion: [{ texto: 'Los dos suman 47.', ecuacion: ['x + (x + 1) = 47  ⇒  2x = 46  ⇒  x = 23'] }, { texto: 'El mayor es x + 1.', ecuacion: ['23 + 1 = ', X('24')] }],
      respuesta: [X('24')] },
    { nivel: 1, titulo: 'La mitad disminuida',
      enunciado: ['«La mitad de un número, disminuida en 4, es 6.» ¿Cuál es el número?'], datos: ['x: el número', DD.igual, DD.divide],
      solucion: [{ texto: 'La mitad es x/2; disminuida en 4, x/2 − 4.', ecuacion: ['x/2 − 4 = 6  ⇒  x/2 = 10  ⇒  x = ', X('20')] }],
      respuesta: [X('20')] },
    { nivel: 2, titulo: 'Dos edades',
      enunciado: ['Hoy Ana tiene el triple de la edad de Beto. Dentro de 10 años, Ana tendrá el doble. ¿Cuántos años tiene Beto hoy?'],
      datos: ['x: la edad de Beto hoy', 'Dentro de 10 años, cada edad aumenta en 10', DD.distrib],
      solucion: [{ texto: 'Hoy: Beto x y Ana 3x. En 10 años: x + 10 y 3x + 10.', ecuacion: ['3x + 10 = 2(x + 10)'] }, { texto: 'Sin paréntesis, 3x + 10 = 2x + 20.', ecuacion: ['x = ', X('10')] }],
      respuesta: [X('10 años')] },
    { nivel: 2, titulo: 'La alcancía',
      enunciado: ['En una alcancía hay 20 monedas, unas de S/ 2 y otras de S/ 5, que suman S/ 61. ¿Cuántas son de S/ 5?'],
      datos: ['x: las monedas de S/ 5; las demás son 20 − x', DD.distrib],
      solucion: [{ texto: 'Las de S/ 5 valen 5x y las de S/ 2, 2(20 − x).', ecuacion: ['5x + 40 − 2x = 61'] }, { texto: 'Se junta y se despeja.', ecuacion: ['3x = 21  ⇒  x = ', X('7')] }],
      respuesta: [X('7 monedas')] },
    { nivel: 2, titulo: 'Ganar con polos',
      enunciado: ['Una tienda compra cada polo a S/ 12 y lo vende a S/ 20. ¿Cuántos polos debe vender para ganar S/ 400?'],
      datos: ['Ganancia por polo: precio de venta − costo', DD.divide],
      solucion: [{ texto: 'Cada polo deja 20 − 12 = 8 soles. Con x polos, 8x.', ecuacion: ['8x = 400  ⇒  x = ', X('50')] }],
      respuesta: [X('50 polos')] },
    { nivel: 2, titulo: 'El terreno rectangular',
      enunciado: ['Un terreno rectangular mide 6 m más de largo que de ancho, y su perímetro es 52 m. ¿Cuánto mide el ancho?'],
      datos: ['Perímetro de un rectángulo: 2(largo + ancho)', 'x: el ancho, en m'],
      figura: TA({ objeto: 'marco', rects: [{ w: 5, h: 3, rotW: 'x + 6', rotH: 'x', color: null }], arriba: 'perímetro: 52 m', nota: 'El dibujo no está a escala' }),
      solucion: [{ texto: 'El largo es x + 6.', ecuacion: ['2(x + 6 + x) = 52  ⇒  4x + 12 = 52'] }, { texto: 'Se despeja.', ecuacion: ['4x = 40  ⇒  x = ', X('10')] }],
      respuesta: [X('10 m')] },
    { nivel: 2, titulo: 'Repartir entre tres',
      enunciado: ['Se reparten S/ 90 entre tres hermanos. El segundo recibe el doble que el primero, y el tercero, S/ 10 más que el segundo. ¿Cuánto recibe el primero?'],
      datos: ['x: lo que recibe el primero, en soles', DD.igual, DD.divide],
      solucion: [{ texto: 'El segundo recibe 2x y el tercero, 2x + 10.', ecuacion: ['x + 2x + 2x + 10 = 90'] }, { texto: 'Se junta y se despeja.', ecuacion: ['5x = 80  ⇒  x = ', X('16')] }],
      respuesta: [X('S/ 16')] },
    { nivel: 3, titulo: 'Socios por entrenador',
      enunciado: ['En un club hay 5 socios por cada entrenador. Si S es el número de socios y E el de entrenadores, ¿qué ecuación es correcta?'],
      alternativas: ['S = 5E', '5S = E', 'S + 5 = E', '5S = 5E', 'E = S + 5'],
      datos: ['S: número de socios', 'E: número de entrenadores'],
      solucion: [
        { texto: 'Con 2 entrenadores hay 10 socios: los socios son 5 veces los entrenadores, 10 = 5 · 2.', ecuacion: ['S = 5E'] },
        { texto: ['La ', letra('B'), ' sigue el orden de las palabras: con 2 entrenadores daría S = 2/5. La ', letra('C'), ' y la ', letra('E'), ' suman en vez de multiplicar.'] },
        { texto: ['La ', letra('D'), ' dice que hay tantos socios como entrenadores.'] },
      ],
      respuesta: [letra('A'), ', S = 5E'] },
    { nivel: 3, titulo: 'Chompas con costo fijo',
      enunciado: ['Un taller vende chompas a S/ 45 cada una. Hacer cada una le cuesta S/ 25, y además paga S/ 600 fijos al mes. ¿Cuántas chompas debe vender en un mes para ganar S/ 400?'],
      alternativas: ['20', '40', '−10', '50', '1000'],
      datos: ['Ganancia = ingreso − costo', 'Ingreso: precio por cantidad vendida; costo: el fijo más lo que cuesta cada una'],
      solucion: [
        { texto: 'Cada chompa deja 45 − 25 = 20 soles. Con x chompas:', ecuacion: ['20x − 600 = 400  ⇒  20x = 1000  ⇒  x = ', X('50')] },
        { texto: ['La ', letra('A'), ' olvida el costo fijo: 400/20 = 20. La ', letra('B'), ' divide entre el costo, 25: 1000/25 = 40.'] },
        { texto: ['La ', letra('C'), ' resta el costo fijo al despejar: (400 − 600)/20. La ', letra('E'), ' no divide entre 20.'] },
      ],
      respuesta: [letra('D'), ', ', X('50 chompas')] },
    { nivel: 3, titulo: 'Hace seis años',
      enunciado: ['Hace 6 años, la edad de Carla era el triple de la de su hermano. Hoy Carla tiene 8 años más que él. ¿Cuántos años tiene hoy el hermano?'],
      alternativas: ['13', '10', '4', '18', '1'],
      datos: ['x: la edad del hermano hoy', 'Hace 6 años, cada edad era 6 menos', DD.distrib],
      solucion: [
        { texto: 'Hoy: hermano x y Carla x + 8. Hace 6 años: x − 6 y x + 2.', ecuacion: ['x + 2 = 3(x − 6)  ⇒  x + 2 = 3x − 18  ⇒  x = ', X('10')] },
        { texto: ['La ', letra('A'), ' resta los 6 años solo al hermano: x + 8 = 3(x − 6). La ', letra('C'), ' da la edad del hermano hace 6 años.'] },
        { texto: ['La ', letra('D'), ' da la edad de Carla hoy. La ', letra('E'), ' no le resta los 6 años al hermano: x + 2 = 3x.'] },
      ],
      respuesta: [letra('B'), ', ', X('10 años')] },
    { nivel: 3, titulo: 'La vereda del jardín',
      enunciado: ['Una vereda de 1 m de ancho rodea por fuera un jardín rectangular de 12 m de largo, y ocupa 50 m². ¿Cuánto mide el ancho del jardín?'],
      alternativas: ['13 m', '9 m', '22 m', '25 m', '11 m'],
      datos: ['x: el ancho del jardín, en m', 'Área de un rectángulo: largo · ancho', 'Área de la vereda: el rectángulo de afuera menos el jardín'],
      // El jardín solo y el jardín con su vereda, lado a lado (lector en frío, 1 dic: solo se veía el rectángulo de afuera).
      figura: TA({ objeto: 'marco', rects: [{ w: 12, h: 10, rotW: '12', rotH: 'x', dentro: 'jardín', color: null }, { w: 14, h: 12, rotW: '14', rotH: 'x + 2', dentro: 'jardín y vereda', color: null }], tope: [14, 12], arriba: 'la vereda de 1 m suma 2 m a cada medida', nota: 'El dibujo no está a escala' }),
      solucion: [
        { texto: 'Afuera mide 12 + 2 = 14 por x + 2. La vereda es lo de afuera menos el jardín.', ecuacion: ['14(x + 2) − 12x = 50'] },
        { texto: 'Se quita el paréntesis y se juntan las x.', ecuacion: ['14x + 28 − 12x = 50  ⇒  2x + 28 = 50  ⇒  2x = 22  ⇒  x = ', X('11')] },
        { texto: ['La ', letra('A'), ' olvida las cuatro esquinas: 24 + 2x = 50. La ', letra('B'), ' las cuenta dos veces: 24 + 2x + 8 = 50. La ', letra('C'), ' no divide 22 entre 2, y la ', letra('D'), ' olvida los tramos largos: 2x = 50.'] },
      ],
      respuesta: [letra('E'), ', ', X('11 m')] },
    { nivel: 3, titulo: 'Cuadernos de dos precios',
      enunciado: ['Con S/ 84 se compraron 18 cuadernos, unos de S/ 4 y otros de S/ 6. ¿Cuántos cuadernos de S/ 6 se compraron?'],
      alternativas: ['12', '14', '6', '21', '3'],
      datos: ['x: los cuadernos de S/ 6; los demás son 18 − x', DD.distrib],
      solucion: [
        { texto: 'Los de S/ 6 cuestan 6x; los otros, 4(18 − x).', ecuacion: ['6x + 72 − 4x = 84  ⇒  2x = 12  ⇒  x = ', X('6')] },
        { texto: ['La ', letra('A'), ' da los de S/ 4. La ', letra('B'), ' divide 84 entre 6 y la ', letra('D'), ', 84 entre 4: como si todos costaran lo mismo.'] },
        { texto: ['La ', letra('E'), ' divide 12 entre 4 en vez de entre 2.'] },
      ],
      respuesta: [letra('C'), ', ', X('6 cuadernos')] },
  ];

  // «En el mundo» de la idea 2. Verificado en la web el 1 dic: Clement, Lochhead y Monk, «Translation difficulties in
  // learning mathematics», American Mathematical Monthly 88 (1981), 286–290: el problema de los estudiantes y los
  // profesores; el 37 % de los universitarios respondió mal y el error principal fue 6S = P (resúmenes en Kim y otros,
  // POETIC, Purdue; Jankvist y Niss 2021). La pregunta usa 18 profesores (número propio).
  // Auditoría (1 dic): el 37 % no se pudo comprobar en una fuente accesible (solo resúmenes; Clement 1982, JRME 13, confirma
  // el error al revés en universitarios, sin el porcentaje en lo consultado). El texto dice «Muchos», sin cifra.
  const MUNDO_2 = {
    hecho: 'Universitarios escriben al revés seis estudiantes por profesor',
    parrafos: [
      'En un estudio publicado en 1981, tres investigadores de Estados Unidos pidieron a estudiantes universitarios una ecuación para esta frase: en una universidad hay seis veces más estudiantes que profesores. Debían llamar S al número de estudiantes y P al número de profesores.',
      ['Muchos respondieron mal, y casi siempre con la misma ecuación, escrita en el orden de las palabras:',
        { linea: ['6S = P   en vez de   S = 6P'] },
        'Leían la S como la palabra «estudiante» y no como «cuántos estudiantes hay». Con 12 profesores, 6S = P daría menos estudiantes que profesores.'],
    ],
    pregunta: {
      texto: 'Con 18 profesores, ¿cuántos estudiantes da la ecuación al revés, 6S = P?',
      opciones: [
        { id: 'c', texto: '3', correcta: true },
        { id: 'bien', texto: '108', error: 'TAL-PIDE', siFuera: 'Bien que 108 es lo que hay de verdad, con S = 6P. Pero la pregunta pide lo que da la ecuación al revés: 6S = 18.' },
        { id: 'suma', texto: '24', error: 'AL3', siFuera: 'Bien usar los 18 profesores. Pero 6S = 18 multiplica: S es 18 entre 6, no 18 más 6.' },
      ],
      porque: 'Con 6S = 18 salen tres estudiantes para dieciocho profesores. Probar con un número así delata la ecuación al revés.',
    },
    fuente: 'Clement, Lochhead y Monk, American Mathematical Monthly 88 (1981); J. Clement, Journal for Research in Mathematics Education 13 (1982).',
    voz: 'Esto pasa de verdad, también en la universidad.',
  };

  const planteo = {
    id: 'planteo',
    titulo: 'Plantear una ecuación',
    pregunta: '¿Cómo se convierte una frase en una ecuación?',
    temas: ['Planteo de ecuaciones'],
    pieza: 'alg-taller',
    aprendizaje: 'La letra es un número (cuántos alumnos, no «alumno»); cada frase se vuelve una igualdad y la respuesta se comprueba en el enunciado.',
    actividad: 'Sentar alumnos en un aula de cómputo y contar alumnos y mesas.',
    // Lee: qué es plantear y que la letra cuenta; no dice cómo se escribe «por cada» con letras (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El aula de cómputo', texto: 'En el aula de cómputo del colegio, los alumnos se sientan alrededor de las mesas. Si cada mesa tiene los mismos alumnos, contar las mesas ya dice cuántos alumnos hay.',
          pieza: 'alg-taller', dibujo: aula(3, 2, null) },
        { titulo: 'La letra es un número', texto: 'Plantear es traducir una frase a una ecuación. Si A es el número de alumnos, A no quiere decir «alumno»: dice cuántos hay, como 15. Escribe siempre qué número es cada letra.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las mesas y los alumnos por mesa. Compara los dos números de la lectura: cuál es más grande y cuántas veces cabe uno en el otro.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      pieza: 'alg-taller',
      consigna: 'En el aula de cómputo hay una computadora por mesa, con los mismos alumnos cada una. A cuenta los alumnos y C, las computadoras.',
      mision: { texto: 'Sienta a 15 alumnos, 3 por computadora.', logrado: v => v.p === 3 && v.M === 5, bien: 'Listo: 5 computadoras con 3 alumnos cada una, 15 en total.' },
      voz: 'Cuenta las cabezas y las mesas.',
      leyenda: [{ s: AL('A'), t: 'el número de alumnos' }, { s: ME('C'), t: 'el número de computadoras (una en cada mesa)' }],
      controles: [
        { id: 'M', etiqueta: 'Computadoras (C)', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0 },
        { id: 'p', etiqueta: 'Alumnos por computadora', min: 2, max: 5, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => aula(v.M, v.p, [['A = ', 'o', 700], [`${v.p * v.M} alumnos`, 'o', 700], ['  y  ', null, 400], ['C = ', 'i', 700], [`${v.M} ${v.M === 1 ? 'computadora' : 'computadoras'}`, 'i', 700]]),
      lectura: v => [AL('A'), ` = ${v.p * v.M} alumnos: ${v.p} por cada una de ${v.M === 1 ? 'la' : 'las'} `, ME('C'), ` = ${v.M} ${v.M === 1 ? 'computadora' : 'computadoras'}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un taller hay 4 alumnos por cada computadora. Si A es el número de alumnos y C el de computadoras, ¿qué ecuación es correcta?',
      datos: ['A: número de alumnos', 'C: número de computadoras'],
      voz: 'Prueba con un número de computadoras.',
      opciones: [
        { id: 'c', texto: 'A = 4C', correcta: true },
        { id: 'inversion', texto: '4A = C', error: 'AL1', siFuera: 'Bien que el 4 va pegado a una letra. Pero 4A = C sigue el orden de las palabras: con 8 alumnos daría 32 computadoras.' },
        { id: 'suma', texto: 'A + 4 = C', error: 'AL3', siFuera: 'Bien relacionar alumnos y computadoras. Pero eso diría que hay 4 computadoras más que alumnos.' },
        { id: 'iguales', texto: '4A = 4C', error: 'AL2', siFuera: 'Bien usar el 4. Pero 4A = 4C dice que hay tantos alumnos como computadoras.' },
      ],
      // Una sola computadora con sus 4 alumnos, sin letras ni tabla: la tabla con A = 8 y C = 2 dejaba probar las dos
      // ecuaciones antes de pensar (lector en frío, 1 dic).
      pieza: 'alg-taller',
      dibujo: aula(1, 4, null),
      revelar: aula(3, 4, [['A = ', 'o', 700], ['12 alumnos', 'o', 700], ['  y  ', null, 400], ['C = ', 'i', 700], ['3 computadoras', 'i', 700]]),
      coincide: 'Coincide: A cuenta alumnos, y hay 4 veces más alumnos que computadoras.',
      noCoincide: 'Revisemos: con 3 computadoras hay 12 alumnos. Solo A = 4C da 12 = 4 · 3.',
    },
    mira: {
      haz: ['Pasa 12 años para los dos', 'Escribe la ecuación', 'Resuélvela como la balanza', 'Comprueba con las edades'],
      pieza: 'alg-tabla',
      datos: {
        columnas: ['hoy', 'en 12 años', 'si x = 12'], rotulosFila: ['Hijo', 'Madre'],
        filas: [[{ t: 'x', color: 'f', desde: 1, fuerte: true }, { t: 'x + 12', desde: 2 }, { t: '12 y 24', desde: 4 }], [{ t: '3x', desde: 1 }, { t: '3x + 12', desde: 2 }, { t: '36 y 48', desde: 4, fuerte: true }]],
        alt: 'Tabla de edades: hijo x y madre 3x hoy; en 12 años, x + 12 y 3x + 12; con x = 12, 24 y 48',
      },
      voz: 'Primero digo qué número es x. Después escribo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Una madre tiene el triple de la edad de su hijo. Se dice qué número es x: los años del hijo hoy.', ecuacion: ['hijo: ', x, SEP, 'madre: 3', x] },
        { estado: { corte: 2 }, texto: 'Dentro de 12 años, cada uno tendrá 12 años más.', ecuacion: ['hijo: ', x, ' + 12', SEP, 'madre: 3', x, ' + 12'] },
        { estado: { corte: 2 }, texto: 'Entonces la madre tendrá el doble de la edad del hijo: esa frase es la ecuación.', ecuacion: ['3', x, ' + 12 = 2(', x, ' + 12)'] },
        { estado: { corte: 3 }, texto: 'Se resuelve como en la balanza.', ecuacion: ['3x + 12 = 2x + 24  ⇒  ', X('x = 12')] },
        { estado: { corte: 4 }, texto: 'Se comprueba en el enunciado: hoy 12 y 36; en 12 años, 24 y 48.', ecuacion: ['48 = 2 · 24'] },
      ],
    },
    regla: {
      texto: 'Primero se dice qué número representa cada letra. Después, cada frase del enunciado se vuelve una igualdad entre números, y la respuesta se comprueba en el enunciado, no solo en la ecuación.',
      ecuacion: ['en 12 años, madre = 2 · hijo  ⇒  ', { llave: ['3', x, ' + 12'], nota: 'la madre en 12 años', color: 'c-f' }, ' = 2(', { llave: [x, ' + 12'], nota: 'el hijo en 12 años', color: 'c-f' }, ')'],
      condicion: 'cada letra dice cuántos hay. «El doble» y «4 por cada» dicen que una cantidad es 2 o 4 veces la otra: el número multiplica a la más chica. Si contar personas o años da un número negativo o con decimales, el planteo está mal.',
      voz: 'Prueba la ecuación con números de verdad.',
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'alg-tabla', generar: s => resuelve2(s) },
    ahoraTu: {
      voz: 'Escribe qué número es la letra antes de igualar.',
      generar(s) { const r = azar(s + 29); return conCuatro(TIPOS2[s % 4], r); },
    },
  };

  // ---------- Idea 3: producto igual a cero (dividir entre x pierde una raíz) ----------
  // Objeto: el tablero del carpintero en Lee; en el juego, la recta donde se prueban candidatos. Cambia: el candidato y k.
  // · Permanece: la ecuación x² = kx. · Progresa: qué candidatos llenan el punto. · Se reserva: x² = 3x (la predicción).
  // · Debe verse: x = 0 cumple siempre, y dividir entre x lo pierde.
  // Errores: AL15 divide entre x y pierde x = 0 (documentado: 29 de 42 ingresantes, Aguerrea y otros 2022, ficha BA14) ·
  // AL14 iguala cada factor al número del otro lado (parcial) · TAL-RAMA se queda con una sola rama · TAL-OPUESTO toma
  // también el opuesto · TAL-FACTOR-SIGNO usa los números de los factores como raíces (hipótesis; la investigación de
  // ChatGPT lo atribuye a Reid O'Connor y Norton 2022, sin verificar) · TAL-PIDE responde otra cosa.
  const rectaSol = (elementos, extra = {}) => Object.assign({ min: -4, max: 6, paso: 1, decimales: 0, variable: 'x', color: 'f', filas: 2, elementos }, extra);
  const puntosSol = sol => sol.map(v => ({ tipo: 'punto', x: v, color: 'f', rotulo: f(v) }));
  const rectaDe = sol => ({ pieza: 'recta', datos: rectaSol(puntosSol(sol), { min: Math.min(-4, ...sol) - 1, max: Math.max(6, ...sol) + 1 }), estado: {} });
  const conj = l => conjunto(l);
  function casoKx(r) {
    const kk = r.uno([-5, -4, -3, -2, 2, 4, 5, 6, 7]);
    return {
      pregunta: [`Resuelve x² = ${f(kk)}x en los reales.`],
      datos: [DD.igual, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: conj([0, kk]), correcta: true },
        { id: 'divide', texto: conj([kk]), error: 'AL15', siFuera: `Bien que x = ${f(kk)} cumple. Pero dividir entre x pierde x = 0, que también cumple: 0 = 0.` },
        { id: 'rama', texto: conj([0]), error: 'TAL-RAMA', siFuera: `Bien que x = 0 cumple. Pero x = ${f(kk)} también: ${f(kk * kk)} = ${f(kk * kk)}.` },
        { id: 'opuestos', texto: conj([-kk, kk]), error: 'TAL-OPUESTO', siFuera: `Bien que x = ${f(kk)} cumple. Pero con x = ${f(-kk)} los lados dan ${f(kk * kk)} y ${f(-kk * kk)}.` },
      ]),
      solucion: { texto: `Se pasa ${f(kk)}x al otro lado y se saca x de factor común.`, ecuacion: [`x(x ${kk < 0 ? '+' : '−'} ${Math.abs(kk)}) = 0  ⇒  `, X(conj([0, kk]))], dibujo: rectaDe([0, kk]) },
      _v: { tipo: 'kx', sol: [0, kk] },
    };
  }
  function casoTrinomio(r) {
    const r1 = r.noCero(-6, 6), r2 = r.noCero(-6, 6);
    if (r1 === r2 || r1 === -r2) return null;
    const cs = [1, -(r1 + r2), r1 * r2];
    const fac = v => (v < 0 ? `(x + ${-v})` : `(x − ${v})`);
    return {
      pregunta: [`Resuelve ${poli(cs)} = 0.`],
      datos: [DD.trinomio, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: conj([r1, r2]), correcta: true },
        { id: 'signo', texto: conj([-r1, -r2]), error: 'TAL-FACTOR-SIGNO', siFuera: `Bien factorizar: ${fac(r1)}${fac(r2)}. Pero cada factor vale 0 con el número de signo contrario: ${fac(r1).slice(1, -1)} = 0 da x = ${f(r1)}.` },
        { id: 'una', texto: conj([Math.max(r1, r2)]), error: 'TAL-RAMA', siFuera: `Bien que x = ${f(Math.max(r1, r2))} cumple. Pero el otro factor también vale 0, con x = ${f(Math.min(r1, r2))}.` },
        { id: 'coef', texto: conj([cs[1], cs[2]]), error: 'TAL-PIDE', siFuera: `Bien mirar los números de la ecuación. Pero ${f(cs[1])} y ${f(cs[2])} son la suma y el producto que se buscan, no las raíces.` },
      ]),
      solucion: { texto: `${f(r1)} y ${f(r2)} suman ${f(r1 + r2)} y multiplican ${f(r1 * r2)}.`, ecuacion: [`${fac(r1)}${fac(r2)} = 0  ⇒  `, X(conj([r1, r2]))], dibujo: rectaDe([r1, r2]) },
      _v: { tipo: 'trinomio', sol: [r1, r2], cs },
    };
  }
  // Nivel examen (AL14): un producto igual a un número que no es 0.
  function casoProductoNumero(r) {
    const p = r.ent(-2, 4), q = p + r.ent(1, 4), d = r.ent(1, 3), c = d * (q - p + d);
    const r1 = p - d, r2 = q + d;
    const fac = v => (v === 0 ? 'x' : v < 0 ? `(x + ${-v})` : `(x − ${v})`);
    return {
      pregunta: [`Resuelve ${q === 0 ? `x${fac(p)}` : `${fac(p)}${fac(q)}`} = ${c}.`],
      datos: [DD.igual, DD.trinomio, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: conj([r1, r2]), correcta: true },
        { id: 'al14', texto: conj([p + c, q + c]), error: 'AL14', siFuera: `Bien querer separar los factores. Pero eso solo vale cuando el producto es 0; aquí es ${c}: primero se pasa el ${c} al otro lado.` },
        { id: 'cero', texto: conj([p, q]), error: 'TAL-RAMA', siFuera: `Bien que ${f(p)} y ${f(q)} anulan los factores. Pero ahí el producto vale 0, no ${c}.` },
        { id: 'signo', texto: conj([-r1, -r2]), error: 'TAL-FACTOR-SIGNO', siFuera: `Bien pasar el ${c} y factorizar. Pero cada factor vale 0 con el número de signo contrario al que tiene escrito.` },
      ]),
      solucion: { texto: `Se multiplica, se pasa ${c} al otro lado y se factoriza.`, ecuacion: [`${poli([1, -(p + q), p * q - c])} = 0  ⇒  `, X(conj([r1, r2]))], dibujo: rectaDe([r1, r2]) },
      _v: { tipo: 'productoNumero', sol: [r1, r2], p, q, c },
    };
  }
  function casoFactorRepetido(r) {
    const p = r.ent(1, 4), q = r.ent(1, 3);
    return {
      pregunta: [`Resuelve (x − ${p})² = ${q === 1 ? '' : q}(x − ${p}) en los reales.`],
      datos: [DD.igual, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: conj([p, p + q]), correcta: true },
        { id: 'divide', texto: conj([p + q]), error: 'AL15', siFuera: `Bien que x = ${p + q} cumple. Pero dividir entre x − ${p} pierde x = ${p}, donde los dos lados valen 0.` },
        { id: 'rama', texto: conj([p]), error: 'TAL-RAMA', siFuera: `Bien que x = ${p} cumple. Pero x = ${p + q} también: ${q * q} = ${q * q}.` },
        { id: 'cero', texto: conj([0, p + q]), error: 'TAL-RAMA', siFuera: `Bien que x = ${p + q} cumple. Pero x = 0 no: da ${p * p} y ${f(-q * p)}.` },
      ]),
      solucion: { texto: `Se pasa todo a un lado y se saca (x − ${p}) de factor común.`, ecuacion: [`(x − ${p})(x − ${p + q}) = 0  ⇒  `, X(conj([p, p + q]))], dibujo: rectaDe([p, p + q]) },
      _v: { tipo: 'repetido', sol: [p, p + q], p, q },
    };
  }
  const TIPOS3 = [casoKx, casoTrinomio, casoProductoNumero, casoFactorRepetido];
  function resuelve3(s) {
    const r = azar(s + 900), tipo = s % 4, c = conCuatro(TIPOS3[tipo], r), v = c._v;
    const datosTxt = {
      kx: 'Hay x en los dos lados: x² a la izquierda y un múltiplo de x a la derecha.',
      trinomio: 'Es un trinomio igualado a 0: hay que encontrar dos números que sumen y multipliquen lo que piden sus coeficientes.',
      productoNumero: `Es un producto de dos factores, pero igualado a ${v.c}, no a 0.`,
      repetido: `El factor x − ${v.p} está en los dos lados.`,
    }[v.tipo];
    const reglaTxt = v.tipo === 'productoNumero'
      ? 'Un producto igual a 0 se separa en sus factores, pero igual a otro número no. Primero dejo un 0 a un lado.'
      : 'Paso todo a un lado sin dividir entre lo que puede valer 0. Factorizo: un producto es 0 si alguno de sus factores es 0.';
    return {
      enunciado: c.pregunta, datos: c.datos, dibujo: { pieza: 'recta', datos: rectaSol([]), estado: {} },
      pasos: [
        { tipo: 'pide', texto: 'Piden todas las soluciones reales, sin perder ninguna.' },
        { tipo: 'datos', texto: datosTxt },
        { tipo: 'regla', texto: reglaTxt },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion, dibujo: c.solucion.dibujo },
        { tipo: 'sentido', texto: `Pruebo cada una en la ecuación de partida: ${v.sol.map(z => `con x = ${f(z)} los dos lados dan lo mismo`).join(', y ')}.` },
      ],
      respuesta: [X(conj(v.sol))],
      _v: v,
    };
  }

  // Ejemplos de la idea 3. Cuentas rehechas aparte (cuentas-ejemplos.py). Letras de nivel 3: E, C, A, D, B.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Factor común',
      enunciado: ['Resuelve x² − 5x = 0.'], datos: [DD.productoCero],
      solucion: [{ texto: 'Se saca x de factor común y cada factor se iguala a 0.', ecuacion: ['x(x − 5) = 0  ⇒  x = 0  o  x = 5'] }],
      respuesta: [X('{0; 5}')] },
    { nivel: 1, titulo: 'Ya factorizado',
      enunciado: ['Resuelve (x − 4)(x + 2) = 0.'], datos: [DD.productoCero],
      solucion: [{ texto: 'Cada factor se iguala a 0.', ecuacion: ['x − 4 = 0  o  x + 2 = 0  ⇒  x = 4  o  x = −2'] }],
      respuesta: [X('{−2; 4}')] },
    { nivel: 1, titulo: 'Una diferencia de cuadrados',
      enunciado: ['Resuelve x² − 9 = 0.'], datos: ['m² − n² = (m + n)(m − n)', DD.productoCero],
      solucion: [{ texto: 'x² − 9 = (x + 3)(x − 3), y cada factor se iguala a 0.', ecuacion: ['x = −3  o  x = 3'] }],
      respuesta: [X('{−3; 3}')] },
    { nivel: 1, titulo: '¿Es raíz?',
      enunciado: ['¿Es x = −1 raíz de x² + 4x + 3 = 0?'], datos: ['Un número es raíz si, puesto en lugar de x, el lado izquierdo da 0'],
      solucion: [{ texto: 'Se reemplaza x por −1.', ecuacion: ['(−1)² + 4 · (−1) + 3 = 1 − 4 + 3 = 0'] }],
      respuesta: ['Sí: da 0.'] },
    { nivel: 1, titulo: 'El mismo factor dos veces',
      enunciado: ['Resuelve (x − 6)² = 0.'], datos: [DD.productoCero],
      solucion: [{ texto: '(x − 6)² es (x − 6)(x − 6): los dos factores valen 0 con el mismo número.', ecuacion: ['x − 6 = 0  ⇒  x = 6'] }],
      respuesta: [X('{6}')] },
    { nivel: 2, titulo: 'Un trinomio',
      enunciado: ['Resuelve x² − 7x + 12 = 0.'], datos: [DD.trinomio, DD.productoCero],
      solucion: [{ texto: 'Se buscan dos números que sumen −7 y multipliquen 12: −3 y −4.', ecuacion: ['(x − 3)(x − 4) = 0'] }, { texto: 'Cada factor se iguala a 0.', ecuacion: ['x = 3  o  x = 4'] }],
      respuesta: [X('{3; 4}')] },
    { nivel: 2, titulo: 'Sin dividir entre x',
      enunciado: ['Resuelve 3x² = 12x.'], datos: [DD.igual, DD.productoCero],
      solucion: [{ texto: 'Se pasa 12x al otro lado y se saca 3x de factor común.', ecuacion: ['3x² − 12x = 0  ⇒  3x(x − 4) = 0'] }, { texto: 'Cada factor se iguala a 0.', ecuacion: ['3x = 0  o  x − 4 = 0  ⇒  x = 0  o  x = 4'] }],
      respuesta: [X('{0; 4}')] },
    { nivel: 2, titulo: 'Todo a un lado',
      enunciado: ['Resuelve x² + 2x = 15.'], datos: [DD.igual, DD.trinomio, DD.productoCero],
      solucion: [{ texto: 'Se resta 15 en los dos lados.', ecuacion: ['x² + 2x − 15 = 0'] }, { texto: '5 y −3 suman 2 y multiplican −15.', ecuacion: ['(x + 5)(x − 3) = 0'] }, { texto: 'Cada factor se iguala a 0.', ecuacion: ['x = −5  o  x = 3'] }],
      respuesta: [X('{−5; 3}')] },
    { nivel: 2, titulo: 'El tablero del carpintero',
      enunciado: ['Un tablero mide 2 dm más de largo que de ancho, y su área es 24 dm². ¿Cuánto mide el ancho?'],
      datos: ['x: el ancho, en dm', 'Área de un rectángulo: largo · ancho', DD.trinomio, DD.productoCero],
      figura: TA({ objeto: 'marco', rects: [{ w: 5, h: 3, rotW: 'x + 2', rotH: 'x', dentro: '24 dm²', color: null }], nota: 'El dibujo no está a escala' }),
      solucion: [{ texto: 'x(x + 2) = 24 da x² + 2x − 24 = 0; 6 y −4 suman 2 y multiplican −24.', ecuacion: ['(x + 6)(x − 4) = 0  ⇒  x = −6  o  x = 4'] }, { texto: 'Un ancho no puede ser negativo: queda 4.' }],
      respuesta: [X('4 dm')] },
    { nivel: 2, titulo: 'Un factor a los dos lados',
      enunciado: ['Resuelve (x − 2)² = 3(x − 2).'], datos: [DD.igual, DD.productoCero],
      solucion: [{ texto: 'Se pasa todo a la izquierda y se saca (x − 2) de factor común, sin dividir.', ecuacion: ['(x − 2)(x − 2 − 3) = 0  ⇒  (x − 2)(x − 5) = 0'] }, { texto: 'Cada factor se iguala a 0.', ecuacion: ['x = 2  o  x = 5'] }],
      respuesta: [X('{2; 5}')] },
    { nivel: 3, titulo: 'Un producto que vale 8',
      enunciado: ['Resuelve (x − 3)(x − 5) = 8.'],
      alternativas: ['{11; 13}', '{3; 5}', '{−7; −1}', '{1; 8}', '{1; 7}'],
      datos: [DD.igual, DD.trinomio, DD.productoCero],
      solucion: [
        { texto: 'Se multiplica y se pasa el 8 al otro lado: −1 y −7 suman −8 y multiplican 7.', ecuacion: ['x² − 8x + 7 = 0  ⇒  (x − 1)(x − 7) = 0'] },
        { texto: ['La ', letra('A'), ' iguala cada factor a 8, y eso solo vale con 0. La ', letra('B'), ' resuelve como si el producto fuera 0.'] },
        { texto: ['La ', letra('C'), ' cambia los signos. La ', letra('D'), ' mezcla una raíz con el 8.'] },
      ],
      respuesta: [letra('E'), ', ', X('{1; 7}')] },
    { nivel: 3, titulo: 'Cuántas soluciones',
      enunciado: ['¿Cuántas soluciones reales tiene 3x² = 7x?'],
      alternativas: ['1', '0', '2', '3', '7/3'],
      datos: [DD.igual, DD.productoCero],
      solucion: [
        { texto: 'Se pasa 7x al otro lado y se saca x de factor común.', ecuacion: ['x(3x − 7) = 0  ⇒  x = 0  o  x = 7/3'] },
        { texto: ['Son 2. La ', letra('A'), ' divide entre x y pierde x = 0. La ', letra('B'), ' cree que no tiene.'] },
        { texto: ['La ', letra('D'), ' cuenta un factor de más. La ', letra('E'), ' da una solución en vez de cuántas son.'] },
      ],
      respuesta: [letra('C'), ', 2'] },
    { nivel: 3, titulo: 'La mayor raíz',
      enunciado: ['¿Cuál es la mayor raíz de x² + x − 20 = 0?'],
      alternativas: ['4', '5', '−4', '20', '−5'],
      datos: [DD.trinomio, DD.productoCero],
      solucion: [
        { texto: '5 y −4 suman 1 y multiplican −20.', ecuacion: ['(x + 5)(x − 4) = 0  ⇒  x = −5  o  x = 4'] },
        { texto: ['La ', letra('B'), ' toma el número del factor x + 5 como raíz. La ', letra('C'), ' cambia el signo.'] },
        { texto: ['La ', letra('D'), ' copia el número sin x. La ', letra('E'), ' es la menor.'] },
      ],
      respuesta: [letra('A'), ', ', X('4')] },
    { nivel: 3, titulo: 'El jardín que crece',
      enunciado: ['Un jardín es cuadrado. Si cada uno de sus lados se alarga 3 m, sigue cuadrado y su área pasa a ser 4 veces la de antes. ¿Cuánto mide el lado al principio?'],
      alternativas: ['−1 m', '1 m', '9 m', '3 m', '6 m'],
      datos: ['x: el lado, en m', DD.cuadSuma, DD.trinomio, DD.productoCero],
      solucion: [
        { texto: 'El área nueva es 4 veces la de antes. Se desarrolla el cuadrado y se pasa todo a un lado.', ecuacion: ['(x + 3)² = 4x²  ⇒  3x² − 6x − 9 = 0'] },
        { texto: 'Se divide entre 3 y se factoriza.', ecuacion: ['x² − 2x − 3 = 0  ⇒  (x − 3)(x + 1) = 0'] },
        { texto: ['Un lado no puede ser negativo: queda 3. La ', letra('A'), ' acepta la raíz negativa. La ', letra('B'), ' cambia el signo.'] },
        { texto: ['La ', letra('C'), ' da el área de antes. La ', letra('E'), ' da el lado nuevo.'] },
      ],
      respuesta: [letra('D'), ', ', X('3 m')] },
    { nivel: 3, titulo: 'Un k con raíz 6',
      enunciado: ['¿Para qué valor de k la ecuación x² − kx = 0 tiene a 6 como raíz?'],
      alternativas: ['k = 0', 'k = 6', 'k = 36', 'k = −6', 'k = 1/6'],
      datos: ['Un número es raíz si, puesto en lugar de x, el lado izquierdo da 0', DD.igual, DD.divide],
      solucion: [
        { texto: 'Se reemplaza x por 6.', ecuacion: ['36 − 6k = 0  ⇒  k = 6'] },
        { texto: ['La ', letra('A'), ' piensa en la otra raíz, x = 0, que vale con cualquier k. La ', letra('C'), ' iguala k a 6².'] },
        { texto: ['La ', letra('D'), ' cambia el signo. La ', letra('E'), ' divide al revés.'] },
      ],
      respuesta: [letra('B'), ', k = 6'] },
  ];

  // «En el mundo» de la idea 3. Verificado en la web el 1 dic: Boole, An Investigation of the Laws of Thought (1854),
  // cap. III: la «ley fundamental» xx = x, que pasa a x(1 − x) = 0 y que Boole lee como el principio de contradicción;
  // como número, solo la cumplen 0 y 1 (Stanford Encyclopedia of Philosophy, «George Boole»; Dawson, Mind, Body, World,
  // §2.3, LibreTexts). La pregunta, x² = −x, es propia.
  const MUNDO_3 = {
    hecho: 'Boole fundó la lógica binaria con x² = x',
    parrafos: [
      ['En 1854, el matemático inglés George Boole escribió las leyes del razonamiento como ecuaciones. Una letra era una clase de cosas, y tomar dos veces la misma clase no cambia nada. Por eso escribió esta ley fundamental, con la letra x para una clase:',
        { linea: ['x · x = x,   es decir,   x² = x'] }],
      ['Pasó todo a un lado y sacó x de factor común, sin dividir entre x:',
        { linea: ['x − x² = 0   ⇒   x(1 − x) = 0'] },
        'Si x es un número, solo el 0 y el 1 cumplen esa ecuación. Por eso su álgebra trabaja con dos valores, falso y verdadero, que hoy usa cada circuito de una computadora.'],
    ],
    pregunta: {
      texto: '¿Qué números cumplen x² = −x?',
      opciones: [
        { id: 'c', texto: '0 y −1', correcta: true },
        { id: 'divide', texto: 'Solo −1', error: 'AL15', siFuera: 'Bien que −1 cumple: (−1)² = 1 y −(−1) = 1. Pero dividir entre x pierde el 0, que también cumple.' },
        { id: 'boole', texto: '0 y 1', error: 'TAL-PIDE', siFuera: 'Bien que 0 cumple. Pero con x = 1 los lados dan 1 y −1: esos son los de x² = x.' },
      ],
      porque: 'x² + x = 0 se factoriza como x(x + 1) = 0: vale 0 si x = 0 o si x + 1 = 0, es decir, x = −1.',
    },
    fuente: 'G. Boole, The Laws of Thought (1854), cap. III; Stanford Encyclopedia of Philosophy, «George Boole».',
    voz: 'Esto pasa de verdad: una ecuación cuadrática está en cada computadora.',
  };

  const dividirX = {
    id: 'dividir-entre-x',
    titulo: 'Producto igual a cero',
    pregunta: '¿Por qué no conviene dividir entre x?',
    temas: ['Ecuación cuadrática y discriminante'],
    pieza: 'recta',
    aprendizaje: 'Una cuadrática se lleva a «= 0» y se factoriza: un producto vale 0 si un factor vale 0. Dividir entre x pierde x = 0.',
    actividad: 'Probar números en una ecuación con x² y ver cuáles la cumplen.',
    // Lee: el tablero como cuadrática, los candidatos y el conjunto; no dice qué valor pierde la división (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El tablero del carpintero', texto: 'Un carpintero quiere un tablero de 24 dm² que mida 2 dm más de largo que de ancho. Si x es el ancho, el área da esta ecuación, con la incógnita al cuadrado:', ecuacion: ['x(x + 2) = 24'],
          pieza: 'alg-taller', dibujo: TA({ objeto: 'marco', rects: [{ w: 5, h: 3, rotW: 'x + 2', rotH: 'x', dentro: '24 dm²', color: null }], nota: 'El dibujo no está a escala' }) },
        { titulo: 'Probar candidatos', texto: 'Un candidato es un número que se prueba en la ecuación. Si los dos lados dan lo mismo, es solución; si no, se descarta. Las soluciones se juntan en un conjunto, entre llaves.',
          ecuacion: ['{2; 5}'] },
        { titulo: 'Qué mirar al jugar', texto: ['Antes del tablero, una ecuación más simple con x al cuadrado, donde k es un número que tú eliges. Mueve el candidato por la recta y cuenta cuántos puntos llenos hay con cada k.'], ecuacion: [x, '² = k', x] },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'En x² = kx, elige k y prueba candidatos en la recta. El punto queda lleno si los dos lados dan lo mismo.',
      mision: { texto: 'Con k = 4, busca el candidato distinto de 0 que llena el punto.', logrado: v => v.k === 4 && v.x === 4, bien: 'Listo: con x = 4, los dos lados dan 16.' },
      voz: 'Prueba también x = 0 con cada k.',
      leyenda: [{ s: x, t: 'el candidato que se prueba' }, { s: 'k', t: 'el número que multiplica a x' }, { s: 'punto lleno', t: 'los dos lados dan lo mismo' }],
      controles: [
        { id: 'k', etiqueta: 'k', opciones: [{ valor: -2, texto: '−2' }, { valor: 4, texto: '4' }, { valor: 5, texto: '5' }] },
        { id: 'x', etiqueta: 'Candidato x', color: 'c-f', min: -3, max: 5, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => {
        const ok = v.x * v.x === v.k * v.x;
        return { datos: rectaSol([{ tipo: 'punto', x: v.x, color: ok ? 'f' : null, abierto: !ok, rotulo: `x² = ${f(v.x * v.x)}; kx = ${f(v.k * v.x)}` }], { alt: `Candidato x = ${f(v.x)}: x² = ${f(v.x * v.x)}, kx = ${f(v.k * v.x)}` }), estado: {} };
      },
      lectura: v => [x, `² = ${f(v.x * v.x)} y `, 'k', x, ` = ${f(v.k * v.x)}: ${v.x * v.x === v.k * v.x ? 'iguales' : 'distintos'}`],
      minimo: 4,
      arrastres: [{ id: 'candidato', etiqueta: 'candidato x', color: 'c-f',
        donde: v => { const g = RECTA().geometria(rectaSol([])); return { x: g.x(v.x), y: g.filaY(0) }; },
        mover: pt => ({ x: inversa(RECTA().geometria(rectaSol([])).x, -4, 6)(pt.x) }) }],
    },
    predice: {
      pregunta: ['¿Qué conjunto contiene todas las soluciones de ', x, '² = 3', x, '?'],
      datos: ['Un conjunto se escribe entre llaves: {2; 5}'],
      voz: 'Piensa en todos los números que probaste.',
      opciones: [
        { id: 'c', texto: '{0; 3}', correcta: true },
        { id: 'divide', texto: '{3}', error: 'AL15', siFuera: 'Bien que x = 3 cumple. Pero también x = 0 hace iguales ambos lados: 0 = 0.' },
        { id: 'cero', texto: '{0}', error: 'TAL-RAMA', siFuera: 'Bien que x = 0 cumple. Pero también x = 3 satisface la igualdad: 9 = 9.' },
        { id: 'opuestos', texto: '{−3; 3}', error: 'TAL-OPUESTO', siFuera: 'Bien que x = 3 cumple. Pero con x = −3 los lados dan 9 y −9.' },
      ],
      dibujo: { datos: rectaSol([]), estado: {} },
      revelar: { datos: rectaSol([{ tipo: 'punto', x: 0, color: 'f', rotulo: '0 y 0' }, { tipo: 'punto', x: 3, color: 'f', rotulo: '9 y 9' }, { tipo: 'punto', x: -3, color: null, abierto: true, rotulo: '9 y −9', fila: 1 }]), estado: {} },
      coincide: 'Coincide: 0 y 3 hacen iguales los dos lados, y la factorización muestra que no hay otros.',
      noCoincide: 'Revisemos: con x = 0 los dos lados dan 0, y con x = 3 dan 9. Son las dos.',
    },
    mira: {
      haz: ['Resta 3x en los dos lados', 'Saca x de factor común', 'Iguala cada factor a 0', 'Mira qué pasa si divides'],
      datos: rectaSol([
        { tipo: 'punto', x: 0, color: 'f', rotulo: 'x = 0', desde: 4 },
        { tipo: 'punto', x: 3, color: 'f', rotulo: 'x = 3', desde: 4 },
        // En la fila 2: en la 1 el punto tapaba el rótulo «x = 3» (lector en frío, 1 dic).
        { tipo: 'punto', x: 3, color: null, rotulo: 'dividiendo: solo 3', fila: 2, desde: 5 },
      ], { filas: 3 }),
      voz: 'Vamos a resolver x² = 3x sin dividir entre x.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Buscamos todos los valores que hacen iguales los dos lados.', ecuacion: [x, '² = 3', x] },
        { estado: { corte: 2 }, texto: 'Restamos 3x en los dos lados: no cambia ninguna solución.', ecuacion: [x, '² − 3', x, ' = 0'] },
        { estado: { corte: 3 }, texto: 'Sacamos x de factor común; al multiplicar, se vuelve a lo de antes.', ecuacion: [x, '(', x, ' − 3) = 0'] },
        { estado: { corte: 4 }, texto: 'Un producto es 0 si alguno de sus factores es 0.', ecuacion: [x, ' = 0   o   ', x, ' − 3 = 0'] },
        { estado: { corte: 5 }, texto: 'Dividir entre x solo vale si x no es 0: así se pierde el 0.', ecuacion: [x, ' ≠ 0  ⇒  ', x, ' = 3'] },
      ],
    },
    regla: {
      texto: 'Una ecuación cuadrática tiene la incógnita al cuadrado, y se escribe con un 0 a un lado, como en la primera línea. Para resolverla se pasa todo a un lado y se factoriza: un producto vale 0 si alguno de sus factores vale 0, y cada factor da una raíz.',
      ecuacion: [CO('a'), x, '² + ', CO('b'), x, ' + ', CO('c'), ' = 0', '   ·   ', x, '(', x, ' − 3) = 0', '   ·   ', { llave: [x, ' = 0'], nota: 'dividir entre x la pierde', color: 'c-f' }, '  o  ', x, ' = 3'],
      condicion: 'a ≠ 0. El otro lado tiene que ser 0: si el producto vale 8, no se iguala cada factor a 8. Si el término independiente c vale 0, una de las raíces es 0.',
      voz: 'Antes de dividir, pregunta si eso puede valer 0.',
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'recta', generar: s => resuelve3(s) },
    ahoraTu: {
      pieza: 'recta',
      voz: 'Deja un 0 a un lado antes de separar los factores.',
      generar(s) { const r = azar(s + 41); return conCuatro(TIPOS3[s % 4], r); },
    },
  };

  // ---------- Idea 4: completar el cuadrado (y la fórmula general) ----------
  // Objeto: la loseta cuadrada de lado x con dos tiras de madera y la esquina que falta (pieza alg-taller, 'cuadrado').
  // Cambia: b (el ancho de las tiras es b/2) y la pieza de la esquina. · Permanece: la loseta. · Progresa: qué pieza
  // cierra el cuadrado. · Se reserva: resolver x² + 6x = 16 (la predicción), con sus dos raíces. · Debe verse: la esquina
  // que cierra x² + bx es (b/2)².
  // Errores (hipótesis de diseño): TAL-UNA-RAIZ se queda con la raíz positiva de u² = d (la investigación de ChatGPT lo
  // atribuye a Tall, Lima y Healy 2014, sin verificar) · TAL-COMPENSA suma la esquina a un solo lado · TAL-SIGNO-H toma
  // x + h = d con el signo de h cambiado · TAL-SIN-RAIZ no saca la raíz · TAL-NO-ELEVA suma b/2 sin elevarlo · TAL-2A
  // divide entre 2 y no entre 2a · TAL-SIGNO-B usa b en vez de −b · TAL-DOMINIO acepta una medida negativa ·
  // TAL-MARCO-DOBLE da el marco de los dos lados juntos · TAL-PIDE responde otra cantidad.
  const cuad = (h, esquina, abajo, extra = {}) => TA(Object.assign({ objeto: 'cuadrado', h, tope: 5, esquina, abajo }, extra));
  const raizTxt = (n) => { // √n simplificado como texto: 20 → «2√5», 9 → «3»
    let k = 1, m = n;
    for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; }
    return m === 1 ? f(k) : `${k === 1 ? '' : k}√${m}`;
  };
  function casoCuadIgual(r) {
    const h = r.noCero(-5, 5), m = r.ent(2, 9), d = m * m;
    const hTxt = h > 0 ? `x + ${h}` : `x − ${-h}`;
    return {
      pregunta: [`Resuelve (${hTxt})² = ${d}.`],
      datos: [DD.dosRaices, DD.igual],
      opciones: distintas([
        { id: 'c', texto: conj([m - h, -m - h]), correcta: true },
        { id: 'una', texto: conj([m - h]), error: 'TAL-UNA-RAIZ', siFuera: `Bien sacar la raíz: ${hTxt} = ${m}. Pero también ${hTxt} = −${m} cumple, porque (−${m})² = ${d}.` },
        { id: 'signo', texto: conj([m + h, -m + h]), error: 'TAL-SIGNO-H', siFuera: `Bien usar ${m} y −${m}. Pero de ${hTxt} = ${m} se despeja x ${h > 0 ? 'restando' : 'sumando'} ${Math.abs(h)}.` },
        { id: 'sin-raiz', texto: conj([d - h]), error: 'TAL-SIN-RAIZ', siFuera: `Bien despejar x. Pero ${hTxt} no vale ${d}: es su cuadrado el que vale ${d}, así que ${hTxt} vale ${m} o −${m}.` },
      ]),
      solucion: { texto: `${hTxt} vale ${m} o −${m}.`, ecuacion: [`x = ${f(m - h)}  o  x = ${f(-m - h)}`] },
      _v: { tipo: 'cuadIgual', sol: [m - h, -m - h] },
    };
  }
  function casoCompletar(r) {
    const r1 = r.ent(-9, 6), r2 = r1 + 2 * r.ent(1, 6);
    const b = -(r1 + r2), c = -r1 * r2, h = b / 2, d = h * h + c;
    if (b === 0 || c === 0 || r1 === 0 || r2 === 0) return null;
    const lado = `x² ${b > 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x = ${f(c)}`;
    const hTxt = h > 0 ? `x + ${h}` : `x − ${-h}`;
    const ops = [
      { id: 'c', texto: conj([r1, r2]), correcta: true },
      { id: 'una', texto: conj([Math.max(r1, r2)]), error: 'TAL-UNA-RAIZ', siFuera: `Bien completar: (${hTxt})² = ${f(d)}. Pero ${hTxt} puede valer ${raizTxt(d)} o −${raizTxt(d)}: son dos raíces.` },
      { id: 'signo', texto: conj([-r1, -r2]), error: 'TAL-SIGNO-H', siFuera: `Bien completar el cuadrado. Pero de ${hTxt} = ±${raizTxt(d)} se despeja x ${h > 0 ? 'restando' : 'sumando'} ${Math.abs(h)}, no al revés.` },
    ];
    if (c > 0 && Number.isInteger(Math.sqrt(c))) { const q = Math.sqrt(c); ops.push({ id: 'compensa', texto: conj([q - h, -q - h]), error: 'TAL-COMPENSA', siFuera: `Bien sumar ${f(h * h)} a la izquierda. Pero hay que sumarlo también a la derecha: ${f(c)} + ${f(h * h)} = ${f(d)}.` }); }
    const dN = h + c;
    if (dN > 0 && Number.isInteger(Math.sqrt(dN))) { const q = Math.sqrt(dN); ops.push({ id: 'no-eleva', texto: conj([q - h, -q - h]), error: 'TAL-NO-ELEVA', siFuera: `Bien sumar algo a los dos lados. Pero la esquina mide ${f(Math.abs(h))} por ${f(Math.abs(h))}: se suma ${f(h * h)}, no ${f(h)}.` }); }
    ops.push({ id: 'sin-raiz', texto: conj([d - h]), error: 'TAL-SIN-RAIZ', siFuera: `Bien completar: (${hTxt})² = ${f(d)}. Pero falta sacar la raíz: ${hTxt} vale ±${raizTxt(d)}.` });
    return {
      pregunta: [`Resuelve ${lado} completando el cuadrado.`],
      datos: [DD.cuadSuma, DD.igual, DD.dosRaices],
      opciones: distintas(ops),
      solucion: { texto: `Se suma ${f(h * h)} a los dos lados.`, ecuacion: [`(${hTxt})² = ${f(d)}  ⇒  ${hTxt} = ±${raizTxt(d)}  ⇒  `, X(conj([r1, r2]))] },
      _v: { tipo: 'completar', sol: [r1, r2], b, c },
    };
  }
  function casoGeneral(r) {
    const a = r.uno([2, 3, 4]), r1 = r.noCero(-4, 4), n = r.noCero(-7, 7);
    if (n % a === 0) return null;                                       // la otra raíz, n/a, es una fracción
    const cs = [a, -(a * r1 + n), r1 * n];                              // (x − r1)(ax − n)
    if (cs[1] === 0) return null;
    const sol = [r1, n / a], solT = [f(Math.min(r1, n / a), 4), f(Math.max(r1, n / a), 4)];
    const txt = l => `{${l.sort((p, q) => p.v - q.v).map(o => o.t).join('; ')}}`;
    const R = (v, t) => ({ v, t });
    const D0 = cs[1] * cs[1] - 4 * a * cs[2];
    return {
      pregunta: [`Resuelve ${poli(cs)} = 0 con la fórmula general.`],
      datos: [DD.general],
      opciones: distintas([
        { id: 'c', texto: txt([R(r1, f(r1)), R(n / a, fr(n, a))]), correcta: true },
        { id: 'dos-a', texto: txt([R(a * r1, f(a * r1)), R(n, f(n))]), error: 'TAL-2A', siFuera: `Bien calcular −b ± √(b² − 4ac). Pero se divide entre 2a = ${2 * a}, no entre 2.` },
        { id: 'signo-b', texto: txt([R(-r1, f(-r1)), R(-n / a, fr(-n, a))]), error: 'TAL-SIGNO-B', siFuera: `Bien la raíz, √${D0} = ${f(Math.sqrt(D0))}. Pero adelante va −b = ${f(-cs[1])}, no b = ${f(cs[1])}.` },
        { id: 'una', texto: `{${fr(Math.max(r1, n / a) === r1 ? r1 : n, Math.max(r1, n / a) === r1 ? 1 : a)}}`, error: 'TAL-UNA-RAIZ', siFuera: 'Bien usar la fórmula. Pero el ± da dos raíces: una con + y otra con −.' },
      ]),
      solucion: { texto: `b² − 4ac = ${f(D0)} y su raíz es ${f(Math.sqrt(D0))}.`, ecuacion: [`x = (${f(-cs[1])} ± ${f(Math.sqrt(D0))})/${2 * a}  ⇒  `, X(txt([R(r1, f(r1)), R(n / a, fr(n, a))]))] },
      _v: { tipo: 'general', sol, cs, solT },
    };
  }
  // Nivel examen (San Marcos 2025-II, con otros números): un marco del mismo ancho alrededor de un cuadro.
  function casoMarco(r) {
    const [L, W] = r.uno([[20, 30], [30, 40], [20, 40], [40, 50], [30, 50], [24, 36]]), x0 = r.uno([2, 3, 4, 5, 6]);
    const T = (L + 2 * x0) * (W + 2 * x0), otra = -(L + W) / 2 - x0;
    return {
      pregunta: [`Un cuadro de ${L} cm por ${W} cm lleva un marco del mismo ancho x en todo su borde, y todo junto ocupa ${T} cm². ¿Cuánto mide x?`],
      datos: ['Área de un rectángulo: largo · ancho', 'El marco suma x a cada lado: dos veces x en cada medida', DD.general],
      opciones: distintas([
        { id: 'c', texto: `${x0} cm`, correcta: true },
        { id: 'negativa', texto: `${f(otra)} cm`, error: 'TAL-DOMINIO', siFuera: `Bien resolver la ecuación: tiene esa raíz. Pero un ancho no puede ser negativo; queda la otra, ${x0}.` },
        { id: 'doble', texto: `${2 * x0} cm`, error: 'TAL-MARCO-DOBLE', siFuera: `Bien plantear el área. Pero ${2 * x0} es lo que crece cada medida, el marco de los dos lados juntos: x es la mitad.` },
        { id: 'largo', texto: `${W + 2 * x0} cm`, error: 'TAL-PIDE', siFuera: `Bien hallar el marco. Pero ${W + 2 * x0} cm es el largo con el marco puesto; piden x.` },
      ]),
      solucion: { texto: `(${L} + 2x)(${W} + 2x) = ${T}; con la fórmula, x = ${x0} o x = ${f(otra)}.`, ecuacion: [`4x² + ${2 * (L + W)}x − ${T - L * W} = 0  ⇒  `, X(`x = ${x0}`)] },
      _v: { tipo: 'marco', L, W, T, x0 },
    };
  }
  const TIPOS4 = [casoCuadIgual, casoCompletar, casoGeneral, casoMarco];
  function resuelve4(s) {
    const r = azar(s + 900), tipo = s % 4, c = conCuatro(TIPOS4[tipo], r), v = c._v;
    let pasos, respuesta;
    const pide = { tipo: 'pide', texto: v.tipo === 'marco' ? 'Piden el ancho del marco, que es una medida positiva.' : 'Piden todas las soluciones reales.' };
    if (v.tipo === 'cuadIgual') {
      pasos = [pide, { tipo: 'datos', texto: 'Hay un cuadrado igual a un número positivo.' },
        { tipo: 'regla', texto: 'Si un cuadrado vale d > 0, lo de adentro vale √d o −√d: hay dos casos.' },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion },
        { tipo: 'sentido', texto: `Con cualquiera de las dos, lo de adentro del paréntesis vale ±${f(Math.abs(v.sol[0] - v.sol[1]) / 2)}, y su cuadrado da el número de la derecha.` }];
      respuesta = [X(conj(v.sol))];
    } else if (v.tipo === 'completar') {
      const h = v.b / 2;
      pasos = [pide, { tipo: 'datos', texto: `Hay x² y ${f(v.b)}x a la izquierda: la loseta y dos tiras de ${f(Math.abs(h))}.` },
        { tipo: 'regla', texto: `La esquina que cierra el cuadrado mide ${f(Math.abs(h))} por ${f(Math.abs(h))}: sumo ${f(h * h)} a los dos lados.` },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion, dibujo: Math.abs(h) <= 5 && h > 0 ? cuad(h, true, null) : undefined },
        { tipo: 'sentido', texto: `Pruebo x = ${f(v.sol[0])}: ${f(v.sol[0] * v.sol[0])} ${v.b * v.sol[0] < 0 ? '−' : '+'} ${f(Math.abs(v.b * v.sol[0]))} = ${f(v.c)}. Cuadra.` }];
      respuesta = [X(conj(v.sol))];
    } else if (v.tipo === 'general') {
      const [a, b, cc] = v.cs;
      pasos = [pide, { tipo: 'datos', texto: `a = ${a}, b = ${f(b)} y c = ${f(cc)}.` },
        { tipo: 'regla', texto: 'Uso la fórmula general, con −b adelante y 2a abajo; el ± da las dos raíces.' },
        { tipo: 'cuentas', texto: `Primero lo de adentro de la raíz: ${par(b)}² − 4 · ${a} · ${par(cc)} = ${f(b * b - 4 * a * cc)}.`, ecuacion: c.solucion.ecuacion },
        { tipo: 'sentido', texto: `Pruebo x = ${f(v.sol[0])}: ${a} · ${f(v.sol[0] ** 2)} ${b * v.sol[0] < 0 ? '−' : '+'} ${f(Math.abs(b * v.sol[0]))} ${cc < 0 ? '−' : '+'} ${f(Math.abs(cc))} = 0. Cuadra.` }];
      respuesta = [X(c.opciones[0].texto)];
    } else {
      pasos = [pide, { tipo: 'datos', texto: `El cuadro mide ${v.L} por ${v.W}; con el marco, ${v.L} + 2x por ${v.W} + 2x, y ocupa ${v.T} cm².` },
        { tipo: 'regla', texto: 'Igualo el área, paso todo a un lado y uso la fórmula general. Solo sirve una medida positiva.' },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion },
        { tipo: 'sentido', texto: `Con x = ${v.x0}: ${v.L + 2 * v.x0} · ${v.W + 2 * v.x0} = ${v.T}. Cuadra.` }];
      respuesta = [X(`x = ${v.x0} cm`)];
    }
    return { enunciado: c.pregunta, datos: c.datos, pasos, respuesta, _v: v };
  }

  // Ejemplos de la idea 4. Cuentas rehechas aparte (cuentas-ejemplos.py). Letras de nivel 3: B, E, D, A, C.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Un cuadrado igual a 36',
      enunciado: ['Resuelve (x − 1)² = 36.'], datos: [DD.dosRaices],
      solucion: [{ texto: 'x − 1 vale 6 o −6.', ecuacion: ['x = 1 + 6 = 7  o  x = 1 − 6 = −5'] }],
      respuesta: [X('{−5; 7}')] },
    { nivel: 1, titulo: 'La pieza de la esquina',
      enunciado: ['¿Qué número se suma a x² + 8x para que quede un cuadrado (x + h)²?'], datos: [DD.cuadSuma],
      figura: cuad(4, '?', null),
      solucion: [{ texto: 'Las dos tiras suman 8x, así que cada una mide 4. La esquina es de 4 por 4.', ecuacion: ['4² = ', ES('16')] }],
      respuesta: [ES('16')] },
    { nivel: 1, titulo: 'Dos números al cuadrado',
      enunciado: ['Resuelve x² = 49.'], datos: [DD.dosRaices],
      solucion: [{ texto: '7² = 49 y (−7)² = 49.', ecuacion: ['x = 7  o  x = −7'] }],
      respuesta: [X('{−7; 7}')] },
    { nivel: 1, titulo: 'Escribir como cuadrado',
      enunciado: ['Escribe x² − 10x + 25 como un cuadrado.'], datos: [DD.cuadSuma],
      solucion: [{ texto: '−10x es dos veces −5 por x, y 25 es (−5)².', ecuacion: ['x² − 10x + 25 = (x − 5)²'] }],
      respuesta: ['(x − 5)²'] },
    { nivel: 1, titulo: 'Leer a, b y c',
      enunciado: ['En 3x² − x + 7 = 0, ¿cuánto valen a, b y c?'], datos: ['ax² + bx + c = 0: a va con x², b con x y c va solo'],
      solucion: [{ texto: 'El signo va con el número: −x es −1 · x.', ecuacion: [CO('a = 3'), SEP, CO('b = −1'), SEP, CO('c = 7')] }],
      respuesta: [CO('a = 3'), ', ', CO('b = −1'), ', ', CO('c = 7')] },
    { nivel: 2, titulo: 'Completar y resolver',
      enunciado: ['Resuelve x² + 4x = 12 completando el cuadrado.'], datos: [DD.cuadSuma, DD.igual, DD.dosRaices],
      figura: cuad(2, '?', 'x² + 4x = 12'),
      solucion: [{ texto: 'La esquina es 2², así que se suma 4 a los dos lados.', ecuacion: ['(x + 2)² = 16'] }, { texto: 'x + 2 vale 4 o −4.', ecuacion: ['x = 2  o  x = −6'] }],
      respuesta: [X('{−6; 2}')] },
    { nivel: 2, titulo: 'Con la fórmula',
      enunciado: ['Resuelve 2x² + 3x − 2 = 0.'], datos: [DD.general],
      solucion: [{ texto: 'a = 2, b = 3, c = −2: lo de adentro de la raíz es 9 + 16 = 25.', ecuacion: ['x = (−3 ± 5)/4'] }, { texto: 'Con + y con −:', ecuacion: ['x = 2/4 = 1/2  o  x = −8/4 = −2'] }],
      respuesta: [X('{−2; 1/2}')] },
    { nivel: 2, titulo: 'Raíces con raíz cuadrada',
      enunciado: ['Resuelve x² − 6x + 4 = 0 completando el cuadrado.'], datos: [DD.cuadSuma, DD.igual, DD.dosRaices],
      solucion: [{ texto: 'Se pasa el 4 y se suma 9 a los dos lados.', ecuacion: ['x² − 6x + 9 = −4 + 9  ⇒  (x − 3)² = 5'] }, { texto: 'x − 3 vale √5 o −√5.', ecuacion: ['x = 3 + √5  o  x = 3 − √5'] }],
      respuesta: [X('{3 − √5; 3 + √5}')] },
    { nivel: 2, titulo: 'Primero dividir entre a',
      enunciado: ['Resuelve 3x² − 12x + 9 = 0 completando el cuadrado.'], datos: [DD.divide, DD.cuadSuma, DD.dosRaices],
      solucion: [{ texto: 'Se divide todo entre 3 y se pasa el 3.', ecuacion: ['x² − 4x = −3'] }, { texto: 'Se suma 4 a los dos lados: (x − 2)² = 1, y x − 2 vale 1 o −1.', ecuacion: ['x = 3  o  x = 1'] }],
      respuesta: [X('{1; 3}')] },
    { nivel: 2, titulo: 'El ancho de un afiche',
      enunciado: ['Un afiche mide 3 cm más de largo que de ancho, y su área es 40 cm². ¿Cuánto mide el ancho?'],
      datos: ['x: el ancho, en cm', 'Área de un rectángulo: largo · ancho', DD.general],
      solucion: [{ texto: 'El largo es x + 3. Se iguala el área a 40 y se pasa todo a un lado.', ecuacion: ['x(x + 3) = 40  ⇒  x² + 3x − 40 = 0'] }, { texto: 'Lo de adentro de la raíz es 9 + 160 = 169.', ecuacion: ['x = (−3 ± 13)/2  ⇒  x = 5  o  x = −8'] }, { texto: 'Un ancho no puede ser negativo: queda 5.' }],
      respuesta: [X('5 cm')] },
    { nivel: 3, titulo: 'El marco del cuadro',
      enunciado: ['Un cuadro de 20 cm por 30 cm lleva un marco del mismo ancho x en todo su borde, y todo junto ocupa 1200 cm². ¿Cuánto mide x?'],
      alternativas: ['−30 cm', '5 cm', '10 cm', '40 cm', '25 cm'],
      datos: ['Área de un rectángulo: largo · ancho', 'El marco suma x a cada lado: dos veces x en cada medida', DD.general],
      figura: TA({ objeto: 'marco', rects: [{ w: 6, h: 4, rotW: '30 + 2x', rotH: '20 + 2x', dentro: '1200 cm²', color: null }], nota: 'El dibujo no está a escala' }),
      solucion: [
        { texto: 'Se iguala el área de todo junto a 1200, se pasa todo a un lado y se divide entre 4.', ecuacion: ['(20 + 2x)(30 + 2x) = 1200  ⇒  x² + 25x − 150 = 0'] },
        { texto: 'Con la fórmula general:', ecuacion: ['x = (−25 ± 35)/2  ⇒  x = 5  o  x = −30'] },
        { texto: ['Un ancho no puede ser negativo. La ', letra('A'), ' acepta la raíz negativa. La ', letra('C'), ' suma el marco una sola vez a cada medida: (20 + x)(30 + x) = 1200.'] },
        { texto: ['La ', letra('D'), ' da el largo del cuadro con el marco: 30 + 2 · 5 = 40. La ', letra('E'), ' toma el 25 de 25x como si fuera x.'] },
      ],
      respuesta: [letra('B'), ', ', X('5 cm')] },
    { nivel: 3, titulo: 'La raíz que se olvida',
      enunciado: ['¿Cuánto suman las soluciones de (2x − 1)² = 25?'],
      alternativas: ['3', '6', '13', '−1', '1'],
      datos: [DD.dosRaices, DD.igual, DD.divide],
      solucion: [
        { texto: '2x − 1 vale 5 o −5.', ecuacion: ['2x = 6  o  2x = −4  ⇒  x = 3  o  x = −2'] },
        { texto: ['Suman 3 + (−2) = 1. La ', letra('A'), ' se queda con la raíz positiva. La ', letra('B'), ' no divide 2x = 6 entre 2.'] },
        { texto: ['La ', letra('C'), ' no saca la raíz: 2x − 1 = 25. La ', letra('D'), ' despeja con el signo cambiado: 2x + 1 = ±5.'] },
      ],
      respuesta: [letra('E'), ', ', X('1')] },
    { nivel: 3, titulo: 'La mayor raíz',
      enunciado: ['¿Cuál es la mayor raíz de x² − 4x − 1 = 0?'],
      alternativas: ['−2 + √5', '4 + √5', '2 + √3', '2 + √5', '4 + 2√5'],
      datos: [DD.general, 'Una raíz se simplifica así: √12 = √(4 · 3) = 2√3'],
      solucion: [
        { texto: 'a = 1, b = −4, c = −1: lo de adentro de la raíz es 16 + 4 = 20, y √20 = 2√5.', ecuacion: ['x = (4 ± 2√5)/2 = 2 ± √5'] },
        { texto: ['La ', letra('A'), ' pone b en vez de −b. La ', letra('B'), ' divide entre 2 solo la raíz.'] },
        { texto: ['La ', letra('C'), ' toma c = 1: 16 − 4 = 12. La ', letra('E'), ' no divide entre 2a = 2.'] },
      ],
      respuesta: [letra('D'), ', ', X('2 + √5')] },
    { nivel: 3, titulo: 'Completar con b impar',
      enunciado: ['¿Qué número se suma a los dos lados de x² + 5x = 6 para completar el cuadrado?'],
      alternativas: ['25/4', '5/2', '25', '5', '10'],
      datos: [DD.cuadSuma],
      solucion: [
        { texto: 'Cada tira mide la mitad de 5, 5/2, y la esquina es su cuadrado.', ecuacion: ['(5/2)² = ', ES('25/4')] },
        { texto: ['La ', letra('B'), ' suma la mitad sin elevarla. La ', letra('C'), ' eleva 5 sin tomar la mitad.'] },
        { texto: ['La ', letra('D'), ' suma b. La ', letra('E'), ' suma el doble de b.'] },
      ],
      respuesta: [letra('A'), ', ', ES('25/4')] },
    { nivel: 3, titulo: 'Polos más baratos',
      enunciado: ['Con S/ 120 se compraron varios polos iguales. Si cada polo hubiera costado S/ 2 menos, se habrían comprado 5 polos más. ¿Cuántos polos se compraron?'],
      alternativas: ['20', '8', '15', '6', '−20'],
      datos: ['n: los polos que se compraron', 'Precio de cada polo: 120/n soles', DD.general],
      solucion: [
        { texto: '120/(n + 5) = 120/n − 2. Se multiplica por n(n + 5), que no vale 0, y se ordena.', ecuacion: ['n² + 5n − 300 = 0'] },
        { texto: 'Con la fórmula general salen n = 15 y n = −20. Quedan 15 polos, a S/ 8 cada uno.', ecuacion: ['n = (−5 ± 35)/2'] },
        { texto: ['La ', letra('A'), ' cambia el signo de la raíz negativa y la ', letra('B'), ' da el precio. La ', letra('D'), ' da el precio rebajado y la ', letra('E'), ' acepta un número negativo de polos.'] },
      ],
      respuesta: [letra('C'), ', ', X('15 polos')] },
  ];

  // «En el mundo» de la idea 4. Verificado en la web el 1 dic: Legendre publicó los mínimos cuadrados en 1805, en un
  // apéndice de Nouvelles méthodes pour la détermination des orbites des comètes (pp. 72–75), y notó que con medidas
  // directas de una sola cantidad el método da el promedio (Encyclopedia of Mathematics, «Legendre, Adrien-Marie»;
  // Bienaymé 1852). Las medidas 10 y 14 y la pregunta con 3 y 9 son propias; las identidades las comprueba la prueba propia.
  const MUNDO_4 = {
    hecho: 'El promedio hace mínimo el error al cuadrado',
    parrafos: [
      'En 1805, Legendre publicó un método para calcular la órbita de los cometas con medidas que traían errores. Busca el número que hace más pequeña la suma de los errores al cuadrado, y con medidas de una sola cantidad ese número es el promedio.',
      ['Con dos medidas, 10 y 14, el error de un número x es x − 10 y x − 14. Completar el cuadrado ordena la suma:',
        { linea: ['(x − 10)² + (x − 14)² = 2(x − 12)² + 8'] },
        'Un cuadrado nunca es negativo, así que la suma es mínima cuando x vale 12, el promedio de las dos medidas.'],
    ],
    pregunta: {
      texto: '¿Qué valor de x hace mínima la suma (x − 3)² + (x − 9)²?',
      opciones: [
        { id: 'c', texto: '6', correcta: true },
        { id: 'una', texto: '3', error: 'TAL-PIDE', siFuera: 'Bien que con 3 el primer error vale 0. Pero el segundo queda en 36: con 6 la suma es solo 18.' },
        { id: 'suma', texto: '12', error: 'TAL-NO-ELEVA', siFuera: 'Bien sumar las dos medidas. Pero el número que se busca es su promedio: 12 entre 2.' },
      ],
      porque: 'Completando el cuadrado, la suma es 2(x − 6)² + 18: el cuadrado vale 0 cuando x es 6, el promedio de 3 y 9.',
    },
    fuente: 'A.-M. Legendre, Nouvelles méthodes pour la détermination des orbites des comètes (1805), apéndice; Encyclopedia of Mathematics.',
    voz: 'Esto pasa de verdad: así se promedian las medidas en un laboratorio.',
  };

  const completarCuadrado = {
    id: 'completar-cuadrado',
    titulo: 'Completar el cuadrado',
    pregunta: '¿Cómo se resuelve x² + 6x = 16 sin factorizar?',
    temas: ['Ecuación cuadrática y discriminante'],
    pieza: 'alg-taller',
    aprendizaje: 'x² + bx se completa sumando (b/2)² a los dos lados; un cuadrado igual a d > 0 da dos valores opuestos.',
    actividad: 'Rodear una loseta con tiras y buscar la pieza que cierra la esquina.',
    // Lee: la loseta y las tiras, y el cuadrado de una suma (de Productos notables). No resuelve x² + 6x = 16 (la
    // predicción) ni dice qué pieza cierra x² + 10x (la misión).
    lee: {
      tarjetas: [
        { titulo: 'La loseta y sus tiras', texto: 'En el taller hay una loseta cuadrada de lado x y tiras de madera para rodearla. Con dos tiras pegadas a dos lados, la figura casi es un cuadrado más grande: le falta una esquina.',
          pieza: 'alg-taller', dibujo: cuad(3, false, null) },
        { titulo: 'El cuadrado de una suma', texto: 'De Productos notables: el cuadrado de x + h tiene la loseta x², dos tiras de h por x y una esquina de h por h.',
          ecuacion: ['(', x, ' + h)² = ', x, '² + 2h', x, ' + h²'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número b de las tiras y prueba piezas para la esquina. Fíjate qué pieza cierra el cuadrado para cada b.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      pieza: 'alg-taller',
      consigna: 'La loseta x² y dos tiras forman x² + bx: cada tira mide b/2 de ancho. Elige b y una pieza para la esquina.',
      mision: { texto: 'Cierra el cuadrado con la pieza de 25.', logrado: v => v.b === 10 && v.e === 25, bien: 'Listo: con b = 10, cada tira mide 5 y la esquina de 25 cierra.' },
      voz: 'Mira el ancho de cada tira.',
      leyenda: [{ s: x, t: 'el lado de la loseta' }, { s: CO('b'), t: 'acompaña a x; cada tira mide b/2' }, { s: ES('esquina'), t: 'la pieza que se agrega' }],
      controles: [
        { id: 'b', etiqueta: 'b', color: 'c-o', min: 2, max: 10, paso: 2, inicio: 4, decimales: 0 },
        { id: 'e', etiqueta: 'Pieza de la esquina', color: 'c-i', opciones: [{ valor: 1, texto: '1' }, { valor: 4, texto: '4' }, { valor: 9, texto: '9' }, { valor: 16, texto: '16' }, { valor: 25, texto: '25' }] },
      ],
      dibujo: v => { const h = v.b / 2, cierra = v.e === h * h; return cuad(h, cierra ? true : '?', cierra ? `x² + ${v.b}x + ${v.e} = (x + ${h})²` : `la pieza de ${v.e} no cierra`); },
      lectura: v => { const h = v.b / 2; return v.e === h * h ? [x, `² + ${v.b}`, x, ` + ${v.e} = (`, x, ` + ${h})²`] : [`${v.e} no es ${h} · ${h}: no cierra`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['¿Qué conjunto tiene todas las soluciones de ', x, '² + 6', x, ' = 16?'],
      datos: ['(x + 3)² = x² + 6x + 9'],
      voz: 'Piensa qué pieza falta y qué le pasa al otro lado.',
      opciones: [
        { id: 'c', texto: '{−8; 2}', correcta: true },
        { id: 'una', texto: '{2}', error: 'TAL-UNA-RAIZ', siFuera: 'Bien que x = 2 cumple: 4 + 12 = 16. Pero x + 3 = −5 también da un cuadrado de 25, con x = −8.' },
        { id: 'compensa', texto: '{−7; 1}', error: 'TAL-COMPENSA', siFuera: 'Bien completar con la esquina de 9. Pero se suma a los dos lados: 16 + 9 = 25, no 16.' },
        { id: 'signo', texto: '{−2; 8}', error: 'TAL-SIGNO-H', siFuera: 'Bien usar 5 y −5. Pero de x + 3 = 5 sale x = 5 − 3, no 5 + 3.' },
      ],
      dibujo: cuad(3, '?', 'x² + 6x = 16'),
      revelar: cuad(3, true, '(x + 3)² = 16 + 9 = 25'),
      coincide: 'Coincide: (x + 3)² = 25, así que x + 3 vale 5 o −5.',
      noCoincide: 'Revisemos: con la esquina de 9 en los dos lados queda (x + 3)² = 25, y x + 3 vale 5 o −5.',
    },
    mira: {
      haz: ['Pon la esquina de 3 por 3', 'Halla las dos raíces', 'Cambia los números por letras', 'Parte b/a en dos tiras', 'Saca la raíz con su ±', 'Despeja la x'],
      pieza: 'alg-taller',
      datos: { objeto: 'cuadrado', h: 3, tope: 5, esquina: false, abajo: 'x² + 6x = 16',
        pasos: [{ esquina: false, abajo: 'x² + 6x = 16' }, { esquina: true, abajo: 'x² + 6x + 9 = 16 + 9' }, { esquina: true, abajo: '(x + 3)² = 25' }] },
      voz: 'Lo que agregas en un lado, lo agregas en el otro.',
      pasos: [
        { estado: { paso: 0 }, texto: 'La loseta y las dos tiras de 3 son x² + 6x, y valen 16.', ecuacion: [x, '² + 6', x, ' = 16'] },
        { estado: { paso: 1 }, texto: 'Falta la esquina de 3 por 3: se suma 9 a los dos lados.', ecuacion: [x, '² + 6', x, ' + ', ES('9'), ' = 16 + ', ES('9')] },
        { estado: { paso: 2 }, texto: 'El lado izquierdo ya es un cuadrado. Un número al cuadrado da 25 si vale 5 o −5: las dos raíces.', ecuacion: ['(', x, ' + 3)² = 25  ⇒  ', x, ' + 3 = ±5  ⇒  ', X('x = 2'), '  o  ', X('x = −8')] },
        // La deducción de la fórmula, paso por paso (lector en frío, 1 dic: «salta a la fórmula general sin mostrar cómo»).
        { estado: { paso: 2 }, texto: 'Ahora lo mismo con letras, en la ecuación cuadrática con a ≠ 0. Se pasa c al otro lado y se divide todo entre a.', ecuacion: [CO('a'), x, '² + ', CO('b'), x, ' + ', CO('c'), ' = 0  ⇒  ', x, '² + ', { frac: [CO('b'), CO('a')] }, x, ' = ', { frac: [['−', CO('c')], CO('a')] }] },
        { estado: { paso: 2 }, texto: 'Cada tira mide la mitad de b/a, que es b/2a. Se suma su cuadrado a los dos lados y se junta lo de la derecha.', ecuacion: ['(', x, ' + ', { frac: [CO('b'), ['2', CO('a')]] }, ')² = ', { frac: [[CO('b'), '² − 4', CO('a'), CO('c')], ['4', CO('a'), '²']] }] },
        { estado: { paso: 2 }, texto: 'Lo de adentro del cuadrado vale la raíz o su opuesto: de ahí el ±.', ecuacion: [x, ' + ', { frac: [CO('b'), ['2', CO('a')]] }, ' = ± ', { frac: [{ raiz: [CO('b'), '² − 4', CO('a'), CO('c')] }, ['2', CO('a')]] }] },
        { estado: { paso: 2 }, texto: 'Se resta b/2a de los dos lados. Es la fórmula general.', ecuacion: [x, ' = ', { frac: [['−', CO('b'), ' ± ', { raiz: [CO('b'), '² − 4', CO('a'), CO('c')] }], ['2', CO('a')]] }] },
      ],
    },
    regla: {
      texto: 'Para completar el cuadrado de x² + bx se suma a los dos lados el cuadrado de la mitad de b. En la ecuación de la primera línea (a, b y c son sus coeficientes) se divide entre a y se completa igual: sale la fórmula general, y su ± da las dos raíces.',
      ecuacion: [CO('a'), x, '² + ', CO('b'), x, ' + ', CO('c'), ' = 0', '   ·   ', x, ' = ', { frac: [['−', CO('b'), ' ± ', { raiz: [CO('b'), '² − 4', CO('a'), CO('c')] }], ['2', CO('a')]] }],
      condicion: 'a ≠ 0: si a vale 0 no hay x² y no se divide entre a. El ± sale de que un cuadrado igual a un número positivo d deja dos valores opuestos: √d y −√d.',
      voz: 'El ± no es un adorno: son dos raíces.',
      dibujo: cuad(3, true, 'x² + 6x + 9 = (x + 3)²'),
    },
    mundo: MUNDO_4,
    resuelve: { generar: s => resuelve4(s) },
    ahoraTu: {
      voz: 'Antes de responder, revisa si te falta la otra raíz.',
      generar(s) { const r = azar(s + 53); return conCuatro(TIPOS4[s % 4], r); },
    },
  };

  // ---------- Idea 5: el discriminante (el marco de alambre) ----------
  // Objeto: el marco de alambre de 20 dm (pieza alg-taller, 'marco'): ancho x y largo 10 − x. Cambia: el área pedida A.
  // · Permanece: el alambre. · Progresa: cuántos anchos sirven y el signo de Δ = 100 − 4A. · Se reserva: una cuadrática
  // con a = 2 (la predicción, 2x² − 4x + 3). · Debe verse: Δ > 0, dos anchos; Δ = 0, el cuadrado; Δ < 0, ninguno.
  // Errores (hipótesis de diseño): TAL-DELTA-SIGNO suma 4ac en vez de restarlo · TAL-DELTA-CERO confunde los casos ·
  // TAL-DELTA-4A olvida el 4a · TAL-UNA-RAIZ se queda con el k positivo · TAL-NO-ELEVA usa b/2 sin elevar ·
  // TAL-C-NEGATIVO cree que un c negativo deja sin raíces · TAL-DEPENDE cree que todo depende de k · TAL-A-CERO toma un k
  // que anula a · TAL-PIDE responde otra cosa.
  const SEMI = 10;
  const AREAS = [9, 16, 21, 24, 25, 27, 30];
  const anchos = A => raices(1, -SEMI, A);
  const cuantosAnchos = n => (n === 2 ? 'dos anchos' : n === 1 ? 'un ancho' : 'ningún ancho');
  function marcoDe(A, extra = {}) {
    const rs = anchos(A);
    const rects = rs.length === 2 ? [{ w: rs[0], h: rs[1], rotW: `x = ${f(rs[0])}`, rotH: f(rs[1]) }, { w: rs[1], h: rs[0], rotW: `x = ${f(rs[1])}`, rotH: f(rs[0]) }]
      : rs.length === 1 ? [{ w: rs[0], h: rs[0], rotW: `x = ${f(rs[0])}`, rotH: f(rs[0]) }] : [];
    return TA(Object.assign({ objeto: 'marco', rects, tope: [10, 9], arriba: [['área pedida: ', null, 400], [`${A} dm²`, 'o', 700]],
      nota: rs.length ? null : `Ningún marco de 20 dm encierra ${A} dm²` }, extra));
  }
  const OP5 = { dos: 'Dos raíces reales', una: 'Una raíz doble', ninguna: 'Ninguna raíz real' };
  const EJES5 = { x: { min: -6, max: 6, paso: 1, cada: 2, nombre: 'x', decimales: 0, color: 'f' }, y: { min: -8, max: 10, paso: 2, nombre: 'y', decimales: 0 } };
  const parabola = (a, bb, cc, extra = {}) => Object.assign({}, EJES5, {
    curvas: [{ puntos: curva(z => a * z * z + bb * z + cc, -6, 6, -8, 10), color: null }],
    puntos: raices(a, bb, cc).map(z => ({ x: z, y: 0, color: 'f', rotulo: f(z) })),
    alt: `Parábola y = ${poli([a, bb, cc])}: ${raices(a, bb, cc).length} cortes con el eje x`,
  }, extra);
  // Tres opciones (los tres casos de Δ): este tipo no tiene cuarta opción honesta.
  function casoCuantas(r) {
    const t = r.ent(0, 2), a = r.ent(1, 3);
    let bb, cc;
    if (t === 0) { const r1 = r.ent(-4, 2), r2 = r1 + r.ent(1, 5); bb = -a * (r1 + r2); cc = a * r1 * r2; }
    else if (t === 1) { const r0 = r.uno([-3, -2, -1, 1, 2, 3]); bb = -2 * a * r0; cc = a * r0 * r0; }
    else { bb = r.ent(-4, 4); cc = Math.floor(bb * bb / (4 * a)) + r.ent(1, 3); }
    const d = bb * bb - 4 * a * cc, bien = d > 0 ? 'dos' : d === 0 ? 'una' : 'ninguna';
    const cuenta = `${par(bb)}² − 4 · ${a} · ${par(cc)} = ${f(bb * bb)} ${4 * a * cc < 0 ? '+' : '−'} ${f(Math.abs(4 * a * cc))} = ${f(d)}`;
    const mal = bb * bb + 4 * a * cc;
    const sf = id => `Bien usar b² − 4ac. Pero ${cuenta}, y eso ${d > 0 ? 'es positivo' : d === 0 ? 'vale 0' : 'es negativo'}: ${OP5[bien].toLowerCase()}.`;
    const ops = [{ id: bien, texto: OP5[bien], correcta: true }, ...Object.keys(OP5).filter(id => id !== bien).map(id => (cc === 0 && id === 'una'
      ? { id, texto: OP5[id], error: 'AL15', siFuera: `Es cierto que al dividir entre x queda una sola raíz. Pero dividir pierde x = 0, que también cumple: ${cuenta}, y hay dos.` }
      : { id, texto: OP5[id], error: Math.sign(mal) === (id === 'dos' ? 1 : id === 'una' ? 0 : -1) ? 'TAL-DELTA-SIGNO' : 'TAL-DELTA-CERO', siFuera: sf(id) }))];
    return {
      pregunta: [`¿Cuántas raíces reales tiene ${poli([a, bb, cc])} = 0?`],
      datos: [DD.delta],
      opciones: distintas(ops),
      solucion: { texto: 'Δ = b² − 4ac decide.', ecuacion: [D, ` = ${cuenta}`], dibujo: { pieza: 'ejes', datos: parabola(a, bb, cc), estado: {} } },
      _v: { tipo: 'cuantas', a, b: bb, c: cc, bien },
    };
  }
  function casoKDoble(r) {
    const h = r.noCero(-7, 7), bb = 2 * h, k = h * h;
    return {
      pregunta: [`¿Para qué valor de k la ecuación x² ${bb > 0 ? '+' : '−'} ${Math.abs(bb)}x + k = 0 tiene una raíz doble?`],
      datos: [DD.delta],
      opciones: distintas([
        { id: 'c', texto: `k = ${k}`, correcta: true },
        { id: 'sin-4a', texto: `k = ${bb * bb}`, error: 'TAL-DELTA-4A', siFuera: `Bien igualar Δ a 0. Pero Δ = ${bb * bb} − 4k: el 4 de 4ac también está, y k = ${bb * bb}/4.` },
        { id: 'signo', texto: `k = ${-k}`, error: 'TAL-DELTA-SIGNO', siFuera: `Bien igualar Δ a 0. Pero ${bb * bb} − 4k = 0 da 4k = ${bb * bb}: k es positivo.` },
        { id: 'no-eleva', texto: `k = ${Math.abs(h)}`, error: 'TAL-NO-ELEVA', siFuera: `Bien tomar la mitad de ${Math.abs(bb)}. Pero la raíz doble pide su cuadrado: ${Math.abs(h)}² = ${k}.` },
      ]),
      solucion: { texto: 'Raíz doble: Δ = 0.', ecuacion: [`${bb * bb} − 4k = 0  ⇒  k = ${k}`] },
      _v: { tipo: 'kDoble', b: bb, k },
    };
  }
  // Nivel examen: k está en b, y la raíz doble pide k² = algo (dos valores).
  function casoKMasMenos(r) {
    const a = r.uno([1, 1, 4, 9]), q = r.ent(1, 5), cc = q * q, k = 2 * Math.sqrt(a) * q;
    if (!Number.isInteger(k)) return null;
    return {
      pregunta: [`¿Para qué valores de k la ecuación ${a === 1 ? '' : a}x² + kx + ${cc} = 0 tiene una raíz doble?`],
      datos: [DD.delta, DD.dosRaices],
      opciones: distintas([
        { id: 'c', texto: `k = −${k} o k = ${k}`, correcta: true },
        { id: 'una', texto: `Solo k = ${k}`, error: 'TAL-UNA-RAIZ', siFuera: `Bien llegar a k² = ${k * k}. Pero (−${k})² también da ${k * k}: k = −${k} sirve igual.` },
        { id: 'cuadrado', texto: `k = ${k * k}`, error: 'TAL-PIDE', siFuera: `Bien igualar Δ a 0: k² − ${4 * a * cc} = 0. Pero ${k * k} es k², no k.` },
        { id: 'sin-4', texto: `k = −${k / 2} o k = ${k / 2}`, error: 'TAL-DELTA-4A', siFuera: `Bien igualar Δ a 0 con los dos signos. Pero Δ = k² − 4 · ${a} · ${cc}: falta el 4.` },
      ]),
      solucion: { texto: `Δ = k² − 4 · ${a} · ${cc} = 0 da k² = ${k * k}.`, ecuacion: [`k = ${k}  o  k = −${k}`] },
      _v: { tipo: 'kMasMenos', a, c: cc, k },
    };
  }
  function casoSignos(r) {
    const a = r.ent(2, 7), cc = -r.ent(1, 9);
    return {
      pregunta: [`¿Cuántas raíces reales tiene ${a}x² + kx − ${-cc} = 0, con k cualquier número real?`],
      datos: [DD.delta, 'k² es positivo o 0 para cualquier número real k'],
      opciones: distintas([
        { id: 'c', texto: 'Dos, para cualquier k', correcta: true },
        { id: 'depende', texto: 'Depende del valor de k', error: 'TAL-DEPENDE', siFuera: `Bien mirar Δ = k² − 4 · ${a} · (${f(cc)}). Pero −4ac = ${-4 * a * cc} es positivo: Δ = k² + ${-4 * a * cc} nunca es 0 ni negativo.` },
        { id: 'ninguna', texto: 'Ninguna, porque c es negativo', error: 'TAL-C-NEGATIVO', siFuera: `Bien fijarse en el signo de c. Pero un c negativo hace que −4ac sea positivo: Δ queda mayor que 0.` },
        { id: 'una', texto: 'Una doble, si k = 0', error: 'TAL-DELTA-CERO', siFuera: `Bien probar k = 0. Pero ahí Δ = ${-4 * a * cc}, que no es 0: siguen siendo dos.` },
      ]),
      solucion: { texto: `Δ = k² + ${-4 * a * cc}: un número positivo o 0 más uno positivo.`, ecuacion: [D, ` = k² + ${-4 * a * cc} > 0`] },
      _v: { tipo: 'signos', a, c: cc },
    };
  }
  const TIPOS5 = [casoCuantas, casoKDoble, casoKMasMenos, casoSignos];
  const minimos5 = [3, 4, 4, 4];
  function genera5(tipo, r) {
    for (let i = 0; i < 300; i++) { const c = TIPOS5[tipo](r); if (c && c.opciones.length >= minimos5[tipo]) return c; }
    throw new Error('discriminante: sin caso');
  }
  function resuelve5(s) {
    const r = azar(s + 900), tipo = s % 4, c = genera5(tipo, r), v = c._v;
    let pasos, respuesta;
    if (v.tipo === 'cuantas') {
      const d = v.b * v.b - 4 * v.a * v.c, rs = raices(v.a, v.b, v.c);
      pasos = [{ tipo: 'pide', texto: 'Piden cuántas raíces reales tiene, no cuánto valen.' },
        { tipo: 'datos', texto: ['Es cuadrática, con ', CO(`a = ${v.a}`), ', ', CO(`b = ${f(v.b)}`), ' y ', CO(`c = ${f(v.c)}`), '.'] },
        { tipo: 'regla', texto: 'Calculo el discriminante, b² − 4ac: positivo, dos raíces reales; 0, una doble; negativo, ninguna real.' },
        { tipo: 'cuentas', texto: 'Reemplazo a, b y c, cuidando los signos.', ecuacion: c.solucion.ecuacion, dibujo: c.solucion.dibujo },
        { tipo: 'sentido', texto: d > 0 ? `La parábola corta el eje x en dos puntos: x = ${f(rs[0])} y x = ${f(rs[1])}.` : d === 0 ? `La parábola solo toca el eje x en x = ${f(rs[0])}.` : 'La parábola queda entera sobre el eje x: nunca lo toca.' }];
      respuesta = [OP5[v.bien], ': ', D, ` = ${f(d)}`];
    } else {
      const reglaT = v.tipo === 'signos' ? 'Miro el signo de Δ = b² − 4ac para todos los k a la vez: k² nunca es negativo.' : 'Raíz doble quiere decir Δ = 0. Igualo el discriminante a 0 y despejo k.';
      pasos = [{ tipo: 'pide', texto: v.tipo === 'signos' ? 'Piden cuántas raíces reales hay, sea cual sea k.' : 'Piden el valor de k que deja una raíz doble.' },
        { tipo: 'datos', texto: v.tipo === 'kDoble' ? `a = 1, b = ${f(v.b)} y c = k.` : v.tipo === 'kMasMenos' ? `a = ${v.a}, b = k y c = ${v.c}.` : `a = ${v.a}, b = k y c = ${f(v.c)}, negativo.` },
        { tipo: 'regla', texto: reglaT },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion },
        { tipo: 'sentido', texto: v.tipo === 'kDoble' ? `Con k = ${v.k} el trinomio es el cuadrado de x ${v.b > 0 ? '+' : '−'} ${Math.abs(v.b / 2)}, que tiene una sola raíz.`
          : v.tipo === 'kMasMenos' ? `Con k = ${v.k} y con k = −${v.k}, Δ = ${v.k * v.k} − ${4 * v.a * v.c} = 0: los dos sirven.`
            : `Con k = 0, Δ = ${-4 * v.a * v.c}; con cualquier otro k, más todavía. Siempre dos.` }];
      respuesta = [c.opciones[0].texto];
    }
    return { enunciado: c.pregunta, datos: c.datos, dibujo: v.tipo === 'cuantas' ? { pieza: 'ejes', datos: Object.assign({}, EJES5, { curvas: [], alt: 'Ejes sin gráfica' }), estado: {} } : undefined, pasos, respuesta, _v: v };
  }

  // Ejemplos de la idea 5. Cuentas rehechas aparte (cuentas-ejemplos.py). Letras de nivel 3: D, A, C, E, B.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Calcular Δ',
      enunciado: ['¿Cuántas raíces reales tiene x² − 5x + 6 = 0?'], datos: [DD.delta],
      solucion: [{ texto: 'a = 1, b = −5 y c = 6.', ecuacion: [D, ' = (−5)² − 4 · 1 · 6 = 25 − 24 = 1'] }],
      respuesta: ['Dos raíces reales: ', D, ' = 1 > 0'] },
    { nivel: 1, titulo: 'Un discriminante que vale 0',
      enunciado: ['¿Cuántas raíces reales tiene x² + 6x + 9 = 0?'], datos: [DD.delta],
      solucion: [{ texto: 'a = 1, b = 6 y c = 9.', ecuacion: [D, ' = 6² − 4 · 1 · 9 = 36 − 36 = 0'] }],
      respuesta: ['Una raíz doble: ', D, ' = 0'] },
    { nivel: 1, titulo: 'Un discriminante negativo',
      enunciado: ['¿Cuántas raíces reales tiene x² + 2x + 5 = 0?'], datos: [DD.delta],
      solucion: [{ texto: 'a = 1, b = 2 y c = 5.', ecuacion: [D, ' = 2² − 4 · 1 · 5 = 4 − 20 = −16'] }],
      respuesta: ['Ninguna raíz real: ', D, ' = −16 < 0'] },
    { nivel: 1, titulo: 'Con a distinto de 1',
      enunciado: ['¿Cuántas raíces reales tiene 3x² − 2x − 1 = 0?'], datos: [DD.delta],
      solucion: [{ texto: 'a = 3, b = −2 y c = −1: −4ac es positivo.', ecuacion: [D, ' = (−2)² − 4 · 3 · (−1) = 4 + 12 = 16'] }],
      respuesta: ['Dos raíces reales: ', D, ' = 16 > 0'] },
    { nivel: 1, titulo: 'Los cortes de una parábola',
      enunciado: ['¿En cuántos puntos toca el eje x la parábola y = x² − 4x + 4?'], datos: [DD.delta, 'La parábola toca el eje x donde y = 0'],
      solucion: [{ texto: 'Sus cortes son las raíces de x² − 4x + 4 = 0.', ecuacion: [D, ' = (−4)² − 4 · 1 · 4 = 16 − 16 = 0'] }],
      respuesta: ['En un punto: una raíz doble'] },
    { nivel: 2, titulo: 'Un k para la raíz doble',
      enunciado: ['¿Para qué valor de k la ecuación x² − 10x + k = 0 tiene una raíz doble?'], datos: [DD.delta],
      solucion: [{ texto: 'Raíz doble es Δ = 0.', ecuacion: ['(−10)² − 4 · 1 · k = 0  ⇒  100 = 4k'] }, { texto: 'Se divide entre 4.', ecuacion: ['k = 25'] }],
      respuesta: ['k = 25'] },
    { nivel: 2, titulo: 'Sin raíces reales',
      enunciado: ['¿Para qué valores de k la ecuación x² + 4x + k = 0 no tiene raíces reales?'], datos: [DD.delta, DESIG],
      solucion: [{ texto: 'Ninguna raíz real es Δ < 0.', ecuacion: ['16 − 4k < 0  ⇒  16 < 4k'] }, { texto: 'Se divide entre 4.', ecuacion: ['k > 4'] }],
      respuesta: ['k > 4'] },
    { nivel: 2, titulo: 'El valor de la raíz doble',
      enunciado: ['x² − 12x + 36 = 0 tiene una raíz doble. ¿Cuánto vale?'], datos: [DD.delta, DD.general],
      solucion: [{ texto: 'Δ = 144 − 144 = 0, así que el ± suma y resta 0.', ecuacion: ['x = 12/2 = ', X('6')] }, { texto: 'Se comprueba: x² − 12x + 36 = (x − 6)².' }],
      respuesta: [X('x = 6')] },
    { nivel: 2, titulo: 'Un c negativo',
      enunciado: ['¿Cuántas raíces reales tiene 2x² + x − 7 = 0?'], datos: [DD.delta],
      solucion: [{ texto: 'a = 2, b = 1 y c = −7: −4ac = 56 es positivo.', ecuacion: [D, ' = 1 + 56 = 57'] }, { texto: 'Δ es positivo: dos raíces reales, aunque c sea negativo.' }],
      respuesta: ['Dos raíces reales: ', D, ' = 57 > 0'] },
    { nivel: 2, titulo: 'El marco de 26 dm²',
      enunciado: ['Con 20 dm de alambre, ¿se puede armar un marco rectangular que encierre 26 dm²?'],
      datos: ['x: el ancho; el largo es 10 − x, en dm', 'Área de un rectángulo: largo · ancho', DD.delta],
      solucion: [{ texto: 'x(10 − x) = 26 da x² − 10x + 26 = 0.', ecuacion: [D, ' = 100 − 104 = −4'] }, { texto: 'Δ es negativo: ningún ancho sirve.' }],
      respuesta: ['No: ', D, ' = −4 < 0'] },
    { nivel: 3, titulo: 'Dos valores de k',
      enunciado: ['La ecuación x² + kx + 16 = 0 tiene una raíz doble. ¿Qué valores puede tomar k?'],
      alternativas: ['8', '4', '64', '−8 y 8', '16'],
      datos: [DD.delta, DD.dosRaices],
      solucion: [
        { texto: 'Raíz doble es Δ = 0.', ecuacion: ['k² − 4 · 1 · 16 = 0  ⇒  k² = 64  ⇒  k = 8  o  k = −8'] },
        { texto: ['La ', letra('A'), ' se queda con el valor positivo. La ', letra('B'), ' toma la raíz de 16.'] },
        { texto: ['La ', letra('C'), ' da k², no k. La ', letra('E'), ' copia c.'] },
      ],
      respuesta: [letra('D'), ', −8 y 8'] },
    { nivel: 3, titulo: 'Cuando a depende de k',
      enunciado: ['La ecuación (k − 1)x² + 4x + 2 = 0 tiene una raíz doble. ¿Cuánto vale k?'],
      alternativas: ['3', '2', '1', '−1', '9'],
      datos: [DD.delta],
      solucion: [
        { texto: 'a = k − 1, b = 4 y c = 2. Δ = 0:', ecuacion: ['16 − 4 · (k − 1) · 2 = 0  ⇒  16 = 8(k − 1)  ⇒  k − 1 = 2  ⇒  k = 3'] },
        { texto: ['La ', letra('B'), ' da k − 1, no k. La ', letra('C'), ' anula a: la ecuación pasa a ser 4x + 2 = 0, de primer grado.'] },
        { texto: ['La ', letra('D'), ' cambia el signo. La ', letra('E'), ' olvida el 4: 16 = 2(k − 1).'] },
      ],
      respuesta: [letra('A'), ', k = 3'] },
    { nivel: 3, titulo: 'El menor k sin raíces',
      enunciado: ['¿Cuál es el menor número entero k para el que x² − 6x + k = 0 no tiene raíces reales?'],
      alternativas: ['9', '36', '10', '3', '8'],
      datos: [DD.delta, DESIG],
      solucion: [
        { texto: 'Δ < 0, y se divide entre 4:', ecuacion: ['36 − 4k < 0  ⇒  36 < 4k  ⇒  k > 9'] },
        { texto: ['El menor entero mayor que 9 es 10. La ', letra('A'), ' da Δ = 0: con k = 9 hay una raíz doble. La ', letra('B'), ' olvida el 4 y se queda en el borde: 36 − k = 0.'] },
        { texto: ['La ', letra('D'), ' toma la mitad de 6. La ', letra('E'), ' invierte el signo de la desigualdad: k < 9.'] },
      ],
      respuesta: [letra('C'), ', k = 10'] },
    { nivel: 3, titulo: 'La parábola que toca',
      enunciado: ['¿Para qué valor de c la parábola y = 2x² − 8x + c toca el eje x en un solo punto?'],
      alternativas: ['4', '16', '−8', '32', '8'],
      datos: [DD.delta, 'La parábola toca el eje x donde y = 0'],
      solucion: [
        { texto: 'Un solo punto es una raíz doble: Δ = 0.', ecuacion: ['64 − 4 · 2 · c = 0  ⇒  64 = 8c  ⇒  c = 8'] },
        { texto: ['La ', letra('A'), ' toma la mitad del 8 de −8x. La ', letra('B'), ' olvida a = 2: 64 = 4c.'] },
        { texto: ['La ', letra('C'), ' cambia el signo. La ', letra('D'), ' divide 64 entre 2.'] },
      ],
      respuesta: [letra('E'), ', c = 8'] },
    { nivel: 3, titulo: 'El área más grande',
      enunciado: ['Con 24 dm de alambre se arma un marco rectangular. ¿Cuál es el área más grande que puede encerrar?'],
      alternativas: ['144 dm²', '36 dm²', '24 dm²', '12 dm²', '48 dm²'],
      datos: ['x: el ancho; el largo es 12 − x, en dm', 'A: el área que se pide, en dm²', DD.delta],
      solucion: [
        { texto: 'x(12 − x) = A da x² − 12x + A = 0. Hay marco si Δ no es negativo:', ecuacion: ['144 − 4A ≥ 0  ⇒  A ≤ 36'] },
        { texto: 'Con A = 36, Δ = 0: el cuadrado de 6 por 6. 144 dm² olvida el 4: 144 − A ≥ 0. 24 dm² copia el largo del alambre.' },
        { texto: '12 dm² copia la mitad del alambre, y 48 dm², el doble del alambre.' },
      ],
      respuesta: [letra('B'), ', ', AP('36 dm²')] },
  ];

  // «En el mundo» de la idea 5. Verificado en la web el 1 dic: en el trazado de rayos, la intersección de un rayo con una
  // esfera es una cuadrática en t; con discriminante negativo el rayo no la toca, con 0 la roza y con positivo entra y
  // sale (Shirley, Ray Tracing in One Weekend, «Adding a Sphere»; Haines y otros, Ray Tracing Gems, cap. 7, 2019,
  // «Precision Improvements for Ray/Sphere Intersection»). La ecuación de la pregunta es propia.
  const MUNDO_5 = {
    hecho: 'Las películas animadas deciden cada reflejo con un discriminante',
    parrafos: [
      'Para dibujar una escena con sombras y reflejos, los programas de películas y videojuegos lanzan millones de rayos desde la cámara. Para cada rayo y cada esfera plantean una ecuación cuadrática en t, la distancia que recorre el rayo.',
      ['Antes de resolver esa ecuación, el programa mira el signo de su discriminante:',
        { linea: [D, ' < 0: no la toca;   ', D, ' = 0: la roza;   ', D, ' > 0: entra y sale'] },
        'Solo si el rayo toca la esfera se calculan las raíces, que dicen dónde entra y dónde sale. Si el discriminante es negativo, ese rayo pasa de largo.'],
    ],
    pregunta: {
      texto: 'Para un rayo, la ecuación es t² − 6t + 10 = 0. ¿Toca la esfera?',
      opciones: [
        { id: 'c', texto: 'No: Δ es negativo', correcta: true },
        { id: 'dos', texto: 'Sí, entra y sale', error: 'TAL-DELTA-SIGNO', siFuera: 'Bien calcular b² = 36. Pero se le resta 4ac = 40, no se le suma: Δ = 36 − 40.' },
        { id: 'roza', texto: 'Sí, solo la roza', error: 'TAL-DELTA-CERO', siFuera: 'Bien mirar si Δ vale 0. Pero 36 − 40 no es 0: es negativo.' },
      ],
      porque: 'Δ = (−6)² − 4 · 1 · 10 = 36 − 40 = −4. Es negativo: la ecuación no tiene raíces reales y el rayo pasa de largo.',
    },
    fuente: 'Haines y otros, Ray Tracing Gems (2019), cap. 7; P. Shirley, Ray Tracing in One Weekend, «Adding a Sphere».',
    voz: 'Esto pasa de verdad, en cada imagen de una película animada.',
  };

  const discriminante = {
    id: 'discriminante',
    titulo: 'El discriminante',
    pregunta: '¿Cómo sabes cuántas raíces reales tiene una cuadrática sin resolverla?',
    temas: ['Ecuación cuadrática y discriminante', 'Interpretación geométrica'],
    pieza: 'alg-taller',
    aprendizaje: 'Δ = b² − 4ac decide: dos raíces reales si Δ > 0, una doble si Δ = 0 y ninguna real si Δ < 0.',
    actividad: 'Pedir áreas a un marco de alambre y contar cuántos anchos sirven.',
    // Lee: el marco y el nombre de Δ; no dice qué signo de Δ da cada caso (lo muestra el juego) ni cuántas raíces tiene
    // 2x² − 4x + 3 = 0 (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El marco de alambre', texto: 'Con 20 dm de alambre se dobla un marco rectangular. Si el ancho es x, el largo es 10 − x, y para que encierre un área A hay que resolver esta ecuación:', ecuacion: ['x(10 − x) = A'],
          pieza: 'alg-taller', dibujo: marcoDe(21, { arriba: 'alambre de 20 dm' }) },
        { titulo: 'Lo de adentro de la raíz', texto: ['En la fórmula general aparece una raíz cuadrada. Lo que va adentro se llama discriminante y se escribe ', D, '. En el marco, a vale 1, b vale −10 y c es el área A.'],
          ecuacion: [D, ' = ', CO('b'), '² − 4', CO('a'), CO('c')] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia el área pedida. Mira el signo de ', D, ' y cuenta cuántos anchos sirven en cada caso.'] },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      pieza: 'alg-taller',
      consigna: 'Con 20 dm de alambre se arma un marco: ancho x y largo 10 − x. Pide un área A y mira cuántos anchos sirven.',
      mision: { texto: 'Pide un área para la que sirva un solo ancho.', logrado: v => v.A === 25, bien: 'Listo: con 25 dm² solo sirve el cuadrado de 5 por 5.' },
      voz: 'Fíjate en el signo de Δ.',
      leyenda: [{ s: x, t: 'el ancho del marco, en dm' }, { s: AP('A'), t: 'el área pedida, en dm²' }, { s: D, t: 'el discriminante: b² − 4ac' }],
      controles: [{ id: 'A', etiqueta: 'Área pedida (dm²)', color: 'c-o', opciones: AREAS.map(a => ({ valor: a, texto: String(a) })) }],
      // Arriba, la ecuación del marco con a, b y c (lector en frío, 1 dic: «no sé de dónde sale el 100»).
      dibujo: v => marcoDe(v.A, { arriba: [[`x² − 10x + ${v.A} = 0:  `, null, 700], ['a = 1, b = −10, ', 'o', 700], [`c = ${v.A}`, 'o', 700]] }),
      lectura: v => { const d = 100 - 4 * v.A; return [D, ` = (−10)² − 4 · 1 · ${v.A} = ${f(d)}: ${cuantosAnchos(anchos(v.A).length)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['¿Cuántas raíces reales tiene 2', x, '² − 4', x, ' + 3 = 0?'],
      datos: ['a = 2, b = −4, c = 3'],
      voz: 'Calcula Δ y recuerda lo que pasaba en el marco.',
      opciones: [
        { id: 'c', texto: 'Ninguna raíz real', correcta: true },
        { id: 'dos', texto: 'Dos raíces reales', error: 'TAL-DELTA-SIGNO', siFuera: 'Bien calcular b² = 16. Pero a 16 se le resta 4 · 2 · 3 = 24: Δ = −8.' },
        { id: 'una', texto: 'Una raíz doble', error: 'TAL-DELTA-CERO', siFuera: 'Bien pensar en Δ. Pero sería una doble con Δ = 0, y aquí Δ = 16 − 24 = −8.' },
      ],
      pieza: 'ejes',
      dibujo: { datos: Object.assign({}, EJES5, { curvas: [], alt: 'Ejes sin gráfica' }), estado: {} },
      revelar: { datos: parabola(2, -4, 3, { puntos: [{ x: 1, y: 1, color: null, rotulo: 'vértice (1; 1)', guias: true }] }), estado: {} },
      coincide: 'Coincide: Δ = −8 < 0, y la parábola queda toda sobre el eje x.',
      noCoincide: 'Revisemos: Δ = 16 − 24 = −8 es negativo. La parábola no llega al eje x.',
    },
    mira: {
      haz: ['Cambia el 0 por y', 'Busca los cortes con el eje', 'Pide 25 dm²', 'Pide 27 dm²'],
      pieza: 'ejes',
      // Lector en frío (1 dic): los rótulos 3, 7 y 5 tapaban las curvas y las punteadas no decían qué área eran. El eje
      // numera cada unidad, los puntos van sin rótulo y cada parábola dice su A.
      datos: Object.assign({}, { x: { min: 0, max: 10, paso: 1, cada: 1, nombre: 'x', decimales: 0, color: 'f' }, y: { min: -6, max: 10, paso: 2, nombre: 'y', decimales: 0 } }, {
        curvas: [
          { puntos: curva(z => z * z - 10 * z + 21, 0, 10, -6, 10), color: null, desde: 1, rotulo: 'A = 21', en: [5.6, -6] },
          { puntos: curva(z => z * z - 10 * z + 25, 0, 10, -6, 10), color: null, discontinua: true, desde: 3, rotulo: 'A = 25', en: [0.2, -3.4] },
          { puntos: curva(z => z * z - 10 * z + 27, 0, 10, -6, 10), color: null, discontinua: true, desde: 4, rotulo: 'A = 27', en: [4.4, 5.6] },
        ],
        puntos: [{ x: 3, y: 0, color: 'f', desde: 2 }, { x: 7, y: 0, color: 'f', desde: 2 }, { x: 5, y: 0, color: 'f', desde: 3 }],
        alt: 'Parábolas y = x² − 10x + A con A = 21, 25 y 27: cortan el eje en 3 y 7, lo tocan en 5, y no lo alcanzan',
      }),
      voz: 'La curva dice lo mismo que el marco.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La ecuación del marco con 21 dm², con todo pasado a un lado, queda igualada a 0.', ecuacion: [x, '(10 − ', x, ') = 21  ⇒  ', x, '² − 10', x, ' + 21 = 0'] },
        { estado: { corte: 1 }, texto: 'Si ese 0 se cambia por y, sale una curva en forma de U: la parábola.', ecuacion: ['y = ', x, '² − 10', x, ' + 21'] },
        { estado: { corte: 2 }, texto: 'Las raíces son los puntos donde corta el eje x, porque ahí y vale 0: los dos anchos, 3 y 7.', ecuacion: [D, ' = 100 − 84 = 16 > 0'] },
        { estado: { corte: 3 }, texto: 'Con A = 25 la parábola solo toca el eje, en su punto más bajo: una raíz doble.', ecuacion: [D, ' = 100 − 100 = 0'] },
        { estado: { corte: 4 }, texto: 'Con A = 27 la parábola no llega al eje: ninguna raíz real.', ecuacion: [D, ' = 100 − 108 = −8 < 0'] },
      ],
    },
    regla: {
      texto: 'En la ecuación cuadrática, con a ≠ 0, el discriminante decide cuántas raíces reales hay: dos si es positivo, una doble si vale 0 y ninguna si es negativo. Son los cortes de la parábola con el eje x.',
      ecuacion: [D, ' = ', { llave: [CO('b'), '² − 4', CO('a'), CO('c')], nota: 'decide cuántas raíces', color: 'c-i' }],
      condicion: 'a ≠ 0: con a = 0 la ecuación es de primer grado y no se usa Δ. El signo de Δ no dice el signo de las raíces.',
      voz: 'Primero cuentas las raíces; después, si hace falta, las calculas.',
    },
    mundo: MUNDO_5,
    resuelve: { generar: s => resuelve5(s) },
    ahoraTu: {
      voz: 'Lee a, b y c con su signo, y mira el signo de Δ.',
      generar(s) { const r = azar(s + 67); return genera5(s % 4, r); },
    },
  };

  // ---------- Idea 6: suma y producto de raíces (la orden del tablero) ----------
  // Objeto: el tablero rectangular de la orden (pieza alg-taller, 'marco'): su largo y su ancho son las raíces de
  // (x − largo)(x − ancho) = 0. Cambia: el largo y el ancho. · Permanece: a = 1. · Progresa: la ecuación desarrollada.
  // · Se reserva: a = 2 (la predicción, 2x² − 10x + 12). · Debe verse: el número de x es la suma con el signo cambiado y
  // el número suelto, el producto.
  // Errores (hipótesis de diseño salvo AL8, documentado: 18 de 42, encargo 3, BA04): TAL-NORMALIZA no divide entre a ·
  // TAL-SIGNO-SUMA no cambia el signo de b · TAL-PRODUCTO toma la otra cuenta · TAL-PERIMETRO usa el perímetro como suma
  // (trampa de San Marcos 2022) · AL8 toma (x₁ + x₂)² por x₁² + x₂² · TAL-SIGNO-PRODUCTO cambia el signo del producto ·
  // TAL-PIDE responde otra cantidad.
  const tablero = (l, w, extra = {}) => TA(Object.assign({ objeto: 'marco', rects: [{ w: l, h: w, rotW: `largo: ${f(l)}`, rotH: `ancho: ${f(w)}` }], tope: [9, 9] }, extra));
  const ec2 = (s, p) => `${poli([1, -s, p])} = 0`;
  function cuadraticaS(r, aOpc = [1, 2, 3]) {
    const a = r.uno(aOpc), r1 = r.noCero(-6, 7), r2 = r.noCero(-6, 7);
    const cs = [a, -a * (r1 + r2), a * r1 * r2];
    if (cs[1] === 0 || r1 + r2 === r1 * r2) return null;
    return { a, r1, r2, cs, S: r1 + r2, P: r1 * r2 };
  }
  function casoSuma(r) {
    const q = cuadraticaS(r, [2, 3, 4]); if (!q) return null;
    return {
      pregunta: [`¿Cuánto suman las dos raíces de ${poli(q.cs)} = 0?`],
      datos: [DD.suma, DD.producto],
      opciones: distintas([
        { id: 'c', texto: f(q.S), correcta: true },
        { id: 'sin-a', texto: f(q.a * q.S), error: 'TAL-NORMALIZA', siFuera: `Bien cambiar el signo de b. Pero falta dividir entre a = ${q.a}.` },
        { id: 'signo', texto: f(-q.S), error: 'TAL-SIGNO-SUMA', siFuera: `Bien dividir entre a = ${q.a}. Pero la suma es −b/a: el signo de b cambia.` },
        { id: 'prod', texto: f(q.P), error: 'TAL-PRODUCTO', siFuera: `Bien dividir entre a. Pero ${f(q.cs[2])}/${q.a} sale de c: es el producto.` },
      ]),
      solucion: { texto: `La suma es −b/a, con b = ${f(q.cs[1])} y a = ${q.a}.`, ecuacion: [`${menosDe(q.cs[1])}/${q.a} = `, RA(f(q.S))] },
      _v: { tipo: 'suma', cs: q.cs, S: q.S, P: q.P, r1: q.r1, r2: q.r2 },
    };
  }
  function casoProducto(r) {
    const q = cuadraticaS(r, [2, 3, 4]); if (!q) return null;
    return {
      pregunta: [`¿Cuánto vale el producto de las dos raíces de ${poli(q.cs)} = 0?`],
      datos: [DD.suma, DD.producto],
      opciones: distintas([
        { id: 'c', texto: f(q.P), correcta: true },
        { id: 'sin-a', texto: f(q.a * q.P), error: 'TAL-NORMALIZA', siFuera: `Bien tomar c. Pero falta dividir entre a = ${q.a}.` },
        { id: 'signo', texto: f(-q.P), error: 'TAL-SIGNO-PRODUCTO', siFuera: `Bien dividir entre a = ${q.a}. Pero el producto es c/a, sin cambiar el signo.` },
        { id: 'suma', texto: f(q.S), error: 'TAL-PRODUCTO', siFuera: `Bien dividir entre a. Pero ${f(-q.cs[1])}/${q.a} sale de b: es la suma.` },
      ]),
      solucion: { texto: `El producto es c/a, con c = ${f(q.cs[2])} y a = ${q.a}.`, ecuacion: [`${f(q.cs[2])}/${q.a} = `, RA(f(q.P))] },
      _v: { tipo: 'producto', cs: q.cs, S: q.S, P: q.P, r1: q.r1, r2: q.r2 },
    };
  }
  // Nivel examen (San Marcos 2022, con otros números): el perímetro no es la suma de las dos medidas.
  function casoRectangulo(r) {
    const w = r.ent(3, 12), l = w + r.ent(1, 9), P = 2 * (l + w), A = l * w;
    return {
      pregunta: [`Un terreno rectangular tiene ${P} m de perímetro y ${A} m² de área. ¿Qué ecuación tiene por raíces su largo y su ancho?`],
      datos: [DD.reconstruye, 'Perímetro de un rectángulo: 2(largo + ancho)', 'Área de un rectángulo: largo · ancho'],
      opciones: distintas([
        { id: 'c', texto: ec2(l + w, A), correcta: true },
        { id: 'perimetro', texto: ec2(P, A), error: 'TAL-PERIMETRO', siFuera: `Bien usar el área como producto. Pero la suma del largo y el ancho es la mitad del perímetro: ${P}/2 = ${l + w}.` },
        { id: 'signo', texto: `x² + ${l + w}x + ${A} = 0`, error: 'TAL-SIGNO-SUMA', siFuera: `Bien la suma, ${l + w}, y el producto, ${A}. Pero la suma va con signo menos: x² − ${l + w}x + ${A}.` },
        { id: 'cruzada', texto: ec2(A, l + w), error: 'TAL-PRODUCTO', siFuera: `Bien la suma y el producto. Pero van al revés: la suma acompaña a x y el producto va solo.` },
      ]),
      solucion: { texto: `Largo + ancho = ${P}/2 = ${l + w}, y largo · ancho = ${A}.`, ecuacion: [`${ec2(l + w, A)}:   largo ${l} m, ancho ${w} m`] },
      _v: { tipo: 'rectangulo', l, w, P, A },
    };
  }
  // Nivel examen (San Marcos 2024-I, con otros números): la ecuación cuyas raíces son los cuadrados de las raíces.
  function casoCuadrados(r) {
    const s = r.noCero(-6, 6), p = r.noCero(-5, 5);
    const S2 = s * s - 2 * p, P2 = p * p;
    if (S2 === s * s || S2 === 0 || s * s - 4 * p <= 0) return null;   // dos raíces reales distintas
    return {
      pregunta: [`x₁ y x₂ son las raíces de ${poli([1, -s, p])} = 0. ¿Qué ecuación tiene por raíces x₁² y x₂²?`],
      datos: [DD.suma, DD.producto, DD.cuadrados, DD.reconstruye],
      opciones: distintas([
        { id: 'c', texto: ec2(S2, P2), correcta: true },
        { id: 'al8', texto: ec2(s * s, P2), error: 'AL8', siFuera: `Bien el producto, (${f(p)})² = ${P2}. Pero (x₁ + x₂)² no es x₁² + x₂²: le falta restar 2x₁x₂ = ${f(2 * p)}.` },
        { id: 'prod', texto: ec2(S2, p), error: 'TAL-PRODUCTO', siFuera: `Bien la suma de cuadrados, ${f(S2)}. Pero el producto de x₁² y x₂² es (x₁x₂)² = ${P2}, no ${f(p)}.` },
        { id: 'mas', texto: ec2(s * s + 2 * p, P2), error: 'AL8', siFuera: `Bien partir de (x₁ + x₂)² = ${s * s}. Pero 2x₁x₂ se resta: ${s * s} − ${par(2 * p)}.` },
      ]),
      solucion: { texto: `Suma de cuadrados: ${par(s)}² − 2 · ${par(p)} = ${f(S2)}. Producto: ${par(p)}² = ${P2}.`, ecuacion: [ec2(S2, P2)] },
      _v: { tipo: 'cuadrados', s, p, S2, P2 },
    };
  }
  const TIPOS6 = [casoSuma, casoProducto, casoRectangulo, casoCuadrados];
  function resuelve6(s) {
    const r = azar(s + 900), tipo = s % 4, c = conCuatro(TIPOS6[tipo], r), v = c._v;
    const reglas = {
      suma: 'La suma de las raíces es −b/a: se cambia el signo de b y se divide entre a.',
      producto: 'El producto de las raíces es c/a, sin cambiar ningún signo.',
      rectangulo: 'Con la suma s y el producto p de las dos medidas, la ecuación es x² − sx + p = 0.',
      cuadrados: 'La nueva suma es x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂, y el nuevo producto es (x₁x₂)².',
    };
    const datosT = {
      suma: `Los coeficientes: a = ${v.cs && v.cs[0]}, b = ${v.cs && f(v.cs[1])} y c = ${v.cs && f(v.cs[2])}.`,
      producto: `Los coeficientes: a = ${v.cs && v.cs[0]}, b = ${v.cs && f(v.cs[1])} y c = ${v.cs && f(v.cs[2])}.`,
      rectangulo: `Perímetro ${v.P} m, así que largo + ancho = ${v.P && v.P / 2} m; área ${v.A} m².`,
      cuadrados: `En la ecuación de partida, la suma de las raíces es ${f(v.s)} y su producto, ${f(v.p)}.`,
    };
    const sentido = {
      suma: `Las raíces son ${f(v.r1)} y ${f(v.r2)}: suman ${f(v.S)}, y no hizo falta hallarlas.`,
      producto: `Las raíces son ${f(v.r1)} y ${f(v.r2)}: su producto es ${f(v.P)}, ${v.P < 0 ? 'negativo, porque tienen signos opuestos' : 'positivo, porque tienen el mismo signo'}.`,
      rectangulo: `${v.l} + ${v.w} = ${v.l + v.w} y ${v.l} · ${v.w} = ${v.A}: son el largo y el ancho.`,
      cuadrados: `Si x₁ y x₂ son reales, sus cuadrados no son negativos: la suma ${f(v.S2)} y el producto ${v.P2} lo confirman.`,
    };
    return {
      enunciado: c.pregunta, datos: c.datos,
      dibujo: v.tipo === 'rectangulo' ? tablero(4, 2.5, { rects: [{ w: 4, h: 2.5, rotW: 'largo: ?', rotH: 'ancho: ?' }], nota: 'El dibujo no está a escala' }) : undefined,
      pasos: [
        { tipo: 'pide', texto: v.tipo === 'suma' ? 'Piden la suma de las raíces, sin hallarlas.' : v.tipo === 'producto' ? 'Piden el producto de las raíces, sin hallarlas.' : 'Piden una ecuación, armada con la suma y el producto de sus raíces.' },
        { tipo: 'datos', texto: datosT[v.tipo] },
        { tipo: 'regla', texto: reglas[v.tipo] },
        { tipo: 'cuentas', texto: c.solucion.texto, ecuacion: c.solucion.ecuacion },
        { tipo: 'sentido', texto: sentido[v.tipo] },
      ],
      respuesta: [c.opciones[0].texto],
      _v: v,
    };
  }

  // Ejemplos de la idea 6. Cuentas rehechas aparte (cuentas-ejemplos.py). Letras de nivel 3: B, D, E, C, A.
  const SIGNOS = 'Si x₁ · x₂ < 0, las raíces tienen signos opuestos; si x₁ · x₂ > 0, el mismo signo';
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'La suma',
      enunciado: ['¿Cuánto suman las raíces de x² − 9x + 14 = 0?'], datos: [DD.suma, DD.producto],
      solucion: [{ texto: 'a = 1 y b = −9. La suma es −b/a.', ecuacion: ['−(−9)/1 = 9'] }],
      respuesta: [RA('9')] },
    { nivel: 1, titulo: 'El producto',
      enunciado: ['¿Cuánto vale el producto de las raíces de x² + 3x − 10 = 0?'], datos: [DD.suma, DD.producto],
      solucion: [{ texto: 'a = 1 y c = −10. El producto es c/a, sin cambiar el signo.', ecuacion: ['−10/1 = −10'] }],
      respuesta: [RA('−10')] },
    { nivel: 1, titulo: 'Con a distinto de 1',
      enunciado: ['¿Cuánto suman las raíces de 3x² − 12x + 5 = 0?'], datos: [DD.suma, DD.producto],
      solucion: [{ texto: 'a = 3 y b = −12: se cambia el signo de b y se divide entre a.', ecuacion: ['−(−12)/3 = 12/3 = 4'] }],
      respuesta: [RA('4')] },
    { nivel: 1, titulo: 'Armar la ecuación',
      enunciado: ['¿Qué ecuación de la forma x² + bx + c = 0 tiene las raíces 2 y 7?'], datos: [DD.reconstruye],
      solucion: [{ texto: 'Las raíces suman 9 y multiplican 14.', ecuacion: ['x² − 9x + 14 = 0'] }],
      respuesta: ['x² − 9x + 14 = 0'] },
    { nivel: 1, titulo: 'Un producto con fracción',
      enunciado: ['¿Cuánto vale el producto de las raíces de 4x² + x − 6 = 0?'], datos: [DD.suma, DD.producto],
      solucion: [{ texto: 'a = 4 y c = −6.', ecuacion: ['−6/4 = −3/2'] }],
      respuesta: [RA('−3/2')] },
    { nivel: 2, titulo: 'Suma de cuadrados',
      enunciado: ['x₁ y x₂ son las raíces de x² − 5x + 3 = 0. ¿Cuánto vale x₁² + x₂²?'], datos: [DD.suma, DD.producto, DD.cuadrados],
      solucion: [{ texto: 'La suma es 5 y el producto, 3.' }, { texto: 'Se reemplaza en la identidad.', ecuacion: ['5² − 2 · 3 = 25 − 6 = ', RA('19')] }],
      respuesta: [RA('19')] },
    { nivel: 2, titulo: 'Suma de inversos',
      enunciado: ['x₁ y x₂ son las raíces de x² − 6x + 2 = 0. ¿Cuánto vale 1/x₁ + 1/x₂?'], datos: [DD.suma, DD.producto, '1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁ · x₂)'],
      solucion: [{ texto: 'La suma es 6 y el producto, 2.' }, { texto: 'Se dividen.', ecuacion: ['6/2 = ', RA('3')] }],
      respuesta: [RA('3')] },
    { nivel: 2, titulo: 'La otra raíz',
      enunciado: ['La ecuación x² − 11x + k = 0 tiene la raíz 4. ¿Cuál es la otra raíz?'], datos: [DD.suma, DD.producto],
      solucion: [{ texto: 'Las dos raíces suman −(−11)/1 = 11.' }, { texto: 'Se resta la que se conoce.', ecuacion: ['11 − 4 = ', RA('7')] }],
      respuesta: [RA('7')] },
    { nivel: 2, titulo: 'El tablero de la orden',
      enunciado: ['Un tablero rectangular tiene 34 dm de perímetro y 72 dm² de área. ¿Qué ecuación tiene por raíces su largo y su ancho?'],
      datos: [DD.reconstruye, 'Perímetro de un rectángulo: 2(largo + ancho)', 'Área de un rectángulo: largo · ancho'],
      figura: tablero(5, 3, { rects: [{ w: 5, h: 3, rotW: 'largo: ?', rotH: 'ancho: ?', dentro: '72 dm²' }], nota: 'El dibujo no está a escala' }),
      solucion: [{ texto: 'Largo + ancho es la mitad del perímetro: 34/2 = 17. Largo · ancho = 72.' }, { texto: 'Se arma la ecuación.', ecuacion: ['x² − 17x + 72 = 0'] }],
      respuesta: ['x² − 17x + 72 = 0'] },
    { nivel: 2, titulo: 'Los signos de las raíces',
      enunciado: ['Sin resolverla, ¿qué signos tienen las raíces de x² + 7x + 10 = 0?'], datos: [DD.suma, DD.producto, SIGNOS, DD.delta],
      solucion: [{ texto: 'Δ = 49 − 40 = 9 > 0: hay dos raíces reales. El producto, 10, es positivo: tienen el mismo signo.' }, { texto: 'La suma, −7, es negativa: las dos son negativas.' }],
      respuesta: ['Las dos son negativas.'] },
    { nivel: 3, titulo: 'El terreno rectangular',
      enunciado: ['Un terreno rectangular tiene 48 m de perímetro y 140 m² de área. ¿Qué ecuación tiene por raíces el largo y el ancho?'],
      alternativas: ['x² − 48x + 140 = 0', 'x² − 24x + 140 = 0', 'x² + 24x + 140 = 0', 'x² − 140x + 24 = 0', 'x² − 24x − 140 = 0'],
      datos: [DD.reconstruye, 'Perímetro de un rectángulo: 2(largo + ancho)', 'Área de un rectángulo: largo · ancho'],
      solucion: [
        { texto: 'Largo + ancho es la mitad del perímetro, 48/2 = 24, y largo · ancho es el área, 140.', ecuacion: ['x² − 24x + 140 = 0:   14 m y 10 m'] },
        { texto: ['La ', letra('A'), ' usa el perímetro como suma. La ', letra('C'), ' pone la suma con signo +.'] },
        { texto: ['La ', letra('D'), ' cruza la suma y el producto. La ', letra('E'), ' pone el producto con signo −.'] },
      ],
      respuesta: [letra('B'), ', x² − 24x + 140 = 0'] },
    { nivel: 3, titulo: 'Raíces al cuadrado',
      enunciado: ['x₁ y x₂ son las raíces de x² − 5x + 2 = 0. ¿Qué ecuación tiene por raíces x₁² y x₂²?'],
      alternativas: ['x² − 25x + 4 = 0', 'x² − 21x − 4 = 0', 'x² − 29x + 4 = 0', 'x² − 21x + 4 = 0', 'x² + 21x + 4 = 0'],
      datos: [DD.suma, DD.producto, DD.cuadrados, DD.reconstruye],
      solucion: [
        { texto: 'Nueva suma: 5² − 2 · 2 = 21. Nuevo producto: 2² = 4.', ecuacion: ['x² − 21x + 4 = 0'] },
        { texto: ['La ', letra('A'), ' toma (x₁ + x₂)² = 25 como suma de cuadrados. La ', letra('B'), ' pone el producto con signo −.'] },
        { texto: ['La ', letra('C'), ' suma 2x₁x₂ en vez de restarlo. La ', letra('E'), ' pone la suma con signo +.'] },
      ],
      respuesta: [letra('D'), ', x² − 21x + 4 = 0'] },
    { nivel: 3, titulo: 'Una raíz triple de la otra',
      enunciado: ['En x² − 8x + k = 0, una raíz es el triple de la otra. ¿Cuánto vale k?'],
      alternativas: ['2', '6', '8', '24', '12'],
      datos: [DD.suma, DD.producto],
      solucion: [
        { texto: 'Si las raíces son r y 3r, suman 4r = 8, así que r = 2 y la otra es 6.', ecuacion: ['k = 2 · 6 = 12'] },
        { texto: ['La ', letra('A'), ' da la raíz menor y la ', letra('B'), ', la mayor. La ', letra('C'), ' da la suma.'] },
        { texto: ['La ', letra('D'), ' multiplica la suma por 3.'] },
      ],
      respuesta: [letra('E'), ', k = 12'] },
    { nivel: 3, titulo: 'Raíces que se diferencian en 4',
      enunciado: ['Las raíces de x² − 10x + k = 0 se diferencian en 4. ¿Cuánto vale k?'],
      alternativas: ['40', '4', '21', '16', '25'],
      datos: [DD.suma, DD.producto],
      solucion: [
        { texto: 'Las raíces suman 10 y se diferencian en 4: la mayor es la mitad de 10 + 4, y la menor, la mitad de 10 − 4.', ecuacion: ['(10 + 4)/2 = 7', SEP, '(10 − 4)/2 = 3'] },
        { texto: 'El producto de las raíces es k.', ecuacion: ['k = 7 · 3 = 21'] },
        { texto: ['La ', letra('A'), ' multiplica 10 por 4. La ', letra('B'), ' da la diferencia.'] },
        { texto: ['La ', letra('D'), ' eleva la diferencia al cuadrado. La ', letra('E'), ' da la raíz doble, con diferencia 0.'] },
      ],
      respuesta: [letra('C'), ', k = 21'] },
    { nivel: 3, titulo: 'Raíces de signos opuestos',
      enunciado: ['La ecuación x² − 2x + k − 3 = 0 tiene raíces de signos opuestos. ¿Qué valores puede tomar k?'],
      alternativas: ['k < 3', 'k > 3', 'k < 4', 'k = 3', 'k > 4'],
      datos: [DD.producto, SIGNOS, DD.delta],
      solucion: [
        { texto: 'Signos opuestos: el producto es negativo.', ecuacion: ['k − 3 < 0  ⇒  k < 3'] },
        { texto: ['Con k < 3, Δ = 4 − 4(k − 3) = 16 − 4k es positivo. La ', letra('B'), ' pide producto positivo. La ', letra('C'), ' solo pide Δ > 0.'] },
        { texto: ['La ', letra('D'), ' da una raíz 0. La ', letra('E'), ' es el caso sin raíces reales.'] },
      ],
      respuesta: [letra('A'), ', k < 3'] },
  ];

  // «En el mundo» de la idea 6. Verificado en la web el 1 dic: la tablilla paleobabilónica AO 8862 (Louvre) trae
  // problemas de un rectángulo con la suma del largo y el ancho y el área modificada (n.º 1: l + w = 27, lw + l − w = 183;
  // n.º 2: l + w = 7, lw + l/2 + w/3 = 15), que el escriba lleva a una suma y un área y resuelve con la mitad de la suma
  // (auditoría, 1 dic: el texto decía «se conocen la suma y el área», y la tablilla no da el área sola)
  // (Høyrup, Algebra in Cuneiform, Edition Open Access 2017; mesomath, St. Lawrence University, «Old Babylonian
  // quadratic problems»). Los números (suma 16, área 63; la pregunta con 11 y 28) son propios.
  const MUNDO_6 = {
    hecho: 'Una tablilla babilónica halla un rectángulo con su suma',
    parrafos: [
      'Hace unos 3800 años, en Mesopotamia, los escribas resolvían en tablillas de arcilla problemas de campos rectangulares. En la tablilla AO 8862 del Louvre se dan la suma del largo y el ancho y el área con algo agregado; el escriba lo vuelve un rectángulo de suma y área conocidas.',
      ['Su receta toma la mitad de la suma, la eleva al cuadrado y le resta el área; la raíz de lo que queda se suma y se resta a la mitad. Con suma 16 y área 63 (números nuestros):',
        { linea: ['8² − 63 = 1   ⇒   8 + 1 = 9   y   8 − 1 = 7'] },
        'Las dos medidas son las raíces de la ecuación que arman su suma y su producto:',
        { linea: ['x² − 16x + 63 = 0'] }],
    ],
    pregunta: {
      texto: 'Si el largo y el ancho suman 11 y el área es 28, ¿qué ecuación tiene por raíces esas dos medidas?',
      opciones: [
        { id: 'c', texto: 'x² − 11x + 28 = 0', correcta: true },
        { id: 'signo', texto: 'x² + 11x + 28 = 0', error: 'TAL-SIGNO-SUMA', siFuera: 'Bien usar la suma y el producto. Pero la suma va con signo menos: las raíces de esa suman −11.' },
        { id: 'cruzada', texto: 'x² − 28x + 11 = 0', error: 'TAL-PRODUCTO', siFuera: 'Bien la forma x² − (algo)x + (algo). Pero la suma acompaña a x y el producto va solo.' },
      ],
      porque: 'Las medidas suman 11 y multiplican 28: x² − 11x + 28 = 0, con raíces 4 y 7, que suman 11 y multiplican 28.',
    },
    fuente: 'J. Høyrup, Algebra in Cuneiform (Edition Open Access, 2017): la tablilla AO 8862 del Louvre.',
    voz: 'Esto pasa de verdad: la regla tiene casi cuatro mil años.',
  };

  const vieta = {
    id: 'suma-producto',
    titulo: 'Suma y producto de raíces',
    pregunta: '¿Qué dicen los coeficientes de una cuadrática sobre sus raíces?',
    temas: ['Propiedades de las raíces'],
    pieza: 'alg-taller',
    aprendizaje: 'Las raíces de ax² + bx + c = 0 suman −b/a y multiplican c/a; con la suma y el producto se arma la ecuación.',
    actividad: 'Armar tableros y comparar sus medidas con los números de su ecuación.',
    // Lee: la orden del tablero y los nombres x₁ y x₂; no dice qué pasa con a ≠ 1 (la predicción) ni qué tablero da
    // x² − 11x + 24 (la misión).
    lee: {
      tarjetas: [
        { titulo: 'La orden del carpintero', texto: 'Una orden de trabajo pide un tablero cuyo largo y ancho suman 10 dm, con un área de 24 dm². Las medidas se borraron: solo quedan su suma y su producto.',
          pieza: 'alg-taller', dibujo: tablero(6, 4, { rects: [{ w: 6, h: 4, rotW: 'largo: ?', rotH: 'ancho: ?', dentro: '24 dm²' }], arriba: 'largo + ancho = 10 dm' }) },
        { titulo: 'Las raíces con nombre', texto: ['Las dos raíces de una cuadrática se llaman ', xs(1), ' y ', xs(2), '. Si se conocen, la ecuación se arma al revés: cada raíz da un factor.'],
          ecuacion: ['(', x, ' − ', xs(1), ')(', x, ' − ', xs(2), ') = 0'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el largo y el ancho del tablero. Compara los números de la ecuación desarrollada con la suma y con el área.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      pieza: 'alg-taller',
      consigna: 'El tablero mide largo por ancho, en dm. La ecuación (x − largo)(x − ancho) = 0 tiene por raíces esas dos medidas.',
      mision: { texto: 'Arma el tablero cuya ecuación es x² − 11x + 24 = 0.', logrado: v => [v.l, v.w].sort((p, q) => p - q).join() === '3,8', bien: 'Listo: 3 dm por 8 dm. Suman 11 y el área es 24.' },
      voz: 'Mira qué número cambia cuando agrandas un lado.',
      leyenda: [{ s: RA('largo, ancho'), t: 'las medidas en dm: las raíces' }, { s: x, t: 'la incógnita de la ecuación' }],
      controles: [
        // Al abrir, el largo es el lado mayor (lector en frío, 1 dic: «el largo, 2, queda más corto que el ancho, 5»).
        { id: 'l', etiqueta: 'Largo (dm)', color: 'c-f', min: 1, max: 9, paso: 1, inicio: 5, decimales: 0 },
        { id: 'w', etiqueta: 'Ancho (dm)', color: 'c-f', min: 1, max: 9, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => tablero(v.l, v.w, { arriba: [['área: ', null, 400], [`${v.l * v.w} dm²`, null, 700]] }),
      lectura: v => [`(x − ${v.l})(x − ${v.w}) = ${poli([1, -(v.l + v.w), v.l * v.w])}`],
      minimo: 3,
    },
    predice: {
      pregunta: ['En 2', x, '² − 10', x, ' + 12 = 0, ¿cuánto suman las dos raíces?'],
      datos: ['a = 2, b = −10, c = 12'],
      voz: 'En el juego el primer número siempre era 1. Aquí es 2.',
      pieza: 'alg-tabla',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'normaliza', texto: '10', error: 'TAL-NORMALIZA', siFuera: 'Bien cambiar el signo de −10. Sería cierto si a fuera 1, pero con a = 2 se divide: 10/2 = 5.' },
        { id: 'signo', texto: '−5', error: 'TAL-SIGNO-SUMA', siFuera: 'Bien dividir entre 2. Pero el número de x lleva la suma con el signo cambiado: −(−10)/2 = 5.' },
        { id: 'producto', texto: '6', error: 'TAL-PRODUCTO', siFuera: 'Bien dividir entre 2. Pero 6 sale de 12/2: es el producto, no la suma.' },
      ],
      dibujo: { datos: { columnas: ['a', 'b', 'c', 'suma', 'producto'], colorCol: ['o', 'o', 'o', 'f', 'f'], filas: [['2', '−10', '12', { t: '?', fuerte: true }, { t: '?', fuerte: true }]], alt: 'Coeficientes 2, −10 y 12; la suma y el producto de las raíces, por hallar' }, estado: {} },
      revelar: { datos: { columnas: ['a', 'b', 'c', 'suma', 'producto'], colorCol: ['o', 'o', 'o', 'f', 'f'], filas: [['2', '−10', '12', { t: '5', fuerte: true }, { t: '6', fuerte: true }]], pie: 'raíces 2 y 3: suman 5 y multiplican 6', alt: 'Las raíces 2 y 3 suman 5 y multiplican 6' }, estado: {} },
      coincide: 'Coincide: dividida entre 2 queda x² − 5x + 6, con raíces 2 y 3.',
      noCoincide: 'Revisemos: el 2 de adelante no cambia las raíces. Dividida entre 2 queda x² − 5x + 6, y suman 5.',
    },
    mira: {
      haz: ['Suma las dos raíces', 'Multiplica las dos raíces', 'Multiplica todo por 2'],
      pieza: 'alg-tabla',
      datos: { columnas: ['cuenta', 'raíces', 'ecuación'], colorCol: [null, 'f', 'o'], filas: [
        [{ t: 'suma' }, { t: '2 + 3 = 5', desde: 2 }, { t: 'b = −5', desde: 2 }],
        [{ t: 'producto' }, { t: '2 · 3 = 6', desde: 3 }, { t: 'c = 6', desde: 3 }],
        [{ t: 'con a = 2' }, { t: '5 y 6', desde: 4 }, { t: '10/2 y 12/2', desde: 4 }],
      ], alt: 'Suma y producto de las raíces 2 y 3, junto a b y c de x² − 5x + 6 y de 2x² − 10x + 12' },
      voz: 'Cada coeficiente guarda una cuenta de las raíces.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con las raíces 2 y 3, cada una da un factor, y los factores se multiplican.', ecuacion: ['(', x, ' − 2)(', x, ' − 3) = ', x, '² − 5', x, ' + 6'] },
        { estado: { corte: 2 }, texto: 'El número de x es la suma de las raíces con el signo cambiado.', ecuacion: [RA('2 + 3'), ' = 5 = −(−5)'] },
        { estado: { corte: 3 }, texto: 'El número suelto es el producto de las raíces.', ecuacion: [RA('2 · 3'), ' = 6'] },
        { estado: { corte: 4 }, texto: 'Multiplicar todo por 2 no cambia las raíces, pero sí a, b y c: se divide entre a.', ecuacion: ['2', x, '² − 10', x, ' + 12:   ', { frac: ['10', '2'] }, ' = 5', SEP, { frac: ['12', '2'] }, ' = 6'] },
      ],
    },
    regla: {
      texto: 'Las dos raíces de una ecuación cuadrática, con a ≠ 0, suman −b/a y multiplican c/a. Con la suma s y el producto p se arma la ecuación que las tiene por raíces, la de la segunda línea.',
      ecuacion: [xs(1), ' + ', xs(2), ' = ', { frac: [['−', CO('b')], CO('a')] }, SEP, xs(1), ' · ', xs(2), ' = ', { frac: [CO('c'), CO('a')] }, '   ·   ', x, '² − s', x, ' + p = 0'],
      condicion: 'a ≠ 0, y una raíz doble se cuenta dos veces. No hace falta calcular las raíces. La ecuación armada con s y p tiene a = 1. Si el producto es negativo, las raíces tienen signos opuestos.',
      voz: 'Primero divide entre a; después lee la suma y el producto.',
      dibujo: TB({ columnas: ['de las raíces', 'se lee en la ecuación'], colorCol: ['f', 'o'], filas: [['suma', '−b/a'], ['producto', 'c/a']], alt: 'La suma de las raíces es −b/a; el producto es c/a' }),
    },
    mundo: MUNDO_6,
    resuelve: { generar: s => resuelve6(s) },
    ahoraTu: {
      voz: 'Mira si a vale 1 antes de leer la suma y el producto.',
      generar(s) { const r = azar(s + 79); return conCuatro(TIPOS6[s % 4], r); },
    },
  };

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la incógnita (lo que pesa una caja, una edad, un ancho); x₁ y x₂ son las dos raíces de una cuadrática',
    a: 'el coeficiente de x² en ax² + bx + c = 0 (en ax + b = 0, el número que multiplica a x)',
    b: 'el coeficiente de x en ax² + bx + c = 0 (en ax + b = 0, el número suelto)',
    c: 'el término independiente de ax² + bx + c = 0',
    'Δ': 'el discriminante, b² − 4ac',
    k: 'un número por hallar en un enunciado',
    A: 'en la idea 2, el número de alumnos; en la idea 5, el área pedida del marco, en dm²',
    C: 'el número de computadoras', M: 'el número de mesas',
    h: 'lo que se suma a x dentro de un cuadrado, como en (x + h)²',
    u: 'lo que va al cuadrado en u² = d', d: 'el número al que es igual un cuadrado en u² = d',
    m: 'un número de una identidad, como en (x + m)(x + n)', n: 'un número de una identidad, como en (x + m)(x + n)',
    s: 'la suma de las dos raíces', p: 'el producto de las dos raíces',
  };
  // Historia (fuentes: Wikipedia, «Ars Magna (Cardano book)», y la nota de la MAA sobre Cardano: positivas «verdaderas» y negativas «ficticias»; verificado el 1 dic).
  const HISTORIA = {
    texto: 'En 1545, Cardano publicó métodos para resolver ecuaciones y escribió también las soluciones negativas, pero las llamó «ficticias»: le parecían respuestas que no servían. Pasaron siglos hasta que se aceptó que una ecuación tiene todas sus soluciones, positivas o no, y que el problema decide después cuáles usa. Por eso aquí se buscan todas y se comprueban.',
    pregunta: '¿Cómo sabes que no te falta ninguna solución?',
    fuente: { titulo: 'Ars Magna (Cardano, 1545) — Wikipedia', url: 'https://en.wikipedia.org/wiki/Ars_Magna_(Cardano_book)' },
  };
  const GLOSARIO = [
    // Idea 1: ecuación, incógnita, solución y coeficiente. Ninguno dice cuántas soluciones tiene 2x + 5 = 2x + 9 (la
    // predicción) ni qué se quita en la misión.
    { termino: 'ecuación', formas: ['ecuación', 'ecuaciones'], def: 'Igualdad con una letra desconocida, que puede ser verdadera para unos valores de la letra y falsa para otros.',
      simple: 'Dos cuentas con un signo igual y un número escondido.', ver: ['solución', 'incógnita'],
      ejemplos: ['3x + 4 = x + 12 es una ecuación.', 'x + 1 = 7 solo es verdadera con x = 6.', '2 + 3 = 5 no lo es: no tiene letra.'] },
    { termino: 'incógnita', formas: ['incógnita', 'incógnitas'], def: 'La letra cuyo valor se busca al resolver una ecuación.',
      simple: 'El número que todavía no conoces.', ver: ['ecuación'],
      ejemplos: ['En 5x = 35, la incógnita es x.', 'Lo que pesa una caja cerrada.', 'La edad de una persona hoy.'] },
    { termino: 'solución', formas: ['solución', 'soluciones'], def: 'Cada valor que, puesto en lugar de la letra, hace verdadera la igualdad.',
      simple: 'Un número que, al probarlo, hace que los dos lados den lo mismo.', ver: ['raíz', 'ecuación'],
      ejemplos: ['x = 6 es solución de x + 1 = 7.', 'x = 2 no lo es: 2 + 1 = 3.', 'Una ecuación puede tener una, varias o ninguna.'] },
    { termino: 'coeficiente', formas: ['coeficiente', 'coeficientes'], def: 'Número que multiplica a la letra en un término.',
      simple: 'El número que va pegado a la letra.', ver: ['término independiente'],
      ejemplos: ['En 7x, el coeficiente es 7.', 'En −x, es −1.', 'En x, es 1, aunque no se escribe.'] },
    { termino: 'equilibrio', def: 'Estado de una balanza cuando sus dos platillos pesan lo mismo y la barra queda horizontal.',
      ver: ['ecuación'],
      ejemplos: ['3 cajas de 4 kg y 4 kg pesan 16 kg, igual que 1 caja y 12 kg.', 'Quitar 1 kg de cada platillo lo conserva.', 'Quitar 1 kg de un solo platillo lo rompe.'] },
    // Idea 2: plantear y exceder. Ninguno escribe la ecuación de «4 alumnos por cada computadora» (la predicción).
    { termino: 'plantear', formas: ['plantear', 'planteo', 'plantea'], def: 'Traducir el enunciado de un problema a una ecuación, diciendo antes qué número representa cada letra.',
      simple: 'Pasar una frase de palabras a una ecuación.', ver: ['incógnita'],
      ejemplos: ['«El doble de un número es 18»: 2x = 18.', '«Rosa tiene 5 soles más que Luis»: R = L + 5.', 'Antes de escribir, se dice qué es x.'] },
    { termino: 'exceder', formas: ['exceder', 'excede', 'exceden', 'excedía'], def: 'Ser mayor que otra cantidad en un número dado: con 5 de más, A = B + 5.',
      simple: 'Tener de más que otro.', ver: ['plantear'],
      ejemplos: ['12 excede a 9 en 3.', 'Si una edad excede a otra en 26, su resta es 26.', 'El que excede es el mayor.'] },
    // Idea 3: ecuación cuadrática, raíz y término independiente. Ninguno resuelve x² = 3x (la predicción).
    { termino: 'ecuación cuadrática', formas: ['ecuación cuadrática', 'ecuaciones cuadráticas', 'cuadrática', 'cuadráticas'],
      def: 'Ecuación de la forma ax² + bx + c = 0, con a ≠ 0.',
      simple: 'Una ecuación donde la incógnita sale al cuadrado.', ver: ['raíz', 'discriminante'],
      ejemplos: ['x² − 5x + 6 = 0 lo es.', 'x(x + 2) = 24 también: al multiplicar aparece x².', '2x + 1 = 0 no: no tiene x².'] },
    { termino: 'raíz', formas: ['raíz', 'raíces'], def: 'Número que, puesto en lugar de x, cumple una ecuación igualada a 0. Con √, el resultado del radical.',
      simple: 'Un número que, puesto en lugar de x, hace cero la ecuación.', ver: ['solución'],
      ejemplos: ['x² − 4 = 0 tiene las raíces −2 y 2.', '5 es raíz de x − 5 = 0.', '1 no es raíz de x² + 1 = 0: da 2.'] },
    { termino: 'término independiente', formas: ['término independiente', 'términos independientes'],
      def: 'El número que va solo, sin letra; en ax² + bx + c es la c.', simple: 'El número que va sin letra.', ver: ['coeficiente'],
      ejemplos: ['En x² − 5x + 6, es 6.', 'En 2x² + 3x, es 0.', 'En 7 − x, es 7.'] },
    // Idea 4: completar el cuadrado y fórmula general. Ninguno resuelve x² + 6x = 16 (la predicción) ni da la esquina de
    // x² + 10x (la misión).
    { termino: 'completar el cuadrado', formas: ['completar el cuadrado', 'completando el cuadrado', 'completa el cuadrado', 'completar'],
      def: 'Sumar a los dos lados lo que le falta a x² + bx para ser un cuadrado: (b/2)².',
      simple: 'Agregar la pieza que falta para tener un cuadrado entero.', ver: ['fórmula general'],
      ejemplos: ['x² + 4x + 4 = (x + 2)².', 'A x² − 2x le falta 1: x² − 2x + 1 = (x − 1)².', 'Lo que se suma a un lado, se suma al otro.'] },
    { termino: 'fórmula general', formas: ['fórmula general'], def: 'x = (−b ± √(b² − 4ac))/(2a): las raíces de ax² + bx + c = 0.',
      simple: 'Una receta que sirve para resolver cualquier cuadrática.', ver: ['completar el cuadrado', 'discriminante'],
      ejemplos: ['En x² − 3x + 2 = 0, da (3 ± 1)/2: 2 y 1.', 'Sale de completar el cuadrado con letras.', 'El ± da dos cuentas: una con + y otra con −.'] },
    // Idea 5: discriminante, raíz doble, parábola y vértice. Ninguno dice cuántas raíces tiene 2x² − 4x + 3 = 0 (la
    // predicción) ni qué área pide un solo ancho (la misión).
    { termino: 'discriminante', simbolo: 'Δ', formas: ['discriminante', 'discriminantes'], def: 'Δ = b² − 4ac en ax² + bx + c = 0: su signo dice cuántas raíces reales hay.',
      simple: 'Un número que cuenta las raíces antes de buscarlas.', ver: ['ecuación cuadrática', 'raíz doble'],
      ejemplos: ['En x² − 2x − 3 = 0: Δ = 4 + 12 = 16.', 'Es lo de adentro de la raíz de la fórmula general.', 'Se calcula con a, b y c.'] },
    { termino: 'raíz doble', formas: ['raíz doble', 'raíces dobles'], def: 'Cuando las dos raíces de una ecuación cuadrática son el mismo número: la parábola solo toca el eje x.',
      simple: 'Dos raíces que caen en el mismo número.', ver: ['raíz', 'parábola'],
      ejemplos: ['x² − 6x + 9 = (x − 3)² tiene la raíz doble 3.', 'En (x + 1)² = 0, la raíz doble es −1.', 'Pasa cuando el trinomio es un cuadrado.'] },
    { termino: 'parábola', formas: ['parábola', 'parábolas'], def: 'Curva en forma de U de y = ax² + bx + c; con a negativo, se abre hacia abajo.',
      simple: 'Una curva con forma de U.', ver: ['vértice'],
      ejemplos: ['y = x² es una parábola.', 'Sus cortes con el eje x son las raíces.', 'y = −x² se abre hacia abajo.'] },
    { termino: 'vértice', formas: ['vértice', 'vértices'], def: 'En una parábola, su punto más bajo o más alto. En un polígono, cada esquina.',
      simple: 'El punto donde la U da la vuelta.', ver: ['parábola'],
      ejemplos: ['y = x² − 2x − 3 baja hasta (1; −4).', 'En y = x², el vértice es (0; 0).', 'La parábola es simétrica respecto a su vértice.'] },
    // Idea 6: suma de raíces y producto de raíces. Ninguno dice cuánto suman las raíces de 2x² − 10x + 12 = 0 (la
    // predicción) ni qué tablero da x² − 11x + 24 (la misión).
    { termino: 'suma de raíces', formas: ['suma de raíces', 'suma de las raíces'], def: 'x₁ + x₂ para las dos raíces de una cuadrática; en ax² + bx + c = 0 vale −b/a.',
      simple: 'Lo que dan las dos raíces juntas.', ver: ['producto de raíces'],
      ejemplos: ['Las raíces 1 y 4 suman 5.', 'Las raíces −2 y 2 suman 0.', 'En x² − 7x + 10 = 0, suman 7.'] },
    { termino: 'producto de raíces', formas: ['producto de raíces', 'producto de las raíces'], def: 'x₁ · x₂ para las dos raíces de una cuadrática; en ax² + bx + c = 0 vale c/a.',
      simple: 'Lo que da multiplicar las dos raíces.', ver: ['suma de raíces'],
      ejemplos: ['Las raíces 1 y 4 multiplican 4.', 'Si una raíz es 0, el producto es 0.', 'En x² + x − 6 = 0, el producto es −6.'] },
  ];
  
  // ---------- Laboratorio (mesas sin misión) ----------
  // Mesa 1 (idea 5): la parábola con a, b y c, a = 0 incluida (deja de ser cuadrática) y a < 0 (se abre hacia abajo).
  const EJESL = { x: { min: -6, max: 6, paso: 1, cada: 2, nombre: 'x', decimales: 0, color: 'f' }, y: { min: -10, max: 10, paso: 2, cada: 2, nombre: 'y', decimales: 0 } };
  const cuantas = d => (d > 0 ? 'dos raíces reales' : d === 0 ? 'una raíz doble' : 'ninguna raíz real');
  const parabolaLibre = {
    id: 'parabola-libre', titulo: 'La parábola con a, b, c', pieza: 'ejes',
    consigna: 'En y = ax² + bx + c, prueba también a = 0 y a negativo. Los puntos marcan las raíces.',
    controles: [
      { id: 'a', etiqueta: 'a', color: 'c-o', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'b', color: 'c-o', min: -5, max: 5, paso: 1, inicio: -2, decimales: 0 },
      { id: 'c', etiqueta: 'c', color: 'c-o', min: -5, max: 5, paso: 1, inicio: -3, decimales: 0 },
    ],
    dibujo: v => {
      const rs = v.a ? raices(v.a, v.b, v.c) : v.b ? [-v.c / v.b] : [];
      return { datos: Object.assign({}, EJESL, {
        curvas: [{ puntos: curva(z => v.a * z * z + v.b * z + v.c, -6, 6, -10, 10), color: null }],
        puntos: rs.map(z => ({ x: z, y: 0, color: 'f', rotulo: f(z, 1) })),
        alt: `Gráfica de y = ${poli([v.a, v.b, v.c])}: ${rs.length} cortes con el eje x`,
      }), estado: {} };
    },
    lectura: v => {
      if (!v.a) return [`${poli([v.b, v.c])} = 0: sin x², `, v.b ? 'una raíz' : v.c ? 'ninguna raíz' : 'todo número'];
      const d = v.b * v.b - 4 * v.a * v.c;
      return [D, ` = ${f(d)}: ${cuantas(d)}`];
    },
    invitaciones: [
      { texto: 'Haz que la parábola toque el eje x en un solo punto.', logrado: v => v.a !== 0 && raices(v.a, v.b, v.c).length === 1, bien: 'Δ = 0: las dos raíces se juntaron en el vértice.' },
      { texto: 'Consigue una parábola que se abra hacia abajo y no corte el eje x.', logrado: v => v.a < 0 && raices(v.a, v.b, v.c).length === 0, bien: 'Queda toda bajo el eje: ningún número real la hace cero.' },
      { texto: 'Haz que las dos raíces sean opuestas, como −2 y 2.', logrado: v => { const rs = v.a ? raices(v.a, v.b, v.c) : []; return rs.length === 2 && Math.abs(rs[0] + rs[1]) < 1e-9; }, bien: 'Con b = 0 suman cero: la parábola es simétrica respecto del eje y.' },
      { texto: 'Con a = 0, haz que ningún número sea solución.', logrado: v => v.a === 0 && v.b === 0 && v.c !== 0, bien: 'Queda c = 0 con c distinto de cero: falso para todo x.' },
    ],
  };
  // Mesa 2 (idea 1): cada lado de ax + b = cx + d es una recta; la solución es donde se cruzan.
  const EJESR = { x: { min: -6, max: 6, paso: 1, cada: 2, nombre: 'x', decimales: 0, color: 'f' }, y: { min: -12, max: 12, paso: 4, nombre: 'y', decimales: 0 } };
  const cruceX = v => (v.d - v.b) / (v.a - v.c);
  const dosLados = {
    id: 'dos-lados', titulo: 'Cada lado es una recta', pieza: 'ejes',
    consigna: 'La recta entera es el lado izquierdo y la punteada, el derecho. Donde se cruzan está la solución.',
    controles: [
      { id: 'a', etiqueta: 'a (izquierda)', min: -3, max: 3, paso: 1, inicio: 3, decimales: 0 },
      { id: 'b', etiqueta: 'b (izquierda)', min: -6, max: 6, paso: 1, inicio: 4, decimales: 0 },
      { id: 'c', etiqueta: 'c (derecha)', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'd', etiqueta: 'd (derecha)', min: -6, max: 6, paso: 1, inicio: -2, decimales: 0 },
    ],
    dibujo: v => {
      const cruza = v.a !== v.c, xs0 = cruza ? cruceX(v) : null, ys = cruza ? v.a * xs0 + v.b : null;
      return { datos: Object.assign({}, EJESR, {
        curvas: [
          { puntos: curva(z => v.a * z + v.b, -6, 6, -12, 12, 2), color: null },
          { puntos: curva(z => v.c * z + v.d, -6, 6, -12, 12, 2), color: null, discontinua: true },
        ],
        puntos: cruza && Math.abs(xs0) <= 6 && Math.abs(ys) <= 12 ? [{ x: xs0, y: ys, color: 'f', guias: true }] : [],
        alt: `Rectas y = ${poli([v.a, v.b])} y y = ${poli([v.c, v.d])}: ${cruza ? `se cruzan en x = ${f(xs0, 2)}` : v.b === v.d ? 'son la misma recta' : 'son paralelas'}`,
      }), estado: {} };
    },
    lectura: v => {
      const ec = `${poli([v.a, v.b])} = ${poli([v.c, v.d])}`;
      if (v.a !== v.c) return [`${ec}: `, X(`x = ${f(cruceX(v), 2)}`)];
      return [`${ec}: ${v.b === v.d ? 'todo número' : 'sin solución'}`];
    },
    invitaciones: [
      { texto: 'Haz que las rectas no se crucen: la ecuación queda sin solución.', logrado: v => v.a === v.c && v.b !== v.d, bien: 'Paralelas: misma inclinación, distinto corte. Nunca valen lo mismo.' },
      { texto: 'Junta las dos rectas en una sola.', logrado: v => v.a === v.c && v.b === v.d, bien: 'Los dos lados son iguales siempre: todo número es solución.' },
      { texto: 'Haz que se crucen justo en x = 2.', logrado: v => v.a !== v.c && cruceX(v) === 2, bien: 'En x = 2 los dos lados dan lo mismo. Compruébalo en la lectura.' },
    ],
  };
  // Mesa 3 (idea 6): elige las dos raíces; la lectura da la ecuación desarrollada.
  const EJES6 = { x: { min: -5, max: 6, paso: 1, nombre: 'x', decimales: 0, color: 'f' }, y: { min: -8, max: 10, paso: 2, nombre: 'y', decimales: 0 } };
  const MIN_PRODUCTO = Math.min(...[-3, -2, -1, 0, 1, 2, 3, 4].flatMap(p => [-3, -2, -1, 0, 1, 2, 3, 4].map(q => p * q)));
  const raicesLibres = {
    id: 'raices-libres', titulo: 'Elige las dos raíces', pieza: 'ejes',
    consigna: 'Elige x₁ y x₂. La parábola y = (x − x₁)(x − x₂) pasa por ellas; la lectura da la ecuación desarrollada.',
    controles: [
      { id: 'r1', etiqueta: 'x₁', color: 'c-f', min: -3, max: 4, paso: 1, inicio: 1, decimales: 0 },
      { id: 'r2', etiqueta: 'x₂', color: 'c-f', min: -3, max: 4, paso: 1, inicio: 3, decimales: 0 },
    ],
    dibujo: v => ({ datos: Object.assign({}, EJES6, {
      curvas: [{ puntos: curva(z => (z - v.r1) * (z - v.r2), -5, 6, -8, 10), color: null }],
      puntos: [...new Set([v.r1, v.r2])].map(z => ({ x: z, y: 0, color: 'f', rotulo: f(z) })),
      alt: `Parábola y = ${poli([1, -(v.r1 + v.r2), v.r1 * v.r2])} con raíces ${f(v.r1)} y ${f(v.r2)}`,
    }), estado: {} }),
    lectura: v => [`y = ${poli([1, -(v.r1 + v.r2), v.r1 * v.r2])}`],
    invitaciones: [
      { texto: 'Haz que el producto de las raíces sea negativo.', logrado: v => v.r1 * v.r2 < 0, bien: 'Una raíz a cada lado del cero: el número suelto queda negativo.' },
      { texto: 'Consigue que la ecuación desarrollada no tenga término en x.', logrado: v => v.r1 + v.r2 === 0, bien: 'Suma cero: la parábola queda centrada en el eje y.' },
      { texto: 'Busca el número suelto más pequeño de la mesa.', logrado: v => v.r1 * v.r2 === MIN_PRODUCTO, bien: `${MIN_PRODUCTO}: raíces lejos del cero y a lados opuestos.` },
      { texto: 'Guarda dos casos con la misma suma de raíces y distinto producto.',
        logrado: (v, guardados) => guardados.some(g => g.r1 + g.r2 === v.r1 + v.r2 && g.r1 * g.r2 !== v.r1 * v.r2) && guardados.some(g => g.r1 === v.r1 && g.r2 === v.r2),
        bien: 'El vértice queda en la misma vertical; sube o baja con el producto.' },
    ],
  };
  // Mesa 0 (Mesa 7, 22 dic 2026; docs/3d.md): cuatro ecuaciones hechas objeto. Los números salen de nucleo/ecuacion3d.js.
  const e3 = v => (typeof module === 'object' && module.exports ? require('../../../nucleo/ecuacion3d.js') : self.Ecuacion3D).escena(v);
  const mismo3 = (p, q) => p.caso === q.caso && p.x === q.x && p.N === q.N;
  const ecuacion3d = {
    id: 'ecuacion-3d', titulo: 'Cuatro ecuaciones que se tocan', pieza: 'alg-ecuacion-3d',
    consigna: 'Elige un objeto y busca el x que cumple su ecuación. El chorro va en cámara lenta. Gira la figura con el dedo.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'bandeja', texto: 'Bandeja' }, { valor: 'chorro', texto: 'Chorro' }, { valor: 'balanza', texto: 'Balanza' }, { valor: 'patio', texto: 'Patio' }], inicio: 'bandeja' },
      { id: 'x', etiqueta: 'x', color: 'c-f', min: 1, max: 8, paso: 0.5, inicio: 4, decimales: 1 },
      { id: 'N', etiqueta: 'N', color: 'c-o', min: 3, max: 18, paso: 1, inicio: 9, decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.2, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: e3(v).datos, estado: {} }),
    lectura: v => {
      const r = e3(v), q = f(Math.abs(r.dif)), litros = q === '1' ? 'litro' : 'litros', verbo = (uno, varios) => (q === '1' ? uno : varios);
      if (r.caso === 'bandeja') return !r.sirve ? ['Con x = ', X(f(v.x)), ' no queda base para la bandeja'] : ['(', X(f(v.x)), ` − 2)² = ${f(r.izq)}: `, r.cumple ? 'se llena justo' : r.dif < 0 ? `${verbo('se derrama', 'se derraman')} ${q} ${litros}` : `sobra lugar para ${q} ${litros}`];
      if (r.caso === 'chorro') return [X(f(v.x)), ' · (8 − ', X(f(v.x)), `) = ${f(r.izq)}: el chorro pasa `, r.cumple ? 'por el aro' : `${q} dm ${r.dif < 0 ? 'debajo' : 'encima'}`];
      if (r.caso === 'balanza') return [`3x + 2 = ${f(r.izq)}; x + ${f(v.N)} = ${f(r.der)}: `, r.cumple ? 'en equilibrio' : `${r.dif < 0 ? verbo('falta', 'faltan') : verbo('sobra', 'sobran')} ${q} kg`];
      return [`x² + 2x = ${f(r.izq)}: `, r.cumple ? 'justo lo pedido' : `${r.dif < 0 ? verbo('falta', 'faltan') : verbo('sobra', 'sobran')} ${q} m²`];
    },
    invitaciones: [
      { texto: 'Guarda dos valores de x en que el chorro cruce la misma cinta.',
        logrado: (v, gs) => v.caso === 'chorro' && e3(v).cumple && gs.some(g => mismo3(g, v)) && gs.some(g => g.caso === 'chorro' && g.N === v.N && g.x !== v.x && e3(g).cumple),
        bien: 'El chorro cruza la cinta al subir y al bajar: hay dos raíces.', pista: 'Con la cinta a 12 dm, guarda un x y busca otro al lado opuesto.' },
      { texto: 'Pon el aro donde el chorro solo toca la cinta.', logrado: v => v.caso === 'chorro' && e3(v).cumple && e3(v).delta === 0,
        bien: 'En lo más alto, las dos raíces se juntan en una raíz doble: Δ = 0.', pista: 'Busca la altura máxima del chorro.' },
      { texto: 'Haz una bandeja que se llene justo hasta el borde, sin derramar.', logrado: v => v.caso === 'bandeja' && e3(v).cumple,
        bien: 'La otra raíz de esta ecuación no sirve: con ella no queda cartón para la base.', pista: 'La base mide x − 2 por lado, y la bandeja, 1 dm de alto.' },
      { texto: 'Equilibra la balanza.', logrado: v => v.caso === 'balanza' && e3(v).cumple,
        bien: 'Al quitar lo mismo de los dos platillos quedan 2 bolsas contra N − 2 kg.', pista: 'Mira qué queda en cada platillo al final de la animación.' },
      { texto: 'En el patio, haz que las losetas calcen con el marco naranja.', logrado: v => v.caso === 'patio' && e3(v).cumple,
        bien: 'La esquina de 1 m² completa el cuadrado: (x + 1)² = N + 1.', pista: 'Prueba con un N que, al sumarle 1, sea un cuadrado, como 15.' },
    ],
  };
  const LAB = [ecuacion3d, parabolaLibre, dosLados, raicesLibres];
  const IDEAS = [primerGrado, planteo, dividirX, completarCuadrado, discriminante, vieta];
  const LAB_IDEAS = { 'ecuacion-3d': ['completar-cuadrado'], 'parabola-libre': ['discriminante'], 'dos-lados': ['balanza'], 'raices-libres': ['suma-producto'] };
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (etapa-delegada,
  // reglas 8 y 15; regla resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · k: el
  // resto entre 4 y entre 5 no cambia). La prueba propia lo comprueba en 400 semillas.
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
    unidad: 'algebra.ecuaciones-lineales-y-cuadraticas',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/balanza.js', '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-taller.js', '/nucleo/ecuacion3d.js', '/nucleo/kit/piezas/alg-ecuacion-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/contenido/escenas/algebra/ecuaciones-lineales-y-cuadraticas.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
  };
});
