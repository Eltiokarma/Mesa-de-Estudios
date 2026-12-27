/*
 * Teoría de «Cinética química» (quimica.cinetica-quimica). Molde: docs/teoria.md y docs/molde-unidad.md; unidad vecina:
 * contenido/teoria/quimica/soluciones.js (su notación y su forma). Compañera: Bruna (castora).
 *
 * Etapa 14 del plan de calidad (3 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa14/propuesta-quimica.md. Primera unidad de la rama «Reacciones y
 * equilibrio». Seis ideas, en este orden y con estos id: 1 «Velocidad media de una reacción» (`rapidez-pendiente`, otra
 * Predice), 2 «El perfil de energía» (`perfil-energia`, otra Predice), 3 «Qué acelera una reacción»
 * (`factores-velocidad`, otra Predice), 4 «Catalizador y mecanismo» (`catalizador-mecanismo`, nueva), 5 «Ley de velocidad
 * y orden» (`orden-reaccion`, otra Predice) y 6 «La vida media» (`vida-media`, otra Predice).
 *
 * Regla 1: las cuentas de cinética salen del motor de la escena (plantillas/cinetica/motor.js: velocidadMedia, perfil,
 * perfilDosEtapas, mecanismo, factor, regla10, fraccionQueda, vidaMedia); «Así se resuelve» y «Ahora tú» salen del motor
 * de la práctica (plantillas/cinetica-practica/motor.js: CONSTRUIR y construir), el mismo que usa su generador. Lo demás,
 * de cuentas de este archivo. Cuentas rehechas aparte (scratchpad e14/quimica/verif/) y en la prueba propia
 * (cinetica-quimica.test.js).
 *
 * Tabla de letras (propuesta §7, también en `letras`): [A], [B] concentración de A y de B en mol/L (como en la ley de
 * velocidad; la molaridad de una solución sigue siendo C, como en Soluciones, y se dice «0,5 mol/L», nunca «0,5 M»),
 * [A]₀ la inicial, t y Δt tiempo, v velocidad (también «rapidez»), a el coeficiente de A, k la constante de velocidad,
 * x e y los órdenes, E energía, Eₐ energía de activación, ΔH calor de reacción, T temperatura en °C, t₁/₂ vida media.
 * Mapa de colores (propuesta §8, un color fijo por magnitud): concentración naranja (c-o), tiempo turquesa (c-i),
 * velocidad violeta (c-f), temperatura carmín (c-h), energía turquesa (c-i; ningún ejercicio junta energía y tiempo, la
 * prueba propia lo revisa). k, órdenes, factores, coeficientes y fracciones en tinta.
 * Objetos de la primera pantalla (quim-cinetica, de prueba): el vaso con colorante y su sensor (1), la hornilla y el
 * encendedor (2), el mármol en trozo y en polvo (3), el agua oxigenada y la espuma (4), la gradilla con tres tubos (5) y
 * la pantalla del sensor con la mitad marcada (6).
 * Errores: CI1 a CI13 (docs/investigacion/cinetica-ideas-erroneas.md), C-E01 a C-E20
 * (docs/investigacion/etapa14/quimica.cinetica-quimica.md, por verificar), U6 (minutos por segundos); los QM- son hipótesis.
 * Seguridad: nada invita a mezclar sustancias en casa; el agua oxigenada con yoduro y el mármol con ácido son del
 * laboratorio.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, cap. 12; NIST Chemistry WebBook; EPA; ACS ChemMatters; DailyMed.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/cinetica/motor.js'),
    require('../../../plantillas/cinetica-practica/motor.js'), require('../../../nucleo/choques3d.js'))
    : fabrica(root.Kit, root.MotorCinetica, root.MotorCineticaPractica, root.Choques3d);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC, MP, C3) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const fS = x => MP.fmtS(x);                                         // tres cifras significativas, como la práctica
  const red = x => Math.round(x * 1e9) / 1e9;
  const veces = x => (Math.abs(x - 1) < 1e-9 ? 'igual que' : `${f(x, 2)} veces`);

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const col = (c, m) => t => ({ v: c, t: String(t), m });
  const Co = col('c-o', 'concentración'), Ti = col('c-i', 'tiempo'), En = col('c-i', 'energía'), Vf = col('c-f', 'velocidad'), Th = col('c-h', 'temperatura');
  const sb = (x, s) => ({ sub: [x, s] });
  const A_ = Co('[A]'), B_ = Co('[B]'), A0_ = Co('[A]₀'), t_ = Ti('t'), v_ = Vf('v'), T_ = Th('T'), E_ = En('E'), Ea_ = En('Eₐ'), dH_ = En('ΔH'), th_ = Ti('t₁/₂');
  const dA = ['Δ', A_], dt = ['Δ', t_];
  const molL = x => Co(`${typeof x === 'string' ? x : fS(x)} mol/L`), vmin = x => Vf(`${typeof x === 'string' ? x : fS(x)} mol/(L·min)`), vseg = x => Vf(`${typeof x === 'string' ? x : fS(x)} mol/(L·s)`);
  const kJ = x => En(`${typeof x === 'string' ? x : f(x, 0)} kJ/mol`), minT = x => Ti(`${typeof x === 'string' ? x : fS(x)} min`), gC = x => Th(`${x} °C`);

  // Del motor de la práctica a la teoría: cada letra toma su color ([A] naranja; v violeta; t, Δt y t₁/₂ turquesa; E,
  // Eₐ y ΔH turquesa; T carmín). k, x, y y los coeficientes quedan en tinta.
  const RE_LETRA = /(?<![A-Za-zÁ-úñ0-9])(\[[^\]\s]+\][₀-₉]*|Eₐ|ΔH|Δt|t₁\/₂|t₀|[vtTE][₀-₉]*)(?![A-Za-zÁ-úñ0-9ₐ])/g;
  const colorDe = tok => (tok[0] === '[' ? Co : tok[0] === 'v' ? Vf : tok[0] === 'T' ? Th : /^(E|ΔH)/.test(tok) ? En : Ti);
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
  const COLOR_G = { o: Co, i: Ti, f: Vf, h: Th, e: En };
  const conv = linea => [].concat(...[].concat(linea).map(x => (typeof x === 'string' ? pintar(x) : x && x.v ? [(COLOR_G[x.v] || col(x.v))(x.t)] : [x])));
  const planoG = linea => [].concat(linea).map(x => (typeof x === 'string' ? x : x.t)).join('');
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`cinetica-teoria|${tipo}|${s}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1);
    return {
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: antes.length ? antes.map(planoG).join(' ') : 'Se reemplazan los datos en la fórmula.', ecuacion: conv(ultima) },
    };
  }
  // «Así se resuelve» con las listas propias del motor (banco 'resuelve'): no repite ningún caso de «Ahora tú».
  function resolverDesde(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.CONSTRUIR[tipo](MP.crear(`cinetica-resuelve|${tipo}|${s}`), 'resuelve') || MP.construir(tipo, MP.crear(`cinetica-resuelve2|${tipo}|${s}`), 'resuelve');
    return {
      enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: conv(p.texto) }, p.ecuacion ? { ecuacion: conv(p.ecuacion) } : {})),
      respuesta: conv(o.respuesta),
    };
  }

  // ---------- Las alternativas de un ejemplo de nivel 3 ----------
  // Cada error lleva su valor: `por` dice qué hizo el alumno y la explicación termina con el valor exacto que eso da
  // («{v}» se reemplaza por el texto de la alternativa). La prueba propia rehace cada valor desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmt, colorear) {
    const k = LETRAS.indexOf(L), txt = x => (typeof x === 'string' ? x : fmt(x));
    const lista = malas.slice(0, 4).map(x => ({ t: txt(x.v), por: x.por, v: x.v }));
    lista.splice(k, 0, { t: txt(bien), bien: true, v: bien });
    if (new Set(lista.map(x => x.t)).size !== lista.length) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => {
      const por = lista[i].por.includes('{v}') ? lista[i].por.replace('{v}', lista[i].t) : lista[i].por;
      expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${por}`);
    });
    expl.push('.');
    const t = lista[k].t;
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', colorear ? colorear(bien) : t], valores: lista.map(x => x.v), letra: L };
  }
  const fVm = x => `${fS(x)} mol/(L·min)`, fVs = x => `${fS(x)} mol/(L·s)`, fkJ = x => `${f(x, 0)} kJ/mol`, fmin = x => `${fS(x)} min`, fM = x => `${fS(x)} mol/L`, fveces = x => `${fS(x)} veces`;

  // ---------- Figuras ----------
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-cinetica', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const QC = (datos, estado = {}) => ({ pieza: 'quim-cinetica', datos, estado });
  const EJ = d => Kit.piezas.ejes.geometria(d);
  const xyEn = (d, pt) => { const g = EJ(d); return { x: d.x.min + (pt.x - g.X(d.x.min)) * (d.x.max - d.x.min) / (g.X(d.x.max) - g.X(d.x.min)), y: d.y.min + (pt.y - g.Y(d.y.min)) * (d.y.max - d.y.min) / (g.Y(d.y.max) - g.Y(d.y.min)) }; };
  const muestra = (fn, a, b, k = 40) => Array.from({ length: k + 1 }, (_, i) => { const x = a + (b - a) * i / k; return [x, fn(x)]; });
  const dat = (...l) => l.map(x => conv(x));

  // Líneas de Datos que se repiten (definiciones, equivalencias y fórmulas; nunca el paso hecho).
  const D = {
    v: 'Velocidad media de un reactivo, lo que baja su concentración en cada unidad de tiempo: v = −Δ[A] / Δt',
    vp: 'Velocidad media de un producto, lo que sube su concentración: v = Δ[P] / Δt',
    coef: 'Las velocidades de las especies van en la misma proporción que sus coeficientes',
    vr: 'Velocidad de la reacción: la velocidad de cualquier especie dividida entre su coeficiente',
    min: '1 min = 60 s',
    ea: 'Energía de activación Eₐ: de la energía de los reactivos hasta la cima, el complejo activado',
    inv: 'Eₐ de la reacción inversa: de la energía de los productos hasta la misma cima',
    dH: 'Calor de reacción: ΔH = energía de los productos − energía de los reactivos',
    reg: q => `En esta reacción, la velocidad se multiplica por ${q} cada vez que la temperatura sube 10 °C`,
    tiempo: 'Si la velocidad se multiplica por un número, el tiempo que tarda se divide entre ese número',
    cubo: 'Superficie de un cubo de arista L: 6 · L²',
    sup: 'Al inicio, la velocidad es proporcional a la superficie que toca el ácido',
    masaM: 'Masas molares: CaCO₃, 100 g/mol; CO₂, 44 g/mol',
    cat: 'Un catalizador baja la cima del perfil; los reactivos y los productos quedan a la misma energía',
    mec: 'Catalizador: entra en una etapa y vuelve a salir en otra. Intermediario: sale en una etapa y se gasta en la siguiente',
    lenta: 'La etapa lenta es la de mayor barrera, medida desde donde empieza esa etapa',
    ley: 'Ley de velocidad: v = k · [A]ˣ, con x el orden respecto de A',
    ley2: 'Ley de velocidad: v = k · [A]ˣ · [B]ʸ',
    fac: 'Si [A] se multiplica por f, la velocidad se multiplica por f elevado a x',
    exp: 'Los órdenes se hallan con experimentos, no con los coeficientes',
    elem: 'En una etapa elemental, los órdenes son los coeficientes de esa etapa',
    th: 'Vida media t₁/₂: el tiempo en que la concentración baja a la mitad',
    pri: 'En una reacción de primer orden, cada t₁/₂ queda la mitad de lo que había',
    k: 'Primer orden: t₁/₂ = 0,693 / k',
    cero: 'Orden cero: la concentración baja lo mismo en cada minuto',
  };

  // =====================================================================================================================
  // ---------- Idea 1: velocidad media (otra Predice: el amoníaco que se quema) ----------
  // Objeto: el vaso con colorante y su sensor (quim-cinetica). Juego: la curva de [A] del colorante que se decolora, y
  // un tramo de 2 min que el alumno corre por la curva; la cuerda violeta es la velocidad media. Cambia: el minuto en
  // que empieza el tramo · Permanece: la curva y el largo del tramo · Debe verse: la cuerda se aplana. Se reserva: los
  // coeficientes (la Predice). Sin automático: la misión se cumpliría sola. Errores: CI1, CI2, C-E03, QM-COEF-INV, QM-VREAC.
  const A0 = 0.8, K1 = 0.25, conc = x => A0 * Math.exp(-K1 * x);
  const vMedia = a => red((conc(a) - conc(a + 2)) / 2);
  const MISION1 = 0.03;
  const ejesVel = (extra = {}) => Object.assign({
    x: { min: 0, max: 10, paso: 2, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 0.8, paso: 0.2, nombre: '[A]', unidad: 'mol/L', decimales: 1, color: 'o' },
    curvas: [{ puntos: muestra(conc, 0, 10), color: 'o' }],
    ajustado: true,
    alt: 'Concentración del colorante contra el tiempo: baja rápido al inicio y cada vez más despacio.',
  }, extra);
  // La recta se alarga 0,8 min a cada lado del tramo: fuera de él queda bajo la curva y se distingue (lector en frío, 3 dic).
  const cuerda = (a, extra = {}) => {
    const m = -vMedia(a), y = x => conc(a) + m * (x - a), x0 = Math.max(0, a - 0.8), x1 = Math.min(10, a + 2.8);
    return Object.assign({ puntos: [[x0, y(x0)], [x1, y(x1)]], color: 'f' }, extra);
  };
  const tramo = a => ({ datos: ejesVel({ curvas: [{ puntos: muestra(conc, 0, 10), color: 'o' }, cuerda(a)],
    puntos: [{ x: a, y: conc(a), color: 'o' }, { x: a + 2, y: conc(a + 2), color: 'o' }],
    alt: `Concentración del colorante contra el tiempo, de 0,8 mol/L hacia abajo. La cuerda violeta une el minuto ${a} (${f(conc(a), 2)} mol/L) y el minuto ${a + 2} (${f(conc(a + 2), 2)} mol/L).` }), estado: {} });
  // La Predice: 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O, el NH₃ se gasta a 0,40 mol/(L·min).
  const P1 = { cx: 4, cy: 6, rx: 0.4 };
  P1.ry = red(P1.rx * P1.cy / P1.cx); P1.rev = P1.rx * P1.cx / P1.cy; P1.reac = red(P1.rx / P1.cx);
  const ejesNH3 = ver => ({ pieza: 'ejes', datos: {
    x: { min: 0, max: 2, paso: 1, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 1.4, paso: 0.2, nombre: 'concentración', unidad: 'mol/L', decimales: 1, color: 'o' },
    curvas: [{ puntos: [[0, 1.2], [2, 1.2 - 2 * P1.rx]], color: 'o', rotulo: 'NH₃', en: [0.9, 1.06] }].concat(ver ? [{ puntos: [[0, 0], [2, 2 * P1.ry]], color: 'o', discontinua: true, rotulo: 'H₂O', en: [1.95, 0.72] }] : []),
    puntos: ver ? [] : [{ x: 0, y: 0, color: 'o', rotulo: 'H₂O: ?' }],
    ajustado: true,
    alt: ver ? `En 2 min, el NH₃ baja de 1,2 a ${f(1.2 - 2 * P1.rx, 1)} mol/L y el H₂O sube de 0 a ${f(2 * P1.ry, 1)} mol/L.` : `En 2 min, el NH₃ baja de 1,2 a ${f(1.2 - 2 * P1.rx, 1)} mol/L. El H₂O empieza en 0; su recta no se ve.`,
  }, estado: {} });

  // Ejemplos de la idea 1. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: C, A, E, B, D.
  const EJEMPLOS_VE = (() => {
    const E = [];
    { const c1 = 0.6, c2 = 0.45, d = 5, x = red((c1 - c2) / d);
      E.push({ nivel: 1, titulo: 'El colorante que se aclara', enunciado: `La concentración de un colorante baja de ${f(c1, 2)} a ${f(c2, 2)} mol/L en ${d} min. ¿Cuál es su velocidad media?`, datos: dat(D.v),
        solucion: [{ texto: 'Lo que bajó, entre el tiempo que tardó.', ecuacion: [v_, ` = (${f(c1, 2)} − ${f(c2, 2)}) / ${d} = `, vmin(x)] }], respuesta: [v_, ' = ', vmin(x)] }); }
    { const c1 = 1, c2 = 0.8, d = 10, x = red((c1 - c2) / d);
      E.push({ nivel: 1, titulo: 'En segundos', enunciado: `El N₂O₅ de un recipiente baja de ${f(c1, 2)} a ${f(c2, 2)} mol/L en ${d} s. ¿Cuál es su velocidad media?`, datos: dat(D.v),
        solucion: [{ texto: 'El tiempo está en segundos: la velocidad sale por segundo.', ecuacion: [v_, ` = (${f(c1, 2)} − ${f(c2, 2)}) / ${d} = `, vseg(x)] }], respuesta: [v_, ' = ', vseg(x)] }); }
    { const c = 0.12, d = 4, x = red(c / d);
      E.push({ nivel: 1, titulo: 'Un producto que sube', enunciado: `En una reacción, el O₂ que se forma sube de 0 a ${f(c, 2)} mol/L en ${d} min. ¿A qué velocidad media se forma?`, datos: dat(D.vp),
        solucion: [{ texto: 'Un producto sube: su cambio ya es positivo.', ecuacion: [v_, ` = (${f(c, 2)} − 0) / ${d} = `, vmin(x)] }], respuesta: [v_, ' = ', vmin(x)] }); }
    E.push({ nivel: 1, titulo: 'Las unidades', enunciado: 'La concentración se mide en mol/L y el tiempo en segundos. ¿En qué unidad sale la velocidad?', datos: dat(D.v),
      solucion: [{ texto: 'Es una concentración dividida entre un tiempo: moles por litro, en cada segundo.', ecuacion: ['mol/L entre s = mol/(L·s)'] }], respuesta: ['mol/(L·s)'] });
    { const c1 = 0.4, c2 = 0.25, d = 3, x = red((c1 - c2) / d);
      E.push({ nivel: 1, titulo: 'El signo menos', enunciado: `Un reactivo pasa de ${f(c1, 2)} a ${f(c2, 2)} mol/L en ${d} min. ¿Para qué sirve el signo menos de la fórmula?`, datos: dat(D.v),
        solucion: [{ texto: 'El cambio de un reactivo es negativo, porque baja.', ecuacion: [dA, ` = ${f(c2, 2)} − ${f(c1, 2)} = −${f(c1 - c2, 2)} mol/L`] },
          { texto: 'El signo menos lo vuelve positivo: la velocidad nunca es negativa.', ecuacion: [v_, ` = ${f(c1 - c2, 2)} / ${d} = `, vmin(x)] }], respuesta: ['Para que la velocidad salga positiva: ', vmin(x)] }); }
    { const r = 0.08, x = red(r / 2);
      E.push({ nivel: 2, titulo: 'El oxígeno del agua oxigenada', enunciado: `En 2 H₂O₂ → 2 H₂O + O₂, el H₂O₂ se gasta a ${f(r, 2)} mol/(L·min). ¿A qué velocidad se forma el O₂?`, datos: dat(D.coef),
        solucion: [{ texto: 'Por cada 2 H₂O₂ que se gastan sale 1 O₂: la mitad.', ecuacion: [`${f(r, 2)} · 1/2 = `, vmin(x)] }], respuesta: ['El O₂: ', vmin(x)] }); }
    { const r = 0.1, x = red(r * 3 / 2);
      E.push({ nivel: 2, titulo: 'Amoníaco e hidrógeno', enunciado: `En N₂ + 3 H₂ → 2 NH₃, el NH₃ se forma a ${f(r, 2)} mol/(L·min). ¿A qué velocidad se gasta el H₂?`, datos: dat(D.coef),
        solucion: [{ texto: 'Van 3 H₂ por cada 2 NH₃.', ecuacion: [`${f(r, 2)} · 3/2 = `, vmin(x)] }], respuesta: ['El H₂: ', vmin(x)] }); }
    { const c = [0.8, 0.5, 0.35], a = red((c[0] - c[1]) / 2), b = red((c[1] - c[2]) / 2);
      E.push({ nivel: 2, titulo: 'Dos tramos de la misma curva', enunciado: `Un reactivo tiene ${f(c[0], 2)} mol/L en el minuto 0, ${f(c[1], 2)} en el minuto 2 y ${f(c[2], 2)} en el minuto 4. Compara la velocidad media de los dos tramos.`, datos: dat(D.v),
        solucion: [{ texto: 'Primer tramo, del minuto 0 al 2.', ecuacion: [`(${f(c[0], 2)} − ${f(c[1], 2)}) / 2 = `, vmin(a)] }, { texto: 'Segundo tramo, del minuto 2 al 4.', ecuacion: [`(${f(c[1], 2)} − ${f(c[2], 2)}) / 2 = `, vmin(b)] },
          { texto: 'La segunda es la mitad: queda menos reactivo y la reacción va más lenta.' }], respuesta: ['Baja de ', vmin(a), ' a ', vmin(b)] }); }
    { const r = 0.6, x = red(r / 60);
      E.push({ nivel: 2, titulo: 'De minutos a segundos', enunciado: `Una velocidad de ${f(r, 2)} mol/(L·min), ¿cuánto es en mol/(L·s)?`, datos: dat(D.min),
        solucion: [{ texto: 'En un segundo cambia la sexagésima parte de lo que cambia en un minuto.', ecuacion: [`${f(r, 2)} / 60 = `, vseg(x)] }], respuesta: [vseg(x)] }); }
    { const r = 0.2, x = red(r / 2);
      E.push({ nivel: 2, titulo: 'Una sola velocidad', enunciado: `En 2 SO₂ + O₂ → 2 SO₃, el SO₃ se forma a ${f(r, 2)} mol/(L·s). ¿Cuál es la velocidad de la reacción?`, datos: dat(D.vr),
        solucion: [{ texto: 'Se divide la del SO₃ entre su coeficiente, 2. Sale lo mismo con el O₂, que tiene coeficiente 1.', ecuacion: [v_, ` = ${f(r, 2)} / 2 = `, vseg(x)] }], respuesta: [v_, ' = ', vseg(x)] }); }
    {
      const r = 0.24, x = red(r * 2 / 4);
      const al = alternativas(x, [{ v: r, por: 'iguala las dos velocidades: {v}' }, { v: red(r * 4 / 2), por: 'usa la proporción al revés: {v}' },
        { v: red(r / 4), por: 'da la velocidad de la reacción, sin multiplicar por 2: {v}' }, { v: red(r * 4), por: 'multiplica por el 4 del NO₂: {v}' }], 'C', fVs, vseg);
      E.push({ nivel: 3, titulo: 'El NO₂ que se gasta', enunciado: `En 4 NO₂ + O₂ → 2 N₂O₅, el NO₂ se gasta a ${f(r, 2)} mol/(L·s). ¿A qué velocidad se forma el N₂O₅?`, datos: dat(D.coef), alternativas: al.alternativas,
        solucion: [{ texto: 'Por cada 4 NO₂ que se gastan salen 2 N₂O₅: la mitad.', ecuacion: [`${f(r, 2)} · 2/4 = `, vseg(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = [1.2, 0.8, 0.55], x = red((c[1] - c[2]) / 5);
      const al = alternativas(x, [{ v: red((c[0] - c[1]) / 5), por: 'toma del minuto 0 al 5: {v}' }, { v: red((c[0] - c[2]) / 10), por: 'toma los 10 min: {v}' },
        { v: red(c[2] / 5), por: 'divide lo que quedó: {v}' }, { v: red(c[1] / 5), por: 'divide la concentración del minuto 5: {v}' }], 'A', fVm, vmin);
      E.push({ nivel: 3, titulo: 'Leer una tabla', enunciado: `Un reactivo tiene ${f(c[0], 2)} mol/L en el minuto 0, ${f(c[1], 2)} en el minuto 5 y ${f(c[2], 2)} en el minuto 10. ¿Cuál es su velocidad media entre los minutos 5 y 10?`, datos: dat(D.v), alternativas: al.alternativas,
        solucion: [{ texto: 'Solo el tramo pedido: lo que bajó del minuto 5 al 10.', ecuacion: [v_, ` = (${f(c[1], 2)} − ${f(c[2], 2)}) / 5 = `, vmin(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const dc = 0.72, d = 2, cf = 3, x = red(dc / (cf * d * 60));
      const al = alternativas(x, [{ v: red(dc / (cf * d)), por: 'no pasa a segundos: {v}' }, { v: red(dc / (d * 60)), por: 'no divide entre 3: {v}' },
        { v: red(dc / d), por: 'ni pasa a segundos ni divide: {v}' }, { v: red(dc * cf / (d * 60)), por: 'multiplica por 3: {v}' }], 'E', fVs, vseg);
      E.push({ nivel: 3, titulo: 'Con coeficiente y en segundos', enunciado: `En A → 3 B, la concentración de B sube ${f(dc, 2)} mol/L en ${d} min. ¿Cuál es la velocidad media de la reacción, en mol/(L·s)?`, datos: dat(D.vr, D.min), alternativas: al.alternativas,
        solucion: [{ texto: `${d} min son ${d * 60} s, y la de B se divide entre su coeficiente.`, ecuacion: [v_, ` = ${f(dc, 2)} / (3 · ${d * 60}) = `, vseg(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('FVV', [{ v: 'VVV', por: 'cree que la velocidad no cambia mientras se gasta el reactivo' }, { v: 'FFV', por: 'iguala las velocidades de A y B' },
        { v: 'FVF', por: 'olvida que es concentración entre tiempo' }, { v: 'VFV', por: 'cree que la velocidad es constante y niega los coeficientes' }], 'B', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. La velocidad media es igual en todo intervalo. II. En 2 A → B, A se gasta el doble de rápido que se forma B. III. La velocidad se mide en mol/(L·s). ¿Cuál es la secuencia correcta?',
        datos: dat(D.v, D.coef), alternativas: al.alternativas,
        solucion: [{ texto: 'I es falsa: baja a medida que se gasta el reactivo. II es verdadera: los coeficientes son 2 y 1. III es verdadera: es concentración entre tiempo.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const r = 0.9, x = red(r * 5 / 3);
      const al = alternativas(x, [{ v: r, por: 'iguala las dos velocidades: {v}' }, { v: red(r * 3 / 5), por: 'usa la proporción al revés: {v}' },
        { v: red(r / 3), por: 'da la velocidad de la reacción: {v}' }, { v: red(r * 5), por: 'multiplica por 5 sin dividir entre 3: {v}' }], 'D', fVm, vmin);
      E.push({ nivel: 3, titulo: 'El gas de la cocina', enunciado: `En C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O, el CO₂ se forma a ${f(r, 2)} mol/(L·min). ¿A qué velocidad se gasta el O₂?`, datos: dat(D.coef), alternativas: al.alternativas,
        solucion: [{ texto: 'Van 5 O₂ por cada 3 CO₂.', ecuacion: [`${f(r, 2)} · 5/3 = `, vmin(x)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const velocidad = {
    id: 'rapidez-pendiente',
    titulo: 'Velocidad media de una reacción',
    pregunta: '¿Cuánto cambia una concentración en cada minuto?',
    temas: ['Velocidad de reacción'],
    pieza: 'ejes',
    aprendizaje: 'La velocidad media es el cambio de concentración entre el tiempo; baja a medida que se gasta el reactivo. Cada especie va según su coeficiente.',
    actividad: 'Mover un tramo de 2 min por la curva de un colorante que se aclara.',
    // Lee: el vaso y su sensor, la notación [A] y la letra Δ. No dice cómo entran los coeficientes (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Un colorante que se aclara', texto: 'En el laboratorio, un colorante violeta reacciona con una base y pierde su color poco a poco. Un sensor de color mide cuánto colorante queda, minuto a minuto, mientras el cronómetro corre.',
          pieza: 'quim-cinetica', dibujo: OBJ('sensor', 'Colorante, sensor y cronómetro') },
        { titulo: 'Concentración entre corchetes', texto: ['La concentración del colorante se escribe entre corchetes, ', A_, ', y se mide en mol/L, como la molaridad de Soluciones. La cinética química estudia qué tan rápido cambia esa concentración.'],
          ecuacion: [A_, ' = 0,8 mol/L'] },
        { titulo: 'La letra delta', texto: ['Δ es la letra griega delta y se lee «cambio de»: ', dA, ' es lo que cambió la concentración, final menos inicial, y ', dt, ' es el tiempo que pasó mientras tanto.'],
          ecuacion: [dA, ' = final − inicial'] },
        { titulo: 'Qué mirar', texto: ['La velocidad de una reacción, ', v_, ', también se llama rapidez. En el juego, la recta violeta une dos puntos de la curva separados por 2 min. Muévela por la curva y mira si se inclina igual.'] },
      ],
    },
    ejemplos: EJEMPLOS_VE,
    juega: {
      consigna: 'La curva naranja es el colorante que queda. Corre el tramo de 2 min por la curva: la recta violeta es su velocidad media.',
      mision: { texto: 'Encuentra un tramo de 2 min con velocidad media menor que 0,03 mol/(L·min).', logrado: v => vMedia(v.a) < MISION1,
        bien: 'Listo: al final queda poco colorante, y en cada minuto se gasta menos.' },
      voz: 'Mira qué tan inclinada queda la recta violeta.',
      leyenda: [{ s: A_, t: 'colorante que queda, en mol/L' }, { s: t_, t: 'tiempo, en minutos' }, { s: v_, t: 'velocidad media: la recta violeta' }],
      controles: [{ id: 'a', etiqueta: 'Desde', color: 'c-i', min: 0, max: 8, paso: 1, inicio: 0, unidad: 'min', decimales: 0 }],
      dibujo: v => tramo(v.a),
      lectura: v => [`Del minuto ${v.a} al ${v.a + 2}: `, v_, ` ≈ ${f(vMedia(v.a), 3)} mol/(L·min)`],
      minimo: 3,
      arrastres: [{ id: 'desde', etiqueta: 'inicio del tramo sobre la curva', color: 'c-i',
        donde: v => { const g = EJ(ejesVel()); return { x: g.X(v.a), y: g.Y(conc(v.a)) }; },
        mover: pt => ({ a: xyEn(ejesVel(), pt).x }) }],
    },
    predice: {
      pregunta: `En 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O, el NH₃ se gasta a ${f(P1.rx, 2)} mol/(L·min). ¿A qué velocidad se forma el H₂O?`,
      datos: ['Ecuación: 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O', `El NH₃ se gasta a ${f(P1.rx, 2)} mol/(L·min)`],
      voz: 'Compara los coeficientes del NH₃ y del H₂O.',
      opciones: [
        { id: 'c', texto: `${f(P1.ry, 2)} mol/(L·min)`, correcta: true },
        { id: 'igual', texto: `${f(P1.rx, 2)} mol/(L·min): el mismo ritmo`, error: 'C-E03', siFuera: `Bien que el NH₃ y el H₂O cambian a la par. Pero no al mismo ritmo: por cada 4 NH₃ que se gastan salen 6 H₂O, y el agua va más rápido.` },
        { id: 'reves', texto: `${f(P1.rev, 2)} mol/(L·min)`, error: 'QM-COEF-INV', siFuera: `Bien que usas los coeficientes 4 y 6. Pero al revés: multiplicar por 4/6 da ${f(P1.rev, 2)}, menos que el NH₃, y el agua tiene el coeficiente mayor.` },
        { id: 'reac', texto: `${f(P1.reac, 2)} mol/(L·min)`, error: 'QM-VREAC', siFuera: `Bien dividido entre 4: esa es la velocidad de la reacción, ${f(P1.reac, 2)} mol/(L·min). El H₂O va 6 veces eso.` },
      ],
      dibujo: ejesNH3(false),
      revelar: ejesNH3(true),
      coincide: `Coincide: el H₂O tiene coeficiente 6 y el NH₃, 4; el agua se forma a ${f(P1.ry, 2)} mol/(L·min).`,
      noCoincide: `El agua se forma a ${f(P1.ry, 2)} mol/(L·min): por cada 4 NH₃ que se gastan salen 6 H₂O.`,
    },
    mira: {
      haz: ['Mira del minuto 6 al 8', 'Compara NH₃ con H₂O', 'Divide entre los coeficientes'],
      datos: ejesVel({ curvas: [{ puntos: muestra(conc, 0, 10), color: 'o' }, cuerda(0, { desde: 1, rotulo: `v = ${f(vMedia(0), 3)}`, en: [2.2, 0.62] }), cuerda(6, { desde: 2, rotulo: `v = ${f(vMedia(6), 3)}`, en: [7.6, 0.24] })],
        puntos: [{ x: 0, y: conc(0), color: 'o', desde: 1 }, { x: 2, y: conc(2), color: 'o', desde: 1 }, { x: 6, y: conc(6), color: 'o', desde: 2 }, { x: 8, y: conc(8), color: 'o', desde: 2 }],
        alt: `Curva del colorante con dos cuerdas violetas: del minuto 0 al 2, velocidad media ${f(vMedia(0), 3)} mol/(L·min); del minuto 6 al 8, ${f(vMedia(6), 3)} mol/(L·min).` }),
      voz: 'Primero dos tramos del colorante; después, los coeficientes.',
      pasos: [
        { estado: { corte: 1 }, texto: `Del minuto 0 al 2, el colorante baja de ${f(conc(0), 2)} a ${f(conc(2), 2)} mol/L. La velocidad media es lo que bajó entre los 2 min.`,
          ecuacion: [v_, ' = −', { frac: [dA, dt] }, ` ≈ `, vmin(f(vMedia(0), 3))] },
        { estado: { corte: 2 }, texto: `Del minuto 6 al 8, la recta casi no se inclina: queda poco colorante, y en cada minuto se gasta menos.`,
          ecuacion: [v_, ` ≈ (${f(conc(6), 3)} − ${f(conc(8), 3)}) / 2 ≈ `, vmin(f(vMedia(6), 3))] },
        { estado: { corte: 2 }, texto: `En la predicción, por cada 4 NH₃ que se gastan se forman 6 H₂O. Si el NH₃ se gasta a ${f(P1.rx, 2)}, el agua se forma 6/4 veces más rápido.`,
          ecuacion: [sb(v_, 'H₂O'), ` = ${f(P1.rx, 2)} · 6/4 = `, vmin(P1.ry)] },
        { estado: { corte: 2 }, texto: 'Para dar una sola velocidad de la reacción, la de cada especie se divide entre su coeficiente: con el NH₃ y con el H₂O sale lo mismo.',
          ecuacion: [v_, ` = ${f(P1.rx, 2)} / 4 = ${f(P1.ry, 2)} / 6 = `, vmin(P1.reac)] },
      ],
    },
    regla: {
      texto: 'La velocidad media es lo que cambia la concentración en cada unidad de tiempo; baja a medida que se gasta el reactivo. Las especies cambian a ritmos que van como sus coeficientes: la velocidad de cada una dividida entre su coeficiente da una sola velocidad de la reacción.',
      ecuacion: [v_, ' = −', { frac: [dA, dt] }, SEP, v_, ' = ', { frac: [sb(Vf('v'), 'A'), 'a'] }],
      condicion: 'la concentración está en mol/L y Δt es un intervalo de tiempo; vA es la velocidad de la especie A, y a, su coeficiente en la ecuación balanceada.',
      voz: 'Cambio entre tiempo, y cada especie entre su coeficiente.',
      dibujo: tramo(0),
    },
    mundo: (() => {
      const co2 = 8, oct = 1, o2 = 12.5;
      return {
        hecho: 'Un motor gasta oxígeno más rápido que gasolina',
        parrafos: [
          ['En el motor de un auto, la gasolina se quema con el oxígeno del aire. Si se toma el octano como modelo de la gasolina, la reacción es esta:', { linea: ['2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O'] }],
          `Por cada molécula de octano que se quema se gastan ${f(o2, 1)} de O₂. Por eso, en moles, el oxígeno desaparece ${f(o2, 1)} veces más rápido que el octano, y un motor traga unos 14,7 kg de aire por cada kilo de gasolina.`,
        ],
        pregunta: {
          texto: '¿Cuántas veces más rápido se forma el CO₂ que lo que se gasta el octano?',
          opciones: [
            { id: 'c', texto: `${f(co2 / oct, 0)} veces`, correcta: true },
            { id: 'igual', texto: 'Igual de rápido', error: 'C-E03', siFuera: 'Bien que los dos cambian juntos. Pero sus coeficientes son 2 y 16: por cada octano que se gasta salen 8 moléculas de CO₂.' },
            { id: 'dieciseis', texto: '16 veces', error: 'QM-SOLO-MULT', siFuera: 'Bien que miras el 16 del CO₂. Pero el octano también tiene coeficiente, 2: la proporción es 16 entre 2.' },
          ],
          porque: 'Los ritmos van como los coeficientes: 16 CO₂ por cada 2 octanos, así que el CO₂ se forma 8 veces más rápido que lo que se gasta el octano.',
        },
        fuente: 'Heywood, Internal Combustion Engine Fundamentals (1988), cap. 3: aire y combustible en proporción estequiométrica, cerca de 14,7 a 1.',
      };
    })(),
    resuelve: { generar: s => resolverDesde(['velocidad-media', 'coeficientes', 'unidades-coef'], s) },
    ahoraTu: { voz: 'Mira qué especie piden y qué datos da el problema.', generar: s => desdeGenerador(['velocidad-media', 'coeficientes', 'unidades-coef'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 2: el perfil de energía (otra Predice: la barrera de vuelta) ----------
  // Objeto: la hornilla y el encendedor (quim-cinetica): el gas no arde hasta que la chispa le da el empujón. Juego: el
  // perfil con los reactivos fijos en 60 kJ/mol; el alumno arrastra la cima y los productos. Cambia: la cima y los
  // productos · Permanece: los reactivos y el eje del avance · Debe verse: Eₐ y ΔH se miden desde los reactivos. Se
  // reserva: la barrera inversa (la Predice). Errores: CI5, CI12, QM-DH, CI10.
  const R2 = 60;
  // El avance va de 0 a 14: los reactivos hasta 2, la cima en 4,5, los productos desde 7. A la derecha queda lugar para los rótulos.
  const formaPerfil = (R, C, P) => x => (x <= 2 ? R : x <= 4.5 ? R + (C - R) * (1 - Math.cos(Math.PI * (x - 2) / 2.5)) / 2 : x <= 7 ? P + (C - P) * (1 + Math.cos(Math.PI * (x - 4.5) / 2.5)) / 2 : P);
  const ejeE = (max = 200) => ({ min: 0, max, paso: 50, nombre: 'E', unidad: 'kJ/mol', decimales: 0, color: 'i' });
  const ejeAvance = { min: 0, max: 14, paso: 14, nombre: 'avance', decimales: 0 };
  // Flechas punteadas: Eₐ (de los reactivos a la cima), ΔH (de reactivos a productos) y la inversa (de productos a la cima).
  const flecha = (x, y0, y1, rotulo, extra = {}) => Object.assign({ puntos: [[x, y0], [x, y1]], color: 'i', discontinua: true, rotulo, en: [x, (y0 + y1) / 2] }, extra);
  const guia = (x0, x1, y, extra = {}) => Object.assign({ puntos: [[x0, y], [x1, y]], discontinua: true }, extra);
  function perfil(R, C, P, o = {}) {
    const curvas = [{ puntos: muestra(formaPerfil(R, C, P), 0, 14, 84) }];
    if (o.ea) curvas.push(guia(1.6, 4.5, C, { desde: o.ea }), flecha(1.6, R, C, 'Eₐ', { desde: o.ea, en: [1.8, (R + C) / 2] }));
    if (o.inv) curvas.push(guia(4.5, 7.4, C, { desde: o.inv }), flecha(7.4, P, C, 'Eₐ inversa', { desde: o.inv, en: [7.6, (C + P) / 2] }));
    // La guía del ΔH sale desde los reactivos: así se ve que está a su altura (lector en frío, 3 dic).
    if (o.dh) curvas.push(guia(2, 13.2, R, { desde: o.dh }), flecha(13.2, R, P, 'ΔH', { desde: o.dh, en: [11.4, Math.max(R, P) + 8] }));
    const pts = o.numeros === false ? [] : [{ x: 0, y: R, rotulo: `${f(R, 0)}` }, { x: 4.5, y: C, rotulo: `${f(C, 0)}` }, { x: 9.2, y: P, rotulo: `${f(P, 0)}` }];
    return { x: ejeAvance, y: ejeE(o.max || 200), curvas, puntos: pts, ajustado: true,
      alt: o.alt || `Perfil de energía: reactivos a ${f(R, 0)} kJ/mol, cima (complejo activado) a ${f(C, 0)} y productos a ${f(P, 0)}.` };
  }
  const cimaDe = v => v.c;   // la cima (120 a 200) siempre queda sobre reactivos (60) y productos (0 a 110)
  const perfilJuego = v => perfil(R2, cimaDe(v), v.p, { alt: `Perfil de energía: reactivos a ${R2} kJ/mol, cima a ${f(cimaDe(v), 0)} y productos a ${f(v.p, 0)}; Eₐ = ${f(cimaDe(v) - R2, 0)} kJ/mol y ΔH = ${f(v.p - R2, 0)} kJ/mol.` });
  const MISION2 = { ea: 80 };
  // La Predice: reactivos a 50, cima a 190 y productos a 20 kJ/mol. La barrera inversa, 190 − 20.
  const P2 = { R: 50, C: 190, P: 20 };
  const p2 = MC.perfil({ Ea: P2.C - P2.R, dH: P2.P - P2.R });
  P2.ea = p2.Ea; P2.dH = p2.dH; P2.inv = p2.EaVuelta;

  // Ejemplos de la idea 2. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: B, D, A, E, C.
  const EJEMPLOS_PE = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Hasta la cima', enunciado: 'En un perfil de energía, los reactivos están a 40 kJ/mol y la cima a 120 kJ/mol. ¿Cuál es la energía de activación?', datos: dat(D.ea),
      figura: { pieza: 'ejes', datos: perfil(40, 120, 10, { alt: 'Perfil: reactivos a 40 kJ/mol, cima a 120 y productos a 10.' }), estado: {} },
      solucion: [{ texto: 'De los reactivos a la cima.', ecuacion: [Ea_, ` = 120 − 40 = `, kJ(80)] }], respuesta: [Ea_, ' = ', kJ(80)] });
    E.push({ nivel: 1, titulo: 'Libera o absorbe', enunciado: 'Los reactivos de una reacción están a 80 kJ/mol y los productos a 30 kJ/mol. ¿Cuánto vale ΔH? ¿La reacción libera o absorbe calor?', datos: dat(D.dH),
      solucion: [{ texto: 'Productos menos reactivos.', ecuacion: [dH_, ' = 30 − 80 = ', kJ(-50)] }, { texto: 'Es negativo: los productos quedan más abajo y la reacción libera calor. Es exotérmica.' }], respuesta: [dH_, ' = ', kJ(-50), ': exotérmica'] });
    E.push({ nivel: 1, titulo: 'Lo que hay en la cima', enunciado: '¿Qué hay en la cima de un perfil de energía?', datos: dat('Perfil de energía: la energía mientras los átomos se reacomodan, de los reactivos a los productos'),
      solucion: [{ texto: 'En la cima, los átomos están a medio camino: unos enlaces se rompen y otros se forman. Ese arreglo inestable es el complejo activado, y no se puede guardar en un frasco.' }], respuesta: ['El complejo activado'] });
    E.push({ nivel: 1, titulo: 'Un choque de costado', enunciado: 'Dos moléculas chocan con energía de sobra, pero de costado, sin que se toquen los átomos que deben unirse. ¿Reaccionan?', datos: dat('Choque eficaz: con energía suficiente y buena orientación'),
      solucion: [{ texto: 'La energía alcanza, pero la orientación no: no es un choque eficaz, y rebotan sin reaccionar.' }], respuesta: ['No: falta la buena orientación'] });
    E.push({ nivel: 1, titulo: 'Productos más arriba', enunciado: 'Los reactivos están a 30 kJ/mol y los productos a 70 kJ/mol. ¿Cuánto vale ΔH?', datos: dat(D.dH),
      solucion: [{ texto: 'Productos menos reactivos: sale positivo, y la reacción absorbe calor.', ecuacion: [dH_, ' = 70 − 30 = ', kJ(40)] }], respuesta: [dH_, ' = ', kJ(40), ': endotérmica'] });
    E.push({ nivel: 2, titulo: 'El camino de vuelta', enunciado: 'Reactivos a 20, cima a 100 y productos a 60 kJ/mol. ¿Cuál es la energía de activación de la reacción inversa?', datos: dat(D.ea, D.inv),
      figura: { pieza: 'ejes', datos: perfil(20, 100, 60, { max: 150, alt: 'Perfil: reactivos a 20 kJ/mol, cima a 100 y productos a 60.' }), estado: {} },
      solucion: [{ texto: 'La vuelta parte de los productos.', ecuacion: ['100 − 60 = ', kJ(40)] }, { texto: 'Es menor que la de ida, 80 kJ/mol, porque los productos están más arriba.' }], respuesta: ['Eₐ inversa = ', kJ(40)] });
    { const ea = 90, dh = -40, x = MC.perfil({ Ea: ea, dH: dh }).EaVuelta;
      E.push({ nivel: 2, titulo: 'Sin dibujo', enunciado: `Una reacción tiene Eₐ = ${ea} kJ/mol y ΔH = −40 kJ/mol. ¿Cuál es la energía de activación inversa?`, datos: dat(D.ea, D.inv, D.dH),
        solucion: [{ texto: 'Los productos están 40 kJ/mol por debajo de los reactivos: la vuelta sube esos 40 y además la barrera de ida.', ecuacion: [`${ea} − (−40) = `, kJ(x)] }], respuesta: ['Eₐ inversa = ', kJ(x)] }); }
    E.push({ nivel: 2, titulo: 'La altura del complejo', enunciado: 'Los reactivos de una reacción están a 50 kJ/mol y su energía de activación es 70 kJ/mol. ¿A qué energía está el complejo activado?', datos: dat(D.ea),
      solucion: [{ texto: 'La cima está una Eₐ por encima de los reactivos.', ecuacion: ['50 + 70 = ', kJ(120)] }], respuesta: [kJ(120)] });
    E.push({ nivel: 2, titulo: 'El eje del avance', enunciado: 'Un compañero dice que el eje horizontal del perfil es el tiempo, y que la cima es el instante en que la reacción va más rápido. ¿Tiene razón?', datos: dat(D.ea),
      solucion: [{ texto: 'No. El eje horizontal es el avance de la reacción: cómo se van reacomodando los átomos, de reactivos a productos. La cima es el complejo activado, no un instante.' }], respuesta: ['No: el eje es el avance, no el tiempo'] });
    { const ea = 100, dh = 30, x = MC.perfil({ Ea: ea, dH: dh }).EaVuelta;
      E.push({ nivel: 2, titulo: 'Una endotérmica', enunciado: `Una reacción tiene Eₐ = ${ea} kJ/mol y ΔH = +${dh} kJ/mol. ¿Cuál es la energía de activación inversa?`, datos: dat(D.ea, D.inv, D.dH),
        solucion: [{ texto: 'Los productos están 30 kJ/mol más arriba: la vuelta tiene que subir menos.', ecuacion: [`${ea} − ${dh} = `, kJ(x)] }], respuesta: ['Eₐ inversa = ', kJ(x)] }); }
    {
      const R = 40, C = 150, P = 10, x = C - P;
      const al = alternativas(x, [{ v: C - R, por: 'da la de ida, desde los reactivos: {v}' }, { v: C, por: 'mide la cima desde cero: {v}' },
        { v: R - P, por: 'da el calor de reacción sin signo: {v}' }, { v: (C - R) + (P - R), por: 'suma ΔH a la de ida en vez de restarlo: {v}' }], 'B', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La barrera inversa', enunciado: `En un perfil, los reactivos están a ${R}, la cima a ${C} y los productos a ${P} kJ/mol. ¿Cuál es la energía de activación de la reacción inversa?`, datos: dat(D.ea, D.inv), alternativas: al.alternativas,
        figura: { pieza: 'ejes', datos: perfil(R, C, P, { alt: `Perfil: reactivos a ${R} kJ/mol, cima a ${C} y productos a ${P}.` }), estado: {} },
        solucion: [{ texto: 'La inversa parte de los productos y sube a la misma cima.', ecuacion: [`${C} − ${P} = `, kJ(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('FVF', [{ v: 'VVF', por: 'mide la barrera desde cero' }, { v: 'FVV', por: 'olvida la orientación del choque' },
        { v: 'FFF', por: 'cree que una exotérmica tiene ΔH positivo' }, { v: 'VVV', por: 'mide desde cero y olvida la orientación' }], 'D', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. La energía de activación se mide desde el cero del eje. II. En una reacción exotérmica, ΔH es negativo. III. Todo choque con energía suficiente produce la reacción. ¿Cuál es la secuencia correcta?',
        datos: dat(D.ea, D.dH), alternativas: al.alternativas,
        solucion: [{ texto: 'I es falsa: se mide desde los reactivos. II es verdadera: los productos quedan más abajo. III es falsa: el choque también necesita buena orientación.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const inv = 120, dh = 50, R = 30, x = inv + dh;
      const al = alternativas(x, [{ v: inv - dh, por: 'resta ΔH en vez de sumarlo: {v}' }, { v: R + x, por: 'da la altura de la cima, desde cero: {v}' },
        { v: inv, por: 'cree que las dos barreras son iguales: {v}' }, { v: dh, por: 'da el calor de reacción: {v}' }], 'A', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La barrera de ida', enunciado: `Una reacción tiene ΔH = +${dh} kJ/mol, y su reacción inversa, una energía de activación de ${inv} kJ/mol. Sus reactivos están a ${R} kJ/mol. ¿Cuál es la energía de activación de ida?`, datos: dat(D.ea, D.inv, D.dH), alternativas: al.alternativas,
        solucion: [{ texto: 'Los productos están 50 kJ/mol más arriba que los reactivos, y la cima, 120 más arriba que los productos.', ecuacion: [Ea_, ` = ${dh} + ${inv} = `, kJ(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const R = 60, ea = 85, dh = -35, x = R + ea;
      const al = alternativas(x, [{ v: ea, por: 'da la barrera y no la altura: {v}' }, { v: R + dh, por: 'da la energía de los productos: {v}' },
        { v: R, por: 'da la energía de los reactivos: {v}' }, { v: ea + R + dh, por: 'suma también ΔH: {v}' }], 'E', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La energía del complejo', enunciado: `Los reactivos están a ${R} kJ/mol, Eₐ = ${ea} kJ/mol y ΔH = −35 kJ/mol. ¿A qué energía está el complejo activado?`, datos: dat(D.ea, D.dH), alternativas: al.alternativas,
        solucion: [{ texto: 'El complejo está en la cima, una Eₐ por encima de los reactivos. ΔH no hace falta.', ecuacion: [`${R} + ${ea} = `, kJ(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const P = [[50, 130, 20], [40, 150, 90], [70, 140, 30]], eas = P.map(([r, c]) => c - r), x = Math.max(...eas);
      const al = alternativas(x, [{ v: 150, por: 'elige la cima más alta, medida desde cero: {v}' }, { v: eas[0], por: 'toma la primera: {v}' },
        { v: Math.min(...eas), por: 'elige la menor: {v}' }, { v: P[1][1] - P[1][2], por: 'mide la segunda desde sus productos: {v}' }], 'C', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La barrera más alta', enunciado: 'Tres perfiles, con reactivos, cima y productos en kJ/mol: el 1, 50, 130 y 20; el 2, 40, 150 y 90; el 3, 70, 140 y 30. ¿Cuál es la mayor energía de activación?', datos: dat(D.ea), alternativas: al.alternativas,
        solucion: [{ texto: 'Cada barrera desde sus reactivos.', ecuacion: [`130 − 50 = ${eas[0]};   150 − 40 = ${eas[1]};   140 − 70 = ${eas[2]}`] }, { texto: 'La mayor es la de la reacción 2.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const perfilEnergia = {
    id: 'perfil-energia',
    titulo: 'El perfil de energía',
    pregunta: '¿Cuánta energía necesita un choque para reaccionar?',
    temas: ['Teoría de colisiones y complejo activado', 'Perfil de energía de una reacción'],
    pieza: 'ejes',
    aprendizaje: 'Un choque reacciona si tiene energía suficiente y buena orientación. Eₐ va de los reactivos a la cima; ΔH, de los reactivos a los productos.',
    actividad: 'Arrastrar la cima y los productos de un perfil de energía.',
    // Lee: la hornilla, el choque eficaz y el perfil. No dice nada de la barrera de vuelta (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'La hornilla', texto: 'El gas de la cocina y el oxígeno del aire pueden estar juntos todo el día sin arder. Basta una chispa del encendedor para que empiece la llama, y después sigue sola.',
          pieza: 'quim-cinetica', dibujo: OBJ('hornilla', 'Hornilla y encendedor') },
        { titulo: 'Choques', texto: 'Las moléculas reaccionan al chocar. No basta cualquier choque: tiene que traer energía suficiente y llegar con buena orientación, con los átomos que se van a unir de frente. Ese es un choque eficaz.' },
        { titulo: 'El perfil de energía', texto: ['Un perfil de energía dibuja la energía, ', E_, ', en kJ/mol, mientras los átomos se reacomodan. El eje horizontal es el avance de la reacción, no el tiempo. Entre reactivos y productos hay una cima: el complejo activado.'] },
        { titulo: 'Qué mirar', texto: ['En el juego, los reactivos quedan fijos. Arrastra la cima y los productos, y mira qué mide ', Ea_, ', la energía de activación, y qué mide ', dH_, ', el calor de reacción.'] },
      ],
    },
    ejemplos: EJEMPLOS_PE,
    juega: {
      consigna: `Los reactivos están fijos en ${R2} kJ/mol. Arrastra la cima, el complejo activado, y el nivel de los productos.`,
      mision: { texto: `Arma una reacción que libere calor y tenga Eₐ de ${MISION2.ea} kJ/mol.`, logrado: v => cimaDe(v) - R2 === MISION2.ea && v.p < R2,
        bien: 'Listo: la cima está 80 kJ/mol sobre los reactivos y los productos quedan más abajo.' },
      voz: 'Mira desde dónde se mide cada flecha.',
      leyenda: [{ s: E_, t: 'energía, en kJ/mol' }, { s: Ea_, t: 'de los reactivos a la cima' }, { s: dH_, t: 'productos menos reactivos' }, { s: 'avance', t: 'camino de la reacción, no el tiempo' }],
      controles: [
        { id: 'c', etiqueta: 'cima', color: 'c-i', min: 120, max: 200, paso: 10, inicio: 160, unidad: 'kJ/mol', decimales: 0 },
        { id: 'p', etiqueta: 'productos', color: 'c-i', min: 0, max: 110, paso: 10, inicio: 100, unidad: 'kJ/mol', decimales: 0 },
      ],
      dibujo: v => ({ datos: perfil(R2, cimaDe(v), v.p, { ea: 1, dh: 1, alt: perfilJuego(v).alt }), estado: { corte: 1 } }),
      lectura: v => [Ea_, ` = ${f(cimaDe(v) - R2, 0)} kJ/mol · `, dH_, ` = ${f(v.p - R2, 0)} kJ/mol`],
      minimo: 3,
      arrastres: [
        { id: 'cima', etiqueta: 'cima del perfil', color: 'c-i', donde: v => { const g = EJ(perfilJuego(v)); return { x: g.X(4.5), y: g.Y(cimaDe(v)) }; }, mover: (pt, v) => ({ c: xyEn(perfilJuego(v), pt).y }) },
        { id: 'productos', etiqueta: 'nivel de los productos', color: 'c-i', donde: v => { const g = EJ(perfilJuego(v)); return { x: g.X(9.2), y: g.Y(v.p) }; }, mover: (pt, v) => ({ p: xyEn(perfilJuego(v), pt).y }) },
      ],
    },
    predice: {
      pregunta: `En un perfil, los reactivos están a ${P2.R} kJ/mol, la cima a ${P2.C} y los productos a ${P2.P}. ¿Cuál es la energía de activación de la reacción inversa, de productos a reactivos?`,
      datos: [`Reactivos: ${P2.R} kJ/mol; cima: ${P2.C} kJ/mol; productos: ${P2.P} kJ/mol`],
      voz: 'La vuelta empieza en los productos.',
      opciones: [
        { id: 'c', texto: `${f(P2.inv, 0)} kJ/mol`, correcta: true },
        { id: 'ida', texto: `${f(P2.ea, 0)} kJ/mol`, error: 'CI5', siFuera: `Bien que la barrera llega a la cima. Pero ${f(P2.ea, 0)} kJ/mol se mide desde los reactivos: es la de ida, y la vuelta parte de los productos, más abajo.` },
        { id: 'cero', texto: `${f(P2.C, 0)} kJ/mol`, error: 'CI12', siFuera: `Bien que miras la cima. Pero ${f(P2.C, 0)} es su altura desde cero; una barrera se mide desde donde empieza el camino.` },
        { id: 'dh', texto: `${f(-P2.dH, 0)} kJ/mol`, error: 'QM-DH', siFuera: 'Bien que comparas productos y reactivos. Pero esa diferencia es el calor de reacción: la barrera sube hasta la cima.' },
      ],
      dibujo: { pieza: 'ejes', datos: perfil(P2.R, P2.C, P2.P, { ea: 1 }), estado: { corte: 1 } },
      revelar: { pieza: 'ejes', datos: perfil(P2.R, P2.C, P2.P, { ea: 1, inv: 1 }), estado: { corte: 1 } },
      coincide: `Coincide: de los productos, a ${P2.P}, a la cima, a ${P2.C}, hay ${f(P2.inv, 0)} kJ/mol.`,
      noCoincide: `La vuelta parte de los productos: de ${P2.P} a ${P2.C} kJ/mol hay ${f(P2.inv, 0)} kJ/mol.`,
    },
    mira: {
      haz: ['Mide hasta la cima', 'Baja a los productos', 'Regresa por el otro lado', 'Hazlo sin el dibujo'],
      datos: perfil(P2.R, P2.C, P2.P, { ea: 2, dh: 3, inv: 4 }),
      voz: 'Tres flechas en el mismo perfil.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Los reactivos chocan todo el tiempo. Solo un choque eficaz, con energía suficiente y buena orientación, llega a la cima y forma el complejo activado.' },
        { estado: { corte: 2 }, texto: `La energía de activación se mide desde los reactivos hasta la cima.`, ecuacion: [Ea_, ` = ${P2.C} − ${P2.R} = `, kJ(P2.ea)] },
        { estado: { corte: 3 }, texto: 'ΔH compara productos y reactivos. Sale negativo: la reacción libera calor, es exotérmica.', ecuacion: [dH_, ` = ${P2.P} − ${P2.R} = `, kJ(P2.dH)] },
        { estado: { corte: 4 }, texto: 'La reacción inversa sube desde los productos hasta la misma cima. Como los productos están más abajo, su barrera es mayor.', ecuacion: [`Eₐ inversa = ${P2.C} − ${P2.P} = `, kJ(P2.inv)] },
        { estado: { corte: 4 }, texto: 'Sin dibujo, sale igual con Eₐ y ΔH: la de vuelta es la de ida menos ΔH.', ecuacion: [`Eₐ inversa = ${P2.ea} − (−${-P2.dH}) = `, kJ(P2.inv)] },
      ],
    },
    regla: {
      texto: 'Dos moléculas reaccionan solo en un choque eficaz: con energía suficiente y buena orientación. La energía de activación Eₐ va de los reactivos a la cima, donde está el complejo activado; la de la reacción inversa, de los productos a la misma cima. ΔH es la energía de los productos menos la de los reactivos.',
      ecuacion: [Ea_, ' = ', sb(E_, 'cima'), ' − ', sb(E_, 'reactivos'), SEP, dH_, ' = ', sb(E_, 'productos'), ' − ', sb(E_, 'reactivos')],
      condicion: 'las energías se leen en el mismo perfil y en kJ/mol; el eje horizontal es el avance de la reacción, no el tiempo.',
      voz: 'Cada barrera se mide desde donde empieza.',
      dibujo: { pieza: 'ejes', datos: perfil(P2.R, P2.C, P2.P, { ea: 1, dh: 1, inv: 1 }), estado: { corte: 1 } },
    },
    mundo: {
      hecho: 'Un diamante no se vuelve grafito, aunque podría',
      parrafos: [
        'El diamante de un anillo y el grafito de un lápiz son carbono puro. A presión normal, el grafito es el más estable: si un diamante se volviera grafito, liberaría un poco de energía, unos 1,9 kJ por mol.',
        'Aun así, un diamante no cambia en millones de años. Para reacomodar sus átomos hay que romper enlaces muy fuertes, y esa barrera es enorme. Solo si se calienta a más de unos 1500 °C, sin aire, empieza a volverse grafito.',
      ],
      pregunta: {
        texto: '¿Por qué el diamante dura, si el grafito tiene menos energía?',
        opciones: [
          { id: 'c', texto: 'Su energía de activación es enorme', correcta: true },
          { id: 'endo', texto: 'Porque volverse grafito absorbe calor', error: 'CI5', siFuera: 'Bien que miras la energía de la reacción. Pero aquí ΔH es negativo: volverse grafito libera calor. Lo que lo frena es la barrera, no ΔH.' },
          { id: 'rapida', texto: 'Las reacciones que liberan calor son siempre rápidas', error: 'CI10', siFuera: 'Es cierto que libera calor. Pero ΔH no dice qué tan rápido va una reacción: eso lo dice la energía de activación, y la del diamante es enorme.' },
        ],
        porque: 'ΔH dice que el grafito tiene menos energía; la rapidez la decide la barrera. La del diamante es tan alta que casi ningún choque la supera a temperatura ambiente.',
      },
      fuente: 'NIST Chemistry WebBook: entalpía de formación del diamante, 1,895 kJ/mol, y del grafito, 0.',
    },
    resuelve: { generar: s => resolverDesde(['ea-directa', 'ea-inversa', 'perfil-completo'], s) },
    ahoraTu: { voz: 'Cada barrera desde donde empieza; ΔH, de reactivos a productos.', generar: s => desdeGenerador(['ea-directa', 'ea-inversa', 'perfil-completo'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 3: qué acelera una reacción (otra Predice: el mármol en trozo y en polvo) ----------
  // Objeto: el mármol en trozo y en polvo (quim-cinetica). Juego: un trozo de mármol en ácido y el volumen de gas que
  // sale; el alumno cambia la temperatura y la concentración del ácido. Modelo de la escena: la velocidad inicial se
  // duplica por cada 10 °C y es proporcional a [HCl] (un modelo, no una ley general). Cambia: T y [HCl] · Permanece: el
  // trozo · Debe verse: la recta se empina. Se reserva: la superficie y la masa final (la Predice). Errores: CI1, CI3,
  // CI4, C-E02, QM-MASA.
  const V0 = 10, T0 = 20;
  const factor3 = v => MC.regla10(v.T - T0, 2).valor * v.c;
  const ejesGas = (extra = {}) => Object.assign({
    x: { min: 0, max: 2, paso: 0.5, nombre: 't', unidad: 'min', decimales: 1, color: 'i' },
    y: { min: 0, max: 160, paso: 40, nombre: 'gas', unidad: 'mL', decimales: 0 },
    ajustado: true,
  }, extra);
  const gasJuego = v => {
    const k = V0 * factor3(v), tope = Math.min(2, 160 / k);
    // La punteada va después: queda encima de la violeta cuando coinciden (lector en frío, 3 dic).
    return ejesGas({ curvas: [{ puntos: [[0, 0], [tope, k * tope]], color: 'f' }, { puntos: [[0, 0], [2, 2 * V0]], discontinua: true }],
      alt: `Gas recogido contra el tiempo. La recta punteada es la de ${T0} °C con ácido de 1 mol/L: ${2 * V0} mL en 2 min. La recta violeta, a ${v.T} °C con ácido de ${f(v.c, 1)} mol/L: ${f(k, 1)} mL por minuto.` });
  };
  // La Predice: 2 g de mármol en trozo y en polvo, en ácido de sobra. CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O.
  const P3 = { m: 2, Mc: 100, Mco2: 44 };
  P3.n = P3.m / P3.Mc; P3.co2 = red(P3.n * P3.Mco2);
  const co2 = tau => x => P3.co2 * (1 - Math.exp(-x / tau));
  const gasMarmol = (corte = 1) => ({
    x: { min: 0, max: 20, paso: 5, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 1, paso: 0.2, nombre: 'CO₂', unidad: 'g', decimales: 1 },
    curvas: [{ puntos: muestra(co2(0.8), 0, 20, 60), rotulo: 'polvo', en: [3.6, 0.66], desde: corte }, { puntos: muestra(co2(4), 0, 20, 60), discontinua: true, rotulo: 'trozo', en: [9, 0.6], desde: corte - 1 }],
    ajustado: true,
    alt: `Masa de CO₂ que sale contra el tiempo: el polvo llega rápido a ${f(P3.co2, 2)} g; el trozo sube más despacio y llega a los mismos ${f(P3.co2, 2)} g.`,
  });

  // Ejemplos de la idea 3. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: E, C, A, D, B.
  const EJEMPLOS_FA = (() => {
    const E = [];
    { const x = MC.regla10(10, 2).valor;
      E.push({ nivel: 1, titulo: 'Diez grados más', enunciado: 'Una reacción va el doble de rápido por cada 10 °C. ¿Cuántas veces más rápida va a 30 °C que a 20 °C?', datos: dat(D.reg(2)),
        solucion: [{ texto: 'Es un solo salto de 10 °C.', ecuacion: [`${fS(x)} veces`] }], respuesta: [`${fS(x)} veces`] }); }
    E.push({ nivel: 1, titulo: 'Ácido más concentrado', enunciado: 'El mármol burbujea más rápido en ácido de 2 mol/L que en ácido de 1 mol/L. ¿Por qué?', datos: dat('Concentración: partículas de soluto en cada litro'),
      solucion: [{ texto: 'Con el doble de partículas de ácido en cada litro hay más choques con el mármol en cada segundo, y más choques eficaces.' }], respuesta: ['Más partículas por litro: más choques'] });
    E.push({ nivel: 1, titulo: 'La pastilla molida', enunciado: 'Una pastilla efervescente entera y otra igual, molida, se echan en dos vasos de agua. ¿Cuál termina antes de burbujear?', datos: dat('Solo reacciona lo que toca el agua'),
      solucion: [{ texto: 'La molida expone mucha más superficie: el agua toca más pastilla a la vez y la reacción va más rápido.' }], respuesta: ['La molida'] });
    { const x = MC.regla10(30, 2).valor;
      E.push({ nivel: 1, titulo: 'Tres saltos', enunciado: 'Una reacción va el doble de rápido por cada 10 °C. ¿Cuántas veces más rápida va a 50 °C que a 20 °C?', datos: dat(D.reg(2)),
        solucion: [{ texto: 'Son tres saltos de 10 °C, y cada uno duplica lo que ya había.', ecuacion: [`2 · 2 · 2 = ${fS(x)}`] }], respuesta: [`${fS(x)} veces`] }); }
    E.push({ nivel: 1, titulo: 'La refrigeradora', enunciado: '¿Por qué la comida se malogra más despacio en la refrigeradora?', datos: dat('Malograrse: reacciones químicas y de los microbios'),
      solucion: [{ texto: 'En el frío, menos choques tienen la energía suficiente: las reacciones que malogran la comida van más lentas.' }], respuesta: ['El frío hace más lentas las reacciones'] });
    { const t0 = 40, x = t0 / MC.regla10(20, 2).valor;
      E.push({ nivel: 2, titulo: 'Más caliente, menos tiempo', enunciado: `A 25 °C, una reacción termina en ${t0} min. Su velocidad se duplica por cada 10 °C. ¿Cuánto tarda a 45 °C?`, datos: dat(D.reg(2), D.tiempo),
        solucion: [{ texto: 'Son dos saltos: la velocidad se multiplica por 4.', ecuacion: [`2 · 2 = 4;   ${t0} / 4 = `, minT(x)] }], respuesta: [minT(x)] }); }
    { const t0 = 5, x = t0 * MC.regla10(20, 2).valor;
      E.push({ nivel: 2, titulo: 'Más frío, más tiempo', enunciado: `A 30 °C, una reacción termina en ${t0} min. Su velocidad se duplica por cada 10 °C. ¿Cuánto tarda a 10 °C?`, datos: dat(D.reg(2), D.tiempo),
        solucion: [{ texto: 'Al enfriar 20 °C, la velocidad se divide entre 4: tarda 4 veces más.', ecuacion: [`${t0} · 4 = `, minT(x)] }], respuesta: [minT(x)] }); }
    { const L = 2, l = 1, a1 = 6 * L * L, a2 = (L / l) ** 3 * 6 * l * l;
      E.push({ nivel: 2, titulo: 'Un cubo cortado', enunciado: `Un cubo de mármol de ${L} cm de arista se corta en cubitos de ${l} cm. ¿Cuántas veces crece la superficie que toca el ácido?`, datos: dat(D.cubo),
        solucion: [{ texto: 'Entero: 6 caras de 4 cm².', ecuacion: [`6 · 2² = ${a1} cm²`] }, { texto: 'Cortado: 8 cubitos de 6 caras de 1 cm².', ecuacion: [`8 · 6 · 1² = ${a2} cm²`] }, { texto: `Crece ${a2 / a1} veces.` }],
        respuesta: [`${a2 / a1} veces`] }); }
    { const x = MC.regla10(20, 3).valor;
      E.push({ nivel: 2, titulo: 'Por tres', enunciado: 'Una reacción triplica su velocidad por cada 10 °C. ¿Cuántas veces más rápida va a 40 °C que a 20 °C?', datos: dat(D.reg(3)),
        solucion: [{ texto: 'Dos saltos de 10 °C, cada uno por 3.', ecuacion: [`3 · 3 = ${fS(x)}`] }], respuesta: [`${fS(x)} veces`] }); }
    { const m = 5, x = red(m / 100 * 44);
      E.push({ nivel: 2, titulo: 'El mismo gas al final', enunciado: `Se echan ${m} g de mármol, CaCO₃, en ácido de sobra: una vez en trozo y otra en polvo. ¿Cuánto CO₂ sale en cada caso?`, datos: dat('CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O', D.masaM),
        solucion: [{ texto: 'Moles de mármol; cada mol da un mol de CO₂.', ecuacion: [`${m} / 100 = 0,05 mol;   0,05 · 44 = ${fS(x)} g`] }, { texto: 'El polvo lo suelta antes, pero la cantidad es la misma: la fija el mármol que hay.' }],
        respuesta: [`${fS(x)} g de CO₂ en los dos`] }); }
    {
      const x = MC.regla10(30, 2).valor;
      const al = alternativas(x, [{ v: 6, por: 'multiplica 2 por los 3 saltos: {v}' }, { v: 2, por: 'multiplica una sola vez: {v}' },
        { v: 3, por: 'cuenta los saltos: {v}' }, { v: 16, por: 'cuenta 4 temperaturas en vez de 3 saltos: {v}' }], 'E', fveces);
      E.push({ nivel: 3, titulo: 'De 15 a 45 °C', enunciado: 'Una reacción duplica su velocidad por cada 10 °C. ¿Cuántas veces más rápida va a 45 °C que a 15 °C?', datos: dat(D.reg(2)), alternativas: al.alternativas,
        solucion: [{ texto: 'Tres saltos de 10 °C, cada uno duplica.', ecuacion: [`2 · 2 · 2 = ${fS(x)}`] }, al.explica], respuesta: al.respuesta });
    }
    {
      const t0 = 15, F = MC.regla10(30, 2).valor, x = t0 * F;
      const al = alternativas(x, [{ v: red(t0 / F), por: 'divide el tiempo al enfriar: {v}' }, { v: t0 * 6, por: 'multiplica por 2 · 3 en vez de 2³: {v}' },
        { v: t0 * 2, por: 'cuenta un solo salto: {v}' }, { v: t0 * 16, por: 'cuenta cuatro saltos: {v}' }], 'C', fmin, minT);
      E.push({ nivel: 3, titulo: 'Al enfriar', enunciado: `A 60 °C, una reacción termina en ${t0} min. Su velocidad se duplica por cada 10 °C. ¿Cuánto tarda a 30 °C?`, datos: dat(D.reg(2), D.tiempo), alternativas: al.alternativas,
        solucion: [{ texto: 'Al bajar 30 °C, la velocidad se divide entre 8: tarda 8 veces más.', ecuacion: [`${t0} · 8 = `, minT(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const L = 3, l = 1, v0 = 2, k = L / l, x = v0 * k;
      const al = alternativas(x, [{ v: v0 * k ** 3, por: 'multiplica por los 27 cubitos: {v}' }, { v: v0 * k ** 2, por: 'multiplica por 9, lo que crece una cara: {v}' },
        { v: v0, por: 'cree que la misma masa da la misma velocidad: {v}' }, { v: red(v0 / k), por: 'divide entre 3 en vez de multiplicar: {v}' }], 'A', x => `${fS(x)} mL/min`, x => Vf(`${fS(x)} mL/min`));
      E.push({ nivel: 3, titulo: 'El cubo en cubitos', enunciado: `Un cubo de mármol de ${L} cm de arista suelta al inicio ${v0} mL/min de gas en ácido de sobra. Otro igual se corta en cubitos de ${l} cm. ¿Cuánto gas suelta al inicio?`,
        datos: dat(D.cubo, D.sup), alternativas: al.alternativas,
        solucion: [{ texto: 'La superficie del cubo entero y la de los 27 cubitos: crece el triple, y la velocidad también.', ecuacion: [`6 · 3² = 54 cm²;   27 · 6 · 1² = 162 cm²;   ${v0} · 3 = ${fS(x)} mL/min`] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFF', [{ v: 'VVF', por: 'cree que el polvo da más producto' }, { v: 'VFV', por: 'cree que el calor baja la barrera' },
        { v: 'FFF', por: 'cree que calentar frena una reacción exotérmica' }, { v: 'VVV', por: 'cree que el polvo da más producto y que el calor baja la barrera' }], 'D', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. Calentar acelera también una reacción exotérmica. II. El mármol en polvo da más gas que el mismo mármol en trozo. III. Calentar baja la energía de activación. ¿Cuál es la secuencia correcta?',
        datos: dat(D.ea, 'Al calentar, las partículas se mueven más rápido y más choques superan la barrera'), alternativas: al.alternativas,
        solucion: [{ texto: 'I es verdadera: al calentar, más choques superan la barrera, también en una exotérmica. II es falsa: con la misma masa sale el mismo gas, solo que antes. III es falsa: la barrera no cambia; cambia cuántos choques la superan.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Calentar el ácido', 'Diluir el ácido con agua', 'Moler el mármol', 'Usar ácido más concentrado', 'Cortar el mármol en trozos'];
      E.push({ nivel: 3, titulo: 'Lo que frena', enunciado: 'Un trozo de mármol burbujea en ácido. ¿Cuál de estos cambios hace que burbujee más despacio?', datos: dat('Concentración: partículas de soluto en cada litro'), alternativas: ops,
        solucion: [{ texto: 'Diluir baja la concentración del ácido: hay menos partículas por litro y menos choques.' },
          { texto: ['La ', letra('A'), ' acelera: más choques superan la barrera; la ', letra('C'), ' y la ', letra('E'), ' dan más superficie, y la ', letra('D'), ' da más choques.'] }],
        respuesta: [letra('B'), ', diluir el ácido con agua'] });
    }
    return E;
  })();

  const factores = {
    id: 'factores-velocidad',
    titulo: 'Qué acelera una reacción',
    pregunta: '¿Por qué una reacción va más rápido al calentarla?',
    temas: ['Factores que afectan la velocidad'],
    pieza: 'ejes',
    aprendizaje: 'Más concentración o más superficie dan más choques; más temperatura, más choques que superan Eₐ. Ninguno cambia cuánto producto se forma.',
    actividad: 'Cambiar la temperatura y el ácido de un trozo de mármol y medir su gas.',
    // Lee: el mármol y el ácido, el gas que sale y los tres factores con choques. No compara trozo y polvo al final (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Mármol en ácido', texto: 'En el laboratorio, el mármol, que es carbonato de calcio, burbujea en ácido clorhídrico: suelta dióxido de carbono. Se mide cuántos mililitros de gas salen en cada minuto.',
          pieza: 'quim-cinetica', dibujo: OBJ('marmol', 'Mármol en trozo y en polvo'), ecuacion: ['CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O'] },
        { titulo: 'Más choques', texto: 'Una reacción va más rápido si hay más choques eficaces en cada segundo. Un ácido más concentrado tiene más partículas por litro, y por eso choca más con el mármol.' },
        { titulo: 'La temperatura', texto: ['Al subir la temperatura, ', T_, ', las partículas se mueven más rápido: chocan más, y muchos más choques tienen la energía para superar la barrera, la energía de activación.'] },
        { titulo: 'Qué mirar', texto: ['En el juego, la recta violeta es el gas que sale: más empinada, más velocidad. Cambia la temperatura y la concentración del ácido, ', Co('[HCl]'), ', y compárala con la recta punteada.'] },
      ],
    },
    ejemplos: EJEMPLOS_FA,
    juega: {
      consigna: 'Un trozo de mármol en ácido suelta gas. Cambia la temperatura y el ácido, y mira cómo se empina la recta violeta.',
      mision: { texto: 'Haz que el gas salga 4 veces más rápido que en la recta punteada.', logrado: v => Math.abs(factor3(v) - 4) < 1e-9,
        bien: 'Listo: 4 veces más gas en cada minuto. ¿Hay otra forma de lograrlo?' },
      voz: 'Mira qué tan empinada sale la recta.',
      leyenda: [{ s: T_, t: 'temperatura del ácido, en °C' }, { s: Co('[HCl]'), t: 'concentración del ácido, en mol/L' }, { s: 'gas', t: 'volumen de gas que sale, en mL' }, { s: v_, t: 'velocidad: lo empinado de la recta violeta' }],
      controles: [
        { id: 'T', etiqueta: 'T', color: 'c-h', min: 10, max: 40, paso: 5, inicio: 20, unidad: '°C', decimales: 0 },
        { id: 'c', etiqueta: '[HCl]', color: 'c-o', min: 0.5, max: 2, paso: 0.5, inicio: 1, unidad: 'mol/L', decimales: 1 },
      ],
      dibujo: v => ({ datos: gasJuego(v), estado: {} }),
      lectura: v => [v_, ` = ${f(V0 * factor3(v), 1)} mL/min: ${veces(factor3(v))} la punteada`],
      minimo: 3,
    },
    predice: {
      pregunta: `Se echan ${P3.m} g de mármol en trozo en un vaso, y ${P3.m} g de mármol en polvo en otro, los dos con ácido de sobra. ¿Qué pasa?`,
      datos: [`Mármol: ${P3.m} g en cada vaso`, 'Ácido: de sobra en los dos'],
      voz: 'Piensa en qué tan rápido y en cuánto, por separado.',
      opciones: [
        { id: 'c', texto: 'El polvo burbujea más rápido, y al final los dos sueltan el mismo gas', correcta: true },
        { id: 'mas', texto: 'El polvo suelta más gas en total', error: 'C-E02', siFuera: 'Bien que el polvo va más rápido: toca más ácido a la vez. Pero el gas que sale lo fija el mármol que hay, y en los dos vasos hay la misma masa.' },
        { id: 'igual', texto: 'Igual de rápido: es la misma masa de mármol', error: 'QM-MASA', siFuera: 'Bien que la masa es la misma, y por eso el gas al final también. Pero el polvo expone mucha más superficie: hay más choques en cada segundo.' },
        { id: 'trozo', texto: 'El trozo suelta más gas, porque dura más', error: 'CI1', siFuera: 'Es cierto que el trozo tarda más. Pero durar más no es dar más: los dos sueltan el gas que permite su mármol, uno antes y otro después.' },
      ],
      dibujo: OBJ('marmol', 'Dos gramos en trozo y dos en polvo', { quieto: true }),
      revelar: { pieza: 'ejes', datos: gasMarmol(1), estado: { corte: 2 } },
      coincide: `Coincide: el polvo llega antes, pero los dos sueltan ${f(P3.co2, 2)} g de CO₂.`,
      noCoincide: `Los dos sueltan ${f(P3.co2, 2)} g de CO₂: el polvo antes, el trozo después. La cantidad la fija el mármol.`,
    },
    mira: {
      haz: ['Muele el mármol', 'Compara el gas total', 'Calienta el ácido', 'Cuenta los saltos de 10 °C', 'Ponle nombre al factor'],
      datos: gasMarmol(2),
      voz: 'Tres factores y una cantidad que no cambia.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Ahora se mide la masa de CO₂, en gramos. Más concentración: con más partículas de ácido por litro hay más choques con el mármol en cada segundo.' },
        { estado: { corte: 2 }, texto: 'Más superficie: el polvo deja que el ácido toque mucho más mármol a la vez. Su curva sube más empinada.' },
        { estado: { corte: 3 }, texto: `Pero los dos llegan a la misma altura. Las masas molares son ${P3.Mc} g/mol para el CaCO₃ y ${P3.Mco2} g/mol para el CO₂, y cada mol de CaCO₃ da un mol de CO₂.`,
          ecuacion: [`${P3.m} / ${P3.Mc} = ${f(P3.n, 2)} mol;   ${f(P3.n, 2)} · ${P3.Mco2} = ${f(P3.co2, 2)} g de CO₂`] },
        { estado: { corte: 3 }, texto: 'Más temperatura: las partículas chocan más y con más energía. La energía de activación no cambia; cambia cuántos choques la superan.' },
        { estado: { corte: 3 }, texto: 'En el juego, la velocidad se duplicaba por cada 10 °C: de 20 a 40 °C son dos saltos.',
          ecuacion: ['2 · 2 = 4 veces'] },
        { estado: { corte: 3 }, texto: 'Ese factor por cada 10 °C se llama q, y aquí vale 2. Es un dato de esa reacción, no una ley general, y es una aproximación: sirve en un rango corto de temperaturas.' },
      ],
    },
    regla: {
      texto: 'Una reacción va más rápido con más concentración, más superficie de contacto o más temperatura. Las dos primeras dan más choques; la temperatura, además, hace que más choques superen la energía de activación. Ninguno cambia cuánto producto se forma: eso lo fija la cantidad de reactivo. Multiplicar la velocidad por q en cada salto de 10 °C es una aproximación.',
      ecuacion: ['factor de ', v_, ' = ', { sup: ['q', ['Δ', T_, '/10']] }],
      condicion: 'el problema da q, lo que se multiplica la velocidad por cada 10 °C, y la temperatura cambia poco: es una aproximación, y q cambia de una reacción a otra.',
      voz: 'Más choques, y más choques con energía.',
      dibujo: { pieza: 'ejes', datos: gasJuego({ T: 40, c: 1 }), estado: {} },
    },
    mundo: {
      hecho: 'Una barrita luminosa dura más en el congelador',
      parrafos: [
        'Una barrita luminosa, de las que se usan en las fiestas, brilla gracias a una reacción química. Al doblarla, se rompe una cápsula de vidrio que lleva dentro y se juntan dos líquidos: la energía de su reacción sale como luz.',
        'En agua caliente brilla más fuerte y se apaga antes. En el congelador brilla poco, pero puede durar hasta el día siguiente. El calor acelera la reacción: más choques superan su energía de activación.',
      ],
      pregunta: {
        texto: '¿Por qué la barrita del congelador dura más?',
        opciones: [
          { id: 'c', texto: 'Su reacción va más lenta y gasta los líquidos más despacio', correcta: true },
          { id: 'barrera', texto: 'El frío sube su energía de activación', error: 'CI4', siFuera: 'Bien que la barrera tiene que ver. Pero el frío no la cambia: cambia cuántos choques la superan, y en el frío son menos.' },
          { id: 'mas', texto: 'En el frío se forma más luz en total', error: 'C-E02', siFuera: 'Bien que el frío cambia la reacción. Pero la hace más lenta, no más grande: la luz sale más despacio y por más tiempo.' },
        ],
        porque: 'En el frío, menos choques superan la energía de activación: la reacción va lenta, gasta sus líquidos despacio y la luz dura más, aunque brilla menos.',
      },
      fuente: 'American Chemical Society, revista ChemMatters: las barritas luminosas y el efecto de la temperatura.',
    },
    resuelve: { generar: s => resolverDesde(['regla-10', 'tiempo-10', 'superficie'], s) },
    ahoraTu: { voz: 'Primero mira qué cambia; después, cuántas veces.', generar: s => desdeGenerador(['regla-10', 'tiempo-10', 'superficie'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 4: catalizador y mecanismo (otra Predice: ΔH con catalizador) ----------
  // Objeto: el frasco de agua oxigenada y la espuma (quim-cinetica). Juego: las dos etapas del agua oxigenada con yoduro;
  // el alumno elige qué especie seguir y las etapas aparecen una tras otra (el control de etapas se anima solo). Cambia:
  // la especie que se sigue y cuántas etapas se ven · Permanece: el mecanismo · Debe verse: el I⁻ entra y vuelve a salir;
  // el IO⁻ sale y se gasta. Se reserva: el perfil con catalizador (la Predice). Errores: CI7, QM-SIGNO, QM-DH, QM-CAT-INT.
  const suave = nudos => x => {
    if (x <= nudos[0][0]) return nudos[0][1];
    for (let i = 1; i < nudos.length; i++) {
      const [x0, y0] = nudos[i - 1], [x1, y1] = nudos[i];
      if (x <= x1) return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * (x - x0) / (x1 - x0))) / 2;
    }
    return nudos[nudos.length - 1][1];
  };
  const ET4 = [{ r: { 'H₂O₂': 1, 'I⁻': 1 }, p: { 'H₂O': 1, 'IO⁻': 1 } }, { r: { 'H₂O₂': 1, 'IO⁻': 1 }, p: { 'H₂O': 1, 'O₂': 1, 'I⁻': 1 } }];
  const M4 = MC.mecanismo(ET4);
  const ladoTxt = o => Object.entries(o).map(([s, c]) => `${c > 1 ? `${c} ` : ''}${s}`).join(' + ');
  const etTxt = e => `${ladoTxt(e.r)} → ${ladoTxt(e.p)}`;
  const GLOBAL4 = '2 H₂O₂ → 2 H₂O + O₂';
  const ESPECIES4 = ['H₂O₂', 'I⁻', 'IO⁻', 'H₂O', 'O₂'];
  const verEtapas = h => Math.max(1, Math.min(2, Math.round(h)));
  const papel4 = (s, h) => ET4.slice(0, verEtapas(h)).map((e, k) => [s in e.r ? `entra en la ${k + 1}` : null, s in e.p ? `sale en la ${k + 1}` : null]).flat().filter(Boolean);
  const etapasJuego = v => {
    const h = verEtapas(v.h);
    return QC({ vista: 'etapas', etapas: ET4.map(etTxt), hasta: h, global: GLOBAL4, sigue: v.s,
      alt: `Mecanismo del agua oxigenada con yoduro. Se ven ${h === 1 ? 'la etapa 1' : 'las dos etapas y la ecuación global'}; se sigue a ${v.s}: ${papel4(v.s, h).join(' y ') || 'no aparece'}.` });
  };
  // La Predice: sin catalizador, reactivos a 60, cima a 160 y productos a 20 kJ/mol; con catalizador, la cima más alta baja a 110.
  const P4 = { R: 60, C: 160, P: 20, Cc: 110, I: 50, C2: 95 };
  const p4 = MC.perfil({ Ea: P4.C - P4.R, dH: P4.P - P4.R, EaCat: P4.Cc - P4.R });
  P4.dH = p4.dHCat; P4.eaCat = p4.EaCat; P4.baja = p4.baja;
  const d4 = MC.perfilDosEtapas({ R: P4.R, TS1: P4.Cc, I: P4.I, TS2: P4.C2, P: P4.P });
  const curvaCat = (extra = {}) => Object.assign({ puntos: muestra(suave([[0, P4.R], [2, P4.R], [3.2, P4.Cc], [4.5, P4.I], [5.8, P4.C2], [7, P4.P], [14, P4.P]]), 0, 14, 112), discontinua: true, rotulo: 'con catalizador', en: [13.6, 46] }, extra);
  function perfilCat(o = {}) {
    const d = perfil(P4.R, P4.C, P4.P, { ea: o.ea, dh: o.dh, alt: o.alt });
    if (o.cat) d.curvas.push(curvaCat({ desde: o.cat }));
    if (o.valle) d.puntos.push({ x: 4.5, y: P4.I, desde: o.valle });
    return d;
  }

  // Ejemplos de la idea 4. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: D, B, E, A, C.
  const EJEMPLOS_CM = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Cuánto baja la barrera', enunciado: 'Una reacción tiene Eₐ = 120 kJ/mol. Con un catalizador, su Eₐ es 70 kJ/mol. ¿Cuánto baja la barrera?', datos: dat(D.cat),
      solucion: [{ texto: 'Se restan las dos barreras.', ecuacion: ['120 − 70 = ', kJ(50)] }], respuesta: [kJ(50)] });
    E.push({ nivel: 1, titulo: 'El calor de reacción', enunciado: 'Una reacción tiene ΔH = −60 kJ/mol. Se le agrega un catalizador. ¿Cuánto vale ahora ΔH?', datos: dat(D.cat, D.dH),
      solucion: [{ texto: 'El catalizador baja la cima, pero los reactivos y los productos quedan donde estaban: ΔH no cambia.' }], respuesta: [dH_, ' = ', kJ(-60)] });
    E.push({ nivel: 1, titulo: 'Al final de la reacción', enunciado: 'Una reacción usa un catalizador. Cuando termina, ¿cuánto catalizador queda?', datos: dat('Catalizador: una sustancia que acelera la reacción abriendo otro camino, de menor energía de activación'),
      solucion: [{ texto: 'El catalizador entra en una etapa y vuelve a salir en otra: al final queda la misma cantidad que se puso.' }], respuesta: ['La misma cantidad del inicio'] });
    E.push({ nivel: 1, titulo: 'El flúor suelto', enunciado: 'Un mecanismo tiene dos etapas. Etapa 1: NO₂ + F₂ → NO₂F + F. Etapa 2: F + NO₂ → NO₂F. ¿Qué papel cumple el F?', datos: dat(D.mec),
      solucion: [{ texto: 'El F sale en la etapa 1 y se gasta en la etapa 2: no aparece en la ecuación global. Es un intermediario.' }], respuesta: ['Intermediario'] });
    E.push({ nivel: 1, titulo: 'Cuál etapa manda', enunciado: 'Un mecanismo tiene dos etapas. La barrera de la etapa 1 es 40 kJ/mol y la de la etapa 2, 90 kJ/mol, cada una medida desde donde empieza. ¿Cuál es la etapa lenta?', datos: dat(D.lenta),
      solucion: [{ texto: 'La de mayor barrera: pocos choques la superan, y la reacción entera va a su ritmo.' }], respuesta: ['La etapa 2'] });
    E.push({ nivel: 2, titulo: 'Desde el perfil', enunciado: 'En un perfil, los reactivos están a 30 kJ/mol. Sin catalizador, la cima está a 150; con catalizador, a 90. ¿Cuál es la energía de activación con catalizador?', datos: dat(D.cat, D.ea),
      figura: { pieza: 'ejes', datos: (() => { const d = perfil(30, 150, 0, { alt: 'Perfil: reactivos a 30 kJ/mol, cima a 150 sin catalizador y a 90 con catalizador, productos a 0.' }); d.curvas.push({ puntos: muestra(formaPerfil(30, 90, 0), 0, 14, 84), discontinua: true, rotulo: 'con catalizador', en: [7.6, 94] }); d.puntos.push({ x: 4.5, y: 90, rotulo: '90' }); return d; })(), estado: {} },
      solucion: [{ texto: 'Desde los reactivos hasta la cima nueva.', ecuacion: ['90 − 30 = ', kJ(60)] }], respuesta: [Ea_, ' = ', kJ(60)] });
    E.push({ nivel: 2, titulo: 'El bromuro', enunciado: 'Etapa 1: H₂O₂ + Br⁻ → H₂O + BrO⁻. Etapa 2: H₂O₂ + BrO⁻ → H₂O + O₂ + Br⁻. ¿Cuál es el catalizador y cuál el intermediario?', datos: dat(D.mec),
      solucion: [{ texto: 'El Br⁻ entra en la etapa 1 y vuelve a salir en la 2: es el catalizador. El BrO⁻ sale en la 1 y se gasta en la 2: es el intermediario.' }], respuesta: ['Catalizador: Br⁻. Intermediario: BrO⁻'] });
    E.push({ nivel: 2, titulo: 'La ecuación global', enunciado: 'Etapa 1: O₃ → O₂ + O. Etapa 2: O + O₃ → 2 O₂. ¿Cuál es la ecuación global?', datos: dat(D.mec),
      solucion: [{ texto: 'Se suman las dos etapas y se tacha el O, que sale en la 1 y se gasta en la 2. Quedan 2 O₃ a la izquierda y 3 O₂ a la derecha.', ecuacion: ['2 O₃ → 3 O₂'] }], respuesta: ['2 O₃ → 3 O₂'] });
    { const d = MC.perfilDosEtapas({ R: 20, TS1: 90, I: 40, TS2: 100, P: 10 });
      E.push({ nivel: 2, titulo: 'La cima más alta engaña', enunciado: 'Un perfil de dos etapas tiene reactivos a 20, primera cima a 90, valle a 40, segunda cima a 100 y productos a 10 kJ/mol. ¿Cuál es la etapa lenta?', datos: dat(D.lenta),
        solucion: [{ texto: 'Cada barrera desde donde empieza su etapa: la 1 desde los reactivos y la 2 desde el valle.', ecuacion: [`90 − 20 = ${d.Ea1};   100 − 40 = ${d.Ea2}`] }, { texto: 'La etapa 1 tiene la barrera mayor, aunque su cima es la más baja.' }],
        respuesta: [`La etapa 1, con ${d.Ea1} kJ/mol`] }); }
    { const p = MC.perfil({ Ea: 80, dH: -30, EaCat: 50 });
      E.push({ nivel: 2, titulo: 'La vuelta con catalizador', enunciado: 'Con un catalizador, una reacción tiene Eₐ = 50 kJ/mol. Su ΔH es −30 kJ/mol. ¿Cuál es la energía de activación inversa con catalizador?', datos: dat(D.cat, D.inv),
        solucion: [{ texto: 'La vuelta sube desde los productos, 30 kJ/mol más abajo, hasta la misma cima nueva.', ecuacion: ['50 + 30 = ', kJ(p.EaVueltaCat)] }], respuesta: ['Eₐ inversa = ', kJ(p.EaVueltaCat)] }); }
    {
      const R = 40, C = 170, P = 10, baja = 60, Cc = C - baja, x = MC.perfil({ Ea: C - R, dH: P - R, EaCat: Cc - R }).EaCat;
      const al = alternativas(x, [{ v: C - R, por: 'da la barrera sin catalizador: {v}' }, { v: baja, por: 'da lo que baja la cima: {v}' },
        { v: Cc, por: 'mide la cima nueva desde cero: {v}' }, { v: Cc - P, por: 'mide desde los productos: {v}' }], 'D', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La barrera con catalizador', enunciado: `Sin catalizador, los reactivos están a ${R}, la cima a ${C} y los productos a ${P} kJ/mol. Un catalizador baja la cima en ${baja} kJ/mol. ¿Cuál es la energía de activación con catalizador?`,
        datos: dat(D.cat, D.ea), alternativas: al.alternativas,
        solucion: [{ texto: 'Primero la cima nueva.', ecuacion: [`${C} − ${baja} = ${Cc}`] }, { texto: 'Después, la barrera desde los reactivos.', ecuacion: [`${Cc} − ${R} = `, kJ(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Intermediario', [{ v: 'Catalizador', por: 'confunde al que sale primero con el que entra primero' },
        { v: 'Reactivo', por: 'cree que se gasta en la reacción global' }, { v: 'Producto', por: 'cree que queda al final' }, { v: 'Complejo activado', por: 'lo confunde con la cima del perfil, que no se puede guardar' }], 'B', x => x);
      E.push({ nivel: 3, titulo: 'El cloro suelto', enunciado: 'Un mecanismo tiene dos etapas. Etapa 1: Cl₂ → 2 Cl. Etapa 2: 2 Cl + 2 NO → 2 NOCl. ¿Qué papel cumple el Cl?', datos: dat(D.mec), alternativas: al.alternativas,
        solucion: [{ texto: 'El Cl sale en la etapa 1 y se gasta en la etapa 2: no queda en la ecuación global, Cl₂ + 2 NO → 2 NOCl.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const d = MC.perfilDosEtapas({ R: 10, TS1: 80, I: 50, TS2: 130, P: 0 }), x = d.EaLenta;
      const al = alternativas(x, [{ v: 130, por: 'mide la cima desde cero: {v}' }, { v: 130 - 10, por: 'mide la segunda cima desde los reactivos: {v}' },
        { v: d.Ea1, por: 'elige la etapa 1: {v}' }, { v: d.Ea1 + d.Ea2, por: 'suma las dos barreras: {v}' }], 'E', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'La barrera de la etapa lenta', enunciado: 'Un perfil de dos etapas tiene reactivos a 10, primera cima a 80, valle a 50, segunda cima a 130 y productos a 0 kJ/mol. ¿Cuál es la energía de activación de la etapa lenta?',
        datos: dat(D.lenta), alternativas: al.alternativas,
        solucion: [{ texto: 'Cada barrera desde donde empieza su etapa.', ecuacion: [`80 − 10 = ${d.Ea1};   130 − 50 = ${d.Ea2}`] }, { texto: 'La etapa 2 tiene la mayor: es la lenta.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('FVF', [{ v: 'VVF', por: 'cree que el catalizador cambia ΔH' }, { v: 'FVV', por: 'cree que el intermediario queda en la ecuación global' },
        { v: 'FFF', por: 'cree que el catalizador se gasta' }, { v: 'VFV', por: 'cree que el catalizador cambia ΔH, se gasta y deja al intermediario en la global' }], 'A', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. Un catalizador cambia el ΔH de la reacción. II. El catalizador se recupera al final. III. El intermediario aparece en la ecuación global. ¿Cuál es la secuencia correcta?',
        datos: dat(D.cat, D.mec), alternativas: al.alternativas,
        solucion: [{ texto: 'I es falsa: baja la cima, no los extremos. II es verdadera: vuelve a salir en otra etapa. III es falsa: el intermediario se tacha al sumar las etapas.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const R = 70, P = 20, Cc = 130, x = MC.perfil({ Ea: 110, dH: P - R, EaCat: Cc - R }).dHCat;
      const al = alternativas(x, [{ v: -x, por: 'cambia el signo: {v}' }, { v: P - Cc, por: 'mide desde la cima nueva: {v}' },
        { v: Cc - R, por: 'da la barrera con catalizador: {v}' }, { v: P, por: 'da la energía de los productos: {v}' }], 'C', fkJ, kJ);
      E.push({ nivel: 3, titulo: 'ΔH con catalizador', enunciado: `Con catalizador, los reactivos de una reacción están a ${R}, la cima a ${Cc} y los productos a ${P} kJ/mol. ¿Cuánto vale ΔH?`, datos: dat(D.cat, D.dH), alternativas: al.alternativas,
        solucion: [{ texto: 'Productos menos reactivos; la cima no entra.', ecuacion: [dH_, ` = ${P} − ${R} = `, kJ(x)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const catalizador = {
    id: 'catalizador-mecanismo',
    titulo: 'Catalizadores y mecanismos',
    pregunta: '¿Cómo acelera una reacción algo que no se gasta?',
    temas: ['Catalizadores y mecanismos de reacción'],
    pieza: 'ejes',
    aprendizaje: 'Un catalizador abre un camino de menor Eₐ y vuelve a salir al final; ΔH no cambia. La etapa de mayor barrera fija la velocidad.',
    actividad: 'Seguir una especie por las dos etapas del agua oxigenada con yoduro.',
    // Lee: el agua oxigenada, la espuma en el laboratorio, mecanismo y etapa. No dice qué hace el catalizador con ΔH (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El agua oxigenada', texto: 'El agua oxigenada, H₂O₂, se descompone sola en agua y oxígeno, pero tan despacio que dura meses en su frasco oscuro. En el laboratorio, unas gotas de yoduro de potasio la hacen espumar en segundos.',
          pieza: 'quim-cinetica', dibujo: OBJ('frasco', 'Agua oxigenada y espuma'), ecuacion: [GLOBAL4] },
        { titulo: 'Mecanismo', texto: 'Muchas reacciones no ocurren de un solo golpe, sino en etapas. Cada etapa es un choque real entre partículas, y la lista de etapas se llama mecanismo. Al sumar las etapas sale la ecuación global.' },
        { titulo: 'Qué mirar', texto: 'En el juego están las dos etapas del agua oxigenada con yoduro, I⁻. En la primera se forma el ion hipoyodito, IO⁻. Elige una especie y síguela: el juego marca dónde entra, porque se gasta, y dónde sale, porque se forma.' },
      ],
    },
    ejemplos: EJEMPLOS_CM,
    juega: {
      consigna: 'Elige una especie y síguela por las dos etapas: mira en cuál entra y en cuál sale.',
      mision: { texto: 'Busca la especie que entra en una etapa y vuelve a salir en la otra.', logrado: v => v.s === 'I⁻' && verEtapas(v.h) === 2,
        bien: 'Listo: el I⁻ entra en la etapa 1 y vuelve a salir en la 2.' },
      voz: 'Sigue una especie por las dos etapas.',
      leyenda: [{ s: 'entra', t: 'la especie se gasta en esa etapa' }, { s: 'sale', t: 'la especie se forma en esa etapa' }, { s: 'Global', t: 'la suma de las dos etapas' }],
      pieza: 'quim-cinetica',
      controles: [
        { id: 's', etiqueta: 'Seguir a', opciones: ESPECIES4.map(x => ({ valor: x, texto: x })) },
        { id: 'h', etiqueta: 'Etapas', min: 1, max: 2, paso: 1, inicio: 2, decimales: 0 }, // sin automático: arranca con las dos etapas a la vista (lector en frío, 3 dic)
      ],
      dibujo: v => { const q = etapasJuego(v); return { datos: q.datos, estado: q.estado }; },
      lectura: v => [`${v.s}: ${papel4(v.s, v.h).join(' y ') || 'no aparece'}`],
      minimo: 3,
    },
    predice: {
      pregunta: `Sin catalizador, los reactivos están a ${P4.R} kJ/mol, la cima a ${P4.C} y los productos a ${P4.P}. Con un catalizador, la cima más alta baja a ${P4.Cc}. ¿Cuánto vale ΔH con catalizador?`,
      datos: [`Sin catalizador: reactivos, ${P4.R} kJ/mol; cima, ${P4.C}; productos, ${P4.P}`, `Con catalizador: cima más alta, ${P4.Cc} kJ/mol`],
      voz: 'Fíjate qué partes del perfil mueve el catalizador.',
      opciones: [
        { id: 'c', texto: `${f(P4.dH, 0)} kJ/mol, igual que sin catalizador`, correcta: true },
        { id: 'cima', texto: `${f(P4.P - P4.Cc, 0)} kJ/mol`, error: 'CI7', siFuera: `Bien que miras la cima nueva. Pero ΔH no se mide desde la cima: es productos menos reactivos, y esos no se movieron.` },
        { id: 'signo', texto: `+${f(-P4.dH, 0)} kJ/mol`, error: 'QM-SIGNO', siFuera: 'Bien que la diferencia es de 40 kJ/mol. Pero los productos quedan más abajo que los reactivos: ΔH es negativo.' },
        { id: 'ea', texto: `${f(P4.eaCat, 0)} kJ/mol`, error: 'QM-DH', siFuera: `Bien calculada la barrera nueva, ${f(P4.eaCat, 0)} kJ/mol. Pero eso es Eₐ con catalizador; ΔH compara productos y reactivos.` },
      ],
      dibujo: { pieza: 'ejes', datos: perfilCat({ alt: `Perfil sin catalizador: reactivos a ${P4.R} kJ/mol, cima a ${P4.C} y productos a ${P4.P}.` }), estado: {} },
      revelar: { pieza: 'ejes', datos: perfilCat({ cat: 1, dh: 1, alt: `Perfil sin catalizador y, punteado, con catalizador: dos cimas más bajas, la mayor a ${P4.Cc} kJ/mol. Los reactivos y los productos quedan donde estaban: ΔH = ${f(P4.dH, 0)} kJ/mol en los dos.` }), estado: { corte: 1 } },
      coincide: `Coincide: los reactivos siguen a ${P4.R} y los productos a ${P4.P}. ΔH sigue en ${f(P4.dH, 0)} kJ/mol.`,
      noCoincide: `El catalizador solo baja las cimas: los productos siguen a ${P4.P} y los reactivos a ${P4.R}, y ΔH sigue en ${f(P4.dH, 0)} kJ/mol.`,
    },
    mira: {
      haz: ['Busca el valle', 'Mide las dos barreras', 'Compara los dos ΔH', 'Mira la reacción de vuelta'],
      datos: perfilCat({ cat: 1, valle: 2, dh: 4, alt: `Perfil sin catalizador, con una cima a ${P4.C} kJ/mol, y, punteado, el camino con catalizador: dos cimas, a ${P4.Cc} y ${P4.C2}, y un valle a ${P4.I}, el intermediario.` }),
      voz: 'El mismo inicio y el mismo final, por otro camino.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con yoduro, el agua oxigenada va por otro camino, de dos etapas. La línea punteada es ese camino: sus dos cimas quedan más bajas que la de antes.' },
        { estado: { corte: 2 }, texto: 'El valle entre las dos cimas es el intermediario, IO⁻: sale en la etapa 1 y se gasta en la 2. El I⁻ entra en la 1 y vuelve a salir: es el catalizador.' },
        { estado: { corte: 3 }, texto: 'La etapa lenta es la de mayor barrera, cada una medida desde donde empieza. Aquí es la 1, y la reacción entera va a su ritmo.',
          ecuacion: [`etapa 1: ${P4.Cc} − ${P4.R} = ${d4.Ea1};   etapa 2: ${P4.C2} − ${P4.I} = ${d4.Ea2}`] },
        { estado: { corte: 4 }, texto: 'Los reactivos y los productos no se movieron: ΔH es el mismo con catalizador y sin él.', ecuacion: [dH_, ` = ${P4.P} − ${P4.R} = `, kJ(P4.dH)] },
        { estado: { corte: 4 }, texto: 'La cima baja para los dos sentidos: la barrera de vuelta baja tanto como la de ida. Se aceleran las dos, y al final no queda más producto.' },
      ],
    },
    regla: {
      texto: 'Un catalizador abre otro camino, de menor energía de activación, sin mover reactivos ni productos. ΔH no cambia; como acelera igual la ida y la vuelta, no queda más producto. El catalizador entra en una etapa y vuelve a salir; el intermediario sale en una y se gasta en otra. La etapa lenta, la de mayor barrera, fija la velocidad.',
      ecuacion: [sb(Ea_, 'con catalizador'), ' < ', Ea_, SEP, dH_, ' igual'],
      condicion: 'cada barrera se mide desde donde empieza su etapa, y el catalizador no aparece en la ecuación global.',
      voz: 'Otro camino, el mismo inicio y el mismo final.',
      dibujo: { pieza: 'ejes', datos: perfilCat({ cat: 1, dh: 1 }), estado: { corte: 1 } },
    },
    mundo: {
      hecho: 'Un átomo de cloro rompe miles de moléculas de ozono',
      parrafos: [
        'En lo alto de la atmósfera, la capa de ozono, O₃, frena la luz ultravioleta del sol. Algunos gases que se usaban en refrigeradoras y aerosoles suben hasta allí, y la luz les arranca átomos de cloro. Esa misma luz parte algunas moléculas de oxígeno, O₂, en átomos sueltos, O.',
        ['Cada átomo de cloro destruye ozono en dos etapas:', { linea: ['Cl + O₃ → ClO + O₂'] }, { linea: ['ClO + O → Cl + O₂'] }, 'Un solo átomo de cloro puede destruir más de cien mil moléculas de ozono. Por eso, desde 1987, el Protocolo de Montreal fue prohibiendo esos gases.'],
      ],
      pregunta: {
        texto: '¿Por qué un átomo de cloro destruye tantas moléculas de ozono?',
        opciones: [
          { id: 'c', texto: 'Vuelve a salir en la etapa 2: es un catalizador', correcta: true },
          { id: 'int', texto: 'Es un intermediario que se acumula', error: 'QM-CAT-INT', siFuera: 'Bien que el cloro aparece en las dos etapas. Pero entra primero y vuelve a salir: es catalizador. El intermediario es el ClO.' },
          { id: 'mucho', texto: 'Hay mucho cloro en la atmósfera', error: 'C-E13', siFuera: 'Es cierto que importa cuánto cloro sube. Pero aun un solo átomo rompe miles de moléculas, porque no se gasta: vuelve a salir.' },
        ],
        porque: 'El Cl entra en la etapa 1 y sale en la etapa 2, listo para empezar de nuevo: un catalizador no se gasta, y cada átomo repite el ciclo miles de veces.',
      },
      fuente: 'EPA de Estados Unidos, «Basic Ozone Layer Science»: un átomo de cloro puede destruir más de 100 000 moléculas de ozono.',
    },
    resuelve: { generar: s => resolverDesde(['ea-catalizada', 'especie-mecanismo', 'etapa-lenta'], s) },
    ahoraTu: { voz: 'Mira qué entra, qué sale y desde dónde se mide cada barrera.', generar: s => desdeGenerador(['ea-catalizada', 'especie-mecanismo', 'etapa-lenta'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 5: la ley de velocidad (otra Predice: el orden cero) ----------
  // Objeto: la gradilla con tres tubos y un cronómetro (quim-cinetica). Juego: la velocidad inicial de A → productos con
  // la ley escondida v = k·[A]², k = 2 L/(mol·min); el alumno cambia [A] y ve el punto en el plano v–[A], junto al de
  // 0,10 mol/L. Cambia: [A] · Permanece: la temperatura y k · Debe verse: duplicar [A] cuadruplica v. Se reserva: el
  // orden cero (la Predice). Errores: CI9, C-E10, QM-LINEAL.
  const K5 = 2, REF5 = 0.1, v5 = a => red(MC.velocidad({ k: K5, ordenes: { A: 2 } }, { A: a }));
  const ejesV = (extra = {}) => Object.assign({
    x: { min: 0, max: 0.4, paso: 0.1, nombre: '[A]', unidad: 'mol/L', decimales: 2, color: 'o' },
    y: { min: 0, max: 0.35, paso: 0.05, nombre: 'v', unidad: 'mol/(L·min)', decimales: 2, color: 'f' },
    ajustado: true,
  }, extra);
  const juego5 = v => ejesV({
    puntos: [{ x: REF5, y: v5(REF5), rotulo: '0,10 mol/L', abierto: true }, { x: v.a, y: v5(v.a), color: 'f', guias: true }],
    alt: `Velocidad inicial contra concentración. El punto hueco es el de 0,10 mol/L: ${f(v5(REF5), 2)} mol/(L·min). El punto violeta, con ${f(v.a, 2)} mol/L: ${f(v5(v.a), 3)} mol/(L·min).` });
  // La Predice: A + 2 B → C; al duplicar [B] con [A] fija, la velocidad no cambia.
  const ejesB = ver => ({ pieza: 'ejes', datos: {
    x: { min: 0, max: 0.4, paso: 0.1, nombre: '[B]', unidad: 'mol/L', decimales: 2, color: 'o' },
    y: { min: 0, max: 0.04, paso: 0.01, nombre: 'v', unidad: 'mol/(L·min)', decimales: 2, color: 'f' },
    curvas: ver ? [{ puntos: [[0, 0.02], [0.4, 0.02]], color: 'f', discontinua: true, rotulo: 'no cambia', en: [0.3, 0.026] }] : [],
    puntos: [{ x: 0.1, y: 0.02, color: 'f' }, { x: 0.2, y: 0.02, color: 'f' }],
    ajustado: true,
    alt: ver ? 'Velocidad inicial contra la concentración de B: la misma, 0,02 mol/(L·min), con 0,1 y con 0,2 mol/L, y con cualquier otra.' : 'Velocidad inicial contra la concentración de B: dos puntos a la misma altura, 0,02 mol/(L·min), con 0,1 y con 0,2 mol/L.',
  }, estado: {} });
  const P5 = { x: MC.ordenes([{ conc: { B: 0.1 }, v: 0.02 }, { conc: { B: 0.2 }, v: 0.02 }]).ordenes.B };
  // La Mira: tres experimentos de A + 2 B → C.
  const EXP5 = [{ conc: { A: 0.1, B: 0.1 }, v: 0.004 }, { conc: { A: 0.2, B: 0.1 }, v: 0.016 }, { conc: { A: 0.1, B: 0.2 }, v: 0.004 }];
  const O5 = MC.ordenes(EXP5);
  const ordA = O5.ordenes.A, k5 = red(EXP5[0].v / (0.1 ** ordA));
  const miraV = ejesV({
    y: { min: 0, max: 0.02, paso: 0.005, nombre: 'v', unidad: 'mol/(L·min)', decimales: 3, color: 'f' },
    x: { min: 0, max: 0.4, paso: 0.1, nombre: 'concentración', unidad: 'mol/L', decimales: 1, color: 'o' },
    // El eje es la concentración que se duplica en cada experimento; el rótulo dice cuál (lector en frío, 3 dic).
    puntos: [{ x: 0.1, y: 0.004, rotulo: '1', desde: 1 }, { x: 0.2, y: 0.016, color: 'f', rotulo: '2: [A] a 0,2', desde: 2 }, { x: 0.2, y: 0.004, rotulo: '3: [B] a 0,2', desde: 3, abierto: true }],
    alt: 'Tres experimentos, cada uno en la concentración que se duplica: el 1, con 0,1 mol/L de A y de B, va a 0,004 mol/(L·min); el 2, con [A] a 0,2 y [B] a 0,1, a 0,016; el 3, con [B] a 0,2 y [A] a 0,1, sigue en 0,004.' });

  // Ejemplos de la idea 5. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: A, E, C, B, D.
  const EJEMPLOS_OR = (() => {
    const E = [];
    const fac = (ord, fs) => red(MC.factor(ord, fs).valor);
    E.push({ nivel: 1, titulo: 'Orden uno', enunciado: 'Una reacción tiene la ley v = k · [A]. Si [A] se duplica, ¿cuántas veces cambia la velocidad?', datos: dat(D.ley, D.fac),
      solucion: [{ texto: 'Orden 1: la velocidad cambia lo mismo que la concentración.', ecuacion: [`2¹ = ${fac({ A: 1 }, { A: 2 })}`] }], respuesta: [`${fac({ A: 1 }, { A: 2 })} veces`] });
    E.push({ nivel: 1, titulo: 'Orden dos', enunciado: 'Una reacción tiene la ley v = k · [A]². Si [A] se duplica, ¿cuántas veces cambia la velocidad?', datos: dat(D.ley, D.fac),
      solucion: [{ texto: 'Orden 2: el factor de la concentración se eleva al cuadrado.', ecuacion: [`2² = ${fac({ A: 2 }, { A: 2 })}`] }], respuesta: [`${fac({ A: 2 }, { A: 2 })} veces`] });
    E.push({ nivel: 1, titulo: 'Orden total', enunciado: 'Una reacción tiene la ley v = k · [A]² · [B]. ¿Cuál es su orden total?', datos: dat(D.ley2),
      solucion: [{ texto: 'Se suman los órdenes de cada especie.', ecuacion: [`2 + 1 = ${MC.ordenTotal({ A: 2, B: 1 })}`] }], respuesta: [`Orden ${MC.ordenTotal({ A: 2, B: 1 })}`] });
    E.push({ nivel: 1, titulo: 'La que no aparece', enunciado: 'En A + B → C, la ley es v = k · [A]. ¿Qué pasa con la velocidad si se duplica [B]?', datos: dat(D.ley2),
      solucion: [{ texto: 'La B no está en la ley: su orden es cero, y cambiar [B] no cambia la velocidad.' }], respuesta: ['No cambia: orden 0 respecto de B'] });
    E.push({ nivel: 1, titulo: 'El coeficiente no manda', enunciado: 'La reacción 2 NO₂ + F₂ → 2 NO₂F tiene la ley v = k · [NO₂] · [F₂], medida en el laboratorio. ¿Cuál es el orden respecto del NO₂?', datos: dat(D.exp),
      solucion: [{ texto: 'El exponente del NO₂ en la ley es 1. El coeficiente 2 de la ecuación no decide el orden: lo deciden los experimentos.' }], respuesta: ['Orden 1'] });
    E.push({ nivel: 2, titulo: 'Por tres', enunciado: 'Una reacción tiene la ley v = k · [A]². Si [A] se triplica, ¿cuántas veces cambia la velocidad?', datos: dat(D.ley, D.fac),
      solucion: [{ texto: 'El factor 3 se eleva al orden, 2.', ecuacion: [`3² = ${fac({ A: 2 }, { A: 3 })}`] }], respuesta: [`${fac({ A: 2 }, { A: 3 })} veces`] });
    { const x = MC.ordenes([{ conc: { A: 0.1 }, v: 0.02 }, { conc: { A: 0.3 }, v: 0.18 }]).ordenes.A;
      E.push({ nivel: 2, titulo: 'Desde dos experimentos', enunciado: 'Con [A] = 0,1 mol/L, la velocidad inicial es 0,02 mol/(L·min). Con [A] = 0,3 mol/L, es 0,18 mol/(L·min). ¿Cuál es el orden respecto de A?', datos: dat(D.ley, D.fac),
        solucion: [{ texto: 'La concentración se triplicó y la velocidad se multiplicó por 9.', ecuacion: [`0,3 / 0,1 = 3;   0,18 / 0,02 = 9;   3² = 9`] }], respuesta: [`Orden ${x}`] }); }
    { const x = red(0.012 / (0.2 ** 2));
      E.push({ nivel: 2, titulo: 'La constante', enunciado: 'Una reacción tiene la ley v = k · [A]². Con [A] = 0,2 mol/L, v = 0,012 mol/(L·min). ¿Cuánto vale k?', datos: dat(D.ley),
        solucion: [{ texto: 'Se despeja k.', ecuacion: [`k = 0,012 / 0,2² = 0,012 / 0,04 = ${f(x, 1)} L/(mol·min)`] }, { texto: 'La unidad sale igual: mol/(L·min) dividido entre (mol/L) al cuadrado deja L/(mol·min).' }], respuesta: [`k = ${f(x, 1)} L/(mol·min)`] }); }
    { const x = fac({ A: 1, B: 2 }, { A: 2, B: 2 });
      E.push({ nivel: 2, titulo: 'Las dos a la vez', enunciado: 'Una reacción tiene la ley v = k · [A] · [B]². Si [A] y [B] se duplican a la vez, ¿cuántas veces cambia la velocidad?', datos: dat(D.ley2, D.fac),
        solucion: [{ texto: 'Cada factor con su orden, y se multiplican.', ecuacion: [`2¹ · 2² = 2 · 4 = ${x}`] }], respuesta: [`${x} veces`] }); }
    E.push({ nivel: 2, titulo: 'Una etapa elemental', enunciado: 'La etapa elemental NO + O₃ → NO₂ + O₂ es un solo choque entre una molécula de NO y una de O₃. ¿Cuál es su ley de velocidad?', datos: dat(D.elem),
      solucion: [{ texto: 'En una etapa elemental, los órdenes son sus coeficientes: 1 y 1.' }], respuesta: ['v = k · [NO] · [O₃]'] });
    {
      const x = 2;
      const al = alternativas(x, [{ v: 4, por: 'da el factor de la concentración: {v}' }, { v: 16, por: 'da el factor de la velocidad: {v}' },
        { v: 1, por: 'supone que la velocidad crece como la concentración: {v}' }, { v: 3, por: 'suma uno al orden: {v}' }], 'A', x => `Orden ${x}`);
      E.push({ nivel: 3, titulo: 'Cuatro veces más', enunciado: 'Al pasar [A] de 0,05 a 0,20 mol/L, la velocidad inicial pasa de 0,003 a 0,048 mol/(L·min). ¿Cuál es el orden respecto de A?', datos: dat(D.ley, D.fac), alternativas: al.alternativas,
        solucion: [{ texto: 'La concentración se multiplicó por 4 y la velocidad por 16.', ecuacion: ['0,20 / 0,05 = 4;   0,048 / 0,003 = 16'] }, { texto: 'Y 16 es 4 al cuadrado.', ecuacion: ['4² = 16'] }, al.explica], respuesta: al.respuesta });
    }
    {
      const x = fac({ A: 2, B: 1 }, { A: 3, B: 2 });
      const al = alternativas(x, [{ v: 6, por: 'multiplica los factores sin elevarlos: {v}' }, { v: 11, por: 'suma en vez de multiplicar: {v}' },
        { v: 9, por: 'olvida la B: {v}' }, { v: 36, por: 'eleva también el 2 de la B al cuadrado: {v}' }], 'E', fveces);
      E.push({ nivel: 3, titulo: 'Dos factores', enunciado: 'Una reacción tiene la ley v = k · [A]² · [B]. Si [A] se triplica y [B] se duplica, ¿cuántas veces cambia la velocidad?', datos: dat(D.ley2, D.fac), alternativas: al.alternativas,
        solucion: [{ texto: 'Cada factor elevado a su orden.', ecuacion: [`3² · 2¹ = 9 · 2 = ${x}`] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ex = [{ conc: { A: 0.1, B: 0.1 }, v: 0.002 }, { conc: { A: 0.2, B: 0.1 }, v: 0.004 }, { conc: { A: 0.1, B: 0.2 }, v: 0.008 }];
      const oo = MC.ordenes(ex).ordenes;
      const ley = (a, b) => `v = k · ${a === 1 ? '[A]' : `[A]${'⁰¹²³⁴'[a]}`} · ${b === 1 ? '[B]' : `[B]${'⁰¹²³⁴'[b]}`}`;
      const al = alternativas(ley(oo.A, oo.B), [{ v: ley(2, 1), por: 'cruza los órdenes de A y B' }, { v: ley(1, 1), por: 'usa los coeficientes de la ecuación' },
        { v: ley(2, 4), por: 'toma los factores de la velocidad como órdenes' }, { v: ley(1, 3), por: 'suma uno al orden de B' }], 'C', x => x);
      E.push({ nivel: 3, titulo: 'La ley desde una tabla', enunciado: 'En A + B → C, con [A] = [B] = 0,1 mol/L, la velocidad inicial es 0,002 mol/(L·min). Con el doble de A, es 0,004. Con el doble de B, es 0,008. ¿Cuál es la ley de velocidad?',
        datos: dat(D.ley2, D.exp), alternativas: al.alternativas,
        solucion: [{ texto: 'Al duplicar solo [A], la velocidad se duplica: orden 1 en A. Al duplicar solo [B], la velocidad se multiplica por 4: orden 2 en B.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const k = red(0.002 / (0.1 * 0.1 ** 2)), x = red(k * 0.2 * 0.2 ** 2);
      const al = alternativas(x, [{ v: red(0.002 * 2 * 2), por: 'usa orden 1 en B: {v}' }, { v: red(0.002 * 2 + 0.002 * 4), por: 'suma los dos aumentos: {v}' },
        { v: red(0.002 * 2), por: 'duplica solo por la A: {v}' }, { v: red(0.002 * 2 * 2 * 4), por: 'cuenta dos veces el factor de A: {v}' }], 'B', fVm, vmin);
      E.push({ nivel: 3, titulo: 'Con la ley ya hallada', enunciado: 'Una reacción tiene la ley v = k · [A] · [B]². Con [A] = [B] = 0,1 mol/L, v = 0,002 mol/(L·min). ¿Cuál es la velocidad con [A] = [B] = 0,2 mol/L?',
        datos: dat(D.ley2, D.fac), alternativas: al.alternativas,
        solucion: [{ texto: 'La A se duplica, con orden 1, y la B se duplica, con orden 2.', ecuacion: [`0,002 · 2 · 2² = `, vmin(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('FVV', [{ v: 'VVV', por: 'cree que los órdenes salen de los coeficientes' }, { v: 'FFV', por: 'cree que una especie sin efecto no tiene orden' },
        { v: 'FVF', por: 'multiplica por 3 en vez de elevar al cuadrado' }, { v: 'VFF', por: 'cree que los órdenes son los coeficientes y no eleva el factor' }], 'D', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. Los órdenes son los coeficientes de la ecuación global. II. Si duplicar [A] no cambia v, el orden en A es cero. III. Con orden 2, el triple de [A] da 9 veces la velocidad. ¿Qué secuencia es?',
        datos: dat(D.ley, D.exp), alternativas: al.alternativas,
        solucion: [{ texto: 'I es falsa: los órdenes salen de experimentos. II es verdadera: el factor elevado a cero da 1. III es verdadera: 3 al cuadrado es 9.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const orden = {
    id: 'orden-reaccion',
    titulo: 'La ley de velocidad',
    pregunta: '¿Cuánto más rápido va una reacción con el doble de reactivo?',
    temas: ['Leyes de velocidad y orden de reacción'],
    pieza: 'ejes',
    aprendizaje: 'La ley de velocidad dice cómo depende v de cada concentración. Sus órdenes salen de experimentos, no de los coeficientes.',
    actividad: 'Cambiar la concentración de un reactivo y medir su velocidad inicial.',
    // Lee: los tubos con distinta concentración, la velocidad inicial y la ley. No dice qué pasa si un reactivo no influye (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Tres tubos', texto: 'En el laboratorio se preparan tubos con la misma reacción y distintas concentraciones de un reactivo. Con un cronómetro se mide qué tan rápido empieza cada uno: su velocidad inicial.',
          pieza: 'quim-cinetica', dibujo: OBJ('gradilla', 'Tres tubos y un cronómetro') },
        { titulo: 'La ley de velocidad', texto: ['La ley de velocidad dice cómo depende la velocidad, ', v_, ', de las concentraciones. Para un reactivo A tiene la forma de abajo: k es la constante de velocidad y x, el orden respecto de A.'],
          ecuacion: [v_, ' = k · ', { sup: [A_, 'x'] }] },
        { titulo: 'Qué mirar', texto: ['En el juego, la ley está escondida. Cambia ', A_, ' y compara la velocidad con la del punto hueco, el de 0,10 mol/L. ¿Cuántas veces crece cuando la concentración se duplica?'] },
      ],
    },
    ejemplos: EJEMPLOS_OR,
    juega: {
      consigna: 'La ley de esta reacción está escondida. Cambia la concentración del reactivo y compara su velocidad con la del punto hueco.',
      mision: { texto: 'Encuentra la concentración con 4 veces la velocidad del punto hueco.', logrado: v => Math.abs(v5(v.a) - 4 * v5(REF5)) < 1e-9,
        bien: 'Listo: con el doble de concentración, la velocidad es 4 veces mayor. El orden es 2.' },
      voz: 'Compara cada punto con el punto hueco.',
      leyenda: [{ s: A_, t: 'concentración inicial, en mol/L' }, { s: v_, t: 'velocidad inicial, en mol/(L·min)' }, { s: '0,10 mol/L', t: 'el punto hueco, el de comparación' }],
      controles: [{ id: 'a', etiqueta: '[A]', color: 'c-o', min: 0.05, max: 0.4, paso: 0.05, inicio: 0.25, unidad: 'mol/L', decimales: 2 }], // lejos del punto hueco y de su rótulo
      dibujo: v => ({ datos: juego5(v), estado: {} }),
      lectura: v => [v_, ` = ${f(v5(v.a), 3)} mol/(L·min): ${veces(v5(v.a) / v5(REF5))} la del punto hueco`],
      minimo: 3,
      arrastres: [{ id: 'conc', etiqueta: 'concentración del reactivo', color: 'c-o', donde: v => { const g = EJ(ejesV()); return { x: g.X(v.a), y: g.Y(v5(v.a)) }; }, mover: pt => ({ a: xyEn(ejesV(), pt).x }) }],
    },
    predice: {
      pregunta: 'En A + 2 B → C se duplica la concentración de B, con la de A fija. La velocidad inicial no cambia. ¿Cuál es el orden respecto de B?',
      datos: ['Ecuación: A + 2 B → C', 'Con [B] = 0,1 y con [B] = 0,2 mol/L, la velocidad inicial es 0,02 mol/(L·min)'],
      voz: 'Piensa en qué número elevado da 1.',
      opciones: [
        { id: 'c', texto: `Orden ${P5.x}`, correcta: true },
        { id: 'coef', texto: 'Orden 2, por el coeficiente de B', error: 'CI9', siFuera: 'Bien que miras la B. Pero los órdenes salen de los experimentos, no de los coeficientes: con orden 2, la velocidad se habría multiplicado por 4.' },
        { id: 'uno', texto: 'Orden 1', error: 'QM-LINEAL', siFuera: 'Bien que el orden sale de comparar experimentos. Pero con orden 1, duplicar [B] duplicaría la velocidad, y aquí no cambió.' },
        { id: 'nose', texto: 'No se puede saber sin la ley', error: 'C-E10', siFuera: 'Bien que la ley no se adivina. Pero estos dos experimentos son justo lo que la mide: si la velocidad no cambia con [B], el orden se sabe.' },
      ],
      dibujo: ejesB(false),
      revelar: ejesB(true),
      coincide: 'Coincide: 2 elevado a cero es 1, y la velocidad no cambia. B no aparece en la ley.',
      noCoincide: 'Si duplicar [B] deja igual la velocidad, el factor es 1, y 2 elevado a cero es 1: orden 0.',
    },
    mira: {
      haz: ['Duplica solo [A]', 'Duplica solo [B]', 'Escribe la ley y saca k'],
      datos: miraV,
      voz: 'Un experimento a la vez, una especie a la vez.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tres experimentos de A + 2 B → C. El 1 tiene 0,1 mol/L de A y de B, y empieza a 0,004 mol/(L·min).' },
        { estado: { corte: 2 }, texto: 'El 2 duplica solo [A], y la velocidad se multiplica por 4. Orden 2 respecto de A.', ecuacion: ['0,016 / 0,004 = 4 = 2²'] },
        { estado: { corte: 3 }, texto: 'El 3 duplica solo [B], y la velocidad no cambia: orden 0 respecto de B. El coeficiente 2 de la ecuación no decide nada.', ecuacion: ['0,004 / 0,004 = 1 = 2⁰'] },
        { estado: { corte: 3 }, texto: `La ley queda con A al cuadrado y sin B. Con el experimento 1 se despeja k.`, ecuacion: [v_, ' = k · ', { sup: [A_, String(ordA)] }, `;   k = 0,004 / 0,1² = ${f(k5, 1)} L/(mol·min)`] },
      ],
    },
    regla: {
      texto: 'La ley de velocidad dice cómo depende la velocidad de cada concentración. Si una concentración se multiplica por un factor y la velocidad por ese factor elevado a x, el orden respecto de esa especie es x. Los órdenes se hallan con experimentos; solo en una etapa elemental coinciden con los coeficientes.',
      ecuacion: [v_, ' = k · ', { sup: [A_, 'x'] }, ' · ', { sup: [B_, 'y'] }],
      condicion: 'los experimentos cambian una concentración a la vez, a la misma temperatura, porque k cambia con ella.',
      voz: 'El factor elevado al orden.',
      dibujo: { pieza: 'ejes', datos: miraV, estado: { corte: 3 } },
    },
    mundo: {
      hecho: 'El NO diluido en el aire casi no se oxida',
      parrafos: [
        'Un motor caliente suelta monóxido de nitrógeno, NO, un gas sin color. Con el oxígeno, el NO forma dióxido de nitrógeno, NO₂, un gas marrón que se ve en el aire contaminado de las ciudades.',
        ['Esa reacción tiene una ley medida en el laboratorio:', { linea: ['v = k · [NO]² · [O₂]'] }, 'El NO va al cuadrado: donde hay mucho NO, como dentro del tubo de escape, esta reacción va rápido; cuando el viento lo diluye, se frena muchísimo. Por eso, en la ciudad, casi todo el NO₂ se forma por otro camino, con el ozono.'],
      ],
      pregunta: {
        texto: 'Si el viento deja el NO con la décima parte de su concentración, ¿cuántas veces más lenta va la reacción?',
        opciones: [
          { id: 'c', texto: '100 veces', correcta: true },
          { id: 'diez', texto: '10 veces', error: 'QM-LINEAL', siFuera: 'Bien que se frena. Pero el NO va al cuadrado: la décima parte de concentración da una velocidad 10² veces menor.' },
          { id: 'veinte', texto: '20 veces', error: 'QM-POT-INV', siFuera: 'Bien que el 2 del orden entra en la cuenta. Pero es un exponente, no un factor: 10 elevado a 2.' },
        ],
        porque: 'Con orden 2 respecto del NO, la velocidad cambia como el cuadrado del factor: la décima parte, al cuadrado, es la centésima parte. Va 100 veces más lenta.',
      },
      fuente: 'Seinfeld y Pandis, Atmospheric Chemistry and Physics, 3.ª ed. (2016), cap. 3: oxidación del NO por O₂, segundo orden en NO.',
    },
    resuelve: { generar: s => resolverDesde(['factor-orden', 'orden-tabla', 'ley-tabla'], s) },
    ahoraTu: { voz: 'Cada factor, elevado a su orden.', generar: s => desdeGenerador(['factor-orden', 'orden-tabla', 'ley-tabla'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 6: la vida media (otra Predice: el orden cero) ----------
  // Objeto: la pantalla del sensor con la curva marcada a la mitad (quim-cinetica). Juego: una reacción de primer orden,
  // [A]₀ = 0,80 mol/L y t₁/₂ = 10 min; el alumno mueve el tiempo. Cambia: el tiempo · Permanece: t₁/₂ · Debe verse: cada
  // 10 min queda la mitad. Sin automático: la misión se cumpliría sola. Se reserva: el orden cero (la Predice). Errores:
  // C-E16, C-E18, QM-MITAD, QM-CONSUMIDO.
  const C06 = 0.8, TH6 = 10;
  const queda6 = t => red(MC.primerOrdenQueda(C06, TH6, t).valor);
  const ejesVida = (extra = {}) => Object.assign({
    x: { min: 0, max: 40, paso: 10, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 0.8, paso: 0.2, nombre: '[A]', unidad: 'mol/L', decimales: 1, color: 'o' },
    ajustado: true,
  }, extra);
  const juego6 = v => ejesVida({
    curvas: [{ puntos: muestra(t => C06 * 0.5 ** (t / TH6), 0, Math.max(0.5, v.t), 40), color: 'o' }],
    puntos: [10, 20, 30, 40].filter(t => t <= v.t).map(t => ({ x: t, y: C06 * 0.5 ** (t / TH6), guias: true })).concat([{ x: v.t, y: C06 * 0.5 ** (v.t / TH6), color: 'o' }]),
    alt: `Concentración contra el tiempo en una reacción de primer orden: empieza en 0,80 mol/L y a los ${v.t} min queda ${f(C06 * 0.5 ** (v.t / TH6), 3)} mol/L.` });
  // La Predice: orden cero, [A] baja de 0,80 a 0,40 mol/L en 20 min. ¿Cuánto tarda de 0,40 a 0,20?
  const P6 = { c0: 0.8, th: 20 };
  P6.kz = red((P6.c0 - P6.c0 / 2) / P6.th);
  P6.t2 = red((P6.c0 / 2 - P6.c0 / 4) / P6.kz);
  // En la Predice (corte 0) la recta llega solo hasta los 20 min: entera, dejaba leer en el dibujo el minuto de 0,20 mol/L,
  // que es lo que se pide (auditoría del 3 dic, lecciones e10-e11, punto 8).
  const ceroOrden = (corte, conPrimero) => ({ pieza: 'ejes', datos: ejesVida({
    x: { min: 0, max: 40, paso: 10, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    curvas: [{ puntos: corte ? [[0, P6.c0], [P6.c0 / P6.kz, 0]] : [[0, P6.c0], [P6.th, P6.c0 / 2]], color: 'o', rotulo: 'orden cero', en: [12, 0.7] }].concat(conPrimero ? [{ puntos: muestra(t => P6.c0 * 0.5 ** (t / P6.th), 0, 40, 40), discontinua: true, rotulo: 'primer orden', en: [40, 0.31], desde: 2 }] : []),
    puntos: [{ x: 0, y: P6.c0 }, { x: P6.th, y: P6.c0 / 2, guias: true, rotulo: `${P6.th} min` }].concat(corte ? [{ x: P6.th + P6.t2, y: P6.c0 / 4, guias: true, rotulo: `${P6.th + P6.t2} min`, desde: 1 }] : []),
    alt: corte ? `Orden cero: [A] baja en línea recta, de 0,80 a 0,40 mol/L en ${P6.th} min y a 0,20 en el minuto ${P6.th + P6.t2}.` : `Orden cero: [A] baja en línea recta, de 0,80 a 0,40 mol/L en ${P6.th} min.`,
  }), estado: { corte: corte || 0 } });

  // Ejemplos de la idea 6. Revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: C, A, D, E, B.
  const EJEMPLOS_VM = (() => {
    const E = [];
    const q = (c0, n) => red(c0 / 2 ** n);
    E.push({ nivel: 1, titulo: 'Una vida media', enunciado: 'Una reacción de primer orden tiene t₁/₂ = 10 min. Si [A] empieza en 0,60 mol/L, ¿cuánto queda a los 10 min?', datos: dat(D.th, D.pri),
      solucion: [{ texto: 'Pasó una vida media: queda la mitad.', ecuacion: ['0,60 / 2 = ', molL(q(0.6, 1))] }], respuesta: [A_, ' = ', molL(q(0.6, 1))] });
    E.push({ nivel: 1, titulo: 'Dos vidas medias', enunciado: 'Una reacción de primer orden tiene t₁/₂ = 5 min. Si [A] empieza en 0,80 mol/L, ¿cuánto queda a los 10 min?', datos: dat(D.th, D.pri),
      solucion: [{ texto: '10 min son dos vidas medias: la mitad de la mitad.', ecuacion: ['0,80 / 2 / 2 = ', molL(q(0.8, 2))] }], respuesta: [A_, ' = ', molL(q(0.8, 2))] });
    E.push({ nivel: 1, titulo: 'Contar vidas medias', enunciado: 'Una reacción de primer orden tiene t₁/₂ = 4 h. ¿Cuántas vidas medias pasan en 12 h?', datos: dat(D.th),
      solucion: [{ texto: 'Se divide el tiempo entre la vida media.', ecuacion: ['12 / 4 = 3'] }], respuesta: ['3 vidas medias'] });
    E.push({ nivel: 1, titulo: 'La fracción que queda', enunciado: 'En una reacción de primer orden pasan 3 vidas medias. ¿Qué fracción del reactivo queda?', datos: dat(D.pri),
      solucion: [{ texto: 'Cada vida media deja la mitad.', ecuacion: ['1/2 · 1/2 · 1/2 = 1/8'] }], respuesta: ['1/8 del inicial'] });
    E.push({ nivel: 1, titulo: 'No se acaba', enunciado: 'Un compañero dice que, en una reacción de primer orden, después de dos vidas medias ya no queda reactivo. ¿Tiene razón?', datos: dat(D.pri),
      solucion: [{ texto: 'No. La primera vida media deja la mitad; la segunda, la mitad de esa mitad: queda la cuarta parte.' }], respuesta: ['No: queda la cuarta parte'] });
    { const k = 0.0231, x = red(0.693 / k);
      E.push({ nivel: 2, titulo: 'Desde k', enunciado: 'Una reacción de primer orden tiene k = 0,0231 min⁻¹. ¿Cuánto vale su vida media?', datos: dat(D.k),
        solucion: [{ texto: 'Se divide 0,693 entre k.', ecuacion: [th_, ' = 0,693 / 0,0231 = ', minT(x)] }], respuesta: [th_, ' = ', minT(x)] }); }
    E.push({ nivel: 2, titulo: 'Hasta la dieciseisava parte', enunciado: 'Una reacción de primer orden tiene t₁/₂ = 6 min. ¿Cuánto tarda en quedar 1/16 del reactivo?', datos: dat(D.th, D.pri),
      solucion: [{ texto: '1/16 es partir a la mitad cuatro veces: son 4 vidas medias.', ecuacion: ['2 · 2 · 2 · 2 = 16;   4 · 6 = ', minT(24)] }], respuesta: [minT(24)] });
    { const c0 = 0.4, x = red(c0 - q(c0, 3));
      E.push({ nivel: 2, titulo: 'Lo que se gastó', enunciado: 'Una reacción de primer orden empieza con [A] = 0,40 mol/L. ¿Cuánto reactivo se gastó después de 3 vidas medias?', datos: dat(D.pri),
        solucion: [{ texto: 'Primero lo que queda; después, lo que falta.', ecuacion: [`0,40 / 8 = ${f(q(c0, 3), 2)};   0,40 − ${f(q(c0, 3), 2)} = `, `${fS(x)} mol/L`] }], respuesta: [`${fS(x)} mol/L gastados`] }); } // sin el naranja de [A]: el naranja es lo que queda
    E.push({ nivel: 2, titulo: 'Orden cero hasta el final', enunciado: 'En una reacción de orden cero, [A] baja 0,1 mol/L cada 5 min. Si empieza en 0,5 mol/L, ¿cuánto tarda en acabarse?', datos: dat(D.cero),
      solucion: [{ texto: 'Baja lo mismo en cada tramo: hacen falta 5 tramos de 5 min.', ecuacion: ['0,5 / 0,1 = 5;   5 · 5 = ', minT(25)] }], respuesta: [minT(25)] });
    E.push({ nivel: 2, titulo: 'Desde lo que queda', enunciado: 'Una reacción de primer orden tiene t₁/₂ = 15 min. [A] baja de 0,80 a 0,05 mol/L. ¿Cuánto tiempo pasó?', datos: dat(D.th, D.pri),
      solucion: [{ texto: 'De 0,80 a 0,05 mol/L queda la dieciseisava parte: la mitad cuatro veces. Son 4 vidas medias.', ecuacion: ['0,80 / 0,05 = 16;   4 · 15 = ', minT(60)] }], respuesta: [minT(60)] });
    {
      const c0 = 0.64, n = 3, x = q(c0, n);
      const al = alternativas(x, [{ v: red(c0 - x), por: 'da lo que se gastó: {v}' }, { v: red(c0 / n), por: 'divide entre el número de vidas medias: {v}' },
        { v: q(c0, n - 1), por: 'cuenta una vida media menos: {v}' }, { v: q(c0, n + 1), por: 'cuenta una vida media de más: {v}' }], 'C', fM, molL);
      E.push({ nivel: 3, titulo: 'Una hora después', enunciado: `Una reacción de primer orden tiene t₁/₂ = 20 min. Si [A] empieza en ${f(c0, 2)} mol/L, ¿cuánto queda a los 60 min?`, datos: dat(D.th, D.pri), alternativas: al.alternativas,
        solucion: [{ texto: '60 min son 3 vidas medias.', ecuacion: [`${f(c0, 2)} / 2³ = ${f(c0, 2)} / 8 = `, molL(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const th = 8, x = 3 * th;
      const al = alternativas(x, [{ v: th * 8, por: 'multiplica la vida media por 8: {v}' }, { v: 4 * th, por: 'cuenta 4 vidas medias: {v}' },
        { v: 2 * th, por: 'cuenta 2 vidas medias: {v}' }, { v: th / 2, por: 'parte la vida media en dos: {v}' }], 'A', fmin, minT);
      E.push({ nivel: 3, titulo: 'Hasta un octavo', enunciado: `Una reacción de primer orden tiene t₁/₂ = ${th} min. ¿Cuánto tarda en quedar 1/8 del reactivo?`, datos: dat(D.th, D.pri), alternativas: al.alternativas,
        solucion: [{ texto: '1/8 es la mitad tres veces: son 3 vidas medias.', ecuacion: [`3 · ${th} = `, minT(x)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const k = 0.0231, th = red(0.693 / k), x = 2 * th;
      const al = alternativas(x, [{ v: th, por: 'cuenta una sola vida media: {v}' }, { v: 4 * th, por: 'cuenta 4 vidas medias por el 4 de un cuarto: {v}' },
        { v: 3 * th, por: 'cuenta 3 vidas medias: {v}' }, { v: th / 4, por: 'divide la vida media entre 4: {v}' }], 'D', x => `${fS(x)} h`, x => Ti(`${fS(x)} h`));
      E.push({ nivel: 3, titulo: 'Desde k, hasta un cuarto', enunciado: 'Una reacción de primer orden tiene k = 0,0231 h⁻¹. ¿Cuánto tarda en quedar la cuarta parte del reactivo?', datos: dat(D.k, D.pri), alternativas: al.alternativas,
        solucion: [{ texto: 'Primero la vida media.', ecuacion: [th_, ` = 0,693 / 0,0231 = ${fS(th)} h`] }, { texto: 'Un cuarto son 2 vidas medias.', ecuacion: [`2 · ${fS(th)} = `, Ti(`${fS(x)} h`)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFV', [{ v: 'VVV', por: 'cree que dos vidas medias acaban el reactivo' }, { v: 'FFV', por: 'cree que la vida media depende de cuánto hay' },
        { v: 'VFF', por: 'cree que el orden cero también va por mitades' }, { v: 'FVF', por: 'invierte las tres' }], 'E', x => x);
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. En primer orden, la vida media no depende de la concentración inicial. II. Después de dos vidas medias no queda reactivo. III. En orden cero, la concentración baja lo mismo en cada minuto. ¿Cuál es la secuencia correcta?',
        datos: dat(D.pri, D.cero), alternativas: al.alternativas,
        solucion: [{ texto: 'I es verdadera: siempre tarda lo mismo en bajar a la mitad. II es falsa: queda la cuarta parte. III es verdadera: su gráfica es una recta.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const n = 4, x = red(100 / 2 ** n);
      const al = alternativas(x, [{ v: red(100 - x), por: 'da lo que se gastó: {v}' }, { v: red(100 / n), por: 'divide entre el número de vidas medias: {v}' },
        { v: red(100 / 2 ** (n - 1)), por: 'cuenta 3 vidas medias: {v}' }, { v: red(100 / 2 ** (n + 1)), por: 'cuenta 5 vidas medias: {v}' }], 'B', x => `${f(x, 3)} %`);
      E.push({ nivel: 3, titulo: 'Porcentaje que queda', enunciado: 'En una reacción de primer orden pasan 4 vidas medias. ¿Qué porcentaje del reactivo queda?', datos: dat(D.pri), alternativas: al.alternativas,
        solucion: [{ texto: 'Cada vida media deja la mitad.', ecuacion: [`100 / 2⁴ = 100 / 16 = ${f(x, 3)} %`] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const vidaMedia = {
    id: 'vida-media',
    titulo: 'La vida media',
    pregunta: '¿Cuánto tarda en gastarse la mitad de un reactivo?',
    temas: ['Vida media', 'Leyes de velocidad y orden de reacción'],
    pieza: 'ejes',
    aprendizaje: 'La vida media es lo que tarda en quedar la mitad. En primer orden es fija: tras n vidas medias queda [A]₀ / 2ⁿ.',
    actividad: 'Mover el tiempo de una reacción de primer orden y marcar sus mitades.',
    // Lee: la pantalla del medidor y la vida media. No dice qué pasa en orden cero (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La pantalla del medidor', texto: 'Un medidor de color dibuja en su pantalla cuánto colorante queda en cada minuto. La curva baja, y la raya marca el momento en que queda la mitad.',
          pieza: 'quim-cinetica', dibujo: OBJ('mitad', 'La curva y su mitad') },
        { titulo: 'La vida media', texto: ['La vida media, ', th_, ', es el tiempo en que la concentración de un reactivo baja a la mitad. Se mide en minutos, horas o años, según la reacción.'] },
        { titulo: 'Qué mirar', texto: ['En el juego, la reacción es de primer orden: su velocidad es proporcional a ', A_, '. Mueve el tiempo, ', t_, ', con el control o con el punto de la curva, y mira cuánto queda cada 10 min.'] },
      ],
    },
    ejemplos: EJEMPLOS_VM,
    juega: {
      consigna: `La reacción empieza con 0,80 mol/L y su vida media es de ${TH6} min. Mueve el tiempo y mira cuánto queda.`,
      mision: { texto: 'Lleva el tiempo hasta que quede la cuarta parte del inicio.', logrado: v => Math.abs(queda6(v.t) - C06 / 4) < 1e-9,
        bien: 'Listo: a los 20 min, dos vidas medias, queda la mitad de la mitad.' },
      voz: 'Mira cuánto tarda cada mitad.',
      leyenda: [{ s: A_, t: 'reactivo que queda, en mol/L' }, { s: t_, t: 'tiempo, en minutos' }, { s: th_, t: 'tiempo para bajar a la mitad' }],
      controles: [{ id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 40, paso: 1, inicio: 0, unidad: 'min', decimales: 0 }],
      dibujo: v => ({ datos: juego6(v), estado: {} }),
      lectura: v => [A_, ` = ${f(queda6(v.t), 3)} mol/L: ${Math.abs(v.t / TH6 - 1) < 1e-9 ? 'una vida media' : `${f(v.t / TH6, 1)} vidas medias`}, con `, th_, ` = ${TH6} min`],
      minimo: 3,
      arrastres: [{ id: 'reloj', etiqueta: 'punto sobre la curva', color: 'c-i', donde: v => { const g = EJ(ejesVida()); return { x: g.X(v.t), y: g.Y(queda6(v.t)) }; }, mover: pt => ({ t: xyEn(ejesVida(), pt).x }) }],
    },
    predice: {
      pregunta: `En una reacción de orden cero, [A] baja de 0,80 a 0,40 mol/L en ${P6.th} min. ¿Cuánto tarda en bajar de 0,40 a 0,20 mol/L?`,
      datos: [`Orden cero: [A] baja de 0,80 a 0,40 mol/L en ${P6.th} min`],
      voz: 'Recuerda qué significa orden cero.',
      opciones: [
        { id: 'c', texto: `${P6.t2} min`, correcta: true },
        { id: 'igual', texto: `${P6.th} min, como la primera mitad`, error: 'C-E16', siFuera: `Bien que buscas otra mitad. Pero la vida media constante es del primer orden. En orden cero baja lo mismo cada minuto, y 0,20 mol/L es la mitad de lo que bajó antes.` },
        { id: 'doble', texto: `${2 * P6.th} min`, error: 'QM-MAS-LENTO', siFuera: 'Bien que el ritmo importa. Pero en orden cero no se frena: baja 0,02 mol/L cada minuto, al inicio y al final.' },
        { id: 'mitad', texto: `${P6.th / 4} min`, error: 'QM-MITAD', siFuera: `Bien que tarda menos. Pero no tan poco: a 0,02 mol/L por minuto, bajar 0,20 mol/L toma ${P6.t2} min.` },
      ],
      dibujo: ceroOrden(0, false),
      revelar: ceroOrden(1, true),
      coincide: `Coincide: en orden cero baja ${f(P6.kz, 2)} mol/L cada minuto, y 0,20 mol/L toman ${P6.t2} min.`,
      noCoincide: `En orden cero, [A] baja ${f(P6.kz, 2)} mol/L cada minuto: 0,20 mol/L toman ${P6.t2} min, la mitad que antes.`,
    },
    mira: {
      haz: ['Baja otra mitad', 'Compara con primer orden', 'Cuenta n mitades', 'Saca la vida media de k'],
      datos: ceroOrden(1, true).datos,
      voz: 'Primero el orden cero; después, el primer orden.',
      pasos: [
        { estado: { corte: 0 }, texto: `En orden cero, [A] baja en línea recta: la velocidad no depende de cuánto queda. De 0,80 a 0,40 mol/L hay ${P6.th} min.`,
          ecuacion: [`(0,80 − 0,40) / ${P6.th} = `, vmin(P6.kz)] },
        { estado: { corte: 1 }, texto: `Bajar de 0,40 a 0,20 mol/L es bajar la mitad que antes, al mismo ritmo: la mitad del tiempo.`, ecuacion: [`0,20 / ${f(P6.kz, 2)} = `, minT(P6.t2)] },
        { estado: { corte: 2 }, texto: `En primer orden, en cambio, cada mitad tarda lo mismo, haya mucho o poco. Si la primera mitad tardara ${P6.th} min, la segunda tardaría otros ${P6.th}, y la tercera, otros ${P6.th}.` },
        { estado: { corte: 2 }, texto: ['En primer orden, ', A0_, ' es la concentración al inicio. Después de n vidas medias queda ', A0_, ' dividido entre 2 elevado a n.'], ecuacion: [A_, ' = ', { frac: [A0_, { sup: ['2', 'n'] }] }] },
        { estado: { corte: 2 }, texto: 'La vida media sale de k, la constante de la ley de velocidad, en min⁻¹. El 0,693 es un número fijo: vale lo mismo en toda reacción de primer orden.', ecuacion: [th_, ' = ', { frac: ['0,693', 'k'] }] },
      ],
    },
    regla: {
      texto: 'La vida media es el tiempo en que la concentración de un reactivo baja a la mitad. En primer orden no depende de cuánto hay: tras n vidas medias queda el inicial entre 2ⁿ, y la vida media es 0,693 entre k. En orden cero sí depende: cada mitad tarda la mitad que la anterior.',
      ecuacion: [A_, ' = ', { frac: [A0_, { sup: ['2', 'n'] }] }, SEP, th_, ' = ', { frac: ['0,693', 'k'] }],
      condicion: 'la reacción es de primer orden a temperatura fija; n es el tiempo dividido entre la vida media.',
      voz: 'Cada vida media, la mitad.',
      dibujo: { pieza: 'ejes', datos: juego6({ t: 30 }), estado: {} },
    },
    mundo: {
      hecho: 'Un átomo de hospital se apaga por mitades',
      parrafos: [
        'En los hospitales se usa el tecnecio-99m para tomar imágenes por dentro del cuerpo, en un examen llamado gammagrafía: el médico inyecta una cantidad muy pequeña y una cámara especial ve dónde se junta. Es un átomo radiactivo: su núcleo se transforma solo y suelta la radiación que ve la cámara.',
        'No es una reacción química, sino un cambio del núcleo, pero baja como una de primer orden: su vida media es de unas 6 horas, haya mucho o poco. A las 6 horas queda la mitad; a las 12, la cuarta parte. Por eso sirve: dura lo justo para tomar la imagen, y en pocos días casi no queda.',
      ],
      pregunta: {
        texto: 'Con una vida media de 6 horas, ¿qué fracción del tecnecio-99m queda a las 18 horas?',
        opciones: [
          { id: 'c', texto: '1/8', correcta: true },
          { id: 'nada', texto: 'Nada: a las 12 horas ya se fue', error: 'C-E18', siFuera: 'Bien que baja rápido. Pero cada vida media deja la mitad de lo que había: a las 12 horas queda la cuarta parte, no nada.' },
          { id: 'tercio', texto: '1/3', error: 'QM-DIVIDE', siFuera: 'Bien contadas 3 vidas medias. Pero no se divide entre 3: cada una deja la mitad, y 1/2 · 1/2 · 1/2 = 1/8.' },
        ],
        porque: '18 horas son 3 vidas medias de 6 horas, y cada una deja la mitad de lo que había: la mitad de la mitad de la mitad es un octavo.',
      },
      fuente: 'NNDC, catálogo NuDat (Brookhaven): tecnecio-99m, vida media de 6,01 h. OIEA: su uso en las gammagrafías.',
    },
    resuelve: { generar: s => resolverDesde(['vidas-medias', 'tiempo-fraccion', 'k-vida-media'], s) },
    ahoraTu: { voz: 'Cuenta las vidas medias y parte en dos cada vez.', generar: s => desdeGenerador(['vidas-medias', 'tiempo-fraccion', 'k-vida-media'], s) },
  };

  // =====================================================================================================================
  // ---------- Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso ----------
  const GLOSARIO = [
    // Idea 1
    { termino: 'cinética química', simple: 'La parte de la química que mide qué tan rápido ocurre una reacción.',
      def: 'Parte de la química que estudia la velocidad de las reacciones, qué la cambia y por qué camino ocurren.',
      ejemplos: ['Medir cuánto tarda en aclararse un colorante.', 'Comparar la comida en la refrigeradora y fuera de ella.', 'Seguir cuánto gas suelta el mármol en ácido.'], ver: ['velocidad de reacción'] },
    { termino: 'velocidad de reacción', simbolo: 'v', medida: 'mol/(L·min)', formas: ['velocidad de reacción', 'velocidad media', 'rapidez de reacción', 'rapidez', 'velocidad'],
      simple: 'Cuánto cambia la concentración de una sustancia en cada minuto o segundo.',
      def: 'Cuánto cambia la concentración de una especie por unidad de tiempo; entre su coeficiente, da un solo valor por reacción.',
      ejemplos: ['El colorante baja de 0,80 a 0,48 mol/L en 2 min: 0,16 mol/(L·min).', 'Un reactivo que ya casi se acabó se gasta más despacio.', 'Se mide en mol/(L·min) o en mol/(L·s).'], ver: ['cinética química'] },
    // Idea 2
    { termino: 'choque eficaz', formas: ['choque eficaz', 'choques eficaces'], simple: 'Un choque entre moléculas que sí termina en reacción.',
      def: 'Choque entre partículas que trae energía suficiente y buena orientación, y por eso produce la reacción.',
      ejemplos: ['Dos moléculas que chocan de frente, con fuerza.', 'Un choque de costado no es eficaz, aunque traiga energía.', 'Un choque lento no supera la barrera.'], ver: ['energía de activación'] },
    { termino: 'energía de activación', simbolo: 'Eₐ', medida: 'kJ/mol', simple: 'La barrera de energía que un choque debe superar para reaccionar.',
      def: 'Energía que separa a los reactivos de la cima del perfil; la necesita un choque para reaccionar.',
      ejemplos: ['Reactivos a 40 y cima a 120 kJ/mol: Eₐ = 80 kJ/mol.', 'La chispa del encendedor ayuda al gas a superarla.', 'Un catalizador la baja.'], ver: ['complejo activado', 'perfil de energía'] },
    { termino: 'complejo activado', def: 'Arreglo inestable de átomos en la cima del perfil, a medio camino entre reactivos y productos; no se puede guardar.',
      ejemplos: ['Está en la cima del perfil de energía.', 'Unos enlaces se rompen mientras otros se forman.', 'Dura menos que una billonésima de segundo.'], ver: ['perfil de energía'] },
    { termino: 'perfil de energía', def: 'Gráfica de la energía mientras los átomos se reacomodan; el eje horizontal es el avance, no el tiempo.',
      ejemplos: ['Una cima entre dos niveles: reactivos y productos.', 'Si los productos quedan más abajo, la reacción libera calor.', 'Con dos cimas, el mecanismo tiene dos etapas.'], ver: ['energía de activación', 'calor de reacción'] },
    { termino: 'calor de reacción', simbolo: 'ΔH', medida: 'kJ/mol', def: 'Energía de los productos menos la de los reactivos: negativa si la reacción libera calor, positiva si lo absorbe.',
      ejemplos: ['Reactivos a 30 y productos a 70 kJ/mol: ΔH = +40 kJ/mol.', 'Al arder, el gas de cocina tiene ΔH negativo.', 'Es igual con catalizador y sin él.'], ver: ['exotérmica', 'endotérmica'] },
    // Idea 3
    { termino: 'superficie de contacto', simple: 'La parte de un sólido que toca al otro reactivo.',
      def: 'Área de un sólido expuesta al otro reactivo; si se muele el sólido, crece y la reacción va más rápido.',
      ejemplos: ['El azúcar molida se disuelve antes que el terrón.', 'Un cubo cortado en 8 cubitos expone el doble de superficie.', 'La leña en astillas prende antes que el tronco.'], ver: ['choque eficaz'] },
    { termino: 'velocidad inicial', formas: ['velocidad inicial', 'velocidades iniciales'], simple: 'Lo rápido que va una reacción en cuanto empieza.', def: 'Velocidad de una reacción en su primer momento, cuando las concentraciones son las que se pusieron.',
      ejemplos: ['El gas que suelta el mármol en el primer minuto.', 'Se compara entre tubos con distinta concentración.', 'Con ella se halla el orden de una reacción.'], ver: ['ley de velocidad'] },
    // Idea 4
    { termino: 'catalizador', formas: ['catalizador', 'catalizadores'], simple: 'Algo que acelera una reacción y al final queda igual que al inicio.',
      def: 'Sustancia que abre un camino de menor energía de activación; entra en una etapa y vuelve a salir en otra.',
      ejemplos: ['El yoduro que hace espumar el agua oxigenada.', 'El cloro que destruye el ozono.', 'Las enzimas del cuerpo.'], ver: ['mecanismo', 'intermediario'] },
    { termino: 'mecanismo', formas: ['mecanismo', 'mecanismos'], def: 'Lista de etapas por las que los reactivos llegan a productos; sumadas, dan la ecuación global.',
      ejemplos: ['El agua oxigenada con yoduro reacciona en dos etapas.', 'Al sumar las etapas, los intermediarios se tachan.', 'Cada etapa es un choque real.'], ver: ['etapa elemental', 'etapa lenta'] },
    { termino: 'intermediario', formas: ['intermediario', 'intermediarios'], simple: 'Algo que se forma en una etapa y se gasta en la siguiente.', def: 'Especie que sale en una etapa de un mecanismo y se gasta en otra; no aparece en la ecuación global.',
      ejemplos: ['El IO⁻ en el agua oxigenada con yoduro.', 'El ClO en la capa de ozono.', 'En el perfil, es el valle entre dos cimas.'], ver: ['catalizador'] },
    { termino: 'etapa elemental', formas: ['etapa elemental', 'etapas elementales', 'etapa', 'etapas'], def: 'Un solo paso de un mecanismo, tal como chocan las partículas; en ella, los órdenes son sus coeficientes.',
      ejemplos: ['NO + O₃ → NO₂ + O₂ es un solo choque.', 'Su ley es v = k · [NO] · [O₃].', 'Un mecanismo tiene una o más.'], ver: ['mecanismo'] },
    { termino: 'etapa lenta', def: 'Etapa de mayor barrera en un mecanismo, medida desde donde empieza; fija la velocidad de la reacción entera.',
      ejemplos: ['Barreras de 70 y 60 kJ/mol: la lenta es la de 70.', 'Como la caja más lenta en una fila de supermercado.', 'No siempre es la de cima más alta.'], ver: ['mecanismo'] },
    // Idea 5
    { termino: 'ley de velocidad', simple: 'La fórmula que dice cuánto cambia la velocidad con cada concentración.',
      def: 'Expresión v = k · [A]ˣ · [B]ʸ, que da la velocidad según las concentraciones elevadas a sus órdenes.',
      ejemplos: ['v = k · [A]²: con el doble de A, va 4 veces más rápido.', 'v = k · [NO]² · [O₂] para el NO en el aire.', 'Se halla con experimentos.'], ver: ['orden de reacción', 'constante de velocidad'] },
    { termino: 'orden de reacción', formas: ['orden de reacción', 'orden total', 'orden', 'órdenes'], simple: 'El exponente que dice cuánto pesa una concentración en la velocidad.', def: 'Exponente de una concentración en la ley de velocidad; sale de experimentos, no de los coeficientes.',
      ejemplos: ['Con orden 1, el doble de A da el doble de velocidad.', 'Con orden 2, el triple de A da 9 veces la velocidad.', 'El orden total suma los de cada especie.'], ver: ['ley de velocidad'] },
    { termino: 'constante de velocidad', simbolo: 'k', def: 'Número de la ley de velocidad que multiplica a las concentraciones; cambia con la temperatura.',
      ejemplos: ['En v = k · [A]², con v = 0,012 y [A] = 0,2: k = 0,3.', 'Sus unidades dependen del orden.', 'Crece al calentar.'], ver: ['ley de velocidad'] },
    // Idea 6
    { termino: 'vida media', simbolo: 't₁/₂', formas: ['vida media', 'vidas medias'], simple: 'El tiempo que tarda en quedar la mitad de un reactivo.',
      def: 'Tiempo en que la concentración de un reactivo baja a la mitad.', local: true,
      ejemplos: ['De 0,60 a 0,30 mol/L en 10 min: t₁/₂ = 10 min.', 'Tras 3 vidas medias de primer orden queda 1/8.', 'El tecnecio-99m de los hospitales tiene una vida media de unas 6 horas.'], ver: ['primer orden'] },
    { termino: 'primer orden', simple: 'Una reacción en la que cada mitad tarda lo mismo.', def: 'Reacción cuya velocidad es proporcional a una concentración: la vida media no cambia, t₁/₂ = 0,693 / k.',
      ejemplos: ['Cada 10 min queda la mitad: 0,80; 0,40; 0,20 mol/L.', 'Con k = 0,0231 min⁻¹, t₁/₂ = 30 min.', 'Nunca llega a cero de golpe.'], ver: ['vida media'] },
    { termino: 'orden cero', simple: 'Una reacción que baja lo mismo en cada minuto.', def: 'Reacción cuya velocidad no depende de la concentración: baja lo mismo en cada minuto, en línea recta.',
      ejemplos: ['Baja 0,1 mol/L cada 5 min: de 0,5 llega a cero en 25 min.', 'Su gráfica de [A] contra t es una recta.', 'Se acaba en un tiempo fijo.'], ver: ['orden de reacción'] },
  ];

  // ---------- Laboratorio (docs/teoria.md §4b): mesas sin preguntas ----------
  // La primera (animada) junta orden 0, 1 y 2 con k y [A]₀ libres, y un instante que avanza solo. La segunda es el perfil
  // con catalizador: el camino nuevo, punteado, baja la cima sin mover reactivos ni productos.
  const ORDEN = { 0: 'cero', 1: 'uno', 2: 'dos' };
  const ejesLab = (extra = {}) => Object.assign({
    x: { min: 0, max: 12, paso: 2, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 1, paso: 0.2, nombre: '[A]', unidad: 'mol/L', decimales: 1, color: 'o' },
    ajustado: true,
  }, extra);
  const labConc = (val, x) => (val.o === 0 ? Math.max(0, val.a0 - val.k * x) : val.o === 1 ? val.a0 * Math.exp(-val.k * x) : val.a0 / (1 + val.k * val.a0 * x));
  const labCurva = val => ejesLab({
    curvas: [{ puntos: muestra(x => labConc(val, x), 0, Math.max(0.01, val.t), 48), color: 'o' }, { puntos: muestra(x => labConc(val, x), val.t, 12, 24), color: 'o', discontinua: true }],
    puntos: [{ x: 0, y: val.a0, color: 'o' }, { x: val.t, y: labConc(val, val.t), color: 'i', rotulo: f(labConc(val, val.t), 2), guias: true }],
    alt: `Concentración contra tiempo, orden ${ORDEN[val.o]}, k = ${f(val.k, 2)}: de ${f(val.a0, 1)} mol/L a ${f(labConc(val, val.t), 2)} mol/L a los ${f(val.t, 1)} min.`,
  });
  const RL = 60;
  const labEaCat = val => Math.max(val.ea / 2, val.dh, 0);
  const eaVista = val => (val.cat === 'si' ? labEaCat(val) : val.ea);
  const labPerfil = val => {
    const d = perfil(RL, RL + val.ea, RL + val.dh, { ea: 1, dh: 1, max: 200, alt: `Perfil de energía con reactivos a ${RL}, cima a ${f(RL + val.ea, 0)} y productos a ${f(RL + val.dh, 0)} kJ/mol${val.cat === 'si' ? `; con catalizador, la cima baja a ${f(RL + labEaCat(val), 0)} y los productos no cambian` : ''}.` });
    if (val.cat === 'si') d.curvas.push({ puntos: muestra(formaPerfil(RL, RL + labEaCat(val), RL + val.dh), 0, 14, 84), discontinua: true, rotulo: 'con catalizador', en: [7.6, RL + labEaCat(val) + 4] });
    return d;
  };
  // Mesa 3D (Mesa 5, 17 dic 2026): «Choques que reaccionan». Dos cajas de vidrio en cámara lenta, la de base a la izquierda
  // y la del alumno a la derecha; o la barrera, un perfil de energía con partículas que suben. Todo lo calcula
  // nucleo/choques3d.js (C3); la pieza quim-choques-3d solo dibuja. Rapidez v = Z · p · f: choques por segundo, fracción
  // bien orientada y fracción con energía suficiente, e^(−Eₐ/RT).
  const Sd = col('c-d', 'superficie');
  const pct = x => `${f(100 * x, 0)} %`;
  const choques = val => C3.escena(val);
  const rapideces = val => { const izq = C3.referencia(val.caso, val); return { izq: C3.rapidez(izq), der: C3.rapidez(val) }; };
  const veces3 = val => { const r = rapideces(val); return r.der.v / r.izq.v; };
  const fracB = val => C3.fraccion(C3.ea(val.cat), val.T);
  // La lectura dice por qué (la fracción con energía, los choques por segundo, la barrera) y lo que va pasando: cuántas
  // reacciones lleva cada caja (izquierda y derecha) o cuántas partículas pasaron la cima, en el instante t.
  const lecturaChoques = val => {
    const r = rapideces(val), x = Vf(`v ×${f(r.der.v / r.izq.v, 1)}`), e = choques(val);
    // Revisión del 22 dic: «energía típica» en vez de «RT», que la unidad no explica, y la unidad al final de los dos números.
    if (val.caso === 'barrera') return [Ea_, ` ${f(C3.ea(val.cat), 0)} y `, Th(`energía típica ${f(C3.R * (val.T + 273) / 1000, 1)}`), ` kJ/mol: pasan ${e.barrera.pasan} de ${e.barrera.lanzadas}`];
    const lleva = `reacciones ${e.cajas[0].formados} y ${e.cajas[1].formados}`;
    if (val.caso === 'temperatura') return [Th(`${val.T} °C`), `: ${pct(r.der.f)} con energía`, SEP, x, SEP, lleva];
    if (val.caso === 'concentracion') return [Co(`${val.n} + ${val.n}`), `: ${f(r.der.Z, 1)} choques/s`, SEP, x, SEP, lleva];
    if (val.caso === 'superficie') return [Sd(`superficie ×${C3.area(val.trozos)}`), `: ${f(r.der.Z, 0)} choques/s`, SEP, x, SEP, lleva];
    return [Ea_, ` = ${f(r.der.ea, 0)} kJ/mol`, SEP, x, SEP, lleva];
  };
  const MESA_CHOQUES = {
    id: 'choques-3d', titulo: 'Choques que reaccionan', pieza: 'quim-choques-3d',
    consigna: 'Gira las cajas, elige una situación y mueve su control. Compara derecha e izquierda: cada ficha violeta es una reacción. Va en cámara lenta.',
    controles: [
      { id: 'caso', etiqueta: 'Situación', opciones: [{ valor: 'temperatura', texto: 'Calentar' }, { valor: 'concentracion', texto: 'Concentrar' },
        { valor: 'superficie', texto: 'Moler el sólido' }, { valor: 'catalizador', texto: 'Catalizador' }, { valor: 'barrera', texto: 'La barrera' }] },
      { id: 'T', etiqueta: 'Temperatura', color: 'c-h', min: 0, max: 150, paso: 25, inicio: 75, unidad: '°C', decimales: 0 },
      { id: 'n', etiqueta: 'Partículas de cada reactivo', color: 'c-o', min: 4, max: 12, paso: 2, inicio: 8, decimales: 0 },
      { id: 'trozos', etiqueta: 'Trozos del sólido', opciones: [{ valor: 8, texto: '8 trozos' }, { valor: 1, texto: 'Entero' }, { valor: 27, texto: '27 trozos' }] },
      { id: 'cat', etiqueta: 'Catalizador', opciones: [{ valor: 'no', texto: 'Sin' }, { valor: 'si', texto: 'Con (Eₐ a la mitad)' }] },
      { id: 't', etiqueta: 'tiempo', min: 0, max: 12, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: choques(val), estado: {} }),
    lectura: lecturaChoques,
    invitaciones: [
      { texto: 'Con «Calentar», haz que la derecha reaccione el doble de rápido que a 25 °C.',
        logrado: val => val.caso === 'temperatura' && veces3(val) >= 2,
        pista: 'Sube la temperatura con + y mira los destellos.', bien: 'Al calentar, muchos más choques traen la energía para pasar la barrera.' },
      { texto: 'Con «Concentrar», haz que la derecha vaya 5 veces más rápido que con 4 + 4.',
        logrado: val => val.caso === 'concentracion' && veces3(val) >= 5,
        bien: 'Con más de cada reactivo, cada A tiene más B con quien chocar.' },
      { texto: 'Con «Moler el sólido», deja expuesta el triple de superficie que el sólido entero.',
        logrado: val => val.caso === 'superficie' && C3.area(val.trozos) === 3,
        bien: '27 trozos tienen el triple de superficie: el triple de choques con B.' },
      { texto: 'Con «Catalizador», haz que la derecha vaya 3 veces más rápido que la izquierda.',
        logrado: val => val.caso === 'catalizador' && val.cat === 'si' && veces3(val) >= 3,
        pista: 'Pon el catalizador y prueba otra temperatura.', bien: 'En frío el catalizador pesa más: con la barrera alta, casi nada pasaba.' },
      { texto: 'En «La barrera», haz que pase al menos 1 de cada 4 partículas.',
        logrado: val => val.caso === 'barrera' && fracB(val) >= 0.25,
        pista: 'Calienta al máximo y mira: ¿alcanza? Prueba bajar la loma.', bien: 'Solo bajando la barrera: sin catalizador, ni a 150 °C pasa 1 de cada 4.' },
      { texto: 'Guarda la barrera en frío y en caliente, igual catalizador, con el doble que pasa.',
        logrado: (val, g) => val.caso === 'barrera' && g.some(x => x.caso === 'barrera' && x.T === val.T && x.cat === val.cat)
          && g.some(x => x.caso === 'barrera' && x.cat === val.cat && (fracB(val) / fracB(x) >= 2 || fracB(x) / fracB(val) >= 2)),
        testigo: [{ caso: 'barrera', T: 0, n: 8, trozos: 8, cat: 'no', t: 0 }, { caso: 'barrera', T: 150, n: 8, trozos: 8, cat: 'no', t: 0 }],
        bien: 'La loma no cambió: cambió cuántas partículas traen la energía para subirla.' },
    ],
  };
  const LAB = [
    MESA_CHOQUES,
    {
      id: 'curva-con-todo', titulo: 'La curva con todo', pieza: 'ejes',
      consigna: 'La reacción corre sola (12 min en 6 s). Elige el orden, k y [A]₀, y mira cuánto queda en cada instante.',
      controles: [
        { id: 'o', etiqueta: 'Orden', opciones: [1, 2, 0].map(k => ({ valor: k, texto: ORDEN[k] })) },
        { id: 'k', etiqueta: 'k', min: 0.05, max: 0.5, paso: 0.05, inicio: 0.2, decimales: 2 },
        { id: 'a0', etiqueta: '[A]₀', color: 'c-o', min: 0.2, max: 1, paso: 0.1, inicio: 0.8, unidad: 'mol/L', decimales: 1 },
        { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 12, paso: 0.5, inicio: 5, unidad: 'min', decimales: 1, auto: { velocidad: 2 } },
      ],
      dibujo: val => ({ datos: labCurva(val), estado: {} }),
      lectura: val => [`Orden ${ORDEN[val.o]} · k ${f(val.k, 2)} · ${f(val.t, 1)} min: de ${f(val.a0, 1)} a ${f(labConc(val, val.t), 2)} mol/L`],
      arrastres: [{ id: 'instante', etiqueta: 'instante sobre la curva', color: 'c-i',
        donde: val => { const g = EJ(labCurva(val)); return { x: g.X(val.t), y: g.Y(labConc(val, val.t)) }; },
        mover: (pt, val) => ({ t: xyEn(labCurva(val), pt).x }) }],
      invitaciones: [
        { texto: 'En primer orden, pon el instante justo en una vida media.',
          logrado: val => val.o === 1 && val.t > 0 && Math.abs(labConc(val, val.t) / val.a0 - 0.5) < 0.01,
          bien: 'Queda la mitad. Cambia [A]₀: ¿se corre ese instante?' },
        { texto: 'Con orden cero, busca el primer instante en que se acaba el reactivo.',
          logrado: val => val.o === 0 && val.t > 0 && labConc(val, val.t) < 1e-9 && labConc(val, val.t - 0.5) > 1e-9,
          bien: 'En orden cero baja lo mismo cada minuto, hasta acabarse.' },
        { texto: 'Haz que en el instante quede menos del 10 % del inicio.',
          logrado: val => labConc(val, val.t) < 0.1 * val.a0,
          bien: 'Casi no queda. ¿Qué orden tarda más en llegar ahí?' },
        { texto: 'Guarda dos casos de orden uno: mismo k e instante, distinta [A]₀.',
          logrado: (val, guardados) => val.o === 1 && guardados.some(g => g.o === 1 && g.k === val.k && g.t === val.t && g.a0 !== val.a0)
            && guardados.some(g => g.o === val.o && g.k === val.k && g.t === val.t && g.a0 === val.a0),
          bien: 'En los dos queda la misma fracción: el primer orden no mira cuánto había.' },
      ],
    },
    {
      id: 'perfil-catalizador', titulo: 'El perfil con catalizador', pieza: 'ejes',
      consigna: 'Cambia la barrera y los productos. Pon el catalizador y compara las dos cimas: ¿cambia ΔH?',
      controles: [
        { id: 'ea', etiqueta: 'Eₐ', color: 'c-i', min: 20, max: 120, paso: 10, inicio: 80, unidad: 'kJ/mol', decimales: 0 },
        { id: 'dh', etiqueta: 'ΔH', color: 'c-i', min: -60, max: 20, paso: 10, inicio: -40, unidad: 'kJ/mol', decimales: 0 },
        { id: 'cat', etiqueta: 'Catalizador', opciones: [{ valor: 'no', texto: 'Sin' }, { valor: 'si', texto: 'Con (Eₐ a la mitad)' }] },
      ],
      dibujo: val => ({ datos: labPerfil(val), estado: {} }),
      lectura: val => [val.cat === 'si' ? 'Con catalizador: ' : 'Sin catalizador: ', Ea_, ` = ${f(eaVista(val), 0)} · `, dH_, ` = ${f(val.dh, 0)} · inversa ${f(eaVista(val) - val.dh, 0)} kJ/mol`],
      arrastres: [
        { id: 'cima', etiqueta: 'cima sin catalizador (energía de activación)', color: 'c-i',
          donde: val => { const g = EJ(labPerfil(val)); return { x: g.X(4.5), y: g.Y(RL + val.ea) }; },
          mover: (pt, val) => ({ ea: xyEn(labPerfil(val), pt).y - RL }) },
        { id: 'productos', etiqueta: 'nivel de los productos (calor de reacción)', color: 'c-i',
          donde: val => { const g = EJ(labPerfil(val)); return { x: g.X(9.2), y: g.Y(RL + val.dh) }; },
          mover: (pt, val) => ({ dh: xyEn(labPerfil(val), pt).y - RL }) },
      ],
      invitaciones: [
        { texto: 'Haz una reacción endotérmica: los productos más arriba que los reactivos.',
          logrado: val => val.dh > 0,
          bien: 'Ahora absorbe calor. ¿La barrera de vuelta es mayor o menor que la de ida?' },
        { texto: 'Consigue que la reacción inversa tenga una barrera de 150 kJ/mol.',
          logrado: val => eaVista(val) - val.dh === 150,
          bien: 'La vuelta sube desde los productos: Eₐ más lo que bajaron.' },
        { texto: 'Con catalizador, deja la barrera en solo 20 kJ/mol.',
          logrado: val => val.cat === 'si' && labEaCat(val) === 20,
          bien: 'La cima bajó y los productos no se movieron. ¿Qué pasó con ΔH?' },
        { texto: 'Guarda el mismo perfil sin catalizador y con él.',
          logrado: (val, guardados) => guardados.some(g => g.cat !== val.cat && g.ea === val.ea && g.dh === val.dh)
            && guardados.some(g => g.cat === val.cat && g.ea === val.ea && g.dh === val.dh),
          bien: 'Dos cimas y un mismo ΔH: el catalizador abre otro camino, no cambia el balance.' },
      ],
    },
  ];

  // Letras de la unidad (regla letras-datos): toda letra que aparece en datos o enunciados se explica aquí.
  const LETRAS_U = { A: 'un reactivo', B: 'otro reactivo', C: 'un producto', P: 'un producto', v: 'velocidad de reacción, en mol/(L·min) o mol/(L·s)', t: 'tiempo', 'Δt': 'tiempo que pasa', T: 'temperatura, en °C',
    E: 'energía, en kJ/mol', 'Eₐ': 'energía de activación, en kJ/mol', 'ΔH': 'calor de reacción, en kJ/mol', k: 'constante de velocidad', x: 'orden respecto de A', y: 'orden respecto de B',
    a: 'coeficiente de A en la ecuación', f: 'factor por el que se multiplica una concentración', q: 'lo que se multiplica la velocidad por cada 10 °C', n: 'número de vidas medias',
    L: 'arista de un cubo, en cm', V: 'volumen de gas, en mL', M: 'masa molar, en g/mol' };
  const HISTORIA = {
    texto: 'Una reacción posible puede ser demasiado lenta para verla en una clase, o tan rápida que no se alcanza a medir. Ese problema separó el estudio de la velocidad del balance de materia. En 1889, Svante Arrhenius relacionó la constante de velocidad con la temperatura mediante una energía de activación. Esa relación ayuda a interpretar mediciones, pero no revela por sí sola el mecanismo.',
    pregunta: '¿Cómo medirías algo que cambia mientras lo mides?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §12.3 y §12.5', url: 'https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws' },
  };
  const PROBAR = { P1, P2, P3, P4, P5, P6, MISION1, MISION2, R2, V0, T0, K5, REF5, C06, TH6, M4, ET4, d4, conc, vMedia, cimaDe, factor3, v5, queda6, papel4, verEtapas, pintar, labConc, labEaCat };
  return {
    unidad: 'quimica.cinetica-quimica',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/cinetica/motor.js', '/plantillas/cinetica-practica/motor.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-cinetica.js',
      '/nucleo/choques3d.js', '/nucleo/kit/piezas/quim-choques-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/cinetica-quimica.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: { 'choques-3d': ['factores-velocidad'], 'curva-con-todo': ['vida-media'], 'perfil-catalizador': ['perfil-energia', 'catalizador-mecanismo'] },
    ideas: [velocidad, perfilEnergia, factores, catalizador, orden, vidaMedia],
    _probar: PROBAR,
  };
});
