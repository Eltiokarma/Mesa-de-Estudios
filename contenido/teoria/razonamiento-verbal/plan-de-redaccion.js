/*
 * Teoría de «Plan de redacción» (razonamiento-verbal.plan-de-redaccion). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Se rehace por el contrato «se entiende sin profesor» (etapa 10, docs/plan-calidad.md §7), con la propuesta de
 * docs/etapa10/propuesta-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. abre-y-retoma       «Qué abre y qué retoma»            rehecha el 1 dic (conserva su id)
 *   2. tiempo-y-causa      «El tiempo y la causa ordenan»     rehecha (conserva su id)
 *   3. analizar-comparar   «Analizar y comparar»              rehecha (conserva su id)
 *   4. cierre              «Lo que cierra el texto»           nueva
 *   5. descartar-ordenes   «Descartar órdenes en el examen»   nueva (forma de examen)
 * Tercera unidad de la rama «Oraciones y orden», después de Cohesión y coherencia (requiere): usa «referente», «elipsis»,
 * «conector», «causa», «consecuencia», «alternativa» y «descartar» sin definirlas. No adelanta Eliminación de oraciones
 * (no se elimina nada). No usa «pista» ni «contexto» (Sentido contextual), ni «conclusión» (Inferencias), ni «síntesis»
 * (Resumen y síntesis), ni «secuencia» suelta (Tipología textual). «Tema» va en su sentido de todos los días.
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte). Textos,
 * avisos y cuadernos propios (regla 5): ninguno copia un examen ni un manual. San Marcos no pregunta esta unidad; el
 * nivel 3 sigue la forma que se supone de la UNI (un título, cinco oraciones numeradas y cinco órdenes A–E), como
 * hipótesis: en el repo no hay examen de verbal de la UNI.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: ordenar las oraciones de un texto por lo que cada una necesita antes (lo que retoma, el tiempo, la causa,
 *   el todo que anuncia sus partes, lo que recoge el cierre) y elegir el orden correcto entre cinco.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: dice qué oración abre y por qué, qué retoma cada una y qué enlace rompe cada orden incorrecto.
 *   Orden de atención: 1.º la oración que no retoma nada · 2.º las palabras que retoman (su, este, por eso, luego) · 3.º
 *   la oración que recoge lo dicho · acción: arrastrar la oración por su número o tachar la alternativa.
 *   Estados: oración con lo suyo antes (turquesa) · oración sin lo que retoma (naranja) · el orden que cumple (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): lo que decide (la palabra que retoma y lo que
 * retoma), i (turquesa, continuo); lo que falla, o (naranja, a trazos); la respuesta, f (violeta, punteado); lo
 * descartado, raya de tinta. Sin verde ni carmín. Lo comprueba plan-de-redaccion.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV28,
 * RV29, RV37, RV38, RVK1 y, como hipótesis de esta unidad (sección «Plan de redacción (códigos RVP, etapa 10)»), RVP1 a
 * RVP8.
 * Regla 1 en verbal: cada texto trae, por oración, lo que necesita antes (qué palabra retoma qué, de qué clase y si va
 * pegado); el código calcula el único orden que lo cumple (si hay cero o dos, lanza un error), qué rompe cada orden
 * incorrecto, las marcas de las figuras y las explicaciones. Los ejemplos, los «Así se resuelve», los «Ahora tú» y las
 * predicciones se revisaron con un script aparte que no usa el código de la unidad (scratchpad e10/rv/rev/revisa.js).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Cohesión y coherencia) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita (Gerson, mesa del 17 nov): la descartada en naranja y la correcta en violeta.
  // El U+2060 (invisible) evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE', GUION = ' – ';
  const RV = () => Kit.piezas['rv-soporte'];
  const falla = m => { throw new Error(`plan-de-redaccion: ${m}`); };
  // Todas las permutaciones de 0..n−1, la identidad primero.
  const perms = n => (function p(xs) { return xs.length ? xs.flatMap(x => p(xs.filter(y => y !== x)).map(r => [x, ...r])) : [[]]; })([...Array(n).keys()]);
  const PERMS = { 3: perms(3), 4: perms(4), 5: perms(5) };

  // ---------- El motor de la unidad: un texto con lo que cada oración necesita antes ----------
  // T(titulo, lista, vista, meta): `lista` va en el orden correcto. Cada oración es un texto o [texto, a, w, r, k, 'justo']
  // (o [texto, [[a, w, r, k, 'justo'], …]] si necesita varias): `a` es la oración que tiene que ir antes, `w` la palabra
  // de esta que la retoma, `r` lo que retoma de la otra, `k` la clase del enlace (r retoma, t tiempo, c causa, a parte
  // anunciada, p comparación, s cierre que recoge) y 'justo' si tiene que ir pegada (un «por eso» enlaza con la oración
  // que tiene justo antes). `vista` es el orden en que se muestran: la oración en el lugar k de la vista lleva el número
  // k + 1 y lo conserva aunque cambie de lugar. El código comprueba que w y r están en sus oraciones y que el único
  // orden que cumple todo es el de `lista`.
  const limpio = s => s.toLowerCase();
  function lugar(t, s) {
    const i = limpio(t).indexOf(limpio(s));
    if (i < 0) return -1;
    const antes = t[i - 1], despues = t[i + s.length];
    if ((antes && /[\p{L}\d]/u.test(antes)) || (despues && /[\p{L}\d]/u.test(despues))) return -1;
    return i;
  }
  function T(titulo, lista, vista, meta) {
    const o = lista.map(x => {
      if (typeof x === 'string') return { t: x, nec: [] };
      const [t, a, ...resto] = x, crudo = Array.isArray(a) ? a : [[a, ...resto]];
      return { t, nec: crudo.map(([a2, w, r, k, pegado]) => ({ a: a2, w, r, k: k || 'r', justo: pegado === 'justo' })) };
    });
    o.forEach((s, j) => s.nec.forEach(n => {
      if (!(n.a >= 0 && n.a < j)) falla(`${titulo}: la oración ${j} necesita la ${n.a}`);
      if (lugar(s.t, n.w) < 0) falla(`${titulo}: «${n.w}» no está en «${s.t}»`);
      if (lugar(o[n.a].t, n.r) < 0) falla(`${titulo}: «${n.r}» no está en «${o[n.a].t}»`);
    }));
    if (vista.length !== o.length || new Set(vista).size !== o.length || vista.some(v => !(v >= 0 && v < o.length))) falla(`${titulo}: vista`);
    const tx = { titulo, o, vista, meta: meta || null };
    const buenos = PERMS[o.length].filter(p => !rotas(tx, p).length);
    if (buenos.length !== 1 || buenos[0].some((v, k) => v !== k)) falla(`${titulo}: ${buenos.length} órdenes cumplen todo`);
    return tx;
  }
  const lab = (tx, j) => tx.vista.indexOf(j) + 1;
  const correcto = tx => tx.o.map((_, j) => j);
  const sec = (tx, orden) => orden.map(j => lab(tx, j)).join(GUION);
  // Lo que falta en un orden, en el orden en que se lee: [{ j, n, lejos }] (lejos: la de antes está, pero no pegada).
  function faltas(tx, orden) {
    const out = [];
    orden.forEach((j, k) => {
      for (const n of tx.o[j].nec) {
        const p = orden.indexOf(n.a);
        if (p > k) out.push({ j, n, lejos: false });
        else if (n.justo && p !== k - 1) out.push({ j, n, lejos: true });
      }
    });
    return out;
  }
  const rotas = (tx, orden) => [...new Set(faltas(tx, orden).map(f => f.j))];
  // Lo que rompe un orden, dicho en palabras: «deja «w» antes de «r»» o «separa «w» de «r»».
  const rompe = f => (f.lejos ? `separa «${f.n.w}» de «${f.n.r}»` : `deja «${f.n.w}» antes de «${f.n.r}»`);
  const VERBO = { r: 'retoma', t: 'sigue a', c: 'viene de', a: 'sigue a', p: 'compara con', s: 'recoge' };
  // Un enlace, pintado: «w» (la j) retoma «r» (la a).
  const enlace = (tx, j, n) => [cubre(`«${n.w}»`), ` (la ${lab(tx, j)}) ${VERBO[n.k]} `, cubre(`«${n.r}»`), ` (la ${lab(tx, n.a)})`];

  // Las oraciones en trozos: cada «w» y cada «r» es un trozo que se puede marcar. Devuelve, por oración, los trozos
  // [{ t, claves }] (clave `w:j:q` para la palabra de la necesidad q de j; `r:j:q` para lo que esa necesidad retoma).
  function trozosDe(tx) {
    return tx.o.map((s, j) => {
      const rangos = [];
      s.nec.forEach((n, q) => rangos.push({ i: lugar(s.t, n.w), f: lugar(s.t, n.w) + n.w.length, c: `w:${j}:${q}` }));
      tx.o.forEach((s2, j2) => s2.nec.forEach((n, q) => { if (n.a === j) rangos.push({ i: lugar(s.t, n.r), f: lugar(s.t, n.r) + n.r.length, c: `r:${j2}:${q}` }); }));
      const cortes = [...new Set([0, s.t.length, ...rangos.flatMap(r => [r.i, r.f])])].sort((a, b) => a - b);
      const out = [];
      for (let k = 0; k + 1 < cortes.length; k++) {
        const t = s.t.slice(cortes[k], cortes[k + 1]).trim();
        if (!t) continue;
        out.push({ t, claves: rangos.filter(r => r.i <= cortes[k] && r.f >= cortes[k + 1]).map(r => r.c) });
      }
      return out;
    });
  }
  // Una oración del texto para rv-soporte, con su número fijo y sus trozos (ids `${pre}${número}p${k}`).
  function orac(tx, j, pre) {
    const L = lab(tx, j), id = `${pre}${L}`;
    return { id, num: String(L), t: tx.o[j].t, frags: trozosDe(tx)[j].map((x, k) => ({ id: `${id}p${k}`, t: x.t })) };
  }
  // Las marcas de los trozos de unas claves (todas las de la tabla si no se dan): color c.
  function marcasDe(tx, pre, c, claves) {
    const out = {}, T2 = trozosDe(tx);
    T2.forEach((xs, j) => xs.forEach((x, k) => { if (x.claves.some(cl => !claves || claves.includes(cl))) out[`${pre}${lab(tx, j)}p${k}`] = c; }));
    return out;
  }
  const clavesDe = (j, q) => [`w:${j}:${q}`, `r:${j}:${q}`];
  // Lo que ya está en orden se pinta entero, con fondo violeta (no con un subrayado punteado, que se confunde con las
  // palabras del glosario; nota de la sesión, 1 dic): cada oración del texto, por su id.
  const enteras = (tx, pre, c) => Object.fromEntries(tx.vista.map((_, k) => [`${pre}${k + 1}`, c]));
  // `extra.hojasExtra`: otra hoja debajo (la oración suelta que falta ubicar, sin número de lugar).
  const papel = (soporte, lugar0, titulo, de, para, oraciones, extra) => {
    const { hojasExtra, ...resto } = extra || {};
    return Object.assign({ soporte, lugar: lugar0, hojas: [Object.assign({ id: 'k' }, titulo ? { titulo } : {}, { de, para, oraciones })].concat(hojasExtra || []) }, resto);
  };
  // La figura de un texto en su soporte (meta: [soporte, lugar, de, para]), en el orden dado (la vista si no).
  const figTx = (tx, orden, pre) => { const [s, l, de, para] = tx.meta; return papel(s, l, tx.titulo, de, para, (orden || tx.vista).map(j => orac(tx, j, pre || 's'))); };
  // La hoja de simulacro: título, cinco oraciones y, si se dan, los órdenes A–E (formato UNI, hipótesis).
  const simTx = (numero, tx, alts) => ({ soporte: 'simulacro', numero, hojas: [{ id: 'h', titulo: tx.titulo, oraciones: tx.vista.map(j => orac(tx, j, 'h')) }],
    pregunta: alts && alts.length ? '¿Cuál es el orden correcto?' : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) });
  const fig = datos => ({ pieza: 'rv-soporte', datos, estado: {} });

  // ---------- Órdenes incorrectos: operaciones de error y su explicación ----------
  // Cada operación toma el orden correcto y da otro; el código comprueba que rompe algo y que no se repite.
  const OP = {
    ultimoPrimero: c => [c[c.length - 1], ...c.slice(0, -1)],
    cambia: (a, b) => c => { const x = c.slice(); [x[a], x[b]] = [x[b], x[a]]; return x; },
    hoja: (c, tx) => tx.vista.slice(),
    primero: j => c => [j, ...c.filter(x => x !== j)],
    alFinal: j => c => [...c.filter(x => x !== j), j],
    reves: c => c.slice().reverse(),
    rota: c => [...c.slice(1), c[0]],
  };
  // El comienzo del `siFuera` dice algo que el alumno hizo bien y que es verdad en ese orden (se comprueba al armarlo).
  const MARCADOR = /^(Primero|Luego|Después|Al final|Finalmente|Por último)/;
  const BIEN = {
    RV37: (tx, ord) => (ord[0] === tx.o.length - 1 ? `Es cierto que la ${lab(tx, ord[0])} dice algo importante, pero va al final, porque retoma lo anterior` : null),
    RV28: (tx, ord) => (ord[0] === 0 ? `Bien: empieza con la ${lab(tx, 0)}, que no retoma nada. Pero después` : `Es cierto que la ${lab(tx, ord[0])} habla del tema, pero`),
    RV29: (tx, ord) => (/\b(1[5-9]|20)\d\d\b/.test(tx.o[ord[0]].t) ? `Bien visto que la ${lab(tx, ord[0])} trae una fecha, pero no abre:` : null),
    RVP1: (tx, ord) => (ord[0] === 0 ? `Bien: abre con la ${lab(tx, 0)}. Pero lo que causa o prepara va antes, y este orden` : `Es cierto que esos hechos van juntos, pero lo que causa o prepara va antes, y este orden`),
    RVP2: (tx, ord) => (ord.every((v, k) => v === tx.vista[k]) ? 'Es cierto que así vienen en la hoja, pero el borrador está desordenado: ese orden' : null),
    RVP3: (tx, ord) => (ord[0] === 0 && ord[1] === 1 ? `Bien: empieza con la ${lab(tx, 0)} y sigue con la ${lab(tx, 1)}. Pero más adelante` : null),
    RVP4: (tx, ord) => (ord[0] === 0 ? `Bien: abre con el todo, la ${lab(tx, 0)}. Pero las partes van en el orden anunciado, y este orden` : null),
    RVP5: (tx, ord) => (/^Por eso/.test(tx.o[ord[ord.length - 1]].t) ? 'Es cierto que «por eso» da una consecuencia, pero va pegado a su causa, y este orden' : null),
    RVP6: (tx, ord) => (ord[0] === 0 ? `Bien: abre con la ${lab(tx, 0)}. Pero la última tiene que recoger lo dicho, y este orden` : null),
    RVP7: (tx, ord) => { const m = tx.o[ord[0]].t.match(MARCADOR); return m ? `Es cierto que «${m[1].toLowerCase()}» marca un orden, pero no basta: ese orden` : null; },
  };
  // La correcta no puede ser la «central»: la que menos difiere, lugar por lugar, de las demás (cada incorrecta cambia
  // poco la correcta y se adivinaría sin leer). Si lo es, el incorrecto más parecido se cambia por uno más lejano.
  const dist = (a, b) => a.reduce((d, x, i) => d + (x !== b[i] ? 1 : 0), 0);
  const esCentral = (c, ords) => { const t = [c, ...ords], sc = t.map(a => t.reduce((s, b) => s + dist(a, b), 0)), m = Math.min(...sc); return sc[0] === m && sc.filter(v => v === m).length === 1; };
  const LEJOS = [[c => c.slice().reverse(), 'RV37'], [c => [...c.slice(1), c[0]], 'RV28'], [c => [c[0], ...c.slice(1).reverse()], 'RV28'],
    [c => [c[1], c[0], ...c.slice(2).reverse()], 'RV28'], [c => [c[1], c[2], c[0], ...c.slice(3)], 'RV28'], [c => [c[0], c[2], c[3], c[1], ...c.slice(4)], 'RV28']];
  // unicos: dos incorrectos no comparten código (en «Ahora tú»; en las hojas de examen el código no se muestra).
  function desempatar(tx, ms, unicos, abre = true) {
    const c = correcto(tx);
    for (let vuelta = 0; vuelta < 8 && esCentral(c, ms.map(m => m.orden)); vuelta++) {
      const k = ms.map(m => dist(c, m.orden)).reduce((b, d, i, ds) => (d < ds[b] ? i : b), 0);
      const usados = new Set([c.join(), ...ms.map(m => m.orden.join())]);
      const nuevo = LEJOS.map(([op, cod]) => ({ orden: op(c), cod })).find(x => !usados.has(x.orden.join()) && faltas(tx, x.orden).length
        && BIEN[x.cod](tx, x.orden) && !(unicos && ms.some((m, i) => i !== k && m.cod === x.cod)));
      if (!nuevo) break;
      const f = faltas(tx, nuevo.orden)[0];
      ms[k] = { orden: nuevo.orden, cod: nuevo.cod, falta: f, si: `${BIEN[nuevo.cod](tx, nuevo.orden)} ${rompe(f)}.` };
    }
    if (esCentral(c, ms.map(m => m.orden))) falla(`${tx.titulo}: la correcta queda al centro`);
    // Tampoco la que abre puede ser, sola, la que más órdenes abren: casi todos los incorrectos la conservan y se
    // contaría sin leer (auditoría, 1 dic). Se cambia un incorrecto que abre bien (nunca el «empieza bien» reservado,
    // RVP3) por otro que abre con una oración que ya abre otro incorrecto.
    for (let vuelta = 0; vuelta < 6 && abre && abreDelata(c, ms.map(m => m.orden)); vuelta++) {
      const usados = new Set([c.join(), ...ms.map(m => m.orden.join())]);
      let hecho = false;
      for (let k = 0; k < ms.length && !hecho; k++) {
        if (ms[k].orden[0] !== c[0] || ms[k].cod === 'RVP3') continue;
        for (const j of c.slice(1)) {
          const orden = [j, ...c.filter(x => x !== j)];
          if (usados.has(orden.join()) || !faltas(tx, orden).length) continue;
          const cod = ['RV28', 'RVP1', 'RV37'].find(x => BIEN[x](tx, orden) && !(unicos && ms.some((m, i) => i !== k && m.cod === x)));
          if (!cod) continue;
          const prueba = ms.map((m, i) => (i === k ? orden : m.orden));
          if (abreDelata(c, prueba) || esCentral(c, prueba)) continue;
          const f = faltas(tx, orden)[0];
          ms[k] = { orden, cod, falta: f, si: `${BIEN[cod](tx, orden)} ${rompe(f)}.` };
          hecho = true; break;
        }
      }
      if (!hecho) break;
    }
    return ms;
  }
  function abreDelata(c, ords) {
    const f = {};
    for (const o of [c, ...ords]) f[o[0]] = (f[o[0]] || 0) + 1;
    return Object.values(f).filter(v => v >= f[c[0]]).length === 1;
  }
  // Arma los órdenes incorrectos de un texto: specs = [[operación, código]]. Devuelve [{ orden, cod, falta, si }].
  function malos(tx, specs) {
    const c = correcto(tx), vistos = new Set([c.join()]);
    return specs.map(([op, cod]) => {
      const orden = op(c, tx), f = faltas(tx, orden)[0];
      if (!f) falla(`${tx.titulo}: el orden ${sec(tx, orden)} (${cod}) no rompe nada`);
      if (vistos.has(orden.join())) falla(`${tx.titulo}: el orden ${sec(tx, orden)} se repite`);
      vistos.add(orden.join());
      const ini = BIEN[cod] && BIEN[cod](tx, orden);
      if (!ini) falla(`${tx.titulo}: ${cod} no calza con ${sec(tx, orden)}`);
      return { orden, cod, falta: f, si: `${ini} ${rompe(f)}.` };
    });
  }

  // ---------- Ejercicios: «Ahora tú», «Así se resuelve» y ejemplos, armados igual en las cinco ideas ----------
  const opciones = (c, ms) => [{ id: 'c', texto: c, correcta: true }, ...ms.map(([texto, error, siFuera], k) => ({ id: `e${k}`, texto, error, siFuera }))];
  const sinOrden = ds => ds.filter(x => !/^Un orden se escribe/.test(x));
  const voltear = (arr, s) => (s % 2 ? arr.slice().reverse() : arr.slice());
  // Por qué una oración no abre: la primera cosa que retoma. intro según el código.
  const INTRO_ABRE = {
    RV37: L => `Es cierto que la ${L} suena a idea general, pero`, RV28: L => `Es cierto que la ${L} habla del tema, pero`,
    RV29: L => `Bien visto que la ${L} trae lo más antiguo, pero`, RVP8: L => `Es cierto que la ${L} parece la más general, pero`,
    RVP7: (L, n) => `Es cierto que «${n.w}» marca un orden, pero`, RVP4: L => `Es cierto que la ${L} habla de una de las partes, pero`,
    RVP2: L => `Es cierto que la ${L} va primero en la hoja, pero`,
  };
  const noAbre = (tx, j, cod) => { const n = tx.o[j].nec[0], L = lab(tx, j); return `${INTRO_ABRE[cod](L, n)} «${n.w}» retoma «${n.r}», de la ${lab(tx, n.a)}: no puede abrir.`; };
  // Por qué una oración no cierra: otra la retoma después.
  const INTRO_CIERRA = {
    RVP5: L => `Es cierto que la ${L} da una consecuencia, pero`, RVP6: L => `Es cierto que la ${L} cuenta algo del tema, pero`,
    RVP2: L => `Es cierto que la ${L} va al final de la hoja, pero`, RV38: L => `Es cierto que la ${L} presenta el tema, pero`,
  };
  function noCierra(tx, j, cod) {
    let m = -1, q = -1;
    tx.o.forEach((s, k) => s.nec.forEach((n, i) => { if (n.a === j && m < 0) { m = k; q = i; } }));
    if (m < 0) falla(`${tx.titulo}: nadie retoma la ${j}`);
    const n = tx.o[m].nec[q];
    return `${INTRO_CIERRA[cod](lab(tx, j))} la ${lab(tx, m)} la retoma después: «${n.w}» ${VERBO[n.k]} «${n.r}».`;
  }
  // Un caso de «Ahora tú» o de la práctica. A = { tx, tipo, malos | cods, pregunta? }:
  //   tipo 'orden': opciones = órdenes; A.malos = [[operación, código]].
  //   tipo 'abre' | 'cierra' | 'despues': opciones = «La k»; A.cods = { j: código } (j: índice de la oración).
  function casoDe(A) {
    const tx = A.tx, c = correcto(tx);
    if (A.tipo === 'orden') {
      const ms = desempatar(tx, malos(tx, A.malos), true);
      const ls = c.slice(1).map(j => { const n = tx.o[j].nec[tx.o[j].nec.length - 1]; return `«${n.w}» ${VERBO[n.k]} «${n.r}»`; });
      return { pregunta: A.pregunta || '¿Cuál es el orden correcto del texto?', ok: sec(tx, c), ms: ms.map(m => [sec(tx, m.orden), m.cod, m.si]),
        por: `La ${lab(tx, 0)} abre, porque no retoma nada. ${ls.join('; ')}.` };
    }
    const Ls = j => `La ${lab(tx, j)}`;
    const cods = Object.entries(A.cods || {}).map(([j, cod]) => [Number(j), cod]);
    if (A.tipo === 'abre') return { pregunta: A.pregunta || '¿Con qué oración empieza el texto?', ok: Ls(0), ms: cods.map(([j, cod]) => [Ls(j), cod, noAbre(tx, j, cod)]),
      por: `La ${lab(tx, 0)} no retoma nada de las otras; cada una de las demás retoma algo que va antes.` };
    if (A.tipo === 'cierra') { const u = c[c.length - 1], n = tx.o[u].nec[0];
      return { pregunta: A.pregunta || '¿Con qué oración termina el texto?', ok: Ls(u), ms: cods.map(([j, cod]) => [Ls(j), cod, noCierra(tx, j, cod)]),
        por: `La ${lab(tx, u)} recoge lo dicho: «${n.w}» ${VERBO[n.k]} «${n.r}», y ninguna la retoma después.` }; }
    if (A.tipo === 'despues') { const x = A.tras, y = x + 1, n = tx.o[y].nec.find(m => m.a === x);
      return { pregunta: A.pregunta || `¿Qué oración va justo después de la ${lab(tx, x)}?`, ok: Ls(y), ms: cods.map(([j, cod]) => [Ls(j), cod, A.si[j]]),
        por: `«${n.w}» ${VERBO[n.k]} «${n.r}»: la ${lab(tx, y)} va justo después de la ${lab(tx, x)}.` }; }
    if (A.tipo === 'ubicar') {
      // Dónde va una oración suelta (la de «por eso»): las demás van numeradas 1, 2… en su orden y ella, debajo.
      const otras = c.filter(j => j !== A.j), n = tx.o[A.j].nec[0], k = otras.indexOf(n.a) + 1;
      if (!n.justo || otras[k] !== A.j + 1) falla(`${tx.titulo}: ubicar`);
      return { pregunta: A.pregunta || `¿Dónde va la oración «${tx.o[A.j].t}»?`, ok: `Entre la ${k} y la ${k + 1}`, ms: A.ms,
        por: `«${n.w}» enlaza con la oración que tiene justo antes, y su causa es «${n.r}», de la ${k}.`,
        sop: num => ({ soporte: 'simulacro', numero: num, hojas: [{ id: 'h', titulo: tx.titulo, oraciones: otras.map((j, q) => ({ id: `h${q + 1}`, num: String(q + 1), t: tx.o[j].t })) },
          { id: 'f', titulo: 'Falta ubicar', oraciones: [{ id: 'h0', num: '–', t: tx.o[A.j].t }] }], pregunta: null, alternativas: [] }),
        marcas: { h0: 'f', [`h${k}`]: 'i' } };
    }
    return falla(`tipo ${A.tipo}`);
  }
  // «Ahora tú»: la hoja trae el texto; las opciones son los botones. La solución marca lo que decide.
  const ahoraDe = (lista, base, s, datos) => {
    const A = lista[s % lista.length], C = casoDe(A), num = base + (s % lista.length), sop = C.sop ? C.sop(num) : simTx(num, A.tx);
    return {
      pregunta: C.pregunta, datos: A.tipo === 'orden' ? datos : sinOrden(datos),
      dibujo: { datos: sop, estado: {} },
      opciones: opciones(C.ok, voltear(C.ms, s)),
      solucion: { texto: C.por, ecuacion: [justo(C.ok)], dibujo: { datos: sop, estado: { marcas: C.marcas || marcasDe(A.tx, 'h', 'i') } } },
    };
  };
  // Los órdenes A–E de una hoja: la correcta en la letra L y cuatro incorrectos (specs) en las demás.
  // abre = false solo en la hoja del juego de la idea 5, que enseña justo eso: dos órdenes empiezan bien.
  function altsDe(tx, L, specs, abre = true) {
    const ms = desempatar(tx, malos(tx, specs), false, abre), k = LETRAS.indexOf(L), alts = [];
    let i = 0;
    for (let p = 0; p < 5; p++) alts.push(p === k ? { orden: correcto(tx), L: LETRAS[p] } : Object.assign({ L: LETRAS[p] }, ms[i++]));
    return alts;
  }
  const STD5 = [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']];
  // Las explicaciones de los incorrectos de una hoja, por letra, en grupos de dos (cada renglón ≤ 30 palabras).
  // Si el orden no empieza con la que abre, se dice eso (es lo primero que se mira); si no, el primer enlace que rompe.
  // Se nombra la palabra que retoma y lo que retoma (lector en frío, 1 dic: sin la palabra, no se veía qué pedía antes).
  const razonAlt = (tx, a) => { const n = tx.o[a.orden[0]].nec[0]; return a.orden[0] !== 0 ? `empieza con la ${lab(tx, a.orden[0])}: «${n.w}» necesita antes «${n.r}»` : rompe(a.falta); };
  // Los que fallan por lo mismo van juntos: «A, B y D empiezan con la 1, que necesita antes…».
  const malasDe = (tx, alts) => {
    const grupos = [];
    for (const a of alts.filter(x => x.cod)) {
      const r = razonAlt(tx, a), g = grupos.find(x => x.r === r);
      if (g) g.Ls.push(a.L); else grupos.push({ r, Ls: [a.L] });
    }
    return grupos.map(({ r, Ls }) => {
      const letras = Ls.flatMap((L, k) => (k === 0 ? [mala(L)] : [k === Ls.length - 1 ? ' y ' : ', ', mala(L)]));
      const verbo = Ls.length > 1 ? r.replace(/^empieza/, 'empiezan').replace(/^deja/, 'dejan').replace(/^separa/, 'separan').replace(/que necesita/, 'que necesita') : r;
      return [...letras, ` ${verbo}`];
    });
  };
  const juntar = xs => xs.flatMap((x, k) => (k ? ['; ', ...x] : x)).concat('.');
  // «Así se resuelve»: el enunciado, los datos y la respuesta, armados igual en las cinco ideas.
  function resuelveDe(R, regla, datos) {
    const tx = R.tx, alts = altsDe(tx, R.L, R.malos || STD5), sop = simTx(R.n, tx, alts.map(a => sec(tx, a.orden)));
    const n1 = tx.o[1].nec[0], ms = malasDe(tx, alts);
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ¿Cuál es el orden correcto del texto «${tx.titulo}»?`,
      datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', sec(tx, correcto(tx))],
      pasos: [
        { tipo: 'pide', texto: `Piden el orden de las cinco oraciones de «${tx.titulo}».` },
        { tipo: 'datos', texto: [`La ${lab(tx, 0)} no retoma nada, y `, cubre(`«${n1.w}»`), ` (la ${lab(tx, 1)}) ${VERBO[n1.k]} `, cubre(`«${n1.r}»`), '.'] },
        { tipo: 'regla', texto: regla },
        { tipo: 'aplica', texto: juntar(ms) },
        { tipo: 'aplica', texto: [buena(R.L), ': ', justo(sec(tx, correcto(tx))), ' cumple todos los enlaces.'],
          dibujo: { datos: sop, estado: { marcas: Object.assign(marcasDe(tx, 'h', 'i'), { [R.L]: 'f' }), tachar: alts.filter(a => a.cod).map(a => a.L) } } },
        { tipo: 'sentido', texto: `Relee en ese orden: ${correcto(tx).map(j => `«${tx.o[j].t.split(' ').slice(0, 3).join(' ').replace(/[,.:]$/, '')}…»`).join(', ')}.` },
      ],
    };
  }
  // Ejemplos resueltos. Q = { n, t (título), tx, tipo, … }. Nivel 1: abre, cierra, antes (a, b) o despues (x).
  // Nivel 2: orden de cuatro. Nivel 3: hoja de simulacro con la correcta en la letra L.
  function ejemplo(nivel, titulo, tx, tipo, arg, datos) {
    const c = correcto(tx), Ls = j => `La ${lab(tx, j)}`;
    // Datos: la línea de cómo se escribe un orden va solo donde la respuesta es un orden (lector en frío, 1 dic: el
    // recuadro era idéntico en todas las tarjetas de una idea).
    const base = { nivel, titulo, datos: ['orden', 'tres', 'examen'].includes(tipo) ? datos : sinOrden(datos) };
    if (tipo === 'abre') {
      const m = tx.o.findIndex(s => s.nec.some(n => n.a === 0)), n = tx.o[m].nec.find(x => x.a === 0);
      return Object.assign(base, { enunciado: `En «${tx.titulo}», ¿con qué oración empieza el texto?`, figura: fig(figTx(tx)),
        solucion: [{ texto: [cubre(Ls(0)), ' no retoma nada de las otras oraciones.'] }, { texto: [...enlace(tx, m, n), ': va después.'] }],
        respuesta: [justo(Ls(0))] });
    }
    if (tipo === 'cierra') {
      const u = c[c.length - 1], n = tx.o[u].nec[0];
      return Object.assign(base, { enunciado: `En «${tx.titulo}», ¿con qué oración termina el texto?`, figura: fig(figTx(tx)),
        solucion: [{ texto: [...enlace(tx, u, n), '.'] }, { texto: [`Ninguna oración retoma la ${lab(tx, u)}: es la que cierra.`] }],
        respuesta: [justo(Ls(u))] });
    }
    if (tipo === 'antes' || tipo === 'despues') {
      const [x, y] = tipo === 'antes' ? arg : [arg, arg + 1], n = tx.o[y].nec.find(m => m.a === x);
      if (!n) falla(`${tx.titulo}: la ${y} no retoma la ${x}`);
      const [p1, p2] = [lab(tx, x), lab(tx, y)].sort((a, b) => a - b);
      const pide = tipo === 'antes' ? `En «${tx.titulo}», ¿qué oración va antes: la ${p1} o la ${p2}?` : `En «${tx.titulo}», ¿qué oración va justo después de la ${lab(tx, x)}?`;
      return Object.assign(base, { enunciado: pide, figura: fig(figTx(tx)),
        solucion: [{ texto: [...enlace(tx, y, n), '.'] }, { texto: [tipo === 'antes' ? `Lo retomado va antes: la ${lab(tx, x)} va antes que la ${lab(tx, y)}.` : `Por eso, la ${lab(tx, y)} va justo después de la ${lab(tx, x)}.`] }],
        respuesta: [justo(tipo === 'antes' ? Ls(x) : Ls(y))] });
    }
    if (tipo === 'orden') {
      const ls = c.slice(1).map(j => enlace(tx, j, tx.o[j].nec[tx.o[j].nec.length - 1]));
      return Object.assign(base, { enunciado: `¿Cuál es el orden correcto de las cuatro oraciones de «${tx.titulo}»?`, figura: fig(figTx(tx)),
        solucion: [{ texto: [cubre(Ls(0)), ' abre: no retoma nada.'] }, { texto: juntar(ls.slice(0, 2)) }, { texto: juntar(ls.slice(2)) }],
        respuesta: [justo(sec(tx, c))] });
    }
    if (tipo === 'tres') {
      // Idea 5, nivel 2: tres órdenes escritos en el enunciado; la correcta en el lugar arg.lugar.
      const ms = malos(tx, arg.malos), ords = ms.map(m => sec(tx, m.orden));
      ords.splice(arg.lugar, 0, sec(tx, c));
      return Object.assign(base, { enunciado: `En «${tx.titulo}», ¿cuál de estos órdenes es el correcto: «${ords[0]}», «${ords[1]}» o «${ords[2]}»?`, figura: fig(figTx(tx)),
        solucion: [{ texto: juntar(ms.map(m => [prop(`«${sec(tx, m.orden)}»`), ` ${razonAlt(tx, m)}`])) }, { texto: [`El que queda, `, justo(`«${sec(tx, c)}»`), ', cumple todos los enlaces.'] }],
        respuesta: [justo(`«${sec(tx, c)}»`)] });
    }
    if (tipo === 'examen') {
      const { num, L, specs } = arg, alts = altsDe(tx, L, specs || STD5), ms = malasDe(tx, alts);
      return Object.assign(base, { enunciado: `Pregunta ${num} del simulacro. ¿Cuál es el orden correcto de «${tx.titulo}»?`,
        figura: fig(simTx(num, tx, alts.map(a => sec(tx, a.orden)))),
        solucion: [{ texto: [cubre(Ls(0)), ' abre, porque no retoma nada.'] }, ...[ms.slice(0, 2), ms.slice(2)].filter(x => x.length).map(x => ({ texto: juntar(x) })),
          { texto: [buena(L), ': ', justo(sec(tx, c)), ' cumple todos los enlaces.'] }],
        respuesta: [buena(L), ': ', sec(tx, c)] });
    }
    return falla(`ejemplo de tipo ${tipo}`);
  }

  // ---------- El juego de ordenar (ideas 1 a 4): cuatro oraciones que se arrastran por su número ----------
  // El control «Orden n.º» (1 a 24) recorre las 24 órdenes con − y + (teclado y lector de pantalla); el arrastre deja la
  // oración en el renglón donde se suelta. Lo que falta lo calcula `faltas`, el mismo motor de los ejercicios.
  function juegoOrden(tx, J) {
    const P4 = PERMS[4];
    const orden = val => P4[val.n - 1].map(p => tx.vista[p]);
    const datos = val => figTx(tx, orden(val));
    const estado = val => {
      const o = orden(val), r = rotas(tx, o), marcas = {};
      o.forEach(j => { marcas[`s${lab(tx, j)}`] = r.length ? (r.includes(j) ? 'o' : 'i') : 'f'; });
      return { marcas };
    };
    const lectura = val => {
      const f = faltas(tx, orden(val))[0];
      return f ? [prop(`La ${lab(tx, f.j)}`), ` ${rompe(f)}`] : [justo(J.listo)];
    };
    const indice = pos => P4.findIndex(p => p.join() === pos.join()) + 1;
    const juego = {
      consigna: J.consigna, mision: { texto: J.mision, logrado: val => !rotas(tx, orden(val)).length, bien: J.bien }, voz: J.voz,
      leyenda: [{ s: prop('naranja'), t: J.naranja || 'oración sin lo que retoma' }, { s: cubre('turquesa'), t: 'oración que ya tiene lo suyo antes' }, { s: justo('violeta'), t: 'todo en orden' }],
      controles: [{ id: 'n', etiqueta: 'Orden n.º', min: 1, max: 24, paso: 1, inicio: 1, decimales: 0, unidad: 'de 24' }],
      dibujo: val => ({ datos: datos(val), estado: estado(val) }),
      lectura, minimo: 3,
      // Agarra una oración por su número y suéltala en otro renglón: cae en el más cercano al dedo.
      arrastres: [1, 2, 3, 4].map(L => ({
        id: `oracion-${L}`, etiqueta: `oración ${L} del texto`, color: 'c-i',
        donde: val => RV().ancla(datos(val), `s${L}`),
        mover: (pt, val) => {
          const pos = P4[val.n - 1].slice(), d = datos(val);
          const ys = pos.map(p => RV().ancla(d, `s${p + 1}`).y);
          const r = ys.reduce((m, y, k) => (Math.abs(y - pt.y) < Math.abs(ys[m] - pt.y) ? k : m), 0);
          const nueva = pos.filter(p => p !== L - 1);
          nueva.splice(r, 0, L - 1);
          return { n: indice(nueva) };
        },
      })),
    };
    // Para los retos de las mesas del laboratorio (no se enumera: el lector no lo ve como un campo del juego).
    Object.defineProperty(juego, '_orden', { value: orden });
    return juego;
  }
  // Una oración escrita a mano en trozos (para las figuras de Predice y Mira): «[a:…]» es un trozo que se puede marcar.
  function oracion(id, num, plantilla) {
    const frags = [];
    let k = 0;
    for (const m of plantilla.split(/(\[[a-z]:[^\]]+\])/)) {
      const e = m.match(/^\[([a-z]):([^\]]+)\]$/);
      if (e) frags.push({ id: `${id}${e[1]}`, t: e[2] });
      else if (m.trim()) frags.push({ id: `${id}t${k++}`, t: m.trim() });
    }
    return { id, num: String(num), t: plantilla.replace(/\[([a-z]):([^\]]+)\]/g, '$2'), frags };
  }

  // ---------- Idea 1: qué abre y qué retoma (conserva su id; etapa 10) ----------
  // Cambia: el orden de las cuatro oraciones del folleto. Permanece: las oraciones y sus números. Progresa: de un orden
  // con oraciones que retoman algo que todavía no aparece a uno en que cada una tiene antes lo suyo. Se reserva: otras
  // formas de retomar (un «por eso», algo callado, «esta región») y la fecha más antigua que no abre (predicción). Debe
  // verse: que la oración que abre no retoma nada.
  // Objeto de la primera pantalla: el folleto del vivero municipal de Juliaca sobre la queñua (el vivero, para los vecinos).
  // Colores: la oración sin lo que retoma, o; la que ya lo tiene, i; el folleto ordenado, f.
  // Códigos: RV28 (la que retoma va antes), RV37 (abre con lo que parece general y retoma), RV29 (abre con la fecha más
  // antigua), RVP2 (el orden de la hoja), RVP3 (empieza bien y rompe después), RVP8 (abre lo más general aunque retome).
  const M_JUL = ['folleto', 'Folleto del vivero municipal de Juliaca', 'el vivero municipal', 'los vecinos'];
  const QUENUA = T('La queñua', [
    'La queñua es un árbol de las alturas de los Andes.',
    ['Su corteza tiene muchas capas delgadas, como papel.', 0, 'Su corteza', 'La queñua'],
    ['Esas capas guardan el calor del tronco en las heladas.', 1, 'Esas capas', 'muchas capas delgadas'],
    ['Gracias a esa protección, crece donde casi no hay árboles.', 2, 'esa protección', 'guardan el calor'],
  ], [2, 0, 3, 1], M_JUL);
  const JUEGO_1 = juegoOrden(QUENUA, {
    consigna: 'El vivero de Juliaca escribió un folleto sobre la queñua, pero sus oraciones quedaron desordenadas.',
    mision: 'Ordena el folleto para que ninguna oración quede sin lo que retoma.',
    bien: 'Cada oración tiene antes lo que retoma, y la que abre no retoma nada.',
    voz: '¿Qué oración se entiende sin que haya nada antes?',
    listo: 'Ninguna queda sin lo que retoma',
  });

  // La predicción: el mural del cuy. Otras formas de retomar que el juego no mostró: «por eso», lo callado y «esta
  // región», y una fecha antigua. Cuatro órdenes cumplen después de la 3; se pregunta solo cuál abre.
  const CUY1 = (marcas, abre) => ({ datos: papel('mural', 'Periódico mural de 5.º A', 'El cuy', 'el equipo de Ciencias', 'todo el colegio', [
    oracion('c1', 1, '[p:Por eso], criarlo en casa cuesta poco.'),
    oracion('c2', 2, '[q:Este animal] crece rápido y come restos de verduras.'),
    oracion('c3', 3, '[a:El cuy] es un animal pequeño que se cría en muchas casas de [b:los Andes].'),
    oracion('c4', 4, 'Hace miles de años [r:ya se criaba] en [s:esta región].'),
  ]), estado: marcas ? Object.assign({ marcas }, abre ? {} : {}) : {} });

  // Los Datos de la idea (contrato, punto 13): qué es retomar, dónde va lo retomado y cómo se escribe un orden. El mismo
  // recuadro en todos los ejercicios de la idea (auditoría de Cohesión).
  const D_RETOMA = 'Retomar: volver a nombrar algo ya dicho con «su», «este», otro nombre, callándolo o con un conector.';
  const D_ANTES = 'Lo que una oración retoma tiene que aparecer antes en el texto.';
  const D_ABRE = 'Puede abrir el texto la oración que no retoma nada de las otras.';
  const D_ORDEN = 'Un orden se escribe con los números de las oraciones: 3 – 1 – 2.';
  const D_IDEA1 = [D_RETOMA, D_ANTES, D_ABRE, D_ORDEN];
  const REGLA1 = 'Abre la oración que no retoma nada; cada oración que retoma algo va después de lo que retoma.';

  // «Así se resuelve»: cuatro hojas de cinco oraciones; la buena en C, A, E y B (en la unidad, cada letra cuatro veces
  // en las 20 hojas). Revisado aparte (rev/revisa.js): la clave de cada hoja, escrita leyendo el texto.
  const M_SIM = null;
  const RESUELVE_1 = [
    { n: 9, L: 'C', tx: T('El lago Titicaca', [
      'El Titicaca es un lago grande que comparten el Perú y Bolivia.',
      ['En sus orillas crece la totora.', 0, 'En sus orillas', 'El Titicaca'],
      ['Con esa planta, los uros arman sus islas flotantes.', 1, 'esa planta', 'la totora'],
      ['Sobre ellas levantan casas, también de totora.', 2, 'Sobre ellas', 'sus islas flotantes'],
      ['Esas casas se ven desde las lanchas que llegan de Puno.', 3, 'Esas casas', 'levantan casas'],
    ], [2, 1, 4, 0, 3], M_SIM) },
    { n: 10, L: 'A', tx: T('La alpaca', [
      'La alpaca es un animal de la puna, pariente de la llama.',
      ['Su fibra es suave y abriga mucho.', 0, 'Su fibra', 'La alpaca'],
      ['Con ella, las tejedoras de Puno hacen chompas y chalinas.', 1, 'Con ella', 'Su fibra'],
      ['Esas prendas se venden en las ferias de la ciudad.', 2, 'Esas prendas', 'chompas y chalinas'],
      ['Muchos turistas las compran como recuerdo del viaje.', 3, 'las compran', 'Esas prendas'],
    ], [4, 2, 1, 3, 0], M_SIM) },
    { n: 11, L: 'E', tx: T('El huerto del colegio', [
      'El colegio de Ayaviri tiene un huerto detrás de la cancha.',
      ['En él, los alumnos de 3.º siembran habas y papas.', 0, 'En él', 'un huerto'],
      ['Esas plantas necesitan agua dos veces por semana.', 1, 'Esas plantas', 'habas y papas'],
      ['Para regarlas, el auxiliar abre un caño junto al huerto.', 2, 'Para regarlas', 'Esas plantas'],
      ['Ese caño se cierra cuando termina el riego.', 3, 'Ese caño', 'un caño'],
    ], [3, 4, 0, 1, 2], M_SIM) },
    { n: 12, L: 'B', tx: T('El charango', [
      'El charango es un instrumento andino de diez cuerdas.',
      ['Su caja suele ser de madera.', 0, 'Su caja', 'El charango'],
      ['Sobre esa caja van las cuerdas, en cinco pares.', 1, 'esa caja', 'Su caja'],
      ['Esos pares se tocan rasgueando con los dedos.', 2, 'Esos pares', 'cinco pares'],
      ['Así suenan los huainos en las fiestas de Puno.', 3, 'Así', 'rasgueando con los dedos'],
    ], [2, 0, 1, 4, 3], M_SIM) },
  ];

  // «Ahora tú»: seis casos; cada parte de la regla (la que abre, con distintas formas de retomar; el orden entero de
  // cuatro y de cinco). Dos incorrectas no comparten código. Ningún texto es de «Así se resuelve» ni de los ejemplos.
  const AHORA_1 = [
    { tipo: 'abre', tx: T('El ichu', [
      'El ichu es una paja que crece en las alturas de los Andes.',
      ['Esta paja es muy útil para la gente del campo.', 0, 'Esta paja', 'El ichu'],
      ['Con sus tallos se techan muchas casas.', 1, 'sus tallos', 'Esta paja'],
      ['Por eso, en la puna se cuida que el ichu no se queme.', 2, 'Por eso', 'se techan muchas casas', 'c', 'justo'],
    ], [2, 3, 1, 0]), cods: { 1: 'RVP8', 2: 'RV28', 3: 'RV37' } },
    { tipo: 'orden', tx: T('La biblioteca del barrio', [
      'Los vecinos de un barrio de Juliaca abrieron una biblioteca.',
      ['Para llenarla, cada familia donó dos libros.', 0, 'Para llenarla', 'una biblioteca'],
      ['Esos libros se ordenaron en estantes de madera.', 1, 'Esos libros', 'dos libros'],
      ['Los estantes los hizo un carpintero del barrio, sin cobrar.', 2, 'Los estantes', 'estantes de madera'],
    ], [3, 0, 2, 1]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'abre', tx: T('El colegio de Lampa', [
      'El colegio San Isidro de Lampa es uno de los más antiguos de la provincia.',
      ['Se fundó en 1920, en una casona de adobe.', 0, 'Se fundó', 'El colegio San Isidro'],
      ['Esa casona todavía se usa para las clases de 1.º.', 1, 'Esa casona', 'una casona de adobe'],
      ['Por eso, sus paredes se pintan cada año.', 2, 'Por eso', 'todavía se usa', 'c', 'justo'],
    ], [3, 2, 0, 1]), cods: { 1: 'RV29', 2: 'RV28', 3: 'RV37' } },
    { tipo: 'orden', tx: T('La bicicleta de Rosa', [
      'Rosa recibió una bicicleta usada por su cumpleaños.',
      // Anuncia primero la llanta: así el orden de las partes no admite la otra lectura (auditoría, 1 dic).
      ['Tenía una llanta pinchada y le faltaba el asiento.', 0, 'Tenía una llanta', 'una bicicleta usada'],
      ['La llanta la parchó ella misma, con un parche de jebe.', 1, 'La llanta', 'una llanta pinchada'],
      ['Su papá, por su parte, le consiguió el asiento en el mercado.', [[2, 'por su parte', 'ella misma'], [1, 'el asiento', 'el asiento']]],
    ], [2, 3, 0, 1]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.hoja, 'RVP2'], [OP.cambia(2, 3), 'RVP3']] },
    { tipo: 'orden', tx: T('La olla común', [
      'En el barrio, las vecinas organizaron una olla común.',
      ['Cada una aporta lo que puede: papa, arroz o leña.', 0, 'Cada una', 'las vecinas'],
      ['Con esos alimentos cocinan en el local comunal.', 1, 'esos alimentos', 'papa, arroz'],
      ['Allí almuerzan juntas unas treinta familias.', 2, 'Allí', 'el local comunal'],
    ], [1, 3, 0, 2]), malos: [[OP.ultimoPrimero, 'RV37'], [OP.cambia(2, 3), 'RVP3'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('El cóndor', [
      'El cóndor andino es una de las aves voladoras más grandes del mundo.',
      ['Sus alas abiertas pueden medir más de tres metros.', 0, 'Sus alas', 'El cóndor andino'],
      ['Con ellas planea horas sin aletear.', 1, 'Con ellas', 'Sus alas'],
      ['Así gasta poca energía mientras busca alimento.', 2, 'Así', 'planea horas sin aletear'],
      ['Ese alimento son, sobre todo, animales muertos.', 3, 'Ese alimento', 'busca alimento'],
    ], [2, 4, 0, 3, 1]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.cambia(3, 4), 'RVP3'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] },
  ];

  // Ejemplos resueltos de la idea 1. La figura es el texto en su soporte, sin marcas. Nivel 1: un paso (¿cuál abre?,
  // ¿cuál va antes?). Nivel 2: el orden de cuatro. Nivel 3: la hoja de simulacro con cinco órdenes; las correctas son
  // A, B, C, D y E. Revisado aparte (rev/revisa.js): la clave de cada uno, escrita leyendo el texto.
  const M = (s, l, de, para) => [s, l, de, para];
  const EJEMPLOS_1 = [
    ejemplo(1, 'Las papas nativas', T('Las papas nativas', [
      'En Puno se cultivan muchas variedades de papa nativa.',
      ['Una de ellas es la papa amarga, que aguanta las heladas.', 0, 'Una de ellas', 'muchas variedades'],
      ['Con esa papa se hace el chuño.', 1, 'esa papa', 'la papa amarga'],
    ], [2, 0, 1], M('cuaderno', 'Cuaderno de Ciencias de Mario', 'Mario', 'su exposición')), 'abre', null, D_IDEA1),
    ejemplo(1, 'La plaza de Juli', T('La plaza de Juli', [
      'La plaza de Juli tiene una pileta de piedra en el centro.',
      ['A su alrededor hay bancas y molles.', 0, 'A su alrededor', 'una pileta de piedra'],
      ['En esas bancas descansan los abuelos por la tarde.', 1, 'esas bancas', 'bancas'],
    ], [1, 2, 0], M('cartel', 'Cartel de la municipalidad de Juli', 'la municipalidad', 'los visitantes')), 'abre', null, D_IDEA1),
    ejemplo(1, 'El reloj de la torre', T('El reloj de la torre', [
      'La municipalidad de Azángaro tiene un reloj en su torre.',
      ['Lo instalaron en 1950.', 0, 'Lo instalaron', 'un reloj'],
      ['Desde entonces, marca la hora a todo el pueblo.', 1, 'Desde entonces', 'en 1950', 't'],
    ], [0, 2, 1], M('mural', 'Periódico mural de 4.º B', 'el equipo de Historia', 'todo el colegio')), 'abre', null, D_IDEA1),
    ejemplo(1, 'Las truchas del lago', T('Las truchas del lago', [
      'La trucha se cría en jaulas dentro del lago.',
      ['Allí la alimentan con comida especial.', 0, 'Allí', 'jaulas dentro del lago'],
      ['Con esa comida, crece rápido y se vende en pocos meses.', 1, 'esa comida', 'comida especial'],
    ], [2, 0, 1], M('folleto', 'Folleto de una piscigranja de Chucuito', 'la piscigranja', 'los compradores')), 'antes', [1, 2], D_IDEA1),
    ejemplo(1, 'El paradero', T('El paradero', [
      'Frente al colegio hay un paradero de combis.',
      ['En él esperan los alumnos al salir de clases.', 0, 'En él', 'un paradero'],
      ['Por eso, a la una de la tarde se llena de gente.', 1, 'Por eso', 'esperan los alumnos', 'c', 'justo'],
    ], [1, 2, 0], M('cuaderno', 'Cuaderno de Comunicación de Ana', 'Ana', 'su descripción del barrio')), 'antes', [1, 2], D_IDEA1),

    ejemplo(2, 'El agua hervida', T('El agua hervida', [
      'En la posta de Cabana recomiendan hervir el agua para tomar.',
      ['Al hervirla, mueren muchos microbios.', 0, 'Al hervirla', 'hervir el agua'],
      ['Esos microbios causan dolores de estómago.', 1, 'Esos microbios', 'muchos microbios'],
      ['Por eso, el agua hervida cuida la salud de la familia.', 2, 'Por eso', 'causan dolores', 'c', 'justo'],
    ], [3, 1, 0, 2], M('puerta', 'Puerta de la posta de Cabana', 'la posta', 'las familias')), 'orden', null, D_IDEA1),
    ejemplo(2, 'El cuaderno perdido', T('El cuaderno perdido', [
      'Luis perdió su cuaderno de Matemática en el patio.',
      ['Una compañera lo encontró junto a la cancha.', 0, 'lo encontró', 'su cuaderno'],
      ['Ella lo llevó a la dirección.', 1, 'Ella', 'Una compañera'],
      ['Allí, Luis lo recogió al día siguiente.', 2, 'Allí', 'la dirección'],
    ], [1, 3, 0, 2], M('mensaje', 'Grupo de 5.º A', 'la delegada', 'sus compañeros')), 'orden', null, D_IDEA1),
    ejemplo(2, 'Los turrones de kiwicha', T('Los turrones de kiwicha', [
      'La kiwicha es un grano andino muy pequeño.',
      ['Sus semillas se tuestan hasta que revientan.', 0, 'Sus semillas', 'La kiwicha'],
      ['Así reventadas, se mezclan con miel para hacer turrones.', 1, 'Así reventadas', 'revientan'],
      ['Esos turrones se venden en las ferias de Puno.', 2, 'Esos turrones', 'turrones'],
    ], [3, 2, 1, 0], M('folleto', 'Folleto de la feria de Puno', 'una asociación de productores', 'los visitantes')), 'orden', null, D_IDEA1),
    ejemplo(2, 'El agua de los nevados', T('El agua de los nevados', [
      'La cordillera de Carabaya tiene nevados que se ven desde lejos.',
      ['Su nieve se derrite poco a poco en los meses de calor.', 0, 'Su nieve', 'nevados'],
      ['Esa agua baja por los ríos hacia los pueblos.', 1, 'Esa agua', 'se derrite'],
      ['Allí, las familias la usan para regar sus chacras.', 2, 'Allí', 'los pueblos'],
    ], [2, 3, 0, 1], M('cuaderno', 'Cuaderno de Geografía de Elsa', 'Elsa', 'su exposición')), 'orden', null, D_IDEA1),
    ejemplo(2, 'La radio de Vilque', T('La radio de Vilque', [
      'La comunidad de Vilque tiene una radio propia.',
      ['Sus programas se escuchan en quechua y en castellano.', 0, 'Sus programas', 'una radio propia'],
      ['En el de la mañana se dan los avisos de la comunidad.', 1, 'En el de la mañana', 'Sus programas'],
      ['Esos avisos dicen cuándo hay faena o asamblea.', 2, 'Esos avisos', 'los avisos'],
    ], [0, 3, 2, 1], M('mural', 'Mural del local comunal de Vilque', 'la directiva', 'los comuneros')), 'orden', null, D_IDEA1),

    ejemplo(3, 'Los andenes', T('Los andenes', [
      'Los andenes son terrazas de cultivo construidas en las laderas.',
      ['Estas terrazas frenan el agua de la lluvia.', 0, 'Estas terrazas', 'terrazas de cultivo'],
      ['Así, la tierra no se va cerro abajo.', 1, 'Así', 'frenan el agua'],
      ['Además, sus muros de piedra guardan el calor del día.', 2, 'Además', 'la tierra no se va'],
      ['Gracias a ese calor, las plantas resisten mejor las noches frías.', 3, 'ese calor', 'el calor del día'],
    ], [2, 4, 0, 1, 3]), 'examen', { num: 21, L: 'A' }, D_IDEA1),
    ejemplo(3, 'El puerto de Puno', T('El puerto de Puno', [
      'El puerto de Puno queda a orillas del lago Titicaca.',
      ['De él salen lanchas hacia las islas cada mañana.', 0, 'De él', 'El puerto de Puno'],
      ['La más visitada de esas islas es Taquile.', 1, 'esas islas', 'las islas'],
      ['Sus tejidos son conocidos en todo el mundo.', 2, 'Sus tejidos', 'Taquile'],
      ['Por eso, muchos turistas compran ahí chalecos y fajas.', 3, 'Por eso', 'son conocidos', 'c', 'justo'],
    ], [2, 0, 3, 4, 1]), 'examen', { num: 22, L: 'B' }, D_IDEA1),
    ejemplo(3, 'La pollada de la promoción', T('La pollada de la promoción', [
      'La promoción 2026 organizó una pollada para su viaje de fin de año.',
      ['Para prepararla, cada alumno vendió diez tarjetas.', 0, 'Para prepararla', 'una pollada'],
      ['Con lo que juntaron, compraron los pollos y el carbón.', 1, 'lo que juntaron', 'vendió diez tarjetas'],
      ['El sábado, los padres los asaron en el patio del colegio.', 2, 'los asaron', 'los pollos'],
      ['Lo que se ganó ese día se guardó para el viaje.', 3, 'ese día', 'El sábado'],
    ], [3, 2, 0, 4, 1]), 'examen', { num: 23, L: 'C' }, D_IDEA1),
    ejemplo(3, 'Las chullpas de Sillustani', T('Las chullpas de Sillustani', [
      'En Sillustani, cerca de Puno, hay torres de piedra llamadas chullpas.',
      ['Esas torres eran tumbas de personas importantes.', 0, 'Esas torres', 'torres de piedra'],
      ['La más alta mide unos doce metros.', 1, 'La más alta', 'Esas torres'],
      ['Para levantarla, se tallaron bloques de piedra muy exactos.', 2, 'Para levantarla', 'La más alta'],
      ['Esos bloques encajan sin mezcla entre ellos.', 3, 'Esos bloques', 'bloques de piedra'],
    ], [3, 0, 4, 1, 2]), 'examen', { num: 24, L: 'D' }, D_IDEA1),
    ejemplo(3, 'El tren a Cusco', T('El tren a Cusco', [
      'Un tren une Puno con Cusco a través del altiplano.',
      ['El viaje dura unas diez horas.', 0, 'El viaje', 'Un tren une'],
      ['A mitad de camino, el tren se detiene en La Raya.', 1, 'A mitad de camino', 'El viaje'],
      ['Ese lugar está a más de cuatro mil metros de altura.', 2, 'Ese lugar', 'La Raya'],
      ['Desde esa altura, los pasajeros ven los nevados de cerca.', 3, 'Desde esa altura', 'cuatro mil metros'],
    ], [1, 3, 0, 2, 4]), 'examen', { num: 25, L: 'E' }, D_IDEA1),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k): la sigla retoma el nombre completo, así que el nombre va antes.
  // Verificado (1 dic, búsqueda web; la página de la RAE no se pudo abrir desde la sesión): el Diccionario panhispánico
  // de dudas, «sigla», recomienda escribir la forma completa la primera vez que la sigla aparece en un texto, salvo que
  // sea muy conocida; la Ortografía (2010, cap. V) da las dos formas: el nombre con la sigla entre paréntesis, o al revés.
  const MUNDO_1 = {
    hecho: 'Una sigla nueva se explica la primera vez',
    parrafos: [
      'La Real Academia Española recomienda que, la primera vez que un texto usa una sigla poco conocida, escriba también su nombre completo, al lado y entre paréntesis. Se puede poner la sigla y después el nombre, o el nombre entero y después la sigla; de ahí en adelante basta la sigla.',
      ['Muchas noticias del Perú ponen primero el nombre del servicio que pronostica el clima:',
        { linea: [cubre('Servicio Nacional de Meteorología e Hidrología del Perú (Senamhi)'), ' → ', cubre('el Senamhi')] },
        'Cuando más adelante dicen solo «el Senamhi», la sigla retoma el nombre que ya se leyó: por eso el nombre completo no puede llegar recién después.'],
    ],
    pregunta: {
      texto: 'Un aviso dice en su oración 1: «La Sunass revisará la tarifa del agua». Recién la oración 3 dice «Superintendencia Nacional de Servicios de Saneamiento (Sunass)». ¿Qué conviene cambiar?',
      opciones: opciones('Escribir el nombre completo en la oración 1', [
        ['Nada: la sigla ya está explicada en la oración 3', 'RV28', 'Es cierto que la oración 3 explica la sigla, pero llega tarde: quien lee la oración 1 encuentra «Sunass» sin saber todavía qué es.'],
        ['Borrar el nombre completo de la oración 3, porque repite', 'RV38', 'Bien que buscas no repetir, pero sin el nombre completo el lector nunca sabría qué es la Sunass: esa es la oración que la presenta.'],
        ['Poner «por eso» al inicio de la oración 3', 'RVK1', 'Es cierto que un conector une oraciones, pero no hace que el nombre llegue antes que la sigla que lo retoma.'],
      ]),
      porque: 'La sigla retoma el nombre completo, así que el nombre tiene que aparecer antes o junto con ella, en la oración 1. Después, en la oración 3, ya basta la sigla.',
    },
    // DPD: la sigla y, entre paréntesis, su nombre completo; la Ortografía (2010) admite también el orden inverso (auditoría, 1 dic).
    fuente: 'RAE y ASALE, Diccionario panhispánico de dudas, «sigla»; Ortografía de la lengua española (2010), cap. V.',
  };

  const abreRetoma = {
    id: 'abre-y-retoma',
    titulo: 'Qué abre y qué retoma',
    pregunta: '¿Qué oración puede abrir un texto y cuáles no?',
    temas: ['Tema y subtemas'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto del vivero', texto: 'El vivero municipal de Juliaca reparte plantones de queñua y escribió un folleto para los vecinos. En el borrador, las cuatro oraciones quedaron desordenadas, y hay que decidir en qué orden van.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(QUENUA), estado: {} } },
        { titulo: 'Cada oración con su número', texto: 'Cada oración conserva su número aunque cambie de lugar. Un orden se escribe con esos números: «3 – 1 – 2» quiere decir que va primero la 3, después la 1 y al final la 2.' },
        { titulo: 'Plan de redacción', texto: 'El orden en que van las oraciones de un texto es su plan de redacción. En los exámenes de admisión se pide reconstruirlo: las oraciones vienen mezcladas y se elige el orden que tiene sentido.' },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra cada oración por su número a otro renglón. Cuatro oraciones se pueden ordenar de 24 maneras: con − y + pasas por ellas una por una («Orden n.º 7 de 24»). Las que se pintan de naranja nombran algo que todavía no apareció en el folleto.' },
      ],
    },
    actividad: 'Ordenar el folleto de la queñua arrastrando cada oración por su número.',
    aprendizaje: 'Abre la oración que no retoma nada; cada oración que retoma algo va después de lo que retoma.',
    ejemplos: EJEMPLOS_1,
    juega: JUEGO_1,
    predice: {
      pregunta: 'En el mural de 5.º A, las oraciones sobre el cuy quedaron desordenadas. ¿Con cuál debe empezar el texto?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: opciones('Con la 3, que presenta al cuy y dónde vive', [
        ['Con la 1, que parece la idea más general de todas', 'RV37', 'Es cierto que la 1 suena general, pero «por eso» retoma una razón que tiene que ir antes: que el cuy crezca rápido y coma restos.'],
        ['Con la 4, porque habla de lo más antiguo', 'RV29', 'Bien visto que la 4 cuenta lo más antiguo, pero «ya se criaba» no dice qué se criaba, y «esta región» no dice cuál: las dos retoman la 3.'],
        ['Con la 2, que describe al animal', 'RV28', 'Es cierto que la 2 describe al animal, pero «este animal» retoma uno ya nombrado: si abre, el lector no sabe de cuál se habla.'],
      ]),
      dibujo: CUY1(),
      revelar: CUY1({ c3: 'f', c1p: 'i', c2q: 'i', c4r: 'i', c4s: 'i' }),
      coincide: 'Coincide: la 3 presenta al cuy y los Andes; las demás retoman algo de ella.',
    },
    mira: {
      haz: ['Mira qué retoma la 2', 'Mira qué retoma la 4', 'Mira si la 3 retoma algo'],
      datos: CUY1().datos,
      voz: 'Miremos qué retoma cada oración.',
      pasos: [
        { estado: { marcas: { c1p: 'o' }, nuevo: ['c1p'] }, texto: '«Por eso» retoma una razón que tiene que ir antes: la 1 no puede abrir.',
          ecuacion: [prop('por eso'), ' retoma una razón'] },
        { estado: { marcas: { c1p: 'o', c2q: 'o' }, nuevo: ['c2q'] }, texto: '«Este animal» retoma un animal que ya se nombró: la 2 tampoco abre.',
          ecuacion: [prop('este animal'), ' retoma un animal'] },
        { estado: { marcas: { c1p: 'o', c2q: 'o', c4r: 'o', c4s: 'o' }, nuevo: ['c4r', 'c4s'] }, texto: 'En la 4, «ya se criaba» calla qué se criaba, y «esta región» retoma un lugar ya dicho. Aunque hable de lo más antiguo, no abre.',
          ecuacion: [prop('ya se criaba'), ' y ', prop('esta región')] },
        { estado: { marcas: { c1p: 'i', c2q: 'i', c4r: 'i', c4s: 'i', c3: 'f' }, nuevo: ['c3'] }, texto: 'La 3 no retoma nada: presenta al cuy y a los Andes. Ella abre, y las demás van después de lo que retoman.',
          ecuacion: [justo('violeta'), ': abre   ·   ', cubre('turquesa'), ': retoma'] },
      ],
    },
    regla: {
      texto: 'Abre la oración que no retoma nada de las otras. Cada oración que retoma algo (con «su» o «este», con un nombre que ya se dijo, callándolo o con un conector como «por eso») va después de lo que retoma. Aunque una oración suene general o hable de lo más antiguo, si retoma algo, no abre.',
      ecuacion: [justo('abre'), ' → ', cubre('retoma')],
      voz: 'Antes de elegir la que abre, pregunta: ¿retoma algo?',
      condicion: 'cada palabra que retoma algo encuentra antes, en el texto, lo que retoma.',
    },
    mundo: MUNDO_1,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_1[s % RESUELVE_1.length], REGLA1, D_IDEA1); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro texto. Busca primero qué retoma cada oración.',
      generar(s) { return ahoraDe(AHORA_1, 13, s, D_IDEA1); },
    },
  };

  // ---------- Idea 2: el tiempo y la causa ordenan (conserva su id; etapa 10) ----------
  // Cambia: el orden de los cuatro pasos de la receta. Permanece: los pasos y sus marcadores. Progresa: de pasos
  // cruzados a la receta en el orden en que se hace. Se reserva: hechos sin marcadores, donde manda la causa
  // (predicción). Debe verse: que «luego», «después» y «al final» siguen a un paso que ya pasó.
  // Objeto de la primera pantalla: el cuaderno de recetas de la abuela Celia, «Cómo se hace el chuño».
  // Colores: el paso fuera de su tiempo, o; el que ya tiene antes lo que lo prepara, i; la receta en orden, f.
  // Códigos: RVP1 (efecto antes que su causa), RVP2 (orden de la hoja), RVP3, RVP7 (por una sola palabra de orden),
  // RV29 (la fecha más antigua abre), RV37.
  const CHUNO = T('Cómo se hace el chuño', [
    'Primero, las papas se dejan afuera varias noches de helada.',
    ['Luego, ya congeladas, se pisan para sacarles el agua.', 0, 'ya congeladas', 'noches de helada', 't'],
    ['Después, sin esa agua, se secan al sol unos días.', 1, 'sin esa agua', 'sacarles el agua', 't'],
    ['Al final queda el chuño, que se guarda durante meses.', 2, 'Al final', 'se secan al sol', 't'],
  ], [2, 3, 0, 1], ['cuaderno', 'Cuaderno de recetas de la abuela Celia', 'la abuela Celia', 'sus nietos']);
  const JUEGO_2 = juegoOrden(CHUNO, {
    consigna: 'La abuela Celia anotó cómo se hace el chuño, pero copió los pasos en desorden.',
    mision: 'Ordena la receta para que cada paso vaya después del que lo prepara.',
    bien: 'Así se hace: helar, pisar, secar y guardar. Cada paso sigue al que lo prepara.',
    voz: '¿Qué paso se hace primero, antes que todos?',
    naranja: 'paso antes del que lo prepara',
    listo: 'Cada paso sigue al que lo prepara',
  });

  // La predicción: hechos sin marcadores de tiempo; manda la causa. El juego solo mostró pasos con marcadores.
  const TIENDA = T('Lo que pasó en la tienda', [
    'Una tarde se cortó la luz en todo el barrio.',
    ['La refrigeradora de la tienda dejó de enfriar.', 0, 'dejó de enfriar', 'se cortó la luz', 'c'],
    ['Los helados se derritieron en sus cajas.', 1, 'se derritieron', 'dejó de enfriar', 'c'],
    ['Doña Rosa los vendió a mitad de precio.', 2, 'los vendió', 'Los helados', 'c'],
  ], [2, 3, 0, 1], ['cuaderno', 'Cuaderno de Comunicación de Lucía', 'Lucía', 'su clase']);

  const D_MARCA = 'Marcadores de tiempo: primero, luego, después, más tarde, al final.';
  const D_PRIMERO = 'En una serie de pasos o de hechos, lo que pasa primero va antes.';
  const D_CAUSA = 'Una causa pasa antes que su efecto.';
  const D_IDEA2 = [D_MARCA, D_PRIMERO, D_CAUSA, D_ANTES, D_ORDEN];
  const REGLA2 = 'Lo que pasa primero va antes; sin marcadores, la causa va antes que su efecto; y lo que se retoma, antes de retomarlo.';

  // «Así se resuelve»: la buena en D, B, A y E.
  const RESUELVE_2 = [
    { n: 9, L: 'D', tx: T('La chicha morada', [
      'La chicha morada es una bebida peruana de maíz morado.',
      ['Primero, ese maíz se hierve con canela y clavo.', 0, 'ese maíz', 'maíz morado'],
      ['Luego, el líquido morado se cuela y se deja enfriar.', 1, 'el líquido morado', 'se hierve', 't'],
      ['Después, ya frío, se le agrega azúcar y limón.', 2, 'ya frío', 'se deja enfriar', 't'],
      ['Al final, se sirve con trocitos de manzana.', 3, 'Al final', 'se le agrega azúcar', 't'],
    ], [4, 1, 0, 2, 3]), malos: [[OP.primero(1), 'RVP7'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] },
    { n: 10, L: 'B', tx: T('Un poeta de Puno', [
      'Carlos Oquendo de Amat fue un poeta nacido en Puno.',
      ['De joven, se fue a vivir a Lima.', 0, 'se fue', 'Carlos Oquendo de Amat'],
      ['Allí publicó en 1927 su único libro, «5 metros de poemas».', 1, 'Allí', 'Lima'],
      ['Ese libro se despliega como un acordeón de papel.', 2, 'Ese libro', 'su único libro'],
      ['Hoy, sus versos se leen en los colegios de Puno.', 3, 'Hoy', 'Ese libro', 't'],
    ], [2, 0, 4, 3, 1]), malos: [[OP.primero(2), 'RV29'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37']] },
    { n: 11, L: 'A', tx: T('La feria de Azángaro', [
      'En enero llovió casi todos los días en Azángaro.',
      ['Con tanta lluvia, el río creció mucho.', 0, 'Con tanta lluvia', 'llovió casi todos los días', 'c'],
      ['El agua del río tapó el camino a la feria.', 1, 'El agua del río', 'el río creció', 'c'],
      ['Sin ese camino, los productores no pudieron llevar su papa.', 2, 'Sin ese camino', 'el camino', 'c'],
      ['Sin esa papa, la feria de ese domingo tuvo muy pocos puestos.', 3, 'Sin esa papa', 'su papa', 'c'],
    ], [3, 0, 1, 4, 2]), malos: [[OP.ultimoPrimero, 'RV37'], [OP.cambia(1, 2), 'RVP1'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
    { n: 12, L: 'E', tx: T('El horno comunal', [
      'Los viernes, el horno comunal de Chucuito se enciende antes del amanecer.',
      ['Cuando la leña ya es brasa, se barre el piso del horno.', 0, 'la leña ya es brasa', 'se enciende', 't'],
      ['Sobre ese piso limpio se ponen las latas con pan.', 1, 'ese piso limpio', 'se barre el piso', 't'],
      ['Media hora después, el pan sale dorado.', 2, 'Media hora después', 'se ponen las latas', 't'],
      ['Ese pan se reparte entre las familias que llevaron su masa.', 3, 'Ese pan', 'el pan sale dorado'],
    ], [2, 1, 3, 4, 0]), malos: [[OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
  ];

  const AHORA_2 = [
    { tipo: 'orden', tx: T('El primer DNI de Ana', [
      'Para sacar su primer DNI, Ana fue al Reniec con su mamá.',
      ['Primero, sacó un número en la puerta y esperó su turno.', 0, 'Primero', 'fue al Reniec', 't'],
      ['Cuando la llamaron, le tomaron la foto y las huellas.', 1, 'Cuando la llamaron', 'esperó su turno', 't'],
      ['Un mes después, recogió su DNI en la misma oficina.', 2, 'Un mes después', 'le tomaron la foto', 't'],
    ], [1, 3, 0, 2]), malos: [[OP.primero(1), 'RVP7'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('La helada en Mañazo', [
      'Una noche de julio, la temperatura bajó mucho en Mañazo.',
      ['El agua de los bebederos se congeló.', 0, 'se congeló', 'la temperatura bajó', 'c'],
      ['Sin agua líquida, las alpacas no pudieron beber en la mañana.', 1, 'Sin agua líquida', 'se congeló', 'c'],
      ['Por eso, los pastores rompieron el hielo con piedras.', 2, 'Por eso', 'no pudieron beber', 'c', 'justo'],
    ], [3, 1, 2, 0]), malos: [[OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'abre', tx: T('Una corredora de Puno', [
      'Rosa Mamani es una corredora de fondo nacida en Puno.',
      ['En 2015 ganó su primera carrera escolar.', 0, 'ganó', 'Rosa Mamani'],
      ['Tres años después, entró a la selección regional.', 1, 'Tres años después', 'En 2015', 't'],
      ['Desde entonces, entrena cada mañana a orillas del lago.', 2, 'Desde entonces', 'entró a la selección', 't'],
    ], [1, 3, 0, 2]), cods: { 1: 'RV29', 2: 'RVP7', 3: 'RV28' } },
    { tipo: 'orden', tx: T('Cómo se hace un adobe', [
      'Primero, se mezcla tierra con paja y agua.',
      ['Luego, ese barro se echa en un molde de madera.', 0, 'ese barro', 'tierra con paja y agua', 't'],
      ['Al sacar el molde, el bloque queda en el suelo.', 1, 'Al sacar el molde', 'un molde de madera', 't'],
      ['Al final, se deja secar al sol unas semanas.', 2, 'Al final', 'el bloque queda', 't'],
    ], [3, 2, 0, 1]), malos: [[OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('El celular sin batería', [
      'Luis olvidó cargar su celular en la noche.',
      ['En la mañana, la batería estaba casi vacía.', 0, 'la batería estaba casi vacía', 'olvidó cargar', 'c'],
      ['A media mañana, el celular se apagó.', 1, 'se apagó', 'casi vacía', 'c'],
      ['Por eso, no vio el mensaje de su mamá.', 2, 'Por eso', 'se apagó', 'c', 'justo'],
    ], [3, 0, 2, 1]), malos: [[OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('La campaña de reciclaje', [
      'El municipio escolar organizó una campaña de reciclaje en octubre.',
      ['Primero, pusieron tachos de colores en el patio.', 0, 'Primero', 'organizó una campaña', 't'],
      ['Durante tres semanas, los alumnos llenaron esos tachos.', 1, 'esos tachos', 'tachos de colores', 't'],
      ['Después, vendieron el plástico y el papel juntados.', 2, 'Después', 'llenaron esos tachos', 't'],
      ['Con ese dinero compraron pelotas para el recreo.', 3, 'ese dinero', 'vendieron', 'c'],
    ], [4, 1, 3, 0, 2]), malos: [[OP.primero(1), 'RVP7'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] },
  ];

  const EJEMPLOS_2 = [
    ejemplo(1, 'El té de muña', T('El té de muña', [
      'Primero, se hierve una taza de agua.',
      ['Luego, se echan en ella unas hojas de muña.', 0, 'en ella', 'una taza de agua', 't'],
      ['Al final, se tapa la taza unos minutos.', 1, 'Al final', 'se echan en ella', 't'],
    ], [2, 0, 1], M('cuaderno', 'Cuaderno de recetas de la familia Apaza', 'la mamá', 'sus hijos')), 'abre', null, D_IDEA2),
    ejemplo(1, 'La ventana del aula', T('La ventana del aula', [
      'Una pelota golpeó la ventana del aula.',
      ['El vidrio se rompió en pedazos.', 0, 'se rompió', 'golpeó la ventana', 'c'],
      ['La auxiliar barrió los pedazos antes del recreo.', 1, 'los pedazos', 'en pedazos', 'c'],
    ], [1, 2, 0], M('cuaderno', 'Cuaderno de incidencias del aula', 'la auxiliar', 'la dirección')), 'antes', [1, 2], D_IDEA2),
    ejemplo(1, 'El viaje a Arequipa', T('El viaje a Arequipa', [
      'Salimos de Juliaca a las ocho de la noche.',
      ['A medianoche, el bus paró en Santa Lucía.', 0, 'A medianoche', 'a las ocho de la noche', 't'],
      ['Llegamos a Arequipa al amanecer.', 1, 'al amanecer', 'A medianoche', 't'],
    ], [2, 0, 1], M('mensaje', 'Familia Huanca', 'Pedro', 'su familia')), 'cierra', null, D_IDEA2),
    ejemplo(1, 'El taller de radios', T('El taller de radios', [
      'Don Pedro arregla radios en su taller de Ayaviri.',
      ['Aprendió el oficio en 1990, con su tío.', 0, 'Aprendió', 'Don Pedro'],
      ['Desde ese año no ha dejado de trabajar.', 1, 'Desde ese año', 'en 1990', 't'],
    ], [1, 0, 2], M('cartel', 'Cartel del taller de don Pedro', 'don Pedro', 'sus clientes')), 'abre', null, D_IDEA2),
    ejemplo(1, 'La leche cortada', T('La leche cortada', [
      'Rosa dejó la leche al sol toda la tarde.',
      ['Con el calor, la leche se cortó.', 0, 'Con el calor', 'al sol', 'c'],
      ['Por eso, tuvo que botarla.', 1, 'Por eso', 'se cortó', 'c', 'justo'],
    ], [2, 1, 0], M('cuaderno', 'Cuaderno de Ciencias de Rosa', 'Rosa', 'su informe')), 'antes', [1, 2], D_IDEA2),

    ejemplo(2, 'La siembra de papa', T('La siembra de papa', [
      'Primero, se ara la chacra para aflojar la tierra.',
      ['Luego, en la tierra suelta, se abren surcos.', 0, 'la tierra suelta', 'aflojar la tierra', 't'],
      ['En esos surcos se ponen las papas semilla.', 1, 'esos surcos', 'se abren surcos', 't'],
      ['Al final, se cubren con tierra y abono.', 2, 'se cubren', 'las papas semilla', 't'],
    ], [2, 3, 1, 0], M('cuaderno', 'Cuaderno de la chacra de don Julio', 'don Julio', 'su hijo')), 'orden', null, D_IDEA2),
    ejemplo(2, 'La neblina en Juliaca', T('La neblina en Juliaca', [
      'Una mañana, una neblina espesa cubrió el aeropuerto de Juliaca.',
      ['Los pilotos no podían ver bien para aterrizar.', 0, 'no podían ver', 'neblina espesa', 'c'],
      ['Por eso, el vuelo de Lima se quedó en Arequipa.', 1, 'Por eso', 'no podían ver', 'c', 'justo'],
      ['Los pasajeros llegaron a Juliaca por la tarde.', 2, 'por la tarde', 'se quedó en Arequipa', 't'],
    ], [1, 3, 0, 2], M('mensaje', 'Viajeros de Puno', 'una pasajera', 'su familia')), 'orden', null, D_IDEA2),
    ejemplo(2, 'La tejedora de Taquile', T('La tejedora de Taquile', [
      'Doña Juana es tejedora en la isla de Taquile.',
      ['Aprendió a tejer a los ocho años, mirando a su madre.', 0, 'Aprendió', 'Doña Juana'],
      ['A los veinte, ya hacía fajas con dibujos.', 1, 'A los veinte', 'a los ocho años', 't'],
      ['Hoy enseña a tejer a sus nietas.', 2, 'Hoy', 'A los veinte', 't'],
    ], [3, 1, 0, 2], M('folleto', 'Folleto de la feria artesanal de Puno', 'la asociación de tejedoras', 'los visitantes')), 'orden', null, D_IDEA2),
    ejemplo(2, 'El año sin lluvia', T('El año sin lluvia', [
      'Hace unos años, casi no llovió en la puna.',
      ['Sin lluvia, el ichu se secó.', 0, 'Sin lluvia', 'casi no llovió', 'c'],
      ['Las alpacas tuvieron poco pasto para comer.', 1, 'poco pasto', 'el ichu se secó', 'c'],
      ['Por eso, los pastores compraron avena para darles.', 2, 'Por eso', 'poco pasto', 'c', 'justo'],
    ], [2, 0, 3, 1], M('cuaderno', 'Cuaderno de Geografía de Raúl', 'Raúl', 'su exposición')), 'orden', null, D_IDEA2),
    ejemplo(2, 'El permiso de Luis', T('El permiso de Luis', [
      'Para salir antes de clase, Luis pidió permiso a su tutora.',
      ['La tutora escribió una nota en su agenda.', 0, 'La tutora', 'su tutora', 't'],
      ['Con esa nota, Luis fue a la puerta.', 1, 'esa nota', 'una nota', 't'],
      ['Allí, el portero leyó la nota y lo dejó salir.', 2, 'Allí', 'la puerta', 't'],
    ], [0, 3, 1, 2], M('cuaderno', 'Agenda de Luis', 'Luis', 'su diario')), 'orden', null, D_IDEA2),

    ejemplo(3, 'La trucha frita', T('La trucha frita', [
      'La trucha frita es un plato típico de Puno.',
      ['Primero, se limpia la trucha y se le echa sal.', 0, 'la trucha', 'La trucha frita'],
      ['Luego, ya salada, se pasa por harina.', 1, 'ya salada', 'se le echa sal', 't'],
      ['Después, cubierta de harina, se fríe en aceite hirviendo.', 2, 'cubierta de harina', 'se pasa por harina', 't'],
      ['Al final, se sirve con papas y arroz.', 3, 'Al final', 'se fríe', 't'],
    ], [4, 3, 2, 0, 1]), 'examen', { num: 21, L: 'B', specs: [[OP.primero(1), 'RVP7'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] }, D_IDEA2),
    ejemplo(3, 'El nadador de Capachica', T('El nadador de Capachica', [
      'Luis Ccama es un nadador de aguas frías de Capachica.',
      ['De niño, nadaba en el lago con sus primos.', 0, 'nadaba', 'Luis Ccama'],
      ['En 2020 cruzó a nado una bahía del Titicaca.', 1, 'En 2020', 'De niño', 't'],
      ['Esa travesía le tomó casi dos horas.', 2, 'Esa travesía', 'cruzó a nado', 't'],
      ['Desde entonces, prepara a otros jóvenes de su pueblo.', 3, 'Desde entonces', 'Esa travesía', 't'],
    ], [2, 3, 1, 4, 0]), 'examen', { num: 22, L: 'C', specs: [[OP.primero(2), 'RV29'], [OP.cambia(1, 2), 'RVP1'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA2),
    ejemplo(3, 'El granizo en Huancané', T('El granizo en Huancané', [
      'Una tarde de febrero, cayó granizo sobre Huancané.',
      ['Las piedras de hielo rompieron las hojas de las habas.', 0, 'Las piedras de hielo', 'granizo', 'c'],
      ['Sin hojas, las plantas dejaron de crecer.', 1, 'Sin hojas', 'rompieron las hojas', 'c'],
      ['Por eso, la cosecha de habas fue pequeña.', 2, 'Por eso', 'dejaron de crecer', 'c', 'justo'],
      ['Ese año, las familias compraron habas en Juliaca.', 3, 'Ese año', 'la cosecha de habas fue pequeña', 'c'],
    ], [2, 3, 0, 1, 4]), 'examen', { num: 23, L: 'D', specs: [[OP.cambia(1, 2), 'RVP1'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA2),
    ejemplo(3, 'El concurso de oratoria', T('El concurso de oratoria', [
      'El colegio abrió la inscripción al concurso de oratoria.',
      ['Primero, cada participante llenó una ficha en la dirección.', 0, 'Primero, cada participante', 'abrió la inscripción', 't'],
      ['Con la ficha llena, recibió el tema de su discurso.', 1, 'Con la ficha llena', 'llenó una ficha', 't'],
      ['Una semana después, presentó ese discurso en el patio.', 2, 'ese discurso', 'su discurso', 't'],
      ['Al final, el jurado eligió a los tres mejores.', 3, 'Al final', 'presentó ese discurso', 't'],
    ], [3, 4, 0, 2, 1]), 'examen', { num: 24, L: 'E', specs: [[OP.primero(1), 'RVP7'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] }, D_IDEA2),
    ejemplo(3, 'El pozo de la escuela', T('El pozo de la escuela', [
      'La escuela de Ácora sacaba agua de un pozo antiguo.',
      ['En 2024, ese pozo se secó.', 0, 'ese pozo', 'un pozo antiguo'],
      ['Sin agua, los baños dejaron de funcionar.', 1, 'Sin agua', 'se secó', 'c'],
      ['Por eso, los padres pidieron ayuda a la municipalidad.', 2, 'Por eso', 'dejaron de funcionar', 'c', 'justo'],
      ['Meses después, la municipalidad instaló un tanque nuevo.', 3, 'Meses después', 'pidieron ayuda', 't'],
    ], [4, 2, 3, 1, 0]), 'examen', { num: 25, L: 'A', specs: [[OP.primero(1), 'RV29'], [OP.cambia(2, 3), 'RVP1'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] }, D_IDEA2),
  ];

  // «En el mundo» de la idea 2: la lista de verificación de la cirugía segura (OMS, 2008) va en el orden del tiempo,
  // en tres momentos. Verificado (1 dic, búsqueda web: resumen de PubMed 19144931 y preguntas frecuentes de la OMS):
  // Haynes y otros (NEJM, 2009), ocho hospitales de ocho ciudades, complicaciones de 11,0 % a 7,0 %; el recuento de
  // gasas, agujas e instrumentos va en el tercer momento, antes de que el paciente salga del quirófano.
  const MUNDO_2 = {
    hecho: 'La lista de cirugía segura sigue el orden del tiempo',
    parrafos: [
      'En 2008, la Organización Mundial de la Salud publicó una lista de verificación para las operaciones. Sus preguntas no están mezcladas: van en tres momentos, en el orden en que pasan las cosas en el quirófano.',
      ['Primero se revisa antes de la anestesia, luego antes de cortar la piel y al final antes de que el paciente salga:',
        { linea: [cubre('antes de la anestesia'), ' → ', cubre('antes de cortar'), ' → ', cubre('antes de salir')] },
        'En un estudio en ocho hospitales de ocho ciudades, las complicaciones bajaron de 11,0 % a 7,0 % de los pacientes al usarla.'],
    ],
    pregunta: {
      texto: 'Una pregunta de la lista dice: «¿Se contaron las gasas, las agujas y los instrumentos?». ¿En qué momento va?',
      opciones: opciones('Antes de que el paciente salga, al terminar la operación', [
        ['Antes de la anestesia, para saber qué se usará', 'RVP1', 'Es cierto que antes también se prepara el material, pero la pregunta es si se contó lo que se usó, y eso solo se sabe al terminar.'],
        ['En cualquier momento, porque el orden de la lista no importa', 'RVK1', 'Es cierto que cada pregunta se entiende sola, pero el orden sí importa: contar lo usado antes de usarlo no sirve de nada.'],
      ]),
      porque: 'Contar lo que se usó solo tiene sentido después de usarlo: esa pregunta va en el último momento, antes de que el paciente salga del quirófano.',
    },
    // Momentos de la lista: entrada, pausa quirúrgica y salida. Haynes y otros, «A surgical safety checklist to reduce morbidity
    // and mortality in a global population», NEJM 360 (2009): 491-499; 11,0 % → 7,0 % de complicaciones (auditoría, 1 dic).
    fuente: 'OMS, Lista de verificación de la seguridad de la cirugía (2008); Haynes y otros, New England Journal of Medicine 360 (2009).',
  };

  const tiempoCausa = {
    id: 'tiempo-y-causa',
    titulo: 'El tiempo y la causa ordenan',
    pregunta: '¿Cómo se ordena una serie de pasos o de hechos?',
    temas: ['Secuencia cronológica', 'Secuencia causa-efecto'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno de la abuela', texto: 'La abuela Celia anotó para sus nietos cómo se hace el chuño. Lo copió deprisa y los pasos quedaron mezclados: así, nadie podría seguir la receta.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(CHUNO), estado: {} } },
        { titulo: 'Pasos y hechos', texto: 'Una receta cuenta pasos, y una noticia cuenta hechos. En los dos casos, cada oración dice algo que pasa en un momento, antes o después de lo que cuentan las otras. Contarlo en el orden en que pasa es seguir el orden cronológico.' },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra cada paso por su número. Fíjate en palabras como «luego», «después» y «al final», y en lo que cada paso necesita que ya haya pasado.' },
      ],
    },
    actividad: 'Ordenar la receta del chuño de la abuela Celia, paso por paso.',
    aprendizaje: 'En una serie de pasos o hechos, lo que pasa primero va antes; sin marcadores, la causa va antes que su efecto.',
    ejemplos: EJEMPLOS_2,
    juega: JUEGO_2,
    predice: {
      pregunta: 'Lucía contó lo que pasó en la tienda de doña Rosa, sin palabras como «primero» o «luego». ¿En qué orden pasaron los hechos?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: [
        { id: 'c', texto: sec(TIENDA, correcto(TIENDA)), correcta: true },
        { id: 'e0', texto: sec(TIENDA, [3, 0, 1, 2]), error: 'RV37', siFuera: 'Es cierto que la venta es lo que más le importa a doña Rosa, pero es lo último que pasó: vendió los helados porque se derritieron.' },
        { id: 'e1', texto: sec(TIENDA, [0, 2, 1, 3]), error: 'RVP1', siFuera: 'Bien: empieza con el corte de luz. Pero los helados se derriten porque la refrigeradora dejó de enfriar: eso va antes.' },
        { id: 'e2', texto: sec(TIENDA, TIENDA.vista), error: 'RVP2', siFuera: 'Es cierto que así están escritas en la hoja, pero el borrador está desordenado: el corte de luz pasó antes que todo.' },
      ],
      dibujo: { datos: figTx(TIENDA), estado: {} },
      revelar: { datos: figTx(TIENDA, correcto(TIENDA)), estado: { marcas: Object.assign(enteras(TIENDA, 's', 'f'), marcasDe(TIENDA, 's', 'i')) } },
      coincide: 'Coincide: cada hecho causa el siguiente; el corte de luz abre y la venta cierra.',
    },
    mira: {
      haz: ['Sigue con los helados', 'Sigue con la venta', 'Lee el orden completo'],
      datos: figTx(TIENDA),
      voz: 'Miremos qué hecho causa cuál.',
      pasos: [
        { estado: { marcas: marcasDe(TIENDA, 's', 'i', clavesDe(1, 0)) }, texto: 'La refrigeradora dejó de enfriar porque se cortó la luz: el corte va antes.',
          ecuacion: [cubre('se cortó la luz'), ' → ', cubre('dejó de enfriar')] },
        { estado: { marcas: marcasDe(TIENDA, 's', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0)]) }, texto: 'Sin frío, los helados se derritieron: eso pasó después.',
          ecuacion: [cubre('dejó de enfriar'), ' → ', cubre('se derritieron')] },
        { estado: { marcas: marcasDe(TIENDA, 's', 'i') }, texto: 'Doña Rosa los vendió barato porque ya se habían derretido: la venta es lo último.',
          ecuacion: [cubre('se derritieron'), ' → ', cubre('los vendió')] },
        { estado: { marcas: Object.assign(enteras(TIENDA, 's', 'f'), marcasDe(TIENDA, 's', 'i')) }, texto: 'Sin una sola palabra de tiempo, la causa ordena el texto entero.',
          ecuacion: [justo(sec(TIENDA, correcto(TIENDA))), '   ·   ', cubre('turquesa'), ': lo que enlaza'] },
      ],
    },
    regla: {
      texto: 'En una serie de pasos o de hechos, lo que pasa primero va antes. Lo dicen los marcadores de tiempo (primero, luego, después, al final) y las fechas; si no los hay, la causa va antes que su efecto. Una fecha antigua no abre si la oración retoma algo: abre la que presenta el tema.',
      // El texto ya ordenado, con un solo color: las palabras que enlazan cada causa con su efecto (lector en frío, 1 dic:
      // antes salía todo en dos colores y sin leyenda). La leyenda va en la ecuación.
      dibujo: { datos: figTx(TIENDA, correcto(TIENDA)), estado: { marcas: marcasDe(TIENDA, 's', 'i') } },
      ecuacion: [cubre('causa'), ' → ', cubre('efecto'), '   ·   ', cubre('turquesa'), ': lo que enlaza'],
      voz: 'Pregunta en cada oración: ¿qué tuvo que pasar antes?',
      condicion: 'cada paso va después del que lo prepara y cada efecto, después de su causa.',
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(RESUELVE_2[s % RESUELVE_2.length], REGLA2, D_IDEA2); } },
    ahoraTu: { pieza: 'rv-soporte', voz: 'Otro texto. Busca qué pasó primero y qué causó qué.', generar(s) { return ahoraDe(AHORA_2, 13, s, D_IDEA2); } },
  };

  // ---------- Idea 3: analizar y comparar (conserva su id; etapa 10) ----------
  // Cambia: el orden de las cuatro oraciones del cartel. Permanece: las dos flautas. Progresa: de una comparación que
  // llega antes de tiempo a la que llega cuando ya se conoce cada flauta. Se reserva: el todo que anuncia sus partes en
  // un orden (predicción). Debe verse: que «en cambio» y «ambas» necesitan antes a las dos cosas.
  // Objeto de la primera pantalla: el cartel del aula de Música, «Dos flautas andinas» (el profesor, para 5.º).
  // Colores: la oración que compara antes de tiempo, o; la que ya tiene lo suyo, i; el cartel ordenado, f.
  // Códigos: RVP4 (las partes fuera del orden anunciado), RV28 (la comparación antes de presentar), RV37, RVP2, RVP3.
  const FLAUTAS = T('Dos flautas andinas', [
    'La quena y la zampoña son dos flautas de los Andes.',
    ['La quena es un solo tubo con agujeros.', 0, 'La quena es', 'La quena y la zampoña', 'a'],
    ['La zampoña, en cambio, une tubos de distinto largo.', 1, 'en cambio', 'un solo tubo', 'p'],
    ['Ambas se tocan soplando por el borde de arriba.', 2, 'Ambas', 'La zampoña', 'p'],
  ], [3, 1, 0, 2], ['cartel', 'Cartel del aula de Música', 'el profesor de Música', 'los alumnos de 5.º']);
  const JUEGO_3 = juegoOrden(FLAUTAS, {
    consigna: 'El profesor de Música preparó un cartel que compara dos flautas, pero sus oraciones están desordenadas.',
    mision: 'Ordena el cartel: que «en cambio» y «ambas» lleguen cuando ya se conoce cada flauta.',
    bien: 'Primero las dos flautas, luego cada una y al final lo que tienen en común.',
    voz: '¿Se puede decir «ambas» antes de conocer a las dos?',
    naranja: 'oración que compara antes de tiempo',
    listo: 'Cada flauta se presenta antes de compararla',
  });

  // La predicción: un todo que anuncia sus partes en un orden. El juego solo comparó dos cosas.
  const BICI = T('La bicicleta', [
    'La bicicleta tiene tres sistemas: el que la sostiene, el que la mueve y el que la frena.',
    ['El cuadro sostiene todas las piezas.', 0, 'El cuadro sostiene', 'el que la sostiene', 'a'],
    ['Los pedales y la cadena la mueven.', [[0, 'la mueven', 'el que la mueve', 'a'], [1, 'Los pedales', 'El cuadro', 'a']]],
    ['Los frenos detienen las dos ruedas.', [[0, 'Los frenos', 'el que la frena', 'a'], [2, 'Los frenos', 'Los pedales', 'a']]],
  ], [0, 1, 2, 3], ['cuaderno', 'Cuaderno de Diego', 'Diego', 'su exposición de Ciencias']);
  const BICI_SOLO = { datos: papel('cuaderno', 'Cuaderno de Diego', 'La bicicleta', 'Diego', 'su exposición de Ciencias', [{ id: 'b1', num: '1', t: BICI.o[0].t }]), estado: {} };

  const D_ANALIZA = 'Analizar: presentar un todo y después cada una de sus partes.';
  const D_ANUNCIO = 'Si el todo anuncia sus partes en un orden, se desarrollan en ese orden.';
  const D_COMPARA = 'Comparar: decir en qué se parecen o se diferencian dos cosas.';
  const D_CAMBIO = '«En cambio» marca una diferencia; «ambas» y «las dos», una semejanza.';
  const D_IDEA3 = [D_ANALIZA, D_ANUNCIO, D_COMPARA, D_CAMBIO, D_ORDEN];
  const REGLA3 = 'Al analizar, el todo va antes y las partes siguen el orden anunciado; al comparar, primero van las dos cosas.';

  // «Así se resuelve»: la buena en E, D, C y A.
  const RESUELVE_3 = [
    { n: 9, L: 'D', tx: T('La costa y la sierra', [
      'La costa y la sierra del Perú tienen climas muy distintos.',
      ['En la costa casi no llueve en todo el año.', 0, 'En la costa', 'La costa y la sierra', 'a'],
      ['En la sierra, en cambio, llueve mucho de diciembre a marzo.', 1, 'en cambio', 'casi no llueve', 'p'],
      ['Por eso, en la sierra muchas chacras se siembran con la lluvia.', 2, 'Por eso', 'llueve mucho', 'c', 'justo'],
      ['Las dos regiones, sin embargo, tienen valles con riego todo el año.', 3, 'sin embargo', 'se siembran con la lluvia', 'p'],
    ], [3, 1, 4, 0, 2]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
    { n: 10, L: 'E', tx: T('La planta de maíz', [
      'Una planta de maíz tiene tres partes que se ven: raíz, tallo y hojas.',
      ['La raíz la sujeta al suelo y toma el agua.', 0, 'La raíz', 'raíz', 'a'],
      ['El tallo lleva esa agua hacia arriba.', 1, 'esa agua', 'toma el agua'],
      ['Las hojas usan esa agua y la luz para fabricar alimento.', 2, 'Las hojas', 'El tallo', 'a'],
      ['Así, las tres partes trabajan juntas para que la planta crezca.', 3, 'las tres partes', 'Las hojas', 's'],
    ], [2, 0, 4, 1, 3]), malos: [[OP.cambia(1, 2), 'RVP4'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
    { n: 11, L: 'C', tx: T('El cuerpo de un insecto', [
      'El cuerpo de un insecto tiene tres partes: cabeza, tórax y abdomen.',
      ['En la cabeza están los ojos y las antenas.', 0, 'En la cabeza', 'cabeza', 'a'],
      ['Del tórax, la parte del medio, salen las seis patas.', 1, 'Del tórax', 'En la cabeza', 'a'],
      ['El abdomen, la última parte, guarda el estómago.', 2, 'El abdomen', 'Del tórax', 'a'],
      ['Estas tres partes permiten reconocer a un insecto a simple vista.', 3, 'Estas tres partes', 'El abdomen', 's'],
    ], [4, 1, 3, 2, 0]), malos: [[OP.cambia(1, 2), 'RVP4'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
    { n: 12, L: 'A', tx: T('Dos mercados de Juliaca', [
      'En Juliaca, Ana compara dos mercados: el del centro y la feria de los domingos.',
      ['El del centro abre todos los días y tiene techo.', 0, 'El del centro', 'el del centro', 'a'],
      ['La feria, en cambio, se arma solo los domingos al aire libre.', 1, 'en cambio', 'todos los días', 'p'],
      ['Ambos venden papa, queso y verduras de la zona.', 2, 'Ambos', 'La feria', 'p'],
      ['Por eso, Ana compra en el que le queda más cerca ese día.', 3, 'Por eso', 'Ambos venden', 'c', 'justo'],
    ], [1, 4, 0, 3, 2]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] },
  ];

  const AHORA_3 = [
    { tipo: 'orden', tx: T('El cuy y el conejo', [
      'El cuy y el conejo se crían en muchas casas del campo.',
      ['El cuy es originario de los Andes.', 0, 'El cuy es', 'El cuy y el conejo', 'a'],
      ['El conejo, en cambio, llegó de Europa.', 1, 'en cambio', 'de los Andes', 'p'],
      ['Los dos comen pasto y restos de verduras.', 2, 'Los dos', 'El conejo', 'p'],
    ], [3, 1, 0, 2]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'despues', tras: 0, tx: T('Las partes de un libro', [
      'Un libro tiene tres partes: la tapa, las hojas y el lomo.',
      ['La tapa protege las hojas de los golpes.', 0, 'La tapa', 'la tapa', 'a'],
      ['Las hojas, que van dentro, traen el texto.', 1, 'Las hojas', 'La tapa', 'a'],
      ['El lomo une las hojas por un costado.', 2, 'El lomo', 'Las hojas', 'a'],
      ['Las tres partes juntas hacen que el libro dure años.', 3, 'Las tres partes', 'El lomo', 's'],
    ], [0, 2, 4, 1, 3]), cods: { 2: 'RVP2', 4: 'RV37', 3: 'RVP4' },
    si: { 2: 'Es cierto que la 2 sigue a la 1 en la hoja, pero las hojas se anunciaron en segundo lugar: antes va la tapa.',
      4: 'Es cierto que la 3 retoma las tres partes, pero las junta a todas, y eso se dice cuando ya se presentó cada una.',
      3: 'Es cierto que el lomo es una de las partes, pero se anunció al final: va después de la tapa y de las hojas.' } },
    { tipo: 'orden', tx: T('El buzo del colegio', [
      'El buzo del colegio tiene dos piezas: una casaca y un pantalón.',
      ['La casaca es azul, con el escudo en el pecho.', 0, 'La casaca', 'una casaca', 'a'],
      ['El pantalón, la segunda pieza, lleva dos franjas blancas.', 1, 'El pantalón', 'La casaca', 'a'],
      ['Ambas piezas se lavan con agua fría.', 2, 'Ambas piezas', 'El pantalón', 'p'],
    ], [2, 3, 0, 1]), malos: [[OP.cambia(1, 2), 'RVP4'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('Dos lagos de Puno', [
      'El Titicaca y el Arapa son dos lagos de Puno.',
      ['El Titicaca es muy grande y lo cruzan lanchas.', 0, 'El Titicaca es', 'El Titicaca y el Arapa', 'a'],
      ['El Arapa, en cambio, es mucho más pequeño.', 1, 'en cambio', 'muy grande', 'p'],
      ['Los dos tienen totora en sus orillas.', 2, 'Los dos', 'El Arapa', 'p'],
    ], [1, 3, 2, 0]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('La carta formal', [
      'Una carta formal tiene tres partes: saludo, cuerpo y despedida.',
      ['En el saludo se nombra a quien la recibe.', 0, 'En el saludo', 'saludo', 'a'],
      ['En el cuerpo se cuenta el pedido.', 1, 'En el cuerpo', 'En el saludo', 'a'],
      ['Esa parte es la más larga de la carta.', 2, 'Esa parte', 'el cuerpo', 'r', 'justo'],
      ['La despedida, al final, lleva la firma.', 3, 'La despedida', 'Esa parte', 'a'],
    ], [3, 1, 4, 0, 2]), malos: [[OP.cambia(1, 2), 'RVP4'], [OP.cambia(2, 3), 'RV28'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] },
    { tipo: 'orden', tx: T('La bicicleta y la mototaxi', [
      'En Juliaca, la bicicleta y la mototaxi sirven para moverse por la ciudad.',
      ['La bicicleta no gasta combustible.', 0, 'La bicicleta no', 'la bicicleta y la mototaxi', 'a'],
      ['La mototaxi, en cambio, funciona con gasolina.', 1, 'en cambio', 'no gasta combustible', 'p'],
      ['Ambas avanzan despacio en las calles llenas del centro.', 2, 'Ambas', 'La mototaxi', 'p'],
    ], [2, 0, 3, 1]), malos: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
  ];

  const EJEMPLOS_3 = [
    ejemplo(1, 'La casa del abuelo', T('La casa del abuelo', [
      'La casa de mi abuelo tiene dos partes: la cocina y el dormitorio.',
      ['La cocina tiene un fogón de barro.', 0, 'La cocina', 'la cocina', 'a'],
      ['El dormitorio tiene una cama de madera.', 1, 'El dormitorio', 'La cocina', 'a'],
    ], [0, 2, 1], M('cuaderno', 'Cuaderno de Comunicación de Elena', 'Elena', 'su descripción')), 'despues', 0, D_IDEA3),
    ejemplo(1, 'La bandera', T('La bandera', [
      'La bandera del Perú tiene tres franjas verticales: roja, blanca y roja.',
      ['La franja de la izquierda es roja.', 0, 'La franja de la izquierda', 'tres franjas', 'a'],
      ['La del centro es blanca.', 1, 'La del centro', 'La franja de la izquierda', 'a'],
    ], [2, 0, 1], M('mural', 'Periódico mural de 1.º A', 'el equipo de Cívica', 'todo el colegio')), 'despues', 0, D_IDEA3),
    ejemplo(1, 'El perro y el gato', T('El perro y el gato', [
      'Mi perro y mi gato comen en la cocina.',
      ['El perro come dos veces al día.', 0, 'El perro', 'Mi perro', 'a'],
      ['El gato, en cambio, come poquito muchas veces.', 1, 'en cambio', 'dos veces al día', 'p'],
    ], [2, 1, 0], M('cuaderno', 'Cuaderno de Sofía', 'Sofía', 'su tarea')), 'antes', [1, 2], D_IDEA3),
    ejemplo(1, 'Dos colegios', T('Dos colegios', [
      'Mi primo estudia en un colegio de la ciudad, y yo, en uno del campo.',
      ['Su colegio tiene mil alumnos.', 0, 'Su colegio', 'un colegio de la ciudad', 'a'],
      ['El mío, en cambio, tiene solo ochenta.', 1, 'en cambio', 'mil alumnos', 'p'],
    ], [1, 0, 2], M('mensaje', 'Primos Quispe', 'Javier', 'sus primos')), 'antes', [1, 2], D_IDEA3),
    ejemplo(1, 'El celular', T('El celular', [
      'Un celular tiene dos partes que se ven: la pantalla y la carcasa.',
      ['La pantalla muestra lo que tocas.', 0, 'La pantalla', 'la pantalla', 'a'],
      ['La carcasa protege todo lo de adentro.', 1, 'La carcasa', 'La pantalla', 'a'],
    ], [1, 2, 0], M('folleto', 'Folleto de una tienda de celulares', 'la tienda', 'sus clientes')), 'abre', null, D_IDEA3),

    ejemplo(2, 'La mesa', T('La mesa', [
      'Una mesa tiene dos partes: el tablero y las patas.',
      ['El tablero es la superficie de arriba.', 0, 'El tablero', 'el tablero', 'a'],
      ['Las patas lo sostienen desde abajo.', 1, 'lo sostienen', 'El tablero', 'a'],
      ['Si una pata se rompe, el tablero se inclina.', 2, 'una pata', 'Las patas'],
    ], [3, 2, 0, 1], M('cuaderno', 'Cuaderno del taller de carpintería', 'el profesor', 'los alumnos')), 'orden', null, D_IDEA3),
    ejemplo(2, 'Puno y Juliaca', T('Puno y Juliaca', [
      'Puno y Juliaca son las dos ciudades más grandes de la región.',
      ['Puno está a orillas del lago.', 0, 'Puno está', 'Puno y Juliaca', 'a'],
      ['Juliaca, en cambio, está en plena pampa.', 1, 'en cambio', 'a orillas del lago', 'p'],
      ['Las dos tienen universidades y mercados grandes.', 2, 'Las dos', 'Juliaca, en cambio', 'p'],
    ], [1, 3, 2, 0], M('mural', 'Periódico mural de 3.º C', 'el equipo de Geografía', 'todo el colegio')), 'orden', null, D_IDEA3),
    ejemplo(2, 'La guitarra', T('La guitarra', [
      'La guitarra tiene tres partes: la caja, el mástil y la cabeza.',
      ['La caja es hueca y hace que el sonido crezca.', 0, 'La caja', 'la caja', 'a'],
      ['El mástil sale de la caja y tiene trastes.', 1, 'El mástil', 'La caja', 'a'],
      ['La cabeza, en la punta, tiene las clavijas.', 2, 'La cabeza', 'El mástil', 'a'],
    ], [2, 0, 3, 1], M('cartel', 'Cartel del aula de Música', 'el profesor de Música', 'los alumnos')), 'orden', null, D_IDEA3),
    ejemplo(2, 'La chompa y la casaca', T('La chompa y la casaca', [
      'Para el frío, Ana tiene una chompa de alpaca y una casaca de nailon.',
      ['La chompa abriga mucho, pero se moja con la lluvia.', 0, 'La chompa', 'una chompa de alpaca', 'a'],
      ['La casaca, en cambio, no deja pasar el agua.', 1, 'en cambio', 'se moja', 'p'],
      ['Por eso, en los días de lluvia, Ana se pone las dos.', 2, 'Por eso', 'no deja pasar el agua', 'c', 'justo'],
    ], [3, 1, 0, 2], M('cuaderno', 'Cuaderno de Comunicación de Ana', 'Ana', 'su tarea')), 'orden', null, D_IDEA3),
    ejemplo(2, 'La jornada escolar', T('La jornada escolar', [
      'La jornada escolar tiene tres momentos: las clases, el recreo y la salida.',
      ['Las clases empiezan a las ocho.', 0, 'Las clases', 'las clases', 'a'],
      ['El recreo llega a las diez y media.', 1, 'El recreo', 'Las clases', 'a'],
      ['La salida, a la una, cierra el día.', 2, 'La salida', 'El recreo', 'a'],
    ], [3, 2, 1, 0], M('puerta', 'Puerta de la dirección', 'la dirección', 'los padres de familia')), 'orden', null, D_IDEA3),

    ejemplo(3, 'Las regiones del Perú', T('Las regiones del Perú', [
      'El Perú tiene tres grandes regiones naturales: costa, sierra y selva.',
      ['La costa es una franja seca junto al mar.', 0, 'La costa', 'costa', 'a'],
      ['La sierra, que sigue, está formada por los Andes.', 1, 'La sierra', 'La costa', 'a'],
      ['La selva, al este, está cubierta de bosques.', 2, 'La selva', 'La sierra', 'a'],
      ['Cada una de estas regiones tiene sus propios cultivos.', 3, 'estas regiones', 'La selva', 's'],
    ], [2, 0, 3, 1, 4]), 'examen', { num: 21, L: 'C', specs: [[OP.cambia(1, 2), 'RVP4'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA3),
    ejemplo(3, 'Dos fibras', T('Dos fibras', [
      'En la feria, Rosa compara la lana de oveja con la fibra de alpaca.',
      ['La lana de oveja es gruesa y barata.', 0, 'La lana de oveja es', 'la lana de oveja', 'a'],
      ['La fibra de alpaca, en cambio, es fina y cuesta más.', 1, 'en cambio', 'gruesa y barata', 'p'],
      ['Las dos abrigan bien en las noches de frío.', 2, 'Las dos', 'La fibra de alpaca', 'p'],
      ['Por eso, Rosa elige según cuánto dinero tiene.', 3, 'Por eso', 'abrigan bien', 'c', 'justo'],
    ], [3, 4, 2, 1, 0]), 'examen', { num: 22, L: 'D', specs: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA3),
    ejemplo(3, 'La lancha de pasajeros', T('La lancha de pasajeros', [
      'Una lancha de pasajeros tiene tres zonas: la cabina, la bodega y la cubierta.',
      ['En la cabina va el piloto con el timón.', 0, 'En la cabina', 'la cabina', 'a'],
      ['La bodega, debajo, guarda la carga.', 1, 'La bodega', 'En la cabina', 'a'],
      ['La cubierta, arriba, es donde viajan los pasajeros al aire libre.', 2, 'La cubierta', 'La bodega', 'a'],
      ['Esas tres zonas se revisan antes de cada viaje.', 3, 'Esas tres zonas', 'La cubierta', 's'],
    ], [3, 4, 2, 0, 1]), 'examen', { num: 23, L: 'E', specs: [[OP.cambia(1, 2), 'RVP4'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA3),
    ejemplo(3, 'El maíz y la quinua', T('El maíz y la quinua', [
      'El maíz y la quinua son dos granos de los Andes.',
      ['De los dos, el maíz crece bien en los valles abrigados.', 0, 'De los dos', 'dos granos', 'a'],
      ['La quinua, en cambio, aguanta el frío de la puna.', 1, 'en cambio', 'valles abrigados', 'p'],
      ['Ambos granos se comen en sopas y guisos.', 2, 'Ambos granos', 'La quinua', 'p'],
      ['Por eso, están en la mesa de casi todas las familias.', 3, 'Por eso', 'se comen', 'c', 'justo'],
    ], [4, 3, 1, 2, 0]), 'examen', { num: 24, L: 'A', specs: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA3),
    ejemplo(3, 'Las agujas del reloj', T('Las agujas del reloj', [
      'Un reloj de agujas tiene dos: el horario y el minutero.',
      ['El horario es corto y marca las horas.', 0, 'El horario', 'el horario', 'a'],
      ['El minutero, en cambio, es largo y marca los minutos.', 1, 'en cambio', 'es corto', 'p'],
      ['Los dos giran en el mismo sentido.', 2, 'Los dos', 'El minutero', 'p'],
      ['Pero el minutero da doce vueltas mientras el horario da una.', 3, 'Pero', 'en el mismo sentido', 'p'],
    ], [1, 3, 4, 2, 0]), 'examen', { num: 25, L: 'B', specs: [[OP.cambia(1, 2), 'RV28'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP3']] }, D_IDEA3),
  ];

  // «En el mundo» de la idea 3: en un artículo científico, la comparación con otros estudios va en la discusión, después
  // de los resultados propios. Verificado (1 dic, búsqueda web: PMC442179): Sollaci y Pereira (2004) revisaron cuatro
  // revistas de medicina de 1935 a 1985; el plan IMRyD pasó a ser mayoría en los setenta y el único en los ochenta.
  const MUNDO_3 = {
    hecho: 'En un artículo científico, la comparación va al final',
    parrafos: [
      'Casi todos los artículos científicos de medicina siguen el mismo plan: introducción, métodos, resultados y discusión. Sollaci y Pereira revisaron cincuenta años de cuatro grandes revistas, de 1935 a 1985, y encontraron que en los ochenta ya era el único plan de los artículos originales.',
      ['En la discusión, los autores comparan lo que hallaron con lo que hallaron otros investigadores:',
        { linea: [cubre('resultados propios'), ' → ', cubre('comparación con otros estudios')] },
        'Esa comparación no se puede leer antes de los resultados, porque todavía no se conoce una de las dos cosas que se comparan.'],
    ],
    pregunta: {
      texto: 'Un grupo de 5.º escribe el informe de su experimento con frejoles. ¿Dónde va «Nuestras plantas crecieron menos que las del libro»?',
      opciones: opciones('Después de decir cuánto crecieron sus plantas', [
        ['Al inicio, para que se sepa desde el principio qué pasó', 'RV37', 'Es cierto que es un dato importante, pero compara dos cosas, y una de ellas, lo que crecieron sus plantas, todavía no se habría dicho.'],
        ['Antes de contar cómo sembraron los frejoles', 'RV28', 'Bien que la pones antes del final, pero sin contar cómo sembraron y cuánto crecieron, no se sabe qué se compara con el libro.'],
        ['En cualquier lugar, porque la oración se entiende sola', 'RVK1', 'Es cierto que la oración está bien escrita, pero compara: necesita antes los resultados del grupo.'],
      ]),
      porque: 'Para comparar, primero tienen que estar las dos cosas: lo que crecieron sus plantas y lo que dice el libro. La comparación va después de presentar sus resultados.',
    },
    // Título completo: «The introduction, methods, results, and discussion (IMRAD) structure: a fifty-year survey», J Med Libr
    // Assoc 92 (2004): 364-367; revistas: BMJ, JAMA, The Lancet y NEJM (auditoría, 1 dic).
    fuente: 'Sollaci y Pereira, «The IMRAD structure: a fifty-year survey», Journal of the Medical Library Association 92 (2004).',
  };

  const analizarComparar = {
    id: 'analizar-comparar',
    titulo: 'Analizar y comparar',
    pregunta: '¿Qué va primero cuando se describen partes o se compara?',
    temas: ['Secuencias de análisis y comparación'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El cartel de Música', texto: 'El profesor de Música preparó un cartel para 5.º que compara dos flautas de los Andes. Las cuatro oraciones quedaron desordenadas, y así no se entiende qué se compara con qué.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(FLAUTAS), estado: {} } },
        { titulo: 'Describir y comparar', texto: 'Hay textos que describen algo por partes, como las piezas de una bicicleta. Otros comparan dos cosas: dicen en qué se diferencian y en qué se parecen.' },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra cada oración por su número. Fíjate en «en cambio» y «ambas»: hablan de las dos flautas a la vez.' },
      ],
    },
    actividad: 'Ordenar el cartel de Música que compara la quena y la zampoña.',
    aprendizaje: 'Al analizar, el todo va antes y las partes siguen el orden anunciado; al comparar, primero se presentan las dos cosas.',
    ejemplos: EJEMPLOS_3,
    juega: JUEGO_3,
    predice: {
      pregunta: 'Diego escribe sobre la bicicleta. Su primera oración anuncia tres sistemas. ¿Qué oración va justo después?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: opciones(BICI.o[1].t, [
        ['Los frenos detienen las dos ruedas.', 'RVP4', 'Es cierto que los frenos son uno de los tres sistemas, pero la primera oración los nombró al final: van después del cuadro y de los pedales.'],
        ['Los tres sistemas trabajan juntos al pedalear.', 'RV37', 'Bien: retoma los tres sistemas. Pero los junta a todos, y eso se dice cuando ya se presentó cada uno.'],
        ['Este sistema mueve la rueda de atrás con la cadena.', 'RV28', 'Es cierto que habla de un sistema anunciado, pero «este sistema» retoma uno recién nombrado, y la primera oración nombró tres.'],
      ]),
      dibujo: BICI_SOLO,
      revelar: { datos: figTx(BICI, correcto(BICI), 'b'), estado: { marcas: marcasDe(BICI, 'b', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0), ...clavesDe(3, 0)]) } },
      coincide: 'Coincide: la primera oración anunció el cuadro primero, y el cuadro va primero.',
    },
    mira: {
      haz: ['Busca la primera parte', 'Sigue el orden del anuncio', 'Mira dónde iría «los tres»'],
      datos: figTx(BICI, correcto(BICI), 'b'),
      voz: 'Miremos el orden que anuncia la primera oración.',
      pasos: [
        { estado: { marcas: marcasDe(BICI, 'b', 'i', clavesDe(1, 0).concat(clavesDe(2, 0), clavesDe(3, 0)).filter(c => c[0] === 'r')) }, texto: 'La 1 anuncia el todo y sus tres partes, en un orden: la que sostiene, la que mueve y la que frena.',
          ecuacion: ['sostiene', ' → ', 'mueve', ' → ', 'frena'] },
        { estado: { marcas: marcasDe(BICI, 'b', 'i', clavesDe(1, 0)) }, texto: 'El cuadro es el que sostiene: es la primera parte anunciada y va justo después del anuncio.',
          ecuacion: [cubre('el que la sostiene'), ' → ', cubre('El cuadro')] },
        { estado: { marcas: marcasDe(BICI, 'b', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0), ...clavesDe(3, 0)]) }, texto: 'Los pedales y los frenos siguen en el mismo orden en que se anunciaron.',
          ecuacion: [cubre('el que la mueve'), ' → ', cubre('el que la frena')] },
        { estado: { marcas: Object.assign(enteras(BICI, 'b', 'f'), marcasDe(BICI, 'b', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0), ...clavesDe(3, 0)])) }, texto: 'Un «los tres» o un «este sistema» irían después, cuando ya se presentó cada parte.',
          ecuacion: [justo('todo → partes, en el orden anunciado'), '   ·   ', cubre('turquesa'), ': lo que enlaza'] },
      ],
    },
    regla: {
      texto: 'Al analizar, primero va el todo y después cada parte, en el orden en que se anunciaron. Al comparar, primero se presentan las dos cosas; la diferencia («en cambio») y la semejanza («ambas», «las dos») van cuando ya se conoce cada una.',
      ecuacion: [cubre('el todo'), ' → ', cubre('cada parte'), ' → ', cubre('lo que las compara')],
      voz: 'Antes de comparar, pregunta: ¿ya conozco a las dos?',
      condicion: 'cada parte llega después del todo que la anuncia, y cada comparación, después de las dos cosas que compara.',
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(RESUELVE_3[s % RESUELVE_3.length], REGLA3, D_IDEA3); } },
    ahoraTu: { pieza: 'rv-soporte', voz: 'Otro texto. Busca qué presenta el todo y qué va después.', generar(s) { return ahoraDe(AHORA_3, 13, s, D_IDEA3); } },
  };

  // ---------- Idea 4: lo que cierra el texto (nueva; etapa 10) ----------
  // Cambia: el orden de las cuatro oraciones del folleto. Permanece: el tarwi. Progresa: de un folleto que termina en un
  // detalle a uno que termina con la oración que recoge lo dicho. Se reserva: un «por eso» que no cierra, porque va
  // pegado a su causa (predicción). Debe verse: que «en suma» retoma oraciones de antes y nadie la retoma a ella.
  // Objeto de la primera pantalla: el folleto de una feria de alimentos de Puno sobre el tarwi.
  // Colores: la oración sin lo que recoge, o; la que ya lo tiene, i; el folleto ordenado, f.
  // Códigos: RVP5 (todo «por eso» cierra), RVP6 (cierra con un detalle), RVP1, RV37, RVP2, RV38, RV28.
  const TARWI = T('El tarwi', [
    'El tarwi es una menestra que se cultiva en los Andes.',
    ['Sus granos tienen mucha proteína.', 0, 'Sus granos', 'El tarwi'],
    ['Sin embargo, crudos son tan amargos que no se comen.', 1, 'Sin embargo, crudos', 'Sus granos'],
    ['En suma, el tarwi alimenta mucho, pero hay que quitarle el amargor.', [[1, 'alimenta mucho', 'mucha proteína', 's'], [2, 'el amargor', 'tan amargos', 's']]],
  ], [3, 2, 0, 1], ['folleto', 'Folleto de una feria de alimentos de Puno', 'una cooperativa de productores', 'los visitantes']);
  const JUEGO_4 = juegoOrden(TARWI, {
    consigna: 'Una cooperativa escribió un folleto sobre el tarwi para la feria, pero sus oraciones quedaron mezcladas.',
    mision: 'Ordena el folleto para que cierre la oración que recoge lo dicho.',
    bien: 'Cierra «En suma»: recoge la proteína y el amargor, y nadie la retoma después.',
    voz: '¿Cuál oración junta lo que dicen las otras?',
    naranja: 'oración antes de lo que retoma o recoge',
    listo: 'Cierra la oración que recoge lo dicho',
  });

  // La predicción: dónde va un «por eso» que no cierra. El juego solo mostró la oración que recoge todo.
  const PAPA_SECA = (marcas) => ({ datos: papel('cuaderno', 'Cuaderno de Comunicación de Raúl', 'La papa seca', 'Raúl', 'su texto informativo', [
    oracion('d1', 1, 'La papa seca es papa cocida, cortada en trocitos y [a:secada al sol].'),
    oracion('d2', 2, 'Al secarse, [b:pierde casi toda su agua].'),
    oracion('d3', 3, 'Para cocinarla, primero se tuesta y luego se remoja.'),
    oracion('d4', 4, '[c:En suma], la papa seca [d:dura mucho], aunque pide paciencia en la cocina.'),
  ], { hojasExtra: [{ id: 'f', titulo: 'Falta ubicar', oraciones: [oracion('d5', '–', '[p:Por eso], se puede guardar muchos meses sin malograrse.')] }] }), estado: marcas ? { marcas } : {} });

  const D_CIERRE = 'Cierre: la última oración; recoge lo dicho, lo resume o da una recomendación final.';
  const D_ENSUMA = '«En suma», «en resumen» y «por todo ello» anuncian que se recoge lo anterior.';
  const D_PEGADO = 'Un conector como «por eso» enlaza con la oración que tiene justo antes.';
  const D_IDEA4 = [D_CIERRE, D_ENSUMA, D_PEGADO, D_ANTES, D_ORDEN];
  const REGLA4 = 'Cierra la oración que recoge lo dicho; un «por eso» va pegado a su causa, aunque quede en medio.';

  // «Así se resuelve»: la buena en B, C, D y A.
  const RESUELVE_4 = [
    { n: 9, L: 'B', tx: T('Los ríos y el lago', [
      'El Titicaca recibe agua de muchos ríos.',
      ['Algunos de esos ríos traen basura de las ciudades.', 0, 'esos ríos', 'muchos ríos'],
      ['Esa basura ensucia las orillas y daña a los peces.', 1, 'Esa basura', 'basura de las ciudades'],
      ['Por eso, varios colegios limpian las orillas cada mes.', 2, 'Por eso', 'ensucia las orillas', 'c', 'justo'],
      ['En suma, cuidar los ríos es cuidar el lago.', [[3, 'En suma', 'limpian las orillas', 's'], [1, 'cuidar los ríos', 'esos ríos', 's']]],
    ], [3, 2, 1, 0, 4]), malos: [[OP.alFinal(3), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']] },
    { n: 10, L: 'C', tx: T('Una fruta al día', [
      'En el desayuno de muchos niños de Puno faltan frutas.',
      ['Las frutas dan vitaminas que el cuerpo necesita.', 0, 'Las frutas dan', 'faltan frutas'],
      ['Sin esas vitaminas, uno se enferma con más facilidad.', 1, 'esas vitaminas', 'vitaminas'],
      ['Por eso, el comedor del colegio agregó un plátano al menú.', 2, 'Por eso', 'se enferma', 'c', 'justo'],
      ['En resumen, una fruta al día ayuda a crecer sano.', 3, 'En resumen', 'agregó un plátano', 's'],
    ], [1, 0, 3, 2, 4]), malos: [[OP.alFinal(3), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']] },
    { n: 11, L: 'D', tx: T('La basura de la casa de Ana', [
      'En casa de Ana separan la basura en dos bolsas.',
      ['En una van los restos de comida.', 0, 'En una', 'dos bolsas', 'a'],
      ['En la otra, el plástico y el papel.', 1, 'En la otra', 'En una', 'a'],
      ['Ese plástico lo venden a un reciclador del barrio.', 2, 'Ese plástico', 'el plástico'],
      ['Por todo esto, de su casa casi no sale basura a la calle.', [[3, 'Por todo esto', 'lo venden', 's'], [1, 'Por todo esto', 'los restos de comida', 's']]],
    ], [1, 2, 4, 0, 3]), malos: [[OP.cambia(3, 4), 'RVP6'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RVP4']] },
    { n: 12, L: 'A', tx: T('Dormir bien', [
      'Los adolescentes necesitan dormir entre ocho y diez horas cada noche.',
      ['Muchos, sin embargo, se quedan con el celular hasta tarde.', 0, 'sin embargo', 'necesitan dormir', 'p'],
      ['Así duermen menos de lo que necesitan.', 1, 'Así', 'hasta tarde', 'c'],
      ['Por eso, al día siguiente les cuesta atender en clase.', 2, 'Por eso', 'duermen menos', 'c', 'justo'],
      ['En suma, dejar el celular a tiempo también es estudiar.', [[3, 'En suma', 'les cuesta atender', 's'], [1, 'dejar el celular', 'el celular', 's']]],
    ], [1, 3, 4, 0, 2]), malos: [[OP.alFinal(3), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RVP1']] },
  ];

  // «Ahora tú»: cuál cierra, dónde va un «por eso», el orden entero de cuatro y de cinco.
  const MUNA = T('La muña', [
    'La muña es una planta aromática de las alturas.',
    ['Su infusión calma el dolor de estómago.', 0, 'Su infusión', 'La muña'],
    ['Por eso, muchas abuelas la toman después de almorzar.', 1, 'Por eso', 'calma el dolor de estómago', 'c', 'justo'],
    ['Además, sus hojas espantan a las polillas de la papa guardada.', 2, 'Además', 'la toman'],
    ['En suma, la muña sirve en la cocina y en el almacén.', [[2, 'en la cocina', 'después de almorzar', 's'], [3, 'en el almacén', 'la papa guardada', 's']]],
  ], [0, 1, 2, 3, 4]);
  const AHORA_4 = [
    { tipo: 'cierra', tx: T('El invernadero', [
      'La escuela de Platería tiene un pequeño invernadero.',
      ['Dentro de él, el calor se guarda aun en las noches de helada.', 0, 'Dentro de él', 'un pequeño invernadero'],
      ['Por eso, ahí crecen tomates, que afuera se helarían.', 1, 'Por eso', 'el calor se guarda', 'c', 'justo'],
      ['En suma, el invernadero deja cultivar lo que la puna no permite.', 2, 'En suma', 'crecen tomates', 's'],
    ], [3, 2, 1, 0]), cods: { 2: 'RVP5', 1: 'RVP6', 0: 'RVP2' } },
    { tipo: 'ubicar', tx: MUNA, j: 2,
      ms: [['Después de la 4', 'RVP5', 'Es cierto que «por eso» da una consecuencia, pero solo de la oración que tiene justo antes; además, la 4 ya recoge que se toma después de almorzar.'],
        ['Entre la 3 y la 4', 'RVP1', 'Bien que la pones antes del cierre, pero ahí «por eso» enlazaría con las polillas, y su causa es que calma el dolor de estómago.'],
        ['Antes de la 1', 'RV37', 'Es cierto que habla de un uso de la muña, pero «por eso» retoma una razón que tiene que ir justo antes.']] },
    { tipo: 'orden', tx: T('El ahorro de Luis', [
      'Luis quiere comprarse una bicicleta.',
      ['Para eso, guarda cada semana una parte de su propina.', 0, 'Para eso', 'comprarse una bicicleta'],
      ['En seis meses, ya juntó la mitad del precio.', 1, 'ya juntó', 'guarda cada semana', 't'],
      ['En suma, ahorrar poco a poco lo acerca a su meta.', 2, 'En suma', 'ya juntó la mitad', 's'],
    ], [3, 1, 0, 2]), malos: [[OP.ultimoPrimero, 'RV37'], [OP.cambia(2, 3), 'RVP6'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('La gotera', [
      'El techo del aula de 2.º tiene una gotera.',
      ['Cuando llueve, el agua cae sobre las carpetas.', 0, 'el agua cae', 'una gotera', 'c'],
      ['Por eso, los alumnos mueven sus carpetas a la pared.', 1, 'Por eso', 'cae sobre las carpetas', 'c', 'justo'],
      ['En resumen, hay que arreglar el techo antes de enero.', 2, 'En resumen', 'mueven sus carpetas', 's'],
    ], [1, 2, 3, 0]), malos: [[OP.alFinal(2), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'cierra', tx: T('El mirador', [
      'Los alumnos de 5.º caminaron hasta el mirador de Puno.',
      ['Subieron muchas gradas para llegar arriba.', 0, 'Subieron', 'caminaron'],
      ['Desde arriba vieron todo el lago y la ciudad.', 1, 'Desde arriba', 'llegar arriba', 't'],
      ['Por todo ello, dicen que el cansancio valió la pena.', [[2, 'Por todo ello', 'vieron todo el lago', 's'], [1, 'el cansancio', 'muchas gradas', 's']]],
    ], [3, 0, 2, 1]), cods: { 2: 'RVP6', 1: 'RVP2', 0: 'RV38' } },
    { tipo: 'orden', tx: T('Las vacunas de las alpacas', [
      'En marzo, la comunidad vacunó a sus alpacas.',
      ['Un técnico agrario puso las vacunas casa por casa.', 0, 'las vacunas', 'vacunó', 't'],
      ['Esas vacunas protegen a las crías de la diarrea.', 1, 'Esas vacunas', 'las vacunas'],
      ['Por eso, este año se enfermaron menos crías.', 2, 'Por eso', 'protegen a las crías', 'c', 'justo'],
      ['En suma, la vacuna cuidó el rebaño de toda la comunidad.', 3, 'En suma', 'se enfermaron menos crías', 's'],
    ], [3, 1, 4, 0, 2]), malos: [[OP.alFinal(3), 'RVP5'], [OP.reves, 'RV37'], [OP.hoja, 'RVP2'], [OP.rota, 'RV28']] },
  ];

  const EJEMPLOS_4 = [
    ejemplo(1, 'El sombrero de lana', T('El sombrero de lana', [
      'El sombrero de lana protege del sol de la puna.',
      ['También abriga la cabeza en las tardes de viento.', 0, 'También', 'protege del sol'],
      ['En suma, sirve para el sol y para el frío.', 1, 'para el frío', 'abriga la cabeza', 's'],
    ], [2, 0, 1], M('cartel', 'Cartel de una tienda de sombreros de Puno', 'la tienda', 'los clientes')), 'cierra', null, D_IDEA4),
    ejemplo(1, 'Las bancas de Lampa', T('Las bancas de Lampa', [
      'La plaza de Lampa estrenó bancas de madera.',
      ['Los vecinos ya se sientan en ellas a conversar.', 0, 'en ellas', 'bancas de madera'],
      ['Por todo esto, la plaza tiene más vida que antes.', 1, 'Por todo esto', 'se sientan', 's'],
    ], [0, 2, 1], M('mural', 'Periódico mural de 2.º B', 'el equipo de prensa', 'todo el colegio')), 'cierra', null, D_IDEA4),
    ejemplo(1, 'El examen de Sofía', T('El examen de Sofía', [
      'Sofía estudió todas las tardes de la semana.',
      ['El viernes dio su examen de Química.', 0, 'El viernes', 'todas las tardes de la semana', 't'],
      ['En ese examen sacó la mejor nota del aula.', 1, 'En ese examen', 'su examen'],
    ], [1, 0, 2], M('mensaje', 'Familia de Sofía', 'su mamá', 'la familia')), 'cierra', null, D_IDEA4),
    ejemplo(1, 'El frío del aula', T('El frío del aula', [
      'Las ventanas del aula de 4.º tienen vidrios rotos.',
      ['Por ellas entra el viento helado de la mañana.', 0, 'Por ellas', 'Las ventanas'],
      ['Por eso, los alumnos no se quitan la chompa en clase.', 1, 'Por eso', 'entra el viento helado', 'c', 'justo'],
    ], [2, 1, 0], M('cuaderno', 'Cuaderno de la delegada de 4.º', 'la delegada', 'la dirección')), 'despues', 1, D_IDEA4),
    ejemplo(1, 'La feria del libro', T('La feria del libro', [
      'El colegio organizó una feria del libro en el patio.',
      ['Los libros se vendieron a mitad de precio.', 0, 'Los libros', 'feria del libro'],
      ['Por eso, muchos alumnos compraron dos o tres.', 1, 'Por eso', 'a mitad de precio', 'c', 'justo'],
    ], [1, 2, 0], M('mural', 'Periódico mural de 5.º C', 'el equipo de prensa', 'todo el colegio')), 'antes', [1, 2], D_IDEA4),

    ejemplo(2, 'Las balsas de los uros', T('Las balsas de los uros', [
      'Los uros viajan entre sus islas en balsas de totora.',
      ['Hoy, muchas de esas balsas llevan turistas.', 0, 'esas balsas', 'balsas de totora'],
      ['Por eso, los uros cobran cada paseo.', 1, 'Por eso', 'llevan turistas', 'c', 'justo'],
      ['En suma, la balsa de siempre se volvió también un trabajo.', 2, 'En suma', 'cobran cada paseo', 's'],
    ], [2, 0, 3, 1], M('folleto', 'Folleto de turismo de Puno', 'la oficina de turismo', 'los visitantes')), 'orden', null, D_IDEA4),
    ejemplo(2, 'La danza de 5.º B', T('La danza de 5.º B', [
      'El aula de 5.º B ensayó una danza durante dos meses.',
      ['El día del concurso, la bailaron sin un solo error.', 0, 'la bailaron', 'una danza', 't'],
      ['Por eso, el jurado les dio el primer puesto.', 1, 'Por eso', 'sin un solo error', 'c', 'justo'],
      ['En resumen, ensayar tanto les dio el premio.', [[2, 'En resumen', 'el primer puesto', 's'], [0, 'ensayar tanto', 'ensayó', 's']]],
    ], [3, 2, 0, 1], M('mural', 'Periódico mural del colegio', 'el equipo de prensa', 'todo el colegio')), 'orden', null, D_IDEA4),
    ejemplo(2, 'Las manos limpias', T('Las manos limpias', [
      'Las manos tocan muchas cosas durante el día.',
      ['En ellas se juntan microbios que no se ven.', 0, 'En ellas', 'Las manos'],
      ['Por eso, hay que lavarlas con jabón antes de comer.', 1, 'Por eso', 'se juntan microbios', 'c', 'justo'],
      ['En suma, un poco de agua y jabón cuida la salud.', 2, 'En suma', 'lavarlas con jabón', 's'],
    ], [1, 3, 2, 0], M('puerta', 'Puerta del comedor escolar', 'la posta del barrio', 'los alumnos')), 'orden', null, D_IDEA4),
    ejemplo(2, 'El mercado limpio', T('El mercado limpio', [
      'Los comerciantes del mercado de Azángaro acordaron barrer sus puestos cada noche.',
      ['Desde entonces, ya no hay basura en los pasillos.', 0, 'Desde entonces', 'acordaron', 't'],
      ['Por eso, llegan más compradores los domingos.', 1, 'Por eso', 'ya no hay basura', 'c', 'justo'],
      ['En suma, la limpieza ayudó a vender más.', 2, 'En suma', 'llegan más compradores', 's'],
    ], [0, 3, 1, 2], M('cartel', 'Cartel del mercado de Azángaro', 'la asociación de comerciantes', 'los compradores')), 'orden', null, D_IDEA4),
    ejemplo(2, 'El aimara', T('El aimara', [
      'En el sur de Puno, muchas familias hablan aimara.',
      ['Los niños lo aprenden en casa con sus abuelos.', 0, 'lo aprenden', 'hablan aimara'],
      ['En la escuela, además, lo estudian por escrito.', 1, 'además', 'lo aprenden en casa'],
      ['Por todo ello, el aimara se sigue hablando en la región.', [[2, 'Por todo ello', 'lo estudian por escrito', 's'], [1, 'Por todo ello', 'lo aprenden en casa', 's']]],
    ], [2, 3, 1, 0], M('cuaderno', 'Cuaderno de Comunicación de Iván', 'Iván', 'su exposición')), 'orden', null, D_IDEA4),

    ejemplo(3, 'La pileta del colegio', T('La pileta del colegio', [
      'El colegio de Juli instaló una pileta de agua en el patio.',
      ['Antes, los alumnos traían agua en botellas desde su casa.', 0, 'Antes', 'instaló una pileta', 't'],
      ['Muchos se olvidaban y pasaban la mañana con sed.', 1, 'se olvidaban', 'traían agua', 'c'],
      ['Ahora, cualquiera llena su vaso en el recreo.', 2, 'Ahora', 'se olvidaban', 't'],
      ['En suma, la pileta acabó con la sed de las mañanas.', [[3, 'En suma', 'llena su vaso', 's'], [2, 'la sed', 'con sed', 's']]],
    ], [4, 2, 0, 3, 1]), 'examen', { num: 21, L: 'D', specs: [[OP.cambia(3, 4), 'RVP6'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RVP1']] }, D_IDEA4),
    ejemplo(3, 'Las abejas del valle', T('Las abejas del valle', [
      'En el valle de Sandia hay muchas colmenas de abejas.',
      ['Esas abejas llevan el polen de una flor a otra.', 0, 'Esas abejas', 'colmenas de abejas'],
      ['Por eso, los cafetales del valle dan más fruto.', 1, 'Por eso', 'llevan el polen', 'c', 'justo'],
      ['Además, de las colmenas se saca miel para vender.', 2, 'Además', 'dan más fruto'],
      ['En suma, las abejas ayudan al café y dan miel.', [[2, 'ayudan al café', 'los cafetales', 's'], [3, 'dan miel', 'se saca miel', 's']]],
    ], [4, 3, 1, 0, 2]), 'examen', { num: 22, L: 'E', specs: [[OP.alFinal(2), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(3, 4), 'RVP6']] }, D_IDEA4),
    ejemplo(3, 'El techo de calamina', T('El techo de calamina', [
      'La casa de doña Elena tiene techo de calamina.',
      ['Cuando graniza, ese techo hace mucho ruido.', 0, 'ese techo', 'techo de calamina'],
      ['En verano, además, se calienta con el sol.', 1, 'además', 'hace mucho ruido'],
      ['Por eso, ella piensa cambiarlo por uno de tejas.', 2, 'Por eso', 'se calienta', 'c', 'justo'],
      ['En resumen, ese techo le trae más molestias que ventajas.', 3, 'En resumen', 'piensa cambiarlo', 's'],
    ], [1, 2, 3, 0, 4]), 'examen', { num: 23, L: 'A', specs: [[OP.alFinal(3), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']] }, D_IDEA4),
    ejemplo(3, 'El ensayo de la banda', T('El ensayo de la banda', [
      'La banda del colegio ensaya los sábados en la losa.',
      ['Ese día, los músicos llegan a las siete de la mañana.', 0, 'Ese día', 'los sábados'],
      ['A esa hora, la losa todavía está vacía.', 1, 'A esa hora', 'a las siete de la mañana'],
      ['Por eso, pueden tocar sin molestar a nadie.', 2, 'Por eso', 'todavía está vacía', 'c', 'justo'],
      ['Por todo ello, la banda prefiere ensayar temprano.', 3, 'Por todo ello', 'sin molestar', 's'],
    ], [4, 0, 3, 1, 2]), 'examen', { num: 24, L: 'B', specs: [[OP.alFinal(3), 'RVP5'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']] }, D_IDEA4),
    ejemplo(3, 'Ajedrez y ludo', T('Ajedrez y ludo', [
      'En los recreos de lluvia, el aula de 3.º juega ajedrez y ludo.',
      ['El ajedrez obliga a pensar varias jugadas antes.', 0, 'El ajedrez', 'ajedrez', 'a'],
      ['El ludo, en cambio, depende sobre todo del dado.', 1, 'en cambio', 'pensar varias jugadas', 'p'],
      ['Los dos se juegan entre dos o más compañeros.', 2, 'Los dos', 'El ludo', 'p'],
      ['En suma, cada juego entretiene de una forma distinta.', 3, 'En suma', 'Los dos se juegan', 's'],
    ], [2, 4, 3, 1, 0]), 'examen', { num: 25, L: 'C', specs: [[OP.cambia(3, 4), 'RVP6'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']] }, D_IDEA4),
  ];

  // «En el mundo» de la idea 4: la sentencia termina con lo que se decide, porque recoge las razones. Verificado (1 dic,
  // búsqueda web: texto del art. 122 del Código Procesal Civil en LP Derecho y El Peruano): «La sentencia exigirá en su
  // redacción la separación de sus partes expositiva, considerativa y resolutiva».
  const MUNDO_4 = {
    hecho: 'Una sentencia termina con lo que el juez decide',
    parrafos: [
      'En el Perú, el Código Procesal Civil manda que una sentencia se escriba en tres partes separadas: la expositiva, que cuenta el caso; la considerativa, que da las razones del juez; y la resolutiva, que dice lo que se decide.',
      ['La parte resolutiva va al final porque recoge todas las razones de antes, y suele abrir con una fórmula como esta:',
        { linea: [cubre('«Por estos fundamentos»'), ', se declara…'] },
        'Quien leyera la decisión antes que las razones no sabría por qué se tomó.'],
    ],
    pregunta: {
      texto: 'En el acta de una asamblea de padres, ¿dónde va «Por lo expuesto, se acuerda pintar las aulas en enero»?',
      opciones: opciones('Al final, después de las razones que se dieron', [
        ['Al inicio, para que se sepa primero qué se decidió', 'RV37', 'Es cierto que el acuerdo es lo más importante, pero «por lo expuesto» recoge lo que se dijo antes, y al inicio todavía no se dijo nada.'],
        ['Justo después de la lista de asistentes', 'RV28', 'Bien que la pones después de algo, pero «lo expuesto» son las razones de la asamblea, y la lista de asistentes no lo es.'],
        ['En cualquier lugar, porque el acuerdo se entiende solo', 'RVK1', 'Es cierto que la oración está bien escrita, pero «por lo expuesto» retoma lo anterior y necesita ir después.'],
      ]),
      porque: '«Por lo expuesto» recoge las razones que se dieron en la asamblea: tiene que ir después de ellas, al cierre del acta.',
    },
    fuente: 'Código Procesal Civil del Perú, art. 122: separación de las partes expositiva, considerativa y resolutiva de la sentencia.',
  };

  const cierre = {
    id: 'cierre',
    titulo: 'Lo que cierra el texto',
    pregunta: '¿Qué oración cierra un texto?',
    temas: ['Tema y subtemas'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto de la feria', texto: 'Una cooperativa de productores llevará tarwi a una feria de alimentos de Puno y escribió un folleto para los visitantes. Las oraciones quedaron mezcladas en el borrador.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(TARWI), estado: {} } },
        { titulo: 'Recoger lo dicho', texto: 'Algunas oraciones no traen nada nuevo: juntan lo que dijeron las otras. Suelen empezar con «en suma», «en resumen» o «por todo ello».' },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra cada oración por su número. Busca la que junta lo que dicen las otras, y mira qué pasa si la pones antes.' },
      ],
    },
    actividad: 'Ordenar el folleto del tarwi para que la última oración recoja lo dicho.',
    aprendizaje: 'Cierra la oración que recoge lo dicho; un «por eso» va pegado a su causa, aunque quede en medio del texto.',
    ejemplos: EJEMPLOS_4,
    juega: JUEGO_4,
    predice: {
      pregunta: 'Al texto de Raúl le falta ubicar la oración «Por eso, se puede guardar muchos meses sin malograrse». ¿Dónde va?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      // Las cuatro dicen un lugar y un motivo de la misma forma (lector en frío, 1 dic: «junto a la oración que la causa»
      // regalaba la respuesta).
      opciones: opciones('Entre la 2 y la 3, después de que la papa pierde su agua', [
        ['Al final, después de la 4, para cerrar con una consecuencia', 'RVP5', 'Es cierto que «por eso» da una consecuencia, pero solo de la oración que tiene justo antes; y la 4 ya recoge que la papa seca dura mucho.'],
        ['Antes de la 1, para decir primero para qué sirve', 'RV37', 'Es cierto que es un dato importante, pero «por eso» retoma una razón que tiene que ir justo antes: que la papa pierde su agua.'],
        ['Entre la 3 y la 4, después de contar cómo se cocina', 'RVP1', 'Bien que la pones antes del cierre, pero ahí «por eso» enlazaría con tostar y remojar, que no explican por qué se guarda meses.'],
      ]),
      dibujo: PAPA_SECA(),
      revelar: PAPA_SECA({ d5: 'f', d2b: 'i', d4d: 'i' }),
      coincide: 'Coincide: «por eso» enlaza con la 2, su causa, y la 4 sigue cerrando.',
    },
    mira: {
      haz: ['Busca la causa', 'Mira qué cierra la 4', 'Ubica la oración'],
      datos: PAPA_SECA().datos,
      voz: 'Miremos con qué oración enlaza «por eso».',
      pasos: [
        { estado: { marcas: { d5p: 'o' }, nuevo: ['d5p'] }, texto: '«Por eso» enlaza con la oración que tiene justo antes: hay que buscar su causa.',
          ecuacion: [prop('por eso'), ' enlaza con la de antes'] },
        { estado: { marcas: { d5p: 'o', d2b: 'i' }, nuevo: ['d2b'] }, texto: 'Se puede guardar meses porque perdió casi toda su agua: la causa está en la 2.',
          ecuacion: [cubre('pierde casi toda su agua'), ' → ', 'se guarda meses'] },
        { estado: { marcas: { d5p: 'o', d2b: 'i', d4c: 'i', d4d: 'i' }, nuevo: ['d4c', 'd4d'] }, texto: '«En suma» recoge que la papa seca dura mucho: la 4 sigue cerrando el texto.',
          ecuacion: [cubre('en suma'), ' recoge ', cubre('dura mucho')] },
        { estado: { marcas: { d5: 'f', d2b: 'i', d4c: 'i', d4d: 'i' } }, texto: 'La oración va entre la 2 y la 3: un «por eso» puede quedar en medio del texto.',
          ecuacion: [justo('violeta'), ': entre la 2 y la 3   ·   ', cubre('turquesa'), ': su causa'] },
      ],
    },
    regla: {
      texto: 'Cierra la oración que recoge lo dicho: la que lo resume («en suma», «en resumen»), la que saca algo de todo el texto («por todo ello») o una recomendación final. Nadie la retoma después. Un conector como «por eso» enlaza con la oración que tiene justo antes: va pegado a su causa, aunque quede en medio del texto.',
      // La oración de «por eso» ya puesta en su sitio, entre la 2 y la 3 (lector en frío, 1 dic: nunca se veía colocada).
      dibujo: { datos: papel('cuaderno', 'Cuaderno de Comunicación de Raúl', 'La papa seca', 'Raúl', 'su texto informativo', [
        oracion('d1', 1, 'La papa seca es papa cocida, cortada en trocitos y [a:secada al sol].'),
        oracion('d2', 2, 'Al secarse, [b:pierde casi toda su agua].'),
        oracion('d5', '–', '[p:Por eso], se puede guardar muchos meses sin malograrse.'),
        oracion('d3', 3, 'Para cocinarla, primero se tuesta y luego se remoja.'),
        oracion('d4', 4, '[c:En suma], la papa seca [d:dura mucho], aunque pide paciencia en la cocina.'),
      ]), estado: { marcas: { d2b: 'i', d5p: 'i', d4c: 'i' } } },
      ecuacion: [cubre('causa'), ' → ', cubre('por eso'), ' … ', cubre('en suma'), ' (al final)'],
      voz: 'Pregunta: ¿esta oración junta lo dicho, o solo saca algo de la anterior?',
      condicion: 'la última oración recoge lo anterior y cada «por eso» queda justo después de su causa.',
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(RESUELVE_4[s % RESUELVE_4.length], REGLA4, D_IDEA4); } },
    ahoraTu: { pieza: 'rv-soporte', voz: 'Otro texto. Busca la que recoge y la que enlaza con su causa.', generar(s) { return ahoraDe(AHORA_4, 13, s, D_IDEA4); } },
  };

  // ---------- Idea 5: descartar órdenes en el examen (nueva; etapa 10) ----------
  // Cambia: qué órdenes A–E están tachados en la hoja del simulacro. Permanece: el texto del Q'eswachaka. Progresa: de
  // tachar a ojo a tachar cada orden por el enlace que rompe. Se reserva: dos órdenes que empiezan igual y bien, y solo
  // uno sigue bien hasta el final (predicción). Debe verse: que cada orden incorrecto rompe un enlace concreto.
  // Objeto de la primera pantalla: la hoja de simulacro, pregunta 7, «El puente Q'eswachaka».
  // Colores: el orden tachado que rompe un enlace, o; el que queda, f.
  // Códigos: RVP3 (empieza bien y no se revisa el resto), RVP2, RVP7, RV28, RV29, RV37.
  const QESWA = T('El puente Q\'eswachaka', [
    'El Q\'eswachaka es un puente de soga sobre el río Apurímac, en Cusco.',
    ['Cada año, las comunidades vecinas lo vuelven a tejer.', 0, 'lo vuelven a tejer', 'un puente de soga'],
    ['Primero, tuercen paja de la puna hasta hacer sogas delgadas.', 1, 'Primero', 'lo vuelven a tejer', 't'],
    ['Después, con esas sogas, trenzan cables gruesos.', 2, 'esas sogas', 'sogas delgadas', 't'],
    ['Al final, tienden los cables sobre el río y arman el puente nuevo.', 3, 'los cables', 'cables gruesos', 't'],
  ], [3, 0, 4, 2, 1]);
  const ALTS_Q = altsDe(QESWA, 'C', [[OP.primero(2), 'RVP7'], [OP.cambia(3, 4), 'RVP3'], [OP.hoja, 'RVP2'], [OP.cambia(1, 2), 'RV28']], false);
  const MALAS_Q = ALTS_Q.filter(a => a.cod).map(a => a.L);
  const hojaQ = sim => Object.assign(simTx(7, QESWA, ALTS_Q.map(a => sec(QESWA, a.orden))), sim ? { toques: Object.fromEntries(LETRAS.split('').map(L => [L, L.toLowerCase()])) } : {});
  const tachadas = val => LETRAS.split('').filter(L => val[L.toLowerCase()] === 1);
  const listo5 = val => { const t = tachadas(val); return t.length === 4 && MALAS_Q.every(L => t.includes(L)); };
  const JUEGO_5 = {
    consigna: 'En la pregunta 7 del simulacro hay cinco órdenes para el texto del puente Q\'eswachaka; solo uno es correcto.',
    mision: { texto: 'Tacha los cuatro órdenes que rompen algún enlace.', logrado: listo5, bien: 'Queda un solo orden, y cumple todos los enlaces de principio a fin.' },
    voz: 'Toca un orden para tacharlo. ¿Qué enlace rompe?',
    leyenda: [{ s: 'raya', t: 'orden tachado' }, { s: prop('naranja'), t: 'orden que rompe un enlace' }, { s: justo('violeta'), t: 'el orden que queda' }],
    controles: LETRAS.split('').map(L => ({ id: L.toLowerCase(), etiqueta: `Orden ${L}`, opciones: [{ valor: 0, texto: 'dejar' }, { valor: 1, texto: 'tachar' }] })),
    dibujo: val => {
      const t = tachadas(val), marcas = {};
      for (const L of t) if (MALAS_Q.includes(L)) marcas[L] = 'o';
      if (listo5(val)) marcas.C = 'f';
      return { datos: hojaQ(true), estado: { marcas, tachar: t } };
    },
    lectura: val => {
      const t = tachadas(val);
      if (!t.length) return ['Toca un orden para tacharlo'];
      if (listo5(val)) return [justo('Queda la C'), ': cumple todos los enlaces'];
      if (t.includes('C')) return [prop('Tachaste uno'), ' que no rompe ningún enlace'];
      const a = ALTS_Q.find(x => x.L === t[t.length - 1]);
      return [prop(a.L), ` ${razonAlt(QESWA, a)}`];
    },
    minimo: 3,
  };

  // La predicción: dos órdenes empiezan igual y bien; solo uno sigue bien hasta el final.
  const QUINUA = T('La quinua de la familia Huanca', [
    'La familia Huanca siembra quinua en Cabana.',
    ['En mayo, cosecha las panojas maduras.', 0, 'cosecha', 'siembra quinua'],
    ['Luego, las golpea para soltar los granos.', 1, 'las golpea', 'las panojas'],
    ['Esos granos se lavan para quitarles el sabor amargo.', 2, 'Esos granos', 'los granos'],
    ['Por último, se secan al sol y se guardan en costales.', 3, 'Por último', 'se lavan', 't'],
  ], [2, 4, 0, 3, 1]);

  const D_PASO1 = 'Paso 1: busca la oración que no retoma nada; descarta los órdenes que empiezan con otra.';
  const D_PASO2 = 'Paso 2: busca un par seguro, una oración que retoma a otra, y descarta los que lo rompen.';
  const D_PASO3 = 'Paso 3: lee de corrido el orden que queda, de la primera a la última oración.';
  const D_IDEA5 = [D_PASO1, D_PASO2, D_PASO3, D_ORDEN];
  const REGLA5 = 'Descarta por la que abre y por un par seguro, y lee de corrido el orden que queda hasta la última oración.';
  const SPEC5 = [[OP.cambia(3, 4), 'RVP3'], [OP.cambia(1, 2), 'RV28'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']];

  // «Así se resuelve»: la buena en E, C, B y D.
  const RESUELVE_5 = [
    { n: 9, L: 'E', malos: [[OP.cambia(2, 3), 'RVP3'], [OP.primero(1), 'RVP7'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']], tx: T('El telar de doña Marta', [
      'En Chucuito, doña Marta teje mantas en un telar de madera.',
      ['Primero, coloca en el telar los hilos largos.', 0, 'Primero', 'teje mantas', 't'],
      ['Esos hilos se llaman urdimbre.', 1, 'Esos hilos', 'los hilos largos'],
      ['Luego, cruza otro hilo entre ellos, de un lado a otro.', 2, 'entre ellos', 'Esos hilos', 't'],
      ['Al final, ajusta cada vuelta con una tabla de madera.', 3, 'cada vuelta', 'de un lado a otro', 't'],
    ], [1, 2, 0, 4, 3]) },
    { n: 10, L: 'C', malos: SPEC5, tx: T('La lancha solar', [
      'Unos estudiantes de Puno construyeron una lancha con paneles solares.',
      ['Con esos paneles, la lancha no necesita gasolina.', 0, 'esos paneles', 'paneles solares'],
      ['Así no ensucia el agua del lago con combustible.', 1, 'Así', 'no necesita gasolina', 'c'],
      ['Por eso, la municipalidad quiere usarla para recoger basura del lago.', 2, 'Por eso', 'no ensucia el agua', 'c', 'justo'],
      ['Esa basura se junta sobre todo en la bahía de la ciudad.', 3, 'Esa basura', 'basura del lago'],
    ], [2, 3, 4, 0, 1]) },
    { n: 11, L: 'B', malos: SPEC5, tx: T('El chaccu', [
      'Cada año, las comunidades de la puna hacen el chaccu de vicuñas.',
      ['Ese día, cientos de personas forman una gran ronda en el cerro.', 0, 'Ese día', 'el chaccu'],
      ['Con esa ronda, juntan a las vicuñas en un corral de redes.', 1, 'esa ronda', 'una gran ronda'],
      ['Allí les cortan la fibra con cuidado.', 2, 'Allí', 'un corral de redes'],
      ['Después, las sueltan de nuevo en la puna.', 3, 'las sueltan', 'les cortan la fibra', 't'],
    ], [1, 2, 4, 3, 0]) },
    { n: 12, L: 'D', malos: SPEC5, tx: T('La faena del canal', [
      'La comunidad de Huata tiene un canal que lleva agua a las chacras.',
      ['Cada año, ese canal se llena de tierra y piedras.', 0, 'ese canal', 'un canal'],
      ['Por eso, en agosto todos los comuneros hacen una faena.', 1, 'Por eso', 'se llena de tierra', 'c', 'justo'],
      ['En esa faena, limpian el canal con lampas y picos.', 2, 'esa faena', 'una faena'],
      ['Así, el agua vuelve a correr antes de la siembra.', 3, 'Así', 'limpian el canal', 'c'],
    ], [1, 0, 3, 4, 2]) },
  ];

  // «Ahora tú»: seis hojas de cinco oraciones; siempre hay un orden que empieza bien y se rompe después (RVP3).
  const AHORA_5 = [
    { tipo: 'orden', tx: T('La chompa de Rosa', [
      'Rosa quería una chompa para el invierno.',
      ['Su abuela le enseñó a tejer con palitos.', 0, 'Su abuela', 'Rosa'],
      ['Con esos palitos, Rosa tejió una manga por semana.', 1, 'esos palitos', 'con palitos'],
      ['Al mes, ya tenía las dos mangas y la espalda.', 2, 'las dos mangas', 'una manga por semana', 't'],
      ['Al final, unió esas piezas y estrenó su chompa.', 3, 'esas piezas', 'las dos mangas y la espalda', 't'],
    ], [3, 0, 4, 1, 2]), malos: [[OP.cambia(3, 4), 'RVP3'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] },
    { tipo: 'orden', tx: T('El local nuevo', [
      'En 2025, el colegio de Coata estrenó un local nuevo.',
      ['Ese local tiene doce aulas y un laboratorio.', 0, 'Ese local', 'un local nuevo'],
      ['En el laboratorio, los alumnos hacen experimentos de Química.', 1, 'En el laboratorio', 'un laboratorio'],
      ['Antes, esos experimentos solo se veían en el libro.', 2, 'esos experimentos', 'experimentos de Química'],
      ['Por eso, muchos alumnos dicen que ahora entienden mejor.', 3, 'Por eso', 'solo se veían en el libro', 'c', 'justo'],
    ], [2, 4, 0, 3, 1]), malos: [[OP.cambia(2, 3), 'RVP3'], [OP.cambia(1, 2), 'RV28'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('El trueque', [
      'En algunas ferias de Puno todavía se hace trueque.',
      ['En el trueque, no se usa dinero.', 0, 'En el trueque', 'se hace trueque'],
      ['Así, una familia de la puna cambia su chuño por fruta del valle.', 1, 'Así', 'no se usa dinero'],
      ['Esa fruta la traen comerciantes de Sandia.', 2, 'Esa fruta', 'fruta del valle'],
      ['Por eso, en la feria se juntan productos de la puna y del valle.', 3, 'Por eso', 'la traen comerciantes', 'c', 'justo'],
    ], [4, 2, 3, 0, 1]), malos: [[OP.cambia(3, 4), 'RVP3'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('El club de lectura', [
      'En la biblioteca de Juliaca se formó un club de lectura.',
      ['Sus miembros leen un libro por mes.', 0, 'Sus miembros', 'un club de lectura'],
      ['Al terminarlo, se reúnen a conversar sobre él.', 1, 'Al terminarlo', 'un libro por mes', 't'],
      ['En esas reuniones, cada uno cuenta qué parte le gustó más.', 2, 'esas reuniones', 'se reúnen'],
      ['Por eso, muchos descubren cosas que no habían visto al leer solos.', 3, 'Por eso', 'cada uno cuenta', 'c', 'justo'],
    ], [4, 0, 3, 1, 2]), malos: [[OP.cambia(3, 4), 'RVP3'], [OP.cambia(1, 2), 'RV28'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('Los colles del cerro', [
      'Los alumnos de 5.º sembraron cien colles en el cerro del colegio.',
      ['Primero, cavaron un hoyo para cada plantón.', 0, 'Primero', 'sembraron', 't'],
      ['Luego, pusieron los plantones con un poco de abono.', 1, 'los plantones', 'cada plantón', 't'],
      ['Después de sembrarlos, los regaron con agua del pozo.', 2, 'Después de sembrarlos', 'pusieron los plantones', 't'],
      ['Ese riego se repite cada semana hasta las lluvias.', 3, 'Ese riego', 'los regaron', 't'],
    ], [2, 4, 1, 0, 3]), malos: [[OP.primero(1), 'RVP7'], [OP.cambia(3, 4), 'RVP3'], [OP.hoja, 'RVP2']] },
    { tipo: 'orden', tx: T('Los sikuris del barrio', [
      'Los sikuris del barrio ensayaron para el aniversario de Puno.',
      ['Cada tarde, tocaban en el patio de una casa.', 0, 'tocaban', 'Los sikuris'],
      ['Esos ensayos duraron tres meses.', 1, 'Esos ensayos', 'tocaban en el patio'],
      ['El día del aniversario, desfilaron por la plaza.', 2, 'El día del aniversario', 'tres meses', 't'],
      ['Al final del desfile, el público los aplaudió largo rato.', 3, 'Al final del desfile', 'desfilaron', 't'],
    ], [4, 2, 0, 3, 1]), malos: [[OP.cambia(2, 3), 'RVP3'], [OP.ultimoPrimero, 'RV37'], [OP.hoja, 'RVP2']] },
  ];

  const tres = (lugar0, malos0) => ({ lugar: lugar0, malos: malos0 });
  const EJEMPLOS_5 = [
    ejemplo(1, 'El queso de Ayaviri', T('El queso de Ayaviri', [
      'Ayaviri es conocida por su queso de leche de vaca.',
      ['Ese queso se hace en pequeñas queserías del campo.', 0, 'Ese queso', 'su queso'],
      ['En ellas, la leche se cuaja y se prensa en moldes.', 1, 'En ellas', 'pequeñas queserías'],
      ['Esos moldes le dan su forma redonda.', 2, 'Esos moldes', 'en moldes'],
    ], [3, 1, 0, 2], M('folleto', 'Folleto de la feria de Ayaviri', 'la asociación de queseros', 'los visitantes')), 'abre', null, D_IDEA5),
    ejemplo(1, 'Las lluvias de verano', T('Las lluvias de verano', [
      'En Puno, casi toda la lluvia cae entre diciembre y marzo.',
      ['En esos meses, los ríos crecen.', 0, 'En esos meses', 'entre diciembre y marzo'],
      ['Con esa agua se llenan las represas de la región.', 1, 'esa agua', 'los ríos crecen'],
      ['De ellas se riega en los meses secos.', 2, 'De ellas', 'las represas'],
    ], [2, 0, 3, 1], M('cuaderno', 'Cuaderno de Geografía de Nilda', 'Nilda', 'su exposición')), 'abre', null, D_IDEA5),
    ejemplo(1, 'La pelota de trapo', T('La pelota de trapo', [
      'Mi abuelo jugaba fútbol con una pelota de trapo.',
      ['La hacía con medias viejas, bien apretadas.', 0, 'La hacía', 'una pelota de trapo'],
      ['Esas medias se amarraban con pita.', 1, 'Esas medias', 'medias viejas'],
      ['Así, la pelota duraba semanas.', 2, 'Así', 'se amarraban con pita'],
    ], [0, 3, 2, 1], M('cuaderno', 'Cuaderno de Comunicación de Pablo', 'Pablo', 'su relato')), 'abre', null, D_IDEA5),
    ejemplo(1, 'La feria del domingo', T('La feria del domingo', [
      'En Juliaca, cada domingo se arma una feria en la avenida.',
      ['En ella, los campesinos venden papa, queso y lana.', 0, 'En ella', 'una feria'],
      ['Esos productos llegan en camiones desde las comunidades.', 1, 'Esos productos', 'papa, queso y lana'],
      ['Los camiones se van vacíos al caer la tarde.', 2, 'Los camiones', 'en camiones'],
    ], [2, 3, 1, 0], M('mural', 'Periódico mural de 4.º A', 'el equipo de prensa', 'todo el colegio')), 'abre', null, D_IDEA5),
    ejemplo(1, 'El aula de cómputo', T('El aula de cómputo', [
      'El colegio recibió veinte computadoras nuevas.',
      ['Con ellas se armó un aula de cómputo.', 0, 'Con ellas', 'veinte computadoras'],
      ['En esa aula, cada alumno usa una computadora.', 1, 'esa aula', 'un aula de cómputo'],
      ['Allí aprenden a buscar información y a escribir textos.', 2, 'Allí', 'En esa aula'],
    ], [1, 0, 3, 2], M('puerta', 'Puerta del aula de cómputo', 'la dirección', 'los alumnos')), 'abre', null, D_IDEA5),

    ejemplo(2, 'La sorpresa de Luis', T('La sorpresa de Luis', [
      'Para el cumpleaños de su hermana, Luis preparó una sorpresa.',
      ['Escondió un pastel en la casa de la vecina.', 0, 'Escondió', 'preparó una sorpresa'],
      ['Cuando su hermana llegó, la vecina trajo ese pastel.', 1, 'ese pastel', 'un pastel'],
      ['Al verlo, la hermana se puso a reír.', 2, 'Al verlo', 'ese pastel'],
    ], [2, 0, 3, 1], M('cuaderno', 'Cuaderno de Comunicación de Luis', 'Luis', 'su relato')), 'tres', tres(0, [[OP.cambia(2, 3), 'RVP3'], [OP.cambia(0, 1), 'RV28']]), D_IDEA5),
    ejemplo(2, 'La campaña de lectura', T('La campaña de lectura', [
      'La biblioteca municipal lanzó una campaña de lectura.',
      ['Cada niño que lee cinco libros recibe un diploma.', 0, 'Cada niño que lee', 'una campaña de lectura'],
      ['Ese diploma se entrega en la plaza en diciembre.', 1, 'Ese diploma', 'un diploma'],
      ['Ese día, la plaza se llena de familias.', 2, 'Ese día', 'en diciembre'],
    ], [3, 0, 2, 1], M('cartel', 'Cartel de la biblioteca municipal', 'la biblioteca', 'los vecinos')), 'tres', tres(1, [[OP.cambia(2, 3), 'RVP3'], [OP.ultimoPrimero, 'RV37']]), D_IDEA5),
    ejemplo(2, 'El zorro y las gallinas', T('El zorro y las gallinas', [
      'Un zorro rondaba el corral de doña Paula.',
      ['Una noche, se llevó dos gallinas.', 0, 'se llevó', 'Un zorro'],
      ['Desde entonces, ella cierra el corral con candado.', 1, 'Desde entonces', 'Una noche', 't'],
      ['El candado lo compró en la feria de Juliaca.', 2, 'El candado', 'con candado'],
    ], [1, 3, 0, 2], M('mensaje', 'Vecinos de la comunidad', 'doña Paula', 'sus vecinos')), 'tres', tres(2, [[OP.cambia(2, 3), 'RVP3'], [OP.hoja, 'RVP2']]), D_IDEA5),
    ejemplo(2, 'La carrera de cinco kilómetros', T('La carrera de cinco kilómetros', [
      'El colegio organizó una carrera de cinco kilómetros.',
      ['La salida fue a las siete, frente a la municipalidad.', 0, 'La salida', 'una carrera'],
      ['Desde allí, los corredores bajaron hasta el lago.', 1, 'Desde allí', 'frente a la municipalidad'],
      ['En la orilla estaba la meta, con agua para todos.', 2, 'En la orilla', 'el lago'],
    ], [3, 2, 0, 1], M('mural', 'Periódico mural de Educación Física', 'el profesor de Educación Física', 'todo el colegio')), 'tres', tres(0, [[OP.cambia(2, 3), 'RVP3'], [OP.hoja, 'RVP2']]), D_IDEA5),
    ejemplo(2, 'La cocina mejorada', T('La cocina mejorada', [
      'Muchas familias de la puna cocinan con un fogón dentro de la casa.',
      ['Ese fogón llena de humo la cocina.', 0, 'Ese fogón', 'un fogón'],
      ['Por eso, varias comunidades instalaron cocinas con chimenea.', 1, 'Por eso', 'llena de humo', 'c', 'justo'],
      ['Esas cocinas sacan el humo por el techo.', 2, 'Esas cocinas', 'cocinas con chimenea'],
    ], [0, 3, 2, 1], M('folleto', 'Folleto de la posta de salud', 'la posta', 'las familias')), 'tres', tres(1, [[OP.cambia(2, 3), 'RVP3'], [OP.hoja, 'RVP2']]), D_IDEA5),

    ejemplo(3, 'El vivero de Pucará', T('El vivero de Pucará', [
      'La escuela de Pucará tiene un vivero de plantas nativas.',
      ['En él, los alumnos cuidan plantones de colle y quishuar.', 0, 'En él', 'un vivero'],
      ['Esos plantones se riegan cada mañana.', 1, 'Esos plantones', 'plantones de colle'],
      ['Cuando miden un palmo, se llevan al cerro.', 2, 'Cuando miden un palmo', 'se riegan', 't'],
      ['Allí los siembran las familias en la faena de enero.', 3, 'Allí', 'al cerro'],
    ], [3, 2, 4, 0, 1]), 'examen', { num: 21, L: 'E', specs: SPEC5 }, D_IDEA5),
    ejemplo(3, 'El cine en la plaza', T('El cine en la plaza', [
      'Cada viernes, la municipalidad proyecta una película en la plaza.',
      ['Para eso, cuelga una tela blanca en una pared.', 0, 'Para eso', 'proyecta una película'],
      ['Sobre esa tela se ve la película desde las bancas.', 1, 'esa tela', 'una tela blanca'],
      ['Esas bancas se llenan de familias con frazadas.', 2, 'Esas bancas', 'las bancas'],
      ['Al terminar, los vecinos ayudan a doblar la tela.', 3, 'Al terminar', 'se llenan de familias', 't'],
    ], [2, 4, 1, 0, 3]), 'examen', { num: 22, L: 'A', specs: SPEC5 }, D_IDEA5),
    ejemplo(3, 'La lana teñida', T('La lana teñida', [
      'En Lampa, una cooperativa tiñe lana con plantas.',
      ['Primero, hierve hojas de chilca en una olla grande.', 0, 'Primero', 'tiñe lana con plantas', 't'],
      ['Esa agua queda de color verde.', 1, 'Esa agua', 'hierve hojas de chilca'],
      ['Luego, mete la lana en ella por una hora.', 2, 'en ella', 'Esa agua', 't'],
      ['Al final, la lana verde se seca a la sombra.', 3, 'la lana verde', 'mete la lana', 't'],
    ], [1, 4, 3, 2, 0]), 'examen', { num: 23, L: 'B', specs: [[OP.cambia(3, 4), 'RVP3'], [OP.primero(1), 'RVP7'], [OP.hoja, 'RVP2'], [OP.ultimoPrimero, 'RV37']] }, D_IDEA5),
    ejemplo(3, 'El buzón de sugerencias', T('El buzón de sugerencias', [
      'El municipio escolar puso un buzón de sugerencias en el patio.',
      ['En él, los alumnos dejan papelitos con sus ideas.', 0, 'En él', 'un buzón'],
      ['Cada viernes, el municipio abre el buzón y lee esas ideas.', 1, 'esas ideas', 'sus ideas'],
      ['La idea elegida se pone en práctica al mes siguiente.', 2, 'La idea elegida', 'lee esas ideas'],
      ['Así, el patio ya tiene tachos y una banca nueva.', 3, 'Así', 'se pone en práctica', 'c'],
    ], [1, 3, 2, 4, 0]), 'examen', { num: 24, L: 'C', specs: SPEC5 }, D_IDEA5),
    ejemplo(3, 'La miel de la abuela', T('La miel de la abuela', [
      'Mi abuela cría abejas en su huerta de Sandia.',
      ['En primavera, esas abejas llenan sus panales.', 0, 'esas abejas', 'cría abejas'],
      ['De esos panales, ella saca la miel con una cuchara grande.', 1, 'esos panales', 'sus panales'],
      ['Esa miel la guarda en frascos de vidrio.', 2, 'Esa miel', 'saca la miel'],
      ['Al final, vende los frascos en la feria del pueblo.', 3, 'los frascos', 'frascos de vidrio', 't'],
    ], [4, 1, 3, 0, 2]), 'examen', { num: 25, L: 'D', specs: SPEC5 }, D_IDEA5),
  ];

  // «En el mundo» de la idea 5: los reclamos de los libros antiguos. Verificado (1 dic, búsqueda web; glosario Quid est
  // liber de la Universidad Complutense, «reclamo», y otras fuentes de bibliografía): en los libros impresos de los
  // siglos XV a XVIII, la primera palabra de la página siguiente iba al pie de cada página, para que el encuadernador
  // ordenara los pliegos y para comprobar que la obra estaba entera.
  const MUNDO_5 = {
    hecho: 'Los libros antiguos traían una palabra para ordenar páginas',
    parrafos: [
      'En los libros impresos entre los siglos XV y XVIII, abajo, en la esquina derecha de cada página, iba la primera palabra de la página siguiente, o sus primeras letras. Esa palabra se llama reclamo, y servía para que el encuadernador juntara los pliegos en su orden.',
      ['Cada reclamo une solo dos páginas seguidas:',
        { linea: [cubre('al pie: «tierra»'), ' → ', cubre('arriba de la siguiente: «tierra…»')] },
        'Por eso, para saber que el libro estaba entero, no bastaba que calzara el primer par: había que mirar todos los reclamos, hasta la última página.'],
    ],
    pregunta: {
      texto: 'Un encuadernador revisa un libro antiguo: los reclamos de las diez primeras páginas calzan con la siguiente. ¿Ya sabe que el libro está completo y en orden?',
      opciones: opciones('No: hay que revisar hasta la última página', [
        ['Sí: si el comienzo calza, el resto también calza', 'RVP3', 'Es cierto que esas diez páginas están en orden, pero cada reclamo une solo dos páginas: un pliego puede faltar o estar cambiado más adelante.'],
        ['Sí: basta que la última página diga «fin»', 'RVP7', 'Es cierto que «fin» marca el final, pero no dice si en medio falta o sobra una página: eso lo dicen los reclamos, par por par.'],
      ]),
      porque: 'Cada reclamo comprueba un solo par de páginas. Para saber que no falta ni sobra ninguna, hay que revisar todos los pares, del principio al final, como se lee entero el orden que queda en un examen.',
    },
    // UCM: la primera palabra, o sus primeras letras, de la página siguiente, en el ángulo inferior derecho (auditoría, 1 dic).
    fuente: 'Universidad Complutense de Madrid, glosario Quid est liber, «reclamo» (libro impreso, siglos XV a XVIII).',
  };

  const descartar = {
    id: 'descartar-ordenes',
    titulo: 'Descartar órdenes en el examen',
    pregunta: '¿Cómo se elige el orden correcto entre cinco alternativas?',
    temas: ['Tema y subtemas', 'Secuencia cronológica'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La hoja del simulacro', texto: 'En el examen, el plan de redacción viene así: un título, cinco oraciones numeradas y cinco órdenes, de la A a la E. Solo uno de los cinco es correcto.',
          pieza: 'rv-soporte', dibujo: { datos: hojaQ(false), estado: {} } },
        { titulo: 'Probar no alcanza', texto: 'Probar los cinco órdenes uno por uno cansa y quita tiempo. Conviene descartar: cada orden que rompe un enlace se tacha, y se sigue con los que quedan.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca un orden para tacharlo. Antes de tachar, busca qué oración queda en él antes de lo que retoma.' },
      ],
    },
    actividad: 'Tachar en la hoja del simulacro los órdenes que rompen algún enlace.',
    aprendizaje: 'Se descarta por la que abre y por un par seguro; el orden que queda se lee entero: un buen comienzo no basta.',
    ejemplos: EJEMPLOS_5,
    juega: JUEGO_5,
    predice: {
      pregunta: 'En la pregunta 12, dos de los órdenes empiezan igual: 3 – 5 – 1. ¿Cuál es el orden correcto del texto?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: [
        { id: 'c', texto: sec(QUINUA, correcto(QUINUA)), correcta: true },
        { id: 'e0', texto: sec(QUINUA, [0, 1, 2, 4, 3]), error: 'RVP3', siFuera: 'Bien: empieza con la 3 y sigue con la 5 y la 1. Pero el final falla: «por último» llega antes de lavar los granos.' },
        { id: 'e1', texto: sec(QUINUA, [0, 2, 1, 4, 3]), error: 'RV28', siFuera: 'Bien: empieza con la 3. Pero enseguida pone la 1, que dice «las golpea» antes de que la 5 nombre las panojas.' },
        { id: 'e2', texto: sec(QUINUA, [4, 3, 2, 1, 0]), error: 'RVP7', siFuera: 'Es cierto que «por último» es una palabra de orden, pero dice que esa oración va al final, no al principio.' },
      ],
      dibujo: { datos: simTx(12, QUINUA), estado: {} },
      revelar: { datos: simTx(12, QUINUA), estado: { marcas: marcasDe(QUINUA, 'h', 'i') } },
      coincide: 'Coincide: los dos empiezan bien, pero solo uno lava los granos antes de «por último».',
    },
    mira: {
      haz: ['Busca qué retoma «las»', 'Lee de corrido', 'Elige el orden'],
      datos: simTx(12, QUINUA),
      voz: 'Sigamos los tres pasos con la hoja.',
      pasos: [
        { estado: { marcas: marcasDe(QUINUA, 'h', 'i', clavesDe(1, 0)) }, texto: 'Paso 1: la 3 no retoma nada; las demás retoman algo. Se descartan los órdenes que no empiezan con la 3.',
          ecuacion: [cubre('la 3'), ' abre'] },
        { estado: { marcas: marcasDe(QUINUA, 'h', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0)]) }, texto: 'Paso 2: «las golpea» retoma las panojas de la 5. Quedan dos órdenes que empiezan 3 – 5 – 1.',
          ecuacion: [cubre('las panojas'), ' → ', cubre('las golpea')] },
        { estado: { marcas: Object.assign(marcasDe(QUINUA, 'h', 'i', [...clavesDe(1, 0), ...clavesDe(2, 0), ...clavesDe(3, 0)]), marcasDe(QUINUA, 'h', 'o', clavesDe(4, 0).filter(c => c[0] === 'w'))) },
          texto: 'Paso 3: se lee de corrido. «Esos granos» retoma los granos de la 1, y «por último» va después de lavarlos.',
          ecuacion: [cubre('se lavan'), ' → ', prop('por último')] },
        { estado: { marcas: Object.assign(enteras(QUINUA, 'h', 'f'), marcasDe(QUINUA, 'h', 'i')) }, texto: 'Solo uno de los dos cumple todos los enlaces hasta la última oración.',
          ecuacion: [justo(sec(QUINUA, correcto(QUINUA))), '   ·   ', cubre('turquesa'), ': lo que enlaza'] },
      ],
    },
    regla: {
      texto: 'Primero busca la oración que no retoma nada y descarta los órdenes que empiezan con otra. Después busca un par seguro, una oración que retoma a otra, y descarta los que lo rompen. Al final, lee de corrido el orden que queda, de la primera oración a la última: un buen comienzo no basta.',
      ecuacion: ['la que abre', ' → ', 'un par seguro', ' → ', justo('leer de corrido')],
      voz: 'Antes de marcar, lee entero el orden que elegiste.',
      condicion: 'el orden elegido cumple todos los enlaces, del primero al último, y los demás rompen alguno.',
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(RESUELVE_5[s % RESUELVE_5.length], REGLA5, D_IDEA5); } },
    ahoraTu: { pieza: 'rv-soporte', voz: 'Otra hoja. Descarta y lee entero lo que queda.', generar(s) { return ahoraDe(AHORA_5, 13, s, D_IDEA5); } },
  };

  // ---------- Glosario: cada idea estrena de 2 a 4 términos, con `simple` y tres ejemplos ----------
  // Idea 1: plan de redacción, retomar y enlace; idea 2: marcador de tiempo, orden cronológico y efecto; idea 3: análisis
  // y comparación; idea 4: cierre y «en suma»; idea 5: par seguro y «de corrido». «Tema», «síntesis», «secuencia»,
  // «conclusión», «referente», «conector», «causa» y «consecuencia» son de otras unidades del curso. Los ejemplos no traen
  // la respuesta de ninguna predicción ni copian una oración de las figuras (lo prueba plan-de-redaccion.test.js).
  const GLOSARIO = [
    { termino: 'plan de redacción', def: 'Orden en que van las oraciones de un texto para que cada una tenga antes lo que necesita.',
      simple: 'El orden en que se ponen las oraciones de un texto.',
      ejemplos: ['En el examen, el plan de redacción se elige entre cinco alternativas.', 'Las mismas oraciones mal ordenadas no se entienden.', 'Un plan de redacción se escribe con números, como 4 – 2 – 1 – 3.'],
      formas: ['plan de redacción', 'planes de redacción'], ver: ['retomar', 'enlace'] },
    { termino: 'retomar', def: 'Volver a nombrar en una oración algo que el texto ya dijo antes.',
      simple: 'Volver a algo que el texto ya contó.',
      ejemplos: ['«Ella» retoma a una persona que ya se nombró.', 'En «Vi un perro. Ese perro ladró», «ese perro» retoma al primero.', 'Callar el nombre también es una forma de volver a él.'],
      formas: ['retomar', 'retoma', 'retoman', 'retomado', 'retomada', 'retomados', 'retomadas'], ver: ['enlace'] },
    { termino: 'enlace', def: 'Relación entre dos oraciones de un texto: una retoma, sigue, explica o compara a la otra.',
      simple: 'Lo que une una oración con otra.',
      ejemplos: ['«Luego» une un paso con el paso de antes.', 'Un orden incorrecto rompe al menos un enlace.', 'En «Llegó un bus. El bus venía lleno», el enlace es «el bus».'],
      formas: ['enlace', 'enlaces'], ver: ['retomar'] },
    { termino: 'marcador de tiempo', def: 'Palabra o frase que dice en qué momento de una serie va una acción.',
      simple: 'Palabras como «primero» o «al final», que dicen cuándo.',
      ejemplos: ['«Primero», «luego», «después» y «al final».', '«Al día siguiente» y «una semana después» también lo son.', 'Una fecha, como «en 1990», cumple el mismo papel.'],
      formas: ['marcador de tiempo', 'marcadores de tiempo'], ver: ['orden cronológico'] },
    { termino: 'orden cronológico', def: 'Orden de un texto que sigue el tiempo: lo que pasa primero va antes.',
      simple: 'Contar las cosas en el orden en que pasan.',
      ejemplos: ['Una receta va en orden cronológico.', 'Una biografía suele ir de la niñez a la vejez.', 'Un diario cuenta el lunes antes que el martes.'],
      formas: ['orden cronológico'], ver: ['marcador de tiempo'] },
    { termino: 'efecto', def: 'Lo que pasa como resultado de una causa.',
      simple: 'Lo que resulta de algo que pasó antes.',
      ejemplos: ['Si no riegas la planta, se seca: secarse es el efecto.', 'Un mismo efecto puede tener varias causas.', 'Una causa puede dar varios efectos seguidos, como una fila de fichas que caen.'],
      formas: ['efecto', 'efectos'], ver: ['causa'] },
    { termino: 'análisis', def: 'Forma de describir algo presentando primero el todo y después cada una de sus partes.',
      simple: 'Ver algo por partes, después de nombrarlo entero.',
      ejemplos: ['«El árbol tiene raíz, tronco y copa», y luego cada parte.', 'Describir una casa cuarto por cuarto es un análisis.', 'Un análisis empieza por el todo.'],
      formas: ['análisis', 'analizar', 'analiza'], ver: ['comparación'] },
    { termino: 'comparación', def: 'Forma de ordenar un texto en que se dice en qué se parecen o se diferencian dos cosas.',
      simple: 'Decir en qué se parecen o se diferencian dos cosas.',
      ejemplos: ['«El gato es pequeño; el león, en cambio, es grande.»', '«Ambos» y «los dos» marcan una semejanza.', 'Una comparación necesita dos cosas.'],
      formas: ['comparación', 'comparaciones', 'comparar', 'compara', 'comparan'], ver: ['análisis'] },
    { termino: 'cierre', def: 'Última oración de un texto: la que recoge lo dicho, lo resume o da una recomendación final.',
      simple: 'La oración que termina el texto juntando lo dicho.',
      ejemplos: ['«En resumen, el agua es vida» puede ser un cierre.', 'Ninguna oración retoma al cierre después.', 'Un cierre no trae un dato nuevo.'],
      formas: ['cierre', 'cierres'], ver: ['en suma'] },
    { termino: 'en suma', def: 'Expresión que anuncia que la oración recoge lo dicho antes.',
      simple: 'Quiere decir «juntando todo lo anterior».',
      ejemplos: ['«En suma, fue un buen día.»', '«En resumen» y «por todo ello» sirven igual.', 'Una oración con estas palabras no puede abrir un texto.'],
      formas: ['en suma'], ver: ['cierre'] },
    { termino: 'par seguro', def: 'Dos oraciones en que una retoma a la otra, así que su orden no tiene duda.',
      simple: 'Dos oraciones que solo pueden ir en un orden.',
      ejemplos: ['«Compré un libro» y «Ese libro es de cuentos».', 'Un par seguro descarta varias alternativas a la vez.', 'Una oración con «por eso» y su causa forman un par seguro.'],
      formas: ['par seguro', 'pares seguros'], ver: ['enlace'] },
    { termino: 'de corrido', def: 'Leer un texto entero, de la primera oración a la última, sin saltar ninguna.',
      simple: 'De principio a fin, sin parar.',
      ejemplos: ['Un poema se lee de corrido para oír su ritmo.', 'Al final de un examen, conviene leer de corrido cada respuesta.', 'Leer de corrido toma menos de un minuto en un texto corto.'],
      formas: ['de corrido'], ver: ['par seguro'] },
  ];
  // La historia: antes el título decía «Matriz de teoría…» y el enlace iba a «progresión temática»; ahora el título dice
  // qué es el enlace. Flower y Hayes (1981), «A Cognitive Process Theory of Writing», College Composition and
  // Communication 32(4): planificar, redactar y revisar se alternan.
  const HISTORIA = {
    texto: 'Aristóteles ya separaba, en su Retórica, qué decir y en qué orden decirlo. En 1981, Linda Flower y John Hayes estudiaron a personas mientras escribían y vieron que planificar, redactar y revisar no van uno tras otro: se vuelve a planificar a mitad del texto. Ordenar las oraciones es parte de pensar lo que se dice.',
    pregunta: '¿Se planifica un texto una sola vez, antes de empezar a escribir?',
    fuente: { titulo: 'Instituto Cervantes, Diccionario de términos clave de ELE: planificación del escrito', url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/diccio_ele/diccionario/planificacionescrito.htm' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  // Los retos los comprueban las mismas funciones que deciden el juego (`rotas` y `faltas`, y `tachadas` en la idea 5).
  const ord = (J, val) => J._orden(val);
  const rotasDe = (tx, J) => val => rotas(tx, ord(J, val));
  const r1 = rotasDe(QUENUA, JUEGO_1), r2 = rotasDe(CHUNO, JUEGO_2), r3 = rotasDe(FLAUTAS, JUEGO_3), r4 = rotasDe(TARWI, JUEGO_4);
  const mesaAbre = Object.assign({ id: 'abre-y-retoma', titulo: 'El folleto de la queñua', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Pon primero la oración de «Su corteza» y mira qué queda sin lo suyo.',
        logrado: val => ord(JUEGO_1, val)[0] === 1,
        bien: '«Su corteza» no dice de quién es: la queñua todavía no aparece.' },
      { texto: 'Arma un orden en que queden rotas tres oraciones.',
        logrado: val => r1(val).length === 3,
        bien: 'Solo se salvó la que no retoma nada; las otras llegaron antes de lo suyo.' },
      { texto: 'Guarda el folleto bien ordenado y otro con dos oraciones rotas.',
        logrado: (val, g) => [val, ...g].some(x => !r1(x).length) && [val, ...g].some(x => r1(x).length === 2),
        bien: 'Compáralos: en el bueno, cada oración tiene antes lo que retoma.' },
    ] });
  const mesaTiempo = Object.assign({ id: 'tiempo-y-causa', titulo: 'La receta del chuño', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Pon el paso de «Al final» en primer lugar y mira qué pasa.',
        logrado: val => ord(JUEGO_2, val)[0] === 3,
        bien: '«Al final» necesita que antes haya pasado todo lo demás.' },
      { texto: 'Arma un orden en que solo falle el paso de «Al final».',
        logrado: val => { const r = r2(val); return r.length === 1 && r[0] === 3; },
        bien: '«Al final» llegó antes del último paso de verdad, el de secar.' },
      { texto: 'Guarda la receta bien ordenada.',
        logrado: (val, g) => [val, ...g].some(x => !r2(x).length),
        bien: 'Helar, pisar, secar y guardar: el orden en que se hace.' },
    ] });
  const mesaComparar = Object.assign({ id: 'presentar-comparar', titulo: 'El cartel de las flautas', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Arma un orden en que solo quede rota la oración de «Ambas».',
        logrado: val => { const r = r3(val); return r.length === 1 && r[0] === 3; },
        bien: '«Ambas» junta dos flautas, y aquí todavía falta una.' },
      { texto: 'Arma un orden en que «en cambio» quede sin la quena antes.',
        logrado: val => r3(val).includes(2),
        bien: '«En cambio» marca una diferencia con algo que todavía no se dijo.' },
      { texto: 'Guarda el cartel bien ordenado y otro con una comparación antes de tiempo.',
        logrado: (val, g) => [val, ...g].some(x => !r3(x).length) && [val, ...g].some(x => r3(x).length > 0),
        bien: 'Compáralos: la comparación va cuando ya se conoce a cada flauta.' },
    ] });
  const mesaCierre = Object.assign({ id: 'cierre', titulo: 'El folleto del tarwi', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Pon la oración de «Sin embargo» en primer lugar y mira qué le falta.',
        logrado: val => ord(JUEGO_4, val)[0] === 2,
        bien: '«Sin embargo» marca un contraste con algo que todavía no se dijo.' },
      { texto: 'Deja «En suma» al final, pero con otra oración rota.',
        logrado: val => { const o = ord(JUEGO_4, val); return o[3] === 3 && r4(val).length > 0; },
        bien: 'Cerrar bien no basta: cada oración necesita antes lo que retoma.' },
      { texto: 'Guarda el folleto bien ordenado.',
        logrado: (val, g) => [val, ...g].some(x => !r4(x).length),
        bien: 'El tarwi, su proteína, su amargor y, al final, lo que junta todo.' },
    ] });
  const mesaDescartar = Object.assign({ id: 'descartar', titulo: 'La hoja del simulacro', pieza: 'rv-soporte' }, sinMision(JUEGO_5), {
    invitaciones: [
      { texto: 'Tacha solo los órdenes que no empiezan con la oración que abre.',
        logrado: val => { const t = tachadas(val), ab = ALTS_Q.filter(a => a.orden[0] !== 0).map(a => a.L); return t.length === ab.length && ab.every(L => t.includes(L)); },
        bien: 'Con el primer paso ya se van dos: los otros empiezan bien.' },
      { texto: 'Tacha un orden que empiece bien pero rompa un enlace después.',
        logrado: val => tachadas(val).some(L => { const a = ALTS_Q.find(x => x.L === L); return a.cod && a.orden[0] === 0; }),
        bien: 'Empezar bien no basta: hay que leer el orden entero.' },
      { texto: 'Deja sin tachar solo el orden correcto.',
        logrado: listo5,
        bien: 'Cada uno de los otros rompe un enlace; este los cumple todos.' },
    ] });

  const IDEAS_U = [abreRetoma, tiempoCausa, analizarComparar, cierre, descartar];

  return {
    unidad: 'razonamiento-verbal.plan-de-redaccion',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/plan-de-redaccion.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: [mesaAbre, mesaTiempo, mesaComparar, mesaCierre, mesaDescartar],
    // A qué idea pertenece cada mesa (Gerson, 16 nov). «abre-y-retoma» y «presentar-comparar» conservan su id con el juego
    // nuevo de su idea (etapa 10); «ordena-tu» salió: el tope es de cinco mesas y su juego libre es ahora el de las ideas
    // 1 a 4.
    laboratorioIdeas: {
      'abre-y-retoma': ['abre-y-retoma'],
      'tiempo-y-causa': ['tiempo-y-causa'],
      'presentar-comparar': ['analizar-comparar'],
      cierre: ['cierre'],
      descartar: ['descartar-ordenes'],
    },
    ideas: IDEAS_U,
  };
});
