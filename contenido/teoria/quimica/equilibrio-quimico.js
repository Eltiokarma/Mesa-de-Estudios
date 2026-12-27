/*
 * Teoría de «Equilibrio químico» (quimica.equilibrio-quimico). Molde: docs/teoria.md y docs/molde-unidad.md; unidad vecina:
 * contenido/teoria/quimica/cinetica-quimica.js (su notación y su forma). Compañera: Bruna (castora).
 *
 * Etapa 15 del plan de calidad (10 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa15/propuesta-quimica.md. Seis ideas, en este orden y con estos id:
 * 1 «Equilibrio dinámico» (`equilibrio-dinamico`, otra Predice), 2 «La constante Kc» (`kc-kp`, otra Predice), 3 «El
 * cociente Q» (`cociente-q`, nueva), 4 «La tabla de equilibrio y α» (`grado-reaccion`, otra Predice), 5 «Kp y presiones
 * parciales» (`presiones-kp`, nueva) y 6 «Le Chatelier» (`le-chatelier`, otra Predice).
 *
 * Regla 1: la química sale del motor de la escena (plantillas/equilibrio-quimico/motor.js: cociente, kp, perturbar,
 * vantHoff); «Así se resuelve», «Ahora tú» y los ejemplos salen del motor de la práctica
 * (plantillas/equilibrio-practica/motor.js: construir y camino), el mismo que usa su generador.
 *
 * Hilo de la unidad: N₂O₄(g) ⇌ 2 NO₂(g), incoloro que se parte en pardo, con Kc = 0,36 a 100 °C (valor de libro) y
 * ΔH = +57 kJ/mol. Tabla de letras (propuesta §7, también en `letras`). Mapa de colores (propuesta §8): concentración y
 * presión naranja (c-o), tiempo y volumen turquesa (c-i, nunca juntos), Kc y Kp violeta (c-f), velocidad violeta (solo
 * en la idea 1, donde no hay K), temperatura carmín (c-h); Q, α, n y ΔH en tinta. Las partículas van en tinta (N lleno,
 * O hueco).
 * Objetos de la primera pantalla (quim-equilibrio, de prueba): tubo sellado en agua (1), bandeja con tres tubos (2), balón
 * con llave y jeringa (3), tubo y cuaderno con tabla (4), tanque con manómetro (5) y jeringa sellada (6).
 * Los ejemplos salen del motor de la práctica, de su banco propio «ejemplo» (EJ_PLAN: tipo, entrada y título de cada uno),
 * que no comparte casos con «Ahora tú» ni con «Así se resuelve».
 * Seguridad: el NO₂ es tóxico; todo es de laboratorio y nada invita a prepararlo.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, cap. 13; R = 0,082 atm·L/(mol·K).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/equilibrio-quimico/motor.js'),
    require('../../../plantillas/equilibrio-practica/motor.js'), require('../../../nucleo/equilibrio3d.js'))
    : fabrica(root.Kit, root.MotorEquilibrio, root.MotorEquilibrioPractica, root.Equilibrio3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MQ, MP, E3) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const fS = x => MP.fmtS(x);
  const red = x => Math.round(x * 1e9) / 1e9;

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const col = (c, m) => t => ({ v: c, t: String(t), m });
  const Co = col('c-o', 'concentración'), Pr = col('c-o', 'presión'), Ti = col('c-i', 'tiempo'), Vo = col('c-i', 'volumen'), Kf = col('c-f', 'constante de equilibrio'), Ve = col('c-f', 'velocidad'), Th = col('c-h', 'temperatura');
  const Kc = { sub: [Kf('K'), 'c'] }, Kp = { sub: [Kf('K'), 'p'] }, t_ = Ti('t'), T_ = Th('T'), V_ = Vo('V');
  const cc = x => Co(`[${x}]`), pp = x => Pr(`p(${x})`);
  const vd = { sub: [Ve('v'), 'd'] }, vi = { sub: [Ve('v'), 'i'] };

  // Del motor de la práctica a la teoría: [X] y p(X) naranja, Kc y Kp violeta (con subíndice), T carmín, V turquesa.
  const RE_LETRA = /(\[[^\]\s]+\]|K[cp]|p\([^)]+\)|(?<![A-Za-zÁ-úñ0-9])[TV](?![A-Za-zÁ-úñ0-9₀-₉(/]))/g;
  function pintar(s) {
    const out = [];
    let i = 0, m;
    RE_LETRA.lastIndex = 0;
    while ((m = RE_LETRA.exec(s))) {
      if (m.index > i) out.push(s.slice(i, m.index));
      const k = m[1];
      out.push(k[0] === '[' ? Co(k) : k === 'Kc' ? Kc : k === 'Kp' ? Kp : k[0] === 'p' ? Pr(k) : k === 'T' ? T_ : V_);
      i = RE_LETRA.lastIndex;
    }
    if (i < s.length) out.push(s.slice(i));
    return out;
  }
  const COLOR_G = { o: Co, p: Pr, i: Ti, V: Vo, f: Kf, w: Ve, h: Th };
  const conv = linea => [].concat(...[].concat(linea).map(x => (typeof x === 'string' ? pintar(x) : x && x.v ? [(COLOR_G[x.v] || col(x.v))(x.t)] : [x])));
  const planoG = linea => [].concat(linea).map(x => (typeof x === 'string' ? x : x.t)).join('');
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], vistos = EJ_VISTOS[MP.IDEA_DE[tipo]] || new Set();
    let o = MP.construir(tipo, MP.crear(`equilibrio-teoria|${tipo}|${s}`));
    // Un caso que ya es un ejemplo resuelto de la idea se salta (hasta 40 intentos; si el banco no da más, se queda).
    for (let j = 1; j <= 40 && vistos.has(`${planoG(o.enunciado)}|${o.correcta}`); j++) o = MP.construir(tipo, MP.crear(`equilibrio-teoria|${tipo}|${s}|${j}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1);
    return {
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: antes.map(planoG).join(' '), ecuacion: conv(ultima) },
    };
  }
  function resolverDesde(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`equilibrio-resuelve|${tipo}|${s}`), 'resuelve');
    return {
      enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: conv(p.texto) }, p.ecuacion ? { ecuacion: conv(p.ecuacion) } : {})),
      respuesta: conv(o.respuesta),
    };
  }
  // Ejemplos resueltos: 15 por idea (5 por nivel), del motor de la práctica pero con su propio banco («ejemplo»), que no
  // comparte casos con «Ahora tú» (ahoraTu) ni con «Así se resuelve» (resuelve). EJ_PLAN dice, por idea y en orden, qué
  // tipo, qué entrada del banco y qué título lleva cada ejemplo (11 dic 2026: antes salían del banco de «Ahora tú», con
  // títulos genéricos). Los de nivel 3 llevan alternativas; la letra correcta rota y el resuelto nombra cada incorrecta.
  const EJ_VISTOS = {};
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], IDEAS_ORDEN = Object.keys(MP.TIPOS_POR_IDEA);
  const B_ = MP.BANCOS;
  const BANCO_EJ = { meseta: B_.TABLAS.ejemplo, 'velocidad-inversa': B_.VEL.ejemplo, afirmacion: B_.AFIRMA.ejemplo.si, 'kc-directa': B_.EQS.ejemplo, heterogeneo: B_.HET.ejemplo,
    despejar: B_.DESP.ejemplo, 'ecuacion-derivada': B_.BASES.ejemplo, sentido: B_.SENT.ejemplo, 'tras-agregar': B_.AGREGA.ejemplo, 'q-moles': B_.QMOL.ejemplo, 'tabla-avance': B_.TABLA.ejemplo,
    'alfa-tabla': B_.ALFA.ejemplo, 'kc-alfa': B_.KALFA.ejemplo, 'kp-directa': B_.PRES.ejemplo, 'kp-de-kc': B_.KPKC.ejemplo, 'parcial-total': B_.PTOT.ejemplo, volumen: B_.VOLS.ejemplo,
    temperatura: B_.TEMPS.ejemplo, 'varios-cambios': B_.SISTEMAS.ejemplo };
  const cinco = (tipo, titulos) => titulos.map((t, i) => [tipo, i, t]);
  const EJ_PLAN = {
    'equilibrio-dinamico': [...cinco('meseta', ['Medida cada 6 minutos', 'Empieza con 1,6 mol/L', 'Medida cada 4 minutos', 'Empieza con 2 mol/L', 'Una tabla que tarda más']),
      ...cinco('velocidad-inversa', ['Inversa con k = 0,5', 'Una k de 2 por minuto', 'Una k muy pequeña', 'Hay más A que B', 'Poca A y k grande']),
      ...cinco('afirmacion', ['Un tubo de cinco horas', 'Un balón de cinco horas', 'Un tubo de un mes', 'Un tubo de seis horas', 'Un frasco de dos días'])],
    'kc-kp': [...cinco('kc-directa', ['Kc del HI', 'Kc del NOCl', 'Kc del amoníaco', 'Kc del metanol', 'Kc del NO']),
      ...cinco('heterogeneo', ['Carbón y CO₂', 'Hierro y vapor de agua', 'Con agua líquida']), ...cinco('despejar', ['Despejar [SO₃] con raíz', 'Despejar el N₂O₄']),
      ...cinco('ecuacion-derivada', ['Al revés y a la mitad', 'Toda la ecuación por 2', 'Toda la ecuación a la mitad', 'La del NOCl, al revés', 'Al revés y por 2'])],
    'cociente-q': [...cinco('sentido', ['Q del tubo de N₂O₄', 'Q del HI', 'Q del SO₃', 'Q del PCl₅', 'Q del amoníaco']),
      ...cinco('tras-agregar', ['Más SO₂ en el recipiente', 'Más NO₂ en el tubo', 'Se retira PCl₅', 'Se retira HI', 'Más Cl₂ en el recipiente']),
      ...cinco('q-moles', ['N₂O₄ y NO₂ en 2 L', 'Mezcla de HI en 4 L', 'Mezcla de PCl₅ en 2 L', 'Mezcla de SO₃ en 10 L', 'Mezcla de NOCl en 2 L'])],
    'grado-reaccion': [...cinco('tabla-avance', ['El NO₂ que se formó', 'El I₂ que deja el HI', 'El SO₂ que deja el SO₃', 'El N₂ que deja el NH₃', 'El Cl₂ que deja el PCl₅']),
      ...cinco('alfa-tabla', ['α desde el NO₂', 'α desde el H₂', 'α desde el O₂', 'α desde el PCl₃', 'α desde el N₂']),
      ...cinco('kc-alfa', ['Kc del N₂O₄ con α', 'Kc del SO₃ con α', 'Kc del HI con α', 'Kc del NOCl con α', 'Kc con la mitad partida'])],
    'presiones-kp': [...cinco('kp-directa', ['Kp del N₂O₄', 'Kp del SO₃', 'Kp del amoníaco', 'Kp del HI', 'Kp del metanol']),
      ...cinco('kp-de-kc', ['N₂O₄ a 327 °C', 'PCl₅ a 427 °C', 'Amoníaco a 327 °C', 'SO₃ a 527 °C', 'NOCl a 727 °C']),
      ...cinco('parcial-total', ['N₂O₄ y NO₂ a 4 atm', 'Mezcla de PCl₅ a 8 atm', 'Mezcla de SO₃ a 6 atm', 'Mezcla de NOCl a 4 atm', 'Mezcla de HI a 4 atm'])],
    'le-chatelier': [...cinco('volumen', ['Expandir el PCl₅', 'Comprimir el metanol', 'Comprimir el horno de cal', 'Expandir el NOCl', 'Comprimir con agua líquida']),
      ...cinco('temperatura', ['Calentar el HI', 'Enfriar el amoníaco', 'Calentar el SO₃', 'Enfriar la caliza', 'Enfriar el SO₃']),
      ...cinco('varios-cambios', ['Tres cambios al NH₃', 'Tres cambios al SO₃', 'Tres cambios al NO', 'Tres cambios al HI', 'Tres cambios al metanol'])],
  };
  // Un azar que toma la entrada i del banco «ejemplo» y deja al azar con semilla lo demás (el orden de los errores).
  function rngEjemplo(tipo, i) {
    const lista = BANCO_EJ[tipo], r = MP.crear(`equilibrio-ejemplo|${tipo}|${i}`);
    return Object.assign({}, r, { elegir: l => (l === lista ? l[i] : r.elegir(l)) });
  }
  // Figura de cada ejemplo (lector en frío, 11 dic): el objeto de la pieza quim-equilibrio que corresponde a la situación,
  // sin ningún número; donde no hay un objeto que ayude (cuentas con una ecuación sola), el ejemplo va sin figura.
  const FIG_EJ = { meseta: () => ['cuaderno', 'Las mediciones, en una tabla'], afirmacion: () => ['tubo', 'Un recipiente cerrado'],
    'q-moles': () => ['llave', 'Un recipiente de volumen conocido'], 'tabla-avance': () => ['cuaderno', 'La tabla de inicio y equilibrio'],
    'alfa-tabla': () => ['cuaderno', 'La tabla de inicio y equilibrio'], 'kp-directa': () => ['tanque', 'Tanque con manómetro'],
    'parcial-total': () => ['tanque', 'Tanque con manómetro'], volumen: i => ['jeringa', 'Jeringa sellada', { empujado: BANCO_EJ.volumen[i][1] }],
    temperatura: () => ['tubo', 'Mezcla a volumen fijo'] };
  function ejemplosDe(idea) {
    const E = [], porNivel = { 1: 0, 2: 0, 3: 0 };
    EJ_VISTOS[idea] = new Set();
    for (const [tipo, i, titulo] of EJ_PLAN[idea]) {
      const nivel = MP.NIVEL[tipo], k = porNivel[nivel]++, o = MP.construir(tipo, rngEjemplo(tipo, i), 'ejemplo');
      EJ_VISTOS[idea].add(`${planoG(o.enunciado)}|${o.correcta}`);
      const fig = FIG_EJ[tipo] && FIG_EJ[tipo](i);
      const ej = { nivel, titulo, enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)], datos: o.datos.map(l => conv(l)), ...(fig ? { figura: OBJ(fig[0], fig[1], fig[2]) } : {}),
        solucion: [{ texto: o.solucion.slice(0, -1).map(planoG).join(' '), ecuacion: conv(o.solucion[o.solucion.length - 1]) }], respuesta: conv(o.respuesta) };
      if (nivel === 3) {
        const L = idx(k + IDEAS_ORDEN.indexOf(idea), 4), lista = o.errores.slice(0, 3).map(e => ({ t: e.texto, por: e.explicacion }));
        lista.splice(L, 0, { t: o.correcta, bien: true });
        ej.alternativas = lista.map(x => x.t);
        lista.forEach((x, n) => { if (!x.bien) ej.solucion.push({ texto: [letra(LETRAS[n]), `: ${x.por}`] }); });
        ej.respuesta = [letra(LETRAS[L]), ', ', ...conv(o.correcta)];
      }
      E.push(ej);
    }
    return E;
  }

  // ---------- Figuras ----------
  const ATOMOS = { N: { estilo: 'lleno', r: 5 }, O: { estilo: 'hueco', r: 4.5 }, Ar: { estilo: 'punto', r: 5 }, Ca: { estilo: 'lleno', r: 6 }, C: { estilo: 'punto', r: 4.5 } };
  const ESPECIES = { NO2: [['N', 0, -1], ['O', -6, 4], ['O', 6, 4]], N2O4: [['N', -3.5, 0], ['N', 3.5, 0], ['O', -8, -5], ['O', -8, 5], ['O', 8, -5], ['O', 8, 5]], Ar: [['Ar', 0, 0]], CO2: [['C', 0, 0], ['O', -8, 0], ['O', 8, 0]], CaCO3: [['Ca', -6, -6], ['Ca', 6, -6], ['Ca', -6, 6], ['Ca', 6, 6]] };
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: ATOMOS, especies: ESPECIES, alto: 160, separacion: 30, cajas }, extra), estado: {} });
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-equilibrio', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const EJ = d => Kit.piezas.ejes.geometria(d);
  const K0 = MP.KC_HILO, EC = MP.R.n2o4, EQ0 = { N2O4: 0.25, NO2: 0.3 };
  const qDe = (n2o4, no2) => red(MQ.cociente(EC, { N2O4: n2o4, NO2: no2 }));
  const HACIA = { directa: 'avanza hacia NO₂', inversa: 'retrocede hacia N₂O₄', equilibrio: 'en equilibrio' };
  function rectaQK(q, k, extra = {}) {
    const lejos = Math.abs(q - k) > 1e-9;
    return Object.assign({ min: 0, max: 1.5, paso: 0.1, cada: 5, decimales: 1, variable: '', filas: 2,
      elementos: [{ tipo: 'punto', x: k, color: 'f', rotulo: lejos ? `Kc = ${f(k, 2)}` : `Q = Kc = ${f(k, 2)}`, fila: 2 },
        ...(lejos ? [{ tipo: 'punto', x: q, rotulo: `Q = ${f(q, 2)}`, fila: 1 }, { tipo: 'salto', a: q, b: k, fila: 1 }] : [])],
      alt: `Recta numérica con Kc = ${f(k, 2)} y Q = ${f(q, 2)}: ${HACIA[MQ.sentido(q, k)]}.` }, extra);
  }

  // =====================================================================================================================
  // ---------- Idea 1: equilibrio dinámico ----------
  // Juego: las curvas de [N₂O₄] y [NO₂] de un tubo cerrado a 100 °C, desde solo N₂O₄ (0,40 mol/L) o solo NO₂ (0,80 mol/L):
  // las dos llegan a 0,25 y 0,30 mol/L. Se reserva: qué hacen las moléculas cuando ya nada cambia (la Predice).
  const INICIOS = { n2o4: { n2o4: 0.4, no2: 0 }, no2: { n2o4: 0, no2: 0.8 } };
  const en = (ini, t) => MP.camino(INICIOS[ini], t);
  const quieto = (ini, t) => { const a = en(ini, t), b = en(ini, t + 1); return Math.abs(a.no2 - b.no2) < 0.005 && Math.abs(a.n2o4 - b.n2o4) < 0.005; };
  const muestra = (fn, a, b, k = 40) => Array.from({ length: k + 1 }, (_, i) => { const x = a + (b - a) * i / k; return [x, fn(x)]; });
  const ejes1 = val => ({
    x: { min: 0, max: 16, paso: 4, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 0.8, paso: 0.2, nombre: 'concentración', unidad: 'mol/L', decimales: 1, color: 'o' },
    curvas: [{ puntos: muestra(x => en(val.ini, x).n2o4, 0, 16, 32), color: 'o', rotulo: 'N₂O₄', en: [13.5, 0.1] }, { puntos: muestra(x => en(val.ini, x).no2, 0, 16, 32), color: 'o', discontinua: true, rotulo: 'NO₂', en: [13.5, 0.38] }],
    puntos: [{ x: val.t, y: en(val.ini, val.t).n2o4, color: 'o', guias: true }, { x: val.t, y: en(val.ini, val.t).no2, color: 'o' }],
    ajustado: true,
    alt: `Concentraciones contra el tiempo en un tubo cerrado que empieza solo con ${val.ini === 'no2' ? 'NO₂' : 'N₂O₄'}: en el minuto ${val.t}, N₂O₄ ${f(en(val.ini, val.t).n2o4, 2)} y NO₂ ${f(en(val.ini, val.t).no2, 2)} mol/L.`,
  });
  const tubo = (n2o4, no2, titulo, rotulo) => ({ titulo, forma: 'caja', particulas: [{ e: 'N2O4', n: n2o4 }, { e: 'NO2', n: no2 }], rotulo });
  const VEQ = red(MP.KD * EQ0.N2O4);
  const dinamico = {
    id: 'equilibrio-dinamico',
    titulo: 'Equilibrio dinámico',
    pregunta: '¿Se detiene la reacción cuando el color ya no cambia?',
    temas: ['Reacciones reversibles y equilibrio dinámico'],
    pieza: 'ejes',
    aprendizaje: 'En el equilibrio las dos reacciones siguen con la misma velocidad: las concentraciones quedan constantes, no iguales.',
    actividad: 'Seguir las concentraciones de un tubo cerrado hasta que dejan de cambiar.',
    lee: { tarjetas: [
      { titulo: 'Un gas pardo en un tubo', texto: 'En el laboratorio, un tubo de vidrio sellado guarda dos gases: N₂O₄, sin color, y NO₂, pardo: cuanto más oscuro se ve, más NO₂ hay. El tubo está en agua a 100 °C. Nadie lo abre: el NO₂ es tóxico y aquí solo se mira.',
        pieza: 'quim-equilibrio', dibujo: OBJ('tubo', 'Tubo sellado, en agua a 100 °C') },
      { titulo: 'Ida y vuelta', texto: 'Una molécula de N₂O₄ da dos de NO₂ al romperse, y dos de NO₂ dan una de N₂O₄ al unirse. Una reacción así es reversible y se escribe con dos flechas. La que va hacia la derecha es la reacción directa; la otra, la inversa.', ecuacion: ['N₂O₄(g) ⇌ 2 NO₂(g)'] },
      { titulo: 'Qué mirar', texto: ['Entre corchetes va la concentración en mol/L, como en Cinética: ', cc('NO₂'), '. En el juego eliges con qué empieza el tubo y avanzas el tiempo ', t_, '. Mira dónde terminan las dos curvas.'] },
    ] },
    ejemplos: ejemplosDe('equilibrio-dinamico'),
    juega: {
      consigna: 'Un tubo cerrado a 100 °C. Elige con qué empieza y avanza los minutos: la línea llena es el N₂O₄ y la punteada, el NO₂.',
      mision: { texto: 'Empieza solo con NO₂ y llega a un minuto en que ya nada cambia.', logrado: val => val.ini === 'no2' && quieto('no2', val.t),
        bien: 'Listo. Compara los dos números con los del otro inicio.' },
      voz: 'Compara dónde termina cada curva con los dos inicios.',
      leyenda: [{ s: t_, t: 'tiempo, en minutos' }, { s: Co('naranja'), t: 'concentraciones, en mol/L' }],
      controles: [{ id: 'ini', etiqueta: 'Empieza con', opciones: [{ valor: 'n2o4', texto: 'Solo N₂O₄' }, { valor: 'no2', texto: 'Solo NO₂' }] },
        { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 16, paso: 1, inicio: 0, unidad: 'min', decimales: 0 }],
      dibujo: val => ({ datos: ejes1(val), estado: {} }),
      lectura: val => [cc('N₂O₄'), ` ≈ ${f(en(val.ini, val.t).n2o4, 2)} y `, cc('NO₂'), ` ≈ ${f(en(val.ini, val.t).no2, 2)} mol/L`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El tubo ya lleva una hora con el mismo color. Si pudieras seguir a una sola molécula de N₂O₄, ¿qué le pasaría?',
      datos: ['El tubo está cerrado y a temperatura fija', 'Las concentraciones ya no cambian', 'En el dibujo, N₂O₄ tiene seis bolitas y NO₂, tres'],
      voz: 'Piensa en una molécula, no en todo el tubo.',
      opciones: [
        { id: 'c', texto: 'Puede partirse en dos NO₂, mientras en otro lugar dos NO₂ se unen', correcta: true },
        { id: 'det', texto: 'Se queda como está: la reacción ya se detuvo', error: 'EQ3', siFuera: 'Bien que el tubo se ve quieto. Pero quieto por fuera no es detenido por dentro: las moléculas siguen reaccionando.' },
        { id: 'turnos', texto: 'Se parte recién cuando todas las NO₂ se hayan unido', error: 'EQ2', siFuera: 'Bien que hay ida y vuelta. Pero no van por turnos: las dos reacciones ocurren al mismo tiempo.' },
        { id: 'lado', texto: 'Se queda en su lado del tubo, lejos de las NO₂', error: 'SEP', siFuera: 'Bien que son dos sustancias. Pero son gases mezclados en todo el tubo: los lados son de la ecuación, no del tubo.' },
      ],
      dibujo: lupa([tubo(5, 6, 'Una hora después', '¿Qué hace cada molécula?')]),
      revelar: lupa([tubo(5, 6, 'Minuto 60', '5 N₂O₄ y 6 NO₂'), tubo(5, 6, 'Minuto 61', '5 N₂O₄ y 6 NO₂')], { flechas: true, alt: 'Dos vistas del mismo tubo, un minuto después: las mismas cantidades, 5 N₂O₄ y 6 NO₂, aunque las moléculas no son las mismas.' }),
      coincide: 'Coincide: la molécula puede partirse, y en otro lugar dos NO₂ se unen. Las cantidades no cambian.',
      noCoincide: 'La molécula puede partirse; a la vez, en otro lugar, dos NO₂ se unen. Por eso las cantidades no cambian.',
    },
    mira: {
      haz: ['Busca las que se unen', 'Compara las velocidades', 'Compara las cantidades'],
      pieza: 'quim-particulas',
      datos: lupa([tubo(5, 6, 'Minuto 60', '5 N₂O₄ y 6 NO₂'), tubo(5, 6, 'Minuto 61', '5 N₂O₄ y 6 NO₂')], { flechas: true, alt: 'El mismo tubo en dos minutos seguidos: 5 N₂O₄ y 6 NO₂ las dos veces.' }).datos,
      voz: 'Las dos reacciones siguen, con la misma velocidad.',
      pasos: [
        { estado: {}, texto: `En cada minuto, algunas N₂O₄ se parten: es la reacción directa. Su velocidad es su constante de velocidad, ${f(MP.KD, 2)} por minuto en este tubo, por la concentración de N₂O₄.`, ecuacion: [vd, ` = ${f(MP.KD, 2)} · ${f(EQ0.N2O4, 2)} = `, Ve(`${f(VEQ, 3)} mol/(L·min)`)] },
        { estado: {}, texto: `En ese mismo minuto, otras NO₂ se unen de dos en dos: es la reacción inversa. Su velocidad es ${f(MP.KI, 1)} por la concentración de NO₂ al cuadrado: va igual de rápido.`, ecuacion: [vi, ` = ${f(MP.KI, 1)} · ${f(EQ0.NO2, 2)}² = `, Ve(`${f(VEQ, 3)} mol/(L·min)`)] },
        { estado: {}, texto: 'Lo que se parte se vuelve a formar: por eso las concentraciones no cambian. Eso es el equilibrio químico, y es dinámico porque nada se detiene.', ecuacion: [vd, ' = ', vi] },
        { estado: {}, texto: 'Las concentraciones quedan constantes, pero no iguales: 0,25 de una y 0,30 de la otra. Y se llega a las mismas empezando con N₂O₄ o con NO₂.' },
      ],
    },
    regla: {
      texto: 'En el equilibrio químico, la reacción directa y la inversa siguen ocurriendo, con la misma velocidad. Por eso las concentraciones quedan constantes, aunque casi nunca son iguales entre sí. Se llega al mismo equilibrio empezando por los reactivos o por los productos.',
      ecuacion: [vd, ' = ', vi],
      condicion: 'el recipiente está cerrado y la temperatura no cambia; v con d es la velocidad directa y v con i, la inversa.',
      voz: 'Quieto por fuera, en movimiento por dentro.',
    },
    mundo: {
      hecho: 'Una gaseosa cerrada está en equilibrio',
      parrafos: [
        'Dentro de una botella de gaseosa cerrada hay CO₂ disuelto en el líquido y CO₂ gaseoso arriba, a presión. Todo el tiempo salen moléculas del líquido y entran otras, al mismo ritmo: las cantidades no cambian y la gaseosa conserva su gas.',
        ['Al destapar la botella, el gas de arriba se escapa al aire. Ya no vuelve al líquido tanto CO₂ como el que sale:', { linea: ['CO₂(disuelto) ⇌ CO₂(gas)'] }, 'y la gaseosa va perdiendo su gas.'],
      ],
      pregunta: {
        texto: 'Una botella destapada, ¿sigue en equilibrio?',
        opciones: [
          { id: 'c', texto: 'No: está abierta, el CO₂ se va y las cantidades cambian', correcta: true },
          { id: 'si', texto: 'Sí: el CO₂ sigue saliendo y entrando', error: 'QM-ABIERTO', siFuera: 'Bien que sigue saliendo y entrando. Pero ya no al mismo ritmo: sale más del que vuelve, porque el gas se escapa de la botella.' },
          { id: 'det', texto: 'Sí: al destaparla, la reacción se detiene', error: 'EQ3', siFuera: 'Bien que algo cambia al destapar. Pero no se detiene nada: el CO₂ sale más rápido de lo que vuelve.' },
        ],
        porque: 'El equilibrio necesita un recipiente cerrado. Destapada, el CO₂ que sale se va al aire y no regresa: la velocidad de salida gana.',
      },
      fuente: 'OpenStax, Chemistry 2e, §11.3 (gases disueltos y presión) y §13.1 (equilibrio dinámico).',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['equilibrio-dinamico'], s) },
    ahoraTu: { voz: 'Constante no quiere decir igual, ni detenido.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['equilibrio-dinamico'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 2: la constante Kc ----------
  // Juego: tres tubos en equilibrio a 100 °C y cuatro cuentas posibles con sus concentraciones; en la recta, el resultado
  // de cada tubo. Solo una cuenta junta los tres puntos. Se reserva: qué pasa con un sólido (la Predice).
  const TUBOS = [[0.25, 0.3], [1, 0.6], [2.25, 0.9]];
  const CUENTAS = { simple: { texto: '[NO₂] / [N₂O₄]', fn: (a, b) => b / a }, doble: { texto: '2 · [NO₂] / [N₂O₄]', fn: (a, b) => 2 * b / a }, cuad: { texto: '[NO₂]² / [N₂O₄]', fn: (a, b) => b * b / a }, suma: { texto: '[NO₂] + [N₂O₄]', fn: (a, b) => a + b } };
  const valoresDe = c => TUBOS.map(([a, b]) => red(CUENTAS[c].fn(a, b)));
  const juntos = c => { const v = valoresDe(c); return Math.max(...v) - Math.min(...v) < 1e-9; };
  const recta2 = c => {
    const v = valoresDe(c), igual = juntos(c);
    return { min: 0, max: 3.5, paso: 0.1, cada: 5, decimales: 1, variable: '', filas: 3,
      elementos: igual ? [{ tipo: 'punto', x: v[0], color: 'f', rotulo: `los tres: ${f(v[0], 2)}`, fila: 2 }] : v.map((x, i) => ({ tipo: 'punto', x, rotulo: `${i + 1}`, fila: i + 1 })),
      alt: `Recta con el resultado de la cuenta ${CUENTAS[c].texto} en cada tubo: ${v.map((x, i) => `tubo ${i + 1}, ${f(x, 2)}`).join('; ')}.` };
  };
  // El horno por dentro: el gas (CO₂) y la caliza sólida (CaCO₃), dibujada como bloques en el fondo.
  const horno = (n, titulo, rotulo, bloques = 1) => ({ titulo, forma: 'caja', particulas: [...[[0.3, 0.25], [0.7, 0.45]].slice(0, n).map(([x, y]) => ({ e: 'CO2', n: 1, x, y })), ...Array.from({ length: bloques }, (_, k) => ({ e: 'CaCO3', n: 1, x: 0.25 + 0.5 * k, y: 0.82 }))], rotulo });
  const constante = {
    id: 'kc-kp',
    titulo: 'La constante Kc',
    pregunta: '¿Qué cuenta da lo mismo en toda mezcla en equilibrio?',
    temas: ['Kc y Kp'],
    pieza: 'recta',
    aprendizaje: 'Kc es productos entre reactivos, cada concentración elevada a su coeficiente; sólidos y líquidos puros no entran.',
    actividad: 'Probar cuentas con las concentraciones de tres tubos en equilibrio.',
    lee: { tarjetas: [
      { titulo: 'Tres tubos, tres mezclas', texto: 'En una bandeja hay tres tubos sellados con N₂O₄ y NO₂, todos a 100 °C y todos en equilibrio. Se llenaron con cantidades distintas y por eso sus concentraciones no se parecen: el tubo 3 es mucho más oscuro que el tubo 1.',
        pieza: 'quim-equilibrio', dibujo: OBJ('bandeja', 'Tres tubos en equilibrio') },
      { titulo: 'Algo tienen en común', texto: 'Si los tres están en equilibrio a la misma temperatura, algo debe repetirse en ellos. No son las concentraciones. En el juego pruebas cuatro cuentas hechas con las dos concentraciones de cada tubo.' },
      { titulo: 'Qué mirar', texto: 'La recta muestra el resultado de la cuenta en cada tubo, con un punto por tubo. Busca la cuenta que pone los tres puntos en el mismo lugar.' },
    ] },
    ejemplos: ejemplosDe('kc-kp'),
    juega: {
      consigna: 'Tres tubos en equilibrio a 100 °C, con N₂O₄ ⇌ 2 NO₂. Elige una cuenta: los puntos 1, 2 y 3 son los tubos.',
      mision: { texto: 'Encuentra la cuenta que da lo mismo en los tres tubos.', logrado: val => juntos(val.c), bien: 'Listo: esa cuenta da lo mismo en los tres tubos.' },
      voz: 'Cambia de cuenta y mira si los puntos se juntan.',
      leyenda: [{ s: cc('NO₂'), t: 'concentración de NO₂, en mol/L' }, { s: cc('N₂O₄'), t: 'concentración de N₂O₄, en mol/L' }],
      controles: [{ id: 'c', etiqueta: 'Cuenta', opciones: ['simple', 'doble', 'suma', 'cuad'].map(k => ({ valor: k, texto: CUENTAS[k].texto })) }],
      dibujo: val => ({ datos: recta2(val.c), estado: {} }),
      lectura: val => { const v = valoresDe(val.c); return [`Da ${f(v[0], 2)}, ${f(v[1], 2)} y ${f(v[2], 2)} en los tubos 1, 2 y 3`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un horno cerrado está en equilibrio: CaCO₃(s) ⇌ CaO(s) + CO₂(g). Sin cambiar la temperatura, se añade más CaCO₃ sólido. ¿Qué pasa con la concentración de CO₂?',
      datos: ['(s): sólido; (g): gas', 'El horno está cerrado y su volumen no cambia', 'Antes de añadir, [CO₂] = 0,04 mol/L', 'En el dibujo, el bloque de cuatro bolitas es CaCO₃ sólido'],
      voz: 'El sólido es un reactivo… ¿cuenta como los gases?',
      opciones: [
        { id: 'c', texto: 'No cambia: sigue en 0,04 mol/L', correcta: true },
        { id: 'sube', texto: 'Sube de 0,04 mol/L: hay más reactivo', error: 'SOL', siFuera: 'Bien que el CaCO₃ es el reactivo. Pero es un sólido puro: un trozo más grande tiene la misma concentración, y no empuja la reacción.' },
        { id: 'k', texto: 'Sube de 0,04 mol/L: la constante aumenta', error: 'EQ10', siFuera: 'Bien que piensas en la constante. Pero la constante solo cambia con la temperatura, y aquí no cambió.' },
        { id: 'baja', texto: 'Baja de 0,04 mol/L: el sólido quita lugar', error: 'QM-SOLIDO-VOL', siFuera: 'Bien que el sólido ocupa lugar. Pero el volumen para el gas no cambia en este horno, y la concentración del CO₂ tampoco.' },
      ],
      dibujo: lupa([horno(2, 'Antes', '[CO₂] = 0,04 mol/L'), horno(0, 'Con más CaCO₃', '[CO₂] = ?', 2)], { flechas: true, alt: 'Dos vistas del horno: antes, un bloque de CaCO₃ sólido y 2 moléculas de CO₂; después de añadir CaCO₃, dos bloques y el gas sin dibujar, con un signo de pregunta.' }),
      revelar: lupa([horno(2, 'Antes', '[CO₂] = 0,04 mol/L'), horno(2, 'Con más CaCO₃', '[CO₂] = 0,04 mol/L', 2)], { flechas: true, alt: 'El horno antes y después de añadir CaCO₃: un bloque más de sólido y la misma cantidad de CO₂.' }),
      coincide: 'Coincide: el CO₂ sigue en 0,04 mol/L. Un sólido puro no entra en la cuenta del equilibrio.',
      noCoincide: 'El CO₂ sigue en 0,04 mol/L: un sólido puro tiene siempre la misma concentración y no entra en la cuenta.',
    },
    mira: {
      haz: ['Mira los coeficientes', 'Cambia la cantidad', 'Vuelve al horno'],
      pieza: 'recta',
      datos: recta2('cuad'),
      voz: 'Productos arriba, reactivos abajo, con exponentes.',
      pasos: [
        { estado: {}, texto: 'En los tres tubos, la concentración de NO₂ al cuadrado entre la de N₂O₄ da lo mismo. Ese número es la constante de equilibrio, Kc.', ecuacion: [Kc, ' = ', { frac: [{ sup: [cc('NO₂'), '2'] }, cc('N₂O₄')] }, ` = 0,3² / 0,25 = `, Kf(f(K0, 2))] },
        { estado: {}, texto: 'El 2 del exponente es el coeficiente del NO₂ en la ecuación. Arriba van los productos y abajo los reactivos, cada uno elevado a su coeficiente.', ecuacion: ['N₂O₄(g) ⇌ 2 NO₂(g)'] },
        { estado: {}, texto: 'Kc no depende de cuánto se puso en el tubo: solo cambia con la temperatura. Se escribe sin unidades.' },
        { estado: {}, texto: 'En el horno de la predicción, el CaCO₃ y el CaO son sólidos puros: no entran en Kc. Es un equilibrio heterogéneo, y en la cuenta queda solo el gas.', ecuacion: [Kc, ' = ', cc('CO₂'), ' = ', Kf('0,04')] },
      ],
    },
    regla: {
      texto: 'La constante de equilibrio Kc se arma con las concentraciones de equilibrio: productos arriba y reactivos abajo, cada una elevada a su coeficiente. Los sólidos y los líquidos puros no entran. Solo cambia con la temperatura. Si la ecuación se invierte, la constante es 1 entre Kc; si los coeficientes se multiplican por un número, Kc se eleva a él.',
      ecuacion: ['Para N₂O₄ ⇌ 2 NO₂:  ', Kc, '\u00a0=\u00a0', { frac: [{ sup: [cc('NO₂'), '2'] }, cc('N₂O₄')] }],
      condicion: 'las concentraciones son las del equilibrio, en mol/L, y la ecuación está balanceada.',
      voz: 'Los coeficientes suben de exponente.',
    },
    mundo: {
      hecho: 'La cal viva se hace con el horno abierto',
      parrafos: [
        ['La cal viva, CaO, se fabrica calentando piedra caliza, CaCO₃, a unos 900 °C:', { linea: ['CaCO₃(s) ⇌ CaO(s) + CO₂(g)'] }, 'En un horno cerrado, la reacción se frenaría en cuanto el CO₂ llegara a su concentración de equilibrio, que es Kc.'],
        'Por eso los hornos de cal dejan salir los gases. El CO₂ se va con el aire y nunca llega a ese valor: la caliza se sigue descomponiendo hasta el final.',
      ],
      pregunta: {
        texto: 'En un horno cerrado y en equilibrio, ¿de qué depende la concentración de CO₂?',
        opciones: [
          { id: 'c', texto: 'Solo de la temperatura', correcta: true },
          { id: 'caliza', texto: 'De cuánta caliza se cargó', error: 'SOL', siFuera: 'Bien que la caliza es el reactivo. Pero es un sólido puro y no entra en Kc: con mucha o con poca, el CO₂ de equilibrio es el mismo.' },
          { id: 'cal', texto: 'De cuánta cal viva ya se formó', error: 'EQ13', siFuera: 'Bien que la cal es un producto. Pero también es un sólido puro: no entra en Kc.' },
        ],
        porque: 'Kc es igual a la concentración de CO₂, porque los dos sólidos no entran. Y Kc solo cambia con la temperatura.',
      },
      fuente: 'Hornos de cal: la caliza se descompone cerca de 900 °C, donde el CO₂ en equilibrio llega a 1 atm (Wikipedia, «Lime kiln»).',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['kc-kp'], s) },
    ahoraTu: { voz: 'Mira los coeficientes y los estados antes de armar Kc.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['kc-kp'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 3: el cociente Q ----------
  // Juego: al tubo en equilibrio (0,25 y 0,30 mol/L) se le añade o se le retira un gas; la recta muestra Q justo después
  // y, al esperar, de vuelta en Kc. Se reserva: duplicar las dos concentraciones a la vez (la Predice).
  const CAMBIOS = { masNO2: ['Añadir NO₂', { NO2: 0.3 }, null], masN2O4: ['Añadir N₂O₄', { N2O4: 0.75 }, null], menosNO2: ['Retirar NO₂', null, { NO2: 0.15 }], menosN2O4: ['Retirar N₂O₄', null, { N2O4: 0.15 }] };
  const tras = val => { const C = CAMBIOS[val.c], r = MQ.perturbar(EC, { moles: EQ0, V: 1, K: K0 }, { agregar: C[1] || {}, quitar: C[2] || {} }); return val.m === 'nuevo' ? { q: K0, s: r.sentido, conc: r.final.conc, fin: true } : { q: red(r.instante.Q), s: r.sentido, conc: r.instante.conc }; };
  const P3 = { q: qDe(0.5, 0.6) };
  const cociente = {
    id: 'cociente-q',
    titulo: 'El cociente Q',
    pregunta: '¿Hacia dónde avanza una mezcla que no está en equilibrio?',
    temas: ['Principio de Le Chatelier'],
    pieza: 'recta',
    aprendizaje: 'Q es la cuenta de Kc con lo que hay ahora: si Q es menor que Kc avanza a productos; si es mayor, a reactivos.',
    actividad: 'Añadir o retirar un gas del tubo y ver cómo vuelve al equilibrio.',
    lee: { tarjetas: [
      { titulo: 'Un balón con llave', texto: 'Ahora el gas está en un balón de vidrio con una llave: por ella se puede añadir o retirar un poco de N₂O₄ o de NO₂ sin cambiar la temperatura. Justo después, la mezcla ya no está en equilibrio.',
        pieza: 'quim-equilibrio', dibujo: OBJ('llave', 'Balón con llave y jeringa de gas') },
      { titulo: 'La misma cuenta, en otro momento', texto: ['La cuenta de ', Kc, ' se puede hacer en cualquier momento, con las concentraciones que hay. Entonces se llama cociente de reacción y se escribe Q. Aquí la letra Q no es calor.'], ecuacion: ['Q = ', { frac: [{ sup: [cc('NO₂'), '2'] }, cc('N₂O₄')] }] },
      { titulo: 'Qué mirar', texto: ['En la recta, el punto violeta es ', Kc, ' y el otro es Q. Elige un cambio, mira de qué lado cae Q y después espera el nuevo equilibrio.'] },
    ] },
    ejemplos: ejemplosDe('cociente-q'),
    juega: {
      consigna: 'El balón está en equilibrio a 100 °C, con Kc = 0,36. Elige un cambio y mira Q justo después; luego espera.',
      mision: { texto: 'Elige un cambio que deje Q mayor que Kc y espera el nuevo equilibrio.', logrado: val => val.m === 'nuevo' && MQ.perturbar(EC, { moles: EQ0, V: 1, K: K0 }, { agregar: CAMBIOS[val.c][1] || {}, quitar: CAMBIOS[val.c][2] || {} }).instante.Q > K0,
        bien: 'Listo: parte del NO₂ se unió en N₂O₄, y Q bajó hasta Kc.' },
      voz: 'Mira de qué lado de Kc cae Q.',
      leyenda: [{ s: Kc, t: 'constante de equilibrio a 100 °C' }, { s: 'Q', t: 'la misma cuenta, con lo que hay ahora' }],
      controles: [{ id: 'c', etiqueta: 'Cambio', opciones: Object.keys(CAMBIOS).map(k => ({ valor: k, texto: CAMBIOS[k][0] })) },
        { id: 'm', etiqueta: 'Momento', opciones: [{ valor: 'justo', texto: 'Justo después' }, { valor: 'nuevo', texto: 'Nuevo equilibrio' }] }],
      dibujo: val => ({ datos: rectaQK(tras(val).q, K0), estado: {} }),
      lectura: val => { const x = tras(val); return x.fin ? ['Q = ', Kc, ` otra vez, con `, cc('NO₂'), ` ≈ ${f(x.conc.NO2, 2)} mol/L`] : [`Q ${Math.abs(x.q - Math.round(x.q * 100) / 100) < 1e-9 ? '=' : '≈'} ${f(x.q, 2)}, ${x.q < K0 ? 'menor' : 'mayor'} que `, Kc, `: ${HACIA[x.s]}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Al tubo en equilibrio se le añaden los dos gases a la vez, hasta duplicar las dos concentraciones. ¿Hacia dónde avanza la mezcla?',
      datos: ['N₂O₄(g) ⇌ 2 NO₂(g), con Kc = 0,36', 'Antes, en mol/L: [N₂O₄] = 0,25 y [NO₂] = 0,30', 'Después, en mol/L: [N₂O₄] = 0,50 y [NO₂] = 0,60'],
      voz: 'Haz la cuenta de Q con las concentraciones nuevas.',
      opciones: [
        { id: 'c', texto: 'Hacia N₂O₄: Q queda mayor que Kc', correcta: true },
        { id: 'nada', texto: 'A ningún lado: se añadió de los dos por igual', error: 'EQ14', siFuera: 'Bien que los dos se duplican. Pero en Q el NO₂ va al cuadrado: arriba se multiplica por 4 y abajo por 2.' },
        { id: 'prod', texto: 'Hacia NO₂: Q queda menor que Kc', error: 'QM-EXP', siFuera: 'Bien que comparas Q con Kc. Pero con el cuadrado, Q sube: el NO₂ pesa más que el N₂O₄ en la cuenta.' },
        { id: 'k', texto: 'A ningún lado: Kc se duplica también', error: 'EQ10', siFuera: 'Bien que algo se duplica. Pero es Q: Kc solo cambia con la temperatura.' },
      ],
      dibujo: { pieza: 'recta', datos: rectaQK(K0, K0, { elementos: [{ tipo: 'punto', x: K0, color: 'f', rotulo: `Kc = ${f(K0, 2)}`, fila: 2 }], alt: 'Recta numérica con Kc = 0,36 marcado; Q no se ve.' }), estado: {} },
      revelar: { pieza: 'recta', datos: rectaQK(P3.q, K0), estado: {} },
      coincide: `Coincide: Q pasa a ${f(P3.q, 2)}, el doble de Kc, y la mezcla retrocede hacia N₂O₄.`,
      noCoincide: `Q pasa a ${f(P3.q, 2)}, el doble de Kc: sobra NO₂, y la mezcla retrocede hacia N₂O₄.`,
    },
    mira: {
      haz: ['Espera el equilibrio', 'Prueba los otros cambios', 'Compara las constantes'],
      datos: rectaQK(P3.q, K0),
      voz: 'Q viaja hasta Kc; Kc no se mueve.',
      pasos: [
        { estado: {}, texto: 'Con las dos concentraciones duplicadas, el NO₂ al cuadrado se multiplica por 4 y el N₂O₄ solo por 2.', ecuacion: ['Q = 0,6² / 0,5 = ', f(P3.q, 2)] },
        { estado: {}, texto: 'Q quedó mayor que Kc: en la mezcla sobran productos. Parte del NO₂ se une en N₂O₄, y Q baja hasta valer otra vez 0,36.', ecuacion: [`Q = ${f(P3.q, 2)} > `, Kc, ' = ', Kf(f(K0, 2))] },
        { estado: {}, texto: 'En el juego, añadir N₂O₄ o retirar NO₂ dejaba Q menor que Kc: faltaban productos, y la mezcla avanzaba hacia NO₂.' },
        { estado: {}, texto: 'En todos los casos Kc siguió igual, porque la temperatura no cambió. El nuevo equilibrio tiene otras concentraciones, pero la misma constante.' },
      ],
    },
    regla: {
      texto: 'El cociente de reacción Q es la cuenta de Kc hecha con las concentraciones de este momento. Si Q es menor que Kc, la mezcla avanza hacia los productos; si Q es mayor, retrocede hacia los reactivos; si son iguales, está en equilibrio. Añadir o retirar una sustancia cambia Q, nunca Kc.',
      ecuacion: ['Q < ', Kc, ': hacia los productos', '   ·   ', 'Q > ', Kc, ': hacia los reactivos'],
      condicion: 'Q y Kc se arman con la misma ecuación y a la misma temperatura; las concentraciones van en mol/L.',
      voz: 'Q siempre camina hacia Kc.',
    },
    mundo: {
      hecho: 'El sarro de la tetera sale de un equilibrio',
      parrafos: [
        ['El agua de muchos pozos trae calcio y bicarbonato disueltos. Entre ellos hay un equilibrio que puede formar carbonato de calcio, un sólido blanco:', { linea: ['Ca²⁺(ac) + 2 HCO₃⁻(ac) ⇌ CaCO₃(s) + CO₂(g) + H₂O(l)'] }],
        'Al calentar el agua, el CO₂ se escapa como gas. Con menos CO₂, Q queda menor que la constante y la mezcla avanza: se forma más CaCO₃, que se pega al fondo de la tetera y es lo que llamamos sarro.',
      ],
      pregunta: {
        texto: 'Si la tetera estuviera sellada y el CO₂ no pudiera salir, ¿se formaría tanto sarro?',
        opciones: [
          { id: 'c', texto: 'No: el CO₂ se queda, y Q llega pronto a la constante', correcta: true },
          { id: 'igual', texto: 'Sí: el sarro depende solo del calcio', error: 'QM-SOLO-REACTIVO', siFuera: 'Bien que hace falta calcio. Pero la mezcla avanza mientras Q sea menor que la constante, y el CO₂ que se queda sube Q.' },
          { id: 'mas', texto: 'Se formaría más: nada se pierde', error: 'QM-SENTIDO', siFuera: 'Bien que nada se pierde. Pero el CO₂ es un producto: si se queda, Q sube y la reacción deja de avanzar antes.' },
        ],
        porque: 'Retirar un producto baja Q y hace avanzar la reacción. Si el CO₂ no sale, Q alcanza a la constante y el sarro deja de formarse.',
      },
      fuente: 'USGS, Water Science School, «Water Hardness»: al calentar agua dura se forman depósitos de carbonato de calcio.',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['cociente-q'], s) },
    ahoraTu: { voz: 'Primero la cuenta de Q; después compárala con Kc.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['cociente-q'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 4: la tabla de equilibrio y el grado de reacción ----------
  // Juego: 10 N₂O₄ al inicio; el alumno mueve α y cuenta lo que queda y lo que se forma. Se reserva: un inicio que ya
  // tiene producto (la Predice).
  const cajas4 = a => { const x = Math.round(10 * a); return lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'N2O4', n: 10 }], rotulo: '10 N₂O₄' },
    { titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'N2O4', n: 10 - x }, { e: 'NO2', n: 2 * x }], rotulo: `${10 - x} N₂O₄ y ${2 * x} NO₂` }], { flechas: true, alt: `De 10 N₂O₄ se parten ${x}: quedan ${10 - x} N₂O₄ y se forman ${2 * x} NO₂.` }); };
  const P4 = { c0: 0.5, p0: 0.2, x: 0.1 };
  P4.fin = red(P4.p0 + 2 * P4.x);
  const tabla = {
    id: 'grado-reaccion',
    titulo: 'La tabla de equilibrio y α',
    pregunta: '¿Cuánto queda de cada sustancia al llegar al equilibrio?',
    temas: ['Grado de reacción'],
    pieza: 'quim-particulas',
    aprendizaje: 'Inicio, cambio y equilibrio: los cambios van como los coeficientes; α es la fracción del reactivo que reaccionó.',
    actividad: 'Partir una fracción de diez moléculas y contar lo que queda.',
    lee: { tarjetas: [
      { titulo: 'El tubo recién cargado', texto: 'Un tubo se carga solo con N₂O₄ y se sella. Mientras llega al equilibrio, una parte del N₂O₄ se parte en NO₂. Para saber cuánto hay de cada uno al final, se lleva la cuenta en una tabla.',
        pieza: 'quim-equilibrio', dibujo: OBJ('cuaderno', 'El tubo y su tabla', { tono: 0.1 }) },
      { titulo: 'Tres filas', texto: 'La tabla tiene una columna por sustancia y tres filas: lo que había al inicio, lo que cambió y lo que hay en el equilibrio. La fila del equilibrio es la del inicio más el cambio.' },
      { titulo: 'La fracción que reacciona', texto: 'La letra griega α, alfa, es el grado de reacción: la fracción del reactivo que llegó a reaccionar. Va de 0 a 1. En el juego la eliges tú; cuenta lo que queda en la segunda caja.' },
    ] },
    ejemplos: ejemplosDe('grado-reaccion'),
    juega: {
      consigna: 'Empiezas con 10 moléculas de N₂O₄. Elige qué fracción α se parte y cuenta lo que hay en el equilibrio.',
      mision: { texto: 'Deja 4 N₂O₄ enteras en el equilibrio.', logrado: val => Math.round(10 * val.a) === 6, bien: 'Listo: se partieron 6 de 10. Cuenta las NO₂: no son 6.' },
      voz: 'Cuenta las NO₂ por cada N₂O₄ que se parte.',
      leyenda: [{ s: 'α', t: 'fracción del N₂O₄ que se parte' }, { s: '●', t: 'átomo de nitrógeno; el hueco, de oxígeno' }],
      controles: [{ id: 'a', etiqueta: 'α', min: 0.1, max: 0.9, paso: 0.1, inicio: 0.2, decimales: 1 }],
      dibujo: val => cajas4(val.a),
      lectura: val => { const x = Math.round(10 * val.a); return [`α = ${f(val.a, 1)}: se parten ${x} y quedan ${10 - x} N₂O₄`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Otro tubo empieza con ${f(P4.c0, 2)} mol/L de N₂O₄ y ya tenía ${f(P4.p0, 2)} mol/L de NO₂. Hasta el equilibrio reaccionan ${f(P4.x, 2)} mol/L de N₂O₄. ¿Cuánto NO₂ hay al final?`,
      datos: ['N₂O₄(g) ⇌ 2 NO₂(g)', `Inicio: ${f(P4.c0, 2)} mol/L de N₂O₄ y ${f(P4.p0, 2)} mol/L de NO₂`, `Reaccionan ${f(P4.x, 2)} mol/L de N₂O₄`],
      voz: 'Ojo con lo que ya había.',
      opciones: [
        { id: 'c', texto: `${f(P4.fin, 2)} mol/L`, correcta: true },
        { id: 'resta', texto: `${f(P4.p0 - P4.x, 2)} mol/L`, error: 'QM-RESTA', siFuera: `Bien que partes de los ${f(P4.p0, 2)} mol/L que ya había. Pero el NO₂ es el producto: mientras el N₂O₄ reacciona, el NO₂ sube, no baja.` },
        { id: 'sincoef', texto: `${f(P4.p0 + P4.x, 2)} mol/L`, error: 'EQ5', siFuera: `Bien que partes de los ${f(P4.p0, 2)} que ya había. Pero cada N₂O₄ da dos NO₂: se forman ${f(2 * P4.x, 2)} mol/L, no ${f(P4.x, 2)}.` },
        { id: 'ini', texto: `${f(P4.p0, 2)} mol/L`, error: 'INI', siFuera: `Bien que miras el NO₂ del inicio. Pero la reacción forma más: ${f(P4.p0, 2)} mol/L es solo lo que ya había.` },
      ],
      dibujo: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'N2O4', n: 5 }, { e: 'NO2', n: 2 }], rotulo: '5 N₂O₄ y 2 NO₂' }, { titulo: 'Equilibrio', forma: 'caja', particulas: [], rotulo: 'se parte 1 N₂O₄' }], { flechas: true, alt: 'Inicio con 5 N₂O₄ y 2 NO₂; la caja del equilibrio está vacía.' }),
      revelar: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'N2O4', n: 5 }, { e: 'NO2', n: 2 }], rotulo: '5 N₂O₄ y 2 NO₂' }, { titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'N2O4', n: 4 }, { e: 'NO2', n: 4 }], rotulo: '4 N₂O₄ y 4 NO₂' }], { flechas: true, alt: 'Inicio con 5 N₂O₄ y 2 NO₂; equilibrio con 4 N₂O₄ y 4 NO₂.' }),
      coincide: `Coincide: a los ${f(P4.p0, 2)} mol/L que había se suman ${f(2 * P4.x, 2)}, dos por cada N₂O₄ que reaccionó.`,
      noCoincide: `Hay ${f(P4.fin, 2)} mol/L: los ${f(P4.p0, 2)} que ya había más ${f(2 * P4.x, 2)}, dos NO₂ por cada N₂O₄ que reaccionó.`,
    },
    mira: {
      haz: ['Parte una de N₂O₄', 'Suma columna por columna', 'Saca el grado de reacción'],
      pieza: 'quim-particulas',
      // 11 dic (lector en frío): el dibujo es el caso de los pasos, con cada molécula por 0,1 mol/L.
      datos: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'N2O4', n: 5 }, { e: 'NO2', n: 2 }], rotulo: '5 N₂O₄ y 2 NO₂' }, { titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'N2O4', n: 4 }, { e: 'NO2', n: 4 }], rotulo: '4 N₂O₄ y 4 NO₂' }], { flechas: true, alt: 'Cada molécula dibujada vale 0,1 mol/L. Inicio: 5 N₂O₄ y 2 NO₂; se parte 1 N₂O₄; equilibrio: 4 N₂O₄ y 4 NO₂.' }).datos,
      voz: 'Inicio, cambio y equilibrio, columna por columna.',
      pasos: [
        { estado: {}, texto: 'Fila de inicio de la predicción, en mol/L: lo que había antes de reaccionar. En el dibujo, cada molécula vale 0,1 mol/L.', ecuacion: ['N₂O₄: 0,50', '   ·   ', 'NO₂: 0,20'] },
        { estado: {}, texto: 'Fila de cambio: el reactivo baja y el producto sube, en la proporción de los coeficientes. Por cada N₂O₄ salen dos NO₂.', ecuacion: ['N₂O₄: −0,10', '   ·   ', 'NO₂: +0,20'] },
        { estado: {}, texto: 'Fila de equilibrio: el inicio más el cambio, columna por columna.', ecuacion: ['N₂O₄: 0,40', '   ·   ', 'NO₂: 0,40'] },
        { estado: {}, texto: 'El grado de reacción α compara lo que reaccionó con lo que había del reactivo. En el juego, 6 de 10: α = 0,6. Aquí reaccionó la quinta parte.', ecuacion: ['α = 0,10 / 0,50 = 0,2'] },
      ],
    },
    regla: {
      texto: 'La tabla de equilibrio tiene tres filas: inicio, cambio y equilibrio. En la fila de cambio, los reactivos bajan y los productos suben en la proporción de sus coeficientes. El grado de reacción α es lo que reaccionó del reactivo entre lo que había. Con la fila de equilibrio se arma Kc.',
      ecuacion: ['α = ', { frac: ['lo que reaccionó', 'lo que había'] }],
      condicion: 'las tres filas están en las mismas unidades, mol/L o moles, y el volumen no cambia; α va de 0 a 1.',
      voz: 'El cambio sigue a los coeficientes.',
    },
    mundo: {
      hecho: 'El agua casi no se separa en iones',
      parrafos: [
        ['En un vaso de agua pura, unas pocas moléculas se separan en iones, y esos iones vuelven a unirse, en un equilibrio:', { linea: ['H₂O(l) ⇌ H⁺(ac) + OH⁻(ac)'] }],
        'En un litro de agua hay 55,5 mol de moléculas, y a 25 °C solo están separadas 0,000 000 1 mol. El grado de reacción es de unas 2 moléculas por cada mil millones. Por eso el agua pura casi no conduce la electricidad.',
      ],
      pregunta: {
        texto: 'Con un grado de reacción tan pequeño, ¿qué hay más en el vaso?',
        opciones: [
          { id: 'c', texto: 'Moléculas de agua enteras, casi todas', correcta: true },
          { id: 'mitad', texto: 'Mitad moléculas y mitad iones: es un equilibrio', error: 'EQ1', siFuera: 'Bien que es un equilibrio. Pero equilibrio no quiere decir mitad y mitad: aquí queda casi todo como agua.' },
          { id: 'iones', texto: 'Iones: con el tiempo todas se separan', error: 'QM-COMPLETA', siFuera: 'Bien que la separación no se detiene. Pero los iones se unen igual de rápido: la fracción separada no crece.' },
        ],
        porque: 'Un grado de reacción cercano a cero dice que casi nada del reactivo reaccionó: el agua sigue siendo, casi toda, moléculas enteras.',
      },
      fuente: 'OpenStax, Chemistry 2e, §14.1: en agua pura a 25 °C, [H⁺] = [OH⁻] = 1,0 × 10⁻⁷ mol/L.',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['grado-reaccion'], s) },
    ahoraTu: { voz: 'Arma las tres filas antes de calcular.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['grado-reaccion'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 5: Kp y presiones parciales ----------
  // Juego: un tanque en equilibrio con Kp = 2; cada molécula dibujada vale 0,5 atm. Se reserva: el gas que no reacciona
  // (la Predice).
  const KP5 = 2, pN2O4 = p => red(p * p / KP5);
  const tanque = (p, extra = [], rot) => ({ titulo: 'Tanque', forma: 'caja', particulas: [{ e: 'NO2', n: Math.round(2 * p) }, { e: 'N2O4', n: Math.round(2 * pN2O4(p)) }, ...extra], rotulo: rot || `total: ${f(p + pN2O4(p), 1)} atm` });
  const presiones = {
    id: 'presiones-kp',
    titulo: 'Kp y presiones parciales',
    pregunta: '¿Qué presión cuenta en un equilibrio de gases?',
    temas: ['Kc y Kp'],
    pieza: 'quim-particulas',
    aprendizaje: 'Kp se arma con presiones parciales; Kp es Kc por RT elevado a Δn. Un gas inerte a volumen fijo no las cambia.',
    actividad: 'Cambiar la presión del NO₂ de un tanque en equilibrio y leer la del N₂O₄.',
    lee: { tarjetas: [
      { titulo: 'Un tanque con manómetro', texto: 'Un tanque de acero guarda la mezcla de N₂O₄ y NO₂. Su manómetro marca la presión total, en atmósferas. Esa presión la hacen entre los dos gases, cada uno con su parte.',
        pieza: 'quim-equilibrio', dibujo: OBJ('tanque', 'Tanque con manómetro') },
      { titulo: 'La parte de cada gas', texto: ['La presión parcial de un gas es la presión que hace él solo dentro de la mezcla. Se escribe con una p y el gas entre paréntesis: ', pp('NO₂'), '. Las presiones parciales suman la presión total.'], ecuacion: [pp('NO₂'), ' + ', pp('N₂O₄'), ' = presión total'] },
      { titulo: 'Qué mirar', texto: 'En el juego, cada molécula dibujada vale 0,5 atm de su gas. Cambia la presión del NO₂ y mira cuánto N₂O₄ hace falta para que el tanque siga en equilibrio.' },
    ] },
    ejemplos: ejemplosDe('presiones-kp'),
    juega: {
      consigna: 'Un tanque con N₂O₄ ⇌ 2 NO₂ en equilibrio. Elige la presión parcial del NO₂: cada molécula dibujada vale 0,5 atm.',
      mision: { texto: 'Encuentra la mezcla en equilibrio con 4 atm de presión total.', logrado: val => Math.abs(val.p + pN2O4(val.p) - 4) < 1e-9, bien: 'Listo: 2 atm de cada gas. La cuenta de la lectura no cambió.' },
      voz: 'Mira la cuenta de la lectura en cada mezcla.',
      leyenda: [{ s: pp('NO₂'), t: 'presión parcial del NO₂, en atm' }, { s: pp('N₂O₄'), t: 'presión parcial del N₂O₄, en atm' }],
      controles: [{ id: 'p', etiqueta: 'p(NO₂)', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, unidad: 'atm', decimales: 0 }],
      dibujo: val => lupa([tanque(val.p)], { alt: `Tanque con NO₂ a ${f(val.p, 0)} atm y N₂O₄ a ${f(pN2O4(val.p), 1)} atm.` }),
      lectura: val => [pp('NO₂'), '² / ', pp('N₂O₄'), ` = ${f(val.p, 0)}² / ${f(pN2O4(val.p), 1)} = ${f(KP5, 0)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Al tanque en equilibrio, con 2 atm de cada gas, se le inyecta argón, que no reacciona. El volumen y la temperatura no cambian, y la presión total sube a 6 atm. ¿Qué pasa con el equilibrio?',
      datos: ['N₂O₄(g) ⇌ 2 NO₂(g)', 'Antes, en atm: p(NO₂) = 2 y p(N₂O₄) = 2', 'El argón añade 2 atm a la presión total'],
      voz: 'Subió la presión total. ¿Y la de cada gas?',
      opciones: [
        { id: 'c', texto: 'No se desplaza: las presiones parciales siguen iguales', correcta: true },
        { id: 'menos', texto: 'Va hacia N₂O₄, porque subió la presión', error: 'EQ14', siFuera: 'Bien que al comprimir iría hacia N₂O₄. Pero aquí nadie comprimió: el NO₂ y el N₂O₄ siguen con el mismo volumen y la misma presión parcial.' },
        { id: 'baja', texto: 'Va hacia NO₂: sus presiones parciales bajaron', error: 'PAR', siFuera: 'Bien que su fracción de la mezcla bajó. Pero la presión total subió en la misma medida: cada presión parcial sigue en 2 atm.' },
        { id: 'k', texto: 'Cambia Kp, porque cambió la mezcla', error: 'EQ10', siFuera: 'Bien que la mezcla tiene un gas más. Pero Kp solo cambia con la temperatura.' },
      ],
      dibujo: lupa([tanque(2, [], 'total: 4 atm'), { titulo: 'Argón que entra', forma: 'caja', particulas: [{ e: 'Ar', n: 4 }], rotulo: '+2 atm de argón' }], { flechas: true, alt: 'El tanque con 4 NO₂ y 4 N₂O₄ (total 4 atm) y, al lado, solo el argón que se inyecta: 4 átomos, 2 atm más.' }),
      revelar: lupa([tanque(2, [], 'total: 4 atm'), tanque(2, [{ e: 'Ar', n: 4 }], 'total: 6 atm')], { flechas: true, alt: 'Antes y después de añadir argón: las mismas 4 NO₂ y 4 N₂O₄; se suman 4 átomos de argón.' }),
      coincide: 'Coincide: el argón sube la presión total, pero el NO₂ y el N₂O₄ siguen con 2 atm cada uno.',
      noCoincide: 'No se desplaza: el argón sube la presión total, pero el NO₂ y el N₂O₄ siguen con 2 atm cada uno.',
    },
    mira: {
      haz: ['Mete el argón', 'Cuenta la fracción de NO₂', 'Pasa de Kp a Kc'],
      pieza: 'quim-particulas',
      datos: lupa([tanque(2, [], 'total: 4 atm'), tanque(2, [{ e: 'Ar', n: 4 }], 'total: 6 atm')], { flechas: true, alt: 'Antes y después de añadir argón: las mismas 4 NO₂ y 4 N₂O₄; se suman 4 átomos de argón.' }).datos,
      voz: 'Cuenta la presión de cada gas, no la total.',
      pasos: [
        { estado: {}, texto: 'En el tanque hay 2 atm de NO₂ y 2 de N₂O₄. La presión parcial del NO₂ al cuadrado entre la del N₂O₄ da 2, como en el juego: es la constante con presiones, Kp.', ecuacion: [Kp, ' = ', { frac: [{ sup: [pp('NO₂'), '2'] }, pp('N₂O₄')] }, ' = 2² / 2 = ', Kf('2')] },
        { estado: {}, texto: 'El argón no cambia el volumen ni la cantidad de los otros gases: sus presiones parciales siguen en 2 atm, la cuenta sigue dando Kp y nada se desplaza.' },
        { estado: {}, texto: 'La presión parcial de un gas es su fracción de los moles por la presión total. Con el argón: 4 de 12 moléculas, por 6 atm.', ecuacion: [pp('NO₂'), ' = 4/12 · 6 = ', Pr('2 atm')] },
        { estado: {}, texto: 'Kp y Kc son del mismo equilibrio. Se pasa de una a otra con R · T elevado a Δn, los moles de gas de los productos menos los de los reactivos.', ecuacion: [Kp, ' = ', Kc, ' · ', { sup: ['(R · T)', 'Δn'] }, ';   N₂O₄ ⇌ 2 NO₂:  Δn = 2 − 1 = 1'] },
      ],
    },
    regla: {
      texto: 'La constante Kp se arma como Kc, pero con las presiones parciales de equilibrio. La presión parcial de un gas es su fracción de los moles por la presión total. De Kc a Kp se multiplica por R · T elevado a Δn. Un gas que no reacciona, a volumen fijo, no cambia las presiones parciales ni desplaza el equilibrio.',
      ecuacion: [Kp, ' = ', Kc, ' · ', { sup: ['(R · T)', 'Δn'] }],
      condicion: 'las presiones están en atm, T en kelvin y R = 0,082 atm·L/(mol·K); Δn cuenta solo los gases: productos menos reactivos.',
      voz: 'Presiones parciales, no la total.',
    },
    mundo: {
      hecho: 'En Juliaca hay el mismo 21 % de oxígeno',
      parrafos: [
        'El aire de Juliaca, a 3825 m, tiene la misma proporción de oxígeno que el de la costa: unas 21 de cada 100 moléculas. Lo que cambia es la presión total, que allá arriba es de unas 0,62 atm en vez de 1 atm.',
        'En los pulmones, el oxígeno pasa a la sangre por un equilibrio que depende de su presión parcial, no de su porcentaje. Por eso quien recién llega de la costa se cansa más rápido.',
      ],
      pregunta: {
        texto: '¿Cuál es la presión parcial del oxígeno en el aire de Juliaca?',
        opciones: [
          { id: 'c', texto: 'Unas 0,13 atm', correcta: true },
          { id: 'frac', texto: '0,21 atm, como en la costa', error: 'QM-FRACCION', siFuera: 'Bien la fracción, 0,21. Pero esa es la presión parcial donde la total es 1 atm: en Juliaca hay que multiplicarla por 0,62 atm.' },
          { id: 'total', texto: '0,62 atm', error: 'QM-TOTAL', siFuera: 'Bien la presión total de Juliaca. Pero el oxígeno hace solo su parte: 21 de cada 100 moléculas.' },
        ],
        porque: 'La presión parcial es la fracción de los moles por la presión total: 0,21 por 0,62 atm, unas 0,13 atm.',
      },
      fuente: 'Atmósfera estándar internacional: unas 0,62 atm a 3825 m (cálculo); el aire seco tiene 20,9 % de O₂ en volumen.',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['presiones-kp'], s) },
    ahoraTu: { voz: 'Fíjate si te dan presiones parciales o la total.', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['presiones-kp'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 6: Le Chatelier ----------
  // Juego: la mezcla en una jeringa de 1 L (0,25 mol de N₂O₄ y 0,30 mol de NO₂); se cambia el volumen y se mira Q justo
  // después y en el nuevo equilibrio (MQ.perturbar). Se reserva: la temperatura (la Predice).
  const vol6 = val => { const r = MQ.perturbar(EC, { moles: EQ0, V: 1, K: K0 }, { V: val.v }); return val.m === 'nuevo' ? { q: K0, moles: r.final.moles, s: r.sentido, fin: true } : { q: red(r.instante.Q), moles: r.instante.moles, s: r.sentido }; };
  const K120 = MQ.vantHoff(K0, 373, MP.DH[EC] * 1000, 393);
  const chatelier = {
    id: 'le-chatelier',
    titulo: 'Le Chatelier',
    pregunta: '¿Qué cambios mueven un equilibrio, y cuál cambia la constante?',
    temas: ['Principio de Le Chatelier'],
    pieza: 'recta',
    aprendizaje: 'Comprimir lleva al lado con menos moles de gas; calentar favorece el sentido endotérmico y cambia K; el catalizador no desplaza.',
    actividad: 'Comprimir y expandir la mezcla en una jeringa y ver hacia dónde va.',
    lee: { tarjetas: [
      { titulo: 'La mezcla en una jeringa', texto: 'La mezcla de N₂O₄ y NO₂ está ahora en una jeringa sellada de 1 L. Al empujar el émbolo, el mismo gas queda en menos volumen; al jalarlo, en más. La temperatura sigue en 100 °C.',
        pieza: 'quim-equilibrio', dibujo: OBJ('jeringa', 'Jeringa sellada de 1 L') },
      { titulo: 'Las concentraciones saltan', texto: ['La concentración es moles entre volumen. Si el volumen ', V_, ' baja a la mitad, todas las concentraciones se duplican en ese instante, antes de que la reacción responda.'] },
      { titulo: 'Qué mirar', texto: ['Elige el volumen y mira Q justo después del cambio. Luego espera el nuevo equilibrio y fíjate en los moles de NO₂ de la lectura.'] },
    ] },
    ejemplos: ejemplosDe('le-chatelier'),
    juega: {
      consigna: 'Una jeringa de 1 L con la mezcla en equilibrio a 100 °C. Cambia el volumen; mira Q justo después y espera.',
      mision: { texto: 'Comprime a 0,5 L y espera el nuevo equilibrio.', logrado: val => val.v === 0.5 && val.m === 'nuevo', bien: 'Listo: quedó menos NO₂ que antes. La mezcla fue hacia N₂O₄.' },
      voz: 'Compara los moles de NO₂ antes y después.',
      leyenda: [{ s: V_, t: 'volumen de la jeringa, en litros' }, { s: 'Q', t: 'cociente de este momento' }, { s: 'Kc', t: 'constante de equilibrio a 100 °C' }],
      controles: [{ id: 'v', etiqueta: 'V', color: 'c-i', opciones: [{ valor: 1, texto: '1 L' }, { valor: 0.5, texto: '0,5 L' }, { valor: 2, texto: '2 L' }] },
        { id: 'm', etiqueta: 'Momento', opciones: [{ valor: 'justo', texto: 'Justo después' }, { valor: 'nuevo', texto: 'Nuevo equilibrio' }] }],
      dibujo: val => ({ datos: rectaQK(vol6(val).q, K0), estado: {} }),
      lectura: val => { const x = vol6(val); return [V_, ` = ${f(val.v, 1)} L: Q ${Math.abs(x.q - Math.round(x.q * 100) / 100) < 1e-9 ? '=' : '≈'} ${f(x.q, 2)}, con ${f(x.moles.NO2, 2)} mol de NO₂`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El tubo sellado del inicio pasa de agua a 100 °C a aceite a 120 °C. Partir el N₂O₄ absorbe calor. ¿Qué pasa con Kc y con el color?',
      datos: ['N₂O₄(g) ⇌ 2 NO₂(g): la reacción directa absorbe calor', 'El N₂O₄ no tiene color; el NO₂ es pardo', 'El volumen del tubo no cambia'],
      voz: 'Hasta ahora Kc nunca cambió. ¿Y ahora?',
      opciones: [
        { id: 'c', texto: 'Kc aumenta y el tubo se oscurece', correcta: true },
        { id: 'igual', texto: 'Kc no cambia; solo se llega antes al equilibrio', error: 'EQ9', siFuera: 'Bien que con calor todo va más rápido. Pero la temperatura es justo lo único que cambia Kc.' },
        { id: 'baja', texto: 'Kc disminuye y el tubo se aclara', error: 'QM-CALOR-INV', siFuera: 'Bien que la temperatura cambia Kc. Pero el calor favorece el sentido que lo absorbe, que aquí es partir el N₂O₄ en NO₂ pardo.' },
        { id: 'q', texto: 'Kc no cambia, pero el tubo se oscurece', error: 'EQ9', siFuera: 'Bien el color. Pero las concentraciones no saltaron: si la mezcla se mueve, es porque Kc pasó a valer otro número.' },
      ],
      dibujo: { pieza: 'recta', datos: rectaQK(K0, K0, { elementos: [{ tipo: 'punto', x: K0, color: 'f', rotulo: 'Q = Kc = 0,36', fila: 2 }], alt: 'Recta numérica con Q y Kc juntos en 0,36, a 100 °C.' }), estado: {} },
      revelar: { pieza: 'recta', datos: rectaQK(K0, red(K120), { alt: `Recta numérica: a 120 °C, Kc sube a ${f(K120, 2)} y Q sigue en 0,36; la mezcla avanza hacia NO₂.` }), estado: {} },
      coincide: `Coincide: a 120 °C, Kc sube a cerca de ${f(K120, 2)}. Q quedó por debajo y la mezcla forma más NO₂, pardo.`,
      noCoincide: `A 120 °C, Kc sube a cerca de ${f(K120, 2)}. Q quedó por debajo y la mezcla forma más NO₂: el tubo se oscurece.`,
    },
    mira: {
      haz: ['Calienta el tubo', 'Mira el signo de ΔH', 'Prueba un catalizador'],
      // 11 dic (lector en frío): el dibujo sigue a los pasos; primero comprimir (Q salta a 0,72), después calentar (Kc sube).
      datos: { min: 0, max: 1.5, paso: 0.1, cada: 5, decimales: 1, variable: '', filas: 3,
        elementos: [{ tipo: 'punto', x: K0, color: 'f', rotulo: 'Kc = 0,36 a 100 °C', fila: 2 },
          { tipo: 'punto', x: 0.72, rotulo: 'Q = 0,72', fila: 1, desde: 1 }, { tipo: 'salto', a: 0.72, b: K0, fila: 1, desde: 1 },
          { tipo: 'punto', x: red(K120), color: 'f', rotulo: `Kc ≈ ${f(K120, 2)} a 120 °C`, fila: 3, desde: 2 }, { tipo: 'salto', a: K0, b: red(K120), color: 'f', fila: 3, desde: 2 }],
        alt: `Recta numérica: Kc = 0,36 a 100 °C; al comprimir, Q salta a 0,72 y vuelve hacia Kc; al calentar a 120 °C, Kc sube a ${f(K120, 2)}.` },
      voz: 'La temperatura mueve Kc; lo demás mueve Q.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el juego, al comprimir a 0,5 L las dos concentraciones se duplicaron y Q subió por encima de Kc: la mezcla fue hacia N₂O₄, el lado con menos moles de gas.', ecuacion: ['Q = 0,6² / 0,5 = 0,72 > ', Kc] },
        { estado: { corte: 2 }, texto: 'Al calentar, las concentraciones no saltan: Q sigue en 0,36. La que cambia es Kc. Como partir el N₂O₄ absorbe calor, Kc sube y la mezcla avanza hacia NO₂.', ecuacion: ['Q = 0,36 < ', Kc, ' ≈ ', Kf(f(K120, 2))] },
        { estado: { corte: 2 }, texto: 'El calor de reacción ΔH, de Cinética, dice el sentido: si es positivo, la reacción directa absorbe calor y calentar la favorece; si es negativo, calentar favorece la inversa.', ecuacion: ['N₂O₄(g) ⇌ 2 NO₂(g):   ΔH = +57 kJ/mol'] },
        { estado: { corte: 2 }, texto: 'Un catalizador acelera igual la reacción directa y la inversa: no cambia Q ni Kc. Solo hace que el equilibrio llegue antes.' },
      ],
    },
    regla: {
      texto: 'Principio de Le Chatelier: si se altera un equilibrio, la mezcla se desplaza en el sentido que reduce ese cambio. Al comprimir va hacia el lado con menos moles de gas; al expandir, hacia el que tiene más. Al calentar va en el sentido que absorbe calor, y solo entonces cambia la constante. Un catalizador no desplaza: llega antes.',
      ecuacion: ['ΔH > 0: al calentar, ', Kc, ' sube', '   ·   ', 'ΔH < 0: al calentar, ', Kc, ' baja'],
      condicion: 'se cambia una sola cosa a la vez; al cambiar el volumen, la temperatura queda fija, y solo se cuentan los moles de gas.',
      voz: 'Solo la temperatura mueve la constante.',
    },
    mundo: {
      hecho: 'El amoníaco de los abonos se fabrica en caliente',
      parrafos: [
        ['La urea y otros abonos salen del amoníaco, que se fabrica con nitrógeno del aire e hidrógeno:', { linea: ['N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)   ΔH = −92 kJ/mol'] }, 'La reacción libera calor: en frío, la constante es mayor y el equilibrio da más amoníaco.'],
        'Pero en frío la reacción es lentísima, y por eso las fábricas trabajan a unos 400 o 500 °C, con un catalizador de hierro y a presiones de unas 200 atm, que empujan la mezcla hacia el lado con menos moles de gas.',
      ],
      pregunta: {
        texto: '¿Para qué sirve el catalizador de hierro en esa fábrica?',
        opciones: [
          { id: 'c', texto: 'Para llegar antes al mismo equilibrio', correcta: true },
          { id: 'mas', texto: 'Para que el equilibrio dé más amoníaco', error: 'EQ12', siFuera: 'Bien que con él sale amoníaco más rápido. Pero acelera igual la ida y la vuelta: la mezcla de equilibrio es la misma.' },
          { id: 'k', texto: 'Para subir la constante de equilibrio', error: 'EQ12', siFuera: 'Bien que la constante importa. Pero solo cambia con la temperatura; el catalizador no la toca.' },
        ],
        porque: 'El catalizador no desplaza el equilibrio: lo alcanza antes. Lo que da más amoníaco es la presión alta; la temperatura es un punto medio entre rapidez y rendimiento.',
      },
      fuente: 'LibreTexts, Physical Chemistry, 31.10: plantas de amoníaco a 400–530 °C y 130–330 atm, con catalizador de hierro.',
    },
    resuelve: { generar: s => resolverDesde(MP.TIPOS_POR_IDEA['le-chatelier'], s) },
    ahoraTu: { voz: 'Un cambio a la vez: ¿mueve Q o mueve Kc?', generar: s => desdeGenerador(MP.TIPOS_POR_IDEA['le-chatelier'], s) },
  };

  // =====================================================================================================================
  // ---------- Glosario ----------
  const GLOSARIO = [
    { termino: 'reacción reversible', formas: ['reacción reversible', 'reacciones reversibles', 'reversible'], simple: 'Una reacción que también puede ir de regreso.',
      def: 'Reacción que ocurre en los dos sentidos a la vez: los productos vuelven a formar reactivos. Se escribe con ⇌.',
      ejemplos: ['El N₂O₄ se parte en NO₂, y el NO₂ se vuelve a unir.', 'El CO₂ entra y sale del líquido en una gaseosa cerrada.', 'Se escribe N₂O₄ ⇌ 2 NO₂.'], ver: ['equilibrio químico'] },
    { termino: 'equilibrio químico', formas: ['equilibrio químico', 'equilibrio dinámico', 'equilibrio', 'equilibrios'], simple: 'Cuando una mezcla cerrada ya no cambia, aunque siga reaccionando.',
      def: 'Estado en que la reacción directa y la inversa ocurren con la misma velocidad: las concentraciones ya no cambian.',
      ejemplos: ['Un tubo sellado que lleva horas con el mismo color.', 'Una gaseosa cerrada conserva su gas.', 'Las concentraciones quedan constantes, no iguales.'], ver: ['reacción reversible', 'reacción directa'] },
    { termino: 'reacción directa', formas: ['reacción directa', 'velocidad directa'], simple: 'El sentido que va de izquierda a derecha en la ecuación.', def: 'El sentido que va de reactivos a productos, de izquierda a derecha en la ecuación.',
      ejemplos: ['En N₂O₄ ⇌ 2 NO₂, partir el N₂O₄.', 'Su velocidad depende de cuánto reactivo hay.', 'En el equilibrio va igual de rápido que la inversa.'], ver: ['reacción inversa'] },
    { termino: 'reacción inversa', formas: ['reacción inversa', 'velocidad inversa'], def: 'El sentido que va de productos a reactivos, de derecha a izquierda en la ecuación.',
      ejemplos: ['En N₂O₄ ⇌ 2 NO₂, unir dos NO₂.', 'Empieza en cero si al inicio no hay productos.', 'Crece a medida que se forman productos.'], ver: ['reacción directa'] },
    { termino: 'constante de equilibrio', simbolo: 'Kc', formas: ['constante de equilibrio', 'constantes de equilibrio'], simple: 'El número que se repite en toda mezcla en equilibrio, a una temperatura.',
      def: 'Cociente de las concentraciones de equilibrio, productos entre reactivos, cada una elevada a su coeficiente. Solo cambia con la temperatura.',
      ejemplos: ['Con 0,5 mol/L de H₂ y de I₂ y 1 mol/L de HI, Kc vale 4.', 'No cambia al añadir o retirar una sustancia.', 'Un Kc grande dice que en el equilibrio pesan más los productos.'], ver: ['cociente de reacción'] },
    { termino: 'equilibrio heterogéneo', simple: 'Un equilibrio donde no todo es gas ni todo está disuelto.', def: 'Equilibrio con sustancias en más de un estado. Los sólidos y los líquidos puros no entran en la constante.',
      ejemplos: ['C(s) + CO₂(g) ⇌ 2 CO(g): el carbón no entra en Kc.', 'El agua líquida pura tampoco entra.', 'Un trozo más grande de sólido tiene la misma concentración.'], ver: ['constante de equilibrio'] },
    { termino: 'cociente de reacción', simbolo: 'Q', simple: 'La cuenta de la constante, hecha con lo que hay en este momento.', def: 'La cuenta de Kc con las concentraciones de este momento. Comparado con Kc, dice hacia dónde avanza la mezcla.',
      ejemplos: ['Con 1 mol/L de H₂, de I₂ y de HI, Q vale 1.', 'En el equilibrio, Q vale lo mismo que Kc.', 'Añadir un producto sube Q.'], ver: ['constante de equilibrio'] },
    { termino: 'retroceder', formas: ['retroceder', 'retrocede'], simple: 'Cuando la mezcla deshace parte de sus productos y vuelve a formar reactivos.', def: 'Avance neto de la reacción en el sentido inverso, de productos a reactivos; pasa cuando Q es mayor que Kc.',
      ejemplos: ['Al añadir NO₂, parte se une en N₂O₄.', 'Q baja mientras la mezcla retrocede.', 'Termina cuando Q vuelve a valer Kc.'], ver: ['cociente de reacción'] },
    { termino: 'desplazamiento', formas: ['desplazamiento', 'se desplaza', 'desplaza'], simple: 'Lo que avanza una mezcla hacia un lado para volver al equilibrio.', def: 'Avance de la reacción hacia los productos o hacia los reactivos, hasta que Q vuelve a valer Kc.',
      ejemplos: ['Con Q menor que Kc, hacia los productos.', 'Con Q mayor que Kc, hacia los reactivos.', 'Termina en un equilibrio con otras concentraciones.'], ver: ['cociente de reacción'] },
    { termino: 'grado de reacción', simbolo: 'α', formas: ['grado de reacción', 'grado de disociación'], simple: 'Qué parte del reactivo llegó a reaccionar.', def: 'Fracción del reactivo que reacciona hasta el equilibrio; va de 0 a 1.',
      ejemplos: ['De 10 moléculas se parten 3: α = 0,3.', 'α = 1 sería reaccionar todo.', 'En el agua pura es de unas 2 por cada mil millones.'], ver: ['tabla de equilibrio'] },
    { termino: 'tabla de equilibrio', simple: 'Un cuadro con lo que había, lo que cambió y lo que queda.', def: 'Cuadro con una columna por sustancia y tres filas: inicio, cambio y equilibrio.',
      ejemplos: ['Inicio 1,0; cambio −0,3; equilibrio 0,7 mol/L.', 'Los cambios van como los coeficientes.', 'Con su última fila se arma Kc.'], ver: ['grado de reacción'] },
    { termino: 'constante Kp', simbolo: 'Kp', formas: ['constante Kp'], simple: 'La constante de equilibrio escrita con presiones en vez de concentraciones.', def: 'Constante de equilibrio armada con las presiones parciales de los gases, cada una elevada a su coeficiente.',
      ejemplos: ['PCl₅ ⇌ PCl₃ + Cl₂ con 1; 0,5 y 0,5 atm: Kp = 0,25.', 'Vale lo mismo que Kc cuando Δn es 0.', 'Solo cambia con la temperatura.'], ver: ['constante de equilibrio'] },
    { termino: 'principio de Le Chatelier', formas: ['principio de Le Chatelier', 'Le Chatelier'], simple: 'Si molestas un equilibrio, la mezcla se mueve para reducir la molestia.', def: 'Si se altera un equilibrio, la mezcla se desplaza en el sentido que reduce, en parte, ese cambio.',
      ejemplos: ['Al comprimir, hacia el lado con menos moles de gas.', 'Al calentar, hacia el sentido que absorbe calor.', 'Al añadir un reactivo, hacia los productos.'], ver: ['desplazamiento'] },
    { termino: 'émbolo', simple: 'La pieza que se empuja o se jala dentro de una jeringa.', def: 'Pieza móvil que cierra una jeringa o un cilindro: al empujarla, el gas queda en menos volumen.',
      ejemplos: ['El de una jeringa de laboratorio.', 'Al empujarlo, el volumen baja.', 'Al jalarlo, el volumen sube.'], ver: ['principio de Le Chatelier'] },
    { termino: 'gas inerte', formas: ['gas inerte', 'gas que no reacciona'], simple: 'Un gas que está en la mezcla pero no reacciona con nada.', def: 'Gas que no participa en la reacción. A volumen fijo, sube la presión total sin cambiar las otras presiones parciales.',
      ejemplos: ['El argón en un tanque con N₂O₄ y NO₂.', 'El nitrógeno del aire en muchas reacciones.', 'A volumen fijo no desplaza el equilibrio.'], ver: ['constante de equilibrio'] },
  ];

  // ---------- Laboratorio: una mesa sin preguntas ----------
  // Mesa 3D (Mesa 5, 17 dic 2026, docs/3d.md): el recipiente donde la reacción va y vuelve, animado. Las cantidades, Q,
  // Kc y las moléculas salen de nucleo/equilibrio3d.js (que usa este mismo motor de la plantilla); la figura, la lectura
  // y los retos leen el mismo instante. Concentración naranja, Kc violeta, volumen turquesa, temperatura carmín, Q en tinta.
  const E3v = v => E3.instante(v);
  const HACIA3 = I => {
    const R = I.reaccion;
    return I.fase === 'equilibrio' ? null : I.sentido === 'directa' ? `avanza hacia ${E3.lado(R, R._prod)}` : `retrocede hacia ${E3.lado(R, R._reac)}`;
  };
  const lecturaRecipiente = v => {
    const I = E3v(v), q = E3.cifras(I.Q);
    if (I.fase === 'equilibrio') return ['Q = ', Kc, ` = ${E3.cifras(I.K)}: equilibrio; ida y vuelta igual de rápidas`];
    return [`Q = ${q} ${I.Q < I.K ? '<' : '>'} `, Kc, ` = ${E3.cifras(I.K)}: ${HACIA3(I)}`];
  };
  const MESA3D = {
    id: 'recipiente-vivo', titulo: 'El recipiente que va y vuelve', pieza: 'quim-equilibrio-3d',
    consigna: 'Gira el recipiente, elige la reacción y qué cambia a los 10 s. Corre en cámara lenta: mira la gráfica y la aguja de Q.',
    controles: [
      { id: 'r', etiqueta: 'Reacción', opciones: [{ valor: 'no2', texto: 'N₂O₄ ⇌ 2 NO₂ (absorbe calor)' }, { valor: 'nh3', texto: 'N₂ + 3 H₂ ⇌ 2 NH₃ (libera calor)' },
        { valor: 'hi', texto: 'H₂ + I₂ ⇌ 2 HI (libera calor)' }] },
      { id: 'c', etiqueta: 'A los 10 s', opciones: E3.CAMBIOS.map(x => ({ valor: x.valor, texto: x.texto })) },
      { id: 't', etiqueta: 'tiempo', min: 0, max: 24, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: E3.escena(v).datos, estado: {} }),
    lectura: lecturaRecipiente,
    invitaciones: [
      { texto: 'Pausa con la mezcla ya en equilibrio y mira el recipiente: ¿se quedó quieto?',
        logrado: v => v.c === 'nada' && E3v(v).fase === 'equilibrio', pista: 'Espera a que la aguja de Q llegue a la marca de Kc y toca Pausa.',
        bien: 'Siguen naciendo moléculas en los dos sentidos, igual de rápido: por eso nada cambia.' },
      { texto: 'Agrega reactivo y pausa mientras la aguja de Q sigue a la izquierda de Kc.',
        logrado: v => { const I = E3v(v); return v.c === 'agrega' && I.despues && I.sentido === 'directa' && I.Q < 0.9 * I.K; },
        bien: 'Sobra reactivo: Q es menor que Kc y la mezcla forma más producto.' },
      { texto: 'Reduce a la mitad el volumen del N₂O₄ y pausa cuando vuelva al equilibrio.',
        logrado: v => { const I = E3v(v); return v.r === 'no2' && v.c === 'comprime' && v.t >= 11 && I.fase === 'equilibrio'; },
        bien: 'Ahora hay más N₂O₄: gana el lado con menos moles de gas.' },
      { texto: 'Reduce a la mitad el volumen del HI y pausa justo después del cambio.',
        logrado: v => { const I = E3v(v); return v.r === 'hi' && v.c === 'comprime' && v.t >= 10 && v.t <= 12 && I.fase === 'equilibrio'; },
        bien: 'Dos moles de gas a cada lado: Q no cambia y la mezcla no se desplaza.' },
      { texto: 'Calienta el N₂O₄ y el amoniaco; guarda los dos ya en equilibrio.',
        logrado: (v, g) => {
          const ok = (x, r) => { if (x.r !== r || x.c !== 'calienta') return false; const I = E3v(x); return I.despues && I.fase === 'equilibrio'; };
          const todos = [v, ...g];
          return (ok(v, 'no2') || ok(v, 'nh3')) && todos.some(x => ok(x, 'no2')) && todos.some(x => ok(x, 'nh3'));
        },
        testigo: [{ r: 'no2', c: 'calienta', t: 20 }, { r: 'nh3', c: 'calienta', t: 20 }],
        bien: 'Kc subió en el N₂O₄ y bajó en el amoniaco: gana el sentido que absorbe calor.' },
      { texto: 'Guarda la misma reacción en el mismo instante, con y sin catalizador, cuando solo una llegó.',
        logrado: (v, g) => {
          const todos = [v, ...g], par = x => todos.find(y => y.r === x.r && y.t === x.t && y.c === (x.c === 'cataliza' ? 'nada' : 'cataliza'));
          if (v.c !== 'nada' && v.c !== 'cataliza') return false;
          const o = par(v); if (!o) return false;
          const con = v.c === 'cataliza' ? v : o, sin = v.c === 'cataliza' ? o : v;
          return E3v(con).fase === 'equilibrio' && E3v(sin).fase !== 'equilibrio';
        },
        testigo: [{ r: 'no2', c: 'nada', t: 4 }, { r: 'no2', c: 'cataliza', t: 4 }],
        bien: 'Con catalizador llega antes, pero al mismo equilibrio: Kc no cambia.' },
    ],
  };
  const LAB = [MESA3D, {
    id: 'mezcla-libre', titulo: 'Arma la mezcla y compara', pieza: 'recta',
    consigna: 'Arma una mezcla de N₂O₄ y NO₂ y elige la temperatura. Mira de qué lado de Kc cae Q.',
    controles: [
      { id: 'a', etiqueta: '[N₂O₄]', color: 'c-o', min: 0.25, max: 1, paso: 0.25, inicio: 0.5, unidad: 'mol/L', decimales: 2 },
      { id: 'b', etiqueta: '[NO₂]', color: 'c-o', min: 0.1, max: 0.6, paso: 0.1, inicio: 0.6, unidad: 'mol/L', decimales: 1 },
      { id: 'T', etiqueta: 'T', opciones: [{ valor: 100, texto: '100 °C (Kc = 0,36)' }, { valor: 80, texto: '80 °C (Kc ≈ 0,13)' }] },
    ],
    dibujo: val => ({ datos: rectaQK(qDe(val.a, val.b), kLab(val.T)), estado: {} }),
    lectura: val => { const q = qDe(val.a, val.b); return [`${f(val.a, 2)} y ${f(val.b, 1)} mol/L → Q ≈ ${f(q, 2)}: ${HACIA[MQ.sentido(q, kLab(val.T))]}`]; },
    invitaciones: [
      { texto: 'A 100 °C, arma una mezcla que ya esté en equilibrio.', logrado: val => val.T === 100 && Math.abs(qDe(val.a, val.b) - K0) < 1e-9, bien: 'Con 1 mol/L de N₂O₄ hacen falta 0,6 de NO₂: 0,6² / 1 = 0,36.' },
      { texto: 'Arma una mezcla que tenga que avanzar hacia NO₂.', logrado: val => qDe(val.a, val.b) < kLab(val.T) - 1e-9, bien: 'Q quedó menor que Kc: faltan productos.' },
      { texto: 'Con la misma mezcla, cambia la temperatura y mira si cambia el sentido.', logrado: (val, guardados) => guardados.some(g => g.a === val.a && g.b === val.b && g.T !== val.T) && guardados.some(g => g.a === val.a && g.b === val.b && g.T === val.T), bien: 'Q no cambió: se movió Kc.' },
    ],
  }];
  function kLab(T) { return T === 100 ? K0 : red(Math.round(MQ.vantHoff(K0, 373, MP.DH[EC] * 1000, 353) * 100) / 100); }

  const LETRAS_U = { A: 'un reactivo', B: 'un producto', K_c: 'constante de equilibrio con concentraciones', K_p: 'constante de equilibrio con presiones parciales', Q: 'cociente de reacción (aquí no es calor)',
    k: 'constante de velocidad de la reacción directa', v: 'velocidad de reacción', t: 'tiempo', 'α': 'grado de reacción, de 0 a 1', x: 'la concentración que se busca, en mol/L', p: 'presión parcial, en atm', T: 'temperatura, en kelvin',
    R: 'constante de los gases, 0,082 atm·L/(mol·K)', 'Δn': 'moles de gas de los productos menos los de los reactivos', V: 'volumen, en litros', 'ΔH': 'calor de reacción, en kJ/mol', s: 'sólido', g: 'gas', l: 'líquido' };
  const HISTORIA = {
    texto: 'Algunas mezclas conservan su composición aunque la transformación no haya terminado. En 1864, Cato Guldberg y Peter Waage propusieron la ley de acción de masas, que después se revisó hasta su forma moderna. No basta con decir que un sistema «se opone» a un cambio: hacen falta variables, temperatura y una comparación.',
    pregunta: '¿Cómo puede algo estar quieto si por dentro sigue cambiando?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §13.2 y §13.3', url: 'https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle' },
  };
  return {
    unidad: 'quimica.equilibrio-quimico',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/equilibrio-quimico/motor.js', '/plantillas/equilibrio-practica/motor.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/quim-equilibrio.js',
      '/nucleo/elementos.js', '/nucleo/equilibrio3d.js', '/nucleo/kit/piezas/quim-equilibrio-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/equilibrio-quimico.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: { 'recipiente-vivo': ['equilibrio-dinamico', 'cociente-q', 'le-chatelier'], 'mezcla-libre': ['cociente-q', 'le-chatelier'] },
    ideas: [dinamico, constante, cociente, tabla, presiones, chatelier],
    _probar: { P3, P4, K0, K120, EQ0, KP5, TUBOS, valoresDe, juntos, en, quieto, vol6, tras, pintar, VEQ },
  };
});
