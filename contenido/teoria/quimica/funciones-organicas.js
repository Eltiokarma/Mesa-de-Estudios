/*
 * Teoría de «Funciones orgánicas» (quimica.funciones-organicas). Molde: docs/teoria.md y
 * contenido/teoria/quimica/materia-y-energia.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 17), su historia y las precisiones de Química
 * («el nombre no sale solo de la cadena más larga»). Errores: docs/investigacion/quimica-materia-nomenclatura-
 * organica-ideas-erroneas.md (FO1–FO4, HC3) y atomo-enlace (EN15). Los QM- son hipótesis nuevas.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: reconocer un grupo funcional por todos sus átomos y vecinos, y nombrar un compuesto con un solo grupo.
 *   Persona y condiciones: postulante de 4.º–5.º, celular de 360 px, sin audio; ya lee fórmulas semidesarrolladas.
 *   Resultado observable: clasifica alcohol, fenol, éter, aldehído, cetona, ácido, éster, amina, amida y nitrilo;
 *     reconoce isómeros de función y da el nombre IUPAC de un alcohol con el menor localizador.
 *   Orden de atención: 1.º el grupo resaltado · 2.º sus vecinos · acción: cambiar la molécula · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿todo lo que tiene O es alcohol?, ¿todo NH₂ es amina?, ¿cuál es la cadena principal?
 *
 * Colores (regla 4): grupo funcional (resalto) turquesa c-i, oxígeno rojo c-h, nitrógeno naranja c-o, número
 * localizador verde c-d; lo que el conteo animado está mirando, violeta c-f. Datos (no van al alumno): ebullición del etanol 78 °C y del metoximetano −24 °C (CRC
 * Handbook); nombres según IUPAC 2013 (P-44.1: la cadena principal lleva el grupo principal antes que el largo;
 * 2-etilbutan-1-ol), comprobados a mano. La amida casi no es básica (OpenStax Organic Chemistry §24.3).
 * Animación (decisión de Gerson, 15 nov: química se mueve sola): en las ideas 1 a 5 un control «Conteo» (paso 1)
 * avanza solo y revisa el entorno del grupo como lo haría el dedo: el O y sus vecinos, el carbono del C=O y los
 * suyos, el N y su carbono, o el inventario de átomos de los dos isómeros. En la idea 6 y en la mesa «El grupo que
 * recorre la cadena», el grupo recorre la cadena solo (va y vuelve). El grupo siempre está unido a un carbono: salta
 * de uno a otro, no se dibuja entre dos. Todo sale de las mismas estructuras (vecinos y rótulos), nada a mano.
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    r.mezcla = l => { const x = l.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  }
  const ang = (g, r = 1) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)];

  // ---------- Estructuras ----------
  // fila: rótulos en línea (y = 0, cada 1,25); arriba/abajo: { índice: [rótulo, orden] } a 1,1 de su carbono;
  // enl: órdenes de los enlaces de la fila (por defecto 1). O en rojo y N en naranja; `grupo` son los índices del
  // grupo funcional (claves 'f3', 'a1', 'b2'…), para resaltarlo.
  const colorDe = t => (/^(O|OH|HO)$/.test(t) ? 'h' : /N/.test(t) ? 'o' : null);
  function est({ fila, arriba = {}, abajo = {}, enl = [], dx = 1.25 }) {
    const n = fila.map((t, i) => ({ id: `f${i}`, t, x: i * dx, y: 0, color: colorDe(t) }));
    const e = fila.slice(1).map((_, i) => ({ a: `f${i}`, b: `f${i + 1}`, orden: enl[i] || 1, color: enl[i] > 1 ? colorDe(fila[i + 1]) || colorDe(fila[i]) : null }));
    for (const [lado, dy, pre] of [[arriba, -1.15, 'a'], [abajo, 1.15, 'b']]) for (const [k, [t, orden]] of Object.entries(lado)) {
      n.push({ id: `${pre}${k}`, t, x: k * dx, y: dy, color: colorDe(t) });
      e.push({ a: `f${k}`, b: `${pre}${k}`, orden: orden || 1, color: orden > 1 ? colorDe(t) : null });
    }
    return { n, e };
  }
  // Anillo de seis (hexágono) con dobles alternados si `aromatico`; `sust` = { vértice: rótulo } hacia afuera.
  function anillo6(aromatico, sust = {}, h = 'CH') {
    const n = [], e = [], R = 1.2;
    for (let i = 0; i < 6; i++) {
      const [x, y] = ang(-90 + 60 * i, R);
      n.push({ id: `r${i}`, t: sust[i] ? 'C' : (aromatico ? 'CH' : h), x, y, color: null });
      e.push({ a: `r${i}`, b: `r${(i + 1) % 6}`, orden: aromatico && i % 2 === 0 ? 2 : 1, color: null });
    }
    if (!aromatico) for (const i of Object.keys(sust)) n[i].t = 'CH';
    for (const [i, t] of Object.entries(sust)) {
      const [x, y] = ang(-90 + 60 * i, R + 1.15);
      const partes = Array.isArray(t) ? t : [t];
      n.push({ id: `s${i}`, t: partes[0], x, y, color: colorDe(partes[0]) });
      e.push({ a: `r${i}`, b: `s${i}`, orden: 1 });
      if (partes[1]) { n.push({ id: `t${i}`, t: partes[1], x: x + 1.15, y, color: colorDe(partes[1]) }); e.push({ a: `s${i}`, b: `t${i}`, orden: 1 }); }
    }
    return { n, e };
  }
  function figura(lista, extra = {}) {
    const atomos = [], enlaces = [];
    lista.forEach(([m, dx, dy, pref, props]) => {
      for (const a of m.n) atomos.push(Object.assign({}, a, { id: pref + a.id, x: a.x + dx, y: a.y + dy }, props || {}, a.color ? {} : { color: undefined }));
      for (const b of m.e) enlaces.push(Object.assign({}, b, { a: pref + b.a, b: pref + b.b }, props || {}));
    });
    atomos.forEach(a => { if (!a.color) delete a.color; });
    enlaces.forEach(b => { if (!b.color) delete b.color; });
    return { datos: Object.assign({ atomos, enlaces, escala: 42, alto: 190 }, extra), estado: {} };
  }
  const una = (m, grupo, texto, extra = {}) => figura([[m, 0, 0, '']], Object.assign({ resaltos: grupo ? [{ atomos: grupo, color: 'i', texto }] : [] }, extra));

  const MOL = {
    etanol: { m: est({ fila: ['CH₃', 'CH₂', 'OH'] }), g: ['f1', 'f2'], f: 'C₂H₆O', fam: 'alcohol', nombre: 'etanol' },
    metanol: { m: est({ fila: ['CH₃', 'OH'] }), g: ['f0', 'f1'], f: 'CH₄O', fam: 'alcohol', nombre: 'metanol' },
    'propan-1-ol': { m: est({ fila: ['CH₃', 'CH₂', 'CH₂', 'OH'] }), g: ['f2', 'f3'], fam: 'alcohol', nombre: 'propan-1-ol' },
    'propan-2-ol': { m: est({ fila: ['CH₃', 'CH', 'CH₃'], abajo: { 1: ['OH'] } }), g: ['f1', 'b1'], fam: 'alcohol', nombre: 'propan-2-ol' },
    metoximetano: { m: est({ fila: ['CH₃', 'O', 'CH₃'] }), g: ['f0', 'f1', 'f2'], f: 'C₂H₆O', fam: 'eter', nombre: 'metoximetano' },
    metoxietano: { m: est({ fila: ['CH₃', 'O', 'CH₂', 'CH₃'] }), g: ['f0', 'f1', 'f2'], fam: 'eter', nombre: 'metoxietano' },
    etoxietano: { m: est({ fila: ['CH₃', 'CH₂', 'O', 'CH₂', 'CH₃'] }), g: ['f1', 'f2', 'f3'], fam: 'eter', nombre: 'etoxietano' },
    fenol: { m: anillo6(true, { 3: 'OH' }), g: ['r3', 's3'], fam: 'fenol', nombre: 'fenol' },
    '4-metilfenol': { m: anillo6(true, { 3: 'OH', 0: 'CH₃' }), g: ['r3', 's3'], fam: 'fenol', nombre: '4-metilfenol' },
    ciclohexanol: { m: anillo6(false, { 3: 'OH' }, 'CH₂'), g: ['r3', 's3'], fam: 'alcohol', nombre: 'ciclohexanol' },
    metoxibenceno: { m: anillo6(true, { 3: ['O', 'CH₃'] }), g: ['r3', 's3', 't3'], fam: 'eter', nombre: 'metoxibenceno' },
    metanal: { m: est({ fila: ['H', 'CH'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1'], fam: 'aldehido', nombre: 'metanal' },
    etanal: { m: est({ fila: ['CH₃', 'CH'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1'], fam: 'aldehido', nombre: 'etanal' },
    propanal: { m: est({ fila: ['CH₃', 'CH₂', 'CH'], arriba: { 2: ['O', 2] } }), g: ['f2', 'a2'], f: 'C₃H₆O', fam: 'aldehido', nombre: 'propanal' },
    butanal: { m: est({ fila: ['CH₃', 'CH₂', 'CH₂', 'CH'], arriba: { 3: ['O', 2] } }), g: ['f3', 'a3'], f: 'C₄H₈O', fam: 'aldehido', nombre: 'butanal' },
    propanona: { m: est({ fila: ['CH₃', 'C', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1'], f: 'C₃H₆O', fam: 'cetona', nombre: 'propanona' },
    butanona: { m: est({ fila: ['CH₃', 'C', 'CH₂', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1'], f: 'C₄H₈O', fam: 'cetona', nombre: 'butanona' },
    'pentan-3-ona': { m: est({ fila: ['CH₃', 'CH₂', 'C', 'CH₂', 'CH₃'], arriba: { 2: ['O', 2] } }), g: ['f2', 'a2'], fam: 'cetona', nombre: 'pentan-3-ona' },
    'pentan-2-ona': { m: est({ fila: ['CH₃', 'C', 'CH₂', 'CH₂', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1'], fam: 'cetona', nombre: 'pentan-2-ona' },
    'acido-etanoico': { m: est({ fila: ['CH₃', 'C', 'OH'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1', 'f2'], f: 'C₂H₄O₂', fam: 'acido', nombre: 'ácido etanoico' },
    'acido-propanoico': { m: est({ fila: ['CH₃', 'CH₂', 'C', 'OH'], arriba: { 2: ['O', 2] } }), g: ['f2', 'a2', 'f3'], f: 'C₃H₆O₂', fam: 'acido', nombre: 'ácido propanoico' },
    'metanoato-de-metilo': { m: est({ fila: ['H', 'C', 'O', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1', 'f2'], f: 'C₂H₄O₂', fam: 'ester', nombre: 'metanoato de metilo' },
    'etanoato-de-metilo': { m: est({ fila: ['CH₃', 'C', 'O', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1', 'f2'], f: 'C₃H₆O₂', fam: 'ester', nombre: 'etanoato de metilo' },
    metilamina: { m: est({ fila: ['CH₃', 'NH₂'] }), g: ['f0', 'f1'], fam: 'amina', nombre: 'metanamina' },
    etilamina: { m: est({ fila: ['CH₃', 'CH₂', 'NH₂'] }), g: ['f1', 'f2'], fam: 'amina', nombre: 'etanamina' },
    dimetilamina: { m: est({ fila: ['CH₃', 'NH', 'CH₃'] }), g: ['f0', 'f1', 'f2'], fam: 'amina', nombre: 'N-metilmetanamina' },
    etanamida: { m: est({ fila: ['CH₃', 'C', 'NH₂'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1', 'f2'], fam: 'amida', nombre: 'etanamida' },
    propanamida: { m: est({ fila: ['CH₃', 'CH₂', 'C', 'NH₂'], arriba: { 2: ['O', 2] } }), g: ['f2', 'a2', 'f3'], fam: 'amida', nombre: 'propanamida' },
    'n-metiletanamida': { m: est({ fila: ['CH₃', 'C', 'NH', 'CH₃'], arriba: { 1: ['O', 2] } }), g: ['f1', 'a1', 'f2'], fam: 'amida', nombre: 'N-metiletanamida' },
    etanonitrilo: { m: est({ fila: ['CH₃', 'C', 'N'], enl: [1, 3] }), g: ['f1', 'f2'], fam: 'nitrilo', nombre: 'etanonitrilo' },
    propanonitrilo: { m: est({ fila: ['CH₃', 'CH₂', 'C', 'N'], enl: [1, 1, 3] }), g: ['f2', 'f3'], fam: 'nitrilo', nombre: 'propanonitrilo' },
  };

  // Gesto directo (docs/teoria.md §4b). La pieza recentra la figura con todo lo que trae: cada punto se calcula con
  // el encuadre del dibujo del valor actual. La manija va 22 px hacia afuera del átomo (desde el centro de la figura)
  // para no tapar su rótulo. Con opciones, gana la opción cuya manija queda más cerca del dedo.
  const QM = () => Kit.piezas['quim-molecula'];
  const enFigura = (dib, id) => {
    const d = dib.datos, g = QM().encuadre(d), a = d.atomos.find(x => x.id === id);
    const x = g.X(a.x), y = g.Y(a.y), vx = x - 160, vy = y - g.alto / 2, L = Math.hypot(vx, vy);
    return L < 1 ? { x, y: y - 22 } : { x: x + 22 * vx / L, y: y + 22 * vy / L };
  };
  const cercana = (valores, donde, pt, val, id) => {
    let mejor = valores[0], dm = Infinity;
    for (const o of valores) { const q = donde(Object.assign({}, val, { [id]: o })), dd = Math.hypot(q.x - pt.x, q.y - pt.y); if (dd < dm - 1e-9) { dm = dd; mejor = o; } }
    return mejor;
  };
  // Fórmula molecular contada de los rótulos (C, H, N, O con sus subíndices), en orden de Hill.
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sb = n => (n > 1 ? String(n).split('').map(d => SUB[d]).join('') : '');
  function cuentaMol(m) {
    const c = { C: 0, H: 0, N: 0, O: 0 };
    for (const a of m.n) for (const [, el, dig] of a.t.replace(/^\d+\s*/, '').matchAll(/([CHNO])([₀-₉]*)/g)) c[el] += dig ? [...dig].reduce((x, ch) => x * 10 + SUB.indexOf(ch), 0) : 1;
    return `C${sb(c.C)}H${sb(c.H)}${c.N ? 'N' + sb(c.N) : ''}${c.O ? 'O' + sb(c.O) : ''}`;
  }
  const NOMBRE_FAM = { alcohol: 'Alcohol', fenol: 'Fenol', eter: 'Éter', aldehido: 'Aldehído', cetona: 'Cetona', acido: 'Ácido carboxílico', ester: 'Éster', amina: 'Amina', amida: 'Amida', nitrilo: 'Nitrilo' };
  const vista = (k, extra) => una(MOL[k].m, MOL[k].g, NOMBRE_FAM[MOL[k].fam].toLowerCase(), extra);

  // ---------- Animación: el conteo que avanza solo ----------
  // «Conteo» de paso 1 que avanza 1,5 pasos por segundo; durante la animación llega con decimales, así que el paso es
  // su parte entera y da la vuelta cuando se acaba la lista (fase). Los pasos salen de los vecinos de la estructura.
  const conteo = max => ({ id: 'r', etiqueta: 'Conteo', color: 'c-f', min: 0, max, paso: 1, inicio: 0, unidad: '', decimales: 0, auto: { velocidad: 1.5 } });
  const fase = (r, n) => Math.floor((r || 0) + 1e-9) % n;
  const rotulo = (m, id) => m.n.find(a => a.id === id).t;
  const vecinos = (m, id) => m.e.filter(e => e.a === id || e.b === id).map(e => ({ id: e.a === id ? e.b : e.a, orden: e.orden || 1 })).map(v => Object.assign(v, { t: rotulo(m, v.id) }));
  const conCO = (m, id) => vecinos(m, id).some(v => v.t === 'O' && v.orden === 2);
  // Pinta la molécula de la idea con el paso del momento: en los pasos, la marca violeta; al final, el grupo resaltado.
  function conMarca(k, pasos, r, extra) {
    const p = pasos[fase(r, pasos.length)];
    return { fig: p.fin ? vista(k, extra) : una(MOL[k].m, null, null, Object.assign({ resaltos: [{ atomos: p.at, color: 'f' }] }, extra)), p };
  }
  // Caso de «Ahora tú»: una molécula dibujada y las familias del grupo como opciones.
  function clasificar(s, lista, familias, si, porque, errores) {
    const r = azar(s), k = lista[s % lista.length], m = MOL[k];
    const ops = r.mezcla(familias.map(fam => (fam === m.fam ? { id: 'c', texto: NOMBRE_FAM[fam], correcta: true } : { id: fam, texto: NOMBRE_FAM[fam], error: errores[m.fam] || 'QM-GRUPO', siFuera: si[fam] })));
    return {
      pregunta: `¿A qué familia pertenece el ${m.nombre}?`,
      dibujo: una(m.m, null),
      opciones: ops,
      solucion: { texto: porque[m.fam], ecuacion: [NOMBRE_FAM[m.fam]] },
    };
  }
  // «Así se resuelve» de las ideas 1, 2 y 4: la misma lista de «Ahora tú», corrida 900 lugares. `mirar` lee la
  // estructura (el átomo clave y sus vecinos) y devuelve qué se mira, qué se ve y la familia que eso da; la respuesta
  // usa esa familia, y la prueba revisa que coincida con la de MOL.
  const ART = { alcohol: 'un alcohol', fenol: 'un fenol', eter: 'un éter', aldehido: 'un aldehído', cetona: 'una cetona', amina: 'una amina', amida: 'una amida', nitrilo: 'un nitrilo' };
  const yO = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} o ${l[l.length - 1]}` : l[0]);
  // Artículo según el nombre: la propanona, la etanamida; el etanol, el metanal (los de esta unidad terminan en -a o no).
  const elDe = nom => (/a$/.test(nom) ? 'la' : 'el'), delDe = nom => (/a$/.test(nom) ? 'de la' : 'del');
  const may = x => x[0].toUpperCase() + x.slice(1);
  function resolverClase(s, lista, familias, mirar, regla) {
    const k = lista[(s + 900) % lista.length], m = MOL[k], v = mirar(m.m, k);
    return {
      enunciado: `¿A qué familia pertenece ${elDe(m.nombre)} ${m.nombre}: ${yO(familias.map(fm => NOMBRE_FAM[fm].toLowerCase()))}?`,
      dibujo: una(m.m, null),
      pasos: [
        { tipo: 'pide', texto: `Piden la familia ${delDe(m.nombre)} ${m.nombre}. Para eso hay que hallar su grupo funcional.` },
        { tipo: 'datos', texto: v.datos, dibujo: una(m.m, null, null, { resaltos: [{ atomos: v.at, color: 'f' }] }) },
        { tipo: 'regla', texto: regla.texto, ecuacion: regla.ecuacion },
        { tipo: 'aplica', texto: `${v.aplica} Es ${ART[v.fam]}.`, dibujo: vista(k) },
        { tipo: 'sentido', texto: v.sentido },
      ],
      respuesta: `${may(elDe(m.nombre))} ${m.nombre} es ${ART[v.fam]}.`,
    };
  }
  const plural = (n, uno, varios) => `${n === 1 ? 'un' : n} ${n === 1 ? uno : varios}`;

  // ---------- Idea 1: el OH y el O se leen con sus vecinos ----------
  // Cambia: dónde está el oxígeno · Permanece: el resalto del grupo y la escala · Progresa: OH en cadena, OH en anillo
  // aromático, O entre carbonos · Se reserva: el ciclohexanol (OH en anillo que no es aromático) · Debe verse: a qué
  // está unido el oxígeno.
  const GRUPO_O = { etanol: 'OH en un carbono de cadena: alcohol.', metoximetano: 'O entre dos carbonos: éter.', fenol: 'OH en un anillo aromático: fenol.' };
  const OX = { etanol: 'f2', metoximetano: 'f1', fenol: 's3' };
  const vistaO = k => vista(k, { alto: 230 });   // más alto: la manija del OH del fenol cae bajo el anillo
  // Animación: el conteo mira el O y después cada vecino (en el fenol, el carbono es del anillo aromático).
  function pasosO(k) {
    const m = MOL[k].m, O = OX[k], pasos = [];
    if (/H/.test(rotulo(m, O))) pasos.push({ at: [O], lee: 'El O lleva un H: es un OH.' });
    for (const v of vecinos(m, O)) pasos.push({ at: [O, v.id], lee: `Vecino del O: ${v.t}, carbono ${/^r/.test(v.id) ? 'de anillo aromático' : 'de cadena'}.` });
    return pasos.concat({ fin: true, lee: GRUPO_O[k] });
  }
  const LISTA_O = ['metanol', 'propan-2-ol', 'metoxietano', '4-metilfenol', 'ciclohexanol', 'metoxibenceno', 'propan-1-ol', 'etoxietano', 'fenol'];
  const vistaOViva = val => conMarca(val.k, pasosO(val.k), val.r, { alto: 230 });
  // «Así se resuelve» de la idea 1: el O, si lleva H y qué carbonos tiene al lado (de cadena, de anillo aromático o de
  // anillo con solo simples), leídos de la estructura.
  function mirarO(m) {
    const O = m.n.find(a => /^(O|OH|HO)$/.test(a.t)), conH = /H/.test(O.t), vs = vecinos(m, O.id);
    const tipo = v => (!/^r/.test(v.id) ? 'cadena' : vecinos(m, v.id).some(w => w.orden === 2) ? 'aromatico' : 'anillo');
    const dice = { cadena: ['un carbono de cadena', 'dos carbonos de cadena'], aromatico: ['un carbono de anillo aromático', 'dos carbonos de anillo aromático'], anillo: ['un carbono de anillo con solo enlaces simples', 'dos carbonos de anillo con solo simples'] };
    const fam = !conH && vs.length === 2 ? 'eter' : vs.some(v => tipo(v) === 'aromatico') ? 'fenol' : 'alcohol';
    const nO = elementos(m).O, tipos = vs.map(tipo);
    const unido = tipos.length === 2 && tipos[0] === tipos[1] ? dice[tipos[0]][1] : tipos.map(x => dice[x][0]).join(' y a ');
    return {
      at: [O.id, ...vs.map(v => v.id)], fam,
      datos: `El O ${conH ? 'lleva un H: es un OH' : 'no lleva H'}. Está unido a ${unido}.`,
      aplica: { eter: 'El O está entre dos carbonos y no tiene H.', fenol: 'El OH está pegado a un anillo aromático.',
        alcohol: tipo(vs[0]) === 'anillo' ? 'El OH está en un anillo, pero ese anillo no es aromático: solo tiene simples.' : 'El OH está en un carbono de cadena, con solo enlaces simples.' }[fam],
      sentido: `Compruebo que no haya otro grupo: ${cuentaMol(m)} tiene ${nO === 1 ? 'un solo oxígeno' : `${nO} oxígenos`}, así que la familia sale de ${nO === 1 ? 'ese O' : 'sus O'}.`,
    };
  }
  const oxigeno = {
    id: 'alcohol-fenol-eter',
    titulo: 'El oxígeno y sus vecinos',
    temas: ['Grupos funcionales', 'Alcoholes, fenoles y éteres'],
    pieza: 'quim-molecula',
    // Lee (fase 2): familias, cómo se lee el dibujo y qué mirar. No dice qué hace aromático a un anillo ni qué familia
    // da un OH en un anillo (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Familias de moléculas', texto: 'Las moléculas orgánicas se agrupan en familias según su grupo funcional: unos pocos átomos que deciden cómo reacciona la molécula. El alcohol de la farmacia, el etanol, es de la familia de los alcoholes.' },
        { titulo: 'Cómo se lee el dibujo', texto: 'Cada rayita es un enlace: una sola, enlace simple; dos, enlace doble. CH₃ es un carbono con tres hidrógenos, y OH, un oxígeno con su hidrógeno.',
          ecuacion: ['CH₃–CH₂–OH'] },
        { titulo: 'Qué mirar', texto: 'En el juego, el conteo violeta revisa solo el oxígeno y después cada vecino. Cambia de molécula y fíjate a qué está unido el O en cada una.' },
      ],
    },
    juega: {
      consigna: 'Las tres tienen oxígeno. El conteo revisa solo a qué está unido el O. Elige otra molécula: los vecinos deciden la familia.',
      voz: 'No basta ver un O: revisa sus dos vecinos.',
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: Object.keys(GRUPO_O).map(k => ({ valor: k, texto: MOL[k].nombre })) }, conteo(3)],
      dibujo: val => vistaOViva(val).fig,
      lectura: val => [vistaOViva(val).p.lee],
      minimo: 3,
      // Se agarra el oxígeno y se lleva a otro lugar: al extremo de la cadena (alcohol), entre los dos carbonos (éter,
      // con los mismos átomos C₂H₆O) o al anillo (fenol). Responden el resalto del grupo y la familia de la lectura.
      arrastres: [{ id: 'oxigeno', etiqueta: 'oxígeno: llévalo al extremo, al medio o al anillo', color: 'c-h',
        donde: val => enFigura(vistaO(val.k), OX[val.k]),
        mover: (pt, val) => ({ k: cercana(Object.keys(GRUPO_O), v => enFigura(vistaO(v.k), OX[v.k]), pt, val, 'k') }) }],
    },
    predice: {
      pregunta: 'El ciclohexanol tiene un OH unido a un anillo de seis carbonos, como el fenol. Pero su anillo solo tiene enlaces simples. ¿A qué familia pertenece?',
      voz: 'Fíjate en el anillo, no solo en el OH.',
      opciones: [
        { id: 'c', texto: 'Alcohol: su anillo no es aromático', correcta: true },
        { id: 'fenol', texto: 'Fenol: tiene OH en un anillo', error: 'QM-FENOL', siFuera: 'Sería fenol si el anillo fuera aromático, con dobles alternados. Este solo tiene simples.' },
        { id: 'eter', texto: 'Éter: el O está junto a un anillo', error: 'FO4', siFuera: 'Sería éter si el O estuviera entre dos carbonos. Aquí el O lleva un H.' },
      ],
      dibujo: una(MOL.ciclohexanol.m, null),
      revelar: vista('ciclohexanol'),
      coincide: 'Coincide: OH en un carbono con solo simples.',
      noCoincide: 'El anillo del ciclohexanol no es aromático: es un alcohol.',
    },
    mira: {
      datos: figura([[MOL.etanol.m, 0, 0, 'a', { desde: 1 }], [MOL.metoximetano.m, 0, 2.1, 'b', { desde: 3 }], [MOL.fenol.m, 4.7, 0.6, 'c', { desde: 2 }]], {
        escala: 38, alto: 270,
        resaltos: [{ atomos: ['af1', 'af2'], color: 'i', texto: 'alcohol', desde: 1 }, { atomos: ['cr3', 'cs3'], color: 'i', texto: 'fenol', desde: 2 }, { atomos: ['bf0', 'bf1', 'bf2'], color: 'i', texto: 'éter', desde: 3 }],
      }).datos,
      voz: 'Revisemos los vecinos del oxígeno en cada una.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Etanol: el OH va en un carbono con solo enlaces simples.', ecuacion: ['R–OH: alcohol'] },
        { estado: { corte: 2 }, texto: 'Fenol: el OH va en un carbono de un anillo aromático.', ecuacion: ['Ar–OH: fenol'] },
        { estado: { corte: 3 }, texto: 'Metoximetano: el O está entre dos carbonos y no tiene H.', ecuacion: ['R–O–R′: éter'] },
        { estado: { corte: 3 }, texto: 'Un grupo funcional es un patrón completo: átomos y uniones.' },
      ],
    },
    regla: {
      texto: 'Un grupo funcional es un patrón de átomos y uniones. Alcohol: OH en un carbono de solo simples. Fenol: OH en un anillo aromático. Éter: O entre dos carbonos.',
      ecuacion: [{ llave: ['R–OH'], nota: 'alcohol' }, '   ·   ', { llave: ['Ar–OH'], nota: 'fenol' }, '   ·   ', { llave: ['R–O–R′'], nota: 'éter' }],
      condicion: 'se mira todo el entorno del oxígeno, no solo que esté. R es una cadena de carbonos; Ar, un anillo aromático.',
      voz: 'Primero el O, después sus dos vecinos.',
    },
    // Así se resuelve (fase 2): una molécula de la lista de «Ahora tú», clasificada mirando el O como en el juego.
    resuelve: {
      generar(s) {
        return resolverClase(s, LISTA_O, ['alcohol', 'fenol', 'eter'], mirarO, {
          texto: 'Busco el O y miro sus vecinos. OH en un carbono con solo simples: alcohol. OH en anillo aromático: fenol. O entre dos carbonos, sin H: éter.',
          ecuacion: ['R–OH   ·   Ar–OH   ·   R–O–R′'],
        });
      },
    },
    ahoraTu: {
      voz: 'Busca el O y revisa sus vecinos.',
      generar(s) {
        return clasificar(s, LISTA_O, ['alcohol', 'fenol', 'eter'], {
          alcohol: 'Sería alcohol si el OH estuviera en un carbono con solo simples.',
          fenol: 'Sería fenol si el OH estuviera en un anillo aromático.',
          eter: 'Sería éter si el O estuviera entre dos carbonos, sin H.',
        }, {
          alcohol: 'El OH está en un carbono con solo enlaces simples.', fenol: 'El OH está unido a un anillo aromático.', eter: 'El O está entre dos carbonos y no lleva H.',
        }, { alcohol: 'QM-FENOL', fenol: 'QM-FENOL', eter: 'QM-O-ALCOHOL' });
      },
    },
  };

  // ---------- Idea 2: el carbonilo: aldehído o cetona ----------
  // Cambia: dónde está el C=O · Permanece: la cadena de carbonos · Progresa: del extremo (con H) al medio (con dos C)
  // · Se reserva: el C=O en un anillo, donde no hay extremo ni medio · Debe verse: qué tiene el carbono del C=O además del O.
  const CARB = { propanal: 'C=O en el extremo, con un H: aldehído (-al).', propanona: 'C=O en medio, entre dos carbonos: cetona (-ona).', butanal: 'C=O en el extremo de cuatro carbonos: aldehído.', butanona: 'C=O en el carbono 2: cetona.' };
  const oDe = k => MOL[k].g.find(x => x[0] === 'a');   // el O del C=O va arriba de su carbono
  // Ciclohexanona (solo para «Predice», 22 dic 2026): anillo de seis carbonos con un C=O. Va fuera de MOL para no entrar
  // en las listas de isómeros ni en «Ahora tú». La mesa 3D «Seis olores, seis grupos» rotula la acetona como cetona,
  // así que la predicción ya no pregunta por un C=O en medio de una cadena, sino en un anillo, que ninguna mesa muestra.
  const CICLOHEXANONA = (() => {
    const m = anillo6(false, { 3: 'O' }, 'CH₂');
    m.n[3].t = 'C';                                                       // el carbono del C=O no lleva H
    Object.assign(m.e.find(x => x.b === 's3'), { orden: 2, color: 'h' });   // C=O, en el color del oxígeno
    return m;
  })();
  // Animación (ideas 2 y 3): el conteo mira el C=O, después lo demás que tiene su carbono, uno por uno.
  const QUE = v => (v.t === 'OH' ? 'un OH' : v.t === 'O' ? 'un O que sigue a otro C' : v.t === 'H' ? 'un H' : 'un carbono');
  function pasosCO(k, fin) {
    const m = MOL[k].m, O = oDe(k), C = vecinos(m, O)[0].id, pasos = [{ at: [C, O], lee: 'Este es el C=O.' }];
    if (/H/.test(rotulo(m, C))) pasos.push({ at: [C], lee: `Su carbono lleva un H: ${rotulo(m, C)}.` });
    for (const v of vecinos(m, C).filter(x => x.id !== O)) pasos.push({ at: [C, v.id], lee: `Vecino del C=O: ${v.t}, ${QUE(v)}.` });
    return pasos.concat({ fin: true, lee: fin[k] });
  }
  // «Así se resuelve» de la idea 2: el carbono del C=O, cuántos H lleva (en su rótulo y como vecinos) y cuántos
  // carbonos tiene al lado, leídos de la estructura.
  const LISTA_CO = ['etanal', 'propanona', 'butanal', 'butanona', 'pentan-2-ona', 'metanal', 'pentan-3-ona', 'propanal'];
  function mirarCO(m, k) {
    const O = oDe(k), C = vecinos(m, O)[0].id, t = rotulo(m, C), otros = vecinos(m, C).filter(v => v.id !== O);
    const nH = (/^CH/.test(t) ? 1 : 0) + otros.filter(v => v.t === 'H').length, nC = otros.filter(v => /^C/.test(v.t)).length;
    const fam = nH ? 'aldehido' : 'cetona', suf = MOL[k].nombre.endsWith('al') ? '-al' : '-ona';
    return {
      at: [C, O, ...otros.map(v => v.id)], fam,
      datos: `El carbono del C=O ${nH ? `lleva ${plural(nH, 'H', 'H')}` : 'no lleva H'} y ${nC ? `tiene ${plural(nC, 'carbono vecino', 'carbonos vecinos')}` : 'no tiene carbonos vecinos'}.`,
      aplica: fam === 'aldehido' ? 'Su carbono lleva H: el C=O está en el extremo de la cadena.' : 'Su carbono está entre dos carbonos: el C=O está en medio de la cadena.',
      sentido: `El nombre lo confirma: ${MOL[k].nombre} termina en «${suf}», el sufijo ${suf === '-al' ? 'de los aldehídos' : 'de las cetonas'}.`,
    };
  }
  const carbonilo = {
    id: 'aldehido-cetona',
    titulo: 'El C=O: extremo o medio',
    temas: ['Aldehídos y cetonas'],
    pieza: 'quim-molecula',
    // Lee: el carbonilo, los sufijos y qué mirar. No dice qué familia da un C=O en un anillo (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'El carbonilo', texto: 'Un carbono unido a un oxígeno con enlace doble, C=O, se llama carbonilo. Lo tiene la acetona del quitaesmalte y lo tienen muchas moléculas del olor de las frutas.',
          ecuacion: ['C=O'] },
        { titulo: 'Nombres que avisan', texto: 'El sufijo del nombre avisa la familia. Propanal termina en «-al» y propanona, en «-ona». Al jugar, verás qué estructura le toca a cada terminación.' },
        { titulo: 'Qué mirar', texto: 'El conteo revisa qué más tiene el carbono del C=O, además del oxígeno. Corre el C=O por la cadena y cuenta lo que tiene al lado ese carbono.' },
      ],
    },
    juega: {
      consigna: 'El conteo revisa solo qué más tiene el carbono del C=O: un H o dos carbonos. Corre el C=O y compara.',
      voz: 'Mira los vecinos del carbono del C=O.',
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: Object.keys(CARB).map(k => ({ valor: k, texto: MOL[k].nombre })) }, conteo(4)],
      dibujo: val => conMarca(val.k, pasosCO(val.k, CARB), val.r).fig,
      lectura: val => [conMarca(val.k, pasosCO(val.k, CARB), val.r).p.lee],
      minimo: 3,
      // Se agarra el O del C=O y se corre por la cadena: en el extremo queda un aldehído, en medio una cetona. Responde
      // la lectura con la familia y el sufijo.
      arrastres: [{ id: 'carbonilo', etiqueta: 'oxígeno del C=O: córrelo por la cadena', color: 'c-h',
        donde: val => enFigura(vista(val.k), oDe(val.k)),
        mover: (pt, val) => ({ k: cercana(Object.keys(CARB), v => enFigura(vista(v.k), oDe(v.k)), pt, val, 'k') }) }],
    },
    predice: {
      pregunta: 'En un anillo de seis carbonos no hay extremos. Uno de esos carbonos está unido a un oxígeno con enlace doble, C=O. ¿A qué familia pertenece la molécula?',
      voz: 'Cuenta los vecinos del carbono del C=O.',
      opciones: [
        { id: 'c', texto: 'Una cetona: ese carbono tiene dos carbonos vecinos', correcta: true },
        { id: 'aldehido', texto: 'Un aldehído: tiene un C=O', error: 'QM-CARBONILO', siFuera: 'Sería aldehído si el carbono del C=O llevara un H. En el anillo tiene dos carbonos vecinos.' },
        { id: 'alcohol', texto: 'Un alcohol: tiene oxígeno', error: 'QM-O-ALCOHOL', siFuera: 'Sería alcohol si el oxígeno estuviera unido al carbono con enlace simple y llevara un H: un OH. Aquí el enlace con el oxígeno es doble: C=O.' },
      ],
      dibujo: una(CICLOHEXANONA, null),
      revelar: una(CICLOHEXANONA, ['r3', 's3'], 'cetona'),
      coincide: 'Coincide: ciclohexanona, una cetona.',
      noCoincide: 'Con dos carbonos vecinos, el C=O es de cetona: ciclohexanona.',
    },
    mira: {
      datos: figura([[MOL.propanal.m, 0, 0, 'a', { desde: 1 }], [MOL.propanona.m, 0.6, 3.0, 'b', { desde: 2 }]], {
        escala: 40, alto: 260,
        resaltos: [{ atomos: ['af2', 'aa2'], color: 'i', texto: 'aldehído', desde: 1 }, { atomos: ['bf1', 'ba1'], color: 'i', texto: 'cetona', desde: 2 }],
      }).datos,
      voz: 'Comparemos el carbono del C=O en las dos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Propanal: el C=O está en el extremo y su carbono lleva un H.', ecuacion: ['R–CHO: aldehído, -al'] },
        { estado: { corte: 2 }, texto: 'Propanona: el C=O está en medio, con dos carbonos vecinos.', ecuacion: ['R–CO–R′: cetona, -ona'] },
        { estado: { corte: 2 }, texto: 'Los dos son C₃H₆O: mismo inventario, otra familia.', ecuacion: ['C₃H₆O'] },
      ],
    },
    regla: {
      texto: 'El carbonilo C=O es de aldehído si su carbono tiene un H (va en el extremo, -al) y de cetona si tiene dos carbonos vecinos (en medio, -ona).',
      ecuacion: [{ llave: ['R–CHO'], nota: 'aldehído, -al' }, '   ·   ', { llave: ['R–CO–R′'], nota: 'cetona, -ona' }],
      condicion: 'el C=O no debe tener un O o un N unidos al mismo carbono: eso ya sería ácido, éster o amida.',
      voz: 'Cuenta qué rodea al carbono del C=O.',
    },
    // Así se resuelve: una molécula de la lista de «Ahora tú», clasificada por el carbono del C=O.
    resuelve: {
      generar(s) {
        return resolverClase(s, LISTA_CO, ['aldehido', 'cetona', 'alcohol'], mirarCO, {
          texto: 'Busco el C=O y miro su carbono. Si ese carbono lleva un H, es aldehído; si está entre dos carbonos, es cetona.',
          ecuacion: ['R–CHO   ·   R–CO–R′'],
        });
      },
    },
    ahoraTu: {
      voz: 'Mira los vecinos del carbono del C=O.',
      generar(s) {
        return clasificar(s, LISTA_CO, ['aldehido', 'cetona', 'alcohol'], {
          aldehido: 'Sería aldehído si el carbono del C=O llevara un H.',
          cetona: 'Sería cetona si el carbono del C=O tuviera dos carbonos vecinos.',
          alcohol: 'Sería alcohol si hubiera un OH con enlace simple, no un C=O.',
        }, { aldehido: 'El carbono del C=O lleva un H: aldehído.', cetona: 'El carbono del C=O está entre dos carbonos: cetona.' }, { aldehido: 'QM-CARBONILO', cetona: 'QM-CARBONILO' });
      },
    },
  };

  // ---------- Idea 3: ácido, éster y el agua que sale ----------
  // Cambia: qué hay junto al C=O · Permanece: el C=O · Progresa: C=O con OH (ácido), C=O con O–C (éster), y la unión
  // de ácido y alcohol · Se reserva: el agua que sale (esta unión sí la suelta) · Debe verse: de dónde salen los
  // átomos del agua.
  const ACID = { 'acido-etanoico': 'C=O con un OH en el mismo carbono: ácido carboxílico.', 'etanoato-de-metilo': 'C=O con un O que va a otro carbono: éster.', propanona: 'C=O sin O vecino: cetona, para comparar.' };
  function esterificacion(conProductos) {
    const ac = est({ fila: ['CH₃', 'C', 'OH'], arriba: { 1: ['O', 2] } }), al = est({ fila: ['HO', 'CH₂', 'CH₃'] });
    const es = est({ fila: ['CH₃', 'C', 'O', 'CH₂', 'CH₃'], arriba: { 1: ['O', 2] } }), ag = est({ fila: ['H₂O'] });
    const lista = [[ac, 0, 0, 'a'], [al, 3.7, 0, 'b']];
    if (conProductos) lista.push([es, 0, 3.4, 'c'], [ag, 6.5, 3.4, 'd']);
    const extra = { escala: 34, alto: 270, textos: [{ x: 3.1, y: -0.55, t: '+', peso: 700 }], flechas: [{ de: [3.1, 1.3], a: [3.1, 2.3] }], resaltos: [{ atomos: ['af2', 'bf0'], color: 'h', texto: 'OH + H' }] };
    if (conProductos) extra.textos.push({ x: 5.75, y: 3.4, t: '+', peso: 700 });
    return figura(lista, extra);
  }
  // Pares de «Ahora tú» y «Así se resuelve»: el nombre del ácido y su «-ato»; el del alcohol y su «-ilo». El orden es
  // el largo de la cadena (1, 2, 3, 4 carbonos), y cadenasEster arma con él las tres estructuras.
  const ACIDOS = [['metanoico', 'metanoato'], ['etanoico', 'etanoato'], ['propanoico', 'propanoato'], ['butanoico', 'butanoato']];
  const ALCS = [['metanol', 'metilo'], ['etanol', 'etilo'], ['propan-1-ol', 'propilo']];
  function cadenasEster(n, m) {
    const ac = n === 1 ? ['H', 'C'] : ['CH₃', ...Array(n - 2).fill('CH₂'), 'C'], iC = ac.length - 1;
    const al = Array.from({ length: m }, (_, k) => (k === m - 1 ? 'CH₃' : 'CH₂'));
    return {
      acido: est({ fila: [...ac, 'OH'], arriba: { [iC]: ['O', 2] } }),
      alcohol: est({ fila: [...al.slice().reverse(), 'OH'] }),
      ester: { m: est({ fila: [...ac, 'O', ...al], arriba: { [iC]: ['O', 2] } }), g: [`f${iC}`, `a${iC}`, `f${iC + 1}`] },
    };
  }
  const acidos = {
    id: 'acido-ester',
    titulo: 'Ácido, éster y el agua',
    temas: ['Ácidos carboxílicos y ésteres'],
    pieza: 'quim-molecula',
    // Lee: vinagre, olores de fruta y qué mirar. No dice qué sale cuando se forma un éster (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'El ácido del vinagre', texto: 'El vinagre de la cocina lleva ácido etanoico, que también se llama ácido acético. Es de la familia de los ácidos carboxílicos, como el ácido que huele en la mantequilla rancia.',
          ecuacion: ['CH₃COOH'] },
        { titulo: 'Olor a fruta', texto: 'Mucho del olor del plátano o de la piña viene de ésteres. La industria los fabrica para dar aroma a caramelos y refrescos.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el conteo revisa qué está unido al carbono del C=O. Compara ese vecino en las tres moléculas: ahí está la diferencia.' },
      ],
    },
    juega: {
      consigna: 'El conteo revisa solo qué está unido al carbono del C=O: un OH, un O que sigue a otro carbono, o solo carbonos.',
      voz: 'El vecino del C=O decide la familia.',
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: Object.keys(ACID).map(k => ({ valor: k, texto: MOL[k].nombre })) }, conteo(4)],
      dibujo: val => conMarca(val.k, pasosCO(val.k, ACID), val.r).fig,
      lectura: val => [conMarca(val.k, pasosCO(val.k, ACID), val.r).p.lee],
      minimo: 3,
      // Sin arrastre: lo que cambia es qué átomo hay junto al C=O (OH, O–CH₃ o CH₃), un reemplazo y no un lugar al
      // que se lleve algo; son tres moléculas distintas que se eligen.
    },
    predice: {
      pregunta: 'El ácido etanoico y el etanol se unen y forman un éster, el etanoato de etilo. ¿Sale alguna otra molécula?',
      voz: 'Haz el inventario de átomos antes y después.',
      opciones: [
        { id: 'c', texto: 'Sí: sale una molécula de agua', correcta: true },
        { id: 'nada', texto: 'No: todo queda en el éster', error: 'QM-ESTER-AGUA', siFuera: 'Así pasa en una adición. Aquí el OH del ácido y un H del alcohol salen como agua.' },
        { id: 'h2', texto: 'Sí: sale hidrógeno, H₂', error: 'QM-ESTER-AGUA', siFuera: 'Saldría H₂ si se juntaran dos H solos. El H se va con el OH del ácido.' },
      ],
      dibujo: esterificacion(false),
      revelar: esterificacion(true),
      coincide: 'Coincide: esta unión suelta agua. No toda unión lo hace.',
      noCoincide: 'El OH del ácido y el H del alcohol forman agua.',
    },
    mira: {
      datos: (() => {
        const d = esterificacion(true).datos;
        d.atomos.forEach(a => { a.desde = a.id.startsWith('c') || a.id.startsWith('d') ? 3 : 1; });
        d.enlaces.forEach(e => { e.desde = e.a.startsWith('c') || e.a.startsWith('d') ? 3 : 1; });
        d.textos.forEach((t, i) => { t.desde = i ? 3 : 1; });
        d.flechas.forEach(fl => { fl.desde = 3; });
        d.resaltos.forEach(r => { r.desde = 2; });
        return d;
      })(),
      voz: 'Sigamos los átomos que forman el agua.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un ácido carboxílico y un alcohol.', ecuacion: ['CH₃COOH + CH₃CH₂OH'] },
        { estado: { corte: 2 }, texto: 'El OH del ácido y el H del OH del alcohol se juntan.', ecuacion: ['OH + H → H₂O'] },
        { estado: { corte: 3 }, texto: 'Queda el éster unido por el O, y sale agua.', ecuacion: ['⇌ CH₃COOCH₂CH₃ + H₂O'] },
        { estado: { corte: 3 }, texto: 'Nombre: el ácido da «etanoato» y el alcohol, «de etilo».', ecuacion: ['etanoato de etilo'] },
      ],
    },
    regla: {
      texto: 'Ácido carboxílico: C=O con un OH en el mismo carbono (-oico). Éster: C=O con un O que sigue a otro carbono (-ato de -ilo). Ácido + alcohol → éster + agua.',
      ecuacion: [{ llave: ['CH₃COOH'], nota: 'ácido' }, ' + ', { llave: ['CH₃CH₂OH'], nota: 'alcohol' }, ' ⇌ ', { llave: ['CH₃COOCH₂CH₃'], nota: 'éster' }, ' + ', { llave: ['H₂O'], nota: 'sale agua', color: 'c-h' }],
      condicion: 'es un equilibrio con catalizador ácido y no llega al 100 %. Esta unión suelta agua; una adición, no.',
      voz: 'Al nombrar el éster, el ácido va primero.',
    },
    // Así se resuelve: el mismo par ácido + alcohol de «Ahora tú» (las mismas listas), corrido 900 lugares. Las tres
    // estructuras salen de los largos de cadena; las fórmulas las cuenta cuentaMol, para comprobar que sale agua.
    resuelve: {
      generar(s) {
        const t = s + 900, i = t % 4, j = Math.floor(t / 4) % 3, [ac, sal] = ACIDOS[i], [alc, ilo] = ALCS[j], n = i + 1, m = j + 1;
        const e = cadenasEster(n, m), fa = cuentaMol(e.acido), fb = cuentaMol(e.alcohol), fe = cuentaMol(e.ester.m);
        const carb = x => (x === 1 ? 'un carbono' : `${x} carbonos`);
        return {
          enunciado: `El ácido ${ac} reacciona con el ${alc} y forma un éster y agua. ¿Cómo se llama el éster?`,
          pasos: [
            { tipo: 'pide', texto: `Piden el nombre del éster que forman el ácido ${ac} y el ${alc}.` },
            { tipo: 'datos', texto: `El ácido ${ac} tiene ${carb(n)} y el ${alc}, ${carb(m)}. Al unirse, sueltan una molécula de agua.`, ecuacion: [`ácido ${ac} + ${alc} → éster + H₂O`] },
            { tipo: 'regla', texto: 'El éster lleva dos palabras. Primero va la del ácido, con «-ato» en vez de «-ico». Después, «de» y el alcohol como grupo, con «-ilo».' },
            { tipo: 'aplica', texto: `El ácido ${ac} da «${sal}». El ${alc} da «${ilo}». Se juntan en ese orden.`, ecuacion: [`${sal} de ${ilo}`],
              dibujo: una(e.ester.m, e.ester.g, 'éster', { escala: 32, alto: 170 }) },
            { tipo: 'sentido', texto: `Compruebo con los átomos: el éster tiene ${carb(n + m)}, los del ácido más los del alcohol, y entre los dos sueltan H₂O.`, ecuacion: [`${fa} + ${fb} → ${fe} + H₂O`] },
          ],
          respuesta: `${sal} de ${ilo}`,
        };
      },
    },
    ahoraTu: {
      voz: 'El ácido da la primera palabra; el alcohol, la segunda.',
      generar(s) {
        const r = azar(s), [ac, sal] = ACIDOS[s % 4], [alc, ilo] = ALCS[Math.floor(s / 4) % 3];
        const raiz = x => x.replace(/(anoato|anoico)$/, '').replace(/ilo$/, '');
        const alAcido = { metilo: 'metanoato', etilo: 'etanoato', propilo: 'propanoato' }[ilo], alAlc = { metanoato: 'metilo', etanoato: 'etilo', propanoato: 'propilo', butanoato: 'butilo' }[sal];
        const ops = [{ id: 'c', texto: `${sal} de ${ilo}`, correcta: true }];
        const malos = [
          { id: 'cruzado', texto: `${alAcido} de ${alAlc}`, error: 'QM-ESTER-NOMBRE', siFuera: 'Ese nombre cambia los papeles: la parte «-ato» viene del ácido, no del alcohol.' },
          { id: 'ol', texto: `${sal} de ${alc}`, error: 'QM-ESTER-NOMBRE', siFuera: 'El alcohol pierde su H y entra como grupo: se nombra con «-ilo».' },
          { id: 'ico', texto: `ácido ${ac}`, error: 'QM-ESTER-NOMBRE', siFuera: 'Ese es el ácido de partida. El éster ya perdió el OH del ácido.' },
        ];
        for (const m of malos) if (!ops.some(o => o.texto === m.texto)) ops.push(m);
        void raiz;
        return {
          pregunta: `El ácido ${ac} reacciona con el ${alc} y forma un éster y agua. ¿Cómo se llama el éster?`,
          opciones: r.mezcla(ops),
          solucion: { texto: `El ácido ${ac} da «${sal}»; el ${alc} da «de ${ilo}».`, ecuacion: [`${sal} de ${ilo}`] },
        };
      },
    },
  };

  // ---------- Idea 4: amina, amida y nitrilo ----------
  // Cambia: lo que rodea al nitrógeno · Permanece: el N resaltado · Progresa: N con carbonos de cadena, N junto a un
  // C=O, N con triple enlace · Se reserva: la amida, que tiene NH₂ y no es amina · Debe verse: si el C vecino del N
  // tiene un C=O.
  const NIT = { metilamina: 'N unido a un carbono de cadena: amina.', etanamida: 'N unido al carbono de un C=O: amida.', etanonitrilo: 'N con triple enlace al carbono: nitrilo.' };
  // Animación: el conteo mira el N, su carbono vecino (y con qué enlace) y si ese carbono lleva un C=O.
  function pasosN(k) {
    const m = MOL[k].m, N = m.n.find(a => /N/.test(a.t)).id, t = rotulo(m, N), pasos = [{ at: [N], lee: /H/.test(t) ? `El N lleva H: ${t}.` : 'El N, sin ningún H.' }];
    const c = vecinos(m, N).find(v => /^C/.test(v.t));
    if (c.orden === 3) pasos.push({ at: [N, c.id], lee: 'N≡C: triple enlace con su carbono.' });
    else if (conCO(m, c.id)) pasos.push({ at: [N, c.id], lee: `Su carbono: ${c.t}, con un C=O.` }, { at: [c.id, vecinos(m, c.id).find(v => v.t === 'O').id], lee: 'Y ese carbono lleva un C=O.' });
    else pasos.push({ at: [N, c.id], lee: `Su carbono: ${c.t}, de cadena, sin C=O.` });
    return pasos.concat({ fin: true, lee: NIT[k] });
  }
  // «Así se resuelve» de la idea 4: el N, sus carbonos vecinos, con qué enlace y si alguno lleva un C=O.
  const LISTA_N = ['metilamina', 'etanamida', 'etanonitrilo', 'dimetilamina', 'propanamida', 'propanonitrilo', 'n-metiletanamida', 'etilamina'];
  function mirarN(m) {
    const N = m.n.find(a => /N/.test(a.t)), cs = vecinos(m, N.id).filter(v => /^C/.test(v.t));
    const triple = cs.some(v => v.orden === 3), co = cs.find(v => conCO(m, v.id));
    const fam = triple ? 'nitrilo' : co ? 'amida' : 'amina', f = cuentaMol(m);
    const ese = cs.length === 1 ? 'Ese carbono' : 'Uno de ellos';
    return {
      at: [N.id, ...cs.map(v => v.id), ...(co ? [vecinos(m, co.id).find(v => v.t === 'O').id] : [])], fam,
      datos: `El N${N.t === 'N' ? '' : ` (${N.t})`} está unido a ${plural(cs.length, 'carbono', 'carbonos')}${triple ? ' con enlace triple' : ''}. ${triple ? 'No lleva H.' : co ? `${ese} lleva un C=O.` : cs.length === 1 ? 'Ese carbono no lleva C=O.' : 'Ninguno lleva C=O.'}`,
      aplica: { nitrilo: 'El N tiene triple enlace con su carbono: C≡N.', amida: 'El N está unido al carbono de un C=O.', amina: 'El N está unido a carbonos de cadena, sin C=O al lado.' }[fam],
      sentido: { nitrilo: `Compruebo: ${f} no tiene O, y al N no le queda lugar para un H. Solo puede ser el triple enlace.`,
        amida: `Compruebo: el único O de ${f} está en el C=O pegado al N. Por eso no es amina, aunque tenga ${N.t}.`,
        amina: `Compruebo: ${f} no tiene oxígeno, así que no puede haber un C=O junto al N.` }[fam],
    };
  }
  const nitrogeno = {
    id: 'amina-amida-nitrilo',
    titulo: 'El nitrógeno y su carbono',
    temas: ['Aminas, amidas y nitrilos'],
    pieza: 'quim-molecula',
    // Lee: aminas en el mercado, nitrilos en los guantes y qué mirar. No dice qué hace al NH₂ de una amida (eso
    // pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Olor a pescado', texto: 'El olor del pescado que ya no está fresco viene de aminas: moléculas con nitrógeno que se parecen al amoniaco. En el mercado de Puno, con la trucha del lago, ese olor avisa rápido.' },
        { titulo: 'Guantes de nitrilo', texto: 'Los guantes de nitrilo de las farmacias y postas se fabrican con una molécula que tiene C≡N: un carbono y un nitrógeno unidos por enlace triple.',
          ecuacion: ['C≡N'] },
        { titulo: 'Qué mirar', texto: 'En el juego, el conteo mira el N, después su carbono vecino y con qué enlace se unen. Cambia de molécula y compara lo que tiene ese carbono.' },
      ],
    },
    juega: {
      consigna: 'Las tres tienen nitrógeno. El conteo revisa solo a qué carbono está unido el N, con qué enlace y si ese carbono lleva C=O.',
      voz: 'Revisa el carbono vecino del N.',
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: Object.keys(NIT).map(k => ({ valor: k, texto: MOL[k].nombre })) }, conteo(4)],
      dibujo: val => conMarca(val.k, pasosN(val.k), val.r).fig,
      lectura: val => [conMarca(val.k, pasosN(val.k), val.r).p.lee],
      minimo: 3,
      // Sin arrastre: amina, amida y nitrilo difieren en el entorno del N (un C=O vecino, un triple), no en una
      // posición que se pueda deslizar; son moléculas distintas que se eligen.
    },
    predice: {
      pregunta: 'La propanamida termina en NH₂, igual que la etanamina. ¿La propanamida es una amina?',
      voz: 'Mira qué tiene el carbono vecino del NH₂.',
      opciones: [
        { id: 'c', texto: 'No: su N está junto a un C=O; es amida', correcta: true },
        { id: 'amina', texto: 'Sí: tiene NH₂', error: 'QM-N-AMINA', siFuera: 'Sería amina si el carbono vecino del N no tuviera un C=O.' },
        { id: 'nitrilo', texto: 'No: es un nitrilo', error: 'QM-N-AMINA', siFuera: 'Sería nitrilo si el N tuviera triple enlace con el carbono.' },
      ],
      dibujo: una(MOL.propanamida.m, null),
      revelar: vista('propanamida'),
      coincide: 'Coincide: el C=O junto al N la hace amida.',
      noCoincide: 'El carbono vecino del NH₂ tiene un C=O: es una amida.',
    },
    mira: {
      datos: figura([[MOL.etilamina.m, 0, 0, 'a', { desde: 1 }], [MOL.propanamida.m, -0.6, 2.9, 'b', { desde: 2 }]], {
        escala: 40, alto: 260,
        resaltos: [{ atomos: ['af1', 'af2'], color: 'i', texto: 'amina', desde: 1 }, { atomos: ['bf2', 'ba2', 'bf3'], color: 'i', texto: 'amida', desde: 2 }],
      }).datos,
      voz: 'Comparemos el carbono vecino del N.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Etanamina: el N va unido a un carbono de cadena.', ecuacion: ['R–NH₂: amina'] },
        { estado: { corte: 2 }, texto: 'Propanamida: el N va unido al carbono de un C=O.', ecuacion: ['R–CO–NH₂: amida'] },
        { estado: { corte: 2 }, texto: 'El C=O jala los electrones del N: la amida casi no es básica.' },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q26): la amina también puede llevar
      // un anillo aromático (anilina); es NH₃ con uno o más H cambiados por grupos de carbono, y el NH₃ solo no es amina.
      texto: 'Amina: amoniaco con uno o más H cambiados por grupos de carbono, de cadena o de anillo, sin C=O junto al N. Amida: N unido al carbono de un C=O. Nitrilo: N con triple enlace al carbono final.',
      ecuacion: [{ llave: ['R–NH₂'], nota: 'amina' }, '   ·   ', { llave: ['R–CO–NH₂'], nota: 'amida' }, '   ·   ', { llave: ['R–C≡N'], nota: 'nitrilo' }],
      condicion: 'se mira el carbono vecino del N. Una amida y una amina con NH₂ no se comportan igual.',
      voz: 'NH₂ no basta: mira el carbono de al lado.',
    },
    // Así se resuelve: una molécula de la lista de «Ahora tú», clasificada por el carbono vecino del N.
    resuelve: {
      generar(s) {
        return resolverClase(s, LISTA_N, ['amina', 'amida', 'nitrilo'], mirarN, {
          texto: 'Busco el N y miro su carbono. Triple enlace: nitrilo. Si ese carbono lleva un C=O: amida. Si sus carbonos, de cadena o de anillo, no llevan C=O ni triple enlace: amina.',
          ecuacion: ['R–NH₂   ·   R–CO–NH₂   ·   R–C≡N'],
        });
      },
    },
    ahoraTu: {
      voz: 'Encuentra el N y revisa su carbono vecino.',
      generar(s) {
        return clasificar(s, LISTA_N, ['amina', 'amida', 'nitrilo'], {
          amina: 'Sería amina si el N estuviera unido solo a carbonos sin C=O, de cadena o de anillo, o a H.',
          amida: 'Sería amida si el carbono vecino del N tuviera un C=O.',
          nitrilo: 'Sería nitrilo si el N tuviera triple enlace con el carbono.',
        }, { amina: 'El N está unido a carbonos de cadena, sin C=O al lado.', amida: 'El N está unido al carbono de un C=O.', nitrilo: 'El N tiene triple enlace con el carbono: C≡N.' }, { amina: 'QM-N-AMINA', amida: 'QM-N-AMINA', nitrilo: 'QM-N-AMINA' });
      },
    },
  };

  // ---------- Idea 5: isómeros de función ----------
  // Cambia: el par de moléculas · Permanece: la fórmula molecular del par · Progresa: de contar átomos a comparar
  // propiedades · Se reserva: los puentes de hidrógeno del etanol · Debe verse: mismo inventario, grupo distinto.
  const PARES = {
    c2h6o: { a: 'etanol', b: 'metoximetano', f: 'C₂H₆O', lee: 'C₂H₆O: alcohol y éter. Isómeros de función.' },
    c3h6o: { a: 'propanal', b: 'propanona', f: 'C₃H₆O', lee: 'C₃H₆O: aldehído y cetona. Isómeros de función.' },
    c2h4o2: { a: 'acido-etanoico', b: 'metanoato-de-metilo', f: 'C₂H₄O₂', lee: 'C₂H₄O₂: ácido y éster. Isómeros de función.' },
  };
  const par = (k, extra = {}) => figura([[MOL[PARES[k].a].m, 0, 0, 'a'], [MOL[PARES[k].b].m, 0, 2.6, 'b']], Object.assign({
    escala: 40, alto: 250,
    resaltos: [{ atomos: MOL[PARES[k].a].g.map(x => 'a' + x), color: 'i', texto: NOMBRE_FAM[MOL[PARES[k].a].fam].toLowerCase() }, { atomos: MOL[PARES[k].b].g.map(x => 'b' + x), color: 'i', texto: NOMBRE_FAM[MOL[PARES[k].b].fam].toLowerCase() }],
  }, extra));
  // Animación: el conteo hace el inventario de los dos, elemento por elemento (contado de los rótulos), y al final
  // muestra los dos grupos. Los rótulos del conteo están siempre armados (ocultos con desde) para que el encuadre no salte.
  function elementos(m) {
    const c = { C: 0, H: 0, O: 0, N: 0 };
    for (const a of m.n) for (const [, el, dig] of a.t.matchAll(/([CHNO])([₀-₉]*)/g)) c[el] += dig ? [...dig].reduce((x, ch) => x * 10 + SUB.indexOf(ch), 0) : 1;
    return c;
  }
  function parVivo(val) {
    const P = PARES[val.k], A = MOL[P.a].m, B = MOL[P.b].m, ea = elementos(A), eb = elementos(B);
    const els = ['C', 'H', 'O', 'N'].filter(x => ea[x] || eb[x]), pasos = [...els.map(el => ({ el, lee: `${el}: ${ea[el]} arriba y ${eb[el]} abajo.` })), { fin: true, lee: P.lee }];
    const p = pasos[fase(val.r, pasos.length)], x = Math.max(...A.n.map(a => a.x), ...B.n.map(a => a.x)) + 1.5;
    const el = p.fin ? els[0] : p.el, oculto = p.fin ? { desde: 99 } : {};
    const fig = p.fin ? par(val.k) : par(val.k, { resaltos: [] });
    fig.datos.textos = [Object.assign({ x, y: 0, t: `${el}: ${ea[el]}`, color: 'f', peso: 700 }, oculto), Object.assign({ x, y: 2.6, t: `${el}: ${eb[el]}`, color: 'f', peso: 700 }, oculto)];
    return { fig, p };
  }
  function puentes(conPuentes) {
    const et = est({ fila: ['CH₃', 'CH₂', 'O'] }), et2 = est({ fila: ['CH₃', 'CH₂', 'O'] });
    et.n.push({ id: 'h', t: 'H', x: 2.5, y: 1.0 }); et.e.push({ a: 'f2', b: 'h', orden: 1 });
    et2.n.push({ id: 'h', t: 'H', x: 2.5, y: 1.0 }); et2.e.push({ a: 'f2', b: 'h', orden: 1 });
    const extra = { escala: 40, alto: 230 };
    const d = figura([[et, 0, 0, 'a'], [et2, 0, 2.2, 'b']], extra).datos;
    if (conPuentes) d.enlaces.push({ a: 'ah', b: 'bf2', discontinuo: true, color: 'i' });
    if (conPuentes) d.textos = [{ x: 4.4, y: 1.55, t: 'puente de H', color: 'i' }];
    return { datos: d, estado: {} };
  }
  // Casos de «Ahora tú» y «Así se resuelve»: [molécula, su fórmula, isómero de función, otro, otro].
  const CASOS_ISO = [
    ['etanol', 'C₂H₆O', 'metoximetano', 'metanol', 'etanal'],
    ['propanal', 'C₃H₆O', 'propanona', 'propan-1-ol', 'etanal'],
    ['ácido propanoico', 'C₃H₆O₂', 'etanoato de metilo', 'ácido etanoico', 'propanal'],
    ['propanona', 'C₃H₆O', 'propanal', 'butanona', 'propan-2-ol'],
    ['butanal', 'C₄H₈O', 'butanona', 'propanal', 'butan-1-ol'],
    ['ácido etanoico', 'C₂H₄O₂', 'metanoato de metilo', 'ácido propanoico', 'etanol'],
    ['propan-1-ol', 'C₃H₈O', 'metoxietano', 'propan-2-ol', 'propanal'],
  ];
  // Para «Así se resuelve», cada nombre se busca en MOL (o aquí, el butan-1-ol, que no se dibuja en otro lado) y su
  // fórmula se cuenta de la estructura: así el paso de las cuentas no usa fórmulas escritas a mano.
  const EXTRA_ISO = { 'butan-1-ol': { m: est({ fila: ['CH₃', 'CH₂', 'CH₂', 'CH₂', 'OH'] }), fam: 'alcohol' } };
  const porNombre = nom => EXTRA_ISO[nom] || MOL[Object.keys(MOL).find(k => MOL[k].nombre === nom)];
  const famDe = nom => NOMBRE_FAM[porNombre(nom).fam].toLowerCase();
  const isomeria = {
    id: 'isomeria-funcion',
    titulo: 'Misma fórmula, otra familia',
    temas: ['Isomería de función'],
    pieza: 'quim-molecula',
    // Lee: fórmula molecular, isómeros y qué mirar. No habla de ebullición ni de cómo se atraen las moléculas (eso
    // pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Lo que dice la fórmula', texto: 'La fórmula molecular solo cuenta átomos. C₂H₆O dice dos carbonos, seis hidrógenos y un oxígeno, pero no dice cómo están unidos.',
          ecuacion: ['C₂H₆O'] },
        { titulo: 'Mismas piezas', texto: 'Con las mismas piezas de un juego de armar salen figuras distintas. Con los mismos átomos pasa igual: salen moléculas distintas, que se llaman isómeros.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el conteo compara los átomos de las dos moléculas, elemento por elemento. Al final, mira qué grupo funcional quedó resaltado en cada una.' },
      ],
    },
    juega: {
      consigna: 'El conteo cuenta solo los átomos de las dos, elemento por elemento. Elige otro par: mismo inventario, ¿mismo grupo funcional?',
      voz: 'Mismo inventario de átomos; mira dónde están.',
      controles: [{ id: 'k', etiqueta: 'Fórmula', opciones: Object.keys(PARES).map(k => ({ valor: k, texto: PARES[k].f })) }, conteo(4)],
      dibujo: val => parVivo(val).fig,
      lectura: val => [parVivo(val).p.lee],
      minimo: 3,
      // Sin arrastre: se elige un par de fórmulas; no hay nada que agarrar que lleve de un par a otro.
    },
    predice: {
      pregunta: 'El etanol hierve a 78 °C. El metoximetano tiene la misma fórmula, C₂H₆O. ¿Cómo es su punto de ebullición?',
      voz: 'Piensa en qué une a las moléculas entre sí.',
      opciones: [
        { id: 'c', texto: 'Mucho menor: −24 °C', correcta: true },
        { id: 'igual', texto: 'Igual: tiene los mismos átomos', error: 'FO1', siFuera: 'Sería igual si fueran la misma sustancia. El grupo distinto cambia cómo se atraen.' },
        { id: 'mayor', texto: 'Mayor: su O está en el centro', error: 'FO2', siFuera: 'Sería mayor si sus moléculas se unieran con más fuerza. Sin H en el O, no forman puentes.' },
      ],
      dibujo: par('c2h6o'),
      revelar: par('c2h6o', { textos: [{ x: 4.2, y: 0, t: '78 °C', color: 'h' }, { x: 4.2, y: 2.6, t: '−24 °C', color: 'h' }] }),
      coincide: 'Coincide: el éter hierve mucho antes.',
      noCoincide: 'El metoximetano hierve a −24 °C: sus moléculas no forman puentes de hidrógeno.',
    },
    // Hallazgo 9: la misma pieza con otro dibujo, a propósito. El juego compara el par (dos grupos); «Mira» pone dos
    // moléculas de etanol juntas porque la ebullición depende de lo que une a las moléculas entre sí.
    mira: {
      datos: (() => { const d = puentes(true).datos; d.enlaces[d.enlaces.length - 1].desde = 2; d.textos[0].desde = 2; return d; })(),
      voz: 'Miremos dos moléculas de etanol juntas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el etanol, el O lleva un H unido.', ecuacion: ['CH₃CH₂–O–H'] },
        { estado: { corte: 2 }, texto: 'Ese H se atrae con el O de la molécula vecina.', ecuacion: ['O–H ··· O'] },
        { estado: { corte: 2 }, texto: 'El éter no tiene H en su O: no forma esos puentes.', ecuacion: ['CH₃–O–CH₃'] },
        { estado: { corte: 2 }, texto: 'Por eso el etanol hierve a 78 °C y el éter, a −24 °C.' },
      ],
    },
    regla: {
      texto: 'Isómeros de función: misma fórmula molecular y distinto grupo funcional. Por eso tienen propiedades distintas, como la temperatura de ebullición.',
      ecuacion: [{ llave: ['C₂H₆O'], nota: 'misma fórmula' }, '   ·   ', 'etanol: 78\u00a0°C', '   ·   ', 'metoximetano: −24\u00a0°C'],
      condicion: 'la comparación vale si el resto de la estructura es parecido. El grupo funcional no decide solo todas las propiedades.',
      voz: 'Misma fórmula no es misma sustancia.',
    },
    // Así se resuelve: un caso de «Ahora tú» (CASOS_ISO), corrido 900 lugares. Las fórmulas se cuentan de las
    // estructuras y cada candidato se descarta por su fórmula o por su familia.
    resuelve: {
      generar(s) {
        const r = azar(s + 900), [mol, , bien, otro, mal] = CASOS_ISO[(s + 900) % CASOS_ISO.length];
        const fm = nom => cuentaMol(porNombre(nom).m), meta = fm(mol), cands = r.mezcla([bien, otro, mal]);
        const por = nom => (fm(nom) !== meta ? 'otra fórmula' : famDe(nom) === famDe(mol) ? `misma fórmula, pero también es ${famDe(nom)}` : `misma fórmula y es ${famDe(nom)}`);
        const A = porNombre(mol), B = porNombre(bien);
        return {
          enunciado: `¿Cuál es un isómero de función ${delDe(mol)} ${mol}: ${cands.map(x => `${elDe(x)} ${x}`).join(', ').replace(/, ([^,]*)$/, ' o $1')}?`,
          pasos: [
            { tipo: 'pide', texto: `Piden cuál de los tres tiene los mismos átomos que ${elDe(mol)} ${mol}, pero otro grupo funcional.` },
            { tipo: 'datos', texto: `Cuento los átomos de cada estructura. ${may(elDe(mol))} ${mol} es ${famDe(mol)}.`, ecuacion: [[mol, ...cands].map(x => `${x}: ${fm(x)}`).join('   ·   ')] },
            { tipo: 'regla', texto: 'Un isómero de función tiene exactamente los mismos átomos y otro grupo funcional. Si sobra o falta un átomo, ya no es isómero.' },
            { tipo: 'cuentas', texto: `Comparo con ${meta}. ${[mal, otro, bien].map(x => `${may(elDe(x))} ${x}: ${por(x)}.`).join(' ')}`,
              dibujo: figura([[A.m, 0, 0, 'a'], [B.m, 0, 2.6, 'b']], { escala: 40, alto: 250,
                resaltos: [{ atomos: A.g.map(x => 'a' + x), color: 'i', texto: famDe(mol) }, { atomos: B.g.map(x => 'b' + x), color: 'i', texto: famDe(bien) }] }) },
            { tipo: 'sentido', texto: `Compruebo: ${elDe(mol)} ${mol} y ${elDe(bien)} ${bien} son los dos ${meta}, pero uno es ${famDe(mol)} y el otro, ${famDe(bien)}.` },
          ],
          respuesta: `${may(elDe(bien))} ${bien}, que también es ${meta}.`,
        };
      },
    },
    ahoraTu: {
      voz: 'Busca la misma fórmula con otro grupo.',
      generar(s) {
        const r = azar(s), [mol, fm, bien, otro, mal] = CASOS_ISO[s % CASOS_ISO.length];
        const posicion = mol === 'propan-1-ol';
        return {
          pregunta: `¿Cuál es un isómero de función del ${mol} (${fm})?`,
          opciones: r.mezcla([
            { id: 'c', texto: `El ${bien}`, correcta: true },
            { id: 'otro', texto: `El ${otro}`, error: posicion ? 'QM-ISO-POSICION' : 'FO3', siFuera: posicion ? 'El propan-2-ol tiene la misma fórmula, pero el mismo grupo: es isómero de posición.' : 'Ese compuesto tiene otro número de átomos o el mismo grupo: no es isómero de función.' },
            { id: 'mal', texto: `El ${mal}`, error: 'FO3', siFuera: 'Ese compuesto tiene otra fórmula molecular. Un isómero necesita el mismo inventario de átomos.' },
          ]),
          solucion: { texto: `Tiene la misma fórmula, ${fm}, con otro grupo funcional.`, ecuacion: [`${mol} y ${bien}: ${fm}`] },
        };
      },
    },
  };

  // ---------- Idea 6: nombrar: cadena principal, menor número y sufijo ----------
  // Cambia: la posición del OH y desde dónde se numera · Permanece: la cadena de cinco carbonos · Progresa: de
  // numerar a elegir la cadena que lleva el grupo · Se reserva: la cadena más larga que no tiene el OH · Debe verse:
  // el número que le toca al carbono del OH.
  // Animación: el OH recorre la cadena solo, de un extremo al otro y de vuelta. Va siempre unido a un carbono: con
  // el control en movimiento se toma el carbono más cercano (Math.round), así el OH salta de uno a otro.
  function pentanol(p, desde) {
    p = Math.round(p);
    const m = est({ fila: ['CH₃', 'CH₂', 'CH₂', 'CH₂', 'CH₃'].map((t, i) => (i === 0 || i === 4 ? (i + 1 === p ? 'CH₂' : 'CH₃') : (i + 1 === p ? 'CH' : 'CH₂'))), abajo: { [p - 1]: ['OH'] } });
    const textos = [0, 1, 2, 3, 4].map(i => ({ x: i * 1.25, y: -0.95, t: String(desde === 'izq' ? i + 1 : 5 - i), color: 'd' }));
    return figura([[m, 0, 0, '']], { escala: 42, alto: 190, textos });
  }
  const sufijo = n => ['', 'met', 'et', 'prop', 'but', 'pent', 'hex', 'hept'][n] + 'an';
  function rama() {
    // 2-etilbutan-1-ol: HO–CH₂–CH(CH₂CH₃)–CH₂–CH₃
    return { n: [
      { id: 'o', t: 'HO', x: 0, y: 0 }, { id: 'c1', t: 'CH₂', x: 1.25, y: 0 }, { id: 'c2', t: 'CH', x: 2.5, y: 0 }, { id: 'c3', t: 'CH₂', x: 3.75, y: 0 }, { id: 'c4', t: 'CH₃', x: 5.0, y: 0 },
      { id: 'e1', t: 'CH₂', x: 2.5, y: -1.2 }, { id: 'e2', t: 'CH₃', x: 2.5, y: -2.4 },
    ].map(a => Object.assign(a, { color: a.t === 'HO' ? 'h' : null })), e: [['o', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c2', 'e1'], ['e1', 'e2']].map(([a, b]) => ({ a, b, orden: 1 })) };
  }
  const nombre = {
    id: 'nombrar-monofuncional',
    titulo: 'Cadena, número y sufijo',
    temas: ['Nomenclatura de compuestos monofuncionales'],
    pieza: 'quim-molecula',
    // Lee: cómo se lee un nombre, las raíces y qué mirar. No dice qué cadena es la principal (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Un nombre que se lee', texto: 'El alcohol isopropílico de los limpiadores de pantallas se llama propan-2-ol. «Prop» dice tres carbonos, «-ol» dice alcohol y el 2, en qué carbono está el OH: es el localizador.',
          ecuacion: ['prop · an · ', { v: 'c-d', t: '2' }, ' · ol'] },
        { titulo: 'Las raíces', texto: 'Met, et, prop, but, pent y hex dicen 1, 2, 3, 4, 5 y 6 carbonos. Las reglas para armar los nombres las fija la IUPAC, la unión internacional de químicos.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el OH recorre la cadena solo. Cambia el extremo desde el que se numera y compara el número verde que le toca al OH.' },
      ],
    },
    juega: {
      consigna: 'El OH recorre la cadena solo. Elige desde qué extremo numerar y mira: el nombre siempre usa el número menor.',
      voz: 'Prueba los dos extremos y compara el número del OH.',
      controles: [
        { id: 'p', etiqueta: 'OH en el carbono', min: 1, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-d', auto: { velocidad: 1.5, modo: 'rebota' } },
        { id: 'd', etiqueta: 'Numerar desde', opciones: [{ valor: 'izq', texto: 'Izquierda' }, { valor: 'der', texto: 'Derecha' }] },
      ],
      dibujo: val => pentanol(val.p, val.d),
      // Se agarra el OH y se desliza bajo la cadena: cae en el carbono más cercano. Responde el número que le toca
      // según el extremo elegido, y el nombre, que siempre usa el menor.
      arrastres: [{ id: 'oh', etiqueta: 'grupo OH: deslízalo bajo la cadena', color: 'c-d',
        donde: val => enFigura(pentanol(val.p, val.d), `b${Math.round(val.p) - 1}`),
        mover: (pt, val) => ({ p: cercana([1, 2, 3, 4, 5], v => enFigura(pentanol(v.p, v.d), `b${v.p - 1}`), pt, val, 'p') }) }],
      lectura: val => { const p = Math.round(val.p), n = val.d === 'izq' ? p : 6 - p, menor = Math.min(p, 6 - p); return ['El OH queda en el ', { v: 'c-d', t: String(n) }, ` · nombre: pentan-${menor}-ol`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'En HO–CH₂–CH(CH₂CH₃)–CH₂–CH₃, la cadena más larga tiene cinco carbonos pero no lleva el OH; otra de cuatro sí lo lleva. ¿Cuál es la cadena principal?',
      voz: 'Piensa qué tiene que contener la cadena principal.',
      opciones: [
        { id: 'c', texto: 'La de cuatro carbonos, que lleva el OH', correcta: true },
        { id: 'larga', texto: 'La de cinco, porque es la más larga', error: 'QM-CADENA-LARGA', siFuera: 'El largo decide entre cadenas que llevan el grupo. Primero, la cadena debe contener el OH.' },
        { id: 'igual', texto: 'Cualquiera de las dos', error: 'HC3', siFuera: 'Darían nombres distintos para la misma molécula. La regla elige la que lleva el OH.' },
      ],
      dibujo: figura([[rama(), 0, 0, '']], { escala: 40, alto: 210 }),
      revelar: figura([[rama(), 0, 0, '']], { escala: 40, alto: 210, resaltos: [{ atomos: ['o', 'c1', 'c2', 'c3', 'c4'], color: 'i', texto: '2-etilbutan-1-ol' }] }),
      coincide: 'Coincide: la cadena principal lleva el grupo funcional.',
      noCoincide: 'La cadena principal debe llevar el OH, aunque haya otra más larga.',
    },
    // Hallazgo 9: «Mira» pasa del pentanol del juego al caso reservado (la cadena más larga sin el OH), que es el que
    // la predicción acaba de revelar; la pieza y los colores del número (c-d) son los mismos.
    mira: {
      datos: figura([[rama(), 0, 0, '']], {
        escala: 40, alto: 230,
        resaltos: [{ atomos: ['o', 'c1', 'c2', 'c3', 'c4'], color: 'i', desde: 1 }, { atomos: ['e1', 'e2'], color: 'o', desde: 3 }],
        textos: [{ x: 1.25, y: 0.95, t: '1', color: 'd', desde: 2 }, { x: 2.5, y: 0.95, t: '2', color: 'd', desde: 2 }, { x: 3.75, y: 0.95, t: '3', color: 'd', desde: 2 }, { x: 5.0, y: 0.95, t: '4', color: 'd', desde: 2 }, { x: 3.6, y: -1.8, t: 'etil', color: 'o', desde: 3 }],
      }).datos,
      voz: 'Nombremos paso a paso.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Cadena principal: la que lleva el OH, de cuatro carbonos.', ecuacion: ['butano → butanol'] },
        { estado: { corte: 2 }, texto: 'Se numera desde el extremo más cercano al OH: queda en 1.', ecuacion: ['butan-1-ol'] },
        { estado: { corte: 3 }, texto: 'La rama de dos carbonos (etil) cuelga del carbono 2.', ecuacion: ['2-etil'] },
        { estado: { corte: 3 }, texto: 'Se juntan rama, cadena y sufijo.', ecuacion: ['2-etilbutan-1-ol'] },
      ],
    },
    regla: {
      texto: 'Para nombrar: la cadena principal lleva el grupo; se numera para darle el menor número; las ramas van con su número; al final, el sufijo (-ol, -al, -ona, -oico).',
      ecuacion: [{ llave: ['2-etilbutan-', { v: 'c-d', t: '1' }, '-ol'], nota: 'rama, cadena, sufijo' }],
      condicion: 'para un solo grupo funcional (IUPAC). Con varios grupos, dobles o empates hay reglas extra; la cadena más larga no basta.',
      voz: 'Primero el grupo, después el largo.',
    },
    // Así se resuelve: el mismo alcohol de «Ahora tú» (cadena de 3 a 6 y OH en cualquier carbono), con la semilla
    // corrida 900. La cadena se arma igual que allá; los números verdes van desde el extremo más cercano al OH.
    resuelve: {
      generar(s) {
        const r = azar(s + 900), n = 3 + (s % 4), p = r.ent(1, n), q = n + 1 - p, menor = Math.min(p, q);
        const fila = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? (i + 1 === p ? 'CH₂' : 'CH₃') : (i + 1 === p ? 'CH' : 'CH₂')));
        const m = est({ fila, abajo: { [p - 1]: ['OH'] } }), izq = p <= q;
        const numeros = Array.from({ length: n }, (_, i) => ({ x: i * 1.25, y: -0.95, t: String(izq ? i + 1 : n - i), color: 'd' }));
        const L = { v: 'c-d', t: String(menor) };
        return {
          enunciado: `Este alcohol tiene una cadena de ${n} carbonos, sin ramas, y un solo OH. ¿Cuál es su nombre IUPAC?`,
          dibujo: figura([[m, 0, 0, '']], { escala: 42, alto: 180 }),
          pasos: [
            { tipo: 'pide', texto: 'Piden el nombre: la raíz por los carbonos, el localizador del OH y el sufijo de la familia.' },
            { tipo: 'datos', texto: `Cadena de ${n} carbonos con un OH. Contando desde la izquierda, el OH está en el ${p}; desde la derecha, en el ${q}.` },
            { tipo: 'regla', texto: 'La cadena principal es la que lleva el OH. Se numera desde el extremo que le da al OH el número más chico, y se termina en «-ol».' },
            { tipo: 'cuentas', texto: [`Raíz de ${n} carbonos: «${sufijo(n)}». El localizador es el menor de ${p} y ${q}: `, L, '.'],
              ecuacion: [`mín(${p}, ${q}) = `, L, `   →   ${sufijo(n)}-`, L, '-ol'], dibujo: figura([[m, 0, 0, '']], { escala: 42, alto: 180, textos: numeros }) },
            { tipo: 'sentido', texto: `Compruebo: ${p} + ${q} = ${p + q}, uno más que los carbonos, como debe ser al contar desde los dos lados. Me quedo con el menor.` },
          ],
          respuesta: [`${sufijo(n)}-`, L, '-ol'],
        };
      },
    },
    ahoraTu: {
      voz: 'Numera desde el extremo más cercano al OH.',
      generar(s) {
        const r = azar(s), n = 3 + (s % 4), p = r.ent(1, n), menor = Math.min(p, n + 1 - p), otro = n + 1 - menor;
        const fila = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? (i + 1 === p ? 'CH₂' : 'CH₃') : (i + 1 === p ? 'CH' : 'CH₂')));
        const m = est({ fila, abajo: { [p - 1]: ['OH'] } });
        const nom = k => `${sufijo(n)}-${k}-ol`;
        return {
          pregunta: '¿Cuál es el nombre IUPAC de este alcohol?',
          dibujo: figura([[m, 0, 0, '']], { escala: 42, alto: 180 }),
          opciones: r.mezcla([
            { id: 'c', texto: nom(menor), correcta: true },
            { id: 'otro', texto: nom(otro), error: 'QM-LOCANTE', siFuera: 'Ese número sale al contar desde el otro extremo. Se cuenta desde el más cercano al OH.' },
            { id: 'al', texto: `${sufijo(n)}al`, error: 'QM-SUFIJO', siFuera: '«-al» es para un aldehído, con C=O en el extremo. Aquí hay un OH: «-ol».' },
            { id: 'largo', texto: `${sufijo(n + 1)}-${menor}-ol`, error: 'QM-CONTEO', siFuera: `Ese nombre cuenta ${n + 1} carbonos. La cadena tiene ${n}.` },
          ].filter((o, i, l) => l.findIndex(x => x.texto === o.texto) === i)),
          solucion: { texto: `Cadena de ${n} carbonos; el OH queda en el ${menor} contando desde el extremo más cercano.`, ecuacion: [nom(menor)] },
        };
      },
    },
  };


  // ---------- Laboratorio ----------
  // Mesa 1: una cadena de 3 a 6 carbonos con un solo grupo (OH, C=O o NH₂) que se desliza por ella. El código pone
  // los H de cada carbono, cuenta la fórmula de los rótulos y arma el nombre: familia por posición (C=O en el extremo
  // es aldehído; en medio, cetona) y el menor localizador. Sin localizador cuando no hace falta (propanona, butanona).
  const RAIZ = ['', 'met', 'et', 'prop', 'but', 'pent', 'hex'];
  const GRUPOS = { oh: 'OH', co: 'C=O', nh2: 'NH₂' };
  function grupoLab(val) {
    // Con el control animado, p llega con decimales: el grupo va al carbono más cercano (salta, no se dibuja entre dos).
    const n = val.n, p = Math.min(Math.round(val.p), n), g = val.g, extremo = p === 1 || p === n;
    const fila = Array.from({ length: n }, (_, i) => {
      const fin = i === 0 || i === n - 1;
      if (i + 1 !== p) return fin ? 'CH₃' : 'CH₂';
      if (g === 'co') return fin ? 'CH' : 'C';
      return fin ? 'CH₂' : 'CH';
    });
    const m = g === 'co' ? est({ fila, arriba: { [p - 1]: ['O', 2] } }) : est({ fila, abajo: { [p - 1]: [GRUPOS[g]] } });
    const menor = Math.min(p, n + 1 - p), loc = n <= 4 && g === 'co' ? '' : `-${menor}`;
    const fam = g === 'oh' ? 'alcohol' : g === 'nh2' ? 'amina' : extremo ? 'aldehído' : 'cetona';
    const nom = g === 'oh' ? `${RAIZ[n]}an${loc}-ol` : g === 'nh2' ? `${RAIZ[n]}an${loc}-amina` : extremo ? `${RAIZ[n]}anal` : loc ? `${RAIZ[n]}an${loc}-ona` : `${RAIZ[n]}anona`;
    const id = g === 'co' ? `a${p - 1}` : `b${p - 1}`;
    const textos = fila.map((_, i) => ({ x: i * 1.25, y: g === 'co' ? 1.0 : -0.95, t: String(i + 1), color: 'd' }));
    return { dib: figura([[m, 0, 0, '']], { escala: 40, alto: 200, textos, resaltos: [{ atomos: [`f${p - 1}`, id], color: 'i' }] }), p, n, fam, nom, id, f: cuentaMol(m) };
  }
  const manijaGrupo = val => { const c = grupoLab(val); return enFigura(c.dib, c.id); };
  const manijaFin = val => { const c = grupoLab(val); return enFigura(c.dib, `f${c.n - 1}`); };
  // Mesa 2: todas las moléculas de la unidad con la misma fórmula, juntas. Las fórmulas las cuenta el código de los
  // rótulos y se agrupan solas; solo quedan las fórmulas que tienen dos o más moléculas.
  const POR_FORMULA = {};
  for (const k of Object.keys(MOL)) (POR_FORMULA[cuentaMol(MOL[k].m)] = POR_FORMULA[cuentaMol(MOL[k].m)] || []).push(k);
  const FORMULAS = Object.keys(POR_FORMULA).filter(fm => POR_FORMULA[fm].length >= 2);
  // Familias (sin repetir) de las moléculas que se dibujan para una fórmula: las usan la lectura y los retos.
  const familias = fm => [...new Set(POR_FORMULA[fm].slice(0, 3).map(k => MOL[k].fam))];
  function mismaFormula(fm) {
    const ks = POR_FORMULA[fm].slice(0, 3);
    return figura(ks.map((k, i) => [MOL[k].m, 0, 2.6 * i, `m${i}`]), {
      escala: 36, alto: 90 + 95 * ks.length,
      resaltos: ks.map((k, i) => ({ atomos: MOL[k].g.map(x => `m${i}${x}`), color: 'i', texto: NOMBRE_FAM[MOL[k].fam].toLowerCase() })),
    });
  }

  // Mesa «Seis olores, seis grupos» (Mesa 7, 22 dic 2026; docs/3d.md): seis sustancias de la casa con su molécula en 3D y
  // el grupo funcional en turquesa. Todo sale de nucleo/organica3d.js con el motor de plantillas/funciones-organicas.
  const organica3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/organica3d.js') : self.Organica3D);
  const o3 = val => organica3d().escena(val);
  const mesaOlores = {
    id: 'seis-olores-3d', titulo: 'Seis olores, seis grupos', pieza: 'quim-organica-3d',
    consigna: 'Elige algo que huele. Encima está su molécula, muy ampliada, con el grupo funcional en turquesa. Gírala y mira sus vecinos.',
    controles: [
      { id: 'caso', etiqueta: 'Sustancia', inicio: 'alcohol', opciones: [{ valor: 'alcohol', texto: 'Alcohol' }, { valor: 'vinagre', texto: 'Vinagre' }, { valor: 'quitaesmalte', texto: 'Quitaesmalte' },
        { valor: 'platano', texto: 'Plátano' }, { valor: 'pescado', texto: 'Pescado' }, { valor: 'naranja', texto: 'Naranja' }] },
      { id: 'h', etiqueta: 'Hidrógenos de la cadena', inicio: 'si', opciones: [{ valor: 'si', texto: 'Se ven' }, { valor: 'no', texto: 'Ocultos' }] },
      { id: 't', etiqueta: 'Olor que sube', min: 0, max: 1, paso: 0.05, inicio: 0, unidad: '', decimales: 2, auto: { velocidad: 0.12, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: o3(val).datos, estado: {} }),
    lectura: val => { const r = o3(val); return [`${r.comun}, ${r.formula} → `, { v: 'c-i', t: r.visto }, `: ${r.nombreFamilia}${r.forma === 'piramide' ? ', en pirámide' : r.forma === 'plano' ? ', grupo plano' : ''}`]; },
    invitaciones: [
      { texto: 'Busca un C=O que tenga un H en su mismo carbono.',
        logrado: val => o3(val).hEnCO,
        bien: 'Es el octanal: ese H va en el último carbono de la cadena.',
        pista: 'Mira el extremo de la cadena más larga.' },
      { texto: 'Encuentra un grupo con dos oxígenos en el que ninguno lleve H.',
        logrado: val => o3(val).oxigenos === 2 && !o3(val).hEnO,
        bien: 'Es un éster: uno de sus oxígenos queda entre dos carbonos.',
        pista: 'Compara el vinagre con el plátano.' },
      // 22 dic 2026: el reto decía «Gira hasta ver una pirámide», pero la mesa no informa del giro a `logrado`: se cumple
      // al elegir la sustancia. Ahora pide lo que de verdad se comprueba; girar queda en la pista.
      { texto: 'Encuentra la molécula que tiene un átomo fuera del plano de sus tres vecinos.',
        logrado: val => o3(val).forma === 'piramide',
        bien: 'El N queda fuera del plano de sus tres carbonos: forman una pirámide.',
        pista: 'Busca el nitrógeno y mira la molécula de costado.' },
      { texto: 'Guarda dos sustancias con OH que sean de familias distintas.',
        logrado: (val, gs) => o3(val).hEnO && gs.some(g => o3(g).hEnO && o3(g).familia !== o3(val).familia),
        bien: 'El OH solo no decide la familia: junto a un C=O es un ácido.',
        pista: 'Guarda una sustancia con OH, cambia y guarda la otra.' },
      { texto: 'Guarda dos sustancias: una con C=O en el extremo y otra en medio.',
        logrado: (val, gs) => { const dos = [val].concat(gs).map(g => o3(g).familia); return ['aldehido', 'cetona'].includes(o3(val).familia) && dos.includes('aldehido') && dos.includes('cetona'); },
        // 22 dic 2026 (regla 3): el `bien` no escribe la regla de la idea 2; manda a mirar el carbono de cada C=O.
        bien: 'Ya tienes las dos: compara qué más lleva el carbono de cada C=O.',
        pista: 'Una está en la naranja; la otra, en el quitaesmalte.' },
    ],
  };

  return {
    unidad: 'quimica.funciones-organicas',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/quim-molecula.js', '/plantillas/funciones-organicas/motor.js', '/nucleo/organica3d.js', '/nucleo/kit/piezas/quim-organica-3d.js'],
    historia: {
      texto: 'Para ordenar las sustancias orgánicas había que mirar más allá de la fórmula completa. En 1832, Liebig y Wöhler notaron que un grupo de átomos pasaba intacto de una sustancia a otra en varias reacciones. Esa búsqueda de partes que conservan su identidad llevó, con el tiempo, a la idea actual de grupo funcional: alcoholes, ácidos o amidas se comportan de forma parecida.',
      pregunta: '¿Qué parte de una molécula conviene mirar primero?',
      fuente: { titulo: 'OpenStax, Organic Chemistry, §3.1', url: 'https://openstax.org/books/organic-chemistry/pages/3-1-functional-groups' },
    },
    // Laboratorio (docs/teoria.md §4b): sin preguntas. La primera mesa es más rica que los juegos: tres grupos,
    // cadenas de 3 a 6 y el nombre armado por el código, con dos manijas (el grupo y el extremo de la cadena).
    // La segunda junta todas las moléculas de la unidad que comparten fórmula. La lectura dice entradas y resultado.
    glosario: [
      { termino: 'grupo funcional', def: 'Átomo o grupo de átomos que decide cómo reacciona una molécula orgánica y a qué familia pertenece.',
        ejemplo: 'El OH hace del etanol, CH₃CH₂OH, un alcohol.', formas: ['grupo funcional', 'grupos funcionales'], ver: ['alcohol'] },
      { termino: 'alcohol', def: 'Compuesto orgánico con un OH unido a un carbono de enlaces simples, no a un anillo aromático.',
        ejemplo: 'Etanol, CH₃CH₂OH: fórmula C₂H₆O.', ver: ['fenol', 'grupo funcional'] },
      { termino: 'fenol', def: 'Compuesto con un OH unido directamente a un anillo aromático.',
        ejemplo: 'El más simple es C₆H₅OH.', ver: ['aromático', 'alcohol'] },
      { termino: 'éter', def: 'Compuesto con un oxígeno entre dos carbonos: C–O–C.',
        ejemplo: 'Metoximetano, CH₃OCH₃: misma fórmula que el etanol, C₂H₆O.', ver: ['isómero de función'] },
      { termino: 'carbonilo', def: 'Grupo C=O: un carbono unido a un oxígeno por un enlace doble.',
        ver: ['aldehído', 'cetona'] },
      { termino: 'aldehído', def: 'Compuesto con el C=O en el extremo de la cadena, con un H en ese mismo carbono.',
        ejemplo: 'Propanal, CH₃CH₂CHO: fórmula C₃H₆O.', ver: ['cetona', 'carbonilo'] },
      { termino: 'cetona', def: 'Compuesto con el C=O en medio de la cadena, entre dos carbonos.',
        ejemplo: 'Propanona o acetona, CH₃COCH₃: también C₃H₆O.', ver: ['aldehído', 'carbonilo'] },
      { termino: 'ácido carboxílico', def: 'Compuesto con el grupo COOH: un C=O y un OH en el mismo carbono.',
        ejemplo: 'Ácido etanoico, CH₃COOH: el ácido del vinagre.', formas: ['ácido carboxílico', 'ácidos carboxílicos'], ver: ['éster'] },
      { termino: 'éster', def: 'Compuesto que sale de un ácido carboxílico y un alcohol al soltar agua; su grupo es COO entre carbonos.',
        ejemplo: 'Metanoato de metilo, HCOOCH₃: C₂H₄O₂, como el ácido etanoico.', ver: ['ácido carboxílico'] },
      { termino: 'amina', def: 'Compuesto derivado del amoniaco: un nitrógeno unido a uno, dos o tres carbonos.',
        ejemplo: 'Metilamina, CH₃NH₂.', ver: ['amida'] },
      { termino: 'amida', def: 'Compuesto con un nitrógeno unido al carbono de un C=O.',
        ejemplo: 'Etanamida, CH₃CONH₂.', ver: ['amina', 'carbonilo'] },
      { termino: 'nitrilo', def: 'Compuesto con un carbono unido a un nitrógeno por un enlace triple: C≡N.',
        ejemplo: 'Etanonitrilo, CH₃CN.' },
      { termino: 'isómero de función', def: 'Compuestos con la misma fórmula molecular y distinto grupo funcional.',
        ejemplo: 'Etanol y metoximetano: los dos son C₂H₆O.', formas: ['isómeros de función', 'isómero de función'], ver: ['isómero', 'grupo funcional'] },
      { termino: 'sufijo', def: 'Terminación del nombre que dice la familia: -ol, -al, -ona, -amina.',
        ejemplo: 'Propanona: la terminación -ona avisa que es cetona.', ver: ['localizador'] },
      { termino: 'localizador', def: 'Número del nombre que dice en qué carbono está el grupo; se usa el menor posible.',
        ejemplo: 'Butan-2-ol: el OH está en el carbono 2.', formas: ['localizador', 'localizadores'], ver: ['sufijo'] },
      { termino: 'IUPAC', def: 'Unión Internacional de Química Pura y Aplicada: fija las reglas para nombrar las sustancias en todo el mundo.',
        ejemplo: 'Su nombre para la acetona es propanona.', ver: ['sufijo', 'localizador'] },
    ],
    laboratorio: [
      mesaOlores,
      {
        id: 'grupo-en-la-cadena', titulo: 'El grupo que recorre la cadena', pieza: 'quim-molecula',
        consigna: 'El grupo recorre la cadena solo. Cambia el grupo y arrastra el último carbono para alargarla. Mira cuándo cambian la familia y el número.',
        controles: [
          { id: 'g', etiqueta: 'Grupo', opciones: [{ valor: 'oh', texto: 'OH' }, { valor: 'co', texto: 'C=O' }, { valor: 'nh2', texto: 'NH₂' }] },
          { id: 'p', etiqueta: 'En el carbono', color: 'c-d', min: 1, max: 6, paso: 1, inicio: 2, unidad: '', decimales: 0, auto: { velocidad: 1.5, modo: 'rebota' } },
          { id: 'n', etiqueta: 'Carbonos', color: 'c-i', min: 3, max: 6, paso: 1, inicio: 6, unidad: '', decimales: 0 },
        ],
        dibujo: val => grupoLab(val).dib,
        lectura: val => { const c = grupoLab(val); return [`${GRUPOS[val.g]} en el `, { v: 'c-d', t: String(c.p) }, ` de ${c.n} → ${c.nom} (${c.fam}), ${c.f}`]; },
        // El grupo se desliza por la cadena (cae en el carbono más cercano); el último carbono se arrastra para
        // alargar o acortar. Responden el nombre, la familia (C=O en el extremo o en medio) y la fórmula.
        arrastres: [
          { id: 'grupo', etiqueta: 'grupo: deslízalo por la cadena', color: 'c-d',
            donde: manijaGrupo,
            mover: (pt, val) => ({ p: cercana(Array.from({ length: val.n }, (_, i) => i + 1), manijaGrupo, pt, Object.assign({}, val, { p: Math.min(val.p, val.n) }), 'p') }) },
          { id: 'extremo', etiqueta: 'último carbono: alarga o acorta la cadena', color: 'c-i',
            donde: manijaFin,
            // Solo toca p si el grupo quedaría fuera de la cadena: así alargar no pausa el recorrido del grupo.
            mover: (pt, val) => { const n = cercana([3, 4, 5, 6], manijaFin, pt, val, 'n'); return Math.round(val.p) > n ? { n, p: n } : { n }; } },
        ],
        invitaciones: [
          { texto: 'Lleva el C=O al extremo de la cadena y mira la familia.',
            logrado: val => val.g === 'co' && grupoLab(val).fam === 'aldehído',
            bien: 'En el extremo, ese carbono lleva un H: ya es aldehído, -al.' },
          { texto: 'Pon el C=O justo en el centro de una cadena de 5 carbonos.',
            logrado: val => { const c = grupoLab(val); return c.fam === 'cetona' && c.n === 5 && 2 * c.p === c.n + 1; },
            bien: 'Pentan-3-ona: desde cualquier extremo el localizador es 3.' },
          { texto: 'Pon el OH en la segunda mitad de la cadena: ¿qué localizador lleva?',
            logrado: val => { const c = grupoLab(val); return val.g === 'oh' && 2 * c.p > c.n + 1; },
            bien: 'Se numera desde el otro extremo: el localizador siempre es el menor.' },
          { texto: 'Busca la cetona más corta que se puede armar.',
            logrado: val => { const c = grupoLab(val); return c.fam === 'cetona' && ![3, 4, 5, 6].some(n => n < c.n && grupoLab({ g: 'co', p: 2, n }).fam === 'cetona'); },
            bien: 'Propanona: con tres carbonos ya hay un medio. ¿Por qué no hay etanona?' },
          { texto: 'Guarda dos posiciones distintas del grupo que den el mismo nombre.',
            logrado: (val, guardados) => { const c = grupoLab(val);
              return guardados.some(g => { const d = grupoLab(g); return d.p !== c.p && d.nom === c.nom; }); },
            bien: 'Mismo nombre, misma molécula: solo cambió desde dónde la numeraste.' },
        ],
      },
      {
        id: 'misma-formula', titulo: 'Todas las de una fórmula', pieza: 'quim-molecula',
        consigna: 'Elige una fórmula molecular. Aparecen las moléculas de esta unidad que la comparten: compara su grupo funcional.',
        controles: [{ id: 'f', etiqueta: 'Fórmula', opciones: FORMULAS.map(fm => ({ valor: fm, texto: fm })) }],
        dibujo: val => mismaFormula(val.f),
        lectura: val => { const fams = [...new Set(POR_FORMULA[val.f].slice(0, 3).map(k => NOMBRE_FAM[MOL[k].fam].toLowerCase()))]; return [`${val.f} → ${fams.length > 1 ? 'isómeros de función: ' + fams.join(', ') : 'mismo grupo, otras uniones: ' + fams[0]}`]; },
        // Sin arrastre: se elige una fórmula; no hay una variable que agarrar.
        invitaciones: [
          { texto: 'Busca una fórmula que pueda armar un fenol o un éter.',
            logrado: val => familias(val.f).includes('fenol') && familias(val.f).includes('eter'),
            bien: 'Mismos átomos: el O con H sobre el anillo, o el O entre dos carbonos.' },
          { texto: 'Encuentra una fórmula donde un ácido y un éster sean isómeros de función.',
            logrado: val => familias(val.f).includes('acido') && familias(val.f).includes('ester'),
            bien: 'Mismos átomos, otro grupo: el éster no es ácido.' },
          { texto: 'Busca una fórmula cuyas moléculas tengan el mismo grupo funcional.',
            logrado: val => familias(val.f).length === 1,
            bien: 'Ahí no hay isomería de función: cambian las uniones, no el grupo.' },
          { texto: 'Guarda dos fórmulas distintas con la misma pareja de familias.',
            logrado: (val, guardados) => guardados.some(g => g.f !== val.f && familias(g.f).length > 1 && familias(g.f).join() === familias(val.f).join()),
            bien: 'Un CH₂ más no cambia qué familias caben en la fórmula.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'seis-olores-3d': ['alcohol-fenol-eter', 'aldehido-cetona', 'acido-ester', 'amina-amida-nitrilo'],
      'grupo-en-la-cadena': ['nombrar-monofuncional'],
      'misma-formula': ['isomeria-funcion'],
    },
    ideas: [oxigeno, carbonilo, acidos, nitrogeno, isomeria, nombre],
  };
});
