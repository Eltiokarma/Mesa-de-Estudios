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
