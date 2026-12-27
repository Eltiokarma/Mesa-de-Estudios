/*
 * Teoría de «Inducción electromagnética» (fisica.induccion-electromagnetica), para 5.º de secundaria y preuniversitario.
 * Rehecha el 23 dic 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta
 * en docs/etapa19/propuesta-fisica.induccion-electromagnetica.md; Gerson delegó el criterio y revisa después). Viene
 * después de «Campo y fuerza magnética»: lo que usa de ella (B en teslas, la mano derecha, F = B · I · L) y de Corriente y
 * circuitos (I = V / R, P = V · I) vuelve a ir en «Lee» y en Datos.
 *
 * Las seis ideas conservan sus ids (el laboratorio las nombra), las seis con otra Predice (nucleo/avance.js, marca
 * prediccionIEM: la predicción vieja sin huella se vuelve a preguntar, una vez):
 *   1 `flujo` «Flujo magnético» ................. una espira de canto en el campo de un imán grande, con su sombra.
 *   2 `faraday` «Ley de Faraday» ................ un imán que entra en una bobina con voltímetro; la gráfica de su flujo.
 *   3 `lenz` «Ley de Lenz» ...................... una espira de cobre de frente, delante de un electroimán.
 *   4 `barra-movil` «Barra en movimiento» ....... dos rieles con un foco y una barra que se desliza.
 *   5 `generador` «Generador y valor eficaz» .... una bobina con manivela entre dos imanes; su fem contra el tiempo.
 *   6 `transformador` «Transformador» ........... un núcleo de hierro con dos bobinas.
 * La mesa 3D «Donde nace la corriente» (donde-nace-3d) muestra el imán quieto, el imán que se aleja, la varilla que se
 * detiene y la pila del transformador: por eso ninguna Predice pregunta ya por esos casos. Las mesas del laboratorio usan
 * la paleta de la teoría desde la segunda auditoría (23 dic): Φ violeta, ε naranja y v en tinta, también en las dos mesas 3D.
 *
 * REGLA 1 (la física vive en el motor): flujos, fem, corrientes, sentidos de Lenz, picos, eficaces y voltajes de los
 * juegos, de Predice, de «Así se resuelve» y de «Ahora tú» salen de plantillas/induccion/motor.js (flujo, flujoPlano,
 * faraday, faradayCampo, lenz, femMovimiento, generador, femGenerador, transformador). Los ejemplos van escritos a mano y
 * induccion-electromagnetica.test.js los rehace con cuentas sueltas.
 *
 * Letras (propuesta §5; campo `letras`): B el campo magnético (T); A el área (m²); θ el ángulo entre B y la normal n; Φ el
 * flujo por vuelta (Wb); N las vueltas (los polos se escriben «norte» y «sur»); t el tiempo; ΔΦ y Δt, final menos inicial;
 * ε la fem (V); I la corriente; R la resistencia; ℓ el largo de la barra y v su rapidez; F la fuerza magnética sobre la
 * barra; P la potencia; f las vueltas por segundo (Hz) y ω la rapidez angular (rad/s); ε_máx el pico y ε_ef el eficaz (lo
 * mismo con I); V_p, V_s, N_p, N_s, I_p, I_s del primario y del secundario.
 * Convenciones: ⊙ sale de la pantalla y ⊗ entra; horario y antihorario, mirando la pantalla; mano derecha con el pulgar en
 *   el campo de la espira (los dedos dan el giro de su corriente), la misma de Magnetismo.
 * COLORES (un color por magnitud, molde §5b; prueba en induccion-electromagnetica.test.js): ε y los voltajes V naranja
 *   (c-o), como en Corriente y circuitos; Φ violeta (c-f); B turquesa (c-i), como en Magnetismo; θ carmín (c-h). N, A, t,
 *   I, R, ℓ, v, F, P, f y ω en tinta (la respuesta en tinta va en negrita). Sin verde: iría junto a ε o a θ.
 * Errores: MG7 a MG10 con respaldo (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md); IM-* de
 *   docs/investigacion/etapas-17-20/fisica.induccion-electromagnetica.md (ChatGPT, por verificar: de segunda mano o
 *   hipótesis); los demás (FL-*, FA-*, LZ-*, BA-*, AC-*, TR-*) son hipótesis de diseño (propuesta §4).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/fisica3d.js arma la mesa 3D «La espira y su sombra» con el motor de plantillas/induccion (regla 1); nucleo/induccion3d.js,
  // la mesa 3D «Donde nace la corriente» (Mesa 6), con el mismo motor.
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/induccion/motor.js'), require('../../../nucleo/fisica3d.js'), require('../../../nucleo/induccion3d.js'))
    : fabrica(root.Kit, root.MotorInduccion, root.Fisica3D, root.Induccion3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M, F3, I3) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y hasta tres errores con valor distinto (la app las baraja). Cada siFuera recibe el
  // texto de su alternativa: así la explicación dice el valor que ese error produce. Un valor que no se escribe exacto con
  // esos decimales va con «unos».
  function opciones(correcta, distractores, fmt) {
    const bien = typeof correcta === 'string' ? correcta : fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      const t0 = d.texto !== undefined ? d.texto : fmt(d.valor), m = String(t0).replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/);
      const t = d.texto === undefined && m && Math.abs(+m[0].replace(',', '.') - d.valor) > 1e-9 * Math.max(1, Math.abs(d.valor)) ? `unos ${t0}` : t0;
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(x => Number.isFinite(x) && Math.abs(x - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const q = fn(); if (q) return q; } throw new Error('inducción: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  // Un número con «unos» si no sale exacto con esos decimales.
  const talCual = (x, d = 2) => `${exacto(x, d) ? '' : 'unos '}${f(x, d)}`;
  const SEP = '   ·   ';

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const EP = c('o', 'ε'), FI = c('f', 'Φ'), BB = c('i', 'B'), TH = c('h', 'θ');
  const pE = t => c('o', t), pF = t => c('f', t), pB = t => c('i', t), pT = t => c('h', t);
  const dFI = ['Δ', FI];
  const EMAX = sub(EP, 'máx'), EEF = sub(EP, 'ef');
  const VP = sub(pE('V'), 'p'), VS = sub(pE('V'), 's'), NP = sub('N', 'p'), NS = sub('N', 's'), IP = sub('I', 'p'), IS = sub('I', 's');

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    flujo: [FI, ' = ', BB, ' · A · cos ', TH, ', con ', TH, ' el ángulo entre ', BB, ' y la normal'],
    notables: 'cos 37° = 0,8; cos 53° = 0,6; cos 60° = 0,5',
    cm2: '1 m² = 10 000 cm²',
    cm: '1 m = 100 cm',
    wb: '1 Wb = 1 T · m²',
    plano: 'El ángulo con la normal y el ángulo con el plano suman 90°',
    circulo: 'Área de un círculo de radio r: π · r²; π ≈ 3,14',
    faraday: ['|', EP, '| = N · |', ...dFI, '| / Δt'],
    delta: ['Δ', FI, ' = ', FI, ' final − ', FI, ' inicial'],
    ohm: ['I = |', EP, '| / R'],
    ms: '1 s = 1000 ms',
    lenz: 'La corriente inducida crea un campo contra el cambio del flujo',
    mano: 'Mano derecha: pulgar con el campo de la espira; los dedos giran como su corriente',
    signo: [EP, ' = −N · ', ...dFI, ' / Δt'],
    barra: [EP, ' = ', BB, ' · ℓ · v (barra, campo y velocidad perpendiculares)'],
    fuerzaL: ['Fuerza del campo sobre la barra con corriente: F = ', BB, ' · I · ℓ'],
    potencia: 'P = F · v; también P = ε · I',
    pico: [EMAX, ' = N · ', BB, ' · A · ω; ω = 2π · f'],
    pi: 'π ≈ 3,14',
    eficaz: [EEF, ' = ', EMAX, ' / √2; ', sub('I', 'ef'), ' = ', sub('I', 'máx'), ' / √2'],
    raiz2: '√2 ≈ 1,41',
    pIef: ['P = ', EEF, ' · ', sub('I', 'ef'), ' (potencia media en una resistencia)'],
    trafo: [VS, ' / ', VP, ' = ', NS, ' / ', NP, ' (transformador ideal, con alterna)'],
    pot: ['La potencia que entra es la que sale: ', VP, ' · ', IP, ' = ', VS, ' · ', IS],
  };
  // Nivel 3 de los ejemplos: alternativas con la correcta en la letra pedida (las letras se reparten en la unidad) y la
  // línea del resuelto que nombra cada incorrecta por su letra y dice de qué error sale.
  function examen(correcta, errores, fmt, letra) {
    const L = 'ABCDE', k = L.indexOf(letra), alts = [];
    let j = 0;
    for (let i = 0; i <= errores.length; i++) alts.push(i === k ? { valor: correcta, bien: true } : errores[j++]);
    const explica = [];
    alts.forEach((a, i) => { if (!a.bien) explica.push(...(explica.length ? ['; '] : []), neg(L[i]), ` ${a.por}`); });
    explica.push('.');
    return { alternativas: alts.map(a => fmt(a.valor)), letra: L[k], explica };
  }
  // cos y sen de academia (37° y 53° con el 3-4-5), los mismos del motor.
  const cosG = g => M.cosGrados ? M.cosGrados(g) : Math.cos(g * Math.PI / 180);
  const senG = g => M.senGrados(g);
  // Letras de las lecturas del laboratorio: las mismas de la teoría (regla 4; segunda auditoría, 23 dic: antes Φ iba verde
  // y ε carmín en las mesas). La mesa de la barra usa los colores de la idea 4 (COL4).
  const B = BB, Phi = FI, eps = EP;

  // =====================================================================================================================
  // Idea 1: flujo magnético. Una espira rectangular vista de canto en el campo vertical de un imán grande. Las espiras de
  // esta idea tienen todas el mismo fondo: su ancho dibujado sigue al área (KA unidades por m²) y su sombra en el piso,
  // la parte de la espira que queda de frente al campo, mide A · |cos θ| (flujo(B, A, θ) del motor). Se reserva: comparar
  // una espira grande inclinada con una chica de frente (Predice; FL-AREA, FL-FRENTE y FL-SEN, hipótesis).
  // =====================================================================================================================
  const AREA = 0.5, KA = 8;
  const FLE = () => Kit.piezas.flechas, EJ = () => Kit.piezas.ejes, ESP = () => Kit.piezas['fis-espira'];
  const sombraTxt = (A, th) => { const s = A * Math.abs(cosG(th)); return `sombra ${exacto(s, 3) ? '=' : '≈'} ${f(s, 3)} m²`; };
  // esps: [{ cx, A, th, rotulo?, sombra?: true | paso, paso? }]; o: { B, xs, y0, rotB }
  function canto(esps, o = {}) {
    const Bv = o.B === undefined ? 0.6 : o.B, y0 = o.y0 === undefined ? -2.8 : o.y0, alto = o.alto || 2.6;
    const xs = o.xs || [-4, -2.8, 2.8, 4];
    const flechas = xs.map((x, i) => Object.assign({ de: [x, y0], a: [x, y0 + alto + 2.2 * Bv], color: 'i', grosor: 'contorno' }, i === xs.length - 1 ? { rotulo: o.rotB || 'B' } : {}));
    const segmentos = [], angulos = [], guias = [];
    for (const e of esps) {
      const r = e.th * Math.PI / 180, cth = Math.cos(r), sth = Math.sin(r), h = KA * e.A / 2;
      segmentos.push(Object.assign({ de: [e.cx - h * cth, -h * sth], a: [e.cx + h * cth, h * sth], color: 'tinta' }, e.rotulo ? { texto: e.rotulo } : {}));
      if (e.plano) {   // solo el ángulo entre el plano de la espira y el campo (sin la normal ni θ)
        angulos.push({ en: [e.cx, 0], de: 180 + e.th, a: 270, radio: 58, color: 'tinta', texto: `${f(90 - e.th, 0)}°`, medio: h });
        guias.push({ de: [e.cx, 0], a: [e.cx, -2.6], color: 'tinta' });
        continue;
      }
      if (e.sinN) continue;
      flechas.push({ de: [e.cx, 0], a: [e.cx - 2.2 * sth, 2.2 * cth], color: 'tinta', grosor: 'contorno', rotulo: 'n' });
      if (e.th > 0) {
        angulos.push({ en: [e.cx, 0], de: 90, a: 90 + e.th, color: 'h', texto: `θ = ${f(e.th, 0)}°` });
        guias.push({ de: [e.cx, 0], a: [e.cx, 1.3], color: 'tinta' });
      }
      if (e.sombra !== undefined && e.sombra !== false && Math.abs(cth) > 1e-9) {
        segmentos.push(Object.assign({ de: [e.cx - h * Math.abs(cth), y0 - 0.6], a: [e.cx + h * Math.abs(cth), y0 - 0.6], color: 'tinta', texto: e.sombraTxt || sombraTxt(e.A, e.th) },
          typeof e.sombra === 'number' ? { paso: e.sombra } : {}));
      }
    }
    // El arco del ángulo con el plano no pasa del medio largo de la espira (lector en frío, 23 dic: con una espira corta,
    // el arco de 58 px quedaba suelto, sin tocar la raya).
    // La escala de estas figuras es de unos 32 px por unidad (la fijan las cuatro flechas de B; la prueba la compara).
    for (const a of angulos) if (a.medio !== undefined) { a.radio = Math.round(Math.max(20, Math.min(58, 0.8 * a.medio * 32))); delete a.medio; }
    return { flechas, segmentos, angulos, guias };
  }
  const flujoDib = (Bv, th, conSombra = true) => canto([{ cx: 0, A: AREA, th, sombra: conSombra }], { B: Bv });
  const flujoDe = val => val.B * AREA * Math.cos(val.th * Math.PI / 180);   // Wb, lo que lee la mesa «La espira que gira»
  const figCanto = (esps, o) => ({ pieza: 'flechas', datos: canto(esps, o), estado: {} });

  // Ejemplos de la idea 1. Cuentas rehechas aparte en induccion-electromagnetica.test.js: 0,4·0,5; 0,5·0,2·0,8; 0;
  // 0,3/0,6; 0,25·2·0,5; 0,5·0,04·0,6; 0,6·0,5·0,6; 0,2·π·0,01; 0,1/(0,8·0,25); 0,3·0,8 frente a 0,6·0,4·0,8;
  // 0,5·0,4·(1 − 0,5); 0,4·0,16·0,5; 0,8·0,06·0,8 · 50; 1,2·0,05·(0,8 − 0,6); 0,5·0,3·(1 + 1). Letras de nivel 3: E, C, B, D, A.
  const ex11 = examen(0.1, [{ valor: 0.2, por: 'es el flujo del principio, no su cambio' }, { valor: 0.3, por: 'suma los dos flujos en vez de restarlos' },
    { valor: 0, por: 'cree que sin cambio de campo no cambia el flujo' }, { valor: 0.5 * 0.4 * (1 - Math.sin(Math.PI / 3)), por: 'usa sen 60° en vez de cos 60° para el flujo final' }], x => `${talCual(x, 3)} Wb`, 'E');
  const ex12 = examen(0.032, [{ valor: 0.08, por: 'no eleva el lado al cuadrado: toma 0,4 m²' }, { valor: 0.4 * 0.16 * Math.cos(Math.PI / 6), por: 'usa 30°, el ángulo con el plano' },
    { valor: 0.064, por: 'olvida el coseno' }, { valor: 320, por: 'deja el área en centímetros cuadrados, 1600 cm², sin pasar' }], x => `${talCual(x, 3)} Wb`, 'C');
  const ex13 = examen(1.92, [{ valor: 0.0384, por: 'olvida las 50 vueltas' }, { valor: 1.44, por: 'usa cos 37° = 0,6, el de 53°' },
    { valor: 192, por: 'pasa 600 cm² a 6 m²: divide entre 100 y no entre 10 000' }, { valor: 0.0288, por: 'olvida las vueltas y cambia el coseno' }], x => `${talCual(x, 4)} Wb`, 'B');
  const ex14 = examen(0.012, [{ valor: 0.084, por: 'suma los dos flujos' }, { valor: 0.048, por: 'da solo el flujo del final' },
    { valor: 0.042, por: 'promedia los dos flujos' }, { valor: 0.06, por: 'da el flujo sin coseno, B · A, y no resta nada' }], x => `${talCual(x, 3)} Wb`, 'D');
  const ex15 = examen(0.3, [{ valor: 0, por: 'resta 0,15 − 0,15: olvida que el campo entra por la otra cara' }, { valor: 0.15, por: 'da solo el flujo de una posición' },
    { valor: 0.075, por: 'divide entre 2 el flujo de una posición: 0,15 / 2' }, { valor: 0.6, por: 'cuenta dos veces cada cara' }], x => `${talCual(x, 3)} Wb`, 'A');
  const EJEMPLOS_FLUJO = [
    { nivel: 1, titulo: 'Una espira de frente',
      enunciado: ['Una espira de 0,5 m² está de frente a un campo de ', pB('0,4 T'), ': su normal va a lo largo del campo. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, 'cos 0° = 1', D.wb],
      figura: figCanto([{ cx: 0, A: 0.5, th: 0 }], { B: 0.4 }),   // sin rótulos largos: pisaban la normal y la flecha de B
      solucion: [{ texto: 'De frente, θ = 0° y toda el área cuenta:', ecuacion: [FI, ' = 0,4 · 0,5 · 1 = ', pF('0,2 Wb')] }],
      respuesta: [FI, ' = ', pF('0,2 Wb')] },
    { nivel: 1, titulo: 'La normal a 37°',
      enunciado: ['La normal de una espira de 0,2 m² forma 37° con un campo de ', pB('0,5 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.notables],
      solucion: [{ texto: 'Se reemplaza con cos 37° = 0,8:', ecuacion: [FI, ' = 0,5 · 0,2 · 0,8 = ', pF('0,08 Wb')] }],
      respuesta: [FI, ' = ', pF('0,08 Wb')] },
    { nivel: 1, titulo: 'Una espira de canto',
      enunciado: ['Una espira de 0,3 m² está en un campo de ', pB('1,2 T'), ', con su plano a lo largo de las líneas del campo. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, 'cos 90° = 0'],
      solucion: [{ texto: 'Con el plano a lo largo del campo, la normal forma 90° con él: ninguna línea cruza la espira.', ecuacion: [FI, ' = 1,2 · 0,3 · 0 = ', pF('0')] }],
      respuesta: [FI, ' = ', pF('0 Wb')] },
    { nivel: 1, titulo: 'El campo que hace falta',
      enunciado: ['Una espira de 0,6 m², de frente al campo, tiene un flujo de ', pF('0,3 Wb'), '. ¿Cuánto mide el campo?'],
      datos: [D.flujo, 'cos 0° = 1', D.wb],
      solucion: [{ texto: 'De frente, el flujo es B por A; se despeja B:', ecuacion: [BB, ' = 0,3 / 0,6 = ', pB('0,5 T')] }],
      respuesta: [BB, ' = ', pB('0,5 T')] },
    { nivel: 1, titulo: 'La normal a 60°',
      enunciado: ['La normal de una espira de 2 m² forma 60° con un campo de ', pB('0,25 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.notables],
      solucion: [{ texto: 'Con cos 60° = 0,5, la espira le muestra al campo la mitad de su área:', ecuacion: [FI, ' = 0,25 · 2 · 0,5 = ', pF('0,25 Wb')] }],
      respuesta: [FI, ' = ', pF('0,25 Wb')] },
    { nivel: 2, titulo: 'El lado en centímetros',
      enunciado: ['Una espira cuadrada de 20 cm de lado tiene su normal a 53° de un campo de ', pB('0,5 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.notables, D.cm],
      solucion: [{ texto: 'El lado mide 0,2 m; el área es 0,2 por 0,2:', ecuacion: ['A = 0,2 · 0,2 = 0,04 m²'] },
        { texto: 'Con cos 53° = 0,6:', ecuacion: [FI, ' = 0,5 · 0,04 · 0,6 = ', pF('0,012 Wb')] }],
      respuesta: [FI, ' = ', pF('0,012 Wb')] },
    { nivel: 2, titulo: 'El ángulo con el plano',
      enunciado: ['El plano de una espira de 0,5 m² forma 37° con las líneas de un campo de ', pB('0,6 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.plano, D.notables],
      figura: figCanto([{ cx: 0, A: 0.5, th: 53, plano: true }], { B: 0.6 }),   // el dato: 37° con el plano (θ = 53° es el paso)
      solucion: [{ texto: 'El ángulo con la normal es el complemento de 37°:', ecuacion: [TH, ' = 90° − 37° = 53°'] },
        { texto: 'Con cos 53° = 0,6:', ecuacion: [FI, ' = 0,6 · 0,5 · 0,6 = ', pF('0,18 Wb')] }],
      respuesta: [FI, ' = ', pF('0,18 Wb')] },
    { nivel: 2, titulo: 'Una espira circular',
      enunciado: ['Una espira circular de 10 cm de radio está de frente a un campo de ', pB('0,2 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.circulo, D.cm],
      solucion: [{ texto: 'El radio mide 0,1 m:', ecuacion: ['A = π · 0,1² = 0,01π m²'] },
        { texto: 'De frente, cos 0° = 1:', ecuacion: [FI, ' = 0,2 · 0,01π = ', pF('0,002π Wb'), ' ≈ 0,0063 Wb'] }],
      respuesta: [FI, ' = ', pF('0,002π Wb'), ' ≈ ', pF('0,0063 Wb')] },
    { nivel: 2, titulo: 'Del flujo al ángulo',
      enunciado: ['Una espira de 0,25 m² está en un campo de ', pB('0,8 T'), ' y su flujo es ', pF('0,1 Wb'), '. ¿Qué ángulo forma su normal con el campo?'],
      datos: [D.flujo, D.notables],
      solucion: [{ texto: 'De frente, el flujo sería 0,8 · 0,25 = 0,2 Wb. Hay la mitad:', ecuacion: ['cos ', TH, ' = 0,1 / 0,2 = 0,5'] },
        { texto: 'El coseno vale 0,5 a los 60°.', ecuacion: [TH, ' = ', pT('60°')] }],
      respuesta: [TH, ' = ', pT('60°')] },
    { nivel: 2, titulo: 'Más campo o más área',
      enunciado: ['La espira P, de 0,8 m², está de frente a un campo de ', pB('0,3 T'), '. La Q, de 0,4 m², está en ', pB('0,6 T'), ' con su normal a 37°. ¿Cuál tiene más flujo?'],
      datos: [D.flujo, D.notables],
      solucion: [{ texto: 'La P, de frente:', ecuacion: [sub(FI, 'P'), ' = 0,3 · 0,8 = 0,24 Wb'] },
        { texto: 'La Q, con cos 37° = 0,8:', ecuacion: [sub(FI, 'Q'), ' = 0,6 · 0,4 · 0,8 = 0,192 Wb'] }],
      respuesta: ['La P: ', pF('0,24 Wb'), ' contra ', pF('0,192 Wb')] },
    { nivel: 3, titulo: 'El cambio al girar',
      enunciado: ['Una espira de 0,4 m² está de frente a un campo de ', pB('0,5 T'), ' y gira hasta que su normal forma 60° con el campo. ¿Cuánto cambia el flujo, en valor?'],
      datos: [D.flujo, D.notables, 'sen 60° ≈ 0,87', D.delta],
      alternativas: ex11.alternativas,
      solucion: [{ texto: 'Al principio, de frente:', ecuacion: [FI, ' = 0,5 · 0,4 · 1 = 0,2 Wb'] },
        { texto: 'Al final, con cos 60° = 0,5:', ecuacion: [FI, ' = 0,5 · 0,4 · 0,5 = 0,1 Wb'] },
        { texto: 'El cambio es 0,1 − 0,2 = −0,1 Wb: en valor, 0,1 Wb.' },
        { texto: ex11.explica }],
      respuesta: [neg(ex11.letra), ', ', pF('0,1 Wb')] },
    { nivel: 3, titulo: 'Lado de 40 cm',
      enunciado: ['El plano de una espira cuadrada de 40 cm de lado forma 30° con un campo de ', pB('0,4 T'), '. ¿Cuánto vale el flujo?'],
      datos: [D.flujo, D.plano, 'cos 60° = 0,5; cos 30° ≈ 0,87', D.cm],
      alternativas: ex12.alternativas,
      solucion: [{ texto: 'El lado mide 0,4 m:', ecuacion: ['A = 0,4 · 0,4 = 0,16 m²'] },
        { texto: 'Con el plano a 30°, la normal forma 60°:', ecuacion: [FI, ' = 0,4 · 0,16 · 0,5 = ', pF('0,032 Wb')] },
        { texto: ex12.explica }],
      respuesta: [neg(ex12.letra), ', ', pF('0,032 Wb')] },
    { nivel: 3, titulo: 'Una bobina de 50 vueltas',
      enunciado: ['Una bobina de 50 vueltas, de 600 cm² cada una, tiene su eje a 37° de un campo de ', pB('0,8 T'), '. ¿Cuánto vale el flujo de todas sus vueltas juntas?'],
      datos: [D.flujo, D.notables, D.cm2, 'Cada vuelta tiene el mismo flujo; el total es N veces el de una'],
      alternativas: ex13.alternativas,
      solucion: [{ texto: 'El área de una vuelta es 0,06 m², y el eje de la bobina es la normal de sus vueltas:', ecuacion: [FI, ' = 0,8 · 0,06 · 0,8 = 0,0384 Wb'] },
        { texto: 'Por las 50 vueltas:', ecuacion: ['N · ', FI, ' = 50 · 0,0384 = ', pF('1,92 Wb')] },
        { texto: ex13.explica }],
      respuesta: [neg(ex13.letra), ', ', pF('1,92 Wb')] },
    { nivel: 3, titulo: 'De 53° a 37°',
      enunciado: ['Una espira de 0,05 m² está en un campo de ', pB('1,2 T'), ' con su normal a 53°. La espira gira hasta 37° y el campo no cambia. ¿Cuánto cambia el flujo?'],
      datos: [D.flujo, D.notables, D.delta],
      alternativas: ex14.alternativas,
      solucion: [{ texto: 'Al principio, con cos 53° = 0,6:', ecuacion: [FI, ' = 1,2 · 0,05 · 0,6 = 0,036 Wb'] },
        { texto: 'Al final, con cos 37° = 0,8:', ecuacion: [FI, ' = 1,2 · 0,05 · 0,8 = 0,048 Wb'] },
        { texto: 'El flujo sube 0,048 − 0,036 = 0,012 Wb.' },
        { texto: ex14.explica }],
      respuesta: [neg(ex14.letra), ', ', pF('0,012 Wb')] },
    { nivel: 3, titulo: 'Media vuelta',
      enunciado: ['Una espira de 0,3 m² está de frente a un campo de ', pB('0,5 T'), '. Da media vuelta y queda otra vez de frente, pero el campo entra por su otra cara. ¿Cuánto cambia el flujo, en valor?'],
      datos: [D.flujo, 'cos 0° = 1; cos 180° = −1', D.delta],
      alternativas: ex15.alternativas,
      solucion: [{ texto: 'Con la normal fija a la espira, al principio θ = 0° y al final θ = 180°:', ecuacion: [FI, ' pasa de 0,15 Wb a −0,15 Wb'] },
        { texto: 'El cambio es −0,15 − 0,15 = −0,3 Wb: en valor, 0,3 Wb.' },
        { texto: ex15.explica }],
      respuesta: [neg(ex15.letra), ', ', pF('0,3 Wb')] },
  ];

  // Casos de «Así se resuelve» y «Ahora tú» (listas distintas para que no se repitan: regla resuelve-repite).
  function casoFlujo(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const B = r.de(resuelto ? [0.4, 0.8] : [0.2, 0.5, 0.6, 1.2]), cm = r.de(resuelto ? [400, 1500] : [200, 500, 800, 2500]), th = r.de([0, 37, 53, 60]);
      const A = cm / 10000, q = M.flujo(B, A, th), bien = q.Phi;
      const err = [B * A, q.errores.conSeno, B * cm / 100 * cosG(th)];
      return bien > 0 && lejos(bien, x => f(x, 4), ...err.filter(x => x > 0)) && err.every(x => x > 0) && { tipo, B, cm, A, th, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const B = r.de(resuelto ? [0.5, 1] : [0.2, 0.4, 0.6, 0.8]), A = r.de(resuelto ? [0.2, 0.5] : [0.1, 0.25, 0.4, 2]), al = r.de([30, 37, 53]);
      const q = M.flujoPlano(B, A, al), bien = q.Phi, err = [q.errores.conCoseno, B * A, B / A * cosG(q.theta)];
      return lejos(bien, x => f(x, 4), ...err) && { tipo, B, A, al, th: q.theta, bien, err };
    });
    return elegir(() => {
      const B = r.de(resuelto ? [0.5, 0.8] : [0.2, 0.4, 0.6, 1]), A = r.de(resuelto ? [0.4, 0.5] : [0.1, 0.2, 0.25, 2]);
      const [t0, t1] = r.de([[0, 60], [0, 53], [37, 90], [0, 90], [53, 0], [60, 0]]);
      const p0 = M.flujo(B, A, t0).Phi, p1 = M.flujo(B, A, t1).Phi, bien = Math.abs(p1 - p0);
      const err = [Math.max(Math.abs(p0), Math.abs(p1)), Math.abs(p0) + Math.abs(p1), B * A * Math.abs(senG(t1) - senG(t0))];
      return bien > 0 && lejos(bien, x => f(x, 4), ...err) && { tipo, B, A, t0, t1, p0, p1, bien, err };
    });
  }
  const wb = x => `${f(x, 4)} Wb`;
  const datosFlujo = q => (q.tipo === 0 ? [D.flujo, D.notables, D.cm2] : q.tipo === 1 ? [D.flujo, D.plano, D.notables] : [D.flujo, D.notables, D.delta]);
  function textoFlujo(q) {
    if (q.tipo === 0) return [`Una espira de ${f(q.cm, 0)} cm² tiene su normal a ${q.th}° de un campo de `, pB(`${f(q.B)} T`), '. ¿Cuánto vale el flujo?'];
    if (q.tipo === 1) return [`El plano de una espira de ${f(q.A)} m² forma ${q.al}° con las líneas de un campo de `, pB(`${f(q.B)} T`), '. ¿Cuánto vale el flujo?'];
    const ini = q.t0 === 0 ? ', de frente: su normal va a lo largo del campo' : `, con su normal a ${q.t0}° del campo`;
    const fin = q.t1 === 0 ? 'Gira hasta quedar de frente.' : q.t1 === 90 ? 'Gira hasta quedar de canto, con su normal a 90°.' : `Gira hasta que su normal forma ${q.t1}°.`;
    return [`Una espira de ${f(q.A)} m² está en un campo de `, pB(`${f(q.B)} T`), `${ini}. ${fin} ¿Cuánto cambia el flujo, en valor?`];
  }
  // La figura va a escala (ancho = KA · A, flechas de B de largo 2,2 · B) solo si el área cabe; si no, no hay figura. En el
  // tipo 1 marca el ángulo con el plano, el dato del enunciado (no la θ, que es un paso de la cuenta).
  const figFlujo = (q, conSombra) => (q.tipo === 2 || q.A < 0.2 || q.A > 0.6 ? undefined
    : { pieza: 'flechas', datos: canto([{ cx: 0, A: q.A, th: q.th, plano: q.tipo === 1 && !conSombra, sombra: conSombra ? true : undefined }], { B: q.B }), estado: {} });

  const flujo = {
    id: 'flujo',
    titulo: 'Flujo magnético',
    pregunta: '¿Cuánto campo atraviesa una espira inclinada?',
    temas: ['Flujo magnético'],
    pieza: 'flechas',
    aprendizaje: 'El flujo es B por el área que la espira le muestra al campo, A cos θ, con θ medido desde la normal.',
    actividad: 'Girar una espira dentro de un campo y mirar la sombra que deja.',
    lee: {
      tarjetas: [
        { titulo: 'Una espira en el campo', texto: ['Una espira es una vuelta de alambre cerrada. Aquí la ves de canto, como una raya, en un campo magnético parejo, como el que hay entre los polos de un imán grande (el imán queda fuera del dibujo). Las flechas turquesa son las líneas de ese campo, B: todas paralelas e iguales.'],
          dibujo: { pieza: 'flechas', datos: canto([{ cx: 0, A: AREA, th: 0, sinN: true }], { B: 0.6 }), estado: {} } },
        { titulo: 'La normal', texto: ['La normal de la espira, n, es una flecha perpendicular a ella, como un lápiz parado sobre una tapa. Si la espira se inclina, su normal se inclina con ella. El ángulo θ se mide entre el campo B y la normal, no entre B y la espira.'],
          dibujo: { pieza: 'flechas', datos: canto([{ cx: 0, A: AREA, th: 30 }], { B: 0.6 }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: ['Debajo de la espira aparece su sombra: lo que la espira le muestra al campo. Gira la espira, cambia el campo y lee el flujo Φ, que se mide en webers (Wb).'] },
      ],
    },
    ejemplos: EJEMPLOS_FLUJO,
    juega: {
      consigna: 'Una espira de 0,5 m², vista de canto, está en un campo magnético parejo. Gírala y cambia el campo.',
      mision: {
        texto: 'Haz que ninguna línea del campo cruce la espira, sin apagar el campo.',
        logrado: val => Math.abs(val.th - 90) < 0.5,
        bien: 'Listo: de canto, la sombra desaparece y el flujo es cero, aunque B siga ahí.',
        pista: 'Mira la sombra de abajo: tiene que quedar en nada.',
      },
      voz: 'Mira la sombra, no la espira.',
      leyenda: [
        { s: BB, t: 'campo magnético, en teslas (T)' },
        { s: 'n', t: 'normal: perpendicular a la espira' },
        { s: TH, t: 'ángulo entre B y la normal' },
        { s: 'sombra', t: 'lo que la espira le muestra al campo' },
        { s: FI, t: 'flujo magnético, en webers (Wb)' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Campo, B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.6, unidad: 'T', decimales: 1 },
        { id: 'th', etiqueta: 'Ángulo, θ', color: 'c-h', min: 0, max: 90, paso: 15, inicio: 30, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: flujoDib(val.B, val.th), estado: { paso: 0 } }),
      lectura: val => { const x = flujoDe(val); return [FI, ' = ', BB, ` · sombra ${exacto(x, 3) ? '=' : '≈'} ${f(x, 3)}\u00a0Wb`]; },
      minimo: 3,
      // Gira la espira tomando la punta de su normal; estira las flechas de B tomando la de la izquierda.
      arrastres: [
        { id: 'normal', etiqueta: 'punta de la normal n (ángulo θ)',
          donde: val => { const g = FLE().geometria(flujoDib(val.B, val.th)), r = val.th * Math.PI / 180; return { x: g.X(-2.2 * Math.sin(r)), y: g.Y(2.2 * Math.cos(r)) }; },
          mover: (pt, val) => { const g = FLE().geometria(flujoDib(val.B, val.th)); return { th: Math.atan2(-g.Xi(pt.x), g.Yi(pt.y)) * 180 / Math.PI }; } },
        { id: 'campo', etiqueta: 'punta de una flecha de B', color: 'c-i',
          donde: val => { const g = FLE().geometria(flujoDib(val.B, val.th)); return { x: g.X(-3.2), y: g.Y(-0.2 + 2.2 * val.B) }; },
          mover: (pt, val) => { const g = FLE().geometria(flujoDib(val.B, val.th)); return { B: (g.Yi(pt.y) + 0.2) / 2.2 }; } },
      ],
    },
    predice: {
      pregunta: 'Una espira está en un campo parejo. Su plano forma 30° con las líneas del campo: está casi parada a lo largo de ellas. Comparado con la misma espira de frente al campo, ¿cuánto flujo tiene?',
      datos: ['cos 30° ≈ 0,87; cos 60° = 0,5', 'De frente, la normal va a lo largo del campo'],
      opciones: [
        { id: 'c', texto: 'La mitad del flujo de frente', correcta: true },
        { id: 'plano', texto: 'Unas 0,87 veces, casi todo el flujo', error: 'IM-07',
          siFuera: 'Eso usa cos 30°, pero 30° es el ángulo con el plano de la espira. La fórmula pide el ángulo con la normal, que es 60°.' },
        { id: 'igual', texto: 'El mismo: el campo no cambió', error: 'IM-08',
          siFuera: 'Es cierto que el campo es el mismo. Pero la espira casi parada le muestra menos área, y el flujo es el campo por esa área.' },
        { id: 'cero', texto: 'Nada: no está de frente', error: 'FL-FRENTE',
          siFuera: 'Para tener flujo no hace falta estar de frente. Solo de canto, con el plano a lo largo del campo, el flujo es cero; a 30° todavía queda sombra.' },
      ],
      dibujo: figCanto([{ cx: 0, A: AREA, th: 60, plano: true }], { B: 0.6, rotB: 'B' }),
      revelar: figCanto([{ cx: 0, A: AREA, th: 60, sombra: true, sombraTxt: 'sombra: la mitad de la espira' }], { B: 0.6, rotB: 'B' }),   // la Predice no da el área
      coincide: 'Coincide: la normal forma 60° con el campo, y la sombra mide la mitad de la espira.',
    },
    mira: {
      haz: ['Mira lo que le muestra al campo', 'Mide la sombra', 'Ponla de canto', 'Compara con otra espira'],
      pieza: 'flechas',
      datos: canto([{ cx: 0, A: AREA, th: 60, sombra: 2 }], { B: 0.6 }),
      pasos: [
        { estado: { paso: 0 }, texto: 'La normal n es perpendicular a la espira. Si el plano forma 30° con el campo, la normal forma el complemento.', ecuacion: [TH, ' = 90° − 30° = 60°'] },
        { estado: { paso: 1 }, texto: 'El campo solo cruza la sombra de la espira, lo que le muestra al campo: A cos θ.', ecuacion: ['A cos ', TH, ' = A · cos 60° = A · 0,5'] },
        { estado: { paso: 2 }, texto: 'La sombra mide la mitad del área. El flujo es el campo por la sombra: la mitad del que tendría de frente.', ecuacion: [FI, ' = ', BB, ' · A · 0,5'] },
        { estado: { paso: 2 }, texto: 'Si la espira queda de canto, la normal forma 90° y la sombra es una raya: el flujo es cero aunque el campo siga.', ecuacion: [FI, ' = ', BB, ' · A · cos 90° = 0'] },
        { estado: { paso: 2 }, texto: 'Por eso una espira grande e inclinada puede tener el mismo flujo que una chica de frente: cuenta la sombra, no el tamaño.' },
      ],
    },
    regla: {
      texto: 'El flujo magnético Φ mide cuánto campo atraviesa una espira: es el campo por el área que la espira le muestra, A cos θ. Se mide en webers: 1 Wb = 1 T · m².',
      ecuacion: [FI, ' = ', BB, ' · ', { llave: ['A cos ', TH], nota: 'la sombra', color: 'c-h' }],
      condicion: 'el campo es parejo sobre toda la espira, y θ es el ángulo entre el campo y la normal; si te dan el ángulo con el plano, usa su complemento.',
      voz: 'Lo que cuenta es la sombra, no el tamaño de la espira.',
    },
    mundo: {
      hecho: 'El cargador inalámbrico necesita el celular bien puesto',
      parrafos: [
        'Un cargador inalámbrico tiene una bobina plana por dentro, y el celular tiene otra pegada a su tapa. La bobina del cargador hace un campo que cruza la bobina del celular, y así le pasa energía sin cables. El estándar Qi permite usar un imán para que el celular quede bien centrado.',
        ['Si el celular queda corrido, menos campo del cargador cruza su bobina; si queda ladeado, además, su bobina le muestra al campo menos área. En los dos casos, el flujo que recibe baja:',
          { linea: [FI, ' = ', BB, ' · A · cos ', TH] },
          'Con menos flujo llega menos energía, y la carga rinde menos.'],
      ],
      pregunta: {
        texto: 'La bobina de un celular recibe 2 × 10⁻⁵ Wb cuando está de frente. Si el celular queda ladeado, con la normal a 37°, ¿qué flujo recibe?',
        opciones: [
          { id: 'c', texto: '1,6 × 10⁻⁵ Wb', correcta: true },
          { id: 'seno', texto: '1,2 × 10⁻⁵ Wb', error: 'FL-SEN', siFuera: 'Multiplicar por un número menor que 1 está bien, pero 37° es el ángulo con la normal: va cos 37° = 0,8, no sen 37° = 0,6.' },
          { id: 'igual', texto: '2 × 10⁻⁵ Wb: el campo es el mismo', error: 'IM-08', siFuera: 'Es cierto que el campo del cargador no cambió. Pero la bobina ladeada le muestra menos área, y el flujo es el campo por esa área.' },
        ],
        porque: 'El flujo de frente se multiplica por cos 37° = 0,8: la bobina ladeada le muestra al campo el 80 % de su área.',
      },
      fuente: 'X. Lu y otros, arXiv:1410.8635: el rendimiento depende de la alineación de las bobinas; Qi usa un imán para alinearlas.',
    },
    resuelve: {
      pieza: 'flechas',
      generar(sm) {
        const r = azar(sm + 900), q = casoFlujo(sm % 3, r, true);
        const pasos = q.tipo === 0 ? [
          { tipo: 'pide', texto: ['Piden el flujo ', FI, ' que atraviesa la espira.'] },
          { tipo: 'datos', texto: `Campo de ${f(q.B)} T; área de ${f(q.cm, 0)} cm², que son ${f(q.A, 4)} m²; normal a ${q.th}° del campo.` },
          { tipo: 'regla', texto: 'El flujo es el campo por la sombra de la espira, con el ángulo medido desde la normal.', ecuacion: [FI, ' = ', BB, ' · A · cos ', TH] },
          { tipo: 'cuentas', texto: `Con cos ${q.th}° = ${f(cosG(q.th), 1)}:`, ecuacion: [FI, ` = ${f(q.B)} · ${f(q.A, 4)} · ${f(cosG(q.th), 1)} = `, pF(wb(q.bien))] },
          { tipo: 'sentido', texto: 'El área va en metros cuadrados: con los centímetros cuadrados tal cual, el flujo saldría diez mil veces mayor.' },
        ] : q.tipo === 1 ? [
          { tipo: 'pide', texto: ['Piden el flujo ', FI, '.'] },
          { tipo: 'datos', texto: `Campo de ${f(q.B)} T, área de ${f(q.A)} m², y ${q.al}° entre el campo y el plano de la espira.` },
          { tipo: 'regla', texto: 'La fórmula usa el ángulo con la normal, que es el complemento del ángulo con el plano.', ecuacion: [TH, ` = 90° − ${q.al}° = ${q.th}°`] },
          { tipo: 'cuentas', texto: `Con cos ${q.th}° = ${f(cosG(q.th), 1)}:`, ecuacion: [FI, ` = ${f(q.B)} · ${f(q.A)} · ${f(cosG(q.th), 1)} = `, pF(wb(q.bien))] },
          { tipo: 'sentido', texto: `Con cos ${q.al}° el flujo saldría ${wb(q.err[0])}: ese error toma el ángulo con el plano como si fuera el de la normal.` },
        ] : [
          { tipo: 'pide', texto: ['Piden cuánto cambia el flujo ', FI, ', en valor.'] },
          { tipo: 'datos', texto: `Campo de ${f(q.B)} T y área de ${f(q.A)} m²; la normal pasa de ${q.t0}° a ${q.t1}°.` },
          { tipo: 'regla', texto: 'Se calcula el flujo de cada posición y se resta: final menos inicial.', ecuacion: ['Δ', FI, ' = ', FI, ' final − ', FI, ' inicial'] },
          { tipo: 'cuentas', texto: `Al principio ${wb(q.p0)}; al final ${wb(q.p1)}.`, ecuacion: ['|Δ', FI, `| = |${f(q.p1, 4)} − ${f(q.p0, 4)}| = `, pF(wb(q.bien))] },
          { tipo: 'sentido', texto: 'El campo no cambió y aun así el flujo cambió: cambió el área que la espira le muestra.' },
        ];
        return { enunciado: textoFlujo(q), datos: datosFlujo(q), dibujo: figFlujo(q, false), pasos, respuesta: [q.tipo === 2 ? '|Δ' : '', FI, q.tipo === 2 ? '| = ' : ' = ', pF(wb(q.bien))] };
      },
    },
    ahoraTu: {
      pieza: 'flechas',
      generar(sm) {
        const r = azar(sm), q = casoFlujo((sm + 1) % 3, r, false);
        let ds;
        if (q.tipo === 0) ds = [
          { id: 'sin-cos', valor: q.err[0], error: 'FL-SIN-COS', siFuera: t => `Pasar el área a metros cuadrados está bien, pero la espira no está de frente: falta cos ${q.th}°. Sin él sale ${t}.` },
          { id: 'seno', valor: q.err[1], error: 'FL-SEN', siFuera: t => `Multiplicar el campo por el área está bien, pero con la normal va el coseno, no el seno. Con el seno sale ${t}.` },
          { id: 'cm2', valor: q.err[2], error: 'FL-CM2', siFuera: t => `Usar el coseno está bien, pero ${f(q.cm, 0)} cm² son ${f(q.A, 4)} m²: se divide entre 10 000, no entre 100. Así sale ${t}.` },
        ];
        else if (q.tipo === 1) ds = [
          { id: 'plano', valor: q.err[0], error: 'IM-07', siFuera: t => `Usar el coseno está bien, pero ${q.al}° es el ángulo con el plano; con la normal son ${q.th}°. Con cos ${q.al}° sale ${t}.` },
          { id: 'sin-cos', valor: q.err[1], error: 'FL-SIN-COS', siFuera: t => `Multiplicar el campo por el área está bien, pero la espira está inclinada: falta el coseno. Sin él sale ${t}.` },
          { id: 'divide', valor: q.err[2], error: 'FA-POR', siFuera: t => `Usar el ángulo con la normal está bien, pero el flujo multiplica el campo por el área. Dividiendo sale ${t}.` },
        ];
        else ds = [
          { id: 'uno', valor: q.err[0], error: 'FL-UNO', siFuera: t => `Calcular un flujo está bien, pero piden su cambio: hay que restar el flujo final menos el inicial. Con uno solo sale ${t}.` },
          { id: 'suma', valor: q.err[1], error: 'FL-SUMA', siFuera: t => `Calcular los dos flujos está bien, pero el cambio sale de restarlos, no de sumarlos. Sumados dan ${t}.` },
          { id: 'seno', valor: q.err[2], error: 'IM-07', siFuera: t => `Restar los dos flujos está bien, pero con el ángulo de la normal va el coseno, no el seno. Con senos sale ${t}.` },
        ];
        return {
          pregunta: textoFlujo(q), datos: datosFlujo(q), dibujo: figFlujo(q, false),
          opciones: opciones(q.bien, ds, wb),
          solucion: q.tipo === 2
            ? { texto: `El flujo pasa de ${wb(q.p0)} a ${wb(q.p1)}; se restan:`, ecuacion: ['|Δ', FI, `| = |${f(q.p1, 4)} − ${f(q.p0, 4)}| = `, pF(wb(q.bien))] }
            : { texto: q.tipo === 1 ? `La normal forma 90° − ${q.al}° = ${q.th}° con el campo:` : `Con ${f(q.A, 4)} m² y cos ${q.th}° = ${f(cosG(q.th), 1)}:`,
              ecuacion: [FI, ` = ${f(q.B)} · ${f(q.A, 4)} · ${f(cosG(q.th), 1)} = `, pF(wb(q.bien))], dibujo: figFlujo(q, true) },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: ley de Faraday, en valor (el signo va con Lenz, idea 3). Juego: la gráfica Φ–t de una bobina de 50 vueltas;
  // sobre cada tramo, su fem |ε| = N · |ΔΦ| / Δt (la pendiente, no la altura). Se reserva: comparar un flujo chico que
  // cambia rápido con uno grande que cambia lento (Predice; MG10 e IM-15, IM-09 de la investigación).
  // =====================================================================================================================
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-iman', datos, estado });
  const NV = 50;
  const femSube = (F1, ts) => M.faraday(NV, 0, F1, ts).femModulo;      // V: el flujo sube de 0 a F1 en ts
  const femBaja = F1 => M.faraday(NV, F1, 0, 0.4).femModulo;           // V: el flujo cae a cero en 0,4 s
  // claro (la teoría, 23 dic, lector en frío): el eje llega a 1,2 Wb y cada rótulo sale de encima de su tramo y del
  // círculo que se arrastra. La mesa «Subidas de flujo» usa el mismo dibujo.
  function faradayDib(F1, ts, rot = true, desde = {}, claro = false) {
    const e1 = femSube(F1, ts), e3 = femBaja(F1), T3 = 1.2;
    // «=» solo si el valor es exacto; redondeado, «≈» (16,7 V no se escribe «= 17 V»).
    const femRot = e => `|ε| ${!claro || Math.abs(e - Math.round(e)) < 1e-9 ? "=" : "≈"} ${f(e, 0)} V`;   // la mesa queda como estaba
    // Con un flujo bajo (0,2 Wb), el rótulo de la subida iría sobre el eje t: va a la derecha, entre la línea y el eje.
    const dv = claro ? [F1 < 0.3 ? [16, 6] : [12, 18], [-4, -10], [10, -10]] : [];
    return {
      x: { min: 0, max: 2, paso: 0.4, nombre: 't', unidad: 's', decimales: 1 },
      y: { min: 0, max: claro ? 1.2 : 1.4, paso: 0.2, cada: 2, nombre: 'Φ', unidad: 'Wb', decimales: 1, color: 'f' },
      curvas: [
        { puntos: [[0, 0], [ts, F1]], color: 'f', desde: desde.a },
        { puntos: [[ts, F1], [T3, F1]], color: 'f', desde: desde.b },
        { puntos: [[T3, F1], [T3 + 0.4, 0], [2, 0]], color: 'f', desde: desde.c },
      ],
      // La fem de cada tramo va en naranja (su color), pegada al tramo: es la pendiente, no la altura.
      puntos: rot ? [
        { x: ts / 2, y: F1 / 2, color: 'o', rotulo: femRot(e1), desde: desde.a, desvio: dv[0] },
        { x: claro ? T3 - 0.15 : (ts + T3) / 2, y: F1, color: 'o', rotulo: '|ε| = 0', desde: desde.b, desvio: dv[1] },
        { x: claro ? T3 + 0.2 : T3 + 0.3, y: claro ? F1 / 2 : F1 / 4, color: 'o', rotulo: femRot(e3), desde: desde.c, desvio: dv[2] },
      ].map(p => (p.desvio ? p : (delete p.desvio, p))) : [],
    };
  }
  // El reloj recorre la gráfica en cámara lenta; el punto dice el flujo y la fem del tramo donde está.
  const PHI_T = (F1, ts, tt) => (tt <= ts ? F1 * tt / ts : tt <= 1.2 ? F1 : tt <= 1.6 ? F1 * (1.6 - tt) / 0.4 : 0);
  const FEM_T = (F1, ts, tt) => (tt < ts ? femSube(F1, ts) : tt <= 1.2 ? 0 : tt < 1.6 ? femBaja(F1) : 0);
  const faradayVivo = (F1, ts, tt, claro = false) => { const d = faradayDib(F1, ts, true, {}, claro); d.puntos = d.puntos.concat([{ x: tt, y: PHI_T(F1, ts, tt), color: 'f', guias: true }]); return d; };
  // La mesa «Subidas de flujo» lleva el mismo dibujo claro que el juego (segunda auditoría, 23 dic): con el de antes,
  // los rótulos de la subida y de la bajada se pisaban entre sí y con el círculo del arrastre.
  const faradayMesa = {
    dibujo: val => ({ datos: faradayVivo(val.F1, val.ts, val.t, true), estado: {} }),
    arrastres: [{ id: 'esquina', etiqueta: 'esquina del tramo que sube', color: 'c-f',
      donde: val => { const g = EJ().geometria(faradayDib(val.F1, val.ts, true, {}, true)); return { x: g.X(val.ts), y: g.Y(val.F1) }; },
      mover: (pt, val) => { const g = EJ().geometria(faradayDib(val.F1, val.ts, true, {}, true)); return { F1: g.Yi(pt.y), ts: g.Xi(pt.x) }; } }],
  };

  // Objetos de la idea en la mesa de fis-iman (cm): una bobina con un voltímetro y un imán que se acerca.
  const V_BOB = { x0: -10, x1: 10, y0: -7, y1: 6 };
  const voltimetro = (x, y, t = 'V') => ({ circulos: [{ c: [x, y], r: 1.3, color: 'tinta', grosor: 2, relleno: 'card' }], textos: [{ x, y: y - 0.45, t, ancla: 'middle', peso: 700 }] });
  function bobinaFig(o = {}) {
    const bx = o.bx === undefined ? 3 : o.bx, vm = voltimetro(bx, -5, o.lee || 'V');
    const d = {
      vista: V_BOB,
      bobinas: [{ x: bx, y: 1, largo: 6, alto: 4.4, vueltas: 9 }],
      lineas: [{ puntos: [[bx - 3, -1.2], [bx - 3, -5], [bx - 1.3, -5]], color: 'tinta', grosor: 2 }, { puntos: [[bx + 3, -1.2], [bx + 3, -5], [bx + 1.3, -5]], color: 'tinta', grosor: 2 }],
      circulos: vm.circulos, textos: vm.textos.concat(o.textos || []),
    };
    if (o.iman !== false) d.imanes = [{ x: o.ix === undefined ? -6 : o.ix, y: 1, largo: 5, alto: 1.8, norte: 'der' }];
    if (o.v) d.flechas = [{ de: [(o.ix === undefined ? -6 : o.ix) - 1.5, 3.4], ang: 0, largo: 3, color: 'tinta', texto: 'v' }];
    if (o.alt) d.alt = o.alt;
    return FIG(d);
  }
  // Dos bobinas iguales, A y B, para la Predice (sin números en el dibujo: los da el enunciado).
  const dosBobinas = () => FIG({ vista: { x0: -10, x1: 10, y0: -6, y1: 5 },
    bobinas: [{ x: -5, y: 1, largo: 6, alto: 4, vueltas: 9 }, { x: 5, y: 1, largo: 6, alto: 4, vueltas: 9 }],
    textos: [{ x: -5, y: -2.6, t: 'bobina A', ancla: 'middle', peso: 700 }, { x: 5, y: -2.6, t: 'bobina B', ancla: 'middle', peso: 700 }],
    alt: 'Dos bobinas iguales, A a la izquierda y B a la derecha.' });
  const ejesAB = (rot, desde = {}) => ({
    x: { min: 0, max: 1, paso: 0.2, nombre: 't', unidad: 's', decimales: 1 },
    y: { min: 0, max: 1.4, paso: 0.2, cada: 2, nombre: 'Φ', unidad: 'Wb', decimales: 1, color: 'f' },
    curvas: [
      { puntos: [[0, 0.1], [0.1, 0.3]], color: 'f', rotulo: 'A', en: [0.1, 0.3], desde: desde.a },
      { puntos: [[0, 0.8], [1, 1.2]], color: 'f', rotulo: 'B', en: [0.9, 1.16], desde: desde.b },
    ],
    puntos: rot ? [
      { x: 0.1, y: 0.3, color: 'o', rotulo: '|ε| = 200 V', desde: desde.a, desvio: [14, 16] },
      { x: 0.55, y: 1.02, color: 'o', rotulo: '|ε| = 40 V', desde: desde.b, desvio: [6, 24] },
    ] : [],
  });

  // Ejemplos de la idea 2, con las cuentas rehechas aparte en la prueba. Letras de nivel 3: C, A, E, B, D.
  const ex21 = examen(60, [{ valor: 0.2, por: 'olvida las 300 vueltas' }, { valor: 240, por: 'usa el flujo final, 0,4 Wb, en vez del cambio' },
    { valor: 15, por: 'multiplica por el tiempo en vez de dividir' }, { valor: 420, por: 'suma los dos flujos' }], x => `${talCual(x, 2)} V`, 'C');
  const ex22 = examen(2, [{ valor: 0.02, por: 'olvida las 100 vueltas' }, { valor: 3, por: 'usa el campo final, sin restar' },
    { valor: 200, por: 'multiplica la fem por la resistencia' }, { valor: 20, por: 'da la fem como si fuera la corriente' }], x => `${talCual(x, 2)} A`, 'A');
  const ex23 = examen(0.5, [{ valor: 0.0005, por: 'deja los 10 ms como si fueran 10 s' }, { valor: 0.05, por: 'olvida las 10 vueltas' },
    { valor: 5, por: 'pasa 10 ms a 0,001 s' }, { valor: 0.05 * 0.1, por: 'pasa 10 ms a 1 s' }], x => `${talCual(x, 4)} V`, 'E');
  const ex24 = examen(0.1, [{ valor: 0.002, por: 'olvida las 50 vueltas' }, { valor: 10, por: 'invierte la división: la fem entre N · ΔΦ' },
    { valor: 0.125, por: 'usa el flujo final, 0,5 Wb, en vez del cambio' }, { valor: 0.15, por: 'suma los dos flujos' }], x => `${talCual(x, 3)} s`, 'B');
  const ex25 = examen(6, [{ valor: 2, por: 'usa el flujo final, 0,2 Wb' }, { valor: 0.06, por: 'olvida las 100 vueltas' },
    { valor: 8, por: 'usa el flujo inicial, 0,8 Wb' }, { valor: 150, por: 'multiplica la fem por la resistencia' }], x => `${talCual(x, 2)} A`, 'D');
  const EJEMPLOS_FARADAY = [
    { nivel: 1, titulo: 'Fem media',
      enunciado: ['En una bobina de 100 vueltas, el flujo de cada vuelta sube ', pF('0,2 Wb'), ' en 0,5 s. ¿Qué fem media se induce?'],
      datos: [D.faraday],
      solucion: [{ texto: 'Se reemplaza en la ley de Faraday:', ecuacion: ['|', EP, '| = 100 · 0,2 / 0,5 = ', pE('40 V')] }],
      respuesta: ['|', EP, '| = ', pE('40 V')] },
    { nivel: 1, titulo: 'Rápido',
      enunciado: ['En una bobina de 50 vueltas, el flujo pasa de ', pF('0,1 Wb'), ' a ', pF('0,4 Wb'), ' en 0,1 s. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.delta],
      solucion: [{ texto: 'El flujo cambia 0,4 − 0,1 = 0,3 Wb:', ecuacion: ['|', EP, '| = 50 · 0,3 / 0,1 = ', pE('150 V')] }],
      respuesta: ['|', EP, '| = ', pE('150 V')] },
    { nivel: 1, titulo: 'Flujo quieto',
      enunciado: ['Un imán quieto deja un flujo de ', pF('0,5 Wb'), ' en cada vuelta de una bobina de 200 vueltas durante 3 s. ¿Qué fem se induce?'],
      datos: [D.faraday, D.delta],
      solucion: [{ texto: 'El flujo es grande, pero no cambia: ΔΦ = 0.', ecuacion: ['|', EP, '| = 200 · 0 / 3 = ', pE('0')] }],
      respuesta: ['|', EP, '| = ', pE('0 V')] },
    { nivel: 1, titulo: 'Y la corriente',
      enunciado: ['Una bobina de 200 vueltas y 8 Ω de resistencia ve subir su flujo ', pF('0,05 Wb'), ' en 0,25 s. ¿Qué corriente circula?'],
      datos: [D.faraday, D.ohm],
      solucion: [{ texto: 'Primero la fem:', ecuacion: ['|', EP, '| = 200 · 0,05 / 0,25 = 40 V'] },
        { texto: 'Después la corriente:', ecuacion: ['I = 40 / 8 = ', neg('5 A')] }],
      respuesta: ['I = ', neg('5 A')] },
    { nivel: 1, titulo: 'Lento',
      enunciado: ['En una bobina de 20 vueltas, el flujo baja de ', pF('0,4 Wb'), ' a cero en 2 s. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.delta],
      solucion: [{ texto: 'El flujo cambia 0,4 Wb, en valor:', ecuacion: ['|', EP, '| = 20 · 0,4 / 2 = ', pE('4 V')] }],
      respuesta: ['|', EP, '| = ', pE('4 V')] },
    { nivel: 2, titulo: 'Campo que crece',
      enunciado: ['Una bobina de 400 vueltas, de 0,02 m² cada una, está de frente a un campo que sube de ', pB('0,1 T'), ' a ', pB('0,5 T'), ' en 0,2 s. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.flujo],
      solucion: [{ texto: 'De frente, el flujo de cada vuelta es B · A. Cambia:', ecuacion: ['Δ', FI, ' = (0,5 − 0,1) · 0,02 = 0,008 Wb'] },
        { texto: 'Con las 400 vueltas:', ecuacion: ['|', EP, '| = 400 · 0,008 / 0,2 = ', pE('16 V')] }],
      respuesta: ['|', EP, '| = ', pE('16 V')] },
    { nivel: 2, titulo: 'En milisegundos',
      enunciado: ['En una bobina de 100 vueltas, el flujo pasa de ', pF('0,2 Wb'), ' a ', pF('0,6 Wb'), ' en 50 ms. Su resistencia es 40 Ω. ¿Qué corriente circula?'],
      datos: [D.faraday, D.ohm, D.ms],
      solucion: [{ texto: 'El tiempo es 0,05 s y el flujo cambia 0,4 Wb:', ecuacion: ['|', EP, '| = 100 · 0,4 / 0,05 = 800 V'] },
        { texto: 'La corriente:', ecuacion: ['I = 800 / 40 = ', neg('20 A')] }],
      respuesta: ['I = ', neg('20 A')] },
    { nivel: 2, titulo: 'Campo que se apaga',
      enunciado: ['Una bobina de 50 vueltas, de 300 cm², tiene su eje a 37° de un campo de ', pB('0,8 T'), '. El campo se apaga en 0,02 s. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.flujo, D.notables, D.cm2],
      solucion: [{ texto: 'El área es 0,03 m². El flujo de cada vuelta, con cos 37° = 0,8:', ecuacion: [FI, ' = 0,8 · 0,03 · 0,8 = 0,0192 Wb'] },
        { texto: 'Ese flujo se va a cero en 0,02 s:', ecuacion: ['|', EP, '| = 50 · 0,0192 / 0,02 = ', pE('48 V')] }],
      respuesta: ['|', EP, '| = ', pE('48 V')] },
    { nivel: 2, titulo: 'El mismo cambio, otro ritmo',
      enunciado: ['Una bobina de 150 vueltas induce ', pE('100 V'), ' cuando su flujo sube 0,4 Wb. Si el mismo cambio tardara el triple, ¿qué fem induciría?'],
      datos: [D.faraday],
      solucion: [{ texto: 'Con 100 V, el cambio tardó:', ecuacion: ['Δt = 150 · 0,4 / 100 = 0,6 s'] },
        { texto: 'El triple son 1,8 s:', ecuacion: ['|', EP, '| = 150 · 0,4 / 1,8 ≈ ', pE('33,3 V')] }],
      respuesta: ['|', EP, '| ≈ ', pE('33,3 V'), ', la tercera parte'] },
    { nivel: 2, titulo: 'Dos bobinas',
      enunciado: ['En la bobina P, de 100 vueltas, el flujo sube 0,3 Wb en 0,5 s. En la Q, de 200 vueltas, sube 0,1 Wb en 0,2 s. ¿Cuál induce más fem?'],
      datos: [D.faraday],
      solucion: [{ texto: 'La P:', ecuacion: [sub(EP, 'P'), ' = 100 · 0,3 / 0,5 = 60 V'] },
        { texto: 'La Q:', ecuacion: [sub(EP, 'Q'), ' = 200 · 0,1 / 0,2 = 100 V'] }],
      respuesta: ['La Q: ', pE('100 V'), ' contra ', pE('60 V')] },
    { nivel: 3, titulo: 'Trescientas vueltas',
      enunciado: ['En una bobina de 300 vueltas, el flujo de cada vuelta pasa de ', pF('0,3 Wb'), ' a ', pF('0,4 Wb'), ' en 0,5 s. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.delta],
      alternativas: ex21.alternativas,
      solucion: [{ texto: 'El flujo cambia 0,4 − 0,3 = 0,1 Wb:', ecuacion: ['|', EP, '| = 300 · 0,1 / 0,5 = ', pE('60 V')] },
        { texto: ex21.explica }],
      respuesta: [neg(ex21.letra), ', ', pE('60 V')] },
    { nivel: 3, titulo: 'La corriente de una bobina',
      enunciado: ['Una bobina de 100 vueltas, de 200 cm², está de frente a un campo que sube de ', pB('0,2 T'), ' a ', pB('0,6 T'), ' en 0,04 s. Su resistencia es 10 Ω. ¿Qué corriente circula?'],
      datos: [D.faraday, D.flujo, D.ohm, D.cm2],
      alternativas: ex22.alternativas,
      solucion: [{ texto: 'El área es 0,02 m²; el flujo de cada vuelta cambia:', ecuacion: ['Δ', FI, ' = 0,4 · 0,02 = 0,008 Wb'] },
        { texto: 'La fem y la corriente:', ecuacion: ['|', EP, '| = 100 · 0,008 / 0,04 = 20 V', SEP, 'I = 20 / 10 = ', neg('2 A')] },
        { texto: ex22.explica }],
      respuesta: [neg(ex22.letra), ', ', neg('2 A')] },
    { nivel: 3, titulo: 'Diez milisegundos',
      enunciado: ['En una bobina de 10 vueltas, el flujo de cada vuelta baja ', pF('0,0005 Wb'), ' en 10 ms. ¿Qué fem media se induce?'],
      datos: [D.faraday, D.ms],
      alternativas: ex23.alternativas,
      solucion: [{ texto: 'El tiempo es 0,01 s:', ecuacion: ['|', EP, '| = 10 · 0,0005 / 0,01 = ', pE('0,5 V')] },
        { texto: ex23.explica }],
      respuesta: [neg(ex23.letra), ', ', pE('0,5 V')] },
    { nivel: 3, titulo: '¿Cuánto tardó?',
      enunciado: ['Una bobina de 50 vueltas induce ', pE('200 V'), ' de media mientras su flujo sube de ', pF('0,1 Wb'), ' a ', pF('0,5 Wb'), '. ¿Cuánto tardó el cambio?'],
      datos: [D.faraday, D.delta],
      alternativas: ex24.alternativas,
      solucion: [{ texto: 'El flujo cambió 0,4 Wb. Se despeja Δt:', ecuacion: ['Δt = 50 · 0,4 / 200 = ', neg('0,1 s')] },
        { texto: ex24.explica }],
      respuesta: [neg(ex24.letra), ', ', neg('0,1 s')] },
    { nivel: 3, titulo: 'El flujo que baja',
      enunciado: ['En una bobina de 100 vueltas y 5 Ω, el flujo de cada vuelta baja de ', pF('0,8 Wb'), ' a ', pF('0,2 Wb'), ' en 2 s. ¿Qué corriente circula?'],
      datos: [D.faraday, D.ohm, D.delta],
      alternativas: ex25.alternativas,
      solucion: [{ texto: 'El flujo cambia 0,6 Wb, en valor:', ecuacion: ['|', EP, '| = 100 · 0,6 / 2 = 30 V'] },
        { texto: 'La corriente:', ecuacion: ['I = 30 / 5 = ', neg('6 A')] },
        { texto: ex25.explica }],
      respuesta: [neg(ex25.letra), ', ', neg('6 A')] },
  ];

  function casoFaraday(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const N = r.de(resuelto ? [100, 400] : [20, 50, 200, 500]), F0 = r.de(resuelto ? [0.1, 0.3] : [0, 0.2, 0.4]), dF = r.de([0.1, 0.2, 0.3, 0.5]) * r.de([1, -1]);
      const dt = r.de(resuelto ? [0.2, 0.5] : [0.1, 0.25, 0.4, 2]), F1 = +(F0 + dF).toFixed(2);
      if (F1 < 0) return null;
      const q = M.faraday(N, F0, F1, dt), bien = q.femModulo;
      const err = [q.errores.sinN, q.errores.conFlujoFinal, q.errores.sinDt];
      return exacto(bien, 2) && lejos(bien, x => f(x, 2), ...err) && { tipo, N, F0, F1, dt, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const N = r.de(resuelto ? [200, 500] : [100, 250, 400]), cm = r.de(resuelto ? [100, 400] : [50, 200, 500]), A = cm / 10000;
      const B0 = r.de([0, 0.2, 0.4]), B1 = r.de([0.6, 0.8, 1]), dt = r.de(resuelto ? [0.1, 0.4] : [0.05, 0.2, 0.5]);
      const q = M.faradayCampo(N, A, B0, B1, dt), bien = q.femModulo;
      const err = [N * B1 * A / dt, N * (B1 - B0) * cm / dt / 100, q.errores.sinN];
      return exacto(bien, 2) && lejos(bien, x => f(x, 2), ...err) && { tipo, N, cm, A, B0, B1, dt, bien, err };
    });
    return elegir(() => {
      const N = r.de(resuelto ? [100, 300] : [50, 200, 400]), dF = r.de([0.02, 0.05, 0.1]), ms = r.de(resuelto ? [20, 100] : [10, 40, 50, 200]), R = r.de([2, 4, 5, 10]);
      const q = M.faraday(N, 0, dF, ms / 1000, R), bien = q.I;
      const err = [q.errores.IsinN, q.errores.IporR, N * dF / ms / R];
      return exacto(bien, 2) && bien > 0 && lejos(bien, x => f(x, 2), ...err) && { tipo, N, dF, ms, R, fem: q.femModulo, bien, err };
    });
  }
  const textoFaraday = q => (q.tipo === 0
    ? [`En una bobina de ${f(q.N, 0)} vueltas, el flujo de cada vuelta pasa de `, pF(`${f(q.F0)} Wb`), ' a ', pF(`${f(q.F1)} Wb`), ` en ${f(q.dt)} s. ¿Qué fem media se induce?`]
    : q.tipo === 1 ? [`Una bobina de ${f(q.N, 0)} vueltas, de ${f(q.cm, 0)} cm² cada una, está de frente a un campo que pasa de `, pB(`${f(q.B0)} T`), ' a ', pB(`${f(q.B1)} T`), ` en ${f(q.dt)} s. ¿Qué fem media se induce?`]
      : [`En una bobina de ${f(q.N, 0)} vueltas y ${f(q.R, 0)} Ω, el flujo de cada vuelta sube `, pF(`${f(q.dF)} Wb`), ` en ${f(q.ms, 0)} ms. ¿Qué corriente circula?`]);
  const datosFaraday = q => (q.tipo === 0 ? [D.faraday, D.delta] : q.tipo === 1 ? [D.faraday, D.flujo, D.cm2] : [D.faraday, D.ohm, D.ms]);
  const V_ = x => `${f(x, 2)} V`, A_ = x => `${f(x, 2)} A`;

  const faraday = {
    id: 'faraday',
    titulo: 'Ley de Faraday',
    pregunta: '¿De qué depende el voltaje que aparece en una bobina?',
    temas: ['Ley de Faraday'],
    pieza: 'ejes',
    aprendizaje: 'La fem sale del ritmo con que cambia el flujo: N por ΔΦ entre Δt. Un flujo grande y quieto no induce nada.',
    actividad: 'Cambiar cuánto sube el flujo de una bobina y en cuánto tiempo, y leer su fem.',
    lee: {
      tarjetas: [
        { titulo: 'Un imán y una bobina', texto: ['Una bobina es un alambre enrollado en muchas vueltas. Sus dos puntas van a un voltímetro. Cuando un imán entra en la bobina, la aguja del voltímetro se mueve: aparece un voltaje sin pila. Esto se llama inducción electromagnética.'],
          dibujo: bobinaFig({ v: true, alt: 'Un imán de barra a la izquierda se acerca a una bobina; las puntas de la bobina van a un voltímetro.' }) },
        { titulo: 'El flujo de la bobina', texto: ['Mientras el imán entra, el flujo dentro de cada vuelta sube; si el imán se queda, el flujo se queda; si sale, baja. El voltaje que aparece se llama fem inducida y se escribe ', EP, '. Se mide en voltios, como el de una pila.'] },
        { titulo: 'Qué mirar al jugar', texto: ['La gráfica muestra el flujo ', FI, ' de una vuelta contra el tiempo, en una bobina de 50 vueltas: sube, se queda y baja. Sobre cada tramo aparece su fem. Cambia cuánto sube el flujo y en cuánto tiempo.'] },
      ],
    },
    ejemplos: EJEMPLOS_FARADAY,
    juega: {
      consigna: 'El flujo de una bobina de 50 vueltas sube, se queda y cae a cero. Cambia cuánto sube y en cuánto tiempo.',
      mision: {
        texto: 'Logra una fem de 125 V mientras el flujo sube.',
        logrado: val => Math.abs(femSube(val.F1, val.ts) - 125) < 1e-6,
        bien: 'Listo: 1 Wb en 0,4 s. Con 50 vueltas, 50 · 1 / 0,4 = 125 V.',
        pista: 'Mira el rótulo del tramo que sube: cambia su altura y su duración.',
      },
      voz: 'Mira el rótulo de cada tramo.',
      leyenda: [
        { s: FI, t: 'flujo de una vuelta, en webers' },
        { s: 't', t: 'tiempo, en segundos' },
        { s: ['|', EP, '|'], t: 'fem inducida, en voltios' },
      ],
      controles: [
        { id: 'F1', etiqueta: 'Flujo final, Φ', color: 'c-f', min: 0.2, max: 1, paso: 0.2, inicio: 0.4, unidad: 'Wb', decimales: 1 },
        { id: 'ts', etiqueta: 'Sube en', min: 0.2, max: 0.6, paso: 0.2, inicio: 0.4, unidad: 's', decimales: 1 },
        { id: 't', etiqueta: 'Tiempo, t', min: 0, max: 2, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5 } },
      ],
      dibujo: val => ({ datos: faradayVivo(val.F1, val.ts, val.t, true), estado: {} }),
      lectura: val => [`t = ${f(val.t, 2)}\u00a0s; `, FI, ` = ${f(PHI_T(val.F1, val.ts, val.t), 2)}\u00a0Wb; |`, EP, `| = ${f(FEM_T(val.F1, val.ts, val.t), 0)}\u00a0V`],
      minimo: 3,
      // Arrastra la esquina donde el flujo deja de subir: arriba-abajo cambia Φ final; a los lados, cuánto tarda.
      arrastres: [{ id: 'esquina', etiqueta: 'esquina del tramo que sube', color: 'c-f',
        donde: val => { const g = EJ().geometria(faradayDib(val.F1, val.ts, true, {}, true)); return { x: g.X(val.ts), y: g.Y(val.F1) }; },
        mover: (pt, val) => { const g = EJ().geometria(faradayDib(val.F1, val.ts, true, {}, true)); return { F1: g.Yi(pt.y), ts: g.Xi(pt.x) }; } }],
    },
    predice: {
      pregunta: 'Dos bobinas de 100 vueltas. En la A, el flujo de cada vuelta sube de 0,1 Wb a 0,3 Wb en 0,1 s. En la B, sube de 0,8 Wb a 1,2 Wb en 1 s. ¿Cuál induce más fem?',
      opciones: [
        { id: 'c', texto: 'La A, la bobina de la izquierda', correcta: true },
        { id: 'flujo', texto: 'La B: tiene más flujo', error: 'MG10',
          siFuera: 'Es cierto que la B tiene más flujo. Pero la fem no mira cuánto flujo hay, sino qué tan rápido cambia: la B cambia 0,4 Wb por segundo y la A, 2 Wb por segundo.' },
        { id: 'cambio', texto: 'La B: su flujo cambia más', error: 'IM-09',
          siFuera: 'Es cierto que la B cambia 0,4 Wb y la A, 0,2 Wb. Pero la B tarda 1 s y la A, 0,1 s: la A cambia cinco veces más rápido.' },
        { id: 'igual', texto: 'Las dos igual: tienen las mismas vueltas', error: 'FA-IGUAL',
          siFuera: 'Las mismas vueltas no bastan: la fem es las vueltas por el ritmo del cambio, y ese ritmo es distinto en cada bobina.' },
      ],
      dibujo: dosBobinas(),
      revelar: { pieza: 'ejes', datos: ejesAB(true), estado: {} },
      coincide: 'Coincide: la A cambia 2 Wb por segundo y la B, 0,4 Wb por segundo.',
    },
    mira: {
      haz: ['Mira la bobina B', 'Compara las inclinaciones', 'Deja quieto el flujo', 'Une las puntas'],
      datos: ejesAB(true, { a: 1, b: 2 }),
      pasos: [
        { estado: { corte: 1 }, texto: 'En la A, el flujo cambia 0,2 Wb en 0,1 s: 2 Wb por segundo. Por las 100 vueltas:', ecuacion: ['|', EP, '| = 100 · ', frac('0,2', '0,1'), ' = 200 V'] },
        { estado: { corte: 2 }, texto: 'En la B, cambia 0,4 Wb en 1 s: 0,4 Wb por segundo.', ecuacion: ['|', EP, '| = 100 · ', frac('0,4', '1'), ' = 40 V'] },
        { estado: { corte: 2 }, texto: 'La B tiene más flujo y su flujo cambia más, pero lento. La fem sigue a la inclinación de la gráfica, no a su altura.' },
        { estado: { corte: 2 }, texto: 'Si el flujo no cambia, la gráfica queda plana y la fem es cero, por grande que sea el flujo.', ecuacion: ['Δ', FI, ' = 0  →  ', EP, ' = 0'] },
        { estado: { corte: 2 }, texto: 'Si las puntas de la bobina se unen por una resistencia R, circula una corriente.', ecuacion: ['I = |', EP, '| / R'] },
      ],
    },
    regla: {
      texto: 'Ley de Faraday: la fem inducida en una bobina es sus vueltas por el cambio del flujo de cada vuelta, dividido entre el tiempo que tarda ese cambio.',
      ecuacion: ['|', EP, '| = N · ', { llave: [frac(['|Δ', FI, '|'], 'Δt')], nota: 'el ritmo', color: 'c-f' }],
      condicion: 'Φ es el flujo de una vuelta y el resultado es la fem media en ese tiempo; su signo lo da la ley de Lenz, en la idea siguiente.',
      voz: 'Lo que cuenta es el ritmo del cambio, no cuánto flujo hay.',
    },
    mundo: {
      hecho: 'Una guitarra eléctrica no suena con cuerdas de nailon',
      parrafos: [
        'Debajo de las cuerdas de una guitarra eléctrica hay pastillas: imanes envueltos en una bobina de alambre de cobre. La cuerda de acero, cerca del imán, se imanta un poco.',
        ['Cuando la cuerda vibra, se acerca y se aleja de la bobina, y el flujo de la bobina sube y baja cientos de veces por segundo. Esa fem que va y viene es la señal que llega al amplificador:',
          { linea: ['|', EP, '| = N · |Δ', FI, '| / Δt'] }],
      ],
      pregunta: {
        texto: 'Si se pone una cuerda de nailon y vibra igual, ¿por qué la pastilla no da señal?',
        opciones: [
          { id: 'c', texto: 'Porque no cambia el flujo de la bobina', correcta: true },
          { id: 'conduce', texto: 'Porque el nailon no conduce corriente', error: 'LZ-CONDUCE', siFuera: 'Es cierto que el nailon no conduce, pero la corriente no pasa por la cuerda: nace en la bobina. Hace falta una cuerda que cambie su flujo.' },
          { id: 'lento', texto: 'Porque el nailon vibra más lento', error: 'FA-RITMO', siFuera: 'La rapidez importa, pero aquí la cuerda vibra igual. El nailon no se imanta: al moverse, no cambia el flujo de la bobina.' },
        ],
        porque: 'El nailon no se imanta: al vibrar no cambia el flujo de la bobina, y sin cambio de flujo no hay fem.',
      },
      fuente: '«Utilizando o captador de guitarra como sensor» (arXiv:2509.07129): la cuerda de acero se imanta y cambia el flujo; el nailon no se imanta.',
    },
    resuelve: {
      generar(sm) {
        const r = azar(sm + 900), q = casoFaraday(sm % 3, r, true);
        const pasos = q.tipo === 0 ? [
          { tipo: 'pide', texto: ['Piden la fem media |', EP, '|.'] },
          { tipo: 'datos', texto: `${f(q.N, 0)} vueltas; el flujo de cada vuelta pasa de ${f(q.F0)} Wb a ${f(q.F1)} Wb en ${f(q.dt)} s.` },
          { tipo: 'regla', texto: 'La ley de Faraday usa el cambio del flujo, final menos inicial, y el tiempo que tarda.', ecuacion: ['|', EP, '| = N · |Δ', FI, '| / Δt'] },
          { tipo: 'cuentas', texto: `El flujo cambia ${f(Math.abs(q.F1 - q.F0))} Wb:`, ecuacion: ['|', EP, `| = ${f(q.N, 0)} · ${f(Math.abs(q.F1 - q.F0))} / ${f(q.dt)} = `, pE(V_(q.bien))] },
          { tipo: 'sentido', texto: `Con el flujo final en vez del cambio saldría ${V_(q.err[1])}: la fem no mira cuánto flujo hay, sino cuánto cambia.` },
        ] : q.tipo === 1 ? [
          { tipo: 'pide', texto: ['Piden la fem media |', EP, '|.'] },
          { tipo: 'datos', texto: `${f(q.N, 0)} vueltas de ${f(q.cm, 0)} cm², que son ${f(q.A, 4)} m²; el campo pasa de ${f(q.B0)} T a ${f(q.B1)} T en ${f(q.dt)} s.` },
          { tipo: 'regla', texto: 'De frente, el flujo de cada vuelta es B · A; cambia porque cambia el campo.', ecuacion: ['Δ', FI, ` = ${f(q.B1 - q.B0)} · ${f(q.A, 4)} = ${f((q.B1 - q.B0) * q.A, 4)} Wb`] },
          { tipo: 'cuentas', texto: 'Con la ley de Faraday:', ecuacion: ['|', EP, `| = ${f(q.N, 0)} · ${f((q.B1 - q.B0) * q.A, 4)} / ${f(q.dt)} = `, pE(V_(q.bien))] },
          { tipo: 'sentido', texto: `Sin restar el campo inicial saldría ${V_(q.err[0])}: el flujo que ya estaba no induce nada.` },
        ] : [
          { tipo: 'pide', texto: 'Piden la corriente I.' },
          { tipo: 'datos', texto: `${f(q.N, 0)} vueltas y ${f(q.R, 0)} Ω; el flujo de cada vuelta sube ${f(q.dF)} Wb en ${f(q.ms, 0)} ms, que son ${f(q.ms / 1000, 3)} s.` },
          { tipo: 'regla', texto: 'Primero la fem con Faraday; después la corriente, como en un circuito.', ecuacion: ['|', EP, '| = N · |Δ', FI, '| / Δt', SEP, 'I = |', EP, '| / R'] },
          { tipo: 'cuentas', texto: 'La fem y la corriente:', ecuacion: ['|', EP, `| = ${f(q.N, 0)} · ${f(q.dF)} / ${f(q.ms / 1000, 3)} = ${f(q.fem, 2)} V`, SEP, `I = ${f(q.fem, 2)} / ${f(q.R, 0)} = `, neg(A_(q.bien))] },
          { tipo: 'sentido', texto: `Con los milisegundos sin pasar a segundos, la corriente saldría mil veces menor: ${A_(q.err[2])}.` },
        ];
        return { enunciado: textoFaraday(q), datos: datosFaraday(q), pasos, respuesta: q.tipo === 2 ? ['I = ', neg(A_(q.bien))] : ['|', EP, '| = ', pE(V_(q.bien))] };
      },
    },
    ahoraTu: {
      generar(sm) {
        const r = azar(sm), q = casoFaraday((sm + 1) % 3, r, false);
        let ds, sol;
        if (q.tipo === 0) {
          ds = [
            { id: 'sin-n', valor: q.err[0], error: 'FA-SIN-N', siFuera: t => `Dividir el cambio entre el tiempo está bien, pero falta multiplicar por las ${f(q.N, 0)} vueltas. Sin ellas sale ${t}.` },
            { id: 'final', valor: q.err[1], error: 'MG10', siFuera: t => `Multiplicar por las vueltas está bien, pero va el cambio del flujo, no el flujo final. Con el final sale ${t}.` },
            { id: 'sin-t', valor: q.err[2], error: 'FA-SIN-T', siFuera: t => `Usar el cambio del flujo está bien, pero falta dividir entre ${f(q.dt)} s. Sin el tiempo sale ${t}.` },
          ];
          sol = { texto: `El flujo cambia ${f(Math.abs(q.F1 - q.F0))} Wb:`, ecuacion: ['|', EP, `| = ${f(q.N, 0)} · ${f(Math.abs(q.F1 - q.F0))} / ${f(q.dt)} = `, pE(V_(q.bien))] };
        } else if (q.tipo === 1) {
          ds = [
            { id: 'final', valor: q.err[0], error: 'MG10', siFuera: t => `Usar B · A está bien, pero va el cambio del campo: ${f(q.B1)} − ${f(q.B0)}. Con el campo final sale ${t}.` },
            { id: 'cm2', valor: q.err[1], error: 'FL-CM2', siFuera: t => `Restar los campos está bien, pero ${f(q.cm, 0)} cm² son ${f(q.A, 4)} m²: se divide entre 10 000. Así sale ${t}.` },
            { id: 'sin-n', valor: q.err[2], error: 'FA-SIN-N', siFuera: t => `El cambio del flujo está bien, pero falta multiplicar por las ${f(q.N, 0)} vueltas. Sin ellas sale ${t}.` },
          ];
          sol = { texto: `El flujo de cada vuelta cambia ${f(q.B1 - q.B0)} · ${f(q.A, 4)} = ${f((q.B1 - q.B0) * q.A, 4)} Wb:`, ecuacion: ['|', EP, `| = ${f(q.N, 0)} · ${f((q.B1 - q.B0) * q.A, 4)} / ${f(q.dt)} = `, pE(V_(q.bien))] };
        } else {
          ds = [
            { id: 'sin-n', valor: q.err[0], error: 'FA-SIN-N', siFuera: t => `Dividir entre la resistencia está bien, pero la fem lleva las ${f(q.N, 0)} vueltas. Sin ellas sale ${t}.` },
            { id: 'por-r', valor: q.err[1], error: 'IM-OHM', siFuera: t => `La fem está bien, pero la corriente es la fem entre la resistencia, no por ella. Multiplicando sale ${t}.` },
            { id: 'ms', valor: q.err[2], error: 'FA-MS', siFuera: t => `El camino está bien, pero ${f(q.ms, 0)} ms son ${f(q.ms / 1000, 3)} s. Con los milisegundos tal cual sale ${t}.` },
          ];
          sol = { texto: `La fem es ${f(q.N, 0)} · ${f(q.dF)} / ${f(q.ms / 1000, 3)} = ${f(q.fem, 2)} V:`, ecuacion: [`I = ${f(q.fem, 2)} / ${f(q.R, 0)} = `, neg(A_(q.bien))] };
        }
        return { pregunta: textoFaraday(q), datos: datosFaraday(q), opciones: opciones(q.bien, ds, q.tipo === 2 ? A_ : V_), solucion: sol };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: ley de Lenz. Una espira de cobre de frente, delante de un electroimán cuyo campo sube. El sentido de la
  // corriente sale de M.lenz (motor): quien mira la pantalla hace de «imán»; el campo que entra se aleja de él (flujo +).
  // El juego solo deja el campo que sube: se reserva el campo que baja (Predice; IM-06 «siempre contra el campo»).
  // =====================================================================================================================
  // Sentido de la corriente en una espira de frente: campo 'entra'|'sale', cambio 'sube'|'baja'|'quieto'.
  function lenzFrente(campo, cambio) {
    if (cambio === 'quieto') return { sentido: null, induce: null };
    const s = campo === 'entra' ? 1 : -1, [a, b] = cambio === 'sube' ? [0.2, 0.4] : [0.4, 0.2], L = M.lenz(s * a, s * b);
    return { sentido: L.sentido === 'horario' ? 'horaria' : 'antihoraria', induce: L.Binducido > 0 ? 'entra' : 'sale', L };
  }
  // Mano derecha (Magnetismo): corriente horaria vista de frente → su campo entra en la pantalla; antihoraria → sale.
  const campoDe = corr => (corr === 'horaria' ? 'entra' : corr === 'antihoraria' ? 'sale' : null);
  const V_LZ = { x0: -10, x1: 10, y0: -7.4, y1: 7.6 };
  // Las marcas del campo (× o ·) que caen bajo un rótulo no se dibujan (lector en frío, 23 dic: «campo de la espira» e
  // «I horaria» se leían sobre las cruces). Centros de las marcas como los reparte fis-iman: paso de 1,5 cm o un poco más.
  function huecosZona(z, cajas) {
    const nx = Math.max(1, Math.floor((z.x1 - z.x0) / 1.5)), ny = Math.max(1, Math.floor((z.y1 - z.y0) / 1.5)), out = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = z.x0 + (z.x1 - z.x0) / nx * (i + 0.5), y = z.y1 - (z.y1 - z.y0) / ny * (j + 0.5);
      if (cajas.some(([a, b, c, d]) => x >= a && x <= b && y >= c && y <= d)) out.push([x, y]);
    }
    return out;
  }
  // La espira (radio 3,6 cm), el campo del electroimán (zona), y si hay corriente, su sentido y su campo en el centro.
  function lenzFig(o = {}) {
    const d = { vista: V_LZ, zonas: [{ x0: -9.4, x1: 9.4, y0: -6.8, y1: 5.4, sentido: o.campo || 'entra' }],
      circulos: [{ c: [0, 0], r: 3.6, color: 'tinta', grosor: 3.5 }], textos: [] };
    if (o.cambio) d.textos.push({ x: 0, y: 6.6, t: `B ${o.campo === 'sale' ? 'sale' : 'entra'} y ${o.cambio === 'sube' ? 'sube' : o.cambio === 'baja' ? 'baja' : 'no cambia'}`, color: 'i', peso: 700, tam: 13 });
    if (o.corr) {
      const g = o.corr === 'horaria' ? -1 : 1;
      d.circulos[0].puntas = [{ ang: 90, giro: g }, { ang: 270, giro: g }];
      d.textos.push({ x: 4.1, y: -4.6, t: `I ${o.corr}`, ancla: 'start', peso: 700 });
      if (o.induc !== false) {
        d.circulos.push({ c: [0, 0], r: 1.5, color: 'tinta', grosor: 1, relleno: 'card' });
        d.cables = [{ x: 0, y: 0, sale: campoDe(o.corr) === 'sale', r: 12 }];
        d.textos.push({ x: 0, y: -2.3, t: 'campo de la espira', peso: 600, tam: 11 });
      }
      d.zonas[0].huecos = huecosZona(d.zonas[0], [[3.6, 9.4, -5.4, -3.6]].concat(o.induc !== false ? [[-3.6, 3.6, -3.1, -1.5]] : []));
    }
    if (o.alt) d.alt = o.alt;
    return d;
  }
  // La espira de canto y un imán sobre su eje (para el imán que se acerca o se aleja): corriente en ⊙ y ⊗.
  function imanEspiraFig(o) {
    const L = M.lenz(...(o.mueve === 'acerca' ? [0.2, 0.4] : [0.4, 0.2]).map(x => (o.polo === 'N' ? x : -x)));
    // Campo inducido hacia el imán (−1) = hacia la izquierda: arriba ⊗ y abajo ⊙ (mano derecha).
    const izq = L.Binducido < 0, X = 3;
    const d = { vista: { x0: -10, x1: 10, y0: -6.5, y1: 6.5 },
      imanes: [{ x: -5.5, y: 0, largo: 6, alto: 2, norte: o.polo === 'N' ? 'der' : 'izq' }],
      rects: [{ x: X, y: 0, w: 0.5, h: 6.4, relleno: 'tinta', color: 'tinta' }],
      flechas: [{ de: [-5.5 + (o.mueve === 'acerca' ? -1.5 : 1.5), 2.3], ang: o.mueve === 'acerca' ? 0 : 180, largo: 3, color: 'tinta', texto: 'v' }],
      textos: [{ x: X, y: -5.6, t: 'espira de canto', peso: 600, tam: 11 }] };
    if (o.corr) {
      d.cables = [{ x: X, y: 4, sale: !izq, r: 10 }, { x: X, y: -4, sale: izq, r: 10 }];
      d.flechas.push({ de: izq ? [X + 4, 0] : [X + 1, 0], ang: izq ? 180 : 0, largo: 3, color: 'tinta' });
      d.textos.push({ x: X + 0.8, y: -1.4, t: 'campo de la espira', ancla: 'start', peso: 600, tam: 11 }, { x: X, y: 5.6, t: `cara ${L.cara === 'N' ? 'norte' : 'sur'}: ${L.fuerza === 'repele' ? 'lo repele' : 'lo atrae'}`, peso: 700, tam: 11 });
    }
    return d;
  }

  // Una espira cuadrada de 4 cm que avanza hacia la derecha junto a una región donde el campo entra en la pantalla:
  // 'entra' (cruza el borde izquierdo de la región), 'dentro' o 'sale' (cruza el borde derecho). Sin la corriente,
  // salvo en la solución (corr: 'horaria'|'antihoraria'): una flecha sobre el lado de arriba, a la derecha si es horaria.
  function regionFig(fase, campo = 'entra', corr = null) {
    const z = fase === 'entra' ? { x0: 0, x1: 9.4 } : fase === 'sale' ? { x0: -9.4, x1: 0 } : { x0: -9.4, x1: 9.4 };
    const xl = fase === 'entra' ? -2.5 : fase === 'sale' ? -1.5 : -2;
    const flechas = [{ de: [xl, -5.8], ang: 0, largo: 3, color: 'tinta', texto: 'v' }];   // bajo la región, sin pisar las cruces
    if (corr) flechas.push(corr === 'horaria' ? { de: [xl + 0.8, 2], ang: 0, largo: 2.4, color: 'o', texto: 'I horaria', dy: -14 }
      : { de: [xl + 3.2, 2], ang: 180, largo: 2.4, color: 'o', texto: 'I antihoraria', dy: -14 });
    const pal = campo === 'sale' ? 'sale' : 'entra';
    return { vista: { x0: -10, x1: 10, y0: -6.5, y1: 6.5 }, zonas: [Object.assign({ y0: -5, y1: 5, sentido: pal }, z)],
      contornos: [{ puntos: [[xl, -2], [xl + 4, -2], [xl + 4, 2], [xl, 2]], cerrar: true, color: 'tinta', grosor: 3.5 }],
      flechas,
      textos: [{ x: 0, y: 5.7, t: fase === 'dentro' ? `B ${pal} (toda la espira dentro)` : `B ${pal} solo en la zona marcada`, color: 'i', peso: 700, tam: 12 }],
      alt: `Una espira cuadrada que avanza hacia la derecha ${fase === 'entra' ? 'y empieza a entrar en' : fase === 'sale' ? 'y empieza a salir de' : 'toda dentro de'} una región donde el campo ${pal === 'sale' ? 'sale de' : 'entra en'} la pantalla.${corr ? ` La corriente circula en sentido ${corr}.` : ''}` };
  }

  // Ejemplos de la idea 3 (sentidos con M.lenz en la prueba). Letras de nivel 3: B, E, A, C, D.
  const T5 = x => x;
  const ex31 = examen('antihoraria', [{ valor: 'horaria', por: 'pone el campo de la espira a favor del cambio' }, { valor: 'no circula', por: 'cree que hace falta que el campo cambie de sentido' },
    { valor: 'horaria y luego antihoraria', por: 'cree que va y viene sola' }, { valor: 'depende de la resistencia', por: 'confunde el sentido con el tamaño de la corriente' }], T5, 'B');
  const ex32 = examen('lo atrae', [{ valor: 'lo repele', por: 'cree que la espira siempre rechaza al imán' }, { valor: 'ni lo atrae ni lo repele', por: 'olvida que el flujo cambia al alejarse' },
    { valor: 'lo repele y luego lo atrae', por: 'mezcla acercar con alejar' }, { valor: 'solo lo atrae si es de hierro', por: 'confunde la espira de cobre con un clavo' }], T5, 'E');
  const ex33 = examen('horaria', [{ valor: 'antihoraria', por: 'aplica la mano derecha al revés' }, { valor: 'no circula', por: 'cree que moverse no cambia el flujo' },
    { valor: 'depende de lo rápido que salga', por: 'confunde el sentido con el tamaño de la corriente' }, { valor: 'cambia a cada rato', por: 'cree que la corriente oscila sola' }], T5, 'A');
  const ex34 = examen('no circula', [{ valor: 'horaria', por: 'olvida el corte y además pone el campo del anillo a favor del aumento' }, { valor: 'antihoraria', por: 'olvida que el anillo está cortado: sin el corte, su corriente sí sería antihoraria' },
    { valor: 'circula solo por la mitad', por: 'cree que la corriente puede quedarse a medio camino' }, { valor: 'circula más fuerte', por: 'cree que el corte la empuja' }], T5, 'C');
  const ex35 = examen('sur', [{ valor: 'norte', por: 'cree que la espira siempre repele' }, { valor: 'ninguno', por: 'olvida que el flujo cambia al alejarse' },
    { valor: 'norte y sur a la vez', por: 'confunde las dos caras de la espira' }, { valor: 'depende del cobre', por: 'cree que el material decide el polo' }], T5, 'D');
  const EJEMPLOS_LENZ = [
    { nivel: 1, titulo: 'El campo que entra y sube',
      enunciado: ['El campo de un electroimán entra en la pantalla y sube. ¿En qué sentido circula la corriente de una espira de frente?'],
      datos: [D.lenz, D.mano],
      figura: FIG(lenzFig({ campo: 'entra', cambio: 'sube' })),
      solucion: [{ texto: 'El flujo que entra sube. La espira hace un campo contra ese cambio: un campo que sale.' },
        { texto: 'Con el pulgar saliendo de la pantalla, los dedos giran en sentido antihorario.' }],
      respuesta: ['Antihoraria'] },
    { nivel: 1, titulo: 'El campo que sale y sube',
      enunciado: ['El campo de un electroimán sale de la pantalla y sube. ¿En qué sentido circula la corriente de una espira de frente?'],
      datos: [D.lenz, D.mano],
      solucion: [{ texto: 'El flujo que sale sube. La espira hace un campo contra ese cambio: un campo que entra.' },
        { texto: 'Con el pulgar entrando en la pantalla, los dedos giran en sentido horario.' }],
      respuesta: ['Horaria'] },
    { nivel: 1, titulo: 'Campo quieto',
      enunciado: ['El campo de un electroimán entra en la pantalla y no cambia. ¿En qué sentido circula la corriente de una espira de frente?'],
      datos: [D.lenz, D.faraday],
      solucion: [{ texto: 'El flujo no cambia: no hay fem inducida ni nada contra qué oponerse. No circula corriente.' }],
      respuesta: ['No circula'] },
    { nivel: 1, titulo: 'Un polo norte que se acerca',
      enunciado: ['El polo norte de un imán se acerca a una espira de cobre. ¿La espira lo atrae o lo repele?'],
      datos: [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'],
      solucion: [{ texto: 'Al acercarse, el flujo del imán en la espira sube. La espira hace un campo hacia el imán, contra ese cambio.' },
        { texto: 'La cara que mira al imán se vuelve un polo norte, y dos nortes se rechazan.' }],
      respuesta: ['Lo repele'] },
    { nivel: 1, titulo: 'Un polo sur que se acerca',
      enunciado: ['El polo sur de un imán se acerca a una espira de cobre. ¿Qué polo le muestra la espira?'],
      datos: [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'],
      solucion: [{ texto: 'La espira se opone a que el imán se acerque: lo repele. Para repeler un sur, le muestra otro sur.' }],
      respuesta: ['Un polo sur'] },
    { nivel: 2, titulo: 'La espira que entra',
      enunciado: ['Una espira cuadrada avanza hacia la derecha y empieza a entrar en una región donde el campo entra en la pantalla. ¿En qué sentido circula su corriente?'],
      datos: [D.lenz, D.mano],
      solucion: [{ texto: 'Mientras entra, cada vez más campo cruza la espira: el flujo que entra sube.' },
        { texto: 'Su campo sale, contra el cambio; con el pulgar saliendo, los dedos giran en sentido antihorario.' }],
      respuesta: ['Antihoraria'] },
    { nivel: 2, titulo: 'Toda adentro',
      enunciado: ['La misma espira ya está toda dentro de la región con campo parejo y sigue avanzando. ¿Circula corriente?'],
      datos: [D.lenz, D.faraday],
      solucion: [{ texto: 'Toda adentro, el campo que la cruza es el mismo aunque se mueva: el flujo no cambia. No hay fem ni corriente.' }],
      respuesta: ['No circula'] },
    { nivel: 2, titulo: 'Un anillo de plástico',
      enunciado: ['Un imán entra rápido en un anillo de plástico. ¿Circula corriente por el anillo?'],
      datos: [D.lenz, 'Para que circule corriente hace falta un circuito conductor cerrado'],
      solucion: [{ texto: 'El flujo del anillo cambia, pero el plástico no conduce: no circula corriente.' }],
      respuesta: ['No circula'] },
    { nivel: 2, titulo: 'El signo de la fem',
      enunciado: ['En una bobina de 100 vueltas, el flujo pasa de ', pF('0,5 Wb'), ' a ', pF('0,2 Wb'), ' en 0,1 s. ¿Qué fem se induce, con su signo?'],
      datos: [D.signo, D.delta],
      solucion: [{ texto: 'El flujo cambia 0,2 − 0,5 = −0,3 Wb.', ecuacion: [EP, ' = −100 · (−0,3) / 0,1 = ', pE('+300 V')] },
        { texto: 'El signo más dice que la fem empuja una corriente que repone el flujo que se va.' }],
      respuesta: [EP, ' = ', pE('+300 V')] },
    { nivel: 2, titulo: 'El polo sur que se aleja',
      enunciado: ['El polo sur de un imán se aleja de una espira de cobre. ¿La espira lo atrae o lo repele?'],
      datos: [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'],
      solucion: [{ texto: 'Al alejarse, el flujo baja. La espira se opone a que se vaya: lo atrae, mostrándole un polo norte.' }],
      respuesta: ['Lo atrae'] },
    { nivel: 3, titulo: 'El campo que sale y baja',
      enunciado: ['El campo de un electroimán sale de la pantalla y baja. ¿En qué sentido circula la corriente de una espira de frente?'],
      datos: [D.lenz, D.mano],
      alternativas: ex31.alternativas,
      solucion: [{ texto: 'El flujo que sale baja. La espira hace un campo que también sale, para reponer el que se va.' },
        { texto: 'Con el pulgar saliendo, los dedos giran en sentido antihorario.' }, { texto: ex31.explica }],
      respuesta: [neg(ex31.letra), ', antihoraria'] },
    { nivel: 3, titulo: 'El polo norte que se aleja',
      enunciado: ['Una espira de cobre cuelga de un hilo. Se aleja de ella el polo norte de un imán. ¿Qué hace la espira con el imán?'],
      datos: [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'],
      alternativas: ex32.alternativas,
      solucion: [{ texto: 'Al alejarse el imán, el flujo baja. La espira se opone a ese cambio: le muestra un polo sur y lo atrae.' }, { texto: ex32.explica }],
      respuesta: [neg(ex32.letra), ', lo atrae'] },
    { nivel: 3, titulo: 'La espira que sale',
      enunciado: ['Una espira cuadrada avanza hacia la derecha y empieza a salir de una región donde el campo entra en la pantalla. ¿En qué sentido circula su corriente?'],
      datos: [D.lenz, D.mano],
      alternativas: ex33.alternativas,
      solucion: [{ texto: 'Mientras sale, menos campo la cruza: el flujo que entra baja. Su campo entra, para reponerlo.' },
        { texto: 'Con el pulgar entrando, los dedos giran en sentido horario.' }, { texto: ex33.explica }],
      respuesta: [neg(ex33.letra), ', horaria'] },
    { nivel: 3, titulo: 'Un anillo cortado',
      enunciado: ['Un anillo de cobre está de frente; el campo que lo cruza entra en la pantalla y sube rápido. Pero el anillo tiene un corte. ¿En qué sentido circula la corriente?'],
      datos: [D.lenz, 'Para que circule corriente hace falta un circuito conductor cerrado'],
      alternativas: ex34.alternativas,
      solucion: [{ texto: 'Hay fem entre los bordes del corte, pero el circuito está abierto: la corriente no tiene por dónde volver.' }, { texto: ex34.explica }],
      respuesta: [neg(ex34.letra), ', no circula'] },
    { nivel: 3, titulo: 'La cara de la espira',
      enunciado: ['El polo norte de un imán se aleja de una espira de cobre. ¿Qué polo le muestra la espira al imán?'],
      datos: [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'],
      alternativas: ex35.alternativas,
      solucion: [{ texto: 'La espira se opone a que el imán se vaya: lo atrae. Para atraer un norte, le muestra un polo sur.' }, { texto: ex35.explica }],
      respuesta: [neg(ex35.letra), ', sur'] },
  ];
  // Figuras de los ejemplos que no traían (lector en frío, 23 dic): el planteamiento (campo, imán, espira y hacia dónde se
  // mueve), nunca la corriente que se pide.
  [[1, () => FIG(lenzFig({ campo: 'sale', cambio: 'sube' }))], [10, () => FIG(lenzFig({ campo: 'sale', cambio: 'baja' }))],
    [3, () => FIG(imanEspiraFig({ polo: 'N', mueve: 'acerca' }))], [4, () => FIG(imanEspiraFig({ polo: 'S', mueve: 'acerca' }))],
    [9, () => FIG(imanEspiraFig({ polo: 'S', mueve: 'aleja' }))], [11, () => FIG(imanEspiraFig({ polo: 'N', mueve: 'aleja' }))],
    [14, () => FIG(imanEspiraFig({ polo: 'N', mueve: 'aleja' }))],
    [5, () => FIG(regionFig('entra'))], [6, () => FIG(regionFig('dentro'))], [12, () => FIG(regionFig('sale'))]]
    .forEach(([k, fig]) => { EJEMPLOS_LENZ[k].figura = fig(); });

  // Casos de «Así se resuelve» y «Ahora tú». Tipo 0: espira de frente; tipo 1: imán que se acerca o se aleja; tipo 2:
  // espira que entra, cruza o sale de una región con campo.
  const LUGAR = { entra: 'empieza a entrar en', dentro: 'está toda dentro de', sale: 'empieza a salir de' };
  function casoLenz(tipo, r, resuelto) {
    if (tipo === 0) {
      const campo = resuelto ? 'sale' : 'entra', cambio = r.de(['sube', 'baja']);
      return { tipo, campo, cambio, bien: lenzFrente(campo, cambio).sentido, x: lenzFrente(campo, cambio) };
    }
    if (tipo === 1) {
      const polo = resuelto ? 'N' : 'S', mueve = r.de(['acerca', 'aleja']), s = polo === 'N' ? 1 : -1;
      const L = M.lenz(...(mueve === 'acerca' ? [0.2, 0.4] : [0.4, 0.2]).map(x => s * x));
      return { tipo, polo, mueve, L, bien: L.fuerza === 'repele' ? 'lo repele' : 'lo atrae' };
    }
    const lugar = r.de(resuelto ? ['entra', 'sale'] : ['entra', 'dentro', 'sale']), campo = resuelto ? 'sale' : 'entra';
    const x = lenzFrente(campo, lugar === 'entra' ? 'sube' : lugar === 'sale' ? 'baja' : 'quieto');
    return { tipo, lugar, campo, x, bien: x.sentido || 'no circula' };
  }
  const POLO = { N: 'norte', S: 'sur' };
  const textoLenz = q => (q.tipo === 0
    ? [`El campo de un electroimán ${q.campo === 'entra' ? 'entra en' : 'sale de'} la pantalla y ${q.cambio}. ¿En qué sentido circula la corriente de una espira de frente?`]
    : q.tipo === 1 ? [`El polo ${POLO[q.polo]} de un imán se ${q.mueve} ${q.mueve === 'acerca' ? 'a' : 'de'} una espira de cobre. ¿La espira lo atrae o lo repele?`]
      : [`Una espira cuadrada avanza hacia la derecha y ${LUGAR[q.lugar]} una región donde el campo ${q.campo === 'entra' ? 'entra en' : 'sale de'} la pantalla. ¿En qué sentido circula su corriente?`]);
  const datosLenz = q => (q.tipo === 1 ? [D.lenz, 'Dos polos iguales se rechazan; dos distintos se atraen'] : [D.lenz, D.mano]);
  // Explicación paso a paso con lo que dice el motor.
  function porqueLenz(q) {
    if (q.tipo === 1) {
      const sube = q.mueve === 'acerca';
      return [`Al ${sube ? 'acercarse' : 'alejarse'} el imán, su flujo en la espira ${sube ? 'sube' : 'baja'}.`,
        `La espira se opone: le muestra un polo ${POLO[q.L.cara]} y ${q.bien}.`];
    }
    const cambio = q.tipo === 0 ? q.cambio : q.lugar === 'entra' ? 'sube' : q.lugar === 'sale' ? 'baja' : 'quieto';
    if (cambio === 'quieto') return ['Toda adentro, el campo que la cruza no cambia: el flujo no cambia.', 'No hay fem ni corriente.'];
    const fl = `El flujo que ${q.campo} ${cambio}${q.tipo === 2 ? (cambio === 'sube' ? ': más campo la cruza' : ': menos campo la cruza') : ''}.`;
    const ind = q.x.induce;
    return [fl, `La espira hace un campo que ${ind}, ${ind === q.campo ? 'para reponer el que se va' : 'contra ese aumento'}; con el pulgar ${ind === 'entra' ? 'entrando' : 'saliendo'}, los dedos giran en sentido ${q.bien === 'horaria' ? 'horario' : 'antihorario'}.`];
  }
  const figLenz = (q, conCorr) => (q.tipo === 0 ? FIG(lenzFig({ campo: q.campo, cambio: q.cambio, corr: conCorr ? q.bien : null }))
    : q.tipo === 1 ? FIG(imanEspiraFig({ polo: q.polo, mueve: q.mueve, corr: conCorr }))
      : FIG(regionFig(q.lugar, q.campo, conCorr && q.bien !== 'no circula' ? q.bien : null)));   // la región también se dibuja (23 dic)

  const lenzIdea = {
    id: 'lenz',
    titulo: 'Ley de Lenz',
    pregunta: '¿Hacia dónde circula la corriente inducida?',
    temas: ['Ley de Lenz'],
    pieza: 'fis-iman',
    aprendizaje: 'La corriente inducida hace un campo contra el cambio del flujo: si el flujo baja, su campo acompaña al de afuera.',
    actividad: 'Elegir el sentido de la corriente en una espira y mirar hacia dónde va su campo.',
    lee: {
      tarjetas: [
        { titulo: 'La espira y el electroimán', texto: ['Una espira de cobre está de frente, delante de un electroimán. Su campo entra en la pantalla: las cruces turquesa son las colas de sus líneas. Si sube la corriente del electroimán, su campo sube, y el flujo de la espira cambia.'],
          dibujo: FIG(lenzFig({ campo: 'entra', alt: 'Una espira de frente, en una región donde el campo entra en la pantalla.' })) },
        { titulo: 'La corriente inducida', texto: ['Ese cambio induce una fem, y como la espira es un circuito cerrado de cobre, circula una corriente inducida. Esa corriente hace su propio campo, que en el centro de la espira entra o sale de la pantalla.'] },
        { titulo: 'La mano derecha', texto: ['Con la mano derecha, el pulgar apunta como el campo de la espira y los dedos giran como su corriente. Al jugar, elige el sentido de la corriente y mira hacia dónde va su campo.'] },
      ],
    },
    ejemplos: EJEMPLOS_LENZ,
    juega: {
      consigna: 'El campo del electroimán sube. Elige hacia dónde entra o sale, y el sentido de la corriente en la espira.',
      mision: {
        texto: 'Con el campo saliendo y subiendo, elige la corriente que aparece de verdad.',
        logrado: val => val.campo === 'sale' && val.corr === lenzFrente('sale', 'sube').sentido,
        bien: 'Listo: el flujo que sale sube, y la espira hace un campo que entra.',
        pista: 'Mira el campo de la espira, en su centro: tiene que ir contra el aumento.',
      },
      voz: 'Mira el campo en el centro de la espira.',
      leyenda: [
        { s: BB, t: 'campo del electroimán' },
        { s: '×', t: 'entra en la pantalla' },
        { s: 'I', t: 'corriente que eliges' },
        { s: '⊙ ⊗', t: 'campo de la espira' },
      ],
      controles: [
        { id: 'campo', etiqueta: 'Campo del electroimán', opciones: [{ valor: 'entra', texto: 'entra (×)' }, { valor: 'sale', texto: 'sale (·)' }], inicio: 'entra' },
        { id: 'corr', etiqueta: 'Corriente en la espira', opciones: [{ valor: 'horaria', texto: 'horaria' }, { valor: 'antihoraria', texto: 'antihoraria' }], inicio: 'horaria' },
      ],
      dibujo: val => FIG(lenzFig({ campo: val.campo, cambio: 'sube', corr: val.corr })),
      lectura: val => { const b = lenzFrente(val.campo, 'sube').sentido === val.corr; return [`Su campo ${campoDe(val.corr)}: ${b ? 'va contra el aumento' : 'ayuda al aumento'}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora el campo del electroimán entra en la pantalla y baja. ¿En qué sentido circula la corriente en la espira?',
      datos: [D.mano],
      opciones: [
        { id: 'c', texto: 'Horaria, para ti que miras la pantalla', correcta: true },
        { id: 'contra', texto: 'Antihoraria, para ir contra el campo', error: 'IM-06',
          siFuera: 'La espira no va contra el campo, sino contra su cambio. Si el campo que entra baja, la espira hace uno que también entra, y eso pide corriente horaria.' },
        { id: 'nada', texto: 'No circula: el campo sigue entrando', error: 'IM-05',
          siFuera: 'Es cierto que el campo sigue entrando. Pero baja, y un flujo que cambia induce corriente aunque no cambie de sentido.' },
        { id: 'oscila', texto: 'Cambia de sentido a cada rato', error: 'LZ-OSCILA',
          siFuera: 'Mientras el campo baja de forma pareja, el cambio va siempre hacia el mismo lado, y la corriente también.' },
      ],
      dibujo: FIG(lenzFig({ campo: 'entra', cambio: 'baja' })),
      revelar: FIG(lenzFig({ campo: 'entra', cambio: 'baja', corr: 'horaria' })),
      coincide: 'Coincide: el flujo que entra baja, y la espira hace un campo que entra para reponerlo.',
    },
    mira: {
      haz: ['Mira qué hace la espira', 'Busca el sentido de la corriente', 'Haz que el campo suba', 'Acércale un imán'],
      datos: { pasos: [
        lenzFig({ campo: 'entra', cambio: 'baja' }),
        lenzFig({ campo: 'entra', cambio: 'baja', corr: 'horaria' }),
        lenzFig({ campo: 'entra', cambio: 'baja', corr: 'horaria' }),
        lenzFig({ campo: 'entra', cambio: 'sube', corr: 'antihoraria' }),
        imanEspiraFig({ polo: 'N', mueve: 'acerca', corr: true }),
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El campo que entra baja: cada vez cruza menos campo la espira. El flujo que entra baja.' },
        { estado: { paso: 1 }, texto: 'La espira se opone a ese cambio: hace un campo que también entra, para reponer el que se va.' },
        { estado: { paso: 2 }, texto: 'Con el pulgar entrando en la pantalla, los dedos de la mano derecha giran en sentido horario.' },
        { estado: { paso: 3 }, texto: 'Si el campo subiera, la espira haría un campo que sale, contra el aumento: la corriente sería antihoraria.' },
        { estado: { paso: 4 }, texto: 'Con un imán pasa lo mismo: el polo norte que se acerca hace subir el flujo, y la espira le muestra otro norte y lo repele.' },
      ],
    },
    regla: {
      texto: 'Ley de Lenz: la corriente inducida circula de modo que su campo se opone al cambio del flujo. Si el flujo sube, su campo va contra el de afuera; si baja, lo acompaña.',
      ecuacion: [EP, ' = ', { llave: ['−N · ', frac(['Δ', FI], 'Δt')], nota: 'el «−»: contra el cambio', color: 'c-o' }],   // la llave sobre un solo «−» abría un hueco (23 dic)
      condicion: 'para que circule corriente hace falta un circuito conductor cerrado: en un anillo cortado o de plástico no circula.',
      voz: 'La espira no lucha contra el campo, sino contra su cambio.',
    },
    mundo: {
      hecho: 'Un tren que flota sobre corrientes inducidas',
      parrafos: [
        'Los trenes de levitación magnética flotan sobre su vía y pasan de 480 km/h. El SCMaglev, de Japón, lleva imanes muy fuertes, y en las paredes de la vía hay bobinas: las que lo levantan no reciben corriente de ninguna fuente.',
        ['Al pasar el tren, el flujo de cada bobina de la vía cambia y aparece una corriente inducida. Su campo se opone al cambio: empuja al imán del tren y lo levanta. Quieto o lento, el tren va sobre ruedas, como un avión al despegar.',
          { linea: [EP, ' = −N · Δ', FI, ' / Δt'] }],
      ],
      pregunta: {
        texto: '¿Por qué el tren necesita ruedas cuando va lento?',
        opciones: [
          { id: 'c', texto: 'Porque el flujo cambia lento y la corriente inducida es poca', correcta: true },
          { id: 'quieto', texto: 'Porque sus imanes se apagan al frenar', error: 'LZ-IMAN', siFuera: 'Los imanes siguen igual de fuertes. Lo que falta es rapidez: el flujo de las bobinas cambia lento y la fem es chica.' },
          { id: 'atrae', texto: 'Porque la vía lo atrae cuando va lento', error: 'IM-06', siFuera: 'La corriente inducida siempre va contra el cambio: empuja al imán que llega. Lento, solo empuja poco.' },
        ],
        porque: 'La fem es el ritmo del cambio del flujo: con el tren lento, el flujo cambia despacio y la corriente inducida no alcanza para levantarlo.',
      },
      fuente: 'Congressional Research Service, IF11834 (2021): más de 300 millas por hora; el SCMaglev usa suspensión electrodinámica.',
    },
    resuelve: {
      generar(sm) {
        const r = azar(sm + 900), q = casoLenz(sm % 3, r, true), [p1, p2] = porqueLenz(q);
        const pasos = [
          { tipo: 'pide', texto: q.tipo === 1 ? 'Piden si la espira atrae o repele al imán.' : 'Piden el sentido de la corriente inducida, mirando la pantalla.' },
          { tipo: 'datos', texto: q.tipo === 1 ? `Polo ${POLO[q.polo]}; el imán se ${q.mueve} ${q.mueve === 'acerca' ? 'a' : 'de'} la espira.` : q.tipo === 0 ? `El campo ${q.campo} y ${q.cambio}.` : `La espira ${LUGAR[q.lugar]} la región; el campo ${q.campo}.` },
          { tipo: 'regla', texto: 'La ley de Lenz: el campo de la espira va contra el cambio del flujo, no contra el campo.' },
          { tipo: 'cuentas', texto: [p1, ' ', p2] },
          { tipo: 'sentido', texto: q.tipo === 1 ? 'Si el imán se moviera al revés, la espira haría lo contrario: se opone al movimiento, sea cual sea el polo.' : 'Si el cambio fuera al revés, la corriente también lo sería: lo que manda es hacia dónde cambia el flujo.' },
        ];
        return { enunciado: textoLenz(q), datos: datosLenz(q), dibujo: figLenz(q, false), pasos, respuesta: [q.bien.charAt(0).toUpperCase() + q.bien.slice(1)] };
      },
    },
    ahoraTu: {
      generar(sm) {
        const r = azar(sm), q = casoLenz((sm + 1) % 3, r, false), [p1, p2] = porqueLenz(q);
        let ops;
        if (q.tipo === 1) {
          const mal = q.bien === 'lo repele' ? 'lo atrae' : 'lo repele';
          ops = [{ id: 'c', texto: q.bien, correcta: true },
            { id: 'siempre', texto: mal, error: q.mueve === 'aleja' ? 'IM-06' : 'LZ-ALREVES', siFuera: q.mueve === 'aleja' ? 'La espira no siempre rechaza: se opone al movimiento. Si el imán se va, lo retiene, y eso es atraerlo.' : 'Atraer haría subir aún más el flujo. La espira se opone a que se acerque: lo rechaza.' },
            { id: 'nada', texto: 'ni lo atrae ni lo repele', error: 'IM-05', siFuera: 'No se tocan, pero el flujo cambia, y en una espira de cobre cerrada eso basta para que circule corriente y haya fuerza.' }];
        } else {
          const alReves = q.bien === 'horaria' ? 'antihoraria' : 'horaria';
          ops = [{ id: 'c', texto: q.bien, correcta: true }];
          if (q.bien === 'no circula') ops.push({ id: 'h', texto: 'horaria', error: 'LZ-MUEVE', siFuera: 'Moverse no basta: toda adentro, el campo que la cruza no cambia, y sin cambio de flujo no hay corriente.' },
            { id: 'a', texto: 'antihoraria', error: 'LZ-MUEVE', siFuera: 'Moverse no basta: toda adentro, el campo que la cruza no cambia, y sin cambio de flujo no hay corriente.' });
          else ops.push({ id: 'inv', texto: alReves, error: q.x.induce === q.campo ? 'IM-06' : 'IM-04',
            siFuera: q.x.induce === q.campo ? 'Eso pone el campo de la espira contra el de afuera. Pero el flujo baja: la espira lo acompaña para reponer el que se va.' : 'Eso pone el campo de la espira a favor del aumento. La espira va contra el cambio: su campo va al revés del de afuera.' },
          { id: 'nada', texto: 'no circula', error: 'IM-05', siFuera: 'El campo no cambia de sentido, pero el flujo cambia, y eso basta para inducir corriente en una espira cerrada.' });
        }
        // Dos textos iguales («horaria» dos veces en el caso de adentro) no pasan: se dejan los distintos.
        const vistos = new Set(); ops = ops.filter(o => !vistos.has(o.texto) && vistos.add(o.texto));
        return { pregunta: textoLenz(q), datos: datosLenz(q), dibujo: figLenz(q, false), opciones: ops,
          solucion: { texto: [p1, ' ', p2], dibujo: figLenz(q, true) } };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: barra en movimiento. Una barra de ℓ = 0,5 m corre sobre dos rieles unidos por un foco de 2 Ω, en un campo
  // que entra. ε = B ℓ v, I = ε / R y F = B I ℓ salen de M.femMovimiento (motor). El juego no muestra la fuerza: se
  // reserva qué le pasa a la barra suelta (Predice; IM-12 y la fuerza que «ayuda» del motor, errores.fuerzaAyuda).
  // =====================================================================================================================
  const ELE = 0.5, RES = 2, EV = 14;
  const COL4 = { B: 'i', v: 'tinta', I: 'tinta', e: 'o', Bi: 'tinta', F: 'tinta' };
  const femBarra = (Bv, vv) => M.femMovimiento(Bv, ELE, vv, RES);
  // La flecha de v mide 14 px por m/s; el brillo del foco sigue a la potencia (1,25 W: brillo entero).
  const barraDib = (Bv, vv, x = 4, o = {}) => {
    const l = o.l || ELE, m = M.femMovimiento(Bv, l, vv, RES);   // o.l: el largo de la barra de un ejemplo (23 dic)
    return { datos: { modo: 'barra', colores: COL4, barra: { largo: 10, x, l, sentido: 'entra', v: vv, escalaV: EV, corriente: vv ? 'arriba' : null, brillo: Math.min(1, m.Pelectrica / 1.25), F: !!o.F },
      rotulo: o.rot ? `ε = ${f(m.fem, 2)} V` : undefined }, estado: {} };
  };
  const barraFig = (Bv, vv, x, o) => Object.assign({ pieza: 'fis-espira' }, barraDib(Bv, vv, x, o));
  // La barra avanza x = 1 + v·t metros (en cámara lenta) y vuelve a salir al llegar a 9 m.
  const xBarra = val => 1 + (val.v * val.t) % 8;

  // Ejemplos de la idea 4 (cuentas rehechas en la prueba). Letras de nivel 3: A, D, B, E, C.
  const ex41 = examen(0.3, [{ valor: 0.6, por: 'olvida dividir entre la resistencia' }, { valor: 1.2, por: 'multiplica la fem por la resistencia' },
    { valor: 0.075, por: 'divide entre 2 dos veces' }, { valor: 30, por: 'deja el largo en centímetros' }], x => `${talCual(x, 3)} A`, 'A');
  const ex42 = examen(0.2, [{ valor: 1, por: 'da la fem como si fuera la fuerza' }, { valor: 0.1, por: 'usa la fem en vez de la corriente' },
    { valor: 0.8, por: 'olvida el largo de la barra' }, { valor: 0.05, por: 'calcula la corriente como ε · R' }], x => `${talCual(x, 3)} N`, 'D');
  const ex43 = examen(2, [{ valor: 0.32, por: 'multiplica en vez de dividir' }, { valor: 1, por: 'olvida el largo' },
    { valor: 1.6, por: 'olvida el campo' }, { valor: 0.5, por: 'invierte la división' }], x => `${talCual(x, 2)} m/s`, 'B');
  const ex44 = examen(0.8, [{ valor: 0.2, por: 'da la fuerza, no la potencia' }, { valor: 0.05, por: 'divide la fuerza entre la rapidez' },
    { valor: 4.2, por: 'suma la fuerza y la rapidez' }, { valor: 0.4, por: 'divide entre 2 sin motivo' }], x => `${talCual(x, 2)} W`, 'E');
  const ex45 = examen(0.9, [{ valor: 0.09, por: 'pasa 30 cm a 0,03 m' }, { valor: 90, por: 'deja el largo en centímetros' },
    { valor: 0.15, por: 'olvida la rapidez' }, { valor: 1.8, por: 'olvida el campo' }], x => `${talCual(x, 2)} V`, 'C');
  const EJEMPLOS_BARRA = [
    { nivel: 1, titulo: 'La fem de la barra',
      enunciado: ['Una barra de 0,5 m corre a 4 m/s sobre dos rieles, en un campo de ', pB('0,6 T'), ' perpendicular. ¿Qué fem se induce?'],
      datos: [D.barra],
      figura: barraFig(0.6, 4, 4),
      solucion: [{ texto: 'Se reemplaza:', ecuacion: [EP, ' = 0,6 · 0,5 · 4 = ', pE('1,2 V')] }],
      respuesta: [EP, ' = ', pE('1,2 V')] },
    { nivel: 1, titulo: 'Más rápido',
      enunciado: ['Una barra de 0,2 m corre a 10 m/s en un campo de ', pB('0,5 T'), ' perpendicular. ¿Qué fem se induce?'],
      datos: [D.barra],
      solucion: [{ texto: 'Se reemplaza:', ecuacion: [EP, ' = 0,5 · 0,2 · 10 = ', pE('1 V')] }],
      respuesta: [EP, ' = ', pE('1 V')] },
    { nivel: 1, titulo: 'La corriente',
      enunciado: ['La barra de un circuito induce ', pE('1,2 V'), ' y el foco tiene 2 Ω. ¿Qué corriente circula?'],
      datos: [D.ohm],
      solucion: [{ texto: 'Como en un circuito:', ecuacion: ['I = 1,2 / 2 = ', neg('0,6 A')] }],
      respuesta: ['I = ', neg('0,6 A')] },
    { nivel: 1, titulo: 'La barra quieta',
      enunciado: ['Una barra de 0,5 m está quieta sobre los rieles, en un campo de ', pB('0,8 T'), '. ¿Qué fem se induce?'],
      datos: [D.barra],
      solucion: [{ texto: 'Quieta, no barre área: el flujo no cambia.', ecuacion: [EP, ' = 0,8 · 0,5 · 0 = ', pE('0')] }],
      respuesta: [EP, ' = ', pE('0 V')] },
    { nivel: 1, titulo: 'La fuerza sobre la barra',
      enunciado: ['Por una barra de 0,5 m circulan 0,6 A en un campo de ', pB('0,6 T'), ' perpendicular. ¿Qué fuerza le hace el campo?'],
      datos: [D.fuerzaL],
      solucion: [{ texto: 'Se reemplaza:', ecuacion: ['F = 0,6 · 0,6 · 0,5 = ', neg('0,18 N')] }],
      respuesta: ['F = ', neg('0,18 N'), ', contra la velocidad'] },
    { nivel: 2, titulo: 'El largo en centímetros',
      enunciado: ['Una barra de 40 cm corre a 5 m/s en un campo de ', pB('0,3 T'), ' perpendicular, unida a una resistencia de 3 Ω. ¿Qué corriente circula?'],
      datos: [D.barra, D.ohm, D.cm],
      solucion: [{ texto: 'El largo es 0,4 m:', ecuacion: [EP, ' = 0,3 · 0,4 · 5 = 0,6 V'] },
        { texto: 'La corriente:', ecuacion: ['I = 0,6 / 3 = ', neg('0,2 A')] }],
      respuesta: ['I = ', neg('0,2 A')] },
    { nivel: 2, titulo: 'La rapidez que hace falta',
      enunciado: ['Una barra de 0,5 m está en un campo de ', pB('0,4 T'), '. ¿A qué rapidez debe correr para inducir ', pE('1 V'), '?'],
      datos: [D.barra],
      solucion: [{ texto: 'Se despeja v:', ecuacion: ['v = 1 / (0,4 · 0,5) = ', neg('5 m/s')] }],
      respuesta: ['v = ', neg('5 m/s')] },
    { nivel: 2, titulo: 'La fuerza para empujarla',
      enunciado: ['Una barra de 0,5 m corre a 4 m/s en un campo de ', pB('0,6 T'), ', unida a un foco de 2 Ω, sin rozamiento. ¿Qué fuerza hay que hacer para que siga igual de rápido?'],
      datos: [D.barra, D.ohm, D.fuerzaL],
      solucion: [{ texto: 'La fem y la corriente:', ecuacion: [EP, ' = 0,6 · 0,5 · 4 = 1,2 V', SEP, 'I = 1,2 / 2 = 0,6 A'] },
        { texto: 'El campo la frena con F = 0,6 · 0,6 · 0,5 = 0,18 N. Para que no frene, hay que empujarla con lo mismo.' }],
      respuesta: ['F = ', neg('0,18 N'), ', hacia adelante'] },
    { nivel: 2, titulo: 'La potencia del foco',
      enunciado: ['Una barra induce ', pE('1,2 V'), ' y por el foco circulan 0,6 A. ¿Qué potencia recibe el foco?'],
      datos: [D.potencia],
      solucion: [{ texto: 'Se multiplica la fem por la corriente:', ecuacion: ['P = 1,2 · 0,6 = ', neg('0,72 W')] }],
      respuesta: ['P = ', neg('0,72 W')] },
    { nivel: 2, titulo: 'Doble rapidez',
      enunciado: ['Una barra induce ', pE('0,4 V'), ' sobre un foco de 2 Ω. Si corre al doble de rapidez, ¿qué corriente circula?'],
      datos: [D.barra, D.ohm],
      solucion: [{ texto: 'La fem es proporcional a v: con el doble de rapidez, 0,8 V.', ecuacion: ['I = 0,8 / 2 = ', neg('0,4 A')] }],
      respuesta: ['I = ', neg('0,4 A')] },
    { nivel: 3, titulo: 'Rieles con resistencia',
      enunciado: ['Una barra de 0,5 m corre a 3 m/s en un campo de ', pB('0,4 T'), ' perpendicular, sobre rieles unidos por 2 Ω. ¿Qué corriente circula?'],
      datos: [D.barra, D.ohm],
      alternativas: ex41.alternativas,
      solucion: [{ texto: 'La fem:', ecuacion: [EP, ' = 0,4 · 0,5 · 3 = 0,6 V'] },
        { texto: 'La corriente:', ecuacion: ['I = 0,6 / 2 = ', neg('0,3 A')] }, { texto: ex41.explica }],
      respuesta: [neg(ex41.letra), ', ', neg('0,3 A')] },
    { nivel: 3, titulo: 'La fuerza que frena',
      enunciado: ['Una barra de 0,25 m corre a 10 m/s en un campo de ', pB('0,4 T'), ', unida a 0,5 Ω. ¿Qué fuerza magnética la frena?'],
      datos: [D.barra, D.ohm, D.fuerzaL],
      alternativas: ex42.alternativas,
      solucion: [{ texto: 'La fem y la corriente:', ecuacion: [EP, ' = 0,4 · 0,25 · 10 = 1 V', SEP, 'I = 1 / 0,5 = 2 A'] },
        { texto: 'La fuerza:', ecuacion: ['F = 0,4 · 2 · 0,25 = ', neg('0,2 N')] }, { texto: ex42.explica }],
      respuesta: [neg(ex42.letra), ', ', neg('0,2 N')] },
    { nivel: 3, titulo: '¿Qué tan rápido?',
      enunciado: ['Una barra de 0,5 m induce ', pE('0,8 V'), ' en un campo de ', pB('0,8 T'), ' perpendicular. ¿A qué rapidez corre?'],
      datos: [D.barra],
      alternativas: ex43.alternativas,
      solucion: [{ texto: 'Se despeja v:', ecuacion: ['v = 0,8 / (0,8 · 0,5) = ', neg('2 m/s')] }, { texto: ex43.explica }],
      respuesta: [neg(ex43.letra), ', ', neg('2 m/s')] },
    { nivel: 3, titulo: 'La potencia para empujar',
      enunciado: ['Para que una barra siga a 4 m/s hay que empujarla con 0,2 N. ¿Qué potencia entrega quien la empuja?'],
      datos: [D.potencia],
      alternativas: ex44.alternativas,
      solucion: [{ texto: 'La fuerza por la rapidez:', ecuacion: ['P = 0,2 · 4 = ', neg('0,8 W')] },
        { texto: 'Esa potencia llega al circuito: es la que gasta la resistencia.' }, { texto: ex44.explica }],
      respuesta: [neg(ex44.letra), ', ', neg('0,8 W')] },
    { nivel: 3, titulo: 'Treinta centímetros',
      enunciado: ['Una barra de 30 cm corre a 6 m/s en un campo de ', pB('0,5 T'), ' perpendicular. ¿Qué fem se induce?'],
      datos: [D.barra, D.cm],
      alternativas: ex45.alternativas,
      solucion: [{ texto: 'El largo es 0,3 m:', ecuacion: [EP, ' = 0,5 · 0,3 · 6 = ', pE('0,9 V')] }, { texto: ex45.explica }],
      respuesta: [neg(ex45.letra), ', ', pE('0,9 V')] },
  ];
  // Figuras de los ejemplos que no traían (lector en frío, 23 dic): la barra con su largo, su campo y su rapidez.
  // Las de largo en centímetros (ejemplos 6 y 15) no llevan figura: «ℓ = 0,4 m» haría el paso de pasar a metros.
  [[1, 0.5, 10, 0.2], [7, 0.6, 4, 0.5], [10, 0.4, 3, 0.5], [11, 0.4, 10, 0.25]]
    .forEach(([k, Bv, vv, l]) => { EJEMPLOS_BARRA[k].figura = barraFig(Bv, vv, 4, { l }); });

  function casoBarra(tipo, r, resuelto) {
    return elegir(() => {
      const B = r.de(resuelto ? [0.5, 0.8] : [0.2, 0.4, 0.6, 1]), cm = r.de(resuelto ? [20, 50] : [10, 25, 40, 80]), v = r.de(resuelto ? [4, 10] : [2, 3, 5, 6, 8]);
      const R = r.de(resuelto ? [2, 4] : [0.5, 1, 5]), L = cm / 100, m = M.femMovimiento(B, L, v, R);
      const bien = tipo === 0 ? m.fem : tipo === 1 ? m.F : m.P;
      const err = tipo === 0 ? [m.errores.sinL, B * cm * v, B * L / v]
        : tipo === 1 ? [m.errores.FconV, B * m.I, B * m.I * cm]
          : [m.F, m.fem * v, m.fem * m.fem * R];
      return bien > 0 && [m.fem, m.I, m.F, m.P].every(x => exacto(x, 3)) && lejos(bien, x => f(x, 3), ...err) && { tipo, B, cm, L, v, R, m, bien, err };
    });
  }
  const textoBarra = q => [`Una barra de ${f(q.cm, 0)} cm corre a ${f(q.v, 0)} m/s sobre dos rieles, en un campo de `, pB(`${f(q.B)} T`), ' perpendicular',
    q.tipo === 0 ? '. ¿Qué fem se induce?' : `. Los rieles están unidos por ${f(q.R)} Ω. ${q.tipo === 1 ? '¿Qué fuerza magnética frena a la barra?' : '¿Qué potencia hay que entregar para que siga igual de rápido?'}`];
  const datosBarra = q => (q.tipo === 0 ? [D.barra, D.cm] : q.tipo === 1 ? [D.barra, D.ohm, D.fuerzaL, D.cm] : [D.barra, D.ohm, D.fuerzaL, D.potencia, D.cm]);
  const UNI = ['V', 'N', 'W'];
  const fmtB = t => x => `${f(x, 3)} ${UNI[t]}`;

  const barraIdea = {
    id: 'barra-movil',
    titulo: 'Barra en movimiento',
    pregunta: '¿Qué pasa con una barra que corre dentro de un campo?',
    temas: ['Fem en un conductor móvil'],
    pieza: 'fis-espira',
    aprendizaje: 'La barra barre área y da ε = B ℓ v; su corriente la frena con F = B I ℓ, y hay que empujarla.',
    actividad: 'Cambiar la rapidez de una barra y el campo, y mirar cuánto brilla el foco.',
    lee: {
      tarjetas: [
        { titulo: 'La barra sobre los rieles', texto: ['Dos rieles de metal están unidos por un foco. Sobre ellos corre una barra de metal de largo ℓ, con rapidez v. Todo está en un campo magnético que entra en la pantalla. Rieles, foco y barra forman una espira. La regla mide su avance, en metros; la separación de los rieles está agrandada.'],
          dibujo: barraFig(0.6, 2, 4) },
        { titulo: 'El área que crece', texto: ['Mientras la barra corre, el área de esa espira crece, y con ella crece el flujo. Por la ley de Faraday aparece una fem, que aquí se llama fem de movimiento, y por el foco circula corriente.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El foco brilla más cuanto más potencia recibe. Cambia la rapidez de la barra y el campo, y mira la fem ', EP, ' que se lee abajo.'] },
      ],
    },
    ejemplos: EJEMPLOS_BARRA,
    juega: {
      consigna: 'Una barra de 0,5 m corre sobre dos rieles unidos por un foco de 2 Ω. Cambia su rapidez y el campo.',
      mision: {
        texto: 'Logra una fem de 1,2 V.',
        logrado: val => Math.abs(femBarra(val.B, val.v).fem - 1.2) < 1e-9,
        bien: 'Listo. ¿Hay otra manera de lograrlo con otro campo?',
        pista: 'La fem es B por 0,5 por v: busca B · v = 2,4.',
      },
      voz: 'Mira el foco y la fem.',
      leyenda: [
        { s: BB, t: 'campo, entra en la pantalla' },
        { s: 'ℓ', t: 'largo de la barra (no está a escala)' },
        { s: 'v', t: 'rapidez de la barra' },
        { s: 'I', t: 'corriente por la barra' },
      ],
      controles: [
        { id: 'v', etiqueta: 'Rapidez, v', min: 1, max: 5, paso: 1, inicio: 2, unidad: 'm/s', decimales: 0 },
        { id: 'B', etiqueta: 'Campo, B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.6, unidad: 'T', decimales: 1 },
        { id: 't', etiqueta: 'Tiempo, t', min: 0, max: 8, paso: 0.25, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5 } },
      ],
      dibujo: val => barraDib(val.B, val.v, xBarra(val)),
      lectura: val => [EP, ` = ${f(val.B, 1)} · 0,5 · ${f(val.v, 0)} = ${f(femBarra(val.B, val.v).fem, 2)}\u00a0V`],
      minimo: 3,
      arrastres: [{ id: 'rapidez', etiqueta: 'punta de la flecha de v',
        donde: val => ESP().geometria(barraDib(val.B, val.v, xBarra(val)).datos).puntaV(val.v),
        mover: (pt, val) => ({ v: ESP().geometria(barraDib(val.B, val.v, xBarra(val)).datos).vDe(pt) }) }],
    },
    predice: {
      pregunta: 'La barra corre a 4 m/s y el foco brilla. En ese momento la sueltas: nadie la empuja y no hay rozamiento. ¿Qué le pasa a la barra?',
      opciones: [
        { id: 'c', texto: 'Va frenando poco a poco', correcta: true },
        { id: 'igual', texto: 'Sigue igual: no hay rozamiento', error: 'IM-12',
          siFuera: 'Sin rozamiento seguiría igual si nada la tocara. Pero por la barra circula corriente dentro de un campo, y el campo le hace una fuerza contra su movimiento.' },
        { id: 'acelera', texto: 'Acelera: la corriente la empuja', error: 'BA-EMPUJA',
          siFuera: 'Si la empujara, ganaría energía de la nada: más rapidez, más corriente, más empuje. La fuerza va contra el movimiento, como pide Lenz.' },
        { id: 'seco', texto: 'Se detiene de golpe', error: 'BA-SECO',
          siFuera: 'La fuerza baja con la rapidez: al ir más lenta, hay menos fem, menos corriente y menos fuerza. Por eso frena poco a poco, no de golpe.' },
      ],
      dibujo: barraFig(0.6, 4, 4),
      revelar: barraFig(0.6, 4, 4, { F: true }),
      coincide: 'Coincide: la corriente en la barra hace que el campo la empuje hacia atrás.',
    },
    mira: {
      haz: ['Mira el foco', 'Busca la fuerza en la barra', 'Suelta la barra', 'Empújala a 4 m/s'],
      datos: barraDib(0.6, 4, 4, { F: true }).datos,
      pasos: [
        { estado: {}, texto: 'En 1 s, la barra avanza 4 m y el área crece 0,5 · 4 = 2 m². El flujo crece B por eso cada segundo: esa es la fem.', ecuacion: [EP, ' = ', BB, ' · ℓ · v = 0,6 · 0,5 · 4 = 1,2 V'] },
        { estado: {}, texto: 'Por el foco de 2 Ω circula una corriente:', ecuacion: ['I = 1,2 / 2 = 0,6 A'] },
        { estado: {}, texto: 'La barra lleva corriente dentro de un campo: el campo le hace una fuerza. Por Lenz va contra el aumento del área, hacia atrás.', ecuacion: ['F = ', BB, ' · I · ℓ = 0,6 · 0,6 · 0,5 = 0,18 N'] },
        { estado: {}, texto: 'Suelta, la barra frena, y al ir más lenta la fuerza baja: frena cada vez menos, sin detenerse de golpe.' },
        { estado: {}, texto: 'Para que siga a 4 m/s, alguien la empuja con 0,18 N. Esa potencia es la que recibe el foco.', ecuacion: ['P = F · v = 0,18 · 4 = 0,72 W = ', EP, ' · I'] },
      ],
    },
    regla: {
      texto: 'Una barra que corre en un campo barre área, y su fem es el campo por el largo por la rapidez. Su corriente hace que el campo la frene: hay que empujarla.',
      ecuacion: [EP, ' = ', BB, ' · ℓ · v', SEP, 'F = ', BB, ' · I · ℓ'],
      condicion: 'la barra, el campo y la velocidad son perpendiculares entre sí; I = ε / R si el circuito tiene resistencia R.',
      voz: 'La energía del foco sale de quien empuja la barra.',
    },
    mundo: {
      hecho: 'Un cable de 20 km que se volvió una barra',
      parrafos: [
        'En 1996, el transbordador Columbia soltó un satélite atado a un cable conductor, que llegó a extenderse 19,7 km. Al cruzar el campo magnético de la Tierra a casi 8 km por segundo, el cable era una barra en movimiento.',
        ['Con un campo de unos 0,00003 T, la cuenta da miles de voltios entre sus puntas, y más tarde el cable se cortó:', { linea: [EP, ' = ', BB, ' · ℓ · v'] }],
      ],
      pregunta: {
        texto: 'Con el mismo campo y la misma rapidez, ¿qué fem habría dado un cable de la mitad de largo?',
        opciones: [
          { id: 'c', texto: 'La mitad', correcta: true },
          { id: 'doble', texto: 'El doble', error: 'BA-INV', siFuera: 'Con la mitad de largo, el cable barre la mitad de área por segundo: la fem baja a la mitad, no sube al doble.' },
          { id: 'igual', texto: 'La misma: el campo no cambió', error: 'BA-SIN-L', siFuera: 'El campo y la rapidez son los mismos, es cierto. Pero la fem también es proporcional al largo ℓ.' },
        ],
        porque: 'La fem es proporcional al largo: la mitad de cable, la mitad de fem.',
      },
      fuente: 'NASA, NTRS 20000025437: TSS-1R, misión STS-75 (1996), cable de 19 695 m. arXiv:2312.10575: 7800 m/s y 0,32 gauss.',
    },
    resuelve: {
      generar(sm) {
        const r = azar(sm + 900), q = casoBarra(sm % 3, r, true), m = q.m;
        const pasos = [
          { tipo: 'pide', texto: q.tipo === 0 ? ['Piden la fem ', EP, '.'] : q.tipo === 1 ? 'Piden la fuerza magnética F sobre la barra.' : 'Piden la potencia P para que la barra siga igual de rápido.' },
          { tipo: 'datos', texto: `Campo de ${f(q.B)} T; barra de ${f(q.cm, 0)} cm, que son ${f(q.L)} m; rapidez de ${f(q.v, 0)} m/s${q.tipo ? `; resistencia de ${f(q.R)} Ω` : ''}.` },
          { tipo: 'regla', texto: q.tipo === 0 ? 'La barra barre ℓ · v metros cuadrados por segundo.' : 'Primero la fem y la corriente; después la fuerza del campo sobre la barra con corriente.', ecuacion: q.tipo === 0 ? [EP, ' = ', BB, ' · ℓ · v'] : [EP, ' = ', BB, ' · ℓ · v', SEP, 'I = ', EP, ' / R', SEP, 'F = ', BB, ' · I · ℓ'] },
          { tipo: 'cuentas', texto: q.tipo === 0 ? 'Se reemplaza:' : `La fem es ${f(m.fem, 3)} V y la corriente, ${f(m.I, 3)} A.`,
            ecuacion: q.tipo === 0 ? [EP, ` = ${f(q.B)} · ${f(q.L)} · ${f(q.v, 0)} = `, pE(`${f(m.fem, 3)} V`)]
              : q.tipo === 1 ? [`F = ${f(q.B)} · ${f(m.I, 3)} · ${f(q.L)} = `, neg(`${f(m.F, 3)} N`)] : [`F = ${f(m.F, 3)} N`, SEP, `P = ${f(m.F, 3)} · ${f(q.v, 0)} = `, neg(`${f(m.P, 3)} W`)] },
          { tipo: 'sentido', texto: q.tipo === 0 ? `Con el largo en centímetros saldría ${f(q.err[1], 3)} V, cien veces más.` : q.tipo === 1 ? 'La fuerza va contra la velocidad: sin nadie que empuje, la barra frena.' : `La misma potencia sale de ε · I = ${f(m.fem, 3)} · ${f(m.I, 3)}: lo que entrega quien empuja llega al circuito.` },
        ];
        return { enunciado: textoBarra(q), datos: datosBarra(q), dibujo: q.L === ELE && q.v <= 8 ? barraFig(q.B, q.v, 4, { F: q.tipo > 0 }) : undefined, pasos,
          respuesta: q.tipo === 0 ? [EP, ' = ', pE(`${f(m.fem, 3)} V`)] : q.tipo === 1 ? ['F = ', neg(`${f(m.F, 3)} N`)] : ['P = ', neg(`${f(m.P, 3)} W`)] };
      },
    },
    ahoraTu: {
      generar(sm) {
        const r = azar(sm), q = casoBarra((sm + 1) % 3, r, false), m = q.m;
        let ds, sol;
        if (q.tipo === 0) {
          ds = [
            { id: 'sin-l', valor: q.err[0], error: 'BA-SIN-L', siFuera: t => `Multiplicar campo por rapidez está bien, pero falta el largo de la barra: el área barrida por segundo es ℓ · v. Sin ℓ sale ${t}.` },
            { id: 'cm', valor: q.err[1], error: 'BA-CM', siFuera: t => `La fórmula está bien, pero ${f(q.cm, 0)} cm son ${f(q.L)} m. Con los centímetros sale ${t}.` },
            { id: 'div', valor: q.err[2], error: 'FA-POR', siFuera: t => `Usar el campo y el largo está bien, pero más rapidez barre más área: v multiplica, no divide. Dividiendo sale ${t}.` },
          ];
          sol = { texto: `Con ℓ = ${f(q.L)} m:`, ecuacion: [EP, ` = ${f(q.B)} · ${f(q.L)} · ${f(q.v, 0)} = `, pE(`${f(m.fem, 3)} V`)] };
        } else if (q.tipo === 1) {
          ds = [
            { id: 'conv', valor: q.err[0], error: 'BA-FV', siFuera: t => `La fórmula de la fuerza está bien, pero va la corriente I, no la rapidez. Con v sale ${t}.` },
            { id: 'sin-l', valor: q.err[1], error: 'BA-SIN-L', siFuera: t => `Usar el campo y la corriente está bien, pero falta el largo de la barra. Sin ℓ sale ${t}.` },
            { id: 'cm', valor: q.err[2], error: 'BA-CM', siFuera: t => `La corriente está bien, pero en F = B I ℓ el largo va en metros: ${f(q.L)} m. Con centímetros sale ${t}.` },
          ];
          sol = { texto: `La fem es ${f(m.fem, 3)} V y la corriente, ${f(m.I, 3)} A:`, ecuacion: [`F = ${f(q.B)} · ${f(m.I, 3)} · ${f(q.L)} = `, neg(`${f(m.F, 3)} N`)] };
        } else {
          ds = [
            { id: 'fuerza', valor: q.err[0], error: 'BA-F', siFuera: t => `Calcular la fuerza está bien, pero piden la potencia: falta multiplicar por la rapidez. Sin la rapidez sale ${t}.` },
            { id: 'fem-v', valor: q.err[1], error: 'BA-EV', siFuera: t => `Multiplicar por la rapidez está bien, pero va la fuerza, no la fem. Con la fem sale ${t}.` },
            { id: 'e2r', valor: q.err[2], error: 'BA-E2R', siFuera: t => `La fem está bien, pero en un circuito la potencia es ε² / R, no ε² por R. Multiplicando sale ${t}.` },
          ];
          sol = { texto: `La corriente es ${f(m.I, 3)} A y la fuerza, ${f(m.F, 3)} N:`, ecuacion: [`P = ${f(m.F, 3)} · ${f(q.v, 0)} = `, neg(`${f(m.P, 3)} W`)] };
        }
        return { pregunta: textoBarra(q), datos: datosBarra(q), opciones: opciones(q.bien, ds, fmtB(q.tipo)), solucion: sol };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: generador y valor eficaz. Juego: la fem ε(t) = ε_máx sen(2π f t) de una bobina de N vueltas con B · A =
  // 0,004 Wb (0,2 T y 0,02 m²), con ε_máx = N B A ω de M.generador. El juego no muestra el eficaz: se reserva qué voltaje
  // continuo calienta igual que una alterna de 311 V de pico (Predice; AC-PROMEDIO, AC-MITAD, AC-PICO).
  // =====================================================================================================================
  const BG = 0.2, AG = 0.02, R2 = Math.SQRT2;
  const gen = (N, fr) => M.generador(N, BG, AG, 2 * Math.PI * fr);
  // Curva de la fem en un segundo (81 puntos), con el eje de la fem fijo para que el tamaño de la onda se compare.
  const sen = (Vm, fr, o = {}) => {
    const pts = [];
    for (let k = 0; k <= 160; k++) { const t = k / 160; pts.push([t, Vm * Math.sin(2 * Math.PI * fr * t)]); }
    const tope = o.tope || 45;
    return Object.assign({
      x: { min: 0, max: 1, paso: 0.25, nombre: 't', unidad: 's', decimales: 2 },
      y: { min: -tope, max: tope, paso: tope / 3, cada: 1, nombre: 'ε', unidad: 'V', decimales: 0, color: 'o' },
      curvas: [{ puntos: pts, color: 'o' }],
    }, o.extra || {});
  };
  // La toma de casa: 60 Hz, un período de 1/60 s ≈ 16,7 ms. El eje del tiempo va en milisegundos y muestra tres vueltas en
  // 50 ms (lector en frío, 23 dic: antes dibujaba una vuelta en 1 s, que es 1 Hz).
  const F_RED = 60, MS_TOMA = 50, T_MS = MS_TOMA / 3;   // 3 períodos de 1000/60 ms
  const vToma = tms => 311 * Math.sin(2 * Math.PI * F_RED * tms / 1000);
  const curvaToma = desde => ({ puntos: Array.from({ length: 241 }, (_, k) => [k / 240 * MS_TOMA, vToma(k / 240 * MS_TOMA)]), color: 'o', desde });
  const toma = (o = {}) => Object.assign({
    x: { min: 0, max: MS_TOMA, paso: 10, nombre: 't', unidad: 'ms', decimales: 0 },
    y: { min: -400, max: 400, paso: 200, nombre: 'ε', unidad: 'V', decimales: 0, color: 'o' },   // con paso 100 solo cabía el 0
    curvas: [curvaToma()],
  }, o);
  // El generador en la mesa de fis-iman: dos imanes y una espira de canto entre ellos, con su manivela.
  const generadorFig = () => FIG({ vista: { x0: -10, x1: 10, y0: -6, y1: 6 },
    imanes: [{ x: -7, y: 0, largo: 4, alto: 3, norte: 'der' }, { x: 7, y: 0, largo: 4, alto: 3, norte: 'der' }],   // norte frente a sur: B va a la derecha
    zonas: [{ x0: -4.6, x1: 4.6, y0: -2.6, y1: 2.6, sentido: 'derecha', borde: false }],
    contornos: [{ puntos: [[-0.6, -3.4], [0.6, -3.4], [0.6, 3.4], [-0.6, 3.4]], cerrar: true, color: 'tinta', grosor: 3 }],
    lineas: [{ puntos: [[0, -3.4], [0, -5], [2.4, -5]], color: 'tinta', grosor: 2.5 }],
    textos: [{ x: 3.4, y: -5.4, t: 'manivela', ancla: 'start', peso: 600, tam: 11 }],
    circulos: [{ c: [0, 0], r: 3.6, color: 'tinta', punteada: true, puntas: [{ ang: 90, giro: 1 }] }],
    alt: 'Una espira entre dos imanes, que gira con una manivela.' });

  // Ejemplos de la idea 5 (cuentas rehechas en la prueba). Letras de nivel 3: C, E, A, D, B.
  const ex51 = examen('100 V', [{ valor: 'unos 141 V', por: 'toma el pico, 100√2 ≈ 141 V, como si fuera el eficaz' }, { valor: '200 V', por: 'multiplica por √2 en vez de dividir' },
    { valor: '0 V', por: 'toma el promedio con signo' }, { valor: 'unos 70,7 V', por: 'divide entre 2 el pico' }], x => x, 'C');
  // Nivel 3 de dos pasos (auditoría, 23 dic: antes pedía el pico con otros números que el ejemplo 6 y daba lo mismo).
  const ex52 = examen('unos 44,5 V', [{ valor: 'unos 7,1 V', por: 'usa f en vez de ω: olvida el 2π' }, { valor: 'unos 0,45 V', por: 'olvida las 100 vueltas' },
    { valor: 'unos 22,3 V', por: 'usa π en vez de 2π' }, { valor: '62,8 V', por: 'da el pico, no el eficaz' }], x => x, 'E');
  const ex53 = examen('2 A', [{ valor: 'unos 2,8 A', por: 'usa el pico, no el eficaz' }, { valor: '1 A', por: 'divide además entre 2' },
    { valor: '0 A', por: 'toma el promedio con signo' }, { valor: '4 A', por: 'multiplica por √2 en vez de dividir' }], x => x, 'A');
  const ex54 = examen('400 W', [{ valor: '800 W', por: 'usa el pico de la corriente' }, { valor: '200 W', por: 'divide el pico entre 2 en vez de entre √2: I = √2 A' },
    { valor: '0 W', por: 'cree que la potencia media de la alterna es cero' }, { valor: 'unos 566 W', por: 'multiplica por √2' }], x => x, 'D');
  const ex55 = examen('el doble', [{ valor: 'el mismo', por: 'cree que el pico no depende de la rapidez' }, { valor: 'la mitad', por: 'cree que girar rápido da menos tiempo para inducir' },
    { valor: 'el cuádruple', por: 'eleva al cuadrado la rapidez' }, { valor: '√2 veces', por: 'confunde con el paso a eficaz' }], x => x, 'B');
  const EJEMPLOS_GEN = [
    { nivel: 1, titulo: 'Del pico al eficaz',
      enunciado: ['Una fem alterna senoidal tiene un pico de ', pE('220√2 V'), '. ¿Cuál es su valor eficaz?'],
      datos: [D.eficaz],
      solucion: [{ texto: 'Se divide el pico entre √2:', ecuacion: [EEF, ' = 220√2 / √2 = ', pE('220 V')] }],
      respuesta: [EEF, ' = ', pE('220 V')] },
    { nivel: 1, titulo: 'Del eficaz al pico',
      enunciado: ['Un voltaje alterno senoidal tiene un valor eficaz de ', pE('110 V'), '. ¿Cuál es su pico?'],
      datos: [D.eficaz, D.raiz2],
      solucion: [{ texto: 'El pico es el eficaz por √2:', ecuacion: [EMAX, ' = 110 · 1,41 ≈ ', pE('155 V')] }],
      respuesta: [EMAX, ' = 110√2 ≈ ', pE('155 V')] },
    { nivel: 1, titulo: 'La rapidez angular',
      enunciado: ['La bobina de un generador da 60 vueltas por segundo. ¿Cuál es su rapidez angular?'],
      datos: ['ω = 2π · f', D.pi],
      solucion: [{ texto: 'Cada vuelta son 2π radianes:', ecuacion: ['ω = 2π · 60 = 120π ≈ ', neg('377 rad/s')] }],
      respuesta: ['ω = 120π ≈ ', neg('377 rad/s')] },
    { nivel: 1, titulo: 'El pico del generador',
      enunciado: ['Una bobina de 50 vueltas, de 0,1 m², gira a 20 rad/s en un campo de ', pB('0,4 T'), '. ¿Cuál es el pico de su fem?'],
      datos: [D.pico],
      solucion: [{ texto: 'Se reemplaza:', ecuacion: [EMAX, ' = 50 · 0,4 · 0,1 · 20 = ', pE('40 V')] }],
      respuesta: [EMAX, ' = ', pE('40 V')] },
    { nivel: 1, titulo: 'Corriente eficaz',
      enunciado: ['Una corriente alterna senoidal tiene un pico de ', '3√2 A. ¿Cuál es su valor eficaz?'],
      datos: [D.eficaz],
      solucion: [{ texto: 'Se divide entre √2:', ecuacion: [sub('I', 'ef'), ' = 3√2 / √2 = ', neg('3 A')] }],
      respuesta: [sub('I', 'ef'), ' = ', neg('3 A')] },
    { nivel: 2, titulo: 'Con la frecuencia',
      enunciado: ['Una bobina de 200 vueltas, de 0,05 m², da 10 vueltas por segundo en un campo de ', pB('0,1 T'), '. ¿Cuál es el pico de su fem?'],
      datos: [D.pico, D.pi],
      solucion: [{ texto: 'La rapidez angular:', ecuacion: ['ω = 2 · 3,14 · 10 = 62,8 rad/s'] },
        { texto: 'Primero N · B · A = 200 · 0,1 · 0,05 = 1; después, el pico:', ecuacion: [EMAX, ' = 1 · 62,8 = ', pE('62,8 V')] }],
      respuesta: [EMAX, ' = ', pE('62,8 V')] },
    { nivel: 2, titulo: 'Corriente por una resistencia',
      enunciado: ['Un generador de fem con pico ', pE('100√2 V'), ' alimenta una resistencia de 25 Ω. ¿Cuál es la corriente eficaz?'],
      datos: [D.eficaz, D.ohm],
      solucion: [{ texto: 'El eficaz de la fem es 100 V:', ecuacion: [sub('I', 'ef'), ' = 100 / 25 = ', neg('4 A')] }],
      respuesta: [sub('I', 'ef'), ' = ', neg('4 A')] },
    { nivel: 2, titulo: 'Potencia media',
      enunciado: ['Una terma recibe ', pE('220 V'), ' eficaces y 10 A eficaces. ¿Qué potencia media consume?'],
      datos: [D.pIef],
      solucion: [{ texto: 'Con los valores eficaces, como en continua:', ecuacion: ['P = 220 · 10 = ', neg('2200 W')] }],
      respuesta: ['P = ', neg('2200 W')] },
    { nivel: 2, titulo: 'Doble de vueltas',
      enunciado: ['Un generador da una fem de ', pE('30 V'), ' de pico. Se rehace su bobina con el doble de vueltas y gira igual. ¿Cuál es el nuevo pico?'],
      datos: [D.pico],
      solucion: [{ texto: 'El pico es proporcional a N: con el doble de vueltas, el doble de pico.', ecuacion: [EMAX, ' = 2 · 30 = ', pE('60 V')] }],
      respuesta: [EMAX, ' = ', pE('60 V')] },
    { nivel: 2, titulo: 'El periodo',
      enunciado: ['La fem de un generador cambia de sentido 100 veces por segundo. ¿Cuántas vueltas da por segundo?'],
      datos: ['La fem cambia de sentido dos veces en cada vuelta'],
      solucion: [{ texto: 'En cada vuelta cambia de sentido dos veces: 100 / 2 = 50 vueltas por segundo.' }],
      respuesta: ['f = ', neg('50 Hz')] },
    { nivel: 3, titulo: 'Pico de 100√2',
      enunciado: ['Una fem alterna senoidal tiene un pico de ', pE('100√2 V'), '. ¿Cuál es su valor eficaz?'],
      datos: [D.eficaz, D.raiz2],
      alternativas: ex51.alternativas,
      solucion: [{ texto: 'Se divide el pico entre √2:', ecuacion: [EEF, ' = 100√2 / √2 = ', pE('100 V')] }, { texto: ex51.explica }],
      respuesta: [neg(ex51.letra), ', ', pE('100 V')] },
    { nivel: 3, titulo: 'Del generador al eficaz',
      enunciado: ['Una bobina de 100 vueltas, de 0,05 m², da 10 vueltas por segundo en un campo de ', pB('0,2 T'), '. ¿Cuál es el valor eficaz de su fem?'],
      datos: [D.pico, D.pi, D.eficaz, D.raiz2],
      alternativas: ex52.alternativas,
      solucion: [{ texto: 'La rapidez angular es 2 · 3,14 · 10 = 62,8 rad/s, y N · B · A = 100 · 0,2 · 0,05 = 1:', ecuacion: [EMAX, ' = 1 · 62,8 = 62,8 V'] },
        { texto: 'El eficaz es el pico entre √2:', ecuacion: [EEF, ' = 62,8 / 1,41 ≈ ', pE('44,5 V')] }, { texto: ex52.explica }],
      respuesta: [neg(ex52.letra), ', ', pE('unos 44,5 V')] },
    { nivel: 3, titulo: 'La corriente de una plancha',
      enunciado: ['Un voltaje alterno de pico ', pE('220√2 V'), ' alimenta una plancha de 110 Ω. ¿Cuál es la corriente eficaz?'],
      datos: [D.eficaz, D.ohm, D.raiz2],
      alternativas: ex53.alternativas,
      solucion: [{ texto: 'El eficaz es 220 V:', ecuacion: [sub('I', 'ef'), ' = 220 / 110 = ', neg('2 A')] }, { texto: ex53.explica }],
      respuesta: [neg(ex53.letra), ', ', neg('2 A')] },
    { nivel: 3, titulo: 'Potencia con el pico',
      enunciado: ['Por una resistencia de 100 Ω pasa una corriente alterna de pico ', '2√2 A. ¿Qué potencia media consume?'],
      datos: [D.eficaz, ['P = ', sub('I', 'ef'), '² · R'], D.raiz2],
      alternativas: ex54.alternativas,
      solucion: [{ texto: 'La corriente eficaz es 2 A:', ecuacion: ['P = 2² · 100 = ', neg('400 W')] }, { texto: ex54.explica }],
      respuesta: [neg(ex54.letra), ', ', neg('400 W')] },
    { nivel: 3, titulo: 'Girar al doble',
      enunciado: ['La bobina de un generador pasa a girar al doble de rapidez angular. ¿Cómo cambia el pico de su fem?'],
      datos: [D.pico],
      alternativas: ex55.alternativas,
      solucion: [{ texto: 'El pico es proporcional a ω: al doble de rapidez, el flujo cambia el doble de rápido y el pico es el doble.' }, { texto: ex55.explica }],
      respuesta: [neg(ex55.letra), ', el doble'] },
  ];

  function casoGen(tipo, r, resuelto) {
    if (tipo === 0) {
      const X = r.de(resuelto ? [50, 120] : [10, 20, 60, 100, 220]), pideEf = resuelto ? true : r() < 0.6;
      const g = M.generador(1, 1, 1, X * R2);   // un pico de X√2: su eficaz es X (el motor divide entre √2)
      return { tipo, X, pideEf, ef: g.eficaz, g };
    }
    if (tipo === 1) return elegir(() => {
      const N = r.de(resuelto ? [100, 500] : [50, 200, 250]), B = r.de([0.1, 0.2, 0.5]), A = r.de([0.01, 0.02, 0.05]), fr = r.de(resuelto ? [10, 50] : [5, 20, 60]);
      const w = 2 * 3.14 * fr, g = M.generador(N, B, A, w), bien = g.femMax;
      const err = [N * B * A * fr, g.errores.sinN, g.eficaz];
      return exacto(bien, 2) && bien >= 1 && lejos(bien, x => f(x, 2), ...err) && { tipo, N, B, A, fr, w, bien, err };
    });
    return elegir(() => {
      const X = r.de(resuelto ? [100, 220] : [50, 120, 200, 240]), R = r.de([10, 20, 25, 40, 50]);
      const g = M.generador(1, 1, 1, X * R2), bien = g.eficaz / R;
      return exacto(bien, 2) && { tipo, X, R, bien, err: [X * R2 / R, X / 2 / R, X * R] };
    });
  }
  const textoGen = q => (q.tipo === 0
    ? (q.pideEf ? ['Una fem alterna senoidal tiene un pico de ', pE(`${f(q.X, 0)}√2 V`), '. ¿Cuál es su valor eficaz?'] : ['Una fem alterna senoidal tiene un valor eficaz de ', pE(`${f(q.X, 0)} V`), '. ¿Cuál es su pico?'])
    : q.tipo === 1 ? [`Una bobina de ${f(q.N, 0)} vueltas, de ${f(q.A)} m², da ${f(q.fr, 0)} vueltas por segundo en un campo de `, pB(`${f(q.B)} T`), '. ¿Cuál es el pico de su fem?']
      : ['Un generador de fem con pico ', pE(`${f(q.X, 0)}√2 V`), ` alimenta una resistencia de ${f(q.R, 0)} Ω. ¿Cuál es la corriente eficaz?`]);
  const datosGen = q => (q.tipo === 0 ? [D.eficaz, D.raiz2] : q.tipo === 1 ? [D.pico, D.pi] : [D.eficaz, D.ohm]);

  const generador = {
    id: 'generador',
    titulo: 'Generador y valor eficaz',
    pregunta: '¿Cómo es la fem de una bobina que gira?',
    temas: ['Generador de corriente alterna y valores eficaces'],
    pieza: 'ejes',
    aprendizaje: 'Una bobina que gira da una fem senoidal de pico N B A ω; su valor eficaz es ese pico entre √2.',
    actividad: 'Cambiar las vueltas de una bobina y lo rápido que gira, y mirar su fem.',
    lee: {
      tarjetas: [
        { titulo: 'El generador', texto: ['Un generador hace girar una bobina entre dos imanes. Al girar, la bobina queda de frente al campo, después de canto, después de frente por la otra cara: su flujo sube y baja sin parar, y aparece una fem.'],
          dibujo: generadorFig() },
        { titulo: 'La corriente alterna', texto: ['Esa fem cambia de sentido dos veces por vuelta: da corriente alterna, la de los enchufes. Su gráfica es una onda, una senoide. Su valor más alto es el pico, ', EMAX, '; f son los giros por segundo y ω = 2π · f, la rapidez angular.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El campo es de 0,2 T y cada vuelta de alambre encierra 0,02 m²: B · A = 0,004 Wb. Cambia las vueltas de alambre N y los giros por segundo f, y mira cómo cambian la altura de la onda y cuántas ondas caben en un segundo.'] },
      ],
    },
    ejemplos: EJEMPLOS_GEN,
    juega: {
      consigna: 'Una bobina gira en un campo de 0,2 T; cada vuelta encierra 0,02 m². Cambia sus vueltas de alambre y sus giros por segundo.',
      mision: {
        texto: 'Haz que el pico de la fem pase de 20 V.',
        logrado: val => gen(val.N, val.fr).femMax > 20,
        bien: 'Listo: más vueltas o más rapidez, más pico. ¿Hay otra combinación?',
        pista: 'Mira la altura de la onda en la escala de la izquierda.',
      },
      voz: 'Mira la altura de la onda.',
      leyenda: [
        { s: EP, t: 'fem de la bobina, en voltios' },
        { s: 't', t: 'tiempo, en segundos' },
        { s: 'N', t: 'vueltas de alambre de la bobina' },
        { s: 'f', t: 'giros de la bobina por segundo, en hertz' },
      ],
      controles: [
        { id: 'N', etiqueta: 'Vueltas de alambre, N', min: 100, max: 400, paso: 100, inicio: 200, decimales: 0 },
        { id: 'fr', etiqueta: 'Giros por segundo, f', min: 1, max: 4, paso: 1, inicio: 1, unidad: 'Hz', decimales: 0 },
        { id: 't', etiqueta: 'Tiempo, t', min: 0, max: 1, paso: 0.01, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.2 } },
      ],
      // El punto recorre la curva: ε(t) = ε_máx · sen(2π f t), con el ε_máx del motor (la misma función que la dibuja).
      dibujo: val => { const Vm = gen(val.N, val.fr).femMax; return { datos: sen(Vm, val.fr, { extra: { puntos: [{ x: val.t, y: Vm * Math.sin(2 * Math.PI * val.fr * val.t), color: 'o', guias: true }] } }), estado: {} }; },
      lectura: val => { const Vm = gen(val.N, val.fr).femMax; return [EP, ` = ${f(Vm * Math.sin(2 * Math.PI * val.fr * val.t), 1)}\u00a0V ahora; pico ${f(Vm, 1)}\u00a0V`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El voltaje de una toma de casa sube hasta 311 V, baja hasta −311 V y vuelve, sesenta veces por segundo. ¿Qué voltaje continuo, de una batería, calentaría igual a una terma?',
      opciones: [
        { id: 'c', texto: 'Unos 220 V', correcta: true },
        { id: 'promedio', texto: '0 V: lo que sube, baja', error: 'AC-PROMEDIO',
          siFuera: 'El promedio con signo es 0, es cierto. Pero la terma calienta igual con la corriente en un sentido que en el otro: no se anulan.' },
        { id: 'mitad', texto: 'Unos 155 V, la mitad del pico', error: 'AC-MITAD',
          siFuera: 'La mitad sería cierta si el calor siguiera al voltaje. Pero sigue a su cuadrado, que pesa más los valores altos: queda el pico entre √2.' },
        { id: 'pico', texto: '311 V', error: 'AC-PICO',
          siFuera: 'El pico dura un instante; la mayor parte del tiempo el voltaje es menor. Una batería de 311 V calentaría más.' },
      ],
      dibujo: { datos: toma(), estado: {} },
      revelar: { datos: toma({ curvas: [curvaToma(), { puntos: [[0, 220], [MS_TOMA, 220]], color: 'o', discontinua: true, rotulo: 'continua de 220 V', en: [0.55 * MS_TOMA, 290] }] }), estado: {} },
      coincide: 'Coincide: unos 220 V continuos calientan igual que la alterna de 311 V de pico.',
    },
    mira: {
      haz: ['Compara las dos áreas', 'Mira cuánto calienta', 'Saca el valor eficaz', 'Busca qué sube el pico'],
      datos: toma({
        areas: [{ puntos: Array.from({ length: 41 }, (_, k) => [k / 80 * T_MS, vToma(k / 80 * T_MS)]), color: 'o', rotulo: '+', desde: 1 },
          { puntos: Array.from({ length: 41 }, (_, k) => [(0.5 + k / 80) * T_MS, vToma((0.5 + k / 80) * T_MS)]), color: 'o', rotulo: '−', desde: 1 }],
        curvas: [curvaToma(), { puntos: [[0, 220], [MS_TOMA, 220]], color: 'o', discontinua: true, rotulo: 'eficaz: 220 V', en: [0.55 * MS_TOMA, 290], desde: 3 }],
      }),
      pasos: [
        { estado: { corte: 0 }, texto: 'Aquí se ven tres vueltas del voltaje, en 50 milisegundos: cada una dura 1/60 de segundo, unos 16,7 ms. Va de +311 V a −311 V.', ecuacion: [EP, ' = 311 · sen(ωt)'] },
        { estado: { corte: 1 }, texto: 'El área de arriba anula a la de abajo: el promedio con signo es 0. Pero la terma calienta en los dos sentidos.' },
        { estado: { corte: 2 }, texto: 'El calor sigue a ε², que siempre es positivo. En una senoide, su promedio es la mitad del pico al cuadrado.', ecuacion: ['promedio de ', { sup: [EP, '2'] }, ' = ', frac({ sup: ['311', '2'] }, '2')] },
        { estado: { corte: 3 }, texto: 'El voltaje continuo que da ese mismo calor es la raíz: el valor eficaz.', ecuacion: [EEF, ' = ', frac('311', { raiz: '2' }), ' ≈ 220 V'] },
        { estado: { corte: 3 }, texto: 'El pico lo pone el generador: más vueltas, más campo, más área o más rapidez, más pico.', ecuacion: [EMAX, ' = N · ', BB, ' · A · ω'] },
      ],
    },
    regla: {
      texto: 'Una bobina que gira en un campo da una fem senoidal. Su pico crece con las vueltas, el campo, el área y la rapidez angular; su valor eficaz es el pico entre √2.',
      ecuacion: [EMAX, ' = N · ', BB, ' · A · ω', SEP, EEF, ' = ', { llave: [frac(EMAX, { raiz: '2' })], nota: 'pico entre √2', color: 'c-o' }],
      condicion: 'la bobina gira con rapidez constante y la fem es senoidal; ω = 2π · f. Con la corriente vale lo mismo: su eficaz es su pico entre √2.',
      voz: 'El eficaz es el continuo que calienta igual.',
    },
    mundo: {
      hecho: 'Redes de 60 y redes de 50',
      parrafos: [
        'La red eléctrica de un país funciona a 60 Hz o a 50 Hz. En una red de 60 Hz, los generadores de las centrales giran de modo que la corriente da 60 ciclos por segundo; en una de 50 Hz, da 50.',
        ['En cada ciclo, la fem sube, baja, cambia de sentido y vuelve a empezar. Con 60 ciclos por segundo, la rapidez angular de la red es:', { linea: ['ω = 2π · 60 ≈ 377 rad/s'] }],
      ],
      pregunta: {
        texto: 'Con 60 ciclos por segundo, ¿cuántas veces por segundo cambia de sentido la corriente?',
        opciones: [
          { id: 'c', texto: '120 veces', correcta: true },
          { id: 'f', texto: '60 veces', error: 'AC-F', siFuera: 'En cada ciclo la corriente va y vuelve: cambia de sentido dos veces, no una.' },
          { id: 'mitad', texto: '30 veces', error: 'AC-F2', siFuera: 'Dividir entre 2 va al revés: cada ciclo tiene dos cambios de sentido, así que son el doble.' },
        ],
        porque: 'Cada ciclo tiene dos cambios de sentido: 2 · 60 = 120.',
      },
      fuente: '«A rotary frequency converter model…» (arXiv:1810.06876): las redes públicas funcionan a 50 Hz o a 60 Hz.',
    },
    resuelve: {
      generar(sm) {
        const r = azar(sm + 900), q = casoGen(sm % 3, r, true);
        const pasos = q.tipo === 0 ? [
          { tipo: 'pide', texto: ['Piden el valor eficaz ', EEF, '.'] },
          { tipo: 'datos', texto: `El pico es ${f(q.X, 0)}√2 V y la fem es senoidal.` },
          { tipo: 'regla', texto: 'En una senoide, el eficaz es el pico entre √2.', ecuacion: [EEF, ' = ', EMAX, ' / √2'] },
          { tipo: 'cuentas', texto: 'El √2 se simplifica:', ecuacion: [EEF, ` = ${f(q.X, 0)}√2 / √2 = `, pE(`${f(q.ef, 0)} V`)] },
          { tipo: 'sentido', texto: 'El eficaz es menor que el pico, porque el voltaje pasa la mayor parte del tiempo por debajo del pico.' },
        ] : q.tipo === 1 ? [
          { tipo: 'pide', texto: ['Piden el pico ', EMAX, '.'] },
          { tipo: 'datos', texto: `${f(q.N, 0)} vueltas de ${f(q.A)} m², en ${f(q.B)} T, a ${f(q.fr, 0)} vueltas por segundo.` },
          { tipo: 'regla', texto: 'Primero la rapidez angular; después el pico.', ecuacion: ['ω = 2π · f', SEP, EMAX, ' = N · ', BB, ' · A · ω'] },
          { tipo: 'cuentas', texto: `ω = 2 · 3,14 · ${f(q.fr, 0)} = ${f(q.w, 2)} rad/s.`, ecuacion: [EMAX, ` = ${f(q.N, 0)} · ${f(q.B)} · ${f(q.A)} · ${f(q.w, 2)} = `, pE(`${f(q.bien, 2)} V`)] },
          { tipo: 'sentido', texto: `Con f en lugar de ω saldría ${f(q.err[0], 2)} V: faltaría el 2π.` },
        ] : [
          { tipo: 'pide', texto: 'Piden la corriente eficaz.' },
          { tipo: 'datos', texto: `La fem tiene un pico de ${f(q.X, 0)}√2 V; la resistencia es ${f(q.R, 0)} Ω.` },
          { tipo: 'regla', texto: 'Con valores eficaces, la resistencia cumple I = V / R, como en continua.', ecuacion: [EEF, ' = ', EMAX, ' / √2', SEP, sub('I', 'ef'), ' = ', EEF, ' / R'] },
          { tipo: 'cuentas', texto: `El eficaz es ${f(q.X, 0)} V:`, ecuacion: [sub('I', 'ef'), ` = ${f(q.X, 0)} / ${f(q.R, 0)} = `, neg(`${f(q.bien, 2)} A`)] },
          { tipo: 'sentido', texto: 'Con el pico saldría el pico de la corriente, √2 veces mayor que el eficaz.' },
        ];
        return { enunciado: textoGen(q), datos: datosGen(q), pasos,
          respuesta: q.tipo === 0 ? [EEF, ' = ', pE(`${f(q.ef, 0)} V`)] : q.tipo === 1 ? [EMAX, ' = ', pE(`${f(q.bien, 2)} V`)] : [sub('I', 'ef'), ' = ', neg(`${f(q.bien, 2)} A`)] };
      },
    },
    ahoraTu: {
      generar(sm) {
        const r = azar(sm), q = casoGen((sm + 1) % 3, r, false);
        let ops, sol;
        if (q.tipo === 0 && q.pideEf) {
          ops = opciones(`${f(q.ef, 0)} V`, [
            { id: 'por', texto: `${f(2 * q.X, 0)} V`, error: 'AC-PICO', siFuera: t => `Usar √2 está bien, pero el eficaz es menor que el pico: se divide entre √2, no se multiplica. Multiplicando sale ${t}.` },
            { id: 'mitad', texto: `unos ${f(q.X * R2 / 2, 1)} V`, error: 'AC-MITAD', siFuera: () => 'Bajar desde el pico está bien, pero se divide entre √2, no entre 2: la mitad del pico no da el mismo calor.' },
            { id: 'cero', texto: '0 V', error: 'AC-PROMEDIO', siFuera: () => 'El promedio con signo es 0, pero el eficaz mide el calor, que se da en los dos sentidos.' },
          ]);
          sol = { texto: 'El eficaz es el pico entre √2:', ecuacion: [EEF, ` = ${f(q.X, 0)}√2 / √2 = `, pE(`${f(q.ef, 0)} V`)] };
        } else if (q.tipo === 0) {
          ops = opciones(`${f(q.X, 0)}√2 V`, [
            { id: 'div', texto: `${f(q.X / 2, 1)}√2 V`, error: 'AC-PICO', siFuera: () => 'Usar √2 está bien, pero el pico es mayor que el eficaz: se multiplica por √2, no se divide.' },
            { id: 'doble', texto: `${f(2 * q.X, 0)} V`, error: 'AC-MITAD', siFuera: t => `Subir desde el eficaz está bien, pero se multiplica por √2, no por 2. Por 2 sale ${t}.` },
            { id: 'igual', texto: `${f(q.X, 0)} V`, error: 'AC-PICO', siFuera: () => 'Ese es el eficaz mismo. El pico es más alto: el eficaz por √2.' },
          ]);
          sol = { texto: 'El pico es el eficaz por √2:', ecuacion: [EMAX, ` = ${f(q.X, 0)}√2 ≈ `, pE(`${f(q.X * R2, 1)} V`)] };
        } else if (q.tipo === 1) {
          ops = opciones(q.bien, [
            { id: 'sin-2pi', valor: q.err[0], error: 'GE-F', siFuera: t => `Multiplicar N, B y A está bien, pero va ω = 2π · f, no f. Con f sale ${t}.` },
            { id: 'sin-n', valor: q.err[1], error: 'GE-SIN-N', siFuera: t => `La rapidez angular está bien, pero falta multiplicar por las ${f(q.N, 0)} vueltas. Sin ellas sale ${t}.` },
            { id: 'eficaz', valor: q.err[2], error: 'AC-EF', siFuera: t => `La cuenta del pico está bien, pero después se dividió entre √2: eso es el eficaz, ${t}, y piden el pico.` },
          ], x => `${f(x, 2)} V`);
          sol = { texto: `Con ω = 2 · 3,14 · ${f(q.fr, 0)} = ${f(q.w, 2)} rad/s:`, ecuacion: [EMAX, ` = ${f(q.N, 0)} · ${f(q.B)} · ${f(q.A)} · ${f(q.w, 2)} = `, pE(`${f(q.bien, 2)} V`)] };
        } else {
          ops = opciones(q.bien, [
            { id: 'pico', valor: q.err[0], error: 'AC-PICO', siFuera: t => `Dividir entre la resistencia está bien, pero va el eficaz, ${f(q.X, 0)} V, no el pico. Con el pico sale ${t}.` },
            { id: 'mitad', valor: q.err[1], error: 'AC-MITAD', siFuera: t => `Dividir entre la resistencia está bien, pero el eficaz es ${f(q.X, 0)} V: se dividió además entre 2. Así sale ${t}.` },
            { id: 'por-r', valor: q.err[2], error: 'IM-OHM', siFuera: t => `El eficaz está bien, pero la corriente es el voltaje entre la resistencia, no por ella. Multiplicando sale ${t}.` },
          ], x => `${f(x, 2)} A`);
          sol = { texto: `El eficaz de la fem es ${f(q.X, 0)} V:`, ecuacion: [sub('I', 'ef'), ` = ${f(q.X, 0)} / ${f(q.R, 0)} = `, neg(`${f(q.bien, 2)} A`)] };
        }
        return { pregunta: textoGen(q), datos: datosGen(q), opciones: ops, solucion: sol };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: transformador. Núcleo de hierro con dos bobinas; Vs e Is salen de M.transformador (motor). El juego cambia
  // las vueltas y da el voltaje de salida; se reserva qué le pasa a la corriente cuando el voltaje sube (Predice; IM-16
  // y los errores del motor corrienteComoVoltaje y sinCambio). La batería (continua) va en «Mira»: la muestra la mesa 3D.
  // =====================================================================================================================
  const VP0 = 220;
  const COL6 = { v: 'tinta', I: 'tinta', V: 'o', e: 'o' };
  const trafoDib = (np, ns, o = {}) => {
    const ac = o.ac !== false, Vp = o.Vp || VP0, t = M.transformador(np, ns, Vp, undefined, { continua: !ac });
    return { datos: { modo: 'transformador', colores: COL6, bobinas: { np, ns, ac, vp: ac ? `${f(Vp, 0)} V alterna` : `${f(Vp, 0)} V continua`, vs: o.conVs === false ? undefined : `${f(t.Vs, 1)} V` }, rotulo: o.rotulo }, estado: o.estado || {} };
  };
  const trafoFig = (np, ns, o) => Object.assign({ pieza: 'fis-espira' }, trafoDib(np, ns, o));

  // Ejemplos de la idea 6 (cuentas rehechas en la prueba). Letras de nivel 3: D, A, C, E, B.
  const ex61 = examen(22, [{ valor: 2200, por: 'usa la razón de vueltas al revés' }, { valor: 220, por: 'cree que el voltaje no cambia' },
    { valor: 0, por: 'cree que las bobinas no se pasan nada porque no se tocan' }, { valor: 110, por: 'divide entre 2 sin mirar las vueltas' }], x => `${talCual(x, 2)} V`, 'D');
  const ex62 = examen(0.5, [{ valor: 8, por: 'hace subir la corriente con el voltaje' }, { valor: 2, por: 'deja la corriente igual' },
    { valor: 0, por: 'cree que la corriente no pasa de una bobina a otra' }, { valor: 1, por: 'divide entre 2 en vez de entre 4' }], x => `${talCual(x, 2)} A`, 'A');
  // Niveles 3 de dos pasos (auditoría, 23 dic: el 13 era el ejemplo 3 con 1200 vueltas, y el 14, el ejemplo 10 tal cual).
  const ex63 = examen(0.1, [{ valor: 40, por: 'usa la razón de vueltas al revés: 2 · 1200 / 60' }, { valor: 2, por: 'deja la corriente igual' },
    { valor: 1, por: 'divide entre 2 sin mirar las vueltas' }, { valor: 0, por: 'cree que la corriente no pasa de una bobina a otra' }], x => `${talCual(x, 2)} A`, 'C');
  const ex64 = examen('48 V y 0 V', [{ valor: '48 V y 48 V', por: 'cree que la batería también hace cambiar el flujo' }, { valor: '3 V y 0 V', por: 'usa la razón de vueltas al revés' },
    { valor: '12 V y 12 V', por: 'cree que el voltaje pasa igual' }, { valor: '0 V y 48 V', por: 'cruza los casos: cree que la alterna no pasa y la continua sí' }], x => x, 'E');
  const ex65 = examen(100, [{ valor: 1, por: 'baja la corriente junto con el voltaje' }, { valor: 10, por: 'deja la corriente igual' },
    { valor: 1000, por: 'multiplica dos veces por la razón' }, { valor: 50, por: 'divide entre 2 sin motivo' }], x => `${talCual(x, 1)} A`, 'B');
  const EJEMPLOS_TRAFO = [
    { nivel: 1, titulo: 'Un transformador que baja',
      enunciado: ['Un transformador ideal tiene 400 vueltas en el primario y 100 en el secundario. Entran ', pE('220 V'), ' alternos. ¿Qué voltaje sale?'],
      datos: [D.trafo],
      figura: trafoFig(400, 100, { conVs: false }),
      solucion: [{ texto: 'El secundario tiene la cuarta parte de vueltas:', ecuacion: [VS, ' = 220 · 100 / 400 = ', pE('55 V')] }],
      respuesta: [VS, ' = ', pE('55 V')] },
    { nivel: 1, titulo: 'Un transformador que sube',
      enunciado: ['Un transformador ideal tiene 100 vueltas en el primario y 500 en el secundario. Entran ', pE('12 V'), ' alternos. ¿Qué voltaje sale?'],
      datos: [D.trafo],
      solucion: [{ texto: 'El secundario tiene cinco veces más vueltas:', ecuacion: [VS, ' = 12 · 500 / 100 = ', pE('60 V')] }],
      respuesta: [VS, ' = ', pE('60 V')] },
    { nivel: 1, titulo: 'Las vueltas que hacen falta',
      enunciado: ['El primario de un transformador ideal tiene 1000 vueltas y recibe ', pE('220 V'), '. ¿Cuántas vueltas necesita el secundario para dar ', pE('11 V'), '?'],
      datos: [D.trafo],
      solucion: [{ texto: 'Se despeja Ns:', ecuacion: [NS, ' = 1000 · 11 / 220 = ', neg('50')] }],
      respuesta: [NS, ' = ', neg('50 vueltas')] },
    { nivel: 1, titulo: 'La potencia que sale',
      enunciado: ['Al primario de un transformador ideal entran ', pE('220 V'), ' y 2 A. ¿Qué potencia sale por el secundario?'],
      datos: [D.pot],
      solucion: [{ texto: 'En un transformador ideal, la potencia que entra es la que sale:', ecuacion: ['P = 220 · 2 = ', neg('440 W')] }],
      respuesta: ['P = ', neg('440 W')] },
    { nivel: 1, titulo: 'La corriente que sale',
      enunciado: ['Un transformador ideal baja ', pE('220 V'), ' a ', pE('22 V'), '. Por el primario entran 0,5 A. ¿Qué corriente sale?'],
      datos: [D.pot],
      solucion: [{ texto: 'La potencia que entra es 220 · 0,5 = 110 W. Sale la misma:', ecuacion: [IS, ' = 110 / 22 = ', neg('5 A')] }],
      respuesta: [IS, ' = ', neg('5 A')] },
    { nivel: 2, titulo: 'Un cargador',
      enunciado: ['El transformador de un cargador baja ', pE('220 V'), ' a ', pE('5 V'), '. Su secundario tiene 50 vueltas. ¿Cuántas vueltas tiene el primario?'],
      datos: [D.trafo],
      solucion: [{ texto: 'Se despeja Np:', ecuacion: [NP, ' = 50 · 220 / 5 = ', neg('2200')] }],
      respuesta: [NP, ' = ', neg('2200 vueltas')] },
    { nivel: 2, titulo: 'Voltaje y corriente',
      enunciado: ['Un transformador ideal tiene 200 vueltas en el primario y 800 en el secundario. El primario recibe ', pE('110 V'), ' y 4 A. ¿Qué voltaje y qué corriente salen?'],
      datos: [D.trafo, D.pot],
      solucion: [{ texto: 'El voltaje sube cuatro veces:', ecuacion: [VS, ' = 110 · 800 / 200 = 440 V'] },
        { texto: 'La corriente baja cuatro veces:', ecuacion: [IS, ' = 110 · 4 / 440 = 1 A'] }],
      respuesta: [VS, ' = ', pE('440 V'), ' e ', IS, ' = ', neg('1 A')] },
    { nivel: 2, titulo: 'La razón de vueltas',
      enunciado: ['Un transformador ideal recibe ', pE('220 V'), ' y da ', pE('11 000 V'), '. ¿Cuántas vueltas tiene el secundario por cada vuelta del primario?'],
      datos: [D.trafo],
      solucion: [{ texto: 'La razón de vueltas es la de voltajes:', ecuacion: [NS, ' / ', NP, ' = 11 000 / 220 = ', neg('50')] }],
      respuesta: [neg('50 vueltas'), ' por cada una'] },
    { nivel: 2, titulo: 'La corriente del primario',
      enunciado: ['Un transformador ideal da ', pE('12 V'), ' y 10 A a un parlante. Su primario recibe ', pE('240 V'), '. ¿Qué corriente entra al primario?'],
      datos: [D.pot],
      solucion: [{ texto: 'Sale una potencia de 12 · 10 = 120 W. Entra la misma:', ecuacion: [IP, ' = 120 / 240 = ', neg('0,5 A')] }],
      respuesta: [IP, ' = ', neg('0,5 A')] },
    { nivel: 2, titulo: 'Con una batería',
      enunciado: ['Un transformador tiene 100 vueltas en el primario y 400 en el secundario. El primario se conecta a una batería de ', pE('12 V'), '. Pasado el primer instante, ¿qué voltaje da el secundario?'],
      datos: [D.trafo, 'Un transformador necesita que el flujo del núcleo cambie'],
      solucion: [{ texto: 'Con corriente continua, el flujo del núcleo no cambia: no hay fem inducida en el secundario.' }],
      respuesta: [VS, ' = ', pE('0 V')] },
    { nivel: 3, titulo: 'De 220 V a pocos voltios',
      enunciado: ['Un transformador ideal de 1000 vueltas en el primario y 100 en el secundario recibe ', pE('220 V'), ' alternos. ¿Qué voltaje sale?'],
      datos: [D.trafo],
      alternativas: ex61.alternativas,
      solucion: [{ texto: 'El secundario tiene la décima parte de vueltas:', ecuacion: [VS, ' = 220 · 100 / 1000 = ', pE('22 V')] }, { texto: ex61.explica }],
      respuesta: [neg(ex61.letra), ', ', pE('22 V')] },
    { nivel: 3, titulo: 'Elevador con carga',
      enunciado: ['Un transformador ideal sube ', pE('55 V'), ' a ', pE('220 V'), '. Por el primario entran 2 A. ¿Qué corriente sale?'],
      datos: [D.pot],
      alternativas: ex62.alternativas,
      solucion: [{ texto: 'Entran 55 · 2 = 110 W. Sale lo mismo:', ecuacion: [IS, ' = 110 / 220 = ', neg('0,5 A')] }, { texto: ex62.explica }],
      respuesta: [neg(ex62.letra), ', ', neg('0,5 A')] },
    { nivel: 3, titulo: 'Un cargador de 11 V',
      enunciado: ['Un transformador ideal tiene 1200 vueltas en el primario y 60 en el secundario. El primario recibe ', pE('220 V'), ', y del secundario salen 2 A hacia un cargador. ¿Qué corriente entra al primario?'],
      datos: [D.trafo, D.pot],
      alternativas: ex63.alternativas,
      solucion: [{ texto: 'El voltaje de salida:', ecuacion: [VS, ' = 220 · 60 / 1200 = 11 V'] },
        { texto: 'Salen 11 · 2 = 22 W. Entra lo mismo:', ecuacion: [IP, ' = 22 / 220 = ', neg('0,1 A')] }, { texto: ex63.explica }],
      respuesta: [neg(ex63.letra), ', ', neg('0,1 A')] },
    { nivel: 3, titulo: 'Toma o batería',
      enunciado: ['Un transformador tiene 100 vueltas en el primario y 400 en el secundario. Su primario se conecta a una toma de ', pE('12 V'), ' alterna y luego a una batería de ', pE('12 V'), '. ¿Qué voltaje da el secundario en cada caso?'],
      datos: [D.trafo, 'Un transformador necesita que el flujo del núcleo cambie'],
      alternativas: ex64.alternativas,
      solucion: [{ texto: 'Con la toma, el flujo cambia sin parar:', ecuacion: [VS, ' = 12 · 400 / 100 = 48 V'] },
        { texto: 'Con la batería, el flujo del núcleo no cambia: no hay fem en el secundario, 0 V. Solo al conectar o desconectar hay un pulso breve.' }, { texto: ex64.explica }],
      respuesta: [neg(ex64.letra), ', ', pE('48 V'), ' y ', pE('0 V')] },
    { nivel: 3, titulo: 'La línea y la casa',
      enunciado: ['Un transformador ideal recibe ', pE('22 000 V'), ' y 10 A de una línea, y los baja a ', pE('2200 V'), '. ¿Qué corriente sale?'],
      datos: [D.pot],
      alternativas: ex65.alternativas,
      solucion: [{ texto: 'Entran 22 000 · 10 = 220 000 W. Salen los mismos:', ecuacion: [IS, ' = 220 000 / 2200 = ', neg('100 A')] }, { texto: ex65.explica }],
      respuesta: [neg(ex65.letra), ', ', neg('100 A')] },
  ];
  // Figuras de los ejemplos que no traían (lector en frío, 23 dic): el núcleo con sus vueltas, sin el voltaje que se pide.
  // Las de la batería no llevan figura: el rótulo «continua: el flujo no cambia» daría la respuesta.
  [[1, 100, 500, 12], [6, 200, 800, 110], [10, 1000, 100, 220]].forEach(([k, np, ns, Vp]) => { EJEMPLOS_TRAFO[k].figura = trafoFig(np, ns, { conVs: false, Vp }); });

  function casoTrafo(tipo, r, resuelto) {
    return elegir(() => {
      const np = r.de(resuelto ? [200, 1000] : [100, 400, 500, 2000]), k = r.de(resuelto ? [0.1, 3] : [0.05, 0.25, 0.5, 2, 5]), ns = np * k;
      const Vp = r.de(resuelto ? [220, 120] : [110, 220, 440]), Ip = r.de(resuelto ? [2, 0.5] : [1, 3, 4, 10]);
      const t = M.transformador(np, ns, Vp, Ip), e = t.errores;
      const bien = tipo === 0 ? t.Vs : tipo === 1 ? t.Is : ns;
      const err = tipo === 0 ? [e.razonInvertida.Vs, e.sinCambio.Vs, Vp - Vp * k] : tipo === 1 ? [e.corrienteComoVoltaje.Is, e.sinCambio.Is, Ip / (k * k)]
        : [np * Vp / t.Vs, np, t.Vs];
      return Number.isInteger(ns) && exacto(bien, 2) && bien > 0 && lejos(bien, x => f(x, 2), ...err.filter(x => x > 0)) && err.every(x => x > 0)
        && { tipo, np, ns, k, Vp, Ip, t, bien, err };
    });
  }
  const textoTrafo = q => (q.tipo === 0
    ? [`Un transformador ideal tiene ${f(q.np, 0)} vueltas en el primario y ${f(q.ns, 0)} en el secundario. Entran `, pE(`${f(q.Vp, 0)} V`), ' alternos. ¿Qué voltaje sale?']
    : q.tipo === 1 ? [`Un transformador ideal tiene ${f(q.np, 0)} vueltas en el primario y ${f(q.ns, 0)} en el secundario. El primario recibe `, pE(`${f(q.Vp, 0)} V`), ` y ${f(q.Ip)} A. ¿Qué corriente sale del secundario?`]
      : [`El primario de un transformador ideal tiene ${f(q.np, 0)} vueltas y recibe `, pE(`${f(q.Vp, 0)} V`), '. ¿Cuántas vueltas necesita el secundario para dar ', pE(`${f(q.t.Vs, 2)} V`), '?']);
  const datosTrafo = q => (q.tipo === 1 ? [D.trafo, D.pot] : [D.trafo]);
  const fmtT = t => (t === 0 ? x => `${f(x, 2)} V` : t === 1 ? x => `${f(x, 2)} A` : x => `${f(x, 0)} vueltas`);

  const trafo = {
    id: 'transformador',
    titulo: 'Transformador',
    pregunta: '¿Cómo se sube o se baja un voltaje alterno?',
    temas: ['Transformador'],
    pieza: 'fis-espira',
    aprendizaje: 'Con alterna, el voltaje sigue a las vueltas y la potencia se conserva: si el voltaje sube, la corriente baja.',
    actividad: 'Cambiar las vueltas de las dos bobinas de un transformador y leer el voltaje que sale.',
    lee: {
      tarjetas: [
        { titulo: 'Dos bobinas y un núcleo', texto: ['Un transformador tiene dos bobinas enrolladas en el mismo núcleo de hierro. La bobina que recibe la corriente es el primario; la que la entrega, el secundario. No se tocan: las une el núcleo.'],
          dibujo: trafoFig(200, 400, { conVs: false }) },
        { titulo: 'El flujo que comparten', texto: ['Por el primario pasa corriente alterna, que sube y baja. Su campo, guiado por el hierro, hace que el flujo del núcleo cambie todo el tiempo, y ese mismo flujo cruza cada vuelta del secundario. Por Faraday, en el secundario aparece una fem.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Entran 220 V alternos por el primario. Cambia las vueltas de las dos bobinas, ', NP, ' y ', NS, ', y lee el voltaje que sale, ', VS, '.'] },
      ],
    },
    ejemplos: EJEMPLOS_TRAFO,
    juega: {
      consigna: 'Entran 220 V alternos por el primario. Cambia las vueltas de las dos bobinas y lee el voltaje de salida.',
      mision: {
        texto: 'Haz que salgan 55 V.',
        logrado: val => Math.abs(M.transformador(val.np, val.ns, VP0).Vs - 55) < 1e-9,
        bien: 'Listo: el secundario tiene la cuarta parte de vueltas, y sale la cuarta parte del voltaje.',
        pista: '55 V es la cuarta parte de 220 V.',
      },
      voz: 'Mira el voltaje de salida.',
      leyenda: [
        { s: 'Np', t: 'vueltas del primario' },
        { s: 'Ns', t: 'vueltas del secundario' },
        { s: VS, t: 'voltaje de salida, en voltios' },
      ],
      controles: [
        { id: 'np', etiqueta: 'Primario, Np', min: 100, max: 400, paso: 100, inicio: 200, decimales: 0 },
        { id: 'ns', etiqueta: 'Secundario, Ns', min: 100, max: 800, paso: 100, inicio: 400, decimales: 0 },
      ],
      dibujo: val => trafoDib(val.np, val.ns),
      lectura: val => [VS, ` = 220 · ${f(val.ns, 0)} / ${f(val.np, 0)} = ${f(M.transformador(val.np, val.ns, VP0).Vs, 1)}\u00a0V`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un transformador ideal sube 220 V a 440 V para una terma. ¿Cómo es la corriente que sale por el secundario, comparada con la que entra al primario?',
      opciones: [
        { id: 'c', texto: 'La mitad de la que entra', correcta: true },
        { id: 'doble', texto: 'El doble', error: 'IM-16',
          siFuera: 'Si el voltaje y la corriente subieran los dos, saldría cuatro veces la potencia que entra: el transformador crearía energía. No puede.' },
        { id: 'igual', texto: 'La misma: es la misma corriente', error: 'TR-IGUAL',
          siFuera: 'Las bobinas no se tocan: la corriente no pasa de una a otra. Lo que pasa por el núcleo es energía, y esa se conserva.' },
        { id: 'cero', texto: 'Ninguna: las bobinas no se tocan', error: 'MG7',
          siFuera: 'Es cierto que no se tocan, pero el flujo que cambia en el núcleo induce una fem en el secundario, y por la terma circula corriente.' },
      ],
      dibujo: trafoFig(200, 400),
      revelar: trafoFig(200, 400, { rotulo: 'Is = Ip / 2: la potencia se conserva' }),
      coincide: 'Coincide: 220 · Ip = 440 · Is, así que Is es la mitad de Ip.',
    },
    mira: {
      haz: ['Mira las dos bobinas', 'Compara las potencias', 'Calcula la corriente', 'Conéctalo a una batería'],
      datos: trafoDib(200, 400).datos,
      pasos: [
        { estado: { paso: 1 }, texto: 'La corriente alterna del primario hace cambiar el flujo del núcleo todo el tiempo.', ecuacion: [VP, ' = 220 V'] },
        { estado: { paso: 2 }, texto: 'El mismo cambio de flujo cruza cada vuelta de las dos bobinas: el voltaje de cada una sigue a sus vueltas.', ecuacion: [VS, ' = 220 · ', frac('400', '200'), ' = 440 V'] },
        { estado: { paso: 2 }, texto: 'En un transformador ideal no se pierde energía: la potencia que entra es la que sale.', ecuacion: [VP, ' · ', IP, ' = ', VS, ' · ', IS] },
        { estado: { paso: 2 }, texto: 'Como el voltaje se duplicó, la corriente queda a la mitad.', ecuacion: [IS, ' = ', IP, ' · ', frac('220', '440'), ' = ', IP, ' / 2'] },
        { estado: { paso: 2 }, texto: 'Con una batería, la corriente del primario no cambia: el flujo queda quieto y el secundario da 0 V, salvo un pulso al conectar.' },
      ],
    },
    regla: {
      texto: 'En un transformador ideal, el voltaje de cada bobina es proporcional a sus vueltas, y la potencia que entra es la que sale: si el voltaje sube, la corriente baja.',
      ecuacion: [frac(VS, VP), ' = ', { llave: [frac(NS, NP)], nota: 'las vueltas', color: 'c-o' }, SEP, VP, ' · ', IP, ' = ', VS, ' · ', IS],
      condicion: 'la corriente del primario es alterna, para que el flujo cambie, y no hay pérdidas en el núcleo ni en los cables.',
      voz: 'El transformador cambia voltaje por corriente, no crea energía.',
    },
    mundo: {
      hecho: 'La energía viaja a 220 000 voltios',
      parrafos: [
        'Las grandes líneas de transmisión llevan la energía, en alterna, a 220 kV o más: 220 000 voltios. En las subestaciones, transformadores la suben para el viaje y la bajan después para las ciudades.',
        ['Para la misma potencia, un voltaje alto pide poca corriente, y los cables se calientan menos: su pérdida crece con la corriente al cuadrado.', { linea: [VP, ' · ', IP, ' = ', VS, ' · ', IS] }],
      ],
      pregunta: {
        texto: 'Si una línea llevara la misma potencia con el doble de voltaje, ¿cómo sería su corriente?',
        opciones: [
          { id: 'c', texto: 'La mitad', correcta: true },
          { id: 'doble', texto: 'El doble', error: 'IM-16', siFuera: 'Con el doble de voltaje y el doble de corriente, la potencia sería cuatro veces mayor. Para la misma potencia, la corriente baja a la mitad.' },
          { id: 'igual', texto: 'La misma', error: 'TR-IGUAL', siFuera: 'La potencia es voltaje por corriente: si el voltaje se duplica y la potencia no cambia, la corriente tiene que bajar.' },
        ],
        porque: 'P = V · I: con la misma potencia y el doble de voltaje, la corriente es la mitad, y la pérdida en los cables, la cuarta parte.',
      },
      fuente: '«PyPSA-Eur: An Open Optimisation Model of the European Transmission System» (arXiv:1806.01613): líneas de alterna de 220 kV o más.',
    },
    resuelve: {
      generar(sm) {
        const r = azar(sm + 900), q = casoTrafo(sm % 3, r, true), t = q.t;
        const pasos = q.tipo === 0 ? [
          { tipo: 'pide', texto: ['Piden el voltaje de salida ', VS, '.'] },
          { tipo: 'datos', texto: `${f(q.np, 0)} vueltas en el primario y ${f(q.ns, 0)} en el secundario; entran ${f(q.Vp, 0)} V alternos.` },
          { tipo: 'regla', texto: 'El voltaje de cada bobina sigue a sus vueltas.', ecuacion: [VS, ' = ', VP, ' · ', NS, ' / ', NP] },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [VS, ` = ${f(q.Vp, 0)} · ${f(q.ns, 0)} / ${f(q.np, 0)} = `, pE(`${f(t.Vs, 2)} V`)] },
          { tipo: 'sentido', texto: `El secundario tiene ${q.k > 1 ? 'más' : 'menos'} vueltas que el primario: el voltaje ${q.k > 1 ? 'sube' : 'baja'}. Con la razón al revés saldría ${f(q.err[0], 2)} V.` },
        ] : q.tipo === 1 ? [
          { tipo: 'pide', texto: ['Piden la corriente del secundario ', IS, '.'] },
          { tipo: 'datos', texto: `${f(q.np, 0)} y ${f(q.ns, 0)} vueltas; entran ${f(q.Vp, 0)} V y ${f(q.Ip)} A.` },
          { tipo: 'regla', texto: 'Primero el voltaje de salida; después, la potencia que entra es la que sale.', ecuacion: [VS, ' = ', VP, ' · ', NS, ' / ', NP, SEP, VP, ' · ', IP, ' = ', VS, ' · ', IS] },
          { tipo: 'cuentas', texto: `Sale ${f(t.Vs, 2)} V y entra una potencia de ${f(q.Vp * q.Ip, 2)} W:`, ecuacion: [IS, ` = ${f(q.Vp * q.Ip, 2)} / ${f(t.Vs, 2)} = `, neg(`${f(t.Is, 2)} A`)] },
          { tipo: 'sentido', texto: `El voltaje ${q.k > 1 ? 'sube' : 'baja'} y la corriente ${q.k > 1 ? 'baja' : 'sube'}: la potencia no cambia.` },
        ] : [
          { tipo: 'pide', texto: ['Piden las vueltas del secundario ', NS, '.'] },
          { tipo: 'datos', texto: `${f(q.np, 0)} vueltas en el primario; entran ${f(q.Vp, 0)} V y deben salir ${f(t.Vs, 2)} V.` },
          { tipo: 'regla', texto: 'La razón de vueltas es la razón de voltajes; se despeja Ns.', ecuacion: [NS, ' = ', NP, ' · ', VS, ' / ', VP] },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [NS, ` = ${f(q.np, 0)} · ${f(t.Vs, 2)} / ${f(q.Vp, 0)} = `, neg(`${f(q.ns, 0)}`)] },
          { tipo: 'sentido', texto: `Para ${q.k > 1 ? 'subir' : 'bajar'} el voltaje, el secundario necesita ${q.k > 1 ? 'más' : 'menos'} vueltas que el primario.` },
        ];
        return { enunciado: textoTrafo(q), datos: datosTrafo(q), dibujo: q.tipo === 0 && q.ns <= 2000 ? trafoFig(q.np, q.ns, { Vp: q.Vp, conVs: false }) : undefined, pasos,
          respuesta: q.tipo === 0 ? [VS, ' = ', pE(`${f(t.Vs, 2)} V`)] : q.tipo === 1 ? [IS, ' = ', neg(`${f(t.Is, 2)} A`)] : [NS, ' = ', neg(`${f(q.ns, 0)} vueltas`)] };
      },
    },
    ahoraTu: {
      generar(sm) {
        const r = azar(sm), q = casoTrafo((sm + 1) % 3, r, false), t = q.t;
        let ds, sol;
        if (q.tipo === 0) {
          ds = [
            { id: 'inv', valor: q.err[0], error: 'TR-INVERSA', siFuera: t2 => `Usar la razón de vueltas está bien, pero al revés: el voltaje del secundario va con Ns arriba. Al revés sale ${t2}.` },
            { id: 'igual', valor: q.err[1], error: 'TR-IGUAL', siFuera: () => 'Ese es el voltaje que entra. El de salida cambia con la razón de vueltas.' },
            { id: 'resta', valor: q.err[2], error: 'TR-RESTA', siFuera: t2 => `La razón de vueltas multiplica al voltaje; no se resta. Restando sale ${t2}.` },
          ];
          sol = { texto: 'El voltaje sigue a las vueltas:', ecuacion: [VS, ` = ${f(q.Vp, 0)} · ${f(q.ns, 0)} / ${f(q.np, 0)} = `, pE(`${f(t.Vs, 2)} V`)] };
        } else if (q.tipo === 1) {
          ds = [
            { id: 'doble', valor: q.err[0], error: 'IM-16', siFuera: t2 => `La razón de vueltas está bien, pero la corriente va al revés que el voltaje: si uno sube, la otra baja. Como el voltaje sale ${t2}.` },
            { id: 'igual', valor: q.err[1], error: 'TR-IGUAL', siFuera: () => 'Esa es la corriente que entra. Las bobinas no se tocan: lo que se conserva es la potencia, no la corriente.' },
            { id: 'dos', valor: q.err[2], error: 'TR-DOBLE', siFuera: t2 => `La corriente va al revés que el voltaje, pero la razón de vueltas se usa una sola vez. Usándola dos veces sale ${t2}.` },
          ];
          sol = { texto: `Sale ${f(t.Vs, 2)} V. La potencia que entra, ${f(q.Vp * q.Ip, 2)} W, es la que sale:`, ecuacion: [IS, ` = ${f(q.Vp * q.Ip, 2)} / ${f(t.Vs, 2)} = `, neg(`${f(t.Is, 2)} A`)] };
        } else {
          ds = [
            { id: 'inv', valor: q.err[0], error: 'TR-INVERSA', siFuera: t2 => `Usar la razón de voltajes está bien, pero al revés. Así salen ${t2}.` },
            { id: 'igual', valor: q.err[1], error: 'TR-IGUAL', siFuera: () => 'Con las mismas vueltas saldría el mismo voltaje. Para cambiarlo, Ns tiene que ser distinto de Np.' },
            { id: 'volt', valor: q.err[2], error: 'TR-VOLT', siFuera: t2 => `Salen ${t2} si se copia el voltaje de salida como si fueran las vueltas. Las vueltas salen de la razón de voltajes.` },
          ];
          sol = { texto: 'Se despeja Ns:', ecuacion: [NS, ` = ${f(q.np, 0)} · ${f(t.Vs, 2)} / ${f(q.Vp, 0)} = `, neg(`${f(q.ns, 0)}`)] };
        }
        return { pregunta: textoTrafo(q), datos: datosTrafo(q), opciones: opciones(q.bien, ds, fmtT(q.tipo)), solucion: sol };
      },
    },
  };

  // Las mesas 2D «La espira que gira» y «Subidas de flujo» usan los controles, el dibujo y la lectura del juego de su idea,
  // sin su misión ni su leyenda (sus retos son las invitaciones).
  const deJuego = (j, o) => Object.assign({ controles: j.controles, dibujo: j.dibujo, lectura: j.lectura, arrastres: j.arrastres }, o);

  // Mesa «rieles con todo suelto»: con B que entra y v hacia la derecha, la corriente sube por la barra; cambiar el
  // sentido de v o de B la invierte (la fuerza sobre las cargas es q v × B).
  const sentidoI = val => (val.v === 0 ? null : (val.v > 0) === (val.s === 'entra') ? 'arriba' : 'abajo');
  const femLibre = val => val.B * val.l * val.v;
  const barraLibre = val => {
    const e = femLibre(val), P = e * e / RES;
    return { datos: { modo: 'barra', colores: COL4, barra: { largo: 10, x: 4, l: val.l, regla: false, sentido: val.s, v: val.v, escalaV: EV, corriente: sentidoI(val), brillo: Math.min(1, P / 6.25) }, rotulo: `ε = ${f(Math.abs(e), 2)} V` }, estado: {} };
  };

  // La espira y su sombra (laboratorio 3D, 15 nov: exploración libre, sin predicciones). Φ = B·A·cos θ lo calcula el motor
  // de plantillas/induccion (flujo) a través de nucleo/fisica3d.js. La sombra violeta de la espira en el piso, que el campo
  // vertical atraviesa, mide A·|cos θ|: el flujo es B por esa sombra, con signo.
  const esp3 = val => F3.espira(val);
  const igual = (a, b) => Math.abs(a - b) < 1e-9;
  const mesaSombra = {
    id: 'espira-sombra-3d', titulo: 'La espira y su sombra', pieza: 'fis-espacio-3d',
    consigna: 'La espira se inclina sola: mira su sombra violeta en el piso, que es lo que cruza el campo. Gira la escena con el dedo.',
    controles: [
      { id: 'th', etiqueta: 'Inclinación θ', color: 'c-h', min: 0, max: 180, paso: 15, inicio: 30, unidad: '°', decimales: 0, auto: { velocidad: 30, modo: 'rebota' } },
      { id: 'B', etiqueta: 'B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.6, unidad: 'T', decimales: 1 },
      { id: 'A', etiqueta: 'Área A', min: 0.04, max: 0.16, paso: 0.04, inicio: 0.08, unidad: 'm²', decimales: 2 },
    ],
    dibujo: val => ({ datos: esp3(val).datos, estado: {} }),
    lectura: val => [Phi, ' = ', B, `·A·cos ${f(val.th, 0)}° = ${f(esp3(val).Phi, 3)} Wb`],
    invitaciones: [
      { texto: 'Gira la espira hasta que el campo no la cruce.',
        logrado: val => igual(esp3(val).Phi, 0),
        bien: 'De canto, su sombra es una raya: Φ = 0 aunque B siga igual.',
        pista: 'Mira la sombra violeta del piso y haz que desaparezca.' },
      { texto: 'Consigue el flujo más grande que permite la mesa.',
        logrado: (val, g, mesa) => igual(esp3(val).Phi, mesa.controles[1].max * mesa.controles[2].max),
        bien: 'Espira grande, campo fuerte y de frente: cos 0° = 1.' },
      { texto: 'Haz que el flujo salga negativo.',
        logrado: val => esp3(val).Phi < -1e-9,
        bien: 'Pasó de 90°: el campo entra por la otra cara de la espira.',
        pista: 'Inclina la espira más allá de 90° y mira la flecha n.' },
      // Segunda auditoría (23 dic): este reto pedía «la mitad del flujo de frente» (60°), el mismo par de la Predice de la
      // idea 1 (regla 3). Ahora pide voltear la espira: el caso del cambio de flujo 2·B·A.
      { texto: 'Deja el flujo igual de grande que de frente, pero negativo.',
        logrado: val => igual(esp3(val).cos, -1),
        bien: 'A 180° queda de frente otra vez, pero volteada: el campo entra por su otra cara.',
        pista: 'Sigue inclinando hasta que la flecha n apunte hacia abajo.' },
      { texto: 'Guarda dos casos con el mismo flujo y distinta inclinación.',
        logrado: (val, guardados) => guardados.some(a => guardados.some(b => a.th !== b.th && Math.abs(esp3(a).Phi) > 1e-9 && igual(esp3(a).Phi, esp3(b).Phi))),
        bien: 'Poca área de frente o mucha inclinada: el flujo solo cuenta la sombra.' },
    ],
  };

  // ---------- Mesa 3D «Donde nace la corriente» (Mesa 6, 17 dic 2026; docs/3d.md §3, §6 y §7) ----------
  // Seis montajes en el banco de un taller, en la pieza fis-induccion-3d. Todo número sale de nucleo/induccion3d.js, que
  // usa el motor de plantillas/induccion (MotorInduccion, con sus casos): el imán que entra, se queda y sale de la bobina;
  // la maqueta de una central (turbina, generador, osciloscopio); la varilla sobre rieles; la espira que cruza una región
  // con campo; el transformador con la red y con una batería. t corre solo, en cámara lenta.
  const m3 = val => I3.medidas(val);
  const INI6 = { caso: 'iman', v: 2, N: 200, t: 0 };
  const lecturaTaller = val => {
    const m = m3(val);
    // Los datos van separados con «;» (un «·» entre ellos se leía como un producto, como en ε = B·L·v), y Φ lleva los
    // mismos decimales que su rótulo en la figura (tres con el imán, dos en los demás montajes).
    if (val.caso === 'trafo') return [eps, ` = Vs = ${f(m.Vs, 0)} V eficaz; Ns/Np = ${val.N}/200`];
    if (val.caso === 'generador') return [eps, ` = ${f(m.fem, 2)} V; pico ${f(m.femPico, 2)} V; `, Phi, ` = ${f(m.Phi * 1e3, 2)} mWb`];
    if (val.caso === 'barra') return [Phi, ` = ${f(m.Phi, 3)} Wb; `, eps, ` = ${f(m.fem, 2)} V`, m.quieto ? '; se detuvo' : ''];
    return [Phi, ` = ${f(m.Phi * 1e3, val.caso === 'iman' ? 3 : 2)} mWb; `, eps, ` = ${f(m.fem, val.caso === 'bateria' ? 1 : 2)} V`, m.quieto ? '; Φ no cambia' : ''];
  };
  // En la página (j.montar de app/teoria.js, como «Arma y desarma» de productos notables): cada montaje muestra solo los
  // controles que lo cambian. La rapidez no cuenta en los transformadores (la red y la batería no se mueven) ni las vueltas
  // en la varilla (es una sola). No toca valores: «Muéstrame» y los casos guardados quedan como están.
  const SIN_CONTROL = { v: ['trafo', 'bateria'], N: ['barra'] };
  function montarTaller(controles, o) {
    const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
    if (!raiz || typeof window === 'undefined') return;
    const v = o.valores;
    const revisar = () => {
      if (!controles.isConnected) { soltar(); return; }
      for (const [id, casos] of Object.entries(SIN_CONTROL)) { const el = controles.querySelector(`[data-c="${id}"]`); if (el) el.hidden = casos.includes(v.caso); }
    };
    const alCambiar = () => setTimeout(revisar, 0);
    function soltar() { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); }
    raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
    revisar();
  }
  const mesaTaller = {
    id: 'donde-nace-3d', montar: montarTaller, titulo: 'Donde nace la corriente', pieza: 'fis-induccion-3d',
    consigna: 'Elige un montaje; se mueve solo, en cámara lenta. Mira cuándo se enciende el foco o se mueve la aguja. Gira la escena.',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', opciones: I3.CASOS, inicio: 'iman' },
      { id: 'v', etiqueta: 'Rapidez, v', min: 1, max: 4, paso: 1, inicio: 2, unidad: 'm/s', decimales: 0 },
      { id: 'N', etiqueta: 'Vueltas, N', min: 100, max: 400, paso: 100, inicio: 200, decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 4, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: I3.escena(val).datos }),
    lectura: val => lecturaTaller(val),
    invitaciones: [
      { texto: 'Pausa con el imán quieto dentro de la bobina y mira el galvanómetro.',
        logrado: val => val.caso === 'iman' && m3(val).dentro && m3(val).fem === 0,
        bien: 'El campo adentro es grande, pero no cambia: Φ quieto, ε = 0.',
        pista: 'Espera a que el imán entre del todo y pausa antes de que salga.',
        testigo: [Object.assign({}, INI6, { t: 2 })] },
      { texto: 'Guarda el imán entrando lento y rápido, con las mismas vueltas.',
        logrado: (val, gs) => {
          const mov = x => x.caso === 'iman' && m3(x).vd < 0 && Math.abs(m3(x).fem) > 0;
          return mov(val) && gs.some(g => g.caso === val.caso && g.v === val.v && g.N === val.N && g.t === val.t)
            && gs.some(g => mov(g) && g.N === val.N && g.v !== val.v);
        },
        bien: 'Más rápido, más ε: el mismo cambio de flujo en menos tiempo.',
        testigo: [Object.assign({}, INI6, { v: 1, t: 0.9 }), Object.assign({}, INI6, { v: 4, t: 0.55 })] },
      { texto: 'Con la turbina girando, pausa cuando el foco brilla más.',
        logrado: val => val.caso === 'generador' && Math.abs(m3(val).fem) >= 0.98 * m3(val).femPico,
        bien: 'La espira está paralela al campo: Φ = 0, pero cambia más rápido.',
        pista: 'Mira la traza del osciloscopio: pausa en una cresta.',
        testigo: [Object.assign({}, INI6, { caso: 'generador', t: 0.5 })] },
      { texto: 'Logra ε = 0,45 V con la varilla sobre los rieles.',
        logrado: val => val.caso === 'barra' && Math.abs(m3(val).fem - 0.45) < 1e-9,
        bien: 'ε = B·ℓ·v = 0,75 · 0,2 · 3: el área crece 0,6 m² por segundo.',
        testigo: [Object.assign({}, INI6, { caso: 'barra', v: 3, t: 0.2 })] },
      { texto: 'Arma un transformador que baje los 220 V a 110 V.',
        logrado: val => val.caso === 'trafo' && Math.abs(m3(val).Vs - 110) < 1e-9,
        bien: 'El secundario tiene la mitad de vueltas: sale la mitad del voltaje.',
        testigo: [Object.assign({}, INI6, { caso: 'trafo', N: 100 })] },
      { texto: 'Con la batería, pausa justo cuando el foco destella.',
        logrado: val => val.caso === 'bateria' && Math.abs(m3(val).fem) >= 1,
        bien: 'Solo al conectar o desconectar cambia el flujo; con corriente fija, 0 V.',
        pista: 'Mira el interruptor: el destello llega cuando se mueve.',
        testigo: [Object.assign({}, INI6, { caso: 'bateria', t: 0.45 })] },
    ],
  };

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { B: 'campo magnético', A: 'área de la espira', 'θ': 'ángulo entre el campo y la normal', n: 'normal de la espira',
    'Φ': 'flujo magnético de una vuelta', 'ΔΦ': 'cambio del flujo: final menos inicial', N: 'número de vueltas', t: 'tiempo', 'Δt': 'tiempo que tarda el cambio',
    'ε': 'fem inducida', I: 'corriente', R: 'resistencia', 'ℓ': 'largo de la barra', v: 'rapidez de la barra', F: 'fuerza magnética sobre la barra',
    P: 'potencia', f: 'vueltas por segundo (frecuencia)', 'ω': 'rapidez angular', 'π': 'pi', r: 'radio de una espira circular',
    'ε_máx': 'pico de la fem', 'ε_ef': 'valor eficaz de la fem', I_máx: 'pico de la corriente', I_ef: 'valor eficaz de la corriente',
    V_p: 'voltaje del primario', V_s: 'voltaje del secundario', N_p: 'vueltas del primario', N_s: 'vueltas del secundario',
    I_p: 'corriente del primario', I_s: 'corriente del secundario' };

  return {
    unidad: 'fisica.induccion-electromagnetica',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/flechas.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/fis-espira.js', '/nucleo/kit/piezas/fis-iman.js',
      '/plantillas/induccion/motor.js', '/nucleo/fisica3d.js', '/nucleo/kit/piezas/fis-espacio-3d.js',
      '/nucleo/induccion3d.js', '/nucleo/kit/piezas/fis-induccion-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-circuito.js', '/app/sala/holo-iman.js', '/contenido/escenas/fisica/induccion-electromagnetica.js'],
    // Glosario del tema (docs/teoria.md, 4d). Campo magnético, tesla, espira y solenoide vienen de Magnetismo; voltaje,
    // fuerza electromotriz y resistencia, de Corriente y circuitos. Cada término va en la primera idea que lo usa.
    glosario: [
      { termino: 'normal de una espira', simbolo: 'n', formas: ['normal de una espira', 'normal de la espira', 'normales de las espiras'],
        def: 'Flecha perpendicular a la superficie de una espira. Si la espira se inclina, su normal se inclina con ella.',
        simple: 'Una flecha parada sobre la espira, como un lápiz sobre una tapa.',
        ejemplos: ['Espira horizontal: su normal apunta hacia arriba.', 'Espira parada en la pared: su normal es horizontal.', 'El eje de una bobina es la normal de sus vueltas.'],
        ver: ['flujo magnético', 'espira'] },
      { termino: 'flujo magnético', simbolo: 'Φ', medida: 'Wb', formas: ['flujo magnético', 'flujos magnéticos', 'flujo'],
        def: 'Cuánto campo magnético atraviesa una espira: el campo por el área que la espira le muestra, A cos θ.',
        simple: 'Cuánto campo magnético cruza una espira.',
        ejemplos: ['0,4 T de frente a 0,5 m²: Φ = 0,2 Wb.', 'Espira de canto: Φ = 0, aunque haya campo.', 'Normal a 37° de 0,5 T, con 0,2 m²: Φ = 0,08 Wb.'],
        ver: ['weber', 'normal de una espira'] },
      { termino: 'weber', simbolo: 'Wb', formas: ['weber', 'webers', 'miliweber', 'miliwebers'],
        def: 'Unidad del flujo magnético en el SI: un tesla que atraviesa de frente un metro cuadrado.',
        simple: 'La unidad con que se mide el flujo magnético.',
        ejemplos: ['1 Wb = 1 T · 1 m².', '1 Wb = 1000 mWb.', '0,5 T de frente a 0,2 m²: 0,1 Wb.'],
        ver: ['flujo magnético', 'tesla'] },
      { termino: 'inducción electromagnética', formas: ['inducción electromagnética', 'inducción'],
        def: 'Aparición de un voltaje en una espira o bobina mientras cambia el flujo magnético que la atraviesa.',
        simple: 'Hacer voltaje con un flujo magnético que cambia.',
        ejemplos: ['Un imán que entra en una bobina.', 'La bobina que gira en una central.', 'La pastilla de una guitarra eléctrica.'],
        ver: ['ley de Faraday', 'fem inducida'] },
      { termino: 'fem inducida', simbolo: 'ε', medida: 'V', formas: ['fem inducida', 'fem inducidas'],
        def: 'Voltaje que aparece en una espira o bobina solo mientras cambia el flujo que la atraviesa.',
        simple: 'El voltaje que nace cuando el flujo cambia.',
        ejemplos: ['50 vueltas; Φ sube 1 Wb en 0,4 s: 125 V.', 'Imán quieto dentro de la bobina: 0 V.', 'Barra de 0,5 m a 4 m/s en 0,6 T: 1,2 V.'],
        ver: ['ley de Faraday', 'fuerza electromotriz'] },
      { termino: 'ley de Faraday', formas: ['ley de Faraday', 'Faraday'],
        def: 'La fem inducida es N por el cambio del flujo, dividido entre el tiempo que tarda en cambiar.',
        simple: 'Más rápido cambia el flujo, más voltaje.',
        ejemplos: ['50 vueltas; ΔΦ = 0,6 Wb en 0,2 s: 150 V.', 'El mismo cambio en el doble de tiempo: la mitad de fem.', 'Flujo grande pero quieto: 0 V.'],
        ver: ['fem inducida', 'ley de Lenz'] },
      { termino: 'bobina', formas: ['bobina', 'bobinas'],
        def: 'Alambre enrollado en muchas vueltas. Si el flujo cambia, se suman las fem de todas sus vueltas.',
        simple: 'Un alambre enrollado en muchas vueltas.',
        ejemplos: ['La de un cargador inalámbrico, plana.', 'La de un transformador, sobre hierro.', 'La pastilla de una guitarra, sobre un imán.'],
        ver: ['solenoide', 'ley de Faraday'] },
      { termino: 'ley de Lenz', formas: ['ley de Lenz', 'Lenz'],
        def: 'La corriente inducida circula de modo que su campo se opone al cambio de flujo que la produce.',
        simple: 'La corriente inducida lucha contra el cambio.',
        ejemplos: ['Campo que entra y sube: la espira hace uno que sale.', 'Imán que se aleja: la espira lo atrae.', 'Imán que se acerca: la espira lo repele.'],
        ver: ['corriente inducida', 'ley de Faraday'] },
      { termino: 'corriente inducida', formas: ['corriente inducida', 'corrientes inducidas'],
        def: 'Corriente que circula por un circuito conductor cerrado gracias a una fem inducida.',
        simple: 'La corriente que produce un flujo que cambia.',
        ejemplos: ['1,2 V con un foco de 2 Ω: 0,6 A.', 'Un anillo cortado: hay fem, pero no corriente.', 'Un anillo de plástico: ni corriente.'],
        ver: ['ley de Lenz', 'fem inducida'] },
      { termino: 'electroimán', formas: ['electroimán', 'electroimanes'],
        def: 'Bobina con núcleo de hierro que es imán solo mientras pasa corriente; su campo sube o baja con ella.',
        simple: 'Un imán que se prende y se apaga con corriente.',
        ejemplos: ['La grúa que levanta chatarra.', 'El timbre de una casa.', 'La cerradura eléctrica de una puerta.'],
        ver: ['solenoide', 'campo magnético'] },
      { termino: 'riel', formas: ['riel', 'rieles'],
        def: 'Barra fija sobre la que otra pieza se desliza; aquí, dos alambres paralelos por los que corre una barra metálica.',
        simple: 'Una guía fija por donde algo se desliza.',
        ejemplos: ['Los rieles de un tren.', 'Dos alambres paralelos unidos por un foco.', 'La guía de una cortina.'],
        ver: ['fem de movimiento'] },
      { termino: 'fem de movimiento', simbolo: 'ε', medida: 'V', formas: ['fem de movimiento'],
        def: 'Fem que aparece en un conductor que se mueve cruzando un campo magnético: ε = B · ℓ · v.',
        simple: 'El voltaje de una barra que corre en un campo.',
        ejemplos: ['0,6 T, 0,5 m, 4 m/s: 1,2 V.', 'El doble de rapidez: el doble de fem.', 'La barra quieta: 0 V.'],
        ver: ['fem inducida', 'riel'] },
      { termino: 'generador', formas: ['generador', 'generadores'],
        def: 'Máquina que hace girar una bobina entre imanes, o imanes junto a una bobina, para producir corriente alterna.',
        simple: 'Una máquina que gira para hacer electricidad.',
        ejemplos: ['El de una central hidroeléctrica.', 'El dínamo de una bicicleta.', 'El de un grupo electrógeno.'],
        ver: ['corriente alterna', 'turbina'] },
      { termino: 'corriente alterna', formas: ['corriente alterna', 'corrientes alternas', 'alterna'],
        def: 'Corriente que cambia de sentido una y otra vez, como la de los enchufes de casa.',
        simple: 'La corriente que va y viene, como la del enchufe.',
        ejemplos: ['En una red de 60 Hz, da 60 ciclos por segundo.', 'La de un generador que gira.', 'La de una pila no es alterna: es continua.'],
        ver: ['valor eficaz', 'generador'] },
      { termino: 'valor eficaz', formas: ['valor eficaz', 'valores eficaces', 'eficaz', 'eficaces'],
        def: 'Valor continuo que daría la misma potencia media en una resistencia; en una senoide, el pico entre √2.',
        simple: 'El voltaje continuo que calentaría lo mismo.',
        ejemplos: ['Pico de 141 V: eficaz 100 V.', 'Pico de 2 A: eficaz unos 1,41 A.', 'El voltaje que trae escrito un artefacto es eficaz.'],
        ver: ['corriente alterna'] },
      { termino: 'turbina', formas: ['turbina', 'turbinas'],
        def: 'Rueda con paletas o cucharas que el agua o el vapor hacen girar; mueve el eje de un generador.',
        simple: 'Una rueda que el agua o el vapor hacen girar.',
        ejemplos: ['Una turbina Pelton, de cucharas.', 'La turbina de vapor de una central térmica.', 'Las aspas de un aerogenerador.'],
        ver: ['generador'] },
      { termino: 'transformador', formas: ['transformador', 'transformadores'],
        def: 'Dos bobinas sobre un mismo núcleo de hierro que suben o bajan el voltaje de una corriente alterna.',
        simple: 'Un aparato que sube o baja el voltaje alterno.',
        ejemplos: ['El cargador del celular baja 220 V a 5 V.', 'El de una central sube el voltaje para la línea.', 'El poste de la esquina lo baja para las casas.'],
        ver: ['primario', 'secundario'] },
      { termino: 'primario', formas: ['primario', 'bobina primaria'],
        def: 'Bobina del transformador conectada a la fuente de alterna: por ella entra la energía.',
        simple: 'La bobina por donde entra la corriente.',
        ejemplos: ['La que va al enchufe en un cargador.', '400 vueltas con 220 V.', 'La que recibe la línea en el poste.'],
        ver: ['transformador', 'secundario'] },
      { termino: 'secundario', formas: ['secundario', 'bobina secundaria'],
        def: 'Bobina del transformador conectada a lo que se quiere alimentar: por ella sale la energía.',
        simple: 'La bobina por donde sale la corriente.',
        ejemplos: ['La que va al celular en un cargador.', '100 vueltas: 55 V si entran 220 V por 400.', 'La que da 220 V a las casas.'],
        ver: ['transformador', 'primario'] },
      { termino: 'galvanómetro', formas: ['galvanómetro', 'galvanómetros'],
        def: 'Aparato con una aguja que marca si pasa corriente por un circuito, hacia qué lado y cuánta.',
        simple: 'Una aguja que se mueve si pasa corriente.',
        ejemplos: ['La aguja va a un lado si el imán entra.', 'Va al otro lado si el imán sale.', 'Con el imán quieto, queda en cero.'],
        ver: ['corriente inducida'] },
    ],
    // Laboratorio: la barra con todo suelto (también hacia atrás y con el campo al revés: el caso que la idea 4 no deja
    // probar, donde la corriente cambia de sentido), la espira que gira en B y la gráfica Φ–t de Faraday.
    laboratorio: [
      mesaTaller,
      mesaSombra,
      {
        id: 'barra-libre', titulo: 'Rieles con todo suelto', pieza: 'fis-espira',
        consigna: 'Estira la flecha de v hacia adelante o hacia atrás. Cambia B, su sentido y el largo de la barra. Mira hacia dónde va I.',
        controles: [
          { id: 'v', etiqueta: 'v', min: -5, max: 5, paso: 1, inicio: 3, unidad: 'm/s', decimales: 0 },
          { id: 'B', etiqueta: 'B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.6, unidad: 'T', decimales: 1 },
          { id: 'l', etiqueta: 'ℓ', min: 0.2, max: 1, paso: 0.2, inicio: 0.6, unidad: 'm', decimales: 1 },
          { id: 's', etiqueta: 'B', opciones: [{ valor: 'entra', texto: 'entra (⊗)' }, { valor: 'sale', texto: 'sale (⊙)' }] },
        ],
        dibujo: val => barraLibre(val),
        lectura: val => {
          const e = femLibre(val), sube = sentidoI(val);
          return [eps, ` = ${f(Math.abs(e), 2)}\u00a0V · I = ${f(Math.abs(e) / RES, 2)}\u00a0A`, sube ? (sube === 'arriba' ? ' que sube' : ' que baja') : ''];
        },
        arrastres: [{ id: 'rapidez', etiqueta: 'punta de la flecha de v',
          donde: val => ESP().geometria(barraLibre(val).datos).puntaV(val.v === 0 ? 1e-9 : val.v),
          mover: (pt, val) => ({ v: ESP().geometria(barraLibre(val).datos).vDe(pt) }) }],
        invitaciones: [
          { texto: 'Apaga el foco sin quitar el campo ni acortar la barra.',
            logrado: val => femLibre(val) === 0 && sentidoI(val) === null,
            bien: 'Barra quieta, flujo quieto: sin cambio no hay fem inducida.' },
          { texto: 'Consigue una fem de 4 V o más.',
            logrado: val => Math.abs(femLibre(val)) >= 4 - 1e-9,
            bien: 'Más campo, más largo y más rapidez: más área barrida por segundo.' },
          { texto: 'Logra exactamente 1 A por el foco de 2 Ω.',
            logrado: val => Math.abs(Math.abs(femLibre(val)) / RES - 1) < 1e-9,
            bien: 'Hay varias maneras de lograr 2 V. ¿Cuántas encuentras?' },
          { texto: 'Guarda dos casos con la misma rapidez y la corriente en sentidos opuestos.',
            logrado: (val, guardados) => sentidoI(val) !== null
              && guardados.some(g => Math.abs(g.v) === Math.abs(val.v) && sentidoI(g) !== null && sentidoI(g) !== sentidoI(val))
              && guardados.some(g => g.v === val.v && g.B === val.B && g.l === val.l && g.s === val.s),
            bien: 'Ir hacia atrás o voltear B invierte la corriente. ¿Y si haces las dos cosas?' },
        ],
      },
      deJuego(flujo.juega, { id: 'espira-gira', titulo: 'La espira que gira', pieza: 'flechas',
        consigna: 'Gira la espira tomando la punta de su normal y cambia el campo. Mira su sombra y el flujo.', invitaciones: [
        { texto: 'Gira la espira hasta que ninguna línea de B la atraviese.',
          logrado: val => flujoDe(val) < 1e-9,
          bien: 'Con B en su plano, la sombra desaparece: flujo cero aunque B sea grande.' },
        { texto: 'Consigue un flujo de 0,5 weber.',
          logrado: val => Math.abs(flujoDe(val) - 0.5) < 1e-9,
          bien: 'De frente y con el campo más fuerte: toda el área cuenta.' },
        // Segunda auditoría (23 dic): antes «Logra 0,15 Wb con la espira inclinada» (solo sale a 60°, con la sombra a la
        // mitad: el par de la Predice de la idea 1). Ahora, 45° con el campo más fuerte.
        { texto: 'Pon la espira a 45° y el campo al máximo. ¿Llega el flujo a 0,5 Wb?',
          logrado: val => Math.abs(val.th - 45) < 1e-9 && Math.abs(val.B - 1) < 1e-9,
          bien: 'No llega: la sombra es menor que el área, y el flujo ronda los 0,35 Wb.' },
        { texto: 'Guarda dos casos con el mismo flujo y distinto campo.',
          logrado: (val, guardados) => flujoDe(val) > 1e-9
            && guardados.some(g => g.B !== val.B && Math.abs(flujoDe(g) - flujoDe(val)) < 1e-9)
            && guardados.some(g => g.B === val.B && g.th === val.th),
          bien: 'Más campo pero más inclinada: lo que cuenta es B por la sombra.' },
      ] }),
      deJuego(faraday.juega, { ...faradayMesa, id: 'flujo-tiempo', titulo: 'Subidas de flujo', pieza: 'ejes',
        consigna: faraday.juega.consigna, invitaciones: [
        { texto: 'Haz que la fem de subida llegue a 250 V.',
          logrado: val => Math.abs(femSube(val.F1, val.ts) - 250) < 1e-6,
          bien: 'Mucho flujo en poco tiempo: el cambio más brusco da la fem más grande.' },
        { texto: 'Haz que la subida dé el doble de fem que la bajada.',
          logrado: val => Math.abs(femSube(val.F1, val.ts) - 2 * femBaja(val.F1)) < 1e-6,
          bien: 'El mismo cambio de flujo en la mitad del tiempo: doble fem.' },
        { texto: 'Haz que la fem de subida sea 100 V.',
          logrado: val => Math.abs(femSube(val.F1, val.ts) - 100) < 1e-6,
          bien: '¿Es la única forma? Prueba con el doble de flujo.' },
        { texto: 'Guarda dos casos con distinto flujo final y la misma fem de subida.',
          logrado: (val, guardados) => guardados.some(g => g.F1 !== val.F1 && Math.abs(femSube(g.F1, g.ts) - femSube(val.F1, val.ts)) < 1e-6)
            && guardados.some(g => g.F1 === val.F1 && g.ts === val.ts),
          bien: 'Doble flujo en doble tiempo: la ley de Faraday mira el ritmo del cambio.' },
      ] }),
    ],
    historia: {
      texto: 'Ya se sabía que una corriente mueve una brújula. En 1831, Faraday probó lo inverso con dos bobinas en un anillo de hierro: la aguja se movía solo al conectar o desconectar, nunca mientras la corriente seguía igual. Había hallado la inducción electromagnética: lo que induce no es el magnetismo, sino su cambio.',
      pregunta: '¿Por qué la aguja quedaba quieta con la corriente encendida?',
      fuente: { titulo: 'M. Faraday, «Experimental Researches in Electricity» (leído el 24 nov 1831), §10 y §27', url: 'https://archive.org/details/jstor-107956' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'donde-nace-3d': ['faraday', 'lenz', 'generador', 'transformador'],
      'espira-sombra-3d': ['flujo'],
      'barra-libre': ['barra-movil', 'lenz'],
      'espira-gira': ['flujo'],
      'flujo-tiempo': ['faraday'],
    },
    ideas: [flujo, faraday, lenzIdea, barraIdea, generador, trafo],
  };
});
