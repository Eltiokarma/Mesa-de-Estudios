/*
 * Generador: magnitudes proporcionales y reparto, una práctica por idea (unidad aritmetica.magnitudes-proporcionales,
 * etapa 13; propuesta: docs/etapa13/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['magnitudes-proporcionales']) y en Node. La escena vieja regla-de-tres queda en «Más
 * mesas del tema» de esta unidad.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   directa            dp-falta { k, x1, x2 } · dp-tabla { k, x1, x2, y3 } · afin { F, p, x1, x2, x3 }
 *   inversa            ip-falta { x1, y1, x2 } · ip-tabla { k, x1, x2, y3 } · rapidez { v1, h, mi, v2 }
 *   varias             dos-cambios { y1, x1, z1, x2, z2 } · potencia { p, inv, x1, y1, x2 } · abc { A1, B1, C1, B2, C2 }
 *   compuesta          obra { n1, h1, d1, L1, n2, h2, L2 } · mitad { n, D, t, m, llegan } · eficiencia { n1, d1, n2, e, W }
 *   reparto            parte { ind, T, j } · diferencia { ind, D } · iguales { ind, T }
 *   inverso-compuesto  inverso { ind, T, j } · aciertos { a1, e1, a2, e2, G } · compania { c1, m1, c2, m2, G }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Magnitudes proporcionales (3 dic)»): AR6
 * (conservar la resta en vez de la razón) y AR7 (proporción donde no la hay), documentados; AR8, AR9 y AR10 (inversa como
 * directa, horas al día como directas, reparto inverso como directo), hipótesis; MP-* de esta unidad, hipótesis. Cada
 * explicación dice el valor que da su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'magnitudes-proporcionales';
  const UNIDAD = 'aritmetica.magnitudes-proporcionales';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const DOC = ['AR6', 'AR7'];
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const f = x => { const t = P.formatear(x, entero(x) ? 0 : 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  // Texto de una alternativa: «unos» si no es entera (redondeada a dos decimales).
  const tx = (x, u, u1) => (entero(x) ? '' : 'unos ') + f(x) + (u ? ' ' + (x === 1 && u1 ? u1 : u) : '');
  // Un error: su explicación es una función del texto que verá el alumno, para que diga exactamente su valor.
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: DOC.includes(id) ? 'documentado' : 'hipotesis' });
  const v = P.v;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const mcm = (a, b) => a / mcd(a, b) * b;
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);
  const listaY = xs => `${xs[0]}, ${xs[1]} y ${xs[2]}`;

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    dp: 'y es directamente proporcional (DP) a x: y ÷ x es siempre el mismo número, k.',
    afin: 'Con un cargo fijo: total = cargo fijo + (lo que cuesta cada unidad) × unidades.',
    ip: 'y es inversamente proporcional (IP) a x: x × y es siempre el mismo número, k.',
    h60: '1 h = 60 min',
    vari: 'Si y es DP a x e IP a z: y × z ÷ x es siempre el mismo número.',
    abc: 'M DP a N e IP al cuadrado de P: M × P² ÷ N es siempre el mismo número. P² = P × P.',
    obra: 'Obra: n × h × d ÷ obra es siempre el mismo número (n obreros, h horas al día, d días).',
    obraD: 'Obra: n × d ÷ obra es siempre el mismo número (n obreros, d días).',
    ef: 'Con eficiencia e: n × e × d ÷ obra es fijo. Una obra el doble de difícil cuenta como el doble de obra.',
    rep: 'Reparto DP a a, b y c: A ÷ a = B ÷ b = C ÷ c = k, y A + B + C = T.',
    escala: 'Multiplicar todos los índices por un mismo número no cambia el reparto.',
    inv: 'Reparto IP a a, b y c: es un reparto DP a sus inversos 1/a, 1/b y 1/c.',
    comp: 'Reparto DP a unos índices e IP a otros: peso = producto de los directos ÷ producto de los inversos.',
    cia: 'Regla de compañía: la ganancia se reparte DP a capital × tiempo de cada socio.',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'el primer dato', color: 'o' }, b: { nombre: 'el segundo dato', color: 'i' } };
  function cerrar(rng, o) {
    const texto = x => tx(x, o.unidad, o.unidad1);
    const errores = o.errores.filter(z => z && Number.isFinite(z.valor) && z.valor > 0 && (o.enteros === false || entero(z.valor)))
      .map(z => ({ id: z.id, valor: z.valor, explicacion: z.explica(texto(z.valor)), respaldo: z.respaldo, fuente: z.respaldo === 'hipotesis' ? null : FUENTE }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, decimales: 2, texto });
    if (alternativas.length < 4 || alternativas.some(a => !a.correcta && Math.abs(a.valor - o.correcta) < 0.02 * Math.abs(o.correcta))) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: directa ----------
  const CTX_DP = [['m de tela', 'm', [4, 5, 6, 8]], ['kg de arroz', 'kg', [3, 4, 5]], ['galones de gasolina', 'galones', [15, 16, 17]], ['cuadernos', 'cuadernos', [3, 4, 5, 6]]];
  function tDpFalta(rng) {
    const [cosa, u, ks] = rng.elegir(CTX_DP), k = rng.elegir(ks), x1 = rng.entero(2, 8), x2 = rng.entero(3, 15);
    if (x1 === x2 || entero(x2 / x1) || entero(x1 / x2)) return null;
    const y1 = k * x1, y2 = k * x2;
    return cerrar(rng, { datos: { tipo: 'dp-falta', k, x1, x2 }, datos_: [D.dp], correcta: y2, unidad: 'soles',
      errores: [e('AR6', y1 + (x2 - x1), t => `Ver que cambian ${Math.abs(x2 - x1)} ${u} está bien, pero sumar o restar esa diferencia a los soles da ${t}: conserva la resta, no el cociente.`),
        e('AR8', y1 * x1 / x2, t => `Usar los tres datos está bien, pero ${y1} × ${x1} ÷ ${x2} da ${t}: eso la trata como inversa.`),
        e('MP-UNO', k, t => `${y1} ÷ ${x1} = ${t} es lo que cuesta uno. Falta multiplicarlo por ${x2}.`)],
      enunciado: [`${x1} ${cosa} cuestan S/ ${y1}.`], pregunta: [`Al mismo precio, ¿cuánto cuestan ${x2} ${cosa}?`],
      solucion: [[`Uno cuesta ${y1} ÷ ${x1} = ${f(k)}.`], [`${f(k)} × ${x2} = ${f(y2)}.`]] });
  }
  function tDpTabla(rng) {
    const k = rng.elegir([2, 3, 4, 5, 6]), x1 = rng.entero(2, 9), x2 = rng.entero(2, 12), n = rng.entero(2, 14);
    if (new Set([x1, x2, n]).size < 3) return null;
    const y1 = k * x1, m = k * x2, y3 = k * n, ma = y1 + (x2 - x1), na = x1 + (y3 - y1);
    return cerrar(rng, { datos: { tipo: 'dp-tabla', k, x1, x2, y3 }, datos_: [D.dp], correcta: m + n,
      errores: [e('AR8', x1 * y1 / x2 + x1 * y1 / y3, t => `Con el producto fijo en vez del cociente, m + n da ${t}. En una DP lo fijo es y ÷ x.`),
        e('AR6', ma + na, t => `Sumando la misma diferencia salen m = ${ma} y n = ${na}: ${t}. Lo fijo es el cociente, ${k}.`),
        e('AT-CUAL', m, t => `m = ${t} está bien, pero falta sumar n = ${n}.`), e('MP-UNO', m + y3 * k, t => `n se halla dividiendo ${y3} entre ${k}; multiplicando da ${t}.`)],
      enunciado: [`y es DP a x. Cuando x = ${x1}, y = ${y1}; cuando x = ${x2}, y = m; cuando x = n, y = ${y3}.`], pregunta: ['¿Cuánto vale m + n?'],
      solucion: [[`k = ${y1} ÷ ${x1} = ${k}.`], [`m = ${k} × ${x2} = ${m}; n = ${y3} ÷ ${k} = ${n}.`], [`m + n = ${m + n}.`]] });
  }
  function tAfin(rng) {
    const F = rng.elegir([10, 20, 30, 40]), p = rng.entero(2, 6), xs = [rng.entero(2, 12), rng.entero(2, 12), rng.entero(2, 20)];
    const [x1, x2] = [Math.min(xs[0], xs[1]), Math.max(xs[0], xs[1])], x3 = xs[2];
    if (x1 === x2 || x3 === x1 || x3 === x2) return null;
    const y1 = F + p * x1, y2 = F + p * x2, y3 = F + p * x3;
    return cerrar(rng, { datos: { tipo: 'afin', F, p, x1, x2, x3 }, datos_: [D.afin], correcta: y3, unidad: 'soles',
      errores: [e('MP-AFIN', y1 / x1 * x3, t => `${y1} ÷ ${x1} × ${x3} da ${t}: trata el cobro como DP, y el cargo fijo no se repite.`),
        e('MP-AFIN', y2 / x2 * x3, t => `${y2} ÷ ${x2} × ${x3} da ${t}: el cobro no es DP por el cargo fijo.`),
        e('MP-FIJO', p * x3, t => `${p} por km está bien, pero ${p} × ${x3} = ${t} olvida el cargo fijo de ${F}.`),
        e('MP-FIJO', y1 + p * x3, t => `${y1} no es el cargo fijo: sumarlo a ${p} × ${x3} da ${t}.`)],
      enunciado: [`Un flete cobra un cargo fijo más un monto por cada km. Cobró S/ ${y1} por ${x1} km y S/ ${y2} por ${x2} km.`], pregunta: [`Con el mismo cobro, ¿cuánto cobrará por ${x3} km?`],
      solucion: [[`Cada km: (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${p}.`], [`Fijo: ${y1} − ${p} × ${x1} = ${F}.`], [`${F} + ${p} × ${x3} = ${y3}.`]] });
  }

  // ---------- Idea 2: inversa ----------
  function tIpFalta(rng) {
    const x1 = rng.entero(2, 12), y1 = rng.entero(3, 20), x2 = rng.entero(2, 15), y2 = x1 * y1 / x2;
    if (x1 === x2 || !entero(y2) || y2 < 2) return null;
    const adi = x2 > x1 ? y1 - (x2 - x1) : y1 + (x1 - x2);
    return cerrar(rng, { datos: { tipo: 'ip-falta', x1, y1, x2 }, datos_: [D.ip], correcta: y2, unidad: 'horas', unidad1: 'hora',
      errores: [e('AR8', y1 * x2 / x1, t => `${y1} × ${x2} ÷ ${x1} da ${t}: la trata como directa. Más caños tardan menos.`),
        e('AR6', adi, t => `Restar o sumar la misma diferencia da ${t}: lo fijo es el producto, no la resta.`),
        e('MP-UNO', x1 * y1, t => `${x1} × ${y1} = ${x1 * y1} es lo fijo; falta dividir entre ${x2}. ${t} no es la respuesta.`)],
      enunciado: [`${x1} caños iguales llenan una cisterna en ${y1} horas.`], pregunta: [`¿En cuántas horas la llenan ${x2} caños iguales?`],
      solucion: [[`Caños × horas no cambia: ${x1} × ${y1} = ${x1 * y1}.`], [`${x1 * y1} ÷ ${x2} = ${y2}.`]] });
  }
  function tIpTabla(rng) {
    const k = rng.elegir([24, 30, 36, 48, 60, 72, 90, 120]), x1 = rng.entero(2, 12), x2 = rng.entero(2, 15), n = rng.entero(2, 20);
    const y1 = k / x1, m = k / x2, y3 = k / n;
    if (new Set([x1, x2, n]).size < 3 || ![y1, m, y3].every(entero)) return null;
    return cerrar(rng, { datos: { tipo: 'ip-tabla', k, x1, x2, y3 }, datos_: [D.ip], correcta: m + n,
      errores: [e('AR8', y1 * x2 / x1 + x1 * y3 / y1, t => `Con el cociente fijo en vez del producto, m + n da ${t}. En una IP lo fijo es x × y.`),
        e('MP-UNO', k, t => `${x1} × ${y1} = ${t} es k; falta usarlo para m y n.`),
        e('AT-CUAL', m, t => `m = ${t} está bien, pero falta sumar n = ${n}.`), e('AT-CUAL', n, t => `n = ${t} está bien, pero falta sumar m = ${m}.`)],
      enunciado: [`y es IP a x. Cuando x = ${x1}, y = ${y1}; cuando x = ${x2}, y = m; cuando x = n, y = ${y3}.`], pregunta: ['¿Cuánto vale m + n?'],
      solucion: [[`k = ${x1} × ${y1} = ${k}.`], [`m = ${k} ÷ ${x2} = ${m}; n = ${k} ÷ ${y3} = ${n}.`], [`m + n = ${m + n}.`]] });
  }
  function tRapidez(rng) {
    const vs = [40, 45, 48, 50, 60, 72, 75, 80, 90, 100], v1 = rng.elegir(vs), v2 = rng.elegir(vs), h = rng.entero(1, 4), mi = rng.elegir([10, 15, 20, 30, 40, 45, 50]);
    const T1 = 60 * h + mi, T2 = v1 * T1 / v2;
    if (v1 === v2 || !entero(T2)) return null;
    return cerrar(rng, { datos: { tipo: 'rapidez', v1, h, mi, v2 }, datos_: [D.ip, D.h60], correcta: T2, unidad: 'minutos', unidad1: 'minuto', enteros: false,
      errores: [e('AR8', T1 * v2 / v1, t => `${T1} × ${v2} ÷ ${v1} da ${t}: más rápido se tarda menos, no más.`),
        e('MP-UNI', v1 * (h + mi / 100) * 60 / v2, t => `${h} h ${mi} min no son ${h},${mi} h: así da ${t}.`),
        e('MP-UNI', T2 / 60, t => `${t} es el tiempo en horas; piden minutos.`), e('MP-FIJ', T1, t => `${t} es el tiempo a ${v1} km/h.`)],
      enunciado: [`Un bus va a ${v1} km/h y tarda ${h} h ${mi} min en un recorrido.`], pregunta: [`¿Cuántos minutos tarda en el mismo recorrido a ${v2} km/h?`],
      solucion: [[`${h} h ${mi} min = ${T1} min.`], [`${v1} × ${T1} ÷ ${v2} = ${T2}.`]] });
  }

  // ---------- Idea 3: varias ----------
  function tDosCambios(rng) {
    const y1 = rng.elegir([4, 5, 6, 8, 9, 10, 12]), x1 = rng.elegir([2000, 3000, 4000, 5000, 6000]), z1 = rng.entero(2, 6), x2 = rng.elegir([2000, 3000, 4000, 5000, 6000]), z2 = rng.entero(2, 6);
    const y2 = y1 * (x2 / x1) * (z1 / z2);
    if (x1 === x2 || z1 === z2 || !entero(y2 * 10) || Math.abs(y2 - y1) < 1e-9) return null;
    return cerrar(rng, { datos: { tipo: 'dos-cambios', y1, x1, z1, x2, z2 }, datos_: ['Las horas son DP a los litros e IP a los caños.', D.vari], correcta: y2, unidad: 'horas', unidad1: 'hora', enteros: false,
      errores: [e('MP-SOLOUNO', y1 * x2 / x1, t => `Usar los litros está bien, pero falta el cambio de caños: da ${t}.`),
        e('MP-SOLOUNO', y1 * z1 / z2, t => `Usar los caños está bien, pero falta el cambio de litros: da ${t}.`),
        e('AR8', y1 * (x2 / x1) * (z2 / z1), t => `Los caños son IP: tratarlos como DP da ${t}.`),
        e('AR8', y1 * (x1 / x2) * (z1 / z2), t => `Los litros son DP: tratarlos como IP da ${t}.`)],
      enunciado: [`${z1} caños iguales llenan una cisterna de ${x1} L en ${y1} horas.`], pregunta: [`¿Cuántas horas tardan ${z2} caños iguales en llenar una de ${x2} L?`],
      solucion: [[`horas × caños ÷ litros no cambia.`], [`${y1} × ${x2} × ${z1} ÷ (${x1} × ${z2}) = ${f(y2)}.`]] });
  }
  const POT = [[2, false, 'y es DP al cuadrado de x', 'y es DP al cuadrado de x: y ÷ x² es siempre el mismo número. x² = x × x.'],
    [2, true, 'y es IP al cuadrado de x', 'y es IP al cuadrado de x: y × x² es siempre el mismo número. x² = x × x.'],
    [3, false, 'y es DP al cubo de x', 'y es DP al cubo de x: y ÷ x³ es siempre el mismo número. x³ = x × x × x.']];
  function tPotencia(rng) {
    const [p, inv, txt, dato] = rng.elegir(POT), x1 = rng.entero(1, 6), x2 = rng.entero(2, 9), y1 = rng.elegir([2, 3, 4, 5, 8, 9, 12, 16, 18, 27, 36, 72, 100, 144]);
    if (x1 === x2) return null;
    const fa = (x2 / x1) ** p, y2 = inv ? y1 / fa : y1 * fa;
    if (!entero(y2) || y2 > 5000) return null;
    const otra = p === 2 ? 3 : 2, fo = (x2 / x1) ** otra;
    return cerrar(rng, { datos: { tipo: 'potencia', p, inv, x1, y1, x2 }, datos_: [dato], correcta: y2,
      errores: [e('AR7', inv ? y1 * x1 / x2 : y1 * x2 / x1, t => `Sin ${p === 2 ? 'el cuadrado' : 'el cubo'}, con x sola, da ${t}.`),
        e('MP-POT', inv ? y1 / fo : y1 * fo, t => `Con ${otra === 3 ? 'el cubo' : 'el cuadrado'}, que no es la potencia del enunciado, da ${t}.`),
        e('AR8', inv ? y1 * fa : y1 / fa, t => `La relación es ${inv ? 'IP' : 'DP'}: al revés da ${t}.`)],
      enunciado: [`${txt}. Cuando x = ${x1}, y = ${y1}.`], pregunta: [`¿Cuánto vale y cuando x = ${x2}?`],
      solucion: [[`x${p === 2 ? '²' : '³'} pasa de ${x1 ** p} a ${x2 ** p}.`], [`y = ${y1} ${inv ? '×' : '÷'} ${x1 ** p} ${inv ? '÷' : '×'} ${x2 ** p} = ${f(y2)}.`]] });
  }
  function tAbc(rng) {
    const A1 = rng.elegir([6, 8, 9, 12, 16, 18, 20, 24, 36]), B1 = rng.entero(2, 9), C1 = rng.entero(1, 5), B2 = rng.entero(2, 12), C2 = rng.entero(1, 6);
    if (B1 === B2 || C1 === C2) return null;
    const A2 = A1 * (B2 / B1) * (C1 / C2) ** 2;
    if (!entero(A2)) return null;
    return cerrar(rng, { datos: { tipo: 'abc', A1, B1, C1, B2, C2 }, datos_: [D.abc], correcta: A2,
      errores: [e('MP-POT', A1 * (B2 / B1) * (C1 / C2), t => `Sin el cuadrado de P da ${t}.`), e('MP-SOLOUNO', A1 * B2 / B1, t => `Solo con el cambio de N da ${t}.`),
        e('MP-SOLOUNO', A1 * (C1 / C2) ** 2, t => `Solo con el cambio de P da ${t}.`), e('AR8', A1 * (B2 / B1) * (C2 / C1) ** 2, t => `Con P² como DP da ${t}.`)],
      enunciado: [`Una magnitud M es DP a N e IP al cuadrado de P. Cuando N = ${B1} y P = ${C1}, M = ${A1}.`], pregunta: [`¿Cuánto vale M cuando N = ${B2} y P = ${C2}?`],
      solucion: [['M × P² ÷ N no cambia.'], [`M = ${A1} × ${C1 * C1} × ${B2} ÷ (${B1} × ${C2 * C2}) = ${f(A2)}.`]] });
  }

  // ---------- Idea 4: compuesta ----------
  function tObra(rng) {
    const n1 = rng.entero(4, 16), h1 = rng.elegir([4, 5, 6, 8, 10]), d1 = rng.entero(5, 20), L1 = rng.elegir([30, 40, 45, 60, 80, 90]);
    const n2 = rng.entero(4, 18), h2 = rng.elegir([4, 5, 6, 8, 10]), L2 = rng.elegir([30, 40, 45, 60, 80, 90]);
    const d2 = d1 * (n1 * h1) / (n2 * h2) * (L2 / L1);
    if (n1 === n2 || h1 === h2 || L1 === L2 || !entero(d2) || d2 < 2 || d2 > 60) return null;
    return cerrar(rng, { datos: { tipo: 'obra', n1, h1, d1, L1, n2, h2, L2 }, datos_: [D.obra], correcta: d2, unidad: 'días', unidad1: 'día', enteros: false,
      errores: [e('AR9', d1 * (n1 / n2) * (h2 / h1) * (L2 / L1), t => `Las horas al día son IP a los días: como DP da ${t}.`),
        e('AR9', d1 * (n1 / n2) * (L2 / L1), t => `Faltan las horas al día: sin ellas da ${t}.`),
        e('MP-SOLOUNO', d1 * (n1 * h1) / (n2 * h2), t => `Falta el cambio de la obra: sin él da ${t}.`),
        e('AR8', d1 * (n2 / n1) * (h2 / h1) * (L2 / L1), t => `Más obreros y más horas terminan antes: como DP da ${t}.`)],
      enunciado: [`${n1} obreros, trabajando ${h1} horas al día, hacen una zanja de ${L1} m en ${d1} días.`], pregunta: [`¿En cuántos días harán una zanja de ${L2} m ${n2} obreros que trabajen ${h2} horas al día?`],
      solucion: [['n × h × d ÷ obra no cambia.'], [`d = ${n1} × ${h1} × ${d1} × ${L2} ÷ (${L1} × ${n2} × ${h2}) = ${d2}.`]] });
  }
  function tMitad(rng) {
    const n = rng.entero(8, 24), D_ = rng.entero(12, 40), t = rng.entero(3, D_ - 4), llegan = rng.entero(0, 1) === 1, m = rng.entero(2, Math.floor(n / 2));
    const n2 = llegan ? n + m : n - m, resto = n * (D_ - t) / n2;
    if (!entero(resto) || resto < 2) return null;
    return cerrar(rng, { datos: { tipo: 'mitad', n, D: D_, t, m, llegan }, datos_: [D.obraD], correcta: t + resto, unidad: 'días', unidad1: 'día', enteros: false,
      errores: [e('AT-CUAL', resto, x => `${x} es lo que tardan en lo que falta; falta sumar los ${t} días del inicio.`),
        e('MP-LOHECHO', n * D_ / n2, x => `Toda la obra con ${n2} obreros da ${x}, pero ya habían hecho una parte.`),
        e('MP-FIJ', D_, x => `${x} era el plan con ${n} obreros; con otra gente cambia.`),
        e('AR8', t + n2 * (D_ - t) / n, x => `Tratar los obreros como DP da ${x}.`)],
      enunciado: [`${n} obreros harían una obra en ${D_} días. Al terminar el día ${t}, ${llegan ? `llegan ${m} obreros más` : `se van ${m} obreros`}.`], pregunta: ['¿En cuántos días, en total, se termina la obra?'],
      solucion: [[`Faltan ${n} × ${D_ - t} = ${n * (D_ - t)} días-obrero; los hacen ${n2} en ${resto} días.`], [`${t} + ${resto} = ${t + resto}.`]] });
  }
  const EF = [[2, 'el doble'], [3, 'el triple'], [1.5, 'la mitad más'], [4 / 3, 'un tercio más']];
  const OBRAW = { 1: 'la misma obra', 2: 'una obra del doble de tamaño', 3: 'una obra del triple de tamaño' };
  function tEficiencia(rng) {
    const [ef, et] = rng.elegir(EF), n1 = rng.entero(6, 20), d1 = rng.entero(6, 30), n2 = rng.entero(4, 20), W = rng.entero(1, 3);
    const d2 = d1 * n1 / (n2 * ef) * W;
    if (n1 === n2 || !entero(d2) || d2 < 2) return null;
    return cerrar(rng, { datos: { tipo: 'eficiencia', n1, d1, n2, e: ef, W }, datos_: [D.ef], correcta: d2, unidad: 'días', unidad1: 'día', enteros: false,
      errores: [e('MP-EF', d1 * n1 / n2 * W, t => `Sin la eficiencia da ${t}.`), e('MP-EF', d1 * n1 / n2 * ef * W, t => `Multiplicar por la eficiencia la usa al revés: da ${t}.`),
        e('MP-SOLOUNO', d1 * n1 / (n2 * ef), t => `Sin el tamaño de la obra da ${t}.`), e('AR8', d1 * n2 / (n1 * ef) * W, t => `Tratar los obreros como DP da ${t}.`)],
      enunciado: [`${n1} obreros hacen una obra en ${d1} días.`], pregunta: [`¿En cuántos días harán ${OBRAW[W]} ${n2} obreros que rinden, cada uno, ${et} que los primeros?`],
      solucion: [['n × e × d ÷ obra no cambia.'], [`d = ${n1} × ${d1} × ${W} ÷ (${n2} × ${f(ef)}) = ${d2}.`]] });
  }

  // ---------- Idea 5: reparto directo ----------
  const NOMBRES = [['Ana', 'Beto', 'Carla'], ['Rosa', 'Iván', 'Lucía'], ['Marta', 'Pedro', 'Sara']];
  function tParte(rng) {
    const ind = [rng.entero(1, 9), rng.entero(1, 9), rng.entero(1, 9)];
    if (new Set(ind).size < 3 || mcd(mcd(ind[0], ind[1]), ind[2]) !== 1) return null;
    const S = ind[0] + ind[1] + ind[2], k = rng.elegir([10, 20, 25, 30, 40, 50, 60, 100]), T = S * k, j = rng.entero(0, 2), nom = rng.elegir(NOMBRES);
    if (!entero(T / 3)) return null;
    const inv = ind.map(x => 1 / x), si = inv[0] + inv[1] + inv[2];
    return cerrar(rng, { datos: { tipo: 'parte', ind, T, j }, datos_: [D.rep], correcta: ind[j] * k, unidad: 'soles', enteros: false,
      errores: [e('MP-IGUAL', T / 3, t => `En partes iguales, ${T} ÷ 3 da ${t}.`), e('AR10', T * inv[j] / si, t => `Como reparto inverso da ${t}; este es directo.`),
        e('MP-UNO', k, t => `${t} es lo que vale cada unidad, k; falta multiplicar por ${ind[j]}.`), e('AT-CUAL', ind[(j + 1) % 3] * k, t => `${t} es lo de ${nom[(j + 1) % 3]}.`)],
      enunciado: [`Se reparten S/ ${T} entre ${listaY(nom)}, en forma directamente proporcional a ${listaY(ind)}.`], pregunta: [`¿Cuánto recibe ${nom[j]}?`],
      solucion: [[`k = ${T} ÷ ${S} = ${k}.`], [`${ind[j]} × ${k} = ${ind[j] * k}.`]] });
  }
  function tDiferencia(rng) {
    const s = [rng.entero(1, 9), rng.entero(1, 9), rng.entero(1, 9)].sort((a, b) => a - b);
    if (new Set(s).size < 3 || mcd(mcd(s[0], s[1]), s[2]) !== 1) return null;
    const ind = [s[1], s[0], s[2]], k = rng.elegir([10, 15, 20, 25, 30, 40, 50]), dI = s[2] - s[0], Dv = dI * k, S = s[0] + s[1] + s[2];
    return cerrar(rng, { datos: { tipo: 'diferencia', ind, D: Dv }, datos_: [D.rep], correcta: S * k, unidad: 'soles',
      errores: [e('MP-UNO', Dv * S, t => `${Dv} vale ${dI} partes, no una: ${Dv} × ${S} da ${t}.`), e('MP-UNO', k, t => `${t} es k; falta multiplicar por ${S}.`),
        e('AT-CUAL', s[2] * k, t => `${t} es la parte mayor, no el total.`), e('MP-IGUAL', Dv * 3, t => `Tomar la diferencia como cada parte da ${t}.`)],
      enunciado: [`Una suma se reparte en forma directamente proporcional a ${listaY(ind)}. La parte mayor excede a la menor en S/ ${Dv}.`], pregunta: ['¿Cuál es la suma repartida?'],
      solucion: [[`k = ${Dv} ÷ ${dI} = ${k}.`], [`${S} × ${k} = ${S * k}.`]] });
  }
  function tIguales(rng) {
    const ind = [rng.entero(2, 9), rng.entero(2, 9), rng.entero(2, 9)];
    if (new Set(ind).size < 3 || mcd(mcd(ind[0], ind[1]), ind[2]) !== 1) return null;
    const S = ind[0] + ind[1] + ind[2], k = rng.elegir([20, 30, 40, 50, 60, 100]), T = S * k, M = Math.max(...ind), m = Math.min(...ind), nom = rng.elegir(NOMBRES), jM = ind.indexOf(M);
    if (!entero(T / 3) || M * k <= T / 3) return null;
    return cerrar(rng, { datos: { tipo: 'iguales', ind, T }, datos_: [D.rep], correcta: M * k - T / 3, unidad: 'soles', enteros: false,
      errores: [e('AT-CUAL', M * k, t => `${t} es lo que recibe ${nom[jM]}; falta restar ${T / 3}.`), e('MP-IGUAL', T / 3, t => `${t} es la parte igual.`),
        e('MP-UNO', k, t => `${T} ÷ ${S} da ${t}: es lo que vale cada año de edad, k. Falta multiplicarlo por ${M} y restar la parte igual.`),
        e('AT-CUAL', (M - m) * k, t => `${t} es lo que le lleva al menor, no a la parte igual.`), e('MP-UNO', T / M, t => `${T} ÷ ${M} = ${t} divide entre una edad.`)],
      enunciado: [`${listaY(nom)} reparten S/ ${T} en forma directamente proporcional a sus edades: ${listaY(ind)} años.`], pregunta: [`¿Cuánto más recibe ${nom[jM]} que si se repartiera en partes iguales?`],
      solucion: [[`k = ${T} ÷ ${S} = ${k}; ${nom[jM]} recibe ${M} × ${k} = ${M * k}.`], [`${M * k} − ${T / 3} = ${M * k - T / 3}.`]] });
  }

  // ---------- Idea 6: inverso y compuesto ----------
  const INVS = [[2, 3, 6], [1, 2, 3], [2, 3, 4], [3, 4, 6], [1, 3, 4], [2, 5, 10], [4, 6, 12], [3, 6, 9], [2, 4, 5], [1, 2, 4]];
  function tInverso(rng) {
    const ind = rng.barajar(rng.elegir(INVS).slice()), mm = ind.reduce(mcm, 1), w = ind.map(x => mm / x), S = w[0] + w[1] + w[2];
    const k = rng.elegir([10, 20, 25, 30, 40, 50, 60, 100]), T = S * k, j = rng.entero(0, 2), nom = rng.elegir(NOMBRES), sd = ind[0] + ind[1] + ind[2];
    return cerrar(rng, { datos: { tipo: 'inverso', ind, T, j }, datos_: [D.inv, D.escala], correcta: w[j] * k, unidad: 'soles', enteros: false,
      errores: [e('AR10', T * ind[j] / sd, t => `Hecho como directo, da ${t}; este es inverso.`), e('MP-IGUAL', T / 3, t => `En partes iguales da ${t}.`),
        e('MP-UNO', k, t => `${t} es k; falta multiplicar por ${w[j]}.`), e('AT-CUAL', w[(j + 1) % 3] * k, t => `${t} es lo de ${nom[(j + 1) % 3]}.`)],
      enunciado: [`Se reparten S/ ${T} entre ${listaY(nom)}, en forma inversamente proporcional a ${listaY(ind)}.`], pregunta: [`¿Cuánto recibe ${nom[j]}?`],
      solucion: [[`Directo a los inversos; por ${mm}: ${listaY(w)}.`], [`k = ${T} ÷ ${S} = ${k}; ${w[j]} × ${k} = ${w[j] * k}.`]] });
  }
  function tAciertos(rng) {
    const a1 = rng.entero(6, 20), e1 = rng.entero(1, 8), a2 = rng.entero(6, 20), e2 = rng.entero(1, 8), G = rng.elegir([600, 900, 1200, 1500, 1800, 2400, 3000, 3600]);
    const w1 = a1 / e1, w2 = a2 / e2, p1 = G * w1 / (w1 + w2), nom = rng.elegir(NOMBRES);
    if (a1 === a2 || e1 === e2 || Math.abs(w1 - w2) < 1e-9 || !entero(p1)) return null;
    return cerrar(rng, { datos: { tipo: 'aciertos', a1, e1, a2, e2, G }, datos_: [D.comp], correcta: p1, unidad: 'soles', enteros: false,
      errores: [e('MP-SOLOUNO', G * a1 / (a1 + a2), t => `Solo con los aciertos da ${t}.`), e('MP-SOLOUNO', G * (1 / e1) / (1 / e1 + 1 / e2), t => `Solo con los errores da ${t}.`),
        e('AR10', G * a1 * e1 / (a1 * e1 + a2 * e2), t => `Multiplicando por los errores en vez de dividir da ${t}.`), e('MP-IGUAL', G / 2, t => `En partes iguales da ${t}.`)],
      enunciado: [`Se reparten S/ ${G} entre ${nom[0]} y ${nom[1]}, en forma DP a sus aciertos e IP a sus errores. ${nom[0]}: ${a1} aciertos y ${e1} ${plural(e1, 'error', 'errores')}; ${nom[1]}: ${a2} aciertos y ${e2} ${plural(e2, 'error', 'errores')}.`],
      pregunta: [`¿Cuánto recibe ${nom[0]}?`],
      solucion: [['Peso: aciertos ÷ errores.'], [`${G} × ${a1 * e2} ÷ (${a1 * e2} + ${a2 * e1}) = ${f(p1)}.`]] });
  }
  function tCompania(rng) {
    const cs = [2000, 3000, 4000, 5000, 6000, 8000], c1 = rng.elegir(cs), m1 = rng.entero(3, 12), c2 = rng.elegir(cs), m2 = rng.entero(3, 12);
    const w1 = c1 * m1, w2 = c2 * m2, G = rng.elegir([1800, 2400, 3000, 3500, 4200, 4500, 5000, 6000]), p1 = G * w1 / (w1 + w2), nom = rng.elegir(NOMBRES);
    if (c1 === c2 || m1 === m2 || w1 === w2 || !entero(p1)) return null;
    return cerrar(rng, { datos: { tipo: 'compania', c1, m1, c2, m2, G }, datos_: [D.cia], correcta: p1, unidad: 'soles', enteros: false,
      errores: [e('MP-SOLOUNO', G * c1 / (c1 + c2), t => `Solo con los capitales da ${t}.`), e('MP-SOLOUNO', G * m1 / (m1 + m2), t => `Solo con los meses da ${t}.`),
        e('MP-IGUAL', G / 2, t => `En partes iguales da ${t}.`), e('AT-CUAL', G - p1, t => `${t} es lo que le toca a ${nom[1]}.`)],
      enunciado: [`${nom[0]} puso S/ ${c1} en un negocio durante ${m1} meses y ${nom[1]}, S/ ${c2} durante ${m2} meses. Ganaron S/ ${G}.`], pregunta: [`¿Cuánto le toca a ${nom[0]}?`],
      solucion: [[`Pesos: ${c1} × ${m1} = ${w1} y ${c2} × ${m2} = ${w2}.`], [`${G} × ${w1} ÷ ${w1 + w2} = ${f(p1)}.`]] });
  }

  const CONSTR = {
    'dp-falta': tDpFalta, 'dp-tabla': tDpTabla, afin: tAfin,
    'ip-falta': tIpFalta, 'ip-tabla': tIpTabla, rapidez: tRapidez,
    'dos-cambios': tDosCambios, potencia: tPotencia, abc: tAbc,
    obra: tObra, mitad: tMitad, eficiencia: tEficiencia,
    parte: tParte, diferencia: tDiferencia, iguales: tIguales,
    inverso: tInverso, aciertos: tAciertos, compania: tCompania,
  };
  const TIPOS_POR_IDEA = {
    directa: ['dp-falta', 'dp-tabla', 'afin'],
    inversa: ['ip-falta', 'ip-tabla', 'rapidez'],
    varias: ['dos-cambios', 'potencia', 'abc'],
    compuesta: ['obra', 'mitad', 'eficiencia'],
    reparto: ['parte', 'diferencia', 'iguales'],
    'inverso-compuesto': ['inverso', 'aciertos', 'compania'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 5000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'dp-falta': return d.k * d.x2;
      case 'dp-tabla': return d.k * d.x2 + d.y3 / d.k;
      case 'afin': return d.F + d.p * d.x3;
      case 'ip-falta': return d.x1 * d.y1 / d.x2;
      case 'ip-tabla': return d.k / d.x2 + d.k / d.y3;
      case 'rapidez': return d.v1 * (60 * d.h + d.mi) / d.v2;
      case 'dos-cambios': return d.y1 * d.x2 * d.z1 / (d.x1 * d.z2);
      case 'potencia': { const fa = (d.x2 / d.x1) ** d.p; return d.inv ? d.y1 / fa : d.y1 * fa; }
      case 'abc': return d.A1 * d.B2 * d.C1 * d.C1 / (d.B1 * d.C2 * d.C2);
      case 'obra': return d.n1 * d.h1 * d.d1 * d.L2 / (d.L1 * d.n2 * d.h2);
      case 'mitad': return d.t + d.n * (d.D - d.t) / (d.llegan ? d.n + d.m : d.n - d.m);
      case 'eficiencia': return d.n1 * d.d1 * d.W / (d.n2 * d.e);
      case 'parte': return d.T * d.ind[d.j] / (d.ind[0] + d.ind[1] + d.ind[2]);
      case 'diferencia': { const s = d.ind.slice().sort((a, b) => a - b); return d.D / (s[2] - s[0]) * (s[0] + s[1] + s[2]); }
      case 'iguales': return d.T * Math.max(...d.ind) / (d.ind[0] + d.ind[1] + d.ind[2]) - d.T / 3;
      case 'inverso': { const w = d.ind.map(x => 1 / x); return d.T * w[d.j] / (w[0] + w[1] + w[2]); }
      case 'aciertos': { const w1 = d.a1 / d.e1, w2 = d.a2 / d.e2; return d.G * w1 / (w1 + w2); }
      case 'compania': return d.G * d.c1 * d.m1 / (d.c1 * d.m1 + d.c2 * d.m2);
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Magnitudes proporcionales y reparto: directa, inversa, varias, obra y repartos', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
