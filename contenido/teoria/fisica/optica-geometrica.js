/*
 * Teoría de «Óptica geométrica» (fisica.optica-geometrica). Molde: contenido/teoria/fisica/movimiento-rectilineo.js.
 * Fuente del contenido: docs/teoria/matriz/fisica.json (unidad 19), precisiones de física del expediente («la imagen
 * cambia de lado al cruzar el foco» solo para lente convergente con objeto real; en el foco no hay imagen finita),
 * docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md (R1–R7), optica-ideas-erroneas.md y
 * optica-espejos-esfericos.md. Los motores de plantillas/optica-* sirven solo para contrastar cuentas.
 * Colores (regla 4): θ₁ naranja (c-o), θ₂ turquesa (c-i), dₒ rojo (c-h), dᵢ verde (c-d), f turquesa (c-i).
 *   θ₂ y f comparten turquesa, pero nunca en la misma idea (las dos primeras usan ángulos; las otras, el banco).
 * Estado: completa (14 nov 2026): seis ideas, una por tema del catálogo.
 * Códigos de error nuevos (hipótesis, sin dato propio): SN-SUPERFICIE, SN-REFRACTA, SN-DOBLE, RT-SIEMPRE, RT-RASANTE,
 * EP-MITAD, EP-FIJA, EP-TOTAL, EP-ENTERO, OP-VIRTUAL, OP-SIEMPRE-REAL, OP-PLANO, OP-SIGNO, OP-RESTA, OP-MITAD,
 * FAB-AIRE, FAB-INVERSA, FAB-DIVERGE, P-CM, P-INVERSA.
 * OPT-E1 (media lente, media imagen) es E1 de docs/investigacion/optica-ideas-erroneas.md, documentado (Mesa, 1 dic,
 * delegado: recodificado desde OP-MITAD; E1 a secas ya es de estática).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: seis relaciones de la luz que se desvía y se refleja, jugadas antes de preguntarlas.
 *   Persona y condiciones: postulante de 5.º, celular de gama baja a 360 px, a veces sin conexión.
 *   Resultado observable: aplica Snell con ángulos desde la normal, ubica una imagen con 1/f y calcula una potencia.
 *   Orden de atención: 1.º la figura (frontera o banco) · 2.º la lectura en vivo · acción: botón fijo · fondo: Tilo.
 *   Estados: juego sin tocar · predicción pendiente · coincide / no coincide · paso de mira · caso nuevo · «No sé».
 *   Duda que resuelve: ¿dónde está la imagen, y por qué se puede ver aunque sea virtual?
 */
(function (root, fabrica) {
  // nucleo/optica3d.js calcula la mesa 3D «La vela y sus imágenes» (Mesa 3.0, 17 dic).
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/optica3d.js')) : fabrica(root.Kit, root.Optica3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, O3) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const t1 = { sub: [{ v: 'c-o', t: 'θ' }, '1'] }, t2 = { sub: [{ v: 'c-i', t: 'θ' }, '2'] }, tc = { sub: [{ v: 'c-o', t: 'θ' }, 'c'] };
  const dO = { sub: [{ v: 'c-h', t: 'd' }, 'o'] }, dI = { sub: [{ v: 'c-d', t: 'd' }, 'i'] }, fF = { v: 'c-i', t: 'f' };
  const n1 = { sub: ['n', '1'] }, n2 = { sub: ['n', '2'] };
  const COL = { o: 'h', i: 'd', f: 'i', r: 'tinta' };
  const rad = g => g * Math.PI / 180, grad = r => r * 180 / Math.PI;
  const sen = g => ({ 30: 0.5, 37: 0.6, 45: Math.SQRT1_2, 53: 0.8, 60: Math.sqrt(3) / 2 })[g] || Math.sin(rad(g));
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  function opciones(correcta, distractores, fmt, ok = () => true) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!Number.isFinite(d.valor) || !ok(d.valor)) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 4);
  }
  const MEDIOS = { agua: 1.33, vidrio: 1.5, diamante: 2.42 };
  const refracta = (na, nb, a) => { const s = na * Math.sin(rad(a)) / nb; return s > 1 ? null : grad(Math.asin(s)); };
  // Gesto directo. Frontera: la manija es el comienzo del rayo incidente (pto de fis-interfaz) y el ángulo sale del
  // punto del dedo respecto del punto de incidencia. Banco: la manija es la punta del objeto (geometria del banco).
  const INT = () => Kit.piezas['fis-interfaz'], BANCO = () => Kit.piezas['fis-banco-optico'];
  const LR = 104;   // largo de los rayos en fis-interfaz
  const manijaRayo = a => { const p = INT().pto(a, LR, 'ai'); return { x: p[0], y: p[1] }; };
  const anguloDe = pt => { const { CX, CY } = INT().constantes; return grad(Math.atan2(CX - pt.x, CY - pt.y)); };
  const puntaObjeto = datos => { const g = BANCO().geometria(datos), o = datos.objeto; return { x: g.X(-o.d), y: g.Y(o.h) }; };
  const dDe = (datos, pt) => -(pt.x - BANCO().geometria(datos).XE) / BANCO().geometria(datos).sx;
  const hDe = (datos, pt) => (BANCO().constantes.EJE - pt.y) / BANCO().geometria(datos).sy;

  // ---------- Idea 1: Snell, ángulos desde la normal ----------
  // Cambia: el ángulo de incidencia y el medio de abajo · Permanece: el aire arriba y la normal punteada ·
  // Progresa: el rayo refractado que se acerca a la normal · Se reserva: el rayo reflejado (copia al incidente) ·
  // Debe verse: todos los ángulos se miden desde la normal, y el producto n sen θ se conserva.
  const interfaz = (nb, nombre, a, o = {}) => {
    const b = refracta(1, nb, a);
    return { datos: { n1: 1, n2: nb, nombre1: 'aire', nombre2: nombre, t1: a, t2: b, reflejado: !!o.reflejado, rotulos: { t1: `θ₁ = ${f(a, 0)}°`, t2: o.sinT2 ? undefined : `θ₂ = ${f(b, 1)}°`, r: o.reflejado ? `${f(a, 0)}°` : undefined } }, estado: {} };
  };
  const snell = {
    id: 'snell',
    titulo: 'Snell: desde la normal',
    temas: ['Reflexión y refracción'],
    pieza: 'fis-interfaz',
    juega: {
      consigna: 'Un rayo pasa del aire a otro medio. Su ángulo, medido desde la normal punteada, cambia solo: mira el que entra. Cambia el medio.',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F41): lo que decide la desviación es el índice de refracción, no la densidad de masa.
      voz: 'Compara los dos ángulos cuando el segundo medio tiene mayor índice de refracción.',
      controles: [
        { id: 'a', etiqueta: 'θ₁', color: 'c-o', min: 0, max: 80, paso: 10, inicio: 40, unidad: '°', decimales: 0, auto: { velocidad: 20, modo: 'rebota' } },
        { id: 'm', etiqueta: 'Medio', opciones: Object.keys(MEDIOS).map(k => ({ valor: k, texto: k })) },
      ],
      dibujo: val => interfaz(MEDIOS[val.m], val.m, val.a),
      lectura: val => [t2, ` = ${f(refracta(1, MEDIOS[val.m], val.a), 1)}° (n = ${f(MEDIOS[val.m], 2)})`],
      minimo: 3,
      // Gira el rayo que llega tomándolo por su comienzo.
      arrastres: [{ id: 'rayo', etiqueta: 'comienzo del rayo incidente', color: 'c-o', donde: val => manijaRayo(val.a), mover: pt => ({ a: anguloDe(pt) }) }],
    },
    predice: {
      pregunta: 'Además de entrar al vidrio, una parte de la luz rebota en la superficie. Si el rayo llega a 40° de la normal, ¿con qué ángulo rebota?',
      opciones: [
        { id: 'c', texto: '40° de la normal', correcta: true },
        { id: 'sup', texto: '50° de la normal', error: 'SN-SUPERFICIE', siFuera: '50° es el ángulo con la superficie. Los ángulos de la óptica se miden desde la normal.' },
        { id: 'refr', texto: `${f(refracta(1, 1.5, 40), 1)}° de la normal`, error: 'SN-REFRACTA', siFuera: 'Ese es el ángulo del rayo que entra al vidrio. El que rebota no cambia de medio.' },
        { id: 'doble', texto: '80° de la normal', error: 'SN-DOBLE', siFuera: '80° es el ángulo entre el rayo que llega y el que rebota, no con la normal.' },
      ],
      dibujo: interfaz(1.5, 'vidrio', 40),
      revelar: interfaz(1.5, 'vidrio', 40, { reflejado: true }),
      coincide: 'Coincide: el rayo reflejado forma con la normal el mismo ángulo que el incidente.',
    },
    mira: {
      datos: Object.assign(interfaz(4 / 3, 'agua', 53, { reflejado: true }).datos, { n2: 1.33, rotulos: { t1: 'θ₁ = 53°', t2: 'θ₂ = 37°', r: '53°' } }),
      pasos: [
        { estado: { paso: 1 }, texto: 'El rayo llega a 53° de la normal desde el aire.', ecuacion: [n1, ' sen ', t1, ' = 1 · sen 53° = 1 · 0,8 = 0,8'] },
        { estado: { paso: 2 }, texto: 'Una parte rebota con el mismo ángulo.', ecuacion: ['θ reflejado = ', t1, ' = 53°'] },
        { estado: { paso: 3 }, texto: 'La que entra al agua conserva n · sen θ.', ecuacion: ['sen ', t2, ' = ', { frac: ['0,8', '4/3'] }, ' = 0,6'] },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F41): «más denso» por «de mayor índice de refracción».
        { estado: { paso: 3 }, texto: 'En el medio de mayor índice de refracción, el rayo se acerca a la normal.', ecuacion: [t2, ' = 37° < ', t1] },
      ],
    },
    regla: {
      texto: 'El rayo reflejado sale con el mismo ángulo que llega. El refractado cumple la ley de Snell; los ángulos se miden desde la recta normal.',
      ecuacion: [{ llave: [n1, ' sen ', t1], nota: 'al llegar', color: 'c-o' }, ' = ', { llave: [n2, ' sen ', t2], nota: 'al salir', color: 'c-i' }],
      condicion: 'la frontera es lisa. Al entrar a un medio de mayor n, se acerca a la normal; a 0°, no se desvía.',
    },
    ahoraTu: {
      pieza: 'fis-interfaz',
      generar(s) {
        const r = azar(s), [nom, nb, nbTxt] = r.de([['agua', 4 / 3, '4/3'], ['vidrio', 1.5, '1,5'], ['un plástico', 1.25, '1,25'], ['diamante', 2.5, '2,5']]);
        const a = r.de([30, 37, 53, 60]), sa = sen(a), s2 = sa / nb;
        return {
          pregunta: [`Un rayo pasa del aire a ${nom} (n = ${nbTxt}) con `, t1, ` = ${f(a, 0)}° (sen ${f(a, 0)}° = ${f(sa, 3)}). ¿Cuánto vale sen `, t2, '?'],
          dibujo: Object.assign(interfaz(nb, nom, a, { sinT2: true }), {}),
          opciones: opciones(s2, [
            { id: 'inv', valor: sa * nb, error: 'R3', siFuera: 'Eso multiplica por n: el rayo se alejaría de la normal al entrar.' },
            { id: 'igual', valor: sa, error: 'R1', siFuera: 'Así sería si el rayo no se desviara; aquí cambia de medio.' },
            { id: 'cos', valor: Math.cos(rad(a)) / nb, error: 'SN-SUPERFICIE', siFuera: 'Eso usa el ángulo con la superficie, no con la normal.' },
          ], x => f(x, 3), x => x <= 1),
          solucion: { texto: 'n · sen θ se conserva al cruzar.', ecuacion: ['sen ', t2, ` = ${f(sa, 3)} / ${nbTxt} = ${f(s2, 3)}`], dibujo: interfaz(nb, nom, a) },
        };
      },
    },
  };

  // ---------- Idea 2: reflexión total ----------
  // Cambia: el ángulo dentro del medio denso y el material · Permanece: el aire abajo y la normal ·
  // Progresa: el refractado que se tumba hacia la frontera · Se reserva: pasar el ángulo crítico (no sale nada) ·
  // Debe verse: solo de mayor a menor índice, y solo pasado θc, la luz queda atrapada.
  const total = (nom, n, a, rot = true) => {
    const b = refracta(n, 1, a), c = grad(Math.asin(1 / n));
    return { datos: { n1: n, n2: 1, nombre1: nom, nombre2: 'aire', t1: a, t2: b, reflejado: true, critico: c, rotulos: { t1: `θ₁ = ${f(a, 0)}°`, t2: b === null || !rot ? undefined : `θ₂ = ${f(b, 1)}°`, c: rot ? `θc = ${f(c, 1)}°` : 'θc' } }, estado: {} };
  };
  const totalIdea = {
    id: 'reflexion-total',
    titulo: 'Luz atrapada: reflexión total',
    temas: ['Reflexión total'],
    pieza: 'fis-interfaz',
    juega: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F41): «denso» por «de índice alto».
      consigna: 'Ahora la luz va de un material de índice alto al aire. El ángulo sube y baja solo: mira el rayo que sale.',
      voz: 'Fíjate en la línea roja punteada: es el ángulo crítico.',
      controles: [
        { id: 'a', etiqueta: 'θ₁', color: 'c-o', min: 0, max: 40, paso: 5, inicio: 20, unidad: '°', decimales: 0, auto: { velocidad: 10, modo: 'rebota' } },
        { id: 'm', etiqueta: 'Material', opciones: [{ valor: 'vidrio', texto: 'vidrio' }, { valor: 'diamante', texto: 'diamante' }] },
      ],
      dibujo: val => total(val.m, MEDIOS[val.m], val.a),
      lectura: val => { const b = refracta(MEDIOS[val.m], 1, val.a); return b === null ? ['No sale: se refleja toda'] : [t2, ` = ${f(b, 1)}°: se aleja de la normal`]; },
      minimo: 3,
      arrastres: [{ id: 'rayo', etiqueta: 'comienzo del rayo incidente', color: 'c-o', donde: val => manijaRayo(val.a), mover: pt => ({ a: anguloDe(pt) }) }],
    },
    predice: {
      pregunta: 'En el fondo de una piscina, una linterna apunta hacia arriba con 60° desde la normal de la superficie. El ángulo crítico del agua es 48,8°. ¿Sale la luz al aire?',
      opciones: [
        { id: 'c', texto: 'No: se refleja toda hacia el agua', correcta: true },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F41): «más denso» por «de mayor índice de refracción».
        { id: 'acerca', texto: 'Sí, y se acerca a la normal', error: 'R3', siFuera: 'Acercarse a la normal pasa al entrar a un medio de mayor índice de refracción. Al aire, se aleja.' },
        { id: 'siempre', texto: 'Sí: algo de luz siempre sale', error: 'RT-SIEMPRE', siFuera: 'Por debajo del ángulo crítico, sí sale algo. Pasado θc, no sale nada.' },
        { id: 'rasante', texto: 'Sale rasante, pegada a la superficie', error: 'RT-RASANTE', siFuera: 'Eso pasa justo en el ángulo crítico. A 60°, ya no hay rayo que salga.' },
      ],
      dibujo: (() => { const d = total('agua', 1.33, 60, false); d.datos.reflejado = false; d.datos.t2 = 0; d.datos.rotulos.t2 = undefined; return { datos: Object.assign({}, d.datos, { t2: null, reflejado: false }), estado: { paso: 1 } }; })(),
      revelar: total('agua', 1.33, 60),
      coincide: 'Coincide: pasado el ángulo crítico, la frontera funciona como un espejo perfecto.',
    },
    mira: {
      datos: total('vidrio', 1.5, 50).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'La luz va del vidrio al aire: al salir, se aleja de la normal.', ecuacion: ['1,5 sen ', t1, ' = 1 · sen ', t2] },
        { estado: { paso: 1 }, texto: 'El ángulo crítico es el que deja salir el rayo a 90°.', ecuacion: ['sen ', tc, ' = ', { frac: ['1', '1,5'] }, ' → ', tc, ' = 41,8°'] },
        { estado: { paso: 3 }, texto: 'A 50°, Snell pediría sen θ₂ = 1,15: no existe ese ángulo.', ecuacion: ['1,5 · sen 50° = 1,15 > 1'] },
        { estado: { paso: 3 }, texto: 'Toda la luz se refleja dentro del vidrio.', ecuacion: [t1, ' > ', tc, ' → reflexión total'] },
      ],
    },
    regla: {
      texto: 'Cuando la luz va hacia un medio de menor índice, pasado el ángulo crítico no sale: se refleja toda.',
      ecuacion: ['sen ', tc, ' = ', { llave: [{ frac: [n2, n1] }], nota: 'menor entre mayor' }],
      condicion: 'la luz va de mayor a menor índice (n₁ > n₂) y el ángulo de incidencia supera θc.',
    },
    ahoraTu: {
      pieza: 'fis-interfaz',
      generar(s) {
        const r = azar(s), [nom, n, nTxt] = r.de([['vidrio', 1.5, '1,5'], ['diamante', 2.5, '2,5'], ['agua', 4 / 3, '4/3'], ['un plástico', 1.25, '1,25']]);
        const c = grad(Math.asin(1 / n));
        if (s % 2 === 0) {
          return {
            pregunta: `Luz que viaja dentro de ${nom} (n = ${nTxt}) llega a una frontera con el aire. ¿Cuánto vale el seno de su ángulo crítico?`,
            opciones: opciones(1 / n, [
              { id: 'inv', valor: n, error: 'RT-SIEMPRE', siFuera: 'Eso es n₁/n₂; un seno no puede pasar de 1.' },
              { id: 'resta', valor: 1 - 1 / n, error: 'RT-RASANTE', siFuera: 'Eso resta; el seno del crítico es n₂/n₁.' },
              { id: 'cos', valor: Math.sqrt(1 - 1 / (n * n)), error: 'SN-SUPERFICIE', siFuera: 'Ese es el coseno del crítico: el ángulo con la superficie.' },
            ], x => f(x, 3), x => x > 0),
            solucion: { texto: 'n₂ entre n₁, con el aire como n₂ = 1.', ecuacion: ['sen ', tc, ` = 1 / ${nTxt} = ${f(1 / n, 3)} → `, tc, ` = ${f(c, 1)}°`], dibujo: total(nom, n, Math.max(5, Math.round(c / 5) * 5)) },
          };
        }
        const a = r.de([20, 30, 40, 50, 60].filter(x => Math.abs(x - c) > 3));
        const sale = a < c;
        return {
          pregunta: `Dentro de ${nom} (n = ${nTxt}, θc = ${f(c, 1)}°), la luz llega al aire con ${f(a, 0)}° desde la normal. ¿Qué le pasa?`,
          dibujo: { datos: Object.assign({}, total(nom, n, a, false).datos, { t2: null, reflejado: false, critico: null }), estado: { paso: 1 } },
          opciones: [
            { id: 'c', texto: sale ? 'Sale, alejándose de la normal' : 'No sale: se refleja toda', correcta: true },
            { id: 'otro', texto: sale ? 'No sale: se refleja toda' : 'Sale, alejándose de la normal', error: sale ? 'RT-RASANTE' : 'RT-SIEMPRE', siFuera: sale ? 'Eso pasa por encima de θc; aquí el ángulo es menor.' : 'Eso pasa por debajo de θc; aquí lo supera.' },
            // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F41): «menos denso» por «de menor índice de refracción».
            { id: 'acerca', texto: 'Sale, acercándose a la normal', error: 'R3', siFuera: 'Al pasar a un medio de menor índice de refracción, el rayo se aleja de la normal.' },
          ],
          solucion: { texto: sale ? 'Su ángulo es menor que el crítico.' : 'Su ángulo supera el crítico.', ecuacion: [`${f(a, 0)}° ${sale ? '<' : '>'} `, tc, ` = ${f(c, 1)}°`], dibujo: total(nom, n, a) },
        };
      },
    },
  };

  // ---------- Idea 3: el espejo plano ----------
  // Cambia: la distancia del objeto al espejo · Permanece: el tamaño del objeto y el espejo ·
  // Progresa: los dos rayos que rebotan y sus prolongaciones detrás · Se reserva: alejarse (la imagen se aleja el doble de ti) ·
  // Debe verse: la imagen está tan detrás como el objeto delante, del mismo tamaño y derecha.
  const plano = (d0, h = 3, alc = 16, conImg = true) => ({ datos: { tipo: 'espejo-plano', alcance: alc, alto: 6, colores: COL, objeto: { d: d0, h }, imagen: conImg ? { d: -d0, h } : null, rayos: conImg ? ['paralelo', 'centro'] : [], rotulos: { o: `${f(d0, 0)} cm`, i: conImg ? `${f(d0, 0)} cm detrás` : undefined } }, estado: {} });
  const planoIdea = {
    id: 'espejo-plano',
    titulo: 'El espejo plano copia distancias',
    temas: ['Espejos planos'],
    pieza: 'fis-banco-optico',
    juega: {
      consigna: 'Una vela se acerca y se aleja sola de un espejo plano. Mira dónde se cruzan las prolongaciones de los rayos que rebotan.',
      voz: 'Compara la distancia de la vela con la de su imagen.',
      controles: [{ id: 'd', etiqueta: 'dₒ', color: 'c-h', min: 2, max: 10, paso: 2, inicio: 6, unidad: 'cm', decimales: 0, auto: { velocidad: 2, modo: 'rebota' } }],
      dibujo: val => plano(val.d),
      lectura: val => [dI, ` = ${f(val.d, 1)}\u00a0cm detrás · vela–imagen = ${f(2 * val.d, 1)}\u00a0cm`],
      minimo: 3,
      // Arrastra la vela (la punta del objeto) hacia el espejo o lejos de él.
      arrastres: [{ id: 'vela', etiqueta: 'la vela', color: 'c-h', donde: val => puntaObjeto(plano(val.d).datos), mover: (pt, val) => ({ d: dDe(plano(val.d).datos, pt) }) }],
    },
    predice: {
      pregunta: 'Una vela está a 6 cm de un espejo plano. La alejas 4 cm más del espejo. ¿Cuánto aumenta la distancia entre la vela y su imagen?',
      opciones: [
        { id: 'c', texto: '8 cm', correcta: true },
        { id: 'mitad', texto: '4 cm', error: 'EP-MITAD', siFuera: '4 cm se aleja la vela del espejo. La imagen también se aleja 4 cm, al otro lado.' },
        { id: 'fija', texto: 'Nada: la imagen está en el espejo', error: 'EP-FIJA', siFuera: 'La imagen parece pegada al vidrio, pero se forma detrás, tan lejos como la vela.' },
        { id: 'total', texto: '20 cm', error: 'EP-TOTAL', siFuera: '20 cm es la distancia nueva entre vela e imagen; aumentó desde 12 cm.' },
      ],
      dibujo: plano(6, 3, 16, false),
      revelar: plano(10, 3, 16, true),
      coincide: 'Coincide: la imagen se aleja 4 cm detrás mientras la vela se aleja 4 cm delante.',
    },
    mira: {
      datos: plano(6).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'Un rayo que llega perpendicular vuelve sobre sí mismo.', ecuacion: ['ángulo = 0°'] },
        { estado: { paso: 2 }, texto: 'Otro rebota en el espejo con el mismo ángulo.', ecuacion: ['θ reflejado = θ incidente'] },
        { estado: { paso: 2 }, texto: 'Detrás, sus prolongaciones se cruzan a 6 cm: ahí la ve el ojo.', ecuacion: [dI, ' = ', dO, ' = 6 cm'] },
      ],
    },
    regla: {
      texto: 'Un espejo plano forma una imagen virtual, derecha y del mismo tamaño, tan detrás del espejo como el objeto está delante.',
      ecuacion: [{ llave: [dI], nota: 'detrás', color: 'c-d' }, ' = ', { llave: [dO], nota: 'delante', color: 'c-h' }, '   ·   ', 'tamaño de la imagen = tamaño del objeto'],
      condicion: 'las distancias se miden perpendiculares al espejo. La imagen es virtual: la forman prolongaciones, y el ojo la ve.',
    },
    ahoraTu: {
      pieza: 'fis-banco-optico',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const d0 = r.ent(2, 8), dd = r.ent(1, 5);
          return {
            pregunta: `Un objeto está a ${f(d0, 0)} m de un espejo plano y se aleja ${f(dd, 0)} m más. ¿A qué distancia queda de su imagen?`,
            opciones: opciones(2 * (d0 + dd), [
              { id: 'uno', valor: d0 + dd, error: 'EP-MITAD', siFuera: 'Esa es la distancia al espejo; la imagen está otro tanto detrás.' },
              { id: 'cambio', valor: 2 * dd, error: 'EP-TOTAL', siFuera: 'Eso es cuánto aumentó, no la distancia nueva.' },
              { id: 'viejo', valor: 2 * d0, error: 'EP-FIJA', siFuera: 'Esa era la distancia antes de alejarse.' },
            ], x => `${f(x, 0)} m`),
            solucion: { texto: 'La imagen está tan detrás como el objeto delante.', ecuacion: [`2 · (${f(d0, 0)} + ${f(dd, 0)}) = ${f(2 * (d0 + dd), 0)} m`] },
          };
        }
        if (tipo === 1) {
          const H = r.de([150, 160, 170, 180]);
          return {
            pregunta: `Una persona de ${f(H, 0)} cm quiere verse entera en un espejo plano colgado en la pared. ¿Qué alto mínimo necesita el espejo?`,
            opciones: opciones(H / 2, [
              { id: 'entero', valor: H, error: 'EP-ENTERO', siFuera: 'Parece que hace falta todo el alto, pero el rayo de los pies rebota a media altura.' },
              { id: 'doble', valor: 2 * H, error: 'EP-TOTAL', siFuera: 'Eso usa la distancia a la imagen; el espejo está a la mitad.' },
              { id: 'cuarto', valor: H / 4, error: 'EP-MITAD', siFuera: 'Eso divide dos veces entre 2.' },
            ], x => `${f(x, 0)} cm`),
            solucion: { texto: 'Cada rayo rebota a medio camino entre el ojo y el punto que mira.', ecuacion: [`${f(H, 0)} / 2 = ${f(H / 2, 0)} cm`] },
          };
        }
        const d0 = r.ent(2, 9), h = r.ent(2, 4);
        return {
          pregunta: [`Un objeto de ${f(h, 0)} cm está a `, dO, ` = ${f(d0, 0)} cm de un espejo plano. ¿Dónde y de qué tamaño es su imagen?`],
          dibujo: plano(d0, h, 16, false),
          opciones: [
            { id: 'c', texto: `${f(d0, 0)} cm detrás, de ${f(h, 0)} cm`, correcta: true },
            { id: 'mitad', texto: `${f(d0 / 2, 1)} cm detrás, de ${f(h, 0)} cm`, error: 'EP-MITAD', siFuera: 'La imagen no está a mitad de camino: está a la misma distancia.' },
            { id: 'en', texto: `En el espejo, de ${f(h / 2, 1)} cm`, error: 'EP-FIJA', siFuera: 'La imagen parece pegada al vidrio, pero está detrás y del mismo tamaño.' },
          ],
          solucion: { texto: 'Misma distancia detrás, mismo tamaño.', ecuacion: [dI, ` = ${f(d0, 0)} cm`], dibujo: plano(d0, h) },
        };
      },
    },
  };

  // ---------- Idea 4: espejo cóncavo y la ecuación de espejos ----------
  // Cambia: la distancia del objeto · Permanece: f = 8 cm y el tamaño del objeto ·
  // Progresa: los tres rayos principales, uno por paso, hasta la imagen · Se reserva: el objeto dentro del foco (imagen virtual) ·
  // Debe verse: la imagen está en el cruce de los rayos, y la ecuación da ese mismo lugar.
  const FC = 8;
  const imgEsp = (fv, d0, h) => { const di = 1 / (1 / fv - 1 / d0); return { d: di, h: -h * di / d0 }; };
  const espejo = (fv, d0, h = 2, o = {}) => {
    // alcance 38 cm y alto 4 cm: el objeto de 2 cm ocupa media figura y la imagen virtual cabe detrás.
    const im = imgEsp(fv, d0, h);
    return { datos: { tipo: 'espejo', f: fv, alcance: o.alcance || 38, alto: o.alto || 4.4, colores: COL, objeto: { d: d0, h }, imagen: o.sinImg ? null : im, rayos: o.sinImg ? [] : ['paralelo', 'centro', 'foco'], rotulos: { o: 'objeto', i: o.sinImg ? undefined : 'imagen' } }, estado: {} };
  };
  const concavo = {
    id: 'espejo-concavo',
    titulo: 'Espejos curvos: 1/f',
    temas: ['Espejos esféricos'],
    pieza: 'fis-banco-optico',
    juega: {
      consigna: 'Un objeto se acerca y se aleja solo de un espejo cóncavo de f = 8 cm. Mira dónde se cruzan los rayos que rebotan.',
      voz: 'Acércalo al foco y mira el tamaño de la imagen.',
      controles: [{ id: 'd', etiqueta: 'dₒ', color: 'c-h', min: 12, max: 36, paso: 6, inicio: 24, unidad: 'cm', decimales: 0, auto: { velocidad: 5, modo: 'rebota' } }],
      dibujo: val => espejo(FC, val.d),
      lectura: val => { const im = imgEsp(FC, val.d, 2); return [dI, ` = ${f(im.d, 1)}\u00a0cm · m = ${f(-im.d / val.d, 2)}`]; },
      minimo: 3,
      arrastres: [{ id: 'objeto', etiqueta: 'punta del objeto', color: 'c-h', donde: val => puntaObjeto(espejo(FC, val.d).datos), mover: (pt, val) => ({ d: dDe(espejo(FC, val.d).datos, pt) }) }],
    },
    predice: {
      pregunta: 'Ahora el objeto está a 4 cm del mismo espejo cóncavo (f = 8 cm), más cerca que el foco. ¿Cómo es su imagen?',
      opciones: [
        { id: 'c', texto: 'Virtual, derecha y más grande, detrás del espejo', correcta: true },
        { id: 'nada', texto: 'No hay imagen: no se forma en una pantalla', error: 'OP-VIRTUAL', siFuera: 'En una pantalla no aparece, es cierto. Pero el ojo sí la ve: es virtual.' },
        { id: 'real', texto: 'Real e invertida, delante del espejo', error: 'OP-SIEMPRE-REAL', siFuera: 'Así es más allá del foco. Dentro del foco, los rayos reflejados se separan.' },
        { id: 'plano', texto: 'Igual que en un espejo plano', error: 'OP-PLANO', siFuera: 'Es derecha y virtual como en el plano, pero el espejo curvo la agranda.' },
      ],
      dibujo: espejo(FC, 4, 2, { sinImg: true }),
      revelar: espejo(FC, 4, 2),
      coincide: 'Coincide: así funcionan los espejos de aumento para maquillarse o afeitarse.',
    },
    mira: {
      datos: espejo(FC, 24).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'El rayo paralelo al eje rebota pasando por el foco.', ecuacion: [fF, ' = 8 cm'] },
        { estado: { paso: 2 }, texto: 'El que llega al vértice rebota simétrico respecto del eje.', ecuacion: [dO, ' = 24 cm'] },
        { estado: { paso: 3 }, texto: 'El que pasa por el foco vuelve paralelo. Se cruzan en la imagen.', ecuacion: [{ frac: ['1', fF] }, ' = ', { frac: ['1', dO] }, ' + ', { frac: ['1', dI] }] },
        { estado: { paso: 3 }, texto: 'Imagen real a 12 cm: invertida y de la mitad del tamaño.', ecuacion: [dI, ' = 12 cm', '   ·   ', 'm = −', { frac: ['12', '24'] }, ' = −0,5'] },
      ],
    },
    regla: {
      texto: 'En un espejo esférico, objeto, imagen y foco cumplen la ecuación de espejos; el aumento compara tamaños.',
      ecuacion: [{ frac: ['1', fF] }, ' = ', { frac: ['1', dO] }, ' + ', { frac: ['1', dI] }, '   ·   ', { llave: ['m'], nota: 'aumento' }, ' = −', { frac: [dI, dO] }, '   ·   ', fF, ' = R/2'],
      condicion: 'rayos cerca del eje. dᵢ > 0: real, delante; dᵢ < 0: virtual, detrás. Cóncavo f > 0, convexo f < 0.',
    },
    ahoraTu: {
      pieza: 'fis-banco-optico',
      generar(s) {
        const r = azar(s), conv = s % 3 === 2, fv = (conv ? -1 : 1) * r.de([6, 10, 12, 15, 20]);
        let d0 = r.de([5, 10, 15, 20, 30, 60]);
        if (Math.abs(d0 - fv) < 1e-9) d0 += 5;
        const im = imgEsp(fv, d0, 2), di = im.d;
        const fmt = x => `${f(Math.abs(x), 1)} cm, ${x > 0 ? 'real' : 'virtual'}`;
        return {
          pregunta: [`Un objeto está a `, dO, ` = ${f(d0, 0)} cm de un espejo ${conv ? 'convexo' : 'cóncavo'} con |`, fF, `| = ${f(Math.abs(fv), 0)} cm. ¿Dónde se forma su imagen?`],
          dibujo: espejo(fv, d0, 2, { sinImg: true, alcance: Math.max(20, d0 * 1.15), alto: 4.4 }),
          opciones: opciones(di, [
            { id: 'signo', valor: 1 / (1 / fv + 1 / d0), error: 'OP-SIGNO', siFuera: 'Eso suma 1/f y 1/dₒ; hay que restar 1/dₒ de 1/f.' },
            { id: 'resta', valor: d0 - fv, error: 'OP-RESTA', siFuera: 'Las distancias no se restan: se restan sus inversas.' },
            { id: 'fsigno', valor: 1 / (-1 / fv - 1 / d0), error: 'OP-SIGNO', siFuera: 'Eso usa el signo de f al revés.' },
            { id: 'mitad', valor: d0 / 2, error: 'OP-MITAD', siFuera: 'Eso divide dₒ entre 2: confunde f con R.' },
          ], fmt),
          solucion: { texto: 'Se despeja 1/dᵢ = 1/f − 1/dₒ.', ecuacion: [{ frac: ['1', dI] }, ` = ${f(1 / fv, 4)} − ${f(1 / d0, 4)} → `, dI, ` = ${f(di, 1)} cm`], dibujo: espejo(fv, d0, 2, { alcance: Math.max(20, d0 * 1.15, Math.abs(im.d) * (im.d < 0 ? 1.85 : 1.15)), alto: Math.max(4.4, Math.abs(im.h) * 1.2) }) },
        };
      },
    },
  };

  // ---------- Idea 5: lentes delgadas ----------
  // Cambia: la distancia del objeto a una lente de f = 10 cm · Permanece: f y el tamaño del objeto ·
  // Progresa: rayos principales e imagen · Se reserva: tapar media lente (la imagen sigue entera, más tenue) ·
  // Debe verse: todos los rayos de la punta llegan a la punta de la imagen; cada uno no lleva un pedazo.
  const FL = 10;
  const lente = (fv, d0, h = 3, o = {}) => {
    const im = imgEsp(fv, d0, h);
    return { datos: { tipo: 'lente', f: fv, alcance: o.alcance || 40, alto: o.alto || 6, colores: COL, objeto: { d: d0, h }, imagen: o.sinImg ? null : im, rayos: o.sinImg || o.tapa ? [] : (fv > 0 ? ['paralelo', 'centro', 'foco'] : ['paralelo', 'centro']), tapa: !!o.tapa, rotulos: { o: 'objeto', i: o.sinImg ? undefined : 'imagen' } }, estado: {} };
  };
  const lenteIdea = {
    id: 'lente-delgada',
    titulo: 'Lentes: todos llegan juntos',
    temas: ['Lentes delgadas'],
    pieza: 'fis-banco-optico',
    juega: {
      consigna: 'Un objeto se acerca y se aleja solo de una lente convergente de f = 10 cm. Mira dónde se cruzan los rayos al otro lado.',
      voz: 'Mira qué pasa con la imagen al acercar el objeto al foco.',
      controles: [{ id: 'd', etiqueta: 'dₒ', color: 'c-h', min: 15, max: 40, paso: 5, inicio: 30, unidad: 'cm', decimales: 0, auto: { velocidad: 5, modo: 'rebota' } }],
      dibujo: val => lente(FL, val.d),
      lectura: val => { const im = imgEsp(FL, val.d, 3); return [dI, ` = ${f(im.d, 1)}\u00a0cm · m = ${f(-im.d / val.d, 2)}`]; },
      minimo: 3,
      arrastres: [{ id: 'objeto', etiqueta: 'punta del objeto', color: 'c-h', donde: val => puntaObjeto(lente(FL, val.d).datos), mover: (pt, val) => ({ d: dDe(lente(FL, val.d).datos, pt) }) }],
    },
    predice: {
      pregunta: 'Con el objeto a 25 cm, tapas con un cartón la mitad de arriba de la lente. ¿Qué pasa con la imagen en la pantalla?',
      opciones: [
        { id: 'c', texto: 'Se ve entera, pero más tenue', correcta: true },
        { id: 'mitad', texto: 'Desaparece la mitad de la imagen', error: 'OPT-E1', siFuera: 'Así sería si cada rayo llevara un pedazo. Cada punto manda luz por toda la lente.' }, // Mesa (1 dic, delegado): recodificado OP-MITAD → OPT-E1 (E1 del catálogo de óptica, documentado).
        { id: 'nada', texto: 'Desaparece toda la imagen', error: 'OP-VIRTUAL', siFuera: 'Sin lente no habría imagen. Media lente todavía junta los rayos.' },
        { id: 'igual', texto: 'No cambia nada', error: 'OP-MITAD', siFuera: 'La forma no cambia, es cierto. Pero llega la mitad de la luz.' },
      ],
      dibujo: lente(FL, 25, 3, { sinImg: true }),
      revelar: lente(FL, 25, 3, { tapa: true }),
      coincide: 'Coincide: los rayos que pasan por la mitad de abajo también llegan a la punta de la imagen.',
    },
    mira: {
      datos: lente(FL, 30).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'El rayo paralelo al eje sale pasando por el foco del otro lado.', ecuacion: [fF, ' = 10 cm'] },
        { estado: { paso: 2 }, texto: 'El que pasa por el centro de la lente sigue recto.', ecuacion: [dO, ' = 30 cm'] },
        { estado: { paso: 3 }, texto: 'El que pasa por el primer foco sale paralelo. Se cruzan en la imagen.', ecuacion: [{ frac: ['1', dI] }, ' = ', { frac: ['1', '10'] }, ' − ', { frac: ['1', '30'] }, ' → ', dI, ' = 15 cm'] },
        { estado: { paso: 3 }, texto: 'Es real, invertida y de la mitad del tamaño.', ecuacion: ['m = −', { frac: ['15', '30'] }, ' = −0,5'] },
      ],
    },
    regla: {
      texto: 'En una lente delgada, objeto, imagen y foco cumplen la misma ecuación que los espejos. Todos los rayos de un punto llegan al mismo punto de la imagen.',
      ecuacion: [{ frac: ['1', fF] }, ' = ', { frac: ['1', dO] }, ' + ', { frac: ['1', dI] }, '   ·   ', { llave: ['m'], nota: 'aumento' }, ' = −', { frac: [dI, dO] }],
      condicion: 'lente delgada y rayos cerca del eje. Convergente f > 0; divergente f < 0. dᵢ < 0: imagen virtual, del lado del objeto.',
    },
    ahoraTu: {
      pieza: 'fis-banco-optico',
      generar(s) {
        const r = azar(s), div = s % 3 === 2, fv = (div ? -1 : 1) * r.de([5, 10, 12, 20]);
        let d0 = r.de([4, 8, 15, 20, 30, 60]);
        if (Math.abs(d0 - fv) < 1e-9) d0 += 2;
        const im = imgEsp(fv, d0, 3), di = im.d, pide = s % 2 ? 'm' : 'd';
        if (pide === 'm') {
          const m = -di / d0;
          return {
            pregunta: [`Una lente ${div ? 'divergente' : 'convergente'} con |`, fF, `| = ${f(Math.abs(fv), 0)} cm tiene un objeto a `, dO, ` = ${f(d0, 0)} cm. Su imagen está a `, dI, ` = ${f(di, 1)} cm. ¿Cuánto vale el aumento?`],
            opciones: opciones(m, [
              { id: 'signo', valor: di / d0, error: 'OP-SIGNO', siFuera: 'Ese es el tamaño relativo, pero el signo dice si se invierte: m = −dᵢ/dₒ.' },
              { id: 'inv', valor: -d0 / di, error: 'OP-SIGNO', siFuera: 'Eso divide al revés: es dᵢ sobre dₒ.' },
              { id: 'f', valor: -fv / d0, error: 'OP-RESTA', siFuera: 'Eso usa f en vez de la distancia de la imagen.' },
            ], x => f(x, 2)),
            solucion: { texto: 'Imagen sobre objeto, con signo menos.', ecuacion: [`m = −(${f(di, 1)}) / ${f(d0, 0)} = ${f(m, 2)}`] },
          };
        }
        const fmt = x => `${f(Math.abs(x), 1)} cm, ${x > 0 ? 'real' : 'virtual'}`;
        return {
          pregunta: [`Un objeto está a `, dO, ` = ${f(d0, 0)} cm de una lente ${div ? 'divergente' : 'convergente'} con |`, fF, `| = ${f(Math.abs(fv), 0)} cm. ¿Dónde se forma su imagen?`],
          dibujo: lente(fv, d0, 3, { sinImg: true, alcance: Math.max(20, d0 * 1.15) }),
          opciones: opciones(di, [
            { id: 'signo', valor: 1 / (1 / fv + 1 / d0), error: 'OP-SIGNO', siFuera: 'Eso suma 1/f y 1/dₒ; hay que restar.' },
            { id: 'resta', valor: d0 - fv, error: 'OP-RESTA', siFuera: 'Las distancias no se restan: se restan sus inversas.' },
            { id: 'fsigno', valor: 1 / (-1 / fv - 1 / d0), error: 'OP-SIGNO', siFuera: 'Eso usa el signo de f al revés.' },
          ], fmt),
          solucion: { texto: 'Se despeja 1/dᵢ = 1/f − 1/dₒ.', ecuacion: [dI, ` = ${f(di, 1)} cm`], dibujo: lente(fv, d0, 3, { alcance: Math.max(20, d0 * 1.15, Math.abs(im.d) * 1.15), alto: Math.max(6, Math.abs(im.h) * 1.2) }) },
        };
      },
    },
  };

  // ---------- Idea 6: fabricante y potencia ----------
  // Cambia: el radio de las caras y el índice del vidrio · Permanece: la lente biconvexa simétrica y el haz paralelo ·
  // Progresa: el punto donde el haz converge (F) · Se reserva: la lente bajo el agua (f se alarga) ·
  // Debe verse: más curvatura o más índice acercan el foco; la potencia en dioptrías usa f en metros.
  const fFab = (n, R, nm = 1) => 1 / ((n / nm - 1) * (2 / R));
  const haz = (fv, R, alc = 40) => ({ datos: { tipo: 'lente', f: fv, alcance: alc, alto: 6, colores: COL, haz: [4, 2, -2, -4], grosor: Math.min(1, 10 / R), rotulos: { f: `f = ${f(fv, 1)} cm` } }, estado: {} });
  const fab = {
    id: 'fabricante',
    titulo: 'Curvatura, índice y dioptrías',
    temas: ['Ecuación del fabricante y potencia de una lente'],
    pieza: 'fis-banco-optico',
    juega: {
      consigna: 'Un haz paralelo atraviesa una lente biconvexa en el aire. El radio de sus caras cambia solo: mira el foco. Cambia el índice del vidrio.',
      voz: 'Mira dónde se juntan los rayos cuando la lente se curva más.',
      controles: [
        { id: 'R', etiqueta: 'R', min: 10, max: 40, paso: 10, inicio: 20, unidad: 'cm', decimales: 0, auto: { velocidad: 8, modo: 'rebota' } },
        { id: 'n', etiqueta: 'n', min: 1.4, max: 1.8, paso: 0.1, inicio: 1.5, unidad: '', decimales: 1 },
      ],
      dibujo: val => haz(fFab(val.n, val.R), val.R, 45),
      lectura: val => { const fv = fFab(val.n, val.R); return [fF, ` = ${f(fv, 1)}\u00a0cm · P = ${f(100 / fv, 1)}\u00a0D`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Una lupa de vidrio (n = 1,5) tiene ', fF, ' = 10 cm en el aire. La sumerges en agua (n = 1,33). ¿Qué pasa con su distancia focal?'],
      opciones: [
        { id: 'c', texto: `Se alarga: unos ${f(10 * 0.5 / (1.5 / 1.33 - 1), 0)} cm`, correcta: true },
        { id: 'igual', texto: 'Sigue en 10 cm', error: 'FAB-AIRE', siFuera: 'Sería cierto si f dependiera solo de la forma. También depende del medio que la rodea.' },
        { id: 'corta', texto: `Se acorta: unos ${f(10 / 1.33, 1)} cm`, error: 'FAB-INVERSA', siFuera: 'Dividir entre 1,33 acorta. Pero el agua se parece más al vidrio: la lente desvía menos.' },
        { id: 'div', texto: 'Se vuelve divergente', error: 'FAB-DIVERGE', siFuera: 'Eso pasaría si el agua tuviera más índice que el vidrio.' },
      ],
      dibujo: haz(10, 10, 45),
      revelar: { datos: Object.assign(haz(10 * 0.5 / (1.5 / 1.33 - 1), 10, 45).datos, { alcance: 45 }), estado: {} },
      coincide: 'Coincide: con un índice relativo menor, la lente desvía menos y el foco se va más lejos.',
    },
    mira: {
      datos: haz(20, 20, 45).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'Vidrio de n = 1,5 con caras de radio 20 cm, en el aire.', ecuacion: [{ sub: ['R', '1'] }, ' = 20 cm', '   ·   ', { sub: ['R', '2'] }, ' = −20 cm'] },
        { estado: { paso: 1 }, texto: 'La ecuación del fabricante da el foco.', ecuacion: [{ frac: ['1', fF] }, ' = (1,5 − 1)(', { frac: ['1', '20'] }, ' + ', { frac: ['1', '20'] }, ') = ', { frac: ['1', '20'] }] },
        { estado: { paso: 1 }, texto: 'La potencia de la lente usa f en metros: 0,2 m.', ecuacion: ['P = ', { frac: ['1', '0,2 m'] }, ' = 5 D'] },
      ],
    },
    regla: {
      texto: 'La distancia focal sale del índice y de los radios de las caras. La potencia de una lente es la inversa de f, en dioptrías.',
      ecuacion: [{ frac: ['1', fF] }, ' = ', { llave: ['(n − 1)'], nota: 'el vidrio' }, '(', { frac: ['1', { sub: ['R', '1'] }] }, ' − ', { frac: ['1', { sub: ['R', '2'] }] }, ')', '   ·   ', { llave: ['P'], nota: 'dioptrías' }, ' = ', { frac: ['1', fF] }],
      condicion: 'lente delgada en el aire (en otro medio, n es el índice relativo). f en metros para P en dioptrías.',
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        if (s % 2 === 0) {
          const fc = r.de([10, 20, 25, 40, 50, -25, -50]), P = 100 / fc;
          return {
            pregunta: ['Una lente tiene ', fF, ` = ${f(fc, 0)} cm. ¿Cuál es la potencia de la lente?`],
            opciones: opciones(P, [
              { id: 'cm', valor: 1 / fc, error: 'P-CM', siFuera: 'Eso usa f en centímetros; la dioptría pide metros.' },
              { id: 'inv', valor: fc / 100, error: 'P-INVERSA', siFuera: 'Ese es f en metros; la potencia de la lente es su inversa.' },
              { id: 'signo', valor: -P, error: 'OP-SIGNO', siFuera: 'El signo de P sigue al de f: convergente positiva.' },
            ], x => `${f(x, 2)} D`),
            solucion: { texto: 'Inversa de f en metros.', ecuacion: [`P = 1 / ${f(fc / 100, 2)} m = ${f(P, 2)} D`] },
          };
        }
        const n = r.de([1.4, 1.5, 1.6, 1.8]), R = r.de([10, 15, 20, 30, 40]), fv = fFab(n, R);
        return {
          pregunta: [`Una lente biconvexa simétrica de vidrio (n = ${f(n, 1)}) tiene caras de radio ${f(R, 0)} cm. ¿Cuánto vale `, fF, ' en el aire?'],
          dibujo: haz(fv, R, Math.max(30, fv * 1.3)),
          opciones: opciones(fv, [
            { id: 'una', valor: 1 / ((n - 1) / R), error: 'FAB-AIRE', siFuera: 'Eso cuenta una sola cara; la luz se desvía en las dos.' },
            { id: 'sin-1', valor: 1 / (n * 2 / R), error: 'FAB-INVERSA', siFuera: 'Eso usa n en vez de n − 1.' },
            { id: 'resta', valor: R / 2, error: 'OP-MITAD', siFuera: 'R/2 vale para espejos; en lentes manda el vidrio.' },
          ], x => `${f(x, 1)} cm`, x => x > 0),
          solucion: { texto: 'Con R₂ = −R₁ las dos caras suman.', ecuacion: [{ frac: ['1', fF] }, ` = (${f(n - 1, 1)})(2 / ${f(R, 0)}) → `, fF, ` = ${f(fv, 1)} cm`] },
        };
      },
    },
  };

  // Mesas del laboratorio.
  const MEDIOS_LAB = { aire: 1, agua: 1.33, vidrio: 1.5, diamante: 2.42 };
  // El menor ángulo crítico entre todas las parejas de medios de la mesa (para el reto del extremo).
  const N_LAB = Object.values(MEDIOS_LAB);
  const CRIT_MIN = Math.min(...N_LAB.flatMap(na => N_LAB.filter(nb => nb < na).map(nb => grad(Math.asin(nb / na)))));
  // Aumento de la imagen del banco (null si el objeto está en el foco).
  const aumentoBanco = val => (Math.abs(val.d - fDe(val)) < 1e-9 ? null : -imgEsp(fDe(val), val.d, val.h).d / val.d);
  const frontera = val => {
    const na = MEDIOS_LAB[val.m1], nb = MEDIOS_LAB[val.m2], b = refracta(na, nb, val.a);
    const c = na > nb ? grad(Math.asin(nb / na)) : null;
    return { datos: { n1: na, n2: nb, nombre1: val.m1, nombre2: val.m2, t1: val.a, t2: b, reflejado: true, critico: c,
      rotulos: { t1: `θ₁ = ${f(val.a, 0)}°`, t2: b === null ? undefined : `θ₂ = ${f(b, 1)}°` } }, estado: {} };
  };
  const fDe = val => (val.e.endsWith('-') ? -1 : 1) * val.f;   // f con signo: divergente o convexo, negativa
  const bancoLibre = val => {
    const lenteSi = val.e.startsWith('lente'), fv = fDe(val);
    const enFoco = Math.abs(val.d - fv) < 1e-9;
    let im = enFoco ? null : imgEsp(fv, val.d, val.h);
    const rayos = fv > 0 ? ['paralelo', 'centro', 'foco'] : ['paralelo', 'centro'];
    const datos = { tipo: lenteSi ? 'lente' : 'espejo', f: fv, alcance: 40, alto: 6, colores: COL, objeto: { d: val.d, h: val.h }, imagen: null, rayos: enFoco ? rayos.filter(r => r !== 'foco') : rayos, rotulos: { o: 'objeto' } };
    // La imagen se dibuja solo si cae dentro de la figura (cerca del foco se va lejos y crece); la lectura la da igual.
    const g = BANCO().geometria(datos), xi = im && (lenteSi ? im.d : -im.d);
    if (im && xi >= g.xmin && xi <= g.xmax && Math.abs(im.h) <= datos.alto) Object.assign(datos, { imagen: im, rotulos: { o: 'objeto', i: 'imagen' } });
    else im = null;
    return { datos, estado: {} };
  };

  // Mesa 3.0 (17 dic 2026): «La vela y sus imágenes». Nueve casos con la misma vela: espejo plano, dos espejos en
  // ángulo, espejo cóncavo (con la vela lejos y dentro del foco), retrovisor, lupa, proyector, lente divergente y pecera.
  // Todo lo calcula nucleo/optica3d.js (1/f = 1/dₒ + 1/dᵢ, m = −dᵢ/dₒ; imágenes de dos espejos reflejando; Snell en el
  // agua); el control t es el camino de la luz desde la llama (se mueve solo); los retos miran la imagen, no t.
  const thS = { v: 'c-f', t: 'θ' };
  const escDe = v => O3.escena({ caso: v.caso, o: v.o, f: v.f, th: Number(v.th) });
  const cm = x => `${f(x, Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 1)} cm`;
  const vela = v => {
    const e = escDe(v), g = e.img;
    const rotulos = { dO: `dₒ = ${cm(e.o)}` };
    if (e.elem === 'dos') Object.assign(rotulos, { th: `θ = ${e.th}°`, n: `${e.n} imágenes` });
    else if (e.elem === 'agua') Object.assign(rotulos, { dI: `se ve a ${cm(-g.i)}`, img: 'aquí la ves' });
    else if (!g.enFoco) Object.assign(rotulos, { dI: `dᵢ = ${cm(g.i)}`, img: g.real ? 'imagen real' : 'imagen virtual' });
    if (O3.CURVOS.includes(e.elem)) rotulos.F = 'F';
    if (!g.enFoco && !e.cabe) rotulos.lejos = 'La imagen queda muy lejos';
    const lugar = e.elem === 'dos' ? `${e.n} imágenes, una en cada cuña de ${e.th}°` : e.elem === 'agua' ? `la moneda a ${cm(e.o)} de profundidad se ve a ${cm(-g.i)}`
      : g.enFoco ? 'la vela está en el foco: los rayos salen paralelos y no hay imagen' : `la imagen queda a dᵢ = ${cm(g.i)}, ${e.texto}`;
    return { datos: { esc: e, av: O3.avance(e, v.t), marco: O3.encuadre(e.caso), rotulos, t: v.t,
      alt: `${e.nombre} en 3D, con la vela a ${cm(e.o)}${e.f ? ` y f = ${cm(e.f)}` : ''}: ${lugar}.` }, estado: {} };
  };
  const lecturaVela = v => {
    const e = escDe(v), g = e.img;
    if (e.elem === 'dos') return [thS, ` = ${e.th}°: 360/${e.th} − 1 = ${e.n} imágenes`];
    if (e.elem === 'agua') return [`Se ve a ${cm(-g.i)} de profundidad, no a ${cm(e.o)}`];
    if (g.enFoco) return ['En el foco: rayos paralelos, no hay imagen'];
    if (e.elem === 'plano') return [dI, ` = ${cm(g.i)}: detrás, igual de lejos y de alto`];
    return [dI, ` = ${cm(g.i)}, m = ${f(g.m, 2)}: ${g.real ? 'real' : 'virtual'}, ${g.derecha ? 'derecha' : 'invertida'}`];
  };
  const imgDe = v => escDe(v).img;
  // Lo que la mesa hace en la página (j.montar de app/teoria.js): al elegir otro caso, dₒ, f y θ toman los valores de ese
  // caso; al cambiar el caso, dₒ, f o θ, la luz vuelve a salir de la llama (t = 0) y la animación sigue. Con movimiento
  // reducido, todo formado (t = 100).
  function montarVela(controles, o) {
    const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
    if (!raiz || typeof window === 'undefined') return;
    const v = o.valores, quieto = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const claveDe = () => `${v.caso},${v.o},${v.f},${v.th}`;
    let clave = claveDe(), casoAntes = v.caso;
    const empezar = extra => {
      o.pintar(Object.assign({ t: quieto() ? 100 : 0 }, extra));
      const seguir = controles.querySelector('.te-play[aria-pressed="true"]');
      if (seguir && !quieto()) seguir.click();
    };
    // deCaso: el toque fue en el control «Caso». «Muéstrame», «Volver al inicio» y un caso guardado traen sus propios
    // dₒ, f y θ: ahí no se ponen los valores de partida del caso (si no, «Muéstrame» terminaba mostrando otra cosa).
    const revisar = deCaso => {
      if (!controles.isConnected) { soltar(); return; }
      const extra = {};
      if (v.caso !== casoAntes && deCaso) {
        const c = O3.CASOS[v.caso];
        extra.o = c.o; if (c.f) extra.f = c.f; if (c.th) extra.th = String(c.th);
      }
      casoAntes = v.caso;
      if (Object.keys(extra).length || claveDe() !== clave) { empezar(extra); clave = claveDe(); }
    };
    const alCambiar = ev => { const deCaso = !!(ev && ev.target && ev.target.closest && ev.target.closest('[data-c="caso"]')); setTimeout(() => revisar(deCaso), 0); };
    function soltar() { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); }
    raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
    if (quieto()) o.pintar({ t: 100 });
  }

  return {
    unidad: 'fisica.optica-geometrica',
    version: '0.1.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/fis-interfaz.js', '/nucleo/kit/piezas/fis-banco-optico.js', '/nucleo/optica3d.js', '/nucleo/kit/piezas/fis-optica-3d.js'],
    // Glosario del tema (docs/teoria.md, 4d). Reflexión viene de ondas mecánicas; índice de refracción, de ondas
    // electromagnéticas. «Foco» no se define: en el curso también es la bombilla de los circuitos.
    glosario: [
      { termino: 'refracción', def: 'Cambio de dirección de la luz al pasar de un medio a otro, porque cambia su rapidez.',
        ejemplo: 'Un lápiz dentro de un vaso con agua parece quebrado.', ver: ['ley de Snell', 'índice de refracción'] },
      { termino: 'ley de Snell', def: 'Al cambiar de medio, n₁ sen θ₁ = n₂ sen θ₂, con los ángulos medidos desde la recta normal.',
        ejemplo: 'Del aire al vidrio (n = 1,5) a 30°: sen θ₂ = 1/3, θ₂ ≈ 19,5°.', ver: ['refracción', 'recta normal'] },
      { termino: 'recta normal', def: 'Línea perpendicular a la superficie en el punto donde llega el rayo. Desde ella se miden los ángulos.',
        formas: ['recta normal', 'rectas normales'], ver: ['ángulo de incidencia'] },
      { termino: 'ángulo de incidencia', simbolo: 'θ₁', def: 'Ángulo entre el rayo que llega a la superficie y la recta normal.',
        formas: ['ángulo de incidencia', 'ángulos de incidencia'], ver: ['recta normal', 'ley de Snell'] },
      { termino: 'reflexión total', def: 'Si la luz va hacia un medio de menor índice y pasa el ángulo crítico, no sale: rebota toda.',
        ejemplo: 'Así viaja la luz dentro de una fibra óptica.', ver: ['ángulo crítico'] },
      { termino: 'ángulo crítico', simbolo: 'θc', def: 'Ángulo de llegada con el que el rayo sale rasante, a 90°. Pasado ese ángulo, ya no sale.',
        formas: ['ángulo crítico', 'ángulos críticos', 'ángulo límite'], ejemplo: 'Del vidrio al aire: sen θc = 1/1,5, θc ≈ 41,8°.', ver: ['reflexión total'] },
      { termino: 'espejo plano', def: 'Superficie lisa y plana que refleja la luz. Da una imagen derecha, del mismo tamaño y detrás.',
        formas: ['espejo plano', 'espejos planos'], ejemplo: 'Vela a 6 cm delante: su imagen queda 6 cm detrás.', ver: ['imagen virtual'] },
      { termino: 'espejo cóncavo', def: 'Espejo curvo hacia adentro, como el interior de una cuchara. Junta los rayos paralelos.',
        formas: ['espejo cóncavo', 'espejos cóncavos'], ejemplo: 'f = 8 cm y objeto a 24 cm: imagen real a 12 cm.', ver: ['espejo convexo', 'distancia focal'] },
      { termino: 'espejo convexo', def: 'Espejo curvo hacia afuera, como el dorso de una cuchara. Separa los rayos y achica la imagen.',
        formas: ['espejo convexo', 'espejos convexos'], ejemplo: 'Los de las esquinas de las tiendas, que muestran todo el local.', ver: ['espejo cóncavo'] },
      { termino: 'distancia focal', simbolo: 'f', medida: 'cm', def: 'Distancia del espejo o de la lente a su foco. Positiva si junta los rayos; negativa si los separa.',
        formas: ['distancia focal', 'distancias focales'], ejemplo: 'Una lente de 5 D tiene f = 0,2 m = 20 cm.', ver: ['potencia de una lente'] },
      { termino: 'imagen real', def: 'Imagen donde los rayos sí se juntan: se puede recoger en una pantalla.',
        formas: ['imagen real', 'imágenes reales'], ejemplo: 'La de un proyector sobre la pared.', ver: ['imagen virtual'] },
      { termino: 'imagen virtual', def: 'Imagen donde los rayos solo parecen juntarse: se ve, pero no se puede recoger en una pantalla.',
        formas: ['imagen virtual', 'imágenes virtuales'], ejemplo: 'La de tu cara en un espejo plano.', ver: ['imagen real'] },
      { termino: 'aumento', simbolo: 'm', def: 'Tamaño de la imagen entre tamaño del objeto. Es negativo si la imagen sale invertida.',
        ejemplo: 'dₒ = 30 cm, dᵢ = 15 cm: m = −0,5, invertida y de la mitad.', ver: ['imagen real'] },
      { termino: 'lente convergente', def: 'Lente más gruesa en el centro que junta los rayos paralelos. Su f es positiva.',
        formas: ['lente convergente', 'lentes convergentes'], ejemplo: 'Una lupa.', ver: ['lente divergente', 'distancia focal'] },
      { termino: 'lente divergente', def: 'Lente más delgada en el centro que separa los rayos paralelos. Su f es negativa.',
        formas: ['lente divergente', 'lentes divergentes'], ejemplo: 'Los lentes para la miopía.', ver: ['lente convergente'] },
      { termino: 'ecuación del fabricante', def: 'Da la distancia focal de una lente a partir de su índice y de los radios de sus caras.',
        ejemplo: 'n = 1,5 y radios de 20 cm: 1/f = 0,5 · 2/20, f = 20 cm.', ver: ['distancia focal'] },
      { termino: 'potencia de una lente', simbolo: 'P', medida: 'D', def: 'Inversa de la distancia focal medida en metros. Dice cuánto desvía la luz la lente.',
        formas: ['potencia de una lente', 'potencia de la lente'], ejemplo: 'f = 0,2 m: P = 5 D.', ver: ['dioptría'] },
      { termino: 'dioptría', simbolo: 'D', def: 'Unidad de la potencia de una lente: la de una lente con su foco a un metro.',
        formas: ['dioptría', 'dioptrías'], ejemplo: 'f = 50 cm: 2 D.', ver: ['potencia de una lente'] },
    ],
    // Laboratorio: la frontera con los dos medios a elegir (entra, sale o queda atrapada en una sola mesa), el banco
    // con los cuatro elementos y el objeto que se arrastra en las dos direcciones, y el fabricante de la idea 6.
    laboratorio: [
      {
        // Mesa 3.0 (17 dic 2026): exploración libre, sin predicciones. Todo lo calcula nucleo/optica3d.js.
        id: 'vela-imagenes', titulo: 'La vela y sus imágenes', pieza: 'fis-optica-3d',
        consigna: 'Elige un caso y mira cómo viaja la luz de la vela. Acerca o aleja la vela; gira para ver los rayos.',
        controles: [
          { id: 'caso', etiqueta: 'Caso', inicio: 'proyector', opciones: O3.ORDEN.map(k => ({ valor: k, texto: O3.CASOS[k].nombre })) },
          { id: 'o', etiqueta: 'dₒ', color: 'c-h', min: 5, max: 40, paso: 1, inicio: 15, unidad: 'cm', decimales: 0 },
          { id: 'f', etiqueta: '|f|', color: 'c-i', min: 5, max: 20, paso: 5, inicio: 10, unidad: 'cm', decimales: 0 },
          { id: 'th', etiqueta: 'θ entre espejos', color: 'c-f', inicio: '60', opciones: ['120', '90', '72', '60', '45', '30'].map(k => ({ valor: k, texto: `${k}°` })) },
          { id: 't', etiqueta: 'Luz', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 20 } },
        ],
        dibujo: vela,
        lectura: lecturaVela,
        montar: montarVela,
        invitaciones: [
          { texto: 'Consigue una imagen real del mismo tamaño que la vela.', logrado: v => { const g = imgDe(v); return !g.enFoco && Math.abs(g.m + 1) < 1e-9; },
            bien: 'La vela a 2f: la imagen también a 2f, invertida y del mismo alto.', pista: 'Con la lente convergente o el espejo cóncavo, pon dₒ en el doble de f.',
            testigo: [{ caso: 'proyector', o: 20, f: 10, th: '60', t: 100 }] },
          { texto: 'Proyecta en la pantalla una imagen al menos tres veces más alta que la vela.', logrado: v => { const e = escDe(v); return e.img.real && e.cabe && e.img.m <= -3 + 1e-9; },
            bien: 'Cerca del foco, la imagen se va lejos y crece: así amplía un proyector.', pista: 'Usa una lente con f grande y acerca la vela al foco sin llegar.',
            testigo: [{ caso: 'proyector', o: 20, f: 15, th: '60', t: 100 }] },
          { texto: 'Pon la vela justo en el foco y mira los rayos salir paralelos.', logrado: v => imgDe(v).enFoco === true,
            bien: 'Los rayos no se juntan ni parecen salir de un punto: no hay imagen.', pista: 'Pon dₒ igual a |f| con la lente convergente o el espejo cóncavo.',
            testigo: [{ caso: 'concavo', o: 10, f: 10, th: '60', t: 100 }] },
          { texto: 'Con dos espejos, consigue ver siete imágenes de la vela.', logrado: v => escDe(v).elem === 'dos' && escDe(v).n === 7,
            bien: 'Con 45°, la vuelta tiene 8 cuñas: la vela y 7 imágenes.', pista: 'Elige «Dos espejos» y cierra el ángulo.',
            testigo: [{ caso: 'dos', o: 12, f: 10, th: '45', t: 100 }] },
          { texto: 'En la pecera, haz que la moneda parezca subir 8 cm o más.', logrado: v => { const e = escDe(v); return e.elem === 'agua' && e.o + e.img.i >= 8 - 1e-9; },
            bien: 'Siempre se ve a 3/4 de su hondura: más honda, más sube.', pista: 'Elige la pecera y baja más la moneda.',
            testigo: [{ caso: 'pecera', o: 33, f: 10, th: '60', t: 100 }] },
          { texto: 'Guarda dos imágenes virtuales derechas: una más grande y otra más pequeña.',
            logrado: (v, g) => { const tipoDe = x => { const i = imgDe(x); return i.enFoco || i.real ? '' : i.m > 1 + 1e-9 ? 'mayor' : i.m < 1 - 1e-9 ? 'menor' : ''; };
              return g.some(a => tipoDe(a) === 'mayor') && g.some(b => tipoDe(b) === 'menor'); },
            bien: 'La lupa agranda y el retrovisor achica: las dos son virtuales y derechas.', pista: 'Prueba la lupa y el retrovisor; guarda los dos.',
            testigo: [{ caso: 'lupa', o: 6, f: 10, th: '60', t: 100 }, { caso: 'retrovisor', o: 20, f: 10, th: '60', t: 100 }] },
        ],
      },
      {
        id: 'frontera-libre', titulo: 'Dos medios a elección', pieza: 'fis-interfaz',
        consigna: 'El rayo gira solo. Elige el medio de arriba y el de abajo. ¿En qué casos queda atrapado?',
        controles: [
          { id: 'a', etiqueta: 'θ₁', color: 'c-o', min: 0, max: 85, paso: 1, inicio: 50, unidad: '°', decimales: 0, auto: { velocidad: 15, modo: 'rebota' } },
          { id: 'm1', etiqueta: 'Arriba', inicio: 'vidrio', opciones: Object.keys(MEDIOS_LAB).map(k => ({ valor: k, texto: k })) },
          { id: 'm2', etiqueta: 'Abajo', opciones: Object.keys(MEDIOS_LAB).map(k => ({ valor: k, texto: k })) },
        ],
        dibujo: val => frontera(val),
        lectura: val => {
          const na = MEDIOS_LAB[val.m1], nb = MEDIOS_LAB[val.m2], b = refracta(na, nb, val.a);
          return b === null ? [t1, ` = ${f(val.a, 0)}°: reflexión total (`, tc, ` = ${f(grad(Math.asin(nb / na)), 1)}°)`] : [t1, ` = ${f(val.a, 0)}°: `, t2, ` = ${f(b, 1)}°`];
        },
        arrastres: [{ id: 'rayo', etiqueta: 'comienzo del rayo incidente', color: 'c-o', donde: val => manijaRayo(val.a), mover: pt => ({ a: anguloDe(pt) }) }],
        invitaciones: [
          { texto: 'Pon el rayo a menos de un grado del ángulo crítico, todavía saliendo.',
            logrado: val => { const c = frontera(val).datos.critico; return c !== null && refracta(MEDIOS_LAB[val.m1], MEDIOS_LAB[val.m2], val.a) !== null && c - val.a < 1; },
            bien: 'Casi en el ángulo crítico, el rayo sale pegado a la superficie.' },
          { texto: 'Con dos medios distintos, haz que el rayo cruce sin desviarse.',
            logrado: val => val.m1 !== val.m2 && refracta(MEDIOS_LAB[val.m1], MEDIOS_LAB[val.m2], val.a) === val.a,
            bien: 'Por la recta normal no se desvía. ¿Cambió su rapidez al entrar?' },
          { texto: 'Busca la pareja de medios con el ángulo crítico más pequeño.',
            logrado: val => { const c = frontera(val).datos.critico; return c !== null && c <= CRIT_MIN + 1e-9; },
            bien: 'Del diamante al aire, 24,4°: por eso el diamante atrapa tanta luz.' },
          { texto: 'Guarda dos casos con el mismo θ₁: en uno sale el rayo y en otro no.',
            logrado: (val, guardados) => {
              const sale = x => refracta(MEDIOS_LAB[x.m1], MEDIOS_LAB[x.m2], x.a) !== null;
              return guardados.some(g => g.a === val.a && sale(g) !== sale(val)) && guardados.some(g => g.a === val.a && g.m1 === val.m1 && g.m2 === val.m2);
            },
            bien: 'Mismo ángulo de incidencia: la pareja de medios decide la reflexión total.' },
        ],
      },
      {
        id: 'banco-libre', titulo: 'Lentes y espejos', pieza: 'fis-banco-optico',
        consigna: 'Elige lente o espejo, convergente o divergente. Arrastra la punta del objeto: cambia su distancia y su altura. Prueba ponerlo justo en el foco.',
        controles: [
          { id: 'e', etiqueta: 'Elemento', opciones: [{ valor: 'lente+', texto: 'lente convergente' }, { valor: 'lente-', texto: 'lente divergente' }, { valor: 'espejo+', texto: 'espejo cóncavo' }, { valor: 'espejo-', texto: 'espejo convexo' }] },
          { id: 'f', etiqueta: '|f|', color: 'c-i', min: 5, max: 15, paso: 5, inicio: 10, unidad: 'cm', decimales: 0 },
          { id: 'd', etiqueta: 'dₒ', color: 'c-h', min: 2, max: 36, paso: 1, inicio: 25, unidad: 'cm', decimales: 0 },
          { id: 'h', etiqueta: 'alto', min: 1, max: 4, paso: 0.5, inicio: 2, unidad: 'cm', decimales: 1 },
        ],
        dibujo: val => bancoLibre(val),
        lectura: val => {
          const fv = fDe(val);
          if (Math.abs(val.d - fv) < 1e-9) return [dO, ' = ', fF, `: los rayos salen paralelos`];
          const im = imgEsp(fv, val.d, val.h);
          return [dO, ` = ${f(val.d, 0)} cm: `, dI, ` = ${f(im.d, 1)} cm · m = ${f(-im.d / val.d, 2)}`];
        },
        arrastres: [{ id: 'objeto', etiqueta: 'punta del objeto (distancia y altura)', color: 'c-h',
          donde: val => puntaObjeto(bancoLibre(val).datos),
          mover: (pt, val) => ({ d: dDe(bancoLibre(val).datos, pt), h: hDe(bancoLibre(val).datos, pt) }) }],
        invitaciones: [
          { texto: 'Pon el objeto justo en el foco de una lente convergente.',
            logrado: val => val.e === 'lente+' && aumentoBanco(val) === null,
            bien: 'En el foco los rayos salen paralelos: no se forma imagen.' },
          { texto: 'Consigue una imagen virtual más grande que el objeto.',
            logrado: val => { const m = aumentoBanco(val); return m !== null && imgEsp(fDe(val), val.d, val.h).d < 0 && m > 1; },
            bien: 'Objeto dentro del foco de algo convergente: así trabaja una lupa.' },
          { texto: 'Logra una imagen real del mismo tamaño que el objeto.',
            logrado: val => { const m = aumentoBanco(val); return m !== null && Math.abs(m + 1) < 1e-9; },
            bien: 'Objeto a dos veces f: imagen invertida, del mismo tamaño, también a 2f.' },
          { texto: 'Guarda una lente y un espejo con el mismo f y el objeto igual.',
            logrado: (val, guardados) => aumentoBanco(val) !== null
              && guardados.some(g => g.e[0] !== val.e[0] && fDe(g) === fDe(val) && g.d === val.d && g.h === val.h)
              && guardados.some(g => g.e === val.e && g.f === val.f && g.d === val.d && g.h === val.h),
            bien: 'Mismo aumento con la misma ecuación. Cambia de qué lado queda la imagen.' },
        ],
      },
      Object.assign({ id: 'fabricante', titulo: 'Curvatura, índice y foco', pieza: 'fis-banco-optico', invitaciones: [
        { texto: 'Consigue una lente de 10 dioptrías.',
          logrado: val => Math.abs(100 / fFab(val.n, val.R) - 10) < 1e-6,
          bien: 'f = 10 cm: caras curvas y vidrio común ya hacen una lupa fuerte.' },
        { texto: 'Haz que el foco quede a 50 cm.',
          logrado: val => Math.abs(fFab(val.n, val.R) - 50) < 1e-6,
          bien: 'Solo 2 dioptrías: una lente casi plana desvía poco la luz.' },
        { texto: 'Busca la lente más potente que permite la mesa.',
          logrado: val => 100 / fFab(val.n, val.R) >= 100 / fFab(1.8, 10) - 1e-9,
          bien: 'Caras muy curvas y mucho índice: el foco se acerca a la lente.' },
        { texto: 'Guarda dos lentes distintas con la misma distancia focal.',
          logrado: (val, guardados) => guardados.some(g => (g.n !== val.n || g.R !== val.R) && Math.abs(fFab(g.n, g.R) - fFab(val.n, val.R)) < 1e-6)
            && guardados.some(g => g.n === val.n && g.R === val.R),
          bien: 'Más índice compensa caras menos curvas: f depende de los dos.' },
      ] }, fab.juega),
    ],
    historia: {
      texto: 'Explicar la visión obligaba a separar lo que hace el ojo de lo que hace la luz. En el siglo XI, Ibn al-Haytham combinó geometría y experimentos para estudiar reflexión y refracción, discutiendo a los autores griegos. Su Libro de óptica se tradujo al latín y siguió leyéndose siglos después.',
      pregunta: '¿Cómo probarías que la luz va del objeto al ojo y no al revés?',
      fuente: { titulo: 'UNESCO — Ibn al-Haytham’s scientific method', url: 'https://www.unesco.org/en/articles/ibn-al-haythams-scientific-method' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'vela-imagenes': ['espejo-plano', 'espejo-concavo', 'lente-delgada'],
      'frontera-libre': ['snell', 'reflexion-total'],
      'banco-libre': ['lente-delgada', 'espejo-concavo'],
      'fabricante': ['fabricante'],
    },
    ideas: [snell, totalIdea, planoIdea, concavo, lenteIdea, fab],
  };
});
