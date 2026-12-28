/*
 * Teoría de «Eliminación de oraciones» (razonamiento-verbal.eliminacion-de-oraciones). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 11, docs/plan-calidad.md §7), con
 * la propuesta de docs/etapa11/propuesta-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. impertinencia      «Lo que se sale del tema»             rehecha el 2 dic (conserva su id)
 *   2. redundancia        «Lo que repite sin aportar»           rehecha (conserva su id)
 *   3. incompatibilidad   «Lo que contradice al texto»          rehecha (conserva su id)
 *   4. tapar-y-releer     «Lo que no se puede quitar»           nueva
 *   5. sin-criterio       «Elegir sin que digan el criterio»    nueva (forma de examen)
 * Cuarta unidad de la rama «Oraciones y orden», después de Plan de redacción (requiere): usa «retomar», «enlace»,
 * «contradicción», «repetición», «referente», «contraste», «alternativa», «descartar» y «tema» sin definirlas. No ordena
 * nada. No usa «pista» ni «contexto» (Sentido contextual), «conclusión» (Inferencias), «síntesis» ni «paráfrasis»
 * (Resumen y síntesis).
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos, avisos y folletos propios (regla 5): ninguno copia un examen ni un manual. San Marcos no pregunta esta unidad;
 * el nivel 3 sigue la forma que se supone de la UNI (un título, cinco oraciones numeradas y cinco alternativas con el
 * número de la que sobra), como hipótesis: en el repo no hay examen de verbal de la UNI.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: elegir la oración que sobra en un texto y decir por qué (otro asunto, repite, contradice), y por qué no
 *   sobra cada una de las demás (qué se perdería sin ella).
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: tapa una oración, relee y dice qué se pierde; elige la única que no deja pérdida.
 *   Orden de atención: 1.º el título (de qué trata y qué aspecto) · 2.º la oración tapada · 3.º qué se pierde (lectura)
 *   · acción: arrastrar la cinta a otra oración o tachar una alternativa.
 *   Estados: tapada con pérdida (naranja en la que queda suelta) · tapada sin pérdida (violeta en la lectura) · la que
 *   ya dice lo mismo o lo afirmado (turquesa).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): lo que decide (la oración que ya dice lo mismo, la
 * que el texto afirma), i (turquesa); lo que falla (la oración que queda suelta sin la tapada), o (naranja); la
 * respuesta (la oración que sobra), f (violeta); lo descartado, raya de tinta. Las marcas van como fondo de la oración
 * entera con una barra a la izquierda (estado.fondo de rv-soporte), sin subrayado: así no se confunden con las palabras
 * del glosario. Sin verde ni carmín. Lo comprueba eliminacion-de-oraciones.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV30,
 * RV36, RV38 y, como hipótesis de esta unidad (sección «Eliminación de oraciones (códigos RVE, etapa 11)»), RVE1 a RVE8.
 * Regla 1 en verbal: cada texto trae, por oración, qué se pierde sin ella, qué retoma y, la que sobra, por qué sobra
 * (otro asunto, a quién repite y qué dice de más la otra, a quién niega). El código comprueba que una sola oración sobra
 * (si hay cero o dos, lanza un error), que nadie retoma a la que sobra, y arma con eso el juego, las marcas, las
 * explicaciones de cada alternativa y su código. La clave de cada texto se revisó aparte, en la prueba de la unidad, con
 * un juez escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Plan de redacción) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita (Gerson, mesa del 17 nov): la descartada en naranja y la correcta en violeta.
  // El U+2060 (invisible) evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const RV = () => Kit.piezas['rv-soporte'];
  const falla = m => { throw new Error(`eliminacion-de-oraciones: ${m}`); };

  // ---------- El motor de la unidad: un texto con lo que aporta cada oración ----------
  // E(titulo, meta, asp, lista). meta: [soporte, lugar, de, para] o null (hoja de simulacro). asp: de qué trata el texto,
  // dicho como «los usos de la totora». Cada elemento de la lista es [texto, nota]:
  //   { p: 1, d }        presenta el tema (no retoma nada); d: lo que se pierde sin ella («de qué planta se habla»).
  //   { d, r, rol, w }   aporta: d, lo que se pierde sin ella (siete palabras o menos: va en la lectura del juego);
  //                      r: [[k, palabra de esta, lo que retoma de la k]]; rol: por qué parece de más (contraste,
  //                      tiempo, palabra —con w, la palabra que repite—, ejemplo, sinpal, excepcion, nodicho).
  //   { sobra: 'imp', fuera }               habla de otro asunto o aspecto («de la crianza de truchas»).
  //   { sobra: 'red', con, mas }            dice lo que ya dice la con; mas: lo que la con dice además.
  //   { sobra: 'inc', con, w, rr }          niega lo que afirma la con: w (en esta) contra rr (en la con).
  // El código comprueba: una sola sobra; nadie la retoma; cada palabra que retoma y lo retomado están en su oración; la
  // con existe y no sobra; cada oración que queda deja una pérdida (presenta, trae algo o la retoma otra); una sola
  // presenta el tema.
  const limpio = s => s.toLowerCase();
  function lugar(t, s) {
    const i = limpio(t).indexOf(limpio(s));
    if (i < 0) return -1;
    const antes = t[i - 1], despues = t[i + s.length];
    if ((antes && /[\p{L}\d]/u.test(antes)) || (despues && /[\p{L}\d]/u.test(despues))) return -1;
    return i;
  }
  function E(titulo, meta, asp, lista) {
    const o = lista.map(([t, a], j) => Object.assign({ t, n: j + 1, r: [] }, a || {}));
    const n = o.length, sob = o.filter(x => x.sobra);
    if (sob.length !== 1) falla(`${titulo}: ${sob.length} oraciones sobran`);
    const S = sob[0];
    if (o.filter(x => x.p).length !== 1) falla(`${titulo}: una sola presenta el tema`);
    o.forEach(x => x.r.forEach(([k, w, rr]) => {
      if (!(k >= 1 && k <= n && k !== x.n)) falla(`${titulo}: la ${x.n} retoma la ${k}`);
      if (lugar(x.t, w) < 0) falla(`${titulo}: «${w}» no está en la ${x.n}`);
      if (lugar(o[k - 1].t, rr) < 0) falla(`${titulo}: «${rr}» no está en la ${k}`);
      if (k === S.n) falla(`${titulo}: la ${x.n} retoma la que sobra`);
    }));
    if (S.sobra === 'imp' && !S.fuera) falla(`${titulo}: impertinente sin «fuera»`);
    if (S.sobra === 'red' || S.sobra === 'inc') {
      if (!(S.con >= 1 && S.con <= n && S.con !== S.n)) falla(`${titulo}: con`);
      if (S.sobra === 'red' && !S.mas) falla(`${titulo}: redundante sin «mas»`);
      if (S.sobra === 'inc' && (lugar(S.t, S.w) < 0 || lugar(o[S.con - 1].t, S.rr) < 0)) falla(`${titulo}: «${S.w}» o «${S.rr}»`);
    }
    o.forEach(x => {
      if (x === S) return;
      if (!x.d) falla(`${titulo}: la ${x.n} no dice qué se pierde sin ella`);
      if (x.rol === 'palabra' && (!x.w || lugar(x.t, x.w) < 0)) falla(`${titulo}: la ${x.n} repite «${x.w}»`);
    });
    return { titulo, meta, asp, o, n, s: S.n, crit: S.sobra, S };
  }
  // Quién retoma a la oración j: { m, w, rr } (la primera que la retoma) o null.
  const quien = (tx, j) => { for (const y of tx.o) for (const [k, w, rr] of y.r) if (k === j) return { m: y.n, w, rr }; return null; };
  // El papel de una oración que no sobra: por qué alguien la quitaría y por qué no se quita.
  function papel(tx, j) {
    const x = tx.o[j - 1];
    if (x.p) return 'presenta';
    if (tx.S.con === j) return tx.crit === 'red' ? 'gemela' : 'afirmado';
    if (x.rol) return x.rol;
    return quien(tx, j) ? 'retomada' : 'dato';
  }
  const COD = { presenta: 'RV38', gemela: 'RVE2', afirmado: 'RVE7', contraste: 'RVE1', tiempo: 'RVE6', palabra: 'RVE3',
    ejemplo: 'RVE3', sinpal: 'RVE5', excepcion: 'RVE8', retomada: 'RVE4', dato: 'RV30', nodicho: 'RV36' };
  // Lo que pasa si se quita la j, en una frase (lectura del juego y explicaciones).
  function sinElla(tx, j) {
    const q = quien(tx, j);
    return q ? `«${q.w}» (la ${q.m}) queda sin referente` : `se pierde ${tx.o[j - 1].d}`;
  }
  // El `siFuera` de quien elige la j (empieza por lo que pensó bien; ≤ 40 palabras).
  function siFuera(tx, j) {
    const x = tx.o[j - 1], S = tx.S, s = tx.s, q = quien(tx, j), pp = papel(tx, j);
    const pierde = q ? `sin ella, «${q.w}», en la ${q.m}, queda sin lo que retoma` : `sin ella se pierde ${x.d}`;
    switch (pp) {
      case 'presenta': return `Es cierto que la ${j} no trae un detalle, pero presenta el tema: sin ella se pierde ${x.d}${q ? `, y «${q.w}», en la ${q.m}, queda sin lo que retoma` : ''}.`;
      case 'retomada': return `Es cierto que la ${j} parece de más, pero la ${q.m} la retoma: «${q.w}» vuelve a «${q.rr}». Sin la ${j}, ese enlace se rompe.`;
      case 'gemela': return `Bien visto que la ${j} y la ${s} dicen casi lo mismo, pero la ${j} dice más: ${S.mas}. Se quita la que dice menos, la ${s}.`;
      case 'afirmado': return `Es cierto que la ${j} y la ${s} chocan, pero el resto del texto va con la ${j}, y ${pierde}. Sobra la que niega lo afirmado.`;
      case 'contraste': return `Es cierto que la ${j} se opone en algo, pero no niega nada: las dos ideas pueden ser ciertas a la vez, y ${pierde}.`;
      case 'tiempo': return `Es cierto que la ${j} dice algo distinto, pero de otro momento: las dos pueden ser ciertas, y ${pierde}.`;
      case 'palabra': return `Es cierto que la ${j} repite «${x.w}», pero repetir una palabra no es repetir lo que se dice: ${pierde}.`;
      case 'ejemplo': return `Es cierto que la ${j} vuelve sobre la idea general, pero da un caso concreto: ${pierde}.`;
      case 'sinpal': return `Es cierto que la ${j} no usa las palabras del título, pero habla de ${tx.asp}: ${pierde}.`;
      case 'excepcion': return `Es cierto que la ${j} parece ir contra lo anterior, pero solo marca un caso aparte: ${pierde}.`;
      case 'nodicho': return `Es cierto que la ${j} dice algo que las demás no mencionan, pero no niega nada: ${pierde}.`;
      default: return `Es cierto que la ${j} parece un detalle, pero ${pierde}, y ninguna otra oración lo dice.`;
    }
  }
  // Por qué sobra la que sobra (≤ 30 palabras).
  function porque(tx) {
    const S = tx.S, s = tx.s;
    if (tx.crit === 'imp') return `La ${s} habla ${S.fuera}, y el texto trata de ${tx.asp}. Sin ella, no se pierde nada.`;
    if (tx.crit === 'red') return `La ${s} dice lo mismo que la ${S.con} con otras palabras, y la ${S.con} dice más: ${S.mas}. Sin la ${s}, no se pierde nada.`;
    return `La ${s} dice «${S.w}», y la ${S.con} afirma «${S.rr}»: no pueden ser ciertas a la vez, y el resto del texto va con la ${S.con}.`;
  }
  // Una razón corta por papel, para nombrar cada alternativa incorrecta de una hoja.
  function corta(tx, j) {
    const q = quien(tx, j), pp = papel(tx, j);
    return { presenta: 'presenta el tema', retomada: `la retoma la ${q && q.m}`, gemela: 'dice lo mismo y algo más', afirmado: 'dice lo que el texto afirma',
      contraste: 'contrasta, pero no niega nada', tiempo: tx.crit === 'inc' ? 'no choca, porque habla de otro momento' : 'cuenta otro momento, que ninguna otra dice', palabra: 'repite una palabra, pero trae algo nuevo', ejemplo: 'da un caso concreto',
      sinpal: 'sigue en el tema, aunque no repita el título', excepcion: 'marca un caso aparte que se necesita', nodicho: 'agrega algo sin negar nada', dato: 'trae algo que ninguna otra dice' }[pp];
  }
  const CRIT = { imp: 'impertinente', red: 'redundante', inc: 'incompatible' };

  // ---------- Figuras: el texto en su soporte, o la hoja del simulacro ----------
  const orac = (tx, pre) => tx.o.map(x => ({ id: `${pre}${x.n}`, t: x.t }));
  const figTx = (tx, pre = 's') => { const [soporte, lugar0, de, para] = tx.meta; return { soporte, lugar: lugar0, hojas: [{ id: 'k', titulo: tx.titulo, de, para, oraciones: orac(tx, pre) }] }; };
  const simTx = (numero, tx, alts) => ({ soporte: 'simulacro', numero, hojas: [{ id: 'h', titulo: tx.titulo, oraciones: orac(tx, 'h') }],
    pregunta: alts ? '¿Qué oración se debe eliminar?' : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) });
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  // Las marcas de la solución: la que sobra en violeta (y tachada) y, si repite o niega a otra, esa en turquesa.
  const marcasSol = (tx, pre) => Object.assign({ [`${pre}${tx.s}`]: 'f' }, tx.S.con ? { [`${pre}${tx.S.con}`]: 'i' } : {});
  const estSol = (tx, pre, extra) => Object.assign({ marcas: marcasSol(tx, pre), tachar: [`${pre}${tx.s}`], fondo: true }, extra || {});
  // Las alternativas A–E de una hoja: el número de cada oración, en un orden que rota hasta dejar la que sobra en L.
  function altsDe(tx, L) {
    if (tx.n !== 5) falla(`${tx.titulo}: una hoja de examen tiene cinco oraciones`);
    const k = LETRAS.indexOf(L);
    return LETRAS.split('').map((x, p) => ({ L: x, j: ((tx.s - 1 + p - k) % 5 + 5) % 5 + 1 }));
  }
  // Las incorrectas de una hoja, agrupadas de a dos por renglón: «A (oración 1) presenta el tema; …».
  function malasDe(tx, alts) {
    const ms = alts.filter(a => a.j !== tx.s).map(a => [mala(a.L), ` (oración ${a.j}) ${corta(tx, a.j)}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    return [junta(ms.slice(0, 2)), junta(ms.slice(2))];
  }

  // ---------- Ejercicios: ejemplos, «Así se resuelve» y «Ahora tú», armados igual en las cinco ideas ----------
  const opcion = (tx, j) => (j === tx.s ? { id: 'c', texto: `Oración ${j}`, correcta: true } : { id: `e${j}`, texto: `Oración ${j}`, error: COD[papel(tx, j)], siFuera: siFuera(tx, j) });
  // La pregunta: con el criterio dicho (ideas 1 a 3) o sin él (ideas 4 y 5).
  const preguntaDe = (tx, conCrit) => (conCrit ? `En «${tx.titulo}», ¿qué oración se elimina por ${CRIT[tx.crit]}?` : `En «${tx.titulo}», ¿qué oración se debe eliminar?`);
  // La incorrecta más tentadora de un texto: la de un papel que engaña (no la que presenta ni un dato llano).
  const TENTA = ['gemela', 'afirmado', 'contraste', 'tiempo', 'palabra', 'ejemplo', 'sinpal', 'excepcion', 'nodicho', 'retomada', 'dato', 'presenta'];
  const tentadora = tx => tx.o.filter(x => x.n !== tx.s).map(x => x.n).sort((a, b) => TENTA.indexOf(papel(tx, a)) - TENTA.indexOf(papel(tx, b)))[0];
  function ejemplo(nivel, tx, conCrit, datos, examen) {
    const base = { nivel, titulo: tx.titulo, datos: typeof datos === 'function' ? datos(tx) : datos };
    if (nivel < 3) {
      const t = tentadora(tx), sol = [{ texto: [justo(`La ${tx.s}`), porque(tx).slice(`La ${tx.s}`.length)] }];
      if (nivel === 2) sol.push({ texto: [cubre(`La ${t}`), ` ${corta(tx, t)}: sin ella ${sinElla(tx, t)}.`] });
      return Object.assign(base, { enunciado: preguntaDe(tx, conCrit), figura: fig(figTx(tx)), solucion: sol, respuesta: [justo(`Oración ${tx.s}`)] });
    }
    const { num, L } = examen, alts = altsDe(tx, L), ms = malasDe(tx, alts);
    return Object.assign(base, {
      enunciado: `Pregunta ${num} del simulacro. ¿Qué oración se debe eliminar de «${tx.titulo}»?`,
      alternativas: alts.map(a => `Oración ${a.j}`),
      // Las alternativas van una sola vez, en la lista del ejercicio; la hoja trae solo el texto (lector en frío, 2 dic).
      figura: fig(simTx(num, tx)),
      solucion: [{ texto: [justo(`La ${tx.s}`), porque(tx).slice(`La ${tx.s}`.length)] }, { texto: ms[0] }, { texto: ms[1] }],
      respuesta: [buena(L), ': ', justo(`Oración ${tx.s}`)],
    });
  }
  // «Así se resuelve»: hoja de simulacro con cinco alternativas.
  function resuelveDe(R, regla, datos, pide) {
    const tx = R.tx, alts = altsDe(tx, R.L), sop = simTx(R.n, tx, alts.map(a => `Oración ${a.j}`)), ms = malasDe(tx, alts);
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ¿Qué oración se debe eliminar de «${tx.titulo}»?`,
      datos: typeof datos === 'function' ? datos(tx) : datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', `Oración ${tx.s}`],
      pasos: [
        { tipo: 'pide', texto: pide || `Piden la oración que sobra en «${tx.titulo}»: la que, quitada, no deja pérdida.` },
        { tipo: 'datos', texto: `El texto trata de ${tx.asp}, y la oración 1 ${tx.o[0].p ? 'presenta ese tema' : 'es la primera que se lee'}.` },
        { tipo: 'regla', texto: regla },
        { tipo: 'aplica', texto: ms[0] },
        { tipo: 'aplica', texto: ms[1] },
        { tipo: 'sentido', texto: [buena(R.L), ': ', justo(`oración ${tx.s}`), '. ', porque(tx)],
          dibujo: { datos: sop, estado: estSol(tx, 'h', { tachar: [`h${tx.s}`, ...alts.filter(a => a.j !== tx.s).map(a => a.L)], marcas: Object.assign(marcasSol(tx, 'h'), { [R.L]: 'f' }) }) } },
      ],
    };
  }
  // «Ahora tú»: la hoja trae el texto; las opciones son los números. Dos incorrectas no comparten código.
  function ahoraDe(lista, base, s, datos, conCrit) {
    const A = lista[s % lista.length], tx = A.tx, num = base + (s % lista.length);
    const ops = tx.o.map(x => opcion(tx, x.n)), cods = ops.filter(x => x.error).map(x => x.error);
    if (new Set(cods).size !== cods.length) falla(`${tx.titulo}: dos incorrectas con el mismo código (${cods})`);
    const sop = simTx(num, tx);
    return {
      pregunta: preguntaDe(tx, conCrit), datos: typeof datos === 'function' ? datos(tx) : datos,
      dibujo: { datos: sop, estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: porque(tx), ecuacion: [justo(`Oración ${tx.s}`), ' sobra'], dibujo: { datos: sop, estado: estSol(tx, 'h') } },
    };
  }

  // ---------- El juego de tapar (ideas 1 a 4): una cinta tapa una oración y la lectura dice qué se pierde ----------
  // El control «Tapar» (ninguna, 1 a 5) es la alternativa al arrastre para el teclado y el lector de pantalla. Lo que se
  // pierde lo calcula `sinElla`, el mismo motor de los ejercicios.
  function juegoTapar(tx, J) {
    const datos = figTx(tx);
    const estado = val => {
      const k = val.k;
      if (!k) return {};
      const marcas = {};
      if (k === tx.s) { if (tx.S.con) marcas[`s${tx.S.con}`] = 'i'; } else { const q = quien(tx, k); if (q) marcas[`s${q.m}`] = 'o'; }
      return { tapar: [`s${k}`], marcas, fondo: true };
    };
    const lectura = val => {
      const k = val.k;
      if (!k) return ['Con las ', `${tx.n}`, ' oraciones, el texto se lee entero'];
      if (k === tx.s) return [justo(`Sin la ${k}`), ', no se pierde nada'];
      return [prop(`Sin la ${k}`), `, ${sinElla(tx, k)}`];
    };
    const hay = { o: tx.o.some(x => x.n !== tx.s && quien(tx, x.n)), i: !!tx.S.con };
    const leyenda = [{ s: 'cinta', t: 'franja gris que tapa una oración' }]
      .concat(hay.o ? [{ s: prop('naranja'), t: 'oración que queda sin lo que retoma' }] : [])
      .concat(hay.i ? [{ s: cubre('turquesa'), t: J.turquesa }] : [])
      .concat([{ s: justo('violeta'), t: 'sin ella no se pierde nada' }]);
    const juego = {
      consigna: J.consigna, mision: { texto: J.mision, logrado: val => val.k === tx.s, bien: J.bien }, voz: J.voz, leyenda,
      controles: [{ id: 'k', etiqueta: 'Tapar', opciones: [{ valor: 0, texto: 'ninguna' }].concat(tx.o.map(x => ({ valor: x.n, texto: `la ${x.n}` }))), inicio: 0 }],
      dibujo: val => ({ datos, estado: estado(val) }),
      lectura, minimo: 3,
      // Arrastra la cinta a una oración: la tapa, y el texto se relee sin ella.
      arrastres: [{
        id: 'cinta', etiqueta: 'cinta que tapa una oración', color: 'c-o',
        donde: val => RV().ancla(datos, `s${val.k || 1}`, val.k ? undefined : 'fin'),
        mover: pt => ({ k: +RV().cercana(datos, pt, tx.o.map(x => `s${x.n}`)).slice(1) }),
      }],
    };
    return juego;
  }

  // ---------- Los Datos (contrato, punto 13): qué se elimina y el criterio que se practica ----------
  const D_SOBRA = 'Se elimina la oración que sobra: sin ella, el texto no pierde nada.';
  const D_IMP = 'Impertinente: la oración que habla de otro asunto, o de otro aspecto del tema que desarrollan las demás.';
  const D_RED = 'Redundante: la oración que dice lo mismo que otra, aunque con otras palabras; sobra la que dice menos.';
  const D_INC = 'Incompatible: la oración que niega lo que el texto afirma, sobre lo mismo y al mismo tiempo.';
  const D_NEC = 'No sobra la oración que otra retoma, ni la que trae algo que ninguna otra dice.';
  const D_POR = { imp: D_IMP, red: D_RED, inc: D_INC };

  // ---------- Idea 1: lo que se sale del tema (conserva su id; etapa 11) ----------
  // Cambia: la oración tapada. Permanece: el folleto de la totora. Progresa: de una oración que parece del tema por una
  // palabra («Titicaca») a ver que habla de otra cosa. Se reserva: el mismo animal con otro aspecto (predicción). Debe
  // verse: que sin la 4 no se pierde nada, aunque diga «Titicaca».
  // Objeto de la primera pantalla: el folleto de una asociación de artesanos de Puno, para los visitantes.
  // Colores: la oración que queda sin lo que retoma, o; la lectura sin pérdida, f.
  // Códigos: RV38 (la que presenta), RV30 (un dato), RVE4 (la que otra retoma), RVE5 (del aspecto sin las palabras del
  // título), RVE6 (otro momento).
  const M_TOT = ['folleto', 'Folleto de artesanos de Puno', 'la asociación de artesanos', 'los visitantes'];
  const TOTORA = E('La totora del Titicaca', M_TOT, 'la totora', [
    ['La totora es una planta que crece en las orillas del lago Titicaca.', { p: 1, d: 'de qué planta se habla' }],
    ['Con sus tallos secos se tejen balsas, esteras y canastas.', { d: 'qué se teje con sus tallos', r: [[1, 'sus tallos', 'La totora']] }],
    ['Su parte tierna, junto a la raíz, también se come.', { d: 'que una parte se come', r: [[1, 'Su parte tierna', 'La totora']] }],
    ['En el Titicaca se crían truchas en jaulas que flotan.', { sobra: 'imp', fuera: 'de la crianza de truchas' }],
    ['Cada año, los pobladores cortan la totora vieja para que brote la nueva.', { d: 'cómo se renueva la planta' }],
  ]);
  const JUEGO_1 = juegoTapar(TOTORA, {
    consigna: 'Una asociación de artesanos escribió este folleto para los visitantes, pero una oración se sale del tema.',
    mision: 'Tapa la oración que se puede quitar sin que el folleto pierda nada.',
    bien: 'Sin la 4 nada se pierde: habla de truchas, aunque diga «Titicaca».',
    voz: '¿De qué habla cada oración: de la totora o de otra cosa?',
  });

  // La predicción: el mismo animal, otro aspecto. El juego mostró otro asunto (truchas); aquí la oración que sobra dice
  // «alpaca» y habla de la alpaca, pero no de su esquila.
  const ESQUILA = E('La esquila de la alpaca', ['cartel', 'Cartel del local comunal', 'la comunidad', 'los criadores'], 'la esquila de la alpaca', [
    ['Para la esquila, primero se lleva cada alpaca a un corral limpio y seco.', { p: 1, d: 'dónde se la lleva primero' }],
    ['Antes de cortar, se amarran las patas del animal para que no se lastime.', { d: 'cómo se sujeta al animal', rol: 'sinpal' }],
    ['La alpaca vive en la puna, por encima de los cuatro mil metros de altura.', { sobra: 'imp', fuera: 'de dónde vive la alpaca' }],
    ['Con tijeras, se corta la fibra del lomo en una sola pieza, el vellón.', { d: 'cómo se corta la fibra' }],
  ]);
  const D_IDEA1 = [D_SOBRA, D_IMP];
  const REGLA1 = 'Sobra la oración que habla de otro asunto o de otro aspecto del tema, aunque repita palabras del título.';

  // «Así se resuelve»: cuatro hojas de cinco oraciones; la que sobra en la 2, 3, 4 y 5, y la letra en C, A, E y B (en la
  // unidad, cada letra cuatro veces en las 20 hojas).
  const RESUELVE_1 = [
    { n: 9, L: 'C', tx: E('La quinua sin amargor', null, 'cómo se le quita el amargor a la quinua', [
      ['Antes de cocinar la quinua, hay que quitarle su sabor amargo.', { p: 1, d: 'qué hay que hacer antes de cocinarla' }],
      ['Bolivia y el Perú venden quinua a muchos países de Europa y de Asia.', { sobra: 'imp', fuera: 'de su venta a otros países' }],
      ['Para eso, se lava el grano varias veces, frotándolo con las manos.', { d: 'cómo se le quita lo amargo', r: [[1, 'Para eso', 'quitarle su sabor amargo']] }],
      ['Mientras queda amargor, el agua sale con espuma.', { d: 'cómo se sabe si sigue amarga', rol: 'sinpal' }],
      ['Cuando el agua sale limpia, la quinua ya se puede cocinar.', { d: 'cuándo termina el lavado' }],
    ]) },
    { n: 10, L: 'A', tx: E('La vicuña', null, 'la vicuña y su cuidado', [
      ['La vicuña estuvo a punto de desaparecer en los años sesenta.', { p: 1, d: 'qué le pasó a la vicuña' }],
      ['Para protegerla, el Perú prohibió cazarla y creó reservas en la puna.', { d: 'qué se hizo para salvarla', r: [[1, 'protegerla', 'La vicuña']] }],
      ['De la lana de oveja se hacen frazadas en muchas casas del campo.', { sobra: 'imp', fuera: 'de la lana de oveja' }],
      ['Hoy las comunidades la esquilan viva en el chaccu y después la sueltan.', { d: 'cómo se aprovecha sin matarla' }],
      ['Gracias a esas medidas, ahora hay más de doscientas mil vicuñas en el país.', { d: 'cuántas vicuñas hay ahora', r: [[2, 'esas medidas', 'prohibió cazarla']] }],
    ]) },
    { n: 11, L: 'E', tx: E('Las islas de los uros', null, 'cómo se construyen las islas flotantes', [
      ['Los uros viven en islas flotantes que ellos mismos construyen.', { p: 1, d: 'quiénes las construyen' }],
      ['Primero, cortan bloques de raíces de totora que flotan.', { d: 'el primer paso de la construcción' }],
      ['Después, amarran esos bloques con sogas y los cubren con totora seca.', { d: 'cómo se unen los bloques', r: [[2, 'esos bloques', 'bloques de raíces']] }],
      ['Desde la isla Taquile se ven los nevados de Bolivia en días despejados.', { sobra: 'imp', fuera: 'de lo que se ve desde Taquile' }],
      ['Como la totora de abajo se pudre, cada pocas semanas se agrega una capa nueva.', { d: 'cómo se mantiene la isla' }],
    ]) },
    { n: 12, L: 'B', tx: E('El cultivo de la kañiwa', null, 'el cultivo de la kañiwa', [
      ['La kañiwa es un grano andino que se cultiva en las zonas más frías del altiplano.', { p: 1, d: 'qué es la kañiwa' }],
      ['Se siembra en setiembre, cuando empiezan las primeras lluvias.', { d: 'cuándo se siembra', rol: 'sinpal' }],
      ['Aguanta heladas y sequías que dañan a otros cultivos.', { d: 'qué clima aguanta' }],
      ['Su cosecha se hace en abril, antes de que los granos caigan al suelo.', { d: 'cuándo se cosecha', r: [[1, 'Su cosecha', 'La kañiwa']] }],
      ['Con su harina tostada se prepara el cañihuaco para el desayuno.', { sobra: 'imp', fuera: 'de cómo se come' }],
    ]) },
  ];

  // «Ahora tú»: seis casos; el otro asunto y el otro aspecto, con cuatro y con cinco oraciones. Dos incorrectas no
  // comparten código. Ningún texto es de «Así se resuelve», de los ejemplos ni de la predicción.
  const AHORA_1 = [
    { tx: E('El colibrí', null, 'cómo se alimenta el colibrí', [
      ['El colibrí se alimenta del néctar de las flores.', { p: 1, d: 'de qué se alimenta' }],
      ['La cantuta, símbolo nacional, puede ser roja, amarilla o blanca.', { sobra: 'imp', fuera: 'del color de la cantuta' }],
      ['Para sacarlo, mete en cada flor su pico largo y delgado.', { d: 'cómo saca el néctar', r: [[1, 'sacarlo', 'néctar']] }],
      ['Además, atrapa insectos pequeños, que le dan proteína.', { d: 'que también come insectos', rol: 'sinpal' }],
    ]) },
    { tx: E('El arreglo del reloj de Lampa', null, 'cómo se arregló el reloj', [
      ['El reloj de la plaza de Lampa se detuvo en enero.', { p: 1, d: 'qué reloj se detuvo' }],
      ['Un relojero de Puno revisó la máquina y encontró un engranaje roto.', { d: 'qué falla tenía' }],
      ['Como no había repuesto, él mismo talló uno de bronce.', { d: 'cómo consiguió la pieza', r: [[2, 'él mismo', 'Un relojero']] }],
      ['Desde marzo, el reloj vuelve a dar la hora.', { d: 'cuándo volvió a funcionar', rol: 'tiempo' }],
      ['Alrededor del reloj hay bancas de piedra y faroles antiguos.', { sobra: 'imp', fuera: 'de cómo es la plaza' }],
    ]) },
    { tx: E('El agua de lluvia del colegio', null, 'cómo el colegio junta agua de lluvia', [
      ['El colegio de Cabanillas junta el agua de lluvia que cae en sus techos.', { p: 1, d: 'qué hace el colegio' }],
      ['En el campo, el pasto de las vacas también crece con ella.', { sobra: 'imp', fuera: 'del pasto de las vacas' }],
      ['Unas canaletas la llevan hasta un tanque de plástico.', { d: 'cómo llega al tanque' }],
      ['Desde ese tanque, riegan el biohuerto en los meses secos.', { d: 'para qué la usan', r: [[3, 'ese tanque', 'un tanque de plástico']] }],
    ]) },
    { tx: E('La feria del libro', null, 'la feria del libro del colegio', [
      ['El colegio organizó su primera feria del libro en octubre.', { p: 1, d: 'qué organizó el colegio' }],
      ['Cada aula armó un puesto con libros que ya no usaba.', { d: 'qué hizo cada aula' }],
      ['Un pliego de papel se fabrica con pulpa de madera.', { sobra: 'imp', fuera: 'de cómo se fabrica el papel' }],
      ['Los alumnos los cambiaron por otros, sin pagar nada.', { d: 'cómo se cambiaban', r: [[2, 'los cambiaron', 'libros que ya no usaba']] }],
      ['Lo que sobró se donó a la biblioteca municipal.', { d: 'qué pasó con lo que quedó', rol: 'sinpal' }],
    ]) },
    { tx: E('La trucha frita', null, 'cómo se prepara la trucha frita', [
      ['Para preparar trucha frita se necesita una trucha fresca, limón, sal y harina.', { p: 1, d: 'qué se necesita' }],
      ['Para prepararla, se limpia el pescado y se le echa sal y limón.', { d: 'cómo se aliña' }],
      ['Luego se pasa por harina y se fríe en aceite bien caliente.', { d: 'cómo se fríe', rol: 'sinpal' }],
      ['La trucha llegó al Titicaca desde otros países hace unos ochenta años.', { sobra: 'imp', fuera: 'de cómo llegó al lago' }],
    ]) },
    { tx: E('Cómo se baila el huaino', null, 'cómo se baila el huaino', [
      ['El huaino se baila en pareja, con pasos cortos y rápidos.', { p: 1, d: 'cómo se baila' }],
      ['Muchos huainos se graban hoy en estudios de Lima y de Juliaca.', { sobra: 'imp', fuera: 'de cómo se graban' }],
      ['Los bailarines zapatean fuerte al ritmo de la música.', { d: 'cómo marcan el ritmo', rol: 'sinpal' }],
      ['En la parte final, la fuga, el ritmo se acelera.', { d: 'qué pasa al final' }],
      ['Entonces, las parejas giran y agitan pañuelos.', { d: 'cómo termina el baile', r: [[4, 'Entonces', 'la fuga']] }],
    ]) },
  ];

  // Ejemplos resueltos de la idea 1. La figura es el texto en su soporte, sin marcas. Nivel 1: cuatro oraciones y el
  // criterio dicho. Nivel 2: cinco oraciones y una trampa (la del aspecto sin las palabras del título, la de otro
  // momento). Nivel 3: la hoja de simulacro con cinco alternativas; las correctas son A, B, C, D y E. La clave de cada
  // uno la confirma el juez de la prueba de la unidad.
  const M = (s, l, de, para) => [s, l, de, para];
  const EJ1 = (n, tx) => ejemplo(n, tx, true, D_IDEA1);
  const EJ1X = (tx, num, L) => ejemplo(3, tx, true, D_IDEA1, { num, L });
  const EJEMPLOS_1 = [
    EJ1(1, E('El cuy en la cocina', M('cuaderno', 'Cuaderno de Ciencias de Rosa', 'Rosa', 'su exposición'), 'cómo se cría el cuy', [
      ['En muchas casas del campo, el cuy se cría en la cocina.', { p: 1, d: 'dónde se cría' }],
      ['El conejo tiene las orejas mucho más largas que el cuy.', { sobra: 'imp', fuera: 'de las orejas del conejo' }],
      ['En la cocina, el fogón lo protege del frío de la noche.', { d: 'por qué se cría allí', r: [[1, 'En la cocina', 'la cocina']] }],
      ['Come alfalfa, cáscaras de papa y restos de verduras.', { d: 'qué come' }],
    ])),
    EJ1(1, E('La pileta de Juli', M('cartel', 'Cartel de la municipalidad de Juli', 'la municipalidad', 'los visitantes'), 'la pileta de la plaza', [
      ['La plaza de Juli tiene en el centro una pileta de piedra.', { p: 1, d: 'qué hay en la plaza' }],
      ['Ese pueblo está a unos ochenta kilómetros de Puno.', { sobra: 'imp', fuera: 'de la distancia a Puno' }],
      ['Su agua cae desde una taza tallada en forma de flor.', { d: 'cómo cae el agua', r: [[1, 'Su agua', 'una pileta']] }],
      ['Los niños se sientan en su borde por las tardes.', { d: 'quiénes la usan' }],
    ])),
    EJ1(1, E('Hervir el agua', M('puerta', 'Puerta de la posta de Ácora', 'la posta', 'las familias'), 'por qué conviene hervir el agua', [
      ['Hervir el agua de pozo antes de tomarla cuida la salud.', { p: 1, d: 'qué conviene hacer' }],
      ['El calor mata muchos microbios que causan diarrea.', { d: 'por qué cuida la salud' }],
      ['Basta que hierva un minuto y que se tape al enfriarse.', { d: 'cuánto tiempo hervirla' }],
      ['En Ácora, varios pozos se cavaron hace más de veinte años.', { sobra: 'imp', fuera: 'de cuándo se cavaron los pozos' }],
    ])),
    EJ1(1, E('La cancha nueva', M('mural', 'Periódico mural de 4.º A', 'el municipio escolar', 'todo el colegio'), 'el uso de la cancha nueva', [
      ['La cancha nueva del colegio se puede usar desde este lunes.', { p: 1, d: 'desde cuándo se usa' }],
      ['El fútbol se juega con once jugadores por equipo.', { sobra: 'imp', fuera: 'de cuántos juegan al fútbol' }],
      ['En el recreo, la usan primero los alumnos de primaria.', { d: 'quiénes la usan en el recreo', r: [[1, 'la usan', 'La cancha nueva']] }],
      ['Por las tardes, se reserva en la dirección.', { d: 'cómo se reserva' }],
    ])),
    EJ1(1, E('Los niños y las heladas', M('mensaje', 'Grupo de padres de 2.º B', 'el tutor', 'los padres'), 'cómo cuidar a los niños de las heladas', [
      ['Esta semana llegan heladas fuertes a Puno, sobre todo de madrugada.', { p: 1, d: 'qué llega esta semana' }],
      ['Por eso, los niños deben venir con chompa, gorro y guantes.', { d: 'cómo deben venir', r: [[1, 'Por eso', 'heladas fuertes']] }],
      ['Ese frío también quema las hojas de las plantas de papa en la chacra.', { sobra: 'imp', fuera: 'de lo que pasa con la papa' }],
      ['Mientras duren, las clases empezarán a las ocho y media.', { d: 'a qué hora empiezan las clases' }],
    ])),

    EJ1(2, E('La chacra de Mario', M('cuaderno', 'Cuaderno de Comunicación de Mario', 'Mario', 'su descripción'), 'cómo riega Mario su chacra', [
      ['Mario riega su chacra de habas con el agua de un canal.', { p: 1, d: 'cómo riega su chacra' }],
      ['El canal baja de un manantial que nunca se seca.', { d: 'de dónde viene el agua', r: [[1, 'El canal', 'un canal']] }],
      ['Cada sábado, abre una compuerta de madera por dos horas.', { d: 'cuándo y cuánto riega', rol: 'sinpal' }],
      ['Las habas se comen tostadas, sancochadas o en un guiso con queso.', { sobra: 'imp', fuera: 'de cómo se comen las habas' }],
      ['Con ese riego, la chacra da buena cosecha aunque no llueva.', { d: 'para qué sirve el riego', r: [[3, 'ese riego', 'abre una compuerta']] }],
    ])),
    EJ1(2, E('La visita al museo', M('mural', 'Periódico mural de 5.º C', 'el equipo de Historia', 'todo el colegio'), 'la visita de 5.º C al museo', [
      ['El viernes, 5.º C visitó un museo de Puno.', { p: 1, d: 'qué hizo el aula' }],
      ['Allí vieron cerámicas y tejidos de hace más de mil años.', { d: 'qué vieron', r: [[1, 'Allí', 'un museo de Puno']] }],
      ['La guía explicó cómo se teñían los hilos con plantas.', { d: 'qué explicó la guía' }],
      ['Al final, cada alumno dibujó la pieza que más le gustó.', { d: 'cómo terminó la visita', rol: 'sinpal' }],
      ['Los museos de Lima abren también los domingos.', { sobra: 'imp', fuera: 'de los museos de Lima' }],
    ])),
    EJ1(2, E('Las hierbas del huerto', M('folleto', 'Folleto del biohuerto del colegio', 'el club de Ciencias', 'las familias'), 'las hierbas del huerto', [
      ['En el huerto del colegio crecen hierbas que se usan en casa.', { p: 1, d: 'qué crece en el huerto' }],
      ['Una malla lo rodea para que no entren los perros.', { sobra: 'imp', fuera: 'de cómo se protege el huerto' }],
      ['La muña se toma en infusión después de comer.', { d: 'para qué se usa la muña', rol: 'sinpal' }],
      ['El huacatay da sabor a la ocopa y a los guisos.', { d: 'para qué sirve el huacatay' }],
      ['Esas dos plantas se regalan a las familias en la feria de junio.', { d: 'qué se hace con ellas', r: [[3, 'Esas dos plantas', 'La muña'], [4, 'Esas dos plantas', 'El huacatay']] }],
    ])),
    EJ1(2, E('La final de vóley', M('mensaje', 'Grupo del equipo de vóley', 'la profesora Ana', 'las jugadoras'), 'el viaje a la final de vóley', [
      ['El sábado jugamos la final del campeonato contra el colegio de Ayaviri.', { p: 1, d: 'qué partido es' }],
      ['Nos reunimos a las siete en la puerta del colegio.', { d: 'dónde y a qué hora se reúnen' }],
      ['El vóley se inventó en Estados Unidos hace más de cien años.', { sobra: 'imp', fuera: 'de dónde se inventó el vóley' }],
      ['Un bus nos llevará a Ayaviri y nos traerá de vuelta.', { d: 'cómo viajan', rol: 'sinpal' }],
      ['Cada jugadora debe llevar su uniforme y una botella de agua.', { d: 'qué hay que llevar' }],
    ])),
    EJ1(2, E('Los panes de doña Rosa', M('cartel', 'Cartel de una panadería de Ayaviri', 'doña Rosa', 'sus clientes'), 'los panes que vende doña Rosa', [
      ['En esta panadería se venden tres tipos de pan.', { p: 1, d: 'cuántos tipos de pan hay' }],
      ['El pan de anís sale a las seis de la mañana.', { d: 'a qué hora sale el de anís' }],
      ['La chapla, redonda y plana, sale a las siete.', { d: 'a qué hora sale la chapla', rol: 'sinpal' }],
      ['Doña Rosa aprendió a hornear con su abuela en Ayaviri.', { sobra: 'imp', fuera: 'de cómo aprendió doña Rosa' }],
      ['Los panes de maíz se hornean solo los domingos.', { d: 'cuándo hay pan de maíz' }],
    ])),

    EJ1X(E('El telar de cintura', null, 'cómo se teje en el telar de cintura', [
      ['En Taquile, muchas personas tejen fajas en un telar de cintura.', { p: 1, d: 'quiénes tejen y en qué' }],
      ['Una punta del telar se amarra a un poste, y la otra, a la cintura de quien teje.', { d: 'cómo se arma el telar' }],
      ['Las fajas de Taquile se venden en la plaza de la isla.', { sobra: 'imp', fuera: 'de dónde se venden las fajas' }],
      ['Al echar el cuerpo hacia atrás, se tensan los hilos.', { d: 'cómo se tensan los hilos', rol: 'sinpal' }],
      ['Así, los dibujos de la faja salen parejos.', { d: 'para qué se tensan', r: [[4, 'Así', 'se tensan los hilos']] }],
    ]), 21, 'A'),
    EJ1X(E('Las lluvias y la siembra', null, 'la lluvia del altiplano y la siembra', [
      ['En el altiplano, casi toda la lluvia del año cae entre diciembre y marzo.', { p: 1, d: 'cuándo cae la lluvia' }],
      ['De mayo a agosto, en cambio, casi no llueve.', { d: 'cuándo no llueve', rol: 'contraste' }],
      ['Por eso, las familias siembran en setiembre y octubre.', { d: 'cuándo se siembra', r: [[1, 'Por eso', 'casi toda la lluvia']] }],
      ['Así, las plantas crecen con las lluvias del verano.', { d: 'por qué se siembra entonces', r: [[3, 'Así', 'siembran en setiembre']] }],
      ['La lluvia ácida daña los bosques de otros continentes.', { sobra: 'imp', fuera: 'de la lluvia ácida' }],
    ]), 22, 'B'),
    EJ1X(E('Las ollas de Pucará', null, 'cómo se hacen las ollas de barro', [
      ['En Pucará, varias familias hacen ollas de barro.', { p: 1, d: 'quiénes hacen ollas' }],
      ['Pucará es conocida también por sus toritos de cerámica.', { sobra: 'imp', fuera: 'de los toritos de cerámica' }],
      ['Primero, mezclan arcilla con arena y agua hasta formar una masa.', { d: 'cómo preparan la masa' }],
      ['Con esa masa, dan forma a la olla girándola con las manos.', { d: 'cómo le dan forma', r: [[3, 'esa masa', 'una masa']] }],
      ['Después de secarlas al sol, las queman en un horno de leña.', { d: 'cómo terminan las ollas', rol: 'sinpal' }],
    ]), 23, 'C'),
    EJ1X(E('Los buses de Juliaca a Puno', null, 'cómo se viaja en bus entre Juliaca y Puno', [
      ['Entre Juliaca y Puno hay buses cada diez minutos.', { p: 1, d: 'cada cuánto salen' }],
      ['El viaje dura unos cuarenta y cinco minutos.', { d: 'cuánto dura el viaje' }],
      ['El pasaje se paga al subir, en efectivo o con el celular.', { d: 'cómo se paga', rol: 'sinpal' }],
      ['Juliaca tiene el único aeropuerto comercial de la región.', { sobra: 'imp', fuera: 'del aeropuerto de Juliaca' }],
      ['En la noche, el último bus sale a las diez.', { d: 'a qué hora sale el último', rol: 'palabra', w: 'bus' }],
    ]), 24, 'D'),
    EJ1X(E('El periódico mural', null, 'cómo se arma el periódico mural', [
      ['Cada mes, un aula distinta arma el periódico mural del colegio.', { p: 1, d: 'quién arma el mural' }],
      ['Los periódicos de papel se imprimen de madrugada.', { sobra: 'imp', fuera: 'de cuándo se imprimen los periódicos' }],
      ['Primero, el aula elige un tema y reparte las secciones.', { d: 'cómo se empieza' }],
      ['Cada grupo escribe su sección y la ilustra.', { d: 'qué hace cada grupo', r: [[3, 'su sección', 'las secciones']] }],
      ['El último viernes del mes, se pega todo en el mural del patio.', { d: 'cuándo se pega', rol: 'sinpal' }],
    ]), 25, 'E'),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k): en un juicio, la prueba que no se refiere a los hechos que se
  // discuten se rechaza, aunque sea verdadera. Verificado (2 dic, búsqueda web; texto en LP Derecho): Código Procesal
  // Civil, art. 190, «Pertinencia e improcedencia»: los medios probatorios deben referirse a los hechos; los que no, el
  // juez los declara improcedentes.
  const MUNDO_1 = {
    hecho: 'El juez rechaza la prueba que no viene al caso',
    parrafos: [
      'En un juicio civil del Perú, cada parte presenta pruebas: contratos, recibos, fotos o testigos. El artículo 190 del Código Procesal Civil manda que esas pruebas se refieran a los hechos que se discuten en el juicio. Si una prueba trata de otra cosa, el juez la declara improcedente y no la admite.',
      'No importa que la prueba sea verdadera ni que nombre a las mismas personas del juicio. Si se discute una deuda, la foto de una fiesta de esas personas no dice nada de la deuda. Así el juicio no se llena de papeles que no sirven para decidir.',
    ],
    pregunta: {
      texto: 'En un juicio por los daños que dejó una inundación en una casa, ¿qué prueba rechazaría el juez por no venir al caso?',
      opciones: [
        { id: 'c', texto: 'Una foto del dueño bailando en una fiesta', correcta: true },
        { id: 'e1', texto: 'Las fotos de las paredes mojadas de la casa', error: 'RV30', siFuera: 'Es cierto que son solo fotos, pero muestran el daño que se discute: se refieren a los hechos del juicio, y el juez las admite.' },
        { id: 'e2', texto: 'El informe del gasfitero sobre el tubo', error: 'RVE5', siFuera: 'Es cierto que no dice «inundación», pero explica de dónde salió el agua: habla de los hechos del juicio, y se admite.' },
      ],
      porque: 'La foto de la fiesta muestra a la misma persona, pero no dice nada de la inundación ni de los daños: no se refiere a los hechos que se discuten.',
    },
    fuente: 'Código Procesal Civil del Perú (1993), art. 190, «Pertinencia e improcedencia».',
  };

  const impertinencia = {
    id: 'impertinencia',
    titulo: 'Lo que se sale del tema',
    pregunta: '¿Cuándo una oración se sale del tema?',
    temas: ['Impertinencia'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto de la totora', texto: 'Una asociación de artesanos de Puno escribió un folleto sobre la totora para los visitantes. En el borrador se coló una oración que no tiene que ver con lo demás, y hay que encontrarla.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(TOTORA), estado: {} } },
        { titulo: 'Eliminar una oración', texto: 'En el examen de admisión, un texto de cinco oraciones numeradas trae una que sobra. Se pide eliminarla: decir cuál es, sin cambiar nada más. Sin ella, el texto no pierde nada.' },
        { titulo: 'Tema y aspecto', texto: 'El tema dice de qué trata un texto; el aspecto, qué parte de ese tema desarrolla. «El cuy» es un tema; «cómo se cría el cuy» y «qué se cocina con cuy» son dos aspectos distintos de ese tema.' },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra la cinta a una oración, o elige su número en «Tapar»: la oración queda tapada. Relee el folleto sin ella y mira la lectura, que dice qué se pierde.' },
      ],
    },
    actividad: 'Tapar cada oración del folleto de la totora y releer sin ella.',
    aprendizaje: 'Sobra la oración que habla de otro asunto o de otro aspecto del tema, aunque repita palabras del título.',
    ejemplos: EJEMPLOS_1,
    juega: JUEGO_1,
    predice: {
      pregunta: 'En el cartel del local comunal, ¿qué oración se elimina por impertinente?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      orden: 'fijo',
      opciones: ESQUILA.o.map(x => opcion(ESQUILA, x.n)),
      dibujo: fig(figTx(ESQUILA, 'c')),
      revelar: fig(figTx(ESQUILA, 'c'), { marcas: { c3: 'f' }, tachar: ['c3'], fondo: true }),
      coincide: 'Coincide: la 3 dice «alpaca», pero habla de dónde vive, no de la esquila.',
    },
    mira: {
      haz: ['Revisa la 2 y la 4', 'Revisa la 3'],
      datos: figTx(ESQUILA, 'c'),
      voz: 'Primero el aspecto; después, cada oración.',
      pasos: [
        { estado: { marcas: { c1: 'i' }, fondo: true, nuevo: ['c1'] }, texto: 'El título dice el tema y su aspecto: la esquila de la alpaca. La 1 cuenta el primer paso; las demás tienen que hablar de eso.',
          ecuacion: ['el texto: ', cubre('la esquila')] },
        { estado: { marcas: { c1: 'i', c2: 'i', c4: 'i' }, fondo: true, nuevo: ['c2', 'c4'] }, texto: 'La 2 y la 4 siguen con la esquila: se sujeta al animal y se corta la fibra. La 2 no dice «alpaca» ni «esquila», y aun así habla de eso.',
          ecuacion: [cubre('2'), ' y ', cubre('4'), ': la esquila'] },
        { estado: { marcas: { c1: 'i', c2: 'i', c4: 'i', c3: 'f' }, tachar: ['c3'], fondo: true, nuevo: ['c3'] }, texto: 'La 3 dice «alpaca», pero habla de dónde vive: otro aspecto. Sin ella no se pierde nada de la esquila.',
          ecuacion: [justo('3'), ': habla de otra cosa'] },
      ],
    },
    regla: {
      texto: 'Una oración es impertinente si habla de otro asunto, o de otro aspecto del mismo tema, aunque repita palabras del título. Para saberlo, primero di qué aspecto desarrollan las demás oraciones; sobra la que no habla de eso. Una oración puede seguir en ese aspecto sin repetir ninguna palabra del título, y se queda.',
      ecuacion: [cubre('lo que desarrollan las demás'), ' ≠ ', justo('de lo que habla una'), ' → sobra'],
      voz: 'Antes de eliminar, di qué aspecto desarrolla el texto.',
      condicion: 'la oración no dice nada del aspecto que desarrollan las demás, aunque comparta con ellas una palabra.',
      dibujo: fig(figTx(ESQUILA, 'c'), { marcas: { c1: 'i', c2: 'i', c4: 'i', c3: 'f' }, tachar: ['c3'], fondo: true }),
    },
    mundo: MUNDO_1,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_1[s % RESUELVE_1.length], REGLA1, D_IDEA1); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro texto. Di primero qué aspecto desarrolla.',
      generar(s) { return ahoraDe(AHORA_1, 13, s, D_IDEA1, true); },
    },
  };

  // ---------- Idea 2: lo que repite sin aportar (conserva su id; etapa 11) ----------
  // Cambia: la oración tapada. Permanece: el afiche de la cocina mejorada. Progresa: de dos oraciones que comparten
  // palabras («humo») a ver cuál de las dos dice más. Se reserva: dos oraciones que dicen lo mismo sin una palabra en
  // común, y otra que repite una palabra pero trae algo nuevo (predicción). Debe verse: que sin la 4 no se pierde nada,
  // porque la 3 ya lo dice y dice más.
  // Objeto de la primera pantalla: el afiche de la posta de Cabana, para las familias.
  // Colores: la que ya dice lo mismo, i; la que queda sin lo que retoma, o; la lectura sin pérdida, f.
  // Códigos: RVE2 (se quita la que dice más), RVE3 (se quita la que repite una palabra y aporta), RV38, RV30, RVE4,
  // RVE6, RVE8.
  const COCINA = E('La cocina mejorada', ['puerta', 'Afiche de la posta de Cabana', 'la posta de salud', 'las familias'], 'la cocina mejorada', [
    ['Muchas familias del campo cocinan con leña dentro de la casa.', { p: 1, d: 'cómo cocinan las familias' }],
    ['El humo de esa leña irrita los ojos y daña los pulmones.', { d: 'qué daño hace el humo', r: [[1, 'esa leña', 'con leña']] }],
    ['Una cocina mejorada saca el humo fuera de la casa por una chimenea.', { d: 'qué hace la cocina mejorada' }],
    ['El humo de la leña ya no se queda dentro de la casa.', { sobra: 'red', con: 3, mas: 'que el humo sale por una chimenea' }],
    ['Además, gasta menos leña que el fogón de siempre.', { d: 'que ahorra leña', r: [[3, 'gasta', 'Una cocina mejorada']] }],
  ]);
  const JUEGO_2 = juegoTapar(COCINA, {
    consigna: 'La posta de Cabana pegó este afiche para las familias, pero una de sus oraciones no le agrega nada.',
    mision: 'Tapa la oración que se puede quitar sin que el afiche pierda nada.',
    bien: 'Sin la 4 nada se pierde: la 3 dice que el humo sale, y por dónde.',
    voz: '¿Qué dice cada oración que no diga otra?',
    turquesa: 'la que dice lo mismo y más',
  });

  // La predicción: dos oraciones dicen lo mismo sin compartir palabras (la 2 y la 3), y la 4 repite una idea, pero trae
  // algo nuevo.
  const FIBRA = E('La fibra de alpaca', ['folleto', 'Folleto de una tienda de Puno', 'la tienda', 'los compradores'], 'la fibra de alpaca', [
    ['La fibra de alpaca se produce sobre todo en Puno.', { p: 1, d: 'dónde se produce' }],
    ['Abriga más que la lana de oveja y es muy suave.', { d: 'cómo es esa fibra' }],
    ['Protege del frío mejor que cualquier tejido de borrego.', { sobra: 'red', con: 2, mas: 'que además es muy suave' }],
    ['Por su suavidad, se usa en chompas para bebés.', { d: 'para qué se usa', rol: 'palabra', w: 'suavidad' }],
  ]);
  const D_IDEA2 = [D_SOBRA, D_RED];
  const REGLA2 = 'Sobra la oración que dice lo que otra ya dijo, aunque con otras palabras; de las dos, la que dice menos.';

  // «Así se resuelve»: la que sobra en la 3, 4, 5 y 2; la letra en D, B, A y C.
  const RESUELVE_2 = [
    { n: 14, L: 'D', tx: E('La sal de Maras', null, 'cómo se saca la sal en Maras', [
      ['En Maras, Cusco, la sal se saca de cientos de pozos en el cerro.', { p: 1, d: 'dónde se saca la sal' }],
      ['Un manantial muy salado llena esos pozos poco a poco.', { d: 'de dónde viene el agua', r: [[1, 'esos pozos', 'cientos de pozos']] }],
      ['El agua que entra a los pozos ya viene salada.', { sobra: 'red', con: 2, mas: 'que el agua viene de un manantial' }],
      ['Con el sol, el agua se evapora y queda una costra blanca.', { d: 'cómo se forma la sal' }],
      ['Las familias raspan esa costra y la guardan en costales.', { d: 'cómo la recogen', r: [[4, 'esa costra', 'una costra blanca']] }],
    ]) },
    { n: 15, L: 'B', tx: E('El arcoíris', null, 'cómo se forma el arcoíris', [
      ['El arcoíris aparece cuando el sol ilumina gotas de lluvia.', { p: 1, d: 'cuándo aparece' }],
      ['Cada gota separa la luz blanca del sol en colores, del rojo al violeta.', { d: 'qué hace cada gota' }],
      ['Para verlo, el sol tiene que estar a la espalda de quien mira.', { d: 'dónde tiene que estar el sol', r: [[1, 'verlo', 'El arcoíris']] }],
      ['Al atravesar el agua, la luz se separa en tonos distintos.', { sobra: 'red', con: 2, mas: 'que los colores van del rojo al violeta' }],
      ['Por eso, casi siempre se ve en la mañana o en la tarde.', { d: 'a qué hora se ve', r: [[3, 'Por eso', 'a la espalda']] }],
    ]) },
    { n: 16, L: 'A', tx: E('Las botellas del colegio', null, 'el reciclaje de botellas del colegio', [
      ['El colegio junta botellas de plástico en un cilindro del patio.', { p: 1, d: 'qué junta el colegio' }],
      ['Cada mes, una empresa las recoge y las paga por kilo.', { d: 'quién las recoge y cómo paga', r: [[1, 'las recoge', 'botellas de plástico']] }],
      ['Con ese dinero, el colegio compró pelotas para Educación Física.', { d: 'qué se compró', r: [[2, 'ese dinero', 'las paga por kilo']] }],
      ['Además, menos plástico termina en el río Coata.', { d: 'qué gana el río' }],
      ['El pago que se recibe depende del peso de lo que se lleva.', { sobra: 'red', con: 2, mas: 'que la empresa las recoge cada mes' }],
    ]) },
    { n: 17, L: 'C', tx: E('La alarma del celular', null, 'la alarma del celular', [
      ['La alarma del celular sirve para despertar a la hora elegida.', { p: 1, d: 'para qué sirve' }],
      ['Suena justo en el momento que uno escogió.', { sobra: 'red', con: 1, mas: 'que sirve para despertar' }],
      ['Si se aplaza, vuelve a sonar a los cinco o diez minutos.', { d: 'qué pasa al aplazarla' }],
      ['Algunas suben el volumen poco a poco para no asustar.', { d: 'cómo suben el volumen' }],
      ['Si el celular está en silencio, la alarma suena igual.', { d: 'qué pasa en silencio', rol: 'excepcion' }],
    ]) },
  ];

  // «Ahora tú»: seis casos; la que dice menos junto a la que dice más, con y sin palabras en común.
  const AHORA_2 = [
    { tx: E('El reloj de sol', null, 'cómo funciona el reloj de sol', [
      ['Un reloj de sol marca la hora con la sombra de una varilla.', { p: 1, d: 'cómo marca la hora' }],
      ['Al moverse el sol, esa sombra gira sobre una placa con números.', { d: 'cómo se mueve la sombra', r: [[1, 'esa sombra', 'la sombra']] }],
      ['Esa mancha oscura sirve para saber la hora.', { sobra: 'red', con: 1, mas: 'que la sombra es la de una varilla' }],
      ['De noche o con el cielo nublado, no sirve.', { d: 'cuándo no sirve', rol: 'excepcion' }],
    ]) },
    { tx: E('Los murciélagos', null, 'cómo cazan los murciélagos', [
      ['Los murciélagos cazan insectos de noche, en la oscuridad.', { p: 1, d: 'cuándo cazan' }],
      ['Para ubicar a sus presas, lanzan sonidos muy agudos.', { d: 'qué lanzan para ubicarlas' }],
      ['Esos sonidos rebotan en los insectos y vuelven a sus orejas.', { d: 'qué pasa con los sonidos', r: [[2, 'Esos sonidos', 'sonidos muy agudos']] }],
      ['Los sonidos que emiten son chillidos muy finos.', { sobra: 'red', con: 2, mas: 'que los lanzan para ubicar a sus presas' }],
      ['Con ese eco, saben dónde está cada insecto.', { d: 'para qué les sirve el eco', r: [[3, 'ese eco', 'vuelven a sus orejas']] }],
    ]) },
    { tx: E('La sangre en la altura', null, 'la sangre de quien vive en la altura', [
      ['Quien vive en la altura tiene más glóbulos rojos en la sangre.', { p: 1, d: 'qué tiene quien vive arriba' }],
      ['Su sangre lleva una mayor cantidad de esas células rojas.', { sobra: 'red', con: 1, mas: 'que eso pasa en la altura' }],
      ['Esos glóbulos llevan el oxígeno a todo el cuerpo.', { d: 'qué hacen esos glóbulos', r: [[1, 'Esos glóbulos', 'glóbulos rojos']] }],
      ['Así compensan el aire, que arriba trae menos oxígeno.', { d: 'para qué sirven más glóbulos', r: [[3, 'Así', 'llevan el oxígeno']] }],
    ]) },
    { tx: E('El girasol', null, 'cómo se mueve el girasol', [
      ['El girasol joven gira su flor siguiendo al sol durante el día.', { p: 1, d: 'qué hace de día' }],
      ['En la noche, vuelve a mirar hacia el este.', { d: 'qué hace en la noche', rol: 'tiempo' }],
      ['De día, su cabeza va acompañando el camino del sol.', { sobra: 'red', con: 1, mas: 'que eso hace la planta joven' }],
      ['Cuando madura, ya no se mueve: se queda mirando al este.', { d: 'qué hace al madurar', rol: 'excepcion' }],
      ['Así, sus flores maduras se calientan con el sol de la mañana.', { d: 'para qué mira al este', r: [[4, 'Así', 'mirando al este']] }],
    ]) },
    { tx: E('El brevete', null, 'cómo se saca el brevete', [
      ['Para sacar el brevete, primero se da un examen escrito de reglas.', { p: 1, d: 'qué examen va primero' }],
      ['Quien lo aprueba pasa a un examen de manejo en un circuito.', { d: 'qué examen viene después', r: [[1, 'lo aprueba', 'un examen escrito']] }],
      ['En el circuito, se evalúa cómo se estaciona y cómo se frena.', { d: 'qué se evalúa al manejar', rol: 'palabra', w: 'circuito' }],
      ['El de manejo se rinde después de aprobar el de reglas.', { sobra: 'red', con: 2, mas: 'que el de manejo es en un circuito' }],
    ]) },
    { tx: E('Los cactus', null, 'cómo aguantan los cactus la falta de agua', [
      ['Muchos cactus viven en desiertos donde casi no llueve.', { p: 1, d: 'dónde viven' }],
      ['Guardan agua en sus tallos gruesos durante meses.', { d: 'dónde guardan agua' }],
      ['En vez de hojas, tienen espinas, que pierden poca agua.', { d: 'por qué tienen espinas' }],
      ['Por eso, aguantan largas sequías.', { d: 'qué logran', r: [[2, 'Por eso', 'Guardan agua']] }],
      ['Por esas puntas duras casi no se les va la humedad.', { sobra: 'red', con: 3, mas: 'que las espinas están en vez de hojas' }],
    ]) },
  ];

  // Ejemplos resueltos de la idea 2 (nivel 3: la letra en B, C, D, E y A).
  const EJ2 = (n, tx) => ejemplo(n, tx, true, D_IDEA2);
  const EJ2X = (tx, num, L) => ejemplo(3, tx, true, D_IDEA2, { num, L });
  const EJEMPLOS_2 = [
    EJ2(1, E('El maíz morado', M('cuaderno', 'Cuaderno de Ciencias de Luis', 'Luis', 'su exposición'), 'el maíz morado', [
      ['El maíz morado se cultiva en los valles del Perú.', { p: 1, d: 'dónde se cultiva' }],
      ['Su color sale de una sustancia de las plantas, la antocianina.', { d: 'de dónde sale su color', r: [[1, 'Su color', 'El maíz morado']] }],
      ['Ese tono oscuro viene de algo que la planta fabrica.', { sobra: 'red', con: 2, mas: 'que la antocianina es una sustancia de las plantas' }],
      ['Con él se prepara la mazamorra morada.', { d: 'qué se prepara con él', r: [[1, 'Con él', 'El maíz morado']] }],
    ])),
    EJ2(1, E('La gaviota andina', M('folleto', 'Folleto de una reserva de Puno', 'los guardaparques', 'los visitantes'), 'la gaviota andina', [
      ['La gaviota andina vive junto a lagos y lagunas de la puna.', { p: 1, d: 'dónde vive' }],
      ['Se la ve cerca del agua, en lo alto de los Andes.', { sobra: 'red', con: 1, mas: 'que el ave es la gaviota andina' }],
      ['En la época de crías, su cabeza se pone de color café oscuro.', { d: 'cómo cambia su cabeza' }],
      ['Come peces pequeños, insectos y restos de comida.', { d: 'qué come' }],
    ])),
    EJ2(1, E('El papel reciclado', M('mural', 'Periódico mural de 3.º B', 'el club de Ciencias', 'todo el colegio'), 'cómo se recicla el papel', [
      ['El papel usado se puede reciclar para hacer papel nuevo.', { p: 1, d: 'qué se puede hacer con él' }],
      ['Primero, se remoja hasta formar una pasta.', { d: 'el primer paso' }],
      ['Esa pasta se cuela, se aplana y se deja secar.', { d: 'cómo se termina', r: [[2, 'Esa pasta', 'una pasta']] }],
      ['De las hojas viejas sale una hoja que se vuelve a usar.', { sobra: 'red', con: 1, mas: 'que eso se llama reciclar' }],
    ])),
    EJ2(1, E('El horario de la posta', M('puerta', 'Puerta de la posta de Moho', 'la posta', 'los pacientes'), 'el horario de atención de la posta', [
      ['La posta atiende de lunes a sábado, de ocho a dos.', { p: 1, d: 'qué días y horas atiende' }],
      ['Los domingos solo atiende emergencias.', { d: 'qué pasa los domingos', rol: 'excepcion' }],
      ['Seis días a la semana, atiende en las mañanas hasta las dos.', { sobra: 'red', con: 1, mas: 'que la atención empieza a las ocho' }],
      ['Para una cita, hay que llegar media hora antes.', { d: 'cuándo llegar a una cita' }],
    ])),
    EJ2(1, E('El trompo', M('cuaderno', 'Cuaderno de Arte de Ana', 'Ana', 'su clase'), 'el trompo', [
      ['El trompo es un juguete de madera que gira sobre una punta de metal.', { p: 1, d: 'qué es el trompo' }],
      ['Da vueltas y vueltas apoyado en esa punta.', { sobra: 'red', con: 1, mas: 'que la punta es de metal' }],
      ['Para lanzarlo, se le enrolla una cuerda.', { d: 'cómo se prepara', r: [[1, 'lanzarlo', 'El trompo']] }],
      ['Al jalar la cuerda de golpe, el trompo cae girando.', { d: 'qué pasa al jalar', r: [[3, 'la cuerda', 'una cuerda']] }],
    ])),

    EJ2(2, E('Las papas de la feria', M('folleto', 'Folleto de una feria de Juliaca', 'una asociación de productores', 'los visitantes'), 'las papas nativas de la feria', [
      ['En la feria se venden más de veinte variedades de papa nativa.', { p: 1, d: 'qué se vende en la feria' }],
      ['Cada una tiene su color, su forma y su sabor.', { d: 'en qué se diferencian', r: [[1, 'Cada una', 'variedades']] }],
      ['La papa huayro, de piel roja, es buena para sancochar.', { d: 'para qué sirve la huayro', rol: 'ejemplo' }],
      ['La papa amarilla se deshace al cocinarla y es ideal para el puré.', { d: 'para qué sirve la amarilla', rol: 'palabra', w: 'papa' }],
      ['Ninguna de esas variedades de papa es igual a otra.', { sobra: 'red', con: 2, mas: 'en qué se diferencian: color, forma y sabor' }],
    ])),
    EJ2(2, E('La faena del canal', M('mensaje', 'Grupo de la comunidad de Vilque', 'la directiva', 'los comuneros'), 'la faena del canal', [
      ['La faena para limpiar el canal será el sábado a las siete.', { p: 1, d: 'cuándo es la faena' }],
      ['Cada familia debe mandar a una persona con su pala.', { d: 'quién debe ir y con qué' }],
      ['Ese trabajo comunal en el canal empezará bien temprano ese día.', { sobra: 'red', con: 1, mas: 'a qué hora empieza: a las siete' }],
      ['La familia que no vaya pagará una multa de veinte soles.', { d: 'qué pasa si no va', rol: 'palabra', w: 'familia' }],
      ['Al terminar, habrá almuerzo para todos en el local.', { d: 'qué hay al terminar' }],
    ])),
    EJ2(2, E('Las llamas de carga', M('cartel', 'Cartel de un museo de Puno', 'el museo', 'los visitantes'), 'las llamas de carga', [
      ['Antes de los camiones, las llamas llevaban la carga entre los pueblos.', { p: 1, d: 'qué hacían las llamas' }],
      ['Cada llama cargaba unos treinta kilos, en viajes de varios días.', { d: 'cuánto y cuánto tiempo cargaba' }],
      ['Si se le ponía más peso, se echaba y no se movía.', { d: 'qué hacía con más peso', rol: 'excepcion' }],
      ['Ese animal aguantaba hasta tres decenas de kilos.', { sobra: 'red', con: 2, mas: 'que los viajes duraban varios días' }],
      ['Los arrieros caminaban junto a ellas, guiando la recua.', { d: 'quiénes las guiaban', r: [[1, 'ellas', 'las llamas']] }],
    ])),
    EJ2(2, E('El celular en clase', M('puerta', 'Puerta del aula de 5.º A', 'el tutor', 'los alumnos'), 'el uso del celular en clase', [
      ['En clase, el celular debe estar guardado en la mochila.', { p: 1, d: 'dónde va el celular' }],
      ['Durante las clases, los teléfonos no se sacan.', { sobra: 'red', con: 1, mas: 'que se guardan en la mochila' }],
      ['Solo se usa cuando el profesor lo pide para una tarea.', { d: 'cuándo sí se usa', rol: 'excepcion' }],
      ['En el recreo, cada uno puede usarlo libremente.', { d: 'qué pasa en el recreo', rol: 'tiempo' }],
      ['Así se evitan distracciones durante la explicación.', { d: 'para qué es la norma', r: [[1, 'Así', 'debe estar guardado']] }],
    ])),
    EJ2(2, E('Las abejas y las flores', M('cuaderno', 'Cuaderno de Ciencias de Pedro', 'Pedro', 'su exposición'), 'las abejas y las flores', [
      ['Las abejas llevan polen de una flor a otra.', { p: 1, d: 'qué llevan las abejas' }],
      ['Gracias a eso, muchas plantas dan frutos.', { d: 'qué logran las plantas', r: [[1, 'eso', 'llevan polen']] }],
      ['Así, en cada visita dejan lo que traen pegado de la anterior.', { sobra: 'red', con: 1, mas: 'quiénes lo hacen: las abejas' }],
      ['Con el néctar que juntan, fabrican miel.', { d: 'qué hacen con el néctar' }],
      ['En un solo día, las abejas de una colmena visitan miles de flores.', { d: 'cuántas flores visitan en un día', rol: 'palabra', w: 'abejas' }],
    ])),

    EJ2X(E('La quena', null, 'la quena', [
      ['La quena es una flauta andina hecha de caña.', { p: 1, d: 'qué es la quena' }],
      ['Tiene seis agujeros arriba y uno abajo, para el pulgar.', { d: 'cuántos agujeros tiene' }],
      ['Al tapar y destapar los agujeros, cambia la nota.', { d: 'cómo cambia la nota', r: [[2, 'los agujeros', 'seis agujeros']] }],
      ['Por debajo lleva un solo agujero, que se tapa con el pulgar.', { sobra: 'red', con: 2, mas: 'que arriba tiene otros seis' }],
      ['Para que suene, se sopla en una muesca del borde.', { d: 'cómo se sopla' }],
    ]), 26, 'B'),
    EJ2X(E('La cochinilla', null, 'la cochinilla', [
      ['La cochinilla es un insecto que vive en las pencas de la tuna.', { p: 1, d: 'qué es la cochinilla' }],
      ['Este bichito pasa su vida pegado a la tuna.', { sobra: 'red', con: 1, mas: 'que es un insecto y vive en las pencas' }],
      ['De su cuerpo seco se saca un tinte rojo, el carmín.', { d: 'qué se saca de ella', r: [[1, 'su cuerpo', 'La cochinilla']] }],
      ['Ese tinte colorea yogures, labiales y tejidos.', { d: 'qué se tiñe con él', r: [[3, 'Ese tinte', 'un tinte rojo']] }],
      ['El Perú es uno de los mayores productores de cochinilla del mundo.', { d: 'quién la produce más', rol: 'palabra', w: 'cochinilla' }],
    ]), 27, 'C'),
    EJ2X(E('La olla a presión', null, 'la olla a presión', [
      ['La olla a presión cocina más rápido que una olla común.', { p: 1, d: 'qué la distingue' }],
      ['Su tapa cierra tan bien que el vapor no puede salir.', { d: 'cómo cierra la tapa', r: [[1, 'Su tapa', 'La olla a presión']] }],
      ['Así, la presión adentro sube y el agua hierve a más de cien grados.', { d: 'qué pasa adentro', r: [[2, 'Así', 'el vapor no puede salir']] }],
      ['En la altura, donde el agua hierve a menos grados, es muy útil.', { d: 'dónde es más útil' }],
      ['Con ella, la comida está lista en menos tiempo.', { sobra: 'red', con: 1, mas: 'con qué se compara: con una olla común' }],
    ]), 28, 'D'),
    EJ2X(E('El queso de Ayaviri', null, 'el queso de Ayaviri', [
      ['El queso de Ayaviri se hace con leche fresca de vaca.', { p: 1, d: 'con qué se hace' }],
      ['La leche se cuaja, se corta y se prensa en moldes.', { d: 'cómo se hace', r: [[1, 'La leche', 'leche fresca']] }],
      ['Para hacerlo, la cuajada se parte y se aprieta en recipientes.', { sobra: 'red', con: 2, mas: 'que antes se cuaja' }],
      ['Después, se sala y se deja madurar unos días.', { d: 'qué se hace después', rol: 'tiempo' }],
      ['Su sabor es suave y algo salado.', { d: 'cómo sabe', r: [[1, 'Su sabor', 'El queso de Ayaviri']] }],
    ]), 29, 'E'),
    EJ2X(E('La batería del celular', null, 'qué gasta la batería del celular', [
      ['La batería del celular se gasta más rápido con la pantalla muy brillante.', { p: 1, d: 'qué la gasta más' }],
      ['También la gastan el GPS y los datos móviles encendidos.', { d: 'qué más la gasta', rol: 'palabra', w: 'gastan' }],
      ['Con el frío intenso, se descarga antes de lo normal.', { d: 'qué hace el frío' }],
      ['El brillo alto de la pantalla hace que la carga dure menos.', { sobra: 'red', con: 1, mas: 'de qué se habla: de la batería del celular' }],
      ['Por eso, conviene bajar el brillo cuando no hace falta.', { d: 'qué conviene hacer', r: [[1, 'Por eso', 'pantalla muy brillante']] }],
    ]), 30, 'A'),
  ];

  // «En el mundo» de la idea 2: lo repetido no agrega información, y los programas que achican archivos lo guardan una
  // sola vez. Verificado (2 dic, búsqueda web): Ziv y Lempel, «A Universal Algorithm for Sequential Data Compression»,
  // IEEE Transactions on Information Theory 23(3), 1977, pp. 337-343; ese método (con el de Huffman) es el del formato
  // DEFLATE (RFC 1951, 1996), que usan los archivos ZIP y las imágenes PNG. Auditoría (2 dic): el texto se reescribió
  // sin palabras de computación (ni «comprimir» sin explicar, ni siglas en la fuente visible).
  const MUNDO_2 = {
    hecho: 'Un archivo achicado guarda lo repetido una vez',
    parrafos: [
      'Para mandar muchas fotos o documentos juntos, el celular o la computadora los puede guardar en un solo archivo más chico, llamado ZIP. Para achicarlo, el programa busca trozos que ya aparecieron antes. En vez de copiarlos otra vez, anota «aquí va lo mismo que más atrás». Esa idea la publicaron Abraham Lempel y Jacob Ziv en 1977.',
      'Lo repetido no agrega nada: con esa nota, el programa vuelve a escribir el trozo exacto al abrir el archivo, sin que se pierda nada. Por eso un texto con muchas frases repetidas se achica mucho, y uno sin repeticiones casi no se achica.',
    ],
    pregunta: {
      texto: 'Tres archivos de texto tienen el mismo largo. ¿Cuál se achica más al guardarlo en un ZIP?',
      opciones: [
        { id: 'e1', texto: 'Un cuento del mismo largo sin ninguna frase repetida', error: 'RV30', siFuera: 'Es cierto que es igual de largo, pero cada frase trae algo nuevo: no hay nada que el programa pueda cambiar por una nota.' },
        { id: 'c', texto: 'Una canción que repite diez veces el coro', correcta: true },
        { id: 'e2', texto: 'Una lista de números escogidos al azar', error: 'RVE3', siFuera: 'Es cierto que los números se parecen entre sí, pero al azar casi ningún trozo se repite igual: el programa no encuentra qué cambiar.' },
      ],
      porque: 'El coro queda guardado la primera vez: las otras nueve veces se cambian por notas cortas, y al abrir el archivo no se pierde nada.',
      orden: 'fijo',
    },
    fuente: 'Ziv y Lempel (1977), «A Universal Algorithm for Sequential Data Compression», IEEE Transactions on Information Theory 23(3).',
  };

  const redundancia = {
    id: 'redundancia',
    titulo: 'Lo que repite sin aportar',
    pregunta: '¿Cuándo una oración solo repite?',
    temas: ['Redundancia'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El afiche de la posta', texto: 'La posta de salud de Cabana pegó un afiche sobre la cocina mejorada para las familias. Una de sus oraciones no le agrega nada al afiche, y hay que encontrarla.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(COCINA), estado: {} } },
        { titulo: 'Lo mismo con otras palabras', texto: 'Dos oraciones pueden decir lo mismo sin compartir palabras: «llegó tarde» y «no estuvo a la hora». Y al revés: pueden compartir una palabra y decir cosas distintas.' },
        { titulo: 'Dato nuevo', texto: 'Un dato nuevo es algo del tema que ninguna otra oración había dicho. Para comparar dos oraciones, pregúntate qué dice cada una que la otra no diga.' },
        { titulo: 'Qué mirar al jugar', texto: 'Tapa una oración y relee el afiche. Si lo que decía ya está en otra oración, no se pierde nada. La lectura te dice qué se pierde con cada una.' },
      ],
    },
    actividad: 'Tapar cada oración del afiche de la cocina mejorada y ver qué se pierde.',
    aprendizaje: 'Sobra la oración que dice lo que otra ya dijo, aunque con otras palabras; de las dos, la que dice menos.',
    ejemplos: EJEMPLOS_2,
    juega: JUEGO_2,
    predice: {
      pregunta: 'En el folleto de la tienda, ¿qué oración se elimina por redundante?',
      voz: 'Compara lo que dicen, no las palabras.',
      orden: 'fijo',
      opciones: FIBRA.o.map(x => opcion(FIBRA, x.n)),
      dibujo: fig(figTx(FIBRA, 'c')),
      revelar: fig(figTx(FIBRA, 'c'), { marcas: { c2: 'i', c3: 'f' }, tachar: ['c3'], fondo: true }),
      coincide: 'Coincide: abrigar más es proteger mejor del frío, y la 2 dice además que es suave.',
    },
    mira: {
      haz: ['Mira qué agrega la 4', 'Compara la 2 con la 3'],
      datos: figTx(FIBRA, 'c'),
      voz: 'Compara lo que dice cada una.',
      pasos: [
        { estado: { marcas: { c2: 'i', c3: 'i' }, fondo: true, nuevo: ['c2', 'c3'] }, texto: 'La 2 y la 3 no comparten ninguna palabra importante, pero dicen lo mismo: abrigar más que la lana de oveja es proteger del frío mejor que el tejido de borrego.',
          ecuacion: [cubre('2'), ' dice lo que dice ', cubre('3')] },
        { estado: { marcas: { c4: 'i' }, fondo: true, nuevo: ['c4'] }, texto: 'La 4 repite la idea de suavidad, pero agrega algo que ninguna otra dice: que se usa en chompas para bebés. Esa no sobra.',
          ecuacion: [cubre('4'), ': algo nuevo'] },
        { estado: { marcas: { c2: 'i', c3: 'f' }, tachar: ['c3'], fondo: true, nuevo: ['c3'] }, texto: 'De la 2 y la 3, la 2 dice más: también que es suave. Sin la 3 no se pierde nada.',
          ecuacion: [justo('3'), ' sobra'] },
      ],
    },
    regla: {
      texto: 'Una oración es redundante si dice lo que otra ya dijo, aunque use otras palabras. Repetir una palabra no basta: hay que comparar lo que dicen las dos. Si una dice lo mismo y algo más, sobra la otra, la que dice menos; la que trae algo nuevo se queda.',
      ecuacion: [justo('lo que dice una'), ' ya está en ', cubre('otra'), ' → sobra'],
      voz: 'Pregunta qué dice cada una que la otra no diga.',
      condicion: 'todo lo que dice la oración ya lo dice otra del texto, y esa otra dice algo más.',
      dibujo: fig(figTx(FIBRA, 'c'), { marcas: { c2: 'i', c3: 'f' }, tachar: ['c3'], fondo: true }),
    },
    mundo: MUNDO_2,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_2[s % RESUELVE_2.length], REGLA2, D_IDEA2); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Busca dos oraciones que digan lo mismo y mira cuál dice más.',
      generar(s) { return ahoraDe(AHORA_2, 18, s, D_IDEA2, true); },
    },
  };

  // ---------- Idea 3: lo que contradice al texto (conserva su id; etapa 11) ----------
  // Cambia: la oración tapada. Permanece: el aviso de la biblioteca. Progresa: de un «sin embargo» que parece choque a
  // la oración que de verdad niega lo afirmado. Se reserva: una contradicción dicha con otras palabras, junto a algo de
  // otro momento y un dato que el texto no menciona (predicción). Debe verse: que sin la 4 el aviso ya no se contradice.
  // Objeto de la primera pantalla: el aviso de la Dirección en el mural del colegio, para los estudiantes.
  // Colores: lo que el texto afirma, i; la que queda sin lo que retoma, o; la lectura sin pérdida, f.
  // Códigos: RVE1 (contraste), RVE6 (otro momento), RVE7 (se quita la afirmada), RV36 (lo no dicho), RV38, RV30, RVE4.
  const BIBLIO = E('La biblioteca del colegio', ['mural', 'Mural del colegio', 'la Dirección', 'los estudiantes'], 'la biblioteca del colegio', [
    ['El colegio abrió su biblioteca en marzo de este año.', { p: 1, d: 'cuándo abrió la biblioteca' }],
    ['Desde entonces, presta libros todos los días de clase.', { d: 'cuándo presta libros', r: [[1, 'Desde entonces', 'en marzo']] }],
    ['Sin embargo, los sábados permanece cerrada.', { d: 'qué pasa los sábados', rol: 'contraste' }],
    ['La biblioteca del colegio todavía no ha abierto sus puertas.', { sobra: 'inc', con: 1, w: 'todavía no ha abierto', rr: 'abrió su biblioteca' }],
    ['Cada mes recibe libros que donan los padres de familia.', { d: 'de dónde llegan más libros' }],
  ]);
  const JUEGO_3 = juegoTapar(BIBLIO, {
    consigna: 'La Dirección pegó este aviso en el mural para los estudiantes, pero dos de sus oraciones chocan.',
    mision: 'Tapa la oración que niega lo que el aviso afirma.',
    bien: 'Sin la 4, el aviso ya no se contradice: la biblioteca abrió en marzo.',
    voz: '¿Qué oración dice lo contrario de otra?',
    turquesa: 'lo que el aviso afirma',
  });

  // La predicción: la contradicción va con otras palabras («a medio hacer» contra «se terminó»), junto a una oración de
  // otro momento (la 2) y un dato que el texto no menciona (la 5).
  const PUENTE = E('El puente sobre el Ramis', ['mural', 'Periódico mural de 3.º A', 'el equipo de Historia', 'todo el colegio'], 'el puente nuevo', [
    ['El puente de madera sobre el río Ramis se terminó de construir el 2 de mayo.', { p: 1, d: 'cuándo se terminó el puente' }],
    ['El año pasado, en cambio, los comuneros cruzaban el río en bote.', { d: 'cómo cruzaban antes', rol: 'tiempo' }],
    ['Desde junio, los niños pasan por él para ir a la escuela.', { d: 'quiénes lo usan', r: [[1, 'pasan por él', 'El puente']] }],
    ['A fines de mayo, la obra todavía estaba a medio hacer.', { sobra: 'inc', con: 1, w: 'todavía estaba a medio hacer', rr: 'se terminó de construir' }],
    ['La madera se trajo en camión desde Juliaca.', { d: 'de dónde vino la madera', rol: 'nodicho' }],
  ]);
  const D_IDEA3 = [D_SOBRA, D_INC];
  const REGLA3 = 'Sobra la oración que niega lo que el texto afirma, sobre lo mismo y al mismo tiempo; un contraste no niega.';

  // «Así se resuelve»: la que sobra en la 4, 5, 2 y 3; la letra en E, C, B y D.
  const RESUELVE_3 = [
    { n: 31, L: 'E', tx: E('La feria de Taraco', null, 'la feria de Taraco', [
      ['La feria de Taraco se hace todos los domingos en la plaza.', { p: 1, d: 'cuándo y dónde es la feria' }],
      ['Allí se venden papas, quesos, ropa y herramientas.', { d: 'qué se vende', r: [[1, 'Allí', 'en la plaza']] }],
      ['Aunque empieza a las seis, los puestos se llenan recién a las nueve.', { d: 'a qué hora se llena', rol: 'contraste' }],
      ['Solo se arma los sábados, con puestos que llegan de varios pueblos.', { sobra: 'inc', con: 1, w: 'Solo se arma los sábados', rr: 'todos los domingos' }],
      ['Al mediodía, muchos comerciantes ya regresan a sus pueblos.', { d: 'cuándo se van', rol: 'tiempo' }],
    ]) },
    { n: 32, L: 'C', tx: E('El río Coata en febrero', null, 'la crecida del río Coata', [
      ['Este año, el río Coata creció mucho por las lluvias de febrero.', { p: 1, d: 'qué pasó con el río' }],
      ['Sus aguas cubrieron varias chacras cercanas a la orilla.', { d: 'qué cubrió el agua', r: [[1, 'Sus aguas', 'el río Coata']] }],
      ['En abril, en cambio, el río ya había vuelto a su cauce.', { d: 'cómo estaba en abril', rol: 'tiempo' }],
      ['Las familias sembraron de nuevo cuando bajó el agua.', { d: 'qué hicieron las familias', r: [[3, 'cuando bajó el agua', 'vuelto a su cauce']] }],
      ['Aquel febrero, el río llevó menos caudal que nunca.', { sobra: 'inc', con: 1, w: 'menos caudal que nunca', rr: 'creció mucho' }],
    ]) },
    { n: 33, L: 'B', tx: E('El campeonato de ajedrez', null, 'el campeonato de ajedrez', [
      ['Lucía ganó el campeonato escolar de ajedrez de la provincia.', { p: 1, d: 'quién ganó el campeonato' }],
      ['Allí perdió todas las partidas que jugó.', { sobra: 'inc', con: 1, w: 'perdió todas las partidas', rr: 'ganó el campeonato' }],
      ['Perdió una sola partida, la primera, contra un alumno de Azángaro.', { d: 'cuántas perdió' }],
      ['Después ganó las seis siguientes.', { d: 'cuántas ganó después', r: [[3, 'Después', 'la primera']] }],
      ['Con ese título, viajará al torneo regional de Arequipa.', { d: 'qué gana con el título', r: [[1, 'ese título', 'el campeonato']] }],
    ]) },
    { n: 34, L: 'D', tx: E('El nuevo paradero', null, 'el cambio del paradero', [
      ['Desde abril, el paradero de las combis está frente al mercado.', { p: 1, d: 'dónde está el paradero' }],
      ['Antes estaba junto a la plaza, a dos cuadras.', { d: 'dónde estaba antes', rol: 'tiempo' }],
      ['Hoy el paradero sigue junto a la plaza, donde siempre estuvo.', { sobra: 'inc', con: 1, w: 'sigue junto a la plaza', rr: 'está frente al mercado' }],
      ['El cambio se hizo para despejar la plaza.', { d: 'por qué se cambió', r: [[1, 'El cambio', 'está frente al mercado']] }],
      ['Sin embargo, algunos vecinos dicen que ahora caminan más.', { d: 'qué dicen algunos vecinos', rol: 'contraste' }],
    ]) },
  ];

  // «Ahora tú»: seis casos; el choque con la afirmación principal o con otra oración, junto a un contraste, otro
  // momento o un dato que el texto no menciona.
  const AHORA_3 = [
    { tx: E('La cosecha de habas', null, 'la cosecha de habas', [
      ['Este año la cosecha de habas fue muy buena.', { p: 1, d: 'cómo fue la cosecha' }],
      ['Las heladas llegaron tarde y no dañaron las plantas.', { d: 'por qué fue buena' }],
      ['El frío quemó casi toda la siembra de esa campaña.', { sobra: 'inc', con: 2, w: 'quemó casi toda la siembra', rr: 'no dañaron las plantas' }],
      ['Por eso, en la feria hubo muchas habas para vender.', { d: 'qué pasó en la feria', r: [[1, 'Por eso', 'la cosecha de habas fue muy buena']] }],
    ]) },
    { tx: E('El equipo de vóley', null, 'el equipo de vóley del colegio', [
      ['El equipo del colegio no ha perdido ningún partido este año.', { p: 1, d: 'cómo le va al equipo' }],
      ['Ganó los seis partidos del campeonato.', { d: 'cuántos ganó' }],
      ['El año pasado, en cambio, perdió la final.', { d: 'qué pasó el año pasado', rol: 'tiempo' }],
      ['En marzo de este año cayó derrotado por un punto ante un rival de Lampa.', { sobra: 'inc', con: 1, w: 'cayó derrotado', rr: 'no ha perdido ningún partido' }],
      ['Su capitana es la más baja del grupo.', { d: 'cómo es su capitana', rol: 'nodicho' }],
    ]) },
    { tx: E('La tienda de doña Juana', null, 'la tienda de doña Juana', [
      ['Doña Juana abrió su tienda de abarrotes en enero.', { p: 1, d: 'cuándo abrió la tienda' }],
      ['Su negocio todavía no atiende al público.', { sobra: 'inc', con: 1, w: 'todavía no atiende', rr: 'abrió su tienda' }],
      ['Al comienzo vendía poco, pero ahora tiene muchos clientes.', { d: 'cómo le va ahora', rol: 'contraste' }],
      ['Vende arroz, azúcar, aceite y fideos.', { d: 'qué vende' }],
    ]) },
    { tx: E('El bus a Arequipa', null, 'el viaje del bus a Arequipa', [
      ['El bus a Arequipa salió puntual a las ocho de la noche.', { p: 1, d: 'a qué hora salió' }],
      ['Sin embargo, llegó con una hora de retraso.', { d: 'cómo llegó', rol: 'contraste' }],
      ['Ese bus partió de la terminal pasada la medianoche.', { sobra: 'inc', con: 1, w: 'pasada la medianoche', rr: 'a las ocho de la noche' }],
      ['El retraso se debió a un derrumbe en la carretera.', { d: 'por qué se retrasó', r: [[2, 'El retraso', 'retraso']] }],
      ['Los pasajeros recibieron una cena a bordo.', { d: 'qué recibieron', rol: 'nodicho' }],
    ]) },
    { tx: E('Las lluvias de enero', null, 'las lluvias de enero en Juliaca', [
      ['En enero llovió casi todos los días en Juliaca.', { p: 1, d: 'cómo fue enero' }],
      ['Las calles de tierra se llenaron de barro.', { d: 'cómo quedaron las calles' }],
      ['En julio, en cambio, no cayó una gota.', { d: 'cómo fue julio', rol: 'tiempo' }],
      ['Aquel enero fue de los más secos que se recuerdan.', { sobra: 'inc', con: 1, w: 'de los más secos', rr: 'llovió casi todos los días' }],
    ]) },
    { tx: E('El taller de robótica', null, 'el taller de robótica', [
      ['El taller de robótica del colegio es gratuito para todos los alumnos.', { p: 1, d: 'cuánto cuesta' }],
      ['Se dicta los martes y jueves, después de clases.', { d: 'qué días se dicta' }],
      ['Los materiales los presta el colegio, aunque cada alumno trae su cuaderno.', { d: 'quién presta los materiales', rol: 'contraste' }],
      ['Para inscribirse, basta con llenar una ficha.', { d: 'cómo inscribirse', rol: 'nodicho' }],
      ['Asistir cuesta veinte soles mensuales, que se pagan en la dirección.', { sobra: 'inc', con: 1, w: 'cuesta veinte soles', rr: 'es gratuito' }],
    ]) },
  ];

  // Ejemplos resueltos de la idea 3 (nivel 3: la letra en C, D, E, A y B).
  const EJ3 = (n, tx) => ejemplo(n, tx, true, D_IDEA3);
  const EJ3X = (tx, num, L) => ejemplo(3, tx, true, D_IDEA3, { num, L });
  const EJEMPLOS_3 = [
    EJ3(1, E('El viaje de estudios', M('mensaje', 'Grupo de 5.º B', 'la tutora', 'los padres'), 'el viaje de estudios', [
      ['El viaje de estudios a Arequipa será el 15 de octubre.', { p: 1, d: 'cuándo es el viaje' }],
      ['El bus saldrá del colegio a las seis de la mañana.', { d: 'a qué hora sale el bus' }],
      ['Esa salida ocurrirá recién en noviembre.', { sobra: 'inc', con: 1, w: 'en noviembre', rr: 'el 15 de octubre' }],
      ['Cada alumno debe llevar su DNI y una autorización firmada.', { d: 'qué deben llevar' }],
    ])),
    EJ3(1, E('Las lechugas del huerto', M('cuaderno', 'Cuaderno de Ciencias de Ana', 'Ana', 'su informe'), 'las lechugas del huerto', [
      ['En el huerto de mi casa, las lechugas crecieron rápido en octubre.', { p: 1, d: 'cómo crecieron' }],
      ['En ese mes, las plantas casi no aumentaron de tamaño en la huerta.', { sobra: 'inc', con: 1, w: 'casi no aumentaron', rr: 'crecieron rápido' }],
      ['Las regamos cada dos días con agua del pozo.', { d: 'cómo las regaban', r: [[1, 'Las regamos', 'las lechugas']] }],
      ['En noviembre ya estaban listas para cosechar.', { d: 'cuándo estuvieron listas', rol: 'tiempo' }],
    ])),
    EJ3(1, E('La cancha de grass', M('mural', 'Periódico mural de 2.º A', 'el municipio escolar', 'todo el colegio'), 'la cancha de grass', [
      ['La cancha de grass sintético se inauguró el lunes.', { p: 1, d: 'cuándo se inauguró' }],
      ['Ese día jugaron un partido los profesores contra los alumnos.', { d: 'qué se jugó ese día', r: [[1, 'Ese día', 'el lunes']] }],
      ['Aunque llovió, nadie se quedó sin jugar.', { d: 'qué pasó con la lluvia', rol: 'contraste' }],
      ['Todavía ningún equipo ha jugado en ese campo, que sigue cerrado.', { sobra: 'inc', con: 2, w: 'Todavía ningún equipo ha jugado', rr: 'jugaron un partido' }],
    ])),
    EJ3(1, E('El pasaje a Juliaca', M('puerta', 'Aviso en la puerta de la combi', 'la empresa', 'los pasajeros'), 'el precio del pasaje', [
      ['Desde el lunes, el pasaje a Juliaca cuesta tres soles.', { p: 1, d: 'cuánto cuesta' }],
      ['Los escolares con carné pagan la mitad.', { d: 'cuánto pagan los escolares', rol: 'excepcion' }],
      ['Hoy ese viaje todavía sale a dos soles.', { sobra: 'inc', con: 1, w: 'todavía sale a dos soles', rr: 'cuesta tres soles' }],
      ['Hasta la semana pasada, costaba dos soles.', { d: 'cuánto costaba antes', rol: 'tiempo' }],
    ])),
    EJ3(1, E('El campeonato de fulbito', M('mensaje', 'Grupo de los vecinos', 'el presidente del barrio', 'los vecinos'), 'el campeonato de fulbito', [
      ['El campeonato de fulbito del barrio empieza este domingo.', { p: 1, d: 'cuándo empieza' }],
      ['Se inscribieron ocho equipos.', { d: 'cuántos equipos hay' }],
      ['Los partidos se jugarán en la losa del parque.', { d: 'dónde se juega' }],
      ['Ya hubo una primera fecha hace una semana.', { sobra: 'inc', con: 1, w: 'hace una semana', rr: 'empieza este domingo' }],
    ])),

    EJ3(2, E('La laguna seca', M('cuaderno', 'Cuaderno de Geografía de Elsa', 'Elsa', 'su informe'), 'la laguna de la comunidad', [
      ['En el verano de 2023, la laguna de la comunidad se secó.', { p: 1, d: 'qué pasó con la laguna' }],
      ['Ese verano, la laguna estuvo llena hasta el borde.', { sobra: 'inc', con: 1, w: 'estuvo llena', rr: 'se secó' }],
      ['Las lluvias de ese año fueron muy escasas.', { d: 'por qué se secó' }],
      ['Sin embargo, los pozos cercanos aún tenían algo de agua.', { d: 'qué pasó con los pozos', rol: 'contraste' }],
      ['Hoy, después de dos años de lluvias, la laguna está llena.', { d: 'cómo está hoy', rol: 'tiempo' }],
    ])),
    EJ3(2, E('El club de lectura', M('mural', 'Periódico mural de 4.º C', 'el club de lectura', 'todo el colegio'), 'el club de lectura', [
      ['El club de lectura se reúne los viernes en la biblioteca.', { p: 1, d: 'cuándo y dónde se reúne' }],
      ['Cada mes leen un libro elegido entre todos.', { d: 'qué leen' }],
      ['Aunque empezó con cinco alumnos, hoy tiene veinte.', { d: 'cuántos son hoy', rol: 'contraste' }],
      ['Ese día de la semana, sus miembros jamás se juntan.', { sobra: 'inc', con: 1, w: 'jamás se juntan', rr: 'se reúne los viernes' }],
      ['En diciembre, preparan una lectura para los padres.', { d: 'qué hacen en diciembre', rol: 'tiempo' }],
    ])),
    EJ3(2, E('El nevado Allin Cápac', M('folleto', 'Folleto de un albergue de Macusani', 'el albergue', 'los viajeros'), 'el nevado Allin Cápac', [
      ['El nevado Allin Cápac se ve desde Macusani en los días despejados.', { p: 1, d: 'desde dónde se ve' }],
      ['Su cumbre está siempre cubierta de nieve.', { d: 'cómo es su cumbre', r: [[1, 'Su cumbre', 'El nevado']] }],
      ['En la temporada de lluvias, las nubes lo tapan casi todo el día.', { d: 'qué pasa en las lluvias', rol: 'tiempo' }],
      ['Por eso, conviene mirarlo entre mayo y agosto.', { d: 'cuándo conviene mirarlo', r: [[3, 'Por eso', 'las nubes lo tapan']] }],
      ['Arriba, la roca se ve pelada, sin nada blanco.', { sobra: 'inc', con: 2, w: 'sin nada blanco', rr: 'cubierta de nieve' }],
    ])),
    EJ3(2, E('Los queques de 5.º', M('cuaderno', 'Cuaderno de cuentas de la promoción', 'la promoción', 'los padres'), 'las ventas del puesto de 5.º', [
      ['En la feria del colegio, el puesto de 5.º vendió todos sus queques.', { p: 1, d: 'qué vendió el puesto' }],
      ['Los vendió antes del mediodía.', { d: 'cuándo terminó de vender', r: [[1, 'Los vendió', 'sus queques']] }],
      ['Al final del día, todavía quedaban varios sin vender.', { sobra: 'inc', con: 1, w: 'quedaban varios sin vender', rr: 'vendió todos sus queques' }],
      ['Con lo ganado, comprarán una pelota de vóley.', { d: 'qué comprarán', rol: 'nodicho' }],
      ['Aunque llovió, llegaron muchos visitantes.', { d: 'cuántos llegaron', rol: 'contraste' }],
    ])),
    EJ3(2, E('El bus de las comunidades', M('puerta', 'Aviso de la Dirección', 'la Dirección', 'los padres'), 'el bus de las comunidades', [
      ['Desde marzo, un bus recoge a los alumnos de las comunidades.', { p: 1, d: 'qué hace el bus' }],
      ['Pasa a las seis y media por la carretera.', { d: 'a qué hora pasa', r: [[1, 'Pasa', 'un bus']] }],
      ['Los sábados no hay recorrido.', { d: 'qué pasa los sábados', rol: 'excepcion' }],
      ['A los alumnos de las comunidades nadie los recoge: llegan caminando todos los días.', { sobra: 'inc', con: 1, w: 'nadie los recoge', rr: 'un bus recoge' }],
      ['En las vacaciones, el bus lleva a los alumnos de paseo.', { d: 'qué hace en vacaciones', rol: 'tiempo' }],
    ])),

    EJ3X(E('La radio comunal', null, 'la radio comunal de Capachica', [
      ['La radio comunal de Capachica empezó a transmitir en 2019.', { p: 1, d: 'cuándo empezó' }],
      ['Sus programas se dan en quechua y en castellano.', { d: 'en qué idiomas habla', r: [[1, 'Sus programas', 'La radio comunal']] }],
      ['Hasta hoy no ha emitido ni un solo programa.', { sobra: 'inc', con: 1, w: 'no ha emitido ni un solo programa', rr: 'empezó a transmitir' }],
      ['En la mañana se leen los avisos de la comunidad.', { d: 'qué se lee en la mañana', rol: 'tiempo' }],
      ['Aunque es pequeña, se escucha en todas las islas cercanas.', { d: 'hasta dónde se escucha', rol: 'contraste' }],
    ]), 61, 'C'),
    EJ3X(E('El horno solar', null, 'el horno solar del colegio', [
      ['El horno solar del colegio cocina sin gastar gas ni leña.', { p: 1, d: 'qué lo distingue' }],
      ['Funciona con la luz del sol, que entra por una tapa de vidrio.', { d: 'cómo funciona', r: [[1, 'Funciona', 'El horno solar']] }],
      ['Las paredes negras de adentro guardan el calor.', { d: 'qué guardan las paredes' }],
      ['En los días nublados, en cambio, tarda mucho más.', { d: 'qué pasa con nubes', rol: 'contraste' }],
      ['Para cocinar, hay que prenderle un fuego debajo.', { sobra: 'inc', con: 1, w: 'prenderle un fuego', rr: 'sin gastar gas ni leña' }],
    ]), 62, 'D'),
    EJ3X(E('Las clases de natación', null, 'las clases de natación', [
      ['Las clases de natación de la piscina municipal son gratuitas.', { p: 1, d: 'cuánto cuestan' }],
      ['Cada clase de natación cuesta cinco soles.', { sobra: 'inc', con: 1, w: 'cuesta cinco soles', rr: 'son gratuitas' }],
      ['Hay un turno para niños y otro para adultos, y en ninguno se paga.', { d: 'qué turnos hay' }],
      ['El de niños empieza a las tres de la tarde.', { d: 'a qué hora empieza el de niños', r: [[3, 'El de niños', 'un turno para niños']] }],
      ['Los lunes la piscina se cierra para limpiarla.', { d: 'cuándo se cierra', rol: 'excepcion' }],
    ]), 63, 'E'),
    EJ3X(E('El concurso de matemática', null, 'el concurso de matemática', [
      ['Carlos quedó primero en el concurso de matemática de la región.', { p: 1, d: 'qué puesto logró Carlos' }],
      ['Resolvió los veinte problemas en menos de dos horas.', { d: 'cuántos problemas resolvió' }],
      ['El año pasado, en cambio, había quedado quinto.', { d: 'cómo le fue antes', rol: 'tiempo' }],
      ['Él terminó sin premio y sin lugar en la lista.', { sobra: 'inc', con: 1, w: 'sin lugar en la lista', rr: 'quedó primero' }],
      ['Su profesora lo preparó durante tres meses.', { d: 'quién lo preparó', r: [[1, 'Su profesora', 'Carlos']] }],
    ]), 64, 'A'),
    EJ3X(E('El techo de la escuela', null, 'el techo nuevo de la escuela', [
      ['En marzo, la escuela de Ácora cambió su techo de calamina.', { p: 1, d: 'qué cambió la escuela' }],
      ['El techo viejo dejaba pasar el agua en las lluvias.', { d: 'por qué se cambió', r: [[1, 'El techo viejo', 'su techo de calamina']] }],
      ['Allí siguen las mismas calaminas viejas de hace años.', { sobra: 'inc', con: 1, w: 'siguen las mismas calaminas viejas', rr: 'cambió su techo' }],
      ['Aunque la obra duró un mes, no se perdieron clases.', { d: 'qué pasó con las clases', rol: 'contraste' }],
      ['Los padres ayudaron a subir las planchas nuevas.', { d: 'quiénes ayudaron' }],
    ]), 65, 'B'),
  ];

  // «En el mundo» de la idea 3: dos leyes incompatibles no pueden cumplirse a la vez, y queda la nueva. Verificado (2 dic,
  // búsqueda web; texto en LP Derecho y El Peruano): Código Civil (DL 295, 1984), Título Preliminar, art. I: «La ley se
  // deroga sólo por otra ley. La derogación se produce por declaración expresa, por incompatibilidad entre la nueva ley y
  // la anterior o cuando la materia de ésta es íntegramente regulada por aquélla.»
  const MUNDO_3 = {
    hecho: 'Una ley nueva deroga a la anterior si chocan',
    parrafos: [
      'En el Perú, una ley solo se deja sin efecto con otra ley. El artículo I del Título Preliminar del Código Civil dice que eso pasa de tres maneras: cuando la ley nueva lo dice, cuando las dos son incompatibles o cuando la nueva regula toda la materia de la anterior.',
      'Si dos leyes hablan de lo mismo y una manda lo contrario que la otra, no pueden cumplirse las dos a la vez, y queda la más nueva. Si tratan de asuntos distintos, no chocan, y las dos siguen vigentes aunque una sea más nueva.',
    ],
    pregunta: {
      texto: 'Una ley de 2010 fija el horario de las ferias. Otra ley, de 2025, fija el precio de los pasajes. ¿Qué pasa con la ley de 2010?',
      opciones: [
        { id: 'e1', texto: 'Queda sin efecto, porque la de 2025 es más nueva', error: 'RV36', siFuera: 'Es cierto que la de 2025 es más nueva, pero solo deja sin efecto a otra si chocan sobre lo mismo: los pasajes no son el horario de las ferias.' },
        { id: 'e2', texto: 'Solo se cumple en las ferias de 2010', error: 'RVE6', siFuera: 'Es cierto que las fechas son distintas, pero la de 2010 no habla de los pasajes: no hay choque, y sigue vigente en todas las ferias.' },
        { id: 'c', texto: 'Sigue vigente, porque tratan de asuntos distintos', correcta: true },
      ],
      porque: 'Para que una ley deje sin efecto a otra por incompatibilidad, las dos tienen que mandar cosas contrarias sobre lo mismo; el horario de las ferias y el precio de los pasajes no chocan.',
      orden: 'fijo',
    },
    fuente: 'Código Civil del Perú (1984), Título Preliminar, art. I, «Abrogación de la ley».',
  };

  const incompatibilidad = {
    id: 'incompatibilidad',
    titulo: 'Lo que contradice al texto',
    pregunta: '¿Cuándo una oración contradice al texto?',
    temas: ['Incompatibilidad'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de la Dirección', texto: 'La Dirección pegó en el mural un aviso sobre la biblioteca para los estudiantes. Dos de sus oraciones chocan entre sí, y una de ellas sobra.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(BIBLIO), estado: {} } },
        { titulo: 'Afirmar y negar', texto: 'Dos oraciones chocan cuando una dice lo contrario de la otra sobre lo mismo: «el bus salió a las ocho» y «el bus no salió». Las dos no pueden ser ciertas a la vez.' },
        { titulo: 'No todo lo distinto choca', texto: 'Un «sin embargo» puede marcar una diferencia sin negar nada: «estudia mucho; sin embargo, duerme bien». Tampoco chocan dos oraciones que hablan de momentos distintos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Tapa cada oración y relee el aviso. Si sin ella el aviso ya no dice dos cosas contrarias y no se pierde nada, esa es la que sobra.' },
      ],
    },
    actividad: 'Tapar cada oración del aviso de la biblioteca y buscar la que choca.',
    aprendizaje: 'Sobra la oración que niega lo que el texto afirma sobre lo mismo y al mismo tiempo; un contraste no contradice.',
    ejemplos: EJEMPLOS_3,
    juega: JUEGO_3,
    predice: {
      pregunta: 'En el periódico mural de 3.º A, ¿qué oración se elimina por incompatible?',
      voz: 'Una oración puede negar a otra sin repetir sus palabras.',
      orden: 'fijo',
      opciones: PUENTE.o.map(x => opcion(PUENTE, x.n)),
      dibujo: fig(figTx(PUENTE, 'c')),
      revelar: fig(figTx(PUENTE, 'c'), { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true }),
      coincide: 'Coincide: si se terminó el 2 de mayo, a fines de mayo no podía estar a medio hacer.',
    },
    mira: {
      haz: ['Revisa la 2 y la 5', 'Compara la 4 con la 1'],
      datos: figTx(PUENTE, 'c'),
      voz: 'Busca lo que se afirma y lo que lo niega.',
      pasos: [
        { estado: { marcas: { c1: 'i' }, fondo: true, nuevo: ['c1'] }, texto: 'La 1 afirma un hecho: el puente quedó terminado el 2 de mayo.',
          ecuacion: [cubre('se terminó'), ' el 2 de mayo'] },
        { estado: { marcas: { c1: 'i', c2: 'i', c5: 'i' }, fondo: true, nuevo: ['c2', 'c5'] }, texto: 'La 2 habla del año pasado y la 5, de dónde vino la madera: dicen cosas distintas, pero ninguna niega que el puente se terminó. Son compatibles con la 1.',
          ecuacion: [cubre('2'), ' y ', cubre('5'), ': no niegan la 1'] },
        { estado: { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true, nuevo: ['c4'] }, texto: '«A medio hacer» a fines de mayo niega que se terminó el 2 de mayo, sin decir «no se terminó». Esa sobra.',
          ecuacion: [cubre('se terminó'), ' contra ', justo('a medio hacer')] },
      ],
    },
    regla: {
      texto: 'Una oración es incompatible si niega lo que el texto afirma: las dos no pueden ser ciertas a la vez. Tienen que hablar de lo mismo y del mismo momento. Un contraste, algo de otro momento o un dato que el texto no menciona no contradicen. Se elimina la que choca con el resto, no la que el resto confirma.',
      ecuacion: [cubre('lo afirmado'), ' y ', justo('lo que lo niega'), ': no pueden ser ciertos a la vez'],
      voz: 'Antes de eliminar, pregunta: ¿hablan de lo mismo y del mismo momento?',
      condicion: 'las dos oraciones hablan de lo mismo y del mismo momento, y una dice lo contrario de la otra.',
      dibujo: fig(figTx(PUENTE, 'c'), { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true }),
    },
    mundo: MUNDO_3,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_3[s % RESUELVE_3.length], REGLA3, D_IDEA3); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Busca lo que el texto afirma y la oración que lo niega.',
      generar(s) { return ahoraDe(AHORA_3, 35, s, D_IDEA3, true); },
    },
  };

  // ---------- Idea 4: lo que no se puede quitar (nueva; etapa 11) ----------
  // Cambia: la oración tapada. Permanece: el aviso de préstamos. Progresa: de tapar la excepción, que parece de más, a ver
  // que sin ella se pierde algo y que otra la retoma. Se reserva: un ejemplo que vuelve sobre la idea general
  // (predicción). Debe verse: que solo una oración se tapa sin pérdida, y no es la que parecía de más.
  // Objeto de la primera pantalla: el aviso en la puerta de la biblioteca municipal de Juliaca, para los lectores.
  // Colores: la que queda sin lo que retoma, o; la que ya dice lo mismo, i; la lectura sin pérdida, f.
  // Códigos: RVE8 (la excepción), RVE3 (el ejemplo), RVE4 (la que otra retoma), RV38, RV30, RVE5, RVE6.
  const PRESTAMO = E('Préstamo de libros', ['puerta', 'Puerta de la biblioteca municipal de Juliaca', 'la biblioteca', 'los lectores'], 'el préstamo de libros', [
    ['La biblioteca municipal presta libros por una semana.', { p: 1, d: 'por cuánto tiempo presta' }],
    ['Para llevarlos, basta mostrar el DNI en el mostrador.', { d: 'qué hay que mostrar', r: [[1, 'llevarlos', 'libros']] }],
    ['Los diccionarios no se prestan: solo se leen en la sala.', { d: 'qué libros no salen', rol: 'excepcion' }],
    ['Por eso, la sala tiene diez diccionarios en un estante propio.', { d: 'cuántos diccionarios hay en la sala', r: [[3, 'Por eso', 'solo se leen en la sala']] }],
    ['El plazo para devolver lo que se lleva es de siete días.', { sobra: 'red', con: 1, mas: 'quién los presta: la biblioteca municipal' }],
  ]);
  const JUEGO_4 = juegoTapar(PRESTAMO, {
    consigna: 'La biblioteca municipal pegó este aviso para los lectores. Algunas oraciones parecen de más, pero solo una sobra.',
    mision: 'Tapa la oración que se puede quitar sin que el aviso pierda nada.',
    bien: 'Sin la 5 nada se pierde: la 1 ya decía «una semana».',
    voz: 'Tapa también las que parecen de más: ¿qué se pierde?',
    turquesa: 'la que dice lo mismo y más',
  });

  // La predicción: un ejemplo («La papa amarga, por ejemplo») vuelve sobre la idea general y parece repetirla; la que
  // repite de verdad es la 4.
  const HELADAS = E('Plantas que resisten las heladas', ['cuaderno', 'Cuaderno de Ciencias de Elena', 'Elena', 'su exposición'], 'las plantas que resisten las heladas', [
    ['Algunas plantas del altiplano resisten las heladas, que llegan en las noches de invierno.', { p: 1, d: 'qué plantas se estudian' }],
    ['La papa amarga, por ejemplo, aguanta noches de varios grados bajo cero.', { d: 'un caso de planta que resiste', rol: 'ejemplo' }],
    ['Por eso, esa papa se siembra en las partes más altas, donde otras se hielan.', { d: 'dónde se siembra', r: [[2, 'esa papa', 'La papa amarga']] }],
    ['Hay plantas de la puna que soportan el frío de la noche.', { sobra: 'red', con: 1, mas: 'que ese frío es el de las heladas de invierno' }],
  ]);
  const D4 = tx => [D_SOBRA, D_NEC, D_POR[tx.crit]];
  const REGLA4 = 'Tapa y relee: no sobra la oración que otra retoma ni la que trae algo propio (un ejemplo, una excepción, un dato).';

  // «Así se resuelve»: la que sobra en la 5, 2, 4 y 3; la letra en A, D, C y E. Un criterio distinto en cada hoja.
  const RESUELVE_4 = [
    { n: 41, L: 'A', tx: E('El cuidado de los dientes', null, 'el cuidado de los dientes', [
      ['Los dentistas recomiendan cepillarse los dientes después de cada comida.', { p: 1, d: 'qué recomiendan los dentistas' }],
      ['Es decir, después del desayuno, el almuerzo y la cena.', { d: 'en qué momentos', rol: 'ejemplo' }],
      ['Si no hay cepillo a la mano, al menos hay que enjuagarse la boca con agua.', { d: 'qué hacer sin cepillo', rol: 'excepcion' }],
      ['Así se evita que la comida que queda dañe los dientes.', { d: 'para qué cepillarse', r: [[1, 'Así', 'cepillarse los dientes']] }],
      ['Los tiburones cambian de dientes muchas veces en su vida.', { sobra: 'imp', fuera: 'de los dientes de los tiburones' }],
    ]) },
    { n: 42, L: 'D', tx: E('El concurso de oratoria', null, 'la inscripción al concurso de oratoria', [
      ['Para participar en el concurso de oratoria, hay que inscribirse hasta el viernes.', { p: 1, d: 'hasta cuándo inscribirse' }],
      ['Pasado ese día, ya no se aceptan nombres.', { sobra: 'red', con: 1, mas: 'para qué es la inscripción: el concurso de oratoria' }],
      ['Los alumnos de 1.º no participan este año.', { d: 'quiénes no participan', rol: 'excepcion' }],
      ['Cada participante habla cinco minutos sobre un tema libre.', { d: 'cuánto habla cada uno' }],
      ['Ese tiempo se mide con un reloj a la vista del público.', { d: 'cómo se mide el tiempo', r: [[4, 'Ese tiempo', 'cinco minutos']] }],
    ]) },
    { n: 43, L: 'C', tx: E('El quiosco saludable', null, 'el quiosco del colegio', [
      ['El quiosco del colegio vende solo alimentos sin octógonos.', { p: 1, d: 'qué vende el quiosco' }],
      ['Por eso, ya no ofrece gaseosas ni galletas con mucho azúcar.', { d: 'qué ya no ofrece', r: [[1, 'Por eso', 'sin octógonos']] }],
      ['En su lugar, vende frutas, choclo y queso.', { d: 'qué vende ahora', r: [[2, 'En su lugar', 'gaseosas ni galletas']] }],
      ['Sus clientes compran sobre todo bebidas azucaradas.', { sobra: 'inc', con: 2, w: 'compran sobre todo bebidas azucaradas', rr: 'ya no ofrece gaseosas' }],
      ['Los viernes, además, prepara emoliente caliente.', { d: 'qué prepara los viernes' }],
    ]) },
    { n: 44, L: 'E', tx: E('La tarjeta del bus escolar', null, 'la tarjeta del bus escolar', [
      ['En el bus del colegio, cada alumno muestra su tarjeta al chofer al subir.', { p: 1, d: 'qué muestra cada alumno' }],
      ['La tarjeta tiene su foto y el nombre de su paradero.', { d: 'qué tiene la tarjeta', r: [[1, 'La tarjeta', 'su tarjeta']] }],
      ['Al entrar al bus, ese carné se enseña en la puerta.', { sobra: 'red', con: 1, mas: 'a quién se la muestra: al chofer' }],
      ['Quien la olvida puede subir, pero el chofer anota su nombre.', { d: 'qué pasa si la olvida', rol: 'excepcion', r: [[2, 'la olvida', 'La tarjeta']] }],
      ['Así se sabe quién viajó cada día.', { d: 'para qué sirve', r: [[4, 'Así', 'anota su nombre']] }],
    ]) },
  ];

  // «Ahora tú»: seis casos con el criterio dicho; en cada uno, una excepción, un ejemplo o una oración que otra retoma
  // parecen de más.
  const AHORA_4 = [
    { tx: E('La cuota de la promoción', null, 'la cuota de la promoción', [
      ['Cada alumno de la promoción aporta diez soles al mes para el viaje.', { p: 1, d: 'cuánto aporta cada uno' }],
      ['Quien tiene un hermano en la promoción paga la mitad.', { d: 'quién paga menos', rol: 'excepcion' }],
      ['Ese dinero se guarda en una cuenta del banco.', { d: 'dónde se guarda', r: [[1, 'Ese dinero', 'diez soles']] }],
      ['Al mes, la cuota que se aporta es de diez soles.', { sobra: 'red', con: 1, mas: 'quién aporta y para qué: cada alumno, para el viaje' }],
    ]) },
    { tx: E('Las hierbas de la azotea', null, 'las hierbas de la azotea', [
      ['En la azotea de la casa, mi abuela cultiva hierbas en macetas.', { p: 1, d: 'qué cultiva la abuela' }],
      ['Por ejemplo, tiene orégano, perejil y hierbabuena.', { d: 'qué hierbas tiene', rol: 'ejemplo' }],
      ['Las azoteas de Juliaca suelen tener fierros sin terminar.', { sobra: 'imp', fuera: 'de cómo son las azoteas de Juliaca' }],
      ['Las riega temprano, antes de que el sol caliente.', { d: 'cuándo las riega', rol: 'sinpal' }],
      ['Con esas plantas, cocina para toda la familia.', { d: 'para qué las usa', r: [[1, 'esas plantas', 'hierbas en macetas']] }],
    ]) },
    { tx: E('El colegio en vacaciones', null, 'el colegio en vacaciones', [
      ['Durante las vacaciones, el colegio abre solo la biblioteca.', { p: 1, d: 'qué abre en vacaciones' }],
      ['En ese tiempo, cualquier salón se puede usar.', { sobra: 'inc', con: 1, w: 'cualquier salón se puede usar', rr: 'abre solo la biblioteca' }],
      ['Esa biblioteca atiende de nueve a doce.', { d: 'a qué hora atiende', r: [[1, 'Esa biblioteca', 'la biblioteca']] }],
      ['Los lunes no abre, porque se limpia.', { d: 'qué pasa los lunes', rol: 'excepcion' }],
    ]) },
    { tx: E('La vacunación de mascotas', null, 'la vacunación de mascotas', [
      ['El domingo habrá vacunación gratuita contra la rabia para perros y gatos.', { p: 1, d: 'qué habrá el domingo' }],
      ['Se hará en la losa deportiva, de ocho a una.', { d: 'dónde y a qué hora' }],
      ['Las mascotas enfermas ese día no se vacunan.', { d: 'cuáles no se vacunan', rol: 'excepcion' }],
      ['Sus dueños deberán volver en la próxima campaña.', { d: 'qué harán sus dueños', rol: 'tiempo', r: [[3, 'Sus dueños', 'Las mascotas enfermas']] }],
      ['Ese día, vacunar a la mascota no costará nada.', { sobra: 'red', con: 1, mas: 'contra qué es la vacuna: la rabia' }],
    ]) },
    { tx: E('Los jugos de doña Carmen', null, 'los jugos de doña Carmen', [
      ['En el puesto de doña Carmen, todos los jugos cuestan cuatro soles.', { p: 1, d: 'cuánto cuestan los jugos' }],
      ['Por ejemplo, el de papaya y el de piña valen eso mismo.', { d: 'un caso de precio', rol: 'ejemplo', r: [[1, 'eso mismo', 'cuatro soles']] }],
      ['El jugo de papaya, en cambio, cuesta seis soles.', { sobra: 'inc', con: 1, w: 'cuesta seis soles', rr: 'cuestan cuatro soles' }],
      ['El puesto atiende de siete a once de la mañana.', { d: 'a qué hora atiende' }],
    ]) },
    { tx: E('La faena en la escuela', null, 'la faena para pintar la escuela', [
      ['Los padres hicieron una faena para pintar la escuela de Mañazo.', { p: 1, d: 'qué hicieron los padres' }],
      ['Cada familia llevó una brocha o un rodillo.', { d: 'qué llevó cada familia' }],
      ['Las paredes de afuera quedaron de color celeste.', { d: 'de qué color quedaron', rol: 'sinpal' }],
      ['Ese pueblo tiene una plaza con una pileta antigua.', { sobra: 'imp', fuera: 'de la plaza de Mañazo' }],
      ['Al terminar, compartieron un almuerzo en el patio.', { d: 'cómo terminó', rol: 'tiempo' }],
    ]) },
  ];

  // Ejemplos resueltos de la idea 4 (nivel 3: la letra en D, E, A, B y C).
  const EJ4 = (n, tx) => ejemplo(n, tx, true, D4);
  const EJ4X = (tx, num, L) => ejemplo(3, tx, true, D4, { num, L });
  const EJEMPLOS_4 = [
    EJ4(1, E('El préstamo de pelotas', M('puerta', 'Puerta del depósito de Educación Física', 'el profesor', 'los alumnos'), 'el préstamo de pelotas', [
      ['En el recreo, el depósito presta pelotas a cualquier alumno.', { p: 1, d: 'qué presta el depósito' }],
      ['Las de vóley no se prestan, porque son del equipo.', { d: 'qué pelotas no se prestan', rol: 'excepcion' }],
      ['Cada pelota se devuelve al tocar el timbre.', { d: 'cuándo se devuelve' }],
      ['A la hora del descanso, todos pueden pedir una.', { sobra: 'red', con: 1, mas: 'quién las presta: el depósito' }],
    ])),
    EJ4(1, E('El molle', M('cartel', 'Cartel del parque de Juliaca', 'la municipalidad', 'los visitantes'), 'el molle', [
      ['El molle es un árbol que aguanta bien la sequía.', { p: 1, d: 'qué aguanta el molle' }],
      ['Los parques de Juliaca se riegan los martes.', { sobra: 'imp', fuera: 'del riego de los parques' }],
      ['Por eso, crece en lugares donde llueve poco.', { d: 'dónde crece', r: [[1, 'Por eso', 'aguanta bien la sequía']] }],
      ['Sus frutos, rojos y pequeños, se usan como pimienta.', { d: 'para qué sirven sus frutos', r: [[1, 'Sus frutos', 'El molle']] }],
    ])),
    EJ4(1, E('El tanque de agua', M('puerta', 'Aviso en el baño del colegio', 'la Dirección', 'los alumnos'), 'el tanque de agua del colegio', [
      ['El tanque de agua se llena por las mañanas.', { p: 1, d: 'cuándo se llena' }],
      ['Los miércoles, en cambio, se llena en la tarde, porque se limpia.', { d: 'qué pasa los miércoles', rol: 'excepcion' }],
      ['El tanque se llena solo de noche, cuando nadie lo usa.', { sobra: 'inc', con: 1, w: 'solo de noche', rr: 'por las mañanas' }],
      ['Ese tanque da agua a los baños y a la cocina.', { d: 'a qué da agua', r: [[1, 'Ese tanque', 'El tanque de agua']] }],
    ])),
    EJ4(1, E('El mate de muña', M('cuaderno', 'Cuaderno de recetas de la abuela Celia', 'la abuela Celia', 'sus nietos'), 'el mate de muña', [
      ['El mate de muña se prepara con unas hojas frescas en agua hirviendo.', { p: 1, d: 'cómo se prepara' }],
      ['Se tapa la taza y se deja reposar cinco minutos.', { d: 'cuánto se deja reposar' }],
      ['Para hacerlo, se echan al líquido cuando ya burbujea.', { sobra: 'red', con: 1, mas: 'que las hojas son frescas' }],
      ['A los niños pequeños se les da más diluido.', { d: 'cómo se da a los niños', rol: 'excepcion' }],
    ])),
    EJ4(1, E('La caminata a Sillustani', M('mensaje', 'Grupo de 4.º B', 'el profesor de Historia', 'los alumnos'), 'la caminata a Sillustani', [
      ['El sábado haremos una caminata a Sillustani.', { p: 1, d: 'a dónde es la caminata' }],
      ['Allí veremos las chullpas, unas torres de piedra.', { d: 'qué veremos', r: [[1, 'Allí', 'Sillustani']] }],
      ['Quien tenga problemas para caminar irá en la camioneta.', { d: 'quién va en camioneta', rol: 'excepcion' }],
      ['En Puno hay buenos hoteles para los turistas que llegan de lejos.', { sobra: 'imp', fuera: 'de los hoteles de Puno' }],
    ])),

    EJ4(2, E('La entrada al museo', M('cartel', 'Cartel de la entrada del museo', 'el museo', 'los visitantes'), 'la entrada al museo', [
      ['La entrada al museo cuesta cinco soles para los adultos.', { p: 1, d: 'cuánto pagan los adultos' }],
      ['Los escolares con uniforme entran gratis.', { d: 'quiénes entran gratis', rol: 'excepcion' }],
      ['Los domingos, la entrada es libre para todos.', { d: 'qué pasa los domingos', rol: 'excepcion' }],
      ['Con ese dinero se cuidan las piezas del museo.', { d: 'para qué es el dinero', r: [[1, 'ese dinero', 'cinco soles']] }],
      ['Para un adulto, el precio de la entrada es de cinco soles.', { sobra: 'red', con: 1, mas: 'a dónde se entra: al museo' }],
    ])),
    EJ4(2, E('El riego por goteo', M('folleto', 'Folleto de una agencia agraria', 'la agencia agraria', 'los agricultores'), 'el riego por goteo', [
      ['El riego por goteo lleva el agua gota a gota hasta la raíz de cada planta.', { p: 1, d: 'cómo llega el agua' }],
      ['El agua de mar no sirve para regar porque tiene mucha sal.', { sobra: 'imp', fuera: 'del agua de mar' }],
      ['Así se gasta mucha menos agua que regando por surcos.', { d: 'cuánta agua se ahorra', r: [[1, 'Así', 'gota a gota']] }],
      ['Por ejemplo, sirve en huertos pequeños de habas y hortalizas.', { d: 'dónde sirve', rol: 'ejemplo' }],
      ['Las mangueras se revisan cada semana para que no se tapen.', { d: 'cómo se cuidan las mangueras', rol: 'sinpal' }],
    ])),
    EJ4(2, E('La entrega de libretas', M('mensaje', 'Grupo de padres de 1.º A', 'la tutora', 'los padres'), 'la entrega de libretas', [
      ['La entrega de libretas será el viernes a las cuatro de la tarde.', { p: 1, d: 'cuándo es la entrega' }],
      ['Cada padre conversará unos minutos con la tutora.', { d: 'qué harán los padres' }],
      ['Quien no pueda venir puede mandar a un familiar mayor de edad.', { d: 'qué hacer si no puede venir', rol: 'excepcion' }],
      ['La reunión con los padres empezará a las ocho de la mañana.', { sobra: 'inc', con: 1, w: 'a las ocho de la mañana', rr: 'a las cuatro de la tarde' }],
      ['Ese día no habrá clases en la tarde.', { d: 'qué pasa con las clases', r: [[1, 'Ese día', 'el viernes']] }],
    ])),
    EJ4(2, E('La señal del celular', M('cuaderno', 'Cuaderno de Ciencias de Pedro', 'Pedro', 'su informe'), 'la señal del celular', [
      ['En las zonas altas, el celular suele tener más señal que en las quebradas, porque nada tapa la antena.', { p: 1, d: 'dónde hay más señal' }],
      ['Las ondas de las antenas viajan en línea recta.', { d: 'cómo viajan las ondas' }],
      ['En la cima de un cerro, se habla mejor que al pie.', { sobra: 'red', con: 1, mas: 'por qué: nada tapa la antena' }],
      ['Por eso, los cerros les cierran el paso.', { d: 'qué hacen los cerros', r: [[2, 'Por eso', 'viajan en línea recta']] }],
      ['Por ejemplo, en el fondo del cañón del Colca casi no hay señal.', { d: 'un caso sin señal', rol: 'ejemplo' }],
    ])),
    EJ4(2, E('La limpieza del aula', M('puerta', 'Puerta del aula de 3.º C', 'el delegado', 'los compañeros'), 'la limpieza del aula', [
      ['Cada semana, un grupo distinto limpia el aula al salir.', { p: 1, d: 'quién limpia el aula' }],
      ['El grupo barre, ordena las carpetas y saca la basura.', { d: 'qué hace el grupo', r: [[1, 'El grupo', 'un grupo distinto']] }],
      ['Si un integrante falta, los demás hacen su parte.', { d: 'qué pasa si alguien falta', rol: 'excepcion' }],
      ['El aula de 3.º C tiene veinte carpetas y dos ventanas.', { sobra: 'imp', fuera: 'de cómo es el aula' }],
      ['El lunes, el delegado revisa que todo esté limpio.', { d: 'quién revisa', rol: 'tiempo' }],
    ])),

    EJ4X(E('El comedor escolar', null, 'el comedor escolar', [
      ['El comedor del colegio sirve almuerzo a los alumnos de las comunidades.', { p: 1, d: 'a quiénes sirve almuerzo' }],
      ['Quienes llegan de lejos comen allí al mediodía.', { sobra: 'red', con: 1, mas: 'dónde: en el comedor' }],
      ['Los que viven cerca, en cambio, almuerzan en su casa.', { d: 'qué hacen los que viven cerca', rol: 'contraste' }],
      ['La comida la preparan madres de familia por turnos.', { d: 'quiénes cocinan' }],
      ['Por ejemplo, el lunes cocinan las madres de 1.º y 2.º.', { d: 'cómo son los turnos', rol: 'ejemplo', r: [[4, 'Por ejemplo', 'por turnos']] }],
    ]), 66, 'D'),
    EJ4X(E('La siembra de quinua', null, 'la siembra de quinua', [
      ['Las semillas de quinua se siembran cuando la tierra ya está húmeda.', { p: 1, d: 'cuándo se siembran' }],
      ['Si se siembran en tierra seca, muchas no brotan.', { d: 'qué pasa en tierra seca', rol: 'excepcion' }],
      ['La quinua se cocina en sopas, guisos y postres.', { sobra: 'imp', fuera: 'de cómo se cocina' }],
      ['Se ponen a poca profundidad, porque son muy pequeñas.', { d: 'a qué profundidad van', r: [[1, 'Se ponen', 'Las semillas']] }],
      ['Por eso, conviene cubrirlas con una capa delgada de tierra.', { d: 'cómo cubrirlas', r: [[4, 'Por eso', 'muy pequeñas']] }],
    ]), 67, 'E'),
    EJ4X(E('La campaña de la vista', null, 'la campaña para medir la vista', [
      ['La posta hará una campaña gratuita para medir la vista de los escolares.', { p: 1, d: 'qué campaña hará la posta' }],
      ['Será el jueves, en el patio del colegio.', { d: 'cuándo y dónde' }],
      ['A quienes necesiten lentes, se les dará una receta.', { d: 'qué reciben los que necesitan lentes', rol: 'excepcion' }],
      ['Cada alumno tendrá que pagar diez soles por el examen.', { sobra: 'inc', con: 1, w: 'tendrá que pagar diez soles', rr: 'gratuita' }],
      ['Por ejemplo, se les pedirá leer letras de distintos tamaños.', { d: 'cómo se mide', rol: 'ejemplo' }],
    ]), 68, 'A'),
    EJ4X(E('El huerto en botellas', null, 'el huerto en botellas del aula', [
      ['En el aula hicimos un huerto con botellas de plástico recicladas.', { p: 1, d: 'qué hicimos' }],
      ['Cada botella, cortada por la mitad, sirve de maceta para una planta.', { d: 'para qué sirve cada botella', r: [[1, 'Cada botella', 'botellas de plástico']] }],
      ['En ellas sembramos lechugas, perejil y cebollita china.', { d: 'qué sembramos', r: [[2, 'En ellas', 'maceta']] }],
      ['Las de cebollita, por ejemplo, ya crecieron diez centímetros.', { d: 'cuánto crecieron', rol: 'ejemplo' }],
      ['Las macetas son envases partidos en dos.', { sobra: 'red', con: 2, mas: 'que en cada una va una planta' }],
    ]), 69, 'B'),
    EJ4X(E('El recibo del agua', null, 'el recibo del agua', [
      ['El recibo del agua llega a cada casa a fin de mes.', { p: 1, d: 'cuándo llega el recibo' }],
      ['Se puede pagar en el banco o con el celular.', { d: 'dónde se paga' }],
      ['El líquido potable viaja por tubos desde la planta de tratamiento.', { sobra: 'imp', fuera: 'de cómo llega el agua' }],
      ['Quien paga después de la fecha, paga también una mora.', { d: 'qué pasa si se paga tarde', rol: 'excepcion' }],
      ['Esa mora es un monto pequeño que se suma al recibo siguiente.', { d: 'qué es la mora', r: [[4, 'Esa mora', 'una mora']] }],
    ]), 70, 'C'),
  ];
  // Lector en frío (2 dic): el 3 y el 8 eran los dos de incompatibilidad; se intercambia el 8 con el 7 (mismo nivel).
  [EJEMPLOS_4[6], EJEMPLOS_4[7]] = [EJEMPLOS_4[7], EJEMPLOS_4[6]];

  // «En el mundo» de la idea 4: lo que no se ve y parece de más sostiene lo que se ve. Reemplaza al de los enlaces rotos
  // (Pew, 2024), que el lector en frío y la sesión vieron lejano (auditoría, 2 dic). Verificado (2 dic, búsqueda web):
  // Kenneth Wright, ingeniero que estudió Machu Picchu con Alfredo Valencia Zegarra («Machu Picchu: A Civil Engineering
  // Marvel», ASCE Press, 2000), dice en NOVA (PBS, «A Marvel of Inca Engineering») que los incas pusieron «50 por
  // ciento, quizá 60» de su esfuerzo bajo tierra (cimientos y preparación del terreno), con un drenaje de piedra bajo la
  // plaza, y que la ciudad sigue en pie después de cinco siglos por su buen drenaje. Por eso el texto dice «cerca de la
  // mitad». Sin muertes ni accidentes en primer plano.
  const MUNDO_4 = {
    hecho: 'Lo que no se ve sostiene a Machu Picchu',
    parrafos: [
      'Machu Picchu está en la cima de un cerro de Cusco donde llueve mucho. Los incas no solo levantaron los muros y andenes que se ven: debajo pusieron capas de piedras para que la lluvia corriera bajo tierra. El ingeniero Kenneth Wright, que estudió la ciudad, calcula que cerca de la mitad del trabajo inca está bajo tierra.',
      'Esas capas parecen de más, porque desde arriba nadie las ve. Pero los muros y los andenes dependen de ellas: sin ese drenaje, la lluvia empaparía la tierra y la haría resbalar. Para Wright, por eso la ciudad sigue en pie después de más de cinco siglos.',
    ],
    pregunta: {
      texto: 'Un visitante dice que las capas de piedra que hay bajo un andén sobran, porque no se ven. ¿Qué pasaría si se quitaran?',
      opciones: [
        { id: 'e1', texto: 'Nada, porque lo que no se ve no cumple ninguna función', error: 'RVE4', siFuera: 'Es cierto que no se ven, pero el andén de encima depende de ellas: sin esas capas, el agua de la lluvia no tendría por dónde salir.' },
        { id: 'c', texto: 'La lluvia se quedaría en la tierra, y el andén podría resbalar', correcta: true },
        { id: 'e2', texto: 'El andén quedaría igual, porque el muro de afuera lo sostiene', error: 'RV30', siFuera: 'Es cierto que el muro sostiene la tierra, pero sin las capas de abajo el agua empaparía esa tierra y empujaría el muro.' },
      ],
      porque: 'Las capas de abajo no se ven, pero el andén las necesita: por ellas sale el agua de la lluvia. Sin ellas, la tierra se empapa y resbala.',
      orden: 'fijo',
    },
    fuente: 'Wright y Valencia Zegarra (2000), «Machu Picchu: A Civil Engineering Marvel», ASCE Press; Wright en NOVA (PBS).',
  };

  const taparYReleer = {
    id: 'tapar-y-releer',
    titulo: 'Lo que no se puede quitar',
    pregunta: '¿Qué oraciones parecen de más y no se pueden quitar?',
    temas: ['Redundancia', 'Impertinencia', 'Incompatibilidad'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de la biblioteca', texto: 'La biblioteca municipal de Juliaca pegó en su puerta un aviso para los lectores. Varias oraciones parecen de más, pero solo una se puede quitar sin que se pierda nada.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(PRESTAMO), estado: {} } },
        { titulo: 'Suprimir y releer', texto: 'Suprimir una oración es quitarla del texto. Antes de suprimirla, tápala y relee todo: si alguna palabra queda sin lo que retoma, o se pierde algo, esa oración no sobra.' },
        { titulo: 'Lo que parece de más', texto: 'Algunas oraciones parecen de más y no lo son, como una excepción: la oración que dice a quién o a qué no se aplica lo que el texto dice en general.' },
        { titulo: 'Qué mirar al jugar', texto: 'Tapa primero las oraciones que te parezcan de más y lee qué se pierde. Una sola oración se puede tapar sin que se pierda nada.' },
      ],
    },
    actividad: 'Tapar las oraciones del aviso de préstamos que parecen de más.',
    aprendizaje: 'Antes de eliminar, se tapa y se relee: no sobra la oración que otra retoma, ni una excepción o un dato nuevo.',
    ejemplos: EJEMPLOS_4,
    juega: JUEGO_4,
    predice: {
      pregunta: 'En el cuaderno de Elena, ¿qué oración se elimina por redundante?',
      voz: 'Antes de elegir, imagina el texto sin cada oración.',
      orden: 'fijo',
      opciones: HELADAS.o.map(x => opcion(HELADAS, x.n)),
      dibujo: fig(figTx(HELADAS, 'c')),
      revelar: fig(figTx(HELADAS, 'c'), { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true }),
      coincide: 'Coincide: la 1 ya dice que hay plantas que soportan el frío de la noche, y dice más.',
    },
    mira: {
      haz: ['Tapa la 4', 'Decide cuál sobra'],
      datos: figTx(HELADAS, 'c'),
      voz: 'Tapa y relee, una por una.',
      pasos: [
        { estado: { tapar: ['c2'], marcas: { c3: 'o' }, fondo: true, nuevo: ['c2'] }, texto: 'Si se tapa la 2, el ejemplo, la 3 ya no dice de qué papa habla: «esa papa» queda sin lo que retoma. Y se pierde el caso de la papa amarga.',
          ecuacion: [prop('esa papa'), ' sin lo que retoma'] },
        { estado: { tapar: ['c4'], marcas: { c1: 'i' }, fondo: true, nuevo: ['c4'] }, texto: 'Si se tapa la 4, no se pierde nada: la 1 ya dice que hay plantas que soportan el frío de la noche, y dice además que son heladas de invierno.',
          ecuacion: [cubre('1'), ' ya lo dice'] },
        { estado: { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true, nuevo: ['c4'] }, texto: 'Un ejemplo vuelve sobre la idea general, pero trae un caso concreto, y aquí otra oración lo retoma. Sobra la 4.',
          ecuacion: [justo('4'), ' sobra'] },
      ],
    },
    regla: {
      texto: 'Antes de eliminar una oración, tápala y relee el texto. No sobra si otra oración la retoma (un «esa papa», un «por eso»), ni si trae algo que ninguna otra dice: un ejemplo con un caso concreto, una excepción, un dato del aspecto. Sobra la que, tapada, no deja nada roto ni perdido.',
      ecuacion: [justo('tapar'), ' → releer → ', cubre('¿algo se pierde?')],
      voz: 'Lo que parece de más no siempre sobra: tapa y relee.',
      condicion: 'sin la oración, ninguna palabra queda sin lo que retoma y el texto no pierde nada que no diga otra.',
      dibujo: fig(figTx(HELADAS, 'c'), { marcas: { c1: 'i', c4: 'f' }, tachar: ['c4'], fondo: true }),
    },
    mundo: MUNDO_4,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_4[s % RESUELVE_4.length], REGLA4, D4); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Tapa cada oración y relee: ¿qué se pierde?',
      generar(s) { return ahoraDe(AHORA_4, 45, s, D4, true); },
    },
  };

  // ---------- Idea 5: elegir sin que digan el criterio (nueva; etapa 11) ----------
  // Cambia: qué alternativas A–E están tachadas en la hoja del simulacro. Permanece: el texto de la feria de ciencias.
  // Progresa: de tachar a ojo a tachar cada alternativa por lo que se perdería sin su oración. Se reserva: una oración
  // corta y sin las palabras del título que no sobra, y otra larga que sí (predicción). Debe verse: que una sola oración
  // pasa a la vez las tres preguntas en falso.
  // Objeto de la primera pantalla: la hoja de simulacro, pregunta 8, «La feria de ciencias».
  // Colores: la alternativa tachada de la oración que sobra, o; la que queda, f.
  // Códigos: RVE5 (la corta sin palabras del título), RVE6, RV38, RV30, RVE3, RVE4, RVE1, RVE8.
  const FERIA = E('La feria de ciencias', null, 'la feria de ciencias del colegio', [
    ['La feria de ciencias del colegio se hará el 20 de setiembre.', { p: 1, d: 'cuándo es la feria' }],
    ['Cada grupo presentará un experimento con materiales reciclados.', { d: 'qué presenta cada grupo' }],
    ['Por ejemplo, un grupo hará un horno con cajas y papel de aluminio.', { d: 'un caso de experimento', rol: 'ejemplo' }],
    ['Los experimentos se presentarán con materiales que se iban a botar.', { sobra: 'red', con: 2, mas: 'que cada grupo presenta uno' }],
    ['Un jurado de tres profesores elegirá al mejor.', { d: 'quién elige al mejor', rol: 'sinpal' }],
  ]);
  const ALTS_F = altsDe(FERIA, 'C'), L_F = 'C';
  const MALAS_F = ALTS_F.filter(a => a.j !== FERIA.s).map(a => a.L);
  const hojaF = toques => Object.assign(simTx(8, FERIA, ALTS_F.map(a => `Oración ${a.j}`)), toques ? { toques: Object.fromEntries(LETRAS.split('').map(L => [L, L.toLowerCase()])) } : {});
  const tachadas = val => LETRAS.split('').filter(L => val[L.toLowerCase()] === 1);
  const listo5 = val => { const t = tachadas(val); return t.length === 4 && MALAS_F.every(L => t.includes(L)); };
  const JUEGO_5 = {
    consigna: 'En la pregunta 8 del simulacro, el texto de la feria de ciencias trae una oración que sobra, pero no dice por qué.',
    mision: { texto: 'Tacha las cuatro alternativas cuya oración el texto necesita.', logrado: listo5, bien: 'Queda una sola: sin la oración 4 no se pierde nada.' },
    voz: 'Toca una alternativa para tacharla. ¿Qué se perdería sin su oración?',
    leyenda: [{ s: 'raya', t: 'alternativa tachada' }, { s: prop('naranja'), t: 'tachaste la de la oración que sobra' }, { s: justo('violeta'), t: 'la alternativa que queda' }],
    controles: LETRAS.split('').map(L => ({ id: L.toLowerCase(), etiqueta: `Alternativa ${L}`, opciones: [{ valor: 0, texto: 'dejar' }, { valor: 1, texto: 'tachar' }] })),
    dibujo: val => {
      const t = tachadas(val), marcas = {};
      if (t.includes(L_F)) marcas[L_F] = 'o';
      if (listo5(val)) marcas[L_F] = 'f';
      return { datos: hojaF(true), estado: { marcas, tachar: t, fondo: true } };
    },
    lectura: val => {
      const t = tachadas(val);
      if (!t.length) return ['Toca una alternativa para tacharla'];
      if (listo5(val)) return [justo(`Queda la ${L_F}`), ': sin la 4 no se pierde nada'];
      if (t.includes(L_F)) return [prop(`La ${L_F}`), ': sin la 4 no se pierde nada'];
      const a = ALTS_F.find(x => x.L === t[t.length - 1]);
      return [`${a.L}: sin la ${a.j}, ${sinElla(FERIA, a.j)}`];
    },
    minimo: 3,
  };

  // La predicción: la 2 es corta y no repite palabras del título, y no sobra; la 4 repite palabras del título y es la
  // más larga, y sobra (habla de otro aspecto).
  const PANELES = E('Los paneles solares de la escuela', ['mural', 'Periódico mural de la escuela de Vilquechico', 'el club de Ciencias', 'la comunidad'], 'los paneles solares de la escuela', [
    ['La escuela de Vilquechico instaló paneles solares en su techo.', { p: 1, d: 'qué instaló la escuela' }],
    ['Ahora tiene luz en todas sus aulas.', { d: 'qué tiene ahora', rol: 'sinpal' }],
    ['Con esa energía funcionan las computadoras del aula de innovación.', { d: 'qué funciona con esa energía', r: [[1, 'esa energía', 'paneles solares']] }],
    ['En muchas ciudades del Perú, los paneles solares se venden en tiendas de electricidad y ferreterías.', { sobra: 'imp', fuera: 'de dónde se venden los paneles' }],
    ['Antes de los paneles, la escuela no tenía luz eléctrica.', { d: 'cómo era antes', rol: 'tiempo' }],
  ]);
  const D5 = [D_SOBRA, D_IMP, D_RED, D_INC];
  const REGLA5 = 'Prueba cada oración: ¿habla de lo mismo?, ¿dice algo propio?, ¿puede ser cierta con las demás? Sobra la única que falla.';

  // «Así se resuelve»: la que sobra en la 3, 4, 5 y 2; la letra en B, E, D y A. Un criterio distinto en cada hoja, sin
  // decirlo.
  const RESUELVE_5 = [
    { n: 51, L: 'B', tx: E('El yogur casero', null, 'cómo se hace yogur en casa', [
      ['Para hacer yogur en casa, se calienta la leche y se deja entibiar.', { p: 1, d: 'cómo empieza' }],
      ['Luego se le agrega una cucharada de yogur natural.', { d: 'qué se le agrega' }],
      ['A la leche tibia se le añade un poco de yogur.', { sobra: 'red', con: 2, mas: 'cuánto y cuál: una cucharada, de yogur natural' }],
      ['La mezcla se tapa y se deja en un lugar abrigado toda la noche.', { d: 'cómo se deja reposar' }],
      ['Al día siguiente, la leche ya se volvió yogur.', { d: 'qué pasa al día siguiente', rol: 'tiempo' }],
    ]) },
    { n: 52, L: 'E', tx: E('El polideportivo', null, 'el polideportivo de Puno', [
      ['El polideportivo de Puno abre de lunes a sábado.', { p: 1, d: 'qué días abre' }],
      ['Allí hay una piscina, una cancha de básquet y un gimnasio.', { d: 'qué hay allí', r: [[1, 'Allí', 'El polideportivo']] }],
      ['Para usar la piscina, se necesita gorro de baño.', { d: 'qué se necesita para nadar', rol: 'excepcion' }],
      ['Sus puertas solo se abren los domingos.', { sobra: 'inc', con: 1, w: 'solo se abren los domingos', rr: 'abre de lunes a sábado' }],
      ['Los menores de doce años entran con un adulto.', { d: 'cómo entran los menores', rol: 'excepcion' }],
    ]) },
    { n: 53, L: 'D', tx: E('La vista y el celular', null, 'cómo cuidar la vista frente al celular', [
      ['Mirar la pantalla del celular por horas cansa la vista.', { p: 1, d: 'qué cansa la vista' }],
      ['Por eso, conviene descansar unos minutos cada media hora.', { d: 'qué conviene hacer', r: [[1, 'Por eso', 'cansa la vista']] }],
      ['En ese descanso, ayuda mirar algo lejano, como un cerro.', { d: 'qué hacer en el descanso', r: [[2, 'ese descanso', 'descansar unos minutos']] }],
      ['Tampoco conviene usar el celular a oscuras.', { d: 'qué más evitar' }],
      ['Los primeros celulares no tenían pantalla de colores.', { sobra: 'imp', fuera: 'de los primeros celulares' }],
    ]) },
    { n: 54, L: 'A', tx: E('Los chullos de Taquile', null, 'los chullos de Taquile', [
      ['En Taquile, los hombres tejen chullos con agujas finas.', { p: 1, d: 'quiénes tejen y con qué' }],
      ['En la isla, ese trabajo es de los varones.', { sobra: 'red', con: 1, mas: 'con qué: con agujas finas' }],
      ['Los colores del chullo dicen si el que lo usa es soltero o casado.', { d: 'qué dicen sus colores' }],
      ['Así, quien llega a la isla puede saberlo con solo mirar.', { d: 'para qué sirven los colores', r: [[3, 'Así', 'dicen si el que lo usa']] }],
      ['Tejer bien un chullo se aprende desde niño.', { d: 'cuándo se aprende' }],
    ]) },
  ];

  // «Ahora tú»: seis casos sin el criterio dicho, dos de cada clase.
  const AHORA_5 = [
    { tx: E('La taricaya', null, 'la tortuga taricaya', [
      ['La taricaya es una tortuga de los ríos de la selva.', { p: 1, d: 'qué es la taricaya' }],
      ['Pone sus huevos en las playas de arena que dejan los ríos al bajar.', { d: 'dónde pone sus huevos' }],
      ['Las playas de Máncora tienen olas buenas para correr tabla.', { sobra: 'imp', fuera: 'de las playas de Máncora' }],
      ['Por eso, algunas comunidades cuidan esas playas hasta que nacen las crías.', { d: 'qué hacen las comunidades', r: [[2, 'esas playas', 'playas de arena']] }],
    ]) },
    { tx: E('La mochila de emergencia', null, 'la mochila de emergencia', [
      ['En cada casa conviene tener lista una mochila de emergencia.', { p: 1, d: 'qué conviene tener' }],
      ['Debe tener agua, linterna, botiquín y una radio a pilas.', { d: 'qué debe tener' }],
      ['La mochila se pone cerca de la puerta, a la mano.', { d: 'dónde se pone', rol: 'palabra', w: 'mochila' }],
      ['Por dentro lleva lo básico: bebida, luz y remedios.', { sobra: 'red', con: 2, mas: 'que también va una radio a pilas' }],
      ['Cada seis meses, se cambian el agua y las pilas.', { d: 'cada cuánto se revisa', rol: 'tiempo' }],
    ]) },
    { tx: E('El examen de recuperación', null, 'el examen de recuperación', [
      ['El examen de recuperación de Matemática será el lunes 8.', { p: 1, d: 'cuándo es el examen' }],
      ['La prueba se tomará el martes 9, en el aula de siempre.', { sobra: 'inc', con: 1, w: 'el martes 9', rr: 'el lunes 8' }],
      ['Ese lunes lo darán los alumnos que desaprobaron el bimestre.', { d: 'quiénes lo darán', r: [[1, 'Ese lunes', 'el lunes 8']] }],
      ['Aunque tiene diez preguntas, dura solo cuarenta minutos.', { d: 'cuántas preguntas tiene', rol: 'contraste' }],
    ]) },
    { tx: E('La tara', null, 'la tara y sus usos', [
      ['La tara es un arbusto que da vainas de color naranja.', { p: 1, d: 'qué es la tara' }],
      ['Su polvo sirve para espesar algunos alimentos.', { d: 'para qué sirve su polvo', rol: 'sinpal' }],
      ['Los zapatos de cuero duran más que los de plástico.', { sobra: 'imp', fuera: 'de cuánto duran los zapatos' }],
      ['Además, sus vainas se usan para curtir cueros.', { d: 'para qué sirven las vainas' }],
      ['Por ejemplo, con ellas se curte el cuero de los zapatos.', { d: 'un caso de uso', rol: 'ejemplo', r: [[4, 'con ellas', 'sus vainas']] }],
    ]) },
    { tx: E('Las visitas del hospital', null, 'las visitas del hospital', [
      ['El hospital recibe visitas de tres a cinco de la tarde.', { p: 1, d: 'el horario de visitas' }],
      ['Solo puede entrar una persona por paciente.', { d: 'cuántos pueden entrar' }],
      ['Los niños menores de doce años no pueden entrar.', { d: 'quiénes no entran', rol: 'excepcion' }],
      ['Solo se puede ir a verlos después del almuerzo.', { sobra: 'red', con: 1, mas: 'el horario exacto: de tres a cinco' }],
    ]) },
    { tx: E('El mercado nuevo de Ayaviri', null, 'el mercado nuevo de Ayaviri', [
      ['El mercado nuevo de Ayaviri abrirá sus puertas en junio.', { p: 1, d: 'cuándo abrirá' }],
      ['Tendrá ochenta puestos, cada uno con luz y agua.', { d: 'cuántos puestos tendrá' }],
      ['Desde enero ya se puede comprar allí frutas y verduras.', { sobra: 'inc', con: 1, w: 'Desde enero ya se puede comprar', rr: 'abrirá sus puertas en junio' }],
      ['Mientras tanto, los comerciantes venden en la plaza.', { d: 'dónde venden mientras tanto', rol: 'tiempo' }],
      ['Aunque es más grande, quedará a solo dos cuadras del antiguo.', { d: 'dónde quedará', rol: 'contraste' }],
    ]) },
  ];

  // Ejemplos resueltos de la idea 5: sin el criterio dicho (nivel 3: la letra en E, A, B, C y D).
  const EJ5 = (n, tx) => ejemplo(n, tx, false, D5);
  const EJ5X = (tx, num, L) => ejemplo(3, tx, false, D5, { num, L });
  const EJEMPLOS_5 = [
    EJ5(1, E('El lavado de manos', M('puerta', 'Aviso en el baño del colegio', 'la enfermería', 'los alumnos'), 'el lavado de manos', [
      ['Lavarse las manos con jabón quita muchos microbios.', { p: 1, d: 'qué logra el lavado' }],
      ['Hay que frotarlas al menos veinte segundos.', { d: 'cuánto frotarlas' }],
      ['Ese producto arrastra los gérmenes de la piel.', { sobra: 'red', con: 1, mas: 'que eso se logra al lavarse con él' }],
      ['Después, se secan con una toalla limpia.', { d: 'cómo se secan', rol: 'tiempo' }],
    ])),
    EJ5(1, E('El burro de carga', M('cuaderno', 'Cuaderno de Ciencias de Rosa', 'Rosa', 'su exposición'), 'el burro en el campo', [
      ['En el campo, el burro sirve para cargar leña y agua.', { p: 1, d: 'para qué sirve' }],
      ['Puede llevar unos cincuenta kilos en el lomo.', { d: 'cuánto carga' }],
      ['Camina seguro por caminos de piedra.', { d: 'por dónde camina', rol: 'sinpal' }],
      ['El caballo de paso peruano es famoso por su andar suave.', { sobra: 'imp', fuera: 'del caballo de paso' }],
    ])),
    EJ5(1, E('La calle cerrada', M('mensaje', 'Grupo de vecinos de la calle Lima', 'el presidente del barrio', 'los vecinos'), 'el cierre de la calle Lima', [
      ['La calle Lima estará cerrada toda esta semana por obras.', { p: 1, d: 'qué pasa con la calle' }],
      ['Hasta el domingo, se podrá transitar por ella como siempre.', { sobra: 'inc', con: 1, w: 'se podrá transitar por ella', rr: 'estará cerrada' }],
      ['Los autos deberán pasar por la calle Tacna.', { d: 'por dónde pasarán los autos' }],
      ['Aunque está cerrada a los autos, los vecinos pueden pasar a pie.', { d: 'quiénes sí pueden pasar', rol: 'excepcion' }],
    ])),
    EJ5(1, E('La mazamorra de calabaza', M('cuaderno', 'Cuaderno de recetas de doña Isabel', 'doña Isabel', 'sus hijas'), 'cómo se prepara la mazamorra de calabaza', [
      ['Para la mazamorra, se cocina la calabaza en trozos hasta que se ablande.', { p: 1, d: 'cómo empieza' }],
      ['Luego se aplasta y se le agrega azúcar y canela.', { d: 'qué se le agrega' }],
      ['Algunas de las más grandes pesan más de diez kilos.', { sobra: 'imp', fuera: 'de cuánto pesa la calabaza' }],
      ['Se sirve tibia o fría, en tazas.', { d: 'cómo se sirve', rol: 'sinpal' }],
    ])),
    EJ5(1, E('El partido suspendido', M('mensaje', 'Grupo del equipo de fútbol', 'el entrenador', 'los jugadores'), 'el partido suspendido', [
      ['El partido de mañana se suspendió por la lluvia.', { p: 1, d: 'qué pasó con el partido' }],
      ['Se jugará el próximo sábado a la misma hora.', { d: 'cuándo se jugará', r: [[1, 'Se jugará', 'El partido']] }],
      ['El entrenamiento del jueves sí se mantiene.', { d: 'qué se mantiene', rol: 'contraste' }],
      ['El encuentro sigue en pie para la fecha prevista.', { sobra: 'inc', con: 1, w: 'sigue en pie', rr: 'se suspendió' }],
    ])),

    EJ5(2, E('Las pilas usadas', M('cartel', 'Cartel de la municipalidad de Puno', 'la municipalidad', 'los vecinos'), 'qué hacer con las pilas usadas', [
      ['Las pilas usadas no deben ir a la basura común.', { p: 1, d: 'a dónde no deben ir' }],
      ['Tienen metales que contaminan el suelo y el agua.', { d: 'qué tienen las pilas' }],
      ['Por eso, la municipalidad puso cajas para juntarlas.', { d: 'qué puso la municipalidad', r: [[2, 'Por eso', 'contaminan']] }],
      ['Esas cajas están en los mercados y en los colegios.', { d: 'dónde están las cajas', r: [[3, 'Esas cajas', 'cajas para juntarlas']] }],
      ['Las pilas de los relojes son pequeñas y redondas.', { sobra: 'imp', fuera: 'de cómo son las pilas de reloj' }],
    ])),
    EJ5(2, E('La alpaca huacaya', M('folleto', 'Folleto de un centro de alpacas', 'el centro', 'los visitantes'), 'la alpaca huacaya', [
      ['La alpaca huacaya tiene una fibra rizada que crece hacia los costados.', { p: 1, d: 'cómo es su fibra' }],
      ['El vellón de la huacaya es crespo, lleno de rizos.', { sobra: 'red', con: 1, mas: 'hacia dónde crece: hacia los costados' }],
      ['La suri, en cambio, tiene la fibra lacia y larga.', { d: 'cómo es la suri', rol: 'contraste' }],
      ['La huacaya es la más común: casi nueve de cada diez alpacas.', { d: 'cuántas hay', rol: 'palabra', w: 'huacaya' }],
      ['Por eso, su fibra es la que más se vende.', { d: 'qué fibra se vende más', r: [[4, 'Por eso', 'la más común']] }],
    ])),
    EJ5(2, E('La gincana del aniversario', M('mural', 'Periódico mural de 5.º A', 'el municipio escolar', 'todo el colegio'), 'la gincana del aniversario', [
      ['La gincana del aniversario será el viernes por la mañana.', { p: 1, d: 'cuándo es la gincana' }],
      ['Participarán todos los grados, de primero a quinto.', { d: 'quiénes participan' }],
      ['Los juegos empezarán cuando ya esté oscuro.', { sobra: 'inc', con: 1, w: 'cuando ya esté oscuro', rr: 'por la mañana' }],
      ['Si llueve, se pasará al lunes.', { d: 'qué pasa si llueve', rol: 'excepcion' }],
      ['El grado ganador recibirá una copa.', { d: 'qué recibe el ganador' }],
    ])),
    EJ5(2, E('La rana del Titicaca', M('folleto', 'Folleto de un museo de Puno', 'el museo', 'los visitantes'), 'la rana gigante del Titicaca', [
      ['La rana gigante del Titicaca vive siempre bajo el agua.', { p: 1, d: 'dónde vive' }],
      ['Respira por su piel, que tiene muchos pliegues.', { d: 'cómo respira' }],
      ['Esos pliegues le dan más piel para tomar el oxígeno del agua.', { d: 'para qué sirven los pliegues', r: [[2, 'Esos pliegues', 'muchos pliegues']] }],
      ['En el Titicaca también hay islas con terrazas de cultivo.', { sobra: 'imp', fuera: 'de las islas del lago' }],
      ['Hoy está en peligro por la contaminación del lago.', { d: 'qué la amenaza', rol: 'tiempo' }],
    ])),
    EJ5(2, E('El agua del caño', M('puerta', 'Aviso en el baño de la casa', 'mamá', 'la familia'), 'cómo ahorrar agua al cepillarse', [
      ['Al cepillarte los dientes, cierra el caño y usa un vaso de agua para enjuagarte.', { p: 1, d: 'qué hacer al cepillarse' }],
      ['Un caño abierto puede botar varios litros por minuto.', { d: 'cuánta agua bota un caño abierto' }],
      ['Así puedes ahorrar varios litros cada vez.', { d: 'cuánto se ahorra', r: [[1, 'Así', 'cierra el caño']] }],
      ['Un poco de líquido en una taza basta para limpiar la boca.', { sobra: 'red', con: 1, mas: 'que además hay que cerrar el caño' }],
      ['Por ejemplo, en una familia de cuatro, cerrar el caño ahorra más de un balde de agua al día.', { d: 'cuánto ahorra una familia', rol: 'ejemplo' }],
    ])),

    EJ5X(E('La carrera escolar', null, 'la carrera escolar', [
      ['La carrera escolar de cinco kilómetros saldrá de la plaza de Juliaca.', { p: 1, d: 'de dónde sale' }],
      ['Los corredores llegarán al estadio, donde termina la carrera.', { d: 'dónde está la meta' }],
      ['Cada alumno debe pasar antes por un control médico.', { d: 'qué control se pide' }],
      ['Los de primer grado correrán solo dos kilómetros.', { d: 'cuánto corren los de primero', rol: 'excepcion' }],
      ['El punto de partida es esa plaza, en pleno centro de la ciudad.', { sobra: 'red', con: 1, mas: 'de qué plaza: la de Juliaca' }],
    ]), 71, 'E'),
    EJ5X(E('El sol del altiplano', null, 'el sol del altiplano', [
      ['En el altiplano, el sol del mediodía quema más que en la costa.', { p: 1, d: 'dónde quema más' }],
      ['A más altura, el aire es más delgado y deja pasar más rayos ultravioleta.', { d: 'por qué quema más', rol: 'sinpal' }],
      ['A esa hora, en Puno uno se quema menos que en Lima.', { sobra: 'inc', con: 1, w: 'se quema menos', rr: 'quema más que en la costa' }],
      ['Por eso, conviene usar gorro y lentes de sol.', { d: 'qué conviene usar', r: [[2, 'Por eso', 'deja pasar más rayos']] }],
      ['Aunque haga frío, los rayos queman igual.', { d: 'qué pasa con el frío', rol: 'contraste' }],
    ]), 72, 'A'),
    EJ5X(E('La siembra de papa', null, 'cómo se siembra la papa', [
      ['Para sembrar papa, primero se prepara la tierra con la chaquitaclla.', { p: 1, d: 'cómo se prepara la tierra' }],
      ['Ese arado de pie remueve la tierra sin dañarla.', { d: 'qué hace ese arado', r: [[1, 'Ese arado de pie', 'la chaquitaclla']] }],
      ['Después, se ponen las semillas en surcos.', { d: 'dónde van las semillas', rol: 'tiempo' }],
      ['La papa llegó a Europa en el siglo dieciséis.', { sobra: 'imp', fuera: 'de cuándo llegó a Europa' }],
      ['Por último, se tapan con tierra y abono de corral.', { d: 'cómo se tapan', r: [[3, 'se tapan', 'las semillas']] }],
    ]), 73, 'B'),
    EJ5X(E('La laguna con más agua', null, 'el agua de la laguna', [
      ['Desde 2020, la laguna de la comunidad tiene más agua cada año.', { p: 1, d: 'qué pasa con la laguna' }],
      ['En ese tiempo, su nivel no ha dejado de bajar.', { sobra: 'inc', con: 1, w: 'no ha dejado de bajar', rr: 'tiene más agua cada año' }],
      ['Las lluvias de esos años fueron buenas.', { d: 'por qué tiene más agua' }],
      ['Además, la comunidad plantó queñuas en las laderas.', { d: 'qué más hizo la comunidad' }],
      ['Esos árboles ayudan a que el agua se quede en el suelo.', { d: 'para qué sirven esos árboles', r: [[4, 'Esos árboles', 'queñuas']] }],
    ]), 74, 'C'),
    EJ5X(E('El taller de don Mario', null, 'el taller de don Mario', [
      ['El taller de don Mario arregla bicicletas y triciclos.', { p: 1, d: 'qué arregla el taller' }],
      ['Cambia llantas, frenos y cadenas en el día.', { d: 'qué cambia' }],
      ['En ese local se reparan bicis.', { sobra: 'red', con: 1, mas: 'que también arregla triciclos' }],
      ['Los domingos no atiende.', { d: 'cuándo no atiende', rol: 'excepcion' }],
      ['Por un arreglo pequeño cobra desde cinco soles.', { d: 'cuánto cobra' }],
    ]), 75, 'D'),
  ];
  // Lector en frío (2 dic): los ejemplos 3, 8 y 14 eran los tres de incompatibilidad; se intercambian dentro de su nivel
  // para que cualquier muestra de tres mezcle los criterios (la letra del nivel 3 no cambia).
  [EJEMPLOS_5[1], EJEMPLOS_5[2]] = [EJEMPLOS_5[2], EJEMPLOS_5[1]];
  [EJEMPLOS_5[6], EJEMPLOS_5[7]] = [EJEMPLOS_5[7], EJEMPLOS_5[6]];

  // «En el mundo» de la idea 5: en la emergencia de un hospital, el orden de atención lo decide el triaje, no la forma
  // (quién llegó primero, quién se queja más). Reemplaza al del compilador GCC, que el lector en frío no entendió
  // (auditoría, 2 dic). Verificado (2 dic, búsqueda web): NTS N.° 042-MINSA/DGSP-V.01, «Norma Técnica de Salud de los
  // Servicios de Emergencia», aprobada por la RM N.° 386-2006/MINSA: los pacientes se clasifican por prioridad, de la I
  // a la IV, según su estado (El Peruano, «¿Cuándo acudir a Emergencias? Conozca cómo se prioriza la atención médica»).
  // El ejemplo no pone la muerte en primer plano: habla de «más grave» y «menos grave».
  const MUNDO_5 = {
    hecho: 'En emergencia no se atiende por orden de llegada',
    parrafos: [
      'En la emergencia de un hospital del Perú, quien llega no espera su turno por orden de llegada. Primero pasa por el triaje: una enfermera o un médico hace a cada paciente las mismas preguntas y le da una prioridad, del I al IV. Así lo manda la norma técnica de los servicios de emergencia del Ministerio de Salud.',
      'El orden no lo decide la hora de llegada, ni quién se queja más fuerte, ni cómo se ve por fuera: lo deciden las respuestas de cada paciente. Quien tiene un problema menos grave espera, aunque haya llegado primero, y pasa antes quien está más grave.',
    ],
    pregunta: {
      texto: 'Llegan a emergencia, en este orden, Ana, con un dolor de muela de hace dos días; Luis, que grita por un corte pequeño en un dedo; y Rosa, callada, con mucha dificultad para respirar. ¿A quién se atiende primero?',
      opciones: [
        { id: 'e1', texto: 'A Ana, porque llegó primero', error: 'RV38', siFuera: 'Es cierto que llegó antes que los demás, pero el triaje no mira el orden de llegada: su dolor puede esperar más que el problema de Rosa.' },
        { id: 'e2', texto: 'A Luis, porque es el que más se queja', error: 'RVE3', siFuera: 'Es cierto que Luis se hace notar, pero quejarse más fuerte no es estar más grave: un corte pequeño puede esperar.' },
        { id: 'c', texto: 'A Rosa, porque es la más grave', correcta: true },
      ],
      porque: 'El triaje hace las mismas preguntas a los tres y no mira quién llegó primero ni quién grita más: respirar con mucha dificultad es lo más grave.',
      orden: 'fijo',
    },
    fuente: 'MINSA, NTS N.° 042-MINSA/DGSP-V.01, Norma Técnica de Salud de los Servicios de Emergencia (RM N.° 386-2006/MINSA).',
  };

  const sinCriterio = {
    id: 'sin-criterio',
    titulo: 'Elegir sin que digan el criterio',
    pregunta: '¿Cómo se elige la que sobra si no te dicen por qué?',
    temas: ['Redundancia', 'Impertinencia', 'Incompatibilidad'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La hoja del simulacro', texto: 'En la pregunta 8 del simulacro hay un texto de cinco oraciones sobre la feria de ciencias. Las cinco alternativas dicen el número de una oración, y solo una de ellas sobra.',
          pieza: 'rv-soporte', dibujo: { datos: hojaF(false), estado: {} } },
        { titulo: 'Sin criterio', texto: 'En el examen, la pregunta casi nunca dice el criterio: solo pide la oración que se debe eliminar. El criterio es la razón por la que sobra: otro asunto, repetir o contradecir.' },
        { titulo: 'Las candidatas', texto: 'Una candidata es una oración que parece sobrar. Antes de marcarla, se prueba: se tapa y se relee el texto sin ella, y se mira qué se pierde.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca una alternativa para tacharla. Tacha solo las que dicen una oración que el texto necesita; la que quede es la respuesta.' },
      ],
    },
    actividad: 'Tachar en el simulacro las alternativas cuya oración el texto necesita.',
    aprendizaje: 'Sin criterio dado, cada oración pasa tres preguntas; sobra la única que falla una, y la forma no decide.',
    ejemplos: EJEMPLOS_5,
    juega: JUEGO_5,
    predice: {
      pregunta: 'En el periódico mural de la escuela, ¿qué oración se debe eliminar?',
      voz: 'No te dicen el criterio: prueba cada oración.',
      orden: 'fijo',
      opciones: PANELES.o.map(x => opcion(PANELES, x.n)),
      dibujo: fig(figTx(PANELES, 'c')),
      revelar: fig(figTx(PANELES, 'c'), { marcas: { c4: 'f' }, tachar: ['c4'], fondo: true }),
      coincide: 'Coincide: la 4 repite «paneles solares», pero habla de dónde se venden, no de los de la escuela.',
    },
    mira: {
      haz: ['Revisa la 3 y la 5', 'Revisa la 4'],
      datos: figTx(PANELES, 'c'),
      voz: 'Tres preguntas a cada oración.',
      pasos: [
        { estado: { marcas: { c2: 'i' }, fondo: true, nuevo: ['c2'] }, texto: 'La 2 es la más corta y no repite palabras del título. Aun así, habla de la escuela y dice algo que ninguna otra dice: que ahora tiene luz.',
          ecuacion: [cubre('2'), ': aporta'] },
        { estado: { marcas: { c2: 'i', c3: 'i', c5: 'i' }, fondo: true, nuevo: ['c3', 'c5'] }, texto: 'La 3 dice qué funciona con esa energía, y la 5 cómo era antes. Ninguna niega a otra: todas pueden ser ciertas a la vez.',
          ecuacion: [cubre('3'), ' y ', cubre('5'), ': aportan'] },
        { estado: { marcas: { c2: 'i', c3: 'i', c5: 'i', c4: 'f' }, tachar: ['c4'], fondo: true, nuevo: ['c4'] }, texto: 'La 4 es la más larga y repite «paneles solares», pero no habla de los de la escuela, sino de dónde se venden. Falla la primera pregunta: esa sobra.',
          ecuacion: [justo('4'), ': falla una'] },
      ],
    },
    regla: {
      texto: 'Si no te dicen el criterio, prueba cada oración con tres preguntas: ¿habla del mismo aspecto que las demás?, ¿dice algo que ninguna otra dice?, ¿puede ser cierta junto con las demás? Sobra la única que falla una. Ni el largo ni las palabras que repite deciden: hay que leerla.',
      ecuacion: [cubre('¿del mismo asunto?'), '  ', cubre('¿algo propio?'), '  ', cubre('¿sin choque?'), ' → ', justo('sobra la que falla')],
      voz: 'La más corta o la más larga no es la respuesta por eso.',
      condicion: 'la oración falla una de las tres preguntas y todas las demás pasan las tres.',
      dibujo: fig(figTx(PANELES, 'c'), { marcas: { c2: 'i', c3: 'i', c5: 'i', c4: 'f' }, tachar: ['c4'], fondo: true }),
    },
    mundo: MUNDO_5,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe(RESUELVE_5[s % RESUELVE_5.length], REGLA5, D5); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Sin criterio: tres preguntas a cada oración.',
      generar(s) { return ahoraDe(AHORA_5, 55, s, D5, false); },
    },
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // Idea 1: eliminar, aspecto e impertinencia; idea 2: redundancia y dato nuevo; idea 3: incompatibilidad y compatible
  // (lo pide «no se puede saber», de Compatibilidad); idea 4: suprimir y excepción; idea 5: criterio y candidata.
  // «Tema», «retomar», «enlace», «contradicción», «repetición», «referente», «contraste» y «alternativa» son de otras
  // unidades del curso. Los ejemplos no traen la respuesta de ninguna predicción ni copian una oración de las figuras (lo
  // prueba eliminacion-de-oraciones.test.js).
  const GLOSARIO = [
    { termino: 'eliminar', def: 'En el examen, decir qué oración de un texto sobra y quitarla sin cambiar nada más.',
      simple: 'Quitar la oración que está de más.',
      ejemplos: ['Se elimina una sola oración por texto.', 'Eliminar no es resumir: las demás oraciones quedan tal como están.', 'Después de eliminar, el texto se relee entero.'],
      formas: ['eliminar', 'elimina', 'eliminarla', 'eliminada', 'eliminación'], ver: ['impertinencia', 'redundancia', 'incompatibilidad'] },
    { termino: 'aspecto', def: 'Parte de un tema que desarrolla un texto: cómo se hace, para qué sirve, dónde está, cuándo pasa.',
      simple: 'La parte del tema de la que habla el texto.',
      ejemplos: ['«El cuy» es un tema; «qué come el cuy», uno de sus aspectos.', 'Un mismo tema tiene muchos aspectos.', 'El título suele decir el aspecto: «Cómo se riega el huerto».'],
      formas: ['aspecto', 'aspectos'], ver: ['impertinencia'] },
    { termino: 'impertinencia', def: 'Defecto de la oración que habla de otro asunto, o de otro aspecto del tema que desarrolla el texto.',
      simple: 'Hablar de algo que no viene al caso.',
      ejemplos: ['En un texto sobre cómo se siembra la papa, una oración sobre su precio.', 'Compartir una palabra con el título no hace pertinente a una oración.', 'Una oración impertinente puede ser verdadera.'],
      formas: ['impertinencia', 'impertinente', 'impertinentes'], ver: ['aspecto'] },
    { termino: 'redundancia', def: 'Defecto de la oración que dice lo que otra ya dijo, aunque con otras palabras, sin agregar nada.',
      simple: 'Decir dos veces lo mismo.',
      ejemplos: ['«Subió el precio» y «ahora cuesta más» dicen lo mismo.', 'Repetir una palabra no siempre es redundancia.', 'De dos oraciones redundantes, se quita la que dice menos.'],
      formas: ['redundancia', 'redundante', 'redundantes'], ver: ['dato nuevo'] },
    { termino: 'dato nuevo', def: 'Información del tema que ninguna otra oración del texto había dado.',
      simple: 'Algo que el texto todavía no había dicho.',
      ejemplos: ['En un aviso de un taller, la hora en que empieza.', 'Un dato nuevo puede ir en una oración muy corta.', 'Una oración con un dato nuevo no sobra.'],
      formas: ['dato nuevo', 'datos nuevos'], ver: ['redundancia'] },
    { termino: 'incompatibilidad', def: 'Defecto de la oración que niega lo que el texto afirma, sobre lo mismo y al mismo tiempo.',
      simple: 'Dos ideas que no pueden ser ciertas juntas.',
      ejemplos: ['«La tienda abre a las nueve» y «la tienda abre a las once».', 'Una incompatibilidad puede decirse sin repetir ninguna palabra.', 'Lo que el texto no menciona no es incompatible con él.'],
      formas: ['incompatibilidad', 'incompatible', 'incompatibles'], ver: ['compatible', 'contradicción'] },
    { termino: 'compatible', def: 'Dicho de dos ideas: que pueden ser ciertas a la vez, aunque se opongan en algo.',
      simple: 'Que puede ser cierto junto con otra cosa.',
      ejemplos: ['«Llovió mucho» y «sin embargo, la feria se llenó».', '«Ayer hizo frío» y «hoy hace calor».', 'Un contraste suele ser compatible.'],
      formas: ['compatible', 'compatibles'], ver: ['incompatibilidad'] },
    { termino: 'suprimir', def: 'Quitar una oración o una parte de un texto.',
      simple: 'Sacar algo de un texto.',
      ejemplos: ['Antes de suprimir una oración, se tapa y se relee.', 'Suprimir la oración equivocada deja a otra sin lo que retoma.', 'En un resumen se suprime lo que no importa.'],
      formas: ['suprimir', 'suprimirla', 'suprime', 'suprimida', 'suprimido'], ver: ['eliminar'] },
    { termino: 'excepción', def: 'Caso al que no se aplica lo que el texto dice en general.',
      simple: 'El caso que queda fuera de la regla.',
      ejemplos: ['«La tienda abre todos los días, menos el domingo.»', 'Una excepción parece contradecir, pero no lo hace.', 'Sin la excepción, el texto diría algo falso.'],
      formas: ['excepción', 'excepciones'], ver: ['suprimir'] },
    { termino: 'criterio', def: 'En la eliminación de oraciones, la razón por la que una oración sobra: impertinencia, redundancia o incompatibilidad.',
      simple: 'La razón con la que se decide.',
      ejemplos: ['Si la pregunta no dice el criterio, hay que encontrarlo.', 'Con el criterio de redundancia, se busca la oración que repite.', 'Una oración sobra por un solo criterio.'],
      formas: ['criterio', 'criterios'], ver: ['candidata'] },
    { termino: 'candidata', def: 'Oración que parece sobrar y que hay que probar antes de eliminarla.',
      simple: 'La que parece la respuesta, antes de comprobarla.',
      ejemplos: ['La oración más corta puede ser una candidata, y no sobrar.', 'Cada candidata se tapa y se relee.', 'A veces hay dos candidatas y solo una sobra.'],
      formas: ['candidata', 'candidatas'], ver: ['criterio'] },
  ];
  // La historia: antes el título decía «Matriz de teoría…» y el enlace iba al diccionario del CVC. Brown y Day (1983):
  // en el resumen, las reglas de borrar lo que no importa y lo que se repite las usan bien hasta los más jóvenes; las de
  // juntar e inventar llegan después.
  const HISTORIA = {
    texto: 'En 1983, Ann Brown y Jeanne Day estudiaron cómo resumen un texto estudiantes de distintas edades. Vieron que hasta los más jóvenes saben borrar lo que no importa y lo que se repite, y que lo difícil llega después: decidir qué necesita cada parte. Eliminar una oración en el examen pide eso: borrar con una razón, no a ojo.',
    pregunta: '¿Se puede quitar una oración solo porque parece de más?',
    fuente: { titulo: 'Brown y Day (1983), Macrorules for Summarizing Texts: The Development of Expertise (ERIC ED225136)', url: 'https://files.eric.ed.gov/fulltext/ED225136.pdf' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  // Los retos los comprueban las mismas funciones que deciden el juego (`quien`, la oración que sobra y `tachadas`).
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaImp = Object.assign({ id: 'impertinencia', titulo: 'El folleto de la totora', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Tapa la oración que habla de otra cosa aunque diga «Titicaca».', logrado: val => val.k === TOTORA.s,
        bien: 'Habla de truchas: el folleto no la extraña.' },
      { texto: 'Tapa una oración que deja a otra sin lo que retoma.', logrado: val => !!val.k && !!quien(TOTORA, val.k),
        bien: 'Sin ella, «sus tallos» ya no dice de qué planta son.' },
      { texto: 'Guarda dos casos: uno sin pérdida y otro que pierda algo.',
        logrado: (val, g) => guarda(val, g, x => x.k === TOTORA.s) && guarda(val, g, x => x.k && x.k !== TOTORA.s),
        bien: 'Compáralos: solo una oración se tapa sin que se pierda nada.' },
    ] });
  const mesaRed = Object.assign({ id: 'redundancia', titulo: 'El afiche de la cocina', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Tapa la gemela que dice más y mira qué se pierde.', logrado: val => val.k === COCINA.S.con,
        bien: 'Sin la 3, la 5 ya no dice qué es lo que gasta menos leña.' },
      { texto: 'Tapa la gemela que dice menos.', logrado: val => val.k === COCINA.s,
        bien: 'La 3 ya lo dice, y dice además por dónde sale el humo.' },
      { texto: 'Guarda las dos gemelas tapadas, una en cada caso.',
        logrado: (val, g) => guarda(val, g, x => x.k === COCINA.s) && guarda(val, g, x => x.k === COCINA.S.con),
        bien: 'Se parecen, pero no pesan igual: una dice más que la otra.' },
    ] });
  const mesaInc = Object.assign({ id: 'contradice', titulo: 'El aviso de la biblioteca', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Tapa la oración del «sin embargo» y mira qué se pierde.', logrado: val => val.k === 3,
        bien: 'Se pierde qué pasa los sábados: ese contraste no negaba nada.' },
      { texto: 'Tapa la oración que niega lo que el aviso afirma.', logrado: val => val.k === BIBLIO.s,
        bien: 'Abrió en marzo y no ha abierto no pueden ser ciertas a la vez.' },
      { texto: 'Tapa la 1 y mira qué queda sin lo que retoma.', logrado: val => val.k === 1,
        bien: '«Desde entonces» ya no dice desde cuándo.' },
    ] });
  const mesaTapar = Object.assign({ id: 'tapar-y-releer', titulo: 'El aviso de préstamos', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Tapa la oración de los diccionarios, que parece de más.', logrado: val => val.k === 3,
        bien: 'Sin ella, el «Por eso» de la 4 se queda sin su causa.' },
      { texto: 'Tapa la oración que repite lo de la semana.', logrado: val => val.k === PRESTAMO.s,
        bien: 'La 1 ya dice «una semana», y dice además quién presta.' },
      { texto: 'Guarda un caso con pérdida y otro sin pérdida.',
        logrado: (val, g) => guarda(val, g, x => x.k && x.k !== PRESTAMO.s) && guarda(val, g, x => x.k === PRESTAMO.s),
        bien: 'Varias oraciones parecían de más; solo una lo era.' },
    ] });
  const mesaSin = Object.assign({ id: 'sin-criterio', titulo: 'La hoja del simulacro', pieza: 'rv-soporte' }, sinMision(JUEGO_5), {
    invitaciones: [
      { texto: 'Tacha solo la alternativa de la oración que sobra y mira el color.',
        logrado: val => { const t = tachadas(val); return t.length === 1 && t[0] === L_F; },
        bien: 'Esa es justo la que no se tacha: es la respuesta.' },
      { texto: 'Tacha la alternativa de la oración 5, una de las más cortas.',
        logrado: val => tachadas(val).includes(ALTS_F.find(a => a.j === 5).L),
        bien: 'Es corta, pero sin ella se pierde quién elige al mejor.' },
      { texto: 'Deja sin tachar solo la alternativa correcta.', logrado: listo5,
        bien: 'Cada oración tachada aporta algo; la que queda, no.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.eliminacion-de-oraciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/eliminacion-de-oraciones.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: [mesaImp, mesaRed, mesaInc, mesaTapar, mesaSin],
    // A qué idea pertenece cada mesa (Gerson, 16 nov). «redundancia» y «contradice» conservan su id con el juego nuevo de
    // su idea (etapa 11); «tres-cintas» salió: el tope es de cinco mesas, una por idea.
    laboratorioIdeas: {
      impertinencia: ['impertinencia'],
      redundancia: ['redundancia'],
      contradice: ['incompatibilidad'],
      'tapar-y-releer': ['tapar-y-releer'],
      'sin-criterio': ['sin-criterio'],
    },
    ideas: [impertinencia, redundancia, incompatibilidad, taparYReleer, sinCriterio],
  };
});
