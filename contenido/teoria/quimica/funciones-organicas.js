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
 * localizador verde c-d; lo que el conteo animado está mirando, violeta c-f. Datos (no van al alumno): ebullición del etanol 78 °C y del metoximetano −25 °C (CRC
 * Handbook); nombres según IUPAC 2013 (P-44.1: la cadena principal lleva el grupo principal antes que el largo;
 * 2-etilbutan-1-ol), comprobados a mano. La amida casi no es básica (OpenStax Organic Chemistry §24.3).
 * Rehecha el 23 dic 2026 (tanda B2, docs/tanda-b2/propuesta-quimica.md): pregunta, misión, Datos, 15 ejemplos, «En el
 * mundo» y «Así se resuelve»/«Ahora tú» con la práctica (plantillas/funciones-organicas-practica).
 * Animación (decisión de Gerson, 15 nov: química se mueve sola): en las ideas 1 a 5 un control «Conteo» (paso 1)
 * avanza solo y revisa el entorno del grupo como lo haría el dedo: el O y sus vecinos, el carbono del C=O y los
 * suyos, el N y su carbono, o el inventario de átomos de los dos isómeros. En la idea 6 y en la mesa «El grupo que
 * recorre la cadena», el grupo recorre la cadena solo (va y vuelve). El grupo siempre está unido a un carbono: salta
 * de uno a otro, no se dibuja entre dos. Todo sale de las mismas estructuras (vecinos y rótulos), nada a mano.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de funciones-organicas-practica arma «Así se resuelve» y «Ahora tú» (los mismos casos de la práctica) y lee
  // las fórmulas semidesarrolladas para dibujarlas.
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/funciones-organicas-practica/motor.js'))
    : fabrica(root.Kit, root.MotorOrgPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MP) {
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

  // ---------- Dibujos de las fórmulas (ejemplos, «Así se resuelve», «Ahora tú» y «En el mundo») ----------
  // Los átomos y las uniones los arma MP.dibujo leyendo la semidesarrollada: el dibujo no puede decir otra cosa que la fórmula.
  const FIG = (est, extra = {}) => {
    const xs = est.n.map(a => a.x), ys = est.n.map(a => a.y), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const escala = Math.min(42, Math.floor(232 / Math.max(w, 1)));
    return Object.assign({ pieza: 'quim-molecula' }, figura([[est, 0, 0, '']], Object.assign({ escala, alto: Math.round(Math.max(100, h * escala + 80)) }, extra)));
  };
  const DIB = (s, extra) => FIG(MP.dibujo(s), extra);
  const RING = (tipo, sust, oxo, extra) => FIG(MP.anillo(tipo, sust, oxo), extra);

  // ---------- Ejemplos: un ejercicio de nivel 1 o 2, y uno de nivel 3 con cinco alternativas ----------
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], letra = L => ({ negrita: [L] });
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, figuraE) => Object.assign({ nivel, titulo, enunciado, datos,
    solucion: pasos.map(p => (typeof p === 'string' ? { texto: p } : { texto: p[0], ecuacion: [p[1]] })), respuesta: [respuesta] }, figuraE ? { figura: figuraE } : {});
  const ej3 = (titulo, enunciado, datos, pasos, bien, malas, L, figuraE) => {
    const k = LETRAS.indexOf(L), lista = malas.map(([t, por]) => ({ t, por }));
    lista.splice(k, 0, { t: bien });
    if (lista.length !== 5 || new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas: ${lista.map(x => x.t).join(' | ')}`);
    const expl = [];
    [0, 1, 2, 3, 4].filter(i => i !== k).forEach((i, j) => expl.push(j === 0 ? 'La ' : j === 3 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    const e = ej(3, titulo, enunciado, datos, pasos, bien, figuraE);
    return Object.assign(e, { alternativas: lista.map(x => x.t), solucion: [...e.solucion, { texto: [...expl, '.'] }], respuesta: [letra(L), ', ', bien] });
  };

  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» (motor de funciones-organicas-practica) ----------
  const dibujoDe = o => (o._datos && o._datos.dibuja ? DIB(o._datos.dibuja) : null);
  const caso = (tipos, s, banco) => { const tipo = tipos[((s % tipos.length) + tipos.length) % tipos.length]; return MP.construir(tipo, MP.crear(`org-teoria|${tipo}|${s}`), banco); };
  function desdeGenerador(tipos, s) {
    const o = caso(tipos, s, 'ahoraTu'), dib = dibujoDe(o);
    return Object.assign({ pregunta: [...o.enunciado, ' ', ...o.pregunta], datos: o.datos.slice(),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: o.solucion.slice(0, -1).join(' '), ecuacion: [o.solucion[o.solucion.length - 1]] } }, dib ? { dibujo: dib } : {});
  }
  // Con las listas propias del motor (banco «resuelve»): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s) {
    const o = caso(tipos, s, 'resuelve'), dib = dibujoDe(o);
    return Object.assign({ enunciado: [...o.enunciado, ' ', ...o.pregunta, ...(o.lista ? [` Opciones: ${o.lista.map((x, i) => `${i + 1}) ${x}`).join('; ')}.`] : [])], datos: o.datos.slice(),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: p.texto }, p.ecuacion ? { ecuacion: p.ecuacion } : {})), respuesta: o.respuesta }, dib ? { dibujo: dib } : {});
  }
  const D = MP.D;
  const EJEMPLOS_OXI = [
    ej(1, 'El alcohol de la farmacia', 'El etanol se escribe CH₃–CH₂–OH. ¿A qué familia pertenece?', [D.oxigeno], ['Su OH está unido a un carbono que solo tiene enlaces simples, y ahí no hay ningún anillo.'], 'Es un alcohol.', DIB('CH₃–CH₂–OH')),
    ej(1, 'El oxígeno en el medio', 'El metoximetano es CH₃–O–CH₃. ¿A qué familia pertenece?', [D.oxigeno], ['El O está entre dos carbonos y no lleva ningún H.'], 'Es un éter.', DIB('CH₃–O–CH₃')),
    ej(1, 'Un OH sobre un anillo', 'El fenol es C₆H₅–OH. ¿Por qué no se llama alcohol?', [D.oxigeno, D.anillos], ['El OH está unido directamente a un carbono del anillo de benceno, que es aromático. Esa unión define la familia de los fenoles.'], 'Porque el OH está en un anillo aromático: es un fenol.', DIB('C₆H₅–OH')),
    ej(1, 'El carbono del OH', 'En el propan-2-ol, CH₃–CH(OH)–CH₃, ¿cuántos H lleva el carbono que tiene el OH?', [D.valencias], ['Ese carbono usa dos enlaces con los carbonos vecinos y uno con el O. Le queda un solo enlace.'], 'Lleva 1 H.', DIB('CH₃–CH(OH)–CH₃')),
    ej(1, 'Los vecinos del oxígeno', 'En CH₃–CH₂–O–CH₂–CH₃, ¿a cuántos carbonos está unido el O y cuántos H lleva?', [D.oxigeno, D.valencias], ['El oxígeno forma dos enlaces, y aquí los dos van a carbonos. No le queda ninguno para un H.'], 'A 2 carbonos, sin H.', DIB('CH₃–CH₂–O–CH₂–CH₃')),
    ej(2, 'Un anillo sin dobles', 'El ciclohexanol es un anillo de seis carbonos con solo enlaces simples y un OH. ¿Es un fenol?', [D.oxigeno, D.anillos], ['No basta con que haya un anillo: tiene que ser aromático. Este anillo no tiene dobles alternados, así que el OH está en un carbono de solo simples.'], 'No: es un alcohol.', RING('ciclohexano', { 3: 'OH' })),
    ej(2, 'Un paso fuera del anillo', 'En C₆H₅–CH₂–OH hay un anillo de benceno y un OH. ¿A qué familia pertenece?', [D.oxigeno, D.anillos], ['El OH no toca el anillo: está en el CH₂, un carbono de solo enlaces simples. El anillo queda un carbono más allá.'], 'Es un alcohol.', DIB('C₆H₅–CH₂–OH')),
    ej(2, 'La clase de un alcohol', 'En CH₃–CH(OH)–CH₂–CH₃, ¿el alcohol es primario, secundario o terciario?', [D.clase], ['El carbono del OH tiene a un lado el CH₃ y al otro el CH₂: toca dos carbonos.'], 'Es un alcohol secundario.', DIB('CH₃–CH(OH)–CH₂–CH₃')),
    ej(2, 'Anillo y oxígeno', 'En C₆H₅–O–CH₃, ¿qué familia forma el oxígeno?', [D.oxigeno, D.anillos], ['Aunque haya un anillo de benceno, el O no lleva H: está entre el anillo y el CH₃. Un O entre dos carbonos, ninguno con C=O, es un éter.'], 'Es un éter.', DIB('C₆H₅–O–CH₃')),
    ej(2, 'Contar los átomos', '¿Cuál es la fórmula molecular del metoxietano, CH₃–O–CH₂–CH₃?', [D.valencias], [['Sumo por grupos: hay tres carbonos, y los H son 3 del primer CH₃, 2 del CH₂ y 3 del último CH₃.', '3 + 2 + 3 = 8']], 'C₃H₈O', DIB('CH₃–O–CH₂–CH₃')),
    ej3('El alcohol terciario', '¿Cuál de estos compuestos es un alcohol terciario?', [D.clase, D.oxigeno, D.anillos], ['Busco el carbono del OH que esté unido a tres carbonos.', 'En la C, ese carbono toca el CH₃ de arriba, el CH₃ del extremo y el CH₂.'],
      'CH₃–C(CH₃)(OH)–CH₂–CH₃', [['CH₃–CH(OH)–CH(CH₃)–CH₃', 'es secundario: toca dos carbonos'], ['CH₃–CH₂–CH(CH₃)–CH₂–OH', 'es primario: el OH va en un CH₂ final'], ['CH₃–O–C(CH₃)₃', 'es un éter, no un alcohol'], ['C₆H₅–CH₂–OH', 'es primario: solo toca el anillo']], 'C'),
    ej3('Contar grupos', 'En HO–CH₂–CH₂–O–C₆H₄–OH, ¿cuántos alcoholes, fenoles y éteres hay?', [D.oxigeno, 'C₆H₄ es un anillo de benceno con dos grupos unidos'], [['El primer O está en un CH₂: alcohol. El del medio, entre dos carbonos: éter. El último, en el anillo: fenol.', 'un alcohol, un éter y un fenol']],
      '1 alcohol, 1 fenol y 1 éter', [['2 alcoholes, ningún fenol y 1 éter', 'cuenta como alcohol el OH del anillo'], ['Ningún alcohol, 2 fenoles y 1 éter', 'cuenta como fenol el OH del CH₂'], ['1 alcohol, 1 fenol y ningún éter', 'olvida el O del medio'], ['2 alcoholes, 1 fenol y ningún éter', 've el O del medio como otro OH']], 'A'),
    ej3('Cuál es un fenol', '¿Cuál de estos compuestos es un fenol?', [D.oxigeno, D.anillos, 'C₆H₄ es un anillo de benceno con dos grupos unidos'], ['Un fenol tiene el OH unido directamente a un anillo aromático. Solo en la E pasa eso.'],
      'HO–C₆H₄–CH₃', [['C₆H₅–CH₂–OH', 'es un alcohol: entre el OH y el anillo hay un CH₂'], ['C₆H₅–O–CH₃', 'es un éter: el O no lleva H'], ['C₆H₁₁–OH', 'es un alcohol: su anillo solo tiene simples'], ['C₆H₅–CH₂–CH₂–OH', 'es un alcohol: el OH está lejos del anillo']], 'E'),
    ej3('Tres afirmaciones', 'En CH₃–CH(OH)–CH₂–O–CH₃: I. Tiene un alcohol secundario. II. Tiene un éter. III. El carbono del OH lleva dos H. ¿Cuál es la secuencia?', [D.clase, D.oxigeno, D.valencias], ['El carbono del OH toca dos carbonos: I es verdadera. El O del final está entre dos carbonos: II es verdadera. Ese carbono del OH lleva un solo H: III es falsa.'],
      'VVF', [['VVV', 'le pone dos H a un carbono que ya tiene tres uniones'], ['VFF', 'no reconoce el éter'], ['FVF', 'cuenta el carbono del OH como primario'], ['VFV', 'niega el éter y le pone dos H al carbono']], 'B', DIB('CH₃–CH(OH)–CH₂–O–CH₃')),
    ej3('Un alcohol con anillo', '¿Cuál es la fórmula molecular del ciclohexanol, C₆H₁₁–OH?', [D.anillos, D.valencias], [['El anillo aporta seis carbonos y once hidrógenos; el OH, un O y un H más.', '11 + 1 = 12']],
      'C₆H₁₂O', [['C₆H₆O', 'es la fórmula del fenol, con anillo aromático'], ['C₆H₁₀O', 'le quita dos H a la molécula'], ['C₆H₁₁O', 'olvida el H del OH'], ['C₆H₁₄O', 'cuenta como si la cadena fuera abierta']], 'D', RING('ciclohexano', { 3: 'OH' })),
  ];
  const EJEMPLOS_CARB = [
    ej(1, 'Con H al final', 'El etanal es CH₃–CHO. ¿A qué familia pertenece?', [D.carbonilo, D.cho], ['CHO es un carbono con un H y un doble enlace al O, en el extremo de la cadena.'], 'Es un aldehído.', DIB('CH₃–CHO')),
    ej(1, 'El quitaesmalte', 'La propanona es CH₃–CO–CH₃. ¿A qué familia pertenece?', [D.carbonilo, D.cho], ['El carbono del C=O tiene un carbono a cada lado.'], 'Es una cetona.', DIB('CH₃–CO–CH₃')),
    ej(1, 'Los H del carbonilo', 'En el propanal, CH₃–CH₂–CHO, ¿cuántos H lleva el carbono del C=O?', [D.cho, D.valencias], ['Ese carbono usa dos enlaces con el O y uno con el carbono vecino. Le queda uno para un H.'], 'Lleva 1 H.', DIB('CH₃–CH₂–CHO')),
    ej(1, 'Los vecinos del carbonilo', 'En la butanona, CH₃–CO–CH₂–CH₃, ¿cuántos carbonos tiene unidos el carbono del C=O?', [D.cho], ['A un lado tiene el CH₃ y al otro el CH₂.'], 'Tiene 2 carbonos unidos.', DIB('CH₃–CO–CH₂–CH₃')),
    ej(1, 'El aldehído más pequeño', 'El metanal se escribe H–CHO. ¿A qué familia pertenece, si su carbono no tiene carbonos al lado?', [D.carbonilo, D.cho], ['Basta con que el carbono del C=O lleve H: aquí lleva dos.'], 'Es un aldehído.', DIB('H–CHO')),
    ej(2, 'Lo que dice el nombre', '¿Dónde está el C=O en el butanal y a qué familia pertenece?', [D.sufCarb, D.raices], ['«‑al» es el sufijo de los aldehídos: el C=O va al final de la cadena de cuatro carbonos.'], 'En el extremo: es un aldehído.', DIB('CH₃–CH₂–CH₂–CHO')),
    ej(2, 'Del nombre a la fórmula', 'Escribe la semidesarrollada de la pentan-2-ona.', [D.sufCarb, D.raices, D.cho], ['«Pent» son cinco carbonos y «‑ona», cetona. El 2 dice que el C=O está en el segundo carbono.'], 'CH₃–CO–CH₂–CH₂–CH₃'),
    ej(2, 'La fórmula de la butanona', '¿Cuál es la fórmula molecular de la butanona?', [D.sufCarb, D.raices, D.valencias], [['Se escribe CH₃–CO–CH₂–CH₃ y se cuentan los H de cada carbono: tres, ninguno, dos y tres.', '3 + 0 + 2 + 3 = 8']], 'C₄H₈O', DIB('CH₃–CO–CH₂–CH₃')),
    ej(2, 'Un C=O en un anillo', 'La ciclohexanona es un anillo de seis carbonos con un C=O. ¿Cuál es su fórmula molecular?', [D.carbonilo, D.valencias], [['Cinco carbonos del anillo llevan dos H y el del C=O, ninguno.', '5 · 2 = 10']], 'C₆H₁₀O', RING('ciclohexano', {}, 3)),
    ej(2, 'El olor a almendra', 'El benzaldehído es C₆H₅–CHO. ¿A qué familia pertenece?', [D.carbonilo, D.cho, D.anillos], ['Su CHO cuelga del anillo de benceno. El carbono del C=O lleva un H.'], 'Es un aldehído.', DIB('C₆H₅–CHO')),
    ej3('Cuál es un aldehído', '¿Cuál de estos compuestos es un aldehído?', [D.carbonilo, D.cho], ['Busco un C=O cuyo carbono lleve un H: se escribe CHO.'],
      'CH₃–CH(CH₃)–CHO', [['CH₃–CO–CH₃', 'es una cetona: el C=O está entre dos carbonos'], ['CH₃–CH₂–OH', 'es un alcohol: no tiene C=O'], ['CH₃–CH₂–COOH', 'es un ácido: en ese carbono hay un OH'], ['CH₃–CH₂–O–CH₃', 'es un éter: el O tiene enlaces simples']], 'C'),
    ej3('Dos carbonilos', 'En CH₃–CO–CH₂–CHO, ¿cuántos grupos aldehído y cuántos cetona hay?', [D.carbonilo, D.cho], [['Hay dos C=O. El del extremo se escribe CHO; el otro, CO, está entre dos carbonos.', 'un aldehído y una cetona']],
      '1 aldehído y 1 cetona', [['2 aldehídos y ninguna cetona', 'cuenta como aldehído el CO del medio'], ['Ningún aldehído y 2 cetonas', 'cuenta como cetona el CHO'], ['1 alcohol y 1 cetona', 'lee CHO como un OH'], ['1 aldehído y 1 ácido', 'junta el CO con el H como si hubiera un OH']], 'A', DIB('CH₃–CO–CH₂–CHO')),
    ej3('Encontrar la cetona', '¿Cuál de estos compuestos es una cetona de 5 carbonos con el C=O en el carbono 3?', [D.sufCarb, D.cho, D.raices], ['Cinco carbonos y el CO en el del medio: dos carbonos a cada lado.'],
      'CH₃–CH₂–CO–CH₂–CH₃', [['CH₃–CH₂–CH₂–CH₂–CHO', 'es un aldehído de cinco carbonos'], ['CH₃–CO–CH₂–CH₂–CH₃', 'tiene el C=O en el carbono 2'], ['CH₃–CH₂–CO–CH₂–CH₂–CH₃', 'tiene seis carbonos'], ['CH₃–CH₂–CH(OH)–CH₂–CH₃', 'es un alcohol: tiene OH y no C=O']], 'E'),
    ej3('Tres afirmaciones', 'Sobre CH₃–CH₂–CO–CH₂–CH₃: I. Es una cetona. II. El carbono del C=O lleva un H. III. Su fórmula molecular es C₅H₁₀O. ¿Cuál es la secuencia?', [D.carbonilo, D.cho, D.valencias], ['El C=O está entre dos carbonos: I es verdadera y II falsa. Contando, hay cinco carbonos, diez hidrógenos y un oxígeno: III es verdadera.'],
      'VFV', [['VVV', 'le pone un H al carbono del medio'], ['FVV', 'la trata como aldehído'], ['VFF', 'cuenta mal los hidrógenos'], ['FFV', 'no ve la cetona']], 'B', DIB('CH₃–CH₂–CO–CH₂–CH₃')),
    ej3('La masa de un aldehído', '¿Cuál es la masa molar del propanal, CH₃–CH₂–CHO, en g/mol?', [D.valencias, 'Masas molares, en g/mol: C, 12; H, 1; O, 16'], [['Cuento tres carbonos, seis hidrógenos y un oxígeno.', '3 · 12 + 6 · 1 + 16 = 58']],
      '58 g/mol', [['60 g/mol', 'pone ocho H, como en un alcohol'], ['56 g/mol', 'quita dos H de más'], ['44 g/mol', 'es la masa del etanal, con un carbono menos'], ['74 g/mol', 'cuenta dos oxígenos']], 'D', DIB('CH₃–CH₂–CHO')),
  ];
  const EJEMPLOS_AC = [
    ej(1, 'El ácido del vinagre', 'El ácido etanoico es CH₃–COOH. ¿A qué familia pertenece?', [D.acido], ['COOH es un carbono con un doble enlace al O y un OH a la vez.'], 'Es un ácido carboxílico.', DIB('CH₃–COOH')),
    ej(1, 'Un O entre carbonos', '¿A qué familia pertenece CH₃–COO–CH₃?', [D.acido], ['En COO, el segundo O sigue a otro carbono: no tiene H.'], 'Es un éster.', DIB('CH₃–COO–CH₃')),
    ej(1, 'El ácido más corto', 'El ácido metanoico se escribe H–COOH. ¿A qué familia pertenece?', [D.acido], ['Tiene el grupo COOH, aunque solo haya un carbono.'], 'Es un ácido carboxílico.', DIB('H–COOH')),
    ej(1, 'Los oxígenos del ácido', 'En CH₃–CH₂–COOH, ¿cuántos O lleva el carbono del grupo ácido?', [D.acido, D.valencias], ['Uno con doble enlace y otro en el OH.'], 'Lleva 2 oxígenos.', DIB('CH₃–CH₂–COOH')),
    ej(1, 'Un éster corto', '¿A qué familia pertenece H–COO–CH₃?', [D.acido], ['El carbono del C=O tiene un H a un lado y un O unido a un CH₃ al otro.'], 'Es un éster.', DIB('H–COO–CH₃')),
    ej(2, 'Ponerle nombre a un ácido', '¿Cómo se llama CH₃–CH₂–CH₂–COOH?', [D.raices, 'El sufijo de un ácido carboxílico es ‑oico'], ['Hay cuatro carbonos, contando el del COOH: raíz «but». El sufijo del ácido es «‑oico».'], 'Ácido butanoico.', DIB('CH₃–CH₂–CH₂–COOH')),
    ej(2, 'Del ácido al éster', 'El ácido etanoico reacciona con metanol. ¿Cómo se llama el éster que se forma?', [D.ester, D.raices], ['El ácido da «etanoato» y el metanol da «de metilo».'], 'Etanoato de metilo.', DIB('CH₃–COO–CH₃')),
    ej(2, 'Cortar un éster', '¿De qué ácido y de qué alcohol sale CH₃–CH₂–COO–CH₃?', [D.ester, D.acido, D.raices], ['El carbono del C=O y los que van con él forman el ácido de tres carbonos. Lo que sigue al O es un CH₃: el metanol.'], 'Del ácido propanoico y del metanol.', DIB('CH₃–CH₂–COO–CH₃')),
    ej(2, 'La fórmula del éster', '¿Cuál es la fórmula molecular de CH₃–COO–CH₂–CH₃?', [D.valencias], [['Sumo cuatro carbonos y dos oxígenos; los hidrógenos vienen por grupos.', '3 + 2 + 3 = 8']], 'C₄H₈O₂', DIB('CH₃–COO–CH₂–CH₃')),
    ej(2, 'Un ácido con anillo', 'El ácido benzoico es C₆H₅–COOH. ¿Es un fenol?', [D.acido, D.oxigeno, D.anillos], ['El OH no toca el anillo: pertenece al COOH, el grupo que decide la familia.'], 'No: es un ácido carboxílico.', DIB('C₆H₅–COOH')),
    ej3('Cuál es un éster', '¿Cuál de estos compuestos es un éster?', [D.acido, D.carbonilo, D.oxigeno], ['Busco un C=O cuyo carbono tenga, además, un O que siga a otro carbono.'],
      'CH₃–CH₂–COO–CH₂–CH₃', [['CH₃–CH₂–COOH', 'es un ácido: ese O lleva H'], ['CH₃–CO–CH₂–CH₃', 'es una cetona: no hay un segundo O'], ['CH₃–O–CH₂–CH₃', 'es un éter: no hay C=O'], ['CH₃–CH(OH)–CHO', 'es un aldehído con un alcohol: no hay COO']], 'C'),
    ej3('Del éster a sus partes', 'El propanoato de etilo es CH₃–CH₂–COO–CH₂–CH₃. ¿De qué ácido y de qué alcohol se obtiene?', [D.ester, D.raices], ['El carbono del C=O es del ácido: van tres. Lo que sigue al O tiene dos.'],
      'Ácido propanoico y etanol', [['Ácido etanoico y propan-1-ol', 'cambia los carbonos de un lado al otro'], ['Ácido propanoico y metanol', 'le quita un carbono al alcohol'], ['Ácido butanoico y etanol', 'mete un carbono del alcohol en el ácido'], ['Ácido propanoico y propan-1-ol', 'le pone un carbono de más al alcohol']], 'A', DIB('CH₃–CH₂–COO–CH₂–CH₃')),
    ej3('El agua que sale', 'Se hacen reaccionar 3 mol de ácido etanoico con 3 mol de etanol, hasta agotarse. ¿Qué se forma, como máximo?', [D.ester, 'Cada molécula de ácido y cada molécula de alcohol dan un éster y un agua'], [['Cada pareja da una molécula de éster y una de agua.', '3 + 3 → 3 mol de éster + 3 mol de H₂O']],
      '3 mol de éster y 3 mol de agua', [['3 mol de éster y 6 mol de agua', 'supone dos aguas por pareja'], ['6 mol de éster y 3 mol de agua', 'suma los dos reactivos como si cada uno diera un éster'], ['3 mol de éster, sin agua', 'olvida el agua que sale'], ['1 mol de éster y 1 mol de agua', 'da lo de una sola pareja']], 'E'),
    ej3('La masa de un éster', '¿Cuál es la masa molar del etanoato de etilo, CH₃–COO–CH₂–CH₃?', ['Masas molares, en g/mol: C, 12; H, 1; O, 16', D.valencias], [['Cuento cuatro carbonos, ocho hidrógenos y dos oxígenos.', '4 · 12 + 8 · 1 + 2 · 16 = 88']],
      '88 g/mol', [['106 g/mol', 'suma el ácido y el alcohol sin restar el agua'], ['70 g/mol', 'resta dos moléculas de agua'], ['86 g/mol', 'quita dos H de más'], ['90 g/mol', 'pone dos H de más']], 'B', DIB('CH₃–COO–CH₂–CH₃')),
    ej3('Tres afirmaciones', 'Sobre CH₃–CH₂–COO–CH₃: I. Es un éster. II. Sale del ácido propanoico y del metanol. III. Su fórmula molecular es C₄H₁₀O₂. ¿Cuál es la secuencia?', [D.acido, D.ester, D.valencias], ['Tiene COO unido a otro carbono: I es verdadera. El lado del C=O tiene tres carbonos y el otro, uno: II es verdadera. Contando, salen ocho hidrógenos, no diez: III es falsa.'],
      'VVF', [['VVV', 'no descuenta los dos H que quita el C=O'], ['VFF', 'reparte mal los carbonos'], ['FVF', 'la lee como ácido y no como éster'], ['VFV', 'corta los carbonos al revés y no cuenta los H']], 'D', DIB('CH₃–CH₂–COO–CH₃')),
  ];
  const EJEMPLOS_NIT = [
    ej(1, 'La más pequeña', '¿A qué familia pertenece CH₃–NH₂?', [D.nitrogeno], ['El N está unido a un carbono que no tiene C=O.'], 'Es una amina.', DIB('CH₃–NH₂')),
    ej(1, 'Un C=O junto al N', '¿A qué familia pertenece CH₃–CONH₂?', [D.nitrogeno, D.cho], ['El N está unido al carbono de un C=O.'], 'Es una amida.', DIB('CH₃–CONH₂')),
    ej(1, 'Un triple enlace', '¿A qué familia pertenece CH₃–C≡N?', [D.nitrogeno], ['El carbono y el N se unen con un enlace triple.'], 'Es un nitrilo.', DIB('CH₃–C≡N')),
    ej(1, 'Carbonos que toca el N', 'En CH₃–NH–CH₃, ¿a cuántos carbonos está unido el N?', [D.valencias], ['Uno a cada lado, y le queda un enlace para el H.'], 'A 2 carbonos.', DIB('CH₃–NH–CH₃')),
    ej(1, 'Los H del nitrógeno', 'En la etanamina, CH₃–CH₂–NH₂, ¿cuántos H lleva el N?', [D.valencias], ['El N forma tres enlaces y uno lo gasta con el carbono.'], 'Lleva 2 H.', DIB('CH₃–CH₂–NH₂')),
    ej(2, 'Una amina con anillo', 'La anilina es C₆H₅–NH₂. ¿A qué familia pertenece?', [D.nitrogeno, D.anillos], ['El N está unido a un anillo de benceno, que no tiene ningún C=O.'], 'Es una amina.', DIB('C₆H₅–NH₂')),
    ej(2, 'Amida con metilo', '¿A qué familia pertenece CH₃–CONH–CH₃?', [D.nitrogeno, D.cho], ['El N tiene a un lado el C=O y al otro un CH₃. Basta el C=O para que sea amida.'], 'Es una amida.', DIB('CH₃–CONH–CH₃')),
    ej(2, 'La clase de una amina', '¿De qué clase es la amina CH₃–N(CH₃)–CH₃?', [D.claseN, D.valencias], ['El N tiene tres carbonos unidos y ningún H.'], 'Es una amina terciaria.', DIB('CH₃–N(CH₃)–CH₃')),
    ej(2, 'El NH₂ en medio', '¿De qué clase es la amina CH₃–CH(NH₂)–CH₃?', [D.claseN], ['El N toca un solo carbono, aunque ese carbono esté en medio de la cadena.'], 'Es una amina primaria.', DIB('CH₃–CH(NH₂)–CH₃')),
    ej(2, 'La fórmula de un nitrilo', '¿Cuál es la fórmula molecular de CH₃–CH₂–C≡N?', [D.valencias], [['Hay tres carbonos; el último no lleva H por el triple enlace.', '3 + 2 = 5 H']], 'C₃H₅N', DIB('CH₃–CH₂–C≡N')),
    ej3('Cuál es una amida', '¿Cuál de estos compuestos es una amida?', [D.nitrogeno, D.cho], ['Busco un N unido directamente al carbono de un C=O.'],
      'CH₃–CH₂–CH₂–CONH₂', [['CH₃–CH₂–NH₂', 'es una amina: no hay C=O'], ['CH₃–CO–CH₂–NH₂', 'es una amina: entre el N y el C=O hay un CH₂'], ['CH₃–CH₂–C≡N', 'es un nitrilo: hay un triple enlace'], ['CH₃–NH–CH₃', 'es una amina: no hay oxígeno']], 'C'),
    ej3('Dos nitrógenos distintos', 'En NH₂–CH₂–CH₂–CONH₂, ¿qué grupos con nitrógeno hay?', [D.nitrogeno, D.cho], [['El N de la izquierda está en un CH₂, sin C=O: amina. El de la derecha está en el carbono del C=O: amida.', 'una amina y una amida']],
      '1 amina y 1 amida', [['2 aminas', 'no mira el C=O del segundo N'], ['2 amidas', 'le atribuye el C=O a los dos N'], ['1 amina y 1 nitrilo', 'confunde el CONH₂ con un triple enlace'], ['1 amida y 1 cetona', 'separa el C=O de su N']], 'A', DIB('NH₂–CH₂–CH₂–CONH₂')),
    ej3('Cuál es secundaria', '¿Cuál de estos compuestos es una amina secundaria?', [D.claseN, D.nitrogeno], ['Busco un N unido a dos carbonos y sin C=O al lado.'],
      'CH₃–CH₂–NH–CH₂–CH₃', [['CH₃–CH(NH₂)–CH₂–CH₃', 'es primaria: el N toca un carbono'], ['CH₃–N(CH₃)–CH₂–CH₃', 'es terciaria: el N toca tres'], ['CH₃–CH₂–CONH–CH₃', 'no es amina: es una amida'], ['CH₃–CH₂–CH₂–NH₂', 'es primaria: el N toca un carbono']], 'E'),
    ej3('La fórmula de una amida', '¿Cuál es la fórmula molecular de la propanamida, CH₃–CH₂–CONH₂?', [D.valencias], [['Cuento tres carbonos; los H son 3, 2 y 2.', '3 + 2 + 2 = 7']],
      'C₃H₇NO', [['C₃H₉NO', 'pone los H como si el C=O fuera un enlace simple'], ['C₃H₉N', 'es la de la propanamina: no lleva el O'], ['C₃H₅NO', 'le quita dos H de más'], ['C₂H₅NO', 'no cuenta el carbono del C=O']], 'B', DIB('CH₃–CH₂–CONH₂')),
    ej3('Tres afirmaciones', 'Sobre CH₃–CONH₂: I. Es una amina. II. Su N está unido al carbono de un C=O. III. Su fórmula es C₂H₅NO. ¿Cuál es la secuencia?', [D.nitrogeno, D.cho, D.valencias], ['El N está unido al carbono del C=O: es amida, así que I es falsa y II verdadera. Hay dos carbonos, cinco hidrógenos, un N y un O: III es verdadera.'],
      'FVV', [['VVV', 'llama amina a todo NH₂'], ['FFV', 'no ve que el N toca el C=O'], ['FVF', 'cuenta mal los H'], ['VFF', 'lee el NH₂ como una amina suelta']], 'D', DIB('CH₃–CONH₂')),
  ];
  const EJEMPLOS_ISOM = [
    ej(1, 'Misma fórmula, otro grupo', 'El etanol, CH₃–CH₂–OH, y el metoximetano, CH₃–O–CH₃, son C₂H₆O. ¿Qué relación tienen?', [D.isomeros, D.tiposIso], ['Los átomos son los mismos y los grupos, distintos: alcohol y éter.'], 'Son isómeros de función.', DIB('CH₃–O–CH₃')),
    ej(1, 'Contar los átomos', '¿Cuál es la fórmula molecular del propanal, CH₃–CH₂–CHO?', [D.valencias], ['Tiene tres carbonos, seis hidrógenos y un oxígeno.'], 'C₃H₆O', DIB('CH₃–CH₂–CHO')),
    ej(1, 'Los átomos de la propanona', '¿Cuál es la fórmula molecular de la propanona, CH₃–CO–CH₃?', [D.valencias], ['Cada CH₃ lleva tres H y el carbono del C=O, ninguno: son tres carbonos, seis hidrógenos y un oxígeno.'], 'C₃H₆O', DIB('CH₃–CO–CH₃')),
    ej(1, 'El OH cambia de sitio', 'El propan-1-ol, CH₃–CH₂–CH₂–OH, y el propan-2-ol, CH₃–CH(OH)–CH₃, son C₃H₈O. ¿Qué tipo de isómeros son?', [D.tiposIso], ['Los dos son alcoholes y tienen la misma cadena: cambia el carbono del OH.'], 'Isómeros de posición.', DIB('CH₃–CH(OH)–CH₃')),
    ej(1, 'No todo lo parecido', '¿Son isómeros el ácido etanoico, CH₃–COOH, y el etanol, CH₃–CH₂–OH?', [D.isomeros, D.valencias], [['Sus fórmulas moleculares no coinciden.', 'C₂H₄O₂ y C₂H₆O']], 'No son isómeros.'),
    ej(2, 'Ácido y éster', '¿Qué relación hay entre CH₃–CH₂–COOH y CH₃–COO–CH₃?', [D.isomeros, D.tiposIso, D.acido], ['Los dos son C₃H₆O₂, pero uno es un ácido y el otro un éster.'], 'Son isómeros de función.', DIB('CH₃–COO–CH₃')),
    ej(2, 'La cadena se ramifica', '¿Qué tipo de isómeros son CH₃–CH₂–CH₂–CHO y CH₃–CH(CH₃)–CHO?', [D.tiposIso], ['Los dos son aldehídos C₄H₈O. Cambia la forma de la cadena de carbonos.'], 'Isómeros de cadena.', DIB('CH₃–CH(CH₃)–CHO')),
    ej(2, 'Encuentra el éter', 'Escribe un éter que sea isómero de función del propan-1-ol, CH₃–CH₂–CH₂–OH.', [D.isomeros, D.oxigeno], [['Tiene que sumar C₃H₈O con el O entre dos carbonos: un CH₃ a un lado y un CH₂–CH₃ al otro.', 'CH₃–O–CH₂–CH₃']], 'CH₃–O–CH₂–CH₃, el metoxietano.', DIB('CH₃–CH₂–CH₂–OH')),
    ej(2, 'Encuentra la cetona', 'Escribe una cetona que sea isómero de función del butanal, CH₃–CH₂–CH₂–CHO.', [D.isomeros, D.carbonilo, D.cho], [['Con cuatro carbonos, el C=O puede ir al medio.', 'CH₃–CO–CH₂–CH₃']], 'La butanona, CH₃–CO–CH₂–CH₃.', DIB('CH₃–CH₂–CH₂–CHO')),
    ej(2, 'Dos cetonas', '¿Qué relación hay entre CH₃–CO–CH₂–CH₂–CH₃ y CH₃–CH₂–CO–CH₂–CH₃?', [D.tiposIso], ['Las dos son cetonas C₅H₁₀O: cambia el carbono del C=O.'], 'Son isómeros de posición.', DIB('CH₃–CH₂–CO–CH₂–CH₃')),
    ej3('El otro C₄H₁₀O', '¿Cuál es un isómero de función de CH₃–CH₂–CH₂–CH₂–OH, C₄H₁₀O?', [D.isomeros, D.tiposIso, D.oxigeno], ['Un isómero de función necesita los mismos átomos y otro grupo: aquí, un éter de cuatro carbonos.'],
      'CH₃–CH₂–O–CH₂–CH₃', [['CH₃–CH(OH)–CH₂–CH₃', 'es un alcohol: isómero de posición'], ['CH₃–CH(CH₃)–CH₂–OH', 'es un alcohol: isómero de cadena'], ['CH₃–CO–CH₂–CH₃', 'tiene C₄H₈O, con dos H menos'], ['CH₃–CH₂–CH₂–CHO', 'tiene C₄H₈O, con dos H menos']], 'C'),
    ej3('Isómero del etanoato de etilo', '¿Cuál es un isómero de función de CH₃–COO–CH₂–CH₃, C₄H₈O₂?', [D.isomeros, D.tiposIso, D.acido], ['Busco otro grupo con C₄H₈O₂: un ácido de cuatro carbonos.'],
      'CH₃–CH₂–CH₂–COOH', [['CH₃–CH₂–COO–CH₃', 'también es C₄H₈O₂, pero es un éster: mismo grupo'], ['H–COO–CH₂–CH₂–CH₃', 'también es un éster: mismo grupo'], ['CH₃–CO–CH₂–CH₃', 'tiene C₄H₈O, con un O menos'], ['CH₃–CH₂–CH₂–CH₂–OH', 'tiene C₄H₁₀O: otra fórmula']], 'A', DIB('CH₃–COO–CH₂–CH₃')),
    ej3('Cuál par es de función', '¿Cuál de estos pares es de isómeros de función?', [D.isomeros, D.tiposIso], ['Reviso cada par: primero la fórmula, después el grupo. Solo en la E coinciden los átomos y cambia el grupo.'],
      'CH₃–CH₂–COOH y H–COO–CH₂–CH₃', [['CH₃–CH₂–CH₂–OH y CH₃–CH(OH)–CH₃', 'es de posición: los dos son alcoholes'], ['CH₃–CH₂–CH₂–CHO y CH₃–CH(CH₃)–CHO', 'es de cadena: los dos son aldehídos'], ['CH₃–COOH y CH₃–CH₂–OH', 'no son isómeros: cambia la fórmula'], ['CH₃–CO–CH₃ y CH₃–CH(OH)–CH₃', 'no son isómeros: hay dos H de diferencia']], 'E'),
    ej3('Tres afirmaciones', 'Con la fórmula C₃H₈O: I. Se puede armar un alcohol. II. Se puede armar un éter. III. Se puede armar un aldehído. ¿Cuál es la secuencia?', [D.isomeros, D.oxigeno, D.carbonilo, D.valencias], ['Con tres carbonos y ocho H hay alcoholes y un éter. Un aldehído necesita un C=O, que deja solo seis H.'],
      'VVF', [['VVV', 'le pone un C=O a la fórmula sin contar los H'], ['VFF', 'no ve que el O puede ir entre carbonos'], ['FVF', 'olvida el OH'], ['VFV', 'cambia el éter por el aldehído']], 'B'),
    ej3('Cuántas hay', '¿Cuántos compuestos distintos tienen la fórmula C₃H₈O y son alcoholes o éteres?', [D.isomeros, D.oxigeno, D.valencias], [['Con el OH: en el carbono 1 o en el 2. Con el O entre carbonos: un solo éter.', '2 + 1 = 3']],
      '3 compuestos', [['1 compuesto', 'cuenta la fórmula como si fuera una sola molécula'], ['2 compuestos', 'olvida el éter'], ['4 compuestos', 'cuenta dos veces el OH de los extremos'], ['5 compuestos', 'cuenta el mismo éter escrito de dos maneras']], 'D'),
  ];
  const EJEMPLOS_NOM = [
    ej(1, 'Un alcohol de tres carbonos', '¿Cómo se llama CH₃–CH₂–CH₂–OH?', [D.raices, D.sufijos, D.loc], ['Tres carbonos: «prop». El OH está en un extremo: carbono 1.'], 'Propan-1-ol.', DIB('CH₃–CH₂–CH₂–OH')),
    ej(1, 'Un aldehído', '¿Cómo se llama CH₃–CH₂–CHO?', [D.raices, D.sufijos], ['Tres carbonos y un CHO al final: termina en «‑al» y no necesita número.'], 'Propanal.', DIB('CH₃–CH₂–CHO')),
    ej(1, 'Una cetona', '¿Cómo se llama CH₃–CO–CH₃?', [D.raices, D.sufijos, D.loc], ['Tres carbonos y el C=O en el del medio: la única posición posible.'], 'Propanona.', DIB('CH₃–CO–CH₃')),
    ej(1, 'Un ácido', '¿Cómo se llama CH₃–CH₂–COOH?', [D.raices, D.sufijos], ['Tres carbonos contando el del COOH, y el sufijo «‑oico».'], 'Ácido propanoico.', DIB('CH₃–CH₂–COOH')),
    ej(1, 'Una amina', '¿Cómo se llama CH₃–CH₂–NH₂?', [D.raices, D.sufijos, D.loc], ['Dos carbonos, «et», y el sufijo «‑amina».'], 'Etanamina.', DIB('CH₃–CH₂–NH₂')),
    ej(2, 'El OH en el carbono 2', '¿Cómo se llama CH₃–CH(OH)–CH₂–CH₃?', [D.raices, D.nombres, D.loc], ['Numero desde el extremo más cercano al OH: queda en el carbono 2.'], 'Butan-2-ol.', DIB('CH₃–CH(OH)–CH₂–CH₃')),
    ej(2, 'Una cetona larga', '¿Cómo se llama CH₃–CH₂–CH₂–CO–CH₃?', [D.raices, D.sufijos, D.loc], ['Son cinco carbonos. El C=O queda más cerca del extremo derecho: carbono 2.'], 'Pentan-2-ona.', DIB('CH₃–CH₂–CH₂–CO–CH₃')),
    ej(2, 'Una amida', '¿Cómo se llama CH₃–CH₂–CH₂–CONH₂?', [D.raices, D.sufijos], ['Cuatro carbonos, contando el del C=O, y el sufijo «‑amida».'], 'Butanamida.', DIB('CH₃–CH₂–CH₂–CONH₂')),
    ej(2, 'Un nitrilo', '¿Cómo se llama CH₃–CH₂–CH₂–C≡N?', [D.raices, D.sufijos], ['El carbono del C≡N se cuenta: son cuatro, con el sufijo «‑nitrilo».'], 'Butanonitrilo.', DIB('CH₃–CH₂–CH₂–C≡N')),
    ej(2, 'El NH₂ en medio', '¿Cómo se llama CH₃–CH(NH₂)–CH₃?', [D.raices, D.sufijos, D.loc], ['Tres carbonos y el NH₂ en el del medio: carbono 2.'], 'Propan-2-amina.', DIB('CH₃–CH(NH₂)–CH₃')),
    ej3('Con una rama', '¿Cuál es el nombre IUPAC de CH₃–CH(CH₃)–CH(OH)–CH₃?', [D.raices, D.nombres, D.ramas], ['La cadena principal tiene cuatro carbonos y lleva el OH. Numero desde el lado del OH: queda en el 2 y el metil en el 3.'],
      '3-metilbutan-2-ol', [['2-metilbutan-3-ol', 'numera para la rama y no para el OH'], ['pentan-2-ol', 'mete la rama en la cadena principal'], ['2-metilbutan-2-ol', 'pone la rama y el OH en el mismo carbono'], ['3-metilbutan-3-ol', 'numera mal el OH']], 'C', DIB('CH₃–CH(CH₃)–CH(OH)–CH₃')),
    ej3('La rama que engaña', '¿Cuál es el nombre IUPAC de CH₃–CH₂–CH₂–CH(CH₂–CH₃)–CH₂–OH?', [D.raices, D.nombres, D.ramas], ['La cadena principal debe llevar el OH: desde el CH₂–OH sale una fila de cinco carbonos, y del segundo cuelga un etil.'],
      '2-etilpentan-1-ol', [['3-etilhexan-1-ol', 'cuenta la rama como parte de la cadena y agrega un carbono'], ['2-propilbutan-1-ol', 'elige la cadena más corta'], ['heptan-1-ol', 'ignora la rama'], ['2-metilpentan-1-ol', 'toma la rama como si tuviera un carbono']], 'A', DIB('CH₃–CH₂–CH₂–CH(CH₂–CH₃)–CH₂–OH')),
    ej3('Una cetona ramificada', '¿Cuál es el nombre IUPAC de CH₃–CH(CH₃)–CH₂–CO–CH₃?', [D.raices, D.sufijos, D.ramas, D.loc], ['La cadena principal tiene cinco carbonos y lleva el C=O. Numero desde el lado del C=O: queda en el 2 y la rama en el 4.'],
      '4-metilpentan-2-ona', [['2-metilpentan-4-ona', 'numera para la rama'], ['hexan-2-ona', 'mete la rama en la cadena'], ['4-metilpentan-2-ol', 'pone el sufijo de un alcohol'], ['4-metilpentanal', 'pone el sufijo de un aldehído']], 'E', DIB('CH₃–CH(CH₃)–CH₂–CO–CH₃')),
    ej3('Del nombre a la fórmula', '¿Cuál es la fórmula del 2-metilbutan-2-ol?', [D.raices, D.nombres, D.ramas], ['Cadena de cuatro carbonos, con el OH y un metil en el carbono 2.'],
      'CH₃–C(CH₃)(OH)–CH₂–CH₃', [['CH₃–CH(CH₃)–CH(OH)–CH₃', 'pone la rama y el OH en carbonos distintos'], ['CH₃–CH(CH₃)–CH₂–CH₂–OH', 'lleva el OH al extremo'], ['CH₃–CH₂–CH(CH₃)–CH₂–OH', 'es un alcohol con el OH en el carbono 1'], ['CH₃–C(CH₃)₂–OH', 'tiene una cadena de tres carbonos']], 'B'),
    ej3('Cuál nombre va', '¿Qué nombre le toca a CH₃–CH₂–CO–CH₂–CH₂–CH₃?', [D.raices, D.sufijos, D.loc], ['Seis carbonos y un C=O. Numero desde la izquierda: queda en el 3.'],
      'hexan-3-ona', [['hexan-4-ona', 'numera desde el extremo más lejano'], ['hexanal', 'lo lee como aldehído, pero el C=O no está al final'], ['pentan-3-ona', 'cuenta cinco carbonos'], ['hexan-3-ol', 'pone el sufijo de un alcohol']], 'D', DIB('CH₃–CH₂–CO–CH₂–CH₂–CH₃')),
  ];

  // ---------- Animación: el conteo que avanza solo ----------
  // «Conteo» de paso 1 que avanza 1,5 pasos por segundo; durante la animación llega con decimales, así que el paso es
  // su parte entera y da la vuelta cuando se acaba la lista (fase). Los pasos salen de los vecinos de la estructura.
  const conteo = max => ({ id: 'r', etiqueta: 'Paso del conteo', color: 'c-f', min: 0, max, paso: 1, inicio: 0, unidad: '', decimales: 0, auto: { velocidad: 1.5 } });
  const fase = (r, n) => Math.floor((r || 0) + 1e-9) % n;
  const rotulo = (m, id) => m.n.find(a => a.id === id).t;
  const vecinos = (m, id) => m.e.filter(e => e.a === id || e.b === id).map(e => ({ id: e.a === id ? e.b : e.a, orden: e.orden || 1 })).map(v => Object.assign(v, { t: rotulo(m, v.id) }));
  const conCO = (m, id) => vecinos(m, id).some(v => v.t === 'O' && v.orden === 2);
  // Pinta la molécula de la idea con el paso del momento: en los pasos, la marca violeta; al final, el grupo resaltado.
  function conMarca(k, pasos, r, extra) {
    const p = pasos[fase(r, pasos.length)];
    return { fig: p.fin ? vista(k, extra) : una(MOL[k].m, null, null, Object.assign({ resaltos: [{ atomos: p.at, color: 'f' }] }, extra)), p };
  }
  // ---------- Idea 1: el OH y el O se leen con sus vecinos ----------
  // Cambia: dónde está el oxígeno · Permanece: el resalto del grupo y la escala · Progresa: OH en cadena, OH en anillo
  // aromático, O entre carbonos · Se reserva: el ciclohexanol (OH en anillo que no es aromático) · Debe verse: a qué
  // está unido el oxígeno.
  const GRUPO_O = { etanol: 'OH en un carbono de cadena: alcohol.', metoximetano: 'O entre dos carbonos, ninguno con C=O: éter.', fenol: 'OH en un anillo aromático: fenol.' };
  const OX = { etanol: 'f2', metoximetano: 'f1', fenol: 's3' };
  const vistaO = k => vista(k, { alto: 230 });   // más alto: la manija del OH del fenol cae bajo el anillo
  // Animación: el conteo mira el O y después cada vecino (en el fenol, el carbono es del anillo aromático).
  function pasosO(k) {
    const m = MOL[k].m, O = OX[k], pasos = [];
    if (/H/.test(rotulo(m, O))) pasos.push({ at: [O], lee: 'El O lleva un H: es un OH.' });
    for (const v of vecinos(m, O)) pasos.push({ at: [O, v.id], lee: `Vecino del O: ${v.t}, carbono ${/^r/.test(v.id) ? 'de anillo aromático' : 'de cadena'}.` });
    return pasos.concat({ fin: true, lee: GRUPO_O[k] });
  }
  const vistaOViva = val => conMarca(val.k, pasosO(val.k), val.r, { alto: 230 });
  const oxigeno = {
    id: 'alcohol-fenol-eter',
    titulo: 'El oxígeno y sus vecinos',
    pregunta: '¿Qué familia forma un oxígeno según a qué esté unido?',
    temas: ['Grupos funcionales', 'Alcoholes, fenoles y éteres'],
    pieza: 'quim-molecula',
    aprendizaje: 'El mismo oxígeno da un alcohol, un fenol o un éter según sus vecinos. Un alcohol, además, es primario, secundario o terciario.',
    actividad: 'Cambiar de molécula y seguir al oxígeno y a sus vecinos.',
    ejemplos: EJEMPLOS_OXI,
    // Lee (fase 2): familias, cómo se lee el dibujo y qué mirar. Dice qué es un anillo aromático (la misión lo nombra), pero
    // no qué familia da un OH en un anillo que no lo es (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Familias de moléculas', texto: 'Las moléculas orgánicas se agrupan en familias según su grupo funcional: unos pocos átomos que deciden cómo reacciona la molécula. El alcohol de la farmacia, el etanol, es de la familia de los alcoholes.' },
        { titulo: 'Cómo se lee el dibujo', texto: 'Cada rayita es un enlace: una sola, enlace simple; dos, enlace doble. CH₃ es un carbono con tres hidrógenos, y OH, un oxígeno con su hidrógeno. Un aro de seis carbonos con enlaces dobles y simples alternados se llama anillo aromático.',
          ecuacion: ['CH₃–CH₂–OH'] },
        { titulo: 'Qué mirar', texto: 'En el juego, el conteo violeta revisa solo el oxígeno y después cada vecino. Cambia de molécula y fíjate a qué está unido el O en cada una.' },
      ],
    },
    juega: {
      consigna: 'Las tres tienen oxígeno. El conteo revisa solo a qué está unido el O. Elige otra molécula: los vecinos deciden la familia.',
      mision: { texto: 'Encuentra la molécula que tiene el OH sobre un anillo aromático.', logrado: v => v.k === 'fenol', bien: 'Listo: ese OH está en un carbono del anillo aromático.', pista: 'Mira de qué clase es el carbono que acompaña al O.' },
      leyenda: [{"s": {"v": "c-i", "t": "turquesa"}, "t": "grupo funcional, al terminar el conteo"}, {"s": {"v": "c-h", "t": "O"}, "t": "oxígeno"}, {"s": {"v": "c-f", "t": "violeta"}, "t": "lo que el conteo está mirando"}],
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
      datos: ["Fenol: un OH unido a un carbono de anillo aromático, que tiene dobles y simples alternados", "Alcohol: un OH unido a un carbono con solo enlaces simples"],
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
      haz: ['Cuenta los vecinos', 'Ponlo en un anillo', 'Mete el O al medio', 'Dilo en una frase'],
      datos: figura([[est({ fila: ['CH₃', 'CH₂', 'OH'], dx: 1.45 }), 0, 0, 'a', { desde: 1 }], [MOL.metoximetano.m, 0, 2.1, 'b', { desde: 3 }], [MOL.fenol.m, 5, 0.6, 'c', { desde: 2 }]], {
        escala: 38, alto: 270,
        resaltos: [{ atomos: ['af1', 'af2'], color: 'i', texto: 'alcohol', desde: 1 }, { atomos: ['cr3', 'cs3'], color: 'i', texto: 'fenol', desde: 2 }, { atomos: ['bf0', 'bf1', 'bf2'], color: 'i', texto: 'éter', desde: 3 }],
      }).datos,
      voz: 'Revisemos los vecinos del oxígeno en cada una.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Etanol: el OH va en un carbono con solo enlaces simples.', ecuacion: ['R–OH: alcohol'] },
          { estado: { corte: 1 }, texto: 'El carbono del OH del etanol toca un solo carbono: es un alcohol primario. Si tocara dos, sería secundario, y con tres, terciario.' },
        { estado: { corte: 2 }, texto: 'Fenol: el OH va en un carbono de un anillo aromático.', ecuacion: ['Ar–OH: fenol'] },
        { estado: { corte: 3 }, texto: 'Metoximetano: el O está entre dos carbonos y no tiene H. R y R′ son dos cadenas de carbonos, iguales o distintas.', ecuacion: ['R–O–R′: éter'] },
        { estado: { corte: 3 }, texto: 'Un grupo funcional es un patrón completo: átomos y uniones.' },
      ],
    },
    regla: {
      texto: 'Un grupo funcional es un patrón de átomos y uniones. Alcohol: OH en un carbono de solo enlaces simples. Fenol: OH en un anillo aromático. Éter: O entre dos carbonos, ninguno con C=O. Un alcohol es primario, secundario o terciario según el carbono del OH toque uno, dos o tres carbonos.',
      ecuacion: [{ llave: ['R–OH'], nota: 'alcohol' }, '   ·   ', { llave: ['Ar–OH'], nota: 'fenol' }, '   ·   ', { llave: ['R–O–R′'], nota: 'éter' }],
      condicion: 'se mira todo el entorno del oxígeno, no solo que esté. R y R′ son cadenas de carbonos, iguales o distintas; Ar es un anillo aromático; C=O es un carbono con enlace doble a un oxígeno.',
      voz: 'Primero el O, después sus dos vecinos.',
    },
    mundo: {
      hecho: "La gasolina lleva etanol",
      parrafos: [
        "Parte de la gasolina que se vende en el Perú es gasohol: gasolina mezclada con etanol. El reglamento de 2007 fijó en 7,8 % la parte de alcohol carburante, medida en volumen.",
        "El alcohol carburante es etanol anhidro desnaturalizado: casi sin agua y mezclado con otra sustancia para que solo sirva como combustible.",
      ],
      figura: DIB('CH₃–CH₂–OH'),
      pregunta: {
        texto: "El etanol es CH₃–CH₂–OH. ¿A qué familia pertenece?",
        opciones: [
          {"id": "c", "texto": "Alcohol", "correcta": true},
          {"id": "eter", "texto": "Éter", "error": "QM-O-ALCOHOL", "siFuera": "Sería éter si el O estuviera entre dos carbonos, ninguno con C=O. En el etanol el O lleva un H."},
          {"id": "fenol", "texto": "Fenol", "error": "QM-FENOL", "siFuera": "Sería fenol si el OH estuviera en un anillo aromático. El etanol no tiene anillo."},
        ],
        porque: "El OH está en un carbono con solo enlaces simples: es un alcohol.",
      },
      fuente: "Decreto Supremo 021-2007-EM, art. 7, en gob.pe",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['alcohol-fenol-eter'], s) },
    ahoraTu: { voz: 'Busca el O y revisa sus vecinos.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['alcohol-fenol-eter'], s) },
  };

  // ---------- Idea 2: el carbonilo: aldehído o cetona ----------
  // Cambia: dónde está el C=O · Permanece: la cadena de carbonos · Progresa: del extremo (con H) al medio (con dos C)
  // · Se reserva: el C=O en un anillo, donde no hay extremo ni medio · Debe verse: qué tiene el carbono del C=O además del O.
  const CARB = { propanal: 'C=O en el extremo, con un H: aldehído (‑al).', propanona: 'C=O en medio, entre dos carbonos: cetona (‑ona).', butanal: 'C=O en el extremo de cuatro carbonos: aldehído.', butanona: 'C=O en el carbono 2: cetona.' };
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
  const carbonilo = {
    id: 'aldehido-cetona',
    titulo: 'El C=O: extremo o medio',
    pregunta: '¿En qué se diferencian un aldehído y una cetona si los dos tienen C=O?',
    temas: ['Aldehídos y cetonas'],
    pieza: 'quim-molecula',
    aprendizaje: 'El carbono del C=O con un H es de aldehído; con dos carbonos vecinos, de cetona.',
    actividad: 'Correr el C=O por la cadena y contar lo que tiene al lado su carbono.',
    ejemplos: EJEMPLOS_CARB,
    // Lee: el carbonilo, los sufijos y qué mirar. No dice qué familia da un C=O en un anillo (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'El carbonilo', texto: 'Un carbono unido a un oxígeno con enlace doble, C=O, se llama carbonilo. Lo tiene la acetona del quitaesmalte y lo tienen muchas moléculas del olor de las frutas.',
          ecuacion: ['C=O'] },
        { titulo: 'Nombres que avisan', texto: 'El sufijo del nombre avisa la familia. Propanal termina en «‑al» y propanona, en «‑ona». Al jugar, verás qué estructura le toca a cada terminación.' },
        { titulo: 'Qué mirar', texto: 'El conteo revisa qué más tiene el carbono del C=O, además del oxígeno. Corre el C=O por la cadena y cuenta lo que tiene al lado ese carbono.' },
      ],
    },
    juega: {
      consigna: 'El conteo revisa solo qué más tiene el carbono del C=O: un H o dos carbonos. Corre el C=O y compara.',
      mision: { texto: 'Deja el C=O entre dos carbonos, en la molécula de tres carbonos.', logrado: v => v.k === 'propanona', bien: 'Listo: un carbono a cada lado, es una cetona.', pista: 'En el medio de la cadena el carbono del C=O no lleva H.' },
      leyenda: [{"s": {"v": "c-i", "t": "turquesa"}, "t": "grupo funcional, al terminar el conteo"}, {"s": {"v": "c-h", "t": "O"}, "t": "oxígeno"}, {"s": {"v": "c-f", "t": "violeta"}, "t": "lo que el conteo está mirando"}],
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
      datos: ["Aldehído: el carbono que tiene el doble enlace al oxígeno lleva un hidrógeno", "Cetona: ese mismo carbono está entre otros dos carbonos"],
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
      haz: ['Corre el C=O al medio', 'Cuenta los átomos'],
      datos: figura([[MOL.propanal.m, 0, 0, 'a', { desde: 1 }], [MOL.propanona.m, 0.6, 3.0, 'b', { desde: 2 }]], {
        escala: 40, alto: 260,
        resaltos: [{ atomos: ['af2', 'aa2'], color: 'i', texto: 'aldehído', desde: 1 }, { atomos: ['bf1', 'ba1'], color: 'i', texto: 'cetona', desde: 2 }],
      }).datos,
      voz: 'Comparemos el carbono del C=O en las dos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Propanal: el C=O está en el extremo y su carbono lleva un H.', ecuacion: ['R–CHO: aldehído, ‑al'] },
        { estado: { corte: 2 }, texto: 'Propanona: el C=O está en medio, con dos carbonos vecinos. R y R′ son cadenas de carbonos, iguales o distintas.', ecuacion: ['R–CO–R′: cetona, ‑ona'] },
        { estado: { corte: 2 }, texto: 'Los dos son C₃H₆O: mismo inventario, otra familia.', ecuacion: ['C₃H₆O'] },
      ],
    },
    regla: {
      texto: 'El carbonilo C=O es de aldehído si su carbono tiene un H (va en el extremo, ‑al) y de cetona si tiene dos carbonos vecinos (en medio, ‑ona).',
      ecuacion: [{ llave: ['R–CHO'], nota: 'aldehído, ‑al' }, '   ·   ', { llave: ['R–CO–R′'], nota: 'cetona, ‑ona' }],
      condicion: 'el carbono del C=O no tiene además otro O ni un N: eso ya sería otra familia.',
      voz: 'Cuenta qué rodea al carbono del C=O.',
    },
    mundo: {
      hecho: "El olor de la canela es de un aldehído",
      parrafos: [
        "La canela en rama que se hierve en la cocina huele sobre todo a cinamaldehído. La base de datos química de Estados Unidos lo llama el aldehído que le da a la canela su sabor y su olor.",
        "Su fórmula es C₆H₅–CH=CH–CHO: un anillo de benceno, una cadena con un enlace doble y, al final, el grupo CHO.",
      ],
      figura: DIB('C₆H₅–CH=CH–CHO'),
      pregunta: {
        texto: "¿Qué parte de C₆H₅–CH=CH–CHO lo hace aldehído?",
        opciones: [
          {"id": "c", "texto": "El CHO del extremo", "correcta": true},
          {"id": "anillo", "texto": "El anillo de benceno", "error": "QM-GRUPO", "siFuera": "El anillo dice que la molécula es aromática, no que sea un aldehído."},
          {"id": "doble", "texto": "El enlace C=C de la cadena", "error": "QM-CARBONILO", "siFuera": "Un C=C no tiene oxígeno. El aldehído necesita un C=O con un H."},
        ],
        porque: "El CHO es un C=O cuyo carbono lleva un H.",
      },
      fuente: "PubChem (NIH), ficha del cinamaldehído, compuesto 637511",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['aldehido-cetona'], s) },
    ahoraTu: { voz: 'Mira los vecinos del carbono del C=O.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['aldehido-cetona'], s) },
  };

  // ---------- Idea 3: ácido, éster y el agua que sale ----------
  // Cambia: qué hay junto al C=O · Permanece: el C=O · Progresa: C=O con OH (ácido), C=O con O–C (éster), y la unión
  // de ácido y alcohol · Se reserva: el agua que sale (esta unión sí la suelta) · Debe verse: de dónde salen los
  // átomos del agua.
  const ACID = { 'acido-etanoico': 'C=O con un OH en el mismo carbono: ácido carboxílico.', 'etanoato-de-metilo': 'C=O con un O que va a otro carbono: éster.', propanona: 'C=O sin O vecino: cetona, para comparar.' };
  function esterificacion(conProductos) {
    const ac = est({ fila: ['CH₃', 'C', 'OH'], arriba: { 1: ['O', 2] } }), al = est({ fila: conProductos ? ['H', 'O', 'CH₂', 'CH₃'] : ['HO', 'CH₂', 'CH₃'], dx: 1.5 });
    // Con la respuesta a la vista, el H del alcohol va suelto de su O: el marco «OH + H» encierra solo lo que sale.
    if (conProductos) [-0.1, 0.95, 2.25, 3.7].forEach((x, i) => { al.n[i].x = x; });
    const es = est({ fila: ['CH₃', 'C', 'O', 'CH₂', 'CH₃'], arriba: { 1: ['O', 2] }, dx: 1.5 }), ag = est({ fila: ['H₂O'] });
    const lista = [[ac, 0, 0, 'a'], [al, 3.7, 0, 'b']];
    if (conProductos) lista.push([es, 0, 3.4, 'c'], [ag, 7.45, 3.4, 'd']);
    const extra = { escala: 34, alto: 270, textos: [{ x: 3.1, y: -0.55, t: '+', peso: 700 }], flechas: [{ de: [3.1, 1.3], a: [3.1, 2.3] }], resaltos: [{ atomos: ['af2', 'bf0'], color: 'h', texto: 'OH + H' }] };
    if (conProductos) extra.textos.push({ x: 6.7, y: 3.4, t: '+', peso: 700 });
    // Antes de responder la Predice, ni el marco «OH + H» ni la flecha: dirían que sale agua.
    if (!conProductos) { extra.resaltos = []; extra.flechas = []; }
    return figura(lista, extra);
  }
  const acidos = {
    id: 'acido-ester',
    titulo: 'Ácido, éster y el agua',
    pregunta: '¿Cómo se distinguen un ácido y un éster, y cómo se forman?',
    temas: ['Ácidos carboxílicos y ésteres'],
    pieza: 'quim-molecula',
    aprendizaje: 'El ácido lleva OH junto al C=O; el éster, un O unido a otro carbono. Ácido más alcohol da éster y agua.',
    actividad: 'Cambiar de molécula y mirar qué está unido al carbono del C=O.',
    ejemplos: EJEMPLOS_AC,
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
      mision: { texto: 'Elige la molécula cuyo C=O tiene un O unido a otro carbono.', logrado: v => v.k === 'etanoato-de-metilo', bien: 'Listo: ese O sigue a un carbono, es un éster.', pista: 'Mira si el segundo O lleva H o continúa la cadena.' },
      leyenda: [{"s": {"v": "c-i", "t": "turquesa"}, "t": "grupo funcional, al terminar el conteo"}, {"s": {"v": "c-h", "t": "O"}, "t": "oxígeno"}, {"s": {"v": "c-f", "t": "violeta"}, "t": "lo que el conteo está mirando"}],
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
      datos: ["Ácido etanoico: C₂H₄O₂. Etanol: C₂H₆O", "Etanoato de etilo, el éster que se forma: C₄H₈O₂"],
      voz: 'Haz el inventario de átomos antes y después.',
      opciones: [
        { id: 'c', texto: 'Sí: sale una molécula de agua', correcta: true },
        { id: 'nada', texto: 'No: todo queda en el éster', error: 'QM-ESTER-AGUA', siFuera: 'Así pasa cuando dos moléculas se suman y no sobra nada. Aquí el OH del ácido y un H del alcohol salen como agua.' },
        { id: 'h2', texto: 'Sí: sale hidrógeno, H₂', error: 'QM-ESTER-AGUA', siFuera: 'Saldría H₂ si se juntaran dos H solos. El H se va con el OH del ácido.' },
      ],
      dibujo: esterificacion(false),
      revelar: esterificacion(true),
      coincide: 'Coincide: esta unión suelta agua. No toda unión lo hace.',
      noCoincide: 'El OH del ácido y el H del alcohol forman agua.',
    },
    mira: {
      haz: ['Junta el OH y el H', 'Únelos', 'Ponle nombre'],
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
      texto: 'Ácido carboxílico: C=O con un OH en el mismo carbono (‑oico). Éster: C=O con un O que sigue a otro carbono (‑ato de ‑ilo). Un ácido y un alcohol dan un éster y agua: salen el OH del ácido y el H del alcohol, y el O del alcohol se queda en el éster.',
      ecuacion: [{ llave: ['CH₃COOH'], nota: 'ácido' }, ' + ', { llave: ['CH₃CH₂OH'], nota: 'alcohol' }, ' ⇌ ', { llave: ['CH₃COOCH₂CH₃'], nota: 'éster' }, ' + ', { llave: ['H₂O'], nota: 'sale agua', color: 'c-h' }],
      condicion: 'el ácido y el alcohol reaccionan con un catalizador ácido. Es un equilibrio: una parte del ácido y del alcohol queda sin reaccionar.',
      voz: 'Al nombrar el éster, el ácido va primero.',
    },
    mundo: {
      hecho: "El diésel lleva ésteres",
      parrafos: [
        "Desde 2011, el diésel que se comercializa en el Perú debe ser Diesel B5: 95 partes de diésel y 5 de biodiesel, en volumen.",
        "El reglamento define el biodiesel como un combustible de ésteres de ácidos grasos, que se obtiene de aceites vegetales o grasas animales.",
      ],
      figura: DIB('CH₃–CH₂–COO–CH₃'),
      pregunta: {
        texto: "El biodiesel está hecho de ésteres. ¿Cómo es el grupo de un éster?",
        opciones: [
          {"id": "c", "texto": "Un C=O con un O unido a otro carbono", "correcta": true},
          {"id": "acido", "texto": "Un C=O con un OH", "error": "QM-ACIDO-ESTER", "siFuera": "Ese es el grupo de un ácido carboxílico: su O lleva H."},
          {"id": "cetona", "texto": "Un C=O entre dos carbonos, sin otro O", "error": "QM-GRUPO", "siFuera": "Ese es el grupo de una cetona: tiene un solo oxígeno."},
        ],
        porque: "El éster es un COO unido a otro carbono. La figura muestra un éster pequeño; los del biodiesel tienen cadenas mucho más largas.",
      },
      fuente: "D. S. 021-2007-EM, arts. 4 y 9, en gob.pe",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['acido-ester'], s) },
    ahoraTu: { voz: 'Mira qué sigue al C=O: un OH o un O con otro carbono.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['acido-ester'], s) },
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
  const nitrogeno = {
    id: 'amina-amida-nitrilo',
    titulo: 'El nitrógeno y su carbono',
    pregunta: '¿Cuándo un nitrógeno es de amina, de amida o de nitrilo?',
    temas: ['Aminas, amidas y nitrilos'],
    pieza: 'quim-molecula',
    aprendizaje: 'La familia sale del carbono vecino del N: sin C=O es amina, con C=O es amida y con triple enlace es nitrilo.',
    actividad: 'Cambiar de molécula y revisar el carbono que acompaña al N.',
    ejemplos: EJEMPLOS_NIT,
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
      mision: { texto: 'Elige la molécula cuyo N está junto a un C=O.', logrado: v => v.k === 'etanamida', bien: 'Listo: N unido al carbono de un C=O, es una amida.', pista: 'Busca un oxígeno cerca del nitrógeno.' },
      leyenda: [{"s": {"v": "c-i", "t": "turquesa"}, "t": "grupo funcional, al terminar el conteo"}, {"s": {"v": "c-o", "t": "N"}, "t": "nitrógeno"}, {"s": {"v": "c-f", "t": "violeta"}, "t": "lo que el conteo está mirando"}],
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
      datos: ["Amina: nitrógeno unido a carbonos que no tienen doble enlace a un oxígeno", "Amida: nitrógeno unido a un carbono que tiene doble enlace a un oxígeno"],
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
      haz: ['Cuenta los carbonos del N', 'Ponle un C=O al lado', 'Mira quién jala'],
      datos: figura([[MOL.etilamina.m, 0, 0, 'a', { desde: 1 }], [MOL.propanamida.m, -0.6, 2.9, 'b', { desde: 2 }]], {
        escala: 40, alto: 260,
        resaltos: [{ atomos: ['af1', 'af2'], color: 'i', texto: 'amina', desde: 1 }, { atomos: ['bf2', 'ba2', 'bf3'], color: 'i', texto: 'amida', desde: 2 }],
      }).datos,
      voz: 'Comparemos el carbono vecino del N.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Etanamina: el N va unido a un carbono de cadena.', ecuacion: ['R–NH₂: amina'] },
          { estado: { corte: 1 }, texto: 'En la etanamina, el N toca un solo carbono: es una amina primaria. Con dos carbonos sería secundaria y con tres, terciaria.' },
        { estado: { corte: 2 }, texto: 'Propanamida: el N va unido al carbono de un C=O.', ecuacion: ['R–CO–NH₂: amida'] },
        { estado: { corte: 2 }, texto: 'El C=O jala los electrones del N: la amida casi no es básica.' },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q26): la amina también puede llevar
      // un anillo aromático (anilina); es NH₃ con uno o más H cambiados por grupos de carbono, y el NH₃ solo no es amina.
      texto: 'Amina: amoniaco con uno o más H cambiados por grupos de carbono, de cadena o de anillo, sin C=O junto al N. Amida: N unido al carbono de un C=O. Nitrilo: N con triple enlace al carbono final. Una amina es primaria, secundaria o terciaria según el N esté unido a uno, dos o tres carbonos.',
      ecuacion: [{ llave: ['R–NH₂'], nota: 'amina' }, '   ·   ', { llave: ['R–CO–NH₂'], nota: 'amida' }, '   ·   ', { llave: ['R–C≡N'], nota: 'nitrilo' }],
      condicion: 'se mira el carbono vecino del N. Una amida y una amina con NH₂ no se comportan igual.',
      voz: 'NH₂ no basta: mira el carbono de al lado.',
    },
    mundo: {
      hecho: "El nailon repite un grupo amida",
      parrafos: [
        "El nailon es una poliamida: una molécula muy larga en la que el grupo amida se repite una y otra vez.",
        "Como fibra se usa en muchas cosas, desde la ropa hasta las cuerdas.",
      ],
      figura: DIB('CH₃–CONH–CH₃'),
      pregunta: {
        texto: "En una poliamida, ¿cómo es el nitrógeno del grupo que se repite?",
        opciones: [
          {"id": "c", "texto": "Unido al carbono de un C=O", "correcta": true},
          {"id": "amina", "texto": "Unido solo a carbonos sin C=O", "error": "QM-N-AMINA", "siFuera": "Así es una amina. El nailon es una poliamida: su N tiene al lado un C=O."},
          {"id": "nitrilo", "texto": "Unido a un carbono con enlace triple", "error": "QM-N-AMINA", "siFuera": "Así es un nitrilo, no una amida."},
        ],
        porque: "En el grupo amida, el N está unido al carbono de un C=O. La figura muestra una amida pequeña.",
      },
      fuente: "OpenStax, Organic Chemistry, sección 21.9, en openstax.org",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['amina-amida-nitrilo'], s) },
    ahoraTu: { voz: 'Encuentra el N y revisa su carbono vecino.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['amina-amida-nitrilo'], s) },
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
  const isomeria = {
    id: 'isomeria-funcion',
    titulo: 'Misma fórmula, otra familia',
    pregunta: 'Si dos compuestos tienen la misma fórmula molecular, ¿son el mismo?',
    temas: ['Isomería de función'],
    pieza: 'quim-molecula',
    aprendizaje: 'Isómeros de función: misma fórmula y distinto grupo. Se distinguen de los de posición y de cadena.',
    actividad: 'Contar los átomos de dos moléculas y comparar sus grupos.',
    ejemplos: EJEMPLOS_ISOM,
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
      mision: { texto: 'Encuentra el par en el que cada molécula tiene dos oxígenos.', logrado: v => v.k === 'c2h4o2', bien: 'Listo: un ácido y un éster con la misma fórmula.', pista: 'Mira cuántos O dice cada fórmula.' },
      leyenda: [{"s": {"v": "c-i", "t": "turquesa"}, "t": "grupo funcional, al terminar el conteo"}, {"s": {"v": "c-h", "t": "O"}, "t": "oxígeno"}, {"s": {"v": "c-f", "t": "violeta"}, "t": "átomos que se están contando"}],
      voz: 'Mismo inventario de átomos; mira dónde están.',
      controles: [{ id: 'k', etiqueta: 'Fórmula', opciones: Object.keys(PARES).map(k => ({ valor: k, texto: PARES[k].f })) }, conteo(4)],
      dibujo: val => parVivo(val).fig,
      lectura: val => [parVivo(val).p.lee],
      minimo: 3,
      // Sin arrastre: se elige un par de fórmulas; no hay nada que agarrar que lleve de un par a otro.
    },
    predice: {
      pregunta: 'El etanol hierve a 78 °C. El metoximetano tiene la misma fórmula, C₂H₆O. ¿Cómo es su punto de ebullición?',
      datos: ["Las moléculas de etanol se atraen entre sí con puentes de hidrógeno: un H unido a O atrae el O de otra", "Hervir es separar las moléculas: mientras más se atraen, más temperatura hace falta"],
      voz: 'Piensa en qué une a las moléculas entre sí.',
      opciones: [
        { id: 'c', texto: 'Mucho menor', correcta: true },
        { id: 'igual', texto: 'Igual: tiene los mismos átomos', error: 'FO1', siFuera: 'Sería igual si fueran la misma sustancia. El grupo distinto cambia cómo se atraen.' },
        { id: 'mayor', texto: 'Mayor: su O está en el centro', error: 'FO2', siFuera: 'Sería mayor si sus moléculas se unieran con más fuerza. Sin H en el O, no forman puentes.' },
      ],
      dibujo: par('c2h6o'),
      revelar: par('c2h6o', { textos: [{ x: 4.2, y: 0, t: '78 °C', color: 'h' }, { x: 4.2, y: 2.6, t: '−25 °C', color: 'h' }] }),
      coincide: 'Coincide: el éter hierve mucho antes.',
      noCoincide: 'El metoximetano hierve a −25 °C: sus moléculas no forman puentes de hidrógeno.',
    },
    // Hallazgo 9: la misma pieza con otro dibujo, a propósito. El juego compara el par (dos grupos); «Mira» pone dos
    // moléculas de etanol juntas porque la ebullición depende de lo que une a las moléculas entre sí.
    mira: {
      haz: ['Acércale otra igual', 'Compara con el éter', 'Mira los termómetros'],
      datos: (() => { const d = puentes(true).datos; d.enlaces[d.enlaces.length - 1].desde = 2; d.textos[0].desde = 2; return d; })(),
      voz: 'Miremos dos moléculas de etanol juntas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el etanol, el O lleva un H unido.', ecuacion: ['CH₃CH₂–O–H'] },
        { estado: { corte: 2 }, texto: 'Ese H se atrae con el O de la molécula vecina.', ecuacion: ['O–H ··· O'] },
        { estado: { corte: 2 }, texto: 'El éter no tiene H en su O: no forma esos puentes.', ecuacion: ['CH₃–O–CH₃'] },
        { estado: { corte: 2 }, texto: 'Por eso el etanol hierve a 78 °C y el éter, a −25 °C.' },
      ],
    },
    regla: {
      texto: 'Isómeros de función: misma fórmula molecular y distinto grupo funcional. Si el grupo es el mismo y cambia de carbono, son de posición; si cambia la forma de la cadena, son de cadena.',
      ecuacion: [{ llave: ['C₂H₆O'], nota: 'misma fórmula' }, '   ·   ', 'etanol: 78\u00a0°C', '   ·   ', 'metoximetano: −25\u00a0°C'],
      condicion: 'los dos compuestos tienen los mismos átomos. Comparar sus puntos de ebullición por el grupo funcional sirve cuando el resto de la estructura es parecido: el grupo no decide solo todas las propiedades.',
      voz: 'Misma fórmula no es misma sustancia.',
    },
    mundo: {
      hecho: "Dos azúcares con la misma fórmula",
      parrafos: [
        "El azúcar de mesa está hecho de una unidad de glucosa y una de fructosa. Cada una, por separado, tiene la misma fórmula molecular que la otra: C₆H₁₂O₆.",
        "La glucosa lleva un grupo aldehído y la fructosa, uno de cetona. Además, las dos llevan varios grupos OH repartidos a lo largo de la cadena.",
      ],
      figura: Object.assign({ pieza: 'quim-molecula' }, par('c3h6o')),
      pregunta: {
        texto: "La glucosa y la fructosa tienen C₆H₁₂O₆; una es aldehído y la otra, cetona. ¿Qué son entre sí?",
        opciones: [
          {"id": "c", "texto": "Isómeros de función", "correcta": true},
          {"id": "pos", "texto": "Isómeros de posición", "error": "QM-ISO-POSICION", "siFuera": "En los de posición el grupo es el mismo y cambia de carbono. Aquí el grupo es otro."},
          {"id": "misma", "texto": "La misma sustancia", "error": "FO3", "siFuera": "Tienen los mismos átomos, pero unidos de otra forma: son sustancias distintas."},
        ],
        porque: "Misma fórmula y distinto grupo: isómeros de función. La figura muestra el mismo caso con tres carbonos.",
      },
      fuente: "OpenStax, Biology 2e, sección 3.2, en openstax.org",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['isomeria-funcion'].slice(1), s) },
    ahoraTu: { voz: 'Primero la fórmula; después, el grupo.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['isomeria-funcion'], s) },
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
    pregunta: '¿Cómo se arma el nombre IUPAC de un compuesto con un solo grupo?',
    temas: ['Nomenclatura de compuestos monofuncionales'],
    pieza: 'quim-molecula',
    aprendizaje: 'La cadena principal lleva el grupo, se numera para darle el número menor y el sufijo dice la familia.',
    actividad: 'Correr el OH por la cadena y comparar los dos sentidos de numerar.',
    ejemplos: EJEMPLOS_NOM,
    // Lee: cómo se lee un nombre, las raíces y qué mirar. No dice qué cadena es la principal (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Un nombre que se lee', texto: 'El alcohol isopropílico de los limpiadores de pantallas se llama propan-2-ol. «Prop» dice tres carbonos, «‑ol» dice alcohol y el 2, en qué carbono está el OH: es el localizador.',
          ecuacion: ['prop · an · ', { v: 'c-d', t: '2' }, ' · ol'] },
        { titulo: 'Las raíces', texto: 'Met, et, prop, but, pent y hex dicen 1, 2, 3, 4, 5 y 6 carbonos. Las reglas para armar los nombres las fija la IUPAC, la unión internacional de químicos.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el OH recorre la cadena solo. Cambia el extremo desde el que se numera y compara el número verde que le toca al OH.' },
      ],
    },
    juega: {
      consigna: 'El OH recorre la cadena solo; también puedes arrastrarlo. Elige desde qué extremo numerar: el nombre siempre usa el número menor.',
      mision: { texto: 'Lleva el OH al carbono 4 y numera desde el lado que da el número menor.', logrado: v => Math.round(v.p) === 4 && v.d === 'der', bien: 'Listo: contando desde la derecha, el OH queda en el 2.', pista: 'Prueba los dos extremos y compara el número verde.' },
      leyenda: [{"s": {"v": "c-d", "t": "número"}, "t": "carbono del OH"}, {"s": {"v": "c-h", "t": "O"}, "t": "oxígeno"}],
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
      datos: ["El sufijo ‑ol nombra el OH, y el número dice en qué carbono está", "Cada rama se nombra aparte, con el número del carbono donde cuelga"],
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
      haz: ['Numera la cadena', 'Mira la rama', 'Júntalo todo'],
      datos: figura([[rama(), 0, 0, '']], {
        escala: 40, alto: 230,
        resaltos: [{ atomos: ['o', 'c1', 'c2', 'c3', 'c4'], color: 'i', desde: 1 }, { atomos: ['e1', 'e2'], color: 'f', desde: 3 }],
        textos: [{ x: 1.25, y: 0.95, t: '1', color: 'd', desde: 2 }, { x: 2.5, y: 0.95, t: '2', color: 'd', desde: 2 }, { x: 3.75, y: 0.95, t: '3', color: 'd', desde: 2 }, { x: 5.0, y: 0.95, t: '4', color: 'd', desde: 2 }, { x: 3.6, y: -1.8, t: 'etil', color: 'f', desde: 3 }],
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
      texto: 'Para nombrar: la cadena principal lleva el grupo funcional; se numera para darle el número menor; las ramas van con su número (CH₃ es metil; CH₂–CH₃, etil); al final, el sufijo (‑ol, ‑al, ‑ona, ‑oico).',
      ecuacion: [{ llave: ['2-etilbutan-', { v: 'c-d', t: '1' }, '‑ol'], nota: 'rama, cadena, sufijo' }],
      condicion: 'hay un solo grupo funcional. El número se omite si el grupo solo cabe en un carbono, como en la propanona, y con los sufijos ‑al y ‑oico. Con varios grupos o con enlaces dobles en la cadena hacen falta más reglas.',
      voz: 'Primero el grupo, después el largo.',
    },
    mundo: {
      hecho: "El ácido del vinagre tiene dos nombres",
      parrafos: [
        "Con las reglas de esta unidad, el ácido de dos carbonos se llama ácido etanoico.",
        "La IUPAC, en sus recomendaciones de 2013, mantiene además «ácido acético» y lo marca como el nombre preferido. Los dos nombres se refieren al mismo compuesto, cuya fórmula es CH₃–COOH.",
        "En los problemas de esta unidad marcas «ácido etanoico»; si una pregunta solo trae «ácido acético», es el mismo compuesto y también vale.",
      ],
      figura: DIB('CH₃–COOH'),
      pregunta: {
        texto: "Con las reglas de la unidad, ¿cómo se llama CH₃–COOH?",
        opciones: [
          {"id": "c", "texto": "Ácido etanoico", "correcta": true},
          {"id": "met", "texto": "Ácido metanoico", "error": "QM-CONTEO", "siFuera": "«Met» es un carbono. Hay dos, contando el del COOH."},
          {"id": "al", "texto": "Etanal", "error": "QM-SUFIJO", "siFuera": "«‑al» es para un aldehído, con CHO. Aquí hay COOH: «ácido …oico»."},
        ],
        porque: "Dos carbonos, «et», y el grupo COOH, «‑oico».",
      },
      fuente: "IUPAC, Blue Book 2013, P-65.1.1.1, en iupac.qmul.ac.uk",
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['nombrar-monofuncional'], s) },
    ahoraTu: { voz: 'Numera desde el extremo más cercano al grupo.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['nombrar-monofuncional'], s) },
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
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    letras: { R: 'una cadena de carbonos', 'R′': 'otra cadena de carbonos, igual o distinta', C: 'átomo de carbono', H: 'átomo de hidrógeno', O: 'átomo de oxígeno', N: 'átomo de nitrógeno' },
    requiere: ['/plantillas/funciones-organicas-practica/motor.js', '/nucleo/kit/piezas/quim-molecula.js', '/plantillas/funciones-organicas/motor.js', '/nucleo/organica3d.js', '/nucleo/kit/piezas/quim-organica-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/funciones-organicas.js'],
    historia: {
      texto: 'Para ordenar las sustancias orgánicas había que mirar más allá de la fórmula completa. En 1832, Liebig y Wöhler notaron que un grupo de átomos pasaba intacto de una sustancia a otra en varias reacciones. Esa búsqueda de partes que conservan su identidad llevó, con el tiempo, a la idea actual de grupo funcional: alcoholes, ácidos o amidas se comportan de forma parecida.',
      pregunta: '¿Qué parte de una molécula conviene mirar primero?',
      fuente: { titulo: 'OpenStax, Organic Chemistry, §3.1', url: 'https://openstax.org/books/organic-chemistry/pages/3-1-functional-groups' },
    },
    // Laboratorio (docs/teoria.md §4b): sin preguntas. La primera mesa es más rica que los juegos: tres grupos,
    // cadenas de 3 a 6 y el nombre armado por el código, con dos manijas (el grupo y el extremo de la cadena).
    // La segunda junta todas las moléculas de la unidad que comparten fórmula. La lectura dice entradas y resultado.
    glosario: [
      {"termino": "grupo funcional", "simple": "Los átomos que dicen a qué familia pertenece una molécula.", "def": "Átomo o grupo de átomos que decide cómo reacciona una molécula orgánica y a qué familia pertenece.", "ejemplos": ["El OH del etanol, CH₃–CH₂–OH.", "El C=O de la propanona, CH₃–CO–CH₃.", "El NH₂ de la etanamina, CH₃–CH₂–NH₂."], "ver": ["alcohol"], "formas": ["grupo funcional", "grupos funcionales"]},
      {"termino": "alcohol", "simple": "Un OH en un carbono de solo enlaces simples.", "def": "Compuesto con un OH en un carbono de solo enlaces simples. Primario, secundario o terciario según sus carbonos vecinos.", "ejemplos": ["Etanol, CH₃–CH₂–OH: primario.", "Propan-2-ol, CH₃–CH(OH)–CH₃: secundario.", "2-metilpropan-2-ol, CH₃–C(CH₃)(OH)–CH₃: terciario."], "ver": ["fenol", "grupo funcional"], "formas": ["alcohol", "alcoholes"]},
      {"termino": "fenol", "simple": "Un OH sobre un anillo aromático.", "def": "Compuesto con un OH unido directamente a un anillo aromático.", "ejemplos": ["Fenol, C₆H₅–OH.", "4-metilfenol, HO–C₆H₄–CH₃.", "Benceno con dos OH, HO–C₆H₄–OH."], "ver": ["alcohol"], "formas": ["fenol", "fenoles"]},
      {"termino": "éter", "simple": "Un oxígeno entre dos carbonos, ninguno con C=O.", "def": "Compuesto con un oxígeno entre dos carbonos, C–O–C, y ninguno de los dos tiene C=O.", "ejemplos": ["Metoximetano, CH₃–O–CH₃.", "Metoxietano, CH₃–O–CH₂–CH₃.", "Metoxibenceno, C₆H₅–O–CH₃."], "ver": ["isómero de función"], "formas": ["éter", "éteres"]},
      {"termino": "carbonilo", "simple": "Un carbono con doble enlace a un oxígeno.", "def": "Grupo C=O: un carbono unido a un oxígeno por un enlace doble.", "ejemplos": ["El C=O del etanal, CH₃–CHO.", "El C=O de la propanona, CH₃–CO–CH₃.", "El C=O del ácido etanoico, CH₃–COOH."], "ver": ["aldehído", "cetona"]},
      {"termino": "aldehído", "simple": "Un C=O con H, al final de la cadena.", "def": "Compuesto con el C=O en el extremo de la cadena, con un H en ese mismo carbono.", "ejemplos": ["Metanal, H–CHO.", "Etanal, CH₃–CHO.", "Propanal, CH₃–CH₂–CHO."], "ver": ["cetona", "carbonilo"], "formas": ["aldehído", "aldehídos"]},
      {"termino": "cetona", "simple": "Un C=O entre dos carbonos.", "def": "Compuesto con el C=O en medio de la cadena, entre dos carbonos.", "ejemplos": ["Propanona, CH₃–CO–CH₃.", "Butanona, CH₃–CO–CH₂–CH₃.", "Pentan-3-ona, CH₃–CH₂–CO–CH₂–CH₃."], "ver": ["aldehído", "carbonilo"], "formas": ["cetona", "cetonas"]},
      {"termino": "ácido carboxílico", "simple": "Un C=O con un OH en el mismo carbono.", "def": "Compuesto con el grupo COOH: un C=O y un OH en el mismo carbono.", "ejemplos": ["Ácido metanoico, H–COOH.", "Ácido etanoico, CH₃–COOH.", "Ácido propanoico, CH₃–CH₂–COOH."], "ver": ["éster"], "formas": ["ácido carboxílico", "ácidos carboxílicos"]},
      {"termino": "éster", "simple": "Un C=O con un O que sigue a otro carbono.", "def": "Compuesto cuyo nombre tiene una parte de un ácido y otra de un alcohol; su grupo es COO entre carbonos.", "ejemplos": ["Metanoato de metilo, H–COO–CH₃.", "Etanoato de metilo, CH₃–COO–CH₃.", "Etanoato de etilo, CH₃–COO–CH₂–CH₃."], "ver": ["ácido carboxílico"], "formas": ["éster", "ésteres"]},
      {"termino": "amina", "simple": "Un nitrógeno unido a carbonos, sin C=O al lado.", "def": "Derivada del amoniaco: nitrógeno unido a carbonos, sin C=O. Primaria, secundaria o terciaria según cuántos.", "ejemplos": ["Metanamina, CH₃–NH₂: primaria.", "N-metilmetanamina, CH₃–NH–CH₃: secundaria.", "Etanamina, CH₃–CH₂–NH₂: primaria."], "ver": ["amida"], "formas": ["amina", "aminas"]},
      {"termino": "amida", "simple": "Un nitrógeno junto a un C=O.", "def": "Compuesto con un nitrógeno unido al carbono de un C=O.", "ejemplos": ["Metanamida, H–CONH₂.", "Etanamida, CH₃–CONH₂.", "Propanamida, CH₃–CH₂–CONH₂."], "ver": ["amina", "carbonilo"], "formas": ["amida", "amidas"]},
      {"termino": "nitrilo", "simple": "Un carbono unido a un nitrógeno con enlace triple.", "def": "Compuesto con el grupo C≡N.", "ejemplos": ["Etanonitrilo, CH₃–C≡N.", "Propanonitrilo, CH₃–CH₂–C≡N.", "Butanonitrilo, CH₃–CH₂–CH₂–C≡N."], "ver": ["amida"], "formas": ["nitrilo", "nitrilos"]},
      {"termino": "isómero de función", "simple": "Misma fórmula molecular y distinto grupo funcional.", "def": "Compuestos con la misma fórmula molecular y distinto grupo funcional.", "ejemplos": ["Etanol y metoximetano: C₂H₆O.", "Propanal y propanona: C₃H₆O.", "Ácido etanoico y metanoato de metilo: C₂H₄O₂."], "ver": ["isomería de posición", "isomería de cadena"], "formas": ["isómero de función", "isómeros de función"]},
      {"termino": "isomería de posición", "simple": "El mismo grupo, en otro carbono.", "def": "Isómeros con la misma cadena y el mismo grupo, unido a carbonos distintos.", "ejemplos": ["Propan-1-ol y propan-2-ol.", "Pentan-2-ona y pentan-3-ona.", "Butan-1-ol y butan-2-ol."], "ver": ["isómero de función"], "formas": ["isómeros de posición", "isomería de posición"]},
      {"termino": "isomería de cadena", "simple": "Los mismos átomos con otra forma de cadena.", "def": "Isómeros con el mismo grupo y distinta cadena de carbonos.", "ejemplos": ["Butanal y 2-metilpropanal.", "Ácido butanoico y ácido 2-metilpropanoico.", "Butan-1-ol y 2-metilpropan-1-ol."], "ver": ["isómero de función"], "formas": ["isómeros de cadena", "isomería de cadena"]},
      {"termino": "sufijo", "simple": "La terminación del nombre, que dice la familia.", "def": "Terminación del nombre que indica la familia del compuesto.", "ejemplos": ["«‑ol»: alcohol.", "«‑al»: aldehído.", "«‑ona»: cetona."], "ver": ["localizador"], "formas": ["sufijo", "sufijos"]},
      {"termino": "localizador", "simple": "El número que dice en qué carbono está el grupo.", "def": "Número del carbono del grupo, antes del sufijo. Se omite si solo cabe una posición.", "ejemplos": ["El 2 en propan-2-ol.", "El 2 en pentan-2-ona.", "El 1 en propan-1-ol."], "ver": ["sufijo"], "formas": ["localizador", "localizadores"]},
      {"termino": "IUPAC", "simple": "La unión de químicos que fija las reglas de los nombres.", "def": "Unión Internacional de Química Pura y Aplicada: fija las reglas para nombrar los compuestos.", "ejemplos": ["Etanol es un nombre IUPAC.", "Propanona es un nombre IUPAC.", "«Ácido acético» es un nombre que la IUPAC conserva."], "ver": ["sufijo"]},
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
            bien: 'En el extremo, ese carbono lleva un H: ya es aldehído, ‑al.' },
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
