/*
 * Teoría de «Conjuntos» (aritmetica.conjuntos). Molde: docs/teoria.md.
 * Fuente del contenido: docs/teoria/matriz/aritmetica.json (unidad 2) y docs/teoria/fuentes/historia-ecuaciones.pdf.
 * Errores: los AT-* son hipótesis de diseño (la matriz no atribuye prevalencias): confundir ∈ con ⊂, contar dos
 * veces la intersección, olvidar el vacío en el conjunto potencia, tomar los pares como no ordenados.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: ver cada operación como una condición de pertenencia y contar sin repetir la intersección.
 *   Persona y condiciones: postulante de 3.º a 5.º, celular de 360 px, sin audio.
 *   Resultado observable: escribe el resultado de una operación, cuenta |A ∪ B| y |P(A)|, y distingue ∈ de ⊂.
 *   Orden de atención: 1.º las zonas punteadas del diagrama · 2.º lo que hay en cada zona · acción: el botón fijo.
 *   Estados: juego sin tocar · casos probados · predicción · coincide / no coincide · zonas por pasos · caso nuevo · «No sé».
 *   Duda que resuelve: «¿por qué al sumar los dos grupos sale más gente de la que hay?».
 * Colores (regla 4): A naranja (c-o), B turquesa (c-i), lo que se pide (zona o resultado) verde (c-d); lo que se
 * cuenta dos veces, rojo (c-h). Piezas: arit-venn, arit-tabla (Carroll, potencia y producto cartesiano).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const A = { v: 'c-o', t: 'A' }, Bv = { v: 'c-i', t: 'B' };
  const n = x => ['n(', x, ')'];
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let z = a; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      const txt = fmt(d.valor);
      if (vistos.has(txt) || (typeof d.valor === 'number' && (!Number.isFinite(d.valor) || d.valor < 0))) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 4);
  }
  const llaves = xs => (xs.length ? `{${xs.join(', ')}}` : '∅');
  const sinLlaves = xs => xs.join(', ');
  const U9 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  // Diagrama de A y B dentro de U: cada zona con sus elementos (lo calcula el código desde los conjuntos).
  function venn(Ae, Be, Ue, extra = {}) {
    const zona = x => (Ae.includes(x) ? 'A' : '') + (Be.includes(x) ? 'B' : '');
    const reg = { A: [], AB: [], B: [], '': [] };
    for (const x of Ue) reg[zona(x)].push(x);
    const regiones = {};
    for (const z in reg) if (reg[z].length) regiones[z] = sinLlaves(reg[z]);
    return Object.assign({ universo: 'U', conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }], regiones, colorResalta: 'd' }, extra);
  }

  // Gesto directo (docs/teoria.md §4b). En el Venn se arrastra una sonda de zona en zona (la pieza dice en qué zona
  // cae un punto); en las tablas se arrastra el borde: el de abajo agrega filas, el de la derecha agrega columnas.
  // Los aros no se arrastran: no codifican cantidades (fidelidad de arit-venn), así que el conteo va con − y +.
  const VENN = () => Kit.piezas['arit-venn'], TABLA = () => Kit.piezas['arit-tabla'];
  // Sonda: un punto de cada zona, debajo del rótulo de sus elementos para no taparlo.
  function sondaEn(datos, z) {
    const geo = VENN().geometria(datos);
    if (z === '' || !geo.centro[z]) return { x: 296, y: 44 };
    const c = geo.centro[z];
    return { x: c[0], y: c[1] + (geo.n === 3 ? 18 : 28) };
  }
  const zonaEn = (datos, pt) => VENN().geometria(datos).zona(pt.x, pt.y);
  // Borde más cercano: filas (de 1 a hasta) por el borde de abajo; columnas por el borde derecho.
  const filasEn = (datos, y, hasta) => { const g = TABLA().geometria(datos); return Math.max(1, Math.min(hasta, Math.round((y - g.filaY(0)) / g.altoFila))); };
  const colsEn = (datos, x, desde, hasta) => {
    const g = TABLA().geometria(datos);
    let mejor = desde;
    for (let j = desde; j <= hasta; j++) if (Math.abs(g.xs[j + 1] - x) < Math.abs(g.xs[mejor + 1] - x)) mejor = j;
    return mejor;
  };

  // ---------- Idea 1: un conjunto por su criterio; ∈ para elementos, ⊂ para conjuntos ----------
  // Cambia: el criterio de A. Permanece: U = {1, …, 9} y B = múltiplos de 4. Progresa: los elementos de A por zona.
  // Se reserva: un conjunto de un solo elemento, {2}, frente al elemento 2. Debe verse: B ⊂ A cuando B queda dentro.
  const CRIT = { 'x es par': x => x % 2 === 0, 'x < 5': x => x < 5, 'x es primo': x => [2, 3, 5, 7].includes(x) };
  const B4 = U9.filter(x => x % 4 === 0);
  const pertenencia = {
    id: 'pertenencia',
    titulo: 'Pertenecer no es estar incluido',
    temas: ['Determinación de conjuntos', 'Pertenencia e inclusión', 'Conjuntos especiales'],
    pieza: 'arit-venn',
    // Lee (fase 2): qué es un conjunto y cómo se escribe; no dice cuándo va ∈ y cuándo ⊂ (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una colección bien dicha', texto: 'Los distritos de la provincia de San Román forman un conjunto: de cualquier lugar se puede decir si está o no. «Los platos más ricos de Puno» no lo es: depende de a quién le preguntes.' },
        { titulo: 'Dos formas de escribirlo', texto: 'Por extensión se escriben los elementos entre llaves, uno por uno. Por comprensión se dice la propiedad que cumplen. Las dos formas describen el mismo conjunto.',
          ecuacion: ['{2, 4, 6, 8} = {x : x es par y x < 10}'] },
        { titulo: 'Qué mirar', texto: 'U es el universo: todo lo que el problema toma en cuenta, aquí del 1 al 9. Al jugar, mira si el aro B queda entero dentro del aro A o se sale.' },
      ],
    },
    juega: {
      consigna: 'U = {1, …, 9} y B = múltiplos de 4. Elige el criterio de A y mira qué elementos caen dentro.',
      voz: 'Busca un criterio que deje a B entero dentro de A.',
      controles: [{ id: 'c', etiqueta: 'A: los x de U con', opciones: Object.keys(CRIT).map(t => ({ valor: t, texto: t })), inicio: 'x < 5' }],
      dibujo: v => ({ datos: venn(U9.filter(CRIT[v.c]), B4, U9), estado: {} }),
      lectura: v => { const Ae = U9.filter(CRIT[v.c]); return [A, ` = ${llaves(Ae)} · `, Bv, B4.every(x => Ae.includes(x)) ? ' ⊂ ' : ' ⊄ ', A]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Si ', A, ' = {1, 2, 3}, ¿cuál de estas frases es verdadera?'],
      opciones: [
        { id: 'c', texto: '{2} ⊂ A', correcta: true },
        { id: 'pertenece', texto: '{2} ∈ A', error: 'AT-PERTENECE', siFuera: 'Sería cierto si A tuviera al conjunto {2} como elemento. Sus elementos son números.' },
        { id: 'incluye', texto: '2 ⊂ A', error: 'AT-PERTENECE', siFuera: '⊂ compara dos conjuntos; 2 es un elemento, así que se escribe 2 ∈ A.' },
        { id: 'vacio', texto: '∅ ∈ A', error: 'AT-VACIO', siFuera: '∅ está incluido en A (∅ ⊂ A), pero no es uno de sus elementos.' },
      ],
      dibujo: { datos: venn([1, 2, 3], [2], [1, 2, 3, 4], { conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: '{2}', color: 'i' }] }), estado: {} },
      revelar: { datos: venn([1, 2, 3], [2], [1, 2, 3, 4], { conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: '{2}', color: 'i' }] }), estado: { resalta: ['AB'] } },
      coincide: 'Coincide: todo lo de {2} está en A, así que {2} ⊂ A.',
    },
    mira: {
      datos: venn(U9.filter(CRIT['x es par']), B4, U9),
      pasos: [
        { estado: { resalta: ['A', 'AB'] }, texto: 'Por comprensión: A son los pares de U. Por extensión: {2, 4, 6, 8}.', ecuacion: [A, ' = {x ∈ U : x par} = {2, 4, 6, 8}'] },
        { estado: { resalta: ['AB'] }, texto: 'El 4 está en la zona de A: 4 ∈ A.', ecuacion: ['4 ∈ ', A, '   ·   5 ∉ ', A] },
        { estado: { resalta: ['AB', 'B'] }, texto: 'Todo B cae dentro de A: B está incluido en A.', ecuacion: [Bv, ' = {4, 8} ⊂ ', A] },
      ],
    },
    regla: {
      texto: 'Un elemento pertenece (∈) a un conjunto; un conjunto está incluido (⊂) en otro si todos sus elementos están en él. Extensión y comprensión describen el mismo conjunto.',
      ecuacion: [{ llave: ['x ∈ ', A], nota: 'un elemento' }, '   ·   ', { llave: [Bv, ' ⊂ ', A], nota: 'un conjunto' }],
      condicion: '∅ no tiene elementos y está incluido en todo conjunto; {∅} sí tiene uno. U es el universo del problema.',
    },
    // Así se resuelve (fase 2): los dos tipos principales de «Ahora tú» (contar por comprensión; ∈ o ⊂), con otras semillas.
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        if (s % 2 === 0) {
          const a = r.ent(1, 5), b = a + r.ent(6, 12), k = r.de([2, 3, 5]);
          const xs = []; for (let x = a; x < b; x++) if (x % k === 0) xs.push(x);
          const pri = xs[0], ult = xs[xs.length - 1];
          return {
            enunciado: `¿Cuántos elementos tiene {x ∈ ℕ : ${a} ≤ x < ${b}, x múltiplo de ${k}}?`,
            pasos: [
              { tipo: 'pide', texto: 'Piden cuántos elementos tiene un conjunto dado por comprensión.' },
              { tipo: 'datos', texto: `Los x van desde ${a} hasta ${b - 1}, porque el ${b} no entra, y deben ser múltiplos de ${k}.` },
              { tipo: 'regla', texto: 'Para contar, paso el conjunto a extensión: escribo cada número que cumple la condición, sin repetir, y los cuento.' },
              { tipo: 'cuentas', texto: `Recorro del ${a} al ${b - 1} y me quedo con los múltiplos de ${k}.`, ecuacion: [`${llaves(xs)} → ${xs.length} elementos`] },
              { tipo: 'sentido', texto: `Comprueba: de ${k} en ${k}, del ${pri} al ${ult} hay (${ult} − ${pri}) ÷ ${k} + 1 = ${(ult - pri) / k + 1} números.` },
            ],
            respuesta: `${xs.length} elementos`,
          };
        }
        const Ae = [1, 2, 3, 4, 5, 6].filter(() => r() < 0.6).slice(0, 4);
        if (Ae.length < 2) Ae.push(7, 8);
        const x0 = r.de(Ae), y0 = Ae.find(z => z !== x0), [x, y] = [x0, y0].sort((m, k) => m - k);
        const Ue = [...new Set([...Ae, 9])];
        return {
          enunciado: ['Si ', A, ` = ${llaves(Ae)}, ¿cuál es verdadera: {${x}, ${y}} ⊂ A o {${x}} ∈ A?`],
          dibujo: { datos: venn(Ae, [x, y], Ue), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden cuál de las dos frases es verdadera.' },
            { tipo: 'datos', texto: ['Los elementos de ', A, ` son números sueltos: ${sinLlaves(Ae)}. Ninguno es un conjunto con llaves.`] },
            { tipo: 'regla', texto: '∈ une un elemento con su conjunto. ⊂ une dos conjuntos y pide que todo lo del primero esté en el segundo.' },
            { tipo: 'aplica', texto: `${x} y ${y} están en A, así que {${x}, ${y}} ⊂ A. En cambio, {${x}} no aparece entre los elementos de A.`,
              ecuacion: [`${x} ∈ `, A, ` · ${y} ∈ `, A, ` → {${x}, ${y}} ⊂ `, A], dibujo: { datos: venn(Ae, [x, y], Ue), estado: { resalta: ['AB'] } } },
            { tipo: 'sentido', texto: `Para que {${x}} ∈ A fuera cierto, A tendría que llevar llaves por dentro, como {…, {${x}}, …}. No las lleva.` },
          ],
          respuesta: `{${x}, ${y}} ⊂ A`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const a = r.ent(1, 5), b = a + r.ent(6, 12), k = r.de([2, 3, 5]);
          const xs = []; for (let x = a; x < b; x++) if (x % k === 0) xs.push(x);
          return {
            pregunta: `¿Cuántos elementos tiene {x ∈ ℕ : ${a} ≤ x < ${b}, x múltiplo de ${k}}?`,
            opciones: opciones(xs.length, [
              { id: 'todos', valor: b - a, error: 'AT-COMPRENSION', siFuera: 'Eso cuenta todos los x del tramo, sin el criterio de ser múltiplo.' },
              { id: 'uno-mas', valor: xs.length + 1, error: 'AT-EXTREMO', siFuera: `x < ${b} deja fuera al ${b}.` },
              { id: 'div', valor: Math.floor(b / k), error: 'AT-COMPRENSION', siFuera: `Eso cuenta múltiplos desde 1, no desde ${a}.` },
            ], x => String(x)),
            solucion: { texto: 'Se escribe por extensión y se cuenta.', ecuacion: [`${llaves(xs)} → ${xs.length} elementos`] },
          };
        }
        if (tipo === 1) {
          const t = r.de([['∅', 0], ['{∅}', 1], ['{0}', 1], ['{∅, {∅}}', 2], ['{1, {1}}', 2]]);
          return {
            pregunta: `¿Cuántos elementos tiene ${t[0]}?`,
            opciones: opciones(t[1], [
              { id: 'cero', valor: 0, error: 'AT-VACIO', siFuera: 'Un conjunto que contiene a ∅ ya tiene un elemento: el ∅.' },
              { id: 'uno', valor: 1, error: 'AT-VACIO', siFuera: 'Cuenta cada cosa separada por comas entre las llaves exteriores.' },
              { id: 'dos', valor: 2, error: 'AT-VACIO', siFuera: 'Cuenta solo los elementos de las llaves de afuera.' },
            ], x => String(x)),
            solucion: { texto: 'Se cuentan los elementos de las llaves exteriores.', ecuacion: [`n(${t[0]}) = ${t[1]}`] },
          };
        }
        const Ae = [1, 2, 3, 4, 5, 6].filter(() => r() < 0.6).slice(0, 4);
        if (Ae.length < 2) Ae.push(7, 8);
        const x = r.de(Ae), y = Ae.find(z => z !== x);
        return {
          pregunta: ['Si ', A, ` = ${llaves(Ae)}, ¿cuál es verdadera?`],
          opciones: [
            { id: 'c', texto: `{${x}, ${y}} ⊂ A`, correcta: true },
            { id: 'pert', texto: `{${x}} ∈ A`, error: 'AT-PERTENECE', siFuera: `Lo que pertenece es ${x}; {${x}} es un conjunto incluido en A.` },
            { id: 'inc', texto: `${x} ⊂ A`, error: 'AT-PERTENECE', siFuera: `${x} es un elemento: se escribe ${x} ∈ A.` },
            { id: 'vacio', texto: '∅ ∈ A', error: 'AT-VACIO', siFuera: '∅ está incluido en A, pero no es uno de sus elementos.' },
          ],
          dibujo: { datos: venn(Ae, [x, y], [...new Set([...Ae, 9])]), estado: {} },
          solucion: { texto: 'Los dos elementos están en A: el conjunto está incluido.', ecuacion: [`${x} ∈ A, ${y} ∈ A → {${x}, ${y}} ⊂ A`] },
        };
      },
    },
  };

  // ---------- Idea 2: cada operación es una zona ----------
  // Cambia: la operación. Permanece: A, B y U, con sus elementos en su zona. Progresa: las zonas punteadas.
  // Se reserva: A ∩ B′, que no está en la lista. Debe verse: la misma zona en el Venn y en la tabla de Carroll.
  const AA = [1, 2, 3, 4, 6], BB = [3, 4, 5, 7], UU = [1, 2, 3, 4, 5, 6, 7, 8];
  const OPS = {
    'A ∪ B': ['A', 'AB', 'B'], 'A ∩ B': ['AB'], 'A − B': ['A'], 'B − A': ['B'], 'A′': ['B', ''], 'A Δ B': ['A', 'B'], 'B′': ['A', ''], '(A ∪ B)′': [''],
  };
  // La condición de cada operación dicha en palabras (Así se resuelve).
  const COND = {
    'A ∪ B': 'estar en A, en B o en los dos', 'A ∩ B': 'estar en A y también en B', 'A − B': 'estar en A y no en B',
    'B − A': 'estar en B y no en A', 'A′': 'estar en U y fuera de A', 'A Δ B': 'estar en uno solo de los dos',
    'B′': 'estar en U y fuera de B', '(A ∪ B)′': 'no estar ni en A ni en B',
  };
  const elementos = (Ae, Be, Ue, zonas) => Ue.filter(x => zonas.includes((Ae.includes(x) ? 'A' : '') + (Be.includes(x) ? 'B' : '')));
  const carroll = (Ae, Be, Ue) => {
    const c = (a, b) => sinLlaves(Ue.filter(x => Ae.includes(x) === a && Be.includes(x) === b)) || '—';
    return { columnas: ['', { t: 'B', color: 'i' }, { t: 'no B', color: 'i' }], cabeza: true, filasMax: 2,
      filas: [[{ t: 'A', color: 'o' }, c(true, true), c(true, false)], [{ t: 'no A', color: 'o' }, c(false, true), c(false, false)]] };
  };
  // La sonda recorre las cuatro zonas de dos conjuntos: [valor del control, zona de la pieza, nombre].
  const ZONAS2 = [['a', 'A', 'solo A'], ['ab', 'AB', 'ambos'], ['b', 'B', 'solo B'], ['u', '', 'fuera']];
  const zonaDe = v => (ZONAS2.find(z => z[0] === v) || ZONAS2[0])[1];
  const deZona = z => (ZONAS2.find(x => x[1] === z) || ZONAS2[0])[0];
  const nombreZ = v => (ZONAS2.find(z => z[0] === v) || ZONAS2[0])[2];
  const operaciones = {
    id: 'operaciones',
    titulo: 'Cada operación es una zona',
    temas: ['Operaciones con conjuntos', 'Diagramas de Venn y Carroll'],
    pieza: 'arit-venn',
    // Lee: las cuatro zonas y los nombres de las operaciones; no calcula A ∩ B′ (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos listas en la feria', texto: 'En una feria de Juliaca, A son los puestos que venden queso y B los que venden quinua. Hay puestos con los dos productos, puestos con uno solo y puestos sin ninguno.' },
        { titulo: 'Los nombres', texto: 'La unión (∪) junta lo que está en A o en B. La intersección (∩) se queda con lo que está en los dos. El complemento A′ es lo de U que está fuera de A.' },
        { titulo: 'Qué mirar', texto: 'En el diagrama, cada número cae en una de cuatro zonas: solo A, los dos, solo B o fuera. Elige una operación y mira qué zonas se puntean.' },
      ],
    },
    juega: {
      consigna: 'A, B y U ya tienen sus elementos. Elige una operación y mira qué zonas se puntean.',
      voz: 'Lee cada operación como una condición: está en A, y no en B…',
      controles: [
        { id: 'o', etiqueta: 'Operación', opciones: ['A ∪ B', 'A ∩ B', 'A − B', 'B − A', 'A′', 'A Δ B'].map(t => ({ valor: t, texto: t })), inicio: 'A ∪ B' },
        { id: 'z', etiqueta: 'Sonda en', opciones: ZONAS2.map(([valor, , texto]) => ({ valor, texto })), inicio: 'a' },
      ],
      // La sonda (anillos huecos) marca la zona que se prueba; los puntos llenos, la operación.
      dibujo: v => ({ datos: venn(AA, BB, UU), estado: { resalta: OPS[v.o], fantasma: { resalta: [zonaDe(v.z)] } } }),
      lectura: v => [`${v.o} = ${llaves(elementos(AA, BB, UU, OPS[v.o]))} · ${nombreZ(v.z)}: ${OPS[v.o].includes(zonaDe(v.z)) ? 'sí' : 'no'}`],
      minimo: 4,
      arrastres: [{ id: 'sonda', etiqueta: 'sonda: zona del diagrama que se prueba',
        donde: v => sondaEn(venn(AA, BB, UU), zonaDe(v.z)),
        mover: pt => ({ z: deZona(zonaEn(venn(AA, BB, UU), pt)) }) }],
    },
    predice: {
      pregunta: ['Con estos ', A, ' y ', Bv, ', ¿qué es ', A, ' ∩ ', Bv, '′ (en A y no en B)?'],
      opciones: [
        { id: 'c', texto: '{1, 2, 6}', correcta: true },
        { id: 'inter', texto: '{3, 4}', error: 'AT-OPERACION', siFuera: 'Eso es A ∩ B. El ′ pide lo que NO está en B.' },
        { id: 'comp', texto: '{1, 2, 6, 8}', error: 'AT-OPERACION', siFuera: 'Eso es B′ entero; falta pedir además que esté en A.' },
        { id: 'union', texto: '{1, 2, 3, 4, 6, 8}', error: 'AT-OPERACION', siFuera: 'Eso es A ∪ B′: «y» pide las dos condiciones a la vez.' },
      ],
      dibujo: { datos: venn(AA, BB, UU), estado: {} },
      revelar: { datos: venn(AA, BB, UU), estado: { resalta: ['A'] } },
      coincide: 'Coincide: A ∩ B′ es la misma zona que A − B.',
    },
    // Hallazgo 9 (auditoría): aquí son dos representaciones a propósito. El juego usa el Venn y «Mira» la tabla de
    // Carroll con los mismos A, B y U; su primer paso dice que son las mismas cuatro zonas.
    mira: {
      pieza: 'arit-tabla',
      datos: carroll(AA, BB, UU),
      pasos: [
        { estado: {}, texto: 'La tabla de Carroll tiene las mismas cuatro zonas que el Venn.', ecuacion: ['filas: A o no A   ·   columnas: B o no B'] },
        { estado: { fila: 0 }, texto: 'La fila A: todo lo que está en A.', ecuacion: [A, ' = {1, 2, 3, 4, 6}'] },
        { estado: { fila: 0, columna: 2 }, texto: 'El cruce con «no B» es la diferencia de conjuntos A − B.', ecuacion: [A, ' ∩ ', Bv, '′ = ', A, ' − ', Bv, ' = {1, 2, 6}'] },
      ],
    },
    regla: {
      texto: 'Cada operación es una condición de pertenencia: la unión ∪ pide estar en uno; la intersección ∩, en los dos; A − B, en A y no en B; A′, fuera de A.',
      ecuacion: [A, ' − ', Bv, ' = ', A, ' ∩ ', Bv, '′', '   ·   ', A, ' Δ ', Bv, ' =', '   ·   ', '(', A, ' − ', Bv, ') ∪ (', Bv, ' − ', A, ')'],
      condicion: 'el complemento depende del universo U: con otro U, A′ cambia. Venn y Carroll muestran criterios, no tamaños.',
    },
    resuelve: {
      generar(s) {
        const r = azar(s + 900), Ue = [1, 2, 3, 4, 5, 6, 7, 8];
        const Ae = Ue.filter(() => r() < 0.5), Be = Ue.filter(() => r() < 0.5);
        if (!Ae.length) Ae.push(1); if (!Be.length) Be.push(8);
        const nombres = Object.keys(OPS), op = r.de(nombres), zs = OPS[op];
        const res = elementos(Ae, Be, Ue, zs);
        const NOMBRE = { A: 'solo A', AB: 'los dos', B: 'solo B', '': 'fuera' };
        const zonaX = x => (Ae.includes(x) ? 'A' : '') + (Be.includes(x) ? 'B' : '');
        const fuera = Ue.find(x => !res.includes(x));
        const listaZ = z => llaves(Ue.filter(x => zonaX(x) === z));
        return {
          enunciado: ['Con ', A, ` = ${llaves(Ae)}, `, Bv, ` = ${llaves(Be)} y U = {1, …, 8}, ¿qué es ${op}?`],
          dibujo: { datos: venn(Ae, Be, Ue), estado: {} },
          pasos: [
            { tipo: 'pide', texto: `Piden los elementos de ${op}.` },
            { tipo: 'datos', texto: `Por zonas: solo A ${listaZ('A')}, los dos ${listaZ('AB')}, solo B ${listaZ('B')} y fuera ${listaZ('')}.` },
            { tipo: 'regla', texto: `${op} pide ${COND[op]}. Leo esa condición zona por zona.` },
            { tipo: 'cuentas', texto: `${zs.length === 1 ? 'Cumple la zona' : 'Cumplen las zonas'} ${zs.map(z => `«${NOMBRE[z]}»`).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Junto sus elementos.`, ecuacion: [`${op} = ${llaves(res)}`],
              dibujo: { datos: venn(Ae, Be, Ue), estado: { resalta: zs } } },
            { tipo: 'sentido', texto: fuera !== undefined
              ? `Comprueba con uno que quedó fuera: el ${fuera} está en la zona «${NOMBRE[zonaX(fuera)]}», y esa zona no cumple la condición.`
              : `Todos los elementos de U cumplen la condición: ${op} es U entero.` },
          ],
          respuesta: `${op} = ${llaves(res)}`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), Ue = [1, 2, 3, 4, 5, 6, 7, 8];
        const Ae = Ue.filter(() => r() < 0.5), Be = Ue.filter(() => r() < 0.5);
        if (!Ae.length) Ae.push(1); if (!Be.length) Be.push(8);
        const nombres = Object.keys(OPS), op = nombres[s % nombres.length];
        const res = elementos(Ae, Be, Ue, OPS[op]);
        return {
          pregunta: ['Con ', A, ` = ${llaves(Ae)}, `, Bv, ` = ${llaves(Be)} y U = {1, …, 8}, ¿qué es ${op}?`],
          dibujo: { datos: venn(Ae, Be, Ue), estado: {} },
          opciones: opciones(res, nombres.filter(x => x !== op).map(x => ({ id: 'o' + nombres.indexOf(x), valor: elementos(Ae, Be, Ue, OPS[x]), error: 'AT-OPERACION', siFuera: `Ese es ${x}. Lee la condición de ${op} zona por zona.` })), llaves),
          solucion: { texto: `Las zonas de ${op}.`, ecuacion: [`${op} = ${llaves(res)}`], dibujo: { datos: venn(Ae, Be, Ue), estado: { resalta: OPS[op] } } },
        };
      },
    },
  };

  // ---------- Idea 3: contar sin repetir la intersección ----------
  // Cambia: n(A), n(B) y cuántos están en los dos. Permanece: los dos aros iguales (no codifican tamaño).
  // Progresa: zona por zona, de «solo A» a «ambos» a «solo B». Se reserva: el total de los que hacen al menos uno.
  // Debe verse: la intersección está dentro de A y dentro de B: sumar n(A) + n(B) la cuenta dos veces.
  const zonas = (a, b, x, ex = {}) => venn([], [], [], Object.assign({ regiones: { A: String(a - x), AB: String(x), B: String(b - x) } }, ex));
  const conteo = {
    id: 'conteo',
    titulo: 'La intersección se cuenta una vez',
    temas: ['Operaciones con conjuntos', 'Diagramas de Venn y Carroll'],
    pieza: 'arit-venn',
    // Lee: la encuesta y la notación n(A); no dice cómo se cuenta la unión (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una encuesta', texto: 'En un aula de Puno, la profesora pregunta quién juega fútbol y quién juega vóley. Hay quienes levantan la mano en las dos preguntas, y quienes no la levantan nunca.' },
        { titulo: 'Cómo se escribe', texto: 'n(A) se lee «número de elementos de A»: cuántos hay en A. Si A son los que juegan fútbol y son 12, entonces n(A) = 12. A ∩ B son los que juegan los dos.',
          ecuacion: [...n(A), ' = 12'] },
        { titulo: 'Qué mirar', texto: 'En el diagrama, cada zona muestra cuántos hay en ella. Mueve n(A), n(B) y «los dos», y mira qué número cambia en cada zona.' },
      ],
    },
    juega: {
      consigna: 'A: los que juegan fútbol. B: los que juegan vóley. Elige cuántos hay en cada grupo y cuántos juegan los dos.',
      voz: 'Mira cómo cambian las zonas «solo A» y «solo B».',
      controles: [
        { id: 'a', etiqueta: 'n(A)', color: 'c-o', min: 6, max: 20, paso: 1, inicio: 12, decimales: 0 },
        { id: 'b', etiqueta: 'n(B)', color: 'c-i', min: 6, max: 20, paso: 1, inicio: 9, decimales: 0 },
        { id: 'x', etiqueta: 'Los dos', color: 'c-d', min: 0, max: 6, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: zonas(v.a, v.b, v.x), estado: { resalta: ['AB'] } }),
      lectura: v => [`solo A: ${v.a - v.x} · los dos: ${v.x} · solo B: ${v.b - v.x}`],
      minimo: 3,
    },
    predice: {
      pregunta: ['En un aula, ', { v: 'c-o', t: '25' }, ' juegan fútbol, ', { v: 'c-i', t: '18' }, ' juegan vóley y ', { v: 'c-d', t: '7' }, ' juegan los dos. ¿Cuántos juegan al menos uno?'],
      opciones: [
        { id: 'c', texto: '36', correcta: true },
        { id: 'suma', texto: '43', error: 'AT-DOBLE', siFuera: '43 sería cierto si nadie jugara los dos. Los 7 ya están en el 25 y en el 18.' },
        { id: 'resta-doble', texto: '29', error: 'AT-DOBLE', siFuera: 'Eso quita a los 7 dos veces. Se repitieron una sola vez.' },
        { id: 'mas', texto: '50', error: 'AT-DOBLE', siFuera: 'Eso vuelve a sumar a los 7; ya estaban dentro del 25 y del 18.' },
      ],
      dibujo: { datos: zonas(25, 18, 7, { regiones: { AB: '7' } }), estado: {} },
      revelar: { datos: zonas(25, 18, 7), estado: { resalta: ['A', 'AB', 'B'] } },
      coincide: 'Coincide: 18 solo fútbol, 7 los dos y 11 solo vóley.',
    },
    mira: {
      datos: zonas(25, 18, 7, { regiones: { AB: '7', A: { t: '18', paso: 2 }, B: { t: '11', paso: 3 } } }),
      pasos: [
        { estado: { paso: 1, resalta: ['AB'] }, texto: 'Primero la intersección: 7 juegan los dos.', ecuacion: [n([A, ' ∩ ', Bv]), ' = 7'] },
        { estado: { paso: 2, resalta: ['A'] }, texto: 'Solo fútbol: los 25 menos esos 7.', ecuacion: ['25 − 7 = 18'] },
        { estado: { paso: 3, resalta: ['B'] }, texto: 'Solo vóley: los 18 menos esos 7.', ecuacion: ['18 − 7 = 11'] },
        { estado: { paso: 3, resalta: ['A', 'AB', 'B'] }, texto: 'Al menos uno: las tres zonas, cada una una vez.', ecuacion: [n([A, ' ∪ ', Bv]), ' = 18 + 7 + 11 = 36'] },
      ],
    },
    regla: {
      texto: 'Al sumar n(A) y n(B), los de la intersección se cuentan dos veces; por eso se restan una vez.',
      // A 360 px no cabe en una línea: el separador la parte en el «=» (sin él se partía antes de la llave).
      ecuacion: [n([A, ' ∪ ', Bv]), ' =', '   ·   ', n(A), ' + ', n(Bv), ' − ', { llave: [n([A, ' ∩ ', Bv])], nota: 'contados dos veces', color: 'c-d' }],
      condicion: 'A y B son finitos. Los que no están en ninguno se obtienen restando del total de U.',
    },
    resuelve: {
      generar(s) {
        const r = azar(s + 900), x = r.ent(2, 9), a = x + r.ent(4, 15), b = x + r.ent(4, 15), u = a + b - x + r.ent(2, 9);
        const pide = ['union', 'soloA', 'ninguno'][s % 3];
        const sa = a - x, sb = b - x, uni = sa + x + sb, ni = u - uni;
        const bien = pide === 'union' ? uni : pide === 'soloA' ? sa : ni;
        const preg = pide === 'union' ? '¿cuántos están en al menos uno?' : pide === 'soloA' ? '¿cuántos están solo en A?' : `si el aula tiene ${u}, ¿cuántos no están en ninguno?`;
        const reg = pide === 'ninguno' ? { A: String(sa), AB: String(x), B: String(sb), '': String(ni) } : { A: String(sa), AB: String(x), B: String(sb) };
        const cuenta = pide === 'union' ? `${sa} + ${x} + ${sb} = ${uni}` : pide === 'soloA' ? `solo A = ${a} − ${x} = ${sa}` : `${u} − (${sa} + ${x} + ${sb}) = ${ni}`;
        const sentido = pide === 'union' ? `Comprueba con la fórmula: ${a} + ${b} − ${x} = ${uni}. Es menos que ${a} + ${b} = ${a + b}, porque los ${x} se contaban dos veces.`
          : pide === 'soloA' ? `Comprueba: ${sa} solo en A más ${x} en los dos da ${sa + x}, que es n(A).`
          : `Comprueba: ${uni} en algún grupo más ${ni} en ninguno da ${uni + ni}, el total del aula.`;
        return {
          enunciado: ['En un aula, ', { v: 'c-o', t: `n(A) = ${a}` }, ', ', { v: 'c-i', t: `n(B) = ${b}` }, ' y ', { v: 'c-d', t: `n(A ∩ B) = ${x}` }, `; ${preg}`],
          dibujo: { datos: zonas(a, b, x, { regiones: { AB: String(x) } }), estado: {} },
          pasos: [
            { tipo: 'pide', texto: pide === 'union' ? 'Piden cuántos están en A, en B o en los dos.' : pide === 'soloA' ? 'Piden cuántos están en A pero no en B.' : 'Piden cuántos del aula no están ni en A ni en B.' },
            { tipo: 'datos', texto: [{ v: 'c-o', t: `n(A) = ${a}` }, ', ', { v: 'c-i', t: `n(B) = ${b}` }, ' y ', { v: 'c-d', t: `${x} en los dos` }, pide === 'ninguno' ? `; el aula tiene ${u}.` : '.'] },
            { tipo: 'regla', texto: 'Lleno el diagrama desde el centro: primero los que están en los dos. Así nadie se cuenta dos veces.' },
            { tipo: 'cuentas', texto: `Solo A: ${a} − ${x} = ${sa}. Solo B: ${b} − ${x} = ${sb}.`, ecuacion: [cuenta],
              dibujo: { datos: zonas(a, b, x, { regiones: reg }), estado: { resalta: pide === 'soloA' ? ['A'] : pide === 'union' ? ['A', 'AB', 'B'] : [''] } } },
            { tipo: 'sentido', texto: sentido },
          ],
          respuesta: pide === 'union' ? `${bien} están en al menos uno.` : pide === 'soloA' ? `${bien} están solo en A.` : `${bien} no están en ninguno.`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), x = r.ent(2, 9), a = x + r.ent(4, 15), b = x + r.ent(4, 15), u = a + b - x + r.ent(2, 9);
        const pide = ['union', 'soloA', 'ninguno'][s % 3];
        const bien = pide === 'union' ? a + b - x : pide === 'soloA' ? a - x : u - (a + b - x);
        const preg = pide === 'union' ? '¿cuántos están en al menos uno?' : pide === 'soloA' ? '¿cuántos están solo en A?' : `si el aula tiene ${u}, ¿cuántos no están en ninguno?`;
        return {
          pregunta: ['En un grupo, ', { v: 'c-o', t: `n(A) = ${a}` }, ', ', { v: 'c-i', t: `n(B) = ${b}` }, ' y ', { v: 'c-d', t: `n(A ∩ B) = ${x}` }, `; ${preg}`],
          dibujo: { datos: zonas(a, b, x, { regiones: { AB: String(x) } }), estado: {} },
          opciones: opciones(bien, [
            { id: 'suma', valor: pide === 'union' ? a + b : pide === 'soloA' ? a : u - a - b, error: 'AT-DOBLE', siFuera: `Eso cuenta dos veces a los ${x} de la intersección.` },
            { id: 'doble', valor: pide === 'union' ? a + b - 2 * x : pide === 'soloA' ? a - 2 * x : u - (a + b - 2 * x), error: 'AT-DOBLE', siFuera: `Eso quita a los ${x} dos veces; se repetían una vez.` },
            { id: 'otro', valor: pide === 'soloA' ? b - x : pide === 'union' ? x : a + b - x, error: 'AT-ZONA', siFuera: 'Esa es otra zona del diagrama.' },
          ], v => String(v)),
          solucion: { texto: 'Se llena el diagrama desde la intersección.', ecuacion: [`solo A ${a - x} · los dos ${x} · solo B ${b - x}${pide === 'ninguno' ? ` · ninguno ${u - (a + b - x)}` : ''}`], dibujo: { datos: zonas(a, b, x, pide === 'ninguno' ? { regiones: { A: String(a - x), AB: String(x), B: String(b - x), '': String(u - (a + b - x)) } } : {}), estado: { resalta: pide === 'soloA' ? ['A'] : pide === 'union' ? ['A', 'AB', 'B'] : [''] } } },
        };
      },
    },
  };

  // ---------- Idea 4: el conjunto potencia tiene 2ⁿ elementos ----------
  // Cambia: cuántos elementos tiene A. Permanece: una columna por elemento (está o no está). Progresa: las filas se duplican.
  // Se reserva: n = 5, que el juego no muestra. Debe verse: cada elemento nuevo copia todas las filas, con y sin él.
  const LETRAS = ['a', 'b', 'c'];
  const COLS = ['o', 'i', 'h'];
  function potencia(k, porFila = false) {
    const els = LETRAS.slice(0, k), filas = [];
    for (let m = 0; m < 2 ** k; m++) {
      const sub = els.filter((_, j) => (m >> j) & 1);
      filas.push([...els.map((_, j) => ({ t: (m >> j) & 1 ? '✓' : '·', color: COLS[j], paso: porFila ? m + 1 : 0 })), { t: llaves(sub), paso: porFila ? m + 1 : 0, color: 'd' }]);
    }
    return { columnas: [...els.map((e, j) => ({ t: e, color: COLS[j] })), { t: 'subconjunto', color: 'd' }], filas, filasMax: 8 };
  }
  const pot = {
    id: 'potencia',
    titulo: 'Cada elemento duplica los subconjuntos',
    temas: ['Conjunto potencia'],
    pieza: 'arit-tabla',
    // Lee: qué es un subconjunto y qué es P(A); no dice cuántos hay (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Elegir qué llevar', texto: 'Para el almuerzo puedes llevar papa, chuño o queso: los que quieras, incluso ninguno. Cada elección posible es un subconjunto de {papa, chuño, queso}.' },
        { titulo: 'El conjunto de los subconjuntos', texto: 'Si juntas todos los subconjuntos de A en una sola colección, tienes el conjunto potencia de A. Se escribe P(A) y sus elementos son conjuntos.',
          ecuacion: ['P(', A, ')'] },
        { titulo: 'Qué mirar', texto: 'En la tabla, cada fila es un subconjunto: ✓ si el elemento está y · si no está. Agrega elementos de uno en uno y cuenta las filas cada vez.' },
      ],
    },
    juega: {
      consigna: 'Elige cuántos elementos tiene A. Cada fila es un subconjunto: cada elemento está (✓) o no está (·).',
      voz: 'Cuenta las filas cada vez que agregas un elemento.',
      controles: [{ id: 'k', etiqueta: 'n(A)', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0 }],
      dibujo: v => ({ datos: potencia(v.k), estado: {} }),
      lectura: v => [`n(P(A)) = ${2 ** v.k}`],
      minimo: 3,
      // Se tira del borde de abajo de la tabla: solo se queda en 1, 2, 4 u 8 filas (el más cercano), nunca en 3 o 5.
      arrastres: [{ id: 'borde', etiqueta: 'borde de abajo de la tabla (cuántos elementos tiene A)',
        donde: v => { const g = TABLA().geometria(potencia(v.k)); return { x: 300, y: g.filaY(2 ** v.k) }; },
        mover: (pt, v) => ({ k: Math.round(Math.log2(filasEn(potencia(v.k), pt.y, 8))) }) }],
    },
    predice: {
      pregunta: ['Si ', A, ' tiene 5 elementos, ¿cuántos subconjuntos tiene?'],
      opciones: [
        { id: 'c', texto: '32', correcta: true },
        { id: 'doble', texto: '10', error: 'AT-POTENCIA', siFuera: 'Sería cierto si cada elemento sumara 2. Cada uno duplica todo lo anterior.' },
        { id: 'cuadrado', texto: '25', error: 'AT-POTENCIA', siFuera: '5² cuenta pares de elementos, no subconjuntos.' },
        { id: 'sin-vacio', texto: '31', error: 'AT-VACIO', siFuera: '31 deja fuera al vacío. ∅ también es un subconjunto.' },
      ],
      dibujo: { datos: potencia(3), estado: {} },
      revelar: { datos: potencia(3), estado: { fila: [0, 7] } },
      coincide: 'Coincide: 2 · 2 · 2 · 2 · 2 = 32.',
    },
    mira: {
      datos: potencia(3, true),
      pasos: [
        { estado: { paso: 1, fila: 0 }, texto: 'Sin elementos, solo está el vacío: 1 subconjunto.', ecuacion: ['n(P(∅)) = 1'] },
        { estado: { paso: 2, fila: 1 }, texto: 'Con a: lo de antes, y lo de antes con a.', ecuacion: ['1 · 2 = 2'] },
        { estado: { paso: 4, fila: [2, 3] }, texto: 'Con b: se copian las 2 filas y se les pone b.', ecuacion: ['2 · 2 = 4'] },
        { estado: { paso: 8, fila: [4, 5, 6, 7] }, texto: 'Con c: otra vez el doble.', ecuacion: ['4 · 2 = 8 = ', { sup: ['2', '3'] }] },
      ],
    },
    regla: {
      texto: 'El conjunto potencia P(A) reúne todos los subconjuntos de A. Cada elemento está o no está, así que el número se duplica con cada uno.',
      ecuacion: [{ llave: ['n(P(', A, '))'], nota: 'cuántos subconjuntos', color: 'c-d' }, ' = ', { sup: ['2', ['n(', A, ')']] }],
      condicion: 'cuenta al vacío y a A misma. Los subconjuntos propios son todos menos A: 2ⁿ − 1.',
    },
    resuelve: {
      generar(s) {
        const r = azar(s + 900), k = r.ent(2, 7), propios = s % 2 === 1;
        const total = 2 ** k, bien = propios ? total - 1 : total, antes = 2 ** (k - 1);
        return {
          enunciado: ['Si ', A, ` tiene ${k} elementos, ¿cuántos subconjuntos ${propios ? 'propios ' : ''}tiene?`],
          pasos: [
            { tipo: 'pide', texto: `Piden cuántos subconjuntos${propios ? ' propios' : ''} tiene A.` },
            { tipo: 'datos', texto: ['n(', A, `) = ${k}. ${propios ? 'Un subconjunto propio es cualquiera menos A misma.' : 'Cuentan también el vacío y A misma.'}`] },
            { tipo: 'regla', texto: 'Cada elemento puede estar o no estar: dos opciones por elemento. Por eso el total se duplica con cada elemento.' },
            { tipo: 'cuentas', texto: `Multiplico ${k} veces por 2${propios ? ' y quito a A misma' : ''}.`,
              ecuacion: [Array(k).fill('2').join(' · '), ` = ${total}`, propios ? `   →   ${total} − 1 = ${bien}` : ''] },
            { tipo: 'sentido', texto: `Comprueba con un elemento menos: con ${k - 1} hay ${antes} subconjuntos, y ${antes} · 2 = ${total}.` },
          ],
          respuesta: `${bien} subconjuntos${propios ? ' propios' : ''}`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), k = r.ent(2, 7), propios = s % 2 === 1;
        const bien = propios ? 2 ** k - 1 : 2 ** k;
        return {
          pregunta: ['Si ', A, ` tiene ${k} elementos, ¿cuántos subconjuntos ${propios ? 'propios' : ''} tiene?`.replace('  ', ' ')],
          opciones: opciones(bien, [
            { id: 'doble', valor: 2 * k, error: 'AT-POTENCIA', siFuera: 'Cada elemento duplica el total; no suma 2.' },
            { id: 'cuad', valor: k * k, error: 'AT-POTENCIA', siFuera: `${k}² no cuenta subconjuntos.` },
            { id: 'otro', valor: propios ? 2 ** k : 2 ** k - 1, error: propios ? 'AT-PROPIO' : 'AT-VACIO', siFuera: propios ? 'Un subconjunto propio no es A misma: se resta 1.' : 'Eso deja fuera un subconjunto; ∅ y A también cuentan.' },
          ], v => String(v)),
          solucion: { texto: propios ? 'Todos menos A misma.' : 'Cada elemento duplica la cuenta.', ecuacion: [{ sup: ['2', String(k)] }, propios ? ` − 1 = ${bien}` : ` = ${bien}`] },
        };
      },
    },
  };

  // ---------- Idea 5: el producto cartesiano son pares ordenados ----------
  // Cambia: cuántos elementos tienen A y B. Permanece: una fila por elemento de A y una columna por elemento de B.
  // Progresa: el rectángulo de pares crece. Se reserva: el par al revés, (x, 1). Debe verse: en A × B, el primero es de A.
  const LB = ['x', 'y', 'z', 'w'];
  // reservar: las 4 columnas de B siempre (vacías las que sobran), para que el borde derecho se pueda arrastrar.
  const prod = (na, nb, extra = {}, reservar = false) => Object.assign({
    columnas: ['×', ...LB.slice(0, reservar ? 4 : nb).map((t, j) => (j < nb ? { t, color: 'i' } : ''))], cabeza: true, filasMax: 4,
    filas: Array.from({ length: na }, (_, i) => [{ t: String(i + 1), color: 'o' }, ...LB.slice(0, reservar ? 4 : nb).map((b, j) => (j < nb ? `(${i + 1}, ${b})` : ''))]),
  }, extra);
  // Dos manijas: el borde de abajo (filas: elementos de A) y el borde derecho (columnas: elementos de B).
  const arrastresProd = (na, nb) => [
    { id: 'filas', etiqueta: 'borde de abajo: elementos de A', color: 'c-o',
      donde: v => { const g = TABLA().geometria(prod(v[na], v[nb], {}, true)); return { x: g.xs[1], y: g.filaY(v[na]) }; },
      mover: (pt, v) => ({ [na]: filasEn(prod(v[na], v[nb], {}, true), pt.y, 4) }) },
    { id: 'columnas', etiqueta: 'borde derecho: elementos de B', color: 'c-i',
      donde: v => { const g = TABLA().geometria(prod(v[na], v[nb], {}, true)); return { x: g.xs[v[nb] + 1], y: g.filaY(4) }; },
      mover: (pt, v) => ({ [nb]: colsEn(prod(v[na], v[nb], {}, true), pt.x, 1, 4) }) },
  ];
  const cartesiano = {
    id: 'cartesiano',
    titulo: 'Pares con orden',
    temas: ['Producto cartesiano'],
    pieza: 'arit-tabla',
    // Lee: qué es un par y qué junta A × B; no dice si (x, 1) está (eso es Predice).
    lee: {
      tarjetas: [
        { titulo: 'Combinaciones', texto: 'En una juguería de Juliaca eliges un jugo y un pan. Cada combinación se puede anotar como un par entre paréntesis, por ejemplo (papaya, integral).' },
        { titulo: 'El producto', texto: 'A × B se lee «A por B». Junta los pares que se arman con un elemento de A y uno de B. Si A = {1, 2} y B = {x}, se arman dos pares.' },
        { titulo: 'Qué mirar', texto: 'En la tabla, las filas son los elementos de A y las columnas, los de B. Cambia cuántos tiene cada uno y cuenta las casillas.' },
      ],
    },
    juega: {
      consigna: 'A tiene números y B tiene letras. Elige cuántos elementos tiene cada uno: cada casilla es un par (de A, de B).',
      voz: 'Cuenta las casillas: filas por columnas.',
      controles: [
        { id: 'a', etiqueta: 'n(A)', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'b', etiqueta: 'n(B)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: prod(v.a, v.b, {}, true), estado: {} }),
      lectura: v => [`n(A × B) = ${v.a} · ${v.b} = ${v.a * v.b}`],
      minimo: 3,
      arrastres: arrastresProd('a', 'b'),
    },
    predice: {
      pregunta: ['Si ', A, ' = {1, 2, 3} y ', Bv, ' = {x, y}, ¿el par (x, 1) está en ', A, ' × ', Bv, '?'],
      opciones: [
        { id: 'c', texto: 'No: en A × B el primero es de A', correcta: true },
        { id: 'si', texto: 'Sí: tiene un 1 y una x', error: 'AT-PAR-ORDEN', siFuera: 'Sería cierto si los pares no tuvieran orden. (x, 1) y (1, x) son distintos.' },
        { id: 'conmuta', texto: 'Sí, porque A × B = B × A', error: 'AT-PAR-ORDEN', siFuera: 'Tienen la misma cantidad de pares, pero no los mismos pares.' },
      ],
      dibujo: { datos: prod(3, 2), estado: {} },
      revelar: { datos: prod(3, 2), estado: { columna: 0 } },
      coincide: 'Coincide: (x, 1) está en B × A, no en A × B.',
    },
    mira: {
      datos: prod(3, 2),
      pasos: [
        { estado: { fila: 0 }, texto: 'Cada fila empieza con un elemento de A.', ecuacion: ['(1, x), (1, y)'] },
        { estado: { fila: [0, 1, 2] }, texto: 'Tres filas de dos pares: 6 pares.', ecuacion: ['n(', A, ' × ', Bv, ') = 3 · 2 = 6'] },
        { estado: { columna: 0 }, texto: 'El primer lugar siempre es de A: (x, 1) no aparece.', ecuacion: ['(1, x) ≠ (x, 1)'] },
      ],
    },
    regla: {
      texto: 'El producto cartesiano A × B es el conjunto de pares ordenados (a, b) con a de A y b de B. Hay tantos como filas por columnas.',
      ecuacion: ['n(', A, ' × ', Bv, ') = ', { llave: ['n(', A, ') · n(', Bv, ')'], nota: 'filas por columnas' }],
      condicion: 'el orden importa: (a, b) = (c, d) solo si a = c y b = d. Si A ≠ B, A × B ≠ B × A.',
    },
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        if (s % 3 === 2) {
          const a1 = r.de([1, 2]), b1 = r.de([3, 4, 5]);
          const [o1, o2] = r() < 0.5 ? [`(${a1}, ${b1})`, `(${b1}, ${a1})`] : [`(${b1}, ${a1})`, `(${a1}, ${b1})`];
          return {
            enunciado: ['Si ', A, ' = {1, 2} y ', Bv, ' = {3, 4, 5}, ¿cuál par está en ', Bv, ' × ', A, `: ${o1} o ${o2}?`],
            pasos: [
              { tipo: 'pide', texto: 'Piden cuál de los dos pares está en B × A.' },
              { tipo: 'datos', texto: [`El ${b1} es de `, Bv, ` y el ${a1} es de `, A, '. Los dos pares tienen los mismos números, en distinto orden.'] },
              { tipo: 'regla', texto: 'En B × A, el primer lugar del par es de B y el segundo es de A. Cambiar el orden da otro par.' },
              { tipo: 'aplica', texto: `(${b1}, ${a1}) empieza con uno de B: está en B × A. (${a1}, ${b1}) empieza con uno de A: está en A × B.`,
                ecuacion: [`(${b1}, ${a1}) ∈ `, Bv, ' × ', A] },
              { tipo: 'sentido', texto: 'B × A tiene 3 · 2 = 6 pares, y todos empiezan con 3, 4 o 5.' },
            ],
            respuesta: `(${b1}, ${a1})`,
          };
        }
        const na = r.ent(2, 4), nb = r.ent(2, 4);
        return {
          enunciado: ['Si ', A, ` tiene ${na} elementos y `, Bv, ` tiene ${nb}, ¿cuántos pares tiene `, A, ' × ', Bv, '?'],
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántos pares tiene A × B.' },
            { tipo: 'datos', texto: ['n(', A, `) = ${na} y n(`, Bv, `) = ${nb}.`] },
            { tipo: 'regla', texto: 'Cada elemento de A forma un par con cada elemento de B: una fila por cada uno de A y una columna por cada uno de B.' },
            { tipo: 'cuentas', texto: `Son ${na} filas de ${nb} pares cada una.`, ecuacion: ['n(', A, ' × ', Bv, `) = ${na} · ${nb} = ${na * nb}`],
              dibujo: { datos: prod(na, nb), estado: {} } },
            { tipo: 'sentido', texto: `Comprueba sumando fila por fila: ${Array(na).fill(nb).join(' + ')} = ${na * nb} casillas.` },
          ],
          respuesta: `${na * nb} pares`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), na = r.ent(2, 6), nb = r.ent(2, 6);
        if (s % 3 === 2) return {
          pregunta: ['Si ', A, ' = {1, 2} y ', Bv, ' = {3, 4, 5}, ¿cuál par está en ', Bv, ' × ', A, '?'],
          opciones: [
            { id: 'c', texto: `(${r.de([3, 4, 5])}, ${r.de([1, 2])})`, correcta: true },
            { id: 'orden', texto: `(${r.de([1, 2])}, ${r.de([3, 4, 5])})`, error: 'AT-PAR-ORDEN', siFuera: 'Ese par está en A × B: en B × A el primero es de B.' },
            { id: 'mismo', texto: '(1, 2)', error: 'AT-PAR-ORDEN', siFuera: 'Los dos son de A; en B × A el primero debe ser de B.' },
          ],
          solucion: { texto: 'Primero un elemento de B, después uno de A.', ecuacion: ['B × A = {(b, a) : b ∈ B, a ∈ A}'] },
        };
        return {
          pregunta: ['Si ', A, ` tiene ${na} elementos y `, Bv, ` tiene ${nb}, ¿cuántos pares tiene `, A, ' × ', Bv, '?'],
          opciones: opciones(na * nb, [
            { id: 'suma', valor: na + nb, error: 'AT-PRODUCTO', siFuera: 'Eso suma los elementos; cada elemento de A forma un par con cada uno de B.' },
            { id: 'pot', valor: na ** nb, error: 'AT-PRODUCTO', siFuera: 'Eso cuenta funciones de B en A, no pares.' },
            { id: 'pot2', valor: 2 ** (na + nb), error: 'AT-POTENCIA', siFuera: 'Eso cuenta subconjuntos, no pares.' },
          ], v => String(v)),
          solucion: { texto: `${na} filas de ${nb} pares.`, ecuacion: [`n(A × B) = ${na} · ${nb} = ${na * nb}`] },
        };
      },
    },
  };

  // ---------- Laboratorio ----------
  const U12 = Array.from({ length: 12 }, (_, k) => k + 1);
  const EN3 = { A: x => x % 2 === 0, B: x => x % 3 === 0, C: x => x < 7 };
  const zona3 = x => ['A', 'B', 'C'].filter(c => EN3[c](x)).join('');
  const ZONAS3 = ['A', 'AB', 'B', 'AC', 'ABC', 'BC', 'C', ''];
  // Cada operación es una condición sobre las letras de la zona (lo calcula el código).
  const OPS3 = {
    '(A ∪ B) − C': z => (z.includes('A') || z.includes('B')) && !z.includes('C'),
    'A ∩ B ∩ C': z => z === 'ABC',
    'A ∪ B ∪ C': z => z !== '',
    'A ∩ (B ∪ C)': z => z.includes('A') && (z.includes('B') || z.includes('C')),
    '(A ∩ B) ∪ C': z => (z.includes('A') && z.includes('B')) || z.includes('C'),
    'C − (A ∪ B)': z => z === 'C',
  };
  const zonas3 = op => ZONAS3.filter(OPS3[op]);
  const elementos3 = op => U12.filter(x => OPS3[op](zona3(x)));
  function venn3() {
    const regiones = {};
    for (const z of ZONAS3) { const xs = U12.filter(x => zona3(x) === z); if (xs.length) regiones[z] = sinLlaves(xs); }
    return { universo: 'U', conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }, { nombre: 'C', color: 'h' }], regiones, colorResalta: 'd' };
  }
  // Conteo con universo: los que están en los dos no pueden ser más que A ni que B, y A ∪ B no puede pasar de U.
  function cuentas(v) {
    const x = Math.min(v.x, v.a, v.b), union = v.a + v.b - x;
    if (union > v.u) return { ok: false, motivo: `A ∪ B tendría ${union}: más que los ${v.u} de U` };
    return { ok: true, x, sa: v.a - x, sb: v.b - x, ni: v.u - union };
  }
  // Producto en los dos órdenes: en B × A, el primer lugar del par es de B (las filas siguen siendo los números de A).
  // Lo que leen la lectura y los retos de las mesas (las mismas funciones que dibujan).
  const disjuntas = (o1, o2) => !elementos3(o1).some(x => elementos3(o2).includes(x));
  const MAS3 = Math.max(...Object.keys(OPS3).map(o => elementos3(o).length));
  const union = v => { const c = cuentas(v); return c.ok ? v.a + v.b - c.x : null; };
  const pares = v => v.a * v.b;
  const prodOrden = (na, nb, orden) => {
    const d = prod(na, nb, {}, true);
    if (orden === 'AB') return d;
    return Object.assign({}, d, { filas: d.filas.map((f, i) => [f[0], ...LB.slice(0, 4).map((b, j) => (j < nb ? `(${b}, ${i + 1})` : ''))]) });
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
      { texto: 'En el edificio, guarda el departamento que está justo detrás de (3, x, calle).',
        logrado: (v, gs) => { const e = con3(v); return e.caso === 'edificio' && e.sel.nombre === '(3, x, jardín)' && guardado3(v, gs); },
        testigo: [{ caso: 'edificio', k: 3, s: 0.5, t: 0.86 }],
        bien: 'Es (3, x, jardín): el mismo piso y la misma columna, del otro lado.',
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

  return {
    unidad: 'aritmetica.conjuntos',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-venn.js', '/nucleo/kit/piezas/arit-tabla.js', '/nucleo/conjuntos3d.js', '/nucleo/kit/piezas/ari-conjuntos-3d.js'],
    // Glosario del tema (docs/teoria.md, 4d). «elemento» se estrena en lógica proposicional; «múltiplo», en Las cuatro
    // operaciones (docs/etapa4/decisiones.md): el lector lo marca aquí como «Se explica en…».
    glosario: [
      { termino: 'conjunto', def: 'Colección bien definida: de cualquier objeto se puede decir si está o no está en ella.',
        ejemplo: 'Los múltiplos de 4 menores que 10: {4, 8}.', ver: ['elemento', 'universo'] },
      { termino: 'pertenencia', simbolo: '∈', formas: ['pertenencia', 'pertenece', 'pertenecen', 'pertenecer'],
        def: 'Relación entre un elemento y la colección que lo contiene. Se escribe ∈; si no está, ∉.',
        ejemplo: '4 ∈ {2, 4, 6}, pero 5 ∉ {2, 4, 6}.', ver: ['inclusión'] },
      { termino: 'inclusión', simbolo: '⊂', formas: ['inclusión', 'está incluido', 'están incluidos'],
        def: 'Relación entre dos conjuntos: todos los elementos del primero están también en el segundo.',
        ejemplo: '{4, 8} ⊂ {2, 4, 6, 8}.', ver: ['pertenencia', 'subconjunto'] },
      { termino: 'subconjunto', def: 'Conjunto hecho solo con elementos de otro: puede llevar algunos, todos o ninguno.',
        ejemplo: '{1, 2} tiene 4: ∅, {1}, {2} y {1, 2}.', ver: ['inclusión', 'conjunto potencia'] },
      { termino: 'conjunto vacío', simbolo: '∅', formas: ['conjunto vacío', 'vacío'],
        def: 'El que no tiene ningún elemento. Está incluido en todo conjunto.',
        ejemplo: '{x ∈ ℕ : x < 0} = ∅.', ver: ['subconjunto'] },
      { termino: 'universo', simbolo: 'U', def: 'Conjunto de referencia: contiene todo lo que el problema toma en cuenta.',
        ejemplo: 'Con U = {1, …, 9} y A = {2, 4, 6, 8}: A′ = {1, 3, 5, 7, 9}.', ver: ['complemento'] },
      { termino: 'extensión', def: 'Manera de dar un conjunto escribiendo todos sus elementos, uno por uno, entre llaves.',
        ejemplo: 'Los pares de {1, …, 9}: {2, 4, 6, 8}.', ver: ['comprensión'] },
      { termino: 'comprensión', def: 'Manera de dar un conjunto con la propiedad que cumplen sus elementos, sin listarlos.',
        ejemplo: '{x ∈ U : x es par}.', ver: ['extensión'] },
      { termino: 'unión', simbolo: '∪', def: 'Operación que junta los elementos que están en A, en B o en los dos.',
        ejemplo: '{1, 2} ∪ {2, 3} = {1, 2, 3}.', ver: ['intersección'] },
      { termino: 'intersección', simbolo: '∩', def: 'Lo común a dos conjuntos: los elementos que están en los dos a la vez.',
        ejemplo: '{1, 2} ∩ {2, 3} = {2}.', ver: ['unión'] },
      { termino: 'diferencia de conjuntos', simbolo: 'A − B', def: 'Los elementos que están en el primer conjunto y no están en el segundo.',
        ejemplo: '{1, 2, 6} − {2, 3} = {1, 6}.', ver: ['complemento'] },
      { termino: 'complemento', simbolo: 'A′', def: 'Los elementos del universo que no están en el conjunto: lo que le falta para llenar U.',
        ejemplo: 'Con U = {1, 2, 3, 4} y A = {1, 2}: A′ = {3, 4}.', ver: ['universo'] },
      { termino: 'conjunto potencia', simbolo: 'P(A)', def: 'El que reúne todos los subconjuntos de A. Si A tiene n elementos, tiene 2ⁿ.',
        ejemplo: 'A = {a, b}: P(A) = {∅, {a}, {b}, {a, b}}, son 4.', ver: ['subconjunto'] },
      { termino: 'par ordenado', formas: ['par ordenado', 'pares ordenados'],
        def: 'Dos valores escritos en un orden que importa: (1, x) no es lo mismo que (x, 1).',
        ver: ['producto cartesiano'] },
      { termino: 'producto cartesiano', simbolo: 'A × B', def: 'Todos los pares con el primer lugar tomado de A y el segundo de B.',
        ejemplo: '{1, 2} × {x} = {(1, x), (2, x)}.', ver: ['par ordenado'] },
    ],
    // Laboratorio: juego libre, sin preguntas. «Tres conjuntos» pasa a tres aros y operaciones combinadas (el juego
    // de la idea 2 solo tiene dos); «Conteo con universo» agrega a los que no están en ninguno y rangos amplios;
    // «Pares en los dos órdenes» compara A × B con B × A.
    laboratorio: [
      mesaEspacio,
      {
        id: 'tres-conjuntos', titulo: 'Tres conjuntos', pieza: 'arit-venn',
        consigna: 'U = {1, …, 12}. A: pares; B: múltiplos de 3; C: menores que 7. Elige una operación y arrastra la sonda por las zonas.',
        controles: [
          { id: 'o', etiqueta: 'Operación', opciones: Object.keys(OPS3).map(t => ({ valor: t, texto: t })), inicio: '(A ∪ B) − C' },
          { id: 'z', etiqueta: 'Sonda en', opciones: ZONAS3.map(z => ({ valor: z || 'u', texto: z || 'fuera' })), inicio: 'A' },
        ],
        dibujo: v => ({ datos: venn3(), estado: { resalta: zonas3(v.o), fantasma: { resalta: [v.z === 'u' ? '' : v.z] } } }),
        lectura: v => [`${v.o}: ${elementos3(v.o).length} elementos · ${v.z === 'u' ? 'fuera' : v.z}: ${zonas3(v.o).includes(v.z === 'u' ? '' : v.z) ? 'sí' : 'no'}`],
        arrastres: [{ id: 'sonda', etiqueta: 'sonda: zona del diagrama que se prueba',
          donde: v => sondaEn(venn3(), v.z === 'u' ? '' : v.z),
          mover: pt => ({ z: zonaEn(venn3(), pt) || 'u' }) }],
        invitaciones: [
          { texto: 'Elige la operación que deja exactamente un elemento.',
            logrado: v => elementos3(v.o).length === 1,
            bien: 'Solo el 6 es par, múltiplo de 3 y menor que 7.' },
          { texto: 'Busca la operación con más elementos.',
            logrado: v => elementos3(v.o).length === MAS3,
            bien: 'Afuera quedan el 7 y el 11: ningún aro los recoge.' },
          { texto: 'Busca una zona de (A ∩ B) ∪ C fuera de A ∩ (B ∪ C).',
            logrado: v => { const z = v.z === 'u' ? '' : v.z; return OPS3['(A ∩ B) ∪ C'](z) && !OPS3['A ∩ (B ∪ C)'](z); },
            bien: 'Mover los paréntesis cambió las zonas. ¿Pasa lo mismo con dos uniones?' },
          { texto: 'Guarda dos operaciones que no compartan ningún elemento.',
            logrado: (v, guardados) => guardados.some(g => g.o !== v.o && disjuntas(g.o, v.o)),
            bien: 'Su intersección es el conjunto vacío: no comparten nada.' },
        ],
      },
      {
        id: 'conteo-universo', titulo: 'Conteo con universo', pieza: 'arit-venn',
        consigna: 'Elige el total del aula, cuántos juegan fútbol (A), vóley (B) y los dos. Mira cuántos no juegan ninguno.',
        controles: [
          { id: 'u', etiqueta: 'n(U)', min: 10, max: 60, paso: 1, inicio: 40, decimales: 0 },
          { id: 'a', etiqueta: 'n(A)', color: 'c-o', min: 0, max: 40, paso: 1, inicio: 22, decimales: 0 },
          { id: 'b', etiqueta: 'n(B)', color: 'c-i', min: 0, max: 40, paso: 1, inicio: 15, decimales: 0 },
          { id: 'x', etiqueta: 'Los dos', color: 'c-d', min: 0, max: 40, paso: 1, inicio: 6, decimales: 0 },
        ],
        dibujo: v => {
          const c = cuentas(v);
          return { datos: venn([], [], [], { regiones: c.ok ? { A: String(c.sa), AB: String(c.x), B: String(c.sb), '': String(c.ni) } : {} }), estado: { resalta: c.ok ? [''] : [] } };
        },
        lectura: v => { const c = cuentas(v); return c.ok ? [`ninguno: ${v.u} − (${v.a} + ${v.b} − ${c.x}) = ${c.ni}`] : [c.motivo]; },
        invitaciones: [
          { texto: 'Haz que nadie se quede sin jugar: cero en la zona de afuera.',
            logrado: v => { const c = cuentas(v); return c.ok && c.ni === 0; },
            bien: 'Ahora U es justo A ∪ B: n(A) + n(B) − n(A ∩ B).' },
          { texto: 'Con n(A) + n(B) mayor que n(U), busca el menor «los dos» posible.',
            logrado: v => v.a + v.b > v.u && cuentas(v).ok && !cuentas(Object.assign({}, v, { x: v.x - 1 })).ok,
            bien: 'Ese es el mínimo: n(A) + n(B) − n(U). Con menos, A ∪ B no cabe.' },
          { texto: 'Consigue que todos los de B estén también en A.',
            logrado: v => { const c = cuentas(v); return c.ok && v.b > 0 && c.x === v.b; },
            bien: 'B está incluido en A: la zona «solo B» quedó en cero.' },
          { texto: 'Guarda dos casos con el mismo n(A ∪ B) y distinta intersección.',
            logrado: (v, guardados) => union(v) !== null && guardados.some(g => union(g) === union(v) && cuentas(g).x !== cuentas(v).x),
            bien: 'Misma unión, otra intersección: las zonas se repartieron distinto.' },
        ],
      },
      {
        id: 'pares-orden', titulo: 'Pares en los dos órdenes', pieza: 'arit-tabla',
        consigna: 'Tira de los bordes para cambiar cuántos elementos tienen A y B. Cambia el orden y compara los pares.',
        controles: [
          { id: 'a', etiqueta: 'n(A)', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0 },
          { id: 'b', etiqueta: 'n(B)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
          { id: 'orden', etiqueta: 'Orden', opciones: [{ valor: 'AB', texto: 'A × B' }, { valor: 'BA', texto: 'B × A' }], inicio: 'AB' },
        ],
        dibujo: v => ({ datos: prodOrden(v.a, v.b, v.orden), estado: {} }),
        lectura: v => [`${v.orden === 'AB' ? 'A × B' : 'B × A'}: ${v.a} · ${v.b} = ${pares(v)} pares, primero de ${v.orden === 'AB' ? 'A' : 'B'}`],
        arrastres: arrastresProd('a', 'b'),
        invitaciones: [
          { texto: 'Arma un producto cartesiano con exactamente 12 pares.',
            logrado: v => pares(v) === 12,
            bien: '12 pares: filas por columnas. ¿De qué otra forma llegas a 12?' },
          { texto: 'Haz que la tabla tenga tantas filas como columnas.',
            logrado: v => v.a === v.b,
            bien: 'Con n(A) = n(B), los pares forman un cuadrado.' },
          { texto: 'Consigue el producto cartesiano con más pares que deja la mesa.',
            logrado: v => pares(v) === pares({ a: 4, b: 4 }),
            bien: 'Cuatro por cuatro: 16 pares. Cada elemento nuevo agrega una fila entera.' },
          { texto: 'Guarda A × B y B × A con n(A) distinto de n(B).',
            logrado: (v, guardados) => v.a !== v.b && guardados.some(g => g.a === v.a && g.b === v.b && g.orden !== v.orden),
            bien: 'Misma cantidad de pares, pero no los mismos: el orden importa.' },
        ],
      },
    ],
    historia: {
      texto: 'Los conjuntos no nacieron como dibujos escolares. En el siglo XIX, Georg Cantor estudiaba series trigonométricas y terminó comparando colecciones infinitas por correspondencias: así distinguió tamaños de infinito. Las operaciones de esta unidad preparan ese lenguaje: pertenecer, incluir y combinar no significan lo mismo. Los aros que usamos son una ayuda para ver relaciones, no una demostración.',
      pregunta: '¿Cómo compararías dos colecciones sin contarlas?',
      fuente: { titulo: 'O’Connor y Robertson, Georg Cantor — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Cantor/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'espacio-3d': ['pertenencia', 'conteo', 'potencia', 'cartesiano'],
      'tres-conjuntos': ['operaciones'],
      'conteo-universo': ['conteo'],
      'pares-orden': ['cartesiano'],
    },
    ideas: [pertenencia, operaciones, conteo, pot, cartesiano],
  };
});
