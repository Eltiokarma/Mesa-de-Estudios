/*
 * Teoría de «Química orgánica: hidrocarburos» (quimica.hidrocarburos). Molde: docs/teoria.md y
 * contenido/teoria/quimica/materia-y-energia.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 16), su historia y las precisiones de Química del
 * expediente («el nombre no sale solo de la cadena más larga»; girar no crea isómeros). Errores:
 * docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md (HC1–HC4) y atomo-enlace (EN6). Los
 * QM- son hipótesis nuevas de esta unidad.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: leer una estructura de hidrocarburo por sus uniones: cuántos H, qué familia, si es isómero y qué reacción sufre.
 *   Persona y condiciones: postulante de 4.º–5.º, celular de 360 px, sin audio; ya sabe qué es un enlace covalente.
 *   Resultado observable: escribe la fórmula molecular de una cadena o anillo, decide si dos dibujos son la misma
 *     molécula o isómeros, reconoce cis/trans y clasifica adición, sustitución, eliminación y combustión.
 *   Orden de atención: 1.º la estructura (uniones) · 2.º la lectura con la fórmula · acción: cambiar la molécula · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿girar el dibujo crea otra molécula?, ¿por qué un anillo tiene menos H?, ¿toda unión suelta agua?
 *
 * Rehecha el 22 dic 2026 (tanda B1, docs/tanda-b1/propuesta-quimica.md): pregunta, misión, Datos, 15 ejemplos y «En el
 * mundo» por idea; «Así se resuelve» y «Ahora tú» salen del motor de plantillas/hidrocarburos-practica.
 *
 * Colores (regla 4): número de carbonos n turquesa c-i, número de H naranja c-o, enlace doble o triple rojo c-h,
 * ángulo verde c-d, conteo violeta c-f. En las ideas 1 y 5 los dobles van en tinta: ahí manda el ángulo verde o la marca
 * violeta de los grupos, y el rojo no va junto al verde.
 * Animación (decisión de Gerson, 15 nov: química se mueve sola): en cada idea un control «Conteo» (paso 1) avanza solo
 * y recorre la estructura como lo haría el dedo del alumno: los enlaces de cada carbono, los H de cada grupo, los
 * enlaces del anillo, la fila de carbonos, los grupos del doble enlace o el inventario de la reacción. Lo que se está
 * contando va en violeta c-f. Cada cuadro sale de la misma estructura (nada se escribe a mano); no se dibuja ningún
 * estado intermedio inventado ni dobles que «saltan» (EN6). La mesa 3D «El enlace que gira» gira φ sola, en cámara lenta.
 * Datos (no van al alumno): ángulos ideales 109,5°, 120° y 180°; longitudes C–C 154 pm, C=C 134 pm, benceno
 * 140 pm, C≡C 120 pm (OpenStax Organic Chemistry §1.8–1.9 y §15.2). Nombres según IUPAC 2013 (P-31, P-44),
 * comprobados a mano: 2-metilbutano, 2,2-dimetilpropano, but-2-eno, 2-metilbut-2-eno, butan-2-ol.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de plantillas/hidrocarburos da las posiciones 3D de la mesa «El enlace que gira» (conformacion).
  // El de hidrocarburos-practica arma los casos de «Así se resuelve» y «Ahora tú»: los mismos de la práctica.
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/hidrocarburos/motor.js'), require('../../../nucleo/hidrocarburos3d.js'), require('../../../plantillas/hidrocarburos-practica/motor.js'))
    : fabrica(root.Kit, root.MotorHidrocarburos, root.Hidrocarburos3D, root.MotorHidroPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MH, H3, MP) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const nC = { v: 'c-i', t: 'n' };
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sb = n => String(n).split('').map(d => SUB[d]).join('');
  const formula = (c, h) => `C${c > 1 ? sb(c) : ''}H${h > 1 ? sb(h) : ''}`;

  // Gesto directo (docs/teoria.md §4b). La pieza recentra la figura con todo lo que trae, así que cada punto se
  // calcula con el encuadre del dibujo del valor actual. Con un control de opciones, la manija elige la opción cuya
  // manija (dibujada en su propio encuadre) queda más cerca del dedo: sobre su propio punto, devuelve la misma.
  const QM = () => Kit.piezas['quim-molecula'];
  // La manija va 28 px hacia afuera del átomo (lejos del centro de la figura): con 22 tapaba el subíndice de CH₃.
  const enFigura = (dib, id) => {
    const d = dib.datos, g = QM().encuadre(d), a = d.atomos.find(x => x.id === id);
    const x = g.X(a.x), y = g.Y(a.y), vx = x - 160, vy = y - g.alto / 2, L = Math.hypot(vx, vy);
    const sep = Math.abs(x + 28 * vx / (L || 1) - 160) > 154 ? 22 : 28; // en la cadena más larga no sale del dibujo
    return L < 1 ? { x, y: y + 28 } : { x: x + sep * vx / L, y: y + sep * vy / L };
  };
  const cercana = (valores, donde, pt, val, id, medida) => {
    const dist = medida || ((p, q) => Math.hypot(p.x - q.x, p.y - q.y));
    let mejor = valores[0], dm = Infinity;
    for (const o of valores) { const dd = dist(donde(Object.assign({}, val, { [id]: o })), pt); if (dd < dm - 1e-9) { dm = dd; mejor = o; } }
    return mejor;
  };

  // ---------- Estructuras: nodos [id, texto, x, y, color] y enlaces [a, b, orden, color] ----------
  // Coordenadas en unidades de la pieza quim-molecula (y hacia abajo). `mover` las traslada y les da prefijo y paso.
  function mover(est, dx, dy, pref, extra = {}) {
    return {
      atomos: est.n.map(([id, t, x, y, color]) => Object.assign({ id: pref + id, t, x: x + dx, y: y + dy }, color ? { color } : {}, extra)),
      enlaces: est.e.map(([a, b, orden, color]) => Object.assign({ a: pref + a, b: pref + b, orden: orden || 1 }, color ? { color } : {}, extra)),
    };
  }
  function figura(partes, extra = {}) {
    const d = Object.assign({ atomos: [], enlaces: [], escala: 40 }, extra);
    for (const p of partes) { d.atomos.push(...p.atomos); d.enlaces.push(...p.enlaces); }
    return { datos: d, estado: {} };
  }
  const ang = (g, r = 1) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)];

  // Fórmulas desarrolladas de C₂: el ángulo dibujado es el real (proyección plana), 0° = hacia el otro carbono.
  function dos(tipo) {
    const L = 1.3, n = [['c1', 'C', 0, 0], ['c2', 'C', L, 0]], e = [['c1', 'c2', { etano: 1, eteno: 2, etino: 3 }[tipo]]];
    const a = { etano: [109.5, -109.5, 180], eteno: [120, -120], etino: [180] }[tipo];
    a.forEach((g, k) => { const [x, y] = ang(g, 0.95); n.push([`h1${k}`, 'H', x, y]); e.push(['c1', `h1${k}`]); n.push([`h2${k}`, 'H', L - x, y]); e.push(['c2', `h2${k}`]); });
    return { n, e };
  }
  const C2 = {
    etano: { f: 'C₂H₆', lee: 'C₂H₆: solo enlaces simples · sp³ · 109,5°', ang: '109,5°', hib: 'sp³' },
    eteno: { f: 'C₂H₄', lee: 'C₂H₄: un enlace doble · sp² · 120°', ang: '120°', hib: 'sp²' },
    etino: { f: 'C₂H₂', lee: 'C₂H₂: un enlace triple · sp · 180°', ang: '180°', hib: 'sp' },
  };
  function vistaC2(tipo, conAngulo = true) {
    const p = mover(dos(tipo), 0, 0, '');
    const ex = { escala: 52, alto: 170 };
    if (conAngulo && tipo !== 'etino') ex.angulos = [{ en: 'c1', de: 'c2', a: 'h10', texto: C2[tipo].ang, color: 'd' }];
    if (tipo === 'etino') ex.textos = [{ x: 0.65, y: 0.75, t: '180°', color: 'd' }];
    return figura([p], ex);
  }
  // La manija del enlace C–C: sobre el punto medio del enlace, más arriba cuantas más líneas tiene.
  const ORDEN_C2 = { etano: 1, eteno: 2, etino: 3 };
  const manijaC2 = val => { const g = QM().encuadre(vistaC2(val.t).datos); return { x: g.X(0.65), y: g.Y(0) - 14 - 18 * (ORDEN_C2[val.t] - 1) }; };

  // ---------- Animación: el conteo que avanza solo ----------
  // Un control «Conteo» de paso 1 avanza 1,5 pasos por segundo; durante la animación llega con decimales, así que el
  // paso del recorrido es su parte entera, dando la vuelta cuando se acaba la lista (fase).
  const conteo = max => ({ id: 'r', etiqueta: 'Conteo', color: 'c-f', min: 0, max, paso: 1, inicio: 0, unidad: '', decimales: 0, auto: { velocidad: 1.5 } });
  const fase = (r, n) => Math.floor((r || 0) + 1e-9) % n;
  const SIN = 99;                                   // desde: 99 deja un rótulo armado pero oculto (el encuadre no salta)
  // Idea 1: los enlaces de cada carbono, uno por uno (los H primero, después el enlace C–C, que vale su orden).
  function cuentaC2(tipo) {
    const d = dos(tipo), pasos = [];
    for (const c of ['c1', 'c2']) {
      let suma = 0;
      for (const e of [...d.e.filter(x => x[0] === c && x[1] !== 'c1' && x[1] !== 'c2'), d.e[0]]) {
        suma += e[2] || 1; pasos.push({ c, e, suma });
      }
    }
    pasos.push({ fin: true });
    return { d, pasos };
  }
  function vistaC2Viva(val) {
    const fig = vistaC2(val.t), { d, pasos } = cuentaC2(val.t), k = fase(val.r, pasos.length), p = pasos[k];
    const pos = new Map(d.n.map(([id, , x, y]) => [id, [x, y]]));
    // Rótulo con la suma de cada enlace: afuera de su H, o sobre el enlace C–C del lado del carbono que se cuenta.
    // Visibles solo los ya contados del carbono que se mira.
    fig.datos.textos = (fig.datos.textos || []).concat(pasos.filter(q => !q.fin).map((q, j) => {
      const [c, o, orden] = q.e, C = pos.get(c), O = pos.get(o), L = Math.hypot(O[0] - C[0], O[1] - C[1]) || 1;
      const esCC = o === 'c2', xy = esCC ? [q.c === 'c1' ? 0.22 : 1.08, -0.5] : [O[0] + 0.42 * (O[0] - C[0]) / L, O[1] + 0.42 * (O[1] - C[1]) / L];
      const t = (orden || 1) > 1 ? Array.from({ length: orden }, (_, i) => q.suma - orden + 1 + i).join('·') : String(q.suma);
      return { x: xy[0], y: xy[1], t, color: 'f', desde: !p.fin && q.c === p.c && j <= k ? 0 : SIN };
    }));
    if (!p.fin) fig.datos.resaltos = [{ atomos: [p.c], color: 'f' }];
    return { fig, p };
  }

  // ---------- Idea 1: cuatro enlaces por carbono; la forma sale de los enlaces múltiples ----------
  // Cambia: el enlace entre los dos carbonos · Permanece: dos carbonos y la regla de cuatro enlaces · Progresa: simple,
  // doble, triple: menos H y ángulo más abierto · Se reserva: el propeno, donde cada carbono tiene su propia forma ·
  // Debe verse: que cada C siempre suma cuatro enlaces.
  function propeno(angulos) {
    const n = [['a', 'C', 0, 0], ['b', 'C', 1.3, 0], ['c', 'C', 1.95, 1.13]];
    const e = [['a', 'b', 2], ['b', 'c']];
    n.push(['ha', 'H', -0.65, -0.82], ['hb', 'H', -0.65, 0.82], ['hc', 'H', 1.95, -0.82]);
    e.push(['a', 'ha'], ['a', 'hb'], ['b', 'hc']);
    // Carbono del CH₃: su vecino b está a −120°; dos H a 109,5° de ese enlace (dibujados con su ángulo real) y el
    // tercero en proyección.
    for (const [id, g] of [['h3', -10.5], ['h1', 130.5], ['h2', 60]]) { const [x, y] = ang(g, 0.95); n.push([id, 'H', 1.95 + x, 1.13 + y]); }
    e.push(['c', 'h1'], ['c', 'h2'], ['c', 'h3']);
    const extra = { escala: 44, alto: 200 };
    if (angulos) extra.angulos = [{ en: 'c', de: 'b', a: 'h3', texto: '109,5°', color: 'd' }, { en: 'a', de: 'b', a: 'ha', texto: '120°', color: 'd' }];
    return figura([mover({ n, e }, 0, 0, '')], extra);
  }
  // ---------- Dibujo de una semidesarrollada cualquiera (ejemplos, «Así se resuelve» y «Ahora tú») ----------
  // La cadena más larga va en zigzag; las ramas salen hacia afuera; alrededor de un enlace triple todo queda en línea.
  // Los átomos y las uniones los lee el motor (MH.molecula): el dibujo no puede decir otra cosa que la fórmula.
  function estDe(s) {
    const m = MH.molecula(s), vec = m.at.map(() => []), P = [], hal = i => m.at[i].el !== 'C';
    m.en.forEach(e => { vec[e.a].push([e.b, e.o]); vec[e.b].push([e.a, e.o]); });
    let larga = [];
    const anda = c => { if (c.length > larga.length) larga = c; for (const [o] of vec[c[c.length - 1]]) if (!hal(o) && !c.includes(o)) anda([...c, o]); };
    m.at.forEach((a, i) => { if (!hal(i)) anda([i]); });
    const enLinea = i => vec[i].some(v => v[1] === 3), L = 1.2; let g = larga.length > 5 ? 45 : 28; // las largas, más quebradas: caben sin encoger las uniones
    larga.forEach((i, k) => {
      if (!k) { P[i] = [0, 0]; return; }
      const p = larga[k - 1];
      if (k > 1 && !enLinea(p)) g = -g;
      P[i] = [P[p][0] + L * Math.cos(g * Math.PI / 180), P[p][1] + L * Math.sin(g * Math.PI / 180)];
    });
    const cuelga = (i, prev) => {
      const puestos = vec[i].filter(v => P[v[0]]), faltan = vec[i].filter(v => !P[v[0]]).map(v => v[0]);
      let ax = 0, ay = 0; for (const [o] of puestos) { const dx = P[o][0] - P[i][0], dy = P[o][1] - P[i][1], q = Math.hypot(dx, dy); ax -= dx / q; ay -= dy / q; }
      const base = Math.abs(ax) + Math.abs(ay) < 1e-6 ? 90 : prev !== undefined || puestos.length < 2 ? Math.atan2(ay, ax) * 180 / Math.PI : ay >= 0 ? 90 : -90;
      faltan.forEach((o, j) => { const q = base + (faltan.length === 1 ? 0 : (j - (faltan.length - 1) / 2) * 76); P[o] = [P[i][0] + L * Math.cos(q * Math.PI / 180), P[i][1] + L * Math.sin(q * Math.PI / 180)]; });
      faltan.forEach(o => cuelga(o, i));
    };
    larga.forEach(i => cuelga(i));
    return { n: m.at.map((a, i) => [`s${i}`, a.el === 'C' ? `C${a.h ? 'H' : ''}${a.h > 1 ? sb(a.h) : ''}` : a.el, P[i][0], P[i][1]]), e: m.en.map(e => [`s${e.a}`, `s${e.b}`, e.o, e.o > 1 ? 'h' : null]), larga: larga.map(i => `s${i}`) };
  }
  const FIG = (est, extra = {}) => { const xs = est.n.map(a => a[2]), ys = est.n.map(a => a[3]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    return Object.assign({ pieza: 'quim-molecula' }, figura([mover(est, 0, 0, '')], Object.assign({ escala: Math.min(44, Math.floor(250 / Math.max(w, 1))), alto: Math.round(Math.max(110, h * 44 + 80)) }, extra))); };
  const DIB = (s, extra) => FIG(estDe(s), extra);
  // El mismo dibujo con los dobles en tinta (ideas 1 y 5: ahí manda el ángulo o los grupos, y el carmín no va junto al verde).
  const DIBT = (s, extra) => { const e = estDe(s); return FIG(Object.assign({}, e, { e: e.e.map(x => [x[0], x[1], x[2]]) }), extra); };
  // Un anillo de benceno con su cadena: los grupos de la cadena, de adentro hacia afuera.
  const CADENA_AR = { tolueno: ['CH₃'], etilbenceno: ['CH₂', 'CH₃'], estireno: ['CH', '=CH₂'], propilbenceno: ['CH₂', 'CH₂', 'CH₃'], cumeno: ['CH', '|CH₃', 'CH₃'], alilbenceno: ['CH₂', 'CH', '=CH₂'] };
  function conCadena(est, grupos, desde = 'r0') {
    const [, , x0, y0] = est.n.find(a => a[0] === desde), n = est.n.slice(), e = est.e.slice(); let x = x0, y = y0, ult = desde, g = -90;
    grupos.forEach((t, k) => {
      if (t[0] === '|') { n.push([`q${k}`, t.slice(1), x - 1.04, y - 0.6]); e.push([ult, `q${k}`]); return; }
      const doble = t[0] === '='; if (k) g = g === -30 ? 30 : -30;
      x += 1.2 * Math.cos(g * Math.PI / 180); y += 1.2 * Math.sin(g * Math.PI / 180);
      n.push([`q${k}`, doble ? t.slice(1) : t, x, y]); e.push([ult, `q${k}`, doble ? 2 : 1, doble ? 'h' : null]); ult = `q${k}`;
    });
    return { n, e };
  }
  const BENCENO1 = () => anillo(['C', 'CH', 'CH', 'CH', 'CH', 'CH'], 1.2, [2, 1, 2, 1, 2, 1]);
  const DIBAR = (k, extra) => FIG(conCadena(BENCENO1(), CADENA_AR[k]), extra);

  // ---------- Las alternativas de un ejemplo de nivel 3 ----------
  // `por` dice qué hizo el alumno para llegar a ese valor; la prueba propia rehace los numéricos desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], letra = L => ({ negrita: [L] });
  function alternativas(bien, malas, L) {
    const k = LETRAS.indexOf(L), lista = malas.map(([t, por]) => ({ t, por })); lista.splice(k, 0, { t: bien, bien: true });
    if (lista.length !== 5 || new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = [0, 1, 2, 3, 4].filter(i => i !== k), expl = [];
    malasI.forEach((i, j) => expl.push(j === 0 ? 'La ' : j === 3 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    return { alternativas: lista.map(x => x.t), explica: { texto: [...expl, '.'] }, respuesta: [letra(L), ', ', bien], letra: L };
  }
  // Un ejemplo de nivel 1 o 2, y uno de nivel 3 con sus alternativas.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, figuraE) => Object.assign({ nivel, titulo, enunciado, datos, solucion: pasos.map(p => (typeof p === 'string' ? { texto: p } : { texto: p[0], ecuacion: ecu(p[1]) })), respuesta: [respuesta] }, figuraE ? { figura: figuraE } : {});
  const ej3 = (titulo, enunciado, datos, pasos, bien, malas, L, figuraE) => { const a = alternativas(bien, malas, L), e = ej(3, titulo, enunciado, datos, pasos, bien, figuraE); return Object.assign(e, { alternativas: a.alternativas, solucion: [...e.solucion, a.explica], respuesta: a.respuesta }); };

  // ---------- Fórmulas generales con n en su color ----------
  const GRAL = { 'CₙH₂ₙ₊₂': ['2', nC, ' + 2'], 'CₙH₂ₙ₋₂': ['2', nC, ' − 2'], 'CₙH₂ₙ': ['2', nC] };
  const gral = k => ['C', { sub: ['', [nC]] }, 'H', { sub: ['', GRAL[k]] }];
  const ecu = t => [].concat(...String(t).split(/(CₙH₂ₙ₊₂|CₙH₂ₙ₋₂|CₙH₂ₙ)/).filter(Boolean).map(x => (GRAL[x] ? gral(x) : [x])));

  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» ----------
  const dibujoDe = (o, tinta) => { const d = o._datos || {}; return d.dibuja ? (tinta ? DIBT : DIB)(d.dibuja) : d.tipo === 'conteo-aromatico' ? DIBAR(d.k) : d.tipo === 'revisa-doble' ? FIG(alqueno([d.a[0], d.a[1], d.b[0], d.b[1]].map(corto), null), { escala: 40, alto: 150 }) : null; };
  const corto = t => (t === 'CH₃–CH₂' ? 'CH₃CH₂' : t.replace(/–/g, ''));
  const caso = (clave, tipos, s, banco) => { const tipo = tipos[((s % tipos.length) + tipos.length) % tipos.length]; return MP.construir(tipo, MP.crear(`hidro-${clave}|${tipo}|${s}`), banco); };
  function desdeGenerador(tipos, s, tinta) {
    const o = caso('teoria', tipos, s, 'ahoraTu'), dib = dibujoDe(o, tinta);
    return Object.assign({ pregunta: [...o.enunciado, ' ', ...o.pregunta], datos: o.datos.slice(),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: o.solucion.slice(0, -1).join(' '), ecuacion: ecu(o.solucion[o.solucion.length - 1]) } }, dib ? { dibujo: dib } : {});
  }
  // Con las listas propias del motor (banco «resuelve»): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s, tinta) {
    const o = caso('resuelve', tipos, s, 'resuelve'), dib = dibujoDe(o, tinta);
    return Object.assign({ enunciado: [...o.enunciado, ' ', ...o.pregunta, ...(o.lista ? [` ${o.lista.map((x, i) => `${i + 1}) ${x}`).join('; ')}.`] : [])], datos: o.datos.slice(), pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: p.texto }, p.ecuacion ? { ecuacion: ecu(p.ecuacion[0]) } : {})), respuesta: o.respuesta }, dib ? { dibujo: dib } : {});
  }
  // Líneas de Datos que se repiten: las del motor de la práctica y unas pocas más (definiciones y valores, nunca el paso hecho).
  const D = Object.assign({}, MP.D, {
    familias: 'Alcano: solo enlaces simples. Alqueno: un enlace doble. Alquino: un enlace triple',
    masas: 'Masas molares, en g/mol: C, 12; H, 1', masasO: 'Masas molares, en g/mol: C, 12; H, 1; O, 16',
    tiposF: 'Molecular: cuenta átomos. Semidesarrollada: muestra los grupos unidos. Desarrollada: dibuja todos los enlaces',
    cadenas: 'Lineal: una sola fila. Ramificada: con carbonos que cuelgan de la fila. Cerrada: en anillo',
    anilloH: 'En el anillo del benceno, cada carbono sin grupo lleva 1 H',
    lados: 'Cis: los dos grupos iguales van del mismo lado del doble enlace. Trans: en lados opuestos',
    raiz6: 'Cadena de 6 C: hex-; de 7: hept-; de 8: oct-. Con solo enlaces simples, el nombre termina en -ano',
    eno: 'La cadena se numera desde el extremo más cercano al doble enlace, y el nombre termina en -eno',
    combO: 'Cada CO₂ lleva 2 átomos de O; cada H₂O, 1; cada O₂, 2',
  });

  const EJEMPLOS_CAR = [
    ej(1, 'Un carbono solo', 'El metano es el hidrocarburo más pequeño: un carbono unido solo a hidrógenos. ¿Cuántos H lleva?', [D.cuatro], ['El carbono tiene que completar cuatro enlaces. Como no hay otro carbono, los cuatro son con hidrógenos.'], '4 H: su fórmula es CH₄'),
    ej(1, 'En medio de la cadena', 'En una cadena, un carbono está unido a otros dos carbonos con enlaces simples. ¿Cuántos H lleva?', [D.cuatro], [['Dos de sus cuatro enlaces ya están ocupados por los carbonos vecinos. Los que quedan son para los hidrógenos.', '4 − 2 = 2']], '2 H: es un CH₂'),
    ej(1, 'El gas de los sopletes', 'El acetileno, que se usa para soldar, es CH≡CH. ¿A qué familia de hidrocarburos pertenece?', [D.familias], ['Entre sus dos carbonos hay tres líneas: un enlace triple. Esa es la marca de los alquinos.'], 'A los alquinos'),
    ej(1, 'La forma de un carbono', 'El butano es CH₃–CH₂–CH₂–CH₃. ¿Qué hibridación tiene su segundo carbono, y qué ángulos hay a su alrededor?', [D.hib, D.ang], ['El segundo carbono está unido a dos carbonos y a dos hidrógenos, siempre con enlaces simples. Son cuatro vecinos, separados al máximo en el espacio.'], 'sp³, con ángulos de 109,5°', DIBT('CH₃–CH₂–CH₂–CH₃')),
    ej(1, 'De los carbonos a la fórmula', 'El hexano es un alcano de 6 carbonos. ¿Cuál es su fórmula molecular?', [D.alcano], [['Es una cadena abierta con solo enlaces simples: reemplazo n por 6 en la fórmula del alcano.', 'H = 2 · 6 + 2 = 14']], `${formula(6, 14)}`),
    ej(2, 'Un carbono sin hidrógenos', 'En CH₂=C(CH₃)–CH₃, el segundo carbono no lleva ningún H. ¿Cómo completa sus cuatro enlaces?', [D.cuatro, D.parentesis], ['Hacia la izquierda tiene un enlace doble, que ocupa dos de sus cuatro lugares.', ['Los otros dos son enlaces simples: uno con el CH₃ que cuelga y otro con el CH₃ de la derecha.', '2 + 1 + 1 = 4']], 'Con un doble y dos simples', DIBT('CH₂=C(CH₃)–CH₃')),
    ej(2, 'De los hidrógenos a los carbonos', 'Un alqueno de cadena abierta, con un solo enlace doble, tiene 12 H. ¿Cuántos carbonos tiene?', [D.alcano, D.pares], ['El alcano de n carbonos tiene 2n + 2 H. El enlace doble quita 2, así que el alqueno tiene 2n.', ['Igualo 2n a los 12 H del enunciado.', '2n = 12  →  n = 6']], '6 carbonos: es C₆H₁₂'),
    ej(2, 'Dos formas en una molécula', 'En CH≡C–CH₂–CH₂–CH₃, ¿cuántos carbonos son sp y cuántos son sp³?', [D.hib], ['Los dos primeros carbonos comparten el enlace triple: son sp. Ser vecino de un triple no basta; hay que tenerlo.', 'Los otros tres solo tienen enlaces simples: son sp³.'], '2 carbonos sp y 3 sp³', DIBT('CH≡C–CH₂–CH₂–CH₃')),
    ej(2, 'Contar uniones', '¿Cuántos enlaces σ tiene una molécula de propano, CH₃–CH₂–CH₃?', [D.sigma], ['Los C–H también cuentan: hay tres en cada CH₃ y dos en el CH₂. Son 8.', ['Entre carbonos hay 2 uniones simples. Cada unión simple es un σ.', '8 + 2 = 10']], '10 enlaces σ', DIBT('CH₃–CH₂–CH₃')),
    ej(2, '¿Doble o triple?', 'Una cadena abierta de 5 carbonos tiene 8 H y un solo enlace múltiple. ¿Ese enlace es doble o triple?', [D.alcano, D.pares], [['Con solo enlaces simples, 5 carbonos llevarían 12 H. Esta molécula tiene 4 menos.', '2 · 5 + 2 = 12;  12 − 8 = 4'], 'Un doble quita 2 H y un triple quita 4. Como falta un solo enlace múltiple por identificar y faltan 4 H, es triple.'], 'Triple: es un alquino'),
    ej3('Enlaces σ y π', '¿Cuántos enlaces σ y cuántos enlaces π tiene CH₂=CH–CH₂–C≡CH?', [D.sigma, D.cuatro], [['Hay 6 uniones C–H y 4 uniones entre carbonos: cada una tiene un σ. El doble aporta un π y el triple, dos.', 'σ: 6 + 4 = 10;  π: 1 + 2 = 3']], '10 σ y 3 π',
      [['4 σ y 3 π', 'olvida los enlaces C–H'], ['13 σ y 0 π', 'cuenta cada línea como σ'], ['10 σ y 6 π', 'cuenta electrones π y no enlaces'], ['8 σ y 5 π', 'toma como π todas las líneas del doble y del triple']], 'C', DIBT('CH₂=CH–CH₂–C≡CH')),
    ej3('Un alcano por su masa', 'Un alcano tiene una masa molar de 72 g/mol. ¿Cuál es su fórmula molecular?', [D.alcano, D.masas], ['Con n carbonos, la masa es 12n por los carbonos y 2n + 2 por los hidrógenos.', ['Igualo la suma a 72 y despejo.', '14n + 2 = 72  →  n = 5']], 'C₅H₁₂',
      [['C₅H₁₀', 'olvida el «+ 2» de la fórmula y suma 70 g/mol'], ['C₆H₁₄', 'divide 72 entre 12, como si toda la masa fuera de carbono'], ['C₄H₁₀', 'se queda corta: suma 58 g/mol'], ['C₅H₈', 'le pone un enlace triple a un alcano']], 'A'),
    ej3('Tres afirmaciones', 'En CH₃–C≡C–CH=CH₂: I. Hay dos carbonos sp. II. Hay tres carbonos sp². III. Hay un carbono sp³. ¿Cuál es la secuencia correcta?', [D.hib], ['Los dos del triple son sp: I es verdadera. Los dos del doble son sp², no tres: II es falsa. Solo el CH₃ tiene nada más que enlaces simples: III es verdadera.'], 'VFV',
      [['VVV', 'cuenta como sp² al carbono vecino del doble'], ['FFV', 'cuenta un solo carbono en el triple'], ['VFF', 'no ve el CH₃ del extremo'], ['FVF', 'cambia las tres']], 'E', DIBT('CH₃–C≡C–CH=CH₂')),
    ej3('Un doble y un triple juntos', 'Una cadena abierta de 9 carbonos tiene un enlace doble y un enlace triple. ¿Cuántos átomos de H lleva?', [D.alcano, D.pares], [['Con solo simples llevaría 20 H. El doble quita 2 y el triple quita 4.', '2 · 9 + 2 − 2 − 4 = 14']], '14 H',
      [['18 H', 'descuenta solo el doble'], ['16 H', 'descuenta solo el triple'], ['12 H', 'quita 4 H por cada uno'], ['20 H', 'usa la fórmula del alcano, sin descontar nada']], 'B'),
    ej3('Enlaces en 2 moles', '¿Cuántos moles de enlaces σ hay en 2 mol de propeno, CH₂=CH–CH₃?', [D.sigma], [['Una molécula tiene 6 uniones C–H y 2 uniones entre carbonos: 8 enlaces σ. En 2 mol hay el doble.', '2 · (6 + 2) = 16']], '16 mol',
      [['8 mol', 'da los de 1 mol'], ['12 mol', 'cuenta solo los C–H'], ['18 mol', 'cuenta el doble como dos σ'], ['4 mol', 'cuenta solo las uniones entre carbonos']], 'D'),
  ];
  const TIPOS1 = MP.TIPOS_POR_IDEA['carbono-enlaces'];
  const carbono = {
    id: 'carbono-enlaces',
    titulo: 'Cuatro enlaces por carbono',
    pregunta: '¿Cuántos hidrógenos lleva cada carbono, y qué forma toma?',
    temas: ['El carbono e hibridación', 'Alcanos, alquenos y alquinos'],
    pieza: 'quim-molecula',
    aprendizaje: 'Cada carbono completa cuatro enlaces. Un doble o un triple entre carbonos deja menos lugar para los hidrógenos y abre el ángulo.',
    actividad: 'Cambiar el enlace entre dos carbonos y contar qué pasa con los hidrógenos.',
    // Lee: contexto y vocabulario. No dice qué forma toma cada carbono del propeno (eso es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Lo que arde en casa', texto: 'El gas del balón de cocina es sobre todo propano y butano. Los dos son hidrocarburos: compuestos hechos solo de carbono e hidrógeno. También lo son casi todas las sustancias del petróleo y del gas natural.' },
        { titulo: 'Cada línea es un enlace', texto: 'En el dibujo de una molécula, cada línea es un par de electrones que dos átomos comparten. Entre dos carbonos puede haber una, dos o tres líneas: enlace simple, doble o triple. Un doble cuenta como dos enlaces y un triple, como tres.',
          ecuacion: ['C–C · C=C · C≡C'] },
        { titulo: 'Cuatro lugares', texto: 'El carbono siempre completa cuatro enlaces; el hidrógeno, uno solo. Por eso, en un hidrocarburo, los lugares que un carbono no usa con otros carbonos los ocupan hidrógenos.' },
        { titulo: 'Tres nombres para la forma', texto: 'Ya conoces la hibridación: sp³, sp² y sp nombran cómo se reparten los enlaces de un átomo en el espacio. En el juego, cambia el enlace entre los dos carbonos y mira cuántos hidrógenos quedan y qué pasa con el ángulo.' },
      ],
    },
    ejemplos: EJEMPLOS_CAR,
    juega: {
      consigna: 'La marca violeta cuenta los enlaces de cada carbono. Cambia el enlace entre los dos carbonos y mira los hidrógenos y el ángulo.',
      mision: { texto: 'Deja a cada carbono con un solo hidrógeno.', logrado: v => v.t === 'etino', bien: 'Listo: el triple ocupa tres lugares y queda uno para el hidrógeno.', pista: 'Mientras más líneas hay entre los carbonos, menos lugares quedan.' },
      voz: 'Cuenta los enlaces de un carbono: el doble vale dos.',
      leyenda: [{ s: { v: 'c-f', t: 'número' }, t: 'enlaces contados en ese carbono' }, { s: { v: 'c-d', t: '109,5°' }, t: 'ángulo entre dos enlaces' }],
      controles: [{ id: 't', etiqueta: 'Enlace entre carbonos', opciones: [{ valor: 'etano', texto: 'Simple' }, { valor: 'eteno', texto: 'Doble' }, { valor: 'etino', texto: 'Triple' }] }, conteo(9)],
      dibujo: val => vistaC2Viva(val).fig,
      lectura: val => { const { p } = vistaC2Viva(val), c = C2[val.t];
        return [p.fin ? `Cada C: 4 enlaces · ${c.f} · ${c.hib} · ${c.ang}` : `C ${p.c === 'c1' ? 'izquierdo' : 'derecho'}: lleva ${p.suma} ${p.suma === 1 ? 'enlace' : 'enlaces'} · ${c.f} · ${c.ang}`]; },
      minimo: 3,
      // Se agarra el enlace C–C y se tira hacia arriba: cada tramo suma una línea al enlace (simple, doble, triple).
      arrastres: [{ id: 'enlace', etiqueta: 'enlace C–C: tira hacia arriba para sumar líneas', color: 'c-f',
        donde: manijaC2,
        mover: (pt, val) => ({ t: cercana(Object.keys(C2), manijaC2, pt, val, 't') }) }],
    },
    predice: {
      pregunta: 'En el propeno, CH₂=CH–CH₃, un carbono tiene enlace doble y el del CH₃ solo simples. ¿Qué ángulo hay alrededor del carbono del CH₃?',
      datos: ['Etano: solo enlaces simples, ángulos de 109,5°', 'Eteno: un enlace doble, ángulos de 120°. Etino: un enlace triple, 180°'],
      voz: 'Mira cada carbono por separado.',
      opciones: [
        { id: 'c', texto: '109,5°, como en el etano', correcta: true },
        { id: 'toda', texto: '120°: el doble enlace manda en toda la molécula', error: 'QM-HIBRIDA-TODO', siFuera: '120° es el ángulo de los dos carbonos que comparten el doble. El del CH₃ está al lado, pero sus cuatro enlaces son simples, y cada carbono toma su forma por separado.' },
        { id: 'plano', texto: '90°, como se ve en el papel', error: 'EN8', siFuera: 'En el papel los enlaces parecen en cruz porque la hoja es plana. En el espacio, cuatro enlaces simples se separan más que eso: hasta 109,5°.' },
        { id: 'lineal', texto: '180°', error: 'QM-HIBRIDA-TODO', siFuera: '180° sale cuando un carbono tiene solo dos vecinos, como en el etino. El carbono del CH₃ tiene cuatro: tres hidrógenos y un carbono.' },
      ],
      dibujo: propeno(false),
      revelar: propeno(true),
      coincide: 'Coincide: cada carbono toma su forma según sus propios enlaces.',
      noCoincide: 'El carbono del CH₃ solo tiene enlaces simples: 109,5°, aunque su vecino tenga un doble.',
    },
    mira: {
      haz: ['Pon un enlace doble', 'Pon un triple', 'Mira los ángulos', 'Separa σ de π'],
      datos: (() => {
        const ps = [mover(dos('etano'), 0, 0, 'a', { desde: 1 }), mover(dos('eteno'), 0, 2.4, 'b', { desde: 2 }), mover(dos('etino'), 0, 4.6, 'c', { desde: 3 })];
        return figura(ps, { escala: 36, textos: [{ x: 4.4, y: 0, t: 'C₂H₆ · sp³', desde: 1 }, { x: 4.4, y: 2.4, t: 'C₂H₄ · sp²', desde: 2 }, { x: 4.4, y: 4.6, t: 'C₂H₂ · sp', desde: 3 }] }).datos;
      })(),
      voz: 'Comparemos las tres moléculas, carbono por carbono.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el etano, el enlace entre carbonos ocupa un lugar de cada uno. Quedan tres para hidrógenos. Una cadena así, solo con enlaces simples, es un alcano.', ecuacion: gral('CₙH₂ₙ₊₂') },
        { estado: { corte: 2 }, texto: 'En el eteno, el doble ocupa dos lugares de cada carbono: hay un hidrógeno menos en cada uno, dos menos en total. Es un alqueno.', ecuacion: gral('CₙH₂ₙ') },
        { estado: { corte: 3 }, texto: 'En el etino, el triple ocupa tres lugares: se pierden otros dos hidrógenos. Es un alquino.', ecuacion: gral('CₙH₂ₙ₋₂') },
        { estado: { corte: 3 }, texto: 'La forma depende de cuántos vecinos tiene el carbono. Cuatro vecinos se separan 109,5°; tres, 120°; dos quedan en línea, a 180°.', ecuacion: ['sp³: 4  ·  sp²: 3  ·  sp: 2 vecinos'] },
        { estado: { corte: 3 }, texto: 'En un enlace múltiple, las líneas no son iguales. La primera es un enlace σ; las demás son enlaces π. Un simple, en cambio, es solo un σ.', ecuacion: ['C=C: 1 σ + 1 π  ·  C≡C: 1 σ + 2 π'] },
      ],
    },
    regla: {
      texto: 'Cada carbono forma cuatro enlaces. Con solo enlaces simples es sp³; con un doble, sp²; con un triple, sp. Entre dos carbonos hay siempre un σ; las líneas extra son π, y cada una quita dos hidrógenos a la cadena.',
      ecuacion: [{ llave: gral('CₙH₂ₙ₊₂'), nota: 'alcano: simples' }, '   ·   ', { llave: gral('CₙH₂ₙ'), nota: 'alqueno: un doble' }, '   ·   ', { llave: gral('CₙH₂ₙ₋₂'), nota: 'alquino: un triple' }],
      condicion: 'la cadena está abierta y tiene, como mucho, un enlace doble o uno triple. Con más enlaces múltiples hay que descontar 2 H por cada π. La hibridación, en cambio, se decide siempre carbono por carbono.',
      voz: 'Primero los enlaces de cada carbono; la forma viene sola.',
    },
    mundo: {
      hecho: 'Una fruta madura hace madurar a las demás',
      parrafos: [
        'Para que una palta madure antes, mucha gente la guarda en una bolsa de papel con otra fruta ya madura. Funciona: al madurar, muchas frutas sueltan un gas, y ese gas acelera la maduración de las que están cerca.',
        'El gas es el eteno, también llamado etileno, el hidrocarburo más pequeño con un enlace doble. La planta lo produce como una hormona: una señal que avisa a sus tejidos que es hora de madurar.',
      ],
      figura: Object.assign({ pieza: 'quim-molecula' }, vistaC2('eteno')),
      pregunta: {
        texto: 'El eteno tiene dos carbonos unidos por un enlace doble. ¿Cuál es su fórmula molecular?',
        opciones: [
          { id: 'c', texto: 'C₂H₄', correcta: true },
          { id: 'alcano', texto: 'C₂H₆', error: 'QM-FORMULA-GENERAL', siFuera: 'Con 6 H los dos carbonos estarían unidos por un enlace simple: es el etano. El doble ocupa un lugar más en cada carbono, y se pierden dos hidrógenos.' },
          { id: 'alquino', texto: 'C₂H₂', error: 'QM-FORMULA-GENERAL', siFuera: 'Con 2 H los carbonos estarían unidos por un enlace triple: es el etino. El doble deja lugar para dos hidrógenos en cada carbono.' },
        ],
        porque: 'El doble ocupa dos de los cuatro lugares de cada carbono. Quedan dos para hidrógenos en cada uno: cuatro en total.',
      },
      fuente: 'OpenStax, Biology 2e, 30.6: openstax.org/books/biology-2e/pages/30-6-plant-sensory-systems-and-responses',
    },
    resuelve: { generar: s => resolverDesde(TIPOS1, s, true) },
    ahoraTu: { voz: 'Cuenta los enlaces de cada carbono.', generar: s => desdeGenerador(TIPOS1, s, true) },
  };

  // ---------- Fórmulas semidesarrolladas: cadenas y anillos ----------
  const zig = (ts, dx = 1.15, dy = 0.6) => ({ n: ts.map((t, i) => [`k${i}`, t, i * dx, i % 2 ? dy : 0]), e: ts.slice(1).map((_, i) => [`k${i}`, `k${i + 1}`]) });
  function anillo(ts, lado = 1.25, ordenes = []) {
    const k = ts.length, R = lado / (2 * Math.sin(Math.PI / k)), g0 = -90 + (k % 2 ? 0 : 180 / k);
    return { n: ts.map((t, i) => { const [x, y] = ang(g0 + 360 * i / k, R); return [`r${i}`, t, x, y]; }), e: ts.map((_, i) => [`r${i}`, `r${(i + 1) % k}`, ordenes[i] || 1, ordenes[i] > 1 ? 'h' : null]) };
  }
  // Desarrolladas de C₄ (todas las uniones y todos los H).
  function desarrollada(tipo) {
    if (tipo === 'lineal') {
      const n = [], e = [];
      for (let i = 0; i < 4; i++) { n.push([`c${i}`, 'C', i * 1.2, 0], [`a${i}`, 'H', i * 1.2, -0.95], [`b${i}`, 'H', i * 1.2, 0.95]); e.push([`c${i}`, `a${i}`], [`c${i}`, `b${i}`]); if (i) e.push([`c${i - 1}`, `c${i}`]); }
      n.push(['hi', 'H', -0.95, 0], ['hd', 'H', 3.6 + 0.95, 0]); e.push(['c0', 'hi'], ['c3', 'hd']);
      return { n, e };
    }
    if (tipo === 'ramificada') {
      const n = [['c', 'C', 1.2, 0], ['i', 'C', 0, 0], ['d', 'C', 2.4, 0], ['b', 'C', 1.2, 1.2], ['hc', 'H', 1.2, -0.95]], e = [['c', 'i'], ['c', 'd'], ['c', 'b'], ['c', 'hc']];
      n.push(['i1', 'H', -0.95, 0], ['i2', 'H', 0, -0.95], ['i3', 'H', -0.55, 0.8], ['d1', 'H', 3.35, 0], ['d2', 'H', 2.4, -0.95], ['d3', 'H', 2.95, 0.8], ['b1', 'H', 0.3, 1.4], ['b2', 'H', 2.1, 1.4], ['b3', 'H', 1.2, 2.15]);
      e.push(['i', 'i1'], ['i', 'i2'], ['i', 'i3'], ['d', 'd1'], ['d', 'd2'], ['d', 'd3'], ['b', 'b1'], ['b', 'b2'], ['b', 'b3']);
      return { n, e };
    }
    const n = [['c0', 'C', 0, 0], ['c1', 'C', 1.3, 0], ['c2', 'C', 1.3, 1.3], ['c3', 'C', 0, 1.3]], e = [['c0', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c0']];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy], i) => {
      const [, , x, y] = n[i];
      n.push([`h${i}a`, 'H', x + dx * 0.85, y], [`h${i}b`, 'H', x, y + dy * 0.85]);
      e.push([`c${i}`, `h${i}a`], [`c${i}`, `h${i}b`]);
    });
    return { n, e };
  }
  const SEMI = {
    lineal: zig(['CH₃', 'CH₂', 'CH₂', 'CH₃']),
    ramificada: { n: [['k0', 'CH₃', 0, 0], ['k1', 'CH', 1.15, 0], ['k2', 'CH₃', 2.3, 0], ['k3', 'CH₃', 1.15, 1.1]], e: [['k0', 'k1'], ['k1', 'k2'], ['k1', 'k3']] },
    ciclica: anillo(['CH₂', 'CH₂', 'CH₂', 'CH₂'], 1.35),
  };
  const vistaCadena = val => figura([mover(val.f === 'des' ? desarrollada(val.c) : SEMI[val.c], 0, 0, '')], { escala: val.f === 'des' ? 40 : 44, alto: 200 });
  // El carbono que se mueve en cada estructura: el extremo de la cadena, la rama o el que cierra el anillo.
  const EXTREMO = { semi: { lineal: 'k3', ramificada: 'k3', ciclica: 'r3' }, des: { lineal: 'c3', ramificada: 'b', ciclica: 'c3' } };
  const CADENA = { lineal: ['C₄H₁₀', 'cadena lineal'], ramificada: ['C₄H₁₀', 'cadena ramificada'], ciclica: ['C₄H₈', 'cadena cerrada (anillo)'] };
  // Animación: el conteo pasa por cada carbono y suma sus H (los del grupo, o los átomos H unidos a él en la desarrollada).
  const DIG = s => [...String(s)].reduce((a, ch) => a * 10 + SUB.indexOf(ch), 0);
  const hDeGrupo = t => { const m = /^C(H([₀-₉]*))?$/.exec(t); return m && m[1] ? (m[2] ? DIG(m[2]) : 1) : 0; };
  function sumaH(est) {
    const pasos = [];
    let suma = 0;
    for (const [id, t] of est.n) {
      if (!/^C/.test(t)) continue;
      const hs = t === 'C' ? est.e.filter(e => e.includes(id)).map(e => (e[0] === id ? e[1] : e[0])).filter(o => est.n.find(x => x[0] === o)[1] === 'H') : [];
      const h = t === 'C' ? hs.length : hDeGrupo(t);
      suma += h; pasos.push({ id, h, suma, atomos: [id, ...hs] });
    }
    pasos.push({ fin: true, suma });
    return pasos;
  }
  const estCadena = val => (val.f === 'des' ? desarrollada(val.c) : SEMI[val.c]);
  function vistaCadenaViva(val) {
    const fig = vistaCadena(val), pasos = sumaH(estCadena(val)), p = pasos[fase(val.r, pasos.length)];
    if (!p.fin) fig.datos.resaltos = [{ atomos: p.atomos, color: 'f' }];
    return { fig, p };
  }
  const ANILLO_RAMA = (() => { const a = anillo(['CH', 'CH₂', 'CH₂', 'CH₂'], 1.3); return conCadena(a, ['CH₃']); })();
  const ANILLO_VINILO = conCadena(anillo(['CH', 'CH₂', 'CH₂', 'CH₂', 'CH₂', 'CH₂'], 1.25), ['CH', '=CH₂']);
  const EJEMPLOS_FOR = [
    ej(1, 'Contar los átomos', 'La fórmula semidesarrollada del propano es CH₃–CH₂–CH₃. ¿Cuál es su fórmula molecular?', [D.tiposF], [['Cada grupo trae escritos sus hidrógenos. Cuento tres carbonos y sumo los H de cada grupo.', 'H = 3 + 2 + 3 = 8']], 'C₃H₈', DIB('CH₃–CH₂–CH₃')),
    ej(1, '¿Qué cadena es?', '¿La cadena de CH₃–CH(CH₃)–CH₂–CH₃ es lineal, ramificada o cerrada?', [D.cadenas, D.parentesis], ['Hay cuatro carbonos en fila, y el CH₃ del paréntesis cuelga del segundo. Una fila con algo que cuelga es una cadena ramificada.'], 'Ramificada', DIB('CH₃–CH(CH₃)–CH₂–CH₃')),
    ej(1, '¿Qué tipo de fórmula es?', 'El butano se puede escribir CH₃–CH₂–CH₂–CH₃. ¿Qué tipo de fórmula es esta?', [D.tiposF], ['Muestra los grupos y las uniones entre carbonos, pero no dibuja cada enlace C–H.'], 'Semidesarrollada'),
    ej(1, 'Leer un paréntesis', 'En CH₃–CH(CH₃)–CH₃, ¿a cuántos carbonos está unido el carbono del medio?', [D.parentesis], ['A la izquierda tiene un CH₃ y a la derecha, otro. El del paréntesis también está unido a él: cuelga hacia un lado.'], 'A 3 carbonos', DIB('CH₃–CH(CH₃)–CH₃')),
    ej(1, 'Un anillo de seis', 'El ciclohexano es un anillo de seis grupos CH₂. ¿Cuál es su fórmula molecular?', [D.tiposF], [['Los seis grupos son iguales: cada uno pone un carbono y dos hidrógenos.', 'H = 6 · 2 = 12']], 'C₆H₁₂', FIG(anillo(Array(6).fill('CH₂'), 1.25))),
    ej(2, 'Dos ramas en el mismo carbono', '¿Cuál es la fórmula molecular de CH₃–C(CH₃)₂–CH₂–CH₂–CH₃?', [D.parentesis, D.cuatro], ['El subíndice 2 dice que del segundo carbono cuelgan dos grupos CH₃. Son 5 carbonos en la fila y 2 en las ramas: 7.', ['Hay cuatro CH₃, dos CH₂ y un carbono sin H.', 'H = 4 · 3 + 2 · 2 = 16']], 'C₇H₁₆', DIB('CH₃–C(CH₃)₂–CH₂–CH₂–CH₃')),
    ej(2, 'Escribir la semidesarrollada', 'Una cadena lineal de 5 carbonos tiene solo enlaces simples. ¿Cuál es su fórmula semidesarrollada?', [D.cuatro], ['Los carbonos de los extremos tienen un solo vecino carbono: les quedan tres lugares y son CH₃.', 'Los tres del medio tienen dos vecinos carbono: les quedan dos lugares y son CH₂.'], 'CH₃–CH₂–CH₂–CH₂–CH₃'),
    ej(2, 'Un anillo con una rama', 'El dibujo muestra un anillo de cuatro carbonos con un CH₃ que cuelga. ¿Cuál es su fórmula molecular?', [D.pares], ['El carbono que sostiene la rama tiene tres vecinos carbono, y por eso lleva un solo H.', ['Hay tres CH₂, un CH y un CH₃: 5 carbonos.', 'H = 3 · 2 + 1 + 3 = 10']], 'C₅H₁₀', FIG(ANILLO_RAMA)),
    ej(2, 'Lo que falta para completar', 'La fórmula de un hidrocarburo es C₈H₁₄. ¿Cuántos anillos y enlaces π suma su molécula?', [D.alcano, 'Cada anillo o enlace π quita 2 H a la cadena abierta de solo enlaces simples'], [['La cadena abierta de 8 carbonos con solo simples tendría 18 H. Faltan 4.', '2 · 8 + 2 − 14 = 4'], ['Cada par de H que falta es un anillo o un enlace π.', '4 / 2 = 2']], '2 en total'),
    ej(2, 'Una fórmula imposible', '¿Puede existir un hidrocarburo de fórmula C₄H₁₂?', [D.alcano, D.cuatro], ['El máximo de H lo tiene la cadena abierta con solo enlaces simples: cualquier anillo o enlace múltiple quita hidrógenos.', ['Con 4 carbonos, ese máximo es 10.', '2 · 4 + 2 = 10 < 12']], 'No: con 4 C caben 10 H como máximo'),
    ej3('¿Tiene anillos?', 'Un hidrocarburo de fórmula C₈H₁₂ tiene dos enlaces dobles y ningún triple. ¿Cuántos anillos tiene?', [D.alcano, D.pares], [['La cadena abierta con solo simples tendría 18 H. Faltan 6, que son 3 pares; los dos dobles explican dos.', '(18 − 12) / 2 = 3;  3 − 2 = 1']], 'Uno',
      [['Ninguno', 'compara con 2n = 16 H y no con 2n + 2'], ['Tres', 'atribuye a anillos los tres pares que faltan'], ['Dos', 'descuenta un solo doble'], ['Cuatro', 'cuenta los 6 H uno por uno y no por pares']], 'C'),
    ej3('Qué puede ser C₄H₈', 'Un hidrocarburo es C₄H₈. Puede ser: I. un anillo de enlaces simples; II. una cadena abierta con un doble; III. una cadena abierta de solo simples. ¿Cuál es la secuencia correcta?', [D.alcano, D.pares], [['Con 4 carbonos, la cadena abierta de solo simples tendría 10 H: III es falsa. Falta un par de H, y lo explica un anillo o un doble: I y II son verdaderas.', '10 − 8 = 2']], 'VVF',
      [['VFF', 'olvida que un doble también quita 2 H'], ['FVF', 'olvida que un anillo también quita 2 H'], ['FFV', 'usa 2n para la cadena abierta de solo simples'], ['VVV', 'cree que la fórmula molecular no descarta nada']], 'A'),
    ej3('Un cicloalcano por su masa', 'Un cicloalcano de un solo anillo tiene una masa molar de 84 g/mol. ¿Cuántos átomos de H tiene su molécula?', [D.alcano, D.pares, D.masas], ['El anillo quita 2 H: con n carbonos hay 2n hidrógenos.', ['La masa es 12n + 2n.', '14n = 84  →  n = 6;  H = 2 · 6 = 12']], '12',
      [['14', 'usa la fórmula de la cadena abierta con 6 carbonos'], ['6', 'da los carbonos'], ['10', 'descuenta el anillo dos veces'], ['24', 'pone 4 H en cada carbono']], 'E'),
    ej3('El aroma del laurel', 'El mirceno, C₁₀H₁₆, da olor al laurel y al lúpulo. Es una cadena abierta y no tiene triples. ¿Cuántos enlaces dobles tiene?', [D.alcano, D.pares], [['La cadena abierta con solo simples tendría 22 H. Faltan 6, y no hay anillos que expliquen ninguno.', '(22 − 16) / 2 = 3']], 'Tres',
      [['Dos', 'compara con 2n = 20 H'], ['Seis', 'cuenta un doble por cada H que falta'], ['Ocho', 'divide entre 2 los 16 H que tiene'], ['Cuatro', 'agrega un doble más de los que faltan']], 'B'),
    ej3('Anillo, rama y doble', 'El dibujo muestra un anillo de seis carbonos con una rama CH=CH₂. ¿Cuál es su fórmula molecular?', [D.pares, D.cuatro], [['En el anillo hay cinco CH₂ y un CH; en la rama, un CH y un CH₂. Son 8 carbonos.', 'H = 5 · 2 + 1 + 1 + 2 = 14']], 'C₈H₁₄',
      [['C₈H₁₆', 'descuenta el anillo y olvida el doble'], ['C₈H₁₈', 'usa la fórmula de la cadena abierta de solo simples'], ['C₆H₁₁', 'cuenta solo el anillo'], ['C₈H₁₂', 'le quita 2 H de más']], 'D', FIG(ANILLO_VINILO)),
  ];
  const TIPOS2 = MP.TIPOS_POR_IDEA['formulas-cadenas'];
  const formulas = {
    id: 'formulas-cadenas',
    titulo: 'Una molécula, varias fórmulas',
    pregunta: '¿Qué cuenta cada fórmula de una misma molécula?',
    temas: ['Tipos de fórmulas y cadenas', 'Cicloalcanos'],
    pieza: 'quim-molecula',
    aprendizaje: 'La fórmula molecular solo cuenta átomos; las otras muestran uniones. Si faltan hidrógenos, la molécula tiene anillos o enlaces múltiples.',
    actividad: 'Escribir la misma molécula de dos maneras y cerrar una cadena en anillo.',
    // Lee: los tres tipos de fórmula y de cadena. No dice cuántos H pierde un anillo (eso es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Tres maneras de escribir', texto: 'El butano de un encendedor se escribe C₄H₁₀ si solo interesa contar átomos: es la fórmula molecular. La semidesarrollada, CH₃–CH₂–CH₂–CH₃, muestra qué grupo va unido a cuál. La desarrollada dibuja cada enlace.' },
        { titulo: 'Los paréntesis', texto: 'En una semidesarrollada, lo que va entre paréntesis cuelga del carbono que está justo antes. En esta, el segundo carbono sostiene un CH₃ que no está en la fila. Si después del paréntesis hay un 2, cuelgan dos grupos iguales.',
          ecuacion: ['CH₃–CH(CH₃)–CH₃'] },
        { titulo: 'Tres formas de cadena', texto: 'Si los carbonos van en una sola fila, la cadena es lineal. Si algún carbono cuelga de la fila, es ramificada. Si el último se une con el primero, la cadena se cierra en un anillo y el nombre empieza con «ciclo»: ciclobutano.' },
        { titulo: 'Qué mirar al jugar', texto: 'La marca violeta suma los hidrógenos carbono por carbono. Primero cambia de fórmula sin cambiar la cadena y compara el total. Después cambia de cadena.' },
      ],
    },
    ejemplos: EJEMPLOS_FOR,
    juega: {
      consigna: 'La marca violeta suma los H, carbono por carbono. Cambia de fórmula y mira si el total cambia. Después prueba otra cadena.',
      mision: { texto: 'Arma una molécula de 4 carbonos que tenga 8 H.', logrado: v => v.c === 'ciclica', bien: 'Listo: con la misma cantidad de carbonos, el anillo tiene menos hidrógenos.', pista: 'Cambiar de fórmula no cambia los átomos. Cambiar de cadena, a veces sí.' },
      voz: 'Las dos fórmulas dicen lo mismo; una lo dice más corto.',
      leyenda: [{ s: { v: 'c-f', t: 'marca' }, t: 'el carbono cuyos H se están sumando' }, { s: '+3 H', t: 'los hidrógenos de ese carbono' }],
      controles: [
        { id: 'c', etiqueta: 'Cadena', opciones: [{ valor: 'lineal', texto: 'Lineal' }, { valor: 'ramificada', texto: 'Ramificada' }, { valor: 'ciclica', texto: 'Anillo' }] },
        { id: 'f', etiqueta: 'Fórmula', opciones: [{ valor: 'semi', texto: 'Semidesarrollada' }, { valor: 'des', texto: 'Desarrollada' }] },
        conteo(5),
      ],
      dibujo: val => vistaCadenaViva(val).fig,
      lectura: val => { const { p } = vistaCadenaViva(val);
        return [p.fin ? `${CADENA[val.c][0]} · ${CADENA[val.c][1]}` : `Este carbono: +${p.h} H · van ${p.suma} H`]; },
      minimo: 4,
      // Se agarra el último carbono: a la derecha deja la cadena lineal, bajo el del medio la vuelve rama y junto
      // al primero cierra el anillo. Responde la fórmula de la lectura: el anillo pierde dos H.
      arrastres: [{ id: 'extremo', etiqueta: 'último carbono: estíralo, cuélgalo o ciérralo', color: 'c-i',
        donde: val => enFigura(vistaCadena(val), EXTREMO[val.f][val.c]),
        mover: (pt, val) => ({ c: cercana(['lineal', 'ramificada', 'ciclica'], v => enFigura(vistaCadena(v), EXTREMO[v.f][v.c]), pt, val, 'c') }) }],
    },
    predice: {
      pregunta: 'Unes los dos extremos del pentano (CH₃–CH₂–CH₂–CH₂–CH₃, C₅H₁₂) y formas un anillo con solo enlaces simples, el ciclopentano. ¿Cuál es su fórmula molecular?',
      datos: [D.cuatro],
      voz: 'Piensa qué tiene que soltar cada extremo para unirse.',
      opciones: [
        { id: 'c', texto: 'C₅H₁₀', correcta: true },
        { id: 'igual', texto: 'C₅H₁₂, como el pentano', error: 'QM-ANILLO', siFuera: 'Los carbonos son los mismos, eso está bien. Pero los dos extremos ya tenían sus cuatro enlaces completos: para unirse, cada uno tiene que soltar un hidrógeno.' },
        { id: 'cuatro', texto: 'C₅H₈', error: 'QM-ANILLO', siFuera: 'Quitaste cuatro hidrógenos. Cerrar el anillo es una sola unión nueva, y pide un lugar en cada extremo: se van dos H.' },
        { id: 'uno', texto: 'C₅H₅', error: 'QM-4H', siFuera: 'Con un H, cada carbono del anillo tendría tres enlaces: dos con sus vecinos y uno con el hidrógeno. Le falta uno para llegar a cuatro: es un CH₂.' },
      ],
      dibujo: figura([mover(zig(['CH₃', 'CH₂', 'CH₂', 'CH₂', 'CH₃']), 0, 0, '')], { escala: 44, alto: 190 }),
      revelar: figura([mover(anillo(['CH₂', 'CH₂', 'CH₂', 'CH₂', 'CH₂']), 0, 0, '')], { escala: 44, alto: 190, textos: [{ x: 0, y: 0.15, t: 'C₅H₁₀', color: 'o' }] }),
      coincide: 'Coincide: el anillo tiene dos hidrógenos menos que la cadena abierta.',
      noCoincide: 'Cada extremo suelta un hidrógeno para cerrar el anillo: C₅H₁₂ pasa a C₅H₁₀.',
    },
    mira: {
      haz: ['Suelta un H de cada punta', 'Cierra el anillo', 'Compáralo con un doble', 'Cuenta los pares que faltan'],
      datos: figura([
        mover(zig(['CH₃', 'CH₂', 'CH₂', 'CH₃']), -1.7, 0, 'a', { desde: 1, hasta: 2 }),
        mover(anillo(['CH₂', 'CH₂', 'CH₂', 'CH₂'], 1.35), 0, 2.6, 'b', { desde: 3 }),
      ], {
        escala: 44,
        textos: [
          { x: 0, y: -0.9, t: 'butano: C₄H₁₀', color: 'o', desde: 1, hasta: 2 },
          { x: -1.7, y: 1.3, t: '−1 H', color: 'o', desde: 2, hasta: 2 }, { x: 1.75, y: 1.3, t: '−1 H', color: 'o', desde: 2, hasta: 2 },
          { x: 0, y: 2.6, t: 'C₄H₈', color: 'o', desde: 3 },
        ],
      }).datos,
      voz: 'Sigamos los hidrógenos mientras se cierra el anillo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El butano tiene cuatro carbonos en cadena abierta. Los dos extremos son CH₃ y los del medio, CH₂.', ecuacion: ['H = 3 + 2 + 2 + 3 = 10'] },
        { estado: { corte: 2 }, texto: 'Para cerrar el anillo hay que unir los extremos. Ya tienen cuatro enlaces cada uno, así que cada uno suelta un hidrógeno para dejar un lugar libre.', ecuacion: ['10 − 2 = 8 H'] },
        { estado: { corte: 3 }, texto: 'En el anillo no hay extremos: los cuatro carbonos quedan como CH₂. Un anillo de enlaces simples siempre tiene dos hidrógenos por carbono.', ecuacion: ['C₄H₈  →  ', ...gral('CₙH₂ₙ')] },
        { estado: { corte: 3 }, texto: 'Un enlace doble también quita dos hidrógenos: el buteno es C₄H₈. La fórmula molecular dice que falta un par de H, pero no si lo quitó un anillo o un doble.' },
        { estado: { corte: 3 }, texto: 'Por eso, ante una fórmula, se cuenta cuántos pares de H faltan para llegar a 2n + 2. Cada par es un anillo o un enlace π.', ecuacion: ['C₄H₈: (10 − 8) / 2 = 1'] },
      ],
    },
    regla: {
      texto: 'La fórmula molecular cuenta átomos; la semidesarrollada y la desarrollada muestran, además, las uniones. La cadena abierta con solo enlaces simples tiene el máximo de hidrógenos, 2n + 2. Cada par de H que falta es un anillo o un enlace π.',
      ecuacion: [{ llave: gral('CₙH₂ₙ₊₂'), nota: 'cadena abierta' }, '  →  ', { llave: gral('CₙH₂ₙ'), nota: 'con un anillo' }],
      condicion: 'el compuesto es un hidrocarburo: solo tiene carbono e hidrógeno. La cuenta dice cuántos anillos y enlaces π hay en total, pero no cuáles: C₄H₈ puede ser un anillo o una cadena con un doble.',
      voz: 'Cuenta los H de cada carbono y súmalos.',
    },
    mundo: {
      hecho: 'El balón de gas guarda un líquido',
      parrafos: [
        'Si mueves un balón de gas, sientes que algo se agita adentro: es líquido. El balón contiene GLP, gas licuado de petróleo, que es sobre todo propano y butano.',
        'A la presión del ambiente los dos son gases, pero dentro del balón se los mantiene a una presión mayor. Ahí se vuelven líquidos, y como líquidos ocupan mucho menos espacio. Al abrir la llave, la presión baja y el líquido pasa a gas: eso es lo que arde en la hornilla.',
      ],
      figura: DIB('CH₃–CH₂–CH₂–CH₃'),
      pregunta: {
        texto: 'Al pasar de líquido a gas, ¿qué pasa con la fórmula molecular del butano, C₄H₁₀?',
        opciones: [
          { id: 'c', texto: 'No cambia: las moléculas son las mismas', correcta: true },
          { id: 'rompe', texto: 'Cambia: la molécula se parte en pedazos más livianos', error: 'QM-CAMBIO-ESTADO', siFuera: 'Al vaporizarse, las moléculas se separan unas de otras, pero ninguna se rompe. Partirlas pide romper enlaces C–C, y eso es una reacción química.' },
          { id: 'pierde', texto: 'Cambia: pierde los hidrógenos, que son el gas', error: 'QM-CAMBIO-ESTADO', siFuera: 'El hidrógeno del butano está unido a los carbonos, y la vaporización no rompe esos enlaces. Lo que sale por la llave es butano entero.' },
        ],
        porque: 'La vaporización separa moléculas, no átomos. Cada molécula sigue teniendo sus cuatro carbonos y sus diez hidrógenos, unidos igual.',
      },
      fuente: 'EIA (EE. UU.), «Hydrocarbon gas liquids explained»: eia.gov/energyexplained/hydrocarbon-gas-liquids',
    },
    resuelve: { generar: s => resolverDesde(TIPOS2, s) },
    ahoraTu: { voz: 'Compara siempre con la cadena abierta.', generar: s => desdeGenerador(TIPOS2, s) },
  };

  // ---------- Idea 3: el benceno, un anillo con los dobles repartidos ----------
  // Cambia: la estructura que se mira · Permanece: el hexágono de seis carbonos · Progresa: de dos fórmulas con
  // dobles alternados a una sola molécula con enlaces iguales · Se reserva: la medida de los enlaces (140 pm) · Debe
  // verse: que las dos fórmulas de Kekulé solo cambian dónde se dibujan los dobles.
  const BENZ_A = [2, 1, 2, 1, 2, 1], BENZ_B = [1, 2, 1, 2, 1, 2];
  const ANILLOS = {
    'kekule-a': { est: anillo(Array(6).fill('CH'), 1.2, BENZ_A), lee: 'C₆H₆, benceno: tres dobles alternados en todo el anillo.', arom: true, nombre: 'benceno' },
    'kekule-b': { est: anillo(Array(6).fill('CH'), 1.2, BENZ_B), lee: 'C₆H₆: los mismos átomos, dobles dibujados en el otro lugar.', arom: true, nombre: 'benceno' },
    tolueno: { est: (() => { const a = anillo(['C', 'CH', 'CH', 'CH', 'CH', 'CH'], 1.2, BENZ_A); a.n.push(['m', 'CH₃', 0, -2.35]); a.e.push(['r0', 'm']); return a; })(), lee: 'C₇H₈, tolueno: benceno con un CH₃. Aromático.', arom: true, nombre: 'tolueno' },
    ciclohexano: { est: anillo(Array(6).fill('CH₂'), 1.2), lee: 'C₆H₁₂, ciclohexano: solo simples. Anillo, pero no aromático.', arom: false, nombre: 'ciclohexano' },
    ciclohexeno: { est: anillo(['CH', 'CH', 'CH₂', 'CH₂', 'CH₂', 'CH₂'], 1.2, [2]), lee: 'C₆H₁₀, ciclohexeno: un solo doble. No aromático.', arom: false, nombre: 'ciclohexeno' },
  };
  const vistaAnillo = (k, extra = {}) => figura([mover(ANILLOS[k].est, 0, 0, '')], Object.assign({ escala: 44, alto: 220 }, extra));
  // Animación: el conteo da la vuelta al anillo enlace por enlace y compara cada uno con el anterior. Los dobles no se
  // mueven nunca (moverlos actuaría EN6): solo avanza la marca violeta.
  function vueltaAnillo(k) {
    const anillo6 = ANILLOS[k].est.e.filter(e => /^r/.test(e[0]) && /^r/.test(e[1])), o = e => e[2] || 1;
    return [...anillo6.map((e, i) => ({ e, i, doble: o(e) === 2, alterna: o(e) !== o(anillo6[(i + 5) % 6]) })), { fin: true }];
  }
  function vistaAnilloViva(val) {
    const pasos = vueltaAnillo(val.k), p = pasos[fase(val.r, pasos.length)];
    return { fig: vistaAnillo(val.k, p.fin ? {} : { resaltos: [{ atomos: [p.e[0], p.e[1]], color: 'f' }] }), p };
  }
  const XILENO = (() => { const a = anillo(['C', 'CH', 'CH', 'C', 'CH', 'CH'], 1.2, BENZ_A); const b = conCadena(a, ['CH₃']); const p = a.n.find(x => x[0] === 'r3'); b.n.push(['z', 'CH₃', p[2], p[3] + 1.2]); b.e.push(['r3', 'z']); return b; })();
  const EJEMPLOS_AR = [
    ej(1, 'Leer C₆H₅–', 'El tolueno, un disolvente de pinturas, es C₆H₅–CH₃. ¿Cuál es su fórmula molecular?', [D.fenil], [['Junto los átomos de las dos partes: el anillo pone 6 C y 5 H, y el grupo CH₃, 1 C y 3 H.', 'C: 6 + 1 = 7;  H: 5 + 3 = 8']], 'C₇H₈', DIBAR('tolueno')),
    ej(1, 'Un anillo que no basta', 'El ciclohexano es un anillo de seis grupos CH₂. ¿Es aromático?', [D.arom], ['Es un anillo de seis carbonos, como el benceno, pero solo tiene enlaces simples. Sin enlaces dobles no hay electrones π que repartir.'], 'No', FIG(anillo(Array(6).fill('CH₂'), 1.25))),
    ej(1, 'Los electrones π del benceno', 'El anillo del benceno se dibuja con tres enlaces dobles. ¿Cuántos electrones π tiene?', [D.dobleE, D.epi], [['Cada doble aporta un enlace π, y cada enlace π son 2 electrones.', '3 · 2 = 6']], '6 electrones π'),
    ej(1, 'Los hidrógenos del anillo', 'El benceno es C₆H₆. Si un grupo CH₃ ocupa el lugar de uno de sus H, ¿cuántos H quedan en el anillo?', [D.anilloH], [['Los seis carbonos del anillo llevan un H cada uno. El que recibe el grupo pierde el suyo.', '6 − 1 = 5']], '5 H'),
    ej(1, 'La forma del anillo', '¿Qué hibridación tienen los carbonos del benceno?', [D.hib], ['En el dibujo, cada carbono del anillo tiene un enlace doble y dos simples: tres vecinos en total. Eso vale para los seis, y por eso el anillo es plano.'], 'sp² los seis'),
    ej(2, 'El estireno', 'Del estireno se hace el poliestireno de los envases de tecnopor. Es C₆H₅–CH=CH₂. ¿Cuál es su fórmula molecular?', [D.fenil], ['El anillo aporta 6 C y 5 H. La cadena CH=CH₂ aporta 2 C.', ['En la cadena hay 1 + 2 = 3 hidrógenos.', 'C: 6 + 2 = 8;  H: 5 + 3 = 8']], 'C₈H₈', DIBAR('estireno')),
    ej(2, 'Las bolitas contra la polilla', 'El naftaleno, C₁₀H₈, tiene dos anillos unidos por un lado. ¿Cuántos enlaces dobles se dibujan en su fórmula?', ['Una cadena abierta de n carbonos, con solo enlaces simples, tiene 2n + 2 átomos de H', D.pares], [['Una cadena abierta de 10 carbonos con solo simples tendría 22 H. Faltan 14, que son 7 pares.', '(22 − 8) / 2 = 7'], ['Dos pares los explican los anillos. Los demás son enlaces dobles.', '7 − 2 = 5']], '5 enlaces dobles'),
    ej(2, 'Dos grupos en el anillo', 'El xileno es un anillo de benceno en el que dos H se cambiaron por grupos CH₃. ¿Cuál es su fórmula molecular?', [D.anilloH], ['Dos carbonos del anillo sostienen los CH₃ y no llevan H. Quedan cuatro H en el anillo.', ['Los dos CH₃ suman 2 C y 6 H.', 'C: 6 + 2 = 8;  H: 4 + 6 = 10']], 'C₈H₁₀', FIG(XILENO)),
    ej(2, 'Dos dobles en el anillo', 'Un anillo de seis carbonos, C₆H₈, tiene dos enlaces dobles y dos carbonos CH₂. ¿Es aromático?', [D.arom, D.epi], [['Dos dobles son 4 electrones π, no 6.', '2 · 2 = 4'], 'Además, los dos CH₂ solo tienen enlaces simples: ahí el reparto se corta y no puede dar la vuelta al anillo.'], 'No'),
    ej(2, 'Los enlaces σ del benceno', '¿Cuántos enlaces σ tiene una molécula de benceno, C₆H₆?', [D.sigma, D.anilloH], ['En el anillo hay seis uniones entre carbonos. Cada una tiene un σ, sea simple o doble.', ['Hay además seis enlaces C–H, que son σ.', '6 + 6 = 12']], '12 enlaces σ'),
    ej3('Enlaces σ y π del tolueno', '¿Cuántos enlaces σ y cuántos enlaces π tiene el tolueno, C₆H₅–CH₃?', [D.fenil, D.sigma], [['Entre carbonos hay 6 uniones en el anillo y 1 hacia el CH₃. Enlaces C–H hay 5 + 3 = 8. Los π son los tres del anillo.', 'σ: 7 + 8 = 15;  π: 3']], '15 σ y 3 π',
      [['7 σ y 3 π', 'olvida los enlaces C–H'], ['15 σ y 6 π', 'cuenta electrones π y no enlaces'], ['18 σ y 0 π', 'cuenta cada línea como σ'], ['12 σ y 6 π', 'toma como π las dos líneas de cada doble']], 'C', DIBAR('tolueno')),
    ej3('Tres afirmaciones sobre el benceno', 'Del benceno: I. Sus seis carbonos son sp². II. Tiene 6 electrones π. III. Cada carbono lleva 2 H. ¿Cuál es la secuencia correcta?', [D.hib, D.dobleE, D.epi], ['Cada carbono tiene un doble: I es verdadera. Tres dobles son tres enlaces π, con 2 electrones cada uno: II es verdadera. Cada carbono usa tres enlaces en el anillo y le queda uno: III es falsa.'], 'VVF',
      [['VVV', 'le pone 2 H a cada carbono, como en el ciclohexano'], ['VFF', 'confunde los 3 enlaces π con los electrones'], ['FVF', 'cree que solo tres carbonos tienen un doble'], ['FFV', 'cambia las tres']], 'A'),
    ej3('Cuánto carbono hay', '¿Qué porcentaje de la masa del benceno, C₆H₆, es carbono?', [D.masas], [['La masa molar es 6 · 12 + 6 · 1 = 78 g/mol, y 72 g son de carbono.', '72 / 78 · 100 = 92,3 %']], '92,3 %',
      [['50 %', 'compara números de átomos y no masas'], ['85,7 %', 'usa C₆H₁₂, el ciclohexano'], ['83,7 %', 'usa C₆H₁₄, el hexano'], ['7,7 %', 'da el porcentaje de hidrógeno']], 'E'),
    ej3('Dos anillos y un puente', 'El difenilmetano es C₆H₅–CH₂–C₆H₅. ¿Cuál es su fórmula molecular?', [D.fenil], [['Cada anillo aporta 6 C y 5 H, porque pierde un H donde se une. El CH₂ del medio aporta 1 C y 2 H.', 'C: 6 + 1 + 6 = 13;  H: 5 + 2 + 5 = 12']], 'C₁₃H₁₂',
      [['C₁₃H₁₄', 'pone 6 H en cada anillo'], ['C₁₂H₁₀', 'olvida el CH₂ del medio'], ['C₁₃H₁₀', 'olvida los H del CH₂'], ['C₁₃H₂₈', 'usa 2n + 2, como si fuera un alcano']], 'B'),
    ej3('Electrones π en toda la molécula', 'El estilbeno es C₆H₅–CH=CH–C₆H₅. ¿Cuántos electrones π tiene su molécula?', ['Cada anillo C₆H₅– se dibuja con tres enlaces dobles', D.dobleE, D.epi], [['Hay tres dobles en cada anillo y uno más en la cadena: 7 enlaces π.', '2 · (3 + 3 + 1) = 14']], '14',
      [['7', 'cuenta enlaces π y no electrones'], ['12', 'olvida el doble de la cadena'], ['6', 'cuenta un solo anillo'], ['28', 'cuenta los 4 electrones de cada doble, incluidos los del σ']], 'D'),
  ];
  const TIPOS3 = MP.TIPOS_POR_IDEA.aromaticos;
  const aromatico = {
    id: 'aromaticos',
    titulo: 'El benceno y sus seis enlaces',
    pregunta: '¿Qué hace que un anillo sea aromático?',
    temas: ['Aromáticos'],
    pieza: 'quim-molecula',
    aprendizaje: 'En el benceno los electrones de los tres dobles se reparten por todo el anillo. Un anillo cualquiera no es aromático.',
    actividad: 'Dar la vuelta a cinco anillos y comparar dónde están sus enlaces dobles.',
    // Lee: contexto y vocabulario del anillo. No dice cómo son los enlaces del benceno real (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un anillo famoso', texto: 'El benceno, C₆H₆, es un líquido que viene en el petróleo. Su molécula es un anillo de seis carbonos. De él se fabrican plásticos, tintes y medicinas. También es tóxico, y por eso no conviene respirarlo.',
          dibujo: FIG(anillo(Array(6).fill('CH'), 1.2, BENZ_A)) },
        { titulo: 'Aromático no quiere decir perfumado', texto: 'Los primeros compuestos de este tipo tenían un olor fuerte, y de ahí salió la palabra. Hoy, en química, «aromático» nombra a los compuestos con un anillo como el del benceno, tengan olor o no.' },
        { titulo: 'Cómo se escribe', texto: 'Cuando el benceno cambia un hidrógeno por otro grupo, el anillo se escribe C₆H₅–. Así, el tolueno es C₆H₅–CH₃: un anillo de benceno con un CH₃ donde antes había un H.',
          ecuacion: ['C₆H₆  →  C₆H₅–CH₃'] },
        { titulo: 'Qué mirar al jugar', texto: 'La marca violeta da la vuelta al anillo, enlace por enlace. En cada anillo, mira cuántos dobles hay y si cada doble queda entre dos simples. Los dos primeros dibujos son del benceno: busca en qué se diferencian.' },
      ],
    },
    ejemplos: EJEMPLOS_AR,
    juega: {
      consigna: 'La marca violeta da la vuelta al anillo, enlace por enlace. Compara los anillos: ¿cada doble va entre dos simples en toda la vuelta?',
      mision: { texto: 'Encuentra el anillo que tiene un solo enlace doble.', logrado: v => v.k === 'ciclohexeno', bien: 'Es el ciclohexeno: después de su único doble hay cinco simples seguidos.', pista: 'Los nombres ayudan: la terminación -eno avisa que hay un doble.' },
      voz: 'Compara dónde van los dobles, no la forma del anillo.',
      leyenda: [{ s: { v: 'c-h', t: '=' }, t: 'enlace doble' }, { s: { v: 'c-f', t: 'marca' }, t: 'enlace que se está mirando' }, { s: 'alterna', t: 'es distinto del enlace anterior' }],
      controles: [{ id: 'k', etiqueta: 'Anillo', opciones: Object.keys(ANILLOS).map(k => ({ valor: k, texto: { 'kekule-a': 'Benceno A', 'kekule-b': 'Benceno B', tolueno: 'Tolueno', ciclohexano: 'Ciclohexano', ciclohexeno: 'Ciclohexeno' }[k] })) }, conteo(7)],
      dibujo: val => vistaAnilloViva(val).fig,
      lectura: val => { const { p } = vistaAnilloViva(val);
        return [p.fin ? ANILLOS[val.k].lee : `Enlace ${p.i + 1} de 6: ${p.doble ? 'doble' : 'simple'} · ${p.alterna ? 'alterna' : 'no alterna'}`]; },
      minimo: 3,
      // Sin arrastre, a propósito: lo natural sería deslizar un doble por el anillo, y eso actúa justo la idea
      // errónea EN6 («los dobles saltan de lugar»). Las cinco opciones son moléculas distintas: se eligen.
    },
    predice: {
      pregunta: 'El benceno se dibuja con tres enlaces dobles y tres simples. Si se miden los seis enlaces C–C de la molécula real, ¿qué se encuentra?',
      datos: ['Un enlace C–C simple mide unos 154 pm; uno doble, unos 134 pm', '1 pm (picómetro) = 10⁻¹² m'],
      voz: 'Antes de medir, decide qué esperas.',
      opciones: [
        { id: 'c', texto: 'Los seis miden lo mismo, entre simple y doble', correcta: true },
        { id: 'tres', texto: 'Tres cortos (dobles) y tres largos (simples)', error: 'EN6', siFuera: 'Eso saldría si el dibujo fuera una foto de la molécula. Pero en el benceno los electrones de los dobles no se quedan entre dos carbonos: se reparten por igual en el anillo.' },
        { id: 'alterna', texto: 'Cambian de largo, porque los dobles saltan de lugar', error: 'EN6', siFuera: 'Los dos dibujos no se turnan: ninguno de los dos existe por separado. La molécula es una sola, siempre igual, y los dos dibujos juntos la describen.' },
      ],
      dibujo: vistaAnillo('kekule-a'),
      revelar: vistaAnillo('kekule-a', { textos: [{ x: 0, y: 1.95, t: 'los 6 enlaces: 140 pm', color: 'h' }] }),
      coincide: 'Coincide: los seis enlaces miden 140 pm.',
      noCoincide: 'Medidos, los seis enlaces son iguales: 140 pm, entre el simple y el doble.',
    },
    mira: {
      haz: ['Corre los dobles', 'Mide los enlaces', 'Sigue a los electrones π', 'Ponle nombre'],
      datos: figura([mover(ANILLOS['kekule-a'].est, 0, 0, 'a', { desde: 1 }), mover(ANILLOS['kekule-b'].est, 0, 3.6, 'b', { desde: 2 })], {
        escala: 40,
        flechas: [{ de: [0, 1.25], a: [0, 2.35], doble: true, desde: 2 }],
        textos: [{ x: 0, y: 5.2, t: 'C–C del anillo real: 140 pm', color: 'h', desde: 3 }],
      }).datos,
      voz: 'Comparemos los dos dibujos del benceno.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Este dibujo se llama fórmula de Kekulé: seis carbonos en anillo, con dobles y simples alternados. Cada carbono suma cuatro enlaces y lleva un solo hidrógeno.', ecuacion: ['C₆H₆'] },
        { estado: { corte: 2 }, texto: 'Los dobles también se pueden dibujar en los otros tres lados. Los átomos y sus uniones no cambian: los dos dibujos hablan de la misma molécula. A eso se le llama resonancia.' },
        { estado: { corte: 3 }, texto: 'La molécula real no es un dibujo ni el otro. Al medirla, los seis enlaces son iguales, más cortos que un simple y más largos que un doble.', ecuacion: ['154 pm > 140 pm > 134 pm'] },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q23): aromático también cuenta los electrones π.
        { estado: { corte: 3 }, texto: 'La razón está en los electrones π: la segunda línea de cada doble es un enlace π, con 2 electrones. Los seis se reparten por todo el anillo, y no de a dos carbonos.', ecuacion: ['3 enlaces π · 2 = 6 electrones π'] },
        { estado: { corte: 3 }, texto: 'Un anillo plano con ese reparto se llama aromático. El ciclohexeno, con un solo doble, no lo es: tiene cuatro carbonos con solo enlaces simples, que cortan el paso.' },
      ],
    },
    regla: {
      texto: 'El benceno es un anillo plano con 6 electrones π, dos por cada doble, repartidos entre sus seis carbonos: por eso sus seis enlaces son iguales. Un compuesto con un anillo así es aromático, aunque tenga otros grupos unidos al anillo.',
      ecuacion: [{ llave: ['154'], nota: 'simple' }, ' > ', { llave: ['140'], nota: 'benceno', color: 'c-h' }, ' > ', { llave: ['134'], nota: 'doble' }, '\u00a0pm'],
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q23): alternar dobles no basta; el anillo plano
      // necesita 4n + 2 electrones π (2, 6, 10…). Un anillo plano con 4 u 8 no es aromático.
      condicion: 'el anillo es plano, alterna dobles en toda la vuelta y reúne 6 electrones π. Si un carbono del anillo tiene solo enlaces simples, el reparto se corta. Hay anillos aromáticos de otros tamaños, pero uno con 4 u 8 electrones π no lo es.',
      voz: 'Un anillo no basta: mira si los dobles alternan en toda la vuelta.',
    },
    mundo: {
      hecho: 'La gasolina tiene un límite de benceno',
      parrafos: [
        'La gasolina es una mezcla de muchos hidrocarburos, y entre ellos hay aromáticos como el tolueno y el benceno. El benceno preocupa más que los otros: respirarlo durante mucho tiempo puede causar cáncer.',
        'Por eso las normas limitan cuánto benceno puede llevar la gasolina. En el Perú, las gasolinas Regular y Premium pueden tener como máximo 2\u00a0% de su volumen: 2\u00a0mL de benceno en cada 100\u00a0mL.',
      ],
      figura: Object.assign({ pieza: 'quim-molecula' }, vistaAnillo('tolueno')),
      pregunta: {
        texto: 'Una muestra de gasolina tiene tolueno, hexano y ciclohexano. ¿Cuáles son aromáticos?',
        opciones: [
          { id: 'c', texto: 'Solo el tolueno, que tiene un anillo de benceno', correcta: true },
          { id: 'anillos', texto: 'El tolueno y el ciclohexano, que tienen anillo', error: 'QM-ANILLO-AROM', siFuera: 'El ciclohexano es un anillo de seis carbonos, pero solo con enlaces simples: no tiene electrones π que repartir. Ser anillo no basta.' },
          { id: 'todos', texto: 'Los tres, porque la gasolina huele fuerte', error: 'QM-AROMA', siFuera: 'El olor no decide: la palabra nombra un tipo de anillo. El hexano es una cadena abierta y el ciclohexano, un anillo de enlaces simples.' },
        ],
        porque: 'El tolueno es C₆H₅–CH₃: su anillo tiene los 6 electrones π repartidos, y el CH₃ que cuelga no cambia eso.',
      },
      fuente: 'MINEM, R. M. 469-2021 (busquedas.elperuano.pe); ATSDR, «Benceno» (atsdr.cdc.gov/es/toxfaqs/es_tfacts3.html)',
    },
    resuelve: { generar: s => resolverDesde(TIPOS3, s) },
    ahoraTu: { voz: 'Busca primero el anillo de benceno.', generar: s => desdeGenerador(TIPOS3, s) },
  };

  // ---------- Idea 4: isómeros estructurales: mismas piezas, otras uniones ----------
  // Cambia: la estructura de C₅H₁₂ · Permanece: el inventario C₅H₁₂ · Progresa: de 5 en fila a 4 + 1 y a 3 + 2 ·
  // Se reserva: el pentano doblado, que es el mismo pentano · Debe verse: qué carbono se une con cuál.
  const EST = {
    pentano: zig(['CH₃', 'CH₂', 'CH₂', 'CH₂', 'CH₃']),
    'pentano-doblado': { n: [['k0', 'CH₃', 0, 0], ['k1', 'CH₂', 1.15, 0], ['k2', 'CH₂', 2.3, 0], ['k3', 'CH₂', 2.3, 1.15], ['k4', 'CH₃', 1.15, 1.15]], e: [['k0', 'k1'], ['k1', 'k2'], ['k2', 'k3'], ['k3', 'k4']] },
    metilbutano: { n: [['k0', 'CH₃', 0, 0], ['k1', 'CH', 1.15, 0.6], ['k2', 'CH₂', 2.3, 0], ['k3', 'CH₃', 3.45, 0.6], ['m', 'CH₃', 1.15, 1.75]], e: [['k0', 'k1'], ['k1', 'k2'], ['k2', 'k3'], ['k1', 'm']] },
    dimetilpropano: { n: [['k0', 'CH₃', 0, 0.6], ['k1', 'C', 1.15, 0.6], ['k2', 'CH₃', 2.3, 0.6], ['m1', 'CH₃', 1.15, -0.55], ['m2', 'CH₃', 1.15, 1.75]], e: [['k0', 'k1'], ['k1', 'k2'], ['k1', 'm1'], ['k1', 'm2']] },
    butano: zig(['CH₃', 'CH₂', 'CH₂', 'CH₃']),
    'butano-doblado': { n: [['k0', 'CH₃', 0, 0], ['k1', 'CH₂', 1.15, 0], ['k2', 'CH₂', 1.15, 1.15], ['k3', 'CH₃', 2.3, 1.15]], e: [['k0', 'k1'], ['k1', 'k2'], ['k2', 'k3']] },
    isobutano: SEMI.ramificada,
    propano: zig(['CH₃', 'CH₂', 'CH₃']),
    '1-cloropropano': zig(['CH₂Cl', 'CH₂', 'CH₃']),
    '2-cloropropano': { n: [['k0', 'CH₃', 0, 0], ['k1', 'CH', 1.15, 0], ['k2', 'CH₃', 2.3, 0], ['x', 'Cl', 1.15, 1.1]], e: [['k0', 'k1'], ['k1', 'k2'], ['k1', 'x']] },
    'metilbutano-espejo': { n: [['k0', 'CH₃', 3.45, 0], ['k1', 'CH', 2.3, 0.6], ['k2', 'CH₂', 1.15, 0], ['k3', 'CH₃', 0, 0.6], ['m', 'CH₃', 2.3, 1.75]], e: [['k0', 'k1'], ['k1', 'k2'], ['k2', 'k3'], ['k1', 'm']] },
  };
  const C5 = {
    pentano: { lee: 'C₅H₁₂: los cinco carbonos en una sola fila.', fila: ['k0', 'k1', 'k2', 'k3', 'k4'], mueve: 'k4' },
    metilbutano: { lee: 'C₅H₁₂: cuatro en fila y una rama de un carbono.', fila: ['k0', 'k1', 'k2', 'k3'], mueve: 'm' },
    dimetilpropano: { lee: 'C₅H₁₂: tres en fila y dos ramas en el centro.', fila: ['k0', 'k1', 'k2'], mueve: 'm1' },
  };
  const vistaC5 = val => figura([mover(EST[val.k], 0, 0, '')], { escala: 44, alto: 190, resaltos: [{ atomos: C5[val.k].fila, color: 'i' }] });
  // Animación: el conteo sigue la fila más larga carbono por carbono; la marca crece hasta cubrirla.
  function vistaC5Viva(val) {
    const fila = C5[val.k].fila, k = fase(val.r, fila.length + 1), fig = vistaC5(val);
    if (k < fila.length) fig.datos.resaltos = [{ atomos: fila.slice(0, k + 1), color: 'f' }];
    return { fig, k, fila };
  }
  // «Una cadena que dobla» (lector en frío y auditoría, 23 dic 2026): el dibujo va como está escrita la fórmula, con
  // seis en fila y el CH₂–CH₃ colgando. DIB la estiraba con los siete en fila y regalaba la cadena principal.
  const COMO_ESCRITA = (() => { const z = zig(['CH₃', 'CH', 'CH₂', 'CH₂', 'CH₂', 'CH₃']); z.n.push(['q0', 'CH₂', 1.15, 1.8], ['q1', 'CH₃', 1.15, 3.0]); z.e.push(['k1', 'q0'], ['q0', 'q1']); return z; })();
  const EJEMPLOS_ISO = [
    ej(1, '¿Son isómeros?', 'El butano, CH₃–CH₂–CH₂–CH₃, y el metilpropano, CH₃–CH(CH₃)–CH₃, ¿son isómeros?', [D.iso], ['Los dos tienen 4 C y 10 H. En el butano ningún carbono está unido a más de otros dos; en el metilpropano, el del medio está unido a tres.'], 'Sí: C₄H₁₀ los dos, con otras uniones'),
    ej(1, 'Una fila de siete', 'Un alcano de cadena lineal tiene 7 carbonos. ¿Cómo se llama?', [D.raiz6], ['La raíz dice cuántos carbonos tiene la cadena: siete es hept-. La terminación dice qué enlaces tiene: solo simples es -ano.'], 'Heptano'),
    ej(1, 'El nombre de una rama', 'De una cadena cuelga un grupo –CH₂–CH₃. ¿Cómo se llama esa rama?', [D.ramas], ['Tiene dos carbonos, como el etano, y se une a la cadena por uno de ellos. El nombre de una rama termina en -il.'], 'Etil'),
    ej(1, 'La fila más larga', '¿Cuántos carbonos tiene la fila más larga de CH₃–CH(CH₃)–CH₂–CH₂–CH₂–CH₃?', [D.parentesis], ['En total hay 7 carbonos, pero el del paréntesis cuelga del segundo. Siguiendo uniones, sin saltar ni volver, se recorren 6.'], '6 carbonos', DIB('CH₃–CH(CH₃)–CH₂–CH₂–CH₂–CH₃')),
    ej(1, 'Del nombre a la fórmula', '¿Cuántos carbonos tiene en total una molécula de 2-metilpentano?', [D.raices, D.ramas], [['«Pentano» dice que la cadena tiene 5 carbonos, y «metil», que cuelga uno más.', '5 + 1 = 6']], '6 carbonos'),
    ej(2, 'Dos ramas iguales', '¿Cómo se llama CH₃–CH(CH₃)–CH(CH₃)–CH₃?', [D.raices, D.ramas, D.num], ['La fila más larga tiene 4 carbonos: butano. Cuelgan dos grupos CH₃, uno del carbono 2 y otro del 3.', 'Las ramas iguales se juntan con di-, después de sus dos números.'], '2,3-dimetilbutano', DIB('CH₃–CH(CH₃)–CH(CH₃)–CH₃')),
    ej(2, 'Nombre, carbonos e hidrógenos', '¿Cuál es la fórmula molecular del 3-etilhexano?', [D.raices, D.ramas, 'Un alcano de n carbonos, con ramas o sin ellas, tiene 2n + 2 átomos de H'], [['La cadena tiene 6 carbonos y la rama etil, 2.', '6 + 2 = 8 C'], ['Es un alcano con ramas: sigue cumpliendo la fórmula general.', 'H = 2 · 8 + 2 = 18']], 'C₈H₁₈'),
    ej(2, 'Una cadena que dobla', '¿Cómo se llama CH₃–CH(CH₂–CH₃)–CH₂–CH₂–CH₂–CH₃?', [D.raiz6, D.ramas, D.num], ['La fila escrita tiene 6 carbonos, pero entrando por el CH₂–CH₃ del paréntesis se recorren 7: la cadena es heptano.', 'Así, lo que cuelga es el CH₃ de la izquierda. Desde el extremo más cercano, está en el carbono 3.'], '3-metilheptano', FIG(COMO_ESCRITA)),
    ej(2, 'Decir dónde va el doble', '¿Cómo se llama CH₃–CH₂–CH=CH–CH₂–CH₃?', [D.raices, D.eno], ['La cadena tiene 6 carbonos: hex-. Desde cualquiera de los dos extremos, el doble empieza en el carbono 3.', 'El número va justo antes de la terminación.'], 'Hex-3-eno', DIB('CH₃–CH₂–CH=CH–CH₂–CH₃')),
    ej(2, 'Isómeros de distinta familia', 'El propeno es CH₂=CH–CH₃ y el ciclopropano, un anillo de tres CH₂. ¿Son isómeros?', [D.iso], [['El propeno tiene 2 + 1 + 3 hidrógenos, y el anillo, tres veces 2. La fórmula coincide.', 'C₃H₆ = C₃H₆'], 'Las uniones no: uno es una cadena abierta con un doble y el otro, un anillo de enlaces simples. No hace falta ser de la misma familia.'], 'Sí: los dos son C₃H₆'),
    ej3('Todos los isómeros de C₆H₁₄', '¿Cuántos isómeros estructurales tienen la fórmula C₆H₁₄?', [D.iso, D.num], ['Voy acortando la fila. Con 6 en fila: hexano. Con 5: 2-metilpentano y 3-metilpentano. Con 4: 2,2-dimetilbutano y 2,3-dimetilbutano. Con 3 no alcanzan los lugares para colgar los demás.'], '5',
      [['2', 'cuenta solo los que tienen 5 carbonos en fila'], ['3', 'da los de C₅H₁₂'], ['4', 'olvida la cadena sin ramas'], ['6', 'cuenta el 4-metilpentano, que es el 2-metilpentano leído al revés']], 'C'),
    ej3('Tres ramas', '¿Cuál es el nombre de CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃?', [D.raices, D.ramas, D.num], ['La fila más larga tiene 5 carbonos: pentano. Desde la izquierda, las ramas quedan en 2, 2 y 4; desde la derecha, en 2, 4 y 4. Se elige la primera, que tiene el número menor en la primera diferencia.'], '2,2,4-trimetilpentano',
      [['2,4,4-trimetilpentano', 'numera desde la derecha'], ['2,2-dimetil-4-metilpentano', 'no junta las tres ramas iguales'], ['Octano', 'cuenta los ocho carbonos en una fila'], ['2,4-dimetilpentano', 'olvida que el segundo carbono sostiene dos ramas']], 'A', DIB('CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃')),
    ej3('Corregir un nombre', 'Un alumno llamó «4,5-dimetilhexano» a un compuesto. La estructura está bien, pero no el nombre. ¿Cuál es el correcto?', [D.num, D.ramas], [['La cadena tiene 6 carbonos. Contando desde el otro extremo, el 5 pasa a ser 2 y el 4 pasa a ser 3.', '7 − 5 = 2;  7 − 4 = 3']], '2,3-dimetilhexano',
      [['3,4-dimetilhexano', 'mueve las ramas a otros carbonos'], ['2,3-metilhexano', 'olvida el di-, que dice que son dos ramas'], ['2,5-dimetilhexano', 'cambia un solo número'], ['Octano', 'junta los ocho carbonos en una fila']], 'E'),
    ej3('El que no es isómero', '¿Cuál de estos compuestos no es isómero del hexano, C₆H₁₄?', [D.iso, D.raices, D.ramas], [['Sumo los carbonos de cada nombre. En el 2,2-dimetilpentano hay 5 en la cadena y 2 en las ramas: su fórmula es C₇H₁₆.', '5 + 2 = 7']], '2,2-dimetilpentano',
      [['2-metilpentano', 'suma 5 + 1 = 6 carbonos: sí es isómero'], ['3-metilpentano', 'también suma 5 + 1 = 6'], ['2,2-dimetilbutano', 'suma 4 + 2 = 6'], ['2,3-dimetilbutano', 'suma 4 + 2 = 6']], 'B'),
    ej3('Isómeros con un cloro', '¿Cuántos isómeros estructurales tienen la fórmula C₄H₉Cl?', [D.iso, 'Con C₄H₁₀ hay dos cadenas: la del butano y la del metilpropano'], [['El Cl ocupa el lugar de un H. En el butano hay dos lugares distintos, el extremo y el carbono vecino. En el metilpropano también: un CH₃ o el carbono del medio.', '2 + 2 = 4']], '4',
      [['2', 'usa solo la cadena del butano'], ['3', 'olvida uno de los lugares del metilpropano'], ['5', 'cuenta el 3-clorobutano, que es el 2-clorobutano al revés'], ['8', 'cuenta aparte cada uno de los ocho carbonos de las dos cadenas']], 'D'),
  ];
  const TIPOS4 = MP.TIPOS_POR_IDEA['isomeros-estructurales'];
  const isomeros = {
    id: 'isomeros-estructurales',
    titulo: 'Mismos átomos, otras uniones',
    pregunta: '¿Cuándo dos dibujos son moléculas distintas?',
    temas: ['Isomería estructural y geométrica'],
    pieza: 'quim-molecula',
    aprendizaje: 'Dos isómeros tienen la misma fórmula y otras uniones entre sus átomos. El nombre dice la cadena, las ramas y su lugar.',
    actividad: 'Seguir la fila de carbonos más larga en tres moléculas de igual fórmula.',
    // Lee: qué es un isómero, qué es la fila de carbonos y cómo se lee un nombre. No dice si doblar el dibujo cambia la molécula.
    lee: {
      tarjetas: [
        { titulo: 'Misma fórmula, otra sustancia', texto: 'El butano y el isobutano son C₄H₁₀, pero son sustancias distintas: el butano hierve cerca de 0 °C y el isobutano, cerca de −12 °C. Tienen los mismos átomos unidos de otra manera. A dos compuestos así se los llama isómeros.' },
        { titulo: 'La fila y las ramas', texto: 'Para comparar moléculas se busca la fila de carbonos más larga, siguiendo uniones y sin volver atrás. Lo que cuelga de ella es una rama. Una rama –CH₃ se llama metil; una rama –CH₂–CH₃, etil.' },
        { titulo: 'Cómo se lee un nombre', texto: 'El nombre se lee desde el final. «Butano» dice que la fila tiene cuatro carbonos y solo enlaces simples. «Metil» dice qué cuelga, y el 2, de qué carbono de la fila cuelga.',
          ecuacion: ['2-metilbutano: ', { v: 'c-f', t: '2' }, ' · metil · butano'] },
        { titulo: 'Raíces y terminaciones', texto: 'La raíz cuenta los carbonos de la fila: but- es 4, pent- es 5, hex- es 6 y hept- es 7. La terminación dice los enlaces: -ano, solo simples; -eno, un doble; -ino, un triple. En el juego, mira cuántos carbonos tiene la fila.' },
      ],
    },
    ejemplos: EJEMPLOS_ISO,
    juega: {
      consigna: 'Las tres moléculas son C₅H₁₂. La marca violeta sigue la fila de carbonos más larga: mira cuántos carbonos tiene en cada una.',
      mision: { texto: 'Encuentra la molécula con la fila más corta.', logrado: v => v.k === 'dimetilpropano', bien: 'Es el 2,2-dimetilpropano: tres en fila y dos ramas en el carbono del medio.', pista: 'Mientras más carbonos cuelgan, menos quedan en la fila.' },
      voz: 'Sigue las uniones con el dedo, carbono por carbono.',
      leyenda: [{ s: { v: 'c-f', t: 'marca' }, t: 'la fila, mientras se cuenta' }, { s: { v: 'c-i', t: 'marco' }, t: 'la fila más larga, ya completa' }],
      controles: [{ id: 'k', etiqueta: 'Estructura', opciones: [{ valor: 'pentano', texto: 'Pentano' }, { valor: 'metilbutano', texto: '2-metilbutano' }, { valor: 'dimetilpropano', texto: '2,2-dimetilpropano' }] }, conteo(6)],
      dibujo: val => vistaC5Viva(val).fig,
      lectura: val => { const { k, fila } = vistaC5Viva(val);
        return [k < fila.length ? `Fila de ${k + 1} ${k ? 'carbonos' : 'carbono'} · C₅H₁₂` : C5[val.k].lee]; },
      minimo: 3,
      // Se agarra un carbono y se cambia de vecino: al final de la fila es pentano, colgado abajo del carbono 2 es
      // 2-metilbutano, arriba de él es 2,2-dimetilpropano. Responde la fila resaltada, que se acorta: 5, 4, 3.
      arrastres: [{ id: 'carbono', etiqueta: 'carbono que cambia de vecino', color: 'c-i',
        donde: val => enFigura(vistaC5(val), C5[val.k].mueve),
        mover: (pt, val) => ({ k: cercana(Object.keys(C5), v => enFigura(vistaC5(v), C5[v.k].mueve), pt, val, 'k') }) }],
    },
    predice: {
      // Auditoría (23 dic 2026): antes decía «Esta figura es el pentano dibujado…», y eso ya era la respuesta.
      pregunta: 'La figura muestra cinco carbonos unidos en una cadena que dobla. Comparada con el pentano en fila, ¿qué es?',
      datos: ['Pentano en fila: CH₃–CH₂–CH₂–CH₂–CH₃', D.iso],
      voz: 'Compara uniones, no la forma del dibujo.',
      opciones: [
        { id: 'c', texto: 'La misma molécula, dibujada de otra forma', correcta: true },
        { id: 'isomero', texto: 'Un isómero estructural, porque cambió la forma', error: 'QM-GIRO', siFuera: 'Para que sea un isómero tiene que cambiar qué carbono está unido a cuál. Sigue la cadena con el dedo: aunque dobla, los cinco carbonos siguen uno tras otro.' },
        { id: 'otra', texto: 'Otro compuesto, con otra fórmula molecular', error: 'HC1', siFuera: 'Otra fórmula pide otra cantidad de átomos. Al doblar la cadena no se agrega ni se quita ninguno: sigue siendo C₅H₁₂.' },
      ],
      dibujo: figura([mover(EST['pentano-doblado'], 0, 0, '')], { escala: 44, alto: 190 }),
      revelar: figura([mover(EST['pentano-doblado'], 0, 0, '')], { escala: 44, alto: 190, resaltos: [{ atomos: ['k0', 'k1', 'k2', 'k3', 'k4'], color: 'i', texto: 'cinco en fila' }] }),
      coincide: 'Coincide: las uniones son las mismas, aunque el dibujo se doble.',
      noCoincide: 'Siguiendo las uniones salen cinco carbonos en fila: es el mismo pentano.',
    },
    mira: {
      haz: ['Cuelga un carbono', 'Numera la fila', 'Cuelga dos', 'Cuenta los átomos', 'Busca al repetido'],
      datos: figura([mover(EST.pentano, 0, 0, 'a', { desde: 1 }), mover(EST.metilbutano, -0.1, 2.0, 'b', { desde: 2 }), mover(EST.dimetilpropano, 0.5, 5.3, 'c', { desde: 3 })], {
        escala: 40,
        resaltos: [{ atomos: ['ak0', 'ak1', 'ak2', 'ak3', 'ak4'], color: 'i', desde: 1 }, { atomos: ['bk0', 'bk1', 'bk2', 'bk3'], color: 'i', desde: 2 }, { atomos: ['ck0', 'ck1', 'ck2'], color: 'i', desde: 3 }],
      }).datos,
      voz: 'Busquemos la fila más larga en cada una y pongámosle nombre.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En la primera, los cinco carbonos van en una sola fila. Cinco en fila y solo enlaces simples: pentano.', ecuacion: ['pent- (5)  +  -ano (simples)'] },
        { estado: { corte: 2 }, texto: 'En la segunda, la fila más larga tiene cuatro carbonos, butano, y cuelga un CH₃. Falta decir de qué carbono cuelga.' },
        { estado: { corte: 2 }, texto: 'La fila se numera desde el extremo más cercano a la rama. Desde la izquierda, la rama queda en el 2; desde la derecha, en el 3. Se elige el 2.', ecuacion: ['2-metilbutano, no 3-metilbutano'] },
        { estado: { corte: 3 }, texto: 'En la tercera, la fila tiene tres carbonos, propano, y del segundo cuelgan dos CH₃. Las ramas iguales se juntan con di-, y cada una lleva su número.', ecuacion: ['2,2-dimetilpropano'] },
        { estado: { corte: 3 }, texto: 'Las tres tienen 5 carbonos y 12 hidrógenos, con uniones distintas: son isómeros estructurales. No hay una cuarta manera de unir esos átomos.', ecuacion: ['C₅H₁₂: 3 isómeros'] },
        { estado: { corte: 3 }, texto: 'Si dos dibujos dan el mismo nombre, son la misma molécula. Así se descubre un «isómero» que en verdad es el mismo dibujo doblado o leído al revés.' },
      ],
    },
    regla: {
      texto: 'Isómeros estructurales: la misma fórmula molecular con otras uniones entre los átomos. Doblar, girar o leer al revés un dibujo no cambia ninguna unión. Para nombrar un alcano, busca la fila más larga, numérala para que las ramas tengan los números más bajos y nombra cada rama con su número.',
      ecuacion: [{ llave: ['2'], nota: 'dónde', color: 'c-f' }, '-', { llave: ['metil'], nota: 'qué cuelga' }, { llave: ['but'], nota: '4 en fila', color: 'c-i' }, { llave: ['ano'], nota: 'solo simples' }],
      condicion: 'se comparan uniones y no la forma del dibujo. En los alquenos y alquinos cambia algo: la cadena principal se numera desde el extremo más cercano al enlace doble o triple, aunque las ramas queden con números más altos.',
      voz: 'Si las uniones coinciden, es la misma molécula.',
    },
    mundo: {
      hecho: 'La escala de la gasolina termina en un isómero',
      parrafos: [
        'Cada gasolina tiene un número, el octanaje: en el Perú, la Regular tiene al menos 90 y la Premium, 95. Dice cuánto aguanta la gasolina ser comprimida en el motor sin encenderse antes de tiempo, porque cuando se adelanta el motor golpetea y se daña.',
        'La escala se hizo con dos hidrocarburos puros, uno en cada extremo. Al heptano, una cadena de siete carbonos en fila que se enciende muy fácil, se le dio 0. Al isooctano, que tiene ocho carbonos y tres ramas, se le dio 100: las ramas cambian mucho la manera de arder.',
      ],
      figura: DIB('CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃'),
      pregunta: {
        texto: 'El isooctano es C₈H₁₈. ¿Cuál de estos compuestos es isómero suyo?',
        opciones: [
          { id: 'c', texto: 'El octano, con ocho carbonos en fila', correcta: true },
          { id: 'hept', texto: 'El heptano, con el que se compara en la escala', error: 'HC1', siFuera: 'El heptano es C₇H₁₆: tiene un carbono menos. Se comparan por cómo arden, pero los isómeros tienen exactamente los mismos átomos.' },
          { id: 'ciclo', texto: 'El ciclooctano, un anillo de ocho carbonos', error: 'QM-ANILLO', siFuera: 'Tiene ocho carbonos, eso está bien. Pero el anillo tiene dos hidrógenos menos: es C₈H₁₆, y no C₈H₁₈.' },
        ],
        porque: 'El octano también es C₈H₁₈: los mismos átomos, con los ocho carbonos en una sola fila y sin ramas.',
      },
      fuente: 'EIA (eia.gov/energyexplained/gasoline/octane-in-depth.php) y MINEM, R. M. 469-2021 (busquedas.elperuano.pe)',
    },
    resuelve: { generar: s => resolverDesde(TIPOS4, s) },
    ahoraTu: { voz: 'Cuenta átomos primero; después compara uniones.', generar: s => desdeGenerador(TIPOS4, s) },
  };

  // ---------- Idea 5: cis, trans y la imagen en el espejo ----------
  // Cambia: los grupos de cada carbono del doble enlace · Permanece: el doble enlace, que no deja girar · Progresa:
  // de cis/trans a un carbono con cuatro grupos distintos · Se reserva: el espejo, al final · Debe verse: si cada C
  // del doble lleva dos grupos distintos.
  function alqueno(g, dobleColor = 'h') {
    // g = [arriba-izq, abajo-izq, arriba-der, abajo-der]
    const n = [['a', 'C', 0, 0], ['b', 'C', 1.3, 0], ['g0', g[0], -0.7, -0.85], ['g1', g[1], -0.7, 0.85], ['g2', g[2], 2.0, -0.85], ['g3', g[3], 2.0, 0.85]];
    return { n, e: [['a', 'b', 2, dobleColor], ['a', 'g0'], ['a', 'g1'], ['b', 'g2'], ['b', 'g3']] };
  }
  // 1,2-dicloroetano en fórmula desarrollada (solo para «Predice», 22 dic 2026): C–C simple y tres grupos por carbono.
  // g = [arriba-izq, abajo-izq, arriba-der, abajo-der]; el tercer grupo de cada carbono es un H hacia afuera.
  function etanoCon(g) {
    const n = [['a', 'C', 0, 0], ['b', 'C', 1.3, 0], ['g0', g[0], 0, -1.0], ['g1', g[1], 0, 1.0], ['g2', g[2], 1.3, -1.0], ['g3', g[3], 1.3, 1.0], ['h0', 'H', -1.0, 0], ['h1', 'H', 2.3, 0]];
    return { n, e: [['a', 'b'], ['a', 'g0'], ['a', 'g1'], ['a', 'h0'], ['b', 'g2'], ['b', 'g3'], ['b', 'h1']] };
  }
  const DICLOROETANO = [mover(etanoCon(['Cl', 'H', 'Cl', 'H']), 0, 0, 'a'), mover(etanoCon(['Cl', 'H', 'H', 'Cl']), 4.9, 0, 'b')];
  const ALQ = {
    cis: { g: ['CH₃', 'H', 'CH₃', 'H'], lee: 'cis-but-2-eno: los dos CH₃ del mismo lado.', nombre: 'but-2-eno', tiene: true },
    trans: { g: ['CH₃', 'H', 'H', 'CH₃'], lee: 'trans-but-2-eno: los CH₃ en lados opuestos.', nombre: 'but-2-eno', tiene: true },
    'but-1-eno': { g: ['H', 'H', 'CH₂CH₃', 'H'], lee: 'but-1-eno: un C del doble tiene dos H iguales.', nombre: 'but-1-eno', tiene: false },
  };
  // Animación: el conteo revisa los dos grupos de cada carbono del doble enlace y, si hay cis/trans, dónde quedan
  // los CH₃. Todo sale de la lista de grupos g (el mismo dato que dibuja la molécula).
  function revisaAlq(k) {
    const g = ALQ[k].g, dist = (a, b) => (a !== b ? 'distintos' : 'iguales');
    const pasos = [
      { atomos: ['g0', 'g1'], lee: `C izquierdo: ${g[0]} y ${g[1]}, ${dist(g[0], g[1])}` },
      { atomos: ['g2', 'g3'], lee: `C derecho: ${g[2]} y ${g[3]}, ${dist(g[2], g[3])}` },
    ];
    if (g[0] !== g[1] && g[2] !== g[3]) {
      const j = g[2] === g[0] ? 'g2' : 'g3';
      pasos.push({ atomos: ['g0'], y: [j], lee: j === 'g2' ? `Los ${g[0]}, del mismo lado: cis` : `Los ${g[0]}, en lados opuestos: trans` });
    } else pasos.push({ atomos: g[0] === g[1] ? ['g0', 'g1'] : ['g2', 'g3'], lee: 'Un C con dos grupos iguales: sin cis ni trans' });
    pasos.push({ fin: true, lee: ALQ[k].lee });
    return pasos;
  }
  // El marco abarca también el carbono de los dos grupos; sin él, el borde pasaba por encima de su letra.
  const conSuC = ids => (ids.length < 2 ? ids : [ids[0] === 'g0' ? 'a' : 'b', ...ids]);
  const vistaAlqViva = val => {
    const pasos = revisaAlq(val.k), p = pasos[fase(val.r, pasos.length)];
    return { fig: figura([mover(alqueno(ALQ[val.k].g, null), 0, 0, '')], Object.assign({ escala: 48, alto: 170 }, p.fin ? {} : { resaltos: [{ atomos: conSuC(p.atomos), color: 'f' }, ...(p.y ? [{ atomos: p.y, color: 'f' }] : [])] })), p };
  };
  const QUIRAL = (izq) => {
    const s = izq ? 1 : -1;
    return { n: [['c', 'C', 0, 0], ['h', 'H', 0, -1.0], ['oh', 'OH', s * 1.1, 0], ['m', 'CH₃', 0, 1.0], ['e', 'CH₂CH₃', -s * 1.7, 0]], e: [['c', 'h'], ['c', 'oh'], ['c', 'm'], ['c', 'e']] };
  };
  const ALQF = (g, o = {}) => FIG(alqueno(g, null), Object.assign({ escala: 42, alto: 150 }, o));
  const EJEMPLOS_CT = [
    ej(1, '¿Cis o trans?', 'El dibujo muestra una molécula de 1,2-dibromoeteno. ¿Es el isómero cis o el trans?', [D.lados], ['Los dos bromos quedan arriba: del mismo lado del enlace doble.'], 'Cis', ALQF(['Br', 'H', 'Br', 'H'])),
    ej(1, 'Los grupos opuestos', 'En este hex-3-eno, un grupo CH₂CH₃ queda arriba y el otro, abajo. ¿Es cis o trans?', [D.lados], ['Los dos grupos iguales están en lados opuestos del enlace doble: uno arriba y otro abajo.'], 'Trans', ALQF(['CH₃CH₂', 'H', 'H', 'CH₂CH₃'])),
    ej(1, 'Un doble en el extremo', 'El hex-1-eno es CH₂=CH–CH₂–CH₂–CH₂–CH₃. ¿Tiene isómeros cis y trans?', [D.cis], ['El primer carbono del doble es CH₂: lleva dos H, dos grupos iguales. Con eso basta para que no haya.'], 'No'),
    ej(1, 'Cuatro átomos distintos', 'En la molécula CHFClBr, un carbono está unido a H, F, Cl y Br. ¿Ese carbono es quiral?', [D.quiral], ['Los cuatro átomos unidos al carbono son diferentes: no se repite ninguno.'], 'Sí'),
    ej(1, 'Descartar rápido', '¿Puede ser quiral el carbono de un grupo CH₃?', [D.quiral], ['Ese carbono está unido a tres hidrógenos, que son iguales. Lo mismo pasa con un CH₂, que tiene dos.'], 'No, nunca'),
    ej(2, 'Dos ramas en el doble', 'En CH₃–CH=C(CH₃)–CH₂–CH₃, ¿los grupos de los dos carbonos del doble permiten dos isómeros geométricos?', [D.cis, D.grupo], ['El carbono izquierdo lleva H y CH₃: son distintos. El derecho lleva CH₃ y CH₂–CH₃: los dos empiezan con C, pero son grupos distintos.', 'Los dos carbonos cumplen. Como en el derecho no hay un H, a estos isómeros se los nombra Z y E, y no cis y trans.'], 'Sí', DIBT('CH₃–CH=C(CH₃)–CH₂–CH₃')),
    ej(2, 'Dónde va el otro cloro', 'En el trans-1,2-dicloroeteno, el Cl del carbono izquierdo está dibujado arriba. ¿Dónde va el Cl del carbono derecho?', [D.lados], ['En el trans, los dos grupos iguales van en lados opuestos. Si uno está arriba, el otro va abajo.', 'Arriba, en el carbono derecho, queda el H.'], 'Abajo', ALQF(['Cl', 'H', '?', '?'])),
    ej(2, 'Cuántos butenos lineales', 'Un buteno tiene 4 carbonos en fila y un enlace doble. Contando cis y trans, ¿cuántos butenos lineales hay?', [D.cis], ['El doble puede ir en el extremo, but-1-eno, o en el medio, but-2-eno. El primero lleva dos H en un carbono: es uno solo.', ['El but-2-eno lleva CH₃ y H en los dos carbonos: tiene cis y trans.', '1 + 2 = 3']], '3'),
    ej(2, 'Lo que hace el músculo', 'El ácido láctico, que forman los músculos y también el yogur, es CH₃–CH(OH)–COOH. ¿Qué carbono es quiral?', [D.quiral, D.grupo], ['El primero lleva tres H, y el último está unido a solo tres átomos. No pueden serlo.', ['El del medio está unido a cuatro grupos, y los cuatro son distintos.', 'H, OH, CH₃, COOH']], 'El segundo, el que lleva el OH'),
    ej(2, 'Comparar cadenas enteras', 'En el 3-metilheptano, CH₃–CH₂–CH(CH₃)–CH₂–CH₂–CH₂–CH₃, ¿el carbono 3 es quiral?', [D.quiral, D.grupo], ['A sus dos lados hay un CH₂, pero no hay que mirar solo el primer átomo: a la izquierda cuelga una cadena de 2 carbonos y a la derecha, una de 4.', ['Los cuatro grupos son distintos.', 'H, CH₃, CH₂CH₃, CH₂CH₂CH₂CH₃']], 'Sí', DIBT('CH₃–CH₂–CH(CH₃)–CH₂–CH₂–CH₂–CH₃')),
    ej3('Todos los alquenos C₄H₈', 'Contando cis y trans, ¿cuántos alquenos tienen la fórmula C₄H₈?', [D.cis, 'Un alqueno es una cadena abierta, con ramas o sin ellas, y un enlace doble'], [['Con 4 en fila: but-1-eno, cis-but-2-eno y trans-but-2-eno. Con una rama: 2-metilpropeno, que lleva dos H en un carbono del doble y no tiene cis ni trans.', '3 + 1 = 4']], '4',
      [['2', 'cuenta los dos lugares del doble en la fila y olvida lo demás'], ['3', 'no separa el cis del trans'], ['5', 'inventa un cis y un trans para el 2-metilpropeno'], ['6', 'suma los dos anillos C₄H₈, que no son alquenos']], 'C'),
    ej3('Tres alquenos', 'I. El pent-1-eno tiene cis y trans. II. El pent-2-eno tiene cis y trans. III. El 2-metilbut-2-eno tiene cis y trans. ¿Cuál es la secuencia correcta?', [D.cis, 'Pent-1-eno: CH₂=CH–C₃H₇. Pent-2-eno: CH₃–CH=CH–C₂H₅. 2-metilbut-2-eno: (CH₃)₂C=CH–CH₃'], ['En el pent-1-eno un carbono lleva dos H: I es falsa. En el pent-2-eno los dos carbonos llevan un H y otro grupo: II es verdadera. En el último, un carbono lleva dos CH₃: III es falsa.'], 'FVF',
      [['VVV', 'cree que todo enlace doble tiene cis y trans'], ['VFV', 'cambia las tres'], ['FVV', 'no ve que un carbono repite CH₃'], ['VVF', 'no ve los dos H del extremo']], 'A'),
    ej3('Más de un carbono quiral', '¿Cuántos carbonos quirales tiene CH₃–CHCl–CHBr–CH₃?', [D.quiral, D.grupo], ['Los dos CH₃ no pueden serlo. El segundo carbono lleva H, Cl, CH₃ y CHBr–CH₃: cuatro distintos. El tercero lleva H, Br, CH₃ y CHCl–CH₃: también.'], '2',
      [['0', 'cree que los dos CH₃ de la molécula ya son una repetición'], ['1', 'se detiene al encontrar el primero'], ['3', 'cuenta también un CH₃'], ['4', 'cuenta todos los carbonos']], 'E', DIBT('CH₃–CHCl–CHBr–CH₃')),
    ej3('Un alcano quiral', '¿Cuál de estos alcanos tiene un carbono quiral?', [D.quiral, D.raices, D.ramas], ['En el 2,3-dimetilpentano, el carbono 3 está unido a H, a un CH₃, a un CH₂–CH₃ y a un CH(CH₃)–CH₃: cuatro grupos distintos.'], '2,3-dimetilpentano',
      [['2-metilhexano', 'tiene dos CH₃ iguales en el carbono 2'], ['3-metilpentano', 'tiene dos grupos etil iguales en el carbono 3'], ['2,4-dimetilpentano', 'repite CH₃ en los carbonos 2 y 4'], ['2,2-dimetilbutano', 'tiene tres CH₃ iguales en el carbono 2']], 'B'),
    ej3('Dos enlaces dobles', 'En el hexa-2,4-dieno, CH₃–CH=CH–CH=CH–CH₃, cada doble puede ser cis o trans. ¿Cuántos isómeros geométricos tiene?', [D.cis], ['Las combinaciones son cis-cis, trans-trans, cis-trans y trans-cis. Como los dos extremos de la cadena son iguales, cis-trans leído al revés es trans-cis: es la misma molécula.'], '3',
      [['1', 'cree que los dos dobles tienen que ser iguales y no distingue cis de trans'], ['2', 'solo cuenta los casos en que los dos son iguales'], ['4', 'cuenta cis-trans y trans-cis como dos moléculas'], ['6', 'suma tres por cada doble']], 'D', DIBT('CH₃–CH=CH–CH=CH–CH₃')),
  ];
  const TIPOS5 = MP.TIPOS_POR_IDEA['cis-trans-optica'];
  const geometrica = {
    id: 'cis-trans-optica',
    titulo: 'Cis, trans y el espejo',
    pregunta: '¿Pueden diferir dos moléculas con las mismas uniones?',
    temas: ['Isomería estructural y geométrica', 'Isomería óptica (solo San Marcos)'],
    pieza: 'quim-molecula',
    aprendizaje: 'Con las mismas uniones, dos moléculas pueden diferir en el espacio: por el lado de sus grupos o por ser imágenes en el espejo.',
    actividad: 'Revisar los dos grupos de cada carbono en tres alquenos.',
    // Lee: qué significan cis y trans, y el espejo. Dice que el enlace doble es rígido (lector en frío, 22 dic 2026:
    // sin eso la predicción solo se adivinaba); no dice nada del enlace simple, que es lo que la predicción pregunta.
    lee: {
      tarjetas: [
        { titulo: 'Arriba y abajo', texto: 'En un alqueno, cada carbono del enlace doble lleva otros dos grupos. En el dibujo, uno queda arriba y el otro, abajo. El enlace doble es rígido: un carbono no puede girar respecto del otro, y cada grupo se queda de su lado.' },
        { titulo: 'Dos palabras del latín', texto: '«Cis» quiere decir «de este lado» y «trans», «al otro lado», como en «transandino», que cruza los Andes. En química dicen dónde quedan dos grupos iguales: del mismo lado del enlace doble o en lados opuestos.',
          dibujo: figura([mover(alqueno(['Br', 'H', 'Br', 'H'], null), 0, 0, 'a'), mover(alqueno(['Br', 'H', 'H', 'Br'], null), 4.4, 0, 'b')], { escala: 36, alto: 150, textos: [{ x: 0.65, y: 1.6, t: 'cis' }, { x: 5.05, y: 1.6, t: 'trans' }] }) },
        { titulo: 'Tu mano en el espejo', texto: 'Tu mano izquierda es la imagen en el espejo de la derecha. Tienen los mismos dedos, en el mismo orden, y aun así no encajan una sobre la otra. Algunas moléculas son así: se llaman quirales.' },
        { titulo: 'Qué mirar al jugar', texto: 'La marca violeta revisa los dos grupos de cada carbono del doble. En cada molécula, mira si esos grupos son distintos o iguales, y de qué lado quedan los CH₃.' },
      ],
    },
    ejemplos: EJEMPLOS_CT,
    juega: {
      consigna: 'La marca violeta revisa los dos grupos de cada carbono del doble enlace. Cambia de molécula y mira dónde quedan los CH₃.',
      mision: { texto: 'Encuentra la molécula en que un carbono del doble repite grupo.', logrado: v => v.k === 'but-1-eno', bien: 'Es el but-1-eno: su carbono del extremo lleva dos H.', pista: 'Mira los carbonos del doble de uno en uno, no la molécula entera.' },
      voz: 'Mira los dos grupos de cada carbono del doble enlace.',
      leyenda: [{ s: { v: 'c-f', t: 'marca' }, t: 'los grupos que se están comparando' }, { s: '=', t: 'enlace doble: no deja girar' }],
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: [{ valor: 'cis', texto: 'cis-but-2-eno' }, { valor: 'trans', texto: 'trans-but-2-eno' }, { valor: 'but-1-eno', texto: 'but-1-eno' }] }, conteo(4)],
      dibujo: val => vistaAlqViva(val).fig,
      lectura: val => [vistaAlqViva(val).p.lee],
      minimo: 3,
      // Sin arrastre, a propósito: pasar un CH₃ de arriba abajo con el dedo actúa el giro alrededor del doble enlace,
      // que no ocurre (QM-GIRO-DOBLE; lo dice la respuesta de la predicción). Cis y trans se eligen como moléculas distintas.
    },
    // Predice (22 dic 2026, auditoría del laboratorio): antes preguntaba si el cis-but-2-eno se vuelve trans con girar.
    // Las mesas 3D «Modelos sobre la mesada» y «El enlace que gira» muestran y dicen que el doble no gira: es su tema.
    // Ahora pregunta la misma idea por el otro lado, en una molécula que ninguna mesa trae: con enlace simple, ¿hay cis
    // y trans? Errores: QM-GIRO (un giro contado como isómero) y HC4 (cis-trans «por los halógenos»). La respuesta se
    // comprobó aparte: la barrera de giro del C–C es de unos 12 a 20 kJ/mol y la del C=C, de unos 260 kJ/mol.
    predice: {
      pregunta: 'El 1,2-dicloroeteno, con enlace doble, tiene un isómero cis y otro trans. El 1,2-dicloroetano lleva los mismos dos cloros (Cl), pero con enlace simple entre sus carbonos. ¿Tiene también cis y trans?',
      datos: ['1,2-dicloroeteno: CHCl=CHCl', '1,2-dicloroetano: CH₂Cl–CH₂Cl'],
      voz: 'Compara el enlace entre los dos carbonos en cada molécula.',
      opciones: [
        { id: 'c', texto: 'No: el enlace simple gira y los dos dibujos son la misma molécula', correcta: true },
        { id: 'lados', texto: 'Sí: los Cl quedan del mismo lado o en lados opuestos', error: 'QM-GIRO', siFuera: 'En el dibujo se ve así, pero un enlace simple gira como un eje. La molécula pasa sola de un dibujo al otro, sin romper nada: no son dos sustancias.' },
        { id: 'cloros', texto: 'Sí: con dos Cl siempre hay cis y trans', error: 'HC4', siFuera: 'Los cloros solo sirven para ver de qué lado queda cada grupo. Lo que fija el lado es el enlace doble, y esta molécula no lo tiene.' },
      ],
      dibujo: figura(DICLOROETANO, { escala: 30, alto: 170 }),
      revelar: figura(DICLOROETANO, { escala: 30, alto: 170, textos: [{ x: 3.1, y: 1.9, t: 'el simple gira: una sola molécula', color: 'f' }] }),
      coincide: 'Coincide: el enlace simple gira. El doble no gira, y por eso fija cis y trans.',
      noCoincide: 'El enlace simple gira y lleva de un dibujo al otro. El doble no gira: por eso hay cis y trans.',
    },
    mira: {
      haz: ['Mira cada carbono', 'Intenta girarlo', 'Cuenta los cuatro grupos', 'Ponlo ante el espejo'],
      datos: figura([
        mover(alqueno(ALQ.cis.g, null), 0, 0, 'a', { desde: 1 }), mover(alqueno(ALQ.trans.g, null), 4.3, 0, 'b', { desde: 1 }),
        mover(QUIRAL(true), 1.0, 3.4, 'c', { desde: 3 }), mover(QUIRAL(false), 4.6, 3.4, 'd', { desde: 3 }),
        // El espejo es una línea discontinua (lector en frío, 23 dic 2026: la flecha de dos puntas parecía una reacción).
        { atomos: [{ id: 'e1', t: '', x: 2.8, y: 2.6, desde: 3 }, { id: 'e2', t: '', x: 2.8, y: 4.4, desde: 3 }], enlaces: [{ a: 'e1', b: 'e2', orden: 1, discontinuo: true, desde: 3 }] },
      ], {
        escala: 34,
        textos: [{ x: 0.65, y: 1.68, t: 'cis', desde: 1 }, { x: 4.95, y: 1.68, t: 'trans', desde: 1 }, { x: 2.8, y: 2.3, t: 'espejo', desde: 3 }],
        resaltos: [{ atomos: ['aa', 'ag0', 'ag1'], color: 'f', desde: 2 }, { atomos: ['ab', 'ag2', 'ag3'], color: 'f', desde: 2 }],
      }).datos,
      voz: 'Revisemos qué condición tiene cada caso.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El cis y el trans-but-2-eno tienen los mismos átomos y las mismas uniones. Solo cambia de qué lado del enlace doble queda cada CH₃.', ecuacion: ['CH₃–CH=CH–CH₃'] },
        { estado: { corte: 2 }, texto: 'Cada carbono del doble lleva dos grupos distintos. Si los de un carbono fueran iguales, cambiarlos de lugar no haría otra molécula.', ecuacion: ['CH₃ ≠ H en los dos carbonos'] },
        { estado: { corte: 2 }, texto: 'Para pasar del cis al trans habría que romper el enlace π, porque el doble no gira. Por eso son dos sustancias: los isómeros geométricos.' },
        { estado: { corte: 3 }, texto: 'Hay otra manera de diferir. En el butan-2-ol, un carbono está unido a cuatro grupos distintos: es un carbono quiral.', ecuacion: ['H, OH, CH₃, CH₂CH₃'] },
        { estado: { corte: 3 }, texto: 'Su imagen en el espejo tiene los mismos grupos en el mismo carbono, pero no encaja con la molécula, como una mano con la otra. Son isómeros ópticos.' },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q24): dos grupos distintos en cada carbono
      // dan dos isómeros; los nombres cis y trans piden un grupo comparable en cada extremo (si no, se usa E/Z).
      texto: 'Un alqueno tiene dos isómeros geométricos si cada carbono del doble lleva dos grupos distintos: cis, con los grupos iguales del mismo lado, y trans, en lados opuestos. Un carbono quiral está unido a cuatro grupos distintos; una molécula con uno tiene dos isómeros ópticos, imagen en el espejo uno del otro.',
      ecuacion: ['cis: mismo lado', '   ·   ', 'trans: lados opuestos'],
      condicion: 'los dos carbonos del doble comparten un grupo, como el H. Si no comparten ninguno, los dos isómeros existen, pero se llaman Z y E. Y si hay dos o más carbonos quirales, contar cuatro grupos distintos ya no basta.',
      voz: 'Revisa los dos grupos de cada carbono antes de decidir.',
    },
    mundo: {
      hecho: 'Una grasa trans nació siendo un aceite cis',
      parrafos: [
        'Los aceites de cocina tienen cadenas largas de carbono con enlaces dobles, casi todos cis. El cis dobla la cadena, y las cadenas dobladas no se acomodan bien juntas: por eso el aceite es líquido.',
        'Para endurecer un aceite, la industria le agrega hidrógeno en presencia de un metal. Si la reacción queda a medias, parte de los dobles que sobran pasa a trans: la cadena queda más recta. Esas grasas trans aumentan el riesgo de enfermedades del corazón. La OMS pide que no pasen de 2\u00a0g por cada 100\u00a0g de grasa.',
      ],
      pregunta: {
        texto: 'Una cadena de aceite tiene un tramo …CH₂–CH=CH–CH₂… ¿Por qué ese tramo puede ser cis o trans?',
        opciones: [
          { id: 'c', texto: 'Porque cada carbono del doble lleva H y un trozo de cadena', correcta: true },
          { id: 'todo', texto: 'Porque todo enlace doble puede ser cis o trans', error: 'HC4', siFuera: 'No todos: si un carbono del doble llevara dos H, como en un extremo CH=CH₂, no habría dos formas. Aquí sí, porque los grupos son distintos.' },
          { id: 'larga', texto: 'Porque la cadena es muy larga', error: 'HC4', siFuera: 'El largo no decide: el but-2-eno, con cuatro carbonos, también tiene cis y trans. Lo que cuenta son los dos grupos de cada carbono del doble.' },
        ],
        porque: 'En los dos carbonos del doble los grupos son distintos, un H y un trozo de cadena. Los dos H pueden quedar del mismo lado o en lados opuestos.',
      },
      fuente: 'OMS (who.int/news-room/fact-sheets/detail/trans-fat) y OpenStax, Biology 2e (openstax.org/books/biology-2e/pages/3-3-lipids)',
    },
    resuelve: { generar: s => resolverDesde(TIPOS5, s, true) },
    ahoraTu: { voz: 'Revisa los grupos de cada carbono.', generar: s => desdeGenerador(TIPOS5, s, true) },
  };

  // ---------- Idea 6: adición, sustitución, eliminación y combustión ----------
  // Cambia: la reacción · Permanece: reactivos arriba, productos abajo, flecha entre ambos · Progresa: qué enlace se
  // abre, qué átomo se cambia, qué sale · Se reserva: la adición de agua, que la consume y no la suelta · Debe verse:
  // si los productos son una sola molécula o varias.
  // Ancho aproximado de un rótulo, en unidades de la figura (escala 36): para que «+» no pise a nadie.
  const medio = t => 0.12 * String(t).length + 0.2;
  function fila(partes, y, pref, extra) {
    // partes: estructuras y '+', en orden; cada estructura empieza donde terminó el rótulo anterior.
    const out = []; let x = 0, k = 0; const textos = [];
    for (const p of partes) {
      if (p === '+') { textos.push(Object.assign({ x: x + 0.4, y, t: '+', peso: 700 }, extra)); x += 0.8; continue; }
      const izq = Math.min(...p.n.map(a => a[2] - medio(a[1]))), der = Math.max(...p.n.map(a => a[2] + medio(a[1])));
      out.push(mover(p, x - izq, y, `${pref}${k++}`, extra)); x += der - izq;
    }
    return { partes: out, textos, ancho: x };
  }
  const M = {
    eteno: { n: [['a', 'CH₂', 0, 0], ['b', 'CH₂', 1.3, 0]], e: [['a', 'b', 2, 'h']] },
    etano: { n: [['a', 'CH₃', 0, 0], ['b', 'CH₃', 1.3, 0]], e: [['a', 'b']] },
    h2: { n: [['a', 'H', 0, 0], ['b', 'H', 0.8, 0]], e: [['a', 'b']] },
    agua: { n: [['a', 'H', 0, 0], ['o', 'O', 0.8, 0], ['b', 'H', 1.6, 0]], e: [['a', 'o'], ['o', 'b']] },
    etanol: { n: [['a', 'CH₃', 0, 0], ['b', 'CH₂', 1.3, 0], ['c', 'OH', 2.5, 0]], e: [['a', 'b'], ['b', 'c']] },
    metano: { n: [['a', 'CH₄', 0, 0]], e: [] },
    cl2: { n: [['a', 'Cl', 0, 0], ['b', 'Cl', 0.95, 0]], e: [['a', 'b']] },
    clorometano: { n: [['a', 'CH₃', 0, 0], ['b', 'Cl', 1.1, 0]], e: [['a', 'b']] },
    hcl: { n: [['a', 'H', 0, 0], ['b', 'Cl', 0.85, 0]], e: [['a', 'b']] },
    o2: { n: [['a', '2 O₂', 0, 0]], e: [] },
    co2: { n: [['a', 'CO₂', 0, 0]], e: [] },
    agua2: { n: [['a', '2 H₂O', 0, 0]], e: [] },
  };
  const REAC = {
    adicion: { r: [M.eteno, '+', M.h2], p: [M.etano], lee: 'Adición: el doble se abre y todo queda en una molécula.' },
    sustitucion: { r: [M.metano, '+', M.cl2], p: [M.clorometano, '+', M.hcl], lee: 'Sustitución: un H sale y un Cl toma su lugar.' },
    eliminacion: { r: [M.etanol], p: [M.eteno, '+', M.agua], lee: 'Eliminación: salen H y OH vecinos; se forma un doble.' },
    combustion: { r: [M.metano, '+', M.o2], p: [M.co2, '+', M.agua2], lee: 'Combustión: el carbono termina en CO₂ y el hidrógeno en agua.' },
  };
  function reaccion(k, conProductos = true, extra = {}) {
    const R = fila(REAC[k].r, 0, 'r', {}), P = fila(REAC[k].p, 2.4, 'p', conProductos ? {} : { desde: 99 });
    const desplaza = (fl, dx) => fl.partes.forEach(p => p.atomos.forEach(a => { a.x += dx; })) || fl.textos.forEach(t => { t.x += dx; });
    const W = Math.max(R.ancho, P.ancho);
    desplaza(R, (W - R.ancho) / 2); desplaza(P, (W - P.ancho) / 2);
    const fig = figura([...R.partes, ...P.partes], Object.assign({ escala: 36, alto: 190, flechas: [{ de: [W / 2, 0.55], a: [W / 2, 1.75] }], textos: [...R.textos, ...P.textos] }, extra));
    return fig;
  }
  // Animación: el conteo hace el inventario de la reacción, elemento por elemento (arriba contra abajo) y al final
  // cuenta moléculas. Los números salen de los rótulos que se dibujan (coeficiente y subíndices), no de una tabla.
  const atomosDe = t => {
    const m = /^(\d+)\s+(.*)$/.exec(t), k = m ? +m[1] : 1, out = {};
    for (const [, el, n] of (m ? m[2] : t).matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)) out[el] = (out[el] || 0) + k * (n ? DIG(n) : 1);
    return out;
  };
  const coef = t => { const m = /^(\d+)\s/.exec(t); return m ? +m[1] : 1; };
  const lado = partes => {
    const tot = {}, mol = []; let n = 0;
    partes.filter(x => x !== '+').forEach(est => {
      const c = {};
      for (const [, t] of est.n) for (const [el, k] of Object.entries(atomosDe(t))) c[el] = (c[el] || 0) + k;
      for (const [el, k] of Object.entries(c)) tot[el] = (tot[el] || 0) + k;
      mol.push(c); n += est.n.length === 1 ? coef(est.n[0][1]) : 1;
    });
    return { tot, mol, n };
  };
  function inventario(k) {
    const R = lado(REAC[k].r), P = lado(REAC[k].p), pasos = [];
    for (const el of ['C', 'H', 'O', 'Cl'].filter(x => R.tot[x] || P.tot[x])) {
      const marca = (L, pref) => L.mol.map((c, i) => (c[el] ? { atomos: REAC[k][pref === 'r' ? 'r' : 'p'].filter(x => x !== '+')[i].n.map(([id]) => `${pref}${i}${id}`), color: 'f' } : null)).filter(Boolean);
      pasos.push({ lee: `${el}: ${R.tot[el] || 0} arriba, ${P.tot[el] || 0} abajo`, resaltos: [...marca(R, 'r'), ...marca(P, 'p')] });
    }
    pasos.push({ lee: `Moléculas: ${R.n} arriba, ${P.n} abajo`, resaltos: [] });
    pasos.push({ fin: true, lee: REAC[k].lee, resaltos: [] });
    return pasos;
  }
  const reaccionViva = val => {
    const pasos = inventario(val.k), p = pasos[fase(val.r, pasos.length)];
    return { fig: reaccion(val.k, true, p.resaltos.length ? { resaltos: p.resaltos } : {}), p };
  };
  const EJEMPLOS_RE = [
    ej(1, 'Un átomo por otro', '¿Qué tipo de reacción es C₄H₁₀ + Cl₂ → C₄H₉Cl + HCl?', [D.tipos, D.tipos2], ['El butano pierde un H y en su lugar queda un Cl. El H sale unido al otro cloro, como HCl.'], 'Sustitución'),
    ej(1, 'Dos moléculas que se juntan', '¿Qué tipo de reacción es CH₂=CH–CH₂–CH₃ + H₂ → CH₃–CH₂–CH₂–CH₃?', [D.tipos, D.tipos2], ['El doble desaparece y los dos H quedan en la molécula. De dos moléculas sale una sola.'], 'Adición'),
    ej(1, 'Lo que sale de la hornilla', 'El gas natural es casi todo metano, CH₄. ¿Qué sustancias se forman cuando arde por completo?', [D.combu], ['El carbono del metano se une con oxígeno y forma CO₂. Sus hidrógenos también se unen con oxígeno y forman agua, que sale como vapor.'], 'CO₂ y H₂O'),
    ej(1, 'Aparece un doble', '¿Qué tipo de reacción es CH₃–CH₂–CH₂Cl + KOH → CH₃–CH=CH₂ + KCl + H₂O?', [D.tipos, D.tipos2], ['De dos carbonos vecinos salen un Cl y un H, y entre esos dos carbonos queda un enlace doble que antes no estaba.'], 'Eliminación'),
    ej(1, 'Abrir un triple', 'El but-2-ino tiene un enlace triple. ¿Cuántas moléculas de H₂ recibe para quedar con solo enlaces simples?', [D.dobleE, D.hid], ['El triple tiene dos enlaces π. Cada uno se abre con una molécula de H₂.'], '2 moléculas'),
    ej(2, 'Escribir el producto', 'El propeno, CH₂=CH–CH₃, reacciona con Cl₂ por adición. ¿Cuál es la fórmula semidesarrollada del producto?', [D.adicion], ['El doble está entre el primer y el segundo carbono: esos dos reciben los cloros.', ['El CH₃ no participa. Cada carbono del doble conserva sus H y gana un Cl.', 'CH₂=CH–CH₃ + Cl₂ → CH₂Cl–CHCl–CH₃']], 'CH₂Cl–CHCl–CH₃', DIB('CH₂=CH–CH₃')),
    ej(2, 'Balancear una combustión', 'El heptano, C₇H₁₆, arde por completo. ¿Cuántas moléculas de O₂ gasta cada molécula?', [D.combu, D.combO], ['Se forman 7 CO₂, por los 7 carbonos, y 8 H₂O, por los 16 hidrógenos.', ['Esos productos llevan 14 + 8 = 22 átomos de O, y cada O₂ trae dos.', 'C₇H₁₆ + 11 O₂ → 7 CO₂ + 8 H₂O']], '11 moléculas'),
    ej(2, 'Agregar HCl', 'El but-2-eno, CH₃–CH=CH–CH₃, reacciona con HCl por adición. ¿Cuál es la fórmula semidesarrollada del producto?', [D.adicion], ['El doble se abre. Uno de sus carbonos recibe el H y el otro, el Cl.', ['Como la molécula es igual por los dos lados, da lo mismo cuál reciba cada uno.', 'CH₃–CH=CH–CH₃ + HCl → CH₃–CH₂–CHCl–CH₃']], 'CH₃–CH₂–CHCl–CH₃'),
    ej(2, 'Cambiar un hidrógeno', 'El etano, C₂H₆, reacciona con Br₂ por sustitución de un solo H. ¿Qué dos productos se forman?', [D.tipos], ['Un Br ocupa el lugar de un H: el etano queda como C₂H₅Br.', ['El H que salió se une al otro Br.', 'C₂H₆ + Br₂ → C₂H₅Br + HBr']], 'C₂H₅Br y HBr'),
    ej(2, 'De gramos a moles de H₂', 'Se hidrogenan por completo 56 g de eteno, C₂H₄. ¿Cuántos moles de H₂ se gastan?', [D.masas, D.hid], [['La masa molar del eteno es 2 · 12 + 4 · 1 = 28 g/mol.', '56 / 28 = 2 mol'], 'El eteno tiene un enlace doble, con un solo π: cada mol recibe 1 mol de H₂.'], '2 mol de H₂'),
    ej3('El CO₂ de un balón', '¿Qué masa de CO₂ se forma al quemar por completo 44 g de propano, C₃H₈?', [D.combu, D.masasO], ['La masa molar del propano es 3 · 12 + 8 · 1 = 44 g/mol: hay 1 mol.', ['Cada mol da 3 mol de CO₂, de 44 g cada uno.', '3 · 44 = 132 g']], '132 g',
      [['44 g', 'forma un solo CO₂ por molécula'], ['72 g', 'da la masa de los 4 mol de agua'], ['160 g', 'da la masa de los 5 mol de O₂'], ['176 g', 'usa los 4 mol del agua como si fueran de CO₂']], 'C'),
    ej3('Reconstruir el reactivo', 'Un hidrocarburo de cadena abierta recibe 2 mol de H₂ por cada mol y se transforma en hexano, C₆H₁₄. ¿Cuál es su fórmula?', [D.hid], [['En la adición, los H que entran quedan en el producto. Al hexano le quito los 4 H que llegaron.', '14 − 2 · 2 = 10']], 'C₆H₁₀',
      [['C₆H₁₂', 'quita 2 H, uno por cada mol de H₂'], ['C₆H₁₄', 'da el producto'], ['C₆H₁₈', 'suma los 4 H en lugar de quitarlos'], ['C₆H₈', 'quita 6 H, como si hubieran entrado 3 mol']], 'A'),
    ej3('De los productos a la fórmula', 'Al quemar por completo 1 mol de un hidrocarburo se forman 4 mol de CO₂ y 5 mol de H₂O. ¿Cuál es su fórmula molecular?', [D.combu], [['Todo el C está en el CO₂: son 4. Todo el H está en el agua, con 2 H en cada molécula.', 'C: 4;  H: 5 · 2 = 10']], 'C₄H₁₀',
      [['C₄H₅', 'cuenta un solo H por cada agua'], ['C₅H₈', 'saca el C del agua y el H del CO₂'], ['C₈H₁₀', 'cuenta 2 C por cada CO₂'], ['C₄H₂₀', 'cuenta 4 H por cada agua']], 'E'),
    ej3('¿Cuál es el alqueno?', 'Dos frascos tienen hexano y hex-1-eno. Se agregan unas gotas de Br₂, que es rojizo, sin que les dé la luz. En un frasco el color desaparece enseguida. ¿Cuál es?', [D.adicion, 'La sustitución de un H por Br en un alcano necesita luz o calor'], ['El color se va porque el Br₂ se gasta. En la oscuridad solo puede gastarse por adición, y para eso hace falta un enlace doble. El hexano no tiene.'], 'El del hex-1-eno, porque el Br₂ se adiciona a su doble',
      [['El del hexano, porque tiene más H que cambiar', 'supone una sustitución, que sin luz no ocurre'], ['El del hexano, porque el Br₂ se le adiciona', 'olvida que el hexano no tiene ningún doble que abrir'], ['El del hex-1-eno, porque pierde H y gana Br', 'acierta el frasco, pero describe una sustitución'], ['Los dos a la vez, porque son hidrocarburos', 'cree que todos reaccionan igual']], 'B'),
    ej3('Una mezcla que arde', 'Se queman por completo 1 mol de metano, CH₄, y 1 mol de propano, C₃H₈. ¿Cuántos moles de O₂ se gastan en total?', [D.combu, D.combO], [['El metano forma CO₂ y 2 H₂O: 4 átomos de O, 2 mol de O₂. El propano forma 3 CO₂ y 4 H₂O: 10 átomos de O, 5 mol de O₂.', '2 + 5 = 7']], '7 mol',
      [['4 mol', 'cuenta solo el oxígeno del CO₂'], ['5 mol', 'cuenta solo el propano'], ['10 mol', 'usa un O₂ por cada molécula de producto'], ['14 mol', 'cuenta átomos de O y no moléculas de O₂']], 'D'),
  ];
  const TIPOS6 = MP.TIPOS_POR_IDEA['reacciones-organicas'];
  const reacciones = {
    id: 'reacciones-organicas',
    titulo: 'Qué enlace cambia en la reacción',
    pregunta: '¿Qué le pasa a un hidrocarburo cuando reacciona?',
    temas: ['Tipos de reacciones orgánicas'],
    pieza: 'quim-molecula',
    aprendizaje: 'El tipo de reacción se reconoce por los enlaces que cambian: un doble que se abre, un átomo por otro, un doble nuevo o combustión.',
    actividad: 'Contar los átomos antes y después en cuatro reacciones.',
    // Lee: contexto y nombres de las reacciones. No dice qué sale en cada una (la predicción es la adición de agua).
    lee: {
      tarjetas: [
        { titulo: 'Reacciones de todos los días', texto: 'Cuando prendes la cocina, el gas arde con el oxígeno del aire. En una fábrica, millones de moléculas de eteno se unen entre sí y forman el plástico de las bolsas. En los dos casos hay hidrocarburos que reaccionan.' },
        { titulo: 'Cuatro nombres', texto: 'Las reacciones de los hidrocarburos y de sus derivados se agrupan por lo que les pasa a sus enlaces: adición, sustitución, eliminación y combustión. En el juego hay un ejemplo de cada una.' },
        { titulo: 'Un derivado', texto: 'Si un hidrógeno de un hidrocarburo se cambia por otro átomo o grupo, se obtiene un derivado. El etanol, el alcohol de las bebidas, es un etano con un grupo OH en lugar de un H.',
          ecuacion: ['CH₃–CH₃  ·  CH₃–CH₂–OH'] },
        { titulo: 'Qué mirar al jugar', texto: 'Arriba van los reactivos y abajo, los productos. La marca violeta compara los dos lados, elemento por elemento. Mira qué enlace cambia y si abajo queda una sola molécula o varias.' },
      ],
    },
    ejemplos: EJEMPLOS_RE,
    juega: {
      consigna: 'Arriba, los reactivos; abajo, los productos. La marca violeta cuenta los átomos de cada lado. Cambia de reacción: ¿qué enlace cambia y qué sale?',
      mision: { texto: 'Encuentra la reacción en que aparece un enlace doble nuevo.', logrado: v => v.k === 'eliminacion', bien: 'Es la eliminación: el etanol pierde una molécula de agua y queda un doble.', pista: 'Compara arriba y abajo: arriba no debe haber ningún doble.' },
      voz: 'Haz la cuenta: ¿los productos son una molécula o varias?',
      leyenda: [{ s: { v: 'c-h', t: '=' }, t: 'enlace doble' }, { s: { v: 'c-f', t: 'marca' }, t: 'los átomos que se están contando' }],
      controles: [{ id: 'k', etiqueta: 'Reacción', opciones: [{ valor: 'adicion', texto: 'Adición' }, { valor: 'sustitucion', texto: 'Sustitución' }, { valor: 'eliminacion', texto: 'Eliminación' }, { valor: 'combustion', texto: 'Combustión' }] }, conteo(5)],
      dibujo: val => reaccionViva(val).fig,
      lectura: val => [reaccionViva(val).p.lee],
      minimo: 3,
      // Sin arrastre: las cuatro opciones son reacciones distintas, con otros reactivos; no hay una variable continua
      // ni un átomo que, al moverlo, lleve de una a otra.
    },
    predice: {
      pregunta: 'El eteno reacciona con agua (CH₂=CH₂ + H₂O) y se forma etanol. ¿Sale alguna molécula pequeña en esta unión?',
      datos: ['Eteno: C₂H₄. Agua: H₂O', 'Etanol: CH₃–CH₂–OH, C₂H₆O'],
      voz: 'Cuenta los átomos antes de responder.',
      opciones: [
        { id: 'c', texto: 'No: el agua entra entera y no sale nada', correcta: true },
        { id: 'agua', texto: 'Sí: sale agua, como en toda unión', error: 'QM-AGUA', siFuera: 'Hay uniones que sueltan agua, pero no todas. Cuenta: el etanol tiene los 6 H y el O que sumaban el eteno y el agua, así que no sobró nada para soltar.' },
        { id: 'h2', texto: 'Sí: sale H₂ del doble enlace', error: 'QM-ADICION', siFuera: 'El eteno tiene 4 H y el agua, 2. En el etanol están los 6: no faltó ningún hidrógeno que haya podido irse como H₂.' },
      ],
      dibujo: (() => { const R = fila([M.eteno, '+', M.agua], 0, 'r', {}); return figura(R.partes, { escala: 36, alto: 190, textos: R.textos, flechas: [{ de: [R.ancho / 2, 0.55], a: [R.ancho / 2, 1.85] }] }); })(),
      revelar: (() => {
        const R = fila([M.eteno, '+', M.agua], 0, 'r', {}), P = fila([{ n: [['a', 'CH₃', 0, 0], ['b', 'CH₂', 1.3, 0], ['c', 'OH', 2.5, 0]], e: [['a', 'b'], ['b', 'c']] }], 2.4, 'p', {});
        P.partes.forEach(p => p.atomos.forEach(a => { a.x += (R.ancho - P.ancho) / 2; }));
        return figura([...R.partes, ...P.partes], { escala: 36, alto: 190, textos: [...R.textos, { x: R.ancho / 2, y: 3.2, t: 'C₂H₆O: nada sobra', color: 'o' }], flechas: [{ de: [R.ancho / 2, 0.55], a: [R.ancho / 2, 1.85] }] });
      })(),
      coincide: 'Coincide: es una adición; todos los átomos quedan en el etanol.',
      noCoincide: 'Cuenta los átomos: C₂H₄ + H₂O → C₂H₆O. No sobra ninguno.',
    },
    mira: {
      haz: ['Acerca el hidrógeno', 'Rompe el π', 'Cuenta los átomos', 'Haz el camino contrario', 'Quémalo todo'],
      datos: (() => {
        const f1 = reaccion('adicion');
        const d = f1.datos;
        d.atomos.forEach(a => { a.desde = a.id.startsWith('p') ? 3 : a.id.startsWith('r1') ? 2 : 1; });
        d.enlaces.forEach(e => { e.desde = e.a.startsWith('p') ? 3 : e.a.startsWith('r1') ? 2 : 1; });
        d.textos.forEach(t => { t.desde = 2; });
        d.flechas.forEach(fl => { fl.desde = 3; });
        d.textos.push({ x: 1.6, y: 3.2, t: 'C₂H₄ + H₂ → C₂H₆', color: 'o', desde: 4 });
        return d;
      })(),
      voz: 'Sigamos el enlace doble paso a paso.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Entre los carbonos del eteno hay un σ y un π. El π es más débil: es el que se rompe cuando el eteno reacciona.', ecuacion: ['CH₂=CH₂'] },
        { estado: { corte: 2 }, texto: 'Llega una molécula de H₂. Hace falta un metal, como el níquel, que acelera la reacción.', ecuacion: ['CH₂=CH₂ + H₂'] },
        { estado: { corte: 3 }, texto: 'Al romperse el π, cada carbono queda con un lugar libre, y ahí se une un H. El enlace σ sigue en su sitio: los carbonos no se separan.', ecuacion: ['CH₂=CH₂ + H₂ → CH₃–CH₃'] },
        { estado: { corte: 4 }, texto: 'Todos los átomos que entraron están en una sola molécula. Esa es la marca de la adición, sea de H₂, de Br₂, de HCl o de agua.', ecuacion: ['C₂H₄ + H₂ → C₂H₆'] },
        { estado: { corte: 4 }, texto: 'La eliminación es el camino contrario: salen átomos de dos carbonos vecinos y aparece un doble. En la sustitución los dobles no cambian: un átomo ocupa el lugar de otro.' },
        { estado: { corte: 4 }, texto: 'La combustión se balancea en orden: primero el C, luego el H y al final el O. Cada C da un CO₂ y cada dos H, un H₂O.', ecuacion: ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O'] },
      ],
    },
    regla: {
      texto: 'Adición: un doble o un triple se abre y todo queda en una molécula. Eliminación: salen átomos de carbonos vecinos y aparece un doble. Sustitución: un átomo ocupa el lugar de otro. Combustión completa: todo el carbono pasa a CO₂ y todo el hidrógeno, a agua.',
      ecuacion: [{ llave: ['CH₂=CH₂'], nota: 'doble enlace', color: 'c-h' }, ' + H₂ → ', { llave: ['CH₃–CH₃'], nota: 'una molécula' }],
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q25): la combustión puede ser incompleta.
      condicion: 'se dan las condiciones que cada reacción pide: calor, luz o una sustancia que la acelere. La combustión solo es completa si sobra oxígeno; si falta, se forman también monóxido de carbono, CO, y hollín.',
      voz: 'Mira qué entra, qué sale y qué enlace cambia.',
    },
    mundo: {
      hecho: 'Si falta aire, el gas de la cocina forma CO',
      parrafos: [
        'Con suficiente aire, el gas de la cocina arde y da dióxido de carbono y agua. Si el lugar está cerrado o el quemador está sucio, el oxígeno no alcanza para todo el carbono, y una parte sale como monóxido de carbono, CO.',
        'El CO es peligroso porque no se ve ni se huele, y en la sangre ocupa el lugar del oxígeno. Por eso las cocinas, las termas y las estufas de gas necesitan ventilación y mantenimiento.',
      ],
      pregunta: {
        texto: '¿Por qué cuando falta oxígeno se forma CO y no CO₂?',
        opciones: [
          { id: 'c', texto: 'Porque cada CO gasta la mitad de oxígeno que un CO₂', correcta: true },
          { id: 'menosC', texto: 'Porque el gas trae menos carbono cuando falta aire', error: 'QM-COMB-CARBONO', siFuera: 'El gas es el mismo, con los mismos carbonos. Lo que escasea es el oxígeno que llega del aire.' },
          { id: 'sinO', texto: 'Porque el CO se forma sin oxígeno', error: 'QM-COMB-SINO', siFuera: 'El CO también lleva un átomo de oxígeno, y ese oxígeno viene del aire. Sin nada de oxígeno, el gas no arde.' },
        ],
        porque: 'Un CO lleva un átomo de oxígeno y un CO₂ lleva dos. Con poco oxígeno no alcanza para que todos los carbonos tomen dos.',
      },
      fuente: 'EPA (EE. UU.), monóxido de carbono: epa.gov/indoor-air-quality-iaq/carbon-monoxides-impact-indoor-air-quality',
    },
    resuelve: { generar: s => resolverDesde(TIPOS6, s) },
    ahoraTu: { voz: 'Compara reactivos y productos.', generar: s => desdeGenerador(TIPOS6, s) },
  };


  // ---------- Laboratorio ----------
  // Mesa 1: una cadena de 1 a 8 carbonos que se alarga arrastrando su extremo, con simple, doble o triple en el
  // primer enlace, abierta o cerrada en anillo. Los H de cada carbono los calcula el código (4 menos sus enlaces)
  // y también los casos raros: sin enlace C–C no hay doble; un anillo pide 3 carbonos; un triple en anillo, 8.
  const GRUPO = h => (h ? `CH${h > 1 ? sb(h) : ''}` : 'C');
  const NOM_E = { 1: 'simples', 2: 'un doble', 3: 'un triple' };
  const FAM = { abierta: { 1: 'alcano', 2: 'alqueno', 3: 'alquino' }, anillo: { 1: 'cicloalcano', 2: 'cicloalqueno', 3: 'cicloalquino' } };
  function cadenaLab(val) {
    const n = val.n, o = +val.e, quiereAnillo = val.forma === 'anillo';
    const anillo = quiereAnillo && n >= 3, noCabe = anillo && o === 3 && n < 8, orden = n === 1 || noCabe ? 1 : o;
    const enl = [];
    for (let i = 0; i + 1 < n; i++) enl.push([i, i + 1, i === 0 ? orden : 1]);
    if (anillo) enl.push([n - 1, 0, 1]);
    const usa = Array(n).fill(0);
    enl.forEach(([a, b, k]) => { usa[a] += k; usa[b] += k; });
    const h = usa.map(u => 4 - u), H = h.reduce((a, b) => a + b, 0);
    let pos;
    if (anillo) {
      const R = 1.25 / (2 * Math.sin(Math.PI / n)), g0 = -90 + (n % 2 ? 0 : 180 / n);
      pos = h.map((_, i) => ang(g0 + 360 * i / n, R));
    } else {
      pos = h.map((_, i) => [i * 1.15, i % 2 ? 0.6 : 0]);
      if (orden === 3 && n >= 3) pos[0] = [2 * pos[1][0] - pos[2][0], 2 * pos[1][1] - pos[2][1]];   // el triple va en línea: 180°
    }
    const est = { n: h.map((hh, i) => [`k${i}`, n === 1 ? 'CH₄' : GRUPO(hh), pos[i][0], pos[i][1]]), e: enl.map(([a, b, k]) => [`k${a}`, `k${b}`, k, k > 1 ? 'h' : null]) };
    const aviso = n === 1 && o > 1 ? `sin enlace C–C no hay ${o === 2 ? 'doble' : 'triple'}`
      : quiereAnillo && n < 3 ? 'un anillo pide 3 carbonos'
      : noCabe ? 'el triple pide 180°: no cabe' : '';
    const ymax = Math.max(...pos.map(q => q[1]));
    const xs = pos.map(q => q[0]), xm = (Math.min(...xs) + Math.max(...xs)) / 2;
    const dib = figura([mover(est, 0, 0, '')], { escala: 34, alto: 230, textos: aviso ? [{ x: xm, y: ymax + 1.1, t: aviso, color: 'h' }] : [] });
    return { dib, n, H, orden, anillo, aviso, fam: FAM[anillo ? 'anillo' : 'abierta'][orden] };
  }
  const lecturaCadena = val => {
    const c = cadenaLab(val), o = +val.e;
    if (c.n === 1 && o > 1) return [nC, ` = 1 · ${NOM_E[o]} → sin enlace C–C: CH₄, metano`];
    if (val.forma === 'anillo' && c.n < 3) return [nC, ` = ${c.n} · anillo → pide 3 carbonos; queda ${formula(c.n, c.H)}`];
    if (c.anillo && o === 3 && c.n < 8) return [nC, ` = ${c.n} · un triple · anillo → no cabe: pide 180°`];
    return [nC, ` = ${c.n} · ${c.n === 1 ? 'sin enlace C–C' : NOM_E[c.orden]} · ${c.anillo ? 'anillo' : 'abierta'} → ${formula(c.n, c.H)}, ${c.n === 1 ? 'metano' : c.fam}`];
  };
  const extremoLab = val => enFigura(cadenaLab(val).dib, `k${val.n - 1}`);
  // Mesa 2: dos estructuras lado a lado. La fórmula se cuenta de los grupos y la relación la decide el código
  // comparando uniones (todas las formas de emparejar átomos de A con los de B), no la forma del dibujo.
  const LADO = ['butano', 'butano-doblado', 'isobutano', 'pentano', 'pentano-doblado', 'metilbutano', 'metilbutano-espejo', 'dimetilpropano'];
  const NOM_LADO = { butano: 'Butano', 'butano-doblado': 'Butano doblado', isobutano: 'Metilpropano', pentano: 'Pentano', 'pentano-doblado': 'Pentano doblado', metilbutano: '2-metilbutano', 'metilbutano-espejo': '2-metilbutano volteado', dimetilpropano: '2,2-dimetilpropano' };
  const cuenta = est => est.n.reduce((acc, [, t]) => { const m = /^C(H([₀-₉]*))?$/.exec(t); acc.c += 1; acc.h += m && m[1] ? (m[2] ? DIG(m[2]) : 1) : 0; return acc; }, { c: 0, h: 0 });
  function permutaciones(k) {
    if (k <= 1) return [[0]];
    const out = [];
    for (const p of permutaciones(k - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), k - 1, ...p.slice(i)]);
    return out;
  }
  function mismasUniones(A, B) {
    if (A.n.length !== B.n.length || A.e.length !== B.e.length) return false;
    const ia = A.n.map(x => x[0]), ib = B.n.map(x => x[0]);
    const ea = new Set(A.e.map(([a, b]) => [ia.indexOf(a), ia.indexOf(b)].sort().join()));
    return permutaciones(A.n.length).some(p => A.n.every((x, i) => x[1] === B.n[p[i]][1])
      && B.e.every(([a, b]) => { const x = p.indexOf(ib.indexOf(a)), y = p.indexOf(ib.indexOf(b)); return ea.has([x, y].sort().join()); }));
  }
  function relacion(a, b) {
    const ca = cuenta(EST[a]), cb = cuenta(EST[b]);
    const rel = ca.c !== cb.c || ca.h !== cb.h ? 'otro compuesto' : mismasUniones(EST[a], EST[b]) ? 'la misma molécula' : 'isómeros';
    return { fa: formula(ca.c, ca.h), fb: formula(cb.c, cb.h), rel };
  }

  // Mesa 3D «El enlace que gira»: la molécula de la pieza quim-molecula-3d sale entera del motor (conformacion).
  const NOMBRE_CONF = { etano: 'Etano', butano: 'Butano', 'cis-but-2-eno': 'cis-but-2-eno', 'trans-but-2-eno': 'trans-but-2-eno' };
  const MIRAR = [{ giro: 20, inclinacion: 18 }, { giro: -84, inclinacion: 6 }];   // de costado · a lo largo del enlace C–C
  const conf3d = v => {
    const c = MH.conformacion(v.mol, v.phi);
    return { datos: { atomos: c.atomos, enlaces: c.enlaces, pares: [], total: null, vista: MIRAR[v.mir] }, estado: { dipolos: false, pares: false } };
  };
  const phiV = { v: 'c-d', t: 'φ' };
  // Mesa 3D «El espejo que no encaja»: la molécula y su copia en el espejo, del motor (espejo); escala 0,6 para que
  // quepan las dos lado a lado.
  const espejo3d = v => {
    const e = MH.espejo(v.mol, v.g);
    return { datos: { atomos: e.atomos, enlaces: e.enlaces, pares: [], total: null, vista: { giro: 0, inclinacion: 15 }, escala: 0.6, simbolos: true }, estado: { dipolos: false, pares: false } };
  };

  // Mesa 3D «Modelos sobre la mesada» (Mesa 7, 22 dic 2026; docs/3d.md): cinco parejas de modelos de bolas y varillas.
  // Todo sale de nucleo/hidrocarburos3d.js: la figura (pieza quim-hidrocarburos-3d), la lectura y los retos usan el mismo
  // número. El giro avanza solo; la lámina de vidrio deja ver qué átomos están en un mismo plano.
  const CASOS_3D = [{ valor: 'simple', texto: 'Simple y doble' }, { valor: 'lados', texto: 'Cis y trans' }, { valor: 'cadena', texto: 'Zigzag y ramas' },
    { valor: 'recto', texto: 'Doble y triple' }, { valor: 'anillos', texto: 'Dos anillos' }];
  const m3 = v => H3.escena(v);
  const pm = x => ({ v: 'c-f', t: `${f(x, 0)} pm` }), gr = x => ({ v: 'c-d', t: `${f(x, 0)}°` });
  const mesaModelos = {
    id: 'modelos-sobre-la-mesada', titulo: 'Modelos sobre la mesada', pieza: 'quim-hidrocarburos-3d',
    consigna: 'Elige una pareja de modelos y míralos girar. En el etano gira solo una mitad. Pon la lámina de vidrio: ¿cuál modelo cabe entero?',
    controles: [
      { id: 'caso', etiqueta: 'Modelos', opciones: CASOS_3D, inicio: 'simple' },
      { id: 'giro', etiqueta: 'Giro', color: 'c-d', min: 0, max: 360, paso: 15, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 24, modo: 'repite' } },
      { id: 'lamina', etiqueta: 'Lámina plana', opciones: [{ valor: 'no', texto: 'Quitar' }, { valor: 'si', texto: 'Poner' }], inicio: 'no' },
    ],
    dibujo: v => ({ datos: m3(v).datos, estado: {} }),
    lectura: v => {
      const e = m3(v), [a, b] = e.moleculas;
      if (e.lamina) return [`Átomos en la lámina: ${a.nombre.toLowerCase()}, ${a.enPlano} de ${a.total}; ${b.nombre.toLowerCase()}, ${b.enPlano} de ${b.total}`];
      if (e.caso === 'simple') return ['Etano a ', gr(e.giro), `: ${a.forma}. El doble del eteno no gira`];
      if (e.caso === 'lados') return ['Entre los CH₃: cis, ', pm(a.distancia), '; trans, ', pm(b.distancia)];
      if (e.caso === 'cadena') return [`Los dos son ${a.formula}: hierven a ${f(a.teb, 1)} °C y ${f(b.teb, 1)} °C`];
      if (e.caso === 'recto') return ['Ángulo H–C–C: eteno, ', gr(a.angulo), '; etino, ', gr(b.angulo)];
      return ['Desnivel entre carbonos: benceno, ', pm(a.desnivel), '; ciclohexano, ', pm(b.desnivel)];
    },
    // Retos comprobados con el mismo motor que arma los modelos (docs/teoria.md §4d).
    invitaciones: [
      { texto: 'Pon la lámina donde los dos modelos quepan enteros en ella.',
        logrado: v => { const e = m3(v); return e.lamina && e.moleculas.every(m => m.plano); },
        bien: 'El eteno y el etino son planos: todos sus átomos caen en la lámina.',
        pista: 'Busca una pareja en la que ningún carbono tenga cuatro enlaces simples.' },
      { texto: 'Encuentra el anillo que no tiene ni un átomo en la lámina.',
        logrado: v => { const e = m3(v); return e.lamina && e.moleculas.some(m => m.enPlano === 0); },
        bien: 'El ciclohexano se dobla en silla para conservar ángulos de 109,5°. El benceno es plano.',
        pista: 'Elige «Dos anillos», pon la lámina y míralos de costado.' },
      { texto: 'Detén el etano con los H de arriba justo entre los de abajo.',
        logrado: v => { const e = m3(v); return e.caso === 'simple' && e.moleculas[0].forma === 'alternada'; },
        // 22 dic 2026 (regla 3): el `bien` ya no dice que girar un enlace simple no crea otra molécula; eso pregunta
        // ahora la Predice de la idea 5.
        bien: 'Quedó alternado. Con 60° más, los H de arriba tapan a los de abajo.',
        pista: 'Pausa el giro y llévalo a 60°, 180° o 300°.' },
      { texto: 'Guarda dos parejas distintas en las que ambos modelos tengan la misma fórmula.',
        logrado: (v, guardados) => new Set(guardados.filter(g => m3(g).mismaFormula).map(g => g.caso)).size >= 2,
        bien: 'Son isómeros. En la cadena cambian las uniones; en cis y trans, solo el lado.',
        pista: 'Toca cada modelo para ver su fórmula y compara las dos.' },
      { texto: 'Guarda «Simple y doble» con dos giros distintos y compara el eteno.',
        logrado: (v, guardados) => new Set(guardados.filter(g => g.caso === 'simple').map(g => g.giro % 360)).size >= 2,
        bien: 'El eteno quedó igual: para girar su doble enlace habría que romper una parte.',
        pista: 'Guarda un caso, cambia el giro y guarda otro.' },
    ],
  };

  // ---------- Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso ----------
  // «hibridación», «enlace sigma» y «enlace pi» ya tienen su definición en unidades anteriores.
  const GLOSARIO = [
    { termino: 'hidrocarburo', formas: ['hidrocarburo', 'hidrocarburos'], simple: 'Una sustancia hecha solo de carbono e hidrógeno.', def: 'Compuesto formado solo por átomos de carbono e hidrógeno.', ejemplos: ['El metano, CH₄, casi todo el gas natural.', 'El propano, C₃H₈, del balón de cocina.', 'El octano, C₈H₁₈, uno de los de la gasolina.'], ver: ['alcano'] },
    { termino: 'alcano', formas: ['alcano', 'alcanos'], simple: 'Un hidrocarburo de cadena abierta con solo enlaces simples.', def: 'Hidrocarburo de cadena abierta con solo enlaces simples entre carbonos. Fórmula general: CₙH₂ₙ₊₂.', ejemplos: ['Metano, CH₄.', 'Butano, C₄H₁₀.', '2-metilpropano: ramificado, y también alcano.'], ver: ['alqueno', 'cicloalcano'] },
    { termino: 'alqueno', formas: ['alqueno', 'alquenos'], simple: 'Un hidrocarburo con un enlace doble entre dos carbonos.', def: 'Hidrocarburo de cadena abierta con un enlace doble entre carbonos. Si tiene uno solo: CₙH₂ₙ.', ejemplos: ['Eteno, C₂H₄.', 'Propeno, C₃H₆.', 'But-2-eno, CH₃–CH=CH–CH₃.'], ver: ['alcano', 'alquino'] },
    { termino: 'alquino', formas: ['alquino', 'alquinos'], def: 'Hidrocarburo de cadena abierta con un enlace triple entre carbonos. Si tiene uno solo: CₙH₂ₙ₋₂.', ejemplos: ['Etino o acetileno, C₂H₂: el gas de los sopletes.', 'Propino, C₃H₄.', 'But-1-ino, CH≡C–CH₂–CH₃.'], ver: ['alqueno'] },
    { termino: 'cadena ramificada', formas: ['cadena ramificada', 'cadenas ramificadas', 'ramificada', 'ramificadas'], simple: 'Una fila de carbonos de la que cuelgan otros carbonos.', def: 'Cadena en la que algún carbono está unido a otros tres o cuatro carbonos.', ejemplos: ['CH₃–CH(CH₃)–CH₃, el metilpropano.', 'CH₃–C(CH₃)₂–CH₃, con dos ramas en un carbono.', 'El isooctano de la gasolina, con tres ramas.'], ver: ['cadena principal'] },
    { termino: 'cicloalcano', formas: ['cicloalcano', 'cicloalcanos'], simple: 'Un hidrocarburo en anillo, con solo enlaces simples.', def: 'Hidrocarburo de enlaces simples con sus carbonos cerrados en anillo. Con un solo anillo: CₙH₂ₙ.', ejemplos: ['Ciclopropano, C₃H₆.', 'Ciclobutano, C₄H₈.', 'Ciclohexano, C₆H₁₂: la misma fórmula que un hexeno.'], ver: ['alcano', 'isómero'] },
    { termino: 'aromático', formas: ['aromático', 'aromáticos', 'aromática', 'aromáticas'], simple: 'Que tiene un anillo como el del benceno.', def: 'Compuesto con un anillo como el del benceno: plano y con electrones π repartidos por toda la vuelta.', ejemplos: ['Tolueno, C₆H₅–CH₃.', 'Naftaleno, C₁₀H₈, el de las bolitas contra la polilla.', 'Estireno, con el que se hace el tecnopor.'], ver: ['benceno'] },
    { termino: 'benceno', simbolo: 'C₆H₆', formas: ['benceno'], simple: 'Un anillo de seis carbonos con sus enlaces dobles repartidos.', def: 'Hidrocarburo en anillo plano de seis carbonos, con 6 electrones π repartidos por igual entre todos.', ejemplos: ['Se dibuja con tres dobles alternados.', 'Si cambia un H por otro grupo, se escribe C₆H₅–.', 'Está en el petróleo y es tóxico.'], ver: ['aromático'] },
    { termino: 'cadena principal', formas: ['cadena principal', 'cadenas principales'], simple: 'La fila de carbonos que da la base del nombre.', def: 'Fila de carbonos que da la base del nombre: la más larga o la que contiene el doble o triple.', ejemplos: ['2-metilbutano: la de cuatro carbonos.', '2,2-dimetilpropano: la de tres.', 'But-2-eno: la de cuatro, con el doble.'], ver: ['cadena ramificada'] },
    { termino: 'isómero', formas: ['isómero', 'isómeros', 'isomería'], simple: 'Dos sustancias con los mismos átomos, unidos o colocados de otra manera.', def: 'Compuesto con la misma fórmula molecular que otro, pero con sus átomos unidos o ubicados de otra forma.', ejemplos: ['Butano y metilpropano: C₄H₁₀.', 'Propeno y ciclopropano: C₃H₆.', 'cis-but-2-eno y trans-but-2-eno: C₄H₈.'], ver: ['cis', 'isómero óptico'] },
    { termino: 'cis', formas: ['cis'], simple: 'Con los dos grupos iguales del mismo lado del enlace doble.', def: 'Isómero que tiene dos grupos iguales del mismo lado del enlace doble.', ejemplos: ['cis-but-2-eno: sus dos CH₃ van del mismo lado.', 'cis-1,2-dicloroeteno: los dos Cl, del mismo lado.', 'Los dobles de casi todos los aceites vegetales.'], ver: ['trans'] },
    { termino: 'trans', formas: ['trans'], simple: 'Con los dos grupos iguales en lados opuestos del enlace doble.', def: 'Isómero que tiene dos grupos iguales en lados opuestos del enlace doble.', ejemplos: ['trans-but-2-eno: sus dos CH₃ van en lados opuestos.', 'trans-1,2-dicloroeteno.', 'Las grasas trans de algunas margarinas antiguas.'], ver: ['cis'] },
    { termino: 'quiral', formas: ['quiral', 'quirales'], simple: 'Que no encaja con su imagen en el espejo, como una mano.', def: 'Que no encaja con su imagen en un espejo. En un carbono: que está unido a cuatro grupos distintos.', ejemplos: ['El CHFClBr.', 'El segundo carbono del butan-2-ol.', 'También tu mano: la izquierda no calza en un guante derecho.'], ver: ['isómero óptico'] },
    { termino: 'isómero óptico', formas: ['isómeros ópticos', 'isómero óptico'], def: 'Cada una de dos moléculas que son imagen en el espejo una de la otra y no se pueden superponer.', ejemplos: ['Los dos butan-2-oles.', 'Los dos ácidos lácticos.', 'Los dos CHFClBr.'], ver: ['isómero', 'quiral'] },
    { termino: 'adición', formas: ['adición', 'adiciones'], simple: 'Un enlace doble se abre y todo queda en una molécula.', def: 'Reacción en que se abre un enlace doble o triple y se unen átomos nuevos a esos carbonos.', ejemplos: ['C₂H₄ + H₂ → C₂H₆.', 'C₂H₄ + Br₂ → C₂H₄Br₂.', 'C₂H₂ + 2 H₂ → C₂H₆.'], ver: ['sustitución', 'eliminación'] },
    { termino: 'sustitución', formas: ['sustitución', 'sustituciones'], simple: 'Un átomo sale y otro ocupa su lugar.', def: 'Reacción en que un átomo de la molécula sale y otro ocupa su lugar.', ejemplos: ['CH₄ + Cl₂ → CH₃Cl + HCl.', 'C₂H₆ + Br₂ → C₂H₅Br + HBr.', 'C₆H₆ + Br₂ → C₆H₅Br + HBr.'], ver: ['adición'] },
    { termino: 'eliminación', formas: ['eliminación', 'eliminaciones'], simple: 'Salen átomos de dos carbonos vecinos y queda un doble.', def: 'Reacción en que salen átomos o grupos de dos carbonos vecinos y entre ellos queda un enlace doble.', ejemplos: ['CH₃–CH₂–OH → CH₂=CH₂ + H₂O.', 'CH₃–CH₂Br + KOH → CH₂=CH₂ + KBr + H₂O.', 'Es el camino contrario de la adición.'], ver: ['adición'] },
    // Palabras del laboratorio.
    { termino: 'conformación', formas: ['conformación', 'conformaciones'], def: 'Cada forma que toma una molécula al girar sus enlaces simples, sin romper ninguno.', ejemplos: ['El butano anti y el gauche son la misma molécula.', 'El ciclohexano en silla.', 'El etano alternado y el eclipsado.'], ver: ['isómero'] },
    { termino: 'eclipsada', formas: ['eclipsada', 'eclipsadas', 'eclipsado'], def: 'Conformación en la que, mirando a lo largo del enlace C–C, los átomos de adelante tapan a los de atrás.', ejemplos: ['El etano con φ = 0°.', 'El etano con φ = 120°.', 'El butano con sus dos CH₃ encimados, φ = 0°.'], ver: ['alternada'] },
    { termino: 'alternada', formas: ['alternada', 'alternadas'], def: 'Conformación en la que los átomos de adelante caen entre los de atrás, a 60°: la más estable.', ejemplos: ['El etano con φ = 60°.', 'El etano con φ = 180°.', 'El butano anti, con φ = 180°.'], ver: ['eclipsada'] },
    { termino: 'silla', formas: ['silla', 'en silla'], def: 'Forma más estable del ciclohexano: sus carbonos suben y bajan por turnos, y el anillo no es plano.', ejemplos: ['Cada carbono conserva ángulos cercanos a 109,5°.', 'De costado parece una silla de playa.', 'El benceno no la tiene: su anillo es plano.'], ver: ['cicloalcano', 'conformación'] },
    { termino: 'anti', formas: ['anti'], def: 'Conformación alternada del butano con sus dos CH₃ opuestos, a 180°: la más estable.', ejemplos: ['El butano con φ = 180°.', 'Los dos CH₃ quedan lo más lejos posible.', 'Es la forma del dibujo en zigzag.'], ver: ['gauche'] },
    { termino: 'gauche', formas: ['gauche'], def: 'Conformación alternada del butano con sus dos CH₃ a 60°, vecinos.', ejemplos: ['El butano con φ = 60°.', 'El butano con φ = 300°.', 'Los CH₃ quedan más cerca que en la forma anti.'], ver: ['anti'] },
  ];

  return {
    unidad: 'quimica.hidrocarburos',
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/quim-molecula.js', '/plantillas/hidrocarburos/motor.js', '/plantillas/hidrocarburos-practica/motor.js', '/nucleo/elementos.js', '/nucleo/kit/piezas/quim-molecula-3d.js',
      '/nucleo/hidrocarburos3d.js', '/nucleo/kit/piezas/quim-hidrocarburos-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/hidrocarburos.js'],
    letras: { n: 'número de carbonos de la molécula', C: 'átomo de carbono', H: 'átomo de hidrógeno', Cₙ: 'los n carbonos de una fórmula general', σ: 'enlace sigma', π: 'enlace pi', φ: 'ángulo de giro alrededor de un enlace simple, en grados' },
    historia: {
      texto: 'Conocer la composición de una sustancia orgánica no bastaba para explicar sus propiedades: dos sustancias podían tener la misma fórmula y comportarse distinto. En 1874, van ’t Hoff propuso que los cuatro enlaces del carbono apuntan a los vértices de un tetraedro. Esa idea espacial ayudó a explicar los isómeros. Las fórmulas de cadenas que usamos hoy recogen esa historia.',
      pregunta: '¿Cómo pueden dos sustancias tener la misma fórmula y ser distintas?',
      fuente: { titulo: 'OpenStax, Organic Chemistry, §3.4 y §5.2', url: 'https://openstax.org/books/organic-chemistry/pages/3-4-naming-alkanes' },
    },
    // Laboratorio (docs/teoria.md §4b): sin preguntas. Las tres 3D (los modelos sobre la mesada, el enlace que gira y el espejo que no encaja) van primero. La de la cadena es más rica que los juegos: junta fórmula
    // general, familias y anillos, con n de 1 a 8 y los casos que la idea no deja probar. La cuarta compara dos
    // estructuras cualesquiera. La lectura dice entradas y resultado, para que un caso guardado se lea solo.
    glosario: GLOSARIO,
    laboratorio: [
      mesaModelos,
      {
        // Exploración libre en 3D (decisión de Gerson, 15 nov: sin predicciones; los retos son invitaciones).
        // Posiciones, φ, forma y distancia entre los CH₃ salen del motor de plantillas/hidrocarburos (conformacion).
        id: 'enlace-que-gira', titulo: 'El enlace que gira', pieza: 'quim-molecula-3d',
        consigna: 'En cámara lenta, φ gira sola la mitad de atrás alrededor del enlace C–C. Prueba el butano y mira la distancia entre sus CH₃.',
        controles: [
          { id: 'mol', etiqueta: 'Molécula', opciones: Object.keys(MH.CONFORMABLES).map(k => ({ valor: k, texto: NOMBRE_CONF[k] })) },
          // Animación: φ va y vuelve solo (30° por segundo; la molécula real gira miles de millones de veces más rápido).
          // La pieza mueve los átomos ya armados (forma y mover de quim-molecula-3d): no rearma la escena en cada cuadro.
          { id: 'phi', etiqueta: 'φ', color: 'c-d', min: 0, max: 330, paso: 30, inicio: 60, unidad: '°', decimales: 0, auto: { velocidad: 30, modo: 'rebota' } },
          { id: 'mir', etiqueta: 'Mirar', opciones: [{ valor: 0, texto: 'De costado' }, { valor: 1, texto: 'A lo largo del enlace' }] },
        ],
        dibujo: v => conf3d(v),
        lectura: v => {
          const c = MH.conformacion(v.mol, v.phi);
          if (!c.gira) return [phiV, ` = ${f(v.phi, 0)}° · ${c.isomero}: el doble no gira · CH₃ a ${f(c.distancia, 0)} pm`];
          return [phiV, ` = ${f(c.phi, 0)}°: ${c.nombre || c.forma}${c.mol === 'butano' ? `, CH₃ a ${f(c.distancia, 0)} pm` : ''}`];
        },
        // Retos comprobados con el mismo motor que arma la molécula (docs/teoria.md §4d).
        invitaciones: [
          { texto: 'Gira el butano hasta dejar sus dos CH₃ lo más lejos posible.',
            logrado: v => v.mol === 'butano' && Math.abs(MH.conformacion('butano', v.phi).distancia - MH.distanciaMaxima('butano')) < 1e-9,
            bien: 'Anti: los CH₃ opuestos. Es la conformación más estable del butano.',
            pista: 'Mira a lo largo del enlace y gira hasta que los CH₃ queden opuestos.' },
          { texto: 'Deja el etano eclipsado y míralo a lo largo del enlace: cada H tapa a otro.',
            logrado: v => v.mol === 'etano' && v.mir === 1 && MH.conformacion('etano', v.phi).forma === 'eclipsada',
            bien: 'Eclipsada: los H se estorban. Gira 60° y quedan alternados.',
            pista: 'Elige «A lo largo del enlace» y gira φ de 30 en 30.' },
          { texto: 'Busca una conformación gauche del butano: sus CH₃ alternados pero vecinos.',
            logrado: v => v.mol === 'butano' && MH.conformacion('butano', v.phi).nombre === 'gauche',
            bien: 'Gauche: alternada, con los CH₃ a 60°. Un poco menos estable que anti.',
            pista: 'Prueba el butano con φ = 60° o φ = 300°.' },
          { texto: 'Guarda el cis-but-2-eno con dos valores distintos de φ y compara.',
            logrado: (v, guardados) => guardados.some(a => guardados.some(b => a.mol === 'cis-but-2-eno' && b.mol === 'cis-but-2-eno' && a.phi !== b.phi)),
            bien: 'Nada cambió: el doble enlace no gira. Habría que romperlo.',
            pista: 'Guarda un caso, mueve φ sin cambiar de molécula y guarda otro.' },
          { texto: 'Guarda el cis y el trans del but-2-eno, y compara sus CH₃.',
            logrado: (v, guardados) => ['cis-but-2-eno', 'trans-but-2-eno'].every(m => guardados.some(a => a.mol === m)),
            bien: 'Ningún giro lleva de uno al otro: son isómeros, no conformaciones.',
            pista: 'Guarda el cis, cambia al trans y guárdalo también.' },
        ],
      },
      {
        // Segunda mesa 3D (exploración libre): la molécula y su imagen en el espejo; encaja o no lo dice el motor.
        id: 'espejo-no-encaja', titulo: 'El espejo que no encaja', pieza: 'quim-molecula-3d',
        consigna: 'A la izquierda, la molécula; a la derecha, su imagen en un espejo. Gira la copia y busca que encaje con la original.',
        controles: [
          { id: 'mol', etiqueta: 'Molécula', opciones: Object.keys(MH.ESPEJOS).map(k => ({ valor: k, texto: MH.ESPEJOS[k].texto })) },
          { id: 'g', etiqueta: 'Giro de la copia', min: 0, max: 330, paso: 30, inicio: 0, unidad: '°', decimales: 0 },
        ],
        dibujo: v => espejo3d(v),
        lectura: v => { const e = MH.espejo(v.mol, v.g); return [`${e.texto}, copia a ${e.giro}°: ${e.encaja ? 'encaja con la original' : 'no encaja'}`]; },
        // Retos comprobados con el mismo motor que arma las dos moléculas (docs/teoria.md §4d).
        invitaciones: [
          { texto: 'Gira la copia del espejo hasta que encaje con la original.',
            logrado: v => MH.espejo(v.mol, v.g).encaja,
            bien: 'Encajó: esa molécula y su espejo son la misma. No tiene isómeros ópticos.',
            pista: 'Con CHFCl₂, gira la copia de 30 en 30 y mira la lectura.' },
          { texto: 'Busca la molécula cuyo espejo no encaja con ningún giro.',
            logrado: v => MH.espejo(v.mol, v.g).quiral,
            bien: 'Es quiral: cuatro átomos distintos en el carbono. Su espejo es un isómero óptico.',
            pista: 'Busca la que tiene cuatro átomos distintos alrededor del carbono.' },
          { texto: 'Guarda la copia del CHFClBr con dos giros distintos. ¿Encaja alguna?',
            logrado: (v, guardados) => guardados.some(a => guardados.some(b => a.mol === 'CHFClBr' && b.mol === 'CHFClBr' && a.g !== b.g)),
            bien: 'Ninguna encaja: como tu mano izquierda y tu mano derecha.',
            pista: 'Guarda un caso del CHFClBr, gira la copia y guarda otro.' },
          { texto: 'Guarda una molécula que encaje con su espejo y otra que no pueda.',
            logrado: (v, guardados) => guardados.some(a => MH.espejo(a.mol, a.g).encaja) && guardados.some(b => MH.espejo(b.mol, b.g).quiral),
            bien: 'La clave está en el carbono: tres átomos distintos o cuatro.',
            pista: 'Guarda el CHFCl₂ girado hasta encajar y después el CHFClBr.' },
        ],
      },
      {
        id: 'cadena-que-crece', titulo: 'La cadena que crece', pieza: 'quim-molecula',
        consigna: 'Arrastra el último carbono para alargar la cadena. Cambia el primer enlace y ciérrala en anillo. Busca qué no se puede armar.',
        controles: [
          { id: 'n', etiqueta: 'Carbonos', color: 'c-i', min: 1, max: 8, paso: 1, inicio: 4, unidad: '', decimales: 0 },
          { id: 'e', etiqueta: 'Primer enlace', opciones: [{ valor: '1', texto: 'Simple' }, { valor: '2', texto: 'Doble' }, { valor: '3', texto: 'Triple' }] },
          { id: 'forma', etiqueta: 'Cadena', opciones: [{ valor: 'abierta', texto: 'Abierta' }, { valor: 'anillo', texto: 'Anillo' }] },
        ],
        dibujo: val => cadenaLab(val).dib,
        lectura: lecturaCadena,
        // Se agarra el último carbono: en la cadena abierta, más a la derecha es más largo; en el anillo, más lejos del
        // centro es un anillo más grande. Responden los H de cada grupo y la fórmula de la lectura.
        arrastres: [{ id: 'extremo', etiqueta: 'último carbono: arrástralo para alargar', color: 'c-i',
          donde: extremoLab,
          mover: (pt, val) => {
            // La pieza centra la figura en (160, alto/2): en el anillo cuenta la distancia del dedo a ese centro.
            const radio = q => Math.hypot(q.x - 160, q.y - 115);
            if (val.forma === 'anillo' && val.n >= 3) return { n: cercana([3, 4, 5, 6, 7, 8], extremoLab, pt, val, 'n', (q, p) => Math.abs(radio(q) - radio(p))) };
            return { n: cercana([1, 2, 3, 4, 5, 6, 7, 8], extremoLab, pt, val, 'n') };
          } }],
        invitaciones: [
          { texto: 'Consigue un hidrocarburo con exactamente 12 hidrógenos.',
            logrado: val => { const c = cadenaLab(val); return !c.aviso && c.H === 12; },
            bien: 'Pentano, un alqueno o un anillo: más de un camino a 12 H.' },
          { texto: 'Busca el anillo más chico que acepte un enlace triple.',
            logrado: val => { const c = cadenaLab(val), menos = cadenaLab(Object.assign({}, val, { n: val.n - 1 })); return c.anillo && c.orden === 3 && menos.orden !== 3; },
            bien: 'Ocho carbonos: el triple pide 180° y solo un anillo grande lo estira.' },
          { texto: 'Pide un enlace doble o triple donde no puede haberlo.',
            logrado: val => cadenaLab(val).n === 1 && +val.e > 1,
            bien: 'Sin enlace C–C no hay doble. ¿Desde cuántos carbonos se puede?' },
          { texto: 'Guarda un alqueno y un cicloalcano con la misma fórmula.',
            logrado: (val, guardados) => { const c = cadenaLab(val);
              return guardados.some(g => { const d = cadenaLab(g); return d.n === c.n && d.H === c.H && [d.fam, c.fam].sort().join() === 'alqueno,cicloalcano'; }); },
            bien: 'Cerrar el anillo cuesta dos H, igual que un enlace doble.' },
          { texto: 'Guarda dos alcanos seguidos: ¿cuántos H suma cada carbono nuevo?',
            logrado: (val, guardados) => { const c = cadenaLab(val);
              return c.fam === 'alcano' && guardados.some(g => { const d = cadenaLab(g); return d.fam === 'alcano' && Math.abs(d.n - c.n) === 1; }); },
            bien: 'Cada CH₂ nuevo suma dos H: por eso queda CₙH₂ₙ₊₂.' },
        ],
      },
      {
        id: 'a-contra-b', titulo: 'Dos estructuras lado a lado', pieza: 'quim-molecula',
        consigna: 'Elige A y B. Cuenta sus átomos y sigue sus uniones: ¿la misma molécula, isómeros u otro compuesto?',
        controles: [
          { id: 'a', etiqueta: 'A', opciones: LADO.map(k => ({ valor: k, texto: NOM_LADO[k] })) },
          { id: 'b', etiqueta: 'B', opciones: LADO.map(k => ({ valor: k, texto: NOM_LADO[k] })) },
        ],
        dibujo: val => figura([mover(EST[val.a], 0, 0, 'a'), mover(EST[val.b], 0, 2.7, 'b')], { escala: 40, alto: 280, textos: [{ x: -1.0, y: 0.3, t: 'A', peso: 700 }, { x: -1.0, y: 3.0, t: 'B', peso: 700 }] }),
        lectura: val => { const r = relacion(val.a, val.b); return [`A: ${r.fa} · B: ${r.fb} → ${r.rel}`]; },
        // Sin arrastre: A y B son estructuras de una lista; elegirlas no tiene una variable que agarrar.
        invitaciones: [
          { texto: 'Pon frente a frente dos estructuras que sean isómeros.',
            logrado: val => relacion(val.a, val.b).rel === 'isómeros',
            bien: 'Misma fórmula, otras uniones: eso es un isómero, no el dibujo.' },
          { texto: 'Busca dos dibujos distintos que sean la misma molécula.',
            logrado: val => val.a !== val.b && relacion(val.a, val.b).rel === 'la misma molécula',
            bien: 'Doblar o voltear el dibujo no cambia ninguna unión.' },
          { texto: 'Junta el pentano con su isómero de más ramas.',
            logrado: val => { const ramas = k => EST[k].n.filter(x => x[1] === 'CH₃').length - 2;
              const r = relacion(val.a, val.b), c5 = LADO.filter(k => cuenta(EST[k]).c === 5);
              return r.rel === 'isómeros' && Math.max(ramas(val.a), ramas(val.b)) === Math.max(...c5.map(ramas)) && Math.min(ramas(val.a), ramas(val.b)) === 0; },
            bien: 'Dos metilos en un solo carbono: C₅H₁₂ igual, otra sustancia.' },
          { texto: 'Elige dos estructuras que ni siquiera sean isómeros.',
            logrado: val => relacion(val.a, val.b).rel === 'otro compuesto',
            bien: 'Si la fórmula cambia, ya no hay isomería posible.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'modelos-sobre-la-mesada': ['carbono-enlaces', 'aromaticos', 'isomeros-estructurales', 'cis-trans-optica'],
      'enlace-que-gira': [],
      'espejo-no-encaja': ['cis-trans-optica'],
      'cadena-que-crece': ['carbono-enlaces', 'formulas-cadenas'],
      'a-contra-b': ['isomeros-estructurales'],
    },
    ideas: [carbono, formulas, aromatico, isomeros, geometrica, reacciones],
  };
});
