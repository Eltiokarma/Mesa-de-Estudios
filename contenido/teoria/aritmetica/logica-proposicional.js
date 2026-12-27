/*
 * Teoría de «Lógica proposicional» (aritmetica.logica-proposicional). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 17 del plan de calidad (docs/plan-calidad.md §7), primera unidad de la rama «Lógica y conjuntos» de aritmética.
 * Propuesta: docs/etapa17/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: una frase se revisa contra el caso, no por cómo suena. El caso es una caja de la agencia de
 * encomiendas, que tiene o no tiene etiqueta, sello y cinta.
 *   1. proposicion «Qué es una proposición» (la caja y sus notas) · 2. conectivos «Los conectivos “y” y “o”» (las dos
 *   ventanillas) · 3. condicional «El condicional» (el cartel «si tiene etiqueta, tiene sello») · 4. tautologia «Tablas de
 *   verdad» (las cuatro cajas posibles) · 5. de-morgan «Equivalencias y leyes lógicas» (la nota «no es cierto que…») ·
 *   6. cuantificadores «Todos y alguno» (el estante de cajas).
 * conectivos, condicional, tautologia, de-morgan y cuantificadores conservan su id con otra Predice; proposicion es
 * nueva; se fue el laboratorio (dos-formulas, dominio-grande). Avance: bloque LP en nucleo/avance.js (prediccionLP,
 * estudiadaLP). No depende de algebra.logica-y-conjuntos ni la toca.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Notación (la de los exámenes peruanos, una sola en toda la unidad): p, q, r, s proposiciones; V y F; ~ negación;
 * ∧ conjunción; ∨ disyunción (inclusiva); Δ disyunción exclusiva; → condicional; ↔ bicondicional; ≡ equivalencia;
 * ∀ «para todo»; ∃ «existe». Paréntesis, y corchetes por fuera cuando hay paréntesis adentro.
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-encomienda fija sus papeles y logica-proposicional.test.js
 * lo comprueba):
 *   o naranja ... la proposición p y la etiqueta
 *   i turquesa .. la proposición q y el sello
 *   f violeta ... lo que se pide y su resultado; en las figuras, solo al resolver
 *   tinta ....... r, s y la cinta; V y F cuando son datos; x y el conjunto A. Sin verde ni carmín.
 * El valor de verdad de cada fórmula lo calcula el código (regla 1): el motor de la práctica
 * (plantillas/logica-practica/motor.js) en «Así se resuelve» y «Ahora tú», y val() aquí en Mira, la regla y los ejemplos.
 * Errores: L-* de docs/investigacion/etapas-17-20/aritmetica.logica-proposicional.md (por verificar: parciales o
 * hipótesis) y LP-* (hipótesis de esta unidad). Sin laboratorio propio: cada idea aporta su juego.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: distinguir una afirmación que se puede revisar de una pregunta, una orden o una frase sin referente.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: dice si un enunciado es proposición, su valor de verdad y el de su negación.
 *   Orden de atención: 1.º la nota · 2.º la caja · 3.º la lectura (afirma o no afirma; se cumple o no).
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «si es falsa, o si nadie lo sabe, ¿sigue siendo una proposición?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/logica-practica/motor.js')) : fabrica(root.Kit, root.MotorLogicaPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const PZ = 'arit-encomienda';
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su proposición (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // p y la etiqueta
  const I = t => ({ v: 'c-i', t: String(t) });   // q y el sello
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const P = O('p'), Q = I('q');
  // Lo que arma el motor trae sus letras con claves propias (p, q, f): aquí toman su color.
  const COLOR = { p: 'c-o', q: 'c-i', f: 'c-f' };
  const col = x => (Array.isArray(x) ? x.map(col) : x && typeof x === 'object' && COLOR[x.v] ? { v: COLOR[x.v], t: x.t } : x);
  const fx = t => col(M.fx(t));               // una fórmula escrita, con p naranja y q turquesa
  const VF = M.VF;
  // Una fórmula o un enunciado corto que no se parte en dos renglones: los espacios van duros (lector en frío, 10 dic:
  // «~(p / ∨ q)» y «III. p / ∨ (q ∨ ~q)» quedaban partidos en el celular).
  const NB = x => (Array.isArray(x) ? x.map(NB) : typeof x === 'string' ? x.replace(/ /g, '\u00a0') : x);
  // val('(p → q) ∧ ~q', { p: true, q: false }) → 'F': lee la fórmula escrita y la calcula (regla 1: ningún valor de verdad
  // de Mira, la regla o los ejemplos se escribe a mano). Es otro camino que el del motor, que arma árboles.
  const OPS = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, 'Δ': (a, b) => a !== b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
  function leer(t) {
    const tk = t.match(/[pqrs]|~|[∧∨Δ→↔]|[()[\]{}]/g); let i = 0;
    const atomo = () => { const x = tk[i++]; if (x === '~') { const a = atomo(); return v => !a(v); } if ('([{'.includes(x)) { const e = expr(); i++; return e; } return v => !!v[x]; };
    const expr = () => { const a = atomo(); if (i < tk.length && OPS[tk[i]]) { const op = OPS[tk[i++]], b = atomo(); return v => op(a(v), b(v)); } return a; };
    const e = expr();
    if (i !== tk.length) throw new Error(`fórmula mal escrita: ${t}`);
    return e;
  }
  const B = s => Object.fromEntries([...s].map((c, k) => ['pqrs'[k], c === 'V']));   // B('VF') → { p: true, q: false }
  const val = (t, s) => VF(leer(t)(typeof s === 'string' ? B(s) : s));
  const colu = (t, ls = ['p', 'q']) => M.filas(ls).map(v => val(t, v));
  const cuenta = (t, s) => { const v = B(s); return `${t.replace(/[pqrs]/g, l => VF(v[l])).replace(/~V/g, 'F').replace(/~F/g, 'V')}`; };   // 'p ∧ ~q' con VF → 'V ∧ V'
  // ---- Figuras ----
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const cajasE = (cajas, o = {}) => Object.assign({ escena: 'cajas', cajas }, o);
  const cartel = (...lineas) => ({ escena: 'papel', lineas });
  const nota = (...lineas) => ({ escena: 'papel', tipo: 'nota', lineas });
  const papelDe = l => (l === 'p' ? 'p' : l === 'q' ? 'q' : undefined);
  // Tabla de verdad de unas fórmulas escritas. o.celda(i, k, valor) → la celda de la fila i y la fórmula k.
  function tablaE(ls, formulas, o = {}) {
    // La cabecera de una fórmula aparece con su primera celda (auditoría del 10 dic: Δ se veía antes de presentarse).
    const desdeCol = k => (o.celda ? Math.min(...M.filas(ls).map((v, i) => (o.celda(i, k, 'V') || {}).desde || 0)) : 0);
    return { escena: 'tabla', fila: o.fila, columnas: [...ls.map(l => ({ t: l, papel: papelDe(l) })), ...formulas.map((t, k) => Object.assign({ t }, desdeCol(k) ? { desde: desdeCol(k) } : {}))],
      filas: M.filas(ls).map((v, i) => [...ls.map(l => VF(v[l])), ...formulas.map((t, k) => (o.celda ? o.celda(i, k, val(t, v)) : val(t, v)))]) };
  }
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      z.alternativas = o.alternativas;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto: negritas(texto) })));
      const letra = 'ABCDE'[o.alternativas.indexOf(o.correcta)];
      if (o.respuesta[0] && o.respuesta[0].negrita !== letra) throw new Error(`ejemplo «${o.titulo}»: la respuesta no dice la letra ${letra}`);
    }
    return z;
  }
  // Comprobaciones al cargar: cada par [calculado, escrito] tiene que coincidir.
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (String(a) !== String(b)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  // ---- «Así se resuelve» y «Ahora tú»: los arma el motor de la práctica, por tipos (semilla % 3: nivel 1, 2 y 3) ----
  const partes = x => (Array.isArray(x) ? x : [x]);
  const dibujoDe = o => (o.cajas ? fig(cajasE(o.cajas)) : undefined);
  function resuelveDe(idea) {
    const tipos = M.TIPOS_POR_IDEA[idea];
    return { pieza: PZ, generar(s) {
      const tipo = tipos[s % tipos.length], o = M.construir(tipo, M.crear(`${idea}|resuelve|${s}`), 'resuelve');
      const c = { enunciado: col(o.enunciadoR || [...o.enunciado, ' ', ...o.pregunta]), datos: o.datos,
        pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: col(partes(p.texto)) }, p.ecuacion ? { ecuacion: col(p.ecuacion) } : {})), respuesta: col(o.respuesta) };
      const d = dibujoDe(o);
      if (d) c.dibujo = d;
      if (o.tabla) c.pasos.find(p => p.tipo === 'cuentas').dibujo = fig(tablaE(o.tabla.L, [M.txt(o.tabla.f)]));
      return c;
    } };
  }
  function ahoraDe(idea, voz) {
    const tipos = M.TIPOS_POR_IDEA[idea];
    return { pieza: PZ, voz, generar(s) {
      const tipo = tipos[s % tipos.length], o = M.construir(tipo, M.crear(`${idea}|ahora|${s}`), 'ahoraTu');
      const regla = o.pasos.find(p => p.tipo === 'regla'), cuentas = o.pasos.find(p => p.tipo === 'cuentas');
      const c = { pregunta: col([...o.enunciado, ' ', ...o.pregunta]), datos: o.datos,
        opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, k) => ({ id: `e${k + 1}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
        solucion: Object.assign({ texto: col(partes(o.solucionAT || (Kit.palabras(regla.texto) + Kit.palabras(cuentas.texto) <= 38 ? [...partes(regla.texto), ' ', ...partes(cuentas.texto)] : regla.texto))) },
          cuentas.ecuacion ? { ecuacion: col(cuentas.ecuacion) } : {}) };
      const d = dibujoDe(o);
      if (d) c.dibujo = d;
      return c;
    } };
  }
  // Datos que se repiten (una línea cada uno; docs/teoria.md, punto 13 del contrato).
  const D_PROP = 'Proposición: enunciado que afirma algo y es verdadero (V) o falso (F).';
  const D_NEG = 'Negación (~, «no»): da el valor contrario.';
  const D_Y = 'Conjunción (∧, «y»): es V solo si sus dos partes son V.';
  const D_O = 'Disyunción (∨, «o»): es F solo si sus dos partes son F.';
  const D_X = 'Disyunción exclusiva (Δ, «o… o…»): es V solo si sus dos partes tienen valores distintos.';
  const D_SI = 'Condicional (→, «si… entonces…»): es F solo si el antecedente es V y el consecuente es F.';
  const D_SII = 'Bicondicional (↔, «si y solo si»): es V solo si sus dos partes tienen el mismo valor.';
  const D_ANT = 'Antecedente: la condición; va a la izquierda de la flecha. Consecuente: lo que va a la derecha.';
  const D_YAQUE = 'El antecedente va después de «si», «ya que» o «puesto que».';
  const D_FILAS = 'Con n proposiciones distintas, la tabla de verdad tiene 2ⁿ filas.';
  const D_ORDEN = 'Orden de las filas, con p y q: V V, V F, F V, F F.';
  const D_CLASES = 'Tautología: V en todas las filas. Contradicción: F en todas. Contingencia: V en unas y F en otras.';
  const D_EQ = 'Dos fórmulas son equivalentes (≡) si tienen el mismo valor en todas las filas.';
  const D_DM = `De Morgan: ${NB('~(p ∧ q)')} ≡ ${NB('~p ∨ ~q')}   ·   ${NB('~(p ∨ q)')} ≡ ${NB('~p ∧ ~q')}`;
  const D_CONDO = 'Condicional: p → q ≡ ~p ∨ q';
  const D_TODO = '∀x ∈ A: «para todo elemento x del conjunto A».';
  const D_EXISTE = '∃x ∈ A: «existe al menos un elemento x del conjunto A».';
  const D_CONTRA = 'Contraejemplo de «para todo»: un elemento de A que no cumple la propiedad.';
  const D_NEGQ = 'Al negar, ∀ y ∃ se intercambian y se niega la propiedad.';
  // Un hecho de los números, no el paso (auditoría del 10 dic: «la negación de “x + 2 > 7” es “x + 2 ≤ 7”» descartaba solo
  // las alternativas con «<»).
  const D_TRICO = 'Dos números cumplen una sola de estas: el primero es menor, igual o mayor que el segundo.';

  // ====================================================================================================================
  // ---------- Idea 1: qué es una proposición ----------
  // Objeto de la primera pantalla: una caja de la agencia de encomiendas y la nota que la acompaña (arit-encomienda).
  // Cambia: lo que la caja tiene y la nota. · Permanece: la nota se revisa mirando la caja. · Progresa: la lectura
  // (afirma o no afirma; se cumple o no). · Se reserva: la caja tapada, que no se puede mirar (Predice). · Debe verse:
  // una nota falsa sigue afirmando algo.
  const NOTAS = {
    e: { t: 'La caja tiene etiqueta.', vale: v => v.e === 'si' },
    s: { t: 'La caja tiene sello.', vale: v => v.s === 'si' },
    p: { t: '¿Tiene sello la caja?', que: 'Es una pregunta' },
    o: { t: 'Ponle etiqueta a la caja.', que: 'Es un pedido' },
  };
  const cajaJ = v => ({ etiqueta: v.e === 'si', sello: v.s === 'si' });
  const proposicion = {
    id: 'proposicion',
    titulo: 'Qué es una proposición',
    pregunta: '¿Qué frases se pueden revisar como verdaderas o falsas?',
    temas: ['Proposiciones simples y compuestas'],
    pieza: PZ,
    aprendizaje: 'Una proposición afirma algo y es verdadera o falsa, aunque no se sepa cuál; su negación tiene el valor contrario.',
    actividad: 'Cambiar lo que tiene una caja y revisar las notas que hablan de ella.',
    // Lee: la agencia, la nota que afirma y las que no. No dice qué pasa con una nota cuando la caja no se puede ver.
    lee: {
      tarjetas: [
        { titulo: 'La agencia de encomiendas', texto: 'En una agencia de encomiendas de Juliaca, cada caja que llega se revisa antes de viajar. Una trabajadora deja notas sobre la caja para su compañero. Una de esas notas dice: «La caja tiene etiqueta».',
          pieza: PZ, dibujo: fig({ escenas: [nota('La caja tiene etiqueta.'), cajasE([{ etiqueta: true, sello: false }])] }) },
        { titulo: 'Afirmar, preguntar, pedir', texto: 'Esa nota afirma algo de la caja: se puede mirar la caja y revisar si se cumple. Otras notas no afirman nada. «¿Tiene sello la caja?» pregunta por un dato, y «Ponle etiqueta a la caja» pide que alguien haga algo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Ponle o quítale la etiqueta y el sello a la caja, y elige una nota. La lectura dice si la nota afirma algo y, cuando afirma, si lo que dice se cumple en esa caja.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Esta caja acaba de llegar a la agencia. Cámbiale la etiqueta y el sello, y elige la nota que la acompaña.',
      mision: {
        texto: 'Deja una nota que afirme algo que no se cumpla en la caja.',
        logrado: v => !!NOTAS[v.n].vale && !NOTAS[v.n].vale(v),
        bien: ['Listo: la nota afirma algo, y en esta caja no se cumple.'],
        pista: 'Elige una nota que afirme algo y deja la caja sin eso.',
      },
      voz: 'Mira primero si la nota afirma algo.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'e', etiqueta: 'Etiqueta', color: 'c-o', opciones: [{ valor: 'si', texto: 'con etiqueta' }, { valor: 'no', texto: 'sin etiqueta' }], inicio: 'si' },
        { id: 's', etiqueta: 'Sello', color: 'c-i', opciones: [{ valor: 'si', texto: 'con sello' }, { valor: 'no', texto: 'sin sello' }], inicio: 'no' },
        { id: 'n', etiqueta: 'Nota', opciones: Object.keys(NOTAS).map(k => ({ valor: k, texto: NOTAS[k].t })), inicio: 'e' },
      ],
      dibujo: v => fig({ escenas: [nota(NOTAS[v.n].t), cajasE([cajaJ(v)])] }),
      lectura: v => { const z = NOTAS[v.n]; return z.vale ? ['La nota afirma algo, y en esta caja ', z.vale(v) ? 'se cumple' : 'no se cumple'] : [`${z.que}: no afirma nada de la caja`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja dentro de una funda: no se ve si tiene etiqueta. Su nota dice: «Esta caja tiene etiqueta». ¿Qué pasa con esa nota?',
      datos: ['La nota habla de una sola caja: la que está dentro de la funda.'],
      voz: 'Ahora no puedes mirar la caja. ¿Cambia algo en la nota?',
      opciones: [
        { id: 'c', texto: 'Es verdadera o falsa, aunque no se sepa cuál', correcta: true },
        { id: 'ign', texto: 'Es falsa, porque la etiqueta no se puede ver', error: 'L-IGN', siFuera: 'Es cierto que la etiqueta no se ve. Pero no verla no la quita: la caja la tiene o no la tiene, y la nota dice una de esas dos cosas.' },
        { id: 'ni', texto: 'No es verdadera ni falsa mientras tenga la funda', error: 'L-IGN', siFuera: 'Es cierto que todavía no se puede revisar. Pero la funda tapa la caja, no la cambia: lo que la nota afirma ya se cumple o no se cumple.' },
        { id: 'fal', texto: 'Solo afirma algo si al abrirla resulta ser cierta', error: 'L-FAL', siFuera: 'Abrir la funda sí dirá cuál de las dos es. Pero si resulta falsa, la nota igual afirmó algo: una afirmación falsa sigue siendo una afirmación.' },
      ],
      dibujo: fig({ escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ funda: true, nombre: 'la caja, dentro de su funda' }])] }),
      revelar: fig({ escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ etiqueta: true, nombre: 'si la tiene', marca: { t: 'la nota es V', papel: 'seguro' } }, { etiqueta: false, nombre: 'si no la tiene', marca: { t: 'la nota es F', papel: 'seguro' } }])] }),
      coincide: 'Coincide: la caja tiene etiqueta o no la tiene. La nota es verdadera o es falsa.',
      noCoincide: 'Revisemos: ¿la funda cambia lo que la caja tiene?',
    },
    mira: {
      haz: ['Ponle una letra a la nota', 'Mira la caja sin etiqueta', 'Escribe la nota contraria'],
      pieza: PZ,
      datos: { escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ funda: true, nombre: 'con su funda' },
        { etiqueta: true, nombre: 'si la tiene', desde: 1, marca: { t: 'p = V', papel: 'seguro', desde: 1 } }, { etiqueta: false, nombre: 'si no la tiene', desde: 2, marca: { t: 'p = F', papel: 'seguro', desde: 2 } }])] },
      voz: 'Destapar cambia lo que sabes, no lo que la caja tiene.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La funda tapa la caja, pero la caja de adentro es una sola: tiene etiqueta o no la tiene. No hay una tercera posibilidad.' },
        { estado: { corte: 1 }, texto: 'A la nota se le pone una letra: p. Si la caja tiene etiqueta, lo que p afirma se cumple: p es verdadera, y se escribe V.', ecuacion: [P, ': «Esta caja tiene etiqueta»', SEP, P, ' = V'] },
        { estado: { corte: 2 }, texto: 'Si no la tiene, lo que p afirma no se cumple: p es falsa, y se escribe F. Verdadera o falsa, p afirma algo: es una proposición.', ecuacion: [P, ' = F'] },
        { estado: { corte: 2 }, texto: 'La nota contraria, «Esta caja no tiene etiqueta», se escribe ~p y se lee «no p». En cada caja vale lo contrario que p.', ecuacion: ['si ', P, ' = V, ~', P, ' = F', SEP, 'si ', P, ' = F, ~', P, ' = V'] },
      ],
    },
    regla: {
      texto: 'Una proposición es un enunciado que afirma algo y es verdadero (V) o falso (F), aunque no se sepa cuál de los dos. Se nombra con una letra, como p. Su negación, ~p («no p»), tiene el valor de verdad contrario.',
      ecuacion: ['si ', P, ' = V, ~', P, ' = F', SEP, 'si ', P, ' = F, ~', P, ' = V'],
      condicion: 'el enunciado afirma algo y se sabe de qué habla. Una pregunta, una orden o un deseo no afirman nada, y «x + 2 = 5» no dice qué número es x.',
      voz: 'Primero: ¿afirma algo que se pueda revisar?',
      dibujo: fig({ escenas: [nota('p: La caja tiene etiqueta.'), cajasE([{ etiqueta: true, marca: 'p = V, ~p = F' }, { etiqueta: false, marca: 'p = F, ~p = V' }])] }),
    },
    // En el mundo (docs/teoria.md, 4k): los números perfectos impares. Auditoría del 10 dic: Collatz se cambió porque ya es
    // el «En el mundo» de razonamiento-matematico.diagramas-de-flujo (lección 19: sin repetir hechos de otras unidades).
    // Fuente: P. Ochem y M. Rao, «Odd perfect numbers are greater than 10^1500», Mathematics of Computation 81 (2012),
    // 1869–1877: un perfecto impar, si existe, pasa de 10¹⁵⁰⁰ (más de 1500 cifras). 6 = 1 + 2 + 3; 28 = 1 + 2 + 4 + 7 + 14.
    mundo: {
      hecho: 'Una afirmación que nadie ha podido decidir',
      parrafos: [
        'Un número es perfecto si es igual a la suma de sus divisores menores que él. El 6 lo es, porque sus divisores 1, 2 y 3 suman 6, y también el 28. Todos los números perfectos que se conocen hasta hoy son pares.',
        'La frase «existe un número perfecto impar» espera respuesta desde hace siglos. Se sabe que, si existe uno, tiene más de 1500 cifras. Nadie lo ha encontrado, y nadie ha demostrado que no exista.',
      ],
      pregunta: {
        texto: 'Mañana alguien podría hallar un perfecto impar, o demostrar que no hay ninguno. ¿Qué es hoy la frase «existe un número perfecto impar»?',
        opciones: [
          { id: 'c', texto: 'Una proposición: tiene valor de verdad, aún desconocido', correcta: true },
          { id: 'no', texto: 'Todavía no es una proposición: le falta la prueba', error: 'L-IGN', siFuera: 'Es cierto que falta la prueba. Pero la frase afirma algo de los números, y eso se cumple o no se cumple, lo sepamos o no.' },
          { id: 'f', texto: 'Una proposición falsa: nadie ha hallado ninguno', error: 'L-MUE', siFuera: 'Es cierto que nadie ha hallado uno. Pero solo se descartaron los de 1500 cifras o menos, y la frase habla de todos los números: podría existir uno más grande.' },
        ],
        porque: 'Afirma algo de los números, y eso se cumple o no se cumple: es una proposición. Que falte la prueba es algo que no sabemos; no le quita su valor de verdad.',
      },
      fuente: 'P. Ochem y M. Rao, «Odd perfect numbers are greater than 10¹⁵⁰⁰», Mathematics of Computation 81 (2012).',
    },
    ejemplos: null,
    resuelve: resuelveDe('proposicion'),
    // Ahora tú, por tipos (semilla % 3): 0 reconocer una proposición · 1 valores con negaciones · 2 contar proposiciones
    // en una lista (nivel de examen). Cada distractor dice lo que da su error.
    ahoraTu: ahoraDe('proposicion', 'Antes de decidir: ¿afirma algo?'),
  };

  // ---------- Ejemplos resueltos de «Qué es una proposición» ----------
  // Valores comprobados al cargar y aparte en scratchpad aritmetica/ejemplos.py (hechos: el Misti es un volcán; el
  // Titicaca está entre el Perú y Bolivia; 17 es primo; 9 = 3 × 3; 8 no es múltiplo de 3; Tacna queda al sur de Lima).
  // 1 → «El Misti es un volcán» · 2 → sí, falsa · 3 → F · 4 → no afirma nada · 5 → «no abre los sábados» · 6 → enunciado
  // abierto · 7 → «5 + 4 = 9» · 8 → V · 9 → sí · 10 → F, F, V · 11 → 2 (C) · 12 → F, V, V (A) · 13 → E · 14 → B · 15 → D.
  comprobar('ejemplos de la idea 1', [[5 + 4, 9], [17 % 2 && 17 % 3 && 17 % 5 ? 'primo' : 'no', 'primo'], [9 % 3, 0], [8 % 3 === 0, false], [100 % 25, 0], [40 < 25, false], [30 % 6, 0], [7 > 10, false]]);
  const EJEMPLOS_PROP = [
    ejemplo({ nivel: 1, titulo: '¿Afirma o pregunta?',
      enunciado: '¿Cuál de estos dos enunciados es una proposición: «El Misti es un volcán» o «¿Has subido al Misti?»?',
      datos: [D_PROP],
      solucion: [{ texto: 'El primero afirma algo que se puede revisar, y es verdadero. El segundo es una pregunta: pide un dato y no afirma nada.' }],
      respuesta: [F('«El Misti es un volcán»')] }),
    ejemplo({ nivel: 1, titulo: 'Una proposición falsa',
      enunciado: 'Alguien escribe: «Un día tiene 30 horas». ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'Afirma algo que se puede revisar: un día tiene 24 horas, así que lo que dice no se cumple. Es falsa, y una afirmación falsa también es una proposición.' }],
      respuesta: ['Sí: es una proposición ', F('falsa')] }),
    ejemplo({ nivel: 1, titulo: 'El valor de una negación',
      enunciado: ['Sea ', P, ': «El lago Titicaca está entre el Perú y Bolivia». ¿Cuál es el valor de verdad de ~', P, '?'],
      datos: [D_NEG],
      solucion: [{ texto: ['El lago está entre los dos países: ', P, ' es verdadera. La negación tiene el valor contrario.'], ecuacion: [P, ' = V', SEP, '~', P, ' = ', F('F')] }],
      respuesta: ['~', P, ' = ', F('F')] }),
    ejemplo({ nivel: 1, titulo: 'Una orden',
      enunciado: 'En la puerta del aula dice: «Apaga la luz al salir». ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'El letrero pide que alguien haga algo. No afirma un hecho que se pueda revisar: no tiene sentido decir que es verdadero ni que es falso.' }],
      respuesta: ['No: es una orden, ', F('no afirma nada')] }),
    ejemplo({ nivel: 1, titulo: 'Negar con palabras',
      enunciado: ['Sea ', P, ': «La biblioteca abre los sábados». Escribe con palabras ~', P, '.'],
      datos: [D_NEG],
      solucion: [{ texto: ['~', P, ' se lee «no ', P, '»: dice lo contrario, de la misma biblioteca y de los mismos días.'] }],
      respuesta: [F('«La biblioteca no abre los sábados»')] }),
    ejemplo({ nivel: 2, titulo: 'No se sabe de quién',
      enunciado: 'En un papel suelto dice: «Ella ganó el concurso de canto». ¿Es una proposición?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      solucion: [{ texto: 'Parece una afirmación, pero no dice quién es «ella»: sin ese dato no se puede revisar. Es un enunciado abierto.' },
        { texto: 'Si se dice de quién habla, por ejemplo «Julia ganó el concurso de canto», ya afirma algo que es verdadero o falso.' }],
      respuesta: ['No: es un ', F('enunciado abierto')] }),
    ejemplo({ nivel: 2, titulo: 'Con una letra sin valor',
      enunciado: '¿Cuál de estos dos enunciados es una proposición: «x + 4 = 9» o «5 + 4 = 9»?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      solucion: [{ texto: '«x + 4 = 9» no dice qué número es x: con x = 5 se cumple y con x = 2 no. Es un enunciado abierto.' },
        { texto: 'En «5 + 4 = 9» no falta ningún dato: afirma algo, y además es verdadero.', ecuacion: ['5 + 4 = 9'] }],
      respuesta: [F('«5 + 4 = 9»')] }),
    ejemplo({ nivel: 2, titulo: 'Dos negaciones seguidas',
      enunciado: ['Sea ', P, ': «17 es un número primo». ¿Cuál es el valor de verdad de ~(~', P, ')?'],
      datos: [D_NEG, 'Número primo: mayor que 1, y solo se divide exacto entre 1 y entre él mismo.'],
      solucion: [{ texto: ['17 solo se divide exacto entre 1 y entre 17: ', P, ' es verdadera.'], ecuacion: [P, ' = V'] },
        { texto: 'Cada ~ da el valor contrario: dos seguidos devuelven el valor del comienzo.', ecuacion: ['~', P, ' = F', SEP, '~(~', P, ') = ', F('V')] }],
      respuesta: ['~(~', P, ') = ', F('V')] }),
    ejemplo({ nivel: 2, titulo: 'Nadie lo ha contado',
      enunciado: 'Un pescador dice: «En esta jaula hay más de mil truchas». Nadie las ha contado. ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'Afirma algo de una jaula concreta: las truchas que hay son más de mil o no lo son. Que nadie las haya contado no cambia cuántas hay.' },
        { texto: 'Tiene valor de verdad, aunque por ahora no se conozca.' }],
      respuesta: ['Sí: ', F('es una proposición')] }),
    ejemplo({ nivel: 2, titulo: 'Tres valores',
      enunciado: ['Sean ', P, ': «8 es múltiplo de 3», ', Q, ': «un hexágono tiene 6 lados» y r: «40 es menor que 25». Halla los valores de ', P, ', ~', Q, ' y ~r, en ese orden.'],
      datos: [D_NEG],
      solucion: [{ texto: ['8 no es múltiplo de 3, un hexágono sí tiene 6 lados y 40 no es menor que 25.'], ecuacion: [P, ' = F', SEP, Q, ' = V', SEP, 'r = F'] },
        { texto: 'Se cambia el valor solo donde hay ~.', ecuacion: [P, ' = F', SEP, '~', Q, ' = F', SEP, '~r = V'] }],
      respuesta: [F('F, F, V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: '¿Cuántas son proposiciones?',
      enunciado: 'I. Tacna está al sur de Lima. II. ¡Qué rico chocolate! III. 2 más 2 es igual a 5. IV. x − 3 = 7. V. ¿Jugamos mañana? ¿Cuántos de estos enunciados son proposiciones?',
      datos: [D_PROP],
      alternativas: ['1', '3', '2', '4', '5'], correcta: '2',
      solucion: [{ texto: 'I afirma algo y es verdadero. III afirma algo y es falso: también es una proposición.' },
        { texto: 'II es una exclamación, IV no dice qué número es x y V es una pregunta: ninguno de los tres es V ni F.', ecuacion: ['5 − 3 = ', F('2')] }],
      explica: '**A** cuenta solo I y deja fuera III, que es falso pero afirma algo: 1; **B** suma IV, que no dice qué número es x: 3; **D** suma además la exclamación: 4, y **E** cuenta los cinco.',
      respuesta: [{ negrita: 'C' }, ', ', F('2')] }),
    ejemplo({ nivel: 3, titulo: 'Valores con negaciones',
      enunciado: ['Sean ', P, ': «un cuadrado tiene 4 lados», ', Q, ': «9 es un número primo» y r: «100 es múltiplo de 25». Halla los valores de ~', P, ', ~', Q, ' y r, en ese orden.'],
      datos: [D_NEG, 'Número primo: mayor que 1, y solo se divide exacto entre 1 y entre él mismo.'],
      alternativas: ['F, V, V', 'V, F, V', 'F, F, V', 'V, V, F', 'F, V, F'], correcta: 'F, V, V',
      solucion: [{ texto: ['Un cuadrado tiene 4 lados; 9 no es primo, porque se divide entre 3; 100 es 4 veces 25.'], ecuacion: [P, ' = V', SEP, Q, ' = F', SEP, 'r = V'] },
        { texto: 'Se cambia el valor donde hay ~, y r conserva el suyo.', ecuacion: ['~', P, ' = F', SEP, '~', Q, ' = V', SEP, 'r = V'] }],
      explica: '**B** no aplica las negaciones: V, F, V; **C** toma 9 como primo: F, F, V; **D** cambia el valor de r, que no lleva ~, y no el de p: V, V, F, y **E** niega las tres: F, V, F.',
      respuesta: [{ negrita: 'A' }, ', ', F('F, V, V')] }),
    ejemplo({ nivel: 3, titulo: 'La que no es proposición',
      enunciado: '¿Cuál de estos enunciados no es una proposición?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      alternativas: ['El Huascarán es un nevado.', '7 es mayor que 10.', 'Un año tiene doce meses.', '30 es múltiplo de 6.', 'Ese río es muy largo.'], correcta: 'Ese río es muy largo.',
      solucion: [{ texto: '«Ese río es muy largo» no dice de qué río habla ni desde cuánto es «muy largo»: sin esos datos no se puede revisar.' }],
      explica: '**A**, **C** y **D** afirman algo que se puede revisar, y resultan verdaderas; **B** es falsa, porque 7 es menor que 10, pero afirma algo: también es una proposición.',
      respuesta: [{ negrita: 'E' }, ', ', F('«Ese río es muy largo»')] }),
    ejemplo({ nivel: 3, titulo: 'La negación exacta',
      enunciado: ['Sea ', P, ': «El pasaje cuesta más de 5 soles». ¿Cuál de estas frases es ~', P, '?'],
      datos: [D_NEG, 'La negación de una frase es verdadera justo cuando la frase es falsa.'],
      alternativas: ['El pasaje cuesta menos de 5 soles', 'El pasaje no cuesta más de 5 soles', 'El pasaje cuesta 5 soles', 'El pasaje es gratis', 'El pasaje cuesta más de 6 soles'], correcta: 'El pasaje no cuesta más de 5 soles',
      solucion: [{ texto: ['~', P, ' tiene que ser verdadera en todos los casos en que ', P, ' es falsa: cuando el pasaje cuesta 5 soles o menos. Eso dice «no cuesta más de 5 soles».'] }],
      explica: '**A** deja fuera el pasaje de 5 soles justos: ahí p es falsa y **A** también; **C** y **D** solo cubren un precio de los muchos en que p es falsa, y **E** es falsa cuando p lo es.',
      respuesta: [{ negrita: 'B' }, ', ', F('«El pasaje no cuesta más de 5 soles»')] }),
    ejemplo({ nivel: 3, titulo: 'Un valor que nadie conoce',
      enunciado: 'En un costal de quinua hay un papel: «El número de granos de este costal es par». Nadie los ha contado. ¿Qué se puede decir del papel?',
      datos: [D_PROP],
      alternativas: ['No es una proposición: nadie sabe si se cumple', 'Es una proposición falsa: no se puede comprobar', 'Es una proposición verdadera: nadie la ha negado', 'Es una proposición: su valor existe, sin conocerse', 'No es una proposición: le falta un dato'], correcta: 'Es una proposición: su valor existe, sin conocerse',
      solucion: [{ texto: 'El costal tiene una cantidad de granos, y esa cantidad es par o es impar. El papel afirma una de las dos cosas: es verdadero o es falso, aunque nadie haya contado.' }],
      explica: '**A** confunde no saber con no tener valor; **B** y **C** le ponen un valor sin haber contado; **E** lo trata como un enunciado abierto, pero aquí sí se sabe de qué costal se habla.',
      respuesta: [{ negrita: 'D' }, ', ', F('es una proposición')] }),
  ];
  // Un ejemplo que escribe columnas de cuatro valores sin una tabla dibujada dice en sus Datos el orden de las filas
  // (lector en frío, 10 dic: «el orden VV, VF, FV, FF se da por sabido»).
  const conOrden = ejs => ejs.forEach(e => {
    const plano = JSON.stringify(e.solucion);
    if (/[VF], [VF], [VF], [VF]/.test(plano) && !(e.figura && /"tabla"/.test(JSON.stringify(e.figura))) && !e.datos.includes(D_ORDEN)) e.datos.push(D_ORDEN);
  });
  proposicion.ejemplos = EJEMPLOS_PROP;

  // ====================================================================================================================
  // ---------- Idea 2: los conectivos «y» y «o» ----------
  // Objeto de la primera pantalla: las dos ventanillas de la agencia, cada una con su cartel. Cambia: la caja que se
  // presenta y la ventanilla. · Permanece: el cartel se revisa mirando la caja. · Progresa: la lectura (lo que tiene la
  // caja → pasa o no pasa). · Se reserva: la caja que tiene las dos cosas frente al «o» (Predice). · Debe verse: la misma
  // caja pasa por una ventanilla y no por la otra.
  const VENT = { y: { cartel: ['Ventanilla 1: pasa la caja que', 'tiene etiqueta y sello'], f: 'p ∧ q', corto: 'el «y»' }, o: { cartel: ['Ventanilla 2: pasa la caja que', 'tiene etiqueta o sello'], f: 'p ∨ q', corto: 'el «o»' } };
  const CAJAS_J = { e: { nombre: 'A', etiqueta: true, sello: false, que: ['Con ', O('etiqueta'), ' y sin ', I('sello')] }, s: { nombre: 'B', etiqueta: false, sello: true, que: ['Sin ', O('etiqueta'), ' y con ', I('sello')] },
    n: { nombre: 'C', etiqueta: false, sello: false, que: ['Sin ', O('etiqueta'), ' y sin ', I('sello')] } };
  const pasa = (c, w) => val(VENT[w].f, { p: c.etiqueta, q: c.sello }) === 'V';
  const conectivos = {
    id: 'conectivos',
    titulo: 'Los conectivos «y» y «o»',
    pregunta: '¿Cuándo se cumple una frase con «y», y cuándo una con «o»?',
    temas: ['Proposiciones simples y compuestas', 'Conectivos lógicos'],
    pieza: PZ,
    aprendizaje: 'p ∧ q pide las dos verdaderas; p ∨ q solo es falsa con las dos falsas: el «o» admite las dos a la vez.',
    actividad: 'Presentar cajas en dos ventanillas: una pide «etiqueta y sello» y la otra, «etiqueta o sello».',
    // Lee: los dos carteles, las dos proposiciones y qué mirar. No dice qué hace el «o» con la caja que tiene las dos cosas.
    lee: {
      tarjetas: [
        { titulo: 'Dos ventanillas', texto: 'En la agencia hay dos ventanillas, y cada una tiene su cartel. El primero dice «Pasa la caja que tiene etiqueta y sello». El segundo dice «Pasa la caja que tiene etiqueta o sello».',
          pieza: PZ, dibujo: fig({ escenas: [cartel(...VENT.y.cartel), cartel(...VENT.o.cartel)] }) },
        { titulo: 'Dos proposiciones en una frase', texto: 'Cada cartel junta dos proposiciones sobre la misma caja. La palabra que las une, «y» u «o», se llama conectivo: de ella depende cuándo se cumple el cartel entero.',
          ecuacion: [P, ': «la caja tiene etiqueta»', SEP, Q, ': «la caja tiene sello»'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una caja y la ventanilla donde la presentas. Mira si pasa o no pasa, y compara: la misma caja puede pasar por una ventanilla y quedarse en la otra.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Tres cajas esperan en la agencia. Elige una y preséntala en una de las dos ventanillas.',
      mision: {
        texto: 'Encuentra la caja que no pasa por la ventanilla del «o».',
        logrado: v => v.w === 'o' && !pasa(CAJAS_J[v.c], 'o'),
        bien: ['Esa es: la caja C no tiene etiqueta ni sello, y el «o» pide alguna.'],
        pista: 'Presenta cada caja en la ventanilla 2 y mira cuál se queda.',
      },
      voz: 'Prueba la misma caja en las dos ventanillas.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'c', etiqueta: 'Caja', opciones: [{ valor: 'e', texto: 'A: solo etiqueta' }, { valor: 's', texto: 'B: solo sello' }, { valor: 'n', texto: 'C: ninguna de las dos' }], inicio: 'e' },
        { id: 'w', etiqueta: 'Ventanilla', opciones: [{ valor: 'y', texto: '1: etiqueta y sello' }, { valor: 'o', texto: '2: etiqueta o sello' }], inicio: 'y' },
      ],
      dibujo: v => fig({ escenas: [cartel(...VENT[v.w].cartel), cajasE(Object.keys(CAJAS_J).map(k => Object.assign({ nombre: CAJAS_J[k].nombre, etiqueta: CAJAS_J[k].etiqueta, sello: CAJAS_J[k].sello }, k === v.c ? { marca: pasa(CAJAS_J[k], v.w) ? 'pasa' : 'no pasa' } : {})))] }),
      lectura: v => [...CAJAS_J[v.c].que, `: con ${VENT[v.w].corto} `, pasa(CAJAS_J[v.c], v.w) ? 'pasa' : 'no pasa'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja que tiene etiqueta y también tiene sello. ¿Pasa por la ventanilla 2, la del cartel «etiqueta o sello»?',
      datos: ['Cartel de la ventanilla 2: «Pasa la caja que tiene etiqueta o sello».'],
      voz: 'Esta caja no estaba entre las tres del juego.',
      opciones: [
        { id: 'c', texto: 'Sí pasa: al cartel le basta una, y trae dos', correcta: true },
        { id: 'excl', texto: 'No pasa: el «o» pide una sola de las dos', error: 'L-OR', siFuera: 'Al hablar, «o» muchas veces quiere decir «solo una». Pero el cartel no dice «solo»: pide etiqueta o sello, y esta caja trae lo que pide.' },
        { id: 'prag', texto: 'No pasa: para las dos, el cartel diría «y»', error: 'L-PRAG', siFuera: 'Para exigir las dos cosas sí se diría «y». Pero este cartel pide menos: con una ya se cumple, y tener además la otra no lo rompe.' },
        { id: 'falta', texto: 'No se sabe: falta ver si tiene cinta', error: 'L-SAL', siFuera: 'Revisar todo es buena costumbre. Pero el cartel solo habla de la etiqueta y del sello: la cinta no cambia si se cumple.' },
      ],
      dibujo: fig({ escenas: [cartel(...VENT.o.cartel), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: true }])] }),
      revelar: fig({ escenas: [cartel(...VENT.o.cartel), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: true, marca: { t: 'pasa', papel: 'seguro' } }])] }),
      coincide: 'Coincide: el «o» de la lógica se cumple con una y también con las dos.',
      noCoincide: 'Revisemos: ¿el cartel dice «solo una»?',
    },
    mira: {
      haz: ['Pon a prueba el cartel 1', 'Pon a prueba el cartel 2', 'Quédate con solo una'],
      pieza: PZ,
      datos: { escenas: [tablaE(['p', 'q'], ['p ∧ q', 'p ∨ q', 'p Δ q'], { celda: (i, k, x) => ({ t: x, desde: k + 1, papel: i === 0 && k > 0 ? 'seguro' : undefined, marco: i === 0 && k > 0 }) })] },
      voz: 'El «o» de la lógica incluye el caso de las dos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada fila de la tabla es una clase de caja: lo que valen p («tiene etiqueta») y q («tiene sello»). Con dos proposiciones hay cuatro casos.' },
        { estado: { corte: 1 }, texto: 'El cartel 1 se escribe p ∧ q y se lee «p y q». Solo pasa la caja que tiene las dos cosas: es V en un solo caso.', ecuacion: [...fx('p ∧ q'), ' = V solo en el caso V, V'] },
        { estado: { corte: 2 }, texto: 'El cartel 2 se escribe p ∨ q y se lee «p o q». La caja nueva pasa: tiene lo que el cartel pide. Solo se queda la que no tiene ninguna.', ecuacion: [...fx('p ∨ q'), ' = F solo en el caso F, F'] },
        { estado: { corte: 3 }, texto: 'Para decir «solo una de las dos» hay otro conectivo: p Δ q, que se lee «o p o q». Es V cuando p y q tienen valores distintos.', ecuacion: ['V ∨ V = ', F(val('p ∨ q', 'VV')), SEP, 'V Δ V = ', F(val('p Δ q', 'VV'))] },
      ],
    },
    regla: {
      texto: 'La conjunción p ∧ q («p y q») es V solo cuando p y q son V. La disyunción p ∨ q («p o q») es F solo cuando las dos son F: con una basta, y con las dos también. La disyunción exclusiva p Δ q («o p o q») es V solo cuando tienen valores distintos.',
      ecuacion: [`V ∧ F = ${val('p ∧ q', 'VF')}`, SEP, `V ∨ V = ${val('p ∨ q', 'VV')}`, SEP, `F ∨ F = ${val('p ∨ q', 'FF')}`, SEP, `V Δ V = ${val('p Δ q', 'VV')}`],
      condicion: 'p y q son proposiciones y se toman en el mismo caso: la misma caja, en el mismo momento. El «o» sin más es el que admite las dos; el exclusivo se avisa con «o… o…».',
      voz: 'Con «o», pregunta: ¿hay al menos una?',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p ∧ q', 'p ∨ q', 'p Δ q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): los interruptores en serie y en paralelo. C. E. Shannon, «A Symbolic Analysis of
    // Relay and Switching Circuits», Transactions of the AIEE 57 (1938), mostró que los circuitos de interruptores se
    // calculan con el álgebra de la lógica: dos contactos en serie dejan pasar solo si los dos están cerrados y, en
    // paralelo, si alguno lo está. Sin la caja de la Predice.
    mundo: {
      hecho: 'Dos interruptores hacen un «y» o un «o»',
      parrafos: [
        'En 1938, el ingeniero Claude Shannon mostró que un circuito de interruptores se puede calcular con estas mismas reglas. Con dos interruptores puestos uno tras otro, en serie, el foco prende solo si los dos están cerrados: es una conjunción.',
        'Con los dos interruptores puestos lado a lado, en paralelo, la corriente tiene dos caminos para llegar al foco. Los circuitos de una calculadora o de un celular combinan millones de conexiones de estas dos clases.',
      ],
      pregunta: {
        texto: 'En el circuito en paralelo, ¿en qué caso el foco queda apagado?',
        opciones: [
          { id: 'c', texto: 'Solo cuando los dos interruptores están abiertos', correcta: true },
          { id: 'uno', texto: 'Cuando uno de los dos interruptores está abierto', error: 'L-YO', siFuera: 'Así pasa en serie, donde la corriente tiene que cruzar los dos. En paralelo queda el otro camino: con un interruptor cerrado, el foco prende.' },
          { id: 'dos', texto: 'Cuando los dos interruptores están cerrados', error: 'L-OR', siFuera: 'Es cierto que con uno cerrado ya prende. Pero con los dos cerrados hay dos caminos y el foco prende igual: esta disyunción admite las dos.' },
        ],
        porque: 'El paralelo es una disyunción: la corriente pasa por un camino o por el otro. Una disyunción solo es falsa cuando sus dos partes son falsas: los dos interruptores abiertos.',
      },
      fuente: 'C. E. Shannon (1938), «A Symbolic Analysis of Relay and Switching Circuits», Transactions of the AIEE, vol. 57.',
    },
    ejemplos: null,
    resuelve: resuelveDe('conectivos'),
    // Ahora tú, por tipos (semilla % 3): 0 tres fórmulas con ∧, ∨ y Δ en un caso · 1 de una fórmula que se sabe V o F a
    // los valores de p y q · 2 de la frase («pero», «ni… ni…», «o… o…») a la fórmula (nivel de examen).
    ahoraTu: ahoraDe('conectivos', 'Cada conectivo tiene su propia regla.'),
  };

  // ---------- Ejemplos resueltos de «Los conectivos “y” y “o”» ----------
  // Cada valor lo calcula val() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → F · 2 → V · 3 → V · 4 → F · 5 → no pasa · 6 → F · 7 → p ∧ ~q · 8 → ~p ∧ ~q · 9 → F · 10 → p = F, q = V ·
  // 11 → F, V, F (B) · 12 → (p ∨ q) ∧ ~r (D) · 13 → cajas 1, 3 y 4 (A) · 14 → V, F, V (E) · 15 → p Δ q, y vale F (C).
  comprobar('ejemplos de la idea 2', [[val('p ∧ q', 'VF'), 'F'], [val('p ∨ q', 'FV'), 'V'], [val('p ∨ q', 'VV'), 'V'], [val('p Δ q', 'VV'), 'F'], [val('~p ∨ q', 'VF'), 'F'],
    [[val('p ∧ q', 'VF'), val('p ∨ ~q', 'VF'), val('~p Δ q', 'VF')].join(', '), 'F, V, F'], [['VV', 'FV', 'VF', 'FF'].map(s => val('p ∨ ~q', s)).join(''), 'VFVV'],
    [M.filas(['p', 'q', 'r']).filter(v => val('(p ∧ ~q) ∧ r', v) === 'V').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'VFV'],
    [M.filas(['p', 'q']).filter(v => val('p ∨ ~q', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}`).join(), 'FV'], [val('p ∨ q', 'VF'), 'V'], [val('p ∨ q', 'FF'), 'F']]);
  const EJEMPLOS_CON = [
    ejemplo({ nivel: 1, titulo: 'Una conjunción',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('p ∧ q'), '?'],
      datos: [D_Y],
      solucion: [{ texto: 'La conjunción pide que las dos partes sean V, y una es F.', ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF'))] }],
      respuesta: [...fx('p ∧ q'), ' = ', F(val('p ∧ q', 'VF'))] }),
    ejemplo({ nivel: 1, titulo: 'Una disyunción',
      enunciado: ['Si ', P, ' es F y ', Q, ' es V, ¿cuánto vale ', ...fx('p ∨ q'), '?'],
      datos: [D_O],
      solucion: [{ texto: 'A la disyunción le basta una parte V, y aquí q lo es.', ecuacion: [`${cuenta('p ∨ q', 'FV')} = `, F(val('p ∨ q', 'FV'))] }],
      respuesta: [...fx('p ∨ q'), ' = ', F(val('p ∨ q', 'FV'))] }),
    ejemplo({ nivel: 1, titulo: 'Las dos verdaderas',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p ∨ q'), '?'],
      datos: [D_O],
      solucion: [{ texto: 'La disyunción solo es F cuando sus dos partes son F. Con las dos V también se cumple.', ecuacion: [`${cuenta('p ∨ q', 'VV')} = `, F(val('p ∨ q', 'VV'))] }],
      respuesta: [...fx('p ∨ q'), ' = ', F(val('p ∨ q', 'VV'))] }),
    ejemplo({ nivel: 1, titulo: 'Solo una de las dos',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p Δ q'), '?'],
      datos: [D_X],
      solucion: [{ texto: 'La disyunción exclusiva pide valores distintos, y aquí los dos son iguales.', ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      respuesta: [...fx('p Δ q'), ' = ', F(val('p Δ q', 'VV'))] }),
    ejemplo({ nivel: 1, titulo: 'Leer un cartel',
      enunciado: 'El cartel dice: «Pasa la caja que tiene etiqueta y sello». Esta caja tiene etiqueta y no tiene sello. ¿Pasa?',
      datos: [D_Y], figura: fig({ escenas: [cartel('Pasa la caja que tiene', 'etiqueta y sello'), cajasE([{ etiqueta: true, sello: false }])] }),
      solucion: [{ texto: ['El cartel es una conjunción: ', P, ' («tiene etiqueta») es V y ', Q, ' («tiene sello») es F.'], ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF'))] }],
      respuesta: [F('No pasa')] }),
    ejemplo({ nivel: 2, titulo: 'Con una negación',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('~p ∨ q'), '?'],
      datos: [D_O, D_NEG],
      solucion: [{ texto: ['Primero la negación: ', P, ' es V, así que ~', P, ' es F.'], ecuacion: ['~', P, ' = F'] },
        { texto: 'Después la disyunción, con sus dos partes F:', ecuacion: [`${cuenta('~p ∨ q', 'VF')} = `, F(val('~p ∨ q', 'VF'))] }],
      respuesta: [...fx('~p ∨ q'), ' = ', F(val('~p ∨ q', 'VF'))] }),
    ejemplo({ nivel: 2, titulo: 'De la frase a la fórmula',
      enunciado: ['Sean ', P, ': «Julia lleva lonchera» y ', Q, ': «Julia lleva termo». Escribe con símbolos: «Julia lleva lonchera, pero no lleva termo».'],
      datos: [D_Y, D_NEG],
      solucion: [{ texto: '«Pero» afirma las dos partes, igual que «y»: es una conjunción.' },
        { texto: ['La primera parte es ', P, '. La segunda dice «no lleva termo»: es ~', Q, '.'], ecuacion: [...fx('p ∧ ~q')] }],
      respuesta: [F('p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'Ni lo uno ni lo otro',
      enunciado: ['Sean ', P, ': «el museo abre hoy» y ', Q, ': «el museo cobra entrada». Escribe con símbolos: «El museo ni abre hoy ni cobra entrada».'],
      datos: [D_Y, D_NEG],
      solucion: [{ texto: '«Ni… ni…» niega las dos partes y afirma las dos negaciones juntas: no abre hoy y no cobra entrada.', ecuacion: [...fx('~p ∧ ~q')] }],
      respuesta: [F('~p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'De una fórmula a otra',
      enunciado: ['Se sabe que ', ...fx('p ∧ q'), ' es V. ¿Cuánto vale ', ...fx('p Δ q'), '?'],
      datos: [D_Y, D_X],
      solucion: [{ texto: 'Una conjunción V obliga a que sus dos partes sean V.', ecuacion: [P, ' = V', SEP, Q, ' = V'] },
        { texto: 'Con valores iguales, la disyunción exclusiva no se cumple.', ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      respuesta: [...fx('p Δ q'), ' = ', F(val('p Δ q', 'VV'))] }),
    ejemplo({ nivel: 2, titulo: 'Una disyunción falsa',
      enunciado: ['Se sabe que ', ...fx('p ∨ ~q'), ' es F. ¿Cuánto valen ', P, ' y ', Q, '?'],
      datos: [D_O, D_NEG],
      solucion: [{ texto: 'Una disyunción solo es F cuando sus dos partes son F.', ecuacion: [P, ' = F', SEP, '~', Q, ' = F'] },
        { texto: ['Si ~', Q, ' es F, ', Q, ' tiene el valor contrario.'], ecuacion: [P, ' = ', F('F'), SEP, Q, ' = ', F('V')] }],
      respuesta: [P, ' = ', F('F'), ' y ', Q, ' = ', F('V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Tres fórmulas, un caso',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, halla los valores de ', ...fx('p ∧ q'), ', ', ...fx('p ∨ ~q'), ' y ', ...fx('~p Δ q'), ', en ese orden.'],
      datos: [D_Y, D_O, D_X, D_NEG],
      alternativas: ['V, V, F', 'F, V, F', 'F, V, V', 'F, F, F', 'V, V, V'], correcta: 'F, V, F',
      solucion: [{ texto: ['Primero las negaciones: ~', P, ' es F y ~', Q, ' es V.'] },
        { texto: 'Después, cada conectivo con su regla.', ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF')), SEP, `${cuenta('p ∨ ~q', 'VF')} = `, F(val('p ∨ ~q', 'VF')), SEP, `${cuenta('~p Δ q', 'VF')} = `, F(val('~p Δ q', 'VF'))] }],
      explica: '**A** da V a la conjunción con una sola parte V: V, V, F; **C** no niega p en la tercera: F, V, V; **D** toma el «o» como «solo una»: F, F, F; **E** junta los errores de **A** y de **C**: V, V, V.',
      respuesta: [{ negrita: 'B' }, ', ', F('F, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Un cartel con tres condiciones',
      enunciado: ['Un cartel dice: «Pasa la caja que tiene etiqueta o sello, pero no tiene cinta». Con ', P, ': «tiene etiqueta», ', Q, ': «tiene sello» y r: «tiene cinta», ¿cuál es su fórmula?'],
      datos: [D_Y, D_O, D_NEG],
      alternativas: ['p ∨ (q ∧ ~r)', '(p ∧ q) ∧ ~r', '(p Δ q) ∧ ~r', '(p ∨ q) ∧ ~r', '~(p ∨ q) ∧ r'], correcta: '(p ∨ q) ∧ ~r',
      solucion: [{ texto: 'La coma parte la frase en dos: «tiene etiqueta o sello» y «no tiene cinta». «Pero» las une como una conjunción.' },
        { texto: 'La primera parte es una disyunción y va entre paréntesis; la segunda es una negación.', ecuacion: [...fx('(p ∨ q) ∧ ~r')] }],
      explica: '**A** junta «no tiene cinta» solo con el sello: una caja con etiqueta y cinta pasaría; **B** exige etiqueta y sello a la vez; **C** rechaza la caja que tiene las dos, y el cartel no dice «solo una»; **E** niega la primera parte y pide cinta.',
      respuesta: [{ negrita: 'D' }, ', ', F('(p ∨ q) ∧ ~r')] }),
    ejemplo({ nivel: 3, titulo: 'Qué cajas pasan',
      enunciado: 'El cartel dice: «Pasa la caja que tiene etiqueta o no tiene sello». ¿Cuáles de las cuatro cajas pasan?',
      datos: [D_O, D_NEG],
      figura: fig({ escenas: [cartel('Pasa la caja que tiene', 'etiqueta o no tiene sello'), cajasE([{ nombre: '1', etiqueta: true, sello: true }, { nombre: '2', etiqueta: false, sello: true }, { nombre: '3', etiqueta: true, sello: false }, { nombre: '4', etiqueta: false, sello: false }])] }),
      alternativas: ['1, 3 y 4', '1 y 3', 'Solo la 3', '2 y 4', '3 y 4'], correcta: '1, 3 y 4',
      solucion: [{ texto: ['El cartel es ', ...fx('p ∨ ~q'), ', con ', P, ': «tiene etiqueta» y ', Q, ': «tiene sello». Solo es F si las dos partes son F: sin etiqueta y con sello.'] },
        { texto: 'Esa es la caja 2. Las otras tres cumplen alguna de las dos partes.', ecuacion: [`1: ${cuenta('p ∨ ~q', 'VV')} = ${val('p ∨ ~q', 'VV')}`, SEP, `2: ${cuenta('p ∨ ~q', 'FV')} = ${val('p ∨ ~q', 'FV')}`, SEP, `3: ${cuenta('p ∨ ~q', 'VF')} = ${val('p ∨ ~q', 'VF')}`, SEP, `4: ${cuenta('p ∨ ~q', 'FF')} = ${val('p ∨ ~q', 'FF')}`] }],
      explica: '**B** olvida la caja 4, que pasa por no tener sello; **C** lee «etiqueta y sin sello», una conjunción; **D** lleva el «no» a la etiqueta: solo pasan las cajas sin etiqueta; **E** solo mira el sello y deja fuera la caja 1, que tiene etiqueta.',
      respuesta: [{ negrita: 'A' }, ', ', F('cajas 1, 3 y 4')] }),
    ejemplo({ nivel: 3, titulo: 'Tres valores de una conjunción',
      enunciado: ['Se sabe que ', ...fx('(p ∧ ~q) ∧ r'), ' es V. Halla los valores de ', P, ', ', Q, ' y r, en ese orden.'],
      datos: [D_Y, D_NEG],
      alternativas: ['V, V, V', 'F, V, F', 'V, F, F', 'F, F, V', 'V, F, V'], correcta: 'V, F, V',
      solucion: [{ texto: 'Una conjunción V obliga a que cada una de sus partes sea V: el paréntesis y r.', ecuacion: [...fx('p ∧ ~q'), ' = V', SEP, 'r = V'] },
        { texto: ['El paréntesis es otra conjunción V: ', P, ' es V y ~', Q, ' es V, así que ', Q, ' es F.'], ecuacion: [P, ' = ', F('V'), SEP, Q, ' = ', F('F'), SEP, 'r = ', F('V')] }],
      explica: '**A** no aplica el ~ a q: V, V, V; **B** da a cada letra el valor contrario: F, V, F; **C** deja r en F, como si bastara el paréntesis: V, F, F; **D** deja p en F, como si en el paréntesis bastara una parte: F, F, V.',
      respuesta: [{ negrita: 'E' }, ', ', F('V, F, V')] }),
    ejemplo({ nivel: 3, titulo: 'Simbolizar y evaluar',
      enunciado: ['En la piscina: «O muestras tu carné o pagas la entrada, pero no las dos cosas». Renzo mostró carné y también pagó. Con ', P, ': «muestra carné» y ', Q, ': «paga entrada», ¿cuál es la fórmula y cuánto vale?'],
      datos: [D_O, D_X],
      alternativas: ['p ∨ q, y vale V', 'p ∧ q, y vale V', 'p Δ q, y vale F', 'p Δ q, y vale V', 'p ∨ q, y vale F'], correcta: 'p Δ q, y vale F',
      solucion: [{ texto: '«O… o…, pero no las dos cosas» es la disyunción exclusiva.', ecuacion: [...fx('p Δ q')] },
        { texto: ['Renzo hizo las dos cosas: ', P, ' es V y ', Q, ' es V. Con valores iguales, la exclusiva es F.'], ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      explica: '**A** usa el «o» que admite las dos; **B** lee la regla como «carné y entrada»; **D** escribe bien la fórmula, pero le da V con las dos partes V; **E** usa ∨ y además le da F con las dos partes V.',
      respuesta: [{ negrita: 'C' }, ', ', F('p Δ q, y vale F')] }),
  ];
  conectivos.ejemplos = EJEMPLOS_CON;

  // ====================================================================================================================
  // ---------- Idea 3: el condicional ----------
  // Objeto de la primera pantalla: el cartel «Si la caja tiene etiqueta, entonces tiene sello» y las cajas del turno.
  // Cambia: el sello de cada caja. · Permanece: las tres tienen etiqueta. · Progresa: la lectura (qué cajas incumplen).
  // · Se reserva: la caja sin etiqueta (Predice). · Debe verse: el cartel solo se incumple con etiqueta y sin sello.
  const CARTEL_SI = ['Si la caja tiene etiqueta,', 'entonces tiene sello'];
  const turno = v => ['a', 'b', 'c'].map(k => ({ nombre: k.toUpperCase(), etiqueta: true, sello: v[k] === 'si' }));
  const cumpleSi = c => val('p → q', { p: c.etiqueta, q: c.sello }) === 'V';
  const selloCtl = (id, inicio) => ({ id, etiqueta: `Caja ${id.toUpperCase()}`, color: 'c-i', opciones: [{ valor: 'si', texto: 'con sello' }, { valor: 'no', texto: 'sin sello' }], inicio });
  const condicional = {
    id: 'condicional',
    titulo: 'El condicional',
    pregunta: '¿Cuándo no se cumple una frase del tipo «si…, entonces…»?',
    temas: ['Conectivos lógicos'],
    pieza: PZ,
    aprendizaje: 'p → q solo es falsa con p verdadera y q falsa; no dice lo mismo que q → p; p ↔ q pide el mismo valor.',
    actividad: 'Revisar qué cajas del turno incumplen el cartel «si tiene etiqueta, entonces tiene sello».',
    // Lee: el cartel, sus dos partes y la flecha. No dice qué pasa con una caja que no tiene etiqueta (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Un cartel con condición', texto: 'En la mesa de control de la agencia hay un cartel nuevo: «Si la caja tiene etiqueta, entonces tiene sello». La encargada revisa las cajas del turno, una por una, para ver si alguna incumple el cartel.',
          pieza: PZ, dibujo: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ etiqueta: true, sello: true }])] }) },
        { titulo: 'Dos partes y una flecha', texto: 'El cartel une dos proposiciones: p, «la caja tiene etiqueta», y q, «la caja tiene sello». Se escribe con una flecha, p → q, y se lee «si p, entonces q».',
          ecuacion: [...fx('p → q')] },
        { titulo: 'Qué mirar al jugar', texto: 'Las tres cajas de este turno llegaron con etiqueta. Ponle o quítale el sello a cada una y mira la lectura, que dice qué cajas incumplen el cartel.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Las tres cajas de este turno tienen etiqueta. Ponles o quítales el sello y mira cuáles incumplen el cartel.',
      mision: {
        texto: 'Haz que la caja B sea la única que incumple el cartel.',
        logrado: v => v.a === 'si' && v.b === 'no' && v.c === 'si',
        bien: ['Listo: B tiene etiqueta y le falta el sello. Las otras dos cumplen.'],
        pista: 'Deja sin sello solo a la caja B.',
      },
      voz: 'Todas tienen etiqueta: mira qué cambia con el sello.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [selloCtl('a', 'no'), selloCtl('b', 'no'), selloCtl('c', 'si')],
      dibujo: v => fig({ escenas: [cartel(...CARTEL_SI), cajasE(turno(v).map(c => Object.assign({}, c, { marca: cumpleSi(c) ? 'cumple' : 'incumple' })))] }),
      lectura: v => { const mal = turno(v).filter(c => !cumpleSi(c)).map(c => c.nombre); return mal.length === 0 ? ['Ninguna caja incumple el cartel'] : [mal.length === 1 ? `Incumple ${mal[0]}: tiene ` : `Incumplen ${mal.slice(0, -1).join(', ')} y ${mal[mal.length - 1]}: tienen `, O('etiqueta'), ' y no ', I('sello')]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja sin etiqueta, pero con sello. ¿Incumple el cartel «Si la caja tiene etiqueta, entonces tiene sello»?',
      datos: ['Cartel: «Si la caja tiene etiqueta, entonces tiene sello».', 'La caja nueva: sin etiqueta y con sello.'],
      voz: 'En el juego, todas las cajas tenían etiqueta. Esta no.',
      opciones: [
        { id: 'c', texto: 'No lo incumple: para esta caja, el cartel es verdadero', correcta: true },
        { id: 'conv', texto: 'Sí lo incumple: una caja con sello debe tener etiqueta', error: 'L-CONV', siFuera: 'Eso pediría otro cartel: «si tiene sello, entonces tiene etiqueta». El de la mesa va en un solo sentido, de la etiqueta al sello.' },
        { id: 'ant', texto: 'No se puede decir: sin etiqueta, el cartel no vale', error: 'L-ANT', siFuera: 'Es cierto que esta caja no cumple la condición del cartel. Pero el cartel sigue siendo una proposición: tiene valor de verdad en todos los casos, también en este.' },
        { id: 'caus', texto: 'Sí lo incumple: sin etiqueta no pudo ganarse el sello', error: 'L-CAUS', siFuera: 'El cartel no dice de dónde sale el sello ni que la etiqueta lo produzca. Solo descarta un caso: tener etiqueta y no tener sello.' },
      ],
      dibujo: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ nombre: 'la caja nueva', etiqueta: false, sello: true }])] }),
      revelar: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ nombre: 'la caja nueva', etiqueta: false, sello: true, marca: { t: 'no lo incumple', papel: 'seguro' } }])] }),
      coincide: 'Coincide: el cartel solo se incumple con etiqueta y sin sello.',
      noCoincide: 'Revisemos: ¿cuál es la única caja que el cartel descarta?',
    },
    mira: {
      haz: ['Mira las cajas sin etiqueta', 'Cambia el orden', 'Busca el antecedente', 'Pide los dos sentidos'],
      pieza: PZ,
      datos: { escenas: [
        cajasE([{ nombre: 'A', etiqueta: true, sello: true, marca: { t: 'cumple', desde: 1 } }, { nombre: 'B', etiqueta: true, sello: false, marca: { t: 'incumple', desde: 1 } },
          { nombre: 'C', etiqueta: false, sello: true, marca: { t: 'cumple', papel: 'seguro', desde: 2 } }, { nombre: 'D', etiqueta: false, sello: false, marca: { t: 'cumple', papel: 'seguro', desde: 2 } }]),
        tablaE(['p', 'q'], ['p → q', 'q → p', 'p ↔ q'], { celda: (i, k, x) => ({ t: x, desde: k === 0 ? (i < 2 ? 1 : 2) : k + 2 }) })] },
      voz: 'Un condicional solo falla de una manera.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Aquí p es «tiene etiqueta» y q, «tiene sello». La caja A, con las dos cosas, cumple el cartel. La caja B, con etiqueta y sin sello, lo incumple: ahí p → q es F.', ecuacion: [`V → V = ${val('p → q', 'VV')}`, SEP, `V → F = ${val('p → q', 'VF')}`] },
        { estado: { corte: 2 }, texto: 'Sin etiqueta, la condición no se da: una caja así no puede incumplir el cartel, tenga sello o no. En esos dos casos p → q es V.', ecuacion: ['F → V = ', F(val('p → q', 'FV')), SEP, 'F → F = ', F(val('p → q', 'FF'))] },
        { estado: { corte: 3 }, texto: 'p es el antecedente y q, el consecuente. Si cambian de lugar sale otro cartel, q → p, la recíproca, que falla en otra fila: en la de la caja C.', ecuacion: [`F → V = ${val('p → q', 'FV')}`, SEP, `V → F = ${val('q → p', 'FV')}`] },
        { estado: { corte: 3 }, texto: 'El antecedente es lo que va después de «si» o de «ya que», aunque la frase lo diga al final: «tiene sello, si tiene etiqueta» es el mismo cartel.', ecuacion: [...fx('p → q')] },
        { estado: { corte: 4 }, texto: '«p si y solo si q» se escribe p ↔ q: es el bicondicional, y pide los dos sentidos a la vez. Es V cuando p y q tienen el mismo valor.', ecuacion: [`V ↔ V = ${val('p ↔ q', 'VV')}`, SEP, `F ↔ F = ${val('p ↔ q', 'FF')}`] },
      ],
    },
    regla: {
      texto: 'El condicional p → q («si p, entonces q») solo es F con el antecedente p V y el consecuente q F. Su recíproca, q → p, es otra. «q, si p» y «q, ya que p» son p → q. El bicondicional p ↔ q («p si y solo si q») es V si p y q valen igual.',
      ecuacion: [`V → F = ${val('p → q', 'VF')}`, SEP, `F → V = ${val('p → q', 'FV')}`, SEP, `F → F = ${val('p → q', 'FF')}`, SEP, `F ↔ F = ${val('p ↔ q', 'FF')}`],
      condicion: 'p y q son proposiciones. El condicional no dice que p cause q ni que pase antes: solo descarta el caso de p verdadera con q falsa.',
      voz: 'Busca el caso que el condicional descarta.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p → q', 'q → p', 'p ↔ q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la tarea de las cuatro cartas de Wason. Búsqueda web (10 dic): P. C. Wason la
    // presentó en 1966 («Reasoning», en New Horizons in Psychology) con vocales y números pares, y la estudió en
    // «Reasoning about a rule», Quarterly Journal of Experimental Psychology 20 (1968); los resúmenes de esos estudios y
    // de sus repeticiones dan menos del 10 % de respuestas correctas. Se dice con cautela («cerca de», «por ejemplo»).
    mundo: {
      hecho: 'Cuatro cartas que casi todos voltean mal',
      parrafos: [
        'En 1966, el psicólogo Peter Wason puso sobre una mesa cuatro cartas, cada una con una letra en una cara y un número en la otra. Se veían, por ejemplo, una E, una K, un 4 y un 7, y la regla era: «Si una carta tiene vocal, entonces tiene número par».',
        'Wason pidió voltear solo las cartas necesarias para saber si la regla se cumplía en esas cuatro. En sus estudios y en los que repitieron la prueba, solo cerca de una de cada diez personas eligió bien.',
      ],
      pregunta: {
        texto: '¿Qué cartas hay que voltear para saber si la regla se cumple?',
        opciones: [
          { id: 'c', texto: 'La E y el 7', correcta: true },
          { id: 'conv', texto: 'La E y el 4', error: 'L-CONV', siFuera: 'Voltear la E está bien. Pero el 4 no puede romper la regla: con una vocal detrás la cumple, y con una consonante detrás la regla no dice nada.' },
          { id: 'solo', texto: 'Solo la E', error: 'LP-COND-MITAD', siFuera: 'Voltear la E está bien: con un impar detrás, la regla falla. Pero falta el 7: si detrás tiene una vocal, también es una vocal con un número impar.' },
          { id: 'todas', texto: 'Las cuatro cartas', error: 'L-ANT', siFuera: 'Así se sabría, pero se pide voltear solo las necesarias. La K y el 4 no pueden esconder una vocal con un número impar.' },
        ],
        porque: 'La regla solo falla con el antecedente V y el consecuente F: una vocal con un número impar. Ese caso solo puede esconderse detrás de la E o detrás del 7.',
      },
      fuente: 'P. C. Wason (1966), «Reasoning», en New Horizons in Psychology; y (1968), Quarterly Journal of Experimental Psychology, 20.',
    },
    ejemplos: null,
    resuelve: resuelveDe('condicional'),
    // Ahora tú, por tipos (semilla % 3): 0 tres fórmulas con → y ↔ en un caso · 1 de la frase («q, si p», «ya que», «si y
    // solo si») a la fórmula · 2 un condicional que se sabe falso: los tres valores (San Marcos 2020-I y 2023-I).
    ahoraTu: ahoraDe('condicional', '¿Qué queda a cada lado de la flecha?'),
  };

  // ---------- Ejemplos resueltos de «El condicional» ----------
  // Cada valor lo calcula val() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → F · 2 → V · 3 → no se cumplió · 4 → antecedente «el agua hierve» · 5 → V · 6 → V y F · 7 → p → q · 8 → q → p ·
  // 9 → F · 10 → sí se cumple · 11 → V, V, F (E) · 12 → V, V, F (C) · 13 → p → q (B) · 14 → (p ∧ q) → r (D) · 15 → F, V, V (A).
  comprobar('ejemplos de la idea 3', [[val('p → q', 'VF'), 'F'], [val('p → q', 'FF'), 'V'], [val('p ↔ q', 'FF'), 'V'], [val('p → q', 'FV') + val('q → p', 'FV'), 'VF'], [val('p → ~q', 'VV'), 'F'],
    [M.filas(['p', 'q', 'r']).filter(v => val('(p ∧ q) → r', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'VVF'],
    [[val('~p → q', 'VV'), val('q → p', 'VV'), val('p ↔ ~q', 'VV')].join(', '), 'V, V, F'],
    [M.filas(['p', 'q', 'r']).filter(v => val('~p → (q ∨ r)', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'FFF'],
    [[val('p ∨ q', 'FF'), val('q → r', { q: false, r: false }), 'V'].join(', '), 'F, V, V'], [20 % 10 === 5, false], [20 % 5, 0]]);
  const EJEMPLOS_COND = [
    ejemplo({ nivel: 1, titulo: 'El caso que falla',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('p → q'), '?'],
      datos: [D_SI],
      solucion: [{ texto: 'Antecedente V y consecuente F: es justo el caso que el condicional descarta.', ecuacion: [`${cuenta('p → q', 'VF')} = `, F(val('p → q', 'VF'))] }],
      respuesta: [...fx('p → q'), ' = ', F(val('p → q', 'VF'))] }),
    ejemplo({ nivel: 1, titulo: 'Antecedente falso',
      enunciado: ['Si ', P, ' es F y ', Q, ' es F, ¿cuánto vale ', ...fx('p → q'), '?'],
      datos: [D_SI],
      solucion: [{ texto: 'El condicional solo es F con antecedente V y consecuente F. Aquí el antecedente es F: no es ese caso.', ecuacion: [`${cuenta('p → q', 'FF')} = `, F(val('p → q', 'FF'))] }],
      respuesta: [...fx('p → q'), ' = ', F(val('p → q', 'FF'))] }),
    ejemplo({ nivel: 1, titulo: 'Lo que dijo el profesor',
      enunciado: 'El profesor dijo: «Si todo el salón entrega la tarea, entonces hay salida al patio». Todos entregaron y no hubo salida. ¿Se cumplió lo que dijo?',
      datos: [D_SI],
      solucion: [{ texto: 'El antecedente, «todo el salón entrega la tarea», es V. El consecuente, «hay salida al patio», es F.', ecuacion: [`V → F = `, F(val('p → q', 'VF'))] }],
      respuesta: [F('No se cumplió')] }),
    ejemplo({ nivel: 1, titulo: 'Las dos partes',
      enunciado: 'En «Si el agua hierve, entonces sale vapor», ¿cuál es el antecedente y cuál es el consecuente?',
      datos: [D_ANT],
      solucion: [{ texto: 'El antecedente es la condición, lo que va después de «si». El consecuente es lo que va después de «entonces».' }],
      respuesta: ['Antecedente: ', F('«el agua hierve»'), '; consecuente: ', F('«sale vapor»')] }),
    ejemplo({ nivel: 1, titulo: 'Un bicondicional',
      enunciado: ['Si ', P, ' es F y ', Q, ' es F, ¿cuánto vale ', ...fx('p ↔ q'), '?'],
      datos: [D_SII],
      solucion: [{ texto: 'Las dos partes tienen el mismo valor, aunque ese valor sea F.', ecuacion: [`${cuenta('p ↔ q', 'FF')} = `, F(val('p ↔ q', 'FF'))] }],
      respuesta: [...fx('p ↔ q'), ' = ', F(val('p ↔ q', 'FF'))] }),
    ejemplo({ nivel: 2, titulo: 'Un condicional y su recíproca',
      enunciado: ['Si ', P, ' es F y ', Q, ' es V, halla los valores de ', ...fx('p → q'), ' y de su recíproca, ', ...fx('q → p'), '.'],
      datos: [D_SI],
      solucion: [{ texto: ['En ', ...fx('p → q'), ' el antecedente es F: el condicional es V.'], ecuacion: [`${cuenta('p → q', 'FV')} = `, F(val('p → q', 'FV'))] },
        { texto: ['En ', ...fx('q → p'), ' el antecedente es ', Q, ', que es V, y el consecuente es F.'], ecuacion: [`${cuenta('q → p', 'FV')} = `, F(val('q → p', 'FV'))] }],
      respuesta: [...fx('p → q'), ' = ', F('V'), ' y ', ...fx('q → p'), ' = ', F('F')] }),
    ejemplo({ nivel: 2, titulo: 'La condición al final',
      enunciado: ['Sean ', P, ': «Tomás estudia» y ', Q, ': «Tomás aprueba». Escribe con símbolos: «Tomás aprueba, si estudia».'],
      datos: [D_ANT, D_YAQUE],
      solucion: [{ texto: ['La condición es lo que va después de «si»: «estudia», que es ', P, '. Aunque esté al final de la frase, es el antecedente.'], ecuacion: [...fx('p → q')] }],
      respuesta: [F('p → q')] }),
    ejemplo({ nivel: 2, titulo: 'Con «ya que»',
      enunciado: ['Sean ', P, ': «el piso está mojado» y ', Q, ': «llovió». Escribe con símbolos: «El piso está mojado, ya que llovió».'],
      datos: [D_ANT, D_YAQUE],
      solucion: [{ texto: ['Lo que va después de «ya que» es el antecedente: «llovió», que es ', Q, '. La flecha sale de ', Q, ' y llega a ', P, '.'], ecuacion: [...fx('q → p')] }],
      respuesta: [F('q → p')] }),
    ejemplo({ nivel: 2, titulo: 'Con el consecuente negado',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p → ~q'), '?'],
      datos: [D_SI, D_NEG],
      solucion: [{ texto: ['Primero la negación: ', Q, ' es V, así que ~', Q, ' es F.'] },
        { texto: 'Queda antecedente V y consecuente F.', ecuacion: [`${cuenta('p → ~q', 'VV')} = `, F(val('p → ~q', 'VV'))] }],
      respuesta: [...fx('p → ~q'), ' = ', F(val('p → ~q', 'VV'))] }),
    ejemplo({ nivel: 2, titulo: 'Un número terminado en cero',
      enunciado: 'Regla: «Si un número termina en 5, entonces es múltiplo de 5». Para el número 20, ¿el condicional es V o F?',
      datos: [D_SI],
      solucion: [{ texto: '20 no termina en 5: el antecedente es F. El consecuente, «20 es múltiplo de 5», es V.' },
        { texto: 'Con el antecedente F, el condicional es V: el 20 no contradice la regla.', ecuacion: ['F → V = ', F(val('p → q', 'FV'))] }],
      respuesta: [F('V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, B, D, A.
    ejemplo({ nivel: 3, titulo: 'Un condicional falso',
      enunciado: ['Se sabe que ', ...fx('(p ∧ q) → r'), ' es F. Halla los valores de ', P, ', ', Q, ' y r, en ese orden.'],
      datos: [D_SI, D_Y],
      alternativas: ['F, F, V', 'V, V, V', 'V, F, F', 'F, F, F', 'V, V, F'], correcta: 'V, V, F',
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F.', ecuacion: [...fx('p ∧ q'), ' = V', SEP, 'r = F'] },
        { texto: 'El antecedente es una conjunción V: sus dos partes son V.', ecuacion: [P, ' = ', F('V'), SEP, Q, ' = ', F('V'), SEP, 'r = ', F('F')] }],
      explica: '**A** da a cada letra el valor contrario: con esos valores el condicional es V; **B** deja r en V, y V → V es V; **C** deja q en F: el antecedente sería F y el condicional, V; **D** hace F las tres: el antecedente también sería F.',
      respuesta: [{ negrita: 'E' }, ', ', F('V, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Tres fórmulas con flecha',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, halla los valores de ', ...fx('~p → q'), ', ', ...fx('q → p'), ' y ', ...fx('p ↔ ~q'), ', en ese orden.'],
      datos: [D_SI, D_SII, D_NEG],
      alternativas: ['V, V, V', 'F, V, F', 'V, V, F', 'F, F, V', 'F, V, V'], correcta: 'V, V, F',
      solucion: [{ texto: ['Primero las negaciones: ~', P, ' es F y ~', Q, ' es F.'] },
        { texto: 'Después, cada flecha con su regla.', ecuacion: [`${cuenta('~p → q', 'VV')} = `, F(val('~p → q', 'VV')), SEP, `${cuenta('q → p', 'VV')} = `, F(val('q → p', 'VV')), SEP, `${cuenta('p ↔ ~q', 'VV')} = `, F(val('p ↔ ~q', 'VV'))] }],
      explica: '**A** no aplica las negaciones: V, V, V; **B** da F al condicional de antecedente F: F, V, F; **D** escribe el valor contrario en las tres: F, F, V; **E** junta los errores de **B** y de **A**: F, V, V.',
      respuesta: [{ negrita: 'C' }, ', ', F('V, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Con «solo si»',
      enunciado: ['Sean ', P, ': «Valeria viaja» y ', Q, ': «Valeria tiene pasaje». ¿Qué fórmula dice lo mismo que «Valeria viaja solo si tiene pasaje»?'],
      datos: [D_SI, '«p solo si q»: no puede darse p sin que se dé q.'],
      alternativas: ['q → p', 'p → q', 'p ↔ q', 'p ∧ q', '~p → q'], correcta: 'p → q',
      solucion: [{ texto: ['La frase descarta un solo caso: que Valeria viaje sin tener pasaje. Es decir, ', P, ' verdadera con ', Q, ' falsa.'] },
        { texto: 'El condicional que es F justo en ese caso tiene a p de antecedente.', ecuacion: [...fx('p → q')] }],
      explica: '**A** dice «si tiene pasaje, entonces viaja», y puede tener pasaje y quedarse; **C** exige además ese otro sentido; **D** afirma que viaja y que tiene pasaje; **E** dice «si no viaja, entonces tiene pasaje».',
      respuesta: [{ negrita: 'B' }, ', ', F('p → q')] }),
    ejemplo({ nivel: 3, titulo: 'Un «ya que» con tres partes',
      enunciado: ['Sean ', P, ': «hay feria», ', Q, ': «se cierran las calles» y r: «los buses cambian de ruta». ¿Cuál es la fórmula de «Los buses cambian de ruta, ya que hay feria y se cierran las calles»?'],
      datos: [D_ANT, D_YAQUE, D_Y],
      alternativas: ['r → (p ∧ q)', '(p ∨ q) → r', 'r ↔ (p ∧ q)', '(p ∧ q) → r', '(r ∧ p) → q'], correcta: '(p ∧ q) → r',
      solucion: [{ texto: 'Lo que va después de «ya que» es el antecedente: «hay feria y se cierran las calles», una conjunción.', ecuacion: [...fx('p ∧ q')] },
        { texto: 'El consecuente es lo que se dijo primero: r.', ecuacion: [...fx('(p ∧ q) → r')] }],
      explica: '**A** pone la flecha en el orden en que se lee la frase; **B** cambia el «y» por «o»; **C** exige los dos sentidos, y la frase solo da uno; **E** corta la frase en la «y» y deja q de consecuente.',
      respuesta: [{ negrita: 'D' }, ', ', F('(p ∧ q) → r')] }),
    ejemplo({ nivel: 3, titulo: 'De un condicional falso a otras',
      enunciado: ['Se sabe que ', ...fx('~p → (q ∨ r)'), ' es F. Halla los valores de ', ...fx('p ∨ q'), ', ', ...fx('q → r'), ' y ~r, en ese orden.'],
      datos: [D_SI, D_O, D_NEG],
      alternativas: ['F, V, V', 'V, V, F', 'F, F, V', 'V, F, V', 'V, V, V'], correcta: 'F, V, V',
      solucion: [{ texto: ['El condicional es F: el antecedente ~', P, ' es V y el consecuente es F. Una disyunción F tiene sus dos partes F.'], ecuacion: [P, ' = F', SEP, Q, ' = F', SEP, 'r = F'] },
        { texto: 'Con esos valores se halla cada fórmula.', ecuacion: ['F ∨ F = ', F(val('p ∨ q', 'FF')), SEP, 'F → F = ', F(val('p → q', 'FF')), SEP, '~F = ', F('V')] }],
      explica: '**B** da a cada letra el valor contrario: V, V, F; **C** da F al condicional de antecedente F: F, F, V; **D** toma q como V: V, F, V; **E** no aplica el ~ del antecedente y toma p como V: V, V, V.',
      respuesta: [{ negrita: 'A' }, ', ', F('F, V, V')] }),
  ];
  condicional.ejemplos = EJEMPLOS_COND;

  // ====================================================================================================================
  // ---------- Idea 4: tablas de verdad ----------
  // Objeto de la primera pantalla: las cuatro cajas posibles (con las dos cosas, solo etiqueta, solo sello, ninguna) y un
  // cartel que se prueba con todas. Cambia: el cartel. · Permanece: las cuatro cajas. · Progresa: la lectura (cuántas de
  // las cuatro pasan). · Se reserva: cuántas cajas hacen falta con tres cosas (Predice). · Debe verse: hay carteles que
  // dejan pasar a todas, a ninguna o a algunas.
  const POSIBLES = [{ nombre: 'A', etiqueta: true, sello: true }, { nombre: 'B', etiqueta: true, sello: false }, { nombre: 'C', etiqueta: false, sello: true }, { nombre: 'D', etiqueta: false, sello: false }];
  const CARTELES = {
    a: { t: ['Pasa la caja que tiene', 'etiqueta y sello'], f: 'p ∧ q', corto: 'etiqueta y sello' },
    b: { t: ['Pasa la caja que tiene', 'etiqueta o sello'], f: 'p ∨ q', corto: 'etiqueta o sello' },
    c: { t: ['Si la caja tiene etiqueta,', 'entonces tiene sello'], f: 'p → q', corto: 'si etiqueta, entonces sello' },
    d: { t: ['Pasa la caja que tiene etiqueta', 'o no tiene etiqueta'], f: 'p ∨ ~p', corto: 'etiqueta o no etiqueta' },
    e: { t: ['Pasa la caja que tiene sello', 'y no tiene sello'], f: 'q ∧ ~q', corto: 'sello y no sello' },
  };
  const pasan = k => POSIBLES.filter(c => val(CARTELES[k].f, { p: c.etiqueta, q: c.sello }) === 'V').length;
  const OCHO = [false, true].flatMap(cinta => POSIBLES.map((c, i) => ({ etiqueta: c.etiqueta, sello: c.sello, cinta, nombre: String(i + 1 + (cinta ? 4 : 0)) })));
  const tablas = {
    id: 'tautologia',
    titulo: 'Tablas de verdad',
    pregunta: '¿Cómo se sabe si una fórmula se cumple en todos los casos?',
    temas: ['Tablas de verdad', 'Tautología, contradicción y contingencia'],
    pieza: PZ,
    aprendizaje: 'Con n proposiciones hay 2ⁿ casos; una fórmula es tautología si es V en todos, contradicción si en ninguno y contingencia si depende.',
    actividad: 'Probar varios carteles con las cuatro cajas posibles y contar cuántas pasan.',
    // Lee: las cuatro cajas posibles y por qué se prueban todas. No dice cuántas hay con tres cosas (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Las cuatro cajas posibles', texto: 'Si solo se mira la etiqueta y el sello, una caja puede ser de cuatro maneras: con las dos cosas, solo con etiqueta, solo con sello o sin ninguna. La encargada pone sobre la mesa una caja de cada clase.',
          pieza: PZ, dibujo: fig(cajasE(POSIBLES)) },
        { titulo: 'Probar un cartel', texto: 'Para saber qué pide de verdad un cartel, lo prueba con las cuatro cajas y anota cuáles pasan. Así no decide por cómo suena el cartel, sino por lo que hace con cada caso.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un cartel y mira qué cajas pasan: la lectura las cuenta. Compara carteles muy distintos, porque alguno deja pasar a casi todas las cajas y otro, a casi ninguna.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Sobre la mesa están las cuatro cajas posibles. Elige un cartel y mira cuáles pasan.',
      mision: {
        texto: 'Encuentra un cartel que no deje pasar a ninguna de las cuatro cajas.',
        logrado: v => pasan(v.k) === 0,
        bien: ['Ese es: ninguna caja puede tener sello y, a la vez, no tenerlo.'],
        pista: 'Busca un cartel que pida dos cosas que no pueden darse juntas.',
      },
      voz: 'Cuenta cuántas de las cuatro pasan con cada cartel.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [{ id: 'k', etiqueta: 'Cartel', opciones: Object.keys(CARTELES).map(k => ({ valor: k, texto: CARTELES[k].corto })), inicio: 'a' }],
      dibujo: v => fig({ escenas: [cartel(...CARTELES[v.k].t), cajasE(POSIBLES.map(c => Object.assign({}, c, { marca: val(CARTELES[v.k].f, { p: c.etiqueta, q: c.sello }) === 'V' ? 'pasa' : 'no pasa' })))] }),
      lectura: v => { const n = pasan(v.k); return [n === 0 ? 'No pasa ninguna de las 4 cajas' : n === 4 ? 'Pasan las 4 cajas' : n === 1 ? 'Pasa 1 de las 4 cajas' : `Pasan ${n} de las 4 cajas`, ' (', O('etiqueta'), ', ', I('sello'), ')']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un cartel nuevo habla de tres cosas: etiqueta, sello y cinta. ¿Cuántas cajas distintas hay que poner sobre la mesa para probarlo en todos los casos?',
      datos: ['Cada caja tiene o no tiene etiqueta, tiene o no tiene sello, y tiene o no tiene cinta.', 'Con etiqueta y sello había 4 cajas posibles.', 'La cinta es la banda oscura que cruza la tapa de la caja.'],
      voz: 'En el juego había dos cosas. Ahora son tres.',
      opciones: [
        { id: 'c', texto: '8 cajas', correcta: true },
        { id: 'doble', texto: '6 cajas', error: 'LP-FILAS-DOBLE', siFuera: 'Ver que son tres cosas con dos posibilidades cada una está bien, pero 2 × 3 da 6. Cada cosa nueva duplica las cajas: las 4 de antes, con cinta y sin cinta.' },
        { id: 'cuad', texto: '9 cajas', error: 'LP-FILAS-CUADRADO', siFuera: 'Usar el 3 y el 2 está bien, pero 3² da 9. Cada cosa tiene 2 posibilidades, no 3: el 2 es el número que se repite, una vez por cada cosa.' },
        { id: 'suma', texto: '5 cajas', error: 'LP-FILAS-SUMA', siFuera: 'Partir de las 4 cajas de antes está bien, pero la cinta no agrega una sola caja. Parte en dos a cada una de las 4: con cinta y sin cinta.' },
      ],
      dibujo: fig({ escenas: [cartel('Un cartel que habla de', 'etiqueta, sello y cinta'), cajasE([{ nombre: 'una de las cajas posibles', etiqueta: true, sello: true, cinta: true }])] }),
      revelar: fig({ escenas: [cajasE(OCHO, { porFila: 4 })], nota: [{ t: '4 sin cinta y 4 con cinta: 8 cajas', papel: 'seguro' }] }),
      coincide: 'Coincide: las 4 cajas de antes, sin cinta y con cinta, son 8.',
      noCoincide: 'Revisemos: ¿qué le pasa a cada caja de antes cuando aparece la cinta?',
    },
    mira: {
      haz: ['Agrega la cinta', 'Cuenta con n proposiciones', 'Mira la columna final'],
      pieza: PZ,
      datos: { escenas: [cajasE(OCHO.map((c, i) => Object.assign({}, c, i >= 4 ? { desde: 1 } : {})), { porFila: 4 })],
        nota: [{ t: 'p ∨ ~p: V en todas las filas', desde: 3 }, { t: 'q ∧ ~q: F en todas las filas', desde: 3 }, { t: 'p → q: V en unas y F en otras', desde: 3 }] },
      voz: 'Cada proposición nueva duplica los casos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con etiqueta y sello hay 4 cajas posibles: 2 posibilidades para la etiqueta, y por cada una, 2 para el sello.', ecuacion: ['2 × 2 = 4'] },
        { estado: { corte: 1 }, texto: 'Cada una de esas 4 puede venir sin cinta o con cinta, la banda oscura que cruza la tapa: la cinta duplica los casos. Con tres proposiciones hay 8.', ecuacion: ['2 × 2 × 2 = ', F('8')] },
        { estado: { corte: 2 }, texto: 'Con n proposiciones distintas hay 2ⁿ casos. La lista ordenada de todos los casos, con el valor de la fórmula en cada uno, es su tabla de verdad: una fila por caso.', ecuacion: ['2³ = 8 filas'] },
        { estado: { corte: 3 }, texto: 'Una fórmula que es V en todas las filas es una tautología. Si es F en todas, es una contradicción. Si tiene V y F, es una contingencia. Son los tres carteles del juego.' },
      ],
    },
    regla: {
      texto: 'La tabla de verdad de una fórmula da su valor en todos los casos: con n proposiciones distintas tiene 2ⁿ filas. Si la fórmula es V en todas las filas, es una tautología; si es F en todas, una contradicción; si tiene V y F, una contingencia.',
      ecuacion: [P, ' y ', Q, ': 2² = 4 filas'],
      condicion: 'se revisan todas las filas, y una letra que se repite se cuenta una sola vez. Que salga V en algunas filas no alcanza para decir que es una tautología.',
      voz: 'Para decir «siempre», revisa todas las filas.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p ∨ ~p', 'p → q', 'q ∧ ~q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la celda braille. Búsqueda web (10 dic): seis puntos, cada uno en relieve o no,
    // dan 2⁶ = 64 combinaciones contando la celda en blanco, que hace de espacio (Duxbury Systems, «Louis Braille and the
    // Braille System»; Kentucky Department for Libraries and Archives, «Discovering Braille»). Louis Braille publicó su
    // sistema en 1829. Otros números que la Predice (tres cosas, 8 cajas).
    mundo: {
      hecho: 'El braille cabe en seis puntos',
      parrafos: [
        'El sistema braille, que Louis Braille publicó en 1829, permite leer con la yema de los dedos. Cada letra ocupa una celda de seis puntos, y cada punto puede estar en relieve o quedar liso.',
        'Cada punto funciona como una proposición: «este punto está en relieve» es verdadera o es falsa. La celda con sus seis puntos lisos sirve de espacio entre palabras, y las demás combinaciones alcanzan para las letras, los números y los signos.',
      ],
      pregunta: {
        texto: '¿Cuántas combinaciones distintas puede mostrar una celda de seis puntos, contando la que queda lisa?',
        opciones: [
          { id: 'c', texto: '64', correcta: true },
          { id: 'doble', texto: '12', error: 'LP-FILAS-DOBLE', siFuera: 'Contar 6 puntos con 2 posibilidades cada uno está bien, pero 2 × 6 da 12. Cada punto duplica las combinaciones: se multiplica 2 por sí mismo seis veces.' },
          { id: 'cuad', texto: '36', error: 'LP-FILAS-CUADRADO', siFuera: 'Usar el 6 y el 2 está bien, pero 6² da 36. La base es 2, las posibilidades de cada punto, y el exponente es 6, el número de puntos.' },
        ],
        porque: 'Cada punto tiene 2 posibilidades y son 6 puntos: 2⁶ = 64. Es la misma cuenta que las filas de una tabla de verdad con 6 proposiciones.',
      },
      fuente: 'Duxbury Systems, «Louis Braille and the Braille System»: celda de 6 puntos, 64 combinaciones con la celda en blanco.',
    },
    ejemplos: null,
    resuelve: resuelveDe('tautologia'),
    // Ahora tú, por tipos (semilla % 3): 0 cuántas filas tiene la tabla (letras repetidas) · 1 en cuántas filas es V una
    // fórmula y qué clase es · 2 cuáles de tres fórmulas son tautologías (San Marcos 2026-I: nivel de examen).
    ahoraTu: ahoraDe('tautologia', 'Cuenta las letras distintas, no las repetidas.'),
  };

  // ---------- Ejemplos resueltos de «Tablas de verdad» ----------
  // Cada columna la calcula colu() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → 4 · 2 → 8 · 3 → 4 · 4 → F, V, F, F · 5 → tautología · 6 → tautología · 7 → contradicción · 8 → contingencia ·
  // 9 → 4 · 10 → 1 fila · 11 → p → (p ∨ q) (A) · 12 → tautología (E) · 13 → 8 (D) · 14 → I y II (C) · 15 → 8 (B).
  const c3 = t => colu(t, ['p', 'q', 'r']);
  comprobar('ejemplos de la idea 4', [[colu('p ∧ ~q').join(', '), 'F, V, F, F'], [colu('(p ∧ q) → p').join(''), 'VVVV'], [colu('p ∧ q').join(', '), 'V, F, F, F'], [colu('(p ∨ q) ∧ (~p ∧ ~q)').join(''), 'FFFF'],
    [colu('p ∨ q').join(', '), 'V, V, V, F'], [colu('~p ∧ ~q').join(', '), 'F, F, F, V'], [colu('(p ∨ q) → p').join(', '), 'V, V, F, V'], [c3('(p ∧ q) → r').filter(x => x === 'F').length, 1],
    [colu('p → (p ∨ q)').join(''), 'VVVV'], [colu('(p ∨ q) → p').join(''), 'VVFV'], [colu('(p → q) → q').join(''), 'VVVF'], [colu('(p ∧ q) → (p ∨ q)').join(''), 'VVVV'],
    [colu('(p ∧ q) ↔ (p ∨ q)').filter(x => x === 'V').length, 2], [colu('(p ∧ q) ∧ (p ∨ q)').filter(x => x === 'V').length, 1],
    [colu('p → ~p', ['p']).join(''), 'FV'], [colu('(p ∧ q) ∨ ~q').join(''), 'VVFV'], [colu('p ∨ (q ∨ ~q)').join(''), 'VVVV'],
    [c3('(p ∧ q) → (q ∨ r)').filter(x => x === 'V').length, 8], [2 ** 3, 8], [2 ** 4, 16], [2 ** 6, 64], [2 * 6, 12], [3 ** 2, 9], [2 * 3, 6]]);
  const EJEMPLOS_TAB = [
    ejemplo({ nivel: 1, titulo: 'Filas con dos letras',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('p → q'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: ['Hay 2 proposiciones distintas, ', P, ' y ', Q, ': n = 2.'], ecuacion: ['2² = ', F('4')] }],
      respuesta: [F('4 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Filas con tres letras',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('(p ∧ q) ∨ r'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: ['Hay 3 proposiciones distintas, ', P, ', ', Q, ' y r: n = 3.'], ecuacion: ['2³ = ', F('8')] }],
      respuesta: [F('8 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Una letra repetida',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('(p ∨ q) ∧ ~p'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: [P, ' aparece dos veces, pero es la misma proposición: se cuenta una vez. Las distintas son ', P, ' y ', Q, '.'], ecuacion: ['2² = ', F('4')] }],
      respuesta: [F('4 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Completar una columna',
      enunciado: ['Completa la columna de ', ...fx('p ∧ ~q'), ' en su tabla de verdad.'],
      datos: [D_Y, D_NEG],
      figura: fig(tablaE(['p', 'q'], ['~q', 'p ∧ ~q'], { celda: (i, k, x) => (k === 1 ? '?' : x) })),
      solucion: [{ texto: ['La conjunción solo es V cuando ', P, ' es V y ~', Q, ' es V: en la segunda fila.'], ecuacion: [F(colu('p ∧ ~q').join(', '))] }],
      respuesta: [F(colu('p ∧ ~q').join(', '))] }),
    ejemplo({ nivel: 1, titulo: 'Leer una columna',
      enunciado: 'La columna de una fórmula con dos proposiciones es V, V, V, V. ¿Qué clase de fórmula es?',
      datos: [D_CLASES],
      solucion: [{ texto: 'Es V en sus cuatro filas: no hay ningún caso que la haga falsa.' }],
      respuesta: ['Una ', F('tautología')] }),
    ejemplo({ nivel: 2, titulo: 'Clasificar con una columna de apoyo',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∧ q) → p'), '?'],
      datos: [D_SI, D_Y, D_CLASES],
      figura: fig(tablaE(['p', 'q'], ['p ∧ q', '(p ∧ q) → p'], { celda: (i, k, x) => (k === 1 ? '?' : x) })),
      solucion: [{ texto: 'Primero la columna del paréntesis, que es el antecedente.', ecuacion: [...fx('p ∧ q'), `: ${colu('p ∧ q').join(', ')}`] },
        { texto: ['Solo en la primera fila el antecedente es V, y ahí ', P, ' también es V. El condicional nunca queda V → F.'], ecuacion: [...fx('(p ∧ q) → p'), ': ', F(colu('(p ∧ q) → p').join(', '))] }],
      respuesta: ['Una ', F('tautología')] }),
    ejemplo({ nivel: 2, titulo: 'Dos paréntesis que no se juntan',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∨ q) ∧ (~p ∧ ~q)'), '?'],
      datos: [D_Y, D_O, D_NEG, D_CLASES],
      solucion: [{ texto: 'Se halla la columna de cada paréntesis.', ecuacion: [...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`, SEP, ...fx('~p ∧ ~q'), `: ${colu('~p ∧ ~q').join(', ')}`] },
        { texto: 'En ninguna fila son V los dos a la vez: la conjunción es F en todas.', ecuacion: [F(colu('(p ∨ q) ∧ (~p ∧ ~q)').join(', '))] }],
      respuesta: ['Una ', F('contradicción')] }),
    ejemplo({ nivel: 2, titulo: 'Depende del caso',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∨ q) → p'), '?'],
      datos: [D_SI, D_O, D_CLASES],
      solucion: [{ texto: 'La columna del antecedente:', ecuacion: [...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`] },
        { texto: ['En la tercera fila el antecedente es V y ', P, ' es F: ahí el condicional es F. En las otras tres es V.'], ecuacion: [...fx('(p ∨ q) → p'), ': ', F(colu('(p ∨ q) → p').join(', '))] }],
      respuesta: ['Una ', F('contingencia')] }),
    ejemplo({ nivel: 2, titulo: 'De las filas a las letras',
      enunciado: 'La tabla de verdad de una fórmula tiene 16 filas. ¿Cuántas proposiciones distintas tiene la fórmula?',
      datos: [D_FILAS],
      solucion: [{ texto: 'Se busca el exponente n que hace que 2ⁿ sea 16: se duplica desde 2 hasta llegar.', ecuacion: ['2 × 2 × 2 × 2 = 16', SEP, '2⁴ = 16'] }],
      respuesta: [F('4 proposiciones')] }),
    ejemplo({ nivel: 2, titulo: 'El único caso falso',
      enunciado: ['¿En cuántas de las 8 filas de su tabla es F la fórmula ', ...fx('(p ∧ q) → r'), '?'],
      datos: [D_SI, D_Y],
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F.', ecuacion: [...fx('p ∧ q'), ' = V', SEP, 'r = F'] },
        { texto: ['El antecedente es V solo si ', P, ' y ', Q, ' son V. Eso deja una sola fila: V, V, F.'] }],
      respuesta: ['En ', F('1 fila')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, D, C, B.
    ejemplo({ nivel: 3, titulo: 'Hallar la tautología',
      enunciado: '¿Cuál de estas fórmulas es una tautología?',
      datos: [D_SI, D_O, D_SII, D_CLASES],
      alternativas: ['p → (p ∨ q)', '(p ∨ q) → p', 'p ∧ ~p', '(p → q) → q', 'p ↔ ~p'], correcta: 'p → (p ∨ q)',
      solucion: [{ texto: ['En ', ...fx('p → (p ∨ q)'), ', cuando el antecedente ', P, ' es V, la disyunción también lo es: nunca queda V → F.'], ecuacion: [F(colu('p → (p ∨ q)').join(', '))] }],
      explica: `**B** falla en la fila F, V, donde da V → F; **C** y **E** son F en todas sus filas: son contradicciones; **D** falla en la fila F, F: su columna es ${colu('(p → q) → q').join(', ')}.`,
      respuesta: [{ negrita: 'A' }, ', ', F('p → (p ∨ q)')] }),
    ejemplo({ nivel: 3, titulo: 'Clasificar con dos paréntesis',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∧ q) → (p ∨ q)'), '?'],
      datos: [D_SI, D_Y, D_O, D_CLASES],
      alternativas: ['Contradicción: F en las 4 filas', 'Contingencia: V en 3 filas', 'Contingencia: V en 2 filas', 'Contingencia: V en 1 fila', 'Tautología: V en las 4 filas'], correcta: 'Tautología: V en las 4 filas',
      solucion: [{ texto: 'Las columnas de los dos paréntesis:', ecuacion: [...fx('p ∧ q'), `: ${colu('p ∧ q').join(', ')}`, SEP, ...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`] },
        { texto: 'El antecedente solo es V en la primera fila, y ahí el consecuente también es V. En las otras tres el antecedente es F.', ecuacion: [F(colu('(p ∧ q) → (p ∨ q)').join(', '))] }],
      explica: '**A** escribe el valor contrario en cada fila; **B** da F a la fila F, F, donde F → F es V; **C** lee la flecha como «si y solo si»: V en 2 filas; **D** da F a las tres filas de antecedente F: V en 1 fila.',
      respuesta: [{ negrita: 'E' }, ', ', F('tautología')] }),
    ejemplo({ nivel: 3, titulo: 'Filas con letras repetidas',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('[(p → q) ∧ (q → r)] → (p → r)'), '?'],
      datos: [D_FILAS],
      alternativas: ['6', '64', '9', '8', '12'], correcta: '8',
      solucion: [{ texto: ['Las letras aparecen 6 veces, pero las proposiciones distintas son 3: ', P, ', ', Q, ' y r.'], ecuacion: ['2³ = ', F('8')] }],
      explica: '**A** multiplica 2 × 3 = 6; **B** cuenta las 6 apariciones: 2⁶ = 64; **C** cambia la base por el exponente: 3² = 9; **E** duplica las 6 apariciones: 2 × 6 = 12.',
      respuesta: [{ negrita: 'D' }, ', ', F('8 filas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuáles dependen del caso',
      enunciado: [...NB(['I. ', ...fx('p → ~p')]), '   ', ...NB(['II. ', ...fx('(p ∧ q) ∨ ~q')]), '   ', ...NB(['III. ', ...fx('p ∨ (q ∨ ~q)')]), '   ¿Cuáles son contingencias?'],
      datos: [D_SI, D_Y, D_O, D_CLASES],
      alternativas: ['Solo I', 'Solo II', 'I y II', 'II y III', 'Las tres'], correcta: 'I y II',
      solucion: [{ texto: ['I es F cuando ', P, ' es V y V cuando ', P, ' es F: depende del caso. II también tiene V y F.'], ecuacion: [`I: ${colu('p → ~p', ['p']).join(', ')}`, SEP, `II: ${colu('(p ∧ q) ∨ ~q').join(', ')}`] },
        { texto: ['En III, el paréntesis ', ...fx('q ∨ ~q'), ' es V en todas las filas, y con una parte V la disyunción es V: es una tautología.'], ecuacion: [`III: ${colu('p ∨ (q ∨ ~q)').join(', ')}`] }],
      explica: '**A** toma II por tautología, pero es F en la fila F, V; **B** toma I por contradicción, pero es V cuando p es F; **D** y **E** cuentan III, que no tiene ninguna F.',
      respuesta: [{ negrita: 'C' }, ', ', F('I y II')] }),
    ejemplo({ nivel: 3, titulo: 'Sin hacer toda la tabla',
      enunciado: ['¿En cuántas de las 8 filas de su tabla es V la fórmula ', ...fx('(p ∧ q) → (q ∨ r)'), '?'],
      datos: [D_SI, D_Y, D_O],
      alternativas: ['7', '8', '6', '4', '1'], correcta: '8',
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F. Se busca si esa fila existe.' },
        { texto: ['El antecedente es V solo si ', P, ' y ', Q, ' son V. Pero con ', Q, ' verdadera, el consecuente ', ...fx('q ∨ r'), ' también es V: la fila V → F no existe.'], ecuacion: ['8 − 0 = ', F('8')] }],
      explica: '**A** cree que la fila V, V, F la hace falsa, pero ahí q ∨ r es V: 7; **C** descarta las dos filas en que p y q son V: 6; **D** da V a la mitad: 4; **E**, solo a la fila V, V, V: 1.',
      respuesta: [{ negrita: 'B' }, ', ', F('8 filas')] }),
  ];
  conOrden(EJEMPLOS_TAB);
  tablas.ejemplos = EJEMPLOS_TAB;

  // ====================================================================================================================
  // ---------- Idea 5: equivalencias y leyes lógicas ----------
  // Objeto de la primera pantalla: la nota «No es cierto que la caja tenga etiqueta y sello» y dos notas que intentan
  // decir lo mismo. Cambia: la caja y la nota. · Permanece: las tres notas hablan de la misma caja. · Progresa: la
  // lectura (la nota es verdadera o falsa). · Se reserva: la caja que tiene una cosa y no la otra (Predice). · Debe
  // verse: dos notas que coinciden en unos casos pueden separarse en otro.
  const NOTAS5 = {
    n: { t: ['No es cierto que la caja', 'tenga etiqueta y sello.'], f: '~(p ∧ q)', corto: 'No es cierto que tenga etiqueta y sello' },
    y: { t: ['La caja no tiene etiqueta', 'y no tiene sello.'], f: '~p ∧ ~q', corto: 'No tiene etiqueta y no tiene sello' },
    o: { t: ['La caja no tiene etiqueta', 'o no tiene sello.'], f: '~p ∨ ~q', corto: 'No tiene etiqueta o no tiene sello' },
  };
  const CAJAS5 = { d: { etiqueta: true, sello: true, que: ['Con ', O('etiqueta'), ' y con ', I('sello')] }, n: { etiqueta: false, sello: false, que: ['Sin ', O('etiqueta'), ' y sin ', I('sello')] } };
  const notaV = (k, c) => val(NOTAS5[k].f, { p: c.etiqueta, q: c.sello }) === 'V';
  const TRES = ['~(p ∧ q)', '~p ∧ ~q', '~p ∨ ~q'];
  const leyes = {
    id: 'de-morgan',
    titulo: 'Equivalencias y leyes lógicas',
    pregunta: '¿Cómo se niega una frase con «y» o con «o»?',
    temas: ['Leyes lógicas'],
    pieza: PZ,
    aprendizaje: 'Dos fórmulas son equivalentes si tienen la misma tabla; al negar un «y» sale un «o» con cada parte negada, y al revés.',
    actividad: 'Comparar tres notas que niegan «tiene etiqueta y sello» frente a la misma caja.',
    // Lee: la nota de la encargada y las dos propuestas. No dice cuál de las dos dice lo mismo (eso sale de la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una nota que niega', texto: 'Una caja no pasó por la ventanilla 1, la que pide etiqueta y sello. La encargada escribe en su nota: «No es cierto que la caja tenga etiqueta y sello». Su compañero quiere decir lo mismo con otras palabras.',
          pieza: PZ, dibujo: fig({ escenas: [nota(...NOTAS5.n.t)] }) },
        { titulo: 'Dos propuestas', texto: 'Él propone dos notas. Una dice «La caja no tiene etiqueta y no tiene sello». La otra dice «La caja no tiene etiqueta o no tiene sello». Suenan parecido; falta ver si dicen lo mismo que la nota de la encargada.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una caja y una de las tres notas: la lectura dice si la nota es verdadera o falsa para esa caja. Compara las tres notas frente a la misma caja.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Hay tres notas sobre la misma caja. Elige la caja y la nota, y mira si la nota es verdadera.',
      mision: {
        texto: 'Deja una caja para la que la nota de la encargada sea verdadera.',
        logrado: v => v.n === 'n' && notaV('n', CAJAS5[v.c]),
        bien: ['Listo: sin etiqueta y sin sello, la caja no tiene las dos cosas.'],
        pista: 'La nota de la encargada empieza con «No es cierto que».',
      },
      voz: 'Prueba las tres notas con la misma caja.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'c', etiqueta: 'Caja', opciones: [{ valor: 'd', texto: 'con etiqueta y con sello' }, { valor: 'n', texto: 'sin etiqueta y sin sello' }], inicio: 'd' },
        { id: 'n', etiqueta: 'Nota', opciones: Object.keys(NOTAS5).map(k => ({ valor: k, texto: NOTAS5[k].corto })), inicio: 'n' },
      ],
      dibujo: v => fig({ escenas: [nota(...NOTAS5[v.n].t), cajasE([{ etiqueta: CAJAS5[v.c].etiqueta, sello: CAJAS5[v.c].sello, marca: notaV(v.n, CAJAS5[v.c]) ? 'la nota es verdadera' : 'la nota es falsa' }])] }),
      lectura: v => [...CAJAS5[v.c].que, ': la nota es ', notaV(v.n, CAJAS5[v.c]) ? 'verdadera' : 'falsa'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja con etiqueta y sin sello. ¿Es verdadera la nota «No es cierto que la caja tenga etiqueta y sello»?',
      datos: ['La caja nueva: con etiqueta y sin sello.'],
      voz: 'En el juego, las cajas tenían las dos cosas o ninguna.',
      opciones: [
        { id: 'c', texto: 'Sí: la caja no tiene las dos cosas a la vez', correcta: true },
        { id: 'dem', texto: 'No: para eso tendrían que faltarle las dos cosas', error: 'L-DEM', siFuera: 'Así sería con la nota «no tiene etiqueta y no tiene sello». Esta niega la frase entera: basta que «etiqueta y sello» no se cumpla, y aquí falta el sello.' },
        { id: 'alc', texto: 'No: tiene etiqueta, y el «no» va con la etiqueta', error: 'L-ALC', siFuera: 'Leer con cuidado el «no» está bien. Pero «no es cierto que» va delante de toda la frase «tenga etiqueta y sello», no solo delante de la etiqueta.' },
        { id: 'yo', texto: 'No: con la etiqueta ya cumple «etiqueta y sello»', error: 'L-YO', siFuera: 'Tiene etiqueta, cierto. Pero una frase con «y» pide las dos cosas: sin sello, «etiqueta y sello» es falsa, y por eso su negación es verdadera.' },
      ],
      dibujo: fig({ escenas: [nota(...NOTAS5.n.t), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: false }])] }),
      revelar: fig({ escenas: [nota(...NOTAS5.n.t), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: false, marca: { t: 'la nota es verdadera', papel: 'seguro' } }])] }),
      coincide: 'Coincide: a la caja le falta el sello, así que no tiene las dos cosas.',
      noCoincide: 'Revisemos: ¿se cumple «etiqueta y sello» en esta caja?',
    },
    mira: {
      haz: ['Lee la primera nota', 'Lee la segunda nota', 'Cambia el «y» por «o»', 'Compara otra fórmula'],
      pieza: PZ,
      datos: { escenas: [tablaE(['p', 'q'], TRES, { fila: [1], celda: (i, k, x) => ({ t: x, desde: k + 1, papel: i === 1 && k === 0 ? 'seguro' : undefined, marco: i === 1 && k === 0 }) })] },
      voz: 'Una sola fila distinta ya separa a dos fórmulas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con p: «tiene etiqueta» y q: «tiene sello», la nota de la encargada es ~(p ∧ q). Para la caja con etiqueta y sin sello, p ∧ q es F y su negación es V.', ecuacion: [`~(V ∧ F) = ~F = `, F(val('~(p ∧ q)', 'VF'))] },
        { estado: { corte: 2 }, texto: 'La nota «no tiene etiqueta y no tiene sello» es ~p ∧ ~q. Para esa misma caja es F, porque sí tiene etiqueta: no dice lo mismo que la primera.', ecuacion: [`${cuenta('~p ∧ ~q', 'VF')} = ${val('~p ∧ ~q', 'VF')}`] },
        { estado: { corte: 3 }, texto: 'La nota «no tiene etiqueta o no tiene sello» es ~p ∨ ~q. Coincide con la primera en las cuatro filas: son fórmulas equivalentes, y se escribe con ≡.', ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q')] },
        { estado: { corte: 3 }, texto: 'Es una ley de De Morgan: al negar un «y», se niega cada parte y el «y» cambia a «o». Al negar un «o» pasa lo mismo, al revés.', ecuacion: [...fx('~(p ∨ q) ≡ ~p ∧ ~q')] },
        { estado: { corte: 3 }, texto: 'Con la tabla se halla otra equivalencia que sirve para simplificar: el condicional tiene la misma columna que «no p, o q». Una parte de una fórmula se puede cambiar por otra equivalente.', ecuacion: [...fx('p → q'), `: ${colu('p → q').join(', ')}`, SEP, ...fx('~p ∨ q'), `: ${colu('~p ∨ q').join(', ')}`] },
      ],
    },
    regla: {
      texto: 'Dos fórmulas son equivalentes (≡) si tienen el mismo valor en todas las filas de su tabla. Leyes de De Morgan: al negar una conjunción o una disyunción, se niega cada parte y el conectivo cambia. El condicional equivale a «no p, o q». Para simplificar una fórmula, una parte se cambia por otra equivalente.',
      ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q'), SEP, ...fx('~(p ∨ q) ≡ ~p ∧ ~q'), SEP, ...fx('p → q ≡ ~p ∨ q')],
      condicion: 'se comparan todas las filas: que dos fórmulas coincidan en algunas no las hace equivalentes. El ~ que va delante de un paréntesis niega todo lo que está adentro.',
      voz: 'Al negar, cambian las partes y también el conectivo.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['~(p ∧ q)', '~p ∨ ~q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la memoria flash NAND. Búsqueda web (10 dic): Kioxia (antes Toshiba Memory), «The
    // History of Our Memory», dice que Fujio Masuoka creó en 1987 la primera memoria flash NAND; IEEE Spectrum («Chip
    // Hall of Fame: Toshiba NAND Flash Memory») cuenta lo mismo. NAND es «not and»: la compuerta que hace ~(p ∧ q).
    mundo: {
      hecho: 'La memoria de tu celular se llama NAND',
      parrafos: [
        'Las fotos y las aplicaciones de un celular se guardan en un chip de memoria flash de tipo NAND, que el ingeniero Fujio Masuoka presentó en 1987, cuando trabajaba en Toshiba. El nombre viene del inglés «not and», que quiere decir «no y».',
        'Una compuerta NAND es un circuito pequeño con dos entradas, p y q, que hace justo lo que dice la fórmula ~(p ∧ q). Da señal en su salida en todos los casos, salvo cuando sus dos entradas están encendidas.',
      ],
      pregunta: {
        texto: '¿Cuál de estas frases describe lo mismo que hace una compuerta NAND?',
        opciones: [
          { id: 'c', texto: 'Da señal si alguna de sus entradas está apagada', correcta: true },
          { id: 'dem', texto: 'Da señal solo si sus dos entradas están apagadas', error: 'L-DEM', siFuera: 'Eso sería ~p ∧ ~q, que pide las dos apagadas. La NAND es ~(p ∧ q): también da señal con una entrada encendida y la otra apagada.' },
          { id: 'alc', texto: 'Da señal si la primera está apagada y la segunda encendida', error: 'L-ALC', siFuera: 'Eso sería ~p ∧ q, que niega solo la primera entrada. En la NAND, el «no» va delante de toda la conjunción.' },
        ],
        porque: 'Por De Morgan, ~(p ∧ q) equivale a ~p ∨ ~q: «la primera está apagada o la segunda está apagada». Basta una entrada apagada para que haya señal.',
      },
      fuente: 'Kioxia (antes Toshiba Memory), «The History of Our Memory»: F. Masuoka y la primera memoria flash NAND, 1987.',
    },
    ejemplos: null,
    resuelve: resuelveDe('de-morgan'),
    // Ahora tú, por tipos (semilla % 3): 0 negar una frase con «y» o con «o» · 1 hallar la fórmula equivalente (condicional,
    // contrarrecíproca, De Morgan) · 2 simplificar con leyes lógicas (San Marcos 2026-I: nivel de examen).
    ahoraTu: ahoraDe('de-morgan', 'Compruébalo con un caso: ¿dan lo mismo?'),
  };

  // ---------- Ejemplos resueltos de «Equivalencias y leyes lógicas» ----------
  // Cada columna la calcula colu() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → no lápiz o no borrador · 2 → no amarillo y no blanco · 3 → ~p ∧ ~q · 4 → sí · 5 → no · 6 → V, F, V, V las dos ·
  // 7 → p ∧ ~q · 8 → V, F, V, V las dos · 9 → p ∨ ~q · 10 → «No llueve o llevo paraguas» · 11 → D · 12 → q (B) ·
  // 13 → q → p (C) · 14 → «Hay sol y no hace calor» (A) · 15 → p ∧ q (E).
  const igual = (a, b) => colu(a).join('') === colu(b).join('');
  comprobar('ejemplos de la idea 5', [[M.filas(['q', 'r']).every(v => val('~(q ∨ r)', v) === val('~q ∧ ~r', v)), true], [igual('p → q', '~p ∨ q'), true], [colu('p → q').join(', '), 'V, F, V, V'], [igual('~(p → q)', 'p ∧ ~q'), true],
    [igual('p → q', '~q → ~p'), true], [igual('~(~p ∧ q)', 'p ∨ ~q'), true], [igual('~(~p ∨ q)', 'p ∧ ~q'), true], [igual('(p → q) ∧ (~p → q)', 'q'), true], [igual('~p → q', 'p ∨ q'), true],
    [igual('p → q', 'q → p'), false], [igual('p → q', '~(p ∧ ~q)'), true], [igual('p → q', 'q ∨ ~p'), true], [igual('~[~p ∨ (p ∧ ~q)]', 'p ∧ q'), true], [igual('~p ∨ (p ∧ ~q)', '~p ∨ ~q'), true],
    [igual('~(p ∧ q)', '~p ∧ ~q'), false], [igual('~(p → q)', '~p → ~q'), false], [igual('~(p → q)', 'p → ~q'), false]]);
  const EJEMPLOS_LEY = [
    ejemplo({ nivel: 1, titulo: 'Negar un «y»',
      enunciado: 'Escribe la negación de «Sofía trajo lápiz y trajo borrador».',
      datos: [D_DM],
      solucion: [{ texto: 'Al negar un «y», se niega cada parte y el conectivo cambia a «o»: basta que le falte una de las dos cosas.', ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q')] }],
      respuesta: [F('«Sofía no trajo lápiz o no trajo borrador»')] }),
    ejemplo({ nivel: 1, titulo: 'Negar un «o»',
      enunciado: 'Escribe la negación de «El taxi es amarillo o es blanco».',
      datos: [D_DM],
      solucion: [{ texto: 'Al negar un «o», se niega cada parte y el conectivo cambia a «y»: no puede cumplirse ninguna de las dos.', ecuacion: [...fx('~(p ∨ q) ≡ ~p ∧ ~q')] }],
      respuesta: [F('«El taxi no es amarillo y no es blanco»')] }),
    ejemplo({ nivel: 1, titulo: 'De Morgan con símbolos',
      enunciado: ['¿A qué fórmula sin paréntesis equivale ', ...fx('~(q ∨ r)'), '?'],
      datos: [D_DM],
      solucion: [{ texto: ['La ley vale con cualquier par de proposiciones: aquí las partes son ', Q, ' y r. Se niega cada una y el ∨ cambia a ∧.'], ecuacion: [...fx('~(q ∨ r) ≡ '), F('~q ∧ ~r')] }],
      respuesta: [F('~q ∧ ~r')] }),
    ejemplo({ nivel: 1, titulo: 'Comparar dos columnas',
      enunciado: 'En la misma tabla, la columna de una fórmula es V, F, V, V y la de otra es V, F, V, V. ¿Son equivalentes?',
      datos: [D_EQ],
      solucion: [{ texto: 'Se comparan fila por fila: coinciden en las cuatro.' }],
      respuesta: [F('Sí'), ', son equivalentes'] }),
    ejemplo({ nivel: 1, titulo: 'Una fila basta',
      enunciado: 'En la misma tabla, la columna de una fórmula es V, F, F, V y la de otra es V, F, V, V. ¿Son equivalentes?',
      datos: [D_EQ],
      solucion: [{ texto: 'Coinciden en tres filas, pero en la tercera una vale F y la otra V. Una sola fila distinta ya las separa.' }],
      respuesta: [F('No'), ', difieren en la tercera fila'] }),
    ejemplo({ nivel: 2, titulo: 'El condicional sin flecha',
      enunciado: ['Comprueba con la tabla que ', ...fx('p → q'), ' y ', ...fx('~p ∨ q'), ' son equivalentes.'],
      datos: [D_EQ, D_SI, D_O],
      figura: fig(tablaE(['p', 'q'], ['p → q', '~p ∨ q'], { celda: () => '?' })),
      solucion: [{ texto: 'El condicional solo es F en la fila V, F.', ecuacion: [...fx('p → q'), `: ${colu('p → q').join(', ')}`] },
        { texto: ['La disyunción solo es F cuando ~', P, ' es F y ', Q, ' es F: en la misma fila V, F.'], ecuacion: [...fx('~p ∨ q'), ': ', F(colu('~p ∨ q').join(', '))] }],
      respuesta: ['Las dos columnas son ', F(colu('p → q').join(', '))] }),
    ejemplo({ nivel: 2, titulo: 'Negar un condicional',
      enunciado: ['¿A qué fórmula sin flecha y sin paréntesis equivale ', ...fx('~(p → q)'), '?'],
      datos: [D_CONDO, D_DM, '~(~p) ≡ p'],
      solucion: [{ texto: 'Primero se cambia el condicional por su disyunción.', ecuacion: [...fx('~(p → q) ≡ ~(~p ∨ q)')] },
        { texto: ['Después, De Morgan: se niega cada parte y el ∨ cambia a ∧. Negar ~', P, ' devuelve ', P, '.'], ecuacion: [...fx('~(~p ∨ q) ≡ '), F('p ∧ ~q')] }],
      respuesta: [F('p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'La contrarrecíproca',
      enunciado: ['La contrarrecíproca de ', ...fx('p → q'), ' es ', ...fx('~q → ~p'), '. Comprueba con la tabla que son equivalentes.'],
      datos: [D_EQ, D_SI, D_NEG],
      figura: fig(tablaE(['p', 'q'], ['p → q', '~q → ~p'], { celda: () => '?' })),
      solucion: [{ texto: 'El condicional solo es F en la fila V, F.', ecuacion: [...fx('p → q'), `: ${colu('p → q').join(', ')}`] },
        { texto: ['Su contrarrecíproca solo es F cuando ~', Q, ' es V y ~', P, ' es F: con ', Q, ' falsa y ', P, ' verdadera, la misma fila.'], ecuacion: [...fx('~q → ~p'), ': ', F(colu('~q → ~p').join(', '))] }],
      respuesta: ['Las dos columnas son ', F(colu('~q → ~p').join(', '))] }),
    ejemplo({ nivel: 2, titulo: 'Negar con una parte ya negada',
      enunciado: ['¿A qué fórmula sin paréntesis equivale ', ...fx('~(~p ∧ q)'), '?'],
      datos: [D_DM, '~(~p) ≡ p'],
      solucion: [{ texto: 'De Morgan: se niega cada parte y el ∧ cambia a ∨.', ecuacion: [...fx('~(~p ∧ q) ≡ ~(~p) ∨ ~q')] },
        { texto: 'Dos negaciones seguidas se anulan.', ecuacion: [...fx('~(~p) ∨ ~q ≡ '), F('p ∨ ~q')] }],
      respuesta: [F('p ∨ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'Lo mismo, sin «si»',
      enunciado: 'Escribe una frase con «o» que diga lo mismo que «Si llueve, entonces llevo paraguas».',
      datos: [D_CONDO],
      solucion: [{ texto: ['Con ', P, ': «llueve» y ', Q, ': «llevo paraguas», la frase es ', ...fx('p → q'), ', que equivale a ', ...fx('~p ∨ q'), '.'] },
        { texto: ['Se lee ~', P, ' como «no llueve» y se une con «o».'] }],
      respuesta: [F('«No llueve o llevo paraguas»')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, C, A, E.
    ejemplo({ nivel: 3, titulo: 'Negar una frase con «no» adentro',
      enunciado: '¿Cuál es la negación de «Elías no fue al mercado o compró fruta»?',
      datos: [D_DM, '~(~p) ≡ p'],
      alternativas: ['Elías fue al mercado o no compró fruta', 'Elías no fue al mercado y no compró fruta', 'Elías fue al mercado y compró fruta', 'Elías fue al mercado y no compró fruta', 'Elías no fue al mercado y compró fruta'], correcta: 'Elías fue al mercado y no compró fruta',
      solucion: [{ texto: ['Con ', P, ': «fue al mercado» y ', Q, ': «compró fruta», la frase es ', ...fx('~p ∨ q'), '.'] },
        { texto: 'Al negarla, cada parte se niega y el «o» cambia a «y».', ecuacion: [...fx('~(~p ∨ q) ≡ '), F('p ∧ ~q')] }],
      explica: '**A** niega las partes y deja el «o»; **B** cambia el conectivo y niega solo la segunda parte; **C** cambia el conectivo y niega solo la primera; **E** cambia el conectivo y no niega ninguna parte.',
      respuesta: [{ negrita: 'D' }, ', ', F('«Elías fue al mercado y no compró fruta»')] }),
    ejemplo({ nivel: 3, titulo: 'Simplificar dos condicionales',
      enunciado: ['¿A cuál de estas fórmulas es equivalente ', ...fx('(p → q) ∧ (~p → q)'), '?'],
      datos: [D_CONDO, 'Distributiva: (p ∨ r) ∧ (q ∨ r) ≡ (p ∧ q) ∨ r', 'p ∧ ~p ≡ F   ·   F ∨ p ≡ p'],
      alternativas: ['p', 'q', 'p ∧ q', '~p ∨ q', 'p ∨ q'], correcta: 'q',
      solucion: [{ texto: 'Cada condicional se cambia por su disyunción.', ecuacion: [...fx('(~p ∨ q) ∧ (p ∨ q)')] },
        { texto: ['Las dos disyunciones comparten a ', Q, ': por la ley distributiva, queda ', Q, ' unida a una contradicción.'], ecuacion: [...fx('(~p ∧ p) ∨ q ≡ F ∨ q ≡ '), F('q')] },
        { texto: 'La tabla lo comprueba: las dos columnas son iguales.', ecuacion: [`${colu('(p → q) ∧ (~p → q)').join(', ')}`] }],
      explica: '**A** se queda con la letra que desaparece; **C** junta las dos letras con «y», pero la fórmula es V en la fila F, V; **D** se queda solo con el primer condicional; **E**, solo con el segundo.',
      respuesta: [{ negrita: 'B' }, ', ', F('q')] }),
    ejemplo({ nivel: 3, titulo: 'La que no es equivalente',
      enunciado: ['¿Cuál de estas fórmulas no es equivalente a ', ...fx('p → q'), '?'],
      datos: [D_EQ, D_SI, D_DM],
      alternativas: ['~p ∨ q', '~q → ~p', 'q → p', '~(p ∧ ~q)', 'q ∨ ~p'], correcta: 'q → p',
      solucion: [{ texto: ['La columna de ', ...fx('p → q'), ` es ${colu('p → q').join(', ')}. La recíproca falla en otra fila.`], ecuacion: [...fx('q → p'), ': ', F(colu('q → p').join(', '))] }],
      explica: '**A** es el condicional escrito como disyunción, y **E** es la misma disyunción con las partes en otro orden; **B** es la contrarrecíproca; **D** niega el único caso que el condicional descarta, p verdadera con q falsa.',
      respuesta: [{ negrita: 'C' }, ', ', F('q → p')] }),
    ejemplo({ nivel: 3, titulo: 'Negar un «si… entonces…»',
      enunciado: '¿Qué frase dice lo mismo que «No es cierto que, si hay sol, entonces hace calor»?',
      datos: [D_CONDO, D_DM, '~(~p) ≡ p'],
      alternativas: ['Hay sol y no hace calor', 'No hay sol y no hace calor', 'Si no hay sol, entonces no hace calor', 'No hay sol o hace calor', 'Si hay sol, entonces no hace calor'], correcta: 'Hay sol y no hace calor',
      solucion: [{ texto: ['Con ', P, ': «hay sol» y ', Q, ': «hace calor», la frase es ', ...fx('~(p → q)'), '.'] },
        { texto: 'Primero, el condicional se cambia por su disyunción.', ecuacion: [...fx('~(p → q) ≡ ~(~p ∨ q)')] },
        { texto: ['Después, De Morgan: se niega cada parte y el «o» cambia a «y»; negar ~', P, ' devuelve ', P, '. Queda el único caso que el condicional descarta.'], ecuacion: [...fx('~(~p ∨ q) ≡ ~(~p) ∧ ~q ≡ '), F('p ∧ ~q')] }],
      explica: '**B** niega las dos partes y pone «y»; **C** niega las dos partes y deja la flecha; **D** es el mismo condicional sin negar, escrito con «o»; **E** niega solo el consecuente y deja la flecha.',
      respuesta: [{ negrita: 'A' }, ', ', F('«Hay sol y no hace calor»')] }),
    ejemplo({ nivel: 3, titulo: 'Un corchete negado',
      enunciado: ['¿A cuál de estas fórmulas es equivalente ', ...fx('~[~p ∨ (p ∧ ~q)]'), '?'],
      datos: [D_DM, 'Distributiva: p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)', 'p ∨ ~p ≡ V   ·   V ∧ p ≡ p   ·   ~(~p) ≡ p'],
      alternativas: ['p ∨ q', '~p ∧ q', 'p ∧ ~q', '~p ∨ ~q', 'p ∧ q'], correcta: 'p ∧ q',
      solucion: [{ texto: 'Primero el corchete, con la ley distributiva.', ecuacion: [...fx('~p ∨ (p ∧ ~q) ≡ (~p ∨ p) ∧ (~p ∨ ~q)')] },
        { texto: ['El primer paréntesis es una tautología, y unida con «y» no cambia nada: queda ', ...fx('~p ∨ ~q'), '.'], ecuacion: [...fx('V ∧ (~p ∨ ~q) ≡ ~p ∨ ~q')] },
        { texto: 'Falta la negación de afuera, con De Morgan.', ecuacion: [...fx('~(~p ∨ ~q) ≡ '), F('p ∧ q')] }],
      explica: '**A** niega las partes y deja el «o»; **B** y **C** niegan una sola de las dos partes; **D** olvida la negación de afuera y se queda con el corchete simplificado.',
      respuesta: [{ negrita: 'E' }, ', ', F('p ∧ q')] }),
  ];
  conOrden(EJEMPLOS_LEY);
  leyes.ejemplos = EJEMPLOS_LEY;

  // ====================================================================================================================
  // ---------- Idea 6: todos y alguno ----------
  // Objeto de la primera pantalla: el estante con las cajas listas y dos frases sobre él («Todas…», «Alguna…»).
  // Cambia: cuántas cajas tienen etiqueta y la frase. · Permanece: las seis cajas del estante. · Progresa: la lectura
  // (cuántas tienen etiqueta → la frase es verdadera o falsa). · Se reserva: cómo se niega «todas» (Predice). · Debe
  // verse: una sola caja sin etiqueta hace falsa a «todas», y una sola con etiqueta hace verdadera a «alguna».
  const FRASES6 = { todas: { t: ['Todas las cajas del estante', 'tienen etiqueta.'], corto: '«Todas»', vale: k => k === 6 }, alguna: { t: ['Alguna caja del estante', 'tiene etiqueta.'], corto: '«Alguna»', vale: k => k >= 1 } };
  const estante = (k, o = {}) => cajasE(Array.from({ length: 6 }, (_, i) => Object.assign({ nombre: String(i + 1), etiqueta: o.sin ? i + 1 !== o.sin : i < k }, o.marca && i + 1 === o.sin ? { marca: o.marca } : {})), { porFila: 3 });
  const cuanti = {
    id: 'cuantificadores',
    titulo: 'Todos y alguno',
    pregunta: '¿Cuándo es falsa una frase que habla de todos?',
    temas: ['Cuantificadores'],
    pieza: PZ,
    aprendizaje: '«Para todo» es falso con un solo caso que falle; «existe» es verdadero con uno que cumpla; al negar, se intercambian.',
    actividad: 'Cambiar cuántas cajas de un estante tienen etiqueta y revisar dos frases sobre el estante.',
    // Lee: el estante y las dos frases. No dice cómo se niega ninguna de las dos (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El estante', texto: 'Al final del día, las cajas listas esperan en un estante. Antes de cerrar, la encargada dice: «Todas las cajas del estante tienen etiqueta». Su compañero, más prudente, solo dice: «Alguna caja del estante tiene etiqueta».',
          pieza: PZ, dibujo: fig(estante(6)) },
        { titulo: 'Todas o alguna', texto: 'Las dos frases hablan del mismo estante, pero no piden lo mismo. Una habla de cada una de las cajas, y la otra, de por lo menos una. Para revisarlas hay que mirar el estante entero.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántas cajas del estante tienen etiqueta y elige una de las dos frases. La lectura dice si esa frase es verdadera o falsa para el estante que armaste.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En el estante hay seis cajas. Cambia cuántas tienen etiqueta y elige la frase que quieres revisar.',
      mision: {
        texto: 'Haz que la frase «Alguna caja del estante tiene etiqueta» sea falsa.',
        logrado: v => v.f === 'alguna' && !FRASES6.alguna.vale(v.k),
        bien: ['Listo: ninguna caja tiene etiqueta. Solo así «alguna» es falsa.'],
        pista: 'Elige la frase «Alguna» y quita etiquetas hasta que cambie la lectura.',
      },
      voz: 'Mira cuándo cambia de valor cada frase.',
      leyenda: [{ s: O('etiqueta'), t: 'el rectángulo naranja de cada caja' }],
      controles: [
        { id: 'k', etiqueta: 'Cajas con etiqueta', color: 'c-o', min: 0, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        { id: 'f', etiqueta: 'Frase', opciones: [{ valor: 'todas', texto: 'Todas tienen etiqueta' }, { valor: 'alguna', texto: 'Alguna tiene etiqueta' }], inicio: 'todas' },
      ],
      dibujo: v => fig({ escenas: [nota(...FRASES6[v.f].t), estante(v.k)] }),
      lectura: v => [`${v.k} de 6 con `, O('etiqueta'), `: ${FRASES6[v.f].corto} es `, FRASES6[v.f].vale(v.k) ? 'verdadera' : 'falsa'],
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuál de estas frases es la negación de «Todas las cajas del estante tienen etiqueta»?',
      datos: ['La negación de una frase es verdadera justo cuando la frase es falsa.'],
      voz: 'Piensa en qué estantes hacen falsa a «todas».',
      opciones: [
        { id: 'c', texto: 'Alguna caja no tiene etiqueta', correcta: true },
        { id: 'ninguna', texto: 'Ninguna caja tiene etiqueta', error: 'L-CUAN', siFuera: 'Negar va por buen camino, pero esto pide demasiado. Con 4 de 6 cajas con etiqueta, «todas» es falsa y «ninguna» también: la negación tendría que ser verdadera ahí.' },
        { id: 'alguna', texto: 'Alguna caja tiene etiqueta', error: 'L-CUAN', siFuera: 'Cambiar «todas» por «alguna» está bien, pero falta el «no». Con las 6 cajas con etiqueta, esta frase y «todas» son verdaderas a la vez.' },
        { id: 'una', texto: 'Solo una caja no tiene etiqueta', error: 'LP-UNO', siFuera: 'Con una caja sin etiqueta basta, pero pueden ser más. Con 4 de 6 cajas con etiqueta, «todas» es falsa y «solo una no tiene» también lo es.' },
      ],
      dibujo: fig({ escenas: [nota(...FRASES6.todas.t)] }),
      revelar: fig({ escenas: [nota(...FRASES6.todas.t), estante(0, { sin: 5, marca: { t: 'sin etiqueta', papel: 'seguro' } })] }),
      coincide: 'Coincide: «todas» es falsa apenas a una caja le falta la etiqueta.',
      noCoincide: 'Revisemos: ¿cuántas cajas sin etiqueta hacen falta para que «todas» sea falsa?',
    },
    mira: {
      haz: ['Busca el contraejemplo', 'Escríbelo con símbolos', 'Niega la frase'],
      pieza: PZ,
      datos: { escenas: [nota(...FRASES6.todas.t), estante(0, { sin: 5, marca: { t: 'contraejemplo', papel: 'seguro', desde: 1 } })] },
      voz: 'Para tumbar un «todas» basta un caso.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En este estante, cinco cajas tienen etiqueta y una no. La frase «Todas las cajas tienen etiqueta» es falsa: la caja 5 lo muestra.' },
        { estado: { corte: 1 }, texto: 'Una caja así se llama contraejemplo: un solo caso que no cumple basta para que «todas» sea falsa. Por eso su negación es «alguna caja no tiene etiqueta».' },
        { estado: { corte: 1 }, texto: 'Con símbolos: A es el estante, x ∈ A es una caja cualquiera de A y P(x) dice «x tiene etiqueta». Los cuantificadores son ∀, «para todo», y ∃, «existe».', ecuacion: ['∀x ∈ A: P(x)', SEP, '∃x ∈ A: P(x)'] },
        { estado: { corte: 1 }, texto: 'Al negar, ∀ y ∃ se intercambian y se niega la propiedad. Negar «existe una que cumple» da «para todas, no se cumple»: ninguna cumple.', ecuacion: [NB('~[∀x ∈ A: P(x)]') + ' ≡ ' + NB('∃x ∈ A: ~P(x)'), SEP, NB('~[∃x ∈ A: P(x)]') + ' ≡ ' + NB('∀x ∈ A: ~P(x)')] },
      ],
    },
    regla: {
      texto: 'Con A un conjunto y P(x) una propiedad de sus elementos x: ∀x ∈ A: P(x) («para todo») es F apenas un elemento no cumple, que es un contraejemplo. ∃x ∈ A: P(x) («existe») es V apenas uno cumple. Al negar, ∀ y ∃ se intercambian y se niega la propiedad.',
      ecuacion: [NB('~[∀x ∈ A: P(x)]') + ' ≡ ' + NB('∃x ∈ A: ~P(x)'), SEP, NB('~[∃x ∈ A: P(x)]') + ' ≡ ' + NB('∀x ∈ A: ~P(x)')],
      condicion: 'se dice de qué conjunto son los elementos. La misma frase puede ser verdadera en un conjunto y falsa en otro.',
      voz: 'Para «todos», busca uno que falle.',
      dibujo: fig({ escenas: [estante(0, { sin: 5 })], nota: ['∀x ∈ A: P(x) es F: la caja 5 no cumple', '∃x ∈ A: P(x) es V: la caja 1 cumple'] }),
    },
    // En el mundo (docs/teoria.md, 4k): los números de Fermat. Fermat creyó (hacia 1640) que todos los números 2^(2ⁿ) + 1
    // son primos, por los cinco primeros (3, 5, 17, 257, 65 537); Euler mostró en 1732 que el sexto, 4 294 967 297, se divide
    // entre 641 (641 × 6 700 417 = 4 294 967 297, comprobado al cargar). Fuente: Euler, E26; MacTutor. No se abrió la fuente
    // primaria en esta sesión: es un hecho de manual, anotado en «Decisiones» de la propuesta.
    mundo: {
      hecho: 'Un solo número tumbó una idea de Fermat',
      parrafos: [
        'En el siglo XVII, Pierre de Fermat calculó los números 3, 5, 17, 257 y 65 537, que salen de sumar 1 a ciertas potencias de 2, y vio que los cinco son primos. Creyó que todos los números de esa lista lo serían.',
        'Casi cien años después, en 1732, Leonhard Euler revisó el siguiente número de la lista, 4 294 967 297, y encontró que se divide exacto entre 641. Después de él se revisaron muchos más números de la lista, y no apareció ningún otro primo.',
      ],
      pregunta: {
        texto: '¿Qué le hace el número 4 294 967 297 a la frase «todos los números de la lista son primos»?',
        opciones: [
          { id: 'c', texto: 'Es un contraejemplo: basta para que sea falsa', correcta: true },
          { id: 'exc', texto: 'Es una excepción: la frase sigue siendo verdadera', error: 'L-MUE', siFuera: 'Cinco casos a favor pesan, cierto. Pero la frase decía «todos»: con un solo número que no cumple, ya no es verdadera.' },
          { id: 'mas', texto: 'No alcanza: harían falta más números que fallen', error: 'LP-UNO', siFuera: 'Buscar más casos sirve para otras preguntas. Pero un «para todo» es falso apenas un elemento no cumple la propiedad: con uno basta.' },
        ],
        porque: '«Para todo» es falso apenas un elemento no cumple la propiedad. Ese número no es primo, porque se divide entre 641: es un contraejemplo.',
      },
      fuente: 'L. Euler (1732), «Observationes de theoremate quodam Fermatiano» (E26); O’Connor y Robertson, MacTutor.',
    },
    ejemplos: null,
    resuelve: resuelveDe('cuantificadores'),
    // Ahora tú, por tipos (semilla % 3): 0 hallar el contraejemplo de un «para todo» · 1 negar una frase o una proposición
    // con cuantificador · 2 los valores de tres proposiciones con ∀ y ∃ sobre un conjunto (nivel de examen).
    ahoraTu: ahoraDe('cuantificadores', '¿Habla de todos o de alguno?'),
  };

  // ---------- Ejemplos resueltos de «Todos y alguno» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/ejemplos.py.
  // 1 → V · 2 → V · 3 → 9 · 4 → F · 5 → «Existe…» · 6 → «Algún alumno… no entregó» · 7 → «Ninguna lancha…» ·
  // 8 → ∃x ∈ A: x² ≤ 10 · 9 → V · 10 → V y F · 11 → F, V, F (C) · 12 → ∀x ∈ A: x + 2 ≤ 7 (E) · 13 → A · 14 → 2 (B) · 15 → 6 (D).
  const primo = x => x > 1 && Array.from({ length: Math.max(0, x - 2) }, (_, k) => k + 2).every(d => x % d);
  comprobar('ejemplos de la idea 6', [[[2, 4, 6, 8].every(x => x % 2 === 0), true], [[1, 3, 5, 8].some(x => x % 2 === 0), true], [[3, 5, 7, 9].filter(x => !primo(x)).join(), '9'], [[1, 2, 3].some(x => x > 5), false],
    [[1, 2, 3, 4].filter(x => 3 * x - 2 === 7).join(), '3'], [[3, 4, 5].every(x => 2 * x > 5), true], [[2, 3, 4].filter(x => !(2 * x > 5)).join(), '2'],
    [[1, 2, 3, 4, 5].filter(x => !(x + 3 < 8)).join(), '5'], [[1, 2, 3, 4, 5].filter(x => x * x === 16).join(), '4'], [[1, 2, 3, 4, 5].filter(x => !primo(x)).join(), '1,4'],
    [[[2, 3, 5, 7].every(primo), [2, 3, 5, 7].some(x => x % 2 === 0), [2, 3, 5, 7].every(x => x % 2 === 1), [2, 3, 5, 7].some(x => x > 7)].filter(Boolean).length, 2],
    [[1, 3, 4, 6, 8].filter(x => x % 2 === 0 && x % 4 !== 0).join(), '6'], [641 * 6700417, 4294967297], [[3, 5, 17, 257, 65537].every(primo), true]]);
  const D_NEGF = 'La negación de una frase es verdadera justo cuando la frase es falsa.';
  const EJEMPLOS_CUA = [
    ejemplo({ nivel: 1, titulo: 'Para todo',
      enunciado: 'Sea A = {2; 4; 6; 8}. ¿Es V o F la proposición «∀x ∈ A: x es par»?',
      datos: [D_TODO],
      solucion: [{ texto: 'Se revisa cada elemento de A: 2, 4, 6 y 8 son pares. Ninguno falla.' }],
      respuesta: [F('V')] }),
    ejemplo({ nivel: 1, titulo: 'Existe',
      enunciado: 'Sea A = {1; 3; 5; 8}. ¿Es V o F la proposición «∃x ∈ A: x es par»?',
      datos: [D_EXISTE],
      solucion: [{ texto: 'Basta un elemento que cumpla, y el 8 es par. No importa que los otros tres sean impares.' }],
      respuesta: [F('V')] }),
    ejemplo({ nivel: 1, titulo: 'Hallar el contraejemplo',
      enunciado: 'Sea A = {3; 5; 7; 9}. La proposición «∀x ∈ A: x es primo» es falsa. ¿Cuál es su contraejemplo?',
      datos: [D_TODO, D_CONTRA, 'Número primo: mayor que 1, y solo se divide exacto entre 1 y entre él mismo.'],
      solucion: [{ texto: '3, 5 y 7 son primos. El 9 no lo es, porque se divide exacto entre 3: es el elemento que no cumple.' }],
      respuesta: [F('x = 9')] }),
    ejemplo({ nivel: 1, titulo: 'Ninguno cumple',
      enunciado: 'Sea A = {1; 2; 3}. ¿Es V o F la proposición «∃x ∈ A: x > 5»?',
      datos: [D_EXISTE],
      solucion: [{ texto: 'Se busca un elemento de A mayor que 5. El más grande es 3: ninguno cumple.' }],
      respuesta: [F('F')] }),
    ejemplo({ nivel: 1, titulo: 'Leer los símbolos',
      enunciado: 'Escribe con palabras la proposición «∃x ∈ A: x + 1 = 4».',
      datos: [D_EXISTE],
      solucion: [{ texto: '∃ se lee «existe», y x ∈ A dice que x es un elemento del conjunto A. Después de los dos puntos va la propiedad.' }],
      respuesta: [F('«Existe un elemento x de A que cumple x + 1 = 4»')] }),
    ejemplo({ nivel: 2, titulo: 'Negar un «todos»',
      enunciado: 'Escribe la negación de «Todos los alumnos del salón entregaron la tarea».',
      datos: [D_NEGF, D_NEGQ],
      solucion: [{ texto: 'La frase es falsa apenas un alumno no entregó. Al negar, «todos» cambia a «algún» y se niega lo que se dice.', ecuacion: [NB('~[∀x ∈ A: P(x)]') + ' ≡ ' + NB('∃x ∈ A: ~P(x)')] }],
      respuesta: [F('«Algún alumno del salón no entregó la tarea»')] }),
    ejemplo({ nivel: 2, titulo: 'Negar un «alguna»',
      enunciado: 'Escribe la negación de «Alguna lancha del muelle sale hoy».',
      datos: [D_NEGF, D_NEGQ],
      solucion: [{ texto: 'La frase solo es falsa cuando no sale ninguna. Al negar, «alguna» cambia a «todas» y se niega lo que se dice: cada lancha del muelle no sale hoy, es decir, no sale ninguna.', ecuacion: [NB('~[∃x ∈ A: P(x)]') + ' ≡ ' + NB('∀x ∈ A: ~P(x)')] }],
      respuesta: [F('«Ninguna lancha del muelle sale hoy»')] }),
    ejemplo({ nivel: 2, titulo: 'Negar con símbolos',
      enunciado: 'Escribe la negación de «∀x ∈ A: x² > 10».',
      datos: [D_NEGQ, D_TRICO],
      solucion: [{ texto: 'El cuantificador ∀ cambia a ∃, y la propiedad se niega: lo contrario de «mayor que 10» es «menor o igual que 10».', ecuacion: [F('∃x ∈ A: x² ≤ 10')] }],
      respuesta: [F('∃x ∈ A: x² ≤ 10')] }),
    ejemplo({ nivel: 2, titulo: 'Una ecuación en un conjunto',
      enunciado: 'Sea A = {1; 2; 3; 4}. ¿Es V o F la proposición «∃x ∈ A: 3x − 2 = 7»?',
      datos: [D_EXISTE],
      solucion: [{ texto: 'Se resuelve la ecuación: 3x vale 9, así que x vale 3.', ecuacion: ['3 × 3 − 2 = 7'] },
        { texto: 'El 3 es un elemento de A: existe un x que cumple.' }],
      respuesta: [F('V')] }),
    ejemplo({ nivel: 2, titulo: 'La misma frase, otro conjunto',
      enunciado: 'La proposición «∀x ∈ A: 2x > 5», ¿es V o F con A = {3; 4; 5}? ¿Y con A = {2; 3; 4}?',
      datos: [D_TODO],
      solucion: [{ texto: 'Con A = {3; 4; 5}, el menor doble ya pasa de 5: todos cumplen.', ecuacion: ['2 × 3 = 6'] },
        { texto: 'Con A = {2; 3; 4}, el 2 no cumple: es un contraejemplo.', ecuacion: ['2 × 2 = 4'] }],
      respuesta: [F('V'), ' con el primero y ', F('F'), ' con el segundo'] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, E, A, B, D.
    ejemplo({ nivel: 3, titulo: 'Tres proposiciones',
      enunciado: ['Sea A = {1; 2; 3; 4; 5}.   ', NB('I. ∀x ∈ A: x + 3 < 8'), '   ', NB('II. ∃x ∈ A: x² = 16'), '   ', NB('III. ∀x ∈ A: x es primo.'), '   Halla los valores de I, II y III, en ese orden.'],
      datos: [D_TODO, D_EXISTE, 'Número primo: mayor que 1, y solo se divide exacto entre 1 y entre él mismo.'],
      alternativas: ['V, V, F', 'F, F, F', 'F, V, F', 'V, V, V', 'F, V, V'], correcta: 'F, V, F',
      solucion: [{ texto: 'En I, el 5 es un contraejemplo: su suma no es menor que 8. En II, el 4 cumple.', ecuacion: ['5 + 3 = 8', SEP, '4² = 16'] },
        { texto: 'En III, el 1 no es primo, y el 4 tampoco: con uno bastaba.', ecuacion: [F('F, V, F')] }],
      explica: '**A** no prueba el 5 en I: V, V, F; **B** pide en II que todos cumplan: F, F, F; **D** junta el error de **A** con tomar el 1 y el 4 por primos: V, V, V; **E** da por verdadera III: F, V, V.',
      respuesta: [{ negrita: 'C' }, ', ', F('F, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'La negación de un «existe»',
      enunciado: '¿Cuál es la negación de «∃x ∈ A: x + 2 > 7»?',
      datos: [D_NEGQ, D_TRICO],
      alternativas: ['∃x ∈ A: x + 2 ≤ 7', '∀x ∈ A: x + 2 > 7', '∀x ∈ A: x + 2 < 7', '∃x ∈ A: x + 2 < 7', '∀x ∈ A: x + 2 ≤ 7'], correcta: '∀x ∈ A: x + 2 ≤ 7',
      solucion: [{ texto: '«Existe» es falsa solo cuando ningún elemento cumple: todos cumplen lo contrario. ∃ cambia a ∀ y «>» cambia a «≤».', ecuacion: [F('∀x ∈ A: x + 2 ≤ 7')] }],
      explica: '**A** niega la propiedad y deja el ∃; **B** cambia el cuantificador y no niega la propiedad; **C** cambia las dos cosas, pero con «<» deja fuera el caso en que la suma es justo 7; **D** junta los errores de **A** y de **C**.',
      respuesta: [{ negrita: 'E' }, ', ', F('∀x ∈ A: x + 2 ≤ 7')] }),
    ejemplo({ nivel: 3, titulo: 'Negar un «ningún»',
      enunciado: '¿Cuál es la negación de «Ningún bus de la mañana llega tarde»?',
      datos: [D_NEGF, D_NEGQ],
      alternativas: ['Algún bus de la mañana llega tarde', 'Todos los buses de la mañana llegan tarde', 'Algún bus de la mañana no llega tarde', 'Ningún bus de la mañana llega a tiempo', 'Todos los buses de la mañana llegan a tiempo'], correcta: 'Algún bus de la mañana llega tarde',
      solucion: [{ texto: '«Ningún bus llega tarde» dice que todos cumplen «no llega tarde». Es falsa apenas un bus llega tarde.', ecuacion: ['~[∀x ∈ A: ~P(x)] ≡ ∃x ∈ A: P(x)'] }],
      explica: '**B** pide demasiado: si solo un bus llega tarde, la frase es falsa y **B** también; **C** puede ser verdadera junto con la frase; **D** dice lo mismo que **B** con otras palabras, y pide lo mismo de más; **E** dice lo mismo que la frase, no lo contrario.',
      respuesta: [{ negrita: 'A' }, ', ', F('«Algún bus de la mañana llega tarde»')] }),
    ejemplo({ nivel: 3, titulo: 'Cuántas son verdaderas',
      enunciado: ['Sea A = {2; 3; 5; 7}.   ', NB('I. ∀x ∈ A: x es primo'), '   ', NB('II. ∃x ∈ A: x es par'), '   ', NB('III. ∀x ∈ A: x es impar'), '   ', NB('IV. ∃x ∈ A: x > 7.'), '   ¿Cuántas son verdaderas?'],
      datos: [D_TODO, D_EXISTE],
      alternativas: ['1', '2', '3', '4', '0'], correcta: '2',
      solucion: [{ texto: 'I es V: los cuatro son primos. II es V: el 2 es par.' },
        { texto: 'III es F: el 2 es su contraejemplo. IV es F: ningún elemento es mayor que 7.', ecuacion: ['I y II: ', F('2')] }],
      explica: '**A** descarta II porque solo un elemento es par, pero con uno basta: 1; **C** acepta III porque tres de cuatro son impares: 3; **D** acepta además IV, tomando el 7 como mayor que 7: 4; **E** no acepta ninguna.',
      respuesta: [{ negrita: 'B' }, ', ', F('2')] }),
    ejemplo({ nivel: 3, titulo: 'Un «para todo» con condicional',
      enunciado: 'Sea A = {1; 3; 4; 6; 8}. ¿Cuál es un contraejemplo de «∀x ∈ A: si x es par, entonces x es múltiplo de 4»?',
      datos: [D_CONTRA, D_SI],
      alternativas: ['1', '3', '4', '6', '8'], correcta: '6',
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F: se busca un elemento par que no sea múltiplo de 4.' },
        { texto: 'Los pares de A son 4, 6 y 8. El 4 y el 8 son múltiplos de 4; el 6 no.', ecuacion: [F('x = 6')] }],
      explica: '**A** y **B** son impares: el antecedente es F y el condicional se cumple; **C** y **E** son pares y múltiplos de 4: cumplen el condicional.',
      respuesta: [{ negrita: 'D' }, ', ', F('x = 6')] }),
  ];
  cuanti.ejemplos = EJEMPLOS_CUA;

  const IDEAS = [proposicion, conectivos, condicional, tablas, leyes, cuanti];

  // ====================================================================================================================
  const GLOSARIO = [
    // Idea 1
    { termino: 'proposición', formas: ['proposiciones', 'proposición'], def: 'Enunciado que afirma algo y por eso es verdadero o es falso, nunca las dos cosas.',
      simple: 'Una frase que afirma algo que se puede revisar.',
      ejemplos: ['«La caja tiene etiqueta» lo es.', '«9 es par» lo es, y es falsa.', '«¿Qué hora es?» no lo es.'] },
    { termino: 'valor de verdad', formas: ['valores de verdad', 'valor de verdad'], def: 'Lo que le toca a una proposición según se cumpla o no lo que afirma: verdadero (V) o falso (F).',
      simple: 'Si lo que dice la frase se cumple o no.',
      ejemplos: ['«7 es primo» vale V.', '«Un año tiene 14 meses» vale F.', 'Una pregunta no tiene ninguno.'] },
    { termino: 'negación', simbolo: '~', formas: ['negaciones', 'negación'], def: 'La proposición ~p, «no p»: afirma lo contrario de p y tiene el valor de verdad contrario.',
      simple: 'Decir que no pasa lo que la frase decía.',
      ejemplos: ['De «llueve», «no llueve».', 'Si p es V, ~p es F.', 'Negar dos veces devuelve el valor del comienzo.'] },
    { termino: 'enunciado abierto', formas: ['enunciados abiertos', 'enunciado abierto'], def: 'Frase que no dice de quién o de qué número habla: sin ese dato no es V ni F.',
      simple: 'Una frase a la que le falta decir de qué habla.',
      ejemplos: ['«x + 2 = 5», sin saber x.', '«Él vive en Juliaca», sin saber quién.', 'Con x = 3, «x + 2 = 5» ya es una proposición.'] },
    // Idea 2
    { termino: 'conectivo', formas: ['conectivos', 'conectivo'], def: 'Palabra o signo que une proposiciones para formar otra: «y» (∧), «o» (∨), «o… o…» (Δ).',
      simple: 'La palabra que junta dos frases en una.',
      ejemplos: ['En «llueve y hace frío», es «y».', 'En «voy en bus o en combi», es «o».', 'El «no» (~) cambia una sola proposición.'] },
    { termino: 'conjunción', simbolo: '∧', formas: ['conjunciones', 'conjunción'], def: 'La proposición p ∧ q, «p y q»: es V solo cuando p y q son V.',
      simple: 'Dos frases unidas con «y»: tienen que cumplirse las dos.',
      ejemplos: ['«Tiene etiqueta y sello».', 'V ∧ F da F.', '«Pero» y «aunque» también afirman las dos partes.'] },
    { termino: 'disyunción', simbolo: '∨', formas: ['disyunciones', 'disyunción'], def: 'La proposición p ∨ q, «p o q»: es F solo cuando p y q son F.',
      simple: 'Dos frases unidas con «o»: tiene que cumplirse alguna.',
      ejemplos: ['«Tiene etiqueta o sello».', 'F ∨ V da V.', 'F ∨ F da F.'] },
    { termino: 'disyunción exclusiva', simbolo: 'Δ', formas: ['disyunciones exclusivas', 'disyunción exclusiva'], def: 'La proposición p Δ q, «o p o q»: es V solo cuando p y q tienen valores distintos.',
      simple: 'Un «o» que pide una sola de las dos.',
      ejemplos: ['«O viajas hoy o viajas mañana».', 'V Δ F da V.', 'F Δ F da F.'] },
    { termino: 'fórmula', formas: ['fórmulas', 'fórmula'], def: 'Una proposición escrita con letras, conectivos y paréntesis, como (p ∨ q) ∧ ~r.',
      ejemplos: ['p ∧ q es una.', '~p también.', 'Los paréntesis dicen qué se resuelve primero.'] },
    // Idea 3
    { termino: 'condicional', simbolo: '→', formas: ['condicionales', 'condicional'], def: 'La proposición p → q, «si p, entonces q»: es F solo cuando p es V y q es F.',
      simple: 'Una frase con «si… entonces…».',
      ejemplos: ['«Si llueve, entonces me mojo».', 'V → F da F.', 'F → F da V.'] },
    { termino: 'antecedente', local: true, formas: ['antecedentes', 'antecedente'], def: 'La primera parte de un condicional: la condición, que va a la izquierda de la flecha.',
      simple: 'Lo que va después del «si».',
      ejemplos: ['En «si llueve, me mojo», es «llueve».', 'En p → q, es p.', 'En «q, ya que p», es p.'] },
    { termino: 'consecuente', local: true, formas: ['consecuentes', 'consecuente'], def: 'La segunda parte de un condicional: lo que va a la derecha de la flecha.',
      simple: 'Lo que va después del «entonces».',
      ejemplos: ['En «si llueve, me mojo», es «me mojo».', 'En p → q, es q.', 'En q → p, es p.'] },
    { termino: 'bicondicional', simbolo: '↔', formas: ['bicondicionales', 'bicondicional'], def: 'La proposición p ↔ q, «p si y solo si q»: es V cuando p y q valen lo mismo.',
      simple: 'Una frase con «si y solo si»: vale en los dos sentidos.',
      ejemplos: ['V ↔ V da V.', 'F ↔ F da V.', 'V ↔ F da F.'] },
    { termino: 'recíproca', formas: ['recíprocas', 'recíproca'], def: 'El condicional con sus partes cambiadas de lugar: de p → q se pasa a q → p.',
      ejemplos: ['De «si llueve, me mojo», «si me mojo, llueve».', 'Con p = V y q = F: p → q es F y q → p es V.', 'No es equivalente al condicional.'] },
    // Idea 4
    { termino: 'tabla de verdad', formas: ['tablas de verdad', 'tabla de verdad'], def: 'La lista de todos los casos de una fórmula, uno por fila, con su valor en cada uno.',
      simple: 'La lista de todos los casos posibles, con su resultado.',
      ejemplos: ['Con p sola tiene 2 filas.', 'Con p y q tiene 4 filas.', 'Sus filas van en orden: V V, V F, F V, F F.'] },
    { termino: 'tautología', formas: ['tautologías', 'tautología'], def: 'Fórmula que es V en todas las filas de su tabla.',
      simple: 'Una frase que se cumple pase lo que pase.',
      ejemplos: ['p ∨ ~p.', '«Llueve o no llueve».', '(p ∧ q) → p.'] },
    { termino: 'contradicción', formas: ['contradicciones', 'contradicción'], def: 'Fórmula que es F en todas las filas de su tabla.',
      simple: 'Una frase que no se cumple en ningún caso.',
      ejemplos: ['p ∧ ~p.', '«Llueve y no llueve».', 'Su negación es una tautología.'] },
    { termino: 'contingencia', formas: ['contingencias', 'contingencia'], def: 'Fórmula que es V en unas filas de su tabla y F en otras.',
      simple: 'Una frase que a veces se cumple y a veces no.',
      ejemplos: ['p → q.', 'p ∧ q.', 'La mayoría de las fórmulas lo son.'] },
    // Idea 5
    { termino: 'equivalentes', simbolo: '≡', formas: ['fórmulas equivalentes', 'equivalentes', 'equivalente'], def: 'Se dice de dos fórmulas que tienen el mismo valor en todas las filas de su tabla.',
      simple: 'Dos frases que dicen lo mismo con otras palabras.',
      ejemplos: ['p → q y ~p ∨ q.', 'p ∧ q y q ∧ p.', 'p → q y q → p no lo son.'] },
    { termino: 'leyes de De Morgan', formas: ['leyes de De Morgan', 'ley de De Morgan', 'De Morgan'], def: 'Al negar un «y» o un «o», se niega cada parte y el conectivo cambia por el otro.',
      simple: 'La manera de negar una frase con «y» o con «o».',
      ejemplos: ['~(p ∨ q) ≡ ~p ∧ ~q.', 'Negar «canta y baila»: «no canta o no baila».', 'Negar «canta o baila»: «no canta y no baila».'] },
    { termino: 'contrarrecíproca', formas: ['contrarrecíprocas', 'contrarrecíproca'], def: 'De p → q, el condicional ~q → ~p: partes cambiadas de lugar y negadas.',
      simple: 'El mismo «si… entonces…», dicho al revés y con «no».',
      ejemplos: ['De «si llueve, me mojo», «si no me mojo, no llueve».', 'Tiene la misma tabla que p → q.', 'No es la recíproca, q → p.'] },
    // Idea 6
    { termino: 'cuantificador', formas: ['cuantificadores', 'cuantificador'], def: 'Signo que dice de cuántos elementos se habla: ∀, «para todo», o ∃, «existe al menos uno».',
      simple: 'La palabra que dice si se habla de todos o de alguno.',
      ejemplos: ['«Todos los buses salen a su hora».', '«Algún bus sale a su hora».', '«Ningún» es «todos… no».'] },
    { termino: 'contraejemplo', local: true, formas: ['contraejemplos', 'contraejemplo'], def: 'Un elemento que no cumple la propiedad: basta uno para que una proposición con «para todo» sea falsa.',
      simple: 'Un caso que muestra que «todos» no se cumple.',
      ejemplos: ['El 15, para «todo impar es primo».', 'El 2, para «todo primo es impar».', 'Tiene que ser un elemento del conjunto.'] },
    { termino: 'elemento', formas: ['elementos', 'elemento'], def: 'Cada cosa que forma un conjunto; x ∈ A dice que x es una de las de A.',
      simple: 'Cada cosa de un grupo.',
      ejemplos: ['El 3 lo es de {1; 2; 3}.', 'Cada caja lo es del estante.', '5 no lo es de {1; 2; 3}.'] },
  ];

  return {
    unidad: 'aritmetica.logica-proposicional',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/logica-practica/motor.js', '/nucleo/kit/piezas/arit-encomienda.js', '/app/sala/holo-tienda.js', '/app/sala/holo-oficina.js', '/contenido/escenas/aritmetica/logica-proposicional.js'],
    letras: {
      p: 'una proposición', q: 'otra proposición', r: 'una tercera proposición', s: 'una cuarta proposición',
      V: 'verdadero', F: 'falso',
      n: 'el número de proposiciones distintas de una fórmula',
      x: 'un elemento cualquiera de un conjunto',
      A: 'un conjunto: de cajas en el estante, de números en los ejemplos',
      P: 'una propiedad: P(x) dice que x la cumple',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Los argumentos se estudiaban desde la Antigüedad, pero sin un cálculo de símbolos. En 1854, George Boole publicó Las leyes del pensamiento y trató las condiciones compuestas con reglas explícitas, parecidas a las del álgebra. La idea que retomamos es suya: revisar todas las posibilidades en vez de aceptar una conclusión porque suena bien. Las letras y tablas de hoy son una presentación moderna.',
      pregunta: '¿Cómo sabrías que una regla funciona en todos los casos?',
      fuente: { titulo: 'O’Connor y Robertson, George Boole — MacTutor, Universidad de St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Boole/' },
    },
    ideas: IDEAS,
  };
});
