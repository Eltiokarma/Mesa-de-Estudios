/*
 * Teoría de «Conjuntos» (aritmetica.conjuntos). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 18 del plan de calidad (docs/plan-calidad.md §7), segunda unidad de la rama «Lógica y conjuntos» de aritmética.
 * Propuesta: docs/etapa18/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: la feria del colegio. Lo que se cuenta son elementos distintos, cada uno una sola vez.
 *   1. pertenencia «Elementos, pertenencia y cardinal» (la tómbola) · 2. potencia «Inclusión y conjunto potencia» (las
 *   loncheras del quiosco) · 3. operaciones «Operaciones con conjuntos» (los premios de la tómbola) · 4. conteo «Contar con
 *   dos conjuntos» (las credenciales del aula) · 5. tres-grupos «Tres conjuntos en el diagrama» (los tres talleres) ·
 *   6. cartesiano «Pares ordenados y producto cartesiano» (la carta del comedor).
 * pertenencia, potencia, operaciones, conteo y cartesiano conservan su id con otra Predice; tres-grupos es nueva.
 * Avance: bloque CJ en nucleo/avance.js (prediccionCJ, estudiadaCJ). Qué agrega frente a algebra.logica-y-conjuntos: el
 * cardinal, el conteo por regiones con dos y tres conjuntos, el diagrama de Carroll y el producto cartesiano.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Notación (la de Lógica proposicional, que esta unidad pide; una sola en toda la unidad): elementos separados por punto
 * y coma, {3; 6; 9}; pares (a; b); ∈, ∉; ⊂ (admite la igualdad); ∪, ∩, A − B, A′ (complemento), A Δ B; ∅; n(A) el
 * cardinal; P(A) el conjunto potencia; «/» se lee «tal que»; ℕ = {0; 1; 2; …}; ℤ los enteros.
 * Colores (molde §5b, un color fijo por conjunto; la pieza arit-feria fija las formas de sus marcas):
 *   o naranja ... el conjunto A (cuadrado en las marcas)
 *   i turquesa .. el conjunto B (círculo)
 *   h carmín .... el conjunto C (triángulo), como en la mesa 3D
 *   f violeta ... lo que se pide y su resultado; en las figuras, la zona de una operación o lo hallado
 *   tinta ....... U, x, las cuentas y los números de las regiones. Sin verde.
 * Las cuentas las hace el código (regla 1): el motor de la práctica (plantillas/conjuntos-practica/motor.js) en «Así se
 * resuelve» y «Ahora tú», y las funciones de aquí (uni, inter, dif, zonas, regiones3) en el juego, Mira y los ejemplos.
 * Errores: CJ-* de docs/investigacion/etapas-17-20/aritmetica.conjuntos.md (por verificar: parciales o hipótesis) y CJX-*
 * (hipótesis de esta unidad). Laboratorio: la mesa 3D de la Mesa 8 (espacio-3d, sin cambios) y «Conteo con universo».
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: decir qué elementos tiene un conjunto, escrito por lista o por propiedad, y contarlos sin repetir.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: escribe un conjunto por extensión, dice si x ∈ A y halla n(A).
 *   Orden de atención: 1.º el letrero con la propiedad · 2.º las bolillas pintadas · 3.º la lectura (∈ o ∉, y n(A)).
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «si un número sale dos veces, ¿cuenta dos veces?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/conjuntos-practica/motor.js')) : fabrica(root.Kit, root.MotorConjuntosPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const FE = 'arit-feria', VE = 'arit-venn', TA = 'arit-tabla';
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su conjunto (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // A
  const I = t => ({ v: 'c-i', t: String(t) });   // B
  const H = t => ({ v: 'c-h', t: String(t) });   // C
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const A = O('A'), B = I('B'), C = H('C');
  // Lo que arma el motor trae sus letras con claves propias (A, B, C, X): aquí toman su color.
  const COLOR = { A: 'c-o', B: 'c-i', C: 'c-h', X: 'c-f' };
  const col = x => (Array.isArray(x) ? x.map(col) : x && typeof x === 'object' && COLOR[x.v] ? { v: COLOR[x.v], t: x.t } : x);
  // Pinta A, B y C dentro de un texto corto («n(A ∩ B)»), con espacios duros para que no se parta.
  const pinta = t => String(t).replace(/ /g, '\u00a0').split(/([ABC])/).filter(x => x !== '').map(x => (x === 'A' ? A : x === 'B' ? B : x === 'C' ? C : x));
  // Una fórmula larga se parte solo antes de un =, + o − que está fuera de paréntesis y llaves: cada término queda
  // entero (pinta le pone espacios duros) y el operador se pega al término que sigue.
  function formula(t) {
    const trozos = []; let hondo = 0, cur = '';
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if ('({['.includes(ch)) hondo++; else if (')}]'.includes(ch)) hondo--;
      if (!hondo && ch === ' ' && '=+−'.includes(t[i + 1]) && t[i + 2] === ' ') { trozos.push(cur); cur = t[i + 1]; i += 2; cur += ' '; continue; }
      cur += ch;
    }
    trozos.push(cur);
    return trozos.flatMap((x, k) => (k ? [' ', ...pinta(x)] : pinta(x)));
  }
  const n = (...xs) => ['n(', ...xs, ')'];
  const { llaves, orden, uni, inter, dif, simd } = M;
  const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
  // ---- Figuras ----
  const feria = (datos, estado = {}) => ({ pieza: FE, datos, estado });
  // Diagrama de dos conjuntos: con elementos (desde los conjuntos) o con cuántos hay en cada región.
  function zonas(Ae, Be, Ue) {
    const reg = { A: [], AB: [], B: [], '': [] };
    for (const x of Ue) reg[(Ae.includes(x) ? 'A' : '') + (Be.includes(x) ? 'B' : '')].push(x);
    const out = {};
    for (const z in reg) if (reg[z].length) out[z] = reg[z].join('; ');
    return out;
  }
  const venn = (regiones, o = {}) => ({ pieza: VE, datos: Object.assign({ universo: 'U', conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }], regiones, colorResalta: 'f' }, o.datos || {}), estado: o.estado || {} });
  const venn3 = (regiones, o = {}) => ({ pieza: VE, datos: Object.assign({ universo: 'U', conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }, { nombre: 'C', color: 'h' }], regiones, colorResalta: 'f' }, o.datos || {}), estado: o.estado || {} });
  // Las ocho regiones de tres conjuntos desde los datos con centro (a, b, c: solo uno; ab, ac, bc: solo dos; abc).
  const reg3 = r => ({ A: String(r.a), B: String(r.b), C: String(r.c), AB: String(r.ab), AC: String(r.ac), BC: String(r.bc), ABC: String(r.abc), ...(r.fuera !== undefined ? { '': `ninguno: ${r.fuera}` } : {}) });
  // Un ejemplo: con alternativas (nivel 3), la correcta va en la posición pedida y el resuelto nombra cada incorrecta por
  // su letra (otras: [[texto, por qué]]).
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.otras) {
      const al = o.otras.map(x => x[0]);
      al.splice(o.pos, 0, o.correcta);
      if (new Set(al).size !== al.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      // Las cuatro alternativas incorrectas se explican en una sola línea: «A …; B …; D …, y E …».
      const letra = k => 'ABCDE'[k], explica = [];
      o.otras.forEach((x, k) => {
        if (k) explica.push(k === o.otras.length - 1 ? ', y ' : '; ');
        // «La opción B…; la C…»: así la letra de la alternativa no se confunde con los conjuntos A, B y C.
        explica.push(k ? 'la ' : 'La opción ', { negrita: letra(k < o.pos ? k : k + 1) }, ` ${x[1].replace(/\.$/, '')}`);
      });
      explica.push('.');
      z.alternativas = al;
      z.solucion = o.solucion.concat([{ texto: explica }]);
      z.respuesta = [{ negrita: letra(o.pos) }, ', ', ...(o.respuesta || [F(o.correcta)])];
    }
    return z;
  }
  // Comprobaciones al cargar: cada par [calculado, escrito] tiene que coincidir.
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (String(a) !== String(b)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  // ---- «Así se resuelve» y «Ahora tú»: los arma el motor de la práctica, por tipos (semilla % 3: nivel 1, 2 y 3) ----
  const partes = x => (Array.isArray(x) ? x : [x]);
  // Los problemas de tres conjuntos dados por regiones llevan su diagrama.
  const dibujoDe = o => (o._datos && o._datos.tipo === 'regiones' ? venn3(reg3(o._datos.r)) : undefined);
  function resuelveDe(idea, pieza) {
    const tipos = M.TIPOS_POR_IDEA[idea];
    return { pieza, generar(s) {
      const tipo = tipos[s % tipos.length], o = M.construir(tipo, M.crear(`${idea}|resuelve|${s}`), 'resuelve');
      const d0 = dibujoDe(o), c = { enunciado: col([...(d0 && o.enunciadoCorto || o.enunciado), ' ', ...o.pregunta]), datos: o.datos,
        pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: col(partes(p.texto)) }, p.ecuacion ? { ecuacion: col(p.ecuacion) } : {})), respuesta: col(o.respuesta) };
      const d = dibujoDe(o);
      if (d) c.dibujo = d;
      return c;
    } };
  }
  // Lo que pide un problema dentro de su tipo («solo A», «la unión», A − B…), si el tipo tiene variantes.
  const pedido = o => { const d = o._datos || {}; return d.pide || d.forma || d.op || d.expr || null; };
  function ahoraDe(idea, voz, pieza) {
    const tipos = M.TIPOS_POR_IDEA[idea];
    return { pieza, voz, generar(s) {
      const tipo = tipos[s % tipos.length];
      let o = M.construir(tipo, M.crear(`${idea}|ahora|${s}`), 'ahoraTu');
      // «Ahora tú» no repite la pregunta de «Así se resuelve» con otros números (lector en frío, 23 dic): si el tipo tiene
      // variantes y salió la misma del resuelto de esa semilla, se toma otro caso hasta que pida otra cosa.
      const visto = pedido(M.construir(tipo, M.crear(`${idea}|resuelve|${s}`), 'resuelve'));
      for (let k = 1; visto && pedido(o) === visto && k <= 20; k++) o = M.construir(tipo, M.crear(`${idea}|ahora|${s}|${k}`), 'ahoraTu');
      const regla = o.pasos.find(p => p.tipo === 'regla'), cuentas = o.pasos.find(p => p.tipo === 'cuentas');
      const d0 = dibujoDe(o), c = { pregunta: col([...(d0 && o.enunciadoCorto || o.enunciado), ' ', ...o.pregunta]), datos: o.datos,
        opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, k) => ({ id: `e${k + 1}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
        solucion: Object.assign({ texto: col(partes(Kit.palabras(regla.texto) + Kit.palabras(cuentas.texto) <= 33 ? [...partes(regla.texto), ' ', ...partes(cuentas.texto)] : cuentas.texto)) },
          cuentas.ecuacion ? { ecuacion: col(cuentas.ecuacion) } : {}) };
      const d = dibujoDe(o);
      if (d) c.dibujo = d;
      return c;
    } };
  }
  // Datos que se repiten (una línea cada uno; docs/teoria.md, punto 13 del contrato).
  const D_N = 'n(A): el número de elementos distintos de A.';
  const D_TAL = '«/» se lee «tal que»: {x / …} reúne los x que cumplen lo que sigue.';
  const D_NAT = 'ℕ: los números naturales 0, 1, 2, 3, …';
  const D_ENT = 'ℤ: los números enteros …, −2, −1, 0, 1, 2, …';
  const D_PERT = 'x ∈ A: x es uno de los elementos escritos en A.';
  const D_SUB = 'B ⊂ A: todo elemento de B también es elemento de A.';
  const D_POT = 'P(A): el conjunto de todos los subconjuntos de A.';
  const D_NPOT = 'Si A tiene n(A) elementos, P(A) tiene 2 elevado a n(A).';
  const D_PROPIO = 'Subconjunto propio de A: un subconjunto de A distinto de A.';
  const D_UNI = 'A ∪ B: los elementos que están en A, en B o en los dos.';
  const D_INT = 'A ∩ B: los elementos que están en A y también en B.';
  const D_DIF = 'A − B: los elementos de A que no están en B.';
  const D_COMP = 'A′: los elementos del universo U que no están en A.';
  const D_SIMD = 'A Δ B: los elementos que están en uno solo de los dos conjuntos.';
  const D_NUNI = 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)';
  const D_NINGUNO = 'Los que no están en ningún grupo: n(U) − n(A ∪ B).';
  const D_CARROLL = 'Diagrama de Carroll: cada casilla es una región; cada fila y cada columna tienen su suma al final.';
  const D_INCL = 'Cada dato de dos grupos, como n(A ∩ B), cuenta también a los que están en los tres.';
  const D_EXACTO = 'Exactamente dos: en dos grupos y no en el tercero. Al menos dos: en dos o en tres.';
  const D_NUNI3 = M.D.nUnion3;
  const D_PAR = 'Los pares (a; b) y (c; d) son iguales cuando a = c y b = d.';
  const D_PROD = 'A × B: los pares (a; b) con a ∈ A y b ∈ B.';
  const D_NPROD = 'n(A × B) = n(A) · n(B)';

  // ====================================================================================================================
  // ---------- Idea 1: elementos, pertenencia y cardinal ----------
  // Objeto de la primera pantalla: la tómbola de la feria con sus bolillas del 1 al 20 (arit-feria, escena tombola).
  // Cambia: la propiedad del letrero y la bolilla x. · Permanece: las 20 bolillas. · Progresa: la lectura (x ∈ A o x ∉ A,
  // y n(A)). · Se reserva: una lista con números repetidos (Predice). · Debe verse: un repetido es un solo elemento.
  const U20 = rango(1, 20);
  const CRIT = {
    par: { t: 'x es par', f: x => x % 2 === 0 },
    m5: { t: 'x es múltiplo de 5', f: x => x % 5 === 0 },
    m15: { t: 'x es mayor que 15', f: x => x > 15 },
    d18: { t: 'x + 2 = 20', f: x => x + 2 === 20 },
    m25: { t: 'x es mayor que 25', f: x => x > 25 },
  };
  const elemA = v => U20.filter(CRIT[v.c].f);
  const bolillasJ = v => U20.map(x => Object.assign({ t: String(x) }, CRIT[v.c].f(x) ? { color: 'o' } : {}, x === v.x ? { marco: true } : {}));
  // Predice: las bolillas que se anotaron, con repetidos.
  const SALIERON = [14, 3, 9, 14, 20, 3, 6, 9];
  const B_SAL = orden(SALIERON);
  comprobar('Predice de la idea 1', [[B_SAL.length, 5], [SALIERON.length, 8], [B_SAL.reduce((t, x) => t + x, 0), 52], [B_SAL.filter(x => SALIERON.filter(y => y === x).length === 1).length, 2]]);
  const repetida = (x, k) => SALIERON.indexOf(x) !== k;
  const pertenencia = {
    id: 'pertenencia',
    titulo: 'Elementos, pertenencia y cardinal',
    pregunta: '¿Cómo se dice qué hay en un conjunto y cuántos elementos tiene?',
    temas: ['Determinación de conjuntos', 'Pertenencia e inclusión', 'Conjuntos especiales'],
    pieza: FE,
    aprendizaje: 'Un conjunto se da por extensión o por comprensión; x ∈ A dice que x es uno de sus elementos y n(A) los cuenta.',
    actividad: 'Cambiar la propiedad del letrero y ver qué bolillas forman el conjunto.',
    // Lee: la tómbola y dos maneras de escribir un conjunto. No dice qué pasa con un número escrito dos veces.
    lee: {
      tarjetas: [
        { titulo: 'La tómbola de la feria', texto: 'En la feria del colegio hay una tómbola con 20 bolillas numeradas del 1 al 20. El letrero dice qué bolillas ganan premio: por ejemplo, las que tienen un número par. Esas bolillas forman un conjunto.',
          pieza: FE, dibujo: feria({ escena: 'tombola', tambor: true, titulo: 'Premio: x es par', bolillas: U20.map(x => Object.assign({ t: String(x) }, x % 2 ? {} : { color: 'o' })) }) },
        { titulo: 'Dos maneras de escribirlo', texto: 'El conjunto se puede escribir con la lista de sus elementos, entre llaves y separados por punto y coma: eso es escribirlo por extensión. También se puede escribir con la propiedad que los reúne: eso es por comprensión.',
          ecuacion: [A, ' = {2; 4; 6; …; 20}', SEP, A, ' = {x ∈ U / x es par}'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la propiedad del letrero y mueve la bolilla x. La lectura dice si x es un elemento de A, con ∈, o no lo es, con ∉. También dice cuántos elementos tiene A: ese número es n(A).' },
      ],
    },
    juega: {
      pieza: FE,
      consigna: 'Elige la propiedad del letrero: las bolillas naranjas forman el conjunto A. Mueve la bolilla x y mira si pertenece a A.',
      mision: {
        texto: 'Elige una propiedad que ninguna bolilla cumpla.',
        logrado: v => elemA(v).length === 0,
        bien: ['Ninguna bolilla cumple: A no tiene elementos. Es el conjunto vacío, ∅.'],
        pista: 'Busca una propiedad imposible para números del 1 al 20.',
      },
      voz: 'Mira qué bolillas quedan pintadas.',
      leyenda: [
        { s: A, t: 'las bolillas naranjas' },
        { s: 'x', t: 'la bolilla con el borde grueso' },
      ],
      controles: [
        { id: 'c', etiqueta: 'Propiedad', color: 'c-o', opciones: Object.keys(CRIT).map(k => ({ valor: k, texto: CRIT[k].t })), inicio: 'par' },
        { id: 'x', etiqueta: 'Bolilla x', min: 1, max: 20, paso: 1, inicio: 7, decimales: 0 },
      ],
      dibujo: v => feria({ escena: 'tombola', tambor: true, titulo: `A = {x / ${CRIT[v.c].t}}`, bolillas: bolillasJ(v) }),
      lectura: v => { const e = elemA(v); return [`${v.x} `, e.includes(v.x) ? '∈ ' : '∉ ', A, '   y   ', ...n(A), ` = ${e.length}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El encargado anotó cada bolilla que salió de la tómbola: 14, 3, 9, 14, 20, 3, 6, 9. B es el conjunto de los números que salieron. ¿Cuánto vale n(B)?',
      // El dato no dice «distintos»: eso es justo lo que la predicción pregunta.
      datos: ['n(B): cuántos elementos tiene el conjunto B.'],
      voz: 'Algunos números salieron más de una vez. ¿Cuentan dos veces?',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'esc', texto: '8', error: 'CJ-04', siFuera: 'Es cierto que se anotaron ocho números. Pero el 14, el 3 y el 9 están dos veces, y un elemento se cuenta una vez: contando cada anotación, así sale 8.' },
        { id: 'suma', texto: '52', error: 'CJX-SUMA', siFuera: 'Bien quedarte con los números distintos. Pero n(B) dice cuántos son, no cuánto suman: 3 + 6 + 9 + 14 + 20 = 52.' },
        { id: 'una', texto: '2', error: 'CJX-SOLO-UNA', siFuera: 'Bien ver que algunos se repiten. Pero un número repetido sigue siendo un elemento: contando solo los que salieron una vez, así sale 2.' },
      ],
      dibujo: feria({ escena: 'tombola', titulo: 'Las bolillas que salieron', columnas: 8, bolillas: SALIERON.map(x => ({ t: String(x) })) }),
      revelar: feria({ escena: 'tombola', titulo: 'Las bolillas que salieron', columnas: 8, bolillas: SALIERON.map((x, k) => Object.assign({ t: String(x) }, repetida(x, k) ? { tenue: true } : { color: 'i' })), nota: [{ t: 'B = {3; 6; 9; 14; 20}', color: 'f' }] }),
      coincide: 'Coincide: B tiene cinco elementos distintos. Los repetidos no suman.',
      noCoincide: 'Revisemos: si el 14 sale dos veces, ¿B tiene dos catorces?',
    },
    mira: {
      haz: ['Tacha las repetidas', 'Escribe el conjunto', 'Cuenta los elementos'],
      pieza: FE,
      datos: { escena: 'tombola', titulo: 'Las bolillas que salieron', columnas: 8, bolillas: SALIERON.map((x, k) => Object.assign({ t: String(x) }, repetida(x, k) ? { tenueDesde: 1 } : { color: 'i' })),
        nota: [{ t: 'B = {3; 6; 9; 14; 20}', desde: 2 }, { t: 'n(B) = 5', color: 'f', desde: 3 }], notas: 2 },
      voz: 'Un conjunto no tiene repetidos: cada elemento está una vez.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Se anotaron ocho números. Algunos son el mismo número escrito otra vez: el 14, el 3 y el 9 salieron dos veces.' },
        { estado: { corte: 1 }, texto: 'En un conjunto cada elemento está una sola vez. Escribir el 14 otra vez no agrega un elemento nuevo: se tachan las repeticiones.' },
        { estado: { corte: 2 }, texto: 'Sin repetir, y en orden, B se escribe por extensión con sus elementos.', ecuacion: [B, ' = {3; 6; 9; 14; 20}'] },
        { estado: { corte: 3 }, texto: 'El cardinal cuenta los elementos distintos: son cinco. Las ocho anotaciones no cambian eso.', ecuacion: [...n(B), ' = ', F('5')] },
      ],
    },
    regla: {
      texto: 'Un conjunto se escribe por extensión, con la lista de sus elementos, o por comprensión, con la propiedad que los reúne: «/» se lee «tal que» y ℕ son los naturales 0, 1, 2, … x ∈ A dice que x es un elemento de A, y x ∉ A, que no lo es. El cardinal n(A) cuenta los elementos distintos de A.',
      ecuacion: [...formula('A = {x ∈ ℕ / 2 < x ≤ 5} = {3; 4; 5}'), SEP, ...formula('n(A) = 3')],
      condicion: 'cada elemento cuenta una vez y el orden no importa. Si ningún elemento cumple la propiedad, el conjunto es vacío: ∅, con n(∅) = 0.',
      voz: 'Primero: ¿qué elementos distintos tiene?',
      dibujo: feria({ escena: 'tombola', titulo: 'A = {x ∈ ℕ / 2 < x ≤ 5}', columnas: 8, bolillas: rango(1, 8).map(x => Object.assign({ t: String(x) }, x > 2 && x <= 5 ? { color: 'o' } : { tenue: true })), nota: ['n(A) = 3'] }),
    },
    // En el mundo (docs/teoria.md, 4k): vistas frente a visitantes únicos. Fuente leída (23 dic): GitHub Docs, «Viewing
    // traffic to a repository» (repositorio github/docs): el tráfico muestra los visitantes de los últimos 14 días, y el
    // contenido se ordena por «views» y «unique visitors». Qué cuenta cada número es el sentido corriente de esos nombres.
    mundo: {
      hecho: 'Visitantes que se cuentan una sola vez',
      parrafos: [
        'GitHub es un sitio donde se guardan proyectos de programación. A quien administra un proyecto le enseña las visitas de los últimos 14 días con dos números que miden cosas distintas: las vistas y los visitantes únicos.',
        'Las vistas suman uno cada vez que alguien abre una página del proyecto. Los visitantes únicos cuentan personas: quien abre la página diez veces suma diez vistas, pero es un solo visitante.',
      ],
      pregunta: {
        texto: 'En 14 días, Ana abrió la página de un proyecto 4 veces, Beto 2 veces y Ceci 1 vez. ¿Cuántos visitantes únicos suma el proyecto con ellos?',
        opciones: [
          { id: 'c', texto: '3 visitantes', correcta: true },
          { id: 'rep', texto: '7 visitantes', error: 'CJ-04', siFuera: 'Bien sumar lo que abrió cada uno. Pero eso cuenta vistas: 4 + 2 + 1 = 7. Cada persona es un solo visitante.' },
          { id: 'una', texto: '1 visitante', error: 'CJX-SOLO-UNA', siFuera: 'Es cierto que solo Ceci la abrió una vez. Pero Ana y Beto también la abrieron: los tres son visitantes.' },
        ],
        porque: 'Los visitantes únicos son los elementos de un conjunto: cada persona cuenta una vez, aunque entre muchas veces. Las vistas cuentan cada entrada.',
      },
      fuente: 'GitHub Docs, «Viewing traffic to a repository» (repositorio github/docs).',
    },
    ejemplos: null,
    resuelve: resuelveDe('pertenencia', FE),
    // Ahora tú, por tipos (semilla % 3): 0 cardinal de un tramo o de una lista · 1 extensión con valores repetidos ·
    // 2 afirmaciones con conjuntos como elementos (nivel de examen).
    ahoraTu: ahoraDe('pertenencia', 'Antes de contar: ¿cuáles son distintos?', FE),
  };

  // ---------- Ejemplos de «Elementos, pertenencia y cardinal» ----------
  {
    const ext = (lo, hi) => rango(lo, hi);
    const sq = (a, b, c) => orden(rango(-a, b).map(x => x * x + c));
    const tri = rango(1, 4).map(x => 3 * x - 1);
    comprobar('ejemplos de la idea 1', [[llaves(ext(4, 7)), '{4; 5; 6; 7}'], [new Set('MININO').size, 4], [llaves(sq(2, 2, 0)), '{0; 1; 4}'], [llaves(tri), '{2; 5; 8; 11}'],
      [tri.reduce((t, x) => t + x, 0), 26], [sq(3, 2, 1).length, 4], [rango(-3, 2).length, 6], [sq(3, 2, 1).reduce((t, x) => t + x, 0), 18], [rango(5, 11).length, 7], [(10 + 4) / 2 * ((10 - 4) / 2), 21]]);
    pertenencia.ejemplos = [
      ejemplo({ nivel: 1, titulo: 'De la propiedad a la lista',
        enunciado: 'Escribe por extensión el conjunto A = {x ∈ ℕ / 3 < x ≤ 7}.',
        datos: [D_TAL, D_NAT],
        solucion: [{ texto: 'x es natural, mayor que 3 y menor o igual que 7: el 3 no entra y el 7 sí.' }],
        respuesta: [A, ' = ', F('{4; 5; 6; 7}')] }),
      ejemplo({ nivel: 1, titulo: '¿Es un elemento?',
        enunciado: 'Sea A = {2; 4; 6; 8}. ¿Es verdad que 5 ∈ A? ¿Y que 8 ∈ A?',
        datos: [D_PERT],
        solucion: [{ texto: 'El 5 no está escrito entre los elementos de A; el 8, sí.' }],
        respuesta: [F('5 ∉ A'), ' y ', F('8 ∈ A')] }),
      ejemplo({ nivel: 1, titulo: 'Las letras de una palabra',
        enunciado: 'A es el conjunto de las letras de la palabra MININO. ¿Cuánto vale n(A)?',
        // El dato no dice «distintos»: es lo que la tarjeta pregunta.
        datos: ['n(A): cuántos elementos tiene el conjunto A.'],
        solucion: [{ texto: 'La palabra tiene seis letras escritas, pero solo cuatro distintas: cada repetida se cuenta una vez.', ecuacion: [A, ' = {M; I; N; O}', SEP, ...n(A), ' = ', F('4')] }],
        respuesta: [...n(A), ' = ', F('4')] }),
      ejemplo({ nivel: 1, titulo: 'Un conjunto sin elementos',
        enunciado: 'Sea B = {x ∈ ℕ / x + 4 = 1}. ¿Cuántos elementos tiene B?',
        datos: [D_TAL, D_NAT],
        solucion: [{ texto: 'x + 4 = 1 solo se cumple con x = −3, que no es natural. Ningún natural cumple la propiedad: B es el conjunto vacío.', ecuacion: [B, ' = ∅', SEP, ...n(B), ' = 0'] }],
        respuesta: [F('Ninguno'), ': ', B, ' = ∅'] }),
      ejemplo({ nivel: 1, titulo: 'Un solo elemento',
        enunciado: 'Sea C = {x ∈ ℕ / 2x = 14}. Escríbelo por extensión. ¿Cuántos elementos tiene?',
        datos: [D_TAL, D_NAT],
        solucion: [{ texto: '2x = 14 da x = 7, que es natural. C tiene un solo elemento: es un conjunto unitario.', ecuacion: [C, ' = {7}', SEP, ...n(C), ' = 1'] }],
        respuesta: [C, ' = {7}, con ', F('un elemento')] }),
      ejemplo({ nivel: 2, titulo: 'De la lista a la propiedad',
        enunciado: 'Escribe por comprensión el conjunto A = {5; 10; 15; 20; 25}.',
        datos: [D_TAL, D_NAT],
        solucion: [{ texto: 'Cada elemento es 5 por un natural, del 1 al 5: 5 · 1, 5 · 2, … , 5 · 5.' },
          { texto: 'Esa es la propiedad que los reúne a todos, y ningún otro número la cumple.' }],
        respuesta: [A, ' = ', F('{5k / k ∈ ℕ, 1 ≤ k ≤ 5}')] }),
      ejemplo({ nivel: 2, titulo: 'Cuadrados que se repiten',
        enunciado: 'Sea A = {x² / x ∈ ℤ, −2 ≤ x ≤ 2}. ¿Cuánto vale n(A)?',
        datos: [D_TAL, D_ENT, D_N],
        solucion: [{ texto: 'x toma cinco valores: −2, −1, 0, 1 y 2. Sus cuadrados son 4, 1, 0, 1 y 4.' },
          { texto: 'x y −x dan el mismo cuadrado: sin repetir quedan tres elementos.', ecuacion: [A, ' = {0; 1; 4}', SEP, ...n(A), ' = ', F('3')] }],
        respuesta: [...n(A), ' = ', F('3')] }),
      ejemplo({ nivel: 2, titulo: 'Un conjunto dentro de otro',
        enunciado: 'Sea A = {1; {2; 3}; 4}. ¿Cuánto vale n(A)?',
        datos: [D_N, 'Un conjunto puede ser elemento de otro conjunto.'],
        solucion: [{ texto: 'Los elementos de A se separan con punto y coma: 1, {2; 3} y 4. El conjunto {2; 3} es un solo elemento de A.' },
          { texto: 'El 2 y el 3 no son elementos de A: están dentro de uno de sus elementos.', ecuacion: [...n(A), ' = ', F('3')] }],
        respuesta: [...n(A), ' = ', F('3')] }),
      ejemplo({ nivel: 2, titulo: 'Dos listas, un conjunto',
        enunciado: '¿Son iguales los conjuntos A = {2; 4; 4; 6} y B = {6; 4; 2}?',
        datos: ['Dos conjuntos son iguales si tienen los mismos elementos.'],
        solucion: [{ texto: 'Sin repetir, A tiene los elementos 2, 4 y 6, y B tiene los mismos. Ni el orden ni el 4 repetido cambian el conjunto.' }],
        respuesta: [F('Sí'), ': ', A, ' = ', B] }),
      ejemplo({ nivel: 2, titulo: 'Con una fórmula',
        enunciado: 'Sea B = {3x − 1 / x ∈ ℕ, 1 ≤ x ≤ 4}. Escribe B por extensión y halla la suma de sus elementos.',
        datos: [D_TAL, D_NAT],
        solucion: [{ texto: 'Con x = 1, 2, 3 y 4, la fórmula 3x − 1 da 2, 5, 8 y 11.', ecuacion: [B, ' = {2; 5; 8; 11}'] },
          { texto: 'Se suman los cuatro elementos.', ecuacion: ['2 + 5 + 8 + 11 = ', F('26')] }],
        respuesta: [B, ' = {2; 5; 8; 11}; suman ', F('26')] }),
      ejemplo({ nivel: 3, titulo: 'Cuatro afirmaciones', pos: 2, correcta: '3',
        enunciado: 'Sea A = {3; {3}; 5}. ¿Cuántas afirmaciones son verdaderas?   I. 3 ∈ A   II. {3} ∈ A   III. 5 ∉ A   IV. n(A) = 3',
        datos: [D_PERT, D_N],
        solucion: [{ texto: 'Los elementos de A son 3, {3} y 5. I es V y II es V: los dos están escritos. III es F: 5 sí es elemento. IV es V: son tres.' }],
        otras: [['1', 'cuenta solo IV.'], ['2', 'toma {3} ∈ A como falsa: el conjunto {3} sí está escrito en A.'], ['4', 'toma III como verdadera, y el 5 está en A.'], ['0', 'cuenta las verdaderas como falsas.']] }),
      ejemplo({ nivel: 3, titulo: 'Cuadrados más uno', pos: 3, correcta: '4',
        enunciado: 'Sea A = {x² + 1 / x ∈ ℤ, −3 ≤ x ≤ 2}. ¿Cuánto vale n(A)?',
        datos: [D_TAL, D_ENT, D_N],
        solucion: [{ texto: 'Con x = −3, −2, −1, 0, 1 y 2, la fórmula da 10, 5, 2, 1, 2 y 5. Sin repetir: A = {1; 2; 5; 10}.', ecuacion: [...n(A), ' = ', F('4')] }],
        otras: [['6', 'cuenta un elemento por cada x, con los repetidos.'], ['18', 'suma los elementos en vez de contarlos.'], ['3', 'olvida x = 0, que da 1.'], ['10', 'da el mayor elemento, no cuántos hay.']] }),
      ejemplo({ nivel: 3, titulo: 'Un conjunto unitario', pos: 4, correcta: '3',
        enunciado: 'El conjunto A = {2a + 1; 7} es unitario. ¿Cuánto vale a?',
        datos: ['Conjunto unitario: tiene un solo elemento.'],
        solucion: [{ texto: 'Para que A tenga un solo elemento, los dos que se escriben son el mismo número.', ecuacion: ['2a + 1 = 7', SEP, 'a = ', F('3')] }],
        otras: [['4', 'suma 1 en vez de restarlo: 2a = 8.'], ['7', 'toma a igual al otro elemento.'], ['6', 'se queda en 2a = 6, sin dividir entre 2.'], ['8', 'llega a 2a = 8 y no divide entre 2.']] }),
      ejemplo({ nivel: 3, titulo: 'Dos cardinales iguales', pos: 0, correcta: '9',
        enunciado: 'Sean A = {x ∈ ℕ / 5 ≤ x < 12} y B = {x ∈ ℕ / 2 < x ≤ k}. Si n(A) = n(B), ¿cuánto vale k?',
        datos: [D_TAL, D_NAT, D_N],
        solucion: [{ texto: 'A = {5; 6; …; 11}: n(A) = 7. B = {3; 4; …; k}. Del 1 al k hay k números; B no tiene al 1 ni al 2, así que tiene k − 2 elementos.', ecuacion: ['k − 2 = 7', SEP, 'k = ', F('9')] }],
        otras: [['10', 'cuenta el 12 en A, que no entra: n(A) = 8.'], ['8', 'cuenta el 2 en B, que no entra: k − 1 = 7.'], ['7', 'iguala k a n(A).'], ['12', 'copia el extremo de A.']] }),
      ejemplo({ nivel: 3, titulo: 'Dos unitarios', pos: 1, correcta: '21',
        enunciado: 'Los conjuntos A = {a + b; 10} y B = {a − b; 4} son unitarios. ¿Cuánto vale a · b?',
        datos: ['Conjunto unitario: tiene un solo elemento.'],
        solucion: [{ texto: 'Cada conjunto tiene sus dos elementos iguales: a + b = 10 y a − b = 4.' },
          { texto: 'Sumando las dos igualdades, 2a = 14: a = 7 y b = 3.', ecuacion: ['a · b = 7 · 3 = ', F('21')] }],
        otras: [['40', 'multiplica 10 por 4.'], ['10', 'da a + b, no a · b.'], ['14', 'da 2a y se detiene.'], ['3', 'da solo b.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Idea 2: inclusión y conjunto potencia ----------
  // Objeto: el frutero del quiosco y las loncheras que se arman con sus frutas (arit-feria, escena loncheras).
  // Cambia: cuántas frutas hay (1 a 3) y la lonchera que se mira. · Permanece: cada lonchera lleva frutas del frutero, o
  // ninguna. · Progresa: cuántas loncheras distintas hay. · Se reserva: el frutero con cinco frutas (Predice). · Debe
  // verse: cada fruta nueva duplica las loncheras.
  // Iniciales que se adivinan y que no chocan con ninguna letra de la unidad (la P es de P(A)).
  const FRUTAS = ['N', 'M', 'F', 'K', 'T'];
  const NOMBRE = { N: 'naranja', M: 'manzana', F: 'fresa', K: 'kiwi', T: 'tuna' };
  const subconjDe = xs => Array.from({ length: 2 ** xs.length }, (_, m) => xs.filter((_, i) => m & (1 << i)));
  const loncherasJ = v => subconjDe(FRUTAS.slice(0, v.k));
  comprobar('juego de la idea 2', [[subconjDe(FRUTAS.slice(0, 3)).length, 8], [subconjDe(FRUTAS).length, 32], [2 ** 5 - 1, 31]]);
  const potencia = {
    id: 'potencia',
    titulo: 'Inclusión y conjunto potencia',
    pregunta: '¿Cuántos grupos distintos se arman con los elementos de un conjunto?',
    temas: ['Pertenencia e inclusión', 'Conjuntos especiales', 'Conjunto potencia'],
    pieza: FE,
    aprendizaje: 'B ⊂ A si todo elemento de B está en A; con n(A) elementos se arman 2 elevado a n(A) subconjuntos, contando ∅ y A.',
    actividad: 'Armar las loncheras posibles con las frutas del quiosco y contarlas.',
    lee: {
      tarjetas: [
        { titulo: 'El quiosco de la feria', texto: 'El quiosco arma loncheras con las frutas de su frutero. Cada lonchera lleva algunas de esas frutas, todas o ninguna, y nunca una fruta que no esté en el frutero. En el dibujo, N es la naranja y M, la manzana.',
          pieza: FE, dibujo: feria({ escena: 'loncheras', frutas: [{ t: 'N', color: 'o' }, { t: 'M', color: 'o' }], loncheras: [{ frutas: ['N'] }, { frutas: ['N', 'M'] }] }) },
        { titulo: 'Un conjunto dentro de otro', texto: 'Si A es el conjunto de las frutas del frutero, cada lonchera es otro conjunto, y todos sus elementos están en A. Eso se escribe con ⊂: la lonchera está incluida en A.',
          ecuacion: ['{N} ⊂ ', A, SEP, '{N; M} ⊂ ', A] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántas frutas hay en el frutero y recorre las loncheras. Fíjate en cuántas loncheras distintas aparecen cada vez que agregas una fruta.' },
      ],
    },
    juega: {
      pieza: FE,
      consigna: 'Elige cuántas frutas hay en el frutero A. Abajo están todas las loncheras distintas; recórrelas y mira cuál está incluida en A.',
      mision: {
        texto: 'Con tres frutas, elige la lonchera que no lleva ninguna fruta.',
        logrado: v => v.k === 3 && v.i === 1,
        bien: ['La lonchera vacía también es una lonchera: ∅ ⊂ A.'],
        pista: 'Con tres frutas, lleva el selector al comienzo.',
      },
      voz: 'Cuenta las loncheras cada vez que agregas una fruta.',
      leyenda: [
        { s: A, t: 'las frutas del frutero' },
        { s: 'lonchera', t: 'un subconjunto de A' },
        { s: 'N, M, F', t: 'naranja, manzana y fresa' },
      ],
      controles: [
        { id: 'k', etiqueta: 'Frutas', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
        // La lonchera se numera desde 1: «Lonchera 4» es la cuarta del dibujo.
        { id: 'i', etiqueta: 'Lonchera número', min: 1, max: 8, paso: 1, inicio: 4, decimales: 0 },
      ],
      dibujo: v => { const ls = loncherasJ(v), i = Math.max(1, Math.min(v.i, ls.length)) - 1;
        return feria({ escena: 'loncheras', filasMin: 2, frutas: FRUTAS.slice(0, v.k).map(t => ({ t, color: 'o' })), loncheras: ls.map((f, k) => Object.assign({ frutas: f }, k === i ? { marco: true } : {})) }); },
      lectura: v => { const ls = loncherasJ(v), i = Math.max(1, Math.min(v.i, ls.length)) - 1;
        return [ls[i].length ? `{${ls[i].join('; ')}}` : '∅', ' ⊂ ', A, `   y con ${pl(v.k, 'fruta', 'frutas')} hay ${ls.length} loncheras`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El quiosco recibe dos frutas más: ahora hay cinco, naranja, manzana, fresa, kiwi y tuna (N, M, F, K y T). Cada lonchera lleva algunas de ellas, o ninguna. ¿Cuántas loncheras distintas se pueden armar?',
      datos: ['Dos loncheras son distintas si no llevan las mismas frutas.'],
      voz: 'Con tres frutas viste cuántas había. ¿Y con cinco?',
      opciones: [
        { id: 'c', texto: '32', correcta: true },
        { id: 'doble', texto: '10', error: 'CJX-DOBLE', siFuera: 'Bien ver que cada fruta entra o no entra. Pero eso multiplica por 2 en cada fruta, no suma 2: contando 5 · 2, así sale 10.' },
        { id: 'cuad', texto: '25', error: 'CJX-CUADRADO', siFuera: 'Bien usar las cinco frutas. Pero son cinco veces el 2 multiplicado, no 5 por 5: así sale 25.' },
        { id: 'vacia', texto: '31', error: 'CJ-06', siFuera: 'Bien la cuenta de las loncheras con fruta. Pero la lonchera vacía también es una de las posibles: sin ella, así sale 31.' },
      ],
      dibujo: feria({ escena: 'loncheras', frutas: FRUTAS.map(t => ({ t, color: 'o' })), loncheras: [{ frutas: [] }, { frutas: ['N', 'M'] }, { frutas: ['F', 'K', 'T'] }, { frutas: FRUTAS }], nota: ['cuatro de las loncheras posibles'] }),
      revelar: feria({ escena: 'loncheras', frutas: FRUTAS.map(t => ({ t, color: 'o' })), loncheras: [{ frutas: [] }, { frutas: ['N', 'M'] }, { frutas: ['F', 'K', 'T'] }, { frutas: FRUTAS }], nota: [{ t: '2 · 2 · 2 · 2 · 2 = 32 loncheras', color: 'f' }] }),
      coincide: 'Coincide: cada fruta duplica las loncheras, cinco veces.',
      noCoincide: 'Revisemos: con una fruta más, ¿cuántas loncheras nuevas aparecen?',
    },
    mira: {
      haz: ['Agrega la manzana', 'Agrega la fresa', 'Sigue hasta cinco frutas', 'Junta todas las loncheras'],
      pieza: FE,
      datos: { escena: 'loncheras', frutas: [{ t: 'N', color: 'o' }, { t: 'M', color: 'o', desde: 1 }, { t: 'F', color: 'o', desde: 2 }],
        loncheras: subconjDe(['N', 'M', 'F']).map(f => ({ frutas: f, desde: f.includes('F') ? 2 : f.includes('M') ? 1 : 0, marco: f.includes('F') ? true : undefined })),
        nota: [{ t: '2 · 2 · 2 = 8', desde: 2 }, { t: 'n[P(A)] = 32', color: 'f', desde: 3 }], notas: 2 },
      voz: 'Cada fruta nueva entra o no entra en cada lonchera de antes.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con una fruta hay dos loncheras: la vacía y la que la lleva.', ecuacion: ['1 fruta: 2 loncheras'] },
        { estado: { corte: 1 }, texto: 'Llega la manzana. Cada lonchera de antes sale dos veces: una sin manzana y otra con manzana.', ecuacion: ['2 · 2 = 4'] },
        { estado: { corte: 2 }, texto: 'Llega la fresa y vuelve a pasar: las de borde grueso son las cuatro de antes, ahora con fresa.', ecuacion: ['2 · 2 · 2 = 8'] },
        { estado: { corte: 3 }, texto: 'Con cinco frutas, el 2 se multiplica cinco veces.', ecuacion: [{ sup: ['2', '5'] }, ' = ', F('32')] },
        { estado: { corte: 3 }, texto: 'Cada lonchera es un subconjunto de A. Todas juntas forman el conjunto potencia de A, que se escribe P(A).', ecuacion: ['n[P(', A, ')] = ', { sup: ['2', 'n(A)'] }] },
      ],
    },
    regla: {
      texto: 'B ⊂ A (B está incluido en A) si todo elemento de B es elemento de A. El vacío y el mismo A son subconjuntos de A. El conjunto potencia P(A) reúne todos los subconjuntos de A: si A tiene n(A) elementos, P(A) tiene 2 elevado a n(A).',
      ecuacion: ['n[P(', A, ')] = ', { sup: ['2', 'n(A)'] }],
      condicion: 'los elementos de A son distintos. Los subconjuntos propios son todos menos el mismo A: hay uno menos.',
      voz: 'Cada elemento entra o no entra: dos opciones por elemento.',
      dibujo: feria({ escena: 'loncheras', frutas: [{ t: 'N', color: 'o' }, { t: 'M', color: 'o' }], loncheras: subconjDe(['N', 'M']).map(f => ({ frutas: f })), nota: ['n[P(A)] = 2 · 2 = 4'] }),
    },
    // En el mundo: los controles de portón con interruptores. Fuente: S. Kamkar, «OpenSesame» (2015): los controles de
    // código fijo usan de 8 a 12 interruptores, y con 12 hay 4096 códigos, que un aparato prueba en segundos.
    mundo: {
      hecho: 'Un portón con pocos códigos posibles',
      parrafos: [
        'Muchos controles antiguos de portón eléctrico traen una fila de interruptores pequeños. Cada interruptor queda arriba o abajo, y el portón solo abre con la misma combinación de su receptor.',
        'Una combinación es el conjunto de interruptores que quedan arriba, así que hay tantas como subconjuntos. Con doce interruptores hay 4096 combinaciones, y en 2015 se mostró un aparato que las prueba todas en segundos.',
      ],
      pregunta: {
        texto: 'Un control tiene 10 interruptores. ¿Cuántas combinaciones distintas tiene?',
        opciones: [
          { id: 'c', texto: '1024', correcta: true },
          { id: 'doble', texto: '20', error: 'CJX-DOBLE', siFuera: 'Bien ver que cada interruptor tiene dos posiciones. Pero se multiplican, no se suman: contando 10 · 2, así sale 20.' },
          { id: 'cuad', texto: '100', error: 'CJX-CUADRADO', siFuera: 'Bien usar los diez interruptores. Pero es 2 multiplicado diez veces, no 10 por 10: así sale 100.' },
          { id: 'vacio', texto: '1023', error: 'CJ-06', siFuera: 'Bien la potencia de 2. Pero todos abajo también es una combinación: es el subconjunto vacío.' },
        ],
        porque: 'Cada interruptor está arriba o abajo: 2 multiplicado diez veces da 1024. Es el número de subconjuntos de un conjunto de diez elementos.',
      },
      fuente: 'S. Kamkar, «OpenSesame: attacking fixed-code garage doors» (2015), samy.pl/opensesame.',
    },
    ejemplos: null,
    resuelve: resuelveDe('potencia', FE),
    // Ahora tú: 0 subconjuntos de una lista (con repetidos) · 1 propios, no vacíos o con un elemento fijo · 2 ∈ y ⊂.
    ahoraTu: ahoraDe('potencia', 'Antes de contar: ¿cuántos elementos distintos hay?', FE),
  };

  {
    const P2 = subconjDe([1, 2]).map(s => (s.length ? `{${s.join('; ')}}` : '∅'));
    const de2 = subconjDe([1, 2, 3, 4]).filter(s => s.length === 2);
    comprobar('ejemplos de la idea 2', [[2 ** 3, 8], [P2.join('; '), '∅; {1}; {2}; {1; 2}'], [2 ** 4 - 1, 15], [Math.log2(64), 6], [2 ** 3, 8], [de2.length, 6],
      [2 ** 7 - 2 ** 4, 112], [2 ** 5 - 2, 30], [2 ** (2 ** 2), 16], [2 ** 6 + 2 ** 4, 80]]);
    potencia.ejemplos = [
      ejemplo({ nivel: 1, titulo: '¿Está incluido?',
        enunciado: 'Sean A = {1; 2; 3; 4} y B = {2; 4}. ¿Es verdad que B ⊂ A?',
        datos: [D_SUB],
        solucion: [{ texto: 'Los elementos de B son 2 y 4, y los dos están en A.' }],
        respuesta: [F('Sí'), ': ', B, ' ⊂ ', A] }),
      ejemplo({ nivel: 1, titulo: 'Contar subconjuntos',
        enunciado: 'Sea A = {m; a; r}. ¿Cuántos subconjuntos tiene A?',
        datos: [D_NPOT],
        solucion: [{ texto: 'A tiene tres elementos, y cada uno entra o no entra en un subconjunto.', ecuacion: ['n[P(', A, ')] = ', { sup: ['2', '3'] }, ' = ', F('8')] }],
        respuesta: [F('8'), ' subconjuntos'] }),
      ejemplo({ nivel: 1, titulo: 'Escribir el conjunto potencia',
        enunciado: 'Sea A = {1; 2}. Escribe P(A) por extensión.',
        datos: [D_POT],
        solucion: [{ texto: 'Los subconjuntos de A son el vacío, los dos de un elemento y el mismo A.' }],
        respuesta: ['P(', A, ') = ', F(`{${P2.join('; ')}}`)] }),
      ejemplo({ nivel: 1, titulo: 'El vacío también tiene',
        enunciado: '¿Cuántos subconjuntos tiene el conjunto vacío?',
        datos: [D_NPOT, 'n(∅) = 0'],
        solucion: [{ texto: 'El vacío tiene un subconjunto: él mismo. La fórmula da lo mismo.', ecuacion: [{ sup: ['2', '0'] }, ' = 1'] }],
        respuesta: [F('Uno'), ': el mismo ∅'] }),
      ejemplo({ nivel: 1, titulo: 'Subconjuntos propios',
        enunciado: 'Sea A = {a; e; i; o}. ¿Cuántos subconjuntos propios tiene A?',
        datos: [D_NPOT, D_PROPIO],
        solucion: [{ texto: 'A tiene 2⁴ = 16 subconjuntos. El propio es cualquiera menos el mismo A.', ecuacion: ['16 − 1 = ', F('15')] }],
        respuesta: [F('15'), ' subconjuntos propios'] }),
      ejemplo({ nivel: 2, titulo: 'Uno que no está',
        enunciado: 'Sean A = {2; 4; 6} y B = {2; 3}. ¿Es verdad que B ⊂ A?',
        datos: [D_SUB],
        solucion: [{ texto: 'El 2 está en A, pero el 3 no. Basta un elemento de B fuera de A para que B no esté incluido.' }],
        respuesta: [F('No'), ': 3 ∈ ', B, ' y 3 ∉ ', A] }),
      ejemplo({ nivel: 2, titulo: 'Con elementos repetidos',
        enunciado: 'Sea A = {3; 5; 3; 7; 5}. ¿Cuántos subconjuntos tiene A?',
        datos: [D_N, D_NPOT],
        solucion: [{ texto: 'Sin repetir, A = {3; 5; 7}: tiene tres elementos, no cinco.', ecuacion: [{ sup: ['2', '3'] }, ' = ', F('8')] }],
        respuesta: [F('8'), ' subconjuntos'] }),
      ejemplo({ nivel: 2, titulo: 'Al revés',
        enunciado: 'Un conjunto tiene 64 subconjuntos. ¿Cuántos elementos tiene?',
        datos: [D_NPOT],
        solucion: [{ texto: 'Se busca cuántas veces se multiplica el 2 para llegar a 64.', ecuacion: ['2 · 2 · 2 · 2 · 2 · 2 = 64', SEP, ...n(A), ' = ', F('6')] }],
        respuesta: [F('6'), ' elementos'] }),
      ejemplo({ nivel: 2, titulo: 'Con un elemento fijo',
        enunciado: 'Sea A = {p; q; r; s}. ¿Cuántos subconjuntos de A tienen a p?',
        datos: [D_NPOT],
        solucion: [{ texto: 'Si p está fijo, solo se eligen los otros tres: q, r y s entran o no entran.', ecuacion: [{ sup: ['2', '3'] }, ' = ', F('8')] },
          { texto: 'Es la mitad de los 16 subconjuntos: la otra mitad no tiene a p.' }],
        respuesta: [F('8'), ' subconjuntos'] }),
      ejemplo({ nivel: 2, titulo: 'De dos elementos',
        enunciado: 'Sea A = {1; 2; 3; 4}. ¿Cuántos subconjuntos de A tienen dos elementos?',
        datos: [D_SUB],
        solucion: [{ texto: `Se escriben sin repetir: ${de2.map(s => `{${s.join('; ')}}`).join(', ')}.` }],
        respuesta: [F('6'), ' subconjuntos'] }),
      ejemplo({ nivel: 3, titulo: 'Una resta de potencias', pos: 3, correcta: '11',
        enunciado: 'Se sabe que n[P(A)] − n[P(B)] = 112, con n(A) > n(B). ¿Cuánto vale n(A) + n(B)?',
        datos: [D_NPOT],
        solucion: [{ texto: 'Se buscan dos potencias de 2 que se restan y dan 112: 128 − 16. Entonces n(A) = 7 y n(B) = 4.', ecuacion: ['7 + 4 = ', F('11')] }],
        otras: [['7', 'da solo n(A).'], ['112', 'copia la resta de los cardinales de las potencias.'], ['3', 'resta 7 − 4.'], ['28', 'multiplica 7 por 4.']] }),
      ejemplo({ nivel: 3, titulo: 'Propios y no vacíos', pos: 4, correcta: '30',
        enunciado: 'Un conjunto tiene 5 elementos. ¿Cuántos subconjuntos propios y no vacíos tiene?',
        datos: [D_NPOT, D_PROPIO],
        solucion: [{ texto: 'Hay 2⁵ subconjuntos. Se quitan dos: el mismo conjunto, que no es propio, y el vacío.', ecuacion: [{ sup: ['2', '5'] }, ' − 2 = ', F('30')] }],
        otras: [['32', 'no quita ninguno.'], ['31', 'quita solo uno de los dos.'], ['10', 'multiplica 5 por 2.'], ['25', 'multiplica 5 por 5 en vez de usar la potencia de 2.']] }),
      ejemplo({ nivel: 3, titulo: '¿Elemento o subconjunto?', pos: 0, correcta: '2',
        enunciado: 'Sea A = {2; {3}; 4}. ¿Cuántas son verdaderas?   I. {3} ∈ A   II. {3} ⊂ A   III. {2; 4} ⊂ A   IV. ∅ ∈ A',
        datos: [D_PERT, D_SUB],
        solucion: [{ texto: 'I es V: {3} está escrito en A. II es F: el 3 no es elemento de A. III es V: 2 y 4 están en A. IV es F: ∅ no está escrito entre los elementos.' }],
        otras: [['3', 'toma II como verdadera, confundiendo ∈ con ⊂.'], ['4', 'toma también ∅ ∈ A como verdadera.'], ['1', 'cuenta solo I.'], ['0', 'no reconoce ninguna.']] }),
      ejemplo({ nivel: 3, titulo: 'La potencia de la potencia', pos: 1, correcta: '16',
        enunciado: 'Sea A = {5; 8}. ¿Cuántos elementos tiene P(P(A))?',
        datos: [D_POT, D_NPOT],
        solucion: [{ texto: 'P(A) = {∅; {5}; {8}; {5; 8}} tiene 2 · 2 = 4 elementos. P(P(A)) reúne los subconjuntos de un conjunto de cuatro elementos.', ecuacion: [{ sup: ['2', '4'] }, ' = ', F('16')] }],
        otras: [['4', 'se queda en P(A).'], ['8', 'multiplica 4 por 2.'], ['32', 'cuenta cinco elementos en P(A) y calcula 2 elevado a 5.'], ['6', 'suma 2 + 4.']] }),
      ejemplo({ nivel: 3, titulo: 'Dos elementos más', pos: 2, correcta: '6',
        enunciado: 'A tiene dos elementos más que B, y n[P(A)] + n[P(B)] = 80. ¿Cuántos elementos tiene A?',
        datos: [D_NPOT],
        solucion: [{ texto: 'Si B tiene b elementos, A tiene b + 2, y su potencia es 4 veces la de B. Entonces 5 veces n[P(B)] da 80: n[P(B)] = 16, y b = 4.' },
          { texto: 'A tiene dos más que B.', ecuacion: ['4 + 2 = ', F('6')] }],
        otras: [['4', 'da n(B).'], ['64', 'da n[P(A)].'], ['16', 'da n[P(B)].'], ['5', 'toma un solo elemento más.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Idea 3: operaciones con conjuntos ----------
  // Objeto: los premios de la tómbola de 9 bolillas. A: las pares (naranja); B: los múltiplos de 3 (turquesa).
  // Cambia: la operación. · Permanece: U = {1; …; 9}, A y B. · Progresa: la zona que la operación toma, en violeta, y
  // sus elementos. · Se reserva: la unión, «par o múltiplo de 3» (Predice). · Debe verse: «o» incluye a los dos.
  // Nueve bolillas: con más, las listas de cada zona no caben en el diagrama del celular.
  const UT = rango(1, 9), AT = UT.filter(x => x % 2 === 0), BT = UT.filter(x => x % 3 === 0);
  const OPS = {
    'A ∩ B': { f: () => inter(AT, BT), z: ['AB'] },
    'A − B': { f: () => dif(AT, BT), z: ['A'] },
    'B − A': { f: () => dif(BT, AT), z: ['B'] },
    'A′': { f: () => dif(UT, AT), z: ['B', ''] },
    'B′': { f: () => dif(UT, BT), z: ['A', ''] },
  };
  const ZT = zonas(AT, BT, UT);
  comprobar('idea 3', [[uni(AT, BT).length, 6], [AT.length + BT.length, 7], [inter(AT, BT).length, 1], [uni(AT, BT).length - inter(AT, BT).length, 5], [llaves(dif(BT, AT)), '{3; 9}'],
    [llaves(uni(AT, BT)), '{2; 3; 4; 6; 8; 9}'], [llaves(dif(AT, BT)), '{2; 4; 8}'], [llaves(dif(UT, AT)), '{1; 3; 5; 7; 9}']]);
  const marcasT = x => [x % 2 === 0 ? 'o' : null, x % 3 === 0 ? 'i' : null].filter(Boolean);
  const operaciones = {
    id: 'operaciones',
    titulo: 'Operaciones con conjuntos',
    pregunta: '¿Qué elementos deja cada operación entre dos conjuntos?',
    temas: ['Operaciones con conjuntos', 'Diagramas de Venn y Carroll'],
    pieza: VE,
    aprendizaje: 'Unión, intersección, diferencia y complemento juntan zonas del diagrama de Venn; «o» incluye a los que están en los dos.',
    actividad: 'Elegir una operación y ver qué zona del diagrama toma y qué bolillas deja.',
    lee: {
      tarjetas: [
        { titulo: 'Dos premios en la tómbola', texto: 'Ahora la tómbola tiene 9 bolillas. Hay dos premios: el de las bolillas pares, que forman el conjunto A, y el de los múltiplos de 3, que forman B. Cada bolilla lleva la marca de los premios que gana.',
          pieza: FE, dibujo: feria({ escena: 'tombola', titulo: 'U = {1; 2; …; 9}', columnas: 9, bolillas: UT.map(x => ({ t: String(x), marcas: marcasT(x) })), nota: ['cuadrado: par · círculo: múltiplo de 3'] }) },
        { titulo: 'El diagrama de Venn', texto: 'Un diagrama de Venn pone cada conjunto en un aro dentro del rectángulo U. Las bolillas que ganan los dos premios van donde los aros se cruzan, y las que no ganan ninguno quedan afuera de los dos.',
          pieza: VE, dibujo: venn(ZT) },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una operación entre A y B. La zona que toma se pinta de violeta, y la lectura escribe los elementos que deja, entre llaves.' },
      ],
    },
    juega: {
      pieza: VE,
      consigna: 'Elige una operación entre A, las pares, y B, los múltiplos de 3. Mira qué zona del diagrama se pinta y qué bolillas quedan.',
      mision: {
        texto: 'Elige la operación que deja solo el 3 y el 9.',
        logrado: v => v.o === 'B − A',
        bien: ['B − A: los múltiplos de 3 que no son pares.'],
        pista: 'El 3 y el 9 están en B, pero no en A.',
      },
      voz: 'Cada operación es una zona del diagrama.',
      leyenda: [
        { s: A, t: 'las bolillas pares' },
        { s: B, t: 'los múltiplos de 3' },
        { s: F('violeta'), t: 'la zona de la operación' },
      ],
      controles: [
        { id: 'o', etiqueta: 'Operación', opciones: Object.keys(OPS).map(k => ({ valor: k, texto: k })), inicio: 'A ∩ B' },
      ],
      dibujo: v => venn(ZT, { estado: { resalta: OPS[v.o].z } }),
      lectura: v => [...pinta(v.o), ' = ', F(llaves(OPS[v.o].f()))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un nuevo premio es para cada bolilla que sea par o que sea múltiplo de 3. Con las bolillas del 1 al 9, ¿cuántas bolillas ganan ese premio?',
      datos: ['Bolillas pares: 2, 4, 6 y 8.', 'Múltiplos de 3: 3, 6 y 9.'],
      voz: 'Una bolilla puede cumplir las dos cosas. ¿Cómo se cuenta?',
      opciones: [
        { id: 'c', texto: '6', correcta: true },
        { id: 'suma', texto: '7', error: 'CJ-09', siFuera: 'Bien juntar las dos listas. Pero el 6 está en las dos y quedó contado dos veces: sumando 4 + 3, así sale 7.' },
        { id: 'inter', texto: '1', error: 'CJ-16', siFuera: 'Bien mirar la bolilla que cumple las dos cosas. Pero «o» no pide las dos: basta una. Con las dos, solo el 6: así sale 1.' },
        { id: 'excl', texto: '5', error: 'CJ-07', siFuera: 'Bien juntar las pares y los múltiplos de 3. Pero «o» también incluye a la que es las dos cosas: sin el 6, así sale 5.' },
      ],
      // Sin las marcas de cada premio: con ellas bastaba contar bolillas marcadas (lector en frío 2).
      dibujo: feria({ escena: 'tombola', titulo: '¿Par o múltiplo de 3?', columnas: 9, bolillas: UT.map(x => ({ t: String(x) })) }),
      revelar: venn(ZT, { estado: { resalta: ['A', 'AB', 'B'] }, datos: { universo: 'U: 6 bolillas con premio' } }),
      coincide: 'Coincide: la unión toma las tres zonas de los aros, y el 6 cuenta una vez.',
      noCoincide: 'Revisemos: ¿el 6 gana el premio? ¿Cuántas veces se cuenta?',
    },
    mira: {
      haz: ['Mira la zona del medio', 'Quédate con los dos premios', 'Quítale el medio', 'Pinta lo de afuera'],
      pieza: VE,
      datos: venn(ZT).datos,
      voz: 'Primero la zona; después, sus elementos.',
      pasos: [
        { estado: { resalta: ['A', 'AB', 'B'] }, texto: '«Par o múltiplo de 3» toma las tres zonas de los aros: solo A, la del medio y solo B. Es la unión, A ∪ B.', ecuacion: [A, ' ∪ ', B, ' = {2; 3; 4; 6; 8; 9}'] },
        { estado: { resalta: ['A', 'AB', 'B'] }, texto: 'El 6 está en la zona del medio: es una sola zona, y cada bolilla se cuenta una vez.', ecuacion: ['n(', A, ' ∪ ', B, ') = ', F('6')] },
        { estado: { resalta: ['AB'] }, texto: 'La zona del medio sola es la intersección, A ∩ B: las bolillas que ganan los dos premios.', ecuacion: [A, ' ∩ ', B, ' = {6}'] },
        { estado: { resalta: ['A'] }, texto: 'Solo la zona de A, sin la del medio, es la diferencia A − B: pares que no son múltiplos de 3.', ecuacion: [A, ' − ', B, ' = {2; 4; 8}'] },
        { estado: { resalta: ['B', ''] }, texto: 'Todo lo que queda fuera del aro A es el complemento de A, A′: las bolillas de U que no son pares.', ecuacion: [A, '′ = {1; 3; 5; 7; 9}'] },
      ],
    },
    regla: {
      texto: 'Unión, A ∪ B: lo que está en A o en B, también en los dos. Intersección, A ∩ B: lo que está en los dos. Diferencia, A − B: lo de A que no está en B. Complemento, A′: lo de U que no está en A.',
      ecuacion: [A, ' ∪ ', B, ' = (', A, ' − ', B, ') ∪ (', A, ' ∩ ', B, ') ∪ (', B, ' − ', A, ')'],
      condicion: 'A y B están en el mismo universo U. En matemática, «o» incluye a los que cumplen las dos cosas; lo que está en uno solo de los dos conjuntos se llama diferencia simétrica y se escribe A Δ B.',
      voz: 'Ubica primero la zona en el diagrama.',
      dibujo: venn({ A: 'A − B', AB: 'A ∩ B', B: 'B − A', '': '(A ∪ B)′' }),
    },
    // En el mundo: de dónde sale el diagrama. Fuentes leídas (23 dic): O'Connor y Robertson, «John Venn», MacTutor
    // (matemático y lógico inglés, conocido por los diagramas que muestran uniones e intersecciones; Symbolic Logic, 1881);
    // Stanford Encyclopedia of Philosophy, «Diagrams» (Venn sombrea las zonas que quiere declarar vacías).
    mundo: {
      hecho: 'El diagrama tiene apellido',
      parrafos: [
        'Los aros de esta idea se llaman diagramas de Venn por John Venn, un matemático y lógico inglés. Venn publicó su libro Symbolic Logic en 1881, y hoy se lo recuerda sobre todo por esa manera de dibujar los conjuntos con sus uniones e intersecciones.',
        'En sus diagramas, los aros siempre se cruzan, aunque alguna zona no tenga elementos. Para decir que una zona estaba vacía, Venn no la borraba: la sombreaba. Es al revés que en el juego de esta idea, donde la zona pintada de violeta era la que tenía el resultado.',
      ],
      pregunta: {
        texto: 'En un diagrama de Venn de A y B se sombrea, por vacía, la zona de A que queda fuera de B. ¿Qué conjunto quedó sin elementos?',
        opciones: [
          { id: 'c', texto: 'A − B, la diferencia', correcta: true },
          { id: 'int', texto: 'A ∩ B, la intersección', error: 'CJ-16', siFuera: 'Bien mirar dentro del aro A. Pero A ∩ B es la zona del medio, dentro de los dos aros: la sombreada está fuera de B.' },
          { id: 'vac', texto: 'A, el conjunto completo', error: 'CJ-08', siFuera: 'Bien ver que la zona es de A. Pero solo se sombreó la parte de A que está fuera de B: la del medio puede tener elementos.' },
        ],
        porque: 'La zona de A que está fuera de B reúne los elementos de A que no están en B: es A − B. Si está vacía, todo A queda dentro de B.',
      },
      fuente: 'O’Connor y Robertson, «John Venn», MacTutor; Stanford Encyclopedia of Philosophy, «Diagrams».',
    },
    ejemplos: null,
    resuelve: resuelveDe('operaciones', VE),
    // Ahora tú: 0 una operación por extensión · 1 con complemento en U · 2 simplificar con una condición (examen).
    ahoraTu: ahoraDe('operaciones', 'Ubica la zona de la operación antes de escribir.', VE),
  };

  {
    const s = (...xs) => xs, U6 = rango(1, 6), U8 = rango(1, 8), U9 = rango(1, 9), U10 = rango(1, 10);
    const e3 = { A: s(1, 3, 5), B: s(3, 4) }, e2 = { A: s(2, 4, 6, 8), B: s(4, 5, 6) };
    const m4 = rango(1, 12).filter(x => x % 4 === 0), m6 = rango(1, 12).filter(x => x % 6 === 0);
    const c13 = { A: s(1, 2, 3, 4), B: s(3, 4, 5, 6) }, c14 = { A: s(2, 3, 5, 7), B: s(1, 3, 5, 9) };
    comprobar('ejemplos de la idea 3', [[llaves(uni(e3.A, e3.B)), '{1; 3; 4; 5}'], [llaves(inter(e2.A, e2.B)), '{4; 6}'], [llaves(dif(e2.A, e2.B)), '{2; 8}'],
      [llaves(dif(U6, [1, 2, 5])), '{3; 4; 6}'], [llaves(inter([1, 3], [2, 4])), '∅'], [llaves(simd([1, 2, 3, 4], [3, 4, 5])), '{1; 2; 5}'],
      [llaves(dif(U8, uni([1, 2, 3], [3, 4]))), '{5; 6; 7; 8}'], [llaves(inter(U10.filter(x => x % 2 === 0), U10.filter(x => x > 6))), '{8; 10}'], [uni(m4, m6).length, 4],
      [llaves(inter(dif(U9, c13.A), c13.B)), '{5; 6}'], [llaves(simd(c14.A, c14.B)), '{1; 2; 7; 9}'], [12 + 9 - 2 * 4, 13]]);
    operaciones.ejemplos = [
      ejemplo({ nivel: 1, titulo: 'Una unión',
        enunciado: 'Sean A = {1; 3; 5} y B = {3; 4}. Halla A ∪ B.',
        datos: [D_UNI],
        solucion: [{ texto: 'Se juntan los elementos de los dos conjuntos. El 3 está en los dos y se escribe una vez.' }],
        respuesta: [A, ' ∪ ', B, ' = ', F('{1; 3; 4; 5}')] }),
      ejemplo({ nivel: 1, titulo: 'Una intersección',
        enunciado: 'Sean A = {2; 4; 6; 8} y B = {4; 5; 6}. Halla A ∩ B.',
        datos: [D_INT],
        solucion: [{ texto: 'Se quedan los elementos que están en A y también en B: el 4 y el 6.' }],
        respuesta: [A, ' ∩ ', B, ' = ', F('{4; 6}')] }),
      ejemplo({ nivel: 1, titulo: 'Una diferencia',
        enunciado: 'Sean A = {2; 4; 6; 8} y B = {4; 5; 6}. Halla A − B.',
        datos: [D_DIF],
        solucion: [{ texto: 'De A se quitan los que también están en B, el 4 y el 6. El 5 no se toca: no es de A.' }],
        respuesta: [A, ' − ', B, ' = ', F('{2; 8}')] }),
      ejemplo({ nivel: 1, titulo: 'Un complemento',
        enunciado: 'Sean U = {1; 2; 3; 4; 5; 6} y A = {1; 2; 5}. Halla A′.',
        datos: [D_COMP],
        solucion: [{ texto: 'Son los elementos de U que no están en A.' }],
        respuesta: [A, '′ = ', F('{3; 4; 6}')] }),
      ejemplo({ nivel: 1, titulo: 'Sin nada en común',
        enunciado: 'Sean A = {1; 3} y B = {2; 4}. Halla A ∩ B.',
        datos: [D_INT],
        solucion: [{ texto: 'Ningún elemento está en los dos conjuntos: la intersección es vacía. Se dice que A y B son disjuntos.' }],
        respuesta: [A, ' ∩ ', B, ' = ', F('∅')] }),
      ejemplo({ nivel: 2, titulo: 'En uno solo',
        enunciado: 'Sean A = {1; 2; 3; 4} y B = {3; 4; 5}. Halla A Δ B.',
        datos: [D_SIMD],
        solucion: [{ texto: 'El 3 y el 4 están en los dos y no entran. Quedan los que están en uno solo: el 1 y el 2 de A, y el 5 de B.' }],
        respuesta: [A, ' Δ ', B, ' = ', F('{1; 2; 5}')] }),
      ejemplo({ nivel: 2, titulo: 'Lo que queda afuera',
        enunciado: 'Sean U = {1; 2; …; 8}, A = {1; 2; 3} y B = {3; 4}. Halla (A ∪ B)′.',
        datos: [D_UNI, D_COMP],
        solucion: [{ texto: 'Primero el paréntesis: A ∪ B = {1; 2; 3; 4}.' }, { texto: 'Después, lo de U que no está en esa unión.' }],
        respuesta: ['(', A, ' ∪ ', B, ')′ = ', F('{5; 6; 7; 8}')] }),
      ejemplo({ nivel: 2, titulo: 'El orden de la resta',
        enunciado: 'Sean A = {a; b; c} y B = {b; c; d; e}. Halla B − A.',
        datos: ['B − A: los elementos de B que no están en A.'],
        solucion: [{ texto: 'B − A empieza por B: de B se quitan los que están en A, que son b y c.' }],
        respuesta: [B, ' − ', A, ' = ', F('{d; e}')] }),
      ejemplo({ nivel: 2, titulo: 'Con dos propiedades',
        enunciado: 'En U = {1; 2; …; 10}, A son los pares y B los mayores que 6. Halla A ∩ B.',
        datos: [D_INT],
        solucion: [{ texto: 'A = {2; 4; 6; 8; 10} y B = {7; 8; 9; 10}. Los dos tienen el 8 y el 10.' }],
        respuesta: [A, ' ∩ ', B, ' = ', F('{8; 10}')] }),
      ejemplo({ nivel: 2, titulo: 'Contar una unión',
        enunciado: 'En U = {1; 2; …; 12}, A son los múltiplos de 4 y B los múltiplos de 6. ¿Cuántos elementos tiene A ∪ B?',
        datos: [D_UNI, D_N],
        solucion: [{ texto: 'A = {4; 8; 12} y B = {6; 12}. El 12 está en los dos y se cuenta una vez.', ecuacion: [A, ' ∪ ', B, ' = {4; 6; 8; 12}', SEP, 'n(', A, ' ∪ ', B, ') = ', F('4')] }],
        respuesta: ['n(', A, ' ∪ ', B, ') = ', F('4')] }),
      ejemplo({ nivel: 3, titulo: 'Uno dentro del otro', pos: 4, correcta: 'el conjunto B',
        enunciado: 'Los conjuntos A y B cumplen A ⊂ B. ¿A qué es igual A ∪ B?',
        datos: ['A ⊂ B: todo elemento de A también es elemento de B.', D_UNI],
        solucion: [{ texto: 'Todo elemento de A ya está en B: juntar A con B no agrega nada a B.' }],
        respuesta: [F('el conjunto B')],
        otras: [['el conjunto A', 'es lo que da A ∩ B cuando A ⊂ B.'], ['∅', 'solo pasaría si los dos fueran vacíos.'], ['U', 'supone que B es todo el universo.'], ['B − A', 'quita lo de A, y la unión no quita nada.']] }),
      ejemplo({ nivel: 3, titulo: 'Sin elementos comunes', pos: 0, correcta: 'el conjunto A',
        enunciado: 'Los conjuntos A y B cumplen A ∩ B = ∅. ¿A qué es igual A − B?',
        datos: [D_INT, D_DIF],
        solucion: [{ texto: 'A − B quita de A lo que está en B. Como A y B no comparten nada, no se quita ningún elemento.' }],
        respuesta: [F('el conjunto A')],
        otras: [['∅', 'quita todo A, y solo se quita lo común.'], ['el conjunto B', 'da la resta al revés, B − A, que aquí es B.'], ['A ∪ B', 'agrega lo de B, y la resta no agrega.'], ['U', 'supone que A es todo el universo.']] }),
      ejemplo({ nivel: 3, titulo: 'Complemento y cruce', pos: 1, correcta: '{5; 6}',
        enunciado: 'Sean U = {1; 2; …; 9}, A = {1; 2; 3; 4} y B = {3; 4; 5; 6}. Halla A′ ∩ B.',
        datos: [D_COMP, D_INT],
        solucion: [{ texto: 'A′ = {5; 6; 7; 8; 9}. De ellos, en B están el 5 y el 6.' }],
        otras: [['{3; 4}', 'cruza A con B, sin el complemento.'], ['{7; 8; 9}', 'da lo que queda fuera de A y de B.'], ['{1; 2}', 'da A − B.'], ['{3; 4; 5; 6}', 'da B entero.']] }),
      ejemplo({ nivel: 3, titulo: 'Las dos diferencias', pos: 2, correcta: '{1; 2; 7; 9}',
        enunciado: 'Sean A = {2; 3; 5; 7} y B = {1; 3; 5; 9}. Halla (A − B) ∪ (B − A).',
        datos: [D_DIF, D_UNI],
        solucion: [{ texto: 'A − B = {2; 7} y B − A = {1; 9}. Se juntan: es lo que está en uno solo, A Δ B.' }],
        otras: [['{3; 5}', 'da la intersección.'], ['{2; 7}', 'se queda con A − B.'], ['{1; 2; 3; 5; 7; 9}', 'da la unión, con lo común.'], ['{1; 9}', 'se queda con B − A.']] }),
      ejemplo({ nivel: 3, titulo: 'Contar en uno solo', pos: 3, correcta: '13',
        enunciado: 'Se sabe que n(A) = 12, n(B) = 9 y n(A ∩ B) = 4. ¿Cuánto vale n(A Δ B)?',
        datos: [D_SIMD, D_N],
        solucion: [{ texto: 'Solo en A hay 12 − 4 = 8 elementos y solo en B, 9 − 4 = 5.', ecuacion: ['8 + 5 = ', F('13')] }],
        otras: [['21', 'suma 12 + 9 sin quitar lo común.'], ['17', 'da la unión, 12 + 9 − 4.'], ['8', 'cuenta solo los de A.'], ['5', 'cuenta solo los de B.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Idea 4: contar con dos conjuntos ----------
  // Objeto: el diagrama del aula con fútbol (A) y vóley (B), con cuántos hay en cada región (arit-venn).
  // Cambia: n(A), n(B) y cuántos juegan los dos. · Permanece: cada alumno está en una sola región. · Progresa: las cuatro
  // regiones y su suma. · Se reserva: el total con todos en algún deporte (Predice). · Debe verse: n(A) + n(B) cuenta dos
  // veces la zona del medio.
  const regiones2 = v => ({ A: v.a - v.x, AB: v.x, B: v.b - v.x });
  comprobar('Predice de la idea 4', [[20 + 17 - 32, 5], [20 - 5, 15], [17 - 5, 12], [32 - 20, 12], [32 - 17, 15], [20 - 17, 3]]);
  const conteo = {
    id: 'conteo',
    titulo: 'Contar con dos conjuntos',
    pregunta: '¿Cómo se cuenta a la gente de dos grupos sin contar a nadie dos veces?',
    temas: ['Diagramas de Venn y Carroll', 'Operaciones con conjuntos'],
    pieza: VE,
    aprendizaje: 'Se cuenta A ∪ B sumando n(A) y n(B) y restando una vez n(A ∩ B); un diagrama de Carroll lo ordena.',
    actividad: 'Cambiar cuántos juegan cada deporte y ver cómo se reparten las regiones.',
    lee: {
      tarjetas: [
        { titulo: 'El aula y sus deportes', texto: 'En el aula se preguntó quién juega fútbol y quién juega vóley. Algunos alumnos juegan los dos deportes. Cada uno tiene su credencial con la marca de los deportes que juega.',
          pieza: FE, dibujo: feria({ escena: 'credenciales', alumnos: [['Ana', 1, 0], ['Beto', 1, 1], ['Ceci', 0, 1], ['Dani', 1, 0], ['Eva', 1, 1], ['Félix', 0, 1], ['Gaby', 1, 0], ['Hugo', 0, 0]].map(([t, a, b]) => ({ t, grupos: { o: !!a, i: !!b } })), nota: ['cuadrado: fútbol · círculo: vóley', 'marca llena: lo juega'] }) },
        { titulo: 'Contar por regiones', texto: 'En el diagrama, A son los que juegan fútbol y B los que juegan vóley. Cada región tiene su número: los de solo fútbol, los de los dos y los de solo vóley. Cada alumno está en una sola región.',
          pieza: VE, dibujo: venn({ A: 'solo A', AB: 'los dos', B: 'solo B' }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos juegan fútbol, cuántos vóley y cuántos los dos. Mira cómo cambia cada región y cuántos alumnos suman entre todas.' },
      ],
    },
    juega: {
      pieza: VE,
      consigna: 'Elige cuántos juegan fútbol, n(A), cuántos vóley, n(B), y cuántos los dos. Mira el número de cada región.',
      mision: {
        texto: 'Deja en cero a los que juegan solo vóley.',
        logrado: v => v.x === v.b,
        bien: ['Todos los de vóley juegan también fútbol: B ⊂ A.'],
        pista: 'Haz que «los dos» sea igual a n(B).',
      },
      voz: 'Cuenta cada región una sola vez.',
      leyenda: [
        { s: A, t: 'los que juegan fútbol' },
        { s: B, t: 'los que juegan vóley' },
      ],
      controles: [
        { id: 'a', etiqueta: 'n(A), fútbol', color: 'c-o', min: 4, max: 20, paso: 1, inicio: 14, decimales: 0 },
        { id: 'b', etiqueta: 'n(B), vóley', color: 'c-i', min: 4, max: 20, paso: 1, inicio: 9, decimales: 0 },
        { id: 'x', etiqueta: 'Los dos', min: 0, max: 4, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => venn(regiones2(v)),
      lectura: v => { const r = regiones2(v); return [`${r.A} + ${r.AB} + ${r.B} = ${r.A + r.AB + r.B} alumnos`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En un aula de 32 alumnos, 20 juegan fútbol y 17 juegan vóley. Todos juegan al menos uno de los dos deportes. ¿Cuántos juegan los dos?',
      datos: ['Cada alumno juega fútbol, vóley o los dos.'],
      voz: 'Antes de responder, compara los datos con el tamaño del aula.',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'resta', texto: '3', error: 'CJX-RESTA', siFuera: 'Bien comparar los dos grupos. Pero restar 20 − 17 = 3 dice cuántos más juegan fútbol, no cuántos juegan los dos.' },
        { id: 'solo', texto: '12', error: 'CJX-SOLO-OTRO', siFuera: 'Bien quitar del aula a los de fútbol. Pero 32 − 20 = 12 son los que no juegan fútbol: juegan solo vóley.' },
        { id: 'soloA', texto: '15', error: 'CJX-SOLO-OTRO', siFuera: 'Bien quitar del aula a los de vóley. Pero 32 − 17 = 15 son los que juegan solo fútbol.' },
      ],
      dibujo: venn({ A: '?', AB: '?', B: '?', '': 'ninguno: 0' }, { datos: { universo: 'U: 32 alumnos' } }),
      revelar: venn({ A: '15', AB: '5', B: '12', '': 'ninguno: 0' }, { datos: { universo: 'U: 32 alumnos' }, estado: { resalta: ['AB'] } }),
      coincide: 'Coincide: 20 + 17 = 37 pasa de 32 en 5, los que se contaron dos veces.',
      noCoincide: 'Revisemos: ¿cuántas veces se cuenta en 20 + 17 a quien juega los dos?',
    },
    mira: {
      haz: ['Busca los contados dos veces', 'Llena las otras zonas', 'Suma las tres zonas'],
      pieza: VE,
      datos: venn({ A: { t: '15', paso: 2 }, AB: { t: '5', paso: 1 }, B: { t: '12', paso: 2 }, '': 'ninguno: 0' }, { datos: { universo: 'U: 32 alumnos' } }).datos,
      voz: 'La zona del medio está en los dos aros.',
      pasos: [
        { estado: { paso: 0, resalta: ['A', 'AB', 'B'] }, texto: 'Al sumar los dos deportes, quien juega los dos se cuenta en los 20 y otra vez en los 17.', ecuacion: ['n(', A, ') + n(', B, ') = 20 + 17 = 37'] },
        { estado: { paso: 1, resalta: ['AB'] }, texto: 'En el aula hay 32, y todos juegan algo. Lo que sobra son los contados dos veces: los de la zona del medio.', ecuacion: ['37 − 32 = ', F('5')] },
        { estado: { paso: 2 }, texto: 'Con el medio se llenan las otras regiones: solo fútbol y solo vóley.', ecuacion: ['20 − 5 = 15', SEP, '17 − 5 = 12'] },
        { estado: { paso: 2 }, texto: 'Las tres regiones suman el aula. Esa es la fórmula de la unión.', ecuacion: ['n(', A, ' ∪ ', B, ') = 20 + 17 − 5 = 32'] },
      ],
    },
    regla: {
      texto: 'Para contar dos grupos sin repetir, se suman y se resta una vez a los que están en los dos. Un diagrama de Carroll pone las mismas regiones en una tabla: cada fila y cada columna tienen su suma al final.',
      ecuacion: formula('n(A ∪ B) = n(A) + n(B) − n(A ∩ B)'),
      condicion: 'n(A) y n(B) cuentan también a los que están en los dos; por eso los de solo A son n(A − B) = n(A) − n(A ∩ B). Quien no está en ningún grupo se suma aparte para llegar a n(U).',
      voz: 'Los de la zona del medio se cuentan una vez.',
      dibujo: { pieza: TA, datos: { columnas: [{ t: '' }, { t: 'vóley', color: 'i' }, { t: 'no vóley' }, { t: 'suma' }], cabeza: true,
        filas: [[{ t: 'fútbol', color: 'o' }, '5', '15', '20'], ['no fútbol', '12', '0', '12'], ['suma', '17', '15', '32']] }, estado: {} },
    },
    // En el mundo: quién fue Carroll. Fuentes leídas (23 dic): O'Connor y Robertson, «Charles Dodgson», MacTutor (profesor
    // de matemática, seudónimo Lewis Carroll, Alicia en 1865, The Game of Logic); Stanford Encyclopedia of Philosophy,
    // «Diagrams» (diagramas cuadrados; el complemento de un conjunto es una región del dibujo y no el fondo).
    mundo: {
      hecho: 'El diagrama del autor de Alicia',
      parrafos: [
        'Charles Dodgson fue profesor de matemática, pero se lo conoce por su seudónimo, Lewis Carroll, y por su libro Alicia en el país de las maravillas, de 1865. También escribió libros de lógica, como El juego de la lógica.',
        'Sus diagramas son cuadrados partidos en casillas y, al contrario de los aros de Venn, en ellos lo que no pertenece a un conjunto tiene una casilla para sí, en vez de quedar como el fondo del dibujo.',
      ],
      pregunta: {
        texto: 'En un diagrama de Carroll de 40 alumnos, la fila «fútbol» suma 22, la columna «vóley» suma 15 y la casilla «fútbol y vóley» tiene 7. ¿Cuántos hay en la casilla «no fútbol y no vóley»?',
        opciones: [
          { id: 'c', texto: '10', correcta: true },
          { id: 'suma', texto: '3', error: 'CJ-09', siFuera: 'Bien quitar a los de fútbol y a los de vóley. Pero los 7 que juegan los dos se quitaron dos veces: 40 − 22 − 15 = 3.' },
          { id: 'fila', texto: '18', error: 'CJX-SOLO-OTRO', siFuera: 'Bien quitar a los de fútbol. Pero 40 − 22 = 18 son todos los de la fila «no fútbol», y 8 de ellos juegan vóley.' },
        ],
        porque: 'La fila «no fútbol» suma 40 − 22 = 18. Su casilla «vóley» tiene 15 − 7 = 8, así que en la otra quedan 18 − 8 = 10.',
      },
      fuente: 'O’Connor y Robertson, «Charles Dodgson», MacTutor; Stanford Encyclopedia of Philosophy, «Diagrams».',
    },
    ejemplos: null,
    resuelve: resuelveDe('conteo', VE),
    // Ahora tú: 0 unión, solo uno o solo A · 1 con los que no están en ninguno · 2 diagrama de Carroll (examen).
    ahoraTu: ahoraDe('conteo', 'Dibuja las regiones antes de sumar.', VE),
  };

  {
    comprobar('ejemplos de la idea 4', [[15 + 10 - 4, 21], [15 - 4, 11], [40 - 30, 10], [18 + 12 - 25, 5], [12 - 7, 5], [30 + 25 - (50 - 10), 15], [28 + 20 - 35, 13], [35 - 13, 22],
      [40 - 22 - (15 - 6), 9], [60 - 15, 45], [20 + 18 - 30, 8], [80 - 15 - 50, 15], [50 - 28 - 12, 10], [30 - 10, 20], [26 + 19 - 35, 10], [35 - 10, 25], [12 + 9 + 5, 26]]);
    conteo.ejemplos = [
      ejemplo({ nivel: 1, titulo: 'La unión de dos grupos',
        enunciado: 'En un club, 15 socios nadan, 10 corren y 4 hacen las dos cosas. ¿Cuántos socios nadan o corren?',
        datos: [D_NUNI],
        solucion: [{ texto: 'Los 4 que hacen las dos cosas están en los 15 y en los 10: se restan una vez.', ecuacion: ['15 + 10 − 4 = ', F('21')] }],
        respuesta: [F('21'), ' socios'] }),
      ejemplo({ nivel: 1, titulo: 'Solo una cosa',
        enunciado: 'En un club, 15 socios nadan y 4 de ellos también corren. ¿Cuántos solo nadan?',
        datos: ['n(A − B) = n(A) − n(A ∩ B)'],
        solucion: [{ texto: 'De los que nadan se quitan los que también corren.', ecuacion: ['15 − 4 = ', F('11')] }],
        respuesta: [F('11'), ' socios'] }),
      ejemplo({ nivel: 1, titulo: 'Los que no están',
        enunciado: 'En un aula de 40 alumnos, 18 están solo en danza, 7 solo en teatro y 5 en los dos talleres. ¿Cuántos no están en ninguno?',
        datos: ['Estar en algún taller: estar en uno o en varios.'],
        solucion: [{ texto: 'Los que están en algún taller son las tres regiones de los aros: 18 + 7 + 5 = 30.' }, { texto: 'El resto del aula queda afuera de los dos aros.', ecuacion: ['40 − 30 = ', F('10')] }],
        respuesta: [F('10'), ' alumnos'] }),
      ejemplo({ nivel: 1, titulo: 'La zona del medio',
        enunciado: 'Se sabe que n(A ∪ B) = 25, n(A) = 18 y n(B) = 12. ¿Cuánto vale n(A ∩ B)?',
        datos: [D_NUNI],
        solucion: [{ texto: 'Se despeja la intersección de la fórmula de la unión.', ecuacion: ['18 + 12 − 25 = ', F('5')] }],
        respuesta: ['n(', A, ' ∩ ', B, ') = ', F('5')] }),
      ejemplo({ nivel: 1, titulo: 'Una casilla de la tabla',
        enunciado: 'En un grupo hay 12 varones, y 7 de ellos usan lentes. ¿Cuántos varones no usan lentes?',
        datos: [D_CARROLL],
        solucion: [{ texto: 'Los 12 varones se reparten en dos casillas: con lentes y sin lentes.', ecuacion: ['12 − 7 = ', F('5')] }],
        respuesta: [F('5'), ' varones'] }),
      ejemplo({ nivel: 2, titulo: 'Con los que no toman nada',
        enunciado: 'De 50 vecinos, 30 toman té, 25 toman café y 10 no toman ninguno de los dos. ¿Cuántos toman los dos?',
        datos: [D_NUNI, D_NINGUNO],
        solucion: [{ texto: 'Los que toman algo son 50 − 10 = 40: esa es la unión.' }, { texto: 'Con la fórmula de la unión sale la zona del medio.', ecuacion: ['30 + 25 − 40 = ', F('15')] }],
        respuesta: [F('15'), ' vecinos'] }),
      ejemplo({ nivel: 2, titulo: 'Solo uno de los dos',
        enunciado: 'De 35 estudiantes, 28 leen historietas y 20 leen novelas; todos leen alguna de las dos. ¿Cuántos leen solo una?',
        datos: [D_NUNI],
        solucion: [{ texto: 'Los que leen las dos: 28 + 20 − 35 = 13.' }, { texto: 'Los demás leen solo una.', ecuacion: ['35 − 13 = ', F('22')] }],
        respuesta: [F('22'), ' estudiantes'] }),
      ejemplo({ nivel: 2, titulo: 'Dos datos cruzados',
        enunciado: 'De 40 alumnos, 22 son mujeres. 15 alumnos van en bicicleta, y 6 de ellos son mujeres. ¿Cuántos varones no van en bicicleta?',
        // La tabla trae solo los datos del enunciado y marca la casilla pedida.
        datos: [D_CARROLL], figura: { pieza: TA, datos: { columnas: [{ t: '' }, { t: 'bicicleta' }, { t: 'sin bicicleta' }, { t: 'suma' }], cabeza: true,
          filas: [['mujeres', '6', '', '22'], ['varones', '', '?', ''], ['suma', '15', '', '40']] }, estado: {} },
        solucion: [{ texto: 'Varones: 40 − 22 = 18. Varones en bicicleta: 15 − 6 = 9.' }, { texto: 'La fila de los varones suma 18: los 9 de bicicleta y los que se piden.', ecuacion: ['18 − 9 = ', F('9')] }],
        respuesta: [F('9'), ' varones'] }),
      ejemplo({ nivel: 2, titulo: 'Al menos una mascota',
        enunciado: 'De 60 familias, 15 no tienen ni perro ni gato. ¿Cuántas tienen al menos una de las dos mascotas?',
        datos: [D_NINGUNO],
        solucion: [{ texto: '«Al menos una» es la unión: todas menos las que no tienen ninguna.', ecuacion: ['60 − 15 = ', F('45')] }],
        respuesta: [F('45'), ' familias'] }),
      ejemplo({ nivel: 2, titulo: 'Lo mínimo que se cruzan',
        enunciado: 'En un aula de 30 alumnos, 20 juegan fútbol y 18 juegan vóley. Como mínimo, ¿cuántos juegan los dos?',
        datos: [D_NUNI, 'La unión no puede pasar de 30.'],
        solucion: [{ texto: 'La intersección es menor cuanto mayor es la unión. La unión más grande posible es el aula entera.', ecuacion: ['20 + 18 − 30 = ', F('8')] }],
        respuesta: ['Como mínimo, ', F('8'), ' alumnos'] }),
      ejemplo({ nivel: 3, titulo: 'Una encuesta de programas', pos: 0, correcta: '15',
        enunciado: 'De 80 encuestados, 50 ven noticias, 40 ven deportes y 15 no ven ninguno de los dos. ¿Cuántos ven solo deportes?',
        datos: [D_NUNI, D_NINGUNO],
        solucion: [{ texto: 'Unión: 80 − 15 = 65. Ven los dos: 50 + 40 − 65 = 25.' }, { texto: 'De los que ven deportes se quitan los que ven los dos.', ecuacion: ['40 − 25 = ', F('15')] }],
        otras: [['25', 'da los que ven los dos.'], ['40', 'da todos los de deportes.'], ['30', 'resta 80 − 50: son los que no ven noticias, no los de solo deportes.'], ['10', 'resta 25 − 15.']] }),
      ejemplo({ nivel: 3, titulo: 'Quién baila', pos: 1, correcta: '20',
        enunciado: 'En una reunión de 50 personas, 28 son mujeres y 30 bailan. Hay 12 varones que no bailan. ¿Cuántas mujeres bailan?',
        datos: [D_CARROLL],
        solucion: [{ texto: 'Varones: 50 − 28 = 22. Varones que bailan: 22 − 12 = 10.' }, { texto: 'La columna de los que bailan suma 30.', ecuacion: ['30 − 10 = ', F('20')] }],
        otras: [['10', 'da los varones que bailan.'], ['18', 'resta 30 − 12, mezclando la fila y la columna.'], ['8', 'da las mujeres que no bailan.'], ['16', 'resta 28 − 12.']] }),
      ejemplo({ nivel: 3, titulo: 'Partes del aula', pos: 2, correcta: '100',
        enunciado: 'En un aula, 3/5 juegan fútbol, 1/2 juega vóley y 1/5 juega los dos. Si 10 alumnos no juegan ninguno, ¿cuántos alumnos hay?',
        datos: [D_NUNI],
        solucion: [{ texto: 'Juegan algo 3/5 + 1/2 − 1/5 = 9/10 del aula. No juegan 1/10, que son 10 alumnos.', ecuacion: ['10 · 10 = ', F('100')] }],
        otras: [['50', 'toma 1/5 como la parte que no juega.'], ['90', 'da los que juegan algo.'], ['10', 'da los que no juegan.'], ['200', 'toma 1/20 como la parte que no juega.']] }),
      ejemplo({ nivel: 3, titulo: 'Solo uno con la unión', pos: 3, correcta: '25',
        enunciado: 'Se sabe que n(A) = 26, n(B) = 19 y n(A ∪ B) = 35. ¿Cuántos elementos están en uno solo de los dos conjuntos?',
        datos: [D_NUNI, D_SIMD],
        solucion: [{ texto: 'n(A ∩ B) = 26 + 19 − 35 = 10. La unión sin la zona del medio deja los de uno solo.', ecuacion: ['35 − 10 = ', F('25')] }],
        otras: [['10', 'da la zona del medio.'], ['45', 'suma 26 + 19.'], ['16', 'da solo A.'], ['35', 'da la unión.']] }),
      ejemplo({ nivel: 3, titulo: 'Desde las tres regiones', pos: 4, correcta: '26',
        enunciado: 'Se sabe que n(A − B) = 12, n(B − A) = 9 y n(A ∩ B) = 5. ¿Cuánto vale n(A ∪ B)?',
        datos: [D_DIF, D_UNI],
        solucion: [{ texto: 'Las tres son regiones distintas del diagrama: se suman sin restar nada.', ecuacion: ['12 + 9 + 5 = ', F('26')] }],
        otras: [['21', 'olvida la zona del medio.'], ['16', 'resta la zona del medio en vez de sumarla.'], ['31', 'suma la zona del medio dos veces.'], ['17', 'suma solo A − B y la zona del medio.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Idea 5: tres conjuntos en el diagrama ----------
  // Objeto: los tres talleres de la feria, danza (A), ajedrez (B) y teatro (C), en un diagrama de tres aros (arit-venn).
  // Cambia: cuántos están en los tres. · Permanece: los datos de cada taller y de cada pareja (15, 12, 10; 6, 5, 4).
  // · Progresa: las ocho regiones, llenadas desde el centro. · Se reserva: «exactamente dos» (Predice). · Debe verse: cada
  // dato de pareja ya trae a los del centro.
  const T3 = { nA: 15, nB: 12, nC: 10, nAB: 6, nAC: 5, nBC: 4 };
  const desdeCentro = (d, x) => { const ab = d.nAB - x, ac = d.nAC - x, bc = d.nBC - x;
    return { a: d.nA - ab - ac - x, b: d.nB - ab - bc - x, c: d.nC - ac - bc - x, ab, ac, bc, abc: x }; };
  const suma3 = r => r.a + r.b + r.c + r.ab + r.ac + r.bc + r.abc;
  const PRED5 = { ab: 8 - 3, ac: 7 - 3, bc: 5 - 3, abc: 3 };
  comprobar('Predice de la idea 5', [[PRED5.ab + PRED5.ac + PRED5.bc, 11], [8 + 7 + 5, 20], [20 - 3, 17], [20 - 2 * 3, 14], [suma3(desdeCentro(T3, 4)), 26], [desdeCentro(T3, 4).bc, 0]]);
  const tresGrupos = {
    id: 'tres-grupos',
    titulo: 'Tres conjuntos en el diagrama',
    pregunta: '¿Cómo se reparten los datos de tres grupos en el diagrama de Venn?',
    temas: ['Diagramas de Venn y Carroll', 'Operaciones con conjuntos'],
    pieza: VE,
    aprendizaje: 'Con tres conjuntos, el diagrama se llena desde el centro: cada dato de una pareja incluye a los que están en los tres.',
    actividad: 'Cambiar cuántos están en los tres talleres y ver cómo cambian las ocho regiones.',
    lee: {
      tarjetas: [
        { titulo: 'Tres talleres en la feria', texto: 'En la feria hay tres talleres: danza, ajedrez y teatro. Algunos alumnos se inscribieron en uno solo, otros en dos y unos pocos en los tres. Cada credencial lleva las marcas de sus talleres.',
          pieza: FE, dibujo: feria({ escena: 'credenciales', alumnos: [['Ana', 1, 0, 0], ['Beto', 1, 1, 0], ['Ceci', 0, 1, 1], ['Dani', 1, 1, 1], ['Eva', 0, 0, 1], ['Félix', 1, 0, 1], ['Gaby', 0, 1, 0], ['Hugo', 1, 0, 0]].map(([t, a, b, c]) => ({ t, grupos: { o: !!a, i: !!b, h: !!c } })), nota: ['cuadrado: danza · círculo: ajedrez', 'triángulo: teatro', 'marca llena: está inscrito'] }) },
        { titulo: 'Ocho regiones', texto: 'Con tres aros, el diagrama tiene ocho regiones: tres de un solo taller, tres de dos talleres, el centro con los que están en los tres, y la zona de afuera. Cada alumno está en una sola región.',
          pieza: VE, dibujo: venn3({ A: 'solo A', B: 'solo B', C: 'solo C', ABC: 'los tres' }) },
        { titulo: 'Qué mirar al jugar', texto: 'Los totales de cada taller y de cada pareja de talleres no cambian. Mueve cuántos están en los tres y mira qué pasa con las demás regiones.' },
      ],
    },
    juega: {
      pieza: VE,
      consigna: 'Danza tiene 15, ajedrez 12 y teatro 10. Las parejas: A y B, 6; A y C, 5; B y C, 4. Mueve el centro.',
      mision: {
        texto: 'Deja en cero a los de ajedrez y teatro que no están en danza.',
        logrado: v => desdeCentro(T3, v.x).bc === 0,
        bien: ['Los de ajedrez y teatro están todos también en danza: ese dato ya traía el centro.'],
        pista: 'El dato de ajedrez y teatro incluye a los del centro.',
      },
      voz: 'Llena el diagrama desde el centro hacia afuera.',
      leyenda: [
        { s: A, t: 'danza' },
        { s: B, t: 'ajedrez' },
        { s: C, t: 'teatro' },
      ],
      controles: [
        { id: 'x', etiqueta: 'En los tres', min: 0, max: 4, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => venn3(reg3(desdeCentro(T3, v.x))),
      lectura: v => { const r = desdeCentro(T3, v.x); return ['solo ', B, ' y ', C, `: ${T3.nBC} − ${v.x} = ${r.bc}`, SEP, `en algún taller: ${suma3(r)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra feria, 8 alumnos están en danza y ajedrez, 7 en danza y teatro, y 5 en ajedrez y teatro; cada dato incluye a los 3 que están en los tres. ¿Cuántos están en exactamente dos talleres?',
      datos: ['Exactamente dos: en dos talleres y no en el tercero.'],
      voz: 'Ubica cada dato en el diagrama antes de sumar.',
      opciones: [
        { id: 'c', texto: '11', correcta: true },
        { id: 'suma', texto: '20', error: 'CJX-PARES-INCLUSIVOS', siFuera: 'Bien sumar las tres parejas. Pero cada dato trae a los 3 del centro: sumando 8 + 7 + 5, así sale 20.' },
        { id: 'una', texto: '17', error: 'CJX-RESTA-UNA', siFuera: 'Bien restar a los del centro. Pero están en cada una de las tres parejas: restándolos una vez, así sale 17.' },
        { id: 'menos', texto: '14', error: 'CJ-11', siFuera: 'Bien quitar el centro de cada pareja. Pero luego volviste a sumarlo, y eso da «al menos dos»: así sale 14.' },
      ],
      dibujo: venn3({ AB: '?', AC: '?', BC: '?', ABC: '3' }),
      revelar: venn3({ AB: '5', AC: '4', BC: '2', ABC: '3' }, { estado: { resalta: ['AB', 'AC', 'BC'] } }),
      coincide: 'Coincide: 5 + 4 + 2 = 11. Los del centro están en tres talleres, no en dos.',
      noCoincide: 'Revisemos: ¿cuántas veces aparecen los 3 del centro en 8 + 7 + 5?',
    },
    mira: {
      haz: ['Llena danza y ajedrez', 'Llena las otras parejas', 'Junta exactamente dos', 'Agrega el centro'],
      pieza: VE,
      datos: venn3({ ABC: '3', AB: { t: '5', paso: 1 }, AC: { t: '4', paso: 2 }, BC: { t: '2', paso: 2 } }).datos,
      voz: 'Desde el centro hacia afuera.',
      pasos: [
        { estado: { paso: 0, resalta: ['ABC'] }, texto: 'El centro es lo único que se sabe sin restar: 3 alumnos están en los tres talleres.', ecuacion: ['n(', A, ' ∩ ', B, ' ∩ ', C, ') = 3'] },
        { estado: { paso: 1, resalta: ['AB', 'ABC'] }, texto: 'Los 8 de danza y ajedrez ocupan dos regiones: la de solo esos dos y el centro. La primera tiene 8 − 3.', ecuacion: ['8 − 3 = 5'] },
        { estado: { paso: 2, resalta: ['AC', 'BC'] }, texto: 'Lo mismo con las otras dos parejas.', ecuacion: ['7 − 3 = 4', SEP, '5 − 3 = 2'] },
        { estado: { paso: 2, resalta: ['AB', 'AC', 'BC'] }, texto: 'Exactamente dos son las tres regiones de solo dos talleres, sin el centro.', ecuacion: ['5 + 4 + 2 = ', F('11')] },
        { estado: { paso: 2, resalta: ['AB', 'AC', 'BC', 'ABC'] }, texto: 'Al menos dos agrega el centro, una vez.', ecuacion: ['11 + 3 = 14'] },
      ],
    },
    regla: {
      texto: 'El diagrama de tres conjuntos se llena desde el centro. Cada dato de una pareja incluye a los del centro: solo A y B es n(A ∩ B) − n(A ∩ B ∩ C). Para la unión se suman los tres, se restan las parejas y se suma el centro: es el conteo por inclusión y exclusión.',
      ecuacion: formula('n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)'),
      condicion: 'los datos de cada taller y de cada pareja cuentan a todos los que están ahí, también a los del centro. Si se dan las regiones, solo se suman.',
      voz: 'Primero el centro; después las parejas; al final, cada taller.',
      // El diagrama del Predice ya lleno desde el centro (8 − 3, 7 − 3 y 5 − 3). Sin letras nuevas en las regiones, y sin
      // las restas escritas: «7 − 3» no cabe en su región y pisaba los aros.
      dibujo: venn3({ AB: '5', AC: '4', BC: '2', ABC: '3' }),
    },
    // En el mundo: los colores de una página web. Fuente leída (23 dic): W3C, CSS Color Module Level 4 (repositorio
    // w3c/csswg-drafts): un color se da con sus componentes rojo, verde y azul, de 0 a 255; en la tabla de colores con
    // nombre, yellow es 255 255 0, cyan 0 255 255, magenta 255 0 255 y white 255 255 255.
    mundo: {
      hecho: 'Tres luces en cada color de la pantalla',
      parrafos: [
        'En una página web, cada color se escribe con tres números de 0 a 255: cuánta luz roja, cuánta verde y cuánta azul lleva; con 0, esa luz está apagada.',
        'En la lista oficial de colores de la web, el amarillo es (255; 255; 0): rojo y verde encendidos, azul apagado. El cian es (0; 255; 255) y el blanco, (255; 255; 255), con las tres luces.',
      ],
      pregunta: {
        texto: 'R, V y Z son los conjuntos de colores que encienden la luz roja, la verde y la azul (Z, por la z de azul). ¿En qué región está el magenta, (255; 0; 255)?',
        opciones: [
          { id: 'c', texto: 'R ∩ Z, sin V: solo rojo y azul', correcta: true },
          { id: 'con', texto: 'R ∩ Z ∩ V, el centro', error: 'CJ-10', siFuera: 'Bien cruzar el rojo con el azul. Pero en el centro también está encendida la verde, y el magenta la tiene en 0: ahí está el blanco.' },
          { id: 'uni', texto: 'Solo en R: fuera de V y de Z', error: 'CJ-16', siFuera: 'Bien ver que enciende la roja. Pero también enciende la azul: no está en la región de solo R.' },
        ],
        porque: 'El magenta enciende la roja y la azul, pero no la verde: está en la región de solo esos dos, como en «exactamente dos».',
      },
      fuente: 'W3C, CSS Color Module Level 4, colores con nombre (repositorio w3c/csswg-drafts).',
    },
    ejemplos: null,
    resuelve: resuelveDe('tres-grupos', VE),
    // Ahora tú: 0 leer regiones dadas · 1 exactamente dos o al menos dos desde las parejas · 2 ninguno o solo uno con la
    // fórmula de tres (examen).
    ahoraTu: ahoraDe('tres-grupos', 'Ubica cada dato en su región.', VE),
  };

  {
    const r1 = { a: 4, b: 3, c: 5, ab: 2, ac: 1, bc: 3, abc: 2 };
    const r2 = { a: 6, b: 2, c: 4, ab: 4, ac: 3, bc: 5, abc: 2, fuera: 4 };
    comprobar('ejemplos de la idea 5', [[r1.a + r1.ab + r1.ac + r1.abc, 9], [r1.a + r1.b + r1.c, 12], [r1.ab + r1.ac + r1.bc, 6], [r2.ab + r2.ac + r2.bc + r2.abc, 14], [suma3(r2) + r2.fuera, 30],
      [7 - 2, 5], [20 + 18 + 15 - (7 + 6 + 5) + 3, 38], [20 - (7 - 3) - (6 - 3) - 3, 10], [r2.a + r2.b + r2.c, 12], [30 - 26, 4],
      [100 - (40 + 35 + 30 - 12 - 10 - 8 + 5), 20], [10 + 7 + 6 - 3 * 2, 17], [60 - 5 - 12 - 3, 40], [25 - (8 - 3) - (6 - 3) - 3, 14], [6 + 5 + 4 + 3 + 2, 20]]);
    tresGrupos.ejemplos = [
      ejemplo({ nivel: 1, titulo: 'Todo un aro',
        enunciado: 'El diagrama trae cuántos alumnos hay en cada región de los talleres A, B y C. ¿Cuánto vale n(A)?',
        datos: ['n(A): todos los que están en el aro A, en cualquiera de sus regiones.'], figura: venn3(reg3(r1)),
        solucion: [{ texto: 'El aro A tiene cuatro regiones: solo A, A con B, A con C y el centro.', ecuacion: ['4 + 2 + 1 + 2 = ', F('9')] }],
        respuesta: ['n(', A, ') = ', F('9')] }),
      ejemplo({ nivel: 1, titulo: 'Un solo taller',
        enunciado: 'En el diagrama de los talleres A, B y C, ¿cuántos alumnos están en un solo taller?',
        datos: [D_EXACTO], figura: venn3(reg3(r1)),
        solucion: [{ texto: 'Son las tres regiones de afuera de cada aro: solo A, solo B y solo C.', ecuacion: ['4 + 3 + 5 = ', F('12')] }],
        respuesta: [F('12'), ' alumnos'] }),
      ejemplo({ nivel: 1, titulo: 'Exactamente dos',
        enunciado: 'En el diagrama de los talleres A, B y C, ¿cuántos alumnos están en exactamente dos talleres?',
        datos: [D_EXACTO], figura: venn3(reg3(r1)),
        solucion: [{ texto: 'Son las tres regiones de solo dos talleres; el centro no entra.', ecuacion: ['2 + 1 + 3 = ', F('6')] }],
        respuesta: [F('6'), ' alumnos'] }),
      ejemplo({ nivel: 1, titulo: 'Al menos dos',
        enunciado: 'En otro diagrama, las regiones de solo dos talleres tienen 4, 3 y 5 alumnos, y el centro tiene 2. ¿Cuántos están en al menos dos talleres?',
        datos: [D_EXACTO],
        solucion: [{ texto: 'Al menos dos: las de dos talleres y también el centro.', ecuacion: ['4 + 3 + 5 + 2 = ', F('14')] }],
        respuesta: [F('14'), ' alumnos'] }),
      ejemplo({ nivel: 1, titulo: 'Fuera de los tres',
        enunciado: 'En un grupo de 30 alumnos, 26 están en alguno de los tres talleres. ¿Cuántos no están en ninguno?',
        datos: ['Ninguno: n(U) − n(A ∪ B ∪ C).'],
        solucion: [{ texto: 'Los que están en algún taller son la unión de los tres.', ecuacion: ['30 − 26 = ', F('4')] }],
        respuesta: [F('4'), ' alumnos'] }),
      ejemplo({ nivel: 2, titulo: 'Desde el centro',
        enunciado: 'Se sabe que n(A ∩ B) = 7 y n(A ∩ B ∩ C) = 2. ¿Cuántos elementos están en A y en B, pero no en C?',
        datos: [D_INCL],
        solucion: [{ texto: 'Los 7 de A ∩ B ocupan dos regiones: solo A y B, y el centro.', ecuacion: ['7 − 2 = ', F('5')] }],
        respuesta: [F('5'), ' elementos'] }),
      ejemplo({ nivel: 2, titulo: 'La unión de tres',
        enunciado: 'Se sabe que n(A) = 20, n(B) = 18, n(C) = 15; n(A ∩ B) = 7, n(A ∩ C) = 6, n(B ∩ C) = 5 y n(A ∩ B ∩ C) = 3. Halla n(A ∪ B ∪ C).',
        datos: [D_NUNI3],
        solucion: [{ texto: 'Se suman los tres, se restan las tres parejas y se suma el centro.', ecuacion: ['53 − 18 + 3 = ', F('38')] }],
        respuesta: ['n(', A, ' ∪ ', B, ' ∪ ', C, ') = ', F('38')] }),
      ejemplo({ nivel: 2, titulo: 'Solo en un aro',
        enunciado: 'Se sabe que n(A) = 20, n(A ∩ B) = 7, n(A ∩ C) = 6 y n(A ∩ B ∩ C) = 3. ¿Cuántos están solo en A?',
        // El diagrama trae solo lo que el enunciado da directo (el centro) y marca lo que se pide.
        datos: [D_INCL], figura: venn3({ A: '?', ABC: '3' }),
        solucion: [{ texto: 'Desde el centro: solo A y B tiene 7 − 3 = 4; solo A y C, 6 − 3 = 3.' }, { texto: 'Del aro A se quitan esas dos regiones y el centro.', ecuacion: ['20 − 4 − 3 − 3 = ', F('10')] }],
        respuesta: [F('10'), ' elementos'] }),
      ejemplo({ nivel: 2, titulo: 'Leer un diagrama completo',
        enunciado: 'El diagrama trae cuántas personas hay en cada región. ¿Cuántas están en un solo conjunto?',
        datos: [D_EXACTO], figura: venn3(reg3(r2)),
        solucion: [{ texto: 'Son las regiones de solo A, solo B y solo C; el 4 de afuera no está en ninguno.', ecuacion: ['6 + 2 + 4 = ', F('12')] }],
        respuesta: [F('12'), ' personas'] }),
      ejemplo({ nivel: 2, titulo: 'El total del grupo',
        enunciado: 'En el diagrama, ¿cuántas personas hay contando a todas?',
        datos: ['n(U): todas las regiones, también la de afuera.'], figura: venn3(reg3(r2)),
        solucion: [{ texto: 'Se suman las ocho regiones: cada persona está en una sola.', ecuacion: ['6 + 2 + 4 + 4 + 3 + 5 + 2 + 4 = ', F('30')] }],
        respuesta: [F('30'), ' personas'] }),
      ejemplo({ nivel: 3, titulo: 'Tres diarios', pos: 1, correcta: '20',
        enunciado: 'De 100 personas, 40 leen el diario A, 35 el B y 30 el C; 12 leen A y B, 10 A y C, 8 B y C, y 5 los tres. ¿Cuántas no leen ninguno?',
        datos: [D_NUNI3],
        solucion: [{ texto: 'Unión: 105 − 30 + 5 = 80.', ecuacion: ['100 − 80 = ', F('20')] }],
        otras: [['25', 'no suma el centro al final.'], ['5', 'da los que leen los tres.'], ['15', 'suma el centro dos veces.'], ['80', 'da los que leen alguno.']] }),
      ejemplo({ nivel: 3, titulo: 'Exactamente dos talleres', pos: 2, correcta: '17',
        enunciado: 'Hay 10 alumnos en danza y ajedrez, 7 en danza y teatro y 6 en ajedrez y teatro; en cada dato se cuentan los 2 de los tres talleres. ¿Cuántos están en exactamente dos?',
        datos: [D_INCL, D_EXACTO],
        solucion: [{ texto: 'Cada pareja trae a los 2 del centro: se restan de cada una.', ecuacion: ['8 + 5 + 4 = ', F('17')] }],
        otras: [['23', 'suma las parejas sin restar el centro.'], ['21', 'resta el centro una sola vez.'], ['19', 'da «al menos dos»: suma el centro al final.'], ['15', 'resta el centro cuatro veces.']] }),
      ejemplo({ nivel: 3, titulo: 'En un solo taller', pos: 3, correcta: '40',
        enunciado: 'De 60 alumnos, 5 no están en ningún taller, 12 están en exactamente dos y 3 en los tres. ¿Cuántos están en un solo taller?',
        datos: [D_EXACTO],
        solucion: [{ texto: 'Cada alumno está en ninguno, uno, dos o tres talleres: esos grupos suman 60.', ecuacion: ['60 − 5 − 12 − 3 = ', F('40')] }],
        otras: [['43', 'no quita a los de los tres.'], ['55', 'quita solo a los de ninguno.'], ['45', 'no quita a los de ninguno.'], ['48', 'quita solo a los de exactamente dos.']] }),
      ejemplo({ nivel: 3, titulo: 'Solo ajedrez', pos: 4, correcta: '14',
        enunciado: 'En ajedrez hay 25 alumnos; 8 están también en danza, 6 también en teatro, y 3 en los tres talleres. ¿Cuántos están solo en ajedrez?',
        datos: ['En el diagrama, A es danza, B es ajedrez y C es teatro.', D_INCL], figura: venn3({ B: '?', ABC: '3' }),
        solucion: [{ texto: 'Desde el centro: solo ajedrez y danza, 8 − 3 = 5; solo ajedrez y teatro, 6 − 3 = 3.', ecuacion: ['25 − 5 − 3 − 3 = ', F('14')] }],
        otras: [['11', 'resta 8 y 6 enteros.'], ['17', 'olvida restar el centro.'], ['8', 'resta 25 − 8 − 6 − 3.'], ['22', 'resta solo el centro.']] }),
      ejemplo({ nivel: 3, titulo: 'Desde las regiones', pos: 0, correcta: '20',
        enunciado: 'En un grupo, 6 están solo en A, 5 solo en B, 4 solo en C, 3 en exactamente dos conjuntos y 2 en los tres. ¿Cuántos hay en A ∪ B ∪ C?',
        datos: [D_EXACTO],
        solucion: [{ texto: 'Los datos ya son regiones distintas: se suman una vez cada una.', ecuacion: ['6 + 5 + 4 + 3 + 2 = ', F('20')] }],
        otras: [['15', 'suma solo los de un taller.'], ['18', 'olvida a los de los tres.'], ['26', 'cuenta tres veces a los de exactamente dos.'], ['22', 'cuenta dos veces el centro.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Idea 6: pares ordenados y producto cartesiano ----------
  // Objeto: la carta del comedor de la feria y la tabla de pedidos (plato; bebida) (arit-feria, carta; arit-tabla).
  // Cambia: cuántos platos y cuántas bebidas. · Permanece: un pedido es un par, primero el plato. · Progresa: la tabla de
  // pedidos y su número. · Se reserva: los pares al revés, (bebida; plato) (Predice). · Debe verse: el orden importa.
  // Nombres con iniciales distintas: en la tabla, cada pedido se escribe con iniciales, (g; j) es (guiso; jugo).
  // Ninguna inicial es a, b, c ni d: esas letras son las de los pares de la regla, (a; b) y (c; d).
  const PLATOS = ['guiso', 'sopa', 'lomo', 'pollo'], BEBIDAS = ['jugo', 'té', 'mate', 'refresco'];
  const ab = t => t[0];
  const tablaPares = (np, nb, al = false) => ({ columnas: [{ t: '' }, ...(al ? PLATOS.slice(0, np).map(t => ({ t, color: 'o' })) : BEBIDAS.slice(0, nb).map(t => ({ t, color: 'i' })))], cabeza: true, filasMax: 4,
    filas: (al ? BEBIDAS.slice(0, nb) : PLATOS.slice(0, np)).map(f => [{ t: f, color: al ? 'i' : 'o' }, ...(al ? PLATOS.slice(0, np) : BEBIDAS.slice(0, nb)).map(c => `(${ab(f)}; ${ab(c)})`)]) });
  comprobar('idea 6', [[3 * 4, 12], [3 * 2, 6]]);
  const cartesiano = {
    id: 'cartesiano',
    titulo: 'Pares ordenados y producto cartesiano',
    pregunta: '¿Cuántos pares se forman con dos conjuntos, y por qué importa el orden?',
    temas: ['Producto cartesiano'],
    pieza: TA,
    aprendizaje: 'Un par (a; b) tiene orden: A × B reúne los pares con a ∈ A y b ∈ B, y n(A × B) = n(A) · n(B).',
    actividad: 'Cambiar cuántos platos y bebidas hay y contar los pedidos de la tabla.',
    lee: {
      tarjetas: [
        { titulo: 'El comedor de la feria', texto: 'El comedor de la feria tiene una carta con platos y bebidas. Cada pedido es un plato con una bebida, y se anota en la libreta así: (guiso; jugo), primero el plato y después la bebida.',
          pieza: FE, dibujo: feria({ escena: 'carta', titulo: 'Comedor de la feria', platos: PLATOS.slice(0, 3), bebidas: BEBIDAS.slice(0, 2) }) },
        { titulo: 'Un par ordenado', texto: 'Una anotación como (guiso; jugo) es un par ordenado: tiene un primer lugar y un segundo lugar. Si A es el conjunto de platos y B el de bebidas, el primer elemento sale de A y el segundo, de B.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos platos y cuántas bebidas tiene la carta. La tabla pone cada plato en una fila y cada bebida en una columna: cada casilla es un pedido.' },
      ],
    },
    juega: {
      pieza: TA,
      consigna: 'Elige cuántos platos, de A, y cuántas bebidas, de B, tiene la carta. Cada casilla es un pedido (plato; bebida), escrito con iniciales.',
      mision: {
        texto: 'Arma una carta con doce pedidos distintos.',
        logrado: v => v.p * v.b === 12,
        bien: ['Doce pedidos: tres platos con cuatro bebidas, o cuatro platos con tres.'],
        pista: 'Cuenta filas por columnas.',
      },
      voz: 'Cada plato abre una fila de pedidos.',
      leyenda: [
        { s: A, t: 'los platos, en las filas' },
        { s: B, t: 'las bebidas, en las columnas' },
      ],
      controles: [
        { id: 'p', etiqueta: 'Platos', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'b', etiqueta: 'Bebidas', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ pieza: TA, datos: tablaPares(v.p, v.b), estado: {} }),
      lectura: v => ['n(', A, ' × ', B, `) = ${v.p} · ${v.b} = ${v.p * v.b} ${v.p * v.b === 1 ? 'pedido' : 'pedidos'}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La carta tiene 3 platos y 2 bebidas. Ana anota cada pedido como (plato; bebida). Beto anota los mismos pedidos como (bebida; plato). ¿Qué pasa con sus dos listas de pares?',
      datos: ['Un par (a; b) tiene primer lugar y segundo lugar.'],
      voz: '(guiso; jugo) y (jugo; guiso): ¿son el mismo par?',
      opciones: [
        { id: 'c', texto: 'Tienen el mismo número de pares, pero no los mismos pares', correcta: true },
        { id: 'igual', texto: 'Son la misma lista de pares', error: 'CJ-14', siFuera: 'Es cierto que hablan de los mismos pedidos. Pero un par tiene orden: (guiso; jugo) no es igual a (jugo; guiso).' },
        { id: 'otro', texto: 'Beto tiene menos pares que Ana', error: 'CJX-ORDEN-CUENTA', siFuera: 'Bien ver que las listas no son iguales. Pero cada pedido de Ana está en la lista de Beto, dado vuelta: tienen tantos pares como Ana.' },
        { id: 'doble', texto: 'Al juntar las dos listas no aparece ningún par nuevo', error: 'CJ-14', siFuera: 'Bien ver que hablan de los mismos pedidos. Pero ningún par de Ana está en la lista de Beto: al juntarlas hay 12 pares distintos.' },
      ],
      dibujo: feria({ escena: 'carta', titulo: 'Comedor de la feria', platos: PLATOS.slice(0, 3), bebidas: BEBIDAS.slice(0, 2), nota: ['Ana: (plato; bebida)', 'Beto: (bebida; plato)'] }),
      revelar: { pieza: TA, datos: tablaPares(3, 2, true), estado: {} },
      coincide: 'Coincide: B × A tiene 2 · 3 = 6 pares, igual que A × B, pero cada uno al revés.',
      noCoincide: 'Revisemos: ¿(guiso; jugo) está en la lista de Beto?',
    },
    mira: {
      haz: ['Arma todos los pedidos', 'Voltea el par', 'Mira los pares de Beto'],
      pieza: TA,
      datos: { columnas: [{ t: '' }, { t: 'jugo', color: 'i' }, { t: 'té', color: 'i' }], cabeza: true,
        filas: PLATOS.slice(0, 3).map((f, i) => [{ t: f, color: 'o' }, ...BEBIDAS.slice(0, 2).map((c, j) => ({ t: `(${ab(f)}; ${ab(c)})`, paso: i === 0 && j === 0 ? 0 : 1 }))]) },
      voz: 'El primer lugar sale de A; el segundo, de B.',
      pasos: [
        { estado: { paso: 0, fila: 0 }, texto: 'Ana anota (guiso; jugo): el plato en el primer lugar, la bebida en el segundo. En la tabla va con iniciales: (g; j).', ecuacion: ['(g; j) ∈ ', A, ' × ', B] },
        { estado: { paso: 1 }, texto: 'Cada plato va con cada bebida: tres filas de dos pedidos. Ana tiene seis pares.', ecuacion: ['n(', A, ' × ', B, ') = 3 · 2 = 6'] },
        { estado: { paso: 1, fila: 0 }, texto: 'Beto escribe primero la bebida: (jugo; guiso). Es otro par, porque su primer lugar es otro.', ecuacion: ['(j; g) ≠ (g; j)'] },
        { estado: { paso: 1 }, texto: 'Beto también tiene dos bebidas con tres platos: seis pares. Son tantos como los de Ana, pero ninguno es igual.', ecuacion: ['n(', B, ' × ', A, ') = 2 · 3 = 6', SEP, A, ' × ', B, ' ≠ ', B, ' × ', A] },
      ],
    },
    regla: {
      texto: 'Dos pares (a; b) y (c; d) son iguales solo si a = c y b = d. El producto cartesiano A × B reúne los pares (a; b) con a ∈ A y b ∈ B. Tiene n(A) · n(B) pares. A × B y B × A tienen tantos pares uno como otro, pero no son iguales.',
      ecuacion: ['n(', A, ' × ', B, ') = n(', A, ') · n(', B, ')'],
      condicion: 'A y B tienen una cantidad finita de elementos. También vale cuando A = B: A × A tiene n(A) · n(A) pares, y el orden sigue importando: (1; 2) ≠ (2; 1).',
      voz: 'Primero de A, después de B.',
    },
    // En el mundo: el orden de las coordenadas. Fuente: IETF, RFC 7946, The GeoJSON Format (2016), sección 3.1.1. Texto
    // leído (23 dic) en el borrador del grupo de trabajo (repositorio geojson/draft-geojson, «Position»): «The first two
    // elements are longitude and latitude […] precisely in that order».
    mundo: {
      hecho: 'Un formato de mapas con el orden fijo',
      parrafos: [
        'Un punto de la Tierra se ubica con dos números: su latitud y su longitud. El formato de mapas GeoJSON fija el orden en que se guardan: primero la longitud y después la latitud, precisamente en ese orden.',
        'Si alguien guarda el par en el otro orden, el primer número se toma como longitud y el punto queda dibujado en otro lugar del mapa.',
      ],
      pregunta: {
        texto: 'En GeoJSON se guardaron dos estaciones: la primera como (−77; −12) y la segunda como (−12; −77). ¿Cuál de las dos tiene latitud −12?',
        opciones: [
          { id: 'c', texto: 'La primera: su segundo número es −12', correcta: true },
          { id: 'seg', texto: 'La segunda: su primer número es −12', error: 'CJ-14', siFuera: 'Bien buscar el −12 en cada par. Pero en GeoJSON el primer lugar es la longitud: la segunda estación tiene longitud −12 y latitud −77.' },
          { id: 'igual', texto: 'Las dos: tienen los mismos números', error: 'CJ-14', siFuera: 'Es cierto que usan los mismos dos números. Pero un par tiene orden, y la latitud es solo el número del segundo lugar.' },
        ],
        porque: 'La latitud va en el segundo lugar del par. En (−77; −12) el segundo número es −12; en (−12; −77) es −77. Son dos pares distintos.',
      },
      fuente: 'IETF, RFC 7946, «The GeoJSON Format» (2016), sección 3.1.1 (leída en el borrador, repositorio geojson/draft-geojson).',
    },
    ejemplos: null,
    resuelve: resuelveDe('cartesiano', TA),
    // Ahora tú: 0 un par de A × B o cuántos pedidos · 1 igualdad de pares · 2 producto desde n[P(A)] (examen).
    ahoraTu: ahoraDe('cartesiano', 'Lee qué piden: un par, o cuántos pares hay.', TA),
  };

  {
    const A6 = [1, 2, 3, 4], B6 = [2, 4, 6], pares6 = A6.flatMap(a => B6.map(b => [a, b])).filter(([a, b]) => a + b === 6);
    const m = [1, 2, 3].flatMap(a => [1, 2, 3].map(b => [a, b])).filter(([a, b]) => a < b);
    comprobar('ejemplos de la idea 6', [[4 * 3, 12], [5 * 3, 15], [5 - 1, 4], [11 - 2, 9], [3 * 3, 9], [Math.log2(8) * 5, 15], [m.length, 3],
      [(5 + 1) / 2, 3], [8 - 3, 5], [3 * 5, 15], [Math.log2(16) * Math.log2(8), 12], [pares6.length, 2], [5 * 3 - 3 * 3, 6]]);
    cartesiano.ejemplos = [
      ejemplo({ nivel: 1, titulo: 'Todos los pares',
        enunciado: 'Sean A = {1; 2} y B = {x; y}. Escribe A × B por extensión.',
        datos: [D_PROD],
        solucion: [{ texto: 'Cada elemento de A va primero, con cada elemento de B después.' }],
        respuesta: [F('{(1; x); (1; y); (2; x); (2; y)}'.replace(/ /g, '\u00a0'))] }),
      ejemplo({ nivel: 1, titulo: 'Contar pares',
        enunciado: 'Si n(A) = 4 y n(B) = 3, ¿cuántos pares tiene A × B?',
        datos: [D_NPROD],
        solucion: [{ texto: 'Cada uno de los 4 elementos de A forma un par con cada uno de los 3 de B.', ecuacion: ['4 · 3 = ', F('12')] }],
        respuesta: [F('12'), ' pares'] }),
      ejemplo({ nivel: 1, titulo: '¿Es el mismo par?',
        enunciado: '¿Es verdad que (2; 5) = (5; 2)?',
        datos: [D_PAR],
        solucion: [{ texto: 'Los primeros lugares son 2 y 5, que no son iguales.' }],
        respuesta: [F('No'), ': el orden importa'] }),
      ejemplo({ nivel: 1, titulo: '¿Pertenece?',
        enunciado: 'Sean A = {1; 2; 3} y B = {4; 5}. ¿Es verdad que (4; 2) ∈ A × B?',
        datos: [D_PROD],
        solucion: [{ texto: 'En A × B, el primer lugar es de A. El 4 no está en A.' }],
        respuesta: [F('No'), ': 4 ∉ ', A] }),
      ejemplo({ nivel: 1, titulo: 'Los menús',
        enunciado: 'Un menú es un par (entrada; segundo). Hay 5 entradas y 3 segundos. ¿Cuántos menús distintos hay?',
        datos: [D_NPROD],
        solucion: [{ texto: 'Cada entrada va con cada segundo.', ecuacion: ['5 · 3 = ', F('15')] }],
        respuesta: [F('15'), ' menús'] }),
      ejemplo({ nivel: 2, titulo: 'Dos pares iguales',
        enunciado: 'Los pares (x + 1; 7) y (5; y − 2) son iguales. Halla x e y.',
        datos: [D_PAR],
        solucion: [{ texto: 'Se igualan lugar por lugar: x + 1 = 5 y 7 = y − 2.', ecuacion: ['x = ', F('4'), SEP, 'y = ', F('9')] }],
        respuesta: ['x = ', F('4'), ' e y = ', F('9')] }),
      ejemplo({ nivel: 2, titulo: 'Al revés',
        enunciado: 'Sean A = {a; b} y B = {1; 2; 3}. ¿Cuántos pares de B × A empiezan con 1?',
        datos: [D_PROD],
        solucion: [{ texto: 'En B × A el primer lugar es de B. Los que empiezan con 1 son (1; a) y (1; b).' }],
        respuesta: [F('2'), ' pares'] }),
      ejemplo({ nivel: 2, titulo: 'Un conjunto consigo mismo',
        enunciado: 'Sea A = {0; 1; 2}. ¿Cuántos pares tiene A × A?',
        datos: [D_NPROD],
        solucion: [{ texto: 'Los dos lugares salen de A, y el orden sigue importando: (0; 1) y (1; 0) son pares distintos.', ecuacion: ['3 · 3 = ', F('9')] }],
        respuesta: [F('9'), ' pares'] }),
      ejemplo({ nivel: 2, titulo: 'Con el conjunto potencia',
        enunciado: 'A tiene 8 subconjuntos y B tiene 5 elementos. ¿Cuántos pares tiene A × B?',
        datos: [D_NPOT, D_NPROD],
        solucion: [{ texto: '8 = 2 · 2 · 2: A tiene 3 elementos.', ecuacion: ['3 · 5 = ', F('15')] }],
        respuesta: [F('15'), ' pares'] }),
      ejemplo({ nivel: 2, titulo: 'Pares con una condición',
        enunciado: 'Sea A = {1; 2; 3}. ¿Cuántos pares (a; b) de A × A cumplen a < b?',
        datos: [D_PROD],
        solucion: [{ texto: `Se revisan los nueve pares: cumplen ${m.map(([a, b]) => `(${a}; ${b})`).join(', ')}.` }],
        respuesta: [F('3'), ' pares'] }),
      ejemplo({ nivel: 3, titulo: 'Igualdad de examen', pos: 2, correcta: '15',
        enunciado: 'Los pares (2x − 1; 8) y (5; y + x) son iguales. ¿Cuánto vale x · y?',
        datos: [D_PAR],
        solucion: [{ texto: 'Primer lugar: 2x − 1 = 5, así que x = 3. Segundo lugar: y + 3 = 8, así que y = 5.', ecuacion: ['3 · 5 = ', F('15')] }],
        otras: [['8', 'suma x + y.'], ['12', 'toma x = 2 al despejar: resta 1 en vez de sumarlo.'], ['3', 'da solo el valor de x.'], ['40', 'multiplica 8 por 5.']] }),
      ejemplo({ nivel: 3, titulo: 'Desde las potencias', pos: 3, correcta: '12',
        enunciado: 'Se sabe que n[P(A)] = 16 y n[P(B)] = 8. ¿Cuántos pares tiene A × B?',
        datos: [D_NPOT, D_NPROD],
        solucion: [{ texto: '16 = 2⁴ y 8 = 2³: A tiene 4 elementos y B, 3.', ecuacion: ['4 · 3 = ', F('12')] }],
        otras: [['128', 'multiplica los subconjuntos, 16 · 8.'], ['7', 'suma 4 + 3.'], ['32', 'usa las mitades, 8 · 4.'], ['24', 'multiplica 8 por 3.']] }),
      ejemplo({ nivel: 3, titulo: 'Pares que suman seis', pos: 4, correcta: '2',
        enunciado: 'Sean A = {1; 2; 3; 4} y B = {2; 4; 6}. ¿Cuántos pares (a; b) de A × B cumplen a + b = 6?',
        datos: [D_PROD],
        solucion: [{ texto: 'Para cada b se busca a = 6 − b en A: con b = 2, a = 4; con b = 4, a = 2; con b = 6, a = 0, que no está en A.' }],
        otras: [['3', 'cuenta también (0; 6), y 0 ∉ A.'], ['12', 'cuenta todos los pares.'], ['4', 'cuenta cada par dos veces.'], ['1', 'cuenta solo (2; 4).']] }),
      ejemplo({ nivel: 3, titulo: 'Los pares de los dos productos', pos: 0, correcta: '1',
        enunciado: 'Sean A = {1; 2} y B = {2; 3}. ¿Cuántos pares tienen en común A × B y B × A?',
        datos: [D_PROD],
        solucion: [{ texto: 'A × B = {(1; 2); (1; 3); (2; 2); (2; 3)} y B × A = {(2; 1); (2; 2); (3; 1); (3; 2)}. El único par que está en las dos listas es (2; 2).' }],
        otras: [['4', 'da n(A × B), sin cruzar.'], ['0', 'cree que el orden impide todo par común.'], ['2', 'además de (2; 2), toma (2; 3) y (3; 2) como un mismo par.'], ['8', 'suma los dos productos.']] }),
      ejemplo({ nivel: 3, titulo: 'Una resta de productos', pos: 1, correcta: '6',
        enunciado: 'Si n(A) = 5 y n(B) = 3, ¿cuánto vale n(A × B) − n(B × B)?',
        datos: [D_NPROD],
        solucion: [{ texto: 'n(A × B) = 5 · 3 = 15 y n(B × B) = 3 · 3 = 9.', ecuacion: ['15 − 9 = ', F('6')] }],
        otras: [['2', 'resta 5 − 3.'], ['8', 'suma 5 + 3.'], ['0', 'cree que los dos productos tienen lo mismo.'], ['16', 'resta 25 − 9.']] }),
    ];
  }

  // ====================================================================================================================
  // ---------- Laboratorio ----------
  // «Conteo con universo» (rehecha en la etapa 18 con la notación de la unidad): el total del aula, n(A), n(B) y los dos;
  // la zona de afuera es la de los que no juegan ninguno. Los que están en los dos no pueden ser más que A ni que B, y
  // A ∪ B no puede pasar de U.
  function cuentasU(v) {
    const x = Math.min(v.x, v.a, v.b), u = v.a + v.b - x;
    if (u > v.u) return { ok: false, motivo: `A ∪ B tendría ${u}: más que los ${v.u} de U` };
    return { ok: true, x, sa: v.a - x, sb: v.b - x, ni: v.u - u };
  }
  const unionU = v => { const c = cuentasU(v); return c.ok ? v.a + v.b - c.x : null; };
  const mesaConteo = {
    id: 'conteo-universo', titulo: 'Conteo con universo', pieza: VE,
    consigna: 'Elige el total del aula, cuántos juegan fútbol (A), vóley (B) y los dos. Mira cuántos no juegan ninguno.',
    controles: [
      { id: 'u', etiqueta: 'n(U)', min: 10, max: 60, paso: 1, inicio: 40, decimales: 0 },
      { id: 'a', etiqueta: 'n(A)', color: 'c-o', min: 0, max: 40, paso: 1, inicio: 22, decimales: 0 },
      { id: 'b', etiqueta: 'n(B)', color: 'c-i', min: 0, max: 40, paso: 1, inicio: 15, decimales: 0 },
      { id: 'x', etiqueta: 'Los dos', min: 0, max: 40, paso: 1, inicio: 6, decimales: 0 },
    ],
    dibujo: v => { const c = cuentasU(v); return venn(c.ok ? { A: String(c.sa), AB: String(c.x), B: String(c.sb), '': `ninguno: ${c.ni}` } : {}, { estado: { resalta: c.ok ? [''] : [] } }); },
    lectura: v => { const c = cuentasU(v); return c.ok ? [`ninguno: ${v.u} − (${v.a} + ${v.b} − ${c.x}) = ${c.ni}`] : [c.motivo]; },
    invitaciones: [
      { texto: 'Haz que nadie se quede sin jugar: cero en la zona de afuera.',
        logrado: v => { const c = cuentasU(v); return c.ok && c.ni === 0; },
        bien: 'Ahora U es justo A ∪ B: todos están dentro de algún aro.' },
      { texto: 'Con n(A) + n(B) mayor que n(U), busca el menor «los dos» posible.',
        logrado: v => v.a + v.b > v.u && cuentasU(v).ok && !cuentasU(Object.assign({}, v, { x: v.x - 1 })).ok,
        bien: 'Ese es el mínimo: con uno menos, A ∪ B ya no cabe en U.' },
      { texto: 'Consigue que todos los de B estén también en A.',
        logrado: v => { const c = cuentasU(v); return c.ok && v.b > 0 && c.x === v.b; },
        bien: 'B está incluido en A: la zona «solo B» quedó en cero.' },
      { texto: 'Guarda dos casos con el mismo n(A ∪ B) y distinta intersección.',
        logrado: (v, guardados) => unionU(v) !== null && guardados.some(g => unionU(g) === unionU(v) && cuentasU(g).x !== cuentasU(v).x),
        bien: 'Misma unión, otra intersección: las regiones se repartieron distinto.' },
    ],
  };

  // Mesa «Conjuntos en el espacio» (Mesa 8, 22 dic 2026; docs/3d.md). Cuatro lugares: subconjuntos en las esquinas de un cubo
  // (idea 4), tríos de A × B × C en un edificio (idea 5), tres conjuntos como láminas que se separan por pisos (ideas 2 y 3)
  // y cajas que son elementos de otra caja (idea 1). Todo sale de nucleo/conjuntos3d.js. La lectura no dice cuántos hay en
  // la unión (Predice 3), ni una regla para contar subconjuntos (Predice 4), ni qué pasa si se cambia el orden (Predice 5).
  // Los retos piden guardar: el recorrido corre solo y, sin eso, un reto podía cumplirse al tocar cualquier control justo
  // cuando pasaba lo pedido. guardado3: el caso que está a la vista es uno de los que el alumno guardó (lo decide el motor).
  const M3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/conjuntos3d.js') : self.Conjuntos3D);
  const con3 = v => M3().escena(v), guardado3 = (v, gs) => (gs || []).some(g => M3().mismo(g, v));
  const duro = t => t.replace(/ /g, '\u00a0');   // «n(A) = 2» no se parte al final del renglón
  const verde = t => ({ v: 'c-d', t }), enLista = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0]);
  const mesaEspacio = {
    id: 'espacio-3d', titulo: 'Conjuntos en el espacio', pieza: 'ari-conjuntos-3d',
    consigna: 'Elige un lugar y cuántos conjuntos o elementos entran. Gira para ver lo que queda atrás.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'loncheras', texto: 'Loncheras' }, { valor: 'edificio', texto: 'Edificio' }, { valor: 'talleres', texto: 'Talleres' }, { valor: 'cajas', texto: 'Cajas' }], inicio: 'loncheras' },
      { id: 'k', etiqueta: 'Cuántos entran', min: 1, max: 3, paso: 1, inicio: 3, decimales: 0 },
      { id: 's', etiqueta: 'Separar', min: 0, max: 1, paso: 0.1, inicio: 0.5, decimales: 1 },
      { id: 't', etiqueta: 'Recorrido', color: 'c-d', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.06, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: con3(v).datos, estado: {} }),
    lectura: v => {
      const e = con3(v), va = `${e.i + 1} de ${e.total}: `;
      if (e.caso === 'loncheras') return ['Lonchera ', va, verde(e.sel.nombre)];
      if (e.caso === 'edificio') return e.k === 1 ? ['Piso ', verde(e.sel.nombre), ` de ${e.total}`] : ['Departamento ', va, verde(e.sel.nombre)];
      // Las fichas de cada taller, con su letra y su color. No se escribe cuántos alumnos hay en total (Predice 3).
      if (e.caso === 'talleres') return [verde(e.sel.nombre), e.sel.en.length === 3 ? ' está en los tres. ' : e.sel.en.length ? ` está en ${enLista(e.sel.en.map(j => 'ABC'[j]))}. ` : ' no está en ninguno. ',
        ...e.n.flatMap((n, j) => [...(j ? [' · '] : []), { v: ['c-o', 'c-i', 'c-h'][j], t: duro(`${'ABC'[j]}: ${n}`) }])];
      // Sin «·» entre los tramos: nucleo/ecuacion.js no deja partir el renglón junto a ese signo y a 360 px no cabía.
      return [verde(e.sel.nombre), duro(` ∈ ${'ABC'[e.sel.padre]}`), ...(e.sel.padre ? [', pero ', verde(e.sel.nombre), duro(' ∉ A')] : []), '. ', duro(`n(A) = ${e.n[0]}`)];
    },
    invitaciones: [
      { texto: 'Guarda la lonchera que lleva naranja y manzana, pero no agua.',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'loncheras' && e.k === 3 && e.sel.m === 5 && guardado3(v, gs); },
        testigo: [{ caso: 'loncheras', k: 3, s: 0.5, t: 0.64 }],
        bien: 'Desde la lonchera vacía avanzaste en dos direcciones: naranja y manzana.',
        pista: 'Sigue la varilla de la naranja y sube por la de la manzana. Guarda ahí.' },
      { texto: 'Con tres elementos, guarda dos loncheras contrarias: lo que una lleva, a la otra le falta.',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'loncheras' && e.k === 3 && guardado3(v, gs) && gs.some(g => { const o = con3(g); return o.caso === 'loncheras' && o.k === 3 && o.sel.m + e.sel.m === 7; }); },
        testigo: [{ caso: 'loncheras', k: 3, s: 0.5, t: 0 }, { caso: 'loncheras', k: 3, s: 0.5, t: 0.9 }],
        bien: 'Una es el complemento de la otra, y están en esquinas opuestas del cubo.',
        pista: 'Guarda una lonchera y busca la que lleva justo lo que falta.' },
      { texto: 'En el edificio, guarda el departamento que está justo detrás de (3; x; calle).',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'edificio' && e.sel.nombre === '(3; x; jardín)' && guardado3(v, gs); },
        testigo: [{ caso: 'edificio', k: 3, s: 0.5, t: 0.86 }],
        bien: 'Es (3; x; jardín): el mismo piso y la misma columna, del otro lado.',
        pista: 'Gira el edificio hasta ver la cara que da al jardín.' },
      { texto: 'Junta las tres láminas en el piso y guarda a quien está en los tres talleres.',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'talleres' && e.k === 3 && e.s === 0 && e.sel.en.length === 3 && guardado3(v, gs); },
        testigo: [{ caso: 'talleres', k: 3, s: 0, t: 0.84 }],
        bien: 'Mía está donde se cruzan los círculos. Separa las láminas y verás sus tres fichas.',
        pista: 'Lleva «Separar» a 0 y mira desde arriba dónde se cruzan los círculos.' },
      // Vale todo lo que no está directamente en A: el dado, el trompo y también la caja C (C ∈ B y C ∉ A).
      { texto: 'En las cajas, guarda algo que no sea elemento de A.',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'cajas' && e.sel.padre > 0 && guardado3(v, gs); },
        testigo: [{ caso: 'cajas', k: 3, s: 0.5, t: 0.3 }],
        bien: 'Es elemento de la caja que lo contiene, y esa caja también es un elemento.',
        pista: 'Busca dentro de B o de C: la lectura dice de qué caja es elemento.' },
    ],
  };
  // ====================================================================================================================
  // ---------- Glosario ----------
  // Cada término va en la primera idea que lo usa (Glosario.porIdea); con calidad 2, de 2 a 4 con `simple` por idea.
  // «elemento» es de Lógica proposicional (un solo significado por curso); «diferencia» y «inclusión y exclusión» se
  // definen aquí solo para esta unidad (local), porque el curso ya los usa con otro sentido.
  const GLOSARIO = [
    // Idea 1
    { termino: 'conjunto', formas: ['conjuntos', 'conjunto'], def: 'Una colección de elementos bien definida: de cualquier cosa se puede decir si es elemento o no.',
      ejemplos: ['Las bolillas pares de la tómbola.', '{2; 4; 6}.', 'El de los alumnos del aula.'] },
    { termino: 'cardinal', simbolo: 'n(A)', formas: ['cardinales', 'cardinal'], def: 'El número de elementos distintos de un conjunto A; se escribe n(A).',
      simple: 'Cuántos elementos tiene un conjunto.',
      ejemplos: ['n({7; 8; 9}) = 3.', 'n({a; b}) = 2.', 'n(∅) = 0.'] },
    { termino: 'conjunto vacío', simbolo: '∅', formas: ['conjuntos vacíos', 'conjunto vacío', 'vacío'], def: 'El conjunto que no tiene elementos; se escribe ∅ y su cardinal es 0.',
      simple: 'Un conjunto sin ningún elemento.',
      ejemplos: ['{x ∈ ℕ / x + 3 = 1}.', 'Los meses con 40 días.', 'n(∅) = 0.'] },
    { termino: 'extensión', formas: ['por extensión', 'extensión'], def: 'Manera de escribir un conjunto con la lista de sus elementos, entre llaves.',
      simple: 'Escribir un conjunto con la lista de sus elementos.',
      ejemplos: ['{1; 3; 5; 7}.', '{lunes; martes}.', '{a; e; i; o; u}.'] },
    { termino: 'comprensión', formas: ['por comprensión', 'comprensión'], def: 'Manera de escribir un conjunto con la propiedad que cumplen sus elementos, y solo ellos.',
      simple: 'Escribir un conjunto con la propiedad que lo define.',
      ejemplos: ['{x ∈ ℕ / x < 4}.', '{x / x es vocal}.', '{2k / k ∈ ℕ, k ≤ 3}.'] },
    { termino: 'conjunto unitario', formas: ['conjuntos unitarios', 'conjunto unitario', 'unitario'], def: 'Conjunto que tiene un solo elemento.',
      ejemplos: ['{7}.', '{x ∈ ℕ / 2x = 10}.', '{{1; 2}}, cuyo único elemento es {1; 2}.'] },
    { termino: 'universo', simbolo: 'U', formas: ['universos', 'universo'], def: 'El conjunto que reúne todos los elementos de los que se habla en un problema; se escribe U.',
      ejemplos: ['Las bolillas del 1 al 12.', 'Los alumnos del aula.', 'U = {1; 2; …; 10}.'] },
    // Idea 2
    { termino: 'subconjunto', formas: ['subconjuntos', 'subconjunto'], def: 'B ⊂ A cuando todo elemento de B también es elemento de A.',
      simple: 'Un grupo formado solo con elementos de otro conjunto.',
      ejemplos: ['{2; 4} ⊂ {1; 2; 3; 4}.', '∅ es subconjunto de todo conjunto.', 'A ⊂ A.'] },
    { termino: 'conjunto potencia', simbolo: 'P(A)', formas: ['conjunto potencia'], def: 'El conjunto de todos los subconjuntos de A; si A tiene n(A) elementos, tiene 2 elevado a n(A).',
      simple: 'Todos los grupos que se pueden armar con los elementos.',
      ejemplos: ['P({1}) = {∅; {1}}.', 'P({a; b}) tiene 4 elementos.', 'P(∅) = {∅}.'] },
    { termino: 'subconjunto propio', formas: ['subconjuntos propios', 'subconjunto propio'], def: 'Un subconjunto de A distinto del mismo A.',
      simple: 'Un subconjunto que no es el conjunto completo.',
      ejemplos: ['{1} es subconjunto propio de {1; 2}.', '∅ es subconjunto propio de {1}.', '{1; 2} no lo es de {1; 2}.'] },
    // Idea 3
    { termino: 'unión', simbolo: '∪', formas: ['uniones', 'unión'], def: 'A ∪ B: el conjunto de los elementos que están en A, en B o en los dos.',
      simple: 'Juntar los elementos de los dos conjuntos.',
      ejemplos: ['{1; 2} ∪ {2; 3} = {1; 2; 3}.', 'Los que juegan fútbol o vóley.', 'A ∪ ∅ = A.'] },
    { termino: 'intersección', simbolo: '∩', formas: ['intersecciones', 'intersección'], def: 'A ∩ B: el conjunto de los elementos que están en A y también en B.',
      simple: 'Lo que tienen en común dos conjuntos.',
      ejemplos: ['{1; 2} ∩ {2; 3} = {2}.', 'Los que juegan fútbol y vóley.', 'A ∩ ∅ = ∅.'] },
    { termino: 'diferencia', local: true, formas: ['diferencias', 'diferencia'], def: 'A − B: el conjunto de los elementos de A que no están en B.',
      simple: 'Lo que queda de un conjunto al quitarle lo del otro.',
      ejemplos: ['{1; 2; 3} − {2} = {1; 3}.', 'Los de fútbol que no juegan vóley.', 'A − A = ∅.'] },
    { termino: 'complemento', simbolo: 'A′', formas: ['complementos', 'complemento'], def: 'A′: el conjunto de los elementos del universo U que no están en A.',
      simple: 'Todo lo del universo que no está en el conjunto.',
      ejemplos: ['Con U = {1; 2; 3} y A = {1}, A′ = {2; 3}.', 'U′ = ∅.', '(A′)′ = A.'] },
    { termino: 'diferencia simétrica', simbolo: 'Δ', formas: ['diferencia simétrica'], def: 'A Δ B: los elementos que están en uno solo de los dos conjuntos.',
      ejemplos: ['{1; 2} Δ {2; 3} = {1; 3}.', 'A Δ B = (A − B) ∪ (B − A).', 'A Δ A = ∅.'] },
    { termino: 'diagrama de Venn', formas: ['diagramas de Venn', 'diagrama de Venn'], def: 'Dibujo con un aro por conjunto dentro de un rectángulo, el universo; cada zona es una región.',
      ejemplos: ['Dos aros que se cruzan.', 'Tres aros, con ocho regiones.', 'Un aro dentro de otro si A ⊂ B.'] },
    // Idea 4
    { termino: 'región', formas: ['regiones', 'región'], def: 'Cada zona de un diagrama que no se superpone con otra: cada elemento cae en una sola zona.',
      simple: 'Una zona del diagrama donde cada elemento cae una vez.',
      ejemplos: ['Solo A.', 'La zona de los dos.', 'La de afuera de todos los aros.'] },
    { termino: 'diagrama de Carroll', formas: ['diagramas de Carroll', 'diagrama de Carroll'], def: 'Tabla que reparte un grupo según dos características; cada casilla es una región, y filas y columnas suman sus totales.',
      simple: 'Una tabla que cruza dos características.',
      ejemplos: ['Varones y mujeres por usar o no lentes.', 'Alumnos que juegan o no juegan fútbol y vóley.', 'Sus cuatro casillas suman el total.'] },
    { termino: 'al menos', formas: ['al menos'], def: 'Uno o más; en dos conjuntos, los que están en uno de ellos o en los dos: la unión.',
      simple: 'Uno o más; nunca ninguno.',
      ejemplos: ['Al menos un deporte: uno o los dos.', 'Al menos dos de tres: dos o tres.', 'Lo contrario de «al menos uno» es «ninguno».'] },
    // Idea 5
    { termino: 'exactamente', formas: ['exactamente'], def: 'Justo esa cantidad, ni una más ni una menos: en dos de tres grupos, sin estar en el tercero.',
      simple: 'Ni uno más ni uno menos.',
      ejemplos: ['Exactamente un taller: solo uno de los tres.', 'Exactamente dos: sin el centro.', 'Exactamente tres: el centro.'] },
    { termino: 'inclusión y exclusión', local: true, formas: ['inclusión y exclusión'], def: 'Contar una unión sumando los conjuntos, restando las intersecciones de a dos y sumando la de los tres.',
      simple: 'Sumar los grupos y corregir lo que se contó de más.',
      ejemplos: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B).', 'Con tres conjuntos se suma el centro al final.', 'Sirve para contar sin repetir.'] },
    // Idea 6
    { termino: 'par ordenado', formas: ['pares ordenados', 'par ordenado'], def: 'Dos elementos escritos en un orden, (a; b): a es la primera componente y b, la segunda.',
      simple: 'Dos datos escritos en un orden fijo.',
      ejemplos: ['(guiso; jugo).', '(2; 5): primero el 2, después el 5.', '(3; 3) también es un par.'] },
    { termino: 'producto cartesiano', simbolo: '×', formas: ['producto cartesiano', 'productos cartesianos'], def: 'A × B: los pares (a; b) con a ∈ A y b ∈ B; tiene n(A) · n(B) pares.',
      simple: 'Todos los pares con el primero de un conjunto y el segundo del otro.',
      ejemplos: ['{1; 2} × {x} = {(1; x); (2; x)}.', 'Platos por bebidas: los pedidos.', 'n(A × B) = n(A) · n(B).'] },
    { termino: 'componente', formas: ['componentes', 'componente'], def: 'Cada uno de los dos lugares de un par ordenado: el primero y el segundo.',
      ejemplos: ['En (4; 7), la primera es 4.', 'En (4; 7), la segunda es 7.', 'Dos pares son iguales si sus componentes coinciden.'] },
  ];

  const IDEAS = [pertenencia, potencia, operaciones, conteo, tresGrupos, cartesiano];
  return {
    unidad: 'aritmetica.conjuntos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/conjuntos-practica/motor.js', '/nucleo/kit/piezas/arit-feria.js', '/nucleo/kit/piezas/arit-venn.js', '/nucleo/kit/piezas/arit-tabla.js', '/nucleo/conjuntos3d.js', '/nucleo/kit/piezas/ari-conjuntos-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-kermes.js', '/contenido/escenas/aritmetica/conjuntos.js'],
    letras: {
      U: 'el universo: todos los elementos de los que se habla',
      A: 'un conjunto: en la feria, las bolillas, las frutas, los de fútbol, danza o los platos',
      B: 'otro conjunto: los múltiplos de 3, los de vóley, ajedrez o las bebidas',
      C: 'un tercer conjunto: el taller de teatro',
      x: 'un elemento cualquiera',
      n: 'el cardinal: n(A) es el número de elementos distintos de A',
      P: 'el conjunto potencia: P(A) reúne los subconjuntos de A',
      a: 'la primera componente de un par (a; b)',
      b: 'la segunda componente de un par (a; b)',
      k: 'un número natural cualquiera',
    },
    glosario: GLOSARIO,
    laboratorio: [mesaEspacio, mesaConteo],
    historia: {
      texto: 'Los conjuntos no nacieron como dibujos escolares. En el siglo XIX, Georg Cantor estudiaba series trigonométricas y terminó comparando colecciones infinitas por correspondencias: así distinguió tamaños de infinito. Las operaciones de esta unidad preparan ese lenguaje: pertenecer, incluir y combinar no significan lo mismo. Los aros que usamos son una ayuda para ver relaciones, no una demostración.',
      pregunta: '¿Cómo compararías dos colecciones sin contarlas?',
      fuente: { titulo: 'O’Connor y Robertson, Georg Cantor — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Cantor/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). La mesa 3D
    // conserva su lista de la Mesa 8.
    laboratorioIdeas: {
      'espacio-3d': ['pertenencia', 'conteo', 'potencia', 'cartesiano'],
      'conteo-universo': ['conteo'],
    },
    ideas: IDEAS,
  };
});
