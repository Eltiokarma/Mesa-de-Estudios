/*
 * Generador «Transformaciones y series trigonométricas»: la práctica de las seis ideas de
 * trigonometria.transformaciones-trigonometricas (contenido/teoria/trigonometria/transformaciones-trigonometricas.js).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['trig-transformaciones']) y
 * en Node (require). No usa ningún motor: los valores salen de los ángulos notables, escritos como números exactos.
 *
 * Propuesta: docs/etapa17/propuesta-trigonometria.md §7 (Gerson delegó el criterio).
 * Los casos son los mismos constructores de «Ahora tú» de la unidad (copiados aquí con herramienta: la teoría no se carga en
 * la pantalla de práctica). Decisión 11 de la propuesta: una sola fuente de casos, con otras semillas.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   flechas-rombo     sp-forma (1) qué producto es · sp-valor (2) valor exacto con notables · sp-factor (3) tres términos
 *   restas-producto   rp-forma (1) · rp-valor (2) · rp-orden (3) la resta con el ángulo menor adelante y su signo
 *   cocientes         co-tan (1) sumas entre sumas · co-mixto (2) restas y sumas · co-dominio (3) dónde no existe
 *   producto-suma     ps-forma (1) · ps-valor (2) · ps-reduce (3) abrir y cancelar
 *   cadena-flechas    su-cuenta (1) términos o ángulo medio · su-formula (2) · su-valor (3) sumas que dan valores notables
 *   doblar-y-doblar   pr-forma (1) · pr-valor (2) · pr-examen (3) en radianes o con el seno de ayuda puesto
 *
 * Colores de la unidad (§6 de la propuesta): los ángulos en carmín (ang, h), la respuesta en violeta (pide, f); sin verde.
 * Datos: las fórmulas de la idea y los valores notables; nunca el paso hecho ni la respuesta.
 * Errores: TR16 es de docs/investigacion/trigonometria-ideas-erroneas.md (parcial); PROD-EXACTO, TT-01 de Weber (2005)
 * (parcial, docs/investigacion/etapas-17-20/…); los TRF-*, PS-*, SUM-* y PROD-* son hipótesis de aula.
 * Cuentas comprobadas aparte con plantillas/trig-transformaciones/juez.js (no usa este generador ni la unidad): casos.json
 * y generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-transformaciones';
  const Kit = { formatear: P.formatear };

  // ======================= Copiado de la unidad (herramienta: SCRATCH/extraer.js) =======================
  // ======================= Ayudas (Etapa 17) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180;
  const S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g));
  const fx = (v, d = 2) => Kit.formatear(Math.abs(v) < 5e-10 ? 0 : v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const par = t => (String(t).startsWith('−') ? `(${t})` : String(t));
  // Números exactos (n/d)·√r, con r sin cuadrados: los valores notables y sus productos.
  function EX(n, d = 1, r = 1) {
    if (n === 0) return { n: 0, d: 1, r: 1 };
    let k = 1;
    for (let p = 2; p * p <= r; p++) while (r % (p * p) === 0) { r /= p * p; k *= p; }
    n *= k; if (d < 0) { n = -n; d = -d; }
    const m = mcd(n, d);
    return { n: n / m, d: d / m, r };
  }
  const exM = (...xs) => xs.reduce((a, b) => EX(a.n * b.n, a.d * b.d, a.r * b.r));
  const exV = a => a.n / a.d * Math.sqrt(a.r);
  const exT = a => (a.n === 0 ? '0' : `${a.n < 0 ? '−' : ''}${Math.abs(a.n) === 1 && a.r > 1 ? '' : Math.abs(a.n)}${a.r > 1 ? '√' + a.r : ''}${a.d > 1 ? '/' + a.d : ''}`);
  const exN = a => EX(-a.n, a.d, a.r);
  // El valor exacto de sen o cos en un ángulo notable (múltiplo de 30° o de 45°); null si no lo es.
  function NOT(fn, g) {
    const v = (fn === 'sen' ? S : C)(g), s = v < 0 ? -1 : 1, a = Math.abs(v), es = w => Math.abs(a - w) < 1e-9;
    return es(0) ? EX(0) : es(0.5) ? EX(s, 2) : es(Math.SQRT2 / 2) ? EX(s, 2, 2) : es(Math.sqrt(3) / 2) ? EX(s, 2, 3) : es(1) ? EX(s) : null;
  }
  const otra = fn => (fn === 'sen' ? 'cos' : 'sen');
  const nx = k => (k === 1 ? 'x' : `${k}x`);
  function azar(sem) {
    let q = (sem * 2654435761 + 1717171) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja). Cada distractor es
  // [id, texto, código de error, explicación]. Cada error cambia un solo rasgo de la correcta: si entraran todos, la
  // correcta sería la «central» (la más parecida a todas) y se adivinaría por la forma. Por eso se eligen 3 o 4 con los
  // que no lo es (la misma medida que nucleo/probar-generador.js, «fugas»); la elección depende solo de los textos.
  const trozos = t => String(t).replace(/[()[\]]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  const esCentral = ts => { const sc = ts.map(a => ts.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc[0] === m && sc.filter(x => x === m).length === 1; };
  // Valor de un texto numérico en grados («2 sen 60° cos 40°», «(√3 + 1)/4», «sen 80° / 8»); NaN si lleva letras. Solo
  // sirve para que la correcta no quede casi siempre como la mayor o la menor; las cuentas se comprueban aparte (juez.js).
  function valorTxt(t) {
    if (/[xαβπ…]/.test(t)) return NaN;
    const s = String(t).replace(/−/g, '-').replace(/\s+/g, ''); let i = 0;
    const FN = { sen: S, cos: C, tan: g => S(g) / C(g), cot: g => C(g) / S(g) };
    const numero = () => { const m = /^\d+(?:,\d+)?/.exec(s.slice(i)); if (!m) throw new Error('número'); i += m[0].length; return parseFloat(m[0].replace(',', '.')); };
    function factor() {
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error(')'); i++; return v; }
      if (s[i] === '√') { i++; return Math.sqrt(numero()); }
      const f = /^(sen|cos|tan|cot)(²)?/.exec(s.slice(i));
      if (f) {
        i += f[0].length; let g;
        if (s[i] === '(') { i++; g = expr(); if (s[i] === '°') i++; if (s[i] !== ')') throw new Error(')'); i++; } else { g = numero(); if (s[i] !== '°') throw new Error('°'); i++; }
        const v = FN[f[1]](g); return f[2] ? v * v : v;
      }
      return numero();
    }
    function term() { let v = factor(); for (;;) { if (s[i] === '·') { i++; v *= factor(); } else if (s[i] === '/') { i++; v /= factor(); } else if (i < s.length && /[\d(√sct]/.test(s[i])) v *= factor(); else return v; } }
    function expr() { let v = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; v = o === '+' ? v + term() : v - term(); } return v; }
    try { const v = expr(); return i === s.length && Number.isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  }
  const esExtremo = ts => { const v = ts.map(valorTxt); return v.every(Number.isFinite) && (v[0] === Math.max(...v) || v[0] === Math.min(...v)); };
  function opcionesTR(correcta, distractores) {
    const vistos = new Set([correcta]), ds = [];
    for (const d of distractores) {
      if (!d || d[1] === null || d[1] === undefined || vistos.has(d[1])) continue;
      vistos.add(d[1]);
      ds.push({ id: d[0], texto: d[1], error: d[2], siFuera: d[3] });
    }
    const combos = [];
    for (const k of [4, 3]) { const rec = (i, act) => { if (act.length === k) { combos.push(act); return; } for (let j = i; j < ds.length; j++) rec(j + 1, act.concat([ds[j]])); }; rec(0, []); }
    const sinFuga = c => !esCentral([correcta, ...c.map(d => d.texto)]), ambos = combos.filter(c => sinFuga(c) && !esExtremo([correcta, ...c.map(d => d.texto)]));
    const buenos = ambos.length ? ambos : combos.filter(sinFuga);
    let h = 7; for (const ch of correcta + ds.map(d => d.texto).join('|')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const elegidos = buenos.length ? buenos[h % buenos.length] : ds.slice(0, 4);
    return [{ id: 'c', texto: correcta, correcta: true }, ...ds.filter(d => elegidos.includes(d))];
  }
  // Valores notables que van en Datos.
  const DN = {
    not: 'sen 30° = cos 60° = 1/2; sen 45° = cos 45° = √2/2; sen 60° = cos 30° = √3/2.',
    ejes: 'sen 90° = 1, cos 90° = 0, sen 180° = 0 y cos 180° = −1.',
    par: 'cos(−x) = cos x y sen(−x) = −sen x.',
    sup: 'sen(180° − x) = sen x y cos(180° − x) = −cos x.',
    cof: 'cos x = sen(90° − x) y sen x = cos(90° − x).',
    semis: 'Semisuma: la mitad de la suma de dos ángulos. Semidiferencia: la mitad de su resta.',
  };
  // ======================= Idea 1: suma a producto =======================
  // Cambia: el ángulo β de la canastilla Q (P queda en 30°). · Permanece: la rueda de radio 1 y la canastilla P.
  // · Progresa: el punto medio M, que se mete en la rueda cuando Q se aleja de P. · Se reserva: dos pares con la misma
  // semisuma (la predicción): P no se mueve, así que el juego no los deja comparar. · Debe verse: que la suma de las dos
  // alturas es el doble de la altura de M.
  const NOM = { sen: 'seno', cos: 'coseno' }, NOMS = { sen: 'senos', cos: 'cosenos' };
  const D1 = {
    sp: 'sen α + sen β = 2 sen((α + β)/2) cos((α − β)/2).',
    cp: 'cos α + cos β = 2 cos((α + β)/2) cos((α − β)/2).',
    fc: 'Factor común: ab + a = a(b + 1).',
  };
  const fD1 = fn => (fn === 'sen' ? D1.sp : D1.cp);
  // ---------- «Ahora tú» de la idea 1 ----------
  // A (nivel 1): qué producto es. Errores: TR16, TRF-CRUCE, TRF-SIN-DOS, TRF-SIN-MITAD.
  function casoForma1(rr) {
    const fn = rr.uno(['sen', 'cos']), s = 10 * rr.ent(3, 8), d = 10 * rr.ent(1, 3);
    if (s === d || s + d === 90 || s === 90) return null;   // con esos ángulos dos opciones valdrían lo mismo
    const a = s + d, b = s - d, ok = `2 ${fn} ${s}° cos ${d}°`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${a}° + ${fn} ${b}°?`], datos: [fD1(fn)],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${a + b}°`, 'TR16', `Sumaste los ángulos: ${a}° + ${b}° = ${a + b}°. Eso serviría si el ${NOM[fn]} de una suma fuera la suma de los ${NOMS[fn]}, y no lo es: faltan el 2 y el segundo factor.`],
        ['cruce', fn === 'sen' ? `2 cos ${s}° sen ${d}°` : `2 sen ${s}° sen ${d}°`, 'TRF-CRUCE', fn === 'sen'
          ? 'La semisuma y la semidiferencia están bien. Pero en una suma de senos, el seno lleva la semisuma y el coseno, la semidiferencia.'
          : 'La semisuma y la semidiferencia están bien. Pero en una suma de cosenos los dos factores son cosenos; dos senos salen de una resta.'],
        ['sindos', `${fn} ${s}° cos ${d}°`, 'TRF-SIN-DOS', `Los ángulos y las razones están bien. Falta el 2: la suma de dos ${fn === 'sen' ? 'alturas' : 'avances'} es el doble de ${fn === 'sen' ? 'la altura' : 'el avance'} del punto medio.`],
        ['sinmitad', `2 ${fn} ${a + b}° cos ${a - b}°`, 'TRF-SIN-MITAD', `Las razones y el 2 están bien. Falta sacar la mitad: van la semisuma, ${s}°, y la semidiferencia, ${d}°, no la suma ni la resta enteras.`],
      ]),
      solucion: { texto: 'Se sacan la semisuma y la semidiferencia, y se ponen en la fórmula.', ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`, SEP, `${fn} ${a}° + ${fn} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Los ítems tt-01 de la prueba del curso no salen. Errores: TRF-SIN-DOS, TRF-CRUCE, TR16, TRF-SIGNO.
  const PARES_N = [[105, 15], [75, 15], [165, 75], [165, 105], [195, 75], [195, 105], [255, 15], [285, 15]];
  const FUERA1 = new Set(['sen 165° + sen 105°', 'sen 195° + sen 105°']);
  const sgn = e => (e.n > 0 ? 'positivo' : 'negativo');
  function casoValor1(rr) {
    const [a, b] = rr.uno(PARES_N), fn = rr.uno(['sen', 'cos']), s = (a + b) / 2, d = (a - b) / 2, E = `${fn} ${a}° + ${fn} ${b}°`;
    if (FUERA1.has(E)) return null;
    const fs = NOT(fn, s), cd = NOT('cos', d), ok = exM(EX(2), fs, cd);
    const sinDos = exM(fs, cd), cruce = exM(EX(2), NOT(otra(fn), s), NOT('sen', d)), lineal = NOT(fn, a + b);
    return {
      pregunta: [`¿Cuánto vale ${E}?`], datos: [fD1(fn), DN.not, DN.sup],
      opciones: opcionesTR(exT(ok), [
        ['sindos', exT(sinDos), 'TRF-SIN-DOS', `Los valores notables están bien: ${fn} ${s}° · cos ${d}° da ${exT(sinDos)}. Falta el 2 de la fórmula.`],
        ['cruce', exT(cruce), 'TRF-CRUCE', `La semisuma, ${s}°, y la semidiferencia, ${d}°, están bien. Pero cruzaste las razones: 2 ${otra(fn)} ${s}° sen ${d}° da ${exT(cruce)}.`],
        ['lineal', exT(lineal), 'TR16', `Sumaste los ángulos: ${fn} ${a + b}° = ${exT(lineal)}. Una suma de ${NOMS[fn]} no es el ${NOM[fn]} de la suma de los ángulos.`],
        ['signo', exT(exN(ok)), 'TRF-SIGNO', `El tamaño está bien. Revisa los signos: ${fn} ${s}° es ${sgn(fs)} y cos ${d}° es ${sgn(cd)}; su producto es ${sgn(ok)}.`],
      ]),
      solucion: { texto: `La semisuma es ${s}° y la semidiferencia, ${d}°. Se reemplazan sus valores notables.`, ecuacion: [`2 ${fn} ${s}° cos ${d}° = 2 · ${par(exT(fs))} · ${par(exT(cd))} = `, dF(exT(ok))] },
    };
  }
  // C (nivel 3): tres términos con factor común. Errores: TR16, TRF-PROMEDIO, TRF-OLVIDA, TRF-SIN-DOS.
  const TRIOS = [[1, 3, 5], [2, 4, 6], [1, 4, 7], [2, 5, 8], [3, 5, 7], [1, 5, 9], [2, 6, 10], [3, 6, 9]];
  function casoFactor1(rr) {
    const [p, q, r] = rr.uno(TRIOS), fn = rr.uno(['sen', 'cos']), k = (r - p) / 2;
    const E = `${fn} ${nx(p)} + ${fn} ${nx(q)} + ${fn} ${nx(r)}`, ext = `2 ${fn} ${nx(q)} cos ${nx(k)}`, ok = `${fn} ${nx(q)} (1 + 2 cos ${nx(k)})`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [fD1(fn), D1.fc],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${nx(p + q + r)}`, 'TR16', `Sumaste los tres ángulos: ${nx(p)} + ${nx(q)} + ${nx(r)} = ${nx(p + q + r)}. Pero una suma de ${NOMS[fn]} no es el ${NOM[fn]} de la suma de los ángulos.`],
        ['iguales', `3 ${fn} ${nx(q)}`, 'TRF-PROMEDIO', `${nx(q)} sí es el ángulo del medio. Pero los tres términos no valen lo mismo: los dos de los extremos juntos dan ${ext}.`],
        ['olvida', ext, 'TRF-OLVIDA', `Los extremos están bien transformados. Falta sumar el término del medio, ${fn} ${nx(q)}, y sacar factor común.`],
        ['sindos', `${fn} ${nx(q)} (1 + cos ${nx(k)})`, 'TRF-SIN-DOS', `El factor común, ${fn} ${nx(q)}, está bien. Falta el 2 que deja la transformación de los extremos: ${ext}.`],
      ]),
      solucion: { texto: `Los extremos tienen semisuma ${nx(q)} y semidiferencia ${nx(k)}: dan ${ext}. Se suma el término del medio y se saca factor común.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  const D2 = {
    rs: 'sen α − sen β = 2 cos((α + β)/2) sen((α − β)/2).',
    rc: 'cos α − cos β = −2 sen((α + β)/2) sen((α − β)/2).',
  };
  const fD2 = fn => (fn === 'sen' ? D2.rs : D2.rc);
  // ---------- «Ahora tú» de la idea 2 ----------
  // A (nivel 1): qué producto es. Errores: TR16, TRF-CRUCE, TRF-SIGNO, TRF-SIN-MITAD.
  function casoForma2(rr) {
    const fn = rr.uno(['sen', 'cos']), s = 10 * rr.ent(3, 8), d = 10 * rr.ent(1, 3);
    if (s === d || s === 90) return null;
    const a = s + d, b = s - d, ok = fn === 'sen' ? `2 cos ${s}° sen ${d}°` : `−2 sen ${s}° sen ${d}°`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${a}° − ${fn} ${b}°?`], datos: [fD2(fn)],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${a - b}°`, 'TR16', `Restaste los ángulos: ${a}° − ${b}° = ${a - b}°. Eso serviría si el ${NOM[fn]} de una resta fuera la resta de los ${NOMS[fn]}, y no lo es.`],
        ['cruce', fn === 'sen' ? `2 sen ${s}° cos ${d}°` : `2 cos ${s}° cos ${d}°`, 'TRF-CRUCE', fn === 'sen'
          ? 'La semisuma y la semidiferencia están bien. Pero ese producto es el de la suma de senos; en la resta las razones se cruzan.'
          : 'La semisuma y la semidiferencia están bien. Pero ese producto es el de la suma de cosenos; en la resta salen dos senos y un menos.'],
        ['signo', fn === 'sen' ? `−2 cos ${s}° sen ${d}°` : `2 sen ${s}° sen ${d}°`, 'TRF-SIGNO', fn === 'sen'
          ? 'Las razones y los ángulos están bien. Pero el menos de adelante es de la resta de cosenos; la de senos no lo lleva.'
          : `Las razones y los ángulos están bien. Falta el menos de adelante: el coseno baja cuando el ángulo crece, y cos ${a}° es menor que cos ${b}°.`],
        ['sinmitad', fn === 'sen' ? `2 cos ${a + b}° sen ${a - b}°` : `−2 sen ${a + b}° sen ${a - b}°`, 'TRF-SIN-MITAD', `Las razones y el signo están bien. Falta sacar la mitad: van la semisuma, ${s}°, y la semidiferencia, ${d}°.`],
      ]),
      solucion: { texto: 'Se sacan la semisuma y la semidiferencia, en el orden de la resta, y se ponen en la fórmula.', ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`, SEP, `${fn} ${a}° − ${fn} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Los ítems trf-01 de la prueba del curso no salen. Errores: TRF-SIN-DOS, TRF-CRUCE, TRF-SIGNO, TR16.
  const FUERA2 = new Set(['cos 255° − cos 15°', 'cos 285° − cos 15°', 'cos 195° − cos 75°']);
  function casoValor2(rr) {
    const [a, b] = rr.uno(PARES_N), fn = rr.uno(['sen', 'cos']), s = (a + b) / 2, d = (a - b) / 2, E = `${fn} ${a}° − ${fn} ${b}°`;
    if (FUERA2.has(E)) return null;
    const f1 = NOT(otra(fn), s), sd = NOT('sen', d), k = fn === 'sen' ? EX(2) : EX(-2), ok = exM(k, f1, sd);
    const sinDos = exM(fn === 'sen' ? EX(1) : EX(-1), f1, sd), cruce = exM(EX(2), NOT(fn, s), NOT('cos', d)), lineal = NOT(fn, a - b);
    return {
      pregunta: [`¿Cuánto vale ${E}?`], datos: [fD2(fn), DN.not, DN.sup],
      opciones: opcionesTR(exT(ok), [
        ['sindos', exT(sinDos), 'TRF-SIN-DOS', `Los valores notables y el signo están bien: sin el 2, el producto da ${exT(sinDos)}. Falta el 2 de la fórmula.`],
        ['cruce', exT(cruce), 'TRF-CRUCE', `La semisuma, ${s}°, y la semidiferencia, ${d}°, están bien. Pero usaste el producto de la suma: 2 ${fn} ${s}° cos ${d}° da ${exT(cruce)}.`],
        ['signo', exT(exN(ok)), 'TRF-SIGNO', fn === 'sen'
          ? `El tamaño está bien. Revisa los signos: cos ${s}° es ${sgn(f1)} y sen ${d}° es ${sgn(sd)}; su producto es ${sgn(exM(f1, sd))}.`
          : `El tamaño está bien. Revisa los signos: sen ${s}° es ${sgn(f1)}, sen ${d}° es ${sgn(sd)} y la fórmula lleva un menos delante.`],
        ['lineal', exT(lineal), 'TR16', `Restaste los ángulos: ${fn} ${a - b}° = ${exT(lineal)}. Una resta de ${NOMS[fn]} no es el ${NOM[fn]} de la resta de los ángulos.`],
      ]),
      solucion: { texto: `La semisuma es ${s}° y la semidiferencia, ${d}°. Se reemplazan sus valores notables.`, ecuacion: [`${fn === 'sen' ? '2' : '−2'} ${otra(fn)} ${s}° sen ${d}° = ${fn === 'sen' ? '2' : '−2'} · ${par(exT(f1))} · ${par(exT(sd))} = `, dF(exT(ok))] },
    };
  }
  // C (nivel 3): la resta con el ángulo menor adelante. Errores: TRF-ORDEN, TRF-CRUCE, TRF-SIN-MITAD, TR16.
  const PARES_X = [[1, 3], [1, 5], [2, 4], [2, 6], [2, 8], [3, 5], [3, 7], [1, 7], [3, 9], [4, 6], [4, 10]];
  function casoOrden2(rr) {
    const [p, q] = rr.uno(PARES_X), fn = rr.uno(['sen', 'cos']), s = (p + q) / 2, d = (q - p) / 2;
    const ok = fn === 'sen' ? `−2 cos ${nx(s)} sen ${nx(d)}` : `2 sen ${nx(s)} sen ${nx(d)}`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${nx(p)} − ${fn} ${nx(q)}?`], datos: [fD2(fn), DN.par],
      opciones: opcionesTR(ok, [
        ['orden', fn === 'sen' ? `2 cos ${nx(s)} sen ${nx(d)}` : `−2 sen ${nx(s)} sen ${nx(d)}`, 'TRF-ORDEN', `Los ángulos y las razones están bien. Pero restaste al revés: la semidiferencia de ${nx(p)} y ${nx(q)}, en ese orden, es −${nx(d)}, y su seno cambia el signo.`],
        ['cruce', fn === 'sen' ? `−2 sen ${nx(s)} cos ${nx(d)}` : `2 cos ${nx(s)} cos ${nx(d)}`, 'TRF-CRUCE', fn === 'sen'
          ? 'El signo está bien. Pero en la resta de senos van el coseno de la semisuma y el seno de la semidiferencia.'
          : 'Ese producto es el de la suma de cosenos. En la resta van dos senos.'],
        ['sinmitad', fn === 'sen' ? `−2 cos ${nx(p + q)} sen ${nx(q - p)}` : `2 sen ${nx(p + q)} sen ${nx(q - p)}`, 'TRF-SIN-MITAD', `El signo y las razones están bien. Falta sacar la mitad: la semisuma es ${nx(s)}, no ${nx(p + q)}.`],
        ['lineal', `${fn === 'sen' ? '−' : ''}${fn} ${nx(q - p)}`, 'TR16', `Restaste los ángulos y tomaste el ${NOM[fn]}: ${fn}(${nx(p)} − ${nx(q)}) = ${fn === 'sen' ? '−' : ''}${fn} ${nx(q - p)}. Pero una resta de ${NOMS[fn]} no es el ${NOM[fn]} de la resta de los ángulos.`],
      ]),
      solucion: { texto: `La semisuma es ${nx(s)} y la semidiferencia, en el orden escrito, −${nx(d)}. El seno de un ángulo opuesto cambia el signo del producto.`, ecuacion: [`${fn} ${nx(p)} − ${fn} ${nx(q)} = `, dF(ok)] },
    };
  }
  const D3 = {
    ct: '(sen α + sen β) / (cos α + cos β) = tan((α + β)/2), si cos α + cos β ≠ 0.',
    cd: '(sen α − sen β) / (cos α + cos β) = tan((α − β)/2), si cos α + cos β ≠ 0.',
    tan: 'tan x = sen x / cos x y cot x = cos x / sen x.',
    tn: 'tan 30° = √3/3, tan 45° = 1 y tan 60° = √3.',
  };
  // ---------- «Ahora tú» de la idea 3 ----------
  // A (nivel 1): suma de senos entre suma de cosenos. Los ítems tt-02 de la prueba del curso, (11, 5) y (9, 5), no están
  // en la lista. Errores: TRF-SIN-MITAD, TRF-CRUCE, TRF-INVIERTE, TRID-REPARTE.
  const PQ3 = [[5, 1], [5, 3], [7, 1], [7, 3], [7, 5], [9, 1], [9, 3], [9, 7], [6, 2], [6, 4], [8, 2], [8, 4], [8, 6], [3, 1], [4, 2], [10, 2]];
  function casoTan3(rr) {
    const [p, q] = rr.uno(PQ3), s = (p + q) / 2, d = (p - q) / 2, ok = `tan ${nx(s)}`;
    return {
      pregunta: [`Simplifica E = (sen ${nx(p)} + sen ${nx(q)}) / (cos ${nx(p)} + cos ${nx(q)}).`], datos: [D1.sp, D1.cp, D3.tan],
      opciones: opcionesTR(ok, [
        ['sinmitad', `tan ${nx(p + q)}`, 'TRF-SIN-MITAD', `Sumaste los ángulos: ${nx(p)} + ${nx(q)} = ${nx(p + q)}. Falta sacar la mitad: la que queda es la semisuma, ${nx(s)}.`],
        ['semidif', `tan ${nx(d)}`, 'TRF-CRUCE', `La semidiferencia, ${nx(d)}, sí aparece: está en el factor cos ${nx(d)}, arriba y abajo. Pero ese es el factor que se cancela; queda la semisuma.`],
        ['invierte', `cot ${nx(s)}`, 'TRF-INVIERTE', `El ángulo está bien. Pero arriba queda sen ${nx(s)} y abajo, cos ${nx(s)}: seno entre coseno es tangente.`],
        ['reparte', `tan ${nx(p)} + tan ${nx(q)}`, 'TRID-REPARTE', 'Dividiste cada seno entre su coseno. Una fracción de sumas no se reparte así: primero se transforma cada suma en producto.'],
      ]),
      solucion: { texto: `Arriba queda 2 sen ${nx(s)} cos ${nx(d)} y abajo, 2 cos ${nx(s)} cos ${nx(d)}. Se cancela 2 cos ${nx(d)}, donde no vale cero.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // B (nivel 2): restas y sumas mezcladas. Los ítems trf-02 de la prueba del curso, (9, 3) y (11, 3) con resta de senos
  // arriba, no salen. Errores: TRF-INVIERTE, TRF-CRUCE, TRF-SIGNO, TRF-SIN-MITAD.
  function casoMixto3(rr) {
    const [p, q] = rr.uno(PQ3.concat([[11, 3], [11, 7]])), s = (p + q) / 2, d = (p - q) / 2, f = rr.ent(1, 4);
    if (f === 1 && q === 3 && (p === 9 || p === 11)) return null;
    const P = nx(p), Q = nx(q);
    const F = {
      1: [`(sen ${P} − sen ${Q}) / (cos ${P} + cos ${Q})`, 'tan', `2 cos ${nx(s)} sen ${nx(d)}`, `2 cos ${nx(s)} cos ${nx(d)}`, `2 cos ${nx(s)}`, [D2.rs, D1.cp]],
      2: [`(cos ${Q} − cos ${P}) / (sen ${P} + sen ${Q})`, 'tan', `2 sen ${nx(s)} sen ${nx(d)}`, `2 sen ${nx(s)} cos ${nx(d)}`, `2 sen ${nx(s)}`, [D2.rc, D1.sp, DN.par]],
      3: [`(cos ${P} + cos ${Q}) / (sen ${P} − sen ${Q})`, 'cot', `2 cos ${nx(s)} cos ${nx(d)}`, `2 cos ${nx(s)} sen ${nx(d)}`, `2 cos ${nx(s)}`, [D1.cp, D2.rs]],
      4: [`(sen ${P} + sen ${Q}) / (cos ${Q} − cos ${P})`, 'cot', `2 sen ${nx(s)} cos ${nx(d)}`, `2 sen ${nx(s)} sen ${nx(d)}`, `2 sen ${nx(s)}`, [D1.sp, D2.rc, DN.par]],
    }[f];
    const [E, fn, num, den, comun, datos] = F, ok = `${fn} ${nx(d)}`, inv = fn === 'tan' ? 'cot' : 'tan';
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: datos.concat([D3.tan]),
      opciones: opcionesTR(ok, [
        ['invierte', `${inv} ${nx(d)}`, 'TRF-INVIERTE', `El ángulo está bien. Pero después de cancelar queda ${fn === 'tan' ? 'seno entre coseno, que es tangente' : 'coseno entre seno, que es cotangente'}.`],
        ['semisuma', `${fn} ${nx(s)}`, 'TRF-CRUCE', `La semisuma, ${nx(s)}, sí aparece, pero en el factor ${comun}, que está arriba y abajo y se cancela. Queda la semidiferencia.`],
        ['signo', `−${ok}`, 'TRF-SIGNO', f === 2 || f === 4
          ? `Bien que la resta de cosenos lleva un menos. Pero aquí está escrita con el ángulo menor adelante: la semidiferencia es negativa y los dos menos se van.`
          : 'Las razones y el ángulo están bien. Pero aquí no hay ningún menos: la resta de senos no lo lleva.'],
        ['sinmitad', `${fn} ${nx(p - q)}`, 'TRF-SIN-MITAD', `Restaste los ángulos: ${P} − ${Q} = ${nx(p - q)}. Falta sacar la mitad: la semidiferencia es ${nx(d)}.`],
      ]),
      solucion: { texto: `Arriba queda ${num} y abajo, ${den}. Se cancela ${comun}, donde no vale cero.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // C (nivel 3): dónde no existe el cociente. Errores: TRF-CERO-ARRIBA, TRF-DOMINIO.
  function casoDominio3(rr) {
    const [p, q] = rr.uno([[5, 1], [7, 3], [9, 5], [6, 2], [8, 4], [7, 1], [9, 3], [10, 2], [8, 2], [4, 2], [3, 1]]), s = (p + q) / 2, d = (p - q) / 2;
    if (90 % d) return null;
    const ok = 90 / d, den = g => C(p * g) + C(q * g), num = g => S(p * g) + S(q * g);
    const cands = [[0, 'TRF-CERO-ARRIBA'], [180 / s, 'TRF-CERO-ARRIBA'], [ok / 2, 'TRF-DOMINIO'], [2 * ok / 3, 'TRF-DOMINIO'], [ok + 15, 'TRF-DOMINIO'], [ok - 15, 'TRF-DOMINIO'], [10, 'TRF-DOMINIO']]
      .filter(([g]) => Number.isInteger(g) && g >= 0 && g <= 180 && g !== ok && Math.abs(den(g)) > 1e-6);
    return {
      pregunta: [`¿En cuál de estos ángulos no existe E = (sen ${nx(p)} + sen ${nx(q)}) / (cos ${nx(p)} + cos ${nx(q)})?`],
      datos: [D1.cp, 'Un cociente existe solo si su denominador no vale cero.', 'cos 90° = 0.'],
      opciones: opcionesTR(`${ok}°`, cands.map(([g, cod], i) => [`g${i}`, `${g}°`, cod, Math.abs(num(g)) < 1e-9
        ? `En ${g}° el numerador sí vale cero, pero el denominador no: vale ${fx(den(g))}. Cero entre un número que no es cero da 0, y E existe.`
        : `En ${g}° el denominador vale unos ${fx(den(g))}, que no es cero: E existe. Hay que buscar dónde se anula cos ${nx(s)} o cos ${nx(d)}.`])),
      solucion: { texto: `El denominador es 2 cos ${nx(s)} cos ${nx(d)}. En ${ok}°, cos ${nx(d)} es cos 90°, que vale cero: ahí E no existe.`, ecuacion: ['x = ', dH(`${ok}°`)] },
    };
  }
  const D4 = {
    sc: '2 sen α cos β = sen(α + β) + sen(α − β).',
    cc: '2 cos α cos β = cos(α + β) + cos(α − β).',
    ss: '2 sen α sen β = cos(α − β) − cos(α + β).',
  };
  // La suma de dos números exactos, escrita: «(2 + √3)/2», «1/4», «(√6 − √2)/4».
  function exSuma(a, b) {
    if (a.n === 0) return { t: exT(b), v: exV(b) };
    if (b.n === 0) return { t: exT(a), v: exV(a) };
    if (a.r === b.r) { const c = EX(a.n * b.d + b.n * a.d, a.d * b.d, a.r); return { t: exT(c), v: exV(c) }; }
    const L = a.d * b.d / mcd(a.d, b.d), na = a.n * L / a.d, nb = b.n * L / b.d, g = mcd(mcd(na, nb), L);
    const u = na / g, w = nb / g, den = L / g, ter = (k, r) => `${Math.abs(k) === 1 && r > 1 ? '' : Math.abs(k)}${r > 1 ? '√' + r : ''}`;
    const dentro = `${u < 0 ? '−' : ''}${ter(u, a.r)} ${w < 0 ? '−' : '+'} ${ter(w, b.r)}`;
    return { t: den === 1 ? dentro : `(${dentro})/${den}`, v: exV(a) + exV(b) };
  }
  const exMitad = a => EX(a.n, a.d * 2, a.r);
  // Los tres productos: [razón del primero, razón del segundo, razón del resultado, signo entre los dos términos, dato].
  const PROD = {
    sc: { f: 'sen', g: 'cos', h: 'sen', op: '+', dato: D4.sc, da: 'Seno por coseno da senos, y se suman' },
    cc: { f: 'cos', g: 'cos', h: 'cos', op: '+', dato: D4.cc, da: 'Coseno por coseno da cosenos, y se suman' },
    ss: { f: 'sen', g: 'sen', h: 'cos', op: '−', dato: D4.ss, da: 'Seno por seno da cosenos que se restan: primero el del ángulo diferencia' },
  };
  // El producto 2·f(a)·g(b) abierto con ángulos en grados: sus dos términos exactos (el segundo ya con su signo).
  function abrir(tipo, a, b) {
    const T = PROD[tipo], s = a + b, d = a - b;
    return tipo === 'ss' ? { T, s, d, t1: NOT('cos', d), t2: exN(NOT('cos', s)), txt: `cos ${par(d + '°')} − cos ${s}°` }
      : { T, s, d, t1: NOT(T.h, s), t2: NOT(T.h, d), txt: `${T.h} ${s}° + ${T.h} ${par(d + '°')}` };
  }
  // ---------- «Ahora tú» de la idea 4 ----------
  // A (nivel 1): qué suma es. Errores: PS-COPIA, PS-SIGNO, PS-CRUCE, PS-MITAD.
  function casoForma4(rr) {
    const tipo = rr.uno(['sc', 'cc', 'ss']), T = PROD[tipo], a = 10 * rr.ent(4, 8), b = 10 * rr.ent(1, 3), s = a + b, d = a - b;
    if (s === 90 || d === 90 || s + d === 180) return null;   // con cos 90° = 0 o ángulos suplementarios, dos opciones valdrían lo mismo
    const ok = tipo === 'ss' ? `cos ${d}° − cos ${s}°` : `${T.h} ${s}° + ${T.h} ${d}°`;
    return {
      pregunta: [`¿Qué ${tipo === 'ss' ? 'resta' : 'suma'} es igual a 2 ${T.f} ${a}° ${T.g} ${b}°?`], datos: [T.dato],
      opciones: opcionesTR(ok, [
        ['copia', `${T.f} ${a}° ${tipo === 'ss' ? '−' : '+'} ${T.g} ${b}°`, 'PS-COPIA', `Los ángulos ${a}° y ${b}° son los del producto. Pero un producto no es la suma de sus factores: van el ángulo suma, ${s}°, y el ángulo diferencia, ${d}°.`],
        ['signo', tipo === 'ss' ? `cos ${s}° − cos ${d}°` : `${T.h} ${s}° − ${T.h} ${d}°`, 'PS-SIGNO', tipo === 'ss'
          ? 'Los ángulos y la razón están bien. Pero el orden va al revés: primero el coseno del ángulo diferencia.'
          : `Los ángulos y la razón están bien. Pero aquí los dos términos se suman; la resta es de seno por seno.`],
        ['cruce', tipo === 'sc' ? `cos ${s}° + cos ${d}°` : tipo === 'cc' ? `sen ${s}° + sen ${d}°` : `cos ${d}° + cos ${s}°`, 'PS-CRUCE', tipo === 'sc'
          ? 'Los ángulos están bien. Pero seno por coseno da senos; los cosenos salen de coseno por coseno.'
          : tipo === 'cc' ? 'Los ángulos están bien. Pero coseno por coseno da cosenos; los senos salen de seno por coseno.'
            : 'Los ángulos y la razón están bien. Pero esa suma es la de coseno por coseno; con dos senos, los cosenos se restan.'],
        ['mitad', tipo === 'ss' ? `(cos ${d}° − cos ${s}°)/2` : `(${T.h} ${s}° + ${T.h} ${d}°)/2`, 'PS-MITAD', 'Los términos están bien. Pero el producto ya trae su 2: no hay que dividir entre 2.'],
        // Dos errores juntos (solo en la práctica, que elige entre todos; aquí no entra, porque «Ahora tú» muestra cinco).
        ['dos', tipo === 'sc' ? `cos ${s}° − cos ${d}°` : tipo === 'cc' ? `sen ${s}° − sen ${d}°` : `sen ${d}° − sen ${s}°`, 'PS-CRUCE', tipo === 'ss'
          ? 'Los ángulos y su orden están bien. Pero seno por seno da cosenos, no senos.'
          : `Los ángulos están bien. Pero ${tipo === 'sc' ? 'seno por coseno da senos' : 'coseno por coseno da cosenos'}, y los dos términos se suman.`],
      ]),
      solucion: { texto: `El ángulo suma es ${s}° y el ángulo diferencia, ${d}°. ${T.da}.`, ecuacion: [`2 ${T.f} ${a}° ${T.g} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Errores: PS-MITAD, PS-SIGNO, PS-CRUCE.
  const PARES_P = [[75, 15], [105, 15], [105, 75], [45, 15], [75, 45], [15, 75], [15, 45], [165, 15], [135, 15]];
  function casoValor4(rr) {
    const [a, b] = rr.uno(PARES_P), tipo = rr.uno(['sc', 'cc', 'ss']), con2 = rr.uno([true, false]);
    const { T, s, d, t1, t2 } = abrir(tipo, a, b), mit = x => (con2 ? x : exMitad(x)), ok = exSuma(mit(t1), mit(t2));
    const otro = con2 ? exSuma(exMitad(t1), exMitad(t2)) : exSuma(t1, t2);
    const signo = exSuma(mit(t1), mit(exN(t2)));
    const c1 = tipo === 'ss' ? NOT('sen', d) : NOT(otra(T.h), s), c2 = tipo === 'ss' ? exN(NOT('sen', s)) : NOT(otra(T.h), d), cruce = exSuma(mit(c1), mit(c2));
    if (Math.abs(ok.v) < 1e-9) return null;
    // Un distractor que vale lo mismo que la correcta u otro anterior (cos 60° + cos 30° = sen 30° + sen 60°) no entra.
    const usados = [ok.v], nuevo = x => { if (usados.some(u => Math.abs(u - x.v) < 1e-9)) return null; usados.push(x.v); return x.t; };
    const P = `${con2 ? '2 ' : ''}${T.f} ${a}° ${T.g} ${b}°`;
    return {
      pregunta: [`¿Cuánto vale ${P}?`], datos: [T.dato, DN.not, DN.ejes, DN.sup],
      opciones: opcionesTR(ok.t, [
        ['mitad', nuevo(otro), 'PS-MITAD', con2
          ? `Los términos están bien. Pero dividiste entre 2 de más: así sale ${otro.t}, y este producto ya trae su 2.`
          : `Los términos están bien: su suma da ${otro.t}. Falta dividir entre 2, porque el producto viene sin el 2.`],
        ['signo', nuevo(signo), 'PS-SIGNO', `Los ángulos ${s}° y ${d}° están bien. Revisa el signo entre los dos términos; ${T.da.toLowerCase()}.`],
        ['cruce', nuevo(cruce), 'PS-CRUCE', `Los ángulos están bien. Pero cambiaste la razón de los términos; ${T.da.toLowerCase()}.`],
        ['opuesto', nuevo(exSuma(mit(exN(t1)), mit(exN(t2)))), 'PS-SIGNO', 'El tamaño está bien. Revisa el signo de cada término con su cuadrante.'],
      ]),
      solucion: { texto: `El ángulo suma es ${s}° y el ángulo diferencia, ${d}°. ${T.da}${con2 ? '' : ', y se divide entre 2'}.`, ecuacion: [`${P} = `, dF(ok.t)] },
    };
  }
  // C (nivel 3): abrir un producto y cancelar. Errores: PS-CONFUNDE, PS-SIGNO, PS-DOBLE, TR16.
  function casoReduce4(rr) {
    const [p, q] = rr.uno([[3, 1], [4, 1], [5, 2], [5, 1], [6, 2], [5, 3], [7, 2], [6, 1], [4, 2], [7, 3]]), s = p + q, d = p - q, v = rr.ent(1, 4);
    const P = nx(p), Q = nx(q), Sx = nx(s), Dx = nx(d);
    const V = {
      1: [`2 sen ${P} cos ${Q} − sen ${Sx}`, 'sen', Dx, Sx, D4.sc, `sen ${Sx} + sen ${Dx}`],
      2: [`2 cos ${P} cos ${Q} − cos ${Dx}`, 'cos', Sx, Dx, D4.cc, `cos ${Sx} + cos ${Dx}`],
      3: [`2 sen ${P} sen ${Q} + cos ${Sx}`, 'cos', Dx, Sx, D4.ss, `cos ${Dx} − cos ${Sx}`],
      4: [`2 sen ${P} cos ${Q} − sen ${Dx}`, 'sen', Sx, Dx, D4.sc, `sen ${Sx} + sen ${Dx}`],
    }[v];
    const [E, fn, queda, sale, dato, abierto] = V, ok = `${fn} ${queda}`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [dato],
      opciones: opcionesTR(ok, [
        ['confunde', `${fn} ${sale}`, 'PS-CONFUNDE', `Abriste bien el producto: ${abierto}. Pero el término que se cancela es ${fn} ${sale}; queda el otro.`],
        ['signo', `−${fn} ${queda}`, 'PS-SIGNO', `El término que queda está bien. Revisa su signo: al abrir el producto, ${fn} ${queda} queda sumando.`],
        ['doble', `2 ${fn} ${queda}`, 'PS-DOBLE', `El término está bien. Pero el 2 del producto ya se usó al abrirlo: ${abierto}. No queda ningún 2.`],
        ['cero', v === 3 ? `cos ${Dx} + 2 cos ${Sx}` : '0', v === 3 ? 'PS-SIGNO' : 'TR16', v === 3
          ? `Abriste seno por seno como una suma. Con dos senos los cosenos se restan: ${abierto}.`
          : `El producto no es una sola razón de ${v === 2 ? Dx : v === 1 ? Sx : Dx}: al abrirlo salen dos términos, ${abierto}, y solo uno se cancela.`],
      ]),
      solucion: { texto: `El producto se abre en ${abierto}. Con lo que sigue en E, se cancela el término con ${sale}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  const angulos = (a, r, n) => Array.from({ length: n }, (_, k) => a + k * r);
  const D5 = {
    su: 'sen α + sen(α + r) + … + sen u = sen(nr/2) / sen(r/2) · sen((α + u)/2).',
    cu: 'cos α + cos(α + r) + … + cos u = sen(nr/2) / sen(r/2) · cos((α + u)/2).',
    n: 'n = (u − α)/r + 1: el número de términos, con paso r.',
    med: 'El ángulo medio es la semisuma del primero y el último.',
    doble: 'sen 2x = 2 sen x cos x.',
  };
  const fD5 = fn => (fn === 'sen' ? D5.su : D5.cu);
  // La lista escrita: entera si tiene hasta cuatro términos; si no, los dos primeros, puntos suspensivos y el último.
  function listaTxt(fn, a, r, n) {
    const gs = angulos(a, r, n), t = g => `${fn} ${g}°`;
    return n <= 4 ? gs.map(t).join(' + ') : `${t(gs[0])} + ${t(gs[1])} + … + ${t(gs[n - 1])}`;
  }
  // ---------- «Ahora tú» de la idea 5 ----------
  // A (nivel 1): contar los términos o hallar el ángulo medio. Errores: SUM-SALTOS, SUM-ULTIMO, SUM-RESTA, SUM-SIN-MITAD.
  function casoCuenta5(rr) {
    const fn = rr.uno(['sen', 'cos']), a = 5 * rr.ent(1, 6), r = rr.uno([10, 15, 20, 25, 30, 40]), n = rr.ent(5, 12), u = a + (n - 1) * r;
    if (u > 360) return null;
    const L = listaTxt(fn, a, r, n), med = (a + u) / 2;
    if (rr.uno([true, false])) return {
      pregunta: [`¿Cuántos términos tiene ${L}?`], datos: [D5.n],
      opciones: opcionesTR(`${n}`, [
        ['saltos', `${n - 1}`, 'SUM-SALTOS', `La división está bien: (${u}° − ${a}°) ÷ ${r}° da ${n - 1}. Pero esos son los saltos; siempre hay un término más que saltos.`],
        ['ultimo', Number.isInteger(u / r) ? `${u / r}` : null, 'SUM-ULTIMO', `Dividiste el último ángulo entre el paso: ${u}° ÷ ${r}° = ${u / r}. Eso serviría si la lista empezara en ${r}°; aquí empieza en ${a}°.`],
        ['demas', `${n + 1}`, 'SUM-SALTOS', `Hay ${n - 1} saltos de ${r}° entre el primero y el último. Se suma 1, no 2: un término más que saltos.`],
        ['doble', `${2 * (n - 1)}`, 'SUM-SIN-MITAD', `Contaste saltos de ${fx(r / 2, 1)}°, la mitad del paso. El paso es ${r}°: lo que va del primer ángulo al segundo.`],
      ]),
      solucion: { texto: `Del primero al último hay ${n - 1} saltos de ${r}°, y un término más que saltos.`, ecuacion: [{ frac: [`${u}° − ${a}°`, `${r}°`] }, ' + 1 = ', dF(`${n}`)] },
    };
    return {
      pregunta: [`¿Cuál es el ángulo medio de ${L}?`], datos: [D5.med],
      opciones: opcionesTR(`${fx(med, 1)}°`, [
        ['resta', `${fx((u - a) / 2, 1)}°`, 'SUM-RESTA', `Restaste los extremos: (${u}° − ${a}°) ÷ 2 = ${fx((u - a) / 2, 1)}°. El ángulo medio es la semisuma: se suman.`],
        ['sinmitad', `${a + u}°`, 'SUM-SIN-MITAD', `Sumaste bien los extremos: ${a}° + ${u}° = ${a + u}°. Falta sacar la mitad.`],
        ['ultimo', `${fx(u / 2, 1)}°`, 'SUM-ULTIMO', `Sacaste la mitad del último ángulo, ${u}°. Falta contar el primero: la lista no empieza en 0°.`],
        ['segundo', `${fx((a + r + u) / 2, 1)}°`, 'SUM-SALTOS', `Usaste el segundo ángulo, ${a + r}°, en vez del primero. El ángulo medio es la semisuma de los dos extremos.`],
      ]),
      solucion: { texto: 'Es la semisuma del primer ángulo y el último.', ecuacion: [{ frac: [`${a}° + ${u}°`, '2'] }, ' = ', dH(`${fx(med, 1)}°`)] },
    };
  }
  // B (nivel 2): la suma con la fórmula. Errores: SUM-MITAD, SUM-SIN-DIV, SUM-MULT, SUM-SALTOS.
  function casoFormula5(rr) {
    const fn = rr.uno(['sen', 'cos']), a = 5 * rr.ent(1, 6), r = rr.uno([10, 20, 30, 40]), n = rr.ent(4, 9), u = a + (n - 1) * r;
    if (u >= 360 || (n * r) % 360 === 0) return null;
    const med = (a + u) / 2, nr2 = n * r / 2, r2 = r / 2, f = fn === 'sen' ? S : C, M = `${fn} ${fx(med, 1)}°`;
    const ok = `sen ${nr2}° ${M} / sen ${r2}°`, v = S(nr2) * f(med) / S(r2);
    const distinto = w => Math.abs(w - v) > 0.02 * Math.max(Math.abs(v), Math.abs(w), 0.05);   // un distractor que da el mismo número, o a menos del 2 %, no entra (auditoría, 10 dic)
    return {
      pregunta: [`Simplifica E = ${listaTxt(fn, a, r, n)}.`], datos: [fD5(fn), D5.n],
      opciones: opcionesTR(ok, [
        ['mitad', distinto(S(n * r) * f(med) / S(r)) ? `sen ${n * r}° ${M} / sen ${r}°` : null, 'SUM-MITAD', `El ángulo medio y la forma están bien. Pero en el cociente van las mitades: ${nr2}° arriba y ${r2}° abajo.`],
        ['sindiv', distinto(S(nr2) * f(med)) ? `sen ${nr2}° ${M}` : null, 'SUM-SIN-DIV', `El numerador está bien. Falta dividir entre el seno de medio paso, sen ${r2}°.`],
        ['mult', distinto(n * f(med)) ? `${n} ${M}` : null, 'SUM-MULT', `${n} veces el término del medio serviría si los ${n} términos valieran lo mismo. Como sus ángulos avanzan, el factor es un cociente de senos.`],
        ['saltos', distinto(S((n - 1) * r / 2) * f(med) / S(r2)) ? `sen ${(n - 1) * r / 2}° ${M} / sen ${r2}°` : null, 'SUM-SALTOS', `Usaste ${n - 1}, que son los saltos. Los términos son ${n}: arriba va la mitad de ${n} por ${r}°, que es ${nr2}°.`],
      ]),
      solucion: { texto: `Hay ${n} términos con paso ${r}°, y el ángulo medio es ${fx(med, 1)}°. Arriba va la mitad de ${n} por ${r}°; abajo, la mitad del paso.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // C (nivel 3): sumas con valor exacto. Errores: SUM-SIGNO, SUM-SIN-DIV, SUM-MULT, SUM-INVIERTE.
  const VAL5 = [
    // [lista, respuesta, distractores [texto, código, explicación], solución]
    ['cos 36° + cos 108°', '1/2', [['0', 'SUM-SIGNO', 'Hay un coseno positivo y uno negativo, pero no son opuestos: cos 108° es el opuesto de cos 72°, no de cos 36°.'], ['1', 'SUM-SIN-DIV', 'Llegaste a sen 72° cos 72° entre sen 36°. Arriba queda la mitad de sen 144°: falta ese 2.'], ['−1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 72°, y su coseno es positivo.']],
      'Son 2 términos con paso 72° y ángulo medio 72°: sen 72° cos 72° entre sen 36°. Arriba queda la mitad de sen 144°, que es igual a sen 36°.'],
    ['cos 12° + cos 36° + … + cos 156°', '1/2', [['0', 'SUM-SIGNO', 'Hay cosenos positivos y negativos, pero no se anulan de a dos: el ángulo medio es 84°, no 90°.'], ['1', 'SUM-SIN-DIV', 'Llegaste a sen 84° cos 84° entre sen 12°. Arriba queda la mitad de sen 168°: falta ese 2.'], ['7/2', 'SUM-MULT', 'Multiplicaste los 7 términos por un medio. Los términos no valen lo mismo: se usa la fórmula con n = 7.']],
      'Son 7 términos con paso 24° y ángulo medio 84°: sen 84° cos 84° entre sen 12°. Arriba queda la mitad de sen 168°, que es igual a sen 12°.'],
    ['cos 72° + cos 144°', '−1/2', [['1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 108°, y su coseno es negativo.'], ['0', 'SUM-SIGNO', 'Hay un coseno positivo y uno negativo, pero no son opuestos: el opuesto de cos 72° es cos 108°.'], ['−1', 'SUM-SIN-DIV', 'Llegaste a sen 72° cos 108° entre sen 36°. Falta el 2 del ángulo doble.']],
      'Son 2 términos con paso 72° y ángulo medio 108°, cuyo coseno es el opuesto de cos 72°. Queda menos la mitad de sen 144° entre sen 36°.'],
    ['cos 24° + cos 48° + … + cos 168°', '−1/2', [['1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 96°, y su coseno es negativo.'], ['0', 'SUM-SIGNO', 'Los cosenos no se anulan de a dos: el ángulo medio es 96°, no 90°.'], ['−1', 'SUM-SIN-DIV', 'Llegaste a sen 84° cos 96° entre sen 12°. Falta el 2 del ángulo doble.']],
      'Son 7 términos con paso 24° y ángulo medio 96°, cuyo coseno es el opuesto de cos 84°. Queda menos la mitad de sen 168° entre sen 12°.'],
    ['sen 10° + sen 82° + … + sen 298°', '0', [['5 sen 154°', 'SUM-MULT', 'Cinco veces el término del medio serviría si los cinco valieran lo mismo. El primer factor de la fórmula es sen 180° entre sen 36°.'], ['sen 154°', 'SUM-SIN-DIV', 'El ángulo medio, 154°, está bien. Falta el primer factor: sen 180° entre sen 36°, que vale cero.'], ['1', 'SUM-SIGNO', 'El primer factor no vale 1: arriba lleva sen 180°, que es cero.']],
      'Son 5 términos con paso 72°: la mitad de 5 por 72° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
    ['cos 20° + cos 80° + … + cos 320°', '0', [['6 cos 170°', 'SUM-MULT', 'Seis veces el término del medio serviría si los seis valieran lo mismo. El primer factor de la fórmula es sen 180° entre sen 30°.'], ['cos 170°', 'SUM-SIN-DIV', 'El ángulo medio, 170°, está bien. Falta el primer factor: sen 180° entre sen 30°, que vale cero.'], ['2', 'SUM-SIGNO', 'El primer factor no es 1 entre sen 30°: arriba lleva sen 180°, que es cero.']],
      'Son 6 términos con paso 60°: la mitad de 6 por 60° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
    ['sen 30° + sen 60° + … + sen 150°', 'cot 15°', [['tan 15°', 'SUM-INVIERTE', 'Llegaste a sen 75° entre sen 15°. El seno de 75° es el coseno de 15°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['5', 'SUM-MULT', 'Contaste 5 veces sen 90°. Los cinco términos no valen 1: solo el del medio.'], ['1 / sen 15°', 'SUM-SIN-DIV', 'Tomaste sen 75° como si fuera 1. Es el coseno de 15°.']],
      'Son 5 términos con paso 30° y ángulo medio 90°: sen 75° entre sen 15°. Como sen 75° es cos 15°, queda una cotangente.'],
    ['sen 15° + sen 30° + … + sen 165°', 'cot 7,5°', [['tan 7,5°', 'SUM-INVIERTE', 'Llegaste a sen 82,5° entre sen 7,5°. El seno de 82,5° es el coseno de 7,5°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['11', 'SUM-MULT', 'Contaste 11 veces sen 90°. Los once términos no valen 1: solo el del medio.'], ['sen 82,5° / sen 15°', 'SUM-MITAD', 'Arriba está bien, sen 82,5°. Pero abajo va el seno de medio paso, sen 7,5°, no el del paso entero.']],
      'Son 11 términos con paso 15° y ángulo medio 90°: sen 82,5° entre sen 7,5°. Como sen 82,5° es cos 7,5°, queda una cotangente.'],
    ['sen 10° + sen 20° + … + sen 170°', 'cot 5°', [['tan 5°', 'SUM-INVIERTE', 'Llegaste a sen 85° entre sen 5°. El seno de 85° es el coseno de 5°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['17', 'SUM-MULT', 'Contaste 17 veces sen 90°. Los términos no valen 1: solo el del medio.'], ['sen 85° / sen 10°', 'SUM-MITAD', 'Arriba está bien, sen 85°. Pero abajo va el seno de medio paso, sen 5°, no el del paso entero.']],
      'Son 17 términos con paso 10° y ángulo medio 90°: sen 85° entre sen 5°. Como sen 85° es cos 5°, queda una cotangente.'],
    ['cos 10° + cos 130° + cos 250°', '0', [['3 cos 130°', 'SUM-MULT', 'Tres veces el término del medio serviría si los tres valieran lo mismo. El primer factor es sen 180° entre sen 60°.'], ['cos 130°', 'SUM-SIN-DIV', 'El ángulo medio, 130°, está bien. Falta el primer factor: sen 180° entre sen 60°, que vale cero.'], ['cos 390°', 'TR16', 'Sumaste los tres ángulos: 10° + 130° + 250° = 390°. Una suma de cosenos no es el coseno de la suma de los ángulos.']],
      'Son 3 términos con paso 120°: la mitad de 3 por 120° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
  ];
  function casoValor5(rr) {
    const [L, ok, ds, sol] = rr.uno(VAL5), fn = L.slice(0, 3);
    return {
      pregunta: [`¿Cuánto vale ${L}?`], datos: [fD5(fn), D5.n, D5.doble, DN.sup, DN.cof],
      opciones: opcionesTR(ok, ds.map((d, i) => [`d${i}`, d[0], d[1], d[2]])),
      solucion: { texto: sol, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // ======================= Idea 6: productos que se doblan =======================
  // Cambia: el ángulo x del primer foco (15°, 25°, 30°, 35° o 45°) y cuántos focos hay. · Permanece: la rueda de radio 1.
  // · Progresa: el producto de los avances, comparado con sen 2ⁿx entre 2ⁿ sen x. · Se reserva: x = 20° con tres focos
  // (la predicción), donde el último doble queda a la altura del primero; el control no pasa por 20°, 40° ni 60°.
  // · Debe verse: que el producto es el seno del último doble entre 2ⁿ veces el seno del primero.
  const dobles = (x, n) => Array.from({ length: n }, (_, k) => x * 2 ** k);
  const cadenaTxt = (gs, f = g => `cos ${g}°`) => gs.map(f).join(' · ');
  const D6 = {
    dbl: 'sen 2x = 2 sen x cos x.',
    2: 'cos x · cos 2x = sen 4x / (4 sen x), si sen x ≠ 0.',
    3: 'cos x · cos 2x · cos 4x = sen 8x / (8 sen x), si sen x ≠ 0.',
    4: 'cos x · cos 2x · cos 4x · cos 8x = sen 16x / (16 sen x), si sen x ≠ 0.',
    red: 'sen(180° − x) = sen x; sen(180° + x) = −sen x; sen(360° − x) = −sen x.',
    vuelta: 'Una vuelta entera no cambia el seno: sen(360° + x) = sen x.',
  };
  // ---------- «Así se resuelve» de la idea 6: el valor exacto de un producto que se dobla ----------
  const quebrado = (s, d) => `${s < 0 ? '−' : ''}1/${d}`;
  // ---------- «Ahora tú» de la idea 6 ----------
  // A (nivel 1): la forma reducida. Errores: PROD-SUMA, PROD-POTENCIA, PROD-ULTIMO, PROD-SIN-AYUDA.
  function casoForma6(rr) {
    const k = rr.uno([1, 2, 3, 5]), n = rr.uno([2, 3]), d = 2 ** n, ks = dobles(k, n);
    const E = ks.map(q => `cos ${nx(q)}`).join(' · '), ok = `sen ${nx(d * k)} / (${d} sen ${nx(k)})`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [D6.dbl],
      opciones: opcionesTR(ok, [
        ['suma', `cos ${nx((d - 1) * k)}`, 'PROD-SUMA', `Sumaste los ángulos: ${ks.map(nx).join(' + ')} = ${nx((d - 1) * k)}. Un producto de cosenos no es el coseno de la suma de sus ángulos.`],
        ['pot', n === 2 ? null : `sen ${nx(d * k)} / (${2 * n} sen ${nx(k)})`, 'PROD-POTENCIA', `Los senos están bien. Pero los doses de abajo se multiplican: con ${n} factores quedan ${d}, no ${2 * n}.`],
        ['ultimo', `sen ${nx(d * k / 2)} / (${d} sen ${nx(k)})`, 'PROD-ULTIMO', `Lo de abajo está bien. Pero arriba va el doble del último ángulo: el seno de ${nx(d * k)}.`],
        ['sinayuda', `sen ${nx(d * k)} / ${d}`, 'PROD-SIN-AYUDA', `El seno de arriba y el ${d} están bien. Falta dividir entre el seno de ayuda, sen ${nx(k)}, que se puso para empezar.`],
        ['unomas', `sen ${nx(d * k)} / (${2 * d} sen ${nx(k)})`, 'PROD-POTENCIA', `Los senos están bien. Pero hay un 2 por cada factor: con ${n} factores quedan ${d}, no ${2 * d}.`],
      ]),
      solucion: { texto: `Cada ángulo es el doble del anterior, y hay ${n} factores: el último doble es ${nx(d * k)}, y abajo quedan ${n} doses multiplicados.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto, en grados. Errores: PROD-SIGNO, PROD-POTENCIA.
  const CADENAS = [[108, 2], [144, 2], [36, 4], [60, 3], [72, 2], [80, 3], [36, 2], [40, 3], [12, 4], [24, 4]];
  function opcionesValor6(sg, n, ult, x) {
    const d = 2 ** n;
    return [
      ['signo', quebrado(-sg, d), 'PROD-SIGNO', `El ${d} está bien. Revisa el signo: el seno del último doble, ${ult}, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${x}.`],
      ['menos', quebrado(sg, d / 2), 'PROD-POTENCIA', `El signo está bien. Pero hay un 2 por cada factor: con ${n} factores, abajo quedan ${d}.`],
      ['mas', quebrado(sg, 2 * d), 'PROD-POTENCIA', `El signo está bien. Pero son ${n} factores, no ${n + 1}: abajo quedan ${d}.`],
      ['lineal', n === 2 ? null : quebrado(sg, 2 * n), 'PROD-POTENCIA', `El signo está bien. Pero los doses de abajo se multiplican: con ${n} factores quedan ${d}, no ${2 * n}.`],
    ];
  }
  function casoValor6(rr) {
    const [x, n] = rr.uno(CADENAS), gs = dobles(x, n), d = 2 ** n, ult = d * x, sg = Math.round(S(ult) / S(x)), ok = quebrado(sg, d);
    return {
      pregunta: [`¿Cuánto vale ${cadenaTxt(gs)}?`], datos: [D6[n], D6.red, ...(ult > 360 ? [D6.vuelta] : [])],
      opciones: opcionesTR(ok, opcionesValor6(sg, n, `${ult}°`, `${x}°`)),
      solucion: { texto: `El primer ángulo es ${x}° y hay ${n} factores. El seno del último doble, ${ult}°, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${x}°.`, ecuacion: [{ frac: [`sen ${ult}°`, `${d} sen ${x}°`] }, ' = ', dF(ok)] },
    };
  }
  // C (nivel 3): en radianes, o con el seno de ayuda ya puesto. Errores: PROD-SIGNO, PROD-POTENCIA, PROD-ULTIMO, PROD-SIN-DOS.
  const piTxt = (p, q) => { const m = mcd(p, q), a = p / m, b = q / m; return `${a === 1 ? '' : a}π${b === 1 ? '' : '/' + b}`; };
  const RADIANES = [[2, 7, 3], [1, 5, 2], [2, 5, 2], [1, 15, 4], [1, 17, 4], [2, 9, 3], [1, 7, 3], [2, 17, 4]];
  function casoExamen6(rr) {
    if (rr.uno([true, false])) {
      const [p, q, n] = rr.uno(RADIANES), d = 2 ** n, x = 180 * p / q, sg = Math.round(S(d * x) / S(x)), ok = quebrado(sg, d);
      const E = dobles(p, n).map(k => `cos ${piTxt(k, q)}`).join(' · ');
      return {
        pregunta: [`¿Cuánto vale ${E}?`], datos: [D6[n], 'π rad = 180°.', 'sen(π − x) = sen x; sen(π + x) = −sen x; sen(2π + x) = sen x; sen(2π − x) = −sen x.'],
        opciones: opcionesTR(ok, opcionesValor6(sg, n, piTxt(d * p, q), piTxt(p, q))),
        solucion: { texto: `El primer ángulo es ${piTxt(p, q)} y hay ${n} factores. El seno del último doble, ${piTxt(d * p, q)}, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${piTxt(p, q)}.`, ecuacion: [{ frac: [`sen ${piTxt(d * p, q)}`, `${d} sen ${piTxt(p, q)}`] }, ' = ', dF(ok)] },
      };
    }
    const x = rr.uno([5, 10, 15, 25, 35]), n = rr.uno([2, 3, 4]), d = 2 ** n, c = rr.uno([1, d, d / 2]), ult = d * x;
    const forma = (g, q) => (q === 1 ? `sen ${g}°` : `sen ${g}° / ${q}`), ok = forma(ult, d / c);
    // Un distractor que vale lo mismo que la correcta u otro anterior (sen 120° = sen 60°) no entra.
    const usados = [S(ult) / (d / c)], nv = (g, q) => { const v = S(g) / q; if (usados.some(u => Math.abs(u - v) < 0.02 * Math.max(Math.abs(u), Math.abs(v)))) return null; usados.push(v); return forma(g, q); };
    const E = `${c === 1 ? '' : c + ' '}sen ${x}° · ${cadenaTxt(dobles(x, n))}`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [D6.dbl],
      opciones: opcionesTR(ok, [
        ['ultimo', nv(ult / 2, d / c), 'PROD-ULTIMO', `El número de abajo está bien. Pero el último coseno también se junta con el seno: arriba queda el seno de ${ult}°.`],
        ['demas', nv(2 * ult, d / c), 'PROD-ULTIMO', `El número de abajo está bien. Pero el ángulo se dobla una vez por cada coseno: son ${n}, y se llega a ${ult}°.`],
        ['sindos', c === d ? nv(ult, d) : nv(ult, 1), 'PROD-SIN-DOS', c === d
          ? `El seno está bien. Pero el ${c} de adelante se usa entero: da un 2 para cada ángulo doble, y no queda nada abajo.`
          : `El seno está bien. Falta contar los doses: cada ángulo doble deja un 2 abajo${c === 1 ? '' : `, y el ${c} de adelante solo quita ${n - 1}`}.`],
        ['pot', 2 * n / c === d / c || !Number.isInteger(2 * n / c) ? null : nv(ult, 2 * n / c), 'PROD-POTENCIA', `El seno está bien. Pero los doses se multiplican: con ${n} cosenos son ${d}, no ${2 * n}${c === 1 ? '' : `; con el ${c} de adelante, abajo quedan ${d / c}, no ${2 * n / c}`}.`],
        ['unomas', nv(ult, 2 * d / c), 'PROD-POTENCIA', `El seno está bien. Pero hay un 2 por cada coseno: con ${n} cosenos son ${d}, no ${2 * d}${c === 1 ? '' : `; con el ${c} de adelante, abajo quedan ${d / c}, no ${2 * d / c}`}.`],
        ['dos', d / c === 1 ? nv(ult / 2, 2) : nv(ult / 2, 1), 'PROD-ULTIMO', d / c === 1
          ? `Faltan dos cosas: el último coseno también se junta con el seno, y arriba queda el seno de ${ult}°; y el ${c} de adelante alcanza para todos los doses, así que abajo no queda nada.`
          : `Faltan dos cosas: el último coseno también se junta con el seno, y arriba queda el seno de ${ult}°; y los doses que no pone el número de adelante quedan abajo: ${d / c}.`],
      ]),
      solucion: { texto: `El seno de ${x}° ya está: se junta con cada coseno, ${n} veces, y llega a ${ult}°. Cada vez deja un 2 abajo${c === 1 ? '' : `, y el ${c} de adelante quita ${c === d ? 'todos' : 'todos menos uno'}`}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }

  // ======================= Formato «predicciones» =======================
  const FUENTE_TR = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const FUENTE_TT = 'docs/investigacion/etapas-17-20/trigonometria.transformaciones-trigonometricas.md';
  const resp = id => (id === 'TR16' ? { respaldo: 'parcial', fuente: FUENTE_TR } : id === 'PROD-EXACTO' ? { respaldo: 'parcial', fuente: FUENTE_TT } : { respaldo: 'hipotesis', fuente: null });
  const VARS = { ang: { nombre: 'el ángulo', color: 'h' }, alt: { nombre: 'la altura', color: 'o' }, avance: { nombre: 'el avance', color: 'i' }, pide: { nombre: 'lo que se pide', color: 'f' } };
  const CLAVE = { 'c-h': 'ang', 'c-o': 'alt', 'c-i': 'avance', 'c-f': 'pide' };
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.frac ? fracTxt(x) : x.negrita ? plano(x.negrita) : String(x.t)) : String(x));
  // Una fracción de la unidad, en una línea: (a + b)/2.
  const conPar = t => (/[ +−·]/.test(t.trim()) ? `(${t})` : t);
  const fracTxt = x => `${conPar(plano(x.frac[0]))}/${conPar(plano(x.frac[1]))}`;
  // Los nodos de la unidad, como tramos de la práctica: textos y variables de color.
  function tramos(x) {
    const out = [];
    const ir = y => {
      if (Array.isArray(y)) y.forEach(ir);
      else if (y === null || y === undefined) return;
      else if (typeof y === 'string' || typeof y === 'number') out.push(String(y));
      else if (y.frac) out.push(fracTxt(y));
      else if (y.negrita) ir(y.negrita);
      else if (y.v) out.push(P.v(CLAVE[y.v] || 'ang', y.t));
    };
    ir(x);
    return out;
  }
  const ENUN = 'Sin calculadora, con las fórmulas de los Datos.';
  const CONSTRUIR = {
    'sp-forma': casoForma1, 'sp-valor': casoValor1, 'sp-factor': casoFactor1,
    'rp-forma': casoForma2, 'rp-valor': casoValor2, 'rp-orden': casoOrden2,
    'co-tan': casoTan3, 'co-mixto': casoMixto3, 'co-dominio': casoDominio3,
    'ps-forma': casoForma4, 'ps-valor': casoValor4, 'ps-reduce': casoReduce4,
    'su-cuenta': casoCuenta5, 'su-formula': casoFormula5, 'su-valor': casoValor5,
    'pr-forma': casoForma6, 'pr-valor': casoValor6, 'pr-examen': casoExamen6,
  };
  const TIPOS_POR_IDEA = {
    'flechas-rombo': ['sp-forma', 'sp-valor', 'sp-factor'],
    'restas-producto': ['rp-forma', 'rp-valor', 'rp-orden'],
    cocientes: ['co-tan', 'co-mixto', 'co-dominio'],
    'producto-suma': ['ps-forma', 'ps-valor', 'ps-reduce'],
    'cadena-flechas': ['su-cuenta', 'su-formula', 'su-valor'],
    'doblar-y-doblar': ['pr-forma', 'pr-valor', 'pr-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'sp-forma', 'papel-2': 'rp-valor', 'papel-3': 'co-tan', 'papel-4': 'ps-valor', 'papel-5': 'su-cuenta',
    'papel-6': 'pr-valor', 'papel-7': 'co-mixto', 'papel-8': 'su-formula' };
  // Expresiones de la prueba del curso (tt-01, tt-02, trf-01, trf-02) que la práctica no pregunta.
  const FUERA = ['sen 165° + sen 105°', 'sen 195° + sen 105°', '(sen 11x + sen 5x) / (cos 11x + cos 5x)', '(sen 9x + sen 5x) / (cos 9x + cos 5x)',
    'cos 15° − cos 75°', 'cos 195° − cos 75°', '(sen 80° − sen 20°) / (cos 80° + cos 20°)', '(sen 110° − sen 30°) / (cos 110° + cos 30°)'];

  // Elige 3 o 4 errores de modo que la correcta no sea la «central» (la más parecida a todas por la forma del texto) ni,
  // si se puede, la mayor o la menor: cada error cambia un solo rasgo de la correcta (esCentral y esExtremo vienen de la
  // unidad, arriba).
  function elegir(ok, errores, rng) {
    const todos = [];
    for (const k of [3, 4]) {
      const rec = (i, act) => { if (act.length === k) { todos.push(act); return; } for (let j = i; j < errores.length; j++) rec(j + 1, act.concat([errores[j]])); };
      rec(0, []);
    }
    const sinFuga = c => !esCentral([ok, ...c.map(e => e.texto)]), sinExtremo = c => !esExtremo([ok, ...c.map(e => e.texto)]);
    const ambos = todos.filter(c => sinFuga(c) && sinExtremo(c)), buenos = ambos.length ? ambos : todos.filter(sinFuga);
    const lista = buenos.length ? buenos : todos.filter(c => c.length === 3);
    const c = lista.length ? lista[rng.entero(0, lista.length - 1)] : errores;
    return c.slice();
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const rr = azar(rng.entero(0, 2147483646));
    for (let intento = 0; intento < 500; intento++) {
      const c = CONSTRUIR[tipo](rr);
      if (!c) continue;
      const preg = plano(c.pregunta);
      if (FUERA.some(e => preg.includes(e))) continue;
      const ok = c.opciones.find(x => x.correcta);
      const errores = c.opciones.filter(x => !x.correcta).map(x => Object.assign({ id: x.error, clave: x.texto, texto: x.texto, explicacion: plano(x.siFuera) }, resp(x.error)));
      const elegidos = elegir(ok.texto, errores, rng);
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: { clave: ok.texto, texto: ok.texto }, errores: elegidos, rng, total: 5 }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const pregunta = tramos(c.pregunta), solucion = [tramos(c.solucion.texto), tramos(c.solucion.ecuacion)];
      const usadas = new Set();
      for (const linea of [pregunta, ...solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: [ENUN], pregunta, datos: c.datos.map(plano), alternativas, solucion,
        respuesta: { valor: ok.texto, unidad: '' },
        _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo], pregunta: preg },
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }

  return { id: ID, titulo: 'Transformaciones y series trigonométricas', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
