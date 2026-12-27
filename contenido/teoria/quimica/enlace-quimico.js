/*
 * Teoría de «Enlace químico» (quimica.enlace-quimico). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/propiedades-periodicas.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 *
 * Etapa 6 del plan de calidad (19 nov 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md): la unidad de
 * antes, «Enlace químico y fuerzas intermoleculares», se partió en dos (docs/etapa6/propuesta-quimica.md §3 y §12). Aquí
 * queda cómo se unen los átomos; la forma, la hibridación, la polaridad de la molécula y las fuerzas entre moléculas
 * pasaron a quimica.geometria-molecular, con su avance (partición partidoEN, nucleo/avance.js).
 * Cinco ideas, en este orden y con estos id: 1 «Iónico, covalente y metálico» (`tres-enlaces`), 2 «Enlace iónico: iones
 * y fórmula» (`enlace-ionico`, nueva), 3 «Estructuras de Lewis y octeto» (`lewis-octeto`), 4 «Enlace dativo y
 * excepciones al octeto» (`dativo-excepciones`, nueva) y 5 «Resonancia» (`resonancia`). Lleva calidad: 2 desde el 19 nov
 * (lector en frío y auditor).
 *
 * Mapa de colores (propuesta §8A, un color fijo por magnitud): Z naranja (c-o), electronegatividad y ΔEN turquesa (c-i),
 * electrones (de valencia, pares, puntos, los que pasan de un átomo a otro) violeta (c-f), carga (del ion, parcial δ,
 * formal) carmín (c-h); tipos de enlace, fórmulas y símbolos en tinta; sin verde. Cada ficha lleva su magnitud (m) y la
 * prueba de la unidad revisa que su color sea el del mapa.
 * Objetos de la primera pantalla (quim-enlace, de prueba): el probador con el vaso (1), la sal en la cuchara (2), el
 * aire por la ventana (3), el limpiador con amoníaco (4) y la tiza (5).
 * Nada de nombres de compuestos ni de funciones: se dicen por su fórmula (Nomenclatura inorgánica es la que sigue).
 *
 * Datos (con su fuente; no van al alumno):
 *   electronegatividad: Pauling revisada por Allred (1961), tabla del CRC (las mismas de Propiedades periódicas y del motor
 *     de plantillas/enlace);
 *   Lewis, cargas formales y resonancia de átomo central: el motor de plantillas/enlace (regla 1), con sus casos;
 *   puntos de fusión de libro, con «unos»: NaCl 801 °C, KCl 770 °C, MgO 2852 °C, Cu 1085 °C, Fe 1538 °C, Al 660 °C, la
 *     parafina unos 60 °C, el hielo 0 °C (CRC Handbook).
 * Errores: docs/investigacion/atomo-enlace-ideas-erroneas.md (EN1 a EN7); los QM- son hipótesis nuevas de esta unidad.
 * Cuentas rehechas aparte en scratchpad (e6-quimica/cuentas-a.js), por otro camino que el de este archivo.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de plantillas/enlace da los electrones de valencia, la ΔEN, el Lewis de átomo central y la resonancia.
  // nucleo/enlace3d.js arma el trozo de sólido de la mesa 3D «Red o moléculas» (Mesa 3.0, 17 dic).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/enlace/motor.js'), require('../../../nucleo/enlace3d.js'))
    : fabrica(root.Kit, root.MotorEnlace, root.Enlace3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M, S3D) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    r.baraja = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return r;
  }
  // ---------- Colores, fichas y letras ----------
  const COLORES = { z: 'o', en: 'i', e: 'f', carga: 'h' };
  const ficha = m => t => ({ v: `c-${COLORES[m]}`, t: String(t), m });
  const Pz = ficha('z'), Ne = ficha('en'), El = ficha('e'), Cq = ficha('carga');
  const ENf = Ne('EN'), dENf = Ne('ΔEN');
  const letra = L => ({ negrita: [L] });
  const SEP = '   ·   ';
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = x => String(x).split('').map(c => SUP[c] || c).join('');
  const SUBS = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sub = x => (x === 1 ? '' : String(x).split('').map(c => SUBS[c]).join(''));
  // Opciones de una pregunta: la primera es la correcta; las demás, [texto, error, siFuera]. Sin repetidas.
  function ops(correcta, ...malas) {
    const vistos = new Set([correcta]), out = [{ id: 'c', texto: correcta, correcta: true }];
    malas.forEach(([texto, error, siFuera], k) => { if (texto && !vistos.has(texto)) { vistos.add(texto); out.push({ id: `e${k}`, texto, error, siFuera }); } });
    return out.slice(0, 4);
  }
  const vf = l => l.map(x => (x ? 'V' : 'F')).join('');
  const ROMANO = ['I', 'II', 'III'];
  // V/F de tres afirmaciones de un banco [[texto, verdad, por qué, datos?]…], con un distractor por afirmación invertida.
  // `evitar`: un trío de índices que ya sale en un ejemplo (su V/F); si toca, el tercero se cambia por el cuarto del banco.
  function vfDe(r, banco, datosBase, evitar) {
    let idx = r.baraja(banco.map((_, i) => i)).slice(0, 3).sort((a, b) => a - b);
    if (evitar && idx.join() === evitar.join()) idx = [idx[0], idx[1], 3];
    const tres = idx.map(i => banco[i]), bien = tres.map(x => x[1]);
    const o = [{ id: 'c', texto: vf(bien), correcta: true }];
    tres.forEach((x, i) => { const otra = bien.slice(); otra[i] = !otra[i]; o.push({ id: `vf${i}`, texto: vf(otra), error: x[1] ? 'QM-VF-NIEGA' : 'QM-VF-ACEPTA', siFuera: `Las otras dos están bien juzgadas, pero la ${ROMANO[i]} es ${x[1] ? 'verdadera' : 'falsa'}: ${x[2]}.` }); });
    const clave = tres.find(x => !x[1]) || tres[0], kc = tres.indexOf(clave);
    const datos = [...new Set([...(datosBase || []), ...tres.flatMap(x => x[3] || [])])];
    return { pregunta: ['Indica verdadero (V) o falso (F). ', ...tres.map((x, i) => `${ROMANO[i]}. ${x[0]} `)], datos, opciones: o,
      solucion: { texto: `${tres.map((x, i) => `${i === 2 ? 'y la ' : 'la '}${ROMANO[i]} es ${x[1] ? 'verdadera' : 'falsa'}`).join(', ').replace(/^l/, 'L').replace(', y', ' y')}. La ${ROMANO[kc]} es ${clave[1] ? 'verdadera' : 'falsa'} porque ${clave[2]}.` } };
  }

  // ---------- Datos de los elementos (del motor; los metales que el motor no trae, de la misma tabla de Allred) ----------
  const EXTRA = { Cu: [29, 1.90, true, 'cobre', 1], Fe: [26, 1.83, true, 'hierro', 2], Zn: [30, 1.65, true, 'cinc', 2], Ag: [47, 1.93, true, 'plata', 1] };
  const el = s => (EXTRA[s] ? { simbolo: s, Z: EXTRA[s][0], en: EXTRA[s][1], metal: true, nombre: EXTRA[s][3], valencia: EXTRA[s][4] } : M.elemento(s));
  const EN = s => el(s).en;
  // La EN siempre con dos decimales («2,20», no «2,2»; lector en frío, 19 nov), como en Propiedades periódicas.
  const f2 = x => x.toFixed(2).replace('.', ',');
  const enTxt = s => f2(EN(s));
  const nombre = s => el(s).nombre;
  const dEN = (a, b) => Math.round(Math.abs(EN(a) - EN(b)) * 100) / 100;
  const mayorEN = (a, b) => (EN(a) >= EN(b) ? a : b);
  const enLinea = ss => `EN: ${ss.map(s => `${s} ${enTxt(s)}`).join('; ')}`;
  // Las líneas de Datos que se repiten.
  const D = {
    delta: 'ΔEN = EN del mayor − EN del menor',
    guia: 'Guía de ΔEN: 1,7 o más suele ser iónico; menos de 1,7, covalente polar; 0, covalente apolar',
    metales: 'Metales: a la izquierda de la escalera de la tabla (litio, sodio, potasio, magnesio, calcio, aluminio, hierro, cobre, cinc, plata)',
    noMetales: 'No metales: a la derecha de la escalera (hidrógeno, carbono, nitrógeno, oxígeno, flúor, fósforo, azufre, cloro, bromo, yodo)',
    carga: 'Carga de un ion = protones − electrones',
    tipos: 'Iónico: metal con no metal. Covalente: solo no metales. Metálico: un metal solo',
    corre: 'El par compartido se corre hacia el átomo de mayor EN',
  };

  // ---------- Idea 1 (rehecha, 19 nov): iónico, covalente y metálico ----------
  // Propuesta A1. Objeto de la primera pantalla: el probador de foquito con el vaso (quim-enlace, de prueba).
  // Cambia: lo que tocan los cables · Permanece: el foquito, que prende si algo con carga se mueve · Progresa: del metal
  // al agua con sal y a lo que no prende · Se reserva: lo que hay dentro del grano de sal (Predice), sin lupa en el juego
  // · Debe verse: que la sal seca no prende y disuelta sí.
  // Errores: EN1 (el NaCl hecho de moléculas; 92 % en Kumpha y otros 2014), EN2 (átomos neutros), EN5 (clasificar al
  // revés), QM-TIPO-METAL (llamar metálico a un compuesto con un metal), QM-SIN-ENLACE, QM-POL-IGUALES (polar con átomos
  // iguales), QM-DELTA-SIGNO (el δ− al que jala menos), QM-HF-CORTE (el corte de 1,7 por encima de los elementos),
  // QM-CONDUCE-IONICO (el iónico conduce sólido; trampa 31 de San Marcos).
  const MATERIALES = {
    cobre: { texto: 'Cable de cobre', prende: 2, lee: 'Con el cobre, que es un metal, el foquito prende fuerte.' },
    sal: { texto: 'Trozo de sal', prende: 0, lee: 'La sal seca no prende el foquito, aunque sea la misma sal.' },
    'agua-sal': { texto: 'Agua con sal', prende: 2, lee: 'El agua con sal prende el foquito; la destilada, no.' },
    'agua-azucar': { texto: 'Agua con azúcar', prende: 0, lee: 'El agua con azúcar no prende el foquito, igual que la destilada.' },
    agua: { texto: 'Agua destilada', prende: 0, lee: 'El agua destilada no prende el foquito: no tiene nada disuelto.' },
  };
  const probador = (m, nombreObj) => ({ pieza: 'quim-enlace', datos: { vista: 'objeto', objeto: 'probador', contenido: m, prende: MATERIALES[m].prende, nombre: nombreObj }, estado: {} });
  const OBJ = (objeto, o) => ({ pieza: 'quim-enlace', datos: Object.assign({ vista: 'objeto', objeto }, o), estado: {} });
  // La lupa de «Mira»: partículas con la paleta de elementos (un dibujo de partículas, sin variables).
  // Los iones en carmín (el color de la carga) y los electrones en violeta, como en el resto de la unidad (lector en frío,
  // 19 nov: el ⊕ gris y el ⊖ verde de la paleta de elementos chocaban con el «Na⁺ Cl⁻» carmín del texto).
  const ATOMOS = { Na: { color: 'h', estilo: 'punto', r: 6, carga: '+' }, Cl: { color: 'h', estilo: 'hueco', r: 8, carga: '-' }, Cu: { color: 'h', estilo: 'punto', r: 7, carga: '+' },
    e: { color: 'f', estilo: 'lleno', r: 2.5 }, O: { el: 'O', estilo: 'lleno', r: 6 }, H: { el: 'H', estilo: 'hueco', r: 4 }, C: { el: 'C', estilo: 'lleno', r: 6 } };
  const ESPECIES = { H2O: [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]] };
  function red(a, b, cols, filas, x0, x1, y0, y1, extra = {}) {
    const out = [];
    for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) {
      const e = b && (i + j) % 2 ? b : a;
      out.push(Object.assign({ e, n: 1, x: x0 + (x1 - x0) * j / (cols - 1), y: y0 + (y1 - y0) * i / (filas - 1) }, extra));
    }
    return out;
  }
  // Iones sueltos en el agua: posiciones fijas, desordenadas (sin azar: la figura es pura).
  const SUELTOS = [[0.18, 0.2, 'Na'], [0.62, 0.15, 'Cl'], [0.4, 0.42, 'Cl'], [0.82, 0.38, 'Na'], [0.22, 0.7, 'Cl'], [0.58, 0.68, 'Na'], [0.85, 0.82, 'Cl'], [0.4, 0.88, 'Na']];
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: ATOMOS, especies: ESPECIES, alto: 150, separacion: 22, cajas,
    alt: 'Lupa (modelo, no a escala): partículas dentro de cada material.' }, extra), estado: {} });
  const CAJA_SAL = { titulo: 'Sal seca', forma: 'caja', particulas: red('Na', 'Cl', 4, 5, 0.14, 0.86, 0.1, 0.9) };
  const CAJA_AGUA_SAL = { titulo: 'Agua con sal', forma: 'vaso', nivel: 0.92, particulas: SUELTOS.map(([x, y, e]) => ({ e, n: 1, x, y })) };
  const CAJA_COBRE = { titulo: 'Cobre', forma: 'caja', particulas: [...red('Cu', null, 3, 4, 0.2, 0.8, 0.14, 0.86), { e: 'e', n: 9 }] };
  const desde = (c, k) => Object.assign({}, c, { particulas: c.particulas.map(p => Object.assign({}, p, { desde: k })) });

  // Sustancias para clasificar por sus elementos: fórmula, elementos, tipo.
  const TIPO_TXT = { ionico: 'Iónico', covalente: 'Covalente', metalico: 'Metálico' };
  const tipoPorElementos = els => { const m = els.filter(s => el(s).metal), nm = els.filter(s => !el(s).metal); return m.length && nm.length ? 'ionico' : m.length ? 'metalico' : 'covalente'; };
  const SUST_A = [['KBr', ['K', 'Br']], ['Fe', ['Fe']], ['CO₂', ['C', 'O']], ['MgO', ['Mg', 'O']], ['Al', ['Al']], ['NH₃', ['N', 'H']], ['CaF₂', ['Ca', 'F']], ['Cl₂', ['Cl']],
    ['Cu', ['Cu']], ['CH₄', ['C', 'H']], ['Li₂O', ['Li', 'O']], ['H₂S', ['H', 'S']], ['Zn', ['Zn']], ['NaI', ['Na', 'I']]];
  const SUST_R = [['KCl', ['K', 'Cl']], ['Ag', ['Ag']], ['PCl₃', ['P', 'Cl']], ['CaO', ['Ca', 'O']], ['Mg', ['Mg']], ['SO₂', ['S', 'O']], ['Na₂S', ['Na', 'S']], ['N₂', ['N']]];
  const clase = s => (el(s).metal ? 'metal' : 'no metal');
  const quien = (fo, els) => (fo === els[0] ? `${nombre(fo)} (${fo})` : fo);
  const elemTxt = els => els.map(s => `${s} (${clase(s)})`).join(' y ');
  const POR_QUE = {
    ionico: 'Se unen un metal y un no metal: el metal cede electrones al no metal, y quedan iones de carga opuesta que se atraen.',
    covalente: 'Solo hay no metales, y ninguno cede sus electrones con facilidad, así que sus átomos se unen compartiendo pares de electrones.',
    metalico: 'Es un metal solo: sus átomos sueltan electrones, que se mueven entre todos ellos como un mar común.',
  };
  const SI_TIPO = {
    ionico: ['QM-IONICO-MAL', 'Sería iónico si un metal le cediera electrones a un no metal.'],
    covalente: ['EN5', 'Sería covalente si solo hubiera no metales, que comparten pares porque ninguno cede electrones.'],
    metalico: ['QM-TIPO-METAL', 'Sería metálico si hubiera un metal solo; con un no metal al lado, el metal le cede electrones.'],
  };
  function casoTipo(r) {
    const [fo, els] = r.de(SUST_A), t = tipoPorElementos(els);
    const malas = Object.keys(TIPO_TXT).filter(k => k !== t).map(k => [TIPO_TXT[k], SI_TIPO[k][0], `${SI_TIPO[k][1]} Aquí hay ${elemTxt(els)}, así que el enlace es ${TIPO_TXT[t].toLowerCase()}.`]);
    return {
      pregunta: `¿Qué tipo de enlace une las partículas del ${quien(fo, els)}?`,
      datos: [D.metales, D.noMetales, D.tipos],
      opciones: ops(TIPO_TXT[t], ...malas, ['Ninguno: sus átomos están sueltos', 'QM-SIN-ENLACE', 'Sería así si sus átomos anduvieran sueltos, cada uno por su lado. Aquí están unidos y forman una sustancia estable.']),
      solucion: { texto: POR_QUE[t], ecuacion: [`${fo}: ${elemTxt(els)} → enlace ${TIPO_TXT[t].toLowerCase()}`] },
    };
  }
  // Propiedades de un sólido → tipo de enlace (valores de libro con «unos»).
  const PROPS = [
    ['ionico', 'Un sólido blanco y duro funde a unos 770 °C. No conduce la corriente cuando está sólido; disuelto en agua, sí.'],
    ['ionico', 'Un sólido funde a unos 2800 °C, se quiebra al golpearlo y conduce la corriente solo cuando está fundido.'],
    ['metalico', 'Un sólido brillante funde a unos 1085 °C, se deja estirar en alambres y conduce la corriente en estado sólido.'],
    ['metalico', 'Un sólido gris funde a unos 660 °C, se lamina en hojas delgadas y conduce la corriente y el calor en estado sólido.'],
    ['covalente', 'Un sólido blanco y blando funde a unos 60 °C y no conduce la corriente, ni sólido ni fundido.'],
    ['covalente', 'Un líquido hierve a unos 77 °C, no conduce la corriente y no se mezcla con el agua.'],
  ];
  const D_PROPS = ['Iónico: sólido de alto punto de fusión; conduce fundido o disuelto, no sólido', 'Metálico: conduce sólido; brilla y se deja laminar',
    'Covalente molecular: punto de fusión bajo; no conduce'];
  function casoPropiedades(r) {
    const [t, txt] = r.de(PROPS);
    const SI = {
      ionico: ['QM-CONDUCE-IONICO', 'Sería iónico si condujera solo fundido o disuelto: en el sólido, sus iones están fijos en la red y no llevan la corriente.'],
      covalente: ['QM-PF-ALTO', 'Sería covalente molecular si fundiera a baja temperatura y no condujera: sus moléculas se separan con poco calor y no tienen carga.'],
      metalico: ['QM-CONDUCE-METAL', 'Sería metálico si condujera también en estado sólido, gracias a los electrones que se mueven entre sus átomos.'],
    };
    return {
      pregunta: `${txt} ¿Qué tipo de enlace tiene?`,
      datos: D_PROPS,
      opciones: ops(TIPO_TXT[t], ...Object.keys(TIPO_TXT).filter(k => k !== t).map(k => [TIPO_TXT[k], SI[k][0], SI[k][1]]),
        ['No se puede saber sin su fórmula', 'QM-SIN-LEY', 'Sí se puede saber: la temperatura de fusión y la manera de conducir la corriente delatan el tipo de enlace.']),
      solucion: { texto: { ionico: 'Conduce solo fundido o disuelto, porque recién ahí sus iones quedan libres para moverse. Funde a alta temperatura porque sus iones se atraen con fuerza.', metalico: 'Conduce en estado sólido porque tiene electrones que se mueven entre sus átomos; un sólido iónico o uno molecular no conducen así.', covalente: 'Cambia de estado a baja temperatura porque sus moléculas se separan con poco calor, y no conduce porque las moléculas no tienen carga.' }[t],
        ecuacion: [`enlace ${TIPO_TXT[t].toLowerCase()}`] },
    };
  }
  // Pares por ΔEN: los tres tipos, sin el HF y sin diferencias chicas entre átomos distintos (la guía no se pone de acuerdo).
  const PARES_DEN = [['Na', 'Cl'], ['K', 'F'], ['Mg', 'O'], ['Ca', 'O'], ['Li', 'F'], ['K', 'Cl'], ['H', 'Cl'], ['H', 'O'], ['N', 'H'], ['C', 'O'], ['P', 'Cl'], ['C', 'Cl'],
    ['S', 'O'], ['Cl', 'Cl'], ['O', 'O'], ['N', 'N'], ['H', 'H'], ['F', 'F']];
  const tipoDEN = (a, b) => (a === b ? 'apolar' : dEN(a, b) >= 1.7 ? 'ionico' : 'polar');
  const TIPO_DEN = { ionico: 'Iónico', polar: 'Covalente polar', apolar: 'Covalente apolar' };
  const enlaceTxt = (a, b) => `${a}–${b}`;
  function casoDEN(r) {
    const [a, b] = r.baraja(r.de(PARES_DEN)), t = tipoDEN(a, b), d = dEN(a, b);
    const SI = {
      ionico: ['QM-DEN-IONICO', 'Sería iónico si se unieran un metal y un no metal, con una ΔEN de 1,7 o más: el metal le cedería su electrón al otro.'],
      polar: ['QM-POL-IGUALES', 'Sería covalente polar si se unieran dos no metales distintos, con una ΔEN menor que 1,7: el par se correría hacia el que jala más.'],
      apolar: ['QM-APOLAR-DIST', 'Sería apolar si los dos átomos jalaran igual el par, con una ΔEN de 0; aquí sus EN son distintas.'],
    };
    return {
      pregunta: a === b ? `¿Qué tipo de enlace une los dos átomos de la molécula ${a}₂?` : `¿Qué tipo de enlace hay entre ${nombre(a)} y ${nombre(b)} (${enlaceTxt(a, b)})?`,
      datos: [enLinea([...new Set([a, b])]), D.delta, D.guia],
      opciones: ops(TIPO_DEN[t], ...Object.keys(TIPO_DEN).filter(k => k !== t).map(k => [TIPO_DEN[k], SI[k][0], SI[k][1]]),
        ['Metálico', 'QM-TIPO-METAL', 'Sería metálico si los dos átomos fueran de un metal; aquí hay al menos un no metal.']),
      solucion: { texto: a === b ? 'Los dos átomos son iguales y jalan igual el par, así que el par queda al medio y ninguno queda con carga.' : t === 'ionico' ? 'Se unen un metal y un no metal, y la ΔEN pasa de 1,7: el metal cede su electrón y quedan iones que se atraen.' : 'Son dos no metales que jalan distinto el par, con una ΔEN menor que 1,7: lo comparten, pero corrido hacia el de mayor EN.',
        ecuacion: ['ΔEN = ', Ne(f2(d)), `: ${TIPO_DEN[t].toLowerCase()}`] },
    };
  }
  // Polares entre no metales: quién queda con δ−.
  const PARES_DELTA = [['H', 'Cl'], ['H', 'O'], ['N', 'H'], ['C', 'O'], ['P', 'Cl'], ['C', 'Cl'], ['S', 'O'], ['H', 'Br'], ['C', 'N'], ['H', 'S'], ['O', 'F'], ['N', 'Cl'], ['C', 'H'], ['B', 'F']];
  function casoDelta(r) {
    const [a, b] = r.baraja(r.de(PARES_DELTA)), m = mayorEN(a, b), o = m === a ? b : a;
    return {
      pregunta: `En el enlace ${enlaceTxt(a, b)}, ¿qué átomo queda con carga parcial negativa, δ−?`,
      datos: [enLinea([a, b])],
      opciones: ops(`El ${nombre(m)} (${m})`, [`El ${nombre(o)} (${o})`, 'QM-DELTA-SIGNO', `Sería así si el ${nombre(o)} tuviera la mayor EN. El par se corre hacia el ${nombre(m)}, que jala más.`],
        ['Ninguno: los dos comparten el par', 'QM-DELTA-CERO', 'Sería así si los dos átomos jalaran igual. Comparten el par, pero sus EN son distintas y el par se corre hacia uno.'],
        ['Los dos: el par está entre ellos', 'QM-DELTA-LOS-DOS', 'Sería así si el par quedara al medio. Está entre los dos, pero se corre hacia uno solo, el de mayor EN.']),
      solucion: { texto: `El par se corre hacia el ${nombre(m)}, que tiene la EN mayor y jala más. Por eso el ${nombre(m)} queda con δ−, un poco de carga negativa, y el ${nombre(o)}, del que se aleja el par, con δ+.`,
        ecuacion: [Ne(`EN (${m}) = ${enTxt(m)}`), ' > ', Ne(`EN (${o}) = ${enTxt(o)}`)] },
    };
  }

  // Ejemplos de la idea 1. Cuentas rehechas aparte (cuentas-a.js): Mg–O 3,44 − 1,31 = 2,13 · N–H 3,04 − 2,20 = 0,84 ·
  // H–O 1,24 > H–Cl 0,96 > H–N 0,84 · K–Cl 3,16 − 0,82 = 2,34 · H–F 3,98 − 2,20 = 1,78 · Z 19 → K (grupo 1), Z 17 → Cl.
  const EJEMPLOS_TIPOS = [
    { nivel: 1, titulo: 'La sal de potasio',
      enunciado: '¿Qué tipo de enlace hay en el KBr, el sólido que forman el potasio y el bromo?',
      datos: [D.metales, D.noMetales, D.tipos],
      solucion: [{ texto: 'El potasio es un metal y el bromo, un no metal: el potasio cede su electrón y quedan iones K⁺ y Br⁻ que se atraen.' }],
      respuesta: ['Iónico'] },
    { nivel: 1, titulo: 'El cable de la casa',
      enunciado: '¿Qué tipo de enlace une los átomos del cobre de un cable eléctrico?',
      datos: [D.metales, D.tipos],
      figura: probador('cobre', 'Un cable de cobre en el probador'),
      solucion: [{ texto: 'Hay un solo elemento y es un metal, así que no hay un no metal que reciba sus electrones. Sus átomos los sueltan a un mar común, y esos electrones que se mueven entre todos son los que hacen que el cable conduzca.' }],
      respuesta: ['Metálico'] },
    { nivel: 1, titulo: 'El gas de Camisea',
      enunciado: 'El gas natural de Camisea es sobre todo metano, CH₄. ¿Qué tipo de enlace une sus átomos?',
      datos: [D.noMetales, D.tipos],
      solucion: [{ texto: 'El carbono y el hidrógeno son no metales, y ninguno de los dos cede electrones al otro. Por eso comparten pares de electrones y forman moléculas de CH₄, sin iones.' }],
      respuesta: ['Covalente'] },
    { nivel: 1, titulo: 'La diferencia en el MgO',
      enunciado: '¿Cuánto vale la diferencia de electronegatividad, ΔEN, entre el magnesio y el oxígeno?',
      datos: [enLinea(['Mg', 'O']), D.delta],
      solucion: [{ texto: 'A la EN mayor, la del oxígeno, le resto la menor, la del magnesio, para que la diferencia salga positiva. Sale más de 1,7, como se espera cuando se unen un metal y un no metal.', ecuacion: ['ΔEN = ', Ne('3,44'), ' − ', Ne('1,31'), ' = ', Ne('2,13')] }],
      respuesta: ['ΔEN = ', Ne('2,13')] },
    { nivel: 1, titulo: 'La δ del H–Cl',
      enunciado: 'En el enlace H–Cl, ¿qué átomo queda con carga parcial negativa, δ−?',
      datos: [enLinea(['H', 'Cl'])],
      solucion: [{ texto: 'El cloro jala más el par compartido: el par se le acerca y ahí queda la carga parcial negativa.', ecuacion: [Ne('3,16'), ' > ', Ne('2,20')] }],
      respuesta: ['El cloro: ', Cq('δ−')] },
    { nivel: 2, titulo: 'Tres sustancias, tres enlaces',
      enunciado: 'Indica el tipo de enlace de cada una: CaO (calcio y oxígeno), Cl₂ (dos cloros) y Fe (hierro).',
      datos: [D.metales, D.noMetales, D.tipos, 'Dos átomos iguales jalan igual el par: covalente apolar'],
      solucion: [
        { texto: 'El CaO une un metal con un no metal, así que es iónico. El Cl₂ tiene un solo no metal: es covalente, y apolar porque los dos cloros jalan igual.' },
        { texto: 'El Fe es un metal solo, así que su enlace es metálico.', ecuacion: ['CaO iónico', SEP, 'Cl₂ covalente apolar', SEP, 'Fe metálico'] },
      ],
      respuesta: ['Iónico, covalente apolar y metálico'] },
    { nivel: 2, titulo: 'Un sólido que conduce disuelto',
      enunciado: 'Un sólido blanco y duro funde a unos 770 °C. No conduce la corriente cuando está sólido; disuelto en agua, sí. ¿Qué tipo de enlace tiene?',
      datos: D_PROPS,
      solucion: [
        { texto: 'Como no conduce cuando está sólido, no es un metal. Como disuelto sí conduce, tiene partículas con carga que se sueltan en el agua.' },
        { texto: 'Esas partículas son iones, y su alto punto de fusión lo confirma.' },
      ],
      respuesta: ['Iónico'] },
    { nivel: 2, titulo: 'El enlace del amoníaco',
      enunciado: 'En el enlace N–H del amoníaco, ¿cuánto vale ΔEN, qué tipo de enlace es y hacia qué átomo se corre el par?',
      datos: [enLinea(['N', 'H']), D.delta, D.guia, D.corre],
      solucion: [
        { texto: 'Resto las dos electronegatividades: la mayor menos la menor.', ecuacion: ['ΔEN = ', Ne('3,04'), ' − ', Ne('2,20'), ' = ', Ne('0,84')] },
        { texto: 'Son dos no metales que jalan distinto, así que el enlace es covalente polar, y el par se corre hacia el nitrógeno, que jala más.' },
      ],
      respuesta: ['ΔEN = ', Ne('0,84'), '; covalente polar, hacia el N'] },
    { nivel: 2, titulo: 'Por qué conduce el cable',
      enunciado: 'El cobre conduce la corriente en estado sólido y la sal, no. ¿Qué tiene el cobre que la sal sólida no tiene?',
      datos: ['La corriente pasa si hay algo con carga que se pueda mover'],
      solucion: [
        { texto: 'En el cobre, los átomos sueltan electrones a un mar común: esos electrones se mueven entre todos y llevan la corriente de un extremo al otro.' },
        { texto: 'En la sal sólida también hay cargas, los iones, pero cada uno está fijo en su lugar de la red, atraído por sus vecinos. Como no se mueven, no llevan la corriente.' },
      ],
      respuesta: ['Electrones que se mueven libres'] },
    { nivel: 2, titulo: 'Tres enlaces del hidrógeno',
      enunciado: 'Ordena los enlaces H–Cl, H–O y H–N del más polar al menos polar.',
      datos: [enLinea(['H', 'Cl', 'O', 'N']), D.delta],
      solucion: [
        { texto: 'Calculo la ΔEN de cada enlace.', ecuacion: ['H–O: ', Ne('1,24'), SEP, 'H–Cl: ', Ne('0,96'), SEP, 'H–N: ', Ne('0,84')] },
        { texto: 'Cuanto mayor es la diferencia, más se corre el par compartido hacia uno de los dos átomos y más polar es el enlace. Por eso el orden sigue al de las ΔEN, de la mayor a la menor.' },
      ],
      respuesta: ['H–O > H–Cl > H–N'] },
    { nivel: 3, titulo: 'Cada sustancia con su enlace',
      enunciado: '¿Qué tipo de enlace tienen, en este orden, el KCl, el H₂O y la plata (Ag)?',
      alternativas: ['Covalente, iónico y metálico', 'Iónico, covalente y metálico', 'Iónico, iónico y metálico', 'Metálico, covalente e iónico', 'Iónico, covalente y covalente'],
      datos: [D.metales, D.noMetales, D.tipos],
      solucion: [
        { texto: 'El KCl une un metal con un no metal: es iónico. El H₂O une dos no metales: es covalente. La plata es un metal solo, con enlace metálico.' },
        { texto: ['La ', letra('A'), ' invierte los dos primeros: llama covalente al KCl, que tiene un metal, e iónica al agua, que no lo tiene. La ', letra('C'), ' cree que el agua es iónica por tener oxígeno, pero el H y el O son no metales y comparten pares.'] },
        { texto: ['La ', letra('D'), ' llama metálico al KCl por tener un metal, pero con el cloro al lado el potasio cede su electrón y forma iones. La ', letra('E'), ' olvida que la plata es un metal: sola, su enlace es metálico.'] },
      ],
      respuesta: [letra('B'), ', iónico, covalente y metálico'] },
    { nivel: 3, titulo: 'Tres sólidos en el laboratorio',
      enunciado: 'X funde a unos 801 °C y conduce solo fundido. Q funde a unos 60 °C y no conduce. R conduce sólido y se lamina. ¿Qué enlace tiene cada uno?',
      alternativas: ['X metálico, Q iónico, R covalente', 'X covalente, Q iónico, R metálico', 'X iónico, Q metálico, R covalente', 'X iónico, Q covalente, R metálico', 'X metálico, Q covalente, R iónico'],
      datos: D_PROPS,
      solucion: [
        { texto: 'X funde a alta temperatura y conduce solo fundido, así que es iónico. Q funde bajo y no conduce: es covalente molecular. R conduce sólido, así que es metálico.' },
        { texto: ['La ', letra('A'), ' y la ', letra('E'), ' toman a X por metálico, pero un metal conduciría también sólido, y X solo conduce fundido. La ', letra('B'), ' llama iónico a Q, que funde a 60 °C: unos iones atados en red necesitan mucho más calor para separarse.'] },
        { texto: ['La ', letra('C'), ' cambia a Q y a R. El que conduce sólido es el metal, y el que funde bajo sin conducir está hecho de moléculas.'] },
      ],
      respuesta: [letra('D'), ', X iónico, Q covalente, R metálico'] },
    { nivel: 3, titulo: 'El caso del HF',
      enunciado: 'En el HF, el hidrógeno y el flúor tienen ΔEN = 1,78. ¿Qué afirmación es correcta?',
      alternativas: ['Es covalente polar: son dos no metales que comparten el par.', 'Es iónico: su ΔEN pasa de 1,7.', 'Es covalente apolar: el H y el F están unidos.',
        'Es metálico: el hidrógeno está en el grupo 1.', 'Es iónico: el flúor le quita el electrón al hidrógeno.'],
      datos: [enLinea(['H', 'F']), D.guia, D.noMetales],
      solucion: [
        { texto: 'El hidrógeno y el flúor son no metales: comparten el par, que se corre mucho hacia el flúor.' },
        { texto: 'La guía de 1,7 es una ayuda, no una ley: primero se mira qué elementos son, y aquí no hay ningún metal que ceda su electrón.' },
        { texto: ['La ', letra('B'), ' y la ', letra('E'), ' se guían solo por el corte de 1,7, pero el hidrógeno no le entrega su electrón al flúor: lo comparte. La ', letra('C'), ' olvida que el H y el F jalan muy distinto; apolar es solo cuando la ΔEN es 0.'] },
        { texto: ['La ', letra('D'), ' toma al hidrógeno por metal porque encabeza el grupo 1, pero el hidrógeno es un no metal.'] },
      ],
      respuesta: [letra('A'), ', covalente polar'] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F). I. La sal sólida conduce la corriente. II. En la molécula Cl₂, el par queda al medio. III. En un metal, hay electrones que se mueven entre sus átomos.',
      alternativas: ['VVV', 'VFV', 'FFV', 'VVF', 'FVV'],
      datos: D_PROPS,
      solucion: [
        { texto: 'I es falsa: en la sal sólida los iones no se mueven. II es verdadera: dos cloros jalan igual. III es verdadera: los electrones del metal se mueven entre sus átomos.', ecuacion: ['FVV'] },
        { texto: ['La ', letra('A'), ', la ', letra('B'), ' y la ', letra('D'), ' creen que la sal sólida conduce, pero sus iones están fijos en la red. La ', letra('B'), ' también corre el par del Cl₂, y la ', letra('D'), ' niega que el metal tenga electrones que se mueven.'] },
        { texto: ['La ', letra('C'), ' acierta con la sal, pero marca falsa la II. El par del Cl₂ sí queda al medio, porque los dos cloros son iguales y jalan con la misma fuerza.'] },
      ],
      respuesta: [letra('E'), ', FVV'] },
    { nivel: 3, titulo: 'Dos elementos sin nombre',
      enunciado: 'X tiene Z = 19 y Q, Z = 17. ¿Qué enlace hay en el compuesto de X con Q y cuál en la molécula Q₂?',
      alternativas: ['Covalente en los dos', 'Iónico en los dos', 'Iónico en X con Q; covalente apolar en Q₂', 'Metálico en X con Q; iónico en Q₂', 'Covalente polar en X con Q; iónico en Q₂'],
      datos: ['Gases nobles: Z = 2, 10, 18 y 36', D.metales, D.noMetales, D.tipos],
      solucion: [
        { texto: 'X viene justo después del argón (Z = 18), así que está en el grupo 1 y es un metal. Q viene justo antes: está en el grupo 17 y es un no metal.', ecuacion: [Pz('Z = 19'), ': grupo 1', SEP, Pz('Z = 17'), ': grupo 17'] },
        { texto: 'X con Q une un metal con un no metal, así que el enlace es iónico. En Q₂ se unen dos átomos iguales de un no metal: covalente apolar.' },
        { texto: ['La ', letra('A'), ' y la ', letra('E'), ' toman a X por no metal, pero el grupo 1 es de metales. La ', letra('B'), ' y la ', letra('D'), ' llaman iónico a Q₂, que no tiene metal: dos átomos iguales de cloro comparten el par.'] },
      ],
      respuesta: [letra('C'), ', iónico y covalente apolar'] },
  ];

  // «En el mundo» de la idea 1 (29 nov; docs/teoria.md, 4k): la filigrana de plata de Catacaos. Un metal solo deja que
  // sus capas de iones se deslicen dentro del mar de electrones; en la sal, correr una capa pone cargas iguales frente a
  // frente y el cristal se parte. Fuentes: Municipalidad de Catacaos (gob.pe, «Filigrana»: hilos finos de plata;
  // Patrimonio Cultural de la Nación, RDN 576/INC, 18 mar 2010) y LibreTexts («Metallic Bonds», «Structure and Bonding in
  // Metals»: los iones se reacomodan en el mar sin romper enlaces; en un iónico, la capa corrida junta cargas iguales).
  // No repite la apertura (la sal que no se derrite en la sartén) ni el cable de los ejemplos; no usa el foquito (Predice).
  const SVG_CAPAS = (() => {
    const fila = (x0, y, signos, color) => signos.map((s, k) => `<circle cx="${x0 + k * 34}" cy="${y}" r="13" style="fill:var(--card)" stroke="currentColor" stroke-width="2"/>
      <text x="${x0 + k * 34}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" style="fill:var(${color})">${s}</text>`).join('');
    const mar = (x0, y0) => [[0, 0], [17, 22], [51, 8], [85, 26], [119, 4], [34, 50], [68, 58], [102, 46], [10, 76], [90, 80]]
      .map(([dx, dy]) => `<circle cx="${x0 + dx}" cy="${y0 + dy}" r="3.5" style="fill:var(--c-f)"/>`).join('');
    return `<svg viewBox="0 0 520 300" width="520" height="300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <line x1="260" y1="12" x2="260" y2="288" style="stroke:var(--line)" stroke-width="2"/>
    <text x="130" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">Plata: se estira</text>
    <text x="390" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">Sal: se parte</text>
    ${mar(62, 82)}
    ${fila(62, 100, ['+', '+', '+', '+', '+'], '--c-h')}
    ${fila(96, 150, ['+', '+', '+', '+', '+'], '--c-h')}
    <path d="M70 196H170" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M160 188l12 8l-12 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="130" y="232" text-anchor="middle" font-size="16" style="fill:var(--muted)">la capa de abajo se corre</text>
    <text x="130" y="256" text-anchor="middle" font-size="16" style="fill:var(--muted)">y el mar de electrones</text>
    <text x="130" y="280" text-anchor="middle" font-size="16" style="fill:var(--muted)">la sigue uniendo</text>
    ${fila(322, 100, ['+', '−', '+', '−', '+'], '--c-h')}
    ${fila(322, 150, ['+', '−', '+', '−', '+'], '--c-h')}
    ${[0, 2, 4].map(k => `<path d="M${322 + k * 34} 116V134" style="stroke:var(--c-h)" stroke-width="2.5" stroke-dasharray="3 3"/>`).join('')}
    <path d="M330 196H430" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M420 188l12 8l-12 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="390" y="232" text-anchor="middle" font-size="16" style="fill:var(--muted)">la capa de abajo se corre</text>
    <text x="390" y="256" text-anchor="middle" font-size="16" style="fill:var(--muted)">y quedan cargas iguales</text>
    <text x="390" y="280" text-anchor="middle" font-size="16" style="fill:var(--muted)">frente a frente</text>
  </svg>`;
  })();
  const MUNDO_TRES = {
    hecho: 'En Catacaos, la plata se estira en hilos finísimos',
    parrafos: [
      'En Catacaos, en Piura, los artesanos de la filigrana estiran la plata en hilos muy finos y con ellos tejen aretes, broches y figuras. Ese arte es Patrimonio Cultural de la Nación desde 2010. Un grano de sal, en cambio, no se deja estirar: si lo aprietas con fuerza o lo golpeas, se parte en pedacitos.',
      'La plata es un metal solo, así que sus iones están metidos en un mar de electrones que comparten todos. Cuando el artesano la estira, las capas de iones se deslizan unas sobre otras, y el mar de electrones las sigue uniendo en su nuevo lugar.',
      ['La sal une un metal con un no metal, y basta correr una capa de sus iones para que las cargas iguales queden frente a frente:',
        { linea: [Cq('Na⁺'), ' frente a ', Cq('Na⁺'), SEP, Cq('Cl⁻'), ' frente a ', Cq('Cl⁻')] },
        'Esas cargas iguales se rechazan, y por eso el grano se parte justo por la capa que se corrió.'],
    ],
    figura: { svg: SVG_CAPAS, alt: 'Dos paneles. A la izquierda, la plata: dos capas de iones positivos dentro de un mar de electrones; la capa de abajo se corre y el mar la sigue uniendo. A la derecha, la sal: dos capas de iones positivos y negativos; al correrse la de abajo, quedan cargas iguales frente a frente y el cristal se parte.' },
    pregunta: {
      texto: 'Un artesano quiere hacer hilos con tres materiales sólidos. ¿Cuál se dejará estirar sin romperse?',
      opciones: [
        { id: 'c', texto: 'Un trozo de cobre', correcta: true },
        { id: 'sal', texto: 'Un cristal de sal de roca, duro y brillante', error: 'QM-BRILLO-METAL',
          siFuera: 'Es cierto que un cristal de sal brilla y es duro. Pero une un metal con un no metal: al correr una capa de iones, las cargas iguales quedan frente a frente, se rechazan y el cristal se parte.' },
        { id: 'azufre', texto: 'Un trozo de azufre, amarillo como el oro', error: 'QM-COLOR-METAL',
          siFuera: 'Es cierto que el azufre se parece al oro por su color. Pero es un no metal: sus átomos comparten pares con vecinos fijos, sin un mar de electrones que los siga uniendo, y al estirarlo se desmorona.' },
      ],
      porque: 'El cobre es un metal solo: sus iones están en un mar de electrones, y al estirarlo sus capas se deslizan sin soltarse. Ni la sal ni el azufre tienen ese mar.',
    },
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): fuente primaria del patrimonio.
    fuente: 'Filigrana de Catacaos, patrimonio: RDN 576/INC (2010), El Peruano; metales e iónicos al deformarse: LibreTexts.',
  };

  const tres = {
    id: 'tres-enlaces',
    titulo: 'Iónico, covalente y metálico',
    pregunta: '¿De qué maneras se unen los átomos?',
    temas: ['Tipos de enlace y propiedades', 'Enlace metálico', 'Polaridad del enlace'],
    pieza: 'quim-enlace',
    aprendizaje: 'Un metal y un no metal suelen formar iones que se atraen; los no metales comparten pares; un metal solo suelta electrones a un mar.',
    actividad: 'Tocar cinco materiales con el probador y ver cuáles prenden el foquito.',
    lee: {
      tarjetas: [
        { titulo: 'El probador', texto: 'El probador tiene una pila, un foquito y dos cables. Si lo que tocan los cables deja pasar la corriente, el foquito prende. La corriente pasa cuando algo con carga eléctrica se puede mover.',
          pieza: 'quim-enlace', dibujo: probador('agua', 'Los cables tocan agua destilada') },
        { titulo: 'Metales y no metales', texto: 'En la tabla periódica, los metales están a la izquierda de la línea en escalera y los no metales, a la derecha. En la sal, NaCl, el sodio es un metal y el cloro, un no metal. La electronegatividad (EN) dice cuánto jala un átomo los electrones que comparte: el flúor, con 3,98, es el que más jala.' },
        { titulo: 'Los electrones de afuera', texto: 'Los átomos se unen reacomodando sus electrones de valencia, los de su último nivel, que son los que quedan más afuera y se encuentran con los del otro átomo. Esa unión se llama enlace químico, y no es igual en todas las sustancias: por eso un cable, un grano de sal y el agua se portan tan distinto.' },
        { titulo: 'Qué mirar', texto: 'En el juego tocas cinco materiales: un metal, un trozo de sal seca y tres vasos con agua. Anota cuáles prenden el foquito y cuáles no, y compara la misma sal seca y disuelta: lo que cambie entre las dos te dirá algo de lo que hay dentro.' },
      ],
    },
    ejemplos: EJEMPLOS_TIPOS,
    juega: {
      pieza: 'quim-enlace',
      consigna: 'El foquito prende si algo con carga eléctrica se mueve por lo que tocan los cables. Prueba los cinco materiales.',
      mision: {
        texto: 'Prende el foquito con algo que no sea un metal.',
        logrado: v => v.m === 'agua-sal',
        bien: 'El agua con sal lo prendió, y la sal seca no: algo cambió al disolverla.',
      },
      voz: 'Compara la sal seca con la sal disuelta.',
      leyenda: [
        { s: 'foquito', t: 'prende si pasa la corriente' },
        { s: 'cobre', t: 'un metal' },
        { s: 'agua destilada', t: 'agua pura, sin nada disuelto' },
      ],
      controles: [{ id: 'm', etiqueta: 'Material', opciones: Object.keys(MATERIALES).map(k => ({ valor: k, texto: MATERIALES[k].texto })), inicio: 'agua' }],
      dibujo: v => probador(v.m, MATERIALES[v.m].texto),
      lectura: v => [MATERIALES[v.m].lee],
      minimo: 3,
    },
    predice: {
      pieza: 'quim-particulas',
      pregunta: 'La sal seca no prende el foquito; disuelta en agua, sí. Con una lupa enorme, ¿qué habría dentro de un grano de sal?',
      datos: ['Sodio (Na): un metal; cloro (Cl): un no metal', 'La corriente pasa si algo con carga eléctrica se puede mover'],
      voz: 'Piensa qué tiene carga y por qué no se mueve en la sal seca.',
      opciones: [
        { id: 'c', texto: 'Iones de sodio y de cloro alternados en filas', correcta: true },
        { id: 'moleculas', texto: 'Moléculas sueltas, cada una con un sodio y un cloro', error: 'EN1', siFuera: 'Sería así si la fórmula NaCl contara moléculas, pero solo dice que hay un sodio por cada cloro. En el grano, cada ion queda rodeado de seis del otro, sin pareja fija; unas moléculas sin carga no prenderían el foquito.' },
        { id: 'comparten', texto: 'Átomos de sodio y de cloro que comparten sus electrones', error: 'EN5', siFuera: 'Sería así si los dos fueran no metales, que comparten pares. El sodio es un metal: cede su electrón al cloro, y los dos quedan con carga. Esas cargas, sueltas en el agua, son las que prenden el foquito.' },
        { id: 'neutros', texto: 'Átomos neutros de sodio y cloro, mezclados', error: 'EN2', siFuera: 'Sería así si no cambiaran al unirse. Un átomo neutro no tiene carga, así que no puede llevar la corriente: si la sal fuera de átomos neutros, el agua con sal tampoco prendería el foquito.' },
      ],
      dibujo: lupa([{ titulo: 'Grano de sal', rotulo: 'Por dentro: ?', forma: 'caja', particulas: [] }], { alt: 'Lupa sobre un grano de sal, todavía vacía: lo que hay dentro es lo que se pregunta.' }),
      revelar: lupa([CAJA_SAL], { alt: 'Lupa sobre un grano de sal (modelo): iones de sodio y de cloro alternados en filas.' }),
      coincide: 'Coincide: iones Na⁺ y Cl⁻ alternados, sin moléculas sueltas.',
      noCoincide: 'Dentro hay iones Na⁺ y Cl⁻ alternados, fijos en una red.',
    },
    mira: {
      haz: ['Disuelve la sal en agua', 'Mira el cobre por dentro', 'Prueba con azúcar', 'Mira cuando comparten'],
      pieza: 'quim-particulas',
      datos: lupa([desde(CAJA_SAL, 1), desde(CAJA_AGUA_SAL, 2), desde(CAJA_COBRE, 3)], { separacion: 18,
        alt: 'Tres lupas (modelo, no a escala): la sal seca con sus iones en filas, el agua con sal con los iones sueltos y el cobre con sus iones en un mar de electrones.' }).datos,
      voz: 'Miremos por dentro lo que probaste.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En la sal seca, los iones Na⁺ (positivos) y Cl⁻ (negativos) están en filas que se repiten: una red. Cada ion atrae a sus vecinos de carga opuesta y queda fijo, así que no conduce.', ecuacion: ['Na', Cq('⁺'), ' Cl', Cq('⁻'), ' Na', Cq('⁺'), ' Cl', Cq('⁻'), ' …'] },
        { estado: { corte: 2 }, texto: 'Al disolver la sal, el agua separa los iones de la red. Ya sueltos, los iones se mueven y llevan su carga de un cable al otro: por eso el foquito prende.' },
        { estado: { corte: 3 }, texto: 'En el cobre, cada átomo suelta electrones de afuera y queda como ion. Esos electrones, los puntitos violeta, se mueven entre todos los iones como un mar, y por eso el metal conduce aun sólido.', ecuacion: ['Cu', Cq('⁺'), ' + ', El('e⁻'), ' que se mueven'] },
        { estado: { corte: 3 }, texto: 'El azúcar y el agua destilada están hechos de moléculas, grupos de átomos unidos que no tienen carga. Aunque las moléculas se muevan, no llevan corriente, así que el foquito no prende.' },
        { estado: { corte: 3 }, texto: 'Entre no metales, ninguno cede electrones: los átomos comparten pares. Si uno jala más, el par se le acerca y el enlace es polar: ese lado queda un poco negativo, δ−, y el otro, δ+.', ecuacion: ['H', Cq('δ+'), '–Cl', Cq('δ−'), ': ', dENf, ' = 0,96'] },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q30): metal + no metal orienta, no garantiza el enlace iónico; la condición nombra el AlCl₃.
      texto: 'Un metal con un no metal suele formar enlace iónico: el metal cede electrones y los iones de carga opuesta se atraen. Entre no metales, el enlace es covalente: comparten pares, y es polar si uno jala más. Un metal solo forma enlace metálico: suelta electrones a un mar común. En el recuadro, cuanto mayor es la ΔEN, más iónico.',
      ecuacion: [dENf, ' ≥ 1,7: suele ser iónico', SEP, dENf, ' < 1,7: covalente polar', SEP, dENf, ' = 0: covalente apolar'],
      condicion: 'primero se miran los elementos, y la ΔEN, la diferencia de electronegatividad, sirve solo de guía. Las dos pistas fallan a veces: el HF, con 1,78, es covalente polar, y el AlCl₃, de metal y no metal, es en buena parte covalente.',
      voz: 'Primero mira los elementos; la ΔEN solo confirma.',
      dibujo: lupa([CAJA_SAL, CAJA_AGUA_SAL, CAJA_COBRE], { separacion: 18, alt: 'Las tres lupas: iones fijos en la sal seca, iones sueltos en el agua con sal y el cobre con su mar de electrones.' }),
    },
    mundo: MUNDO_TRES,
    resuelve: {
      pieza: 'quim-enlace',
      generar(s) {
        const [fo, els] = SUST_R[s % SUST_R.length], t = tipoPorElementos(els), de = fo === 'Ag' ? 'de la' : 'del';
        const prop = { ionico: 'El resultado cuadra con una propiedad: un sólido iónico no conduce porque sus iones están fijos, pero fundido o disuelto sí, porque ahí los iones se mueven.', covalente: 'El resultado cuadra: se forman moléculas sin carga, que no llevan la corriente aunque se muevan.',
          metalico: 'El resultado cuadra con una propiedad: un metal conduce la corriente en estado sólido, porque sus electrones se mueven entre los átomos.' }[t];
        return {
          enunciado: `¿Qué tipo de enlace une las partículas ${de} ${quien(fo, els)}?`,
          datos: [D.metales, D.noMetales, D.tipos],
          pasos: [
            { tipo: 'pide', texto: `Piden decir si el enlace ${de} ${fo} es iónico, covalente o metálico.` },
            { tipo: 'datos', texto: els.length === 1 ? `La sustancia ${fo} tiene un solo elemento: ${elemTxt(els)}.` : `En el ${fo} hay ${elemTxt(els)}.` },
            { tipo: 'regla', texto: 'Se mira qué clase de elementos hay, porque eso dice qué hacen con sus electrones: un metal con un no metal forma enlace iónico; solo no metales, enlace covalente, y un metal solo, enlace metálico.' },
            { tipo: 'aplica', texto: POR_QUE[t], ecuacion: [`${fo}: enlace ${TIPO_TXT[t].toLowerCase()}`] },
            { tipo: 'sentido', texto: prop },
          ],
          respuesta: [`Enlace ${TIPO_TXT[t].toLowerCase()}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-enlace',
      voz: 'Primero mira qué elementos se unen.',
      generar(sem) {
        const r = azar(sem * 89 + 7), tipo = sem % 4;
        return [casoTipo, casoPropiedades, casoDEN, casoDelta][tipo](r);
      },
    },
  };


  // ---------- Idea 2 (nueva, 19 nov): enlace iónico, iones y fórmula ----------
  // Propuesta A2. Objeto de la primera pantalla: granos de sal en una cuchara (quim-enlace, de prueba).
  // Cambia: el metal y el no metal · Permanece: los símbolos de Lewis con sus puntos y los iones entre corchetes ·
  // Progresa: de uno a uno (NaCl) a 1:2 y 2:3 · Se reserva: el nitrógeno (Predice: Mg₃N₂), que no está en el juego ·
  // Debe verse: que los electrones que entrega el metal son los que recibe el no metal.
  // Errores: QM-FORM-UNO (uno de cada), QM-FORM-INVERSA (cada ion con su propia carga como subíndice), QM-FORM-NO-CALZA
  // («no se unen si no calzan uno a uno»), QM-FORM-SIN-SIMPLIFICAR, QM-ION-SIGNO (el metal gana), QM-ION-OCTETO (gana 8 −
  // grupo), QM-ION-UNO, QM-TRANSF-UNO (cuenta un solo átomo), QM-TRANSF-ATOMOS (cuenta átomos), QM-TRANSF-SUMA (suma las
  // cargas), EN1 (moléculas en el sólido), QM-CONDUCE-IONICO. Todas hipótesis salvo EN1.
  const val = s => M.elemento(s).valencia;
  const qIon = s => (el(s).metal ? val(s) : val(s) - 8);
  const cargaSup = q => `${Math.abs(q) === 1 ? '' : sup(Math.abs(q))}${q > 0 ? '⁺' : '⁻'}`;
  const ionTxt = s => `${s}${cargaSup(qIon(s))}`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  // Fórmula del compuesto: los subíndices que dan carga total cero, simplificados.
  function formula(m, x) {
    const qm = qIon(m), qx = -qIon(x), g = mcd(qm, qx), a = qx / g, b = qm / g;
    return { a, b, qm, qx, texto: `${m}${sub(a)}${x}${sub(b)}`, transfiere: a * qm };
  }
  const atomoL = s => ({ s, puntos: val(s) });
  const ionL = s => ({ s, corchetes: true, carga: cargaSup(qIon(s)), puntos: el(s).metal ? 0 : 8 });
  const coef = k => (k > 1 ? [String(k)] : []);
  function filasCompuesto(m, x, conIones = true) {
    const F = formula(m, x), fila1 = [...coef(F.a), atomoL(m), '+', ...coef(F.b), atomoL(x)];
    const fila2 = ['→', ...coef(F.a), ionL(m), ...coef(F.b), ionL(x)];
    return { filas: conIones ? [fila1, fila2] : [fila1], transfiere: [[0, F.a > 1 ? 1 : 0, fila1.length - 1]], F };
  }
  const simb = (filas, o) => ({ pieza: 'quim-enlace', datos: Object.assign({ vista: 'simbolos', filas }, o), estado: {} });
  const NOBLE = { 2: 'helio', 10: 'neón', 18: 'argón', 36: 'kriptón', 54: 'xenón' };
  // El grupo con su número, como en la regla («grupos 1, 2 y 13»), sin el romano (lector en frío, 19 nov).
  const grupoTxt = s => `grupo ${M.elemento(s).grupo}`;
  const eTxt = k => (k === 1 ? '1 electrón' : `${k} electrones`);
  const lugarTxt = s => `${nombre(s).charAt(0).toUpperCase()}${nombre(s).slice(1)} (${s}): ${grupoTxt(s)}, ${eTxt(val(s))} de valencia`;
  const D2 = { cero: 'Carga total de un compuesto iónico = 0', octeto: 'Gas noble: 8 electrones en su último nivel (el helio, 2)' };
  const METALES_I = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'], NO_METALES_I = ['F', 'Cl', 'Br', 'I', 'O', 'S', 'N'];
  // Pares de «Ahora tú» (sin el Mg con N de la predicción) y los de «Así se resuelve», en listas distintas.
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q44): sin el aluminio con Cl, Br ni I, que son en buena parte covalentes.
  const PARES_I = METALES_I.flatMap(m => NO_METALES_I.map(x => [m, x])).filter(([m, x]) => !(m === 'Mg' && x === 'N') && !(m === 'Na' && x === 'N') && !(m === 'Al' && ['Cl', 'Br', 'I'].includes(x)));
  const PARES_IR = [['Na', 'S'], ['Ca', 'Cl'], ['Al', 'F'], ['K', 'O'], ['Mg', 'Br'], ['Li', 'N'], ['Al', 'O'], ['Ca', 'S']];
  const PARES_IA = PARES_I.filter(([m, x]) => !PARES_IR.some(([a, b]) => a === m && b === x));
  function casoCarga(r) {
    const s = r.de([...METALES_I, 'F', 'Cl', 'Br', 'O', 'S', 'N']), q = qIon(s), v = val(s), met = el(s).metal;
    const t = q2 => `${s}${cargaSup(q2)}`;
    return {
      pregunta: `¿Qué ion forma el ${nombre(s)} al unirse con ${met ? 'un no metal' : 'un metal'}?`,
      datos: [lugarTxt(s), D2.octeto],
      opciones: ops(t(q), [t(-q), 'QM-ION-SIGNO', met ? 'Sería así si el metal recibiera electrones. Un metal entrega los suyos, y al quedar con menos electrones que protones, su carga es positiva.' : 'Sería así si el no metal entregara electrones. Un no metal los recibe, y al quedar con más electrones que protones, su carga es negativa.'],
        [met ? t(v - 8) : t(v), 'QM-ION-OCTETO', met ? `Sería así si recibiera ${8 - v} para llegar a 8, pero le cuesta menos entregar ${v === 1 ? 'su único electrón' : `sus ${v} electrones`} de valencia: así queda con el nivel de abajo, que ya está lleno.` : `Sería así si entregara sus ${v} electrones de valencia, pero le cuesta menos recibir ${eTxt(8 - v)} y completar 8 en su último nivel.`],
        [Math.abs(q) === 1 ? t(2 * q) : t(Math.sign(q)), 'QM-ION-UNO', `El signo está bien, pero la carga no: ${met ? 'entrega' : 'recibe'} ${eTxt(Math.abs(q))}, ${met ? Math.abs(q) === 1 ? 'su electrón de valencia' : 'sus electrones de valencia' : Math.abs(q) === 1 ? 'el que le falta para 8' : 'los que le faltan para 8'}, y la carga del ion es ese número.`]),
      solucion: { texto: met ? `Entrega ${v === 1 ? 'su único electrón' : `sus ${v} electrones`} de valencia y queda con los electrones del gas noble anterior. Como ahora tiene menos electrones que protones, su carga es positiva.` : `Recibe ${eTxt(8 - v)} y completa 8, como el gas noble que le sigue. Como ahora tiene más electrones que protones, su carga es negativa.`,
        ecuacion: [s, ' → ', `${s}`, Cq(cargaSup(q))] },
    };
  }
  function casoFormula(r) {
    const [m, x] = r.de(PARES_IA), F = formula(m, x), fo = (a, b) => `${m}${sub(a)}${x}${sub(b)}`;
    // Candidatos, cada uno con el error que lo produce; se quedan los tres primeros distintos de la correcta.
    const cand = [
      [fo(1, 1), 'QM-FORM-UNO', `Sería así si un ${ionTxt(m)} y un ${ionTxt(x)} se anularan, pero sus cargas no suman cero: sobraría carga de uno de los dos, y el compuesto no sería neutro.`],
      // La forma sin simplificar va antes que la «inversa»: con cargas iguales (Mg²⁺ y O²⁻) las dos dan Mg₂O₂, que sí da 0.
      [fo(F.qx, F.qm), 'QM-FORM-SIN-SIMPLIFICAR', 'La proporción está bien, pero la fórmula se simplifica. Una fórmula iónica solo dice en qué proporción están los iones, y esa proporción se escribe con los números enteros más chicos.'],
      [fo(F.qm, F.qx), 'QM-FORM-INVERSA', 'Ahí cada ion lleva su propia carga como subíndice, y así la carga total no da 0. El subíndice de cada uno es la carga del otro.'],
      [fo(F.b, F.a), 'QM-FORM-INVERSA', 'Así la carga total no da 0, porque los subíndices quedaron al revés. El subíndice de cada ion debe ser la carga del otro, ya simplificada.'],
      [fo(1, 2), 'QM-FORM-CARGA', `Así la carga total no da 0: un ${ionTxt(m)} ${F.qm < 2 * F.qx ? `no alcanza para dos ${ionTxt(x)}` : `trae más carga de la que anulan dos ${ionTxt(x)}`}.`],
      [fo(2, 1), 'QM-FORM-CARGA', `Así la carga total no da 0: dos ${ionTxt(m)} ${2 * F.qm > F.qx ? `traen más carga de la que anula un ${ionTxt(x)}` : `no alcanzan para un ${ionTxt(x)}`}.`],
      [fo(2 * F.a, 2 * F.b), 'QM-FORM-SIN-SIMPLIFICAR', 'La proporción está bien, pero la fórmula se escribe con los números más chicos posibles: dice la proporción de los iones, no cuántos hay en el grano.'],
    ];
    const vistos = new Set([F.texto]), malas = cand.filter(([t]) => !vistos.has(t) && vistos.add(t)).slice(0, 3);
    return {
      pregunta: `¿Cuál es la fórmula del compuesto iónico que forman el ${nombre(m)} y el ${nombre(x)}?`,
      datos: [`Iones: ${ionTxt(m)} y ${ionTxt(x)}`, D2.cero],
      opciones: ops(F.texto, ...malas),
      solucion: { texto: `Con ${F.a} ${ionTxt(m)} y ${F.b} ${ionTxt(x)}, la carga total da cero: ${F.a} · (+${F.qm}) + ${F.b} · (−${F.qx}) = 0. Por eso cada subíndice es la carga del otro ion, simplificada.`, ecuacion: [Cq(ionTxt(m)), ' y ', Cq(ionTxt(x)), ` → ${F.texto}`] },
    };
  }
  function casoTransfiere(r) {
    const [m, x] = r.de(PARES_IA.filter(([a, b]) => formula(a, b).a > 1)), F = formula(m, x);
    return {
      pregunta: `En el ${F.texto}, ¿cuántos electrones pasan en total del ${nombre(m)} al ${nombre(x)} por cada unidad de la fórmula?`,
      datos: [`Iones: ${ionTxt(m)} y ${ionTxt(x)}`],
      opciones: ops(String(F.transfiere), [String(F.qm), 'QM-TRANSF-UNO', `Esa es la carga de un ${ionTxt(m)}, pero la fórmula tiene ${F.a} átomos de ${m} y cada uno entrega ${F.qm}: hay que contarlos todos.`],
        [String(F.a + F.b), 'QM-TRANSF-ATOMOS', 'Ese número cuenta los átomos de la fórmula. Se piden los electrones que entregan, entre todos, los átomos del metal.'],
        [String(F.qm + F.qx), 'QM-TRANSF-SUMA', 'Ese número suma las cargas de los dos iones. Se cuentan los electrones que entregan todos los átomos del metal, que son los que recibe el no metal.'],
        [String(2 * F.transfiere), 'QM-TRANSF-DOBLE', 'Ese número cuenta dos veces los mismos electrones: los que entrega el metal son los que recibe el no metal, no otros.']),
      solucion: { texto: `Hay ${F.a} átomos de ${m} y cada uno entrega ${eTxt(F.qm)}, así que se multiplica. ${F.b === 1 ? `El ${x} recibe` : `Los ${F.b} átomos de ${x} reciben`} esos mismos electrones, sin contar ninguno dos veces.`, ecuacion: [`${F.a} · ${F.qm} = `, El(`${F.transfiere} e⁻`)] },
    };
  }
  const AFIRMA_I = [
    ['El KBr sólido está hecho de moléculas.', false, 'es una red de iones K⁺ y Br⁻, sin moléculas: el potasio le cede su electrón al bromo'],
    ['El Mg²⁺ tiene tantos electrones como el neón.', true, 'tiene 12 − 2 = 10 electrones, como el neón, ya que entregó sus 2 electrones de valencia', ['Magnesio: Z = 12; neón: Z = 10']],
    ['Un iónico sólido conduce la corriente.', false, 'solo conduce fundido o disuelto, cuando sus iones quedan sueltos y se mueven; en el sólido están fijos', [D_PROPS[0]]],
    ['El CaCl₂ tiene dos Cl⁻ por cada Ca²⁺.', true, 'el Ca²⁺ trae dos cargas positivas y cada Cl⁻ anula una, así que la carga total da cero', [D2.cero]],
    ['El oxígeno pierde dos electrones al formar su ion.', false, 'el oxígeno tiene 6 electrones de valencia y le faltan 2 para 8, así que recibe dos y queda como O²⁻', ['Oxígeno: grupo 16 (VIA), 6 electrones de valencia']],
    ['Los compuestos iónicos funden a temperatura alta.', true, 'cada ion atrae a todos los de carga opuesta que lo rodean, y separar esa red pide mucho calor', [D_PROPS[0]]],
    ['En el Na₂O cada sodio entrega un electrón.', true, 'el sodio tiene un solo electrón de valencia, y por eso hacen falta dos sodios para darle dos al oxígeno', ['Sodio: grupo 1 (IA), 1 electrón de valencia']],
  ];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (cuentas-a.js): K⁺ · S²⁻ (6 + 2 = 8) · Cl⁻ 8 puntos · Al 3 e⁻ ·
  // Ca²⁺ con 2 Cl⁻ · Na₂O: 2 · (+1) + (−2) = 0 · AlCl₃: (+3) + 3 · (−1) = 0 · Al₂O₃: 2 · 3 = 6 · CaBr₂ · Li₃N: 3 · 1 = 3
  // · CaCl₂ · Al₂S₃: 2 · 3 = 6 = 3 · 2 · MgF₂: Mg²⁺ 12 − 2 = 10, F⁻ 9 + 1 = 10.
  const EJEMPLOS_IONICO = [
    { nivel: 1, titulo: 'El ion del potasio',
      enunciado: '¿Qué ion forma el potasio al unirse con un no metal?',
      datos: [lugarTxt('K'), D2.octeto],
      solucion: [{ texto: 'Al potasio le cuesta menos entregar su único electrón de valencia que recibir siete. Al entregarlo, queda con un protón más que electrones, y su carga es positiva.', ecuacion: ['K → K', Cq('⁺'), ' + ', El('1 e⁻')] }],
      respuesta: [Cq('K⁺')] },
    { nivel: 1, titulo: 'El ion del azufre',
      enunciado: '¿Qué ion forma el azufre al unirse con un metal?',
      datos: [lugarTxt('S'), D2.octeto],
      solucion: [{ texto: 'El azufre tiene 6 electrones de valencia, así que recibe 2 para completar 8 y queda con dos cargas negativas.', ecuacion: ['S + ', El('2 e⁻'), ' → S', Cq('²⁻')] }],
      respuesta: [Cq('S²⁻')] },
    { nivel: 1, titulo: 'Los puntos del Cl⁻',
      enunciado: 'En el símbolo de Lewis del ion Cl⁻, ¿cuántos puntos van alrededor del cloro?',
      datos: [lugarTxt('Cl'), 'Cada punto: un electrón de valencia'],
      figura: simb([[{ s: 'Cl', corchetes: true, carga: '⁻', oculto: true }]]),
      solucion: [{ texto: 'El cloro tiene 7 electrones de valencia y, al volverse Cl⁻, recibió uno más: los 8 puntos son su octeto completo, y el corchete con la carga dice que ya es un ion.', ecuacion: ['7 + 1 = ', El('8')] }],
      respuesta: [El('8 puntos')] },
    { nivel: 1, titulo: 'Lo que entrega el aluminio',
      enunciado: 'Al formar su ion, ¿cuántos electrones entrega cada átomo de aluminio?',
      datos: [lugarTxt('Al')],
      solucion: [{ texto: 'Entrega sus 3 electrones de valencia, porque le cuesta menos que recibir cinco, y queda con los mismos electrones que el neón. Por eso su ion es Al³⁺.', ecuacion: ['Al → Al', Cq('³⁺'), ' + ', El('3 e⁻')] }],
      respuesta: [El('3 electrones')] },
    { nivel: 1, titulo: 'Los cloros de un calcio',
      enunciado: 'En el compuesto del calcio con el cloro, ¿cuántos iones Cl⁻ hay por cada ion Ca²⁺?',
      datos: [D2.cero],
      solucion: [{ texto: 'Un Ca²⁺ tiene dos cargas positivas, así que hacen falta dos cargas negativas: dos Cl⁻.', ecuacion: ['(+2) + 2 · (−1) = 0'] }],
      respuesta: ['2 iones Cl⁻'] },
    { nivel: 2, titulo: 'El sodio con el oxígeno',
      enunciado: '¿Cuál es la fórmula del compuesto iónico del sodio con el oxígeno?',
      datos: [lugarTxt('Na'), lugarTxt('O'), D2.cero],
      solucion: [
        { texto: 'El sodio forma Na⁺ y el oxígeno, O²⁻.', ecuacion: [Cq('Na⁺'), SEP, Cq('O²⁻')] },
        { texto: 'Cada sodio entrega un solo electrón, y el oxígeno necesita dos: hacen falta dos Na⁺ para anular las dos cargas negativas de un O²⁻.', ecuacion: ['2 · (+1) + (−2) = 0 → Na₂O'] },
      ],
      respuesta: ['Na₂O'] },
    // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q44): el AlCl₃ anhidro no es típicamente iónico;
    // el ejemplo pide solo la fórmula por cargas y avisa del enlace real.
    { nivel: 2, titulo: 'El aluminio con el cloro',
      enunciado: 'Si el aluminio y el cloro se cuentan como iones, ¿qué fórmula sale para su compuesto?',
      datos: [lugarTxt('Al'), lugarTxt('Cl'), D2.cero],
      figura: simb(filasCompuesto('Al', 'Cl', false).filas),
      solucion: [
        { texto: 'El aluminio entrega 3 electrones y cada cloro recibe solo 1.', ecuacion: [Cq('Al³⁺'), SEP, Cq('Cl⁻')] },
        { texto: 'Hacen falta tres cloros para recibir los tres electrones del aluminio. La fórmula sale bien, aunque el AlCl₃ real es en buena parte covalente: contar cargas da la proporción, no el tipo de enlace.', ecuacion: ['(+3) + 3 · (−1) = 0 → AlCl₃'] },
      ],
      respuesta: ['AlCl₃'] },
    { nivel: 2, titulo: 'Los electrones del Al₂O₃',
      enunciado: 'En el Al₂O₃, ¿cuántos electrones pasan del aluminio al oxígeno por cada unidad de la fórmula?',
      datos: ['Iones: Al³⁺ y O²⁻'],
      solucion: [
        { texto: 'Hay dos aluminios y cada uno entrega 3, así que se multiplica.', ecuacion: ['2 · 3 = ', El('6 e⁻')] },
        { texto: 'Lo comprueba el otro lado: tres oxígenos reciben 2 cada uno. Tiene que dar lo mismo, porque los electrones que salen son los que llegan.', ecuacion: ['3 · 2 = ', El('6 e⁻')] },
      ],
      respuesta: [El('6 electrones')] },
    { nivel: 2, titulo: 'El calcio con el bromo',
      enunciado: 'Escribe la fórmula del compuesto iónico del calcio con el bromo y di cuántos puntos lleva cada ion bromo en su Lewis.',
      datos: [lugarTxt('Ca'), lugarTxt('Br'), D2.cero],
      solucion: [
        { texto: 'El calcio forma Ca²⁺ y el bromo, Br⁻, así que hacen falta dos Br⁻ por cada Ca²⁺.', ecuacion: ['(+2) + 2 · (−1) = 0 → CaBr₂'] },
        { texto: 'Cada bromo tenía 7 electrones de valencia y recibió uno más.', ecuacion: ['[Br]⁻: 7 + 1 = ', El('8 puntos')] },
      ],
      respuesta: ['CaBr₂; ', El('8 puntos')] },
    { nivel: 2, titulo: 'Por qué funde tan alto',
      enunciado: 'El KCl funde a unos 770 °C; la parafina de una vela, a unos 60 °C. ¿Por qué el KCl necesita tanto más calor?',
      datos: [D_PROPS[0], D_PROPS[2]],
      solucion: [
        { texto: 'En el KCl, cada K⁺ atrae a todos los Cl⁻ que lo rodean y al revés: es una red de iones.' },
        { texto: 'Para fundirlo hay que soltar esa red, y eso pide mucho calor. La parafina, en cambio, está hecha de moléculas que se separan con poco calor.' },
      ],
      respuesta: ['Sus iones se atraen fuerte en toda la red'] },
    { nivel: 3, titulo: 'Dos elementos sin nombre',
      enunciado: 'X tiene Z = 20 y Q, Z = 17. Forman un compuesto iónico. ¿Qué afirmación es correcta?',
      alternativas: ['X recibe dos electrones y queda X²⁻.', 'La fórmula es XQ.', 'X forma X²⁺ y la fórmula es XQ₂.', 'La fórmula es X₂Q.', 'Q entrega un electrón y queda Q⁺.'],
      datos: ['Gases nobles: Z = 2, 10, 18 y 36', D2.cero],
      solucion: [
        { texto: 'X viene dos lugares después del argón (Z = 18), así que está en el grupo 2 y es un metal. Q viene justo antes del argón: grupo 17.', ecuacion: [Pz('Z = 20'), ': X²⁺', SEP, Pz('Z = 17'), ': Q⁻'] },
        { texto: 'Para anular la carga de un X²⁺ hacen falta dos Q⁻.', ecuacion: ['(+2) + 2 · (−1) = 0 → XQ₂'] },
        { texto: ['La ', letra('A'), ' y la ', letra('E'), ' invierten quién entrega: el metal es X, y es X el que entrega. La ', letra('B'), ' junta uno de cada, y sobra una carga positiva. La ', letra('D'), ' pone los subíndices al revés: con dos X²⁺ y un Q⁻ sobran tres cargas.'] },
      ],
      respuesta: [letra('C'), ', XQ₂'] },
    { nivel: 3, titulo: 'El litio con el nitrógeno',
      enunciado: 'El litio y el nitrógeno forman un compuesto iónico. ¿Cuántos electrones pasan en total por cada unidad de la fórmula?',
      alternativas: ['1', '4', '6', '8', '3'],
      datos: [lugarTxt('Li'), lugarTxt('N'), D2.cero],
      solucion: [
        { texto: 'El litio forma Li⁺ y el nitrógeno, N³⁻: hacen falta tres Li⁺.', ecuacion: ['3 · (+1) + (−3) = 0 → Li₃N'] },
        { texto: 'Los tres litios entregan un electrón cada uno.', ecuacion: ['3 · 1 = ', El('3 e⁻')] },
        { texto: ['La ', letra('A'), ' cuenta un solo litio, pero la fórmula tiene tres. La ', letra('B'), ' cuenta los cuatro átomos de la fórmula, no los electrones. La ', letra('C'), ' cuenta dos veces los mismos: los 3 que salen de los litios son los 3 que llegan al nitrógeno.'] },
        { texto: ['La ', letra('D'), ' cuenta los 8 puntos del N³⁻, pero 5 de ellos ya eran del nitrógeno: solo recibió 3.'] },
      ],
      respuesta: [letra('E'), ', ', El('3 electrones')] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F) sobre el Al₂S₃. I. Cada aluminio entrega 3 electrones. II. Cada azufre recibe 3 electrones. III. En total pasan 6 electrones por unidad de la fórmula.',
      alternativas: ['VVV', 'VFV', 'FVF', 'VVF', 'FFV'],
      datos: [lugarTxt('Al'), lugarTxt('S')],
      solucion: [
        { texto: 'I es verdadera: el Al tiene 3 de valencia. II es falsa: el azufre recibe 2 y queda S²⁻. III es verdadera: dos aluminios entregan 6 y tres azufres los reciben.', ecuacion: ['2 · 3 = 3 · 2 = ', El('6 e⁻')] },
        { texto: ['La ', letra('A'), ' y la ', letra('D'), ' creen que el azufre recibe 3, lo mismo que entrega cada aluminio, pero al azufre le faltan solo 2 para 8. La ', letra('D'), ' además niega la III.'] },
        { texto: ['La ', letra('C'), ' invierte las tres. La ', letra('E'), ' duda del aluminio, que sí entrega 3 porque tiene 3 electrones de valencia.'] },
      ],
      respuesta: [letra('B'), ', VFV'] },
    { nivel: 3, titulo: 'Un sólido iónico',
      enunciado: 'Sobre un compuesto iónico como el CaO, ¿qué afirmación es correcta?',
      alternativas: ['Fundido o disuelto conduce la corriente; sólido, no.', 'Conduce la corriente en estado sólido.', 'Está hecho de moléculas de CaO.',
        'Funde a menos de 100 °C.', 'Sus átomos comparten pares de electrones.'],
      datos: ['La corriente pasa si hay algo con carga que se pueda mover', 'Calcio (Ca): un metal; oxígeno (O): un no metal', 'En un sólido iónico, cada ion está atraído por todos los de carga opuesta que lo rodean'],
      solucion: [
        { texto: 'En el sólido los iones están fijos en la red; fundido o disuelto se mueven y llevan la corriente.' },
        { texto: ['La ', letra('B'), ' le da al iónico lo que es del metal: solo un metal conduce sólido, porque tiene electrones que se mueven. La ', letra('C'), ' ve moléculas de CaO donde hay una red de iones Ca²⁺ y O²⁻.'] },
        { texto: ['La ', letra('D'), ' olvida que la red se suelta recién con mucho calor, muy por encima de 100 °C. La ', letra('E'), ' lo confunde con un covalente: el calcio es un metal y cede sus electrones, no los comparte.'] },
      ],
      respuesta: [letra('A'), ', conduce fundido o disuelto'] },
    { nivel: 3, titulo: 'Los iones del MgF₂',
      enunciado: 'En el MgF₂, ¿qué afirmación sobre sus iones es correcta?',
      alternativas: ['El Mg²⁺ tiene 12 electrones.', 'El F⁻ tiene 8 electrones.', 'Los dos iones tienen 18 electrones.', 'Los dos iones tienen 10 electrones, como el neón.', 'El Mg recibe dos electrones de cada F.'],
      datos: ['Protones: magnesio 12, flúor 9; neón: Z = 10', D.carga],
      solucion: [
        { texto: 'Cuento los electrones de cada ion: el Mg²⁺ perdió 2 de sus 12 y el F⁻ ganó 1 sobre sus 9.', ecuacion: ['Mg²⁺: 12 − 2 = 10', SEP, 'F⁻: 9 + 1 = 10'] },
        { texto: ['La ', letra('A'), ' olvida los 2 electrones que entregó el magnesio. La ', letra('B'), ' cuenta solo los 8 de afuera del F⁻, pero tiene 2 más en el nivel de adentro. La ', letra('C'), ' los confunde con los del argón, que tiene 18.'] },
        { texto: ['La ', letra('E'), ' invierte quién entrega: el magnesio es el metal y da sus dos electrones, uno a cada flúor.'] },
      ],
      respuesta: [letra('D'), ', 10 electrones cada uno'] },
  ];

  // «En el mundo» de la idea 2 (29 nov; docs/teoria.md, 4k): los hornos del acero se forran con MgO. El magnesio entrega
  // dos electrones y el oxígeno recibe dos: los dos iones quedan con los electrones del neón y con carga doble. El NaF
  // tiene iones con los mismos 10 electrones, pero de carga simple: la comparación es justa (mismos electrones, otra
  // carga). Fuentes: MgO funde a 2852 °C y forra hornos de acero, cemento y vidrio (Engineers Ireland, «Sintermagnesia
  // production»); NaF, unos 990 °C (Honeywell, 990 °C; otras tablas, 993 °C), y su uso en pastas dentales; CaO, más de
  // 2500 °C (Britannica 2572 °C; otras tablas 2613 °C). El acero funde hacia los 1500 °C (hierro, 1538 °C, CRC). No usa
  // la sal (apertura) ni el Mg₃N₂ (Predice).
  // Revisión del Escribidor Escribano (28 nov): el NaF ya no se presenta como el de «algunas pastas dentales» (la pasta
  // dental es el hecho de mol-y-composicion, idea 4), y la pregunta pasa de la cal viva (CaO) al SrO, porque la cal viva
  // es el objeto del «En el mundo» de nomenclatura (idea 4, el mote) y del horno de cal de la Predice de reacciones. El
  // SrO se funde a unos 2430 a 2531 °C según la tabla (Wikipedia, 2531 °C; American Elements, 2430 °C): «más de 2400 °C».
  const MUNDO_IONICO = {
    hecho: 'Los hornos del acero se forran por dentro con MgO',
    parrafos: [
      'El acero se funde a unos 1500 °C, así que el horno donde se prepara no puede derretirse con él. Por eso muchos hornos de acero, de cemento y de vidrio se forran por dentro con ladrillos de MgO, que en la industria se llama magnesia y aguanta hasta 2852 °C sin fundirse.',
      ['El magnesio entrega sus dos electrones de valencia y el oxígeno recibe los dos que le faltan para 8, así que los dos iones quedan con los electrones del neón y con carga doble:',
        { linea: [Cq('Mg²⁺'), ' y ', Cq('O²⁻'), SEP, '(+2) + (−2) = 0', SEP, 'MgO'] },
        'El fluoruro de sodio, NaF, también tiene iones con los electrones del neón, pero de carga simple, y se funde a unos 990 °C.'],
      ['Con el doble de carga en cada ion, la atracción entre los iones es mucho más fuerte, y separarlos para fundir el sólido pide mucho más calor.'],
    ],
    pregunta: {
      texto: 'El óxido de estroncio, SrO, une el estroncio (grupo 2) con el oxígeno. ¿Qué esperas de la temperatura a la que se funde?',
      opciones: [
        { id: 'c', texto: 'Muy alta, como la del MgO: sus iones tienen carga doble', correcta: true },
        { id: 'igual', texto: 'Como la del NaF, porque los dos son iónicos', error: 'QM-IONICO-IGUAL',
          siFuera: 'Es cierto que los dos son iónicos y que sus iones tienen los electrones de un gas noble. Pero el estroncio entrega dos electrones y el oxígeno recibe dos: con carga doble, esos iones se atraen mucho más.' },
        { id: 'debil', texto: 'Baja, porque el estroncio queda débil al entregar dos electrones', error: 'QM-ION-DEBIL',
          siFuera: 'Es cierto que el estroncio entrega dos electrones. Pero al entregarlos no se debilita: queda con los electrones de un gas noble y con carga doble, que atrae con fuerza a cada ion del oxígeno.' },
      ],
      porque: 'El estroncio, del grupo 2, entrega dos electrones y el oxígeno recibe dos: sus iones tienen carga doble, como en el MgO, y por eso el SrO se funde a más de 2400 °C.',
    },
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): fichas técnicas de los fabricantes.
    fuente: 'MgO (2852 °C) y SrO (2531 °C): American Elements; NaF (993 °C): Thermo Fisher, ficha de seguridad.',
  };

  const ionico = {
    id: 'enlace-ionico',
    titulo: 'Enlace iónico: iones y fórmula',
    pregunta: '¿Por qué la sal es NaCl y no NaCl₂?',
    temas: ['Enlace iónico', 'Regla del octeto'],
    pieza: 'quim-enlace',
    aprendizaje: 'El metal entrega y el no metal recibe electrones hasta quedar como un gas noble; la fórmula junta los iones con carga total cero.',
    actividad: 'Juntar un metal y un no metal y contar cuántos átomos de cada uno hacen falta.',
    lee: {
      tarjetas: [
        { titulo: 'Un grano de sal', texto: 'La sal de mesa se forma con sodio, un metal, y cloro, un no metal. En cada grano hay más de un trillón de partículas de los dos, en una proporción fija.',
          pieza: 'quim-enlace', dibujo: OBJ('sal', { nombre: 'Sal en una cuchara' }) },
        { titulo: 'Los gases nobles', texto: 'El neón, el argón y los demás gases nobles casi no reaccionan: tienen 8 electrones en su último nivel (el helio, 2). Esa cantidad es muy estable. Al formar iones, muchos átomos ganan o pierden electrones justo hasta quedar con ella.' },
        { titulo: 'Puntos de Lewis', texto: 'Cada punto alrededor de un símbolo es un electrón de valencia: el sodio tiene 1 y el cloro, 7. Los electrones de adentro no se dibujan, porque no participan en el enlace. Un ion va entre corchetes, con su carga arriba a la derecha.',
          pieza: 'quim-enlace', dibujo: simb([[atomoL('Na'), atomoL('Cl')]]) },
        { titulo: 'Qué mirar', texto: 'En el juego eliges un metal y un no metal. Cuenta cuántos electrones entrega cada átomo del metal y cuántos recibe cada átomo del no metal: los electrones no se pierden en el camino, así que el total que sale es el total que llega.' },
      ],
    },
    ejemplos: EJEMPLOS_IONICO,
    juega: {
      pieza: 'quim-enlace',
      consigna: 'Cada átomo del metal entrega electrones; cada átomo del no metal los recibe. El juego pone los átomos que hacen falta de cada uno.',
      mision: {
        texto: 'Arma un compuesto con dos átomos del metal por cada tres del no metal.',
        logrado: v => v.a === 'Al' && (v.b === 'O' || v.b === 'S'),
        bien: 'Dos aluminios entregan 6 electrones y tres átomos del no metal reciben 6: no sobra ninguno.',
      },
      voz: 'Lo que entrega el metal es lo que recibe el no metal.',
      leyenda: [
        { s: El('•'), t: 'un electrón de valencia' },
        { s: '[ ]', t: 'un ion, con su carga arriba' },
        { s: '→', t: 'se forman los iones' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Metal', opciones: ['Na', 'K', 'Mg', 'Ca', 'Al'].map(x => ({ valor: x, texto: x })), inicio: 'Na' },
        { id: 'b', etiqueta: 'No metal', opciones: ['F', 'Cl', 'O', 'S'].map(x => ({ valor: x, texto: x })), inicio: 'Cl' },
      ],
      dibujo: v => { const c = filasCompuesto(v.a, v.b); return simb(c.filas, { transfiere: c.transfiere }); },
      lectura: v => { const F = formula(v.a, v.b); return [Cq(ionTxt(v.a)), ' y ', Cq(ionTxt(v.b)), `: ${F.a} · (+${F.qm}) + ${F.b} · (−${F.qx}) = 0, ${F.texto}`]; },
      minimo: 4,
    },
    predice: {
      pieza: 'quim-enlace',
      pregunta: 'El magnesio forma el ion Mg²⁺ y el nitrógeno, el ion N³⁻. ¿Cuál es la fórmula del compuesto que forman?',
      datos: ['Ion del magnesio: Mg²⁺', 'Ion del nitrógeno: N³⁻'],
      voz: 'Piensa cuántos electrones entrega uno y cuántos pide el otro.',
      opciones: [
        { id: 'c', texto: 'Mg₃N₂', correcta: true },
        { id: 'uno', texto: 'MgN', error: 'QM-FORM-UNO', siFuera: 'Sería así si las cargas se anularan uno a uno, pero +2 y −3 suman −1, no 0: sobraría un electrón que ningún magnesio entregó.' },
        { id: 'inversa', texto: 'Mg₂N₃', error: 'QM-FORM-INVERSA', siFuera: 'Sería así si cada ion llevara su propia carga como subíndice, pero así da 2 · (+2) + 3 · (−3) = −5, no 0. El subíndice de cada ion es la carga del otro.' },
        { id: 'no-calza', texto: 'Ninguna: no calzan', error: 'QM-FORM-NO-CALZA', siFuera: 'Sería así si solo pudieran unirse uno a uno. Con tres Mg y dos N, sí calzan: salen seis electrones y llegan seis.' },
      ],
      dibujo: simb([[atomoL('Mg'), '+', atomoL('N'), '→', '?']]),
      revelar: simb(filasCompuesto('Mg', 'N').filas, { transfiere: filasCompuesto('Mg', 'N').transfiere }),
      coincide: 'Coincide: tres Mg entregan 6 electrones y dos N los reciben.',
      noCoincide: 'Es Mg₃N₂: 3 · (+2) + 2 · (−3) = 0.',
    },
    mira: {
      haz: ['Cuenta hasta el octeto', 'Prueba con magnesio', 'Suma las cargas', 'Mira la red completa', 'Golpea el cristal'],
      pieza: 'quim-enlace',
      datos: { vista: 'simbolos', filas: [{ fichas: [atomoL('Na'), '+', atomoL('Cl'), '→', ionL('Na'), ionL('Cl')], desde: 1 },
        { fichas: [atomoL('Mg'), '+', '2', atomoL('Cl'), '→', 'MgCl₂'], desde: 3 }], transfiere: [[0, 0, 2], [1, 0, 3]],
        alt: 'El sodio entrega su electrón al cloro y quedan Na⁺ y Cl⁻ entre corchetes; abajo, un magnesio entrega dos electrones a dos cloros: MgCl₂.' },
      voz: 'Sigamos cada electrón que pasa.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El sodio tiene un solo electrón de valencia y al cloro le falta uno para 8. El sodio se lo entrega: el sodio queda con carga +1 y el cloro, con −1.', ecuacion: ['Na', El('•'), ' + Cl → Na', Cq('⁺'), ' + Cl', Cq('⁻')] },
        { estado: { corte: 1 }, texto: 'Los dos iones quedan con 8 electrones en su último nivel, como un gas noble: eso dice la regla del octeto. El Na⁺ se queda con el nivel de abajo, que ya estaba lleno.', ecuacion: ['Na⁺: como el neón', SEP, 'Cl⁻: como el argón'] },
        { estado: { corte: 3 }, texto: 'El magnesio entrega dos electrones, pero cada cloro recibe solo uno, porque le falta uno para 8. Por eso hacen falta dos cloros.', ecuacion: ['Mg', Cq('²⁺'), ' + 2 Cl', Cq('⁻'), ' → MgCl₂'] },
        { estado: { corte: 3 }, texto: 'La fórmula junta los iones en la proporción que da carga total cero, un Mg²⁺ por cada dos Cl⁻, porque un trozo de sólido no tiene carga.', ecuacion: ['(+2) + 2 · (−1) = 0'] },
        { estado: { corte: 3 }, texto: 'En el sólido no hay moléculas: cada ion queda rodeado de varios de carga opuesta, y la fórmula solo dice en qué proporción están en la red.' },
        { estado: { corte: 3 }, texto: 'Por esa red, el sólido iónico funde a alta temperatura, porque hay que separar muchos iones que se atraen. También se quiebra al golpearlo y conduce solo fundido o disuelto.' },
      ],
    },
    regla: {
      texto: 'El metal entrega sus electrones de valencia y queda como ion positivo; el no metal recibe los que le faltan para 8 y queda negativo. Así los dos quedan con los electrones de un gas noble. Como los electrones que salen son los que llegan, la fórmula da carga total cero: dos Al³⁺ y tres O²⁻, Al₂O₃.',
      ecuacion: ['metal: ', El('pierde sus e⁻ de valencia'), SEP, 'no metal: ', El('gana hasta 8'), SEP, 'carga total = 0', SEP, '2 · (+3) + 3 · (−2) = 0 → Al₂O₃'],
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q31): del grupo 13 solo el aluminio queda como gas noble (el Ga³⁺ es [Ar]3d¹⁰).
      condicion: 'se unen metales de los grupos 1 y 2, o el aluminio, con no metales de los grupos 15, 16 y 17. Otros metales, como el hierro o el cobre, no quedan como un gas noble y su carga se da como dato.',
      voz: 'Cuenta lo que entrega y lo que recibe: deben ser iguales.',
      dibujo: simb(filasCompuesto('Al', 'O').filas, { transfiere: filasCompuesto('Al', 'O').transfiere }),
    },
    mundo: MUNDO_IONICO,
    resuelve: {
      pieza: 'quim-enlace',
      generar(s) {
        const [m, x] = PARES_IR[s % PARES_IR.length], F = formula(m, x), c = filasCompuesto(m, x, false);
        return {
          enunciado: `¿Cuál es la fórmula del compuesto iónico que forman el ${nombre(m)} y el ${nombre(x)}?`,
          datos: [lugarTxt(m), lugarTxt(x), D2.cero],
          dibujo: simb([[atomoL(m), '+', atomoL(x)]]),
          pasos: [
            { tipo: 'pide', texto: 'Piden la fórmula, es decir, cuántos iones de cada elemento hacen falta para que la carga total sea cero.' },
            { tipo: 'datos', texto: `El ${nombre(m)} tiene ${eTxt(F.qm)} de valencia, y al ${nombre(x)} le ${F.qx === 1 ? 'falta' : 'faltan'} ${F.qx} para llegar a 8.` },
            { tipo: 'regla', texto: 'El metal entrega sus electrones de valencia y el no metal recibe los que le faltan para llegar a 8; así, los dos quedan como un gas noble. Como los electrones que salen son los que llegan, la fórmula da carga total cero.' },
            { tipo: 'cuentas', texto: `Los iones son ${ionTxt(m)} y ${ionTxt(x)}. Se busca cuántos de cada uno hacen que las cargas positivas anulen a las negativas.`, ecuacion: [`${F.a} · (+${F.qm}) + ${F.b} · (−${F.qx}) = 0 → ${F.texto}`],
              dibujo: simb(c.filas, { transfiere: c.transfiere }) },
            { tipo: 'sentido', texto: `${F.a === 1 ? `El ${m} entrega` : `Los ${F.a} ${m} entregan`} ${eTxt(F.transfiere)}, y ${F.b === 1 ? `el ${x} recibe` : `los ${F.b} ${x} reciben`} esos mismos electrones (${F.b} · ${F.qx}). Así no sobra ni falta ningún electrón.` },
          ],
          respuesta: [F.texto],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-enlace',
      voz: 'Piensa qué átomo entrega electrones, cuál los recibe y cuántos.',
      generar(sem) {
        const r = azar(sem * 73 + 5), tipo = sem % 4;
        if (tipo === 3) return vfDe(r, AFIRMA_I, [D2.cero]);
        return [casoCarga, casoFormula, casoTransfiere][tipo](r);
      },
    },
  };

  // ---------- Idea 3 (rehecha, 19 nov): estructuras de Lewis y octeto ----------
  // Propuesta A3. Objeto de la primera pantalla: el aire por la ventana, moléculas de N₂ y O₂ (quim-enlace, de prueba).
  // Cambia: la molécula · Permanece: los electrones de valencia que se reparten, en rayas y pares libres · Progresa: de
  // enlaces simples (H₂, HCl, H₂O) a dobles (O₂, CO₂) · Se reserva: el triple enlace (Predice: el N₂), que no sale en el
  // juego · Debe verse: que rayas y pares libres suman los electrones de valencia.
  // Errores: QM-N2-DOBLE (trampa de San Marcos 2025-II n.º 93), QM-OCTETO-FALTA, QM-SIN-ENLACE, EN4 (no contar la carga o
  // contar enlaces), QM-NVAL-SIGNO (la carga al revés), QM-LIBRES-TODOS (todos los pares del central como libres),
  // QM-LIBRES-ELECTRONES (electrones como pares), QM-ORDEN-SIMPLE (todo enlace es simple), QM-ELEMENTO-COMPUESTO (el O₂
  // como compuesto; San Marcos 2024-I n.º 87).
  const At = (id, t, x, y) => ({ id, t, x, y });
  const Bo = (a, b, orden = 1) => ({ a, b, orden });
  const Pa = (en, ...angs) => angs.map(ang => ({ en, ang, color: 'f' }));
  // Estructuras de Lewis dibujadas: átomos, enlaces y pares libres; la cuenta se comprueba contra los electrones de valencia.
  const LEWIS = {
    H2: { t: 'H₂', atomos: [At('a', 'H', -0.6, 0), At('b', 'H', 0.6, 0)], enlaces: [Bo('a', 'b')], pares: [] },
    Cl2: { t: 'Cl₂', atomos: [At('a', 'Cl', -0.75, 0), At('b', 'Cl', 0.75, 0)], enlaces: [Bo('a', 'b')], pares: [...Pa('a', 180, -90, 90), ...Pa('b', 0, -90, 90)] },
    HCl: { t: 'HCl', atomos: [At('a', 'H', -0.75, 0), At('b', 'Cl', 0.75, 0)], enlaces: [Bo('a', 'b')], pares: Pa('b', 0, -90, 90) },
    H2O: { t: 'H₂O', atomos: [At('o', 'O', 0, 0), At('h1', 'H', -0.95, 0.7), At('h2', 'H', 0.95, 0.7)], enlaces: [Bo('o', 'h1'), Bo('o', 'h2')], pares: Pa('o', -135, -45) },
    NH3: { t: 'NH₃', atomos: [At('n', 'N', 0, 0), At('h1', 'H', -1, 0.6), At('h2', 'H', 1, 0.6), At('h3', 'H', 0, 1.15)], enlaces: [Bo('n', 'h1'), Bo('n', 'h2'), Bo('n', 'h3')], pares: Pa('n', -90) },
    CH4: { t: 'CH₄', atomos: [At('c', 'C', 0, 0), At('h1', 'H', 0, -1.1), At('h2', 'H', 0, 1.1), At('h3', 'H', -1.1, 0), At('h4', 'H', 1.1, 0)],
      enlaces: [Bo('c', 'h1'), Bo('c', 'h2'), Bo('c', 'h3'), Bo('c', 'h4')], pares: [] },
    O2: { t: 'O₂', atomos: [At('a', 'O', -0.65, 0), At('b', 'O', 0.65, 0)], enlaces: [Bo('a', 'b', 2)], pares: [...Pa('a', 135, -135), ...Pa('b', 45, -45)] },
    CO2: { t: 'CO₂', atomos: [At('o1', 'O', -1.25, 0), At('c', 'C', 0, 0), At('o2', 'O', 1.25, 0)], enlaces: [Bo('o1', 'c', 2), Bo('c', 'o2', 2)], pares: [...Pa('o1', 135, -135), ...Pa('o2', 45, -45)] },
    N2: { t: 'N₂', atomos: [At('a', 'N', -0.65, 0), At('b', 'N', 0.65, 0)], enlaces: [Bo('a', 'b', 3)], pares: [...Pa('a', 180), ...Pa('b', 0)] },
    HCN: { t: 'HCN', atomos: [At('h', 'H', -1.25, 0), At('c', 'C', 0, 0), At('n', 'N', 1.25, 0)], enlaces: [Bo('h', 'c'), Bo('c', 'n', 3)], pares: Pa('n', 0) },
    CH2O: { t: 'CH₂O', atomos: [At('c', 'C', 0, 0), At('o', 'O', 0, -1.2), At('h1', 'H', -1, 0.7), At('h2', 'H', 1, 0.7)], enlaces: [Bo('c', 'o', 2), Bo('c', 'h1'), Bo('c', 'h2')], pares: Pa('o', -135, -45) },
  };
  const valTotal = k => LEWIS[k].atomos.reduce((a, x) => a + val(x.t), 0);
  const compartidos = k => LEWIS[k].enlaces.reduce((a, e) => a + e.orden, 0);
  const libres = k => LEWIS[k].pares.length;
  for (const k of Object.keys(LEWIS)) if (2 * compartidos(k) + 2 * libres(k) !== valTotal(k)) throw new Error(`Lewis ${k}: no cuadra la cuenta`);
  const lewisDib = (k, o = {}) => ({ pieza: 'quim-molecula', datos: Object.assign({ atomos: LEWIS[k].atomos, enlaces: LEWIS[k].enlaces, pares: LEWIS[k].pares, escala: 62, alto: 170,
    alt: `Estructura de Lewis del ${LEWIS[k].t}: ${compartidos(k)} par${compartidos(k) > 1 ? 'es' : ''} compartido${compartidos(k) > 1 ? 's' : ''} y ${libres(k)} par${libres(k) === 1 ? '' : 'es'} libre${libres(k) === 1 ? '' : 's'}.` }, o), estado: {} });
  const JUEGO_L = ['H2', 'Cl2', 'HCl', 'H2O', 'NH3', 'CH4', 'O2', 'CO2'];
  const MAX_LIBRES = Math.max(...JUEGO_L.map(libres));
  const parTxt = n => `${n} par${n > 1 ? 'es' : ''} compartido${n > 1 ? 's' : ''}`;
  const pTxt = n => (n === 0 ? 'ningún par libre' : `${n} par${n > 1 ? 'es' : ''} libre${n > 1 ? 's' : ''}`);
  const D3 = { enlace: 'Cada raya: un par compartido (2 electrones)', par: 'Cada par libre: 2 electrones', meta: 'Octeto: 8 electrones alrededor de cada átomo (el H, 2)', carga: 'Electrones a repartir = suma de valencias − carga del ion (un anión 2− suma 2; un catión 1+ resta 1)' };
  const valTxt = ss => `Electrones de valencia: ${[...new Set(ss)].map(s => `${s} ${val(s)}`).join('; ')}`;
  // Especies para contar electrones a repartir: [texto, átomos, carga].
  const ESPECIES_A = [['NH₄⁺', ['N', 'H', 'H', 'H', 'H'], 1], ['H₃O⁺', ['O', 'H', 'H', 'H'], 1], ['OH⁻', ['O', 'H'], -1], ['CN⁻', ['C', 'N'], -1], ['NO₃⁻', ['N', 'O', 'O', 'O'], -1],
    ['PO₄³⁻', ['P', 'O', 'O', 'O', 'O'], -3], ['ClO₄⁻', ['Cl', 'O', 'O', 'O', 'O'], -1], ['CCl₄', ['C', 'Cl', 'Cl', 'Cl', 'Cl'], 0], ['NF₃', ['N', 'F', 'F', 'F'], 0], ['H₂S', ['H', 'H', 'S'], 0],
    ['SO₃²⁻', ['S', 'O', 'O', 'O'], -2], ['NO₂⁻', ['N', 'O', 'O'], -1]];
  const ESPECIES_R = [['CO₃²⁻', ['C', 'O', 'O', 'O'], -2], ['PCl₃', ['P', 'Cl', 'Cl', 'Cl'], 0], ['NH₂⁻', ['N', 'H', 'H'], -1], ['SO₄²⁻', ['S', 'O', 'O', 'O', 'O'], -2], ['CH₂O', ['C', 'H', 'H', 'O'], 0], ['BH₄⁻', ['B', 'H', 'H', 'H', 'H'], -1]];
  const sumaVal = ats => ats.reduce((a, s) => a + val(s), 0);
  const qTxt = q => (q === 0 ? 'sin carga' : `carga ${q > 0 ? '+' : '−'}${Math.abs(q)}`);
  function casoElectrones3(r) {
    const [t, ats, q] = r.de(ESPECIES_A), n = sumaVal(ats) - q;
    return {
      pregunta: `¿Cuántos electrones hay que repartir en la estructura de Lewis del ${t}?`,
      datos: [valTxt(ats), D3.carga],
      opciones: ops(String(n), q ? [String(sumaVal(ats)), 'EN4', 'Sumar los de valencia está bien, pero falta la carga. Un anión ganó electrones, que también se reparten, y un catión perdió algunos, que ya no están.'] : [String(ats.length - 1), 'EN4', 'Ese número cuenta los enlaces, que todavía no se conocen. Se piden los electrones de valencia que se reparten, y salen de sumar los de cada átomo.'],
        q ? [String(sumaVal(ats) + q), 'QM-NVAL-SIGNO', q > 0 ? 'Sería así si el catión hubiera ganado electrones. Los perdió: cada carga positiva es un electrón de menos, así que su carga se resta.' : 'Sería así si el anión hubiera perdido electrones. Los ganó: cada carga negativa es un electrón de más, así que su carga se suma.'] : [String(8 * ats.filter(s => s !== 'H').length + 2 * ats.filter(s => s === 'H').length), 'QM-NVAL-OCTETOS', 'Ese número suma los octetos que se buscan. Lo que se reparte son los electrones de valencia que traen los átomos.'],
        [String(ats.length), 'EN4', 'Ese número cuenta los átomos, pero cada átomo aporta todos sus electrones de valencia, no uno.'],
        [String(n / 2), 'QM-LIBRES-ELECTRONES', 'Ese número cuenta pares, y se piden electrones: cada par tiene dos.']),
      solucion: { texto: q ? `Sumo los electrones de valencia de todos los átomos y ${q > 0 ? 'resto' : 'sumo'} ${Math.abs(q)} por la carga del ion, porque ${q > 0 ? 'un catión perdió esos electrones' : 'un anión ganó esos electrones'}.` : 'Sumo los electrones de valencia de todos los átomos. Como la molécula no tiene carga, no hay nada que agregar ni quitar.', ecuacion: [`${sumaVal(ats)}${q ? ` ${q > 0 ? '−' : '+'} ${Math.abs(q)}` : ''} = `, El(`${n} e⁻`)] },
    };
  }
  // Pares libres del átomo central (molécula neutra con octeto, del motor de plantillas/enlace).
  // Los de «Así se resuelve» no son los del juego (el H₂O abre el juego; lector en frío, 19 nov).
  const CENTRALES_A = ['H2S', 'PCl3', 'NF3', 'SCl2', 'CCl4', 'NH3', 'CH4'], CENTRALES_R = ['PH3', 'OF2', 'SiH4', 'NCl3'];
  const especie = k => ({ H2S: { central: 'S', ligandos: ['H', 'H'] }, PH3: { central: 'P', ligandos: ['H', 'H', 'H'] }, OF2: { central: 'O', ligandos: ['F', 'F'] },
    SiH4: { central: 'Si', ligandos: ['H', 'H', 'H', 'H'] }, NCl3: { central: 'N', ligandos: ['Cl', 'Cl', 'Cl'] }, BrF3: { central: 'Br', ligandos: ['F', 'F', 'F'] } }[k] || k);
  const textoK = k => M.lewis(especie(k)).formula;
  function casoLibresCentral(r) {
    const k = r.de(CENTRALES_A), L = M.lewis(especie(k)), c = L.central, lig = L.ligandos.length;
    return {
      pregunta: `En la estructura de Lewis del ${L.formula}, ¿cuántos pares libres tiene el átomo central, el ${c}?`,
      datos: [valTxt([c, ...L.ligandos.map(x => x.simbolo)]), D3.enlace, D3.meta],
      opciones: ops(String(L.paresLibres), [String(4), 'QM-LIBRES-TODOS', `La meta de 8 está bien, pero ${lig === 4 ? 'sus 4 pares' : `${lig} de sus 4 pares`} están en los enlaces, así que no son libres: un par libre es el que no se comparte.`],
        [String(val(c) - lig), 'QM-LIBRES-ELECTRONES', `Ese número cuenta electrones, no pares: los ${val(c) - lig} electrones que le quedan forman ${pTxt(L.paresLibres)}, porque cada par tiene dos.`],
        [String(L.paresLibres + lig), 'QM-LIBRES-TODOS', 'Ese número suma también los pares de los enlaces, que son compartidos y no libres.'], [String(L.paresLibres + 1), 'QM-LIBRES-UNO', 'Sobra un par: con él, el átomo central pasaría de 8 electrones, y sus electrones de valencia no alcanzan para ese par.']),
      solucion: { texto: val(c) === lig ? `El ${c} pone sus ${lig} electrones de valencia en ${lig} enlaces, uno en cada uno, y no le queda ninguno libre.` : `El ${c} pone un electrón en cada uno de sus ${lig} enlaces, y ${val(c) - lig === 2 ? 'los 2 que le quedan forman un par libre' : `los ${val(c) - lig} que le quedan, agrupados de dos en dos, forman ${pTxt(L.paresLibres)}`}.`, ecuacion: [`(${val(c)} − ${lig}) ÷ 2 = `, El(String(L.paresLibres)), `: ${pTxt(L.paresLibres)}`] },
    };
  }
  // El enlace entre dos átomos (simple, doble o triple), sin el N₂ de la predicción.
  const ORDEN_A = [['O2', 'a', 'b', 'los dos oxígenos del O₂'], ['CO2', 'c', 'o1', 'el carbono y un oxígeno del CO₂'], ['HCN', 'c', 'n', 'el carbono y el nitrógeno del HCN'],
    ['CH2O', 'c', 'o', 'el carbono y el oxígeno del CH₂O'], ['Cl2', 'a', 'b', 'los dos cloros del Cl₂'], ['HCl', 'a', 'b', 'el hidrógeno y el cloro del HCl'], ['HCN', 'h', 'c', 'el hidrógeno y el carbono del HCN']];
  const ORDEN_TXT = { 1: 'Simple: un par compartido', 2: 'Doble: dos pares compartidos', 3: 'Triple: tres pares compartidos' };
  function casoOrden(r) {
    const [k, a, b, quien] = r.de(ORDEN_A), o = LEWIS[k].enlaces.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)).orden;
    const ats = LEWIS[k].atomos.map(x => x.t);
    return {
      pregunta: `¿Cómo es el enlace entre ${quien}?`,
      datos: [valTxt(ats), D3.meta],
      opciones: ops(ORDEN_TXT[o], ...[1, 2, 3].filter(x => x !== o).map(x => [ORDEN_TXT[x], x < o ? 'QM-OCTETO-FALTA' : 'QM-OCTETO-SOBRA', x < o ? 'Con menos pares compartidos, a alguno de los dos átomos le faltarían electrones para su octeto, porque no hay electrones de sobra para más pares libres.' : 'Con más pares compartidos, alguno de los dos átomos pasaría de su meta de electrones: 8, o 2 si es hidrógeno.']),
        ['Iónico: un átomo le entrega electrones al otro', 'EN5', 'Sería así si uno de los átomos fuera un metal. Aquí solo hay no metales, que comparten pares.']),
      solucion: { texto: `Con ${parTxt(compartidos(k))} entre todos y ${pTxt(libres(k))}, cada átomo llega a su meta, 8 o 2 si es hidrógeno, y no sobra ningún electrón.`, ecuacion: [`${LEWIS[k].t}: ${2 * compartidos(k)} + ${2 * libres(k)} = `, El(`${valTotal(k)} e⁻`)] },
    };
  }
  function casoPares(r) {
    const k = r.de(['HCN', 'CH2O', 'CO2', 'O2', 'Cl2', 'NH3']), c = compartidos(k), l = libres(k), tot = valTotal(k) / 2;
    const tx = (a, b) => `${a} compartido${a > 1 ? 's' : ''} y ${b} libre${b === 1 ? '' : 's'}`;
    return {
      pregunta: `En la estructura de Lewis del ${LEWIS[k].t}, ¿cuántos pares compartidos y cuántos pares libres hay en total?`,
      datos: [valTxt(LEWIS[k].atomos.map(x => x.t)), D3.enlace, D3.meta],
      opciones: ops(tx(c, l), [tx(LEWIS[k].enlaces.length, tot - LEWIS[k].enlaces.length), 'QM-ORDEN-SIMPLE', 'Contaste las uniones, pero un enlace doble o triple comparte más de un par: hay que contar cada raya.'],
        [tx(c, 2 * l), 'QM-LIBRES-ELECTRONES', 'Los compartidos están bien, pero los libres se contaron como electrones, no como pares: cada par libre tiene dos electrones.'], [tx(l, c), 'QM-PARES-INVERSO', 'Son los mismos números, pero al revés: los compartidos son los de las rayas, entre dos átomos, y los libres, los puntos de un solo átomo.'],
        [tx(c, tot), 'QM-PARES-TOTAL', 'Los compartidos están bien, pero los libres son solo los pares que sobran después de los enlaces.']),
      solucion: { texto: `Los ${valTotal(k)} electrones de valencia forman ${tot} pares: ${c} van en los enlaces, uno por cada raya, y el resto queda libre.`, ecuacion: [`${tot} − ${c} = `, El(String(l)), `: ${pTxt(l)}`] },
    };
  }
  const AFIRMA_L = [
    ['El O₂ es un compuesto.', false, 'tiene un solo elemento, así que es una sustancia simple; un compuesto tiene dos elementos o más'],
    ['El CO₂ tiene dos enlaces dobles.', true, 'con O=C=O, todos los átomos llegan a 8; con enlaces simples, el carbono quedaría con 4'],
    ['En el H₂O, el oxígeno tiene dos pares libres.', true, 'el oxígeno usa 2 de sus 6 electrones en los enlaces y le quedan 4, que son dos pares'],
    ['En el HCl hay dos pares compartidos.', false, 'hay uno solo, el del enlace H–Cl, ya que el hidrógeno solo admite 2 electrones'],
    ['El hidrógeno queda con 8 electrones en el H₂.', false, 'su meta es 2, como el helio, ya que su único nivel se llena con 2'],
    ['El NH₃ tiene ocho electrones de valencia.', true, 'son 5 del N y 1 de cada uno de los tres H'],
  ];
  const D_AFIRMA_L = [valTxt(['H', 'C', 'N', 'O', 'Cl']), D3.meta];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (cuentas-a.js): H₂O 6 + 2 = 8 · NH₄⁺ 5 + 4 − 1 = 8 · HCl 7 − 1 = 6,
  // 3 pares · CO₃²⁻ 4 + 18 + 2 = 24 · O₂ 12 = 2 · 2 + 4 · 2 · H₂S (6 − 2) ÷ 2 = 2 · CH₂O 12 = 4 · 2 + 2 · 2 · CN⁻ 4 + 5 + 1 =
  // 10 · NH₃ 3 y 1 · N₂ 10 = 3 · 2 + 2 · 2; O₂ 12 · HCN 10 = 4 · 2 + 1 · 2 · PH₃ (5 − 3) ÷ 2 = 1; H₂S 2 · SO₄²⁻ 6 + 24 + 2 = 32.
  const EJEMPLOS_LEWIS = [
    { nivel: 1, titulo: 'Los electrones del agua',
      enunciado: '¿Cuántos electrones de valencia hay que repartir en la estructura de Lewis del H₂O?',
      datos: [valTxt(['H', 'O'])],
      solucion: [{ texto: 'Sumo los del oxígeno y los de los dos hidrógenos. Como la molécula no tiene carga, no se agrega ni se quita nada.', ecuacion: ['6 + 2 · 1 = ', El('8 e⁻')] }],
      respuesta: [El('8 electrones')] },
    { nivel: 1, titulo: 'Un catión de cinco átomos',
      enunciado: '¿Cuántos electrones hay que repartir en la estructura de Lewis del ion NH₄⁺?',
      datos: [valTxt(['N', 'H']), D3.carga],
      solucion: [{ texto: 'Sumo los de valencia y resto 1, porque la carga + dice que el catión perdió un electrón.', ecuacion: ['5 + 4 · 1 − 1 = ', El('8 e⁻')] }],
      respuesta: [El('8 electrones')] },
    { nivel: 1, titulo: 'Los pares del cloro',
      enunciado: 'En la estructura de Lewis del HCl, ¿cuántos pares libres tiene el cloro?',
      datos: [valTxt(['H', 'Cl']), D3.enlace],
      figura: lewisDib('HCl', { pares: [], textos: [{ x: 0.75, y: -0.75, t: '?' }] }),
      solucion: [{ texto: 'El cloro pone 1 de sus 7 electrones en el enlace con el hidrógeno; le quedan 6, que se agrupan de dos en dos: 3 pares.', ecuacion: ['(7 − 1) ÷ 2 = ', El('3 pares libres')] }],
      respuesta: [El('3 pares libres')] },
    { nivel: 1, titulo: 'Lo que comparte un doble',
      enunciado: '¿Cuántos electrones comparten dos átomos unidos por un enlace doble?',
      datos: [D3.enlace],
      solucion: [{ texto: 'Un enlace doble se dibuja con dos rayas, que son dos pares compartidos, y los dos átomos cuentan esos electrones como suyos.', ecuacion: ['2 · 2 = ', El('4 e⁻')] }],
      respuesta: [El('4 electrones')] },
    { nivel: 1, titulo: 'El ion de la tiza',
      enunciado: '¿Cuántos electrones hay que repartir en la estructura de Lewis del ion CO₃²⁻?',
      datos: [valTxt(['C', 'O']), D3.carga],
      solucion: [{ texto: 'Sumo los de valencia y 2 más, porque la carga 2− dice que el anión ganó dos electrones.', ecuacion: ['4 + 3 · 6 + 2 = ', El('24 e⁻')] }],
      respuesta: [El('24 electrones')] },
    { nivel: 2, titulo: 'El oxígeno que respiras',
      enunciado: '¿Cómo es la estructura de Lewis del O₂? Di el tipo de enlace y cuántos pares libres tiene cada oxígeno.',
      datos: [valTxt(['O']), D3.enlace, D3.meta],
      solucion: [
        { texto: 'Hay 12 electrones. Un enlace simple usa 2 y quedan 10, que no alcanzan para tres pares libres en cada O: harían falta 12. Por eso comparten un par más.' },
        { texto: 'Con un enlace doble, cada O tiene 4 electrones compartidos y 2 pares libres: en total, 8.', ecuacion: ['2 · 2 + 4 · 2 = ', El('12 e⁻')] },
      ],
      respuesta: ['Enlace doble; ', El('2 pares libres'), ' en cada O'] },
    { nivel: 2, titulo: 'El gas de los huevos podridos',
      enunciado: 'En el H₂S, ¿cuántos pares libres tiene el azufre, que es el átomo central?',
      datos: [valTxt(['H', 'S']), D3.enlace, D3.meta],
      solucion: [
        { texto: 'El azufre forma un enlace con cada hidrógeno: usa 2 de sus 6.' },
        { texto: 'Le quedan 4 electrones, que forman pares libres.', ecuacion: ['(6 − 2) ÷ 2 = ', El('2 pares libres')] },
      ],
      respuesta: [El('2 pares libres')] },
    { nivel: 2, titulo: 'Un doble en el CH₂O',
      enunciado: 'En el CH₂O, el carbono está al centro, unido a dos H y a un O. ¿Qué enlace hay entre el C y el O, y cuántos pares libres tiene el O?',
      datos: [valTxt(['H', 'C', 'O']), D3.meta],
      solucion: [
        { texto: 'Hay 12 electrones. Tres enlaces simples usan 6, y los otros 6 van como 3 pares libres en el O.', ecuacion: ['4 + 2 · 1 + 6 = 12', SEP, '12 − 6 = 6'] },
        { texto: 'Así el O queda con 8, pero el C solo con 6: le faltan 2. El O comparte uno de sus pares, el enlace C=O pasa a doble y al O le quedan 2 pares libres.' },
      ],
      respuesta: ['Doble; ', El('2 pares libres')] },
    { nivel: 2, titulo: 'Un anión de dos átomos',
      enunciado: 'El ion CN⁻ tiene un carbono y un nitrógeno. ¿Cuántos electrones reparte y cómo es su enlace?',
      datos: [valTxt(['C', 'N']), D3.carga, D3.meta],
      solucion: [
        { texto: 'Sumo los electrones de valencia y agrego 1 por la carga del anión.', ecuacion: ['4 + 5 + 1 = ', El('10 e⁻')] },
        { texto: 'Con un triple enlace (6) y un par libre en cada átomo (4), los dos llegan a 8. Con un doble, los 10 electrones no alcanzarían.' },
      ],
      respuesta: [El('10 electrones'), '; enlace triple'] },
    { nivel: 2, titulo: 'Los pares del amoníaco',
      enunciado: 'En la estructura de Lewis del NH₃, ¿cuántos pares compartidos y cuántos pares libres hay?',
      datos: [valTxt(['N', 'H']), D3.enlace],
      solucion: [
        { texto: 'Hay 8 electrones de valencia, que forman 4 pares.', ecuacion: ['5 + 3 · 1 = 8'] },
        { texto: 'Tres pares van en los enlaces N–H, uno por cada hidrógeno; el que sobra queda libre en el nitrógeno, que así llega a 8.' },
      ],
      respuesta: ['3 compartidos y ', El('1 libre')] },
    { nivel: 3, titulo: 'Los dos gases del aire',
      enunciado: 'Sobre el N₂ y el O₂ del aire, ¿qué afirmación es correcta?',
      alternativas: ['Los dos tienen un enlace doble.', 'El N₂ tiene un enlace doble y el O₂, uno triple.', 'Los dos son compuestos.',
        'El O₂ tiene cuatro pares libres en cada átomo.', 'El N₂ tiene un enlace triple y el O₂, uno doble.'],
      datos: [valTxt(['N', 'O']), D3.meta],
      solucion: [
        { texto: 'El N₂ tiene 10 electrones: con un triple (6) y un par libre en cada N, los dos llegan a 8.' },
        { texto: 'El O₂ tiene 12: los dos O llegan a 8 con un doble y dos pares libres en cada uno.' },
        { texto: ['La ', letra('A'), ' y la ', letra('B'), ' le dan al N₂ un doble: con 10 electrones, uno de los N quedaría con 6.'] },
        { texto: ['La ', letra('C'), ' olvida que tienen un solo elemento: son sustancias simples. La ', letra('D'), ' cuenta electrones, no pares: cada O tiene 4 electrones libres, que son 2 pares.'] },
      ],
      respuesta: [letra('E'), ', triple en el N₂ y doble en el O₂'] },
    { nivel: 3, titulo: 'La estructura del HCN',
      enunciado: 'En el HCN, el carbono está al centro. ¿Qué afirmación sobre su estructura de Lewis es correcta?',
      alternativas: ['Tiene un enlace triple C≡N y un par libre en el nitrógeno.', 'Tiene dos enlaces dobles.', 'El carbono tiene dos pares libres.',
        'Reparte 12 electrones.', 'Tiene un enlace triple H≡C.'],
      datos: [valTxt(['H', 'C', 'N']), D3.meta],
      solucion: [
        { texto: 'Hay 1 + 4 + 5 = 10 electrones. El enlace H–C usa 2, el C≡N usa 6 y el par que queda va libre en el N.', ecuacion: ['2 + 6 + 2 = ', El('10 e⁻')] },
        { texto: ['La ', letra('B'), ' pondría un doble con el H, que solo admite 2 electrones, es decir, un solo enlace. La ', letra('C'), ' necesitaría 14 electrones, y hay 10.'] },
        { texto: ['La ', letra('D'), ' suma mal: 1 + 4 + 5 da 10, no 12. La ', letra('E'), ' le da al hidrógeno 6 electrones compartidos, y su meta es 2.'] },
      ],
      respuesta: [letra('A'), ', triple C≡N'] },
    { nivel: 3, titulo: 'Dos moléculas con hidrógeno',
      enunciado: 'En el PH₃ y el H₂S, ¿cuántos pares libres tiene el átomo central de cada uno?',
      alternativas: ['0 y 0', '1 y 1', '2 y 1', '1 y 2', '2 y 4'],
      datos: [valTxt(['H', 'P', 'S']), D3.enlace, D3.meta],
      solucion: [
        { texto: 'El P pone 3 de sus 5 electrones en enlaces, y el S, 2 de sus 6; lo que les queda va en pares.', ecuacion: ['P: (5 − 3) ÷ 2 = 1', SEP, 'S: (6 − 2) ÷ 2 = 2'] },
        { texto: ['La ', letra('A'), ' cree que no tienen pares libres, pero al P y al S les sobran electrones después de los enlaces. La ', letra('B'), ' le da al S los mismos que al P, aunque el S tiene un electrón más y un enlace menos.'] },
        { texto: ['La ', letra('C'), ' los invierte. La ', letra('E'), ' cuenta electrones sueltos, no pares: 2 en el P y 4 en el S, que son 1 y 2 pares.'] },
      ],
      respuesta: [letra('D'), ', 1 y 2'] },
    { nivel: 3, titulo: 'Un anión de cinco átomos',
      enunciado: '¿Cuántos electrones hay que repartir en la estructura de Lewis del ion SO₄²⁻?',
      alternativas: ['30', '24', '32', '34', '28'],
      datos: [valTxt(['S', 'O']), D3.carga],
      solucion: [
        { texto: 'Sumo los de valencia: el azufre y los cuatro oxígenos tienen 6 cada uno. Además, el anión ganó dos electrones, que se suman.', ecuacion: ['6 + 4 · 6 + 2 = ', El('32 e⁻')] },
        { texto: ['La ', letra('A'), ' olvida la carga. La ', letra('B'), ' cuenta solo los cuatro oxígenos y se olvida del azufre. La ', letra('D'), ' suma la carga dos veces.'] },
        { texto: ['La ', letra('E'), ' resta la carga, como si fuera un catión, pero un anión ganó electrones: se suman.'] },
      ],
      respuesta: [letra('C'), ', ', El('32 electrones')] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F). I. El O₂ es un compuesto. II. El CO₂ tiene dos enlaces dobles. III. En el H₂O, el oxígeno tiene dos pares libres.',
      alternativas: ['VVV', 'FVV', 'FVF', 'VFV', 'FFV'],
      datos: D_AFIRMA_L,
      solucion: [
        { texto: 'I es falsa: el O₂ tiene un solo elemento. II es verdadera: O=C=O. III es verdadera: le quedan 4 electrones.', ecuacion: ['FVV'] },
        { texto: ['La ', letra('A'), ' y la ', letra('D'), ' llaman compuesto al O₂, que tiene un solo elemento. La ', letra('C'), ' olvida los pares del oxígeno: le quedan 4 electrones, que son dos pares.'] },
        { texto: ['La ', letra('E'), ' le pone enlaces simples al CO₂, que dejarían al carbono con solo 4 electrones.'] },
      ],
      respuesta: [letra('B'), ', FVV'] },
  ];

  // «En el mundo» de la idea 3 (29 nov; docs/teoria.md, 4k): el fósforo en el silicio de un panel solar. Cada silicio
  // comparte un par con cada uno de sus cuatro vecinos y completa 8; el fósforo trae 5 electrones de valencia, completa 8
  // con cuatro pares y el quinto no cabe en ningún enlace: queda suelto y lleva la corriente (silicio de tipo n).
  // Fuentes: HyperPhysics («The Doping of Semiconductors») y TU Delft OCW (Solar Energy, sección 6B); paneles solares en
  // las islas de los Uros, casi 800 familias (Andina), y la mayoría de los paneles son de silicio cristalino (Argus
  // Media). La pregunta va al germanio, que trae 4 como el silicio. No usa el N₂ (Predice) ni moléculas de las misiones.
  const SVG_SILICIO = (() => {
    const P = [[110, 70], [210, 70], [310, 70], [110, 170], [210, 170], [310, 170], [110, 270], [210, 270], [310, 270]];
    const lado = (a, b) => {
      const [x1, y1] = P[a], [x2, y2] = P[b], h = y1 === y2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const linea = `<line x1="${h ? x1 + 26 : x1}" y1="${h ? y1 : y1 + 26}" x2="${h ? x2 - 26 : x2}" y2="${h ? y2 : y2 - 26}" stroke="currentColor" stroke-width="2"/>`;
      const puntos = h ? [[mx - 9, my - 9], [mx + 9, my - 9]] : [[mx - 9, my - 9], [mx - 9, my + 9]];
      return linea + puntos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--c-f)"/>`).join('');
    };
    const pares = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]];
    return `<svg viewBox="0 0 520 330" width="520" height="330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${pares.map(([a, b]) => lado(a, b)).join('')}
    ${P.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="24" style="fill:var(--card)" stroke="currentColor" stroke-width="${k === 4 ? 3.5 : 2}"/>
    <text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${k === 4 ? 'P' : 'Si'}</text>`).join('')}
    <circle cx="238" cy="142" r="5" style="fill:var(--c-f)"/>
    <path d="M246 136L352 104" style="stroke:var(--c-f)" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="358" y="100" font-size="17" font-weight="700" style="fill:var(--c-f)">el quinto electrón</text>
    <text x="358" y="122" font-size="17" font-weight="700" style="fill:var(--c-f)">del P: queda suelto</text>
    <text x="358" y="190" font-size="16" style="fill:var(--muted)">cada raya con dos</text>
    <text x="358" y="210" font-size="16" style="fill:var(--muted)">puntos es un par</text>
    <text x="358" y="230" font-size="16" style="fill:var(--muted)">compartido</text>
  </svg>`;
  })();
  const MUNDO_LEWIS = {
    hecho: 'Los paneles solares llevan fósforo metido en el silicio',
    parrafos: [
      // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): el quinto electrón del fósforo no
      // queda «suelto» por el octeto: queda poco ligado y el calor del ambiente lo pasa a conducir (Pearson y Bardeen, 1949).
      // Sin «cientos de familias» en los Uros: la cifra salía de una meta del MINEM, no de lo instalado.
      'En las islas de los Uros, en el lago Titicaca, muchas familias tienen luz eléctrica gracias a paneles solares, y la mayoría de los paneles se hacen de silicio. Pero el silicio puro casi no conduce la corriente, así que en una de sus capas se cambian unos pocos átomos de silicio por átomos de fósforo.',
      ['En el cristal, cada silicio comparte un par de electrones con cada uno de sus cuatro vecinos. El fósforo, en cambio, trae un electrón de valencia más que el silicio:',
        { linea: ['Si: ', El('4 e⁻'), ' de valencia', SEP, 'P: ', El('5 e⁻'), ' de valencia'] },
        { linea: ['P con cuatro pares compartidos: ', El('8 e⁻'), ' alrededor'] },
        'Con esos cuatro pares, el fósforo ya tiene sus 8, y su quinto electrón queda poco ligado: el calor del ambiente lo suelta, y es el que lleva la corriente.'],
    ],
    figura: { svg: SVG_SILICIO, alt: 'Un trozo plano del cristal de silicio: nueve átomos en cuadrícula, unidos por rayas con dos puntos, cada una un par compartido. El del centro es un fósforo; además de sus cuatro pares, tiene un electrón suelto que no está en ningún enlace.' },
    pregunta: {
      texto: 'Si en vez de fósforo pusieras germanio, que tiene 4 electrones de valencia como el silicio, ¿aportaría un electrón de más?',
      opciones: [
        { id: 'c', texto: 'No: sus cuatro electrones caben en los cuatro pares', correcta: true },
        { id: 'sobra', texto: 'Sí, uno, porque todo átomo nuevo trae uno de más', error: 'QM-IMPUREZA-SOBRA',
          siFuera: 'Es cierto que con el fósforo sobra uno. Pero sobra porque el fósforo trae 5 electrones y en los pares con sus vecinos solo caben 4; el germanio trae 4, justo los que caben.' },
        { id: 'cuatro', texto: 'Sí, cuatro, porque el germanio no comparte sus electrones', error: 'QM-SIN-ENLACE',
          siFuera: 'Sería así si el germanio no se uniera a sus vecinos. Como el silicio, le faltan 4 para tener 8, y los consigue compartiendo un par con cada uno de sus cuatro vecinos.' },
      ],
      porque: 'El germanio pone uno de sus 4 electrones en cada par con sus cuatro vecinos y queda con 8 alrededor, igual que el silicio, así que no aporta ninguno de más.',
    },
    fuente: 'Silicio con fósforo: Pearson y Bardeen, Physical Review (1949), y TU Delft; paneles solares en los Uros: Andina.',
  };

  const lewisIdea = {
    id: 'lewis-octeto',
    titulo: 'Estructuras de Lewis y octeto',
    pregunta: '¿Cómo se reparten los electrones en una molécula?',
    temas: ['Enlace covalente y estructuras de Lewis', 'Regla del octeto'],
    pieza: 'quim-molecula',
    aprendizaje: 'Se suman los electrones de valencia con la carga; se ponen enlaces y pares libres hasta el octeto y, si faltan, enlaces dobles o triples.',
    actividad: 'Revisar dónde quedó cada electrón de valencia en ocho moléculas.',
    lee: {
      tarjetas: [
        { titulo: 'El aire de la ventana', texto: 'De cada 100 partículas del aire, unas 78 son de nitrógeno y unas 21 de oxígeno. Cada una es una molécula de dos átomos iguales: N₂ u O₂.',
          pieza: 'quim-enlace', dibujo: OBJ('ventana', { nombre: 'El aire: moléculas de dos átomos' }) },
        { titulo: 'Una cuenta dibujada', texto: 'Una estructura de Lewis es un dibujo que reparte los electrones de valencia de todos los átomos de una molécula. Cada raya entre dos átomos es un par compartido, que cuenta para los dos, y cada par de puntos sobre un átomo es un par libre, que es solo suyo.' },
        { titulo: 'La meta de ocho', texto: 'Como en los iones, los átomos que comparten buscan quedar con 8 electrones alrededor, la cantidad estable de los gases nobles, y los compartidos cuentan para los dos. El hidrógeno se conforma con 2, como el helio, porque su único nivel se llena con 2.' },
        { titulo: 'Qué mirar', texto: 'En el juego eliges una molécula. Cuenta sus electrones de valencia y busca dónde quedó cada uno: en las rayas o en los pares libres. Si la cuenta no da, es que falta o sobra algún electrón.' },
      ],
    },
    ejemplos: EJEMPLOS_LEWIS,
    juega: {
      pieza: 'quim-molecula',
      consigna: 'Cada raya es un par compartido y cada par de puntos, un par libre. Revisa que los electrones de valencia estén todos.',
      mision: {
        texto: 'Busca la molécula del juego con más pares libres en total.',
        logrado: v => libres(v.k) === MAX_LIBRES,
        bien: 'Es el Cl₂, con un solo par compartido y seis pares libres, tres en cada cloro.',
      },
      voz: 'Las rayas y los puntos suman todos los electrones de valencia.',
      leyenda: [
        { s: '—', t: 'enlace: un par compartido' },
        { s: '=', t: 'enlace doble: dos pares compartidos' },
        { s: El('••'), t: 'un par libre' },
      ],
      controles: [{ id: 'k', etiqueta: 'Molécula', opciones: JUEGO_L.map(k => ({ valor: k, texto: LEWIS[k].t })), inicio: 'H2O' }],
      dibujo: v => lewisDib(v.k),
      lectura: v => [`${LEWIS[v.k].t}: `, El(`${valTotal(v.k)} e⁻`), ` = ${parTxt(compartidos(v.k))} (${2 * compartidos(v.k)}) + ${pTxt(libres(v.k))} (${2 * libres(v.k)})`],
      minimo: 4,
    },
    predice: {
      pieza: 'quim-molecula',
      pregunta: 'En el N₂ del aire, cada nitrógeno aporta 5 electrones de valencia. ¿Cómo quedan unidos los dos átomos?',
      datos: ['Nitrógeno: 5 electrones de valencia', 'Octeto: 8 electrones alrededor de cada átomo'],
      voz: 'Cuenta cuántos tiene cada N alrededor en cada caso.',
      opciones: [
        { id: 'c', texto: 'Con un enlace triple y un par libre en cada N', correcta: true },
        { id: 'doble', texto: 'Con un enlace doble y dos pares libres en cada N', error: 'QM-N2-DOBLE', siFuera: 'Sería así si hubiera 12 electrones, pero los dos nitrógenos solo traen 10. Un doble usa 4 y los cuatro pares libres, 8: harían falta 2 electrones que no hay.' },
        { id: 'simple', texto: 'Con un enlace simple y tres pares libres en cada N', error: 'QM-OCTETO-FALTA', siFuera: 'Sería así si hubiera 14 electrones: 2 del enlace y 12 en los seis pares libres. Con los 10 que hay, a cada N le faltarían electrones para su octeto.' },
        { id: 'no', texto: 'No se unen: cada N ya tiene sus electrones', error: 'QM-SIN-ENLACE', siFuera: 'Sería así si cada N ya tuviera 8. Tiene 5, así que le faltan 3, y los consigue compartiendo electrones con el otro nitrógeno.' },
      ],
      dibujo: { pieza: 'quim-molecula', datos: { atomos: LEWIS.N2.atomos, enlaces: [], pares: [], textos: [{ x: 0, y: -0.2, t: '?' }], escala: 62, alto: 170,
        alt: 'Dos átomos de nitrógeno, todavía sin enlace dibujado: cómo se unen es lo que se pregunta.' }, estado: {} },
      revelar: lewisDib('N2'),
      coincide: 'Coincide: N≡N usa 6 y los dos pares libres, 4: son los 10.',
      noCoincide: 'Es N≡N, con un par libre en cada N: 6 + 4 = 10 electrones.',
    },
    mira: {
      haz: ['Une los átomos', 'Reparte los que quedan', 'Forma enlaces dobles', 'Prueba un enlace triple'],
      pieza: 'quim-molecula',
      datos: { atomos: LEWIS.CO2.atomos,
        enlaces: [{ a: 'o1', b: 'c', orden: 1, desde: 2, hasta: 3 }, { a: 'c', b: 'o2', orden: 1, desde: 2, hasta: 3 }, { a: 'o1', b: 'c', orden: 2, desde: 4 }, { a: 'c', b: 'o2', orden: 2, desde: 4 }],
        pares: [...Pa('o1', 90, 180, -90).map(p => Object.assign(p, { desde: 3, hasta: 3 })), ...Pa('o2', 90, 0, -90).map(p => Object.assign(p, { desde: 3, hasta: 3 })),
          ...Pa('o1', 135, -135).map(p => Object.assign(p, { desde: 4 })), ...Pa('o2', 45, -45).map(p => Object.assign(p, { desde: 4 }))],
        escala: 62, alto: 170, alt: 'Lewis del CO₂ paso a paso: dos enlaces simples, después los pares libres y al final dos enlaces dobles O=C=O.' },
      voz: 'Llevemos la cuenta de electrones en cada paso.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el CO₂, el carbono aporta 4 electrones de valencia y cada oxígeno, 6. Esos 16 son todos los electrones que hay para repartir: ni uno más ni uno menos.', ecuacion: [El('4 + 6 + 6 = 16 e⁻')] },
        { estado: { corte: 2 }, texto: 'El carbono va al centro, porque es el que necesita más enlaces. Un enlace simple con cada oxígeno usa 4 electrones, dos por cada raya.', ecuacion: ['16 − 4 = 12 por repartir'] },
        { estado: { corte: 3 }, texto: 'Los 12 que quedan van como pares libres en los oxígenos, que así llegan a 8. Pero el carbono se queda con solo 4: le faltan 4 para su octeto.', ecuacion: ['O: 8', SEP, 'C: 4, le faltan 4'] },
        { estado: { corte: 4 }, texto: 'Cada oxígeno pasa uno de sus pares libres a la unión con el carbono. Quedan dos enlaces dobles, y todos los átomos llegan a 8 sin usar ningún electrón nuevo.', ecuacion: ['O=C=O: 4 · 2 + 4 · 2 = 16'] },
        { estado: { corte: 4 }, texto: 'Si un doble no alcanza, se comparte un tercer par: enlace triple, como en el HCN, donde el carbono y el nitrógeno comparten tres pares.' },
      ],
    },
    regla: {
      texto: 'Primero suma los electrones de valencia y réstale la carga del ion: un anión tiene electrones de más y un catión, de menos. Une el átomo central con cada átomo por un enlace simple y completa los octetos con pares libres. Si los electrones no alcanzan, convierte pares libres en enlaces dobles o triples.',
      ecuacion: [El('electrones a repartir'), ' = valencia − carga', SEP, 'CO₃²⁻: 4 + 3 · 6 + 2 = ', El('24'), SEP, 'cada raya: ', El('2 e⁻'), SEP, 'H: 2; los demás: 8'],
      condicion: 'se trata de la mayoría de las moléculas, sobre todo de las que tienen átomos del periodo 2. Algunos átomos se quedan con menos de 8 o pasan de 8, y con ellos la regla falla: son las excepciones de la idea siguiente.',
      voz: 'Primero cuenta los electrones; después dibuja.',
      dibujo: lewisDib('CO2'),
    },
    mundo: MUNDO_LEWIS,
    resuelve: {
      pieza: 'quim-molecula',
      generar(s) {
        const k = CENTRALES_R[s % CENTRALES_R.length], L = M.lewis(especie(k)), c = L.central, lig = L.ligandos.length, ats = [c, ...L.ligandos.map(x => x.simbolo)];
        return {
          enunciado: `En la estructura de Lewis del ${L.formula}, ¿cuántos electrones se reparten y cuántos pares libres tiene el átomo central, el ${c}?`,
          datos: [valTxt(ats), D3.enlace, D3.meta],
          pasos: [
            { tipo: 'pide', texto: `Piden dos números: los electrones de valencia del ${L.formula} y los pares libres del ${c}.` },
            { tipo: 'datos', texto: `El ${c} está al centro, unido a ${lig} átomos; tiene ${val(c)} electrones de valencia.` },
            { tipo: 'regla', texto: 'Sumo los electrones de valencia de todos los átomos. Cada enlace simple usa un electrón del átomo central y uno del átomo de afuera; lo que le queda al central va en pares libres, de dos en dos.' },
            { tipo: 'cuentas', texto: `${ats.map(val).join(' + ')} = ${L.electrones}. ${val(c) === lig ? `El ${c} usa sus ${lig} en los enlaces y no le queda ninguno.` : `El ${c} usa ${lig} y le quedan ${val(c) - lig}.`}`, ecuacion: [El(`${L.electrones} e⁻`), SEP, `(${val(c)} − ${lig}) ÷ 2 = `, El(`${L.paresLibres}`)] },
            { tipo: 'sentido', texto: L.paresLibres ? `El ${c} queda con ${2 * lig} electrones compartidos y ${2 * L.paresLibres} libres, que suman ${2 * lig + 2 * L.paresLibres}: su octeto.` : `El ${c} queda con ${2 * lig} electrones compartidos y ninguno libre: su octeto.` },
          ],
          respuesta: [El(`${L.electrones} electrones`), `; ${pTxt(L.paresLibres)} en el ${c}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-molecula',
      voz: 'Cuenta primero; las rayas y los puntos vienen después.',
      generar(sem) {
        const r = azar(sem * 61 + 13), tipo = sem % 5;
        if (tipo === 4) return vfDe(r, AFIRMA_L, D_AFIRMA_L, [0, 1, 2]);
        return [casoElectrones3, casoLibresCentral, casoOrden, casoPares][tipo](r);
      },
    },
  };

  // ---------- Idea 4 (nueva, 19 nov): enlace dativo y excepciones al octeto ----------
  // Propuesta A4. Objeto de la primera pantalla: un frasco de limpiador con amoníaco (quim-enlace, de prueba).
  // Cambia: la especie · Permanece: la cuenta de electrones alrededor del átomo central · Progresa: de 4 y 6 (Be, B) a 8,
  // a 10 y 12 (P, S) y al impar (NO) · Se reserva: el enlace dativo (Predice: el NH₄⁺), que no sale en el juego · Debe
  // verse: cuántos electrones rodean al átomo central en cada caso.
  // Errores: QM-DATIVO-UNO (cada uno pone uno), EN3 (el octeto como ley), QM-DATIVO-QUITA, QM-CENTRAL-OCHO (siempre 8),
  // QM-CENTRAL-ENLACES (cuenta enlaces, no electrones), QM-CENTRAL-SIN-LIBRES (olvida los pares libres del central),
  // QM-RADICAL-ION (llama radical a un ion; San Marcos 2025-II n.º 96), QM-EXPANDE-N (el N expande su octeto), QM-DATIVO-ACEPTA
  // (el que recibe pone el par).
  const HAL = new Set(['F', 'Cl', 'Br', 'I']);
  // Estructura radial: el central al medio, los ligandos alrededor; cada halógeno con sus tres pares hacia afuera.
  // Lugar de los pares libres del central, por número de ligandos y de pares: en los huecos entre enlaces (no es la forma de
  // la molécula, que es de Geometría molecular: solo un dibujo plano donde se ven todos los electrones).
  const HUECOS = { 2: [[], [-90], [-90, 90], [-125, -55, 90]], 3: [[], [90], [-150, -30]], 4: [[], [-45], [-45, 135]], 5: [[], [90]], 6: [[]] };
  function radial(k, o = {}) {
    const L = M.lewis(especie(k)), n = L.ligandos.length, R = n > 4 ? 1.3 : 1.2, a0 = n === 2 ? 180 : -90;
    const atomos = [{ id: 'c', t: L.central, x: 0, y: 0 }], enlaces = [], pares = [];
    L.ligandos.forEach((l, i) => {
      const ang = a0 + 360 * i / n, rad = ang * Math.PI / 180, id = `l${i}`;
      atomos.push({ id, t: l.simbolo, x: Math.round(R * Math.cos(rad) * 100) / 100, y: Math.round(R * Math.sin(rad) * 100) / 100 });
      enlaces.push({ a: 'c', b: id, orden: l.orden, color: o.dativo === i ? 'f' : undefined });
      if (HAL.has(l.simbolo)) for (const da of [0, -75, 75]) pares.push({ en: id, ang: ang + da, color: 'f' });
    });
    const huecos = (HUECOS[n] || [])[L.paresLibres];
    if (!huecos) throw new Error(`radial ${k}: no sé dónde van ${L.paresLibres} pares libres con ${n} enlaces`);
    for (const ang of huecos) pares.push({ en: 'c', ang, color: 'f' });
    return { pieza: 'quim-molecula', datos: { atomos, enlaces, pares, escala: n > 4 ? 46 : 54, alto: n > 4 ? 210 : 180,
      alt: o.alt || `Estructura de Lewis del ${L.formula}: el ${L.central} al centro con ${n} enlaces${L.paresLibres ? ` y ${pTxt(L.paresLibres)}` : ''}; lo rodean ${L.electronesCentral} electrones.` }, estado: {} };
  }
  // El NO: N=O, el N con un par libre y un electrón sin pareja; el O con dos pares.
  const NO_DIB = { pieza: 'quim-molecula', datos: { atomos: [At('n', 'N', -0.65, 0), At('o', 'O', 0.65, 0)], enlaces: [Bo('n', 'o', 2)], pares: [...Pa('n', 150), ...Pa('o', 45, -45)],
    textos: [{ x: -1.0, y: -0.42, t: '•', color: 'f', peso: 700 }], escala: 62, alto: 170,
    alt: 'Estructura de Lewis del NO: un enlace doble; el nitrógeno con un par libre y un electrón sin pareja; el oxígeno con dos pares libres.' }, estado: {} };
  const JUEGO_X = ['BeCl2', 'BF3', 'NH3', 'PCl5', 'SF6', 'NO'];
  const alrededor = k => (k === 'NO' ? 7 : M.lewis(k).electronesCentral);
  const formulaX = k => (k === 'NO' ? 'NO' : M.lewis(k).formula);
  const centralX = k => (k === 'NO' ? 'N' : M.lewis(k).central);
  const LEE_X = k => { const e = alrededor(k), c = centralX(k); return k === 'NO' ? 'El NO tiene 11 electrones: al N le queda uno sin pareja.' : `En el ${formulaX(k)}, el ${c} queda con ${e} electrones: ${e < 8 ? 'menos de 8' : e > 8 ? 'más de 8' : 'su octeto'}.`; };
  const D4 = { cuenta: 'Alrededor del central: 2 por cada enlace simple + 2 por cada par libre suyo', libres: 'Pares libres del central = (sus electrones de valencia − enlaces simples que forma) ÷ 2', dativo: 'Enlace dativo: un solo átomo pone los dos electrones del par', expande: 'Solo los átomos del periodo 3 en adelante pueden tener más de 8' };
  const AROUND_A = ['BeCl2', 'BF3', 'BCl3', 'PCl5', 'SF6', 'SF4', 'ClF3', 'XeF4', 'BrF5'], AROUND_R = ['AlCl3', 'XeF2', 'BrF3', 'PCl3'];
  function casoAlrededor(r) {
    const k = r.de(AROUND_A), L = M.lewis(k), n = L.ligandos.length, e = L.electronesCentral;
    return {
      pregunta: `En la estructura de Lewis del ${L.formula}, el átomo central, el ${L.central}, forma un enlace simple con cada ${L.ligandos[0].simbolo}. ¿Cuántos electrones lo rodean?`,
      datos: [valTxt([L.central, ...L.ligandos.map(x => x.simbolo)]), D4.libres, D4.cuenta],
      opciones: ops(String(e), [String(8), 'QM-CENTRAL-OCHO', `Sería así si el ${L.central} cumpliera el octeto, pero ${e < 8 ? 'no llega a 8, porque tiene pocos electrones de valencia' : 'pasa de 8, porque es del periodo 3 en adelante'}: cuenta 2 por cada enlace y 2 por cada par libre.`],
        [String(n), 'QM-CENTRAL-ENLACES', 'Ese número cuenta los enlaces, pero cada enlace es un par y pone 2 electrones alrededor del átomo central.'],
        [String(2 * n), L.paresLibres ? 'QM-CENTRAL-SIN-LIBRES' : 'QM-CENTRAL-ENLACES', L.paresLibres ? `Los enlaces están bien contados, pero el ${L.central} tiene además ${pTxt(L.paresLibres)}, ${L.paresLibres === 1 ? 'que suma' : 'y cada uno suma'} 2 electrones.` : 'Contar de dos en dos está bien; revisa cuántos enlaces forma el átomo central.'],
        [String(e + 2), 'QM-CENTRAL-UNO', 'Sobran dos electrones: revisa cuántos pares libres tiene el átomo central. Salen de los electrones de valencia que le quedan después de los enlaces.']),
      solucion: { texto: `Alrededor del ${L.central} hay ${n} enlaces${L.paresLibres ? ` y ${pTxt(L.paresLibres)}` : ''}, y cada uno aporta 2 electrones, porque es un par. ${e < 8 ? 'Queda con menos de 8: su octeto es incompleto.' : 'Queda con más de 8: su octeto es expandido.'}`, ecuacion: [`2 · ${n}${L.paresLibres ? ` + 2 · ${L.paresLibres}` : ''} = `, El(`${e} e⁻`)] },
    };
  }
  const CLASE_X = { incompleto: 'Octeto incompleto: menos de 8', completo: 'Cumple el octeto: 8', expandido: 'Octeto expandido: más de 8', impar: 'Impar: un electrón sin pareja' };
  const CLASIF_A = ['BeCl2', 'BF3', 'BCl3', 'PCl5', 'SF6', 'XeF4', 'NH3', 'H2O', 'CH4', 'PCl3', 'NO2', 'ClO2'];
  const IMPARES = { NO2: ['NO₂', ['N', 'O', 'O']], ClO2: ['ClO₂', ['Cl', 'O', 'O']], NO: ['NO', ['N', 'O']] };
  function casoClase(r) {
    const k = r.de(CLASIF_A), imp = IMPARES[k], t = imp ? 'impar' : M.lewis(k).octeto, fo = imp ? imp[0] : M.lewis(k).formula;
    const ats = imp ? imp[1] : [M.lewis(k).central, ...M.lewis(k).ligandos.map(x => x.simbolo)];
    const SI = { incompleto: ['QM-CENTRAL-OCHO', 'Sería así si el átomo central quedara con menos de 8, por tener pocos electrones de valencia para compartir.'], completo: ['EN3', 'Sería así si el átomo central quedara con 8 justos, contando sus enlaces y sus pares libres.'],
      expandido: ['QM-EXPANDE-N', 'Sería así si el átomo central pasara de 8, algo que solo pueden hacer los átomos del periodo 3 en adelante.'], impar: ['QM-RADICAL-ION', 'Sería así si la especie tuviera un número impar de electrones: entonces uno quedaría sin pareja.'] };
    const aqui = imp ? `Aquí hay ${sumaVal(ats)} electrones, un número impar.` : `Aquí el ${M.lewis(k).central} queda con ${M.lewis(k).electronesCentral}.`;
    return {
      pregunta: `¿Cómo queda el octeto del átomo central en el ${fo}?`,
      datos: [valTxt(ats), D4.cuenta, D4.expande],
      opciones: ops(CLASE_X[t], ...Object.keys(CLASE_X).filter(x => x !== t).map(x => [CLASE_X[x], SI[x][0], `${SI[x][1]} ${aqui}`])),
      solucion: { texto: imp ? `Sus electrones de valencia suman ${ats.map(val).join(' + ')} = ${sumaVal(ats)}, un número impar, así que no todos caben en pares y uno queda sin pareja.` : `El ${M.lewis(k).central} queda con ${M.lewis(k).electronesCentral} electrones alrededor, contando 2 por cada enlace y 2 por cada par libre suyo.`,
        ecuacion: [`${fo}: ${CLASE_X[t].split(':')[0].toLowerCase()}`] },
    };
  }
  // Quién pone el par del enlace dativo.
  const DATIVOS = [['NH₄⁺', 'N', 'el NH₃ recibe un H⁺', ['N', 'H']], ['H₃O⁺', 'O', 'el H₂O recibe un H⁺', ['O', 'H']], ['BF₄⁻', 'F', 'el BF₃ recibe un F⁻', ['B', 'F']],
    ['H₃N–BF₃', 'N', 'el NH₃ se une al BF₃', ['N', 'B']], ['AlCl₄⁻', 'Cl', 'el AlCl₃ recibe un Cl⁻', ['Al', 'Cl']]];
  function casoDativo(r) {
    const [fo, pone, como, dos] = r.de(DATIVOS), otro = dos.find(x => x !== pone);
    return {
      pregunta: `El ${fo} se forma cuando ${como}. ¿Qué átomo pone los dos electrones del enlace dativo?`,
      datos: [D4.dativo, D3.meta],
      opciones: ops(`El ${nombre(pone)}`, [`El ${nombre(otro)}`, 'QM-DATIVO-ACEPTA', `Sería así si el ${nombre(otro)} tuviera el par libre. El ${nombre(otro)} recibe el par, y lo pone el ${nombre(pone)}, que sí tiene uno.`],
        ['Cada uno pone un electrón', 'QM-DATIVO-UNO', 'Sería así en un enlace covalente común. En el dativo, un solo átomo pone los dos electrones del par, porque el otro no tiene ninguno que poner.'],
        ['Ninguno: es un enlace iónico', 'EN5', 'Sería así si un átomo le entregara electrones al otro. Aquí comparten un par: es covalente, aunque lo ponga uno solo.']),
      solucion: { texto: `El ${nombre(pone)} tiene un par libre y lo comparte entero con el ${nombre(otro)}, al que le faltaban dos electrones.`, ecuacion: [`${pone} → ${otro}`] },
    };
  }
  // Radicales: número impar de electrones de valencia.
  const ESPECIES_RAD = [['NO', ['N', 'O'], 0], ['NO₂', ['N', 'O', 'O'], 0], ['OH', ['O', 'H'], 0], ['ClO₂', ['Cl', 'O', 'O'], 0], ['OH⁻', ['O', 'H'], -1], ['H₂O₂', ['H', 'H', 'O', 'O'], 0],
    ['O₂²⁻', ['O', 'O'], -2], ['HO₂⁻', ['H', 'O', 'O'], -1], ['NO₂⁻', ['N', 'O', 'O'], -1], ['NO⁺', ['N', 'O'], 1], ['CN⁻', ['C', 'N'], -1], ['H₂O', ['H', 'H', 'O'], 0]];
  const nE = x => sumaVal(x[1]) - x[2];
  function casoRadical(r) {
    const rad = r.de(ESPECIES_RAD.filter(x => nE(x) % 2)), no = r.baraja(ESPECIES_RAD.filter(x => nE(x) % 2 === 0)).slice(0, 3);
    const ats = [...new Set([...rad[1], ...no.flatMap(x => x[1])])];
    return {
      pregunta: `¿Cuál de estas especies es un radical libre: ${r.baraja([rad, ...no]).map(x => x[0]).join(', ')}?`,
      datos: [valTxt(ats), D3.carga, 'Radical libre: especie con un electrón sin pareja'],
      opciones: ops(rad[0], ...no.map(x => [x[0], x[2] ? 'QM-RADICAL-ION' : 'QM-RADICAL-PAR', `El ${x[0]} tiene ${nE(x)} electrones, un número par, así que todos tienen pareja.${x[2] ? ' Tener carga no lo hace radical: lo que cuenta es si sobra un electrón sin pareja.' : ''}`])),
      solucion: { texto: `El ${rad[0]} tiene ${rad[1].map(val).join(' + ')} = ${nE(rad)} electrones, un número impar, así que uno queda sin pareja.`, ecuacion: [El(`${nE(rad)} e⁻`), ': impar'] },
    };
  }
  const AFIRMA_X = [
    ['En el BF₃, el boro queda con 6 electrones.', true, 'forma tres enlaces de 2 electrones y no tiene pares libres: solo trae 3 electrones de valencia'],
    ['El nitrógeno puede tener 10 electrones alrededor.', false, 'es del periodo 2, y su último nivel, el segundo, solo admite 8 electrones'],
    ['En el SF₆, el azufre tiene 12 electrones alrededor.', true, 'forma seis enlaces de 2 electrones, y el azufre, del periodo 3, puede pasar de 8'],
    ['El NO tiene un electrón sin pareja.', true, 'tiene 5 + 6 = 11 electrones, un número impar, así que uno no puede tener pareja'],
    ['El OH⁻ es un radical libre.', false, 'tiene 6 + 1 + 1 = 8 electrones, todos en pares; su carga no lo hace radical'],
    ['En el NH₄⁺ hay un enlace dativo.', true, 'el N pone su par libre para el H⁺, que no trae electrones'],
  ];
  const D_AFIRMA_X = [valTxt(['H', 'B', 'N', 'O', 'F', 'S']), D4.cuenta, D4.expande];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (cuentas-a.js): BF₃ 2 · 3 = 6 · SF₆ 2 · 6 = 12 · NO 5 + 6 = 11 · BeCl₂
  // 2 · 2 = 4 · NH₄⁺ 1 dativo · PCl₅ 2 · 5 = 10, (5 − 5) ÷ 2 = 0 · H₃O⁺ el O · NO₂ 5 + 12 = 17 · XeF₂ 2 · 2 + 2 · 3 = 10 ·
  // SF₄ (6 − 4) ÷ 2 = 1, ClF₃ (7 − 3) ÷ 2 = 2, XeF₄ (8 − 4) ÷ 2 = 2 · OH 6 + 1 = 7 · H₃N–BF₃: el N.
  const EJEMPLOS_EXC = [
    { nivel: 1, titulo: 'El boro se queda corto',
      enunciado: 'En el BF₃, el boro forma un enlace simple con cada flúor y no tiene pares libres. ¿Cuántos electrones lo rodean?',
      datos: [D4.cuenta],
      solucion: [{ texto: 'El boro forma tres enlaces, de 2 electrones cada uno. Solo tiene 3 electrones de valencia, así que no le alcanzan para más enlaces ni para pares libres.', ecuacion: ['2 · 3 = ', El('6 e⁻'), ': menos de 8'] }],
      respuesta: [El('6 electrones')] },
    { nivel: 1, titulo: 'El azufre con seis flúor',
      enunciado: 'En el SF₆, el azufre forma un enlace simple con cada flúor y no tiene pares libres. ¿Cuántos electrones lo rodean?',
      datos: [D4.cuenta, D4.expande],
      figura: radial('SF6', { alt: 'Estructura de Lewis del SF₆: el azufre al centro con seis enlaces a flúor; cada flúor con tres pares libres.' }),
      solucion: [{ texto: 'El azufre forma seis enlaces de 2 electrones cada uno. Puede pasar de 8 porque es del periodo 3: su último nivel admite más electrones que el de los átomos del periodo 2.', ecuacion: ['2 · 6 = ', El('12 e⁻')] }],
      respuesta: [El('12 electrones')] },
    { nivel: 1, titulo: 'Un gas del escape',
      enunciado: 'El NO sale del escape de los autos. ¿Tiene un electrón sin pareja?',
      datos: [valTxt(['N', 'O']), 'Radical libre: especie con un electrón sin pareja'],
      solucion: [{ texto: 'Sumo sus electrones de valencia: un número impar no se puede repartir todo en pares, así que uno queda sin pareja.', ecuacion: ['5 + 6 = ', El('11'), ': impar'] }],
      respuesta: ['Sí: es un radical libre'] },
    { nivel: 1, titulo: 'El berilio con dos cloros',
      enunciado: 'En el BeCl₂, el berilio forma un enlace simple con cada cloro y no tiene pares libres. ¿Cuántos electrones lo rodean?',
      datos: [D4.cuenta],
      solucion: [{ texto: 'El berilio tiene solo 2 electrones de valencia: forma dos enlaces, de 2 electrones cada uno, y no le queda nada para más.', ecuacion: ['2 · 2 = ', El('4 e⁻'), ': menos de 8'] }],
      respuesta: [El('4 electrones')] },
    { nivel: 1, titulo: 'Los enlaces del NH₄⁺',
      enunciado: 'El NH₄⁺ se forma cuando el NH₃ recibe un H⁺, que no trae electrones. ¿Cuántos de sus cuatro enlaces son dativos?',
      datos: [D4.dativo],
      solucion: [{ texto: 'Los tres N–H del NH₃ ya estaban, y en cada uno el N y el H pusieron un electrón. El cuarto lo forma el par libre del N, que lo pone entero: por eso ese es el dativo.' }],
      respuesta: ['Uno'] },
    { nivel: 2, titulo: 'El fósforo con cinco cloros',
      enunciado: 'En el PCl₅, el fósforo está unido a cinco cloros. ¿Cuántos electrones lo rodean y cuántos pares libres tiene?',
      datos: [valTxt(['P', 'Cl']), D4.cuenta, D4.expande],
      solucion: [
        { texto: 'El P pone sus 5 electrones en cinco enlaces: no le queda ninguno.', ecuacion: ['(5 − 5) ÷ 2 = ', El('0'), ': ningún par libre'] },
        { texto: 'Los cinco enlaces aportan 2 electrones cada uno.', ecuacion: ['2 · 5 = ', El('10 e⁻')] },
      ],
      respuesta: [El('10 electrones'), '; ningún par libre'] },
    { nivel: 2, titulo: 'El ion del agua ácida',
      enunciado: 'El H₃O⁺ se forma cuando el H₂O recibe un H⁺. ¿Qué átomo pone los dos electrones del enlace nuevo y cuántos pares libres le quedan?',
      datos: [D4.dativo, valTxt(['O', 'H'])],
      solucion: [
        { texto: 'El oxígeno del agua tiene dos pares libres y presta uno entero al H⁺: es un enlace dativo.' },
        { texto: 'De sus dos pares libres, al oxígeno le queda uno.', ecuacion: ['2 − 1 = ', El('1 par libre')] },
      ],
      respuesta: ['El oxígeno; le queda ', El('1 par libre')] },
    { nivel: 2, titulo: 'El gas café y su ion',
      enunciado: 'El NO₂ es un gas café del aire contaminado; el NO₂⁻ es un ion. ¿Cuál de los dos es un radical libre?',
      datos: [valTxt(['N', 'O']), D3.carga, 'Radical libre: especie con un electrón sin pareja'],
      solucion: [
        { texto: 'Sumo los electrones de valencia del NO₂ y da un número impar.', ecuacion: ['5 + 2 · 6 = ', El('17')] },
        { texto: 'El NO₂⁻ ganó un electrón más, así que tiene un número par y todos quedan en pares.', ecuacion: ['17 + 1 = ', El('18')] },
      ],
      respuesta: ['El NO₂: 17 electrones, impar'] },
    { nivel: 2, titulo: 'El xenón también se une',
      enunciado: 'En el XeF₂, el xenón forma un enlace con cada flúor y tiene 3 pares libres. ¿Cuántos electrones lo rodean?',
      datos: [D4.cuenta, D4.expande],
      solucion: [
        { texto: 'El xenón tiene dos enlaces y tres pares libres, de 2 electrones cada uno.', ecuacion: ['2 · 2 + 2 · 3 = ', El('10 e⁻')] },
        { texto: 'Es un gas noble del periodo 5 que forma enlaces y pasa de 8: el octeto es una guía, no una ley.' },
      ],
      respuesta: [El('10 electrones')] },
    { nivel: 2, titulo: 'Tres moléculas, tres casos',
      enunciado: 'Indica si el átomo central cumple el octeto, queda con menos o con más de 8 en el BF₃, el NH₃ y el PCl₅.',
      datos: [valTxt(['B', 'N', 'P', 'F', 'H', 'Cl']), D4.cuenta],
      solucion: [
        { texto: 'En el BF₃, el boro tiene tres enlaces: 6 electrones. En el NH₃, el nitrógeno tiene tres enlaces y un par libre: 8. En el PCl₅, el fósforo tiene cinco enlaces: 10.', ecuacion: ['6', SEP, '8', SEP, '10'] },
      ],
      respuesta: ['Menos de 8, cumple y más de 8'] },
    { nivel: 3, titulo: 'Pares libres con más de ocho',
      enunciado: '¿Cuántos pares libres tiene el átomo central en el SF₄, el ClF₃ y el XeF₄, en ese orden?',
      alternativas: ['0, 0 y 0', '2, 1 y 2', '1, 1 y 1', '1, 2 y 2', '2, 2 y 4'],
      datos: [valTxt(['S', 'Cl', 'Xe', 'F']), D4.expande],
      solucion: [
        { texto: 'Cada átomo central pone un electrón en cada enlace, y lo que le queda forma pares libres.', ecuacion: ['S: (6 − 4) ÷ 2 = 1', SEP, 'Cl: (7 − 3) ÷ 2 = 2', SEP, 'Xe: (8 − 4) ÷ 2 = 2'] },
        { texto: ['La ', letra('A'), ' cree que con más de 8 no quedan pares, pero al central le sobran electrones después de los enlaces. La ', letra('B'), ' cambia el azufre y el cloro.'] },
        { texto: ['La ', letra('C'), ' supone un par para todos, sin hacer la cuenta. La ', letra('E'), ' cuenta electrones sueltos, no pares, en el azufre (2) y en el xenón (4).'] },
      ],
      respuesta: [letra('D'), ', 1, 2 y 2'] },
    { nivel: 3, titulo: 'Un radical en la lista',
      enunciado: '¿Cuál de estas especies tiene un electrón sin pareja: OH⁻, HO₂⁻, OH, H₂O₂ o H₂O?',
      alternativas: ['OH⁻', 'OH', 'HO₂⁻', 'H₂O₂', 'H₂O'],
      datos: [valTxt(['H', 'O']), D3.carga],
      solucion: [
        { texto: 'Cuento los electrones de valencia de cada una.', ecuacion: ['OH: 6 + 1 = 7', SEP, 'OH⁻: 8', SEP, 'HO₂⁻: 14', SEP, 'H₂O₂: 14', SEP, 'H₂O: 8'] },
        { texto: ['Solo el OH tiene un número impar, así que solo a él le sobra un electrón sin pareja. La ', letra('A'), ' y la ', letra('C'), ' son iones: su carga agrega un electrón y deja todos en pares.'] },
        { texto: ['La ', letra('D'), ' y la ', letra('E'), ' tienen 14 y 8: números pares, que se reparten todos en pares.'] },
      ],
      respuesta: [letra('B'), ', el OH'] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F) sobre el NH₄⁺. I. Tiene un enlace dativo. II. Su enlace dativo es más largo que los otros. III. El nitrógeno queda con 8 electrones alrededor.',
      alternativas: ['VVV', 'FVF', 'VVF', 'FFV', 'VFV'],
      datos: [D4.dativo, D4.cuenta],
      solucion: [
        { texto: 'I es verdadera: el N puso el par del cuarto enlace. II es falsa: ya formado, el dativo es igual a los otros tres. III es verdadera: cuatro enlaces dan 8.', ecuacion: ['VFV'] },
        { texto: ['La ', letra('A'), ' y la ', letra('C'), ' creen que el dativo se distingue después, pero ya formado es igual a los otros. La ', letra('C'), ' además niega el octeto. La ', letra('B'), ' niega el dativo y el octeto.'] },
        { texto: ['La ', letra('D'), ' niega el dativo, pero el cuarto par lo puso entero el nitrógeno.'] },
      ],
      respuesta: [letra('E'), ', VFV'] },
    { nivel: 3, titulo: 'El amoníaco y el boro',
      enunciado: 'El NH₃ y el BF₃ se unen y forman H₃N⁠–⁠BF₃. ¿Qué afirmación es correcta?',
      alternativas: ['El N pone su par libre y el B completa su octeto.', 'El B pone un par y el N lo recibe.', 'Cada uno pone un electrón del enlace nuevo.', 'El enlace nuevo es iónico.', 'El B queda con 10 electrones.'],
      datos: [D4.dativo, valTxt(['N', 'B']), D4.cuenta],
      solucion: [
        { texto: 'El N del NH₃ tiene un par libre, y al B del BF₃ le faltan 2 para llegar a 8. El N pone ese par entero.', ecuacion: ['N → B: B con 6 + 2 = ', El('8 e⁻')] },
        { texto: ['La ', letra('B'), ' invierte quién pone el par: el B no tiene pares libres que dar. La ', letra('C'), ' lo trata como un enlace común, pero el B no pone ningún electrón.'] },
        { texto: ['La ', letra('D'), ' olvida que el par se comparte, no se entrega. La ', letra('E'), ' suma de más: el B tenía 6 y recibe 2, así que llega justo a 8.'] },
      ],
      respuesta: [letra('A'), ', el N pone su par'] },
    { nivel: 3, titulo: 'Quién no se expande',
      enunciado: '¿Cuál de estos átomos no puede quedar con más de 8 electrones alrededor: P, S, N, Cl o Xe?',
      alternativas: ['P', 'S', 'N', 'Cl', 'Xe'],
      datos: [D4.expande, 'Periodo de cada uno: N, 2; P, S y Cl, 3; Xe, 5'],
      solucion: [
        { texto: 'El nitrógeno es del periodo 2, y su último nivel solo admite 8 electrones: a su alrededor no caben más.' },
        { texto: ['La ', letra('A'), ' (PCl₅), la ', letra('B'), ' (SF₆), la ', letra('D'), ' (ClF₃) y la ', letra('E'), ' (XeF₄) pasan de 8, como en las especies entre paréntesis.'] },
      ],
      respuesta: [letra('C'), ', el nitrógeno'] },
  ];

  // «En el mundo» de la idea 4 (29 nov; docs/teoria.md, 4k): el CO de un brasero se pega al hierro de la hemoglobina con
  // un enlace dativo (el carbono pone su par libre) y le quita el lugar al oxígeno. Fuentes: StatPearls (NCBI), «Carbon
  // Monoxide Toxicity»: afinidad 200 a 250 veces la del O₂; StatPearls, «Cyanide Toxicity»: el CN⁻ se une al hierro de
  // la citocromo c oxidasa. El dibujo del CO no se muestra (su triple enlace se parece al N₂ de la Predice de la idea 3).
  // No usa el NH₄⁺ (Predice) ni las especies de las misiones (NH₄⁺, H₃O⁺, BF₄⁻, AlCl₄⁻, H₃N–BF₃).
  // Revisión del Escribidor Escribano (28 nov): «en invierno hay familias que se intoxican así mientras duermen» no traía
  // fuente; pasa a una advertencia que no afirma una estadística: dormir con el brasero encendido en un cuarto cerrado.
  const MUNDO_DATIVO = {
    hecho: 'El CO de un brasero ocupa el lugar del oxígeno',
    parrafos: [
      'Un brasero que arde en un cuarto cerrado suelta CO, un gas que no se ve ni huele, y por eso es peligroso dormir con el brasero encendido. El CO es peligroso porque se pega al hierro de la hemoglobina, la proteína de la sangre que lleva el oxígeno, de 200 a 250 veces más fuerte que el oxígeno.',
      ['El carbono del CO tiene un par libre, y el hierro de la hemoglobina tiene un lugar vacío donde recibirlo, así que el carbono pone los dos electrones del enlace:',
        { linea: ['C → Fe: el carbono pone los ', El('2 e⁻'), ' del par'] },
        // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): el CO baja el oxígeno que lleva la
        // sangre y dificulta que lo entregue; no es que toda la sangre deje de llevarlo (OSHA, ID-209).
        'Es un enlace dativo, y mientras el CO ocupa ese lugar del hierro, el oxígeno no puede unirse ahí: la sangre lleva menos oxígeno y lo entrega peor al cuerpo.'],
    ],
    pregunta: {
      texto: 'El ion CN⁻, un veneno de acción rápida, se une al hierro de una proteína de las células con el par libre de su carbono. ¿Qué enlace forma?',
      opciones: [
        { id: 'c', texto: 'Un enlace dativo: el carbono pone los dos electrones', correcta: true },
        { id: 'ionico', texto: 'Un enlace iónico, porque el CN⁻ tiene carga', error: 'QM-DATIVO-IONICO',
          siFuera: 'Es cierto que el CN⁻ tiene carga negativa. Pero aquí no le entrega electrones al hierro: comparte con él un par, y un par compartido es un enlace covalente, aunque lo ponga un solo átomo.' },
        { id: 'uno', texto: 'Un enlace común, en el que cada átomo pone un electrón', error: 'QM-DATIVO-UNO',
          siFuera: 'Así son la mayoría de los enlaces covalentes, bien visto. Pero aquí el carbono pone su par libre entero y el hierro solo ofrece su lugar vacío: los dos electrones vienen del mismo átomo.' },
        { id: 'hierro', texto: 'Un enlace dativo en el que el hierro pone el par', error: 'QM-DATIVO-ACEPTA',
          siFuera: 'Es cierto que es un enlace dativo. Pero el par lo pone el átomo que lo tiene libre, y ese es el carbono del CN⁻; el hierro solo lo recibe en su lugar vacío.' },
      ],
      porque: 'El carbono del CN⁻ pone su par libre entero y el hierro lo recibe: un solo átomo pone los dos electrones del enlace, y eso es un enlace dativo, como el del CO.',
    },
    fuente: 'Afinidad del CO por la hemoglobina: OSHA, método ID-209; el CN⁻ en el hierro de las células: StatPearls (NCBI).',
  };

  const excepciones = {
    id: 'dativo-excepciones',
    titulo: 'Enlace dativo y excepciones al octeto',
    pregunta: '¿Todos los átomos quedan con ocho electrones?',
    temas: ['Enlace dativo y excepciones al octeto'],
    pieza: 'quim-molecula',
    aprendizaje: 'En el dativo, un solo átomo pone el par. El boro queda con 6 y el azufre puede pasar de 8; lo impar es radical.',
    actividad: 'Contar los electrones que rodean al átomo central en seis especies.',
    lee: {
      tarjetas: [
        { titulo: 'El limpiador', texto: 'Muchos limpiadores de vidrios llevan amoníaco, NH₃, disuelto en agua. Ahí, parte del NH₃ recibe un ion H⁺ y se forma el ion NH₄⁺.',
          pieza: 'quim-enlace', dibujo: OBJ('limpiador', { nombre: 'Limpiador con amoníaco' }) },
        { titulo: 'No siempre ocho', texto: 'La regla del octeto es una guía, no una ley. El berilio, el boro y el aluminio tienen pocos electrones de valencia y pueden quedarse con menos de 8. El fósforo y el azufre, del periodo 3, son átomos más grandes y pueden tener más.' },
        { titulo: 'Un número impar', texto: 'Si una especie tiene un número impar de electrones de valencia, no todos caben en pares y uno queda sin pareja. Esas especies se llaman radicales libres, y reaccionan rápido porque ese electrón suelto se empareja fácil con el de otra especie.' },
        { titulo: 'Qué mirar', texto: 'En el juego cuenta los electrones que rodean al átomo central: 2 por cada raya que lo toca y 2 por cada par libre suyo. Después compara el total con 8.' },
      ],
    },
    ejemplos: EJEMPLOS_EXC,
    juega: {
      pieza: 'quim-molecula',
      consigna: 'Alrededor del átomo central no siempre quedan 8 electrones. Recorre las seis especies y cuenta los de cada una.',
      mision: {
        texto: 'Encuentra la especie que tiene un electrón sin pareja.',
        logrado: v => v.k === 'NO',
        bien: 'Es el NO: 5 + 6 = 11 electrones, y uno se queda sin pareja.',
      },
      voz: 'Cuenta 2 por cada raya del central y 2 por cada par suyo.',
      leyenda: [
        { s: '—', t: 'un par compartido' },
        { s: El('••'), t: 'un par libre' },
        { s: El('•'), t: 'un electrón sin pareja' },
      ],
      controles: [{ id: 'k', etiqueta: 'Especie', opciones: JUEGO_X.map(k => ({ valor: k, texto: formulaX(k) })), inicio: 'NH3' }],
      dibujo: v => (v.k === 'NO' ? NO_DIB : radial(v.k)),
      lectura: v => [LEE_X(v.k)],
      minimo: 4,
    },
    predice: {
      pieza: 'quim-molecula',
      pregunta: 'En el limpiador, el NH₃ recibe un H⁺ y se forma el NH₄⁺: el par libre del N queda como un cuarto enlace, un enlace dativo. Ya formado el ion, ¿cómo son sus cuatro enlaces N–H?',
      datos: ['NH₄⁺: el N unido a cuatro H', 'El H⁺ no trae electrones'],
      voz: 'Piensa si un enlace recuerda de dónde salió su par.',
      opciones: [
        { id: 'c', texto: 'Iguales los cuatro: no se sabe cuál fue el dativo', correcta: true },
        { id: 'distinto', texto: 'Tres iguales y uno distinto, el dativo', error: 'QM-DATIVO-DISTINTO', siFuera: 'Sería así si el enlace recordara de dónde salió su par. Ya formado el ion, los cuatro pares unen un N con un H de la misma manera, y no hay forma de saber cuál fue el dativo.' },
        { id: 'ionico', texto: 'El dativo es iónico, porque el H⁺ tenía carga', error: 'QM-DATIVO-IONICO', siFuera: 'Sería así si un átomo le entregara electrones al otro. Aquí el par se comparte entre el N y el H, así que el enlace es covalente; la carga + es del ion entero.' },
        { id: 'debil', texto: 'El dativo es más débil: lo armó un solo átomo', error: 'QM-DATIVO-DEBIL', siFuera: 'Sería así si importara quién puso el par. Un par compartido une igual, venga de donde venga: lo que une es que los dos átomos lo compartan.' },
      ],
      dibujo: { pieza: 'quim-molecula', datos: { atomos: [At('n', 'N', 0, 0), At('h1', 'H', 0, -1.1), At('h2', 'H', -1.1, 0), At('h3', 'H', 0, 1.1), At('h4', 'H', 1.1, 0)],
        enlaces: [Bo('n', 'h1'), Bo('n', 'h2'), Bo('n', 'h3'), { a: 'n', b: 'h4', orden: 1, discontinuo: true }], pares: [], textos: [{ x: 1.1, y: -0.6, t: '?' }, { x: 1.05, y: -1.15, t: '+', color: 'h', peso: 700 }], escala: 58, alto: 180,
        alt: 'El ion NH₄⁺: tres enlaces N–H dibujados y el cuarto, el dativo, punteado con un signo de pregunta.' }, estado: {} },
      revelar: { pieza: 'quim-molecula', datos: { atomos: [At('n', 'N', 0, 0), At('h1', 'H', 0, -1.1), At('h2', 'H', -1.1, 0), At('h3', 'H', 0, 1.1), At('h4', 'H', 1.1, 0)],
        enlaces: [Bo('n', 'h1'), Bo('n', 'h2'), Bo('n', 'h3'), Bo('n', 'h4')], pares: [], textos: [{ x: 1.05, y: -1.15, t: '+', color: 'h', peso: 700 }], escala: 58, alto: 180,
        alt: 'El ion NH₄⁺ con sus cuatro enlaces N–H iguales; la carga + es del ion entero.' }, estado: {} },
      coincide: 'Coincide: ya formados, los cuatro N–H son iguales.',
      noCoincide: 'Los cuatro N–H son iguales: el dativo solo dice de dónde salió el par.',
    },
    mira: {
      haz: ['Acerca el H⁺', 'Compara los cuatro enlaces', 'Prueba con el agua', 'Busca las excepciones', 'Cuenta un número impar'],
      pieza: 'quim-molecula',
      datos: { atomos: [At('n', 'N', 0, 0), At('h1', 'H', 0, -1.1), At('h2', 'H', -1.1, 0), At('h3', 'H', 0, 1.1), At('h4', 'H', 1.25, 0)],
        enlaces: [Bo('n', 'h1'), Bo('n', 'h2'), Bo('n', 'h3'), { a: 'n', b: 'h4', orden: 1, color: 'f', desde: 2 }], pares: [{ en: 'n', ang: 0, color: 'f', hasta: 1 }],
        textos: [{ x: 1.55, y: -0.4, t: '+', color: 'h', peso: 700, hasta: 1 }, { x: 1.1, y: -1.0, t: '+', color: 'h', peso: 700, desde: 2 }], escala: 58, alto: 180,
        alt: 'El NH₃ con su par libre y un H⁺ al lado; después, el par del nitrógeno queda como cuarto enlace del NH₄⁺.' },
      voz: 'Sigamos el par libre del nitrógeno.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El N del NH₃ tiene un par libre, dos electrones que no usa en ningún enlace. El H⁺ es un hidrógeno sin su electrón: no trae nada para compartir.', ecuacion: ['NH₃ + ', Cq('H⁺')] },
        { estado: { corte: 2 }, texto: 'El N pone su par entero para unirse al H⁺. Como un solo átomo puso los dos electrones, ese enlace se llama dativo.', ecuacion: ['N → H', SEP, 'NH₄', Cq('⁺')] },
        { estado: { corte: 2 }, texto: 'Ya formado, el dativo es igual a los otros tres N–H: los cuatro son un par compartido entre un N y un H.', ecuacion: ['NH₄⁺: 4 enlaces iguales'] },
        { estado: { corte: 2 }, texto: 'Así también se forma el H₃O⁺: el O del agua pone uno de sus dos pares libres para el H⁺.', ecuacion: ['H₂O + H⁺ → H₃O⁺'] },
        { estado: { corte: 2 }, texto: 'Hay excepciones al octeto: el boro del BF₃ queda con 6 electrones, porque solo tiene 3 para compartir, y el azufre del SF₆, con 12, porque es del periodo 3.', ecuacion: ['BF₃: ', El('6 e⁻'), SEP, 'SF₆: ', El('12 e⁻')] },
        { estado: { corte: 2 }, texto: 'Con un número impar de electrones, no todos pueden ir en pares: uno queda sin pareja, y la especie es un radical libre.', ecuacion: ['NO: 5 + 6 = ', El('11 e⁻')] },
      ],
    },
    regla: {
      texto: 'En un enlace dativo, un solo átomo pone los dos electrones del par. El octeto tiene excepciones: Be, B y Al tienen pocos electrones de valencia y pueden quedar con menos de 8, y P, S, Cl y Xe, con más. Una especie con un número impar de electrones tiene uno sin pareja: es un radical.',
      ecuacion: ['dativo: un átomo pone los ', El('2 e⁻'), SEP, 'Be: ', El('4'), '; B y Al: ', El('6'), SEP, 'P: hasta ', El('10'), '; S: hasta ', El('12'), SEP, 'número impar: radical'],
      condicion: 'el átomo que pasa de 8 es del periodo 3 en adelante, como P, S, Cl o Xe. Si es del periodo 2, como el N o el O, no puede pasar de 8, y una estructura que se lo pide está mal.',
      voz: 'El octeto es una guía: cuenta los electrones siempre.',
      dibujo: radial('PCl5', { alt: 'Estructura de Lewis del PCl₅: el fósforo con cinco enlaces, 10 electrones alrededor.' }),
    },
    mundo: MUNDO_DATIVO,
    resuelve: {
      pieza: 'quim-molecula',
      generar(s) {
        const k = AROUND_R[s % AROUND_R.length], L = M.lewis(especie(k)), n = L.ligandos.length, e = L.electronesCentral, v = val(L.central);
        return {
          enunciado: `En la estructura de Lewis del ${L.formula}, el ${L.central} forma un enlace simple con cada ${L.ligandos[0].simbolo}. ¿Cuántos electrones rodean al ${L.central}? ¿Cumple el octeto?`,
          datos: [valTxt([L.central, ...L.ligandos.map(x => x.simbolo)]), D4.libres, D4.cuenta],
          dibujo: radial(k),
          pasos: [
            { tipo: 'pide', texto: `Piden cuántos electrones rodean al ${L.central} y si llegan justo a 8.` },
            { tipo: 'datos', texto: `El ${L.central} forma ${n} enlaces simples y tiene ${v} electrones de valencia: ${v === n ? 'no le queda ninguno libre' : `le quedan ${v - n}, que forman ${pTxt(L.paresLibres)}`}.`, ecuacion: [`(${v} − ${n}) ÷ 2 = `, El(String(L.paresLibres))] },
            { tipo: 'regla', texto: 'Cuento 2 por cada enlace y 2 por cada par libre del átomo central, porque cada uno es un par de electrones. Si da menos de 8, el octeto es incompleto; si da más, es expandido.' },
            { tipo: 'cuentas', texto: 'Sumo los electrones de los enlaces y de los pares libres.', ecuacion: [`2 · ${n}${L.paresLibres ? ` + 2 · ${L.paresLibres}` : ''} = `, El(`${e} e⁻`)] },
            { tipo: 'sentido', texto: e > 8 ? `Pasa de 8, y puede hacerlo porque el ${L.central} es del periodo ${M.elemento(L.central).periodo}.` : e < 8 ? `No llega a 8: el ${L.central} se queda con el octeto incompleto, porque tiene pocos electrones de valencia para compartir.` : 'Son 8 justos, así que cumple el octeto, como la mayoría de las moléculas.' },
          ],
          respuesta: [El(`${e} electrones`), `; ${e > 8 ? 'octeto expandido' : e < 8 ? 'octeto incompleto' : 'cumple el octeto'}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-molecula',
      voz: 'Cuenta los electrones del central antes de decidir.',
      generar(sem) {
        const r = azar(sem * 53 + 17), tipo = sem % 5;
        if (tipo === 4) return vfDe(r, AFIRMA_X, D_AFIRMA_X);
        return [casoAlrededor, casoClase, casoDativo, casoRadical][tipo](r);
      },
    },
  };

  // ---------- Idea 5 (rehecha, 19 nov): resonancia ----------
  // Propuesta A5. Objeto de la primera pantalla: una tiza junto a la pizarra (lleva el ion CO₃²⁻; quim-enlace, de prueba).
  // Cambia: dónde va el doble enlace · Permanece: los átomos en su lugar y los 24 electrones · Progresa: tres dibujos
  // válidos y después su promedio · Se reserva: cómo son los enlaces del ion real (Predice: el NO₃⁻) · Debe verse: que
  // los átomos no se mueven entre dibujos; solo cambia dónde va un par.
  // Errores: EN6 (la resonancia como algo que salta; 37,5 % en Uyulgan y Akkuzu 2016), QM-RES-UNO (un solo dibujo es el
  // real), QM-RES-TODOS (todos dobles), QM-RES-CUENTA (otra fracción), QM-RES-POSICIONES (cuenta mal los dibujos),
  // QM-CF-CARGA (carga formal = carga del ion; EN7), QM-CF-SIGNO, QM-RES-CUALQUIERA (resonancia en toda molécula con dobles).
  const PUNTAS = [[0, -1.25, -90], [-1.08, 0.62, 150], [1.08, 0.62, 30]];
  // El ion triangular (NO₃⁻ o CO₃²⁻) con el doble enlace en `dobleEn` (0 arriba, 1 izquierda, 2 derecha), o el híbrido (null).
  function triangular(central, dobleEn, o = {}) {
    const atomos = [At('x', central, 0, 0), ...PUNTAS.map(([x, y], k) => At(`o${k}`, 'O', x, y))];
    if (dobleEn === null) {
      const textos = PUNTAS.map(([x, y, a]) => { const r = a * Math.PI / 180; return { x: x / 2 + 0.38 * Math.cos(r + Math.PI / 2), y: y / 2 + 0.38 * Math.sin(r + Math.PI / 2), t: '4/3', peso: 700 }; });
      return { pieza: 'quim-molecula', datos: { atomos, enlaces: PUNTAS.map((_, k) => ({ a: 'x', b: `o${k}`, orden: 1 })), pares: [], textos, escala: 60, alto: 200,
        alt: o.alt || `Híbrido del ${central === 'N' ? 'NO₃⁻' : 'CO₃²⁻'}: tres enlaces iguales, cada uno de orden 4/3.` }, estado: {} };
    }
    const enlaces = PUNTAS.map((_, k) => Bo('x', `o${k}`, k === dobleEn ? 2 : 1));
    const pares = PUNTAS.flatMap(([, , a], k) => (k === dobleEn ? Pa(`o${k}`, a - 55, a + 55) : Pa(`o${k}`, a, a - 90, a + 90)));
    const cargas = PUNTAS.flatMap(([, , a], k) => (k === dobleEn ? [] : [{ en: `o${k}`, t: '−', ang: a + 50, color: 'h' }]));
    if (central === 'N') cargas.push({ en: 'x', t: '+', ang: -150, color: 'h' });
    return { pieza: 'quim-molecula', datos: { atomos, enlaces, pares, cargas, escala: 60, alto: 200,
      alt: o.alt || `Una estructura de resonancia del ${central === 'N' ? 'NO₃⁻' : 'CO₃²⁻'}: el doble enlace ${['arriba', 'a la izquierda', 'a la derecha'][dobleEn]}; los oxígenos con enlace simple llevan carga −.` }, estado: {} };
  }
  const LADO = ['arriba', 'a la izquierda', 'a la derecha'];
  // Especies con resonancia: [texto, enlace, pares compartidos en esos enlaces, número de esos enlaces]. Las de «Ahora tú»
  // no son las de los ejemplos (O₃, NO₃⁻, CH₃COO⁻), ni la del juego (CO₃²⁻), ni las de «Así se resuelve» (auditoría, 19 nov).
  // El C₆H₆ tiene 2 estructuras con 3 dobles cada una: 9 pares en 6 enlaces C–C.
  const RES_A = [['SO₃', 'S–O', 4, 3], ['SO₂', 'S–O', 3, 2], ['C₆H₆', 'C–C', 9, 6]];
  const RES_R = [['NO₂⁻', 'N–O', 3, 2], ['CO₃²⁻', 'C–O', 4, 3], ['HCOO⁻', 'C–O', 3, 2]];
  const mcdR = (a, b) => (b ? mcdR(b, a % b) : a);
  const fr = (a, b) => { const g = mcdR(a, b); return `${a / g}/${b / g}`; };
  // Lo que sigue a la fracción a/b en la cuenta: la simplificada si hace falta y el decimal, con «≈» si se redondea.
  const colaFr = (a, b) => { const g = mcdR(a, b), v = a / b; return `${g > 1 ? ` = ${fr(a, b)}` : ''}${Number.isInteger(v * 10) ? ' =' : ' ≈'} ${f(v)}`; };
  const frDec = (a, b) => (a === 4 && b === 3 ? '4/3 ≈ 1,33' : '3/2 = 1,5');
  const D5 = { orden: 'Orden de enlace: 1 en un simple, 2 en un doble, 3 en un triple', promedio: 'Orden promedio = pares compartidos en esos enlaces ÷ número de esos enlaces (un doble cuenta como un enlace)', res: 'Resonancia: varias estructuras válidas, con los átomos en su lugar, que solo cambian en cuál de varios enlaces iguales va el doble',
    cf: 'Carga formal = electrones de valencia − electrones de sus pares libres − enlaces que forma', largo: 'Más orden de enlace: enlace más corto' };
  function casoOrdenRes(r) {
    const [fo, enl, tot, pos] = r.de(RES_A);
    const cada = fo === 'C₆H₆' ? `2 estructuras de resonancia; en cada una, 3 de sus 6 enlaces ${enl} son dobles y los otros 3, simples`
      : `${pos} estructuras de resonancia; en cada una, un ${enl} es doble y ${pos === 2 ? 'el otro, simple' : 'los otros, simples'}`;
    return {
      pregunta: `El ${fo} tiene ${cada}. ¿Qué orden tiene cada ${enl} en la especie real?`,
      datos: [D5.orden, D5.promedio],
      opciones: ops(fr(tot, pos), ['2', 'QM-RES-UNO', 'Sería 2 si el doble enlace estuviera fijo en un solo lugar. En la especie real, el par extra se reparte entre todos esos enlaces, que quedan iguales.'],
        ['1', 'QM-RES-UNO', 'Sería 1 si no hubiera ningún doble. Hay dobles en cada dibujo, y sus pares extra se reparten entre todos esos enlaces.'],
        [fr(tot, pos) === '4/3' ? '3/2' : '4/3', 'QM-RES-CUENTA', `Esa fracción es de otro reparto: aquí son ${tot} pares en ${pos} enlaces, y el orden es pares entre enlaces.`]),
      solucion: { texto: `Los ${tot} pares compartidos se reparten por igual entre ${pos} enlaces, porque en la especie real ninguno es simple ni doble: todos quedan iguales.`, ecuacion: ['orden = ', { frac: [String(tot), String(pos)] }, colaFr(tot, pos)] },
    };
  }
  function casoCuantas(r) {
    // Sin el CO₃²⁻ (ejemplo «Los dibujos de la tiza» y juego) ni el C₆H₆ (dos estructuras con tres dobles cada una).
    const [fo, enl, , pos] = r.de([['O₃', 'O–O', 3, 2], ['NO₃⁻', 'N–O', 4, 3], ['SO₃', 'S–O', 4, 3], ['SO₂', 'S–O', 3, 2], ['NO₂⁻', 'N–O', 3, 2], ['CH₃COO⁻', 'C–O', 3, 2]]);
    return {
      pregunta: `En el ${fo}, el doble enlace puede ir en cualquiera de sus enlaces ${enl} iguales. ¿Cuántas estructuras de resonancia tiene?`,
      datos: [`${fo}: ${pos} enlaces ${enl}, uno de ellos doble en cada dibujo`],
      opciones: ops(String(pos), ['1', 'QM-RES-UNO', 'Sería así si el doble solo pudiera ir en un enlace. Puede ir en cualquiera de los enlaces iguales, y cada lugar da un dibujo válido.'],
        [String(pos + 1), 'QM-RES-POSICIONES', 'Ese número cuenta también el híbrido, que no es una estructura más: es el promedio de todas.'],
        [String(2 * pos), 'QM-RES-POSICIONES', 'Ese número cuenta dos veces cada lugar donde puede ir el doble: poner el doble en un enlace da un solo dibujo.']),
      solucion: { texto: 'Hay un dibujo por cada enlace donde puede ir el doble, porque cada lugar da una estructura válida con los mismos átomos.', ecuacion: [`${pos} estructuras`] },
    };
  }
  const CON_RES = ['O₃', 'NO₃⁻', 'CO₃²⁻', 'NO₂⁻', 'SO₃'], SIN_RES = ['CO₂', 'H₂O', 'NH₃', 'CH₄', 'HCN', 'N₂', 'CH₂O'];
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q45): se pregunta por dibujos equivalentes;
  // el CO₂ y los otros con dobles fijos admiten dibujos con cargas separadas, de poco peso.
  function casoCual(r) {
    const si = r.de(CON_RES), no = r.baraja(SIN_RES).slice(0, 3), conDoble = no.filter(x => ['CO₂', 'HCN', 'N₂', 'CH₂O'].includes(x));
    return {
      pregunta: `¿Cuál de estas especies tiene estructuras de resonancia equivalentes, de igual peso: ${r.baraja([si, ...no]).join(', ')}?`,
      datos: [D5.res],
      opciones: ops(si, ...no.map(x => [x, conDoble.includes(x) ? 'QM-RES-CUALQUIERA' : 'QM-RES-SIMPLE', conDoble.includes(x) ? 'Sería así si sus enlaces múltiples pudieran ir en otro lugar igual. Tiene dobles o triples, pero solo caben en un sitio: otros dibujos, con cargas separadas, pesan mucho menos.' : 'Sería así si tuviera un doble que cambiar de lugar. Solo tiene enlaces simples, así que no hay un par que mover.'])),
      solucion: { texto: `En el ${si}, el doble enlace puede ir en más de un lugar igual, así que se dibuja de varias maneras válidas.`, ecuacion: [`${si}: resonancia`] },
    };
  }
  // Carga formal de un átomo en una estructura: [quién, valencia, electrones libres, enlaces, especie].
  // Sin los átomos de los ejemplos (el O y el N del NO₃⁻, los tres O del O₃).
  const CF_A = [['el carbono central, con cuatro enlaces (un doble y dos simples) y sin pares libres', 4, 0, 4, 'CO₃²⁻'], ['el oxígeno del doble enlace, con dos pares libres', 6, 4, 2, 'CO₃²⁻'],
    ['el nitrógeno central, con tres enlaces (un doble y un simple) y un par libre', 5, 2, 3, 'NO₂⁻'], ['el azufre central, con cuatro enlaces (un doble y dos simples) y sin pares libres', 6, 0, 4, 'SO₃'],
    ['el azufre central, con tres enlaces (un doble y un simple) y un par libre', 6, 2, 3, 'SO₂'], ['el oxígeno con enlace simple y tres pares libres', 6, 6, 1, 'SO₂']];
  const CARGA_ESP = { 'CO₃²⁻': -2, 'NO₂⁻': -1, 'SO₃': 0, 'SO₂': 0 };
  const cfTxt = x => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(x)}`);
  function casoCF(r) {
    const [quien, v, l, b, sp] = r.de(CF_A), cf = v - l - b;
    return {
      pregunta: `En una estructura de resonancia del ${sp}, ¿qué carga formal tiene ${quien}?`,
      datos: [D5.cf],
      opciones: ops(cfTxt(cf), [cfTxt(-cf || 1), cf ? 'QM-CF-SIGNO' : 'QM-CF-CARGA', cf ? 'La cuenta está bien, pero el signo va al revés: a la valencia se le resta lo que el átomo tiene. Si tiene más de lo que trajo, sale negativa.' : 'Sería así si el átomo tuviera electrones de más o de menos, pero tiene justo los suyos: queda en 0.'],
        [cfTxt(v - l / 2 - b), 'QM-CF-PARES', 'Restar los libres está bien, pero se restan los electrones de los pares, no el número de pares: cada par tiene dos.'],
        [cfTxt(v - l - 2 * b), 'QM-CF-ENLACES', 'Restar los enlaces está bien, pero de cada enlace al átomo le toca un electrón, no dos: el otro es del átomo vecino.'],
        CARGA_ESP[sp] ? [cfTxt(CARGA_ESP[sp]), 'QM-CF-CARGA', 'Esa es la carga del ion entero, y la carga formal se cuenta átomo por átomo.']
          : ['0', 'QM-CF-CARGA', 'Sería así si la carga formal fuera la de la molécula entera. Se cuenta átomo por átomo, y este no queda en 0.']),
      solucion: { texto: 'A la valencia del átomo le resto los electrones de sus pares libres, que son solo suyos, y uno por cada enlace, que es su mitad del par compartido.', ecuacion: [`${v} − ${l} − ${b} = `, Cq(cfTxt(cf))] },
    };
  }
  const AFIRMA_R = [
    ['En el NO₃⁻, el doble salta de un O a otro.', false, 'los dibujos se alternan en el papel, y el ion real es un solo promedio que no cambia'],
    ['En la resonancia, los átomos no se mueven.', true, 'solo cambia dónde va un par de electrones, y los átomos quedan en el mismo lugar en todos los dibujos'],
    ['El O₃ tiene dos estructuras de resonancia.', true, 'el doble va a un lado o al otro del oxígeno central, y los dos dibujos son igual de válidos'],
    ['El CO₂ tiene resonancia como el CO₃²⁻.', false, 'sus dos dobles ya ocupan los dos únicos enlaces C–O, así que no tiene dibujos equivalentes como los del CO₃²⁻'],
    ['Los tres C–O del CO₃²⁻ miden igual.', true, 'cada uno tiene orden 4/3, el promedio de los tres dibujos'],
    ['El híbrido de resonancia es una estructura más.', false, 'es el promedio de todas, y es lo que describe a la especie real'],
  ];

  // Ejemplos de la idea 5. Cuentas rehechas aparte (cuentas-a.js): O₃ 3 · 6 = 18 · CO₃²⁻ 3 posiciones · CF 6 − 6 − 1 = −1 ·
  // O₃ 3/2 · NO₃⁻ 4/3 · CH₃COO⁻ 3/2 · N en NO₃⁻ 5 − 0 − 4 = +1 · CO₃²⁻ 4/3 < 2 · N₂O 5 + 5 + 6 = 16, 16 − 8 = 8 → 4
  // pares · CO 3 > CO₂ 2 > CO₃²⁻ 4/3 · O₃: 6 − 2 − 3 = +1, 6 − 6 − 1 = −1, 6 − 4 − 2 = 0, suma 0.
  const EJEMPLOS_RES = [
    { nivel: 1, titulo: 'Los electrones del ozono',
      enunciado: '¿Cuántos electrones hay que repartir en la estructura de Lewis del ozono, O₃?',
      datos: [valTxt(['O'])],
      solucion: [{ texto: 'Son tres oxígenos, con 6 electrones de valencia cada uno. Como la molécula no tiene carga, no se suma ni se resta nada.', ecuacion: ['3 · 6 = ', El('18 e⁻')] }],
      respuesta: [El('18 electrones')] },
    { nivel: 1, titulo: 'El orden de un doble',
      enunciado: '¿Qué orden tiene un enlace doble?',
      datos: [D5.orden],
      solucion: [{ texto: 'El orden cuenta los pares que comparten dos átomos: un doble comparte dos pares, así que su orden es 2.' }],
      respuesta: ['Orden 2'] },
    { nivel: 1, titulo: 'Lo que cambia entre dibujos',
      enunciado: 'Entre dos estructuras de resonancia del O₃, ¿qué cambia: los átomos o un par de electrones?',
      datos: ['Resonancia: varias estructuras válidas de la misma especie'],
      solucion: [{ texto: 'Los tres oxígenos quedan en su lugar y los 18 electrones son los mismos; solo cambia de qué lado del oxígeno central va el par que forma el doble enlace.' }],
      respuesta: ['Solo un par de electrones'] },
    { nivel: 1, titulo: 'Los dibujos de la tiza',
      enunciado: '¿Cuántas estructuras de resonancia tiene el ion CO₃²⁻ de la tiza?',
      datos: ['CO₃²⁻: tres enlaces C–O; uno es doble en cada dibujo'],
      figura: triangular('C', 0),
      solucion: [{ texto: 'El doble enlace puede ir con cualquiera de los tres oxígenos: un dibujo por cada uno. Los tres valen igual, porque los tres oxígenos son iguales.' }],
      respuesta: ['3 estructuras'] },
    { nivel: 1, titulo: 'Un oxígeno con carga',
      enunciado: 'En una estructura del NO₃⁻, un oxígeno tiene un enlace simple y tres pares libres. ¿Qué carga formal tiene?',
      datos: [D5.cf, valTxt(['O'])],
      solucion: [{ texto: 'El oxígeno trajo 6 electrones de valencia; tiene 6 en sus pares libres y 1 más por su enlace. Tiene uno más de los que trajo, así que su carga formal es negativa.', ecuacion: ['6 − 6 − 1 = ', Cq('−1')] }],
      respuesta: ['Carga formal ', Cq('−1')] },
    { nivel: 2, titulo: 'El ozono promedio',
      enunciado: 'El O₃ tiene dos estructuras de resonancia: en cada una, un O–O es doble y el otro, simple. ¿Qué orden tiene cada O–O en el ozono real?',
      datos: [D5.orden, D5.promedio],
      solucion: [
        { texto: 'En cada dibujo hay 2 + 1 = 3 pares compartidos en los dos enlaces O–O.' },
        { texto: 'Ninguno de los dos dibujos es el real: en el ozono real, esos 3 pares se reparten por igual entre los dos enlaces.', ecuacion: ['orden = ', { frac: ['3', '2'] }, ' = 1,5'] },
      ],
      respuesta: ['Orden 3/2 = 1,5'] },
    { nivel: 2, titulo: 'El nitrato promedio',
      enunciado: 'El NO₃⁻ tiene tres estructuras: en cada una, un N–O es doble y dos son simples. ¿Qué orden tiene cada N–O en el ion real?',
      datos: [D5.orden, D5.promedio],
      solucion: [
        { texto: 'En cada dibujo hay 2 + 1 + 1 = 4 pares compartidos en los tres enlaces.' },
        { texto: 'Ninguno de los tres dibujos es el real: en el ion real, esos 4 pares se reparten por igual entre los tres enlaces.', ecuacion: ['orden = ', { frac: ['4', '3'] }, ' ≈ 1,33'] },
      ],
      respuesta: ['Orden 4/3 ≈ 1,33'] },
    { nivel: 2, titulo: 'El ion que deja el vinagre',
      enunciado: 'En el ion CH₃COO⁻, el carbono del grupo COO⁻ se une a dos oxígenos: con uno por un doble y con otro por un simple, en dos estructuras. ¿Qué orden tiene cada C–O?',
      datos: [D5.orden, D5.promedio],
      solucion: [
        { texto: 'Dos estructuras: el doble va con un oxígeno o con el otro. Son 2 + 1 = 3 pares en dos enlaces.' },
        { texto: 'Esos 3 pares se reparten por igual entre los dos C–O.', ecuacion: ['orden = ', { frac: ['3', '2'] }, ' = 1,5'] },
      ],
      respuesta: ['Orden 3/2 = 1,5'] },
    { nivel: 2, titulo: 'La carga del nitrógeno',
      enunciado: 'En el NO₃⁻, el nitrógeno central forma cuatro enlaces (uno doble y dos simples) y no tiene pares libres. ¿Qué carga formal tiene?',
      datos: [D5.cf, valTxt(['N'])],
      solucion: [
        { texto: 'Un doble y dos simples son 4 enlaces.', ecuacion: ['2 + 1 + 1 = 4'] },
        { texto: 'A su valencia le resto los electrones libres, que son 0, y los 4 enlaces. Tiene uno menos de los que trajo, así que su carga formal es positiva.', ecuacion: ['5 − 0 − 4 = ', Cq('+1')] },
      ],
      respuesta: ['Carga formal ', Cq('+1')] },
    { nivel: 2, titulo: 'Dos enlaces C–O',
      enunciado: '¿Qué enlace es más largo: un C=O del CO₂ (orden 2) o un C–O del CO₃²⁻ (orden 4/3)?',
      datos: [D5.largo],
      solucion: [
        { texto: 'Comparo los órdenes: 4/3 ≈ 1,33 es menor que 2.', ecuacion: ['4/3 < 2'] },
        { texto: 'Con menos pares compartidos, el enlace une con menos fuerza a los dos átomos, que quedan más separados: el enlace es más largo.' },
      ],
      respuesta: ['El C–O del CO₃²⁻'] },
    { nivel: 3, titulo: 'Los pares del N₂O',
      enunciado: 'Una estructura del N₂O es N≡N–O, con 16 electrones. ¿Cuántos pares libres tiene en total?',
      alternativas: ['4', '8', '1', '5', '3'],
      datos: [valTxt(['N', 'O']), D3.enlace, D3.meta],
      solucion: [
        { texto: 'El triple y el simple usan 6 + 2 = 8 electrones. Quedan 8, que son 4 pares: uno en el N de la punta y tres en el O.', ecuacion: ['16 − 8 = 8 → ', El('4 pares')] },
        { texto: ['La ', letra('B'), ' cuenta electrones, no pares: 8 electrones son 4 pares. La ', letra('C'), ' olvida los tres pares del oxígeno. La ', letra('D'), ' suma también el par del enlace simple, que es compartido.'] },
        { texto: ['La ', letra('E'), ' cuenta solo los del oxígeno y olvida el par del N de la punta.'] },
      ],
      respuesta: [letra('A'), ', ', El('4 pares libres')] },
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: 'Indica verdadero (V) o falso (F). I. En el NO₃⁻, el doble enlace salta de un oxígeno a otro. II. Entre dos estructuras de resonancia, los átomos no se mueven. III. El O₃ tiene dos estructuras de resonancia.',
      alternativas: ['VVV', 'FVV', 'VFV', 'FVF', 'VVF'],
      datos: [D5.res],
      solucion: [
        { texto: 'I es falsa: los dibujos se alternan en el papel, pero el ion real es un solo promedio que no cambia. II y III son verdaderas.', ecuacion: ['FVV'] },
        { texto: ['La ', letra('A'), ', la ', letra('C'), ' y la ', letra('E'), ' creen que el ion salta entre dibujos, como si cada uno existiera un rato.'] },
        { texto: ['La ', letra('D'), ' cuenta un solo dibujo para el ozono, pero el doble puede ir a cada lado del oxígeno central.'] },
      ],
      respuesta: [letra('B'), ', FVV'] },
    { nivel: 3, titulo: 'Tres enlaces carbono–oxígeno',
      enunciado: 'El CO tiene un enlace triple; el CO₂, dos dobles, y el CO₃²⁻, tres enlaces de orden 4/3. ¿Cuál es el orden de largo de su enlace carbono–oxígeno, de mayor a menor?',
      alternativas: ['CO > CO₂ > CO₃²⁻', 'CO₂ > CO > CO₃²⁻', 'CO₃²⁻ > CO₂ > CO', 'Los tres miden igual', 'CO₂ > CO₃²⁻ > CO'],
      datos: [D5.largo],
      solucion: [
        { texto: 'Los órdenes son 3, 2 y 4/3. El de menor orden es el más largo.', ecuacion: ['4/3 < 2 < 3 → CO₃²⁻ > CO₂ > CO'] },
        { texto: ['La ', letra('A'), ' invierte el orden: el triple del CO es el más corto, no el más largo. La ', letra('B'), ' pone al CO en el medio, y la ', letra('E'), ' toma al doble del CO₂ por más largo que el enlace de orden 4/3.'] },
        { texto: ['La ', letra('D'), ' olvida que un enlace con más pares compartidos es más corto.'] },
      ],
      respuesta: [letra('C'), ', CO₃²⁻ > CO₂ > CO'] },
    // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q45): el CO₂ sí admite dibujos con cargas
    // separadas; se pregunta por dibujos equivalentes, de igual peso, y la solución lo dice.
    { nivel: 3, titulo: 'Quién tiene resonancia',
      enunciado: '¿Cuál de estas especies tiene dos o más estructuras de resonancia equivalentes, de igual peso: CO₂, H₂O, CH₄, O₃ o NH₃?',
      alternativas: ['CO₂', 'H₂O', 'CH₄', 'O₃', 'NH₃'],
      datos: [D5.res, valTxt(['H', 'C', 'N', 'O']), D3.meta],
      solucion: [
        { texto: 'En el O₃, el doble enlace puede ir de un lado o del otro del oxígeno central.' },
        { texto: ['La ', letra('A'), ' admite otros dibujos, pero con cargas separadas y de poco peso: el principal es O=C=O, con sus dos dobles fijos. La ', letra('B'), ', la ', letra('C'), ' y la ', letra('E'), ' solo tienen enlaces simples, sin un par que mover.'] },
      ],
      respuesta: [letra('D'), ', el O₃'] },
    { nivel: 3, titulo: 'Las cargas del ozono',
      enunciado: 'En la estructura O=O–O del ozono, el oxígeno central tiene un par libre; el de la izquierda, dos, y el de la derecha, tres. ¿Qué cargas formales tienen, de izquierda a derecha?',
      alternativas: ['0, 0 y 0', '−1, +1 y 0', '0, −1 y +1', '+1, 0 y −1', '0, +1 y −1'],
      datos: [D5.cf, valTxt(['O'])],
      solucion: [
        { texto: 'En cada oxígeno, a la valencia le resto los electrones libres y los enlaces.', ecuacion: ['6 − 4 − 2 = 0', SEP, '6 − 2 − 3 = +1', SEP, '6 − 6 − 1 = −1'] },
        { texto: ['La ', letra('A'), ' cree que una molécula sin carga no tiene cargas formales, pero cada átomo se cuenta por separado. La ', letra('B'), ' y la ', letra('D'), ' las cambian de lugar.'] },
        { texto: ['La ', letra('C'), ' pone la −1 en el central, que tiene un solo par libre. Las tres cargas correctas suman 0, como la molécula.'] },
      ],
      respuesta: [letra('E'), ', 0, +1 y −1'] },
  ];

  // «En el mundo» de la idea 5 (29 nov; docs/teoria.md, 4k): el limón suelta su H⁺ y el alcohol casi no. Al soltarlo, el
  // grupo COOH queda como COO⁻, que tiene dos dibujos válidos con la carga en uno u otro oxígeno; el ion real es el
  // híbrido y sus dos C–O miden lo mismo, 127 pm. En el ion del alcohol la carga quedaría en un solo oxígeno.
  // Fuente: LibreTexts, «Structure and Properties of Carboxylic Acids» (los dos C–O del carboxilato, 1,27 Å; la carga
  // repartida entre los dos oxígenos frente al alcóxido, sin resonancia). La pregunta pide el porqué; el texto no lo dice.
  // No usa el CH₃COO⁻ de los ejemplos ni el HCOO⁻ de las misiones, ni el NO₃⁻ (Predice). Sin nombres de compuestos.
  // Revisión del Escribidor Escribano (28 nov): la regla de la idea dice qué es el híbrido, pero no que una carga
  // repartida jale menos al H⁺; sin ese paso, la pregunta («¿por qué el alcohol casi no suelta su H⁺?») no se respondía
  // con lo que el alumno tiene. El párrafo 2 lo dice ahora para el COO⁻; aplicarlo al alcohol, que solo tiene un dibujo,
  // queda para el alumno. «Sus moléculas» del jugo pasa a «el ácido del limón».
  const COO = (x0, k) => {
    const id = s => `${s}${k}`, doble = k === 0 ? 'a' : 'b', simple = k === 0 ? 'b' : 'a';
    return {
      atomos: [At(id('r'), 'R', x0 - 1.25, 0), At(id('c'), 'C', x0, 0), At(id('a'), 'O', x0 + 0.75, -1), At(id('b'), 'O', x0 + 0.75, 1)],
      enlaces: [Bo(id('r'), id('c')), Bo(id('c'), id(doble), 2), Bo(id('c'), id(simple))],
      pares: [...Pa(id(doble), doble === 'a' ? -110 : 110, doble === 'a' ? -10 : 10), ...Pa(id(simple), 0, simple === 'a' ? -90 : 90, simple === 'a' ? -170 : 170)],
      cargas: [{ en: id(simple), t: '−', ang: simple === 'a' ? 40 : -40, color: 'h' }],
    };
  };
  const COO_DIB = (() => {
    const a = COO(0, 0), b = COO(3.9, 1);
    return { pieza: 'quim-molecula', datos: { atomos: [...a.atomos, ...b.atomos], enlaces: [...a.enlaces, ...b.enlaces], pares: [...a.pares, ...b.pares],
      cargas: [...a.cargas, ...b.cargas], textos: [{ x: 1.85, y: 0, t: '↔', peso: 700 }], escala: 46, alto: 190,
      alt: 'Los dos dibujos del grupo COO⁻ que queda cuando el limón suelta su H⁺: en el primero, el oxígeno de arriba lleva el doble enlace y el de abajo la carga negativa; en el segundo, al revés. R es el resto de la molécula.' }, estado: {} };
  })();
  const MUNDO_RES = {
    hecho: 'El limón suelta su H⁺; el alcohol, casi nada',
    parrafos: [
      'El jugo de limón es agrio porque las moléculas de su ácido sueltan iones H⁺ en el agua desde sus grupos COOH. El alcohol de farmacia también tiene un grupo O–H en cada molécula, pero casi no lo suelta: por eso no pone rojo un papel indicador, como sí lo hace el limón.',
      ['Al soltar su H⁺, el COOH queda como COO⁻, con dos dibujos: la carga en uno u otro oxígeno. El ion real es su híbrido, y sus dos enlaces C–O miden lo mismo, como en el formiato:',
        // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): 127 pm es el dato del formiato de sodio,
        // no una medida de todos los carboxilatos (McMurry, OpenStax, §20.2).
        { linea: ['en el formiato: 127 pm cada C–O del COO⁻'] },
        'Con la carga repartida entre dos oxígenos, ninguno la tiene entera, y el ion jala con menos fuerza al H⁺ que soltó.'],
    ],
    figura: COO_DIB,
    pregunta: {
      texto: '¿Por qué el alcohol, que también tiene un grupo O–H, casi no suelta su H⁺ en el agua?',
      opciones: [
        { id: 'c', texto: 'Su ion tendría un solo dibujo, con la carga en un oxígeno', correcta: true },
        { id: 'hidrogenos', texto: 'Tiene menos átomos de hidrógeno que la molécula del limón', error: 'QM-H-CUENTA',
          siFuera: 'Es cierto que la molécula del limón tiene muchos hidrógenos. Pero solo se sueltan los que están en un grupo O–H, y el alcohol también tiene uno; lo que cambia es cómo queda el ion que se forma.' },
        { id: 'ionico', texto: 'El limón es iónico y el alcohol, covalente', error: 'EN5',
          siFuera: 'Es cierto que el alcohol es covalente. Pero las moléculas del limón también lo son: unen carbono, hidrógeno y oxígeno, tres no metales que comparten pares, y aun así sueltan H⁺ en el agua.' },
      ],
      porque: 'Al soltar su H⁺, el alcohol dejaría la carga en un solo oxígeno, sin otro dibujo posible. En el COO⁻ esa carga se reparte entre dos oxígenos, y un ion así jala con menos fuerza al H⁺.',
    },
    fuente: 'Enlaces C–O de 127 pm en el formiato de sodio y la carga repartida del COO⁻: McMurry, Organic Chemistry, OpenStax, §20.2.',
  };

  const resonancia = {
    id: 'resonancia',
    titulo: 'Resonancia',
    pregunta: '¿Qué pasa cuando una molécula se puede dibujar de varias maneras?',
    temas: ['Resonancia'],
    pieza: 'quim-molecula',
    aprendizaje: 'Si una estructura se puede dibujar de varias maneras que solo mueven pares, la especie real es el promedio: enlaces iguales, de orden intermedio.',
    actividad: 'Mover el doble enlace del ion de la tiza de un oxígeno a otro.',
    lee: {
      tarjetas: [
        { titulo: 'La tiza', texto: 'La tiza de la pizarra está hecha de iones Ca²⁺ y CO₃²⁻. El ion CO₃²⁻ tiene un carbono al centro y tres oxígenos, con 24 electrones de valencia.',
          pieza: 'quim-enlace', dibujo: OBJ('tiza', { nombre: 'Una tiza: iones Ca²⁺ y CO₃²⁻' }) },
        { titulo: 'Orden de enlace', texto: 'El orden de enlace cuenta cuántos pares comparten dos átomos: 1 en un simple, 2 en un doble y 3 en un triple. Un enlace doble es más corto que uno simple, porque con más pares compartidos los dos átomos quedan más juntos.' },
        { titulo: 'Varias maneras', texto: 'A veces la misma especie se puede dibujar de varias maneras válidas, con los átomos en el mismo lugar, que solo cambian dónde va un par de electrones. Esos dibujos se llaman estructuras de resonancia.' },
        { titulo: 'Qué mirar', texto: 'En el juego llevas el doble enlace del CO₃²⁻ a cada oxígeno. Fíjate qué cambia entre un dibujo y otro, y qué se queda en su lugar.' },
      ],
    },
    ejemplos: EJEMPLOS_RES,
    juega: {
      pieza: 'quim-molecula',
      consigna: 'En el ion CO₃²⁻ de la tiza, uno de los tres enlaces C–O es doble. Elige con cuál oxígeno va y mira qué cambia.',
      mision: {
        texto: 'Deja sin carga al oxígeno de la izquierda.',
        logrado: v => v.k === 1,
        bien: 'El doble pasó a ese oxígeno y la carga, a los otros. Ningún átomo se movió.',
      },
      voz: 'Mira qué se mueve y qué se queda quieto.',
      leyenda: [
        { s: '=', t: 'enlace doble' },
        { s: Cq('−'), t: 'carga de un átomo en ese dibujo' },
        { s: El('••'), t: 'un par libre' },
      ],
      controles: [{ id: 'k', etiqueta: 'Doble enlace', opciones: [0, 1, 2].map(k => ({ valor: k, texto: ['Arriba', 'Izquierda', 'Derecha'][k] })), inicio: 0 }],
      dibujo: v => triangular('C', v.k),
      lectura: v => [`Doble ${LADO[v.k]}: los `, El('24 e⁻'), ' y los átomos siguen igual.'],
      minimo: 3,
    },
    predice: {
      pieza: 'quim-molecula',
      pregunta: 'El ion NO₃⁻ también tiene tres dibujos válidos, con el doble en cualquiera de sus oxígenos. En el ion real se miden los tres enlaces N⁠–⁠O. ¿Cómo son?',
      datos: ['Enlace doble: más corto que uno simple', 'NO₃⁻: tres estructuras de Lewis válidas', 'En el dibujo, cada signo (+, −) es la carga de un átomo en esa estructura'],
      voz: 'Piensa qué describe el ion real, no el dibujo.',
      opciones: [
        { id: 'c', texto: 'Los tres iguales, de largo intermedio', correcta: true },
        { id: 'uno', texto: 'Uno corto, el doble, y dos largos, los simples', error: 'QM-RES-UNO', siFuera: 'Sería así si un solo dibujo fuera el real. Los tres dibujos valen igual, porque los tres oxígenos son iguales, y el ion real es su promedio.' },
        { id: 'salta', texto: 'Cambian: el doble salta de un oxígeno a otro', error: 'EN6', siFuera: 'Sería así si el ion cambiara de un dibujo a otro. Los dibujos se alternan en el papel porque ninguno solo alcanza a describirlo; el ion real no oscila.' },
        { id: 'todos', texto: 'Los tres cortos, como dobles', error: 'QM-RES-TODOS', siFuera: 'Sería así si el nitrógeno pudiera tener tres dobles, pero quedaría rodeado de 12 electrones, y un átomo del segundo periodo no pasa de 8. Por eso cada dibujo tiene un solo doble, que se reparte entre los tres enlaces.' },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q32): tres N=O sí caben en 24 electrones; lo que se rompe es el octeto del N.
      ],
      dibujo: triangular('N', 0),
      revelar: triangular('N', null),
      coincide: 'Coincide: el par se reparte y cada enlace tiene orden 4/3.',
      noCoincide: 'El ion real es el promedio: tres enlaces iguales, de orden 4/3.',
    },
    mira: {
      haz: ['Pasa el doble a la izquierda', 'Pásalo a la derecha', 'Promedia los tres', 'Compara los largos'],
      pieza: 'quim-molecula',
      datos: (() => {
        const ls = [0, 1, 2].map(k => triangular('C', k).datos), h = triangular('C', null).datos, d = Object.assign({}, ls[0]);
        d.enlaces = [...ls.flatMap((l, k) => l.enlaces.map(e => Object.assign({}, e, { desde: k + 1, hasta: k + 1 }))), ...h.enlaces.map(e => Object.assign({}, e, { desde: 4 }))];
        d.pares = ls.flatMap((l, k) => l.pares.map(p => Object.assign({}, p, { desde: k + 1, hasta: k + 1 })));
        d.cargas = ls.flatMap((l, k) => l.cargas.map(c => Object.assign({}, c, { desde: k + 1, hasta: k + 1 })));
        d.textos = h.textos.map(t => Object.assign({}, t, { desde: 4 }));
        d.alt = 'El ion CO₃²⁻ dibujado tres veces, con el doble enlace en cada oxígeno, y al final el híbrido con tres enlaces iguales de orden 4/3.';
        return d;
      })(),
      voz: 'Sigamos el par que cambia de lugar.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Este es un dibujo del CO₃²⁻, con el doble enlace arriba. Reparte bien los 24 electrones, y todos los átomos llegan a 8.', ecuacion: [El('4 + 3 · 6 + 2 = 24 e⁻')] },
        { estado: { corte: 2 }, texto: 'Otro dibujo, igual de válido, lleva el doble a la izquierda. Los tres oxígenos son iguales, así que no hay razón para preferir uno.' },
        { estado: { corte: 3 }, texto: 'Un tercero lo lleva a la derecha. Los átomos nunca se movieron: solo cambió de lugar un par.' },
        { estado: { corte: 4 }, texto: 'El ion real no es ninguno de los tres: es su promedio, el híbrido, con tres enlaces iguales. Cada uno se queda con un tercio del par extra.', ecuacion: ['orden = ', { frac: ['4 pares', '3 enlaces'] }, ' ≈ 1,33'] },
        { estado: { corte: 4 }, texto: 'Cada C–O queda entre un simple y un doble: es más corto que un simple y más largo que un doble.', ecuacion: ['1 < 4/3 < 2'] },
      ],
    },
    regla: {
      texto: 'Si varias estructuras de Lewis válidas solo difieren en dónde va un par, ninguna describe sola la especie. La especie real es un híbrido, el promedio de todas: los electrones de ese par se reparten y esos enlaces quedan iguales. El orden de cada uno es el número de pares compartidos dividido entre el número de esos enlaces.',
      ecuacion: ['orden promedio = ', { frac: ['pares compartidos', 'número de enlaces'] }],
      condicion: 'entre un dibujo y otro solo se mueven electrones, nunca átomos, entre enlaces iguales; un doble cuenta como un enlace. Si un átomo cambia de lugar, ya no es resonancia: es otra sustancia.',
      voz: 'Varios dibujos, una sola especie.',
      dibujo: triangular('C', null, { alt: 'Híbrido del CO₃²⁻: tres enlaces C–O iguales, cada uno de orden 4/3.' }),
    },
    mundo: MUNDO_RES,
    resuelve: {
      pieza: 'quim-molecula',
      generar(s) {
        const [fo, enl, tot, pos] = RES_R[s % RES_R.length], TRI = fo === 'CO₃²⁻' ? 'C' : null;
        return {
          enunciado: `El ${fo} tiene ${pos} estructuras de resonancia; en cada una, un enlace ${enl} es doble. ¿Qué orden tiene cada enlace ${enl} en la especie real?`,
          datos: [D5.orden, D5.promedio],
          dibujo: TRI ? triangular(TRI, 0) : undefined,
          pasos: [
            { tipo: 'pide', texto: `Piden el orden de cada enlace ${enl} en el híbrido, la especie real.` },
            { tipo: 'datos', texto: `Hay ${pos} enlaces ${enl} iguales; en cada dibujo, uno es doble y ${pos - 1 === 1 ? 'el otro, simple' : `los otros ${pos - 1}, simples`}.`,
              ecuacion: [`pares en esos enlaces: 2 + ${Array(pos - 1).fill('1').join(' + ')} = ${tot}`] },
            { tipo: 'regla', texto: 'En la especie real, el doble no está fijo en un enlace: su par extra se reparte por igual, así que divido los pares compartidos entre el número de esos enlaces.' },
            { tipo: 'cuentas', texto: `Reparto ${tot} pares entre ${pos} enlaces.`, ecuacion: ['orden = ', { frac: [String(tot), String(pos)] }, ` = ${frDec(tot, pos)}`], dibujo: TRI ? triangular(TRI, null) : undefined },
            { tipo: 'sentido', texto: `El orden queda entre 1, el de un simple, y 2, el de un doble: cada enlace ${enl} tiene algo de doble.`, ecuacion: [`1 < ${fr(tot, pos)} < 2`] },
          ],
          respuesta: [`Orden ${frDec(tot, pos)}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-molecula',
      voz: 'Cuenta los pares y repártelos.',
      generar(sem) {
        const r = azar(sem * 47 + 19), tipo = sem % 5;
        if (tipo === 4) return vfDe(r, AFIRMA_R, [D5.res, D5.orden], [0, 1, 2]);
        return [casoOrdenRes, casoCuantas, casoCual, casoCF][tipo](r);
      },
    },
  };

  // Mesa de la idea 5: los dos iones triangulares y su híbrido como cuarta posición; el doble enlace se agarra.
  const QM = () => Kit.piezas['quim-molecula'];
  const IONES_R = { NO3: { t: 'NO₃⁻', c: 'N' }, CO3: { t: 'CO₃²⁻', c: 'C' } };
  const resDib = v => triangular(IONES_R[v.ion].c, v.k === 3 ? null : v.k);
  const mitad = (dib, k) => { const g = QM().encuadre(dib.datos); return k === 3 ? { x: g.X(0), y: g.Y(0) } : { x: g.X(PUNTAS[k][0] / 2), y: g.Y(PUNTAS[k][1] / 2) }; };
  const dobleCerca = (dib, pt) => [0, 1, 2, 3].reduce((a, b) => { const pa = mitad(dib, a), pb = mitad(dib, b); return (pb.x - pt.x) ** 2 + (pb.y - pt.y) ** 2 < (pa.x - pt.x) ** 2 + (pa.y - pt.y) ** 2 ? b : a; });

  // ---------- Laboratorio ----------
  // Mesa 3.0 (17 dic 2026): «Red o moléculas». El alumno elige un sólido real; el motor de plantillas/enlace dice el
  // tipo de enlace (por los átomos, con la guía de ΔEN para lo polar) y nucleo/enlace3d.js arma el trozo: red iónica,
  // red covalente, moléculas sueltas o red metálica. Una luz recorre los enlaces desde el átomo señalado (control t, se
  // mueve solo): en una red llega a todo el trozo; en las moléculas no sale de la suya. Es la idea central de la mesa:
  // la fórmula de una red da la proporción, no una molécula (EN1). Exploración libre: sin predicciones.
  const SOLIDOS = ['NaCl', 'MgO', 'CaF2', 'C', 'SiO2', 'H2O', 'CO2', 'CH4', 'Cl2', 'Al'];
  const MUESTRA = { NaCl: 'sal', MgO: 'ladrillo', CaF2: 'octaedro', C: 'gema', SiO2: 'cuarzo', H2O: 'hielo', CO2: 'hielo-seco', CH4: 'globo', Cl2: 'frasco', Al: 'papel' };
  const ION_SUP = { '+': '⁺', '−': '⁻', '2+': '²⁺', '2−': '²⁻' };
  const solidoDe = v => S3D.sustancia(v.s, v.n);
  const luzDe = v => S3D.luz(solidoDe(v), v.t);
  const conCarga = (x, t) => (x.iones ? `${t}${ION_SUP[x.iones[t]]}` : t);
  const molTxt = k => (k === 1 ? '1 molécula' : `${k} moléculas`);
  function dibujoSolido(v) {
    const x = solidoDe(v), L = S3D.luz(x, v.t), [a, b] = x.par, c = x.atomos[x.centro];
    const rotulos = [{ texto: `ΔEN ${f(x.dEN)}: ${x.guia}`, donde: 'arriba', color: 'c-i' },
      { texto: `${x.nombre}: ${x.sueltas ? molTxt(x.moleculas) : 'una sola red, sin moléculas'}`, donde: 'muestra' }];
    if (x.sueltas) rotulos.push({ texto: `1 molécula de ${x.formula}`, en: x.centro, lado: 'izq' });
    else {
      rotulos.push({ texto: x.completo ? `${conCarga(x, c.t)}: ${x.vecinos} vecinos` : conCarga(x, c.t), en: x.centro, lado: 'der' });
      // El otro elemento se rotula en el vecino más bajo, al otro costado: así no choca con el del señalado.
      const otros = x.vecinosDe.filter(j => x.atomos[j].t !== c.t).sort((i, j) => x.atomos[i].p[1] - x.atomos[j].p[1] || i - j);
      if (otros.length) rotulos.push({ texto: conCarga(x, x.atomos[otros[0]].t), en: otros[0], lado: 'izq' });
    }
    const como = { 'red iónica': 'iones de carga opuesta alternados', 'red covalente': 'átomos unidos por pares compartidos, todos enlazados', 'moléculas': `${molTxt(x.moleculas)} sueltas, sin enlace entre ellas`, 'red metálica': 'cationes en un mar de electrones' }[x.estructura];
    return { datos: {
      clave: x.clave, formula: x.formula, nombre: x.nombre, muestra: MUESTRA[x.clave], n: x.n, atomos: x.atomos, enlaces: x.enlaces, uniones: x.uniones,
      centro: x.centro, vecinosDe: x.vecinosDe, luz: L.atomos, electrones: x.electrones ? S3D.electrones(x.n, 2 * v.t / 100) : null, rotulos,
      alt: `${x.formula} (${x.nombre}), ${a}–${b}: ΔEN ${f(x.dEN)}, enlace ${x.guia}. Trozo de ${x.estructura}: ${como}. `
        + `${x.sueltas ? `La luz recorre una molécula y no pasa a las otras` : `La luz llega por los enlaces a ${L.alcanzados} de ${L.total} átomos`}.` }, estado: {} };
  }
  // Lo que la mesa hace en la página (j.montar de app/teoria.js): al elegir otro sólido o cambiar las celdas, la luz
  // vuelve a salir del átomo señalado. Con movimiento reducido la luz no corre sola: se muestra ya recorrida.
  function montarSolido(controles, o) {
    const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
    if (!raiz || typeof window === 'undefined') return;
    const v = o.valores, quieto = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let clave = `${v.s},${v.n}`;
    const revisar = () => {
      if (!controles.isConnected) { soltar(); return; }
      if (`${v.s},${v.n}` !== clave) { clave = `${v.s},${v.n}`; o.pintar({ t: quieto() ? 100 : 0 }); }
    };
    const alCambiar = () => setTimeout(revisar, 0);
    function soltar() { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); }
    raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
    if (quieto()) o.pintar({ t: 100 });
  }
  function lecturaSolido(v) {
    const x = solidoDe(v), [a, b] = x.par;
    const resto = x.sueltas ? `${molTxt(x.moleculas)} sueltas` : 'red continua, sin moléculas sueltas';
    if (x.enlace === 'metálico') return [`${a}–${b}: metálico; ${resto}`];
    return [`${a}–${b}: `, Ne(`ΔEN ${f(x.dEN)}`), `, ${x.guia}; ${resto}`];
  }

  // Mesa de la idea 1: dos átomos y el enlace que forman. El tipo por los elementos (metal con no metal, iónico) manda;
  // la ΔEN y la guía de 1,7 se muestran al lado, para ver dónde coinciden y dónde no (Mg–Br, Na–H).
  const MESA_A = ['Li', 'Na', 'K', 'Mg', 'Ca', 'H', 'C', 'N', 'Cl'], MESA_B = ['H', 'C', 'N', 'O', 'F', 'Cl', 'Br'];
  // Carga del ion en la mesa: el metal, la de su grupo; el no metal, lo que le falta para 8 (el C, 4−; el H con un metal, −).
  const CARGA_ION = s => { const g = M.elemento(s).grupo; return el(s).metal ? (g === 1 ? '+' : g === 13 ? '3+' : `${g}+`) : s === 'H' ? '−' : g === 17 ? '−' : g === 16 ? '2−' : g === 15 ? '3−' : '4−'; };
  const tipoMesa = (a, b) => (a === b ? 'apolar' : el(a).metal !== el(b).metal ? 'ionico' : 'polar');
  function dibujoMesa(v) {
    const a = v.a, b = v.b, t = tipoMesa(a, b), d = dEN(a, b), m = mayorEN(a, b);
    const atomos = [{ id: 'a', t: a, x: -1.1, y: 0 }, { id: 'b', t: b, x: 1.1, y: 0 }];
    const enlaces = t === 'ionico' ? [] : [{ a: 'a', b: 'b' }];
    const cargas = t === 'ionico' ? [{ en: 'a', t: CARGA_ION(a), ang: -60, color: 'h' }, { en: 'b', t: CARGA_ION(b), ang: -60, color: 'h' }]
      : t === 'polar' ? [{ en: m === a ? 'a' : 'b', t: 'δ−', ang: -90, color: 'h' }, { en: m === a ? 'b' : 'a', t: 'δ+', ang: -90, color: 'h' }] : [];
    return { pieza: 'quim-molecula', datos: { atomos, enlaces, cargas, textos: [{ x: 0, y: 1.25, t: `ΔEN = ${f2(d)}`, color: 'i', peso: 700 }], escala: 60, alto: 170,
      alt: `${a} y ${b}: ${t === 'ionico' ? 'iones de carga opuesta, sin par compartido' : t === 'polar' ? `un par compartido, corrido hacia el ${m}` : 'un par compartido justo al medio'}; ΔEN = ${f2(d)}.` }, estado: {} };
  }
  const TIPO_MESA = { ionico: 'iónico', polar: 'covalente polar', apolar: 'covalente apolar' };
  const guiaDice = d => (d >= 1.7 ? 'iónico' : d > 0 ? 'covalente polar' : 'covalente apolar');
  const MAX_MESA = Math.max(...MESA_A.flatMap(a => MESA_B.map(b => dEN(a, b))));

  return {
    unidad: 'quimica.enlace-quimico',
    version: '0.2.2',
    calidad: 2,
    colores: COLORES,
    estado: 'completa',
    requiere: ['/nucleo/elementos.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-molecula.js', '/nucleo/kit/piezas/quim-enlace.js', '/plantillas/enlace/motor.js',
      '/nucleo/enlace3d.js', '/nucleo/kit/piezas/quim-red-3d.js', '/nucleo/kit/piezas/quim-solido-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/enlace-quimico.js'],
    // Tabla de letras (propuesta §7; regla letras-datos).
    letras: { Z: 'número atómico', X: 'un elemento sin nombre', Q: 'un elemento sin nombre', R: 'un elemento sin nombre', e: 'electrón', 'δ': 'carga parcial' },
    glosarioSin: ['red cristalina'],
    historia: {
      texto: 'En 1916, Gilbert N. Lewis propuso que dos átomos pueden quedar unidos compartiendo un par de electrones, y Walther Kossel, que otros se unen pasándose electrones y quedando con carga. Las dos ideas, dibujadas con puntos, siguen sirviendo para contar enlaces. Son una contabilidad útil, no una foto del átomo.',
      pregunta: '¿Por qué el agua es H₂O y no H₃O?',
      fuente: { titulo: 'OpenStax, Chemistry 2e, §7.1 y §7.3', url: 'https://openstax.org/books/chemistry-2e/pages/7-1-ionic-bonding' },
    },
    glosario: [
      { termino: 'enlace químico', formas: ['enlace químico', 'enlaces químicos', 'enlace', 'enlaces'],
        def: 'Unión que mantiene juntos a dos átomos o iones, según cómo se reparten sus electrones de valencia.',
        ejemplos: ['El que une al H y al O en el agua.', 'El que une los iones de la sal.', 'El que une los átomos de un cable de cobre.'], ver: ['enlace iónico', 'enlace covalente', 'enlace metálico'] },
      { termino: 'enlace iónico', formas: ['enlace iónico', 'enlaces iónicos', 'iónico', 'iónicos', 'iónica'],
        def: 'Atracción entre cationes y aniones que se forman cuando un metal cede electrones a un no metal.',
        simple: 'Iones de carga opuesta que se atraen todos con todos, como en la sal.',
        ejemplos: ['El KBr: iones K⁺ y Br⁻.', 'El MgO: iones Mg²⁺ y O²⁻.', 'El CaF₂: un Ca²⁺ por cada dos F⁻.'], ver: ['catión', 'anión'] },
      { termino: 'enlace covalente', formas: ['enlace covalente', 'enlaces covalentes', 'covalente', 'covalentes'],
        def: 'Unión de dos átomos, casi siempre no metales, que comparten uno o más pares de electrones.',
        simple: 'Dos átomos que se quedan juntos compartiendo electrones, como en el agua.',
        ejemplos: ['Cada H–O del agua.', 'El C–H del metano.', 'El Cl–Cl de la molécula de cloro.'], ver: ['par compartido'] },
      { termino: 'enlace metálico', formas: ['enlace metálico', 'enlaces metálicos', 'metálico', 'metálicos'],
        def: 'Unión de los átomos de un metal: sus cationes quedan en un mar de electrones que se mueven entre todos.',
        simple: 'Átomos de metal que sueltan electrones a un mar común, como en un cable.',
        ejemplos: ['El cobre de un cable.', 'El hierro de un clavo.', 'El aluminio del papel de cocina.'], ver: ['metal'] },
      { termino: 'carga parcial', simbolo: 'δ', formas: ['carga parcial', 'cargas parciales'],
        def: 'Carga menor que la de un ion en los extremos de un enlace polar; δ− donde se corre el par.',
        simple: 'Un poquito de carga en un lado de la unión, menos que un ion.',
        ejemplos: ['En el H–Cl: H con δ+ y Cl con δ−.', 'En el C–O: el O con δ−.', 'En el Cl–Cl no hay: jalan igual.'], ver: ['electronegatividad', 'par compartido'] },
      { termino: 'regla del octeto', formas: ['regla del octeto', 'octeto', 'octetos'],
        def: 'Tendencia de muchos átomos a quedar con 8 electrones en su último nivel al unirse, como un gas noble.',
        simple: 'Quedar con ocho electrones en el último nivel, igual que el neón.',
        ejemplos: ['El K⁺ queda como el argón.', 'El O²⁻ queda como el neón.', 'El hidrógeno se conforma con 2, como el helio.'], ver: ['gas noble', 'electrones de valencia'] },
      { termino: 'compuesto iónico', formas: ['compuesto iónico', 'compuestos iónicos'],
        def: 'Sustancia formada por cationes y aniones en una red; su fórmula da la proporción con carga total cero.',
        simple: 'Un sólido de iones positivos y negativos, como la sal o la tiza.',
        ejemplos: ['El KBr.', 'El CaF₂: un Ca²⁺ por cada dos F⁻.', 'El Al₂O₃.'], ver: ['enlace iónico', 'red de iones'] },
      { termino: 'red de iones', formas: ['red de iones', 'redes de iones'],
        def: 'Orden de cationes y aniones que se repite en las tres direcciones; cada ion, rodeado de los de carga opuesta.',
        simple: 'Iones ordenados en filas que se repiten, como huevos en cajones apilados.',
        ejemplos: ['En el KBr, cada K⁺ rodeado de seis Br⁻.', 'En el CaO, Ca²⁺ y O²⁻ alternados.', 'La de un cristal de sal.'], ver: ['compuesto iónico'] },
      { termino: 'estructura de Lewis', formas: ['estructura de Lewis', 'estructuras de Lewis'],
        def: 'Dibujo de una molécula o ion con sus enlaces como rayas y sus pares sin compartir como puntos.',
        simple: 'Un dibujo con rayas y puntos que muestra dónde quedó cada electrón de valencia.',
        ejemplos: ['H–Cl con tres pares en el cloro.', 'O=C=O con dos pares en cada oxígeno.', 'NH₃ con un par en el nitrógeno.'], ver: ['par libre', 'símbolo de Lewis'] },
      { termino: 'par libre', formas: ['par libre', 'pares libres', 'par sin compartir'],
        def: 'Par de electrones de valencia de un átomo que no forma parte de ningún enlace.',
        simple: 'Dos electrones que un átomo guarda para sí, sin compartirlos con otro.',
        ejemplos: ['El oxígeno del agua tiene dos.', 'El nitrógeno del NH₃ tiene uno.', 'El carbono del CH₄ no tiene.'], ver: ['estructura de Lewis'] },
      { termino: 'enlace múltiple', formas: ['enlace múltiple', 'enlaces múltiples', 'enlace doble', 'enlaces dobles', 'enlace triple', 'enlaces triples'],
        def: 'Enlace en el que dos átomos comparten dos pares (doble) o tres pares (triple) de electrones.',
        simple: 'Dos átomos que comparten dos o tres pares, como en el O₂.',
        ejemplos: ['O=C=O: dos enlaces dobles.', 'H–C≡N: un enlace triple.', 'El O₂: un enlace doble.'], ver: ['enlace covalente'] },
      { termino: 'enlace dativo', formas: ['enlace dativo', 'enlaces dativos', 'dativo', 'dativos', 'enlace coordinado'],
        def: 'Enlace covalente cuyo par compartido sale entero de uno de los dos átomos.',
        simple: 'Una unión en la que un solo átomo pone los dos electrones del par.',
        ejemplos: ['El cuarto N–H del NH₄⁺.', 'El tercer O–H del H₃O⁺.', 'El N–B del H₃N–BF₃.'], ver: ['par libre', 'enlace covalente'] },
      { termino: 'octeto incompleto', formas: ['octeto incompleto'],
        def: 'Caso del átomo central que queda con menos de 8 electrones alrededor, como el berilio y el boro.',
        simple: 'Un átomo que se queda con menos de ocho, como el boro del BF₃.',
        ejemplos: ['El Be del BeCl₂: 4.', 'El B del BF₃: 6.', 'El Al del AlCl₃: 6.'], ver: ['regla del octeto'] },
      { termino: 'octeto expandido', formas: ['octeto expandido'],
        def: 'Caso del átomo central, del periodo 3 en adelante, que queda con más de 8 electrones alrededor.',
        simple: 'Un átomo grande que llega a más de ocho, como el azufre del SF₆.',
        ejemplos: ['El P del PCl₅: 10.', 'El S del SF₆: 12.', 'El Xe del XeF₄: 12.'], ver: ['regla del octeto'] },
      { termino: 'radical libre', formas: ['radical libre', 'radicales libres', 'radical', 'radicales'],
        def: 'Especie con un número impar de electrones de valencia: uno queda sin pareja. Suele reaccionar rápido.',
        simple: 'Una partícula con un electrón sin pareja, que por eso reacciona rápido.',
        ejemplos: ['El NO: 11 electrones.', 'El NO₂: 17 electrones.', 'El OH sin carga: 7 electrones.'], ver: ['electrón desapareado'] },
      { termino: 'resonancia', formas: ['resonancia', 'estructuras de resonancia', 'estructura de resonancia'],
        def: 'Caso de una especie que tiene varias estructuras de Lewis válidas que solo cambian dónde va un par.',
        simple: 'Una misma especie que se puede dibujar de varias maneras, sin mover sus átomos.',
        ejemplos: ['El O₃: dos dibujos.', 'El CO₃²⁻: tres dibujos.', 'El NO₂⁻: dos dibujos.'], ver: ['híbrido de resonancia'] },
      { termino: 'híbrido de resonancia', formas: ['híbrido de resonancia', 'híbrido'],
        def: 'La especie real cuando hay resonancia: el promedio de sus estructuras, con los pares repartidos.',
        simple: 'El promedio de los dibujos, como la mula: no alterna entre caballo y burro.',
        ejemplos: ['El del O₃: dos O–O iguales.', 'El del CO₃²⁻: tres C–O iguales.', 'El del NO₂⁻: dos N–O iguales.'], ver: ['resonancia', 'orden de enlace'] },
      { termino: 'orden de enlace', formas: ['orden de enlace', 'órdenes de enlace'],
        def: 'Número de pares que comparten dos átomos: 1 en el simple, 2 en el doble, 3 en el triple.',
        simple: 'Cuántos pares comparten dos átomos: 1 en un simple, 2 en un doble.',
        ejemplos: ['C–H: 1.', 'O=O: 2.', 'N≡N: 3.'], ver: ['enlace múltiple'] },
      { termino: 'carga formal', formas: ['carga formal', 'cargas formales'],
        def: 'Cuenta de un átomo dentro de una estructura: valencia menos electrones de sus pares libres menos enlaces.',
        simple: 'Los electrones que trajo un átomo, menos los que tiene en el dibujo.',
        ejemplos: ['El O del H₂O: 0.', 'Un O con un enlace y tres pares: −1.', 'El N del NH₄⁺: +1.'], ver: ['estructura de Lewis'] },
    ],
    laboratorio: [
      {
        // Mesa 3.0 (17 dic 2026): exploración libre en 3D, sin predicciones. El trozo lo arma nucleo/enlace3d.js.
        id: 'red-o-moleculas', titulo: 'Red o moléculas', pieza: 'quim-solido-3d',
        consigna: 'Elige una sustancia y mira por dónde corre la luz: por los enlaces llega a toda la red, pero no salta entre moléculas. Gira.',
        controles: [
          // Revisión del 22 dic: «Sustancia» y no «Sólido» (el metano y el cloro son gases a temperatura ambiente). Abre en el
          // diamante y no en la sal: la sal por dentro es la respuesta de la Predice de la idea 1 (regla 3).
          { id: 's', etiqueta: 'Sustancia', inicio: 'C', opciones: SOLIDOS.map(k => ({ valor: k, texto: `${S3D.SUSTANCIAS[k].formula} (${S3D.SUSTANCIAS[k].nombre})` })) },
          { id: 'n', etiqueta: 'Celdas por lado', min: 1, max: 2, paso: 1, inicio: 1, decimales: 0 },
          { id: 't', etiqueta: 'Luz', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 20 } },
        ],
        dibujo: v => dibujoSolido(v),
        lectura: v => lecturaSolido(v),
        montar: montarSolido,
        invitaciones: [
          { texto: 'Agranda el trozo de sal y busca alguna molécula.', logrado: v => v.s === 'NaCl' && v.n === 2,
            bien: 'Más de cien iones y ninguna molécula: cada ion queda rodeado de seis del otro signo.', pista: 'Con la sal elegida, sube las celdas por lado.' },
          { texto: 'Deja que la luz recorra todo el diamante.', logrado: v => v.s === 'C' && luzDe(v).todo,
            bien: 'Cada C se une a cuatro y todo queda enlazado: el diamante es una sola red.', pista: 'Elige el diamante y espera, o sube la luz con +.' },
          { texto: 'Busca una sustancia donde la luz no pueda pasar de una molécula a otra.',
            logrado: v => { const x = solidoDe(v); return x.sueltas && luzDe(v).alcanzados === S3D.luz(x, 100).alcanzados; },
            bien: 'Dentro de cada molécula hay enlaces; entre una y otra, solo una atracción débil.', pista: 'Prueba el hielo o el CO₂ y espera a que la luz se detenga.' },
          { texto: 'Encuentra un covalente polar que forme red y no moléculas.',
            logrado: v => { const x = solidoDe(v); return x.guia === 'covalente polar' && !x.sueltas; },
            bien: 'En la arena, cada Si se une a cuatro O: enlace polar, pero en red.', pista: 'Mira la ΔEN de cada sustancia sin moléculas.' },
          { texto: 'Guarda dos sustancias con ΔEN 0 que se armen distinto.',
            logrado: (v, g) => g.some(p => g.some(q => solidoDe(p).dEN === 0 && solidoDe(q).dEN === 0 && solidoDe(p).estructura !== solidoDe(q).estructura)),
            bien: 'Cada Cl arma un enlace y queda en Cl₂; cada C arma cuatro: red.', pista: 'Prueba el cloro, el diamante y el aluminio.' },
          { texto: 'Guarda dos sólidos iónicos con distinta proporción de iones.',
            logrado: (v, g) => g.some(p => g.some(q => { const a = solidoDe(p), b = solidoDe(q), r = x => Object.values(x.razon).sort().join(':');
              return a.enlace === 'iónico' && b.enlace === 'iónico' && r(a) !== r(b); })),
            bien: 'CaF₂: dos F⁻ por cada Ca²⁺. El Ca²⁺ tiene 8 vecinos; el F⁻, 4.', pista: 'Compara la sal con la fluorita.' },
        ],
      },
      {
        id: 'dos-atomos', titulo: 'Dos átomos, un enlace', pieza: 'quim-molecula',
        consigna: 'Elige dos átomos. Mira si quedan iones o comparten un par, y compara el tipo con lo que dice la guía de ΔEN.',
        controles: [
          { id: 'a', etiqueta: 'Primer átomo', opciones: MESA_A.map(x => ({ valor: x, texto: x })), inicio: 'Na' },
          { id: 'b', etiqueta: 'Segundo átomo', opciones: MESA_B.map(x => ({ valor: x, texto: x })), inicio: 'Cl' },
        ],
        dibujo: v => dibujoMesa(v),
        lectura: v => [`${v.a}–${v.b}: ${TIPO_MESA[tipoMesa(v.a, v.b)]}; según la guía de `, dENf, `, ${guiaDice(dEN(v.a, v.b))}`],
        invitaciones: [
          { texto: 'Arma un enlace donde el par quede justo al medio.', logrado: v => tipoMesa(v.a, v.b) === 'apolar', bien: 'Dos átomos iguales jalan igual el par, así que queda al medio: covalente apolar.' },
          { texto: 'Busca el par con la mayor diferencia de electronegatividad.', logrado: v => dEN(v.a, v.b) === MAX_MESA, bien: 'El metal más a la izquierda con el no metal que más jala forma iones.' },
          { texto: 'Encuentra un metal con un no metal que la guía de 1,7 no llame iónico.', logrado: v => tipoMesa(v.a, v.b) === 'ionico' && dEN(v.a, v.b) < 1.7,
            bien: 'Es una guía: un metal y un no metal forman iones aun por debajo de 1,7.' },
        ],
      },
      {
        id: 'resonancia-libre', titulo: 'El par que se reparte', pieza: 'quim-molecula',
        consigna: 'Elige el ion. Lleva el doble enlace a cada oxígeno y después al centro: ahí está el híbrido, el ion real.',
        controles: [
          { id: 'ion', etiqueta: 'Ion', opciones: Object.keys(IONES_R).map(k => ({ valor: k, texto: IONES_R[k].t })) },
          { id: 'k', etiqueta: 'Doble enlace', opciones: [{ valor: 0, texto: 'Arriba' }, { valor: 1, texto: 'Izquierda' }, { valor: 2, texto: 'Derecha' }, { valor: 3, texto: 'Híbrido' }] },
        ],
        dibujo: v => resDib(v),
        lectura: v => (v.k === 3 ? [`${IONES_R[v.ion].t}, híbrido: tres enlaces iguales, de orden 4/3`] : [`${IONES_R[v.ion].t}, doble ${LADO[v.k]}: `, El('24 e⁻'), ' en el dibujo']),
        arrastres: [{ id: 'doble', etiqueta: 'doble enlace: llévalo a un oxígeno o al centro', color: 'c-f', donde: v => mitad(resDib(v), v.k), mover: (pt, v) => ({ k: dobleCerca(resDib(v), pt) }) }],
        invitaciones: [
          { texto: 'Lleva el ion de la tiza a su híbrido: el ion real.', logrado: v => v.ion === 'CO3' && v.k === 3, bien: 'Tres enlaces iguales: el par doble está repartido entre los tres oxígenos.' },
          { texto: 'Guarda dos estructuras del mismo ion que solo cambien dónde va el doble enlace.',
            logrado: (v, g) => g.some(a => g.some(b => a.ion === b.ion && a.k !== b.k && a.k < 3 && b.k < 3)), bien: 'Los átomos son los mismos y solo se mueve un par: eso es resonancia.' },
          { texto: 'Guarda una estructura de cada ion: ¿cuál tiene carga en el átomo central?',
            logrado: (v, g) => g.some(a => g.some(b => a.ion !== b.ion && a.k < 3 && b.k < 3)), bien: 'El N del NO₃⁻ lleva +1; el C del CO₃²⁻, ninguna. Los dos tienen 24 electrones.' },
        ],
      },
    ],
    laboratorioIdeas: { 'red-o-moleculas': ['tres-enlaces', 'enlace-ionico'], 'dos-atomos': ['tres-enlaces'], 'resonancia-libre': ['resonancia'] },
    ideas: [tres, ionico, lewisIdea, excepciones, resonancia],
  };
});
