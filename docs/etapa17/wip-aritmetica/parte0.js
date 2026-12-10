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
    return { escena: 'tabla', fila: o.fila, columnas: [...ls.map(l => ({ t: l, papel: papelDe(l) })), ...formulas.map(t => ({ t }))],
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
  const D_CLASES = 'Tautología: V en todas las filas. Contradicción: F en todas. Contingencia: V en unas y F en otras.';
  const D_EQ = 'Dos fórmulas son equivalentes (≡) si tienen el mismo valor en todas las filas.';
  const D_DM = 'De Morgan: ~(p ∧ q) ≡ ~p ∨ ~q   ·   ~(p ∨ q) ≡ ~p ∧ ~q';
  const D_CONDO = 'Condicional: p → q ≡ ~p ∨ q';
  const D_TODO = '∀x ∈ A: «para todo elemento x del conjunto A».';
  const D_EXISTE = '∃x ∈ A: «existe al menos un elemento x del conjunto A».';
  const D_CONTRA = 'Contraejemplo de «para todo»: un elemento de A que no cumple la propiedad.';
  const D_NEGQ = 'Al negar, ∀ y ∃ se intercambian y se niega la propiedad.';

