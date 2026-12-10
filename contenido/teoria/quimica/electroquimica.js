/*
 * Teoría de «Electroquímica» (quimica.electroquimica). Molde: docs/teoria.md y docs/molde-unidad.md; unidad vecina:
 * contenido/teoria/quimica/cinetica-quimica.js (su forma). Compañera: Bruna (castora).
 *
 * Etapa 17 del plan de calidad (10 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa17/propuesta-quimica.md. Seis ideas, en este orden y con estos id:
 * 1 «Cómo funciona una pila» (`pila-galvanica`, otra Predice), 2 «La fem de una pila» (`potencial-fem`, nueva),
 * 3 «Reacciones que ocurren solas» (`espontaneidad`, otra Predice), 4 «La electrólisis» (`celda-electrolitica`, nueva),
 * 5 «La carga decide la masa» (`electrolisis-faraday`, otra Predice) y 6 «El diagrama de Pourbaix» (`pourbaix`, otra
 * Predice). La oxidación, la reducción y el balance vienen de «Reacciones químicas y balance» y no se repiten.
 *
 * Regla 1: las cuentas de electroquímica salen del motor de la escena (plantillas/celda-galvanica/motor.js: par, celda,
 * pila, voltimetro, faraday, serie, electrolizar); «Así se resuelve» y «Ahora tú» salen del motor de la práctica
 * (plantillas/electroquimica-practica/motor.js: construir), el mismo que usa su generador, que trae además el diagrama
 * de Pourbaix del zinc (PB, zona). Cuentas rehechas aparte (scratchpad quimica/verif/) y en la prueba propia
 * (electroquimica.test.js).
 *
 * Signos (se declara en la regla de la idea 1 y se vuelve a mostrar en la idea 4): en una pila, el ánodo es el polo
 * negativo y el cátodo, el positivo; en una celda electrolítica, al revés. En las dos, ánodo es donde ocurre la
 * oxidación y cátodo, donde ocurre la reducción.
 * Valores: los de academia, que son los del motor y los de la prueba del curso (Zn −0,76 V; Fe −0,44 V; Cu +0,34 V;
 * Ag +0,80 V; Cu 63,5 g/mol; F = 96 500 C/mol). La concentración se dice «1 mol/L», nunca «1 M»: M es la masa molar.
 *
 * Tabla de letras (propuesta §7, también en `letras`): E° potencial estándar de reducción, en V; E°celda, la fem; E, el
 * potencial del medio (solo en el diagrama de Pourbaix); e⁻ electrón; Q carga, en C; I corriente, en A; t tiempo, en s;
 * F constante de Faraday; n moles; nₑ moles de electrones; z moles de electrones por mol de producto; M masa molar;
 * m masa, en g; V volumen de un gas, en L; pH.
 * Mapa de colores (propuesta §8, un color fijo por magnitud): potencial violeta (c-f), electrones turquesa (c-i, como
 * en Reacciones y balance), masa naranja (c-o, como en Mol y Estequiometría), carga carmín (c-h), moles violeta (c-f,
 * como en el curso; ningún ejercicio junta moles y potencial, la prueba propia lo revisa). I, t, M, z, F, pH, los
 * metales, los iones y los nombres de los electrodos, en tinta. Sin verde.
 * Objetos de la primera pantalla (quim-electro, de prueba): la linterna y su pila (1), el multímetro sobre una pila (2),
 * el clavo en sulfato de cobre (3), el vaso con dos barras de grafito y su fuente (4), el baño de cobre con la cuchara
 * (5) y el techo de calamina (6).
 * Errores: EC1 a EC8 (docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md), EQ-01 a EQ-14
 * (docs/investigacion/etapas-17-20/quimica.electroquimica.md, por verificar) y las trampas de las preguntas de San
 * Marcos (docs/datos/admision-unmsm.csv); los QM- y F- son hipótesis.
 * Seguridad: todo ocurre en el laboratorio del colegio o en un taller; nada invita a electrolizar ni a mezclar
 * sustancias en casa.
 * Fuentes (no van al alumno): CRC Handbook (potenciales y Kps), OpenStax Chemistry 2e cap. 17, Energizer (hoja de datos
 * CR2032), American Galvanizers Association, Southern Copper Corporation (Form 10-K 2024), International Aluminium
 * Institute, USGS Water Science School.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/celda-galvanica/motor.js'),
    require('../../../plantillas/electroquimica-practica/motor.js'))
    : fabrica(root.Kit, root.MotorCelda, root.MotorElectroPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC, MP) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const red = x => Math.round(x * 1e9) / 1e9;
  const { fV, fFem, sv, f2, par, nom, art, ion, parT, datoE, semiRed, fmt } = MP;
  const E0 = id => par(id).E;
  const Art = id => art(id).replace(/^./, c => c.toUpperCase());

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const col = (c, m) => t => ({ v: c, t: String(t), m });
  const Po = col('c-f', 'potencial'), El = col('c-i', 'electrones'), Ma = col('c-o', 'masa'), Ca = col('c-h', 'carga'), Mo = col('c-f', 'moles');
  const sb = (x, s) => ({ sub: [x, s] });
  const E_ = Po('E°'), Ecel = Po('E°celda'), Ecat = Po('E°cátodo'), Ean = Po('E°ánodo'), e_ = El('e⁻'), Q_ = Ca('Q'), m_ = Ma('m'), ne_ = El('nₑ'), n_ = Mo('n'), Em_ = Po('E');
  const volt = x => Po(typeof x === 'string' ? x : fV(x)), femV = x => Po(typeof x === 'string' ? x : fFem(x));
  const gram = x => Ma(typeof x === 'string' ? x : `${fmt(x, 3)} g`), coul = x => Ca(typeof x === 'string' ? x : `${fmt(x, 0)} C`);
  const molE = x => El(typeof x === 'string' ? x : `${fmt(x, 4)} mol`), moles = x => Mo(typeof x === 'string' ? x : `${fmt(x, 4)} mol`);

  // Del motor de la práctica a la teoría: cada letra toma su color (E°, E°celda y E violeta; e⁻ y nₑ turquesa; Q carmín;
  // m naranja; n violeta). I, t, M, z, F y el pH quedan en tinta.
  const RE_LETRA = /(?<![A-Za-zÁ-úñ0-9°])(E°(?:celda|cátodo|ánodo)?|nₑ|e⁻|Q|m|n|E)(?![A-Za-zÁ-úñ0-9ₑ°⁻])/g;
  const colorDe = tok => (tok[0] === 'E' ? Po : tok === 'nₑ' || tok === 'e⁻' ? El : tok === 'Q' ? Ca : tok === 'm' ? Ma : Mo);
  function pintar(s) {
    const out = [];
    let i = 0, m;
    RE_LETRA.lastIndex = 0;
    while ((m = RE_LETRA.exec(s))) {
      if (m.index > i) out.push(s.slice(i, m.index));
      out.push(colorDe(m[1])(m[1]));
      i = RE_LETRA.lastIndex;
    }
    if (i < s.length) out.push(s.slice(i));
    return out;
  }
  const COLOR_G = { f: Po, o: Ma, h: Ca, i: El, n: Mo };
  const conv = linea => [].concat(...[].concat(linea).map(x => (typeof x === 'string' ? pintar(x) : x && x.v ? [(COLOR_G[x.v] || col(x.v))(x.t)] : [x])));
  const planoG = linea => [].concat(linea).map(x => (typeof x === 'string' ? x : x.t)).join('');
  const dat = (...l) => l.map(x => conv(x));

  // ---------- Figuras ----------
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-electro', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const CEL = (datos, estado = {}) => ({ pieza: 'quim-celda', datos, estado });
  // Una pila de dos vasos con x a la izquierda e y a la derecha. ver: { roles, electrones, iones, medidor, flujo } (lo que
  // se muestra); alambre y puente, false si todavía no están.
  function pilaDatos(x, y, ver = {}) {
    const c = MC.pila(x, y), lado = (id, k) => Object.assign({ electrodo: id, disolucion: ion(id) }, ver.roles ? { rol: c.anodo === id ? 'ánodo' : 'cátodo', polo: c.anodo === id ? '−' : '+', proceso: c.anodo === id ? 'oxidación' : 'reducción' } : {});
    const d = { tipo: 'galvanica', izq: lado(x), der: lado(y), electrones: ver.electrones ? (c.lados.catodo === 'der' ? 'der' : 'izq') : null, iones: !!ver.iones, medidor: ver.medidor ? fFem(MC.voltimetro(c, { puente: 'sal' })) : null };
    if (ver.iones && !ver.roles) { d.izq.rol = c.anodo === x ? 'ánodo' : 'cátodo'; d.der.rol = c.anodo === y ? 'ánodo' : 'cátodo'; }
    if (ver.alambre === false) d.alambre = false;
    if (ver.puente === false) d.puente = false;
    if (ver.flujo !== undefined) d.flujo = ver.flujo;
    if (ver.desde) d.desde = ver.desde;
    const an = c.anodo, ca = c.catodo;
    d.alt = `Pila de dos vasos: ${nom(x)} en ${ion(x)} a la izquierda y ${nom(y)} en ${ion(y)} a la derecha, con un voltímetro en el alambre y un puente salino entre los vasos.`
      + (ver.roles ? ` El ${nom(an)} es el ánodo, polo negativo; ${art(ca)} es el cátodo, polo positivo.` : '') + (ver.electrones ? ` Los electrones van por el alambre ${MP.del(an)} ${ca === 'Ag' ? 'a la plata' : `al ${nom(ca)}`}.` : '')
      + (ver.iones ? ' En el puente, los cationes van hacia el vaso del cátodo y los aniones hacia el del ánodo.' : '') + (ver.medidor ? ` El voltímetro marca ${fFem(c.E)}.` : '');
    return d;
  }
  const pilaFig = (x, y, ver, estado) => CEL(pilaDatos(x, y, ver), estado);
  // La escala de potenciales (pieza recta): los pares de `ids`, con sus rótulos repartidos en filas para que no choquen.
  function escala(ids, extra = [], o = {}) {
    const orden = ids.slice().sort((a, b) => E0(a) - E0(b));
    return Object.assign({ min: -2.5, max: 1, paso: 0.5, cada: 1, variable: 'E°', color: 'f', sufijo: ' V', decimales: 1, filas: 4,
      elementos: [...orden.map((x, i) => ({ tipo: 'punto', x: E0(x), rotulo: parT(x), fila: 1 + (i % 3), abierto: true })), ...extra],
      alt: `Escala de potenciales estándar de reducción, en voltios: ${orden.map(x => `${parT(x)} ${fV(E0(x))}`).join('; ')}.` }, o);
  }
  const REC = (datos, estado = {}) => ({ pieza: 'recta', datos, estado });
  const salto = (a, b, rotulo, extra = {}) => Object.assign({ tipo: 'salto', a, b, color: 'f', rotulo, fila: 0 }, extra);

  // ---------- Las alternativas de un ejemplo de nivel 3 ----------
  // Cada error lleva su valor: `por` dice qué hizo el alumno y la explicación termina con el valor exacto que eso da
  // («{v}» se reemplaza por el texto de la alternativa). La prueba propia rehace cada valor desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmtx = x => x, colorear) {
    const k = LETRAS.indexOf(L), txt = x => (typeof x === 'string' ? x : fmtx(x));
    const lista = malas.slice(0, 4).map(x => ({ t: txt(x.v), por: x.por, v: x.v }));
    lista.splice(k, 0, { t: txt(bien), bien: true, v: bien });
    if (new Set(lista.map(x => x.t)).size !== lista.length) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => {
      const por = lista[i].por.includes('{v}') ? lista[i].por.replace('{v}', lista[i].t) : lista[i].por;
      expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${por}`);
    });
    expl.push('.');
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', colorear ? colorear(txt(bien)) : txt(bien)], valores: lista.map(x => x.v), letra: L };
  }

  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» ----------
  // El dibujo de un caso: la pila sin resolver (idea 1) o el diagrama de Pourbaix (idea 6); el de su solución, resuelto.
  const dibujoDe = (o, resuelto) => {
    const d = o._datos || {};
    if (o.figura) return { datos: mapaDatos(resuelto && d.n !== undefined ? { x: d.n, y: d.E } : resuelto && d.punto ? { x: d.punto[0], y: d.punto[1] } : null), estado: {} };
    if (d.x && d.y && d.anodo) return { datos: pilaDatos(d.x, d.y, resuelto ? { roles: true, electrones: true, medidor: false } : {}), estado: {} };
    return null;
  };
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`electro-teoria|${tipo}|${s}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1), dib = dibujoDe(o, false), dibS = dibujoDe(o, true);
    return Object.assign({
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: Object.assign({ texto: antes.map(planoG).join(' '), ecuacion: conv(ultima) }, dibS ? { dibujo: dibS } : {}),
    }, dib ? { dibujo: dib } : {});
  }
  // «Así se resuelve» con las listas propias del motor (banco 'resuelve'): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`electro-resuelve|${tipo}|${s}`), 'resuelve'), dib = dibujoDe(o, false), dibS = dibujoDe(o, true);
    return Object.assign({
      enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: conv(p.texto) }, p.ecuacion ? { ecuacion: conv(p.ecuacion) } : {}, dibS && (p.tipo === 'aplica' || p.tipo === 'cuentas') ? { dibujo: dibS } : {})),
      respuesta: conv(o.respuesta),
    }, dib ? { dibujo: dib } : {});
  }

  // ---------- El diagrama de Pourbaix del zinc (los números salen del motor de la práctica: MP.PB) ----------
  const PB = MP.PB, PH0 = PB.pH0;
  const LINEAS_PB = { h: { puntos: [[0, PB.E0], [PH0, PB.E0]] }, v: { puntos: [[PH0, PB.E0], [PH0, PB.y.max]] }, i: { puntos: [[PH0, PB.E0], [14, PB.linea(14)]] } };
  const ZONAS_PB = [{ t: 'Zn²⁺', x: 2.6, y: -0.15 }, { t: 'Zn(OH)₂', x: 10.2, y: -0.15 }, { t: 'Zn', x: 4.2, y: -1.15 }];
  function mapaDatos(punto, o = {}) {
    const lineas = ['h', 'v', 'i'].map(k => Object.assign({}, LINEAS_PB[k], o.resalta === k ? { resalta: true } : {}, o.resalta && o.resalta !== k ? { tenue: true } : {}, (o.notas || {})[k] || {}));
    return { vista: 'mapa', x: { min: 0, max: 14, paso: 2, nombre: 'pH' }, y: { min: PB.y.min, max: PB.y.max, paso: 0.4, nombre: 'E', unidad: 'V' }, lineas, zonas: ZONAS_PB, punto: punto || null,
      alt: MP.altMapa(punto ? [punto.x, punto.y] : null) };
  }
  const MAPA = (punto, o, estado = {}) => ({ pieza: 'quim-electro', datos: mapaDatos(punto, o), estado });

  // Líneas de Datos que se repiten (definiciones, valores y fórmulas; nunca el paso hecho). Las del motor de la práctica.
  const D = Object.assign({}, MP.D1, { fem: MP.D2.fem, e: MP.D3.e, ag: MP.D3.ag, ac: MP.D4.ac, agua: MP.D4.agua, aguaAn: MP.D4.aguaAn, cat: MP.D4.cat,
    q: MP.D5.q, F: MP.D5.f, ne: MP.D5.ne, m: MP.D5.m, nm: MP.D5.n, min: MP.D5.min, serie: MP.D5.serie, vm: MP.D5.vm, mapa: MP.D6.mapa, zona: MP.D6.zona, lineas: MP.D6.lineas,
    polo: 'En una pila, los electrones salen del ánodo: es el polo negativo',
    polosE: 'En la electrólisis, el cátodo va unido al polo negativo de la fuente y el ánodo al positivo',
    z: 'z: moles de electrones por mol de producto, según la semirreacción',
  });

  // =====================================================================================================================
  // ---------- Idea 1: cómo funciona una pila (otra Predice: lo que se mueve dentro del puente) ----------
  // Objeto: la linterna y su pila (quim-electro). Juego: la pila de zinc y cobre del laboratorio, con el alambre y el
  // puente por conectar y el zinc a un lado o al otro. Cambia: las dos conexiones y el lado del zinc · Permanece: los dos
  // vasos · Debe verse: sin alambre o sin puente no hay corriente, y el ánodo sigue al zinc. Se reserva: lo que se
  // mueve dentro del puente, que en el juego se ve opaco (la Predice). Errores: EC1, EC2, EC3, EC4, EC5.
  const C1 = MC.pila('Zn', 'Cu');
  const anda1 = v => v.al === 'si' && v.pu === 'si';
  const lados1 = v => (v.zn === 'izq' ? ['Zn', 'Cu'] : ['Cu', 'Zn']);
  function juego1(v) {
    const [x, y] = lados1(v), d = pilaDatos(x, y, { roles: anda1(v), electrones: anda1(v), medidor: false, alambre: v.al === 'si' ? undefined : false, puente: v.pu === 'si' ? undefined : false, flujo: anda1(v) ? 0.35 : undefined });
    const marca = v.al !== 'si' ? null : fFem(MC.voltimetro(C1, { puente: v.pu === 'si' ? 'sal' : 'ninguno' }));
    d.medidor = marca;
    d.alt = `Pila de zinc y cobre con el zinc a la ${v.zn === 'izq' ? 'izquierda' : 'derecha'}. ${v.al === 'si' ? 'El alambre está conectado' : 'Falta conectar el alambre'} y ${v.pu === 'si' ? 'el puente salino está puesto' : 'falta el puente salino'}.`
      + (anda1(v) ? ` El voltímetro marca ${marca} y los electrones van por el alambre del zinc al cobre; el zinc es el ánodo, polo negativo.` : v.al === 'si' ? ` El voltímetro marca ${marca}.` : ' El voltímetro no marca.');
    return CEL(d);
  }
  const lectura1 = v => (v.al !== 'si' ? ['Sin alambre, el voltímetro no marca nada.'] : v.pu !== 'si' ? ['Sin puente salino marca ', femV(0), ': no hay corriente.']
    : ['Marca ', femV(C1.E), ': los ', e_, ` van del zinc al cobre, hacia la ${v.zn === 'izq' ? 'derecha' : 'izquierda'}.`]);

  // Ejemplos de la idea 1. Los papeles salen de MC.pila; revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: C, A, E, B, D.
  const EJEMPLOS_PG = (() => {
    const E = [];
    const semis = (a, c) => { const p = MC.celda({ anodo: a, catodo: c }); return [p.oxidacion.texto, p.reduccion.texto, p]; };
    { const [ox, rd] = semis('Mg', 'Cu');
      E.push({ nivel: 1, titulo: 'Ánodo y cátodo', enunciado: `En una pila ocurren estas semirreacciones: ${ox} y ${rd}. ¿Cuál electrodo es el ánodo?`, datos: dat(D.an, D.ca),
        solucion: [{ texto: 'El magnesio pierde electrones: se oxida. El electrodo donde ocurre la oxidación es el ánodo.', ecuacion: conv(ox) }], respuesta: ['El de magnesio'] }); }
    { const [ox, rd] = semis('Mg', 'Cu');
      E.push({ nivel: 1, titulo: 'El polo negativo', enunciado: `En una pila ocurren ${ox} y ${rd}. ¿Qué electrodo es el polo negativo?`, datos: dat(D.an, D.polo),
        solucion: [{ texto: 'Los electrones salen del electrodo donde ocurre la oxidación, que es el de magnesio. Ese es el ánodo, y en una pila el ánodo es el polo negativo.' }], respuesta: ['El de magnesio, que es el ánodo'] }); }
    { const [ox, rd] = semis('Fe', 'Ag');
      E.push({ nivel: 1, titulo: 'El camino de los electrones', enunciado: `En una pila de hierro y plata ocurren ${ox} y ${rd}. ¿Por dónde llegan los electrones del hierro a la plata?`, datos: dat(D.an, D.ca),
        figura: pilaFig('Fe', 'Ag', {}),
        solucion: [{ texto: 'Los electrones solo viajan por los metales: salen del hierro, recorren el alambre y llegan a la plata. Por el puente salino no pasan.' }], respuesta: ['Por el alambre, nunca por el puente'] }); }
    { const [ox, rd] = semis('Zn', 'Ag');
      E.push({ nivel: 1, titulo: 'El electrodo que engorda', enunciado: `En una pila de zinc y plata ocurren ${ox} y ${rd}. ¿Qué electrodo gana masa?`, datos: dat(D.an, D.ca),
        solucion: [{ texto: 'En el cátodo, cada ion Ag⁺ que gana un electrón queda pegado a la lámina como plata metálica.', ecuacion: conv(rd) }], respuesta: ['El de plata, que es el cátodo'] }); }
    { const p = MC.celda({ anodo: 'Ni', catodo: 'Ag' });
      E.push({ nivel: 1, titulo: 'Leer la notación', enunciado: `Una pila se anota ${p.notacion}. ¿Qué metal es el ánodo?`, datos: dat(D.nota, D.barras),
        solucion: [{ texto: 'En la notación, el ánodo va a la izquierda, con su ion al lado. Aquí es el níquel.', ecuacion: conv(p.oxidacion.texto) }], respuesta: ['El níquel'] }); }
    { const [ox, rd] = semis('Al', 'Cu');
      E.push({ nivel: 2, titulo: 'Hacia dónde van los aniones', enunciado: `En una pila ocurren ${ox} y ${rd}. Su puente salino tiene KCl. ¿Hacia qué vaso van los iones Cl⁻?`, datos: dat(D.an, D.ion),
        solucion: [{ texto: 'El aluminio se oxida: su electrodo es el ánodo, y en su vaso aparecen iones Al³⁺ nuevos.' }, { texto: 'Para compensar esa carga positiva, los aniones del puente, los Cl⁻, van hacia el vaso del aluminio. Los K⁺ van al otro.' }],
        respuesta: ['Hacia el vaso del aluminio, el ánodo'] }); }
    { const p = MC.celda({ anodo: 'Fe', catodo: 'Ag' });
      E.push({ nivel: 2, titulo: 'Escribir la notación', enunciado: `En una pila ocurre la reacción ${p.reaccion.texto}. ¿Cuál es su notación?`, datos: dat(D.an, D.nota, D.barras),
        solucion: [{ texto: 'El hierro pasa de Fe a Fe²⁺: se oxida y es el ánodo, que va a la izquierda con su ion.' }, { texto: 'El ion Ag⁺ se reduce a plata: su par va a la derecha, con el ion junto al puente.', ecuacion: [p.notacion] }],
        respuesta: [p.notacion] }); }
    { const p = MC.celda({ anodo: 'Mg', catodo: 'Pb' });
      E.push({ nivel: 2, titulo: 'De la notación a la reacción', enunciado: `Una pila se anota ${p.notacion}. ¿Cuál es la reacción de la pila?`, datos: dat(D.nota, D.an),
        solucion: [{ texto: 'A la izquierda está el ánodo: el magnesio se oxida. A la derecha, el ion Pb²⁺ se reduce.', ecuacion: conv(`${p.oxidacion.texto}${SEP}${p.reduccion.texto}`) },
          { texto: 'Los dos intercambian dos electrones: se suman las semirreacciones y los electrones se cancelan.', ecuacion: [p.reaccion.texto] }], respuesta: [p.reaccion.texto] }); }
    { const [ox, rd] = semis('Ni', 'Ag');
      E.push({ nivel: 2, titulo: 'La pila dibujada al revés', enunciado: `En la pila del dibujo, la plata está a la izquierda y el níquel a la derecha. Ocurren ${ox} y ${rd}. ¿Hacia qué lado van los electrones por el alambre?`, datos: dat(D.an, D.ca),
        figura: pilaFig('Ag', 'Ni', {}),
        solucion: [{ texto: 'El níquel se oxida: es el ánodo, aunque esté a la derecha.' }, { texto: 'Los electrones salen del ánodo y van al cátodo: del níquel a la plata, que aquí es hacia la izquierda.' }],
        respuesta: ['Hacia la izquierda: del níquel a la plata'] }); }
    { const [ox, rd] = semis('Zn', 'Pb');
      E.push({ nivel: 2, titulo: 'Una pila sin puente', enunciado: `En una pila ocurren ${ox} y ${rd}. Alguien retira el puente salino. ¿Sigue pasando corriente por el alambre?`, datos: dat(D.an, D.ion),
        solucion: [{ texto: 'Sin puente, en el vaso del zinc se acumulan iones Zn²⁺ y en el del plomo quedan aniones de sobra.' }, { texto: 'Esas cargas acumuladas frenan a los electrones: la corriente se corta casi al instante.' }],
        respuesta: ['No: sin puente, la corriente se corta'] }); }
    {
      const p = MC.celda({ anodo: 'Al', catodo: 'Ni' });
      const al = alternativas('FVV', [{ v: 'VFF', por: 'lee la notación al revés y cambia las tres' }, { v: 'FFV', por: 'manda los electrones del cátodo al ánodo' },
        { v: 'FVF', por: 'pone el polo positivo en el ánodo, como en una electrólisis' }, { v: 'VVV', por: 'toma el primer metal de la notación como cátodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: `Pila: ${p.notacion}. I. El aluminio es el cátodo. II. Los electrones van del aluminio al níquel. III. El níquel es el polo positivo. ¿Cuál es la secuencia correcta?`,
        datos: dat(D.nota, D.an, D.polo), alternativas: al.alternativas,
        solucion: [{ texto: 'El aluminio va a la izquierda: es el ánodo y I es falsa. Del ánodo salen los electrones hacia el níquel, y II es verdadera. El cátodo de una pila es el polo positivo: III es verdadera.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const [ox, rd] = semis('Mg', 'Ag');
      const al = alternativas('Baja la del magnesio y sube la de la plata', [{ v: 'Sube la del magnesio y baja la de la plata', por: 'cambia el ánodo por el cátodo' }, { v: 'Bajan las dos', por: 'cree que los dos metales se gastan' },
        { v: 'Suben las dos', por: 'cree que en los dos se deposita metal' }, { v: 'No cambia ninguna', por: 'cree que solo se mueven electrones, sin átomos' }], 'A');
      E.push({ nivel: 3, titulo: 'La masa de cada electrodo', enunciado: `En una pila ocurren ${ox} y ${rd}. Mientras funciona, ¿qué pasa con la masa de cada electrodo?`, datos: dat(D.an, D.ca), alternativas: al.alternativas,
        solucion: [{ texto: 'El magnesio se oxida: sus átomos pasan a la disolución como Mg²⁺ y la lámina pierde masa. En la plata, los iones Ag⁺ se depositan como metal y la lámina gana masa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const p = MC.celda({ anodo: 'Al', catodo: 'Sn' }), a = par('Al'), k = par('Sn');
      const al = alternativas(p.notacion, [{ v: `${k.red} │ ${k.ox} ║ ${a.ox} │ ${a.red}`, por: 'pone el cátodo a la izquierda' }, { v: `${a.ox} │ ${a.red} ║ ${k.red} │ ${k.ox}`, por: 'deja los iones en los extremos' },
        { v: `${a.red} │ ${k.ox} ║ ${a.ox} │ ${k.red}`, por: 'copia la ecuación: reactivos a un lado y productos al otro' }, { v: `${k.ox} │ ${k.red} ║ ${a.red} │ ${a.ox}`, por: 'pone el cátodo a la izquierda y los iones en los extremos' }], 'E');
      E.push({ nivel: 3, titulo: 'Elegir la notación', enunciado: `En una pila ocurren ${p.reduccion.texto} y ${p.oxidacion.texto}. ¿Cuál es su notación?`, datos: dat(D.an, D.nota, D.barras), alternativas: al.alternativas,
        solucion: [{ texto: 'El aluminio pierde electrones: es el ánodo y va a la izquierda. Los metales van en los extremos y los iones, junto a la doble barra.', ecuacion: [p.notacion] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Electrones por el alambre; iones por el puente', [{ v: 'Electrones por el alambre y por el puente', por: 'hace cruzar el puente a los electrones' }, { v: 'Iones por el alambre; electrones por el puente', por: 'cambia los dos caminos' },
        { v: 'Electrones por el alambre; nada por el puente', por: 'cree que el puente solo separa los vasos' }, { v: 'Iones por el alambre y por el puente', por: 'olvida que por un metal viajan electrones' }], 'B');
      E.push({ nivel: 3, titulo: 'El circuito completo', enunciado: 'Una pila de hierro y cobre enciende un foco. ¿Qué lleva la carga en cada parte del circuito?', datos: dat(D.an, D.ion), alternativas: al.alternativas,
        figura: pilaFig('Fe', 'Cu', {}),
        solucion: [{ texto: 'Por el alambre, que es un metal, viajan los electrones, del hierro al cobre. En las disoluciones y en el puente no hay electrones sueltos: ahí la carga la llevan iones.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const p = MC.celda({ anodo: 'Zn', catodo: 'Ag' });
      const al = alternativas('VFV', [{ v: 'FVF', por: 'lee la notación al revés y cambia las tres' }, { v: 'VVV', por: 'manda los aniones al vaso del cátodo' },
        { v: 'VFF', por: 'cree que el cátodo también se gasta' }, { v: 'FFV', por: 'pone el polo negativo en el cátodo' }], 'D');
      E.push({ nivel: 3, titulo: 'Polos, puente y masa', enunciado: `Pila: ${p.notacion}. I. El zinc es el polo negativo. II. Los aniones del puente van al vaso de la plata. III. El electrodo de plata gana masa. ¿Cuál es la secuencia correcta?`,
        datos: dat(D.nota, D.polo, D.ion), alternativas: al.alternativas,
        solucion: [{ texto: 'El zinc es el ánodo: polo negativo, y I es verdadera. Los aniones van al vaso del ánodo, el del zinc: II es falsa. En la plata se deposita metal: III es verdadera.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS1 = MP.TIPOS_POR_IDEA['pila-galvanica'];
  const ideaPila = {
    id: 'pila-galvanica',
    titulo: 'Cómo funciona una pila',
    pregunta: '¿Por dónde viaja la carga dentro de una pila?',
    temas: ['Celdas galvánicas y fem'],
    pieza: 'quim-celda',
    aprendizaje: 'La oxidación ocurre en el ánodo y la reducción en el cátodo. Los electrones van por el alambre; por el puente, iones.',
    actividad: 'Armar la pila de zinc y cobre con su alambre y su puente salino.',
    // Lee: la linterna, los dos vasos, el alambre y el puente, y los nombres de los electrodos. No dice qué se mueve
    // dentro del puente (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Una reacción que da corriente', texto: 'La pila de una linterna saca corriente eléctrica de una reacción redox. Dentro, una sustancia se oxida y otra se reduce, pero en lugares separados: los electrones pasan de una a otra por fuera, y en el camino encienden el foco.',
          pieza: 'quim-electro', dibujo: OBJ('linterna', 'Una linterna y su pila') },
        { titulo: 'La pila del laboratorio', texto: 'Para ver cómo funciona se arma una pila con dos vasos. En uno hay una lámina de zinc en una disolución con iones Zn²⁺; en el otro, una de cobre con iones Cu²⁺. Cada lámina es un electrodo.',
          dibujo: CEL(Object.assign(pilaDatos('Zn', 'Cu', { alambre: false, puente: false }), { alt: 'Dos vasos: zinc en una disolución de Zn²⁺ a la izquierda y cobre en una de Cu²⁺ a la derecha. El alambre con su voltímetro y el puente salino están dibujados con puntos: todavía no se conectan.' })) },
        { titulo: 'El alambre y el puente salino', texto: 'Un alambre une los dos electrodos y pasa por un voltímetro, que mide los voltios de la pila. El puente salino es un tubo con una sal disuelta, que tiene iones K⁺ y NO₃⁻; une las dos disoluciones.' },
        { titulo: 'Ánodo y cátodo', texto: 'El electrodo donde ocurre la oxidación se llama ánodo, y aquel donde ocurre la reducción, cátodo. Arma la pila y mira hacia dónde corren los electrones, y si eso cambia cuando el zinc pasa al otro lado.' },
      ],
    },
    ejemplos: EJEMPLOS_PG,
    juega: {
      consigna: 'Una pila de laboratorio: zinc en un vaso y cobre en el otro. Conecta el alambre y el puente salino, y mira el voltímetro.',
      mision: { texto: 'Haz que la pila funcione con el zinc a la derecha.', logrado: v => anda1(v) && v.zn === 'der',
        bien: 'Listo: el zinc sigue siendo el ánodo aunque cambie de lado.',
        pista: 'La pila necesita las dos conexiones: el alambre y el puente.' },
      voz: 'Prueba quitar el puente con el alambre puesto.',
      leyenda: [{ s: e_, t: 'electrones: los puntos turquesa del alambre' }, { s: Po('V'), t: 'voltímetro: mide los voltios de la pila' }, { s: '(−) y (+)', t: 'polo negativo y polo positivo' }],
      controles: [
        { id: 'zn', etiqueta: 'Zinc', opciones: [{ valor: 'izq', texto: 'a la izquierda' }, { valor: 'der', texto: 'a la derecha' }] },
        { id: 'al', etiqueta: 'Alambre', opciones: [{ valor: 'no', texto: 'sin conectar' }, { valor: 'si', texto: 'conectado' }] },
        { id: 'pu', etiqueta: 'Puente', opciones: [{ valor: 'no', texto: 'sin poner' }, { valor: 'si', texto: 'puesto' }] },
      ],
      dibujo: juego1,
      lectura: lectura1,
      resumen: { al: 'si', pu: 'si' },
      minimo: 3,
    },
    predice: {
      pregunta: 'La pila ya funciona: el voltímetro marca y los electrones corren por el alambre. ¿Qué se mueve dentro del puente salino?',
      datos: ['El puente salino tiene iones K⁺ y NO₃⁻ disueltos en agua', 'En el vaso del zinc aparecen iones Zn²⁺ nuevos; en el del cobre se gastan iones Cu²⁺'],
      voz: 'Piensa qué partículas pueden moverse dentro de un líquido.',
      opciones: [
        { id: 'c', texto: 'Iones: los NO₃⁻ hacia el vaso del zinc y los K⁺ hacia el cobre', correcta: true },
        { id: 'electrones', texto: 'Los mismos electrones, que regresan al zinc por el puente', error: 'EC1', siFuera: 'Bien que la carga tiene que dar la vuelta completa. Pero los electrones no viajan por un líquido: llegan al cobre y ahí los toman los iones Cu²⁺. En el puente se mueven iones.' },
        { id: 'aniones-e', texto: 'Iones NO₃⁻ que cargan los electrones hasta el cobre', error: 'EC2', siFuera: 'Bien que en el puente se mueven iones. Pero ningún ion lleva electrones de un vaso al otro: los NO₃⁻ van hacia el zinc, y los electrones solo viajan por el alambre.' },
        { id: 'negativos', texto: 'Solo los iones NO₃⁻; los K⁺ se quedan quietos', error: 'EC5', siFuera: 'Bien que los NO₃⁻ se mueven, hacia el vaso del zinc. Pero los K⁺ también, en sentido contrario: van al vaso del cobre, donde se gastan iones positivos.' },
      ],
      dibujo: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true }),
      revelar: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true }),
      coincide: 'Coincide: por el puente van iones. Los NO₃⁻ van hacia el zinc y los K⁺ hacia el cobre.',
      noCoincide: 'Por el puente van iones, no electrones: los NO₃⁻ hacia el vaso del zinc y los K⁺ hacia el del cobre.',
    },
    mira: {
      datos: pilaDatos('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true, desde: { roles: 1, electrones: 2, iones: 4 } }),
      voz: 'Sigamos la carga por todo el circuito.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el vaso del zinc, cada átomo deja dos electrones en la lámina y pasa a la disolución como Zn²⁺. Es una oxidación: el zinc es el ánodo.', ecuacion: conv(C1.oxidacion.texto) },
        { estado: { corte: 2 }, texto: 'Esos electrones salen por el alambre hacia el cobre. Por eso el ánodo es el polo negativo de la pila, y el cobre, el positivo.' },
        { estado: { corte: 3 }, texto: 'En el cobre, los iones Cu²⁺ de la disolución toman los electrones y se depositan como metal. Es una reducción: el cobre es el cátodo.', ecuacion: conv(C1.reduccion.texto) },
        { estado: { corte: 4 }, texto: 'En el vaso del zinc sobran cargas positivas y en el del cobre faltan. Los iones del puente lo compensan: los NO₃⁻ van hacia el zinc y los K⁺ hacia el cobre.' },
        { estado: { corte: 4 }, texto: 'Ningún electrón cruza el puente: por un líquido solo viajan iones. Sin puente, las cargas se acumulan y la corriente se corta, como viste en el juego.' },
        { estado: { corte: 4 }, texto: 'La pila se anota en una línea, con el ánodo a la izquierda. La barra separa cada metal de su disolución; la doble barra es el puente salino.', ecuacion: [C1.notacion] },
      ],
    },
    regla: {
      texto: 'En toda celda, el ánodo es el electrodo donde ocurre la oxidación y el cátodo, donde ocurre la reducción. En una pila, el ánodo es el polo negativo y el cátodo, el positivo: los electrones van del ánodo al cátodo por el alambre. Por el puente salino van iones: los aniones al ánodo y los cationes al cátodo.',
      ecuacion: [{ llave: ['Zn │ Zn²⁺'], nota: 'ánodo (−): se oxida' }, ' ║ ', { llave: ['Cu²⁺ │ Cu'], nota: 'cátodo (+): se reduce' }],
      condicion: 'la reacción ocurre sola, que es lo que pasa en una pila, también llamada celda galvánica. En una celda electrolítica, que llega en la idea 4, los signos de los polos se invierten; los nombres de los electrodos, no.',
      voz: 'Primero busca dónde ocurre la oxidación: ese es el ánodo.',
      dibujo: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true }),
    },
    mundo: {
      hecho: 'La pila alcalina se gasta por su polo negativo',
      parrafos: [
        'Una pila alcalina, como las de un control remoto, guarda dos sustancias separadas: zinc en polvo en el centro y dióxido de manganeso alrededor. Mientras la pila trabaja, el zinc se oxida y el dióxido de manganeso se reduce.',
        'Los electrones que suelta el zinc salen por el extremo plano de la pila, recorren el aparato y vuelven por el extremo que tiene el botón. Cuando casi todo el zinc se ha oxidado, la pila ya no puede dar corriente: está gastada.',
      ],
      figura: OBJ('linterna', 'El zinc va unido al extremo plano de la pila'),
      pregunta: {
        texto: '¿Qué polo de la pila alcalina va unido al zinc, y cómo se llama ese electrodo?',
        opciones: [
          { id: 'c', texto: 'El negativo: el zinc se oxida y es el ánodo', correcta: true },
          { id: 'positivo', texto: 'El positivo: el zinc se oxida y es el ánodo', error: 'EC3', siFuera: 'Bien el nombre: donde ocurre la oxidación está el ánodo. Pero en una pila los electrones salen del ánodo hacia el aparato, y por eso el ánodo es el polo negativo.' },
          { id: 'catodo', texto: 'El negativo: el zinc se reduce y es el cátodo', error: 'QM-PAPEL-REVES', siFuera: 'Bien el polo. Pero el zinc suelta electrones, así que se oxida, y el electrodo donde ocurre la oxidación es el ánodo; el cátodo es el dióxido de manganeso.' },
        ],
        porque: 'El zinc se oxida: es el ánodo. En una pila, del ánodo salen los electrones hacia el circuito, así que es el polo negativo: el extremo plano.',
      },
      fuente: 'OpenStax, Chemistry 2e, sección 17.5: pila alcalina, con ánodo de zinc y cátodo de dióxido de manganeso.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS1, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Busca primero cuál de los dos se oxida.', generar: s => desdeGenerador(TIPOS1, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 2: la fem de una pila (nueva) ----------
  // Objeto: un multímetro con sus puntas sobre una pila (quim-electro). Juego: elegir dos pares de dos electrones sobre la
  // escala de potenciales y leer el voltímetro. Cambia: los dos metales · Permanece: la escala · Debe verse: lo que marca
  // el voltímetro es la distancia entre los dos pares, y se reduce el de arriba. Se reserva: qué pasa cuando una
  // semirreacción se multiplica para igualar electrones (la Predice): en el juego todos los pares son de dos electrones,
  // y no está la plata. Errores: EQ-09 (multiplica el potencial), fem-suma (suma), EC8 (resta al revés).
  const PARES2 = ['Mg', 'Zn', 'Fe', 'Ni', 'Pb', 'Cu'];
  const pila2 = v => (v.a === v.b ? null : MC.pila(v.a, v.b));
  // La escala del juego: los seis pares, los dos elegidos rellenos y una flecha del ánodo al cátodo con la lectura.
  function escala2(v) {
    const c = pila2(v), orden = PARES2.slice().sort((a, b) => E0(a) - E0(b));
    const el = orden.map((x, i) => ({ tipo: 'punto', x: E0(x), rotulo: parT(x), fila: 1 + (i % 3), abierto: !(x === v.a || x === v.b) }));
    if (c) el.push(salto(E0(c.anodo), E0(c.catodo), fFem(c.E)));
    return { min: -2.5, max: 1, paso: 0.5, cada: 1, variable: 'E°', color: 'f', sufijo: ' V', decimales: 1, filas: 4, elementos: el,
      alt: `Escala de potenciales con seis pares: ${orden.map(x => `${parT(x)} ${fV(E0(x))}`).join('; ')}. Elegidos: ${v.a} y ${v.b}.`
        + (c ? ` Una flecha va del par ${parT(c.anodo)} al ${parT(c.catodo)}, rotulada ${fFem(c.E)}.` : ' Son el mismo par: no hay flecha.') };
  }
  const lectura2 = v => { const c = pila2(v); return c ? ['El voltímetro marca ', femV(c.E), `; cátodo: ${nom(c.catodo)}.`] : ['Dos electrodos iguales: marca ', femV(0), '.']; };
  const C2 = MC.celda({ anodo: 'Zn', catodo: 'Ag' });

  // Ejemplos de la idea 2. Las fem salen de MC.celda; revisadas aparte (electroquimica.test.js). Letras de nivel 3: D, E, B, C, A.
  const EJEMPLOS_FEM = (() => {
    const E = [], cel = (a, c) => MC.celda({ anodo: a, catodo: c });
    const cuenta = c => [Ecel, ' = ', volt(c.Ecatodo), ' − ', volt(c.Eanodo).t.startsWith('−') ? Po(`(${fV(c.Eanodo)})`) : volt(c.Eanodo), ' = ', femV(c.E)];
    E.push({ nivel: 1, titulo: 'Quién se reduce', enunciado: 'Una pila usa los pares Fe²⁺/Fe y Pb²⁺/Pb, con sus iones a 1 mol/L. ¿Qué electrodo es el cátodo?', datos: dat(datoE('Fe'), datoE('Pb'), D.ca),
      solucion: [{ texto: 'El par del plomo tiene el potencial más alto, −0,13 V contra −0,44 V: su ion es el que más tiende a ganar electrones. Se reduce el Pb²⁺, y el plomo es el cátodo.', ecuacion: conv(semiRed('Pb')) }],
      respuesta: ['El de plomo'] });
    { const c = cel('Ni', 'Cu');
      E.push({ nivel: 1, titulo: 'Una resta', enunciado: 'Una pila tiene un ánodo de níquel y un cátodo de cobre, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Ni'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'Al potencial del cátodo se le resta el del ánodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Zn', 'Fe');
      E.push({ nivel: 1, titulo: 'Dos potenciales negativos', enunciado: 'Una pila tiene un ánodo de zinc y un cátodo de hierro, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Zn'), datoE('Fe'), D.fem),
        solucion: [{ texto: 'Los dos potenciales son negativos, pero el del hierro está más arriba en la escala. Restar un número negativo es sumar su valor.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Mg', 'Pb');
      E.push({ nivel: 1, titulo: 'De la notación a la fem', enunciado: `Una pila se anota ${c.notacion}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(D.nota, datoE('Mg'), datoE('Pb'), D.fem),
        solucion: [{ texto: 'El magnesio está a la izquierda: es el ánodo. El plomo es el cátodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 1, titulo: 'El voltímetro no dice cuál', enunciado: 'Un voltímetro conectado a una pila de níquel y plata marca 1,05 V. ¿Qué electrodo es el ánodo?', datos: dat(datoE('Ni'), datoE('Ag'), D.an),
      solucion: [{ texto: 'Se reduce el par de mayor potencial, el de la plata. El otro, el níquel, se oxida: es el ánodo.', ecuacion: conv(par('Ni').red + ' → ' + par('Ni').ox + ' + 2 e⁻') }], respuesta: ['El de níquel'] });
    { const c = cel('Al', 'Cu');
      E.push({ nivel: 2, titulo: 'Con coeficientes', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'El ion Cu²⁺ se reduce: el cobre es el cátodo y el aluminio, el ánodo. Los coeficientes 2 y 3 solo igualan los electrones.' },
          { texto: 'Los potenciales se usan tal como están en la tabla, sin multiplicarlos.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 2, titulo: 'El potencial que falta', enunciado: 'Una pila con cátodo de cobre marca 1,10 V en condiciones estándar. ¿Cuál es el potencial de reducción del par de su ánodo, y de qué metal es?', datos: dat(datoE('Cu'), D.fem, datoE('Zn'), datoE('Fe')),
      solucion: [{ texto: 'De la fem se despeja el potencial del ánodo: es el del cátodo menos la fem.', ecuacion: [Ean, ' = ', volt(0.34), ' − ', femV(1.1), ' = ', volt(-0.76)] },
        { texto: 'Ese valor es el del par Zn²⁺/Zn: el ánodo es de zinc.' }], respuesta: [volt(-0.76), ': zinc'] });
    { const otros = ['Mg', 'Ni', 'Cu', 'Ag'].map(x => [x, MC.pila('Zn', x)]);
      E.push({ nivel: 2, titulo: 'La pareja que más da', enunciado: 'Se arma una pila con un electrodo de zinc y otro de magnesio, níquel, cobre o plata. ¿Con cuál de los cuatro marca más?', datos: dat(datoE('Zn'), datoE('Mg'), datoE('Ni'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'Con magnesio, el zinc pasa a ser el cátodo, porque su par está más arriba. Las cuatro fem son:', ecuacion: [otros.map(([x, c]) => `${x}: ${fFem(c.E)}`).join(SEP)] },
          { texto: 'La mayor es la del magnesio: lo que cuenta es la distancia entre los dos pares, esté el zinc arriba o abajo.' }], respuesta: ['Con magnesio'] }); }
    { const c = MC.pila('Cu', 'Mg');
      E.push({ nivel: 2, titulo: 'La pila dibujada al revés', enunciado: 'En la pila del dibujo, el cobre está a la izquierda y el magnesio a la derecha, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Cu'), datoE('Mg'), D.fem),
        figura: pilaFig('Cu', 'Mg', {}),
        solucion: [{ texto: 'El lado del dibujo no cuenta: se reduce el par de mayor potencial, el del cobre. El magnesio es el ánodo, aunque esté a la derecha.' }, { texto: 'Cátodo menos ánodo:', ecuacion: cuenta(c) }],
        respuesta: [femV(c.E)] }); }
    { const tres = [['Fe', 'Cu'], ['Ni', 'Ag'], ['Zn', 'Pb']].map(([a, k]) => [a, k, cel(a, k)]);
      E.push({ nivel: 2, titulo: 'Ordenar tres pilas', enunciado: 'Tres pilas en condiciones estándar: hierro y cobre, níquel y plata, zinc y plomo. ¿Cómo se ordenan de mayor a menor fem?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Pb'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'En cada una, el cátodo es el de mayor potencial. Las tres restas dan:', ecuacion: [tres.map(([a, k, c]) => `${a} y ${k}: ${fFem(c.E)}`).join(SEP)] },
          { texto: 'De mayor a menor: níquel y plata, hierro y cobre, zinc y plomo.' }], respuesta: ['Ni y Ag; Fe y Cu; Zn y Pb'] }); }
    // Nivel 3: cada error con su valor exacto.
    {
      const c = cel('Mg', 'Ag');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica la plata por 2: 2 · 0,80 + 2,37 = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: 0,80 + (−2,37) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.Ecatodo, por: 'no resta el ánodo' }], 'D', fFem, femV);
      E.push({ nivel: 3, titulo: 'Magnesio y plata', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Mg'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce la plata, el par de mayor potencial. El coeficiente 2 no toca el potencial.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas(-0.13, [{ v: 0.81, por: 'suma: 0,34 + 0,47 = {v}' }, { v: 0.13, por: 'resta al revés: 0,47 − 0,34 = {v}' },
        { v: -0.47, por: 'toma la fem, con signo menos, como potencial del ánodo' }, { v: 0.47, por: 'toma la fem como potencial del ánodo' }], 'E', fV, volt);
      E.push({ nivel: 3, titulo: 'El metal escondido', enunciado: 'La pila X │ X²⁺ ║ Cu²⁺ │ Cu marca 0,47 V en condiciones estándar. ¿Cuál es el potencial de reducción del par X²⁺/X?', datos: dat(D.nota, datoE('Cu'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'X está a la izquierda: es el ánodo. Se despeja su potencial: el del cátodo menos la fem.', ecuacion: [Ean, ' = ', volt(0.34), ' − ', femV(0.47), ' = ', volt(-0.13)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = cel('Al', 'Ni');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica por los coeficientes: 3 · (−0,25) − 2 · (−1,66) = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: −0,25 + (−1,66) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.errores.duplicada, por: 'duplica la fem: 2 · 1,41 = {v}' }], 'B', fFem, femV);
      E.push({ nivel: 3, titulo: 'Aluminio y níquel', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Ni'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce el ion Ni²⁺, el de mayor potencial; el aluminio es el ánodo. Los coeficientes 3 y 2 no cambian los potenciales.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = cel('Fe', 'Ag');
      const al = alternativas('VFF', [{ v: 'VVF', por: 'multiplica el potencial de la plata' }, { v: 'FFV', por: 'resta al revés y toma al hierro como cátodo' },
        { v: 'FFF', por: 'suma: 0,80 + (−0,44) = 0,36 V' }, { v: 'VVV', por: 'multiplica y además cambia el cátodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: `Pila: ${c.notacion}, en condiciones estándar. I. Su fem es 1,24 V. II. Con 2 Ag⁺ + 2 e⁻ → 2 Ag, la fem pasa a 2,04 V. III. El hierro es el cátodo. ¿Qué secuencia es correcta?`,
        datos: dat(datoE('Fe'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Cátodo menos ánodo da 1,24 V: I es verdadera. El potencial no se multiplica: II es falsa. El hierro, de menor potencial, se oxida: es el ánodo, y III es falsa.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const cu = cel('Fe', 'Cu'), ag = cel('Fe', 'Ag'), dif = red(ag.E - cu.E);
      const al = alternativas(dif, [{ v: red(ag.errores.multiplicaCoeficientes - cu.E), por: 'multiplica la plata por 2: 2,04 − 0,78 = {v}' }, { v: -dif, por: 'resta al revés' },
        { v: red(E0('Ag') + E0('Cu')), por: 'suma los cátodos: 0,80 + 0,34 = {v}' }, { v: ag.E, por: 'da solo la fem de la plata' }], 'A', fFem, femV);
      E.push({ nivel: 3, titulo: 'Dos pilas con el mismo ánodo', enunciado: 'Dos pilas tienen un ánodo de hierro: una con cátodo de cobre y la otra con cátodo de plata, en condiciones estándar. ¿Cuántos voltios más marca la de plata?', datos: dat(datoE('Fe'), datoE('Cu'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Las dos fem son:', ecuacion: [`Cu: ${fFem(cu.E)}${SEP}Ag: ${fFem(ag.E)}`] }, { texto: 'La diferencia es la distancia entre los dos cátodos en la escala: el ánodo común se cancela.', ecuacion: [femV(ag.E), ' − ', femV(cu.E), ' = ', femV(dif)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS2 = MP.TIPOS_POR_IDEA['potencial-fem'];
  const ideaFem = {
    id: 'potencial-fem',
    titulo: 'La fem de una pila',
    pregunta: '¿Cuántos voltios da una pila de dos metales?',
    temas: ['Celdas galvánicas y fem'],
    pieza: 'recta',
    aprendizaje: 'La fem es el potencial del cátodo menos el del ánodo. Se reduce el par de mayor potencial, y el potencial no se multiplica.',
    actividad: 'Elegir dos metales sobre la escala de potenciales y leer el voltímetro.',
    // Lee: el multímetro, qué es un potencial de reducción y la escala. No dice qué pasa al multiplicar una semirreacción.
    lee: {
      tarjetas: [
        { titulo: 'Una pila marca voltios', texto: 'Con las puntas de un multímetro sobre una pila se leen sus voltios. Una pila alcalina marca cerca de 1,5 V. Una pila de dos metales marca otra cosa: depende de qué metales se usen.',
          pieza: 'quim-electro', dibujo: OBJ('multimetro', 'Un multímetro sobre una pila', { lectura: '1,5 V' }) },
        { titulo: 'El potencial de un par', texto: 'Cada par, como Cu²⁺/Cu, tiene un número llamado potencial estándar de reducción, E°. Dice cuánto tiende su ion a ganar electrones y quedar como metal. Se mide en voltios, con los iones a 1 mol/L y a 25 °C: eso quiere decir «estándar», y por eso lleva «°».' },
        { titulo: 'La escala de potenciales', texto: 'Los pares se ordenan en una escala: abajo el magnesio, con −2,37 V; arriba el cobre, con +0,34 V. Elige dos metales y mira lo que marca el voltímetro de su pila.',
          pieza: 'recta', dibujo: REC(escala(PARES2)) },
      ],
    },
    ejemplos: EJEMPLOS_FEM,
    juega: {
      pieza: 'recta',
      consigna: 'Elige los dos metales de una pila. La escala muestra sus pares, y la flecha va del que se oxida al que se reduce.',
      mision: { texto: 'Arma una pila que marque exactamente 0,78 V.', logrado: v => { const c = pila2(v); return !!c && Math.abs(c.E - 0.78) < 1e-9; },
        bien: 'Esa es: la distancia entre sus dos pares en la escala.',
        pista: 'Compara lo que marca el voltímetro con la escala.' },
      voz: 'Mira la flecha de la escala cuando cambias un metal.',
      leyenda: [{ s: E_, t: 'potencial estándar de reducción de cada par' }, { s: '→', t: 'del ánodo al cátodo' }],
      controles: [
        { id: 'a', etiqueta: 'Un metal', inicio: 'Zn', opciones: PARES2.map(x => ({ valor: x, texto: nom(x) })) },
        { id: 'b', etiqueta: 'El otro', inicio: 'Cu', opciones: PARES2.slice().reverse().map(x => ({ valor: x, texto: nom(x) })) },
      ],
      dibujo: v => REC(escala2(v)),
      lectura: lectura2,
      minimo: 3,
    },
    predice: {
      pregunta: 'En una pila de zinc y plata ocurre Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag. Para igualar los electrones, la semirreacción de la plata se escribe por 2. ¿Cuánto marca el voltímetro?',
      datos: [datoE('Zn'), datoE('Ag'), 'Ag⁺ + e⁻ → Ag; por 2: 2 Ag⁺ + 2 e⁻ → 2 Ag'].map(conv),
      voz: 'Piensa si el 2 de la plata cambia su potencial.',
      opciones: [
        { id: 'c', texto: fFem(C2.E), correcta: true },
        { id: 'multiplica', texto: fFem(C2.errores.multiplicaCoeficientes), error: 'EQ-09', siFuera: 'Bien que el cátodo es la plata y que se resta el zinc. Pero el potencial no se multiplica por el coeficiente: con 2 · 0,80 + 0,76 = 2,36 V cuentas dos veces el empuje de cada electrón.' },
        { id: 'suma', texto: fFem(C2.errores.sumaSinCambiarSigno), error: 'fem-suma', siFuera: 'Bien que se usan los dos potenciales de la tabla. Pero la fem es una resta, cátodo menos ánodo: sumarlos da 0,80 + (−0,76) = 0,04 V.' },
        { id: 'reves', texto: fFem(C2.errores.restaAlReves), error: 'EC8', siFuera: 'Bien la resta de los dos valores. Pero el cátodo es el par de mayor potencial, la plata, y va primero: al revés da −1,56 V, y una pila marca un valor positivo.' },
      ],
      dibujo: REC(escala(['Zn', 'Ag'])),
      revelar: REC(escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E))])),
      coincide: 'Coincide: 1,56 V. El 2 iguala los electrones, pero el potencial de la plata sigue siendo +0,80 V.',
      noCoincide: 'Marca 1,56 V: cátodo menos ánodo, con el potencial de la plata sin multiplicar.',
    },
    mira: {
      pieza: 'recta',
      datos: escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E), { desde: 2 })]),
      voz: 'Sigamos los dos pares en la escala.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En la escala, el par Zn²⁺/Zn está en −0,76 V y el par Ag⁺/Ag en +0,80 V. La plata está más arriba.' },
        { estado: { corte: 1 }, texto: 'Se reduce el par de mayor potencial: el ion Ag⁺ gana electrones y la plata es el cátodo. El zinc se oxida: es el ánodo.', ecuacion: conv(`${C2.oxidacion.texto}${SEP}${C2.reduccion.texto}`) },
        { estado: { corte: 2 }, texto: 'La fem es la distancia entre los dos pares: el potencial del cátodo menos el del ánodo.', ecuacion: [Ecel, ' = ', volt(0.8), ' − ', Po('(−0,76 V)'), ' = ', femV(C2.E)] },
        { estado: { corte: 2 }, texto: 'Para igualar los electrones, la semirreacción de la plata se multiplica por 2. Su potencial no cambia: dice cuánto empuja cada electrón, no cuántos pasan.', ecuacion: ['2 Ag⁺ + 2 ', e_, ' → 2 Ag', SEP, E_, ' = ', volt(0.8)] },
        { estado: { corte: 2 }, texto: 'En el juego pasaba lo mismo: cada pila marcaba la distancia entre sus dos pares, sin importar el lado de cada metal.' },
      ],
    },
    regla: {
      texto: 'La fem estándar de una pila es el potencial de reducción del cátodo menos el del ánodo. Se reduce el par de mayor potencial, así que la fem sale positiva. Cuando una semirreacción se multiplica para igualar los electrones, su potencial no se multiplica.',
      ecuacion: [Ecel, ' = ', Ecat, ' − ', Ean],
      condicion: 'los iones están a 1 mol/L y la temperatura es 25 °C, que son las condiciones estándar. Con otras concentraciones la fem cambia un poco.',
      voz: 'Primero ubica los dos pares: el de arriba se reduce.',
      dibujo: REC(escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E))])),
    },
    mundo: {
      hecho: 'Una pila de botón de litio da 3 V',
      parrafos: [
        'Las pilas de botón de los relojes y de las balanzas de cocina suelen ser de litio y marcan unos 3 V, el doble que una pila alcalina. El par Li⁺/Li tiene el potencial de reducción más bajo de la tabla: −3,04 V.',
        'En esas pilas el litio se oxida en el ánodo. Con un ánodo tan abajo en la escala, la distancia hasta el par del cátodo es grande, y por eso la pila da más voltios con una sola celda.',
      ],
      pregunta: {
        texto: '¿Por qué una pila de litio da más voltios que una de zinc?',
        opciones: [
          { id: 'c', texto: 'Su ánodo está más abajo en la escala de potenciales', correcta: true },
          { id: 'cantidad', texto: 'Tiene más metal dentro que una de zinc', error: 'QM-FEM-CANTIDAD', siFuera: 'Bien que la pila depende de su metal. Pero los voltios no dependen de cuánto metal hay: una pila grande y una chica del mismo tipo marcan lo mismo. Lo que cuenta es la distancia entre los dos pares.' },
          { id: 'catodo', texto: 'El litio se reduce en el cátodo', error: 'QM-PAPEL-REVES', siFuera: 'Bien que el litio es la clave. Pero su par es el de menor potencial: el litio se oxida, así que es el ánodo, y la fem es la distancia hasta el par del cátodo.' },
        ],
        porque: 'La fem es el potencial del cátodo menos el del ánodo. El par del litio está más abajo que el del zinc, y la resta crece.',
      },
      fuente: 'Energizer, hoja de datos de la pila CR2032 (3,0 V nominales); CRC Handbook, par Li⁺/Li, −3,04 V.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS2, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Ubica primero cuál par se reduce.', generar: s => desdeGenerador(TIPOS2, s) },
  };

  const IDEAS = [ideaPila, ideaFem];

  // =====================================================================================================================
  // ---------- Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso ----------
  const GLOS_TODO = [
    // Idea 1
    { idea: 'pila-galvanica', termino: 'pila', formas: ['pila', 'pilas', 'celda galvánica', 'celdas galvánicas'], simple: 'Un aparato que saca corriente eléctrica de una reacción química.',
      def: 'Aparato en el que una reacción redox que ocurre sola da corriente eléctrica por un circuito.',
      ejemplos: ['La de zinc y cobre del laboratorio, con sus dos vasos.', 'La pila alcalina de un control remoto.', 'La batería de un celular, mientras se descarga.'], ver: ['electrodo', 'ánodo', 'cátodo'] },
    { idea: 'pila-galvanica', termino: 'electrodo', formas: ['electrodo', 'electrodos'], simple: 'La pieza de metal o de grafito por donde entra o sale la corriente.',
      def: 'Pieza conductora, casi siempre un metal o grafito, en cuya superficie ocurre la oxidación o la reducción.',
      ejemplos: ['La lámina de zinc de una pila.', 'La barra de grafito de una electrólisis.', 'La cuchara que se cubre de cobre en un baño.'], ver: ['ánodo', 'cátodo'] },
    { idea: 'pila-galvanica', termino: 'ánodo', formas: ['ánodo', 'ánodos'], simple: 'El electrodo donde una sustancia pierde electrones.',
      def: 'Electrodo donde ocurre la oxidación. En una pila es el polo negativo; en una electrólisis, el positivo.',
      ejemplos: ['El zinc de la pila de zinc y cobre: Zn → Zn²⁺ + 2 e⁻.', 'El magnesio de una pila de magnesio y plata.', 'La barra donde sale cloro al electrolizar sal fundida.'], ver: ['cátodo', 'oxidación'] },
    { idea: 'pila-galvanica', termino: 'cátodo', formas: ['cátodo', 'cátodos'], simple: 'El electrodo donde una sustancia gana electrones.',
      def: 'Electrodo donde ocurre la reducción. En una pila es el polo positivo; en una electrólisis, el negativo.',
      ejemplos: ['El cobre de la pila de zinc y cobre: Cu²⁺ + 2 e⁻ → Cu.', 'La cuchara que se cubre de metal en un baño.', 'La barra donde sale hidrógeno al electrolizar agua.'], ver: ['ánodo', 'reducción'] },
    { idea: 'pila-galvanica', termino: 'puente salino', formas: ['puente salino', 'puentes salinos'],
      def: 'Tubo con una sal disuelta que une las dos disoluciones de una pila y cierra el circuito.',
      ejemplos: ['Un tubo en U con KNO₃ disuelto.', 'Una tira de papel de filtro mojada en agua con sal.', 'Sin él, el voltímetro de la pila marca cero.'], ver: ['pila'] },
    // Idea 2
    { idea: 'potencial-fem', termino: 'potencial estándar de reducción', simbolo: 'E°', formas: ['potencial estándar de reducción', 'potenciales estándar de reducción', 'potencial de reducción', 'potenciales de reducción'],
      simple: 'Un número, en voltios: cuánto tiende el ion de un par a ganar electrones.',
      def: 'Potencial de un par, como Cu²⁺/Cu, con iones a 1 mol/L y 25 °C. Más alto, más tiende a reducirse.',
      ejemplos: ['Cu²⁺/Cu: +0,34 V.', 'Zn²⁺/Zn: −0,76 V.', 'Mg²⁺/Mg: −2,37 V, de los más bajos de la tabla.'], ver: ['fem'] },
    { idea: 'potencial-fem', termino: 'fem', formas: ['fem', 'fuerza electromotriz'], simple: 'Los voltios que da una pila: el empuje que mueve a sus electrones.',
      def: 'Lo que marca un voltímetro entre los dos electrodos de una pila. En condiciones estándar se escribe E°celda.',
      ejemplos: ['La pila de zinc y cobre: 1,10 V.', 'La pila de níquel y cobre: 0,59 V.', 'Una pila alcalina nueva: cerca de 1,5 V.'], ver: ['potencial estándar de reducción', 'pila'] },
  ];

  // Letras de la unidad (regla letras-datos): toda letra que aparece en datos o enunciados se explica aquí.
  const LETRAS_U = { E: 'potencial, en V; E° es el estándar de reducción y E°celda, la fem de una pila', Q: 'carga eléctrica, en C', I: 'corriente, en A', t: 'tiempo, en s', F: 'constante de Faraday, 96 500 C/mol',
    n: 'cantidad de sustancia, en mol', n_e: 'moles de electrones', z: 'moles de electrones por mol de producto', M: 'masa molar, en g/mol (o un metal sin nombre)', m: 'masa, en g', V: 'volumen de un gas, en L',
    C: 'coulomb, la unidad de carga (o grafito, en un electrodo)', A: 'amperio, la unidad de corriente', X: 'un metal sin nombre', p: 'la p de pH: la acidez del agua, de 0 a 14', e: 'electrón, e⁻' };
  const HISTORIA = {
    texto: 'En marzo de 1800, Alessandro Volta describió en una carta una columna de discos de zinc y de plata, separados por cartones mojados en agua con sal, que daba corriente sin parar. Años después, Michael Faraday midió cuánta sustancia transformaba cada cantidad de electricidad y publicó sus leyes de la electrólisis.',
    pregunta: '¿Cómo medirías cuánta materia transforma una corriente?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, cap. 17', url: 'https://openstax.org/books/chemistry-2e/pages/17-introduction' },
  };

  // =====================================================================================================================
  // ---------- Laboratorio (docs/teoria.md §4b): mesas sin preguntas ----------
  // La primera abre la escala a nueve pares y a los dos sentidos (el juego de la idea 3 trae seis). La segunda deposita
  // cuatro metales con la corriente y el tiempo que se quiera. Las lecturas dicen entradas y resultado, para que el caso
  // guardado se lea solo. Los retos los comprueban las mismas cuentas del motor.
  const LAB_PARES = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Pb', 'Cu', 'Ag'];
  const eLab = v => red(E0(v.ion) - E0(v.met));
  const escalaLab = v => escala(LAB_PARES, v.met === v.ion ? [] : [salto(E0(v.met), E0(v.ion), fV(eLab(v)))], { filas: 4,
    alt: `Escala de potenciales con una flecha del par ${parT(v.met)} al par ${parT(v.ion)}: E° = ${fV(eLab(v))}.` });
  const depLab = v => MC.faraday({ especie: v.x, I: v.i, s: v.t });
  const LAB_BANO = ['Cu', 'Ag', 'Ni', 'Zn'];
  const LAB = [
    {
      id: 'escala-completa', titulo: 'Cualquier metal, cualquier ion', pieza: 'recta',
      consigna: 'Elige un metal y la disolución de un ion. La flecha va del metal al ion: busca qué pares reaccionan solos.',
      controles: [
        { id: 'met', etiqueta: 'Metal', inicio: 'Zn', opciones: LAB_PARES.map(x => ({ valor: x, texto: x })) },
        { id: 'ion', etiqueta: 'Disolución', inicio: 'Cu', opciones: LAB_PARES.slice().reverse().map(x => ({ valor: x, texto: ion(x) })) },
      ],
      dibujo: v => REC(escalaLab(v)),
      lectura: v => (v.met === v.ion ? [`${v.met} en ${ion(v.ion)}: es su propio ion, no pasa nada.`] : [`${v.met} en ${ion(v.ion)}: `, E_, ' = ', volt(eLab(v)), eLab(v) > 0 ? ', ocurre sola.' : ', no ocurre.']),
      invitaciones: [
        { texto: 'Pon un metal en una disolución con la que no reaccione.', logrado: v => v.met !== v.ion && eLab(v) < 0, bien: 'El par del ion tiene menor potencial que el del metal: no le quita electrones.' },
        { texto: 'Busca la reacción de mayor E° de toda la escala.', logrado: v => v.met === 'Mg' && v.ion === 'Ag', bien: `Magnesio en Ag⁺: los dos extremos de la escala, ${fV(red(E0('Ag') - E0('Mg')))}.` },
        { texto: 'Busca el par que reacciona solo con el menor E° posible.',
          logrado: v => eLab(v) > 0 && LAB_PARES.every(a => LAB_PARES.every(b => red(E0(b) - E0(a)) <= 0 || red(E0(b) - E0(a)) >= eLab(v) - 1e-9)),
          bien: 'Muy poco, pero positivo: igual ocurre sola. Lo que manda es el signo.' },
        { texto: 'Guarda un par y el mismo par al revés.',
          logrado: (v, guardados) => v.met !== v.ion && guardados.some(g => g.met === v.ion && g.ion === v.met) && guardados.some(g => g.met === v.met && g.ion === v.ion),
          bien: 'El mismo número con el signo cambiado: solo uno de los dos sentidos ocurre solo.' },
      ],
    },
    {
      id: 'bano-libre', titulo: 'Deposita otro metal', pieza: 'quim-electro',
      consigna: 'El mismo baño, ahora con el metal que elijas. Cambia la corriente y el tiempo, y compara las masas.',
      controles: [
        { id: 'x', etiqueta: 'Metal', opciones: LAB_BANO.map(x => ({ valor: x, texto: `${x} (${ion(x)})` })) },
        { id: 'i', etiqueta: 'I', min: 1, max: 10, paso: 1, inicio: 5, unidad: 'A', decimales: 0 },
        { id: 't', etiqueta: 't', min: 965, max: 9650, paso: 965, inicio: 1930, unidad: 's', decimales: 0 },
      ],
      dibujo: v => { const r = depLab(v); return { pieza: 'quim-electro', datos: { vista: 'objeto', objeto: 'bano', I: `${v.i} A`, t: `${fmt(v.t, 0)} s`, m: `${fmt(r.g, 3)} g`, capa: Math.min(1, r.g / 40),
        alt: `Baño de ${nom(v.x)}: la fuente marca ${v.i} A, el cronómetro ${fmt(v.t, 0)} s y la balanza ${fmt(r.g, 3)} g.` }, estado: {} }; },
      lectura: v => { const r = depLab(v); return [`${v.x}: `, coul(r.Q), ' → ', molE(r.molE), ' de ', e_, ' → ', gram(r.g)]; },
      invitaciones: [
        { texto: 'Deposita más de 20 g de plata.', logrado: v => v.x === 'Ag' && depLab(v).g > 20, bien: 'Un electrón por átomo y átomos pesados: la plata junta masa rápido.' },
        { texto: 'Guarda cobre y plata con la misma corriente y el mismo tiempo.',
          logrado: (v, guardados) => ['Ag', 'Cu'].includes(v.x) && guardados.some(g => ['Ag', 'Cu'].includes(g.x) && g.x !== v.x && g.i === v.i && g.t === v.t) && guardados.some(g => g.x === v.x && g.i === v.i && g.t === v.t),
          bien: 'La misma carga, y la plata pesa más del triple: un electrón por átomo.' },
        { texto: 'Guarda dos casos del mismo metal con igual masa y distinta corriente.',
          logrado: (v, guardados) => guardados.some(g => g.x === v.x && g.i !== v.i && Math.abs(depLab(g).g - depLab(v).g) < 1e-9) && guardados.some(g => g.x === v.x && g.i === v.i && g.t === v.t),
          bien: 'La masa sigue a la carga, corriente por tiempo, no a la corriente sola.' },
        { texto: 'Busca el metal que menos masa deposita con la misma carga.', logrado: v => LAB_BANO.every(x => depLab(v).g <= depLab(Object.assign({}, v, { x })).g + 1e-12), bien: 'El níquel: dos electrones por átomo y la masa molar más baja de los cuatro.' },
      ],
    },
  ];
  const LAB_IDEAS = { 'escala-completa': ['pila-galvanica'], 'bano-libre': ['pila-galvanica'] };
  const PROBAR = { C1, PB, PH0, pintar, conv, escala, mapaDatos, pilaDatos, LAB_PARES };

  // =====================================================================================================================
  // ---------- Glosario, letras e historia ----------
  const GLOSARIO = GLOS_TODO.filter(g => IDEAS.some(i => i.id === g.idea)).map(g => { const o = Object.assign({}, g); delete o.idea; return o; });
  return {
    unidad: 'quimica.electroquimica',
    version: '0.3.0',
    estado: 'borrador',
    requiere: ['/plantillas/celda-galvanica/motor.js', '/plantillas/electroquimica-practica/motor.js', '/nucleo/kit/piezas/quim-celda.js', '/nucleo/kit/piezas/quim-electro.js', '/nucleo/kit/piezas/recta.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
    _probar: PROBAR,
  };
});
