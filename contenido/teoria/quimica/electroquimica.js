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
    require('../../../plantillas/electroquimica-practica/motor.js'), require('../../../nucleo/electro3d.js'))
    : fabrica(root.Kit, root.MotorCelda, root.MotorElectroPractica, root.Electro3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC, MP, E3) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const red = x => Math.round(x * 1e9) / 1e9;
  const { fV, fFem, sv, f2, par, nom, art, ion, parT, datoE, semiRed, fmt } = MP;
  const E0 = id => par(id).E;
  const Art = id => art(id).replace(/^./, c => c.toUpperCase());
  // Una fórmula dentro de la prosa no se parte en dos renglones: sus espacios son duros.
  // Un potencial sin unidad ni «+», para las cuentas cortas: −0,25 o 0,34.
  const sg = x => `${x < -1e-9 ? '−' : ''}${f2(x)}`;
  const nb = t => String(t).replace(/ /g, '\u00a0');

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
  // La escala de potenciales (pieza recta): los pares de `ids`, rotulados con el símbolo del metal (H₂ para el hidrógeno)
  // y repartidos en filas para que no choquen: cada rótulo va en la fila más baja donde queda a 34 px del anterior.
  const simb = id => par(id).red;
  function escala(ids, extra = [], o = {}) {
    const orden = ids.slice().sort((a, b) => E0(a) - E0(b)), px = x => (x + 2.5) * 282 / 3.5, ult = [];
    const el = orden.map(x => {
      let f = 1;
      while (ult[f] !== undefined && px(E0(x)) - ult[f] < 34) f++;
      ult[f] = px(E0(x));
      return Object.assign({ tipo: 'punto', x: E0(x), rotulo: simb(x), fila: f, abierto: true }, (o.llenos || []).includes(x) ? { abierto: false } : {});
    });
    const filas = Math.max(2, ult.length - 1);
    const r = Object.assign({ min: -2.5, max: 1, paso: 0.5, cada: 1, variable: 'E°', color: 'f', sufijo: ' V', decimales: 1, filas, elementos: [...el, ...extra],
      alt: `Escala de potenciales estándar de reducción, en voltios: ${orden.map(x => `${parT(x)} ${fV(E0(x))}`).join('; ')}.` }, o);
    delete r.llenos;
    return r;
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
    const semis = (a, c) => { const p = MC.celda({ anodo: a, catodo: c }); return [nb(p.oxidacion.texto), nb(p.reduccion.texto), p]; };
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
        solucion: [{ texto: 'A la izquierda está el ánodo: el magnesio se oxida. A la derecha, el ion Pb²⁺ se reduce.', ecuacion: conv(p.oxidacion.texto) }, { texto: 'Y en el cátodo:', ecuacion: conv(p.reduccion.texto) },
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
        { v: 'FVF', por: 'pone el polo positivo en el ánodo' }, { v: 'VVV', por: 'cree que el cátodo es el electrodo de donde salen los electrones' }], 'C');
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
      E.push({ nivel: 3, titulo: 'El circuito completo', enunciado: 'Una pila de hierro y cobre funciona, con su voltímetro en el alambre. ¿Qué lleva la carga en cada parte del circuito?', datos: dat(D.an, D.ion), alternativas: al.alternativas,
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
      haz: ['Sigue a los electrones', 'Mira el cobre', 'Mira el puente', '¿Y si no hay puente?', 'Escríbela en una línea'],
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
      condicion: 'la reacción ocurre sola, que es lo que pasa en una pila, también llamada celda galvánica. Cuando una fuente obliga a ocurrir la reacción, en la idea 4, los signos de los polos se invierten; los nombres de los electrodos, no.',
      voz: 'Primero busca dónde ocurre la oxidación: ese es el ánodo.',
      dibujo: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true }),
    },
    mundo: {
      hecho: 'La pila alcalina se gasta por su polo negativo',
      parrafos: [
        'Una pila alcalina, como las de un control remoto, guarda dos sustancias separadas: zinc en polvo en el centro y dióxido de manganeso alrededor. Mientras la pila trabaja, el zinc se oxida y el dióxido de manganeso se reduce.',
        'Los electrones que suelta el zinc salen por el extremo plano de la pila, recorren el aparato y vuelven por el extremo que tiene el botón. Cuando casi todo el zinc se ha oxidado, la pila ya no puede dar corriente: está gastada.',
      ],
      figura: OBJ('linterna', 'Una linterna y su pila alcalina'),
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
    const c = pila2(v);
    return escala(PARES2, c ? [salto(E0(c.anodo), E0(c.catodo), null)] : [], { llenos: [v.a, v.b],
      alt: `Escala de potenciales con seis pares: ${PARES2.map(x => `${parT(x)} ${fV(E0(x))}`).join('; ')}. Elegidos: ${nom(v.a)} y ${nom(v.b)}.`
        + (c ? ` Una flecha va del par ${parT(c.anodo)} al ${parT(c.catodo)}; el voltímetro marca ${fFem(c.E)}.` : ' Son el mismo par: no hay flecha.') });
  }
  const lectura2 = v => { const c = pila2(v); return c ? ['El voltímetro marca ', femV(c.E), `; cátodo: ${nom(c.catodo)}.`] : ['Dos electrodos iguales: marca ', femV(0), '.']; };
  const C2 = MC.celda({ anodo: 'Zn', catodo: 'Ag' });

  // Ejemplos de la idea 2. Las fem salen de MC.celda; revisadas aparte (electroquimica.test.js). Letras de nivel 3: D, E, B, C, A.
  const EJEMPLOS_FEM = (() => {
    const E = [], cel = (a, c) => MC.celda({ anodo: a, catodo: c });
    const cuenta = c => [Po(sg(c.Ecatodo)), ' − ', c.Eanodo < 0 ? Po(`(${sg(c.Eanodo)})`) : Po(sg(c.Eanodo)), ' = ', femV(c.E)];
    E.push({ nivel: 1, titulo: 'Quién se reduce', enunciado: 'Una pila usa los pares Fe²⁺/Fe y Pb²⁺/Pb, con sus iones a 1 mol/L. ¿Qué electrodo es el cátodo?', datos: dat(datoE('Fe'), datoE('Pb'), D.ca),
      solucion: [{ texto: 'El par del plomo tiene el potencial más alto, −0,13 V contra −0,44 V: su ion es el que más tiende a ganar electrones. Se reduce el Pb²⁺, y el plomo es el cátodo.', ecuacion: conv(semiRed('Pb')) }],
      respuesta: ['El de plomo'] });
    { const c = cel('Ni', 'Cu');
      E.push({ nivel: 1, titulo: 'Una resta', enunciado: 'Una pila tiene un ánodo de níquel y un cátodo de cobre, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Ni'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'Al potencial del cátodo se le resta el del ánodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Zn', 'Fe');
      E.push({ nivel: 1, titulo: 'Dos potenciales negativos', enunciado: 'Una pila tiene un ánodo de zinc y un cátodo de hierro, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Zn'), datoE('Fe'), D.fem),
        solucion: [{ texto: 'Los dos potenciales son negativos, pero el del hierro está más a la derecha en la escala. Restar un número negativo es sumar su valor.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Mg', 'Pb');
      E.push({ nivel: 1, titulo: 'De la notación a la fem', enunciado: `Una pila se anota ${c.notacion}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(D.nota, datoE('Mg'), datoE('Pb'), D.fem),
        solucion: [{ texto: 'El magnesio está a la izquierda: es el ánodo. El plomo es el cátodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 1, titulo: 'El voltímetro no dice cuál', enunciado: 'Un voltímetro conectado a una pila de níquel y plata marca 1,05 V. ¿Qué electrodo es el ánodo?', datos: dat(datoE('Ni'), datoE('Ag'), D.an),
      solucion: [{ texto: 'Se reduce el par de mayor potencial, el de la plata. El otro, el níquel, se oxida: es el ánodo.', ecuacion: conv(par('Ni').red + ' → ' + par('Ni').ox + ' + 2 e⁻') }], respuesta: ['El de níquel'] });
    { const c = cel('Al', 'Cu');
      E.push({ nivel: 2, titulo: 'Con coeficientes', enunciado: `En una pila ocurre ${nb(c.reaccion.texto)}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'El ion Cu²⁺ se reduce: el cobre es el cátodo y el aluminio, el ánodo. Los coeficientes 2 y 3 solo igualan los electrones.' },
          { texto: 'Los potenciales se usan tal como están en la tabla, sin multiplicarlos.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 2, titulo: 'El potencial que falta', enunciado: 'Una pila con cátodo de cobre marca 1,10 V en condiciones estándar. ¿Cuál es el potencial de reducción del par de su ánodo, y de qué metal es?', datos: dat(datoE('Cu'), D.fem, datoE('Zn'), datoE('Fe')),
      solucion: [{ texto: 'De la fem se despeja el potencial del ánodo: es el del cátodo menos la fem.', ecuacion: [Po('0,34'), ' − ', Po('1,10'), ' = ', volt(-0.76)] },
        { texto: 'Ese valor es el del par Zn²⁺/Zn: el ánodo es de zinc.' }], respuesta: [volt(-0.76), ': zinc'] });
    { const otros = ['Mg', 'Ni', 'Cu', 'Ag'].map(x => [x, MC.pila('Zn', x)]);
      E.push({ nivel: 2, titulo: 'La pareja que más da', enunciado: 'Se arma una pila con un electrodo de zinc y otro de magnesio, níquel, cobre o plata. ¿Con cuál de los cuatro marca más?', datos: dat(datoE('Zn'), datoE('Mg'), datoE('Ni'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'Con magnesio, el zinc pasa a ser el cátodo, porque su par está más a la derecha. Las cuatro fem son:', ecuacion: [otros.map(([x, c]) => `${x}: ${fFem(c.E)}`).join(SEP)] },
          { texto: 'La mayor es la del magnesio: lo que cuenta es la distancia entre los dos pares, esté el zinc a la derecha o a la izquierda.' }], respuesta: ['Con magnesio'] }); }
    { const c = MC.pila('Cu', 'Mg');
      E.push({ nivel: 2, titulo: 'La pila dibujada al revés', enunciado: 'En la pila del dibujo, el cobre está a la izquierda y el magnesio a la derecha, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Cu'), datoE('Mg'), D.fem),
        figura: pilaFig('Cu', 'Mg', {}),
        solucion: [{ texto: 'El lado del dibujo no cuenta: se reduce el par de mayor potencial, el del cobre. El magnesio es el ánodo, aunque esté a la derecha.' }, { texto: 'Cátodo menos ánodo:', ecuacion: cuenta(c) }],
        respuesta: [femV(c.E)] }); }
    { const tres = [['Fe', 'Cu'], ['Ni', 'Ag'], ['Zn', 'Pb']].map(([a, k]) => [a, k, cel(a, k)]);
      E.push({ nivel: 2, titulo: 'Ordenar tres pilas', enunciado: 'Tres pilas en condiciones estándar: hierro y cobre, níquel y plata, zinc y plomo. ¿Cómo se ordenan de mayor a menor fem?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Pb'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'En cada una, el cátodo es el de mayor potencial. Las tres restas dan:', ecuacion: [tres.map(([a, k, c]) => `${a} y ${k}: ${fFem(c.E)}`).join(';  ')] },
          { texto: 'De mayor a menor: níquel y plata, hierro y cobre, zinc y plomo.' }], respuesta: ['Ni y Ag; Fe y Cu; Zn y Pb'] }); }
    // Nivel 3: cada error con su valor exacto.
    {
      const c = cel('Mg', 'Ag');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica la plata por 2: 2 · 0,80 + 2,37 = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: 0,80 + (−2,37) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.Ecatodo, por: 'no resta el ánodo' }], 'D', fFem, femV);
      E.push({ nivel: 3, titulo: 'Magnesio y plata', enunciado: `En una pila ocurre ${nb(c.reaccion.texto)}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Mg'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce la plata, el par de mayor potencial. El coeficiente 2 no toca el potencial.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas(-0.13, [{ v: 0.81, por: 'suma: 0,34 + 0,47 = {v}' }, { v: 0.13, por: 'resta al revés: 0,47 − 0,34 = {v}' },
        { v: -0.47, por: 'toma la fem, con signo menos, como potencial del ánodo' }, { v: 0.47, por: 'toma la fem como potencial del ánodo' }], 'E', fV, volt);
      E.push({ nivel: 3, titulo: 'El metal escondido', enunciado: 'La pila X │ X²⁺ ║ Cu²⁺ │ Cu marca 0,47 V en condiciones estándar. ¿Cuál es el potencial de reducción del par X²⁺/X?', datos: dat(D.nota, datoE('Cu'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'X está a la izquierda: es el ánodo. Se despeja su potencial: el del cátodo menos la fem.', ecuacion: [Po('0,34'), ' − ', Po('0,47'), ' = ', volt(-0.13)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = cel('Al', 'Ni');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica por los coeficientes: 3 · (−0,25) − 2 · (−1,66) = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: −0,25 + (−1,66) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.errores.duplicada, por: 'duplica la fem: 2 · 1,41 = {v}' }], 'B', fFem, femV);
      E.push({ nivel: 3, titulo: 'Aluminio y níquel', enunciado: `En una pila ocurre ${nb(c.reaccion.texto)}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Ni'), D.fem), alternativas: al.alternativas,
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
    temas: ['Semirreacciones y potenciales de reducción', 'Celdas galvánicas y fem'],
    pieza: 'recta',
    aprendizaje: 'La fem es el potencial del cátodo menos el del ánodo. Se reduce el par de mayor potencial, y el potencial no se multiplica.',
    actividad: 'Elegir dos metales sobre la escala de potenciales y leer el voltímetro.',
    // Lee: el multímetro, qué es un potencial de reducción y la escala. No dice qué pasa al multiplicar una semirreacción.
    lee: {
      tarjetas: [
        { titulo: 'Una pila marca voltios', texto: 'Con las puntas de un multímetro sobre una pila se leen sus voltios. Una pila alcalina marca cerca de 1,5 V. Una pila de dos metales marca otra cosa: depende de qué metales se usen.',
          pieza: 'quim-electro', dibujo: OBJ('multimetro', 'Un multímetro sobre una pila', { lectura: '1,5 V' }) },
        { titulo: 'El potencial de un par', texto: 'Cada par, como Cu²⁺/Cu, tiene un número llamado potencial estándar de reducción, E°. Dice cuánto tiende su ion a ganar electrones y quedar como metal. Se mide en voltios, con los iones a 1 mol/L y a 25 °C: eso quiere decir «estándar», y por eso lleva «°».' },
        { titulo: 'La escala de potenciales', texto: 'Los pares se ordenan en una escala: a la izquierda el magnesio, con −2,37 V; a la derecha el cobre, con +0,34 V. Elige dos metales y mira lo que marca el voltímetro de su pila.',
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
      haz: ['Decide quién se reduce', 'Mide la distancia', 'Iguala los electrones', 'Vuelve al juego'],
      pieza: 'recta',
      datos: escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E), { desde: 2 })]),
      voz: 'Sigamos los dos pares en la escala.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En la escala, el par Zn²⁺/Zn está en −0,76 V y el par Ag⁺/Ag en +0,80 V. La plata está más a la derecha.' },
        { estado: { corte: 1 }, texto: 'Se reduce el par de mayor potencial: el ion Ag⁺ gana electrones y la plata es el cátodo. El zinc se oxida: es el ánodo.', ecuacion: conv(`${C2.oxidacion.texto}${SEP}${C2.reduccion.texto}`) },
        { estado: { corte: 2 }, texto: 'La fem es la distancia entre los dos pares: el potencial del cátodo menos el del ánodo.', ecuacion: [Ecel, ' = ', Po('0,80'), ' − ', Po('(−0,76)'), ' = ', femV(C2.E)] },
        { estado: { corte: 2 }, texto: 'Para igualar los electrones, la semirreacción de la plata se multiplica por 2. Su potencial no cambia: dice cuánto empuja cada electrón, no cuántos pasan.', ecuacion: ['2 Ag⁺ + 2 ', e_, ' → 2 Ag', SEP, E_, ' = ', volt(0.8)] },
        { estado: { corte: 2 }, texto: 'En el juego pasaba lo mismo: cada pila marcaba la distancia entre sus dos pares, sin importar el lado de cada metal.' },
      ],
    },
    regla: {
      texto: 'La fem estándar de una pila es el potencial de reducción del cátodo menos el del ánodo. Se reduce el par de mayor potencial, así que la fem sale positiva. Cuando una semirreacción se multiplica para igualar los electrones, su potencial no se multiplica.',
      ecuacion: [Ecel, ' = ', Ecat, ' − ', Ean],
      condicion: 'los iones están a 1 mol/L y la temperatura es 25 °C, que son las condiciones estándar. Con otras concentraciones la fem cambia un poco.',
      voz: 'Primero ubica los dos pares: el de la derecha se reduce.',
      dibujo: REC(escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E))])),
    },
    mundo: {
      hecho: 'Una pila de botón de litio da 3 V',
      parrafos: [
        'Las pilas de botón planas y anchas, como las de las balanzas de cocina, suelen ser de litio y marcan unos 3 V, el doble que una pila alcalina. El par Li⁺/Li tiene uno de los potenciales de reducción más bajos de la tabla: −3,04 V.',
        'En esas pilas el litio se oxida en el ánodo. Con un ánodo tan a la izquierda en la escala, la distancia hasta el par del cátodo es grande, y por eso la pila da más voltios con una sola celda.',
      ],
      pregunta: {
        texto: '¿Por qué una pila de litio da más voltios que una de zinc?',
        opciones: [
          { id: 'c', texto: 'Su ánodo está más a la izquierda en la escala', correcta: true },
          { id: 'cantidad', texto: 'Tiene más metal dentro que una de zinc', error: 'QM-FEM-CANTIDAD', siFuera: 'Bien que la pila depende de su metal. Pero los voltios no dependen de cuánto metal hay: una pila grande y una chica del mismo tipo marcan lo mismo. Lo que cuenta es la distancia entre los dos pares.' },
          { id: 'catodo', texto: 'El litio se reduce en el cátodo', error: 'QM-PAPEL-REVES', siFuera: 'Bien que el litio es la clave. Pero su par es el de menor potencial: el litio se oxida, así que es el ánodo, y la fem es la distancia hasta el par del cátodo.' },
        ],
        porque: 'La fem es el potencial del cátodo menos el del ánodo. El par del litio está más a la izquierda que el del zinc, y la resta crece.',
      },
      fuente: 'Energizer, hoja de datos de la pila CR2032 (3,0 V nominales); CRC Handbook, par Li⁺/Li, −3,04 V.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS2, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Ubica primero cuál par se reduce.', generar: s => desdeGenerador(TIPOS2, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 3: reacciones que ocurren solas (otra Predice: qué metal burbujea en un ácido) ----------
  // Objeto: un clavo de hierro en un vaso con sulfato de cobre (quim-electro). Juego: un metal en la disolución de un ion,
  // con la flecha sobre la escala (seis pares, sin el hidrógeno). Cambia: el metal y el ion · Permanece: la escala · Debe
  // verse: el metal reacciona cuando el par del ion está más arriba que el suyo, y el E° sale positivo. Se reserva: el par
  // H⁺/H₂ (la Predice: el ácido). Errores: QM-ACIDO-TODO (todo metal reacciona con un ácido), QM-ESCALA-REVES, EC8.
  const PARES3 = ['Mg', 'Zn', 'Fe', 'Ni', 'Cu', 'Ag'];
  const e3 = v => red(E0(v.ion) - E0(v.met));
  const lectura3 = v => (v.met === v.ion ? [`${simb(v.met)} en ${ion(v.ion)}: su propio ion, no cambia nada.`]
    : [`${simb(v.met)} en ${ion(v.ion)}: `, E_, ' = ', volt(e3(v)), e3(v) > 0 ? `; se cubre de ${nom(v.ion)}.` : '; no pasa nada.']);
  const escala3 = v => escala(PARES3, v.met === v.ion ? [] : [salto(E0(v.met), E0(v.ion), null)], { llenos: [v.met, v.ion],
    alt: `Escala de potenciales con seis pares. Una lámina de ${nom(v.met)} en una disolución de ${ion(v.ion)}` + (v.met === v.ion ? ': es su propio ion.' : `: una flecha va del par ${parT(v.met)} al ${parT(v.ion)}; E° = ${fV(e3(v))}.`) });
  const EZ = red(0 - E0('Zn')), ECU = red(0 - E0('Cu'));

  // Ejemplos de la idea 3. Los E° salen de la tabla del motor; revisados aparte (electroquimica.test.js). Letras de nivel 3: B, D, A, C, E.
  const EJEMPLOS_ESP = (() => {
    const E = [];
    const cuenta = (rd, ox) => { const v = red(E0(rd) - E0(ox)), b = E0(ox) < 0 ? Po(`(${sg(E0(ox))})`) : Po(sg(E0(ox))); return [Po(sg(E0(rd))), ' − ', b, ' = ', volt(v)]; };
    E.push({ nivel: 1, titulo: 'El signo manda', enunciado: 'Se mete una lámina de níquel en una disolución 1 mol/L de Cu²⁺. ¿Ocurre sola una reacción?', datos: dat(datoE('Ni'), datoE('Cu'), D.e),
      solucion: [{ texto: 'El Cu²⁺ se reduciría y el níquel se oxidaría.', ecuacion: cuenta('Cu', 'Ni') }, { texto: 'El E° es positivo: ocurre sola. El níquel se cubre de cobre.' }], respuesta: ['Sí: ', volt(0.59)] });
    E.push({ nivel: 1, titulo: 'Al revés no', enunciado: 'Se mete una lámina de cobre en una disolución 1 mol/L de Zn²⁺. ¿Ocurre sola una reacción?', datos: dat(datoE('Zn'), datoE('Cu'), D.e),
      solucion: [{ texto: 'El Zn²⁺ tendría que reducirse y el cobre oxidarse.', ecuacion: cuenta('Zn', 'Cu') }, { texto: 'El E° es negativo: no ocurre. La lámina queda igual.' }], respuesta: ['No: ', volt(-1.1)] });
    E.push({ nivel: 1, titulo: 'El agente oxidante', enunciado: 'En la reacción Zn + Cu²⁺ → Zn²⁺ + Cu, ¿cuál es el agente oxidante?', datos: dat(D.ag, D.ox),
      solucion: [{ texto: 'El ion Cu²⁺ gana dos electrones y queda como cobre: se reduce. La especie que se reduce es el agente oxidante.', ecuacion: conv(semiRed('Cu')) }], respuesta: ['El ion Cu²⁺'] });
    E.push({ nivel: 1, titulo: 'Plata en ácido', enunciado: 'Se echa un anillo de plata en ácido clorhídrico, que tiene iones H⁺ a 1 mol/L. ¿Ocurre sola una reacción?', datos: dat(datoE('Ag'), 'E°(H⁺/H₂) = 0,00 V', D.e),
      solucion: [{ texto: 'El H⁺ tendría que reducirse a hidrógeno y la plata oxidarse.', ecuacion: cuenta('H2', 'Ag') }, { texto: 'Negativo: la plata no reacciona con el ácido.' }], respuesta: ['No: ', volt(-0.8)] });
    E.push({ nivel: 1, titulo: 'Muy poco, pero positivo', enunciado: 'Se mete una lámina de estaño en una disolución 1 mol/L de Pb²⁺. ¿Ocurre sola una reacción?', datos: dat('E°(Sn²⁺/Sn) = −0,14 V', datoE('Pb'), D.e),
      solucion: [{ texto: 'El Pb²⁺ se reduciría y el estaño se oxidaría.', ecuacion: cuenta('Pb', 'Sn') }, { texto: 'Es muy poco, pero es positivo: ocurre sola. Lo que decide es el signo.' }], respuesta: ['Sí: ', volt(0.01)] });
    E.push({ nivel: 2, titulo: 'Un tanque de hierro', enunciado: '¿Se puede guardar una disolución de CuSO₄, con iones Cu²⁺, en un tanque de hierro sin que el tanque se gaste?', datos: dat(datoE('Fe'), datoE('Cu'), D.e),
      solucion: [{ texto: 'Si el hierro reaccionara, el Cu²⁺ se reduciría y el hierro se oxidaría.', ecuacion: cuenta('Cu', 'Fe') }, { texto: 'Es positivo: la reacción ocurre sola. El hierro se disuelve como Fe²⁺ y el tanque se gasta.' }],
      respuesta: ['No: el hierro reacciona'] });
    E.push({ nivel: 2, titulo: 'La que sí ocurre', enunciado: `¿Ocurre sola la reacción ${nb('Pb + Ni²⁺ → Pb²⁺ + Ni')}? Si no, ¿cuál ocurre?`, datos: dat(datoE('Ni'), datoE('Pb'), D.e),
      solucion: [{ texto: 'Así escrita, se reduce el Ni²⁺ y se oxida el plomo.', ecuacion: cuenta('Ni', 'Pb') }, { texto: 'Es negativo: no ocurre. Ocurre sola la inversa, con el mismo número y el signo cambiado.', ecuacion: ['Ni + Pb²⁺ → Ni²⁺ + Pb', SEP, E_, ' = ', volt(0.12)] }],
      respuesta: [`No; ocurre ${nb('Ni + Pb²⁺ → Ni²⁺ + Pb')}`] });
    E.push({ nivel: 2, titulo: 'Sacar el hierro', enunciado: 'Se quiere sacar el hierro de una disolución de FeSO₄, con iones Fe²⁺, metiendo otro metal. ¿Cuál sirve: cobre, plata, zinc o níquel?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Cu'), datoE('Ag')),
      solucion: [{ texto: 'Para que el Fe²⁺ se reduzca, el otro metal debe oxidarse, y el E° tiene que salir positivo: su par debe estar más a la izquierda que el del hierro.' }, { texto: 'Solo el zinc está más a la izquierda.', ecuacion: cuenta('Fe', 'Zn') }],
      respuesta: ['El zinc'] });
    E.push({ nivel: 2, titulo: 'El mejor reductor', enunciado: 'Entre magnesio, hierro y cobre, ¿cuál es el agente reductor más fuerte?', datos: dat(datoE('Mg'), datoE('Fe'), datoE('Cu'), D.ag),
      solucion: [{ texto: 'El agente reductor se oxida. Se oxida con más facilidad el metal cuyo par está más a la izquierda en la escala.' }, { texto: 'El más bajo es el magnesio, con −2,37 V: es el reductor más fuerte de los tres.' }], respuesta: ['El magnesio'] });
    E.push({ nivel: 2, titulo: 'Un metal, dos disoluciones', enunciado: 'Una lámina de níquel se mete en una disolución de Cu²⁺ y otra igual, en una de Zn²⁺. ¿En cuál ocurre una reacción?', datos: dat(datoE('Zn'), datoE('Ni'), datoE('Cu'), D.e),
      solucion: [{ texto: 'Con el Cu²⁺:', ecuacion: cuenta('Cu', 'Ni') }, { texto: 'Con el Zn²⁺:', ecuacion: cuenta('Zn', 'Ni') }, { texto: 'Solo la primera es positiva.' }], respuesta: ['Solo en la de Cu²⁺'] });
    // Nivel 3
    {
      const al = alternativas('Sí: E° = +1,24 V', [{ v: 'No: E° = −1,24 V', por: 'resta al revés, el hierro menos la plata' }, { v: 'Sí: E° = +0,36 V', por: 'suma: 0,80 + (−0,44) = 0,36 V' },
        { v: 'Sí: E° = +2,04 V', por: 'multiplica la plata por 2: 2 · 0,80 + 0,44 = 2,04 V' }, { v: 'No: E° = +1,24 V', por: 'calcula bien, pero cree que un E° positivo no ocurre' }], 'B');
      E.push({ nivel: 3, titulo: 'Hierro en plata', enunciado: 'Se mete un clavo de hierro en una disolución 1 mol/L de AgNO₃, que tiene iones Ag⁺. Ocurriría ' + nb('Fe + 2 Ag⁺ → Fe²⁺ + 2 Ag') + '. ¿Ocurre sola, y con qué E°?', datos: dat(datoE('Fe'), datoE('Ag'), D.e), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce el Ag⁺ y se oxida el hierro; el 2 no toca el potencial.', ecuacion: cuenta('Ag', 'Fe') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('De cobre', [{ v: 'De zinc', por: 'da −0,13 − (−0,76) = +0,63 V' }, { v: 'De hierro', por: 'da +0,31 V' },
        { v: 'De níquel', por: 'da +0,12 V' }, { v: 'De magnesio', por: 'da +2,24 V: los cuatro se gastan' }], 'D');
      E.push({ nivel: 3, titulo: 'El recipiente que aguanta', enunciado: 'Se quiere guardar una disolución 1 mol/L de Pb(NO₃)₂, con iones Pb²⁺. ¿De qué metal debe ser el recipiente para que no reaccione?', datos: dat(datoE('Mg'), datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Pb'), datoE('Cu')), alternativas: al.alternativas,
        solucion: [{ texto: 'El recipiente no reacciona si su par está más a la derecha que el del plomo: así el E° sale negativo. De la lista, solo el cobre.', ecuacion: cuenta('Pb', 'Cu') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Ag⁺', [{ v: 'Zn²⁺', por: 'lee la escala al revés' }, { v: 'Ag', por: 'elige el metal y no su ion: la plata metálica no gana electrones' },
        { v: 'Zn', por: 'elige el reductor más fuerte' }, { v: 'Fe²⁺', por: 'se queda con el ion del medio de la escala' }], 'A');
      E.push({ nivel: 3, titulo: 'El oxidante más fuerte', enunciado: 'Se comparan los pares Zn²⁺/Zn, Fe²⁺/Fe y Ag⁺/Ag. ¿Cuál especie es el agente oxidante más fuerte?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ag'), D.ag), alternativas: al.alternativas,
        solucion: [{ texto: 'El agente oxidante se reduce: es el ion de un par. El que más tiende a reducirse es el del par más alto, Ag⁺/Ag, con +0,80 V.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFV', [{ v: 'VVV', por: 'cree que todo metal desplaza al ion de otro' }, { v: 'FVF', por: 'lee la escala al revés' },
        { v: 'VFF', por: 'confunde el agente reductor con el oxidante' }, { v: 'FFV', por: 'resta al revés solo en el primer vaso, −0,25 − 0,34 = −0,59 V, y acierta las otras dos' }], 'C');
      E.push({ nivel: 3, titulo: 'Dos vasos cruzados', enunciado: 'Níquel en CuSO₄ y cobre en NiSO₄, a 1 mol/L. I. En el primer vaso, E° = +0,59 V. II. En el segundo ocurre ' + nb('Cu + Ni²⁺ → Cu²⁺ + Ni') + '. III. El níquel es el reductor del primero. ¿Qué secuencia es correcta?',
        datos: dat(datoE('Ni'), datoE('Cu'), D.e, D.ag), alternativas: al.alternativas,
        solucion: [{ texto: 'I: Cu²⁺ con níquel da +0,59 V, verdadera. II: es la inversa, con −0,59 V, falsa. III: el níquel se oxida, así que es el reductor, verdadera.', ecuacion: cuenta('Cu', 'Ni') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('3', [{ v: '6', por: 'cree que todo metal desplaza al ion de otro' }, { v: '0', por: 'cree que dos metales distintos no reaccionan' },
        { v: '1', por: 'cuenta solo la de mayor E°, zinc en Cu²⁺' }, { v: '2', por: 'cuenta solo las del zinc' }], 'E');
      E.push({ nivel: 3, titulo: 'Seis combinaciones', enunciado: 'Se tienen láminas de zinc, níquel y cobre, y disoluciones 1 mol/L de Zn²⁺, Ni²⁺ y Cu²⁺. Cada lámina se mete en las disoluciones de los otros dos metales. ¿En cuántos de los seis vasos ocurre una reacción?',
        datos: dat(datoE('Zn'), datoE('Ni'), datoE('Cu'), D.e), alternativas: al.alternativas,
        solucion: [{ texto: 'Reacciona cada metal con los iones de los pares más altos que el suyo: el zinc con Ni²⁺ y con Cu²⁺, y el níquel con Cu²⁺. El cobre, con ninguno.', ecuacion: ['Zn/Ni²⁺: +0,51 V', SEP, 'Zn/Cu²⁺: +1,10 V', SEP, 'Ni/Cu²⁺: +0,59 V'] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS3 = MP.TIPOS_POR_IDEA.espontaneidad;
  const ideaEsp = {
    id: 'espontaneidad',
    titulo: 'Reacciones que ocurren solas',
    pregunta: '¿Cómo saber si una reacción redox ocurre sola?',
    temas: ['Espontaneidad redox'],
    pieza: 'recta',
    aprendizaje: 'Una redox ocurre sola si su E° es positivo. Si sale negativo, la que ocurre sola es la reacción inversa.',
    actividad: 'Meter un metal en la disolución de otro y ver si reacciona.',
    lee: {
      tarjetas: [
        { titulo: 'Un clavo cubierto de cobre', texto: 'Un clavo de hierro metido en una disolución de sulfato de cobre se cubre, en minutos, de una capa de cobre. Nadie lo empuja: la reacción ocurre sola, es una reacción espontánea. En cambio, una lámina de cobre en una disolución de hierro queda igual.',
          pieza: 'quim-electro', dibujo: OBJ('clavo', 'Un clavo de hierro en sulfato de cobre', { capa: true }) },
        { titulo: 'Sin pila, la misma reacción', texto: 'Es la misma redox de una pila, con el metal y el ion juntos en un vaso: los electrones pasan directo del metal al ion. Su E° se calcula como la fem: el potencial de quien se reduce menos el de quien se oxida.' },
        { titulo: 'Prueba combinaciones', texto: 'Elige un metal y la disolución de un ion. La flecha va del par del metal al par del ion. Mira cuándo el metal se cubre y qué signo tiene el número.' },
      ],
    },
    ejemplos: EJEMPLOS_ESP,
    juega: {
      pieza: 'recta',
      consigna: 'Mete un metal en la disolución de un ion. La flecha va del par del metal al del ion; abajo, el E° de la reacción.',
      mision: { texto: 'Encuentra un metal y una disolución que no reaccionen.', logrado: v => v.met !== v.ion && e3(v) < 0,
        bien: 'Ahí no pasa nada: el E° sale negativo.',
        pista: 'Fíjate hacia dónde apunta la flecha.' },
      voz: 'Compara el signo del número con lo que le pasa al metal.',
      leyenda: [{ s: E_, t: 'el potencial de la reacción, en voltios' }, { s: '→', t: 'del par del metal al del ion' }],
      controles: [
        { id: 'met', etiqueta: 'Metal', inicio: 'Zn', opciones: PARES3.map(x => ({ valor: x, texto: nom(x) })) },
        { id: 'ion', etiqueta: 'Disolución', inicio: 'Cu', opciones: PARES3.slice().reverse().map(x => ({ valor: x, texto: ion(x) })) },
      ],
      dibujo: v => REC(escala3(v)),
      lectura: lectura3,
      minimo: 3,
    },
    predice: {
      pregunta: 'Un trozo de zinc y uno de cobre se echan en ácido clorhídrico, que tiene iones H⁺ a 1 mol/L. Si un metal reacciona, el H⁺ se reduce a hidrógeno y salen burbujas. ¿Cuál burbujea?',
      datos: [datoE('Zn'), datoE('Cu'), 'E°(H⁺/H₂) = 0,00 V: 2 H⁺ + 2 e⁻ → H₂'].map(conv),
      voz: 'Ubica el par del hidrógeno en la escala.',
      opciones: [
        { id: 'los-dos', texto: 'Los dos: todo metal reacciona con un ácido', error: 'QM-ACIDO-TODO', siFuera: 'Bien que el zinc reacciona. Pero con el cobre, el E° sería 0,00 − 0,34 = −0,34 V: negativo, así que el cobre no reacciona con el ácido.' },
        { id: 'c', texto: 'Solo el zinc', correcta: true },
        { id: 'cobre', texto: 'Solo el cobre', error: 'QM-ESCALA-REVES', siFuera: 'Bien que solo uno reacciona. Pero es el de par más bajo: con el zinc, E° = 0,00 + 0,76 = +0,76 V; con el cobre, −0,34 V.' },
        { id: 'ninguno', texto: 'Ninguno: el H⁺ no es el ion de un metal', error: 'QM-SOLO-METALES', siFuera: 'Bien que el H⁺ no es el ion de un metal. Pero tiene su par en la escala, con 0,00 V, y el zinc está más a la izquierda: con él, E° = +0,76 V y la reacción ocurre.' },
      ],
      dibujo: REC(escala(['Zn', 'Cu', 'H2'])),
      revelar: REC(escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, null), salto(E0('Cu'), 0, null)])),
      coincide: 'Coincide: solo el zinc. Su par está más a la izquierda que el del hidrógeno; el del cobre, más a la derecha.',
      noCoincide: 'Burbujea solo el zinc: su par está más a la izquierda que el del hidrógeno, y el del cobre, más a la derecha.',
    },
    mira: {
      haz: ['Prueba con el zinc', 'Prueba con el cobre', 'Dale la vuelta', 'Lee la escala'],
      pieza: 'recta',
      datos: escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, null, { desde: 1 }), salto(E0('Cu'), 0, null, { desde: 2 })]),
      voz: 'Pongamos el hidrógeno en la escala.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El ion del ácido es H⁺. Su par, H⁺/H₂, vale 0,00 V: queda entre el zinc y el cobre.' },
        { estado: { corte: 1 }, texto: 'Con el zinc, el H⁺ se reduce y el zinc se oxida. El E° es positivo: ocurre sola y salen burbujas de hidrógeno.', ecuacion: [E_, ' = ', volt(0), ' − ', Po('(−0,76 V)'), ' = ', volt(EZ)] },
        { estado: { corte: 2 }, texto: 'Con el cobre, el E° sale negativo: el cobre no reacciona con el ácido.', ecuacion: [E_, ' = ', volt(0), ' − ', Po('0,34 V'), ' = ', volt(ECU)] },
        { estado: { corte: 2 }, texto: 'Si el E° de una reacción es negativo, la que ocurre sola es la inversa, con el signo cambiado.', ecuacion: ['H₂ + Cu²⁺ → 2 H⁺ + Cu', SEP, E_, ' = ', volt(-ECU)] },
        { estado: { corte: 2 }, texto: 'En la escala: un metal reacciona solo con los iones de los pares que están más a la derecha que el suyo, como viste en el juego.' },
      ],
    },
    regla: {
      texto: 'Una reacción redox ocurre sola si su E° es positivo. Ese E° es el potencial de reducción de quien se reduce menos el de quien se oxida. Si sale negativo, no ocurre sola: la que ocurre sola es la reacción inversa, con el signo cambiado.',
      ecuacion: [{ llave: [E_], nota: 'reacción' }, ' = ', { llave: [E_], nota: 'se reduce' }, ' − ', { llave: [E_], nota: 'se oxida' }],
      condicion: 'las especies están a 1 mol/L y a 25 °C, y se tocan. El signo dice si la reacción ocurre, no qué tan rápido.',
      voz: 'Primero decide quién se reduce; después, el signo.',
      dibujo: REC(escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, null), salto(E0('Cu'), 0, null)])),
    },
    mundo: {
      hecho: 'El zinc se gasta para cuidar al acero',
      parrafos: [
        'Muchos clavos, alambres y postes de acero se galvanizan: se cubren con una capa de zinc. Si la capa se raya y el acero queda al aire húmedo, el que se oxida primero es el zinc, no el hierro del acero.',
        'El zinc se va gastando de a poco, y mientras quede zinc alrededor de la raya, el acero casi no se oxida. Por eso se dice que el zinc se sacrifica por el acero.',
      ],
      pregunta: {
        texto: '¿Por qué se oxida el zinc y no el hierro del acero?',
        opciones: [
          { id: 'c', texto: 'Su par está más a la izquierda que el del hierro', correcta: true },
          { id: 'reves', texto: 'Su par está más a la derecha que el del hierro', error: 'QM-ESCALA-REVES', siFuera: 'Bien que la escala lo decide. Pero el zinc tiene −0,76 V y el hierro −0,44 V: el zinc tiene el menor potencial, y el de menor potencial es el que se oxida.' },
          { id: 'reduce', texto: 'El zinc se reduce y forma una capa', error: 'QM-PAPEL-REVES', siFuera: 'Bien que el zinc protege. Pero no se reduce: pierde electrones, se oxida, y así el hierro no tiene que oxidarse.' },
        ],
        porque: 'Entre zinc y hierro, se oxida el de menor potencial de reducción: el zinc, con −0,76 V contra −0,44 V.',
      },
      fuente: 'American Galvanizers Association, «What is cathodic protection?» (zinc que se sacrifica sobre el acero).',
    },
    resuelve: { pieza: 'recta', generar: s => resolverDesde(TIPOS3, s) },
    ahoraTu: { pieza: 'recta', voz: 'Decide primero quién se reduce.', generar: s => desdeGenerador(TIPOS3, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 4: la electrólisis (nueva) ----------
  // Objeto: un vaso con agua, dos barras de grafito y una fuente, con burbujas en las dos barras (quim-electro). Juego: la
  // fuente conectada a una celda con NaCl fundido; se elige de qué lado queda su polo positivo y se enciende. Cambia: el
  // lado del polo positivo y el encendido · Permanece: la sal fundida, sin agua · Debe verse: el sodio sale siempre en el
  // electrodo unido al polo negativo, y el cloro en el otro. Se reserva: la misma sal disuelta en agua (la Predice).
  // Errores: EC7 (sale sodio desde el agua), QM-ELECTRODOS, QM-GASES-AGUA (el oxígeno en el cátodo, trampa de 2024-I).
  // Una celda electrolítica de grafito: `fu`, el lado del polo positivo; `on`, encendida; `sal`, qué hay en el vaso.
  function celdaE(fu, on, o = {}) {
    const sal = o.sal || 'NaCl fundido', cat = o.cat || { producto: 'Na' }, an = o.an || { producto: 'Cl₂', gas: true };
    const lado = k => (k === fu ? Object.assign({ electrodo: 'grafito', polo: '+' }, on ? Object.assign({ rol: 'ánodo', proceso: 'oxidación' }, an) : {})
      : Object.assign({ electrodo: 'grafito', polo: '−' }, on ? Object.assign({ rol: 'cátodo', proceso: 'reducción' }, cat) : {}));
    const ladoCat = fu === 'izq' ? 'der' : 'izq', dice = k => (k === 'izq' ? 'izquierda' : 'derecha');
    const d = { tipo: 'electrolitica', fuente: fu, disolucion: sal, cationes: o.cationes || 'Na⁺', aniones: o.aniones || 'Cl⁻', izq: lado('izq'), der: lado('der'),
      electrones: on ? ladoCat : null, iones: on, medidor: on ? '5 V' : null };
    if (on && o.flujo !== undefined) d.flujo = o.flujo;
    if (o.desde) d.desde = o.desde;
    d.alt = `Celda electrolítica con ${sal} y dos barras de grafito. El polo positivo de la fuente va a la barra de la ${dice(fu)}. `
      + (on ? `La fuente está encendida: la barra de la ${dice(ladoCat)} es el cátodo, donde sale ${cat.producto}; la otra es el ánodo, donde sale ${an.producto}. Los electrones van por el cable hacia el cátodo.` : 'La fuente está apagada.');
    return d;
  }
  const on4 = v => v.on === 'si';
  const lectura4 = v => (!on4(v) ? ['Fuente apagada: no pasa nada.'] : [`Sale sodio a la ${v.fu === 'izq' ? 'derecha' : 'izquierda'} y cloro a la ${v.fu === 'izq' ? 'izquierda' : 'derecha'}.`]);
  const ACUOSA = { sal: 'NaCl en agua', cat: { producto: 'H₂', gas: true }, an: { producto: 'Cl₂', gas: true } };

  // Ejemplos de la idea 4. Los productos salen de la regla y de la tabla del motor (MP.productosAcuosa); revisados aparte. Letras de nivel 3: E, C, D, A, B.
  const EJEMPLOS_ELEC = (() => {
    const E = [], acu = (sal, cat, an, extra = {}) => MP.productosAcuosa(Object.assign({ sal, cat, an }, extra));
    E.push({ nivel: 1, titulo: 'Lo que sale en el cátodo', enunciado: 'Se electroliza KCl fundido con barras de grafito. ¿Qué se obtiene en el cátodo?', datos: dat('KCl fundido: sin agua, solo tiene los iones K⁺ y Cl⁻', D.ac),
      solucion: [{ texto: 'Al cátodo van los cationes, K⁺, y ahí ganan electrones: se reducen a potasio metálico.', ecuacion: conv(`Cátodo: ${semiRed('K')}`) }], respuesta: ['Potasio, K'] });
    E.push({ nivel: 1, titulo: 'El polo del ánodo', enunciado: 'En una electrólisis, ¿a qué polo de la fuente va unido el ánodo?', datos: dat(D.ac, D.polosE),
      solucion: [{ texto: 'La fuente le quita electrones al ánodo, donde ocurre la oxidación: el ánodo va al polo positivo. Es al revés que en una pila; el nombre del electrodo sigue la reacción.' }], respuesta: ['Al polo positivo'] });
    E.push({ nivel: 1, titulo: 'Hacia dónde van los iones', enunciado: 'Se electroliza MgCl₂ fundido. ¿Hacia qué electrodo van los iones Mg²⁺?', datos: dat('MgCl₂ fundido: solo tiene los iones Mg²⁺ y Cl⁻', D.polosE, D.ion),
      solucion: [{ texto: 'El Mg²⁺ es un catión, con carga positiva: lo atrae el electrodo unido al polo negativo, que es el cátodo. Ahí se reduce a magnesio.' }], respuesta: ['Al cátodo'] });
    { const P = acu('CuSO₄', 'Cu', 'SO₄²⁻');
      E.push({ nivel: 1, titulo: 'Cobre desde el agua', enunciado: 'Se electroliza una disolución acuosa de CuSO₄. En el cátodo pueden reducirse el Cu²⁺ o el agua. ¿Qué sale?', datos: dat(datoE('Cu'), D.agua, D.cat),
        solucion: [{ texto: 'El par del cobre, +0,34 V, está más a la derecha que el del agua, −0,83 V: se reduce el Cu²⁺.', ecuacion: conv(`Cátodo: ${semiRed('Cu')}`) }], respuesta: [`${P.cat}, cobre metálico`] }); }
    { const P = acu('Na₂SO₄', 'Na', 'SO₄²⁻');
      E.push({ nivel: 1, titulo: 'El agua en el ánodo', enunciado: 'Se electroliza una disolución acuosa de Na₂SO₄. El ion SO₄²⁻ no se oxida en agua. ¿Qué sale en el ánodo?', datos: dat(D.aguaAn),
        solucion: [{ texto: 'Como el sulfato no se oxida, en el ánodo se oxida el agua: sale oxígeno.', ecuacion: conv(`Ánodo: ${D.aguaAn.split(': ')[1]}`) }], respuesta: [`${P.an}, oxígeno`] }); }
    E.push({ nivel: 2, titulo: 'Sal de mesa en agua', enunciado: 'Se electroliza agua con mucha sal, NaCl concentrado. ¿Qué sale en cada electrodo, y qué queda disuelto?', datos: dat(datoE('Na'), D.agua, D.cat, 'En una disolución concentrada, el ion Cl⁻ se oxida antes que el agua'),
      solucion: [{ texto: 'Cátodo: −2,71 V es menor que −0,83 V; se reduce el agua y sale H₂, con iones OH⁻. Ánodo: se oxida el Cl⁻ y sale Cl₂.', ecuacion: ['Cátodo (−): H₂', SEP, 'Ánodo (+): Cl₂'] },
        { texto: 'En el agua quedan los iones Na⁺ y OH⁻: una disolución de NaOH.', ecuacion: ['2 NaCl + 2 H₂O → 2 NaOH + H₂ + Cl₂'] }], respuesta: ['H₂ y Cl₂; queda NaOH'] });
    E.push({ nivel: 2, titulo: 'Los dos gases del agua', enunciado: 'Se electroliza agua con un poco de Na₂SO₄, que no se gasta. ¿Qué gas sale en cada electrodo y cuántas moléculas de H₂ salen por cada una de O₂?', datos: dat(D.agua, D.aguaAn),
      solucion: [{ texto: 'En el cátodo se reduce el agua y sale H₂; en el ánodo se oxida y sale O₂.' }, { texto: 'Para igualar electrones, la del cátodo va por 2: cuatro electrones dan dos H₂ y un O₂.', ecuacion: ['2 H₂O → 2 H₂ + O₂'] }],
      respuesta: ['H₂ en el cátodo y O₂ en el ánodo; 2 por cada 1'] });
    { const c = MC.electrolisis('Zn', 'Cu');
      E.push({ nivel: 2, titulo: 'La pila forzada', enunciado: 'Una fuente fuerza la reacción Cu + Zn²⁺ → Cu²⁺ + Zn, al revés que en la pila de zinc y cobre. ¿Qué electrodo es el ánodo, y a qué polo va?', datos: dat(D.an, D.polosE),
        solucion: [{ texto: 'Ahora el cobre pierde electrones: se oxida, y su electrodo es el ánodo.', ecuacion: conv(c.oxidacion.texto) }, { texto: 'En una electrólisis, el ánodo va al polo positivo de la fuente. En la pila de zinc y cobre, el ánodo era el zinc y era el polo negativo.' }],
        respuesta: ['El de cobre, unido al polo positivo'] }); }
    E.push({ nivel: 2, titulo: '¿Alcanza la fuente?', enunciado: 'Para forzar Cu + Zn²⁺ → Cu²⁺ + Zn se usa una fuente de 1,0 V. ¿Alcanza?', datos: dat(datoE('Zn'), datoE('Cu'), D.e),
      solucion: [{ texto: 'La reacción tiene E° negativo: no ocurre sola.', ecuacion: [E_, ' = ', volt(-0.76), ' − ', Po('0,34 V'), ' = ', volt(-1.1)] }, { texto: 'Para forzarla, la fuente debe dar más de 1,10 V. Con 1,0 V no alcanza.' }],
      respuesta: ['No: hacen falta más de 1,10 V'] });
    { const P = acu('AgNO₃', 'Ag', 'NO₃⁻');
      E.push({ nivel: 2, titulo: 'Plata en una cuchara', enunciado: 'Se electroliza una disolución acuosa de AgNO₃. El ion NO₃⁻ no se oxida en agua. ¿Qué sale en cada electrodo?', datos: dat(datoE('Ag'), D.agua, D.cat, D.aguaAn),
        solucion: [{ texto: 'Cátodo: +0,80 V es mayor que −0,83 V; se reduce el Ag⁺ y se deposita plata.' }, { texto: 'Ánodo: el nitrato no se oxida; lo hace el agua y sale O₂.', ecuacion: [`Cátodo (−): ${P.cat}${SEP}Ánodo (+): ${P.an}`] }], respuesta: ['Plata en el cátodo y O₂ en el ánodo'] }); }
    // Nivel 3
    {
      const al = alternativas('Ca en el cátodo y Br₂ en el ánodo', [{ v: 'Br₂ en el cátodo y Ca en el ánodo', por: 'cambia los electrodos' }, { v: 'H₂ en el cátodo y Br₂ en el ánodo', por: 'pone agua en una sal fundida' },
        { v: 'Ca en el cátodo y O₂ en el ánodo', por: 'también pone agua, ahora en el ánodo' }, { v: 'Nada: los iones solo se separan', por: 'cree que la corriente solo separa los iones' }], 'E');
      E.push({ nivel: 3, titulo: 'Bromuro de calcio fundido', enunciado: 'Se electroliza CaBr₂ fundido con barras de grafito. ¿Qué se obtiene?', datos: dat('CaBr₂ fundido: sin agua, solo tiene los iones Ca²⁺ y Br⁻', D.ac), alternativas: al.alternativas,
        solucion: [{ texto: 'Al cátodo va el Ca²⁺ y se reduce a calcio; al ánodo va el Br⁻ y se oxida a bromo.', ecuacion: conv(`Cátodo: ${semiRed('Ca')}${SEP}Ánodo: 2 Br⁻ → Br₂ + 2 e⁻`) }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('H₂ en el cátodo y O₂ en el ánodo', [{ v: 'K en el cátodo y O₂ en el ánodo', por: 'deposita potasio desde el agua' }, { v: 'H₂ en el cátodo y NO₂ en el ánodo', por: 'oxida el nitrato' },
        { v: 'K en el cátodo y NO₂ en el ánodo', por: 'la trata como si estuviera fundida' }, { v: 'O₂ en el cátodo y H₂ en el ánodo', por: 'cambia los gases de electrodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Nitrato de potasio en agua', enunciado: 'Se electroliza una disolución acuosa de KNO₃. El ion NO₃⁻ no se oxida en agua. ¿Qué se obtiene?', datos: dat(datoE('K'), D.agua, D.cat, D.aguaAn), alternativas: al.alternativas,
        solucion: [{ texto: 'Cátodo: −2,93 V es menor que −0,83 V; se reduce el agua y sale H₂. Ánodo: el nitrato no se oxida; sale O₂.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFF', [{ v: 'VVF', por: 'cree que en el ánodo siempre se oxida el agua' }, { v: 'FFF', por: 'pone el cátodo en el polo positivo, como en una pila' },
        { v: 'VFV', por: 'manda los aniones al cátodo' }, { v: 'FVV', por: 'cambia todos los papeles' }], 'D');
      E.push({ nivel: 3, titulo: 'Cloruro de cobre en agua', enunciado: 'Se electroliza CuCl₂ concentrado en agua. I. El cobre se deposita en el electrodo unido al polo negativo. II. En el ánodo sale O₂. III. Los iones Cl⁻ van hacia el cátodo. ¿Qué secuencia es correcta?',
        datos: dat(datoE('Cu'), D.agua, 'En una disolución concentrada, el ion Cl⁻ se oxida antes que el agua', D.polosE), alternativas: al.alternativas,
        solucion: [{ texto: 'El Cu²⁺ se reduce en el cátodo, unido al polo negativo: I es verdadera. En el ánodo se oxida el Cl⁻ y sale Cl₂: II es falsa. El Cl⁻ es un anión y va al ánodo: III es falsa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Los signos de los polos; los nombres no', [{ v: 'Los nombres; los signos no', por: 'cree que el ánodo cambia de reacción' }, { v: 'Los nombres y los signos', por: 'cree que todo se invierte' },
        { v: 'Nada: todo queda igual', por: 'lleva los signos de la pila a la electrólisis' }, { v: 'Que la reducción pasa al ánodo', por: 'cambia la reacción de cada electrodo' }], 'A');
      E.push({ nivel: 3, titulo: 'Pila y electrólisis', enunciado: 'Se compara una pila con una celda electrolítica. ¿Qué cambia de una a la otra?', datos: dat(D.an, D.ca, 'En una pila, los electrones salen del ánodo hacia el circuito', 'En una electrólisis, la fuente le quita electrones al ánodo y se los da al cátodo', 'Los electrones salen del polo negativo y entran por el positivo'), alternativas: al.alternativas,
        solucion: [{ texto: 'En las dos, el ánodo es donde ocurre la oxidación y el cátodo, donde ocurre la reducción. Lo que se invierte es el signo: en la pila el ánodo es negativo; en la electrólisis, positivo.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Cobre', [{ v: 'Sodio', por: 'cree que todo metal se deposita desde su disolución' }, { v: 'Potasio', por: 'lee la escala al revés' },
        { v: 'Magnesio', por: 'elige el par más cercano al del agua, pero debajo de él' }, { v: 'Calcio', por: 'confunde Ca con Cu' }], 'B');
      E.push({ nivel: 3, titulo: 'Desde el agua', enunciado: 'Se electrolizan, por separado, disoluciones acuosas de sales de sodio, potasio, magnesio, cobre y calcio. ¿De cuál se deposita el metal en el cátodo?',
        datos: dat('E°: K⁺/K −2,93 V; Ca²⁺/Ca −2,87 V; Na⁺/Na −2,71 V', datoE('Mg'), datoE('Cu'), D.agua, D.cat), alternativas: al.alternativas,
        solucion: [{ texto: 'Se deposita el metal solo si su par está más a la derecha que el del agua, −0,83 V. De los cinco, solo el cobre, con +0,34 V. En los demás sale H₂.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS4 = MP.TIPOS_POR_IDEA['celda-electrolitica'];
  const ideaElec = {
    id: 'celda-electrolitica',
    titulo: 'La electrólisis',
    pregunta: '¿Qué pasa cuando una fuente empuja la reacción?',
    temas: ['Electrólisis'],
    pieza: 'quim-celda',
    aprendizaje: 'Una fuente fuerza una redox que no ocurre sola. El cátodo va al polo negativo; en agua, el agua puede reaccionar antes que la sal.',
    actividad: 'Conectar una fuente a una celda con sal fundida y ver dónde sale cada producto.',
    lee: {
      tarjetas: [
        { titulo: 'Una reacción a la fuerza', texto: 'En una pila, la reacción ocurre sola y da corriente. Al revés también se puede: una fuente de voltaje empuja electrones y obliga a ocurrir una redox que no ocurre sola. Eso es una electrólisis.',
          pieza: 'quim-electro', dibujo: OBJ('electrolisis', 'Un vaso con dos barras de grafito y una fuente') },
        { titulo: 'La celda electrolítica', texto: 'Un vaso con dos barras de grafito unidas a una fuente. Cada barra va a un polo: una al positivo y otra al negativo. El ánodo sigue siendo el electrodo donde ocurre la oxidación y el cátodo, donde ocurre la reducción.' },
        { titulo: 'Sal fundida', texto: 'El cloruro de sodio, NaCl, se funde a unos 800 °C. Fundido no tiene agua: solo iones Na⁺ y Cl⁻ que se mueven libres. Conecta la fuente y mira qué sale en cada barra.',
          pieza: 'quim-celda', dibujo: CEL(celdaE('der', false)) },
      ],
    },
    ejemplos: EJEMPLOS_ELEC,
    juega: {
      pieza: 'quim-celda',
      consigna: 'Una celda con NaCl fundido. Elige de qué lado va el polo positivo de la fuente y enciéndela.',
      mision: { texto: 'Haz que el sodio salga en la barra de la derecha.', logrado: v => on4(v) && v.fu === 'izq',
        bien: 'El sodio sale en la barra unida al polo negativo.',
        pista: 'Mira a qué polo va la barra donde sale el sodio.' },
      voz: 'Cambia el polo positivo de lado y mira el sodio.',
      leyenda: [{ s: e_, t: 'electrones: los puntos turquesa del cable' }, { s: '(+) y (−)', t: 'polos de la fuente' }],
      controles: [
        { id: 'fu', etiqueta: 'Polo positivo', inicio: 'der', opciones: [{ valor: 'izq', texto: 'a la izquierda' }, { valor: 'der', texto: 'a la derecha' }] },
        { id: 'on', etiqueta: 'Fuente', inicio: 'no', opciones: [{ valor: 'no', texto: 'apagada' }, { valor: 'si', texto: 'encendida' }] },
      ],
      dibujo: v => CEL(celdaE(v.fu, on4(v), { flujo: 0.3 })),
      lectura: lectura4,
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la misma sal se disuelve en agua, bien concentrada, y se electroliza. En el cátodo pueden ganar electrones los iones Na⁺ o el agua. ¿Qué sale en el cátodo?',
      datos: [datoE('Na'), D.agua, 'La disolución tiene iones Na⁺ y Cl⁻, y mucha agua'].map(conv),
      voz: 'Compara los dos potenciales del cátodo.',
      opciones: [
        { id: 'sodio', texto: 'Sodio, como en la sal fundida', error: 'EC7', siFuera: 'Bien que al cátodo van los Na⁺. Pero ahí compiten con el agua, que tiene −0,83 V, más que −2,71 V: se reduce el agua, y el sodio se queda disuelto.' },
        { id: 'cloro', texto: 'Cloro', error: 'QM-ELECTRODOS', siFuera: 'Bien que sale cloro en esta celda. Pero sale en el ánodo, donde se oxida el Cl⁻; en el cátodo hay una reducción.' },
        { id: 'c', texto: 'Hidrógeno', correcta: true },
        { id: 'oxigeno', texto: 'Oxígeno', error: 'QM-GASES-AGUA', siFuera: 'Bien que el agua reacciona. Pero cuando el agua se reduce suelta hidrógeno; el oxígeno sale cuando el agua se oxida, en el ánodo.' },
      ],
      dibujo: CEL(celdaE('izq', false, ACUOSA)),
      revelar: CEL(celdaE('izq', true, ACUOSA)),
      coincide: 'Coincide: hidrógeno. El agua, con −0,83 V, se reduce antes que el Na⁺, con −2,71 V.',
      noCoincide: 'Sale hidrógeno: en el cátodo se reduce el agua, que tiene más potencial que el Na⁺.',
    },
    mira: {
      haz: ['Pon la sal en agua', 'Mira el cátodo', 'Mira el ánodo', 'Compara con la pila', 'Vuelve al sodio'],
      pieza: 'quim-celda',
      datos: celdaE('izq', true, Object.assign({ desde: { roles: 1, electrones: 1, iones: 1, productos: 2 } }, ACUOSA)),
      voz: 'Comparemos la sal fundida con la sal en agua.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En el juego, la sal fundida solo tenía Na⁺ y Cl⁻. En el cátodo se reducía el Na⁺ y salía sodio.', ecuacion: conv(`Cátodo: ${semiRed('Na')}`) },
        { estado: { corte: 1 }, texto: 'Con agua, al cátodo, unido al polo negativo, llegan los Na⁺, pero también está el agua. Puede reducirse cualquiera de los dos.' },
        { estado: { corte: 2 }, texto: 'Se reduce el de mayor potencial. El agua, con −0,83 V, gana al Na⁺, con −2,71 V: sale hidrógeno y quedan iones OH⁻.', ecuacion: ['2 H₂O + 2 ', e_, ' → H₂ + 2 OH⁻'] },
        { estado: { corte: 2 }, texto: 'En el ánodo, unido al polo positivo, se oxida el Cl⁻ de la sal concentrada y sale cloro.', ecuacion: ['2 Cl⁻ → Cl₂ + 2 ', e_] },
        { estado: { corte: 2 }, texto: 'Los nombres no cambian: ánodo, oxidación; cátodo, reducción. Los signos sí: aquí el cátodo es el negativo, al revés que en una pila.' },
        { estado: { corte: 2 }, texto: 'Por eso el sodio metálico no se saca del agua con sal: se saca de la sal fundida.' },
      ],
    },
    regla: {
      texto: 'En una electrólisis, una fuente obliga a ocurrir una redox que no ocurre sola. El cátodo va al polo negativo y recibe a los cationes, que se reducen; el ánodo va al positivo y recibe a los aniones, que se oxidan. Con agua, en el cátodo se reduce lo de mayor potencial: el catión o el agua.',
      ecuacion: [{ llave: ['Cátodo (−)'], nota: 'se reduce' }, SEP, { llave: ['Ánodo (+)'], nota: 'se oxida' }],
      condicion: 'hay una fuente conectada que da más voltios que los que la reacción pide. Con agua, se comparan los potenciales del catión y del agua, −0,83 V.',
      voz: 'Primero el polo de cada barra; después, quién se reduce.',
      dibujo: CEL(celdaE('izq', true, ACUOSA)),
    },
    mundo: {
      hecho: 'En Ilo, el cobre puro sale como cátodo',
      parrafos: [
        'En la refinería de cobre de Ilo, en Moquegua, el cobre se purifica por electrólisis. Las planchas de cobre impuro van al polo positivo, y unas láminas delgadas, al negativo, dentro de una disolución de sulfato de cobre.',
        'Durante días, el cobre de las planchas impuras pasa a la disolución y se deposita en las láminas. Las planchas que salen, de cobre casi puro, se venden con el nombre de cátodos.',
      ],
      pregunta: {
        texto: '¿Por qué las planchas de cobre puro se llaman cátodos?',
        opciones: [
          { id: 'c', texto: 'En ellas se reduce el Cu²⁺', correcta: true },
          { id: 'positivo', texto: 'Van unidas al polo positivo', error: 'EC3', siFuera: 'Bien que el polo decide. Pero en una electrólisis el cátodo va al polo negativo: el positivo es el de las planchas impuras, que se oxidan.' },
          { id: 'oxida', texto: 'En ellas el cobre se oxida', error: 'QM-PAPEL-REVES', siFuera: 'Bien que en las planchas hay una redox. Pero ahí el Cu²⁺ gana electrones: se reduce, y el electrodo donde ocurre la reducción es el cátodo.' },
        ],
        porque: 'El cátodo es donde ocurre la reducción: ahí el Cu²⁺ gana dos electrones y queda pegado como cobre.',
      },
      fuente: 'Southern Copper Corporation, Form 10-K 2024: refinería de Ilo, cátodos de cobre de 99,99 %.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS4, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Primero mira si hay agua.', generar: s => desdeGenerador(TIPOS4, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 5: la carga decide la masa (otra Predice: dos celdas en serie) ----------
  // Objeto: un baño de cobre con una cuchara, la fuente, el cronómetro y la balanza (quim-electro). Juego: la corriente y
  // el tiempo del baño de cobre. Cambia: I y t · Permanece: el cobre · Debe verse: la masa sigue a la carga, corriente por
  // tiempo, no a la corriente sola. Se reserva: otro metal con la misma carga (la Predice, celdas en serie: sin plata en el
  // juego). Errores: EQ-12 (igual carga, igual masa), QM-Z-IGUAL, QM-DOBLE-ATOMOS.
  const dep5 = v => MC.faraday({ especie: 'Cu', I: v.i, s: v.t });
  const bano5 = (v, nombre) => { const r = dep5(v); return { pieza: 'quim-electro', datos: { vista: 'objeto', objeto: 'bano', nombre, I: `${v.i} A`, t: `${fmt(v.t, 0)} s`, m: `${fmt(r.g, 3)} g`, capa: Math.min(1, r.g / 20),
    alt: `Baño de cobre: la fuente marca ${v.i} A, el cronómetro ${fmt(v.t, 0)} s y la balanza ${fmt(r.g, 3)} g de cobre sobre la cuchara.` }, estado: {} }; };
  const BANO = (I, t, m, nombre, capa) => OBJ('bano', nombre, { I, t, m, capa, alt: `Un baño electrolítico: la fuente marca ${I}, el cronómetro ${t} y la balanza ${m}.` });
  const S5 = MC.serie(9650, ['Cu', 'Ag']);

  // Ejemplos de la idea 5. Las masas salen de MC.faraday y MC.tiempoFaraday; revisadas aparte. Letras de nivel 3: A, B, C, D, E.
  const EJEMPLOS_FAR = (() => {
    const E = [], fa = (especie, o) => MC.faraday(Object.assign({ especie }, o));
    E.push({ nivel: 1, titulo: 'La carga', enunciado: 'Una corriente de 2 A pasa durante 10 min por una celda. ¿Qué carga pasó?', datos: dat(D.q, D.min),
      solucion: [{ texto: 'Primero el tiempo en segundos: 10 min son 600 s. Después, corriente por tiempo.', ecuacion: [Q_, ' = 2 A · 600 s = ', coul(1200)] }], respuesta: [coul(1200)] });
    E.push({ nivel: 1, titulo: 'Moles de electrones', enunciado: 'Por una celda pasan 19 300 C. ¿Cuántos moles de electrones son?', datos: dat(D.F, D.ne),
      solucion: [{ texto: 'Cada 96 500 C es un mol de electrones.', ecuacion: [ne_, ' = ', Ca('19 300'), ' / 96 500 = ', molE(0.2)] }], respuesta: [molE(0.2)] });
    E.push({ nivel: 1, titulo: 'Cuántos pide el aluminio', enunciado: 'En el cátodo ocurre Al³⁺ + 3 e⁻ → Al. ¿Cuántos moles de electrones hacen falta para 0,5 mol de aluminio?', datos: dat(D.z),
      solucion: [{ texto: 'Cada ion Al³⁺ pide tres electrones: z = 3.', ecuacion: [ne_, ' = 3 · ', moles(0.5), ' = ', molE(1.5)] }], respuesta: [molE(1.5)] });
    E.push({ nivel: 1, titulo: 'Masa de plata', enunciado: 'En un baño de plata, Ag⁺ + e⁻ → Ag, pasan 0,05 mol de electrones. ¿Qué masa de plata se deposita?', datos: dat('Ag: 108 g/mol', D.nm),
      solucion: [{ texto: 'Un electrón por átomo: 0,05 mol de electrones dan 0,05 mol de plata.', ecuacion: [m_, ' = ', Mo('0,05'), ' · 108 = ', gram(5.4)] }], respuesta: [gram(5.4)] });
    { const r = fa('Zn', { Q: 19300 });
      E.push({ nivel: 1, titulo: 'Masa de zinc', enunciado: 'Por un baño de ZnSO₄ pasan 19 300 C, y en el cátodo ocurre Zn²⁺ + 2 e⁻ → Zn. ¿Qué masa de zinc se deposita?', datos: dat('Zn: 65 g/mol', D.F, D.m),
        solucion: [{ texto: 'Son 0,2 mol de electrones, y cada átomo de zinc pide dos: 0,1 mol de zinc.', ecuacion: [m_, ' = ', Mo('0,1'), ' · 65 = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = fa('Ni', { I: 5, s: 3860 });
      E.push({ nivel: 2, titulo: 'Con corriente y tiempo', enunciado: 'Una corriente de 5 A pasa 3860 s por un baño de NiSO₄; en el cátodo, Ni²⁺ + 2 e⁻ → Ni. ¿Qué masa de níquel se deposita?', datos: dat('Ni: 58,7 g/mol', D.q, D.F, D.m),
        solucion: [{ texto: 'La carga es corriente por tiempo.', ecuacion: [Q_, ' = 5 A · 3860 s = ', coul(r.Q)] }, { texto: 'Son 0,2 mol de electrones; con z = 2, 0,1 mol de níquel.', ecuacion: [m_, ' = ', Mo('0,1'), ' · 58,7 = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = MC.tiempoFaraday({ especie: 'Ag', g: 2.16, I: 2 });
      E.push({ nivel: 2, titulo: 'Cuánto tiempo', enunciado: 'Se quiere depositar 2,16 g de plata con una corriente de 2 A; en el cátodo, Ag⁺ + e⁻ → Ag. ¿Cuántos segundos debe pasar la corriente?', datos: dat('Ag: 108 g/mol', D.nm, D.F, D.q),
        solucion: [{ texto: 'Son 0,02 mol de plata, y cada uno pide un mol de electrones: la carga es 0,02 mol de electrones.', ecuacion: [Q_, ' = ', El('0,02'), ' · 96 500 = ', coul(r.Q)] }, { texto: 'El tiempo es carga entre corriente.', ecuacion: ['t = ', coul(r.Q), ' / 2 A = ', `${fmt(r.s, 0)} s`] }],
        respuesta: [`${fmt(r.s, 0)} s`] }); }
    { const r = fa('Ni', { I: 2, s: 4825 });
      E.push({ nivel: 2, titulo: 'Primero, los segundos', enunciado: 'Una corriente de 2 A pasa 80 min con 25 s por un baño de NiSO₄; en el cátodo, Ni²⁺ + 2 e⁻ → Ni. ¿Qué masa de níquel se deposita?', datos: dat('Ni: 58,7 g/mol', D.min, D.q, D.F, D.m),
        solucion: [{ texto: '80 min con 25 s son 4825 s.', ecuacion: [Q_, ' = 2 A · 4825 s = ', coul(r.Q)] }, { texto: 'Es 0,1 mol de electrones; con z = 2, 0,05 mol de níquel.', ecuacion: [m_, ' = ', Mo('0,05'), ' · 58,7 = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = MC.tiempoFaraday({ especie: 'Al', g: 5.4, I: 1 }), I = r.Q / 9650;
      E.push({ nivel: 2, titulo: 'La corriente que hace falta', enunciado: 'Se quiere obtener 5,4 g de aluminio en 9650 s; en el cátodo, Al³⁺ + 3 e⁻ → Al. ¿Qué corriente hace falta?', datos: dat('Al: 27 g/mol', D.nm, D.F, D.q),
        solucion: [{ texto: 'Son 0,2 mol de aluminio; con z = 3, 0,6 mol de electrones.', ecuacion: [Q_, ' = ', El('0,6'), ' · 96 500 = ', coul(r.Q)] }, { texto: 'La corriente es carga entre tiempo.', ecuacion: ['I = ', coul(r.Q), ' / 9650 s = ', `${fmt(I, 2)} A`] }],
        respuesta: [`${fmt(I, 2)} A`] }); }
    E.push({ nivel: 2, titulo: 'Hidrógeno del agua', enunciado: 'Se electroliza agua y por la celda pasan 19 300 C. En el cátodo, ' + nb('2 H₂O + 2 e⁻ → H₂ + 2 OH⁻') + '. ¿Qué volumen de H₂ se recoge, a 0 °C y 1 atm?', datos: dat(D.F, D.ne, D.vm),
      solucion: [{ texto: 'Son 0,2 mol de electrones, y cada H₂ pide dos: 0,1 mol de H₂.', ecuacion: [n_, ' = ', molE(0.2), ' / 2 = ', moles(0.1)] }, { texto: 'Cada mol de gas ocupa 22,4 L.', ecuacion: ['V = ', moles(0.1), ' · 22,4 L/mol = 2,24 L'] }], respuesta: ['2,24 L'] });
    // Nivel 3
    {
      const r = fa('Cu', { I: 4, s: 4825 }), gL = x => `${fmt(x, 3)} g`;
      const al = alternativas(r.g, [{ v: r.errores.sinCarga, por: 'no divide entre z = 2: 0,2 · 63,5 = {v}' }, { v: r.errores.multiplicaCarga, por: 'multiplica por 2 en vez de dividir: 0,4 · 63,5 = {v}' },
        { v: red(r.mol), por: 'da los moles de cobre como si fueran gramos' }, { v: red(r.g / 2), por: 'divide entre 2 dos veces' }], 'A', gL, gram);
      E.push({ nivel: 3, titulo: 'Un baño de cobre', enunciado: 'Una corriente de 4 A pasa 4825 s por un baño de CuSO₄; en el cátodo, Cu²⁺ + 2 e⁻ → Cu. ¿Qué masa de cobre se deposita?', datos: dat('Cu: 63,5 g/mol', D.q, D.F, D.m), alternativas: al.alternativas,
        solucion: [{ texto: 'La carga es 19 300 C: 0,2 mol de electrones, que dan 0,1 mol de cobre.', ecuacion: [m_, ' = ', Mo('0,1'), ' · 63,5 = ', gram(r.g)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const r = MC.tiempoFaraday({ especie: 'Al', g: 2.7, I: 10 }), sL = x => `${fmt(x, 2)} s`;
      const al = alternativas(r.s, [{ v: r.errores.sinCarga, por: 'olvida los tres electrones del Al³⁺: {v}' }, { v: red(2 * r.s / 3), por: 'usa dos electrones, como el cobre: {v}' },
        { v: r.Q, por: 'da la carga, sin dividir entre la corriente' }, { v: red(r.s / 60), por: 'divide entre 60 sin que haga falta' }], 'B', sL, x => x);
      E.push({ nivel: 3, titulo: 'Tiempo para el aluminio', enunciado: 'Se quiere obtener 2,7 g de aluminio con una corriente de 10 A; en el cátodo, Al³⁺ + 3 e⁻ → Al. ¿Cuántos segundos hacen falta?', datos: dat('Al: 27 g/mol', D.nm, D.F, D.q), alternativas: al.alternativas,
        solucion: [{ texto: 'Son 0,1 mol de aluminio y 0,3 mol de electrones: 28 950 C.', ecuacion: ['t = ', coul(r.Q), ' / 10 A = ', sL(r.s)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const [ag, cu] = MC.serie(19300, ['Ag', 'Cu']), gL = x => `${fmt(x, 3)} g`;
      const al = alternativas(cu.g, [{ v: ag.g, por: 'cree que igual carga deposita igual masa' }, { v: red(2 * cu.g), por: 'usa un electrón por átomo de cobre: 0,2 · 63,5 = {v}' },
        { v: red(cu.g / 2), por: 'divide entre 2 dos veces: 0,05 · 63,5 = {v}' }, { v: red(ag.g / 2), por: 'divide la masa de la plata entre 2' }], 'C', gL, gram);
      E.push({ nivel: 3, titulo: 'Plata y cobre en serie', enunciado: 'Dos celdas en serie: una con AgNO₃ y otra con CuSO₄. En la primera se depositan 21,6 g de plata. ¿Qué masa de cobre se deposita en la segunda?', datos: dat('Ag⁺ + e⁻ → Ag; Ag: 108 g/mol', 'Cu²⁺ + 2 e⁻ → Cu; Cu: 63,5 g/mol', D.serie, D.nm), alternativas: al.alternativas,
        solucion: [{ texto: '21,6 g de plata son 0,2 mol, y pidieron 0,2 mol de electrones. Los mismos pasan por la de cobre: 0,1 mol de cobre.', ecuacion: [m_, ' = ', Mo('0,1'), ' · 63,5 = ', gram(cu.g)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const lL = x => `${fmt(x, 2)} L`;
      const al = alternativas(2.24, [{ v: 4.48, por: 'usa dos electrones, como el H₂: 0,2 · 22,4 = {v}' }, { v: 8.96, por: 'toma los electrones como gas: 0,4 · 22,4 = {v}' },
        { v: 3.2, por: 'da los gramos: 0,1 · 32 = 3,2' }, { v: 6.72, por: 'suma los dos gases' }], 'D', lL, x => x);
      E.push({ nivel: 3, titulo: 'El oxígeno del ánodo', enunciado: 'Se electroliza agua y pasan 38 600 C. En el ánodo, 2 H₂O → O₂ + 4 H⁺ + 4 e⁻. ¿Qué volumen de O₂ se recoge, a 0 °C y 1 atm?', datos: dat(D.F, D.ne, D.vm, 'O₂: 32 g/mol'), alternativas: al.alternativas,
        solucion: [{ texto: 'Son 0,4 mol de electrones, y cada O₂ pide cuatro: 0,1 mol de O₂.', ecuacion: ['V = ', Mo('0,1'), ' · 22,4 = 2,24 L'] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VVF', [{ v: 'VVV', por: 'no divide entre z = 2: 0,04 · 63,5 = 2,54 g' }, { v: 'VFF', por: 'confunde los moles de electrones con los de cobre' },
        { v: 'FVF', por: 'descarta la I sin hacer la cuenta' }, { v: 'FFF', por: 'divide la corriente entre el tiempo' }], 'E');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'Un baño de CuSO₄ recibe 2 A durante 1930 s; Cu²⁺ + 2 e⁻ → Cu. I. La carga es 3860 C. II. Pasan 0,04 mol de electrones. III. Se depositan 2,54 g de cobre. ¿Qué secuencia es correcta?',
        datos: dat('Cu: 63,5 g/mol', D.q, D.F, D.m), alternativas: al.alternativas,
        solucion: [{ texto: 'I es verdadera:', ecuacion: [Q_, ' = 2 · 1930 = ', coul(3860)] }, { texto: 'II es verdadera:', ecuacion: [ne_, ' = ', Ca('3860'), ' / 96 500 = ', molE(0.04)] }, { texto: 'III es falsa: con z = 2 son 0,02 mol de cobre.', ecuacion: [m_, ' = ', Mo('0,02'), ' · 63,5 = ', gram(1.27)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS5 = MP.TIPOS_POR_IDEA['electrolisis-faraday'];
  const ideaFar = {
    id: 'electrolisis-faraday',
    titulo: 'La carga decide la masa',
    pregunta: '¿Cuánto metal deposita una corriente?',
    temas: ['Leyes de Faraday'],
    pieza: 'quim-electro',
    aprendizaje: 'La carga es corriente por tiempo. Cada 96 500 C es un mol de electrones, y la semirreacción dice cuántos pide cada mol de producto.',
    actividad: 'Elegir la corriente y el tiempo de un baño de cobre y pesar lo depositado.',
    lee: {
      tarjetas: [
        { titulo: 'Cubrir una cuchara', texto: 'En un baño electrolítico, una cuchara colgada en el cátodo se cubre de metal: en un baño de cobre, los iones Cu²⁺ ganan electrones y quedan pegados a ella. Así se cubren de cobre, níquel o plata muchas piezas.',
          pieza: 'quim-electro', dibujo: BANO('2 A', '1930 s', '1,27 g', 'Un baño de cobre', 0.2) },
        { titulo: 'Corriente, tiempo y carga', texto: 'La fuente marca la corriente, I, en amperios (A). La carga que pasa, Q, se mide en coulomb (C): una corriente de 1 A durante 1 s lleva 1 C. Mientras más corriente y más tiempo, más carga.' },
        { titulo: 'La balanza', texto: 'La balanza pesa el cobre que se pegó a la cuchara. Cambia la corriente y el tiempo, y mira qué hace la masa.' },
      ],
    },
    ejemplos: EJEMPLOS_FAR,
    juega: {
      pieza: 'quim-electro',
      consigna: 'Un baño de cobre. Elige la corriente de la fuente y el tiempo, y mira la balanza.',
      mision: { texto: 'Deposita exactamente 6,35 g de cobre.', logrado: v => Math.abs(dep5(v).g - 6.35) < 1e-9,
        bien: 'Justo 6,35 g: hay varias maneras de lograrlo.',
        pista: 'Mira también la carga que pasa.' },
      voz: 'Duplica el tiempo y mira la balanza.',
      leyenda: [{ s: m_, t: 'masa de cobre en la balanza' }, { s: Q_, t: 'carga que pasó' }],
      controles: [
        { id: 'i', etiqueta: 'I', min: 1, max: 10, paso: 1, inicio: 2, unidad: 'A', decimales: 0 },
        { id: 't', etiqueta: 't', min: 965, max: 9650, paso: 965, inicio: 1930, unidad: 's', decimales: 0 },
      ],
      dibujo: v => bano5(v, 'Un baño de cobre'),
      lectura: v => { const r = dep5(v); return [Q_, ' = ', coul(r.Q), '; ', m_, ' = ', gram(r.g)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos celdas en serie: una con CuSO₄ y otra con AgNO₃. Pasan 9650 C, y en la de cobre se depositan 3,175 g. ¿Qué masa de plata se deposita en la otra?',
      datos: ['Cu²⁺ + 2 e⁻ → Cu; Cu: 63,5 g/mol', 'Ag⁺ + e⁻ → Ag; Ag: 108 g/mol', D.serie, D.F].map(conv),
      voz: 'Piensa cuántos electrones pide cada átomo.',
      opciones: [
        { id: 'igual', texto: '3,175 g, igual que el cobre', error: 'EQ-12', siFuera: 'Bien que pasa la misma carga por las dos. Pero la misma carga son los mismos moles de electrones, no la misma masa: cada átomo de plata pide uno y pesa 108 g/mol.' },
        { id: 'dos', texto: '5,4 g', error: 'QM-Z-IGUAL', siFuera: 'Bien los 0,1 mol de electrones. Pero la plata pide uno por átomo, no dos: con dos, 0,1 / 2 · 108 = 5,4 g.' },
        { id: 'doble', texto: '6,35 g', error: 'QM-DOBLE-ATOMOS', siFuera: 'Bien que se forman el doble de átomos que de cobre. Pero cada átomo de plata pesa 108 g/mol, no 63,5: duplicar la masa del cobre da 2 · 3,175 = 6,35 g.' },
        { id: 'c', texto: '10,8 g', correcta: true },
      ],
      dibujo: BANO('5 A', '1930 s', '3,175 g', 'La celda de cobre; la de plata va en serie', 0.3),
      revelar: BANO('5 A', '1930 s', '10,8 g', 'La celda de plata, en serie', 0.6),
      coincide: 'Coincide: 10,8 g. Los mismos 0,1 mol de electrones dan 0,1 mol de plata.',
      noCoincide: 'Se depositan 10,8 g: los mismos 0,1 mol de electrones, y un electrón por átomo de plata.',
    },
    mira: {
      haz: ['Cuenta los electrones', 'Saca el cobre', 'Pasa a la plata', 'Júntalo todo'],
      pieza: 'quim-electro',
      datos: { vista: 'objeto', objeto: 'bano', nombre: 'La celda de cobre', I: '5 A', t: '1930 s', m: '3,175 g', capa: 0.3, alt: 'Baño de cobre: la fuente marca 5 A, el cronómetro 1930 s y la balanza 3,175 g.' },
      voz: 'Sigamos la carga hasta la balanza.',
      pasos: [
        { estado: {}, texto: 'La carga es corriente por tiempo.', ecuacion: [Q_, ' = 5 A · 1930 s = ', coul(9650)] },
        { estado: {}, texto: 'Cada 96 500 C es un mol de electrones.', ecuacion: [ne_, ' = ', coul(9650), ' / 96 500 C/mol = ', molE(0.1)] },
        { estado: {}, texto: 'En el cobre, cada ion Cu²⁺ pide dos electrones: z = 2. Se forma la mitad de moles de cobre.', ecuacion: [n_, ' = ', molE(0.1), ' / 2 = ', moles(0.05), SEP, m_, ' = ', moles(0.05), ' · 63,5 g/mol = ', gram(3.175)] },
        { estado: {}, texto: 'En serie, por la celda de plata pasan los mismos 0,1 mol de electrones. La plata pide uno por ion: z = 1.', ecuacion: [n_, ' = ', moles(0.1), SEP, m_, ' = ', moles(0.1), ' · 108 g/mol = ', gram(S5[1].g)] },
        { estado: {}, texto: 'Todo junto: la masa es la masa molar por la carga, dividida entre z y entre la constante de Faraday.', ecuacion: [m_, ' = ', { frac: [['M · ', Q_], ['z · F']] }] },
      ],
    },
    regla: {
      texto: 'La carga que pasa por una celda es la corriente por el tiempo. Cada 96 500 C es un mol de electrones, y la semirreacción dice cuántos, z, pide cada mol de producto. En celdas en serie pasa la misma carga: los mismos moles de electrones, no la misma masa. m es la masa y M, la masa molar.',
      ecuacion: [m_, ' = ', { frac: [['M · ', Q_], ['z · F']] }, SEP, Q_, ' = I · t'],
      condicion: 'toda la corriente se usa en la reacción del electrodo y el tiempo está en segundos.',
      voz: 'Primero la carga; después, cuántos electrones pide cada átomo.',
      dibujo: BANO('5 A', '1930 s', '3,175 g', 'La celda de cobre', 0.3),
    },
    mundo: {
      hecho: 'El aluminio pide mucha carga por kilo',
      parrafos: [
        'El aluminio se obtiene por electrólisis de su óxido fundido, en celdas por las que pasan corrientes enormes durante todo el día. Por eso las plantas de aluminio se instalan donde la electricidad es barata.',
        'Con las leyes de Faraday se ve por qué: para depositar un kilo de aluminio hace falta más carga que para depositar tres kilos de cobre.',
      ],
      pregunta: {
        texto: '¿Por qué un kilo de aluminio pide tanta carga?',
        opciones: [
          { id: 'c', texto: 'Sus átomos son livianos y piden tres electrones', correcta: true },
          { id: 'voltaje', texto: 'Su potencial de reducción es muy bajo', error: 'QM-VOLTAJE-CARGA', siFuera: 'Bien que el aluminio pide una fuente de muchos voltios. Pero la carga no depende del potencial: depende de los moles de electrones, z = 3 por átomo, y de cuántos átomos hay en un kilo.' },
          { id: 'pesado', texto: 'Sus átomos pesan más que los del cobre', error: 'QM-MASA-MOLAR', siFuera: 'Bien que la masa molar cuenta. Pero el aluminio tiene 27 g/mol y el cobre 63,5 g/mol: en un kilo de aluminio hay más átomos, y cada uno pide tres electrones.' },
        ],
        porque: 'En un kilo de aluminio hay muchos átomos, porque cada uno pesa poco, y cada ion Al³⁺ pide tres electrones.',
      },
      fuente: 'International Aluminium Institute: producción de aluminio por electrólisis (proceso Hall-Héroult).',
    },
    resuelve: { pieza: 'quim-electro', generar: s => resolverDesde(TIPOS5, s) },
    ahoraTu: { pieza: 'quim-electro', voz: 'Primero la carga, en coulomb.', generar: s => desdeGenerador(TIPOS5, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 6: el diagrama de Pourbaix (otra Predice: qué significa una línea vertical) ----------
  // Objeto: una casa con techo de calamina bajo la lluvia (quim-electro). Juego: un punto que se mueve por el diagrama del
  // zinc con el pH y el potencial. Cambia: el pH y E · Permanece: las tres zonas y sus fronteras · Debe verse: cada zona
  // lleva una especie y el punto cambia de zona al cruzar una línea. Se reserva: qué significa la forma de cada línea (la
  // Predice). Errores: QM-PB-EJES (ejes cruzados), QM-PB-RAPIDEZ, QM-PB-TODO-PH.
  const zona6 = v => MP.zona(v.ph, v.e);
  const NOMZ = { ion: 'Zn²⁺ disuelto', hidroxido: 'Zn(OH)₂ sólido', metal: 'zinc metálico' };
  const lectura6 = v => [`pH ${fmt(v.ph, 1)}; `, Em_, ' = ', volt(v.e), `: ${NOMZ[zona6(v)]}.`];
  const DAT_PH = 'pH: el exponente de [H⁺] con el signo cambiado; con [H⁺] = 10⁻⁵ mol/L, el pH es 5';
  const zonaEn = (ph, e) => ({ ion: 'Zn²⁺', hidroxido: 'Zn(OH)₂', metal: 'Zn' })[MP.zona(ph, e)];

  // Ejemplos de la idea 6. Las zonas salen de MP.zona (el diagrama del motor); revisadas aparte. Letras de nivel 3: D, A, B, E, C.
  const EJEMPLOS_POU = (() => {
    const E = [], fig = (x, y) => MAPA(x === undefined ? null : { x, y });
    E.push({ nivel: 1, titulo: 'Leer una zona', enunciado: 'Según el diagrama del zinc, ¿qué especie es estable a pH 2 y a un potencial de 0,00 V?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'El punto queda arriba de la línea de −0,76 V y a la izquierda de la vertical: es la zona del Zn²⁺. El zinc se disuelve.' }], respuesta: ['Zn²⁺, disuelto'] });
    E.push({ nivel: 1, titulo: 'Abajo, el metal', enunciado: 'Según el diagrama del zinc, ¿qué especie es estable a pH 6 y a −1,20 V?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'A pH 6, la frontera de abajo está cerca de −0,78 V. El punto queda por debajo: es la zona del zinc metálico.' }], respuesta: ['Zn, el metal'] });
    E.push({ nivel: 1, titulo: 'Qué es el pH', enunciado: 'Un agua tiene [H⁺] = 10⁻³ mol/L. ¿Cuál es su pH?', datos: dat(DAT_PH),
      solucion: [{ texto: 'El exponente es −3; con el signo cambiado, 3.' }], respuesta: ['pH 3'] });
    E.push({ nivel: 1, titulo: 'Una línea horizontal', enunciado: 'En el diagrama del hierro, una línea separa el Fe²⁺ del Fe, y el cambio es Fe²⁺ + 2 e⁻ → Fe. ¿Cómo es esa línea?', datos: dat(D.lineas),
      solucion: [{ texto: 'Hay electrones y no hay H⁺ ni OH⁻: el cambio depende solo del potencial. La línea es horizontal.' }], respuesta: ['Horizontal'] });
    E.push({ nivel: 1, titulo: 'Más ácida', enunciado: '¿Qué agua es más ácida: una de pH 3 o una de pH 9?', datos: dat(DAT_PH, 'pH 7: agua neutra; menos de 7, ácida; más de 7, básica'),
      solucion: [{ texto: 'Mientras menor es el pH, más iones H⁺ tiene el agua: la de pH 3 es la más ácida.' }], respuesta: ['La de pH 3'] });
    E.push({ nivel: 2, titulo: 'Subir el pH', enunciado: 'Un trozo de zinc está a pH 3 y −0,30 V. Sin cambiar el potencial, el pH sube hasta 9. ¿Qué le pasa?', datos: dat(D.mapa, D.zona, 'Zn(OH)₂ es un sólido que queda sobre el metal'), figura: fig(3, -0.3),
      solucion: [{ texto: 'A pH 3 está en la zona del Zn²⁺: se disuelve. Al subir el pH, el punto avanza en horizontal y cruza la línea vertical.' }, { texto: 'A pH 9 está en la zona del Zn(OH)₂: el zinc se cubre de un sólido.' }],
      respuesta: ['Pasa de disolverse a cubrirse de Zn(OH)₂'] });
    E.push({ nivel: 2, titulo: 'Bajar el potencial', enunciado: 'Un trozo de zinc está a pH 2 y 0,00 V. Sin cambiar el pH, el potencial baja hasta −1,00 V. ¿Qué le pasa?', datos: dat(D.mapa, D.zona), figura: fig(2, 0),
      solucion: [{ texto: 'El punto baja en vertical y cruza la línea de −0,76 V.' }, { texto: 'Abajo es la zona del zinc metálico: el zinc deja de disolverse.' }], respuesta: ['Deja de disolverse: queda como metal'] });
    E.push({ nivel: 2, titulo: 'Del [H⁺] a la zona', enunciado: 'Una lámina de zinc está en un agua con [H⁺] = 10⁻¹² mol/L, a −0,40 V. ¿Qué le pasa?', datos: dat(D.mapa, DAT_PH, 'Zn(OH)₂ es un sólido que queda sobre el metal'), figura: fig(),
      solucion: [{ texto: 'El pH es 12.' }, { texto: 'A pH 12, el punto de −0,40 V queda a la derecha de la vertical y arriba de la inclinada: zona del Zn(OH)₂.' }], respuesta: ['pH 12; se cubre de Zn(OH)₂'] });
    E.push({ nivel: 2, titulo: 'Una línea inclinada', enunciado: 'La línea entre el Zn(OH)₂ y el Zn corresponde a ' + nb('Zn(OH)₂ + 2 H⁺ + 2 e⁻ → Zn + 2 H₂O') + '. ¿Por qué es inclinada?', datos: dat(D.lineas),
      solucion: [{ texto: 'El cambio tiene electrones, así que depende del potencial, y tiene H⁺, así que depende del pH.' }, { texto: 'Depende de los dos: la línea es inclinada.' }], respuesta: ['Tiene electrones y H⁺'] });
    E.push({ nivel: 2, titulo: 'Lluvia sobre la calamina', enunciado: 'Una gota de lluvia de pH 5 queda sobre el zinc de una calamina, a +0,20 V. ¿Qué le pasa al zinc bajo la gota?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'pH 5 está a la izquierda de la vertical, que está en 5,7, y +0,20 V queda arriba de −0,76 V: zona del Zn²⁺.' }, { texto: 'El zinc se disuelve de a poco.' }], respuesta: ['Se disuelve como Zn²⁺'] });
    // Nivel 3
    {
      const al = alternativas('Zn(OH)₂', [{ v: 'Zn', por: 'alarga la línea de −0,76 V hasta pH 14' }, { v: 'Zn²⁺', por: 'no mira la línea vertical' },
        { v: 'Zn y Zn(OH)₂ a la vez', por: 'cree que el punto está sobre la línea' }, { v: 'Ninguna: el zinc no existe a ese pH', por: 'cree que una zona vacía de metal no tiene especie' }], 'D');
      E.push({ nivel: 3, titulo: 'Debajo de −0,76 V', enunciado: `Según el diagrama del zinc, ¿qué especie es estable a pH 12 y a −1,00 V?`, datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: `A pH 12, la línea inclinada está cerca de ${fV(PB.linea(12))}. El punto de −1,00 V queda arriba de ella y a la derecha de la vertical.` }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Vertical: depende solo del pH', [{ v: 'Horizontal: depende solo del potencial', por: 've OH⁻ y piensa en electrones' }, { v: 'Inclinada: depende de los dos', por: 'cree que todo cambio tiene electrones' },
        { v: 'Vertical: depende solo del potencial', por: 'cruza los ejes' }, { v: 'Horizontal: depende solo del pH', por: 'cruza los ejes y la forma' }], 'A');
      E.push({ nivel: 3, titulo: 'La frontera del plomo', enunciado: 'En el diagrama del plomo, una línea separa el Pb²⁺ del Pb(OH)₂, y el cambio es Pb²⁺ + 2 OH⁻ → Pb(OH)₂. ¿Cómo es esa línea y de qué depende?', datos: dat('Eje horizontal: el pH. Eje vertical: el potencial E', D.lineas), alternativas: al.alternativas,
        solucion: [{ texto: 'No hay electrones: el plomo sigue con estado +2. Hay OH⁻: depende solo del pH, y la línea es vertical.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('pH 7; Zn(OH)₂', [{ v: 'pH −7; Zn²⁺', por: 'no cambia el signo del exponente' }, { v: 'pH 7; Zn²⁺', por: 'pone la vertical en 7, el pH neutro' },
        { v: 'pH 7; Zn', por: 'alarga la línea de −0,76 V' }, { v: 'pH 10⁻⁷; Zn²⁺', por: 'copia la concentración como pH' }], 'B');
      E.push({ nivel: 3, titulo: 'Agua neutra', enunciado: 'Una lámina de zinc está en agua con [H⁺] = 10⁻⁷ mol/L, a −0,20 V. ¿Cuál es el pH y qué especie es estable?', datos: dat(D.mapa, DAT_PH, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'El pH es 7, a la derecha de la vertical, en 5,7. A −0,20 V el punto queda arriba de la inclinada: zona del Zn(OH)₂.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VVF', [{ v: 'VVV', por: 'cree que el Zn²⁺ sigue estable a cualquier pH' }, { v: 'VFF', por: 'cree que la línea de abajo es horizontal en todo el diagrama' },
        { v: 'FVF', por: 'lee el diagrama al revés: el metal arriba' }, { v: 'FFV', por: 'cambia las tres respuestas' }], 'E');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'Diagrama del zinc. I. A pH 3 y −1,00 V, metal. II. La línea Zn–Zn(OH)₂ baja al subir el pH. III. A pH 12 y 0,00 V, Zn²⁺. ¿Qué secuencia es correcta?',
        datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'I: −1,00 V está debajo de −0,76 V, verdadera. II: la línea inclinada baja hacia la derecha, verdadera. III: a pH 12 y 0,00 V es la zona del Zn(OH)₂, falsa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Por debajo de −0,76 V', [{ v: 'Por encima de −0,76 V', por: 'lee el diagrama al revés' }, { v: 'Por debajo de 0,00 V', por: 'toma el cero como frontera' },
        { v: 'Por debajo de −1,25 V', por: 'usa el valor de la línea a pH 14' }, { v: 'A cualquier potencial', por: 'cree que solo el pH decide' }], 'C');
      E.push({ nivel: 3, titulo: 'Proteger el zinc', enunciado: 'Un trozo de zinc está en agua de pH 4. ¿A qué potencial hay que mantenerlo para que no se disuelva?', datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'A pH 4 la frontera entre Zn²⁺ y Zn es la línea horizontal de −0,76 V. Debajo de ella el zinc es estable como metal.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS6 = MP.TIPOS_POR_IDEA.pourbaix;
  const ideaPou = {
    id: 'pourbaix',
    titulo: 'El diagrama de Pourbaix',
    pregunta: '¿Qué le pasa a un metal según el pH y el potencial?',
    temas: ['Diagrama de Pourbaix (solo San Marcos)'],
    pieza: 'quim-electro',
    aprendizaje: 'Cada zona lleva la especie estable. Una línea vertical depende solo del pH; una horizontal, solo del potencial; una inclinada, de los dos.',
    actividad: 'Mover un punto por el diagrama del zinc y ver en qué zona cae.',
    lee: {
      tarjetas: [
        { titulo: 'Un techo bajo la lluvia', texto: 'Una calamina es una plancha de acero cubierta de zinc. Bajo la lluvia, el zinc a veces se disuelve, a veces se cubre de un polvo blanco y a veces queda igual. Depende del agua que la moja.',
          pieza: 'quim-electro', dibujo: OBJ('calamina', 'Un techo de calamina bajo la lluvia') },
        { titulo: 'El pH', texto: 'El pH dice qué tan ácida es el agua, de 0 a 14: 7 es neutra, menos de 7 es ácida y más de 7 es básica. Se lee en el exponente de la concentración de H⁺, que se escribe [H⁺]: con [H⁺] = 10⁻⁴ mol/L, el pH es 4.' },
        { titulo: 'El potencial del medio', texto: 'El agua también tiene un potencial, E, en voltios. Un medio de potencial alto tiende a quitarle electrones al metal; uno de potencial bajo, a dárselos.' },
        { titulo: 'El mapa del zinc', texto: 'El diagrama de Pourbaix pone el pH en el eje horizontal y E en el vertical. Cada zona lleva el nombre de la especie estable: Zn²⁺ disuelto, Zn(OH)₂ sólido o zinc metálico. Mueve el punto por el mapa.',
          pieza: 'quim-electro', dibujo: MAPA(null) },
      ],
    },
    ejemplos: EJEMPLOS_POU,
    juega: {
      pieza: 'quim-electro',
      consigna: 'El diagrama del zinc. Mueve el punto con el pH y el potencial, y mira en qué zona cae.',
      mision: { texto: 'Lleva el punto a la zona del Zn(OH)₂.', logrado: v => zona6(v) === 'hidroxido',
        bien: 'Ahí el zinc se cubre de Zn(OH)₂ sólido.',
        pista: 'El Zn(OH)₂ está a la derecha del mapa.' },
      voz: 'Cruza cada línea y mira qué cambia.',
      leyenda: [{ s: Em_, t: 'potencial del medio, en V' }, { s: 'pH', t: 'acidez del agua, de 0 a 14' }],
      controles: [
        { id: 'ph', etiqueta: 'pH', min: 0, max: 14, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 'e', etiqueta: 'E', min: -1.4, max: 0.4, paso: 0.1, inicio: 0.2, unidad: 'V', decimales: 1 },
      ],
      dibujo: v => MAPA({ x: v.ph, y: v.e }),
      lectura: lectura6,
      minimo: 3,
    },
    predice: {
      pregunta: 'En el diagrama, la frontera entre la zona del Zn²⁺ y la del Zn(OH)₂ es una línea vertical. El cambio entre las dos es Zn²⁺ + 2 OH⁻ → Zn(OH)₂. ¿Qué dice la línea vertical de ese cambio?',
      datos: ['Eje horizontal: el pH. Eje vertical: el potencial E, en V', D.mapa].map(conv),
      voz: 'Mira qué eje cambia a lo largo de la línea.',
      opciones: [
        { id: 'potencial', texto: 'Depende solo del potencial', error: 'QM-PB-EJES', siFuera: 'Bien que la línea dice de qué depende el cambio. Pero a lo largo de una línea vertical cambia el potencial y el pH queda fijo: el cambio ocurre en un pH, sea cual sea el potencial.' },
        { id: 'rapida', texto: 'Es una redox rápida', error: 'QM-PB-RAPIDEZ', siFuera: 'Bien que la línea marca un cambio. Pero el diagrama no dice nada de rapidez, y este cambio no es una redox: no tiene electrones.' },
        { id: 'c', texto: 'Depende solo del pH', correcta: true },
        { id: 'todo', texto: 'Ocurre a cualquier pH', error: 'QM-PB-TODO-PH', siFuera: 'Bien que la línea cruza todo el eje vertical. Pero está en un solo pH, cerca de 5,7: a la izquierda hay Zn²⁺ y a la derecha Zn(OH)₂.' },
      ],
      dibujo: MAPA(null, { resalta: 'v' }),
      revelar: MAPA(null, { resalta: 'v', notas: { v: { rotulo: 'sin e⁻', en: [PH0 + 0.4, 0.1] } } }),
      coincide: 'Coincide: depende solo del pH. Ese cambio no tiene electrones, así que el potencial no lo mueve.',
      noCoincide: 'Una línea vertical marca un cambio que depende solo del pH: no tiene electrones.',
    },
    mira: {
      haz: ['Mira la horizontal', 'Mira la vertical', 'Mira la inclinada', 'Lee un punto'],
      pieza: 'quim-electro',
      datos: (() => { const d = mapaDatos(null); d.lineas = d.lineas.map((l, k) => Object.assign({}, l, { desde: k + 1 })); return d; })(),
      voz: 'Leamos las tres líneas, una por una.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El diagrama tiene tres zonas: Zn²⁺ arriba a la izquierda, Zn(OH)₂ arriba a la derecha y zinc metálico abajo.' },
        { estado: { corte: 1 }, texto: 'La línea horizontal separa Zn²⁺ de Zn. El cambio tiene electrones y no tiene H⁺ ni OH⁻: depende solo del potencial.', ecuacion: ['Zn²⁺ + 2 ', e_, ' → Zn', SEP, Em_, ' = ', volt(PB.E0)] },
        { estado: { corte: 2 }, texto: 'La línea vertical separa Zn²⁺ de Zn(OH)₂. El cambio no tiene electrones: el zinc sigue con estado +2. Depende solo del pH.', ecuacion: ['Zn²⁺ + 2 OH⁻ → Zn(OH)₂', SEP, `pH ${fmt(PH0, 1)}`] },
        { estado: { corte: 3 }, texto: 'La línea inclinada separa Zn(OH)₂ de Zn. El cambio tiene electrones y H⁺: depende de los dos, y baja cuando sube el pH.', ecuacion: ['Zn(OH)₂ + 2 H⁺ + 2 ', e_, ' → Zn + 2 H₂O'] },
        { estado: { corte: 3 }, texto: 'Para leer un punto, se ve en qué zona cae. A pH 9 y −0,30 V queda arriba de la inclinada y a la derecha de la vertical: Zn(OH)₂.' },
      ],
    },
    regla: {
      texto: 'En un diagrama de Pourbaix, cada zona lleva la especie estable a ese pH y a ese potencial. Una línea vertical separa especies que cambian sin electrones: depende solo del pH. Una horizontal, un cambio con electrones y sin H⁺ ni OH⁻: solo del potencial. Una inclinada, uno con los dos.',
      ecuacion: [{ llave: ['│'], nota: 'solo pH' }, SEP, { llave: ['─'], nota: 'solo E' }, SEP, { llave: ['╲'], nota: 'pH y E' }],
      condicion: 'el diagrama es del metal, la temperatura y la concentración de su título: aquí, zinc en agua a 25 °C, con sus iones a 1 mol/L. Dice qué especie es estable, no qué tan rápido se llega a ella.',
      voz: 'Primero ubica el punto; después, la zona.',
      dibujo: MAPA(null),
    },
    mundo: {
      hecho: 'Agua de mina que deja barro naranja',
      parrafos: [
        'En algunas minas, el agua que sale de los túneles es muy ácida y lleva hierro disuelto. Cuando esa agua llega a un río, se mezcla con agua menos ácida y su pH sube.',
        'Entonces el hierro disuelto pasa a un hidróxido sólido, de color naranja, que se asienta en el fondo y cubre las piedras del cauce. Es una señal de que el río recibe aguas ácidas de mina.',
      ],
      pregunta: {
        texto: 'El hierro tiene su diagrama de Pourbaix, armado como el del zinc. Ahí, ¿qué mueve el punto del agua de mina cuando aparece el barro naranja?',
        opciones: [
          { id: 'c', texto: 'Sube el pH: el punto pasa a la zona del hidróxido', correcta: true },
          { id: 'baja', texto: 'Baja el potencial: el punto pasa a la zona del metal', error: 'QM-PB-ARRIBA', siFuera: 'Bien que el punto cambia de zona. Pero el barro es un hidróxido, no hierro metálico: lo que cambió al mezclarse fue la acidez del agua.' },
          { id: 'acido', texto: 'Baja el pH: el hierro se disuelve más', error: 'QM-PH-REVES', siFuera: 'Bien que la acidez decide. Pero al mezclarse con el río el agua queda menos ácida, con pH más alto, y el hierro deja de estar disuelto.' },
        ],
        porque: 'Al mezclarse con el río, el agua queda menos ácida: el pH sube y el punto cruza hacia la zona del hidróxido de hierro, que es sólido.',
      },
      fuente: 'USGS, Water Science School, «Mining and water quality» (drenaje ácido de mina y sedimento naranja).',
    },
    resuelve: { pieza: 'quim-electro', generar: s => resolverDesde(TIPOS6, s) },
    ahoraTu: { pieza: 'quim-electro', voz: 'Ubica primero el punto en el mapa.', generar: s => desdeGenerador(TIPOS6, s) },
  };

  const IDEAS = [ideaPila, ideaFem, ideaEsp, ideaElec, ideaFar, ideaPou];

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
    // Idea 3
    { idea: 'espontaneidad', termino: 'reacción espontánea', formas: ['reacción espontánea', 'reacciones espontáneas', 'espontánea', 'espontáneas', 'espontáneo'],
      simple: 'Una reacción que ocurre sola, sin una fuente que la empuje.',
      def: 'Reacción que ocurre sin ayuda externa. En una redox, su E° es positivo.',
      ejemplos: ['Zinc en una disolución de Cu²⁺: E° = +1,10 V.', 'La reacción de una pila mientras da corriente.', 'Un clavo de hierro que se oxida al aire húmedo.'], ver: ['potencial estándar de reducción'] },
    { idea: 'espontaneidad', termino: 'galvanizado', formas: ['galvanizado', 'galvanizada', 'galvanizados', 'galvanizan', 'galvanizar'],
      simple: 'Acero cubierto con una capa de zinc.',
      def: 'Acero o hierro cubierto con zinc, que se oxida antes que el hierro y lo protege.',
      ejemplos: ['Un clavo galvanizado.', 'El alambre de un cerco.', 'Una plancha de calamina.'], ver: ['reacción espontánea'] },
    // Idea 4
    { idea: 'celda-electrolitica', termino: 'electrólisis', formas: ['electrólisis', 'electroliza', 'electrolizan', 'electrolizar', 'electrolizada'],
      simple: 'Una reacción redox que ocurre porque una fuente empuja los electrones.',
      def: 'Proceso en que una fuente de voltaje obliga a ocurrir una redox que no ocurre sola.',
      ejemplos: ['Sacar sodio y cloro de la sal fundida.', 'Separar el agua en hidrógeno y oxígeno.', 'Cubrir una cuchara con plata.'], ver: ['celda electrolítica'] },
    { idea: 'celda-electrolitica', termino: 'celda electrolítica', formas: ['celda electrolítica', 'celdas electrolíticas'],
      simple: 'El recipiente con dos electrodos y una fuente donde ocurre una electrólisis.',
      def: 'Celda en que una fuente fuerza la reacción. Su cátodo va al polo negativo y su ánodo, al positivo.',
      ejemplos: ['Un vaso con agua y dos barras de grafito unidas a una fuente.', 'Las piscinas de una refinería de cobre.', 'Un baño para cubrir metales.'], ver: ['electrólisis', 'cátodo'] },
    // Idea 5
    { idea: 'electrolisis-faraday', termino: 'coulomb', simbolo: 'C', formas: ['coulomb', 'culombio', 'culombios'],
      simple: 'La unidad de la carga eléctrica: la que lleva 1 A en 1 s.',
      def: 'Unidad de carga eléctrica: la carga que lleva una corriente de 1 A durante 1 s.',
      ejemplos: ['2 A durante 10 s llevan 20 C.', 'Un mol de electrones lleva 96 500 C.', '5 A durante 1 min llevan 300 C.'], ver: ['constante de Faraday'] },
    { idea: 'electrolisis-faraday', termino: 'constante de Faraday', simbolo: 'F', formas: ['constante de Faraday', 'Faraday'],
      simple: 'La carga de un mol de electrones: 96 500 C.',
      def: 'Carga de un mol de electrones, F = 96 500 C/mol. Sirve para pasar de coulomb a moles de electrones.',
      ejemplos: ['19 300 C son 0,2 mol de electrones.', '48 250 C son medio mol de electrones.', '193 000 C son 2 mol de electrones.'], ver: ['coulomb', 'electrólisis'] },
    // Idea 6
    { idea: 'pourbaix', termino: 'diagrama de Pourbaix', formas: ['diagrama de Pourbaix', 'diagramas de Pourbaix', 'Pourbaix'],
      simple: 'Un mapa: qué forma de un metal es estable según pH y potencial.',
      def: 'Gráfico con el pH en el eje horizontal y el potencial en el vertical; cada zona lleva la especie estable.',
      ejemplos: ['El del zinc, con zonas de Zn²⁺, Zn(OH)₂ y Zn.', 'El del hierro, que muestra dónde se forma herrumbre.', 'El del cobre, que dice cuándo un tubo se disuelve.'], ver: ['potencial estándar de reducción'] },
    { idea: 'pourbaix', termino: 'calamina', formas: ['calamina', 'calaminas'],
      simple: 'Una plancha ondulada de acero cubierta de zinc, para techos.',
      def: 'Plancha de acero galvanizado, ondulada, que se usa en techos y cercos.',
      ejemplos: ['El techo de muchas casas de la sierra.', 'El cerco de una obra.', 'El techo de un corral.'], ver: ['galvanizado'] },
  ];

  // Letras de la unidad (regla letras-datos): toda letra que aparece en datos o enunciados se explica aquí.
  const LETRAS_U = { E: 'potencial, en V; E° es el estándar de reducción de un par (o el de una reacción: el de quien se reduce menos el de quien se oxida) y E°celda, la fem de una pila', Q: 'carga eléctrica, en C', I: 'corriente, en A', t: 'tiempo, en s', F: 'constante de Faraday, 96 500 C/mol',
    n: 'cantidad de sustancia, en mol', n_e: 'moles de electrones', z: 'moles de electrones por mol de producto', M: 'masa molar, en g/mol (o un metal sin nombre)', m: 'masa, en g', V: 'volumen de un gas, en L',
    C: 'coulomb, la unidad de carga (o grafito, en un electrodo)', A: 'amperio, la unidad de corriente', X: 'un metal sin nombre', K: 'potasio, el símbolo del metal', p: 'la p de pH: la acidez del agua, de 0 a 14', e: 'electrón, e⁻' };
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
  const escalaLab = v => escala(LAB_PARES, v.met === v.ion ? [] : [salto(E0(v.met), E0(v.ion), null)], {
    alt: `Escala de potenciales con una flecha del par ${parT(v.met)} al par ${parT(v.ion)}: E° = ${fV(eLab(v))}.` });
  const depLab = v => MC.faraday({ especie: v.x, I: v.i, s: v.t });
  const LAB_BANO = ['Cu', 'Ag', 'Ni', 'Zn'];
  // Mesa 6 (17 dic 2026; partida en dos el 22 dic, pedido de Gerson): las dos mesas 3D (pieza quim-electro-3d). Son siete
  // montajes de examen sobre el banco del laboratorio: «Pilas en el banco» trae tres (Daniell, Mg–Cu y Zn–Ag) y «Cubas en
  // el banco», cuatro (agua, cobreado de una llave, refinación del cobre y NaCl fundido). Todo sale de nucleo/electro3d.js (escena), que usa este mismo motor (MC: pila, faraday,
  // electrolizar): la fem, lo que gana o pierde cada electrodo, el gas y la carga al minuto t. El tiempo corre rápido.
  const cache3d = new Map();
  const banco = v => {
    const k = `${v.caso}|${v.i}|${v.t}`;
    let r = cache3d.get(k);
    if (!r) { if (cache3d.size > 800) cache3d.clear(); r = E3.escena({ caso: v.caso, I: v.i, min: v.t }); cache3d.set(k, r); }
    return r;
  };
  // Siempre con dos decimales: «−3 g» junto a «+2,93 g» parecían medidas de distinta precisión (22 dic 2026).
  const sgG = x => `${x < -1e-9 ? '−' : x > 1e-9 ? '+' : ''}${Math.abs(x).toFixed(2).replace('.', ',')} g`, litros = x => `${x.toFixed(2).replace('.', ',')} L`;
  const casosDe = tipo => E3.CASOS.filter(c => c.tipo === tipo).map(c => ({ valor: c.id, texto: c.texto }));
  const PILAS_3D = casosDe('pila').map(c => c.valor);
  const rotulosBanco = r => {
    const an = r.anodo, ca = r.catodo;
    if (r.tipo === 'pila') return { fem: `E°celda = ${fFem(r.fem)}`, an: `${an.especie}: ${sgG(an.g)}`, ca: `${ca.especie}: ${sgG(ca.g)}`, e: 'e⁻' };
    const Q = `Q = ${fmt(r.Q, 0)} C`;
    if (r.caso === 'agua') return { Q, an: `O₂: ${litros(an.L)}`, ca: `H₂: ${litros(ca.L)}`, e: 'e⁻' };
    if (r.caso === 'nacl') return { Q, an: `Cl₂: ${litros(an.L)}`, ca: `Na: ${sgG(ca.g)}`, e: 'e⁻' };
    return { Q, an: `${r.caso === 'cobreado' ? 'Cu' : 'Cu impuro'}: ${sgG(an.g)}`, ca: `${r.caso === 'cobreado' ? 'Llave' : 'Cu puro'}: ${sgG(ca.g)}`, e: 'e⁻' };
  };
  const altBanco = r => {
    const an = r.anodo, ca = r.catodo, cu = `${fmt(r.I, 0)} A durante ${fmt(r.min, 0)} min`;
    if (r.tipo === 'pila') return `${r.texto}: ánodo de ${nom(an.especie)} (−) y cátodo de ${nom(ca.especie)} (+); el voltímetro marca ${fFem(r.fem)}. Con ${cu}, el ${nom(an.especie)} perdió ${fmt(-an.g, 2)} g y el ${nom(ca.especie)} ganó ${fmt(ca.g, 2)} g. Los electrones van por el cable del ánodo al cátodo y el puente salino deja pasar iones (el grosor de las placas, exagerado).`;
    const base = `${r.texto}, con ${cu}: pasaron ${fmt(r.Q, 0)} C.`;
    if (r.caso === 'agua') return `${base} En el cátodo (−) se juntaron ${litros(ca.L)} de H₂ y en el ánodo (+), ${litros(an.L)} de O₂: el doble de hidrógeno.`;
    if (r.caso === 'nacl') return `${base} En el cátodo (−) salieron ${fmt(ca.g, 2)} g de sodio, que flota sobre la sal fundida, y en el ánodo (+), ${litros(an.L)} de cloro.`;
    if (r.caso === 'cobreado') return `${base} La llave (cátodo, −) ganó ${fmt(ca.g, 2)} g de cobre y la barra de cobre (ánodo, +) perdió lo mismo.`;
    return `${base} El cátodo de cobre puro (−) ganó ${fmt(ca.g, 2)} g y el ánodo de cobre impuro (+) perdió lo mismo; sus impurezas caen al fondo como lodo (esquema).`;
  };
  // Un reto que compara dos montajes con la misma carga: el caso de ahora y su pareja, guardados con iguales I y t.
  const guardadoBanco = (v, gs) => gs.some(g => g.caso === v.caso && g.i === v.i && g.t === v.t);
  const parejaBanco = (a, b) => (v, gs) => [a, b].includes(v.caso) && v.t > 0 && guardadoBanco(v, gs)
    && guardadoBanco(Object.assign({}, v, { caso: v.caso === a ? b : a }), gs);
  const en3d = (caso, i, t) => ({ caso, i, t });
  // Lo que las dos mesas comparten: la pieza, los tres controles, el dibujo y la lectura. Cada una pone sus montajes.
  const mesaBanco = (tipo, propio) => Object.assign({
    pieza: 'quim-electro-3d',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', opciones: casosDe(tipo), inicio: casosDe(tipo)[0].valor },
      { id: 'i', etiqueta: 'I', min: 1, max: 10, paso: 1, inicio: 4, unidad: 'A', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 60, paso: 1, inicio: 0, unidad: 'min', decimales: 0, auto: { velocidad: 6, modo: 'repite' } },
    ],
    dibujo: v => { const r = banco(v); return { pieza: 'quim-electro-3d', datos: Object.assign({}, r, { rotulos: rotulosBanco(r), alt: altBanco(r) }), estado: {} }; },
    lectura: v => {
      const r = banco(v), an = r.anodo, ca = r.catodo;
      if (r.tipo === 'pila') return [Ecel, ' = ', femV(r.fem), SEP, `${an.especie} `, gram(sgG(an.g)), SEP, `${ca.especie} `, gram(sgG(ca.g))];
      const q = [Q_, ' = ', coul(r.Q), SEP];
      if (r.caso === 'agua') return q.concat([`H₂ ${litros(ca.L)}`, SEP, `O₂ ${litros(an.L)}`]);
      if (r.caso === 'nacl') return q.concat(['Na ', gram(sgG(ca.g)), SEP, `Cl₂ ${litros(an.L)}`]);
      return q.concat([r.caso === 'cobreado' ? 'llave ' : 'cátodo ', gram(sgG(ca.g)), SEP, 'ánodo ', gram(sgG(an.g))]);
    },
  }, propio);
  const mesaPilas = mesaBanco('pila', {
    id: 'banco-pilas', titulo: 'Pilas en el banco',
    consigna: 'Aquí la reacción empuja a los electrones. Elige una pila y la corriente: cada segundo son seis minutos. ¿Qué gana o pierde cada electrodo?',
    invitaciones: [
      { texto: 'Busca la pila que más marca en el voltímetro.',
        logrado: v => PILAS_3D.every(c => banco(v).fem >= banco(Object.assign({}, v, { caso: c })).fem),
        bien: 'El magnesio y el cobre son la pareja de potenciales más distintos: 2,71 V.',
        pista: 'Mira el rótulo violeta en las tres pilas.' },
      { texto: 'Pausa una pila cuando el zinc haya perdido 3 g o más.',
        logrado: v => banco(v).anodo.especie === 'Zn' && banco(v).anodo.g <= -3,
        bien: 'El zinc es el ánodo: se oxida, y sus átomos pasan a la disolución como Zn²⁺.',
        pista: 'Con 5 A, el zinc llega a 3 g cerca de la media hora.',
        testigo: [en3d('daniell', 5, 30)] },
      { texto: 'Guarda la pila de Daniell con dos corrientes distintas, en el mismo minuto.',
        logrado: (v, gs) => v.caso === 'daniell' && v.t > 0 && guardadoBanco(v, gs) && gs.some(g => g.caso === v.caso && g.t === v.t && g.i !== v.i),
        bien: 'E°celda no cambió: depende de los metales. Con más corriente se gastó más zinc.',
        pista: 'Pausa, guarda, cambia solo I y guarda otra vez.',
        testigo: [en3d('daniell', 4, 30), en3d('daniell', 8, 30)] },
      { texto: 'Guarda la pila de Daniell y la de zinc y níquel, con iguales I y t.',
        logrado: parejaBanco('daniell', 'zn-ni'),
        bien: 'El zinc perdió la misma masa en las dos pilas, porque pasó la misma carga.',
        pista: 'Pausa, guarda, cambia de pila sin tocar I ni t, y guarda otra vez.',
        testigo: [en3d('daniell', 4, 30), en3d('zn-ni', 4, 30)] },
    ],
  });
  const mesaCubas = mesaBanco('cuba', {
    id: 'banco-cubas', titulo: 'Cubas en el banco',
    consigna: 'Una fuente empuja los electrones. Elige montaje y corriente: cada segundo son seis minutos. ¿Qué aparece en cada electrodo? Los gases están en condiciones normales.',
    invitaciones: [
      { texto: 'En la electrólisis del agua, pausa con 1 L de oxígeno o más.',
        logrado: v => v.caso === 'agua' && banco(v).anodo.L >= 1,
        bien: 'El tubo del hidrógeno tiene el doble: los gases salen 2 : 1.',
        pista: 'Con 10 A, el oxígeno llega a 1 L antes de la media hora.',
        testigo: [en3d('agua', 10, 30)] },
      { texto: 'Cobrea la llave con 3 g de cobre o más en 20 minutos o menos.',
        logrado: v => v.caso === 'cobreado' && v.t <= 20 && banco(v).catodo.g >= 3,
        bien: 'Con más corriente pasa más carga cada segundo, y la misma masa sale antes.',
        pista: 'Sube la corriente y pausa antes del minuto 20.',
        testigo: [en3d('cobreado', 9, 19)] },
      { texto: 'En la refinación, pausa cuando el cátodo haya ganado 10 g o más.',
        logrado: v => v.caso === 'refinacion' && banco(v).catodo.g >= 10,
        bien: 'El ánodo perdió la misma masa de cobre; sus impurezas cayeron como lodo.',
        pista: 'Hace falta mucha carga: corriente alta y casi una hora.',
        testigo: [en3d('refinacion', 10, 55)] },
      { texto: 'Guarda el cobreado y la refinación, con iguales I y t.',
        logrado: parejaBanco('cobreado', 'refinacion'),
        bien: 'La llave y el cátodo ganaron la misma masa de cobre, porque pasó la misma carga.',
        pista: 'Pausa, guarda, cambia de cuba sin tocar I ni t, y guarda otra vez.',
        testigo: [en3d('cobreado', 4, 30), en3d('refinacion', 4, 30)] },
      { texto: 'En la sal fundida, pausa con 2 L de cloro o más.',
        logrado: v => v.caso === 'nacl' && banco(v).anodo.L >= 2,
        bien: 'Cada Na⁺ toma un electrón: salen dos moles de sodio por uno de cloro.',
        pista: 'Con 10 A, el cloro llega a 2 L antes de la media hora.',
        testigo: [en3d('nacl', 10, 40)] },
    ],
  });
  const LAB = [
    mesaPilas,
    mesaCubas,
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
    {
      id: 'mapa-libre', titulo: 'El mapa del zinc, sin meta', pieza: 'quim-electro',
      consigna: 'Mueve el punto por el diagrama del zinc. Guarda los puntos que quieras comparar.',
      controles: [
        { id: 'ph', etiqueta: 'pH', min: 0, max: 14, paso: 0.5, inicio: 7, decimales: 1 },
        { id: 'e', etiqueta: 'E', min: -1.4, max: 0.4, paso: 0.1, inicio: -0.5, unidad: 'V', decimales: 1 },
      ],
      dibujo: v => MAPA({ x: v.ph, y: v.e }),
      lectura: v => [`pH ${fmt(v.ph, 1)}; `, Em_, ' = ', volt(v.e), `: ${({ ion: 'Zn²⁺ disuelto', hidroxido: 'Zn(OH)₂ sólido', metal: 'zinc metálico' })[MP.zona(v.ph, v.e)]}.`],
      invitaciones: [
        { texto: 'Encuentra un punto de pH 13 donde el zinc quede metálico.', logrado: v => v.ph === 13 && MP.zona(v.ph, v.e) === 'metal', bien: 'A pH 13 hay que bajar más que a pH 3: la línea inclinada baja.' },
        { texto: 'Guarda dos puntos con el mismo potencial: uno de Zn²⁺ y otro de Zn(OH)₂.',
          logrado: (v, guardados) => guardados.some(g => Math.abs(g.e - v.e) < 1e-9 && MP.zona(g.ph, g.e) !== MP.zona(v.ph, v.e) && ['ion', 'hidroxido'].includes(MP.zona(g.ph, g.e)) && ['ion', 'hidroxido'].includes(MP.zona(v.ph, v.e))) && guardados.some(g => g.ph === v.ph && g.e === v.e),
          bien: 'Solo cambiaste el pH y cruzaste la línea vertical.' },
        { texto: 'A 0,4 V, busca el pH más alto con el zinc disuelto.', logrado: v => Math.abs(v.e - 0.4) < 1e-9 && v.ph === 5.5, bien: 'Medio punto más de pH y ya cruzas la vertical, cerca de 5,7.' },
      ],
    },
  ];
  const LAB_IDEAS = { 'banco-pilas': ['pila-galvanica', 'potencial-fem'], 'banco-cubas': ['celda-electrolitica', 'electrolisis-faraday'], 'escala-completa': ['espontaneidad'], 'bano-libre': ['electrolisis-faraday'], 'mapa-libre': ['pourbaix'] };
  const PROBAR = { C1, PB, PH0, pintar, conv, escala, mapaDatos, pilaDatos, LAB_PARES };

  // =====================================================================================================================
  // ---------- Glosario, letras e historia ----------
  const GLOSARIO = GLOS_TODO.filter(g => IDEAS.some(i => i.id === g.idea)).map(g => { const o = Object.assign({}, g); delete o.idea; return o; });
  return {
    unidad: 'quimica.electroquimica',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/celda-galvanica/motor.js', '/plantillas/electroquimica-practica/motor.js', '/nucleo/kit/piezas/quim-celda.js', '/nucleo/kit/piezas/quim-electro.js', '/nucleo/kit/piezas/recta.js',
      '/nucleo/electro3d.js', '/nucleo/kit/piezas/quim-electro-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/electroquimica.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
    _probar: PROBAR,
  };
});
