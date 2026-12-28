/*
 * Teoría de «Diagramas de flujo y operadores» (razonamiento-matematico.diagramas-de-flujo). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 17 del plan de calidad (docs/plan-calidad.md §7), rama «Tiempo y datos» de razonamiento
 * matemático. Propuesta: docs/etapa17/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: una regla escrita se cumple al pie de la letra, en su orden y con el valor de ese momento.
 *   1. paso-a-paso «Cada paso cambia el valor» (la pizarra del puesto de jugos) · 2. condicion «La condición elige un
 *   camino» (la balanza de la agencia) · 3. seguir-un-bucle «Repetir mientras se cumpla» (el frasco de las monedas) ·
 *   4. contador-y-acumulador «Contar no es sumar» (la libreta de ahorro) · 5. operadores «El operador trae su regla» (la
 *   máquina de las dos tarjetas) · 6. tabla-de-operacion «La tabla, el neutro y el inverso» (la perilla del ventilador).
 * seguir-un-bucle, contador-y-acumulador y operadores conservan su id con otra Predice; paso-a-paso, condicion y
 * tabla-de-operacion son nuevas. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionDF, estudiadaDF).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por letra; la pieza rm-flujo fija sus papeles y la prueba de la unidad lo comprueba):
 *   o naranja ... x, el valor que cambia; a, el primer dato de un operador.
 *   i turquesa .. y, el segundo registro; S, el acumulador; b, el segundo dato de un operador.
 *   f violeta ... lo pedido, ya hallado. En las figuras, solo al resolver.
 *   tinta ....... C (el contador), e (el neutro), n (un dato desconocido), las condiciones y los números de todos los
 *                 días. Sin verde ni carmín.
 * Letras (letras): x, y, C, S, a, b, e, n. «←» se lee «recibe»; «∗» y «#» son operadores definidos en cada problema.
 * Errores: DF-01 a DF-13 de la investigación (docs/investigacion/etapas-17-20/…, de segunda mano o hipótesis) y DF-14
 * (nuevo, hipótesis): responder el contador por el acumulador, o al revés.
 * Todo número lo calcula el motor de la unidad (correr, evaluar y las tablas): nada escrito a mano sin su «espera».
 * Historia: los diagramas de Goldstine y von Neumann (1947). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: seguir un diagrama caja por caja y decir qué valor queda.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla el valor final, el valor mostrado o el número de vueltas de un diagrama.
 *   Orden de atención: 1.º el diagrama · 2.º la tabla de valores · acción: cambiar el inicio o el orden.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿la segunda caja usa el valor del inicio o el que dejó la primera?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-flujo';
  const num = v => String(Math.round(v * 1000) / 1000).replace('-', '−').replace('.', ',');
  // Las letras, cada una con el color de su papel (molde §5b).
  const X = { v: 'c-o', t: 'x' }, Y = { v: 'c-i', t: 'y' }, S = { v: 'c-i', t: 'S' }, C = 'C';
  const A = { v: 'c-o', t: 'a' }, B = { v: 'c-i', t: 'b' };
  const LETRA = { x: X, y: Y, S, C };
  const PAPEL = { x: 'dato', y: 'factor', S: 'factor' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const lista = xs => (xs.length < 2 ? xs.map(num).join('') : `${xs.slice(0, -1).map(num).join(', ')} y ${num(xs[xs.length - 1])}`);
  const vueltasTxt = k => (k === 0 ? 'ninguna vuelta' : k === 1 ? '1 vuelta' : `${k} vueltas`);
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Opciones de texto: la correcta y los errores con un texto distinto (hasta cuatro).
  // Fuga de forma (auditoría, 10 dic): si los distractores caen casi todos a un lado de la correcta, la correcta queda
  // siempre en el mismo puesto al ordenar las opciones («la tercera menor»). Con respuestas numéricas se elige, al azar
  // entre lo posible y con un azar sembrado por el propio caso, cuántos distractores van por debajo de la correcta.
  const valorDe = t => { const m = /^(Ninguna|−?\d+)/.exec(String(t)); return m ? (m[1] === 'Ninguna' ? 0 : +m[1].replace('−', '-')) : NaN; };
  function opcionesTexto(correcta, distractores, max = 4) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }], cand = [];
    for (const d of distractores) {
      if (!d || d.texto === undefined || /NaN|undefined|Infinity/.test(d.texto) || vistos.has(d.texto)) continue;
      vistos.add(d.texto); cand.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    const vc = valorDe(correcta), m = Math.min(max - 1, cand.length);
    if (Number.isNaN(vc) || cand.some(d => Number.isNaN(valorDe(d.texto)))) return ops.concat(cand.slice(0, m));
    const r = azar([...cand.map(d => d.texto), correcta].join('|').split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7));
    const abajo = cand.filter(d => valorDe(d.texto) < vc), arriba = cand.filter(d => valorDe(d.texto) > vc);
    const k = r.ent(Math.max(0, m - arriba.length), Math.min(abajo.length, m));
    const toma = (xs, j) => { const l = xs.slice(); for (let i = l.length - 1; i > 0; i--) { const q = Math.floor(r() * (i + 1)); [l[i], l[q]] = [l[q], l[i]]; } return l.slice(0, j); };
    return ops.concat(toma(abajo, k), toma(arriba, m - k));
  }
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 300; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    throw new Error('conOpciones: sin caso');
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });

  // ====================================================================================================================
  // ---------- El motor: instrucciones, condiciones y recorrido ----------
  // Una instrucción: { v (la variable que cambia), lee (la que lee), t (el texto de la caja), f(e) → valor nuevo,
  // cu(e) → la cuenta escrita con los valores de ese momento, dice (en palabras) }. mostrar: { sal: true, v, t }.
  const sg = k => (k < 0 ? '−' : '+');
  const OPS = {
    mas: (v, k) => ({ v, lee: v, t: `${v} ← ${v} ${sg(k)} ${Math.abs(k)}`, f: e => e[v] + k, cu: e => `${num(e[v])} ${sg(k)} ${Math.abs(k)}`, dice: k < 0 ? `le resta ${-k}` : `le suma ${k}` }),
    por: (v, k) => ({ v, lee: v, t: `${v} ← ${k}${v}`, f: e => e[v] * k, cu: e => `${k} × ${num(e[v])}`, dice: k === 2 ? 'lo duplica' : k === 3 ? 'lo triplica' : `lo multiplica por ${k}` }),
    entre: (v, k) => ({ v, lee: v, t: `${v} ← ${v} ÷ ${k}`, f: e => e[v] / k, cu: e => `${num(e[v])} ÷ ${k}`, dice: `lo divide entre ${k}` }),
    lin: (v, k, c) => ({ v, lee: v, t: `${v} ← ${k}${v} ${sg(c)} ${Math.abs(c)}`, f: e => e[v] * k + c, cu: e => `${k} × ${num(e[v])} ${sg(c)} ${Math.abs(c)}`, dice: `lo multiplica por ${k} y ${c < 0 ? `le resta ${-c}` : `le suma ${c}`}` }),
    suma: (v, w) => ({ v, lee: w, t: `${v} ← ${v} + ${w}`, f: e => e[v] + e[w], cu: e => `${num(e[v])} + ${num(e[w])}`, dice: `le suma el valor de ${w}` }),
    mostrar: v => ({ sal: true, v, t: `mostrar ${v}` }),
  };
  const CMP = { '<': (p, q) => p < q, '>': (p, q) => p > q, '≤': (p, q) => p <= q, '≥': (p, q) => p >= q };
  const PALABRA = { '<': 'menor que', '>': 'mayor que', '≤': 'menor o igual que', '≥': 'mayor o igual que' };
  // Una condición: cond('x', '<', 20), cond('x', '<', 'y') o cond('x', 'par').
  function cond(v, s, k) {
    if (s === 'par') return { v, s, t: `¿${v} es par?`, c: e => e[v] % 2 === 0, frase: e => `${num(e[v])} ${e[v] % 2 === 0 ? 'es par' : 'no es par'}` };
    const der = e => (typeof k === 'string' ? e[k] : k);
    return { v, s, k, t: `¿${v} ${s} ${k}?`, c: e => CMP[s](e[v], der(e)), frase: e => `${num(e[v])} ${CMP[s](e[v], der(e)) ? 'es' : 'no es'} ${PALABRA[s]} ${num(der(e))}` };
  }
  // Un programa: { ini: { x: 4 }, caja: 'texto de la caja de inicio' (opcional), items: [instrucción | { dec: condición,
  // si: [..], no: [..] } | { mientras: condición, cuerpo: [..] }] }.
  // correr(p, modo) lo recorre. modo cambia el recorrido como lo haría un error: orden (las dos últimas cajas al
  // revés), falta (sin la última caja), viejo (la última caja lee el valor del inicio), flip: k (el rombo k sale por la
  // otra rama), ambas (las dos ramas), viejoCond (el rombo pregunta por el valor del inicio), ninguna (ninguna rama),
  // menos y mas (una vuelta menos o una más), post (el cuerpo va antes de la primera pregunta), ordenCuerpo (las dos
  // primeras cajas del cuerpo al revés).
  function correr(p, m = {}) {
    const e = Object.assign({}, p.ini), out = [], pasos = [], ramas = [], filas = [];
    let vueltas = 0, nd = 0;
    const hacer = (op, viejo) => {
      const antes = Object.assign({}, e);
      if (op.sal) { out.push(e[op.v]); pasos.push({ op, antes, sale: e[op.v] }); return; }
      e[op.v] = op.f(viejo ? Object.assign({}, e, { [op.lee]: p.ini[op.lee] }) : e);
      pasos.push({ op, antes, queda: e[op.v] });
    };
    let items = p.items.slice();
    const planos = items.map((it, i) => (it.dec || it.mientras || it.sal ? -1 : i)).filter(i => i >= 0);
    if (m.orden && planos.length >= 2) { const [i, j] = planos.slice(-2); [items[i], items[j]] = [items[j], items[i]]; }
    if (m.falta && planos.length) items = items.filter((_, i) => i !== planos[planos.length - 1]);
    const ultimo = planos[planos.length - 1];
    items.forEach((it, i) => {
      if (it.dec) {
        let r = it.dec.c(m.viejoCond ? p.ini : e);
        if (m.flip === nd) r = !r;
        nd++; ramas.push({ r, e: Object.assign({}, e), dec: it.dec });
        if (m.ninguna) return;
        if (m.ambas) { (it.si || []).forEach(o => hacer(o)); (it.no || []).forEach(o => hacer(o)); } else ((r ? it.si : it.no) || []).forEach(o => hacer(o));
      } else if (it.mientras) {
        let cuerpo = it.cuerpo.slice();
        if (m.ordenCuerpo) [cuerpo[0], cuerpo[1]] = [cuerpo[1], cuerpo[0]];
        // Las vueltas que de verdad da: con una copia.
        let normal = 0;
        { const c = Object.assign({}, e); while (it.mientras.c(c)) { for (const o of it.cuerpo) if (!o.sal) c[o.v] = o.f(c); if (++normal > 40) throw new Error('el bucle no termina'); } }
        let quiere = normal + (m.mas ? 1 : 0) - (m.menos ? 1 : 0);
        if (m.post) { quiere = 0; const c = Object.assign({}, e); do { for (const o of it.cuerpo) if (!o.sal) c[o.v] = o.f(c); quiere++; } while (it.mientras.c(c) && quiere < 40); }
        if (quiere < 0) { vueltas = NaN; return; }
        for (let k = 0; k < quiere; k++) { const n0 = out.length; cuerpo.forEach(o => hacer(o)); filas.push({ e: Object.assign({}, e), sale: out.slice(n0) }); }
        vueltas = quiere;
      } else hacer(it, m.viejo && i === ultimo);
    });
    return { e, out, pasos, ramas, filas, vueltas };
  }
  // Lo que se pide: una variable ('x', 'y', 'S', 'C'), 'mostrado' (lo que escribe la primera caja «mostrar»), 'ultimo'
  // (lo último mostrado), 'suma' (la suma de lo mostrado), 'cuenta' (cuántos valores se muestran) o 'vueltas'.
  function valor(run, pide) {
    if (pide === 'mostrado') return run.out[0];
    if (pide === 'ultimo') return run.out[run.out.length - 1];
    if (pide === 'suma') return run.out.reduce((s, v) => s + v, 0);
    if (pide === 'cuenta') return run.out.length;
    if (pide === 'vueltas') return run.vueltas;
    return run.e[pide];
  }
  const resolver = (p, pide, m) => { try { const v = valor(correr(p, m), pide); return Number.isFinite(v) ? v : undefined; } catch (err) { return undefined; } };
  const clave = (p, pide) => `${JSON.stringify(p.ini)}|${p.items.map(it => (it.dec ? `${it.dec.t}${(it.si || []).map(o => o.t)}/${(it.no || []).map(o => o.t)}` : it.mientras ? `${it.mientras.t}${it.cuerpo.map(o => o.t)}` : it.t)).join(';')}|${pide}`;
  // El diagrama de un programa, para la pieza. o.pregunta: la variable del inicio que va con «?»; o.extra: lo demás.
  function diag(p, o = {}) {
    const nodos = [], saltos = [];
    if (p.caja) { nodos.push({ k: 'ini', t: 'Inicio' }); nodos.push({ k: 'pro', t: p.caja }); }
    else nodos.push({ k: 'ini', t: `Inicio: ${Object.keys(p.ini).map(k => `${k} = ${o.pregunta === k ? '?' : num(p.ini[k])}`).join(', ')}` });
    const cajas = ops => { const r = []; for (const op of ops) { if (r.length && r[r.length - 1].junta) { r[r.length - 1].t += `, ${op.t}`; r[r.length - 1].junta = op.junta; } else r.push({ k: op.sal ? 'sal' : 'pro', t: op.t, junta: op.junta }); } return r.map(c => ({ k: c.k, t: c.t })); };
    for (const it of p.items) {
      if (it.dec) {
        const d = nodos.length; nodos.push({ k: 'dec', t: it.dec.t });
        nodos.push(...cajas(it.si));
        if ((it.no || []).length) {
          const a = nodos.length - 1; nodos[a].sigue = false; nodos.push(...cajas(it.no));
          saltos.push({ de: d, a: a + 1, lado: 'der', rot: 'no' }); saltos.push({ de: a, a: nodos.length, lado: 'izq' });
        } else saltos.push({ de: d, a: nodos.length, lado: 'der', rot: 'no' });
      } else if (it.mientras) {
        const d = nodos.length; nodos.push({ k: 'dec', t: it.mientras.t }); nodos.push(...cajas(it.cuerpo));
        nodos[nodos.length - 1].sigue = false;
        saltos.push({ de: nodos.length - 1, a: d, lado: 'izq' }); saltos.push({ de: d, a: nodos.length, lado: 'der', rot: 'no' });
      } else nodos.push(...cajas([it]));
    }
    nodos.push({ k: 'fin', t: 'Fin' });
    return Object.assign({ escena: 'flujo', nodos, saltos }, o.extra);
  }
  const figP = (p, o) => fig(diag(p, o));
  // La cuenta de una caja, como ecuación: «x ← 2 × 4 = 8».
  const cuentaDe = ps => [LETRA[ps.op.v] || ps.op.v, ` ← ${ps.op.cu(ps.antes)} = ${num(ps.queda)}`];
  const cadena = (v, vals, fin) => [LETRA[v] || v, `: ${vals.slice(0, fin ? -1 : undefined).map(num).join(' → ')}`].concat(fin ? [vals.length > 1 ? ' → ' : '', F(num(vals[vals.length - 1]))] : []);
  // El resuelto de un programa, de 2 a 4 pasos con su porqué (ejemplos y «Así se resuelve»).
  function resuelto(p, run, pide) {
    const pasos = [], v = Object.keys(p.ini)[0], val = valor(run, pide);
    const bucle = p.items.find(it => it.mientras), decs = p.items.filter(it => it.dec);
    const muestra = ps => ({ texto: `La caja «${ps.op.t}» escribe el valor que ${ps.op.v} tiene en ese momento, ${num(ps.sale)}, y no lo cambia.` });
    const caja = ps => (ps.op.sal ? muestra(ps) : { texto: `La caja «${ps.op.t}» toma el valor que ${ps.op.v} tiene en ese momento, ${num(ps.antes[ps.op.v])}, y ${ps.op.dice}${ps.op.lee !== ps.op.v ? `, ${num(ps.antes[ps.op.lee])}` : ''}. El valor anterior de ${ps.op.v} se pierde.`, ecuacion: cuentaDe(ps) });
    if (bucle) {
      const c = bucle.mientras, n = run.vueltas, ult = run.filas.length ? run.filas[n - 1].e : run.e;
      pasos.push({ texto: `El rombo «${c.t}» se revisa antes de cada vuelta, con el valor de ese momento. El cuerpo se repite mientras la respuesta sea sí.` });
      if (n === 0) pasos.push({ texto: `En la primera visita, ${c.frase(p.ini)}: la respuesta es no, y el cuerpo no se ejecuta ninguna vez.`, ecuacion: [LETRA[c.v] || c.v, ` = ${num(p.ini[c.v])}:  0 vueltas`] });
      else pasos.push({ texto: `Se anota una fila por vuelta, con el valor de ${c.v} al terminarla. El bucle da ${vueltasTxt(n)}.`, ecuacion: cadena(c.v, [p.ini[c.v]].concat(run.filas.map(f => f.e[c.v]))) });
      if (n > 0) pasos.push({ texto: `Después de la vuelta ${n}, ${c.frase(ult)}: la respuesta es no y se sale del bucle.` });
      if (pide === 'suma') pasos.push({ texto: `Se mostraron ${lista(run.out)}. La pregunta pide sumarlos, no contarlos.`, ecuacion: [`${run.out.map(num).join(' + ')} = `, F(num(val))] });
      else if (pide === 'cuenta') pasos.push({ texto: `Se mostraron ${lista(run.out)}. La pregunta pide cuántos son, no cuánto suman.`, ecuacion: [F(num(val)), val === 1 ? ' valor' : ' valores'] });
      else if (pide === 'ultimo') pasos.push({ texto: `Se mostraron ${lista(run.out)}. El último en salir es el de la vuelta ${n}.`, ecuacion: [F(num(val))] });
      else if (pide === 'vueltas') pasos.push({ texto: 'Las vueltas son las veces que se ejecutó el cuerpo; la visita en que el rombo dice no, no cuenta.', ecuacion: [F(vueltasTxt(n))] });
      else if (pide === 'S') { const sum = run.filas.map((f, i) => f.e.S - (i ? run.filas[i - 1].e.S : p.ini.S)); pasos.push({ texto: `En cada vuelta, S recibe el valor que x tiene en ese momento: ${lista(sum)}. El acumulador los va sumando.`, ecuacion: [S, ` = ${sum.map(num).join(' + ')} = `, F(num(val))] }); }
      else if (pide === 'C') pasos.push({ texto: `El contador sube 1 en cada vuelta, valga lo que valga x: después de ${vueltasTxt(n)}, C vale ${n}.`, ecuacion: ['C = ', F(num(val))] });
      else pasos.push({ texto: n === 0 ? `Al salir, ${pide} conserva el valor del inicio: ninguna vuelta lo cambió.` : `Al salir, ${pide} conserva el valor que le dejó la última vuelta.`, ecuacion: [LETRA[pide] || pide, ' = ', F(num(val))] });
      return pasos.slice(0, 4);
    }
    if (decs.length) {
      let k = 0;
      const previos = run.pasos.filter(ps => !p.items.some(it => it.dec && ((it.si || []).includes(ps.op) || (it.no || []).includes(ps.op))));
      if (previos.length && !p.items[0].dec) pasos.push({ texto: `Antes del rombo, la caja «${previos[0].op.t}» cambia el valor: ${previos[0].op.dice}.`, ecuacion: cuentaDe(previos[0]) });
      for (const it of decs) {
        const rm = run.ramas[k++], ops = (rm.r ? it.si : it.no) || [], hechos = run.pasos.filter(ps => ops.includes(ps.op));
        const sigue = hechos.length ? `se sigue solo la flecha «${rm.r ? 'sí' : 'no'}», que lleva a «${hechos[0].op.t}»` : 'la flecha «no» se salta la caja de la otra rama';
        pasos.push({ texto: `Al rombo «${it.dec.t}» se llega con ${it.dec.v} = ${num(rm.e[it.dec.v])}. Como ${it.dec.frase(rm.e)}, ${sigue}.`, ecuacion: hechos.length ? cuentaDe(hechos[0]) : [LETRA[it.dec.v], ` sigue en ${num(rm.e[it.dec.v])}`] });
      }
      pasos.push({ texto: `La otra rama no se recorre en esta visita. Al llegar a «Fin», ${pide} vale ${num(val)}.`, ecuacion: [LETRA[pide] || pide, ' = ', F(num(val))] });
      return pasos.slice(-4);
    }
    // Una secuencia: una caja por paso si son pocas; si no, el recorrido entero y lo que se pide.
    if (run.pasos.length <= 3) run.pasos.forEach(ps => pasos.push(caja(ps)));
    else {
      const vars = Object.keys(p.ini);
      pasos.push({ texto: `Se sigue caja por caja, cada una con ${vars.length > 1 ? 'los valores' : 'el valor'} que dejó la anterior.`, ecuacion: run.pasos.filter(ps => !ps.op.sal).slice(0, 2).flatMap((ps, i) => (i ? [';  '] : []).concat(cuentaDe(ps))) });
      pasos.push({ texto: 'Las cajas que siguen leen esos valores nuevos, no los del inicio.', ecuacion: run.pasos.filter(ps => !ps.op.sal).slice(2).flatMap((ps, i) => (i ? [';  '] : []).concat(cuentaDe(ps))) });
    }
    if (pide === 'suma') pasos.push({ texto: `Se mostraron ${lista(run.out)}: cada «mostrar» escribió el valor de su momento.`, ecuacion: [`${run.out.map(num).join(' + ')} = `, F(num(val))] });
    else if (pide === 'mostrado' && (run.pasos.length > 3 || run.pasos[run.pasos.length - 1].op.sal !== true)) pasos.push({ texto: `«mostrar ${v}» escribe el valor de ese momento; las cajas de después ya no cambian lo mostrado.`, ecuacion: [F(num(val))] });
    else if (run.pasos.length > 3 || pide !== v) pasos.push({ texto: `Al llegar a «Fin», ${pide.length === 1 ? pide : v} vale ${num(val)}.`, ecuacion: [LETRA[pide] || LETRA[v], ' = ', F(num(val))] });
    return pasos.slice(0, 4);
  }
  // El resumen de un programa en un solo paso (la solución de «Ahora tú»).
  function resumen(p, run, pide) {
    const val = valor(run, pide), bucle = p.items.find(it => it.mientras), decs = p.items.filter(it => it.dec), v = Object.keys(p.ini)[0];
    if (bucle) {
      const c = bucle.mientras, n = run.vueltas, vals = [p.ini[c.v]].concat(run.filas.map(f => f.e[c.v]));
      const fin = n === 0 ? `En la primera visita al rombo, ${c.frase(p.ini)}: no se da ninguna vuelta.` : `El rombo se revisa antes de cada vuelta. Tras ${vueltasTxt(n)}, ${c.frase(run.filas[n - 1].e)}, y se sale.`;
      if (pide === 'suma') return { texto: `${fin} Se mostraron ${lista(run.out)}.`, ecuacion: [`${run.out.map(num).join(' + ')} = `, F(num(val))] };
      if (pide === 'cuenta') return { texto: `${fin} Se mostraron ${lista(run.out)}: se cuentan, no se suman.`, ecuacion: [F(num(val)), val === 1 ? ' valor' : ' valores'] };
      if (pide === 'vueltas') return { texto: fin, ecuacion: cadena(c.v, vals).concat(['  →  ', F(Mayus(vueltasTxt(n)))]) };
      if (pide === c.v) return { texto: fin, ecuacion: cadena(c.v, vals, true) };
      return { texto: `${fin} En el recorrido, ${c.v} pasa por ${lista(vals)}.`, ecuacion: [LETRA[pide] || pide, ' = ', F(num(val))] };
    }
    if (decs.length) {
      const rm = run.ramas[run.ramas.length - 1], n = run.ramas.length;
      return { texto: `${n > 1 ? `Al primer rombo se llega con ${v} = ${num(run.ramas[0].e[v])}: ${run.ramas[0].dec.frase(run.ramas[0].e)}. Al segundo` : 'Al rombo'} se llega con ${v} = ${num(rm.e[v])}: ${rm.dec.frase(rm.e)}, y se sigue solo la flecha «${rm.r ? 'sí' : 'no'}».`,
        ecuacion: cadena(v, [p.ini[v]].concat(run.pasos.map(ps => ps.queda)), true) };
    }
    if (pide === 'mostrado') return { texto: `«mostrar ${v}» escribe el valor que ${v} tiene cuando el recorrido pasa por esa caja; lo que viene después no lo cambia.`, ecuacion: cadena(v, [p.ini[v]].concat(run.pasos.filter(ps => !ps.op.sal && run.pasos.indexOf(ps) < run.pasos.findIndex(q => q.op.sal)).map(ps => ps.queda)), true) };
    if (Object.keys(p.ini).length > 1) return { texto: 'Cada caja lee los valores que hay en ese momento y cambia solo la variable de la izquierda de la flecha.', ecuacion: run.pasos.flatMap((ps, i) => (i ? [';  '] : []).concat([LETRA[ps.op.v], ` = ${num(ps.queda)}`])).concat(['  →  ', F(num(val))]) };
    if (pide === 'suma') return { texto: `Cada «mostrar ${v}» escribe el valor de su momento: se mostraron ${lista(run.out)}.`, ecuacion: [`${run.out.map(num).join(' + ')} = `, F(num(val))] };
    return { texto: 'Cada caja usa el valor que dejó la anterior, no el del inicio.', ecuacion: cadena(v, [p.ini[v]].concat(run.pasos.filter(ps => !ps.op.sal).map(ps => ps.queda)), true) };
  }

  // ---------- Los ejemplos de las ideas 1 a 4 ----------
  // ej(o): o.p el programa, o.pide lo pedido, o.espera lo que debe dar (se comprueba al cargar), o.alts (nivel 3): una
  // función (R, alt) → [[valor, motivo], …, [valor correcto]], donde R.<error> es el valor que da ese error en el motor
  // y alt(m) el de otro recorrido. o.sol: un resuelto escrito a mano (casos que el motor no recorre).
  const D_ASIG = 'x ← …: x recibe el resultado de la cuenta de la derecha, hecha con los valores de ese momento.';
  const D_MOSTRAR = 'mostrar x: escribe el valor que x tiene en ese momento, sin cambiarlo.';
  const D_ROMBO = 'Rombo: una pregunta; se sigue la flecha «sí» si se cumple y la flecha «no» si no.';
  const D_SIGNOS = '> mayor que; < menor que; ≥ mayor o igual que; ≤ menor o igual que.';
  const D_PAR = 'Par: que se divide entre 2 sin que sobre nada.';
  const D_BUCLE = 'La flecha que regresa al rombo repite las cajas mientras la respuesta sea «sí».';
  const D_CS = 'C ← C + 1: C sube en 1.  S ← S + x: S sube lo que vale x.';
  const ERRORES = ['orden', 'falta', 'viejo', 'ambas', 'viejoCond', 'ninguna', 'menos', 'mas', 'post', 'ordenCuerpo'];
  const palabras = t => (String(t).match(/[\p{L}\d]+/gu) || []).length;
  // Un operador y sus datos no se parten entre dos renglones («3 / ∗ 4»): espacios que no cortan (lector en frío, 10 dic).
  const pega = t => (typeof t === 'string' ? t.replace(/ ([∗#]) /g, '\u00a0$1\u00a0') : t);
  function armarEjemplo(o, val, figura, sol, casoId) {
    const un = o.un || '', txtDe = v => (typeof v === 'string' ? v : `${num(v)}${un}`), resp = txtDe(o.resp !== undefined ? o.resp : val);
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: pega(o.enun), datos: o.datos, figura, solucion: sol, respuesta: [F(resp)], _caso: casoId };
    if (!figura) delete e.figura;
    if (o.espera !== undefined && o.espera !== val) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${val}, no ${o.espera}`);
    if (o.alts) {
      const filas = o.alts, alts = filas.map(f => txtDe(f[0]));
      if (filas.some(f => f[0] === undefined) || new Set(alts).size !== alts.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas o sin valor: ${alts}`);
      const ic = filas.findIndex(f => f.length === 1);
      if (alts[ic] !== resp) throw new Error(`ejemplo «${o.titulo}»: la correcta no es ${alts[ic]} sino ${resp}`);
      if ('ABCDE'[ic] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta está en ${'ABCDE'[ic]}, no en ${o.letra}`);
      e.alternativas = alts;
      // Una alternativa en palabras va entre comillas, para que no se lea como el sujeto de la frase (lector en frío, 10 dic).
      const motivos = filas.filter(f => f.length > 1).map(f => `${/[a-záéíóúñ]/i.test(txtDe(f[0])) ? `«${txtDe(f[0])}»` : txtDe(f[0])} ${f[1]}`);
      const una = `${Mayus(motivos.join('; '))}.`, mitad = Math.ceil(motivos.length / 2);
      const lineas = palabras(una) <= 48 ? [una] : [motivos.slice(0, mitad), motivos.slice(mitad)].map(l => `${Mayus(l.join('; '))}.`);
      e.solucion = sol.concat(lineas.map(texto => ({ texto })));
      e.respuesta = [{ negrita: o.letra }, ', ', F(resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${o.titulo}»: ${e.solucion.length} líneas de resuelto (el tope es 4)`);
    return e;
  }
  // El resuelto de un ejemplo con alternativas: el recorrido en un paso y, si hace falta, lo que se pide en otro (las
  // dos líneas que quedan explican las alternativas).
  function corto(p, run, pide) {
    const r = resumen(p, run, pide), largo = resuelto(p, run, pide);
    return ['suma', 'cuenta', 'ultimo'].includes(pide) && p.items.some(it => it.mientras) ? [largo[1], largo[largo.length - 1]] : [r];
  }
  function ej(o) {
    const run = correr(o.p), val = valor(run, o.pide), R = {};
    for (const k of ERRORES) R[k] = resolver(o.p, o.pide, { [k]: true });
    R.otra = resolver(o.p, o.pide, { flip: 0 }); R.otra2 = resolver(o.p, o.pide, { flip: 1 });
    const alt = (m, pide) => resolver(m.p || o.p, pide || o.pide, m);
    return armarEjemplo(Object.assign({}, o, { alts: o.alts ? o.alts(R, alt, run) : null }), val, o.figura === null ? null : o.figura || figP(o.p), (o.sol || (o.alts ? corto(o.p, run, o.pide) : resuelto(o.p, run, o.pide).slice(o.recorta || 0))).concat(o.mas || []), clave(o.p, o.pide));
  }

  // ====================================================================================================================
  // ---------- Idea 1: cada paso cambia el valor ----------
  // Objeto de la primera pantalla: la pizarra del puesto de jugos (rm-flujo, objeto «pizarra»). Cambia: el inicio y el
  // orden de dos tarjetas. · Permanece: las dos tarjetas (sumar 4, sacar la mitad). · Progresa: la tabla de valores. · Se
  // reserva: duplicar y después sumar (Predice). · Debe verse: la segunda caja usa el valor que dejó la primera.
  const J1_OPS = { suma: OPS.mas('x', 4), mitad: OPS.entre('x', 2) };
  const progJ1 = v => ({ ini: { x: v.x0 }, items: v.orden === 'sm' ? [J1_OPS.suma, J1_OPS.mitad] : [J1_OPS.mitad, J1_OPS.suma] });
  const tablaX = (vals, o = {}) => ({ cols: ['paso', { t: 'x', papel: 'dato' }], reserva: o.reserva || vals.length,
    filas: vals.map((v, k) => ({ c: [k === 0 ? 'inicio' : String(k), { t: num(v), papel: o.fin && k === vals.length - 1 ? 'seguro' : 'dato' }], desde: o.pasoAPaso ? k : 0 })) });
  function dibujoJ1(v) {
    const p = progJ1(v), run = correr(p), vals = [v.x0].concat(run.pasos.map(ps => ps.queda));
    return fig(diag(p, { extra: { objeto: { tipo: 'pizarra', dentro: `x = ${num(run.e.x)}`, t: 'vasos por preparar' }, tabla: tablaX(vals) } }));
  }
  const SOL_J1 = [];
  for (const orden of ['sm', 'ms']) for (let x0 = 2; x0 <= 10; x0 += 2) if (correr(progJ1({ x0, orden })).e.x === 7) SOL_J1.push(`${orden}${x0}`);
  if (SOL_J1.join() !== 'sm10,ms6') throw new Error(`juego de la idea 1: ${SOL_J1}`);
  const P1 = { ini: { x: 4 }, items: [OPS.por('x', 2), OPS.mas('x', 3)] };   // la predicción: 4 → 8 → 11
  if (valor(correr(P1), 'x') !== 11 || resolver(P1, 'x', { orden: true }) !== 14 || resolver(P1, 'x', { viejo: true }) !== 7 || resolver(P1, 'x', { falta: true }) !== 8) throw new Error('predicción de la idea 1');
  // Los casos de «Así se resuelve» y «Ahora tú»: final (tres cajas), mostrado (una caja «mostrar» en medio) y dos (dos
  // registros que se leen entre sí).
  function casoSec(r, tipo, cual) {
    const base = cual === 'ahora' ? 0 : 9;   // «Así se resuelve» parte de otros valores
    for (let i = 0; i < 300; i++) {
      let p, pide;
      if (tipo === 'final') {
        p = { ini: { x: base + r.ent(2, 9) }, items: [r.elegir([OPS.por('x', 2), OPS.por('x', 3), OPS.mas('x', r.ent(2, 6))]), OPS.mas('x', r.elegir([-3, -2, 4, 5, 7])), r.elegir([OPS.por('x', 2), OPS.por('x', 3)])] };
        pide = 'x';
      } else if (tipo === 'mostrado') {
        p = { ini: { x: base + r.ent(3, 9) }, items: [OPS.por('x', r.elegir([2, 3])), OPS.mas('x', r.ent(2, 8)), OPS.mostrar('x'), r.elegir([OPS.por('x', 2), OPS.mas('x', -r.ent(1, 3))])] };
        pide = 'mostrado';
      } else {
        p = { ini: { x: base + r.ent(2, 6), y: r.ent(1, 9) }, items: [OPS.suma('y', 'x'), OPS.por('x', r.elegir([2, 3])), OPS.suma('y', 'x')] };
        pide = 'y';
      }
      const run = correr(p);
      if (!run.pasos.every(ps => ps.op.sal || (entero(ps.queda) && ps.queda > 0)) || usado('paso-a-paso', clave(p, pide))) continue;
      return { p, pide, run, val: valor(run, pide), tipo };
    }
    throw new Error('casoSec');
  }
  const enunSec = c => (c.tipo === 'mostrado' ? `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Qué valor escribe la caja «mostrar x»?`
    : c.tipo === 'dos' ? `El diagrama empieza con x = ${num(c.p.ini.x)} e y = ${num(c.p.ini.y)}. ¿Con qué valor termina y?`
      : `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Con qué valor termina x?`);
  const datosSec = c => (c.tipo === 'mostrado' ? [D_ASIG, D_MOSTRAR] : c.tipo === 'dos' ? ['x ← …, y ← …: la variable de la izquierda recibe el resultado de la cuenta, hecha con los valores de ese momento.'] : [D_ASIG]);
  function opcionesSec(c) {
    const { p, pide, run } = c, ops = p.items.filter(o => !o.sal), ult = ops[ops.length - 1], pen = ops[ops.length - 2], ds = [];
    const R = k => resolver(p, pide, { [k]: true });
    if (c.tipo === 'mostrado') {
      ds.push({ id: 'final', texto: num(run.e.x), error: 'DF-07', siFuera: `Ese es el valor con que x termina. Pero «mostrar x» escribe el valor de ese momento, antes de la caja «${ult.t}».` });
      ds.push({ id: 'inicio', texto: num(p.ini.x), error: 'DF-01', siFuera: 'Ese es el valor del inicio. Cuando el recorrido llega a «mostrar x», las dos cajas anteriores ya lo cambiaron.' });
      ds.push({ id: 'una-caja', texto: num(run.pasos[0].queda), error: 'DF-02', siFuera: `Bien la primera caja, que deja ${num(run.pasos[0].queda)}. Pero antes de «mostrar x» hay otra caja más, «${p.items[1].t}».` });
    } else {
      const v = R('viejo'), o = R('orden'), f = R('falta'), lee = ult.lee;
      ds.push({ id: 'viejo', texto: num(v), error: 'DF-01', siFuera: `Bien las primeras cajas. Pero en «${ult.t}» se usó el valor que ${lee} tenía al inicio, ${num(p.ini[lee])}, y no el de ese momento: así sale ${num(v)}.` });
      ds.push({ id: 'orden', texto: num(o), error: 'DF-02', siFuera: `Bien las cuentas, pero en otro orden: «${ult.t}» se hizo antes que «${pen.t}», y las flechas mandan al revés. Así sale ${num(o)}.` });
      ds.push({ id: 'falta', texto: num(f), error: 'DF-02', siFuera: `Bien hasta la penúltima caja. Falta ejecutar «${ult.t}»: sin ella, ${pide} se queda en ${num(f)}.` });
      if (c.tipo === 'dos') ds.push({ id: 'otra-variable', texto: num(run.e.x), error: 'DF-02', siFuera: 'Ese es el valor con que termina x. La pregunta pide el de y, que cambia en la primera caja y en la última.' });
      if (c.tipo === 'dos') { const p2 = Object.assign({}, p, { items: [p.items[1], p.items[0]].concat(p.items.slice(2)) }), o2 = resolver(p2, pide, {}); ds.push({ id: 'orden-inicio', texto: num(o2), error: 'DF-02', siFuera: `Bien las cuentas, pero en otro orden: «${p.items[1].t}» se hizo antes que «${p.items[0].t}», y las flechas mandan al revés. Así sale ${num(o2)}.` }); }
      if (c.tipo === 'dos') ds.push({ id: 'sin-sumar', texto: num(p.ini.y + run.e.x), error: 'DF-02', siFuera: `Bien la última caja, que suma el x nuevo. Pero antes de ella, la primera caja ya había cambiado y: no partía de ${num(p.ini.y)}.` });
    }
    return opcionesTexto(num(c.val), ds.filter(d => d.texto !== 'undefined'));
  }
  const pasoAPaso = {
    id: 'paso-a-paso',
    titulo: 'Cada paso cambia el valor',
    pregunta: '¿Qué valor queda después de seguir todas las cajas de un diagrama?',
    temas: ['Seguir un diagrama caja por caja'],
    pieza: PZ,
    aprendizaje: 'Cada caja reemplaza el valor de x por uno nuevo y la siguiente usa ese valor nuevo; por eso el orden de las cajas importa.',
    actividad: 'Ordenar dos tarjetas de la pizarra de un puesto y seguir cómo cambia el número.',
    // Lee: la pizarra, el nombre x, la flecha ← y el diagrama. No dice qué pasa al duplicar y después sumar (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La pizarra del puesto', texto: 'En un puesto de jugos del mercado, una pizarra dice cuántos vasos faltan preparar. Ese número cambia todo el tiempo: llegan pedidos y se entregan vasos.',
          pieza: PZ, dibujo: fig({ escena: 'flujo', nodos: [], objeto: { tipo: 'pizarra', dentro: '6', t: 'vasos por preparar' } }) },
        { titulo: 'El nombre y el valor', texto: ['Llamaremos ', X, ' al número que la pizarra muestra en este momento. El nombre ', X, ' no cambia; su valor sí. La pizarra guarda un solo valor: cuando se escribe uno nuevo, el anterior se borra.'] },
        { titulo: 'La flecha ←', texto: ['La instrucción de abajo se lee «', X, ' recibe ', X, ' más 4»: se hace la cuenta de la derecha con el valor de ahora y el resultado se guarda en ', X, '. No es una ecuación: es una orden que se cumple una vez.'], ecuacion: [X, ' ← ', X, ' + 4'] },
        { titulo: 'El diagrama de flujo', texto: 'Un diagrama de flujo dibuja las instrucciones en cajas unidas por flechas. Se empieza en «Inicio», se sigue cada flecha y se termina en «Fin». La caja inclinada «mostrar x» escribe el valor de ese momento y no lo cambia. Al jugar, mira qué valor usa cada caja.',
          pieza: PZ, dibujo: fig({ escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio: x = 6' }, { k: 'pro', t: 'x ← x + 4' }, { k: 'sal', t: 'mostrar x' }, { k: 'fin', t: 'Fin' }], objeto: { tipo: 'pizarra', dentro: '6', t: 'vasos por preparar' } }) },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La pizarra del puesto pasa por dos tarjetas: llegan 4 pedidos y se entrega la mitad de los vasos. Elige el inicio y el orden.',
      mision: {
        texto: 'Haz que la pizarra termine con exactamente 7 vasos por preparar.',
        logrado: v => correr(progJ1(v)).e.x === 7,
        bien: ['Listo: termina en 7. Con las tarjetas al revés, otro inicio también llega a 7.'],
      },
      voz: 'Mira qué valor usa la segunda caja.',
      leyenda: [
        { s: X, t: 'los vasos que faltan preparar (naranja)' },
        { s: '←', t: 'recibe: guarda el resultado en x' },
      ],
      controles: [
        { id: 'x0', etiqueta: 'Inicio', min: 2, max: 10, paso: 2, inicio: 6, decimales: 0, color: 'c-o' },
        { id: 'orden', etiqueta: 'Orden', opciones: [{ valor: 'sm', texto: 'Llegan 4 y se entrega la mitad' }, { valor: 'ms', texto: 'Se entrega la mitad y llegan 4' }] },
      ],
      dibujo: v => dibujoJ1(v),
      lectura: v => { const run = correr(progJ1(v)); return [X, `: ${num(v.x0)} → ${num(run.pasos[0].queda)} → ${num(run.e.x)}; la segunda caja usa el ${num(run.pasos[0].queda)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro día la pizarra empieza con x = 4. Primero se duplica el valor y después llegan 3 pedidos. ¿Qué valor queda en la pizarra?',
      datos: ['Inicio: x = 4.', 'Duplicar: multiplicar por 2.'],
      voz: 'Piensa qué valor lee la segunda caja.',
      opciones: [
        { id: 'orden', texto: '14', error: 'DF-02', siFuera: 'Bien las dos cuentas, pero en otro orden: sumaste los 3 pedidos antes de duplicar. El diagrama duplica primero.' },
        { id: 'c', texto: '11', correcta: true },
        { id: 'viejo', texto: '7', error: 'DF-01', siFuera: 'Bien que sumas los 3 pedidos. Pero los sumaste al 4 del inicio, y cuando llegan los pedidos la pizarra ya no dice 4: la primera caja lo cambió.' },
        { id: 'falta', texto: '8', error: 'DF-02', siFuera: 'Bien la primera caja: el doble de 4. Pero falta la segunda: después de duplicar llegan 3 pedidos más.' },
      ],
      dibujo: fig(diag(P1, { extra: { objeto: { tipo: 'pizarra', dentro: 'x = ?', t: 'vasos por preparar' }, tabla: Object.assign(tablaX([4]), { reserva: 3 }) } })),
      revelar: fig(diag(P1, { extra: { objeto: { tipo: 'pizarra', dentro: 'x = 11', papelDentro: 'seguro', t: 'vasos por preparar' }, tabla: tablaX([4, 8, 11], { fin: true }) } })),
      coincide: 'Coincide: la primera caja deja 8 y la segunda le suma 3 a ese 8.',
      noCoincide: 'Revisemos qué valor tiene la pizarra cuando llega cada caja.',
    },
    mira: {
      haz: ['Duplica el valor', 'Súmale 3', 'Compara con el otro orden'],
      pieza: PZ,
      datos: diag(P1, { extra: { activo: [0, 1, 2, 2], objeto: [{ tipo: 'pizarra', dentro: 'x = 4', t: 'vasos por preparar' }, { tipo: 'pizarra', dentro: 'x = 8', t: 'vasos por preparar' }, { tipo: 'pizarra', dentro: 'x = 11', papelDentro: 'seguro', t: 'vasos por preparar' }],
        tabla: tablaX([4, 8, 11], { fin: true, pasoAPaso: true }) } }),
      voz: 'Una caja a la vez, con el valor de ese momento.',
      pasos: [
        { estado: { corte: 0 }, texto: ['Al empezar, la pizarra guarda un solo valor: ', X, ' = 4. Ninguna caja se ha ejecutado todavía.'] },
        { estado: { corte: 1 }, texto: 'La primera caja duplica el valor de ese momento, que es 4. El 4 se borra y en la pizarra queda 8.', ecuacion: [X, ' ← 2 × 4 = 8'] },
        { estado: { corte: 2 }, texto: 'La segunda caja no ve el 4 del inicio: lee lo que la pizarra dice ahora, 8, y le suma los 3 pedidos.', ecuacion: [X, ' ← 8 + 3 = ', F('11')] },
        { estado: { corte: 3 }, texto: 'Con las mismas cajas en el otro orden saldría otro número, porque la suma se haría antes de duplicar. El orden es parte del diagrama.', ecuacion: ['2 × (4 + 3) = 14'] },
      ],
    },
    regla: {
      texto: ['Un diagrama se sigue caja por caja, desde «Inicio» y en el orden de las flechas. Cada caja del diagrama calcula su lado derecho con el valor que ', X, ' tiene en ese momento y guarda el resultado en ', X, ': el valor anterior se pierde. La caja siguiente usa el valor nuevo; por eso otro orden da otro resultado.'],
      ecuacion: [X, ' ← 2', X, ';   ', X, ' ← ', X, ' + 3'],
      dibujo: fig(diag(P1, { extra: { objeto: { tipo: 'pizarra', dentro: 'x = 11', papelDentro: 'seguro', t: 'vasos por preparar' }, tabla: tablaX([4, 8, 11], { fin: true }) } })),
      condicion: 'cada caja se ejecuta una sola vez y en el orden de las flechas; si te saltas una caja o usas un valor que ya se borró, sale otro resultado.',
      voz: 'El valor de ahora, no el del inicio.',
    },
    // En el mundo (docs/teoria.md, 4k). La tabla de la nota G de Ada Lovelace (1843): una fila por operación y una
    // columna por variable. La pregunta usa la regla con otros números: 6 → 12 → 7.
    mundo: {
      hecho: 'En 1843 ya se escribía un programa en una tabla',
      parrafos: [
        'En 1843, Ada Lovelace publicó las instrucciones para que una máquina de calcular, que todavía no se había construido, obtuviera unos números difíciles llamados números de Bernoulli.',
        'Las escribió en una tabla, la de su nota G: según las copias que se conservan, cada fila es una operación y unas columnas guardan las variables de la máquina, con el valor que cada una va tomando. Seguir esa tabla es lo mismo que seguir un diagrama: cada operación usa los valores que dejó la anterior.',
      ],
      pregunta: {
        texto: 'En una tabla así, una variable guarda 6. La fila siguiente manda duplicarla y la que sigue, restarle 5. ¿Qué valor queda?',
        opciones: [
          { id: 'c', texto: '7', correcta: true },
          { id: 'orden', texto: '2', error: 'DF-02', siFuera: 'Bien las dos cuentas, pero en otro orden: restaste 5 antes de duplicar. La tabla manda duplicar primero.' },
          { id: 'viejo', texto: '1', error: 'DF-01', siFuera: 'Bien que restas 5. Pero se lo restaste al 6 del inicio, y cuando llega esa fila la variable ya guarda otro valor: el doble.' },
          { id: 'falta', texto: '12', error: 'DF-02', siFuera: 'Bien la primera fila: el doble de 6. Pero falta la fila que sigue, la que resta 5.' },
        ],
        porque: 'La segunda operación usa el valor que dejó la primera: 6 pasa a 12 y, recién entonces, 12 pasa a 7. El 6 ya no está cuando llega la resta.',
      },
      fuente: 'A. A. Lovelace, notas a «Sketch of the Analytical Engine», Scientific Memoirs, vol. 3 (1843), nota G.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoSec(azar(s + 900), ['final', 'mostrado', 'dos'][s % 3], 'resuelve'), ops = c.run.pasos.filter(ps => !ps.op.sal);
        const pideTxt = c.tipo === 'mostrado' ? 'Piden el valor que escribe la caja «mostrar x», no el valor con que x termina.' : c.tipo === 'dos' ? 'Piden el valor de y al llegar a «Fin». Hay dos registros, x e y, y cada caja cambia solo uno.' : 'Piden el valor de x al llegar a «Fin».';
        return {
          enunciado: enunSec(c), datos: datosSec(c), dibujo: figP(c.p),
          pasos: [
            { tipo: 'pide', texto: pideTxt },
            { tipo: 'datos', texto: `El inicio (${Object.keys(c.p.ini).map(k => `${k} = ${num(c.p.ini[k])}`).join(', ')}) y ${c.p.items.length} cajas, que se ejecutan una sola vez y en el orden de las flechas.` },
            { tipo: 'regla', texto: 'Cada caja hace su cuenta con los valores de ese momento y guarda el resultado en la variable de la izquierda de la flecha; la caja siguiente ya usa el valor nuevo.' },
            { tipo: 'cuentas', texto: `Primero «${ops[0].op.t}» y después «${ops[1].op.t}», que ya lee el valor nuevo.`, ecuacion: cuentaDe(ops[0]).concat([';  ']).concat(cuentaDe(ops[1])) },
            c.tipo === 'mostrado' ? { tipo: 'aplica', texto: `«mostrar x» escribe el valor de ese momento, ${num(c.val)}. La caja «${ops[2].op.t}» viene después y ya no cambia lo que se mostró.`, ecuacion: [F(num(c.val))] }
              : { tipo: 'cuentas', texto: `La última caja, «${ops[2].op.t}», parte de lo que dejaron las anteriores, no de los valores del inicio.`, ecuacion: [LETRA[ops[2].op.v], ` ← ${ops[2].op.cu(ops[2].antes)} = `, F(num(ops[2].queda))] },
          ],
          respuesta: [F(num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 tres cajas y el valor final · 1 el valor que escribe «mostrar x» · 2 dos
    // registros que se leen entre sí. Cada distractor da el valor de su error (motor: correr con ese modo).
    ahoraTu: {
      pieza: PZ,
      voz: 'Caja por caja, con el valor de ese momento.',
      generar(s) {
        const r = azar(s), tipo = ['final', 'mostrado', 'dos'][s % 3];
        const { c, ops } = conOpciones(() => casoSec(r, tipo, 'ahora'), opcionesSec);
        return { pregunta: enunSec(c), datos: datosSec(c), dibujo: figP(c.p), opciones: ops, solucion: resumen(c.p, c.run, c.pide) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cada paso cambia el valor» ----------
  // Cada ejemplo trae su programa y lo que debe dar (espera): ej() lo recorre con el motor y lo comprueba al cargar.
  // Aparte, en el scratchpad (razonamiento-matematico/cuentas.py). 1 → 7 · 2 → 13 · 3 → 16 · 4 → 7 · 5 → 5 · 6 → 16 ·
  // 7 → 12 · 8 → 7 · 9 → 12 · 10 → 3 · 11 → 25 (C) · 12 → 11 (A) · 13 → 17 (E) · 14 → 16 (B) · 15 → 7 (D).
  const sec = (x0, ...items) => ({ ini: typeof x0 === 'object' ? x0 : { x: x0 }, items });
  const P15 = sec(7, OPS.por('x', 2), OPS.mas('x', 6), OPS.entre('x', 4));
  const EJEMPLOS_SEC = [
    ej({ nivel: 1, titulo: 'Llegan pedidos y se entregan', p: sec(6, OPS.mas('x', 4), OPS.mas('x', -3)), pide: 'x', espera: 7, datos: [D_ASIG],
      enun: 'La pizarra de un puesto de jugos empieza con x = 6 vasos por preparar. Llegan 4 pedidos y después se entregan 3 vasos. ¿Qué valor queda en x?' }),
    ej({ nivel: 1, titulo: 'El doble y tres más', p: sec(5, OPS.por('x', 2), OPS.mas('x', 3)), pide: 'x', espera: 13, datos: [D_ASIG],
      enun: 'Un diagrama empieza con x = 5, lo duplica y después le suma 3. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Tres más y el doble', p: sec(5, OPS.mas('x', 3), OPS.por('x', 2)), pide: 'x', espera: 16, datos: [D_ASIG],
      enun: 'Un diagrama empieza con x = 5, le suma 3 y después lo duplica. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'La mitad y uno más', p: sec(12, OPS.entre('x', 2), OPS.mas('x', 1)), pide: 'x', espera: 7, datos: [D_ASIG],
      enun: 'Un diagrama empieza con x = 12, lo divide entre 2 y después le suma 1. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Una caja que muestra', p: sec(9, OPS.mas('x', -4), OPS.mostrar('x')), pide: 'mostrado', espera: 5, datos: [D_ASIG, D_MOSTRAR],
      enun: 'Un diagrama empieza con x = 9, le resta 4 y después muestra x. ¿Qué valor se muestra?' }),
    ej({ nivel: 2, titulo: 'Tres cajas seguidas', p: sec(3, OPS.por('x', 3), OPS.mas('x', -1), OPS.por('x', 2)), pide: 'x', espera: 16, datos: [D_ASIG],
      enun: 'El diagrama empieza con x = 3 y tiene tres cajas. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Mostrar antes de cambiar', p: sec(7, OPS.mas('x', 5), OPS.mostrar('x'), OPS.por('x', 2)), pide: 'mostrado', espera: 12, datos: [D_ASIG, D_MOSTRAR],
      enun: 'El diagrama empieza con x = 7. Después de «mostrar x» todavía hay una caja más. ¿Qué valor se muestra?' }),
    ej({ nivel: 2, titulo: 'Dos registros', p: sec({ x: 4, y: 1 }, OPS.suma('x', 'y'), OPS.por('y', 2), OPS.suma('x', 'y')), pide: 'x', espera: 7,
      datos: ['x ← …, y ← …: la variable de la izquierda recibe el resultado de la cuenta, hecha con los valores de ese momento.'],
      enun: 'El diagrama guarda dos valores, x e y. Empieza con x = 4 e y = 1. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Se muestra dos veces', p: sec(2, OPS.mostrar('x'), OPS.por('x', 5), OPS.mostrar('x')), pide: 'suma', espera: 12, datos: [D_ASIG, D_MOSTRAR],
      enun: 'El diagrama empieza con x = 2 y muestra x dos veces. ¿Cuánto suman los dos valores mostrados?' }),
    ej({ nivel: 2, titulo: 'Sube, se parte y baja', p: sec(10, OPS.mas('x', 6), OPS.entre('x', 4), OPS.mas('x', -1)), pide: 'x', espera: 3, datos: [D_ASIG],
      enun: 'El diagrama empieza con x = 10 y tiene tres cajas. ¿Con qué valor termina x?' }),
    ej({ nivel: 3, titulo: 'El orden de las cajas', letra: 'C', p: sec(4, OPS.mas('x', 6), OPS.por('x', 3), OPS.mas('x', -5)), pide: 'x', espera: 25, datos: [D_ASIG],
      enun: 'El diagrama empieza con x = 4 y tiene tres cajas. ¿Con qué valor termina x?',
      alts: (R, alt) => [[R.orden, 'resta 5 antes de triplicar, al revés de lo que mandan las flechas'], [R.falta, 'se queda una caja antes del final'], [25],
        [alt({ p: sec(4, OPS.por('x', 3), OPS.mas('x', -5)) }), 'se salta la primera caja y triplica el 4 del inicio']] }),
    ej({ nivel: 3, titulo: 'El valor que se muestra', letra: 'A', p: sec(8, OPS.entre('x', 2), OPS.mas('x', 7), OPS.mostrar('x'), OPS.por('x', 3)), pide: 'mostrado', espera: 11, datos: [D_ASIG, D_MOSTRAR],
      enun: 'El diagrama empieza con x = 8. ¿Qué valor escribe la caja «mostrar x»?',
      alts: (R, alt) => [[11], [alt({}, 'x'), 'es el valor con que x termina, después de la caja que triplica'], [8, 'es el valor del inicio, antes de las dos primeras cajas'],
        [alt({ p: sec(8, OPS.entre('x', 2), OPS.mostrar('x')) }), 'muestra una caja antes: le falta sumar 7']] }),
    ej({ nivel: 3, titulo: 'Dos registros que se cruzan', letra: 'E', p: sec({ x: 3, y: 2 }, OPS.suma('y', 'x'), OPS.por('x', 2), OPS.suma('y', 'x'), OPS.suma('x', 'y')), pide: 'x', espera: 17,
      datos: ['x ← …, y ← …: la variable de la izquierda recibe el resultado de la cuenta, hecha con los valores de ese momento.'],
      enun: 'El diagrama guarda dos valores. Empieza con x = 3 e y = 2. ¿Con qué valor termina x?',
      alts: (R, alt) => [[R.viejo, 'suma en la última caja el y del inicio, 2'], [alt({ p: sec({ x: 3, y: 2 }, OPS.suma('y', 'x'), OPS.por('x', 2), OPS.mas('y', 3), OPS.suma('x', 'y')) }), 'usa en la tercera caja el x del inicio, 3'],
        [R.falta, 'se queda sin la última caja'], [alt({}, 'y'), 'responde el valor de y'], [17]] }),
    ej({ nivel: 3, titulo: 'Suma de lo mostrado', letra: 'B', p: sec(1, OPS.mostrar('x'), OPS.mas('x', 4), OPS.mostrar('x'), OPS.por('x', 2), OPS.mostrar('x')), pide: 'suma', espera: 16, datos: [D_ASIG, D_MOSTRAR],
      enun: 'El diagrama empieza con x = 1 y muestra x tres veces. ¿Cuánto suman los valores mostrados?',
      alts: (R, alt) => [[alt({}, 'ultimo'), 'da solo el último valor mostrado'], [16], [alt({}, 'cuenta'), 'cuenta los valores mostrados en vez de sumarlos'], [1 + 5, 'olvida el último valor mostrado']] }),
    ej({ nivel: 3, titulo: 'Hallar el inicio', letra: 'D', p: P15, pide: 'x', espera: 5, resp: 7, figura: figP(P15, { pregunta: 'x' }),
      datos: [D_ASIG, 'Deshacer una caja: aplicar la operación contraria (la de sumar es restar; la de duplicar, sacar la mitad).'],
      enun: 'Este diagrama termina con x = 5. ¿Con qué valor empezó x?',
      sol: [{ texto: 'Se conoce el final y se pide el inicio: se deshacen las cajas de la última a la primera, cada una con su operación contraria.' },
        { texto: 'La última caja dividió entre 4: antes de ella, x valía 5 por 4. La anterior sumó 6: antes valía 6 menos.', ecuacion: ['5 × 4 = 20;  20 − 6 = 14'] },
        { texto: 'La primera caja duplicó: el inicio es la mitad de 14. Comprobación hacia adelante: 7, 14, 20 y 5.', ecuacion: ['14 ÷ 2 = ', F('7')] }],
      alts: () => [[4, 'aplica las cajas hacia adelante al 5, como si fuera el inicio'], [20, 'deshace solo la última caja'], [14, 'deshace dos cajas y olvida la primera'], [7]] }),
  ];
  pasoAPaso.ejemplos = EJEMPLOS_SEC;
  juntar('paso-a-paso', EJEMPLOS_SEC, [clave(P1, 'x')]);

  // ====================================================================================================================
  // ---------- Idea 2: la condición elige un camino ----------
  // Objeto de la primera pantalla: la balanza de una agencia de encomiendas (objeto «balanza»). Cambia: el paquete. ·
  // Permanece: el diagrama (1 kg de embalaje y el rombo «¿x > 4?»). · Progresa: la rama que se enciende. · Se reserva: el
  // paquete que llega justo a 4 kg (Predice). · Debe verse: el rombo pregunta con el valor de ese momento.
  const AG = { ini: { x: 1 }, items: [OPS.mas('x', 1), { dec: cond('x', '>', 4), si: [{ sal: true, v: 'x', t: 'cobrar S/ 12' }], no: [{ sal: true, v: 'x', t: 'cobrar S/ 8' }] }] };
  const progJ2 = m => Object.assign({}, AG, { ini: { x: m } });
  // Los nodos del diagrama de la agencia: 0 inicio, 1 embalaje, 2 rombo, 3 «cobrar S/ 12», 4 «cobrar S/ 8», 5 fin.
  function dibujoAgencia(m, o = {}) {
    const d = diag(progJ2(m), { pregunta: o.sinInicio ? 'x' : null });
    const pesado = m + 1 > 4;
    return fig(Object.assign(d, { objeto: { tipo: 'balanza', dentro: `${num(m)} kg`, t: 'sin embalaje' } },
      o.plano ? {} : { apagados: pesado ? [4, 'salto-2'] : [3] }, o.extra || {}));
  }
  const MASAS_J2 = [1, 2, 4, 5];
  if (resolver(progJ2(3), 'x') !== 4 || AG.items[1].dec.c({ x: 4 })) throw new Error('predicción de la idea 2');
  // Los casos: rama (una caja y un rombo con dos ramas), frontera (el valor llega justo al número del rombo) y dos (dos
  // rombos seguidos, cada uno con una sola caja).
  function casoSi(r, tipo, cual) {
    const base = cual === 'ahora' ? 0 : 10;
    for (let i = 0; i < 400; i++) {
      let p;
      if (tipo === 'dos') {
        const k = r.elegir([6, 8, 10]), c = r.ent(2, 5);
        p = { ini: { x: base + r.ent(6, 24) }, items: [{ dec: cond('x', 'par'), si: [OPS.entre('x', 2)] }, { dec: cond('x', r.elegir(['>', '≥']), k), si: [OPS.mas('x', -c)] }] };
      } else {
        const x0 = base + r.ent(3, 12), d = r.ent(2, 6), s = r.elegir(['>', '<', '≥', '≤']);
        const k = tipo === 'frontera' ? x0 + d : x0 + d + r.elegir([-2, -1, 1, 2]);
        p = { ini: { x: x0 }, items: [OPS.mas('x', d), { dec: cond('x', s, k), si: [r.elegir([OPS.por('x', 2), OPS.mas('x', -r.ent(2, 5))])], no: [r.elegir([OPS.mas('x', r.ent(6, 9)), OPS.por('x', 3)])] }] };
      }
      const run = correr(p);
      if (!run.pasos.every(ps => entero(ps.queda) && ps.queda > 0) || usado('condicion', clave(p, 'x'))) continue;
      return { p, pide: 'x', run, val: run.e.x, tipo };
    }
    throw new Error('casoSi');
  }
  const enunSi = c => (c.tipo === 'dos' ? `El diagrama empieza con x = ${num(c.p.ini.x)} y tiene dos rombos seguidos. ¿Con qué valor termina x?` : `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Con qué valor termina x?`);
  const datosSi = c => (c.tipo === 'dos' ? [D_ASIG, D_ROMBO, D_SIGNOS, D_PAR] : [D_ASIG, D_ROMBO, D_SIGNOS]);
  function opcionesSi(c) {
    const { p, run } = c, ds = [], R = m => resolver(p, 'x', m);
    if (c.tipo === 'dos') {
      const r0 = run.ramas[0], r1 = run.ramas[1], o0 = R({ flip: 0 }), o1 = R({ flip: 1 }), amb = R({ flip: 0, viejoCond: false, ninguna: true });
      ds.push({ id: 'otra-2', texto: num(o1), error: 'DF-06', siFuera: `Bien el primer rombo. Pero al segundo se llega con x = ${num(r1.e.x)}, y ${r1.dec.frase(r1.e)}: se sigue la flecha «${r1.r ? 'sí' : 'no'}». Por la otra sale ${num(o1)}.` });
      ds.push({ id: 'otra-1', texto: num(o0), error: 'DF-05', siFuera: `Bien el segundo rombo. Pero en el primero, ${r0.dec.frase(r0.e)}: se sigue la flecha «${r0.r ? 'sí' : 'no'}». Por la otra sale ${num(o0)}.` });
      ds.push({ id: 'ninguna', texto: num(amb), error: 'DF-02', siFuera: `Ese es el valor del inicio. Pero cada rombo se responde, y la flecha «sí» pasa por una caja que cambia x.` });
      const v2 = R({ viejoCond: true });
      ds.push({ id: 'viejo', texto: num(v2), error: 'DF-06', siFuera: `Bien las cajas. Pero el segundo rombo pregunta por el valor de ese momento, ${num(r1.e.x)}, no por el ${num(p.ini.x)} del inicio: así sale ${num(v2)}.` });
    } else {
      const rm = run.ramas[0], otra = R({ flip: 0 }), amb = R({ ambas: true }), nin = R({ ninguna: true }), viejo = R({ viejoCond: true });
      const justo = rm.e.x === rm.dec.k, incluye = rm.dec.s === '≥' || rm.dec.s === '≤';
      if (viejo !== c.val) ds.push({ id: 'viejo', texto: num(viejo), error: 'DF-06', siFuera: `Bien la cuenta de cada caja. Pero el rombo pregunta por el valor de ese momento, ${num(rm.e.x)}, no por el ${num(p.ini.x)} del inicio: con el ${num(p.ini.x)} se sale por la otra rama y da ${num(viejo)}.` });
      ds.push({ id: 'otra', texto: num(otra), error: 'DF-06', siFuera: `Bien la cuenta hasta el rombo: x = ${num(rm.e.x)}. Pero ${rm.dec.frase(rm.e)}${justo ? `: «${PALABRA[rm.dec.s]}» ${incluye ? 'incluye' : 'no incluye'} al igual` : ''}. Por la otra rama sale ${num(otra)}.` });
      ds.push({ id: 'ambas', texto: num(amb), error: 'DF-05', siFuera: `Bien la cuenta hasta el rombo. Pero de un rombo se sigue una sola flecha; recorrer las dos ramas, una tras otra, da ${num(amb)}.` });
      ds.push({ id: 'ninguna', texto: num(nin), error: 'DF-02', siFuera: `Bien hasta el rombo: x = ${num(nin)}. Pero falta la caja de la rama que toca, que vuelve a cambiar x.` });
    }
    return opcionesTexto(num(c.val), ds.filter(d => d.texto !== 'undefined'));
  }
  const condicion = {
    id: 'condicion',
    titulo: 'La condición elige un camino',
    pregunta: '¿Por cuál de las dos flechas de un rombo sigue el recorrido?',
    temas: ['Rombos: condiciones y ramas'],
    pieza: PZ,
    aprendizaje: 'En un rombo se responde la condición con el valor de ese momento y se sigue una sola flecha; «mayor que» no incluye al igual.',
    actividad: 'Pesar paquetes en una agencia y ver por qué rama del diagrama sale cada uno.',
    // Lee: la balanza, el rombo y los signos > y <. No dice qué pasa cuando el valor llega justo al número (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La balanza de la agencia', texto: 'En una agencia de encomiendas de Juliaca pesan cada paquete antes de cobrar el envío. Los paquetes livianos pagan un precio y los pesados, otro más alto.',
          pieza: PZ, dibujo: dibujoAgencia(2, { plano: true }) },
        { titulo: 'El rombo', texto: 'En un diagrama, una pregunta que se responde con sí o con no va dentro de un rombo. Esa pregunta es una condición. Del rombo salen dos flechas, una marcada «sí» y otra marcada «no», y cada una lleva a una rama distinta del diagrama.' },
        { titulo: 'Los signos de comparar', texto: 'El signo > se lee «mayor que» y el signo < se lee «menor que». Dentro del rombo se comparan dos cosas: el valor que x tiene al llegar y el número escrito.', ecuacion: ['¿', X, ' > 4?'] },
        { titulo: 'Qué mirar al jugar', texto: 'Antes del rombo hay una caja que suma 1 kg: es el embalaje que pone la agencia. Elige un paquete y mira con qué valor se responde la pregunta y qué rama queda encendida.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La agencia embala cada paquete, que así pesa 1 kg más, y cobra según el rombo. Elige un paquete del mostrador.',
      mision: {
        texto: 'Busca el paquete más pesado del mostrador que sale por la flecha «no».',
        logrado: v => v.m === 2,
        bien: ['Listo: con el embalaje llega a 3 kg, y 3 no es mayor que 4.'],
      },
      voz: 'Mira con qué valor se llega al rombo.',
      leyenda: [
        { s: X, t: 'la masa del paquete, en kilogramos (naranja)' },
        { s: '>', t: 'mayor que' },
      ],
      controles: [{ id: 'm', etiqueta: 'Paquete', opciones: MASAS_J2.map(m => ({ valor: m, texto: `${m} kg` })) }],
      dibujo: v => dibujoAgencia(v.m),
      lectura: v => { const x = v.m + 1; return ['Con embalaje, ', X, ` = ${x}: ${x} ${x > 4 ? 'es' : 'no es'} mayor que 4`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega a la misma agencia un paquete de 3 kg. Después de sumarle el embalaje, ¿qué hace el diagrama?',
      datos: ['Paquete: 3 kg.', 'Embalaje: 1 kg.'],
      voz: 'Haz la cuenta antes de responder el rombo.',
      opciones: [
        { id: 'si', texto: 'Cobra S/ 12', error: 'DF-06', siFuera: 'Bien la cuenta: con el embalaje, el paquete llega a 4 kg. Pero el rombo pregunta si x es mayor que 4, y 4 no es mayor que 4: hace falta pasarse.' },
        { id: 'c', texto: 'Cobra S/ 8', correcta: true },
        { id: 'ambas', texto: 'Cobra las dos veces: S/ 20', error: 'DF-05', siFuera: 'Es cierto que del rombo salen dos flechas. Pero en cada visita se sigue una sola, la de la respuesta; la otra rama no se recorre.' },
        { id: 'nada', texto: 'No cobra: el diagrama no dice qué hacer con 4', error: 'DF-04', siFuera: 'Es cierto que 4 es justo el número del rombo. Pero la pregunta «¿x > 4?» siempre tiene respuesta, sí o no, y cada respuesta tiene su flecha.' },
      ],
      dibujo: dibujoAgencia(3, { plano: true }),
      revelar: dibujoAgencia(3, { extra: { nodos: diag(progJ2(3)).nodos.map((n, k) => (k === 4 ? Object.assign({}, n, { papel: 'seguro' }) : n)) } }),
      coincide: 'Coincide: 3 más 1 es 4, y 4 no es mayor que 4. Se sale por «no».',
      noCoincide: 'Revisemos con qué valor se llega al rombo y qué pregunta exactamente.',
    },
    mira: {
      haz: ['Pregunta en el rombo', 'Compara 4 con 4', 'Sigue la flecha «no»'],
      pieza: PZ,
      datos: Object.assign(dibujoAgencia(3, { plano: true }).datos, { activo: [1, 2, 2, 4], apagados: [[], [], [], [3]] }),
      voz: 'Primero la caja; después, la pregunta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El paquete pesa 3 kg. Antes del rombo hay una caja, y se ejecuta primero: suma el kilogramo del embalaje.', ecuacion: [X, ' ← 3 + 1 = 4'] },
        { estado: { corte: 1 }, texto: 'El rombo pregunta con el valor de ese momento, 4, y no con los 3 kg del inicio.', ecuacion: ['¿4 > 4?'] },
        { estado: { corte: 2 }, texto: '«Mayor que 4» pide pasarse de 4. Con 4 justo no se pasa: la respuesta es no. Si el rombo dijera ≥, «mayor o igual», la respuesta sería sí.' },
        { estado: { corte: 3 }, texto: 'Se sigue solo la flecha «no», que lleva a cobrar S/ 8. La rama de S/ 12 no se recorre en esta visita.', ecuacion: [F('cobrar S/ 8')] },
      ],
    },
    regla: {
      texto: ['En un rombo se responde la condición con el valor que ', X, ' tiene al llegar, y se sigue una sola flecha: «sí» si se cumple y «no» si no. Los signos > y < no incluyen al igual; ≥ («mayor o igual») y ≤ («menor o igual») sí. Después de una rama se continúa por su flecha, sin volver a la otra.'],
      ecuacion: ['4 > 4: no;   4 ≥ 4: sí'],
      dibujo: dibujoAgencia(3, { extra: { nodos: diag(progJ2(3)).nodos.map((n, k) => (k === 4 ? Object.assign({}, n, { papel: 'seguro' }) : n)) } }),
      condicion: 'la condición se responde donde está el rombo, después de las cajas anteriores; si la respondes con el valor del inicio, puedes salir por la rama equivocada.',
      voz: 'Una sola flecha por visita.',
    },
    // En el mundo (docs/teoria.md, 4k). La recomendación de la OMS: protegerse del sol con índice UV de 3 o más. Es
    // un rombo con «≥»: la pregunta usa la regla en el caso del igual, con otra comparación que la de la Predice.
    mundo: {
      hecho: 'Con índice UV de 3 o más, toca protegerse',
      parrafos: [
        'El índice UV dice con un número qué tan fuerte llega la radiación del sol que quema la piel. En la sierra del Perú suele ser más alto que en la costa, porque a más altura hay menos aire que frene esa radiación.',
        ['La Organización Mundial de la Salud recomienda protegerse del sol cuando el índice es 3 o más. Esa frase es el rombo de un diagrama:', { linea: ['¿índice UV ≥ 3?'] }, 'Por la flecha «sí» se sale con sombrero y bloqueador, y por la flecha «no» se sale sin protección especial.'],
      ],
      pregunta: {
        texto: 'Un día el índice UV es exactamente 3. Según ese rombo, ¿por qué flecha se sale?',
        opciones: [
          { id: 'c', texto: 'Por «sí»: 3 o más incluye al 3', correcta: true },
          { id: 'estricta', texto: 'Por «no»: 3 no pasa de 3', error: 'DF-06', siFuera: 'Es cierto que 3 no pasa de 3. Pero el rombo no pide pasarse: dice «3 o más», que es mayor o igual, y el igual también cumple.' },
          { id: 'ambas', texto: 'Por las dos flechas', error: 'DF-05', siFuera: 'Es cierto que el 3 está justo en el límite. Pero un rombo siempre tiene una sola respuesta para cada valor, y se sigue una sola flecha.' },
        ],
        porque: '«3 o más» es la comparación mayor o igual, que incluye al igual: con 3 justo, la condición se cumple. Si dijera «más de 3», ese mismo día se saldría por «no».',
      },
      fuente: 'Organización Mundial de la Salud, nota descriptiva «Radiación ultravioleta»: protección con índice UV de 3 o más.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoSi(azar(s + 900), ['rama', 'frontera', 'dos'][s % 3], 'resuelve'), sol = resuelto(c.p, c.run, 'x');
        return {
          enunciado: enunSi(c), datos: datosSi(c), dibujo: figP(c.p),
          pasos: [
            { tipo: 'pide', texto: 'Piden el valor de x al llegar a «Fin». Hay que saber por qué rama pasa el recorrido.' },
            { tipo: 'regla', texto: 'Un rombo se responde con el valor de ese momento y se sigue una sola flecha. Los signos > y < no incluyen al igual; ≥ y ≤ sí lo incluyen.' },
          ].concat(sol.slice(0, -1).map(x => ({ tipo: 'cuentas', texto: x.texto, ecuacion: x.ecuacion })))
            .concat([{ tipo: 'sentido', texto: `Comprobación: se pasó por ${c.run.ramas.length === 1 ? 'una sola rama del rombo' : 'una sola salida de cada rombo'} y cada caja usó el valor que dejó la anterior.`, ecuacion: sol[sol.length - 1].ecuacion }]),
          respuesta: [F(num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 una caja y un rombo con dos ramas · 1 el valor llega justo al número del rombo
    // (>, <, ≥ o ≤) · 2 dos rombos seguidos. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero las cajas; después, el rombo.',
      generar(s) {
        const r = azar(s), tipo = ['rama', 'frontera', 'dos'][s % 3];
        const { c, ops } = conOpciones(() => casoSi(r, tipo, 'ahora'), opcionesSi);
        return { pregunta: enunSi(c), datos: datosSi(c), dibujo: figP(c.p), opciones: ops, solucion: resumen(c.p, c.run, 'x') };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La condición elige un camino» ----------
  // 1 → 2 · 2 → 8 · 3 → 5 · 4 → 8 · 5 → 10 · 6 → 14 · 7 → 4 · 8 → 16 · 9 → 28 · 10 → 4 · 11 → 1 (A) · 12 → 27 (D) ·
  // 13 → 20 (B) · 14 → con 16 o con 6 (E) · 15 → 7 (C). Aparte, en el scratchpad (cuentas.py).
  const si1 = (x0, pre, c, si, no) => ({ ini: { x: x0 }, items: (pre ? [pre] : []).concat([{ dec: c, si: [si], no: no ? [no] : [] }]) });
  const DS = [D_ASIG, D_ROMBO, D_SIGNOS];
  const P14 = si1(16, null, cond('x', '>', 10), OPS.mas('x', -4), OPS.por('x', 2));
  // El ejemplo 14, resuelto probando todos los inicios de 1 a 40: solo 6 y 16 terminan en 12.
  const SOL14 = []; for (let x0 = 1; x0 <= 40; x0++) if (resolver(Object.assign({}, P14, { ini: { x: x0 } }), 'x') === 12) SOL14.push(x0);
  if (SOL14.join() !== '6,16') throw new Error(`ejemplo 14 de la idea 2: ${SOL14}`);
  const EJEMPLOS_SI = [
    ej({ nivel: 1, titulo: 'Un rombo, dos ramas', p: si1(7, null, cond('x', '>', 5), OPS.mas('x', -5), OPS.mas('x', 5)), pide: 'x', espera: 2, datos: DS,
      enun: 'El diagrama empieza con x = 7. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Por la otra flecha', p: si1(3, null, cond('x', '>', 5), OPS.mas('x', -5), OPS.mas('x', 5)), pide: 'x', espera: 8, datos: DS,
      enun: 'El diagrama empieza con x = 3. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Preguntar si es par', p: si1(10, null, cond('x', 'par'), OPS.entre('x', 2), OPS.mas('x', 1)), pide: 'x', espera: 5, datos: [D_ASIG, D_ROMBO, D_PAR],
      enun: 'El diagrama empieza con x = 10. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Menor que seis', p: si1(4, null, cond('x', '<', 6), OPS.por('x', 2), OPS.mas('x', -6)), pide: 'x', espera: 8, datos: DS,
      enun: 'El diagrama empieza con x = 4. ¿Con qué valor termina x?' }),
    ej({ nivel: 1, titulo: 'Justo en el número', p: si1(5, null, cond('x', '>', 5), OPS.mas('x', -5), OPS.mas('x', 5)), pide: 'x', espera: 10, datos: DS,
      enun: 'El diagrama empieza con x = 5, justo el número del rombo. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Primero la caja, después el rombo', p: si1(4, OPS.mas('x', 3), cond('x', '>', 6), OPS.por('x', 2), OPS.mas('x', 1)), pide: 'x', espera: 14, datos: DS,
      enun: 'El diagrama empieza con x = 4 y tiene una caja antes del rombo. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Mayor o igual', p: si1(8, null, cond('x', '≥', 8), OPS.entre('x', 2), OPS.mas('x', 2)), pide: 'x', espera: 4, datos: DS,
      enun: 'El diagrama empieza con x = 8, y su rombo usa el signo ≥. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Los puntos de un juego', p: si1(12, OPS.mas('x', -4), cond('x', '<', 8), OPS.mas('x', 10), OPS.por('x', 2)), pide: 'x', espera: 16, datos: DS,
      enun: 'En un juego, Killa tiene x = 12 puntos y pierde 4. Después, el diagrama decide su premio. ¿Con cuántos puntos termina?' }),
    ej({ nivel: 2, titulo: 'Un número impar', p: si1(9, null, cond('x', 'par'), OPS.entre('x', 2), OPS.lin('x', 3, 1)), pide: 'x', espera: 28, datos: [D_ASIG, D_ROMBO, D_PAR],
      enun: 'El diagrama empieza con x = 9. ¿Con qué valor termina x?' }),
    ej({ nivel: 2, titulo: 'Menor o igual', p: si1(6, OPS.por('x', 2), cond('x', '≤', 12), OPS.entre('x', 3), OPS.mas('x', -3)), pide: 'x', espera: 4, datos: DS,
      enun: 'El diagrama empieza con x = 6 y lo duplica antes del rombo, que usa el signo ≤. ¿Con qué valor termina x?' }),
    ej({ nivel: 3, titulo: 'Dos rombos seguidos', letra: 'A', p: { ini: { x: 14 }, items: [{ dec: cond('x', 'par'), si: [OPS.entre('x', 2)] }, { dec: cond('x', '>', 6), si: [OPS.mas('x', -6)] }] }, pide: 'x', espera: 1, datos: [D_ASIG, D_ROMBO, D_SIGNOS, D_PAR],
      enun: 'El diagrama empieza con x = 14 y tiene dos rombos seguidos. ¿Con qué valor termina x?',
      alts: R => [[1], [R.otra2, 'no ejecuta la caja del segundo rombo, aunque 7 sí es mayor que 6'], [R.otra, 'se salta la caja del primer rombo y le resta 6 al 14'], [(14 - 6) / 2, 'resta 6 antes de dividir entre 2: cambia el orden de los rombos']] }),
    ej({ nivel: 3, titulo: 'El límite después de sumar', letra: 'D', p: si1(5, OPS.mas('x', 4), cond('x', '>', 9), OPS.mas('x', -9), OPS.por('x', 3)), pide: 'x', espera: 27, datos: DS,
      enun: 'El diagrama empieza con x = 5 y le suma 4 antes del rombo. ¿Con qué valor termina x?',
      alts: R => [[R.otra, 'cree que 9 es mayor que 9 y sale por «sí»'], [3 * 5, 'triplica el 5 del inicio y olvida la caja que suma 4'], [R.ninguna, 'llega al rombo y no ejecuta ninguna rama'], [27]] }),
    ej({ nivel: 3, titulo: 'Sumar y preguntar si es par', letra: 'B', p: si1(6, OPS.mas('x', 5), cond('x', 'par'), OPS.entre('x', 2), OPS.mas('x', 9)), pide: 'x', espera: 20, datos: [D_ASIG, D_ROMBO, D_PAR],
      enun: 'El diagrama empieza con x = 6 y le suma 5 antes de preguntar si es par. ¿Con qué valor termina x?',
      alts: R => [[6 / 2, 'responde el rombo con el 6 del inicio, que es par, y lo divide entre 2'], [20], [R.ninguna, 'llega al rombo y no ejecuta ninguna rama'], [6 + 9, 'le suma 9 al 6 del inicio y olvida la primera caja']] }),
    armarEjemplo({ nivel: 3, titulo: 'Hallar el inicio con un rombo', letra: 'E', datos: DS, resp: 'Con 16 o con 6',
      enun: 'Este diagrama termina con x = 12. ¿Con cuáles valores pudo empezar?',
      alts: [['Solo con 16', 'olvida probar la rama «no»: 6 no es mayor que 10, y su doble es 12'], ['Solo con 6', 'olvida probar la rama «sí»: 16 es mayor que 10, y 16 − 4 es 12'],
        ['Con 8 o con 6', 'deshace la rama «sí» restando 4 en vez de sumarlo'], ['Con 16 o con 24', 'deshace la rama «no» duplicando en vez de sacar la mitad'], ['Con 16 o con 6']] },
    'Con 16 o con 6', figP(P14, { pregunta: 'x' }), [
      { texto: 'No se sabe por qué rama pasó: se prueba cada una. Por «sí», la caja restó 4: antes, x valía 12 más 4. El 16 sirve, porque 16 es mayor que 10 y sale por «sí».', ecuacion: ['12 + 4 = 16'] },
      { texto: 'Por «no», la caja duplicó: antes, x valía la mitad de 12. El 6 sirve, porque 6 no es mayor que 10 y sale por «no».', ecuacion: ['12 ÷ 2 = 6  →  ', F('16'), ' o ', F('6')] }], 'inicio|16|6'),
    ej({ nivel: 3, titulo: 'Dos rombos y un límite', letra: 'C', p: { ini: { x: 10 }, items: [{ dec: cond('x', '≥', 10), si: [OPS.mas('x', -3)] }, { dec: cond('x', '<', 7), si: [OPS.por('x', 2)] }] }, pide: 'x', espera: 7, datos: DS,
      enun: 'El diagrama empieza con x = 10 y tiene dos rombos seguidos. ¿Con qué valor termina x?',
      alts: R => [[R.otra2, 'cree que 7 es menor que 7 y duplica'], [R.otra, 'cree que 10 no cumple «mayor o igual que 10» y no resta'], [7], [2 * 10, 'se salta el primer rombo y duplica el 10 sin responder el segundo']] }),
  ];
  condicion.ejemplos = EJEMPLOS_SI;
  juntar('condicion', EJEMPLOS_SI, [clave(progJ2(3), 'x')].concat(MASAS_J2.map(m => clave(progJ2(m), 'x'))));

  // ====================================================================================================================
  // ---------- Idea 3: repetir mientras se cumpla ----------
  // Objeto de la primera pantalla: el frasco de las monedas (objeto «frasco»). Cambia: con cuánto empieza el frasco. ·
  // Permanece: el diagrama (mientras x < 20, se echan S/ 5). · Progresa: una fila por vuelta. · Se reserva: el frasco que
  // ya empieza con S/ 20 (Predice: ninguna vuelta). · Debe verse: el rombo se revisa antes de cada vuelta.
  const mientras = (ini, c, ...cuerpo) => ({ ini: typeof ini === 'object' ? ini : { x: ini }, items: [{ mientras: c, cuerpo }] });
  const progJ3 = x0 => mientras(x0, cond('x', '<', 20), OPS.mas('x', 5));
  const tablaVueltas = (run, o = {}) => ({ cols: ['vuelta', { t: 'x', papel: 'dato' }], reserva: o.reserva || 4,
    filas: run.filas.map((f, k) => ({ c: [String(k + 1), { t: num(f.e.x), papel: 'dato' }], desde: o.desde || 0 })) });
  function dibujoJ3(x0, o = {}) {
    const p = progJ3(x0), run = correr(p);
    return fig(diag(p, { extra: Object.assign({ objeto: { tipo: 'frasco', monedas: Math.floor((o.sinFinal ? x0 : run.e.x) / 5), t: o.sinFinal ? `S/ ${num(x0)}` : `S/ ${num(run.e.x)}` }, tabla: o.vacia ? { cols: ['vuelta', { t: 'x', papel: 'dato' }], reserva: 4, filas: [] } : tablaVueltas(run) }, o.extra || {}) }));
  }
  const SOL_J3 = []; for (let x0 = 0; x0 <= 19; x0++) { const r = correr(progJ3(x0)); if (r.e.x === 22 && r.vueltas === 3) SOL_J3.push(x0); }
  if (SOL_J3.join() !== '7') throw new Error(`juego de la idea 3: ${SOL_J3}`);
  if (correr(progJ3(20)).vueltas !== 0 || correr(progJ3(20), { post: true }).vueltas !== 1 || correr(progJ3(19)).e.x !== 24) throw new Error('predicción de la idea 3');
  // Los casos: final (el valor al salir), vueltas (cuántas vueltas; a veces, ninguna) y dos (dos registros en el bucle).
  function casoBucle(r, tipo, cual) {
    const base = cual === 'ahora' ? 0 : 1;
    for (let i = 0; i < 400; i++) {
      let p, pide = 'x';
      if (tipo === 'dos') p = mientras({ x: r.ent(1, 3) + base, y: r.ent(9, 30) }, cond('x', '<', 'y'), r.elegir([OPS.por('x', 2), OPS.por('x', 3)]), OPS.mas('y', r.elegir([-4, -2, 1, 3])));
      else {
        const c = r.ent(3, 9) + base, k = r.elegir([20, 25, 30, 40, 50]), cero = tipo === 'vueltas' && r.ent(0, 4) === 0;
        const cuerpo = r.elegir([OPS.mas('x', c), OPS.mas('x', c), OPS.por('x', 2), OPS.por('x', 3)]);
        p = mientras(cero ? k + r.ent(0, 6) : r.ent(1, 12) + base, cond('x', r.elegir(['<', '≤']), k), cuerpo);
        if (tipo === 'vueltas') pide = 'vueltas';
      }
      let run; try { run = correr(p); } catch (err) { continue; }
      if (run.vueltas > 6 || (tipo !== 'vueltas' && run.vueltas < 2) || usado('seguir-un-bucle', clave(p, pide))) continue;
      return { p, pide, run, val: valor(run, pide), tipo };
    }
    throw new Error('casoBucle');
  }
  const enunBucle = c => (c.tipo === 'vueltas' ? `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Cuántas vueltas da el bucle?`
    : c.tipo === 'dos' ? `El diagrama empieza con x = ${num(c.p.ini.x)} e y = ${num(c.p.ini.y)}. ¿Con qué valor termina x?` : `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Con qué valor sale x del bucle?`);
  const datosBucle = c => (c.tipo === 'dos' ? ['x ← …, y ← …: la variable de la izquierda recibe el resultado de la cuenta, hecha con los valores de ese momento.', D_BUCLE, D_SIGNOS] : [D_ASIG, D_BUCLE, D_SIGNOS]);
  function opcionesBucle(c) {
    const { p, pide, run } = c, it = p.items[0], k = it.mientras.k, ds = [], R = m => resolver(p, pide, m), n = run.vueltas;
    const ult = n ? run.filas[n - 1].e : p.ini, pen = n > 1 ? run.filas[n - 2].e : p.ini;
    if (pide === 'vueltas') {
      const txt = v => (v === undefined ? 'undefined' : Mayus(vueltasTxt(v)));
      if (n === 0) {
        ds.push({ id: 'post', texto: txt(R({ post: true })), error: 'DF-07', siFuera: `Es cierto que el cuerpo tiene una caja. Pero el rombo va antes: con x = ${num(p.ini.x)}, ${it.mientras.frase(p.ini)}, y el cuerpo no llega a ejecutarse.` });
        ds.push({ id: 'dos', texto: txt(2), error: 'DF-02', siFuera: `Bien que buscas cuántas veces se repite. Pero la primera pregunta ya se responde con no: ${it.mientras.frase(p.ini)}.` });
        ds.push({ id: 'tres', texto: txt(3), error: 'DF-02', siFuera: `Bien que buscas cuántas veces se repite. Pero el bucle no llega a dar vueltas: ${it.mientras.frase(p.ini)} desde el inicio.` });
      } else {
        ds.push({ id: 'menos', texto: txt(n - 1), error: 'DF-07', siFuera: `Bien las primeras vueltas. Pero después de ellas x vale ${num(pen.x)}, y ${it.mientras.frase(pen)}: falta una vuelta más.` });
        ds.push({ id: 'mas', texto: txt(n + 1), error: 'DF-07', siFuera: `Bien las ${n === 1 ? 'cuentas' : `${n} vueltas`}. Pero la visita en que el rombo dice no, con x = ${num(ult.x)}, no es una vuelta: el cuerpo ya no se ejecuta.` });
        ds.push({ id: 'dos-mas', texto: txt(n + 2), error: 'DF-02', siFuera: `Bien que cuentas las vueltas. Pero con x = ${num(ult.x)}, ${it.mientras.frase(ult)}: el bucle termina ahí, en la vuelta ${n}.` });
        if (n > 2) ds.push({ id: 'dos-menos', texto: txt(n - 2), error: 'DF-07', siFuera: `Bien las primeras vueltas. Pero el bucle sigue mientras la condición se cumpla, y todavía se cumple dos veces más.` });
        ds.push({ id: 'valor', texto: txt(run.e.x), error: 'DF-14', siFuera: `${num(run.e.x)} es el valor con que x sale del bucle. La pregunta pide cuántas veces se ejecutó el cuerpo.` });
      }
    } else {
      const me = R({ menos: true }), ma = R({ mas: true });
      ds.push({ id: 'menos', texto: num(me), error: 'DF-07', siFuera: `Bien las primeras vueltas. Pero con x = ${num(pen.x)}, ${it.mientras.frase(pen)}: todavía toca una vuelta más. Salir antes deja x en ${num(me)}.` });
      ds.push({ id: 'mas', texto: num(ma), error: 'DF-07', siFuera: `Bien las ${n} vueltas. Pero con x = ${num(ult.x)}, ${it.mientras.frase(ult)}: se sale ahí. Una vuelta de más deja x en ${num(ma)}.` });
      if (typeof k === 'number') ds.push({ id: 'limite', texto: num(k), error: 'DF-02', siFuera: `El ${num(k)} es el número del rombo, no el valor de x. El bucle no se detiene en ${num(k)}: sale con el primer valor que ya no cumple la condición.` });
      else ds.push({ id: 'otra', texto: num(run.e.y), error: 'DF-02', siFuera: 'Ese es el valor con que termina y. La pregunta pide el valor de x, que cambia en la otra caja del cuerpo.' });
      if (n > 2) ds.push({ id: 'dos-menos', texto: num(run.filas[n - 3].e.x), error: 'DF-07', siFuera: `Bien las primeras vueltas. Pero con x = ${num(run.filas[n - 3].e.x)} la condición todavía se cumple, y se cumple dos veces más.` });
    }
    return opcionesTexto(pide === 'vueltas' ? Mayus(vueltasTxt(n)) : num(c.val), ds.filter(d => d.texto !== 'undefined'));
  }
  const bucle = {
    id: 'seguir-un-bucle',
    titulo: 'Repetir mientras se cumpla',
    pregunta: '¿Cuántas vueltas da un bucle y con qué valor sale de él?',
    temas: ['Seguir un diagrama con bucles y condiciones'],
    pieza: PZ,
    aprendizaje: 'Un bucle repite su cuerpo mientras la condición se cumple; se revisa antes de cada vuelta y puede no dar ninguna.',
    actividad: 'Llenar un frasco de cinco en cinco soles y contar las vueltas del diagrama.',
    // Lee: el frasco, la flecha que regresa y la libreta de vueltas. No dice qué pasa si la condición falla al inicio.
    lee: {
      tarjetas: [
        { titulo: 'El frasco de las monedas', texto: 'Rosa junta monedas en un frasco para comprar una pelota de S/ 20. Cada semana revisa cuánto tiene y, si todavía no le alcanza, echa S/ 5 más.',
          pieza: PZ, dibujo: dibujoJ3(0, { sinFinal: true, vacia: true }) },
        { titulo: 'La flecha que regresa', texto: 'En un diagrama, una flecha puede volver a un rombo que ya se pasó. Así las mismas cajas se ejecutan otra vez: eso es un bucle. Las cajas que se repiten son el cuerpo del bucle, y cada pasada completa por el cuerpo es una vuelta.' },
        { titulo: 'La tabla de vueltas', texto: ['Para no perderse, se anota una fila por cada vuelta, con el valor que ', X, ' tiene al terminarla. Aquí ', X, ' es la cantidad de soles que hay en el frasco.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la cantidad con que empieza el frasco. Mira cuántas filas se llenan en la tabla y con qué valor se sale por la flecha «no».' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Mientras el frasco tenga menos de S/ 20, Rosa echa S/ 5. Cambia la cantidad con que empieza.',
      mision: {
        texto: 'Haz que el frasco termine con S/ 22 después de exactamente 3 vueltas.',
        logrado: v => v.x0 === SOL_J3[0],
        bien: ['Listo: 7, 12, 17 y 22. Con 22, el rombo dice no y se sale.'],
      },
      voz: 'Cada fila de la tabla es una vuelta.',
      leyenda: [
        { s: X, t: 'los soles que hay en el frasco (naranja)' },
        { s: '<', t: 'menor que' },
      ],
      controles: [{ id: 'x0', etiqueta: 'Empieza con S/', min: 0, max: 19, paso: 1, inicio: 0, decimales: 0, color: 'c-o' }],
      dibujo: v => dibujoJ3(v.x0),
      lectura: v => { const run = correr(progJ3(v.x0)); return [`${Mayus(vueltasTxt(run.vueltas))}: `, X, ` pasa de ${num(v.x0)} a ${num(run.e.x)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro frasco ya empieza con S/ 20, y el diagrama es el mismo: mientras x < 20, se echan S/ 5. ¿Cuántas veces se echan monedas?',
      datos: ['El frasco empieza con x = 20.'],
      voz: 'Piensa qué se hace primero: preguntar o echar.',
      opciones: [
        { id: 'post', texto: 'Una vez', error: 'DF-07', siFuera: 'Es cierto que el cuerpo tiene una caja que echa S/ 5. Pero el recorrido pasa primero por el rombo, y ahí se decide si se llega a esa caja.' },
        { id: 'divide', texto: 'Cuatro veces', error: 'DF-02', siFuera: 'Bien la cuenta: en S/ 20 caben cuatro veces S/ 5. Pero eso valdría para un frasco vacío; este ya empieza con S/ 20.' },
        { id: 'c', texto: 'Ninguna', correcta: true },
        { id: 'nunca', texto: 'No termina nunca de echar', error: 'DF-04', siFuera: 'Es cierto que con S/ 20 la condición no se cumple. Pero cuando no se cumple, el diagrama no se queda esperando: sale por la flecha «no».' },
      ],
      dibujo: dibujoJ3(20, { sinFinal: true, vacia: true }),
      revelar: fig(Object.assign(dibujoJ3(20, { sinFinal: true, vacia: true }).datos, { apagados: [2], activo: 3, nota: [{ t: '0 vueltas: x sigue en 20', papel: 'seguro' }] })),
      coincide: 'Coincide: 20 no es menor que 20, y el rombo dice no en la primera visita.',
      noCoincide: 'Revisemos por dónde pasa primero el recorrido: por el rombo o por la caja.',
    },
    mira: {
      haz: ['Pregunta si 20 < 20', 'Sal del bucle', 'Prueba con un sol menos'],
      pieza: PZ,
      datos: Object.assign(dibujoJ3(20, { sinFinal: true, vacia: true }).datos, { activo: [1, 1, 3, 3], apagados: [[], [], [2], [2]], nota: [{ t: '0 vueltas: x sigue en 20', papel: 'seguro', desde: 2 }] }),
      voz: 'El rombo va antes que el cuerpo.',
      pasos: [
        { estado: { corte: 0 }, texto: ['El recorrido sale de «Inicio» con ', X, ' = 20 y lo primero que encuentra es el rombo, no la caja del cuerpo.'], ecuacion: ['¿20 < 20?'] },
        { estado: { corte: 1 }, texto: '20 no es menor que 20: «menor que» no incluye al igual. La respuesta es no desde la primera visita.' },
        { estado: { corte: 2 }, texto: ['Por la flecha «no» se sale del bucle sin pasar por la caja que echa S/ 5: el bucle da cero vueltas y ', X, ' sigue en 20.'], ecuacion: [X, ' = ', F('20'), ':  0 vueltas'] },
        { estado: { corte: 3 }, texto: 'Con un sol menos, la respuesta habría sido sí: el frasco daría una vuelta y terminaría con S/ 24.', ecuacion: ['19 + 5 = 24'] },
      ],
    },
    regla: {
      texto: 'Un bucle repite su cuerpo mientras la condición del rombo se cumple. La condición se revisa antes de cada vuelta, con el valor de ese momento: si falla en la primera visita, el cuerpo no se ejecuta ninguna vez. Para seguirlo se anota una fila por vuelta, y se sale apenas la condición falla.',
      ecuacion: ['sí: una vuelta más;   no: salir del bucle'],
      dibujo: fig(Object.assign(dibujoJ3(20, { sinFinal: true, vacia: true }).datos, { apagados: [2], activo: 3, nota: [{ t: '0 vueltas: x sigue en 20', papel: 'seguro' }] })),
      condicion: 'alguna caja del cuerpo cambia la variable del rombo y la acerca a la salida; si ninguna lo hace, la condición se cumple siempre y el bucle no termina.',
      voz: 'Preguntar, dar la vuelta y volver a preguntar.',
    },
    // En el mundo (docs/teoria.md, 4k). El problema de Collatz: un bucle de tres líneas del que no se sabe si termina
    // siempre. Comprobado por computadora para todos los números menores que 2⁶⁸ (Barina, 2021), que tiene 21 cifras: todos
    // los de 20 cifras o menos quedan dentro. La pregunta sigue el bucle con 21: 21, 64, 32, 16, 8, 4, 2, 1 (7 vueltas).
    mundo: {
      hecho: 'Un bucle de tres líneas que nadie sabe si termina',
      parrafos: [
        'Toma un número entero mayor que 1 y repite mientras no llegue a 1: si es par, divídelo entre 2; si es impar, multiplícalo por 3 y súmale 1.',
        'Con todos los números que se han probado, el bucle termina en 1: las computadoras ya lo comprobaron con todos los números de hasta 20 cifras. Pero nadie ha demostrado que termine siempre, porque no se ve que cada vuelta acerque el valor a la salida.',
      ],
      pregunta: {
        texto: 'Si se empieza con 21, ¿cuántas vueltas da ese bucle hasta llegar a 1?',
        opciones: [
          { id: 'c', texto: '7 vueltas', correcta: true },
          { id: 'mas', texto: '8 vueltas', error: 'DF-07', siFuera: 'Bien la lista de valores: del 21 al 1 son ocho números. Pero el 21 es el inicio, no una vuelta: las vueltas son los pasos entre dos números.' },
          { id: 'solo-pares', texto: '6 vueltas', error: 'DF-02', siFuera: 'Bien las seis vueltas en que se divide entre 2. Pero la primera vuelta, la que triplica el 21 y le suma 1, también es una vuelta del bucle.' },
        ],
        porque: 'Los valores son 21, 64, 32, 16, 8, 4, 2 y 1: ocho números, y entre ellos hay 7 pasos. Cada paso es una vuelta, sea de dividir o de multiplicar.',
      },
      fuente: 'D. Barina, «Convergence verification of the Collatz problem», The Journal of Supercomputing 77 (2021).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoBucle(azar(s + 900), ['final', 'vueltas', 'dos'][s % 3], 'resuelve'), sol = resuelto(c.p, c.run, c.pide);
        return {
          enunciado: enunBucle(c), datos: datosBucle(c), dibujo: figP(c.p),
          pasos: [
            { tipo: 'pide', texto: c.pide === 'vueltas' ? 'Piden cuántas veces se ejecuta el cuerpo del bucle.' : 'Piden el valor de x cuando el recorrido sale del bucle y llega a «Fin».' },
            { tipo: 'regla', texto: sol[0].texto },
            { tipo: 'cuentas', texto: sol[1].texto, ecuacion: sol[1].ecuacion },
          ].concat(sol.slice(2).map((x, k, xs) => ({ tipo: k === xs.length - 1 ? 'sentido' : 'cuentas', texto: x.texto, ecuacion: x.ecuacion }))),
          respuesta: [F(c.pide === 'vueltas' ? Mayus(vueltasTxt(c.val)) : num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el valor al salir del bucle · 1 cuántas vueltas da (una de cada cinco veces,
    // ninguna) · 2 dos registros en el bucle. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Una fila por vuelta, y el rombo antes de cada una.',
      generar(s) {
        const r = azar(s), tipo = ['final', 'vueltas', 'dos'][s % 3];
        const { c, ops } = conOpciones(() => casoBucle(r, tipo, 'ahora'), opcionesBucle);
        return { pregunta: enunBucle(c), datos: datosBucle(c), dibujo: figP(c.p), opciones: ops, solucion: resumen(c.p, c.run, c.pide) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Repetir mientras se cumpla» ----------
  // 1 → 15 · 2 → 2 vueltas · 3 → 24 · 4 → 2 · 5 → 1 vuelta · 6 → 12 · 7 → 32 · 8 → 41 · 9 → 4 vueltas · 10 → 16 ·
  // 11 → 82 (B) · 12 → 5 (D) · 13 → 54 (A) · 14 → no termina (E) · 15 → 5 (C). Aparte, en el scratchpad (cuentas.py).
  const DB = [D_ASIG, D_BUCLE, D_SIGNOS];
  const DB2 = ['x ← …, y ← …: la variable de la izquierda recibe el resultado de la cuenta, hecha con los valores de ese momento.', D_BUCLE, D_SIGNOS];
  const P14B = mientras(10, cond('x', '>', 0), OPS.mas('x', 2));
  let sinFin = false; try { correr(P14B); } catch (err) { sinFin = true; }
  if (!sinFin) throw new Error('ejemplo 14 de la idea 3: el bucle debía no terminar');
  const EJEMPLOS_BUCLE = [
    ej({ nivel: 1, titulo: 'De cinco en cinco', p: mientras(0, cond('x', '<', 12), OPS.mas('x', 5)), pide: 'x', espera: 15, datos: DB,
      enun: 'El diagrama empieza con x = 0. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 1, titulo: 'Cuántas vueltas', p: mientras(2, cond('x', '<', 10), OPS.mas('x', 4)), pide: 'vueltas', espera: 2, un: ' vueltas', datos: DB,
      enun: 'El diagrama empieza con x = 2. ¿Cuántas vueltas da el bucle?' }),
    ej({ nivel: 1, titulo: 'Duplicar hasta pasarse', p: mientras(3, cond('x', '<', 20), OPS.por('x', 2)), pide: 'x', espera: 24, datos: DB,
      enun: 'El diagrama empieza con x = 3 y lo duplica en cada vuelta. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 1, titulo: 'Bajar de seis en seis', p: mientras(20, cond('x', '>', 5), OPS.mas('x', -6)), pide: 'x', espera: 2, datos: DB,
      enun: 'El diagrama empieza con x = 20 y le resta 6 en cada vuelta. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 1, titulo: 'Una sola vuelta', p: mientras(9, cond('x', '<', 10), OPS.mas('x', 7)), pide: 'vueltas', espera: 1, un: ' vuelta', datos: DB,
      enun: 'El diagrama empieza con x = 9. ¿Cuántas vueltas da el bucle?' }),
    ej({ nivel: 2, titulo: 'El rombo dice no al llegar', p: mientras(12, cond('x', '<', 12), OPS.mas('x', 3)), pide: 'x', espera: 12, datos: DB,
      enun: 'El diagrama empieza con x = 12, justo el número del rombo. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 2, titulo: 'Menor o igual en el rombo', p: mientras(1, cond('x', '≤', 16), OPS.por('x', 2)), pide: 'x', espera: 32, datos: DB,
      enun: 'El diagrama empieza con x = 1 y su rombo usa el signo ≤. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 2, titulo: 'Dos cajas en el cuerpo', p: mientras(1, cond('x', '<', 30), OPS.por('x', 3), OPS.mas('x', -1)), pide: 'x', espera: 41, datos: DB,
      enun: 'El diagrama empieza con x = 1, y el cuerpo del bucle tiene dos cajas. ¿Con qué valor sale x del bucle?' }),
    ej({ nivel: 2, titulo: 'Vueltas con una resta', p: mientras(50, cond('x', '≥', 10), OPS.mas('x', -12)), pide: 'vueltas', espera: 4, un: ' vueltas', datos: DB,
      enun: 'El diagrama empieza con x = 50 y le resta 12 en cada vuelta. ¿Cuántas vueltas da el bucle?' }),
    ej({ nivel: 2, titulo: 'Dos registros en el bucle', p: mientras({ x: 1, y: 10 }, cond('x', '<', 'y'), OPS.por('x', 2), OPS.mas('y', 1)), pide: 'x', espera: 16, datos: DB2,
      enun: 'El diagrama empieza con x = 1 e y = 10, y el rombo compara los dos. ¿Con qué valor termina x?' }),
    ej({ nivel: 3, titulo: 'El valor al salir', letra: 'B', p: mientras(4, cond('x', '<', 50), OPS.lin('x', 3, -2)), pide: 'x', espera: 82, datos: DB,
      enun: 'El diagrama empieza con x = 4. ¿Con qué valor sale x del bucle?',
      alts: R => [[R.menos, 'sale una vuelta antes, aunque 28 todavía es menor que 50'], [82], [50, 'responde el número del rombo, pero x nunca vale 50'], [R.mas, 'da una vuelta de más, aunque 82 ya no es menor que 50']] }),
    ej({ nivel: 3, titulo: 'Las vueltas de un ahorro', letra: 'D', p: mientras(8, cond('x', '<', 40), OPS.mas('x', 7)), pide: 'vueltas', espera: 5, datos: DB,
      enun: 'Un frasco empieza con x = 8 soles y suma S/ 7 en cada vuelta, mientras tenga menos de S/ 40. ¿Cuántas vueltas da el bucle?',
      alts: (R, alt) => [[R.menos, 'no cuenta la última vuelta, la que lleva de 36 a 43'], [R.mas, 'cuenta como vuelta la visita en que el rombo dice no'], [alt({}, 'x'), 'responde el valor con que sale x, no las vueltas'], [5]] }),
    ej({ nivel: 3, titulo: 'Dos registros que se persiguen', letra: 'A', p: mientras({ x: 2, y: 30 }, cond('x', '<', 'y'), OPS.por('x', 3), OPS.mas('y', -4)), pide: 'x', espera: 54, datos: DB2,
      enun: 'El diagrama empieza con x = 2 e y = 30. En cada vuelta, x se triplica y a y se le resta 4. ¿Con qué valor termina x?',
      alts: (R, alt) => [[54], [R.menos, 'sale una vuelta antes, aunque 18 todavía es menor que 22'], [R.mas, 'da una vuelta de más, aunque 54 ya no es menor que 18'], [alt({}, 'vueltas'), 'responde las vueltas del bucle, no el valor de x']] }),
    armarEjemplo({ nivel: 3, titulo: 'Un bucle que se aleja', letra: 'E', datos: DB,
      enun: 'El diagrama empieza con x = 10 y le suma 2 en cada vuelta, mientras x sea mayor que 0. ¿Qué pasa con el bucle?',
      alts: [['Da 5 vueltas', 'saldría si el cuerpo restara 2 en vez de sumarlo'], ['Da 10 vueltas', 'saldría si el cuerpo restara 1'], ['No da ninguna vuelta', 'falla porque 10 sí es mayor que 0'], ['Da una sola vuelta', 'falla porque 12 también es mayor que 0'], ['No termina nunca']] },
    'No termina nunca', figP(P14B), [
      { texto: 'El rombo pregunta si x es mayor que 0. Se empieza con 10: sí. El cuerpo le suma 2, y x pasa a 12, a 14, a 16… Cada vuelta aleja a x del 0.', ecuacion: [X, ': 10 → 12 → 14 → 16 → …'] },
      { texto: 'Ninguna caja del cuerpo acerca x a la salida: la condición se cumple siempre.', ecuacion: [F('No termina nunca')] }], 'sin-fin|10|2'),
    ej({ nivel: 3, titulo: 'Cuántas veces se duplica', letra: 'C', p: mientras(5, cond('x', '≤', 80), OPS.por('x', 2)), pide: 'vueltas', espera: 5, datos: DB,
      enun: 'El diagrama empieza con x = 5 y lo duplica mientras x ≤ 80. ¿Cuántas vueltas da el bucle?',
      alts: R => [[R.menos, 'cree que con 80 ya se sale, pero «menor o igual» incluye al 80'], [80 / 5, 'divide 80 entre 5, como si el cuerpo sumara 5 en vez de duplicar'], [5], [R.mas, 'cuenta como vuelta la visita en que el rombo dice no']] }),
  ];
  bucle.ejemplos = EJEMPLOS_BUCLE;
  juntar('seguir-un-bucle', EJEMPLOS_BUCLE, [clave(progJ3(20), 'vueltas'), clave(progJ3(20), 'x')]);

  // ====================================================================================================================
  // ---------- Idea 4: contar no es sumar ----------
  // Objeto de la primera pantalla: la libreta de ahorro (la tabla de estados, dibujada como libreta). Cambia: hasta qué
  // depósito se llega. · Permanece: el diagrama (depósitos de 1, 3, 5… soles). · Progresa: las columnas C y S. · Se
  // reserva: sumar lo que se muestra cuando x se duplica (Predice). · Debe verse: C sube de uno en uno; S sube lo que vale x.
  const sumaS = Object.assign(OPS.suma('S', 'x'), { junta: true });
  const progJ4 = n => ({ ini: { x: 1, C: 0, S: 0 }, caja: 'x ← 1, C ← 0, S ← 0', items: [{ mientras: cond('x', '≤', n), cuerpo: [sumaS, OPS.mas('C', 1), OPS.mas('x', 2)] }] });
  const COLS4 = [{ t: 'x', papel: 'dato' }, 'C', { t: 'S', papel: 'factor' }];
  function dibujoJ4(n) {
    const p = progJ4(n), run = correr(p);
    return fig(diag(p, { extra: { tabla: { libreta: true, cols: COLS4, reserva: 6, filas: run.filas.map(f => ({ c: [{ t: num(f.e.x - 2), papel: 'dato' }, num(f.e.C), { t: num(f.e.S), papel: 'factor' }] })) } } }));
  }
  const SOL_J4 = []; for (let n = 1; n <= 12; n++) if (correr(progJ4(n)).e.S === 25) SOL_J4.push(n);
  if (SOL_J4.join() !== '9,10') throw new Error(`juego de la idea 4: ${SOL_J4}`);
  const P4 = mientras(1, cond('x', '<', 20), OPS.mostrar('x'), OPS.por('x', 2));   // la predicción: 1, 2, 4, 8, 16
  if (resolver(P4, 'suma') !== 31 || resolver(P4, 'x') !== 32 || resolver(P4, 'cuenta') !== 5 || resolver(P4, 'suma', { menos: true }) !== 15) throw new Error('predicción de la idea 4');
  const P4R = { ini: { x: 1, C: 0, S: 0 }, caja: 'x ← 1, C ← 0, S ← 0', items: [{ mientras: cond('x', '<', 20), cuerpo: [sumaS, OPS.mas('C', 1), OPS.por('x', 2)] }] };
  if (correr(P4R).e.C !== 5 || correr(P4R).e.S !== 31) throw new Error('regla de la idea 4');
  const tablaMuestra = (run, o = {}) => ({ libreta: true, cols: ['se muestra'], reserva: o.reserva || 5, filas: run.out.map((v, k) => ({ c: [{ t: num(v), papel: 'dato' }], desde: o.desde ? o.desde(k) : 0 })) });
  // Los casos: suma (la suma de lo mostrado), cuenta (cuántos valores se muestran) y tres (tres cajas en el cuerpo: se
  // cambia, se muestra y se vuelve a cambiar).
  function casoAcum(r, tipo, cual) {
    const base = cual === 'ahora' ? 0 : 1;
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([20, 30, 40, 50, 60]) + base * 5, x0 = r.ent(1, 4) + base;
      const cambia = r.elegir([OPS.por('x', 2), OPS.por('x', 3), OPS.mas('x', r.ent(4, 9))]);
      const p = tipo === 'tres' ? mientras(x0, cond('x', '<', k), r.elegir([OPS.por('x', 2), OPS.por('x', 3)]), OPS.mostrar('x'), OPS.mas('x', r.elegir([-1, 1, 2, 3])))
        : mientras(x0, cond('x', r.elegir(['<', '≤']), k), OPS.mostrar('x'), cambia);
      const pide = tipo === 'cuenta' ? 'cuenta' : 'suma';
      let run; try { run = correr(p); } catch (err) { continue; }
      if (run.vueltas < 3 || run.vueltas > 6 || usado('contador-y-acumulador', clave(p, pide))) continue;
      return { p, pide, run, val: valor(run, pide), tipo };
    }
    throw new Error('casoAcum');
  }
  const enunAcum = c => (c.pide === 'cuenta' ? `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Cuántos valores se muestran en total?` : `El diagrama empieza con x = ${num(c.p.ini.x)}. ¿Cuánto suman los valores que se muestran?`);
  const datosAcum = () => [D_ASIG, D_MOSTRAR, D_BUCLE, D_SIGNOS];
  function opcionesAcum(c) {
    const { p, pide, run } = c, R = (m, q) => resolver(p, q || pide, m), ds = [], n = run.out.length, ult = run.out[n - 1], fin = run.e.x, it = p.items[0];
    const me = R({ menos: true }), ma = R({ mas: true });
    if (pide === 'cuenta') {
      const s = R({}, 'suma');
      ds.push({ id: 'menos', texto: num(me), error: 'DF-07', siFuera: `Bien los primeros valores. Pero el ${num(ult)} también se muestra: cuando se llegó al rombo antes de esa vuelta, la condición todavía se cumplía.` });
      ds.push({ id: 'mas', texto: num(ma), error: 'DF-07', siFuera: `Bien los ${n} valores mostrados. Pero no hay uno más: con x = ${num(fin)}, ${it.mientras.frase(run.e)}, y se sale sin mostrarlo.` });
      ds.push({ id: 'suma', texto: num(s), error: 'DF-14', siFuera: 'Ese número es la suma de los valores mostrados. La pregunta pide cuántos son: se cuentan, uno por cada vuelta.' });
      ds.push({ id: 'final', texto: num(fin), error: 'DF-07', siFuera: 'Ese es el valor con que x sale del bucle. La pregunta pide cuántos valores se mostraron, no cuál fue el último valor de x.' });
    } else {
      ds.push({ id: 'menos', texto: num(me), error: 'DF-07', siFuera: `Bien los primeros valores. Pero el ${num(ult)} también se muestra: antes de esa vuelta, la condición todavía se cumplía. Sin él, la suma da ${num(me)}.` });
      ds.push({ id: 'cuenta', texto: num(n), error: 'DF-14', siFuera: `Bien: se muestran ${n} valores. Pero eso es contarlos, y la pregunta pide sumarlos.` });
      if (c.tipo === 'tres') { const o = R({ ordenCuerpo: true }); ds.push({ id: 'orden', texto: num(o), error: 'DF-07', siFuera: `Bien las vueltas. Pero en el cuerpo, «${it.cuerpo[0].t}» va antes que «mostrar x»: se muestra el valor ya cambiado. Mostrando antes, la suma da ${num(o)}.` }); }
      ds.push({ id: 'mas', texto: num(ma), error: 'DF-07', siFuera: `Bien la suma de lo mostrado. Pero el ${num(fin)} no se muestra: con ese valor, el rombo dice no y se sale. Con él, la suma da ${num(ma)}.` });
      ds.push({ id: 'final', texto: num(fin), error: 'DF-07', siFuera: 'Ese es el valor con que x sale del bucle. La pregunta pide la suma de los valores mostrados, que son otros.' });
    }
    return opcionesTexto(num(c.val), ds.filter(d => d.texto !== 'undefined'));
  }
  const contadores = {
    id: 'contador-y-acumulador',
    titulo: 'Contar no es sumar',
    pregunta: '¿En qué se diferencia contar las vueltas de sumar lo que pasa en ellas?',
    temas: ['Contadores y acumuladores'],
    pieza: PZ,
    aprendizaje: 'El contador sube de uno en uno por cada vuelta y el acumulador suma el valor de cada vuelta; los dos empiezan en cero.',
    actividad: 'Anotar depósitos en una libreta de ahorro y comparar cuántos son con cuánto suman.',
    // Lee: la libreta, las dos preguntas y las letras C y S. No dice cuánto suman los valores de la Predice.
    lee: {
      tarjetas: [
        { titulo: 'La libreta de ahorro', texto: 'Dani anota en una libreta cada depósito de su ahorro. El primero es de S/ 1, y cada depósito es S/ 2 más grande que el anterior.',
          pieza: PZ, dibujo: dibujoJ4(3) },
        { titulo: 'Dos preguntas distintas', texto: '«¿Cuántos depósitos hice?» y «¿cuánto dinero junté?» no se responden igual. Para la primera hay que contar; para la segunda hay que sumar.' },
        { titulo: 'El contador y el acumulador', texto: ['Un diagrama lleva las dos cuentas con dos letras. C es el contador: cuántos depósitos van. ', S, ' es el acumulador: cuántos soles van. Los dos se ponen en 0 antes del bucle.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia hasta qué monto llegan los depósitos y compara las columnas C y ', S, ' de la libreta, fila por fila.'] },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Dani deposita S/ 1, después S/ 3, después S/ 5… El bucle sigue mientras el depósito no pase del límite. Cambia el límite.',
      mision: {
        texto: 'Haz que la libreta junte exactamente S/ 25. ¿Cuántos depósitos son?',
        logrado: v => correr(progJ4(v.n)).e.S === 25,
        bien: ['Listo: 5 depósitos que suman S/ 25. El contador y el acumulador no valen lo mismo.'],
      },
      voz: 'C cuenta las filas; S suma la primera columna.',
      leyenda: [
        { s: X, t: 'el depósito de esa vuelta, en soles' },
        { s: 'C', t: 'el contador: cuántos depósitos van' },
        { s: S, t: 'el acumulador: cuántos soles van' },
      ],
      controles: [{ id: 'n', etiqueta: 'Límite del depósito, S/', min: 1, max: 12, paso: 1, inicio: 3, decimales: 0 }],
      dibujo: v => dibujoJ4(v.n),
      lectura: v => { const e = correr(progJ4(v.n)).e; return [`C = ${num(e.C)} cuenta los depósitos; `, S, ` = ${num(e.S)} los suma`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro diagrama empieza con x = 1. Mientras x < 20, muestra x y después lo duplica. ¿Cuánto suman los valores mostrados?',
      datos: ['Inicio: x = 1.', 'Duplicar: multiplicar por 2.', D_MOSTRAR],
      voz: 'Anota lo que se muestra, vuelta por vuelta.',
      opciones: [
        { id: 'final', texto: '32', error: 'DF-07', siFuera: 'Bien la tabla de x: llega hasta 32. Pero 32 es el valor con que x sale del bucle, y ese ni siquiera se muestra. La pregunta pide sumar lo mostrado.' },
        { id: 'cuenta', texto: '5', error: 'DF-14', siFuera: 'Bien: se muestran cinco valores. Pero eso es contarlos, y la pregunta pide sumarlos.' },
        { id: 'c', texto: '31', correcta: true },
        { id: 'menos', texto: '15', error: 'DF-07', siFuera: 'Bien los primeros cuatro valores. Pero después de ellos x vale 16, que todavía es menor que 20: hay una vuelta más, y el 16 también se muestra.' },
      ],
      dibujo: fig(diag(P4, { extra: { tabla: { libreta: true, cols: ['se muestra'], reserva: 5, filas: [] } } })),
      revelar: fig(diag(P4, { extra: { tabla: tablaMuestra(correr(P4)), nota: [{ t: '1 + 2 + 4 + 8 + 16 = 31', papel: 'seguro' }] } })),
      coincide: 'Coincide: se muestran 1, 2, 4, 8 y 16, y sumados dan 31.',
      noCoincide: 'Revisemos qué valores se muestran y qué pide la pregunta: contarlos o sumarlos.',
    },
    mira: {
      haz: ['Pregunta con x = 32', 'Cuenta los mostrados', 'Suma los mostrados'],
      pieza: PZ,
      datos: diag(P4, { extra: { tabla: tablaMuestra(correr(P4), { desde: () => 0 }), activo: [2, 1, 4, 4], notas: 1, nota: [{ t: '1 + 2 + 4 + 8 + 16 = 31', papel: 'seguro', desde: 3 }] } }),
      voz: 'Primero la lista de lo mostrado; después, la pregunta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En cada vuelta, primero se muestra x y después se duplica. La libreta anota lo mostrado: 1, 2, 4, 8 y 16.' },
        { estado: { corte: 1 }, texto: 'Después de mostrar 16, x pasa a 32. El rombo pregunta si 32 es menor que 20: no. Se sale, y el 32 nunca se muestra.' },
        { estado: { corte: 2 }, texto: 'Contar los valores mostrados dice cuántos son: un contador que sube 1 por vuelta llega a 5.', ecuacion: ['C = 5'] },
        { estado: { corte: 3 }, texto: 'Sumarlos dice cuánto juntan: un acumulador que suma lo mostrado en cada vuelta llega a 31.', ecuacion: [S, ' = 1 + 2 + 4 + 8 + 16 = ', F('31')] },
      ],
    },
    regla: {
      texto: ['Un contador, C, empieza en 0 y sube 1 en cada vuelta: dice cuántas veces pasó algo. Un acumulador, ', S, ', empieza en 0 y en cada vuelta suma el valor de ese momento: dice cuánto juntan. El orden dentro del cuerpo decide qué valores entran: lo que se suma o se muestra antes de cambiar ', X, ' usa el valor anterior.'],
      ecuacion: ['C ← C + 1;   ', S, ' ← ', S, ' + ', X],
      // Lector en frío (10 dic): la nota «C = 5 · S = 31» iba bajo un diagrama sin C ni S. Ahora el diagrama de la regla
      // lleva el contador y el acumulador: el mismo recorrido de la predicción (1, 2, 4, 8, 16), sumado en S y contado en C.
      dibujo: fig(diag(P4R, { extra: { tabla: { libreta: true, cols: COLS4, reserva: 6, filas: correr(P4R).filas.map(f => ({ c: [{ t: num(f.e.x / 2), papel: 'dato' }, num(f.e.C), { t: num(f.e.S), papel: 'factor' }] })) }, nota: [{ t: 'C = 5 y S = 31', papel: 'seguro' }] } })),
      condicion: 'C y S se ponen en 0 antes del bucle y cambian dentro del cuerpo; si se pusieran en 0 dentro del cuerpo, solo guardarían lo de la última vuelta.',
      voz: 'Uno cuenta; el otro suma.',
    },
    // En el mundo (docs/teoria.md, 4k). El dígito de control de las tarjetas (método de Luhn, patente US 2 950 048, 1960):
    // un acumulador que suma los dígitos, duplicando uno de cada dos. Cuenta de la pregunta: 2 5 8 3 → 3 + (16 − 9) + 5 +
    // 2 × 2 = 19.
    mundo: {
      hecho: 'Tu tarjeta se revisa sola con un acumulador',
      parrafos: [
        'El número de una tarjeta bancaria termina en un dígito de control. Cuando lo escribes en una página, un bucle recorre los dígitos de derecha a izquierda y un acumulador los va sumando; uno de cada dos dígitos se duplica antes de sumarse, y si el doble pasa de 9 se le resta 9.',
        'Si la suma final termina en 0, el número puede ser correcto; si no, alguien se equivocó al teclear, y la página avisa sin consultar al banco. El método lo patentó Hans Peter Luhn en 1960 y hoy lo usan tarjetas de todo el mundo.',
      ],
      pregunta: {
        texto: 'Un número de práctica es 2 5 8 3. De derecha a izquierda, se duplican el 8 y el 2, y a un doble que pasa de 9 se le resta 9. ¿Cuánto vale el acumulador al final?',
        opciones: [
          { id: 'c', texto: '19', correcta: true },
          { id: 'sin-duplicar', texto: '18', error: 'DF-02', siFuera: 'Bien que sumas los cuatro dígitos. Pero el cuerpo duplica el 8 y el 2 antes de sumarlos: al acumulador entra el valor ya cambiado.' },
          { id: 'sin-restar', texto: '28', error: 'DF-02', siFuera: 'Bien que duplicas el 8 y el 2. Pero el doble de 8 pasa de 9, y hay que restarle 9 antes de sumarlo: entra 7, no 16.' },
          { id: 'cuenta', texto: '4', error: 'DF-14', siFuera: 'Bien: el bucle da cuatro vueltas, una por dígito. Pero eso lo diría un contador; el acumulador suma el valor de cada vuelta.' },
        ],
        porque: 'El acumulador suma lo que el cuerpo le entrega en cada vuelta: 3, después 7 (el doble de 8, menos 9), después 5 y después 4. En total, 19: no termina en 0, y el número no pasa la revisión.',
      },
      fuente: 'H. P. Luhn, patente US 2 950 048, «Computer for Verifying Numbers» (1960).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoAcum(azar(s + 900), ['suma', 'cuenta', 'tres'][s % 3], 'resuelve'), sol = resuelto(c.p, c.run, c.pide);
        return {
          enunciado: enunAcum(c), datos: datosAcum(c), dibujo: figP(c.p),
          pasos: [
            { tipo: 'pide', texto: c.pide === 'cuenta' ? 'Piden cuántos valores se muestran: es contar, como hace un contador.' : 'Piden la suma de los valores mostrados: es sumar, como hace un acumulador.' },
            { tipo: 'regla', texto: 'El rombo se revisa antes de cada vuelta. Dentro del cuerpo, «mostrar x» escribe el valor que x tiene en ese momento: importa si va antes o después de la caja que lo cambia.' },
            { tipo: 'cuentas', texto: sol[1].texto, ecuacion: sol[1].ecuacion },
            { tipo: 'cuentas', texto: sol[2].texto },
            { tipo: 'sentido', texto: sol[3].texto, ecuacion: sol[3].ecuacion },
          ],
          respuesta: [F(num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 la suma de lo mostrado · 1 cuántos valores se muestran · 2 tres cajas en el
    // cuerpo (se cambia, se muestra y se vuelve a cambiar). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Anota lo que se muestra en cada vuelta.',
      generar(s) {
        const r = azar(s), tipo = ['suma', 'cuenta', 'tres'][s % 3];
        const { c, ops } = conOpciones(() => casoAcum(r, tipo, 'ahora'), opcionesAcum);
        return { pregunta: enunAcum(c), datos: datosAcum(c), dibujo: figP(c.p), opciones: ops, solucion: resumen(c.p, c.run, c.pide) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Contar no es sumar» ----------
  // 1 → 3 valores · 2 → 15 · 3 → C = 3 · 4 → S = 21 · 5 → 30 · 6 → S = 50 · 7 → 39 · 8 → S = 27 · 9 → 4 valores ·
  // 10 → 38 · 11 → 26 (D) · 12 → 96 (A) · 13 → C = 5 (E) · 14 → 10 (B) · 15 → 66 (C). Aparte, en el scratchpad.
  const DA = [D_ASIG, D_MOSTRAR, D_BUCLE, D_SIGNOS], DC = [D_ASIG, D_CS, D_BUCLE, D_SIGNOS];
  const conCaja = (ini, caja, c, ...cuerpo) => ({ ini, caja, items: [{ mientras: c, cuerpo }] });
  const P15A = { ini: { x: 3 }, items: [{ mientras: cond('x', '<', 30), cuerpo: [OPS.mostrar('x'), OPS.mas('x', 9)] }, OPS.mostrar('x')] };
  const P14A = mientras(4, cond('x', '≤', 16), OPS.mostrar('x'), OPS.mas('x', 4));
  const EJEMPLOS_ACUM = [
    ej({ nivel: 1, titulo: 'Contar lo mostrado', p: mientras(2, cond('x', '<', 10), OPS.mostrar('x'), OPS.mas('x', 3)), pide: 'cuenta', espera: 3, un: ' valores', datos: DA,
      enun: 'El diagrama empieza con x = 2 y muestra x en cada vuelta. ¿Cuántos valores se muestran?' }),
    ej({ nivel: 1, titulo: 'Sumar lo mostrado', p: mientras(2, cond('x', '<', 10), OPS.mostrar('x'), OPS.mas('x', 3)), pide: 'suma', espera: 15, datos: DA,
      enun: 'El diagrama empieza con x = 2 y muestra x en cada vuelta. ¿Cuánto suman los valores mostrados?' }),
    ej({ nivel: 1, titulo: 'El contador', p: conCaja({ x: 1, C: 0 }, 'x ← 1, C ← 0', cond('x', '<', 20), OPS.mas('C', 1), OPS.por('x', 3)), pide: 'C', espera: 3, datos: DC,
      enun: 'El diagrama pone x en 1 y C en 0. En cada vuelta sube C y triplica x. ¿Cuánto vale C al final?' }),
    ej({ nivel: 1, titulo: 'El acumulador', p: conCaja({ x: 4, S: 0 }, 'x ← 4, S ← 0', cond('x', '≤', 10), OPS.suma('S', 'x'), OPS.mas('x', 3)), pide: 'S', espera: 21, datos: DC,
      enun: 'El diagrama pone x en 4 y S en 0. En cada vuelta le suma x a S y después aumenta x. ¿Cuánto vale S al final?' }),
    ej({ nivel: 1, titulo: 'Mostrar y duplicar', p: mientras(2, cond('x', '<', 20), OPS.mostrar('x'), OPS.por('x', 2)), pide: 'suma', espera: 30, datos: DA,
      enun: 'El diagrama empieza con x = 2, lo muestra y lo duplica en cada vuelta. ¿Cuánto suman los valores mostrados?' }),
    ej({ nivel: 2, titulo: 'Contador y acumulador juntos', p: conCaja({ x: 5, C: 0, S: 0 }, 'x ← 5, C ← 0, S ← 0', cond('x', '≤', 20), sumaS, OPS.mas('C', 1), OPS.mas('x', 5)), pide: 'S', espera: 50, datos: DC, recorta: 1,
      enun: 'El diagrama lleva un contador C y un acumulador S, y empieza con x = 5. ¿Cuánto vale S al final?',
      mas: [{ texto: 'El contador, en cambio, subió 1 en cada una de las 4 vueltas: contar y sumar dan números distintos.', ecuacion: ['C = 4'] }] }),
    ej({ nivel: 2, titulo: 'Cambiar antes de mostrar', p: mientras(1, cond('x', '<', 20), OPS.por('x', 3), OPS.mostrar('x')), pide: 'suma', espera: 39, datos: DA,
      enun: 'El diagrama empieza con x = 1. En cada vuelta primero triplica x y después lo muestra. ¿Cuánto suman los valores mostrados?' }),
    ej({ nivel: 2, titulo: 'Sumar después de cambiar', p: conCaja({ x: 1, S: 0 }, 'x ← 1, S ← 0', cond('x', '<', 12), OPS.mas('x', 4), OPS.suma('S', 'x')), pide: 'S', espera: 27, datos: DC,
      enun: 'El diagrama pone x en 1 y S en 0. En cada vuelta primero aumenta x y después se lo suma a S. ¿Cuánto vale S al final?' }),
    ej({ nivel: 2, titulo: 'Cuántos valores salen', p: mientras(96, cond('x', '>', 10), OPS.mostrar('x'), OPS.entre('x', 2)), pide: 'cuenta', espera: 4, un: ' valores', datos: DA,
      enun: 'El diagrama empieza con x = 96, lo muestra y lo divide entre 2 en cada vuelta. ¿Cuántos valores se muestran?' }),
    ej({ nivel: 2, titulo: 'El último valor mostrado', p: mientras(3, cond('x', '<', 40), OPS.mostrar('x'), OPS.lin('x', 2, 2)), pide: 'ultimo', espera: 38, datos: DA,
      enun: 'El diagrama empieza con x = 3 y muestra x en cada vuelta. ¿Cuál es el último valor que se muestra?' }),
    ej({ nivel: 3, titulo: 'Sumar una lista que se triplica', letra: 'D', p: mientras(2, cond('x', '<', 50), OPS.mostrar('x'), OPS.por('x', 3)), pide: 'suma', espera: 26, datos: DA,
      enun: 'El diagrama empieza con x = 2, lo muestra y lo triplica mientras x < 50. ¿Cuánto suman los valores mostrados?',
      alts: (R, alt) => [[alt({}, 'cuenta'), 'cuenta los valores mostrados en vez de sumarlos'], [R.menos, 'sale una vuelta antes y deja fuera el 18'], [R.mas, 'suma también el 54, que no se muestra'], [26]] }),
    ej({ nivel: 3, titulo: 'Tres cajas en el cuerpo', letra: 'A', p: mientras(1, cond('x', '<', 30), OPS.por('x', 2), OPS.mostrar('x'), OPS.mas('x', 3)), pide: 'suma', espera: 96, datos: DA,
      enun: 'El diagrama empieza con x = 1. En cada vuelta duplica x, lo muestra y le suma 3. ¿Cuánto suman los valores mostrados?',
      alts: (R, alt) => [[96], [R.menos, 'sale una vuelta antes, aunque 29 todavía es menor que 30'], [alt({}, 'cuenta'), 'cuenta los valores mostrados en vez de sumarlos'], [R.ordenCuerpo, 'muestra x antes de duplicarlo, al revés de lo que manda el cuerpo']] }),
    ej({ nivel: 3, titulo: 'Un contador que divide', letra: 'E', p: conCaja({ x: 96, C: 0 }, 'x ← 96, C ← 0', cond('x', '>', 3), OPS.entre('x', 2), OPS.mas('C', 1)), pide: 'C', espera: 5, datos: DC,
      enun: 'El diagrama pone x en 96 y C en 0. Mientras x > 3, divide x entre 2 y sube el contador. ¿Cuánto vale C al final?',
      alts: (R, alt) => [[R.menos, 'sale una vuelta antes, aunque 6 todavía es mayor que 3'], [R.mas, 'da una vuelta de más, aunque 3 no es mayor que 3'], [alt({}, 'x'), 'responde el valor con que termina x, no el contador'], [96 / 3, 'divide 96 entre 3, el número del rombo'], [5]] }),
    ej({ nivel: 3, titulo: 'El promedio de lo mostrado', letra: 'B', p: P14A, pide: 'suma', espera: 40, resp: 10,
      datos: DA.concat(['Promedio: la suma de los valores dividida entre cuántos son.']),
      enun: 'El diagrama empieza con x = 4 y muestra x mientras x ≤ 16. ¿Cuál es el promedio de los valores mostrados?',
      sol: resuelto(P14A, correr(P14A), 'suma').slice(1, 3).concat([{ texto: 'Se mostraron 4, 8, 12 y 16: cada vuelta muestra x antes de sumarle 4, y el 20 ya no se muestra. El promedio necesita las dos cuentas: la suma de lo mostrado, que es 40, y cuántos valores son, que es 4.', ecuacion: ['40 ÷ 4 = ', F('10')] }]),
      alts: (R, alt) => [[alt({}, 'suma'), 'da la suma de lo mostrado y no la divide'], [10], [alt({}, 'cuenta'), 'da cuántos valores son: el contador'], [(4 + 8 + 12) / 3, 'deja fuera el 16, aunque «menor o igual» lo incluye']] }),
    ej({ nivel: 3, titulo: 'Un mostrar después del bucle', letra: 'C', p: P15A, pide: 'suma', espera: 66, datos: DA,
      enun: 'El diagrama empieza con x = 3. Muestra x en cada vuelta y una vez más al salir del bucle. ¿Cuánto suman todos los valores mostrados?',
      sol: [{ texto: 'Dentro del bucle, cada vuelta muestra x y después le suma 9. Se muestran 3, 12 y 21.', ecuacion: [X, ': 3 → 12 → 21 → 30'] },
        { texto: 'Con x = 30 el rombo dice no: 30 no es menor que 30. Fuera del bucle hay otra caja «mostrar x», que escribe ese 30.' },
        { texto: 'Se suman los cuatro valores mostrados, los tres del bucle y el de la salida.', ecuacion: ['3 + 12 + 21 + 30 = ', F('66')] }],
      alts: (R, alt) => [[3 + 12 + 21, 'olvida la caja «mostrar x» que hay después del bucle'], [alt({}, 'cuenta'), 'cuenta los valores mostrados en vez de sumarlos'], [66], [3 + 12 + 21 + 30 + 39, 'da una vuelta de más y suma también el 39']] }),
  ];
  contadores.ejemplos = EJEMPLOS_ACUM;
  juntar('contador-y-acumulador', EJEMPLOS_ACUM, [clave(P4, 'suma')]);

  // ====================================================================================================================
  // ---------- Idea 5: el operador trae su regla ----------
  // Objeto de la primera pantalla: la máquina de las dos tarjetas (escena «maquina»). Cambia: a y b. · Permanece: la
  // ficha a ∗ b = 2a + b. · Progresa: a ∗ b contra b ∗ a. · Se reserva: un paréntesis dentro de la cuenta (Predice). ·
  // Debe verse: el símbolo vale solo lo que dice su definición, y el orden de los datos importa.
  // Una definición: { sim, t (como se escribe), f(a, b), cu(a, b) → la cuenta con los números puestos }.
  const DEF = {
    dmas: { sim: '∗', t: 'a ∗ b = 2a + b', f: (a, b) => 2 * a + b, cu: (a, b) => `2 × ${num(a)} + ${num(b)}` },
    tmenos: { sim: '∗', t: 'a ∗ b = 3a − b', f: (a, b) => 3 * a - b, cu: (a, b) => `3 × ${num(a)} − ${num(b)}` },
    pmas: { sim: '∗', t: 'a ∗ b = ab + a', f: (a, b) => a * b + a, cu: (a, b) => `${num(a)} × ${num(b)} + ${num(a)}` },
    cuad: { sim: '∗', t: 'a ∗ b = a² − b', f: (a, b) => a * a - b, cu: (a, b) => `${num(a)}² − ${num(b)}` },
    a2b: { sim: '∗', t: 'a ∗ b = a + 2b', f: (a, b) => a + 2 * b, cu: (a, b) => `${num(a)} + 2 × ${num(b)}` },
    sp: { sim: '∗', t: 'a ∗ b = a + b + ab', f: (a, b) => a + b + a * b, cu: (a, b) => `${num(a)} + ${num(b)} + ${num(a)} × ${num(b)}` },
    gato: { sim: '#', t: 'a # b = ab − b', f: (a, b) => a * b - b, cu: (a, b) => `${num(a)} × ${num(b)} − ${num(b)}` },
  };
  // Una expresión: un número o [símbolo, izquierda, derecha]; '+' y '−' son la suma y la resta de siempre.
  const esHoja = x => typeof x === 'number';
  const textoEx = (x, raiz = true) => (esHoja(x) ? num(x) : `${raiz ? '' : '('}${textoEx(x[1], false)} ${x[0]} ${textoEx(x[2], false)}${raiz ? '' : ')'}`);
  // evaluar(x, defs, modo) → { v, pasos: [{ t, cu, v, def }] } de adentro hacia afuera. modo cambia la cuenta como lo
  // haría un error: orden (cada operador con sus datos al revés), mult (el operador leído como multiplicación), suma
  // (leído como suma), mismo (todos los operadores con la primera definición).
  function evaluar(x, defs, m = {}) {
    const pasos = [];
    const rec = y => {
      if (esHoja(y)) return y;
      const a = rec(y[1]), b = rec(y[2]);
      if (y[0] === '+' || y[0] === '−') { const v = y[0] === '+' ? a + b : a - b; pasos.push({ t: `${num(a)} ${y[0]} ${num(b)}`, cu: null, v }); return v; }
      const d = m.mismo ? defs[0] : defs.find(q => q.sim === y[0]);
      const v = m.mult ? a * b : m.suma ? a + b : m.orden ? d.f(b, a) : d.f(a, b);
      pasos.push({ t: `${num(a)} ${y[0]} ${num(b)}`, cu: d.cu(a, b), v, def: d, a, b });
      return v;
    };
    return { v: rec(x), pasos };
  }
  // Otra agrupación de tres datos: (a ∗ b) ∗ c ↔ a ∗ (b ∗ c); y el resultado del paréntesis en el otro lugar.
  const reagrupa = x => (!esHoja(x[1]) && esHoja(x[2]) ? [x[0], x[1][1], [x[1][0], x[1][2], x[2]]] : esHoja(x[1]) && !esHoja(x[2]) ? [x[0], [x[2][0], x[1], x[2][1]], x[2][2]] : null);
  const gira = x => (esHoja(x) ? null : [x[0], x[2], x[1]]);
  const valEx = (x, defs, m) => (x ? evaluar(x, defs, m).v : undefined);
  const claveEx = (x, defs) => `${defs.map(d => d.t).join(';')}|${textoEx(x)}`;
  const mq = (a, b, sale, rot, sim) => ({ a: { t: String(a), papel: 'dato' }, b: { t: String(b), papel: 'factor' }, sale: typeof sale === 'object' ? sale : { t: String(sale) }, rot, simbolo: sim || '∗' });
  // La ficha va arriba si es una; si son dos, una por línea, debajo de las máquinas.
  const figMq = (def, maquinas, o = {}) => fig(Object.assign({ escena: 'maquina', maquinas }, Array.isArray(def) && def.length > 1 ? { nota: def.map(t => `Ficha: ${t}`) } : { meta: `Ficha: ${Array.isArray(def) ? def[0] : def}` }, o));
  // La figura de una expresión: una máquina por operador (las dos primeras cuentas), con «?» en lo que falta calcular.
  function figEx(x, defs) {
    const nodos = [];
    const rec = y => { if (esHoja(y)) return; rec(y[1]); rec(y[2]); if (y[0] !== '+' && y[0] !== '−') nodos.push(y); };
    rec(x);
    const hoja = (y, lado) => ({ t: esHoja(y) ? num(y) : '?', papel: lado });
    // La flecha lleva lo que sale de la primera máquina al lugar de la segunda que lo recibe (lector en frío, 10 dic).
    const enlace = nodos.length > 1 ? (!esHoja(nodos[1][1]) ? 'a' : !esHoja(nodos[1][2]) ? 'b' : null) : null;
    return figMq(defs.map(d => d.t), nodos.slice(0, 2).map((y, k) => ({ a: hoja(y[1], 'dato'), b: hoja(y[2], 'factor'), sale: { t: '?' }, simbolo: y[0], rot: nodos.length > 1 ? (k === 0 ? 'primero' : 'después') : textoEx(y) })), enlace ? { enlace } : {});
  }
  const DAB = 'ab: el producto de a por b.';
  const DOP = 'a: el número que va primero; b: el que va segundo.';
  const DPAR = 'Los paréntesis encierran una cuenta que da un solo número.';
  const J5 = DEF.dmas;
  const SOL_J5 = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (J5.f(a, b) === 9 && J5.f(b, a) === 12) SOL_J5.push(`${a},${b}`);
  if (SOL_J5.join() !== '2,5') throw new Error(`juego de la idea 5: ${SOL_J5}`);
  const X5 = ['∗', 3, ['∗', 1, 2]];   // la predicción: 3 ∗ (1 ∗ 2) = 3 ∗ 4 = 10
  if (valEx(X5, [J5]) !== 10 || valEx(reagrupa(X5), [J5]) !== 16 || valEx(gira(X5), [J5]) !== 11 || valEx(X5, [J5], { mult: true }) !== 6) throw new Error('predicción de la idea 5');
  // Los casos: directo (un operador y dos datos), anidado (tres datos y un paréntesis) y dos (dos operadores).
  const DEFS_AHORA = [DEF.tmenos, DEF.pmas, DEF.cuad, DEF.a2b, DEF.sp];
  function casoOp(r, tipo, cual) {
    const base = cual === 'ahora' ? 0 : 1;
    for (let i = 0; i < 400; i++) {
      const d = r.elegir(DEFS_AHORA), a = r.ent(2, 5) + base, b = r.ent(1, 4) + base, c = r.ent(1, 4) + base;
      let x, defs = [d];
      if (tipo === 'directo') x = ['∗', a + 1, b];
      else if (tipo === 'anidado') x = r.ent(0, 1) ? ['∗', ['∗', a, b], c] : ['∗', a, ['∗', b, c]];
      else { defs = [r.elegir([DEF.dmas, DEF.tmenos, DEF.a2b]), DEF.gato]; x = r.ent(0, 1) ? ['#', ['∗', a, b], c + 1] : ['∗', ['#', a, b + 1], c]; }
      const ev = evaluar(x, defs);
      if (!ev.pasos.every(ps => entero(ps.v) && ps.v > 0 && ps.v < 200) || a === b || usado('operadores', claveEx(x, defs))) continue;
      return { x, defs, ev, val: ev.v, tipo };
    }
    throw new Error('casoOp');
  }
  const enunOp = c => pega(`Se define ${c.defs.map(d => d.t).join(' y ')}. ¿Cuánto vale ${textoEx(c.x)}?`);
  const conAb = defs => (defs.some(d => /ab/.test(d.t)) ? [DAB] : []);
  const datosOp = c => (c.tipo === 'directo' ? [DOP] : [DOP, DPAR]).concat(conAb(c.defs));
  function opcionesOp(c) {
    const { x, defs, ev } = c, ds = [], V = m => valEx(x, defs, m), p0 = ev.pasos[0];
    const o = V({ orden: true }), mu = V({ mult: true }), su = V({ suma: true });
    if (c.tipo === 'directo') {
      ds.push({ id: 'orden', texto: num(o), error: 'DF-10', siFuera: `Bien la definición. Pero pusiste el ${num(p0.b)} en el lugar de a y el ${num(p0.a)} en el de b: en ${textoEx(x)}, el ${num(p0.a)} va primero. Al revés sale ${num(o)}.` });
      ds.push({ id: 'mult', texto: num(mu), error: 'DF-08', siFuera: `Ese resultado sale de multiplicar ${num(p0.a)} por ${num(p0.b)}. Pero aquí el símbolo ∗ no es la multiplicación: vale lo que dice su definición, ${defs[0].t}.` });
      ds.push({ id: 'suma', texto: num(su), error: 'DF-08', siFuera: `Ese resultado sale de sumar ${num(p0.a)} y ${num(p0.b)}. Pero el símbolo ∗ no es la suma: hay que reemplazar a y b en ${defs[0].t}.` });
    } else {
      const re = valEx(reagrupa(x), defs), gi = valEx(gira(x), defs), mi = c.tipo === 'dos' ? V({ mismo: true }) : undefined;
      ds.push({ id: 'agrupa', texto: num(re), error: 'DF-12', siFuera: `Bien cada cuenta por separado. Pero no respetaste el paréntesis: primero va ${p0.t}, que es lo que está dentro. Agrupando de la otra manera sale ${num(re)}.` });
      if (mi !== undefined) ds.push({ id: 'mismo', texto: num(mi), error: 'DF-08', siFuera: `Bien el paréntesis. Pero usaste la misma definición las dos veces, y ∗ y # tienen cada uno la suya. Así sale ${num(mi)}.` });
      ds.push({ id: 'gira', texto: num(gi), error: 'DF-10', siFuera: `Bien el paréntesis: ${p0.t} = ${num(p0.v)}. Pero ese ${num(p0.v)} ocupa el lugar del paréntesis, y lo pusiste en el otro lugar. Así sale ${num(gi)}.` });
      ds.push({ id: 'mult', texto: num(mu), error: 'DF-08', siFuera: 'Ese resultado sale de multiplicar los tres números. Pero aquí los símbolos no son la multiplicación: cada uno vale lo que dice su definición.' });
      ds.push({ id: 'paren', texto: num(p0.v), error: 'DF-02', siFuera: `Bien el paréntesis: ${p0.t} = ${num(p0.v)}. Pero falta la segunda cuenta, la de afuera, que usa ese ${num(p0.v)} como dato.` });
    }
    return opcionesTexto(num(c.val), ds.filter(d => d.texto !== 'undefined' && !/−/.test(d.texto)));
  }
  // El resuelto de una expresión: una línea por operador, de adentro hacia afuera.
  const pasoEx = (ps, fin) => [`${ps.t} = `].concat(ps.cu ? [`${ps.cu} = `] : []).concat([fin ? F(num(ps.v)) : num(ps.v)]);
  function resueltoEx(x, defs) {
    const { pasos } = evaluar(x, defs), n = pasos.length;
    return pasos.map((ps, k) => ({
      texto: !ps.def ? `Con los dos resultados se hace la ${ps.t.includes('+') ? 'suma' : 'resta'} de siempre.`
        : n === 1 ? `En ${ps.t}, el ${num(ps.a)} va primero: ocupa el lugar de a. El ${num(ps.b)} va segundo: ocupa el lugar de b. Se reemplazan en la definición.`
          : k === 0 ? `Primero lo que está dentro del paréntesis: en ${ps.t}, a vale ${num(ps.a)} y b vale ${num(ps.b)}.`
            : k === 1 && pasos.some(q => !q.def) ? `Después, el otro paréntesis: en ${ps.t}, a vale ${num(ps.a)} y b vale ${num(ps.b)}.`
            : `Ese resultado ocupa el lugar de su paréntesis. Ahora la cuenta es ${ps.t}: a vale ${num(ps.a)} y b vale ${num(ps.b)}${ps.def !== pasos[0].def && pasos[0].def ? `, con la definición de ${ps.def.sim}` : ''}.`,
      ecuacion: pasoEx(ps, k === n - 1),
    }));
  }
  function ejOp(o) {
    const defs = o.defs, ev = evaluar(o.x, defs), R = { orden: valEx(o.x, defs, { orden: true }), mult: valEx(o.x, defs, { mult: true }), suma: valEx(o.x, defs, { suma: true }), mismo: valEx(o.x, defs, { mismo: true }), agrupa: valEx(reagrupa(o.x), defs), gira: valEx(gira(o.x), defs), paren: ev.pasos[0].v };
    let sol = o.sol || resueltoEx(o.x, defs);
    if (o.alts && !o.sol && sol.length > 2) sol = [{ texto: `De adentro hacia afuera, sin cambiar de lugar ningún dato: ${ev.pasos.slice(0, -1).map(ps => `${ps.t} = ${num(ps.v)}`).join(' y ')}.`, ecuacion: pasoEx(ev.pasos[ev.pasos.length - 1], true) }];
    return armarEjemplo(Object.assign({ datos: (ev.pasos.length > 1 ? [DOP, DPAR] : [DOP]).concat(conAb(defs)) }, o, { alts: o.alts ? o.alts(R) : null }), ev.v, o.figura === null ? null : o.figura || figEx(o.x, defs), sol, claveEx(o.x, defs));
  }
  const operadores = {
    id: 'operadores',
    titulo: 'El operador trae su regla',
    pregunta: '¿Cómo se calcula una operación que el problema acaba de inventar?',
    temas: ['Operadores definidos por una regla'],
    pieza: PZ,
    aprendizaje: 'Un operador se calcula reemplazando cada letra de su definición por el dato de ese lugar; primero el paréntesis y sin cambiar el orden.',
    actividad: 'Meter dos tarjetas en una máquina con su ficha y probar los dos órdenes.',
    // Lee: la máquina, el símbolo ∗ y las letras a y b. No dice qué pasa con un paréntesis ni con el orden (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una máquina con su ficha', texto: 'A esta máquina entran dos tarjetas con números y sale una tercera. No adivina nada: hace siempre la cuenta que dice la ficha pegada en su frente.',
          pieza: PZ, dibujo: figMq(J5.t, [mq(1, 3, '?', '1 ∗ 3')]) },
        { titulo: 'Un símbolo nuevo', texto: ['Para no escribir la cuenta cada vez, se inventa un símbolo. Aquí se usa ∗, y se lee «', A, ' operado con ', B, '»: ', A, ' es el número que entra primero y ', B, ', el que entra segundo. Un símbolo así se llama operador.'], ecuacion: [A, ' ∗ ', B, ' = 2', A, ' + ', B] },
        { titulo: 'La definición', texto: 'La igualdad de la ficha es la definición del operador: dice qué cuenta hay que hacer con los dos datos. El símbolo ∗ no es ninguna operación conocida, y su definición puede cambiar de un problema a otro.' },
        { titulo: 'Qué mirar al jugar', texto: 'Hay dos máquinas iguales. A la de la izquierda entran los datos en un orden y a la de la derecha, en el otro. Cambia los números y compara lo que entrega cada una.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Las dos máquinas tienen la misma ficha. A la segunda entran las mismas tarjetas, pero en el otro orden. Cambia los números.',
      mision: {
        texto: 'Busca dos números para que a ∗ b dé 9 y b ∗ a dé 12.',
        logrado: v => `${v.a},${v.b}` === SOL_J5[0],
        bien: ['Listo: 2 ∗ 5 = 9 y 5 ∗ 2 = 12. Otro orden, otro resultado.'],
      },
      voz: 'Mira qué número entra primero en cada máquina.',
      leyenda: [
        { s: A, t: 'el primer número que eliges (naranja)' },
        { s: B, t: 'el segundo número que eliges (turquesa)' },
        { s: '∗', t: 'el operador: la cuenta de la ficha' },
      ],
      controles: [
        { id: 'a', etiqueta: 'a', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => figMq(J5.t, [mq(v.a, v.b, J5.f(v.a, v.b), 'a ∗ b'), { a: { t: String(v.b), papel: 'factor' }, b: { t: String(v.a), papel: 'dato' }, sale: { t: String(J5.f(v.b, v.a)) }, rot: 'b ∗ a' }]),
      lectura: v => (v.a === v.b ? [`${v.a} ∗ ${v.b} = ${J5.f(v.a, v.b)}: con dos datos iguales no hay otro orden`] : [`${v.a} ∗ ${v.b} = ${J5.f(v.a, v.b)} y ${v.b} ∗ ${v.a} = ${J5.f(v.b, v.a)}: el orden cambia el resultado`]),
      minimo: 3,
    },
    predice: {
      pregunta: 'Con la misma ficha, a ∗ b = 2a + b, ¿cuánto vale 3 ∗ (1 ∗ 2)?',
      datos: [DOP],
      voz: 'Decide qué cuenta va primero.',
      opciones: [
        { id: 'agrupa', texto: '16', error: 'DF-12', siFuera: 'Bien cada cuenta con la ficha. Pero fuiste de izquierda a derecha, 3 ∗ 1 y después con el 2, y el paréntesis encierra a 1 ∗ 2: esa cuenta va primero.' },
        { id: 'c', texto: '10', correcta: true },
        { id: 'gira', texto: '11', error: 'DF-10', siFuera: 'Bien el paréntesis: 1 ∗ 2 da 4. Pero después metiste el 4 primero y el 3 segundo, y en 3 ∗ (1 ∗ 2) el 3 va primero.' },
        { id: 'mult', texto: '6', error: 'DF-08', siFuera: 'Ese resultado sale de multiplicar 3 por 1 por 2. Pero el símbolo ∗ no es la multiplicación: vale lo que dice la ficha de la máquina.' },
      ],
      dibujo: figMq(J5.t, [{ a: { t: '1', papel: 'dato' }, b: { t: '2', papel: 'factor' }, sale: { t: '?' }, rot: '1 ∗ 2' }, { a: { t: '3', papel: 'dato' }, b: { t: '?', papel: 'factor' }, sale: { t: '?' }, rot: '3 ∗ (1 ∗ 2)' }], { enlace: 'b' }),
      revelar: figMq(J5.t, [{ a: { t: '1', papel: 'dato' }, b: { t: '2', papel: 'factor' }, sale: { t: '4' }, rot: '1 ∗ 2' }, { a: { t: '3', papel: 'dato' }, b: { t: '4', papel: 'factor' }, sale: { t: '10', papel: 'seguro' }, rot: '3 ∗ (1 ∗ 2)' }], { enlace: 'b' }),
      coincide: 'Coincide: el paréntesis da 4, y con el 3 primero y el 4 segundo sale 10.',
      noCoincide: 'Revisemos qué cuenta va primero y en qué lugar entra su resultado.',
    },
    mira: {
      haz: ['Lleva el 4 a la otra máquina', 'Prueba al revés'],
      pieza: PZ,
      datos: { escena: 'maquina', meta: `Ficha: ${J5.t}`, maquinas: [{ a: { t: '1', papel: 'dato' }, b: { t: '2', papel: 'factor' }, sale: { t: '4', desde: 0 }, rot: '1 ∗ 2' },
        { a: { t: '3', papel: 'dato' }, b: { t: '4', papel: 'factor', desde: 1 }, sale: { t: '10', papel: 'seguro', desde: 1 }, rot: '3 ∗ (1 ∗ 2)' }], enlace: 'b' },
      voz: 'Primero la máquina del paréntesis.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El paréntesis encierra una cuenta completa, y va primero. En 1 ∗ 2, el 1 entra primero y el 2, segundo.', ecuacion: ['1 ∗ 2 = 2 × 1 + 2 = 4'] },
        { estado: { corte: 1 }, texto: 'Ese 4 ocupa el lugar del paréntesis. Ahora la cuenta es 3 ∗ 4: el 3 sigue entrando primero.', ecuacion: ['3 ∗ 4 = 2 × 3 + 4 = ', F('10')] },
        { estado: { corte: 1 }, texto: 'Si el 4 entrara primero y el 3 segundo, la máquina entregaría otro número: en este operador no se pueden cambiar de lugar los datos.', ecuacion: ['4 ∗ 3 = 2 × 4 + 3 = 11'] },
      ],
    },
    regla: {
      texto: ['Un operador es un símbolo con una definición propia, que da el problema. Para calcular ', A, ' ∗ ', B, ' se reemplaza ', A, ' por el primer dato y ', B, ' por el segundo, sin cambiarlos de lugar. Si hay paréntesis, primero se calcula lo de adentro y su resultado ocupa ese lugar. No se le suponen propiedades de la suma ni de la multiplicación.'],
      ecuacion: [A, ' ∗ ', B, ' = 2', A, ' + ', B],
      dibujo: figMq(J5.t, [{ a: { t: '1', papel: 'dato' }, b: { t: '2', papel: 'factor' }, sale: { t: '4' }, rot: '1 ∗ 2' }, { a: { t: '3', papel: 'dato' }, b: { t: '4', papel: 'factor' }, sale: { t: '10', papel: 'seguro' }, rot: '3 ∗ (1 ∗ 2)' }], { enlace: 'b' }),
      condicion: 'los datos son números que la definición permite; si la definición divide, el divisor no puede ser 0, y el símbolo no vale fuera de su problema.',
      voz: 'La definición manda; el parecido, no.',
    },
    // En el mundo (docs/teoria.md, 4k). Cuenta propia: el promedio de dos números como operador. (12 ∗ 16) ∗ 20 = 17,
    // 12 ∗ (16 ∗ 20) = 15 y el promedio de los tres es 16. La pregunta: (4 ∗ 8) ∗ 12 = 6 ∗ 12 = 9.
    mundo: {
      hecho: 'Promediar de dos en dos cambia la nota final',
      parrafos: [
        'El promedio de dos notas es un operador: a ∗ b es la suma de las dos notas dividida entre 2. Parece inofensivo, pero con tres notas no da lo mismo agrupar de una manera que de otra.',
        'Con las notas 12, 16 y 20, promediar las dos primeras y después ese resultado con la tercera da 17. Promediar primero las dos últimas da 15, y el promedio de las tres notas juntas es 16. Por eso un reglamento de notas dice exactamente cómo se calcula el promedio final.',
      ],
      pregunta: {
        texto: 'Con a ∗ b = (a + b) ÷ 2, ¿cuánto vale (4 ∗ 8) ∗ 12?',
        opciones: [
          { id: 'c', texto: '9', correcta: true },
          { id: 'tres', texto: '8', error: 'DF-12', siFuera: 'Ese es el promedio de los tres números juntos. Pero la cuenta pide otra cosa: primero el paréntesis, 4 ∗ 8, y después su resultado con el 12.' },
          { id: 'agrupa', texto: '7', error: 'DF-12', siFuera: 'Bien cada promedio. Pero empezaste por 8 ∗ 12, y el paréntesis encierra a 4 ∗ 8: esa cuenta va primero.' },
        ],
        porque: 'El paréntesis manda: 4 ∗ 8 es 6, y 6 ∗ 12 es 9. El promedio de los tres números juntos sería 8, y agrupando al revés saldría 7: tres cuentas distintas con los mismos datos.',
      },
      fuente: 'Cuenta propia con la definición del promedio de dos números.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoOp(azar(s + 900), ['directo', 'anidado', 'dos'][s % 3], 'resuelve'), sol = resueltoEx(c.x, c.defs);
        return {
          enunciado: enunOp(c), datos: datosOp(c), dibujo: figEx(c.x, c.defs),
          pasos: [
            { tipo: 'pide', texto: `Piden el valor de ${textoEx(c.x)}: un solo número.` },
            { tipo: 'datos', texto: `${c.defs.length > 1 ? 'Las dos definiciones' : 'La definición'}: ${c.defs.map(d => d.t).join(' y ')}. En cada una, a es el dato que va primero y b, el que va segundo.` },
            { tipo: 'regla', texto: 'Se reemplaza cada letra por el dato de su lugar, sin cambiar el orden. Si hay paréntesis, primero lo de adentro, y su resultado ocupa ese lugar.' },
          ].concat(sol.map(x => ({ tipo: 'cuentas', texto: x.texto, ecuacion: x.ecuacion }))),
          respuesta: [F(num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 un operador y dos datos · 1 tres datos y un paréntesis · 2 dos operadores
    // distintos. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cada dato en su lugar; si hay paréntesis, va primero.',
      generar(s) {
        const r = azar(s), tipo = ['directo', 'anidado', 'dos'][s % 3];
        const { c, ops } = conOpciones(() => casoOp(r, tipo, 'ahora'), opcionesOp);
        const ps = c.ev.pasos;
        return { pregunta: enunOp(c), datos: datosOp(c), dibujo: figEx(c.x, c.defs), opciones: ops,
          solucion: ps.length === 1 ? { texto: `El ${num(ps[0].a)} ocupa el lugar de a y el ${num(ps[0].b)}, el de b.`, ecuacion: pasoEx(ps[0], true) }
            : { texto: `Primero el paréntesis: ${ps[0].t} = ${ps[0].cu} = ${num(ps[0].v)}. Ese resultado ocupa su lugar en la cuenta de afuera.`, ecuacion: pasoEx(ps[1], true) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «El operador trae su regla» ----------
  // 1 → 12 · 2 → 7 · 3 → 5 · 4 → 15 · 5 → 14 · 6 → 11 · 7 → 5 · 8 → 6 · 9 → 24 · 10 → 21 · 11 → 24 (E) · 12 → 28 (C) ·
  // 13 → n = 5 (A) · 14 → 9 (D) · 15 → 23 (B). Aparte, en el scratchpad (cuentas.py).
  const op = (a, b, s) => [s || '∗', a, b];
  const EJEMPLOS_OP = [
    ejOp({ nivel: 1, titulo: 'Reemplazar las letras', defs: [DEF.dmas], x: op(5, 2), espera: 12, enun: 'Se define a ∗ b = 2a + b. ¿Cuánto vale 5 ∗ 2?' }),
    ejOp({ nivel: 1, titulo: 'Tres veces el primero', defs: [DEF.tmenos], x: op(4, 5), espera: 7, enun: 'Se define a ∗ b = 3a − b. ¿Cuánto vale 4 ∗ 5?' }),
    ejOp({ nivel: 1, titulo: 'Un cuadrado en la definición', defs: [DEF.cuad], x: op(3, 4), espera: 5, enun: 'Se define a ∗ b = a² − b. ¿Cuánto vale 3 ∗ 4?' }),
    ejOp({ nivel: 1, titulo: 'Producto y suma', defs: [DEF.pmas], x: op(3, 4), espera: 15, enun: 'Se define a ∗ b = ab + a. ¿Cuánto vale 3 ∗ 4?' }),
    ejOp({ nivel: 1, titulo: 'El segundo dato vale doble', defs: [DEF.a2b], x: op(8, 3), espera: 14, enun: 'Se define a ∗ b = a + 2b. ¿Cuánto vale 8 ∗ 3?' }),
    ejOp({ nivel: 2, titulo: 'Primero el paréntesis', defs: [DEF.tmenos], x: op(op(2, 1), 4), espera: 11, enun: 'Se define a ∗ b = 3a − b. ¿Cuánto vale (2 ∗ 1) ∗ 4?' }),
    ejOp({ nivel: 2, titulo: 'El paréntesis a la derecha', defs: [DEF.tmenos], x: op(4, op(3, 2)), espera: 5, enun: 'Se define a ∗ b = 3a − b. ¿Cuánto vale 4 ∗ (3 ∗ 2)?' }),
    ejOp({ nivel: 2, titulo: 'Los dos órdenes, restados', defs: [DEF.cuad], x: ['−', op(3, 2), op(2, 3)], espera: 6, enun: 'Se define a ∗ b = a² − b. ¿Cuánto vale (3 ∗ 2) − (2 ∗ 3)?' }),
    ejOp({ nivel: 2, titulo: 'Dos veces el mismo operador', defs: [DEF.pmas], x: op(op(2, 3), 2), espera: 24, enun: 'Se define a ∗ b = ab + a. ¿Cuánto vale (2 ∗ 3) ∗ 2?' }),
    ejOp({ nivel: 2, titulo: 'Sumar dos resultados', defs: [DEF.a2b], x: ['+', op(2, 5), op(5, 2)], espera: 21, enun: 'Se define a ∗ b = a + 2b. ¿Cuánto vale (2 ∗ 5) + (5 ∗ 2)?' }),
    ejOp({ nivel: 3, titulo: 'Paréntesis dentro de paréntesis', letra: 'E', defs: [DEF.dmas], x: op(op(op(1, 2), 3), 2), espera: 24, enun: 'Se define a ∗ b = 2a + b. ¿Cuánto vale ((1 ∗ 2) ∗ 3) ∗ 2?',
      alts: R => [[R.mult, 'multiplica los cuatro números, como si ∗ fuera «por»'], [valEx(op(1, op(2, op(3, 2))), [DEF.dmas]), 'empieza por la derecha, 3 ∗ 2, sin mirar los paréntesis'], [R.orden, 'cambia de lugar los dos datos en cada cuenta: 2 ∗ 1, después 3 ∗ 5 y después 2 ∗ 11'], [R.suma, 'suma los cuatro números'], [24]] }),
    ejOp({ nivel: 3, titulo: 'Dos operadores', letra: 'C', defs: [DEF.dmas, DEF.gato], x: op(op(3, 2), 4, '#'), espera: 28, enun: 'Se define a ∗ b = 2a + b y a # b = ab − b. ¿Cuánto vale (3 ∗ 2) # 4?',
      alts: R => [[R.mismo, 'usa la definición de ∗ también para el #'], [DEF.gato.f(4, 8), 'calcula 4 # 8: pone el resultado del paréntesis en el lugar de b'], [28], [8 * 4, 'en el # multiplica y olvida restar b']] }),
    armarEjemplo({ nivel: 3, titulo: 'Hallar el dato que falta', letra: 'A', datos: [DOP, 'n: un número que no se conoce.'], enun: 'Se define a ∗ b = 3a − b. Si n ∗ 4 = 11, ¿cuánto vale n?', un: '',
      alts: [[5], [DEF.tmenos.f(11, 4), 'calcula 11 ∗ 4, como si el 11 fuera un dato y no el resultado'], [1, 'pone n en el lugar de b: 3 × 4 − 1 da 11, pero n va primero'], [15, 'se queda en 3n = 15 y no divide entre 3']] },
    5, figMq(DEF.tmenos.t, [{ a: { t: 'n', papel: 'dato' }, b: { t: '4', papel: 'factor' }, sale: { t: '11' }, rot: 'n ∗ 4 = 11' }]), [
      { texto: 'En n ∗ 4, el número desconocido va primero: ocupa el lugar de a, y el 4 ocupa el de b. Se reemplazan en la definición y se iguala al resultado.', ecuacion: ['3n − 4 = 11'] },
      { texto: 'Se despeja n: el triple de n vale 15. Comprobación: 5 ∗ 4 es el triple de 5, menos 4.', ecuacion: ['3n = 15;  n = ', F('5')] }], 'incognita|tmenos|4|11'),
    ejOp({ nivel: 3, titulo: 'Un cuadrado y un paréntesis', letra: 'D', defs: [DEF.cuad], x: op(4, op(3, 2)), espera: 9, enun: 'Se define a ∗ b = a² − b. ¿Cuánto vale 4 ∗ (3 ∗ 2)?',
      alts: R => [[R.agrupa, 'va de izquierda a derecha: calcula 4 ∗ 3 y después con el 2'], [R.gira, 'calcula 7 ∗ 4: pone el resultado del paréntesis en el lugar de a'], [R.mult, 'multiplica los tres números'], [9]] }),
    ejOp({ nivel: 3, titulo: 'Sumas y un producto', letra: 'B', defs: [DEF.sp], x: op(op(2, 3), 1), espera: 23, enun: 'Se define a ∗ b = a + b + ab. ¿Cuánto vale (2 ∗ 3) ∗ 1?',
      alts: R => [[R.mult, 'multiplica los tres números'], [23], [11 + 1, 'en la segunda cuenta suma 11 y 1 y olvida el producto'], [R.paren, 'se queda en el resultado del paréntesis']] }),
  ];
  if (DEF.tmenos.f(5, 4) !== 11) throw new Error('ejemplo 13 de la idea 5');
  operadores.ejemplos = EJEMPLOS_OP;
  juntar('operadores', EJEMPLOS_OP, [claveEx(X5, [J5]), claveEx(op(2, 5), [J5]), claveEx(op(5, 2), [J5])]);

  // ====================================================================================================================
  // ---------- Idea 6: la tabla, el neutro y el inverso ----------
  // Objeto de la primera pantalla: la perilla de un ventilador de cuatro posiciones (escena «tabla» con perilla). Cambia:
  // de dónde parte y cuántos clics gira. · Permanece: la tabla de la perilla. · Progresa: la casilla que se enciende. · Se
  // reserva: una tabla que no sale de ninguna perilla y su elemento neutro (Predice). · Debe verse: el primer dato elige
  // la fila y el segundo, la columna.
  // Una tabla: { el: [elementos], c: [[casillas]] }. tab(T, a, b) lee la casilla de la fila a y la columna b.
  const ciclo = (el, e) => { const n = el.length, i0 = el.indexOf(e); return { el, c: el.map((_, i) => el.map((__, j) => el[(((i - i0) + (j - i0)) % n + n + i0) % n])) }; };
  const TP = { el: [0, 1, 2, 3], c: [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (i + j) % 4)) };   // la perilla
  const T6 = ciclo([1, 2, 3, 4], 3);    // la predicción: neutro 3
  const TB = ciclo([1, 2, 3, 4], 2);    // neutro 2
  const TD = ciclo([1, 2, 3, 4, 5], 4); // neutro 4
  const TC = { el: [1, 2, 3, 4], c: [[3, 1, 4, 2], [4, 2, 1, 3], [1, 3, 2, 4], [2, 4, 3, 1]] };   // sin neutro; el orden importa
  const TE = { el: [1, 2, 3], c: [[2, 3, 1], [1, 2, 3], [3, 1, 2]] };   // el 2 deja igual solo si va primero
  const tab = (T, a, b) => T.c[T.el.indexOf(a)][T.el.indexOf(b)];
  const neutro = T => T.el.find(e => T.el.every(a => tab(T, e, a) === a && tab(T, a, e) === a));
  const inverso = (T, a) => { const e = neutro(T); return e === undefined ? undefined : T.el.find(b => tab(T, a, b) === e && tab(T, b, a) === e); };
  if (neutro(T6) !== 3 || neutro(TB) !== 2 || neutro(TD) !== 4 || neutro(TC) !== undefined || neutro(TE) !== undefined || neutro(TP) !== 0) throw new Error('tablas de la idea 6');
  if (T6.c.map(f => f.join('')).join(' ') !== '3412 4123 1234 2341') throw new Error(`tabla de la predicción: ${T6.c}`);
  const figT = (T, o = {}) => fig(Object.assign({ escena: 'tabla', elems: T.el.map(String), celdas: T.c.map(f => f.map(String)) }, o));
  // Una expresión con la tabla: número, ['∗', izq, der] o ['inv', x] (el inverso de x). evalT(x, T, modo): modo.gira lee
  // columna y fila al revés; modo.sinInv no invierte.
  function evalT(x, T, m = {}) {
    const pasos = [];
    const rec = y => {
      if (esHoja(y)) return y;
      if (y[0] === 'inv') { const a = rec(y[1]), v = m.sinInv ? a : inverso(T, a); pasos.push({ inv: true, a, v }); return v; }
      const a = rec(y[1]), b = rec(y[2]), v = m.gira ? tab(T, b, a) : tab(T, a, b);
      pasos.push({ a, b, v }); return v;
    };
    return { v: rec(x), pasos };
  }
  const textoT = (x, raiz = true) => (esHoja(x) ? num(x) : x[0] === 'inv' ? `(inverso de ${textoT(x[1], false)})` : `${raiz ? '' : '('}${textoT(x[1], false)} ∗ ${textoT(x[2], false)}${raiz ? '' : ')'}`);
  const DT = 'En a ∗ b, el primer dato (a) elige la fila y el segundo (b), la columna.';
  const DN = 'Elemento neutro, e: el que deja igual a cualquier otro, vaya primero o segundo.';
  const DI = 'Inverso de a: el elemento que, operado con a en los dos órdenes, da el neutro.';
  function resueltoT(x, T) {
    const { pasos } = evalT(x, T), e = neutro(T), invs = pasos.filter(ps => ps.inv), cas = pasos.filter(ps => !ps.inv), out = [];
    if (invs.length) {
      out.push({ texto: `Primero el neutro: la fila y la columna del ${num(e)} repiten los encabezados, así que e es ${num(e)}.` });
      out.push({ texto: `${invs.length > 1 ? `Los inversos: el de ${invs.map(ps => `${num(ps.a)} es ${num(ps.v)}`).join(' y el de ')}` : `El inverso de ${num(invs[0].a)} es ${num(invs[0].v)}`}, porque operados en los dos órdenes dan el neutro, ${num(e)}.`,
        ecuacion: invs.flatMap((ps, k) => (k ? [';  '] : []).concat([`${num(ps.a)} ∗ `, cas.length ? num(ps.v) : F(num(ps.v)), ` = ${num(e)}`])) });
    }
    cas.forEach((ps, k) => out.push({ texto: `${k === 0 ? (invs.length ? 'Con eso se' : 'Se') : 'Con ese resultado se'} busca la fila del ${num(ps.a)} y la columna del ${num(ps.b)}: el resultado está en la casilla donde se cruzan.`, ecuacion: [`${num(ps.a)} ∗ ${num(ps.b)} = `, k === cas.length - 1 ? F(num(ps.v)) : num(ps.v)] }));
    return out;
  }
  function ejT(o) {
    const T = o.T, ev = evalT(o.x, T), R = { gira: evalT(o.x, T, { gira: true }).v, sinInv: evalT(o.x, T, { sinInv: true }).v, primera: ev.pasos[0].v };
    let sol = o.sol || resueltoT(o.x, T);
    return armarEjemplo(Object.assign({ datos: /inv/.test(JSON.stringify(o.x)) ? [DT, DN, DI] : [DT] }, o, { alts: o.alts ? o.alts(R) : null }), ev.v, figT(T), sol, `${T.c}|${textoT(o.x)}`);
  }
  // Los casos: casillas (tres datos y un paréntesis en una tabla donde el orden importa), inverso (hallar el inverso de
  // un elemento) y expresion (una casilla con un inverso dentro).
  const TABLAS_ORDEN = [TC, { el: [1, 2, 3, 4], c: [[2, 4, 1, 3], [3, 1, 4, 2], [4, 2, 3, 1], [1, 3, 2, 4]] }, { el: [1, 2, 3, 4], c: [[4, 3, 2, 1], [2, 1, 4, 3], [1, 2, 3, 4], [3, 4, 1, 2]] }];
  function casoTabla(r, tipo, cual) {
    const ahora = cual === 'ahora';
    for (let i = 0; i < 400; i++) {
      let T, x;
      if (tipo === 'casillas') {
        T = ahora ? r.elegir(TABLAS_ORDEN.slice(0, 2)) : TABLAS_ORDEN[2];
        const [a, b, c] = [r.elegir(T.el), r.elegir(T.el), r.elegir(T.el)];
        if (a === b || b === c) continue;
        x = r.ent(0, 1) ? ['∗', ['∗', a, b], c] : ['∗', a, ['∗', b, c]];
      } else {
        // «Ahora tú» toma el neutro de la primera mitad de los elementos y «Así se resuelve», de la segunda.
        const n = r.elegir([4, 5]), el = Array.from({ length: n }, (_, k) => k + 1), mitad = Math.floor(n / 2);
        T = ciclo(el, r.elegir(ahora ? el.slice(0, mitad) : el.slice(mitad)));
        const a = r.elegir(el.filter(q => q !== neutro(T) && inverso(T, q) !== q));
        x = tipo === 'inverso' ? ['inv', a] : ['∗', ['inv', a], r.elegir(el.filter(q => q !== a && q !== neutro(T)))];
      }
      if (usado('tabla-de-operacion', `${T.c}|${textoT(x)}`)) continue;
      const ev = evalT(x, T);
      return { T, x, ev, val: ev.v, tipo };
    }
    throw new Error('casoTabla');
  }
  const enunT = c => pega(c.tipo === 'inverso' ? `La tabla define la operación ∗. ¿Cuál es el inverso de ${num(c.x[1])}?` : `La tabla define la operación ∗. ¿Cuánto vale ${textoT(c.x)}?`);
  const datosT = c => (c.tipo === 'casillas' ? [DT, DPAR] : [DT, DN, DI]);
  function opcionesT(c) {
    const { T, x, ev } = c, e = neutro(T), ds = [];
    if (c.tipo === 'casillas') {
      const gi = evalT(x, T, { gira: true }).v, re = evalT(reagrupa(x), T).v, p0 = ev.pasos[0];
      ds.push({ id: 'gira', texto: num(gi), error: 'DF-10', siFuera: `Bien el paréntesis primero. Pero leíste la tabla al revés: en ${num(p0.a)} ∗ ${num(p0.b)}, el ${num(p0.a)} elige la fila y el ${num(p0.b)}, la columna. Cruzando columna con fila sale ${num(gi)}.` });
      ds.push({ id: 'agrupa', texto: num(re), error: 'DF-12', siFuera: `Bien la lectura de fila y columna. Pero no respetaste el paréntesis: primero va ${num(p0.a)} ∗ ${num(p0.b)}. Agrupando de la otra manera sale ${num(re)}.` });
      ds.push({ id: 'paren', texto: num(p0.v), error: 'DF-02', siFuera: `Bien el paréntesis: ${num(p0.a)} ∗ ${num(p0.b)} = ${num(p0.v)}. Pero falta la segunda casilla, la de afuera, que usa ese ${num(p0.v)} como dato.` });
      for (const q of T.el) ds.push({ id: `otro-${q}`, texto: num(q), error: 'DF-10', siFuera: `Ese no es el valor de la casilla. Primero ${num(p0.a)} ∗ ${num(p0.b)} = ${num(p0.v)}, en la fila del ${num(p0.a)} y la columna del ${num(p0.b)}; después se lee la segunda casilla con ese resultado.` });
    } else if (c.tipo === 'inverso') {
      const a = x[1];
      ds.push({ id: 'neutro', texto: num(e), error: 'DF-11', siFuera: `El ${num(e)} es el neutro de la tabla: deja al ${num(a)} igual, ${num(a)} ∗ ${num(e)} = ${num(a)}. El inverso es otro: el que con ${num(a)} da ${num(e)}.` });
      ds.push({ id: 'mismo', texto: num(a), error: 'DF-11', siFuera: `Bien que buscas en la fila del ${num(a)}. Pero ${num(a)} ∗ ${num(a)} = ${num(tab(T, a, a))}, que no es el neutro, ${num(e)}.` });
      for (const q of T.el) ds.push({ id: `otro-${q}`, texto: num(q), error: 'DF-11', siFuera: `Bien que buscas en la fila del ${num(a)}. Pero ${num(a)} ∗ ${num(q)} = ${num(tab(T, a, q))}, que no es el neutro, ${num(e)}.` });
    } else {
      const a = x[1][1], b = x[2], ia = inverso(T, a), sin = tab(T, a, b), invRes = inverso(T, tab(T, a, b));
      ds.push({ id: 'sin-inv', texto: num(sin), error: 'DF-02', siFuera: `Bien la lectura de la tabla. Pero operaste ${num(a)} ∗ ${num(b)} sin cambiar antes el ${num(a)} por su inverso, que es ${num(ia)}. Así sale ${num(sin)}.` });
      ds.push({ id: 'solo-inv', texto: num(ia), error: 'DF-02', siFuera: `Bien el inverso de ${num(a)}: es ${num(ia)}. Pero falta operarlo con el ${num(b)}: fila del ${num(ia)}, columna del ${num(b)}.` });
      ds.push({ id: 'inv-res', texto: num(invRes), error: 'DF-11', siFuera: `Bien que usas un inverso. Pero invertiste el resultado de ${num(a)} ∗ ${num(b)} y no el ${num(a)}: el paréntesis dice «inverso de ${num(a)}».` });
      ds.push({ id: 'neutro', texto: num(e), error: 'DF-11', siFuera: `El ${num(e)} es el neutro de la tabla. Saldría si el inverso de ${num(a)} se operara con el propio ${num(a)}, pero aquí se opera con el ${num(b)}.` });
    }
    return opcionesTexto(num(c.val), ds);
  }
  const tablaOp = {
    id: 'tabla-de-operacion',
    titulo: 'Tabla, neutro e inverso',
    pregunta: '¿Cómo se lee una tabla de operación y qué son su neutro y sus inversos?',
    temas: ['Operaciones por tabla: neutro e inverso'],
    pieza: PZ,
    aprendizaje: 'El primer dato elige la fila y el segundo la columna; el neutro deja igual a todos y el inverso lleva al neutro.',
    actividad: 'Girar la perilla de un ventilador y leer en una tabla a qué posición llega.',
    // Lee: la perilla, la operación «partir de a y girar b clics» y cómo se lee la tabla. No habla de dejar igual.
    lee: {
      tarjetas: [
        { titulo: 'La perilla del ventilador', texto: 'La perilla de este ventilador tiene cuatro posiciones: 0 es apagado, y 1, 2 y 3 son las velocidades. Gira en un solo sentido, de clic en clic, y después del 3 vuelve al 0.',
          pieza: PZ, dibujo: figT(TP, { perilla: { pos: 1, rot: 'está en 1' } }) },
        { titulo: 'Una operación con la perilla', texto: ['Llamaremos ', A, ' ∗ ', B, ' a la posición donde queda la perilla si parte de ', A, ' y gira ', B, ' clics. Como solo hay cuatro posiciones, todos los resultados caben en una tabla.'] },
        { titulo: 'Cómo se lee la tabla', texto: ['El primer dato, ', A, ', se busca en la columna de la izquierda: elige la fila. El segundo dato, ', B, ', se busca arriba: elige la columna. El resultado está en la casilla donde se cruzan.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige de qué posición parte la perilla y cuántos clics gira. Mira la fila, la columna y la casilla que se encienden en la tabla.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La perilla parte de una posición y gira unos clics. La tabla dice dónde queda. Cambia la partida y los clics.',
      mision: {
        texto: 'Parte de la posición 3 y deja el ventilador apagado, girando al menos un clic.',
        logrado: v => v.a === 3 && v.b === 1,
        bien: ['Listo: 3 ∗ 1 = 0. Desde la 3, un clic más apaga el ventilador.'],
      },
      voz: 'Fila del primer dato, columna del segundo.',
      leyenda: [
        { s: A, t: 'de dónde parte la perilla: la fila' },
        { s: B, t: 'cuántos clics gira: la columna' },
        { s: '∗', t: 'partir de a y girar b clics' },
      ],
      controles: [
        { id: 'a', etiqueta: 'a: parte de', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b: clics', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => figT(TP, { perilla: { desde: v.a, pos: tab(TP, v.a, v.b), rot: `queda en ${tab(TP, v.a, v.b)}` }, marcas: [{ fila: v.a }, { col: v.b }, { celda: [v.a, v.b] }] }),
      lectura: v => [`${v.a} ∗ ${v.b} = ${tab(TP, v.a, v.b)}: desde ${v.a}, ${v.b === 1 ? '1 clic lleva' : `${v.b} clics llevan`} a ${tab(TP, v.a, v.b)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Esta otra tabla no sale de ninguna perilla. ¿Qué número deja igual a cualquier otro, vaya primero o segundo en la operación?',
      datos: [DT],
      voz: 'Prueba cada número con todos los demás.',
      opciones: [
        { id: 'uno', texto: '1', error: 'DF-11', siFuera: 'Es cierto que al multiplicar, el 1 deja igual a todos. Pero aquí manda la tabla: 1 ∗ 2 da 4, y el 2 no quedó igual.' },
        { id: 'dos', texto: '2', error: 'DF-10', siFuera: 'Bien que miraste la casilla 2 ∗ 3, que da 2. Pero ahí el que dejó igual al otro fue el 3, no el 2: el 2 es el que quedó igual.' },
        { id: 'c', texto: '3', correcta: true },
        { id: 'cuatro', texto: '4', error: 'DF-12', siFuera: 'Bien que 4 ∗ 3 da 4. Pero ahí el 4 es el que quedó igual; en su fila, 4 ∗ 1 da 2 y 4 ∗ 2 da 3: al 1 y al 2 los cambia.' },
      ],
      dibujo: figT(T6),
      revelar: figT(T6, { marcas: [{ fila: 2 }, { col: 2 }, { celda: [2, 2], papel: 'seguro' }] }),
      coincide: 'Coincide: la fila y la columna del 3 repiten los encabezados 1, 2, 3 y 4.',
      noCoincide: 'Revisemos una fila entera y una columna entera, no una sola casilla.',
    },
    mira: {
      haz: ['Mira la columna del 3', 'Nombra el elemento neutro', 'Prueba con el 1'],
      pieza: PZ,
      datos: Object.assign(figT(T6).datos, { marcas: [{ fila: 2, desde: 0 }, { col: 2, desde: 1 }, { celda: [2, 2], papel: 'seguro', desde: 2 }, { celda: [0, 1], desde: 3 }] }),
      voz: 'Una fila entera y una columna entera.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Se prueba cada número con todos los demás. La fila del 3 dice 1, 2, 3 y 4: repite los encabezados de arriba. Con el 3 primero, el otro dato queda igual.' },
        { estado: { corte: 1 }, texto: 'La columna del 3 también repite los encabezados de la izquierda: 1, 2, 3 y 4. Con el 3 segundo, el otro dato también queda igual.' },
        { estado: { corte: 2 }, texto: ['El 3 deja igual a cualquier otro por los dos lados: es el elemento neutro de esta tabla, y se le llama e.'], ecuacion: [A, ' ∗ 3 = ', A, ';   3 ∗ ', A, ' = ', A] },
        { estado: { corte: 3 }, texto: 'El 1 no lo es, aunque lo sea al multiplicar: en esta tabla, 1 ∗ 2 da 4, y el 2 no quedó igual. Cada tabla tiene su propio neutro, o no tiene ninguno.' },
      ],
    },
    regla: {
      texto: ['En una tabla de operación, el primer dato elige la fila y el segundo, la columna. El elemento neutro, e, deja igual a cualquier otro por los dos lados: su fila y su columna repiten los encabezados. El inverso de ', A, ' es el elemento que, operado con ', A, ' en los dos órdenes, da el neutro. Hay tablas sin neutro.'],
      ecuacion: [A, ' ∗ e = ', A, ';   e ∗ ', A, ' = ', A, ';   ', A, ' ∗ (inverso de ', A, ') = e'],
      dibujo: figT(T6, { marcas: [{ fila: 2 }, { col: 2 }, { celda: [2, 2], papel: 'seguro' }] }),
      condicion: 'la tabla trae todas sus casillas y se comprueban los dos órdenes; si la fila de un elemento repite los encabezados pero su columna no, ese elemento no es neutro.',
      voz: 'El neutro deja igual; el inverso lleva al neutro.',
    },
    // En el mundo (docs/teoria.md, 4k). Cuenta propia con las reglas de piedra, papel o tijera: a ∗ b es el gesto que
    // gana (o el mismo, si empatan). Fila de la piedra: piedra, papel, piedra. Ningún gesto deja igual a los otros dos.
    mundo: {
      hecho: 'Piedra, papel o tijera es una tabla de operación',
      parrafos: [
        'En piedra, papel o tijera, cada par de gestos tiene un ganador, y dos gestos iguales empatan. Eso es una tabla de operación: a ∗ b es el gesto que gana, o el mismo gesto si los dos son iguales.',
        'Si las filas y las columnas van en el orden piedra, papel y tijera, la fila de la piedra dice piedra, papel y piedra: al papel lo deja igual, porque pierde con él; a la tijera, no.',
      ],
      pregunta: {
        texto: '¿Cuál de los tres gestos es el elemento neutro de esa tabla?',
        opciones: [
          { id: 'c', texto: 'Ninguno de los tres', correcta: true },
          { id: 'piedra', texto: 'La piedra', error: 'DF-12', siFuera: 'Es cierto que piedra ∗ papel da papel: al papel lo deja igual. Pero piedra ∗ tijera da piedra, y un neutro tiene que dejar igual a todos los demás.' },
          { id: 'todos', texto: 'Los tres', error: 'DF-11', siFuera: 'Es cierto que cada gesto operado consigo mismo queda igual. Pero el neutro se prueba con los demás, y cada gesto le gana a otro: a ese no lo deja igual.' },
        ],
        porque: 'El neutro deja igual a cualquier otro, por los dos lados. Cada gesto vence a alguno, y al vencerlo el resultado es el vencedor y no el vencido: ninguno de los tres cumple.',
      },
      fuente: 'Cuenta propia con las reglas del juego de piedra, papel o tijera.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = casoTabla(azar(s + 900), ['casillas', 'inverso', 'expresion'][s % 3], 'resuelve'), sol = resueltoT(c.x, c.T), e = neutro(c.T);
        return {
          enunciado: enunT(c), datos: datosT(c), dibujo: figT(c.T),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'inverso' ? `Piden el inverso de ${num(c.x[1])}: un elemento de la tabla.` : `Piden el valor de ${textoT(c.x)}: un elemento de la tabla.` },
            { tipo: 'regla', texto: c.tipo === 'casillas' ? 'El primer dato elige la fila y el segundo, la columna. Con paréntesis, primero la casilla de adentro; su resultado es un dato de la casilla de afuera.' : 'El neutro es el elemento cuya fila y cuya columna repiten los encabezados. El inverso de un elemento es el que con él da el neutro, en los dos órdenes.' },
          ].concat(sol.map(x => ({ tipo: 'cuentas', texto: x.texto, ecuacion: x.ecuacion })))
            .concat([{ tipo: 'sentido', texto: c.tipo === 'casillas' ? 'Comprobación: en cada casilla, el primer dato se buscó a la izquierda y el segundo, arriba.' : `Comprobación: el neutro es ${num(e)}, y el inverso se probó en los dos órdenes.`, ecuacion: [F(num(c.val))] }]),
          respuesta: [F(num(c.val))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 tres datos y un paréntesis en una tabla donde el orden importa · 1 el inverso
    // de un elemento · 2 una casilla con un inverso dentro. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Fila del primero, columna del segundo.',
      generar(s) {
        const r = azar(s), tipo = ['casillas', 'inverso', 'expresion'][s % 3];
        const { c, ops } = conOpciones(() => casoTabla(r, tipo, 'ahora'), opcionesT);
        const ps = c.ev.pasos, e = neutro(c.T);
        const sol = c.tipo === 'casillas' ? { texto: `Primero el paréntesis: ${num(ps[0].a)} ∗ ${num(ps[0].b)} = ${num(ps[0].v)}, en la fila del ${num(ps[0].a)} y la columna del ${num(ps[0].b)}. Ese resultado es un dato de la segunda casilla.`, ecuacion: [`${num(ps[1].a)} ∗ ${num(ps[1].b)} = `, F(num(ps[1].v))] }
          : c.tipo === 'inverso' ? { texto: `El neutro es ${num(e)}: su fila y su columna repiten los encabezados. El inverso de ${num(ps[0].a)} es el que con él da ${num(e)}, en los dos órdenes.`, ecuacion: [`${num(ps[0].a)} ∗ `, F(num(ps[0].v)), ` = ${num(e)}`] }
            : { texto: `El neutro es ${num(e)}, y el inverso de ${num(ps[0].a)} es ${num(ps[0].v)}, porque ${num(ps[0].a)} ∗ ${num(ps[0].v)} = ${num(e)}. Con él se lee la casilla.`, ecuacion: [`${num(ps[1].a)} ∗ ${num(ps[1].b)} = `, F(num(ps[1].v))] };
        return { pregunta: enunT(c), datos: datosT(c), dibujo: figT(c.T), opciones: ops, solucion: sol };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La tabla, el neutro y el inverso» ----------
  // 1 → 1 · 2 → 4 · 3 → 1 · 4 → 1 · 5 → 3 · 6 → 4 · 7 → neutro 2 · 8 → inverso 3 · 9 → 2 · 10 → inverso 5 · 11 → 1 (C) ·
  // 12 → no tiene neutro (E) · 13 → 3 (B) · 14 → n = 3 (A) · 15 → 1 (D). Aparte, en el scratchpad (cuentas.py).
  const o2 = (a, b) => ['∗', a, b];
  const ENT = 'La tabla define la operación ∗.';
  const EJEMPLOS_TAB = [
    ejT({ nivel: 1, titulo: 'Fila y columna', T: TC, x: o2(1, 2), espera: 1, enun: `${ENT} ¿Cuánto vale 1 ∗ 2?` }),
    ejT({ nivel: 1, titulo: 'Los mismos datos, al revés', T: TC, x: o2(2, 1), espera: 4, enun: `${ENT} ¿Cuánto vale 2 ∗ 1?` }),
    ejT({ nivel: 1, titulo: 'Una casilla de otra tabla', T: TB, x: o2(3, 4), espera: 1, enun: `${ENT} ¿Cuánto vale 3 ∗ 4?` }),
    ejT({ nivel: 1, titulo: 'Un dato consigo mismo', T: TC, x: o2(4, 4), espera: 1, enun: `${ENT} ¿Cuánto vale 4 ∗ 4?` }),
    ejT({ nivel: 1, titulo: 'Una tabla de cinco', T: TD, x: o2(5, 2), espera: 3, enun: `${ENT} ¿Cuánto vale 5 ∗ 2?` }),
    ejT({ nivel: 2, titulo: 'Dos casillas seguidas', T: TC, x: o2(o2(1, 3), 2), espera: 4, datos: [DT, DPAR], enun: `${ENT} ¿Cuánto vale (1 ∗ 3) ∗ 2?` }),
    armarEjemplo({ nivel: 2, titulo: 'El neutro de una tabla', datos: [DT, DN], enun: `${ENT} ¿Cuál es su elemento neutro?` }, neutro(TB), figT(TB), [
      { texto: 'Se busca una fila que repita los encabezados de arriba: la del 2 dice 1, 2, 3 y 4.' },
      { texto: 'Falta el otro orden: la columna del 2 también dice 1, 2, 3 y 4. El 2 deja igual a todos por los dos lados.', ecuacion: ['e = ', F('2')] }], 'neutro|TB'),
    ejT({ nivel: 2, titulo: 'El inverso de un elemento', T: TB, x: ['inv', 1], espera: 3, enun: `${ENT} ¿Cuál es el inverso de 1?` }),
    ejT({ nivel: 2, titulo: 'El paréntesis a la derecha', T: TC, x: o2(3, o2(2, 4)), espera: 2, datos: [DT, DPAR], enun: `${ENT} ¿Cuánto vale 3 ∗ (2 ∗ 4)?` }),
    ejT({ nivel: 2, titulo: 'Un inverso en otra tabla', T: TD, x: ['inv', 3], espera: 5, enun: `${ENT} ¿Cuál es el inverso de 3?` }),
    ejT({ nivel: 3, titulo: 'Un inverso y una casilla', letra: 'C', T: TD, x: o2(['inv', 1], 3), espera: 1, enun: `${ENT} ¿Cuánto vale (inverso de 1) ∗ 3?`,
      alts: R => [[R.sinInv, 'opera 1 ∗ 3 sin cambiar el 1 por su inverso'], [inverso(TD, 1), 'se queda en el inverso de 1 y no lo opera con el 3'], [1], [tab(TD, neutro(TD), 3), 'toma el neutro, 4, como si fuera el inverso de 1']] }),
    armarEjemplo({ nivel: 3, titulo: 'Neutro por un solo lado', letra: 'E', datos: [DT, DN], enun: `${ENT} ¿Tiene elemento neutro? Si lo tiene, ¿cuál es?`,
      alts: [['El 1', 'falla porque 1 ∗ 1 da 2: su fila no repite los encabezados'], ['El 2', 'cumple si va primero, pero 1 ∗ 2 da 3: su columna no repite los encabezados'], ['El 3', 'falla porque 3 ∗ 1 da 3 y 1 ∗ 3 da 1: no deja igual al 1'], ['El 1 y el 2', 'falla por lo mismo: ninguno de los dos cumple en los dos órdenes'], ['No tiene']] },
    'No tiene', figT(TE), [
      { texto: 'La fila del 2 repite los encabezados: 1, 2 y 3. Con el 2 primero, el otro dato queda igual.' },
      { texto: 'Pero la columna del 2 dice 3, 2 y 1: con el 2 segundo, el 1 y el 3 cambian. Ningún elemento cumple por los dos lados.', ecuacion: [F('No tiene neutro')] }], 'neutro|TE'),
    ejT({ nivel: 3, titulo: 'Dos paréntesis en la tabla', letra: 'B', T: TC, x: o2(o2(1, 3), o2(2, 4)), espera: 3, datos: [DT, DPAR], enun: `${ENT} ¿Cuánto vale (1 ∗ 3) ∗ (2 ∗ 4)?`,
      sol: [{ texto: 'Primero los dos paréntesis, cada uno con su fila y su columna: 1 ∗ 3 da 4 y 2 ∗ 4 da 3.', ecuacion: ['1 ∗ 3 = 4;  2 ∗ 4 = 3'] }, { texto: 'Con esos dos resultados, en el mismo orden: fila del 4, columna del 3.', ecuacion: ['4 ∗ 3 = ', F('3')] }],
      alts: R => [[R.gira, 'lee cada casilla al revés, con el primer dato en la columna'], [3], [tab(TC, tab(TC, tab(TC, 1, 3), 2), 4), 'va de izquierda a derecha, sin mirar el segundo paréntesis'], [R.primera, 'se queda en el primer paréntesis']] }),
    armarEjemplo({ nivel: 3, titulo: 'El dato que falta', letra: 'A', datos: [DT, 'n: un elemento de la tabla que no se conoce.'], enun: `${ENT} Si n ∗ 2 = 3, ¿cuánto vale n?`,
      alts: [[3], [TC.el.find(q => tab(TC, 2, q) === 3), 'busca el 3 en la fila del 2, como si la cuenta fuera 2 ∗ n'], [tab(TC, 2, 3), 'calcula 2 ∗ 3, como si el 3 fuera un dato'], [2, 'responde el dato del enunciado']] },
    TC.el.find(q => tab(TC, q, 2) === 3), figT(TC), [
      { texto: 'En n ∗ 2, el dato desconocido va primero: elige la fila. El 2 va segundo: elige la columna. Se baja por la columna del 2 hasta encontrar el resultado, 3.' },
      { texto: 'El 3 de esa columna está en la fila del 3. Comprobación: fila del 3, columna del 2.', ecuacion: ['3 ∗ 2 = 3;  n = ', F('3')] }], 'incognita|TC|2|3'),
    ejT({ nivel: 3, titulo: 'Dos inversos y una casilla', letra: 'D', T: TD, x: o2(['inv', 1], ['inv', 5]), espera: 1, enun: `${ENT} ¿Cuánto vale (inverso de 1) ∗ (inverso de 5)?`,
      alts: R => [[R.sinInv, 'opera 1 ∗ 5 sin invertir ninguno de los dos'], [tab(TD, inverso(TD, 1), 5), 'invierte solo el 1 y deja el 5 como está'], [tab(TD, 1, inverso(TD, 5)), 'invierte solo el 5 y deja el 1 como está'], [1]] }),
  ];
  tablaOp.ejemplos = EJEMPLOS_TAB;
  juntar('tabla-de-operacion', EJEMPLOS_TAB, [`${T6.c}|neutro`]);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción.
  const GLOSARIO = [
    { termino: 'diagrama de flujo', def: 'Dibujo de un procedimiento con cajas unidas por flechas: dice qué hacer y en qué orden.',
      formas: ['diagrama de flujo', 'diagramas de flujo'], simple: 'Las instrucciones dibujadas en cajas y flechas.',
      ejemplos: ['Un diagrama de flujo empieza en «Inicio» y termina en «Fin».', 'En un diagrama de flujo, las flechas dicen qué caja sigue.', 'Una receta se puede dibujar como un diagrama de flujo.'] },
    { termino: 'instrucción', def: 'Orden de un solo paso, que se cumple tal como está escrita.',
      formas: ['instrucción', 'instrucciones'], simple: 'Una orden de un solo paso.',
      ejemplos: ['«Suma 4» es una instrucción.', 'Cada caja de un diagrama trae una instrucción.', 'Una instrucción no se interpreta: se cumple al pie de la letra.'] },
    { termino: 'recibe', simbolo: '←', def: 'La flecha ← guarda en la variable de la izquierda el resultado de la cuenta y borra el valor anterior.',
      formas: ['recibe', 'reciben'], simple: 'Guarda un valor nuevo y borra el anterior.',
      ejemplos: ['Con x = 5, la caja x ← x + 1 deja x en 6.', 'En x ← 9, x recibe 9, valga lo que valga antes.', 'Con x = 6, la caja x ← x ÷ 3 deja x en 2.'] },
  ];
  GLOSARIO.push(
    { termino: 'condición', def: 'Pregunta que se responde con sí o con no, según el valor de ese momento; va dentro de un rombo.',
      formas: ['condición', 'condiciones'], simple: 'Una pregunta de sí o no.',
      ejemplos: ['«¿x > 5?» es una condición.', 'Con x = 7, la condición «¿x > 5?» se cumple.', 'Con x = 2, la condición «¿x > 5?» no se cumple.'] },
    { termino: 'rama', def: 'Cada uno de los dos caminos que salen de un rombo: el del «sí» y el del «no».',
      formas: ['rama', 'ramas'], simple: 'Uno de los dos caminos que salen de un rombo.',
      ejemplos: ['Si la condición se cumple, se sigue la rama «sí».', 'Las cajas de la rama «no» no se ejecutan cuando la respuesta es sí.', 'Dos ramas pueden volver a juntarse más abajo.'] },
  );
  GLOSARIO.push(
    { termino: 'bucle', def: 'Parte de un diagrama que se repite: una flecha regresa a un rombo mientras la condición se cumpla.',
      formas: ['bucle', 'bucles'], simple: 'Unas cajas que se repiten varias veces.',
      ejemplos: ['Echar una moneda cada semana hasta juntar S/ 30 es un bucle.', 'Un bucle termina cuando su condición deja de cumplirse.', 'Lavar los platos de uno en uno, mientras queden platos, es un bucle.'] },
    { termino: 'vuelta', def: 'Cada pasada completa por las cajas que un bucle repite.',
      formas: ['vuelta', 'vueltas'], simple: 'Una pasada completa por las cajas que se repiten.',
      ejemplos: ['Si x pasa de 0 a 5 y de 5 a 10, el bucle dio 2 vueltas.', 'En cada vuelta se ejecutan todas las cajas del cuerpo.', 'La visita en que el rombo dice no, no es una vuelta.'] },
    { termino: 'cuerpo del bucle', def: 'Las cajas que un bucle repite en cada vuelta.',
      formas: ['cuerpo del bucle', 'cuerpo'], simple: 'Las cajas que se repiten.',
      ejemplos: ['Si el bucle repite «x ← x + 5», esa caja es su cuerpo.', 'El cuerpo puede tener una caja o varias.', 'Si la condición falla, el cuerpo no se ejecuta.'] },
  );
  GLOSARIO.push(
    { termino: 'contador', simbolo: 'C', def: 'Variable que empieza en 0 y sube de 1 en 1 cada vez que algo ocurre: sirve para contar.',
      formas: ['contador', 'contadores'], simple: 'Lleva la cuenta de cuántas veces pasó algo.',
      ejemplos: ['Tres depósitos, de S/ 2, S/ 7 y S/ 9: el contador termina en 3.', 'El marcador de goles de un partido es un contador.', 'Un contador no mira cuánto vale cada cosa: solo cuántas son.'] },
    { termino: 'acumulador', simbolo: 'S', def: 'Variable que empieza en 0 y a la que cada vez se le suma un valor: lleva un total.',
      formas: ['acumulador', 'acumuladores'], simple: 'Lleva el total de lo que se va sumando.',
      ejemplos: ['Tres depósitos, de S/ 2, S/ 7 y S/ 9: el acumulador termina en 18.', 'El total de una boleta es un acumulador de precios.', 'Los puntos de un partido de vóley se acumulan set por set.'] },
  );
  GLOSARIO.push(
    { termino: 'operador', def: 'Símbolo, como ∗ o #, que pide una cuenta con dos datos según una regla que da el problema.',
      formas: ['operador', 'operadores'], simple: 'Un símbolo que manda hacer una cuenta inventada.',
      ejemplos: ['Si a ∗ b = a + 2b, entonces 4 ∗ 1 = 6.', 'El símbolo + es el operador de la suma.', 'Un mismo símbolo puede ser otro operador en otro problema.'] },
    { termino: 'definición', def: 'La igualdad que dice qué cuenta hace un operador con sus datos.',
      formas: ['definición', 'definiciones'], simple: 'La regla escrita de una operación nueva.',
      ejemplos: ['a ∗ b = a + 2b es una definición.', 'Sin su definición, un símbolo nuevo no se puede calcular.', 'En la definición, a es el primer dato y b, el segundo.'] },
  );
  GLOSARIO.push(
    { termino: 'tabla de operación', def: 'Cuadro con el resultado de una operación para cada par de datos: uno elige la fila y otro, la columna.',
      formas: ['tabla de operación', 'tablas de operación'], simple: 'Un cuadro con todos los resultados de una operación.',
      ejemplos: ['La tabla de multiplicar es una tabla de operación.', 'En una tabla de operación, 2 ∗ 3 se lee en la fila del 2 y la columna del 3.', 'Una tabla de operación con 4 elementos tiene 16 casillas.'] },
    { termino: 'elemento neutro', simbolo: 'e', def: 'El elemento que, operado con cualquier otro, lo deja igual, vaya primero o segundo.',
      formas: ['elemento neutro', 'neutro', 'neutros'], simple: 'El que no cambia a ningún otro.',
      ejemplos: ['En la suma, el neutro es el 0: 7 + 0 = 7.', 'En la multiplicación, el neutro es el 1: 7 × 1 = 7.', 'Una operación puede no tener elemento neutro.'] },
    { termino: 'inverso', def: 'Compañero de un elemento: operados los dos, en cualquier orden, dan el elemento neutro.',
      formas: ['inverso', 'inversos'], simple: 'El compañero que lo devuelve al neutro.',
      ejemplos: ['En la suma, el inverso de 7 es −7, porque 7 + (−7) = 0.', 'En la multiplicación, el inverso de 2 es 1/2, porque 2 × 1/2 = 1.', 'El inverso depende de la operación: no siempre es 1 entre el número.'] },
  );
  const IDEAS = [pasoAPaso, condicion, bucle, contadores, operadores, tablaOp];
  // El lector pinta el texto de la regla como texto plano (app/teoria.js, reglaHTML): las letras con color se escriben
  // aquí sin él; en la ecuación de la regla sí llevan su color.
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  for (const i of IDEAS) if (Array.isArray(i.regla.texto)) i.regla.texto = plano(i.regla.texto);

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.diagramas-de-flujo',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-flujo.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/app/sala/holo-fichero.js', '/contenido/escenas/razonamiento-matematico/diagramas-de-flujo.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      x: 'el valor que guarda el registro principal de un diagrama',
      y: 'el valor de un segundo registro',
      C: 'el contador: cuántas veces pasó algo',
      S: 'el acumulador: la suma de los valores de cada vuelta',
      a: 'el primer dato de un operador (en una tabla, elige la fila)',
      b: 'el segundo dato de un operador (en una tabla, elige la columna)',
      e: 'el elemento neutro de una operación',
      n: 'un dato desconocido de un operador',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'En 1947, Herman Goldstine y John von Neumann describieron con diagramas los procedimientos para las primeras computadoras electrónicas. Los algoritmos son mucho más antiguos, pero esos informes hicieron visibles las decisiones, las repeticiones y los cambios de valor. Un diagrama se entiende ejecutándolo con un dato concreto.',
      pregunta: '¿Qué cambia si dos instrucciones se cambian de lugar?',
      fuente: { titulo: 'The Electronic Computer Project · archivo del Institute for Advanced Study', url: 'https://www.ias.edu/ideas/electronic-computer-project' },
    },
    ideas: IDEAS,
    // Para las pruebas de la unidad y de la pieza (no lo usa la app).
    _motor: { correr, valor, resolver, evaluar, DEF, tablas: { TP, T6, TB, TC, TD, TE }, tab, neutro, inverso },
  };
});
