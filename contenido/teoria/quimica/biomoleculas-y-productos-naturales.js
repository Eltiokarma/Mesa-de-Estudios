/*
 * Teoría de «Biomoléculas y productos naturales» (quimica.biomoleculas-y-productos-naturales). Molde: docs/teoria.md
 * y contenido/teoria/quimica/materia-y-energia.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 18), su historia (Sanger) y las precisiones de
 * Química: «toda unión libera agua» es falso (la adición del eteno, en hidrocarburos, es el contraejemplo; aquí se
 * recuerda en la regla de los lípidos y en la condición), desnaturalizar no es hidrolizar, natural no es inocuo, las
 * vitaminas no son fuente de energía. Errores: docs/investigacion/biomoleculas-ideas-erroneas.md (BM, BMH). Los QM-
 * son hipótesis nuevas.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: contar enlaces, aguas y masas al unir unidades, y distinguir cambiar la forma de romper la cadena.
 *   Persona y condiciones: postulante de 5.º, celular de 360 px, sin audio; ya conoce los grupos funcionales.
 *   Resultado observable: calcula la masa de un polisacárido, una grasa o un péptido; dice si un proceso corta
 *     enlaces o solo despliega; clasifica vitaminas por solubilidad y productos naturales por estructura.
 *   Orden de atención: 1.º la cadena de bloques · 2.º las aguas que salen · acción: cambiar n o el compuesto · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿la masa del dímero es la suma?, ¿cocinar rompe la proteína?, ¿las vitaminas dan energía?
 *
 * Colores (regla 4): número de unidades n turquesa c-i; masa M naranja c-o; agua rojo c-h (la molécula que sale o entra y
 * la capa de agua); enlace que une unidades (glucosídico, éster, peptídico) verde c-d. En tinta: los O de una grasa, el
 * aceite, los rasgos de familia de la idea 5 y la longitud de onda λ, para que ningún color nombre dos cosas. El violeta
 * es solo el largo L de la mesa 3D.
 * Ampliación del 24 dic 2026 (docs/etapa20/propuesta-quimica.biomoleculas-ampliacion.md): dos ideas nuevas, «Cuatro niveles
 * de una proteína» y «ADN y ARN: bases en pareja», y, dentro de las ideas 1 y 2, la clasificación de los azúcares simples
 * y la saponificación. Los colores no cambian de dueño: los aminoácidos numerados y las bases A, T, G, C, U son unidades
 * (turquesa); el enlace fosfodiéster une unidades (verde); los puentes de hidrógeno van punteados y en tinta, como las
 * atracciones de la proteína plegada; los porcentajes de bases, en tinta.
 * Datos: las masas salen de las fórmulas en el motor de la práctica (C 12, H 1, O 16, N 14). Energía por gramo, 17, 17 y
 * 37 kJ (Codex CXG 2-1985). λ: butadieno 217 y hexatrieno 258 nm (OpenStax, Organic Chemistry 14.8), β-caroteno, 11 dobles,
 * 455 nm (14.9), eteno 171 nm. Fuentes y decisiones: docs/tanda-b3/propuesta-biomoleculas-y-productos-naturales.md.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de biomoleculas-practica calcula las masas y arma «Así se resuelve» y «Ahora tú» (los mismos casos de la práctica).
  if (nodo) require('../../../nucleo/kit/piezas/quim-particulas.js');   // la usan los dibujos fijos de la idea 4
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/biomoleculas-practica/motor.js'))
    : fabrica(root.Kit, root.MotorBiomPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MP) {
  'use strict';
  const f = (n, d = 0) => Kit.formatear(n, d);
  const nV = { v: 'c-i', t: 'n' }, MV = { v: 'c-o', t: 'M' }, agua = { v: 'c-h', t: 'H₂O' };
  const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
  const mol = (datos) => ({ datos: Object.assign({ atomos: [], enlaces: [], escala: 36, alto: 180 }, datos), estado: {} });

  // ---------- Cadenas de bloques (monosacáridos o aminoácidos) ----------
  // n bloques en fila cada `paso`; enlaces en verde; un H₂O bajo cada enlace (o ninguno). pref separa varias cadenas.
  function cadena(rotulos, { y = 0, paso = 1.6, pref = 'u', aguas = true, unidas = true, desde, hasta, x0 = 0 } = {}) {
    const extra = o => Object.assign(o, desde !== undefined ? { desde } : {}, hasta !== undefined ? { hasta } : {});
    const atomos = rotulos.map((t, i) => extra({ id: `${pref}${i}`, t, x: x0 + i * paso, y, color: 'i' }));
    const enlaces = unidas ? rotulos.slice(1).map((_, i) => extra({ a: `${pref}${i}`, b: `${pref}${i + 1}`, orden: 1, color: 'd' })) : [];
    const textos = aguas ? rotulos.slice(1).map((_, i) => extra({ x: x0 + (i + 0.5) * paso, y: y + 1.05, t: 'H₂O', color: 'h' })) : [];
    return { atomos, enlaces, textos };
  }
  // Gesto directo (docs/teoria.md §4b). La pieza recentra la figura con todo lo que trae: cada punto se calcula con
  // el encuadre del dibujo del valor actual. La manija del último bloque va 24 px arriba de él, para no tapar el
  // rótulo; la opción (o el número) que gana es la de manija más cercana al dedo.
  const QM = () => Kit.piezas['quim-molecula'];
  const sobre = (dib, id, dy = -24) => { const d = dib.datos, g = QM().encuadre(d), a = d.atomos.find(x => x.id === id); return { x: g.X(a.x), y: g.Y(a.y) + dy }; };
  const cercana = (valores, donde, pt, val, id, medida) => {
    const dist = medida || ((q, p) => Math.hypot(q.x - p.x, q.y - p.y));
    let mejor = valores[0], dm = Infinity;
    for (const o of valores) { const dd = dist(donde(Object.assign({}, val, { [id]: o })), pt); if (dd < dm - 1e-9) { dm = dd; mejor = o; } }
    return mejor;
  };
  const juntar = (...ps) => ({ atomos: ps.flatMap(p => p.atomos || []), enlaces: ps.flatMap(p => p.enlaces || []), textos: ps.flatMap(p => p.textos || []) });

  // ---------- Animación (decisión de Gerson, 15 nov: química se mueve sola) ----------
  // En cámara lenta, las uniones se forman una por una entre 0,4 s y 4,8 s; la molécula queda armada 1,2 s y vuelve a
  // empezar (t de 0 a 6 s). Cada unión tiene su avance q de 0 a 1: hasta 0,7 el bloque se acerca; al tocarse aparece
  // el enlace verde y su agua baja a su sitio. Los tiempos son ilustrativos (aquí no hay cinética); lo que se cuenta,
  // enlaces, aguas y masa, es exacto en cada cuadro. Sin t (predicción, «Mira», «Ahora tú»), la molécula está armada.
  const TT = { id: 't', etiqueta: 'tiempo', min: 0, max: 6, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } };
  const suave = x => { const y = Math.max(0, Math.min(1, x)); return y * y * (3 - 2 * y); };
  const avanceU = (t, U) => (t === undefined ? U : Math.max(0, Math.min(1, (t - 0.4) / 4.4)) * U);
  const qU = (s, i) => Math.max(0, Math.min(1, s - i));
  const TOCA = 0.7;
  const formadas = (t, U) => { const s = avanceU(t, U); let k = 0; for (let i = 0; i < U; i++) if (qU(s, i) >= TOCA - 1e-9) k++; return k; };
  // La cadena que se arma: el bloque i (desde el segundo) baja desde 1,2 unidades arriba de su sitio mientras su unión
  // avanza. Dos anclas invisibles fijan el alto del encuadre (la figura no salta mientras bajan los bloques y el agua).
  function cadenaViva(rotulos, t, { paso = 1.6 } = {}) {
    const U = rotulos.length - 1, s = avanceU(t, U), atomos = [], enlaces = [], textos = [];
    rotulos.forEach((r, i) => {
      const q = i ? qU(s, i - 1) : 1;
      atomos.push({ id: `u${i}`, t: r, x: i * paso, y: -1.2 * (1 - suave(q / TOCA)), color: 'i' });
      if (i && q >= TOCA - 1e-9) {
        enlaces.push({ a: `u${i - 1}`, b: `u${i}`, orden: 1, color: 'd' });
        textos.push({ x: (i - 0.5) * paso, y: 0.35 + 0.7 * suave((q - TOCA) / (1 - TOCA)), t: 'H₂O', color: 'h' });
      }
    });
    textos.push({ x: 0, y: -1.2, t: '', hasta: -1 }, { x: 0, y: 1.05, t: '', hasta: -1 });
    return { atomos, enlaces, textos };
  }

  // ---------- Textos: M y n llevan su color en todo lo que se lee ----------
  const tinta = t => String(t).split(/(?<![A-Za-zÀ-ÿ₀-₉‑])(M|n)(?![A-Za-zÀ-ÿ₀-₉‑])/).filter(x => x !== '').map(x => (x === 'M' ? MV : x === 'n' ? nV : x));
  const tt = t => { const p = tinta(t); return p.length === 1 && typeof p[0] === 'string' ? p[0] : p; };
  const D = MP.D;
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], letra = l => ({ negrita: l });
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, figura) => Object.assign({ nivel, titulo, enunciado: tt(enunciado), datos,
    solucion: pasos.map(p => (typeof p === 'string' ? { texto: tt(p) } : { texto: tt(p[0]), ecuacion: tinta(p[1]) })), respuesta: tinta(respuesta) }, figura ? { figura: Object.assign({ pieza: 'quim-molecula' }, figura) } : {});
  const ej3 = (titulo, enunciado, datos, pasos, bien, malas, L, figura) => {
    const k = LETRAS.indexOf(L), lista = malas.map(([t, por]) => ({ t, por }));
    lista.splice(k, 0, { t: bien });
    if (lista.length !== 5 || new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas: ${lista.map(x => x.t).join(' | ')}`);
    const expl = [];
    [0, 1, 2, 3, 4].filter(i => i !== k).forEach((i, j) => expl.push(j === 0 ? 'La ' : j === 3 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    const e = ej(3, titulo, enunciado, datos, pasos, bien, figura);
    return Object.assign(e, { alternativas: lista.map(x => x.t), solucion: [...e.solucion, { texto: [...expl, '.'] }], respuesta: [letra(L), ', ', bien] });
  };
  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» ----------
  // El motor de la práctica escribe «1338 u»; la app, «1 338 u» (docs/diseno.md: espacio de miles, como Kit.formatear).
  // Aquí se pone el espacio a todo texto que llega del motor, para que «Así se resuelve» y «Ahora tú» se lean igual que
  // los ejemplos y las lecturas. Sin lookbehind, que los Safari viejos no tienen.
  const conMiles = s => s.replace(/(^|[^\d.,])(\d{1,2})(\d{3})(?!\d)/g, '$1$2 $3');
  const milesEn = x => (typeof x === 'string' ? conMiles(x) : Array.isArray(x) ? x.map(milesEn)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === '_datos' || k === 'id' || k === 'tipo' ? v : milesEn(v)])) : x);
  const caso = (tipos, s, banco) => { const tipo = tipos[((s % tipos.length) + tipos.length) % tipos.length]; return milesEn(MP.construir(tipo, MP.crear(`biom-teoria|${tipo}|${s}`), banco)); };
  // Solo los tipos que la regla de la idea enuncia (los demás viven en la práctica: MP.SOLO_PRACTICA).
  const de = idea => MP.TIPOS_TEORIA[idea];
  function desdeGenerador(tipos, s) {
    const o = caso(tipos, s, 'ahoraTu');
    return { pregunta: tt([...o.enunciado, ' ', ...o.pregunta].join('')), datos: o.datos.slice(),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: tt(e.explicacion) }))],
      solucion: { texto: tt(o.solucion.slice(0, -1).join(' ')), ecuacion: tinta(o.solucion[o.solucion.length - 1]) } };
  }
  // Con los números y las listas propios del motor (banco «resuelve»): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s) {
    const o = caso(tipos, s, 'resuelve'), corta = o._datos.tipo === 'mayor-lambda';
    const lista = corta ? ` Opciones: ${o.lista.map((x, i) => `${i + 1}) ${x}`).join('; ')}.` : '';
    const pide = corta ? '¿Cuál absorbe luz de mayor longitud de onda λ?' : [...o.enunciado, ' ', ...o.pregunta].join('');
    return { enunciado: tt(pide + lista), datos: o.datos.slice(),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: tt(p.texto) }, p.ecuacion ? { ecuacion: tinta(p.ecuacion[0]) } : {})), respuesta: tinta(o.respuesta) };
  }
  // ---------- Figuras quietas de los ejemplos ----------
  // Una fila de bloques con lo que significa el rótulo. Con más de 5 se dibujan los tres primeros, «…» y el último. Los
  // enlaces de los puntos suspensivos no se cuentan: la figura no da la respuesta.
  const NOMBRE = { Glc: 'glucosa', Fru: 'fructosa', Gal: 'galactosa', Xil: 'xilosa', Aa: 'un aminoácido', Gly: 'glicina', Ala: 'alanina', Ser: 'serina', Val: 'valina' };
  function filaDe(rot, { total, nota, aguas = false, masas } = {}) {
    const n = total || rot.length, largo = n > 5, ts = largo ? [rot[0], rot[1], rot[2], '…', rot[rot.length - 1]] : rot, paso = 1.6;
    const c = cadena(ts, { paso, aguas });
    if (largo) c.atomos[3] = { id: 'u3', t: '…', x: 3 * paso, y: 0 };
    // El diccionario va de a dos por renglón: con tres en uno solo se salía del dibujo en el celular.
    const dics = [...new Set(rot)].map(r => `${r}: ${NOMBRE[r]}`), renglones = [];
    for (let i = 0; i < dics.length; i += 2) renglones.push(dics.slice(i, i + 2).join(' · '));
    const y0 = masas || aguas ? 1.95 : 1.2, extra = (renglones.length - 1) * 0.8;
    if (masas) rot.forEach((r, i) => c.textos.push({ x: i * paso, y: 0.95, t: masas[i], color: 'o' }));
    if (largo) c.textos.push({ x: 2 * paso, y: -1.05, t: `${f(n)} en total`, color: 'i' });
    renglones.forEach((t, i) => c.textos.push({ x: (ts.length - 1) * paso / 2, y: y0 + 0.8 * i, t }));
    if (nota) c.textos.push({ x: (ts.length - 1) * paso / 2, y: y0 + 0.8 + extra, t: nota });
    return mol(Object.assign(c, { escala: 34, alto: 170 + Math.round(extra * 34) }));
  }
  const rep = (r, n) => Array(n).fill(r);

  // ---------- Idea 1: unir azúcares suelta agua ----------
  // Cambia: cuántas glucosas se unen · Permanece: 180 por glucosa, 18 por agua · Progresa: n bloques, n − 1 enlaces,
  // n − 1 aguas · Se reserva: cortar una cadena con agua (xilosa) · Debe verse: un agua bajo cada enlace.
  const GLU = MP.AZUCAR.glucosa.M, AGUA = MP.AGUA, XIL = MP.AZUCAR.xilosa.M;
  const masaPoli = n => MP.masaCadena(GLU, n);
  // Escala 32 (segunda auditoría, 23 dic): con seis bloques a 36 la cadena tocaba los dos bordes del dibujo en el celular.
  const azucarViva = val => mol(Object.assign(cadenaViva(Array(Math.round(val.n)).fill('Glc'), val.t), { escala: 32 }));
  // La Predice (segunda auditoría, 23 dic): cortar una cadena, que ni «Lee», ni el juego ni las mesas muestran. Antes: seis
  // xilosas en fila. Después: dos trozos de tres, con el agua que entró en el corte. Las masas se recalculan en la prueba.
  const seisXil = cortada => {
    const paso = 1.3, hueco = cortada ? 0.9 : 0;
    const c = cortada ? juntar(cadena(rep('Xil', 3), { aguas: false, paso, pref: 'a' }), cadena(rep('Xil', 3), { aguas: false, paso, pref: 'b', x0: 3 * paso + hueco }))
      : cadena(rep('Xil', 6), { aguas: false, paso });
    const medio = (5 * paso + hueco) / 2;
    c.textos = cortada ? [{ x: medio, y: -0.85, t: '+ H₂O', color: 'h' }, { x: medio, y: 1.05, t: `${MP.masaCadena(XIL, 6)} + ${AGUA} = ${2 * MP.masaCadena(XIL, 3)} u`, color: 'o' }] : [];
    c.textos.push({ x: medio, y: cortada ? 2.0 : 1.05, t: 'Xil: xilosa' });
    return mol(Object.assign(c, { escala: 30, alto: 150 }));
  };
  // Glucosa y fructosa en cadena abierta, grupo por grupo (los grupos de cada una suman C₆H₁₂O₆: lo comprueba la prueba).
  const ABIERTA = { glucosa: ['CHO', 'CHOH', 'CHOH', 'CHOH', 'CHOH', 'CH₂OH'], fructosa: ['CH₂OH', 'C=O', 'CHOH', 'CHOH', 'CHOH', 'CH₂OH'] };
  function abiertas() {
    const atomos = [], enlaces = [], textos = [];
    Object.keys(ABIERTA).forEach((k, c) => {
      const x = -0.45 + 2.5 * c;
      ABIERTA[k].forEach((t, i) => { atomos.push({ id: `${k[0]}${i}`, t, x, y: -0.35 + 0.78 * i, hasta: 0 }); if (i) enlaces.push({ a: `${k[0]}${i - 1}`, b: `${k[0]}${i}`, orden: 1, hasta: 0 }); });
      textos.push({ x, y: -1.15, t: k, hasta: 0 }, { x: x - 0.95, y: -0.35, t: '1', color: 'i', hasta: 0 }, { x: x - 0.95, y: 0.43, t: '2', color: 'i', hasta: 0 });
    });
    // Lector en frío (24 dic): el texto habla del grupo C=O y la glucosa lo trae escrito dentro de CHO.
    textos.push({ x: 0.8, y: -0.35 + 0.78 * 5 + 0.85, t: 'CHO es H–C=O', hasta: 0 });
    return { atomos, enlaces, textos };
  }
  const DGlc = MP.DAzucar(MP.AZUCAR.glucosa), promedio = n => f(masaPoli(n) / n, 1);
  const EJEMPLOS_AZU = [
    ej(1, 'La maltosa', 'La maltosa se forma cuando dos glucosas se unen con un enlace glucosídico. ¿Cuántas moléculas de agua salen?', [D.enlGluc], ['Entre dos azúcares hay una sola unión, y en cada unión sale un agua.'], 'Sale 1 molécula de agua.', filaDe(rep('Glc', 2))),
    ej(1, 'Cinco en fila', 'Una cadena abierta tiene cinco glucosas. ¿Cuántos enlaces glucosídicos hay entre ellas?', [D.enlGluc, D.abierta], [['Cada glucosa se une con la siguiente, y la última ya no tiene otra a su lado.', '5 − 1 = 4']], '4 enlaces glucosídicos', filaDe(rep('Glc', 5))),
    ej(1, 'La masa de una glucosa', 'La glucosa tiene la fórmula C₆H₁₂O₆. ¿Cuál es su masa molecular M?', ['Masas de los átomos: C, 12 u; H, 1 u; O, 16 u'], [['Multiplico el número de átomos de cada elemento por su masa y sumo.', 'M = 6 · 12 + 12 · 1 + 6 · 16 = 180 u']], 'M = 180 u'),
    // Ampliación (24 dic): dos ejemplos de clasificación (aldosa o cetosa; triosa a hexosa). Cortar una cadena sigue en los niveles 2 y 3.
    ej(1, 'Glucosa y fructosa', 'La glucosa y la fructosa tienen la misma fórmula, C₆H₁₂O₆. Escritas en fila, la glucosa tiene el grupo C=O en el carbono 1 y la fructosa, en el carbono 2. ¿Cuál es la aldosa y cuál la cetosa?', [D.carbonilo], ['El carbono 1 es un extremo de la cadena, y el carbono 2 es un carbono interior.'], 'La glucosa es una aldosa y la fructosa, una cetosa.'),
    ej(1, 'Un azúcar de cinco carbonos', 'La ribosa tiene la fórmula C₅H₁₀O₅, y en su forma en fila, sin anillo, el grupo C=O está en un extremo. ¿Cómo se clasifica?', [D.carbonilo, D.carbonos], ['Por su C=O en un extremo es una aldosa, y con cinco carbonos es una pentosa. El nombre junta las dos cosas.'], 'Es una aldopentosa.'),
    ej(2, 'Tres glucosas', 'La maltotriosa es una cadena abierta de tres glucosas. ¿Cuál es su masa molecular M?', [DGlc, D.agua], [['Hay dos enlaces, así que salen dos aguas. Se restan de la suma de las tres glucosas.', 'M = 3 · 180 − 2 · 18 = 504 u']], 'M = 504 u', filaDe(rep('Glc', 3), { masas: rep('180 u', 3) })),
    ej(2, 'La sacarosa al revés', 'La sacarosa, el azúcar de mesa, tiene masa 342 u. Al hidrolizarse da una glucosa y una fructosa. ¿Cuánto suman las masas de esos dos azúcares?', ['La sacarosa tiene un solo enlace glucosídico', D.agua], [['Para cortar el enlace entra un agua, y su masa queda repartida entre los dos azúcares.', '342 + 18 = 360 u']], '360 u', filaDe(['Glc', 'Fru'])),
    ej(2, 'Cuatro xilosas', 'En la madera hay cadenas de xilosa, un azúcar de cinco carbonos. ¿Cuál es la masa molecular M de una cadena abierta de cuatro xilosas?', [MP.DAzucar(MP.AZUCAR.xilosa), D.agua], [['Cuatro azúcares en fila tienen tres enlaces y sueltan tres aguas.', 'M = 4 · 150 − 3 · 18 = 546 u']], 'M = 546 u', filaDe(rep('Xil', 4), { masas: rep('150 u', 4) })),
    ej(2, 'Tres azúcares distintos', 'La rafinosa es una cadena de galactosa, glucosa y fructosa. Las tres tienen masa 180 u. ¿Cuál es la masa molecular M de la rafinosa?', [D.agua, D.abierta], [['Que los azúcares sean distintos no cambia la cuenta: son tres en fila, con dos enlaces y dos aguas menos.', 'M = 3 · 180 − 2 · 18 = 504 u']], 'M = 504 u', filaDe(['Gal', 'Glc', 'Fru'], { masas: rep('180 u', 3) })),
    ej(2, 'El agua que se pierde', 'Se unen once glucosas en una cadena abierta. ¿Cuánta masa de agua sale en total?', [D.agua, D.abierta], [['Once azúcares en fila tienen diez enlaces, y sale un agua por cada uno.', '10 · 18 = 180 u']], '180 u, lo mismo que pesa una glucosa.', filaDe(rep('Glc', 11))),
    ej3('Cuántas glucosas hay', 'Una cadena abierta hecha solo de glucosas tiene M = 1 152 u. ¿Cuántas glucosas la forman?', [DGlc, D.agua, D.abierta], [['La primera glucosa aporta 180 u y cada una de las demás, 180 − 18 = 162 u. Por eso, al quitar 18 u quedan partes iguales de 162 u.', '(1 152 − 18) ÷ 162 = 7']],
      '7 glucosas', [['6 glucosas', 'cuenta los enlaces en lugar de las glucosas'], ['8 glucosas', 'daría 1 314 u'], ['5 glucosas', 'daría 828 u'], ['9 glucosas', 'daría 1 476 u']], 'C'),
    ej3('La fórmula de la cadena', '¿Cuál es la fórmula molecular de una cadena abierta de tres glucosas, C₆H₁₂O₆?', ['Agua: H₂O', D.abierta], [['Tres glucosas suman C₁₈H₃₆O₁₈. Salen dos aguas: se van cuatro H y dos O.', '36 − 4 = 32   ·   18 − 2 = 16']],
      'C₁₈H₃₂O₁₆', [['C₁₈H₃₆O₁₈', 'suma las tres glucosas y no quita agua'], ['C₁₈H₃₄O₁₇', 'quita una sola agua'], ['C₁₈H₃₀O₁₅', 'quita tres aguas'], ['C₁₈H₄₀O₂₀', 'agrega las dos aguas']], 'A', filaDe(rep('Glc', 3))),
    ej3('Tres afirmaciones', 'Una cadena abierta tiene ocho glucosas. I. Tiene siete enlaces. II. Al hidrolizarla entera entran ocho aguas. III. Su masa es 1 314 u. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', [DGlc, D.agua, D.abierta], [['Ocho en fila tienen siete enlaces: I es verdadera. Entran siete aguas, una por enlace: II es falsa. La masa confirma III.', '8 · 180 − 7 · 18 = 1 314']],
      'VFV', [['VVV', 'cuenta un agua por glucosa'], ['VVF', 'cuenta un agua por glucosa y falla la masa'], ['FVV', 'cuenta un enlace por glucosa'], ['VFF', 'no resta bien las siete aguas']], 'E', filaDe(rep('Glc', 8))),
    ej3('Cortar por la mitad', 'Una cadena abierta de diez glucosas se corta con agua en dos cadenas de cinco. ¿Cuánto suman las masas de los dos trozos?', [DGlc, D.agua, D.abierta], [['La cadena entera pesa 10 · 180 − 9 · 18 = 1 638 u. Se corta un solo enlace, así que entra un agua.', '1 638 + 18 = 1 656 u']],
      '1 656 u', [['1 638 u', 'olvida el agua que entra al cortar'], ['1 620 u', 'resta el agua en lugar de sumarla'], ['1 800 u', 'es la masa de diez glucosas sueltas'], ['1 674 u', 'suma dos aguas y se cortó un enlace']], 'B', filaDe(rep('Glc', 10))),
    ej3('Una cadena que se cierra', 'Seis glucosas se unen en un anillo: la última también se une con la primera. ¿Cuál es su masa molecular M?', [DGlc, D.agua], [['Al cerrarse hay tantos enlaces como glucosas. Son seis enlaces y salen seis aguas.', 'M = 6 · 180 − 6 · 18 = 972 u']],
      '972 u', [['1 080 u', 'no resta ninguna agua'], ['990 u', 'resta cinco aguas, como en una cadena abierta'], ['954 u', 'resta siete aguas'], ['1 188 u', 'suma las seis aguas']], 'D',
      mol({ atomos: rep('Glc', 6).map((t, i) => ({ id: `a${i}`, t, color: 'i', x: 1.7 * Math.sin(i * Math.PI / 3), y: -1.7 * Math.cos(i * Math.PI / 3) })), enlaces: rep(0, 6).map((_, i) => ({ a: `a${i}`, b: `a${(i + 1) % 6}`, orden: 1, color: 'd' })), textos: [{ x: 0, y: 2.7, t: 'Glc: glucosa' }], escala: 36, alto: 220 })),
  ];
  const azucares = {
    id: 'unir-azucares',
    titulo: 'Azúcares que se unen en cadena',
    pregunta: '¿Cuánto pesa una cadena de azúcares, comparada con sus azúcares sueltos?',
    aprendizaje: 'En una cadena abierta hay una unión menos que azúcares, y por cada unión sale un agua, que se resta de la masa.',
    actividad: 'alargar una cadena de glucosas y contar sus enlaces, sus aguas y su masa.',
    temas: ['Carbohidratos'],
    pieza: 'quim-molecula',
    // Lee: contexto y vocabulario. No dice qué pasa con la masa al unir ni al cortar (cortar es lo que se predice).
    lee: {
      tarjetas: [
        { titulo: 'Azúcares de todos los días', texto: 'El azúcar de mesa, el almidón de la papa y del chuño, y la celulosa de las plantas están hechos de azúcares simples unidos entre sí. A todos ellos se les llama carbohidratos.' },
        { titulo: 'El azúcar simple', texto: 'Un monosacárido es un azúcar simple, como la glucosa o la fructosa. Las dos tienen la fórmula C₆H₁₂O₆, aunque sus átomos están ordenados de otra manera. Su masa se calcula sumando las de sus átomos (C: 12 u, H: 1 u, O: 16 u):',
          ecuacion: [`6 · 12 + 12 · 1 + 6 · 16 = ${GLU} u`] },
        { titulo: 'Qué mirar', texto: 'En el juego, cada bloque Glc es una glucosa y la línea verde que une dos bloques es un enlace glucosídico. Las cadenas largas de muchos bloques iguales, como el almidón, se llaman polímeros.' },
      ],
    },
    juega: {
      consigna: 'Las glucosas se unen una por una. Cambia cuántas son y cuenta los enlaces, las aguas y la masa.',
      mision: { texto: 'Consigue una cadena de la que hayan salido exactamente 4 aguas.', logrado: v => formadas(v.t, Math.round(v.n) - 1) === 4, bien: 'Listo: salieron 4 aguas, una por cada enlace que se formó.', pista: 'Sube el número de glucosas y espera. La lectura cuenta las aguas.' },
      leyenda: [{ s: { v: 'c-i', t: 'Glc' }, t: 'una glucosa; n es cuántas hay' }, { s: { v: 'c-d', t: 'línea verde' }, t: 'enlace glucosídico' }, { s: { v: 'c-h', t: 'H₂O' }, t: 'agua que sale' }, { s: { v: 'c-o', t: 'M' }, t: 'masa molecular de todos los bloques juntos' }],
      voz: 'Compara las aguas con el número de glucosas.',
      controles: [{ id: 'n', etiqueta: 'n glucosas', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0 }, TT],
      dibujo: val => azucarViva(val),
      // La masa del momento: las glucosas menos el agua que ya salió (al final, la de la cadena entera).
      lectura: val => { const n = Math.round(val.n), u = formadas(val.t, n - 1); return [`${f(val.t, 1)} s · `, nV, ` = ${n}: ${pl(u, 'enlace', 'enlaces')}, ${pl(u, 'agua', 'aguas')} · `, MV, ` = ${f(GLU * n - AGUA * u)} u`]; },
      minimo: 3,
      // Se agarra la última glucosa y se tira a la derecha para alargar la cadena. Responden los enlaces verdes, las
      // aguas bajo cada uno y la masa, que sube 162 u por glucosa (180 menos el agua que sale).
      arrastres: [{ id: 'ultima', etiqueta: 'última glucosa: tira para alargar la cadena', color: 'c-i',
        donde: val => sobre(azucarViva(val), `u${Math.round(val.n) - 1}`),
        mover: (pt, val) => ({ n: cercana([1, 2, 3, 4, 5, 6], v => sobre(azucarViva(v), `u${v.n - 1}`), pt, val, 'n') }) }],
    },
    predice: {
      pregunta: 'Una cadena abierta de seis xilosas se calienta en agua con una enzima y se parte en dos cadenas de tres. ¿Qué pasa con la masa total: la de los dos trozos juntos comparada con la de la cadena entera?',
      datos: ['Xil: xilosa, un azúcar que abunda en la madera', D.agua],
      voz: 'Piensa qué hace falta para cortar un enlace.',
      opciones: [
        { id: 'c', texto: `Sube ${AGUA} u: en el corte entra un agua`, correcta: true },
        { id: 'igual', texto: 'No cambia: son las mismas seis xilosas', error: 'BM9', siFuera: 'Es cierto que siguen siendo seis xilosas. Pero el enlace no se corta solo: lo corta una molécula de agua, que queda repartida entre los dos trozos.' },
        { id: 'baja', texto: `Baja ${AGUA} u: al cortar sale un agua`, error: 'BM9', siFuera: 'Es cierto que hay un agua de por medio. Salió cuando el enlace se formó; para cortarlo tiene que volver a entrar.' },
        { id: 'doble', texto: `Sube ${2 * AGUA} u: entra un agua por cada trozo`, error: 'BMH6', siFuera: 'Es cierto que entra agua. Pero entra una por cada enlace cortado, y para dejar dos trozos se cortó uno solo.' },
      ],
      dibujo: seisXil(false),
      revelar: seisXil(true),
      coincide: `Coincide: para cortar el enlace entra un agua, y los dos trozos juntos pesan ${AGUA} u más.`,
      noCoincide: `Cortar un enlace gasta un agua, que queda repartida entre los dos trozos: juntos pesan ${AGUA} u más que la cadena.`,
    },
    mira: {
      haz: ['Cuenta los carbonos', 'Trae dos glucosas', 'Únelas', 'Haz una más larga', 'Córtala con agua', 'Piensa en el almidón'],
      datos: mol(juntar(
        // Ampliación (24 dic): antes de unirlas, la glucosa y la fructosa en cadena abierta (corte 0), para clasificarlas.
        abiertas(),
        // Lector en frío (23 dic): en el paso 1 las dos glucosas van sin línea verde, porque el texto dice «sueltas».
        cadena(['Glc', 'Glc'], { aguas: false, unidas: false, desde: 1, hasta: 1, pref: 'a', paso: 2.4 }),
        cadena(['Glc', 'Glc'], { desde: 2, pref: 'b' }),
        cadena(['Glc', 'Glc', 'Glc', 'Glc'], { y: 2.6, desde: 3, pref: 'c', x0: -1.6 }),
      )).datos,
      voz: 'Sigamos el inventario: azúcares, enlaces y aguas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Un azúcar simple, escrito en fila, tiene un grupo C=O. Si está en un extremo, es una aldosa, como la glucosa; si está en un carbono interior, es una cetosa, como la fructosa.', ecuacion: ['las dos: C₆H₁₂O₆'] },
        { estado: { corte: 0 }, texto: 'También se nombran por sus carbonos: triosa con 3, tetrosa con 4, pentosa con 5 y hexosa con 6. La glucosa es una aldohexosa y la fructosa, una cetohexosa.', ecuacion: ['aldosa o cetosa + número de carbonos'] },
        { estado: { corte: 1 }, texto: 'Ahora, a unir azúcares. Hay dos glucosas sueltas, de 180 u cada una.', ecuacion: ['2 · 180 = 360 u'] },
        { estado: { corte: 2 }, texto: 'Al unirse se forma un enlace glucosídico y sale un agua. Lo que queda es la maltosa.', ecuacion: ['360 − 18 = 342 u'] },
        { estado: { corte: 3 }, texto: 'Con cuatro glucosas hay tres enlaces, así que salen tres aguas.', ecuacion: [MV, ` = 4 · 180 − 3 · 18 = ${masaPoli(4)} u`] },
        { estado: { corte: 3 }, texto: 'Al revés, para cortar un enlace entra un agua. Si esta cadena se parte en dos, los trozos juntos pesan 18 u más.', ecuacion: [`${masaPoli(4)} + 18 = ${masaPoli(4) + 18} u`] },
        { estado: { corte: 3 }, texto: 'El almidón y la celulosa son cadenas de muchas glucosas. Se distinguen por la manera en que se une cada una con la siguiente.' },
      ],
    },
    regla: {
      texto: 'En una cadena abierta de azúcares hay un enlace menos que azúcares, y al formarse cada enlace sale un agua. La masa de la cadena es la suma de sus azúcares menos la de esas aguas. Al hidrolizar pasa lo contrario: entra un agua por cada enlace que se corta.',
      ecuacion: [MV, ' = ', { llave: [nV, ' · masa'], nota: 'de un azúcar' }, ' − ', { llave: ['18 · (', nV, ' − 1)'], nota: 'las aguas', color: 'c-h' }],
      condicion: 'los azúcares son iguales y van en una sola cadena abierta. Si son distintos, sus masas se suman una por una. Si la cadena se cierra en un anillo, hay tantos enlaces y tantas aguas como azúcares.',
      voz: 'Cada unión, un agua menos.',
    },
    mundo: {
      hecho: 'El algodón de tu polo es una cadena de glucosas',
      parrafos: [
        'La celulosa es el componente principal de la pared de las células de las plantas, y de ella están hechos el papel y las fibras de algodón. Cada molécula de celulosa es una cadena de miles de glucosas unidas una tras otra, sin ramas.',
        [`Una glucosa suelta pesa ${GLU} u, y dentro de una cadena cada una pesa menos en promedio, porque el agua ya salió:`,
          { linea: [`2 glucosas: ${promedio(2)} u cada una`] }, { linea: [`10 glucosas: ${promedio(10)} u cada una`] }, { linea: [`1 000 glucosas: ${promedio(1000)} u cada una`] }],
      ],
      figura: filaDe(rep('Glc', 1000), { nota: 'un trozo de celulosa' }),
      pregunta: {
        texto: 'Si la cadena se alarga todavía más, ¿a qué valor se acerca la masa promedio de cada glucosa?',
        opciones: [
          { id: 'c', texto: `A ${GLU - AGUA} u: casi todas perdieron un agua`, correcta: true },
          { id: 'suelta', texto: `A ${GLU} u: sigue siendo glucosa`, error: 'BMH8', siFuera: 'Es cierto que viene de la glucosa. Pero cada unión soltó un agua, y en una cadena larga hay casi una unión por glucosa.' },
          { id: 'cero', texto: 'A cero: cada unión le quita más masa', error: 'BMH6', siFuera: 'Es cierto que cada unión quita masa. Pero le toca una unión a cada glucosa, así que ninguna pierde más de un agua.' },
        ],
        porque: `En una cadena muy larga hay casi tantas uniones como glucosas. A cada una le toca un agua menos: ${GLU} − ${AGUA} = ${GLU - AGUA} u.`,
      },
      fuente: 'Revista de la Sociedad Química del Perú 80(1), 2014, y 87(2), 2021: la celulosa, polímero lineal de glucosa.',
    },
    ejemplos: EJEMPLOS_AZU,
    resuelve: { generar: s => resolverDesde(de('unir-azucares'), s) },
    ahoraTu: { voz: 'Cuenta las uniones antes que las aguas.', generar: s => desdeGenerador(de('unir-azucares'), s) },
  };

  // ---------- Idea 2: una grasa es glicerol con tres ácidos grasos ----------
  // Cambia: el tipo de ácido graso · Permanece: el glicerol con sus tres uniones éster · Progresa: de saturado (recto)
  // a insaturado (con codo cis) · Se reserva: cortar la grasa con agua (segunda auditoría, 23 dic: el juego ya mostraba el glicerol con dos ácidos) · Debe verse: una unión, un agua.
  // `cad` es la cadena pegada al C del COOH: la fórmula del ácido menos COOH, con los C e H del motor.
  const ACIDOS = {};
  for (const k of ['palmitico', 'estearico', 'oleico', 'laurico', 'miristico', 'linoleico', 'linolenico']) {
    const a = MP.GRASO[k];
    ACIDOS[k] = { nombre: a.nombre, cad: `C${MP.sb(a.c - 1)}H${MP.sb(2 * a.c - 2 * a.d - 1)}`, M: a.M, sat: a.d === 0, dobles: a.d, f: a.f };
  }
  const LAB_ACIDOS = ['palmitico', 'estearico', 'oleico', 'laurico', 'miristico'];   // los de la mesa «Tres ácidos distintos»
  const GLIC = MP.GLICEROL, FILA = 2.2;
  // Glicerol con un ácido (o ninguno: null) en cada OH.
  function glicerido(ks, { aguas = true, desde, dobles = true } = {}) {
    const at = [], en = [], tx = [], ex = o => Object.assign(o, desde !== undefined ? { desde } : {});
    ['CH₂', 'CH', 'CH₂'].forEach((t, i) => {
      const y = i * FILA, a = ACIDOS[ks[i]];
      at.push({ id: `g${i}`, t, x: 0, y });
      if (i) en.push({ a: `g${i - 1}`, b: `g${i}`, orden: 1 });
      if (!a) { at.push({ id: `o${i}`, t: 'OH', x: 1.25, y }); en.push({ a: `g${i}`, b: `o${i}`, orden: 1 }); return; }
      if (desde !== undefined) at.push({ id: `h${i}`, t: 'OH', x: 1.25, y, hasta: desde - 1 }), en.push({ a: `g${i}`, b: `h${i}`, orden: 1, hasta: desde - 1 });
      at.push(ex({ id: `o${i}`, t: 'O', x: 1.15, y }), ex({ id: `c${i}`, t: 'C', x: 2.3, y }), ex({ id: `k${i}`, t: a.cad, x: 3.9, y }), ex({ id: `d${i}`, t: 'O', x: 2.3, y: y - 1.1 }));
      en.push(ex({ a: `g${i}`, b: `o${i}`, orden: 1 }), ex({ a: `o${i}`, b: `c${i}`, orden: 1, color: 'd' }), ex({ a: `c${i}`, b: `k${i}`, orden: 1 }), ex({ a: `c${i}`, b: `d${i}`, orden: 2 }));
      if (aguas) tx.push(ex({ x: 5.6, y, t: '+ H₂O', color: 'h' }));
    });
    const d = [...new Set(ks.filter(Boolean).map(k => ACIDOS[k].dobles))];
    if (dobles && d.length === 1 && d[0]) tx.push({ x: 2.6, y: 2 * FILA + 0.9, t: d[0] === 1 ? 'cada cadena con un doble cis' : `cada cadena con ${d[0]} dobles cis` });
    return { atomos: at, enlaces: en, textos: tx };
  }
  const grasa = (k, o) => glicerido([k, k, k], o);
  const GL = (ks, o = {}, alto = 240) => mol(Object.assign(glicerido(ks, Object.assign({ aguas: false }, o)), { escala: 32, alto }));
  // Antes de unirse: el glicerol con sus tres OH y, aparte, las moléculas de ácido.
  const sueltas = ks => {
    const at = [], en = [];
    ['CH₂', 'CH', 'CH₂'].forEach((t, i) => { at.push({ id: `g${i}`, t, x: 0, y: i * FILA }, { id: `o${i}`, t: 'OH', x: 1.25, y: i * FILA }); en.push({ a: `g${i}`, b: `o${i}`, orden: 1 }); if (i) en.push({ a: `g${i - 1}`, b: `g${i}`, orden: 1 }); });
    ks.forEach((k, i) => { at.push({ id: `c${i}`, t: 'HOOC', x: 3.5, y: i * FILA }, { id: `k${i}`, t: ACIDOS[k].cad, x: 5.5, y: i * FILA }); en.push({ a: `c${i}`, b: `k${i}`, orden: 1 }); });
    return mol({ atomos: at, enlaces: en, textos: [{ x: 0.5, y: 2 * FILA + 1, t: 'glicerol' }, { x: 4.6, y: ks.length * FILA - 1, t: ks.length > 1 ? 'ácidos grasos' : 'ácido graso' }], escala: 32, alto: 240 });
  };
  const masaGrasa = k => MP.masaGlicerido([ACIDOS[k].M, ACIDOS[k].M, ACIDOS[k].M]);
  // Animación de la grasa: los tres ácidos llegan por la derecha, uno por uno (la misma línea de tiempo que la cadena).
  // Mientras su unión avanza, el ácido (C, su C=O y su cadena) está corrido hasta 1 unidad a la derecha; al tocarse,
  // aparece la unión éster verde y su agua sale hacia la derecha. Un ancla invisible fija el ancho del encuadre.
  function grasaViva(k, t) {
    const g = grasa(k, { aguas: false }), s = avanceU(t, 3);
    for (let i = 0; i < 3; i++) {
      const q = qU(s, i), dx = 1.0 * (1 - suave(q / TOCA));
      for (const a of g.atomos) if (a.id === `c${i}` || a.id === `k${i}` || a.id === `d${i}`) a.x += dx;
      // Antes de tocarse, cada pieza está entera (segunda auditoría, 23 dic: se veía un O sin su H y un C con tres
      // enlaces): el glicerol con su OH y el ácido como HOOC–cadena. Al unirse, el OH del ácido y el H del glicerol
      // se van en el agua y queda O–C(=O).
      if (q < TOCA - 1e-9) {
        g.enlaces = g.enlaces.filter(e => !(e.a === `o${i}` && e.b === `c${i}`) && !(e.a === `c${i}` && e.b === `d${i}`));
        g.atomos = g.atomos.filter(a => a.id !== `d${i}`);
        for (const a of g.atomos) { if (a.id === `o${i}`) { a.t = 'OH'; a.x = 1.25; } if (a.id === `c${i}`) a.t = 'HOOC'; }
      } else g.textos.push({ x: 5.3 + 0.6 * suave((q - TOCA) / (1 - TOCA)), y: i * FILA, t: '+ H₂O', color: 'h' });
    }
    g.textos.push({ x: 5.9, y: 0, t: '', hasta: -1 }, { x: 2.6, y: 2 * FILA + 0.9, t: '', hasta: -1 }, { x: 2.3, y: -1.1, t: '', hasta: -1 });
    return mol(Object.assign(g, { escala: 32, alto: 240 }));
  }
  const DGlic = `Glicerol, C₃H₈O₃: ${GLIC} u`, DAc = k => MP.DGraso(MP.GRASO[k]);
  const DDobles = 'Dobles enlaces C=C por cadena: palmítico y esteárico, ninguno; oleico, uno; linoleico, dos';
  const SAL_EST = MP.salDe(MP.GRASO.estearico), SAL_PAL = MP.salDe(MP.GRASO.palmitico);
  const EJEMPLOS_GRA = [
    ej(1, 'El glicerol por dentro', 'El glicerol tiene la fórmula C₃H₈O₃. ¿Cuál es su masa molecular M?', ['Masas de los átomos: C, 12 u; H, 1 u; O, 16 u'], [['Multiplico el número de átomos de cada elemento por su masa y sumo.', 'M = 3 · 12 + 8 · 1 + 3 · 16 = 92 u']], 'M = 92 u', GL([null, null, null])),
    ej(1, 'Un OH para cada ácido', 'Una molécula de glicerol se une con tres de ácido oleico. ¿Cuántos ésteres se forman?', ['El glicerol tiene tres grupos OH; cada ácido graso, un COOH', D.enlEster], ['Cada ácido ocupa un OH del glicerol y forma con él un éster. Hay tres ácidos para tres OH.'], 'Se forman 3 ésteres.', sueltas(['oleico', 'oleico', 'oleico'])),
    // Ampliación (24 dic): la saponificación entra en este ejemplo, en uno de nivel 3 y en dos pasos de «Mira».
    ej(1, 'Hacer jabón', 'Una molécula de grasa reacciona por completo con hidróxido de sodio, NaOH. ¿Cuántos NaOH gasta y cuántas moléculas de glicerol se forman?', [D.sapon], ['La grasa tiene tres ésteres, y cada uno gasta un NaOH. El glicerol es uno solo y queda libre.'], 'Gasta 3 NaOH y se forma 1 glicerol.'),
    ej(1, 'Con dobles o sin dobles', 'La cadena del ácido linoleico tiene dos dobles enlaces entre carbonos. ¿Es un ácido graso saturado o insaturado?', ['Saturado: solo enlaces simples entre sus carbonos'], ['Un ácido saturado no tiene ningún doble enlace entre carbonos, y este tiene dos.'], 'Es insaturado.'),
    ej(1, 'Cuál es la líquida', 'Una grasa se formó con tres ácidos esteáricos y otra, con tres oleicos. A temperatura ambiente, una es sólida y la otra líquida. ¿Cuál es la líquida?', [DDobles], ['Los dobles cis doblan las cadenas del oleico, y dobladas se acomodan peor unas junto a otras. Las del esteárico son rectas y se juntan bien.'], 'La que se formó con ácido oleico.', GL(rep('oleico', 3))),
    ej(2, 'Tres palmíticos', 'Una grasa se forma con glicerol y tres moléculas de ácido palmítico. ¿Cuál es su masa molecular M?', [DGlic, DAc('palmitico'), D.agua], [['Sumo las cuatro piezas y resto las tres aguas que salen.', 'M = 92 + 3 · 256 − 3 · 18 = 806 u']], 'M = 806 u', GL(rep('palmitico', 3))),
    ej(2, 'Tres ácidos distintos', 'Una grasa lleva un ácido palmítico, uno esteárico y uno oleico. ¿Cuál es su masa molecular M?', [DGlic, 'Ácidos: palmítico, 256 u; esteárico, 284 u; oleico, 282 u', D.agua], [['Los ácidos son distintos: sumo el glicerol y los tres, uno por uno.', '92 + 256 + 284 + 282 = 914 u'], ['Las uniones siguen siendo tres, así que salen tres aguas.', 'M = 914 − 54 = 860 u']], 'M = 860 u', GL(['palmitico', 'estearico', 'oleico'], { dobles: false })),
    ej(2, 'Con un OH sin usar', 'El glicerol se une con dos moléculas de ácido láurico. ¿Cuál es la masa molecular M del producto?', [DGlic, DAc('laurico'), D.agua], [['Hay dos ésteres, así que solo salen dos aguas.', 'M = 92 + 2 · 200 − 2 · 18 = 456 u']], 'M = 456 u', sueltas(['laurico', 'laurico'])),
    ej(2, 'Volver a las piezas', 'Una grasa de masa 890 u se hidroliza por completo. ¿Cuánto suman las masas del glicerol y los tres ácidos que se obtienen?', ['Hidrolizar: cortar un éster con una molécula de agua', D.agua], [['Se cortan tres ésteres y entran tres aguas.', '890 + 3 · 18 = 944 u']], '944 u'),
    ej(2, 'El ácido que falta', 'Una grasa de masa M = 832 u tiene dos ácidos palmíticos y un tercer ácido. ¿Cuál es la masa de ese tercer ácido?', [DGlic, DAc('palmitico'), D.agua], [['Devuelvo las tres aguas y quito el glicerol y los dos palmíticos.', '832 + 54 − 92 − 512 = 282 u']], '282 u', mol({ atomos: [['g0', 'CH₂', 0], ['g1', 'CH', 1], ['g2', 'CH₂', 2]].map(([id, t, i]) => ({ id, t, x: 0, y: i * 1.6 })).concat([['a0', 'palmítico', 0], ['a1', 'palmítico', 1], ['a2', '¿?', 2]].map(([id, t, i]) => ({ id, t, x: 3, y: i * 1.6 }))),
      enlaces: [['g0', 'g1'], ['g1', 'g2']].map(([a, b]) => ({ a, b, orden: 1 })).concat([0, 1, 2].map(i => ({ a: `g${i}`, b: `a${i}`, orden: 1, color: 'd' }))), textos: [{ x: 1.4, y: 4.2, t: 'línea verde: unión éster', color: 'd' }], escala: 34, alto: 200 })),
    ej3('De la grasa al ácido', 'Una grasa con tres ácidos iguales tiene M = 722 u. ¿Cuál es la masa de cada molécula del ácido?', [DGlic, D.agua], [['Devuelvo las tres aguas, quito el glicerol y reparto entre tres.', '(722 + 54 − 92) ÷ 3 = 228 u']],
      '228 u', [['210 u', 'no devuelve el agua que soltó cada ácido'], ['192 u', 'resta las aguas otra vez'], ['216 u', 'devuelve una sola agua para los tres'], ['342 u', 'reparte entre dos ácidos']], 'C'),
    ej3('Jabón de una grasa', 'Se saponifican 445 g de triestearina, una grasa de 890 g/mol, con NaOH de sobra. ¿Qué masa de jabón se obtiene?', [D.sapon, `Jabón: estearato de sodio, ${SAL_EST.f}, ${SAL_EST.M} g/mol`], [['Son 445 ÷ 890 = 0,5 mol de grasa, y cada mol de grasa da 3 mol de jabón.', `3 · 0,5 · ${SAL_EST.M} = 459 g`]],
      '459 g', [['153 g', 'cuenta una sola sal por cada grasa'], ['445 g', 'supone que el jabón pesa lo mismo que la grasa'], ['505 g', 'suma el NaOH a la grasa y no quita el glicerol'], ['426 g', 'usa la masa del ácido y no la de su sal de sodio']], 'A'),
    ej3('Tres afirmaciones', 'Sobre una grasa con tres ácidos oleicos: I. Es un polímero. II. Tiene tres ésteres. III. Al hidrolizarla entera entran tres aguas. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', ['Polímero: cadena de muchas unidades pequeñas repetidas', D.enlEster], ['Son cuatro piezas y no muchas unidades en fila: I es falsa. Hay un éster por ácido: II es verdadera. Entra un agua por cada éster: III es verdadera.'],
      'FVV', [['VVV', 'toma la grasa por un polímero'], ['VVF', 'la toma por un polímero y olvida el agua de la hidrólisis'], ['FVF', 'olvida que cortar un éster necesita agua'], ['FFV', 'no cuenta un éster por cada ácido']], 'E', GL(rep('oleico', 3))),
    ej3('La fórmula de la grasa', 'La tripalmitina se forma con glicerol, C₃H₈O₃, y tres ácidos palmíticos, C₁₆H₃₂O₂. ¿Cuál es su fórmula molecular?', ['Agua: H₂O', 'El glicerol tiene tres grupos OH; cada ácido graso, un COOH'], [['Las piezas suman C₅₁H₁₀₄O₉: 3 + 3 · 16 carbonos, 8 + 3 · 32 hidrógenos y 3 + 3 · 2 oxígenos. Salen tres aguas: se van seis H y tres O.', '104 − 6 = 98   ·   9 − 3 = 6']],
      'C₅₁H₉₈O₆', [['C₅₁H₁₀₄O₉', 'suma las piezas y no quita agua'], ['C₅₁H₁₀₂O₈', 'quita una sola agua'], ['C₄₈H₉₆O₆', 'suma los tres ácidos y olvida el glicerol'], ['C₅₁H₉₂O₃', 'quita seis aguas']], 'B', GL(rep('palmitico', 3))),
    ej3('Qué ácidos lleva', 'Una grasa tiene M = 860 u de masa molecular. ¿Cuál de estos tríos de ácidos la forma?', [DGlic, 'Ácidos: palmítico, 256 u; esteárico, 284 u; oleico, 282 u', D.agua], [['Los tres ácidos juntos deben sumar la masa de la grasa, más las tres aguas, menos el glicerol. Ese valor lo da 256 + 284 + 282.', '860 + 54 − 92 = 822 u']],
      'Palmítico, esteárico y oleico', [['Tres palmíticos', 'da una grasa de 806 u'], ['Tres esteáricos', 'da 890 u'], ['Dos palmíticos y un oleico', 'da 832 u'], ['Dos esteáricos y un oleico', 'da 888 u']], 'D'),
  ];
  const lipidos = {
    id: 'grasas-trigliceridos',
    titulo: 'Una grasa: glicerol y tres ácidos',
    pregunta: '¿Cómo se arma una grasa y por qué unas son sólidas y otras líquidas?',
    aprendizaje: 'Cada ácido graso se une al glicerol con un éster y suelta un agua. Los dobles cis suelen volver líquida la grasa.',
    actividad: 'armar grasas con distintos ácidos y comparar sus ésteres, su estado y su masa.',
    temas: ['Lípidos'],
    pieza: 'quim-molecula',
    // Lee: las piezas de una grasa, sin decir que cada unión suelta un agua (eso se predice con dos ácidos).
    lee: {
      tarjetas: [
        { titulo: 'Grasas y aceites', texto: 'La manteca es sólida y el aceite de cocina es líquido, pero los dos son lípidos. Así se llama a las sustancias de los seres vivos que no se mezclan con el agua.' },
        { titulo: 'Las piezas', texto: 'Una grasa se arma con dos tipos de piezas. Una es el glicerol, C₃H₈O₃, que tiene tres grupos OH. La otra son los ácidos grasos, cadenas largas de carbono con un grupo COOH en la punta.' },
        { titulo: 'Con dobles o sin dobles', texto: 'Un ácido graso saturado solo tiene enlaces simples entre sus carbonos y su cadena es recta. Si tiene algún doble enlace, es insaturado. Cuando el doble es cis, o sea, cuando la cadena llega y sale por el mismo lado del doble, la cadena se dobla en ese punto y se acomoda peor junto a las otras.' },
      ],
    },
    juega: {
      consigna: 'Tres ácidos grasos llegan a los tres OH del glicerol. Cambia el ácido y sigue los ésteres, el estado y la masa.',
      mision: { texto: 'Arma completa una grasa cuyas cadenas tengan un doble cis.', logrado: v => !ACIDOS[v.k].sat && formadas(v.t, 3) === 3, bien: 'Listo: con un doble cis en cada cadena, la grasa sale líquida.', pista: 'Busca el ácido que muestra «doble cis» en el dibujo y espera las tres uniones.' },
      leyenda: [{ s: 'CH₂, CH', t: 'los tres carbonos del glicerol' }, { s: { v: 'c-d', t: 'línea verde' }, t: 'unión éster' }, { s: 'C₁₅H₃₁', t: 'cadena de carbonos del ácido, escrita en corto' }, { s: { v: 'c-h', t: 'H₂O' }, t: 'agua que sale' }, { s: { v: 'c-o', t: 'M' }, t: 'masa molecular de todas las piezas juntas' }],
      voz: 'Cuenta las uniones del glicerol.',
      controles: [{ id: 'k', etiqueta: 'Ácido graso', opciones: ['palmitico', 'estearico', 'oleico'].map(k => ({ valor: k, texto: ACIDOS[k].nombre })) }, TT],
      dibujo: val => grasaViva(val.k, val.t),
      // Sin arrastre: se cambia de ácido graso (otra molécula); el codo cis no está dibujado como geometría que se
      // pueda doblar, solo nombrado. La mesa «Tres ácidos distintos» del laboratorio los combina. La masa del momento
      // es la de las piezas menos el agua que ya salió.
      lectura: val => { const u = formadas(val.t, 3), a = ACIDOS[val.k]; return [`${f(val.t, 1)} s: ${u} de 3 ésteres · ${a.sat ? 'saturada (sólida)' : 'insaturada (líquida)'} · `, MV, ` = ${f(GLIC + 3 * a.M - AGUA * u)} u`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una enzima corta con agua una grasa de tres ácidos palmíticos, hasta dejar sueltos el glicerol y los tres ácidos. ¿Cuántas moléculas de agua entran por cada molécula de grasa?',
      datos: ['Línea verde: unión éster entre el glicerol y un ácido graso', 'C₁₅H₃₁: la cadena de carbonos del ácido palmítico'],
      voz: 'Cuenta las uniones que hay que cortar.',
      opciones: [
        { id: 'c', texto: 'Tres: una por cada éster', correcta: true },
        { id: 'una', texto: 'Una: se rompe una sola molécula', error: 'BMH6', siFuera: 'Es cierto que es una sola molécula de grasa. Pero tiene tres uniones éster, y cada una se corta con su propia agua.' },
        { id: 'cuatro', texto: 'Cuatro: una por cada pieza que queda', error: 'BMH6', siFuera: 'Es cierto que quedan cuatro piezas. Pero el agua entra en los cortes, y para soltar tres ácidos bastan tres.' },
        { id: 'cero', texto: 'Ninguna: al separarse, el agua sale', error: 'BM9', siFuera: 'Es cierto que hay agua de por medio. Salió cuando se formaron los ésteres; para cortarlos tiene que volver a entrar.' },
      ],
      dibujo: GL(['palmitico', 'palmitico', 'palmitico']),
      revelar: (() => { const s = sueltas(['palmitico', 'palmitico', 'palmitico']); s.datos.textos.push({ x: 2.6, y: 2 * FILA + 2.0, t: 'entraron 3 H₂O', color: 'h' }); s.datos.alto = 260; return s; })(),
      coincide: 'Coincide: se cortan tres ésteres y entran tres aguas.',
      noCoincide: 'La grasa tiene tres ésteres. Cada uno se corta con un agua: entran tres.',
    },
    mira: {
      haz: ['Une los tres ácidos', 'Cuenta las aguas', 'Súmalo todo', 'Córtala con agua', 'Hazla con soda', 'Ponle nombre'],
      datos: (() => {
        const g = grasa('palmitico', { desde: 2 });
        g.textos.forEach(t => { t.desde = 3; });
        g.textos.push({ x: 2.6, y: 2 * FILA + 0.95, t: `92 + 3 · 256 − 3 · 18 = ${masaGrasa('palmitico')} u`, color: 'o', desde: 4 });
        // Saponificación (pasos 6 y 7, corte 5): la grasa ya no está. Quedan el glicerol, otra vez con sus tres OH, y las
        // tres sales de sodio del ácido palmítico (Na⁺ ⁻OOC–C₁₅H₃₁). Lo de la grasa armada (ésteres, aguas, masa) llega hasta el 4.
        for (const q of [...g.atomos, ...g.enlaces]) if (q.desde === 2) q.hasta = 4;
        g.textos.forEach(t => { t.hasta = 4; });
        [0, 1, 2].forEach(i => {
          const y = i * FILA;
          g.atomos.push({ id: `p${i}`, t: 'OH', x: 1.25, y, desde: 5 }, { id: `s${i}`, t: 'Na⁺ ⁻OOC', x: 3.9, y, desde: 5 }, { id: `r${i}`, t: ACIDOS.palmitico.cad, x: 6.15, y, desde: 5 });
          g.enlaces.push({ a: `g${i}`, b: `p${i}`, orden: 1, desde: 5 }, { a: `s${i}`, b: `r${i}`, orden: 1, desde: 5 });
        });
        g.textos.push({ x: 0.5, y: 2 * FILA + 1, t: 'glicerol', desde: 5 }, { x: 4.9, y: 2 * FILA + 1, t: '3 sales de sodio: jabón', desde: 5 });
        return mol(Object.assign(g, { escala: 32, alto: 250 })).datos;
      })(),
      voz: 'Armemos la grasa unión por unión.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El glicerol es una cadena de tres carbonos con un OH en cada uno.', ecuacion: ['C₃H₈O₃: 92 u'] },
        { estado: { corte: 2 }, texto: 'Cada OH se une con el COOH de un ácido graso. Esa unión, en verde, es un éster.', ecuacion: ['3 ácidos palmíticos: 3 · 256 = 768 u'] },
        { estado: { corte: 3 }, texto: 'Cada unión suelta un agua. Con tres ácidos salen tres.', ecuacion: ['3 · 18 = 54 u'] },
        { estado: { corte: 4 }, texto: 'La masa de la grasa es la suma de las cuatro piezas menos la de las aguas.', ecuacion: [MV, ` = 92 + 768 − 54 = ${masaGrasa('palmitico')} u`] },
        { estado: { corte: 4 }, texto: 'Al revés, para separar la grasa en sus piezas entra un agua por cada éster que se corta.', ecuacion: [`${masaGrasa('palmitico')} + 54 = 860 u`] },
        // Ampliación (24 dic): la saponificación. Las masas, por mol: grasa + 3 NaOH = glicerol + 3 sales (lo recalcula la prueba).
        { estado: { corte: 5 }, texto: 'Si los ésteres se cortan con hidróxido de sodio, NaOH (40 u), la reacción se llama saponificación. Cada éster gasta un NaOH: son tres por cada molécula de grasa.', ecuacion: ['grasa + 3 NaOH → glicerol + 3 sales'] },
        { estado: { corte: 5 }, texto: 'En cada sal, un Na (23 u) ocupa el lugar del H del COOH del ácido. Las tres sales son el jabón, y con el glicerol pesan lo mismo que la grasa y el NaOH.', ecuacion: [`sal: 256 − 1 + 23 = ${SAL_PAL.M} u`, '   ·   ', `${masaGrasa('palmitico')} + 3 · ${MP.NAOH} = ${GLIC} + 3 · ${SAL_PAL.M}`] },
      ],
    },
    regla: {
      texto: 'Un OH del glicerol y el COOH de un ácido graso forman un éster y sueltan un agua. Una grasa o un aceite lleva tres ácidos: tiene tres ésteres y soltó tres aguas. Para hidrolizarla entran otras tres. Las cadenas sin dobles se juntan bien y la grasa suele ser sólida; con dobles cis suele ser líquida.',
      ecuacion: [MV, ' = ', { llave: [String(GLIC)], nota: 'glicerol' }, ' + ', { llave: [{ sub: [MV, '1'] }, ' + ', { sub: [MV, '2'] }, ' + ', { sub: [MV, '3'] }], nota: 'los tres ácidos', color: 'c-o' }, ' − ', { llave: ['3 · 18'], nota: 'tres aguas', color: 'c-h' }],
      condicion: 'el glicerol se unió con tres ácidos grasos. Si solo llegan dos, salen dos aguas y queda un OH libre. Una grasa no es un polímero, porque no repite una unidad. Las ceras y el colesterol son lípidos, pero no se arman con glicerol.',
      voz: 'Un ácido, un éster, un agua.',
    },
    mundo: {
      hecho: 'El aceite de sacha inchi casi no tiene cadenas rectas',
      parrafos: [
        'El sacha inchi es una planta de la selva peruana. Casi la mitad de los ácidos grasos de su semilla es ácido linolénico, que tiene tres dobles cis en cada cadena, y más de un tercio es linoleico, que tiene dos.',
        'Las cadenas rectas se apilan como lápices en una caja y por eso forman un sólido. Las del sacha inchi se doblan en cada doble cis, quedan separadas y se mueven con facilidad: su grasa es un aceite.',
      ],
      figura: GL(rep('linolenico', 3)),
      pregunta: {
        texto: 'Una fábrica agrega hidrógeno a ese aceite hasta que sus cadenas ya no tienen ningún doble enlace. ¿Qué esperas del producto?',
        opciones: [
          { id: 'c', texto: 'Que sea sólido: las cadenas quedan rectas y se juntan', correcta: true },
          { id: 'liquido', texto: 'Que sea más líquido: tiene más hidrógeno', error: 'BMH3', siFuera: 'Es cierto que gana hidrógeno. Pero lo que decide es la forma: sin dobles, las cadenas ya no se doblan.' },
          { id: 'igual', texto: 'Que siga igual: tiene los mismos carbonos', error: 'QM-DOBLE-CIS', siFuera: 'Es cierto que los carbonos no cambian. Cambian los dobles, y con ellos la forma en que se juntan las cadenas.' },
        ],
        porque: 'Sin dobles cis, las cadenas son saturadas y rectas. Se acomodan una junto a otra, y la grasa suele ser sólida a temperatura ambiente.',
      },
      fuente: 'Ruiz y otros, Revista de la Sociedad Química del Perú 79(1), 2013, tabla 2: ácidos grasos de la semilla de sacha inchi.',
    },
    ejemplos: EJEMPLOS_GRA,
    resuelve: { generar: s => resolverDesde(de('grasas-trigliceridos'), s) },
    ahoraTu: { voz: 'Cuenta los ésteres: cada uno suelta un agua.', generar: s => desdeGenerador(de('grasas-trigliceridos'), s) },
  };

  // ---------- Idea 3: péptidos, plegado y desnaturalización ----------
  // Cambia: cuántos aminoácidos y si la cadena está plegada · Permanece: los enlaces peptídicos · Progresa: plegada,
  // desplegada, cortada · Se reserva: la hidrólisis, que es lo único que corta · Debe verse: que desplegar no quita
  // ningún enlace verde.
  const AA = { Gly: MP.AMINO.Gly.M, Ala: MP.AMINO.Ala.M, Ser: MP.AMINO.Ser.M, Val: MP.AMINO.Val.M, Cys: MP.masa('C₃H₇NO₂') + 32, Thr: MP.AMINO.Thr.M };   // la cisteína lleva además un S, 32 u
  const SEC = ['Gly', 'Ala', 'Ser', 'Val', 'Cys', 'Thr'];
  function plegada(desde, hasta) {
    const pos = [[0, 0], [1.6, 0], [3.2, 0], [3.2, 1.7], [1.6, 1.7], [0, 1.7]];
    const ex = o => Object.assign(o, desde !== undefined ? { desde } : {}, hasta !== undefined ? { hasta } : {});
    const atomos = SEC.map((t, i) => ex({ id: `p${i}`, t, x: pos[i][0], y: pos[i][1], color: 'i' }));
    const enlaces = SEC.slice(1).map((_, i) => ex({ a: `p${i}`, b: `p${i + 1}`, orden: 1, color: 'd' }));
    enlaces.push(ex({ a: 'p0', b: 'p5', discontinuo: true }), ex({ a: 'p1', b: 'p4', discontinuo: true }));
    return { atomos, enlaces, textos: [] };
  }
  const peptidoVivo = val => mol(Object.assign(cadenaViva(SEC.slice(0, Math.round(val.n)), val.t, { paso: 1.5 }), { escala: 32 }));
  const mAA = sec => sec.map(k => `${AA[k]} u`), DAA = sec => sec.map(k => `${k}: ${AA[k]} u`).join('; ');
  const EJEMPLOS_PEP = [
    ej(1, 'Dos aminoácidos', 'Una glicina (Gly) se une con una alanina (Ala). ¿Cuántas moléculas de agua salen?', [D.enlPep], ['Entre dos aminoácidos hay un solo enlace peptídico, y al formarse sale un agua.'], 'Sale 1 molécula de agua.', filaDe(['Gly', 'Ala'])),
    ej(1, 'Ocho en fila', 'Un péptido es una cadena abierta de ocho aminoácidos. ¿Cuántos enlaces peptídicos tiene?', [D.enlPep, D.abierta], [['Cada aminoácido se une con el siguiente, y el último ya no tiene a quién unirse.', '8 − 1 = 7']], '7 enlaces peptídicos', filaDe(rep('Aa', 8))),
    ej(1, 'Los mismos enlaces', 'Una proteína tiene 149 enlaces peptídicos. Se mezcla con alcohol, pierde su forma y sigue teniendo 149. ¿Se desnaturalizó o se hidrolizó?', [D.procesos], ['Perdió la forma y conservó todos sus enlaces peptídicos. Si se hubiera hidrolizado, tendría menos.'], 'Se desnaturalizó.'),
    ej(1, 'Separar un tripéptido', 'Un péptido de tres aminoácidos se hidroliza por completo. ¿Cuántas aguas entran?', [D.procesos, D.abierta], [['Tres aminoácidos en fila tienen dos enlaces, y para cortar cada uno entra un agua.', '3 − 1 = 2']], 'Entran 2 aguas.', filaDe(['Gly', 'Ser', 'Ala'])),
    ej(1, 'De los enlaces a los bloques', 'Una sola cadena abierta tiene 19 enlaces peptídicos. ¿Cuántos aminoácidos la forman?', [D.enlPep, D.abierta], [['En una fila abierta hay un aminoácido más que enlaces.', '19 + 1 = 20']], '20 aminoácidos'),
    ej(2, 'La masa de un dipéptido', '¿Cuál es la masa molecular M del dipéptido Gly–Ala?', [DAA(['Gly', 'Ala']), D.agua], [['Hay un enlace, así que sale un agua.', 'M = 75 + 89 − 18 = 146 u']], 'M = 146 u', filaDe(['Gly', 'Ala'], { masas: mAA(['Gly', 'Ala']) })),
    ej(2, 'La masa de un tripéptido', '¿Cuál es la masa molecular M del tripéptido Gly–Ala–Ser?', [DAA(['Gly', 'Ala', 'Ser']), D.agua], [['Tres aminoácidos en fila tienen dos enlaces y sueltan dos aguas.', 'M = 75 + 89 + 105 − 2 · 18 = 233 u']], 'M = 233 u', filaDe(['Gly', 'Ala', 'Ser'], { masas: mAA(['Gly', 'Ala', 'Ser']) })),
    Object.assign(ej(2, 'Las dos cadenas de la insulina', 'La insulina tiene 51 aminoácidos en dos cadenas abiertas. ¿Cuántos enlaces peptídicos tiene?', [D.enlPep, 'Las dos cadenas se unen entre sí por átomos de azufre, no con enlaces peptídicos'], [['En cada cadena hay un enlace menos que aminoácidos. Son dos cadenas, así que se resta dos veces.', '51 − 2 = 49']], '49 enlaces peptídicos'), { fuente: 'OpenStax, Organic Chemistry, sección 26.4.' }),
    ej(2, 'Volver a los aminoácidos', 'El dipéptido Val–Ala tiene masa 188 u y se hidroliza. ¿Cuánto suman las masas de los dos aminoácidos que quedan sueltos?', [D.procesos, D.agua], [['Se corta un enlace y entra un agua.', '188 + 18 = 206 u']], '206 u', filaDe(['Val', 'Ala'])),
    ej(2, 'Cuántos trozos quedan', 'Una cadena abierta de 30 aminoácidos se trata con una enzima y agua. Al final hay 26 enlaces peptídicos. ¿Cuántas aguas entraron y en cuántos trozos quedó?', [D.procesos, D.abierta], [['Al inicio había 29 enlaces. Cada corte usa un agua y deja un trozo más.', '29 − 26 = 3']], 'Entraron 3 aguas y quedaron 4 trozos.', filaDe(rep('Aa', 30))),
    ej3('El aminoácido escondido', 'El tripéptido Gly–X–Ala tiene una masa molecular de 245 u. ¿Qué aminoácido es X?', ['Gly: 75 u; Ala: 89 u', D.agua], [['Devuelvo las dos aguas y quito los dos aminoácidos conocidos.', '245 + 36 − 75 − 89 = 117 u']],
      'Valina, 117 u', [['Serina, 105 u', 'daría un tripéptido de 233 u'], ['Treonina, 119 u', 'daría 247 u'], ['Prolina, 115 u', 'daría 243 u'], ['Leucina, 131 u', 'daría 259 u']], 'C'),
    ej3('Qué pasó con la proteína', 'Una sola cadena abierta de 200 aminoácidos se calienta y pierde su forma. Al final tiene 199 enlaces peptídicos. ¿Qué le pasó?', [D.procesos, D.abierta], [['Una cadena de 200 tiene 199 enlaces desde el inicio. No falta ninguno.', '200 − 1 = 199']],
      'Se desnaturalizó y no entró agua', [['Se hidrolizó y entró 1 agua', 'cree que al inicio había 200 enlaces'], ['Se hidrolizó y entraron 199 aguas', 'cree que se cortaron los enlaces que en realidad quedan'], ['Se desnaturalizó y entraron 199 aguas', 'nombra bien el proceso, pero el agua solo entra al cortar'], ['Se desnaturalizó y salió 1 agua', 'supone que se formó un enlace nuevo']], 'A'),
    ej3('Tres afirmaciones', 'Una proteína tiene 60 aminoácidos en dos cadenas abiertas. I. Tiene 59 enlaces peptídicos. II. Al hidrolizarla entera entran 58 aguas. III. Al desnaturalizarla quedan 60 aminoácidos sueltos. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', [D.enlPep, D.procesos], [['Se resta uno por cada cadena: I es falsa. Entra un agua por cada enlace: II es verdadera. Desnaturalizar no corta enlaces: III es falsa.', '60 − 2 = 58']],
      'FVF', [['VVF', 'cuenta los enlaces como si fuera una sola cadena'], ['VFF', 'cuenta una sola cadena también al hidrolizar'], ['FVV', 'confunde perder la forma con cortarse'], ['FFV', 'falla el agua y confunde los dos procesos']], 'E'),
    ej3('Diez glicinas', 'Un péptido es una cadena abierta de diez glicinas. ¿Cuál es su masa molecular M?', ['Gly: 75 u', D.agua, D.abierta], [['Diez aminoácidos en fila tienen nueve enlaces y sueltan nueve aguas.', 'M = 10 · 75 − 9 · 18 = 588 u']],
      '588 u', [['750 u', 'no resta el agua'], ['570 u', 'resta diez aguas'], ['732 u', 'resta una sola agua'], ['912 u', 'suma las nueve aguas']], 'B', filaDe(rep('Gly', 10))),
    ej3('Cuatro cadenas', 'Una proteína tiene cuatro cadenas abiertas: dos de 141 aminoácidos y dos de 146. ¿Cuántos enlaces peptídicos tiene en total?', [D.enlPep, 'Las cadenas no se unen entre sí con enlaces peptídicos'], [['Son 2 · 141 + 2 · 146 = 574 aminoácidos. Se resta uno por cada cadena.', '574 − 4 = 570']],
      '570 enlaces', [['573 enlaces', 'resta uno, como si fuera una sola cadena'], ['574 enlaces', 'cuenta un enlace por aminoácido'], ['572 enlaces', 'resta uno por cada tipo de cadena'], ['578 enlaces', 'suma las cadenas en lugar de restarlas']], 'D'),
  ];
  const proteinas = {
    id: 'peptidos-plegado',
    titulo: 'Proteínas: la cadena y su forma',
    pregunta: '¿Qué cambia en una proteína cuando pierde su forma y qué cambia cuando se corta?',
    aprendizaje: 'Una cadena abierta tiene un enlace peptídico menos que aminoácidos; perder la forma no quita ningún enlace y cortar uno consume un agua.',
    actividad: 'alargar una cadena de aminoácidos y comparar cuántos bloques, enlaces y aguas hay.',
    temas: ['Aminoácidos y proteínas'],
    pieza: 'quim-molecula',
    // Lee: contexto, bloques y plegado. No dice qué hace el calor con la cadena (eso se predice con el huevo). Cierre del
    // 23 dic (lector en frío): tampoco dice qué sostiene la forma ni cuál unión es fuerte y cuál débil; antes lo decían la
    // tarjeta 3, los dos datos y la voz de la Predice, y la dejaban servida. Eso lo cuenta «Mira».
    lee: {
      tarjetas: [
        { titulo: 'Proteínas en tu plato', texto: 'La quinua, el huevo, el queso y el cuy tienen muchas proteínas. Una proteína es una molécula muy larga, con decenas o cientos de piezas unidas en fila.' },
        { titulo: 'Bloques y enlaces', texto: 'Las piezas de una proteína se llaman aminoácidos, y una cadena corta de ellos es un péptido. Entre dos aminoácidos vecinos hay un enlace peptídico: en el juego es la línea verde entre dos bloques.' },
        { titulo: 'La cadena se pliega', texto: 'Una proteína larga no queda estirada, sino plegada en una forma propia, y de esa forma depende lo que hace. En los dibujos, una línea punteada une dos partes de la cadena que quedaron cerca al plegarse.' },
      ],
    },
    juega: {
      consigna: 'Los aminoácidos se unen uno por uno. Cambia cuántos son y compara los bloques, los enlaces y las aguas.',
      mision: { texto: 'Arma completa una cadena con 5 enlaces peptídicos.', logrado: v => formadas(v.t, Math.round(v.n) - 1) === 5, bien: 'Listo: para 5 enlaces hicieron falta 6 aminoácidos.', pista: 'Sube el número de aminoácidos y espera a que se unan todos.' },
      leyenda: [{ s: { v: 'c-i', t: 'Gly, Ala, Ser, Val, Cys, Thr' }, t: 'seis aminoácidos distintos; n es cuántos hay' }, { s: { v: 'c-d', t: 'línea verde' }, t: 'enlace peptídico' }, { s: { v: 'c-h', t: 'H₂O' }, t: 'agua que sale' }],
      voz: 'Compara el número de bloques con el de enlaces.',
      controles: [{ id: 'n', etiqueta: 'n aminoácidos', color: 'c-i', min: 2, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 }, TT],
      dibujo: val => peptidoVivo(val),
      lectura: val => { const n = Math.round(val.n), u = formadas(val.t, n - 1); return [`${f(val.t, 1)} s · `, nV, ` = ${n}: ${pl(u, 'enlace peptídico', 'enlaces peptídicos')}, ${pl(u, 'agua', 'aguas')}`]; },
      minimo: 3,
      // Se agarra el último aminoácido y se tira para alargar la cadena; responden los enlaces verdes y las aguas.
      arrastres: [{ id: 'ultimo', etiqueta: 'último aminoácido: tira para alargar', color: 'c-i',
        donde: val => sobre(peptidoVivo(val), `u${Math.round(val.n) - 1}`),
        mover: (pt, val) => ({ n: cercana([2, 3, 4, 5, 6], v => sobre(peptidoVivo(v), `u${v.n - 1}`), pt, val, 'n') }) }],
    },
    predice: {
      pregunta: 'Al cocinar un huevo, la clara pasa de transparente a blanca y sus proteínas pierden la forma que tenían. ¿Qué pasa con sus enlaces peptídicos?',
      datos: ['Línea verde: enlace peptídico entre dos aminoácidos', 'Línea punteada: dos partes de la cadena que quedan cerca en la proteína plegada'],
      voz: 'Piensa qué le hace el calor a la proteína.',
      opciones: [
        { id: 'c', texto: 'Siguen enteros: solo cambia el plegado', correcta: true },
        { id: 'rompe', texto: 'Se rompen: quedan aminoácidos sueltos', error: 'BMH1', siFuera: 'Es cierto que el calor cambia la proteína. Pero solo vence las atracciones débiles; para cortar enlaces peptídicos hace falta agua, con ácido o con una enzima.' },
        { id: 'agua', texto: 'Se rompen y sale agua', error: 'BM9', siFuera: 'Es cierto que el agua tiene que ver con estos enlaces. Sale cuando se forman; para romperlos, entra. Y al cocinar no se rompen.' },
      ],
      dibujo: mol(Object.assign(plegada(), { escala: 40, alto: 200 })),
      revelar: mol(Object.assign(cadena(SEC, { paso: 1.5, aguas: false }), { textos: [{ x: 3.75, y: 1.05, t: '5 enlaces, los mismos', color: 'd' }] })),
      coincide: 'Coincide: la cadena se despliega con sus cinco enlaces.',
      noCoincide: 'Se pierden las atracciones punteadas. Los cinco enlaces verdes siguen.',
    },
    mira: {
      haz: ['Échala a la sartén', 'Córtala con agua'],
      datos: (() => {
        const a = plegada(1, 1);
        const b = cadena(SEC, { paso: 1.5, aguas: false, desde: 2, hasta: 2, pref: 'q', x0: -2.15, y: 0.85 });
        const c = cadena(SEC.map(t => t), { paso: 1.5, aguas: false, desde: 3, pref: 'r', x0: -2.15, y: 0.85 });
        c.enlaces = [];
        c.textos = [{ x: 1.6, y: 2.2, t: '+ 5 H₂O entran', color: 'h', desde: 3 }];
        return mol(Object.assign(juntar(a, b, c), { escala: 34, alto: 200 })).datos;
      })(),
      voz: 'Comparemos plegar, desplegar y cortar.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La proteína está plegada. Lo que sostiene su forma son atracciones débiles entre partes de la cadena, las punteadas. Los enlaces peptídicos, en verde, son uniones mucho más fuertes.', ecuacion: ['5 enlaces peptídicos'] },
        { estado: { corte: 2 }, texto: 'Cuando la proteína pierde su forma, se dice que se desnaturaliza: se van las atracciones punteadas y la cadena se abre. Los enlaces verdes siguen todos.', ecuacion: ['5 enlaces peptídicos'] },
        { estado: { corte: 3 }, texto: 'Al hidrolizarse entra un agua por cada enlace y lo corta. Quedan los aminoácidos sueltos.', ecuacion: ['5 enlaces + 5 H₂O → 6 aminoácidos'] },
      ],
    },
    regla: {
      texto: 'En una cadena abierta hay un enlace peptídico menos que aminoácidos, y cada enlace soltó un agua al formarse. Con varias cadenas, se resta uno por cada una. Desnaturalizar cambia la forma y no corta enlaces. Hidrolizar los corta, y entra un agua por cada enlace cortado.',
      ecuacion: ['enlaces = ', nV, ' − cadenas', '   ·   ', MV, ' = ', { llave: ['suma'], nota: 'los aminoácidos' }, ' − ', { llave: ['18 · enlaces'], nota: 'aguas que salen', color: 'c-h' }],
      condicion: 'las cadenas son abiertas y se cuentan los aminoácidos de todas juntas. Las uniones entre dos cadenas, que pueden ser de átomos de azufre, no son enlaces peptídicos y no entran en la cuenta.',
      voz: 'La forma y la cadena son dos preguntas distintas.',
    },
    mundo: {
      hecho: 'La gelatina es una proteína cortada con agua',
      parrafos: [
        'La gelatina se obtiene del colágeno, una proteína de los huesos y la piel de los animales. Por eso se cuaja al enfriarse un caldo de patas que hirvió varias horas.',
        'A diferencia del huevo cocido, aquí sí se cortan enlaces peptídicos. La hidrólisis es parcial: el agua corta solo algunos, así que quedan trozos largos de cadena y no aminoácidos sueltos.',
      ],
      figura: mol(Object.assign(juntar(
        cadena(['Aa', 'Aa', 'Aa'], { aguas: false, pref: 'a' }), cadena(['Aa', 'Aa', 'Aa'], { aguas: false, pref: 'b', x0: 5.7 })),
      { textos: [{ x: 4.45, y: -1, t: 'enlace cortado' }, { x: 4.45, y: 1.1, t: '+ H₂O entra', color: 'h' }, { x: 4.45, y: 2.1, t: 'Aa: un aminoácido' }], escala: 28, alto: 170 })),
      pregunta: {
        texto: 'Imagina una cadena abierta de 1 000 aminoácidos que el agua corta hasta dejar 10 trozos. ¿Cuántas moléculas de agua entraron?',
        opciones: [
          { id: 'c', texto: '9: una por cada enlace cortado', correcta: true },
          { id: 'trozos', texto: '10: una por cada trozo', error: 'BMH6', siFuera: 'Es cierto que cuentas los trozos bien. Pero un hilo se parte en 10 con 9 cortes, y el agua entra en los cortes.' },
          { id: 'todos', texto: '999: una por cada enlace que había', error: 'BMH1', siFuera: 'Es cierto que había 999 enlaces. Si se hubieran cortado todos, quedarían aminoácidos sueltos y no 10 trozos.' },
        ],
        porque: 'Para dejar 10 trozos de una sola cadena se hacen 9 cortes. Cada enlace peptídico que se corta necesita un agua.',
      },
      fuente: 'Vélez y Fernandez, Manglar 21(3), 2024: el colágeno, sus fuentes y la gelatina como producto de su hidrólisis parcial.',
    },
    ejemplos: EJEMPLOS_PEP,
    resuelve: { generar: s => resolverDesde(de('peptidos-plegado'), s) },
    ahoraTu: { voz: 'Primero cuenta los enlaces que había.', generar: s => desdeGenerador(de('peptidos-plegado'), s) },
  };

  // ---------- Idea 4 (ampliación, 24 dic 2026): los cuatro niveles de estructura de una proteína ----------
  // Cambia: la forma de un tramo (estirada, hélice α, lámina β) y cuántos aminoácidos tiene · Permanece: los enlaces
  // peptídicos, uno menos que aminoácidos · Progresa: orden, tramo, cadena entera, varias cadenas · Se reserva: qué decide
  // el plegado (el orden de los aminoácidos), que es lo que se predice · Debe verse: que al cambiar la forma solo
  // cambian las líneas punteadas.
  // El dibujo es un esquema plano. En la hélice, cada aminoácido se une por un puente de hidrógeno con el cuarto que le
  // sigue (i con i + 4): son n − 4, y los puentes corren paralelos al eje, de una vuelta a la siguiente; aquí la vuelta se
  // dibuja con 4 aminoácidos (la real tiene 3,6). En la lámina, una punteada por pareja enfrentada es el promedio (en la
  // real se alternan parejas con dos puentes y parejas sin ninguno): por eso la lectura no los cuenta ni se preguntan.
  const FORMAS = { estirada: 'estirada', helice: 'hélice α', lamina: 'lámina β' };
  const sitio = (forma, i, n) => {
    if (forma === 'helice') { const th = i * Math.PI / 2; return [0.62 * i, 1.2 * Math.sin(th) + 0.4 * Math.cos(th)]; }
    if (forma === 'lamina') { const h = Math.ceil(n / 2); return i < h ? [0.62 * 5.5 + 0.95 * (i - (h - 1) / 2), -0.75] : [0.62 * 5.5 + 0.95 * (n - 1 - i - (h - 1) / 2), 0.75]; }
    return [0.62 * i, i % 2 ? 0.5 : -0.5];   // lector en frío (24 dic): con ±0,35 los bloques se tocaban y el enlace verde era un punto
  };
  const parejasDe = (forma, n) => (forma === 'helice' ? Array.from({ length: MP.puentesHelice(n) }, (_, i) => [i, i + 4])
    : forma === 'lamina' ? Array.from({ length: Math.ceil(n / 2) - 1 }, (_, j) => [j, n - 1 - j]) : []);
  // Con t, la cadena parte estirada, toma su forma entre 0,3 s y 1,8 s y los puentes aparecen uno por uno hasta 4,8 s.
  const puentesVistos = (forma, n, t) => { const K = parejasDe(forma, n).length; return t === undefined ? K : t < 2 ? 0 : Math.min(K, Math.floor((t - 2) / 2.8 * K + 1e-9)); };
  function tramoAa(n, forma, t, { pref = 'u', desde, hasta, x0 = 0, y0 = 0, rot } = {}) {
    const ex = o => Object.assign(o, desde !== undefined ? { desde } : {}, hasta !== undefined ? { hasta } : {});
    const a = t === undefined ? 1 : suave((t - 0.3) / 1.5), vistos = puentesVistos(forma, n, t);
    const atomos = Array.from({ length: n }, (_, i) => { const p = sitio('estirada', i, n), q = sitio(forma, i, n);
      return ex({ id: `${pref}${i}`, t: rot ? rot[i] : String(i + 1), x: x0 + p[0] + a * (q[0] - p[0]), y: y0 + p[1] + a * (q[1] - p[1]), color: 'i' }); });
    const enlaces = Array.from({ length: n - 1 }, (_, i) => ex({ a: `${pref}${i}`, b: `${pref}${i + 1}`, orden: 1, color: 'd' }));
    parejasDe(forma, n).slice(0, vistos).forEach(([i, j]) => enlaces.push(ex({ a: `${pref}${i}`, b: `${pref}${j}`, discontinuo: true })));
    return { atomos, enlaces, textos: [] };
  }
  // Mueve una figura para que su centro quede en el origen: así las etapas de «Mira» se dibujan en el mismo sitio.
  const centrar = (p, dy = 0) => {
    const xs = p.atomos.map(a => a.x), ys = p.atomos.map(a => a.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2 - dy;
    for (const q of [...p.atomos, ...(p.textos || [])]) { q.x -= cx; q.y -= cy; }
    return p;
  };
  const tramoVivo = val => mol(Object.assign(tramoAa(Math.round(val.n), val.forma, val.t), { escala: 36, alto: 200,
    // Dos anclas invisibles fijan el encuadre mientras la cadena cambia de forma.
    textos: [{ x: 0, y: -1.6, t: '', hasta: -1 }, { x: 0.62 * 11, y: 1.6, t: '', hasta: -1 }] }));
  const manijaTramo = val => { const q = sobre(tramoVivo(val), `u${Math.round(val.n) - 1}`, 0); return { x: q.x + (val.forma === 'lamina' ? -26 : 26), y: q.y }; };
  // Una cadena entera, ya plegada, en nueve bloques (para la terciaria y la cuaternaria de «Mira»).
  function ovillo(pref, { x0 = 0, desde, hasta } = {}) {
    const ex = o => Object.assign(o, desde !== undefined ? { desde } : {}, hasta !== undefined ? { hasta } : {});
    const atomos = Array.from({ length: 9 }, (_, i) => { const f0 = Math.floor(i / 3), c = f0 % 2 ? 2 - (i % 3) : i % 3; return ex({ id: `${pref}${i}`, t: String(i + 1), x: x0 + 1.15 * c, y: 1.15 * f0, color: 'i' }); });
    const enlaces = Array.from({ length: 8 }, (_, i) => ex({ a: `${pref}${i}`, b: `${pref}${i + 1}`, orden: 1, color: 'd' }));
    enlaces.push(ex({ a: `${pref}0`, b: `${pref}5`, discontinuo: true }), ex({ a: `${pref}4`, b: `${pref}7`, discontinuo: true }));
    return { atomos, enlaces, textos: [] };
  }
  const EJEMPLOS_EST = [
    ej(1, 'Lo que dice una línea', 'Un péptido se escribe Gly–Ala–Ser–Val. ¿Qué nivel de estructura describe esa línea?', [D.niveles], ['La línea solo dice en qué orden están unidos los aminoácidos, y ese orden es la estructura primaria.'], 'La estructura primaria.', filaDe(['Gly', 'Ala', 'Ser', 'Val'])),
    ej(1, 'Una hélice corta', 'Un tramo de 9 aminoácidos está enrollado en hélice α. ¿Cuántos puentes de hidrógeno sostienen la hélice?', [D.helice], [['El aminoácido 1 se une con el 5, el 2 con el 6, y así hasta el 5, que se une con el 9. Los cuatro últimos no tienen un cuarto aminoácido adelante.', '9 − 4 = 5']], '5 puentes de hidrógeno',
      mol(Object.assign(tramoAa(9, 'estirada'), { textos: [{ x: 2.48, y: 1.2, t: 'los 9 aminoácidos, en orden' }], escala: 30, alto: 130 }))),
    ej(1, 'Cuatro cadenas que encajan', 'La hemoglobina está formada por cuatro cadenas plegadas que encajan entre sí. ¿Qué nivel de estructura describe ese encaje?', [D.niveles], ['Se habla de cómo se juntan varias cadenas que ya están plegadas. Ese es el nivel más grande: la estructura cuaternaria.'], 'La estructura cuaternaria.'),
    ej(1, 'La clara cocida', 'Al cocinar la clara de un huevo, sus proteínas se desnaturalizan. ¿Qué nivel de estructura conservan?', [D.nivelesQue, D.procesos], ['Desnaturalizar deshace el plegado y la unión entre cadenas, pero no corta enlaces peptídicos. El orden de los aminoácidos queda como estaba.'], 'Conservan la estructura primaria.'),
    ej(1, 'Tramos lado a lado', 'En la seda, muchos tramos de cadena quedan lado a lado, unidos por puentes de hidrógeno. ¿De qué nivel de estructura se trata?', [D.niveles], ['Se describe la forma que toman unos tramos de la cadena: es una lámina β, que pertenece a la estructura secundaria.'], 'De la estructura secundaria.',
      mol(Object.assign(centrar(tramoAa(8, 'lamina')), { escala: 34, alto: 130 }))),
    ej(2, 'Con quién se une', 'En una hélice α, el C=O del aminoácido 7 forma un puente de hidrógeno. ¿Con el N–H de qué aminoácido lo forma?', [D.helice], [['El puente va al cuarto aminoácido que le sigue en la cadena.', '7 + 4 = 11']], 'Con el del aminoácido 11.'),
    ej(2, 'Enlaces y puentes', 'Un tramo de 30 aminoácidos forma una sola hélice α. ¿Cuántos enlaces peptídicos y cuántos puentes de hidrógeno de la hélice tiene?', [D.enlPep, D.helice], [['Los enlaces peptídicos unen aminoácidos vecinos, así que hay uno menos que aminoácidos.', '30 − 1 = 29'], ['Los puentes saltan al cuarto aminoácido, y los cuatro últimos no forman ninguno.', '30 − 4 = 26']], '29 enlaces peptídicos y 26 puentes de hidrógeno'),
    ej(2, 'De los puentes al tramo', 'Una hélice α está sostenida por 16 puentes de hidrógeno. ¿Cuántos aminoácidos tiene ese tramo?', [D.helice], [['En una hélice hay cuatro aminoácidos más que puentes.', '16 + 4 = 20']], '20 aminoácidos'),
    ej(2, 'Lo que el calor deshace', 'Una proteína es una sola cadena de 50 aminoácidos y tiene una hélice α de 14. Se desnaturaliza por completo. ¿Cuántos puentes de hidrógeno de la hélice se deshacen y cuántos enlaces peptídicos quedan?', [D.helice, D.procesos], [['La hélice tenía cuatro puentes menos que aminoácidos, y se deshacen todos.', '14 − 4 = 10'], ['Los enlaces peptídicos de la cadena no se cortan.', '50 − 1 = 49']], 'Se deshacen 10 puentes y quedan 49 enlaces peptídicos.'),
    ej(2, 'Dos hélices en una cadena', 'Una cadena tiene dos hélices α separadas: una de 12 aminoácidos y otra de 18. ¿Cuántos puentes de hidrógeno suman las dos hélices?', [D.helice], [['Se resta cuatro en cada hélice, porque cada una tiene sus propios cuatro aminoácidos finales.', '(12 − 4) + (18 − 4) = 22']], '22 puentes de hidrógeno'),
    ej3('Ocho hélices', 'Una proteína de una sola cadena tiene 8 hélices α separadas, que juntas suman 120 aminoácidos. ¿Cuántos puentes de hidrógeno de hélice tiene?', [D.helice], [['En cada hélice, los cuatro últimos aminoácidos no forman puente. Son ocho hélices, así que se resta cuatro ocho veces.', '120 − 8 · 4 = 88']],
      '88 puentes', [['116 puentes', 'resta cuatro una sola vez, como si fuera una sola hélice'], ['112 puentes', 'resta uno por cada hélice, como con los enlaces peptídicos'], ['119 puentes', 'cuenta los enlaces peptídicos de una cadena de 120'], ['152 puentes', 'suma los 32 en lugar de restarlos']], 'C'),
    ej3('Tres afirmaciones', 'Una proteína tiene 80 aminoácidos en dos cadenas abiertas y se desnaturaliza por completo. I. Pierde su estructura cuaternaria. II. Le quedan 78 enlaces peptídicos. III. Cambia su estructura primaria. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', [D.nivelesQue, D.procesos], [['Las cadenas se separan y se despliegan: I es verdadera. No se corta ningún enlace y hay uno menos que aminoácidos en cada cadena: II es verdadera. El orden no cambia: III es falsa.', '80 − 2 = 78']],
      'VVF', [['VVV', 'cree que al perder la forma cambia el orden de los aminoácidos'], ['VFF', 'cuenta los enlaces como si fuera una sola cadena'], ['FVF', 'cree que las cadenas siguen juntas'], ['VFV', 'resta una sola cadena y confunde la forma con el orden']], 'A'),
    ej3('Calor o enzima', 'Una proteína es una cadena de 200 aminoácidos. Con calor, pierde su forma y conserva su masa. Con agua y una enzima, queda en 5 trozos. ¿Cuántos enlaces peptídicos se cortan en cada tratamiento?', [D.procesos, D.abierta], [['El calor solo desnaturaliza: no corta ninguno. Para dejar 5 trozos de una cadena hacen falta 4 cortes.', '5 − 1 = 4']],
      'Con calor, 0; con la enzima, 4', [['Con calor, 199; con la enzima, 4', 'cree que perder la forma corta todos los enlaces'], ['Con calor, 0; con la enzima, 5', 'cuenta un corte por cada trozo'], ['Con calor, 0; con la enzima, 199', 'supone que la enzima deja aminoácidos sueltos'], ['Con calor, 4; con la enzima, 0', 'cambia un tratamiento por el otro']], 'E'),
    ej3('De los enlaces a los puentes', 'Un tramo enrollado en hélice α tiene 23 enlaces peptídicos entre sus aminoácidos. ¿Cuántos puentes de hidrógeno sostienen la hélice?', [D.enlPep, D.helice], [['Con 23 enlaces peptídicos, el tramo tiene 24 aminoácidos. De ellos, los cuatro últimos no forman puente.', '23 + 1 − 4 = 20']],
      '20 puentes', [['19 puentes', 'resta cuatro a los enlaces, sin pasar por los aminoácidos'], ['23 puentes', 'cuenta un puente por cada enlace peptídico'], ['24 puentes', 'cuenta un puente por cada aminoácido'], ['27 puentes', 'suma cuatro en lugar de restarlos']], 'B'),
    ej3('Cuatro cadenas iguales', 'Una proteína tiene cuatro cadenas iguales. Cada una tiene 140 aminoácidos y, dentro, 7 hélices α que suman 100 aminoácidos. ¿Cuántos enlaces peptídicos y cuántos puentes de hélice tiene la proteína entera?', [D.enlPep, D.helice], [['En cada cadena hay 140 − 1 = 139 enlaces peptídicos y 100 − 7 · 4 = 72 puentes. Las cadenas son cuatro.', '4 · 139 = 556   ·   4 · 72 = 288']],
      '556 enlaces y 288 puentes', [['559 enlaces y 288 puentes', 'resta un solo enlace, como si fuera una cadena'], ['556 enlaces y 384 puentes', 'resta cuatro una vez por cadena y no por hélice'], ['560 enlaces y 288 puentes', 'cuenta un enlace por aminoácido'], ['139 enlaces y 72 puentes', 'hace la cuenta de una sola cadena']], 'D'),
  ];
  const estructura = {
    id: 'estructura-de-proteinas',
    titulo: 'Cuatro niveles de una proteína',
    pregunta: '¿Qué uniones sostienen cada nivel de la forma de una proteína?',
    aprendizaje: 'Una proteína tiene hasta cuatro niveles de estructura; el orden de los aminoácidos es el primero, y desnaturalizarla deshace los otros tres sin cambiarlo.',
    actividad: 'enrollar una cadena en hélice α y contar los puentes de hidrógeno que la sostienen.',
    temas: ['Aminoácidos y proteínas'],
    pieza: 'quim-molecula',
    // Lee: los niveles como vocabulario (primaria y secundaria). No dice de qué depende el plegado ni qué nivel resiste
    // al calor: lo primero se predice y lo segundo lo cuenta «Mira».
    lee: {
      tarjetas: [
        { titulo: 'Más que una fila', texto: 'La hemoglobina lleva el oxígeno en tu sangre y la queratina forma tu pelo. Las dos son cadenas de aminoácidos, pero una es redondeada y la otra es una fibra. Para describir la forma de una proteína se usan hasta cuatro niveles, que van del más pequeño al más grande.' },
        { titulo: 'El primer nivel', texto: 'La estructura primaria es el orden en que están unidos los aminoácidos, como el orden de las letras en una palabra. Se puede escribir en una línea, por ejemplo Gly–Ala–Ser, y en el juego se ve en los números de los bloques.' },
        { titulo: 'Tramos con forma', texto: 'La estructura secundaria es la forma que toma un tramo de la cadena. Hay dos muy comunes: la hélice α, en la que el tramo se enrolla como un resorte, y la lámina β, en la que dos tramos quedan lado a lado. A las dos las sostienen puentes de hidrógeno, que son atracciones débiles entre partes de la cadena.' },
      ],
    },
    juega: {
      consigna: 'Una cadena puede quedar estirada, enrollarse en hélice o doblarse en lámina. Cambia la forma y compara las líneas verdes con las punteadas.',
      mision: { texto: 'Enrolla en hélice α una cadena que quede sostenida por 6 puentes de hidrógeno.', logrado: v => v.forma === 'helice' && MP.puentesHelice(Math.round(v.n)) === 6 && puentesVistos('helice', Math.round(v.n), v.t) === 6,
        bien: 'Listo: hicieron falta 10 aminoácidos. Los cuatro últimos no tienen con quién formar su puente.', pista: 'Elige la hélice α, cambia el número de aminoácidos y espera a que aparezcan los puentes.' },
      leyenda: [{ s: { v: 'c-i', t: '1, 2, 3…' }, t: 'aminoácidos en su orden; n es cuántos hay' }, { s: { v: 'c-d', t: 'línea verde' }, t: 'enlace peptídico' }, { s: 'línea punteada', t: 'puente de hidrógeno' }],
      voz: 'Mira qué líneas cambian con la forma y cuáles no.',
      controles: [{ id: 'forma', etiqueta: 'Forma', opciones: Object.keys(FORMAS).map(k => ({ valor: k, texto: FORMAS[k][0].toUpperCase() + FORMAS[k].slice(1) })), inicio: 'estirada' },
        { id: 'n', etiqueta: 'n aminoácidos', color: 'c-i', min: 6, max: 12, paso: 1, inicio: 8, unidad: '', decimales: 0 }, TT],
      dibujo: val => tramoVivo(val),
      lectura: val => { const n = Math.round(val.n), k = puentesVistos(val.forma, n, val.t);
        return [nV, ` = ${n}, ${FORMAS[val.forma]}: ${pl(n - 1, 'enlace peptídico', 'enlaces peptídicos')}`, val.forma === 'helice' ? (k ? ` y ${pl(k, 'puente', 'puentes')}` : ', todavía sin puentes') : val.forma === 'lamina' ? ' y puentes entre tramos' : ', sin puentes']; },
      minimo: 3,
      // Se agarra el último aminoácido y se tira para alargar la cadena; responden los enlaces verdes y los puentes. La
      // manija va 26 px hacia fuera del último bloque (a la derecha; en la lámina, a la izquierda), donde no tapa a ninguno.
      arrastres: [{ id: 'ultimo', etiqueta: 'último aminoácido: tira para alargar', color: 'c-i',
        donde: manijaTramo,
        mover: (pt, val) => ({ n: cercana([6, 7, 8, 9, 10, 11, 12], manijaTramo, pt, val, 'n') }) }],
    },
    predice: {
      pregunta: 'Una proteína pequeña se calienta con cuidado y pierde su forma. Al enfriarla despacio, se pliega sola y queda igual que antes, con las mismas hélices. ¿Qué le indicó cómo volver a plegarse?',
      datos: ['Con el calor se deshicieron sus puentes de hidrógeno', 'Sus enlaces peptídicos no se cortaron'],
      voz: 'Piensa qué tenía la proteína mientras estuvo desplegada.',
      opciones: [
        { id: 'c', texto: 'El orden de sus aminoácidos, que nunca cambió', correcta: true },
        { id: 'puentes', texto: 'Sus puentes de hidrógeno, que nunca se deshicieron', error: 'BM8', siFuera: 'Es cierto que los puentes de hidrógeno sostienen las hélices. Pero el calor los deshizo todos: por eso la proteína perdió su forma. Se formaron de nuevo al enfriar.' },
        { id: 'agua', texto: 'El agua que la rodea, que guardó su molde', error: 'QM-MOLDE', siFuera: 'Es cierto que la proteína se pliega dentro del agua. Pero el agua no guarda la forma de cada proteína: es la misma agua para todas, y cada una se pliega a su manera.' },
        { id: 'azar', texto: 'Nada: se plegó al azar y coincidió', error: 'QM-AZAR', siFuera: 'Es cierto que la cadena desplegada se mueve sin orden. Pero al azar casi nunca repetiría la misma forma, y esta proteína la recupera cada vez.' },
      ],
      dibujo: mol(Object.assign(tramoAa(10, 'estirada'), { textos: [{ x: 2.8, y: 1.3, t: 'desplegada: ¿cómo se pliega?' }], escala: 36, alto: 150 })),
      revelar: mol(Object.assign(tramoAa(10, 'helice'), { textos: [{ x: 2.8, y: 2.3, t: 'el mismo orden, la misma hélice', color: 'i' }], escala: 36, alto: 200 })),
      coincide: 'Coincide: los aminoácidos siguen en su orden, y ese orden decide dónde se forma cada hélice.',
      noCoincide: 'Lo único que no cambió fue el orden de los aminoácidos. Ese orden decide dónde se forma cada hélice.',
    },
    mira: {
      haz: ['Enróllala', 'Pliega toda la cadena', 'Junta dos cadenas', 'Caliéntala', 'Córtala con agua'],
      datos: (() => {
        const e1 = centrar(tramoAa(8, 'estirada', undefined, { pref: 'a', desde: 1, hasta: 1 }));
        const e2 = centrar(tramoAa(8, 'helice', undefined, { pref: 'b', desde: 2, hasta: 2 }));
        // La hélice se dibuja plana y con 4 aminoácidos por vuelta (la real tiene 3,6): el rótulo dice que es un esquema.
        e2.textos = [{ x: 0, y: 1.85, t: 'esquema plano de la hélice', desde: 2, hasta: 2 }];
        const e3 = centrar(ovillo('c', { desde: 3, hasta: 3 }));
        const e4 = centrar(juntar(ovillo('d', { desde: 4, hasta: 4 }), ovillo('e', { x0: 3.9, desde: 4, hasta: 4 })));
        e4.enlaces.push({ a: 'd3', b: 'e5', discontinuo: true, desde: 4, hasta: 4 });
        const e5 = centrar(juntar(tramoAa(9, 'estirada', undefined, { pref: 'f', desde: 5, hasta: 5 }), tramoAa(9, 'estirada', undefined, { pref: 'g', y0: 2.3, desde: 5, hasta: 5 })));
        const e6 = centrar(juntar(tramoAa(9, 'estirada', undefined, { pref: 'h', desde: 6 }), tramoAa(9, 'estirada', undefined, { pref: 'k', y0: 2.3, desde: 6 })));
        e6.enlaces = [];
        e6.textos = [{ x: 0, y: 2.5, t: '+ 16 H₂O entran', color: 'h', desde: 6 }];
        return mol(Object.assign(juntar(e1, e2, e3, e4, e5, e6), { escala: 36, alto: 210 })).datos;
      })(),
      voz: 'Subamos por los cuatro niveles, uno por uno.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La estructura primaria es el orden de los aminoácidos. La sostienen los enlaces peptídicos, en verde, que son enlaces covalentes y resisten el calor de la cocina.', ecuacion: ['primaria: enlaces peptídicos'] },
        { estado: { corte: 2 }, texto: 'En la estructura secundaria, un tramo se pliega. En la hélice α, el O del C=O de cada aminoácido atrae al H del N–H del cuarto siguiente: es un puente de hidrógeno.', ecuacion: ['8 aminoácidos: 8 − 4 = 4 puentes'] },
        { estado: { corte: 3 }, texto: 'La estructura terciaria es la forma completa de una cadena. La sostienen atracciones entre partes alejadas de la cadena y, a veces, uniones entre dos átomos de azufre.', ecuacion: ['terciaria: toda una cadena'] },
        { estado: { corte: 4 }, texto: 'Algunas proteínas tienen varias cadenas plegadas que encajan entre sí: esa es la estructura cuaternaria. La hemoglobina, por ejemplo, tiene cuatro cadenas.', ecuacion: ['cuaternaria: varias cadenas'] },
        { estado: { corte: 5 }, texto: 'Desnaturalizar deshace la estructura cuaternaria, la terciaria y la secundaria, porque sus uniones son débiles. La primaria queda igual, y por eso algunas proteínas pequeñas vuelven a plegarse solas.', ecuacion: ['2 cadenas de 9: siguen 16 enlaces peptídicos'] },
        { estado: { corte: 6 }, texto: 'Hidrolizar es distinto: el agua corta los enlaces peptídicos. Se pierde también la estructura primaria y quedan los aminoácidos sueltos.', ecuacion: ['con 16 H₂O: 18 aminoácidos'] },
      ],
    },
    regla: {
      texto: 'La estructura primaria es el orden de los aminoácidos, unidos por enlaces peptídicos. La secundaria es el plegado de un tramo en hélice α o lámina β, con puentes de hidrógeno. La terciaria es la forma de toda una cadena y la cuaternaria, la unión de varias. Desnaturalizar deshace las tres últimas; hidrolizar corta la primaria.',
      ecuacion: [{ llave: ['puentes = ', nV, ' − 4'], nota: 'en una hélice α' }, '   ·   ', { llave: ['enlaces = ', nV, ' − 1'], nota: 'en una cadena', color: 'c-d' }],
      condicion: 'el tramo está entero dentro de una sola hélice α: cada puente va de un aminoácido al cuarto que le sigue, y los cuatro últimos no tienen con quién formarlo. Con varias hélices, se resta cuatro en cada una.',
      voz: 'Cuatro niveles, y solo el primero resiste el calor.',
    },
    mundo: {
      hecho: 'Del pelo que descarta una curtiembre se saca queratina',
      parrafos: [
        'Las curtiembres, que convierten pieles en cuero, descartan mucho pelo. Ese pelo es casi todo queratina, una proteína en fibras cuyas cadenas están unidas unas con otras por puentes de hidrógeno, por atracciones entre cargas y por puentes disulfuro, que son enlaces entre dos átomos de azufre.',
        'Para aprovechar la queratina hay que soltar primero todas esas uniones. Una revisión hecha en el Perú cuenta que, al romper los puentes disulfuro con una sustancia que les cede electrones, se obtuvo queratina con buen rendimiento y de masa molecular alta.',
      ],
      figura: (() => {
        const p = juntar(cadena(rep('Aa', 4), { aguas: false, pref: 'a', paso: 1.5 }), cadena(rep('Aa', 4), { aguas: false, pref: 'b', paso: 1.5, y: 1.7 }));
        p.enlaces.push({ a: 'a1', b: 'b1', orden: 1 }, { a: 'a3', b: 'b3', discontinuo: true });
        p.textos = [{ x: 0.75, y: 0.85, t: 'S–S' }, { x: 2.25, y: 3.0, t: 'S–S: puente disulfuro entre dos cadenas' }, { x: 2.25, y: 3.8, t: 'Aa: un aminoácido' }];
        return mol(Object.assign(p, { escala: 30, alto: 190 }));
      })(),
      pregunta: {
        texto: 'Después de romper los puentes disulfuro, ¿por qué la queratina sigue teniendo una masa molecular alta?',
        opciones: [
          { id: 'c', texto: 'Porque no se cortó ningún enlace peptídico: cada cadena sigue entera', correcta: true },
          { id: 'trozos', texto: 'Porque el agua la cortó en trozos y cada trozo pesa más', error: 'BMH1', siFuera: 'Es cierto que cortar con agua agrega masa. Pero cada trozo pesaría mucho menos que la cadena entera, y aquí no se cortó ninguna cadena.' },
          { id: 'vuelven', texto: 'Porque los puentes disulfuro se forman otra vez enseguida', error: 'BM8', siFuera: 'Es cierto que esos puentes pueden volver a formarse. Pero la masa de cada cadena no depende de ellos: depende de cuántos aminoácidos tiene.' },
        ],
        porque: 'Romper los puentes disulfuro separa una cadena de otra, pero no corta ninguna. La estructura primaria sigue igual, así que cada cadena conserva todos sus aminoácidos y casi toda su masa.',
      },
      fuente: 'Manglar 22(2), 2025, «Residuos de curtiembre y alternativas de aprovechamiento»: la queratina del pelo y la ruptura de sus enlaces.',
    },
    ejemplos: EJEMPLOS_EST,
    resuelve: { generar: s => resolverDesde(de('estructura-de-proteinas'), s) },
    ahoraTu: { voz: 'Primero decide si se habla de forma o de orden.', generar: s => desdeGenerador(de('estructura-de-proteinas'), s) },
  };

  // ---------- Idea 5 (ampliación, 24 dic 2026): ácidos nucleicos ----------
  // Cambia: cuántos pares del tramo llevan G · Permanece: A frente a T con 2 puentes, G frente a C con 3 · Progresa:
  // nucleótido, hebra, par de bases, doble hebra, ARN · Se reserva: los porcentajes (hay tanta A como T), que es lo que
  // se predice · Debe verse: qué base queda frente a cuál y cuántas líneas punteadas lleva cada par.
  // Colores: las bases, que son las unidades que se cuentan, en turquesa; la unión entre nucleótidos vecinos
  // (fosfodiéster), en verde como todo enlace que une unidades; los puentes de hidrógeno, punteados y en tinta.
  const ORDEN_GC = [1, 4, 6, 2, 7, 0, 5, 3];   // en qué lugar del tramo aparece cada par G–C al subir el control
  const tramoADN = gc => Array.from({ length: 8 }, (_, j) => (ORDEN_GC.indexOf(j) < Math.round(gc) ? (j % 2 ? 'C' : 'G') : (j % 2 ? 'T' : 'A')));
  // Dos hebras frente a frente. Con t, la de abajo se acerca base por base y sus puentes aparecen al tocarse.
  function dobleHebra(sec, t, { arn = false, paso = 0.95, pref = 'h', desde, hasta, x0 = 0, y0 = 0, abajo } = {}) {
    const ex = o => Object.assign(o, desde !== undefined ? { desde } : {}, hasta !== undefined ? { hasta } : {});
    const U = sec.length, s = avanceU(t, U), comp = abajo || MP.complementaria(sec, arn), atomos = [], enlaces = [];
    sec.forEach((b, j) => {
      const q = qU(s, j);
      atomos.push(ex({ id: `${pref}a${j}`, t: b, x: x0 + j * paso, y: y0 - 0.85, color: 'i' }), ex({ id: `${pref}b${j}`, t: comp[j], x: x0 + j * paso, y: y0 + 0.85 + 1.0 * (1 - suave(q / TOCA)), color: 'i' }));
      if (j) enlaces.push(ex({ a: `${pref}a${j - 1}`, b: `${pref}a${j}`, orden: 1, color: 'd' }), ex({ a: `${pref}b${j - 1}`, b: `${pref}b${j}`, orden: 1, color: 'd' }));
      if (q >= TOCA - 1e-9 && comp[j] !== '?') enlaces.push(ex({ a: `${pref}a${j}`, b: `${pref}b${j}`, orden: MP.PUENTES[b], discontinuo: true }));
    });
    return { atomos, enlaces, textos: [] };
  }
  const adnVivo = val => mol(Object.assign(dobleHebra(tramoADN(val.gc), val.t), { escala: 34, alto: 200, textos: [{ x: 0, y: -0.85, t: '', hasta: -1 }, { x: 0, y: 1.85, t: '', hasta: -1 }] }));
  const hebras = (sec, o = {}, nota) => { const p = dobleHebra(sec, undefined, o); if (nota) p.textos.push({ x: (sec.length - 1) * 0.95 / 2, y: 1.85, t: nota }); return mol(Object.assign(p, { escala: 32, alto: nota ? 170 : 140 })); };
  const EJEMPLOS_NUC = [
    ej(1, 'Las partes de una hebra', 'Un tramo de una hebra de ADN tiene 12 nucleótidos. ¿Cuántos fosfatos, cuántos azúcares y cuántas bases tiene?', ['Nucleótido: un fosfato, un azúcar y una base'], ['Cada nucleótido trae una pieza de cada clase, así que hay 12 de cada una.'], '12 fosfatos, 12 azúcares y 12 bases'),
    ej(1, 'Puentes de un tramo corto', 'Un tramo de ADN de doble hebra tiene 2 pares A–T y 3 pares G–C. ¿Cuántos puentes de hidrógeno unen sus dos hebras?', [D.puentes], [['Cada par A–T aporta dos puentes y cada par G–C, tres.', '2 · 2 + 3 · 3 = 13']], '13 puentes de hidrógeno',
      // Sin las líneas punteadas: contarlas en la figura sería leer la respuesta.
      (() => { const p = dobleHebra(['A', 'G', 'T', 'C', 'G']); p.enlaces = p.enlaces.filter(e => !e.discontinuo); return mol(Object.assign(p, { escala: 32, alto: 140 })); })()),
    ej(1, 'Tanta timina como adenina', 'En un ADN de doble hebra, el 22 % de las bases es adenina (A). ¿Qué porcentaje de las bases es timina (T)?', [D.bases, 'El 100 % son todas las bases de las dos hebras'], ['Cada adenina de una hebra tiene una timina enfrente, en la otra. Por eso hay tantas timinas como adeninas.'], '22 %'),
    ej(1, '¿ADN o ARN?', 'Un ácido nucleico tiene uracilo (U) entre sus bases, y su azúcar es la ribosa. ¿Es ADN o ARN?', ['ADN: desoxirribosa y timina. ARN: ribosa y uracilo'], ['El uracilo y la ribosa son los dos rasgos que distinguen al ARN. El ADN lleva timina y desoxirribosa.'], 'Es ARN.'),
    ej(1, 'La hebra de enfrente', 'Un tramo de una hebra de ADN tiene las bases A–T–G. ¿Qué bases tiene enfrente la otra hebra, en ese mismo orden?', [D.bases, 'Parejas del ADN: A con T, y G con C'], ['Frente a cada base escribo su pareja: frente a A va T, frente a T va A y frente a G va C.'], 'T–A–C', hebras(['A', 'T', 'G'], { abajo: ['?', '?', '?'] })),
    ej(2, 'Las cuatro bases', 'En un ADN de doble hebra, el 18 % de las bases es citosina (C). ¿Qué porcentaje de las bases es adenina (A)?', [D.bases, D.parejas], [['La citosina y su pareja, la guanina, suman 36 %. El resto se reparte por igual entre A y T.', '(100 − 36) ÷ 2 = 32 %']], '32 %'),
    ej(2, 'Puentes de cincuenta pares', 'Un tramo de ADN de doble hebra tiene 50 pares de bases, y 20 de ellos son G–C. ¿Cuántos puentes de hidrógeno tiene?', [D.puentes], [['Los pares A–T son los otros 30. Cada uno aporta dos puentes, y cada par G–C, tres.', '2 · 30 + 3 · 20 = 120']], '120 puentes de hidrógeno'),
    ej(2, 'Del ADN al ARN', 'Una hebra de ADN tiene las bases T–A–C–G–A. ¿Qué bases tiene el ARN complementario, en ese mismo orden?', [D.bases, D.parejasArn], ['Frente a T va A, frente a C va G y frente a G va C. Frente a cada A, el ARN no pone timina, sino uracilo.'], 'A–U–G–C–U', hebras(['T', 'A', 'C', 'G', 'A'], { abajo: rep('?', 5) }, 'abajo, el ARN')),
    ej(2, 'Contar guaninas', 'Un ADN de doble hebra tiene 400 pares de bases y 150 adeninas. ¿Cuántas guaninas tiene?', [D.bases, D.parejas], [['Son 800 bases. Las adeninas y las timinas suman 300, y las 500 restantes son guaninas y citosinas, por mitades.', '(800 − 2 · 150) ÷ 2 = 250']], '250 guaninas'),
    ej(2, 'Un oxígeno de diferencia', 'La ribosa, el azúcar del ARN, es C₅H₁₀O₅. La desoxirribosa, el azúcar del ADN, es igual pero sin el oxígeno del carbono 2′. ¿Cuál es la masa molecular M de cada una?', ['Masas de los átomos: C, 12 u; H, 1 u; O, 16 u'], [['Para la ribosa, multiplico el número de átomos de cada elemento por su masa y sumo.', 'M = 5 · 12 + 10 · 1 + 5 · 16 = 150 u'], ['La desoxirribosa, C₅H₁₀O₄, tiene un oxígeno menos.', '150 − 16 = 134 u']], 'Ribosa, 150 u; desoxirribosa, 134 u'),
    ej3('Del porcentaje a los puentes', 'Un tramo de ADN de doble hebra tiene 200 pares de bases, y el 20 % de sus bases es adenina. ¿Cuántos puentes de hidrógeno tiene?', [D.parejas, D.puentes], [['Son 400 bases, y el 20 % son 80 adeninas: hay 80 pares A–T. Los otros 120 pares son G–C.', '2 · 80 + 3 · 120 = 520']],
      '520 puentes', [['480 puentes', 'pone tres puentes en A–T y dos en G–C'], ['560 puentes', 'saca el 20 % de los pares y no de las bases'], ['400 puentes', 'cuenta dos puentes en todos los pares'], ['600 puentes', 'cuenta tres puentes en todos los pares']], 'C'),
    ej3('Tres afirmaciones', 'En un ADN de doble hebra, el 35 % de las bases es timina. I. El 35 % es adenina. II. El 30 % es guanina. III. Adenina y guanina suman 50 %. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', [D.bases, D.parejas], [['Hay tanta A como T: I es verdadera. Queda 30 % para G y C juntas, 15 % cada una: II es falsa. Entonces A y G suman la mitad: III es verdadera.', '35 + 15 = 50']],
      'VFV', [['VVV', 'le da a la guanina todo lo que sobra'], ['VVF', 'no reparte lo que sobra y falla la suma'], ['FFV', 'no iguala la adenina con la timina'], ['VFF', 'cree que la suma de A y G cambia de un ADN a otro']], 'A'),
    ej3('Una hebra y las dos', 'En una de las hebras de un ADN, las bases son 30 % A, 20 % T, 35 % G y 15 % C. ¿Qué porcentaje de las bases de la doble hebra entera es adenina (A)?', [D.bases, D.parejas, 'Las dos hebras tienen el mismo número de bases'], [['La otra hebra tiene una A frente a cada T de esta: 20 %. Como las dos hebras son igual de largas, se promedian.', '(30 + 20) ÷ 2 = 25 %']],
      '25 %', [['30 %', 'toma el dato de una sola hebra'], ['50 %', 'suma las dos hebras y no promedia'], ['20 %', 'toma solo la hebra de enfrente'], ['15 %', 'empareja la adenina con la citosina']], 'E'),
    ej3('Uracilos de un ARN', 'Una hebra de ADN tiene 40 bases: 12 A, 8 T, 11 G y 9 C. Se arma su ARN complementario. ¿Cuántos uracilos (U) tiene ese ARN?', [D.bases, D.parejasArn], ['El ARN pone un uracilo frente a cada adenina del ADN, y el ADN tiene 12 adeninas.'],
      '12 uracilos', [['8 uracilos', 'pone uracilo donde el ADN tiene timina'], ['0 uracilos', 'pone timina frente a la adenina, como en el ADN'], ['20 uracilos', 'suma las adeninas y las timinas'], ['11 uracilos', 'empareja el uracilo con la guanina']], 'B'),
    ej3('El mismo largo, otros pares', 'Dos tramos de ADN de doble hebra tienen 1 000 pares de bases cada uno. En el primero, el 50,4 % de las bases es G o C; en el segundo, el 65,6 %. ¿Cuántos puentes de hidrógeno más tiene el segundo?', [D.puentes], [['Cada par G–C aporta una G y una C, así que el porcentaje de bases que es G o C es también el de pares G–C.', '50,4 % de 1 000 = 504   ·   65,6 % de 1 000 = 656'], ['Cada par G–C tiene un puente más que un par A–T, así que la diferencia de puentes es la diferencia de pares G–C.', '656 − 504 = 152']],
      '152 puentes más', [['304 puentes más', 'cuenta dos puentes por cada par de diferencia'], ['456 puentes más', 'cuenta tres puentes y no descuenta los dos del par A–T'], ['76 puentes más', 'reparte la diferencia entre las dos hebras'], ['15 puentes más', 'resta los porcentajes y no los pares']], 'D'),
  ];
  const nucleicos = {
    id: 'acidos-nucleicos',
    titulo: 'ADN y ARN: bases en pareja',
    pregunta: '¿Cómo se unen las dos hebras del ADN y en qué se distingue el ARN?',
    aprendizaje: 'En el ADN, A se aparea con T y G con C: hay tanta A como T y tanta G como C.',
    actividad: 'cambiar los pares de un tramo de ADN y contar sus puentes de hidrógeno.',
    temas: ['Ácidos nucleicos'],
    pieza: 'quim-molecula',
    // Lee: qué es un nucleótido, las cuatro bases y que las hebras se unen por puentes. No dice qué base va con cuál (se ve
    // en el juego) ni nada de cantidades o porcentajes (se predice).
    lee: {
      tarjetas: [
        { titulo: 'Una molécula con instrucciones', texto: 'En cada célula de una papa, de una fresa o de tu piel hay ADN, una molécula muy larga que guarda las instrucciones para fabricar proteínas. El ADN y otra molécula parecida, el ARN, forman la familia de los ácidos nucleicos.' },
        { titulo: 'La pieza es el nucleótido', texto: 'Un ácido nucleico es una cadena de piezas llamadas nucleótidos. Cada nucleótido tiene tres partes: un grupo fosfato, un azúcar de cinco carbonos y una base nitrogenada, que es un anillo con átomos de nitrógeno. El fosfato de un nucleótido se une al azúcar del siguiente, y esa fila es una hebra.' },
        { titulo: 'Cuatro bases, dos hebras', texto: 'En el ADN hay cuatro bases: adenina (A), timina (T), guanina (G) y citosina (C). Sus dos hebras quedan frente a frente, con las bases hacia adentro, y cada base se une con la que tiene enfrente por puentes de hidrógeno.' },
      ],
    },
    juega: {
      consigna: 'Las dos hebras se acercan y sus bases se unen por pares. Cambia cuántos pares llevan G y cuenta las líneas punteadas.',
      mision: { texto: 'Arma un tramo de 8 pares que quede unido por 21 puentes de hidrógeno.', logrado: v => formadas(v.t, 8) === 8 && MP.puentesDe(tramoADN(v.gc)) === 21,
        bien: 'Listo: 3 pares con A y 5 pares con G dan 6 + 15 = 21 puentes.', pista: 'Un par con G lleva más líneas punteadas que uno con A. Espera a los ocho.' },
      leyenda: [{ s: { v: 'c-i', t: 'A, T, G, C' }, t: 'las cuatro bases del ADN' }, { s: { v: 'c-d', t: 'línea verde' }, t: 'unión entre dos nucleótidos vecinos' }, { s: 'líneas punteadas', t: 'puentes de hidrógeno entre dos bases' }],
      voz: 'Fíjate qué base queda siempre frente a cuál.',
      controles: [{ id: 'gc', etiqueta: 'pares con G', color: 'c-i', min: 0, max: 8, paso: 1, inicio: 3, unidad: '', decimales: 0 }, TT],
      dibujo: val => adnVivo(val),
      lectura: val => { const sec = tramoADN(val.gc), u = formadas(val.t, 8); return [`${f(val.t, 1)} s · `, { v: 'c-i', t: pl(u, 'par unido', 'pares unidos') }, `: ${pl(MP.puentesDe(sec.slice(0, u)), 'puente', 'puentes')} de hidrógeno`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Se analiza un ADN de doble hebra y resulta que el 30 % de sus bases es adenina (A). ¿Qué porcentaje de sus bases es guanina (G)?',
      datos: ['A: adenina; T: timina; G: guanina; C: citosina', 'El 100 % son todas las bases de las dos hebras'],   // sin el uracilo de D.bases: a esta altura todavía no se presentó
      voz: 'Recuerda qué base viste siempre frente a la adenina.',
      opciones: [
        { id: 'c', texto: 'El 20 %', correcta: true },
        { id: 'igual', texto: 'El 30 %', error: 'QM-CHARGAFF', siFuera: 'Es cierto que hay otra base con 30 %: la timina, que es la pareja de la adenina. La guanina se aparea con la citosina, y entre las dos se reparten lo que sobra.' },
        { id: 'resto', texto: 'El 70 %', error: 'QM-CHARGAFF', siFuera: 'Es cierto que al quitar la adenina queda un 70 %. Pero ese resto no es todo de la guanina: ahí están también la timina y la citosina.' },
        { id: 'entero', texto: 'El 40 %', error: 'QM-CHARGAFF', siFuera: 'Es cierto que la adenina y la timina suman 60 % y que queda un 40 %. Ese resto es de la guanina y la citosina juntas, y a cada una le toca la mitad.' },
      ],
      dibujo: (() => { const p = dobleHebra(['A', 'G'], undefined, { paso: 2.6 }); p.textos = [{ x: 0, y: -1.75, t: '30 %' }, { x: 0, y: 1.75, t: '?' }, { x: 2.6, y: -1.75, t: '?' }, { x: 2.6, y: 1.75, t: '?' }]; return mol(Object.assign(p, { escala: 36, alto: 190 })); })(),
      revelar: (() => { const p = dobleHebra(['A', 'G'], undefined, { paso: 2.6 }); p.textos = [{ x: 0, y: -1.75, t: '30 %' }, { x: 0, y: 1.75, t: '30 %' }, { x: 2.6, y: -1.75, t: '20 %' }, { x: 2.6, y: 1.75, t: '20 %' }]; return mol(Object.assign(p, { escala: 36, alto: 190 })); })(),
      coincide: 'Coincide: A y T suman 60 %, y el 40 % que queda se reparte entre G y C.',
      noCoincide: 'Cada A tiene una T enfrente, así que T también es 30 %. Queda 40 % para G y C, mitad para cada una.',
    },
    mira: {
      haz: ['Une el que sigue', 'Pon la otra hebra', 'Cuenta las parejas', 'Enrosca las dos hebras', 'Cambia de azúcar', 'Cambia T por U'],
      datos: (() => {
        const at = (id, t, x, y, desde, hasta) => ({ id, t, x, y, desde, hasta });
        // La hebra baja en columna: fosfato, azúcar, fosfato, azúcar. Cada base sale a la derecha de su azúcar.
        const nuc = { atomos: [at('f1', 'fosfato', 0, -1.9, 1, 2), at('s1', 'azúcar', 0, -0.65, 1, 2), at('b1', 'base', 2.3, -0.65, 1, 2), at('f2', 'fosfato', 0, 0.6, 2, 2), at('s2', 'azúcar', 0, 1.85, 2, 2), at('b2', 'base', 2.3, 1.85, 2, 2)],
          enlaces: [{ a: 'f1', b: 's1', orden: 1, desde: 1, hasta: 2 }, { a: 's1', b: 'b1', orden: 1, desde: 1, hasta: 2 }, { a: 's1', b: 'f2', orden: 1, color: 'd', desde: 2, hasta: 2 }, { a: 'f2', b: 's2', orden: 1, color: 'd', desde: 2, hasta: 2 }, { a: 's2', b: 'b2', orden: 1, desde: 2, hasta: 2 }],
          textos: [{ x: -0.55, y: -1.27, t: '5′', desde: 2, hasta: 2 }, { x: -0.55, y: -0.02, t: '3′', desde: 2, hasta: 2 }, { x: -0.55, y: 1.23, t: '5′', desde: 2, hasta: 2 }, { x: 1.15, y: 2.75, t: 'en verde: enlace fosfodiéster', color: 'd', desde: 2, hasta: 2 }] };
        const par = centrar(dobleHebra(['A', 'G', 'T', 'C', 'G', 'A'], undefined, { pref: 'p', paso: 1.0, desde: 3, hasta: 5 }));
        // Las dos hebras son antiparalelas: al nombrar la complementaria (paso 5) se rotulan sus cuatro extremos.
        par.textos = [[-3.2, -0.85, '5′'], [3.2, -0.85, '3′'], [-3.2, 0.85, '3′'], [3.2, 0.85, '5′']].map(([x, y, t]) => ({ x, y, t, desde: 5, hasta: 5 }));
        const arn = centrar(cadena(['A', 'U', 'G', 'C', 'U', 'A'], { aguas: false, pref: 'r', paso: 1.0, desde: 6 }));
        arn.textos = [{ x: 0, y: 1.1, t: 'ARN: una hebra, con U', desde: 6 }];
        return mol(Object.assign(juntar(centrar(nuc), par, arn), { escala: 34, alto: 230 })).datos;
      })(),
      voz: 'Vamos de la pieza a la doble hebra.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un nucleótido tiene tres partes: un fosfato, un azúcar de cinco carbonos y una base. Los carbonos del azúcar se numeran de 1′ a 5′ (5′ se lee «cinco prima»).', ecuacion: ['fosfato + azúcar + base'] },
        { estado: { corte: 2 }, texto: 'El fosfato une el carbono 3′ de un azúcar con el carbono 5′ del siguiente. Esa unión se llama enlace fosfodiéster y es la que arma cada hebra.', ecuacion: ['azúcar 3′ – fosfato – 5′ azúcar'] },
        { estado: { corte: 3 }, texto: 'Entre las dos hebras, la adenina queda siempre frente a la timina, con dos puentes de hidrógeno, y la guanina frente a la citosina, con tres.', ecuacion: ['A–T: 2 puentes   ·   G–C: 3 puentes'] },
        { estado: { corte: 4 }, texto: 'Cada A tiene una T enfrente: en la doble hebra hay tanta A como T, y tanta G como C. Con 30 % de A, a G y a C les toca 20 %.', ecuacion: ['30 + 30 + 20 + 20 = 100'] },
        { estado: { corte: 5 }, texto: 'Así, una hebra basta para escribir la otra, su hebra complementaria. Cada una tiene un extremo 5′ y otro 3′, según el carbono que queda libre, y van en sentidos opuestos, enrolladas en doble hélice.', ecuacion: ['5′ A–G–T 3′ frente a 3′ T–C–A 5′'] },
        { estado: { corte: 6 }, texto: 'El azúcar del ADN es la desoxirribosa y el del ARN, la ribosa. Se distinguen en el carbono 2′: la ribosa tiene ahí un OH y la desoxirribosa, solo un H.', ecuacion: ['desoxirribosa: C₅H₁₀O₄', '   ·   ', 'ribosa: C₅H₁₀O₅'] },
        { estado: { corte: 6 }, texto: 'Además, el ARN lleva uracilo (U) en lugar de timina y suele tener una sola hebra. Frente a una A del ADN, el ARN pone una U.', ecuacion: ['ARN: A, U, G y C'] },
      ],
    },
    regla: {
      texto: 'En el ADN de doble hebra, la adenina se aparea con la timina mediante dos puentes de hidrógeno y la guanina con la citosina mediante tres. Por eso hay tanta A como T y tanta G como C. El ARN lleva ribosa y uracilo en lugar de desoxirribosa y timina, y suele tener una sola hebra.',
      ecuacion: ['%A = %T', '   ·   ', '%G = %C', '   ·   ', { llave: ['2 · (A–T) + 3 · (G–C)'], nota: 'puentes de hidrógeno' }],
      condicion: 'el ADN es de doble hebra y se cuentan las bases de las dos hebras juntas. En una hebra sola, o en un ARN de una hebra, cada base puede estar en una cantidad distinta de la de su pareja.',
      voz: 'Con una base conocida, las otras tres se despejan.',
    },
    mundo: {
      hecho: 'Cada bacteria tiene su propio porcentaje de G y C',
      parrafos: [
        'Cuando se lee el ADN completo de un ser vivo, uno de los primeros datos que se informa es su contenido de GC: el porcentaje de sus bases que es guanina o citosina. Dos estudios hechos en el Perú lo muestran: en cepas de la bacteria Mycobacterium tuberculosis fue 65,6 %, y en cepas de Escherichia coli aisladas en Lima, 50,4 %.',
        'Un contenido de GC más alto quiere decir que hay más pares G–C, con tres puentes de hidrógeno cada uno, y menos pares A–T, con dos.',
      ],
      figura: (() => { const p = dobleHebra(['G', 'A'], undefined, { paso: 3.0 }); p.textos = [{ x: 0, y: 1.8, t: '3 puentes' }, { x: 3.0, y: 1.8, t: '2 puentes' }]; return mol(Object.assign(p, { escala: 34, alto: 180 })); })(),
      pregunta: {
        texto: 'En el ADN que tiene 65,6 % de GC, ¿qué porcentaje de las bases es adenina?',
        opciones: [
          { id: 'c', texto: '17,2 %', correcta: true },
          { id: 'resto', texto: '34,4 %', error: 'QM-CHARGAFF', siFuera: 'Es cierto que al quitar G y C queda 34,4 %. Ese resto es de la adenina y la timina juntas, y como hay tanta de una como de la otra, a la adenina le toca la mitad.' },
          { id: 'mitad', texto: '32,8 %', error: 'QM-CHARGAFF', siFuera: 'Es cierto que hay que partir en dos. Pero la mitad de 65,6 % es la guanina, o la citosina. La adenina sale de lo que queda al quitar G y C.' },
        ],
        porque: 'G y C suman 65,6 %, así que A y T suman 100 − 65,6 = 34,4 %. Como hay tanta A como T, cada una es la mitad: 34,4 ÷ 2 = 17,2 %.',
      },
      fuente: 'Rev Peru Med Exp Salud Publica 33(2), 2016, y 37(4), 2020: contenido de GC de cepas peruanas de M. tuberculosis y de E. coli.',
    },
    ejemplos: EJEMPLOS_NUC,
    resuelve: { generar: s => resolverDesde(de('acidos-nucleicos'), s) },
    ahoraTu: { voz: 'Empieza por la pareja de la base que te dan.', generar: s => desdeGenerador(de('acidos-nucleicos'), s) },
  };

  // ---------- Idea 6 (era la 4): vitaminas: se disuelven en grasa o en agua ----------
  // Cambia: la vitamina · Permanece: las dos capas (aceite y agua) · Progresa: de la estructura (cadena larga o
  // varios OH) a dónde se disuelve · Se reserva: una molécula larga con un solo OH (vitamina E) · Debe verse: en qué capa cae.
  const VIT = {
    A: ['A', 'lipo'], D: ['D', 'lipo'], E: ['E', 'lipo'], K: ['K', 'lipo'],
    C: ['C', 'hidro'], B1: ['B₁', 'hidro'], B2: ['B₂', 'hidro'], B9: ['B₉ (ácido fólico)', 'hidro'], B12: ['B₁₂', 'hidro'],
  };
  const columnas = {
    columnas: [
      { titulo: 'Capa de aceite', nodos: [{ texto: 'A, D, E y K' }, { texto: 'muchos carbonos con solo H', desde: 1 }, { texto: 'vitamina A: 20 carbonos, 1 OH', desde: 2 }] },
      { titulo: 'Capa de agua', color: 'h', nodos: [{ texto: 'C y grupo B' }, { texto: 'varios grupos polares, como OH', desde: 1 }, { texto: 'vitamina C: 6 carbonos, 4 OH', desde: 2 }] },
    ],
  };
  // Animación del juego: la vitamina se agita con aceite y agua y se deja en reposo (modelo cualitativo, cámara lenta).
  // Ocho moléculas empiezan repartidas, cuatro en cada capa; las cuatro de la capa que no la disuelve cruzan, una por
  // una (cada una en 1 s, desde 0,6 + 1,6·m s), a la capa que sí: «lo parecido disuelve a lo parecido». Todas cruzan
  // porque estas vitaminas son mucho más solubles en una fase que en la otra; el ritmo es ilustrativo, no medido.
  // Las dos capas van lado a lado (la pieza pone las cajas en fila); los títulos dicen cuál es cuál.
  const PP = () => Kit.piezas['quim-particulas'];
  const SITIOS = [[0.2, 0.18], [0.72, 0.3], [0.36, 0.52], [0.78, 0.76], [0.16, 0.84], [0.56, 0.12], [0.5, 0.7], [0.86, 0.5]];
  const cruce = (t, m) => (t === undefined ? 1 : suave((t - 0.6 - 1.6 * m) / 1.0));
  function reparto(k, t) {
    const destino = VIT[k][1] === 'lipo' ? 0 : 1, cajas = [{ titulo: 'Capa de aceite', forma: 'caja', particulas: [] }, { titulo: 'Capa de agua', forma: 'caja', particulas: [] }];
    const base = { atomos: { V: { estilo: 'lleno', r: 6 }, ac: { estilo: 'hueco', r: 3 }, ag: { color: 'h', estilo: 'hueco', r: 3 } }, especies: { vit: [['V', 0, 0]] }, alto: 150, separacion: 22, cajas };
    const g = PP().geometria(base), r0 = PP().region(cajas[0], g, 0), r1 = PP().region(cajas[1], g, 1);
    // Posición absoluta del sitio j en la caja c, llevada a coordenadas de la caja 0 (todas las vitaminas van en ella).
    const en = (c, [u, v]) => { const r = c ? r1 : r0; return [(r.x + r.w * u - r0.x) / r0.w, (r.y + r.h * v - r0.y) / r0.h]; };
    let m = 0, llegaron = 0;
    for (let j = 0; j < 8; j++) {
      const desde = j % 2;
      let x, y;
      if (desde === destino) { [x, y] = en(desde, SITIOS[j]); llegaron++; }
      else {
        const p = cruce(t, m++), a = en(desde, SITIOS[j]), b = en(destino, SITIOS[(j + 3) % 8]);
        x = a[0] + (b[0] - a[0]) * p; y = a[1] + (b[1] - a[1]) * p - 0.25 * Math.sin(Math.PI * p);
        if (p >= 0.5) llegaron++;
      }
      cajas[0].particulas.push({ e: 'vit', n: 1, x, y });
    }
    cajas[0].particulas.push({ e: 'ac', n: 12 }); cajas[1].particulas.push({ e: 'ag', n: 12 });
    const enAgua = destino ? llegaron : 8 - llegaron;
    return { llegaron, enAgua, dib: { datos: Object.assign(base, { agita: t === undefined ? undefined : t, agitaAmp: 1.5,
      alt: `Vitamina ${VIT[k][0]} agitada con aceite y agua: ${8 - enAgua} de 8 moléculas están en la capa de aceite y ${enAgua} en la de agua.` }), estado: {} } };
  }
  const E = MP.ENERGIA, VM = MP.VITAMINA;
  const EJEMPLOS_VIT = [
    ej(1, 'La vitamina del limón', 'El limón tiene vitamina C. ¿Es liposoluble o hidrosoluble?', [D.solub], ['Las liposolubles son solo cuatro: A, D, E y K. La C no está entre ellas.'], 'Es hidrosoluble.'),
    ej(1, 'Dos entre cuatro', 'De las vitaminas A, B₁, C y D, ¿cuáles se disuelven en aceite?', [D.solub], ['La A y la D son dos de las cuatro liposolubles. La C y la B₁ se disuelven en agua.'], 'La A y la D.'),
    ej(1, 'Diez gramos de grasa', '¿Cuánta energía aportan 10 g de grasa?', [D.energia], [['Multiplico los gramos por la energía de cada gramo de grasa.', '10 · 37 = 370 kJ']], '370 kJ'),
    ej(1, 'Lo que suma una vitamina', 'Una fruta trae 12 g de carbohidratos y un poco de vitamina C, sin grasas ni proteínas. ¿Cuánta energía aporta?', [D.energia], [['La vitamina no es fuente de energía. Solo cuentan los carbohidratos.', '12 · 17 = 204 kJ']], '204 kJ'),
    ej(1, 'Carbonos por cada OH', 'El colecalciferol, o vitamina D₃, tiene 27 carbonos y un grupo OH. El ácido ascórbico, o vitamina C, tiene 6 y cuatro. ¿Cuántos carbonos le tocan a cada OH en cada una?', ['Se divide el número de carbonos entre el de grupos OH'], [['Divido en cada molécula por separado.', '27 ÷ 1 = 27   ·   6 ÷ 4 = 1,5']], '27 en la D₃ y 1,5 en la C.'),
    ej(2, 'Por su estructura', 'La piridoxina tiene 8 carbonos y tres OH; el retinol, 20 carbonos y un OH. ¿Cuál se disuelve mejor en agua?', [D.polar], [['Los OH atraen al agua. En la piridoxina le tocan menos carbonos a cada uno.', '8 ÷ 3 ≈ 2,67   ·   20 ÷ 1 = 20']], 'La piridoxina.'),
    ej(2, 'La energía de una porción', 'Una porción tiene 20 g de carbohidratos, 5 g de proteínas y 2 g de grasas. ¿Cuánta energía aporta?', [D.energia], [['Cada nutriente aporta sus gramos por su energía por gramo.', '20 · 17 + 5 · 17 + 2 · 37 = 499 kJ']], '499 kJ'),
    ej(2, 'Menos gramos, más energía', 'Un alimento tiene 12 g de proteínas y 10 g de grasas. ¿Cuál de los dos aporta más energía?', [D.energia], [['Hay más gramos de proteínas, pero cada gramo de grasa da más del doble.', '12 · 17 = 204 kJ   ·   10 · 37 = 370 kJ']], 'Las grasas.'),
    ej(2, 'Separar una mezcla', 'Una mezcla de vitaminas B₆, C, E y K se agita con aceite y agua, y se deja reposar. ¿Qué vitaminas quedan en cada capa?', [D.solub], ['La E y la K son liposolubles y se van al aceite. La C y la B₆ son hidrosolubles y se quedan en el agua.'], 'E y K en el aceite; C y B₆ en el agua.'),
    ej(2, 'Cuánta grasa hay', 'Un alimento aporta 710 kJ. Tiene 20 g de carbohidratos, algo de grasa y nada de proteínas. ¿Cuántos gramos de grasa tiene?', [D.energia], [['Quito la energía de los carbohidratos. Lo que queda viene de la grasa.', '(710 − 20 · 17) ÷ 37 = 10 g']], '10 g de grasa'),
    ej3('Hacia el aceite', '¿Cuál de estas moléculas se disuelve mejor en aceite?', [D.polar], [['Busco la que tiene más carbonos por cada OH.', '27 ÷ 1 = 27']],
      '27 carbonos y 1 OH', [['8 carbonos y 3 OH', 'tiene menos de 3 carbonos por OH'], ['6 carbonos y 4 OH', 'tiene 1,5 carbonos por OH'], ['17 carbonos y 4 OH', 'tiene unos 4 carbonos por OH'], ['6 carbonos y 5 OH', 'tiene 1,2 carbonos por OH']], 'C'),
    ej3('Una etiqueta completa', 'Un alimento trae 30 g de carbohidratos, 10 g de proteínas, 8 g de grasas y 60 mg de vitamina C. ¿Cuánta energía aporta?', [D.energia], [['La vitamina C no suma energía. Los otros tres, sí.', '30 · 17 + 10 · 17 + 8 · 37 = 976 kJ']],
      '976 kJ', [['816 kJ', 'usa 17 kJ también para la grasa'], ['1 776 kJ', 'usa 37 kJ para los tres'], ['680 kJ', 'olvida la grasa'], ['1 996 kJ', 'cuenta la vitamina como si diera energía']], 'A'),
    ej3('Tres afirmaciones', 'I. La vitamina K es hidrosoluble. II. La vitamina C se disuelve mejor en agua que la A. III. Un gramo de grasa da más energía que uno de proteína. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', ['Vitamina A: 20 carbonos y un OH; vitamina C: 6 carbonos y cuatro OH', D.polar, D.energia], ['La K es una de las cuatro liposolubles: I es falsa. A cada OH de la C le tocan menos carbonos: II es verdadera. 37 kJ es más que 17: III es verdadera.'],
      'FVV', [['VVV', 'pone la K entre las hidrosolubles'], ['VVF', 'falla con la K y con la energía de la grasa'], ['FVF', 'olvida que la grasa da más por gramo'], ['FFV', 'no compara los OH con los carbonos']], 'E'),
    ej3('Cambiar grasa por carbohidratos', 'En una receta se cambian 10 g de grasa por 10 g de carbohidratos. ¿Qué pasa con la energía total?', [D.energia], [['Se van 370 kJ y entran 170 kJ.', '170 − 370 = −200 kJ']],
      'Baja 200 kJ', [['No cambia', 'mira solo los gramos, que son los mismos'], ['Sube 200 kJ', 'invierte la resta'], ['Baja 370 kJ', 'quita la grasa y no suma los carbohidratos'], ['Baja 170 kJ', 'usa solo la energía de los carbohidratos']], 'B'),
    ej3('Solo liposolubles', '¿Qué lista tiene únicamente vitaminas liposolubles?', [D.solub], ['Las liposolubles son A, D, E y K. La D es la única lista que no mezcla otra.'],
      'A, E y K', [['A, C y D', 'incluye la C'], ['B₁, D y E', 'incluye la B₁'], ['C, B₂ y B₁₂', 'no tiene ninguna liposoluble'], ['D, K y B₆', 'incluye la B₆']], 'D'),
  ];
  const vitaminas = {
    id: 'vitaminas-solubilidad',
    // Cierre del 23 dic (lector en frío): la idea enseña dos cosas, dónde se disuelve cada vitamina y qué nutrientes dan
    // la energía. El título y la pregunta anuncian las dos, sin decir qué parte de la molécula decide (eso se predice).
    titulo: 'Vitaminas: solubilidad y energía',
    pregunta: '¿Dónde se disuelve cada vitamina, y de qué nutrientes sale la energía de un alimento?',
    aprendizaje: 'Con muchos carbonos y pocos OH, una vitamina se disuelve en grasa; con varios grupos polares, en agua. Ninguna es fuente de energía.',
    actividad: 'agitar cuatro vitaminas con aceite y agua y ver en qué capa terminan sus moléculas.',
    temas: ['Vitaminas'],
    pieza: 'quim-cadena',
    // Lee: qué es una vitamina y las dos palabras de la idea. No dice qué parte de la molécula decide (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Qué son', texto: 'Las vitaminas son moléculas orgánicas que los seres vivos necesitan en cantidades muy pequeñas. Se nombran con letras: A, C, D, E, K y las del grupo B, que son varias y llevan un número.' },
        { titulo: '¿Agua o aceite?', texto: 'Algunas sustancias se mezclan con el agua y otras con el aceite, que flota sobre ella sin mezclarse. Una vitamina que se disuelve en grasa se llama liposoluble. La que se disuelve en agua se llama hidrosoluble.' },
        { titulo: 'Dos partes de una molécula', texto: 'Una molécula grande puede tener partes distintas. Un grupo OH es polar: tiene un lado con algo de carga negativa y otro con algo de positiva, igual que el agua, y por eso se atraen. Una fila de carbonos con solo H casi no es polar, como el aceite.' },
      ],
    },
    juega: {
      consigna: 'La vitamina se agitó con aceite y agua. Al reposar, cada molécula pasa a la capa que la disuelve. Compara las cuatro vitaminas.',
      mision: { texto: 'Encuentra una vitamina cuyas 8 moléculas terminen en la capa de agua.', logrado: v => reparto(v.k, v.t).enAgua === 8, bien: 'Listo: esa vitamina es hidrosoluble.', pista: 'Cambia de vitamina y espera. Cuenta los puntos llenos de cada caja.' },
      leyenda: [{ s: '●', t: 'una molécula de la vitamina' }, { s: '○', t: 'aceite, en la caja de la izquierda' }, { s: { v: 'c-h', t: '○' }, t: 'agua, en la caja de la derecha' }],
      voz: 'Mira qué vitaminas terminan en la misma capa.',
      pieza: 'quim-particulas',
      controles: [{ id: 'k', etiqueta: 'Vitamina', opciones: ['A', 'D', 'C', 'B12'].map(k => ({ valor: k, texto: VIT[k][0] })) },
        { id: 't', etiqueta: 'tiempo', min: 0, max: 8, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } }],
      dibujo: val => reparto(val.k, val.t).dib,
      // Sin arrastre, a propósito: llevar la vitamina a su capa sería responder con el gesto la pregunta de «Ahora
      // tú». Aquí las moléculas van solas y el alumno lee por qué. Las columnas de «Mira» dicen la razón.
      lectura: val => { const x = reparto(val.k, val.t); return [`${f(val.t, 1)} s · vitamina ${VIT[val.k][0]}: ${8 - x.enAgua} en aceite, `, { v: 'c-h', t: `${x.enAgua} en agua` }]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'La vitamina E tiene 29 carbonos, casi todos con solo H, y un único grupo OH. Se agita con aceite y agua y se deja reposar. ¿Dónde queda?',
      datos: ['Punto lleno: una molécula de vitamina E', 'OH: grupo polar, como el agua', 'Carbonos con solo H: parte casi sin polaridad, como el aceite'],
      voz: 'Mira cuál de sus partes es más grande.',
      pieza: 'quim-particulas',
      opciones: [
        { id: 'c', texto: 'Casi toda en el aceite, porque tiene 29 carbonos', correcta: true },
        { id: 'igual', texto: 'Mitad y mitad, porque tiene las dos partes', error: 'QM-SOLUBLE', siFuera: 'Es cierto que tiene las dos partes, pero no pesan igual: hay un OH para 29 carbonos. La parte grande decide.' },
        { id: 'mas', texto: 'Casi toda en el agua, porque tiene un OH', error: 'QM-SOLUBLE', siFuera: 'Es cierto que el OH atrae al agua. Uno solo no alcanza para arrastrar 29 carbonos que casi no la atraen.' },
      ],
      dibujo: reparto('E', 0).dib,
      revelar: reparto('E').dib,
      coincide: 'Coincide: los 29 carbonos deciden, y la vitamina E se va al aceite.',
      noCoincide: 'La parte grande decide: con 29 carbonos y un solo OH, se va al aceite.',
    },
    mira: {
      haz: ['Mira de qué están hechas', 'Cuenta los OH', 'Piensa en la energía'],
      datos: columnas,
      voz: 'Leamos las dos columnas de arriba abajo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las vitaminas forman dos grupos. A, D, E y K se disuelven en grasa; la C y las del grupo B, en agua.' },
        { estado: { corte: 1 }, texto: 'Las primeras son casi todas carbonos con solo H. Las segundas tienen varios grupos polares, como OH, que atraen al agua.' },
        { estado: { corte: 2 }, texto: 'Para comparar, divide los carbonos entre los OH. En la A le tocan 20 a su único OH; en la C, mucho menos.', ecuacion: ['20 ÷ 1 = 20   ·   6 ÷ 4 = 1,5'] },
        { estado: { corte: 2 }, texto: 'Además de saber dónde se disuelven, hay que saber qué no hacen: ninguna vitamina es fuente de energía. La energía de un alimento viene de tres nutrientes, y cada gramo aporta:', ecuacion: [`carbohidratos ${E.ch}, proteínas ${E.pr}, grasas ${E.gr} kJ`] },
      ],
    },
    regla: {
      texto: 'Decide la parte más grande de la molécula. Con muchos carbonos y pocos OH, la vitamina se disuelve en grasa: A, D, E y K. Con varios grupos polares, en agua: la C y las del grupo B. Además, ninguna vitamina es fuente de energía: la energía de un alimento se calcula con sus carbohidratos, proteínas y grasas.',
      // Segunda auditoría (23 dic): la ecuación sumaba los tres valores por gramo (17 + 17 + 37), que no es la energía de nada.
      ecuacion: ['energía = ', { llave: [`${E.ch} · g`], nota: 'carbohidratos' }, '  +  ', { llave: [`${E.pr} · g`], nota: 'proteínas' }, '  +  ', { llave: [`${E.gr} · g`], nota: 'grasas' }, ' kJ'],
      condicion: 'los carbonos por cada OH son muy distintos entre las moléculas que comparas; si se parecen, la cuenta no alcanza para decidir. En la energía, g son los gramos de cada nutriente. Son valores promedio, los de las etiquetas.',
      voz: 'Compara las dos partes: carbonos y grupos polares.',
    },
    mundo: {
      hecho: 'La vitamina C del camu camu viaja en su jugo',
      parrafos: [
        'El camu camu es una fruta de la selva peruana. Su pulpa puede llegar a tener 3 g de vitamina C por cada 100 g, casi 30 veces lo que tiene la pulpa de la naranja.',
        'La pulpa del camu camu es jugosa: casi toda es agua. La vitamina C tiene seis carbonos y cuatro grupos OH, que atraen al agua, así que toda esa cantidad está disuelta en el jugo de la fruta.',
      ],
      figura: { pieza: 'quim-particulas', datos: { atomos: { V: { estilo: 'lleno', r: 6 }, ag: { color: 'h', estilo: 'hueco', r: 3 } }, especies: { vit: [['V', 0, 0]] }, alto: 150, cajas: [{ titulo: 'Jugo: ● vitamina C, ○ agua', forma: 'caja', particulas: [{ e: 'vit', n: 5 }, { e: 'ag', n: 26 }] }],
        alt: 'Un vaso de jugo con moléculas de vitamina C, llenas, repartidas entre moléculas de agua, huecas.' }, estado: {} },
      pregunta: {
        texto: 'El β-caroteno de la zanahoria tiene 40 carbonos y ningún OH. Si agitas jugo de zanahoria con aceite y lo dejas reposar, ¿a qué capa pasa?',
        opciones: [
          { id: 'c', texto: 'A la de aceite', correcta: true },
          { id: 'agua', texto: 'Se queda en el agua, como la vitamina C', error: 'QM-SOLUBLE', siFuera: 'Es cierto que las dos vienen de plantas. Pero la vitamina C tiene cuatro OH, y el β-caroteno no tiene ninguno que atraiga al agua.' },
          { id: 'ambos', texto: 'Mitad a cada una', error: 'QM-SOLUBLE', siFuera: 'Es cierto que las dos capas están ahí. Pero toda esta molécula es de carbonos con H, así que nada la sujeta al agua.' },
        ],
        porque: 'El β-caroteno tiene 40 carbonos y ningún grupo polar. Se parece al aceite en toda su molécula y ahí se disuelve.',
      },
      fuente: 'Scientia Agropecuaria 5(2), 2014, artículo sobre el camu camu: vitamina C de la pulpa, comparada con la de los cítricos.',
    },
    ejemplos: EJEMPLOS_VIT,
    resuelve: { generar: s => resolverDesde(de('vitaminas-solubilidad'), s) },
    ahoraTu: { voz: 'Mira primero qué piden: dónde se disuelve o cuánta energía.', generar: s => desdeGenerador(de('vitaminas-solubilidad'), s) },
  };

  // ---------- Idea 5: alcaloides, polifenoles y el color ----------
  // Cambia: el rasgo de estructura · Permanece: la escala y la idea de familia por estructura · Progresa: N en un
  // anillo, OH sobre anillos, dobles alternados que dan color · Se reserva: el largo de la cadena de dobles que pasa
  // de incoloro a naranja · Debe verse: el rasgo que define la familia.
  function anillo(t, sust = {}, dobles = true) {
    const atomos = [], enlaces = [];
    for (let i = 0; i < 6; i++) {
      const g = (-90 + 60 * i) * Math.PI / 180;
      atomos.push({ id: `r${i}`, t: t[i], x: 1.15 * Math.cos(g), y: 1.15 * Math.sin(g) });
      enlaces.push({ a: `r${i}`, b: `r${(i + 1) % 6}`, orden: dobles && i % 2 === 0 ? 2 : 1 });
    }
    for (const [i, s] of Object.entries(sust)) {
      const g = (-90 + 60 * i) * Math.PI / 180;
      atomos.push({ id: `s${i}`, t: s, x: 2.3 * Math.cos(g), y: 2.3 * Math.sin(g) });
      enlaces.push({ a: `r${i}`, b: `s${i}`, orden: 1 });
    }
    return { atomos, enlaces };
  }
  // Un tramo de una cadena con dobles alternados (los «…» dicen que sigue).
  function tramo(marca = true) {
    const ts = ['CH', 'CH', 'CH', 'CH', 'CH', 'CH'];
    const atomos = ts.map((t, i) => ({ id: `z${i}`, t, x: i * 1.2, y: i % 2 ? 0.6 : 0 }));
    const enlaces = ts.slice(1).map((_, i) => ({ a: `z${i}`, b: `z${i + 1}`, orden: i % 2 === 0 ? 2 : 1 }));
    return mol(Object.assign({ atomos, enlaces, escala: 38, alto: 150, textos: [{ x: -0.9, y: 0, t: '…' }, { x: 6.9, y: 0.6, t: '…' }] }, marca ? { resaltos: [{ atomos: ts.map((_, i) => `z${i}`), texto: 'dobles alternados' }] } : {}));
  }
  // La fórmula de una cadena de C e H con dobles, dibujada en zigzag («CH₂=CH–CH=CH₂»).
  function zigzag(s) {
    const ts = s.split(/[–=]/), en = s.match(/[–=]/g) || [];
    return mol({ atomos: ts.map((t, i) => ({ id: `z${i}`, t, x: i * 1.3, y: i % 2 ? 0.7 : 0 })), enlaces: en.map((e, i) => ({ a: `z${i}`, b: `z${i + 1}`, orden: e === '=' ? 2 : 1 })), escala: Math.min(38, 250 / (1.3 * Math.max(1, ts.length - 1))), alto: 120 });
  }
  // Longitud de onda absorbida contra número de dobles alternados: solo los puntos medidos (no se interpola).
  const ABS = [[1, 171, 'eteno'], [2, 217, 'butadieno'], [3, 258, 'hexatrieno'], [11, 455, 'β-caroteno']];
  const ejesAbs = (puntos, extra = {}) => ({ datos: Object.assign({
    x: { min: 0, max: 12, paso: 1, cada: 2, nombre: 'dobles alternados', decimales: 0 },
    y: { min: 0, max: 700, paso: 100, cada: 2, nombre: 'λ', unidad: 'nm', decimales: 0 },
    areas: [{ puntos: [[0, 400], [12, 400], [12, 700], [0, 700]], cerrada: true }],
    curvas: [{ puntos: [[0.6, 560]], rotulo: 'luz visible (400–700 nm)', en: [0.6, 560] }],   // solo el rótulo de la franja
    puntos,
    alt: 'Longitud de onda que absorbe cada molécula contra su número de dobles enlaces alternados; la franja de arriba, desde 400 nm, es la luz visible.',
  }, extra), estado: {} });
  const RASGO = {
    alcaloide: { fig: () => mol(Object.assign(anillo(['CH', 'CH', 'CH', 'N', 'CH', 'CH']), { escala: 40, alto: 200, resaltos: [{ atomos: ['r3'], texto: 'N en el anillo' }] })), lee: 'Alcaloide (cafeína, quinina): N dentro de un anillo.' },
    polifenol: { fig: () => mol(Object.assign(anillo(['CH', 'CH', 'CH', 'C', 'C', 'CH'], { 3: 'OH', 4: 'OH' }), { escala: 36, alto: 220, resaltos: [{ atomos: ['s3', 's4'], texto: 'varios OH' }] })), lee: 'Polifenol (té, maíz morado): varios OH en anillos aromáticos.' },
    colorante: { fig: () => tramo(), lee: 'Carotenoide (achiote, zanahoria): dobles alternados; se ven 3.' },
  };
  // Animación del juego: la molécula gira sola en el plano (15 s por vuelta). Afirmación de la pieza: la orientación en
  // el papel no cambia la molécula; el rasgo resaltado sigue ahí en cualquier giro. Gira alrededor del centro de sus
  // átomos; los rótulos quedan derechos. Alto fijo de 250 px para que quepa la cadena del carotenoide parada.
  const girar = (dib, g) => {
    if (g === undefined) return dib;
    const d = dib.datos, a = g * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    const cx = d.atomos.reduce((x, q) => x + q.x, 0) / d.atomos.length, cy = d.atomos.reduce((x, q) => x + q.y, 0) / d.atomos.length;
    const rot = q => Object.assign({}, q, { x: cx + (q.x - cx) * c - (q.y - cy) * sn, y: cy + (q.x - cx) * sn + (q.y - cy) * c });
    // El nombre del rasgo no va bajo su marco (al girar caería sobre el anillo): va afuera, en la dirección del rasgo
    // desde el centro, y gira con la molécula. El de la cadena de dobles no gira: va fijo, abajo.
    const lejos = Math.max(...d.atomos.map(q => Math.hypot(q.x - cx, q.y - cy)));
    const toda = r => r.atomos.length === d.atomos.length;
    const nombres = (d.resaltos || []).filter(r => r.texto && !toda(r)).map(r => {
      const as = d.atomos.filter(q => r.atomos.includes(q.id)), mx = as.reduce((x, q) => x + q.x, 0) / as.length - cx, my = as.reduce((x, q) => x + q.y, 0) / as.length - cy, L = Math.hypot(mx, my) || 1;
      // El rótulo se centra en su punto: hacia los lados se aleja además medio ancho (unos 0,26 por letra), para que
      // no caiga sobre el marco del rasgo cuando el giro lo deja a la izquierda o a la derecha.
      const medio = 0.26 * r.texto.length / 2, k = Math.cos(a), s = Math.sin(a), ux = (mx * k - my * s) / L;
      const dx = ux * medio * k, dy = -ux * medio * s;   // medio ancho en la dirección del rasgo ya girado, escrito antes del giro
      return { x: cx + mx / L * (lejos + 1.1) + dx, y: cy + my / L * (lejos + 1.1) + dy, t: r.texto, color: r.color, peso: 700 };
    });
    const resaltos = (d.resaltos || []).filter(r => !toda(r)).map(r => Object.assign({}, r, { texto: undefined }));
    return { datos: Object.assign({}, d, { atomos: d.atomos.map(rot), textos: [...(d.textos || []), ...nombres].map(rot), resaltos, escala: Math.min(d.escala, 32), alto: 250 }), estado: {} };
  };
  // El anillo doble de la quinina: dos anillos aromáticos que comparten un lado, con el N en uno de ellos.
  function anilloQuinina() {
    const R = 1.1, h = R * Math.sqrt(3) / 2, at = [], en = [];
    const izq = [[0, -R], [h, -R / 2], [h, R / 2], [0, R], [-h, R / 2], [-h, -R / 2]], der = [[2 * h, -R], [3 * h, -R / 2], [3 * h, R / 2], [2 * h, R]];
    // El sustituyente del anillo sin N va en el carbono 6 de la quinolina (a5: a0 es el 5, vecino del carbono compartido a1).
    izq.forEach(([x, y], i) => at.push({ id: `a${i}`, t: i === 1 || i === 2 ? 'C' : i === 5 ? 'C' : 'CH', x, y }));
    der.forEach(([x, y], i) => at.push({ id: `b${i}`, t: ['C', 'CH', 'CH', 'N'][i], x, y }));
    const P = [['a0', 'a1', 1], ['a1', 'a2', 2], ['a2', 'a3', 1], ['a3', 'a4', 2], ['a4', 'a5', 1], ['a5', 'a0', 2], ['a1', 'b0', 1], ['b0', 'b1', 2], ['b1', 'b2', 1], ['b2', 'b3', 2], ['b3', 'a2', 1]];
    for (const [a, b, o] of P) en.push({ a, b, orden: o });
    at.push({ id: 'z', t: '…', x: 2 * h, y: -R - 1.05 }, { id: 'y', t: '…', x: -h - 0.95, y: -R / 2 - 0.55 }); en.push({ a: 'b0', b: 'z', orden: 1 }, { a: 'a5', b: 'y', orden: 1 });
    return mol({ atomos: at, enlaces: en, escala: 36, alto: 200, resaltos: [{ atomos: ['b3'], texto: 'N en un anillo' }], textos: [] });
  }
  const sinMarca = k => { const x = RASGO[k].fig(); return { datos: Object.assign({}, x.datos, { resaltos: [], escala: 32, alto: 170 }), estado: {} }; };
  const nm = x => `${x} nm`;
  const EJEMPLOS_NAT = [
    ej(1, 'La cafeína', 'La cafeína del café es una base débil con cuatro N dentro de sus dos anillos. ¿A qué familia pertenece?', [D.familias], ['Busco el rasgo de la estructura: es básica y tiene N dentro de un anillo.'], 'Es un alcaloide.'),
    ej(1, 'El rojo del tomate', 'El licopeno del tomate es una cadena larga de C e H con once dobles enlaces alternados seguidos. ¿A qué familia pertenece?', [D.familias, D.alternados], ['No tiene N ni OH. Su rasgo es la cadena larga de dobles alternados.'], 'Es un carotenoide.', tramo(false)),
    ej(1, 'Dentro o fuera de lo visible', 'Una sustancia absorbe luz de λ = 520 nm. ¿Esa luz es visible?', [D.visible], [['Comparo el valor con los límites de la luz visible.', '400 nm < 520 nm < 700 nm']], 'Sí, es luz visible.'),
    ej(1, 'Contar los dobles', '¿Cuántos dobles enlaces alternados seguidos tiene el butadieno, CH₂=CH–CH=CH₂?', [D.alternados], ['Leo la cadena de izquierda a derecha: doble, simple, doble.'], 'Tiene 2.', zigzag('CH₂=CH–CH=CH₂')),
    ej(1, 'Un solo OH', 'El fenol es un anillo aromático con un único OH. ¿Es un polifenol?', [D.familias], ['Un polifenol lleva varios OH sobre anillos aromáticos, y aquí hay uno solo.'], 'No es un polifenol.', mol(Object.assign(anillo(['CH', 'CH', 'CH', 'C', 'CH', 'CH'], { 3: 'OH' }), { escala: 32, alto: 180 }))),
    ej(2, 'El que absorbe más lejos', '¿Cuál absorbe luz de mayor λ: el butadieno, con dos dobles alternados, o el hexatrieno, con tres?', [D.alternados], [['La λ crece con el número de dobles alternados seguidos, y las medidas lo confirman.', '217 nm < 258 nm']], 'El hexatrieno.', zigzag('CH₂=CH–CH=CH–CH=CH₂')),
    ej(2, 'Un CH₂ en el medio', 'En CH₂=CH–CH₂–CH=CH₂ hay dos dobles enlaces. ¿Son alternados?', [D.alternados], ['Entre los dos dobles hay dos enlaces simples y un CH₂. La serie doble, simple, doble se corta ahí.'], 'No: cada doble queda por su lado.', zigzag('CH₂=CH–CH₂–CH=CH₂')),
    ej(2, 'La catequina del té', 'La catequina del té no tiene N. Lleva cuatro OH sobre dos anillos aromáticos y uno más en otro carbono. ¿A qué familia pertenece?', [D.familias], ['Lo que decide son los OH que están sobre anillos aromáticos, y tiene varios. El quinto no cambia la familia.'], 'Es un polifenol.', sinMarca('polifenol')),
    ej(2, 'Tiene N y no es alcaloide', 'La glicina, NH₂–CH₂–COOH, tiene un átomo de N. ¿Es un alcaloide?', [D.familias], ['Su N no está en un anillo, y la molécula es un aminoácido, una pieza de las proteínas. Tener N no basta.'], 'No: es un aminoácido.'),
    Object.assign(ej(2, 'Cuatro dobles alternados', 'El octatetraeno tiene cuatro dobles alternados seguidos y absorbe a λ = 290 nm. ¿Tiene color?', [D.visible], [['Esa luz es ultravioleta. No le quita nada a la luz que vemos.', '290 nm < 400 nm']], 'No, es incoloro.', zigzag('CH₂=CH–CH=CH–CH=CH–CH=CH₂')), { fuente: 'OpenStax, Organic Chemistry, sección 14.8.' }),
    ej3('Cinco cadenas', '¿Cuál de estas moléculas absorbe luz de mayor λ?', [D.alternados], ['Cuento la serie más larga de dobles seguidos en cada una. En la C van tres seguidos, y ninguna otra pasa de dos.'],
      'CH₂=CH–CH=CH–CH=CH₂', [['CH₂=CH₂', 'tiene un solo doble'], ['CH₂=CH–CH₂–CH=CH–CH₂–CH=CH₂', 'tiene tres dobles, todos separados por un CH₂'], ['CH₂=CH–CH=CH₂', 'tiene dos dobles seguidos'], ['CH₂=CH–CH₂–CH=CH–CH=CH₂', 'tiene tres dobles, pero solo dos van seguidos']], 'C'),
    ej3('Cuál es un polifenol', '¿Cuál de estas descripciones corresponde a un polifenol?', [D.familias], ['Busco varios OH y, además, que estén sobre anillos aromáticos. Las dos condiciones se cumplen solo en la A.'],
      'Tres OH sobre dos anillos aromáticos', [['Cinco OH y ningún anillo aromático', 'describe a un azúcar, como la glucosa'], ['Un OH sobre un anillo aromático', 'tiene un solo OH'], ['N en un anillo y carácter básico', 'describe a un alcaloide'], ['Once dobles alternados en una cadena', 'describe a un carotenoide']], 'A'),
    ej3('Tres afirmaciones', 'I. La luz de 455 nm es visible. II. Toda sustancia natural con N es un alcaloide. III. Un CH₂ entre dos dobles corta la serie alternada. ¿Cuál es la secuencia de verdadero (V) y falso (F)?', [D.visible, D.familias], ['455 está entre 400 y 700: I es verdadera. Los aminoácidos tienen N y no son alcaloides: II es falsa. Con un CH₂ en medio ya no hay doble, simple, doble: III es verdadera.'],
      'VFV', [['VVV', 'cree que basta con tener N'], ['FVV', 'saca 455 nm de la luz visible y cree que basta con tener N'], ['VFF', 'no ve el corte que hace el CH₂'], ['FFV', 'saca 455 nm de la luz visible']], 'E'),
    ej3('La única incolora', 'Cinco sustancias absorben, como máximo, las longitudes de onda que se indican. ¿Cuál es incolora?', [D.visible], [['La incolora no absorbe nada de luz visible: su valor máximo está por debajo de 400 nm.', '330 nm < 400 nm']],
      nm(330), [[nm(430), 'está dentro de la luz visible'], [nm(500), 'pasa de 400 nm'], [nm(620), 'queda entre 400 y 700 nm'], [nm(470), 'supera los 400 nm']], 'B'),
    ej3('Ordenar tres moléculas', 'X tiene un doble enlace; Y, tres dobles alternados seguidos; Z, tres dobles: dos van seguidos y el tercero queda separado por un CH₂. ¿Cuál es el orden de menor a mayor λ?', [D.alternados], [['Solo cuentan los dobles alternados seguidos.', 'X: 1   ·   Z: 2   ·   Y: 3']],
      'X, Z, Y', [['X, Y, Z', 'pone a Z después de Y, con menos dobles seguidos'], ['Y, Z, X', 'ordena de mayor a menor'], ['Z, X, Y', 'olvida que Z tiene dos seguidos'], ['Z, Y, X', 'pone al final la molécula de un solo doble']], 'D'),
  ];
  const naturales = {
    id: 'productos-naturales',
    titulo: 'Familias por estructura, no por origen',
    pregunta: '¿Qué parte de una molécula natural decide su familia y su color?',
    aprendizaje: 'La familia sale de la estructura y no de la planta. Con muchos dobles alternados seguidos, una molécula absorbe luz visible y tiene color.',
    actividad: 'girar moléculas de tres familias y buscar el rasgo de cada una.',
    temas: ['Alcaloides y polifenoles', 'Colorantes naturales'],
    pieza: 'quim-molecula',
    // Lee: qué es un producto natural y cómo se agrupan. No dice qué molécula tiene color (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Química de las plantas', texto: 'Las plantas fabrican miles de sustancias: la cafeína del café, el rojo del achiote, el morado del maíz de la chicha morada. A estas sustancias se las llama productos naturales.' },
        { titulo: 'Familias por estructura', texto: 'Los químicos no las agrupan por la planta de donde salen. Las agrupan por un rasgo de su estructura, que puede ser un átomo, un grupo o una forma que se repite en toda la familia. Una de esas formas es el anillo aromático, como el del benceno.' },
        { titulo: 'Dobles alternados', texto: 'En una cadena de dobles alternados, los enlaces van doble, simple, doble, simple. En el dibujo, cada doble enlace se ve como dos rayas entre dos átomos.' },
        { titulo: 'Luz y color', texto: 'La luz visible tiene longitudes de onda λ de 400 a 700 nm. Si una sustancia absorbe una parte de esa luz, el resto llega al ojo y la vemos de color. La luz de menos de 400 nm es ultravioleta y no la vemos.' },
      ],
    },
    juega: {
      // Cierre del 23 dic (lector en frío): el juego no preparaba su Predice (familias frente a color). Ahora pide mirar
      // los dobles alternados del carotenoide, que es lo que la Predice relaciona después con el color; del color no dice nada.
      consigna: 'La molécula gira. Elige una familia y busca qué parte sigue igual en cada giro. En el carotenoide, cuenta sus dobles alternados.',
      mision: { texto: 'Elige la familia con varios OH sobre un anillo aromático y espera media vuelta.', logrado: v => v.k === 'polifenol' && v.g >= 180, bien: 'Listo: los OH siguen sobre el anillo. Girar el dibujo no cambia la molécula.', pista: 'Lee el rasgo de cada familia. Después espera a que el giro pase de 180°.' },
      leyenda: [{ s: 'recuadro punteado', t: 'el rasgo de la familia' }, { s: 'dos rayas', t: 'doble enlace' }, { s: '…', t: 'la cadena sigue' }],
      voz: 'Busca el rasgo de cada familia. En el carotenoide, mira cuántos dobles van seguidos.',
      controles: [{ id: 'k', etiqueta: 'Familia', opciones: [{ valor: 'alcaloide', texto: 'Alcaloide' }, { valor: 'polifenol', texto: 'Polifenol' }, { valor: 'colorante', texto: 'Carotenoide' }] },
        { id: 'g', etiqueta: 'giro', min: 0, max: 360, paso: 15, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 24 } }],
      dibujo: val => girar(RASGO[val.k].fig(), val.g),
      // Sin arrastre: las tres familias son moléculas distintas con rasgos distintos (N en anillo, OH, dobles); se
      // eligen. La mesa «Dobles alternados y color» del laboratorio sí desliza el punto por la gráfica.
      lectura: val => [`${RASGO[val.k].lee} Giro: ${f(val.g, 0)}°.`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El β-caroteno de la zanahoria tiene 11 dobles enlaces alternados seguidos; el eteno, uno solo. ¿Cuál absorbe luz visible y se ve de color?',
      datos: [D.visible],
      voz: 'Piensa en el largo de los dobles alternados.',
      opciones: [
        { id: 'c', texto: 'El β-caroteno: muchos dobles alternados', correcta: true },
        { id: 'eteno', texto: 'El eteno: el doble enlace da el color', error: 'QM-COLOR', siFuera: 'Es cierto que un doble enlace absorbe luz. Pero uno solo absorbe ultravioleta, que no vemos; hacen falta muchos alternados.' },
        { id: 'natural', texto: 'Los dos, porque son naturales', error: 'BMH14', siFuera: 'Es cierto que las plantas producen los dos. Pero el color depende de la estructura, y el eteno es incoloro.' },
      ],
      pieza: 'ejes',
      dibujo: ejesAbs([]),
      revelar: ejesAbs([{ x: 1, y: 171, rotulo: 'eteno: 171 nm' }, { x: 11, y: 455, rotulo: 'β-caroteno: 455 nm' }]),
      coincide: 'Coincide: la cadena larga de dobles alternados da color.',
      noCoincide: 'El eteno absorbe ultravioleta. El β-caroteno absorbe azul y se ve naranja.',
    },
    // Hallazgo 9: dos representaciones a propósito. El juego muestra el rasgo de estructura (quim-molecula); la
    // predicción y «Mira» pasan a la gráfica λ contra dobles alternados porque el color es una medida, no un dibujo.
    mira: {
      haz: ['Suma dobles', 'Llega hasta once'],
      pieza: 'ejes',
      // Los tres primeros puntos quedan muy juntos: su rótulo va aparte, a la derecha, en renglones que no se pisan.
      datos: (() => {
        const desde = i => (i === 0 ? 1 : i < 3 ? 2 : 3), lugar = [[1.5, 50], [2.5, 140], [3.5, 232]];   // a la derecha de cada punto, sin tocarlo
        const d = ejesAbs(ABS.map(([k, l, n], i) => Object.assign({ x: k, y: l, desde: desde(i) }, i > 2 ? { rotulo: `${n}: ${l} nm` } : {}))).datos;
        d.curvas = d.curvas.concat(lugar.map((en, i) => ({ puntos: [en], en, rotulo: `${ABS[i][2]}: ${ABS[i][1]} nm`, desde: desde(i) })));
        return d;
      })(),
      voz: 'Alarguemos la cadena de dobles alternados.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El eteno tiene un doble enlace. Absorbe luz ultravioleta, así que es incoloro.', ecuacion: ['λ = 171 nm'] },
        { estado: { corte: 2 }, texto: 'Con dos y con tres dobles alternados, la longitud de onda sube y se acerca a la luz visible.', ecuacion: ['217 nm   ·   258 nm'] },
        { estado: { corte: 3 }, texto: 'Con once, el β-caroteno ya absorbe dentro de la luz visible. Quita la parte azul y el resto se ve naranja.', ecuacion: ['λ = 455 nm'] },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q22): tener N y ser natural no basta
      // (aminoácidos y proteínas); la conjugación explica los colorantes orgánicos de aquí, no todo pigmento.
      texto: 'Un alcaloide es básico y tiene N, casi siempre en un anillo. Un polifenol tiene varios OH sobre anillos aromáticos. Un carotenoide tiene una cadena larga de dobles alternados. Cuantos más dobles alternados van seguidos, mayor es la λ que absorbe la molécula. Si entra en la luz visible, hay color.',
      ecuacion: ['color: absorbe entre ', { llave: ['400 y 700 nm'], nota: 'luz visible' }],
      condicion: 'miras la estructura y no la planta de donde sale la sustancia. Los aminoácidos tienen N y no son alcaloides. En los dobles se comparan cadenas de C e H, y un CH₂ entre dos dobles corta la serie.',
      voz: 'Primero el rasgo; el origen no clasifica.',
    },
    mundo: {
      hecho: 'El árbol nacional del Perú guarda un alcaloide',
      parrafos: [
        'La quina es el árbol nacional del Perú y crece en los bosques de montaña de los Andes. De la corteza de ese árbol se extrae una sustancia llamada quinina.',
        'La quinina es básica y tiene dos N: uno dentro de un anillo aromático y otro en un anillo distinto, que no lo es. Por ese rasgo es un alcaloide, y no por salir de una corteza.',
      ],
      figura: anilloQuinina(),
      pregunta: {
        texto: 'La quinina también tiene un OH, unido a un carbono que no es de un anillo aromático. ¿Eso la vuelve un polifenol?',
        opciones: [
          { id: 'c', texto: 'No: faltan varios OH sobre anillos aromáticos', correcta: true },
          { id: 'si', texto: 'Sí: basta con tener un OH', error: 'QM-FENOL', siFuera: 'Es cierto que un polifenol tiene OH. Pero necesita varios, y todos ellos sobre anillos aromáticos.' },
          { id: 'n', texto: 'No: un alcaloide no puede tener OH', error: 'QM-FAMILIA', siFuera: 'Es cierto que no es polifenol. Pero un alcaloide puede tener OH: la quinina es un ejemplo.' },
        ],
        porque: 'La familia se decide por el rasgo completo. Un solo OH fuera de los anillos aromáticos no forma el rasgo de los polifenoles, y el N en un anillo sí forma el de los alcaloides.',
      },
      fuente: 'Manglar 23(2), 2026, y Ecología Aplicada 18(2), 2019: la quina, árbol nacional del Perú, y la quinina de su corteza.',
    },
    ejemplos: EJEMPLOS_NAT,
    resuelve: { generar: s => resolverDesde(de('productos-naturales'), s) },
    ahoraTu: { voz: 'Busca el rasgo completo, no solo una parte.', generar: s => desdeGenerador(de('productos-naturales'), s) },
  };

  // ---------- Laboratorio ----------
  // Mesa 1: un polímero de 1 a 8 bloques (glucosas o aminoácidos), abierto o cerrado en anillo. El caso raro que la
  // idea no deja probar: en anillo hay tantas uniones como bloques (las ciclodextrinas son anillos de 6 a 8 glucosas).
  // Las masas se suman bloque por bloque y se resta 18 por unión.
  const BLOQUES = { glc: { nombre: 'glucosas', rot: () => 'Glc', M: () => GLU }, aa: { nombre: 'aminoácidos', rot: i => SEC[i % SEC.length], M: i => AA[SEC[i % SEC.length]] } };
  function polimero(val) {
    const b = BLOQUES[val.b], n = val.n, anillo = val.forma === 'anillo' && n >= 3, uniones = anillo ? n : n - 1;
    const rot = Array.from({ length: n }, (_, i) => b.rot(i)), suma = rot.reduce((acc, _, i) => acc + b.M(i), 0), masa = suma - AGUA * uniones;
    // Animación: las uniones se forman una por una con la línea de tiempo de las ideas (t). En la cadena, los bloques
    // bajan a su sitio; en el anillo, quedan en su lugar y los enlaces aparecen en orden: el último cierra la vuelta.
    const u = formadas(val.t, uniones);
    let d;
    if (anillo) {
      const R = 1.6 / (2 * Math.sin(Math.PI / n));
      const atomos = rot.map((t, i) => ({ id: `u${i}`, t, x: R * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y: R * Math.sin(2 * Math.PI * i / n - Math.PI / 2), color: 'i' }));
      const enlaces = rot.slice(0, u).map((_, i) => ({ a: `u${i}`, b: `u${(i + 1) % n}`, orden: 1, color: 'd' }));
      d = { atomos, enlaces, textos: [{ x: 0, y: 0, t: `${u} H₂O`, color: 'h' }] };
    } else d = cadenaViva(rot, val.t);
    const aviso = val.forma === 'anillo' && n < 3 ? [{ x: (n - 1) * 0.8, y: -1.1, t: 'un anillo pide 3 bloques' }] : [];
    d.textos = d.textos.concat(aviso);
    return { dib: mol(Object.assign(d, { escala: 25, alto: 230 })), n, uniones, masa, anillo, nombre: b.nombre, u, masaAhora: suma - AGUA * u };
  }
  // En la cadena, la manija va arriba del último bloque; en el anillo, 22 px hacia afuera del centro (160, 115).
  const manijaPol = val => {
    const c = polimero(val), q = sobre(c.dib, `u${c.n - 1}`, c.anillo ? 0 : -22);
    if (!c.anillo) return q;
    const vx = q.x - 160, vy = q.y - 115, L = Math.hypot(vx, vy);
    return { x: q.x + 22 * vx / L, y: q.y + 22 * vy / L };
  };
  // Mesa 2: una grasa con tres ácidos que se eligen por separado (la idea solo deja tres iguales).
  const grasaMixta = val => {
    const ks = [val.a1, val.a2, val.a3], m = GLIC + ks.reduce((x, k) => x + ACIDOS[k].M, 0) - 3 * AGUA;
    const ins = ks.filter(k => !ACIDOS[k].sat).length;
    return { ks, m, ins };
  };
  function dibujoMixta(val) {
    const { ks } = grasaMixta(val), at = [], en = [], tx = [];
    ['CH₂', 'CH', 'CH₂'].forEach((t, i) => {
      const y = i * FILA, a = ACIDOS[ks[i]];
      at.push({ id: `g${i}`, t, x: 0, y }, { id: `o${i}`, t: 'O', x: 1.15, y }, { id: `c${i}`, t: 'C', x: 2.3, y }, { id: `k${i}`, t: a.cad, x: 3.9, y }, { id: `d${i}`, t: 'O', x: 2.3, y: y - 1.1 });
      en.push({ a: `g${i}`, b: `o${i}`, orden: 1 }, { a: `o${i}`, b: `c${i}`, orden: 1, color: 'd' }, { a: `c${i}`, b: `k${i}`, orden: 1 }, { a: `c${i}`, b: `d${i}`, orden: 2 });
      if (i) en.push({ a: `g${i - 1}`, b: `g${i}`, orden: 1 });
      tx.push(a.sat ? { x: 6.5, y, t: 'saturado' } : { x: 6.5, y, t: 'doble cis' });
    });
    return mol({ atomos: at, enlaces: en, textos: tx, escala: 30, alto: 230 });
  }
  // Mesa 3: el punto se desliza por las mediciones de la gráfica λ contra dobles alternados (no se interpola).
  const puntoAbs = val => { const [k, l] = ABS.find(a => String(a[0]) === val.d); const g = Kit.piezas.ejes.geometria(ejesAbs([]).datos); return { x: g.X(k), y: g.Y(l) }; };

  // Mesa «Del alimento a su molécula» (Mesa 7, 22 dic 2026; docs/3d.md): seis alimentos y una molécula de cada uno en 3D.
  // Las posiciones y los largos salen de nucleo/biomoleculas3d.js (pieza quim-biomoleculas-3d). n cuenta la unidad que se
  // repite. No dice cuántas aguas salen, cuánto pesa la cadena ni qué hace la cocción: eso lo preguntan las Predice.
  const bio3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/biomoleculas3d.js') : self.Biomoleculas3d);
  const ALIM = {
    almidon: { boton: 'Papa', comida: 'La papa guarda almidón en sus células.', mol: 'almidón', unidad: 'glucosas', une: 'enlace glucosídico' },
    celulosa: { boton: 'Apio', comida: 'Las hebras del apio tienen celulosa.', mol: 'celulosa', unidad: 'glucosas', une: 'enlace glucosídico' },
    proteina: { boton: 'Carne', comida: 'La carne es rica en proteínas.', mol: 'proteína', unidad: 'aminoácidos', une: 'enlace peptídico' },
    saturada: { boton: 'Mantequilla', comida: 'En la mantequilla abundan las grasas saturadas.', mol: 'grasa saturada', unidad: 'carbonos', une: 'enlace éster' },
    insaturada: { boton: 'Aceite', comida: 'En el aceite de oliva abundan las grasas insaturadas.', mol: 'grasa insaturada', unidad: 'carbonos', une: 'enlace éster' },
    adn: { boton: 'Fresa', comida: 'Cada célula de la fresa guarda ADN.', mol: 'ADN', unidad: 'pares de bases', une: '' },
  };
  const LARGO = l => ({ v: 'c-f', t: `L = ${f(l, 1)} nm` });
  const b3 = val => bio3().escena(val);
  const pareja3 = (val, gs, x, y) => [x, y].includes(val.caso) && gs.some(g => g.caso === val.caso && g.n === val.n) && gs.some(g => g.caso === (val.caso === x ? y : x) && g.n === val.n);
  const mesaAlimentos = {
    id: 'alimento-3d', titulo: 'Del alimento a su molécula', pieza: 'quim-biomoleculas-3d',
    consigna: 'Elige un alimento y gira una de sus moléculas. Son maquetas simplificadas, sin todos los átomos y cada una a su escala. Se arman solas.',
    controles: [
      { id: 'caso', etiqueta: 'Alimento', opciones: Object.keys(ALIM).map(k => ({ valor: k, texto: ALIM[k].boton })), inicio: 'almidon' },
      { id: 'n', etiqueta: 'n unidades', color: 'c-i', min: 12, max: 20, paso: 2, inicio: 16, unidad: '', decimales: 0 },
      Object.assign({}, TT, { inicio: 4 }),
    ],
    dibujo: val => {
      const e = b3(val), a = ALIM[val.caso];
      const forma = { almidon: 'enrollada en hélice', celulosa: 'recta, junto a otras dos cadenas', proteina: 'plegada en hélice', saturada: 'con sus cadenas rectas', insaturada: `con cadenas que se doblan ${f(e.dobla)}° en el doble enlace`, adn: 'de dos hebras en doble hélice' }[val.caso];
      return { datos: Object.assign(e.datos, {
        rotulos: { L: `L = ${f(e.L, 1)} nm`, unidad: `${val.n} ${a.unidad}`, une: a.une, comida: a.comida },
        alt: `${a.comida} Maqueta simplificada de ${a.mol} con ${val.n} ${a.unidad}, ${forma}: mide ${f(e.L, 1)} nm.` }), estado: {} };
    },
    lectura: val => {
      const e = b3(val), a = ALIM[val.caso];
      const fin = { almidon: `${f(e.vueltas, 1)} ${f(e.vueltas, 1) === '1' ? 'vuelta' : 'vueltas'}`, celulosa: 'recta', proteina: e.a < 1 ? 'plegándose' : `${f(e.vueltas, 1)} ${f(e.vueltas, 1) === '1' ? 'vuelta' : 'vueltas'}`, saturada: 'cadenas rectas', insaturada: `se dobla ${f(e.dobla)}°`, adn: `${f(e.vueltas, 1)} ${f(e.vueltas, 1) === '1' ? 'vuelta' : 'vueltas'}` }[val.caso];
      return [`${a.mol[0].toUpperCase()}${a.mol.slice(1)}, `, { v: 'c-i', t: `${val.n} ${a.unidad}` }, ': ', LARGO(e.L), `, ${fin}`];
    },
    invitaciones: [
      { texto: 'Guarda la papa y el apio con el mismo número de glucosas. Compara sus largos.',
        logrado: (val, gs) => pareja3(val, gs, 'almidon', 'celulosa'),
        bien: 'La misma glucosa, unida de otro modo: el almidón se enrolla y la celulosa queda recta.',
        pista: 'Guarda la papa, cambia solo el alimento y guarda el apio.' },
      { texto: 'Arma un almidón que dé justo 3 vueltas.',
        logrado: val => val.caso === 'almidon' && Math.abs(b3(val).vueltas - 3) < 1e-9,
        bien: 'Cada vuelta lleva 6 glucosas: 18 glucosas dan 3 vueltas.',
        pista: 'Con 12 glucosas da 2 vueltas. ¿Cuántas glucosas lleva cada una?' },
      { texto: 'Guarda la mantequilla y el aceite con los mismos carbonos. Mira sus cadenas.',
        logrado: (val, gs) => pareja3(val, gs, 'saturada', 'insaturada'),
        bien: 'El doble enlace cis dobla la cadena: de punta a punta mide menos.',
        pista: 'Deja n igual en los dos y gira para ver las cadenas dobladas.' },
      { texto: 'Pausa la proteína mientras todavía se está plegando.',
        logrado: val => { const a = b3(val).a; return val.caso === 'proteina' && a > 0 && a < 1; },
        bien: 'Al enrollarse, la cadena se acorta, aunque tiene los mismos aminoácidos.',
        pista: 'Elige la carne y pausa cuando la lectura diga «plegándose».' },
      { texto: 'Arma un ADN de más de 6 nm, ya enrollado.',
        logrado: val => { const e = b3(val); return val.caso === 'adn' && e.a >= 1 && e.L > 6; },
        bien: 'Cada par de bases suma 0,34 nm; una vuelta lleva unos 10,5 pares.',
        pista: 'Aumenta los pares de bases y espera a que termine de girar.' },
    ],
  };

  // Mesa «Arma la hebra de enfrente» (ampliación, 24 dic): un tramo con los pares que se elijan y la hebra de abajo de ADN
  // o de ARN. Lo que la idea no deja probar: el largo del tramo y el uracilo frente a la adenina. No muestra porcentajes.
  const secMesa = val => [...Array.from({ length: val.at }, (_, i) => (i % 2 ? 'T' : 'A')), ...Array.from({ length: val.gc }, (_, i) => (i % 2 ? 'C' : 'G'))];
  const mesaHebras = {
    id: 'hebra-y-pares', titulo: 'Arma la hebra de enfrente', pieza: 'quim-molecula',
    consigna: 'Elige cuántos pares llevan A o T y cuántos G o C. Cambia la hebra de abajo a ARN y mira qué base cambia.',
    controles: [
      { id: 'at', etiqueta: 'pares con A o T', color: 'c-i', min: 1, max: 5, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      { id: 'gc', etiqueta: 'pares con G o C', color: 'c-i', min: 0, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      { id: 'abajo', etiqueta: 'Hebra de abajo', opciones: [{ valor: 'adn', texto: 'ADN' }, { valor: 'arn', texto: 'ARN' }], inicio: 'adn' },
    ],
    dibujo: val => mol(Object.assign(dobleHebra(secMesa(val), undefined, { arn: val.abajo === 'arn', paso: 0.78 }), { escala: 32, alto: 170 })),
    lectura: val => { const sec = secMesa(val); return [{ v: 'c-i', t: pl(sec.length, 'par', 'pares') }, ` · arriba ADN, abajo ${val.abajo === 'arn' ? 'ARN' : 'ADN'} · ${pl(MP.puentesDe(sec), 'puente', 'puentes')} de hidrógeno`]; },
    invitaciones: [
      { texto: 'Arma un tramo unido por 19 puentes de hidrógeno.',
        logrado: val => MP.puentesDe(secMesa(val)) === 19,
        bien: 'Hay dos maneras: 2 pares A–T con 5 G–C, o 5 con 3.' },
      { texto: 'Guarda dos tramos con el mismo número de pares y distintos puentes.',
        logrado: (val, gs) => gs.some(g => g.at + g.gc === val.at + val.gc && MP.puentesDe(secMesa(g)) !== MP.puentesDe(secMesa(val))),
        bien: 'Mismo largo: cada par G–C que reemplaza a un A–T suma un puente.' },
      { texto: 'Pasa la hebra de abajo a ARN y busca qué base cambió.',
        logrado: val => val.abajo === 'arn',
        bien: 'Frente a cada A, el ARN pone U. Frente a T sigue poniendo A.' },
      { texto: 'Arma un tramo de 6 pares con la mayor cantidad de puentes que permite la mesa.',
        logrado: val => val.at === 1 && val.gc === 5,
        bien: 'Cinco pares G–C y uno A–T: 3 · 5 + 2 = 17 puentes.',
        pista: 'Los pares con G o C llevan un puente más. ¿Cuántos caben en 6 pares?' },
    ],
  };

  return {
    unidad: 'quimica.biomoleculas-y-productos-naturales',
    version: '0.4.0',
    // Séptima idea (tope de 6, nucleo/teoria.js): la unidad junta cinco familias del temario (carbohidratos, lípidos,
    // proteínas, vitaminas y productos naturales) y los exámenes piden además los niveles de estructura y los ácidos nucleicos.
    septimaIdea: 'La unidad cubre siete temas del temario que no se dejan fundir: azúcares, grasas, péptidos, niveles de estructura de la proteína, ácidos nucleicos, vitaminas y productos naturales. Partir la unidad cambiaría el catálogo; se decide con Gerson.',
    calidad: 2,
    estado: 'completa',
    letras: { n: 'número de unidades en una cadena: azúcares o aminoácidos', M: 'masa molecular, en u', L: 'largo de la molécula en la maqueta, en nm', 'λ': 'longitud de onda de la luz que se absorbe, en nm', C: 'átomo de carbono; en una fila de bases, la citosina', H: 'átomo de hidrógeno', O: 'átomo de oxígeno', N: 'átomo de nitrógeno',
      A: 'adenina, una base del ADN y del ARN', T: 'timina, una base del ADN', G: 'guanina, una base del ADN y del ARN', U: 'uracilo, una base del ARN' },
    requiere: ['/plantillas/biomoleculas-practica/motor.js', '/nucleo/kit/piezas/quim-molecula.js', '/nucleo/kit/piezas/quim-cadena.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/biomoleculas3d.js', '/nucleo/kit/piezas/quim-biomoleculas-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/biomoleculas-y-productos-naturales.js'],
    historia: {
      texto: 'Saber que una proteína está hecha de aminoácidos no dice en qué orden van. Ese orden se llama secuencia. Frederick Sanger tuvo un papel decisivo en que hoy se pueda leer: creó técnicas para determinar la secuencia de las cadenas de los seres vivos, pieza por pieza. Romper enlaces, cambiar el plegado y leer el orden resultaron ser preguntas distintas.',
      pregunta: '¿Cómo sabrías el orden de las piezas de una cadena que no ves?',
      // Segunda auditoría (23 dic): las fechas de la insulina (1943, Nobel de 1958) no se pudieron abrir en una fuente
      // permitida y salieron. Lo que queda está en la entrada citada (sección sobre secuenciación).
      fuente: { titulo: 'Stanford Encyclopedia of Philosophy, «Molecular Biology»', url: 'https://plato.stanford.edu/entries/molecular-biology/' },
    },
    // Laboratorio (docs/teoria.md §4b): sin preguntas. La primera mesa es más rica que los juegos: dos tipos de
    // bloque, hasta 8 y el anillo. La segunda arma una grasa con tres ácidos distintos; la tercera desliza el punto
    // por las mediciones de color. La lectura dice entradas y resultado, para que un caso guardado se lea solo.
    // Lector en frío (23 dic): estas palabras del curso tienen aquí otro sentido («grupo OH» no es una columna de la tabla,
    // «bloque Glc» no es una zona de la tabla, «ácido graso saturado» no es una solución saturada, «en qué orden van» no es
    // un orden de reacción, «hidrólisis parcial» no es una presión parcial). No se marcan: su definición confundiría.
    // Ampliación (24 dic): «base» tampoco se marca. En la idea de los ácidos nucleicos una base es la base nitrogenada (término
    // propio), y la definición del curso (la que recibe un H⁺) confundiría.
    glosarioSin: ['grupo', 'bloque', 'solución saturada', 'orden de reacción', 'presión parcial', 'base'],
    glosario: [
      // Cierre del 23 dic (lector en frío): cuatro palabras que la unidad usaba sin explicar. «producto natural» es local
      // para que «productos naturales» no abra la definición de producto de una reacción.
      { termino: 'enzima', def: 'Proteína que acelera una reacción química de los seres vivos y no se gasta en ella.',
        formas: ['enzima', 'enzimas'], ejemplos: ['La amilasa de la saliva corta el almidón.', 'La lipasa corta los ésteres de una grasa.', 'La pepsina del estómago corta enlaces peptídicos.'], ver: ['hidrólisis', 'proteína'] },
      { termino: 'eteno', def: 'Hidrocarburo de dos carbonos unidos por un doble enlace, CH₂=CH₂. También se llama etileno.',
        ejemplos: ['Su fórmula es C₂H₄.', 'Es un gas incoloro.', 'Tiene un solo doble enlace C=C.'], ver: ['carotenoide'] },
      { termino: 'básico', def: 'Que puede recibir un H⁺ de un ácido, como hace una base.',
        formas: ['básico', 'básica', 'básicos', 'básicas', 'base débil'], ejemplos: ['El amoníaco, NH₃, por su N.', 'La cafeína, por los N de sus anillos.', 'La quinina, por sus dos N.'], ver: ['alcaloide'] },
      { termino: 'producto natural', local: true, def: 'Sustancia que fabrica un ser vivo, sobre todo una planta, y que se puede extraer de él.',
        formas: ['producto natural', 'productos naturales'], ejemplos: ['La cafeína del café.', 'La quinina de la corteza de la quina.', 'El β-caroteno de la zanahoria.'], ver: ['alcaloide', 'polifenol'] },
      { termino: 'carbohidrato', simple: 'Un azúcar, o una cadena de azúcares.', def: 'Azúcar simple o molécula hecha de azúcares simples unidos entre sí.',
        formas: ['carbohidrato', 'carbohidratos'], ejemplos: ['Glucosa: un azúcar simple.', 'Sacarosa, el azúcar de mesa: dos azúcares unidos.', 'Almidón: una cadena de muchas glucosas.'], ver: ['monosacárido', 'almidón'] },
      { termino: 'monosacárido', simple: 'Un azúcar simple, que no se separa en otros.', def: 'Azúcar simple que no se separa en azúcares más pequeños al hidrolizarlo.',
        formas: ['monosacárido', 'monosacáridos'], ejemplos: ['Glucosa, C₆H₁₂O₆: 180 u.', 'Fructosa, C₆H₁₂O₆: 180 u.', 'Xilosa, C₅H₁₀O₅: 150 u.'], ver: ['enlace glucosídico'] },
      { termino: 'enlace glucosídico', simple: 'La unión entre dos azúcares.', def: 'Unión entre dos azúcares a través de un átomo de oxígeno.',
        formas: ['enlace glucosídico', 'enlaces glucosídicos'], ejemplos: ['Maltosa: un enlace entre dos glucosas.', 'Sacarosa: un enlace entre una glucosa y una fructosa.', 'Rafinosa: tres azúcares en fila, con dos enlaces.'], ver: ['hidrólisis', 'monosacárido'] },
      { termino: 'hidrólisis', simple: 'Cortar un enlace con una molécula de agua.', def: 'Ruptura de un enlace en la que entra una molécula de agua por cada enlace cortado.',
        formas: ['hidrólisis', 'hidrolizar', 'hidrolizarla', 'hidroliza', 'hidrolizarse'], ejemplos: ['Maltosa + H₂O → dos glucosas.', 'Un tripéptido + 2 H₂O → tres aminoácidos.', 'Una cadena de 10 glucosas + 9 H₂O → 10 glucosas sueltas.'], ver: ['enlace glucosídico', 'enlace peptídico'] },
      { termino: 'polímero', def: 'Molécula grande hecha de muchas unidades pequeñas, iguales o parecidas, unidas en cadena.',
        formas: ['polímero', 'polímeros'], ejemplos: ['Almidón: sus unidades son glucosas.', 'Celulosa: también de glucosas.', 'Una proteína: sus unidades son aminoácidos.'], ver: ['monosacárido', 'proteína'] },
      { termino: 'almidón', def: 'Polímero de glucosas en el que las plantas guardan energía. Sus cadenas se enrollan en hélice.',
        ejemplos: ['El de la papa y el chuño.', 'El del arroz.', 'El del maíz.'], ver: ['celulosa', 'polímero'] },
      { termino: 'celulosa', def: 'Polímero de glucosas en cadenas rectas, que forma las paredes de las células de las plantas.',
        ejemplos: ['El algodón.', 'Las hojas de los pastos.', 'La madera, junto con otros polímeros.'], ver: ['almidón', 'polímero'] },
      { termino: 'ADN', def: 'Molécula de dos hebras enrolladas en doble hélice, que guarda la información de los seres vivos.',
        ejemplos: ['En sus pares de bases, A va con T.', 'También G va con C.', 'Una hebra A–G–T queda frente a otra T–C–A.'], ver: ['polímero', 'ARN', 'nucleótido'] },
      { termino: 'lípido', simple: 'Sustancia de los seres vivos que no se mezcla con agua.', formas: ['lípido', 'lípidos'], def: 'Sustancia de los seres vivos que casi no se disuelve en agua.',
        ejemplos: ['Las grasas y los aceites.', 'La cera de abeja.', 'El colesterol.'], ver: ['triglicérido', 'ácido graso'] },
      { termino: 'ácido graso', simple: 'Una cadena larga de carbonos con un COOH.', def: 'Ácido carboxílico de cadena larga. En las grasas comunes suele tener de 12 a 18 carbonos.',
        formas: ['ácido graso', 'ácidos grasos'], ejemplos: ['Ácido láurico, C₁₂H₂₄O₂: saturado.', 'Ácido palmítico, C₁₆H₃₂O₂: saturado.', 'Ácido oleico, C₁₈H₃₄O₂: con un doble cis.'], ver: ['ácido carboxílico', 'triglicérido'] },
      { termino: 'triglicérido', simple: 'El nombre químico de una grasa o un aceite.', def: 'Grasa o aceite: una molécula de glicerol unida a tres ácidos grasos.',
        formas: ['triglicérido', 'triglicéridos'], ejemplos: ['La tripalmitina, con tres ácidos palmíticos.', 'La trioleína, con tres ácidos oleicos.', 'Uno con tres ácidos distintos, como casi todos los de un aceite.'], ver: ['ácido graso', 'éster'] },
      { termino: 'glicerol', simple: 'Tres carbonos, cada uno con un OH.', def: 'Alcohol de tres carbonos con tres grupos OH, C₃H₈O₃. Es la base de las grasas.',
        ejemplos: ['Su masa: 3 · 12 + 8 · 1 + 3 · 16 = 92 u.', 'Forma parte de la manteca.', 'También forma parte del aceite de oliva.'], ver: ['triglicérido', 'alcohol'] },
      { termino: 'aminoácido', simple: 'Cada pieza de una proteína.', def: 'Molécula con un grupo amino, NH₂, y un grupo ácido, COOH. Unidas en cadena forman las proteínas.',
        formas: ['aminoácido', 'aminoácidos'], ejemplos: ['Glicina (Gly), C₂H₅NO₂: 75 u.', 'Alanina (Ala), C₃H₇NO₂: 89 u.', 'Serina (Ser), C₃H₇NO₃: 105 u.'], ver: ['enlace peptídico'] },
      { termino: 'enlace peptídico', simple: 'La unión entre dos aminoácidos.', def: 'Unión entre el COOH de un aminoácido y el NH₂ del siguiente. Al formarse sale una molécula de agua.',
        formas: ['enlace peptídico', 'enlaces peptídicos'], ejemplos: ['Gly–Ala: un enlace.', 'Gly–Ala–Ser: dos enlaces.', 'Una cadena de 50 aminoácidos: 49 enlaces.'], ver: ['aminoácido', 'amida'] },
      { termino: 'proteína', def: 'Cadena larga de aminoácidos unidos por enlaces peptídicos, plegada en una forma propia.',
        formas: ['proteína', 'proteínas'], ejemplos: ['El colágeno de la piel y los huesos.', 'La hemoglobina de la sangre, con cuatro cadenas.', 'La queratina del pelo.'], ver: ['desnaturalización'] },
      { termino: 'desnaturalización', simple: 'Que una proteína pierda su forma.', def: 'Pérdida de la forma plegada de una proteína, por ejemplo por calor o por un ácido.',
        formas: ['desnaturalización', 'desnaturalizar', 'desnaturalizan', 'desnaturaliza', 'desnaturalizada', 'desnaturalizado', 'desnaturalizarse', 'desnaturalizó', 'desnaturalizarla'],
        ejemplos: ['La clara de un huevo que se cocina.', 'La leche que se corta con limón.', 'El pescado del ceviche, que se pone blanco con el limón.'], ver: ['hidrólisis'] },
      { termino: 'liposoluble', simple: 'Que se disuelve en grasa.', def: 'Que se disuelve en grasas y aceites, y casi nada en agua.',
        formas: ['liposoluble', 'liposolubles'], ejemplos: ['La vitamina A.', 'La vitamina D.', 'La vitamina K.'], ver: ['hidrosoluble'] },
      { termino: 'hidrosoluble', simple: 'Que se disuelve en agua.', def: 'Que se disuelve en agua, y casi nada en grasas y aceites.',
        formas: ['hidrosoluble', 'hidrosolubles'], ejemplos: ['La vitamina C.', 'La vitamina B₁.', 'La vitamina B₁₂.'], ver: ['liposoluble'] },
      { termino: 'alcaloide', simple: 'Sustancia natural básica con N en un anillo.', def: 'Sustancia natural, casi siempre básica, con átomos de nitrógeno, por lo general dentro de un anillo.',
        formas: ['alcaloide', 'alcaloides'], ejemplos: ['La cafeína del café.', 'La quinina de la quina.', 'La teobromina del cacao.'], ver: ['polifenol'] },
      { termino: 'polifenol', simple: 'Varios OH sobre anillos aromáticos.', def: 'Sustancia de plantas con varios OH unidos directamente a anillos aromáticos.',
        formas: ['polifenol', 'polifenoles'], ejemplos: ['Las antocianinas del maíz morado.', 'La catequina del té.', 'La quercetina de la cebolla.'], ver: ['fenol', 'alcaloide'] },
      { termino: 'carotenoide', simple: 'Cadena larga de dobles alternados.', def: 'Sustancia natural con una cadena larga de dobles enlaces alternados.',
        formas: ['carotenoide', 'carotenoides'], ejemplos: ['El β-caroteno de la zanahoria.', 'El licopeno del tomate.', 'La bixina del achiote.'], ver: ['polifenol'] },
      // Ampliación (24 dic 2026). El glosario tiene tope de 30 términos y había 25: entran cinco. Las ideas 1 y 2 ya estrenan
      // cuatro palabras con `simple`, así que las suyas van sin él. Lo demás (aldosa, cetosa, jabón, terciaria, cuaternaria, hélice α,
      // lámina β, base nitrogenada, enlace fosfodiéster, hebra complementaria) se presenta en el texto donde aparece.
      { termino: 'saponificación', def: 'Reacción de una grasa con hidróxido de sodio: da glicerol y jabón, la sal de sodio del ácido graso.',
        formas: ['saponificación', 'saponificar', 'saponifica', 'saponifican'], ejemplos: ['Una grasa + 3 NaOH → glicerol + 3 sales.', 'Un mol de grasa gasta 3 mol de NaOH.', 'Con triestearina, en gramos por mol: 890 + 120 = 92 + 918.'], ver: ['triglicérido', 'ácido graso'] },
      { termino: 'estructura primaria', simple: 'El orden de los aminoácidos de una cadena.', def: 'Primer nivel de una proteína: el orden en que están unidos sus aminoácidos por enlaces peptídicos.',
        formas: ['estructura primaria'], ejemplos: ['Gly–Ala–Ser y Ser–Ala–Gly: dos órdenes distintos.', 'La lista de los 51 aminoácidos de la insulina, uno tras otro.', 'No se pierde al desnaturalizar.'], ver: ['enlace peptídico', 'estructura secundaria'] },
      { termino: 'estructura secundaria', simple: 'Un tramo de la cadena con forma de hélice o de lámina.', def: 'Segundo nivel de una proteína: el plegado de un tramo de la cadena, sostenido por puentes de hidrógeno.',
        formas: ['estructura secundaria'], ejemplos: ['Una hélice α, como las de la queratina del pelo.', 'Una lámina β, como las de la seda.', 'En una misma cadena puede haber varias hélices y láminas.'], ver: ['estructura primaria', 'proteína'] },
      { termino: 'nucleótido', simple: 'Cada pieza de una hebra de ADN o de ARN.', def: 'Unidad del ADN y del ARN: un grupo fosfato, un azúcar de cinco carbonos y una base nitrogenada.',
        formas: ['nucleótido', 'nucleótidos'], ejemplos: ['En el ADN, su azúcar es la desoxirribosa.', 'En el ARN, su azúcar es la ribosa.', 'Un tramo de 10 pares de bases tiene 20 nucleótidos.'], ver: ['ADN', 'ARN'] },
      { termino: 'ARN', simple: 'Pariente del ADN, de una hebra, con ribosa y uracilo.', def: 'Cadena de nucleótidos con ribosa como azúcar y uracilo en lugar de timina. Suele tener una sola hebra.',
        ejemplos: ['Sus bases son A, U, G y C.', 'Su azúcar, la ribosa, es C₅H₁₀O₅.', 'Frente a una A del ADN pone una U.'], ver: ['ADN', 'nucleótido'] },
    ],
    laboratorio: [
      mesaAlimentos,
      mesaHebras,
      {
        id: 'polimero', titulo: 'Cadena o anillo de bloques', pieza: 'quim-molecula',
        consigna: 'En cámara lenta, los bloques se unen solos. Arrastra el último para alargar; ciérralo en anillo y cuenta uniones y aguas otra vez.',
        controles: [
          { id: 'b', etiqueta: 'Bloques', opciones: [{ valor: 'glc', texto: 'Glucosas' }, { valor: 'aa', texto: 'Aminoácidos' }] },
          { id: 'n', etiqueta: 'n bloques', color: 'c-i', min: 1, max: 8, paso: 1, inicio: 4, unidad: '', decimales: 0 },
          { id: 'forma', etiqueta: 'Forma', opciones: [{ valor: 'abierta', texto: 'Cadena' }, { valor: 'anillo', texto: 'Anillo' }] },
          TT,
        ],
        dibujo: val => polimero(val).dib,
        // La masa del momento: los bloques menos el agua que ya salió; con la molécula armada, la del polímero.
        lectura: val => { const c = polimero(val); return [`${f(val.t, 1)} s · ${c.n} ${c.n === 1 ? c.nombre.replace(/s$/, '') : c.nombre} · ${c.u} de ${pl(c.uniones, 'unión', 'uniones')} · `, MV, ` = ${f(c.masaAhora)} u`]; },
        // Se agarra el último bloque: en la cadena, más a la derecha es más largo; en el anillo, más lejos del centro
        // es un anillo más grande. Responden las uniones, las aguas y la masa.
        arrastres: [{ id: 'ultimo', etiqueta: 'último bloque: arrástralo para alargar', color: 'c-i',
          donde: manijaPol,
          mover: (pt, val) => {
            const radio = q => Math.hypot(q.x - 160, q.y - 115);
            if (val.forma === 'anillo' && val.n >= 3) return { n: cercana([3, 4, 5, 6, 7, 8], manijaPol, pt, val, 'n', (q, p) => Math.abs(radio(q) - radio(p))) };
            return { n: cercana([1, 2, 3, 4, 5, 6, 7, 8], manijaPol, pt, val, 'n') };
          } }],
        invitaciones: [
          { texto: 'Arma la maltosa: dos glucosas y una sola agua.',
            logrado: val => { const c = polimero(val); return val.b === 'glc' && c.n === 2 && c.uniones === 1; },
            bien: '180 + 180 − 18 = 342 u. ¿Cuántas aguas suelta con tres?' },
          { texto: 'Arma un polímero que suelte exactamente 5 aguas.',
            logrado: val => polimero(val).uniones === 5,
            bien: 'Cadena de 6 o anillo de 5: se cuentan uniones, no bloques.' },
          { texto: 'Guarda una cadena y un anillo con los mismos bloques: compara masas.',
            logrado: (val, guardados) => { const c = polimero(val);
              return guardados.some(g => g.b === val.b && g.n === val.n && polimero(g).anillo !== c.anillo); },
            bien: 'El anillo suelta un agua más: pesa 18 u menos.' },
          { texto: 'Busca el polímero más pesado que se puede armar aquí.',
            logrado: val => { const m = polimero(val).masa;
              return ['glc', 'aa'].every(b => ['abierta', 'anillo'].every(forma => polimero({ b, n: 8, forma }).masa <= m + 1e-9)); },
            bien: 'Ocho bloques en cadena: la masa crece, pero cada unión resta 18 u.' },
          { texto: 'Pausa una cadena justo cuando ya salieron dos aguas y falta al menos otra.',
            logrado: val => { const c = polimero(val); return !c.anillo && c.u === 2 && c.uniones > 2; },
            bien: 'Dos uniones hechas, dos aguas fuera: la masa ya bajó 36 u.',
            pista: 'Mira la lectura: pausa cuando diga «2 de» y ajusta t con − y +.' },
          { texto: 'Pide un anillo que no se puede cerrar.',
            logrado: val => val.forma === 'anillo' && !polimero(val).anillo,
            bien: 'Con menos de tres bloques no hay vuelta que cerrar.' },
        ],
      },
      {
        id: 'grasa-mixta', titulo: 'Tres ácidos distintos', pieza: 'quim-molecula',
        consigna: 'Elige un ácido graso para cada OH del glicerol. Mira la masa y cuántas cadenas llevan un doble cis.',
        controles: ['a1', 'a2', 'a3'].map((id, i) => ({ id, etiqueta: `Ácido ${i + 1}`, opciones: LAB_ACIDOS.map(k => ({ valor: k, texto: ACIDOS[k].nombre })) })),
        dibujo: dibujoMixta,
        lectura: val => { const g = grasaMixta(val); return [`${g.ins} de 3 con doble cis`, '   ·   ', MV, ` = ${f(g.m)} u`]; },
        // Sin arrastre: cada cadena se elige de una lista de ácidos; no hay una variable continua que agarrar.
        invitaciones: [
          { texto: 'Arma un triglicérido con sus tres cadenas insaturadas, como un aceite.',
            logrado: val => grasaMixta(val).ins === 3,
            bien: 'Tres codos cis: las cadenas no se apilan y queda líquida.' },
          { texto: 'Busca el triglicérido más liviano posible.',
            logrado: val => grasaMixta(val).m === GLIC + 3 * Math.min(...LAB_ACIDOS.map(k => ACIDOS[k].M)) - 3 * AGUA,
            bien: 'Tres cadenas cortas: menos carbonos, menos masa.' },
          { texto: 'Consigue que solo una de las tres cadenas lleve un doble cis.',
            logrado: val => grasaMixta(val).ins === 1,
            bien: 'Un solo codo ya estorba el apilado de las cadenas.' },
          { texto: 'Guarda dos grasas con la misma masa y ácidos distintos.',
            logrado: (val, guardados) => { const a = grasaMixta(val), ka = a.ks.slice().sort().join();
              return guardados.some(g => { const b = grasaMixta(g); return b.m === a.m && b.ks.slice().sort().join() !== ka; }); },
            bien: 'Igual masa, otros ácidos: la balanza sola no dice qué grasa es.' },
        ],
      },
      {
        id: 'dobles-y-color', titulo: 'Dobles alternados y color', pieza: 'ejes',
        consigna: 'Desliza el punto por las moléculas medidas. Mira cuándo la luz absorbida entra en la franja visible.',
        controles: [{ id: 'd', etiqueta: 'Molécula', opciones: ABS.map(([k, , nom]) => ({ valor: String(k), texto: nom })) }],
        dibujo: val => { const [k, l, nom] = ABS.find(a => String(a[0]) === val.d); return ejesAbs([{ x: k, y: l, rotulo: `${nom}: ${l} nm`, guias: true }]); },
        lectura: val => { const [k, l, nom] = ABS.find(a => String(a[0]) === val.d); return [`${nom}: ${k} ${k > 1 ? 'dobles' : 'doble'} → λ = ${l} nm, ${l >= 400 ? 'visible: tiene color' : 'ultravioleta: incoloro'}`]; },
        // El punto se desliza por las mediciones: cae en la molécula de número de dobles más cercano (no interpola).
        arrastres: [{ id: 'medida', etiqueta: 'punto de la medición',
          donde: puntoAbs,
          mover: (pt, val) => ({ d: cercana(ABS.map(a => String(a[0])), puntoAbs, pt, val, 'd', (q, p) => Math.abs(q.x - p.x)) }) }],
        invitaciones: [
          { texto: 'Busca la primera molécula de la lista que ya tiene color.',
            logrado: val => { const [k, l] = ABS.find(a => String(a[0]) === val.d); return l >= 400 && ABS.every(([k2, l2]) => k2 >= k || l2 < 400); },
            bien: 'Once dobles alternados: absorbe azul y la vemos naranja.' },
          { texto: 'Encuentra la molécula incolora que absorbe la λ más larga.',
            logrado: val => { const [, l] = ABS.find(a => String(a[0]) === val.d); return l < 400 && ABS.every(([, l2]) => l2 >= 400 || l2 <= l); },
            bien: 'Sigue en el ultravioleta: le falta cadena para tener color.' },
          { texto: 'Guarda dos moléculas y compara cuánto sube λ con los dobles.',
            logrado: (val, guardados) => guardados.some(g => g.d !== val.d),
            bien: 'Más dobles alternados, más larga la luz que absorbe.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'alimento-3d': ['unir-azucares', 'grasas-trigliceridos', 'peptidos-plegado', 'estructura-de-proteinas', 'acidos-nucleicos'],
      'hebra-y-pares': ['acidos-nucleicos'],
      'polimero': ['unir-azucares', 'peptidos-plegado'],
      'grasa-mixta': ['grasas-trigliceridos'],
      'dobles-y-color': ['productos-naturales'],
    },
    ideas: [azucares, lipidos, proteinas, estructura, nucleicos, vitaminas, naturales],
  };
});
